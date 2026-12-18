/* Mục "Phát âm": 44 âm giọng Mỹ, theo thứ tự dạy, mỗi ngày 2 âm (ngày 1 = 2 âm đầu).
   Mỗi âm: s = ký hiệu IPA, ex = từ ví dụ, tip = cách đặt miệng/lưỡi, err = lỗi người Việt hay mắc,
   w = 3 từ thông dụng, mỗi từ kèm các âm trong từ (cách nhau bằng dấu cách, chỉ dùng để làm câu hỏi kiểm tra),
   st = câu ngắn lặp lại 3 từ đó. Sửa nội dung thì chỉ cần sửa file này. */
var PA_SOUNDS = [
  {s:"m", ex:"me", tip:"Mím hai môi lại, cho hơi ra đằng mũi. Giống âm \"m\" tiếng Việt.", err:"Hay đọc quá nhẹ hoặc nuốt mất ở cuối từ, như \"time\" thành \"tai\".",
   w:[["mom","m ɑː m"],["milk","m ɪ l k"],["time","t aɪ m"]], st:"Mom, it is time for milk."},
  {s:"ɑː", ex:"father", tip:"Há miệng to, lưỡi hạ thấp, đọc \"a\" dài. Giống \"a\" tiếng Việt nhưng kéo dài hơn.", err:"Hay đọc ngắn và gọn như \"a\" tiếng Việt, mất độ dài.",
   w:[["hot","h ɑː t"],["stop","s t ɑː p"],["job","dʒ ɑː b"]], st:"It is hot, so stop the job."},

  {s:"n", ex:"no", tip:"Đầu lưỡi chạm lợi ngay sau răng trên, hơi ra đằng mũi. Giống \"n\" tiếng Việt.", err:"Người miền Bắc đôi khi lẫn \"n\" với \"l\", như \"night\" thành \"light\".",
   w:[["nine","n aɪ n"],["phone","f oʊ n"],["name","n eɪ m"]], st:"Say your name on the phone at nine."},
  {s:"uː", ex:"food", tip:"Chu tròn môi ra trước, đọc \"u\" dài. Giống \"u\" tiếng Việt nhưng kéo dài hơn.", err:"Hay đọc ngắn nên lẫn với /ʊ/, như \"pool\" thành \"pull\".",
   w:[["you","j uː"],["two","t uː"],["school","s k uː l"]], st:"You have two days at school."},

  {s:"p", ex:"pen", tip:"Mím môi rồi bật mạnh hơi ra, để tay trước miệng thấy có gió. Giống \"p\" tiếng Việt nhưng bật hơi mạnh hơn.", err:"Hay bỏ \"p\" ở cuối từ, như \"stop\" thành \"sto\".",
   w:[["pay","p eɪ"],["happy","h æ p iː"],["cup","k ʌ p"]], st:"I am happy to pay for the cup."},
  {s:"b", ex:"bed", tip:"Mím môi rồi bật ra, cổ họng có rung. Giống \"b\" tiếng Việt.", err:"Hay bỏ hoặc đọc thành \"p\" ở cuối từ, như \"job\" thành \"jop\".",
   w:[["baby","b eɪ b iː"],["big","b ɪ ɡ"],["bus","b ʌ s"]], st:"The baby is on a big bus."},

  {s:"f", ex:"fish", tip:"Răng trên chạm nhẹ môi dưới, thổi hơi ra. Giống \"ph\" tiếng Việt.", err:"Hay bỏ \"f\" ở cuối từ, như \"life\" thành \"lai\".",
   w:[["coffee","k ɑː f iː"],["free","f r iː"],["family","f æ m ə l iː"]], st:"My family drinks free coffee."},
  {s:"h", ex:"house", tip:"Há miệng, đẩy hơi nhẹ từ cổ họng ra. Giống \"h\" tiếng Việt.", err:"Ít lỗi, nhưng đừng đọc \"h\" ở từ có \"h\" câm như \"hour\".",
   w:[["hello","h ə l oʊ"],["help","h e l p"],["home","h oʊ m"]], st:"Hello, can you help me go home?"},

  {s:"l", ex:"love", tip:"Đầu lưỡi chạm lợi sau răng trên, hơi đi ra hai bên lưỡi. Ở đầu từ giống \"l\" tiếng Việt.", err:"Hay bỏ \"l\" cuối từ, như \"tell\" thành \"te\"; cuối từ vẫn phải để lưỡi chạm lợi.",
   w:[["like","l aɪ k"],["look","l ʊ k"],["tell","t e l"]], st:"Look, I like what you tell me."},
  {s:"ŋ", ex:"sing", tip:"Cuống lưỡi nâng chạm vòm họng mềm, hơi ra đằng mũi. Giống \"ng\" trong \"sông\".", err:"Hay đọc thành \"n\" hoặc thêm \"g\", như \"morning\" thành \"mo-nin\".",
   w:[["song","s ɔː ŋ"],["long","l ɔː ŋ"],["morning","m ɔː r n ɪ ŋ"]], st:"I sing a long song every morning."},

  {s:"w", ex:"water", tip:"Chu tròn môi như đọc \"u\", rồi mở ra thật nhanh. Giống \"qu\" hoặc \"oa\" trong \"oan\".", err:"Hay đọc thành \"v\", như \"wine\" thành \"vai\".",
   w:[["want","w ɑː n t"],["we","w iː"],["work","w ɜːr k"]], st:"We want to work."},
  {s:"j", ex:"yes", tip:"Lưỡi nâng gần vòm miệng như đọc \"i\", rồi lướt sang âm sau. Giống \"d\" giọng miền Nam như \"dạ\".", err:"Hay đọc thành \"z\" hoặc \"gi\" giọng Bắc, như \"yes\" thành \"dét\".",
   w:[["year","j ɪr"],["yellow","j e l oʊ"],["young","j ʌ ŋ"]], st:"My young son likes yellow this year."},

  {s:"d", ex:"dog", tip:"Đầu lưỡi chạm lợi sau răng trên rồi bật ra, cổ họng có rung. Gần giống \"đ\" tiếng Việt.", err:"Hay bỏ \"d\" ở cuối từ, như \"good\" thành \"gu\".",
   w:[["day","d eɪ"],["good","ɡ ʊ d"],["need","n iː d"]], st:"I need a good day."},
  {s:"ɡ", ex:"go", tip:"Cuống lưỡi chạm vòm họng mềm rồi bật ra, cổ họng có rung. Gần giống \"g\" trong \"gà\".", err:"Hay bỏ \"g\" ở cuối từ, như \"big\" thành \"bi\".",
   w:[["get","ɡ e t"],["bag","b æ ɡ"],["give","ɡ ɪ v"]], st:"Can you get my bag and give it to me?"},

  {s:"e", ex:"bed", tip:"Miệng mở vừa, đọc \"e\" ngắn và gọn. Giống \"e\" trong \"em\".", err:"Hay lẫn với /æ/, như \"bed\" thành \"bad\".",
   w:[["yes","j e s"],["red","r e d"],["friend","f r e n d"]], st:"Yes, my friend likes red."},
  {s:"ʌ", ex:"cup", tip:"Miệng mở vừa, lưỡi để giữa, đọc nhanh và gọn. Giống \"â\" trong \"ân\".", err:"Hay đọc thành \"a\" to và dài, như \"cut\" thành \"cát\".",
   w:[["but","b ʌ t"],["much","m ʌ tʃ"],["money","m ʌ n iː"]], st:"I like it, but it is too much money."},

  {s:"ə", ex:"about", tip:"Âm rất nhẹ, miệng thả lỏng, đọc lướt nhanh. Giống \"ơ\" đọc thật nhẹ, không nhấn.", err:"Hay đọc rõ từng chữ, như \"banana\" thành \"ba-na-na\" thay vì \"bơ-NA-nơ\".",
   w:[["banana","b ə n æ n ə"],["sofa","s oʊ f ə"],["today","t ə d eɪ"]], st:"Today I eat a banana on the sofa."},
  {s:"ɔː", ex:"talk", tip:"Môi hơi tròn, há miệng, đọc \"o\" dài. Gần giống \"o\" trong \"bò\" nhưng dài hơn.", err:"Hay đọc quá ngắn hoặc tròn môi quá thành \"ô\".",
   w:[["talk","t ɔː k"],["walk","w ɔː k"],["dog","d ɔː ɡ"]], st:"I talk to my dog on a walk."},

  {s:"aɪ", ex:"my", tip:"Bắt đầu từ \"a\" rồi trượt sang \"i\". Giống \"ai\" tiếng Việt.", err:"Hay bỏ âm cuối của từ, như \"nice\" thành \"nai\".",
   w:[["nice","n aɪ s"],["right","r aɪ t"],["five","f aɪ v"]], st:"Nice, five is the right answer."},
  {s:"aʊ", ex:"now", tip:"Bắt đầu từ \"a\" rồi tròn môi trượt sang \"u\". Giống \"ao\" tiếng Việt.", err:"Hay bỏ âm cuối của từ, như \"house\" thành \"hao\".",
   w:[["house","h aʊ s"],["out","aʊ t"],["down","d aʊ n"]], st:"Come out of the house and sit down."},

  {s:"eɪ", ex:"day", tip:"Bắt đầu từ \"e\" rồi trượt sang \"i\". Giống \"ây\" trong \"đây\".", err:"Hay đọc thành \"e\" ngắn, như \"late\" thành \"lét\".",
   w:[["late","l eɪ t"],["wait","w eɪ t"],["table","t eɪ b ə l"]], st:"Sorry I am late, please wait at the table."},
  {s:"oʊ", ex:"go", tip:"Bắt đầu từ \"ô\" rồi tròn môi trượt sang \"u\". Giống \"ô\" nối với \"u\", như \"ôu\".", err:"Hay đọc thành \"ô\" đơn, như \"no\" thành \"nô\".",
   w:[["no","n oʊ"],["know","n oʊ"],["open","oʊ p ə n"]], st:"No, I don't know if it is open."},

  {s:"ɔɪ", ex:"boy", tip:"Bắt đầu từ \"o\" rồi trượt sang \"i\". Giống \"oi\" tiếng Việt.", err:"Hay bỏ âm cuối của từ, như \"noise\" thành \"noi\".",
   w:[["boy","b ɔɪ"],["toy","t ɔɪ"],["enjoy","ɪ n dʒ ɔɪ"]], st:"The boy will enjoy this toy."},
  {s:"ʊ", ex:"book", tip:"Môi hơi tròn, đọc \"u\" thật ngắn và thả lỏng. Giống \"u\" tiếng Việt nhưng ngắn và lỏng hơn.", err:"Hay đọc dài thành /uː/, như \"full\" thành \"fool\".",
   w:[["put","p ʊ t"],["full","f ʊ l"],["could","k ʊ d"]], st:"Could you put the full bag here?"},

  {s:"v", ex:"very", tip:"Răng trên chạm nhẹ môi dưới, cổ họng có rung. Giống \"v\" tiếng Việt.", err:"Hay bỏ \"v\" ở cuối từ, như \"love\" thành \"lơ\", \"five\" thành \"phai\".",
   w:[["love","l ʌ v"],["have","h æ v"],["seven","s e v ə n"]], st:"I have seven cats and I love them."},
  {s:"z", ex:"zoo", tip:"Giống /s/ nhưng cổ họng có rung, như tiếng ong \"zzz\". Gần giống \"d\" giọng Bắc như \"da\".", err:"Hay đọc thành \"s\" hoặc bỏ \"z\" cuối từ, như \"is\" thành \"ít\".",
   w:[["is","ɪ z"],["easy","iː z iː"],["busy","b ɪ z iː"]], st:"Is it easy when you are busy?"},

  {s:"r", ex:"red", tip:"Cong đầu lưỡi về sau, không chạm vòm miệng, môi hơi tròn. Không rung lưỡi như \"r\" tiếng Việt.", err:"Hay rung lưỡi hoặc đọc thành \"z\", \"gi\", như \"rice\" thành \"dai\".",
   w:[["rice","r aɪ s"],["room","r uː m"],["very","v e r iː"]], st:"We eat rice in a very big room."},
  {s:"ɑːr", ex:"star", tip:"Há miệng đọc \"a\" dài, rồi cong lưỡi về sau thành âm \"r\". Như \"a\" kéo dài thêm \"r\" tiếng Anh.", err:"Hay bỏ \"r\" cuối, như \"car\" thành \"ca\".",
   w:[["car","k ɑːr"],["far","f ɑːr"],["park","p ɑːr k"]], st:"Park the car, it is not far."},

  {s:"tʃ", ex:"chair", tip:"Đầu lưỡi chạm lợi, môi chu ra, bật hơi mạnh. Giống \"ch\" tiếng Việt nhưng chu môi và bật hơi hơn.", err:"Hay bỏ âm này ở cuối từ, như \"lunch\" thành \"lân\".",
   w:[["cheap","tʃ iː p"],["lunch","l ʌ n tʃ"],["watch","w ɑː tʃ"]], st:"Lunch is cheap, so we watch TV."},
  {s:"dʒ", ex:"job", tip:"Giống /tʃ/ nhưng cổ họng có rung, môi chu ra. Gần giống \"gi\" nhưng chu môi và bật mạnh hơn.", err:"Hay đọc thành \"d\" hoặc \"z\", như \"just\" thành \"dắt\".",
   w:[["just","dʒ ʌ s t"],["juice","dʒ uː s"],["orange","ɔː r ɪ n dʒ"]], st:"I just want orange juice."},

  {s:"ɜːr", ex:"bird", tip:"Lưỡi để giữa và cong về sau, đọc \"ơ\" dài có \"r\". Gần \"ơ\" tiếng Việt kéo dài và cong lưỡi.", err:"Hay đọc thành \"ơ\" không cong lưỡi, như \"girl\" thành \"gơn\".",
   w:[["first","f ɜːr s t"],["girl","ɡ ɜːr l"],["learn","l ɜːr n"]], st:"The girl is the first to learn."},
  {s:"er", ex:"hair", tip:"Bắt đầu từ \"e\" rồi cong lưỡi về sau thành \"r\". Như \"e\" tiếng Việt nối với \"r\" tiếng Anh.", err:"Hay bỏ \"r\" cuối, như \"chair\" thành \"che\".",
   w:[["where","w er"],["there","ð er"],["care","k er"]], st:"Where is it? It is there, so take care."},

  {s:"ɪr", ex:"ear", tip:"Bắt đầu từ \"i\" ngắn rồi cong lưỡi thành \"r\". Gần \"ia\" trong \"bia\" nhưng cuối cong lưỡi.", err:"Hay đọc thành \"ia\" không có \"r\", như \"here\" thành \"hia\".",
   w:[["here","h ɪr"],["near","n ɪr"],["beer","b ɪr"]], st:"Is there beer near here?"},
  {s:"ʊr", ex:"tour", tip:"Bắt đầu từ \"u\" ngắn rồi cong lưỡi thành \"r\". Gần \"ua\" trong \"mua\" nhưng cuối cong lưỡi.", err:"Hay đọc thành \"ua\" không có \"r\", như \"sure\" thành \"sua\".",
   w:[["sure","ʃ ʊr"],["poor","p ʊr"],["your","j ʊr"]], st:"I am sure your poor cat is fine."},

  {s:"ʃ", ex:"she", tip:"Chu môi ra trước, lưỡi nâng gần vòm miệng, thổi hơi như khi nói \"suỵt\". Gần \"s\" uốn lưỡi trong \"sữa\" nhưng chu môi.", err:"Hay đọc thành \"s\" nhẹ, như \"she\" thành \"si\".",
   w:[["shop","ʃ ɑː p"],["fish","f ɪ ʃ"],["wash","w ɑː ʃ"]], st:"Wash the fish from the shop."},
  {s:"ʒ", ex:"vision", tip:"Giống /ʃ/ nhưng cổ họng có rung, môi chu ra. Gần \"gi\" giọng Bắc nhưng chu môi.", err:"Hay đọc thành \"z\" hoặc \"gi\", như \"television\" thành \"te-le-vi-zần\".",
   w:[["usually","j uː ʒ uː ə l iː"],["television","t e l ə v ɪ ʒ ə n"],["garage","ɡ ə r ɑː ʒ"]], st:"I usually watch television in the garage."},

  {s:"iː", ex:"see", tip:"Kéo môi sang hai bên như cười, đọc \"i\" dài. Giống \"i\" tiếng Việt nhưng kéo dài hơn.", err:"Hay đọc ngắn nên lẫn với /ɪ/, như \"sheep\" thành \"ship\".",
   w:[["eat","iː t"],["tea","t iː"],["please","p l iː z"]], st:"Please eat and have some tea."},
  {s:"ɪ", ex:"sit", tip:"Môi thả lỏng, đọc \"i\" thật ngắn, hơi ngả về \"ê\". Ngắn hơn \"i\" tiếng Việt, nằm giữa \"i\" và \"ê\".", err:"Hay đọc dài thành /iː/, như \"live\" thành \"leave\", \"ship\" thành \"sheep\".",
   w:[["this","ð ɪ s"],["it","ɪ t"],["drink","d r ɪ ŋ k"]], st:"Drink this, it is good."},

  {s:"æ", ex:"cat", tip:"Há miệng to như đọc \"a\", khóe miệng kéo sang hai bên như đọc \"e\". Tiếng Việt không có âm này, nằm giữa \"e\" và \"a\".", err:"Hay đọc thành \"e\" hoặc \"a\", như \"bad\" thành \"bét\" hoặc \"bát\".",
   w:[["thanks","θ æ ŋ k s"],["black","b l æ k"],["apple","æ p ə l"]], st:"Thanks for the apple in the black bag."},
  {s:"s", ex:"yes", tip:"Răng gần khép, đầu lưỡi gần lợi, thổi hơi xì \"sss\". Giống \"x\" trong \"xe\". Ở cuối từ phải nghe rõ tiếng xì.", err:"Hay bỏ \"s\" cuối từ, như \"bus\" thành \"bớt\", \"cats\" thành \"cát\".",
   w:[["bus","b ʌ s"],["price","p r aɪ s"],["cats","k æ t s"]], st:"My cats are on the bus, what is the price?"},

  {s:"t", ex:"ten", tip:"Đầu lưỡi chạm lợi sau răng trên, bật hơi mạnh. Giống \"t\" tiếng Việt nhưng bật hơi hơn. Ở cuối từ phải chặn lưỡi rõ.", err:"Hay bỏ \"t\" cuối từ, như \"night\" thành \"nai\", \"eight\" thành \"ây\".",
   w:[["eight","eɪ t"],["night","n aɪ t"],["meet","m iː t"]], st:"Meet me at eight at night."},
  {s:"k", ex:"key", tip:"Cuống lưỡi chạm vòm họng mềm, bật hơi mạnh. Giống \"c\" tiếng Việt nhưng bật hơi hơn. Ở cuối từ phải chặn rõ.", err:"Hay bỏ \"k\" cuối từ, như \"book\" thành \"bu\", \"like\" thành \"lai\".",
   w:[["book","b ʊ k"],["make","m eɪ k"],["back","b æ k"]], st:"Make sure you bring the book back."},

  {s:"θ", ex:"think", tip:"Đặt đầu lưỡi giữa hai hàm răng, thổi hơi ra, cổ họng không rung. Tiếng Việt không có âm này, không phải \"th\" hay \"t\".", err:"Hay đọc thành \"t\" hoặc \"th\" tiếng Việt, như \"think\" thành \"tink\".",
   w:[["three","θ r iː"],["thank","θ æ ŋ k"],["birthday","b ɜːr θ d eɪ"]], st:"Thank you for three birthday cakes."},
  {s:"ð", ex:"the", tip:"Đặt đầu lưỡi giữa hai hàm răng như /θ/, nhưng cổ họng có rung. Tiếng Việt không có, gần \"đ\" nhưng lưỡi đưa ra giữa răng.", err:"Hay đọc thành \"d\" hoặc \"đ\", như \"this\" thành \"đít\".",
   w:[["mother","m ʌ ð ə r"],["they","ð eɪ"],["with","w ɪ ð"]], st:"They go with my mother."}
];
