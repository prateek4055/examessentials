import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { loadPosterData } from "../load-poster-data.js";

test("poster launch prices, images and product links", async () => {
  const { posters, calculateVariantPrice, buildPosterProductSchema } = await loadPosterData();
  assert.equal(posters.length, 20);
  assert.equal(new Set(posters.map(p => p.slug)).size, 20);
  assert.deepEqual(posters.filter(p => p.amazonUrl).map(p => p.slug), ["muscular-system-full-body-anatomy"]);
  for (const p of posters) {
    assert.ok(fs.existsSync("public" + p.image), p.slug);
    assert.deepEqual(p.sizes, ["A3", "A2"]);
    for (const material of ["matte", "framed", "acrylic"]) {
      assert.deepEqual(p.sizes.map(size => calculateVariantPrice(p.price, material, size)),
        material === "matte" ? [799, 899] : [1799, 1799]);
    }
    const offer = buildPosterProductSchema(p).offers;
    assert.equal(offer.price, 899);
    assert.equal(offer.priceCurrency, "INR");
  }
});
