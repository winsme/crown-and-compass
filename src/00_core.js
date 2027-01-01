/* ---- core — 상수·에셋·패턴·HUD·입력·시트·프레임 루프 ---- */
'use strict';
/* =========================================================================
   바다를 건너는 시간 — 1~4부 (항해 · 해전 · 교역 · 스토리)
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
const CW = 720, TILE = 48;
/* 화면 실제 비율에 맞춰 세로 길이를 정한다 — 위아래 검은 여백 없이 꽉 차게 */
const CH = (() => {
  const vw = Math.max(1, window.innerWidth || 390);
  const vh = Math.max(1, window.innerHeight || 844);
  return Math.max(1160, Math.min(1900, Math.round(CW * vh / vw)));
})();
const cv = document.getElementById('cv');
cv.width = CW; cv.height = CH;
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;

const $ = s => document.querySelector(s);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
const rnd = (a, b) => a + Math.random() * (b - a);
const rndi = (a, b) => Math.floor(rnd(a, b + 1));
const TAU = Math.PI * 2;
const num = n => n.toLocaleString('en-US');

/* 1.1.29 (#5) — 대화 반경 안에 들면 「대화하기」 버튼이 금빛으로 물든다(인덱스·셸 두 빌드 공통으로 JS 주입) */
try {
  const _st = document.createElement('style');
  _st.id = 'actReadyStyle';
  _st.textContent = '@keyframes actready{from{opacity:.45}to{opacity:1}}' +
    '.med.ready,button.med.ready{filter:none!important;opacity:1!important;border-color:#ffe6a6!important}' +
    '.med.ready::before{content:"";position:absolute;left:calc(var(--u)*4);top:0;width:calc(var(--u)*64);height:calc(var(--u)*64);border-radius:50%;box-sizing:border-box;' +
    'border:calc(var(--u)*2.4) solid rgba(255,236,170,.95);box-shadow:0 0 calc(var(--u)*12) rgba(255,214,110,.95),inset 0 0 calc(var(--u)*14) rgba(255,230,150,.6);' +
    'background:radial-gradient(circle at 50% 48%,rgba(255,226,140,.42),rgba(255,200,90,.16) 62%,transparent 78%);animation:actready .85s ease-in-out infinite alternate;pointer-events:none}' +
    '.med.ready .mlabel>span{color:#fff6cf!important;font-weight:800!important;text-shadow:0 0 calc(var(--u)*2.4) rgba(255,230,140,.98),0 0 calc(var(--u)*6) rgba(255,170,50,.85)!important}' +
    '.med.dis.ready{filter:none!important;opacity:1!important}';
  document.head.appendChild(_st);
} catch (e) { }

/* ---------------- 에셋 ----------------
   · 내장(모놀리식) 모드: ASSETS 전부를 그대로 Image 로 읽는다 (기존).
   · 외부 웹(온디맨드) 모드: window.ASSET_MANIFEST 가 있으면(또는 window.ASSET_BASE 로 manifest.js 를 불러오면)
     core 목록만 먼저 읽고, 나머지는 IMG['...'] 를 처음 건드릴 때 비동기로 읽는다(Proxy).
     로딩 표시(#assetLoad) · 실패 시 자동 재시도(3회) + 눌러서 재시도. */
const IMG_RAW = {}, MET = {};
const LAZY = {};             // key → { u, a(attempts), st(0 대기·1 로딩·2 완료·3 실패) }
let LAZY_PENDING = 0, LAZY_FAIL = 0, _assetEl = null;
const IMG = (typeof Proxy !== 'undefined') ? new Proxy(IMG_RAW, {
  get(t, k) {
    if (k in t) return t[k];
    if (typeof k === 'string' && LAZY[k]) { const im = lazyRequest(k); t[k] = im; return im; }
    return undefined;
  }
}) : IMG_RAW;

function assetBaseURL() {
  const b = (typeof window.ASSET_BASE === 'string') ? window.ASSET_BASE : '';
  return b ? (b.charAt(b.length - 1) === '/' ? b : b + '/') : '';
}
function assetLoaderUI() {
  if (typeof document === 'undefined') return;
  if (!_assetEl) {
    _assetEl = document.createElement('div');
    _assetEl.id = 'assetLoad';
    _assetEl.addEventListener('click', () => { if (LAZY_FAIL > 0) retryFailedAssets(); });
    (document.getElementById('stage') || document.body).appendChild(_assetEl);
  }
  /* 2026-12-25(10차) — 「에셋 불러오는 중…」 배지가 해도 HUD·보스 HUD와 겹치지 않게 화면 모드별 자리로(B: 조타륜 위 / 전투: 지휘 패널 위) */
  try {
    const _m = (typeof S !== 'undefined' && S) ? (S.mode || '') : '';
    let _tp = 252;   /* 1.1.29 (#43) — 목표 배너(#m9goal, 203~247u)를 가리지 않게 그 아래에 */
    if (_m === 'sea' || _m === 'battle') {
      if (_m === 'sea') _tp = Math.max(470, Math.round(CH - 404 - 54));
      else {
        const _bc = document.getElementById('batcmd'), _st = document.getElementById('stage');
        if (_bc && _st) { const _kr = _st.getBoundingClientRect().width / CW; const _bt = (_bc.getBoundingClientRect().top - _st.getBoundingClientRect().top) / _kr; if (_bt > 200) _tp = Math.round(_bt - 54); }
      }
    }
    _assetEl.style.top = 'calc(var(--u)*' + _tp + ')';
  } catch (e) { }
  if (LAZY_PENDING > 0) {
    _assetEl.className = 'on';
    /* 1.1.29 (#43) — 로딩 문구를 하나로 통일: 어디서나 「항해를 준비하는 중…」 */
    _assetEl.textContent = (typeof T === 'function' ? T('항해를 준비하는 중… ', 'Preparing the voyage… ') : 'Preparing… ') + LAZY_PENDING;
  } else if (LAZY_FAIL > 0) {
    _assetEl.className = 'on fail';
    _assetEl.textContent = (typeof T === 'function' ? T('항해를 준비하는 중… ' + LAZY_FAIL + '개 실패 — 눌러서 다시 시도', 'Preparing the voyage… ' + LAZY_FAIL + ' failed — tap to retry') : 'retry ' + LAZY_FAIL);
  } else { _assetEl.className = ''; _assetEl.textContent = ''; }
}
function lazyRequest(key, quiet) {
  /* 2026-12-21 — 캐릭터 스프라이트(c.*)는 이제 온디맨드지만 한 장이 작아 도착이 빠르므로,
     도시를 걸을 때마다 상단 「에셋 불러오는 중…」 배지가 깜박이지 않게 조용히 받는다. */
  if (typeof key === 'string' && (key.indexOf('c.') === 0 || key.indexOf('s8.') === 0)) quiet = true;
  const e = LAZY[key]; e.st = 1; if (!quiet) LAZY_PENDING++; if (!quiet) assetLoaderUI();
  const im = new Image();
  /* 8방향 선박(s8.*)은 도색·돛 문양 합성에 픽셀 읽기가 필요해 CORS 허용(GitHub Pages ACAO:*)으로 받는다 */
  if (typeof key === 'string' && key.indexOf('s8.') === 0) im.crossOrigin = 'anonymous';
  /* 2026-12-20 — 도시 지도(bg.city_*)도 보행 마스크(m8cArtMask)가 캔버스 픽셀을 읽으므로 CORS 로 받는다.
     피클 미니앱(lite, GitHub Pages 자산)에서 crossOrigin 이 없으면 캔버스가 오염되어
     getImageData 가 SecurityError → 마스크 미생성 → 옛 walk 사각형으로만 걷히던 문제. */
  if (typeof key === 'string' && key.indexOf('bg.city_') === 0) im.crossOrigin = 'anonymous';
  im.decoding = 'async';
  /* 2026-12-24(5차) — 요청이 영영 끝나지 않으면(모바일 네트워크 끊김·캐시 멈춤) 「에셋 불러오는 중… 1」에서
     멈춰 보이던 문제: 요청마다 제한 시간을 두고 시간이 지나면 실패로 보고 재시도(3회) 뒤 배지를 내린다. */
  const failOut = () => {
    clearTimeout(e._wd);
    e.st = 3; if (!quiet) { LAZY_PENDING = LAZY_PENDING > 0 ? LAZY_PENDING - 1 : 0; LAZY_FAIL++; } assetLoaderUI();
  };
  const go = (tryNo) => {
    e.a = tryNo;
    clearTimeout(e._wd);
    e._wd = setTimeout(() => { if (e.st === 1) { if (e.a < 3) go(e.a + 1); else failOut(); } }, 9000);
    im.src = e.u + (tryNo > 1 ? (e.u.indexOf('?') < 0 ? '?' : '&') + 'r=' + tryNo : '');
  };
  im.onload = () => {
    clearTimeout(e._wd);
    e.st = 2; if (!quiet) LAZY_PENDING = LAZY_PENDING > 0 ? LAZY_PENDING - 1 : 0;
    if (!MET[key] && im.naturalWidth) MET[key] = { w: im.naturalWidth, h: im.naturalHeight };
    if (!quiet) assetLoaderUI();
  };
  im.onerror = () => {
    clearTimeout(e._wd);
    if (e.a < 3) { setTimeout(() => { if (e.st === 1) go(e.a + 1); }, 350 * e.a); }
    else failOut();
  };
  go(1);
  return im;
}
/* 조용한 선행 프리로드 — 로더 배지(에셋 불러오는 중…) 없이 미리 받아 둔다.
   다 받거나 실패하면 cb(0) 을 부른다(다음 묶음을 이어 받을 때 쓴다). */
function prefetch(keys, cb) {
  const list = [];
  if (keys) for (const k of keys) { if (LAZY[k] && !(k in IMG_RAW)) list.push(k); }
  if (!list.length) { if (cb) cb(0); return 0; }
  let left = list.length, called = false;
  const tick = () => { if (--left <= 0 && !called) { called = true; if (cb) cb(1); } };
  for (const k of list) {
    const im = lazyRequest(k, true);
    /* 2026-12-21 — 프리로드한 Image 를 IMG_RAW 에 그대로 넣어, 나중에 IMG[k] 로 읽을 때 다시 요청하지 않게 */
    try { IMG_RAW[k] = im; } catch (e) { }
    im.addEventListener('load', tick, { once: true });
    im.addEventListener('error', tick, { once: true });
  }
  return list.length;
}
/* 첫 화면 필수 에셋 선행 프리로드 — 매니페스트가 적용되자마자(타이틀 그림과 동시에) 조용히 받아 둔다.
   · 새 항해 첫 화면(플리머스): bg.pz1~3(1.4MB) · 캐러벨 배 그림
   · 런던(이어하기·입항): bg.z1~z5hero(3MB) · 내 배 그림
   플리머스 묶음을 먼저 다 받은 뒤 런던 묶음으로 넘어간다(대역폭을 먼저 필요한 쪽에). */
