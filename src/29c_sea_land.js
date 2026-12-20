/* ---- 29c: 대양 육지 — 16비트 픽셀아트 육지(타일 캔버스) + 1px 충돌 마스크 ----
   2026-12-17 v2 — 대양 3.1배 확대(15000×15225)에 맞춰 육지 렌더링을 전면 재작성.
     · 그림은 1024px 타일로 나눠 필요한 곳만 굽는다(메모리·로딩 시간 절약).
     · 바탕: 위도·건조도·표고에 따른 팔레트 램프 + 바이어 4×4 디더링(16비트 다중 톤)
     · 숲: 나무 스프라이트 군집(침엽수·활엽수·올리브·사이프러스·야자)
     · 밭: 브릭 패턴 농지(밀·휴경·경작·목초) + 이랑 · 마을·성·풍차·대성당 아이콘
     · 산맥: 능선 고도장(cone splat) → 힐셰이드 음영 · 설선 · 구름 허리띠
     · 사막: 사구 물결 · 암석 대지 · 오아시스 · 나일 초록 골짜기 · 기자 피라미드
     · 해안: 백사장·암초·백악 절벽 + 물가 거품, 내륙 호수·강
   그림과 충돌은 같은 캔버스 격자에서 나온다(그림 픽셀 = 충돌 비트).
   © 2026 흑풍동자(wins1983). All rights reserved. */
'use strict';

const LAND = {
  s: 0.5, ready: false,
  mw: 0, mh: 0, bits: null,
  T: 1024, cache: {}, order: [], maxTiles: 8, tick: 0,
  seas: null, seaW: 0, seaH: 0, seaS: 1 / 10,
  mini: null, chart: null, ms: 0, lastMs: 0,
  bakeQ: [], baking: null, apc: {}, artPx: 0
};

function _geo() { return (typeof SEAGEO !== 'undefined' && SEAGEO) ? SEAGEO : null; }

/* ---- 16비트 지형 텍스처(images 생성) — 256×256 지형 + 권역별 일러스트 변형(512×512) ----
   2026-12-17 v3: 권역마다 변형 2~3종(window.LANDTEX[fam] = [...])을 각기 다른 오프셋으로 깔아
   일러스트 무늬가 되풀이되던 주기(옛 557px)를 없앤다. ---- */
const TEX = { grass: null, forest: null, sand: null, n: 0, sz: {}, art: {}, artSz: {}, artN: 0 };
/* 2026-12-18 — 04d_land_tex.js(4MB)·04e_mtn.js(750KB)는 이제 초기 defer 목록에서 빠지고
   바다에 처음 들어가기 전에 동적으로 받는다(00_core.js ensureSeaTexLoaded → seaTexDecodeStart).
   예전엔 두 파일이 맨 앞에서 파싱될 때까지 타이틀 버튼·첫 화면이 통째로 기다렸다. */
const _SEATEX = { want: 0, done: 0, started: false };
function _texDecode(def, cb) {
  const w = def.w || 256, h = def.h || 256;
  const im = new Image();
  im.onload = function () {
    try {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.drawImage(im, 0, 0, w, h);
      cb(new Uint32Array(g.getImageData(0, 0, w, h).data.buffer), w, h);
    } catch (e) { }
    _SEATEX.done++;
  };
  im.onerror = function () { _SEATEX.done++; };
  im.src = def.d || def;
}
function landTexLoad() {
  if (typeof LANDTEX === 'undefined' || !LANDTEX) return;
  const drop = () => { LAND.cache = {}; LAND.order = []; };   /* 굽던 타일 버린다 */
  for (const k in LANDTEX) {
    const v = LANDTEX[k];
    if (Object.prototype.toString.call(v) === '[object Array]') {
      TEX.art[k] = []; TEX.artSz[k] = [];
      v.forEach(function (def, i) {
        _SEATEX.want++;
        _texDecode(def, function (arr, w, h) {
          TEX.art[k][i] = arr; TEX.artSz[k][i] = [w, h];
          TEX.artN++; TEX.n++; drop();
        });
      });
    } else {
      _SEATEX.want++;
      _texDecode(v, function (arr, w, h) {
        TEX[k] = arr; TEX.sz[k] = [w, h]; TEX.n++; drop();
      });
    }
  }
}
/* 두 스크립트(04d·04e)가 준비된 뒤 한 번만 디코딩을 시작한다 */
function seaTexDecodeStart() {
  if (_SEATEX.started) return;
  _SEATEX.started = true;
  try { landTexLoad(); } catch (e) { }
  try { mtnLoad(); } catch (e) { }
}
function seaTexDecoded() { return _SEATEX.started && _SEATEX.done >= _SEATEX.want; }
window.__SEA_TEX_STATE = function () {
  return { want: _SEATEX.want, done: _SEATEX.done, started: _SEATEX.started, ready: seaTexDecoded(), texN: TEX.n, artN: TEX.artN, mtnN: MTNS.n };
};
function _texPick(k, ax, ay) {
  const t = TEX[k];
  if (!t) return 0;
  const sz = TEX.sz[k];
  if (sz && sz[0] !== 256) return t[(ay % sz[1]) * sz[0] + (ax % sz[0])];
  return t[((ay & 255) << 8) | (ax & 255)];
}
/* 권역 일러스트 — 변형 배열에서 고른 한 장 */
function _artPick(fam, vi, ax, ay) {
  const arr = TEX.art[fam];
  if (!arr || !arr.length) return 0;
  const n = arr.length;
  let i = vi % n;
  let t = arr[i];
  if (!t) { i = 0; t = arr[0]; if (!t) for (let k = 0; k < n; k++) if (arr[k]) { t = arr[k]; i = k; break; } }
  if (!t) return 0;
  const sz = (TEX.artSz[fam] && TEX.artSz[fam][i]) || [512, 512];
  return t[(ay % sz[1]) * sz[0] + (ax % sz[0])];
}
/* 구획(1024px)마다 변형·오프셋을 바꾼다 — 같은 무늬가 다시 나와도 위치가 어긋난다 */
const ART_CS = 1024, ART_FB = 96;
function _artCell(fam, cx, cy) {
  const m = LAND.apc[fam] || (LAND.apc[fam] = {});
  const key = (cx + 64) * 512 + (cy + 64);
  let p = m[key];
  if (p) return p;
  const arr = TEX.art[fam] || [];
  const n = arr.length || 1;
  p = {
    v: Math.min(n - 1, (_h2(cx * 3 + 11, cy * 5 + 7) * n) | 0),
    ox: (_h1(cx * 7 + 3, cy * 11 + 5) * 512) | 0,
    oy: (_h1(cx * 13 + 9, cy * 17 + 1) * 512) | 0
  };
  m[key] = p;
  return p;
}
function _artSample(fam, ax, ay) {
  const cx = Math.floor(ax / ART_CS), cy = Math.floor(ay / ART_CS);
  const p = _artCell(fam, cx, cy);
  const a1 = _artPick(fam, p.v, ax + p.ox, ay + p.oy);
  const fx = ax - cx * ART_CS, fy = ay - cy * ART_CS;
  const dl = fx, dr = ART_CS - 1 - fx, dt = fy, db = ART_CS - 1 - fy;
  const d = Math.min(dl, dr, dt, db);
  if (d >= ART_FB) return a1;
  let nx = cx, ny = cy;
  if (d === dl) nx--; else if (d === dr) nx++; else if (d === dt) ny--; else ny++;
  const q = _artCell(fam, nx, ny);
  const a2 = _artPick(fam, q.v, ax + q.ox, ay + q.oy);
  let t = 1 - d / ART_FB;
  t = t * t * (3 - 2 * t) * 0.5;
  return _mixCol(a1, a2, t);
}
/* 폴리곤별 바운딩박스 캐시 — 해안 스트로크가 매 프레임 7,000점을 훑지 않게 */
let _LAND_BB = null;
/* 해안 스트로크용 단순화 폴리곤 (3점마다) — 매 프레임 7,000점을 긋지 않게 */
let _LAND_SIMP = null;
function landSimplified() {
  if (_LAND_SIMP) return _LAND_SIMP;
  const G = _geo(); if (!G) return [];
  _LAND_SIMP = G.land.map(L => {
    const p = L.pts, out = [];
    for (let i = 0; i < p.length; i += 3) out.push(p[i]);
    if (out.length > 2) out.push(out[0]);
    return out;
  });
  return _LAND_SIMP;
}
function landBoxes() {
  if (_LAND_BB) return _LAND_BB;
  const G = _geo(); if (!G) return [];
  const out = [];
  for (const L of G.land) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const p = L.pts;
    for (let i = 0; i < p.length; i++) {
      if (p[i][0] < x0) x0 = p[i][0];
      if (p[i][0] > x1) x1 = p[i][0];
      if (p[i][1] < y0) y0 = p[i][1];
      if (p[i][1] > y1) y1 = p[i][1];
    }
    out.push([x0, y0, x1, y1]);
  }
  _LAND_BB = out;
  return out;
}

/* 폴리곤 경로 (월드 좌표 → 캔버스 좌표) — 해역 마스크가 쓴다 */
function landPath(g, pts, s, dx, dy) {
  g.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const x = pts[i][0] * s - dx, y = pts[i][1] * s - dy;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath();
}

/* =========================================================================
   공용 유틸 — 색 팩·해시·값 노이즈·바이어
   ========================================================================= */
