/* =========================================================================
   03 — 소리 · 타이틀 (항구·대양 BGM 루프 + 문/버튼/발소리 효과음 + 음소거)
   · BGM 은 <audio> (mp3 data URI) — iPhone 에서도 사용자 제스처 뒤 재생된다.
   · 효과음은 WebAudio 합성 (AudioContext 없는 화면에서는 조용히 넘어간다).
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

const AUD = {
  on: true, bgm: null, cur: '', ctx: null,
  vol: 0.42, sfxVol: 0.30, lastStep: 0
};
try { AUD.on = localStorage.getItem('cac.sound') !== 'off'; } catch (e) { }

/* ---- 햅틱(진동) — 2026-12-21 · 안드로이드 크롬/웹뷰 navigator.vibrate ----
   음소거 상태(AUD.on === false)를 존중하고, 지원하지 않는 기기·웹뷰에서도 예외가 나지 않게 감싼다.
   패턴: 해전 포격 16 / 명중 24 / 아군 피격·폭풍우 36 / 기함 특수기·나포·격침 [28,22,48] /
         일기토 검격 합 18 · 크리티컬·승리 [20,15,35] / 입항·대량 교역 확정 [12,18,12] */
const HAPTIC = {
  fire: 16, hit: 24, heavy: 36, skill: [28, 22, 48],
  clash: 18, crit: [20, 15, 35], dock: [12, 18, 12]
};
function haptic(pattern) {
  if (pattern == null) return;
  if (typeof pattern === 'string') pattern = HAPTIC[pattern] || 0;
  try {
    const muted = (typeof AUD !== 'undefined' && AUD) ? !AUD.on : false;
    if (!muted && typeof navigator !== 'undefined' && navigator && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch (e) { }
}

function setSound(on) {
  AUD.on = !!on;
  try { localStorage.setItem('cac.sound', AUD.on ? 'on' : 'off'); } catch (e) { }
  if (!AUD.on) { bgmStop(); }
  else if (typeof S !== 'undefined' && S.mode && S.mode !== 'title') bgmFor(S.mode);
  const b = document.getElementById('btnSound');
  if (b) { b.textContent = AUD.on ? '♪' : '♪̸'; b.classList.toggle('off', !AUD.on); b.setAttribute('aria-label', T('소리', 'Sound')); }
  try { toast(AUD.on ? T('소리 켬', 'Sound on') : T('음소거', 'Muted'), 1100); } catch (e) { }
}

/* 권역별 항구 BGM — 항구·도시의 region/도시 id 로 고른다 */
const M8_PORT_REGION = {
  london: 'england', plymouth: 'england', lisbon: 'iberia', seville: 'iberia', barcelona: 'iberia',
  venice: 'med', genoa: 'med', naples: 'med', marseille: 'med', dubrovnik: 'med',
  istanbul: 'ottoman', alexandria: 'ottoman',
  amsterdam: 'north', hamburg: 'north', lubeck: 'north', bergen: 'north',
  bristol: 'north', dover: 'north',
  madeira: 'island', canaries: 'island', azores: 'island', cape_verde: 'island'
};
function m8PortBGM(pid) {
  const r = M8_PORT_REGION[pid] || 'england';
  if (r === 'england') return 'bgm_port';
  return 'bgm_port_' + r;
}
function m8CityBGM(pid) {
  /* 이스탄불·알렉산드리아는 오스만 권역으로 소리·NPC를 맞춘다 (도시 데이터는 med) */
  const OVER = { istanbul: 'ottoman', alexandria: 'ottoman', kaffa: 'ottoman' };
  const r = OVER[pid] || ((typeof M8CITY_DATA !== 'undefined' && M8CITY_DATA[pid]) ? M8CITY_DATA[pid].region : 'med');
  return { med: 'bgm_port_med', ottoman: 'bgm_port_ottoman', iberia: 'bgm_port_iberia', northsea: 'bgm_port_north', nordic: 'bgm_port_north', africa: 'bgm_port_island',
           /* 2026-12-21 — 3부 동아시아·인도양 항구 전용 동양풍 BGM */
           india_sea: 'bgm_port_east', east_asia: 'bgm_port_east',
           /* 2026-12-20 — 4부: 북아메리카·카리브·남극 */
           north_america: 'bgm_port_north', caribbean: 'bgm_port_iberia', antarctica: 'bgm_port_north' }[r] || 'bgm_port_med';
}
function m8RoomBGMName(key) {
  /* m8c_{city}_{n} → 문 종류별 실내 BGM */
  if (typeof M8CITY_DATA === 'undefined' || typeof M8C === 'undefined') return null;
  const m = /^m8c_([a-z]+)_(\d+)$/.exec(key || '');
  if (!m || !M8CITY_DATA[m[1]]) return null;
  const dd = (M8CITY_DATA[m[1]].doors || []).find(x => String(x.n) === m[2]);
  if (!dd) return null;
  return { trade: 'bgm_trade', inn: 'bgm_tavern', ship: 'bgm_shipyard', guild: 'bgm_guild',
           temple: 'bgm_temple', throne: 'bgm_palace', bank: 'bgm_trade', wh: 'bgm_trade' }[dd.kind === 'landmark' ? dd.room : dd.kind] || null;
}
function bgmFor(mode) {
  /* 타이틀도 '대양을 향한 여정' — 시작 화면부터 bgm_ocean 이 흐른다 (2026-12-18) */
  if (mode === 'title') return bgmPlay('bgm_ocean');
  if (mode === 'battle') return bgmPlay('bgm_battle');
  if (mode === 'sea') return bgmPlay('bgm_ocean');
  if (/^ruin/.test(mode || '')) return bgmPlay('bgm_ruin');
  if (mode && mode.indexOf('m8c_') === 0) { const n = m8RoomBGMName(mode); if (n) return bgmPlay(n); }
  if (mode === 'bank') return bgmPlay('bgm_trade');   /* 1.1.8 — 런던 왕립 은행 실내 */
  if (mode === 'wh_london') return bgmPlay('bgm_trade');   /* 1.1.9 — 런던 템스 항만 창고 실내 */
  if (mode === 'm8city' && typeof M8C !== 'undefined' && M8C.id) return bgmPlay(m8CityBGM(M8C.id));
  if (mode === 'm8port' && typeof M8 !== 'undefined' && M8.id) return bgmPlay(m8PortBGM(M8.id));
  if (mode === 'room' && typeof S !== 'undefined' && S.lastPort) return bgmPlay(m8PortBGM(S.lastPort));
  bgmPlay('bgm_port');
}

function bgmPlay(name, force) {
  if (!AUD.on) return;
  if (AUD.cur === name && AUD.bgm && !AUD.bgm.paused && !force) return;
  try {
    if (!window.ASSETS_AUDIO || !ASSETS_AUDIO[name]) return;
    if (AUD.bgm) { try { AUD.bgm.pause(); } catch (e) { } }
    /* 온디맨드 모드: 이름별 Audio 캐시(URL) + 실패 시 1회 재시도 */
    AUD.cache = AUD.cache || {};
    let a = AUD.cache[name];
    if (!a) {
      a = new Audio();
      a.loop = true; a.preload = 'auto';
      a.addEventListener('error', () => {
        if (a._retried) return; a._retried = true;
        setTimeout(() => { try { const u = ASSETS_AUDIO[name]; a.src = u + (u.indexOf('?') < 0 ? '?' : '&') + 'r=' + Date.now(); a.load(); if (AUD.cur === name && AUD.on) a.play().catch(() => { }); } catch (e) { } }, 900);
      });
      a.src = ASSETS_AUDIO[name];
      AUD.cache[name] = a;
    }
    a.volume = AUD.vol;
    AUD.bgm = a; AUD.cur = name;
    const pr = a.play();
    if (pr && pr.catch) pr.catch(() => { });
  } catch (e) { }
}
function bgmStop() {
  if (AUD.bgm) { try { AUD.bgm.pause(); AUD.bgm.currentTime = 0; } catch (e) { } }
  AUD.bgm = null; AUD.cur = '';
}

/* ---- 효과음 (WebAudio 합성) ---- */
function audCtx() {
  if (AUD.ctx) return AUD.ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { AUD.ctx = new AC(); } catch (e) { return null; }
  return AUD.ctx;
}
function sfx(kind, gain) {
  if (!AUD.on) return;
  const c = audCtx(); if (!c) return;
  try {
    if (c.state === 'suspended' && c.resume) c.resume();
    const t = c.currentTime, g = c.createGain();
    g.connect(c.destination);
    const vol = (gain == null ? AUD.sfxVol : gain);
    if (kind === 'tap') {
      const o = c.createOscillator();
      o.type = 'triangle'; o.frequency.setValueAtTime(760, t);
      o.frequency.exponentialRampToValueAtTime(420, t + 0.045);
      g.gain.setValueAtTime(vol * 0.5, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.07);
      o.connect(g); o.start(t); o.stop(t + 0.08);
    } else if (kind === 'step') {
      const o = c.createOscillator();
      o.type = 'sine'; o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(70, t + 0.06);
      g.gain.setValueAtTime(vol * 0.28, t);
      g.gain.exponentialRampToValueAtTime(0.0006, t + 0.09);
      o.connect(g); o.start(t); o.stop(t + 0.1);
    } else if (kind === 'door') {
      /* 낮은 울림 + 문지방 마찰 */
      const o = c.createOscillator();
      o.type = 'sine'; o.frequency.setValueAtTime(190, t);
      o.frequency.exponentialRampToValueAtTime(95, t + 0.16);
      g.gain.setValueAtTime(vol * 0.9, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.34);
      o.connect(g); o.start(t); o.stop(t + 0.36);
      const o2 = c.createOscillator(), g2 = c.createGain();
      o2.type = 'sawtooth'; o2.frequency.setValueAtTime(340, t + 0.02);
      o2.frequency.exponentialRampToValueAtTime(180, t + 0.13);
      g2.gain.setValueAtTime(vol * 0.10, t + 0.02);
      g2.gain.exponentialRampToValueAtTime(0.0006, t + 0.16);
      o2.connect(g2); g2.connect(c.destination); o2.start(t + 0.02); o2.stop(t + 0.18);
    } else if (kind === 'coin') {
      const o = c.createOscillator();
      o.type = 'square'; o.frequency.setValueAtTime(1180, t);
      o.frequency.setValueAtTime(1560, t + 0.05);
      g.gain.setValueAtTime(vol * 0.35, t);
      g.gain.exponentialRampToValueAtTime(0.0006, t + 0.16);
      o.connect(g); o.start(t); o.stop(t + 0.17);
    } else if (kind === 'pray') {
      /* 기도 — 신성한 종소리 아르페지오(C5-E5-G5-C6-E6) + 따뜻한 화음 패드 */
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        const o = c.createOscillator(), g2 = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f, t + i * 0.09);
        g2.gain.setValueAtTime(0.0001, t + i * 0.09);
        g2.gain.linearRampToValueAtTime(vol * 0.42, t + i * 0.09 + 0.04);
        g2.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.09 + 1.35);
        o.connect(g2); g2.connect(c.destination); o.start(t + i * 0.09); o.stop(t + i * 0.09 + 1.45);
      });
      [261.63, 392.0].forEach(f => {
        const o = c.createOscillator(), g2 = c.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(f, t);
        g2.gain.setValueAtTime(0.0001, t);
        g2.gain.linearRampToValueAtTime(vol * 0.22, t + 0.18);
        g2.gain.exponentialRampToValueAtTime(0.0008, t + 1.55);
        o.connect(g2); g2.connect(c.destination); o.start(t); o.stop(t + 1.6);
      });
    } else if (kind === 'audience') {
      /* 알현 — 궁정 나팔 팡파르(G4-C5-E5-G5) + 낮은 북 */
      [[392, 0.0, 0.13], [523.25, 0.17, 0.13], [659.25, 0.34, 0.13], [783.99, 0.51, 0.66]].forEach(([f, d, len]) => {
        [['triangle', 0.36], ['sawtooth', 0.11]].forEach(([type, k]) => {
          const o = c.createOscillator(), g2 = c.createGain();
          o.type = type; o.frequency.setValueAtTime(f, t + d);
          g2.gain.setValueAtTime(0.0001, t + d);
          g2.gain.linearRampToValueAtTime(vol * k, t + d + 0.02);
          g2.gain.exponentialRampToValueAtTime(0.0008, t + d + len);
          o.connect(g2); g2.connect(c.destination); o.start(t + d); o.stop(t + d + len + 0.06);
        });
      });
      const o = c.createOscillator(), g2 = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(98, t);
      o.frequency.exponentialRampToValueAtTime(55, t + 0.22);
      g2.gain.setValueAtTime(vol * 0.7, t); g2.gain.exponentialRampToValueAtTime(0.0008, t + 0.28);
      o.connect(g2); g2.connect(c.destination); o.start(t); o.stop(t + 0.3);
    } else if (kind === 'night') {
      /* 여관의 밤 — 잔잔한 자장가 (느린 하행 4음) */
      [[659.25, 0.0], [523.25, 0.34], [440.0, 0.68], [329.63, 1.02]].forEach(([f, d]) => {
        const o = c.createOscillator(), g2 = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f, t + d);
        g2.gain.setValueAtTime(0.0001, t + d);
        g2.gain.linearRampToValueAtTime(vol * 0.34, t + d + 0.06);
        g2.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.95);
        o.connect(g2); g2.connect(c.destination); o.start(t + d); o.stop(t + d + 1.0);
      });
    } else if (kind === 'dawn') {
      /* 아침 — 밝게 올라가는 종소리 + 작은 새소리 */
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568.0].forEach((f, i) => {
        const o = c.createOscillator(), g2 = c.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(f, t + i * 0.08);
        g2.gain.setValueAtTime(0.0001, t + i * 0.08);
        g2.gain.linearRampToValueAtTime(vol * 0.30, t + i * 0.08 + 0.03);
        g2.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.08 + 0.9);
        o.connect(g2); g2.connect(c.destination); o.start(t + i * 0.08); o.stop(t + i * 0.08 + 1.0);
      });
      [[0.95, 2300, 2900], [1.15, 2600, 3200], [1.35, 2200, 2800]].forEach(([d, f0, f1]) => {
        const o = c.createOscillator(), g2 = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f0, t + d);
        o.frequency.exponentialRampToValueAtTime(f1, t + d + 0.09);
        g2.gain.setValueAtTime(0.0001, t + d); g2.gain.linearRampToValueAtTime(vol * 0.12, t + d + 0.02);
        g2.gain.exponentialRampToValueAtTime(0.0006, t + d + 0.12);
        o.connect(g2); g2.connect(c.destination); o.start(t + d); o.stop(t + d + 0.14);
      });
    }
  } catch (e) { }
}

