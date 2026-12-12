const CACHE_NAME = "m-app-005-v142";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "./README.txt",
  "./M_APP_005.html",
  "./pipe-layout.js",
  "./軸力検証ソフト_HTML版.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      // ブラウザの HTTP キャッシュ（GitHub Pages は10分）の古い写しを取り込まないよう、必ず取り直す
      .then((cache) => cache.addAll(APP_SHELL.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// 2026-12-13：キャッシュ優先をやめ、ネットにつながるときは必ず最新を取りに行く（つながらないときだけ保存した写し）。
// キャッシュ優先だと、公開を更新しても古い画面が出続けていた。
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const sameOrigin = new URL(event.request.url).origin === self.location.origin;
  if (!sameOrigin) return;
  event.respondWith(
    fetch(event.request, { cache: "no-cache" }).then((response) => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
      }
      return response;
    }).catch(() => caches.match(event.request).then((cached) => cached || caches.match("./M_APP_005.html")))
  );
});
