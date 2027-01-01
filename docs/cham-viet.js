/* Chấm bài viết: loại lỗi, tiêu chí, và bộ dò các lỗi người Việt hay mắc.
   Bộ dò chỉ gợi ý chỗ đáng xem. Giáo viên quyết định có ghi lỗi hay không. */
window.CHAM_VIET = (() => {
  "use strict";

  const LOAI = [
    { ma: "T", ten: "Thì", viec: "Viết lại các câu đã gạch, gạch chân động từ và ghi mốc thời gian bên cạnh." },
    { ma: "H", ten: "Hoà hợp chủ vị", viec: "Đọc lại bài, khoanh chủ ngữ từng câu rồi kiểm tra động từ có s hay không." },
    { ma: "S", ten: "Số ít, số nhiều", viec: "Khoanh mọi danh từ đếm được, mỗi từ tự hỏi: một hay nhiều?" },
    { ma: "M", ten: "Mạo từ", viec: "Với mỗi danh từ đếm được số ít, kiểm tra đã có a, an, the hoặc my, this chưa." },
    { ma: "G", ten: "Giới từ", viec: "Ghi các cụm động từ + giới từ bị sai thành năm câu mới về chính mình." },
    { ma: "D", ten: "Dùng từ", viec: "Chọn ba từ dùng chưa tự nhiên, tra cụm đi kèm rồi viết lại câu." },
    { ma: "L", ten: "Loại từ", viec: "Lập bảng bốn cột danh, động, tính, trạng cho những từ dùng sai dạng." },
    { ma: "C", ten: "Cấu trúc câu", viec: "Viết lại từng câu sai thành hai câu ngắn đúng, rồi nối lại thành một câu." },
    { ma: "N", ten: "Nối câu, dấu câu", viec: "Đọc to bài viết, nghỉ ở đâu thì kiểm tra dấu câu ở đó." },
    { ma: "V", ten: "Chính tả, viết hoa", viec: "Chép đúng mỗi từ sai một lần, rồi viết một câu có từ đó." },
  ];

  // Diễn đạt lại ngắn gọn để chấm nhanh, không thay bảng tiêu chí chính thức.
  const TIEU_CHI = [
    { k: "tr", ten: "Trả lời đề", muc: {
      3: "Phần lớn lạc đề hoặc quá ngắn, khó thấy ý kiến.", 4: "Có chạm vào đề nhưng ý mơ hồ, ít được giải thích.", 5: "Trả lời được đề, có ý chính nhưng phát triển còn mỏng.",
      6: "Trả lời đủ các phần, ý kiến rõ, vài ý còn thiếu lý do hoặc ví dụ.", 7: "Ý kiến rõ từ đầu tới cuối, ý được mở rộng và có ví dụ hợp lý.", 8: "Ý đầy đủ, có chọn lọc, lập luận thuyết phục." } },
    { k: "cc", ten: "Mạch lạc", muc: {
      3: "Các câu rời rạc, khó theo dõi.", 4: "Có sắp xếp nhưng nhảy ý, từ nối ít hoặc sai.", 5: "Có trình tự, từ nối còn máy móc, lặp từ nhiều.",
      6: "Mạch ý dễ theo, từ nối phần lớn đúng, đôi chỗ gượng.", 7: "Mỗi đoạn một ý rõ, chuyển ý tự nhiên.", 8: "Mạch văn trôi, người đọc không phải cố gắng." } },
    { k: "lr", ten: "Từ vựng", muc: {
      3: "Vốn từ rất ít, lỗi làm câu khó hiểu.", 4: "Từ cơ bản, lặp nhiều, hay sai dạng từ.", 5: "Đủ dùng cho chủ đề quen, còn sai chính tả hoặc dạng từ.",
      6: "Khá đa dạng, có thử từ ít gặp, còn sai kết hợp từ.", 7: "Linh hoạt, có cụm từ tự nhiên, ít lỗi.", 8: "Phong phú và chính xác, lỗi hiếm." } },
    { k: "gr", ten: "Ngữ pháp", muc: {
      3: "Hầu như chỉ đúng ở câu học thuộc.", 4: "Chủ yếu câu đơn, lỗi thường xuyên.", 5: "Câu đơn khá ổn, câu phức hay sai.",
      6: "Có cả câu đơn và câu phức, lỗi có nhưng vẫn hiểu.", 7: "Nhiều câu đúng hoàn toàn, câu phức đa dạng.", 8: "Phần lớn câu không lỗi." } },
  ];
  const NOI_MUC = { 3: "Trả lời vài từ, ngừng lâu, khó theo.", 4: "Câu ngắn, ngập ngừng nhiều, hay dừng để tìm từ.", 5: "Nói được chủ đề quen, còn ngắt quãng, lặp từ, câu đơn là chính.",
    6: "Nói dài được, đôi lúc ngập ngừng, có câu phức, nhìn chung dễ hiểu.", 7: "Nói dài không gắng sức, từ vựng linh hoạt, nhiều câu đúng.", 8: "Trôi chảy, chính xác, hiếm khi phải nghĩ tìm từ." };

  const KHEN = ["Trả lời đúng trọng tâm đề", "Có ví dụ thật của chính mình", "Mở bài rõ ý kiến", "Câu ngắn, dễ hiểu", "Dùng từ nối hợp lý", "Có cụm từ hay", "Thử viết câu phức", "Bố cục rõ từng ý"];

  /* ---------- bộ dò lỗi ---------- */
  const DEM_DUOC = "guest|student|person|problem|thing|country|company|job|friend|book|day|week|month|year|way|reason|subject|customer|colleague|exam|language|skill|benefit|disadvantage|advantage|place|activity|teacher|school|child|car|phone|idea|lesson|hour|minute|film|movie|game|website|city|mistake|question|word|sentence|opportunity|family|hotel|restaurant|tourist|visitor|worker|employee|member|parent";
  const NHIEU = w => w === "person" ? "people" : w === "child" ? "children" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : /(s|x|ch|sh)$/.test(w) ? w + "es" : w + "s";
  const NGOI3 = v => ({ have: "has", do: "does", go: "goes" }[v] || (/[^aeiou]y$/.test(v) ? v.slice(0, -1) + "ies" : /(s|x|ch|sh)$/.test(v) ? v + "es" : v + "s"));
  const DUOI_ED_GOC = /^(need|feed|succeed|proceed|exceed|speed|bleed|breed|seed|wed|shed|spread|embed)$/i;
  const DUOI_S_GOC = /^(miss|pass|discuss|focus|process|express|possess|guess|kiss|press|stress|dress|cross|access|assess|address|progress|impress|confess|witness|always|sometimes|perhaps|this|as|is|us|yes|plus)$/i;
  const DUOI_ING_GOC = /^(bring|sing|ring|swing|sting|cling|during|nothing|something|anything|everything)$/i;
  const PHU = "can|could|should|must|will|would|may|might";
  const SO_SANH = "better|easier|cheaper|faster|bigger|higher|lower|longer|stronger|happier|healthier|safer|older|younger|smaller|larger|harder|worse|closer|richer|busier";
  const GIU_HOA = (goc, moi) => (/^[A-Z]/.test(goc) ? moi[0].toUpperCase() + moi.slice(1) : moi);

  const truoc = (m, k = 0) => m.input.slice(0, m.indices[k][0]);
  // Câu hỏi đảo trợ động từ lên trước danh từ: "Should schools start later?" không phải lỗi.
  const daoNgu = m => { const sau = m.input.slice(m.index + m[0].length), k = sau.search(/[.?!\n]/); return k >= 0 && sau[k] === "?" && !/\b(?:i|you|he|she|it|we|they)\s+$/i.test(truoc(m)); };
  // it đứng sau động từ hay giới từ là tân ngữ ("I treated it like treasure"), chỉ xét it khi nó mở đầu mệnh đề.
  const MO_MENH_DE = /^(and|but|because|so|if|when|that|think|know|believe|hope|say|although|though|while|since|as|where|before|after|until|or|now|then|today|sometimes|usually|often|how|why|what) $/i;
  const TRO_DONG_TU = /^(does|did|do|t|can|could|should|would|will|may|might|must|let|make|makes|made|help|helps|helped|see|saw|watch|hear|heard) $/i;

  // [mã, mẫu, nhóm cần gạch (0 = cả cụm), cách sửa, lý do, điều kiện]
  const LUAT = [
    ["V", /\bi\b(?!\.e)/g, 0, () => "I", "I luôn viết hoa."],
    ["V", /(?:^|[.!?]\s+|\n)([a-z])/g, 1, m => m[1].toUpperCase(), "Đầu câu viết hoa.", m => !/(?:\b(?:a\.m|p\.m|e\.g|i\.e|etc|vs|mr|mrs|ms|dr)|\.\.)\.\s+$/i.test(truoc(m, 1))],
    ["V", /\b([a-z]+)\s+\1\b/gi, 0, m => m[1], "Lặp từ.", m => !/^(had|that)$/i.test(m[1])],
    ["N", /(?:^|[.?!\n]\s*|\b(?:and|but|think|that)\s+)(?:although|though|even though)\b[^.?!,\n]*,\s*(but)\b/gi, 1, () => "(bỏ but)", "Although đã có nghĩa “dù”, không dùng thêm but."],
    ["N", /(?:^|[.?!\n]\s*|\b(?:and|but|think|that)\s+)because\b[^.?!,\n]*,\s*(so)\b(?! (?:that|much|many|far)\b)/gi, 1, () => "(bỏ so)", "Because đã nêu lý do, không dùng thêm so."],
    ["N", /\b(?:despite|in spite of)\s+(?:i|we|they|he|she|it|there|(?:the |many |some |most )?(?:people|students))\s+(?:is|are|was|were|have|has|do|don['’]t|can|am)\b/gi, 0, () => "although + mệnh đề", "Despite đi với danh từ hoặc V-ing."],
    ["N", /\b(Nowadays|However|Therefore|Moreover|Furthermore|In addition|For example|For instance|Firstly|Secondly|Finally|In conclusion|On the other hand|As a result)\s+(?:the|we|they|I|it|he|she|you|people|many|some|students|there|this|these|a|my|our)\b/g, 1, m => m[1] + ",", "Sau cụm nối đầu câu cần dấu phẩy."],
    ["N", /\w(\s+)[,.!?;:](?=\s|$)/g, 0, m => m[0].replace(/\s+/, ""), "Không có khoảng trắng trước dấu câu."],
    ["G", /\b(discuss(?:es|ed|ing)?|mention(?:s|ed|ing)?|emphasi[sz]e[sd]?) about\b/gi, 0, m => m[1], "Động từ này không cần about."],
    ["G", /\b(listen(?:s|ed|ing)?) (?!a lot\b)(music|songs?|podcasts?|radio|news|audios?|stories|story|teachers?|english|conversations?|videos?|the|my|your|his|her|their|our|this|that|these|those|me|him|them|us|it|you|an?|some|many)\b/gi, 0, m => `${m[1]} to ${m[2]}`, "listen cần to."],
    ["G", /\b(go|goes|went|going) to (shopping|swimming|fishing|camping|jogging|home|abroad)\b/gi, 0, m => `${m[1]} ${m[2]}`, "Không dùng to ở cụm này."],
    ["G", /\b(interested) (on|about|with)\b/gi, 0, m => m[1] + " in", "interested in."],
    ["G", /\b(depend(?:s|ed|ing)?) (of|in|to)\b/gi, 0, m => m[1] + " on", "depend on."],
    ["G", /\b(good|bad) in (english|math|maths|speaking|listening|writing|reading|cooking|singing|sport|sports)\b/gi, 0, m => `${m[1]} at ${m[2]}`, "good at, bad at."],
    ["G", /\b(arrive[sd]?|arriving) to\b/gi, 0, m => m[1] + " at / in", "arrive at (nơi nhỏ), arrive in (thành phố, nước)."],
    ["G", /\b(responsible) (of|with|about)\b/gi, 0, m => m[1] + " for", "responsible for."],
    ["G", /\b(people|they|students|we|i|you|he|she|who) (lacks?|lacked) of\b/gi, 0, m => `${m[1]} ${m[2]}`, "Động từ lack không cần of."],
    ["C", new RegExp(`\\b(${PHU}) to\\b(?! (?:and|or)\\b)`, "gi"), 0, m => m[1], "Sau động từ khuyết thiếu là động từ nguyên mẫu, không có to."],
    ["C", new RegExp(`\\b(${PHU})(n?['’]t| not)? ([a-z]+(?:s|ed|ing))\\b`, "gi"), 0, m => `${m[1]}${m[2] || ""} + động từ nguyên mẫu`, "Sau động từ khuyết thiếu dùng động từ nguyên mẫu.", m => !DUOI_ED_GOC.test(m[3]) && !DUOI_S_GOC.test(m[3]) && !DUOI_ING_GOC.test(m[3]) && !daoNgu(m)],
    ["C", /\b(don['’]t|doesn['’]t|didn['’]t|do not|does not|did not) ([a-z]+(?:ed|s))\b/gi, 0, m => `${m[1]} + động từ nguyên mẫu`, "Sau don’t, doesn’t, didn’t dùng động từ nguyên mẫu.", m => !DUOI_ED_GOC.test(m[2]) && !DUOI_S_GOC.test(m[2])],
    ["C", /\b(I|we|they|you) (?:am|are) (agree|disagree|go|work|live|like|want|think|have|need|hope|study|learn)\b/gi, 0, m => `${m[1]} ${m[2]}`, "Thừa am / are trước động từ thường."],
    ["C", /\b(I|he|she|it|we|they|you|people) very (?!much\b|often\b)([a-z]+)/gi, 0, m => `${m[1]} ${/^i$/i.test(m[1]) ? "am" : /^(he|she|it)$/i.test(m[1]) ? "is" : "are"} very ${m[2]}`, "Thiếu to be trước tính từ. Nếu sau very là động từ thì dùng really.", m => !/^(like|love|want|enjoy|hate)$/i.test(m[2])],
    ["C", /\bthere (have|has)\b/gi, 0, () => "there is / there are", "“Có” ở nghĩa tồn tại là there is, there are."],
    ["C", /\b(enjoy|avoid|finish|suggest|practi[sc]e)(s|es|ed)? to ([a-z]+)/gi, 0, m => `${m[1]}${m[2] || ""} + V-ing`, "Các động từ này đi với V-ing."],
    ["C", /\b(likes?|loves?|enjoys?) (play|watch|listen|read|go|eat|cook|learn|swim|talk|sing|draw|meet|do)\b/gi, 0, m => `${m[1]} + V-ing`, "Sau like, love, enjoy dùng V-ing.", m => !/\b(?:feels?|felt|looks?|looked|sounds?|seems?|smells?|tastes?|something|anything|nothing|more|just|is|are|was|were|be|it|them) $/i.test(truoc(m))],
    ["C", /\bspen(?:d|ds|t|ding)\b[^.?!\n]{0,28}?\b(?:time|hours?|minutes?|days?|money)\b (to [a-z]+)/gi, 1, () => "V-ing", "spend time + V-ing."],
    ["D", /\balmost (people|students|children|teenagers|families|vietnamese)\b/gi, 0, m => "most " + m[1], "almost không đứng trước danh từ. Dùng most, hoặc almost all."],
    ["D", /\bmost of (people|students|children|teenagers|young people)\b/gi, 0, m => "most " + m[1], "most + danh từ. Chỉ dùng most of khi có the, my, them."],
    ["D", /\bviet ?nam (people|food|student|students|culture|women|men)\b/gi, 0, m => "Vietnamese " + m[1], "Tính từ là Vietnamese."],
    ["G", /\bimportant with\b/gi, 0, () => "important to / for", "important to, important for."],
    ["D", /\bvery (like|love|want|enjoy|hate)\b/gi, 0, m => "really " + m[1], "very không đứng trước động từ."],
    ["D", new RegExp(`\\bmore (${SO_SANH})\\b`, "gi"), 0, m => m[1], "So sánh hơn đã có đuôi -er hoặc dạng riêng, không thêm more."],
    ["D", /\b(in my opinion),?\s+i (?:think|believe|feel)(?: that)?\b/gi, 0, m => m[1] + ",", "In my opinion và I think trùng ý, chọn một."],
    ["D", /\b(make|makes|made|making) (my |the |his |her |their )?(homework|housework|exercise|exercises)\b/gi, 0, m => `${{ make: "do", makes: "does", made: "did", making: "doing" }[m[1].toLowerCase()]} ${m[2] || ""}${m[3]}`, "do homework, do exercise."],
    ["D", /\b(do|does|did|doing) (a |many |some )?(mistakes?)\b/gi, 0, m => `${{ do: "make", does: "makes", did: "made", doing: "making" }[m[1].toLowerCase()]} ${m[2] || ""}${m[3]}`, "make a mistake."],
    ["D", /\b(learn|learns|learned|study|increase) (?:more |a lot of |many |much )?(knowledge)\b/gi, 0, () => "gain knowledge", "knowledge đi với gain hoặc broaden."],
    ["H", /(number of |of )?\b(people|children|men|women) (is|was|has|does|likes|wants|thinks|needs|goes|says|uses|makes)\b/gi, 3, m => ({ is: "are", was: "were", has: "have", does: "do", goes: "go" }[m[3].toLowerCase()] || m[3].replace(/s$/, "")), "people, children là số nhiều.", m => !m[1]],
    ["H", /(\b[a-z]+ )?\b(he|she|it) (go|have|like|want|need|make|take|give|work|live|help|mean|cost|become|look|seem|feel|know|think|say|use|play|study|do)\b/gi, 3, m => NGOI3(m[3].toLowerCase()), "Chủ ngữ he, she, it: động từ thêm s hoặc es.", m => !TRO_DONG_TU.test(m[1] || "") && (!/^it$/i.test(m[2]) || !m[1] || MO_MENH_DE.test(m[1]))],
    ["H", /\b(he|she|it) (don['’]t|haven['’]t|do not|have not)\b/gi, 2, m => (/^do/i.test(m[2]) ? "doesn’t" : "hasn’t"), "Chủ ngữ he, she, it: doesn’t, hasn’t."],
    ["S", new RegExp(`\\bone of (?:the|my|our|his|her|their) (?:[a-z]+ ){0,3}?(${DEM_DUOC})\\b(?!['’-])`, "gi"), 1, m => NHIEU(m[1].toLowerCase()), "Sau one of the, danh từ ở số nhiều."],
    ["S", new RegExp(`\\b(?:many|several|these|those|various|two|three|four|five|six|seven|eight|nine|ten|a few|few) (?:[a-z]+ )?(${DEM_DUOC})\\b(?!['’-])`, "gi"), 1, m => NHIEU(m[1].toLowerCase()), "Sau từ chỉ số nhiều, danh từ thêm s.", m => !/\b(?:a|an|the|in|on|at|of|for|and|or|with|per) /i.test(m[0].slice(m[0].indexOf(" ")))],
    ["S", /\b(informations|advices|equipments|homeworks|knowledges|furnitures|luggages|softwares|traffics)\b/gi, 0, m => m[1].replace(/s$/i, ""), "Danh từ không đếm được, không thêm s."],
    ["S", /\bevery (days|weeks|months|years|students|people|times|countries)\b/gi, 0, m => "every " + { days: "day", weeks: "week", months: "month", years: "year", students: "student", people: "person", times: "time", countries: "country" }[m[1].toLowerCase()], "every đi với danh từ số ít."],
    ["S", /\b(watch(?:es|ed|ing)?) (film|movie)\b(?!s)/gi, 0, m => `${m[1]} ${m[2]}s`, "Nói chung thì dùng số nhiều: watch films."],
    ["M", /\b(a) ([aeio][a-z]+)\b/g, 0, m => "an " + m[2], "Trước nguyên âm dùng an.", m => !/^(one|once|eu|ewe)/.test(m[2])],
    ["M", /\b(an) ([bcdfgjklmnpqrstvwxyz][a-z]+)\b/g, 0, m => "a " + m[2], "Trước phụ âm dùng a."],
    ["M", /\b(a|an|the) (my|his|our|their|your)\b/gi, 0, m => m[2], "Đã có my, his, our thì bỏ mạo từ."],
    ["M", /\b(at|in|on) weekend\b/gi, 0, m => GIU_HOA(m[1], "at") + " the weekend", "at the weekend, hoặc at weekends."],
  ].map(([ma, re, nhom, sua, y, dk]) => ({ ma, re: new RegExp(re.source, [...new Set(re.flags + "gd")].join("")), nhom, sua, y, dk }));

  function doLoi(text) {
    const ra = [];
    for (const l of LUAT) {
      for (const m of text.matchAll(l.re)) {
        if (l.dk && !l.dk(m)) continue;
        const [a, b] = m.indices[l.nhom] || m.indices[0];
        if (ra.some(x => a < x.b && b > x.a)) continue;         // một chỗ chỉ gợi ý một lần
        ra.push({ a, b, ma: l.ma, sua: l.sua(m), y: l.y });
      }
    }
    return ra.sort((x, y) => x.a - y.a);
  }

  const TU_NOI = ["however", "therefore", "moreover", "furthermore", "in addition", "for example", "for instance", "because", "although", "while", "whereas", "so that", "as a result", "firstly", "secondly", "finally", "in conclusion", "on the other hand", "first of all", "also", "but", "so", "such as", "if", "when"];
  function soLieu(text) {
    const tu = (text.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) || []).map(w => w.toLowerCase());
    const cau = text.split(/[.!?]+(?:\s|$)|\n+/).map(s => s.trim()).filter(Boolean);
    const t = " " + text.toLowerCase().replace(/[^a-z]+/g, " ") + " ";
    return { tu: tu.length, cau: cau.length, tb: cau.length ? Math.round(tu.length / cau.length) : 0, khac: new Set(tu).size, noi: TU_NOI.filter(x => t.includes(` ${x} `)) };
  }

  // Trung bình bốn tiêu chí, làm tròn tới nửa band gần nhất (,25 lên ,5 và ,75 lên 1).
  const diemChung = d => { const v = TIEU_CHI.map(t => d[t.k]).filter(Boolean); return v.length === 4 ? Math.round(v.reduce((a, b) => a + b, 0) / 2) / 2 : null; };

  return { LOAI, TIEU_CHI, NOI_MUC, KHEN, doLoi, soLieu, diemChung };
})();
