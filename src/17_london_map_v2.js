/* =========================================================================
   17 — 항구 지도(미니맵) · 르네상스 양피지 고지도
   · 5구역 일체형 아트(1281 × 4223px) 비율 그대로 — 세로로 긴 도시 지도
   · Z1~Z5 띠 · 건물 핀 · 현재 위치 반짝임 마커 · 나침반 · 축척
   · 2026-12-19 — 44_m8_city.js(도시 지도)와 같은 색 번호 핀(DOM)·범례 칩으로 정비.
     번호 핀·출항 핀을 누르면 시트를 닫고 그 문 앞/출항 잔교까지 실제로 걸어간다.
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

const PMAP2 = { paper: null };

/* 캔버스 좌표계 — 실제 런던 5구역 아트(Z1~Z5)를 세로로 그대로 이어 붙인 1:1 축소 미니맵 */
const MAP_ART_H = 4223;                       /* Z1~Z5 아트 전체 세로(px) */
const PMAP_W = 520;                           /* 지도 표시 폭(u) — 핀 30u 와의 비율 고정 */
function pmapLayout() {
  const c = PMAP.cv, W = c.width, H = c.height;
  const s = Math.min(W / ARTW, H / MAP_ART_H);
  /* 와이드 아트(1793) 는 아트 좌표 — 월드 x 에 ARTOFF(256) 를 더해 그린다 */
  return { W: W, H: H, s: s, ox: 0, oy: 0, X: x => (x + ARTOFF) * s, Y: y => y * s };
}

/* 실제 아트 합성 베이스 — 1회만 만든다 */
function pmapPaper(W, H) {
  if (PMAP2.paper && PMAP2.paper.width === W && PMAP2.paper.height === H) return PMAP2.paper;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const s = Math.min(W / ARTW, H / MAP_ART_H);
  g.fillStyle = '#0a1418'; g.fillRect(0, 0, W, H);
  /* 5구역 아트를 실제 y 위치에 그대로 축소 합성 */
  for (const z of ARTZ) {
    const im = IMG[z.key];
    if (!im || !im.complete || !im.naturalWidth) continue;
    const sy = Math.round(z.y * s), dh = Math.round(z.sh * s);
    g.drawImage(im, 0, 0, im.naturalWidth, z.sh, 0, sy, Math.round(im.naturalWidth * s), dh);
  }
  /* 구역 경계 — 황동 실선 + 그림자 */
  const K = W / 440;
  for (let i = 1; i < ARTZ.length; i++) {
    const y = Math.round(ARTZ[i].y * s);
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, y - 2 * K, W, 4 * K);
    g.fillStyle = 'rgba(226,186,104,.92)'; g.fillRect(0, y - K, W, 2 * K);
    g.fillStyle = 'rgba(255,236,180,.35)'; g.fillRect(0, y - K, W, 1 * K);
  }
  /* 테두리 비네팅 (암갈 + 황동) */
  const vg = g.createLinearGradient(0, 0, W, 0);
  vg.addColorStop(0, 'rgba(18,10,4,.55)'); vg.addColorStop(.10, 'rgba(18,10,4,0)');
  vg.addColorStop(.90, 'rgba(18,10,4,0)'); vg.addColorStop(1, 'rgba(18,10,4,.55)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  const vg2 = g.createLinearGradient(0, 0, 0, H);
  vg2.addColorStop(0, 'rgba(18,10,4,.50)'); vg2.addColorStop(.06, 'rgba(18,10,4,0)');
  vg2.addColorStop(.94, 'rgba(18,10,4,0)'); vg2.addColorStop(1, 'rgba(18,10,4,.50)');
  g.fillStyle = vg2; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(150,112,52,.85)'; g.lineWidth = 2 * K;
  g.strokeRect(1 * K, 1 * K, W - 2 * K, H - 2 * K);
  PMAP2.paper = c;
  return c;
}

