/* =========================================================================
   48 — 컷신 연출 3종 (2026-12-18)
     ① pray     : 성전·여관 기도 — 무릎 꿇고 두 손 모은 포즈 + 빛줄기·빛 입자·차임
     ② innRest  : 여관 하룻밤 — 저녁→깊은 밤(달·별) → 따뜻한 아침 햇살, 날짜 +1 · 07:00
     ③ audience : 알현 — 한쪽 무릎 꿇고 가슴에 손 + 금빛 왕실 인장·번쩍임·나팔
   · 00_core frame() 이 cutActive() 이면 씬 tick 대신 cutTick(dt) 를 부르고 cutDraw() 를 얹는다.
   · roomDraw() 는 cutHeroHidden(k) 일 때 서 있는 주인공을 건너뛴다(무릎 포즈가 그 자리에 그려짐).
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

const CUT_INN = { nightEnd: 0.95, dawnStart: 2.05, dawnEnd: 3.35, dur: 4.5 };
const CUT = {
  on: false, kind: '', t: 0, dur: 0, roomKey: '', pose: '', flip: false, hideHero: false,
  banner: null, onDone: null, apply: null, applied: false, guard: false, sfxName: '', title: ''
};
const CUT_IMG = {};
function cutImg(name) {
  let im = CUT_IMG[name];
  if (!im) {
    const src = (window.CUT_SPR || {})[name];
    if (!src) return null;
    im = new Image(); im.decoding = 'async'; im.src = src; CUT_IMG[name] = im;
  }
  return im;
}
function cutHeroSprites() {   /* 미리 로드 — 컷신 첫 프레임에 바로 그린다 */
  for (const k of ['pray_edward', 'pray_evelyn', 'audience_edward', 'audience_evelyn']) cutImg(k);
}
cutHeroSprites();

function cutActive() { return CUT.on; }
function cutHeroHidden(k) { return CUT.on && CUT.hideHero && CUT.roomKey === k; }

function cutStart(kind, roomKey, cfg) {
  cfg = cfg || {};
  if (CUT.on) { try { cutFinish(); } catch (e) { } }
  CUT.on = true; CUT.kind = kind; CUT.t = 0; CUT.dur = cfg.dur || 2.2;
  CUT.roomKey = roomKey || ''; CUT.pose = cfg.pose || ''; CUT.flip = !!cfg.flip;
  CUT.hideHero = !!cfg.hideHero; CUT.banner = cfg.banner || null;
  CUT.onDone = cfg.onDone || null; CUT.apply = cfg.apply || null; CUT.applied = false;
  CUT.sfxName = cfg.sfxName || ''; CUT.title = cfg.title || '';
  CUT.guard = false;
  try { if (typeof padReleaseAll === 'function') padReleaseAll(); IN.up = IN.down = IN.left = IN.right = 0; } catch (e) { }
  /* 컷신 중에는 방 힌트·토스트 띠를 잠깐 숨겨 배너와 겹치지 않게 */
  try {
    const tt = document.getElementById('toast');
    if (tt) { clearTimeout(tt._t); tt.classList.remove('show'); tt.style.visibility = 'hidden'; }
  } catch (e) { }
  if (cfg.at && ROOMST[roomKey]) {
    const p = ROOMST[roomKey];
    p.x = cfg.at[0]; p.y = cfg.at[1]; p.mv = false; p.dir = 'up'; p.ph = 0;
  }
  if (CUT.sfxName && typeof sfx === 'function') { try { sfx(CUT.sfxName, 0.36); } catch (e) { } }
}

