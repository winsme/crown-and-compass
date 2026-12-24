/* =========================================================================
   37 — M7 유적 「뱀의 계단」 지하 1~3층
   · 16비트 룸 3개(승인 시안) · 에드워드 실보행/충돌 · 발판 함정 → 석문 해제
   · 횃불(이동하면 줄고, 촛불로 보급, 0이면 시야 축소 + 피해) · 보물상자
   · 3층 제단 「잠든 수호자」 석판 3택 퍼즐 → 고대 보물 + 미감정 유물 「뱀눈 인장」
     (획득한 유물은 M6 세인트 폴 대성당 감정 데스크에서 감정·봉헌)
   · 유적 지도(1~3층 · 현재 위치 · 상자/석문/계단)
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */

/* ---------------- 대양 위의 유적 (발견/상륙 지점) ---------------- */
const M7_RUIN = {
  id: 'serpent', ko: '뱀의 계단', en: "The Serpent's Stair",
  subKo: '무너진 석조 계단', subEn: 'A collapsed stone stair',
  x: 13652, y: 1882, seen: false, dx: null, dy: null,   /* 4부(2026-12-20): 세계 일주 좌표계 lon0 -100 → x +13000 */
};
function m7RuinDock() {
  try { seaDockPoint(M7_RUIN); } catch (e) { }
  return M7_RUIN;
}
/* 2026-12-23 — 유적 발견(seen) 플래그를 세이브·퀘스트에서 복원: 4-3 목표 중 새로고침해도
   자동항해 목록·세계해도에서 뱀의 계단이 사라지지 않게 */
function m7SyncSeen() {
  try {
    if (M7_RUIN.seen) return;
    const fl = (typeof S !== 'undefined' && S && S.flags) || {};
    const mf = (typeof M9 !== 'undefined' && M9 && M9.flags) || {};
    if (mf.ruinChart || fl.m9_ruinChart) { M7_RUIN.seen = true; return; }
    if (typeof M9 !== 'undefined' && M9 && M9.started && typeof m9Scene === 'function') {
      const sc = m9Scene(M9.beat) || {};
      /* 3-6(해도 수령)~3-7, 후일담 4-1 이후는 유적을 목적지로 가는 중으로 본다 */
      if (/^3-(6|7)$/.test(sc.id || '') || /^4-/.test(sc.id || '') || sc.at === 'ruin1' || sc.at === 'ruin2' || sc.at === 'ruin3') M7_RUIN.seen = true;
    }
  } catch (e) { }
}

/* ---------------- 층 정의 (좌표는 배경 원본 픽셀) ---------------- */
const M7FLOOR = {
  1: {
    bg: 'room.ruin1', artH: 1280, dy: 215,
    walk: [[70, 236, 650, 736]],
    solid: [[534, 600, 156, 136], [148, 598, 52, 46], [72, 330, 50, 62], [560, 296, 84, 36]],
    /* 2026-12-23(4차) — 스폰은 반드시 walk 안(안쪽 여백 포함)이어야 한다. [470,780] 은 walk 아래 끝(736+12) 밖이라
       roomCanStand 가 모든 방향 false → 한 걸음도 못 움직였다. 계단 구멍 왼쪽 바닥 [430,700] 으로. */
    /* 2026-12-24(5차) — 스폰을 한 층 더 위([430,640])로: 하단 UI·안내판 어디에도 가리지 않는 바닥 한가운데 */
    spawn: [430, 640], doorSpawn: [512, 260],
    plates: [[232, 286], [452, 404], [262, 566]],
    door: [468, 34, 120, 122], doorAt: [512, 206],
    chest: [150, 598], chestAt: [174, 592],
    candleAt: [300, 252],
    slabFloorAt: [628, 524],
    /* 2026-12-23 — 계단 구멍(solid) 안에 있던 상호작용점을 구멍 가장자리로: 왼쪽 바닥(≈505,700)에서 135px 안 */
    upAt: [600, 668], upTo: 0,
    downTo: 2,
    flick: [[300, 246, 96, .34], [614, 262, 96, .30], [528, 120, 70, .30], [244, 96, 60, .22]],
  },
  2: {
    bg: 'room.ruin2', artH: 1280, dy: 215,
    walk: [[70, 210, 650, 736]],
    solid: [[40, 604, 152, 138], [236, 556, 52, 46], [62, 330, 70, 62], [600, 500, 70, 62]],
    spawn: [360, 700], doorSpawn: [360, 250],
    plates: [[520, 300], [176, 468], [300, 616]],
    door: [300, 34, 120, 122], doorAt: [360, 206],
    chest: [240, 560], chestAt: [264, 552],
    candleAt: [272, 238],
    slabAt: [372, 470],
    upAt: [116, 604], upTo: 1,
    downTo: 3,
    flick: [[272, 224, 100, .34], [448, 232, 96, .30], [360, 116, 76, .34], [330, 520, 120, .16]],
  },
  3: {
    bg: 'room.ruin3', artH: 1280, dy: 0,
    walk: [[70, 620, 650, 950]],
    solid: [[52, 748, 152, 136], [0, 0, 720, 596]],
    spawn: [360, 900], doorSpawn: [360, 690],
    plates: [],
    altarAt: [360, 604],
    upAt: [128, 744], upTo: 2,
    flick: [[206, 470, 130, .34], [514, 470, 130, .34], [360, 300, 90, .18]],
  },
};
/* 2026-12-24(5차) — 유적 지하 방의 세로 위치를 화면 높이(CH)에 맞춰 당긴다.
   실기기(짧은 뷰포트: 브라우저 주소창·인앱 브라우저)에서 CH 가 1160 으로 고정되면
   바닥 끝(736~950)이 하단 조타륜 바(304u) 뒤로 들어가 스폰 캐릭터가 가려지고
   이동 게이트(feetMax)에 걸려 한 걸음도 못 뗐다. 걸어 다니는 바닥 전체가
   상단 HUD(199)와 하단 바(304) 사이에 들어오도록 방 아트의 dy 를 보정한다. */
function m7FeetMax() { return CH - 304 - 8; }
function m7FitDy(floor) {
  const F = M7FLOOR[floor];
  const walkBottom = F.walk[0][3] - 8;
  let dy = F.dy;
  if (dy + walkBottom > m7FeetMax()) dy = m7FeetMax() - walkBottom;
  return dy;
}
function m7ApplyDy(floor) {
  const R = ROOMS['ruin' + floor];
  if (R && R.map) R.map.dy = m7FitDy(floor);
}
const M7_LOOT = {
  1: { gold: 160, food: 12, water: 0, relic: false },
  2: { gold: 240, food: 0, water: 14, relic: true },
};
const M7_SEAL_ANSWER = 1;          /* 정답 = 둘째 석판 */
const M7_SEAL_GOLD = 300;

/* ---------------- 상태 ---------------- */
function m7Ensure() {
  if (!S.ruin) S.ruin = {
    floor: 0, torch: 5, torchMax: 5, hp: 100, hpMax: 100,
    plates: {}, chests: {}, candles: {}, doors: {}, read: {},
    solved: 0, relic: 0, walk: 0, drain: 0, hint: null, dead: 0,
  };
  return S.ruin;
}
function m7PlatesPressed(floor) {
  const st = m7Ensure(), F = M7FLOOR[floor];
  let n = 0;
  for (let i = 0; i < F.plates.length; i++) if (st.plates[floor + '_' + i]) n++;
  return n;
}
function m7FloorName(floor) {
  return T('유적 · 지하 ' + floor + '층', 'Ruin · B' + floor);
}

