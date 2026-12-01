import assert from "node:assert/strict";
import test from "node:test";

import { activeBlockFormat, editMarkdown } from "../src/lib/markdownEditing.ts";

test("switches paragraph styles and keeps the caret on the same text", () => {
  const heading = editMarkdown("## Ideas", { start: 5, end: 5 }, "heading");
  assert.deepEqual(heading, { body: "# Ideas", selection: { start: 4, end: 4 } });
  assert.equal(activeBlockFormat(heading.body, heading.selection), "heading");
  assert.equal(editMarkdown(heading.body, heading.selection, "paragraph").body, "Ideas");
});

test("numbers selected lines without changing the next paragraph", () => {
  const body = "- first\n- [x] second\n\nAfter";
  const formatted = editMarkdown(body, { start: 2, end: body.indexOf("\n\n") + 1 }, "ordered");
  assert.equal(formatted.body, "1. first\n2. second\n\nAfter");
  assert.equal(activeBlockFormat(formatted.body, formatted.selection), "ordered");
  assert.equal(activeBlockFormat(formatted.body, { start: 0, end: formatted.body.length }), null);
});

test("strikethrough toggles around the selection and leaves surrounding spaces", () => {
  const formatted = editMarkdown("one two three", { start: 3, end: 8 }, "strike");
  assert.deepEqual(formatted, { body: "one ~~two~~ three", selection: { start: 6, end: 9 } });
  assert.equal(editMarkdown(formatted.body, formatted.selection, "strike").body, "one two three");
});

test("preserves the selected note text when inserting a table", () => {
  const body = "First line\nSecond line\n\nAfter";
  const formatted = editMarkdown(body, { start: 0, end: 5 }, "table");
  assert.equal(formatted.body, "First line\nSecond line\n\n| Column 1 | Column 2 |\n| --- | --- |\n|  |  |\n\nAfter");
  assert.equal(formatted.body.slice(formatted.selection.start, formatted.selection.end), "Column 1");
});
