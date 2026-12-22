import test from "node:test";
import assert from "node:assert/strict";
import { quote } from "../lib/packages.mjs";

const settings = {stands:[{id:"desk",enabled:true,title:"Masaüstü",price:50}]};
const products = [
  {id:"a",title:"Google",price:200,stand_ids:["desk"]},
  {id:"b",title:"İlan",price:199.99,stand_ids:[]},
  {id:"c",title:"Kapalı",price:20,enabled:false}
];

test("Stands are charged per compatible card and itemized in the offer", () => {
  const q = quote(products, settings, {a:2,b:1,c:3}, "desk");
  assert.equal(q.total,699.99);
  assert.match(q.message,/2 × Google \+ Masaüstü/);
  assert.match(q.message,/1 × İlan \(standsız\)/);
  assert.doesNotMatch(q.message,/Kapalı/);
});
test("Ignore unsupported counts and unavailable stand choices", () => {
  for (const a of [0,-1,1.5,100,NaN]) assert.equal(quote(products, settings,{a},"desk").lines.length,0);
  assert.equal(quote(products, settings,{a:3},"other").total,600);
  assert.equal(quote(products, settings,{a:3},"desk").total,750);
});
