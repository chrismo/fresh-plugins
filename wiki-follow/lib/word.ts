// No `editor.*` calls here, so this half runs under node.

// Offsets and columns are UTF-8 bytes, as in the editor's API.

export function wordAt(
  text: string,
  offset: number,
  byteLength: (s: string) => number,
): string | null {
  let scanned = 0;
  let at = 0;
  for (const m of text.matchAll(/\w+/g)) {
    at += byteLength(text.slice(scanned, m.index));
    if (offset < at) return null;
    at += m[0].length; // \w is ASCII, so length is bytes
    if (offset <= at) return m[0];
    scanned = m.index + m[0].length;
  }
  return null;
}

export function lineColumn(
  text: string,
  offset: number,
  byteLength: (s: string) => number,
): { line: number; column: number } {
  let line = 1;
  let column = offset + 1;
  for (const content of text.split("\n")) {
    const length = byteLength(content) + 1;
    if (column <= length) break;
    column -= length;
    line++;
  }
  return { line, column };
}
