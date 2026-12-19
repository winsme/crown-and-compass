/* =========================================================================
   32 — M4 조선소: 선박 개조 5슬롯 · 외형 커스텀 4종(돛 문양·선체 도색·선수상·깃발)
   · 개조(5슬롯 × Lv.1~3)는 배 클래스마다 따로 적용되고 즉시 능력치에 반영된다.
   · 외형은 능력치 영향 없음 — 대양 항해·플리머스/런던 정박 배·미리보기·해전에 실시간 반영.
   · 스프라이트 위에 캔버스 팔레트/틴트 합성 + 문양·선수상·깃발을 미리 구워 캐시한다.
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* =========================================================================
   1. 외형 데이터 — 돛 문양 8 · 선체 도색 7(원래색+6색) · 선수상 6 · 깃발 문장
   ========================================================================= */
const SHIP_PAINTS = [
  { id: 'orig', ko: '원래색', en: 'Original', price: 0, color: null },
  { id: 'black', ko: '흑', en: 'Black', price: 1200, color: '#3b3f48' },
  { id: 'ochre', ko: '황토', en: 'Ochre', price: 1400, color: '#bf8a44' },
  { id: 'red', ko: '적', en: 'Red', price: 1600, color: '#8e2a24' },
  { id: 'blue', ko: '청', en: 'Blue', price: 1800, color: '#2a558a' },
  { id: 'green', ko: '녹', en: 'Green', price: 2000, color: '#356b3f' },
  { id: 'white', ko: '백', en: 'White', price: 2600, color: '#e9e2d2' },
];
const SHIP_SAILS = [
  { id: 'none', ko: '무', en: 'None', price: 0 },
  { id: 'anchor', ko: '닻', en: 'Anchor', price: 800 },
  { id: 'star', ko: '별', en: 'Star', price: 1000 },
  { id: 'wave', ko: '물결', en: 'Wave', price: 1400 },
  { id: 'compass', ko: '나침반', en: 'Compass', price: 1800 },
  { id: 'crown', ko: '왕관', en: 'Crown', price: 2600 },
  { id: 'dragon', ko: '용', en: 'Dragon', price: 3800 },
  { id: 'flame', ko: '불꽃', en: 'Flame', price: 4800 },
];
const SHIP_FIGURES = [
  { id: 'none', ko: '없음', en: 'None', price: 0 },
  { id: 'crane', ko: '학', en: 'Crane', price: 2400 },
  { id: 'sea_god', ko: '해신', en: 'Sea god', price: 2800 },
  { id: 'lion', ko: '사자', en: 'Lion', price: 3400 },
  { id: 'sea_serpent', ko: '바다뱀', en: 'Sea serpent', price: 4000 },
  { id: 'golden_fish', ko: '황금물고기', en: 'Golden fish', price: 5200 },
];
const SHIP_FLAGS = [
  { id: 'hawk', ko: '호크 가문', en: 'House Hawk', price: 0, field: '#1c2f57' },
  { id: 'merchant', ko: '상단 문장', en: 'Merchant guild', price: 1000, field: '#1c4a35' },
  { id: 'navy', ko: '해군 문장', en: 'Royal Navy', price: 1400, field: '#efe4c6' },
  { id: 'royal', ko: '왕실 문장', en: 'Royal standard', price: 1800, field: '#7c1822' },
  { id: 'royal_merchant', ko: '왕실·상단 문장', en: 'Crown & guild', price: 2800, field: '#56315d' },
];
const SHIP_LOOK_KINDS = { paint: SHIP_PAINTS, sail: SHIP_SAILS, figure: SHIP_FIGURES, flag: SHIP_FLAGS };
function shipLookList(kind) { return SHIP_LOOK_KINDS[kind] || []; }
function shipLookDef(kind, id) {
  const arr = SHIP_LOOK_KINDS[kind] || [];
  for (const d of arr) if (d.id === id) return d;
  return null;
}
function shipLookDefault(kind) {
  if (kind === 'paint') return 'orig';
  if (kind === 'sail') return 'none';
  if (kind === 'figure') return 'none';
  return 'hawk';
}
function shipLookNow() {
  if (!S.shipLook || typeof S.shipLook !== 'object') S.shipLook = {};
  for (const k of ['paint', 'sail', 'figure', 'flag']) {
    if (!shipLookDef(k, S.shipLook[k])) S.shipLook[k] = shipLookDefault(k);
  }
  return S.shipLook;
}
function shipLookOwned(kind, id) {
  const def = shipLookDef(kind, id); if (!def) return false;
  if (!def.price) return true;
  const o = S.shipLookOwned && S.shipLookOwned[kind];
  return !!(o && o[id]);
}
function shipLookName(kind, id) {
  const def = shipLookDef(kind, id); if (!def) return '';
  return LANG === 'en' ? def.en : def.ko;
}
function buyShipLook(kind, id) {
  const def = shipLookDef(kind, id); if (!def) return false;
  const look = shipLookNow();
  const nm = shipLookName(kind, id);
  if (!shipLookOwned(kind, id)) {
    if (S.gold < def.price) { toast(T('금화가 부족합니다 — ' + num(def.price) + ' G 필요', 'Not enough gold — ' + num(def.price) + ' G needed')); return false; }
    S.gold -= def.price;
    if (!S.shipLookOwned[kind] || typeof S.shipLookOwned[kind] !== 'object') S.shipLookOwned[kind] = {};
    S.shipLookOwned[kind][id] = true;
    S.shipLook[kind] = id;
    shipM4Save();
    if (typeof syncHUD === 'function') syncHUD();
    if (typeof sfx === 'function') sfx('coin', .4);
    toast(T(nm + ' 구매 · 장착 — ' + num(def.price) + ' G', nm + ' bought & equipped — ' + num(def.price) + ' G'), 2200);
    return 'buy';
  }
  if (look[kind] === id) return 'equip';
  S.shipLook[kind] = id;
  shipM4Save();
  if (typeof sfx === 'function') sfx('click', .3);
  toast(T(nm + ' 장착', nm + ' equipped'), 1500);
  return 'equip';
}

