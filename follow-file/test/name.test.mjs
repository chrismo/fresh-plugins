//     node --test follow-file/test/name.test.mjs
//
// Node 24 strips the TypeScript types on import.

import test from "node:test";
import assert from "node:assert/strict";

import { lineColumn, namesAt } from "../lib/name.ts";

const bytes = (s) => Buffer.byteLength(s, "utf8");
const all = (text, offset) => namesAt(text, offset, bytes);
const at = (text, offset) => all(text, offset)[0] ?? null;

const line = "See also FuzzyAndFixed, NapkinLookAndFeel";

test("the cursor anywhere in a word finds it", () => {
  assert.equal(at(line, 9), "FuzzyAndFixed");
  assert.equal(at(line, 15), "FuzzyAndFixed");
});

test("the cursor just past a word still finds it", () => {
  assert.equal(at(line, 22), "FuzzyAndFixed");
  assert.equal(at(line, bytes(line)), "NapkinLookAndFeel");
});

test("the cursor touching no word finds nothing", () => {
  assert.equal(at(line, 23), null);
  assert.equal(at("", 0), null);
  assert.equal(at("Foo\n\nBar", 4), null);
});

test("offsets are UTF-8 bytes, not UTF-16 units", () => {
  const text = "a tool—one of “many” 🎸\nsee AgileAnders";
  const start = bytes(text.slice(0, text.indexOf("AgileAnders")));
  assert.equal(at(text, start), "AgileAnders");
  assert.equal(at(text, start + 11), "AgileAnders");
  assert.equal(at(text, start - 1), "see");
});

test("digits and underscores are part of a page name", () => {
  assert.equal(at("(2_0_DVAssistUIChanges)", 5), "2_0_DVAssistUIChanges");
  assert.equal(at("46AbstractionLayers.", 0), "46AbstractionLayers");
});

test("markup and punctuation around a name are left out", () => {
  assert.equal(at("<b>AgileBiz</b>", 5), "AgileBiz");
  assert.equal(at("AgileBiz's", 2), "AgileBiz");
});

test("lineColumn is 1-based, with the column in bytes", () => {
  const lc = (text, offset) => lineColumn(text, offset, bytes);
  assert.deepEqual(lc("abc\ndef", 0), { line: 1, column: 1 });
  assert.deepEqual(lc("abc\ndef", 3), { line: 1, column: 4 });
  assert.deepEqual(lc("abc\ndef", 4), { line: 2, column: 1 });
  assert.deepEqual(lc("a—b\nc—🎸 Foo", 15), { line: 2, column: 10 });
  assert.deepEqual(lc("abc\n", 4), { line: 2, column: 1 });
});

test("a hyphenated name comes before the single word under the cursor", () => {
  assert.deepEqual(all("see ghostty-back-to-jetbrains-2026.md", 13), ["ghostty-back-to-jetbrains-2026", "back"]);
  assert.deepEqual(all("an AgileBiz-related page", 5), ["AgileBiz-related", "AgileBiz"]);
});

test("a plain name is offered once", () => {
  assert.deepEqual(all("[micro](micro.md)", 3), ["micro"]);
});

test("dashes used as punctuation are not part of a name", () => {
  assert.deepEqual(all("AgileBiz -- and more", 8), ["AgileBiz"]);
  assert.deepEqual(all("AgileBiz -- and more", 10), []);
  assert.deepEqual(all("- micro", 2), ["micro"]);
});
