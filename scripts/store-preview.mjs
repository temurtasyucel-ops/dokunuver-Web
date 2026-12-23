import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { validateContent, visibleProducts } from "../lib/site-content.mjs";

const data = validateContent(JSON.parse(readFileSync(".preview/catalog.json", "utf8")));
data.products = visibleProducts(data);
const result = await build({
  stdin: { contents: `
    import { render } from "preact";
    import Home from "./app/nfc/page";
    import Contact from "./app/iletisim/page";
    import { ProductPage } from "./app/components/storefront/Storefront";
    import "./app/globals.css";
    import { getSiteContent } from "./lib/site-content-server";
    async function start() {
      const path = location.pathname;
      const view = path === "/" ? await Home() : path === "/iletisim" ? await Contact() :
        <ProductPage content={await getSiteContent()} id={path.split("/")[2]} />;
      render(view, document.getElementById("preview"));
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
      document.addEventListener("click",e => {
        const menu = e.target.closest("details nav a")?.closest("details");
        if (menu) menu.open = false;
      });
    }
    start();
  `, loader: "jsx", resolveDir: process.cwd() },
  jsx: "automatic", jsxImportSource: "preact", alias: {react: "preact/compat"},
  bundle: true, minify: true, write: false, outfile: "shop.js", loader: {".js":"jsx"},
  plugins: [{name:"public-only",setup(b) {
    b.onResolve({filter:/^(next\/(link|navigation)|.*site-content-server)$/}, a => ({
      path: a.path.split("/").pop(), namespace:"preview"
    }));
    b.onLoad({filter:/.*/,namespace:"preview"}, a => ({resolveDir:process.cwd(),contents:
      a.path==="link" ? 'import {h} from "preact";export default function Link({href,...props}){return h("a",{...props,href:href.replace(/^\\/nfc#/,"/#")})}' :
      a.path==="navigation" ? 'export function notFound(){location.replace("/")}' :
      "export const getSiteContent=async()=>" + JSON.stringify(data).replace(/^\{/, "({") + ")"
    }));
  }}]
});
const files = Object.fromEntries(result.outputFiles.map(f=>["/shop."+f.path.split(".").pop(),gzipSync(f.contents).toString("base64")]));
const pages = ["/","/iletisim",...data.products.map(p=>"/urunler/"+p.id)];
const worker = `
const files=${JSON.stringify(files)};
const pages=${JSON.stringify(pages)};
export default {async fetch(req){
 const path = new URL(req.url).pathname;
 const headers = {"X-Robots-Tag":"noindex, nofollow","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
 if(!["GET","HEAD"].includes(req.method))return new Response(null,{status:405});
 if(files[path]){
  const bytes=Uint8Array.from(atob(files[path]),c=>c.charCodeAt(0));
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),{headers:{...headers,"Content-Type":path.endsWith(".js")?"text/javascript; charset=utf-8":"text/css; charset=utf-8"}});
 }
 if(/^\\/images\\/[a-z-]+\\.png$/.test(path)){
  const r=await fetch("https://raw.githubusercontent.com/temurtasyucel-ops/dokunuver-Web/a04b9d62c4e7145789f999928ae1a29d038ab74f/public"+path,{cf:{cacheEverything:true,cacheTtl:86400}});
  return new Response(r.body,{status:r.status,headers:{"Content-Type":"image/png","Cache-Control":"public,max-age=86400"}});
 }
 if(["/kvkk","/gizlilik","/i/demo"].includes(path))return Response.redirect("https://dokunuver.com.tr"+path,302);
 if(!pages.includes(path))return new Response("Bulunamadı",{status:404});
 return new Response('<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Dokunuver · Mağaza önizleme</title><link rel="stylesheet" href="/shop.css"><body style="margin:0"><div style="background:#411526;color:white;text-align:center;padding:7px;font:13px Arial">Mağaza önizlemesi · Fiyatları WhatsApp üzerinden teyit edin.</div><div id="preview"></div><script src="/shop.js"></script></body></html>',{headers:{...headers,"Content-Type":"text/html; charset=utf-8"}});
}};`;
writeFileSync(".preview/worker.mjs",worker);