let _firstPrefetchOn = false;
function prefetchFirstPortAssets() {
  if (typeof LAZY === 'undefined' || _firstPrefetchOn) return;
  _firstPrefetchOn = true;
  const PLY = ['bg.pz1', 'bg.pz2', 'bg.pz3', 's.caravel'];
  const LON = ['bg.z1hero', 'bg.z2hero', 'bg.z3hero', 'bg.z4hero', 'bg.z5hero', 's.player'];
  /* 플리머스 첫 화면에 쓰는 주인공·행인 스프라이트(약 240KB) — 배경과 같이 조용히 미리 받아 둔다 */
  const PLYC = ['c.edward_down', 'c.edward_up', 'c.edward_side', 'c.evelyn_down', 'c.evelyn_up', 'c.evelyn_side',
    'c.molly', 'c.docker', 'c.official', 'c.carpenter', 'c.merchant', 'c.wp_navy', 'c.wp_sailor', 'c.wp_docker'];
  for (const pre of ['ew', 'ev']) for (const d of ['down', 'up', 'side']) for (let i = 0; i < 4; i++) PLYC.push('c.' + pre + '_' + d + '_p' + i + '_r');
  prefetch(PLYC);
  prefetch(PLY, () => prefetch(LON, () => { try { window.__PREFETCH_FIRST_DONE = true; } catch (e) { } }));
}
function retryFailedAssets() {
  for (const k in LAZY) {
    if (LAZY[k].st === 3) {
      LAZY_FAIL = LAZY_FAIL > 0 ? LAZY_FAIL - 1 : 0;
      delete IMG_RAW[k];
      IMG_RAW[k] = lazyRequest(k);
    }
  }
}
/* 미리 받기 — 장면 진입 시 그 장면에 필요한 키를 앞서 요청한다 */
function warm(keys) {
  if (!keys) return;
  for (const k of keys) { if (LAZY[k] && !(k in IMG_RAW)) IMG_RAW[k] = lazyRequest(k); }
}
function loadScriptTag(src, _abs) {
  return new Promise((res, rej) => {
    const sc = document.createElement('script');
    sc.src = src; sc.async = true;
    sc.onload = () => res();
    sc.onerror = () => {
      /* 2026-12-20 — 피클 미니앱(lite): 큰 모듈(04d 6.7MB)은 번들 파일 크기 제한으로 빠질 수 있다 —
         번들에 없으면 외부 웹(ASSET_BASE = GitHub Pages)의 같은 경로에서 받는다 */
      const B = (typeof assetBaseURL === 'function') ? assetBaseURL() : '';
      if (!_abs && B && !/^(https?:)?\/\//.test(src)) { loadScriptTag(B + src, true).then(res, rej); }
      else rej(new Error('load failed: ' + src));
    };
    document.head.appendChild(sc);
  });
}
/* ---- 대양 육지 텍스처(04d 4MB + 04e 750KB) 온디맨드 로딩 ----
   예전에는 defer 목록 맨 앞에 있어 6MB 가 다 받아지고 파싱될 때까지 타이틀 버튼·첫 화면이
   통째로 막혔다. 이제 필요할 때만(바다 진입 직전·항구에 들어간 뒤 유휴 시간) 받는다.
   build.py 가 __LAZY_SRC 에 경로를 넣어 준다(모놀리식 빌드는 이미 포함돼 있어 목록이 없다). */
let _seaTexP = null;
function seaTexReady() {
  if (typeof window.__SEA_TEX_STATE === 'function') { try { return !!window.__SEA_TEX_STATE().ready; } catch (e) { } }
  return typeof LANDTEX !== 'undefined' && typeof MTNSPR !== 'undefined';
}
function ensureSeaTexLoaded() {
  if (_seaTexP) return _seaTexP;
  const _finish = () => new Promise(res => {
    const chk = () => {
      if (typeof seaTexDecodeStart === 'function') { try { seaTexDecodeStart(); } catch (e) { } }
      if (typeof window.__SEA_TEX_STATE !== 'function' || window.__SEA_TEX_STATE().ready) res(true);
      else setTimeout(chk, 24);
    };
    chk();
  });
  if (typeof LANDTEX !== 'undefined' && typeof MTNSPR !== 'undefined') { _seaTexP = _finish(); return _seaTexP; }
  const urls = window.__LAZY_SRC || [];
  if (!urls.length) { _seaTexP = Promise.resolve(false); return _seaTexP; }
  _seaTexP = Promise.all(urls.map(u => loadScriptTag(u))).then(_finish).catch(err => {
    _seaTexP = null;            /* 실패하면 다음 진입 때 다시 시도 */
    try { console.warn('[sea-tea] ' + (err && err.message || err)); } catch (e) { }
    return false;
  });
  return _seaTexP;
}
const ASSET_PREFIX = { tile: 't.', bld: 'b.', char: 'c.', ship: 's.', ship8: 's8.', icon: 'i.', prop: 'p.', bg: 'bg.', room: 'room.', furn: 'f.', land: 'l.' };
function applyManifest(M) {
  const B = assetBaseURL();
  window.ASSETS = window.ASSETS || {};
  const core = {}; (M.core || []).forEach(k => { core[k] = 1; });
  for (const g in M.img) {
    ASSETS[g] = ASSETS[g] || {};
    const pre = ASSET_PREFIX[g] || (g + '.');
    for (const k in M.img[g]) {
      const ent = M.img[g][k]; const url = B + ent.u;
      if (g === 'tile' || g === 'char' || g === 'icon' || g === 'bg') ASSETS[g][k] = url;
      else ASSETS[g][k] = { img: url, w: ent.w, h: ent.h };
      if (ent.w && ent.h) MET[pre + k] = { w: ent.w, h: ent.h };
    }
  }
  window.ASSETS_AUDIO = {};
  for (const k in (M.audio || {})) ASSETS_AUDIO[k] = B + M.audio[k];
  window.ASSETS_HUD = {};
  for (const k in (M.hud || {})) ASSETS_HUD[k] = B + M.hud[k];
  window.ASSETS_TITLE = { title: B + M.title };
  for (const c in (M.cities || {})) {
    const ent = M.cities[c];
    ASSETS.bg = ASSETS.bg || {};
    ASSETS.bg['city_' + c] = B + ent.u;
    if (ent.w && ent.h) MET['bg.city_' + c] = { w: ent.w, h: ent.h };
    if (!core['bg.city_' + c]) LAZY['bg.city_' + c] = { u: B + ent.u, a: 0, st: 0 };
  }
}
function loadFromManifest(M) {
  applyManifest(M);
  /* 경량 셸: 부트보다 늦게 매니페스트가 오면 HUD·타이틀 아트를 지금 반영 */
  try { if (window.__BOOTED) applyManifestUI(); } catch (e) { }
  const core = {}; (M.core || []).forEach(k => { core[k] = 1; });
  for (const g in M.img) {
    const pre = ASSET_PREFIX[g] || (g + '.');
    for (const k in M.img[g]) {
      const key = pre + k; const ent = M.img[g][k];
      if (!core[key]) LAZY[key] = { u: assetBaseURL() + ent.u, a: 0, st: 0 };
    }
  }
  /* 2026-12-21 — 첫 화면(플리머스) 아트 프리로드를 core 이미지보다 먼저 걸어 둔다 */
  try { prefetchFirstPortAssets(); } catch (e) { }
  /* 2026-12-21 — 경량 셸은 manifest.js 가 40_battle.js 보다 늦게 올 수 있어, 매니페스트가 준비된 지금
     8방향 선박 72프레임 프리로드를 여기서도 보장한다(이미 요청됐으면 prefetch 가 건너뜀) */
  try { if (typeof ship8AllKeys === 'function' && typeof prefetch === 'function') prefetch(ship8AllKeys()); } catch (e) { }
  const jobs = [];
  const add = (p, uri, meta) => {
    const im = new Image(); IMG_RAW[p] = im; if (meta) MET[p] = meta;
    jobs.push(new Promise(res => { im.onload = res; im.onerror = res; }));
    im.src = uri;
  };
  for (const g in M.img) {
    const pre = ASSET_PREFIX[g] || (g + '.');
    for (const k in M.img[g]) {
      if (!core[pre + k]) continue;
      const ent = M.img[g][k]; const uri = assetBaseURL() + ent.u;
      if (g === 'tile' || g === 'char' || g === 'icon' || g === 'bg') add(pre + k, uri, MET[pre + k]);
      else add(pre + k, uri, { w: ent.w, h: ent.h });
    }
  }
  return Promise.all(jobs).then(() => {
    for (const key in IMG_RAW) if (!MET[key] && IMG_RAW[key].naturalWidth) MET[key] = { w: IMG_RAW[key].naturalWidth, h: IMG_RAW[key].naturalHeight };
  });
}
let _loadAssetsP = null;
function loadAssets() {
  if (_loadAssetsP) return _loadAssetsP;
  _loadAssetsP = _loadAssetsOnce();
  return _loadAssetsP;
}
function _loadAssetsOnce() {
  if (window.ASSET_MANIFEST) return loadFromManifest(window.ASSET_MANIFEST);
  const B = assetBaseURL();
  if (B) {   /* 경량 셸: 외부 웹의 manifest.js 를 먼저 받는다 */
    return loadScriptTag(B + 'assets/manifest.js').then(() => {
      if (!window.ASSET_MANIFEST) throw new Error('ASSET_MANIFEST missing');
      return loadFromManifest(window.ASSET_MANIFEST);
    });
  }
  /* 내장 모놀리식 모드 (기존 미니앱) */
  const jobs = [];
  const add = (p, uri, meta) => {
    const im = new Image(); IMG_RAW[p] = im; if (meta) MET[p] = meta;
    jobs.push(new Promise(res => { im.onload = res; im.onerror = res; }));
    im.src = uri;
  };
  for (const k in ASSETS.tile) add('t.' + k, ASSETS.tile[k]);
  for (const k in ASSETS.bld) add('b.' + k, ASSETS.bld[k].img, { w: ASSETS.bld[k].w, h: ASSETS.bld[k].h });
  for (const k in ASSETS.char) add('c.' + k, ASSETS.char[k]);
  for (const k in ASSETS.ship) add('s.' + k, ASSETS.ship[k].img, { w: ASSETS.ship[k].w, h: ASSETS.ship[k].h });
  if (ASSETS.ship8) for (const k in ASSETS.ship8) add('s8.' + k, ASSETS.ship8[k]);   /* 8방향 3/4 선박 (ships8.js 번들) */
  for (const k in ASSETS.icon) add('i.' + k, ASSETS.icon[k]);
  for (const k in ASSETS.prop) add('p.' + k, ASSETS.prop[k].img, { w: ASSETS.prop[k].w, h: ASSETS.prop[k].h });
  for (const k in ASSETS.bg) add('bg.' + k, ASSETS.bg[k]);
  for (const k in ASSETS.room) add('room.' + k, ASSETS.room[k].img, { w: ASSETS.room[k].w, h: ASSETS.room[k].h });
  for (const k in ASSETS.furn) add('f.' + k, ASSETS.furn[k].img, { w: ASSETS.furn[k].w, h: ASSETS.furn[k].h });
  for (const k in ASSETS.land) add('l.' + k, ASSETS.land[k].img, { w: ASSETS.land[k].w, h: ASSETS.land[k].h });
  return Promise.all(jobs).then(() => {
    for (const key in IMG_RAW) if (!MET[key] && IMG_RAW[key].naturalWidth) MET[key] = { w: IMG_RAW[key].naturalWidth, h: IMG_RAW[key].naturalHeight };
  });
}

/* ---------------- 타일 패턴 ---------------- */
const PAT = {}, TSZ = {};
function buildPatterns() {
  for (const k in ASSETS.tile) {
    const im = IMG['t.' + k];
    const S = im.naturalWidth || 96;
    const P = (k === 'water') ? S * 2 : S * 4;
    const c = document.createElement('canvas'); c.width = c.height = P;
    const g = c.getContext('2d');
    g.drawImage(im, 0, 0, S, S);
    // 2×2 반전 합성으로 반복 티 줄이기
    if (k === 'water') {
      g.save(); g.translate(S * 2, 0); g.scale(-1, 1); g.drawImage(im, 0, 0, S, S); g.restore();
      g.save(); g.translate(0, S * 2); g.scale(1, -1); g.drawImage(im, 0, 0, S, S); g.restore();
      g.save(); g.translate(S * 2, S * 2); g.scale(-1, -1); g.drawImage(im, 0, 0, S, S); g.restore();
    } else {
      // 4×4 무작위 변형 합성 → 반복감 제거
      const tmp = document.createElement('canvas'); tmp.width = tmp.height = S;
      const tg = tmp.getContext('2d');
      let seed = 7;
      const rr = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
      g.clearRect(0, 0, P, P);
      for (let ty = 0; ty < 4; ty++) for (let tx = 0; tx < 4; tx++) {
        tg.clearRect(0, 0, S, S);
        tg.save();
        const f = rr() < .5, v = rr() < .5;
        tg.translate(f ? S : 0, v ? S : 0); tg.scale(f ? -1 : 1, v ? -1 : 1);
        tg.drawImage(im, 0, 0, S, S); tg.restore();
        g.save();
        g.globalAlpha = 0.94 + rr() * 0.12;
        g.drawImage(tmp, tx * S, ty * S);
        g.restore();
      }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-atop';
      g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0, 0, P, P);
    }
    if (k === 'water') { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(8,30,56,.42)'; g.fillRect(0, 0, P, P); }
    if (k === 'stone') { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(126,92,44,.18)'; g.fillRect(0, 0, P, P); }
    PAT[k] = ctx.createPattern(c, 'repeat');
    TSZ[k] = P;
  }
}

/* 아이콘: 아이콘 세트에 없으면 소품 이미지를 쓴다 */
function iconURI(name) {
  if (!name) return null;
  if (ASSETS.icon[name]) return ASSETS.icon[name];
  if (ASSETS.prop[name]) return ASSETS.prop[name].img;
  return ASSETS.icon.compass;
}

/* 16비트 아이콘 — 말풍선(대화하기) */
const SVG_TALK = '<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">' +
  '<g shape-rendering="crispEdges">' +
  '<rect x="4" y="5" width="24" height="4" fill="#f6e6bc"/>' +
  '<rect x="4" y="9" width="4" height="10" fill="#e8d3a0"/>' +
  '<rect x="24" y="9" width="4" height="10" fill="#e8d3a0"/>' +
  '<rect x="8" y="9" width="16" height="10" fill="#fbf1d6"/>' +
  '<rect x="4" y="19" width="24" height="4" fill="#e8d3a0"/>' +
  '<rect x="8" y="23" width="6" height="4" fill="#e8d3a0"/>' +
  '<rect x="8" y="5" width="24" height="2" fill="#fffaf0"/>' +
  '<rect x="4" y="5" width="24" height="2" fill="#fffaf0" opacity=".8"/>' +
  '<rect x="10" y="12" width="3" height="3" fill="#3a2a10"/>' +
  '<rect x="15.5" y="12" width="3" height="3" fill="#3a2a10"/>' +
  '<rect x="21" y="12" width="3" height="3" fill="#3a2a10"/>' +
  '<rect x="4" y="7" width="24" height="16" fill="none" stroke="#7a5a26" stroke-width="1.6"/>' +
  '</g></svg>';
/* ---------------- 게임 상태 ---------------- */
const S = {
  mode: 'title',
  gold: 1200, food: 80, water: 90,
  hull: 520, hullMax: 520, sailHp: 200, sailMax: 200,
  planks: 5, planksMax: 5,
  shipClass: 'caravel',                 // 선박 5클래스 (28_ships.js) — 호크의 캐러벨로 시작
  year: 1588, mon: 4, day: 12, min: 10 * 60,
  wind: { a: -0.7, s: 6.2 },           // 풍향(rad)·풍속(노트)
  cheat: { money: false, map: false, inv: false, build: false },
  molly: 0,                             // 호감도
  rumors: [],
  flags: { pirate: true },
  loot: { gold: 0, items: [] },
  log: [],
};
const IN = { up: 0, down: 0, left: 0, right: 0, act: false };
/* 바다·해전 화면 직접 터치/드래그 조타 */
const TOUCH = { on: false, wx: 0, wy: 0 };
function cvToLogical(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * CW, y: (e.clientY - r.top) / r.height * CH };
}
function touchSteerAt(lx, ly) {
  if (S.mode === 'sea') {
    /* 2026-12-19 — 자동항해 중에는 화면 탭을 조타로 받지 않는다.
       목적지 시트를 닫거나 배속 버튼을 누르려고 화면을 스칠 때마다 수동으로 풀리던 문제.
       수동 복귀는 조타륜·D패드·키보드(IN.*) 입력으로만 한다. */
    if (SEA.auto) return;
    TOUCH.wx = SEA.cam.x + lx; TOUCH.wy = SEA.cam.y + ly; TOUCH.on = true;
  } else if (S.mode === 'battle' && BAT.P) {
    const m = batCamMid();
    TOUCH.wx = BAT.cam.cx + (lx - m.x) / BAT.cam.s;
    TOUCH.wy = BAT.cam.cy + (ly - m.y) / BAT.cam.s;
    TOUCH.on = true;
  }
}

function phaseNow() {
  const h = S.min / 60;
  if (h >= 6 && h < 17) return '낮';
  if (h >= 17 && h < 20) return '노을';
  return '밤';
}
function advanceTime(dtMin) {
  const d0 = S.year * 360 + (S.mon - 1) * 30 + S.day;
  S.min += dtMin;
  while (S.min >= 1440) { S.min -= 1440; S.day++; if (S.day > 30) { S.day = 1; S.mon++; if (S.mon > 12) { S.mon = 1; S.year++; } } }
  /* M3 시세 — 날이 바뀌면 시장 수급·시세 상태·거래 한도가 갱신된다 */
  const d1 = S.year * 360 + (S.mon - 1) * 30 + S.day;
  if (d1 !== d0) {
    /* 2026-12-25(11차) — 하루가 바뀌면(잠자기·대기·항구 체류) 선원들이 하루치 식량·물을 먹는다.
       HUD 남은 일수(foodDays/waterDays)가 실제 규칙과 같아지도록 foodPerDay()/waterPerDay() 만큼 줄인다(12차 — 소모 0.6배는 foodPerDay 안에서 이미 반영).
       바다 항해 중에는 거리 비례 소모(seaSupplyDrain)가 같은 '하루'를 이미 계산하므로 건너뛴다(이중 차감 방지). */
    try {
      const _mm = (typeof S !== 'undefined' && S && S.mode) || '';
      const days = Math.max(0, d1 - d0);
      if (!(_mm === 'sea' || _mm === 'title')) {
        const fpd = (typeof foodPerDay === 'function') ? foodPerDay() : 0;
        const wpd = (typeof waterPerDay === 'function') ? waterPerDay() : 0;
        if (fpd > 0) S.food = Math.max(0, (S.food || 0) - fpd * days);
        if (wpd > 0) S.water = Math.max(0, (S.water || 0) - wpd * days);
      }
    } catch (e) { }
    if (typeof mktOnDayChange === 'function') mktOnDayChange();
    /* M6 — 날이 바뀌면 탑승 동료 유지비 정산 */
    if (typeof m6OnDayChange === 'function') { try { m6OnDayChange(); } catch (e) { } }
  }
}
/* 2026-12-23 — 야간에 상인이 없거나 낮에만 여는 문(화이트홀·암시장)을 기다리는 시간 빨리감기·취침 */
function waitHours(h, quiet) {
  const mins = Math.max(1, Math.round((h || 1) * 60));
  advanceTime(mins);
  try { syncHUD(); } catch (e) { }
  if (!quiet) try { toast(T('⏳ ' + (h || 1) + '시간을 기다렸습니다 — ' + clockStr(), '⏳ Waited ' + (h || 1) + ' hour(s) — ' + clockStr()), 1900); } catch (e) { }
  return S.min;
}
function sleepUntilMorning() {
  /* 2026-12-26(1.0.5) — 여관에서만 잠들 수 있다(직접 호출은 여관 밖에서 차단) */
  try { if (typeof canSleepHere === 'function' && !canSleepHere()) { toast(T('잠은 여관에서만 잘 수 있습니다 — 여관을 찾아가세요', 'You can only sleep at an inn — find the inn first'), 2000); return S.min; } } catch (e) { }
  const h = S.min / 60;
  /* 04:00~07:00 사이면 오늘 07:00, 그 밖이면 다음 날 07:00 */
  let mins = (7 * 60 - S.min + 1440) % 1440;
  if (mins < 15) mins = 1440;
  advanceTime(mins);
  try { if (typeof m5CrewRestore === 'function') m5CrewRestore(); } catch (e) { }
  try { syncHUD(); } catch (e) { }
  try { toast(T('🌅 아침 07:00까지 잤습니다 — ' + dateStr() + ' ' + clockStr(), '🌅 Slept until 07:00 — ' + dateStr() + ' ' + clockStr()), 2400); } catch (e) { }
  return S.min;
}
/* 2026-12-26(1.0.5) — Hahmlet 의 홑낫표(「」)는 전각 글리프라 닫는 괄호 뒤에 빈칸이 크게 보인다.
   「인부」 의 · 「잿빛 바다매」 . 처럼 띄어 쓴 것처럼 보이던 것을 닫는 괄호만 살짝 당겨 붙인다. */
function brHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/「/g, '<i class="brq lo">「</i>').replace(/」/g, '<i class="brq ro">」</i>')
    .replace(/\n/g, '<br>');
}
function clockStr() {
  const h = Math.floor(S.min / 60), m = Math.floor(S.min % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
/* 1.1.29 (#24) — 받침 유무에 따른 조사 자동 선택. josaKo('프리깃','을') → '을', josaKo('바르크','을') → '를'.
   한글 음절 받침 · 숫자(읽는 소리) · 영문 이름 끝소리를 처리. (으)로 는 ㄹ 받침·받침 없음일 때 '로'.
   base 에는 받침이 있을 때의 형태('을'·'이'·'은'·'과'·'으로')를 넘긴다. */
function josaKo(word, base) {
  const pair = { '을': ['을', '를'], '를': ['을', '를'], '이': ['이', '가'], '가': ['이', '가'], '은': ['은', '는'], '는': ['은', '는'], '과': ['과', '와'], '와': ['과', '와'], '으로': ['으로', '로'], '로': ['으로', '로'], '이란': ['이란', '란'], '이랑': ['이랑', '랑'] }[base];
  const withB = pair ? pair[0] : base, noB = pair ? pair[1] : base;
  const t = String(word == null ? '' : word).replace(/[\s"'”’」』)\]}.,!?]+$/g, '');
  const ch = t.slice(-1);
  if (!ch) return noB;
  const DIG = '영일이삼사오육칠팔구';
  let c = ch.charCodeAt(0);
  if (c >= 48 && c <= 57) c = DIG.charCodeAt(c - 48);   /* 숫자는 읽는 소리 첫 음절의 받침으로 본다 (1=일→을, 2=이→를) */
  if (c >= 0xAC00 && c <= 0xD7A3) {
    const fin = (c - 0xAC00) % 28;
    if (base === '으로' || base === '로') return fin === 8 ? '로' : (fin > 0 ? '으로' : '로');
    return fin > 0 ? withB : noB;
  }
  if (/[A-Za-z]/.test(ch)) return /[aeiouAEIOUwy]/.test(ch) ? noB : withB;
  return noB;
}
/* =========================================================================
   2026-12-23 — 구역 표시(개발용 Z1~Z5 코드 없이 실제 구역명만) · 밤 시간대 「아침까지 자기」 배너
   ========================================================================= */
function zoneDispName(z) {
  if (!z) return '';
  if (typeof LANG !== 'undefined' && LANG === 'en') return z.en || z.name || z.ko || '';
  return z.name || z.ko || z.en || '';
}
/* 좁은 구역 버튼용 — 명시 short 가 있으면 그것, 없으면 ' · ' / ' & ' 앞의 주 이름만 */
function zoneShortName(z) {
  if (z) {
    if (typeof LANG !== 'undefined' && LANG === 'en') { if (z.shortEn) return z.shortEn; }
    else if (z.short) return z.short;
  }
  const full = String(zoneDispName(z));
  const main = full.split(/\s*(?:·|&)\s*/)[0].trim();
  return main || full;
}
/* 좁은 버튼에서 두 줄로 나눌 때 — 단어 경계에서 가장 고른 두 줄, 한 단어면 한 줄 그대로(글자 크기로 맞춤) */
function zoneWrap2(text, maxLen) {
  text = String(text == null ? '' : text).trim();
  const N = maxLen || 6;
  if (text.length <= N) return [text];
  const words = text.split(/\s+/);
  if (words.length > 1) {
    let best = null, bestMax = 1e9;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
      const m = Math.max(a.length, b.length);
      if (m <= N) return [a, b];
      if (m < bestMax) { bestMax = m; best = [a, b]; }
    }
    return best;
  }
  return [text];
}
/* 구역 퀵이동 버튼용 짧은 이름 — 1줄 또는 2줄, 실제 글자 폭을 재서 버튼 폭에 맞춤 */
function zoneStripLabel(z, cx, cy, boxW, on) {
  const en = (typeof LANG !== 'undefined' && LANG === 'en');
  const lines = zoneWrap2(zoneShortName(z), en ? 8 : 5);
  const col = on ? '#3a2408' : '#3f2d12';
  const fitFs = (txt, base) => {
    let fs = base;
    try {
      ctx.save();
      for (; fs > 8; fs -= 0.5) {
        ctx.font = '520 ' + fs + 'px "Hahmlet","Noto Serif KR",serif';
        if (ctx.measureText(txt).width <= boxW - 6) break;
      }
      ctx.restore();
    } catch (e) { }
    return Math.max(8, fs);
  };
  if (lines.length > 1) {
    const fs = Math.min(fitFs(lines[0], 14), fitFs(lines[1], 14));
    textC(lines[0], cx, cy - 7, fs, col, 'center', 900);
    textC(lines[1], cx, cy + 8, fs, col, 'center', 900);
  } else {
    const nm = lines[0] || '';
    textC(nm, cx, cy + 1, fitFs(nm, 18), col, 'center', 900);
  }
}
/* 밤 = 20:00 ~ 05:59 (phaseNow() === '밤' 과 같은 구간) */
function isNightNow() { const h = (S.min || 0) / 60; return h >= 20 || h < 6; }
/* 2026-12-26(1.0.5) — 사용자 지시: 「여관에서만 잠들게 해」.
   지금 있는 곳이 여관 실내인지 판정한다 (런던 여관 · 플리머스 여관 「소금과 그물」 · 전 60항구의 inn 문 실내). */
function isInnHere() {
  const m = (typeof S !== 'undefined' && S && S.mode) || '';
  if (m === 'inn' || m === 'ply_tavern') return true;
  try {
    if (m.indexOf('m8c_') === 0) {
      const rest = m.slice(4), i = rest.lastIndexOf('_');
      const cid = rest.slice(0, i), n = rest.slice(i + 1);
      if (typeof m9RoomKind === 'function' && m9RoomKind(cid, n) === 'inn') return true;
      return false;
    }
    if (m.indexOf('m8r_') === 0) return /_inn$/.test(m);
  } catch (e) { }
  return false;
}
function canSleepHere() { try { return isInnHere(); } catch (e) { return false; } }
/* 여관에서의 취침 — 런던·항구 여관은 각자의 숙박 시트를, 플리머스 여관은 바로 밤→아침 페이드 컷신을 연다 */
function innSleepNow() {
  if (!canSleepHere()) {
    toast(T('잠은 여관에서만 잘 수 있습니다 — 여관을 찾아가세요', 'You can only sleep at an inn — find the inn first'), 2200);
    return;
  }
  const m = S.mode || '';
  try {
    if (m === 'inn' && typeof lonSheet === 'function') { closeSheet(); lonSheet('inn'); return; }
    if ((m.indexOf('m8c_') === 0 || m.indexOf('m8r_') === 0) && typeof m8RestSheet === 'function') { closeSheet(); m8RestSheet(); return; }
  } catch (e) { }
  /* 플리머스 여관 「소금과 그물」 — 직접 밤→아침 페이드 */
  const cost = 24;
  if (S.gold < cost) { toast(T('금화가 모자랍니다 — ' + cost + ' G', 'Not enough gold — ' + cost + ' G'), 1800); return; }
  S.gold -= cost; syncHUD();
  const apply = () => {
    if (typeof cutInnSleepApply === 'function') cutInnSleepApply();
    else { S.food = foodMax(); S.water = waterMax(); if (typeof m5CrewRestore === 'function') m5CrewRestore(); advanceTime((1440 - S.min) + 7 * 60); S.min = 7 * 60; syncHUD(); }
  };
  const done = () => toast(T('푹 잤습니다 — 식량과 물이 가득 찼습니다', 'Well rested — stores and water are full'), 2200);
  if (typeof cutInnRest === 'function') cutInnRest({ apply: apply, onDone: done });
  else { apply(); done(); }
}
/* 상단 배너 — 밤 시간대(육상 · 여관 밖)에 「여관에서 쉴 수 있습니다」 안내만 띄운다 (즉시 취침 없음) */
function nightBannerTick() {
  /* 2026-12-26(1.0.5 · 사용자 지시) — 밤이 되었다고 글자 배너를 띄우지 않는다. 항구 풍경이 어두워지는 것으로 보여 준다. */
  const el = document.getElementById('nightbanner');
  if (el && el.classList.contains('show')) { el.classList.remove('show'); el.innerHTML = ''; el._html = ''; }
}
/* 여관 시트 공통 안내 — 밤이면 밝게 강조 */
function innSleepBtnLabel(cost) {
  return T('🌅 아침까지 자기 (' + cost + ' G · 07:00 기상)', '🌅 Sleep until morning (' + cost + ' G · wake 07:00)');
}
function innNightNoteHTML() {
  if (!isNightNow()) return '';
  return '<div class="innNight">🌙 ' + T('지금은 밤입니다 (' + clockStr() + ') — 아래 「🌅 아침까지 자기」를 누르면 바로 07:00 아침이 됩니다.',
    'It is night (' + clockStr() + ') — tap “🌅 Sleep until morning” below to wake at 07:00.') + '</div>';
}
function dateStr() {
  return S.year + '.' + String(S.mon).padStart(2, '0') + '.' + String(S.day).padStart(2, '0');
}

/* ---------------- UI 모드 ---------------- */
function uiMode(m) {
  if (m !== 'sea') { const ab = $('#autobanner'); if (ab) ab.classList.remove('show'); }
  /* 2026-12-22 — 장면이 바뀌면 이전 장소의 안내 토스트는 즉시 지운다 ("주인에게 가까이 가세요" 잔존 방지) */
  try {
    const tt = $('#toast');
    if (tt && tt._mode != null && tt._mode !== S.mode) { clearTimeout(tt._t); tt.classList.remove('show'); tt._mode = null; }
    /* 9차 — 장소가 바뀌면 바다 정렬이 남긴 인라인 top·방 입장 표식도 지운다 */
    if (tt) { tt.style.top = ''; tt._roomHint = 0; }
    const stg = $('#stage'); if (stg) stg.classList.toggle('battle', m === 'battle');
  } catch (e) { }
  const hud = $('#hud'), seahud = $('#seahud'), bathud = $('#bathud'), bottom = $('#bottom'), pad = $('#pad');
  const batcmd = document.getElementById('batcmd'), extras = document.getElementById('extras');
  const wheelcap = document.getElementById('wheelcap');
  hud.classList.add('hidden'); seahud.classList.add('hidden'); bathud.classList.add('hidden');
  bottom.classList.add('hidden'); pad.classList.add('hidden');
  if (batcmd) batcmd.classList.toggle('hidden', m !== 'battle');
  if (wheelcap) wheelcap.classList.toggle('hidden', m === 'battle');
  $('#toast').classList.remove('sea');
  if (m === 'title') return;
  /* M5 해전은 하단 조타륜 대신 지휘 패널(#batcmd)을 쓴다 */
  if (m === 'battle') {
    if (extras) extras.classList.add('hidden');
  } else {
    bottom.classList.remove('hidden');
    pad.classList.remove('hidden');
  }
  if (m === 'sea') { hud.classList.remove('hidden'); seahud.classList.remove('hidden'); $('#toast').classList.add('sea'); }
  else if (m === 'battle') { bathud.classList.remove('hidden'); $('#toast').classList.add('sea'); }
  else { hud.classList.remove('hidden'); }
  /* M7 — 유적 배너·안내는 유적 씬에서만 보인다 */
  if (typeof m7Sync === 'function') { try { m7Sync(); } catch (e) { } }
}

/* ---------------- HUD ---------------- */
let hudDirty = true;
/* ---------------- 2026-12-23 — 골드 변동 토스트(사유 포함) ----------------
   syncHUD 에서 금화가 바뀐 순간을 잡아 1.4초 안의 변동을 하나로 봐서 띄운다. */
let GOLD_WHY = null, GOLD_ACC = 0, GOLD_T = 0;
function goldWhy(ko, en) { try { GOLD_WHY = T(ko, en); } catch (e) { GOLD_WHY = ko; } setTimeout(() => { GOLD_WHY = null; }, 1600); }
function toastGoldDelta(d) {
  GOLD_ACC += d;
  const now = performance.now();
  if (GOLD_T && now - GOLD_T < 900) { clearTimeout(toastGoldDelta._t); }
  else GOLD_ACC = d;
  GOLD_T = now;
  if (toastGoldDelta._t) clearTimeout(toastGoldDelta._t);
  toastGoldDelta._t = setTimeout(() => {
    const v = Math.round(GOLD_ACC); GOLD_ACC = 0; GOLD_T = 0;
    if (!v) return;
    /* 2026-12-25(10차) — 사유 없는 「💰 + N G」 토스트를 띄우지 않는다(이유 없이 금화가 늘어나는 것처럼 보이던 원인).
       금화가 바뀐 곳은 대개 자기 안내(시트·토스트)를 띄우고, 금액 변동 토스트는 goldWhy 로 사유를 붙인 곳만 띄운다. */
    if (!GOLD_WHY) return;
    /* 바로 전에 뜬 구체적인 안내 토스트(매입 — -120 G 등)가 있으면 덮어쓰지 않는다 */
    const tel = document.getElementById('toast');
    if (tel && tel.classList.contains('show') && (performance.now() - (tel._shownAt || 0) < 1000)) return;
    const sign = v > 0 ? '+ ' : '− ';
    toast('💰 ' + sign + num(Math.abs(v)) + ' G · ' + GOLD_WHY, 1500);
  }, 420);
}
function syncHUD() {
  $('#hudDate').textContent = dateStr();
  $('#hudPhase').textContent = phaseLabel(phaseNow());
  $('#hudClock').textContent = clockStr();
  const g = $('#hudGold');
  const gs = num(S.gold);
  if (window.__hudPrevGold != null && Math.abs((S.gold || 0) - window.__hudPrevGold) >= 1) {
    try { toastGoldDelta(Math.round(S.gold - window.__hudPrevGold)); } catch (e) { }
  }
  window.__hudPrevGold = S.gold;
  g.textContent = gs;
  /* 자릿수가 늘어도 아이콘·날짜와 겹치지 않게 — 6자리부터 글자를 줄인다 */
  const u = 'calc(var(--u)*';
  g.style.fontSize = gs.length >= 9 ? u + '17)' : gs.length >= 7 ? u + '21)' : gs.length >= 6 ? u + '24)' : '';
  /* 2026-12-20 — 식량·물: 상단 HUD 는 실시간 수량 숫자(72→71) + 얇은 잔량 게이지(초록→노랑→빨강).
     남은 일수 표시는 출항·보급 시트와 20% 경고 배너가 그대로 맡는다. */
  /* 2026-12-24(7차) — HUD·시트·배너 공용 표기(storeNum: Math.round)로 통일. AND 최대치를 넘는 값은 잘라 수치 동기화 */
  if (typeof clampStores === 'function') { try { clampStores(); } catch (e) { } }
  const fmt = (v) => String((typeof storeNum === 'function') ? storeNum(v) : Math.max(0, Math.round(v || 0)));
  const fs = fmt(S.food || 0), ws = fmt(S.water || 0);
  const fe = $('#hudFood'), we = $('#hudWater');
  fe.textContent = fs; we.textContent = ws;
  const fit = (el, txt) => {
    const n = txt.length;
    el.style.fontSize = n >= 4 ? u + '19)' : '';
  };
  fit(fe, fs); fit(we, ws);
  const fMax = (typeof foodMax === 'function') ? foodMax() : 100;
  const wMax = (typeof waterMax === 'function') ? waterMax() : 100;
  const fR = Math.max(0, Math.min(1, (S.food || 0) / Math.max(1, fMax)));
  const wR = Math.max(0, Math.min(1, (S.water || 0) / Math.max(1, wMax)));
  const fb = $('#hudFoodBar'), wb = $('#hudWaterBar'), fg = $('#hudFoodGauge'), wg = $('#hudWaterGauge');
  const setG = (bar, gauge, r) => {
    if (bar) bar.style.width = (r * 100).toFixed(1) + '%';
    if (gauge) { gauge.classList.toggle('mid', r > 0.2 && r <= 0.5); gauge.classList.toggle('low', r <= 0.2); }
  };
  setG(fb, fg, fR); setG(wb, wg, wR);
  const fLow = fR <= 0.2, wLow = wR <= 0.2;
  fe.style.color = fLow ? '#9c1a0a' : '#150a02';
  we.style.color = wLow ? '#9c1a0a' : '#150a02';
  /* 아이콘(금화·식량·물)을 한 번만 채운다 */
  if (window.__HUD_ICO && !window.__hudIcoDone) {
    try {
      const gi = $('#hudGoldIco'), fi = $('#hudFoodIco'), wi = $('#hudWaterIco');
      if (gi) gi.src = window.__HUD_ICO.coin; if (fi) fi.src = window.__HUD_ICO.ham; if (wi) wi.src = window.__HUD_ICO.barrel;
      window.__hudIcoDone = 1;
    } catch (e) { }
  }
  /* 바다 화면의 보급 경고 배너(20% 이하 · 0 바닥) 동기화 */
  try { if (typeof seaSupplyUI === 'function') seaSupplyUI(); } catch (e) { }
  /* 2026-12-23 — 밤 시간대 상단 「🌅 아침까지 자기」 배너 */
  try { nightBannerTick(); } catch (e) { }
}
setInterval(() => { if (S.mode !== 'title') syncHUD(); }, 400);

/* ---------------- 서체(Hahmlet) 준비 → 화면 다시 그리기 ---------------- */
let FONT_OK = false;
(function ensureHahmlet() {
  if (!document.fonts || !document.fonts.load) { FONT_OK = true; return; }
  Promise.all([document.fonts.load('400 16px Hahmlet'), document.fonts.load('500 16px Hahmlet')])
    .then(() => document.fonts.ready)
    .then(() => {
      FONT_OK = true;
      try { syncHUD(); } catch (e) { }
      try { if (typeof PMAP2 !== 'undefined') PMAP2.paper = null; } catch (e) { }
    })
    .catch(() => { FONT_OK = true; });
})();

/* ---------------- 액션 버튼 — 황동 메달리온 3 + 추가 칩 ---------------- */
let ACTS = {};
const MED_SLOTS = [{ id: 'btnAct', pin: ['act'] }, { id: 'btnMap', pin: ['map'] },
                   { id: 'btnMenu', pin: ['menu'] }];
function medEl(i) { return document.getElementById(MED_SLOTS[i].id); }

let LAST_ACTS = null;
function setActs(list) {
  LAST_ACTS = list;
  const bottom = $('#bottom');
  if (bottom) bottom.classList.remove('hidden');
  ACTS = {};
  const slots = [null, null, null];
  const used = new Array(list.length).fill(false);
  /* 대화하기 / 지도 / 메뉴는 늘 제자리 메달리온에 */
  MED_SLOTS.forEach((s, i) => {
    const k = list.findIndex((a, j) => !used[j] && s.pin.includes(a.id));
    if (k >= 0) { used[k] = true; slots[i] = list[k]; }
  });
  for (let i = 0; i < 3; i++) {
    if (slots[i]) continue;
    const k = list.findIndex((a, j) => !used[j]);
    if (k < 0) break;
    used[k] = true; slots[i] = list[k];
  }
  for (let i = 0; i < 3; i++) {
    const el = medEl(i), a = slots[i];
    if (!el) continue;
    if (!a) { el.style.display = 'none'; el.onclick = null; continue; }
    el.style.display = '';
    el.dataset.id = a.id;
    el.onclick = e => {
      e.stopPropagation();
      /* 2026-12-26(1.0.5) — 같은 자리에서 기다리는 다음 스토리 씬이 있으면 행동 버튼으로 연다 */
      if (a.id === 'act' && typeof m9ActionGate === 'function') { try { if (m9ActionGate()) return; } catch (er) { } }
      a.fn();
    };
    const lb = el.querySelector('.mlabel > span');
    if (lb) { lb.textContent = tr(a.label || ''); lb.style.fontSize = ''; fitMedLabel(lb); }
    el.classList.toggle('on', !!a.on);
    el.classList.toggle('dis', !!a.dis || !!a.disabled);
    const mn = el.querySelector('.mn');
    if (mn) { mn.textContent = (a.n != null ? a.n : ''); mn.style.display = (a.n != null ? '' : 'none'); }
    const mp = el.querySelector('.mprog');
    if (mp) { mp.classList.toggle('on', !!a.prog); const bar = mp.querySelector('i'); if (bar) bar.style.width = '0%'; }
    ACTS[a.id] = el;
  }
  /* 남는 액션 → 하단 바 위 칩 */
  const ex = $('#extras');
  if (ex) {
    ex.innerHTML = '';
    const rest = list.filter((a, j) => !used[j]);
    for (const a of rest) {
      const btn = document.createElement('button');
      btn.className = 'chip' + (a.on ? ' on' : '') + (a.dis || a.disabled ? ' dis' : '');
      btn.innerHTML = (a.icon ? '<img src="' + iconURI(a.icon) + '">' : '') +
        '<span class="t">' + tr(a.label || '') + '</span>' +
        (a.n != null ? '<span class="n">' + a.n + '</span>' : '');
      btn.onclick = e2 => { e2.stopPropagation(); a.fn(); };
      ex.appendChild(btn);
      ACTS[a.id] = btn;
    }
    ex.classList.toggle('hidden', rest.length === 0);
    try { fitChipLabels(ex); requestAnimationFrame(() => fitChipLabels(ex)); } catch (e) { }
    /* 2026-12-26(1.0.5) — 우하단 칩(「나가기」 등)이 무대 오른쪽 밖으로 나가 잘리지 않게 무대 안으로 민다 */
    try { clampExtras(ex); } catch (e) { }
  }
}
function clampExtras(ex) {
  if (!ex) ex = document.getElementById('extras');
  const st = document.getElementById('stage');
  if (!ex || !st || ex.classList.contains('hidden')) return;
  ex.style.transform = '';
  requestAnimationFrame(() => {
    try {
      const sr = st.getBoundingClientRect(), er = ex.getBoundingClientRect();
      if (!er.width || !sr.width) return;
      let over = er.right - (sr.right - 2);
      if (over > 0) ex.style.transform = 'translateX(' + (-Math.ceil(over)) + 'px)';
      else if (er.left < sr.left + 2) ex.style.transform = 'translateX(' + Math.ceil(sr.left + 2 - er.left) + 'px)';
    } catch (e) { }
  });
}
window.addEventListener('resize', () => { try { clampExtras(); } catch (e) { } });
/* 2026-12-24(5차) — 언어를 바꾸면 지금 장면의 하단 버튼(대화하기/지도/메뉴 등)도 즉시 새 언어로 */
function refreshActsLang() {
  try {
    const m = (typeof S !== 'undefined' && S) ? (S.mode || '') : '';
    /* 2026-12-24(8차) — 해전·타이틀에서는 하단 행동 버튼(지도·메뉴 등)을 다시 그리지 않는다.
       (해전 중 영문 전환 시 setActs(LAST_ACTS) 가 바다 버튼을 되살려 해전 지휘 패널 뒤로 비쳐 보이던 것) */
    if (m === 'battle' || m === 'title') { try { if (typeof batUpdateCmd === 'function' && m === 'battle') batUpdateCmd(); } catch (e) { } return; }
    if (/^ruin[123]$/.test(m) && typeof m7Acts === 'function') { m7Acts(); return; }
    if (m === 'sea' && typeof seaSetActs === 'function') { seaSetActs(); return; }
    if (m === 'shipyard' && typeof shipyardActs === 'function') { shipyardActs(); return; }
    if (m === 'trade' && typeof tradeActs === 'function') { tradeActs(); return; }
    if (m === 'plymouth' && typeof plySetActs === 'function') { plySetActs(); return; }
    if (m === 'm8port' && typeof m8SetActs === 'function') { m8SetActs(); return; }
    if (m === 'm8city') { if (typeof m8cSetActs === 'function') { m8cSetActs(); return; } }
    if (m === 'wonder') { if (typeof wonderSetActs === 'function') { wonderSetActs(); return; } }
    if (LAST_ACTS) setActs(LAST_ACTS);
  } catch (e) { }
}
function fitMedLabel(lb) {
  /* 2026-12-23 — 넘침 측정(scrollWidth)이 잘린 폭을 '맞음'으로 읽어 마지막 글자가 잘리던 것(CREW→CREV):
     실제 글자 폭을 재서 박스 안에 들어올 때까지 글자를 줄인다
     2026-12-25(11차) — 영문 두 단어 라벨('Enter port' · 'Auto-sail')은 글자가 6px까지 작아지지 않도록 두 줄로 나눠 크게 보여 준다 */
  lb._plain = lb.textContent || '';
  const fit = () => {
    const par = lb.parentElement; if (!par) return;
    const box = (par.clientWidth || 0) - 2; if (box <= 0) return;
    const txt = lb._plain || lb.textContent || '';
    lb.style.whiteSpace = 'nowrap'; lb.style.lineHeight = '';
    lb.textContent = txt;
    lb.style.fontSize = '';
    const cur = parseFloat(getComputedStyle(lb).fontSize) || 8;
    const meas = (s) => { try { const r = document.createRange(); r.selectNodeContents(lb); return r.getBoundingClientRect().width; } catch (e) { return lb.scrollWidth; } };
    let w = meas(txt);
    if (w > box && w > 0) {
      const words = (function () {
        const ws = String(txt).trim().split(/\s+/);
        if (ws.length === 1 && ws[0].indexOf('-') > 0) { const k = ws[0].indexOf('-'); return [ws[0].slice(0, k + 1), ws[0].slice(k + 1)]; }
        return ws;
      })();
      if (words.length === 2 && !/[\uac00-\ud7a3]/.test(txt)) {
        /* 두 줄: 긴 단어 기준으로 크기를 정해 줄바꿈해 보여 준다 */
        const lw = words[0].length >= words[1].length ? words[0] : words[1];
        const ratio = lw.length / Math.max(1, txt.trim().length);
        const w2 = w * ratio;
        const fs2 = Math.max(6.5, Math.min(cur, cur * box / Math.max(1, w2) * 0.96));
        if (fs2 >= 6.5) {
          lb.style.whiteSpace = 'normal'; lb.style.lineHeight = '1.02';
          lb.innerHTML = '';
          lb.appendChild(document.createTextNode(words[0])); lb.appendChild(document.createElement('br')); lb.appendChild(document.createTextNode(words[1]));
          lb.style.fontSize = (Math.floor(fs2 * 10) / 10) + 'px';
          return;
        }
      }
      lb.style.fontSize = Math.max(6, Math.floor(cur * box / w * 0.92 * 10) / 10) + 'px';
    }
  };
  requestAnimationFrame(fit);
  setTimeout(fit, 60);
}
function fitChipLabels(root) {
  if (!root) return;
  root.querySelectorAll('.chip .t, .chip .label').forEach(t => {
    const b = t.parentElement; if (!b) return;
    t.style.fontSize = '';
    const cur = parseFloat(getComputedStyle(t).fontSize) || 12;
    let w = 0;
    try { const r = document.createRange(); r.selectNodeContents(t); w = r.getBoundingClientRect().width; } catch (e) { w = t.scrollWidth; }
    const box = b.clientWidth - 10;
    if (w > box && w > 0 && box > 0) t.style.fontSize = Math.max(9, Math.floor(cur * box / w * 10) / 10) + 'px';
  });
}
function setActProg(id, frac) {
  const b = ACTS[id]; if (!b) return;
  const i = b.querySelector('.mprog i') || b.querySelector('.prog i');
  if (i) i.style.width = (clamp(frac, 0, 1) * 100) + '%';
}
function trTagClean(name, tag) {
  /* 지도 범례에서 이름과 태그가 같은 말을 두 번 쓰던 것(MARKET MARKET · TAILOR TAILOR · GOLDSMITH·GOLDSMITH · SHIPYARD YARD) 제거 */
  if (!tag) return '';
  const norm = (x) => String(x || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const n = norm(name), t = norm(tag);
  if (!t) return '';
  if (!n) return tag;
  if (n.indexOf(t) >= 0 || t.indexOf(n) >= 0) return '';
  return tag;
}
function setActLabel(id, txt) {
  const b = ACTS[id]; if (!b) return;
  const t = b.querySelector('.mlabel > span') || b.querySelector('.t');
  if (t) {
    t.textContent = tr(txt);
    /* 2026-12-23 — 라벨이 바뀔 때(자동항해·대화하기·출항… ) 글자폭에 맞춰 글씨를 다시 줄인다: 'Auto-sai'·'Tal…' 잘림 방지 */
    if (t.closest && t.closest('.mlabel')) fitMedLabel(t); else { t.style.fontSize = ''; fitChipLabels(t.parentElement); }
  }
}
function setActDisabled(id, dis) {
  const b = ACTS[id]; if (!b) return;
  b.classList.toggle('dis', !!dis);
  /* 1.1.29 (#5) — 대화·입장·살펴보기 반경 안에 들면 「대화하기」 버튼의 색이 바뀐다(금빛 발광).
     바다·해전의 입항 버튼은 상시 활성이라 이 강조를 쓰지 않는다. */
  if (id === 'act') {
    let ready = !dis;
    try { const m = (typeof S !== 'undefined' && S) ? (S.mode || '') : ''; if (m === 'sea' || m === 'battle') ready = false; } catch (e) { ready = false; }
    b.classList.toggle('ready', !!ready);
  }
}
function mainAction() {
  const b = ACTS['act'];
  if (!b || b.classList.contains('dis')) return false;
  b.click(); return true;
}
function toastClear() {
  const t = $('#toast'); if (!t) return;
  clearTimeout(t._t); clearTimeout(t._qT); TOAST_Q.length = 0;
  t.classList.remove('show'); t._mode = null; t._roomHint = 0; t._msg = null;
  try { if (typeof seaBannerLayout === 'function') seaBannerLayout(); } catch (e) { }
}
/* 2026-12-25(11차) — 토스트 큐: 한 번에 하나만 보이고, 떠 있는 토스트가 끝나면 다음 문구가 이어서 뜬다 */
const TOAST_Q = [];
/* 2026-12-24(9차) — 방 입장 안내 토스트(「… — 안내인에게 다가가 대화하기」)는 대화창·시트가 열리면 즉시 숨긴다.
   (대화창 초상화·이름 위를 잠깐 스치던 현상 — 이 토스트에만 표식을 달아 구분한다) */
function toastRoomHint(msg, ms) {
  /* 1.1.29 Phase5(보너스) — 스토리 튜토리얼 카드(#m9tut)가 열려 있으면 방 안내 토스트가 카드를 가리지 않게 잠시 보류한다 */
  try { if (toastHeldByTut()) { window.__toastTutQ = { msg: msg, ms: ms, roomHint: 1 }; return; } } catch (e) { }
  const t = $('#toast');
  if (t && t.classList.contains('show')) { if (TOAST_Q.length < 5) TOAST_Q.push({ msg: msg, ms: ms, roomHint: 1 }); return; }
  toastShowNow(msg, ms);
  try { if (t) t._roomHint = 1; } catch (e) { }
}
/* 1.1.29 Phase5(보너스) — 튜토리얼 카드가 화면에 떠 있는 동안의 토스트 보류 · 카드가 닫히면 이어서 표시 */
function toastHeldByTut() {
  const tu = document.getElementById('m9tut');
  return !!(tu && !tu.classList.contains('hidden') && tu.offsetHeight > 0);
}
(function toastTutWatch() {
  try {
    const tu = document.getElementById('m9tut');
    if (!tu || typeof MutationObserver === 'undefined') return;
    new MutationObserver(() => {
      if (toastHeldByTut()) return;
      const q = window.__toastTutQ; if (!q) return; window.__toastTutQ = null;
      setTimeout(() => { try { if (q.roomHint) toastRoomHint(q.msg, q.ms); else toast(q.msg, q.ms); } catch (e) { } }, 180);
    }).observe(tu, { attributes: true, attributeFilter: ['class', 'style'] });
  } catch (e) { }
})();
function toastRoomHintDismiss() {
  try { const t = $('#toast'); if (t && t._roomHint && t.classList.contains('show')) toastClear(); } catch (e) { }
}
/* 2026-12-25(11차) — 언어를 바꿔도 화면에 떠 있던 토스트가 옛 언어로 남지 않게: 사전(DICT)에 있으면 새 언어로 다시 띄우고, 없으면 지운다 */
function toastRetranslate() {
  try {
    const t = $('#toast'); if (!t) return;
    if (!t.classList.contains('show') || !t._msg) return;
    const raw = t._msg;
    let nt = null;
    if (typeof LANG !== 'undefined' && LANG === 'en') { const v = tr(raw); if (v && v !== raw) nt = v; }
    if (nt) {
      const left = Math.max(800, (t._ms || 1900) - (performance.now() - (t._shownAt || 0)));
      toastShowNow(nt, left);
    } else toastClear();
  } catch (e) { }
}
function toast(msg, ms) {
  /* 2026-12-24(8차) — 부 선택 시작 준비 중(이전 부 fx 재생)에는 토스트를 띄우지 않는다 */
  try { if (window.__m9QuietUntil && performance.now() < window.__m9QuietUntil) return; } catch (e) { }
  /* 1.1.29 Phase5(보너스) — 스토리 튜토리얼 카드가 열려 있으면 토스트를 잠시 보류(카드 위를 가리지 않게) */
  try { if (toastHeldByTut()) { window.__toastTutQ = { msg: msg, ms: ms }; return; } } catch (e) { }
  const t = $('#toast'); if (!t) return;
  /* 2026-12-25(11차) — 이미 떠 있으면 바로 갈아치우지 않고 큐에 쌓아 한 번에 하나씩 보여 준다 */
  if (t.classList.contains('show')) {
    const last = TOAST_Q.length ? TOAST_Q[TOAST_Q.length - 1] : null;
    if (msg !== t._msg && (!last || last.msg !== msg)) {
      if (TOAST_Q.length < 5) TOAST_Q.push({ msg: msg, ms: ms });
      else TOAST_Q[TOAST_Q.length - 1] = { msg: msg, ms: ms };
    }
    return;
  }
  toastShowNow(msg, ms);
}
/* 1.1.10 — 시트가 열려 있을 때 토스트를 시트 하단 고정 바(.trfoot · #mbtns) 바로 위에 띄운다.
   (안드로이드 상태바 SKT 3:15·알림 배지와 절대 겹치지 않게 — 화면 맨 위 고정 top:4u 를 버린다) */
function toastPlaceOverModal(t) {
  try {
    if (!t || !t.classList.contains('overmodal')) return;
    const m = document.querySelector('.modal:not(.hidden)');
    const st = document.getElementById('stage');
    if (!m || !st) return;
    const sr = st.getBoundingClientRect();
    if (!sr.width) return;
    const sheet = m.querySelector('.sheet');
    const foot = m.querySelector('#modalBody .trfoot') || m.querySelector('#modalBody #mbtns');
    const th = t.offsetHeight || Math.round(sr.width * 0.08);
    const gap = Math.max(6, Math.round(sr.width * 0.02));
    /* 1.1.11 — 시트 아래 빈 곳이 넉넉하면(도시 지도처럼 짧은 시트) 시트 밖 아래쪽에 띄워 안내 문구·버튼을 가리지 않는다 */
    if (sheet) {
      const rr = sheet.getBoundingClientRect();
      if (rr.height > 0 && rr.bottom + th + gap * 2 <= sr.bottom) {
        t.style.top = Math.round(rr.bottom + gap - sr.top) + 'px';
        return;
      }
    }
    let lim = sr.bottom;
    if (foot) { const fr = foot.getBoundingClientRect(); if (fr.height > 0 && fr.top < sr.bottom && fr.bottom > sr.top + 20) lim = fr.top; }
    else if (sheet) { const rr = sheet.getBoundingClientRect(); lim = Math.min(sr.bottom, rr.bottom); }
    let top = lim - th - gap - sr.top;
    const minTop = Math.max(12, Math.round(sr.width * 0.18));   /* 상태바 아래 안전선 */
    if (top < minTop) top = minTop;
    t.style.top = Math.round(top) + 'px';
  } catch (e) { }
}
function toastShowNow(msg, ms) {
  const t = $('#toast'); if (!t) return;
  t._roomHint = 0;
  /* 2026-12-22 — 모달 시트(교역 등)가 열려 있으면 토스트를 화면 맨 위로 올려 "예상 순익" 같은 수치를 가리지 않게 */
  try { t.classList.toggle('overmodal', !!document.querySelector('.modal:not(.hidden)')); } catch (e) { }
  /* 2026-12-24(8차) — 대화창이 열려 있을 때도 토스트를 맨 위로(대화 선택지 가림 방지) */
  try { t.classList.toggle('overdlg', !!document.querySelector('#dlg:not(.hidden)')); } catch (e) { }
  /* 2026-12-24(8차) — 바다 배너 정렬(seaBannerLayout)이 남긴 인라인 top 이 overmodal·overdlg 규칙을 덮지 않게 지운다 */
  /* 2026-12-24(9차) — 바다가 아닌 화면에서는 seaBannerLayout 의 인라인 top 이 남을 이유가 없다(항구·실내에서 대화창 위에 걸치던 원인) */
  try { if (t.classList.contains('overmodal') || t.classList.contains('overdlg') || (typeof S !== 'undefined' && S && S.mode !== 'sea' && S.mode !== 'battle')) t.style.top = ''; } catch (e) { }   /* 10차 — 해전에서도 batP4Layout 이 토스트 자리를 잡는다 */
  /* 2026-12-20 — 스토리 중이면 목표 배지(#m9goal) 아래로 내려 겹치지 않게 */
  try { const gb = document.getElementById('m9goal'); if (gb) t.classList.toggle('m9down', !gb.classList.contains('hidden') && !gb.classList.contains('sea') && (typeof S === 'undefined' || S.mode !== 'sea')); } catch (e) { }
  t.textContent = tr(msg); t.classList.add('show'); t._msg = msg; t._ms = ms || 1900;
  try { t._shownAt = performance.now(); } catch (e) { }
  try { t._mode = (typeof S !== 'undefined' && S) ? S.mode : null; } catch (e) { t._mode = null; }
  clearTimeout(t._t);
  /* 2026-12-24(7차) — 바다에서는 배너(자동항해·보급 경고) 아래로 자동 정렬, 끝나면 클래스 규칙 위치로 복귀 */
  try { if (typeof seaBannerLayout === 'function') seaBannerLayout(); } catch (e) { }
  /* 1.1.10 — 시트 열림 중이면 하단 고정 바 바로 위로(seaBannerLayout 뒤에 잡아야 덮이지 않는다) */
  try { toastPlaceOverModal(t); } catch (e) { }
  t._t = setTimeout(() => {
    t.classList.remove('show'); t._msg = null;
    try { if (typeof seaBannerLayout === 'function') seaBannerLayout(); } catch (e) { }
    const nx = TOAST_Q.shift();
    if (nx) {
      clearTimeout(t._qT);
      t._qT = setTimeout(() => {
        if (typeof S !== 'undefined' && S && nx.roomHint && (document.querySelector('.modal:not(.hidden)') || document.querySelector('#dlg:not(.hidden)'))) return;
        try { toastShowNow(nx.msg, nx.ms); if (nx.roomHint) { const tt = $('#toast'); if (tt) tt._roomHint = 1; } } catch (e) { }
      }, 180);
    }
  }, ms || 1900);
}
/* 2026-12-22 — 실내(건물 안)인가 / 지금 건물 밖으로 나가기 */
function isIndoorMode() {
  const m = (typeof S !== 'undefined' && S && S.mode) || '';
  return !(m === 'title' || m === 'port' || m === 'plymouth' || m === 'sea' || m === 'battle' || m === 'm8city' || m === 'm8port' || m === 'lisbon' || /^ruin[123]$/.test(m));
}
function indoorExitNow() {
  const m = (typeof S !== 'undefined' && S && S.mode) || '';
  try {
    if (typeof ROOMS !== 'undefined' && ROOMS && ROOMS[m] && typeof ROOMS[m].exit === 'function') {
      try { closeDialog(); } catch (e) { }
      try { closeSheet(); } catch (e) { }
      toastClear();
      ROOMS[m].exit();
      return true;
    }
  } catch (e) { }
  return false;
}

cv.addEventListener('pointerdown', e => {
  const q = cvToLogical(e);
  if (S.mode === 'sea' || S.mode === 'battle') { touchSteerAt(q.x, q.y); return; }
  /* 1.1.29 (#2) — 마을(m8city)·실내(room)에서 길을 탭하면 그 길로 걸어간다(바다 탭 이동과 같은 감각).
     런던(port)·플리머스(plymouth)는 자체 터치 처리(확대·팬·탭 보행)가 따로 있다. */
  if (S.mode === 'm8city') { if (typeof m8cTapWalk === 'function') { try { m8cTapWalk(q.x, q.y); } catch (er) { } } return; }
  /* 1.1.29 Phase1.5 (#2 잔여) — 구 항구 화면(m8port)도 길 탭 보행 */
  if (S.mode === 'm8port') { if (typeof m8pTapWalk === 'function') { try { m8pTapWalk(q.x, q.y); } catch (er) { } } return; }
  if (typeof roomTapWalk === 'function') { try { roomTapWalk(q.x, q.y); } catch (er) { } }
}, { passive: true });
cv.addEventListener('pointermove', e => {
  if (!TOUCH.on) return;
  if (S.mode !== 'sea' && S.mode !== 'battle') return;
  if (!e.buttons && e.pointerType === 'mouse') return;
  const q = cvToLogical(e); touchSteerAt(q.x, q.y);
}, { passive: true });

/* ---------------- 입력 ---------------- */
const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
function isTyping(e) {
  const t = e.target;
  return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
}
addEventListener('keydown', e => {
  if (isTyping(e)) { if (e.code === 'Escape') e.target.blur(); return; }
  if (e.code in KEYMAP) { IN[KEYMAP[e.code]] = 1; e.preventDefault(); }
  if (e.code === 'Space' || e.code === 'Enter') { IN.act = true; if (onActKey()) e.preventDefault(); }
  if (e.code === 'Escape') closeTopModal();
});
addEventListener('keyup', e => {
  if (isTyping(e)) return;
  if (e.code in KEYMAP) { IN[KEYMAP[e.code]] = 0; }
  if (e.code === 'Space' || e.code === 'Enter') IN.act = false;
});
const PAD_HELD = new Map();
function padRelease(k, el) {
  IN[k] = 0;
  if (el) el.classList.remove('on');
  PAD_HELD.delete(k);
}
function padReleaseAll() {
  for (const [k, el] of [...PAD_HELD.entries()]) padRelease(k, el);
}
function bindPad() {
  for (const b of document.querySelectorAll('#pad .pb')) {
    if (b._padBound) continue;
    b._padBound = true;
    const k = b.dataset.k;
    b.style.touchAction = 'none';
    const on = e => {
      if (e) { if (e.cancelable) e.preventDefault(); e.stopPropagation(); }
      IN[k] = 1; b.classList.add('on'); PAD_HELD.set(k, b);
      /* 방향키를 누르면 확대/자유 시점을 에드워드 시점으로 되돌린다 */
      if (S.mode === 'port' && typeof lonPanHome === 'function' && (k === 'up' || k === 'down' || k === 'left' || k === 'right')) {
        if ((LON.pan && (LON.pan.x || LON.pan.y)) || Math.abs((LON.zoom || 1) - 1) > 0.02) lonPanHome();
      }
      if (typeof SEA !== 'undefined' && SEA.auto) seaAutoOff(T('수동 조타로 복귀', 'Back to manual steering'));
      if (e && e.pointerId != null && b.setPointerCapture) { try { b.setPointerCapture(e.pointerId); } catch (err) { } }
    };
    const off = e => {
      if (e) { if (e.cancelable) e.preventDefault(); }
      padRelease(k, b);
    };
    b.addEventListener('pointerdown', on);
    b.addEventListener('pointerup', off);
    b.addEventListener('pointercancel', off);
    b.addEventListener('lostpointercapture', off);
    b.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch' && !PAD_HELD.has(k)) return; });
    b.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); if (!IN[k]) on(e); }, { passive: false });
    b.addEventListener('touchend', off);
    b.addEventListener('touchcancel', off);
    b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('dragstart', e => e.preventDefault());
    /* 누른 채로 다른 곳을 눌러도 굳지 않게 */
    b.addEventListener('blur', off);
  }
}
bindPad();

/* ---- 조타륜 D-Pad — 원반 전체를 4사분면으로 받는다 (엄지 히트박스 확대 + 누른 채 미끄러져도 유지) ---- */
function bindPadWheel() {
  const el = document.getElementById('padhit');
  if (!el || el._wheelDone) return;
  el._wheelDone = true;
  const btns = {
    up: document.querySelector('#pad .up'), down: document.querySelector('#pad .down'),
    left: document.querySelector('#pad .left'), right: document.querySelector('#pad .right')
  };
  let pid = null, cur = null;
  const dirAt = (cx0, cy0) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width * 0.492, cy = r.top + r.height * 0.483;
    const dx = cx0 - cx, dy = cy0 - cy;
    if (Math.hypot(dx, dy) < r.width * 0.070) return null;     /* 중앙 축은 중립 */
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  };
  const apply = k => {
    if (k === cur) return;
    cur = k;
    for (const d of ['up', 'down', 'left', 'right']) {
      const on = d === k;
      IN[d] = on ? 1 : 0;
      if (btns[d]) btns[d].classList.toggle('on', on);
    }
    if (k && typeof SEA !== 'undefined' && SEA.auto) seaAutoOff(T('수동 조타로 복귀', 'Back to manual steering'));
  };
  el._padApply = apply;
  el.addEventListener('pointerdown', e => {
    el._pt = true;
    if (pid !== null) return;
    pid = e.pointerId;
    if (e.cancelable) e.preventDefault();
    try { el.setPointerCapture(pid); } catch (err) { }
    apply(dirAt(e.clientX, e.clientY));
  }, { passive: false });
  el.addEventListener('pointermove', e => {
    if (pid === null || e.pointerId !== pid) return;
    if (e.cancelable) e.preventDefault();
    apply(dirAt(e.clientX, e.clientY));                       /* 손가락이 미끄러져도 방향 유지·전환 */
  }, { passive: false });
  const end = e => {
    if (pid !== null && e && e.pointerId != null && e.pointerId !== pid) return;
    pid = null; apply(null);
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('lostpointercapture', end);
  /* 포인터 이벤트가 없는 구형 WebView 대비 */
  const tpos = e => { const t = (e.changedTouches && e.changedTouches[0]) || e; return [t.clientX, t.clientY]; };
  el.addEventListener('touchstart', e => {
    if (el._pt) return;
    if (e.cancelable) e.preventDefault();
    if (pid === null) { pid = 'touch'; const p = tpos(e); apply(dirAt(p[0], p[1])); }
  }, { passive: false });
  el.addEventListener('touchmove', e => {
    if (el._pt || pid === null) return;
    if (e.cancelable) e.preventDefault();
    const p = tpos(e); apply(dirAt(p[0], p[1]));
  }, { passive: false });
  el.addEventListener('touchend', e => { if (el._pt) return; pid = null; apply(null); });
  el.addEventListener('touchcancel', e => { if (el._pt) return; pid = null; apply(null); });
  el.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('blur', () => { pid = null; apply(null); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pid = null; apply(null); } });
}
bindPadWheel();
addEventListener('blur', padReleaseAll);
addEventListener('pagehide', padReleaseAll);
document.addEventListener('visibilitychange', () => { if (document.hidden) padReleaseAll(); });
document.addEventListener('pointerdown', e => {
  if (PAD_HELD.size && (!e.target || !e.target.closest || !e.target.closest('#pad'))) padReleaseAll();
}, true);