const _LE32 = (function () {
  try { const b = new ArrayBuffer(4); new Uint32Array(b)[0] = 1; return new Uint8Array(b)[0] === 1; } catch (e) { return true; }
})();
function lpack(r, g, b) {
  r = r < 0 ? 0 : r > 255 ? 255 : r | 0; g = g < 0 ? 0 : g > 255 ? 255 : g | 0; b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
  return _LE32 ? (((255 << 24) | (b << 16) | (g << 8) | r) >>> 0) : (((r << 24) | (g << 16) | (b << 8) | 255) >>> 0);
}
function lhex(h) { const n = parseInt(h.slice(1), 16); return lpack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
function lramp(list) { const a = new Uint32Array(list.length); for (let i = 0; i < list.length; i++) a[i] = lhex(list[i]); return a; }

/* 정수 해시 (0..1) — 타일 경계와 무관하게 항상 같은 값 */
function _h1(x, y) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function _h2(x, y) {
  let h = (Math.imul(x | 0, 2246822519) ^ Math.imul(y | 0, 3266489917) ^ 0x9E3779B9) | 0;
  h = Math.imul(h ^ (h >>> 15), 2654435761);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
/* 스무스 값 노이즈 — cell(캔버스 px) 격자 */
function _vn(x, y, cell, seed) {
  const gx = x / cell, gy = y / cell;
  const ix = Math.floor(gx), iy = Math.floor(gy);
  let fx = gx - ix, fy = gy - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = _h1(ix + seed * 7919, iy), b = _h1(ix + 1 + seed * 7919, iy);
  const c = _h1(ix + seed * 7919, iy + 1), d = _h1(ix + 1 + seed * 7919, iy + 1);
  const t = a + (b - a) * fx, u = c + (d - c) * fx;
  return t + (u - t) * fy;
}
const _BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const _BAYF = (function () { const a = new Float32Array(16); for (let i = 0; i < 16; i++) a[i] = _BAYER[i] / 16 - 0.469; return a; })();
function _bay(x, y) { return _BAYF[((y & 3) << 2) | (x & 3)]; }

/* =========================================================================
   팔레트 (16비트 감성 — 채도 낮춘 자연색, 7단 램프)
   ========================================================================= */
const LP = {
  lush: lramp(['#2f4a24', '#3a5a2b', '#456930', '#4f7636', '#5a833d', '#679145', '#78a04e']),
  mid: lramp(['#4a5c2b', '#566a31', '#627537', '#6e803d', '#7a8b44', '#87964b', '#95a153']),
  dry: lramp(['#5c6132', '#6a6b38', '#78753d', '#868041', '#948b48', '#9f9751', '#aba35c']),
  tan: lramp(['#8a7a48', '#97854f', '#9f8d57', '#a99560', '#b39d6a', '#bda676', '#c7af82']),
  boreal: lramp(['#22361d', '#294024', '#314a29', '#39552f', '#425f36', '#4c6a3d', '#577546']),
  tundra: lramp(['#46523c', '#505c45', '#5a664e', '#647057', '#6e7a60', '#78856a', '#839074']),
  sand: lramp(['#b58f57', '#c19a60', '#cba469', '#d4ae73', '#dcb77e', '#e4c18b', '#ecd0a0']),
  sandHi: lramp(['#c9a86a', '#d3b074', '#dcb87e', '#e2c089', '#e8c995', '#efd3a4', '#f6ddb6']),
  rockLo: lramp(['#4b473d', '#565248', '#625d52', '#6f6a5e', '#7c766a', '#898276', '#968f83']),
  rockHi: lramp(['#6a655c', '#787269', '#868076', '#948d83', '#a29a90', '#b0a89e', '#beb6ac']),
  snow: lramp(['#9fb3c4', '#bfd0dc', '#d5e3ec', '#e9f2f8', '#ffffff']),
  chalk: lramp(['#8f8d7f', '#a8a597', '#c2bfae', '#d8d4c3', '#e9e5d4', '#f4f1e2']),
  clay: lramp(['#6a4a33', '#7d5a3e', '#8f6a49', '#a07a56', '#b08a64']),
  ash: lramp(['#3c3a36', '#4a4741', '#58544d', '#66615a']),
};
/* 밭 색 (16비트 농지) */
const FIELD = [
  lhex('#b7a05e'), lhex('#ad9550'), lhex('#c0aa6b'), lhex('#9e8b55'),
  lhex('#7f6a4c'), lhex('#736046'), lhex('#8a7658'),
  lhex('#648a48'), lhex('#5d8148'), lhex('#71924c'), lhex('#6b8a4a'),
  lhex('#bcb07a'), lhex('#a79b6c'), lhex('#7d7050'), lhex('#928761')
];
const FIELDB = lhex('#4e4326');   /* 밭 경계(울타리·이랑) */

/* =========================================================================
   지형 데이터 — 강 · 호수 · 도시 (경도, 위도)
   ========================================================================= */
const RIVERS = [
  /* [굵기(캔버스px), [(lon,lat)...]] */
  [1.6, [[-1.25, 51.75], [-0.97, 51.45], [-0.12, 51.50], [0.40, 51.45], [0.72, 51.50]]],            /* 템스 */
  [1.3, [[-2.00, 51.60], [-2.35, 52.00], [-2.70, 52.60], [-2.95, 52.75]]],                          /* 세번 */
  [1.4, [[0.10, 49.44], [1.10, 49.30], [2.35, 48.86], [3.50, 48.50], [4.05, 48.30]]],               /* 센 */
  [1.3, [[-2.10, 47.27], [-1.10, 47.35], [0.00, 47.40], [1.90, 47.90], [2.90, 47.55]]],             /* 루아르 */
  [1.2, [[-0.80, 45.45], [-0.58, 44.84], [0.10, 44.30], [1.10, 43.90], [1.44, 43.60]]],             /* 가론 */
  [1.7, [[4.75, 43.35], [4.70, 44.10], [4.85, 45.75], [5.40, 46.30], [5.95, 46.20]]],               /* 론 */
  [2.0, [[4.20, 51.90], [5.20, 51.85], [6.00, 51.85], [7.00, 50.95], [8.30, 50.00], [7.80, 48.55], [7.60, 47.58]]], /* 라인 */
  [1.9, [[8.85, 53.90], [9.90, 53.55], [11.00, 53.00], [12.60, 52.10], [13.70, 51.05]]],            /* 엘베 */
  [1.2, [[8.50, 53.50], [8.80, 53.10], [9.20, 52.60]]],                                             /* 베저 */
  [1.3, [[14.30, 53.90], [14.60, 53.40], [15.60, 52.90], [16.90, 52.40], [17.03, 51.11]]],          /* 오데르 */
  [1.5, [[18.80, 54.40], [18.60, 53.50], [19.40, 52.80], [21.00, 52.23], [20.60, 51.00], [19.94, 50.06]]], /* 비스와 */
  [2.0, [[8.20, 48.10], [10.00, 48.60], [11.90, 49.00], [13.40, 48.60], [16.37, 48.21], [19.04, 47.50], [19.00, 45.90], [20.46, 44.82], [22.40, 44.20], [25.00, 43.80], [26.10, 44.43], [28.00, 45.20], [29.60, 45.25]]], /* 다뉴브 */
  [1.6, [[12.40, 44.95], [11.60, 44.90], [10.20, 45.05], [9.10, 45.10], [7.69, 45.07]]],            /* 포 */
  [1.3, [[0.70, 40.70], [0.00, 41.60], [-1.00, 42.00], [-1.60, 42.45]]],                            /* 에브로 */
  [1.5, [[-9.15, 38.70], [-8.50, 39.20], [-7.00, 39.60], [-5.60, 39.85], [-4.00, 40.05], [-3.70, 40.42]]], /* 타구스 */
  [1.3, [[-8.70, 41.15], [-7.00, 41.20], [-5.50, 41.50], [-4.20, 41.65]]],                          /* 도우루 */
  [1.3, [[-6.35, 36.80], [-6.00, 37.40], [-5.00, 37.70], [-4.78, 37.88]]],                          /* 과달키비르 */
  [1.1, [[12.45, 41.75], [12.50, 42.30], [12.60, 42.90], [12.40, 43.20]]],                          /* 테베레 */
  [1.0, [[10.30, 43.60], [10.90, 43.75], [11.26, 43.77]]],                                          /* 아르노 */
  [1.4, [[30.30, 59.95], [31.00, 60.15], [31.50, 60.60]]],                                          /* 네바 */
  [1.6, [[33.40, 46.60], [34.80, 47.50], [35.00, 48.45], [33.40, 49.30], [30.52, 50.45]]],          /* 드네프르 */
  [1.4, [[30.20, 46.50], [29.60, 47.20], [29.00, 47.60]]],                                          /* 드네스트르 */
  [1.5, [[39.20, 47.10], [39.60, 48.00], [41.00, 48.60], [43.50, 48.70]]],                          /* 돈 */
  [1.4, [[49.60, 45.60], [48.00, 46.20], [46.00, 47.00], [44.00, 48.10], [42.00, 48.70]]],          /* 볼가 하류 */
  [1.2, [[44.80, 41.10], [44.60, 42.00], [45.00, 43.00], [45.30, 43.60]]],                          /* 쿠라 */
  [1.1, [[26.60, 47.60], [27.60, 47.30], [28.05, 46.90]]],                                          /* 프로트 */
  [1.0, [[13.20, 45.60], [13.60, 45.90], [13.80, 46.20]]],                                          /* 이손초 */
  [1.2, [[-0.10, 38.70], [-0.40, 38.35], [-0.48, 38.34]]],                                          /* 세구라 */
  [1.0, [[-6.60, 41.00], [-7.30, 41.10], [-8.00, 41.15]]],                                          /* 도우루 상류 */
  /* ── 2부: 아프리카 하천 ── */
  [1.5, [[-3.80, 13.40], [-1.50, 15.10], [0.60, 15.60], [2.20, 14.20], [3.60, 12.40], [5.20, 10.40], [6.60, 8.60], [7.00, 6.30], [6.00, 4.80]]],   /* 니제르 */
  [1.7, [[25.60, -6.00], [24.00, -4.00], [21.50, -2.50], [18.00, -2.00], [15.50, -4.00], [13.40, -5.60], [12.20, -6.00]]],                          /* 콩고 */
  [1.5, [[24.00, -11.00], [26.60, -13.50], [28.60, -15.50], [30.60, -16.20], [32.60, -16.20], [34.50, -18.00], [35.80, -19.50]]],                    /* 잠베지 */
  [1.3, [[28.00, -28.50], [25.00, -29.00], [22.00, -29.50], [19.00, -28.50], [17.00, -28.50]]],                                                    /* 오렌지 */
  [1.2, [[27.50, -24.50], [29.50, -22.50], [31.50, -23.50], [33.50, -25.00]]],                                                                      /* 리포포 */
];
/* 나일 본류는 SEAGEO 의 nile 폴리라인을 앞 절반만 쓴다 */
const LAKES = [
  /* [lon, lat, rx(캔버스px), ry, 종류(0호수 1염호) ] */
  [6.50, 46.45, 11, 4, 0], [9.20, 47.60, 8, 3, 0], [17.60, 46.85, 9, 2, 0],
  [31.00, 60.70, 22, 14, 0], [35.50, 61.70, 14, 9, 0], [13.20, 58.80, 10, 4, 0],
  [14.50, 58.30, 8, 2, 0], [43.00, 38.60, 10, 5, 1], [45.30, 37.70, 7, 4, 1],
  [5.50, 52.80, 6, 4, 0], [19.20, 42.10, 3, 2, 0], [20.70, 41.00, 3, 2, 0],
  [16.70, 47.80, 3, 1, 0], [8.60, 46.00, 5, 1, 0], [10.90, 45.80, 6, 1, 0],
  [24.20, 66.20, 8, 5, 0], [28.00, 63.50, 9, 6, 0], [31.90, 61.20, 7, 4, 0],
  [18.20, 59.40, 5, 2, 0], [-9.10, 53.10, 4, 1.2, 0],
  /* ── 2부: 아프리카 대호수 ── */
  [33.00, -1.20, 55, 48, 0], [29.60, -6.00, 10, 66, 0], [34.50, -12.00, 8, 52, 0],
  [14.20, 13.00, 30, 22, 0], [36.10, 3.50, 8, 26, 0], [28.50, -17.00, 22, 8, 0],
];
/* 도시 — [lon, lat, 종류] 0부락 1마을 2성벽도시 3대도시 4성 5풍차 6대성당 7오아시스 */
const TOWNS = [
  [-1.26, 51.75, 2], [0.12, 52.21, 2], [1.08, 51.28, 6], [-1.08, 53.96, 3], [-1.31, 51.06, 2],
  [-1.79, 51.07, 6], [-2.59, 51.45, 2], [1.30, 52.63, 2], [-3.53, 50.72, 2], [-1.15, 52.95, 4],
  [-2.89, 53.19, 2], [-0.54, 53.23, 6], [-2.36, 51.38, 1], [1.31, 51.13, 4], [-0.60, 51.48, 4],
  [-3.19, 55.95, 3], [-4.25, 55.86, 2], [-2.10, 57.15, 1], [-4.22, 57.48, 1], [-2.52, 56.55, 1],
  [-6.26, 53.35, 2], [-8.47, 51.90, 1], [-9.05, 53.27, 1],
  [2.35, 48.86, 3], [1.10, 49.44, 2], [4.03, 49.26, 6], [1.90, 47.90, 2], [0.69, 47.39, 2],
  [-1.55, 47.22, 2], [-0.58, 44.84, 3], [1.44, 43.60, 2], [4.83, 45.76, 3], [5.04, 47.32, 2],
  [4.81, 43.95, 6], [3.88, 43.61, 1], [-4.49, 48.39, 1], [-1.68, 48.11, 1], [7.75, 48.58, 2],
  [6.18, 49.12, 1], [1.26, 45.83, 1], [0.34, 46.58, 1], [-0.37, 49.18, 1], [2.80, 49.42, 1],
  [-3.70, 40.42, 3], [-4.02, 39.86, 2], [-3.70, 42.34, 6], [-4.72, 41.65, 1], [-5.66, 40.97, 2],
  [-0.88, 41.65, 2], [2.17, 41.39, 3], [-0.38, 39.47, 2], [-5.98, 37.39, 3], [-4.78, 37.88, 2],
  [-3.60, 37.18, 2], [-4.42, 36.72, 1], [-8.54, 42.88, 6], [-2.93, 43.26, 1], [-1.57, 42.81, 1],
  [-8.61, 41.15, 2], [-8.43, 40.21, 1], [-7.91, 38.57, 1], [-7.24, 38.01, 1],
  [9.19, 45.46, 3], [7.69, 45.07, 2], [8.93, 44.41, 2], [11.26, 43.77, 3], [11.33, 43.32, 1],
  [10.40, 43.72, 1], [11.34, 44.49, 2], [12.33, 45.44, 3], [10.99, 45.44, 2], [12.50, 41.90, 3],
  [14.27, 40.85, 2], [16.87, 41.13, 1], [13.36, 38.12, 2], [15.55, 38.19, 1], [9.11, 39.22, 1],
  [16.37, 48.21, 3], [13.05, 47.81, 2], [11.40, 47.27, 1], [15.44, 47.07, 1], [8.54, 47.38, 2],
  [7.45, 46.95, 2], [6.14, 46.20, 1], [7.59, 47.56, 1], [9.65, 47.43, 1],
  [6.96, 50.94, 3], [8.68, 50.11, 2], [11.08, 49.45, 2], [10.90, 48.37, 1], [11.58, 48.14, 2],
  [11.63, 52.13, 1], [13.74, 51.05, 2], [10.41, 53.25, 1], [8.27, 50.00, 6], [6.64, 49.75, 1],
  [8.69, 49.41, 1], [9.73, 52.37, 2], [12.00, 51.30, 1],
  [5.12, 52.09, 2], [3.72, 51.05, 2], [3.22, 51.21, 2], [4.40, 51.22, 2], [4.35, 50.85, 2],
  [12.57, 55.68, 2], [10.20, 56.16, 1], [10.75, 59.91, 2], [10.40, 63.43, 1], [18.07, 59.33, 2],
  [17.64, 59.86, 1], [18.29, 57.64, 1], [22.27, 60.45, 1], [24.94, 60.17, 1], [21.60, 63.10, 1],
  [24.11, 56.95, 2], [24.75, 59.44, 1], [25.28, 54.69, 1], [20.51, 54.71, 1], [18.65, 54.35, 2],
  [21.01, 52.23, 3], [19.94, 50.06, 2], [17.03, 51.11, 1], [16.93, 52.41, 1], [24.03, 49.84, 1],
  [30.52, 50.45, 3], [31.27, 58.52, 2], [32.05, 54.78, 1], [37.62, 55.75, 3], [28.33, 57.82, 1],
  [19.04, 47.50, 3], [18.23, 46.07, 1], [15.98, 45.81, 2], [20.46, 44.82, 2], [18.41, 43.86, 1],
  [16.44, 43.51, 1], [21.43, 42.00, 1], [23.32, 42.70, 2], [24.75, 42.14, 1], [26.10, 44.43, 2],
  [28.63, 44.18, 1], [23.73, 37.98, 3], [22.94, 40.64, 2], [21.73, 38.25, 1], [25.13, 35.34, 1],
  [27.10, 38.42, 2], [29.06, 40.19, 2], [32.86, 39.93, 2], [32.48, 37.87, 1], [35.48, 38.73, 1],
  [39.72, 41.00, 1], [41.27, 39.90, 1], [30.70, 36.89, 1], [37.16, 36.20, 1], [36.29, 33.51, 2],
  [35.21, 31.77, 2], [31.24, 30.04, 3], [32.64, 25.70, 1], [32.90, 24.09, 1], [30.84, 29.31, 1],
  [31.60, 30.50, 1],
  [-7.99, 31.63, 2], [-5.00, 34.03, 2], [-5.80, 35.78, 1], [3.06, 36.75, 2], [-0.64, 35.70, 1],
  [10.10, 35.68, 1], [13.19, 32.89, 1], [20.07, 32.12, 1], [22.64, 32.76, 1],
  /* 오아시스 */
  [14.43, 27.04, 7], [23.00, 24.20, 7], [25.52, 29.20, 7], [28.92, 28.35, 7], [27.06, 27.06, 7],
  [28.90, 25.50, 7], [30.55, 25.44, 7], [-0.24, 29.26, 7], [9.50, 30.13, 7], [13.90, 25.90, 7],
  [13.00, 18.70, 7], [5.50, 22.80, 7], [2.50, 27.20, 7], [-0.30, 27.90, 7], [-1.20, 32.10, 7],
  [5.70, 34.85, 7], [8.10, 33.90, 7], [-4.90, 30.90, 7], [10.00, 29.50, 7], [-9.60, 29.70, 7],
  /* ── 2부: 아프리카 해안 거점 ── */
  [3.10, 36.80, 2], [-5.80, 35.80, 2], [13.20, 32.90, 2], [20.10, 32.10, 1],
  [-9.60, 30.40, 1], [-16.00, 14.00, 0], [-13.50, 9.50, 1], [-7.60, 4.80, 1],
  [5.60, 0.40, 1], [8.80, 4.00, 1], [11.80, -4.80, 0], [13.20, -8.80, 2],
  [12.40, -6.00, 0], [15.30, -4.30, 0], [18.40, -33.90, 2], [19.60, -34.60, 0],
  [25.60, -33.90, 1], [31.00, -29.80, 1], [32.60, -25.90, 1], [34.80, -20.10, 2],
  [36.90, -17.90, 1], [40.50, -15.00, 1], [40.20, -10.50, 0], [39.70, -4.00, 2],
  [39.20, -6.20, 2], [37.50, -3.30, 0], [32.60, 0.30, 1], [35.00, 1.50, 0],
  [38.70, 9.00, 2], [42.00, 12.50, 0], [31.60, 4.90, 1], [30.10, -1.90, 1]
];
/* 풍차 지대 — [lon,lat] 네덜란드·플랑드르·덴마크·지중해 */
const MILLS = [
  [4.60, 52.20], [4.95, 52.45], [5.40, 52.60], [4.30, 52.10], [5.80, 52.30], [6.10, 52.50],
  [4.15, 51.60], [3.60, 51.40], [4.60, 51.80], [10.10, 56.30], [11.20, 55.70], [9.80, 55.30],
  [12.30, 56.20], [10.60, 59.40], [13.40, 55.60], [8.90, 53.20], [7.60, 53.50],
  [0.90, 40.70], [-1.30, 38.10], [2.60, 39.60], [15.00, 40.60], [17.20, 40.50],
  [-3.60, 37.20], [-5.20, 37.50], [23.20, 38.20], [22.40, 39.60], [26.20, 39.20]
];
/* 산맥 성격 — [높이(0~255), 설선(0~1), 폭(캔버스px), 색계열] — RIDGES 순서와 같다 */
const RIDGE_ATTR = [
  [250, 205, 19, 1],   /* 0 피레네 */
  [255, 208, 23, 1],   /* 1 알프스 */
  [168, 262, 12, 1],   /* 2 아펜니노 */
  [186, 240, 14, 1],   /* 3 디나르 */
  [198, 232, 17, 1],   /* 4 카르파티아 */
  [238, 236, 18, 0],   /* 5 아틀라스 */
  [214, 226, 16, 0],   /* 6 타우루스 */
  [220, 172, 19, 1],   /* 7 스칸디나비아 */
  [136, 258, 10, 1],   /* 8 이베리아 중앙 */
  [104, 262, 10, 1],   /* 9 페인라인 */
  [255, 196, 18, 1],   /* 10 캅카스 */
  [92, 262, 9, 1],     /* 11 스코틀랜드 */
  [190, 300, 15, 0],   /* 12 드라켄즈버그 (2부) */
  [124, 300, 10, 0],   /* 13 케이프 산맥 (2부) */
  /* ── 3부: 인도·동남아·동아시아 산맥 (2026-12-20) ── */
  [330, 230, 25, 1],   /* 14 히말라야 */
  [172, 255, 13, 0],   /* 15 서고츠 */
  [130, 270, 10, 0],   /* 16 동고츠 */
  [192, 250, 14, 0],   /* 17 안남 */
  [162, 260, 13, 0],   /* 18 샨 고원 */
  [182, 250, 14, 0],   /* 19 바리산 */
  [214, 240, 15, 1],   /* 20 일본 알프스 */
  [140, 260, 11, 0],   /* 21 태백산맥 */
  [202, 230, 13, 1],   /* 22 대만 산맥 */
  [170, 240, 13, 0],   /* 23 필리핀 산맥 */
  [262, 200, 19, 1],   /* 24 뉴기니 */
  /* ── 4부: 북아메리카·안데스·남극 산맥 (2026-12-20) ── */
  [168, 246, 14, 1],   /* 25 애팔래치아 */
  [280, 226, 24, 1],   /* 26 로키 */
  [236, 236, 15, 0],   /* 27 시에라마드레 */
  [330, 214, 26, 1],   /* 28 안데스 */
  [226, 190, 18, 1],   /* 29 남극 반도 산맥 */
];

/* =========================================================================
   래스터 — 폴리곤/타원 스팬 (even-odd, 캔버스 좌표)
   ========================================================================= */
function _spansForRow(rings, s, yc, out) {
  out.length = 0;
  for (let r = 0; r < rings.length; r++) {
    const pts = rings[r];
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const y0 = a[1] * s, y1 = b[1] * s;
      if ((y0 <= yc && y1 > yc) || (y1 <= yc && y0 > yc)) {
        const x0 = a[0] * s, x1 = b[0] * s;
        out.push(x0 + (yc - y0) / (y1 - y0) * (x1 - x0));
      }
    }
  }
  if (out.length > 1) out.sort((p, q) => p - q);
  return out;
}

/* =========================================================================
   충돌 비트마스크 — 육지 캔버스 격자 그대로(그림 픽셀 = 충돌 비트)
   ========================================================================= */
/* ── 2부: 튀르크 해협 물길(경도·위도) — landBuild(바다로 뚫기)·navBuild(격자 뱃길)가 함께 쓴다 ── */
const SEA_STRAITS_LON = [
  [[26.18, 40.14], [26.55, 40.38], [27.15, 40.58], [27.85, 40.80], [28.65, 40.94], [29.00, 41.02],
   [29.10, 41.16], [29.22, 41.32], [29.70, 41.75], [30.50, 42.10]]
];
let _STRAIT_W = null;
function seaStraitWorld() {
  if (_STRAIT_W) return _STRAIT_W;
  const G = _geo();
  const pr = (G && G.proj) ? G.proj : { lon0: -35, lat0: 72, pxLon: 200, pxLat: 262.5 };
  _STRAIT_W = SEA_STRAITS_LON.map(l => l.map(c => [(c[0] - pr.lon0) * pr.pxLon, (pr.lat0 - c[1]) * pr.pxLat]));
  return _STRAIT_W;
}
function landBuild() {
  if (LAND.ready) return LAND;
  const G = _geo(); if (!G) return LAND;
  const s = LAND.s;
  const mw = Math.ceil(SEA.W * s), mh = Math.ceil(SEA.H * s);
  LAND.mw = mw; LAND.mh = mh;
  const stride = (mw + 7) >> 3;
  const bits = new Uint8Array(stride * mh);
  const spans = [];
  const ports = (SEA && SEA.ports) ? SEA.ports : [];
  const rings = [];
  /* 2026-12-18 — 2부 남반구 확장(222개 폴리곤 × 14,372행) 대비: 폴리곤별 y 범위를 미리 구해
     그 행이 폴리곤 밖이면 건너뛴다(작은 섬 수백 개가 매 행 0을 훑던 비용 제거). */
  const _LBY = G.land.map(L => {
    let a = 1e9, b = -1e9;
    for (const q of L.pts) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
    return [a * s - 1, b * s + 1];
  });
  for (let y = 0; y < mh; y++) {
    const yc = y + 0.5;
    spans.length = 0;
    for (let li = 0; li < G.land.length; li++) {
      if (yc < _LBY[li][0] || yc > _LBY[li][1]) continue;
      const L = G.land[li];
      rings.length = 0; rings.push(L.pts);
      for (const h of (L.holes || [])) rings.push(h);
      _spansForRow(rings, s, yc, spans);
      for (let k = 0; k + 1 < spans.length; k += 2) _fillRowBits(bits, stride, y, spans[k], spans[k + 1]);
    }
    /* 항구 마을 바닥(뱃머리가 마을을 뚫지 않게) */
    for (const p of ports) {
      const hh = Math.round((p.sh || (p.sw || 120) * 0.86));
      const cx = p.x * s, cy = (p.y - hh * 0.30) * s;
      const rx = (p.sw || 120) * 0.34 * s, ry = (p.sw || 120) * 0.22 * s;
      if (Math.abs(yc - cy) > ry) continue;
      const t = (yc - cy) / ry;
      const half = rx * Math.sqrt(Math.max(0, 1 - t * t));
      _fillRowBits(bits, stride, y, cx - half, cx + half);
    }
  }
  /* 2026-12-19 — 2부: 튀르크 해협(다르다넬스·보스포루스)을 바다로 뚫는다.
     Natural Earth 50m 은 폭 1~3km 인 해협을 육지로 이어 그려서 흑해가 지중해와 끊긴 해로가 됐다.
     실제 물길 자리를 따라 물길을 뚫어 지중해↔흑해(카파) 항해·자동항해를 잇는다. */
  {
    const lines = seaStraitWorld();
    const R = 105;                                  /* 반폭(월드 px) — 210px 물길(격자 100px 뱃길이 지나갈 폭) */
    for (const line of lines) {
      for (let i = 0; i + 1 < line.length; i++) {
        const a = line[i], b = line[i + 1];
        const x0 = Math.floor((Math.min(a[0], b[0]) - R) * s), x1 = Math.ceil((Math.max(a[0], b[0]) + R) * s);
        const y0 = Math.floor((Math.min(a[1], b[1]) - R) * s), y1 = Math.ceil((Math.max(a[1], b[1]) + R) * s);
        const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
        for (let gy = Math.max(1, y0); gy <= Math.min(mh - 1, y1); gy++) {
          const wy = (gy + 0.5) / s;
          for (let gx = Math.max(1, x0); gx <= Math.min(mw - 1, x1); gx++) {
            const wx = (gx + 0.5) / s;
            let t = ((wx - a[0]) * dx + (wy - a[1]) * dy) / L2;
            t = t < 0 ? 0 : (t > 1 ? 1 : t);
            const qx = a[0] + dx * t, qy = a[1] + dy * t;
            if ((wx - qx) * (wx - qx) + (wy - qy) * (wy - qy) <= R * R) {
              const base = gy * stride + (gx >> 3);
              bits[base] &= ~(1 << (gx & 7));
            }
          }
        }
      }
    }
  }
  LAND.bits = bits;
  LAND.stride = stride;
  LAND.ready = true;
  return LAND;
}
function _fillRowBits(bits, stride, y, xa, xb) {
  let x0 = Math.max(0, Math.ceil(xa)), x1 = Math.min((stride << 3) - 1, Math.floor(xb));
  if (x1 < x0) return;
  const base = y * stride;
  const b0 = x0 >> 3, b1 = x1 >> 3;
  if (b0 === b1) { bits[base + b0] |= ((0xFF >> (7 - (x1 & 7))) & (0xFF << (x0 & 7))); return; }
  bits[base + b0] |= (0xFF << (x0 & 7)) & 0xFF;
  for (let b = b0 + 1; b < b1; b++) bits[base + b] = 0xFF;
  bits[base + b1] |= (0xFF >> (7 - (x1 & 7)));
}
/* 세계 좌표 → 육지 여부 */
function landAt(x, y) {
  const A = landBuild();
  if (!A.bits) return false;
  /* 2026-12-20 — 4부(세계 일주): 동서 양끝(x<0 ↔ x>=W)은 이어진 바다다 */
  if (typeof SEA !== 'undefined' && SEA.W) { if (x < 0) x += SEA.W; else if (x >= SEA.W) x -= SEA.W; }
  const gx = Math.floor(x * A.s), gy = Math.floor(y * A.s);
  if (gx < 0 || gy < 0 || gx >= A.mw || gy >= A.mh) return true;
  const p = gy * A.stride + (gx >> 3);
  return (A.bits[p] & (1 << (gx & 7))) !== 0;
}

/* =========================================================================
   타일 한 장 굽기
   ========================================================================= */
function landTileSync(tx, ty) {
  const key = tx + ',' + ty;
  const hit = LAND.cache[key];
  if (hit) { hit.t = ++LAND.tick; return hit.cv; }
  const cv = _bakeTile(tx, ty);
  if (!cv) return null;
  LAND.cache[key] = { cv: cv, t: ++LAND.tick };
  LAND.order.push(key);
  while (LAND.order.length > LAND.maxTiles) {
    let worst = -1, worstT = 1e18;
    for (let i = 0; i < LAND.order.length; i++) {
      const k = LAND.order[i], e = LAND.cache[k];
      if (!e) { worst = i; break; }
      if (e.t < worstT) { worstT = e.t; worst = i; }
    }
    if (worst < 0) break;
    delete LAND.cache[LAND.order.splice(worst, 1)[0]];
  }
  return cv;
}
function landTile(tx, ty) {
  const key = tx + ',' + ty;
  const hit = LAND.cache[key];
  if (hit) { hit.t = ++LAND.tick; return hit.cv; }
  return null;                 /* 화면 그리기는 큐에 넣고, 프레임 예산 안에서 한 장씩 굽는다 */
}
/* 화면 밖 타일 미리 굽기 — 바다 진입 페이드 동안 미리 채워 두면 첫 진입이 끊기지 않는다 */
function landPrefetch(wx, wy, n) {
  const TW = LAND.T / LAND.s;
  const cx = Math.floor((wx || 0) / TW), cy = Math.floor((wy || 0) / TW);
  const list = [];
  for (let r = 0; r <= 2; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      list.push([cx + dx, cy + dy]);
    }
  }
  let made = 0;
  const t0 = (typeof performance !== 'undefined') ? performance.now() : 0;
  for (const q of list) {
    if (made >= (n || 5)) break;
    if (LAND.cache[q[0] + ',' + q[1]]) continue;
    landTileSync(q[0], q[1]); made++;
    if (((typeof performance !== 'undefined') ? performance.now() : 0) - t0 > 300) break;
  }
  return made;
}

