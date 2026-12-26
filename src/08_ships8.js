/* =========================================================================
   08 — 8방향 3/4 16비트 선박 렌더 (07_ships8_data.js · assets/img/ship8/*.webp)
   · 진행 각도(heading)에서 가장 가까운 8방향(N,NE,E,SE,S,SW,W,NW) 스프라이트를 골라
     회전(ctx.rotate) 없이 정수 배율(imageSmoothingEnabled=false)로 그린다.
   · manifest anchor(용골 최심점)를 기준점으로 배치하고, stern/bow 워터라인 좌표로
       - 수면 그림자(하부 선체 실루엣)  - 선미 항적(진행 반대 방향 거품 점선·물결)
       - 뱃머리 물보라(흰 거품 도트)
     를 방향별로 한 번 구워 캐시한다.
   · 도색·돛 문양·선수상·깃발은 32_ship_m4.js shipLookCanvas(key, look, dir) 가 합성한다.
   · 8방향 이미지가 아직 없으면(모놀리식 구형 빌드 등) false 를 돌려 기존 회전 렌더로 폴백.
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

function ship8Data(cls) {
  return (typeof SHIP8_DATA !== 'undefined' && SHIP8_DATA.classes && SHIP8_DATA.classes[cls]) || null;
}
function ship8Frame(cls, dir) {
  const d = ship8Data(cls);
  return (d && d.frames[dir]) || null;
}
function ship8AllKeys() {
  const out = [];
  if (typeof SHIP8_DATA === 'undefined' || !SHIP8_DATA.classes) return out;
  for (const c in SHIP8_DATA.classes) for (const d of SHIP8_DATA.dirs) out.push('s8.' + c + '_' + d);
  return out;
}
/* heading(라디안, 화면 좌표: 0=동, 시계방향) → 가장 가까운 8방향 코드 */
function ship8DirFromAngle(a) {
  const dirs = (typeof SHIP8_DATA !== 'undefined' && SHIP8_DATA.dirs) || ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
  let i = Math.round((a || 0) * 180 / Math.PI / 45) % 8;
  if (i < 0) i += 8;
  return dirs[i];
}
function ship8ImgOf(cls, dir) { return IMG['s8.' + cls + '_' + dir]; }
function ship8IsReady(cls, dir) {
  const im = ship8ImgOf(cls, dir);
  return !!(im && im.complete && im.naturalWidth);
}
/* 선미→뱃머리 단위 벡터(방향별 워터라인 축) — 항적 방향의 기준 */
function ship8Axis(F) {
  const hx = F.bx - F.sx, hy = F.by - F.sy, hl = Math.hypot(hx, hy) || 1;
  return { ux: hx / hl, uy: hy / hl, px: -hy / hl, py: hx / hl };
}

/* ---- 캐시 (LRU 24) — 그림자·항적/물보라 캔버스 ---- */
const _SHIP8_CACHE = new Map();
function _ship8CacheGet(k) {
  const v = _SHIP8_CACHE.get(k);
  if (v) { _SHIP8_CACHE.delete(k); _SHIP8_CACHE.set(k, v); }
  return v;
}
function _ship8CacheSet(k, v) {
  _SHIP8_CACHE.set(k, v);
  while (_SHIP8_CACHE.size > 24) _SHIP8_CACHE.delete(_SHIP8_CACHE.keys().next().value);
  return v;
}
function _ship8Seed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/* ---- 수면 그림자 — 하부 선체 실루엣을 (3,8)px 내려 어둡게 깐다 (mockup 규격) ---- */
function ship8Shadow(cls, dir) {
  const ck = 'sh|' + cls + '|' + dir;
  const hit = _ship8CacheGet(ck); if (hit) return hit;
  const F = ship8Frame(cls, dir), im = ship8ImgOf(cls, dir);
  if (!F || !im || !im.complete || !im.naturalWidth) return null;
  const w = F.w, h = F.h, pad = 8;
  const SHX = 3, SHY = 8;
  const cv = document.createElement('canvas');
  cv.width = w + pad * 2 + SHX; cv.height = h + pad * 2 + SHY;
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(im, pad + SHX, pad + SHY);
  /* 실루엣으로 덮어쓰고, 돛이 있는 상단(h*52% 위)은 지운다 */
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#030e1a';
  g.fillRect(0, 0, cv.width, cv.height);
  g.globalCompositeOperation = 'destination-out';
  g.fillRect(0, 0, cv.width, pad + SHY + Math.round(h * 0.52));
  return _ship8CacheSet(ck, { cv: cv, fx: pad + SHX, fy: pad + SHY });
}

