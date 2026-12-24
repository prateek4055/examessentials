import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync(new URL("../../src/apps/medposterhub/data/posters.ts", import.meta.url), "utf8");

test("poster catalog keeps the 20-product launch set and agreed price ladder", () => {
  const slugs = [...source.matchAll(/slug:\s*"([^"]+)"/g)].map((match) => match[1]);
  assert.equal(slugs.length, 20, "the launch catalog must contain exactly 20 posters");
  assert.equal(new Set(slugs).size, 20, "poster slugs must be unique");
  assert.match(source, /return isA2orA1 \? 899 : 799;/);
  assert.match(source, /if \(material === "framed"\) \{\s*return 1799;/s);
  assert.match(source, /if \(material === "acrylic"\) \{\s*return 1799;/s);
});