function _bakeTile(tx, ty) {
  const t0 = (typeof performance !== 'undefined') ? performance.now() : 0;
  const G = _geo(); if (!G) return null;
  const s = LAND.s, T = LAND.T, M = 56;
  const x0 = tx * T - M, y0 = ty * T - M, w = T + M * 2, h = T + M * 2;
  const R = { x0: x0, y0: y0, w: w, h: h };

  /* ---- 마스크들 ----
     2026-12-17: 폴리곤 198개를 타일마다 다시 훑던 것을, landBuild 가 이미 구운
     세계 비트마스크(LAND.bits, 캔버스 1:1 격자)를 그대로 읽는 것으로 바꿨다(같은 그림·같은 충돌). */
  const land = new Uint8Array(w * h);
  const spans = [];
  const A = landBuild();
  if (A.bits && A.s === s) {
    const stride = A.stride, bits = A.bits, mw = A.mw, mh = A.mh;
    for (let y = 0; y < h; y++) {
      const gy = y0 + y, row = y * w;
      if (gy < 0 || gy >= mh) continue;
      const base = gy * stride;
      for (let x = 0; x < w; x++) {
        const gx = x0 + x;
        if (gx < 0 || gx >= mw) continue;
        if (bits[base + (gx >> 3)] & (1 << (gx & 7))) land[row + x] = 1;
      }
    }
  } else {
    const rings = [];
    for (let y = 0; y < h; y++) {
      const yc = y0 + y + 0.5, row = y * w;
      for (const L of G.land) {
        rings.length = 0; rings.push(L.pts);
        for (const ho of (L.holes || [])) rings.push(ho);
        _spansForRow(rings, s, yc, spans);
        for (let k = 0; k + 1 < spans.length; k += 2) {
          const a = Math.max(0, Math.ceil(spans[k] - x0)), b = Math.min(w - 1, Math.floor(spans[k + 1] - x0));
          for (let x = a; x <= b; x++) land[row + x] = 1;
        }
      }
    }
  }
  R.land = land;

  /* 사막 — 2부: 사하라(G.desert) + 남부 아프리카(G.deserts[]) */
  const dm = new Uint8Array(w * h);
  const _desR = (G.deserts && G.deserts.length) ? G.deserts : (G.desert ? [G.desert] : []);
  for (let y = 0; y < h; y++) {
    _spansForRow(_desR, s, y0 + y + 0.5, spans);
    for (let k = 0; k + 1 < spans.length; k += 2) {
      const a = Math.max(0, Math.ceil(spans[k] - x0)), b = Math.min(w - 1, Math.floor(spans[k + 1] - x0));
      const row = y * w;
      for (let x = a; x <= b; x++) dm[row + x] = 1;
    }
  }
  R.dm = dm;

  /* 노이즈 — 2026-12-17: 반 해상도로 계산하고 쌍선형 보간(굽기 시간 40% 절감) */
  const hw = (w >> 1) + 2, hh = (h >> 1) + 2;
  const q1 = new Uint8Array(hw * hh), q2 = new Uint8Array(hw * hh);
  for (let y = 0; y < hh; y++) {
    const ay = y0 + y * 2;
    for (let x = 0; x < hw; x++) {
      const ax = x0 + x * 2;
      q1[y * hw + x] = (_vn(ax, ay, 78, 1) * 0.42 + _vn(ax, ay, 31, 2) * 0.36 + _vn(ax, ay, 14, 5) * 0.22) * 255;
      q2[y * hw + x] = (_vn(ax, ay, 11, 3) * 0.66 + _vn(ax, ay, 5, 4) * 0.34) * 255;
    }
  }
  const n1 = new Uint8Array(w * h), n2 = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const row = y * w, qy = y >> 1, fy = (y & 1) * 0.5;
    const r0 = qy * hw, r1 = (qy + 1) * hw;
    for (let x = 0; x < w; x++) {
      const qx = x >> 1, fx = (x & 1) * 0.5;
      const a1 = q1[r0 + qx] * (1 - fx) + q1[r0 + qx + 1] * fx;
      const b1 = q1[r1 + qx] * (1 - fx) + q1[r1 + qx + 1] * fx;
      n1[row + x] = a1 * (1 - fy) + b1 * fy;
      const a2 = q2[r0 + qx] * (1 - fx) + q2[r0 + qx + 1] * fx;
      const b2 = q2[r1 + qx] * (1 - fx) + q2[r1 + qx + 1] * fx;
      n2[row + x] = a2 * (1 - fy) + b2 * fy;
    }
  }
  R.n1 = n1; R.n2 = n2;

  /* 고도장 */
  const el = new Uint8Array(w * h);
  _splatRidges(el, R);
  R.el = el;

  /* 해안 거리(육지→바다) */
  R.cd = _coastDist(land, w, h);
  /* 본토 마스크 — 주변 41×41px 안에서 60% 이상이 땅인 픽셀만 '본토'로 본다.
     라군의 작은 섬·사취(폭 30~50px)는 주변이 대부분 바다라 여기서 걸린다(산맥 전용). */
  R.mo = _mainlandMask(land, w, h, 20, 0.60);
  if (LAND.profOn) LAND.pMask = ((typeof performance !== 'undefined') ? performance.now() : 0) - t0;

  /* 그림 */
  const img = _paint(R, G);
  const cv = document.createElement('canvas'); cv.width = T; cv.height = T;
  const g = cv.getContext('2d');
  g.putImageData(img, -M, -M);
  LAND.ms = ((typeof performance !== 'undefined') ? performance.now() : 0) - t0;
  LAND.lastMs = LAND.ms;
  LAND.lastR = R; LAND.lastImg = img;
  return cv;
}
function _vh(x, y) { return _h2(x, y); }

