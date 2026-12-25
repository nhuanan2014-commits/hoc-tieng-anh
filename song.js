/* Mục "Học theo bài nhạc": đưa file mp3/video hoặc link YouTube vào, app lấy lời, tách từ vựng (học 5 từ một lần),
   thuộc hết từ thì mở phần câu. Lời, tiến độ bài hát và file nhạc chỉ lưu trên điện thoại này. */
window.SongMod = function (X) {
  const {$, esc, ICON, toast, render, speak, stopAudio, save, WBY, LESSONS, shuffle, spell, shadowBtn, today, markActive, makeQ} = X;
  const KEY = "hocav.songs", PER = 5, MODEL = "Xenova/whisper-small.en", MODEL_MB = 250, TMODEL = "Xenova/opus-mt-en-vi", TMB = 110;
  const EXTRA = 1e6; // số bài giả cho từ không thuộc 1.720 từ

  /* ---------- Từ điển ---------- */
  const DICT = {}, IRR = {};
  (window.SONG_DICT || "").split("\n").forEach(l => { const p = l.split("|"); if (p[2]) DICT[p[0]] = {k: p[0], en: p[0], ipa: p[1], vi: p[2]}; });
  (window.SONG_IRR || "").split(" ").forEach(x => { const p = x.split("="); if (p[1]) IRR[p[0]] = p[1]; });
  // Từ quá cơ bản và tiếng đệm: không đưa vào danh sách học
  const STOP = new Set(("a an the i me my you your he him his she her it its we us our they them their this that these those is am are was were be been being do does did " +
    "to of in on at for with from by and or but so if as not no yes oh ooh oooh ohh uh um hmm mm mmm ah ahh aah la na da doo dum hey yeah yea yeh ya ay ayy eh whoa woah wo ha ho hoo sha ba bom shoo " +
    "'twas 'tis twas tis it'd i'm i'll i've i'd you're you'll you've you'd he's he'll he'd she's she'll she'd it's it'll it'd we're we'll we've we'd they're they'll they've they'd that's that'll there's there'll here's " +
    "what's who's where's how's when's let's don't doesn't didn't isn't aren't wasn't weren't can't cannot couldn't won't wouldn't shouldn't haven't hasn't hadn't mustn't needn't x o mr mrs ms").split(" "));
  const FILL = new Set("oh ooh oooh ohh uh um hmm mm mmm ah ahh aah la na da doo dum hey yeah yea yeh ay ayy eh whoa woah wo ha ho hoo sha ba bom shoo x".split(" "));
  const real = k => WBY[k] && WBY[k].li < EXTRA;
  const has = k => real(k) || Object.prototype.hasOwnProperty.call(DICT, k);
  const nk = w => w.toLowerCase().replace(/[’‘`]/g, "'");
  function lemmas(k) {
    const c = [], e = s => k.endsWith(s), cut = n => k.slice(0, -n), dbl = n => k.length > n + 2 && k[k.length - n - 1] === k[k.length - n - 2];
    if (e("ies")) c.push(cut(3) + "y");
    if (e("es")) c.push(cut(1), cut(2)); else if (e("s") && !e("ss")) c.push(cut(1));
    if (e("ied")) c.push(cut(3) + "y");
    if (e("ed")) { if (dbl(2)) c.push(cut(3)); c.push(cut(1), cut(2)); }
    if (e("ing")) { if (dbl(3)) c.push(cut(4)); c.push(cut(3) + "e", cut(3)); }
    if (e("ier")) c.push(cut(3) + "y"); if (e("iest")) c.push(cut(4) + "y");
    if (e("er")) { if (dbl(2)) c.push(cut(3)); c.push(cut(1), cut(2)); }
    if (e("est")) { if (dbl(3)) c.push(cut(4)); c.push(cut(2), cut(3)); }
    if (e("ily")) c.push(cut(3) + "y"); if (e("ly")) c.push(cut(2));
    return c.filter(x => x.length > 1);
  }
  // Trả về từ gốc có trong từ điển; "" = bỏ qua; null = chưa biết nghĩa
  function resolve(w) {
    let k = nk(w);
    if (has(k) && !STOP.has(k)) return k;
    const bare = k.replace(/^'+|'+$/g, "");
    if (!bare || STOP.has(k) || STOP.has(bare)) return "";
    if (/in'$/.test(k)) k = k.slice(0, -1) + "g"; else k = bare;
    if (/'s$/.test(k)) k = k.slice(0, -2);
    if (/'(ll|re|ve|d|m)$/.test(k)) k = k.replace(/'\w+$/, "");
    if (!k || STOP.has(k)) return "";
    if (has(k)) return k;
    if (IRR[k]) return STOP.has(IRR[k]) ? "" : IRR[k];
    const l = lemmas(k).find(x => has(x)); if (l) return STOP.has(l) ? "" : l;
    const c = CUR && CUR.w.find(x => x.k === k || lemmas(k).includes(x.k)); if (c) return c.k;
    return k.length < 2 ? "" : null;
  }
  const TOK = /['’‘]?[A-Za-zÀ-ÖØ-öø-ÿ]+(?:['’‘][A-Za-z]+)*['’]?/g;
  const toks = s => String(s).match(TOK) || [];
  const isFill = s => { const t = toks(s); return !t.length || t.every(w => FILL.has(nk(w).replace(/'/g, ""))); };

  /* ---------- Lưu bài hát ---------- */
  let CUR = null, songs = [];
  try { songs = JSON.parse(localStorage.getItem(KEY) || "[]"); if (!Array.isArray(songs)) songs = []; } catch (e) { songs = []; }
  function store() {
    try { localStorage.setItem(KEY, JSON.stringify(songs)); return true; }
    catch (e) { toast("Bộ nhớ trình duyệt đã đầy, chưa lưu được bài hát. Anh xóa bớt bài cũ nhé."); return false; }
  }
  function reg(w) { // cho phần học và ôn của app biết từ này
    if (!w || !w.k || real(w.k)) return;
    WBY[w.k] = {en: w.en, ipa: w.ipa || "", sp: w.en, st: -1, vi: w.vi, say: "", li: EXTRA, pl: EXTRA};
  }
  function regAll() {
    const x = X.S.xw || {};
    Object.keys(x).forEach(k => reg({k, en: x[k][0], ipa: x[k][1], vi: x[k][2]}));
    songs.forEach(s => (s.w || []).forEach(reg));
  }
  let dbP = null;
  function db() {
    return dbP || (dbP = new Promise((ok, no) => {
      const r = indexedDB.open("hocav-media", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("f");
      r.onsuccess = () => ok(r.result); r.onerror = () => { dbP = null; no(r.error); };
    }));
  }
  const dbDo = (mode, f) => db().then(d => new Promise((ok, no) => { const t = d.transaction("f", mode), q = f(t.objectStore("f")); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }));

  /* ---------- Đọc lời ---------- */
  const VIET = /[ăâđêôơưĂÂĐÊÔƠƯạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼẾỀỂỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪỬỮỰỲỴỶỸ]/;
  function parse(text) {
    const L = []; let timed = false;
    String(text).replace(/\r/g, "").split("\n").forEach(raw => {
      const ts = []; let s = raw.trim().replace(/\[(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)\]/g, (m, a, b) => { ts.push(+a * 60 + +b.replace(":", ".")); return ""; });
      s = s.replace(/<\d+:\d+(?:\.\d+)?>/g, "").replace(/\[[^\]]*\]/g, "").replace(/[♪♫*_#]/g, "").replace(/\(?\b[x×]\s?\d+\)?$/i, "").replace(/\s+/g, " ").trim();
      if (/^(verse|chorus|bridge|intro|outro|pre-chorus|hook|refrain|điệp khúc)\s*\d*\s*:?$/i.test(s)) s = "";
      if (ts.length) timed = true;
      if (VIET.test(s)) { const p = L[L.length - 1]; if (p && !p.vi && !ts.length) p.vi = s; return; }
      if (s && !/[A-Za-z]/.test(s)) s = "";
      if (ts.length) ts.forEach(t => L.push({en: s, t0: t})); else if (s) L.push({en: s});
    });
    if (timed) {
      const T = L.filter(x => x.t0 != null).sort((a, b) => a.t0 - b.t0);
      T.forEach((x, i) => { const n = T[i + 1]; x.t1 = Math.min(n ? n.t0 : x.t0 + 8, x.t0 + 15); });
      return T.filter(x => x.en);
    }
    return L;
  }
  const lkey = s => nk(s).replace(/[^a-z0-9' ]/g, "").replace(/\s+/g, " ").trim();
  function uniq(L) { const seen = new Set(), o = []; L.forEach((x, i) => { const k = lkey(x.en); if (!k || seen.has(k) || isFill(x.en)) return; seen.add(k); o.push(i); }); return o; }

  /* ---------- Dịch (MyMemory, miễn phí, không cần khóa) ---------- */
  const TR = {full: false};
  const unent = s => { const t = document.createElement("textarea"); t.innerHTML = s; return t.value; };
  async function tr(text) {
    if (TR.full) return "";
    const c = new AbortController(), tm = setTimeout(() => c.abort(), 15000);
    try {
      const r = await fetch("https://api.mymemory.translated.net/get?langpair=en%7Cvi&q=" + encodeURIComponent(text.slice(0, 450)), {signal: c.signal, credentials: "omit"});
      if (r.status === 429) { TR.full = true; return ""; }
      const j = await r.json(), all = j.matches || [];
      const v = String((j.responseData || {}).translatedText || "");
      if (j.quotaFinished || /MYMEMORY WARNING|QUERY LENGTH/i.test(v)) { TR.full = true; return ""; }
      const mt = all.find(m => /MT/.test(String(m["created-by"] || "")) && m.translation), ex = all.find(m => +m.match >= 1 && m.translation && +m.quality >= 74);
      const out = unent((ex || mt || {translation: v}).translation).replace(/\s+/g, " ").trim();
      return out && lkey(out) !== lkey(text) ? out : "";
    } catch (e) { return ""; } finally { clearTimeout(tm); }
  }
  async function pool(items, n, f) { let i = 0; await Promise.all(Array.from({length: n}, async () => { while (i < items.length) { const x = items[i++]; await f(x); } })); }
  const JOB = {id: "", txt: ""};
  async function translate(s) {
    if (JOB.id) return;
    const miss = s.uq.filter(i => !s.L[i].vi); if (!miss.length) return;
    TR.full = false; JOB.id = s.id; let n = 0;
    const tell = () => { JOB.txt = "Đang dịch câu " + n + "/" + miss.length + "..."; const el = $("#sgJob"); if (el) el.textContent = JOB.txt; };
    tell();
    await pool(miss, 3, async i => { const k = lkey(s.L[i].en), v = await tr(s.L[i].en); if (v) s.L.forEach(x => { if (!x.vi && lkey(x.en) === k) x.vi = v; }); n++; tell(); });
    JOB.id = ""; store();
    const left = s.uq.filter(i => !s.L[i].vi).length;
    if (left) toast(TR.full ? "Đã hết lượt dịch miễn phí qua mạng, còn " + left + " câu. Anh bấm Dịch trên máy nhé." : "Còn " + left + " câu chưa dịch được. Anh kiểm tra mạng rồi bấm Dịch tiếp.");
    if (view() && view().id === s.id && ["home", "fix"].includes(view().v)) render(true);
  }

  /* ---------- Tìm lời (LRCLIB, miễn phí, không cần khóa) ---------- */
  const plain = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  async function lrclib(q) {
    const c = new AbortController(), tm = setTimeout(() => c.abort(), 25000);
    try { const r = await fetch("https://lrclib.net/api/search?" + new URLSearchParams(q), {signal: c.signal, credentials: "omit"}); if (!r.ok) throw new Error("mã " + r.status); return await r.json(); }
    finally { clearTimeout(tm); }
  }
  async function findLyrics(D) {
    if (D.busy) return;
    if (!D.t.trim()) { toast("Anh gõ tên bài hát trước nhé."); return; }
    D.busy = "Đang tìm lời bài hát..."; D.msg = ""; D.res = null; redraw();
    try {
      let a = D.a.trim() ? await lrclib({track_name: D.t.trim(), artist_name: D.a.trim()}) : [];
      if (!a.length) a = await lrclib({q: (D.t + " " + D.a).trim()});
      if (!a.length && D.a.trim()) a = await lrclib({q: D.t.trim()});
      const sc = r => { const t = plain(D.t), rt = plain(r.trackName); return (rt === t ? 0 : rt.includes(t) || t.includes(rt) ? 2 : 6) + (D.a && !plain(r.artistName).includes(plain(D.a)) && !plain(D.a).includes(plain(r.artistName)) ? 3 : 0) + (r.syncedLyrics ? 0 : 1.5) + (D.dur ? Math.min(3, Math.abs(r.duration - D.dur) / 3) : 0); };
      a = a.filter(r => r && !r.instrumental && (r.syncedLyrics || r.plainLyrics) && !VIET.test(r.plainLyrics || "")).map(r => ({t: r.trackName, a: r.artistName, d: r.duration, l: r.syncedLyrics || r.plainLyrics, s: !!r.syncedLyrics, z: sc(r)})).sort((x, y) => x.z - y.z).slice(0, 6);
      D.res = a;
      if (a.length && a[0].z < 5) pick(D, 0); else D.msg = a.length ? "Anh chọn đúng bài trong danh sách dưới đây." : "Chưa tìm thấy lời bài này. Anh kiểm tra lại tên bài, hoặc dán lời vào ô bên dưới" + (D.file ? ", hoặc cho máy nghe thử." : ".");
    } catch (e) { D.msg = "Chưa tìm được lời (" + esc(String(e.message || e)).slice(0, 60) + "). Anh kiểm tra mạng rồi bấm lại, hoặc dán lời vào ô bên dưới."; }
    D.busy = ""; redraw(); const m = $("#sgMsg"); if (m) m.scrollIntoView({block: "center"});
  }
  function pick(D, i) {
    const r = D.res[i]; D.sel = i; D.lrc = r.l; D.byEar = false;
    D.msg = "Đã lấy lời: " + r.t + " · " + r.a + (r.s ? " (có mốc giờ từng câu)" : "") + ". Đúng bài thì bấm Tạo bài học, chưa đúng thì chọn bài khác.";
    if (D.dur && Math.abs(r.d - D.dur) > 4 && r.s) D.msg += " Bản này dài khác file của anh, câu hát có thể lệch giờ, chỉnh được sau.";
  }

  /* ---------- Máy chạy ngay trên điện thoại: nghe lời, dịch câu ---------- */
  function engine(task, model, mbs, tell) {
    const jobs = {}, files = {}; let up, bad, n = 0; const ready = new Promise((a, b) => { up = a; bad = b; }), W = new Worker("song-asr.js", {type: "module"});
    W.onerror = e => { const x = new Error((e && e.message) || "worker"); bad(x); Object.values(jobs).forEach(j => j[1](x)); };
    W.onmessage = e => {
      const m = e.data;
      if (m.type === "progress") { files[m.file] = [m.loaded, m.total]; let l = 0, t = 0; Object.values(files).forEach(f => { l += f[0]; t += f[1]; }); tell(Math.round(l / 1e6) + " / " + Math.max(mbs, Math.round(t / 1e6)) + " MB (chỉ tải lần đầu)"); }
      else if (m.type === "ready") up();
      else if (m.type === "result") jobs[m.id][0](m);
      else if (m.type === "error") { const x = new Error(m.message); if (m.id != null) jobs[m.id][1](x); else bad(x); }
    };
    W.postMessage({type: "load", task, model});
    return {ready, run: (o, tf) => new Promise((ok, no) => { const id = n++; jobs[id] = [ok, no]; W.postMessage(Object.assign({id}, o), tf || []); }), end: () => W.terminate()};
  }
  async function translateHere(s) { // hết lượt dịch miễn phí trên mạng thì dịch bằng bộ dịch trên máy
    if (JOB.id) return;
    const miss = s.uq.filter(i => !s.L[i].vi); if (!miss.length) return;
    JOB.id = s.id; const tell = t => { JOB.txt = t; const el = $("#sgJob"); if (el) el.textContent = t; }; tell("Đang mở bộ dịch..."); render(true);
    await PRON.loadFull(); const E = engine("translation", TMODEL, TMB, t => tell("Đang tải bộ dịch: " + t));
    try {
      await E.ready; let n = 0;
      for (const i of miss) { tell("Đang dịch câu " + (++n) + "/" + miss.length + "..."); const k = lkey(s.L[i].en), v = (await E.run({type: "tr", text: s.L[i].en.replace(/[^.!?,]$/, "$&.")})).text.replace(/\.$/, "").trim(); if (v) s.L.forEach(x => { if (!x.vi && lkey(x.en) === k) x.vi = v; }); }
      const rest = [];
      for (const k of s.left || []) { // từ lạ còn thiếu nghĩa: dịch luôn rồi đưa vào danh sách học
        const v = (await E.run({type: "tr", text: k})).text.replace(/\.$/, "").trim().toLowerCase(), ip = PRON.lookup(k);
        if (!v || v === k) { rest.push(k); continue; }
        const w = {k, en: k, ipa: ip ? PRON.canonWord(ip).map(x => x.d).join("") : "", vi: v, n: 1, u: 1}; s.w.push(w); reg(w);
      }
      s.left = rest; toast("Đã dịch xong " + miss.length + " câu.");
    } catch (e) { toast("Chưa dịch được trên máy này (" + String(e.message || e).slice(0, 60) + "). Anh dán bản dịch ở mục Sửa bản dịch nhé."); }
    E.end(); JOB.id = ""; store();
    if (view() && view().id === s.id && ["home", "fix", "sent"].includes(view().v)) render(true);
  }
  const missBox = (s, n) => n && JOB.id !== s.id ? '<div class="card small"><b>Còn ' + n + ' câu chưa có nghĩa tiếng Việt</b><div class="row" style="margin-top:8px">' + btn("trans", "Dịch tiếp qua mạng") + btn("trhere", "Dịch trên máy (tải " + TMB + " MB một lần)") + "</div></div>" : "";
  async function pcm16k(blob) {
    const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext, b = await new AC(1, 1, 16000).decodeAudioData(await blob.arrayBuffer());
    const n = b.length, out = new Float32Array(n); for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) out[i] += d[i] / b.numberOfChannels; }
    return out;
  }
  function cuts(p) { // cắt đoạn dưới 29 giây ở chỗ tiếng nhỏ nhất
    const R = 16000, o = []; let a = 0;
    while (p.length - a > 29 * R) {
      let best = a + 28 * R, m = Infinity;
      for (let s = a + 20 * R; s < a + 28.5 * R; s += R / 10) { let e = 0; for (let i = s; i < s + R / 5; i += 4) e += p[i] * p[i]; if (e < m) { m = e; best = s + R / 10; } }
      best = Math.floor(best); o.push([a, best]); a = best;
    }
    if (p.length - a > R / 2) o.push([a, p.length]); return o;
  }
  async function listen(D) {
    if (D.busy || !D.file) return;
    D.busy = "Đang mở file nhạc..."; D.msg = ""; redraw();
    const tell = t => { D.busy = t; const el = $("#sgBusy"); if (el) el.textContent = t; };
    let W = null;
    try {
      const p = await pcm16k(D.file), C = cuts(p);
      W = engine("", MODEL, MODEL_MB, t => tell("Đang tải bộ nghe: " + t)); await W.ready;
      const out = [];
      for (let i = 0; i < C.length; i++) {
        tell("Máy đang nghe đoạn " + (i + 1) + "/" + C.length + ", anh để app mở nhé...");
        const a = p.slice(C[i][0], C[i][1]), ch = (await W.run({type: "run", audio: a}, [a.buffer])).chunks;
        const len = (C[i][1] - C[i][0]) / 16000;
        ch.forEach((c, j) => { // một đoạn máy nghe có khi gồm vài câu: tách ra, chia giờ theo độ dài chữ
          const t = String(c.text || "").replace(/\([^)]*\)|\[[^\]]*\]|♪/g, "").trim(); if (!/[A-Za-z]/.test(t)) return;
          const s0 = (c.timestamp || [0])[0] || 0, s1 = (c.timestamp || [])[1] || ((ch[j + 1] || {}).timestamp || [])[0] || len, ps = t.match(/[^.!?]+[.!?]*\s*/g) || [t]; let q = 0;
          ps.forEach(x => { const st = s0 + (s1 - s0) * q / t.length; q += x.length; x = x.trim(); const n = out.length; if (!/[A-Za-z]/.test(x) || (n > 2 && out[n - 1].t === x && out[n - 2].t === x)) return; out.push({t: x, s: C[i][0] / 16000 + st}); });
        });
      }
      if (!out.length) throw new Error("máy không nghe ra lời");
      D.lrc = out.map(x => "[" + stamp(x.s) + "]" + x.t).join("\n"); D.byEar = true;
      D.msg = "Máy đã nghe xong nhưng hay nghe sai chữ khi có nhạc nền. Anh so với lời thật và sửa trước khi học.";
    } catch (e) { D.msg = "Máy chưa nghe được bài này (" + esc(String(e.message || e)).slice(0, 80) + "). Anh dán lời vào ô bên dưới nhé."; }
    if (W) W.end();
    D.busy = ""; redraw();
  }
  const stamp = s => { s = Math.max(0, s); const m = Math.floor(s / 60), r = s - m * 60; return String(m).padStart(2, "0") + ":" + r.toFixed(2).padStart(5, "0"); };

  /* ---------- Tên bài từ file ---------- */
  async function tags(f) {
    const o = {t: "", a: ""};
    try {
      const h = new DataView(await f.slice(0, 10).arrayBuffer());
      if (h.byteLength === 10 && h.getUint8(0) === 73 && h.getUint8(1) === 68 && h.getUint8(2) === 51) {
        const v = h.getUint8(3), ss = (d, i) => (d.getUint8(i) & 127) << 21 | (d.getUint8(i + 1) & 127) << 14 | (d.getUint8(i + 2) & 127) << 7 | d.getUint8(i + 3) & 127;
        const buf = await f.slice(10, 10 + Math.min(ss(h, 6), 3e6)).arrayBuffer(), d = new DataView(buf);
        let i = 0;
        while (v >= 3 && i + 10 < d.byteLength) {
          const id = String.fromCharCode(d.getUint8(i), d.getUint8(i + 1), d.getUint8(i + 2), d.getUint8(i + 3)), n = v === 4 ? ss(d, i + 4) : d.getUint32(i + 4);
          if (!/^[A-Z0-9]{4}$/.test(id) || n < 1 || i + 10 + n > d.byteLength) break;
          if (id === "TIT2" || id === "TPE1") { const e = d.getUint8(i + 10), s = new TextDecoder(["windows-1252", "utf-16", "utf-16be", "utf-8"][e] || "utf-8").decode(buf.slice(i + 11, i + 10 + n)).replace(/\u0000[\s\S]*$/, "").trim(); o[id === "TIT2" ? "t" : "a"] = s; }
          i += 10 + n;
        }
      }
    } catch (e) {}
    if (!o.t) Object.assign(o, fromName(f.name.replace(/\.[^.]+$/, ""), o.a));
    else if (/\s[-–—]\s/.test(o.t)) Object.assign(o, fromName(o.t, o.a)); else o.t = tidy(o.t);
    return o;
  }
  const tidy = s => String(s).replace(/_/g, " ").replace(/\([^)]*\)|\[[^\]]*\]|【[^】]*】/g, " ").replace(/\b(official|lyrics?|music|audio|video|mv|hd|hq|4k|\d{2,3}\s?kbps|y2mate|com|vietsub|kara(oke)?|remaster(ed)?)\b/gi, " ").replace(/\|.*$/, " ").replace(/\s+/g, " ").replace(/^[\s\-–—.]+|[\s\-–—.]+$/g, "").trim();
  function fromName(n, a) {
    const p = tidy(n.replace(/^\s*\d{1,2}[\s.\-_]+(?=\D)/, "")).split(/\s+[-–—]\s+/).map(tidy).filter(Boolean);
    if (p.length < 2) return {t: p[0] || "", a: a || ""};
    return a && plain(p[1]) === plain(a) ? {t: p[0], a} : {t: p[1], a: a || p[0]};
  }

  /* ---------- Phát nhạc ---------- */
  const M = {id: "", k: "", el: null, yt: null, url: "", end: 0, tm: 0, tok: 0};
  const host = () => $("#sgHost");
  function unload() {
    clearInterval(M.tm); M.tok++;
    if (M.el) { try { M.el.pause(); M.el.removeAttribute("src"); M.el.load(); } catch (e) {} }
    if (M.yt) { try { M.yt.destroy(); } catch (e) {} }
    if (M.url) URL.revokeObjectURL(M.url);
    Object.assign(M, {id: "", k: "", el: null, yt: null, url: "", end: 0}); if (host()) host().innerHTML = "";
  }
  function mountFile(id, blob, video) {
    unload(); M.id = id; M.k = "file"; M.url = URL.createObjectURL(blob);
    const el = document.createElement(video ? "video" : "audio"); el.controls = true; el.playsInline = true; el.preload = "metadata"; el.src = M.url;
    el.addEventListener("play", () => X.quiet()); el.addEventListener("error", () => { if (M.el === el) toast("Máy này không mở được file nhạc đó. Anh thử file mp3 khác nhé."); });
    M.el = el; host().appendChild(el); return el;
  }
  let ytP = null;
  function ytApi() {
    return ytP || (ytP = new Promise((ok, no) => {
      if (window.YT && YT.Player) return ok();
      window.onYouTubeIframeAPIReady = () => ok();
      const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = () => { ytP = null; no(new Error("không mở được YouTube")); }; document.head.appendChild(s);
      setTimeout(() => no(new Error("YouTube không trả lời")), 20000);
    }).catch(e => { ytP = null; throw e; }));
  }
  async function mountYt(id, vid) {
    unload(); M.id = id; M.k = "yt"; const tok = M.tok;
    const f = document.createElement("iframe"); f.setAttribute("credentialless", ""); try { f.credentialless = true; } catch (e) {}
    f.allow = "autoplay; encrypted-media; picture-in-picture"; f.referrerPolicy = "strict-origin-when-cross-origin"; f.title = "YouTube";
    f.src = "https://www.youtube.com/embed/" + vid + "?enablejsapi=1&playsinline=1&rel=0&origin=" + encodeURIComponent(location.origin); host().appendChild(f);
    await ytApi(); if (tok !== M.tok) return null;
    return new Promise((ok, no) => {
      const tm = setTimeout(() => no(new Error("YouTube không trả lời")), 20000);
      M.yt = new YT.Player(f, {events: {
        onReady: e => { clearTimeout(tm); ok(e.target); },
        onError: e => { clearTimeout(tm); toast([101, 150, 152, 153].includes(e.data) ? "Bài này không cho phát ngoài YouTube. Anh chọn link khác hoặc dùng file mp3." : "YouTube báo lỗi " + e.data + ". Anh thử link khác nhé."); no(new Error("YouTube lỗi " + e.data)); },
        onStateChange: e => { if (e.data === 1) X.quiet(); }
      }});
    });
  }
  async function mount(s) {
    if (!s || !s.src) { if (M.id) unload(); return; }
    if (M.id === s.id) return;
    try {
      if (s.src.k === "yt") { await mountYt(s.id, s.src.id); return; }
      M.id = s.id; const b = await dbDo("readonly", o => o.get(s.id)); if (M.id !== s.id) return;
      if (!b) { M.id = ""; s.nofile = true; return; }
      mountFile(s.id, b, s.src.video);
    } catch (e) {}
  }
  const now = () => { try { return M.el ? M.el.currentTime : M.yt && M.yt.getCurrentTime ? M.yt.getCurrentTime() : 0; } catch (e) { return 0; } };
  function pause() { clearInterval(M.tm); M.end = 0; try { if (M.el) M.el.pause(); else if (M.yt && M.yt.pauseVideo) M.yt.pauseVideo(); } catch (e) {} }
  function playAt(a, b) {
    if (!M.el && !(M.yt && M.yt.seekTo)) { toast("Nhạc chưa mở xong, anh đợi chút rồi bấm lại."); return; }
    stopAudio(); a = Math.max(0, a);
    try { if (M.el) { M.el.currentTime = a; const p = M.el.play(); if (p && p.catch) p.catch(() => {}); } else { M.yt.seekTo(a, true); M.yt.playVideo(); } } catch (e) {}
    if (b) M.tm = setInterval(() => { const t = now(); if (t >= b && t < b + 5) pause(); }, 60);
  }
  const playLine = (s, i) => { const x = s.L[i], o = s.off || 0; if (x && x.t0 != null) playAt(x.t0 + o - 0.15, Math.max(x.t0 + 1, x.t1 || x.t0 + 5) + o + 0.1); };

  /* ---------- Tạo bài ---------- */
  function known(s, k) { const r = X.S.words[k]; return !!(s.ok[k] || (r && !r.t)); }
  const todo = s => s.w.filter(w => !known(s, w.k));
  function check(s) { if (!s.open && s.w.length && !todo(s).length) { s.open = true; store(); return true; } return false; }
  async function build(D) {
    if (D.busy) return;
    const L = parse(D.lrc), uq = uniq(L);
    if (uq.length < 2) { toast("Cần có lời bài hát tiếng Anh, mỗi câu một dòng."); return; }
    D.busy = "Đang tách từ vựng..."; redraw();
    const old = D.id ? songs.find(x => x.id === D.id) : null; CUR = old;
    await PRON.loadFull();
    const cnt = {}, unk = {}; let nt = 0, no = 0, ord = 0;
    L.forEach(x => toks(x.en).forEach((w, i) => {
      nt++; const k = resolve(w);
      if (k) { (cnt[k] = cnt[k] || {n: 0, o: ord++}).n++; return; }
      if (k === null) { const b = nk(w).replace(/^'+|'+$/g, "").replace(/'s$/, ""), u = unk[b] = unk[b] || {n: 0, o: ord++, low: false}; u.n++; no++; if (/^[^A-Z]/.test(w)) u.low = true; }
    }));
    CUR = null;
    if (no > nt * 0.35) { D.busy = ""; D.msg = "Lời này có vẻ không phải tiếng Anh, em chưa tách được từ vựng."; redraw(); return; }
    const w = Object.keys(cnt).map(k => { const b = real(k) ? WBY[k] : DICT[k] || WBY[k]; return {k, en: b.en, ipa: b.ipa, vi: b.vi, n: cnt[k].n, o: cnt[k].o}; });
    // Từ lạ: viết hoa mọi lần thì coi là tên riêng, còn lại hỏi nghĩa qua mạng
    const us = Object.keys(unk).filter(k => unk[k].low && k.length > 1); let left = [];
    if (us.length) { D.busy = "Đang tìm nghĩa " + us.length + " từ lạ..."; redraw(); }
    TR.full = false;
    await pool(us.slice(0, 40), 3, async k => {
      const o = old && old.w.find(x => x.k === k), vi = o ? o.vi : (await tr(k)).toLowerCase(), ip = PRON.lookup(k);
      if (!vi) { left.push(k); return; }
      w.push({k, en: k, ipa: ip ? PRON.canonWord(ip).map(x => x.d).join("") : "", vi, n: unk[k].n, o: unk[k].o, u: 1});
    });
    left = left.concat(us.slice(40));
    if (old) w.forEach(x => { const o = old.w.find(y => y.k === x.k); if (o && o.e) { x.vi = o.vi; x.e = 1; } });
    // Xếp từ: từ lặp nhiều trong bài trước, bằng nhau thì từ thông dụng trước
    const pl = k => real(k) ? WBY[k].pl : 9999;
    w.sort((a, b) => b.n - a.n || pl(a.k) - pl(b.k) || a.o - b.o); w.forEach(x => delete x.o);
    if (old) L.forEach(x => { if (!x.vi) { const o = old.L.find(y => y.vi && lkey(y.en) === lkey(x.en)); if (o) x.vi = o.vi; } });
    const id = D.id || "s" + Date.now().toString(36);
    const s = {id, t: D.t.trim() || "Bài hát không tên", a: D.a.trim(), src: D.file ? {k: "file", name: D.file.name, video: !!D.video} : D.yt ? {k: "yt", id: D.yt} : old ? old.src : null, dur: D.dur || (old && old.dur) || 0, off: old ? old.off : 0,
      L, uq, w, ok: old ? old.ok : {}, open: old ? old.open : false, sp: old ? Math.min(old.sp || 0, uq.length - 1) : 0, sd: old && old.sd, left, at: old ? old.at : today()};
    if (D.file) {
      D.busy = "Đang lưu file nhạc vào điện thoại..."; redraw();
      try { await dbDo("readwrite", o => o.put(D.file, id)); try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {} }
      catch (e) { s.src = null; toast("Máy không đủ chỗ lưu file nhạc. Em vẫn tạo bài từ lời, câu sẽ nghe bằng giọng đọc."); }
    }
    w.forEach(reg);
    if (old) songs[songs.indexOf(old)] = s; else songs.unshift(s);
    if (!store() && !old) { songs.shift(); D.busy = ""; redraw(); return; }
    check(s); unload();
    if (view() && view().dr === D) { X.U.SG = {v: "home", id}; render(); }
    translate(s);
  }

  /* ---------- Buổi học 5 từ ---------- */
  function lesson(s) {
    const t = todo(s).slice(0, PER); if (!t.length) { check(s); render(); return; }
    pause(); t.forEach(reg);
    X.startSong({sid: s.id, t: s.t, w: t.map(w => { const b = WBY[w.k]; return [b.en, b.ipa, b.sp, b.st, b.vi, b.say]; }), s: []});
  }
  // Làm xong bài kiểm tra: từ nào đúng ngay lần đầu cả hai câu thì tính là thuộc
  function finished(sid, keys, wrong) {
    const s = songs.find(x => x.id === sid);
    keys.forEach(k => { if (!real(k) && WBY[k]) (X.S.xw = X.S.xw || {})[k] = [WBY[k].en, WBY[k].ipa, WBY[k].vi]; });
    if (!s) return;
    keys.forEach(k => { if (wrong.includes(k)) delete s.ok[k]; else s.ok[k] = 1; });
    check(s); store();
  }
  function example(k) {
    for (const s of songs) { if (!s.open || !s.w.some(w => w.k === k)) continue; CUR = s; const i = s.uq.find(i => s.L[i].vi && toks(s.L[i].en).some(w => resolve(w) === k)); CUR = null; if (i != null) return [s.L[i].en, s.L[i].vi]; }
    return null;
  }

  /* ---------- Giao diện ---------- */
  const view = () => X.U.SG;
  const cur = () => { const g = view(); return g && g.id ? songs.find(s => s.id === g.id) : null; };
  function redraw() { const g = view(); if (g && X.U.tab === "learn" && !X.U.L) { grabForm(); render(true); } }
  function grabForm() {
    const g = view(), D = g && g.dr; if (!D || D.skip) return;
    const f = (id, k) => { const el = $(id); if (el && el.dataset.v !== undefined && el.value !== el.dataset.v) D[k] = el.value; };
    f("#sgT", "t"); f("#sgA", "a"); f("#sgY", "yl"); f("#sgLrc", "lrc");
  }
  const native = () => { try { return !!window.HocAVNative && typeof HocAVNative.fileSupported !== "function"; } catch (e) { return false; } };
  const back = (v, t) => '<div class="bar"><button type="button" class="back" data-sg="' + v + '">‹ ' + (v === "exit" ? "Thoát" : "Quay lại") + "</button><b>" + t + "</b></div>";
  const btn = (v, t, c, x) => '<button type="button" class="btn ' + (c || "") + '" data-sg="' + v + '"' + (x || "") + ">" + t + "</button>";
  const inp = (id, v, ph) => '<input id="' + id + '" class="sg-in" data-v="' + esc(v) + '" value="' + esc(v) + '" placeholder="' + esc(ph) + '">';

  function homeCard() {
    return '<div class="card"><div class="row"><div style="flex:1"><b style="font-size:20px">Học theo bài nhạc</b><p class="mute small">' + (songs.length ? "Anh có " + songs.length + " bài. Thuộc hết từ thì học từng câu." : "Đưa file mp3 vào, app tách từ vựng cho anh học thuộc trước, rồi tới từng câu trong bài.") + "</p></div>" + btn("open", "Mở", "blue", ' style="flex:none"') + "</div></div>";
  }
  function listView() {
    return back("exit", "Học theo bài nhạc") + btn("add", "Thêm bài nhạc", "pri wide") + (songs.length ? '<h3>Bài của anh</h3><div class="list">' + songs.map(s => {
      const n = s.w.length, k = n - todo(s).length;
      return '<button type="button" class="li' + (s.sd ? " done" : s.open ? " next" : "") + '" data-sg="song" data-id="' + s.id + '"><span class="n">♪</span><span class="tx"><b>' + esc(s.t) + "</b><span>" + esc(s.a || "") + '</span></span><span class="small mute">' + (s.open ? "Câu " + (s.sd ? s.uq.length : s.sp || 0) + "/" + s.uq.length : "Từ " + k + "/" + n) + "</span></button>";
    }).join("") + "</div>" : '<div class="card" style="margin-top:14px"><b>Cách học:</b><p class="small">1. Anh chọn file mp3, app tìm lời theo tên bài.</p><p class="small">2. App xếp từ vựng, từ lặp nhiều trong bài học trước, mỗi lần 5 từ.</p><p class="small">3. Thuộc hết từ thì phần câu mở ra, học từng câu theo đúng giọng ca sĩ.</p></div>') +
      '<p class="small mute" style="margin-top:14px">Lời và file nhạc chỉ lưu trên điện thoại này.</p>';
  }
  function addView(D) {
    const dis = D.busy ? " disabled" : "";
    let h = back(D.id ? "tohome" : "tolist", D.id ? "Sửa bài nhạc" : "Thêm bài nhạc");
    h += '<div class="card"><b>1. Bài nhạc</b>';
    if (native()) h += '<div class="tipbox small">App trên điện thoại này là bản cũ, chưa chọn được file. Anh cài bản mới, hoặc mở app bằng Chrome để chọn mp3. Link YouTube và dán lời vẫn dùng được.</div>';
    else h += '<input type="file" id="sgFile" accept="audio/*,video/*,.mp3,.m4a,.mp4" hidden>' + '<div class="row" style="margin-top:8px">' + btn("file", D.file ? "Chọn file khác" : "Chọn file mp3 hoặc video", D.file ? "" : "pri", dis) + "</div>";
    if (D.file) h += '<p class="small">Đã chọn: <b>' + esc(D.file.name) + "</b></p>";
    h += '<label for="sgY">Hoặc link YouTube</label><div class="row">' + inp("sgY", D.yl || "", "https://youtu.be/...") + btn("yt", "Mở link", "", dis) + "</div></div>";
    h += '<div class="card"><b>2. Lời bài hát</b><label for="sgT">Tên bài</label>' + inp("sgT", D.t, "Tên bài tiếng Anh") + '<label for="sgA">Ca sĩ</label>' + inp("sgA", D.a, "Có thì tìm đúng hơn") +
      '<div class="row" style="margin-top:10px">' + btn("find", "Tìm lời", D.lrc ? "" : "blue", dis) + (D.file ? btn("listen", "Máy nghe thử", "", dis) : "") + "</div>";
    if (D.file && !D.lrc && !D.busy) h += '<p class="small mute">Máy nghe thử: dùng khi tìm không ra lời. Lần đầu tải khoảng ' + MODEL_MB + " MB, nghe mất vài phút và hay sai chữ khi có nhạc nền.</p>";
    if (D.busy) h += '<div class="tipbox" id="sgBusy" role="status">' + esc(D.busy) + "</div>";
    if (D.msg) h += '<div class="tipbox small" id="sgMsg" role="status">' + D.msg.replace(/</g, "&lt;") + "</div>";
    if (D.res && D.res.length > 1) h += '<details style="background:var(--bg)"' + (D.sel == null ? " open" : "") + "><summary>Chọn bài khác (" + D.res.length + ')</summary><div class="list" style="margin-top:8px">' + D.res.map((r, i) => '<button type="button" class="li' + (i === D.sel ? " next" : "") + '" data-sg="pick" data-i="' + i + '"><span class="tx"><b>' + esc(r.t) + "</b><span>" + esc(r.a) + " · " + Math.floor(r.d / 60) + ":" + String(Math.round(r.d % 60)).padStart(2, "0") + (r.s ? " · có mốc giờ" : "") + "</span></span></button>").join("") + "</div></details>";
    const main = btn("build", D.id ? "Lưu và tách lại từ" : "Tạo bài học", "pri wide", dis);
    if (D.lrc) h += '<div style="margin-top:10px">' + main + "</div>";
    h += '<details style="background:var(--bg);padding:8px 12px"' + (D.lrc && !D.byEar ? "" : " open") + "><summary>" + (D.lrc ? "Xem, sửa lời" : "Dán lời vào đây") + '</summary><label for="sgLrc" class="small">Mỗi câu một dòng. Dán lời song ngữ Anh Việt cũng được.</label><textarea id="sgLrc" style="min-height:170px" data-v="' + esc(D.lrc) + '" placeholder="Dán lời tiếng Anh vào đây">' + esc(D.lrc) + "</textarea></details></div>";
    if (!D.lrc) h += main;
    return h + '<p class="small mute" style="margin-top:10px">Tìm lời dùng kho lời mở LRCLIB (gửi tên bài). Dịch câu dùng MyMemory (gửi từng câu lời), hết lượt thì dịch ngay trên máy. File nhạc không gửi đi đâu.</p>';
  }
  function homeOf(s) {
    const n = s.w.length, left = todo(s), k = n - left.length, need = Math.ceil(left.length / PER), timed = s.L.some(x => x.t0 != null);
    let h = back("tolist", esc(s.t) + (s.a ? " · " + esc(s.a) : ""));
    if (s.nofile) h += '<div class="card small">Không còn file nhạc trên máy này. Bấm Sửa bài ở cuối trang để chọn lại file, tiến độ vẫn giữ nguyên.</div>';
    const miss = s.uq.filter(i => !s.L[i].vi).length;
    h += missBox(s, miss);
    if (JOB.id === s.id) h += '<p class="small mute" id="sgJob" role="status">' + esc(JOB.txt) + "</p>";
    h += '<div class="card' + (s.open ? "" : " hi") + '"><b style="font-size:20px">Bước 1: Từ vựng</b><p>Đã thuộc <b>' + k + "/" + n + '</b> từ</p><div class="prog"><i style="width:' + (n ? Math.round(k / n * 100) : 0) + '%"></i></div>' +
      (left.length ? '<p class="small mute">Mỗi lần ' + PER + " từ, từ lặp nhiều trong bài học trước. Còn khoảng " + need + " lượt.</p>" + btn("learn", "Học " + Math.min(PER, left.length) + " từ tiếp theo", "pri wide") : '<p class="small mute">Từ trong bài sẽ quay lại ôn sau 1, 3, 7 ngày cùng các từ khác.</p>') + "</div>";
    if (s.open) {
      h += '<div class="card hi"><b style="font-size:20px">Bước 2: Câu trong bài</b><p>' + (s.sd ? "Đã học hết " + s.uq.length + " câu." : "Câu " + ((s.sp || 0) + 1) + "/" + s.uq.length) + "</p>" + btn("sent", s.sd ? "Học lại từ đầu" : s.sp ? "Học tiếp" : "Bắt đầu học câu", "pri wide") +
        '<div class="row" style="margin-top:10px">' + btn("all", "Nghe cả bài, xem lời và nghĩa") + "</div></div>";
    } else h += '<div class="card" style="opacity:.75"><b style="font-size:20px">Bước 2: Câu trong bài</b><p class="small">Còn khóa. Anh thuộc nốt <b>' + left.length + " từ</b> nữa là mở " + s.uq.length + " câu.</p></div>";
    h += '<details id="sgWords"' + (view().wo ? " open" : "") + "><summary>Từ vựng trong bài (" + n + ')</summary><p class="small mute">Bấm từ để nghe. Từ nào anh biết sẵn thì bấm Biết rồi để bỏ qua.</p>' + s.w.map(w => {
      const b = WBY[w.k] || w, ok = known(s, w.k);
      if (view().ed === w.k) return '<div class="sg-w"><span class="tx"><b>' + esc(w.en) + "</b>" + inp("sgVi", w.vi, "Nghĩa tiếng Việt") + "</span>" + btn("edok", "Lưu", "pri sm", ' data-k="' + esc(w.k) + '"') + "</div>";
      return '<div class="sg-w"><span class="tx"><button type="button" class="sg-say" data-say="' + esc(w.en) + '">' + (b.sp ? spell(b) : esc(w.en)) + '</button> <span class="mute small">' + (w.n > 1 ? w.n + " lần" : "") + "</span><br><span>" + esc(w.vi) + "</span>" + (w.u ? ' <button type="button" class="tag sm" data-sg="ed" data-k="' + esc(w.k) + '">Sửa nghĩa</button>' : "") + "</span>" +
        (ok ? '<span class="small g">Đã thuộc</span>' : '<button type="button" class="tag sm" data-sg="know" data-k="' + esc(w.k) + '">Biết rồi</button>') + "</div>";
    }).join("") + (s.left && s.left.length ? '<p class="small mute">Chưa có nghĩa nên chưa đưa vào học: ' + s.left.map(esc).join(", ") + ".</p>" : "") + "</details>";
    h += '<details id="sgTools"' + (view().to ? " open" : "") + "><summary>Sửa bài, bản dịch, mốc giờ" + (miss && JOB.id !== s.id ? " (còn " + miss + " câu chưa dịch)" : "") + "</summary>";
    h += '<div class="row" style="margin-top:8px">' + btn("fix", "Sửa bản dịch") + btn("edit", "Sửa lời, đổi file") + "</div>";
    if (s.src) h += '<p class="small mute" style="margin-top:12px">' + (timed ? "Câu hát phát lệch giờ thì chỉnh (đang lệch " + (s.off || 0).toFixed(1) + " giây) hoặc tự gắn lại." : "Bài này chưa có mốc giờ nên câu đọc bằng giọng máy. Anh gắn giờ một lần là nghe được ca sĩ hát từng câu.") + '</p><div class="row">' + (timed ? btn("off", "Phát sớm hơn", "", ' data-o="-0.5"') + btn("off", "Phát trễ hơn", "", ' data-o="0.5"') : "") + btn("sync", "Gắn giờ từng câu") + "</div>";
    h += '<div class="row" style="margin-top:12px">' + btn("del", view().del ? "Bấm lần nữa để xóa bài này" : "Xóa bài này", "", ' style="color:var(--bad)"') + "</div></details>";
    return h;
  }
  function songSent(s, en) { // bấm từ nào thì nghe và hiện nghĩa từ đó
    CUR = s; let o = "", p = 0;
    en.replace(TOK, (w, i) => { const k = resolve(w); o += esc(en.slice(p, i)) + '<button type="button" class="' + (k && s.w.some(x => x.k === k) ? "sg-hi" : "") + '" data-sg="word" data-w="' + esc(w) + '" data-k="' + esc(k || "") + '">' + esc(w) + "</button>"; p = i + w.length; return w; });
    CUR = null; return o + esc(en.slice(p));
  }
  const canSing = (s, i) => s.src && !s.nofile && s.L[i].t0 != null;
  function sentView(s) {
    const i = Math.min(s.sp || 0, s.uq.length - 1), li = s.uq[i], x = s.L[li], g = i % PER, n = Math.min(PER, s.uq.length - (i - g));
    let h = back("tohome", "Câu " + (i + 1) + "/" + s.uq.length) + '<div class="dots">' + Array.from({length: n}, (y, j) => '<i class="' + (j <= g ? "on" : "") + '"></i>').join("") + "</div>";
    h += '<div class="card"><div class="sent">' + songSent(s, x.en) + '</div><div class="vi">' + (x.vi ? esc(x.vi) : "Câu này chưa có bản dịch.") + '</div><div class="tipbox" id="sgTip" style="margin-top:10px"></div>' +
      '<div class="row" style="margin-top:14px">' + (canSing(s, li) ? btn("sing", ICON.spk + "Ca sĩ hát", "blue", ' data-i="' + li + '"') : "") + '<button type="button" class="btn' + (canSing(s, li) ? "" : " blue") + '" data-say="' + esc(x.en) + '">' + ICON.spk + 'Đọc</button><button type="button" class="btn" data-slow="' + esc(x.en) + '">Đọc chậm</button>' +
      '<button type="button" class="btn" data-mic="' + esc(x.en) + '" data-label="Nói theo">' + ICON.mic + "<span>Nói theo</span></button>" + shadowBtn(x.en) + '</div><div class="heard" data-out></div></div>';
    h += '<p class="small mute">Từ gạch dưới là từ anh đã học. Bấm một từ để nghe và xem nghĩa.</p>';
    return h + '<div class="row">' + btn("sprev", "‹ Trước", "", i ? "" : " disabled") + btn("snext", g === n - 1 ? "Kiểm tra " + n + " câu này ›" : "Câu tiếp ›", "pri") + "</div>";
  }
  function quiz(s) {
    const i = s.sp || 0, a = i - i % PER, g = s.uq.slice(a, a + PER).filter(j => s.L[j].vi), all = [...new Set(s.uq.map(j => s.L[j].vi).filter(Boolean))];
    if (all.length < 4 || !g.length) { advance(s, a + PER); return; }
    const Q = {next: a + PER, i: 0, right: 0, items: shuffle(g).map(j => ({j, o: shuffle([s.L[j].vi, ...shuffle(all.filter(v => v !== s.L[j].vi)).slice(0, 3)])}))};
    X.U.SG = {v: "squiz", id: s.id, q: Q}; render(); hearQ(s, Q);
  }
  function hearQ(s, Q) { const it = Q.items[Q.i]; if (!it) return; if (canSing(s, it.j) && (M.el || M.yt)) playLine(s, it.j); else speak(s.L[it.j].en); }
  function advance(s, n) {
    markActive(); save();
    if (n >= s.uq.length) { s.sd = true; s.sp = 0; store(); X.U.SG = {v: "home", id: s.id}; render(); toast("Anh đã học hết các câu trong bài này!"); return; }
    s.sp = n; store(); X.U.SG = {v: "sent", id: s.id}; render(); sayCur(s);
  }
  function quizView(s, Q) {
    const it = Q.items[Q.i];
    if (!it) return back("tohome", "Kiểm tra câu") + '<div class="card" style="text-align:center"><p class="mute">Đúng ngay</p><div class="score">' + Q.right + "/" + Q.items.length + "</div></div>" + btn("again", "Học lại nhóm câu này", "wide") + '<div style="height:10px"></div>' + btn("qdone", Q.next >= s.uq.length ? "Xong bài hát" : "Sang " + Math.min(PER, s.uq.length - Q.next) + " câu tiếp ›", "pri wide");
    const vi = s.L[it.j].vi;
    return back("tohome", "Kiểm tra câu " + (Q.i + 1) + "/" + Q.items.length) + '<div class="card"><p class="q">Nghe và chọn nghĩa đúng</p>' + btn("qhear", ICON.spk + "Nghe lại", "blue wide") + '<div class="opts">' + it.o.map((o, i) => '<button type="button" class="opt' + (Q.sel == null ? "" : o === vi ? " right" : i === Q.sel ? " wrong" : "") + '" data-sg="qopt" data-i="' + i + '"' + (Q.sel == null ? "" : " disabled") + ">" + esc(o) + "</button>").join("") + "</div>" +
      (Q.sel == null ? "" : '<p class="fb ' + (it.o[Q.sel] === vi ? 'ok">Đúng rồi!' : 'no">Chưa đúng.') + '</p><p class="sent" style="font-size:21px">' + esc(s.L[it.j].en) + "</p>") + "</div>" + (Q.sel == null ? "" : btn("qnext", "Tiếp ›", "pri wide"));
  }
  function sayCur(s) { const li = s.uq[s.sp || 0]; if (canSing(s, li) && (M.el || M.yt)) playLine(s, li); else speak(s.L[li].en); }
  function allView(s) {
    return back("tohome", "Cả bài: " + esc(s.t)) + '<p class="small mute">Bấm nút phát ở trên để nghe cả bài' + (s.L.some(x => x.t0 != null) && s.src ? ", câu đang hát sẽ sáng lên. Bấm một câu để nghe từ câu đó." : ".") + '</p><div class="list">' + s.L.map((x, i) => '<button type="button" class="sg-l" data-sg="line" data-i="' + i + '"><b>' + esc(x.en) + "</b><span>" + esc(x.vi || "") + "</span></button>").join("") + "</div>";
  }
  function fixView(s) {
    const n = s.uq.length, miss = s.uq.filter(i => !s.L[i].vi).length;
    return back("tohome", "Sửa bản dịch") + missBox(s, miss) + (JOB.id === s.id ? '<p class="small mute" id="sgJob" role="status">' + esc(JOB.txt) + "</p>" : "") + '<div class="card"><p class="small">Bản dịch do máy làm, có câu chưa sát. Anh sửa từng dòng ngay trong ô, mỗi dòng là một câu, giữ đủ <b>' + n + " dòng</b>.</p>" +
      '<p class="small">Muốn hay hơn: bấm Chép lời, dán vào Google Dịch, rồi dán cả bản dịch vào ô này.</p><div class="row">' + btn("copy", "Chép lời tiếng Anh") + '</div><label for="sgFix">Bản dịch</label><textarea id="sgFix" style="min-height:260px">' + esc(s.uq.map(i => s.L[i].vi || "").join("\n")) + "</textarea></div>" + btn("fixok", "Lưu bản dịch", "pri wide");
  }
  function syncView(s, g) {
    const x = s.L[g.i];
    return back("tohome", "Gắn giờ từng câu") + '<div class="card"><p class="small">Bấm Bắt đầu, nhạc chạy từ đầu. Khi ca sĩ <b>vừa hát tới</b> câu in đậm thì bấm nút vàng. Làm một lần là xong.</p>' + (g.on ? '<p class="mute small">Câu ' + (g.i + 1) + "/" + s.L.length + '</p><p class="sent">' + esc(x ? x.en : "") + '</p><p class="mute">' + esc((s.L[g.i + 1] || {}).en || "") + "</p>" : "") + "</div>" +
      (g.on ? btn("tap", "Đang hát câu này", "pri wide", ' style="min-height:84px;font-size:20px"') + '<div class="row" style="margin-top:10px">' + btn("sync", "Làm lại từ đầu") + "</div>" : btn("syncgo", "Bắt đầu", "pri wide"));
  }
  function show() {
    const g = view(), s = cur();
    if (g.v === "add") return addView(g.dr);
    if (g.id && !s) { X.U.SG = {v: "list"}; return listView(); }
    if (g.v === "home") { check(s); return homeOf(s); }
    if (g.v === "sent") return sentView(s);
    if (g.v === "squiz") return quizView(s, g.q);
    if (g.v === "all") return allView(s);
    if (g.v === "fix") return fixView(s);
    if (g.v === "sync") return syncView(s, g);
    return listView();
  }
  // Khung phát nhạc nằm ngoài phần vẽ lại, chỉ hiện khi đang ở trang bài hát
  function after() {
    const h = host(), g = view(), on = !!(g && X.U.tab === "learn" && !X.U.L && !X.U.R && !X.U.W && !X.U.P && !X.U.RUN);
    clearInterval(after.t); if (!h) return;
    const s = on ? cur() : null, dr = on && g.v === "add" && g.dr;
    h.hidden = !(s || dr);
    if (!on) { if (M.id) pause(); return; }
    if (s && g.v !== "add") mount(s); else if (!dr && M.id) unload();
    if (g.v === "all" && s) { let last = -1; after.t = setInterval(() => {
      const t = now() - (s.off || 0); let i = -1; s.L.forEach((x, j) => { if (x.t0 != null && t >= x.t0 - 0.1 && t < (x.t1 || x.t0 + 8)) i = j; });
      if (i === last) return; last = i; document.querySelectorAll(".sg-l").forEach((el, j) => el.classList.toggle("on", j === i));
      const el = document.querySelectorAll(".sg-l")[i]; if (el) el.scrollIntoView({block: "center"});
    }, 200); }
  }

  /* ---------- Bấm nút ---------- */
  const go = o => { X.U.SG = o; render(); };
  const ytId = u => (String(u).match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/) || [])[1] || "";
  async function openYt(D) {
    grabForm(); const v = ytId(D.yl); if (!v) { toast("Link YouTube chưa đúng, anh chép lại link bài hát nhé."); return; }
    D.yt = v; D.file = null; D.busy = "Đang mở YouTube..."; D.msg = ""; redraw();
    try {
      const p = await mountYt("draft", v); D.busy = "";
      if (p && view() && view().dr === D) { const i = p.getVideoData ? p.getVideoData() : {}; D.dur = p.getDuration ? p.getDuration() : 0; if (i.title && !D.t) Object.assign(D, fromName(i.title, "")); redraw(); if (D.t && !D.lrc) findLyrics(D); }
    } catch (e) { D.busy = ""; D.msg = "Chưa mở được YouTube (" + e.message + "). Anh vẫn tìm hoặc dán lời để học được."; redraw(); }
  }
  async function openFile(D, f) {
    if (!f) return;
    if (f.size > 300e6) { toast("File hơn 300 MB, anh chọn file nhỏ hơn nhé."); return; }
    grabForm(); D.file = f; D.yt = ""; D.video = /^video\//.test(f.type) || /\.(mp4|webm|mkv|mov)$/i.test(f.name); D.busy = "Đang đọc file nhạc..."; D.msg = ""; redraw();
    const el = mountFile("draft", f, D.video);
    D.dur = await new Promise(ok => { el.addEventListener("loadedmetadata", () => ok(isFinite(el.duration) ? el.duration : 0)); el.addEventListener("error", () => ok(0)); setTimeout(() => ok(0), 8000); });
    const g = await tags(f); D.busy = "";
    if (!D.id) { D.t = g.t; D.a = g.a; D.lrc = ""; D.res = null; D.sel = null; }
    D.skip = true; redraw(); D.skip = false;
    if (!D.lrc) findLyrics(D);
  }
  const blankDr = () => ({t: "", a: "", lrc: "", yl: "", yt: "", file: null, busy: "", msg: "", res: null, sel: null, dur: 0});
  function click(b, d) {
    if (!d.sg) return false;
    const g = view() || {}, s = cur(), D = g.dr, a = d.sg;
    if (g.v === "add") grabForm();
    X.mute(a);
    if (a === "open") { X.leave(); go({v: "list"}); }
    else if (a === "exit") { unload(); go(null); }
    else if (a === "tolist") { if (D && D.busy && !confirmLeave(D)) return true; unload(); go({v: "list"}); }
    else if (a === "tohome") { pause(); if (D) unload(); go({v: "home", id: g.id || (D && D.id)}); }
    else if (a === "add") { unload(); go({v: "add", dr: blankDr()}); }
    else if (a === "song") go({v: "home", id: d.id});
    else if (a === "file") { const f = $("#sgFile"); if (f) f.click(); }
    else if (a === "yt") openYt(D);
    else if (a === "find") findLyrics(D);
    else if (a === "listen") listen(D);
    else if (a === "pick") { pick(D, +d.i); D.skip = true; redraw(); D.skip = false; }
    else if (a === "build") build(D);
    else if (!s) return true;
    else if (a === "learn") lesson(s);
    else if (a === "know") { s.ok[d.k] = 1; const o = check(s); store(); g.wo = true; render(true); if (o) toast("Anh thuộc hết từ rồi, phần câu đã mở!"); }
    else if (a === "ed") { g.ed = d.k; g.wo = true; render(true); const el = $("#sgVi"); if (el) el.focus(); }
    else if (a === "edok") { const v = $("#sgVi").value.trim(), w = s.w.find(x => x.k === d.k); if (v && w) { w.vi = v; w.e = 1; reg(w); if (X.S.xw && X.S.xw[w.k]) { X.S.xw[w.k][2] = v; save(); } store(); } g.ed = ""; render(true); }
    else if (a === "sent") { if (s.sd) { s.sd = false; s.sp = 0; store(); } go({v: "sent", id: s.id}); sayCur(s); }
    else if (a === "sing") playLine(s, +d.i);
    else if (a === "word") { const k = d.k, w = k && WBY[k], t = $("#sgTip"), v = w || (k && DICT[k]); speak(d.w.replace(/^['’]|['’]$/g, "")); if (t) t.innerHTML = v ? "<b>" + esc(v.en) + "</b> " + (v.ipa ? '<span class="mute">/' + esc(v.ipa) + "/</span> " : "") + ": " + esc(v.vi) : "<b>" + esc(d.w) + "</b>: từ cơ bản hoặc tên riêng"; }
    else if (a === "sprev") { pause(); s.sp = Math.max(0, (s.sp || 0) - 1); store(); render(); }
    else if (a === "snext") { pause(); const i = s.sp || 0; if (i % PER === PER - 1 || i === s.uq.length - 1) quiz(s); else { s.sp = i + 1; store(); render(); sayCur(s); } }
    else if (a === "qhear") hearQ(s, g.q);
    else if (a === "qopt") { const Q = g.q, it = Q.items[Q.i]; if (Q.sel != null) return true; Q.sel = +d.i; if (it.o[Q.sel] === s.L[it.j].vi) Q.right++; render(true); }
    else if (a === "qnext") { pause(); const Q = g.q; Q.i++; Q.sel = null; render(); hearQ(s, Q); }
    else if (a === "again") { s.sp = Math.max(0, g.q.next - PER); store(); go({v: "sent", id: s.id}); sayCur(s); }
    else if (a === "qdone") advance(s, g.q.next);
    else if (a === "all" || a === "fix") { pause(); go({v: a, id: s.id}); }
    else if (a === "line") { const x = s.L[+d.i]; if (canSing(s, +d.i)) playAt(x.t0 + (s.off || 0) - 0.15); else speak(x.en); }
    else if (a === "copy") { const t = s.uq.map(i => s.L[i].en).join("\n"); try { navigator.clipboard.writeText(t).then(() => toast("Đã chép " + s.uq.length + " câu."), () => toast("Máy không cho chép tự động.")); } catch (e) { toast("Máy không cho chép tự động."); } }
    else if (a === "trans") { translate(s); render(true); }
    else if (a === "trhere") translateHere(s);
    else if (a === "fixok") {
      const v = $("#sgFix").value.replace(/\r/g, "").replace(/\n+$/, "").split("\n").map(x => x.trim()), y = v.length === s.uq.length ? v : v.filter(Boolean);
      if (y.length !== s.uq.length && !(v.length < s.uq.length && s.uq.slice(v.length).every(i => !s.L[i].vi))) { toast("Bài có " + s.uq.length + " câu mà ô này có " + y.length + " dòng. Anh chỉnh cho khớp nhé."); return true; }
      s.uq.forEach((i, n) => { const k = lkey(s.L[i].en); s.L.forEach(x => { if (lkey(x.en) === k) x.vi = y[n] || ""; }); }); store(); go({v: "home", id: s.id}); toast("Đã lưu bản dịch.");
    }
    else if (a === "edit") { const o = Object.assign(blankDr(), {id: s.id, t: s.t, a: s.a, dur: s.dur, lrc: s.L.map(x => (x.t0 != null ? "[" + stamp(x.t0) + "]" : "") + x.en).join("\n")}); unload(); go({v: "add", id: s.id, dr: o}); }
    else if (a === "off") { s.off = Math.round(((s.off || 0) + +d.o) * 10) / 10; store(); g.to = true; render(true); const i = s.uq.find(i => s.L[i].t0 != null); if (i != null) playLine(s, i); }
    else if (a === "sync") { pause(); go({v: "sync", id: s.id, i: 0, on: false, T: []}); }
    else if (a === "syncgo") { g.on = true; render(); playAt(0); }
    else if (a === "tap") { g.T.push(Math.max(0, now() - 0.25)); g.i++; if (g.i < s.L.length) { render(true); return true; } pause(); s.L.forEach((x, i) => { x.t0 = g.T[i]; x.t1 = Math.min(i + 1 < g.T.length ? g.T[i + 1] : g.T[i] + 6, g.T[i] + 15); }); s.off = 0; store(); go({v: "home", id: s.id}); toast("Đã gắn giờ xong. Giờ anh nghe được ca sĩ hát từng câu."); }
    else if (a === "del") { if (!g.del) { g.del = g.to = true; render(true); return true; } unload(); songs = songs.filter(x => x !== s); store(); dbDo("readwrite", o => o.delete(s.id)).catch(() => {}); go({v: "list"}); toast("Đã xóa bài. Từ anh đã thuộc vẫn được ôn."); }
    return true;
  }
  function confirmLeave() { toast("Đang làm dở, anh đợi xong rồi thoát nhé."); return false; }
  function change(e) { if (e.target.id !== "sgFile") return false; const g = view(), f = e.target.files && e.target.files[0]; if (g && g.dr && f) openFile(g.dr, f); return true; }
  document.addEventListener("toggle", e => { const g = view(); if (!g) return; if (e.target.id === "sgWords") g.wo = e.target.open; if (e.target.id === "sgTools") g.to = e.target.open; }, true);

  const st = document.createElement("style");
  st.textContent = "#sgHost{position:sticky;top:-16px;z-index:5;background:var(--bg);padding:6px 0 10px;max-width:720px;margin:-6px auto 0}#sgHost[hidden],#sgHost:empty{display:none}#sgHost audio{width:100%;display:block}#sgHost video,#sgHost iframe{width:100%;aspect-ratio:16/9;max-height:34vh;border:0;border-radius:12px;background:#000;display:block}" +
    ".sg-in{font:inherit;width:100%;flex:1 1 180px;min-height:48px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--ink);padding:6px 12px}" +
    ".sg-w{display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}.sg-w .tx{flex:1}.sg-say{border:0;background:none;padding:0;font-size:20px;font-weight:600}" +
    ".sent .sg-hi{text-decoration:underline;text-decoration-color:var(--acc);text-decoration-thickness:3px;text-underline-offset:5px}" +
    ".sg-l{display:block;width:100%;text-align:left;border:2px solid transparent;background:var(--card);border-radius:12px;padding:8px 12px}.sg-l b,.sg-l span{display:block}.sg-l span{color:var(--mute);font-size:15px}.sg-l.on{border-color:var(--acc)}";
  document.head.appendChild(st);
  regAll();
  return {homeCard, show, after, click, change, finished, example, pause, regAll, _: {parse, resolve, uniq, fromName, tags, songs: () => songs, DICT, tr, M}};
};