function onActKey() {
  if (!document.querySelector('.modal:not(.hidden)')) return mainAction();
  return false;
}

function closeTopModal() {
  const m = [...document.querySelectorAll('.modal:not(.hidden)')].pop();
  if (m) { m.classList.add('hidden'); if (m.id === 'cheat') closeCheat(); }
}

/* ---------------- 그리기 헬퍼 ---------------- */
function drawImg(key, x, y, w, h, flip, alpha) {
  const im = IMG[key]; if (!im || !im.complete) return;
  const m = MET[key];
  const dw = w || (m ? m.w : im.width), dh = h || (m ? m.h : im.height);
  ctx.save();
  if (alpha != null) ctx.globalAlpha = alpha;
  if (flip) { ctx.translate(x + dw / 2, 0); ctx.scale(-1, 1); ctx.translate(-(x + dw / 2), 0); }
  ctx.drawImage(im, x, y, dw, dh);
  ctx.restore();
}
function shadowEllipse(x, y, rx, ry, a) {
  ctx.save();
  ctx.globalAlpha = a == null ? 0.34 : a;
  ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function textC(txt, x, y, size, color, align, weight) {
  ctx.save();
  /* Hahmlet 명조 — 화면 글씨는 400~500 만 쓴다(굵으면 투박해진다) */
  ctx.font = Math.min(weight || 500, 520) + ' ' + size + 'px "Hahmlet","Noto Serif KR",serif';
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText(txt, x + 1.2, y + 1.2);
  ctx.fillStyle = color || '#ffe6ab'; ctx.fillText(txt, x, y);
  ctx.restore();
}
function panelRect(x, y, w, h) {
  ctx.save();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#1a2946'); g.addColorStop(.5, '#0d1730'); g.addColorStop(1, '#070d1a');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#c9a353'; ctx.stroke();
  ctx.restore();
}

/* ---------------- 타이틀 ---------------- */
function initHudArt() {
  if (typeof ASSETS_HUD === 'undefined') return;
  const r = document.documentElement.style;
  r.setProperty('--hud-top', 'url("' + ASSETS_HUD.top + '")');
  r.setProperty('--hud-bottom', 'url("' + ASSETS_HUD.bottom + '")');
  r.setProperty('--hud-wheel', 'url("' + ASSETS_HUD.wheel + '")');
}
/* 매니페스트에서 오는 아이콘·HUD 아트 반영 (경량 셸은 매니페스트가 부트보다 늦게 올 수 있어 따로 분리) */
function applyManifestUI() {
  initHudArt();
  try { if (typeof initTitleArt === 'function') initTitleArt(); } catch (e) { }
  try {
    const ts = document.getElementById('titleShip');
    if (ts && typeof ASSETS !== 'undefined' && ASSETS.ship && ASSETS.ship.player) ts.src = ASSETS.ship.player.img;
    const cc = document.getElementById('ciCompass');
    if (cc && typeof ASSETS !== 'undefined' && ASSETS.icon && ASSETS.icon.compass) cc.src = ASSETS.icon.compass;
    if (typeof ASSETS !== 'undefined' && ASSETS.icon) {
      if ($('#seaFoodIco') && ASSETS.icon.meat) $('#seaFoodIco').src = ASSETS.icon.meat;
      if ($('#seaWaterIco') && ASSETS.icon.water) $('#seaWaterIco').src = ASSETS.icon.water;
    }
  } catch (e) { }
}
function bootTitle() {
  S.mode = 'title';
  const tt = $('#title'); if (tt) tt.classList.remove('hidden');
  uiMode('title');
  try { initLang(); } catch (e) { }
  try { applyManifestUI(); } catch (e) { }
  ctx.fillStyle = '#05080e'; ctx.fillRect(0, 0, CW, CH);
  window.__BOOTED = true;
  if (typeof window.__consumeStartReq === 'function') { try { window.__consumeStartReq(); } catch (e) { } }
}
/* 2026-12-18 — 예전엔 여기서 btnStart/btnCont 에 startGame()(나중에 22_ui.js 에서 정의)을 바로 묶어
   스크립트가 다 받아지기 전에 누르면 "startGame is not defined" 오류로 아무 반응이 없었다.
   실제 핸들러는 50_m9_story.js 의 m9Bind(새 항해=m9NewGame · 이어하기=m9Continue)가 묶는다. */

/* ---------------- 씬 전환 ---------------- */
const FADE = { a: 0, dir: 0, cb: null };
function fadeTo(cb) { FADE.a = 0; FADE.dir = 1; FADE.cb = cb ? function () { try { toastClear(); } catch (e) { } cb(); } : null; }

let last = 0;
const FRAME = {};
/* ---------------- 스마트 절전 (2026-12-19) ----------------
   · rAF 는 그대로 받되 그리기·틱은 최대 60fps 로 상한(120Hz 기기에서도 과도한 재그리기 방지)
   · 모달 시트(#modal)나 스토리 대화창(#dlg)이 열려 있거나 입력 없이 가만히 서 있으면 15~20fps 로 스로틀
   · 방향키·터치·포인터 입력이 들어오면 즉시 60fps 로 복귀 */
const PERF = { lastInput: 0, lastRun: 0, prevT: 0, acc: 0, count: 0, tier: 'full', step: 1000 / 60, frames: 0, t0: 0, cap: 60 };
window.__PERF = PERF;
function perfKick() { PERF.lastInput = performance.now(); }
addEventListener('pointerdown', perfKick, { passive: true, capture: true });
addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') perfKick(); }, { passive: true, capture: true });
addEventListener('touchstart', perfKick, { passive: true, capture: true });
addEventListener('touchmove', perfKick, { passive: true, capture: true });
addEventListener('keydown', perfKick, { capture: true });
addEventListener('wheel', perfKick, { passive: true, capture: true });
function perfBusy() {
  if (IN.up || IN.down || IN.left || IN.right || IN.act || TOUCH.on) return true;
  if (typeof PAD_HELD !== 'undefined' && PAD_HELD.size) return true;
  if (typeof FADE !== 'undefined' && FADE.dir) return true;
  if (typeof cutActive === 'function') { try { if (cutActive()) return true; } catch (e) { } }
  const m = S.mode || '';
  if (m === 'battle') return true;
  if (m === 'sea') { try { return !!(SEA.auto) || (SEA.ship && SEA.ship.v > 4); } catch (e) { return true; } }
  if (m === 'port') return !!(LON.player && LON.player.mv) || !!LON.path || !!LON.autoDir;
  if (m === 'plymouth') return !!(PLY.player && PLY.player.mv) || !!PLY.path || !!PLY.autoDir;
  if (m === 'm8city') return !!M8C.mv || !!M8C._path || !!M8C._goto;
  if (m === 'm8port') return !!M8.mv;
  if (typeof ROOMST !== 'undefined' && ROOMST[m]) return !!ROOMST[m].mv;
  return false;
}
function perfTier(t) {
  const md = document.getElementById('modal');
  if (md && !md.classList.contains('hidden')) return { tier: 'modal', step: 1000 / 15 };
  const dg = document.getElementById('dlg');
  if (dg && !dg.classList.contains('hidden')) return { tier: 'dialog', step: 1000 / 20 };
  if (perfBusy()) return { tier: 'full', step: 1000 / 60 };
  if (t - (PERF.lastInput || 0) > 2200) return { tier: 'idle', step: 1000 / 20 };
  return { tier: 'full', step: 1000 / 60 };
}
function frame(t) {
  t = (t == null) ? performance.now() : t;
  const pi = perfTier(t);
  if (PERF.tier !== pi.tier) { PERF.tier = pi.tier; PERF.acc = Math.min(PERF.acc, pi.step); }
  PERF.step = pi.step;
  /* 누적기 방식 — 90Hz(11.1ms)·120Hz(8.33ms) 처럼 주기가 다른 화면에서도 평균 목표 fps 로 고르게 상한한다 */
  if (!PERF.prevT) { PERF.prevT = t; PERF.acc = pi.step; }
  PERF.acc += t - PERF.prevT;
  PERF.prevT = t;
  if (PERF.acc < pi.step - 0.5) { requestAnimationFrame(frame); return; }
  PERF.acc = Math.min(PERF.acc - pi.step, pi.step);
  PERF.lastRun = t; PERF.count++;
  const dt = Math.min(0.05, (t - last) / 1000) || 0;
  last = t;
  if (FADE.dir === 1) {
    FADE.a += dt * 2.6;
    if (FADE.a >= 1) { FADE.a = 1; FADE.dir = -1; if (FADE.cb) { FADE.cb(); FADE.cb = null; } }
  } else if (FADE.dir === -1) {
    FADE.a -= dt * 2.6;
    if (FADE.a <= 0) { FADE.a = 0; FADE.dir = 0; }
  }
  ctx.clearRect(0, 0, CW, CH);
  const sc = SCENES[S.mode];
  /* 48_cutscenes — 컷신 중에는 씬 tick 을 멈추고(입력·시간 정지) 컷신만 진행시킨 뒤, 씬 위에 연출을 얹는다 */
  const cutting = (typeof cutActive === 'function' && cutActive());
  if (sc) { if (!sc.paused) { if (cutting) cutTick(dt); else sc.tick(dt); } sc.draw(dt); }
  if (cutting && typeof cutDraw === 'function') cutDraw(dt);
  /* 상단 목표 배지 — 씬(도시↔바다) 전환·목표 변경을 0.5초 간격으로 따라간다 */
  if (t - (FRAME.lastBadge || 0) > 500) {
    FRAME.lastBadge = t;
    if (typeof m9GoalBadge === 'function') { try { m9GoalBadge(); } catch (e) { } }
  }
  if (FADE.a > 0) { ctx.save(); ctx.globalAlpha = FADE.a; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, CW, CH); ctx.restore(); }
  requestAnimationFrame(frame);
}

