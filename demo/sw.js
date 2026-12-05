// 팀플펫 서비스워커: 정적 파일만 캐시한다. /api, 다른 출처, GET 외 요청은 건드리지 않는다.
const CACHE = "teampet-static-v1";
const SHELL = ["/", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.startsWith("/api") || u.pathname.startsWith("/@") || u.pathname.startsWith("/src/") || u.pathname.startsWith("/node_modules/") || u.search.includes("key=")) return;
  const isStatic = r.mode === "navigate" || /\.(png|jpg|svg|webp|css|js|woff2?|webmanifest)$/.test(u.pathname);
  if (!isStatic) return;
  // 네트워크 우선, 실패 시 캐시 (개발 중 최신 화면 유지, 오프라인에서는 마지막 화면)
  e.respondWith(fetch(r).then((res) => { if (res.ok && !u.pathname.startsWith("/api")) { const c = res.clone(); caches.open(CACHE).then((x) => x.put(r.mode === "navigate" ? "/" : r, c)); } return res; }).catch(() => caches.match(r.mode === "navigate" ? "/" : r)));
});