/* ── 시작 API ───────────────────────────────────────────────────────────── */
function cutPray(roomKey, opts) {
  opts = opts || {};
  cutStart('pray', roomKey, {
    dur: 2.2, pose: 'pray', at: opts.at, flip: !!opts.flip, hideHero: true,
    banner: { emoji: '🙏', ko: opts.bannerKo || '항해의 무사를 빌며 기도를 올렸습니다', en: opts.bannerEn || 'Prayed for the sailors’ safe voyage' },
    sfxName: 'pray', onDone: opts.onDone
  });
}
function cutAudience(roomKey, opts) {
  opts = opts || {};
  const kk = opts.titleKo || T('왕궁', 'the palace');
  const ee = opts.titleEn || 'the palace';
  cutStart('audience', roomKey, {
    dur: 2.2, pose: 'audience', at: opts.at, flip: !!opts.flip, hideHero: true,
    banner: { emoji: '👑', ko: kk + T(' 알현을 올립니다', ' — attending audience'), en: 'Attending audience at ' + ee },
    sfxName: 'audience', onDone: opts.onDone
  });
}
function cutInnRest(opts) {
  opts = opts || {};
  cutStart('inn', '', { dur: CUT_INN.dur, hideHero: false, sfxName: 'night', apply: opts.apply || null, onDone: opts.onDone || null });
}

/* ── 진행·스킵 ──────────────────────────────────────────────────────────── */
function cutFinish() {
  if (!CUT.on) return;
  const kind = CUT.kind, done = CUT.onDone, apply = CUT.apply;
  if (kind === 'inn' && apply && !CUT.applied) { CUT.applied = true; try { apply(); } catch (e) { } }
  CUT.on = false; CUT.kind = ''; CUT.onDone = null; CUT.apply = null; CUT.banner = null; CUT.hideHero = false;
  try { IN.up = IN.down = IN.left = IN.right = 0; } catch (e) { }
  try { const tt = document.getElementById('toast'); if (tt) tt.style.visibility = ''; } catch (e) { }
  if (done) { try { done(); } catch (e) { } }
}
function cutSkipInput() {
  if (!CUT.on) return;
  if (CUT.kind === 'inn' && CUT.t < CUT_INN.dawnStart) { CUT.t = CUT_INN.dawnStart + 0.02; return; }
  cutFinish();
}
function cutTick(dt) {
  if (!CUT.on) return;
  CUT.t += dt;
  if (CUT.kind === 'inn') {
    if (!CUT.applied && CUT.t >= CUT_INN.dawnStart) {
      CUT.applied = true;
      if (CUT.apply) { try { CUT.apply(); } catch (e) { } }
      if (typeof sfx === 'function') { try { sfx('dawn', 0.34); } catch (e) { } }
    }
    if (CUT.t >= CUT.dur) cutFinish();
  } else if (CUT.t >= CUT.dur) cutFinish();
}
/* 탭·키로 건너뛰기 (캡처 단계 — 씬·버튼보다 먼저 받는다) */
window.addEventListener('pointerdown', e => {
  if (!CUT.on) { CUT.guard = false; return; }
  CUT.guard = true;
  try { stopEvent(e); } catch (err) { }
  cutSkipInput();
}, true);
window.addEventListener('click', e => {
  if (CUT.guard) { CUT.guard = false; try { stopEvent(e); } catch (err) { } }
}, true);
window.addEventListener('keydown', e => {
  if (!CUT.on) return;
  if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
    try { stopEvent(e); } catch (err) { }
    cutSkipInput();
  }
}, true);
function stopEvent(e) { if (e.cancelable) e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); }

/* ── 그리기 ─────────────────────────────────────────────────────────────── */
function cutDraw() {
  if (!CUT.on) return;
  if (CUT.kind === 'inn') cutDrawInn(CUT.t, CUT.dur);
  else cutDrawDevotion(CUT.t, CUT.dur);
}

