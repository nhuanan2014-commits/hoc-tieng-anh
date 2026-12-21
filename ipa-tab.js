/* Giao diện 44 âm IPA trong tab Bảng âm: gắn vào #vanessa-ipa-44-root, mở tab mới vẽ. */
(function () {
  const R = "#vanessa-ipa-44-root";
  const css = [
    R + "{margin:0 0 18px}",
    R + " .ix-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0 10px}",
    R + " .ix-btn{min-height:44px;padding:6px 12px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:inherit;font-weight:700;font-size:15px}",
    R + " .ix-btn.on{background:var(--acc);border-color:var(--acc);color:#1b1400}",
    R + " .ix-search{width:100%;min-height:46px;padding:8px 12px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:inherit;font-size:16px;box-sizing:border-box}",
    R + " .ix-card{background:var(--card);border-radius:16px;padding:14px;margin:10px 0}",
    R + " .ix-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px}",
    R + " .ix-ipa{font-family:'Noto Sans',sans-serif;font-size:32px;font-weight:800;color:var(--c)}",
    R + " .ix-grp{font-size:13px;color:var(--mute);font-weight:700}",
    R + " .ix-step{border:2px solid transparent;border-radius:12px;padding:8px 10px;margin:8px 0 0;background:var(--bg)}",
    R + " .ix-step.live{border-color:var(--acc)}",
    R + " .ix-step b{font-size:13px;color:var(--mute);display:block;margin-bottom:2px}",
    R + " .ix-word{font-size:20px;font-weight:800}",
    R + " .ix-note{font-size:14px;color:var(--warn);margin-top:4px}",
    R + " .ix-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}",
    R + " .ix-row .ix-btn{flex:1 1 auto}",
    R + " .ix-play{background:var(--c);border-color:var(--c);color:#fff}",
    R + " .ix-warn{color:var(--bad);font-weight:700}"
  ].join("");
  const GR = {all: "Tất cả (44)", monophthong: "Nguyên âm đơn (12)", diphthong: "Nguyên âm đôi (8)", consonant: "Phụ âm (24)"};
  const GN = {monophthong: "Nguyên âm đơn", diphthong: "Nguyên âm đôi", consonant: "Phụ âm"};
  const st = {g: "all", q: "", rate: 0.9, live: null, step: 0, tok: 0, timer: null, msg: ""};
  let root = null;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");

  function stop() {
    st.tok++; clearTimeout(st.timer); st.timer = null;
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (window.am44Cur) { try { am44Cur.onended = am44Cur.onerror = null; am44Cur.pause(); } catch (e) {} }
    if (st.live) { st.live = null; st.step = 0; paintLive(); }
  }
  function paintLive() {
    if (!root || !root.isConnected) return;
    root.querySelectorAll(".ix-step.live").forEach(e => e.classList.remove("live"));
    if (st.live) { const e = root.querySelector('[data-ix-step="' + st.live + "-" + st.step + '"]'); if (e) e.classList.add("live"); }
  }
  function warn(ok) { if (!ok) { st.msg = "Máy chưa có giọng đọc tiếng Anh. Anh vào Cài đặt › Quản lý chung › Ngôn ngữ › Chuyển văn bản thành giọng nói, chọn Google rồi tải tiếng Anh."; list(); } }
  function play(it, mode) {
    stop(); const t = st.tok; st.live = it.id;
    const done = () => { if (t !== st.tok) return; st.live = null; st.step = 0; paintLive(); };
    const word = () => { if (t !== st.tok || !root || !root.isConnected) return stop(); st.step = 2; paintLive(); warn(IPA_44_ITEMS.speak(it.word, st.rate, done)); };
    if (mode === "word") return word();
    st.step = 1; paintLive();
    const after = mode === "seq" ? () => { if (t === st.tok) st.timer = setTimeout(word, 800); } : done;
    if (window.am44Sym && !AM44[am44Sym(it.ipa)]) { st.step = 2; paintLive(); return warn(playAm44(it.ipa, done, st.rate) || IPA_44_ITEMS.speak(it.word, st.rate, done)); } /* âm chưa có ghi âm người thật: nghe từ ví dụ giọng tự nhiên */
    warn((window.playAm44 && playAm44(it.ipa, after, st.rate)) || IPA_44_ITEMS.speak(it.ttsSound, st.rate, after));
  }

  function card(it) {
    return '<div class="ix-card"><div class="ix-head"><span class="ix-ipa">' + esc(it.ipa) + '</span><span class="ix-grp">' + GN[it.group] + (it.voicing ? " · " + esc(it.voicing) : "") + "</span></div>" +
      '<div class="ix-step" data-ix-step="' + it.id + '-1"><b>Bước 1 · Âm đơn lẻ</b>Đọc gần như: <strong>' + esc(it.viSound) + "</strong><br>Khẩu hình: " + esc(it.mouthTip) + "<br>Lưu ý: " + esc(it.viCaution) + "</div>" +
      '<div class="ix-step" data-ix-step="' + it.id + '-2"><b>Bước 2 · Từ ví dụ</b><span class="ix-word">' + esc(it.word) + "</span> " + esc(it.phonetic) + " · đọc gần như \"" + esc(it.viWord) + '"' +
      (it.usNote ? '<div class="ix-note">' + esc(it.usNote) + "</div>" : "") + "</div>" +
      '<div class="ix-row"><button type="button" class="ix-btn" data-ix="snd" data-id="' + it.id + '">🔊 Âm</button><button type="button" class="ix-btn" data-ix="word" data-id="' + it.id + '">🔊 Từ</button>' +
      '<button type="button" class="ix-btn ix-play" data-ix="seq" data-id="' + it.id + '">▶ Nghe nối tiếp</button></div></div>';
  }
  function list() {
    if (!root || !root.isConnected) return;
    const q = norm(st.q.trim());
    const items = IPA_44_ITEMS.filter(it => (st.g === "all" || it.group === st.g) &&
      (!q || [it.ipa, it.word, it.phonetic, it.viSound, it.viWord].some(x => norm(x).includes(q))));
    const box = root.querySelector(".ix-list");
    box.innerHTML = (st.msg ? '<p class="ix-warn">' + esc(st.msg) + "</p>" : "") + (items.length ? items.map(card).join("") : "<p>Không thấy âm nào khớp.</p>");
    paintLive();
  }
  function mount() {
    root.innerHTML = "<h2>44 âm IPA</h2><p class=\"mute\">Nghe âm đơn lẻ trước, rồi nghe từ ví dụ. Bấm \"Nghe nối tiếp\" để nghe cả hai. Âm đơn lẻ là ghi âm người thật (Wikimedia Commons). Âm đôi và các âm /ɜː/, /ɪə/, /eə/, /ʊə/ chưa có ghi âm riêng nên phát từ ví dụ.</p>" +
      '<div class="ix-top">' + Object.keys(GR).map(g => '<button type="button" class="ix-btn' + (st.g === g ? " on" : "") + '" data-ix="grp" data-g="' + g + '">' + GR[g] + "</button>").join("") + "</div>" +
      '<div class="ix-top">Tốc độ: <button type="button" class="ix-btn' + (st.rate === 0.7 ? " on" : "") + '" data-ix="rate" data-r="0.7">Chậm</button><button type="button" class="ix-btn' + (st.rate === 0.9 ? " on" : "") + '" data-ix="rate" data-r="0.9">Vừa</button></div>' +
      '<input class="ix-search" type="search" placeholder="Tìm theo IPA, từ hoặc cách đọc" value="' + esc(st.q) + '"><div class="ix-list"></div>';
    list();
  }

  window.initIpa44Module = function () {
    const el = document.querySelector(R); if (!el) return;
    if (!document.getElementById("ix-style")) { const s = document.createElement("style"); s.id = "ix-style"; s.textContent = css; document.head.appendChild(s); }
    if (el !== root) {
      stop(); root = el;
      root.addEventListener("click", e => {
        const b = e.target.closest("[data-ix]"); if (!b) return;
        const a = b.dataset.ix, it = IPA_44_ITEMS.find(x => x.id === b.dataset.id);
        if (a === "grp") { st.g = b.dataset.g; stop(); mount(); }
        else if (a === "rate") { st.rate = +b.dataset.r; mount(); }
        else if (it) play(it, a);
      });
      root.addEventListener("input", e => { if (e.target.classList.contains("ix-search")) { st.q = e.target.value; list(); } });
      mount();
    }
  };
  /* Rời tab hoặc đổi màn hình thì dừng đọc và hủy hẹn giờ */
  document.addEventListener("click", e => { const b = e.target.closest("nav.tabs button"); if (b && b.dataset.tab !== "sound") stop(); }, true);
})();
