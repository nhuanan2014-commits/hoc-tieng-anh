/* Âm mẫu 44 âm giọng Mỹ, tạo sẵn bằng Kokoro (Apache-2.0, giọng am_adam; âm /ɑː/ giọng am_michael).
   Nguyên âm kéo dài, phụ âm kèm "ə" nhẹ. File trong am44/. Dùng chung cho Bảng âm, Phát âm và bước Âm của mục Học. */
var AM44 = {"iː":"iy","ɪ":"ih","e":"eh","æ":"ae","ɑː":"aa","ɔː":"ao","ʊ":"uh","uː":"uw","ʌ":"ah","ə":"ax","ɜːr":"er","eɪ":"ey","aɪ":"ay","ɔɪ":"oy","aʊ":"aw","oʊ":"ow","ɑːr":"aar","er":"ehr","ɪr":"ihr","ʊr":"uhr","p":"p","b":"b","t":"t","d":"d","k":"k","ɡ":"g","tʃ":"ch","dʒ":"jh","f":"f","v":"v","θ":"th","ð":"dh","s":"s","z":"z","ʃ":"sh","ʒ":"zh","h":"h","m":"m","n":"n","ŋ":"ng","l":"l","r":"r","w":"w","j":"y"};
var AM44_ALIAS = {"ɒ":"ɑː","ɜː":"ɜːr","ɝ":"ɜːr","əʊ":"oʊ","ɪə":"ɪr","eə":"er","ʊə":"ʊr","i":"iː","ɛ":"e","g":"ɡ","ɹ":"r","ɑr":"ɑːr","ɔːr":"ɔː"};
function am44Url(sym) {
  sym = String(sym || "").replace(/[\/ˈˌ]/g, "").trim();
  sym = AM44_ALIAS[sym] || sym;
  return AM44[sym] ? "am44/" + AM44[sym] + ".ogg" : "";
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
  setTimeout(fin, 4000);
  return true;
}