const SCENES = {};

/* ---------------- 주인공 스프라이트 선택 -------------
   M9.hero('edward'·'evelyn')에 맞춰 남선장·여선장 16비트 시트를 고른다.
   정지 = c.<edward|evelyn>_<down|up|side> (보행 p0 와 동일 그림)
   보행 = c.<ew|ev>_<down|up|side>_p0~3_r                                        */
/* 문 인식 — 문이 있는 벽면 '바로 정면(아래)'의 좁은 사각 창 안에 섰을 때만.
   예전에는 사방 원형(d<104)이라 옆을 지나가기만 해도 문이 잡혔다(2026-12-18 지적).
   px,py = 플레이어 · dx,dy = 문 좌표 · halfW = 좌우 폭 · back/front = 문에서 아래로 허용 거리 */
function doorFrontHit(px, py, dx, dy, halfW, back, front) {
  const hw = (halfW == null ? 44 : halfW);
  const bk = (back == null ? 2 : back), fr = (front == null ? 62 : front);
  if (Math.abs(px - dx) > hw) return false;
  const rel = py - dy;
  return rel >= bk && rel <= fr;
}
/* 온디맨드 로딩 — 이미지 도착 여부 서명(늦게 오면 0→1 로 바뀐다). 베이크 재실행 판단에 쓴다. */
function imgSig(keys) {
  let sig = '';
  for (let i = 0; i < keys.length; i++) {
    const im = IMG[keys[i]];
    sig += (im && im.complete && im.naturalWidth) ? '1' : '0';
  }
  return sig;
}
function heroIsEvelyn() {
  try { return typeof M9 !== 'undefined' && !!M9 && M9.hero === 'evelyn'; } catch (e) { return false; }
}
function heroIdleKey(dir) { return 'c.' + (heroIsEvelyn() ? 'evelyn' : 'edward') + '_' + dir; }
function heroWalkKey(dir, fr) {
  const i = (((fr | 0) % 4) + 4) % 4;
  return 'c.' + (heroIsEvelyn() ? 'ev' : 'ew') + '_' + dir + '_p' + i + '_r';
}