/* =========================================================================
   2. 개조 5슬롯 구매 · 선박 건조 구매
   ========================================================================= */
function buyShipMod(slot) {
  const d = SHIP_M4_MOD_BY_KEY[slot]; if (!d) return false;
  const m = shipModsOf();
  const lv = m[slot] || 0;
  if (lv >= 3) return false;
  const cost = d.costs[lv];
  if (S.gold < cost) { toast(T('금화가 부족합니다 — ' + num(cost) + ' G 필요', 'Not enough gold — ' + num(cost) + ' G needed')); return false; }
  S.gold -= cost;
  m[slot] = lv + 1;
  shipM4RefreshStats();
  shipM4Save();
  if (typeof sfx === 'function') sfx('coin', .45);
  const nm = LANG === 'en' ? d.en : d.ko;
  toast(T(nm + ' Lv.' + (lv + 1) + ' — ' + num(cost) + ' G', nm + ' Lv.' + (lv + 1) + ' — ' + num(cost) + ' G'), 2000);
  return true;
}
function buyShipClass(key) {
  if (!SHIP_BY_KEY[key]) return false;
  if (shipIsOwned(key)) return setShipClass(key, true);
  const price = shipClassPrice(key);
  if (S.gold < price) { toast(T('금화가 부족합니다 — ' + num(price) + ' G 필요', 'Not enough gold — ' + num(price) + ' G needed')); return false; }
  if (typeof trCargoUsed === 'function' && trCargoUsed() > shipCargoMaxFor(key)) {
    toast(T('화물이 너무 많아 ' + shipClassName(key) + '로는 갈아탈 수 없습니다 (화물칸 ' + shipCargoMaxFor(key) + '칸)',
      'Too much cargo to board the ' + shipClassName(key) + ' (hold ' + shipCargoMaxFor(key) + ')'));
    return false;
  }
  S.gold -= price;
  if (!S.shipOwned || typeof S.shipOwned !== 'object') S.shipOwned = {};
  S.shipOwned[key] = true;
  S.shipClass = key;
  applyShipStats(key);
  shipM4Save();
  try { localStorage.setItem('cac.ship', key); } catch (e) { }
  if (typeof sfx === 'function') sfx('coin', .5);
  if (typeof syncHUD === 'function') syncHUD();
  toast(T(shipClassName(key) + ' 건조 완공 — ' + num(price) + ' G · 바로 갈아탔습니다', shipClassName(key) + ' built — ' + num(price) + ' G · you board her at once'), 2400);
  return true;
}

/* =========================================================================
   3. 스프라이트 합성 — 선체 도색 · 돛 문양 · 선수상 · 깃발
   ========================================================================= */
/* 스프라이트별 장식 위치(비율). sail: 돛 문양 중심·반지름(폭 기준), fig: 선수상, flag: 돛대 꼭대기 깃발 */
const SHIP_ART = {
  bark: { sail: { cx: 0.47, cy: 0.44, r: 0.30 }, fig: { x: 0.49, y: 0.088, s: 0.17 }, flag: { x: 0.505, y: 0.006, s: 0.34 } },
  caravel: { sail: { cx: 0.46, cy: 0.34, r: 0.29 }, fig: { x: 0.47, y: 0.088, s: 0.15 }, flag: { x: 0.468, y: 0.010, s: 0.25 } },
  frigate: { sail: { cx: 0.50, cy: 0.37, r: 0.42 }, fig: { x: 0.50, y: 0.076, s: 0.15 }, flag: { x: 0.495, y: 0.006, s: 0.22 } },
  galleon: { sail: { cx: 0.50, cy: 0.40, r: 0.42 }, fig: { x: 0.50, y: 0.078, s: 0.15 }, flag: { x: 0.498, y: 0.008, s: 0.21 } },
  ship_of_line: { sail: { cx: 0.50, cy: 0.41, r: 0.44 }, fig: { x: 0.50, y: 0.070, s: 0.13 }, flag: { x: 0.494, y: 0.004, s: 0.20 } },
  player: { sail: { cx: 0.45, cy: 0.53, r: 0.29 }, fig: { x: 0.925, y: 0.70, s: 0.085 }, flag: { rect: [0.418, 0.112, 0.158, 0.082] } },
};
const _shipMaskCache = {};
const _shipArtCache = new Map();
function _shipBaseImg(key) { return key === 'player' ? IMG['s.player'] : IMG['s.' + key]; }
function _shipArtDimensions(img) { return { w: img.naturalWidth || img.width || 0, h: img.naturalHeight || img.height || 0 }; }
function _shipIsCream(r, g, b) { return r > 140 && g > 120 && b > 80 && (r - g) < 36 && (g - b) < 65 && (r - b) < 95; }
function _shipIsWood(r, g, b) { return !_shipIsCream(r, g, b) && r > 58 && (r - b) > 26 && (r - g) > 10 && (g - b) > -14; }
function _shipMasks(key, img) {
  const dim = _shipArtDimensions(img);
  const hit = _shipMaskCache[key];
  if (hit && hit.img === img && hit.w === dim.w && hit.h === dim.h) return hit;
  const w = dim.w, h = dim.h;
  const mc = document.createElement('canvas'); mc.width = w; mc.height = h;
  const mg = mc.getContext('2d'); mg.drawImage(img, 0, 0);
  let base = null, pdata = null;
  try { base = mg.getImageData(0, 0, w, h); } catch (e) { base = null; }
  const sc = document.createElement('canvas'); sc.width = w; sc.height = h;
  const sg = sc.getContext('2d');
  if (base) {
    pdata = base.data;
    const sdata = sg.createImageData(w, h);
    const sd = sdata.data;
    for (let i = 0; i < pdata.length; i += 4) {
      const a = pdata[i + 3]; if (a < 100) continue;
      const r = pdata[i], g = pdata[i + 1], b = pdata[i + 2];
      if (_shipIsCream(r, g, b)) { sd[i] = 255; sd[i + 1] = 255; sd[i + 2] = 255; sd[i + 3] = 255; }
    }
    sg.putImageData(sdata, 0, 0);
  }
  const M = { img: img, w: w, h: h, base: base ? new Uint8ClampedArray(pdata) : null, sail: sc };
  _shipMaskCache[key] = M;
  return M;
}

