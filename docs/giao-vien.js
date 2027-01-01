/* Bàn tuyển sinh: dán tin nhắn kết quả, xem hồ sơ, soạn tin, chấm bài viết, theo dõi.
   Mọi dữ liệu nằm trong trình duyệt của giáo viên, không gửi đi đâu. */
(() => {
  "use strict";
  const DE = window.DE, C = window.CHAM, K = window.KAIDEN, V = window.DUONG_CHAY, W = window.CHAM_VIET;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const man = $("#man"), hop = $("#hop");

  /* ---------- dữ liệu ---------- */
  const KHOA = "kaiden-ban-tuyen-sinh-v1";
  const TT = ["Mới", "Đã tư vấn", "Học thử", "Đăng ký", "Tạm dừng"];
  const chamMoi = (text = "") => ({ text, loi: [], diem: {}, khen: [], bo: [], them: "" });
  const goc = () => ({ ds: [], caiDat: { hs: "mình/bạn", ad: "mình/bạn", ph: "em", link: "" }, cham: chamMoi(), dang: {} });
  let D;
  try { const o = JSON.parse(localStorage.getItem(KHOA) || "{}"); D = { ...goc(), ...o, caiDat: { ...goc().caiDat, ...o.caiDat } }; } catch { D = goc(); }
  let luuHong = false;
  const luu = () => { try { localStorage.setItem(KHOA, JSON.stringify(D)); } catch { if (!luuHong) { luuHong = true; bao("Trình duyệt không cho lưu. Hãy xuất bản sao lưu trước khi đóng trang."); } } };
  const U = { v: "nguoi", chon: null, loc: "tatca", tim: "", mau: "ketqua", hoiNhom: "hs", dang: "" };

  /* ---------- tiện ích ---------- */
  const hai = n => String(n).padStart(2, "0");
  const ymd = d => `${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}`;
  const nay = () => ymd(new Date());
  const congNgay = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
  const dm = s => (s ? `${+s.slice(8)}/${+s.slice(5, 7)}` : "");
  const thangNam = d => `${d.getMonth() + 1}/${d.getFullYear()}`;
  const hanChu = h => `${+h.slice(5)}/${h.slice(0, 4)}`;
  const hoa = s => s.charAt(0).toUpperCase() + s.slice(1);
  const thuong = s => s.charAt(0).toLowerCase() + s.slice(1);
  const tim = id => D.ds.find(x => x.id === id);
  const linkTest = () => D.caiDat.link || K.trang || "[link bài test]";
  let hen = 0;
  function bao(t) { const o = $("#bao"); o.textContent = t; o.classList.add("hien"); clearTimeout(hen); hen = setTimeout(() => o.classList.remove("hien"), 4200); }
  async function chep(t, o) {
    try { await navigator.clipboard.writeText(t); return true; }
    catch { if (!o) { o = document.createElement("textarea"); o.value = t; o.className = "an-di"; o.style.cssText = "position:fixed;top:0;left:0"; document.body.append(o); setTimeout(() => o.remove(), 0); } o.focus({ preventScroll: true }); o.select(); try { return document.execCommand("copy"); } catch { return false; } }
  }
  const HO = new Set("nguyễn trần lê phạm hoàng huỳnh phan vũ võ đặng bùi đỗ hồ ngô dương lý đinh mai trịnh đoàn lương tạ tô hà cao lâm châu thái quách từ kiều la lưu".split(" "));
  function tenGoi(ten) {
    let t = ten.trim().split(/\s+/);
    if (t.length > 1 && HO.has(t[0].toLowerCase())) t = t.slice(1);
    t = t.filter((w, i) => i === t.length - 1 || !/^(thị|văn)$/i.test(w));
    return (t.length > 2 ? t.slice(-2) : t).join(" ");
  }
  const xung = x => { const [toi, ban] = (x?.xung || D.caiDat[x ? x.bai.nhom : U.hoiNhom] || "mình/bạn").split("/"); return { toi, ban, Toi: hoa(toi), Ban: hoa(ban), goi: x ? `${ban} ${x.goi}` : ban }; };
  const pt = x => C.phanTich(x.bai);
  const nhomChu = b => (b.nhom === "hs" ? "Học sinh" + (b.chiTiet ? " " + b.chiTiet.toLowerCase() : "") : b.chiTiet ? hoa(b.chiTiet) : "Người đi làm");
  const canNhan = x => x.hen && x.hen <= nay() && !["Đăng ký", "Tạm dừng"].includes(x.tt);
  const ghiNho = (x, viec) => { x.su = [{ ngay: nay(), viec }, ...(x.su || [])].slice(0, 30); };

  /* ---------- nhận tin nhắn ---------- */
  function nhan(text) {
    const manh = text.split(/(?=KẾT QUẢ TEST ĐẦU VÀO IELTS)/).filter(s => s.includes("KD1."));
    if (!manh.length) { const { loi } = C.moGoi(text); return bao(loi); }
    let moi = 0, cu = 0, loi = "", cuoi = null;
    for (const s of manh) {
      const r = C.moGoi(s);
      if (!r.bai) { loi = r.loi; continue; }
      const id = `${r.bai.luc}-${r.bai.ten}`, co = tim(id);
      if (co) { cu++; if (r.bai.viet && !co.bai.viet) { co.bai.viet = r.bai.viet; co.cham = null; } cuoi = co; continue; }
      cuoi = { id, bai: r.bai, goi: tenGoi(r.bai.ten), tt: "Mới", hen: nay(), ghiChu: "", nhan: nay(), cham: null, noi: 0, that: 0, su: [] };
      ghiNho(cuoi, "Nhận kết quả test"); D.ds.unshift(cuoi); moi++;
    }
    luu();
    if (cuoi) { U.chon = cuoi.id; U.loc = "tatca"; U.tim = ""; }
    ve();
    if (cuoi && innerWidth < 900) $("#ho-so")?.scrollIntoView();
    bao([moi && `Đã thêm ${moi} người học.`, cu && `${cu} kết quả đã có sẵn.`, loi].filter(Boolean).join(" "));
  }

  const MAU_HV = { ten: "Nguyễn Minh Anh", nhom: "ad", chiTiet: "lễ tân khách sạn", daThi: 5.5, mucTieu: 6.5, han: "", gio: 5, form: "A",
    gv: { g01: 0, g02: 0, g03: 1, g04: 0, g05: 0, g06: 2, g07: 0, g08: -1, g09: 0, g10: 1, g11: 0, g12: 0, g13: 2, g14: -1, g15: 0, g16: 1, g17: 3 },
    l: { l1: "9h30", l2: "doyle", l3: "5th", l4: "passport", l5: "month", l6: 0, l7: 2, l8: 0 },
    r: { r1: "T", r2: "F", r3: "F", r4: "F", r5: "NG", r6: 0, r7: 2, r8: 0 }, giay: { gv: 265, l: 301, r: 640, v: 590 }, lanNghe: 2, luc: 0,
    viet: "In my job I have to talk with many foreign guest every day. My English is not good so I feel nervous when they ask me about the city. Although I know many place to visit, but I don't know how to explain. I want to improve my speaking because I want to become a manager in two years. At weekend I usually watch film and listen music in English." };
  function napMau() {
    const d = new Date(); d.setMonth(d.getMonth() + 9);
    const bai = { ...structuredClone(MAU_HV), han: `${d.getFullYear()}-${hai(d.getMonth() + 1)}`, luc: Math.floor(Date.now() / 60000) };
    D.ds = D.ds.filter(x => !x.mau);
    D.ds.unshift({ id: "mau", mau: true, bai, goi: "Minh Anh", tt: "Mới", hen: nay(), ghiChu: "", nhan: nay(), cham: null, noi: 0, that: 0, su: [{ ngay: nay(), viec: "Nhận kết quả test" }] });
    U.chon = "mau"; luu(); ve();
  }

  /* ---------- gợi ý tư vấn ---------- */
  function coHieu(x, p) { // dấu hiệu khiến kết quả kém tin cậy
    const b = x.bai, ra = [], nGv = Object.keys(b.gv).length, trong = p.ds.filter(d => d.trong).length;
    if (b.giay.gv && b.giay.gv / nGv < 5) ra.push(`Phần ngữ pháp làm rất nhanh, trung bình ${Math.round(b.giay.gv / nGv)} giây một câu. Có thể đã chọn bừa.`);
    if (!b.lanNghe) ra.push("Chưa nghe bài nghe lần nào mà vẫn có câu trả lời. Điểm Nghe không đáng tin.");
    if (b.giay.r && b.giay.r < 120) ra.push("Làm phần đọc dưới 2 phút. Điểm Đọc có thể là đoán.");
    if (b.giay.r > 20 * 60) ra.push(`Phần đọc mất ${Math.round(b.giay.r / 60)} phút, gợi ý là 12. Cần luyện tốc độ.`);
    if (trong >= 8) ra.push(`Bỏ trống ${trong} câu. Hỏi xem là không biết hay không đủ thời gian.`);
    if (b.daThi && Math.abs(b.daThi - p.tong.tb) >= 0.9) ra.push(`Nói đã thi ${C.so(b.daThi)}${b.daThi >= 7 ? " trở lên" : ""}, bài này ra ${p.khoang.chu}. Hỏi thi năm nào và đã nghỉ tiếng Anh bao lâu.`);
    return ra;
  }
  function tuVan(x, p) {
    const b = x.bai, r = C.loTrinh(b, p.tong.tb), y = p.yeu[0], ra = [];
    const chang = DE.chang.find(c => p.tong.tb < c.den - 0.1) || DE.chang.at(-1);
    ra.push(["Xếp lớp", `Hợp chặng “${chang.ten}” (${C.so(chang.tu)} → ${C.so(chang.den)}).`]);
    if (r.dat) ra.push(["Mục tiêu", `Nghe, Đọc và ngữ pháp đã quanh mức ${C.so(b.mucTieu)}. Kiểm tra Nói, Viết trước khi hứa điều gì.`]);
    else {
      let t = `Cần khoảng ${r.gio} giờ học. Với ${b.gio} giờ một tuần thì tới ${C.so(b.mucTieu)} vào khoảng ${thangNam(r.xong)}.`;
      if (b.han) t += r.kip ? ` Kịp hạn ${hanChu(b.han)}.` : ` Trễ hạn ${hanChu(b.han)}. Nói thẳng và đưa hai lựa chọn: ${r.gioCanMoiTuan <= 25 ? `học ${r.gioCanMoiTuan} giờ một tuần` : "lùi hạn"}, hoặc nhắm ${C.so(Math.max(r.bandDenHan, C.nua(p.tong.tb)))} trước.`;
      ra.push(["Thời gian", t]);
    }
    if (y) ra.push(["Nói về", `${y.ten}. Mở câu sai của ${x.goi} ra chữa tại chỗ, hai phút là thấy khác.`]);
    const l = p.kn.l.tb - p.kn.r.tb;
    if (Math.abs(l) >= 0.6) ra.push(["Lệch kỹ năng", l > 0 ? "Nghe tốt hơn Đọc rõ rệt. Thường là đọc từng chữ hoặc thiếu từ học thuật." : "Đọc tốt hơn Nghe rõ rệt. Thường là biết mặt chữ nhưng chưa quen âm, nối âm."]);
    ra.push(["Nên hỏi", b.nhom === "hs" ? `Trường và ngành ${x.goi} nhắm tới, phương thức xét tuyển, ai cùng quyết định việc học.` : `Vì sao cần ${C.so(b.mucTieu)}, hạn có cứng không, khung giờ nào giữ được mỗi tuần.`]);
    return ra;
  }

  /* ---------- tin nhắn soạn sẵn ---------- */
  const dongLo = (t, x, X, i) => {
    const s = t.saiVuaTam[0] || t.sai[0], c = s.cau, chu = v => (c.k === "fill" ? v : c.k === "tf" ? { T: "True", F: "False", NG: "Not Given" }[v] : c.k === "head" ? Object.fromEntries(DE.doc[x.bai.nhom + x.bai.form].tieude)[v] : c.o[v]);
    const dung = c.k === "fill" ? c.a[0] : c.k === "tf" || c.k === "head" ? chu(c.a) : c.o[0];
    return `${i + 1}. ${t.ten}. Câu “${c.q.replace("___", "...")}” ${s.trong ? `${X.ban} bỏ trống` : `${X.ban} ${c.k === "fill" ? "điền" : "chọn"} “${chu(s.tra)}”`}, đúng là “${dung}”.`;
  };
  function cauLoTrinh(x, p, X) {
    const b = x.bai, r = C.loTrinh(b, p.tong.tb);
    if (r.dat) return `Nghe và Đọc của ${X.ban} đã quanh mức ${C.so(b.mucTieu)}. Việc tiếp theo là kiểm tra Nói và Viết.`;
    let t = `Để lên ${C.so(b.mucTieu)}, ${X.ban} cần khoảng ${r.gio} giờ học, tính cả giờ tự học. Với ${b.gio} giờ một tuần thì khoảng tháng ${thangNam(r.xong)}.`;
    if (b.han && !r.kip) t += ` Như vậy là trễ hơn hạn ${hanChu(b.han)}.${r.gioCanMoiTuan <= 25 ? ` Muốn kịp thì cần khoảng ${r.gioCanMoiTuan} giờ một tuần,` : ""} hoặc mình chọn mốc gần hơn trước.`.replace(".  hoặc", ". Hợp lý hơn là").replace(". hoặc", ". Hợp lý hơn là");
    return t;
  }
  const MIEN_PHI = K.hocThuMienPhi ? " miễn phí" : "", LUYEN = K.daily || "[link bài luyện]";
  const TIN = {
    moi: { ten: "Mời làm test", f: (x, p, X) => `Chào ${X.goi}, để biết ${X.ban} đang ở mức nào và nên học gì trước, ${X.ban} làm giúp ${X.toi} bài test này nhé. Khoảng 25 phút, làm trên điện thoại được, không cần tạo tài khoản:\n${linkTest()}\n\nLàm xong ${X.ban} bấm “Gửi kết quả cho giáo viên” rồi dán vào đây. ${X.Toi} xem và nhắn lại cho ${X.ban}.` },
    ketqua: { ten: "Trả kết quả", tt: "Đã tư vấn", hen: 2, f: (x, p, X) => [
      `Chào ${X.goi}, ${X.toi} đã xem bài test của ${X.ban}.`, "",
      `Band ước lượng: ${p.khoang.chu} (Nghe ${C.so(p.kn.l.band)}, Đọc ${C.so(p.kn.r.band)}, ngữ pháp và từ vựng ${C.so(p.kn.gv.band)}). Phần Nói và Viết ${X.toi} cần nghe và đọc thêm mới nói được.`, "",
      p.manh.length ? `${X.Ban} đang làm tốt: ${p.manh.map(t => thuong(t.ten)).join(", ")}.` : "",
      p.yeu.length ? `Chỗ nên vá trước:` : "", ...p.yeu.map((t, i) => dongLo(t, x, X, i)), "",
      p.yeu.length ? `Tuần này ${X.ban} chỉ cần làm một việc: ${thuong(p.yeu[0].sua)}` : "", "",
      cauLoTrinh(x, p, X), "",
      K.gopYNoi ? `Muốn ${X.toi} góp ý cả phần Nói thì ${X.ban} gửi ba tin nhắn thoại trả lời ba câu hỏi ở cuối trang kết quả nhé.` : ""].join("\n").replace(/\n{3,}/g, "\n\n").trim() },
    hocthu: { ten: "Mời học thử", hen: 2, f: (x, p, X) => `${hoa(X.goi)} ơi, ${X.toi} mời ${X.ban} học thử một buổi${MIEN_PHI}, học online khoảng 60 phút.\n\nBuổi đó ${x.bai.nhom === "hs" ? `${X.ban} sẽ luyện Speaking Part 1: từ câu trả lời một dòng thành câu trả lời 30 giây có lý do và ví dụ` : `${X.ban} sẽ luyện nói về công việc của mình trong một phút, dùng được cả khi thi Speaking lẫn khi họp`}.${p.yeu[0] ? ` ${X.Toi} cũng chữa luôn chỗ ${X.ban} đang vướng: ${thuong(p.yeu[0].ten)}.` : ""}\n\n${X.Ban} rảnh khung nào hơn: [thứ, giờ] hay [thứ, giờ]?` },
    nhac: { ten: "Nhắc nhẹ", hen: 4, f: (x, p, X) => `${hoa(X.goi)} ơi, ${X.toi} gửi ${X.ban} một bài luyện ngắn để làm trong tuần này:\n${LUYEN}\n\n${p.yeu[0] ? `Khi làm, ${X.ban} để ý giúp ${X.toi} phần ${thuong(p.yeu[0].ten)}. ` : ""}Vướng câu nào thì chụp lại gửi ${X.toi}. Khi nào muốn học thử thì nhắn ${X.toi} một tiếng nhé.` },
    phuhuynh: { ten: "Gửi phụ huynh", chi: "hs", hen: 2, f: (x, p, X) => { const t = D.caiDat.ph, T = hoa(t), r = C.loTrinh(x.bai, p.tong.tb); return [
      t === "em" ? "Em chào anh/chị ạ." : "Chào anh/chị.", `${T} là giáo viên tiếng Anh ở ${K.ten}. Bạn ${x.goi} vừa làm bài test đầu vào IELTS, ${t} gửi anh/chị kết quả để gia đình nắm.`, "",
      `Mức hiện tại: ước lượng ${p.khoang.chu}. Mục tiêu của bạn ${x.goi}: ${C.so(x.bai.mucTieu)}.`,
      p.manh.length ? `Điểm tốt: ${p.manh.map(m => thuong(m.ten)).join(", ")}.` : "", p.yeu.length ? `Cần bổ sung trước: ${p.yeu.map(m => thuong(m.ten)).join(", ")}.` : "",
      r.dat ? "" : `Thời gian: với ${x.bai.gio} giờ học một tuần, cả trên lớp và tự học, bạn ${x.goi} có thể tới mục tiêu vào khoảng tháng ${thangNam(r.xong)}${x.bai.han && !r.kip ? `, trễ hơn hạn ${hanChu(x.bai.han)} mà bạn ấy ghi` : ""}.`, "",
      `Bài test mới đo Nghe, Đọc và ngữ pháp, nên đây là con số tham khảo chứ không phải điểm thi.`, "",
      `${T} mời bạn ${x.goi} học thử một buổi${MIEN_PHI}, anh/chị có thể ngồi nghe cùng. Anh/chị xem giúp ${t} khung nào tiện${t === "em" ? " ạ" : ""}: [thứ, giờ] hoặc [thứ, giờ]?`].filter((s, i, a) => s || a[i - 1]).join("\n"); } },
    sauhoc: { ten: "Sau học thử", tt: "Học thử", hen: 2, f: (x, p, X) => `Cảm ơn ${X.goi} đã học thử hôm nay.\n\nĐiều ${X.ban} làm tốt: [ghi một điều cụ thể].\nĐiều nên sửa trước: [ghi một điều cụ thể].\n\nNếu ${X.ban} thấy hợp, lớp gần nhất bắt đầu [ngày], học [thứ, giờ], học phí [số tiền]. ${X.Ban} cứ cân nhắc, có gì chưa rõ thì hỏi ${X.toi}.` },
    giulai: { ten: "Giữ liên lạc", tt: "Tạm dừng", hen: 90, f: (x, p, X) => `Không sao ${X.ban} nhé, khi nào sẵn sàng thì nhắn ${X.toi}.\n\nTrong lúc đó ${X.ban} luyện miễn phí mỗi ngày ở đây:\n${LUYEN}\n\nKhoảng ba tháng nữa ${X.ban} làm lại bài test để xem lên được bao nhiêu so với mức ${p.khoang.chu} hôm nay:\n${linkTest()}` },
  };

  /* ---------- màn hình Người học ---------- */
  function locDs() {
    const q = U.tim.trim().toLowerCase();
    return D.ds.filter(x => (U.loc === "tatca" || (U.loc === "can" ? canNhan(x) : x.tt === U.loc)) && (!q || `${x.bai.ten} ${x.bai.chiTiet} ${x.ghiChu}`.toLowerCase().includes(q)));
  }
  function veNguoi() {
    const dem = l => (l === "tatca" ? D.ds.length : l === "can" ? D.ds.filter(canNhan).length : D.ds.filter(x => x.tt === l).length);
    const ds = locDs();
    const x = tim(U.chon);
    return `<section class="nhan-tin"><label for="dan">Dán tin nhắn kết quả từ Zalo</label><textarea id="dan" rows="2" placeholder="Dán vào đây, hồ sơ tự mở. Dán nhiều tin một lúc cũng được."></textarea></section>
      ${D.ds.length ? `<div class="luoi"><div class="cot-ds">
        <input type="text" id="tim" placeholder="Tìm tên, lớp, ghi chú" aria-label="Tìm người học" value="${esc(U.tim)}">
        <div class="loc">${[["tatca", "Tất cả"], ["can", "Cần nhắn hôm nay"], ...TT.map(t => [t, t])].map(([k, t]) => `<button data-lam="loc" data-k="${esc(k)}" aria-pressed="${U.loc === k}">${t} <b>${dem(k)}</b></button>`).join("")}</div>
        <div class="ds">${ds.map(veDong).join("") || '<p class="nhe tren-cam">Không có ai ở nhóm này.</p>'}</div>
      </div><div id="ho-so">${x ? veHoSo(x) : '<div class="khung"><p>Chọn một người học ở danh sách.</p></div>'}</div></div>`
      : `<section class="khung trong-rong"><h1>Chưa có ai trong danh sách</h1>
          <p>Người học làm test xong sẽ gửi bạn một tin nhắn trên Zalo. Chép cả tin đó, dán vào ô phía trên. Bạn sẽ thấy band ước lượng, lỗ hổng, điều nên nói khi tư vấn và tin nhắn trả lời đã soạn sẵn.</p>
          <div class="hang"><button class="nut" data-lam="nap-mau">Xem thử với một hồ sơ mẫu</button><a class="nut phu" href="index.html">Mở bài test</a></div></section>`}`;
  }
  const veDong = x => { const p = pt(x); return `<button class="dong-nguoi ${x.id === U.chon ? "dang-chon" : ""}" data-lam="chon" data-id="${esc(x.id)}">
      <b>${esc(x.bai.ten)}${x.mau ? ' <i class="mau">Mẫu</i>' : ""}</b><span>${esc(nhomChu(x.bai))}</span><strong>${p.khoang.chu} → ${C.so(x.bai.mucTieu)}</strong>
      <span class="tt tt-${TT.indexOf(x.tt)}">${x.tt}</span>${x.hen && !["Đăng ký"].includes(x.tt) ? `<span class="${canNhan(x) ? "toi-hen" : ""}">${canNhan(x) ? (x.hen === nay() ? "Nhắn hôm nay" : `Trễ từ ${dm(x.hen)}`) : `Nhắn ${dm(x.hen)}`}</span>` : ""}</button>`; };

  function veHoSo(x) {
    const p = pt(x), b = x.bai, c = x.cham, viet = c && W.diemChung(c.diem), co = coHieu(x, p);
    const bon = [["Nghe", p.kn.l.band], ["Đọc", p.kn.r.band], ["Viết", viet || 0], ["Nói", x.noi || 0]];
    const du = bon.every(k => k[1]), tong = du ? Math.round(bon.reduce((a, k) => a + k[1], 0) / 2) / 2 : null;
    return `<section class="khung ho-so-dau">
        <div class="hang giua"><h1>${esc(b.ten)}</h1><button class="chu-nut" data-lam="xoa-nguoi" data-id="${esc(x.id)}">Xoá hồ sơ</button></div>
        <p>${esc(nhomChu(b))}. Cần ${C.so(b.mucTieu)}${b.han ? ` trước tháng ${hanChu(b.han)}` : ", chưa gấp"}, học được ${b.gio} giờ một tuần. ${b.daThi ? `Đã thi ${C.so(b.daThi)}${b.daThi >= 7 ? "+" : ""}.` : "Chưa từng thi."}</p>
        <div class="bon"><div class="chinh"><small>Ước lượng từ bài test</small><b>${p.khoang.chu}</b></div>${bon.map(([t, v]) => `<div><small>${t}</small>${t === "Nói" ? `<select id="noi" aria-label="Band Nói"><option value="0">chưa nghe</option>${[3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8].map(v => `<option value="${v}" ${x.noi === v ? "selected" : ""}>${C.so(v)}</option>`).join("")}</select>` : v ? `<b>${C.so(v)}</b>` : "<span>chưa chấm</span>"}</div>`).join("")}${du ? `<div class="chinh"><small>Trung bình bốn kỹ năng</small><b>${C.so(tong)}</b></div>` : ""}</div>
        ${x.noi ? `<p class="nhe">Nói ${C.so(x.noi)}: ${esc(W.NOI_MUC[Math.floor(x.noi)])}</p>` : ""}
        <div class="theo-doi"><fieldset><legend>Tình trạng</legend><div class="vien-chon">${TT.map(t => `<label><input type="radio" name="tt" value="${t}" ${x.tt === t ? "checked" : ""}><span>${t}</span></label>`).join("")}</div></fieldset>
          <div><label class="nhan-o" for="hen">Nhắn lại ngày</label><input type="date" id="hen" value="${esc(x.hen || "")}"></div>
          <div><label class="nhan-o" for="goi">Gọi là</label><input type="text" id="goi" value="${esc(x.goi)}" maxlength="30"></div></div>
        <label class="nhan-o" for="ghi-chu">Ghi chú</label><textarea id="ghi-chu" rows="2" placeholder="Trường muốn vào, khung giờ rảnh, điều cần nhớ">${esc(x.ghiChu)}</textarea>
      </section>
      <div class="hai"><section class="khung"><h2>Tư vấn</h2><dl class="tu-van">${tuVan(x, p).map(([a, t]) => `<div><dt>${a}</dt><dd>${esc(t)}</dd></div>`).join("")}</dl>
          ${co.length ? `<div class="co-hieu"><b>Hỏi lại trước khi tin con số</b><ul>${co.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>` : '<p class="nhe">Thời gian làm bài bình thường, không có dấu hiệu chọn bừa.</p>'}
          ${V.ve({ ban: p.tong.tb, mucTieu: b.mucTieu > p.tong.tb + 0.1 ? b.mucTieu : null, mo: b.mucTieu > p.tong.tb + 0.1, chuBan: "Nay" })}</section>
        <section class="khung" id="khoi-tin">${veTin(x, p)}</section></div>
      ${b.viet || c?.text ? `<section class="khung"><h2>Bài viết</h2>${veCham(x.id)}</section>` : '<section class="khung"><h2>Bài viết</h2><p>Người học không gửi bài viết. Có bài thì dán vào mục Chấm bài viết ở trên.</p></section>'}
      <section class="khung"><details class="tung-cau"><summary>Từng câu trả lời (đúng ${p.ds.filter(d => d.dung).length}/${p.ds.length})</summary>${veTungCau(x, p)}</details>
        <details class="tung-cau"><summary>Nhật ký</summary><ul class="nhat-ky">${(x.su || []).map(s => `<li>${dm(s.ngay)}: ${esc(s.viec)}</li>`).join("")}</ul>
          <label class="nhan-o" for="that">Band thi thật sau này, nếu có</label><select id="that"><option value="0">chưa có</option>${Array.from({ length: 12 }, (_, i) => 3 + i / 2).map(v => `<option value="${v}" ${x.that === v ? "selected" : ""}>${C.so(v)}</option>`).join("")}</select><p class="nhe">Dùng để xem bài test này đo lệch bao nhiêu, ở mục Số liệu.</p></details></section>`;
  }
  function veTin(x, p) {
    if (TIN[U.mau].chi && TIN[U.mau].chi !== x.bai.nhom) U.mau = "ketqua";
    const t = TIN[U.mau].f(x, p, xung(x)), cap = D.caiDat[x.bai.nhom];
    return `<h2>Tin nhắn</h2><div class="loc">${Object.entries(TIN).filter(([, m]) => !m.chi || m.chi === x.bai.nhom).map(([k, m]) => `<button data-lam="mau-tin" data-k="${k}" aria-pressed="${U.mau === k}">${m.ten}</button>`).join("")}</div>
      <label class="nhan-o" for="tin">Sửa thoải mái trước khi chép</label><textarea id="tin" rows="15">${esc(t)}</textarea><p class="thieu" id="con-trong" ${/\[[^\]]+\]/.test(t) ? "" : "hidden"}>Còn chỗ trong ngoặc vuông cần điền.</p>
      <div class="hang giua"><button class="nut chinh" data-lam="chep-tin" data-id="${esc(x.id)}">Chép tin nhắn</button>
      <label class="xung">Xưng hô <select id="xung">${CAP.map(c => `<option ${c === (x.xung || cap) ? "selected" : ""}>${c}</option>`).join("")}</select></label></div>`;
  }
  const CAP = ["mình/bạn", "cô/em", "thầy/em", "em/anh", "em/chị", "anh/em", "chị/em", "tôi/bạn"];
  function veTungCau(x, p) {
    const chu = (d, v) => { const c = d.cau; if (v === null) return "bỏ trống"; return c.k === "fill" ? v : c.k === "tf" ? { T: "TRUE", F: "FALSE", NG: "NOT GIVEN" }[v] : c.k === "head" ? Object.fromEntries(DE.doc[x.bai.nhom + x.bai.form].tieude)[v] ?? v : c.o[v]; };
    const dung = d => (d.cau.k === "fill" ? d.cau.a[0] : d.cau.k === "tf" || d.cau.k === "head" ? chu(d, d.cau.a) : d.cau.o[0]);
    return [["gv", "Ngữ pháp và từ vựng"], ["l", "Nghe"], ["r", "Đọc"]].map(([k, t]) => `<h3>${t}</h3><div class="cuon-ngang"><table><thead><tr><th>Câu</th><th>Câu hỏi</th><th>Trả lời</th><th>Đáp án</th><th>Độ khó</th></tr></thead><tbody>${p.ds.filter(d => d.phan === k).map(d => `<tr class="${d.dung ? "" : "hong"}"><td>${d.so}</td><td lang="en">${esc(d.cau.q)}</td><td lang="en">${d.dung ? "✓ " : "✗ "}${esc(chu(d, d.tra))}</td><td lang="en">${d.dung ? "" : esc(dung(d))}</td><td>${C.so(d.cau.b)}</td></tr>`).join("")}</tbody></table></div>`).join("");
  }

  /* ---------- chấm bài viết ---------- */
  const layCham = id => { if (id === "roi") return D.cham; const x = tim(id); return (x.cham ||= chamMoi(x.bai.viet)); };
  const chamCua = o => o.closest("[data-cham]").dataset.cham;
  function veBai(c) {
    let h = "", i = 0;
    [...c.loi].sort((a, b) => a.a - b.a).forEach(l => { h += esc(c.text.slice(i, l.a)) + `<mark data-a="${l.a}" data-ma="${l.ma}" title="${esc(W.LOAI.find(t => t.ma === l.ma).ten)}${l.sua ? ": " + esc(l.sua) : ""}">${esc(c.text.slice(l.a, l.b))}</mark>`; i = l.b; });
    return h + esc(c.text.slice(i));
  }
  const goiY = c => W.doLoi(c.text).filter(g => !c.loi.some(l => g.a < l.b && g.b > l.a) && !c.bo.includes(g.a + "-" + g.b));
  function veCham(id) {
    const c = layCham(id), s = W.soLieu(c.text), g = goiY(c), tb = W.diemChung(c.diem);
    return `<div class="cham" data-cham="${esc(id)}"><div class="cot-bai">
        <p>Bôi đen chỗ sai rồi bấm loại lỗi, hoặc gõ phím chữ cái của loại đó.</p>
        <div class="loai">${W.LOAI.map(l => `<button data-lam="danh-loi" data-ma="${l.ma}"><b>${l.ma}</b>${l.ten}</button>`).join("")}</div>
        <div class="bai" lang="en">${veBai(c)}</div>
        <p class="nhe">${s.tu} từ, ${s.cau} câu, trung bình ${s.tb} từ một câu, ${s.khac} từ khác nhau. Từ nối đã dùng: ${s.noi.length ? esc(s.noi.join(", ")) : "chưa có"}.</p>
        ${g.length ? `<div class="goi-y"><div class="hang giua"><b>Máy thấy ${g.length} chỗ đáng xem</b><button class="chu-nut" data-lam="nhan-het">Nhận tất cả</button></div>${g.map(x => `<div class="gy"><p><mark data-ma="${x.ma}">${esc(c.text.slice(x.a, x.b).trim() || "␣")}</mark> → <b lang="en">${esc(x.sua)}</b><small>${esc(x.y)}</small></p><button class="nut nho" data-lam="nhan-gy" data-a="${x.a}">Ghi lỗi</button><button class="chu-nut" data-lam="bo-gy" data-k="${x.a}-${x.b}">Bỏ qua</button></div>`).join("")}</div>` : ""}
      </div><div class="cot-sua">
        <h3>Lỗi đã ghi (${c.loi.length})</h3>
        ${c.loi.length ? `<div class="ds-loi">${[...c.loi].sort((a, b) => a.a - b.a).map(l => `<div class="mot-loi"><b class="ma">${l.ma}</b><span lang="en">${esc(c.text.slice(l.a, l.b))}</span><input type="text" data-sua="${l.a}" value="${esc(l.sua)}" placeholder="sửa thành" aria-label="Sửa ${esc(c.text.slice(l.a, l.b))} thành" lang="en" autocomplete="off"><button class="chu-nut" data-lam="bo-loi" data-a="${l.a}" aria-label="Xoá lỗi này">✕</button></div>`).join("")}</div>` : '<p class="nhe">Chưa có lỗi nào được ghi.</p>'}
        <h3>Điểm ${tb ? `chung ${C.so(tb)}` : "bốn tiêu chí"}</h3>
        <div class="tieu-chi">${W.TIEU_CHI.map(t => `<div><b>${t.ten}</b><div class="thang-diem">${[3, 4, 5, 6, 7, 8].map(v => `<button data-lam="diem" data-k="${t.k}" data-v="${v}" aria-pressed="${c.diem[t.k] === v}" title="${esc(t.muc[v])}">${v}</button>`).join("")}</div><small>${c.diem[t.k] ? esc(t.muc[c.diem[t.k]]) : "Chọn một mức để xem mô tả."}</small></div>`).join("")}</div>
        <p class="nhe">Mô tả đã rút gọn để chấm nhanh. Bảng chính thức: <a href="https://ielts.org/cdn/ielts-downloadable-assets/ielts-guidance-and-support/ielts-guides/ielts-writing-band-descriptors.pdf" target="_blank" rel="noopener">ielts.org</a>.</p>
        <h3>Khen</h3><div class="loc">${W.KHEN.map((k, i) => `<button data-lam="khen" data-i="${i}" aria-pressed="${c.khen.includes(i)}">${k}</button>`).join("")}</div>
        <label class="nhan-o" for="them-${esc(id)}">Nhắn thêm</label><textarea id="them-${esc(id)}" data-them rows="2" placeholder="Một câu riêng cho người viết">${esc(c.them)}</textarea>
        <button class="nut chinh" data-lam="chep-cham">Chép lời nhận xét</button>
        <details class="tung-cau"><summary>Xem trước lời nhận xét</summary><pre class="xem-truoc">${esc(tinCham(id))}</pre></details>
      </div></div>`;
  }
  function tinCham(id) {
    const c = layCham(id), x = id === "roi" ? null : tim(id), X = x ? xung(x) : (() => { const [toi, ban] = D.caiDat.hs.split("/"); return { toi, ban, Toi: hoa(toi), Ban: hoa(ban), goi: ban }; })();
    const tb = W.diemChung(c.diem), ds = [...c.loi].sort((a, b) => a.a - b.a), dem = {};
    ds.forEach(l => { dem[l.ma] = (dem[l.ma] || 0) + 1; });
    const nhieu = Object.entries(dem).sort((a, b) => b[1] - a[1])[0], loai = nhieu && W.LOAI.find(l => l.ma === nhieu[0]);
    const cum = l => { // thêm vài từ xung quanh để người viết nhận ra chỗ sai
      const t = c.text, truoc = t.slice(Math.max(0, l.a - 28), l.a).replace(/\s+/g, " "), sau = t.slice(l.b, l.b + 20).replace(/\s+/g, " ");
      const d = l.a > 28 ? truoc.slice(truoc.indexOf(" ") + 1) : truoc, s = l.b + 20 < t.length && sau.includes(" ") ? sau.slice(0, sau.lastIndexOf(" ")) : sau;
      return `“${l.a > 28 ? "..." : ""}${d}[${t.slice(l.a, l.b).trim()}]${s}${l.b + 20 < t.length ? "..." : ""}”`;
    };
    return [x ? `${hoa(X.goi)} ơi, ${X.toi} chấm xong bài viết rồi.` : "Nhận xét bài viết", "",
      c.khen.length ? `Điểm tốt: ${c.khen.map(i => thuong(W.KHEN[i])).join(", ")}.` : "",
      tb ? `Band ước lượng cho bài này: ${C.so(tb)} (${W.TIEU_CHI.map(t => `${thuong(t.ten)} ${c.diem[t.k]}`).join(", ")}).` : "", "",
      ds.length ? "Chỗ cần sửa:" : "", ...ds.map((l, i) => `${i + 1}. ${cum(l)}${l.sua ? ` → ${l.sua}` : ""} (${W.LOAI.find(t => t.ma === l.ma).ten.toLowerCase()})`), "",
      loai ? `${nhieu[1] > 1 ? `Lỗi lặp lại nhiều nhất là ${thuong(loai.ten)} (${nhieu[1]} lần). ` : ""}Việc cho lần tới: ${thuong(loai.viec)}` : "",
      c.them.trim()].filter((s, i, a) => s || (i && a[i - 1])).join("\n").trim();
  }
  function veChamRoi() {
    return `<section class="khung"><h1>Chấm bài viết</h1><p>Dùng cho bất kỳ bài nào của học viên. Người đã có hồ sơ thì chấm ngay trong hồ sơ để lưu cùng kết quả.</p>
      <label class="nhan-o" for="bai-roi">Bài viết</label><textarea id="bai-roi" rows="6" lang="en" spellcheck="false" placeholder="Dán bài viết của học viên vào đây">${esc(D.cham.text)}</textarea>
      <div class="hang"><button class="nut" data-lam="cham-roi">${D.cham.loi.length ? "Chấm lại từ đầu" : "Bắt đầu chấm"}</button></div></section>${D.cham.text ? `<section class="khung">${veCham("roi")}</section>` : ""}`;
  }
  // nhớ đoạn vừa bôi đen trong bài viết, tính theo vị trí ký tự
  let chon = null;
  document.addEventListener("selectionchange", () => {
    const s = getSelection();
    if (!s.rangeCount || s.isCollapsed) return;
    const r = s.getRangeAt(0), o = (r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement)?.closest?.(".bai");
    if (!o) return;
    const truoc = document.createRange(); truoc.selectNodeContents(o); truoc.setEnd(r.startContainer, r.startOffset);
    let a = truoc.toString().length, b = a + r.toString().length; const t = o.textContent;
    while (a < b && /\s/.test(t[a])) a++;
    while (b > a && /\s/.test(t[b - 1])) b--;
    chon = b > a ? { id: chamCua(o), a, b } : null;
  });
  function danhLoi(id, ma) {
    if (!chon || chon.id !== id) return bao("Bôi đen chỗ sai trong bài trước đã.");
    const c = layCham(id), { a, b } = chon;
    c.loi = c.loi.filter(l => !(a < l.b && b > l.a)); c.loi.push({ a, b, ma, sua: "" });
    chon = null; getSelection().removeAllRanges(); luu(); veLaiCham(id);
    $(`[data-cham="${CSS.escape(id)}"] [data-sua="${a}"]`)?.focus({ preventScroll: true });
  }
  function veLaiCham(id) { const o = $(`[data-cham="${CSS.escape(id)}"]`), y = scrollY; if (o) { o.outerHTML = veCham(id); scrollTo(0, y); } }

  /* ---------- câu hỏi hay gặp ---------- */
  const NGUON = { vnn: ["VietNamNet, 29/12/2026", "https://vietnamnet.vn/loat-dai-hoc-quy-doi-diem-ielts-tu-5-0-trong-nam-2027-2589353.html"], tt: ["Tuổi Trẻ, 31/12/2026", "https://tuoitre.vn/tuyen-sinh-nam-2027-truong-dai-hoc-ngoai-thuong-quy-doi-ielts-80-sang-10-diem-tieng-anh-nang-diem-sat-100261230174413009.htm"], tvpl: ["Thư viện Pháp luật", "https://thuvienphapluat.vn/phap-luat/ho-tro-phap-luat/diem-cong-tuyen-sinh-dai-hoc-nam-2027-nam-2028-theo-thong-tu-952026tt-bgddt-duoc-quy-dinh-ra-sao-302092.html"], vne: ["VnExpress, 28/11/2026", "https://vnexpress.net/du-kien-them-chung-chi-duoc-mien-thi-tot-nghiep-tieng-anh-5149729.html"], cam: ["Cambridge", "https://support.cambridgeenglish.org/hc/en-gb/articles/202838506-Guided-learning-hours"], bc: ["British Council Việt Nam", "https://www.britishcouncil.vn/en/exam/ielts/exams-information"], osr: ["British Council", "https://takeielts.britishcouncil.org/take-ielts/prepare/one-skill-retake"], may: ["British Council Việt Nam", "https://www.britishcouncil.vn/en/about/press/all-ielts-tests-viet-nam-will-be-delivered-computer-after-29-march-2025"], ielts: ["ielts.org", "https://ielts.org/take-a-test/test-types/ielts-academic-test"] };
  const HOI = [
    { q: "Điểm cộng IELTS bị bỏ rồi, học còn ích gì?", n: "hs", ng: ["vnn", "tt", "tvpl"], f: X => `Điểm cộng đúng là giảm: năm 2027 tổng điểm cộng tối đa còn 0,5 trên thang 30, từ 2028 bỏ hẳn. Nhưng IELTS vẫn được quy đổi sang điểm môn Tiếng Anh khi xét tuyển, mỗi trường một bảng riêng. Cùng một tấm 6.5 cho năm 2027: Bách khoa Hà Nội và Học viện Ngân hàng tính 9,5 điểm, Kinh tế Quốc dân và Luật TP.HCM tính 9, Ngoại thương tính 8,75.\n\n${X.Ban} nhắm trường nào thì gửi ${X.toi}, ${X.toi} xem đề án của trường đó cùng ${X.ban}.` },
    { q: "Có IELTS thì được miễn thi tốt nghiệp môn Anh không?", n: "hs", ng: ["vne"], f: X => `Dự thảo quy chế thi tốt nghiệp 2027 vẫn cho miễn thi môn Ngoại ngữ nếu có IELTS từ 4.0. Đây mới là dự thảo, nên ${X.ban} đợi bản chính thức rồi hãy quyết định bỏ ôn môn Anh. Lưu ý thêm: được miễn thi không có nghĩa là được tính 10 điểm.` },
    { q: "Nên thi lúc nào cho kịp xét tuyển?", n: "hs", ng: [], f: X => `${X.Ban} lấy hạn nộp chứng chỉ của trường mình chọn rồi lùi lại ít nhất ba tháng. Khoảng đó đủ để nhận kết quả và thi lại một lần nếu cần. ${X.Ban} gửi ${X.toi} tên trường, ${X.toi} tính lịch ngược cho ${X.ban}.` },
    { q: "Học bao lâu thì lên được một band?", n: "", ng: ["cam"], f: X => `Tuỳ mức hiện tại. Cambridge gợi ý khoảng 200 giờ học có hướng dẫn cho mỗi bậc CEFR, nên một band thường là 160 đến 250 giờ, tính cả giờ tự học. Học 5 giờ một tuần thì mất khoảng 8 đến 12 tháng, 8 giờ một tuần thì 5 đến 7 tháng.\n\nBài test đầu vào sẽ tính con số riêng cho ${X.ban}: ${linkTest()}` },
    { q: "Mất gốc thì có học IELTS được không?", n: "", ng: [], f: X => `Được, nhưng ${X.ban} chưa cần đụng vào đề IELTS ngay. Hai, ba tháng đầu nên dành cho thì cơ bản, khoảng 1.000 từ thường gặp và nghe chậm mỗi ngày. Khi đọc được một đoạn ngắn mà không phải dịch từng chữ thì mới vào dạng đề.\n\n${X.Ban} làm thử bài này, những câu đầu rất dễ: ${linkTest()}` },
    { q: "Em bận quá, không có thời gian học.", n: "ad", ng: [], f: X => `${X.Toi} hiểu. Mình thử tính nhỏ lại: 5 giờ một tuần là mỗi ngày khoảng 40 phút. Nghe 20 phút lúc nấu ăn, năm cụm từ giờ nghỉ trưa, 25 phút vá một lỗ hổng buổi tối.\n\nTuần này ${X.ban} thử ba ngày thôi. Giữ được ba ngày thì mình mới tính tiếp chuyện học lớp.` },
    { q: "Học phí bao nhiêu?", n: "", ng: [], f: X => `Học phí lớp phù hợp với ${X.ban} là [số tiền] cho [số buổi], mỗi buổi [số phút], lớp tối đa [số người].\n\nTrước khi đóng, ${X.ban} học thử một buổi${MIEN_PHI} để xem có hợp cách dạy không. ${X.Ban} muốn học thử [thứ, giờ] hay [thứ, giờ]?` },
    { q: "Có cam kết đầu ra không?", n: "", ng: [], f: X => `${X.Toi} không hứa điểm, vì điểm thi còn tuỳ số giờ ${X.ban} tự học và đề hôm đó. ${X.Toi} hứa những việc ${X.toi} làm được: [chấm một bài viết mỗi tuần], [test lại sau mỗi 8 tuần], [báo sớm nếu tiến độ chậm hơn kế hoạch].\n\nSau 8 tuần nếu không thấy tiến bộ, mình ngồi lại đổi cách học.` },
    { q: "Học online có hiệu quả không?", n: "", ng: [], f: X => `Hiệu quả khi ${X.ban} được nói và được sửa, chứ không chỉ ngồi nghe. Trong lớp của ${X.toi}, mỗi buổi ai cũng nói, bài viết được sửa từng câu.\n\nCách chắc nhất là ${X.ban} học thử một buổi rồi tự đánh giá.` },
    { q: "Academic hay General Training?", n: "", ng: ["ielts"], f: X => `Đi học đại học, sau đại học hoặc xét tuyển đại học thì chọn Academic. Đi làm hoặc định cư thì thường là General Training. Hai bài giống nhau ở phần Nghe và Nói, khác ở Đọc và Viết.\n\n${X.Ban} hỏi lại nơi nhận chứng chỉ trước khi đăng ký nhé, vì họ mới là bên quyết định.` },
    { q: "Thi giấy hay thi máy?", n: "", ng: ["may"], f: X => `Từ sau ngày 29/3/2025, IELTS ở Việt Nam chỉ còn thi trên máy tính. Nội dung và cách chấm không đổi. ${X.Ban} nên tập gõ tiếng Anh và đọc trên màn hình từ sớm, nhất là phần Viết.` },
    { q: "Thiếu điểm một kỹ năng thì có phải thi lại hết không?", n: "", ng: ["bc", "osr"], f: X => `Không nhất thiết. IELTS có One Skill Retake: thi lại một kỹ năng trong vòng 60 ngày kể từ ngày thi, chỉ một lần cho mỗi bài thi gốc. Trước khi đăng ký, ${X.ban} hỏi nơi nhận chứng chỉ xem họ có chấp nhận kết quả này không, vì không phải nơi nào cũng nhận.` },
  ];
  function veHoi() {
    const ds = HOI.map((h, i) => [h, i]).filter(([h]) => !h.n || h.n === U.hoiNhom), X = xung(null);
    return `<section class="khung"><h1>Câu hỏi hay gặp</h1><p>Câu trả lời soạn sẵn, sửa trước khi chép. Thông tin tuyển sinh kiểm tra ngày 1/1/2027, hãy xem lại nguồn nếu đã lâu.</p>
      <div class="loc">${[["hs", "Học sinh hỏi"], ["ad", "Người đi làm hỏi"]].map(([k, t]) => `<button data-lam="hoi-nhom" data-k="${k}" aria-pressed="${U.hoiNhom === k}">${t}</button>`).join("")}</div></section>
      <div class="luoi-hoi">${ds.map(([h, i]) => { const t = h.f(X); return `<section class="khung"><h2>${esc(h.q)}</h2><textarea id="hoi-${i}" rows="${Math.min(12, Math.max(5, Math.ceil(t.length / 46) + 1))}" aria-label="Câu trả lời">${esc(t)}</textarea>
        <div class="hang giua"><button class="nut nho" data-lam="chep-hoi" data-i="${i}">Chép</button>${h.ng.length ? `<small>Nguồn: ${h.ng.map(n => `<a href="${NGUON[n][1]}" target="_blank" rel="noopener">${NGUON[n][0]}</a>`).join(", ")}</small>` : ""}</div></section>`; }).join("")}</div>`;
  }

  /* ---------- bài đăng ---------- */
  const BD = (window.BAI_DANG || []).filter(b => b.id !== "hoc-thu" || K.hocThuMienPhi);
  const dien = t => t.replaceAll("{link}", linkTest()).replaceAll("{zalo}", K.zalo.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3"));
  const NHOM_BD = { hs: ["Học sinh cấp 3", "la"], ad: ["Người đi làm", "ngoc"], "": ["Cả hai nhóm", "vang"] };
  const chuDang = id => (D.dang[id] ? `Đã đăng ngày ${dm(D.dang[id])}` : "Đánh dấu đã đăng");
  function veDang() {
    const loc = { "": () => true, hs: b => b.nhom === "hs", ad: b => b.nhom === "ad", chua: b => !D.dang[b.id] }, ds = BD.filter(loc[U.dang]);
    return `<section class="khung"><h1>Bài đăng</h1><p>${BD.length} bài có sẵn ảnh và lời, mỗi tuần ba bài là đủ hơn một tháng. Đăng ảnh cùng lời, rồi dán bình luận đầu tiên có link bài test.</p>
        ${linkTest()[0] === "[" ? '<p class="thieu">Bài test chưa có link công khai, nên chỗ link trong bình luận còn trống. Điền link ở mục Cài đặt trước khi đăng.</p>' : ""}
        <div class="loc">${[["", "Tất cả"], ["hs", "Học sinh"], ["ad", "Người đi làm"], ["chua", "Chưa đăng"]].map(([k, t]) => `<button data-lam="loc-dang" data-k="${k}" aria-pressed="${U.dang === k}">${t} <b>${BD.filter(loc[k]).length}</b></button>`).join("")}</div></section>
      <div class="luoi-dang">${ds.map(b => `<section class="khung mot-bai">
        <div><a href="bai-dang/${b.id}.png" target="_blank" rel="noopener"><img src="bai-dang/${b.id}.png" alt="Ảnh bài ${esc(b.ten)}" width="1080" height="1350" loading="lazy"></a>
          <a class="nut nho phu" href="bai-dang/${b.id}.png" download="${b.id}.png">Tải ảnh</a></div>
        <div><h2>${esc(b.ten)}</h2><p class="nhe"><span class="mau ${NHOM_BD[b.nhom][1]}">${NHOM_BD[b.nhom][0]}</span> ${esc(b.khi)}</p>
          <textarea id="bd-${b.id}" rows="11" aria-label="Lời đăng bài ${esc(b.ten)}">${esc(dien(b.loi))}</textarea>
          <div class="hang"><button class="nut nho" data-lam="chep-bd" data-id="${b.id}">Chép lời đăng</button><button class="nut nho phu" data-lam="chep-bl" data-id="${b.id}">Chép bình luận</button></div>
          <label class="da-dang"><input type="checkbox" data-dang="${b.id}" ${D.dang[b.id] ? "checked" : ""}><span>${chuDang(b.id)}</span></label>
          ${b.nguon ? `<small>Nguồn: ${b.nguon.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(", ")}</small>` : ""}</div></section>`).join("") || '<p class="nhe tren-cam">Bạn đã đăng hết các bài ở nhóm này.</p>'}</div>`;
  }

  /* ---------- số liệu ---------- */
  function veSo() {
    const ds = D.ds.filter(x => !x.mau);
    if (!ds.length) return '<section class="khung"><h1>Số liệu</h1><p>Chưa có kết quả thật nào. Hồ sơ mẫu không được tính vào đây.</p></section>';
    const P = ds.map(x => [x, pt(x)]), n = ds.length;
    const qua = i => ds.filter(x => TT.indexOf(x.tt) >= i && x.tt !== "Tạm dừng").length;
    const yeu = {}; P.forEach(([, p]) => p.yeu.forEach(t => { yeu[t.ten] = (yeu[t.ten] || 0) + 1; }));
    const thanh = (rows, max, don) => `<div class="bieu-do">${rows.map(([t, v]) => `<div title="${esc(t)}: ${v}${don}"><span>${esc(t)}</span><i style="--w:${max ? (v / max) * 100 : 0}%"></i><b>${v}</b></div>`).join("")}</div>`;
    const band = [["Dưới 4.0", p => p < 4], ["4.0 – 5.0", p => p >= 4 && p < 5], ["5.0 – 6.0", p => p >= 5 && p < 6], ["Từ 6.0", p => p >= 6]].map(([t, f]) => [t, P.filter(([, p]) => f(p.tong.tb)).length]);
    const thu = {}; // từng câu hỏi: tỉ lệ đúng thật so với mô hình dự đoán
    P.forEach(([x, p]) => p.ds.forEach(d => { const k = d.phan === "gv" ? d.cau.id : x.bai.nhom + x.bai.form + d.cau.id, o = (thu[k] ||= { q: d.cau.q, b: d.cau.b, n: 0, dung: 0, doan: 0 }); o.n++; o.dung += d.dung; o.doan += C.xacSuat(p.tong.tb, d.cau); }));
    const lech = Object.values(thu).filter(o => o.n >= 10).map(o => ({ ...o, l: (o.dung - o.doan) / o.n })).filter(o => Math.abs(o.l) >= 0.2).sort((a, b) => a.l - b.l);
    const that = P.filter(([x]) => x.that).map(([x, p]) => p.tong.tb - x.that);
    return `<section class="khung"><h1>Số liệu</h1><div class="so-to-hang">${[["Đã làm test", n], ["Đã tư vấn", qua(1)], ["Đã học thử", qua(2)], ["Đăng ký", qua(3)]].map(([t, v]) => `<div><b>${v}</b><span>${t}</span></div>`).join("")}</div>
        ${qua(3) ? `<p>Cứ ${Math.round(n / qua(3))} người làm test thì có 1 người đăng ký.</p>` : ""}</section>
      <div class="hai"><section class="khung"><h2>Lỗ hổng hay gặp nhất</h2><p class="nhe">Số người có lỗ hổng này trong ba mục ưu tiên. Mục đứng đầu là chủ đề tốt cho bài đăng tiếp theo.</p>${(r => thanh(r, r[0]?.[1], " người"))(Object.entries(yeu).sort((a, b) => b[1] - a[1]).slice(0, 8))}</section>
      <section class="khung"><h2>Mức đầu vào</h2><p class="nhe">Số người theo band ước lượng. Giúp quyết định mở lớp nào trước.</p>${thanh(band, Math.max(...band.map(b => b[1])), " người")}</section></div>
      <section class="khung"><h2>Bài test đo có chuẩn không?</h2>
        <p>${that.length ? `So với ${that.length} điểm thi thật bạn đã nhập, bài test đang cho ${Math.abs(that.reduce((a, b) => a + b, 0) / that.length) < 0.15 ? "kết quả khớp" : `${that.reduce((a, b) => a + b, 0) > 0 ? "cao" : "thấp"} hơn trung bình ${Math.abs(that.reduce((a, b) => a + b, 0) / that.length).toFixed(1).replace(".", ",")} band`}.` : "Khi học viên có điểm thi thật, nhập vào phần Nhật ký trong hồ sơ. Trang này sẽ cho biết bài test đang lệch bao nhiêu."}</p>
        ${lech.length ? `<div class="cuon-ngang"><table><thead><tr><th>Câu hỏi</th><th>Số lượt</th><th>Đúng thật</th><th>Dự đoán</th><th>Nhận xét</th></tr></thead><tbody>${lech.map(o => `<tr><td lang="en">${esc(o.q)}</td><td>${o.n}</td><td>${Math.round((o.dung / o.n) * 100)}%</td><td>${Math.round((o.doan / o.n) * 100)}%</td><td>${o.l < 0 ? "Khó hơn dự tính" : "Dễ hơn dự tính"}</td></tr>`).join("")}</tbody></table></div><p class="nhe">Sửa độ khó (số b) trong tools/noi_dung.py rồi chạy lại build_web.py.</p>` : '<p class="nhe">Câu nào có từ 10 lượt làm và lệch nhiều so với dự tính sẽ hiện ở đây.</p>'}</section>`;
  }

  /* ---------- cài đặt ---------- */
  function veCai() {
    const o = (id, t, ds, v) => `<div><label class="nhan-o" for="${id}">${t}</label><select id="${id}" data-cai="${id.slice(4)}">${ds.map(c => `<option ${c === v ? "selected" : ""}>${c}</option>`).join("")}</select></div>`;
    return `<section class="khung"><h1>Cài đặt</h1><div class="ba-o">${o("cai-hs", "Xưng hô với học sinh", CAP, D.caiDat.hs)}${o("cai-ad", "Xưng hô với người đi làm", CAP, D.caiDat.ad)}${o("cai-ph", "Xưng với phụ huynh", ["em", "tôi", "cô", "thầy"], D.caiDat.ph)}</div>
        <label class="nhan-o" for="cai-link">Link bài test để chèn vào tin nhắn</label><input type="text" id="cai-link" data-cai="link" value="${esc(D.caiDat.link)}" placeholder="${esc(K.trang || "https://...")}">
        <p class="nhe">Tên, số Zalo và các lời hứa trên trang test nằm trong tệp config.js.</p></section>
      <section class="khung"><h2>Sao lưu</h2><p>Danh sách chỉ nằm trong trình duyệt này. Xoá dữ liệu trình duyệt là mất, nên mỗi tuần xuất một bản.</p>
        <div class="hang"><button class="nut" data-lam="xuat">Xuất bản sao lưu</button><button class="nut phu" data-lam="xuat-csv">Xuất bảng cho Excel</button><label class="nut phu">Nạp bản sao lưu<input type="file" id="nap" accept=".json,application/json" class="an-di"></label></div></section>`;
  }
  function tai(ten, kieu, nd) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([nd], { type: kieu })); a.download = ten; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  function bangCsv() {
    const o = v => { let s = String(v ?? "").replace(/\r?\n/g, " "); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const dong = D.ds.filter(x => !x.mau).map(x => { const p = pt(x), b = x.bai; return [x.nhan, b.ten, b.nhom === "hs" ? "Học sinh" : "Người đi làm", b.chiTiet, p.khoang.chu, p.kn.l.band, p.kn.r.band, p.kn.gv.band, (x.cham && W.diemChung(x.cham.diem)) || "", x.noi || "", b.mucTieu, b.han, b.gio, p.yeu.map(t => t.ten).join("; "), x.tt, x.hen, x.ghiChu]; });
    return "\ufeff" + [["Ngày nhận", "Tên", "Nhóm", "Lớp hoặc nghề", "Band ước lượng", "Nghe", "Đọc", "Ngữ pháp", "Viết", "Nói", "Mục tiêu", "Hạn", "Giờ mỗi tuần", "Lỗ hổng", "Tình trạng", "Nhắn lại", "Ghi chú"], ...dong].map(r => r.map(o).join(",")).join("\r\n");
  }

  /* ---------- vẽ và bấm ---------- */
  function ve() {
    $$("#muc-luc button").forEach(b => b.setAttribute("aria-current", b.dataset.v === U.v ? "page" : "false"));
    if (innerWidth < 900) $("#muc-luc [aria-current=page]").scrollIntoView({ inline: "center", block: "nearest" });   // điện thoại: thanh mục cuộn ngang
    man.innerHTML = { nguoi: veNguoi, cham: veChamRoi, hoi: veHoi, dang: veDang, so: veSo, cai: veCai }[U.v]();
  }
  const veGiuCho = () => { const y = scrollY; ve(); scrollTo(0, y); };
  const moHop = h => { hop.innerHTML = `<div class="trong">${h}<button class="chu-nut" data-lam="dong-hop">Đóng</button></div>`; if (!hop.open) hop.showModal(); };
  const LAM = {
    "xem": t => { U.v = t.dataset.v; ve(); scrollTo(0, 0); },
    "chon": t => { U.chon = t.dataset.id; ve(); if (innerWidth < 900) $("#ho-so").scrollIntoView(); else scrollTo(0, 0); },
    "loc": t => { U.loc = t.dataset.k; veGiuCho(); },
    "nap-mau": napMau,
    "mau-tin": t => { U.mau = t.dataset.k; const x = tim(U.chon); $("#khoi-tin").innerHTML = veTin(x, pt(x)); },
    "chep-tin": async t => {
      const x = tim(t.dataset.id), m = TIN[U.mau], v = $("#tin").value;
      if (!(await chep(v, $("#tin")))) return bao("Trình duyệt không cho chép tự động. Bôi đen ô tin nhắn rồi chép tay.");
      ghiNho(x, `Chép tin “${m.ten}”`);
      if (m.tt && (TT.indexOf(m.tt) > TT.indexOf(x.tt) || x.tt === "Tạm dừng")) x.tt = m.tt;
      if (m.hen) x.hen = congNgay(m.hen);
      luu(); veGiuCho(); bao(`Đã chép. ${x.goi}: ${x.tt.toLowerCase()}, nhắn lại ngày ${dm(x.hen)}.`);
    },
    "xoa-nguoi": t => { const x = tim(t.dataset.id); moHop(`<h2>Xoá hồ sơ ${esc(x.bai.ten)}?</h2><p>Kết quả, ghi chú và bài đã chấm sẽ mất khỏi máy này.</p><button class="nut chinh" data-lam="xoa-that" data-id="${esc(x.id)}">Xoá hồ sơ</button>`); },
    "xoa-that": t => { D.ds = D.ds.filter(x => x.id !== t.dataset.id); U.chon = D.ds[0]?.id || null; luu(); hop.close(); ve(); },
    "dong-hop": () => hop.close(),
    "danh-loi": t => danhLoi(chamCua(t), t.dataset.ma),
    "nhan-gy": t => { const id = chamCua(t), c = layCham(id), g = goiY(c).find(g => g.a === +t.dataset.a); c.loi.push({ a: g.a, b: g.b, ma: g.ma, sua: g.sua }); luu(); veLaiCham(id); },
    "nhan-het": t => { const id = chamCua(t), c = layCham(id); goiY(c).forEach(g => c.loi.push({ a: g.a, b: g.b, ma: g.ma, sua: g.sua })); luu(); veLaiCham(id); },
    "bo-gy": t => { const id = chamCua(t); layCham(id).bo.push(t.dataset.k); luu(); veLaiCham(id); },
    "bo-loi": t => { const id = chamCua(t), c = layCham(id), l = c.loi.find(l => l.a === +t.dataset.a); c.loi = c.loi.filter(k => k !== l); c.bo.push(l.a + "-" + l.b); luu(); veLaiCham(id); },
    "diem": t => { const id = chamCua(t), c = layCham(id), v = +t.dataset.v; c.diem[t.dataset.k] = c.diem[t.dataset.k] === v ? 0 : v; luu(); if (id === "roi") veLaiCham(id); else veGiuCho(); },
    "khen": t => { const id = chamCua(t), c = layCham(id), i = +t.dataset.i; c.khen = c.khen.includes(i) ? c.khen.filter(k => k !== i) : [...c.khen, i]; luu(); veLaiCham(id); },
    "chep-cham": async t => { const id = chamCua(t); if (await chep(tinCham(id))) { if (id !== "roi") { ghiNho(tim(id), "Chép nhận xét bài viết"); luu(); } bao("Đã chép lời nhận xét."); } else bao("Trình duyệt không cho chép tự động. Mở phần xem trước rồi chép tay."); },
    "cham-roi": () => { const t = $("#bai-roi").value.trim(); if (!t) return bao("Dán bài viết vào ô trước đã."); D.cham = chamMoi(t); luu(); ve(); },
    "hoi-nhom": t => { U.hoiNhom = t.dataset.k; ve(); },
    "chep-hoi": async t => { const o = $("#hoi-" + t.dataset.i); bao((await chep(o.value, o)) ? (/\[[^\]]+\]/.test(o.value) ? "Đã chép. Nhớ điền chỗ trong ngoặc vuông." : "Đã chép câu trả lời.") : "Trình duyệt không cho chép tự động."); },
    "loc-dang": t => { U.dang = t.dataset.k; veGiuCho(); },
    "chep-bd": async t => { const o = $("#bd-" + t.dataset.id); bao((await chep(o.value, o)) ? "Đã chép lời đăng." : "Trình duyệt không cho chép tự động. Bôi đen ô lời đăng rồi chép tay."); },
    "chep-bl": async t => { const b = BD.find(b => b.id === t.dataset.id); bao((await chep(dien(b.bl || window.BINH_LUAN_CHUNG))) ? (linkTest()[0] === "[" ? "Đã chép. Nhớ thay [link bài test] bằng link thật." : "Đã chép bình luận đầu tiên.") : "Trình duyệt không cho chép tự động."); },
    "xuat": () => tai(`kaiden-tuyen-sinh-${nay()}.json`, "application/json", JSON.stringify(D, null, 1)),
    "xuat-csv": () => tai(`kaiden-tuyen-sinh-${nay()}.csv`, "text/csv;charset=utf-8", bangCsv()),
  };
  document.addEventListener("click", e => { const t = e.target.closest("[data-lam]"); if (t && LAM[t.dataset.lam]) LAM[t.dataset.lam](t); });
  document.addEventListener("mousedown", e => { if (e.target.closest('[data-lam="danh-loi"]')) e.preventDefault(); });   // giữ đoạn đang bôi đen
  document.addEventListener("paste", e => { if (e.target.id !== "dan") return; const t = e.clipboardData.getData("text"); if (t) { e.preventDefault(); nhan(t); } });
  document.addEventListener("input", e => {
    const o = e.target, x = tim(U.chon);
    if (o.id === "dan") { if (/KD1\.[\w-]+\.[0-9a-z]{3}/.test(o.value)) nhan(o.value); return; }
    if (o.id === "tim") { U.tim = o.value; $(".ds").innerHTML = locDs().map(veDong).join("") || '<p class="nhe tren-cam">Không thấy ai.</p>'; return; }
    if (o.id === "tin") { $("#con-trong").hidden = !/\[[^\]]+\]/.test(o.value); return; }
    if (o.id === "ghi-chu") { x.ghiChu = o.value; luu(); return; }
    if (o.dataset.sua) { const c = layCham(chamCua(o)); c.loi.find(l => l.a === +o.dataset.sua).sua = o.value; luu(); return; }
    if ("them" in o.dataset) { layCham(chamCua(o)).them = o.value; luu(); return; }
    if (o.dataset.cai === "link") { D.caiDat.link = o.value.trim(); luu(); }
  });
  document.addEventListener("toggle", e => { const p = e.target.querySelector?.(".xem-truoc"); if (p && e.target.open) p.textContent = tinCham(chamCua(p)); }, true);
  document.addEventListener("change", e => {
    const o = e.target, x = tim(U.chon);
    if (o.name === "tt") { x.tt = o.value; ghiNho(x, `Chuyển sang “${o.value}”`); luu(); veGiuCho(); }
    else if (o.id === "hen") { x.hen = o.value; luu(); veGiuCho(); }
    else if (o.id === "goi") { x.goi = o.value.trim() || tenGoi(x.bai.ten); luu(); veGiuCho(); }
    else if (o.id === "noi") { x.noi = +o.value; luu(); veGiuCho(); }
    else if (o.id === "that") { x.that = +o.value; luu(); }
    else if (o.id === "xung") { x.xung = o.value; luu(); $("#khoi-tin").innerHTML = veTin(x, pt(x)); }
    else if (o.dataset.dang) { if (o.checked) D.dang[o.dataset.dang] = nay(); else delete D.dang[o.dataset.dang]; luu(); o.nextElementSibling.textContent = chuDang(o.dataset.dang); }
    else if (o.dataset.cai && o.dataset.cai !== "link") { D.caiDat[o.dataset.cai] = o.value; luu(); }
    else if (o.id === "nap" && o.files[0]) o.files[0].text().then(t => {
      let d; try { d = JSON.parse(t); } catch { return bao("Tệp này không đọc được."); }
      if (!Array.isArray(d.ds)) return bao("Tệp này không phải bản sao lưu của bàn tuyển sinh.");
      const co = new Set(D.ds.map(x => x.id)), them = d.ds.filter(x => x?.bai?.ten && !co.has(x.id));
      D.ds = [...them, ...D.ds]; D.caiDat = { ...D.caiDat, ...d.caiDat }; D.dang = { ...d.dang, ...D.dang }; luu(); ve(); bao(`Đã nạp ${them.length} hồ sơ mới từ bản sao lưu.`);
    });
  });
  document.addEventListener("keydown", e => { // gõ phím chữ cái khi đang bôi đen trong bài
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || !chon || getSelection().isCollapsed) return;
    const l = W.LOAI.find(l => l.ma === e.key.toUpperCase());
    if (l) { e.preventDefault(); danhLoi(chon.id, l.ma); }
  });
  hop.addEventListener("click", e => { if (e.target === hop) hop.close(); });

  if (D.ds.length) U.chon = (D.ds.find(canNhan) || D.ds[0]).id;
  ve();
})();