/* =========================================================================
   2026-12-21 — 부트 경량화 · 새 항해 시작 "즉시" 반응
   · 예전에는 60여 개 defer 스크립트와 core 이미지 261장(4.3MB)이 전부 도착해야 bootTitle() → __BOOTED →
     타이틀에서 눌러 둔 「새 항해 시작」(__START_REQ)이 풀려서, 타이틀이 뜨자마자 누르거나 느린 회선에서
     몇 초~수십 초 멈춘 것처럼 보였다.
   · 이제 핵심 모듈(00·02·03·05·06·22·50·51)만 defer 로 먼저 받고(DOMContentLoaded 에서 부트 완료),
     나머지 모듈은 build.py 가 넣은 window.__REST_SRC 순서대로 타이틀 뒤에서 받는다(원래 defer 순서 그대로).
   · core 이미지도 타일·아이콘·소품·바다 타일만 남겨 첫 화면(플리머스 bg.pz1~3)을 최우선으로 받는다.
   ========================================================================= */
window.__SCRIPTS_READY_DONE = false;
window.__SCRIPTS_READY = null;
window.__CORE_ASSETS_READY = false;

/* 나머지 모듈을 원래 순서 그대로(동적 삽입 + async=false → 삽입 순서 실행) 받는다 */
function loadRestScripts() {
  if (window.__SCRIPTS_READY) return window.__SCRIPTS_READY;
  const list = Array.isArray(window.__REST_SRC) ? window.__REST_SRC.slice() : [];
  if (!list.length) { window.__SCRIPTS_READY_DONE = true; window.__SCRIPTS_READY = Promise.resolve(); return window.__SCRIPTS_READY; }
  window.__SCRIPTS_READY = new Promise((resolve) => {
    const failed = [];
    let left = list.length;
    const done = () => { if (--left <= 0) finish(); };
    const finish = () => {
      if (!failed.length) { window.__SCRIPTS_READY_DONE = true; resolve(); return; }
      /* 실패한 모듈은 순서대로 다시 시도 (순서 유지용) */
      let i = 0;
      const retry = () => {
        if (i >= failed.length) { window.__SCRIPTS_READY_DONE = true; resolve(); return; }
        const src = failed[i++];
        const sc = document.createElement('script');
        sc.async = false;
        sc.src = src + ((src.indexOf('?') < 0 ? '?' : '&') + 'r=2');
        sc.onload = retry; sc.onerror = retry;
        document.head.appendChild(sc);
      };
      retry();
    };
    for (const src of list) {
      const sc = document.createElement('script');
      sc.async = false;                 /* 삽입 순서 = 실행 순서 (원래 defer 목록 순서 보존) */
      sc.src = src;
      sc.onload = done;
      sc.onerror = () => { try { console.warn('[script] load failed: ' + src); } catch (e) { } failed.push(src); done(); };
      document.head.appendChild(sc);
    }
  });
  return window.__SCRIPTS_READY;
}