/* 구역 뱃지 자리 — 같은 구역 핀과 겹치지 않는 y를 고른다 (2026-12-23 — Z1~Z5 코드 대신 실제 구역명) */
function pmapBadgeSpots(L) {
  const K = L.W / 440;
  const out = [];
  for (const z of ARTZ) {
    const y0 = L.Y(z.y), y1 = L.Y(z.y + z.sh);
    const pins = LON_BLDS.filter(b => b._door && b._door.y >= z.y && b._door.y < z.y + z.sh)
      .map(b => ({ x: L.X(b._door.x), y: L.Y(b._door.y) }));
    const cands = [0, -34, 34, -68, 68, -102, 102, -136, 136].map(v => v * K);
    let pick = null;
    for (const dy of cands) {
      const y = (y0 + y1) / 2 + dy;
      if (y < y0 + 20 * K || y > y1 - 20 * K) continue;
      let clash = false;
      for (const p of pins) if (Math.abs(p.y - y) < 30 * K && p.x < 108 * K) { clash = true; break; }
      if (!clash) { pick = y; break; }
    }
    const zl = LON_ZONES.find(q => String(q.id).toLowerCase() === String(z.id).toLowerCase()) || null;
    out.push({ id: z.id, z: zl, y: pick == null ? (y0 + y1) / 2 : pick });
  }
  return out;
}

function drawPortMapBase(g) {
  const L = pmapLayout(), W = L.W, H = L.H, K = W / 440;
  PMAP.view = L;
  g.clearRect(0, 0, W, H);
  g.drawImage(pmapPaper(W, H), 0, 0);
  /* 구역 뱃지 — 왼쪽 여백(핀 회피), 실제 구역명만 */
  for (const b of pmapBadgeSpots(L)) {
    const nm = b.z ? zoneShortName(b.z) : '';
    if (!nm) continue;
    g.save();
    const maxTW = 84 * K;
    let fs = 19 * K;
    g.font = '500 ' + fs + 'px "Hahmlet","Noto Serif KR",serif';
    let tw = g.measureText(nm).width;
    if (tw > maxTW) { fs = Math.max(10 * K, fs * maxTW / tw); g.font = '500 ' + fs + 'px "Hahmlet","Noto Serif KR",serif'; tw = g.measureText(nm).width; }
    const bw = Math.min(100 * K, Math.max(40 * K, tw + 12 * K)), bh = 28 * K;
    g.fillStyle = 'rgba(250,242,216,.97)';
    g.beginPath(); g.roundRect(6 * K, b.y - bh / 2, bw, bh, 5 * K); g.fill();
    g.strokeStyle = 'rgba(120,86,34,.95)'; g.lineWidth = 2 * K; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#160c02'; g.fillText(nm, 6 * K + bw / 2, b.y + .5 * K);
    g.restore();
  }
}

/* 핀 색 — 44_m8_city.js 도시 지도(.m8cp)와 같은 계열:
   교역=금 #e8ac3a · 여관/여관=초록 #6cb070 · 조선소=파랑 #5c9cd8 · 길드/관청=보라 #b680e2 · 성당=청록 #3fc7c2 · 궁전=빨강 #d64545 · 세관/특수=산호 #e8685c */
function pmapPinColor(b) {
  const room = (b && b.room) || '', id = (b && b.id) || '', tag = ((b && b.tag) || '').toUpperCase();
  if (room === 'shipyard' || tag === 'YARD') return '#5c9cd8';
  if (room === 'tavern' || room === 'inn' || tag === 'TAVERN' || tag === 'INN') return '#6cb070';
  if (room === 'temple' || tag === "ST PAUL'S") return '#3fc7c2';
  if (room === 'throne' || tag === 'WHITEHALL') return '#d64545';
  if (room === 'guild' || room === 'bank' || room === 'insurance' || room === 'letter' ||
      tag === 'GUILD' || tag === 'BANK' || tag === 'EXCHANGE' || tag === 'ADMIRALTY') return '#b680e2';
  if (room === 'customs' || room === 'blackmarket' || tag === 'CUSTOMS' || tag === 'NIGHT MARKET' || tag === 'CREW') return '#e8685c';
  return '#e8ac3a';
}
function lonQuestGoalId() {
  try {
    const q = (typeof m9QuestTarget === 'function') ? m9QuestTarget() : null;
    if (!q || q.kind !== 'room' || q.city !== 'london') return null;
    const b = LON_BLDS.find(x => x.room === q.roomKind || x.id === q.roomKind || (q.roomKind === 'warehouse' && x.id === 'warehouse'));
    return b ? b.id : null;
  } catch (e) { return null; }
}
function pmapSailPos() { return { x: LON_PIERHEAD.x, y: LON_PIERHEAD.y }; }
function pmapPct(x, y) { return { left: (x + ARTOFF) / ARTW * 100, top: y / MAP_ART_H * 100 }; }

