import assert from "node:assert/strict";
import { test } from "node:test";

import { styledEntry } from "../lib/entry.ts";

// fresh rejects the whole panel spec ("missing field `text`") when any entry
// omits `text`, even one built from segments, and the dock renders blank.
test("a styled entry always carries text alongside its segments", () => {
  const segments = [{ text: "M " }, { text: "main.rs", style: { fg: "x" } }];
  assert.deepEqual(styledEntry(segments), { text: "", segments });
});

test("a truncation width is passed through when given", () => {
  const segments = [{ text: "main.rs" }];
  assert.deepEqual(styledEntry(segments, 20), { text: "", segments, truncateToChars: 20 });
});
