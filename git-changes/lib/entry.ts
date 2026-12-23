export type Segment = { text: string; style?: Record<string, unknown> };

export type StyledEntry = {
  text: string;
  segments: Segment[];
  truncateToChars?: number;
};

/** The host fills `text` from the segments, but rejects the whole panel spec if
 * the field is missing. */
export function styledEntry(segments: Segment[], truncateToChars?: number): StyledEntry {
  const entry: StyledEntry = { text: "", segments };
  if (truncateToChars !== undefined) entry.truncateToChars = truncateToChars;
  return entry;
}