/* 모듈이 다 실린 뒤 실행 (이미 다 왔으면 즉시) */
window.__whenScriptsReady = function (cb) {
  if (window.__SCRIPTS_READY_DONE) { try { cb(); } catch (e) { } return; }
  const p = (window.__SCRIPTS_READY && typeof window.__SCRIPTS_READY.then === 'function') ? window.__SCRIPTS_READY : loadRestScripts();
  p.then(() => { try { cb(); } catch (e) { } });
};

/* 항해 준비 표시 (검은 화면 대신 보여 줄 안내) */
function voyageLoadUI(on, txt) {
  let el = document.getElementById('voyageLoad');
  if (!el && on) {
    try {
      el = document.createElement('div'); el.id = 'voyageLoad';
      el.innerHTML = '<i class="sp"></i><span class="tx"></span>';
      (document.getElementById('stage') || document.body).appendChild(el);
    } catch (e) { return; }
  }
  if (!el) return;
  if (txt) { const tx = el.querySelector('.tx'); if (tx) tx.textContent = txt; }
  el.classList.toggle('on', !!on);
  /* 1.1.29 (#43) — 두 로딩 배지가 겹쳐 오래 뜨지 않게: 항해 로딩 중에는 에셋 배지를 감춘다 */
  try { if (_assetEl) _assetEl.style.display = on ? 'none' : ''; } catch (e) { }
}

