// Local development server for Don't Wake The Baby.
//
//   npm run dev       -> http://localhost:5174/   the game from the repo root
//   npm run preview   -> serves dist/ exactly as it will ship

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const p = (...parts) => path.join(root, ...parts);

const DIST = process.argv.includes("--dist");
const PORT = +(process.env.PORT || 5174);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8"
};

function sendFile(res, file) {
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end("Not found"); return; }
    res.writeHead(200, {
      "Content-Type": TYPES[path.extname(file)] || "application/octet-stream",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "Pragma": "no-cache",
      "Expires": "0"
    });
    res.end(data);
  });
}

function safeJoin(base, rel) {
  const full = path.join(base, rel);
  return full.startsWith(base) ? full : null;
}

const baseDir = DIST ? p("dist") : root;
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith("/")) rel += "index.html";
  sendFile(res, safeJoin(baseDir, rel) || "");
});

const lan = Object.values(os.networkInterfaces()).flat()
  .filter(a => a && a.family === "IPv4" && !a.internal).map(a => a.address);

server.listen(PORT, "0.0.0.0", () => {
  const where = DIST ? "dist/" : "Don't Wake The Baby";
  console.log(`${where} running`);
  console.log(`  This computer:  http://localhost:${PORT}/`);
  for (const ip of lan) console.log(`  Phone (same Wi-Fi):  http://${ip}:${PORT}/`);
});