/* 발소리 — 걷는 동안 일정 간격 (프레임마다 울리지 않게) */
function stepSfx() {
  const now = performance.now();
  if (now - AUD.lastStep < 300) return;
  AUD.lastStep = now;
  sfx('step', 0.16);
}

/* ---- 타이틀 배경 · 소리 토글 ---- */
/* 타이틀 원화를 캔버스에 그린다 — 강제 다크(삼성 인터넷·Chrome Auto Dark)가 CSS 배경 이미지를
   어둡게 누르는 것을 막기 위해서다(게임 캔버스는 반전 대상이 아니다). 실패하면 CSS 폴백 유지. */
const DARKSCHEME = (() => { try { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) { return false; } })();
function titleArtDraw(c2, im) {
  const r = c2.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = Math.max(1, Math.round(r.width * dpr)), H = Math.max(1, Math.round(r.height * dpr));
  if (c2.width !== W || c2.height !== H) { c2.width = W; c2.height = H; }
  const g = c2.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);
  const s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
  const dw = im.naturalWidth * s, dh = im.naturalHeight * s;
  g.save();
  if ('filter' in g) g.filter = 'brightness(' + (DARKSCHEME ? 1.34 : 1.24) + ') saturate(1.04)';
  g.drawImage(im, Math.round((W - dw) / 2), Math.round((H - dh) / 2), Math.round(dw), Math.round(dh));
  g.restore();
  const tt = document.getElementById('title');
  if (tt) { tt.classList.add('hasart'); tt.classList.toggle('darkscheme', DARKSCHEME); }
}
function initTitleArt() {
  const c2 = document.getElementById('titleArt');
  const src = (window.ASSETS_TITLE && ASSETS_TITLE.title) || '';
  if (c2 && src) {
    /* 2026-12-18 — #title 안의 선행 로더가 이미 같은 주소로 이미지를 받아 그리고 있으면 그 이미지를 재사용한다 */
    const E = window.__TITLE_EARLY;
    const reuse = !!(E && E.img && E.src === src);
    if (E && E.onResize) { try { window.removeEventListener('resize', E.onResize); } catch (e) { } E.onResize = null; }
    const im = reuse ? E.img : new Image();
    im.onload = () => { try { titleArtDraw(c2, im); } catch (e) { } };
    if (im.complete && im.naturalWidth) { try { titleArtDraw(c2, im); } catch (e) { } }
    else if (!reuse) im.src = src;
    window.addEventListener('resize', () => { try { if (im.complete && im.naturalWidth) titleArtDraw(c2, im); } catch (e) { } });
  }
  if (window.ASSETS_TITLE && ASSETS_TITLE.title) {
    document.documentElement.style.setProperty('--title-bg', 'url("' + ASSETS_TITLE.title + '")');
  }
  const sb = document.getElementById('btnSound');
  if (sb) {
    sb.textContent = AUD.on ? '♪' : '♪̸';
    sb.classList.toggle('off', !AUD.on);
    sb.onclick = e => { e.stopPropagation(); setSound(!AUD.on); if (AUD.on) bgmPlay('bgm_ocean', true); };
  }
  document.querySelectorAll('[data-lang]').forEach(b => {
    b.onclick = e => { e.stopPropagation(); setLang(b.getAttribute('data-lang')); sfx('tap', .2); };
  });
}
function refreshTitleLang() {
  const sb = document.getElementById('btnSound');
  if (sb) sb.setAttribute('aria-label', T('소리', 'Sound'));
}
initTitleArt();

