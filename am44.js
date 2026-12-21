/* Âm mẫu 44 âm. 34 âm: ghi âm người thật từ Wikimedia Commons (CC BY-SA 3.0/4.0, CC0, public domain; xem CREDITS-am44.md), file trong am44/.
   10 âm Commons không có (5 âm đôi, 5 âm có r giọng Mỹ): phát một từ ví dụ ngắn bằng giọng đọc tự nhiên có sẵn của app.
   Dùng chung cho Bảng âm, Phát âm và bước Âm của mục Học. */
var AM44 = {"iː":"iy","ɪ":"ih","e":"eh","æ":"ae","ɑː":"aa","ɔː":"ao","ʊ":"uh","uː":"uw","ʌ":"ah","ə":"ax","p":"p","b":"b","t":"t","d":"d","k":"k","ɡ":"g","tʃ":"ch","dʒ":"jh","f":"f","v":"v","θ":"th","ð":"dh","s":"s","z":"z","ʃ":"sh","ʒ":"zh","h":"h","m":"m","n":"n","ŋ":"ng","l":"l","r":"r","w":"w","j":"y"};
var AM44_WORD = {"eɪ":"day","aɪ":"my","ɔɪ":"boy","aʊ":"now","oʊ":"go","ɜːr":"bird","ɑːr":"car","er":"hair","ɪr":"here","ʊr":"tour"};
var AM44_ALIAS = {"ɒ":"ɑː","ɜː":"ɜːr","ɝ":"ɜːr","əʊ":"oʊ","ɪə":"ɪr","eə":"er","ʊə":"ʊr","i":"iː","ɛ":"e","g":"ɡ","ɹ":"r","ɑr":"ɑːr","ɔːr":"ɔː"};
function am44Sym(sym) { sym = String(sym || "").replace(/[\/ˈˌ]/g, "").trim(); return AM44_ALIAS[sym] || sym; }
function am44Url(sym) {
  sym = am44Sym(sym);
  if (AM44[sym]) return "am44/" + AM44[sym] + ".ogg";
  var w = AM44_WORD[sym], A = window.AUD;
  return w && A && A[w] ? "audio/" + A[w] + ".ogg" : "";
}
/* Chữ cho nút: âm có ghi âm thì "Nghe âm /x/", âm không có thì "Nghe từ mẫu: day". */
function am44Label(sym) {
  var s = am44Sym(sym);
  return AM44[s] ? "Nghe âm /" + s + "/" : AM44_WORD[s] ? "Nghe từ mẫu: " + AM44_WORD[s] : "";
}
var am44Cur = null;
/* Phát âm mẫu; trả về false nếu không có file cho ký hiệu này. */
function playAm44(sym, onEnd, rate) {
  var url = am44Url(sym); if (!url) return false;
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
  if (am44Cur) { try { am44Cur.onended = am44Cur.onerror = null; am44Cur.pause(); } catch (e) {} }
  var a = new Audio(url), done = false, fin = function () { if (!done) { done = true; onEnd && onEnd(); } };
  a.playbackRate = rate && rate < 1 ? Math.max(0.5, rate) : 1;
  a.onended = fin; a.onerror = fin; am44Cur = a;
  var p = a.play(); if (p && p.catch) p.catch(fin);
  setTimeout(fin, 5000);
  return true;
}