/* ---------------- 배너 · 안내 ---------------- */
function m7Sync() {
  const st = m7Ensure();
  const bar = document.getElementById('ruinbar');
  if (bar) {
    const on = /^ruin[123]$/.test(S.mode);
    bar.style.display = on ? 'flex' : 'none';
    if (on) {
      const f = S.mode.replace('ruin', '');
      const nm = document.getElementById('rbName');
      const fl = document.getElementById('rbFloor');
      const tt = document.getElementById('rbTorch');
      const ht = document.getElementById('rbHp');
      const hb = document.getElementById('rbHpBar');
      if (nm) nm.textContent = T(M7_RUIN.ko, M7_RUIN.en);
      if (fl) fl.textContent = m7FloorName(f);
      if (tt) tt.textContent = T('횃불 ' + st.torch + ' / ' + st.torchMax, 'Torch ' + st.torch + ' / ' + st.torchMax);
      if (ht) ht.textContent = T('체력 ' + Math.round(st.hp) + ' / ' + st.hpMax, 'Health ' + Math.round(st.hp) + ' / ' + st.hpMax);
      if (hb) {
        hb.style.width = clamp(st.hp / st.hpMax, 0, 1) * 100 + '%';
        hb.style.background = st.hp <= 30 ? 'linear-gradient(90deg,#8f2016,#d0432c 60%,#f0834c)'
          : 'linear-gradient(90deg,#b3402e,#df7838 55%,#f2b75c)';
      }
      const fi = document.getElementById('rbFire');
      if (fi && !fi.getAttribute('src') && typeof ASSETS !== 'undefined' && ASSETS.icon && ASSETS.icon.fire) fi.src = ASSETS.icon.fire;
      if (tt) tt.style.color = st.torch <= 0 ? '#8a1a10' : st.torch <= 2 ? '#a63a12' : '#7a2a1e';
    }
  }
  try { const tt = document.getElementById('toast'); if (tt) tt.classList.toggle('ruin', /^ruin[123]$/.test(S.mode)); } catch (e) { }
  if (!/^ruin[123]$/.test(S.mode)) {
    const h = document.getElementById('ruinhint');
    if (h) h.classList.remove('show');
  }
}
function m7Hint(a, b) {
  const el = document.getElementById('ruinhint');
  if (!el) return;
  el.innerHTML = '<span>' + tr(a) + '</span>' + (b ? '<span>' + tr(b) + '</span>' : '');
  el.classList.add('show');
  if (!el._bound) {
    /* 2026-12-24(5차) — 안내판은 탭하면 닫히고, 6초 뒤 스스로 사라진다 */
    el._bound = true;
    el.addEventListener('click', ev => { if (ev) { ev.preventDefault(); ev.stopPropagation(); } clearTimeout(el._t); el.classList.remove('show'); });
  }
  clearTimeout(el._t);
  el._t = setTimeout(() => { try { el.classList.remove('show'); } catch (e) { } }, 6000);
  m7Ensure().hint = [a, b || ''];
}

/* ---------------- 방 등록 ---------------- */
for (const f of [1, 2, 3]) {
  const F = M7FLOOR[f], k = 'ruin' + f;
  ROOMS[k] = {
    bg: F.bg, bgRect: [0, 0, 720, F.artH],
    map: { sx: 0, sy: 0, sc: 1, dx: 0, dy: m7FitDy(f) },
    walk: F.walk, solid: F.solid,
    door: [-50, 9000, 10, 10], spawn: F.spawn,
    talks: [], talkR: 135,
    flick: F.flick,
    exit() { },
  };
  ROOMST[k] = { x: F.spawn[0], y: F.spawn[1], dir: 'up', ph: 0, mv: false, near: false, nearTalk: null };
  SCENES[k] = {
    enter(opts) { m7Enter(f, opts); },
    tick(dt) { m7Tick(f, dt); },
    draw() { m7Draw(f, performance.now() / 1000); },
  };
}

function m7MakeTalks(floor) {
  const F = M7FLOOR[floor], st = m7Ensure();
  const L = [];
  if (F.door) L.push({ id: 'door', at: F.doorAt, head: [F.door[0] + 60, 44], label: T('석문 조사', 'Door') });
  if (F.chest) L.push({ id: 'chest', at: F.chestAt, head: [F.chest[0] + 24, F.chest[1] - 26], label: st.chests[floor] ? T('빈 상자', 'Empty chest') : T('상자 열기', 'Open chest') });
  if (F.candleAt) L.push({ id: 'candle', at: F.candleAt, head: [F.candleAt[0], F.candleAt[1] - 34], label: T('촛불 모으기', 'Candles') });
  if (F.nicheAt) L.push({ id: 'niche', at: F.nicheAt, head: [F.nicheAt[0], F.nicheAt[1] - 30], label: T('벽감 조사', 'Niche') });
  if (F.slabFloorAt) L.push({ id: 'niche', at: F.slabFloorAt, head: [F.slabFloorAt[0], F.slabFloorAt[1] - 40], label: T('석판 조사', 'Slab') });
  if (F.slabAt) L.push({ id: 'slab', at: F.slabAt, head: [F.slabAt[0], F.slabAt[1] - 116], label: T('바닥 문양 조사', 'Carving') });
  if (F.upAt) L.push({ id: 'up', at: F.upAt, head: [F.upAt[0], F.upAt[1] - 30], label: floor === 1 ? T('밖으로 나간다', 'Climb out') : T('위층으로', 'Go up') });
  if (F.altarAt) L.push({ id: 'altar', at: F.altarAt, head: [F.altarAt[0], F.altarAt[1] - 120], label: T('제단 조사', 'Altar') });
  ROOMS['ruin' + floor].talks = L;
}

function m7Acts() {
  setActs([
    { id: 'act', kind: 'act', label: T('조사하기', 'Examine'), icon: 'compass', fn: m7Interact },
    { id: 'map', kind: 'chip', label: T('유적 지도', 'Ruin map'), icon: 'chart', fn: m7MapSheet },
    { id: 'menu', kind: 'chip', label: T('메뉴', 'Menu'), icon: 'chest', fn: openMenu },
  ]);
}