/* 본토 마스크 — 정적분(integral) 이미지로 41×41 박스의 땅 비율을 한 번에 구한다.
   섬·라군 사취 위에 산맥이 붙는 것을 막기 위한 픽셀별 판정. */
function _mainlandMask(land, w, h, rad, need) {
  const sw = w + 1;
  const I = new Uint32Array(sw * (h + 1));
  for (let y = 0; y < h; y++) {
    const row = y * w, cur = (y + 1) * sw, up = y * sw;
    let run = 0;
    for (let x = 0; x < w; x++) {
      run += land[row + x] ? 1 : 0;
      I[cur + x + 1] = I[up + x + 1] + run;
    }
  }
  const Mo = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - rad), y1 = Math.min(h - 1, y + rad), row = y * w;
    const up = y0 * sw, dn = (y1 + 1) * sw;
    for (let x = 0; x < w; x++) {
      if (!land[row + x]) continue;
      const x0 = Math.max(0, x - rad), x1 = Math.min(w - 1, x + rad);
      const s = I[dn + x1 + 1] - I[up + x1 + 1] - I[dn + x0] + I[up + x0];
      const area = (x1 - x0 + 1) * (y1 - y0 + 1);
      if (s >= area * need) Mo[row + x] = 1;
    }
  }
  return Mo;
}

function _splatRidges(el, R) {
  const G = _geo(), s = LAND.s;
  for (let ri = 0; ri < G.ridges.length; ri++) {
    const A = RIDGE_ATTR[ri] || [150, 0.8, 13, 1];
    const Rl = G.ridges[ri];
    for (let i = 0; i < Rl.length - 1; i++) {
      const ax = Rl[i][0] * s, ay = Rl[i][1] * s, bx = Rl[i + 1][0] * s, by = Rl[i + 1][1] * s;
      const len = Math.hypot(bx - ax, by - ay);
      if (len < 1) continue;
      const ux = (bx - ax) / len, uy = (by - ay) / len;
      const n = Math.max(1, Math.round(len / (A[2] * 0.30)));
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n;
        const seed = i * 977 + k;
        const a1 = _h1(seed, ri * 17 + 1);         /* 봉우리 높이 변동 */
        const a2 = _h1(seed + 8887, ri * 29 + 3);  /* 축 방향 지터 */
        const px = ax + (bx - ax) * t + ux * a2 * A[2] * 0.35;
        const py = ay + (by - ay) * t + uy * a2 * A[2] * 0.35;
        const ra = A[2] * (1.20 + 0.85 * a1);      /* 능선 방향으로 길게 */
        const rb = A[2] * (0.80 + 0.45 * a2);      /* 수직으로 */
        /* 두 줄 능선 — 산맥이 띠가 아니라 덩어리로 보이게 */
        for (let row2 = -1; row2 <= 1; row2++) {
          const off = row2 * A[2] * 0.85;
          const a3 = _h1(seed + row2 * 31 + 5, ri * 13 + 7);
          /* 가끔 큰 봉우리 — 실루엣이 들쭉날쭉하게 */
          const spike = (a3 > 0.86) ? 1.5 : 1;
          const amp = A[0] * (0.28 + 0.62 * a3) * spike * (row2 === 0 ? 1 : 0.80);
          _ellip(el, R, px - uy * off, py + ux * off, ux, uy, ra, rb, amp);
        }
      }
    }
  }
}
function _ellip(el, R, cx, cy, ux, uy, ra, rb, amp) {
  const ext = Math.max(ra, rb);
  const x0 = Math.max(0, Math.floor(cx - R.x0 - ext)), x1 = Math.min(R.w - 1, Math.ceil(cx - R.x0 + ext));
  const y0 = Math.max(0, Math.floor(cy - R.y0 - ext)), y1 = Math.min(R.h - 1, Math.ceil(cy - R.y0 + ext));
  for (let y = y0; y <= y1; y++) {
    const dy = (y + R.y0 + 0.5) - cy, row = y * R.w;
    for (let x = x0; x <= x1; x++) {
      const dx = (x + R.x0 + 0.5) - cx;
      const u = (dx * ux + dy * uy) / ra, v = (-dx * uy + dy * ux) / rb;
      const d2 = u * u + v * v;
      if (d2 >= 1) continue;
      const val = amp * Math.pow(1 - Math.sqrt(d2), 1.9);
      const i = row + x;
      if (val > el[i]) el[i] = val > 255 ? 255 : val;
    }
  }
}
/* 해안 거리 — 챔퍼 2패스, 최대 60 */
function _coastDist(land, w, h) {
  const D = new Uint8Array(w * h);
  const BIG = 250;
  for (let i = 0; i < w * h; i++) D[i] = land[i] ? BIG : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!D[i]) continue;
    let d = D[i];
    if (x > 0 && D[i - 1] + 1 < d) d = D[i - 1] + 1;
    if (y > 0) {
      if (D[i - w] + 1 < d) d = D[i - w] + 1;
      if (x > 0 && D[i - w - 1] + 1.4 < d) d = Math.round(D[i - w - 1] + 1.4);
      if (x < w - 1 && D[i - w + 1] + 1.4 < d) d = Math.round(D[i - w + 1] + 1.4);
    }
    if (d > 60) d = 60;
    D[i] = d;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; if (!D[i]) continue;
    let d = D[i];
    if (x < w - 1 && D[i + 1] + 1 < d) d = D[i + 1] + 1;
    if (y < h - 1) {
      if (D[i + w] + 1 < d) d = D[i + w] + 1;
      if (x < w - 1 && D[i + w + 1] + 1.4 < d) d = Math.round(D[i + w + 1] + 1.4);
      if (x > 0 && D[i + w - 1] + 1.4 < d) d = Math.round(D[i + w - 1] + 1.4);
    }
    if (d > 60) d = 60;
    D[i] = d;
  }
  return D;
}
/* =========================================================================
   그림 — 바탕 · 숲 · 밭 · 산맥 · 사막 · 해안 · 강 · 도시
   ========================================================================= */
/* ---------- 픽셀 쓰기 도우미 ---------- */
function _mixCol(c1, c2, t) {
  const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
  const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
  return lpack(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}
function _px(R, x, y, col) {
  const lx = x - R.x0, ly = y - R.y0;
  if (lx < 0 || ly < 0 || lx >= R.w || ly >= R.h) return;
  const i = ly * R.w + lx;
  if (!R.land[i]) return;
  R.u32[i] = col;
}
function _pxRaw(R, x, y, col) {
  const lx = x - R.x0, ly = y - R.y0;
  if (lx < 0 || ly < 0 || lx >= R.w || ly >= R.h) return;
  R.u32[ly * R.w + lx] = col;
}
function _rect(R, x, y, w2, h2, col) {
  for (let j = 0; j < h2; j++) for (let i = 0; i < w2; i++) _px(R, x + i, y + j, col);
}

/* ---------- 스프라이트 ---------- */
function _mkSprite(rows, pal) {
  const xs = [], ys = [], cs = [];
  for (let y = 0; y < rows.length; y++) {
    const r = rows[y];
    for (let x = 0; x < r.length; x++) {
      const ch = r[x];
      if (ch === '.' || ch === ' ') continue;
      const c = pal[ch];
      if (c === undefined) continue;
      xs.push(x - (r.length >> 1)); ys.push(y - rows.length + 1); cs.push(c);
    }
  }
  return { xs: xs, ys: ys, cs: cs };
}
const _P = lhex;
const SPR = {
  pine: _mkSprite(['.3.', '323', '323', '.2.', '.1.'], { '1': _P('#241c12'), '2': _P('#1c3823'), '3': _P('#3a6a3e'), '4': _P('#2c2118') }),
  pine2: _mkSprite(['.3.', '323', '323', '.2.', '.1.'], { '1': _P('#241c12'), '2': _P('#21402a'), '3': _P('#457a46'), '4': _P('#31251a') }),
  broad: _mkSprite(['.33.', '3223', '3223', '.22.', '.1..'], { '1': _P('#3c2c1d'), '2': _P('#2c4a21'), '3': _P('#5a8c30'), '4': _P('#3c2c1d') }),
  broad2: _mkSprite(['.33.', '3223', '3223', '.22.', '.1..'], { '1': _P('#42301f'), '2': _P('#34561f'), '3': _P('#6a9438'), '4': _P('#42301f') }),
  olive: _mkSprite(['.1.', '121', '.4.'], { '1': _P('#4c5b2c'), '2': _P('#627237'), '4': _P('#4a3a24') }),
  cyp: _mkSprite(['.1.', '121', '121', '121', '.4.'], { '1': _P('#22331e'), '2': _P('#2c4327'), '4': _P('#3b2c1d') }),
  palm: _mkSprite(['.1.', '123', '121', '.4.', '.4.'], { '1': _P('#3f6a2c'), '2': _P('#5f9a3c'), '3': _P('#86bd52'), '4': _P('#6b5330') }),
  bush: _mkSprite(['11', '12'], { '1': _P('#3a5526'), '2': _P('#527034') }),
};
function _blit(R, spr, x, y) {
  const xs = spr.xs, ys = spr.ys, cs = spr.cs;
  for (let k = 0; k < xs.length; k++) _px(R, x + xs[k], y + ys[k], cs[k]);
}

/* ---------- 2) 나일 ---------- */
function _nilePaint(R, G) {
  if (!G.nile || !G.nile.length) return;
  const s = LAND.s;
  const pts = [];
  const half = Math.ceil(G.nile.length / 2);
  for (let i = 0; i < half; i++) pts.push([G.nile[i][0] * s, G.nile[i][1] * s]);
  const green = _P('#5f8f43'), green2 = _P('#78a855'), crop = _P('#93b45c'), bank = _P('#c9b47a');
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])));
    for (let k = 0; k < n; k++) {
      const t = k / n, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
      const wide = 5.5;
      for (let dy = -wide; dy <= wide; dy++) for (let dx = -wide; dx <= wide; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > wide) continue;
        const ax = Math.round(cx + dx), ay = Math.round(cy + dy);
        const hh = _h1(ax, ay);
        if (d > wide - 1.2) { if (hh < 0.5) _px(R, ax, ay, bank); continue; }
        if (d < 1.6) _px(R, ax, ay, _P('#5f93b5'));
        else if (hh < 0.45) _px(R, ax, ay, crop);
        else _px(R, ax, ay, hh < 0.8 ? green : green2);
      }
    }
  }
  if (G.nileDelta) {
    const s2 = LAND.s;
    const ring = G.nileDelta;
    let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
    for (const p of ring) { minx = Math.min(minx, p[0] * s2); maxx = Math.max(maxx, p[0] * s2); miny = Math.min(miny, p[1] * s2); maxy = Math.max(maxy, p[1] * s2); }
    for (let y = Math.floor(miny); y <= maxy; y++) for (let x = Math.floor(minx); x <= maxx; x++) {
      let ins = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const xi = ring[i][0] * s2, yi = ring[i][1] * s2, xj = ring[j][0] * s2, yj = ring[j][1] * s2;
        if (((yi > y + 0.5) !== (yj > y + 0.5)) && (x + 0.5 < (xj - xi) * (y + 0.5 - yi) / (yj - yi) + xi)) ins = !ins;
      }
      if (!ins) {
        /* 경계 1칸은 디더로 부드럽게 */
        let near = false;
        for (let k = 0; k < 4 && !near; k++) {
          const dx = [1, -1, 0, 0][k], dy = [0, 0, 1, -1][k];
          let ins2 = false;
          const x2 = x + dx + 0.5, y2 = y + dy + 0.5;
          for (let i2 = 0, j2 = ring.length - 1; i2 < ring.length; j2 = i2++) {
            const xi = ring[i2][0] * s2, yi = ring[i2][1] * s2, xj = ring[j2][0] * s2, yj = ring[j2][1] * s2;
            if (((yi > y2) !== (yj > y2)) && (x2 < (xj - xi) * (y2 - yi) / (yj - yi) + xi)) ins2 = !ins2;
          }
          if (ins2) near = true;
        }
        if (near && _h1(x * 7, y * 7) < 0.5) _px(R, x, y, green2);
        continue;
      }
      const hh = _h1(x * 3, y * 3);
      const art = (TEX.art.egypt ? _artPick('egypt', 0, x, y) : 0);
      _px(R, x, y, art ? _mixCol(art, hh < 0.55 ? green : green2, 0.45) : (hh < 0.55 ? green : green2));
    }
    for (let k = 0; k < 5; k++) {
      const a = (k - 2) * 0.22;
      let cx = pts[pts.length - 1][0], cy = pts[pts.length - 1][1];
      for (let i = 0; i < 9; i++) {
        cx += Math.cos(a) * 1.0; cy -= 1.1;
        if (i / 9 > 0.15) _px(R, Math.round(cx), Math.round(cy), _P('#5f93b5'));
      }
    }
  }
}

