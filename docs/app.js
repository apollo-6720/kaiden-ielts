/* Trang test đầu vào cho học viên. Chấm điểm nằm ở score.js, nội dung ở data.js. */
(() => {
  "use strict";
  const DE = window.DE, C = window.CHAM, K = window.KAIDEN, V = window.DUONG_CHAY;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MUI_TEN = '<svg viewBox="0 0 24 24" aria-hidden="true" width="24"><path d="M5 5l14 14M19 8v11H8" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>';
  const man = $("#lam"), nha = $("#nha"), hop = $("#hop");

  /* ---------- trạng thái: lưu trên máy học viên, mở lại là làm tiếp ---------- */
  const KHOA = "kaiden-ielts-test-v1";
  const moi = () => ({ man: "nha", hat: Math.floor(Math.random() * 1e6), gv: {}, l: {}, r: {}, viet: "", giay: { gv: 0, l: 0, r: 0, v: 0 }, lanNghe: 0, i: 0 });
  let S;
  try { S = { ...moi(), ...JSON.parse(localStorage.getItem(KHOA) || "{}") }; } catch { S = moi(); }
  const luu = () => { try { localStorage.setItem(KHOA, JSON.stringify(S)); } catch { /* trình duyệt chặn lưu: vẫn làm bài được */ } };

  /* ---------- tiện ích ---------- */
  function xao(ds, khoa) { // xáo trộn cố định theo học viên và câu hỏi
    let h = S.hat; for (const c of khoa) h = (h * 33 + c.charCodeAt(0)) % 2147483647;
    const a = [...ds];
    for (let i = a.length - 1; i > 0; i--) { h = (h * 48271) % 2147483647; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const thuTu = c => xao(c.o.map((_, i) => i), c.id + c.q);
  const ngayThang = d => `${d.getMonth() + 1}/${d.getFullYear()}`;
  const phutGiay = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const cho = s => esc(s).replace("___", "<u></u>");
  const de = () => S.nhom + S.form;

  /* ---------- đồng hồ từng phần ---------- */
  const GIO_GOI_Y = { gv: 6 * 60, l: 5 * 60, r: 12 * 60, v: 12 * 60 };
  const PHAN = { gv: "gv", nghe: "l", doc: "r", viet: "v" };
  setInterval(() => {
    const p = PHAN[S.man];
    if (!p || document.hidden || hop.open) return;
    S.giay[p]++;
    if (S.giay[p] % 5 === 0) luu();
    const d = $("#dong-ho");
    if (d) { const con = GIO_GOI_Y[p] - S.giay[p]; d.textContent = con >= 0 ? phutGiay(con) : "+" + phutGiay(-con); d.classList.toggle("qua", con < 0); }
  }, 1000);
  const dongHo = p => { const con = GIO_GOI_Y[p] - S.giay[p]; return `<span class="dong-ho ${con < 0 ? "qua" : ""}" id="dong-ho" title="Thời gian gợi ý. Hết giờ vẫn làm tiếp được.">${con >= 0 ? phutGiay(con) : "+" + phutGiay(-con)}</span>`; };

  /* ---------- khung chung ---------- */
  function tienDo() {
    const o = $("#tien-do"), thu = ["gv", "nghe", "doc", "viet"], ten = ["Ngữ pháp", "Nghe", "Đọc", "Viết"];
    const dang = thu.indexOf(S.man);
    o.hidden = dang < 0;
    if (dang < 0) return;
    const phan = [S.i / DE.nguPhap.length,
      S.form ? Object.values(S.l).filter(x => x !== "" && x != null).length / 8 : 0,
      S.form ? Object.values(S.r).filter(x => x !== "" && x != null).length / DE.doc[de()].cau.length : 0, 0];
    o.innerHTML = ten.map((t, i) => `<li><i style="--p:${i < dang ? 100 : i === dang ? Math.round(phan[i] * 100) : 0}%"></i>${t}</li>`).join("");
  }
  function ve() {
    dungNghe();
    const f = { hoso: veHoSo, gv: veNguPhap, nghe: veNghe, doc: veDoc, viet: veViet, kq: veKetQua }[S.man];
    nha.hidden = !!f; man.hidden = !f;
    document.body.classList.toggle("dang-lam", !!PHAN[S.man]);
    document.body.classList.toggle("co-thanh-gui", S.man === "kq");
    $(".thanh-gui")?.remove();
    if (f) { man.innerHTML = f(); sauKhiVe[S.man]?.(); } else veNha();
    tienDo();
  }
  const sauKhiVe = {};
  function sang(m) { S.man = m; luu(); ve(); scrollTo(0, 0); man.querySelector("h1,h2")?.setAttribute("tabindex", "-1"); }

  /* ---------- trang chủ ---------- */
  const VI_DU = { ten: "Lan", nhom: "ad", chiTiet: "kế toán", daThi: 0, mucTieu: 6, han: "", gio: 5, form: "A",
    gv: { g01: 0, g02: 0, g03: 0, g04: 1, g05: 0, g06: 2, g07: 0, g08: 1, g09: 0, g10: 1, g11: -1, g12: 2, g13: -1 },
    l: { l1: "9.00", l2: "Doyle", l3: "5", l4: "bank", l5: "month", l6: 0, l7: 0, l8: 0 },
    r: { r1: "T", r2: "F", r3: "F", r4: "F", r5: "T", r6: 0, r7: 0, r8: 0 }, giay: {}, viet: "" };
  function veNha() {
    $("#tranh-nha").innerHTML = V.ve({ ban: 3.4, chuBan: "?" });
    setTimeout(() => { const s = $("#tranh-nha svg"); if (s) V.chay(s, 3.1, 5.6, 2600); }, 350);
    const o = $("#dang-do");
    o.hidden = !(S.ten && S.nhom);
    o.innerHTML = o.hidden ? "" : `<button class="nut" data-lam="lam-tiep">${S.luc ? `Xem lại kết quả của ${esc(S.ten)}` : `Làm tiếp bài của ${esc(S.ten)}`}</button>`;
    const pt = C.phanTich(VI_DU);
    $("#vi-du").innerHTML = `<h2>Kết quả trông như thế này</h2><div class="khung"><span class="nhan-vd">Ví dụ minh hoạ</span>
      <div class="kq-dau" style="display:grid"><div><p class="to">Lan, kế toán, cần 6.0. Band ước lượng hiện tại:</p><p class="so-to" style="font-size:clamp(44px,7vw,76px)">${pt.khoang.chu}</p>${veThang(pt, 6)}</div><div>${V.ve({ ban: pt.tong.tb, mucTieu: 6, mo: true, chuBan: "Lan" })}</div></div>
      <h3>Ba lỗ hổng nên vá trước</h3><div class="ba-cot">${pt.yeu.map(t => veLo(t, VI_DU, "Lan")).join("")}</div></div>`;
  }

  /* ---------- hồ sơ ---------- */
  function hanChon() {
    const n = new Date(), d = t => new Date(n.getFullYear(), n.getMonth() + t, 1);
    const ds = [3, 6, 9, 12, 18].map(t => d(t));
    return [...ds.map(x => [`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`, ngayThang(x)]), ["", "Chưa gấp"]];
  }
  const chip = (ten, ds, chon) => `<div class="vien-chon">${ds.map(([v, t]) => `<label><input type="radio" name="${ten}" value="${esc(v)}" ${String(chon) === String(v) ? "checked" : ""}><span>${esc(t)}</span></label>`).join("")}</div>`;
  function veHoSo() {
    const hs = S.nhom === "hs";
    return `<form class="khung hep" id="ho-so" novalidate>
      <h1 style="font-size:clamp(30px,5vw,44px)">Vài dòng về bạn</h1>
      <p>Để lộ trình tính đúng theo mục tiêu và thời gian bạn có.</p>
      <div><label class="nhan-o" for="ten">Tên của bạn</label><input type="text" id="ten" name="ten" value="${esc(S.ten || "")}" autocomplete="name" maxlength="40"></div>
      ${hs ? `<fieldset><legend>Bạn đang học</legend>${chip("chiTiet", ["Lớp 10", "Lớp 11", "Lớp 12", "Khác"].map(x => [x, x]), S.chiTiet)}</fieldset>`
        : `<div><label class="nhan-o" for="chiTiet">Công việc của bạn <span class="nhe">(không bắt buộc)</span></label><input type="text" id="chiTiet" name="chiTiet" value="${esc(S.chiTiet || "")}" maxlength="40" placeholder="ví dụ: kế toán, bán hàng, lập trình"></div>`}
      <fieldset><legend>Bạn đã từng thi IELTS chưa?</legend>${chip("daThi", [[0, "Chưa"], [4, "4.0"], [4.5, "4.5"], [5, "5.0"], [5.5, "5.5"], [6, "6.0"], [6.5, "6.5"], [7, "7.0+"]], S.daThi ?? "")}</fieldset>
      <fieldset><legend>Band bạn cần đạt</legend>${chip("mucTieu", [[5, "5.0"], [5.5, "5.5"], [6, "6.0"], [6.5, "6.5"], [7, "7.0"], [7.5, "7.5"]], S.mucTieu ?? "")}</fieldset>
      <fieldset><legend>Bạn cần điểm trước tháng nào?</legend>${chip("han", hanChon(), S.han ?? "x")}</fieldset>
      <fieldset><legend>Mỗi tuần bạn dành được bao nhiêu giờ cho tiếng Anh?</legend>${chip("gio", [[3, "3 giờ"], [5, "5 giờ"], [8, "8 giờ"], [12, "12 giờ"]], S.gio ?? "")}</fieldset>
      <p class="thieu" id="thieu" role="alert" hidden></p>
      <div class="hang giua"><button type="button" class="chu-nut" data-lam="ve-nha">Quay lại</button><button class="nut rong">Bắt đầu phần 1 ${MUI_TEN}</button></div>
    </form>`;
  }
  document.addEventListener("submit", e => {
    e.preventDefault();
    if (e.target.id !== "ho-so") return;
    const f = new FormData(e.target), v = Object.fromEntries(f);
    const thieu = [!v.ten?.trim() && "tên", S.nhom === "hs" && !v.chiTiet && "lớp", v.daThi === undefined && "đã thi IELTS chưa", !v.mucTieu && "band cần đạt", v.han === undefined && "thời hạn", !v.gio && "số giờ mỗi tuần"].filter(Boolean);
    if (thieu.length) { const t = $("#thieu"); t.hidden = false; t.textContent = "Còn thiếu: " + thieu.join(", ") + "."; return; }
    Object.assign(S, { ten: v.ten.trim(), chiTiet: (v.chiTiet || "").trim(), daThi: +v.daThi, mucTieu: +v.mucTieu, han: v.han, gio: +v.gio });
    sang("gv");
  });
  document.addEventListener("input", e => {
    if (e.target.form?.id === "ho-so") { const n = e.target.name; S[n] = ["daThi", "mucTieu", "gio"].includes(n) ? +e.target.value : e.target.value; luu(); }
  });

  /* ---------- phần 1: ngữ pháp ---------- */
  function veNguPhap() {
    const c = DE.nguPhap[S.i], da = S.gv[c.id];
    return `<div class="hep">
      <div class="hang giua"><h2>Phần 1 · Câu ${S.i + 1}</h2>${dongHo("gv")}</div>
      <div class="khung">
        <p class="cau-hoi" lang="en">${cho(c.q)}</p>
        <div class="lua">${thuTu(c).map((k, n) => `<button data-lam="tra-gv" data-k="${k}" class="${da === k ? "da" : ""}"><i>${"ABCD"[n]}</i><span lang="en">${esc(c.o[k])}</span></button>`).join("")}</div>
        <div class="hang giua">${S.i ? '<button class="chu-nut" data-lam="lui-gv">Câu trước</button>' : "<span></span>"}<button class="chu-nut" data-lam="tra-gv" data-k="-1">Không chắc, bỏ qua</button></div>
      </div>
      ${S.i === 0 ? '<p class="nhe tren-cam">Chọn đáp án là sang câu tiếp theo. Không chắc thì bấm bỏ qua, kết quả sẽ đúng hơn là đoán.</p>' : ""}
    </div>`;
  }
  function traNguPhap(k, nut) {
    const c = DE.nguPhap[S.i];
    S.gv[c.id] = k;
    const xong = S.i >= DE.nguPhap.length - 1 || C.nenDung(S.gv);
    if (k >= 0) { $$(".lua button").forEach(b => { b.classList.toggle("da", b === nut); b.disabled = true; }); }
    setTimeout(() => {
      if (!xong) { S.i++; luu(); ve(); return; }
      S.form = C.chonDe(S.gv);
      sang("nghe");
    }, k >= 0 ? 260 : 0);
  }

  /* ---------- phần 2: nghe ---------- */
  let may = null;
  function dungNghe() { if (may) { may.pause(); may = null; } }
  const radio = (c, phan) => `<div class="lua">${thuTu(c).map((k, n) => `<label><input type="radio" name="${phan}-${c.id}" data-phan="${phan}" data-id="${c.id}" value="${k}" ${S[phan][c.id] === k ? "checked" : ""}><i>${"ABCD"[n]}</i><span lang="en">${esc(c.o[k])}</span></label>`).join("")}</div>`;
  function veNghe() {
    const d = DE.nghe[de()], dien = d.cau.filter(c => c.k === "fill"), chon = d.cau.filter(c => c.k === "mcq");
    return `<div class="hep">
      <div class="hang giua"><h2>Phần 2 · Nghe</h2>${dongHo("l")}</div>
      <div class="dan"><p>${esc(d.boi_canh)} Đọc câu hỏi trước, rồi bấm phát. Bạn được nghe tối đa hai lần.</p><button class="nut nho phu" data-lam="thu-loa">Thử loa</button></div>
      <div class="may-nghe"><button class="phat" data-lam="phat" aria-label="Phát bài nghe"><svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg></button>
        <div><b id="tt-nghe">${S.lanNghe ? (S.lanNghe > 1 ? "Đã nghe đủ hai lần" : "Nghe lại lần cuối") : "Phát bài nghe"}</b><div class="thanh" style="margin-top:7px"><i id="chay-nghe"></i></div></div></div>
      <div class="phieu"><h3 lang="en">${esc(d.form)}</h3>
        ${dien.map((c, n) => { const [a, b] = c.q.split("___"); return `<div class="dong" lang="en"><span class="so">${n + 1}</span><label for="${c.id}">${esc(a.trim())}</label><input type="text" id="${c.id}" data-phan="l" data-id="${c.id}" value="${esc(S.l[c.id] ?? "")}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="30">${b.trim() ? `<span>${esc(b.trim())}</span>` : ""}</div>`; }).join("")}
      </div>
      <p class="nhe tren-cam">Câu 1–${dien.length}: điền một từ hoặc một con số. Nên tắt bộ gõ tiếng Việt khi điền.</p>
      <div class="khung">${chon.map((c, n) => `<div class="cau"><p lang="en"><span class="so">${dien.length + n + 1}</span> ${esc(c.q)}</p>${radio(c, "l")}</div>`).join("")}</div>
      <p class="thieu" id="thieu" role="alert" hidden></p>
      <button class="nut rong" data-lam="xong-nghe">Xong phần nghe ${MUI_TEN}</button>
    </div>`;
  }
  sauKhiVe.nghe = () => { if (S.lanNghe > 1) $(".phat").disabled = true; };
  function phat() {
    if (may || S.lanNghe > 1) return;
    const nut = $(".phat"), tt = $("#tt-nghe"), thanh = $("#chay-nghe");
    may = new Audio(`audio/${de()}.mp3`);
    nut.disabled = true; tt.textContent = "Đang tải…";
    may.onplaying = () => { tt.textContent = "Đang phát"; };
    may.ontimeupdate = () => { if (may) thanh.style.width = (may.currentTime / (may.duration || 1)) * 100 + "%"; };
    may.onended = () => { may = null; S.lanNghe++; luu(); thanh.style.width = 0; tt.textContent = S.lanNghe > 1 ? "Đã nghe đủ hai lần" : "Nghe lại lần cuối"; nut.disabled = S.lanNghe > 1; };
    may.onerror = () => { may = null; nut.disabled = false; tt.textContent = "Không tải được bài nghe. Kiểm tra mạng rồi bấm lại."; };
    may.play().catch(() => { may = null; nut.disabled = false; tt.textContent = "Trình duyệt chặn âm thanh. Bấm lại để phát."; });
  }

  /* ---------- phần 3: đọc ---------- */
  function veDoc() {
    const d = DE.doc[de()], co = d.tieude;
    const nhom = { head: "Chọn tiêu đề phù hợp cho từng đoạn. Có tiêu đề thừa.", tf: "Câu này đúng với bài đọc (TRUE), trái với bài (FALSE), hay bài không nói tới (NOT GIVEN)?", mcq: "Chọn một đáp án." };
    let truoc = "";
    return `<div class="hang giua"><h2>Phần 3 · Đọc</h2>${dongHo("r")}</div>
      <div class="tab-doc"><button data-lam="tab-doc" data-t="bai" aria-pressed="true">Bài đọc</button><button data-lam="tab-doc" data-t="cau" aria-pressed="false">Câu hỏi</button></div>
      <div class="hai-cot" id="hai-cot">
        <article class="khung bai-doc" lang="en"><div class="cuon" tabindex="0"><h2>${esc(d.ten)}</h2>${d.doan.map((p, i) => `<p>${co ? `<b>${"ABCDEFGH"[i]}</b>` : ""}${esc(p)}</p>`).join("")}</div></article>
        <div class="phan-cau" style="display:grid;gap:16px"><div class="khung">${d.cau.map((c, n) => {
          const dau = c.k !== truoc ? `<p class="nhe">${nhom[c.k]}</p>` : ""; truoc = c.k;
          const hoi = `<p lang="en"><span class="so">${n + 1}</span> ${c.k === "head" ? `<label for="h-${c.id}">${esc(c.q)}</label>` : esc(c.q)}</p>`;
          const o = c.k === "head" ? `<select id="h-${c.id}" data-phan="r" data-id="${c.id}" lang="en"><option value="">Chọn tiêu đề</option>${xao(co, "td").map(([k, t]) => `<option value="${k}" ${S.r[c.id] === k ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`
            : c.k === "tf" ? `<div class="ba">${[["T", "TRUE"], ["F", "FALSE"], ["NG", "NOT GIVEN"]].map(([v, t]) => `<label><input type="radio" name="r-${c.id}" data-phan="r" data-id="${c.id}" value="${v}" ${S.r[c.id] === v ? "checked" : ""}><span>${t}</span></label>`).join("")}</div>`
            : radio(c, "r");
          return `<div class="cau">${dau}${hoi}${o}</div>`;
        }).join("")}</div>
        <p class="thieu" id="thieu" role="alert" hidden></p>
        <button class="nut rong" data-lam="xong-doc">Xong phần đọc ${MUI_TEN}</button></div>
      </div>`;
  }

  // ghi câu trả lời phần nghe và đọc
  const ghi = e => {
    const { phan, id } = e.target.dataset;
    if (!phan) return;
    const c = DE[phan === "l" ? "nghe" : "doc"][de()].cau.find(x => x.id === id);
    S[phan][id] = c.k === "mcq" ? +e.target.value : e.target.value;
    luu(); tienDo();
  };
  document.addEventListener("input", ghi);
  document.addEventListener("change", ghi);

  let daNhac = "";
  function xongPhan(phan, tiep) {
    const ds = DE[phan === "l" ? "nghe" : "doc"][de()].cau;
    const con = ds.map((c, i) => [c, i + 1]).filter(([c]) => S[phan][c.id] === undefined || S[phan][c.id] === "").map(x => x[1]);
    const chuaNghe = phan === "l" && !S.lanNghe && !may, ly = chuaNghe ? "chua-nghe" : con.length ? phan + con.join() : "";
    if (ly && ly !== daNhac) { // nhắc một lần, bấm lần nữa là cho qua
      daNhac = ly;
      return nhac(chuaNghe ? "Bạn chưa nghe bài. Bấm nút phát phía trên, hoặc bấm lần nữa để bỏ qua." : `Còn câu ${con.join(", ")} chưa trả lời. Bấm lần nữa nếu bạn muốn bỏ trống.`);
    }
    daNhac = ""; if (may && phan === "l") S.lanNghe++;
    sang(tiep);
  }
  function nhac(t) { const o = $("#thieu"); o.hidden = false; o.textContent = t; o.scrollIntoView({ block: "center" }); }

  /* ---------- phần 4: viết ---------- */
  function veViet() {
    const d = DE.viet[de()];
    return `<div class="hep">
      <div class="hang giua"><h2>Phần 4 · Viết</h2>${dongHo("v")}</div>
      <div class="khung"><p class="cau-hoi" lang="en">${esc(d.de)}</p><p class="nhe">${esc(d.vi)} Khoảng ${d.min}–${d.max} từ.</p>
        <label class="nhan-o" for="viet" style="margin:0">Bài viết của bạn</label>
        <textarea id="viet" lang="en" spellcheck="false" maxlength="2200">${esc(S.viet)}</textarea>
        <div class="hang giua"><b id="dem">${C.demTu(S.viet)} từ</b><span class="nhe">Đừng dùng công cụ dịch hay AI: bài thật mới giúp bạn được tư vấn đúng.</span></div></div>
      <div class="hang giua"><button class="chu-nut" data-lam="xem-kq" data-bo="1">Bỏ qua phần viết</button><button class="nut rong" data-lam="xem-kq">Xem kết quả ${MUI_TEN}</button></div>
    </div>`;
  }
  document.addEventListener("input", e => { if (e.target.id === "viet") { S.viet = e.target.value; $("#dem").textContent = C.demTu(S.viet) + " từ"; luu(); } });

  /* ---------- kết quả ---------- */
  const PT = b => C.phanTich(b);
  function veThang(pt, dich) {
    const x = b => Math.max(2, Math.min(100, ((b - 3) / 5) * 100));
    const r = [["l", "Nghe"], ["r", "Đọc"], ["gv", "Ngữ pháp, từ vựng"]].filter(([k]) => pt.kn[k]);
    return `<div class="thang">${r.map(([k, t], i) => `<div class="muc"><b>${t}<small>đúng ${pt.kn[k].dung}/${pt.kn[k].tong} câu</small></b><div class="ray" role="img" aria-label="${t}: khoảng ${C.so(pt.kn[k].band)}, mục tiêu ${C.so(dich)}"><i style="width:${x(pt.kn[k].band)}%"></i><u style="left:${x(dich)}%" ${i ? "" : `data-t="Cần ${C.so(dich)}"`}></u></div><strong>${C.so(pt.kn[k].band)}</strong></div>`).join("")}
      <div class="truc"><div><span>3.0</span><span>4.0</span><span>5.0</span><span>6.0</span><span>7.0</span><span>8.0</span></div></div></div>`;
  }
  const loiGiai = (c, b) => { // câu trả lời của học viên và đáp án, dạng chữ
    const f = b.nhom + b.form;
    if (c.k === "fill") return { ban: v => v, dung: c.a[0] };
    if (c.k === "tf") { const t = { T: "TRUE", F: "FALSE", NG: "NOT GIVEN" }; return { ban: v => t[v], dung: t[c.a] }; }
    if (c.k === "head") { const t = Object.fromEntries(DE.doc[f].tieude); return { ban: v => t[v], dung: t[c.a] }; }
    return { ban: v => c.o[v], dung: c.o[0] };
  };
  function veLo(t, b, ai = "Bạn") {
    const x = t.saiVuaTam[0] || t.sai[0], g = loiGiai(x.cau, b);
    return `<div class="lo"><h3>${esc(t.ten)}</h3><p class="nhe">${esc(t.y)}</p>
      <div class="vd"><span lang="en">${esc(x.cau.q)}</span><span class="sai">${x.trong ? ai + " bỏ trống" : `${ai} ${x.cau.k === "fill" ? "điền" : "chọn"}: <span lang="en">${esc(g.ban(x.tra))}</span>`}</span><span class="dung">Đúng: <span lang="en">${esc(g.dung)}</span></span><span>${esc(x.cau.why)}</span></div>
      <p class="va"><b>Cách vá:</b> ${esc(t.sua)}</p></div>`;
  }
  function veLoTrinh(pt) {
    const r = C.loTrinh(S, pt.tong.tb);
    if (r.dat) return `<p class="ket-luan">Ở phần nghe, đọc và ngữ pháp, bạn đã chạm mức ${C.so(S.mucTieu)}. Việc tiếp theo là kiểm tra Nói và Viết, rồi thi thử trọn đề để chắc điểm.</p>`;
    let kl = `Từ mức hiện tại lên ${C.so(S.mucTieu)} cần khoảng ${r.gio} giờ học. Với ${S.gio} giờ một tuần, bạn có thể tới đích vào khoảng tháng ${ngayThang(r.xong)}.`;
    if (S.han) {
      const h = S.han.slice(5).replace(/^0/, "") + "/" + S.han.slice(0, 4);
      kl += r.kip ? ` Kịp hạn tháng ${h} của bạn.`
        : ` Như vậy là trễ hạn tháng ${h}. Muốn kịp, bạn cần khoảng ${r.gioCanMoiTuan} giờ một tuần${r.gioCanMoiTuan > 25 ? ", khó giữ được lâu. Hợp lý hơn là lùi hạn hoặc chọn mốc gần hơn" : ""}. Giữ nhịp hiện tại thì tới hạn đó bạn ở quanh mức ${C.so(Math.max(r.bandDenHan, C.nua(pt.tong.tb)))}.`;
    }
    return `<p class="ket-luan">${kl}</p><div class="chang">${r.chang.map((c, i) => `<div><div class="tu-den">${i ? C.so(c.tu) : "Bây giờ"} → ${C.so(c.den)}</div><p><b>${esc(c.ten)}</b>${esc(c.moTa)}</p><div class="khi"><b>${c.tuan} tuần</b>khoảng ${c.gio} giờ, tới tháng ${ngayThang(c.kt)}</div></div>`).join("")}</div>
      <p class="nhe">Số giờ gồm cả giờ trên lớp và giờ tự học, là ước tính. Cambridge gợi ý khoảng 200 giờ học có hướng dẫn cho mỗi bậc CEFR, tức chừng một đến một band rưỡi.</p>`;
  }
  function veLich(pt) {
    return C.lich7Ngay(S, pt, K.daily).map(n => `<div><h3>${n.thu}<small>${n.phut ? n.phut + " phút" : "nghỉ"}</small></h3>${n.viec.map(v => `<div class="viec"><b>${esc(v.ten)}</b><small>${[v.phut ? v.phut + " phút" : "", v.luc].filter(Boolean).join(", ")}</small>${v.link ? `<br><a href="${esc(v.link)}" target="_blank" rel="noopener">Mở bài luyện</a>` : ""}</div>`).join("")}</div>`).join("");
  }
  const hua = () => [S.viet.trim() && K.chamBaiViet && "nhận xét bài viết", "tư vấn lớp phù hợp", K.hocThuMienPhi && "hẹn buổi học thử miễn phí"].filter(Boolean);
  const noiHua = ds => ds.length > 1 ? ds.slice(0, -1).join(", ") + " và " + ds.at(-1) : ds[0];
  function veKetQua() {
    const pt = PT(S), dai = /^[a-zà-ỹ]/.test(pt.khoang.chu);
    const xemLai = (ten, phan, them = "") => { const ds = pt.ds.filter(x => x.phan === phan); return `<details><summary>${ten}: đúng ${ds.filter(x => x.dung).length}/${ds.length}</summary>${them}${ds.map(x => { const g = loiGiai(x.cau, S); return `<div class="cau"><p lang="en"><span class="so">${x.so}</span> ${esc(x.cau.q)}</p><p>${x.dung ? `<span class="dung">Đúng: <span lang="en">${esc(g.ban(x.tra))}</span></span>` : `<span class="sai">${x.trong ? "Bỏ trống" : `Bạn trả lời: <span lang="en">${esc(g.ban(x.tra))}</span>`}</span> · <span class="dung">Đáp án: <span lang="en">${esc(g.dung)}</span></span>`}</p>${x.cau.ev ? `<blockquote lang="en">${esc(x.cau.ev)}</blockquote>` : ""}<p class="nhe">${esc(x.cau.why)}</p></div>`; }).join("")}</details>`; };
    const ngheVb = `<div class="loi-nghe" lang="en"><audio controls preload="none" src="audio/${de()}.mp3" style="width:100%"></audio>${DE.nghe[de()].loi.map(([, t]) => `<p>${esc(t)}</p>`).join("")}</div>`;
    const docVb = `<div class="loi-nghe" lang="en"><b>${esc(DE.doc[de()].ten)}</b>${DE.doc[de()].doan.map(t => `<p>${esc(t)}</p>`).join("")}</div>`;
    return `<section class="khung kq-dau"><div>
        <h1 style="font-size:clamp(24px,3vw,32px)">${esc(S.ten)}, band ước lượng của bạn</h1>
        <p class="so-to ${dai ? "chu" : ""}">${pt.khoang.chu}</p>
        <p class="to">${esc(pt.nhanXet)}</p>
        <div class="hang khong-in"><button class="nut chinh" data-lam="gui">Gửi kết quả cho giáo viên</button><button class="nut phu" data-lam="chia-se">Tạo ảnh chia sẻ</button></div>
        <p class="nhe">Ước lượng từ ${pt.ds.length} câu, có thể lệch nửa band, đôi khi hơn. Chưa tính Nói và Viết.</p>
      </div><div>${V.ve({ ban: pt.tong.tb, mucTieu: S.mucTieu > pt.tong.tb + 0.1 ? S.mucTieu : null, mo: S.mucTieu > pt.tong.tb + 0.1, chuBan: "Bạn" })}</div></section>

      <section class="khung"><h2>Từng kỹ năng so với mục tiêu</h2>${veThang(pt, S.mucTieu)}${pt.manh.length ? `<p><b>Điểm mạnh:</b> ${pt.manh.map(t => esc(t.ten.charAt(0).toLowerCase() + t.ten.slice(1))).join(", ")}.</p>` : ""}</section>

      ${pt.yeu.length ? `<section class="khung"><h2>${pt.yeu.length === 3 ? "Ba" : pt.yeu.length === 2 ? "Hai" : "Một"} lỗ hổng nên vá trước</h2><div class="ba-cot">${pt.yeu.map(t => veLo(t, S)).join("")}</div></section>` : ""}

      <section class="khung"><h2>Đường tới ${C.so(S.mucTieu)}</h2>
        <div class="chinh-lai khong-in"><fieldset><legend>Giờ học mỗi tuần</legend>${chip("kq-gio", [[3, "3"], [5, "5"], [8, "8"], [12, "12"]], S.gio)}</fieldset><fieldset><legend>Mục tiêu</legend>${chip("kq-mucTieu", [5, 5.5, 6, 6.5, 7, 7.5].map(x => [x, C.so(x)]), S.mucTieu)}</fieldset></div>
        <div id="lo-trinh" style="display:grid;gap:14px">${veLoTrinh(pt)}</div></section>

      <section class="khung"><h2>Lịch tuần đầu tiên</h2><p>Xếp theo ${S.gio} giờ một tuần và các lỗ hổng của bạn.</p><div class="tuan">${veLich(pt)}</div></section>

      <section class="khung gui"><h2>${K.gopYNoi ? "Muốn biết cả band Nói và Viết?" : "Muốn được tư vấn kỹ hơn?"}</h2>
        <p>Gửi kết quả qua Zalo cho ${esc(K.ten)}. Bạn sẽ được ${noiHua(hua())}.</p>
        ${K.gopYNoi ? `<p>Gửi kèm ba tin nhắn thoại trả lời các câu này để được nghe và góp ý phần Nói:</p>
        <ol class="noi" lang="en">${DE.noi[S.nhom].map(q => `<li>${esc(q)}</li>`).join("")}</ol>` : ""}
        <div class="hang khong-in"><button class="nut chinh" data-lam="gui">Gửi kết quả cho giáo viên</button></div></section>

      <section class="khung xem-lai"><h2>Xem lại từng câu</h2>${xemLai("Ngữ pháp và từ vựng", "gv")}${xemLai("Nghe", "l", ngheVb)}${xemLai("Đọc", "r", docVb)}</section>
      <div class="khong-in" style="text-align:center"><button class="chu-nut" data-lam="lam-lai">Xoá bài này và làm lại từ đầu</button></div>`;
  }
  sauKhiVe.kq = () => {
    const pt = PT(S), svg = $(".kq-dau svg");
    if (svg) V.chay(svg, 3, pt.tong.tb);
    document.body.insertAdjacentHTML("beforeend", '<div class="thanh-gui khong-in"><button class="nut chinh" data-lam="gui">Gửi kết quả cho giáo viên</button></div>');
    // thanh dưới màn hình chỉ hiện khi nút gửi trong trang đã trôi khỏi tầm mắt
    const thay = new Set(), xem = new IntersectionObserver(ds => { ds.forEach(d => (d.isIntersecting ? thay.add(d.target) : thay.delete(d.target))); document.body.classList.toggle("thay-nut-gui", thay.size > 0); });
    $$('#lam [data-lam="gui"]').forEach(b => xem.observe(b));
  };
  document.addEventListener("change", e => {
    const m = /^kq-(gio|mucTieu)$/.exec(e.target.name || "");
    if (!m) return;
    S[m[1]] = +e.target.value; luu();
    const y = scrollY; ve(); scrollTo(0, y);
    $(`input[name="${e.target.name}"]:checked`)?.focus({ preventScroll: true });
  });

  /* ---------- hộp thoại gửi và chia sẻ ---------- */
  const zaloSo = K.zalo.replace(/\D/g, ""), zaloLink = `https://zalo.me/${zaloSo}`, zaloDep = zaloSo.replace(/(\d{4})(\d{3})(\d+)/, "$1 $2 $3");
  const moHop = html => { hop.innerHTML = `<div class="trong">${html}<button class="chu-nut" data-lam="dong-hop">Đóng</button></div>`; if (!hop.open) hop.showModal(); };
  async function chep(text, o) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch { if (!o) return false; o.focus({ preventScroll: true }); o.select(); try { return document.execCommand("copy"); } catch { return false; } }
  }
  function hopGui() {
    moHop(`<h2>Gửi cho ${esc(K.ten)}</h2>
      <div class="buoc"><span class="so">1</span><button class="nut" data-lam="chep-kq" id="nut-chep">Chép tin nhắn kết quả</button></div>
      <div class="buoc"><span class="so">2</span><a class="nut" href="${zaloLink}" target="_blank" rel="noopener">Mở Zalo ${zaloDep}</a></div>
      <div class="buoc"><span class="so">3</span><p>Dán vào khung chat rồi gửi. Bạn sẽ được ${noiHua(hua())}.</p></div>
      <label class="nhan-o" for="tin" style="margin:0">Nội dung sẽ gửi</label><textarea id="tin" readonly>${esc(C.tinKetQua(S, PT(S)))}</textarea>`);
  }
  async function hopAnh() {
    moHop("<h2>Ảnh chia sẻ</h2><p>Đang vẽ…</p>");
    let anh;
    try { anh = await veAnh(PT(S)); } catch { return moHop("<h2>Ảnh chia sẻ</h2><p>Trình duyệt này không vẽ được ảnh. Bạn chụp màn hình phần kết quả nhé.</p>"); }
    const link = K.trang || (location.protocol === "https:" && top === self ? location.origin + location.pathname : "");
    moHop(`<h2>Ảnh chia sẻ</h2><img src="${anh}" alt="Kết quả test đầu vào IELTS của ${esc(S.ten)}"><p>Trên điện thoại, nhấn giữ ảnh để lưu. Trên máy tính, bấm chuột phải vào ảnh.</p>
      <div class="hang">${top === self ? `<a class="nut" href="${anh}" download="ket-qua-ielts.png">Tải ảnh về máy</a>` : ""}${link ? `<button class="nut phu" data-lam="chep-link" data-link="${esc(link)}">Chép link bài test</button>` : ""}</div>`);
  }
  async function veAnh(pt, coLogo = true) {
    await Promise.all(['64px "Paytone One"', '400 34px "Be Vietnam Pro"', '700 34px "Be Vietnam Pro"'].map(f => document.fonts.load(f, "Bạn ở band 5.0").catch(() => {})));
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
    const g = c.getContext("2d"), TD = '"Paytone One","Arial Black",sans-serif', TH = '"Be Vietnam Pro","Segoe UI",sans-serif';
    const chu = (t, x, y, f, m = "#15122B", al = "center") => { g.font = f; g.fillStyle = m; g.textAlign = al; g.fillText(t, x, y); };
    const boGoc = (x, y, w, h, r) => (g.roundRect ? g.roundRect(x, y, w, h, r) : (g.moveTo(x + r, y), g.arcTo(x + w, y, x + w, y + h, r), g.arcTo(x + w, y + h, x, y + h, r), g.arcTo(x, y + h, x, y, r), g.arcTo(x, y, x + w, y, r), g.closePath()));
    const o = (x, y, w, h, r, m) => { g.beginPath(); boGoc(x, y, w, h, r); g.fillStyle = m; g.fill(); g.lineWidth = 8; g.strokeStyle = "#000"; g.stroke(); };
    const anh = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
    g.fillStyle = "#FF9D6E"; g.fillRect(0, 0, 1080, 1350);
    o(56, 56, 968, 1010, 56, "#FFFDF4");
    const ten = S.ten.length > 16 ? S.ten.split(/\s+/).slice(-2).join(" ").slice(-16) : S.ten; // tên dài: giữ tên gọi ở cuối
    chu(`Band ước lượng của ${ten}`, 540, 150, `700 44px ${TH}`);
    chu(pt.khoang.chu, 540, 298, `${/^[a-zà-ỹ]/.test(pt.khoang.chu) ? 116 : 144}px ${TD}`, "#DA251D");
    const dich = S.mucTieu > pt.tong.tb + 0.1 ? S.mucTieu : null;
    const svg = V.ve({ ban: pt.tong.tb, mucTieu: dich, mo: !!dich, chu: false }).replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${V.W * 2}" height="${V.H * 2}" `);
    const i = await anh("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)), k = 860 / V.W, x0 = 110, y0 = 350;
    if (i) g.drawImage(i, x0, y0, V.W * k, V.H * k);
    for (const b of [3, 4, 5, 6, 7, 8]) { const [x, y] = V.toaDo(b); if (Math.hypot(x - V.toaDo(pt.tong.tb)[0], y - V.toaDo(pt.tong.tb)[1] + 52) > 44) chu(b, x0 + x * k, y0 + (y + 8.5) * k, `${24 * k}px ${TD}`); }
    if (dich) { const [x, y] = V.toaDo(dich); chu(C.so(dich), x0 + (x + 26) * k, y0 + (y - 51) * k, `${21 * k}px ${TD}`, "#fff"); }
    { const [x, y] = V.toaDo(pt.tong.tb); chu("Mình", x0 + x * k, y0 + (y - 50) * k, `${19 * k}px ${TD}`); }
    [["Nghe", "l"], ["Đọc", "r"], ["Ngữ pháp", "gv"]].forEach(([t, p], n) => { const x = 110 + n * 297; o(x, 920, 266, 104, 28, ["#D1ED9F", "#93DDDE", "#FFD747"][n]); chu(t, x + 22, 984, `700 30px ${TH}`, "#15122B", "left"); chu(C.so(pt.kn[p].band), x + 244, 989, `46px ${TD}`, "#15122B", "right"); });
    const logo = coLogo && await anh("img/mark.png"), xc = logo ? 270 : 76;
    if (logo) g.drawImage(logo, 76, 1124, 168, 110);
    chu("Còn bạn ở band mấy?", xc, 1172, `52px ${TD}`, "#000", "left");
    chu(`Test miễn phí 25 phút · ${K.ten}`, xc, 1226, `700 32px ${TH}`, "#15122B", "left");
    chu("Kết quả ước lượng, không phải điểm thi IELTS chính thức", 540, 1306, `400 26px ${TH}`);
    try { return c.toDataURL("image/png"); }
    catch (e) { if (logo) return veAnh(pt, false); throw e; } // mở thẳng từ tệp: trình duyệt không cho xuất ảnh có dính tệp logo
  }

  /* ---------- bấm nút ---------- */
  const LAM = {
    "ve-nha": e => { e.preventDefault(); S.man = "nha"; luu(); ve(); scrollTo(0, 0); },
    "chon-nhom": (e, t) => {
      if (S.luc || Object.keys(S.gv).length) { // đang có bài cũ: bắt đầu bài mới, giữ tên cho nhanh
        const { ten, nhom, chiTiet, daThi, mucTieu, han, gio } = S;
        S = { ...moi(), ten, daThi, mucTieu, han, gio, chiTiet: nhom === t.dataset.nhom ? chiTiet : "" };
      }
      if (S.nhom !== t.dataset.nhom) S.chiTiet = "";
      S.nhom = t.dataset.nhom; sang("hoso");
    },
    "lam-tiep": () => sang(S.luc ? "kq" : S.viet ? "viet" : S.form ? (S.giay.r ? "doc" : "nghe") : S.gio ? "gv" : "hoso"),
    "tra-gv": (e, t) => traNguPhap(+t.dataset.k, t),
    "lui-gv": () => { S.i = Math.max(0, S.i - 1); luu(); ve(); },
    "thu-loa": () => { new Audio("audio/thu-loa.mp3").play().catch(() => {}); },
    "phat": phat,
    "tab-doc": (e, t) => { // mỗi tab nhớ chỗ đang đọc dở
      const cot = $("#hai-cot"), dang = cot.classList.contains("xem-cau") ? "cau" : "bai";
      if (dang === t.dataset.t) return;
      cot.dataset[dang] = scrollY;
      cot.classList.toggle("xem-cau", t.dataset.t === "cau");
      $$(".tab-doc button").forEach(b => b.setAttribute("aria-pressed", b === t));
      scrollTo(0, +cot.dataset[t.dataset.t] || 0);
    },
    "xong-nghe": () => xongPhan("l", "doc"),
    "xong-doc": () => xongPhan("r", "viet"),
    "xem-kq": (e, t) => { if (t.dataset.bo) S.viet = ""; S.luc = Math.floor(Date.now() / 60000); sang("kq"); },
    "gui": hopGui,
    "chia-se": hopAnh,
    "chep-kq": async (e, t) => { const ok = await chep(C.tinKetQua(S, PT(S)), $("#tin")); t.textContent = ok ? "Đã chép, mở Zalo và dán" : "Chưa chép được, hãy chọn và chép ô bên dưới"; },
    "chep-link": async (e, t) => { t.textContent = (await chep(t.dataset.link)) ? "Đã chép link" : t.dataset.link; },
    "dong-hop": () => hop.close(),
    "lam-lai": () => moHop('<h2>Xoá bài này?</h2><p>Kết quả hiện tại sẽ mất trên máy này.</p><div class="hang"><button class="nut" data-lam="xoa-that">Xoá và làm lại</button></div>'),
    "xoa-that": () => { hop.close(); S = moi(); luu(); ve(); scrollTo(0, 0); },
  };
  document.addEventListener("click", e => { const t = e.target.closest("[data-lam]"); if (t && LAM[t.dataset.lam]) LAM[t.dataset.lam](e, t); });
  hop.addEventListener("click", e => { if (e.target === hop) hop.close(); });
  document.addEventListener("keydown", e => { // làm phần 1 bằng bàn phím
    if (S.man !== "gv" || e.ctrlKey || e.metaKey || e.altKey || hop.open) return;
    const n = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 }[e.key.toLowerCase()];
    if (n !== undefined) { const b = $$(".lua button")[n]; if (b && !b.disabled) b.click(); }
  });

  /* ---------- khởi động ---------- */
  $$("[data-ten]").forEach(x => { x.textContent = K.ten; });
  $$("[data-zalo-goi]").forEach(x => { x.href = zaloLink; });
  $$("[data-zalo]").forEach(x => { x.textContent = zaloDep; });
  $$("[data-neu]").forEach(x => { x.hidden = !K[x.dataset.neu]; });
  if (S.man !== "nha" && !S.nhom) S = moi();
  ve();
  addEventListener("pagehide", luu);
})();