/* 매 프레임 — 현재 위치 · 보이는 화면 범위 (건물 핀은 DOM) */
function pmapLoop() {
  const c = PMAP.cv;
  if (!c || !document.body.contains(c)) { PMAP.raf = 0; return; }
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  if (PMAP.base) g.drawImage(PMAP.base, 0, 0);
  const L = PMAP.view || pmapLayout();
  const K = L.W / 440;
  const t = (performance.now() - PMAP.t0) / 1000;

  /* 지금 보이는 화면 범위 (월드 px) */
  g.save();
  g.strokeStyle = 'rgba(255,226,150,.55)'; g.lineWidth = 1.6 * K;
  g.setLineDash([5 * K, 4 * K]);
  g.strokeRect(L.X(LON.cam.x), L.Y(LON.cam.y), L.s * (VM.w || CW), L.s * (VM.h || CH));
  g.restore();

  /* 현재 위치 — 금빛 마커 */
  const px = L.X(LON.player.x), py = L.Y(LON.player.y);
  const puls = (Math.sin(t * 3.4) + 1) / 2;
  g.save();
  g.strokeStyle = 'rgba(255,214,120,' + (.28 + puls * .45) + ')'; g.lineWidth = 2.4 * K;
  g.beginPath(); g.arc(px, py, (9 + puls * 9) * K, 0, TAU); g.stroke();
  g.fillStyle = '#ffd670';
  g.beginPath(); g.arc(px, py, 6.4 * K, 0, TAU); g.fill();
  g.strokeStyle = '#54330a'; g.lineWidth = 1.8 * K;
  g.beginPath(); g.arc(px, py, 6.4 * K, 0, TAU); g.stroke();
  g.restore();
  PMAP.raf = requestAnimationFrame(pmapLoop);
}

/* 모달 본문 */
function pmapBody() {
  const host = document.getElementById('mapBody'); if (!host) return;
  if (PMAP.raf) { cancelAnimationFrame(PMAP.raf); PMAP.raf = 0; }
  if (PMAP.tab === 'sea') { mountWorldChart(host); return; }
  host.innerHTML =
    '<div style="display:flex;justify-content:center">' +
    '<div id="pmapScroll" style="max-height:calc(var(--u)*600);overflow:auto;-webkit-overflow-scrolling:touch;border-radius:calc(var(--u)*6);width:calc(var(--u)*' + PMAP_W + ');max-width:100%">' +
    '<div class="mpwrap" id="pmapWrap" style="width:100%;border:0;border-radius:0">' +
    '<canvas id="pmapcv" width="880" height="2073"></canvas></div></div></div>' +
    ((typeof isIndoorMode === 'function' && isIndoorMode()) ? '<div class="indoor-note">🏠 ' + T('실내에서는 지도 핀으로 이동할 수 없습니다 — 「나가기」로 나간 뒤 다시 고르세요. (핀은 비활성)', 'Indoors, map pins cannot walk you there — tap “Leave”, then pick a destination. (Pins disabled)') + '</div>' : '') +
    '<div class="trnote" style="text-align:center">' +
    T('런던 1:1 항구 지도 — 번호 핀 = 건물 문 · ⚓ = 출항 · 금빛 = 나의 위치 · 🎯 = 퀘스트 목표. 핀·목록이나 아래 구역 버튼을 누르면 바로 들어가거나 그 구역으로 갑니다. 위아래로 밀면 도시 전체가 보입니다.',
      'London 1:1 chart — numbered pins are doors, ⚓ sets sail, golden marker = you, 🎯 = quest goal. Tap a pin, a list item, or a ward button to enter at once or jump to that ward. Scroll to see all of London.') + '</div>' +
    '<div id="pmapInfo" style="margin-top:calc(var(--u)*2);font-size:calc(var(--u)*20);color:#e6d6b0;line-height:1.4;min-height:calc(var(--u)*44)"></div>' +
    '<div id="pmapZones" style="margin-top:calc(var(--u)*2);font-size:calc(var(--u)*18);color:#c3ab7c;line-height:1.45"></div>' +
    '<div id="pmapLegend" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:calc(var(--u)*5) calc(var(--u)*6);margin-top:calc(var(--u)*6)"></div>';
  /* 1.1.29 (#39) — 항구 화면의 구역 버튼을 지도 안으로 합쳤다(누르면 그 구역으로 바로 이동). 실내에서는 이름만 참고용 */
  const zbox = document.getElementById('pmapZones');
  if (zbox) {
    if (typeof isIndoorMode === 'function' && isIndoorMode()) {
      zbox.innerHTML = LON_ZONES.map(z => '<b style="color:#ffd98a">' + (LANG === 'en' ? z.en : z.name) + '</b>').join(' &nbsp;·&nbsp; ');
    } else {
      zbox.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:calc(var(--u)*5)">' +
        LON_ZONES.map(z => '<button type="button" class="trflt" data-zjump="' + z.id + '">' + T(z.name, z.en || z.name) + '</button>').join('') + '</div>';
      zbox.querySelectorAll('[data-zjump]').forEach(bt => {
        bt.onclick = () => { const zid = bt.getAttribute('data-zjump'); closeSheet(); setTimeout(() => { try { lonJumpTo(zid); } catch (e) { } }, 120); };
      });
    }
  }
  PMAP.cv = document.getElementById('pmapcv');
  PMAP.base = document.createElement('canvas');
  PMAP.base.width = PMAP.cv.width; PMAP.base.height = PMAP.cv.height;
  drawPortMapBase(PMAP.base.getContext('2d'));
  PMAP.t0 = performance.now();
  pmapBuildPins();
  pmapLegend();
  pmapInfo();
  pmapLoop();
  /* 내가 있는 곳이 처음부터 보이게 스크롤 */
  requestAnimationFrame(() => {
    const box = document.getElementById('pmapScroll'), wrap = document.getElementById('pmapWrap');
    if (!box || !wrap) return;
    const rel = LON.player.y / MAP_ART_H;
    box.scrollTop = Math.max(0, rel * wrap.offsetHeight - box.clientHeight * 0.42);
  });
}