function m7Enter(floor, opts) {
  const st = m7Ensure();
  st.dead = 0;
  st.floor = floor;
  const k = 'ruin' + floor, F = M7FLOOR[floor];
  m7ApplyDy(floor);
  S.mode = k;
  if (typeof bgmFor === 'function') { try { bgmFor('ruin'); } catch (e) { } }
  roomEnter(k, null);
  const p = ROOMST[k];
  let sp = (opts && opts.at) || F.spawn;
  /* 2026-12-23(4차) — 세이브에 남은 옛 좌표([470,780] 등)가 walk 밖이면 스폰으로 되돌린다(갇힘 방지) */
  if (!roomCanStand(k, sp[0], sp[1])) sp = F.spawn;
  p.x = sp[0]; p.y = sp[1]; p.dir = 'up'; p.near = false; p.nearTalk = null; p.mv = false; p._tap = null; p._path = null;
  m7MakeTalks(floor);
  uiMode('tavern');
  $('#hud').classList.remove('slim');
  $('#autobanner').classList.remove('show');
  closeDialog();
  m7Acts();
  m7Sync();
  /* 2026-12-24(6차) — 층을 옮길 때마다 퀘스트 문구를 지금 있는 층 기준으로 갱신 */
  try {
    const objs = {
      1: { ko: '유적 · 지하 1층 — 바닥 발판을 모두 밟아 석문을 열고 아래층으로', en: 'Ruin · B1 — step on every floor plate, open the stone door and go down' },
      2: { ko: '유적 · 지하 2층 — 이 층의 발판을 밟아 석문을 열고 심부로', en: 'Ruin · B2 — step on this floor’s plates, open the stone door and go deeper' },
      3: { ko: '유적 · 지하 3층 — 제단의 석판 세 장 중 참된 석판을 짚어라', en: 'Ruin · B3 — touch the true slab among the three at the altar' },
    };
    if (typeof m9ObjSet === 'function' && M9 && M9.started && objs[floor]) m9ObjSet(objs[floor]);
  } catch (e) { }
  try { if (window.m9AutoSave) setTimeout(window.m9AutoSave, 60); } catch (e) { }
  const h = document.getElementById('ruinhint');
  if (h) h.classList.remove('show');
  if (floor === 3) {
    setTimeout(() => {
      if (S.mode !== 'ruin3') return;
      m7Hint(T('제단이 숨을 쉰다', 'The altar breathes'), T('석판 세 장이 놓여 있다', 'Three slabs lie before it'));
    }, 420);
  } else {
    const left = F.plates.length - m7PlatesPressed(floor);
    setTimeout(() => {
      if (S.mode !== k) return;
      if (st.doors[floor]) m7Hint(T('석문이 열려 있다', 'The stone door stands open'), T('계단이 아래로 이어진다', 'Stairs lead down'));
      else m7Hint(T('석문이 잠겨 있다', 'The stone door is sealed'), T('발판 ' + left + '곳이 남았다', left + ' plate(s) left'));
    }, 420);
  }
}

/* ---------------- 틱 ---------------- */
function m7Tick(floor, dt) {
  const k = 'ruin' + floor, R = ROOMS[k], p = ROOMST[k], st = m7Ensure();
  if (st.dead) return;
  advanceTime(dt * 1.6);
  const sp = 300;
  /* 2026-12-23(4차) — 하단 조타륜·버튼 바(#bottom, 높이 304u=304 캔버스 px) 뒤로 발이 들어가 캐릭터가 가려지지 않게
     화면 맨 아래 HUD 바로 위에서 아래 이동을 막는다(세로가 짧은 폰에서도 항상 전신이 보임). */
  const feetMax = m7FeetMax();
  let dx = (IN.right - IN.left), dy = (IN.down - IN.up);
  if (dx && dy) { dx *= .7071; dy *= .7071; }
  /* 방향 패드를 쓰는 순간 바닥 탭 목적지는 취소 */
  if (dx || dy) { p._tap = null; p._path = null; }
  /* 2026-12-24(5차) — 바닥 탭(클릭) 이동: 걸을 수 있는 칸을 BFS 로 이어 따라간다 */
  let tapUse = false;
  if (!dx && !dy && p._tap) {
    if (!p._path || S.mode !== k) p._path = m7RoomPath(k, p.x, p.y, p._tap.x, p._tap.y);
    if (!p._path) { p._tap = null; }
    else if (!p._path.length) { p._tap = null; p._path = null; }
    else {
      const w = p._path[0];
      const tdx = w.x - p.x, tdy = w.y - p.y, td = Math.hypot(tdx, tdy);
      if (td < 7) { p._path.shift(); }
      else { dx = tdx / td; dy = tdy / td; tapUse = true; }
    }
  }
  let moved = false;
  const px = p.x, py = p.y;
  if (dx) { const nx = p.x + dx * sp * dt; if (roomCanStand(k, nx, p.y)) { p.x = nx; moved = true; } }
  if (dy) {
    let ny = p.y + dy * sp * dt;
    /* 하단 바 바로 위에서 아래로는 더 가지 못한다(위·옆 이동은 막지 않는다) */
    const maxY = feetMax - R.map.dy;
    if (ny > maxY) ny = dy > 0 ? Math.min(p.y, maxY) : ny;
    if (dy < 0 || p.y <= maxY + 0.5) { if (roomCanStand(k, p.x, ny)) { p.y = ny; moved = true; } }
  }
  p.mv = moved;
  if (moved) {
    p.ph = (p.ph + dt * 7.2) % 4;
    if (Math.abs(dx) > Math.abs(dy)) p.dir = dx > 0 ? 'right' : 'left';
    else p.dir = dy > 0 ? 'down' : 'up';
    m7Walk(Math.hypot(p.x - px, p.y - py), dt);
  } else {
    p.ph = 0; m7Walk(0, dt);
    if (tapUse) { p._tap = null; p._path = null; }
  }
  if (S.mode !== k) return;                        /* 기절·층 이동으로 빠져나갔으면 중단 */
  m7CheckPlates(floor);
  /* 가까운 조사 대상 */
  let best = null, bd = 999;
  const tr2 = R.talkR || 150;
  for (const tk of (R.talks || [])) {
    const d = dist(p.x, p.y, tk.at[0], tk.at[1]);
    if (d < tr2 && d < bd) { bd = d; best = tk; }
  }
  p.nearTalk = best;
  p.near = !!best;
  setActDisabled('act', !p.near);
  const lbl = best ? (best.label || T('조사하기', 'Examine')) : T('조사하기', 'Examine');
  if (SCENES[k]._lbl !== lbl) { SCENES[k]._lbl = lbl; setActLabel('act', lbl); }
  m7Sync();
}

function m7Walk(d, dt) {
  const st = m7Ensure();
  if (d > 0) {
    st.walk += d;
    while (st.walk >= 900) {
      st.walk -= 900;
      if (st.torch > 0) {
        st.torch--;
        m7Sync();
        toast(st.torch > 0 ? T('횃불이 줄어든다 — ' + st.torch + ' / ' + st.torchMax, 'The torch burns low — ' + st.torch + ' / ' + st.torchMax)
          : T('횃불이 꺼졌다 — 어둠이 짙어진다', 'The torch is out — darkness closes in'), 1700);
      }
    }
  }
  if (st.torch <= 0) {
    st.drain += dt;
    if (st.drain >= 2.4) { st.drain = 0; m7Damage(2, true); }
  }
}

function m7Damage(n, silent) {
  const st = m7Ensure();
  st.hp = Math.max(0, st.hp - n);
  m7Sync();
  if (st.hp <= 0) m7Collapse();
  else if (!silent) toast(T('체력 -' + n + ' — ' + Math.round(st.hp) + ' / ' + st.hpMax, 'Health −' + n + ' — ' + Math.round(st.hp) + ' / ' + st.hpMax), 1900);
}