function cutDrawDevotion(t, D) {
  const key = CUT.roomKey, R = ROOMS[key], p = ROOMST[key];
  if (!R || !p) return;
  const hx = rmX(R, p.x), hy = rmY(R, p.y);
  const fin = clamp(t / 0.30, 0, 1), fout = clamp((D - t) / 0.45, 0, 1);
  const env = Math.min(fin, fout);
  const aud = CUT.kind === 'audience';
  const gold = aud ? '255,214,120' : '255,228,160';
  const pulse = 0.86 + 0.14 * Math.sin(t * 5.2);
  const TOP = 215, botY = hy + 26;

  /* 1) 위에서 내려오는 빛줄기 — 부채꼴 광선 5줄 (알현은 더 은은하게) */
  const rayA = aud ? 0.55 : 1;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = -2; i <= 2; i++) {
    const w1 = 14, w2 = 34 + Math.abs(i) * 4, ox = i * 62;
    const g = ctx.createLinearGradient(0, TOP - 10, 0, botY);
    g.addColorStop(0, 'rgba(' + gold + ',' + (0.32 * env * pulse * rayA).toFixed(3) + ')');
    g.addColorStop(0.55, 'rgba(' + gold + ',' + (0.15 * env * pulse * rayA).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(' + gold + ',0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(hx + ox * 0.25 - w1 / 2, TOP - 10);
    ctx.lineTo(hx + ox * 0.25 + w1 / 2, TOP - 10);
    ctx.lineTo(hx + ox * 1.35 + w2, botY);
    ctx.lineTo(hx + ox * 1.35 - w2, botY);
    ctx.closePath(); ctx.fill();
  }
  /* 2) 위쪽 제단·옥좌 자리에서 쏟아지는 빛무리 */
  const rg = ctx.createRadialGradient(hx, TOP + 20, 10, hx, TOP + 50, 420);
  rg.addColorStop(0, 'rgba(' + gold + ',' + (0.22 * env * pulse * rayA).toFixed(3) + ')');
  rg.addColorStop(0.5, 'rgba(' + gold + ',' + (0.07 * env * pulse * rayA).toFixed(3) + ')');
  rg.addColorStop(1, 'rgba(' + gold + ',0)');
  ctx.fillStyle = rg; ctx.fillRect(0, TOP, CW, Math.max(0, botY - TOP + 70));
  /* 3) 주인공 주변 후광 */
  const hg = ctx.createRadialGradient(hx, hy - 42, 6, hx, hy - 42, 126);
  hg.addColorStop(0, 'rgba(255,236,178,' + (0.30 * env * pulse).toFixed(3) + ')');
  hg.addColorStop(0.55, 'rgba(255,220,140,' + (0.10 * env).toFixed(3) + ')');
  hg.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = hg; ctx.fillRect(hx - 140, hy - 190, 280, 260);

  if (aud) {
    /* ── 알현 — 국왕·여왕·총독을 가리지 않도록 단상 바닥·주변에 은은한 황금빛 아우라 + 작은 반짝임 몇 점 ── */
    const ruler = (R.npcs || [])[0];
    const rx = ruler ? rmX(R, ruler.x) : hx;
    const ry = ruler ? rmY(R, ruler.y) : hy - 100;       /* 국왕·총독 발치(단상 바닥) */
    const ag = ctx.createRadialGradient(rx, ry + 4, 6, rx, ry + 4, 140);
    ag.addColorStop(0, 'rgba(255,214,120,' + (0.24 * env * pulse).toFixed(3) + ')');
    ag.addColorStop(0.55, 'rgba(255,200,100,' + (0.09 * env * pulse).toFixed(3) + ')');
    ag.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.ellipse(rx, ry + 4, 140, 62, 0, 0, TAU); ctx.fill();
    /* 단상 앞에 퍼지는 옅은 금빛 고리 하나 */
    const q = (t % 1.5) / 1.5;
    ctx.strokeStyle = 'rgba(255,226,150,' + ((1 - q) * 0.30 * env).toFixed(3) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(rx, ry + 8, 40 + q * 64, 14 + q * 26, 0, 0, TAU); ctx.stroke();
    /* 작은 금빛 반짝임 몇 점 — 국왕·총독 주변으로 은은히 트윙클 */
    const spots = [[-54, -30], [48, -22], [-30, 26], [62, 20], [-74, 8], [14, 50], [-8, -56], [78, -50]];
    for (let i = 0; i < spots.length; i++) {
      const tw = Math.abs(Math.sin(t * 2.1 + i * 1.7));
      const al = (0.22 + 0.6 * tw) * env;
      const sx = rx + spots[i][0] + Math.sin(t * 0.8 + i) * 4;
      const sy = ry + spots[i][1] + Math.cos(t * 0.9 + i * 2) * 2;
      const sz = 2.0 + (i % 3) * 0.8;
      ctx.fillStyle = 'rgba(255,238,190,' + al.toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(sx, sy, sz, 0, TAU); ctx.fill();
      if (i % 2 === 0) {
        ctx.fillRect(sx - sz * 3.2, sy - 0.6, sz * 6.4, 1.2);
        ctx.fillRect(sx - 0.6, sy - sz * 3.2, 1.2, sz * 6.4);
      }
    }
  } else {
    /* ── 기도 — 주인공 둘레로 퍼지는 신성한 고리 ── */
    const hp = (t % 1.15) / 1.15;
    for (let k = 0; k < 2; k++) {
      const q = (hp + k * 0.5) % 1;
      ctx.strokeStyle = 'rgba(255,232,170,' + ((1 - q) * 0.55 * env).toFixed(3) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(hx, hy - 4, 22 + q * 66, 7 + q * 22, 0, 0, TAU); ctx.stroke();
    }
  }

  /* 4) 천천히 피어오르는 빛 입자 */
  for (let i = 0; i < 28; i++) {
    const seed = ((i * 97 + 13) % 100) / 100;
    const ang = i * 2.399963;
    const rad = 16 + seed * 98;
    const life = ((t * (0.45 + seed * 0.5) + seed * 3.7) % 1);
    const py = hy - 4 - life * 124 + Math.sin(i + t * 2) * 3;
    const px2 = hx + Math.cos(ang + t * 0.7) * rad * (0.55 + 0.45 * (1 - life * 0.4));
    const al = Math.sin(life * Math.PI) * 0.9 * env;
    const sz = 1.5 + seed * 2.2;
    ctx.fillStyle = 'rgba(255,240,186,' + al.toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(px2, py, sz, 0, TAU); ctx.fill();
    if (i % 5 === 0) {
      ctx.fillRect(px2 - sz * 3, py - 0.7, sz * 6, 1.4);
      ctx.fillRect(px2 - 0.7, py - sz * 3, 1.4, sz * 6);
    }
  }
  ctx.restore();

  /* 5) 무릎 꿇은 주인공 도트 — 서 있는 주인공과 같은 발끝·크기 */
  const im = cutImg(CUT.pose + '_' + (heroIsEvelyn() ? 'evelyn' : 'edward'));
  const pad = (typeof ROOMCFG !== 'undefined' && ROOMCFG.psc) ? ROOMCFG.psc : 1.96;
  const w = 36 * pad, h = 54 * pad;
  if (im && im.complete && im.naturalWidth) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.34)';
    ctx.beginPath(); ctx.ellipse(hx, hy - 1, w * .30, 5, 0, 0, TAU); ctx.fill();
    const x = hx - w / 2, y = hy - h;
    if (CUT.flip) { ctx.translate(hx, 0); ctx.scale(-1, 1); ctx.translate(-hx, 0); }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(im, Math.round(x), Math.round(y), w, h);
    ctx.restore();
  }

  /* 6) 배너 */
  const ba = Math.min(clamp((t - 0.10) / 0.28, 0, 1), clamp((D - t) / 0.38, 0, 1));
  if (ba > 0.001 && CUT.banner) cutBanner(ba, { emoji: CUT.banner.emoji, lines: [T(CUT.banner.ko, CUT.banner.en)] }, 0);
}

