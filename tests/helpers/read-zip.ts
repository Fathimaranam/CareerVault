import { crc32 } from "node:zlib";

/** Reads a ZIP the way programs do: from the directory at its end. */
export function readZip(zip: Buffer) {
  const end = zip.length - 22;
  if (zip.readUInt32LE(end) !== 0x06054b50) throw new Error("The ZIP has no end");
  const count = zip.readUInt16LE(end + 10);
  let at = zip.readUInt32LE(end + 16);

  const files: { name: string; content: Buffer }[] = [];
  for (let i = 0; i < count; i++) {
    if (zip.readUInt32LE(at) !== 0x02014b50) throw new Error("No directory entry");
    const crc = zip.readUInt32LE(at + 16);
    const size = zip.readUInt32LE(at + 24);
    const nameLength = zip.readUInt16LE(at + 28);
    const name = zip.toString("utf8", at + 46, at + 46 + nameLength);
    const file = zip.readUInt32LE(at + 42);
    if (zip.readUInt32LE(file) !== 0x04034b50) throw new Error("No file header");
    const start = file + 30 + zip.readUInt16LE(file + 26) + zip.readUInt16LE(file + 28);
    const content = zip.subarray(start, start + size);
    if (content.length !== size || crc32(content) !== crc) throw new Error("Damaged");
    files.push({ name, content });
    at += 46 + nameLength;
  }
  if (at !== end) throw new Error("The directory has the wrong size");
  return files;
}
