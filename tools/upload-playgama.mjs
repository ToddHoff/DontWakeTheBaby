#!/usr/bin/env node
// Uploads staged Playgama release zips or store covers using a constant command:
//   node tools/upload-playgama.mjs
//
// Reads `.playgama-upload.json` in the repo root:
//   { "file": "release/dont-wake-the-baby-1.0.22.zip", "contentType": "application/zip", "uploadUrl": "https://..." }
// or a batch:
//   { "uploads": [ { "file": "...", "contentType": "...", "uploadUrl": "..." } ] }
//
// Security guardrails:
// - Only PUTs to Playgama's official S3 upload bucket.
// - Only reads files inside `release/` or `covers/` of this repository.
// - Removes `.playgama-upload.json` automatically once all uploads succeed.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = path.join(root, ".playgama-upload.json");
const ALLOWED_HOST = "applications-production-playgamaprivate.s3.eu-central-1.amazonaws.com";
const ALLOWED_DIRS = [path.join(root, "release"), path.join(root, "covers")];
const ALLOWED_TYPES = new Set(["application/zip", "image/png", "image/jpeg"]);

if (!fs.existsSync(manifestPath)) {
  console.error("Missing .playgama-upload.json manifest.");
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const items = Array.isArray(raw.uploads) ? raw.uploads : [raw];
if (!items.length) {
  console.error("No uploads listed in .playgama-upload.json.");
  process.exit(1);
}

for (const item of items) {
  const { file, contentType, uploadUrl } = item || {};
  if (!file || !contentType || !uploadUrl) {
    console.error("Each upload item requires file, contentType, and uploadUrl.");
    process.exit(1);
  }
  if (!ALLOWED_TYPES.has(contentType)) {
    console.error(`Disallowed contentType: ${contentType}`);
    process.exit(1);
  }
  let parsedUrl;
  try {
    parsedUrl = new URL(uploadUrl);
  } catch {
    console.error("Invalid uploadUrl.");
    process.exit(1);
  }
  if (parsedUrl.protocol !== "https:" || parsedUrl.host !== ALLOWED_HOST) {
    console.error(`Refusing to upload to non-Playgama host: ${parsedUrl.host}`);
    process.exit(1);
  }

  const absFile = path.resolve(root, file);
  const inAllowedDir = ALLOWED_DIRS.some(dir => absFile.startsWith(dir + path.sep));
  if (!inAllowedDir || !fs.existsSync(absFile)) {
    console.error(`File must exist inside release/ or covers/: ${file}`);
    process.exit(1);
  }

  const body = fs.readFileSync(absFile);
  const res = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(body.length)
    },
    body
  });
  console.log(`${file} (${body.length} bytes) -> HTTP_STATUS:${res.status}`);
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    if (errText) console.error(errText.slice(0, 500));
    process.exit(1);
  }
}

fs.rmSync(manifestPath, { force: true });