function cutDrawInn(t, D) {
  /* 담백한 밤 → 아침 전환 — 화려한 달 후광·방사형 햇살 없이 차분하게 */
  const nIn = clamp(t / CUT_INN.nightEnd, 0, 1);
  let night = nIn < 1 ? (1 - Math.cos(nIn * Math.PI)) / 2 : 1;     /* 부드럽게 가라앉음 */
  if (t > CUT_INN.dawnStart) {
    const k = clamp((t - CUT_INN.dawnStart) / (CUT_INN.dawnEnd - CUT_INN.dawnStart), 0, 1);
    night = night * (1 - k * k * (3 - 2 * k));                     /* 천천히 걷힘 */
  }
  const dawn = clamp((t - CUT_INN.dawnStart) / (CUT_INN.dawnEnd - CUT_INN.dawnStart), 0, 1) * clamp((D - t) / 0.65, 0, 1);
  /* 1) 아늑한 밤색 — 짙은 남색이 화면을 차분히 덮는다 */
  if (night > 0.003) {
    const g = ctx.createLinearGradient(0, 0, 0, CH);
    g.addColorStop(0, 'rgba(10,14,34,' + (0.86 * night).toFixed(3) + ')');
    g.addColorStop(0.55, 'rgba(10,14,32,' + (0.82 * night).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(6,9,22,' + (0.88 * night).toFixed(3) + ')');
    ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
    /* 별 — 작고 잔잔하게 몇 점만 */
    for (let i = 0; i < 14; i++) {
      const sx = ((i * 211.7 + 63) % 700) + 10, sy = 236 + ((i * 127.3 + 41) % 420);
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.9 + (i % 4) * 0.2) + i * 1.3));
      ctx.fillStyle = 'rgba(255,246,214,' + (0.42 * tw * night).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(sx, sy, 1.2 + (i % 3) * 0.4, 0, TAU); ctx.fill();
    }
    /* 작은 초승달 — 후광 없이 은은한 달빛만 */
    const mx = 566, my = 376;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const mg = ctx.createRadialGradient(mx, my, 2, mx, my, 52);
    mg.addColorStop(0, 'rgba(255,238,180,' + (0.14 * night).toFixed(3) + ')');
    mg.addColorStop(1, 'rgba(255,238,180,0)');
    ctx.fillStyle = mg; ctx.fillRect(mx - 56, my - 56, 112, 112);
    ctx.restore();
    ctx.fillStyle = 'rgba(255,242,200,' + (0.88 * night).toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(mx, my, 15, 1.01, 5.27, false);
    ctx.arc(mx + 7.5, my, 13, 4.75, 1.53, true);
    ctx.closePath(); ctx.fill();
  }
  /* 2) 아침 — 밤이 걷히며 따뜻한 아침 색감이 은은하게 번진다 (강한 햇살 줄기·섬광 없음) */
  if (dawn > 0.003) {
    const dg = ctx.createLinearGradient(0, 215, 0, 980);
    dg.addColorStop(0, 'rgba(255,228,158,' + (0.20 * dawn).toFixed(3) + ')');
    dg.addColorStop(0.42, 'rgba(255,214,136,' + (0.09 * dawn).toFixed(3) + ')');
    dg.addColorStop(1, 'rgba(255,204,120,0)');
    ctx.fillStyle = dg; ctx.fillRect(0, 0, CW, CH);
    const sg = ctx.createRadialGradient(360, 240, 10, 360, 240, 340);
    sg.addColorStop(0, 'rgba(255,240,196,' + (0.13 * dawn).toFixed(3) + ')');
    sg.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 215, CW, 520);
  }
  /* 3) 배너 — 밤: 🌙 … / 아침: ☀️ … */
  const b1a = Math.min(clamp((t - 0.12) / 0.3, 0, 1), clamp((CUT_INN.dawnStart - t) / 0.3, 0, 1));
  const b2a = Math.min(clamp((t - CUT_INN.dawnStart - 0.12) / 0.3, 0, 1), clamp((D - t) / 0.4, 0, 1));
  if (b1a > 0.001) cutBanner(b1a, { emoji: '🌙', lines: [T('여관에서 하룻밤 쉬는 중…', 'Resting for the night at the inn…')] }, 0);
  if (b2a > 0.001) {
    const dstr = dateStr();
    cutBanner(b2a, { emoji: '☀️', lines: [dstr + T(' 아침 07:00', ' 07:00'), T('새로운 날이 밝았습니다', 'A new day has dawned')] }, 1);
  }
}

