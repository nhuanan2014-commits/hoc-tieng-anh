/* 44 âm IPA (12 nguyên âm đơn + 8 nguyên âm đôi + 24 phụ âm) cho tab Bảng âm.
   Ký hiệu theo chuẩn Anh như đặc tả; âm nào giọng Mỹ đọc khác thì có usNote.
   ttsSound là chữ cho giọng đọc của điện thoại phát gần đúng âm đơn lẻ. */
var IPA_44_ITEMS = [
  {id:"mon-01",group:"monophthong",ipa:"/iː/",word:"tea",phonetic:"/tiː/",ttsSound:"ee",hint:"iiiii",viSound:"i kéo dài",viWord:"ti",viCaution:"Đừng đọc cụt như \"i\" tiếng Việt, giữ hơi dài.",mouthTip:"Kéo môi sang hai bên như cười, lưỡi nâng cao.",voicing:null},
  {id:"mon-02",group:"monophthong",ipa:"/ɪ/",word:"sit",phonetic:"/sɪt/",ttsSound:"ih",hint:"i",viSound:"i rất ngắn, hơi ngả về ê",viWord:"xít",viCaution:"Đừng kéo dài, kẻo \"sit\" thành \"seat\".",mouthTip:"Môi thả lỏng, đọc thật ngắn.",voicing:null},
  {id:"mon-03",group:"monophthong",ipa:"/e/",word:"bed",phonetic:"/bed/",ttsSound:"eh",hint:"e",viSound:"e ngắn",viWord:"béd",viCaution:"Đừng há miệng quá to thành /æ/ (bed thành bad).",mouthTip:"Miệng mở vừa, lưỡi ở giữa, hơi cao.",voicing:null},
  {id:"mon-04",group:"monophthong",ipa:"/æ/",word:"cat",phonetic:"/kæt/",ttsSound:"aa",hint:"ae",viSound:"giữa e và a",viWord:"khét (há to)",viCaution:"Tiếng Việt không có, đừng đọc thành \"e\" hay \"a\" thuần.",mouthTip:"Há miệng to như \"a\", khóe miệng kéo sang hai bên như \"e\".",voicing:null},
  {id:"mon-05",group:"monophthong",ipa:"/ɑː/",word:"car",phonetic:"/kɑː/",ttsSound:"ah",hint:"aaaa",viSound:"a kéo dài",viWord:"ca",viCaution:"Giữ dài, há rộng.",mouthTip:"Há miệng rộng, lưỡi hạ thấp và lùi về sau.",voicing:null,usNote:"Giọng Mỹ có \"r\" cuối: /kɑːr/."},
  {id:"mon-06",group:"monophthong",ipa:"/ɒ/",word:"hot",phonetic:"/hɒt/",ttsSound:"ah",hint:"o",viSound:"o ngắn, há miệng",viWord:"hót",viCaution:"Đọc ngắn, đừng tròn môi thành \"ô\".",mouthTip:"Môi hơi tròn, há miệng, lưỡi thấp, đọc ngắn.",voicing:null,usNote:"Giọng Mỹ không có âm này, đọc thành /ɑː/: /hɑːt/."},
  {id:"mon-07",group:"monophthong",ipa:"/ɔː/",word:"saw",phonetic:"/sɔː/",ttsSound:"aw",hint:"oooo",viSound:"o kéo dài",viWord:"xo",viCaution:"Đừng tròn môi quá thành \"ô\".",mouthTip:"Môi tròn vừa, lưỡi thấp, kéo dài.",voicing:null},
  {id:"mon-08",group:"monophthong",ipa:"/ʊ/",word:"book",phonetic:"/bʊk/",ttsSound:"uh",hint:"u",viSound:"u ngắn",viWord:"búc",viCaution:"Đừng kéo dài thành /uː/ (full thành fool).",mouthTip:"Môi hơi tròn, thả lỏng, đọc ngắn.",voicing:null},
  {id:"mon-09",group:"monophthong",ipa:"/uː/",word:"food",phonetic:"/fuːd/",ttsSound:"oo",hint:"uuuu",viSound:"u kéo dài",viWord:"phud",viCaution:"Giữ hơi dài, chu môi.",mouthTip:"Chu tròn môi ra trước, lưỡi lùi và nâng cao.",voicing:null},
  {id:"mon-10",group:"monophthong",ipa:"/ʌ/",word:"cup",phonetic:"/kʌp/",ttsSound:"uh",hint:"â",viSound:"â ngắn",viWord:"cấp",viCaution:"Đừng đọc thành \"a\" to và dài.",mouthTip:"Miệng mở vừa, lưỡi ở giữa, đọc gọn.",voicing:null},
  {id:"mon-11",group:"monophthong",ipa:"/ɜː/",word:"bird",phonetic:"/bɜːd/",ttsSound:"er",hint:"ơơơơ",viSound:"ơ kéo dài",viWord:"bơđ",viCaution:"Giữ dài, môi không tròn.",mouthTip:"Môi thả lỏng, lưỡi ở giữa, kéo dài.",voicing:null,usNote:"Giọng Mỹ cong lưỡi có \"r\": /bɜːrd/."},
  {id:"mon-12",group:"monophthong",ipa:"/ə/",word:"about",phonetic:"/əˈbaʊt/",ttsSound:"uh",hint:"ơ",viSound:"ơ rất nhẹ",viWord:"ơ-BAO",viCaution:"Âm lướt không nhấn, đừng đọc rõ thành \"a\".",mouthTip:"Miệng thả lỏng hoàn toàn, đọc lướt thật nhanh.",voicing:null},

  {id:"dip-01",group:"diphthong",ipa:"/eɪ/",word:"day",phonetic:"/deɪ/",ttsSound:"ay",hint:"e→i",viSound:"ây",viWord:"đây",viCaution:"Đừng đọc thành \"e\" đơn (late thành lét).",mouthTip:"Bắt đầu từ \"e\" rồi trượt sang \"i\".",voicing:null},
  {id:"dip-02",group:"diphthong",ipa:"/aɪ/",word:"my",phonetic:"/maɪ/",ttsSound:"eye",hint:"a→i",viSound:"ai",viWord:"mai",viCaution:"Nhớ đọc âm cuối của từ, như \"nice\" đừng thành \"nai\".",mouthTip:"Bắt đầu từ \"a\" rồi trượt sang \"i\".",voicing:null},
  {id:"dip-03",group:"diphthong",ipa:"/ɔɪ/",word:"boy",phonetic:"/bɔɪ/",ttsSound:"oy",hint:"o→i",viSound:"oi",viWord:"boi",viCaution:"Trượt rõ sang \"i\" ở cuối.",mouthTip:"Bắt đầu từ \"o\" tròn môi rồi trượt sang \"i\".",voicing:null},
  {id:"dip-04",group:"diphthong",ipa:"/aʊ/",word:"now",phonetic:"/naʊ/",ttsSound:"ow",hint:"a→u",viSound:"ao",viWord:"nao",viCaution:"Đừng đọc thành \"ô\".",mouthTip:"Bắt đầu từ \"a\" rồi tròn môi dần sang \"u\".",voicing:null},
  {id:"dip-05",group:"diphthong",ipa:"/əʊ/",word:"go",phonetic:"/ɡəʊ/",ttsSound:"oh",hint:"ơ→u",viSound:"âu",viWord:"gâu",viCaution:"Đừng đọc thành \"ô\" đơn (no thành nô).",mouthTip:"Bắt đầu từ \"ơ\" rồi tròn môi trượt sang \"u\".",voicing:null,usNote:"Giọng Mỹ là /oʊ/: /ɡoʊ/, gần \"ô-u\"."},
  {id:"dip-06",group:"diphthong",ipa:"/ɪə/",word:"near",phonetic:"/nɪə/",ttsSound:"ear",hint:"i→ơ",viSound:"ia",viWord:"nia",viCaution:"Trượt nhẹ từ \"i\" sang \"ơ\".",mouthTip:"Bắt đầu từ \"i\" ngắn rồi trượt sang \"ơ\".",voicing:null,usNote:"Giọng Mỹ là /ɪr/: /nɪr/, cong lưỡi ở cuối."},
  {id:"dip-07",group:"diphthong",ipa:"/eə/",word:"hair",phonetic:"/heə/",ttsSound:"air",hint:"e→ơ",viSound:"e-ơ",viWord:"he-ơ",viCaution:"Trượt từ \"e\" sang \"ơ\", đừng dừng ở \"e\".",mouthTip:"Bắt đầu từ \"e\" rồi trượt sang \"ơ\".",voicing:null,usNote:"Giọng Mỹ là /er/: /her/, cong lưỡi ở cuối."},
  {id:"dip-08",group:"diphthong",ipa:"/ʊə/",word:"tour",phonetic:"/tʊə/",ttsSound:"oor",hint:"u→ơ",viSound:"ua",viWord:"tua",viCaution:"Trượt từ \"u\" sang \"ơ\".",mouthTip:"Bắt đầu từ \"u\" ngắn rồi trượt sang \"ơ\".",voicing:null,usNote:"Giọng Mỹ là /ʊr/: /tʊr/, cong lưỡi ở cuối."},

  {id:"con-01",group:"consonant",ipa:"/p/",word:"pen",phonetic:"/pen/",ttsSound:"puh",hint:"p!",viSound:"p bật hơi",viWord:"pen",viCaution:"Bật hơi mạnh, đừng bỏ \"p\" ở cuối từ.",mouthTip:"Mím môi rồi bật mạnh hơi ra.",voicing:"Vô thanh"},
  {id:"con-02",group:"consonant",ipa:"/b/",word:"bag",phonetic:"/bæɡ/",ttsSound:"buh",hint:"b",viSound:"b",viWord:"bec",viCaution:"Đừng đọc thành \"p\" ở cuối từ.",mouthTip:"Mím môi rồi bật ra, cổ họng rung.",voicing:"Hữu thanh"},
  {id:"con-03",group:"consonant",ipa:"/t/",word:"ten",phonetic:"/ten/",ttsSound:"tuh",hint:"t!",viSound:"t bật hơi (gần \"th\")",viWord:"then",viCaution:"Đừng bỏ \"t\" cuối từ, như \"night\" thành \"nai\".",mouthTip:"Đầu lưỡi chạm lợi sau răng trên, bật hơi.",voicing:"Vô thanh"},
  {id:"con-04",group:"consonant",ipa:"/d/",word:"dog",phonetic:"/dɒɡ/",ttsSound:"duh",hint:"d",viSound:"gần \"đ\"",viWord:"đoóc",viCaution:"Đừng bỏ \"d\" cuối từ, như \"good\" thành \"gu\".",mouthTip:"Đầu lưỡi chạm lợi rồi bật ra, cổ họng rung.",voicing:"Hữu thanh",usNote:"Giọng Mỹ đọc \"dog\" là /dɔːɡ/."},
  {id:"con-05",group:"consonant",ipa:"/k/",word:"key",phonetic:"/kiː/",ttsSound:"kuh",hint:"k!",viSound:"\"kh\" nhẹ, bật hơi",viWord:"khi",viCaution:"Đừng bỏ \"k\" cuối từ, như \"book\" thành \"bu\".",mouthTip:"Cuống lưỡi chạm vòm họng mềm, bật hơi.",voicing:"Vô thanh"},
  {id:"con-06",group:"consonant",ipa:"/ɡ/",word:"get",phonetic:"/ɡet/",ttsSound:"guh",hint:"g",viSound:"g",viWord:"ghét",viCaution:"Đừng bỏ \"g\" cuối từ, như \"big\" thành \"bi\".",mouthTip:"Cuống lưỡi chạm vòm họng mềm rồi bật ra, cổ họng rung.",voicing:"Hữu thanh"},
  {id:"con-07",group:"consonant",ipa:"/f/",word:"fish",phonetic:"/fɪʃ/",ttsSound:"fff",hint:"fff",viSound:"ph",viWord:"phish",viCaution:"Đừng bỏ \"f\" cuối từ, như \"life\" thành \"lai\".",mouthTip:"Răng trên chạm nhẹ môi dưới, thổi hơi.",voicing:"Vô thanh"},
  {id:"con-08",group:"consonant",ipa:"/v/",word:"very",phonetic:"/ˈveri/",ttsSound:"vvv",hint:"vvv",viSound:"v",viWord:"ve-ri",viCaution:"Đừng bỏ \"v\" cuối từ, như \"love\" thành \"lơ\".",mouthTip:"Răng trên chạm nhẹ môi dưới, cổ họng rung.",voicing:"Hữu thanh"},
  {id:"con-09",group:"consonant",ipa:"/θ/",word:"think",phonetic:"/θɪŋk/",ttsSound:"th",hint:"th~",viSound:"tiếng Việt không có",viWord:"think (lưỡi giữa răng)",viCaution:"Không phải \"th\" tiếng Việt hay \"t\" (think thành tink).",mouthTip:"Đầu lưỡi đặt giữa hai hàm răng, thổi hơi, cổ không rung.",voicing:"Vô thanh"},
  {id:"con-10",group:"consonant",ipa:"/ð/",word:"this",phonetic:"/ðɪs/",ttsSound:"the",hint:"dh~",viSound:"gần \"đ\" nhưng lưỡi ra giữa răng",viWord:"đis (lưỡi giữa răng)",viCaution:"Đừng đọc thành \"đ\" hay \"d\" (this thành đít).",mouthTip:"Đầu lưỡi đặt giữa hai hàm răng, cổ họng rung.",voicing:"Hữu thanh"},
  {id:"con-11",group:"consonant",ipa:"/s/",word:"see",phonetic:"/siː/",ttsSound:"sss",hint:"sss",viSound:"x",viWord:"xi",viCaution:"Đừng bỏ \"s\" cuối từ, như \"bus\" thành \"bớt\".",mouthTip:"Răng gần khép, đầu lưỡi gần lợi, thổi hơi xì.",voicing:"Vô thanh"},
  {id:"con-12",group:"consonant",ipa:"/z/",word:"zoo",phonetic:"/zuː/",ttsSound:"zzz",hint:"zzz",viSound:"\"d\" giọng Bắc",viWord:"du (giọng Bắc)",viCaution:"Đừng đọc thành \"s\" (is thành ít).",mouthTip:"Như /s/ nhưng cổ họng rung, như tiếng ong.",voicing:"Hữu thanh"},
  {id:"con-13",group:"consonant",ipa:"/ʃ/",word:"she",phonetic:"/ʃiː/",ttsSound:"shh",hint:"shh",viSound:"\"s\" uốn lưỡi, chu môi",viWord:"si (chu môi)",viCaution:"Đừng đọc thành \"s\" nhẹ (she thành si thường).",mouthTip:"Chu môi ra trước, lưỡi nâng gần vòm, thổi như \"suỵt\".",voicing:"Vô thanh"},
  {id:"con-14",group:"consonant",ipa:"/ʒ/",word:"vision",phonetic:"/ˈvɪʒn/",ttsSound:"zh",hint:"zhh",viSound:"gần \"gi\", chu môi",viWord:"vi-giần",viCaution:"Đừng đọc thành \"z\".",mouthTip:"Như /ʃ/ nhưng cổ họng rung, chu môi.",voicing:"Hữu thanh"},
  {id:"con-15",group:"consonant",ipa:"/h/",word:"hat",phonetic:"/hæt/",ttsSound:"huh",hint:"h",viSound:"h",viWord:"hét",viCaution:"Đừng đọc \"h\" ở từ có \"h\" câm như \"hour\".",mouthTip:"Há miệng, đẩy hơi nhẹ từ cổ họng.",voicing:"Vô thanh"},
  {id:"con-16",group:"consonant",ipa:"/tʃ/",word:"chair",phonetic:"/tʃeə/",ttsSound:"chuh",hint:"ch!",viSound:"\"ch\" chu môi, bật hơi",viWord:"che-ơ",viCaution:"Đừng bỏ âm này ở cuối từ, như \"lunch\" thành \"lân\".",mouthTip:"Đầu lưỡi chạm lợi, môi chu ra, bật hơi mạnh.",voicing:"Vô thanh",usNote:"Giọng Mỹ đọc \"chair\" là /tʃer/."},
  {id:"con-17",group:"consonant",ipa:"/dʒ/",word:"job",phonetic:"/dʒɒb/",ttsSound:"juh",hint:"j",viSound:"gần \"gi\", chu môi",viWord:"giốp",viCaution:"Đừng đọc thành \"d\" hay \"z\" (just thành dắt).",mouthTip:"Như /tʃ/ nhưng cổ họng rung, chu môi.",voicing:"Hữu thanh",usNote:"Giọng Mỹ đọc \"job\" là /dʒɑːb/."},
  {id:"con-18",group:"consonant",ipa:"/m/",word:"man",phonetic:"/mæn/",ttsSound:"mmm",hint:"mmm",viSound:"m",viWord:"men",viCaution:"Đừng nuốt \"m\" ở cuối từ.",mouthTip:"Mím môi, cho hơi ra đằng mũi.",voicing:"Hữu thanh"},
  {id:"con-19",group:"consonant",ipa:"/n/",word:"no",phonetic:"/nəʊ/",ttsSound:"nnn",hint:"nnn",viSound:"n",viWord:"nâu",viCaution:"Đừng lẫn \"n\" với \"l\" (night thành light).",mouthTip:"Đầu lưỡi chạm lợi sau răng trên, hơi ra mũi.",voicing:"Hữu thanh",usNote:"Giọng Mỹ đọc \"no\" là /noʊ/."},
  {id:"con-20",group:"consonant",ipa:"/ŋ/",word:"sing",phonetic:"/sɪŋ/",ttsSound:"ng",hint:"ng",viSound:"ng",viWord:"xinh",viCaution:"Đừng đọc thành \"n\" hay thêm \"g\" ở cuối.",mouthTip:"Cuống lưỡi chạm vòm họng mềm, hơi ra mũi.",voicing:"Hữu thanh"},
  {id:"con-21",group:"consonant",ipa:"/l/",word:"leg",phonetic:"/leɡ/",ttsSound:"lll",hint:"lll",viSound:"l",viWord:"léc",viCaution:"Ở cuối từ đừng bỏ \"l\", lưỡi vẫn chạm lợi.",mouthTip:"Đầu lưỡi chạm lợi, hơi đi ra hai bên lưỡi.",voicing:"Hữu thanh"},
  {id:"con-22",group:"consonant",ipa:"/r/",word:"red",phonetic:"/red/",ttsSound:"ruh",hint:"r~",viSound:"r cong lưỡi, không rung",viWord:"ret (cong lưỡi)",viCaution:"Đừng rung lưỡi như \"r\" tiếng Việt hay đọc thành \"z\".",mouthTip:"Cong đầu lưỡi về sau, không chạm vòm, môi hơi tròn.",voicing:"Hữu thanh"},
  {id:"con-23",group:"consonant",ipa:"/w/",word:"wet",phonetic:"/wet/",ttsSound:"wuh",hint:"w",viSound:"\"qu\" / \"oa\"",viWord:"oét",viCaution:"Đừng đọc thành \"v\" (wine thành vai).",mouthTip:"Chu tròn môi như \"u\" rồi mở ra nhanh.",voicing:"Hữu thanh"},
  {id:"con-24",group:"consonant",ipa:"/j/",word:"yes",phonetic:"/jes/",ttsSound:"yuh",hint:"y",viSound:"\"d\" giọng Nam",viWord:"dét (giọng Nam)",viCaution:"Đừng đọc thành \"z\" hay \"gi\" giọng Bắc.",mouthTip:"Lưỡi nâng gần vòm như \"i\" rồi lướt sang âm sau.",voicing:"Hữu thanh"}
];

/* Phát âm: en-US -> en-GB -> giọng en-* bất kỳ. Trả về false nếu máy không đọc được tiếng Anh. */
Object.defineProperty(IPA_44_ITEMS, "speak", {value: function (text, rate, onEnd) {
  const ss = window.speechSynthesis;
  if (!ss || !window.SpeechSynthesisUtterance) return false;
  const vs = ss.getVoices();
  const v = vs.find(x => /^en[-_]US$/i.test(x.lang)) || vs.find(x => /^en[-_]GB$/i.test(x.lang)) || vs.find(x => /^en/i.test(x.lang));
  if (vs.length && !v) return false;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = v ? v.lang.replace("_", "-") : "en-US"; if (v) u.voice = v; u.rate = rate || 0.9;
  let done = false; const fin = () => { if (!done) { done = true; onEnd && onEnd(); } };
  u.onend = fin; u.onerror = fin;
  setTimeout(fin, 1500 + text.length * 250 / u.rate); /* phòng máy không báo đọc xong */
  ss.speak(u);
  return true;
}});
