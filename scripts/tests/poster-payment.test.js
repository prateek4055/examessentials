import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { quote, verified } from "../../supabase/functions/poster-checkout/validation.js";
import { loadPosterData } from "../load-poster-data.js";

test("server prices all 120 choices independently of browser prices", async () => {
  const { posters, calculateVariantPrice } = await loadPosterData();
  for (const p of posters) for (const selectedSize of p.sizes)
    for (const selectedMaterial of ["matte","framed","acrylic"]) {
      const q = quote([{id:p.id, selectedSize, selectedMaterial, quantity:2, price:1, unitPrice:1}]);
      assert.equal(q.amount, 200 * calculateVariantPrice(p.price,selectedMaterial,selectedSize));
      assert.equal(q.items[0].title, p.title);
    }
});

test("invalid carts fail closed", () => {
  const item = { id:"1", selectedSize:"A3", selectedMaterial:"matte", quantity:1 };
  for (const change of [{id:"21"},{selectedSize:"A1"},{selectedMaterial:"other"},
    ...[0,-1,1.5,"1",Infinity].map(quantity=>({quantity}))])
    assert.throws(()=>quote([{...item,...change}]));
  assert.throws(()=>quote([]));
});

test("only matching captured INR payments with a valid signature pass", async () => {
  const order = {order_id:"order_test",amount:79900};
  const payment = {...order,id:"pay_test",status:"captured",amount_refunded:0,currency:"INR"};
  const signature = createHmac("sha256","dummy").update("order_test|pay_test").digest("hex");
  const verify = (change,sig=signature)=>verified("dummy",order,payment.id,sig,{...payment,...change});
  assert.equal(await verify({}),true);
  assert.equal(await verify({},"0".repeat(64)),false);
  for(const change of [{amount:1},{currency:"USD"},{status:"authorized"},{amount_refunded:1},
    {id:"pay_other"},{order_id:"order_other"}]) assert.equal(await verify(change),false);
});
