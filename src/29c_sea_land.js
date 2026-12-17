/* ---- 29c: 대양 육지 — 실제 해안선 폴리곤(SEAGEO) → 16비트 육지 캔버스 + 1px 충돌 마스크 ----
   · 육지 캔버스(1/2 해상도)를 바다에 2배로 그린다 = 화면에 보이는 땅
   · 같은 캔버스의 알파로 충돌 비트마스크(전체 해상도)를 만든다 = 1px 일치
   · 해역 3색(북해·대서양·지중해) 마스크도 여기서 만든다
   © 2026 흑풍동자(wins1983). All rights reserved. */
'use strict';

const LAND = {
  s: 0.5, ready: false, cv: null, cw: 0, ch: 0,
  bits: null, mw: 0, mh: 0,
  seas: null, seaW: 0, seaH: 0, seaS: 1 / 10,
  portBlobs: null
};

function _geo() { return (typeof SEAGEO !== 'undefined' && SEAGEO) ? SEAGEO : null; }

/* 폴리곤 경로 (월드 좌표 → 캔버스 좌표) */
function landPath(g, pts, s, dx, dy) {
  g.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const x = pts[i][0] * s - dx, y = pts[i][1] * s - dy;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath();
}

/* ---------------- 육지 캔버스(그림) + 마스크(충돌) ---------------- */
function landBuild() {
  if (LAND.ready) return LAND;
  const G = _geo();
  if (!G) return LAND;
  const s = LAND.s;
  const cw = Math.ceil(SEA.W * s), chh = Math.ceil(SEA.H * s);
  LAND.cw = cw; LAND.ch = chh;

  /* 1) 형태 캔버스 */
  const sc = document.createElement('canvas'); sc.width = cw; sc.height = chh;
  const sg = sc.getContext('2d', { willReadFrequently: true });
  sg.fillStyle = '#fff';
  sg.imageSmoothingEnabled = false;
  const polys = G.land;
  for (const L of polys) {
    landPath(sg, L.pts, s, 0, 0);
    for (const ho of (L.holes || [])) {
      const h = ho;
      sg.moveTo(h[0][0] * s, h[0][1] * s);
      for (let i = 1; i < h.length; i++) sg.lineTo(h[i][0] * s, h[i][1] * s);
      sg.closePath();
    }
    sg.fill('evenodd');
  }
  /* 항구 마을(스프라이트 알파 상단부) + 타원 바닥 — 배가 마을을 뚫지 않게 */
  const blob = [];
  for (const p of SEA.ports) {
    const h = Math.round(p.sh || (p.sw || 260) * 0.86);
    blob.push({ x: p.x, y: p.y - h * 0.30, rx: (p.sw || 260) * 0.34, ry: (p.sw || 260) * 0.22 });
  }
  sg.fillStyle = '#fff';
  for (const b of blob) {
    sg.beginPath(); sg.ellipse(b.x * s, b.y * s, b.rx * s, b.ry * s, 0, 0, TAU); sg.fill();
  }

  /* 2) 충돌 마스크 — 형태 캔버스 알파를 전체 해상도 비트로 */
  LAND.mw = SEA.W; LAND.mh = SEA.H;
  const bits = new Uint8Array(Math.ceil(SEA.W * SEA.H / 8));
  const STRIP = 256;   /* 캔버스 높이(1/2) 기준 */
  for (let y0 = 0; y0 < LAND.mh; y0 += STRIP / s) {
    const hh = Math.min(STRIP / s, LAND.mh - y0);
    const d = sg.getImageData(0, Math.floor(y0 * s), cw, Math.ceil(hh * s)).data;
    for (let yy = 0; yy < hh; yy++) {
      const sy = Math.floor(yy * s);
      const wy = y0 + yy;
      if (wy >= LAND.mh) break;
      for (let x = 0; x < LAND.mw; x++) {
        const sx = Math.floor(x * s);
        const a = d[(sy * cw + sx) * 4 + 3];
        if (a > 128) { const p = wy * LAND.mw + x; bits[p >> 3] |= 1 << (p & 7); }
      }
    }
  }
  LAND.bits = bits;

  /* 3) 색 캔버스 — 바탕 → 텍스처 → 기후(사막·나일) → 숲·평야 → 산맥 → 해안 모래 */
  const cc = document.createElement('canvas'); cc.width = cw; cc.height = chh;
  const cg = cc.getContext('2d');
  cg.imageSmoothingEnabled = false;
  const rr = mulberry(20261217);
  cg.fillStyle = '#4d7a3c'; cg.fillRect(0, 0, cw, chh);

  /* 16비트 육지 텍스처 — sea_coast 스프라이트 내륙부(숲·바위·풀)를 2×2 반전 타일로 */
  const tex = (typeof IMG !== 'undefined') ? IMG['l.sea_coast'] : null;
  if (tex && tex.complete && tex.naturalWidth) {
    try {
      const tw = Math.min(880, tex.naturalWidth), th = Math.min(300, tex.naturalHeight - 160);
      const tc = document.createElement('canvas');
      tc.width = tw * 2; tc.height = th * 2;
      const tg = tc.getContext('2d');
      tg.imageSmoothingEnabled = false;
      tg.drawImage(tex, 0, 160, tw, th, 0, 0, tw, th);
      tg.save(); tg.translate(tw * 2, 0); tg.scale(-1, 1); tg.drawImage(tex, 0, 160, tw, th, 0, 0, tw, th); tg.restore();
      tg.save(); tg.translate(0, th * 2); tg.scale(1, -1); tg.drawImage(tex, 0, 160, tw, th, 0, 0, tw, th); tg.restore();
      tg.save(); tg.translate(tw * 2, th * 2); tg.scale(-1, -1); tg.drawImage(tex, 0, 160, tw, th, 0, 0, tw, th); tg.restore();
      cg.save();
      cg.globalAlpha = .92;
      cg.fillStyle = cg.createPattern(tc, 'repeat');
      cg.fillRect(0, 0, cw, chh);
      /* 대칭 결을 깨는 두 번째 겹(위상 이동) */
      cg.globalAlpha = .38;
      cg.translate(313, 197);
      cg.fillStyle = cg.createPattern(tc, 'repeat');
      cg.fillRect(-313, -197, cw, chh);
      cg.restore();
      LAND.tex = 1;
    } catch (e) { }
  } else if (tex) {
    tex.addEventListener('load', () => { LAND.ready = false; landBuild(); }, { once: true });
  }

  /* 북유럽 침엽수 지대 — 위쪽을 어둡게 */
  const north = cg.createLinearGradient(0, 0, 0, cw * .30);
  north.addColorStop(0, 'rgba(40,72,50,.85)'); north.addColorStop(1, 'rgba(40,72,50,0)');
  cg.fillStyle = north; cg.fillRect(0, 0, cw, chh);

  /* 평야·초원 덩어리 — 숲 일변도 깨기 */
  for (let i = 0; i < 140; i++) {
    const x = rr() * cw, y = rr() * chh;
    const r = 40 + rr() * 150;
    const g2 = cg.createRadialGradient(x, y, r * .1, x, y, r);
    g2.addColorStop(0, rr() < .55 ? 'rgba(140,178,98,.55)' : 'rgba(98,142,72,.5)');
    g2.addColorStop(1, 'rgba(140,178,98,0)');
    cg.fillStyle = g2;
    cg.fillRect(x - r, y - r, r * 2, r * 2);
  }

  /* 사막(북아프리카·이집트) — 따뜻한 황토·모래 */
  if (G.desert) {
    cg.save();
    landPath(cg, G.desert, s, 0, 0);
    cg.fillStyle = '#cda969'; cg.fill();
    cg.clip();
    for (let i = 0; i < 2600; i++) {
      const x = rr() * cw, y = rr() * chh;
      cg.fillStyle = rr() < .5 ? 'rgba(228,198,140,.5)' : 'rgba(176,140,82,.42)';
      cg.fillRect(x, y, 2 + rr() * 5, 2);
    }
    /* 모래 언덕 물결 */
    cg.strokeStyle = 'rgba(196,158,96,.55)'; cg.lineWidth = 2;
    for (let i = 0; i < 90; i++) {
      const x = rr() * cw, y = chh * .45 + rr() * chh * .55;
      cg.beginPath();
      cg.moveTo(x, y);
      cg.quadraticCurveTo(x + 18, y - 7, x + 40, y);
      cg.stroke();
    }
    cg.restore();
  }
  /* 나일 강 골짜기·삼각주 */
  if (G.nile) {
    cg.save();
    cg.lineJoin = 'round'; cg.lineCap = 'round';
    cg.strokeStyle = '#6a9a4c'; cg.lineWidth = 6.5 * s * 2;
    cg.beginPath();
    for (let i = 0; i < G.nile.length; i++) {
      const x = G.nile[i][0] * s, y = G.nile[i][1] * s;
      if (i === 0) cg.moveTo(x, y); else cg.lineTo(x, y);
    }
    cg.stroke();
    if (G.nileDelta) {
      landPath(cg, G.nileDelta, s, 0, 0); cg.fillStyle = '#6a9a4c'; cg.fill();
      cg.strokeStyle = 'rgba(120,168,90,.5)'; cg.lineWidth = 2 * s;
    }
    cg.strokeStyle = '#8fc0e2'; cg.lineWidth = 2.2 * s;
    cg.beginPath();
    for (let i = 0; i < G.nile.length; i++) {
      const x = G.nile[i][0] * s, y = G.nile[i][1] * s;
      if (i === 0) cg.moveTo(x, y); else cg.lineTo(x, y);
    }
    cg.stroke();
    cg.restore();
  }
  /* 숲 결 — 사막을 뺀 유럽·스칸디나비아 */
  for (let i = 0; i < 12000; i++) {
    const x = rr() * cw, y = rr() * chh;
    const lat = G.proj.lat0 - (y / s) / G.proj.pxLat;
    if (lat < 37.0 || lat > 68) continue;
    cg.fillStyle = rr() < .55 ? 'rgba(30,64,38,.5)' : 'rgba(96,132,72,.35)';
    cg.fillRect(x, y, 1 + Math.round(rr() * 2), 1 + Math.round(rr() * 3));
  }
  /* 산맥 — 능선 위에 픽셀 삼각형 + 눈 */
  if (G.ridges) {
    for (const R of G.ridges) {
      for (let i = 0; i < R.length - 1; i++) {
        const x0 = R[i][0] * s, y0 = R[i][1] * s, x1 = R[i + 1][0] * s, y1 = R[i + 1][1] * s;
        const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 7));
        for (let k = 0; k < n; k++) {
          const t = k / n;
          const x = x0 + (x1 - x0) * t + (rr() - .5) * 7;
          const y = y0 + (y1 - y0) * t + (rr() - .5) * 7;
          const hgt = 3 + rr() * 3.4;
          cg.fillStyle = '#7c7466';
          cg.beginPath(); cg.moveTo(x - hgt, y + hgt * .7); cg.lineTo(x, y - hgt); cg.lineTo(x + hgt, y + hgt * .7); cg.closePath(); cg.fill();
          cg.fillStyle = '#5d574c';
          cg.beginPath(); cg.moveTo(x, y - hgt); cg.lineTo(x + hgt, y + hgt * .7); cg.lineTo(x, y + hgt * .7); cg.closePath(); cg.fill();
          if (hgt > 4.6) { cg.fillStyle = '#eef2f2'; cg.fillRect(x - 1, y - hgt, 2, 2); }
        }
      }
    }
  }
  /* 피라미드(기자) + 오아시스 */
  (function () {
    const px = 31.05, py = 29.95;
    const bx = (px - G.proj.lon0) * G.proj.pxLon * s, by = (G.proj.lat0 - py) * G.proj.pxLat * s;
    for (let i = 0; i < 3; i++) {
      const ox = bx + i * 15, w = 15 - i * 2.4, h = 12 - i * 1.5;
      cg.fillStyle = '#b99253';
      cg.beginPath(); cg.moveTo(ox - w, by); cg.lineTo(ox, by - h); cg.lineTo(ox + w, by); cg.closePath(); cg.fill();
      cg.fillStyle = '#dcc08c';
      cg.beginPath(); cg.moveTo(ox, by - h); cg.lineTo(ox + w, by); cg.lineTo(ox, by); cg.closePath(); cg.fill();
    }
    for (let i = 0; i < 30; i++) {
      const ax = (1 + rr() * 27 - G.proj.lon0) * G.proj.pxLon * s;
      const ay = (G.proj.lat0 - (21 + rr() * 9)) * G.proj.pxLat * s;
      cg.fillStyle = 'rgba(84,124,64,.85)';
      cg.fillRect(ax, ay, 2, 2); cg.fillRect(ax - 1, ay - 2, 4, 2);
    }
  })();
  /* 해안 모래띠 (육지 안쪽 절반만 남는다) */
  cg.save();
  cg.lineJoin = 'round';
  cg.strokeStyle = '#d9c68e'; cg.lineWidth = 8 * s * 2;
  for (const L of G.land) { landPath(cg, L.pts, s, 0, 0); cg.stroke(); }
  cg.restore();
  /* 육지 밖은 알파 0 */
  cg.globalCompositeOperation = 'destination-in';
  cg.drawImage(sc, 0, 0);
  cg.globalCompositeOperation = 'source-over';

  LAND.cv = cc;
  LAND.portBlobs = blob;
  LAND.ready = true;
  return LAND;
}

