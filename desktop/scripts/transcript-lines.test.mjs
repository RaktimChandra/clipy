import assert from "node:assert/strict";
import { test } from "node:test";
import { groupTranscriptLines } from "../src/lib/transcriptLines.ts";

test("breaks a line after a danda, an Arabic question mark or an Urdu full stop", () => {
  for (const [end, next] of [
    ["है।", "अब"],
    ["حالك؟", "أنا"],
    ["ہے۔", "اب"],
  ]) {
    const lines = groupTranscriptLines([
      { startMs: 0, endMs: 400, text: "ठीक" },
      { startMs: 400, endMs: 800, text: end },
      { startMs: 850, endMs: 1200, text: next },
    ]);
    assert.equal(lines.length, 2, `${end} should end the line`);
  }
});