/* 배너 — 어두운 패널 + 금빛 테두리 + Hahmlet 27px (줄머리 이모지 포함) */
function cutBanner(alpha, b, opt) {
  if (!b || alpha <= 0.001) return;
  const lines = b.lines || [''];
  const emoji = b.emoji || '';
  const fs = 27, lh = 36;
  const mainFont = '800 ' + fs + 'px "Hahmlet","Noto Serif KR",serif';
  const emojiFont = '25px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = emojiFont;
  const ew = emoji ? ctx.measureText(emoji).width + 6 : 0;
  ctx.font = mainFont;
  const ws = lines.map(s => ctx.measureText(s).width);
  const firstW = ws[0] + ew;
  const contentW = Math.max(firstW, ...ws);
  const w = Math.min(CW - 30, Math.max(430, contentW + 92));
  const h = lines.length * lh + 24;
  const x = (CW - w) / 2, y = lines.length > 1 ? 240 : 256;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(10,15,28,.90)'); g.addColorStop(1, 'rgba(6,10,20,.88)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(214,176,102,.95)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(214,176,102,.32)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 7); ctx.stroke();
  ctx.fillStyle = '#d9b45f';
  for (const dx of [x + 19, x + w - 19]) {
    ctx.beginPath(); ctx.moveTo(dx, y + h / 2 - 7); ctx.lineTo(dx + 6, y + h / 2); ctx.lineTo(dx, y + h / 2 + 7); ctx.lineTo(dx - 6, y + h / 2); ctx.closePath(); ctx.fill();
  }
  const cy0 = y + 12 + lh / 2;
  for (let i = 0; i < lines.length; i++) {
    const cy = cy0 + i * lh;
    if (i === 0 && emoji) {
      const left = CW / 2 - firstW / 2;
      ctx.save();
      ctx.shadowColor = 'transparent';
      ctx.font = emojiFont;
      ctx.fillText(emoji, left + ew / 2 - 2, cy + 1);
      ctx.restore();
      ctx.font = mainFont;
      ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
      ctx.fillStyle = '#ffe6a8';
      ctx.fillText(lines[0], left + ew + ws[0] / 2, cy);
    } else {
      ctx.font = mainFont;
      ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
      ctx.fillStyle = '#ffe6a8';
      ctx.fillText(lines[i], CW / 2, cy);
    }
  }
  ctx.restore();
}

