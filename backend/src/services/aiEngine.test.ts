import assert from "node:assert/strict";
import { test } from "node:test";
import { analyzeOutfit, generateLooks, renderTryOn, STYLE_CATEGORIES } from "./aiEngine.js";

test("analyzeOutfit is deterministic for a given seed", () => {
  const a = analyzeOutfit({ seed: "photo-123" });
  const b = analyzeOutfit({ seed: "photo-123" });
  assert.deepEqual(a, b);
});

test("analyzeOutfit produces scores within 0–100", () => {
  const a = analyzeOutfit({ seed: "any-seed" });
  for (const score of Object.values(a.scores)) {
    assert.ok(score >= 0 && score <= 100, `score out of range: ${score}`);
  }
});

test("preferred style is honoured when valid", () => {
  const a = analyzeOutfit({ seed: "x", preferredStyles: ["Old Money"] });
  assert.equal(a.styleDirection, "Old Money");
  assert.ok(STYLE_CATEGORIES.includes(a.styleDirection));
});

test("generateLooks returns the requested count", () => {
  assert.equal(generateLooks({ seed: "s", count: 5 }).length, 5);
  assert.equal(generateLooks({ seed: "s", count: 20 }).length, 20);
});

test("renderTryOn echoes the chosen items", () => {
  const result = renderTryOn({ seed: "s", items: ["Chelsea Boot", "Blazer"] });
  assert.deepEqual(result.items, ["Chelsea Boot", "Blazer"]);
  assert.ok(result.fitConfidence >= 0 && result.fitConfidence <= 100);
});