/* ---- 선미 항적 + 뱃머리 물보라 — 1× 픽셀 도트로 한 번 구워 두고 알파만 살짝 떨린다 ---- */
function ship8Wake(cls, dir) {
  const ck = 'wk|' + cls + '|' + dir;
  const hit = _ship8CacheGet(ck); if (hit) return hit;
  const F = ship8Frame(cls, dir), im = ship8ImgOf(cls, dir);
  if (!F || !im || !im.complete || !im.naturalWidth) return null;
  const w = F.w, h = F.h;
  const ax = ship8Axis(F);
  const ux = ax.ux, uy = ax.uy, px = ax.px, py = ax.py;
  const S = Math.max(w, h);
  const L = Math.round(S * 0.66) + 6;            /* 항적 길이 */
  const pad = Math.ceil(L * 1.2 + 12);
  const cv = document.createElement('canvas');
  cv.width = w + pad * 2; cv.height = h + pad * 2;
  const g = cv.getContext('2d');
  const OX = pad, OY = pad;                       /* 프레임 좌상단이 캔버스에서 놓이는 자리 */
  let seed = _ship8Seed(cls + '|' + dir);
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const FOAM = '232,247,253';
  const dot = (x, y, a, ww, hh) => {
    if (a <= 0.02) return;
    g.fillStyle = 'rgba(' + FOAM + ',' + Math.min(1, a).toFixed(3) + ')';
    g.fillRect(OX + Math.round(x), OY + Math.round(y), ww || 1, hh || 1);
  };
  /* 1) 선미 밀집 거품 — stern 위치에서 배 뒤로 잔 거품이 퍼진다 */
  for (let i = 0; i < 26; i++) {
    const r = Math.abs((rnd() + rnd() + rnd() - 1.5) / 1.5);
    const an = rnd() * Math.PI * 2;
    const d = r * S * 0.055;
    dot(F.sx + Math.cos(an) * d - ux * 2, F.sy + Math.sin(an) * d * 0.72 - uy * 2, 0.55 + rnd() * 0.4, rnd() < 0.4 ? 2 : 1, 1);
  }
  /* 2) 항적 — 진행 반대(-u)로 뻗는 5줄 거품 점선(바깥줄일수록 짧고 옅다) */
  const rays = [-0.30, -0.15, 0, 0.15, 0.30];
  for (let ri = 0; ri < rays.length; ri++) {
    const ang = rays[ri];
    const dx = -ux * Math.cos(ang) + px * Math.sin(ang);
    const dy = -uy * Math.cos(ang) + py * Math.sin(ang);
    const rl = L * (1 - Math.abs(ang) * 0.85);
    for (let s = 2; s < rl; s += 1) {
      const t = s / rl;
      if (((s + ri * 2) % 5) >= 3) continue;      /* 점선 간격 */
      if (rnd() < 0.18 + t * 0.25) continue;
      const fade = Math.pow(1 - t, 1.25);
      const wob = Math.sin(s * 0.5 + ri * 1.7) * (0.4 + t * 1.6) * (ri === 2 ? 0.4 : 1);
      const x = F.sx + dx * s + px * wob, y = F.sy + dy * s + py * wob;
      dot(x, y, fade * (ri === 2 ? 0.9 : 0.72), (s % 4 === 0 ? 2 : 1), 1);
      if (rnd() < 0.35) dot(x, y + 1, fade * 0.35, 1, 1);
    }
  }
  /* 3) 넓어지는 흩뿌림 거품 — V자로 퍼지며 짧은 물결 조각도 섞는다 */
  for (let i = 0; i < 46; i++) {
    const s = 3 + rnd() * L * 0.95;
    const t = s / L;
    const lat = (rnd() * 2 - 1) * (0.05 + 0.30 * t) * S * 0.5;
    const x = F.sx - ux * s + px * lat, y = F.sy - uy * s + py * lat;
    const a = Math.pow(1 - t, 1.1) * (0.35 + rnd() * 0.4);
    if (rnd() < 0.34) dot(x, y, a, 2 + Math.round(rnd() * 2), 1);
    else dot(x, y, a, 1, 1);
  }
  /* 4) 물결 조각 — 16비트 파도 마디 (2~4px 가로 점선) */
  for (let i = 0; i < 9; i++) {
    const s = 6 + rnd() * L * 0.8, t = s / L;
    const side = (i % 2 ? 1 : -1);
    const lat = side * (0.10 + 0.24 * t + rnd() * 0.05) * S * 0.5;
    const x = F.sx - ux * s + px * lat, y = F.sy - uy * s + py * lat;
    const ln = 2 + Math.round(rnd() * 3);
    const a = (1 - t) * 0.5;
    for (let j = 0; j < ln; j++) dot(x + j, y - (j === 1 ? 1 : 0), a * (j === 0 || j === ln - 1 ? 0.6 : 1), 1, 1);
  }
  /* 5) 뱃머리 물보라 — bow 위치 앞쪽 ±0.85rad 부채꼴로 흰 거품 도트 */
  for (let i = 0; i < 30; i++) {
    const ang = Math.atan2(uy, ux) + (rnd() * 2 - 1) * 0.9;
    const d = 1 + rnd() * rnd() * S * 0.14;
    const x = F.bx + Math.cos(ang) * d, y = F.by + Math.sin(ang) * d * 0.7;
    const a = (0.95 - d / (S * 0.16)) * (0.55 + rnd() * 0.45);
    dot(x, y, a, rnd() < 0.28 ? 2 : 1, 1);
    if (rnd() < 0.22) dot(x + Math.cos(ang) * 2, y + Math.sin(ang) * 2 * 0.7, a * 0.45, 1, 1);
  }
  /* 6) 뱃머리 옆 물결 — hull 옆을 스치는 흰 점줄 */
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 8; i++) {
      const k = i / 7;
      const x = F.bx - ux * (4 + k * S * 0.20) + px * side * (2.5 + k * 1.5);
      const y = F.by - uy * (4 + k * S * 0.20) + py * side * (2.5 + k * 1.5);
      if (i % 2 === 0) dot(x, y, 0.75 - k * 0.5, i < 4 ? 2 : 1, 1);
    }
  }
  return _ship8CacheSet(ck, { cv: cv, fx: OX, fy: OY });
}

