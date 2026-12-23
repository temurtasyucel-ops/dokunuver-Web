import { Miniflare } from "miniflare";
import { readFileSync } from "node:fs";
import "./build-business.mjs";

// Use an isolated, in-memory D1 database. Never import production customer records.
const sim = new Miniflare({
  host: "127.0.0.1",
  port: 8787,
  workers: [
    {
      name: "dokunuver-web",
      modules: [{ type: "ESModule", path: ".preview/business.mjs" }],
      compatibilityDate: "2026-08-06",
      d1Databases: ["DB"],
      bindings: { PUBLIC_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "" },
      serviceBindings: { NFC: "dokunuver-nfc" },
    },
    {
      name: "dokunuver-nfc",
      modules: [{ type: "ESModule", path: ".preview/production.mjs" }],
      compatibilityDate: "2026-08-06",
      compatibilityFlags: ["nodejs_compat", "global_fetch_strictly_public"],
      bindings: { VERCEL_ENV: "preview" },
      assets: {
        routerConfig: { has_user_worker: true },
        directory: ".open-next/assets",
        binding: "ASSETS",
      },
    },
  ],
});
try {
  const db = await sim.getD1Database("DB", "dokunuver-web");
  const sql = readFileSync("business/schema.sql", "utf8");
  const statements = sql.match(/CREATE TRIGGER[\s\S]*?END;|CREATE (?:TABLE|INDEX)[\s\S]*?;/g);
  for (const stmt of statements) await db.prepare(stmt).run();
  if (process.argv.includes("--check")) {
    for (const path of [
      "/",
      "/isletme/demo",
      "/web-sitesi",
      "/nfc",
      "/panel/login",
      "/robots.txt",
      "/sitemap.xml",
    ]) {
      const res = await sim.dispatchFetch("https://example.test" + path);
      if (!res.ok) throw Error(path + " " + res.status);
      console.log(path, res.status);
    }
    const res = await sim.dispatchFetch("https://example.test/basvuru", {
      method: "POST",
      headers: { Origin: "https://example.test", "Content-Type": "application/json" },
      body: JSON.stringify({
        business: "Test",
        plan: "records",
        phone: "05000000000",
        ack: "on",
        note: "Test",
      }),
    });
    if (res.status !== 201) throw Error("Test submission " + res.status);
    console.log("D1", res.status);
    await sim.dispose();
  } else console.log((await sim.ready).href);
} catch (error) {
  await sim.dispose();
  throw error;
}