/* ---------------- 해역 마스크(1/10 해상도) — 북해·지중해 물빛 ---------------- */
const SEA_TINT = {
  north: [[-6.5, 50.4], [-6.2, 61.5], [2.0, 63.6], [13.6, 63.2], [13.6, 58.6], [30.6, 60.6],
    [30.6, 54.8], [13.0, 53.9], [8.0, 53.3], [2.0, 50.3], [-6.5, 50.4]],
  med: [[-5.5, 36.15], [-5.0, 35.3], [-1.0, 34.6], [2.0, 35.4], [6.0, 36.4], [9.0, 36.2],
    [11.0, 37.0], [13.0, 36.6], [15.0, 35.6], [17.0, 34.4], [19.0, 33.4], [21.5, 32.6],
    [24.0, 31.6], [27.0, 31.2], [30.0, 30.8], [33.0, 31.2], [35.0, 32.0], [36.2, 34.0],
    [36.6, 36.2], [35.0, 37.2], [32.0, 36.9], [29.0, 36.6], [27.0, 37.0], [25.0, 36.2],
    [23.0, 36.4], [21.0, 37.4], [19.0, 39.0], [16.0, 42.0], [13.0, 45.0], [10.5, 44.0],
    [8.0, 43.4], [5.0, 42.6], [3.0, 40.6], [0.0, 39.0], [-2.0, 37.0], [-4.5, 36.4]]
};
function seaTintBuild() {
  if (LAND.seas) return;
  const G = _geo(); if (!G) return;
  const s = LAND.seaS;
  const w = Math.ceil(SEA.W * s), h = Math.ceil(SEA.H * s);
  LAND.seaW = w; LAND.seaH = h;
  const mk = (poly, color) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.fillStyle = color || '#fff';
    g.beginPath();
    for (let i = 0; i < poly.length; i++) {
      const x = ((poly[i][0] - G.proj.lon0) * G.proj.pxLon) * s;
      const y = ((G.proj.lat0 - poly[i][1]) * G.proj.pxLat) * s;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath(); g.fill();
    /* 육지는 빼고 — 해역만 */
    g.globalCompositeOperation = 'destination-out';
    for (const L of G.land) {
      g.beginPath();
      for (let i = 0; i < L.pts.length; i++) {
        const x = L.pts[i][0] * s, y = L.pts[i][1] * s;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.closePath();
      for (const ho of (L.holes || [])) {
        g.moveTo(ho[0][0] * s, ho[0][1] * s);
        for (let i = 1; i < ho.length; i++) g.lineTo(ho[i][0] * s, ho[i][1] * s);
        g.closePath();
      }
      g.fill('evenodd');
    }
    g.globalCompositeOperation = 'source-over';
    /* 큰 흐림 — 직선 칼자국 없이 부드러운 물빛 경계 */
    const b = document.createElement('canvas'); b.width = w; b.height = h;
    const bg2 = b.getContext('2d');
    try { bg2.filter = 'blur(7px)'; } catch (e) { }
    bg2.drawImage(c, 0, 0);
    return b;
  };
  LAND.seas = { north: mk(SEA_TINT.north, '#5c7788'), med: mk(SEA_TINT.med, '#2a9cb8') };
  /* 해역 가중치 맵(1/20) — 화면 중심이 어느 바다인지 값싸게 조회 */
  function weight(cv) {
    const tw = Math.max(1, Math.round(SEA.W / 20)), th = Math.max(1, Math.round(SEA.H / 20));
    const t = document.createElement('canvas'); t.width = tw; t.height = th;
    const g = t.getContext('2d', { willReadFrequently: true });
    g.drawImage(cv, 0, 0, tw, th);
    const d = g.getImageData(0, 0, tw, th).data;
    const a = new Float32Array(tw * th);
    for (let i = 0; i < tw * th; i++) a[i] = d[i * 4 + 3] / 255;
    return { a: a, w: tw, h: th };
  }
  LAND.regN = weight(LAND.seas.north);
  LAND.regM = weight(LAND.seas.med);
}

/* 해역 가중치 — north / med (0~1) */
function seaRegionAt(x, y) {
  const out = { north: 0, med: 0 };
  if (typeof LAND === 'undefined' || !LAND.regN) return out;
  const pick = (R) => {
    if (!R) return 0;
    const gx = Math.max(0, Math.min(R.w - 1, Math.floor(x / 20)));
    const gy = Math.max(0, Math.min(R.h - 1, Math.floor(y / 20)));
    return R.a[gy * R.w + gx] || 0;
  };
  out.north = pick(LAND.regN);
  out.med = pick(LAND.regM);
  return out;
}
