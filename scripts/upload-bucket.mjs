import fs from "node:fs";
import { createHash } from "node:crypto";
const tty = process.stdin;
if (!tty.isTTY) throw new Error("An interactive terminal is required");
tty.setRawMode(true);
tty.setEncoding("utf8");
console.log("Ready for asset session");
let input = "";
for await (const chunk of tty) {
  input += chunk;
  if (input.includes("\r") || input.includes("\n")) break;
}
tty.setRawMode(false);
const { jwt, buckets } = JSON.parse(input.trim());
const files = new Map();
for (const file of fs.readdirSync(".open-next/assets", { recursive: true })) {
  const path = ".open-next/assets/" + file;
  if (!fs.statSync(path).isFile()) continue;
  const ext = file.slice(file.lastIndexOf(".") + 1);
  const bytes = fs.readFileSync(path).toString("base64");
  const hash = createHash("sha256")
    .update(bytes + (file.includes(".") ? "." + ext : ""))
    .digest("hex")
    .slice(0, 32);
  files.set(hash, {
    bytes,
    type:
      { css: "text/css", js: "application/javascript", png: "image/png", ico: "image/x-icon" }[ext] ||
      "application/octet-stream",
  });
}
for (const bucket of buckets) {
  const body = new FormData();
  for (const hash of bucket) {
    const item = files.get(hash);
    if (!item) throw new Error("Asset hash mismatch");
    body.append(hash, new Blob([item.bytes], { type: item.type }), hash);
  }
  const res = await fetch(
    "https://api.cloudflare.com/client/v4/accounts/" +
      process.argv[2] +
      "/workers/assets/upload?base64=true",
    { method: "POST", body, headers: { authorization: "Bearer " + jwt } },
  );
  const r = await res.json();
  if (!res.ok) throw new Error(String(res.status) + " " + r.errors?.[0]?.code);
  console.log("Bucket", res.status);
  if (r.result?.jwt) console.log("Completion=" + r.result.jwt);
}
process.exit(0);
