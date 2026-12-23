import test from "node:test";
import assert from "node:assert/strict";
import { phone, live, renew, profile, requestData, today } from "../business/model.mjs";
const example = {
  name: "Deneme",
  slug: "test-1",
  industry: "Salon",
  city: "İzmir",
  service: "Kesim",
  phone: "05000000000",
  plan: "records",
  state: "active",
  until_date: "2028-02-29",
  description: "Test",
};
test("Türkiye telefon biçimleri", () => {
  assert.equal(phone("+90 (500) 000 00 00"), "905000000000");
  assert.equal(phone("8500000000"), "");
  assert.equal(phone("entry"), "");
});
test("Yayın Türkiye saatiyle gün sonunda kapanır", () => {
  const p = profile(example);
  assert.equal(live(p, "2028-02-29"), true);
  assert.equal(live(p, "2028-03-01"), false);
  assert.equal(today(Date.parse("2028-02-29T21:00Z")), "2028-03-01");
  for (const state of ["cancelled", "paused", "draft"])
    assert.equal(live({ ...p, state }, "2028-02-01"), false);
});
test("Ay ve yıl yenileme kısa aylarda gün taşırmaz", () => {
  assert.equal(renew("2028-02-29", 12), "2029-02-28");
  assert.equal(renew("2028-01-31", 1), "2028-02-29");
});
test("Geçersiz bağlantılar ve tarihler reddedilir", () => {
  for (const slug of ["demo", "../test", "-abc", "x"])
    assert.throws(() => profile({ ...example, slug }));
  assert.throws(() => profile({ ...example, until_date: "2027-02-29" }));
});
test("Form kapsamı, iletişim onayı ve bot kontrolü", () => {
  const form = { phone: example.phone, plan: "web", business: "Test", ack: "on", note: "Test" };
  assert.equal(requestData(form, example)[3], "records");
  assert.throws(() => requestData({ ...form, ack: "" }));
  assert.throws(() => requestData({ ...form, url: "junk" }));
});

test("Randevu talepleri geçmiş zaman ve eksik saat kabul etmez", () => {
  const form = { phone: example.phone, plan: "web", business: "Test", ack: "on", note: "" };
  const owner = { ...example, form_type: "appointment" };
  for (const preferred of ["2020-01-01T12:00", "2027-02-29T18:00", "", undefined])
    assert.throws(() => requestData({ ...form, preferred }, owner));
  const preferred = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 16);
  assert.equal(requestData({ ...form, preferred }, owner)[6], preferred);
});
test("Kurs ve teklif formları gerekli alanlarını denetler", () => {
  const form = { phone: example.phone, plan: "records", business: "Test", ack: "on", note: "" };
  const course = { ...example, form_type: "course" };
  assert.throws(() => requestData(form, course));
  assert.equal(requestData({ ...form, preferred: "Hafta sonu" }, course)[6], "Hafta sonu");
  assert.throws(() => requestData(form, { ...example, form_type: "inquiry" }));
});
