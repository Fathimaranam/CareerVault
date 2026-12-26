// Checks an uploaded file. The browser's own statement about the file type is
// ignored, because anyone can change it. Both the server and the browser use
// this code, but only the server's check protects anything.

// The types this code can recognize. FilePolicy decides which are accepted.
const FILE_TYPES = {
  pdf: {
    mimeType: "application/pdf",
    extensions: ["pdf"],
    firstBytes: [0x25, 0x50, 0x44, 0x46, 0x2d], // "%PDF-"
  },
  jpeg: {
    mimeType: "image/jpeg",
    extensions: ["jpg", "jpeg"],
    firstBytes: [0xff, 0xd8, 0xff],
  },
  png: {
    mimeType: "image/png",
    extensions: ["png"],
    firstBytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  },
};

export type FileType = keyof typeof FILE_TYPES;
export type FilePolicy = { types: readonly FileType[]; maxBytes: number };

/** Checks what is known before the file is read. Returns the problem, if any. */
export function checkNameAndSize(
  file: { name: string; size: number },
  policy: FilePolicy,
) {
  const extension = /\.([^.]+)$/.exec(file.name)?.[1].toLowerCase() ?? "";
  if (!extensionsOf(policy).includes(extension)) {
    return `This file format is not supported. Choose a ${listTypes(policy)} file.`;
  }
  if (file.size === 0) return "This file is empty. Choose another file.";
  if (file.size > policy.maxBytes) return tooLarge(policy);
}

/** The full check. The type comes from the contents, not from the name. */
export function checkFile(
  { name, content }: { name: string; content: Uint8Array },
  policy: FilePolicy,
): { mimeType: string } | { problem: string } {
  const problem = checkNameAndSize({ name, size: content.length }, policy);
  if (problem) return { problem };

  // Any accepted type will do: a photo is sometimes a PNG with a .jpg name.
  const type = policy.types
    .map((type) => FILE_TYPES[type])
    .find(({ firstBytes }) =>
      firstBytes.every((byte, index) => content[index] === byte),
    );
  if (type) return { mimeType: type.mimeType };
  return {
    problem: `This does not look like a real ${listTypes(policy)} file. It may be damaged or renamed.`,
  };
}

export function tooLarge(policy: FilePolicy) {
  return `This file is too large. The limit is ${sizeLimit(policy)}.`;
}

/** For the hint of a file field, such as "PDF or PNG, up to 4 MB." */
export function describePolicy(policy: FilePolicy) {
  return `${listTypes(policy)}, up to ${sizeLimit(policy)}.`;
}

/** For the `accept` setting of a file field, such as ".pdf,.png". */
export function acceptList(policy: FilePolicy) {
  return extensionsOf(policy)
    .map((extension) => `.${extension}`)
    .join(",");
}

function extensionsOf(policy: FilePolicy) {
  return policy.types.flatMap((type) => FILE_TYPES[type].extensions);
}

function listTypes(policy: FilePolicy) {
  const names = extensionsOf(policy).map((extension) => extension.toUpperCase());
  const last = names.pop();
  return names.length ? `${names.join(", ")} or ${last}` : `${last}`;
}

function sizeLimit(policy: FilePolicy) {
  return `${Number((policy.maxBytes / 1024 / 1024).toFixed(1))} MB`;
}
