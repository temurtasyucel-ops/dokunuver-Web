import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import "../scripts/build-business.mjs";
const { default: worker } = await import("../.preview/business.mjs");
const origin = "https://example.test";
const owner = "00000000-0000-4000-8000-000000000001";
const other = "00000000-0000-4000-8000-000000000002";
const admin = "test-admin-not-a-real-token";
const data = {
  action: "profile",
  name: "Salon Test",
  city: "İzmir",
  industry: "Bakım",
  description: "Test",
  phone: "05000000000",
  service: "Randevu",
  state: "active",
  plan: "records",
  until_date: "2099-01-01",
};
const lead = {
  business: "Test",
  phone: "05000000000",
  ack: "on",
  plan: "web",
  note: "Test",
  preferred: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
};
test("Worker işletme akışı ve farklı hesapların erişim sınırları", async (t) => {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync("business/schema.sql", "utf8"));
  t.after(() => db.close());
  const DB = {
    prepare(sql) {
      const statement = db.prepare(sql);
      let args = [];
      return {
        bind(...data) {
          args = data;
          return this;
        },
        run() {
          return { meta: statement.run(...args) };
        },
        first() {
          return statement.get(...args);
        },
        all() {
          return { results: statement.all(...args) };
        },
      };
    },
    batch(stmts) {
      return stmts.map((x) => x.all());
    },
  };
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const token = options.headers.authorization.slice(7);
    if (![admin, owner, other].includes(token))
      return Response.json({}, { status: 401 });
    return Response.json(
      url.endsWith("/user")
        ? { id: token, email_confirmed_at: "2026" }
        : token === admin,
    );
  });
  const call = (path, token, p) =>
    worker.fetch(
      new Request(origin + path, {
        method: p ? "POST" : "GET",
        headers: {
          origin,
          authorization: token ? "Bearer " + token : "",
          "content-type": "application/json",
        },
        body: p ? JSON.stringify(p) : undefined,
      }),
      { DB },
    );
  const manage = (token, p) => call("/yonetim/veri", token, p);
  for (const [url, plan] of [
    ["/web-sitesi", "web"],
    ["/kayit-sistemi", "records"],
    ["/otomasyon", "auto"],
  ]) {
    const r = await call(url);
    assert.equal(r.status, 200);
    assert.ok((await r.text()).includes('value="' + plan + '" selected'));
  }
  assert.equal((await manage()).status, 401);
  assert.equal((await manage(other)).status, 403);
  for (const [slug, id] of [
    ["bir", owner],
    ["iki", other],
  ]) {
    assert.equal(
      (await manage(admin, { ...data, slug, owner_id: id })).status,
      200,
    );
    assert.equal((await manage(admin, { ...data, slug })).status, 409);
    assert.equal((await call("/isletme/" + slug)).status, 200);
    assert.equal(
      (await call("/basvuru", null, { ...lead, profile: slug })).status,
      201,
    );
    assert.equal(
      (await call("/basvuru", null, { ...lead, profile: slug })).status,
      409,
    );
  }
  assert.equal((await call("/basvuru", null, lead)).status, 201);
  assert.equal((await call("/urunler/iban")).status, 301);
  assert.match(await (await call("/nfc")).text(), /hediye/);
  const gift = { action: "card", profile: "bir", kind: "gift", brief: "" };
  assert.equal((await manage(owner, gift)).status, 403);
  assert.equal((await manage(admin, gift)).status, 200);
  assert.equal((await manage(admin, gift)).status, 409);
  assert.equal((await manage(other, { ...gift, kind: "extra" })).status, 403);
  assert.equal((await manage(owner, { ...gift, kind: "custom" })).status, 200);
  assert.equal((await (await manage(other)).json()).cards.length, 0);
  const id = (await (await manage(owner)).json()).cards[0].id;
  const finish = { action: "cardStatus", id, status: "delivered" };
  assert.equal((await manage(owner, finish)).status, 403);
  assert.equal((await manage(admin, finish)).status, 200);
  assert.equal((await manage(admin, finish)).status, 409);
  assert.equal(
    (await call("/panel")).headers.get("location"),
    origin + "/yonetim",
  );
  for (const kind of ["web", "auto"]) {
    const task = {
      action: "work",
      kind,
      profile: "bir",
      state: "planned",
      title: "Yeni kayıt",
      notes: "Özel",
      due: "2027-01-01",
    };
    assert.equal((await manage(owner, task)).status, 403);
    assert.equal((await manage(admin, task)).status, 200);
    assert.deepEqual((await (await manage(owner)).json()).work, []);
    const item = (await (await manage(admin)).json()).work.find(
      (x) => x.kind === kind,
    );
    const edit = { ...item, action: "work", state: "live" };
    assert.equal((await manage(admin, edit)).status, 200);
    assert.equal((await manage(admin, edit)).status, 409);
  }
  const summary = await (await manage(admin)).json();
  assert.equal(summary.requests.length, 3);
  const first = await (await manage(owner)).json();
  assert.equal(first.profiles.length, 1);
  assert.equal(first.changes.length, 1);
  assert.equal(first.requests.length, 1);
  assert.equal(first.requests[0].profile, "bir");
  assert.equal(first.requests[0].plan, "records");
  const change = { action: "stage", stage: "won", id: first.requests[0].id };
  assert.equal((await manage(other, change)).status, 404);
  assert.equal((await manage(owner, change)).status, 200);
  assert.equal(
    (await manage(owner, { ...data, slug: "bir", edit: true })).status,
    403,
  );
  assert.equal(
    (
      await manage(admin, {
        ...data,
        slug: "bir",
        owner_id: owner,
        state: "paused",
        edit: true,
      })
    ).status,
    200,
  );
  assert.equal((await manage(owner)).status, 403);
  assert.equal((await call("/isletme/bir")).status, 404);
  assert.equal(
    (await call("/basvuru", null, { ...lead, profile: "bir" })).status,
    404,
  );
});