/* ---------- 3) 밭 — 격자 패치워크(브릭)로 군집 배치 ---------- */
function _riverDist(px, py) {
  /* 가장 가까운 강까지의 거리(캔버스 px) */
  let best = 1e9;
  for (const rv of (TEX.temp ? [] : RIVERS)) {
    const pts = rv[1];
    for (let i = 0; i < pts.length - 1; i++) {
      const ax = (pts[i][0] - LON0) * PXL * LAND.s, ay = (LAT0 - pts[i][1]) * PXLAT * LAND.s;
      const bx = (pts[i + 1][0] - LON0) * PXL * LAND.s, by = (LAT0 - pts[i + 1][1]) * PXLAT * LAND.s;
      const dx = bx - ax, dy = by - ay;
      const L2 = dx * dx + dy * dy || 1;
      let t = ((px - ax) * dx + (py - ay) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const d = Math.hypot(px - ax - t * dx, py - ay - t * dy);
      if (d < best) best = d;
    }
  }
  return best;
}
let LON0 = -30, LAT0 = 72, PXL = 200, PXLAT = 262.5;

function _farmPaint(R, G, farm) {
  const w = R.w, h = R.h, x0 = R.x0, y0 = R.y0, s = LAND.s, P = G.proj;
  LON0 = P.lon0; LAT0 = P.lat0; PXL = P.pxLon; PXLAT = P.pxLat;
  const cell = 14;
  const gx0 = Math.floor((x0 - cell) / cell), gx1 = Math.ceil((x0 + w + cell) / cell);
  const gy0 = Math.floor((y0 - cell) / cell), gy1 = Math.ceil((y0 + h + cell) / cell);
  /* 도시 근접 — 마을 둘레에 밭이 모인다 */
  const towns = [];
  for (const t of TOWNS) {
    towns.push([(t[0] - P.lon0) * P.pxLon * s, (P.lat0 - t[1]) * P.pxLat * s]);
  }
  for (let gy = gy0; gy <= gy1; gy++) {
    for (let gx = gx0; gx <= gx1; gx++) {
      const cx = gx * cell + (cell >> 1), cy = gy * cell + (cell >> 1);
      const lx = cx - x0, ly = cy - y0;
      if (lx < 0 || ly < 0 || lx >= w || ly >= h) continue;
      const li = ly * w + lx;
      if (!R.land[li] || R.dm[li]) continue;
      const el = R.el[li];
      if (el > 30) continue;
      const lat = P.lat0 - ((cy + 0.5) / s) / P.pxLat;
      if (lat > 58) continue;
      const cd = R.cd[li];
      /* 군집 성향 — 해안·강·도시 근처 + 넓은 평야 */
      let zone = (_vn(cx, cy, 52, 21) - 0.62) * 2.2;
      let td = 1e9;
      for (const t of towns) { const d = Math.hypot(t[0] - cx, t[1] - cy); if (d < td) td = d; }
      /* 도시 바로 옆 소규모 군집 위주 — 초원은 밭 없이 둔다 */
      if (td < 46) zone += 0.85; else if (td < 80) zone += 0.35; else if (td < 130) zone += 0.08;
      if (cd < 26) zone += 0.28;
      const rd = _riverDist(cx, cy);
      if (rd < 14) zone += 0.30;
      if (lat < 42) zone -= 0.55;
      if (lat > 56) zone -= 0.95;
      if (_h1(gx * 3 + 1, gy * 7 + 5) < 0.42) continue;
      if (zone < 0.66) continue;
      /* 패치워크 — 셀을 꽉 채워 이웃 밭과 맞닿는다 */
      _fieldCell(R, G, gx, gy, cell, cx, cy);
    }
  }
}
function _isFarmCell(R, gx, gy, cell) {
  const cx = gx * cell + (cell >> 1), cy = gy * cell + (cell >> 1);
  const lx = cx - R.x0, ly = cy - R.y0;
  if (lx < 0 || ly < 0 || lx >= R.w || ly >= R.h) return false;
  return !!R.farm[ly * R.w + lx];
}
function _fieldCell(R, G, gx, gy, cell, cx, cy) {
  const hh = _h1(gx * 11, gy * 13), h2 = _h2(gx * 7, gy * 5);
  const s = LAND.s, P = G.proj;
  const lat = P.lat0 - ((cy + 0.5) / s) / P.pxLat;
  let base, alt;
  if (lat < 41) { base = 7 + ((hh * 3) | 0); alt = 11; }
  else if (hh < 0.14) { base = 4; alt = 5; }
  else if (hh < 0.40) { base = 0; alt = 1; }
  else if (hh < 0.54) { base = 2; alt = 12; }
  else if (hh < 0.86) { base = 7; alt = 9; }
  else { base = 11; alt = 13; }
  /* 불규칙 이랑 밭 — 칸마다 각도·폭이 다르고 가장자리가 들쭉날쭉 */
  const skew = (h2 - 0.5) * 9;
  const asp = 0.55 + hh * 0.9;
  const bx = cx - (cell >> 1), by = cy - (cell >> 1);
  for (let j = 0; j < cell; j++) {
    const v = (j + 0.5) / cell;                       /* 0..1 세로 위치 */
    const shape = Math.sin(v * Math.PI) * asp;        /* 가운데가 넓은 잎 모양 */
    const jag = (_h1(gx * 31 + j, gy * 17) - 0.5) * 0.34;
    const half = Math.round((cell * 0.78) * (shape + jag));
    if (half < 1) continue;
    const sh = Math.round(skew * (v - 0.5));
    const i0 = -half + sh, i1 = half + sh;
    for (let i = i0; i <= i1; i++) {
      const ax = cx + i, ay = by + j;
      const lx = ax - R.x0, ly = ay - R.y0;
      if (lx < 0 || ly < 0 || lx >= R.w || ly >= R.h) continue;
      const ii = ly * R.w + lx;
      if (!R.land[ii]) continue;
      /* 이랑 — 흙갈이 방향 줄무늬 */
      let col = FIELD[((j + (skew > 0 ? 1 : 0)) & 3) === 0 ? alt : base];
      _px(R, ax, ay, col);
      R.farm[ii] = 1;
    }
  }
}

/* ---------- 4) 숲 — 바닥을 어둡게 깔고 나무를 뭉쳐 심는다 ---------- */
function _forestDens(R, G, lx, ly) {
  const ax = R.x0 + lx, ay = R.y0 + ly;
  const lat = G.proj.lat0 - ((ay + 0.5) / LAND.s) / G.proj.pxLat;
  const v1 = R.n1[ly * R.w + lx] * 0.0039216, v2 = R.n2[ly * R.w + lx] * 0.0039216;
  const trop = clamp((46.5 - lat) / 12, 0, 1);
  let dry = trop * 0.55 + (v1 - 0.5) * 0.62 + (v2 - 0.5) * 0.30;
  let dens = (v1 - 0.53) * 3.4 + (v2 - 0.5) * 0.45 + (_vn(ax, ay, 46, 61) - 0.5) * 1.15;
  if (lat > 55.5) dens += 0.55;
  if (lat > 62) dens += 0.2;
  if (lat < 44 && dry > 0.35) dens -= 0.45;
  if (dry > 0.6) dens -= 0.9;
  const e = R.el[ly * R.w + lx];
  if (e > 26) dens -= (e - 26) * 0.011;
  return dens;
}
function _forestPaint(R, G) {
  const w = R.w, h = R.h, x0 = R.x0, y0 = R.y0;
  /* 1) 숲 바닥 */
  const floor = _P('#2b4520'), floor2 = _P('#345226');
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const i = row + x;
      if (!R.land[i] || R.dm[i] || R.farm[i]) continue;
      const d = _forestDens(R, G, x, y);
      if (d < 0.20) continue;
      const ax = x0 + x, ay = y0 + y;
      const edge = 0.20 + (0.22 * (0.5 + _bay(ax, ay)));
      if (d > edge) {
        const tc = TEX.forest ? _texPick('forest', ax, ay) : 0;
        if (tc) R.u32[i] = _mixCol(tc, R.u32[i], 0.62);
        else R.u32[i] = (ax + ay) & 1 ? floor : floor2;
      }
    }
  }
  /* 2) 나무 */
  const step = 4;
  const gx0 = Math.floor((x0 - 8) / step), gx1 = Math.ceil((x0 + w + 8) / step);
  const gy0 = Math.floor((y0 - 8) / step), gy1 = Math.ceil((y0 + h + 8) / step);
  for (let gy = gy0; gy <= gy1; gy++) {
    for (let gx = gx0; gx <= gx1; gx++) {
      const r1 = _h1(gx, gy), r2 = _h2(gx, gy * 5 + 7), r3 = _h1(gx * 13 + 5, gy * 7 + 3);
      const ax = gx * step + ((r1 * step) | 0), ay = gy * step + ((r2 * step) | 0);
      const lx = ax - x0, ly = ay - y0;
      if (lx < 0 || ly < 0 || lx >= w || ly >= h) continue;
      const i = ly * w + lx;
      if (!R.land[i] || R.dm[i] || R.farm[i]) continue;
      const dens = _forestDens(R, G, lx, ly);
      if (dens <= 0.12) continue;
      if (r3 > Math.min(1, dens) * 0.95) continue;
      const lat = G.proj.lat0 - ((ay + 0.5) / LAND.s) / G.proj.pxLat;
      const v1 = R.n1[i] * 0.0039216;
      const dry = clamp(((46.5 - lat) / 12) * 0.55 + (v1 - 0.5) * 0.62, 0, 1);
      let spr;
      if (lat > 55) spr = (r1 < 0.66) ? SPR.pine : SPR.pine2;
      else if (lat < 44 && dry > 0.35) spr = (r1 < 0.6) ? SPR.olive : SPR.cyp;
      else spr = (r1 < 0.5) ? SPR.broad : SPR.broad2;
      _blit(R, spr, ax, ay);
    }
  }
}

/* ---------- 5) 강 · 호수 ---------- */
function _waterPaint(R, G) {
  const s = LAND.s, P = G.proj;
  const deep = _P('#4a7f9e'), mid = _P('#5f93b5'), light = _P('#7fb2cc');
  const line = (pts, wid) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.8));
      for (let k = 0; k < n; k++) {
        const t = k / n, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
        const r = wid;
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const ax = Math.round(cx + dx), ay = Math.round(cy + dy);
          _px(R, ax, ay, d < r * 0.45 ? mid : (d < r * 0.8 ? deep : light));
        }
      }
    }
  };
  for (const rv of RIVERS) {
    const pts = rv[1].map(p => [(p[0] - P.lon0) * P.pxLon * s, (P.lat0 - p[1]) * P.pxLat * s]);
    let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
    for (const p of pts) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); }
    if (maxx < R.x0 - 6 || minx > R.x0 + R.w + 6 || maxy < R.y0 - 6 || miny > R.y0 + R.h + 6) continue;
    line(pts, Math.max(1, rv[0] * 0.85));
  }
  for (const lk of LAKES) {
    const cx = (lk[0] - P.lon0) * P.pxLon * s, cy = (P.lat0 - lk[1]) * P.pxLat * s;
    const rx = lk[2], ry = lk[3];
    if (cx + rx < R.x0 || cx - rx > R.x0 + R.w || cy + ry < R.y0 || cy - ry > R.y0 + R.h) continue;
    for (let dy = -ry; dy <= ry; dy++) for (let dx = -rx; dx <= rx; dx++) {
      const d = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry);
      if (d > 1) continue;
      const ax = Math.round(cx + dx), ay = Math.round(cy + dy);
      const col = d > 0.78 ? light : (d > 0.45 ? deep : mid);
      if (lk[4]) _px(R, ax, ay, d > 0.7 ? _P('#b9c8bd') : _P('#8fb3ad'));
      else _px(R, ax, ay, col);
    }
  }
  if (G.nile) {
    const pts = [];
    const half = Math.ceil(G.nile.length / 2);
    for (let i = 0; i < half; i++) pts.push([G.nile[i][0] * s, G.nile[i][1] * s]);
    line(pts, 1.1);
  }
}

/* ---------- 6) 해안 ---------- */
const CLIFF_ZONES = [
  [-1.8, 2.4, 50.6, 51.6, 2],    /* 도버 해협 백악 */
  [-1.9, 0.8, 49.0, 50.3, 2],    /* 노르망디 */
  [-5.2, -1.2, 47.4, 48.9, 1],   /* 브르타뉴 */
  [-6.2, -2.6, 49.9, 55.4, 1],   /* 콘월·웨일스 */
  [-6.0, -1.8, 55.4, 59.0, 1],   /* 스코틀랜드 */
  [4.0, 13.0, 57.5, 70.5, 1],    /* 노르웨이 */
  [15.0, 26.0, 55.5, 66.0, 1],   /* 스웨덴·핀란드 */
  [-10.5, -7.6, 36.6, 44.0, 1],  /* 이베리아 대서양 */
  [-1.5, 3.5, 36.0, 42.2, 4],    /* 이베리아 지중해 */
  [13.0, 24.5, 34.5, 46.0, 3],   /* 크로아티아·그리스 */
  [26.0, 40.5, 35.5, 42.5, 3],   /* 튀르키예 */
  [32.0, 36.5, 44.0, 45.8, 4],   /* 크림 */
  [8.0, 10.0, 38.5, 41.5, 3],    /* 사르데냐 */
  [8.4, 9.6, 41.2, 43.2, 3],     /* 코르시카 */
  [27.0, 29.5, 40.9, 45.5, 1],   /* 흑해 서안 */
  [12.0, 16.5, 36.4, 38.5, 3],   /* 시칠리아 */
];
function _cliffKind(lon, lat) {
  for (const z of CLIFF_ZONES) if (lon >= z[0] && lon <= z[1] && lat >= z[2] && lat <= z[3]) return z[4];
  return 0;
}
function _coastPaint(R, G) {
  const w = R.w, h = R.h, x0 = R.x0, y0 = R.y0, s = LAND.s, P = G.proj;
  const wet = _P('#bfae86'), sand = _P('#dcc999'), sand2 = _P('#cbb783');
  for (let y = 0; y < h; y++) {
    const ay = y0 + y;
    const lat = P.lat0 - ((ay + 0.5) / s) / P.pxLat;
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const i = row + x;
      if (!R.land[i]) continue;
      const c = R.cd[i];
      if (c > 4) continue;
      const ax = x0 + x;
      const lon = P.lon0 + ((ax + 0.5) / s) / P.pxLon;
      const b = _bay(ax, ay);
      const ck = _cliffKind(lon, lat);
      if (ck) {
        const rock = ck === 2 ? LP.chalk : (ck === 1 ? LP.ash : (ck === 3 ? LP.rockHi : LP.clay));
        const k = (ck === 2 ? 1 : 0) + (2 + ((_h2(ax, ay) * 3) | 0));
        const col = rock[Math.min(rock.length - 1, k)];
        if (c === 1) _px(R, ax, ay, rock[0]);
        else if (c === 2) { if (b > -0.05) _px(R, ax, ay, col); }
        continue;
      }
      if (c === 1) _px(R, ax, ay, wet);
      else if (c === 2) { if (b > -0.22) _px(R, ax, ay, sand); }
      else if (c === 3) { if (b > 0.12) _px(R, ax, ay, sand2); }
      else if (c === 4) { if (b > 0.34) _px(R, ax, ay, sand2); }
    }
  }
}