/* ---- 돛 문양 도형 (중심 0,0 반지름 R) ---- */
function drawSailEmblemShapes(g, id, R) {
  const ink = '#5a1a12';
  g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
  const lw = Math.max(2, R * 0.20);
  if (id === 'anchor') {
    g.lineWidth = lw;
    g.beginPath(); g.arc(0, -0.62 * R, 0.17 * R, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(0, -0.45 * R); g.lineTo(0, 0.66 * R); g.stroke();
    g.beginPath(); g.moveTo(-0.36 * R, -0.18 * R); g.lineTo(0.36 * R, -0.18 * R); g.stroke();
    g.lineWidth = lw * 0.9;
    g.beginPath();
    g.moveTo(-0.56 * R, 0.20 * R); g.quadraticCurveTo(-0.52 * R, 0.72 * R, 0, 0.72 * R);
    g.quadraticCurveTo(0.52 * R, 0.72 * R, 0.56 * R, 0.20 * R); g.stroke();
    g.beginPath();
    g.moveTo(-0.56 * R, 0.20 * R); g.lineTo(-0.40 * R, 0.36 * R);
    g.moveTo(0.56 * R, 0.20 * R); g.lineTo(0.40 * R, 0.36 * R); g.stroke();
  } else if (id === 'star') {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = (i % 2) ? R * 0.42 : R;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath(); g.fill();
  } else if (id === 'wave') {
    g.lineWidth = lw;
    for (let k = -1; k <= 1; k++) {
      const y = k * 0.34 * R;
      g.beginPath();
      g.moveTo(-0.78 * R, y);
      g.bezierCurveTo(-0.5 * R, y - 0.26 * R, -0.25 * R, y - 0.26 * R, 0, y);
      g.bezierCurveTo(0.25 * R, y + 0.26 * R, 0.5 * R, y + 0.26 * R, 0.78 * R, y);
      g.stroke();
    }
  } else if (id === 'compass') {
    g.lineWidth = lw * 0.85;
    g.beginPath(); g.arc(0, 0, 0.68 * R, 0, Math.PI * 2); g.stroke();
    g.beginPath();
    g.moveTo(0, -1 * R); g.lineTo(0.20 * R, 0); g.lineTo(1 * R, 0); g.lineTo(0.20 * R, 0);
    g.lineTo(0, 1 * R); g.lineTo(-0.20 * R, 0); g.lineTo(-1 * R, 0); g.lineTo(-0.20 * R, 0);
    g.closePath(); g.fill();
  } else if (id === 'crown') {
    g.beginPath();
    g.moveTo(-0.56 * R, 0.34 * R); g.lineTo(-0.66 * R, -0.36 * R); g.lineTo(-0.30 * R, -0.02 * R);
    g.lineTo(0, -0.56 * R); g.lineTo(0.30 * R, -0.02 * R); g.lineTo(0.66 * R, -0.36 * R);
    g.lineTo(0.56 * R, 0.34 * R); g.closePath(); g.fill();
    g.fillRect(-0.60 * R, 0.42 * R, 1.20 * R, 0.20 * R);
  } else if (id === 'flame') {
    g.beginPath();
    g.moveTo(0, 0.78 * R);
    g.bezierCurveTo(-0.58 * R, 0.56 * R, -0.52 * R, -0.08 * R, -0.18 * R, -0.44 * R);
    g.bezierCurveTo(-0.16 * R, -0.16 * R, 0.02 * R, -0.30 * R, 0.06 * R, -0.78 * R);
    g.bezierCurveTo(0.44 * R, -0.38 * R, 0.62 * R, 0.32 * R, 0, 0.78 * R);
    g.closePath(); g.fill();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.moveTo(0, 0.46 * R);
    g.bezierCurveTo(-0.24 * R, 0.34 * R, -0.18 * R, 0.02 * R, 0.02 * R, -0.12 * R);
    g.bezierCurveTo(0.16 * R, 0.1 * R, 0.22 * R, 0.30 * R, 0, 0.46 * R);
    g.closePath(); g.fill();
    g.globalCompositeOperation = 'source-over';
  } else if (id === 'dragon') {
    g.lineWidth = lw * 1.35;
    g.beginPath();
    g.moveTo(-0.72 * R, 0.42 * R);
    g.bezierCurveTo(-0.26 * R, 0.62 * R, -0.42 * R, 0.02 * R, -0.06 * R, 0.02 * R);
    g.bezierCurveTo(0.34 * R, 0.02 * R, 0.06 * R, 0.52 * R, 0.36 * R, 0.36 * R);
    g.stroke();
    g.beginPath();
    g.moveTo(-0.08 * R, -0.02 * R); g.lineTo(-0.52 * R, -0.62 * R); g.lineTo(-0.02 * R, -0.38 * R);
    g.lineTo(0.20 * R, -0.70 * R); g.lineTo(0.30 * R, -0.30 * R); g.closePath(); g.fill();
    g.beginPath();
    g.moveTo(0.30 * R, -0.30 * R); g.lineTo(0.80 * R, -0.58 * R); g.lineTo(0.66 * R, -0.14 * R);
    g.lineTo(0.42 * R, -0.06 * R); g.closePath(); g.fill();
    g.fillStyle = '#efe2bd'; g.beginPath(); g.arc(0.55 * R, -0.38 * R, 0.055 * R, 0, Math.PI * 2); g.fill();
    g.fillStyle = ink;
    g.beginPath(); g.moveTo(-0.72 * R, 0.42 * R); g.lineTo(-0.88 * R, 0.22 * R); g.lineTo(-0.80 * R, 0.56 * R); g.closePath(); g.fill();
  }
}

/* ---- 깃발 문장 ---- */
function drawSmallCrown(g, R, col) {
  g.fillStyle = col;
  g.beginPath();
  const r = R / 100;
  g.moveTo(-56 * r, 34 * r); g.lineTo(-66 * r, -36 * r); g.lineTo(-30 * r, -2 * r);
  g.lineTo(0, -56 * r); g.lineTo(30 * r, -2 * r); g.lineTo(66 * r, -36 * r);
  g.lineTo(56 * r, 34 * r); g.closePath(); g.fill();
  g.fillRect(-60 * r, 42 * r, 120 * r, 20 * r);
}
function drawCrestGlyph(g, id, cx, cy, r) {
  g.save(); g.translate(cx, cy);
  if (id === 'hawk') {
    g.fillStyle = '#efe2bd';
    g.beginPath();
    g.moveTo(0, 0.55 * r);
    g.quadraticCurveTo(-0.78 * r, 0.12 * r, -0.56 * r, -0.58 * r);
    g.quadraticCurveTo(-0.26 * r, -0.12 * r, 0, 0.02 * r);
    g.quadraticCurveTo(0.26 * r, -0.12 * r, 0.56 * r, -0.58 * r);
    g.quadraticCurveTo(0.78 * r, 0.12 * r, 0, 0.55 * r);
    g.closePath(); g.fill();
    g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(0, 0.42 * r, 0.14 * r, 0, Math.PI * 2); g.fill();
  } else if (id === 'merchant') {
    g.strokeStyle = '#f2c14e'; g.fillStyle = '#f2c14e';
    g.lineWidth = Math.max(1.5, r * 0.16); g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, -0.6 * r); g.lineTo(0, 0.55 * r); g.stroke();
    g.beginPath(); g.moveTo(-0.6 * r, -0.3 * r); g.lineTo(0.6 * r, -0.3 * r); g.stroke();
    g.beginPath(); g.arc(-0.46 * r, 0.12 * r, 0.16 * r, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(0.46 * r, 0.12 * r, 0.16 * r, 0, Math.PI * 2); g.fill();
  } else if (id === 'navy') {
    g.fillStyle = '#a3261f';
    g.fillRect(-0.14 * r, -0.62 * r, 0.28 * r, 1.24 * r);
    g.fillRect(-0.62 * r, -0.14 * r, 1.24 * r, 0.28 * r);
  } else if (id === 'royal') {
    drawSmallCrown(g, r * 0.9, '#f2c14e');
  } else if (id === 'royal_merchant') {
    g.fillStyle = '#f2c14e';
    g.fillRect(-0.5 * r, -0.5 * r, 0.5 * r, 0.5 * r);
    g.fillRect(0, 0, 0.5 * r, 0.5 * r);
    drawSmallCrown(g, r * 0.66, '#fff1c8');
  }
  g.restore();
}
function drawFlagShape(g, flagId, x, y, fw, fh) {
  const def = shipLookDef('flag', flagId) || SHIP_FLAGS[0];
  g.save();
  g.beginPath();
  g.moveTo(x, y + fh * 0.04);
  g.lineTo(x + fw, y + fh * 0.10);
  g.lineTo(x + fw * 0.78, y + fh * 0.5);
  g.lineTo(x + fw, y + fh * 0.90);
  g.lineTo(x, y + fh * 0.96);
  g.closePath();
  g.fillStyle = def.field; g.fill();
  g.save(); g.clip();
  drawCrestGlyph(g, def.id, x + fw * 0.46, y + fh * 0.5, Math.min(fw, fh) * 0.44);
  g.restore();
  g.lineWidth = Math.max(1.2, fh * 0.10);
  g.strokeStyle = '#2a160c'; g.stroke();
  g.restore();
}

/* ---- 선수상(피규어헤드) ---- */
function drawFigureShape(g, id, x, y, R) {
  g.save(); g.translate(x, y);
  g.lineCap = 'round'; g.lineJoin = 'round';
  const ol = '#2a160c';
  if (id === 'sea_god') {
    const path = () => {
      g.beginPath(); g.moveTo(0, 0.88 * R); g.lineTo(0, -0.62 * R); g.stroke();
      g.beginPath(); g.moveTo(-0.52 * R, -0.14 * R); g.quadraticCurveTo(-0.54 * R, -0.60 * R, -0.30 * R, -0.74 * R); g.stroke();
      g.beginPath(); g.moveTo(0.52 * R, -0.14 * R); g.quadraticCurveTo(0.54 * R, -0.60 * R, 0.30 * R, -0.74 * R); g.stroke();
      g.beginPath(); g.moveTo(-0.58 * R, -0.16 * R); g.lineTo(0.58 * R, -0.16 * R); g.stroke();
    };
    g.strokeStyle = ol; g.lineWidth = R * 0.38; path();
    g.strokeStyle = '#f2c14e'; g.lineWidth = R * 0.20; path();
  } else if (id === 'lion') {
    g.fillStyle = ol;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      const a1 = a - 0.22, a2 = a + 0.22;
      g.beginPath();
      g.moveTo(Math.cos(a1) * R * 0.62, Math.sin(a1) * R * 0.62);
      g.lineTo(Math.cos(a) * R * 1.06, Math.sin(a) * R * 1.06);
      g.lineTo(Math.cos(a2) * R * 0.62, Math.sin(a2) * R * 0.62);
      g.closePath(); g.fill();
    }
    g.fillStyle = '#d99a2b';
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      const a1 = a - 0.18, a2 = a + 0.18;
      g.beginPath();
      g.moveTo(Math.cos(a1) * R * 0.58, Math.sin(a1) * R * 0.58);
      g.lineTo(Math.cos(a) * R * 0.94, Math.sin(a) * R * 0.94);
      g.lineTo(Math.cos(a2) * R * 0.58, Math.sin(a2) * R * 0.58);
      g.closePath(); g.fill();
    }
    g.fillStyle = ol; g.beginPath(); g.arc(0, 0, R * 0.60, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(0, 0, R * 0.52, 0, Math.PI * 2); g.fill();
    g.fillStyle = ol;
    g.beginPath(); g.arc(-0.20 * R, -0.10 * R, 0.075 * R, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(0.20 * R, -0.10 * R, 0.075 * R, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(-0.10 * R, 0.16 * R); g.lineTo(0.10 * R, 0.16 * R); g.lineTo(0, 0.30 * R); g.closePath(); g.fill();
  } else if (id === 'sea_serpent') {
    const path = () => {
      g.beginPath();
      g.moveTo(-0.72 * R, 0.50 * R);
      g.bezierCurveTo(-0.30 * R, 0.80 * R, -0.52 * R, -0.10 * R, -0.06 * R, -0.10 * R);
      g.bezierCurveTo(0.42 * R, -0.10 * R, 0.06 * R, 0.44 * R, 0.42 * R, 0.16 * R);
      g.stroke();
    };
    g.strokeStyle = ol; g.lineWidth = R * 0.48; path();
    g.strokeStyle = '#3f8f4a'; g.lineWidth = R * 0.30; path();
    g.fillStyle = ol;
    g.beginPath(); g.moveTo(0.32 * R, 0.06 * R); g.lineTo(0.92 * R, -0.46 * R); g.lineTo(0.60 * R, 0.36 * R); g.closePath(); g.fill();
    g.fillStyle = '#5fbf6a';
    g.beginPath(); g.moveTo(0.40 * R, 0.06 * R); g.lineTo(0.80 * R, -0.32 * R); g.lineTo(0.58 * R, 0.24 * R); g.closePath(); g.fill();
    g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(0.66 * R, -0.22 * R, 0.05 * R, 0, Math.PI * 2); g.fill();
  } else if (id === 'crane') {
    g.fillStyle = ol;
    g.beginPath(); g.ellipse(0, 0.16 * R, 0.52 * R, 0.32 * R, -0.35, 0, Math.PI * 2); g.fill();
    g.lineWidth = R * 0.30; g.strokeStyle = ol; g.beginPath(); g.moveTo(0.20 * R, -0.02 * R); g.quadraticCurveTo(0.46 * R, -0.50 * R, 0.16 * R, -0.72 * R); g.stroke();
    g.beginPath(); g.arc(0.14 * R, -0.76 * R, 0.16 * R, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f4efe2';
    g.beginPath(); g.ellipse(0, 0.16 * R, 0.44 * R, 0.25 * R, -0.35, 0, Math.PI * 2); g.fill();
    g.lineWidth = R * 0.16; g.strokeStyle = '#f4efe2';
    g.beginPath(); g.moveTo(0.20 * R, -0.02 * R); g.quadraticCurveTo(0.46 * R, -0.50 * R, 0.16 * R, -0.72 * R); g.stroke();
    g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(0.14 * R, -0.76 * R, 0.12 * R, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d43a2e'; g.beginPath(); g.arc(0.14 * R, -0.88 * R, 0.07 * R, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e0a135';
    g.beginPath(); g.moveTo(0.24 * R, -0.78 * R); g.lineTo(0.56 * R, -0.70 * R); g.lineTo(0.24 * R, -0.66 * R); g.closePath(); g.fill();
  } else if (id === 'golden_fish') {
    g.fillStyle = ol;
    g.beginPath(); g.ellipse(0, 0, 0.56 * R, 0.34 * R, -0.25, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(-0.42 * R, 0.14 * R); g.lineTo(-0.96 * R, -0.20 * R); g.lineTo(-0.82 * R, 0.44 * R); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(0.05 * R, -0.30 * R); g.lineTo(0.20 * R, -0.64 * R); g.lineTo(0.36 * R, -0.24 * R); g.closePath(); g.fill();
    g.fillStyle = '#f2c14e';
    g.beginPath(); g.ellipse(0, 0, 0.48 * R, 0.27 * R, -0.25, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(-0.36 * R, 0.14 * R); g.lineTo(-0.84 * R, -0.12 * R); g.lineTo(-0.74 * R, 0.36 * R); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(0.05 * R, -0.26 * R); g.lineTo(0.18 * R, -0.52 * R); g.lineTo(0.30 * R, -0.22 * R); g.closePath(); g.fill();
    g.fillStyle = '#fff1c8'; g.beginPath(); g.ellipse(0.22 * R, -0.16 * R, 0.10 * R, 0.05 * R, -0.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = ol; g.beginPath(); g.arc(0.34 * R, -0.10 * R, 0.06 * R, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

function _shipPaintEmblem(g, key, sailId, M) {
  const art = SHIP_ART[key]; if (!art || !art.sail) return;
  const w = M.w, h = M.h;
  const cx = art.sail.cx * w, cy = art.sail.cy * h, R = art.sail.r * w;
  const em = document.createElement('canvas'); em.width = w; em.height = h;
  const eg = em.getContext('2d');
  eg.save(); eg.translate(cx, cy); drawSailEmblemShapes(eg, sailId, R); eg.restore();
  eg.globalCompositeOperation = 'destination-in';
  eg.drawImage(M.sail, 0, 0);
  g.save(); g.globalAlpha = 0.92; g.drawImage(em, 0, 0); g.restore();
}
function _shipPaintFigure(g, key, figId, M) {
  const art = SHIP_ART[key]; if (!art || !art.fig) return;
  const w = M.w, h = M.h;
  drawFigureShape(g, figId, art.fig.x * w, art.fig.y * h, art.fig.s * w);
}
function _shipPaintFlag(g, key, flagId, M) {
  const art = SHIP_ART[key]; if (!art || !art.flag) return;
  const w = M.w, h = M.h;
  if (art.flag.rect) {
    const rc = art.flag.rect;
    drawFlagShape(g, flagId, rc[0] * w, rc[1] * h, rc[2] * w, rc[3] * h);
  } else {
    const fw = art.flag.s * w, fh = fw * 0.62;
    const fx = art.flag.x * w, fy = art.flag.y * h;
    // 짧은 깃대
    g.save(); g.strokeStyle = '#2a160c'; g.lineWidth = Math.max(1.5, w * 0.02);
    g.beginPath(); g.moveTo(fx, fy + fh * 0.9); g.lineTo(fx, fy - fh * 0.12); g.stroke(); g.restore();
    drawFlagShape(g, flagId, fx, fy, fw, fh);
  }
}

function shipLookCanvas(key, look) {
  const img = _shipBaseImg(key);
  if (!img || !img.complete || !img.naturalWidth) return null;
  const lk = look || shipLookNow();
  const ck = key + '|' + lk.paint + '|' + lk.sail + '|' + lk.figure + '|' + lk.flag;
  const hit = _shipArtCache.get(ck);
  if (hit) return hit;
  const M = _shipMasks(key, img);
  const w = M.w, h = M.h;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  const paint = shipLookDef('paint', lk.paint);
  if (paint && paint.color && M.base) {
    const out = g.createImageData(w, h);
    const src = M.base, dst = out.data;
    const pc = paint.color;
    const pr = parseInt(pc.slice(1, 3), 16), pg = parseInt(pc.slice(3, 5), 16), pb = parseInt(pc.slice(5, 7), 16);
    for (let i = 0; i < src.length; i += 4) {
      const a = src[i + 3]; if (a < 100) continue;
      const r = src[i], gg = src[i + 1], b = src[i + 2];
      if (_shipIsWood(r, gg, b)) {
        const L = (0.3 * r + 0.59 * gg + 0.11 * b) / 255;
        const f = clamp(L / 0.42, 0.25, 1.65);
        dst[i] = clamp(Math.round(pr * f * 0.86 + r * 0.14), 0, 255);
        dst[i + 1] = clamp(Math.round(pg * f * 0.86 + gg * 0.14), 0, 255);
        dst[i + 2] = clamp(Math.round(pb * f * 0.86 + b * 0.14), 0, 255);
        dst[i + 3] = a;
      } else {
        dst[i] = r; dst[i + 1] = gg; dst[i + 2] = b; dst[i + 3] = a;
      }
    }
    g.putImageData(out, 0, 0);
  } else {
    g.drawImage(img, 0, 0);
  }
  if (lk.sail && lk.sail !== 'none') _shipPaintEmblem(g, key, lk.sail, M);
  if (lk.figure && lk.figure !== 'none') _shipPaintFigure(g, key, lk.figure, M);
  if (lk.flag) _shipPaintFlag(g, key, lk.flag, M);
  if (_shipArtCache.size > 80) _shipArtCache.clear();
  _shipArtCache.set(ck, cv);
  return cv;
}

/* 대양·플리머스·미리보기 공용 그리기 — drawClassShip 이 이 함수로 위임한다 */
function shipDrawOn(g, key, x, y, a, opt) {
  const c = SHIP_BY_KEY[key] || SHIP_BY_KEY.caravel;
  const im = _shipBaseImg(c.key);
  if (!im || !im.complete || !im.naturalWidth) return false;
  const src = (typeof shipLookCanvas === 'function' && typeof shipLookNow === 'function')
    ? (shipLookCanvas(c.key, shipLookNow()) || im) : im;
  const o = opt || {};
  const sc = (o.len || SEA_SHIP_LEN) / c.px[1];
  const w = c.px[0] * sc, h = c.px[1] * sc;
  g.save();
  g.translate(x, y);
  g.rotate(a + Math.PI / 2 + (o.bob == null ? Math.sin(performance.now() / 900) * 0.02 : o.bob));
  g.imageSmoothingEnabled = false;
  g.drawImage(src, -w * c.pivot[0], -h * c.pivot[1], w, h);
  g.restore();
  return true;
}

/* =========================================================================
   4. 미리보기 캔버스 (시트 상단 고정 — 바꾸는 즉시 갱신)
   ========================================================================= */
function shipPrevHTML(caption) {
  return '<div class="shprev">' +
    '<canvas id="shipPrevCv" width="1168" height="600"></canvas>' +
    '<div class="shprev-cap">' + (caption || '') + '</div>' +
    '</div>';
}
function drawShipPreview() {
  const cvp = document.getElementById('shipPrevCv'); if (!cvp) return;
  const g = cvp.getContext('2d'); const W = cvp.width, H = cvp.height;
  g.save();
  const grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, '#17466f'); grd.addColorStop(0.55, '#0d3054'); grd.addColorStop(1, '#071d38');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  /* 잔물결 */
  g.globalAlpha = 0.17; g.strokeStyle = '#bfe6ff'; g.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const yy = H * (0.14 + i * 0.125);
    g.beginPath();
    for (let x = 0; x <= W; x += 18) {
      const y2 = yy + Math.sin(x * 0.017 + i * 1.7) * 7;
      if (x === 0) g.moveTo(x, y2); else g.lineTo(x, y2);
    }
    g.stroke();
  }
  g.globalAlpha = 1;
  /* 황동 나침 방위 눈금 */
  g.save(); g.globalAlpha = 0.20; g.strokeStyle = '#f0d79a'; g.lineWidth = 3;
  g.beginPath(); g.arc(W * 0.5, H * 0.52, H * 0.36, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(W * 0.5, H * 0.10); g.lineTo(W * 0.5, H * 0.94); g.stroke();
  g.beginPath(); g.moveTo(W * 0.5 - H * 0.38, H * 0.52); g.lineTo(W * 0.5 + H * 0.38, H * 0.52); g.stroke();
  g.restore();
  /* 내 배 — 크게, 뱃머리 위 */
  const key = shipClassNow();
  const c = SHIP_BY_KEY[key] || SHIP_BY_KEY.caravel;
  const len = H * 0.90;
  const src = (typeof shipLookCanvas === 'function') ? (shipLookCanvas(key, shipLookNow()) || IMG['s.' + c.key]) : IMG['s.' + c.key];
  if (src) {
    const sc = len / c.px[1];
    const w = c.px[0] * sc, h = c.px[1] * sc;
    g.save();
    g.globalAlpha = 0.30; g.fillStyle = '#04101c';
    g.beginPath(); g.ellipse(W * 0.5, H * 0.52 + h * 0.30, w * 0.56 + 16, 22, 0, 0, Math.PI * 2); g.fill();
    g.restore();
    g.save();
    g.translate(W * 0.5, H * 0.52);
    g.imageSmoothingEnabled = false;
    g.drawImage(src, -w * c.pivot[0], -h * c.pivot[1], w, h);
    g.restore();
  }
  /* 아래쪽 비네트 */
  const vg = g.createLinearGradient(0, H * 0.72, 0, H);
  vg.addColorStop(0, 'rgba(2,6,12,0)'); vg.addColorStop(1, 'rgba(2,6,12,.55)');
  g.fillStyle = vg; g.fillRect(0, H * 0.72, W, H * 0.28);
  g.restore();
}

/* =========================================================================
   5. 조선소 시트 — 「개조 5슬롯」 / 「외형 커스텀」 탭
   ========================================================================= */
let SHIPYARD_TAB = 'mod';
function _shipKv(k, v) { return '<div class="trkv"><span>' + k + '</span><b>' + v + '</b></div>'; }
function shipModEffText(def, lv) {
  const v = def.val[lv] || 0;
  if (!v) return T('없음', 'None');
  if (def.kind === 'slot') return '+' + v + T('칸', ' load');
  if (def.kind === 'cut') return '-' + Math.round(v * 100) + '%';
  return '+' + Math.round(v * 100) + '%';
}
function shipModsTabHTML() {
  const key = shipClassNow();
  const m = shipModsOf(key);
  let sum = 0; for (const s of ['hull', 'sail', 'cargo', 'guns', 'stores']) sum += m[s] || 0;
  const card = '<div class="trcard">' +
    _shipKv(T('금화', 'Gold'), num(S.gold) + ' G') +
    _shipKv(T('현재 배', 'Ship'), shipClassName(key)) +
    _shipKv(T('화물칸', 'Hold'), trCargoMax() + T('칸', '')) +
    _shipKv(T('선체 최대', 'Max hull'), String(S.hullMax)) +
    _shipKv(T('항해 속도', 'Sea speed'), '×' + shipSpeedFactor().toFixed(2)) +
    _shipKv(T('포문 화력', 'Gun power'), '+' + Math.round(shipGunBonus() * 100) + '%') +
    _shipKv(T('보급 절감', 'Provision cut'), '-' + Math.round((1 - shipSupplyFactor()) * 100) + '%') +
    _shipKv(T('개조 합계', 'Refit total'), sum + ' / 15') +
    '</div>';
  let rows = '';
  for (const d of SHIP_M4_MODS) {
    const lv = m[d.key] || 0;
    const next = lv < 3 ? d.costs[lv] : 0;
    const nm = LANG === 'en' ? d.en : d.ko;
    const ds = LANG === 'en' ? d.desc.en : d.desc.ko;
    const sub = ds + ' ' + shipModEffText(d, lv) + (lv < 3 ? ' → ' + shipModEffText(d, lv + 1) : ' · ' + T('최대', 'max'));
    const btn = lv >= 3
      ? '<button class="trb dis" disabled data-mod="' + d.key + '">' + T('최대', 'Max') + '</button>'
      : '<button class="trb' + (S.gold < next ? ' dis' : '') + '" data-mod="' + d.key + '">' + T('강화 ', 'Upgrade ') + num(next) + ' G</button>';
    rows += '<div class="shrow" data-modrow="' + d.key + '" data-lv="' + lv + '">' +
      '<div class="shmain"><div class="shname">' + nm + ' <span class="shlv">Lv.' + lv + ' / 3</span></div>' +
      '<div class="shsub">' + sub + '</div></div>' +
      '<div class="shbtns">' + btn + '</div></div>';
  }
  return card + '<div class="trsec">' + T('개조 5슬롯', 'Refit · 5 slots') + '</div>' + rows +
    '<p style="font-size:calc(var(--u)*18);line-height:1.55;color:#b7a882;margin-top:calc(var(--u)*10)">' +
    T('개조는 배(클래스)마다 따로 적용되며, 구매 즉시 화물칸·선체·항해 속도·항차 보급 소모에 반영됩니다. 포문 보너스는 다가오는 해전에 쓰일 전투 수치로 저장됩니다.',
      'Refits are kept per ship class and apply at once to hold, hull, sailing speed and voyage provisions. Gun bonuses are stored as combat stats for the coming sea battles.') + '</p>';
}
function shipLooksTabHTML() {
  const look = shipLookNow();
  const secs = [
    ['sail', T('돛 문양', 'Sail emblem'), SHIP_SAILS],
    ['paint', T('선체 도색', 'Hull paint'), SHIP_PAINTS],
    ['figure', T('선수상', 'Figurehead'), SHIP_FIGURES],
    ['flag', T('깃발 문장', 'Flag crest'), SHIP_FLAGS],
  ];
  let h = '';
  for (const [kind, label, list] of secs) {
    const onName = shipLookName(kind, look[kind]);
    h += '<div class="trsec">' + label + ' <span class="shcur">' + T('현재', 'Now') + ' · ' + onName +
      ' <span style="font-weight:500;color:#8d7f5e">(' + T('능력치 영향 없음', 'cosmetic only') + ')</span></span></div>';
    h += '<div class="shchips">';
    for (const it of list) {
      const own = shipLookOwned(kind, it.id);
      const on = look[kind] === it.id;
      const txt = (LANG === 'en' ? it.en : it.ko) + (on ? ' ✓' : '') + (!own ? ' · ' + num(it.price) + ' G' : '');
      h += '<button class="shchip' + (on ? ' on' : '') + (own ? ' own' : '') + (it.id === 'white' ? ' light' : '') +
        '" data-look="' + kind + ':' + it.id + '">' + txt + '</button>';
    }
    h += '</div>';
  }
  h += '<p style="font-size:calc(var(--u)*18);line-height:1.55;color:#b7a882;margin-top:calc(var(--u)*10)">' +
    T('장식은 능력치에 영향을 주지 않습니다. 구매한 장식은 언제든 눌러 장착할 수 있고, 위 미리보기·대양 항해·부두 정박 배에 곧바로 반영됩니다.',
      'Decoration never changes your stats. Anything bought can be equipped again with a tap, and shows at once on the preview above, at sea and on the docked ship.') + '</p>';
  return h;
}
function openShipyardMod(tab, keepScroll) {
  trInit();
  if (tab !== 'look') tab = 'mod';
  SHIPYARD_TAB = tab;
  const key = shipClassNow();
  const prevCap = T('현재 내 배', 'Current ship') + ' · ' + shipClassName(key);
  const tabs = '<div style="display:flex;gap:calc(var(--u)*4);margin-bottom:calc(var(--u)*8)">' +
    '<button class="trtab' + (tab === 'mod' ? ' on' : '') + '" data-mtab="mod">' + T('개조 5슬롯', 'Refit · 5 slots') + '</button>' +
    '<button class="trtab' + (tab === 'look' ? ' on' : '') + '" data-mtab="look">' + T('외형 커스텀', 'Exterior look') + '</button></div>';
  const body = shipPrevHTML(prevCap) + tabs + (tab === 'look' ? shipLooksTabHTML() : shipModsTabHTML());
  const mb0 = document.getElementById('modalBody');
  const sc = keepScroll && mb0 ? (mb0.scrollTop || 0) : 0;
  const title = tab === 'look' ? T('조선소 · 외형 커스텀', 'Shipyard · Exterior look') : T('조선소 · 선박 개조', 'Shipyard · Ship refit');
  openSheet(title, body, [[T('닫기', 'Close'), closeSheet, 'ghost']]);
  /* 2026-12-19 — 개조·외형 시트: 하단 닫기 버튼 고정 + 여유 스크롤 */
  const mbSh = document.getElementById('modalBody');
  if (mbSh) mbSh.classList.add('shmod');
  drawShipPreview();
  document.querySelectorAll('#modalBody [data-mtab]').forEach(b => {
    b.onclick = () => openShipyardMod(b.getAttribute('data-mtab'), false);
  });
  document.querySelectorAll('#modalBody [data-mod]').forEach(b => {
    b.onclick = () => {
      if (b.disabled) return;
      if (buyShipMod(b.getAttribute('data-mod'))) openShipyardMod('mod', true);
    };
  });
  document.querySelectorAll('#modalBody [data-look]').forEach(b => {
    b.onclick = () => {
      const parts = String(b.getAttribute('data-look') || '').split(':');
      if (parts.length !== 2) return;
      if (buyShipLook(parts[0], parts[1])) openShipyardMod('look', true);
    };
  });
  const mb = document.getElementById('modalBody');
  if (mb && sc) mb.scrollTop = sc;
}
