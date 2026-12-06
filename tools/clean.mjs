// Removes generated build output (dist/ and release/).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const p = (...parts) => path.join(root, ...parts);

const DRY = process.argv.includes("--dry-run");
const targets = [];

for (const dir of ["dist", "release"]) {
  if (fs.existsSync(p(dir))) targets.push(p(dir));
}

const size = f => {
  const s = fs.statSync(f);
  return s.isDirectory() ? fs.readdirSync(f).reduce((t, x) => t + size(path.join(f, x)), 0) : s.size;
};

if (!targets.length) { console.log("Nothing to clean."); process.exit(0); }
let bytes = 0;
for (const t of targets) {
  const b = size(t); bytes += b;
  console.log(`${DRY ? "would remove" : "removed"}  ${path.relative(root, t)}${fs.statSync(t).isDirectory() ? "/" : ""}  (${(b / 1e6).toFixed(2)} MB)`);
  if (!DRY) fs.rmSync(t, { recursive: true, force: true });
}
console.log(`\n${DRY ? "Would free" : "Freed"} ${(bytes / 1e6).toFixed(2)} MB.`);
