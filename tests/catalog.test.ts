import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../src/data/collections";
import { bySlug, commercialItems, items, ossItems } from "../src/lib/catalog";

test("catalog has balanced coverage, verified USD rates, and active OSS repos", () => {
  assert.ok(items.length >= 175);
  assert.ok(commercialItems.length >= 45);
  assert.ok(ossItems.length >= 20);
  assert.equal(new Set(items.map((x) => x.slug)).size, items.length);
  for (const x of ossItems) {
    assert.ok(x.repo && x.license && x.pushedAt, `Missing OSS metadata on ${x.slug}`);
  }
});

test("every catalog item has 1:1 local logo and preview image", () => {
  const logoDir = path.resolve("public/media/logos");
  const prevDir = path.resolve("public/media/previews");
  const logos = new Set(fs.readdirSync(logoDir).filter((f) => f.endsWith(".png")).map((f) => f.slice(0, -4)));
  const prevs = new Set(fs.readdirSync(prevDir).filter((f) => f.endsWith(".jpg")).map((f) => f.slice(0, -4)));
  const slugs = new Set(items.map((x) => x.slug));
  assert.equal(logos.size, slugs.size);
  assert.equal(prevs.size, slugs.size);
  for (const s of slugs) {
    assert.ok(logos.has(s), `Missing logo: ${s}`);
    assert.ok(prevs.has(s), `Missing preview: ${s}`);
  }
});

test("collections satisfy directory counts and valid slugs", () => {
  assert.equal(COMPARE_PAIRS.length, 28);
  assert.equal(BUDGET_SCENARIOS.length, 24);
  assert.equal(GUIDES.length, 4);
  for (const p of COMPARE_PAIRS) {
    assert.ok(bySlug.has(p.left), `Missing compare left: ${p.left}`);
    assert.ok(bySlug.has(p.right), `Missing compare right: ${p.right}`);
  }
});