function m7Collapse() {
  const st = m7Ensure();
  const lost = Math.min(S.gold, 150);
  S.gold -= lost;
  st.hp = 35; st.torch = Math.max(2, st.torchMax - 3); st.drain = 0; st.dead = 1;
  st.plates = {};                     /* 발판은 다시 눌러야 한다 — 석문은 유지 */
  try { syncHUD(); } catch (e) { }
  closeSheet(); closeDialog();
  toast(T('정신을 잃었다 — 유적 입구로 끌려 나왔다 (금화 -' + lost + ' G)', 'You black out — dragged back to the ruin mouth (−' + lost + ' G)'), 3600);
  fadeTo(() => { m7Sync(); SCENES.sea.enter({ keep: true }); });
}

function m7CheckPlates(floor) {
  const st = m7Ensure(), F = M7FLOOR[floor], p = ROOMST['ruin' + floor];
  if (st.dead) return;
  for (let i = 0; i < F.plates.length; i++) {
    const key = floor + '_' + i, pl = F.plates[i];
    if (st.plates[key]) continue;
    if (p.x > pl[0] - 4 && p.x < pl[0] + 76 && p.y > pl[1] - 2 && p.y < pl[1] + 74) {
      st.plates[key] = 1;
      const n = m7PlatesPressed(floor), total = F.plates.length;
      m7Damage(6, true);
      if (S.mode !== 'ruin' + floor) return;
      toast(T('발판이 움푹 꺼진다 — 체력 -6 · ' + n + ' / ' + total, 'A floor plate sinks — −6 health · ' + n + ' / ' + total), 2100);
      if (n >= total && !st.doors[floor]) {
        st.doors[floor] = 1;
        toast(T('석문의 뱀눈 봉인이 풀린다 — 석문이 열렸다', 'The serpent seal releases — the stone door opens'), 3000);
        m7Hint(T('석문이 열려 있다', 'The stone door stands open'), T('계단이 아래로 이어진다', 'Stairs lead down'));
      } else if (!st.doors[floor]) {
        m7Hint(T('석문이 잠겨 있다', 'The stone door is sealed'), T('발판 ' + (total - n) + '곳이 남았다', (total - n) + ' plate(s) left'));
      }
      m7Sync();
      try { if (window.m9AutoSave) window.m9AutoSave(); } catch (e) { }
      if (st.hp <= 0) return;
    }
  }
}

/* ---------------- 조사하기 ---------------- */
function m7Interact() {
  const k = S.mode;
  if (!/^ruin[123]$/.test(k)) return;
  const floor = +k.replace('ruin', '');
  const p = ROOMST[k], st = m7Ensure(), F = M7FLOOR[floor];
  const tk = p.nearTalk;
  if (!tk) { toast(T('조사할 것이 없다 — 더 가까이 가세요', 'Nothing to examine — step closer')); return; }
  if (tk.id === 'door') return m7Door(floor);
  if (tk.id === 'chest') return m7Chest(floor);
  if (tk.id === 'candle') return m7Candle(floor);
  if (tk.id === 'niche') return m7Niche();
  if (tk.id === 'slab') return m7Slab();
  if (tk.id === 'up') return m7Up(floor);
  if (tk.id === 'altar') return m7AltarSheet();
}

function m7Door(floor) {
  const st = m7Ensure(), F = M7FLOOR[floor];
  if (!st.doors[floor]) {
    const left = F.plates.length - m7PlatesPressed(floor);
    toast(T('석문이 잠겨 있다 — 발판 ' + left + '곳이 남았다', 'The stone door is sealed — ' + left + ' plate(s) left'), 2400);
    m7Hint(T('석문이 잠겨 있다', 'The stone door is sealed'), T('발판 ' + left + '곳이 남았다', left + ' plate(s) left'));
    return;
  }
  const nf = F.downTo;
  toast(T('석문 너머 계단을 내려간다 — 지하 ' + nf + '층', 'You descend past the door — B' + nf), 2200);
  fadeTo(() => m7Enter(nf, { at: M7FLOOR[nf].doorSpawn }));
}

function m7Up(floor) {
  const F = M7FLOOR[floor];
  if (!F.upTo) {
    toast(T('유적 입구로 올라왔다 — 바다가 보인다', 'You climb back out — the sea opens before you'), 2400);
    fadeTo(() => { m7Sync(); SCENES.sea.enter({ keep: true }); });
    return;
  }
  const nf = F.upTo;
  const tp = M7FLOOR[nf].doorSpawn;
  fadeTo(() => m7Enter(nf, { at: nf === 1 ? [512, 270] : tp }));
}

function m7Chest(floor) {
  const st = m7Ensure();
  if (st.chests[floor]) { toast(T('빈 상자다', 'The chest is empty')); return; }
  st.chests[floor] = 1;
  const L = M7_LOOT[floor] || { gold: 120 };
  S.gold += L.gold || 0; try { if (typeof goldWhy === 'function') goldWhy('유적 상자', 'ruin chest'); } catch (e) { }
  if (L.food) S.food = Math.min(foodMax(), (S.food || 0) + L.food);
  if (L.water) S.water = Math.min(waterMax(), (S.water || 0) + L.water);
  let msg = T('상자에서 금화 ' + L.gold + ' G', 'Gold ' + L.gold + ' G from the chest');
  if (L.food) msg += T(' · 식량 +' + L.food, ' · food +' + L.food);
  if (L.water) msg += T(' · 물 +' + L.water, ' · water +' + L.water);
  toast(msg, 2600);
  /* 상자에서 나오는 유물은 일반 유물 — 「뱀눈 인장」은 3층 제단 전용 */
  if (L.relic && typeof m6AddRelic === 'function') {
    const pool = ['astrolabe', 'chart', 'reliquary', 'medal', 'coin'];
    m6AddRelic(pool[rndi(0, pool.length - 1)]);
  }
  try { syncHUD(); } catch (e) { }
  m7MakeTalks(floor);   /* 2026-12-24(6차) — 연 상자는 '빈 상자'로 바뀌어 버튼 라벨이 갱신된다 */
  m7Sync();
  try { if (window.m9AutoSave) window.m9AutoSave(); } catch (e) { }
}

function m7Candle(floor) {
  const st = m7Ensure();
  if (st.candles[floor]) { toast(T('이미 다 탄 촛불이다', 'The candles here are spent')); return; }
  st.candles[floor] = 1;
  const before = st.torch;
  st.torch = Math.min(st.torchMax, st.torch + 2);
  m7Sync();
  const add = st.torch - before;
  toast(add > 0 ? T('촛불을 모아 횃불을 밝혔다 — 횃불 +' + add, 'Candles gathered — torch +' + add)
    : T('횃불이 이미 가득하다', 'Your torch is already full'), 2400);
}

function m7Niche() {
  const st = m7Ensure();
  const first = !st.read.niche;
  st.read.niche = 1;
  say(T('벽감의 석판', 'Slab in the niche'),
    T('감실 안에 기대 선 석판. 뱀눈이 새겨져 있고, 그 아래 글씨가 손끝에 걸린다. 「첫째는 몸을 말고, 셋째는 눈을 감는다. 이름을 말하는 것은 둘째다.」',
      'A slab leans in the niche, a serpent’s eye cut into it. Your fingers find words beneath. “The first coils, the third shuts its eye. It is the second that speaks the name.”'),
    [{ label: T('읽고 물러난다', 'Step back'), icon: null, fn: closeDialog }],
    T('뱀의 계단 · 지하 1층', 'The Serpent’s Stair · B1'));
  if (first) toast(T('수호자의 수수께끼에 대한 단서를 읽었다', 'A clue to the guardian’s riddle'), 2400);
}