/* 색 번호 핀 — 44_m8_city.js .m8cp 와 같은 원형 배지(30u·흰 테두리)를 DOM 으로 얹는다 */
function pmapBuildPins() {
  const wrap = document.getElementById('pmapWrap'); if (!wrap) return;
  wrap.querySelectorAll('.mppin').forEach(e => e.remove());
  const put = (cls, pos, html, key, onClick, col) => {
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'mppin ' + cls + ((typeof isIndoorMode === 'function' && isIndoorMode()) ? ' dis' : ''); el.dataset.key = key;
    el.style.left = pos.left.toFixed(3) + '%'; el.style.top = pos.top.toFixed(3) + '%';
    if (col) el.style.background = col;
    el.innerHTML = html;
    el.addEventListener('click', ev => { if (ev) { ev.preventDefault(); ev.stopPropagation(); } onClick(); });
    const on = () => { PMAP.sel = key; pmapHighlight(); pmapInfo(key); };
    el.addEventListener('pointerenter', on);
    el.addEventListener('focus', on);
    wrap.appendChild(el);
    return el;
  };
  /* 출항 핀 — T자 잔교의 출항 표지 위(⚓), 이름표는 핀 아래(지도 위쪽 여백이 좁아서) */
  {
    const s = pmapSailPos(), p = pmapPct(s.x, s.y);
    /* 2026-12-24(5차) — 목표가 런던 항구(출항)면 ⚓ 핀에 🎯 표시 */
    let sailGoal = false;
    try { const q = (typeof m9QuestTarget === 'function') ? m9QuestTarget() : null; sailGoal = !!(q && q.kind === 'city' && q.city === 'london'); } catch (e) { }
    const sel = put((sailGoal ? 'goal ' : '') + 'sail low', p, '⚓' + (sailGoal ? '<i style="position:absolute;left:50%;top:-90%;transform:translateX(-50%);font-style:normal;font-size:calc(var(--u)*17);line-height:1">🎯</i>' : '') + '<span class="plbl">' + T('출항', 'Sail') + '</span>', 'ship', () => pmapGo('ship', null));
    if (sailGoal) { sel.style.boxShadow = '0 0 0 calc(var(--u)*2.6) #ffe08a, 0 0 calc(var(--u)*12) #ffd980'; sel.style.zIndex = 3; }
  }
  const _goal = (typeof lonQuestGoalId === 'function') ? lonQuestGoalId() : null;
  LON_BLDS.forEach((b, i) => {
    if (!b._door) return;
    const g = (b.id === _goal);
    /* 1.1.10 — 은행·창고도 다른 건물과 같은 번호 핀(기존 번호 그대로: 창고 1 · 왕립 은행 8) — 🏦/📦 이모지 핀 폐지 */
    const el = put((g ? 'goal ' : ''), pmapPct(b._door.x, b._door.y), String(i + 1) + (g ? '<i style="position:absolute;left:50%;top:-90%;transform:translateX(-50%);font-style:normal;font-size:calc(var(--u)*17);line-height:1">🎯</i>' : ''), b.id, () => pmapGo('door', b.id), pmapPinColor(b));
    if (g) { el.style.boxShadow = '0 0 0 calc(var(--u)*2.6) #ffe08a, 0 0 calc(var(--u)*12) #ffd980'; el.style.zIndex = 3; }
  });
}
function pmapHighlight() {
  document.querySelectorAll('#pmapWrap .mppin').forEach(el => el.classList.toggle('on', el.dataset.key === PMAP.sel));
  document.querySelectorAll('#pmapLegend .mpleg').forEach(el => el.classList.toggle('on', el.dataset.key === PMAP.sel));
}