/* 2026-12-18 — 타이틀 BGM. 브라우저 자동재생 정책 때문에 소리가 막히면,
   타이틀 화면 아무 곳이나 처음 터치/클릭/키를 누르는 순간 bgm_ocean 을 켠다. */
(function titleBGM() {
  if (typeof AUD === 'undefined') return;
  const kick = () => { if (!AUD.on) return; try { bgmPlay('bgm_ocean'); } catch (e) { } };
  const titleUp = () => { const t = document.getElementById('title'); return !!(t && !t.classList.contains('hidden')); };
  const arm = () => {
    const once = () => {
      document.removeEventListener('pointerdown', once, true);
      document.removeEventListener('touchstart', once, true);
      document.removeEventListener('keydown', once, true);
      if (titleUp()) kick();
    };
    document.addEventListener('pointerdown', once, true);
    document.addEventListener('touchstart', once, true);
    document.addEventListener('keydown', once, true);
  };
  setTimeout(() => { if (titleUp()) { kick(); arm(); } }, 500);
})();

/* 화면별 BGM — 씬 진입 훅
   2026-12-21 — 나머지 모듈이 타이틀 뒤에서 동적으로 실리므로(00_core.js), 모듈이 다 실린 뒤에 다시 걸 수 있게
   window.__bgmHooksApply 로 노출한다 (이미 건 씬은 _audHooked 로 건너뛰어 여러 번 불러도 안전). */
window.__bgmHooksApply = function () {
  const hook = (id, name) => {
    const sc = (typeof SCENES !== 'undefined') ? SCENES[id] : null;
    if (!sc || sc._audHooked) return;
    const old = sc.enter;
    sc.enter = function (opts) { const r = old.call(this, opts); if (AUD.on) bgmPlay(name); return r; };
    sc._audHooked = 1;
  };
  hook('port', 'bgm_port');
  hook('sea', 'bgm_ocean');
  hook('battle', 'bgm_battle');
};
(function audioHooks() {
  /* SCENES 는 다른 모듈에서 뒤늦게 채워지므로 다음 틱에 건다 */
  setTimeout(() => {
    try { window.__bgmHooksApply(); } catch (e) { }
    document.querySelectorAll('#acts .med, #extras .chip').forEach(el => {
      el.addEventListener('pointerdown', () => sfx('tap', .22), { passive: true });
    });
    const acts = document.getElementById('acts');
    if (acts) acts.addEventListener('pointerdown', () => sfx('tap', .22), { passive: true });
  }, 60);
})();