function m7Slab() {
  const st = m7Ensure();
  const first = !st.read.slab;
  st.read.slab = 1;
  say(T('바닥의 뱀 문양', 'The serpent carving'),
    T('바닥 한가운데 나선 뱀이 문양. 가운데 청동 눈이 희미하게 빛난다. 「계단을 내려온 자에게만 — 셋째 제단의 둘째 석판이 길을 연다.」',
      'A coiled serpent inlaid in the floor, a brass eye faintly lit at its heart. “To those who came down the stair — the second slab of the third altar opens the way.”'),
    [{ label: T('물러난다', 'Step back'), icon: null, fn: closeDialog }],
    T('뱀의 계단 · 지하 2층', 'The Serpent’s Stair · B2'));
  if (first) toast(T('수호자의 수수께끼에 대한 단서를 읽었다', 'A clue to the guardian’s riddle'), 2400);
}

/* ---------------- 3층 제단 · 「잠든 수호자」 ---------------- */
let M7SEL = null;
function m7AltarSheet(extra) {
  const st = m7Ensure();
  M7SEL = null;
  if (st.solved) return m7AltarDone();
  const sig = ['m7_sigil1', 'm7_sigil2', 'm7_sigil3'];
  const namesKo = ['첫째 계단', '둘째 계단', '셋째 계단'], namesEn = ['First stair', 'Second stair', 'Third stair'];
  const eye = (typeof ASSETS !== 'undefined' && ASSETS.char) ? ASSETS.char.m7_relic_eye : '';
  let h =
    '<div class="m7hd"><span class="k">' + T('유적 · 지하 3층', 'Ruin · B3') + '</span>' +
    '<span class="r">' + T('수호자 조우', 'The guardian stirs') + '</span></div>' +
    '<div class="m7rule"></div>' +
    '<div class="m7tt">' + T('잠든 수호자', 'The Sleeping Guardian') + '</div>' +
    '<div class="m7sub">' + T('뱀의 계단 · 세 번째 제단', 'The Serpent’s Stair · the third altar') + '</div>' +
    '<div class="m7riddle">' + T('「비늘은 열아홉, 눈은 하나.<br>계단을 내려온 자에게만 이름을 말한다.」',
      '“Nineteen scales, a single eye.<br>Only to those who came down the stair does it speak its name.”') + '</div>' +
    '<div class="m7seals">' +
    sig.map((s, i) => '<div class="m7seal" data-seal="' + i + '"><img src="' + ASSETS.char[s] + '" alt="">' +
      '<span>' + T(namesKo[i], namesEn[i]) + '</span></div>').join('') +
    '</div>' +
    '<div class="m7relic"><div class="ic"><img src="' + eye + '" alt=""></div><div class="m7rmain">' +
      '<div class="m7rnm">' + T('뱀눈 인장', 'Serpent-eye seal') + '<i>' + T('미감정', 'unappraised') + '</i></div>' +
      '<div class="m7rmt">' + T('고대 유물 · 감정 <b>200 G</b>', 'Ancient relic · appraisal <b>200 G</b>') + '</div>' +
      '<div class="m7rmt">' + T('추정가 <b>900 G</b> · 뱀의 계단 제단함', 'Estimated <b>900 G</b> · the altar vault of the stair') + '</div>' +
    '</div></div>' +
    '<div class="m7foot"><span>' + T('석판을 짚으면 제단이 답한다', 'Touch a slab — it answers') + '</span>' +
    '<span>' + T('남은 횃불 <b>' + st.torch + '</b>', 'torches left <b>' + st.torch + '</b>') + '</span></div>' +
    '<div id="m7btns" class="m7btns"></div>';
  $('#modalBody').classList.add('m7parch');
  $('#modalBody').innerHTML = h;
  const bb = $('#m7btns');
  m6Btn(bb, T('석판을 짚는다', 'Touch the slab'), m7SealTouch, 'primary');
  m6Btn(bb, T('유물을 챙긴다', 'Take the relic'), () => {
    toast(T('아직 제단이 열리지 않았다 — 석판을 짚어야 한다', 'The altar is still shut — touch a slab first'), 2200);
  }, 'ghost');
  m6Btn(bb, T('물러난다', 'Step back'), () => { closeSheet(); m7Acts(); }, 'ghost');
  document.querySelectorAll('#modalBody .m7seal').forEach(el => {
    el.onclick = () => {
      M7SEL = +el.dataset.seal;
      document.querySelectorAll('#modalBody .m7seal').forEach(x => x.classList.toggle('on', x === el));
    };
  });
  $('#modal').classList.remove('hidden');
}

function m7SealTouch() {
  const st = m7Ensure();
  if (M7SEL == null) { toast(T('먼저 석판 하나를 짚으세요', 'Touch one of the slabs first')); return; }
  if (M7SEL === M7_SEAL_ANSWER) {
    st.solved = 1;
    S.gold += M7_SEAL_GOLD; try { if (typeof goldWhy === 'function') goldWhy('제단 봉인', 'altar seal'); } catch (e) { }
    try { syncHUD(); } catch (e) { }
    try { if (window.m9AutoSave) window.m9AutoSave(); } catch (e) { }
    closeSheet();
    m7Hint(T('제단이 열렸다', 'The altar stands open'), T('뱀눈 인장이 제단함에 있다', 'The seal rests in the vault'));
    m7AltarOpen();
    return;
  }
  st.torch = Math.max(0, st.torch - 1);
  m7Damage(18);
  if (st.hp <= 0) { closeSheet(); return; }
  toast(T('석판이 잘못되었다 — 제단이 쇠못을 뱉는다 (체력 -18 · 횃불 -1)', 'The wrong slab — the altar spits iron (health −18 · torch −1)'), 3000);
  m7AltarSheet(true);
}

function m7AltarOpen() {
  const st = m7Ensure();
  const eye = (typeof ASSETS !== 'undefined' && ASSETS.char) ? ASSETS.char.m7_relic_eye : '';
  const taken = !!st.relic;
  let h =
    '<div class="m7hd"><span class="k">' + T('유적 · 지하 3층', 'Ruin · B3') + '</span>' +
    '<span class="r">' + T('제단이 열렸다', 'The altar opens') + '</span></div>' +
    '<div class="m7rule"></div>' +
    '<div class="m7tt">' + T('뱀의 계단 · 제단함', 'The Serpent’s Stair · vault') + '</div>' +
    '<div class="m7riddle">' + T('둘째 석판이 제단에 닿자, 뱀눈이 돌아간다. 돌이 갈라지며 오래된 금화와 청동 인장 하나가 드러난다.',
      'The second slab meets the altar and the serpent’s eye turns. The stone parts on old coin and a single bronze seal.') + '</div>' +
    '<div class="m7relic"><div class="ic"><img src="' + eye + '" alt=""></div><div class="m7rmain">' +
      '<div class="m7rnm">' + T('뱀눈 인장', 'Serpent-eye seal') + '<i>' + T('미감정', 'unappraised') + '</i></div>' +
      '<div class="m7rmt">' + T('고대 보물 <b>' + M7_SEAL_GOLD + ' G</b> 획득', 'Ancient treasure <b>' + M7_SEAL_GOLD + ' G</b> taken') + '</div>' +
      '<div class="m7rmt">' + T('감정은 세인트 폴 대성당 감정 데스크에서', 'Appraise it at St Paul’s appraisal desk') + '</div>' +
    '</div></div>' +
    '<div id="m7btns" class="m7btns"></div>';
  $('#modalBody').classList.add('m7parch');
  $('#modalBody').innerHTML = h;
  const bb = $('#m7btns');
  if (taken) m6Btn(bb, T('이미 챙겼다', 'Already taken'), () => { closeSheet(); m7Acts(); }, 'ghost');
  else m6Btn(bb, T('유물을 챙긴다', 'Take the relic'), () => {
    st.relic = 1;
    if (typeof m6AddRelic === 'function') m6AddRelic('serpent_seal');
    else { if (!Array.isArray(S.relics)) S.relics = []; S.relics.push({ id: 'serpent_seal', appraised: false }); }
    closeSheet();
    m7Hint(T('제단함이 비었다', 'The vault is empty'), T('감정은 세인트 폴 대성당에서', 'Appraise it at St Paul’s'));
    try { if (window.m9AutoSave) window.m9AutoSave(); } catch (e) { }
    toast(T('뱀눈 인장을 챙겼다 — 세인트 폴 대성당에서 감정할 수 있다', 'Serpent-eye seal taken — appraise it at St Paul’s Cathedral'), 3600);
    m7Acts();
  }, 'primary');
  m6Btn(bb, T('물러난다', 'Step back'), () => { closeSheet(); m7Acts(); }, 'ghost');
  $('#modal').classList.remove('hidden');
}