/* ---- 몸체만 (그림자·항적 없이) — 도크 반사·미리보기용 ---- */
function ship8Body(g, cls, dir, x, y, opt) {
  const o = opt || {};
  const F = ship8Frame(cls, dir), im = ship8ImgOf(cls, dir);
  if (!F || !im || !im.complete || !im.naturalWidth) return false;
  const k = o.scale || 1;
  let src = im;
  const look = (o.look !== undefined) ? o.look : ((typeof shipLookNow === 'function') ? shipLookNow() : null);
  if (look && typeof shipLookCanvas === 'function') {
    try { const lk = shipLookCanvas(cls, look, dir); if (lk) src = lk; } catch (e) { }
  }
  g.imageSmoothingEnabled = false;
  g.drawImage(src, 0, 0, F.w, F.h,
    Math.round(x - F.ax * k + (o.dx || 0)), Math.round(y - F.ay * k + (o.dy || 0)), F.w * k, F.h * k);
  return true;
}

/* ---- 공용 그리기 — 그림자 → 항적/물보라 → 배 → 뱃머리 반짝임 ---- */
function ship8Draw(g, cls, x, y, a, opt) {
  const o = opt || {};
  const dir = o.dir || ship8DirFromAngle(a);
  const F = ship8Frame(cls, dir);
  if (!F || !ship8IsReady(cls, dir)) return false;
  const k = o.scale || 1;
  const bob = Math.round((o.bob || 0) * k);
  const tx = Math.round(x), ty = Math.round(y) + bob;
  const X = tx - F.ax * k, Y = ty - F.ay * k;      /* 프레임 좌상단 (정수) */
  g.save();
  g.imageSmoothingEnabled = false;
  if (o.shadow !== false) {
    const S = ship8Shadow(cls, dir);
    if (S) {
      g.globalAlpha = (o.shadowA == null ? 0.52 : o.shadowA);
      g.drawImage(S.cv, Math.round(X - S.fx * k), Math.round(Y - S.fy * k), S.cv.width * k, S.cv.height * k);
      g.globalAlpha = 1;
    }
  }
  if (o.wake !== false) {
    const W = ship8Wake(cls, dir);
    if (W) {
      g.globalAlpha = (o.wakeA == null ? 0.9 : o.wakeA);
      g.drawImage(W.cv, Math.round(X - W.fx * k), Math.round(Y - W.fy * k), W.cv.width * k, W.cv.height * k);
      g.globalAlpha = 1;
    }
  }
  if (o.spray !== false) {
    /* 뱃머리 위로 튀는 반짝이는 거품 몇 점 (시간에 따라 깜빡)
       2026-12-26 (1.0.3) — o.sprayN(개수)·o.sprayA(진하기)·o.sprayS(튀는 거리)로 바람 체감을 살짝 조절(기본값은 예전 그대로 4·1·1) */
    const t = performance.now() / 1000 + (o.phase || 0);
    const ax = ship8Axis(F);
    const spN = Math.max(0, Math.round(o.sprayN == null ? 4 : o.sprayN));
    const spA = o.sprayA == null ? 1 : o.sprayA, spS = o.sprayS == null ? 1 : o.sprayS;
    g.fillStyle = 'rgba(244,252,255,.92)';
    for (let i = 0; i < spN; i++) {
      const ph = (t * (1.6 + i * 0.35) + i * 1.7) % 1;
      const d = (2 + ph * Math.max(5, F.w * 0.10)) * k * spS;
      const lat = Math.sin(i * 2.4 + t * 1.3) * 2.2 * k;
      const sx = tx - F.ax * k + (F.bx + ax.ux * (d / k) + ax.px * (lat / k)) * k;
      const sy = ty - F.ay * k + (F.by + ax.uy * (d / k) + ax.py * (lat / k)) * k;
      const a = (1 - ph) * 0.9;
      g.globalAlpha = Math.min(1, a * spA);
      g.fillRect(Math.round(sx), Math.round(sy), k >= 2 ? k : 1, 1);
    }
    g.globalAlpha = 1;
  }
  const ok = ship8Body(g, cls, dir, X + F.ax * k, Y + F.ay * k, { scale: k, look: o.look });
  g.restore();
  return ok;
}

/* ---- 진행 방향에 맞춘 라벨 기준 높이(배 꼭대기 위) ---- */
function ship8TopY(cls, dir) {
  const F = ship8Frame(cls, dir);
  return F ? F.h : 96;
}