/* 씬 진입 전 — 남은 모듈과 첫 화면 이미지(keys)가 올 때까지 기다렸다가 cb().
   이미 다 왔으면 0ms 로 즉시 cb() 를 부른다(대기 없음). 120ms 넘게 기다리면 준비 안내를 띄운다. */
window.__whenVoyageReady = function (keys, cb) {
  const t0 = performance.now();
  const wire = keys || [];
  let done = false, iv = 0, shown = false, scrAt = 0;
  const finish = () => {
    if (done) return; done = true;
    if (iv) clearInterval(iv);
    if (shown) { try { voyageLoadUI(false); } catch (e) { } }
    try { cb(); } catch (e) { }
  };
  const imagesOk = () => {
    for (const k of wire) {
      if (typeof LAZY !== 'undefined' && LAZY[k]) {
        if (LAZY[k].st === 3) continue;               /* 실패한 에셋은 기다리지 않는다(에셋 로더 배지에서 재시도) */
        const im = IMG[k];
        if (!(im && im.complete && im.naturalWidth)) return false;
      }
    }
    return true;
  };
  for (const k of wire) { try { const im = IMG[k]; void im; } catch (e) { } }
  if (window.__SCRIPTS_READY_DONE && imagesOk()) return finish();
  iv = setInterval(() => {
    const now = performance.now();
    if (window.__SCRIPTS_READY_DONE) {
      if (!scrAt) scrAt = now;
      if (imagesOk()) return finish();
      if (now - scrAt > 45000) return finish();        /* 이미지가 멈춘 경우의 안전 상한 (Slow 3G 1.4MB 배경 대기 여유 포함) */
    }
    if (!shown && now - t0 > 120) { shown = true; try { voyageLoadUI(true, T('항해를 준비하는 중…', 'Preparing the voyage…')); } catch (e) { } }
  }, 36);
};