/* 범례 — 색 번호 배지 + 구역 + 이름 + 영문 태그, 한 줄 46u(터치 영역 확보) */
function pmapLegend() {
  const box = document.getElementById('pmapLegend'); if (!box) return;
  box.innerHTML = '';
  const row = (key, col, num, zone, name, tag, onClick) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'mpleg' + (PMAP.sel === key ? ' on' : '') + ((typeof isIndoorMode === 'function' && isIndoorMode()) ? ' dis' : ''); b.dataset.key = key;
    b.innerHTML = '<span class="mplegnum" style="background:' + col + '">' + num + '</span>' +
      '<span class="mplegz">' + zone + '</span><span class="mplegnm">' + name + '</span>' +
      (tag ? '<span class="mplegtg">' + tag + '</span>' : '');
    b.onclick = onClick;
    b.addEventListener('pointerenter', () => { PMAP.sel = key; pmapHighlight(); pmapInfo(key); });
    box.appendChild(b);
    /* 2026-12-23(4차) — 칸이 좁아 영문 태그가 잘리면 태그만 뺀다 — 이름은 절대 잘리지 않게 */
    const tg = b.querySelector('.mplegtg'), nm = b.querySelector('.mplegnm');
    if (nm) {
      /* 한 줄에 안 들어가면 영문 태그를 먼저 떼고, 그래도 길면 두 줄로 (이름 잘림 방지) */
      if (tg && (nm.scrollWidth > nm.clientWidth || b.scrollWidth > b.clientWidth)) tg.remove();
      if (nm.scrollWidth > nm.clientWidth || b.scrollWidth > b.clientWidth) nm.classList.add('long');
    }
  };
  const _sz = zoneOfY(LON_PIERHEAD.y);
  row('ship', '#ffd670', '⚓', (LANG === 'en' ? _sz.en : _sz.name), T('출항 (배 타기)', 'Sail (board ship)'), '', () => pmapGo('ship', null));
  const _lg = (typeof lonQuestGoalId === 'function') ? lonQuestGoalId() : null;
  LON_BLDS.forEach((b, i) => {
    const z = zoneOfY(b._door.y);
    /* 2026-12-23(4차) — 한국어 화면에서는 영문 태그(CUSTOMS 등)를 숨긴다. 영어 화면에서만 태그(이름과 중복이면 제거) */
    const tgTxt = (LANG === 'en') ? (typeof trTagClean === 'function' ? trTagClean(bName(b), b.tag || '') : (b.tag || '')) : '';
    /* 1.1.10 — 번호 핀 통일: 목록 번호 배지도 핀과 같은 번호(i+1) */
    row(b.id, pmapPinColor(b), String(i + 1), (LANG === 'en' ? z.en : z.name), (b.id === _lg ? '🎯 ' : '') + bName(b), tgTxt, () => pmapGo('door', b.id));
  });
}
function pmapInfo(sel) {
  const el = document.getElementById('pmapInfo'); if (!el) return;
  if (sel === undefined) sel = PMAP.sel;
  if (sel === 'ship') {
    const d = Math.hypot(LON.player.x - LON_PIERHEAD.x, LON.player.y - (LON_PIERHEAD.y + 54));
    el.innerHTML = '<b style="color:#ffdf9d">' + T('출항 (배 타기)', 'Sail (board ship)') + '</b>' +
      '<br>' + T('지금 자리에서 ' + Math.round(d / LT * 4) + ' 걸음 · 누르면 출항 잔교까지 걸어가 출항 준비를 엽니다', Math.round(d / LT * 4) + ' steps · tap to walk to the departure pier');
    return;
  }
  const b = LON_BLDS.find(x => x.id === sel);
  if (!b) {
    if (typeof isIndoorMode === 'function' && isIndoorMode()) {
      el.innerHTML = '<b style="color:#ffd980">' + T('실내입니다 — 지도로는 이동할 수 없습니다. 「나가기」를 누르거나 문으로 걸어 나가세요.', 'You are indoors — the map cannot walk you. Tap “Go outside” or walk out the door.') + '</b>';
      return;
    }
    el.innerHTML = '';
    return;
  }
  const z = zoneOfY(b._door.y);
  const d = Math.hypot(LON.player.x - b._door.x, LON.player.y - b._door.y);
  el.innerHTML = '<b style="color:#ffdf9d">' + bName(b) + '</b>' +
    ((LANG === 'en' && (typeof trTagClean === 'function' ? trTagClean(bName(b), b.tag || '') : (b.tag || ''))) ? ' <span style="color:#8d7f5e">· ' + trTagClean(bName(b), b.tag || '') + '</span>' : '') +
    ((typeof lonQuestGoalId === 'function' && lonQuestGoalId() === b.id) ? ' <span style="color:#ffe08a">🎯</span>' : '') +
    '<br>' + (LANG === 'en' ? z.en : z.name) + ' · ' +
    T('지금 자리에서 ' + Math.round(d / LT * 4) + ' 걸음', Math.round(d / LT * 4) + ' steps away') +
    (b.noDoor ? T(' · 들어갈 수 없는 건물', ' · no entrance') : T(' · 누르면 문 앞까지 걸어가 입장합니다', ' · tap to walk there and enter'));
}

