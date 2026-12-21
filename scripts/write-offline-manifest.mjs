import { readFile, stat, writeFile } from "node:fs/promises";

const [revision, chunks, bootstrap] = await Promise.all([
  readFile(".next/BUILD_ID", "utf8"),
  readFile(".next/btools-offline-webpack.json", "utf8").then(JSON.parse),
  readFile(".next/build-manifest.json", "utf8").then(JSON.parse),
]);
const pages = ["/offline", "/tools/image-resize", "/tools/merge-pdf"];
const staticFiles = new Set([
  ...chunks,
  ...[...bootstrap.rootMainFiles, ...bootstrap.polyfillFiles].map((file) => encodeURI("/_next/" + file)),
  "/logo.svg",
  "/footer-art.svg",
]);
let bytes = 0;
for (const pathname of staticFiles) {
  const file = pathname.startsWith("/_next/") ? ".next/" + decodeURIComponent(pathname.slice(7)) : "public" + pathname;
  bytes += (await stat(file)).size;
}
if (bytes > 16 * 1024 * 1024) throw new Error("BTools offline bundle exceeds the 16 MB limit.");
const manifest = { revision: revision.trim(), pages, assets: [...staticFiles].sort() };
await writeFile("public/btools-offline-manifest.json", JSON.stringify(manifest) + "\n");
console.log(`BTools offline: ${pages.length} pages and ${staticFiles.size} assets, ${Math.round(bytes / 1024)} KB uncompressed.`);
