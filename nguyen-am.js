/* "Luyện nguyên âm" (nằm đầu tab Phát âm): 8 nhóm nguyên âm, mỗi bài 3 bước: nghe so sánh, nghe chọn từ, nhìn chữ đoán âm.
   Dữ liệu ở nguyen-am-data.js. Tiến độ lưu riêng ở "nguyenam-v1", không đụng tiến độ 44 âm ("phatam-v1"). */
(function () {
  const KEY = "nguyenam-v1", GAP = [1, 3, 7, 14, 30], NQ = 6, NMIX = 8;
  const G = NA_GROUPS, byId = {}; G.forEach(g => byId[g.id] = g);
  const TIP = {}; (window.PA_SOUNDS || []).forEach(x => TIP[x.s] = x);
  TIP["ɔːr"] = {s: "ɔːr", ex: "for", tip: "Tròn môi đọc o dài, rồi cong lưỡi lên thành r ở cuối.", w: [["for"], ["door"], ["more"]]};
  const RULE = {}; G.forEach(g => g.r.forEach(r => RULE[r.id] = r));

  const st = document.createElement("style");
  st.textContent = ".na-pair{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}" +
    ".na-w{min-height:58px;border:2px solid var(--line);border-radius:14px;background:var(--bg);padding:6px 10px;text-align:left}" +
    ".na-w b{display:block;font-size:20px;line-height:1.25}.na-w span{font-size:14px;color:var(--mute)}" +
    ".na-ipa{font-family:'Noto Sans',sans-serif}.na-hl{color:var(--v);text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:6px}" +
    ".na-big{font-size:52px;font-weight:700;text-align:center;margin:12px 0;line-height:1.3}" +
    ".na-two{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}.na-two .opt{text-align:center;font-size:24px}.na-two .opt span{display:block;font-size:14px;font-weight:500;color:var(--mute)}" +
    ".na-rule{padding:12px 0;border-top:1px solid var(--line)}.na-rule:first-of-type{border-top:0}" +
    ".na-ex{border:2px solid var(--line);border-radius:12px;background:var(--bg);min-height:44px;padding:4px 12px;font-size:17px;font-weight:600}" +
    ".na-snd{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-top:1px solid var(--line)}.na-snd .na-ipa{font-size:26px;font-weight:800;color:var(--v);min-width:64px}";
  document.head.appendChild(st);

  /* ---------- Tiến độ ---------- */
  const day = n => { const d = new Date(); d.setDate(d.getDate() + (n || 0)); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  // g: nhóm đã học {b: bậc ôn, d: ngày ôn tới, l: ngày học gần nhất, f: ngày học lần đầu}; k: câu đã làm {khoá: [đúng, sai]}
  function load() { let o = null; try { o = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {} o = o && typeof o === "object" ? o : {}; return {g: o.g || {}, k: o.k || {}}; }
  let P = load();
  function store() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
  const studied = () => G.filter(g => P.g[g.id]);
  function note(k, ok) { const r = P.k[k] || (P.k[k] = [0, 0]); r[ok ? 0 : 1]++; store(); }
  // câu hay sai và câu chưa làm được hỏi trước
  const need = k => { const r = P.k[k]; return (r ? r[1] * 2 - r[0] : 1) + Math.random() * 1.5; };
  // bài hôm nay: nhóm tới ngày ôn trước, rồi tới nhóm mới; mỗi ngày chỉ một nhóm mới
  function plan() {
    const t = day(), due = studied().filter(g => P.g[g.id].d <= t).sort((a, b) => P.g[a.id].d < P.g[b.id].d ? -1 : 1)[0];
    if (due) return {g: due, why: "ôn lại"};
    if (studied().some(g => P.g[g.id].f === t)) return null;
    const nw = G.find(g => !P.g[g.id]);
    return nw ? {g: nw, why: "nhóm mới"} : null;
  }

  /* ---------- Đọc ---------- */
  let tok = 0, mine = null;
  // v: "f" nữ, "m" nam. Không có tệp hoặc mất mạng thì đọc bằng giọng máy.
  function say(w, v, end, slow) {
    stopAudio(); const t = ++tok, A = window.AUD || {}, k = w.toLowerCase(), id = (v === "m" && A["vm|" + k]) || A["v|" + k];
    let done = false; const fin = () => { if (!done && t === tok) { done = true; if (end) end(); } };
    if (!id) { ttsSpeak(w, slow, {onend: fin}); return; }
    const back = () => { if (done || t !== tok) return; done = true; ttsSpeak(w, slow, {onend: () => { if (t === tok && end) end(); }}); };
    const a = new Audio("audio/" + id + ".ogg"); mine = am44Cur = a; // am44Cur: để stopAudio() của app dừng được
    try { a.preservesPitch = true; } catch (e) {}
    a.playbackRate = slow ? 0.7 : 1; a.onended = fin; a.onerror = back;
    const p = a.play(); if (p && p.catch) p.catch(e => { if (e && e.name === "NotAllowedError") fin(); else if (e && e.name !== "AbortError") back(); });
  }
  function sayTwo(a, b, v) { say(a, v, () => { const t = tok; setTimeout(() => { if (t === tok) say(b, v); }, 450); }); }
  const hush = () => { tok++; stopAudio(); };

  /* ---------- Tiện ích ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ipa = w => NA_W[w][0], vi = w => NA_W[w][1];
  const sl = s => '<span class="na-ipa">/' + esc(s) + "/</span>";
  // từ ví dụ cho ký hiệu âm; không lấy đúng từ đang hỏi kẻo lộ đáp án
  const like = (s, no) => { const x = TIP[s]; if (!x) return ""; return x.ex !== no ? x.ex : (x.w.map(w => w[0]).find(w => w !== no) || ""); };
  const hl = (w, r) => { const m = w.match(new RegExp(r.hl || r.c.split(", ").join("|"))); return m ? esc(w.slice(0, m.index)) + '<span class="na-hl">' + esc(m[0]) + "</span>" + esc(w.slice(m.index + m[0].length)) : esc(w); };
  const wordBtn = (w, v) => '<button type="button" class="na-w" data-na="say" data-w="' + esc(w) + '" data-v="' + (v || "f") + '"><b>🔊 ' + esc(w) + '</b><span><span class="na-ipa">/' + esc(ipa(w)) + "/</span> " + esc(vi(w)) + "</span></button>";
  const btn = (a, t, c, x) => '<button type="button" class="btn ' + (c || "") + '" data-na="' + a + '"' + (x || "") + ">" + t + "</button>";
  const bar = t => '<div class="bar"><button type="button" class="back" data-na="exit">‹ Thoát</button><b>' + esc(t) + "</b></div>";

  /* ---------- Câu hỏi ---------- */
  // loại "p": nghe một từ, chọn từ trong cặp. Loại "r": nhìn chữ, đoán âm.
  const pKey = p => p[0] + "/" + p[1], rKey = (r, w) => r.id + ":" + w;
  function pairQ(p) { const w = Math.random() < 0.5 ? 0 : 1; return {t: "p", k: pKey(p), p, w: p[w], s: p[2 + w], v: p[4] === "f" || Math.random() < 0.5 ? "f" : "m", pick: null}; }
  function ruleQ(r, w, s, ex) { return {t: "r", k: rKey(r, w), r, w, s, ex, o: r.o, pick: null}; }
  function makePairs(gs, n) {
    const all = []; gs.forEach(g => g.p.forEach(p => all.push(p)));
    return shuf(all.map(p => [need(pKey(p)), p]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => pairQ(x[1])));
  }
  // mỗi quy tắc được hỏi đều nhau; khoảng một phần ba số câu là ngoại lệ (trừ lần đầu học nhóm)
  function makeRules(gs, n, noEx) {
    const rs = []; gs.forEach(g => g.r.forEach(r => rs.push(r)));
    const byRule = r => r.w.reduce((a, w) => a + need(rKey(r, w)), 0) / r.w.length + Math.random();
    const order = rs.map(r => [byRule(r), r]).sort((a, b) => b[0] - a[0]).map(x => x[1]), out = [], used = {};
    const best = (r, list, f) => { const c = list.filter(x => !used[f(x)]).map(x => [need(rKey(r, f(x))), x]).sort((a, b) => b[0] - a[0])[0]; if (c) used[f(c[1])] = 1; return c && c[1]; };
    for (let i = 0; out.length < n && i < n * 6; i++) {
      const r = order[i % order.length], ex = r.x.length && (r.two ? Math.random() < 0.5 : !noEx && out.length % 3 === 2);
      if (ex) { const x = best(r, r.x, y => y[0]); if (x) out.push(ruleQ(r, x[0], x[1], !r.two)); }
      else { const w = best(r, r.w, y => y); if (w) out.push(ruleQ(r, w, r.s, false)); }
    }
    return shuf(out);
  }

  /* ---------- Trạng thái ---------- */
  // R: {g: nhóm hoặc null, step: "cmp" | "p" | "rule" | "r" | "end", qs, i, score: {p: [đúng, tổng], r: [...]}, mix}
  let R = null;
  window.naOpen = () => !!R;
  function startQ(kind) {
    const gs = R.g ? [R.g] : studied().length ? studied() : G, n = R.g ? NQ : NMIX, first = R.g && !P.g[R.g.id];
    R.step = kind; R.i = 0; R.score[kind] = [0, 0]; R.qs = kind === "p" ? makePairs(gs, n) : makeRules(gs, n, first);
  }
  const cur = () => R.qs[R.i];
  const autoSay = () => { const q = R && R.qs && cur(); if (q && q.t === "p" && !q.pick && (R.step === "p")) setTimeout(() => { if (R && R.step === "p" && cur() === q && !q.pick) say(q.w, q.v); }, 300); };

  /* ---------- Màn hình ---------- */
  window.naCard = function () {
    P = load(); const pl = plan(), n = studied().length;
    let h = '<div class="card"><b style="font-size:20px">Luyện nguyên âm</b><p class="mute small">Mỗi bài một nhóm âm: nghe so sánh, nghe chọn từ, nhìn chữ đoán âm. Đã học ' + n + "/" + G.length + " nhóm.</p>";
    if (pl) h += btn("open", "Bài hôm nay: " + esc(pl.g.t) + " (" + pl.why + ")", "pri wide", ' data-g="' + pl.g.id + '"');
    else h += "<p><b>Xong bài hôm nay.</b> Anh luyện thêm thì bấm một trong hai nút dưới.</p>";
    h += '<div class="row" style="margin-top:10px">' + btn("mix", "Nghe chọn từ", "", ' data-k="p"') + btn("mix", "Nhìn chữ đoán âm", "", ' data-k="r"') + "</div>";
    h += '<details style="background:var(--bg);margin:12px 0 0"><summary>Tất cả 8 nhóm</summary>';
    let last = "";
    G.forEach((g, i) => {
      if (g.k !== last) { last = g.k; h += '<div class="pa-tag">' + esc(g.k) + "</div>"; }
      const p = P.g[g.id], due = p && p.d <= day();
      h += '<button type="button" class="li' + (p ? " done" : "") + '" style="margin-bottom:8px" data-na="open" data-g="' + g.id + '"><span class="n">' + (p ? "✓" : i + 1) + '</span><span class="tx"><b>' + esc(g.t) + '</b><span class="na-ipa">' + g.s.map(s => "/" + esc(s) + "/").join(" ") + "</span>" + (p ? "<span> · " + (due ? "tới ngày ôn" : "ôn lại ngày " + p.d.slice(8) + "/" + p.d.slice(5, 7)) + "</span>" : "") + "</span></button>";
    });
    return h + "</details></div>";
  };

  function cmpView() {
    const g = R.g;
    let h = bar("Bước 1/3 · Nghe so sánh") + "<h2>" + esc(g.t) + '</h2><div class="card"><p>' + esc(g.d) + "</p>";
    g.s.forEach(s => {
      const x = TIP[s]; if (!x) return;
      h += '<div class="na-snd">' + sl(s) + '<div style="flex:1"><div>' + esc(x.tip) + '</div><div class="row" style="margin-top:6px;justify-content:flex-start">' +
        (window.am44Url && am44Url(s) ? '<button type="button" class="na-ex" data-na="snd" data-s="' + esc(s) + '">🔊 ' + esc(am44Label(s)) + "</button>" : "") + "</div></div></div>";
    });
    h += '</div><div class="card"><div class="pa-tag">Cặp từ dễ nhầm, bấm nghe từng từ</div>';
    let key = "";
    g.p.forEach(p => {
      const k = p[2] + p[3]; if (k !== key) { key = k; h += '<p style="margin-top:12px"><b>' + sl(p[2]) + " và " + sl(p[3]) + "</b></p>"; }
      h += '<div class="na-pair">' + wordBtn(p[0]) + wordBtn(p[1]) + "</div>";
    });
    return h + "</div>" + btn("go", "Nghe chọn từ, " + NQ + " câu", "pri wide", ' data-k="p"');
  }

  function dots() { return '<div class="dots">' + R.qs.map((q, i) => '<i class="' + (i <= R.i ? "on" : "") + '"></i>').join("") + "</div>"; }
  function stepTitle(k) { return R.g ? (k === "p" ? "Bước 2/3 · Nghe chọn từ" : "Bước 3/3 · Nhìn chữ đoán âm") : (k === "p" ? "Nghe chọn từ" : "Nhìn chữ đoán âm"); }

  function pairView(q) {
    let h = bar(stepTitle("p")) + dots() + '<div class="card" id="naq"><h2>' + (q.again ? "Hỏi lại: " : "") + 'Anh nghe thấy từ nào?</h2><div class="row"><button type="button" class="btn blue" data-na="q" style="flex:2 1 auto">🔊 Nghe lại</button><button type="button" class="btn" data-na="q" data-slow="1">Chậm</button></div><div class="na-two">';
    [0, 1].forEach(i => {
      const w = q.p[i], c = q.pick ? (w === q.w ? " right" : w === q.pick ? " wrong" : "") : "";
      h += '<button type="button" class="opt' + c + '" style="display:block" data-na="ans" data-a="' + esc(w) + '"' + (q.pick ? " disabled" : "") + ">" + esc(w) + "<span>" + esc(vi(w)) + "</span></button>";
    });
    h += "</div>";
    if (q.pick) {
      const ok = q.pick === q.w;
      h += '<p class="fb ' + (ok ? "ok" : "no") + '">' + (ok ? "Đúng rồi!" : "Chưa đúng, từ vừa đọc là " + esc(q.w) + ".") + "</p>" +
        '<p class="mute small">Bấm nghe lại hai từ để thấy chỗ khác:</p><div class="na-pair">' + wordBtn(q.p[0], q.v) + wordBtn(q.p[1], q.v) + "</div>" + nextBtn();
    }
    return h + "</div>";
  }

  const stat = r => r.n ? "Trong app: " + r.n[0] + "/" + r.n[1] + " từ một âm tiết đọc " + (r.two ? "/" + r.s + "/, còn lại đọc /aʊ/." : r.n[0] === r.n[1] ? "đúng vậy." : "đúng vậy, còn lại là ngoại lệ.") : "";
  function ruleBox(r, brief) {
    const ex = (w, s) => '<button type="button" class="na-ex" data-na="say" data-w="' + esc(w) + '" data-v="f">' + hl(w, r) + (s ? ' <span class="na-ipa mute">/' + esc(s) + "/</span>" : "") + "</button>";
    let h = '<div class="na-rule"><p style="font-size:20px;font-weight:700">' + esc(r.c) + " → " + sl(r.s) + (r.two ? " hoặc " + sl("aʊ") : "") + ' <span class="mute small">như ' + esc(like(r.s)) + "</span></p><p>" + esc(r.q) + "</p>";
    if (brief) return h + "</div>";
    if (r.n) h += '<p class="mute small">' + esc(stat(r)) + "</p>";
    h += '<div class="row" style="justify-content:flex-start">' + r.w.slice(0, 4).map(w => ex(w)).join("") + "</div>";
    if (r.x.length) h += '<p class="small" style="margin-top:8px"><b>' + (r.two ? "Đọc /aʊ/:" : "Ngoại lệ:") + '</b></p><div class="row" style="justify-content:flex-start">' + r.x.map(x => ex(x[0], r.two ? "" : x[1])).join("") + "</div>";
    return h + "</div>";
  }
  function ruleView() {
    return bar("Bước 3/3 · Nhìn chữ đoán âm") + '<h2>Chữ nào hay đọc âm nào</h2><p class="mute">Đây là cách đọc thường gặp, không phải lúc nào cũng đúng. Bấm vào từ để nghe.</p><div class="card">' + R.g.r.map(r => ruleBox(r)).join("") + "</div>" +
      btn("go", "Đoán thử " + NQ + " câu", "pri wide", ' data-k="r"');
  }
  function readView(q) {
    let h = bar(stepTitle("r")) + dots() + '<div class="card" id="naq"><h2>' + (q.again ? "Hỏi lại: " : "") + "Chữ gạch chân đọc âm nào?</h2>" + (q.ex ? '<p><b>Từ này là ngoại lệ</b>, không theo cách đọc thường gặp.</p>' : "") +
      '<div class="na-big">' + hl(q.w, q.r) + '</div><div class="opts" style="grid-template-columns:1fr 1fr">';
    q.o.forEach(s => {
      const c = q.pick ? (s === q.s ? " right" : s === q.pick ? " wrong" : "") : "";
      h += '<button type="button" class="opt' + c + '" data-na="ans" data-a="' + esc(s) + '"' + (q.pick ? " disabled" : "") + '><span class="na-ipa">/' + esc(s) + '/</span> <span class="small mute">như ' + esc(like(s, q.w)) + "</span></button>";
    });
    h += "</div>";
    if (q.pick) {
      const ok = q.pick === q.s;
      h += '<p class="fb ' + (ok ? "ok" : "no") + '">' + (ok ? "Đúng rồi!" : "Chưa đúng, chữ này đọc /" + esc(q.s) + "/.") + "</p>" + wordBtn(q.w).replace('class="na-w"', 'class="na-w" style="width:100%"') + ruleBox(q.r, true) + nextBtn();
    }
    return h + "</div>";
  }
  function nextBtn() { return btn("next", R.i < R.qs.length - 1 ? "Câu tiếp" : R.g && R.step === "p" ? "Sang bước 3" : "Xem kết quả", "pri wide", ' style="margin-top:12px"'); }

  function endView() {
    const s = R.score, line = (k, t) => s[k] ? "<p>" + t + ": <b>" + s[k][0] + "/" + s[k][1] + "</b> câu đúng ngay lần đầu</p>" : "";
    const wrong = R.miss.filter((x, i, a) => a.findIndex(y => y.k === x.k) === i);
    let h = '<div class="card"><h2>' + (R.g ? "Xong bài: " + esc(R.g.t) : "Xong lượt luyện") + "</h2>" + line("p", "Nghe chọn từ") + line("r", "Nhìn chữ đoán âm");
    if (R.g) h += '<p class="mute">Nhóm này sẽ ôn lại ' + (R.nx === 1 ? "ngày mai" : "sau " + R.nx + " ngày") + ".</p>";
    if (wrong.length) h += '<div class="pa-tag">Câu anh vừa sai, nghe lại nhé</div>' + wrong.map(q => q.t === "p" ? '<div class="na-pair">' + wordBtn(q.p[0], q.v) + wordBtn(q.p[1], q.v) + "</div>" : '<div style="margin:8px 0">' + wordBtn(q.w).replace('class="na-w"', 'class="na-w" style="width:100%"') + "</div>").join("");
    return h + '<div class="row" style="margin-top:12px">' + btn("again", "Luyện lại") + btn("exit", "Về mục Phát âm", "pri") + "</div></div>";
  }

  window.naView = function () {
    if (R.step === "cmp") return cmpView();
    if (R.step === "rule") return ruleView();
    if (R.step === "end") return endView();
    const q = cur(); return q.t === "p" ? pairView(q) : readView(q);
  };

  /* ---------- Kết thúc bài: đúng từ 75% thì giãn ngày ôn, không thì mai ôn lại ---------- */
  function finish() {
    R.step = "end";
    if (!R.g) return;
    const s = R.score, ok = (s.p[0] + s.r[0]) / (s.p[1] + s.r[1]), old = P.g[R.g.id], t = day();
    let b = old ? old.b : 0;
    if (old && ok < 0.75) b = 0; else if (old && old.d <= t) b = Math.min(b + 1, GAP.length - 1); // học lại trước hạn thì không nhảy bậc
    const keep = old && old.d > t && ok >= 0.75;
    P.g[R.g.id] = {b, d: keep ? old.d : day(GAP[b]), l: t, f: old ? old.f : t};
    const a = P.g[R.g.id].d.split("-").map(Number), c = t.split("-").map(Number);
    R.nx = Math.round((new Date(a[0], a[1] - 1, a[2]) - new Date(c[0], c[1] - 1, c[2])) / 864e5);
    store();
  }

  document.addEventListener("click", e => {
    if (e.target.closest("nav.tabs button")) { tok++; if (mine) { try { mine.pause(); } catch (x) {} mine = null; } return; } // chỉ dừng tiếng của mục này, không dừng Chạy bộ
    const b = e.target.closest("[data-na]"); if (!b) return;
    const a = b.dataset.na;
    if (a === "say") { say(b.dataset.w, b.dataset.v); return; }
    if (a === "snd") { hush(); playAm44(b.dataset.s); return; }
    if (a === "q") { const q = cur(); say(q.w, q.v, null, !!b.dataset.slow); return; }
    if (a === "ans") {
      const q = cur(); if (q.pick) return;
      q.pick = b.dataset.a; const ok = q.pick === (q.t === "p" ? q.w : q.s);
      if (!q.again) { const s = R.score[R.step]; s[1]++; if (ok) s[0]++; note(q.k, ok); }
      if (!ok) { // câu sai được hỏi lại một lần ở cuối lượt
        R.miss.push(q);
        if (!q.again) R.qs.push(q.t === "p" ? Object.assign(pairQ(q.p), {again: true}) : Object.assign({}, q, {pick: null, again: true}));
      }
      render(true);
      const n = document.querySelector('#naq [data-na="next"]'); if (n && n.scrollIntoView) n.scrollIntoView({block: "nearest"});
      if (q.t === "r") say(q.w, "f"); else if (!ok) sayTwo(q.p[0], q.p[1], q.v);
      return;
    }
    hush();
    if (a === "open") { R = {g: byId[b.dataset.g], step: "cmp", score: {}, miss: []}; }
    else if (a === "mix") { R = {g: null, score: {}, miss: [], k: b.dataset.k}; startQ(b.dataset.k); }
    else if (a === "go") startQ(b.dataset.k);
    else if (a === "again") { R = {g: R.g, k: R.k, step: "cmp", score: {}, miss: []}; if (!R.g) startQ(R.k); }
    else if (a === "exit") R = null;
    else if (a === "next") {
      if (R.i < R.qs.length - 1) R.i++;
      else if (R.g && R.step === "p") R.step = "rule";
      else finish();
    }
    render();
    autoSay();
  });
})();