/* 핀·범례 클릭 → 시트를 닫고 문 앞/출항 잔교까지 자동 도보, 도착하면 입장·출항 시트 */
function pmapGo(kind, id) {
  /* 2026-12-22 — 실내에서 핀을 누르면 이동하지 않고 안내를 띄운다 */
  if (S.mode !== 'port') {
    const el = document.getElementById('pmapInfo');
    if (el) el.innerHTML = '<b style="color:#ffd980">' + T('실내입니다 — 지도로는 이동할 수 없습니다. 「나가기」를 누르거나 문으로 걸어 나가세요.', 'You are indoors — the map cannot walk you. Tap “Go outside” or walk out the door.') + '</b>';
    try { toast(T('실내에서는 지도로 이동할 수 없습니다 — 「나가기」를 누르세요', 'Indoors: the map cannot walk you — tap “Leave” first'), 2000); } catch (e) { }
    return;
  }
  const b = (kind === 'door') ? LON_BLDS.find(x => x.id === id) : null;
  PMAP.sel = (kind === 'ship') ? 'ship' : (b ? b.id : null);
  pmapHighlight();
  closeSheet();
  /* 1.1.29 (#32) — 건물 버튼·핀은 즉시 입장(걸어가는 것을 강제하지 않는다) */
  if (kind === 'ship') { setTimeout(() => { if (S.mode === 'port' && typeof openDepart === 'function') openDepart(); }, 140); return; }
  if (!b || b.noDoor) { setTimeout(() => { try { toast(T('들어갈 수 없는 건물입니다', 'This building has no entrance'), 1600); } catch (e) { } }, 140); return; }
  if (b.dayOnly && !lonZ4Open()) { setTimeout(() => { toast('근위병이 길을 막습니다 — 「오늘 알현은 끝났다. 해가 뜨면 다시 오라.」', 2600); }, 140); return; }
  setTimeout(() => { try { if (S.mode === 'port') lonEnterDoor(b); } catch (e) { } }, 140);
  return;
  setTimeout(() => {
    if (S.mode !== 'port') return;
    if (kind === 'ship') {
      lonGoTo(LON_PIERHEAD.x, LON_PIERHEAD.y + 54, T('출항 잔교로 걸어갑니다', 'Walking to the departure pier'), () => {
        if (S.mode === 'port' && typeof openDepart === 'function') openDepart();
      });
      return;
    }
    if (!b) return;
    const t = lonDoorStand(b);
    /* 밤에는 화이트홀(Z4) 성문이 닫혀 Z4·Z5 안으로 걸어 들어갈 수 없다 — 근위병 안내를 먼저 띄운다 */
    if (t.y > LON_Z4Y0 * LT && LON.player.y < LON_Z4Y0 * LT && typeof lonZ4Open === 'function' && !lonZ4Open()) {
      toast('근위병이 길을 막습니다 — 「오늘 알현은 끝났다. 해가 뜨면 다시 오라.」', 3000);
      return;
    }
    lonGoTo(t.x, t.y, T('「' + b.name + '」 앞으로 걸어갑니다', 'Walking to ' + bName(b)), () => {
      if (S.mode === 'port') lonEnterDoor(b);
    });
  }, 180);
}
