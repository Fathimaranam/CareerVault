import { crc32 } from "node:zlib";
import type { FileContent } from "@/lib/storage/file-storage";

// Writes ZIP files. The contents are stored as they are, without compression:
// PDF, JPG and PNG files are compressed already. The format is described in
// https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT

export type ZipEntry = { name: string; content: FileContent; date: Date };

const VERSION = 20;
/** Says that names are written in UTF-8, so every language works. */
const UTF8_NAMES = 0x0800;
const STORED = 0;

/** The parts of the ZIP in order. Joined together, they are the file. */
export function createZip(entries: ZipEntry[]): FileContent[] {
  const parts: FileContent[] = [];
  const directory: FileContent[] = [];
  let offset = 0;
  const add = (part: FileContent) => {
    parts.push(part);
    offset += part.length;
  };

  for (const { name, content, date } of entries) {
    const nameBytes = new TextEncoder().encode(name);
    // The same description stands before the file and in the directory.
    const description = [
      u16(VERSION),
      u16(UTF8_NAMES),
      u16(STORED),
      ...dosTime(date).map(u16),
      u32(crc32(content)),
      u32(content.length), // with compression
      u32(content.length), // without compression
      u16(nameBytes.length),
      u16(0), // no extra information
    ];
    directory.push(
      join([
        u32(0x02014b50),
        u16(VERSION),
        ...description,
        u16(0), // no comment
        u16(0), // the first and only disk
        u16(0),
        u32(0),
        u32(offset),
        nameBytes,
      ]),
    );
    add(join([u32(0x04034b50), ...description, nameBytes]));
    add(content);
  }

  const start = offset;
  directory.forEach(add);
  const size = offset - start;
  add(
    join([
      u32(0x06054b50),
      u16(0),
      u16(0),
      u16(entries.length),
      u16(entries.length),
      u32(size),
      u32(start),
      u16(0),
    ]),
  );
  return parts;
}

/**
 * Gives every file a name that is unique inside the ZIP and works on every
 * device: "scan.pdf", "scan (2).pdf". The saved names do not change.
 */
export function uniqueNames(names: string[]) {
  const used = new Set<string>();
  return names.map((original) => {
    const { base, extension } = split(safeName(original));
    let name = base + extension;
    // Windows and macOS treat "Scan.pdf" and "scan.pdf" as the same file.
    for (let n = 2; used.has(comparable(name)); n++) {
      name = `${base} (${n})${extension}`;
    }
    used.add(comparable(name));
    return name;
  });
}

const comparable = (name: string) => name.normalize("NFC").toLowerCase();

const MAX_BASE_LENGTH = 120;

function split(name: string) {
  const dot = name.lastIndexOf(".");
  const end = dot > 0 ? dot : name.length;
  return {
    base: Array.from(name.slice(0, end)).slice(0, MAX_BASE_LENGTH).join(""),
    extension: name.slice(end),
  };
}

function safeName(name: string) {
  // Slashes could place a file outside the chosen folder. Windows refuses the
  // other characters and the reserved words.
  const safe = name.replace(/[\\/:*?"<>|\p{Cc}]/gu, "_");
  return /^(con|prn|aux|nul|com\d|lpt\d)\s*(\.|$)/i.test(safe) ? `_${safe}` : safe;
}

/** Time and date in the old MS-DOS form that ZIP uses. It starts in 1980. */
function dosTime(date: Date) {
  return [
    (date.getUTCHours() << 11) |
      (date.getUTCMinutes() << 5) |
      (date.getUTCSeconds() >> 1),
    (Math.max(0, date.getUTCFullYear() - 1980) << 9) |
      ((date.getUTCMonth() + 1) << 5) |
      date.getUTCDate(),
  ];
}

function u16(value: number) {
  const bytes = new Uint8Array(2);
  new DataView(bytes.buffer).setUint16(0, value, true);
  return bytes;
}

function u32(value: number) {
  const bytes = new Uint8Array(4);
  new DataView(bytes.buffer).setUint32(0, value, true);
  return bytes;
}

function join(parts: FileContent[]) {
  const joined = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let position = 0;
  for (const part of parts) {
    joined.set(part, position);
    position += part.length;
  }
  return joined;
}