function _paint(R, G) {
  const w = R.w, h = R.h, x0 = R.x0, y0 = R.y0, s = LAND.s, P = G.proj;
  const img = (function () {
    if (typeof ImageData !== 'undefined') { try { return new ImageData(w, h); } catch (e) { } }
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    return c.getContext('2d').createImageData(w, h);
  })();
  const u32 = new Uint32Array(img.data.buffer);
  R.u32 = u32;
  const _pb0 = (typeof performance !== 'undefined') ? performance.now() : 0;
  const land = R.land, dm = R.dm, el = R.el, cd = R.cd, n1 = R.n1, n2 = R.n2;
  /* 경도 경계를 픽셀 x 문턱으로 미리 바꿔 둔다(픽셀마다 나눗셈 금지) */
  const lonX4 = (4.0 - P.lon0) * s * P.pxLon - x0;
  const lonXm2 = (-2.0 - P.lon0) * s * P.pxLon - x0;
  /* 2026-12-20 — 3부 권역 경계(수에즈 동쪽): 인도(63°~92°) · 동남아(92°~110° 남부) · 동아시아(북부·일본) */
  const lonX63 = (63.0 - P.lon0) * s * P.pxLon - x0;
  const lonX92 = (92.0 - P.lon0) * s * P.pxLon - x0;
  const lonX110 = (110.0 - P.lon0) * s * P.pxLon - x0;
  /* 2026-12-20 — 4부: 신대륙(아메리카·카리브) 경계(서경 34.5°) — 이보다 서쪽이면 america/caribbean 일러스트 */
  const lonXA = (-34.5 - P.lon0) * s * P.pxLon - x0;

  /* ---------- 1) 바탕 ---------- */
  for (let y = 0; y < h; y++) {
    const ay = y0 + y;
    const lat = P.lat0 - ((ay + 0.5) / s) / P.pxLat;
    const trop = clamp((46.5 - lat) / 12, 0, 1);
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const i = row + x;
      if (!land[i]) continue;
      const ax = x0 + x;
      const e = el[i], dd = dm[i];
      const v1 = n1[i] * 0.0039216, v2 = n2[i] * 0.0039216;
      const b = _bay(ax, ay);
      let dry = trop * 0.55 + (v1 - 0.5) * 0.62 + (v2 - 0.5) * 0.30 + dd * 0.85;
      /* 2026-12-20 — 3부 몬순 아시아(인도·동남아·중국·조선·일본)는 기본 바탕을 초록으로 (호주는 제외) */
      if (x > lonX63 && lat > -11 && lat < 40 && dry > 0.30) dry = 0.30 + (dry - 0.30) * 0.42;
      if (dry < 0) dry = 0; else if (dry > 0.999) dry = 0.999;
      let ramp;
      if (dd) ramp = LP.sand;
      else if (lat > 63.0) ramp = LP.tundra;
      else if (lat < -50.0) ramp = LP.tundra;          /* 4부 — 남극 대륙 바탕(그 위에 _snowPaint 빙하) */
      else if (lat > 55.0) ramp = LP.boreal;
      else if (dry < 0.28) ramp = LP.lush;
      else if (dry < 0.50) ramp = LP.mid;
      else if (dry < 0.72) ramp = LP.dry;
      else ramp = LP.tan;
      const L = ramp.length;
      let t = 0.48 + (v1 - 0.5) * 0.52 + (v2 - 0.5) * 0.16 + b * 0.13;
      if (e > 48) t -= (e - 48) * 0.0042;
      let idx = (t * (L - 1)) | 0;
      /* 잔디 결 — 3px 얼룩 디더 (16비트 월드맵 질감) */
      const t2 = _h2(ax >> 1, ay >> 1);
      if (t2 > 0.66) idx += 1; else if (t2 < 0.34) idx -= 1;
      if (idx < 0) idx = 0; else if (idx > L - 1) idx = L - 1;
      let col = ramp[idx];
      /* 사막 — 사구 물결 (그림이 없을 때만) */
      if (dd && !TEX.artN) {
        const warp = _vn(ax, ay, 27, 7) - 0.5 + (_vn(ax, ay, 9, 8) - 0.5) * 0.45;
        const sn = Math.sin((ax * 0.028 + ay * 0.017 + warp * 1.9) * 6.283);
        let di = 0;
        if (sn > 0.62) di = 2; else if (sn > 0.2) di = 1; else if (sn < -0.66) di = -2; else if (sn < -0.24) di = -1;
        const hi = LP.sandHi;
        let k = 2 + di + (((v2 - 0.5) * 2.2) | 0);
        if (k < 0) k = 0; else if (k > 6) k = 6;
        col = hi[k];
        /* 자갈·암석 — 드물고 작게(사막 얼룩이 지지 않게) */
        const hz = _vn(ax, ay, 17, 11);
        if (hz > 0.86) col = LP.clay[1 + ((_h2(ax, ay) * 3) | 0)];
        else if (hz > 0.76 && _h1(Math.floor(ax / 2), Math.floor(ay / 2)) < 0.35) col = LP.clay[0];
      }
      /* 지역 16비트 일러스트 — 구획마다 변형·오프셋을 바꿔 깔고 경계에서 섞는다(반복 무늬 제거) */
      if (TEX.artN) {
        let fam;
        if (dd) fam = 'egypt';
        else if (e > 46) fam = 'alps';
        else if (x > lonX63) {
          /* 3부: 경도·위도로 인도↔동남아↔동아시아 일러스트를 고른다 */
          if (x > lonX110) fam = (lat > 20 && lat < 46) ? 'eastasia' : 'seasia';
          else if (x > lonX92) fam = (lat < 22) ? 'seasia' : 'eastasia';
          else fam = (lat < 32) ? 'india' : 'temp';
          if (!TEX.art[fam]) fam = 'temp';
        } else if (x < lonXA) {
          /* 4부(2026-12-20): 아메리카 — 카리브(< 25.5°) · 북아메리카 온대(25.5~56°) · 그 북쪽은 기존 계열(temp)
             남극권(남위 50° 이하)은 일러스트 없이 바탕(툰드라)+빙하 */
          if (lat < -50.0) fam = 'temp';
          else if (lat < 25.5) fam = 'caribbean';
          else if (lat < 56.0) fam = 'america';
          else fam = 'temp';
          if (!TEX.art[fam]) fam = 'temp';
        } else if (lat < 44.2) fam = (x > lonX4 || (x > lonXm2 && lat < 41.6)) ? 'med' : 'iberia';
        else fam = 'temp';
        const art = (TEX.art[fam] ? _artSample(fam, ax, ay) : _texPick('grass', ax, ay));
        if (art) {
          col = _mixCol(art, col, dd ? 0.30 : 0.14);
          /* 지중해 — 42~45° 사이에서 서서히 따뜻한 황토빛으로 (경계선 없이). 3부 동쪽(x>lonX63)·아메리카(x<lonXA)는 제외 */
          const warm = (x > lonXA && x < lonX63) ? clamp((45.2 - lat) / 2.6, 0, 1) : 0;
          if (warm > 0.02) col = _mixCol(col, lpack(206, 178, 104), 0.26 * warm);
        } else {
          const tc = dd ? _texPick('sand', ax, ay) : _texPick('grass', ax, ay);
          if (tc) col = _mixCol(col, tc, dd ? 0.55 : 0.46);
        }
      }
      u32[i] = col;
    }
  }

  if (LAND.profOn) LAND.pBase = ((typeof performance !== 'undefined') ? performance.now() : 0) - _pb0;

  /* ---------- 2) 나일 강 골짜기·삼각주 ---------- */
  _nilePaint(R, G);

  /* ---------- 3) 밭 · 4) 숲 ----------
     지역 일러스트가 있으면 밭·숲은 그림이 이미 갖고 있다 — 절차 생성은 건너뛴다 */
  const farm = new Uint8Array(w * h);
  R.farm = farm;
  if (!TEX.artN) {
    _farmPaint(R, G, farm);
    _forestPaint(R, G);
  }

  /* ---------- 5) 강 · 호수 ---------- */
  _waterPaint(R, G);

  /* ---------- 6) 해안 ---------- */
  _coastPaint(R, G);

    /* ---------- 7) 산맥 ---------- */
  _mountainPaint(R, G);

  /* ---------- 8) 길 · 도시 ---------- */
  _townPaint(R, G);

  /* ---------- 9) 북쪽 설원 ---------- */
  _snowPaint(R, G);

  if (LAND.profOn) LAND.pRest = ((typeof performance !== 'undefined') ? performance.now() : 0) - _pb0 - (LAND.pBase || 0);
  return img;
}

/* ---------- 7) 산맥 — images 생성 산맥 스프라이트(설산·암릉·숲 능선·원경)를 겹쳐 깐다 ----------
   옛 코드 봉우리(일렬 이빨) 대신, 실제 산악 일러스트를 알파 컷아웃해 능선을 따라
   원경(헤이즈) → 중경 → 근경 순으로 크기·위치를 달리해 겹친다. */
const MTNS = { spr: {}, n: 0, order: [] };
function mtnLoad() {
  if (typeof MTNSPR === 'undefined' || !MTNSPR) return;
  for (const k in MTNSPR) {
    const def = MTNSPR[k];
    _SEATEX.want++;
    const im = new Image();
    im.onerror = function () { _SEATEX.done++; };
    im.onload = function () {
      try {
        const c = document.createElement('canvas'); c.width = def.w; c.height = def.h;
        const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
        g.drawImage(im, 0, 0);
        const d = g.getImageData(0, 0, def.w, def.h).data;
        const n = def.w * def.h;
        const px = new Uint32Array(n), al = new Uint8Array(n);
        for (let i = 0; i < n; i++) {
          const o = i * 4;
          al[i] = d[o + 3];
          px[i] = lpack(d[o], d[o + 1], d[o + 2]);
        }
        MTNS.spr[k] = { w: def.w, h: def.h, ar: def.ar || def.w / def.h, px: px, al: al, sc: {} };
        MTNS.n++; MTNS.order.push(k);
        LAND.cache = {}; LAND.order = [];
      } catch (e) { }
      _SEATEX.done++;
    };
    im.src = def.d;
  }
}
/* 모놀리식 빌드: 04d·04e 가 이미 앞에서 실행돼 전역이 있으면 바로 디코딩한다.
   외부 웹/라이트 빌드는 전역이 없으므로 여기서는 아무 것도 하지 않고, ensureSeaTexLoaded() 가 부른다. */
if (typeof LANDTEX !== 'undefined' && typeof MTNSPR !== 'undefined') seaTexDecodeStart();
/* 표시 폭별로 미리 박스 평균 축소 — 굽는 동안 픽셀마다 재샘플하지 않는다 */
function _mtnScaled(spr, w) {
  w = Math.max(24, Math.round(w / 8) * 8);
  const hit = spr.sc[w];
  if (hit) return hit;
  const h = Math.max(8, Math.round(w / spr.ar));
  const px = new Uint32Array(w * h), al = new Uint8Array(w * h);
  const sx = spr.w / w, sy = spr.h / h;
  for (let y = 0; y < h; y++) {
    const y0 = (y * sy) | 0, y1 = Math.max(y0 + 1, ((y + 1) * sy) | 0);
    for (let x = 0; x < w; x++) {
      const x0 = (x * sx) | 0, x1 = Math.max(x0 + 1, ((x + 1) * sx) | 0);
      let r = 0, g = 0, b = 0, a = 0, cnt = 0;
      for (let yy = y0; yy < y1; yy++) {
        const row = yy * spr.w;
        for (let xx = x0; xx < x1; xx++) {
          const ai = spr.al[row + xx]; cnt++;
          if (!ai) continue;
          const c = spr.px[row + xx];
          r += (c & 255) * ai; g += ((c >> 8) & 255) * ai; b += ((c >> 16) & 255) * ai; a += ai;
        }
      }
      const i = y * w + x;
      if (!a) { al[i] = 0; continue; }
      px[i] = lpack(r / a, g / a, b / a);
      al[i] = Math.min(255, Math.round(a / Math.max(1, cnt)));
    }
  }
  const out = { w: w, h: h, px: px, al: al };
  spr.sc[w] = out;
  return out;
}
/* 스프라이트 하나를 바닥선(baseY)에 맞춰 놓는다 — 아래 16%는 알파로 지형에 녹인다 */
function _blitMassif(R, spr, cx, baseY, w, alpha, tint, tintAmt, feather) {
  const S = _mtnScaled(spr, w);
  const X = Math.round(cx - S.w / 2), Y = Math.round(baseY - S.h);
  const fade = Math.max(5, Math.round(S.h * 0.16));
  /* 2026-12-18 — 원경 헤이즈 스프라이트는 사각 캔버스째 흐린 그림이라, 그대로 찍으면
     육지 위에 '회색 반투명 사각형'이 얹힌 것처럼 보였다(사용자 스샷 1000025644).
     feather>0 이면 위·좌우 가장자리를 부드럽게 녹여 사각 테두리를 없앤다. */
  const FE = feather || 0;
  const fh = FE ? Math.max(6, Math.round(S.h * FE)) : 0;
  const fw = FE ? Math.max(8, Math.round(S.w * FE)) : 0;
  for (let y = 0; y < S.h; y++) {
    const ay = Y + y;
    if (ay < R.y0 || ay >= R.y0 + R.h) continue;
    const row = (ay - R.y0) * R.w, srow = y * S.w;
    let edge = 1;
    if (y > S.h - 1 - fade) edge = (S.h - 1 - y) / fade;
    if (fh && y < fh) edge *= y / fh;
    if (edge <= 0.01) continue;
    for (let x = 0; x < S.w; x++) {
      const ax = X + x;
      if (ax < R.x0 || ax >= R.x0 + R.w) continue;
      const si = srow + x;
      const sai = S.al[si];
      if (!sai) continue;
      let e2 = edge;
      if (fw) { const dxe = Math.min(x, S.w - 1 - x); if (dxe < fw) e2 *= dxe / fw; }
      if (e2 <= 0.01) continue;
      const i = row + (ax - R.x0);
      if (!R.land[i]) continue;
      /* 해안선·섬 — 본토 안쪽 픽셀에만 찍는다(설산이 백사장·라군 섬 위로 흘러내리던 문제) */
      if (R.cd[i] < MTN_COAST_GAP) continue;
      if (R.mo && !R.mo[i]) continue;
      const av = (sai / 255) * alpha * e2;
      if (av <= 0.02) continue;
      let c = S.px[si];
      if (tintAmt > 0) c = _mixCol(c, tint, tintAmt);
      R.u32[i] = av >= 0.996 ? c : _mixCol(R.u32[i], c, av);
    }
  }
}
/* 봉우리 바닥이 실제로 땅인지 — 라군의 작은 섬 위에 설산이 서는 것을 막는다 */
function _landSupport(R, cx, cy, rad) {
  let n = 0, t = 0;
  for (let rr = 0.6; rr <= 2.2; rr += 0.8) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const x = Math.round(cx + i * rad * rr - R.x0), y = Math.round(cy + j * rad * rr * 0.55 - R.y0);
    t++;
    if (x < 0 || y < 0 || x >= R.w || y >= R.h) { n++; continue; }   /* 타일 밖은 땅으로 본다 */
    if (R.land[y * R.w + x]) n++;
  }
  return n / t;
}
/* 2026-12-17: 산맥은 '본토 내륙'에만 세운다.
   옛 검사는 바닥점 주변만 봐서, 바닥은 내륙인데 폭 300~400px 짜리 스프라이트가
   라군·작은 섬·사취 위로 흘러내렸다(베네치아 남동쪽 설산). 세 겹으로 막는다.
     ① 바닥점은 해안에서 충분히 떨어져 있어야 (cd ≥ 산맥 폭에 비례)
     ② 넓은 반경(폭의 2.8배)의 땅 비율 — 섬·사취·라군 배제
     ③ _blitMassif 는 해안선 MTN_COAST_GAP px 안쪽 픽셀에 찍지 않는다 */
