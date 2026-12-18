/* Chấm phát âm theo từng âm.
   So chuỗi âm máy nghe được với cách đọc chuẩn giọng Mỹ, rồi tô màu từng âm. */
(function (G) {
  "use strict";

  // Ký hiệu nhận ra được: của bài học và của bộ chấm (bộ chấm dùng bảng âm TIMIT).
  const TOK = ["aɪ","aʊ","eɪ","oʊ","əʊ","ɔɪ","ɪə","eə","ʊə","tʃ","dʒ","iː","uː","ɑː","ɔː","ɜː",
    "ʧ","ʤ","ɝ","ɚ","ɪ","ɨ","e","ɛ","æ","ɒ","ʊ","ʌ","ə","ɑ","ɔ","i","u","ʉ","a","o",
    "p","b","t","d","k","ɡ","g","f","v","θ","ð","s","z","ʃ","ʒ","h","ɦ","m","n","ŋ","l","r","ɹ","ɾ","ʔ","w","j"];
  // Đưa về một bảng âm chung (bộ chấm gộp ʌ vào ə, ɔ vào ɑ, ʒ vào ʃ).
  const CANON = {"iː":"i","i":"i","ɪ":"ɪ","ɨ":"ɪ","e":"e","ɛ":"e","æ":"æ","ʌ":"ə","ə":"ə",
    "ɑː":"ɑ","ɑ":"ɑ","ɒ":"ɑ","ɔː":"ɑ","ɔ":"ɑ","a":"ɑ","o":"oʊ","ʊ":"ʊ","uː":"u","u":"u","ʉ":"u",
    "ɜː":"ɝ","ɝ":"ɝ","ɚ":"ɝ","eɪ":"eɪ","aɪ":"aɪ","ɔɪ":"ɔɪ","aʊ":"aʊ","oʊ":"oʊ","əʊ":"oʊ",
    "tʃ":"tʃ","ʧ":"tʃ","dʒ":"dʒ","ʤ":"dʒ","ɡ":"g","g":"g","r":"r","ɹ":"r","h":"h","ɦ":"h","ʒ":"ʃ"};
  const SPLIT = {"ɪə": ["ɪ", "r"], "eə": ["e", "r"], "ʊə": ["ʊ", "r"]};
  const VOW = new Set(["i","ɪ","e","æ","ə","ɑ","ʊ","u","ɝ","eɪ","aɪ","ɔɪ","aʊ","oʊ"]);
  // Cách hiện lại một âm cho dễ đọc.
  const SHOW = {"i":"iː","u":"uː","ɑ":"ɑː","ɝ":"ɜːr","g":"ɡ","ɾ":"t","ʔ":"t"};
  const show = c => SHOW[c] || c;

  // Cặp âm gần nhau, đọc vậy vẫn nghe được: tô vàng.
  const NEAR = {}, CONF = {};
  const pair = (M, list) => list.forEach(([a, b]) => { M[a + " " + b] = M[b + " " + a] = 1; });
  pair(NEAR, [["ə","ɪ"],["ə","ʊ"],["ə","ɑ"],["ə","ɝ"],["ə","e"],["e","eɪ"],["ɑ","oʊ"],["ʊ","u"],["oʊ","ə"],
    ["t","d"],["p","b"],["k","g"],["s","z"],["f","v"],["m","n"],["j","i"],["w","u"]]);
  // Cặp âm người Việt hay nhầm, đọc vậy là sai nghĩa: tô đỏ nhưng vẫn chỉ ra máy nghe thành âm gì.
  pair(CONF, [["i","ɪ"],["ɪ","e"],["e","æ"],["æ","ə"],["æ","ɑ"],["aɪ","ɑ"],["aʊ","ɑ"],["eɪ","ɪ"],["oʊ","u"],["ɔɪ","oʊ"],["ɝ","ɑ"],["ɝ","oʊ"],
    ["θ","t"],["θ","s"],["θ","f"],["ð","d"],["ð","z"],["ð","v"],["s","ʃ"],["tʃ","ʃ"],["tʃ","t"],["tʃ","s"],["dʒ","ʃ"],["dʒ","z"],["dʒ","d"],["dʒ","j"],
    ["v","w"],["v","b"],["f","p"],["n","ŋ"],["l","r"],["l","n"],["r","w"],["w","ʊ"],["h","k"]]);

  function sub(a, b) {
    if (a === b) return 0;
    if (b === "ɾ" && (a === "t" || a === "d")) return 0;     // t, d giữa hai nguyên âm kiểu Mỹ
    if (b === "ʔ" && a === "t") return 0.2;
    if (NEAR[a + " " + b]) return 0.5;
    if (CONF[a + " " + b]) return 0.75;
    return 1;
  }
  const DEL = 1, INS = 0.6;

  function tokens(str) {
    const s = String(str).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[ˈˌ.ˑʰʲ]/g, "");
    const out = [];
    let i = 0;
    while (i < s.length) {
      const m = TOK.find(x => s.startsWith(x, i));
      if (!m) { i++; continue; }
      out.push(m); i += m.length;
    }
    return out;
  }
  // Một từ: danh sách {d: ký hiệu để hiện, c: âm chung}.
  function canonWord(str) {
    const raw = [];
    tokens(str).forEach(t => {
      if (SPLIT[t]) SPLIT[t].forEach((c, k) => raw.push({d: k ? "r" : t.replace(/[əə]$/, ""), c}));
      else raw.push({d: t, c: CANON[t] || t});
    });
    // ɜːr, ər: gộp r vào âm ɝ
    const out = [];
    for (let k = 0; k < raw.length; k++) {
      const x = raw[k], nx = raw[k + 1];
      if (x.c === "ɝ" && nx && nx.c === "r") { out.push({d: x.d + "r", c: "ɝ"}); k++; continue; }
      if (x.c === "ə" && x.d === "ə" && nx && nx.c === "r" && !(raw[k + 2] && VOW.has(raw[k + 2].c))) { out.push({d: "ər", c: "ɝ"}); k++; continue; }
      out.push(x);
    }
    return out;
  }

  /* ---------- Từ điển ---------- */
  let FULL = null, fullP = null;
  function normWord(w) { return w.toLowerCase().replace(/’/g, "'").replace(/[^a-z']/g, "").replace(/^'+|'+$/g, ""); }
  function lookup(w) {
    const k = normWord(w);
    if (!k) return null;
    if (G.LEX && G.LEX[k]) return G.LEX[k];
    if (FULL && FULL[k]) return FULL[k];
    if (/s$/.test(k)) {
      const b = k.slice(0, -1), p = (G.LEX && G.LEX[b]) || (FULL && FULL[b]);
      if (p) { const last = canonWord(p).pop(); return p + (last && /^[ptkfθ]$/.test(last.c) ? ".s" : ".z"); }
    }
    return null;
  }
  function loadFull(url) {
    if (FULL) return Promise.resolve(true);
    if (!fullP) fullP = fetch(url || "lex-full.txt").then(r => { if (!r.ok) throw new Error("lex"); return r.text(); }).then(t => {
      const m = {};
      t.split("\n").forEach(l => { const i = l.indexOf("\t"); if (i > 0) m[l.slice(0, i)] = l.slice(i + 1); });
      FULL = m; return true;
    }).catch(e => { fullP = null; return false; });
    return fullP;
  }

  // Câu mẫu thành danh sách từ kèm âm. Từ không có trong từ điển thì không chấm.
  function refFor(text) {
    const words = String(text).replace(/’/g, "'").split(/\s+/).filter(Boolean).map(w => {
      const ipa = lookup(w);
      return {w, items: ipa ? canonWord(ipa) : null};
    });
    return {text, words};
  }
  // Chuỗi bộ chấm nghe được thành danh sách âm.
  function parseHyp(text) {
    const out = [];
    String(text).replace(/\|/g, " ").split(/\s+/).filter(Boolean).forEach(w => canonWord(w).forEach(x => out.push(x.c)));
    return out;
  }
  // Chữ máy nghe được (cách dự phòng) thành danh sách âm.
  function textToHyp(text) {
    const out = [];
    String(text).replace(/’/g, "'").split(/\s+/).forEach(w => {
      const ipa = lookup(w);
      if (ipa) canonWord(ipa).forEach(x => out.push(x.c));
    });
    return out;
  }

  /* ---------- So khớp ---------- */
  function align(R, H) {
    const n = R.length, m = H.length, D = [], B = [];
    for (let i = 0; i <= n; i++) { D.push(new Float64Array(m + 1)); B.push(new Uint8Array(m + 1)); }
    for (let i = 1; i <= n; i++) { D[i][0] = i * DEL; B[i][0] = 1; }
    for (let j = 1; j <= m; j++) { D[0][j] = j * INS; B[0][j] = 2; }
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      const s = D[i - 1][j - 1] + sub(R[i - 1], H[j - 1]), d = D[i - 1][j] + DEL, a = D[i][j - 1] + INS;
      if (s <= d && s <= a) { D[i][j] = s; B[i][j] = 0; } else if (d <= a) { D[i][j] = d; B[i][j] = 1; } else { D[i][j] = a; B[i][j] = 2; }
    }
    const res = new Array(n), ins = [];
    let i = n, j = m;
    while (i > 0 || j > 0) {
      const b = i > 0 && j > 0 ? B[i][j] : i > 0 ? 1 : 2;
      if (b === 0) { res[i - 1] = {h: H[j - 1], cost: sub(R[i - 1], H[j - 1])}; i--; j--; }
      else if (b === 1) { res[i - 1] = {h: null, cost: DEL}; i--; }
      else { ins.push({h: H[j - 1], before: i}); j--; }
    }
    return {res, ins};
  }

  function score(ref, hyp) {
    const flat = [];
    ref.words.forEach((w, wi) => { if (w.items) w.items.forEach((it, k) => flat.push({wi, k, it})); });
    const {res, ins} = align(flat.map(f => f.it.c), hyp);
    const words = ref.words.map(w => ({w: w.w, items: w.items ? w.items.map(it => ({d: it.d, c: it.c})) : null}));
    let sum = 0;
    flat.forEach((f, idx) => {
      const r = res[idx], x = words[f.wi].items[f.k];
      x.heard = r.h; x.st = r.cost <= 0.2 ? "ok" : r.cost <= 0.5 ? "near" : "bad";
      sum += x.st === "ok" ? 1 : x.st === "near" ? 0.5 : 0;
    });
    words.forEach(w => {
      if (!w.items) return;
      const v = w.items.reduce((a, x) => a + (x.st === "ok" ? 1 : x.st === "near" ? 0.5 : 0), 0) / (w.items.length || 1);
      w.pct = Math.round(v * 100);
    });
    const n = flat.length || 1, extra = Math.max(0, ins.length - 1);
    const pct = hyp.length ? Math.max(0, Math.min(100, Math.round(100 * sum / (n + 0.3 * extra)))) : 0;
    return {pct, words, ins: ins.length, n: flat.length, heard: hyp.slice(), issues: issues(words)};
  }

  /* ---------- Lời khuyên ---------- */
  function tipKey(x) {
    let d = x.d.replace(/r$/, "") || x.d;
    if (x.c === "ɝ") d = "ɜː";
    if (d === "i") d = "iː";
    if (d === "ɾ" || d === "ʔ") d = "t";
    return d;
  }
  function issues(words) {
    const list = [];
    words.forEach(w => {
      if (!w.items) return;
      const last = w.items.length - 1;
      w.items.forEach((x, k) => {
        if (x.st === "ok") return;
        const finalCons = k === last && !VOW.has(x.c);
        let kind = x.heard ? "sub" : finalCons ? "final" : "miss";
        list.push({w: w.w, sym: x.d, key: tipKey(x), heard: x.heard ? show(x.heard) : null, kind, st: x.st,
          weight: (x.st === "bad" ? 2 : 1) + (kind === "final" ? 0.5 : 0)});
      });
    });
    list.sort((a, b) => b.weight - a.weight);
    const seen = new Set();
    return list.filter(i => { if (seen.has(i.key)) return false; seen.add(i.key); return true; });
  }

  // Ghi lại âm hay sai. store = {ký hiệu: {n: lần, bad: điểm sai}}
  function record(store, result) {
    result.words.forEach(w => {
      if (!w.items) return;
      w.items.forEach(x => {
        const k = tipKey(x);
        const r = store[k] || (store[k] = {n: 0, bad: 0});
        r.n++; r.bad += x.st === "bad" ? 1 : x.st === "near" ? 0.5 : 0;
        r.last = Date.now();
      });
    });
    return store;
  }
  function weakList(store, min) {
    return Object.keys(store || {}).map(k => ({k, n: store[k].n, bad: store[k].bad, r: store[k].bad / store[k].n}))
      .filter(x => x.n >= (min || 3) && x.r >= 0.3).sort((a, b) => b.r - a.r || b.n - a.n);
  }

  G.PRON = {tokens, canonWord, refFor, parseHyp, textToHyp, align, score, record, weakList, lookup, loadFull, show, tipKey, VOW,
    hasFull: () => !!FULL};
})(typeof window !== "undefined" ? window : globalThis);
