/* Offline support is deliberately limited to three public documents and their compiled assets. */
const cachePrefix = "btools-offline-v1-";
const marker = "/.btools-offline-ready";
const pages = ["/offline", "/tools/image-resize", "/tools/merge-pdf"];
const publicAssets = ["/logo.svg", "/footer-art.svg"];
const staticPath = /^\/_next\/static\/(?:[\w./-]|%5[BDbd])+\.(?:m?js|css|wasm|woff2?)$/;
let preparation;
let knownCaches;

self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

async function lookupCache(name) {
  const cache = await caches.open(name);
  const record = await cache.match(marker);
  if (!record) return null;
  const data = await record.json();
  const keys = new Set((await cache.keys()).map(({ url }) => new URL(url).pathname));
  if (!data.paths.every((path) => keys.has(path))) return null;
  return { ...data, name, cache };
}

async function completedCaches() {
  const names = (await caches.keys()).filter((name) => name.startsWith(cachePrefix));
  const records = await Promise.all(names.map(lookupCache));
  return records.filter(Boolean).sort((a, b) => b.savedAt - a.savedAt);
}

function listing() {
  return knownCaches ??= completedCaches().catch(() => []);
}

function getPublic(path, headers) {
  return fetch(path, { cache: "reload", credentials: "omit", redirect: "error", headers });
}

async function prepare() {
  const response = await getPublic("/btools-offline-manifest.json", { Accept: "application/json" });
  if (!response.ok) throw new Error("Offline files are unavailable. Please try again when connected.");
  const manifest = await response.json();
  if (
    typeof manifest.revision !== "string" ||
    !/^[\w-]{1,120}$/.test(manifest.revision) ||
    !Array.isArray(manifest.pages) ||
    manifest.pages.length !== pages.length ||
    !pages.every((path) => manifest.pages.includes(path)) ||
    !Array.isArray(manifest.assets) ||
    manifest.assets.length < 1 || manifest.assets.length > 150 ||
    !manifest.assets.every((path) => typeof path === "string" &&
      (publicAssets.includes(path) || (staticPath.test(path) && !path.includes(".."))))
  ) {
    throw new Error("The offline files did not match this app. Please try again.");
  }
  const name = cachePrefix + manifest.revision;
  if (await lookupCache(name)) return;
  const paths = [...pages, ...new Set(manifest.assets)];
  // A version is discoverable only after every response is saved and its marker is written.
  const cache = await caches.open(name);
  try {
    await Promise.all(paths.map(async (path) => {
      const isPage = pages.includes(path);
      const file = await getPublic(path, isPage ? { Accept: "text/html" } : undefined);
      const mime = (file.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
      const expected = isPage ? mime === "text/html"
        : /\.m?js$/.test(path) ? /^(?:application|text)\/(?:x-)?javascript$/.test(mime)
        : path.endsWith(".css") ? mime === "text/css"
        : path.endsWith(".svg") ? mime === "image/svg+xml"
        : path.endsWith(".wasm") ? mime === "application/wasm"
        : /^(?:font\/woff2?|application\/(?:font-woff|octet-stream))$/.test(mime);
      if (!file.ok || file.status !== 200 || !expected) throw new Error("An offline file could not be saved. Please try again.");
      await cache.put(path, file);
    }));
    await cache.put(marker, new Response(JSON.stringify({ paths, savedAt: Date.now() })));
  } catch (error) {
    await caches.delete(name);
    throw error;
  }
  const cached = await completedCaches();
  // Keep the immediately previous complete set for tabs still using its hashed assets.
  const keep = new Set(cached.slice(0, 2).map(({ name: key }) => key));
  await Promise.all((await caches.keys()).filter((key) => key.startsWith(cachePrefix) && !keep.has(key))
    .map((key) => caches.delete(key)));
}

self.addEventListener("message", (event) => {
  const port = event.ports[0];
  const action = event.data?.type;
  if (!port || (action !== "btools-offline-prepare" && action !== "btools-offline-status")) return;
  event.waitUntil((async () => {
    try {
      if (action === "btools-offline-prepare") {
        preparation ??= prepare().finally(() => { preparation = undefined; knownCaches = undefined; });
        await preparation;
      }
      // Re-read storage for status rather than trusting a stale readiness bit.
      knownCaches = completedCaches().catch(() => []);
      const [ready] = await listing();
      port.postMessage({ ready: Boolean(ready), savedAt: ready?.savedAt ?? null });
    } catch (error) {
      port.postMessage({ error: error instanceof Error ? error.message : "Could not save offline tools. Please try again." });
    }
  })());
});

async function serveNavigation(request, pathname) {
  try {
    return await fetch(request);
  } catch {
    const [ready] = await listing();
    if (ready) {
      if (pages.includes(pathname)) {
        const cached = await ready.cache.match(pathname);
        if (cached) return cached;
      } else {
        return Response.redirect(new URL("/offline", self.location.origin).href, 302);
      }
    }
    return new Response("You’re offline. Connect to the internet and open BTools → Offline tools to prepare Image Resize and Merge PDF.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.search ||
      request.headers.has("RSC") || request.headers.has("Next-Router-State-Tree")) return;
  if (request.mode === "navigate" && (url.pathname === "/" || url.pathname === "/offline" || url.pathname.startsWith("/tools/"))) {
    event.respondWith(serveNavigation(request, url.pathname));
  } else if (staticPath.test(url.pathname) || publicAssets.includes(url.pathname)) {
    event.respondWith((async () => {
      for (const set of await listing()) {
        if (!set.paths.includes(url.pathname)) continue;
        const asset = await set.cache.match(url.pathname);
        if (asset) return asset;
      }
      return fetch(request);
    })());
  }
});
