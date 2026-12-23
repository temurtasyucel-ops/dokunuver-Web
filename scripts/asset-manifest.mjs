import fs from "node:fs";
import { createHash } from "node:crypto";
import { extname } from "node:path";
const root = ".open-next/assets/";
const manifest = {};
for (const file of fs.readdirSync(root, { recursive: true })) {
  if (!fs.statSync(root + file).isFile() || file.endsWith(".gitkeep")) continue;
  const bytes = fs.readFileSync(root + file);
  const hash = createHash("sha256")
    .update(bytes.toString("base64") + extname(file))
    .digest("hex")
    .slice(0, 32);
  manifest["/" + file.replaceAll("\\", "/")] = { hash, size: bytes.length };
}
console.log(JSON.stringify(manifest));