const MTN_COAST_GAP = 7;
function _mtnSpotOk(R, cx, cy, A) {
  const w = R.w, h = R.h;
  const lx = Math.round(cx - R.x0), ly = Math.round(cy - R.y0);
  if (lx < 0 || ly < 0 || lx >= w || ly >= h) return false;
  const i = ly * w + lx;
  if (!R.land[i]) return false;
  const cdMin = Math.min(52, Math.max(16, A[2] * 1.5));     /* ① 해안 이격 */
  if (R.cd[i] < cdMin) return false;
  if (_landSupport(R, cx, cy, A[2] * 2.8) < 0.72) return false;   /* ② 넓은 땅 */
  if (R.mo && !R.mo[i]) return false;                            /* ③ 주변이 바다뿐인 섬·사취 금지 */
  return true;
}
/* 스프라이트 발자국(사각형) 검사 — 바다·해안 띠에 걸친 스프라이트는 통째로 건너뛴다.
   일부만 해안에서 잘리면 흰 눈 덩어리가 사취·섬에 붙은 채 남기 때문이다. */
function _mtnFootOk(R, cx, baseY, w, h) {
  if (w < 8 || h < 4) return true;
  const X = Math.round(cx - w / 2), Y = Math.round(baseY - h);
  const step = Math.max(2, Math.round(w / 40));
  let good = 0, bad = 0;
  for (let y = Y; y < baseY; y += step) {
    if (y < R.y0 || y >= R.y0 + R.h) { bad += Math.ceil(w / step); continue; }
    const row = (y - R.y0) * R.w;
    for (let x = X; x < X + w; x += step) {
      if (x < R.x0 || x >= R.x0 + R.w) { bad++; continue; }
      const i = row + (x - R.x0);
      if (R.land[i] && R.cd[i] >= MTN_COAST_GAP) good++; else bad++;
    }
  }
  return good + bad > 0 && bad / (good + bad) <= 0.42;
}
const MTN_SNOW = ['snow_broad', 'snow_peak', 'snow_ridge', 'snow_peak', 'snow_broad'];
const MTN_DRY = ['dry', 'rock', 'dry', 'rock'];
const HAZE_TINT = lpack(150, 172, 190);
/* 산맥 — 원경(헤이즈) 한 줄을 먼저 깔고, 근경 설산·암릉을 그 위에 겹친다.
   스프라이트는 불투명 컷아웃으로 찍고 바닥만 알파로 녹인다(체커 디더 없음). */
function _mountainPaint(R, G) {
  const s = LAND.s;
  if (!MTNS.n) return;
  const w = R.w, h = R.h, x0 = R.x0, y0 = R.y0;
  for (let ri = 0; ri < G.ridges.length; ri++) {
    const A = RIDGE_ATTR[ri] || [150, 0.8, 13, 1];
    const Rl = G.ridges[ri];
    const snow = A[3] === 1;
    const list = snow ? MTN_SNOW : MTN_DRY;
    /* 능선을 10px 간격으로 촘촘히 */
    const pts = [];
    for (let i = 0; i < Rl.length - 1; i++) {
      const ax = Rl[i][0] * s, ay = Rl[i][1] * s, bx = Rl[i + 1][0] * s, by = Rl[i + 1][1] * s;
      const len = Math.hypot(bx - ax, by - ay);
      const n = Math.max(1, Math.round(len / 10));
      for (let k = 0; k < n; k++) { const t = k / n; pts.push([ax + (bx - ax) * t, ay + (by - ay) * t]); }
    }
    if (Rl.length) pts.push([Rl[Rl.length - 1][0] * s, Rl[Rl.length - 1][1] * s]);
    if (pts.length < 2) continue;
    let near = false;
    for (const p of pts) if (p[0] > x0 - 340 && p[0] < x0 + w + 340 && p[1] > y0 - 340 && p[1] < y0 + h + 220) { near = true; break; }
    if (!near) continue;
    for (let pass = 0; pass < 2; pass++) {
      const sp = A[2] * (pass === 0 ? 1.35 : 0.85);
      let acc = 0, next = 0, idx = 0;
      for (let i = 1; i < pts.length; i++) {
        acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        if (acc < next) continue;
        const q = pts[i];
        const r1 = _h1(ri * 131 + i * 7 + pass * 977, 3), r2 = _h1(ri * 71 + i * 13 + pass * 31, 9);
        next = acc + sp * (0.55 + 0.6 * r1);
        idx++;
        const cx = q[0] + (r1 - 0.5) * sp;
        const cy = q[1] + (r2 - 0.5) * A[2] * 2.2 + (pass === 0 ? -A[2] * 0.9 : 0);
        if (cx < x0 - 300 || cx > x0 + w + 300 || cy < y0 - 300 || cy > y0 + h + 40) continue;
        const lxi = Math.max(0, Math.min(w - 1, Math.round(cx - x0))), lyi = Math.max(0, Math.min(h - 1, Math.round(cy - y0)));
        if (!R.land[lyi * w + lxi]) continue;
        if (_landSupport(R, cx, cy, A[2] * 2.0) < 0.88) continue;
        if (!_mtnSpotOk(R, cx, cy, A)) continue;                 /* 바다·라군·작은 섬 위 금지 */
        let key;
        if (pass === 0) key = snow ? 'haze' : 'haze';
        else if (A[0] < 150 && r2 > 0.62 && MTNS.spr.forest && idx % 4 === 0) key = 'forest';
        else if (snow && r2 > 0.82) key = 'rock';               /* 설산 사이 암봉 — 흰 띠가 끊긴다 */
        else key = list[(idx + (r1 * 3 | 0)) % list.length];
        const spr = MTNS.spr[key];
        if (!spr) continue;
        if (pass === 1 && r2 < 0.14) continue;                 /* 가끔 빈틈 — 줄무늬가 아니라 산맥 */
        const hgt = Math.round(A[0] * (pass === 0 ? 0.155 : 0.14) * (0.45 + 1.15 * r2));
        if (hgt < 7) continue;
        const ww2 = Math.round(hgt * spr.ar * (0.8 + 0.4 * r1));
        if (!_mtnFootOk(R, cx, cy, ww2, Math.round(ww2 / spr.ar))) continue;   /* 스프라이트 발자국이 바다에 걸치면 통째로 건너뜀 */
        _blitMassif(R, spr, cx, cy, ww2, pass === 0 ? 0.80 : 1, pass === 0 ? HAZE_TINT : 0, pass === 0 ? 0.38 : 0,
                    pass === 0 ? 0.46 : 0);
      }
    }
  }
}

/* ---------- 8) 길 · 도시 ---------- */
const ROADS = [
  [[-0.12, 51.50], [1.08, 51.28], [1.31, 51.13]],
  [[-0.12, 51.50], [-1.26, 51.75], [-2.59, 51.45], [-3.53, 50.72]],
  [[-0.12, 51.50], [-1.31, 51.06], [-2.36, 51.38], [-2.59, 51.45]],
  [[-0.12, 51.50], [-1.08, 53.96], [-1.15, 52.95]],
  [[2.35, 48.86], [1.10, 49.44]], [[2.35, 48.86], [4.03, 49.26], [6.18, 49.12]],
  [[2.35, 48.86], [1.90, 47.90], [0.69, 47.39], [1.44, 43.60], [-0.58, 44.84]],
  [[2.35, 48.86], [4.83, 45.76], [4.81, 43.95], [3.88, 43.61]],
  [[2.35, 48.86], [4.35, 50.85], [4.40, 51.22], [5.12, 52.09]],
  [[6.96, 50.94], [8.68, 50.11], [11.08, 49.45], [11.58, 48.14], [13.05, 47.81], [16.37, 48.21]],
  [[8.68, 50.11], [9.73, 52.37], [10.41, 53.25], [9.99, 53.55]],
  [[11.08, 49.45], [13.74, 51.05], [14.55, 52.35], [16.93, 52.41], [21.01, 52.23]],
  [[16.37, 48.21], [19.04, 47.50], [20.46, 44.82], [23.32, 42.70], [26.10, 44.43]],
  [[19.04, 47.50], [18.23, 46.07], [15.98, 45.81], [13.80, 45.70], [12.33, 45.44]],
  [[19.04, 47.50], [19.94, 50.06], [21.01, 52.23]],
  [[-3.70, 40.42], [-4.02, 39.86], [-4.78, 37.88], [-5.98, 37.39]],
  [[-3.70, 40.42], [-0.88, 41.65], [2.17, 41.39]],
  [[-3.70, 40.42], [-4.72, 41.65], [-3.70, 42.34], [-2.93, 43.26]],
  [[-4.02, 39.86], [-5.66, 40.97], [-8.43, 40.21], [-8.61, 41.15]],
  [[-5.98, 37.39], [-4.42, 36.72], [-3.60, 37.18]], [[-4.78, 37.88], [-3.60, 37.18]],
  [[9.19, 45.46], [11.34, 44.49], [11.26, 43.77], [12.50, 41.90], [14.27, 40.85]],
  [[9.19, 45.46], [10.99, 45.44], [12.33, 45.44]], [[9.19, 45.46], [7.69, 45.07], [8.93, 44.41]],
  [[11.26, 43.77], [10.40, 43.72], [9.19, 45.46]], [[13.36, 38.12], [15.55, 38.19]],
  [[-1.08, 53.96], [-2.89, 53.19], [-2.52, 56.55], [-3.19, 55.95]],
  [[10.75, 59.91], [12.57, 55.68], [9.80, 55.30]], [[18.07, 59.33], [17.64, 59.86]],
  [[24.11, 56.95], [25.28, 54.69], [21.01, 52.23]], [[30.52, 50.45], [31.27, 58.52]],
  [[30.52, 50.45], [32.05, 54.78], [37.62, 55.75]], [[33.40, 46.60], [35.00, 48.45], [37.62, 55.75]],
  [[32.86, 39.93], [29.06, 40.19], [27.10, 38.42]], [[32.86, 39.93], [35.48, 38.73], [37.16, 36.20]],
  [[36.29, 33.51], [35.21, 31.77], [31.24, 30.04]], [[31.24, 30.04], [30.84, 29.31], [32.64, 25.70], [32.90, 24.09]],
  [[31.24, 30.04], [29.85, 31.25]], [[10.18, 36.80], [10.10, 35.68]],
  [[3.06, 36.75], [-0.64, 35.70], [-5.80, 35.78], [-7.99, 31.63]], [[-5.80, 35.78], [-5.00, 34.03]],
  [[13.19, 32.89], [20.07, 32.12], [22.64, 32.76]], [[-7.99, 31.63], [-9.70, 30.50]],
];
function _townPaint(R, G) {
  const s = LAND.s, P = G.proj;
  const toC = (lon, lat) => [(lon - P.lon0) * P.pxLon * s, (P.lat0 - lat) * P.pxLat * s];
  /* 길 */
  for (const rd of ROADS) {
    const pts = rd.map(p => toC(p[0], p[1]));
    let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
    for (const p of pts) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); }
    if (maxx < R.x0 || minx > R.x0 + R.w || maxy < R.y0 || miny > R.y0 + R.h) continue;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.0));
      for (let k = 0; k < n; k++) {
        if (k % 4 > 1) continue;   /* 점선 */
        const t = k / n;
        const cx = Math.round(a[0] + (b[0] - a[0]) * t), cy = Math.round(a[1] + (b[1] - a[1]) * t);
        const lx = cx - R.x0, ly = cy - R.y0;
        if (lx < 0 || ly < 0 || lx >= R.w || ly >= R.h) continue;
        const i2 = ly * R.w + lx;
        if (!R.land[i2]) continue;
        if (R.el[i2] > 95) continue;
        if (R.cd[i2] < 2) continue;
        R.u32[i2] = _P('#8a7448');
      }
    }
  }
  /* 도시 */
  for (const t of TOWNS) {
    const c = toC(t[0], t[1]);
    const kind = t[2];
    const gx0 = Math.floor(c[0]) - 30, gy0 = Math.floor(c[1]) - 30;
    if (gx0 > R.x0 + R.w || gy0 > R.y0 + R.h || gx0 + 60 < R.x0 || gy0 + 60 < R.y0) continue;
    _settlement(R, Math.floor(c[0]), Math.floor(c[1]), kind, t[0] * 97 + t[1] * 13);
  }
  /* 풍차 */
  for (const m of MILLS) {
    const c = toC(m[0], m[1]);
    _windmill(R, Math.floor(c[0]), Math.floor(c[1]));
  }
  /* 기자 피라미드 + 스핑크스 */
  const pz = toC(31.13, 29.98);
  if (pz[0] > R.x0 - 60 && pz[0] < R.x0 + R.w + 60 && pz[1] > R.y0 - 40 && pz[1] < R.y0 + R.h + 40) {
    _pyramids(R, Math.round(pz[0]), Math.round(pz[1]));
  }
}
function _settlement(R, x, y, kind, seed) {
  const lx0 = x - R.x0, ly0 = y - R.y0;
  if (lx0 < -20 || ly0 < -20 || lx0 > R.w + 20 || ly0 > R.h + 20) return;
  if (!R.land[Math.max(0, Math.min(R.h - 1, ly0)) * R.w + Math.max(0, Math.min(R.w - 1, lx0))]) return;
  const dark = _P('#241c14'), wall = _P('#8f8069'), wall2 = _P('#6e6150');
  const roof = _P('#7a3b2c'), roof2 = _P('#5b2b20'), roofT = _P('#8d5a3a');
  const light = _P('#c9b48a'), gold = _P('#d8b45a');
  const h1 = _h1((seed * 10) | 0, 7);
  if (kind === 7) {   /* 오아시스 */
    const pool = _P('#4f93b5'), pool2 = _P('#77b4cf');
    for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
      if ((dx / 4.2) * (dx / 4.2) + (dy / 3.2) * (dy / 3.2) > 1) continue;
      _px(R, x + dx, y + dy, (dy > 1) ? pool2 : pool);
    }
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * TAU + h1 * 3;
      _blit(R, SPR.palm, x + Math.round(Math.cos(a) * 5.5), y + Math.round(Math.sin(a) * 4.2) + 1);
    }
    return;
  }
  if (kind === 5) { _windmill(R, x, y); return; }
  if (kind === 4) {   /* 성 */
    _rect(R, x - 4, y - 3, 9, 4, wall2);
    _rect(R, x - 4, y - 4, 9, 1, wall);
    for (const ox of [-4, 0, 3]) { _rect(R, x + ox, y - 6, 2, 3, wall); _px(R, x + ox, y - 7, roof); }
    _px(R, x + 1, y - 8, _P('#b03a34'));
    return;
  }
  if (kind === 6) {   /* 대성당·수도원 */
    _rect(R, x - 3, y - 2, 7, 3, roof2);
    _rect(R, x - 3, y - 3, 7, 2, roof);
    _rect(R, x, y - 8, 1, 5, _P('#b9a883'));     /* 첨탑 */
    _px(R, x, y - 9, gold);
    return;
  }
  const big = kind === 3 ? 3 : kind === 2 ? 2 : 1;
  /* 성벽 */
  if (big >= 2) {
    const rw = 4 + big * 2, rh = 3 + big;
    for (let i = -rw; i <= rw; i++) { _px(R, x + i, y - rh, wall2); _px(R, x + i, y + rh, wall2); }
    for (let j = -rh; j <= rh; j++) { _px(R, x - rw, y + j, wall2); _px(R, x + rw, y + j, wall2); }
    for (let i = -rw; i <= rw; i += 3) { if ((i & 1) === 0) _px(R, x + i, y - rh - 1, wall); }
    for (let j = -rh; j <= rh; j += 3) { _px(R, x - rw - 1, y + j, wall); }
  }
  /* 집들 */
  const n = 2 + big * 2;
  for (let k = 0; k < n; k++) {
    const a = _h1((seed * 31 + k * 7) | 0, k);
    const b2 = _h2((seed * 17 + k * 3) | 0, k + 5);
    const ox = Math.round((a - 0.5) * big * 6), oy = Math.round((b2 - 0.5) * big * 4);
    const ww = 2 + ((a * 1.5) | 0), hh = 2 + ((b2 * 1.5) | 0);
    _rect(R, x + ox, y + oy, ww, hh, (k % 3 === 0) ? light : roof2);
    _rect(R, x + ox, y + oy - 1, ww, 1, (k % 2) ? roof : roofT);
    _px(R, x + ox, y + oy + hh, dark);
  }
  if (big === 3) {
    _rect(R, x, y - 7, 1, 5, _P('#c2b79b'));
    _px(R, x, y - 8, roof);
  }
}
function _windmill(R, x, y) {
  const lx0 = x - R.x0, ly0 = y - R.y0;
  if (lx0 < -8 || ly0 < -8 || lx0 > R.w + 8 || ly0 > R.h + 8) return;
  const body = _P('#d8cdb0'), roof = _P('#5b2b20'), blade = _P('#e8dfc4');
  _rect(R, x - 1, y - 6, 3, 7, body);
  _rect(R, x - 2, y - 7, 5, 1, roof);
  _px(R, x, y - 8, roof);
  /* 날개 */
  _px(R, x - 3, y - 5, blade); _px(R, x - 4, y - 6, blade);
  _px(R, x + 3, y - 5, blade); _px(R, x + 4, y - 4, blade);
  _px(R, x - 2, y - 8, blade); _px(R, x + 2, y - 9, blade);
}
function _pyramids(R, x, y) {
  const sw = 9, sh = 11;
  for (let k = 0; k < 3; k++) {
    const ox = x + k * 16, w2 = sw - k * 2, h2 = sh - k * 2;
    for (let j = 0; j < h2; j++) {
      const half = Math.round(w2 * (1 - j / h2));
      for (let i = -half; i <= half; i++) {
        const lit = i < 0;
        _pxRaw(R, ox + i, y - j, lit ? _P('#e2c78f') : _P('#b5924f'));
      }
    }
    _pxRaw(R, ox, y - h2 - 1, _P('#f0dcae'));
  }
  /* 스핑크스 느낌 — 낮은 사자 몸 */
  const sx = x + 52, sy = y + 1;
  _rect(R, sx, sy - 3, 7, 3, _P('#c9a86a'));
  _px(R, sx + 6, sy - 4, _P('#c9a86a'));
  _px(R, sx + 3, sy - 4, _P('#b5924f'));
  _pxRaw(R, sx + 7, sy - 5, _P('#dcc08c'));
}

