import { build } from "esbuild";
import { Miniflare } from "miniflare";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";

mkdirSync(".preview", { recursive: true });
const path = ".preview/production.mjs";
await build({
  entryPoints: [".open-next/worker.js"], bundle: true, platform: "node", format: "esm",
  target: "es2022", minify: true, external: ["cloudflare:*"], outfile: path,
  banner: { js: "import {createRequire} from 'node:module';const require=createRequire('/worker.js');" }
});

const runtime = new Miniflare({
  modules: [{type:"ESModule", path}],
  compatibilityDate: "2026-08-06",
  compatibilityFlags: ["nodejs_compat","global_fetch_strictly_public"],
  bindings: { VERCEL_ENV: "preview" },
  assets: {routerConfig:{has_user_worker:true},directory:".open-next/assets",binding:"ASSETS"}
});
try {
  for (const route of ["/nfc","/urunler/iban","/i/demo","/panel/login","/images/google-yorum-nfc.png"]) {
    const response = await runtime.dispatchFetch("https://example.com"+route,{redirect:"manual"});
    if (route === "/nfc" || route.startsWith("/urunler/")) {
      assert.ok([307,308].includes(response.status), route);
      assert.equal(new URL(response.headers.get("location"), "https://example.com").pathname, "/nfc");
    } else {
      assert.equal(response.status,200,route);
      assert.ok((await response.arrayBuffer()).byteLength > 0);
    }
    console.log(route, response.status);
  }
} finally {
  await runtime.dispose();
}
