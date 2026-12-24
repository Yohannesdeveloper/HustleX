import test from "node:test";
import assert from "node:assert/strict";

test("FreeCvBuilder and userRetention modules exist", async () => {
  const { readFileSync } = await import("node:fs");
  const cvSource = readFileSync("src/utils/cvAts.ts", "utf8");
  assert.match(cvSource, /export function evaluateCvForAts/);
  const retentionSource = readFileSync("src/utils/userRetention.ts", "utf8");
  assert.match(retentionSource, /export function toggleBookmarkedJob/);
  assert.match(retentionSource, /export function saveJobSearch/);
  assert.match(retentionSource, /export function recordViewedJob/);
});
