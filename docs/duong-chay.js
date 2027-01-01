/* Hình chủ đạo: đường chạy hình vô cực theo logo Kaiden, có mốc band, ghim "bạn đang ở đây" và cờ mục tiêu. */
window.DUONG_CHAY = (() => {
  "use strict";
  const VIEN = "#000", KEM = "#FFFDF4";
  // màu dọc đường chạy, lấy theo logo: xanh dương, xanh đậm, đỏ thẫm, hồng, cam
  const MAU = [[0, [29, 111, 192]], [0.3, [26, 58, 110]], [0.55, [150, 20, 75]], [0.75, [200, 50, 95]], [1, [255, 144, 72]]];
  const MOC = [[3, 0], [4, 0.13], [5, 0.385], [6, 0.625], [7, 0.87], [8, 1]];   // band -> vị trí trên đường
  const noi = (bang, x) => {
    let i = 1;
    while (i < bang.length - 1 && x > bang[i][0]) i++;
    const [x0, a] = bang[i - 1], [x1, b] = bang[i], t = Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
    return Array.isArray(a) ? a.map((v, k) => v + (b[k] - v) * t) : a + (b - a) * t;
  };
  const viTri = band => noi(MOC, Math.min(8, Math.max(3, band)));

  // Điểm trên đường: hai vòng, vòng trái to hơn vòng phải như logo.
  const W = 640, H = 400, N = 400, A = 300, MO = 0.3;
  const P = Array.from({ length: N + 1 }, (_, i) => {
    const t = MO + (i / N) * (2 * Math.PI - 2 * MO), c = Math.cos(t), s = Math.sin(t), m = 1 + s * s;
    const k = c > 0 ? 0.78 : 1;
    return [356 + k * A * c / m, 200 - k * 1.38 * A * s * c / m];
  });
  const D = [0];
  for (let i = 1; i <= N; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const chiSo = f => { const d = f * D[N]; let lo = 0, hi = N; while (lo < hi) { const m = (lo + hi) >> 1; D[m] < d ? lo = m + 1 : hi = m; } return lo; };
  const diem = f => P[chiSo(Math.min(1, Math.max(0, f)))];
  const duong = (a, b) => "M" + P.slice(a, b + 1).map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L");

  function ve({ ban = null, mucTieu = null, chuBan = "Bạn", mo = false, chu = true } = {}) {
    const T = (x, lop, t, them = "") => (chu ? `<text ${x} text-anchor="middle" class="${lop}"${them}>${t}</text>` : "");
    const day = 50, cat = Math.round(N * 0.62);
    const doan = (a, b, lui = 0) => {
      let s = `<path d="${duong(a - lui / 2, b)}" fill="none" stroke="${VIEN}" stroke-width="${day + 8}"/>`;
      const buoc = 5;
      for (let i = a - lui; i < b; i += buoc) {
        const j = Math.min(b, i + buoc + 1), f = D[i] / D[N];
        const mau = noi(MAU, f).map(Math.round), nhat = mo && (f < viTri(ban) - 0.004 || f > viTri(mucTieu) + 0.004);
        s += `<path d="${duong(i, j)}" fill="none" stroke="${nhat ? "#E9E4D4" : `rgb(${mau})`}" stroke-width="${day}"/>`;
      }
      return s + `<path d="${duong(a, b)}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.5" stroke-dasharray="10 12"/>`;
    };
    const nap = f => { // đầu đường bo tròn ở vạch xuất phát và vạch đích
      const [x, y] = P[f ? N : 0], nhat = mo && (f ? viTri(mucTieu) < 0.996 : viTri(ban) > 0.004);
      return `<circle cx="${x}" cy="${y}" r="${day / 2 + 4}" fill="${VIEN}"/><circle cx="${x}" cy="${y}" r="${day / 2}" fill="${nhat ? "#E9E4D4" : `rgb(${noi(MAU, f)})`}"/>`;
    };
    const moc = MOC.map(([b, f]) => { const [x, y] = diem(f); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="21" fill="${KEM}" stroke="${VIEN}" stroke-width="4"/>${b === mucTieu ? "" : T('y="8.5"', "dc-so", b)}</g>`; }).join("");   // mốc trùng cờ: số đã ghi trên cờ
    const [gx, gy] = mucTieu ? diem(viTri(mucTieu)) : [0, 0];
    const co = mucTieu ? `<g transform="translate(${gx.toFixed(1)} ${gy.toFixed(1)})"><path d="M0 0V-74" stroke="${VIEN}" stroke-width="5" stroke-linecap="round"/><path d="M1 -74H${62}L50 -58L62 -42H1Z" fill="#DA251D" stroke="${VIEN}" stroke-width="4" stroke-linejoin="round"/>${T('x="26" y="-51"', "dc-co", mucTieu.toFixed(1))}<circle r="5" fill="${VIEN}"/></g>` : "";
    const [bx, by] = ban !== null ? diem(viTri(ban)) : [0, 0];
    const ghim = ban !== null ? `<g class="dc-ghim" transform="translate(${bx.toFixed(1)} ${by.toFixed(1)})"><path d="M0 0C-9 -18 -34 -31 -34 -58A34 34 0 1 1 34 -58C34 -31 9 -18 0 0Z" fill="#FFD747" stroke="${VIEN}" stroke-width="4.5" stroke-linejoin="round"/>${T('y="-50"', "dc-ban", chuBan)}</g>` : "";
    return `<svg class="duong-chay" viewBox="0 0 ${W} ${H}" role="img" aria-label="Đường chạy hình vô cực với các mốc band từ 3 đến 8">${nap(0)}${doan(0, cat)}${nap(1)}${doan(cat, N, 6)}${moc}${co}${ghim}</svg>`;
  }

  // Cho ghim chạy dọc đường từ band này tới band kia.
  function chay(svg, tu, den, ms = 1800) {
    const g = svg.querySelector(".dc-ghim");
    if (!g || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = viTri(tu), b = viTri(den), t0 = performance.now();
    const buoc = t => {
      const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, [x, y] = diem(a + (b - a) * e);
      g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      if (k < 1 && g.isConnected) requestAnimationFrame(buoc);
    };
    requestAnimationFrame(buoc);
  }
  const toaDo = band => diem(viTri(band));
  return { ve, chay, toaDo, W, H };
})();