/* =========================================================================
   연결 — 기도 · 알현 · 여관 숙박 (런던 + M8 22개 항구/24개 권역 실내 공통)
   ========================================================================= */
function cutRoomCity(key) {
  try {
    if (typeof key === 'string' && key.indexOf('m8c_') === 0) {
      if (typeof M8C !== 'undefined' && M8C && M8C.d) return { ko: M8C.d.ko, en: M8C.d.en };
    }
    if (typeof key === 'string' && key.indexOf('m8r_') === 0) {
      if (typeof M8 !== 'undefined' && M8 && M8.p) return { ko: M8.p.ko, en: M8.p.en };
    }
  } catch (e) { }
  return { ko: T('왕궁', 'the palace'), en: 'the palace' };
}
/* 하룻밤 자고 → 다음 날 아침 07:00 (날짜 반드시 +1) */
function cutNextMorning() {
  const adv = (1440 - S.min) + 7 * 60;
  if (typeof advanceTime === 'function') advanceTime(adv);
  S.min = 7 * 60;
  try { syncHUD(); } catch (e) { }
}
/* 여관 하룻밤 공통 적용 — 식량·물 채움, 선원 회복, 날짜 +1 · 07:00
   2026-12-25(11차) — 날짜를 먼저 넘기고(하루 지날 때 하루치 소모) 그 뒤에 가득 채운다: '가득 찼습니다' 안내와 실제 값이 같도록 */
function cutInnSleepApply() {
  cutNextMorning();
  S.food = (typeof foodMax === 'function') ? foodMax() : 100; S.water = (typeof waterMax === 'function') ? waterMax() : 100;
  if (typeof m5CrewRestore === 'function') { try { m5CrewRestore(); } catch (e) { } }
  try { syncHUD(); } catch (e) { }
}