/* ---------- 9) 설원 ---------- */
function _snowPaint(R, G) {
  const w = R.w, h = R.h, x0 = R.x0, y0 = R.y0, s = LAND.s, P = G.proj;
  for (let y = 0; y < h; y++) {
    const ay = y0 + y;
    const lat = P.lat0 - ((ay + 0.5) / s) / P.pxLat;
    if (lat < 63.5) continue;
    const row = y * w;
    const k = clamp((lat - 64) / 5, 0, 1);
    for (let x = 0; x < w; x++) {
      const i = row + x;
      if (!R.land[i]) continue;
      const ax = x0 + x;
      const nz = _vn(ax, ay, 26, 41);
      if (nz < 0.72 - k * 0.55) continue;
      if (_h1(Math.floor(ax / 2), Math.floor(ay / 2)) > 0.55 + k * 0.45) continue;
      const b = _bay(ax, ay);
      R.u32[i] = LP.snow[b > 0 ? 3 : 2];
    }
  }
  /* 2026-12-20 — 4부: 남극 빙하 대륙(남위 51° 이하) — 육지를 거의 다 눈·얼음으로 덮고, 얼음 결로 흰빛을 더한다 */
  for (let y = 0; y < h; y++) {
    const ay = y0 + y;
    const lat = P.lat0 - ((ay + 0.5) / s) / P.pxLat;
    if (lat > -50.5) continue;
    const row = y * w;
    const k = clamp((-51.5 - lat) / 3.5, 0, 1);
    for (let x = 0; x < w; x++) {
      const i = row + x;
      if (!R.land[i]) continue;
      const ax = x0 + x;
      const nz = _vn(ax, ay, 34, 57);
      if (nz < 0.96 - k * 0.90) continue;
      const b = _bay(ax, ay);
      const ice = _h1(Math.floor(ax / 3), Math.floor(ay / 3));
      R.u32[i] = LP.snow[b > 0 ? 3 : (ice > 0.45 + 0.25 * (1 - k) ? 4 : 2)];
    }
  }
}
/* =========================================================================
   화면 그리기 — 보이는 타일만 (정수 배율 2× 업스케일, 이음매 없음)
   ========================================================================= */
function drawLandTiles(cam) {
  const T = LAND.T, s = LAND.s, TW = T / s;
  const VW = (typeof CW !== 'undefined' ? CW : 720), VH = (typeof CH !== 'undefined' ? CH : 1558);
  const tx0 = Math.floor(cam.x / TW), tx1 = Math.floor((cam.x + VW - 1) / TW);
  const ty0 = Math.floor(cam.y / TW), ty1 = Math.floor((cam.y + VH - 1) / TW);
  const ccx = cam.x + VW / 2, ccy = cam.y + VH / 2;
  let drawn = 0;
  /* 1) 프레임 예산 — 큐에서 가장 가까운 한 장만 굽고, 다음 프레임은 온전히 그린다 */
  const now = (typeof performance !== 'undefined') ? performance.now() : 0;
  const miss = [];
  for (let ty = ty0; ty <= ty1; ty++) {
    for (let tx = tx0; tx <= tx1; tx++) {
      if (LAND.cache[tx + ',' + ty]) continue;
      const dx = (tx + 0.5) * TW - ccx, dy = (ty + 0.5) * TW - ccy;
      miss.push([tx, ty, dx * dx + dy * dy]);
    }
  }
  miss.sort((a, b) => a[2] - b[2]);
  LAND.bakeQ = miss;
  if (miss.length && now >= (LAND.nextBakeAt || 0)) {
    landTileSync(miss[0][0], miss[0][1]);
    LAND.nextBakeAt = ((typeof performance !== 'undefined') ? performance.now() : 0) + 18;
  }
  /* 2) 그리기 — 아직 안 구운 타일은 개요도(미니맵) 조각을 늘려 임시로 깐다 */
  const mini = (miss.length ? (typeof landMini === 'function' ? landMini() : null) : null);
  const ms = mini ? mini.width / SEA.W : 0;
  for (let ty = ty0; ty <= ty1; ty++) {
    for (let tx = tx0; tx <= tx1; tx++) {
      const e = LAND.cache[tx + ',' + ty];
      const wx = tx * TW, wy = ty * TW;
      const sx = Math.max(0, cam.x - wx), sy = Math.max(0, cam.y - wy);
      const sw = Math.min(TW - sx, VW - (wx + sx - cam.x));
      const sh = Math.min(TW - sy, VH - (wy + sy - cam.y));
      if (sw <= 0 || sh <= 0) continue;
      const dx = wx + sx - cam.x, dy = wy + sy - cam.y;
      if (e) {
        e.t = ++LAND.tick;
        ctx.drawImage(e.cv, sx * s, sy * s, sw * s, sh * s, dx, dy, sw, sh);
      } else if (mini) {
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(mini, (wx + sx) * ms, (wy + sy) * ms, sw * ms, sh * ms, dx, dy, sw, sh);
        ctx.restore();
      }
      drawn++;
    }
  }
  return drawn;
}

/* =========================================================================
   개요도 — 미니맵·세계 해도용 저해상 육지 (한 번만 굽는다)
   ========================================================================= */
function landOverview(wpx) {
  const G = _geo(); if (!G) return null;
  const hpx = Math.max(1, Math.round(wpx * SEA.H / SEA.W));
  const c = document.createElement('canvas'); c.width = wpx; c.height = hpx;
  const g = c.getContext('2d');
  const img = g.createImageData(wpx, hpx);
  const u = new Uint32Array(img.data.buffer);
  const sc = wpx / SEA.W;
  const spans = [];
  const dm = new Uint8Array(wpx * hpx);
  const _desR2 = (G.deserts && G.deserts.length) ? G.deserts : (G.desert ? [G.desert] : []);
  for (let y = 0; y < hpx; y++) {
    _spansForRow(_desR2, sc, y + 0.5, spans);
    for (let k = 0; k + 1 < spans.length; k += 2) {
      const a = Math.max(0, Math.ceil(spans[k])), b = Math.min(wpx - 1, Math.floor(spans[k + 1]));
      for (let x = a; x <= b; x++) dm[y * wpx + x] = 1;
    }
  }
  const rings = [];
  const P = G.proj;
  for (let y = 0; y < hpx; y++) {
    spans.length = 0;
    for (const L of G.land) {
      rings.length = 0; rings.push(L.pts);
      for (const ho of (L.holes || [])) rings.push(ho);
      _spansForRow(rings, sc, y + 0.5, spans);
      for (let x = 0; x < wpx; x++) {
        let ins = false;
        for (let k = 0; k + 1 < spans.length; k += 2) if (x + 0.5 >= spans[k] && x + 0.5 < spans[k + 1]) { ins = true; break; }
        if (!ins) continue;
        const i = y * wpx + x;
        const lat = P.lat0 - ((y + 0.5) / sc) / P.pxLat;
        const b = _bay(x, y);
        let col;
        if (dm[i]) col = LP.sandHi[2 + ((b > 0 ? 2 : 0))];
        else if (lat > 62) col = LP.tundra[3 + (b > 0 ? 1 : 0)];
        else if (lat > 55) col = LP.boreal[3 + (b > 0 ? 1 : 0)];
        else col = LP.lush[3 + (b > 0 ? 1 : 0)];
        if (!dm[i] && lat < 44) col = LP.dry[3 + (b > 0 ? 1 : 0)];
        u[i] = col;
      }
    }
  }
  g.putImageData(img, 0, 0);
  /* 산맥 — 회색 선 + 눈 점 */
  g.save();
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (let ri = 0; ri < G.ridges.length; ri++) {
    const A = RIDGE_ATTR[ri] || [150, 0.8, 13, 0];
    const Rl = G.ridges[ri];
    g.strokeStyle = 'rgba(96,88,74,.85)';
    g.lineWidth = Math.max(1.2, wpx / 620);
    g.beginPath();
    for (let i = 0; i < Rl.length; i++) {
      const x = Rl[i][0] * sc, y = Rl[i][1] * sc;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    g.strokeStyle = 'rgba(236,244,250,.75)';
    g.lineWidth = Math.max(1, wpx / 1100);
    g.beginPath();
    for (let i = 0; i < Rl.length; i++) {
      const x = Rl[i][0] * sc, y = Rl[i][1] * sc - 1;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }
  g.restore();
  return c;
}
function landMini() {
  if (LAND.mini) return LAND.mini;
  LAND.mini = landOverview(560);
  return LAND.mini;
}
function landChart() {
  if (LAND.chart) return LAND.chart;
  LAND.chart = landOverview(1500);
  return LAND.chart;
}

/* =========================================================================
   해역 마스크(1/10 해상도) — 북해·지중해 물빛
   ========================================================================= */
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
    const b = document.createElement('canvas'); b.width = w; b.height = h;
    const bg2 = b.getContext('2d');
    try { bg2.filter = 'blur(24px)'; } catch (e) { }
    bg2.drawImage(c, 0, 0);
    return b;
  };
  LAND.seas = { north: mk(SEA_TINT.north, '#5c7788'), med: mk(SEA_TINT.med, '#2a9cb8') };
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