function m7AltarDone() {
  const st = m7Ensure();
  closeSheet();
  say(T('잠든 수호자', 'The Sleeping Guardian'),
    st.relic
      ? T('제단은 다시 닫혔다. 뱀눈 인장은 그대의 손에 있다. 세인트 폴 대성당의 감정 수사가 값을 매길 것이다.',
        'The altar is sealed again. The serpent-eye seal is yours — the friar at St Paul’s will set its worth.')
      : T('제단이 열린 채로 남아 있다. 청동 인장 하나가 아직 그 자리에 있다.',
        'The altar lies open. A bronze seal still rests in its hollow.'),
    st.relic
      ? [{ label: T('물러난다', 'Step back'), icon: null, fn: closeDialog }]
      : [{ label: T('유물을 챙긴다', 'Take the relic'), icon: null, fn: () => { m7AltarOpen(); } },
        { label: T('물러난다', 'Step back'), icon: null, fn: closeDialog }],
    T('뱀의 계단 · 지하 3층', 'The Serpent’s Stair · B3'));
}

/* ---------------- 유적 지도 ---------------- */
/* 층 데이터에서 바로 도면을 만든다 — 표식이 실제 좌표와 어긋나지 않게 */
function m7PlanFor(floor) {
  const F = M7FLOOR[floor];
  const g = [];
  for (let r = 0; r < 7; r++) g.push(new Array(9).fill('.'));
  for (let c = 0; c < 9; c++) g[0][c] = '#';
  for (let r = 0; r < 7; r++) { g[r][0] = '#'; g[r][8] = '#'; }
  const put = (ch, x, y, force) => {
    let c = m7CellOf(floor, x, y);
    let row = c[0], col = clamp(c[1], 1, 7);
    if (g[row][col] === '#' && !force) return;
    g[row][col] = ch;
  };
  if (F.door) put('D', F.door[0] + 60, 60, true);
  if (F.altarAt) put('A', F.altarAt[0], F.altarAt[1] - 40, true);
  if (F.chest) put('C', F.chest[0] + 24, F.chest[1] + 20);
  (F.plates || []).forEach(pl => put('P', pl[0] + 36, pl[1] + 36));
  if (F.slabAt) put('M', F.slabAt[0], F.slabAt[1] - 30);
  if (F.slabFloorAt) put('n', F.slabFloorAt[0], F.slabFloorAt[1]);
  if (F.upAt) put('S', F.upAt[0], F.upAt[1]);
  return g;
}
function m7CellOf(floor, x, y) {
  const top = floor === 3 ? 560 : 200, span = floor === 3 ? 420 : 540;
  const col = clamp(Math.floor((x - 30) / 74), 0, 8);
  const row = clamp(Math.floor((y - top) / (span / 7)), 0, 6);
  return [row, col];
}
function m7MapSheet(showFloor) {
  const st = m7Ensure();
  const cur = st.floor || 1;
  const view = showFloor || cur;
  const p = ROOMST['ruin' + cur];
  const here = p ? m7CellOf(cur, p.x, p.y) : [6, 4];
  const rows = m7PlanFor(view);
  const F = M7FLOOR[view];
  const doorOpen = !!st.doors[view];
  /* 2026-12-24(5차) — 퀘스트 목표 칸(🎯): 지금 씬이 이 층을 목적으로 하면 석문(1·2층)·제단(3층)에 표시 */
  let goalCell = null;
  try {
    const qsc = (typeof M9 !== 'undefined' && M9 && M9.started && typeof m9Scene === 'function') ? m9Scene(M9.beat) : null;
    const qat = qsc ? String(qsc.at || '') : '';
    if (qat === 'ruin' + view) {
      if (view === 3 && F.altarAt) goalCell = m7CellOf(view, F.altarAt[0], F.altarAt[1] - 40);
      else if (F.door) goalCell = m7CellOf(view, F.door[0] + 60, 60);
    }
  } catch (e) { }
  let cells = '';
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < 9; c++) {
      const ch = rows[r][c] || '#';
      let cls = 'm7c' + (ch === '#' ? ' w' : '');
      let mk = '';
      if (ch === 'P') {
        const idx = F.plates.findIndex(pl => {
          const cell = m7CellOf(view, pl[0] + 36, pl[1] + 36);
          return cell[0] === r && cell[1] === c;
        });
        const on = idx >= 0 && st.plates[view + '_' + idx];
        mk = '<i class="mk plate' + (on ? ' on' : '') + '"></i>';
      } else if (ch === 'C') mk = '<i class="mk chest' + (st.chests[view] ? ' off' : '') + '"></i>';
      else if (ch === 'D') mk = '<i class="mk door' + (doorOpen ? ' on' : '') + '"></i>';
      else if (ch === 'S') mk = '<i class="mk stair"></i>';
      else if (ch === 'A') mk = '<i class="mk altar"></i>';
      else if (ch === 'M') mk = '<i class="mk med"></i>';
      else if (ch === 'n') mk = '<i class="mk niche"></i>';
      if (view === cur && r === here[0] && c === clamp(here[1], 1, 7)) mk += '<i class="mk me"></i>';
      if (goalCell && r === goalCell[0] && c === clamp(goalCell[1], 1, 7)) mk += '<i class="mk goal">🎯</i>';
      cells += '<div class="' + cls + '">' + mk + '</div>';
    }
  }
  const left = F.plates ? F.plates.length - m7PlatesPressed(view) : 0;
  const legend =
    '<div class="m7lg"><span><i class="mk me"></i>' + T('현재 위치', 'You are here') + '</span>' +
    '<span><i class="mk plate"></i>' + T('발판', 'Plate') + '</span>' +
    '<span><i class="mk chest"></i>' + T('상자', 'Chest') + '</span>' +
    '<span><i class="mk door"></i>' + T('석문', 'Door') + '</span>' +
    '<span><i class="mk stair"></i>' + T('계단', 'Stairs') + '</span>' +
    (view === 3 ? '<span><i class="mk altar"></i>' + T('제단', 'Altar') + '</span>' : '') +
    (goalCell ? '<span><i class="mk goal">🎯</i>' + T('퀘스트 목표', 'Quest goal') + '</span>' : '') + '</div>';
  let state;
  if (view === 3) state = st.solved ? T('제단이 열렸다 · 수호자의 봉인 풀림', 'Altar opened · the guardian’s seal is broken')
    : T('제단이 잠겨 있다 · 석판 3장', 'Altar sealed · three slabs');
  else state = doorOpen ? T('석문 해제 — 아래층으로 내려갈 수 있다', 'Door open — stairs lead down')
    : T('석문 잠김 — 발판 ' + left + '곳이 남았다', 'Door sealed — ' + left + ' plate(s) left');
  let h =
    '<div class="m7hd"><span class="k">' + T('유적 지도', 'Ruin map') + '</span><span class="r">' + m7FloorName(view) + '</span></div>' +
    '<div class="m7rule"></div>' +
    '<div class="m7tabs">' + [1, 2, 3].map(f => '<button class="m7tab' + (f === view ? ' on' : '') + '" data-f="' + f + '">' +
      T('지하 ' + f + '층', 'B' + f) + '</button>').join('') + '</div>' +
    '<div class="m7plan">' + cells + '</div>' +
    /* 2026-12-24(5차) — 실내(유적) 지도에서는 핀으로 이동할 수 없는 이유를 알려 준다 */
    '<div class="m7note">🏠 ' + T('실내(유적) 지도에서는 핀으로 이동할 수 없습니다 — 방을 직접 걸어가세요. (지도의 🎯 = 지금 퀘스트 목표)', 'Indoors (ruins): the map cannot walk you — use the floor directly. (🎯 = current quest goal)') + '</div>' +
    legend +
    '<div class="m7state">' + state + '</div>' +
    '<div class="m7foot"><span>' + T('횃불 <b>' + st.torch + ' / ' + st.torchMax + '</b> · 체력 <b>' + Math.round(st.hp) + ' / ' + st.hpMax + '</b>',
      'Torch <b>' + st.torch + ' / ' + st.torchMax + '</b> · Health <b>' + Math.round(st.hp) + ' / ' + st.hpMax + '</b>') + '</span></div>' +
    '<div id="m7btns" class="m7btns"></div>';
  $('#modalBody').classList.add('m7parch');
  $('#modalBody').innerHTML = h;
  const bb = $('#m7btns');
  m6Btn(bb, T('닫기', 'Close'), () => { closeSheet(); m7Acts(); }, 'ghost');
  document.querySelectorAll('#modalBody .m7tab').forEach(el => {
    el.onclick = () => m7MapSheet(+el.dataset.f);
  });
  $('#modal').classList.remove('hidden');
}

