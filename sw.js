/* Cho app chạy không cần mạng và bật chế độ chạy nhiều luồng cho bộ chấm. */
const V = "hocav-v6";
const AC = "hocav-audio";
const SHELL = ["./", "index.html", "data.js", "data-ngsl.js", "data-am.js", "dialog.js", "place.js", "audio-index.js", "lex.js", "pron.js", "rec.js", "phat-am-data.js", "phat-am.js", "ipa-44.js", "ipa-tab.js", "asr-worker.js", "manifest.webmanifest",
  "icon-192.png", "icon-512.png", "vendor/transformers.min.js", "vendor/ort-wasm-simd-threaded.jsep.mjs"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("hocav-") && k !== V && k !== AC).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Thêm hai dòng tiêu đề để trang được "cô lập" (cần cho chạy nhiều luồng).
function isolate(r) {
  if (!r || r.status === 0 || r.type === "opaque") return r;
  const h = new Headers(r.headers);
  h.set("Cross-Origin-Opener-Policy", "same-origin");
  h.set("Cross-Origin-Embedder-Policy", "credentialless");
  return new Response(r.body, {status: r.status, statusText: r.statusText, headers: h});
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (req.mode === "navigate") {
      // trang chính: lấy bản mới khi có mạng, mất mạng thì dùng bản đã lưu
      e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(V).then(x => x.put("index.html", c)); return isolate(r); })
        .catch(() => caches.match("index.html").then(isolate)));
      return;
    }
    if (url.pathname.includes("/audio/")) {
      // giọng đọc: lưu riêng, đổi phiên bản app không phải tải lại
      e.respondWith(caches.open(AC).then(c => c.match(req, {ignoreSearch: true}).then(hit => hit ? isolate(hit) : fetch(req).then(r => {
        if (r.ok) c.put(req, r.clone());
        return isolate(r);
      }))));
      return;
    }
    e.respondWith(caches.match(req, {ignoreSearch: true}).then(hit => hit ? isolate(hit) : fetch(req).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(req, c)); }
      return isolate(r);
    })));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open(V + "-fonts").then(c => c.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    })));
  }
  // huggingface.co: để thư viện tự tải và tự lưu bộ chấm
});
