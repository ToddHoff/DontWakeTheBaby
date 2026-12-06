// Builds the release bundle for Don't Wake The Baby.
//
//   npm run build            -> bumps patch version, writes dist/ and release/dont-wake-the-baby-<version>.zip
//   npm run build -- --same  -> rebuild without bumping version
//   npm run check            -> validates files and reports sizes, writes nothing

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const p = (...parts) => path.join(root, ...parts);
const readJSON = file => JSON.parse(fs.readFileSync(p(file), "utf8"));

const CHECK_ONLY = process.argv.includes("--check");
const MB = 1000 * 1000, MiB = 1024 * 1024;

const config = readJSON("build.config.json");
let version = readJSON("package.json").version;
if (!CHECK_ONLY && !process.argv.includes("--same")) {
  const v = version.split(".").map(Number);
  v[2] = (v[2] || 0) + 1;
  const next = v.join(".");
  const pkgFile = p("package.json");
  fs.writeFileSync(pkgFile, fs.readFileSync(pkgFile, "utf8").replace(`"version": "${version}"`, `"version": "${next}"`));
  version = next;
}

/* ---------- Validate ---------- */
const errors = [], warnings = [];
const html = fs.readFileSync(p("index.html"), "utf8");
const bridgeScriptIdx = html.indexOf("playgama-bridge.js");
const platformScriptIdx = html.indexOf('src="platform.js"');
if (bridgeScriptIdx < 0) errors.push("index.html: missing Playgama Bridge script tag");
if (platformScriptIdx < 0) errors.push("index.html: missing platform.js script tag");
if (bridgeScriptIdx >= 0 && platformScriptIdx >= 0 && bridgeScriptIdx > platformScriptIdx) {
  errors.push("index.html: playgama-bridge.js must load before platform.js");
}

const bridgeConfig = readJSON("playgama-bridge-config.json");
if (!Array.isArray(bridgeConfig.leaderboards) || !bridgeConfig.leaderboards.some(l => l.isMain)) {
  warnings.push("playgama-bridge-config.json: no leaderboard marked isMain");
}

/* ---------- Assemble ---------- */
const files = [];
const out = p("dist");
function emit(rel, data, initial) {
  const bytes = Buffer.isBuffer(data) ? data.length : Buffer.byteLength(data);
  files.push({ rel, bytes, initial });
  if (CHECK_ONLY) return;
  const dest = path.join(out, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, data);
}
if (!CHECK_ONLY) fs.rmSync(out, { recursive: true, force: true });

// Stamp current version into platform.js and cache-bust local scripts in index.html
const platformSrc = fs.readFileSync(p("platform.js"), "utf8").replace(/__GAME_VERSION__/g, version);
const stampedHtml = html
  .replace('src="platform.js"', `src="platform.js?v=${version}"`)
  .replace('src="audio.js"', `src="audio.js?v=${version}"`)
  .replace('src="game.js"', `src="game.js?v=${version}"`);
emit("index.html", Buffer.from(stampedHtml, "utf8"), true);
emit("platform.js", Buffer.from(platformSrc, "utf8"), true);
emit("audio.js", fs.readFileSync(p("audio.js")), true);
emit("game.js", fs.readFileSync(p("game.js")), true);

// Copy assets/ recursively (audio mp3s, etc.)
function copyDir(relDir) {
  const absDir = p(relDir);
  if (!fs.existsSync(absDir)) return;
  for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const rel = path.posix.join(relDir, entry.name);
    if (entry.isDirectory()) copyDir(rel);
    else emit(rel, fs.readFileSync(p(rel)), true);
  }
}
// Copy only production assets/audio and assets/img (skip assets/raw)
copyDir("assets/audio");
copyDir("assets/img");

const emittedBridgeConfig = structuredClone(bridgeConfig);
if (emittedBridgeConfig.saas && !/^[A-Za-z0-9_-]{8,}$/.test(emittedBridgeConfig.saas.publicToken || "")) {
  delete emittedBridgeConfig.saas;
  console.warn("Note: no SaaS leaderboard token in playgama-bridge-config.json, so leaderboards are off outside YouTube.");
}
emit("playgama-bridge-config.json", Buffer.from(JSON.stringify(emittedBridgeConfig, null, 2) + "\n"), true);

/* ---------- Limits ---------- */
const L = config.limits;
const total = files.reduce((t, f) => t + f.bytes, 0);
const initial = files.filter(f => f.initial).reduce((t, f) => t + f.bytes, 0);
const biggest = files.reduce((a, f) => (f.bytes > a.bytes ? f : a), { bytes: 0, rel: "" });

const checks = [
  ["Total unpacked size", total, L.totalUnpackedMB * MB, v => `${(v / MB).toFixed(2)} MB`],
  ["Initial load (before gameReady)", initial, L.initialLoadMiB * MiB, v => `${(v / MiB).toFixed(2)} MiB`],
  ["Largest file", biggest.bytes, L.fileMiB * MiB, v => `${(v / MiB).toFixed(2)} MiB (${biggest.rel})`],
  ["File count", files.length, L.maxFiles, v => `${v}`]
];

/* ---------- Report ---------- */
console.log(`\nDon't Wake The Baby ${version}${CHECK_ONLY ? " (check only)" : ""}\n`);
console.log("Files:");
for (const f of files) console.log(`  ${f.rel}  (${(f.bytes / 1024).toFixed(1)} KB)`);

console.log("\nLimits:");
let failed = false;
for (const [label, value, limit, fmt] of checks) {
  const ok = value <= limit;
  if (!ok) failed = true;
  const pct = Math.round(value / limit * 100);
  console.log(`  ${ok ? "ok  " : "FAIL"}  ${label}: ${fmt(value)}  (${pct}% of limit)`);
}

if (warnings.length) { console.log("\nWarnings:"); warnings.forEach(w => console.log("  " + w)); }
if (errors.length) { console.log("\nErrors:"); errors.forEach(e => console.log("  " + e)); failed = true; }

if (failed) { console.log("\nBuild failed.\n"); process.exit(1); }
if (CHECK_ONLY) { console.log("\nAll checks passed.\n"); process.exit(0); }

/* ---------- Zip ---------- */
fs.mkdirSync(p("release"), { recursive: true });
const zipPath = p("release", `dont-wake-the-baby-${version}.zip`);
fs.rmSync(zipPath, { force: true });
try {
  execFileSync("zip", ["-r", "-q", "-X", zipPath, "."], { cwd: out });
  const zipBytes = fs.statSync(zipPath).size;
  const ok = zipBytes <= L.zipMB * MB;
  console.log(`  ${ok ? "ok  " : "FAIL"}  Zip size: ${(zipBytes / MB).toFixed(2)} MB  (${Math.round(zipBytes / (L.zipMB * MB) * 100)}% of limit)`);
  console.log(`\nBuilt dist/ and release/${path.basename(zipPath)}\n`);
  if (!ok) process.exit(1);
} catch (e) {
  console.log(`\nBuilt dist/. Could not create the zip (is the "zip" command installed?).\n`);
}