/* ---------------- 그리기 ---------------- */
function m7Draw(floor, t) {
  const k = 'ruin' + floor, R = ROOMS[k], p = ROOMST[k], F = M7FLOOR[floor], st = m7Ensure();
  const pad = ROOMCFG.psc;
  const bgi = IMG[R.bg];
  const dy0 = R.map.dy;
  ctx.fillStyle = '#05070c'; ctx.fillRect(0, 0, CW, CH);
  if (bgi && bgi.complete) {
    ctx.drawImage(bgi, 0, dy0, 720, F.artH);
  }
  /* 아트 아래 남는 화면 — 방 바닥 톤으로 마감 (roomDraw와 같은 방식) */
  const extra = (CH - 286) - (dy0 + F.artH);
  if (extra > 0) {
    ctx.fillStyle = 'rgb(58,54,50)';
    ctx.fillRect(0, dy0 + F.artH, 720, extra);
    const eg = ctx.createLinearGradient(0, dy0 + F.artH, 0, dy0 + F.artH + extra);
    eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(.5, 'rgba(5,4,4,.42)'); eg.addColorStop(1, 'rgba(4,4,5,.72)');
    ctx.fillStyle = eg; ctx.fillRect(0, dy0 + F.artH, 720, extra);
  }
  /* 촛불 일렁임 */
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const L of (R.flick || [])) {
    const f = L[3] * (.75 + Math.sin(t * 2.4 + L[0]) * .25);
    const cx = rmX(R, L[0]), cy = rmY(R, L[1]), r = L[2];
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, 'rgba(255,190,110,' + f.toFixed(3) + ')');
    g.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  ctx.restore();

  const items = [];
  const push = (y, f) => items.push({ y: y, f: f });
  /* 석문 — 열리면 안쪽이 뚫린 문 */
  if (st.doors[floor]) {
    const di = IMG['p.m7_door_open'];
    if (di && di.complete) push(dy0 + F.door[1] + F.door[3] - 4, () => ctx.drawImage(di, F.door[0], dy0 + F.door[1], F.door[2], F.door[3]));
  }
  /* 밟힌 발판 */
  const pi = IMG['p.m7_plate_on'];
  F.plates.forEach((pl, i) => {
    if (!st.plates[floor + '_' + i] || !pi || !pi.complete) return;
    push(dy0 + pl[1] + 70, () => ctx.drawImage(pi, pl[0], dy0 + pl[1], 72, 72));
  });
  /* 보물상자 */
  if (F.chest) {
    const key = st.chests[floor] ? 'p.m7_chest_open' : 'p.chest';
    const ci = IMG[key], cm = MET[key] || { w: 48, h: 42 };
    if (ci && ci.complete) push(dy0 + F.chest[1] + 42, () => {
      const cw = cm.w || 48, chh = cm.h || 42;
      shadowEllipse(F.chest[0] + 24, dy0 + F.chest[1] + 40, 25, 5, .35);
      ctx.drawImage(ci, F.chest[0], dy0 + F.chest[1] + 42 - chh, cw, chh);
    });
  }
  /* 플레이어 */
  const wf = p.mv ? heroWalkKey((p.dir === 'left' || p.dir === 'right' ? 'side' : p.dir), Math.floor(p.ph))
    : heroIdleKey((p.dir === 'left' || p.dir === 'right' ? 'side' : p.dir));
  const im = IMG[wf];
  if (im && im.complete) {
    const w = 36 * pad, h = 54 * pad;
    const cx = rmX(R, p.x), cy = rmY(R, p.y);
    push(cy, () => {
      shadowEllipse(cx, cy - 1, w * .30, 5, .34);
      const x = cx - w / 2, y = cy - h + (p.mv && Math.floor(p.ph) % 2 ? 1 : 0);
      if (p.dir === 'left') {
        ctx.save(); ctx.translate(x + w / 2, 0); ctx.scale(-1, 1); ctx.translate(-(x + w / 2), 0);
        ctx.drawImage(im, x, y, w, h); ctx.restore();
      } else ctx.drawImage(im, x, y, w, h);
    });
  }
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.f();

  /* 횃불 시야 — 횃불이 줄면 시야가 좁아지고 어두워진다 */
  const tt = clamp(st.torch / st.torchMax, 0, 1);
  const r = 620 - 360 * (1 - tt);
  const cx = rmX(R, p.x), cy = rmY(R, p.y) - 40;
  const g = ctx.createRadialGradient(cx, cy, r * .30, cx, cy, r);
  g.addColorStop(0, 'rgba(3,4,7,0)');
  g.addColorStop(.68, 'rgba(3,4,7,' + (0.06 + 0.20 * (1 - tt)).toFixed(3) + ')');
  g.addColorStop(1, 'rgba(2,3,5,' + (0.34 + 0.44 * (1 - tt)).toFixed(3) + ')');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 720, CH);

  /* 조사 표식 */
  if (p.near && p.nearTalk && p.nearTalk.head) bubble(rmX(R, p.nearTalk.head[0]), rmY(R, p.nearTalk.head[1]) - 10);
}