/* 부트 — DOMContentLoaded(핵심 모듈 실행 완료)에서 바로 타이틀을 띄우고, 나머지는 뒤에서 받는다 */
let __bootStarted = false;
function bootStart() {
  if (__bootStarted) return;
  __bootStarted = true;
  window.__BOOT_STARTED = true;
  try { if (typeof layout === 'function') layout(); } catch (e) { }
  try { bootTitle(); } catch (e) { }
  try { requestAnimationFrame(frame); } catch (e) { }
  /* 나머지 모듈 — 타이틀 뒤에서 순서대로 */
  const ps = loadRestScripts();
  ps.then(() => {
    try { if (typeof window.__bgmHooksApply === 'function') window.__bgmHooksApply(); } catch (e) { }
  });
  /* core 에셋(타일·아이콘·소품·바다 타일) 도착 → 타일 패턴 */
  const pa = loadAssets();
  if (pa && typeof pa.then === 'function') {
    pa.then(() => {
      try { buildPatterns(); } catch (e) { }
      window.__CORE_ASSETS_READY = true;
      try { prefetchFirstPortAssets(); } catch (e) { }
    }).catch((err) => { try { console.warn('[assets] ' + (err && err.message || err)); } catch (e) { } });
  }
}
window.__bootStart = bootStart;
/* 매니페스트·에셋 로드를 지금 바로 시작 (경량 셸은 manifest.js 네트워크 요청이 먼저 필요) */
try { loadAssets(); } catch (e) { }
if (document.readyState === 'complete') setTimeout(bootStart, 0);
else document.addEventListener('DOMContentLoaded', bootStart, { once: true });
