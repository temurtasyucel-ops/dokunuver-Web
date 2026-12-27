import { mkdirSync, writeFileSync } from "node:fs";
mkdirSync(".preview", {recursive:true});
writeFileSync(".preview/worker.mjs", 'export default {fetch(){return Response.redirect("https://dokunuver.com.tr/nfc",301)}}');
