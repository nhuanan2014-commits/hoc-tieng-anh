/* Cho app chạy không cần mạng và bật chế độ chạy nhiều luồng cho bộ chấm. */
const V = "hocav-v8";
const AC = "hocav-audio";
const SHELL = ["./", "index.html", "data.js", "data-ngsl.js", "data-am.js", "dialog.js", "place.js", "audio-index.js", "lex.js", "pron.js", "rec.js", "phat-am-data.js", "phat-am.js", "am44.js", "am44/iy.ogg", "am44/ih.ogg", "am44/eh.ogg", "am44/ae.ogg", "am44/aa.ogg", "am44/ao.ogg", "am44/uh.ogg", "am44/uw.ogg", "am44/ah.ogg", "am44/ax.ogg", "am44/er.ogg", "am44/ey.ogg", "am44/ay.ogg", "am44/oy.ogg", "am44/aw.ogg", "am44/ow.ogg", "am44/aar.ogg", "am44/ehr.ogg", "am44/ihr.ogg", "am44/uhr.ogg", "am44/p.ogg", "am44/b.ogg", "am44/t.ogg", "am44/d.ogg", "am44/k.ogg", "am44/g.ogg", "am44/ch.ogg", "am44/jh.ogg", "am44/f.ogg", "am44/v.ogg", "am44/th.ogg", "am44/dh.ogg", "am44/s.ogg", "am44/z.ogg", "am44/sh.ogg", "am44/zh.ogg", "am44/h.ogg", "am44/m.ogg", "am44/n.ogg", "am44/ng.ogg", "am44/l.ogg", "am44/r.ogg", "am44/w.ogg", "am44/y.ogg", "ipa-44.js", "ipa-tab.js", "asr-worker.js", "manifest.webmanifest",
  "icon-192.png", "icon-512.png", "vendor/transformers.min.js", "vendor/ort-wasm-simd-threaded.jsep.mjs"];

self.addEventListener("install", e => {
  // cache: "reload": lấy thẳng từ máy chủ, không lấy bản cũ trong bộ nhớ đệm của trình duyệt (GitHub giữ 10 phút)
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting()));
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
      e.respondWith(fetch(req, {cache: "no-cache"}).then(r => { const c = r.clone(); caches.open(V).then(x => x.put("index.html", c)); return isolate(r); })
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