/* ---------------- 인계: 대양에서 유적 상륙 ---------------- */
function m7RuinChartInfo(box) {
  const RU = M7_RUIN, d = Math.hypot(RU.x - SEA.ship.x, RU.y - SEA.ship.y);
  let html = '<p><b class="gold">' + T(RU.ko, RU.en) + '</b> · <span style="color:#a99a76">' + T(RU.subKo, RU.subEn) + '</span></p>';
  /* 2026-12-23(4차) — 거리 계산을 자동항해·해도와 같은 단일 함수(seaTripEstimate: 실제 해로 ÷ 6)로 통일 */
  /* 2026-12-24(7차) — 거리 계산 단일 함수(seaNmRounded → seaTripEstimate)만 쓴다 */
  let lg = (typeof seaNmRounded === 'function') ? seaNmRounded(SEA.ship.x, SEA.ship.y, RU.dx != null ? RU.dx : RU.x, RU.dy != null ? RU.dy : RU.y) : Math.round(d / 6);
  try { if (typeof seaTripEstimate === 'function') lg = seaTripEstimate({ id: 'serpent', dx: RU.dx != null ? RU.dx : RU.x, dy: RU.dy != null ? RU.dy : RU.y, x: RU.x, y: RU.y }).leagues; } catch (e) { }
  html += '<p style="font-size:calc(var(--u)*25);color:#a99a76">' + T('거리 ' + lg + ' 해리 · 유적 · 지하 3층', lg + ' nm · a ruin, three levels deep') + '</p>';
  box.innerHTML = html + '<div style="height:calc(var(--u)*8)"></div>';
  const btn = document.createElement('button');
  btn.className = 'btn primary';
  const sailing = SEA.auto && SEA.target === RU;
  btn.textContent = sailing ? T('🧭 자동항해 중 — 해제', '🧭 Sailing — cancel') : T('🧭 이 유적으로 자동항해', '🧭 Sail to the ruin');
  btn.onclick = () => {
    if (sailing) { setAutoSail(null); closeSheet(); return; }
    setAutoSail(RU);
    closeSheet();
    if (S.mode !== 'sea') toast(T(RU.ko + ' 으로 가는 항로를 잡았습니다 — 출항하면 자동항해합니다', 'Course set for the ruin — sail and it takes you there'));
  };
  box.appendChild(btn);
}

function m7FromSea() {
  if (!M7_RUIN.seen) M7_RUIN.seen = true;
  toast(T('유적 「뱀의 계단」에 상륙한다', 'Landing at the ruin, the Serpent’s Stair'), 2400);
  /* 2026-12-23(4차) — 예전 [600,690](계단 구멍 한가운데) → [470,780](walk 아래 끝 밖 → 완전 고정)을 거쳐
     계단 구멍 왼쪽 바닥이면서 walk 안인 [430,700] 으로 내려 세운다. */
  fadeTo(() => m7Enter(1, { at: M7FLOOR[1].spawn }));
}

/* =========================================================================
   2026-12-24(5차) — 유적 방 바닥 탭(클릭) 이동
   · 유적에서는 방향 패드·WASD·방향키에 더해 캔버스의 걸을 수 있는 바닥을 누르면
     그 자리까지 BFS 경로로 걸어간다. 수동 입력(방향 패드·키)이 들어오면 즉시 취소.
   ========================================================================= */
function m7RoomPath(k, sx, sy, tx, ty) {
  const R = ROOMS[k];
  if (!R) return null;
  /* 목적지가 못 서는 자리면 가장 가까운 설 수 있는 칸으로 */
  const G = 12, cols = Math.ceil(CW / G), rows = Math.ceil(CH / G);
  const cellOk = (c, r) => { const x = (c + 0.5) * G, y = (r + 0.5) * G; return roomCanStand(k, x, y) && y + R.map.dy <= m7FeetMax(); };
  let tc = clamp(Math.floor(tx / G), 0, cols - 1), tr = clamp(Math.floor(ty / G), 0, rows - 1);
  if (!cellOk(tc, tr)) {
    let best = null, bd = 1e9;
    for (let r = Math.max(0, tr - 8); r <= Math.min(rows - 1, tr + 8); r++)
      for (let c = Math.max(0, tc - 8); c <= Math.min(cols - 1, tc + 8); c++)
        if (cellOk(c, r)) { const d = Math.hypot(c - tc, r - tr); if (d < bd) { bd = d; best = [c, r]; } }
    if (!best) return null;
    tc = best[0]; tr = best[1];
  }
  const sc = clamp(Math.floor(sx / G), 0, cols - 1), sr = clamp(Math.floor(sy / G), 0, rows - 1);
  const idx = (c, r) => r * cols + c;
  const prev = new Int32Array(cols * rows).fill(-2);
  const q = [idx(sc, sr)]; prev[idx(sc, sr)] = -1;
  let found = -1;
  for (let head = 0; head < q.length && found < 0; head++) {
    const cur = q[head], c = cur % cols, r = (cur / cols) | 0;
    if (Math.abs(c - tc) <= 1 && Math.abs(r - tr) <= 1) { found = cur; break; }
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const cc = c + dc, rr = r + dr;
      if (cc < 1 || rr < 1 || cc >= cols - 1 || rr >= rows - 1) continue;
      const ni = idx(cc, rr);
      if (prev[ni] !== -2 || !cellOk(cc, rr)) continue;
      prev[ni] = cur; q.push(ni);
    }
  }
  if (found < 0) return null;
  const pts = [];
  let cur = found;
  while (cur >= 0 && prev[cur] !== -1) { pts.push({ x: (cur % cols + 0.5) * G, y: (((cur / cols) | 0) + 0.5) * G }); cur = prev[cur]; }
  pts.reverse();
  /* 같은 방향으로 이어지는 칸은 건너뛰어 경유점을 줄인다 */
  const out = [];
  for (let i = 0; i < pts.length; i += 2) out.push(pts[i]);
  if (pts.length && (out.length === 0 || out[out.length - 1] !== pts[pts.length - 1])) out.push(pts[pts.length - 1]);
  return out;
}
(function bindM7TapMove() {
  if (typeof cv === 'undefined' || !cv) return;
  cv.addEventListener('pointerdown', e => {
    const k = S.mode || '';
    if (!/^ruin[123]$/.test(k)) return;
    if ((typeof M9 !== 'undefined' && M9 && (M9.on || M9.dv))) return;
    if (document.querySelector('.modal:not(.hidden)')) return;
    const R = ROOMS[k], p = ROOMST[k];
    if (!R || !p) return;
    const q = cvToLogical(e);
    p._tap = { x: q.x, y: q.y - R.map.dy };
    p._path = null;
  }, { passive: true });
})();
