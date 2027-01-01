/* Chấm điểm, tìm lỗ hổng, lập lộ trình, đóng gói kết quả.
   Dùng chung cho trang học viên (index.html) và bàn tuyển sinh (giao-vien.html). */
window.CHAM = (() => {
  "use strict";
  const DE = window.DE;

  /* ---------- mô hình ----------
     Mỗi câu có độ khó b tính theo thang band. Người ở band t làm đúng với xác suất
         p = doan + (1 - doan) / (1 + e^(-DOC*(t - b)))
     Từ các câu đúng, sai ta suy ngược ra band có khả năng nhất. Nhờ vậy học viên làm đề mức A hay B
     vẫn so sánh được với nhau, và câu đoán mò ít làm lệch kết quả. */
  const DOC_LECH = 1.2;
  const DOAN = { gv: 0.2, mcq: 0.2, tf: 0.3, head: 0.14, fill: 0.02 };
  const LUOI = Array.from({ length: 131 }, (_, i) => 2 + i * 0.05);
  const TIEN_NGHIEM = { tb: 4.75, sd: 1.3 };
  const NGUONG_B = 5.1;      // từ mức này trở lên, sau phần ngữ pháp, chuyển sang đề mức B

  const xacSuat = (t, c) => {
    const doan = DOAN[c.k || "gv"];
    return doan + (1 - doan) / (1 + Math.exp(-DOC_LECH * (t - c.b)));
  };

  function uocLuong(ds, { tb, sd }) {
    const w = LUOI.map(t => {
      let lg = -((t - tb) ** 2) / (2 * sd * sd);
      for (const x of ds) { const p = xacSuat(t, x.cau); lg += Math.log(x.dung ? p : 1 - p); }
      return lg;
    });
    const max = Math.max(...w), e = w.map(v => Math.exp(v - max)), s = e.reduce((a, b) => a + b, 0);
    const m = e.reduce((a, v, i) => a + v * LUOI[i], 0) / s;
    return { tb: m, sd: Math.sqrt(e.reduce((a, v, i) => a + v * (LUOI[i] - m) ** 2, 0) / s) };
  }

  /* ---------- chấm từng câu ---------- */
  const BO_TU = new Set("the a an am pm number no mr floor day days kilo kilos kg student students bottle detail details year years of".split(" "));
  const chuan = s => String(s ?? "").toLowerCase().normalize("NFC")
    .replace(/[’']/g, "")
    .replace(/(\d)\s*(?:h|g|giờ|:|\.|,)\s*(?=\d)/g, "$1")
    .replace(/a\.\s?m\.?|p\.\s?m\.?/g, " ")
    .replace(/(\d)(am|pm)\b/g, "$1")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ")
    .filter(w => w && !BO_TU.has(w)).join("");

  function dungKhong(c, tra) {
    if (tra === undefined || tra === null || tra === "" || tra === -1) return false;
    if (c.k === "fill") { const t = chuan(tra); return !!t && c.a.some(a => chuan(a) === t); }
    if (c.k === "tf" || c.k === "head") return tra === c.a;
    return tra === 0;                        // trắc nghiệm: đáp án đúng luôn ở vị trí 0 trong dữ liệu
  }

  // Mọi câu học viên đã gặp, kèm kết quả.
  function cacCau(bai) {
    const ra = [];
    const them = (phan, ds, tra) => ds.forEach((cau, i) => {
      if (phan === "gv" && !(cau.id in tra)) return;       // dừng sớm: câu chưa gặp không tính
      const t = tra[cau.id];
      const trong = t === undefined || t === null || t === "" || t === -1;
      ra.push({ phan, so: i + 1, cau, tra: trong ? null : t, trong, dung: dungKhong(cau, t) });
    });
    them("gv", DE.nguPhap, bai.gv);
    if (bai.form) {
      const f = bai.nhom + bai.form;
      if (bai.l) them("l", DE.nghe[f].cau, bai.l);
      if (bai.r) them("r", DE.doc[f].cau, bai.r);
    }
    return ra;
  }

  /* ---------- phần thích ứng ---------- */
  const bandSauNguPhap = gv => uocLuong(cacCau({ gv }), TIEN_NGHIEM).tb;
  const chonDe = gv => (bandSauNguPhap(gv) >= NGUONG_B ? "B" : "A");
  // Đủ 8 câu mà 5 câu gần nhất sai từ 4 câu trở lên thì dừng, khỏi làm khó học viên.
  function nenDung(gv) {
    const ds = cacCau({ gv });
    return ds.length >= 8 && ds.slice(-5).filter(x => !x.dung).length >= 4;
  }

  /* ---------- nhãn band ---------- */
  const so = b => b.toFixed(1);
  const nua = b => Math.round(b * 2) / 2;
  function khoang(tb) {
    if (tb < 3.25) return { thap: 3, cao: 3.5, chu: "dưới 3.5" };
    if (tb >= 7.25) return { thap: 7, cao: 7.5, chu: "từ 7.0" };
    const thap = Math.floor(tb * 2 + 1e-9) / 2;
    return { thap, cao: thap + 0.5, chu: `${so(thap)} – ${so(thap + 0.5)}` };
  }

  /* ---------- phân tích ---------- */
  function phanTich(bai) {
    const ds = cacCau(bai);
    const tong = uocLuong(ds, TIEN_NGHIEM);
    const kn = {};
    for (const p of ["l", "r", "gv"]) {
      const d = ds.filter(x => x.phan === p);
      if (!d.length) continue;
      const u = uocLuong(d, { tb: tong.tb, sd: 0.7 });
      kn[p] = { tb: u.tb, band: Math.min(7.5, Math.max(3, nua(u.tb))), dung: d.filter(x => x.dung).length, tong: d.length };
    }
    const the = Object.entries(DE.kyNang).map(([id, k]) => {
      const d = ds.filter(x => x.cau.tag === id);
      if (!d.length) return null;
      const dung = d.filter(x => x.dung).length;
      const kyVong = d.reduce((a, x) => a + xacSuat(tong.tb, x.cau), 0);
      const saiVuaTam = d.filter(x => !x.dung && x.cau.b <= tong.tb + 0.75);
      return { id, ...k, dung, tong: d.length, lech: dung - kyVong, sai: d.filter(x => !x.dung), saiVuaTam };
    }).filter(Boolean);
    // Lỗ hổng: sai ở những câu vừa tầm trước, rồi mới tới câu quá tầm.
    const yeu = the.filter(t => t.sai.length)
      .sort((a, b) => (b.saiVuaTam.length > 0) - (a.saiVuaTam.length > 0) || a.lech - b.lech).slice(0, 3);
    const manh = the.filter(t => t.dung === t.tong || t.lech > 0.35)
      .filter(t => !yeu.includes(t)).sort((a, b) => b.lech - a.lech).slice(0, 2);
    const muc = DE.muc.find(m => tong.tb <= m.den);
    return { ds, tong, khoang: khoang(tong.tb), kn, the, yeu, manh, nhanXet: muc[bai.nhom] };
  }

  /* ---------- lộ trình ---------- */
  const NGAY = 864e5;
  const congTuan = (d, n) => new Date(d.getTime() + n * 7 * NGAY);
  function gioCanHoc(tu, den) {
    return DE.chang.reduce((s, c) => s + Math.max(0, Math.min(den, c.den) - Math.max(tu, c.tu)) * 2 * c.gio, 0);
  }
  // Học được `gio` giờ kể từ band `tu` thì tới band nào?
  function bandSau(tu, gio) {
    let b = tu;
    for (const c of DE.chang) {
      if (b >= c.den) continue;
      const can = (c.den - Math.max(b, c.tu)) * 2 * c.gio;
      if (gio < can) return b + gio / (2 * c.gio);
      gio -= can; b = c.den;
    }
    return b;
  }
  const cuoiThang = ym => { const [y, m] = ym.split("-").map(Number); return new Date(y, m, 0); };

  function loTrinh(bai, tb, homNay = new Date()) {
    const den = bai.mucTieu, tu = Math.max(3, tb), gioTuan = bai.gio;
    if (den <= tu + 0.1) return { dat: true };
    const gio = gioCanHoc(tu, den), tuan = Math.max(1, Math.ceil(gio / gioTuan));
    let moc = homNay;
    const qua = DE.chang.filter(c => c.den > tu && c.tu < den);
    if (qua.length > 1 && qua[0].den - tu < 0.25) qua.shift();      // chặng đầu quá ngắn thì gộp vào chặng sau
    const chang = qua.map((c, i) => {
      const a = i ? Math.max(tu, c.tu) : tu, b = Math.min(den, c.den);
      const g = gioCanHoc(a, b), t = Math.max(1, Math.round(g / gioTuan)), bd = moc;
      moc = congTuan(bd, t);
      return { ten: c.ten, moTa: c[bai.nhom], tu: a, den: b, gio: Math.max(10, Math.round(g / 10) * 10), tuan: t, bd, kt: moc };
    });
    const ra = { dat: false, gio: Math.round(gio / 10) * 10, tuan, xong: congTuan(homNay, tuan), chang };
    if (bai.han) {
      const conTuan = Math.max(0, (cuoiThang(bai.han) - homNay) / (7 * NGAY));
      ra.conTuan = Math.floor(conTuan);
      ra.kip = tuan <= conTuan;
      ra.gioCanMoiTuan = conTuan >= 1 ? Math.ceil(gio / conTuan) : Infinity;
      ra.bandDenHan = Math.floor(bandSau(tu, conTuan * gioTuan) * 2 + 0.2) / 2;
    }
    return ra;
  }

  /* ---------- lịch 7 ngày ---------- */
  const VIEC = {
    tu:   { ten: "Năm cụm từ mới", moTa: "Ghi theo cụm, mỗi cụm đặt một câu về chính bạn.", daily: "vocab", hs: "giờ ra chơi", ad: "giờ nghỉ trưa" },
    nghe: { ten: "Nghe chép chính tả", moTa: "Nghe ba lần: lấy ý, chép, sửa.", daily: "listen", hs: "trước khi ngủ", ad: "nghe lúc nấu ăn hay dọn nhà, chép lại sau" },
    doc:  { ten: "Đọc một bài", moTa: "Gạch chân câu chứng cứ cho từng đáp án.", daily: "read", hs: "sau bữa tối", ad: "buổi tối" },
    noi:  { ten: "Ghi âm một phút", moTa: "Nói, nghe lại, sửa một lỗi, rồi nói lại lần hai.", daily: "speak", hs: "sau giờ học", ad: "lúc ở một mình" },
    viet: { ten: "Viết một đoạn", moTa: "Một luận điểm, một lý do, một ví dụ thật.", daily: "write", hs: "buổi sáng cuối tuần", ad: "buổi sáng cuối tuần" },
    de:   { ten: "Một phần đề có bấm giờ", moTa: "Làm đúng giờ, rồi dành thời gian bằng vậy để tìm lý do từng câu sai.", hs: "buổi sáng", ad: "buổi sáng" },
    on:   { ten: "Ôn cả tuần", moTa: "Làm lại đúng những câu đã sai, đọc to các cụm từ mới.", hs: "buổi tối", ad: "buổi tối" },
    nghi: { ten: "Nghỉ", moTa: "Nghỉ thật. Đều đặn quan trọng hơn dồn ép.", hs: "", ad: "" },
  };
  const LICH = {
    3:  [[["tu", 10], ["y0", 15]], [["nghe", 15], ["noi", 10]], [["y1", 15], ["tu", 10]], [["nghi", 0]], [["y2", 15], ["nghe", 15]], [["doc", 25], ["viet", 30]], [["on", 20]]],
    5:  [[["tu", 15], ["y0", 25]], [["nghe", 20], ["noi", 15]], [["y1", 25], ["tu", 15]], [["nghe", 20], ["doc", 25]], [["y2", 25], ["noi", 15]], [["viet", 40], ["doc", 25]], [["on", 35]]],
    8:  [[["tu", 20], ["y0", 30], ["nghe", 20]], [["doc", 30], ["noi", 20], ["nghe", 20]], [["y1", 30], ["tu", 20], ["noi", 20]], [["doc", 30], ["nghe", 30]], [["y2", 30], ["viet", 30]], [["de", 60], ["noi", 20]], [["viet", 40], ["on", 30]]],
    12: [[["tu", 25], ["y0", 40], ["nghe", 30]], [["doc", 40], ["noi", 25], ["nghe", 30]], [["y1", 40], ["viet", 45], ["tu", 15]], [["nghe", 40], ["doc", 40], ["noi", 20]], [["y2", 40], ["viet", 45]], [["de", 120]], [["viet", 45], ["noi", 30], ["on", 50]]],
  };
  const THU = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"];
  function lich7Ngay(bai, pt, daily) {
    const yeu = pt.yeu.length ? pt.yeu : pt.the.slice(0, 3);
    return LICH[bai.gio].map((viec, i) => ({
      thu: THU[i], phut: viec.reduce((a, v) => a + v[1], 0),
      viec: viec.map(([k, phut]) => {
        if (k[0] === "y" && k.length === 2) {
          const t = yeu[+k[1] % yeu.length];
          return { phut, ten: "Vá lỗ hổng: " + t.ten, moTa: t.sua, luc: bai.nhom === "hs" ? "sau khi làm bài tập" : "buổi tối" };
        }
        const v = VIEC[k];
        return { phut, ten: v.ten, moTa: v.moTa, luc: v[bai.nhom], link: daily && v.daily ? `${daily}#/day/${i + 1}/${v.daily}` : "" };
      }),
    }));
  }

  /* ---------- mã kết quả: đóng gói để gửi qua Zalo, giáo viên dán vào là đọc được ---------- */
  const kiem = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 46656; return h.toString(36).padStart(3, "0"); };
  const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)));
  const rong = v => (v === undefined || v === "" || v === -1 ? null : v);

  function dongGoi(b) {
    const f = b.nhom + b.form;
    const goi = [b.ten, b.nhom, b.chiTiet || "", b.daThi || 0, b.mucTieu, b.han || "", b.gio, b.form,
      DE.nguPhap.map(c => (c.id in b.gv ? (b.gv[c.id] === -1 ? "-" : b.gv[c.id]) : ".")).join(""),
      DE.nghe[f].cau.map(c => rong(b.l[c.id])), DE.doc[f].cau.map(c => rong(b.r[c.id])),
      [b.giay.gv, b.giay.l, b.giay.r, b.giay.v || 0].map(x => Math.round(x || 0)), b.lanNghe || 0, b.luc];
    const p = b64(JSON.stringify(goi));
    return `KD1.${p}.${kiem(p)}`;
  }

  function moGoi(text) {
    const m = /KD1\.([A-Za-z0-9_-]+)\.([0-9a-z]{3})/.exec(String(text).replace(/[\u200b\u00ad]/g, ""));
    if (!m) return { loi: "Không thấy mã kết quả. Mã bắt đầu bằng KD1. và nằm ở cuối phần kết quả." };
    if (kiem(m[1]) !== m[2]) return { loi: "Mã bị thiếu hoặc bị sửa. Nhờ học viên chép lại tin nhắn kết quả." };
    try {
      const g = JSON.parse(unb64(m[1]));
      const [ten, nhom, chiTiet, daThi, mucTieu, han, gio, form, gv, l, r, giay, lanNghe, luc] = g;
      if (!["hs", "ad"].includes(nhom) || !["A", "B"].includes(form)) return { loi: "Mã này thuộc một phiên bản đề khác." };
      const hopLe = typeof ten === "string" && typeof chiTiet === "string" && [daThi, mucTieu, luc, lanNghe, ...giay].every(Number.isFinite) && mucTieu >= 4 && mucTieu <= 9
        && LICH[gio] && /^(\d{4}-\d{2})?$/.test(han) && typeof gv === "string" && Array.isArray(l) && Array.isArray(r)
        && [...l, ...r].every(v => v === null || Number.isInteger(v) || (typeof v === "string" && v.length <= 40));
      if (!hopLe) return { loi: "Mã này có dữ liệu lạ nên không mở được." };
      const bai = { ten: ten.slice(0, 40), nhom, chiTiet: chiTiet.slice(0, 40), daThi, mucTieu, han, gio, form, gv: {}, l: {}, r: {}, giay: { gv: giay[0], l: giay[1], r: giay[2], v: giay[3] }, lanNghe, luc };
      DE.nguPhap.forEach((c, i) => { if (/[-0-3]/.test(gv[i] || "")) bai.gv[c.id] = gv[i] === "-" ? -1 : +gv[i]; });
      DE.nghe[nhom + form].cau.forEach((c, i) => { bai.l[c.id] = l[i]; });
      DE.doc[nhom + form].cau.forEach((c, i) => { bai.r[c.id] = r[i]; });
      const v = /BÀI VIẾT[^\n]*\n([\s\S]*?)(?:\n?\s*(?:—|-)+ ?HẾT|$)/.exec(text);
      bai.viet = v ? v[1].trim() : "";
      return { bai };
    } catch (e) { return { loi: "Không đọc được mã này." }; }
  }

  const demTu = s => (String(s).match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length;

  function tinKetQua(b, pt) {
    const nhom = b.nhom === "hs" ? "Học sinh" + (b.chiTiet ? " " + b.chiTiet.toLowerCase() : "") : "Người đi làm" + (b.chiTiet ? ", " + b.chiTiet : "");
    const han = b.han ? `cần trước ${b.han.slice(5)}/${b.han.slice(0, 4)}` : "chưa gấp";
    const d = [
      "KẾT QUẢ TEST ĐẦU VÀO IELTS · " + window.KAIDEN.ten.toUpperCase(),
      `Tên: ${b.ten}`, `Nhóm: ${nhom}`,
      `Mục tiêu: ${so(b.mucTieu)}, ${han}, học ${b.gio} giờ/tuần`,
      `Ước lượng: ${pt.khoang.chu} (Nghe ${so(pt.kn.l.band)}, Đọc ${so(pt.kn.r.band)}, Ngữ pháp và từ vựng ${so(pt.kn.gv.band)})`,
      "", "Mã cho giáo viên (giữ nguyên dòng này):", dongGoi(b),
    ];
    if (b.viet && b.viet.trim()) d.push("", `BÀI VIẾT (${demTu(b.viet)} từ):`, b.viet.trim(), "— HẾT —");
    return d.join("\n");
  }

  return { xacSuat, uocLuong, cacCau, dungKhong, chuan, bandSauNguPhap, chonDe, nenDung, phanTich, khoang, loTrinh, gioCanHoc, bandSau, lich7Ngay, dongGoi, moGoi, tinKetQua, demTu, so, nua, TIEN_NGHIEM };
})();