/* ---- M8 성전·알현실 — m8RoomTalk(44 패치본) 위에 씌운다 ---- */
if (typeof m8RoomTalk === 'function') {
  const _cutRoomTalk = m8RoomTalk;
  m8RoomTalk = function (key, kind) {
    if (kind === 'temple') { cutM8TemplePray(key); return; }
    if (kind === 'throne') { cutM8ThroneAudience(key); return; }
    return _cutRoomTalk(key, kind);
  };
}
function cutM8TemplePray(key) {
  const st = ROOMST[key], R = ROOMS[key];
  if (!st || !st.nearTalk) { toast(T('사제에게 가까이 가세요', 'Step closer to the priest')); return; }
  const kp = (R && R.keeper) ? R.keeper : { ko: T('사제', 'Priest'), en: 'Priest', role: T('성전 사제', 'Priest'), roleEn: 'Priest', lines: [['환영합니다.', 'Welcome.']] };
  /* 무릎 꿇을 자리 — 안내인 앞 대화 지점 */
  let at = [st.x, st.y];
  if (R && R.talks && R.talks[0]) at = [clamp(R.talks[0].at[0] - 8, 60, 660), clamp(R.talks[0].at[1] + 28, 300, 820)];
  cutPray(key, { at: at, flip: false, onDone: () => {
    let blessed = false;
    try { blessed = (typeof m6TakeBless === 'function') && m6TakeBless(); } catch (e) { }
    if (blessed) toast(T('출항 축복 — 3일간 항해 +6% · 명중 +5% · 폭풍 -25% · 충성 +5', 'Blessing — 3 days: +6% speed · +5% gunnery · −25% storm'), 3200);
    else toast(T('오늘의 축복은 이미 받았습니다 — 기도는 올렸습니다', 'Today’s blessing is already received — your prayer was offered'), 2600);
    const L = (kp.lines && kp.lines.length) ? kp.lines : [['환영합니다.', 'Welcome.']];
    const i = (st._t || 0) % L.length; st._t = (st._t || 0) + 1;
    const ln = L[i];
    say(T(kp.ko, kp.en), T(ln[0], ln[1]), [
      { label: T('🙏 다시 기도한다', 'Pray again'), icon: null, fn: () => { closeDialog(); cutM8TemplePray(key); } },
      { label: T('나가기', 'Leave'), icon: null, fn: closeDialog }
    ], T(kp.role, kp.roleEn));
  } });
}
function cutM8ThroneAudience(key) {
  const st = ROOMST[key], R = ROOMS[key];
  if (!st || !st.nearTalk) { toast(T('알현실 안내인에게 가까이 가세요', 'Step closer to the chamberlain')); return; }
  const kp = (R && R.keeper) ? R.keeper : { ko: T('시종장', 'Chamberlain'), en: 'Chamberlain', role: T('시종장', 'Chamberlain'), roleEn: 'Chamberlain', lines: [['용건을 말하시오.', 'State your business.']] };
  const city = cutRoomCity(key);
  let at = [st.x, st.y];
  if (R && R.talks && R.talks[0]) at = [clamp(R.talks[0].at[0] - 10, 60, 660), clamp(R.talks[0].at[1] + 30, 320, 820)];
  cutAudience(key, { at: at, flip: false, titleKo: city.ko, titleEn: city.en, onDone: () => {
    const L = (kp.lines && kp.lines.length) ? kp.lines : [['용건을 말하시오.', 'State your business.']];
    const i = (st._t || 0) % L.length; st._t = (st._t || 0) + 1;
    const ln = L[i];
    say(T(kp.ko, kp.en), T(ln[0], ln[1]), [{ label: T('나가기', 'Leave'), icon: null, fn: closeDialog }], T(kp.role, kp.roleEn));
  } });
}

/* ---- 여관 기도 — 숙박 메뉴의 🙏 기도하기 (짧은 기도) ---- */
function cutInnPray(roomKey) {
  const kk = (ROOMS[S.mode] && ROOMST[S.mode]) ? S.mode : roomKey;
  const R = ROOMS[kk], st = ROOMST[kk];
  let at = null;
  if (st) at = [st.x, st.y];
  if (R && R.talks && R.talks[0] && (!st || Math.abs(st.x - R.talks[0].at[0]) > 110)) {
    at = [clamp(R.talks[0].at[0], 60, 660), clamp(R.talks[0].at[1] + 20, 300, 820)];
  }
  if (typeof cutPray === 'function') {
    cutPray(kk, { at: at, onDone: () => { toast(T('기도를 올렸습니다 — 마음이 가라앉습니다', 'A quiet prayer — your heart settles'), 2200); } });
  }
}

/* ---- 런던 성전·알현실 (35_temple_throne.js 가 부르는 진입점) ---- */
function cutLondonTemplePray(onDone) {
  /* 제단 앞 중앙 통로(양쪽 의자 사이) — 의자 위가 아닌 바닥 */
  cutPray('temple', { at: [233, 394], flip: false, onDone: onDone });
}
function cutLondonAudience(onDone) {
  cutAudience('throne', { at: [340, 402], flip: false, titleKo: '화이트홀 궁전', titleEn: 'Whitehall Palace', onDone: onDone });
}
