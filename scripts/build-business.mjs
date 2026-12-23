import { build } from "esbuild";
import { mkdirSync } from "node:fs";
mkdirSync(".preview", { recursive: true });
const shared = { bundle: true, minify: true, target: "es2022" };
const browser = await build({
  ...shared,
  entryPoints: ["business/client.jsx"],
  write: false,
  jsx: "automatic",
  jsxImportSource: "preact",
});
await build({
  ...shared,
  entryPoints: ["business/worker.mjs"],
  outfile: ".preview/business.mjs",
  format: "esm",
  loader: { ".css": "text" },
  plugins: [
    {
      name: "browser",
      setup(b) {
        b.onResolve({ filter: /client\.bundle$/ }, () => ({ path: "browser", namespace: "ui" }));
        b.onLoad({ filter: /.*/, namespace: "ui" }, () => ({
          contents: browser.outputFiles[0].text,
          loader: "text",
        }));
      },
    },
  ],
});
