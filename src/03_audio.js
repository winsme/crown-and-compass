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

function setSound(on) {
  AUD.on = !!on;
  try { localStorage.setItem('cac.sound', AUD.on ? 'on' : 'off'); } catch (e) { }
  if (!AUD.on) { bgmStop(); }
  else if (typeof S !== 'undefined' && S.mode && S.mode !== 'title') bgmFor(S.mode);
  const b = document.getElementById('btnSound');
  if (b) { b.textContent = AUD.on ? '♪' : '♪̸'; b.classList.toggle('off', !AUD.on); b.setAttribute('aria-label', T('소리', 'Sound')); }
  try { toast(AUD.on ? T('소리 켬', 'Sound on') : T('음소거', 'Muted'), 1100); } catch (e) { }
}

function bgmFor(mode) {
  if (mode === 'sea' || mode === 'battle') bgmPlay('bgm_ocean');
  else bgmPlay('bgm_port');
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
function initTitleArt() {
  if (window.ASSETS_TITLE && ASSETS_TITLE.title) {
    document.documentElement.style.setProperty('--title-bg', 'url("' + ASSETS_TITLE.title + '")');
  }
  const sb = document.getElementById('btnSound');
  if (sb) {
    sb.textContent = AUD.on ? '♪' : '♪̸';
    sb.classList.toggle('off', !AUD.on);
    sb.onclick = e => { e.stopPropagation(); setSound(!AUD.on); if (AUD.on) bgmPlay('bgm_port', true); };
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

/* 화면별 BGM — 씬 진입 훅 */
(function audioHooks() {
  const hook = (id, name) => {
    const sc = SCENES[id];
    if (!sc || sc._audHooked) return;
    const old = sc.enter;
    sc.enter = function (opts) { const r = old.call(this, opts); if (AUD.on) bgmPlay(name); return r; };
    sc._audHooked = 1;
  };
  /* SCENES 는 다른 모듈에서 뒤늦게 채워지므로 다음 틱에 건다 */
  setTimeout(() => {
    hook('port', 'bgm_port');
    hook('sea', 'bgm_ocean');
    hook('battle', 'bgm_ocean');
    document.querySelectorAll('#acts .med, #extras .chip').forEach(el => {
      el.addEventListener('pointerdown', () => sfx('tap', .22), { passive: true });
    });
    const acts = document.getElementById('acts');
    if (acts) acts.addEventListener('pointerdown', () => sfx('tap', .22), { passive: true });
  }, 60);
})();
