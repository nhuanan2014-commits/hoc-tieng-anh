/* Mục "Phát âm": mỗi ngày 2 âm, kiểm tra nhanh 4 câu cuối bài. Dữ liệu ở phat-am-data.js. */
(function () {
  const KEY = "phatam-v1", DAYS = Math.ceil(PA_SOUNDS.length / 2);
  const st = document.createElement("style");
  st.textContent = "nav.tabs{grid-template-columns:repeat(6,minmax(0,1fr))!important}nav.tabs button{font-size:11px}" +
    ".pa-ipa{font-family:'Noto Sans',sans-serif;font-size:34px;font-weight:800;color:var(--c)}" +
    ".pa-w{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid var(--line);font-size:19px;font-weight:700}" +
    ".pa-spk{min-width:48px;min-height:44px;border:2px solid var(--line);border-radius:12px;background:var(--bg);font-size:20px}" +
    ".pa-opt.ok{border-color:var(--ok);background:var(--ok);color:#fff}.pa-opt.no{border-color:var(--bad);color:var(--bad)}" +
    ".pa-tag{font-size:14px;font-weight:700;color:var(--mute);text-transform:uppercase;letter-spacing:.03em;margin:10px 0 4px}";
  document.head.appendChild(st);

  const dkey = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  function load() { try { return Object.assign({d: 0, done: false, dt: ""}, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { return {d: 0, done: false, dt: ""}; } }
  function store(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }
  function prog() { const p = load(); if (p.done && p.dt !== dkey() && p.d < DAYS - 1) { p.d++; p.done = false; store(p); } return p; }

  let view = null, Q = null;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function say(t) {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t), vs = speechSynthesis.getVoices();
    u.lang = "en-US"; u.rate = 0.8;
    const v = vs.find(x => x.lang === "en-US" || x.lang === "en_US") || vs.find(x => /^en/i.test(x.lang));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  }
  const spk = t => '<button type="button" class="pa-spk" data-pa="say" data-t="' + esc(t) + '" aria-label="Nghe">🔊</button>';

  function soundCard(x) {
    return '<div class="card"><div class="row" style="justify-content:space-between"><span class="pa-ipa">/' + esc(x.s) + '/</span>' +
      '<span class="row" style="flex:0 0 auto;font-size:20px;font-weight:700">' + esc(x.ex) + ' ' + spk(x.ex) + '</span></div>' +
      (window.am44Url && am44Url(x.s) ? '<button type="button" class="btn blue wide" data-pa="snd" data-t="' + esc(x.s) + '">🔊 ' + esc(am44Label(x.s)) + '</button>' : "") +
      '<div class="pa-tag">Cách đặt miệng</div><div>' + esc(x.tip) + '</div>' +
      '<div class="pa-tag">Lỗi hay gặp</div><div>' + esc(x.err) + '</div>' +
      '<div class="pa-tag">3 từ thông dụng</div>' + x.w.map(w => '<div class="pa-w"><span>' + esc(w[0]) + '</span>' + spk(w[0]) + '</div>').join("") +
      '<div class="pa-tag">Câu luyện</div><div class="pa-w"><span>' + esc(x.st) + '</span>' + spk(x.st) + '</div></div>';
  }

  /* 4 câu: âm hôm nay trước, rồi ôn âm các ngày trước; đáp án sai không có trong từ */
  function makeQuiz(day) {
    const now = PA_SOUNDS.slice(day * 2, day * 2 + 2), old = PA_SOUNDS.slice(0, day * 2);
    let pick = now.concat(now);
    if (old.length) pick = [now[0], now[1 % now.length]].concat(shuf(old).slice(0, 2));
    while (pick.length < 4) pick.push(now[pick.length % now.length]);
    const learned = PA_SOUNDS.slice(0, day * 2 + 2), used = {};
    return shuf(pick.slice(0, 4)).map(x => {
      const ws = shuf(x.w.filter(w => !used[w[0]])), w = ws[0] || x.w[0]; used[w[0]] = 1;
      const toks = w[1].split(" ");
      const clash = y => toks.some(t => t.includes(y.s) || y.s.includes(t));
      const pool = shuf(learned.filter(y => y !== x && !clash(y))).concat(shuf(PA_SOUNDS.filter(y => learned.indexOf(y) < 0 && !clash(y))));
      return {word: w[0], ans: x, opts: shuf([x].concat(pool.slice(0, 3))), pick: null};
    });
  }

  function quizView() {
    const q = Q.items[Q.i];
    if (!q) {
      const ok = Q.items.filter(t => t.pick === t.ans).length;
      return '<div class="card"><h2>Được ' + ok + '/4 câu</h2><p class="mute">' + (Q.mark ? (Q.day >= DAYS - 1 ? "Anh đã học đủ 44 âm." : "Xong bài hôm nay. Ngày mai mở mục này là có 2 âm mới.") : "Đây là bài ôn lại, không đổi bài đang học.") + '</p>' +
        '<div class="row"><button type="button" class="btn" data-pa="redo">Làm lại</button><button type="button" class="btn pri" data-pa="home">Về bài học</button></div></div>';
    }
    let h = '<div class="card"><div class="pa-tag">Câu ' + (Q.i + 1) + '/4</div><h2>Nghe từ rồi chọn âm có trong từ</h2>' +
      '<button type="button" class="btn blue wide" data-pa="say" data-t="' + esc(q.word) + '">🔊 Nghe từ</button><div class="opts">';
    h += q.opts.map((o, k) => {
      const c = q.pick ? (o === q.ans ? " ok" : o === q.pick ? " no" : "") : "";
      return '<button type="button" class="btn opt pa-opt' + c + '" data-pa="ans" data-k="' + k + '"' + (q.pick ? " disabled" : "") + '>/' + esc(o.s) + '/ như "' + esc(o.ex) + '"</button>';
    }).join("") + '</div>';
    if (q.pick) h += '<p>Từ vừa nghe: <b>' + esc(q.word) + '</b> ' + spk(q.word) + '</p><button type="button" class="btn pri wide" data-pa="next">' + (Q.i < 3 ? "Câu tiếp" : "Xem kết quả") + '</button>';
    return h + '</div>';
  }

  window.pronView = function () {
    if (window.naOpen && naOpen()) return naView(); // đang trong bài Luyện nguyên âm
    if (Q) return quizView();
    const p = prog(), day = view === null ? p.d : view, two = PA_SOUNDS.slice(day * 2, day * 2 + 2), cur = day === p.d;
    let h = (window.naCard ? naCard() : "") + '<h2>Phát âm · Ngày ' + (day + 1) + '/' + DAYS + '</h2>';
    if (!cur) h += '<p class="mute">Đang xem lại bài cũ. <button type="button" class="btn" data-pa="day" data-d="' + p.d + '">Về bài hôm nay</button></p>';
    else if (p.done) h += '<p class="mute">Anh đã xong bài hôm nay' + (p.d < DAYS - 1 ? ', ngày mai có 2 âm mới.' : ', đã học đủ 44 âm.') + '</p>';
    h += two.map(soundCard).join("");
    h += '<button type="button" class="btn pri wide" data-pa="quiz">Kiểm tra nhanh 4 câu</button>';
    if (p.d > 0) {
      h += '<div class="pa-tag" style="margin-top:18px">Xem lại ngày trước</div><div class="chips">';
      for (let i = 0; i <= p.d; i++) h += '<button type="button" class="chip' + (i === day ? " on" : "") + '" data-pa="day" data-d="' + i + '">' + (i + 1) + '</button>';
      h += '</div>';
    }
    if (!("speechSynthesis" in window)) h += '<p class="mute">Máy này không có giọng đọc, nút loa sẽ không phát tiếng.</p>';
    return h;
  };

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-pa]"); if (!b) return;
    const a = b.dataset.pa;
    if (a === "snd") { if (window.playAm44) playAm44(b.dataset.t); return; }
    if (a === "say") { say(b.dataset.t); return; }
    const p = prog();
    if (a === "day") { const d = +b.dataset.d; view = d === p.d ? null : d; Q = null; }
    else if (a === "quiz") { const day = view === null ? p.d : view; Q = {day, mark: day === p.d, i: 0, items: makeQuiz(day)}; }
    else if (a === "redo") { Q = {day: Q.day, mark: Q.mark, i: 0, items: makeQuiz(Q.day)}; }
    else if (a === "home") { Q = null; }
    else if (a === "ans") { const q = Q.items[Q.i]; if (q.pick) return; q.pick = q.opts[+b.dataset.k]; }
    else if (a === "next") {
      Q.i++;
      if (Q.i >= 4 && Q.mark && !p.done) { p.done = true; p.dt = dkey(); store(p); }
      if (Q.i < 4) setTimeout(() => say(Q.items[Q.i].word), 250);
    }
    render(true);
    if (a === "quiz" || a === "redo") setTimeout(() => say(Q.items[0].word), 250);
  });
})();
