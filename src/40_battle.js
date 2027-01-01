/* ---- battle — M5 해전 : 턴제 지휘(포격·백병전·회피·도주) · 나포 · 현상금 ---- */
/* =========================================================================
   『바다를 건너는 시간』 해전 — 16비트 바다 · 커스텀 함선 · 4개 선택지
   · 내 배 : M4 shipLookCanvas(도색·돛 문양·선수상·깃발) + 5클래스 체급 + shipGunBonus()
   · 적선 : 해적 슬루프/브리그/갤리온 · 현상수배 두목 · 호송 상선 · 왕실 순찰대
   · 4선택지 : ① 포격(일제사격/집중포화 × 4탄종) ② 백병전(접현) ③ 회피 기동 ④ 도주
   · 나포 : 항복 시 ① 약탈 후 침몰 ② 조선소 매각 ③ 빈 선박 슬롯 등록·갈아타기
   · 패배 : 전 재산 삭제 대신 근해 항구 표류 + 수리비·화물 30% 손실
   ========================================================================= */
const BAT = {
  P: null, E: null, balls: [], fx: [], over: false, result: null,
  arena: { w: 1500, h: 1500 }, cam: { cx: 750, cy: 750, s: 1 }, t: 0, shake: 0,
  turn: 0, state: 'idle', lock: 0, pending: null, log: [], banner: 0,
  fireMode: 'volley', ammo: 'ball', ammoN: {}, seed: 1, rng: null,
  pirate: null, enemyDef: null, enemyName: { ko: '', en: '' }, enemyLabel: '',
  lastFlee: null, lastFire: null, lastBoard: null, captureInfo: null, test: null,
  /* 1.0.9 — 해전 손맛 개편: 적 행동 예고 · 조준 타이밍 1탭 · 자동 토글 · 히트스톱 */
  enemyIntent: null, intentBlocked: false, timing: null, hitstop: 0, auto: false, lastTiming: null,
  /* 1.1.29 final (#50 · 사용자 확정) — 긴급 수리: 전투당 최대 1회 · 선체 30% 회복 */
  repairLeft: 1,
};
const BAT_REPAIR_MAX = 1, BAT_REPAIR_RATE = 0.30;   /* 1회 · hullMax 대비 30% 회복 */
const BAT_AUTO_KEY = 'cac.batAuto';
function batAutoLoad() {
  try { return localStorage.getItem(BAT_AUTO_KEY) === '1'; } catch (e) { return false; }
}
function batAutoOn() { return !!BAT.auto; }
function batSetAuto(on) {
  BAT.auto = !!on;
  try { localStorage.setItem(BAT_AUTO_KEY, BAT.auto ? '1' : '0'); } catch (e) { }
  batUpdateCmd();
  try { toast(T(BAT.auto ? '자동 사격 ON — 조준 없이 바로 유효타(×1.0)' : '자동 사격 OFF — 직접 조준해 일제 정타를 노리세요',
    BAT.auto ? 'Auto fire ON — fires at once for a good hit (×1.0)' : 'Auto fire OFF — time the shot yourself for a perfect hit'), 1900); } catch (e) { }
  return BAT.auto;
}
function batToggleAuto() { return batSetAuto(!BAT.auto); }
const BSAFE_FALLBACK = { l: 56, r: 56, t: 150, b: 320, seaT: 150 + 126 };
const SHIP_HW = 96, SHIP_HH = 128;   // 함선 반폭/반높이(여유 포함 · 옛 회전 스프라이트 기준)
/* 1.1.28 — 상단 HUD 아래 캔버스 UI 띠(턴 배너 sf.t+6..50 · 거리 게이지 56..72 · 예고 배지 78..114 + 화살촉 9)를 비운
   '바다'의 위쪽 경계. seaT = sf.t + BAT_TOP_UI. (원거리에서 적선이 배너·게이지·배지 뒤에 숨던 문제) */
const BAT_TOP_UI = 126;

/* 해전 안전 영역 — 상단 HUD · 하단 지휘 패널(#batcmd)을 실측해 비운다 */
function batSafe() {
  try {
    const st = document.getElementById('stage');
    const bc = document.getElementById('batcmd');
    const bh = document.getElementById('bathud');
    const sw = st ? st.getBoundingClientRect().width : 720;
    const k = sw > 0 ? (sw / CW) : 1;
    const hb = (bc && !bc.classList.contains('hidden')) ? (bc.getBoundingClientRect().height / k) : 270;
    const ht = bh ? (bh.getBoundingClientRect().height / k) : 120;
    const t = Math.max(140, ht + 16);
    return { l: 56, r: 56, t: t, seaT: t + BAT_TOP_UI, b: Math.max(260, hb + 24) };
  } catch (e) { return BSAFE_FALLBACK; }
}
/* 1.1.28 — 8방향 선박(2×)은 anchor(용골) 위로 2×ay 만큼 솟는다(전열함 254px · 프리깃 190px · 바르크 142px).
   카메라가 '두 배 전체'를 안전한 바다 영역 안에 넣으려면 스프라이트 실측 여백(anchor 기준 위/아래/좌/우)이 필요하다. */
const BAT_EXT_LEGACY = { up: SHIP_HH, down: SHIP_HH, left: SHIP_HW, right: SHIP_HW };
const _BAT_EXT = {};
function batShipExt(sh, isP) {
  try {
    const cls = isP ? (sh.cls || shipClassNow()) : ((sh.def && sh.def.capClass) || 'bark');
    const c = SHIP_BY_KEY[cls] || SHIP_BY_KEY.caravel;
    if (!c || typeof ship8IsReady !== 'function' || !ship8IsReady(c.key, ship8DirFromAngle(sh.a))) return BAT_EXT_LEGACY;
    let e = _BAT_EXT[c.key];
    if (!e) {
      const cd = (typeof SHIP8_DATA !== 'undefined' && SHIP8_DATA.classes) ? SHIP8_DATA.classes[c.key] : null;
      if (cd && cd.frames) {
        let w = 0, h = 0, ay = 0, ax = 0, ar = 0;
        for (const d in cd.frames) {
          const f = cd.frames[d];
          if (f.h > h) h = f.h; if (f.ay > ay) ay = f.ay;
          if (f.w > w) w = f.w; if (f.ax > ax) ax = f.ax;
          if (f.w - f.ax > ar) ar = f.w - f.ax;
        }
        if (w > 0 && h > 0) e = _BAT_EXT[c.key] = { up: ay * 2 + 4, down: (h - ay) * 2 + 4, left: ax * 2 + 4, right: ar * 2 + 4 };
      }
    }
    return e || BAT_EXT_LEGACY;
  } catch (err) { return BAT_EXT_LEGACY; }
}
function batCamMid() {
  const sf = batSafe();
  const top = (sf.seaT != null ? sf.seaT : sf.t + BAT_TOP_UI);
  return { x: (sf.l + (CW - sf.r)) / 2, y: (top + (CH - sf.b)) / 2 };
}
/* 적선 박스 + 황금 조준 링(반지름 96)까지 포함한다 — 링도 안전한 바다 영역 안에 들어오게 */
function batEnemyExt() {
  const e = batShipExt(BAT.E, false);
  return { up: Math.max(e.up, 100), down: Math.max(e.down, 100), left: Math.max(e.left, 100), right: Math.max(e.right, 100) };
}
function relAngle(toA, fromA) { return ((toA - fromA + Math.PI * 3) % TAU) - Math.PI; }

/* 두 함선(스프라이트 전체 박스)이 모두 안전한 바다 영역에 들어오는 축소율 */
function batFitScale() {
  const P = BAT.P, E = BAT.E;
  if (!P || !E) return 1;
  const sf = batSafe();
  const top = (sf.seaT != null ? sf.seaT : sf.t + BAT_TOP_UI);
  const pe = batShipExt(P, true), ee = batEnemyExt();
  const x0 = Math.min(P.x - pe.left, E.x - ee.left);
  const x1 = Math.max(P.x + pe.right, E.x + ee.right);
  const y0 = Math.min(P.y - pe.up, E.y - ee.up);
  const y1 = Math.max(P.y + pe.down, E.y + ee.down);
  const availW = CW - sf.l - sf.r;
  const availH = Math.max(120, CH - top - sf.b);
  const sx = availW / Math.max(1, x1 - x0), sy = availH / Math.max(1, y1 - y0);
  return clamp(Math.min(sx, sy, 1) * .97, .30, 1);
}
function batCam(dt) {
  if (!BAT.P || !BAT.E) return;
  const P = BAT.P, E = BAT.E, A = BAT.arena;
  const k = dt ? Math.min(1, dt * 5) : 1;
  const sf = batSafe();
  const top = (sf.seaT != null ? sf.seaT : sf.t + BAT_TOP_UI);
  const pe = batShipExt(P, true), ee = batEnemyExt();
  const tx = clamp((P.x + E.x) / 2, 0, A.w);
  const ty = clamp((P.y + E.y) / 2, 0, A.h);
  const ts = batFitScale();
  BAT.cam.cx = lerp(BAT.cam.cx, tx, k);
  BAT.cam.cy = lerp(BAT.cam.cy, ty, k);
  BAT.cam.s = lerp(BAT.cam.s, ts, dt ? Math.min(1, dt * 3.2) : 1);
  /* 어떤 순간에도 두 배(스프라이트 전체)가 안전한 바다 영역 안에 있도록 카메라 중심을 강제 보정 */
  const sg = BAT.cam.s || 1;
  const hw = (CW - sf.l - sf.r) / 2 / sg, hh = Math.max(60, (CH - top - sf.b) / 2) / sg;
  const xlo = Math.max(P.x - hw + pe.right, E.x - hw + ee.right);
  const xhi = Math.min(P.x + hw - pe.left, E.x + hw - ee.left);
  BAT.cam.cx = (xlo <= xhi) ? clamp(BAT.cam.cx, xlo, xhi) : (xlo + xhi) / 2;
  const ylo = Math.max(P.y - hh + pe.down, E.y - hh + ee.down);
  const yhi = Math.min(P.y + hh - pe.up, E.y + hh - ee.up);
  BAT.cam.cy = (ylo <= yhi) ? clamp(BAT.cam.cy, ylo, yhi) : (ylo + yhi) / 2;
}

function startBattle(pirate) {
  /* 페이드 중 매 프레임 다시 호출되어 페이드가 끝나지 않던 문제 방지 */
  if (SCENES.battle._pending) return;
  SCENES.battle._pending = true;
  fadeTo(() => { SCENES.battle._pending = false; SCENES.battle.enter(pirate); });
}

/* ---------------- 난수 · 기록 · 예약 ---------------- */
function batSetSeed(seed) {
  BAT.seed = (seed == null ? ((Date.now() & 0x7fffffff) || 1) : seed) >>> 0;
  BAT.rng = mulberry(BAT.seed || 1);
}
function batRand(a, b) {
  const r = BAT.rng ? BAT.rng() : Math.random();
  return (a == null) ? r : a + (b - a) * r;
}
function bLog(ko, en) {
  BAT.log.push({ ko: ko, en: en });
  if (BAT.log.length > 6) BAT.log.shift();
}
function batSchedule(pending, lock) { BAT.pending = pending; BAT.lock = lock; }

/* ---------------- 적 함선 정의 정리 ---------------- */
function batDefFromType(kind) {
  const b = BAT_ENEMY_TYPES[kind] || BAT_ENEMY_TYPES.sloop;
  return { kind: b.kind, ko: b.ko, en: b.en, hullMax: b.hull, crewMax: b.crew,
    gun: b.gun, speed: b.speed, evade: b.evade, acc: b.acc, shots: b.shots, reloadTurns: b.reload,
    sailMax: b.sailHp, prize: b.prize, loot: b.loot.slice(), board: b.board, capClass: b.capClass,
    look: b.look, trait: b.trait || null, bountyId: null, short: b.short || null };   /* 10차 — 전투 HUD 한 줄 이름표(있으면) */
}
function batDefFromWanted(w) {
  return { kind: w.kind, ko: m5WantedPosterName(w, 'ko'), en: m5WantedPosterName(w, 'en'),
    hullMax: w.hull, crewMax: w.crew, gun: w.gun, speed: w.speed, evade: w.evade, acc: w.acc,
    shots: w.shots, reloadTurns: w.reload, sailMax: w.sailHp, prize: w.prize, loot: w.loot.slice(),
    board: w.board, capClass: w.capClass, look: w.look, trait: null, bountyId: w.id, wanted: w };
}
function batResolveTarget(target) {
  if (!target) return { def: batDefFromType('sloop'), pirate: null };
  if (target.testKind) return { def: batDefFromType(target.testKind), pirate: null, test: true };
  if (target.testWanted) {
    const w = m5WantedById(target.testWanted);
    if (w) return { def: batDefFromWanted(w), pirate: null, test: true };
  }
  if (target.wantedId) {
    const w = m5WantedById(target.wantedId);
    if (w) return { def: batDefFromWanted(w), pirate: target };
  }
  if (target.kind && BAT_ENEMY_TYPES[target.kind]) return { def: batDefFromType(target.kind), pirate: target };
  return { def: batDefFromType('sloop'), pirate: target };
}

/* 2026-12-23(4차) — 해전 거리에도 단위(해리/nm)를 붙인다. 바다 거리와 같은 환산(6px = 1해리) */
/* 2026-12-24(5차) — 해전 거리는 바다 거리(해리)와 다른 전장 단위로: 1 전투 칸 = 50px */
function batDistTxt(d) { const n = Math.max(1, Math.round((d || 0) / 50)); return T(n + '칸', n + ' tiles'); }
/* ---------------- 초기화 ---------------- */
function batInit(target, opt) {
  const o = opt || {};
  if (typeof m5InitState === 'function') m5InitState();
  const res = batResolveTarget(target);
  const def = res.def, pirate = res.pirate;
  BAT.t = 0; BAT.turn = 1; BAT.state = 'choose'; BAT.lock = 0; BAT.pending = null;
  BAT.balls = []; BAT.fx = []; BAT.over = false; BAT.result = null; BAT.log = []; BAT.shake = 0; BAT.banner = 0;
  BAT.fireMode = 'volley'; BAT.ammo = 'ball'; BAT.ammoN = {};
  for (const a of BAT_AMMO) BAT.ammoN[a.id] = a.start;
  BAT.evadeNext = false; BAT.lastFlee = null; BAT.lastFire = null; BAT.lastBoard = null; BAT.captureInfo = null;
  BAT.escorts = []; BAT.trail = []; BAT.lastSupport = null;
  /* 1.0.9 — 예고·조준 타이밍·자동 토글 상태 초기화 (자동 토글 설정은 localStorage 유지) */
  BAT.enemyIntent = null; BAT.intentBlocked = false; BAT.timing = null; BAT.hitstop = 0; BAT.lastTiming = null;
  BAT.repairLeft = BAT_REPAIR_MAX;
  BAT.auto = batAutoLoad();
  BAT.pirate = pirate; BAT.test = res.test ? target : null; BAT.enemyDef = def;
  /* 2026-12-23(4차) — 스토리 해전(해전에서 물러설 수 없다)은 도주 자체를 막는다:
     도주 성공 → 「해전에서 물러설 수 없다」 배너가 동시에 뜨는 모순을 없앤다 */
  try { BAT.story = !!(typeof M9 !== 'undefined' && M9 && M9.awaitBattle); } catch (e) { BAT.story = false; }
  batSetSeed(o.seed);

  /* 내 배 — 5클래스 체급(hullMax·speed) + M4 개조(포문·무장) */
  const cls = shipClassNow();
  const cb = SHIP_CLASS_BATTLE[cls] || SHIP_CLASS_BATTLE.caravel;
  const gunsMod = (typeof shipGunBonus === 'function') ? shipGunBonus(cls) : 0;
  if (S.hull == null) S.hull = S.hullMax || 520;
  if (S.hullMax == null) S.hullMax = 520;
  if (S.sailHp == null) S.sailHp = S.sailMax || 200;
  if (S.sailMax == null) S.sailMax = 200;
  const crewMax = cb.crew;
  const crew = S.crew == null ? crewMax : Math.max(1, Math.min(crewMax, Math.round(S.crew)));
  const spd = (typeof shipSpeedFactor === 'function') ? shipSpeedFactor() : (cb.speed || 1);
  const classSpd = (SHIP_BY_KEY[cls] || { speed: 1 }).speed || 1;
  BAT.P = {
    x: 560, y: 980, a: -Math.PI / 2, cls: cls,
    hull: Math.max(1, Math.round(S.hull)), hullMax: S.hullMax,
    crew: crew, crewMax: crewMax,
    sailHp: Math.max(0, Math.round(S.sailHp)), sailMax: S.sailMax,
    reload: 0, reloadMax: Math.max(1, cb.reload - (gunsMod >= 0.20 ? 1 : 0)),
    /* 2026-12-20 — 식량·물 0 상태면 선원이 기진맥진해 포격·접현 전투력 하락 (1.1.29 #12: 단계별) */
    gun: cb.gun * (1 + gunsMod) * ((typeof seaStarveBattleMul === 'function') ? seaStarveBattleMul() : ((typeof storesEmpty === 'function' && storesEmpty()) ? 0.7 : 1)), gunsMod: gunsMod,
    starve: (typeof storesEmpty === 'function' && storesEmpty()) ? 1 : 0,
    evade: clamp(cb.evade + Math.max(0, spd - classSpd) * 0.25, 0.03, 0.40),
    speedMul: spd, boardMul: cb.board * (1 + (typeof m6BoardBonus === 'function' ? m6BoardBonus() : 0)) * ((typeof seaStarveBattleMul === 'function') ? seaStarveBattleMul() : ((typeof storesEmpty === 'function' && storesEmpty()) ? 0.7 : 1)), turnMul: cb.turn,
    evadeNext: false, maneuver: false, burn: 0, counterReady: false
  };
  /* 2026-12-21 — 권역 전용 4척 기함 특수기·패시브 초기화 (65_regional_ships.js) */
  if (typeof regOnBatInit === 'function') { try { regOnBatInit(); } catch (e) { } }
  /* 적선 */
  BAT.E = {
    x: 900, y: 920, a: -Math.PI / 2,
    hull: def.hullMax, hullMax: def.hullMax,
    crew: def.crewMax, crewMax: def.crewMax,
    sailHp: def.sailMax, sailMax: def.sailMax,
    reload: 0, burnTurns: 0, surrendered: false, def: def
  };
  /* M6 — 함대 호위선·거리·진로 초기화 */
  BAT.P.x = 700; BAT.P.y = 1000;
  BAT.escorts = (typeof fleetBattleEscorts === 'function') ? fleetBattleEscorts(BAT.P) : [];
  BAT.dist = 760; BAT.tdist = 760;
  BAT.bearing = BAT.tbearing = -Math.PI / 2 - 0.30;
  BAT.P.a = BAT.P.ta = BAT.bearing + Math.PI / 2;
  BAT.E.a = BAT.E.ta = BAT.bearing - Math.PI / 2;
  batFormation(0);
  batRollEnemyIntent();   /* 1.0.9 — 이번 턴 적이 할 일을 미리 정해 배지로 예고 */
  BAT.enemyName = { ko: def.ko, en: def.en };
  bLog('적선 발견! ' + def.ko + ' — 제 1 턴, 명령을 고르세요', 'Enemy sighted! ' + def.en + ' — Turn 1, choose your order');
  if (BAT.P && BAT.P.starve) {
    bLog('식량·물이 바닥이다 — 선원들이 기진맥진해 전투력 -30% (항해 속도 -40%)', 'Out of stores — the crew is spent: battle power −30% (speed −40%)');
    try { toast(T('⚠️ 식량·물 0 상태 — 해전 전투력 -30%', '⚠️ Out of stores — battle power −30%'), 2600); } catch (e) { }
  }
  const mid = batCamMid();
  BAT.cam.cx = (BAT.P.x + BAT.E.x) / 2; BAT.cam.cy = (BAT.P.y + BAT.E.y) / 2;
  BAT.cam.s = batFitScale();
  batCam();
  batUpdateCmd();
  batHUD();
  toast(T('적선 발견! ' + def.ko, 'Enemy sighted! ' + def.en), 2200);
  if (typeof m6MarqueWarningOnBattleStart === 'function') { try { m6MarqueWarningOnBattleStart(def); } catch (e) { } }
  /* 2026-12-22 — 해전 상태를 세이브에 남긴다 (새로고침 후 이어하기에서 전투가 사라지지 않게) */
  try { batSavePoint(); } catch (e) { }
}
/* ---------------- 해전 세이브 스냅샷 (2026-12-22) ---------------- */
function batSnap() {
  try {
    if (typeof BAT === 'undefined' || !BAT || !BAT.P || !BAT.E || BAT.over) return null;
    if (BAT.state !== 'choose' || BAT.pending) return null;
    const P = BAT.P, E = BAT.E, def = E.def || {};
    return {
      v: 1, turn: BAT.turn, fireMode: BAT.fireMode, ammo: BAT.ammo, ammoN: Object.assign({}, BAT.ammoN || {}),
      seed: BAT.seed, log: (BAT.log || []).slice(-6), repairLeft: (BAT.repairLeft == null ? BAT_REPAIR_MAX : BAT.repairLeft),
      enemyIntent: BAT.enemyIntent, dist: BAT.dist, tdist: BAT.tdist, bearing: BAT.bearing, tbearing: BAT.tbearing,
      P: { x: P.x, y: P.y, a: P.a, ta: P.ta, hull: P.hull, hullMax: P.hullMax, crew: P.crew, crewMax: P.crewMax,
        sailHp: P.sailHp, sailMax: P.sailMax, reload: P.reload, reloadMax: P.reloadMax, evadeNext: P.evadeNext, evade: P.evade,
        burn: P.burn, starve: P.starve, gun: P.gun, gunsMod: P.gunsMod, speedMul: P.speedMul, boardMul: P.boardMul, turnMul: P.turnMul, cls: P.cls,
        counterReady: P.counterReady },
      E: { x: E.x, y: E.y, a: E.a, hull: E.hull, hullMax: E.hullMax, crew: E.crew, crewMax: E.crewMax,
        sailHp: E.sailHp, sailMax: E.sailMax, reload: E.reload, burnTurns: E.burnTurns, surrendered: E.surrendered },
      def: def, enemyName: BAT.enemyName, enemyLabel: BAT.enemyLabel,
      testKind: (BAT.test && (BAT.test.testKind || BAT.test.kind)) || null,
      escorts: (BAT.escorts || []).map(s => ({ x: s.x, y: s.y, a: s.a, dx: s.dx, dy: s.dy, cls: s.cls, hull: s.hull }))
    };
  } catch (e) { return null; }
}
function batSavePoint() {
  try { if (typeof M9 !== 'undefined' && M9 && M9.started && typeof m9Save === 'function') m9Save(true); } catch (e) { }
}
function batResume(snap) {
  if (!snap || !snap.P || !snap.E || !snap.def) return false;
  try {
    if (typeof SCENES !== 'undefined' && SCENES.battle && typeof SCENES.battle.enter === 'function') SCENES.battle.enter(snap.testKind ? { testKind: snap.testKind } : null);
    BAT.turn = snap.turn || 1; BAT.state = 'choose'; BAT.lock = 0; BAT.pending = null;
    BAT.over = false; BAT.result = null; BAT.banner = 0.9;
    BAT.fireMode = snap.fireMode || 'volley'; BAT.ammo = snap.ammo || 'ball';
    BAT.ammoN = Object.assign({}, snap.ammoN || BAT.ammoN);
    BAT.repairLeft = (snap.repairLeft == null ? BAT_REPAIR_MAX : snap.repairLeft);
    batSetSeed(snap.seed);
    BAT.log = (snap.log || []).slice(-6);
    BAT.dist = snap.dist; BAT.tdist = snap.tdist; BAT.bearing = snap.bearing; BAT.tbearing = snap.tbearing;
    Object.assign(BAT.P, snap.P);
    BAT.E = Object.assign({}, BAT.E);
    Object.assign(BAT.E, snap.E);
    BAT.E.def = Object.assign({}, snap.def);
    BAT.enemyDef = BAT.E.def;
    BAT.enemyName = snap.enemyName || { ko: BAT.E.def.ko || '', en: BAT.E.def.en || '' };
    BAT.enemyLabel = snap.enemyLabel || '';
    BAT.test = snap.testKind ? { testKind: snap.testKind } : null;
    BAT.pirate = null;
    BAT.escorts = (snap.escorts || []).map(s => Object.assign({}, s));
    BAT.P.counterReady = !!(snap.P && snap.P.counterReady);
    BAT.timing = null; BAT.hitstop = 0; BAT.intentBlocked = false; BAT.lastTiming = null;
    BAT.enemyIntent = snap.enemyIntent || null;
    if (!BAT.enemyIntent) batRollEnemyIntent();
    if (BAT.P) { S.hull = Math.max(1, Math.round(BAT.P.hull)); S.sailHp = Math.max(0, Math.round(BAT.P.sailHp)); S.crew = Math.max(1, Math.round(BAT.P.crew)); }
    BAT.cam.cx = (BAT.P.x + BAT.E.x) / 2; BAT.cam.cy = (BAT.P.y + BAT.E.y) / 2;
    BAT.cam.s = batFitScale();
    batCam(); batUpdateCmd(); batHUD(); try { syncHUD(); } catch (e) { }
    toast(T('해전을 이어갑니다 — 제 ' + BAT.turn + ' 턴', 'Resuming the battle — turn ' + BAT.turn), 1900);
    batSavePoint();
    return true;
  } catch (e) { return false; }
}

/* =========================================================================
   전투 규칙 — 4선택지 (포격 · 백병전 · 회피 기동 · 도주)
   ========================================================================= */
/* =========================================================================
   M6 — 거리·진로가 실제로 바뀌는 해전
   두 배는 매 턴 진로를 바꾸며 실제 좌표가 바뀌고, 거리에 따라 명중·피해·백병전·도주가 달라진다.
   원거리(760 초과) · 중거리(400~760) · 접현 근거리(400 이하)
   ========================================================================= */
const BAT_RANGES = [
  { id: 'far', ko: '원거리', en: 'Long range', acc: 0.74, dmg: 0.84, enemyAcc: 0.70, flee: 0.16, board: false },
  { id: 'mid', ko: '중거리', en: 'Medium', acc: 1.00, dmg: 1.00, enemyAcc: 1.00, flee: 0.00, board: true },
  { id: 'close', ko: '접현 근거리', en: 'Close', acc: 1.16, dmg: 1.22, enemyAcc: 1.18, flee: -0.16, board: true }
];
function batRangeInfo() {
  const d = BAT.dist || 0;
  if (d <= 400) return BAT_RANGES[2];
  if (d <= 760) return BAT_RANGES[1];
  return BAT_RANGES[0];
}
function batRangeName() { const r = batRangeInfo(); return (typeof LANG !== 'undefined' && LANG === 'en') ? r.en : r.ko; }
function batFormation(dt) {
  const P = BAT.P, E = BAT.E;
  if (!P || !E) return;
  const k = dt ? Math.min(1, dt * 2.0) : 1;
  BAT.dist += (BAT.tdist - BAT.dist) * k;
  BAT.bearing += relAngle(BAT.tbearing, BAT.bearing) * k;
  P.a += relAngle(P.ta == null ? P.a : P.ta, P.a) * k;
  E.a += relAngle(E.ta == null ? E.a : E.ta, E.a) * k;
  /* 항해하는 느낌 — 두 배 모두 뱃머리 방향으로 조금씩 나아진다 */
  const v = 22 * (dt || 0);
  P.x = clamp(P.x + Math.cos(P.a) * v, 380, BAT.arena.w - 380);
  P.y = clamp(P.y + Math.sin(P.a) * v, 380, BAT.arena.h - 380);
  E.x = P.x + Math.cos(BAT.bearing) * BAT.dist;
  E.y = P.y + Math.sin(BAT.bearing) * BAT.dist;
  E.x = clamp(E.x, 120, BAT.arena.w - 120); E.y = clamp(E.y, 120, BAT.arena.h - 120);
  (BAT.escorts || []).forEach(s => {
    s.x = P.x + Math.cos(P.a) * s.dx + Math.cos(P.a + Math.PI / 2) * s.dy;
    s.y = P.y + Math.sin(P.a) * s.dx + Math.sin(P.a + Math.PI / 2) * s.dy;
    s.a = P.a;
  });
  /* 항적 — 두 배가 지나간 자리에 물보라가 남는다 */
  if (!BAT.trail) BAT.trail = [];
  if (dt) {
    BAT._tt = (BAT._tt || 0) + dt;
    if (BAT._tt > 0.07) {
      BAT._tt = 0;
      BAT.trail.push({ x: P.x, y: P.y, a: P.a, t: 0 });
      BAT.trail.push({ x: E.x, y: E.y, a: E.a, t: 0 });
    }
    for (const q of BAT.trail) q.t += dt;
    BAT.trail = BAT.trail.filter(q => q.t < 1.35);
  }
}
/* 명령에 따른 진로·거리 목표 */
function batSetCourse(kind) {
  const P = BAT.P, E = BAT.E;
  if (!P || !E) return;
  const rnd = batRand(-0.55, 0.55);
  if (kind === 'fire') {
    /* 현측 포격 — 옆을 보이며 지나가며 쏜다. 2026-12-25(10차): 발사할 때마다 거리가 무작위로 변하던 것(14→16칸)을
       없애고 지금 거리를 그대로 유지한다 — 거리는 기동(접근·회피·도주)으로만 바뀐다. */
    BAT.tbearing = BAT.bearing + rnd * 0.7;
    BAT.tdist = clamp(BAT.dist, 240, 760);
    P.ta = BAT.tbearing + Math.PI / 2; E.ta = BAT.tbearing - Math.PI / 2;
  } else if (kind === 'close') {
    BAT.tbearing = BAT.bearing + rnd * 0.4;
    BAT.tdist = 240;
    P.ta = BAT.tbearing; E.ta = BAT.tbearing + Math.PI;
  } else if (kind === 'evade') {
    BAT.tbearing = BAT.bearing + rnd * 0.5;
    BAT.tdist = clamp(BAT.dist + 380, 260, 1500);
    P.ta = BAT.tbearing + Math.PI; E.ta = BAT.tbearing;
  } else if (kind === 'flee') {
    BAT.tbearing = BAT.bearing + rnd * 0.8;
    BAT.tdist = 1500;
    P.ta = BAT.tbearing + Math.PI; E.ta = BAT.tbearing;
  }
}
/* 적의 진로 — 사나울수록 붙고, 빠른 배는 거리를 벌린다 */
function batEnemyCourse() {
  const E = BAT.E; if (!E) return;
  const def = E.def;
  if (def.trait === 'flee') { BAT.tdist = clamp(BAT.dist + 220, 300, 1500); E.ta = BAT.bearing; BAT.P.ta = BAT.bearing + Math.PI; return; }
  if (BAT.dist > 900) { BAT.tdist = 640; E.ta = BAT.bearing + Math.PI; BAT.P.ta = BAT.bearing; }
  else if (BAT.dist < 300) { BAT.tdist = 560; E.ta = BAT.bearing - Math.PI / 2; BAT.P.ta = BAT.bearing + Math.PI / 2; }
  else { BAT.tdist = clamp(BAT.dist, 300, 1100); E.ta = BAT.bearing - Math.PI / 2; BAT.P.ta = BAT.bearing + Math.PI / 2; }   /* 10차 — 적 턴마다 거리를 무작위로 흔들지 않는다 */
}

function batEnemyEvade() {
  const E = BAT.E; if (!E) return 0;
  if (E.sailHp <= 0) return 0;
  const k = clamp(E.sailHp / Math.max(1, E.sailMax) * 0.6 + 0.4, 0.4, 1);
  return (E.def.evade || 0) * k;
}
function batEnemySurrenders() {
  const E = BAT.E; if (!E || E.surrendered) return false;
  return E.crew <= Math.ceil(E.crewMax * 0.30) || E.hull <= Math.floor(E.hullMax * 0.18);
}
/* QA·UI 공용 — 현재 모드·탄종의 포격 명세 */
function batFireSpec(mode, ammo) {
  const P = BAT.P, E = BAT.E; if (!P || !E) return null;
  const am = BAT_AMMO_BY_ID[ammo || BAT.ammo] || BAT_AMMO_BY_ID.ball;
  const md = mode || BAT.fireMode;
  const ev = batEnemyEvade();
  let shots, hitChance, perHit;
  if (md === 'focus') {
    shots = 3;
    hitChance = clamp(0.86 - ev * 0.35 + P.gunsMod * 0.05, 0.2, 0.96);
    perHit = 13.5 * P.gun * 1.5;
  } else {
    shots = 6;
    hitChance = clamp(0.74 - ev + P.gunsMod * 0.08, 0.15, 0.95);
    perHit = 13.5 * P.gun;
  }
  hitChance = clamp(hitChance * (am.hit == null ? 1 : am.hit), 0.08, 0.97);
  /* 2026-12-22 — 주인공 특기: 에드워드 호크는 포격 명중 +5% */
  try { if (!(typeof M9 !== 'undefined' && M9 && M9.hero === 'evelyn')) hitChance = clamp(hitChance * 1.05, 0.06, 0.97); } catch (e) { }
  /* M6 — 거리 보정: 가까울수록 잘 맞고 세게 들어간다 */
  const rg = (typeof batRangeInfo === 'function') ? batRangeInfo() : { acc: 1, dmg: 1, ko: '', en: '' };
  hitChance = clamp(hitChance * rg.acc, 0.06, 0.97);
  /* 1.1.29 Phase5 (#50) — 원거리 명중률 하한: 6발 중 1발만 맞는 극단값을 막는다(일제 38% · 집중 46% 밑으로 안 내려간다) */
  const _hfloor = (md === 'focus') ? 0.46 : 0.38;
  hitChance = clamp(hitChance, _hfloor, 0.97);
  perHit = perHit * rg.dmg;
  /* 포도탄은 접현에서 갑판을 쓸어버리고, 원거리에서는 효과가 뚝 떨어진다 */
  let amMul = 1;
  if (am.id === 'grape') amMul = rg.id === 'close' ? 1.55 : (rg.id === 'far' ? 0.55 : 1);
  else if (am.id === 'chain' && rg.id === 'close') amMul = 1.10;
  return { mode: md, ammo: am.id, shots: shots, hitChance: hitChance, perHit: perHit,
    hullMul: am.hull, sailMul: am.sail, crewMul: am.crew * amMul, amMul: amMul, range: rg,
    expectedHull: shots * hitChance * perHit * am.hull };
}
function batFleeChance() {
  const P = BAT.P, E = BAT.E; if (!P || !E) return 0;
  const spd = (typeof shipSpeedFactor === 'function') ? shipSpeedFactor() : 1;
  const es = (E.def.speed || 1) * (E.sailHp <= 0 ? 0.35 : (E.sailHp < E.sailMax * 0.35 ? 0.75 : 1));
  const windFavor = (0.5 + 0.5 * Math.cos(P.a - S.wind.a)) * 0.14 - 0.07;   // −0.07 … +0.07
  let ch = 0.48 + 0.45 * (spd - es) + windFavor + (P.evadeNext ? 0.12 : 0) + (E.sailHp <= 0 ? 0.20 : 0);
  ch += (typeof batRangeInfo === 'function') ? batRangeInfo().flee : 0;
  return clamp(ch, 0.08, 0.92);
}
/* 1.1.29 Phase5 (#50) — 다음 적 행동(예고된 intent)으로 받을 예상 선체 피해 범위.
   접근(접현) 버튼에 미리 보여 주고, 회피 기동의 '다음 피격 -50%' 등도 반영한다. */
function batIncomingPreview() {
  const P = BAT.P, E = BAT.E; if (!P || !E || E.surrendered) return null;
  try {
    const int = BAT.enemyIntent || 'fire';
    if (int === 'evade') return { lo: 0, hi: 0, kind: 'evade', hits: 0 };
    if (int === 'board') {
      /* 적의 돌진(접현) — 성공 시 내 선원 14% · 내 선체 = 적 선원 × 0.25 (랜덤 없음) */
      const dmg = Math.round(E.crew * 0.25);
      return { lo: Math.min(dmg, Math.round(dmg * 0.9)), hi: dmg, kind: 'board', hits: 0 };
    }
    if (E.reload > 0) return { lo: 0, hi: 0, kind: 'reload', hits: 0 };
    const rge = batRangeInfo();
    const hc = clamp((E.def.acc - P.evade - (P.evadeNext ? 0.20 : 0)) * rge.enemyAcc, 0.08, 0.92);
    const per = E.def.gun * 24;
    const expHits = E.def.shots * hc;
    let mul = (P.evadeNext ? (P.evadeMul || 0.5) : 1);
    try { if (typeof regIncomingMul === 'function') mul *= regIncomingMul(); } catch (e) { }
    /* 변동 폭 완화(#50) 반영: 명중 수 0.6~1.4배 · 탄당 0.93~1.07배 */
    const lo = Math.max(0, Math.round(expHits * 0.6 * per * 0.93 * mul));
    const hi = Math.max(lo + 1, Math.round(Math.min(E.def.shots, Math.ceil(expHits * 1.4)) * per * 1.07 * mul));
    return { lo: lo, hi: hi, kind: 'fire', hits: Math.round(expHits * 10) / 10 };
  } catch (e) { return null; }
}
/* 1.1.29 Phase5 (#52) — 전리품 골드 40~60% 하향(50%) + 비금전 보상(명성) + 침몰/나포 균형 */
const BAT_LOOT_MUL = 0.50;             /* 기존 전리품의 50% */
const BAT_SUNK_SALVAGE = 1.30;         /* 침몰 잔해 인양 보너스 — 침몰 보상이 나포 약탈의 70~80% 수준까지 오른다 */
const BAT_CAPTURE_PRIZE_SHARE = 0.12;  /* 나포 약탈에 얹던 선체 몫(옛 0.35 → 0.12) */
const BAT_PRIZE_SELL = 0.50;           /* 조선소 매각(옛 0.70 → 0.50) */
function batLootFame(def, mode) {
  try {
    const k = (def && def.kind) || '';
    let f = 2;
    if (/^convoy_|^merchant$/.test(k)) f = 2;
    else if (k === 'patrol') f = 1;
    else if (k === 'sloop') f = 2;
    else if (k === 'brig') f = 3;
    else if (k === 'galleon') f = 4;
    else if (k === 'boss' || /^blackanchor|black_anchor/.test(k)) f = 5;
    if (mode === 'sunk') f = Math.max(1, f - 1);      /* 침몰: 명성 +1~4 · 나포 처리: +2~5 */
    return f;
  } catch (e) { return 0; }
}
function batAddFame(def, mode) {
  try {
    const f = batLootFame(def, mode);
    if (f > 0) { S.fame = (S.fame || 0) + f; }
    return f;
  } catch (e) { return 0; }
}
function batSetAmmo(id) {
  if (!BAT_AMMO_BY_ID[id]) return false;
  BAT.ammo = id; batUpdateCmd(); return true;
}
function batSetFireMode(m) {
  if (m !== 'volley' && m !== 'focus') return false;
  BAT.fireMode = m; batUpdateCmd(); return true;
}
function batChoose(action) {
  if (!BAT.P || BAT.over || BAT.state !== 'choose') return false;
  BAT.ammoOpen = false;   /* 1.1.29 (#37) — 명령을 실행하면 탄종 줄은 접는다 */
  /* 2026-12-20 — 첫 해전 한 줄 가이드 확인 기록 */
  if (typeof p4BattleGuideMark === 'function') { try { p4BattleGuideMark(); } catch (e) { } }
  if (action === 'fire') return batPlayerFire();
  if (action === 'board') return batPlayerBoard();
  if (action === 'evade') return batPlayerEvade();
  if (action === 'flee') return batPlayerFlee();
  if (action === 'repair') return batPlayerRepair();
  return false;
}
function batCheckOutcome() {
  const E = BAT.E;
  if (E.hull <= 0) { batSchedule('sunk', 0.95); }
  else if (batEnemySurrenders()) { E.surrendered = true; batSchedule('surrender', 0.95); }
  else { batSchedule('enemy', 0.9); }
  batUpdateCmd();
}

/* =========================================================================
   1.0.9 — 해전 손맛 개편
   ① 적 다음 행동 예고(enemyIntent) — 플레이어가 명령을 고를 때 미리 정해 배지로 보여 주고, 적 턴에 그대로 실행한다
   ② 조준 타이밍 1탭 — 황동 조준 바(∼0.9초 왕복)를 화면 아무 곳이나 탭해 판정(PERFECT ×1.50 · GOOD ×1.00 · GRAZE ×0.65)
   ③ 호위선 지원 포격 — 호위선 1척당 1발(최대 4척) · 포격·백병전 모두
   ========================================================================= */
function batRollEnemyIntent() {
  const P = BAT.P, E = BAT.E;
  BAT.intentBlocked = false;
  if (!P || !E || E.surrendered) { BAT.enemyIntent = null; return null; }
  let it = 'fire';
  if (batEnemySurrenders()) it = 'surrender';
  else if (E.reload > 0) it = 'evade';                                        /* 재장전하는 턴은 기동하며 거리를 벌린다 */
  else if (E.def.trait === 'flee' && E.hull < E.hullMax * 0.40) it = 'evade';   /* 호송 상선이 돛을 올릴 때 */
  else {
    const r = batRand();
    const close = (BAT.dist <= 470);
    const canBoard = close && E.crew > E.crewMax * 0.45 && E.hull > E.hullMax * 0.25;
    const pBoard = canBoard ? 0.34 : 0;
    const pEvade = (BAT.dist > 760 ? 0.22 : 0.14) + (E.hull < E.hullMax * 0.35 ? 0.10 : 0);
    if (r < pBoard) it = 'board';
    else if (r < pBoard + pEvade) it = 'evade';
    else it = 'fire';
  }
  BAT.enemyIntent = it;
  return it;
}
function batIntentInfo(it) {
  if (it === 'fire') return { key: 'fire', ko: '🔥 포격 준비', en: '🔥 Broadside Ready', col: '#ffb36b', bg: '#2a1308', glow: 'rgba(255,120,50,.55)' };
  if (it === 'board') return { key: 'board', ko: '⚓ 돌진 예고', en: '⚓ Boarding Charge', col: '#ffe08a', bg: '#2b1e08', glow: 'rgba(255,205,110,.5)' };
  if (it === 'evade') return { key: 'evade', ko: '💨 회피 기동', en: '💨 Evasive Maneuver', col: '#8fd4ff', bg: '#0b1c2e', glow: 'rgba(110,190,255,.5)' };
  if (it === 'surrender') return { key: 'surrender', ko: '🏳️ 항복 직전', en: '🏳️ Near Surrender', col: '#b3e6a2', bg: '#0d2414', glow: 'rgba(150,230,150,.45)' };
  return null;
}

/* ---- ② 조준 타이밍 1탭 게이지 ---- */
function batAimZoneAt(p) {
  if (p >= 0.40 && p <= 0.60) return 'perfect';
  if (p >= 0.20 && p <= 0.80) return 'good';
  return 'graze';
}
function batStartAim() {
  BAT.state = 'aim';
  BAT.timing = { active: true, t: 0, dur: 0.9, maxT: 1.8, pos: 0 };
  BAT.lastFire = null;   /* 64_sea_upgrade 래퍼가 직전 포격의 lastFire 를 이번 발사로 오인하지 않게 */
  batUpdateCmd();
  try { if (typeof haptic === 'function') haptic(8); } catch (e) { }
  try { if (typeof sfx === 'function') sfx('tap', .3); } catch (e) { }
}
function batAimPosAt(tg) {
  const tt = tg.t % (tg.dur * 2);
  return tt <= tg.dur ? (tt / tg.dur) : (2 - tt / tg.dur);
}
function batUpdateAim(dt) {
  const tg = BAT.timing; if (!tg || !tg.active) return;
  tg.t += dt;
  tg.pos = clamp(batAimPosAt(tg), 0, 1);
  if (tg.t >= tg.maxT) batAimJudge(true);
}
/* 화면 1탭(또는 Space/Enter) → 즉시 판정. 시간 초과는 스침(자동)으로 멈추지 않게 한다 */
function batAimJudge(timeout) {
  const tg = BAT.timing; if (!tg || !tg.active) return false;
  tg.active = false;
  const p = clamp(tg.pos, 0, 1);
  const q = timeout ? 'graze' : batAimZoneAt(p);
  tg.result = q;
  BAT.lastTiming = { quality: q, pos: Math.round(p * 100) / 100, t: Math.round(tg.t * 100) / 100, timeout: !!timeout };
  BAT.timing = null;
  return batCommitFire(q, false);
}

/* ---- ③ 호위선 지원 포격 (호위선 1촙당 1발 · 최대 4촙 · 포격/백병전 공통) ---- */
/* textY: null 이면 공통 콜아웃 줄에 직접 그리고, 없으면 기본 자리(적선 위) */
function batEscortVolleyFx(fromBoard, textY) {
  if (typeof batEscortSupport !== 'function' || !BAT.escorts || !BAT.escorts.length) return null;
  const E = BAT.E; if (!E) return null;
  const sup = batEscortSupport(!!fromBoard);
  if (!sup || !sup.ships) return null;
  const esc = BAT.escorts.slice(0, 4);
  for (let i = 0; i < esc.length; i++) {
    batFxVolley({ x: esc[i].x, y: esc[i].y }, E, 1, i < sup.hits ? 1 : 0, 'ball');
  }
  BAT.lastSupport = sup;
  bLog('호위선 ' + sup.ships + '척 지원 포격! — ' + sup.hits + '/' + sup.shots + '발 명중 · 적 선체 -' + sup.dmg,
       'Escort volley — ' + sup.ships + ' ship(s) · ' + sup.hits + '/' + sup.shots + ' hit · hull -' + sup.dmg);
  if (textY !== null) batFxText(T('호위선 지원! +', 'Escort Volley! +') + sup.dmg, batCalloutX(), textY == null ? E.y - 118 : textY, '#8cc8ff',
    textY == null ? { size: 24, weight: 800, life: 1.15, attach: 'enemy', slot: 0, slots: 1 } : { size: 24, weight: 800, life: 1.15 });
  return sup;
}
/* 1.0.9 — 적선 위 콜아웃 텍스트 n줄을 아래(피해 숫자 자리)부터 쌓아 올리되,
   적선이 화면 맨 위에 있을 때 예고 배지·턴 배너를 넘지 않도록 화면 좌표 기준으로 내려 준다 */
function batCalloutX() {
  const cam = BAT.cam, s = cam.s || 1, m = batCamMid(), E = BAT.E;
  if (!E) return CW / 2;
  const sx = clamp((E.x - cam.cx) * s + m.x, 132, CW - 132);
  return (sx - m.x) / s + cam.cx;
}
function batCalloutYs(n) {
  const sf = batSafe(), cam = BAT.cam, s = cam.s || 1, m = batCamMid(), E = BAT.E, P = BAT.P;
  const step = 30;
  let bottom = E ? ((E.y - 84 - cam.cy) * s + m.y) : (m.y + 60);
  const topMin = (sf.seaT != null ? sf.seaT : sf.t + BAT_TOP_UI) + 22;
  if (bottom - (n - 1) * step < topMin) {
    /* 적선이 화면 맨 위(배지·턴 배너 아래)에 바짝 붙었으면: 두 배 사이 빈 바다 띠 가운데에 띄운다 */
    const ey = E ? ((E.y - cam.cy) * s + m.y) : m.y;
    const py = P ? ((P.y - cam.cy) * s + m.y) : (CH - sf.b);
    const bandTop = ey + 14, bandBot = py - 144 * s - 14;
    let mid = (bandTop + bandBot) / 2;
    if (bandBot - bandTop < n * step + 10) mid = Math.min(bandBot, topMin + n * step);
    mid = clamp(mid, topMin + ((n - 1) * step) / 2, CH - sf.b - 80);
    bottom = mid + ((n - 1) * step) / 2;
  }
  const ys = [];
  for (let i = 0; i < n; i++) ys.push((bottom - (n - 1 - i) * step - m.y) / s + cam.cy);
  return ys;
}
/* 일제 정타 — 밝은 포구 불꽃 쐐기 + 짙은 연기 */
function batMuzzleFlash(P, E) {
  const ang = Math.atan2(E.y - P.y, E.x - P.x);
  const fx0 = P.x + Math.cos(ang) * 46, fy0 = P.y + Math.sin(ang) * 46;
  BAT.fx.push({ kind: 'flash', x: fx0, y: fy0, t: 0, life: 0.32, r: 96, ang: ang });
  for (let i = 0; i < 7; i++) {
    BAT.fx.push({ kind: 'smoke', x: fx0 + Math.cos(ang) * batRand(4, 42) + batRand(-14, 14), y: fy0 + Math.sin(ang) * batRand(4, 42) + batRand(-14, 14), t: 0, life: 1.15 });
  }
}

/* ① 포격 — 일제사격(6문 분산) / 집중포화(3문 조준) × 4탄종
   1.0.9 — 자동 토글 OFF면 조준 타이밍 게이지를 먼저 연다(화면 1탭). ON이면 바로 유효타(×1.0) 발사 */
function batPlayerFire() {
  const P = BAT.P, E = BAT.E;
  if (!P || !E || BAT.over || BAT.state !== 'choose') return false;
  if (P.reload > 0) { toast(T('대포를 재장전하는 중입니다 (' + P.reload + '턴 남음)', 'Cannons reloading (' + P.reload + ' turn(s) left)')); return false; }
  const am = BAT_AMMO_BY_ID[BAT.ammo] || BAT_AMMO_BY_ID.ball;
  if ((BAT.ammoN[am.id] || 0) <= 0) { toast(T('탄약이 떨어졌습니다 — 다른 탄종을 고르세요', 'Out of that shot — choose another')); return false; }
  if (!batAutoOn()) { batStartAim(); return true; }
  return batCommitFire('good', true);
}

/* 조준 판정(또는 자동 발사)을 실제 피해로 반영한다 — quality: perfect ×1.50 · good ×1.00 · graze ×0.65 */
function batCommitFire(quality, auto) {
  const P = BAT.P, E = BAT.E;
  if (!P || !E || BAT.over) return false;
  if (P.reload > 0) { BAT.state = 'choose'; batUpdateCmd(); return false; }
  const am = BAT_AMMO_BY_ID[BAT.ammo] || BAT_AMMO_BY_ID.ball;
  if ((BAT.ammoN[am.id] || 0) <= 0) { BAT.state = 'choose'; batUpdateCmd(); return false; }
  BAT.ammoN[am.id]--;
  BAT.state = 'anim';
  const spec = batFireSpec(BAT.fireMode, am.id);
  let hits = 0, hullDmg = 0, sailDmg = 0, crewDmg = 0;
  for (let i = 0; i < spec.shots; i++) {
    const hit = batRand() < spec.hitChance;
    const roll = batRand(0.86, 1.12);
    if (!hit) continue;
    hits++;
    hullDmg += spec.perHit * roll * am.hull;
    sailDmg += spec.perHit * roll * am.sail * 0.75;
    crewDmg += 3.2 * P.gun * (spec.crewMul == null ? am.crew : spec.crewMul) * roll;
  }
  hullDmg = Math.max(0, Math.round(hullDmg)); sailDmg = Math.round(sailDmg); crewDmg = Math.round(crewDmg);
  /* 2026-12-24(9차) — 「나침반 약점 노출」 결산: 다음 포격 피해 +40% (1턴) */
  let critMul = 1;
  try {
    const _fb = BAT.p4Boss && BAT.p4Boss.critNext;
    if (_fb && BAT.turn <= _fb.untilTurn) { critMul = 1 + (_fb.mul || 0.4); BAT.p4Boss.critNext = null; }
  } catch (e) { }
  /* 1.0.9 — 조준 타이밍 배율 + 상성 카운터 배율 */
  const qMul = quality === 'perfect' ? 1.50 : (quality === 'graze' ? 0.65 : 1.00);
  const intent = BAT.enemyIntent;
  let mul = qMul * critMul;
  let counterCrit = false, evadeFoiled = false, chargeRepelled = false;
  if (P.counterReady) { mul *= 1.30; P.counterReady = false; counterCrit = true; }             /* 적 포격 예고 → 회피 반격 */
  if (intent === 'evade' && am.id === 'chain' && hits > 0) { mul *= 1.25; evadeFoiled = true; BAT.intentBlocked = true; }
  if (intent === 'board' && am.id === 'grape' && hits > 0) { chargeRepelled = true; BAT.intentBlocked = true; }
  if (mul !== 1) { hullDmg = Math.round(hullDmg * mul); sailDmg = Math.round(sailDmg * mul); crewDmg = Math.round(crewDmg * mul); }
  /* 2026-12-24(8차) — 적 선체가 남은 양보다 큰 피해를 받을 때 로그·토스트·전리품 표시가 실제 반영량과
     같도록 실제 감소량 기준으로 기록한다 */
  const _eH0 = E.hull, _eS0 = E.sailHp, _eC0 = E.crew;
  E.hull = Math.max(0, E.hull - hullDmg);
  E.sailHp = Math.max(0, E.sailHp - sailDmg);
  E.crew = Math.max(0, E.crew - crewDmg);
  /* 적 돌진 예고 → 포도탄 포격: 돌진 저지 + 선원 피해 추가 */
  let repelCrew = 0;
  if (chargeRepelled && E.hull > 0) {
    repelCrew = Math.min(E.crew, Math.max(3, Math.round(E.crewMax * 0.10)));
    E.crew = Math.max(0, E.crew - repelCrew);
  }
  hullDmg = Math.round(_eH0 - E.hull); sailDmg = Math.round(_eS0 - E.sailHp); crewDmg = Math.round(_eC0 - E.crew);
  let burn = false;
  if (am.id === 'fire' && hits > 0) { E.burnTurns = Math.max(E.burnTurns, 2); burn = true; }
  /* 64_sea_upgrade — 화염탄 화재 연장(upFireBurn)을 조준 발사 경로에서도 반영 */
  if (am.id === 'fire' && P.upFireBurn) { E.burnTurns = Math.max(E.burnTurns || 0, 2 + P.upFireBurn); if (burn) burn = 3; }
  P.reload = P.reloadMax;
  BAT.lastFire = { mode: spec.mode, ammo: am.id, shots: spec.shots, hits: hits, hullDmg: hullDmg, sailDmg: sailDmg, crewDmg: crewDmg,
    burn: burn, hitChance: spec.hitChance, perHit: spec.perHit, expectedHull: spec.expectedHull, crit: critMul > 1,
    quality: quality, qMul: qMul, mul: mul, auto: !!auto, counterCrit: counterCrit, evadeFoiled: evadeFoiled, chargeRepelled: chargeRepelled, repelCrew: repelCrew };
  const mk = spec.mode === 'focus' ? '집중포화' : '일제사격', me = spec.mode === 'focus' ? 'Focus fire' : 'Broadside';
  let sk = '', se = '';
  if (sailDmg) { sk += ' · 돛 -' + sailDmg; se += ' · sail -' + sailDmg; }
  if (crewDmg) { sk += ' · 선원 -' + crewDmg; se += ' · crew -' + crewDmg; }
  if (burn) { sk += ' · 화재!'; se += ' · ablaze!'; }
  if (critMul > 1) { const cp = Math.round((critMul - 1) * 100); sk += ' · 약점 명중 +' + cp + '%'; se += ' · exposed +' + cp + '%'; }
  if (quality === 'perfect') { sk += ' · 일제 정타!(×1.5)'; se += ' · PERFECT! (×1.5)'; }
  else if (quality === 'graze') { sk += ' · 스침(×0.65)'; se += ' · graze (×0.65)'; }
  if (counterCrit) { sk += ' · 반격 치명타 +30%'; se += ' · counter crit +30%'; }
  if (evadeFoiled) { sk += ' · 회피 무효 +25%'; se += ' · evade foiled +25%'; }
  if (chargeRepelled) { sk += ' · 돌진 저지! 선원 -' + repelCrew; se += ' · charge stopped! crew -' + repelCrew; }
  bLog(mk + '(' + am.ko + ') — ' + hits + '/' + spec.shots + '발 명중 · 적 선체 -' + hullDmg + sk,
       me + ' (' + am.en + ') — ' + hits + '/' + spec.shots + ' hit · hull -' + hullDmg + se);
  batFxVolley(P, E, spec.shots, hits, am.id, true);
  try { if (typeof haptic === 'function') haptic(quality === 'perfect' ? 28 : 16); } catch (e) { }   /* 해전 포격 발사 — 짧고 묵직한 16ms (명중은 탄착 24ms) */
  if (quality === 'perfect') {
    /* 일제 정타 — 짧은 히트스톱(0.06s) + 강한 카메라 흔들림 + 밝은 포구 불꽃/연기 (+ 굵은 금색 플로팅 텍스트는 아래 콜아웃) */
    BAT.hitstop = 0.06;
    BAT.shake = 0.85;
    batMuzzleFlash(P, E);
  } else if (quality === 'graze') {
    BAT.shake = hits ? 0.16 : 0.08;
  } else {
    BAT.shake = hits ? 0.32 : 0.12;
  }
  /* ③ 호위선 지원 포격 (먼저 적용해 피해 숫자를 확정) */
  const sup = batEscortVolleyFx(false, null);
  /* 1.0.9 — 플로팅 텍스트: 위→아래 [품질 · 상성 카운터 · 호위선 지원 · 피해 숫자] (상단 UI 아래로 클램프) */
  const ctrParts = [];
  if (counterCrit) ctrParts.push(T('반격 치명타 +30%', 'Counter crit +30%'));
  if (evadeFoiled) ctrParts.push(T('회피 무효 +25%', 'Evade foiled +25%'));
  if (chargeRepelled) ctrParts.push(T('돌진 저지! 선원 -' + repelCrew, 'Charge stopped! crew -' + repelCrew));
  const ctrTxt = ctrParts.join(' · ');
  const qTxt = quality === 'perfect' ? T('일제 정타!', 'PERFECT!') : (quality === 'graze' ? T('스침', 'Graze') : '');
  const lines = [];
  if (qTxt) lines.push('q');
  if (ctrTxt) lines.push('c');
  if (sup) lines.push('e');
  lines.push('d');
  const ys = batCalloutYs(lines.length);
  const cx = batCalloutX();
  for (let i = 0; i < lines.length; i++) {
    const k = lines[i], y = ys[i];
    if (k === 'q') {
      if (quality === 'perfect') batFxText(qTxt, cx, y, '#ffd54a', { size: 34, weight: 800, life: 1.25, attach: 'enemy', slot: i, slots: lines.length });
      else batFxText(qTxt, cx, y, '#bcd8ee', { size: 20, weight: 600, life: 0.9, attach: 'enemy', slot: i, slots: lines.length });
    } else if (k === 'c') batFxText(ctrTxt, cx, y, chargeRepelled ? '#ffd54a' : (evadeFoiled ? '#8fd4ff' : '#ffe08a'), { size: 24, weight: 800, life: 1.15, attach: 'enemy', slot: i, slots: lines.length });
    else if (k === 'e') batFxText(T('호위선 지원! +', 'Escort Volley! +') + sup.dmg, cx, y, '#8cc8ff', { size: 24, weight: 800, life: 1.15, attach: 'enemy', slot: i, slots: lines.length });
    else if (hits) batFxText('-' + hullDmg, cx, y, quality === 'perfect' ? '#ffd54a' : '#ffdf9d',
      quality === 'perfect' ? { size: 34, weight: 800, life: 1.15, attach: 'enemy', slot: i, slots: lines.length } : { attach: 'enemy', slot: i, slots: lines.length });
    else batFxText(T('빗나감', 'Miss'), cx, y, '#bcd8ee', { attach: 'enemy', slot: i, slots: lines.length });
  }
  batSetCourse('fire');
  batCheckOutcome();
  return true;
}

/* ② 백병전 — 접근 후 선원 수 · 선박 등급 기반 승부 (승리 시 항복·나포 기회) */
function batPlayerBoard() {
  const P = BAT.P, E = BAT.E;
  if (!P || !E || BAT.over || BAT.state !== 'choose') return false;
  BAT.state = 'anim';
  /* M6 — 사거리 밖이면 이번 턴은 전속 접근 기동 */
  if (BAT.dist > 470 && !E.surrendered) {
    batSetCourse('close');
    /* 1.1.29 (#45) — 로그의 거리 숫자가 상단 배지(실시간 거리)와 어긋나 보이던 것: 로그에는 거리 숫자를 쓰지 않는다(거리는 항상 화면 위 배지·정보 줄) */
    bLog('전속으로 접근합니다 — 접현하면 다음 턴 백병전이 가능합니다',
         'Closing fast — boarding opens once alongside');
    BAT.lastBoard = { win: false, approach: false, closing: true, dist: Math.round(BAT.dist) };
    batFxText(T('접근 기동', 'Closing'), P.x, P.y - 92, '#8cc8ff');
    batSchedule('enemy', 0.85);
    batUpdateCmd(); return true;
  }
  batSetCourse('close');
  const frac = E.hull / E.hullMax;
  if (frac > 0.72 && !E.surrendered) {
    const dmg = Math.max(6, Math.round(E.def.gun * batRand(8, 14) * 1.9));
    const _ph0 = P.hull, _pc0 = P.crew;
    P.hull = Math.max(0, P.hull - dmg);
    P.crew = Math.max(1, P.crew - Math.max(1, Math.round(1 * (typeof m6CrewLossMul === 'function' ? m6CrewLossMul() : 1))));
    const _dmgR = Math.round(_ph0 - P.hull), _clR = _pc0 - P.crew;
    bLog('접현 실패 — 적의 현측 포화에 밀려났습니다 · 내 선체 -' + _dmgR + (_clR > 0 ? ' · 선원 -' + _clR : ''), 'Grapple failed — driven back by her broadside · our hull -' + _dmgR + (_clR > 0 ? ' · crew -' + _clR : ''));
    BAT.lastBoard = { win: false, approach: false, myCrew: P.crew, enemyCrew: E.crew, hull: P.hull };
    batFxVolley(E, P, 3, 2, 'ball');
    try { if (typeof haptic === 'function') haptic(36); } catch (e) { }   /* 아군 피격 — 묵직한 충격 36ms */
    batFxText('-' + _dmgR, P.x, P.y - 84, '#ff9d7a');
    BAT.shake = 0.25;
    /* 1.0.9 — 백병전을 실행하면 호위선도 지원 포격 */
    batEscortVolleyFx(true);
    if (P.hull <= 0) batSchedule('defeat', 0.9);
    else if (E.crew <= 0 || batEnemySurrenders()) { E.surrendered = true; batSchedule('surrender', 0.95); }
    else if (E.hull <= 0) batSchedule('sunk', 0.95);
    else batSchedule('enemy', 0.85);
    batUpdateCmd(); return true;
  }
  const atk = P.crew * P.boardMul * batRand(0.94, 1.06);
  const hullPen = clamp(0.62 + 0.38 * (frac / 0.72), 0.62, 1);   /* 선체가 낮을수록 갑판이 어수선해 수비가 약해진다 */
  const def = Math.max(1, E.crew * E.def.board * batRand(0.94, 1.06) * hullPen);
  const win = atk >= def;
  /* 1.0.9 — 적이 회피 기동을 예고한 턴에 백병전 → 회피 무효 + 피해 +25% */
  const evadeFoiled = (BAT.enemyIntent === 'evade');
  if (win) {
    let kill = Math.ceil(E.crew * 0.58) + 3;
    let hd = Math.round(E.hullMax * 0.08);
    if (evadeFoiled) { kill = Math.round(kill * 1.25); hd = Math.round(hd * 1.25); BAT.intentBlocked = true; }
    const _ec0 = E.crew, _eh0 = E.hull, _pc0 = P.crew;
    E.crew = Math.max(0, E.crew - kill);
    E.hull = Math.max(0, E.hull - hd);
    const loss = Math.max(1, Math.round(Math.ceil(P.crew * 0.07) * (typeof m6CrewLossMul === 'function' ? m6CrewLossMul() : 1)));
    P.crew = Math.max(1, P.crew - loss);
    const _killR = _ec0 - E.crew, _hdR = Math.round(_eh0 - E.hull), _lossR = _pc0 - P.crew;
    bLog('백병전 승리! 갑판을 장악했습니다 — 적 선원 -' + _killR + ' · 적 선체 -' + _hdR + ' · 내 선원 -' + _lossR + (evadeFoiled ? ' · 회피 무효 +25%' : ''),
         'Boarding won! Deck taken — enemy crew -' + _killR + ' · enemy hull -' + _hdR + ' · our crew -' + _lossR + (evadeFoiled ? ' · evade foiled +25%' : ''));
    batFxText(T('백병전 승리', 'Board won'), E.x, E.y - 92, '#ffe6ab');
    if (evadeFoiled) batFxText(T('회피 무효! +25%', 'Evade foiled! +25%'), E.x, E.y - 156, '#8fd4ff', { size: 24, weight: 800, life: 1.15 });
    BAT.lastBoard = { win: win, approach: true, atk: Math.round(atk), def: Math.round(def), kill: _killR, hullDmg: _hdR, loss: _lossR, myCrew: P.crew, enemyCrew: E.crew, evadeFoiled: evadeFoiled };
    BAT.shake = 0.3;
  } else {
    const _pc0 = P.crew, _ec0 = E.crew;
    const loss = Math.max(1, Math.round(Math.ceil(P.crew * 0.16) * (typeof m6CrewLossMul === 'function' ? m6CrewLossMul() : 1)));
    const ek = Math.max(1, Math.ceil(E.crew * 0.05));
    P.crew = Math.max(1, P.crew - loss);
    E.crew = Math.max(0, E.crew - ek);
    const _lossR = _pc0 - P.crew, _ekR = _ec0 - E.crew;
    bLog('백병전 패배 — 적에게 밀려났습니다 · 내 선원 -' + _lossR + ' · 적 선원 -' + _ekR, 'Boarding lost — pushed back · our crew -' + _lossR + ' · enemy crew -' + _ekR);
    batFxText(T('백병전 패배', 'Board lost'), P.x, P.y - 92, '#ff9d7a');
    BAT.lastBoard = { win: win, approach: true, atk: Math.round(atk), def: Math.round(def), loss: _lossR, myCrew: P.crew, enemyCrew: E.crew };
    BAT.shake = 0.25;
  }
  if (win) { /* lastBoard 은 위에서 이미 채웠다 */ }
  /* 1.0.9 — 백병전을 실행하면 호위선도 지원 포격 */
  batEscortVolleyFx(true);
  if (E.crew <= 0 || batEnemySurrenders()) { E.surrendered = true; batSchedule('surrender', 0.95); }
  else if (E.hull <= 0) batSchedule('sunk', 0.95);
  else batSchedule('enemy', 0.9);
  batUpdateCmd(); return true;
}

/* ③ 회피/기동 — 다음 턴 받는 피해 -50%, 도주 확률 +12%
   1.0.9 — 적이 「포격 준비」를 예고한 턴에 회피하면 반격 기회(P.counterReady): 다음 포격 ×1.30 치명타 */
function batPlayerEvade() {
  const P = BAT.P;
  if (!P || BAT.over || BAT.state !== 'choose') return false;
  BAT.state = 'anim';
  P.evadeNext = true; P.maneuver = true;
  const counter = (BAT.enemyIntent === 'fire');
  batSetCourse('evade');
  if (counter) {
    P.counterReady = true;
    bLog('회피 기동 — 적 포격을 흘려보내고 반격 각을 잡습니다! 다음 포격 ×1.30 치명타',
         'Evasive manoeuvre — slip the broadside and line up a counter! Next fire ×1.30 crit');
    batFxText(T('반격 기회!', 'Counter ready!'), P.x, P.y - 92, '#ffe08a', { size: 28, weight: 800, life: 1.15 });
    try { toast(T('🔥 반격 기회! 다음 포격 ×1.30 치명타', '🔥 Counter ready! Next broadside ×1.30 crit'), 2200); } catch (e) { }
  } else {
    bLog('회피 기동 — 바람을 타고 거리를 벌립니다 · 다음 적 포격 피해 -50%',
         'Evasive manoeuvre — opening the range · next enemy broadside -50%');
    batFxText(T('회피 기동', 'Evading'), P.x, P.y - 92, '#8cc8ff');
  }
  batSchedule('enemy', 0.8);
  batUpdateCmd(); return true;
}

/* ⑤ 긴급 수리 — 예비 목재 1로 선체 30% 회복 (2026-12-20 · 초반 10분 손맛: 「위험할 때 수리」) */
function batPlayerRepair() {
  const P = BAT.P, E = BAT.E;
  if (!P || !E || BAT.over || BAT.state !== 'choose') return false;
  /* 1.1.29 final (#50 · 사용자 확정) — 긴급 수리는 전투당 최대 1회 */
  if ((BAT.repairLeft == null ? BAT_REPAIR_MAX : BAT.repairLeft) <= 0) { toast(T('긴급 수리 한도(' + BAT_REPAIR_MAX + '회)를 다 썼습니다 — 이 싸움에서는 더 고칠 수 없습니다', 'Emergency repairs used up (' + BAT_REPAIR_MAX + ' this battle)'), 2200); return false; }
  if ((S.planks || 0) <= 0) { toast(T('예비 목재가 없습니다 — 항구 조선소에서 채우세요', 'No spare timber — refill at a shipyard')); return false; }
  if (P.hull >= P.hullMax) { toast(T('선체가 이미 성합니다', 'The hull is already sound')); return false; }
  BAT.state = 'anim';
  BAT.repairLeft = Math.max(0, (BAT.repairLeft == null ? BAT_REPAIR_MAX : BAT.repairLeft) - 1);
  S.planks = Math.max(0, (S.planks || 0) - 1);
  const gain = (typeof p4BattleRepairGain === 'function') ? p4BattleRepairGain() : Math.round(P.hullMax * BAT_REPAIR_RATE);
  const _h0 = P.hull;
  P.hull = Math.min(P.hullMax, P.hull + gain);
  const real = Math.round(P.hull - _h0);   /* 2026-12-23(4차) — 상한에 걸린 몫을 빼고 실제 회복량만 표시(전투 HUD 수치와 일치) */
  bLog('긴급 수리 — 예비 목재 1을 써서 선체 +' + real + ' → ' + Math.round(P.hull) + '/' + P.hullMax + ' (남은 목재 ' + (S.planks || 0) + ' · 남은 수리 ' + BAT.repairLeft + '/' + BAT_REPAIR_MAX + ')', 'Emergency repair — 1 spare timber for hull +' + real + ' → ' + Math.round(P.hull) + '/' + P.hullMax + ' (' + (S.planks || 0) + ' timber · repair ' + BAT.repairLeft + '/' + BAT_REPAIR_MAX + ')');
  batFxText(T('수리 +', 'Repair +') + real, P.x, P.y - 92, '#8ee39a');
  BAT.lastRepair = { gain: real, planks: S.planks, hull: P.hull, left: BAT.repairLeft };
  syncHUD();
  batHUD();
  batSchedule('enemy', 0.85);
  batUpdateCmd();
  return true;
}

/* ④ 도주 — 속도·풍향 기반 탈출 판정, 실패 시 적의 추격 포화 */
function batPlayerFlee() {
  const P = BAT.P;
  if (!P || BAT.over || BAT.state !== 'choose') return false;
  if (BAT.story) { toast(T('이 싸움에서는 물러설 수 없다 — 맞서야 한다', 'There is no retreat from this fight'), 2200); return false; }
  BAT.state = 'anim';
  const ch = batFleeChance();
  const roll = batRand();
  const ok = roll < ch;
  BAT.lastFlee = { chance: ch, roll: roll, success: ok, turn: BAT.turn };
  batSetCourse('flee');
  if (ok) {
    bLog('도주 성공 — 돛을 돌려 이탈합니다! (' + Math.round(ch * 100) + '%)', 'Escape succeeds — we slip away! (' + Math.round(ch * 100) + '%)');
    batFxText(T('도주 성공!', 'Escaped!'), P.x, P.y - 96, '#8ee39a');
    batSchedule('flee-ok', 0.8);
  } else {
    bLog('도주 실패 — 적이 추격 포화를 퍼붓습니다! (' + Math.round(ch * 100) + '%)', 'Escape failed — the enemy pours on chase fire! (' + Math.round(ch * 100) + '%)');
    batFxText(T('도주 실패', 'Escape failed'), P.x, P.y - 96, '#ff9d7a');
    batSchedule('enemy-counter', 0.8);
  }
  batUpdateCmd(); return true;
}

/* ---------------- 적 턴 ---------------- */
function batEnemyTurn(counter) {
  const P = BAT.P, E = BAT.E;
  if (!P || !E || BAT.over) return;
  /* 화재 지속 피해 */
  if (E.burnTurns > 0) {
    const bd = 10 + Math.round(E.hullMax * 0.02);
    const _bh0 = E.hull;
    E.hull = Math.max(0, E.hull - bd); E.burnTurns--;
    bLog('적선에 불이 번집니다 — 적 선체 -' + Math.round(_bh0 - E.hull), 'Fire spreads aboard the enemy — hull -' + Math.round(_bh0 - E.hull));
    batFxText('-' + Math.round(_bh0 - E.hull), E.x, E.y - 84, '#ff9d7a');
    if (E.hull <= 0) { batWinSunk(); return; }
    if (batEnemySurrenders()) { E.surrendered = true; batCapturePrompt(); return; }
  }
  if (E.surrendered) { batNextTurn(); return; }
  /* 1.0.9 — 예고한 적의 다음 행동(BAT.enemyIntent)을 그대로 실행한다 */
  let intent = BAT.enemyIntent || 'fire';
  if (counter && E.reload <= 0) intent = 'fire';   /* 도주 실패 추격 포화는 언제나 포격 */
  const blocked = !!BAT.intentBlocked;
  BAT.intentBlocked = false;

  if (intent === 'evade') {
    /* 호송 상선 — 선체가 약해지면 도크를 올리고 달아난다 */
    if (E.def.trait === 'flee' && E.hull < E.hullMax * 0.40 && !blocked) {
      if (batRand() < 0.55) {
        bLog('상선이 돛을 올리고 달아납니다 — 놓쳤습니다', 'The merchant crowds on sail and slips away — lost');
        batEscapeNoLoot(); return;
      }
    }
    if (E.reload > 0) { E.reload--; bLog('적이 포를 재장전하며 기동합니다.', 'The enemy reloads as she manoeuvres.'); }
    if (blocked) {
      bLog('적의 예고된 회피 기동이 무력화되었습니다 — 돛이 찢겨 나갔습니다!', 'Her telegraphed evasive manoeuvre is foiled — sails torn!');
      batFxText(T('회피 무효!', 'Evade foiled!'), E.x, E.y - 92, '#8fd4ff', { size: 26, weight: 800 });
    } else {
      BAT.tbearing = BAT.bearing + batRand(-0.35, 0.35);
      BAT.tdist = clamp(BAT.dist + 260, 300, 1500);
      E.ta = BAT.bearing; P.ta = BAT.bearing + Math.PI;
      bLog('적이 돛을 돌려 회피 기동 — 거리를 벌립니다', 'The enemy turns away — evasive manoeuvre, opening the range');
      batFxText(T('회피 기동', 'Evasive'), E.x, E.y - 92, '#bcd8ee');
    }
    BAT.lastEnemy = { turn: BAT.turn, intent: 'evade', counter: !!counter, blocked: blocked };
    if (batEnemySurrenders()) { E.surrendered = true; batSchedule('surrender', 0.85); batUpdateCmd(); return; }
    batSchedule('next', 0.85);
    batUpdateCmd();
    return;
  }

  if (intent === 'board') {
    if (E.reload > 0) E.reload--;
    /* 돌진 — 거리를 좁혀 접현 */
    BAT.tbearing = BAT.bearing + batRand(-0.25, 0.25);
    BAT.tdist = 240;
    E.ta = BAT.tbearing; P.ta = BAT.tbearing + Math.PI;
    if (blocked) {
      bLog('포도탄 세례에 적의 돌진이 꺾였습니다 — 갑판이 쓸려나갔습니다', 'Grape shot breaks the boarding charge — her deck is swept clean');
      batFxText(T('돌진 저지!', 'Charge stopped!'), E.x, E.y - 92, '#ffd54a', { size: 26, weight: 800 });
      BAT.lastEnemy = { turn: BAT.turn, intent: 'board', counter: !!counter, blocked: true };
    } else {
      const atk = E.crew * (E.def.board || 1) * batRand(0.94, 1.06);
      const def = Math.max(1, P.crew * P.boardMul * batRand(0.94, 1.06));
      if (atk >= def) {
        const loss = Math.max(1, Math.round(Math.ceil(P.crew * 0.14) * (typeof m6CrewLossMul === 'function' ? m6CrewLossMul() : 1)));
        const hd = Math.max(2, Math.round(E.crew * 0.25 * (counter ? 1.25 : 1) * batRand(0.94, 1.06)));
        const _pc0 = P.crew, _ph0 = P.hull;
        P.crew = Math.max(1, P.crew - loss);
        P.hull = Math.max(0, P.hull - hd);
        const _lossR = _pc0 - P.crew, _hdR = Math.round(_ph0 - P.hull);
        bLog('적의 백병전 돌진! 갑판이 뚫렸습니다 — 내 선원 -' + _lossR + ' · 내 선체 -' + _hdR,
             'Enemy boarding charge! They storm the deck — our crew -' + _lossR + ' · hull -' + _hdR);
        BAT.lastEnemy = { turn: BAT.turn, intent: 'board', counter: !!counter, crewLoss: _lossR, dmg: _hdR };
        batFxText('-' + _lossR, P.x, P.y - 84, '#ff9d7a', { size: 28, weight: 800 });
        BAT.shake = 0.34;
        try { if (typeof haptic === 'function') haptic(36); } catch (e) { }   /* 아군 피격 36ms */
        if (P.hull <= 0) { batSchedule('defeat', 0.9); batUpdateCmd(); return; }
      } else {
        const ek = Math.max(1, Math.ceil(E.crew * 0.07));
        const _ec0 = E.crew;
        E.crew = Math.max(0, E.crew - ek);
        const _ekR = Math.round(_ec0 - E.crew);
        bLog('적의 백병전을 격퇴했습니다 — 적 선원 -' + _ekR, 'Enemy boarding repelled — their crew -' + _ekR);
        BAT.lastEnemy = { turn: BAT.turn, intent: 'board', counter: !!counter, repelled: true, enemyCrewLoss: _ekR };
        batFxText(T('백병전 격퇴!', 'Boarding repelled!'), P.x, P.y - 92, '#ffe6ab');
        BAT.shake = 0.24;
      }
    }
    if (batEnemySurrenders()) { E.surrendered = true; batSchedule('surrender', 0.85); batUpdateCmd(); return; }
    batSchedule('next', 0.85);
    batUpdateCmd();
    return;
  }

  /* intent === 'fire' — 예고한 포격 */
  if (E.reload > 0) {
    E.reload--;
    bLog('적이 포를 재장전합니다.', 'The enemy reloads her guns.');
  } else {
    const shots = E.def.shots;
    const rge = (typeof batRangeInfo === 'function') ? batRangeInfo() : { enemyAcc: 1 };
    const hitChance = clamp((E.def.acc - P.evade - (P.evadeNext ? 0.20 : 0)) * rge.enemyAcc, 0.08, 0.92);
    const per = E.def.gun * 24 * (counter ? 1.25 : 1);
    /* 1.1.29 Phase5 (#50) — 적 반격 피해 변동 폭 완화: 명중 수를 기대값의 0.6~1.4배 안으로 묶고, 탄당 굴림도 ±7%로 줄인다(억울한 폭사 방지) */
    const expHits = shots * hitChance;
    let hits = 0;
    for (let i = 0; i < shots; i++) if (batRand() < hitChance) hits++;
    if (expHits >= 0.4) {
      const hLo = Math.max(0, Math.floor(expHits * 0.6)), hHi = Math.max(hLo + 1, Math.ceil(expHits * 1.4));
      hits = clamp(hits, hLo, Math.min(shots, hHi));
    }
    let dmg = 0;
    for (let i = 0; i < hits; i++) dmg += per * batRand(0.93, 1.07);
    dmg = Math.round(dmg * (P.evadeNext ? (P.evadeMul || 0.5) : 1));
    if (typeof regIncomingMul === 'function') { try { dmg = Math.round(dmg * regIncomingMul()); } catch (e) { } }
    if (S.cheat && S.cheat.inv) dmg = 0;
    const _ph0 = P.hull;
    P.hull = Math.max(0, P.hull - dmg);
    const _dmgR = Math.round(_ph0 - P.hull);   /* 2026-12-24(8차) — 실제 반영된 선체 피해만 표시 */
    E.reload = Math.max(0, (E.def.reloadTurns || 1) - 1);
    if (S.cheat && S.cheat.inv) bLog('적의 ' + shots + '문 포격 — 무적, 포탄이 튕겨 나갑니다', 'Enemy ' + shots + '-gun broadside — invincible, shot glances off');
    else bLog('적의 ' + shots + '문 포격 — ' + hits + '발 명중 · 내 선체 -' + _dmgR + (P.evadeNext ? ' (기동 회피)' : ''),
              'Enemy ' + shots + '-gun broadside — ' + hits + ' hit · our hull -' + _dmgR + (P.evadeNext ? ' (evaded)' : ''));
    BAT.lastEnemy = { turn: BAT.turn, intent: 'fire', counter: !!counter, shots: shots, hits: hits, dmg: _dmgR, evaded: !!P.evadeNext };
    batFxVolley(E, P, shots, hits, 'ball');
    if (hits > 0 || _dmgR > 0) { try { if (typeof haptic === 'function') haptic(36); } catch (e) { } }   /* 아군 피격 36ms */
    batFxText(_dmgR ? '-' + _dmgR : T('빗나감', 'Miss'), P.x, P.y - 84, _dmgR ? '#ff9d7a' : '#bcd8ee');
    BAT.shake = hits ? (P.evadeNext ? 0.18 : 0.36) : 0.1;
    P.evadeNext = false; P.maneuver = false; P.evadeMul = 0;
    if (P.hull <= 0) { batSchedule('defeat', 0.9); batUpdateCmd(); return; }
  }
  if (batEnemySurrenders()) { E.surrendered = true; batSchedule('surrender', 0.85); batUpdateCmd(); return; }
  /* M6 — 적도 진로를 바꾼다 */
  if (typeof batEnemyCourse === 'function') batEnemyCourse();
  batSchedule('next', 0.85);
  batUpdateCmd();
}
function batNextTurn() {
  const P = BAT.P; if (!P) return;
  BAT.turn++;
  if (P.reload > 0) P.reload--;
  P.evadeNext = false; P.maneuver = false; P.evadeMul = 0;
  if (typeof regOnNextTurn === 'function') { try { regOnNextTurn(); } catch (e) { } }
  BAT.state = 'choose'; BAT.lock = 0; BAT.pending = null;
  BAT.timing = null; BAT.hitstop = 0;
  batRollEnemyIntent();   /* 1.0.9 — 새 턴의 적 행동을 미리 정해 배지로 예고 */
  BAT.banner = 1.1;
  batUpdateCmd();
  try { batSavePoint(); } catch (e) { }
}
function batRunPending() {
  const pd = BAT.pending; if (!pd || BAT.over) return;
  BAT.pending = null;
  if (pd === 'enemy') batEnemyTurn(false);
  else if (pd === 'enemy-counter') batEnemyTurn(true);
  else if (pd === 'next') batNextTurn();
  else if (pd === 'sunk') batWinSunk();
  else if (pd === 'surrender') batCapturePrompt();
  else if (pd === 'flee-ok') batFinishFlee();
  else if (pd === 'defeat') batDefeat();
}

/* ---------------- 결과 처리 ---------------- */
function batEndCommon() {
  const P = BAT.P;
  if (P) {
    S.hull = Math.max(1, Math.round(P.hull));
    S.sailHp = Math.max(0, Math.round(P.sailHp));
    S.crew = Math.max(1, Math.round(P.crew));
  }
  syncHUD();
}
function batWinSunk() {
  if (BAT.over) return;
  BAT.over = true; BAT.result = 'sunk'; BAT.state = 'over'; BAT.pending = null; BAT.lock = 0;
  try { if (typeof haptic === 'function') haptic([28, 22, 48]); } catch (e) { }   /* 적선 격침 — 강렬한 [28,22,48] */
  const E = BAT.E, def = E.def;
  batEndCommon();
  /* 1.1.29 Phase5 (#52) — 전리품 50% 하향 + 침몰 잔해 인양 보너스(×1.30) */
  let gold = Math.round(batRand(def.loot[0], def.loot[1]) * BAT_LOOT_MUL * BAT_SUNK_SALVAGE);
  if (def.bountyId) gold = Math.round(gold * 0.5);
  if (typeof m6MarqueLootMul === 'function') { try { gold = Math.round(gold * m6MarqueLootMul()); } catch (e) { } }
  S.gold += gold; try { if (typeof goldWhy === 'function') goldWhy('전투 격파 보상', 'battle reward'); } catch (e) { }
  const _fame = batAddFame(def, 'sunk');   /* 비금전 보상 — 명성 */
  let _dFood = 0, _dWater = 0;
  const _getsStores = (def.kind === 'sloop' || def.kind === 'brig' || def.kind === 'galleon' || def.kind === 'boss' || def.kind === 'black_anchor_final');
  if (_getsStores) {
    /* 2026-12-24(8차) — 최대치에 걸렸을 때도 실제 늘어난 양만 표시(예전에는 +10/+8 고정 표기)
       2026-12-25(11차) — 화면 수량과 같은 반올림(storeNum) 기준의 정수 증감만 표시(예: '물 +2.2' 같은 소수 제거) */
    const _f0 = storeNum(S.food), _w0 = storeNum(S.water);
    S.food = Math.min(foodMax(), _f0 + 10); S.water = Math.min(waterMax(), _w0 + 8);
    _dFood = Math.max(0, storeNum(S.food) - _f0); _dWater = Math.max(0, storeNum(S.water) - _w0);
  }
  const noto = (typeof m5CombatNotoriety === 'function') ? m5CombatNotoriety(def, 'sunk') : 0;
  let bounty = null;
  if (def.bountyId && typeof m5GrantBountyReward === 'function') bounty = m5GrantBountyReward(def.bountyId);
  if (BAT.pirate && BAT.pirate.alive != null) BAT.pirate.alive = false;
  BAT.lastReward = { gold: gold, bounty: bounty, noto: noto, fame: _fame, mode: 'sunk' };
  syncHUD();
  let h = '<p><b class="gold">' + num(gold) + ' G</b>' + T('를 획득했습니다.', ' taken from the wreck.') + '</p>';
  const _dv = (v) => String(Math.max(0, Math.round(v)));
  if (_getsStores && (_dFood > 0.05 || _dWater > 0.05)) h += '<p>' + T('식량 +' + _dv(_dFood) + ' · 물 +' + _dv(_dWater), 'Food +' + _dv(_dFood) + ' · water +' + _dv(_dWater)) + '</p>';
  else if (_getsStores) h += '<p style="font-size:calc(var(--u)*15);color:#a99a76">' + T('보급은 이미 가득 차 있습니다', 'Stores are already full') + '</p>';
  if (bounty) h += '<p>' + T('현상금 수배 「' + bounty.ko + '」 해결 — <b class="gold">+' + num(bounty.gold) + ' G</b> · 명성 <b class="gold">+' + bounty.fame + '</b>',
    'Bounty “' + bounty.en + '” taken — <b class="gold">+' + num(bounty.gold) + ' G</b> · fame <b class="gold">+' + bounty.fame + '</b>') + '</p>';
  if (bounty && bounty.gear) h += upBountyGearLineHTML(bounty.gear);
  if (noto) h += '<p>' + T('악명', 'Notoriety') + ' <b style="color:' + (noto > 0 ? '#ff9d7a' : '#8ee39a') + '">' + (noto > 0 ? '+' : '') + noto + '</b></p>';
  if (_fame) h += '<p>' + T('명성', 'Fame') + ' <b style="color:#ffd980">+' + _fame + '</b></p>';
  h += '<div class="sep"></div><p style="font-size:calc(var(--u)*16);color:#a99a76">' +
    T('적선은 천천히 가라앉고 있습니다. 선원들이 노를 젓기 시작합니다.', 'The enemy ship slides beneath the waves. The crew takes up the oars.') + '</p>';
  openSheet(T('전투 승리 · 적선 격침', 'Victory — enemy sunk'), h,
    [[T('계속 항해', 'Sail on'), () => { closeSheet(); fadeTo(() => SCENES.sea.enter({ keep: true })); }, 'primary'],
     [T('귀항', 'Return to port'), () => { closeSheet(); fadeTo(() => seaReturnPort()); }, 'ghost']]);
  if (typeof m5SyncPatrols === 'function') m5SyncPatrols();
  if (typeof m6OnBattleWon === 'function') { try { m6OnBattleWon(def, 'sunk'); } catch (e) { } }
  batUpdateCmd();
}
function batCapturePrompt() {
  if (BAT.over) return;
  BAT.over = true; BAT.result = 'capture'; BAT.state = 'over'; BAT.pending = null; BAT.lock = 0;
  try { if (typeof haptic === 'function') haptic([28, 22, 48]); } catch (e) { }   /* 적선 항복·나포 — 강렬한 [28,22,48] */
  const E = BAT.E, P = BAT.P, def = E.def;
  batEndCommon();
  /* 1.1.29 Phase5 (#52) — 나포 약탈·매각도 50% 하향, 선체 몫 0.35→0.12 · 매각 0.70→0.50 으로 침몰과 균형 */
  let lootGold = Math.round((batRand(def.loot[0], def.loot[1]) + def.prize * BAT_CAPTURE_PRIZE_SHARE) * BAT_LOOT_MUL);
  let sellGold = Math.round(def.prize * BAT_PRIZE_SELL * BAT_LOOT_MUL);
  if (typeof m6MarqueLootMul === 'function') {
    try { const m = m6MarqueLootMul(); lootGold = Math.round(lootGold * m); sellGold = Math.round(sellGold * m); } catch (e) { }
  }
  /* 2026-12-24(8차) — 라파엘 몬토야 나포 보상 +15% 를 안내 시트에 표시되는 값에 미리 반영한다.
     (예전에는 시트를 닫은 뒤에야 +15% 가 적용돼, 약탈 보상 표시와 실제 금화가 달랐다) */
  let _prizeB = 0; try { _prizeB = (typeof m6PrizeBonus === 'function') ? m6PrizeBonus() : 0; } catch (e) { }
  if (_prizeB > 0) { lootGold = Math.round(lootGold * (1 + _prizeB)); sellGold = Math.round(sellGold * (1 + _prizeB)); }
  const capClass = def.capClass || 'bark';
  BAT.captureInfo = { lootGold: lootGold, sellGold: sellGold, capClass: capClass, _p4Prize: _prizeB > 0 ? 1 : 0,
    def: { kind: def.kind, ko: def.ko, en: def.en, prize: def.prize }, bountyId: def.bountyId || null };
  const capName = shipClassName(capClass);
  const claimed = !!(S.shipOwned && S.shipOwned[capClass]);
  bLog('적선이 항복했습니다 — 나포 여부를 정하세요', 'The enemy has surrendered — choose what to do with her');
  const h = '<div class="trcard">' +
    m5Kv(T('적선', 'Enemy ship'), T(def.ko, def.en)) +
    m5Kv(T('선체', 'Hull'), Math.ceil(E.hull) + ' / ' + E.hullMax) +
    m5Kv(T('선원', 'Crew'), E.crew + ' / ' + E.crewMax) +
    m5Kv(T('약탈 보상', 'Plunder'), num(lootGold) + ' G', '#ffd980') +
    m5Kv(T('조선소 매각', 'Shipyard sale'), num(sellGold) + ' G', '#ffd980') +
    m5Kv(T('나포 선종', 'Prize class'), capName + (claimed ? T(' · 이미 보유', ' · owned') : ''), '#8ee39a') +
    '</div>' +
    '<div class="trrumor">' + T('적선이 항복 깃발을 올렸습니다. 어떻게 처리하시겠습니까?', 'The enemy has struck her colours. What will you do with her?') + '</div>' +
    (def.bountyId ? '<p style="font-size:calc(var(--u)*15);color:#ffd980">' + T('현상수배 해적 — 격파·나포 시 현상금과 명성이 지급됩니다.', 'Wanted outlaw — bounty gold and fame are paid on defeat or capture.') + '</p>' : '');
  /* 2026-12-23 — 나포 처리 선택지마다 보상·악명 차이를 함께 표시 */
  let _nLoot = 0, _nSell = 0, _nKeep = 0;
  try {
    if (typeof m5NotorietyPreview === 'function') {
      _nLoot = m5NotorietyPreview(def, 'loot'); _nSell = m5NotorietyPreview(def, 'sell'); _nKeep = m5NotorietyPreview(def, 'keep');
    }
  } catch (e) { }
  const _nTxt = n => n ? (LANG === 'en' ? ' (Noto ' + (n > 0 ? '+' : '') + n + ')' : ' (악명 ' + (n > 0 ? '+' : '') + n + ')') : '';
  openSheet(T('나포 — 항복한 적선', 'Prize — the enemy strikes her colours'), h,
    [[T('🧰 전리품 약탈 후 침몰 — ' + num(lootGold) + ' G' + _nTxt(_nLoot), '🧰 Loot & scuttle — ' + num(lootGold) + ' G' + _nTxt(_nLoot)), () => batCaptureChoose('loot'), 'primary'],
     [T('⚖ 항구 조선소에 매각 — ' + num(sellGold) + ' G' + _nTxt(_nSell), '⚖ Sell at the shipyard — ' + num(sellGold) + ' G' + _nTxt(_nSell)), () => batCaptureChoose('sell'), 'ghost'],
     [T('⚓ 나포 등록 (' + capName + ')' + _nTxt(_nKeep), '⚓ Take as prize (' + capName + ')' + _nTxt(_nKeep)), () => batCaptureChoose('keep'), 'ghost']]);
  const bs = document.querySelectorAll('#mbtns button');
  ['loot', 'sell', 'keep'].forEach((m, i) => { if (bs[i]) bs[i].setAttribute('data-cap', m); });
  batUpdateCmd();
}
function batCaptureChoose(mode) {
  if (BAT.result !== 'capture' || !BAT.captureInfo) return false;
  const ci = BAT.captureInfo, def = BAT.E.def;
  closeSheet();
  BAT.result = mode;
  let h = '';
  if (mode === 'loot') {
    S.gold += ci.lootGold; try { if (typeof goldWhy === 'function') goldWhy('약탈 보상', 'plunder'); } catch (e) { }
    const _f0 = storeNum(S.food), _w0 = storeNum(S.water);
    S.food = Math.min(foodMax(), _f0 + 10); S.water = Math.min(waterMax(), _w0 + 8);
    const _df = Math.max(0, storeNum(S.food) - _f0), _dw = Math.max(0, storeNum(S.water) - _w0);
    const _dv2 = (v) => String(Math.max(0, Math.round(v)));
    h += '<p>' + T('적선에서 <b class="gold">' + num(ci.lootGold) + ' G</b>를 약탈하고 배를 불태워 침몰시켰습니다.',
      'Plundered <b class="gold">' + num(ci.lootGold) + ' G</b> and burned the hull to the waterline.') +
      ((_df > 0.05 || _dw > 0.05) ? T(' <span style="color:#c9bb99">(식량 +' + _dv2(_df) + ' · 물 +' + _dv2(_dw) + ')</span>', ' <span style="color:#c9bb99">(food +' + _dv2(_df) + ' · water +' + _dv2(_dw) + ')</span>') : '') + '</p>';
  } else if (mode === 'sell') {
    S.gold += ci.sellGold; try { if (typeof goldWhy === 'function') goldWhy('나포선 매각', 'prize sold'); } catch (e) { }
    h += '<p>' + T('나포선을 항구 조선소에 넘겨 <b class="gold">' + num(ci.sellGold) + ' G</b> 를 받았습니다.',
      'Sold the prize to the shipyard for <b class="gold">' + num(ci.sellGold) + ' G</b>.') + '</p>';
  } else if (mode === 'keep') {
    const cls = ci.capClass;
    if (!S.shipOwned) S.shipOwned = {};
    const wasOwned = !!S.shipOwned[cls];
    S.shipOwned[cls] = true;
    /* 2027-01-01 — 나포 등록: 함대에 빈 자리(최대 5척)가 있으면 같은 선종이든 다른 선종이든
       그 자리(호위·나포선)에 바로 편성한다. 예전에는 shipOwned 만 켜서, 기함과 같은 선종을
       나포하면 「함대 편성」이 기함(k !== flag)을 걸러 내어 나포선이 사라진 것처럼 보였다.
       식량·물·선원은 기존 함대 공동 운용(S.food·S.water·S.crew · fleetSupplyMult) 그대로다. */
    let fleetAdded = false;
    if (typeof fleetAdd === 'function' && typeof fleetFree === 'function' && fleetFree() > 0) {
      const fr = fleetAdd(cls, 'prize');
      fleetAdded = !!(fr && fr.ok);
    }
    if (fleetAdded) {
      try { if (typeof fleetPersist === 'function') fleetPersist(); } catch (e) { }
      try { shipM4Save(); } catch (e) { }
      const fTxt = fleetSize() + '/' + fleetMax() + T('척', '');
      h += '<p>' + T('나포선 <b class="gold">' + shipClassName(cls) + '</b>' + josaKo(shipClassName(cls), '을') + ' 호위·나포선으로 함대에 편성했습니다. <span style="color:#c9bb99">(함대 ' + fTxt + ')</span>',
        'Took the prize <b class="gold">' + shipClassName(cls) + '</b> into your fleet as an escort/prize ship. <span style="color:#c9bb99">(Fleet ' + fleetSize() + '/' + fleetMax() + ')</span>') + '</p>';
    } else {
      /* 함대가 가득 찼거나(=fleetFree 0) 편성할 수 없을 때 — 기존처럼 보유 함선 등록 */
      shipM4Save();
      let switched = false;
      const sameClass = (shipClassNow() === cls);
      if (!sameClass) switched = setShipClass(cls, true);
      if (switched) {
        h += '<p>' + T('나포선 <b class="gold">' + shipClassName(cls) + '</b>' + josaKo(shipClassName(cls), '을') + ' 선박 슬롯에 등록하고 갈아탔습니다.',
          'Registered the prize <b class="gold">' + shipClassName(cls) + '</b> and took her helm.') + '</p>';
      } else if (sameClass) {
        h += '<p>' + T('나포선 <b class="gold">' + shipClassName(cls) + '</b>' + josaKo(shipClassName(cls), '을') + ' 보유 함선으로 등록했습니다. 지금 타고 있는 기함과 같은 선종입니다.',
          'Registered the prize <b class="gold">' + shipClassName(cls) + '</b> among the ships you own. She is the same class as your flagship.') + '</p>';
      } else {
        h += '<p>' + T('나포선 <b class="gold">' + shipClassName(cls) + '</b>' + josaKo(shipClassName(cls), '을') + ' 보유 함선으로 등록했습니다. 화물이 많아 지금은 기존 배를 유지합니다.',
          'Registered the prize <b class="gold">' + shipClassName(cls) + '</b> in your fleet. Too much cargo to board her now, so you keep your ship.') + '</p>';
      }
      h += '<p style="font-size:calc(var(--u)*15);color:#a99a76">' + T('함대가 가득 차 있습니다 (함대 ' + fleetSize() + '/' + fleetMax() + '척). 「함대 편성」에서 자리를 비우면 호위·나포선으로 편성할 수 있습니다.',
        'Your fleet is full (' + fleetSize() + '/' + fleetMax() + '). Free a berth in Fleet formation to add her as an escort or prize ship.') + '</p>';
      if (wasOwned) h += '<p style="font-size:calc(var(--u)*15);color:#a99a76">' + T('이미 보유한 선종입니다.', 'You already owned this class.') + '</p>';
    }
  }
  let bounty = null;
  if (def.bountyId && typeof m5GrantBountyReward === 'function') bounty = m5GrantBountyReward(def.bountyId);
  if (bounty) h += '<p>' + T('현상금 수배 「' + bounty.ko + '」 해결 — <b class="gold">+' + num(bounty.gold) + ' G</b> · 명성 <b class="gold">+' + bounty.fame + '</b>',
    'Bounty “' + bounty.en + '” taken — <b class="gold">+' + num(bounty.gold) + ' G</b> · fame <b class="gold">+' + bounty.fame + '</b>') + '</p>';
  if (bounty && bounty.gear && typeof upBountyGearLineHTML === 'function') h += upBountyGearLineHTML(bounty.gear);
  const noto = (typeof m5CombatNotoriety === 'function') ? m5CombatNotoriety(def, mode) : 0;
  if (noto) h += '<p>' + T('악명', 'Notoriety') + ' <b style="color:' + (noto > 0 ? '#ff9d7a' : '#8ee39a') + '">' + (noto > 0 ? '+' : '') + noto + '</b></p>';
  /* 1.1.29 final — `if (_cfame)` 가 `const _cfame` 보다 먼저라 나포 선택 직후 ReferenceError(TDZ)로 명성 지급·결과 시트가 통째로 중단되던 것: 명성 지급을 먼저 계산하고 표시한다 */
  if (BAT.pirate && BAT.pirate.alive != null) BAT.pirate.alive = false;
  const _cfame = batAddFame(def, mode === 'loot' ? 'sunk' : mode);   /* 비금전 보상 — 명성 */
  if (_cfame) h += '<p>' + T('명성', 'Fame') + ' <b style="color:#ffd980">+' + _cfame + '</b></p>';
  BAT.lastReward = { gold: (mode === 'loot' ? ci.lootGold : mode === 'sell' ? ci.sellGold : 0), bounty: bounty, noto: noto, fame: _cfame, mode: mode };
  syncHUD();
  openSheet(T('나포 완료', 'Prize taken'), h,
    [[T('계속 항해', 'Sail on'), () => { closeSheet(); fadeTo(() => SCENES.sea.enter({ keep: true })); }, 'primary'],
     [T('귀항', 'Return to port'), () => { closeSheet(); fadeTo(() => seaReturnPort()); }, 'ghost']]);
  if (typeof m5SyncPatrols === 'function') m5SyncPatrols();
  if (typeof m6OnBattleWon === 'function') { try { m6OnBattleWon(def, mode); } catch (e) { } }
  return true;
}
function batDefeat() {
  if (BAT.over) return;
  BAT.over = true; BAT.result = 'defeat'; BAT.state = 'over'; BAT.pending = null; BAT.lock = 0;
  /* 2026-12-25(10차) — 최종전 패배: 대본의 재도전 루프(꺼진 선체 182/520 로 즉시 재시작)를 끊고 항구 귀환으로 */
  try { if (BAT.p4Boss && typeof p4BossOnDefeat === 'function') p4BossOnDefeat(); } catch (e) { }
  const P = BAT.P;
  /* 1.1.29 Phase5 (#53) — 최종전 패배는 재도전 비용을 낮춘다: 수리비 0 · 화물 손실 0 · 선체 55% 정비 · 예비 목재 +1 */
  const _boss = !!BAT.p4Boss;
  const fee = _boss ? 0 : Math.min(S.gold, 150 + Math.round(S.gold * 0.04));
  S.gold -= fee;
  let lostQty = 0;
  if (!_boss && S.cargo) for (const gid of Object.keys(S.cargo)) {
    const c = S.cargo[gid]; if (!c || c.qty <= 0) continue;
    const nq = Math.floor(c.qty * 0.7);
    lostQty += c.qty - nq;
    if (nq <= 0) delete S.cargo[gid]; else c.qty = nq;
  }
  if (_boss) {
    S.hull = Math.max(80, Math.round(S.hullMax * 0.55));
    S.sailHp = Math.max(60, Math.round((S.sailMax || 200) * 0.6));
    S.crew = Math.max(8, Math.round((P.crewMax || 40) * 0.65));
    try { const pmax = S.planksMax || 5; S.planks = Math.min(pmax, (S.planks || 0) + 1); } catch (e) { }
  } else {
    S.hull = Math.max(80, Math.round(S.hullMax * 0.35));
    S.sailHp = Math.max(40, Math.round((S.sailMax || 200) * 0.4));
    S.crew = Math.max(6, Math.round((P.crewMax || 40) * 0.5));
  }
  try { SEA._resumeTarget = null; } catch (e) { }   /* 1.1.14 — 패배·난파 귀환은 자동항해를 이어가지 않는다 */
  const np = m5NearestHomePort();
  SEA.lastPort = np.id; SEA.departPort = np.id;
  try {
    seaDockPoint(np);
    SEA.ship.x = np.dx; SEA.ship.y = np.dy; SEA.ship.v = 0; SEA.ship.a = -Math.PI / 2;
  } catch (e) { }
  if (BAT.pirate && BAT.pirate.x != null) BAT.pirate.cool = performance.now() + 15000;
  syncHUD();
  const portName = (np.id === 'london') ? T('런던', 'London') : (np.id === 'plymouth') ? T('플리머스', 'Plymouth') : (np.id === 'lisbon') ? T('리스본', 'Lisbon') : np.name;
  if (_boss) {
    const hb = '<p style="color:#ff9d7a">' + T('「검은 닻」의 포문 앞에서 배를 잃었습니다. 그러나 이번 패배의 대가는 가볍습니다 — 정비만 하면 곧바로 다시 겨룰 수 있습니다.',
      'You lost the ship before “Black Anchor”’s guns. But this defeat costs little — refit and challenge her again at once.') + '</p>' +
      '<div class="sep"></div>' +
      '<p>' + T('수리비', 'Repair fee') + ' <b class="gold">0 G</b> (' + T('면제', 'waived') + ')</p>' +
      '<p>' + T('화물 손실', 'Cargo lost') + ' <b class="gold">' + T('없음', 'none') + '</b></p>' +
      '<p>' + T('선체', 'Hull') + ' <b class="gold">' + Math.round(S.hull) + ' / ' + S.hullMax + '</b> · ' + T('선원', 'Crew') + ' <b class="gold">' + Math.round(S.crew) + '</b> · ' + T('예비 목재', 'Spare timber') + ' <b class="gold">' + (S.planks || 0) + '</b> · ' + T('금화', 'Gold') + ' <b class="gold">' + num(S.gold) + ' G</b></p>' +
      '<div class="sep"></div><p style="font-size:calc(var(--u)*16);color:#a99a76">' +
      T('항구로 돌아가면 마틴의 전술 한 줄과 함께 다시 출전할 수 있습니다. 패배의 원인을 돌아보고 다시 나서세요.', 'Once back in port, Martin’s one line of tactics will bring you to the fight again. Study what went wrong and sail once more.') + '</p>';
    BAT.lastDefeat = { fee: 0, lostQty: 0, port: np.id, gold: S.gold, boss: true };
    bLog('「검은 닻」에게 패했습니다 — 재도전 비용 없음 (선체 ' + Math.round(S.hull) + '/' + S.hullMax + ')', 'Defeated by “Black Anchor” — no retry cost (hull ' + Math.round(S.hull) + '/' + S.hullMax + ')');
    openSheet(T('후퇴 — 그러나 다시 겨룰 수 있습니다', 'Withdrawn — but the fight is yours to retake'), hb,
      [[T('항구로 돌아가 다시 출항', 'Back to port and sail out again'), () => { closeSheet(); fadeTo(() => { seaReturnPort(); setTimeout(() => { try { if (window.m9AutoSave) window.m9AutoSave(); } catch (e) { } }, 1500); }); }, 'primary']]);
    if (typeof m5SyncPatrols === 'function') m5SyncPatrols();
    batUpdateCmd();
    return;
  }
  const h = '<p style="color:#ff9d7a">' + T('선체가 부서져 표류했습니다. 구조선이 선원들을 건져 올려 ' + portName + ' 근해에 내려 주었습니다.',
    'Your hull broke up and you drifted. A rescue ship hauled the crew aboard and set you down off ' + portName + '.') + '</p>' +
    '<div class="sep"></div>' +
    '<p>' + T('수리비', 'Repair fee') + ' <b style="color:#ff9d7a">-' + num(fee) + ' G</b></p>' +
    '<p>' + T('화물 손실', 'Cargo lost') + ' ' + (lostQty > 0
      ? '<b style="color:#ff9d7a">-' + lostQty + T('개', ' units') + '</b> (30%)'
      : '<b class="gold">' + T('없음 — 실을 화물이 없었습니다', 'none — no cargo aboard') + '</b>') + '</p>' +
    '<p>' + T('선체', 'Hull') + ' <b class="gold">' + Math.round(S.hull) + ' / ' + S.hullMax + '</b> · ' + T('금화', 'Gold') + ' <b class="gold">' + num(S.gold) + ' G</b></p>' +
    '<div class="sep"></div><p style="font-size:calc(var(--u)*16);color:#a99a76">' +
    T('전 재산을 잃은 것은 아닙니다. 항구에서 정비하고 다시 나서세요.', 'You have not lost everything. Refit at port and sail again.') + '</p>';
  bLog('선체가 부서져 표류했습니다 — ' + portName + ' 근해로 구조되었습니다', 'Hull broken — rescued off ' + portName);
  BAT.lastDefeat = { fee: fee, lostQty: lostQty, port: np.id, gold: S.gold };
  openSheet(T('표류 — 간신히 목숨을 건졌습니다', 'Adrift — you barely survive'), h,
    [[T('항구로 돌아가기', 'Return to port'), () => { closeSheet(); fadeTo(() => { seaReturnPort(); setTimeout(() => { try { if (window.m9AutoSave) window.m9AutoSave(); } catch (e) { } }, 1500); }); }, 'primary']]);
  if (typeof m5SyncPatrols === 'function') m5SyncPatrols();
  batUpdateCmd();
}
function batFinishFlee() {
  const P = BAT.P;
  BAT.over = true; BAT.result = 'flee'; BAT.state = 'over'; BAT.pending = null; BAT.lock = 0;
  batEndCommon();
  const until = performance.now() + 18000;
  SEA.immune = until; SEA.auto = false; NAV.path = null;
  if (BAT.pirate && BAT.pirate.x != null) {
    BAT.pirate.cool = until;
    const a = Math.atan2(BAT.pirate.y - SEA.ship.y, BAT.pirate.x - SEA.ship.x);
    BAT.pirate.x += Math.cos(a) * 300; BAT.pirate.y += Math.sin(a) * 300;
    try { seaPushOut(BAT.pirate, 42); } catch (e) { }
  }
  toast(T('도주 성공 — 18초간 적이 접근하지 않습니다', 'Escaped — the enemy holds off for 18 seconds'), 2600);
  setTimeout(() => { fadeTo(() => SCENES.sea.enter({ keep: true })); }, 420);
}
function batEscapeNoLoot() {
  BAT.over = true; BAT.result = 'enemy-escaped'; BAT.state = 'over'; BAT.pending = null; BAT.lock = 0;
  batEndCommon();
  if (BAT.pirate && BAT.pirate.alive != null) BAT.pirate.alive = false;
  toast(T('상선이 달아났습니다 — 전리품을 얻지 못했습니다', 'The merchant got away — no prize'), 2400);
  setTimeout(() => { fadeTo(() => SCENES.sea.enter({ keep: true })); }, 450);
}
function repairAll() {
  if (BAT.P) {
    BAT.P.hull = BAT.P.hullMax; BAT.P.sailHp = BAT.P.sailMax; BAT.P.crew = BAT.P.crewMax; BAT.P.reload = 0;
    batHUD(); batUpdateCmd();
  }
}

/* =========================================================================
   이펙트 — 포탄 포물선 · 물보라 · 명중 폭발 · 포구 연기
   ========================================================================= */
function batFxText(txt, x, y, color, opt) {
  const o = opt || {};
  BAT.fx.push({ kind: 'txt', text: txt, x: x, y: y, t: 0, life: o.life || 0.95, color: color || '#ffdf9d',
    size: o.size || 24, weight: o.weight || 500, attach: o.attach || null, slot: o.slot || 0, slots: o.slots || 1 });
}
function batFxVolley(from, to, shots, hits, ammo, mine) {
  const n = Math.max(1, shots | 0);
  const flags = [];
  for (let i = 0; i < n; i++) flags.push(i < hits);
  for (let i = flags.length - 1; i > 0; i--) {
    const j = Math.floor(batRand() * (i + 1));
    const t = flags[i]; flags[i] = flags[j]; flags[j] = t;
  }
  const ang = Math.atan2(to.y - from.y, to.x - from.x);
  for (let i = 0; i < 4; i++) {
    BAT.fx.push({ kind: 'smoke', x: from.x + Math.cos(ang) * 34 + batRand(-16, 16), y: from.y + Math.sin(ang) * 34 + batRand(-16, 16), t: 0, life: 0.95 });
  }
  let vibMarked = false;
  for (let i = 0; i < n; i++) {
    const hit = flags[i];
    const side = batRand() < 0.5 ? -1 : 1;
    const mx = hit ? to.x + batRand(-28, 28) : to.x + side * batRand(70, 160);
    const my = hit ? to.y + batRand(-24, 24) : to.y + batRand(50, 150);
    /* 내 포격의 첫 명중탄에만 탄착 햅틱(24ms) 표식 — 한 번 포격에 한 번만 진동한다 */
    const vib = !!(mine && hit && !vibMarked);
    if (vib) vibMarked = true;
    BAT.balls.push({
      x0: from.x + Math.cos(ang) * 26 + batRand(-14, 14), y0: from.y + Math.sin(ang) * 26 + batRand(-14, 14),
      tx: mx, ty: my, x: from.x, y: from.y, h: 0, t: -i * 0.055, dur: batRand(0.42, 0.54),
      arc: batRand(80, 130), water: !hit, kind: ammo || 'ball', done: false, vib: vib
    });
  }
}
function batUpdateBalls(dt) {
  for (const b of BAT.balls) {
    if (b.done) continue;
    b.t += dt;
    if (b.t < 0) continue;
    const k = Math.min(1, b.t / b.dur);
    b.x = lerp(b.x0, b.tx, k); b.y = lerp(b.y0, b.ty, k);
    b.h = Math.sin(Math.PI * k) * b.arc;
    if (k >= 1) {
      b.done = true;
      BAT.fx.push({ kind: b.water ? 'splash' : 'hit', x: b.tx, y: b.ty, t: 0, life: b.water ? 0.55 : 0.45, r: b.water ? 30 : 42, fire: b.kind === 'fire' });
      if (b.vib && !b.water) { try { if (typeof haptic === 'function') haptic(24); } catch (e) { } }   /* 내 포격 명중 — 24ms */
    }
  }
  BAT.balls = BAT.balls.filter(b => !b.done);
}
function batUpdateFx(dt) {
  for (const f of BAT.fx) f.t += dt;
  BAT.fx = BAT.fx.filter(f => f.t < f.life);
}

/* =========================================================================
   HUD · 지휘 패널
   ========================================================================= */
function batHUD() {
  const P = BAT.P, E = BAT.E;
  if (!P || !E) return;
  const set = (id, cur, max, txt) => {
    const i = document.getElementById(id); if (i) i.style.width = Math.max(0, Math.min(100, cur / max * 100)) + '%';
    if (txt) { const t = document.getElementById(txt); if (t) t.textContent = Math.ceil(cur) + '/' + max; }
  };
  set('bp_h', P.hull, P.hullMax, 'bpT');
  set('bp_s', P.sailHp, P.sailMax, 'bpST');
  set('bp_c', P.crew, P.crewMax, 'bpCT');
  set('be_h', E.hull, E.hullMax, 'beT');
  set('be_s', E.sailHp, E.sailMax, 'beST');
  set('be_c', E.crew, E.crewMax, 'beCT');
  const nm = document.getElementById('batEName');
  if (nm) {
    /* 2026-12-25(10차) — 적 이름표가 잘리던 것: 최종 기함은 짧은 이름을 쓰고, 그래도 넘치면 한 줄을 유지한 채 글자만 줄인다 */
    const dn = BAT.enemyDef || null;
    const shortP4 = !!(dn && dn.short && typeof BAT !== 'undefined' && BAT.p4Boss);
    const nmTxt = dn ? T(shortP4 ? dn.short.ko : dn.ko, shortP4 ? dn.short.en : dn.en) : '';
    if (nm._lastTxt !== nmTxt) {
      nm._lastTxt = nmTxt; nm.textContent = nmTxt;
      try {
        nm.style.fontSize = ''; nm.style.whiteSpace = 'nowrap'; nm.style.overflow = 'hidden'; nm.style.textOverflow = 'clip';
        let fs = 18;
        for (let i = 0; i < 8; i++) {
          if (nm.scrollWidth <= nm.clientWidth + 1) break;
          fs -= 1.1; nm.style.fontSize = 'calc(var(--u)*' + fs.toFixed(1) + ')';
        }
      } catch (e) { }
    }
  }
  /* 2026-12-25(10차) — 적 선체 숫자(900/900)가 칸에 딱 붙어 잘리지 않게: 한 줄 고정·오른쪽 정렬 유지 */
  try { ['beT', 'beST', 'beCT', 'bpT', 'bpST', 'bpCT'].forEach(id => { const el = document.getElementById(id); if (el) { el.style.whiteSpace = 'nowrap'; } }); } catch (e) { }
  const pn = document.getElementById('batPName');
  if (pn) pn.textContent = T('내 배 · ', 'Ship · ') + shipClassName(P.cls);
  drawWindDial();
}
function drawWindDial() {
  const c = document.getElementById('windcv'); if (!c) return;
  const g = c.getContext('2d'), W = c.width, H = c.height, cx = W / 2, cy = H / 2, R = 46;
  g.clearRect(0, 0, W, H);
  g.save();
  const rg = g.createRadialGradient(cx, cy - 8, 4, cx, cy, R);
  rg.addColorStop(0, '#1b2946'); rg.addColorStop(1, '#070d1a');
  g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fillStyle = rg; g.fill();
  g.lineWidth = 4; g.strokeStyle = '#c9a353'; g.stroke();
  g.lineWidth = 1; g.strokeStyle = 'rgba(201,163,83,.45)';
  g.beginPath(); g.arc(cx, cy, R - 9, 0, TAU); g.stroke();
  g.save(); g.translate(cx, cy); g.rotate(S.wind.a);
  g.strokeStyle = '#8fd0ff'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-R + 16, 0); g.lineTo(R - 16, 0); g.stroke();
  g.beginPath(); g.moveTo(R - 16, 0); g.lineTo(R - 27, -6); g.lineTo(R - 27, 6); g.closePath(); g.fillStyle = '#8fd0ff'; g.fill();
  g.restore();
  g.fillStyle = 'rgba(201,163,83,.92)'; g.font = '500 10px "Hahmlet","Noto Serif KR",serif'; g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.fillText(T('바람', 'WIND'), cx, 31);
  g.restore();
  const wt = document.getElementById('windtxt');
  if (wt) wt.textContent = windNameShort() + ' ' + Math.round(S.wind.s) + T('노트', '');
}
function windNameShort() {
  const a = ((S.wind.a % TAU) + TAU) % TAU;
  /* 2026-12-25(11차) — 한글 모드에서는 방위도 한글로(예전에는 늘 'NE' 같은 영문 방위) */
  if (typeof LANG !== 'undefined' && LANG !== 'en') return ['동', '남동', '남', '남서', '서', '북서', '북', '북동'][Math.round(a / (Math.PI / 4)) % 8];
  return ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'][Math.round(a / (Math.PI / 4)) % 8];
}
const BSVG_FLEE = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' shape-rendering='crispEdges'>" +
  "<rect x='11' y='3' width='3' height='24' fill='#e8d3a0'/>" +
  "<rect x='14' y='5' width='11' height='4' fill='#f6e6bc'/><rect x='14' y='9' width='9' height='4' fill='#e8d3a0'/>" +
  "<rect x='14' y='13' width='11' height='4' fill='#f6e6bc'/><rect x='14' y='17' width='7' height='3' fill='#e8d3a0'/>" +
  "<rect x='3' y='25' width='22' height='3' fill='#9fd4ff'/><rect x='22' y='22' width='6' height='3' fill='#9fd4ff'/>" +
  "<rect x='5' y='22' width='6' height='3' fill='#9fd4ff'/></svg>");

function batUpdateCmd() {
  const P = BAT.P, E = BAT.E;
  const box = document.getElementById('batcmd'); if (!box || !P || !E) return;
  const logEl = document.getElementById('bcLog');
  if (logEl) {
    const l = BAT.log.slice(-2);
    logEl.innerHTML = l.map((e, i) => '<div class="' + (i === l.length - 1 ? 'l1' : 'l2') + '">' + (LANG === 'en' ? e.en : e.ko) + '</div>').join('');
    /* 2026-12-20 — 첫 해전 한 줄 가이드 (「배 옆면 맞출 때 포격 · 위험할 때 수리」) */
    if (typeof p4BattleGuideHTML === 'function') { try { const gh = p4BattleGuideHTML(); if (gh) logEl.innerHTML += gh; } catch (e) { } }
  }
  /* 1.1.29 (#37) — 기본은 포격·접근·수리·도주 4개. 탄종·사격 모드 줄은 「포격」을 골랐을 때만 연다 */
  const ammoOpen = !!BAT.ammoOpen;
  const ammoEl = document.getElementById('bcAmmo');
  if (ammoEl) {
    ammoEl.style.display = ammoOpen ? '' : 'none';
    ammoEl.innerHTML = '<div class="binfo" style="flex:0 0 auto;font-size:calc(var(--u)*14);color:#ffd980;font-weight:800">' + T('탄종', 'Shot') + '</div>' + BAT_AMMO.map(a => {
      const n = BAT.ammoN[a.id] || 0;
      return '<button class="bchip' + (BAT.ammo === a.id ? ' on' : '') + (n <= 0 ? ' dis' : '') + '" data-ammo="' + a.id + '" title="' + T('포격 명령 1회 = 탄약 1발 소모 (일제사격 6발 · 집중포화 3발 발사)', 'One fire order uses 1 shot (broadside fires 6, focus 3)') + '">' +
        (LANG === 'en' ? a.en : a.ko) + '<span class="n">×' + n + '</span></button>';
    }).join('') + '<div class="binfo" style="flex:1 1 0;font-size:calc(var(--u)*12);line-height:1.15">' +
      T('포격 1회 = 탄약 1발', '1 fire = 1 shot') + '</div>';
    ammoEl.querySelectorAll('[data-ammo]').forEach(b => { b.onclick = () => batSetAmmo(b.getAttribute('data-ammo')); });
  }
  const modeEl = document.getElementById('bcMode');
  if (modeEl) {
    modeEl.style.display = ammoOpen ? '' : 'none';
    const cls = shipClassName(P.cls);
    const info = T('화력 +' + Math.round(P.gunsMod * 100) + '% · 장전 ' + P.reloadMax + '턴' +
      ((BAT.escorts && BAT.escorts.length) ? ' · 호위 ' + BAT.escorts.length + '척' : ''),
      'Guns +' + Math.round(P.gunsMod * 100) + '% · reload ' + P.reloadMax +
      ((BAT.escorts && BAT.escorts.length) ? ' · escorts ' + BAT.escorts.length : ''));
    modeEl.innerHTML =
      '<button class="bchip' + (BAT.fireMode === 'volley' ? ' on' : '') + '" data-bmode="volley">' + T('일제사격', 'Broadside') + '</button>' +
      '<button class="bchip' + (BAT.fireMode === 'focus' ? ' on' : '') + '" data-bmode="focus">' + T('집중포화', 'Focus fire') + '</button>' +
      /* 1.0.9 — 작고 깔끔한 자동 사격 토글 (기본 OFF · localStorage 유지) */
      '<button class="bchip bauto' + (BAT.auto ? ' on' : '') + '" data-batauto="1" title="' + T('자동 사격 — 조준 없이 바로 유효타(×1.0)', 'Auto fire — fires at once for a good hit (×1.0)') + '">' +
        T('자동', 'AUTO') + '<span class="n">' + (BAT.auto ? 'ON' : 'OFF') + '</span></button>' +
      '<div class="binfo" style="flex:1.9 1 0">' + info + '</div>';
    modeEl.querySelectorAll('[data-bmode]').forEach(b => { b.onclick = () => batSetFireMode(b.getAttribute('data-bmode')); });
    const ab = modeEl.querySelector('[data-batauto]'); if (ab) ab.onclick = () => batToggleAuto();
  }
  const cmdEl = document.getElementById('bcCmds');
  if (cmdEl) {
    const can = BAT.state === 'choose' && !BAT.over;
    const reloading = P.reload > 0;
    const am = BAT_AMMO_BY_ID[BAT.ammo] || BAT_AMMO_BY_ID.ball;
    const amName = LANG === 'en' ? am.en : am.ko;
    const fireSmall = reloading ? T('재장전 ' + P.reload + '턴', 'Reload ' + P.reload + ' turn') :
      (BAT.fireMode === 'focus' ? T('집중포화 · ', 'Focus · ') : T('일제사격 · ', 'Broadside · ')) + amName;
    /* 1.0.9 — 적 예고에 맞은 상성 카운터를 버튼에 바로 안내 (조준 타이밍 중에는 카운터 확정 시에만 표시) */
    const _intent = BAT.enemyIntent;
    const fireHints = [];
    if (!reloading && BAT.state === 'choose') {
      if (_intent === 'evade' && BAT.ammo === 'chain') fireHints.push(T('회피 무효 +25%', 'evade foiled +25%'));
      if (_intent === 'board' && BAT.ammo === 'grape') fireHints.push(T('돌진 저지!', 'charge stopped!'));
    }
    if (P.counterReady) fireHints.push(T('반격 치명타 ×1.30', 'counter crit ×1.30'));
    const fireSmall2 = fireSmall + (fireHints.length ? ' · ' + fireHints.join(' · ') : '');
    const fleePct = Math.round(batFleeChance() * 100);
    /* 2026-12-23 — 선택지별 보상·위험 표시: 전리품·나포·회피·수리·도주 계산과 같은 함수에서 뽑는다 */
    const en = (typeof LANG !== 'undefined' && LANG === 'en');
    const def = (E && E.def) || {};
    let lootMul = 1; try { if (typeof m6MarqueLootMul === 'function') lootMul = m6MarqueLootMul(); } catch (e) { }
    const bMul = def.bountyId ? 0.5 : 1;
    const L0 = (def.loot && def.loot[0]) || 0, L1 = (def.loot && def.loot[1]) || 0;
    /* 2026-12-24(8차) — 격파·나포 실제 지급식과 같은 순서로 끝값을 계산한다.
       격파: round(round(rand×현상금0.5)×전리품배수) / 나포: round(round(rand+상금×0.35)×배수×(1+나포보너스)) */
    /* 1.1.29 Phase5 (#52) — 실제 지급식과 같은 순서(전리품 50% · 침몰 인양 ×1.30 · 나포 선체 몫 0.12 · 매각 0.50) */
    const _sunkG = (L) => Math.round(Math.round(L * bMul) * BAT_LOOT_MUL * BAT_SUNK_SALVAGE * lootMul);
    const lootLo = _sunkG(L0), lootHi = _sunkG(L1);
    const prize = def.prize || 0;
    let _pBonus = 0; try { if (typeof m6PrizeBonus === 'function') _pBonus = m6PrizeBonus(); } catch (e) { }
    const _capG = (L) => Math.round(Math.round(Math.round((L + prize * BAT_CAPTURE_PRIZE_SHARE) * BAT_LOOT_MUL) * lootMul) * (1 + _pBonus));
    const capLo = _capG(L0), capHi = _capG(L1);   /* 나포 약탈은 현상금 0.5배가 붙지 않는다 */
    const sellLo = Math.round(prize * BAT_PRIZE_SELL * BAT_LOOT_MUL * lootMul * (1 + _pBonus));
    const inc = (typeof batIncomingPreview === 'function') ? batIncomingPreview() : null;
    const incTxt = (inc && inc.hi > 0) ? ('-' + inc.lo + '~-' + inc.hi) : '';
    let notoFire = 0, notoBoard = 0;
    try {
      if (typeof m5NotorietyPreview === 'function') {
        notoFire = m5NotorietyPreview(def, 'sunk');
        notoBoard = Math.max(m5NotorietyPreview(def, 'loot'), m5NotorietyPreview(def, 'sell'), m5NotorietyPreview(def, 'keep'));
      }
    } catch (e) { }
    const notoAdd = (n) => n ? (en ? (' · Noto ' + (n > 0 ? '+' : '') + n) : (' · 악명 ' + (n > 0 ? '+' : '') + n)) : '';
    const rGainFull = (typeof p4BattleRepairGain === 'function') ? p4BattleRepairGain() : Math.round(P.hullMax * BAT_REPAIR_RATE);
    const rGain = Math.min(rGainFull, Math.max(0, Math.round(P.hullMax - P.hull)));
    const rLeft = (BAT.repairLeft == null ? BAT_REPAIR_MAX : BAT.repairLeft);
    const far = BAT.dist > 470;
    /* 1.1.29 (#37·#45·#49) — 기본 행동 4개(포격·접근·수리·도주)로 줄이고,
       탄종은 「포격」을 누르면 나타난다. 회피 기동은 별도 행(#bcExtra)으로 분리한다. */
    const evadeRw = _intent === 'fire' ? T('피해 -50% · 반격 기회 ×1.30', 'dmg −50% · counter ×1.30') : T('다음 피격 -50% · 도주 +12%', 'next hit −50% · flee +12%');
    const btns = [
      { a: 'fire', img: iconURI('ball'), label: ammoOpen ? T('발사!', 'Fire!') : T('포격', 'Fire!'),
        small: reloading ? T('재장전 ' + P.reload + '턴', 'Reload ' + P.reload + ' turn')
          : (ammoOpen ? fireSmall2 : (T('누르면 탄종 선택', 'Pick shot') + ' · ' + amName)),
        primary: true, dis: !can || reloading || (BAT.ammoN[BAT.ammo] || 0) <= 0,
        rw: '💰 ' + num(lootLo) + '–' + num(lootHi) + ' G',
        rk: '⚠ ' + T('반격 · 재장전 ' + P.reloadMax + '턴', 'return fire · reload ' + P.reloadMax) + notoAdd(notoFire) },
      { a: 'board', img: iconURI('swords'), label: T('접근', 'Close in'), small: far ? T('접근 기동', 'Close the range') : T('갈고리 나포', 'Grapple & take'), dis: !can,
        rw: far ? ('➤ ' + T('다음 턴 접현', 'Grapple next turn')) : ('💰 ' + T('약탈 ', 'loot ') + num(capLo) + '–' + num(capHi) + ' G · ' + T('매각 ', 'sale ') + num(sellLo) + ' G' + (_intent === 'evade' ? ' · ' + T('회피 무효 +25%', 'evade foiled +25%') : '')),
        /* 1.1.29 Phase5 (#50) — 접근(접현) 전에 예상 피해를 미리 보여 준다 */
        rk: far
          ? (incTxt ? ('⚠ ' + T('접근 중 예상 피해 ' + incTxt, 'est. damage while closing ' + incTxt)) : ('⚠ ' + T('접근 중 적 포격', 'hit while closing')))
          : (E.hull / E.hullMax > 0.72 && !E.surrendered
              ? ('⚠ ' + T('접현 실패 시 반격 ' + (() => { const g = E.def.gun || 1; return '-' + Math.round(g * 8 * 1.9) + '~-' + Math.round(g * 14 * 1.9); })(), 'if repelled: ' + (() => { const g = E.def.gun || 1; return '-' + Math.round(g * 8 * 1.9) + '~-' + Math.round(g * 14 * 1.9); })()) + notoAdd(notoBoard))
              : ('⚠ ' + T('내 선원 -7% · 선체·선원 손실', 'our crew −7% · hull & crew loss') + notoAdd(notoBoard))) },
      { a: 'repair', img: iconURI('chest'), label: T('수리 ' + rLeft + '/' + BAT_REPAIR_MAX, 'Repair ' + rLeft + '/' + BAT_REPAIR_MAX), small: T('긴급 수리', 'Emergency repair'), dis: !can || (S.planks || 0) <= 0 || P.hull >= P.hullMax || rLeft <= 0,
        rw: (() => { const _pn = Math.max(0, Math.floor(S.planks || 0)); return '🛠 ' + T('선체 +' + rGain + ' · 목재 ' + _pn + '/1' + (rLeft <= 0 ? ' · 한도 소진' : (_pn <= 0 ? ' (부족)' : '')), 'hull +' + rGain + ' · timber ' + _pn + '/1' + (rLeft <= 0 ? ' · none left' : (_pn <= 0 ? ' (none)' : ''))); })(),
        rk: (rLeft <= 0 ? '⛔ ' + T('전투당 ' + BAT_REPAIR_MAX + '회 한도', 'limit ' + BAT_REPAIR_MAX + ' per battle') : '⚠ ' + T('이번 턴 공격 없음', 'no attack this turn')) },
      (BAT.story
        ? { a: 'flee', img: BSVG_FLEE, label: T('도주', 'Flee'), small: T('불가 — 이 싸움', 'Not here'), dis: true,
            rw: '⛔ ' + T('이 싸움에서는 물러설 수 없다', 'There is no retreat from this fight'),
            rk: '⚠ ' + T('이겨야 길이 열린다', 'win to go on') }
        : { a: 'flee', img: BSVG_FLEE, label: T('도주', 'Flee'), small: T('탈출 ' + fleePct + '%', 'Escape ' + fleePct + '%'), dis: !can,
            rw: '🏃 ' + T('성공 ' + fleePct + '% · 전리품 없음', 'Escape ' + fleePct + '% · no loot'),
            rk: '⚠ ' + T('실패 시 추격 포화', 'fail: chase fire') })
    ];
    cmdEl.innerHTML = btns.map(b =>
      '<button class="bcmd' + (b.primary ? ' primary' : '') + (b.dis ? ' dis' : '') + '" data-bact="' + b.a + '"' + (b.dis ? ' disabled' : '') + '>' +
      '<img src="' + b.img + '" alt=""><b class="t">' + b.label + '</b><small>' + b.small + '</small>' +
      (b.rw ? '<span class="rw">' + b.rw + '</span>' : '') + (b.rk ? '<span class="rk">' + b.rk + '</span>' : '') + '</button>').join('');
    cmdEl.querySelectorAll('[data-bact]').forEach(b => {
      b.onclick = () => {
        if (b.disabled) return;
        const act = b.getAttribute('data-bact');
        /* 포격: 아직 탄종 줄이 닫혀 있으면 먼저 탄종을 고르게 열고, 다시 누르면 발사한다 */
        if (act === 'fire' && !BAT.ammoOpen) { BAT.ammoOpen = true; try { sfx('click', .25); } catch (e) { } batUpdateCmd(); return; }
        batChoose(act);
      };
    });
    /* 회피 기동 — 별도 행 (기본 4행동에서 분리) */
    let exEl = document.getElementById('bcExtra');
    if (!exEl) { exEl = document.createElement('div'); exEl.id = 'bcExtra'; exEl.className = 'bcrow'; box.insertBefore(exEl, cmdEl); }
    exEl.innerHTML = '<button class="bchip bevade' + (!can ? ' dis' : '') + '" data-beva="1" type="button"' + (!can ? ' disabled' : '') + '>' +
      T('🛡 회피 기동', '🛡 Evade') + '<span class="n" style="font-size:calc(var(--u)*13.5);color:#d8c79c;line-height:1.25">' + evadeRw + '</span></button>' +
      '<div class="binfo" style="flex:1 1 0;font-size:calc(var(--u)*13);line-height:1.25">' + T('이번 턴 공격 없음', 'no attack this turn') + '</div>';
    const evb = exEl.querySelector('[data-beva]'); if (evb) evb.onclick = () => { if (can) batChoose('evade'); };
    /* 거리·명중률·예상 피해 — 포격 버튼 바로 위에 항상 표시 (#45) */
    let fiEl = document.getElementById('bcFireInfo');
    if (!fiEl) { fiEl = document.createElement('div'); fiEl.id = 'bcFireInfo'; fiEl.className = 'bfireinfo'; box.insertBefore(fiEl, cmdEl); }
    try {
      const sp0 = batFireSpec(BAT.fireMode, BAT.ammo);
      const rg0 = (typeof batRangeInfo === 'function') ? batRangeInfo() : { ko: '', en: '' };
      const rgnT = LANG === 'en' ? (rg0.en || '') : (rg0.ko || '');
      /* 1.1.29 — 한 줄에 넘치면 항목 단위로 줄을 바꾼다(아이콘만 외톨이로 남지 않게 항목마다 nowrap) */
      const fiParts = [];
      fiParts.push('📏 ' + T('거리 ' + batDistTxt(BAT.dist) + (rgnT ? ' (' + rgnT + ')' : ''), 'Range ' + batDistTxt(BAT.dist) + (rgnT ? ' (' + rgnT + ')' : '')));
      if (sp0) {
        const hc = Math.round(sp0.hitChance * 100);
        const exp = Math.max(0, sp0.expectedHull || 0);
        const lo = Math.max(sp0.shots >= 3 ? 1 : 0, Math.round(exp * 0.62)), hi = Math.max(lo + 1, Math.round(exp * 1.38));
        fiParts.push('🎯 ' + T('명중률 ' + hc + '%', 'Hit ' + hc + '%') + ' (' + sp0.shots + T('발', ' shots') + ')');
        fiParts.push('💥 ' + T('예상 피해 ' + lo + '–' + num(hi), 'Est. dmg ' + lo + '–' + num(hi)));
      }
      /* 1.1.29 Phase5 (#50) — 이번 턴 적이 예고한 반격의 예상 피해도 함께 보여 준다 */
      if (inc) {
        if (incTxt) fiParts.push('🛡 ' + T('적 반격 ' + incTxt, 'Incoming ' + incTxt));
        else if (inc.kind === 'evade') fiParts.push('🛡 ' + T('적 회피 기동', 'enemy evading'));
        else if (inc.kind === 'reload') fiParts.push('🛡 ' + T('적 재장전', 'enemy reloading'));
      }
      if (reloading) fiParts.push('⏳ ' + T('재장전 ' + P.reload + '턴', 'Reload ' + P.reload));
      fiEl.innerHTML = fiParts.map(p => '<span class="fip">' + p + '</span>').join('');
    } catch (e) { }
  }
  /* 2026-12-21 — 권역 전용 4척 기함 특수기 행 (지휘 패널의 사격 모드 행과 지휘 5버튼 사이) */
  if (typeof regUpdateSkillRow === 'function') { try { regUpdateSkillRow(); } catch (e) { } }
}

/* =========================================================================
   1.0.9 — 화면 좌표 연출: 적 행동 예고 배지 · 조준 타이밍 황동 바
   ========================================================================= */
function batDrawIntentBadge(sf) {
  const E = BAT.E; if (!E || BAT.over) return;
  const info = batIntentInfo(BAT.enemyIntent); if (!info) return;
  const cam = BAT.cam, s = cam.s, m = batCamMid();
  const ex = (E.x - cam.cx) * s + m.x, ey = (E.y - cam.cy) * s + m.y;
  const txt = T(info.ko, info.en);
  ctx.save();
  ctx.font = '700 20px "Hahmlet","Noto Serif KR",serif';
  const tw = ctx.measureText(txt).width;
  const bw = Math.min(CW - 20, Math.ceil(tw) + 30), bh = 36;
  const bx = clamp(ex - bw / 2, 10, CW - 10 - bw);
  /* 1.1.28 — 배지는 적선 스프라이트의 실측 꼭대기(anchor 위 2×ay) 위에 띄우고, 거리 게이지('접현' 라벨 아래 sf.t+78)보다 아래로
     내려오지 않게 한다. 예전엔 sf.t+68 · 고정 144*s 라서 게이지 라벨과 겹치고 배 위를 가렸다 */
  const ee = batShipExt(E, false);
  let upS = ee.up;
  try {
    const ec = SHIP_BY_KEY[(E.def && E.def.capClass) || 'bark'] || SHIP_BY_KEY.caravel;
    const ed = ship8DirFromAngle(E.a);
    const F = (typeof ship8Frame === 'function') ? ship8Frame(ec.key, ed) : null;
    if (F && typeof ship8IsReady === 'function' && ship8IsReady(ec.key, ed)) upS = F.ay * 2 + 4;   /* 지금 방향 프레임의 꼭대기 */
  } catch (e) { }
  let by = ey - upS * s - 10 - bh;
  const minY = sf.t + 78;
  if (by < minY) by = minY;   /* 자리가 좁으면 상단 UI 띠 바로 아래에 얹는다 (배너·거리 게이지 아래) */
  const maxY = CH - sf.b - bh - 8;
  if (by > maxY) by = maxY;
  const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 280);
  /* 그림자 + 다크 알약 바탕 */
  ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  ctx.fillStyle = info.bg;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, bh / 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  /* 알약을 가리키는 쐄각 */
  const px = clamp(ex, bx + 18, bx + bw - 18);
  ctx.fillStyle = '#d8b268';
  ctx.beginPath(); ctx.moveTo(px - 8, by + bh - 1); ctx.lineTo(px, by + bh + 9); ctx.lineTo(px + 8, by + bh - 1); ctx.closePath(); ctx.fill();
  /* 황동 테두리 + 잔상 */
  ctx.lineWidth = 2.6; ctx.strokeStyle = '#e2bd72';
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, bh / 2); ctx.stroke();
  ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,238,190,' + (0.35 + 0.45 * pulse).toFixed(3) + ')';
  ctx.beginPath(); ctx.roundRect(bx + 2.5, by + 2.5, bw - 5, bh - 5, (bh - 5) / 2); ctx.stroke();
  /* 글자 */
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillText(txt, bx + bw / 2 + 1.2, by + bh / 2 + 2.2);
  ctx.fillStyle = info.col; ctx.fillText(txt, bx + bw / 2, by + bh / 2 + 1);
  ctx.restore();
}
function batDrawAimBar(sf) {
  const tg = BAT.timing; if (!tg || !tg.active) return;
  const en = (typeof LANG !== 'undefined' && LANG === 'en');
  const bw = Math.min(520, CW - 120), bh = 50;
  const bx = (CW - bw) / 2, by = CH - sf.b - 10 - bh;
  const x0 = bx - 5, y0 = by - 5, fw = bw + 10, fh = bh + 10;
  ctx.save();
  /* 바깥 프레임 — 황동 테두리 */
  ctx.shadowColor = 'rgba(0,0,0,.75)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#0e0a05';
  ctx.beginPath(); ctx.roundRect(x0, y0, fw, fh, 12); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  /* 구간 — 바깥 스침(어두움) · 좌우 유효타(호박) · 가운데 일제 정타(금색) */
  const zones = [[0, 0.20, 'graze'], [0.20, 0.40, 'good'], [0.40, 0.60, 'perfect'], [0.60, 0.80, 'good'], [0.80, 1.00, 'graze']];
  for (const z of zones) {
    const zx = bx + bw * z[0], zw = bw * (z[1] - z[0]);
    let g;
    if (z[2] === 'perfect') { g = ctx.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#fff3b8'); g.addColorStop(.45, '#ffd257'); g.addColorStop(1, '#c98a1e'); }
    else if (z[2] === 'good') { g = ctx.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#c9923f'); g.addColorStop(.5, '#9a6820'); g.addColorStop(1, '#5e3c10'); }
    else { g = ctx.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#26303f'); g.addColorStop(1, '#141a24'); }
    ctx.fillStyle = g; ctx.fillRect(zx, by, zw, bh);
  }
  ctx.strokeStyle = 'rgba(20,12,4,.7)'; ctx.lineWidth = 2;
  for (const f of [0.20, 0.40, 0.60, 0.80]) { ctx.beginPath(); ctx.moveTo(bx + bw * f, by); ctx.lineTo(bx + bw * f, by + bh); ctx.stroke(); }
  /* 구간 라벨 */
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const cx = bx + bw * 0.50;
  if (en) {
    ctx.fillStyle = '#3a2408'; ctx.font = '800 19px "Hahmlet","Noto Serif KR",serif'; ctx.fillText('PERFECT', cx, by + bh / 2 + 1);
    ctx.fillStyle = '#ffe3a8'; ctx.font = '700 15px "Hahmlet","Noto Serif KR",serif';
    ctx.fillText('GOOD', bx + bw * 0.30, by + bh / 2 + 1); ctx.fillText('GOOD', bx + bw * 0.70, by + bh / 2 + 1);
    ctx.fillStyle = '#8ea3bb'; ctx.font = '700 12px "Hahmlet","Noto Serif KR",serif';
    ctx.fillText('GRAZE', bx + bw * 0.10, by + bh / 2 + 1); ctx.fillText('GRAZE', bx + bw * 0.90, by + bh / 2 + 1);
  } else {
    /* 1.1.29 (#47) — 한국어 모드 조준 바: 영문(GRAZE/GOOD/PERFECT) 잔재를 없애고 게임 안에서 쓰는 한국어 판정명만 한 줄로 */
    ctx.fillStyle = '#3a2408'; ctx.font = '800 20px "Hahmlet","Noto Serif KR",serif';
    ctx.fillText('일제 정타!', cx, by + bh / 2 + 1);
    ctx.fillStyle = '#ffe3a8'; ctx.font = '700 15px "Hahmlet","Noto Serif KR",serif';
    ctx.fillText('유효타', bx + bw * 0.30, by + bh / 2 + 1); ctx.fillText('유효타', bx + bw * 0.70, by + bh / 2 + 1);
    ctx.fillStyle = '#8ea3bb'; ctx.font = '700 13px "Hahmlet","Noto Serif KR",serif';
    ctx.fillText('스침', bx + bw * 0.10, by + bh / 2 + 1); ctx.fillText('스침', bx + bw * 0.90, by + bh / 2 + 1);
  }
  /* 황동 테두리 */
  const fr = ctx.createLinearGradient(0, y0, 0, y0 + fh);
  fr.addColorStop(0, '#ffe7a8'); fr.addColorStop(.45, '#cf9d45'); fr.addColorStop(1, '#7a531e');
  ctx.strokeStyle = fr; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(x0, y0, fw, fh, 12); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,12,4,.85)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(bx - 1, by - 1, bw + 2, bh + 2, 8); ctx.stroke();
  /* 마커 — 밝은 세로 바늘 + 금색 다이아몬드 */
  const mx = clamp(bx + bw * clamp(tg.pos, 0, 1), bx, bx + bw);
  ctx.save();
  ctx.shadowColor = 'rgba(255,242,196,.95)'; ctx.shadowBlur = 14;
  ctx.fillStyle = '#fff9e6'; ctx.fillRect(mx - 2.5, by - 10, 5, bh + 20);
  ctx.restore();
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath(); ctx.moveTo(mx, by - 19); ctx.lineTo(mx + 9, by - 10); ctx.lineTo(mx, by - 1); ctx.lineTo(mx - 9, by - 10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 1.6; ctx.stroke();
  /* 안내 문구 (바 위) */
  const hint = T('🎯 화면을 탭해 일제사격!', '🎯 Tap anywhere to fire!');
  ctx.font = '700 18px "Hahmlet","Noto Serif KR",serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(6,4,2,.92)'; ctx.lineJoin = 'round';
  ctx.strokeText(hint, CW / 2, y0 - 18);
  ctx.fillStyle = '#ffe6ab'; ctx.fillText(hint, CW / 2, y0 - 18);
  ctx.restore();
}
/* 1.0.9 — 조준 중 화면 아무 곳이나 1탭(또는 Space/Enter)이면 즉시 판정 (다른 입력보다 먼저 가로챈어) */
addEventListener('pointerdown', e => {
  if (typeof BAT === 'undefined' || !BAT || !BAT.timing || !BAT.timing.active) return;
  try { e.preventDefault(); } catch (x) { }
  e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
  batAimJudge(false);
}, true);
addEventListener('keydown', e => {
  if (typeof BAT === 'undefined' || !BAT || !BAT.timing || !BAT.timing.active) return;
  if (e.code === 'Space' || e.code === 'Enter') {
    try { e.preventDefault(); } catch (x) { }
    e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    batAimJudge(false);
  } else if (e.code === 'Escape') {
    /* 조준 중 ESC — 시간 초과와 같은 스침 처리로 빠져나온다 */
    batAimJudge(true);
  }
}, true);

/* =========================================================================
   해전 씬
   ========================================================================= */
SCENES.battle = {
  enter(target) {
    SCENES.battle._pending = false;
    S.mode = 'battle';
    $('#title').classList.add('hidden');
    /* 2026-12-26 (1.0.7) — 해전 진입: 바다에서 열려 있던 시트(자동항해 목적지 선택 · 해도 등)와
       보급 배너 · 목표 배지를 정리해 전투 화면 위에 남지 않게 한다. 전투가 끝나면 각자 다시 뜬다. */
    try { if (typeof closeSheet === 'function') closeSheet(); } catch (e) { }
    try { const sw = $('#seaWarn'); if (sw) sw.classList.remove('show', 'crit'); } catch (e) { }
    try { const ab = $('#autobanner'); if (ab) ab.classList.remove('show'); } catch (e) { }
    try { const mg = $('#m9goal'); if (mg) mg.classList.add('hidden'); } catch (e) { }
    try { const dg = $('#dlg'); if (dg) dg.classList.add('hidden'); } catch (e) { }
    uiMode('battle');
    batInit(target || null, (target && target.__opt) || null);
    syncHUD();
  },
  tick(dt) {
    if (!BAT.P) return;
    if (BAT.over) { batUpdateBalls(dt); batUpdateFx(dt); BAT.shake = Math.max(0, BAT.shake - dt * 1.6); return; }
    /* 1.0.9 — 일제 정타의 짧은 히트스톱(0.06s): 순간적으로 화면을 멈춘다 */
    if (BAT.hitstop > 0) { BAT.hitstop = Math.max(0, BAT.hitstop - dt); return; }
    BAT.t += dt; if (BAT.banner > 0) BAT.banner -= dt;
    BAT.shake = Math.max(0, BAT.shake - dt * 1.6);
    advanceTime(dt * 3);
    /* M6 — 두 배가 계속 항해하며 거리·진로가 바뀐다 */
    if (typeof batFormation === 'function') batFormation(dt);
    /* 1.0.9 — 조준 타이밍 게이지 진행 (왕복 0.9초 · 1.8초 초과 시 자동 스침 판정) */
    if (BAT.state === 'aim' && BAT.timing) batUpdateAim(dt);
    if (BAT.lock > 0) {
      BAT.lock -= dt;
      if (BAT.lock > 0) { batUpdateBalls(dt); batUpdateFx(dt); batCam(dt); batHUD(); return; }
    }
    if (BAT.pending && !BAT.over) { BAT.lock = 0; batRunPending(); }
    batUpdateBalls(dt); batUpdateFx(dt); batCam(dt); batHUD();
  },
  draw() {
    const t = performance.now() / 1000;
    const P = BAT.P, E = BAT.E; if (!P || !E) return;
    const sf = batSafe();
    const cam = BAT.cam, s = cam.s, m = batCamMid();
    const toSX = x => (x - cam.cx) * s + m.x;
    const toSY = y => (y - cam.cy) * s + m.y;
    /* ── 16비트 바다 */
    ctx.fillStyle = '#07203a'; ctx.fillRect(0, 0, CW, CH);
    drawOcean({ x: cam.cx * s - m.x, y: cam.cy * s - m.y }, t, { dens: 1.2, alpha: 1 });
    /* ── 월드 */
    ctx.save();
    let shx = 0, shy = 0;
    if (BAT.shake > 0) { shx = Math.sin(t * 90) * 6 * BAT.shake; shy = Math.cos(t * 77) * 5 * BAT.shake; }
    ctx.translate(m.x + shx, m.y + shy); ctx.scale(s, s); ctx.translate(-cam.cx, -cam.cy);
    /* 2026-12-19 — 8방향 3/4 스프라이트가 그려지면 옛 blob wakeTrail 대신 스프라이트 자체 항적·물보라 + 거품 점선 항적 */
    const pc8 = P.cls || (typeof shipClassNow === 'function' ? shipClassNow() : 'caravel');
    const ec8 = (E.def && E.def.capClass) || 'bark';
    const use8b = typeof ship8IsReady === 'function' && ship8IsReady(pc8, ship8DirFromAngle(P.a)) && ship8IsReady(ec8, ship8DirFromAngle(E.a));
    if (!use8b) {
      wakeTrail(P.x, P.y, P.a, 52, .55);
      wakeTrail(E.x, E.y, E.a, 48, .5);
    }
    /* M6 — 지나온 항적이 천천히 사라진다 */
    if (BAT.trail && BAT.trail.length) {
      for (const q of BAT.trail) {
        const a = 1 - q.t / 1.35;
        if (use8b) {
          ctx.save(); ctx.globalAlpha = Math.min(1, Math.pow(a, 1.5) * .62);
          ctx.fillStyle = 'rgba(232,247,253,1)';
          const ppx = -Math.sin(q.a), ppy = Math.cos(q.a);
          for (let i = 0; i < 4; i++) {
            const off = (i - 1.5) * 5;
            ctx.fillRect(Math.round(q.x + ppx * off), Math.round(q.y + ppy * off), 2, 1);
          }
          ctx.restore();
        } else wakeTrail(q.x, q.y, q.a, 34, Math.pow(a, 1.5) * .46);
      }
    }
    /* M6 — 호위선 (스프라이트 자체 항적을 쓰면 옛 blob 은 생략) */
    if (BAT.escorts && BAT.escorts.length && !use8b) {
      for (const s of BAT.escorts) {
        wakeTrail(s.x, s.y, s.a, 34, .38);
      }
    }
    const order = E.y > P.y ? [[P, true], [E, false]] : [[E, false], [P, true]];
    for (const pair of order) {
      const sh = pair[0], isP = pair[1];
      const drew8 = isP ? batDrawPlayerShip(sh, t) : batDrawEnemyShip(sh, t);
      if (!drew8) {
        ctx.save(); ctx.globalAlpha = .3; ctx.fillStyle = '#04101c';
        ctx.beginPath(); ctx.ellipse(sh.x, sh.y + 48, 68, 20, 0, 0, TAU); ctx.fill(); ctx.restore();
      }
      if (sh.burnTurns > 0 || sh.burn > 0) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 5; i++) {
          const fx = sh.x + Math.sin(t * 9 + i * 2.1) * 26 + (i - 2) * 12, fy = sh.y + Math.cos(t * 11 + i) * 12 - 10;
          const rg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 30);
          rg.addColorStop(0, 'rgba(255,170,60,.5)'); rg.addColorStop(1, 'rgba(255,90,20,0)');
          ctx.fillStyle = rg; ctx.fillRect(fx - 30, fy - 30, 60, 60);
        }
        ctx.restore();
      }
    }
    /* M6 — 호위선 (기함 뒤·옆에 작게) */
    if (BAT.escorts && BAT.escorts.length) {
      /* 2026-12-19 — 호위선(8방향 1×)이 상단 HUD·하단 지휘 패널에 가리지 않도록
         기함의 화면 좌표 기준 2×2 진형(안쪽으로 뻐은 자리)으로 배치하고 안전 영역 안에서 클램프 */
      const esf = batSafe();
      const psx = (P.x - cam.cx) * s + m.x, psy = (P.y - cam.cy) * s + m.y;
      const slots = [[-172, -98], [-172, 12], [-280, -98], [-280, 12]];
      for (let ei = 0; ei < BAT.escorts.length; ei++) {
        const es = BAT.escorts[ei];
        const c = SHIP_BY_KEY[es.cls] || SHIP_BY_KEY.caravel;
        const look = { paint: 'orig', sail: 'none', figure: 'none', flag: 'hawk' };
        const sl = slots[ei % slots.length];
        const ssx = clamp(psx + sl[0], esf.l + 54, CW - esf.r - 54);
        const ssy = clamp(psy + sl[1], (esf.seaT != null ? esf.seaT : esf.t + 92) + 4, CH - esf.b - 64);
        const ex = (ssx - m.x) / s + cam.cx, ey = (ssy - m.y) / s + cam.cy;
        /* 2026-12-19 — 8방향 3/4 스프라이트(1× · 기함·적선은 2×) · 미탑재 빌드는 기존 회전 스프라이트 */
        let drew8 = false;
        if (typeof ship8Draw === 'function') {
          drew8 = ship8Draw(ctx, c.key, ex, ey, es.a, {
            scale: 1, look: look, wakeA: 0.8, bob: Math.sin(t * 1.7 + es.dy) * 0.5, phase: ei * 1.3, shadowA: 0.42
          });
        }
        if (!drew8) {
          const im = IMG['s.' + c.key];
          if (!im || !im.complete || !im.naturalWidth) continue;
          const src = (typeof shipLookCanvas === 'function') ? (shipLookCanvas(es.cls, look) || im) : im;
          const len = 152, sc = len / c.px[1], w = c.px[0] * sc, h = c.px[1] * sc;
          ctx.save(); ctx.globalAlpha = .28; ctx.fillStyle = '#04101c';
          ctx.beginPath(); ctx.ellipse(ex, ey + 30, 42, 12, 0, 0, TAU); ctx.fill(); ctx.restore();
          ctx.save();
          ctx.translate(ex, ey);
          ctx.rotate(es.a + Math.PI / 2 + Math.sin(t * 1.7 + es.dy) * 0.02);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(src, -w * c.pivot[0], -h * c.pivot[1], w, h);
          ctx.restore();
        }
        if (BAT.state === 'choose') {
          let ly = ey - 78;
          if (drew8) { const df = ship8Frame(c.key, ship8DirFromAngle(es.a)); if (df) ly = ey - df.h - 4; }
          ctx.save(); ctx.globalAlpha = .82;
          textC(T('호위', 'Escort'), ex, ly, 16, '#8cc8ff', 'center', 700);
          ctx.restore();
        }
      }
    }
    /* 조준 링 — 내 차례에는 적선에 황금 링 */
    if (!BAT.over && (BAT.state === 'choose' || BAT.state === 'aim')) {      ctx.save();
      ctx.globalAlpha = .5 + Math.sin(t * 4) * .2;
      ctx.strokeStyle = '#ffd980'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.arc(E.x, E.y, 96, 0, TAU); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
    }
    /* 포탄 — 포물선(높이 h) */
    for (const b of BAT.balls) {
      if (b.t < 0) continue;
      const y = b.y - b.h;
      ctx.save();
      ctx.fillStyle = b.kind === 'fire' ? '#ffb347' : (b.kind === 'chain' ? '#b9c4d6' : '#1a1a22');
      ctx.beginPath(); ctx.arc(b.x, y, b.kind === 'fire' ? 5 : 4, 0, TAU); ctx.fill();
      if (b.kind === 'fire') { ctx.globalAlpha = .5; ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.arc(b.x, y, 9, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    /* 2026-12-21 — 권역 전용 기함 특수기 이펙트(용머리 화포 부채꼴 화염 등) — 피해 숫자·이펙트 글자 위에 깔리도록 먼저 그린다 */
    if (typeof regDrawBattleFx === 'function') { try { regDrawBattleFx(ctx, t); } catch (e) { } }
    /* 이펙트 */
    for (const f of BAT.fx) {
      const a = 1 - f.t / f.life;
      if (f.kind === 'splash') {
        const rr = f.r || 30;
        ctx.save(); ctx.globalAlpha = a * .85; ctx.strokeStyle = '#cfe9ff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(f.x, f.y, 5 + (1 - a) * rr, 0, TAU); ctx.stroke();
        ctx.globalAlpha = a * .5; ctx.fillStyle = '#e8f6ff';
        ctx.beginPath(); ctx.ellipse(f.x, f.y, 6 + (1 - a) * rr * .8, 3 + (1 - a) * rr * .35, 0, 0, TAU); ctx.fill();
        ctx.restore();
      } else if (f.kind === 'hit') {
        const rr = f.r || 42;
        ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter';
        const rg = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, rr);
        rg.addColorStop(0, f.fire ? 'rgba(255,180,70,.95)' : 'rgba(255,230,150,.9)');
        rg.addColorStop(1, 'rgba(255,120,30,0)');
        ctx.fillStyle = rg; ctx.fillRect(f.x - rr, f.y - rr, rr * 2, rr * 2);
        ctx.restore();
      } else if (f.kind === 'flash') {
        /* 1.0.9 — 일제 정타: 밝은 포구 불꽃 쐐기 */
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const rr2 = (f.r || 90) * (0.55 + 0.45 * (1 - a));
        const rg2 = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, rr2);
        rg2.addColorStop(0, 'rgba(255,250,222,' + (0.95 * a).toFixed(3) + ')');
        rg2.addColorStop(.45, 'rgba(255,205,110,' + (0.6 * a).toFixed(3) + ')');
        rg2.addColorStop(1, 'rgba(255,120,30,0)');
        ctx.fillStyle = rg2; ctx.fillRect(f.x - rr2, f.y - rr2, rr2 * 2, rr2 * 2);
        if (f.ang != null) {
          ctx.translate(f.x, f.y); ctx.rotate(f.ang);
          ctx.fillStyle = 'rgba(255,246,214,' + (0.88 * a).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(rr2 * 0.95, 0); ctx.lineTo(0, 9); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      } else if (f.kind === 'smoke') {
        ctx.save(); ctx.globalAlpha = a * .45; ctx.fillStyle = '#cfc9be';
        ctx.beginPath(); ctx.arc(f.x, f.y, 10 + (1 - a) * 40, 0, TAU); ctx.fill(); ctx.restore();
      } else if (f.kind === 'chain') {
        /* 2026-12-24(9차) — 「각인의 사슬」: 적선을 감아 도는 황금 사슬 고리 세 겹 */
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.globalAlpha = Math.min(1, a * 1.6);
        ctx.strokeStyle = '#ffd980'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(255,205,110,.75)'; ctx.shadowBlur = 10;
        for (let r = 0; r < 3; r++) {
          const rr = 58 + r * 28 + Math.sin(t * 6 + r) * 3;
          ctx.save(); ctx.rotate(t * (r % 2 ? -1.3 : 1.1) + r * 1.7);
          ctx.setLineDash([16, 11]);
          ctx.beginPath(); ctx.ellipse(0, 0, rr, rr * 0.62, 0, 0, TAU); ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      } else if (f.kind === 'txt') {
        /* 1.0.9 — 적선에 붙는 콜아웃은 그리는 시점의 적선 위치를 따라간다 (배가 선회해도 숫자가 떨어지지 않게) */
        if (f.attach === 'enemy' && BAT.E) {
          const _ys = batCalloutYs(f.slots);
          f.x = batCalloutX(); f.y = _ys[Math.min(f.slot, _ys.length - 1)];
        }
        /* 2026-12-21 — 해전 피해 숫자 가독성: 굵은 검은 외곽선 + 그림자 + 등장 팝 */
        const sz = f.size || 24, wt = f.weight || 500;
        const yy = f.y - (1 - a) * 46;
        const pop = f.t < 0.10 ? 1 + (1 - f.t / 0.10) * (wt >= 700 ? 0.40 : 0.14) : 1;
        ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.7);
        ctx.font = wt + ' ' + Math.round(sz * pop) + 'px "Hahmlet","Noto Serif KR",serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
        ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillText(f.text, f.x + 3, yy + 4);
        ctx.strokeStyle = 'rgba(6,4,2,.96)'; ctx.lineWidth = wt >= 700 ? 8 : 5;
        ctx.strokeText(f.text, f.x, yy);
        ctx.fillStyle = f.color || '#ffdf9d'; ctx.fillText(f.text, f.x, yy);
        ctx.restore();
      }
    }
    ctx.restore();
    drawPhaseTint(phaseNow(), toSX(P.x), toSY(P.y));
    /* 턴 배너 (상단 HUD 바로 아래) */
    if (!BAT.over) {
      const rgn = batRangeName();
      let bannerTxt = (BAT.state === 'choose' ? T('제 ' + BAT.turn + ' 턴 — 명령을 고르세요', 'Turn ' + BAT.turn + ' — choose your order')
        : (BAT.state === 'aim' ? T('제 ' + BAT.turn + ' 턴 — 조준 중!', 'Turn ' + BAT.turn + ' — aiming!') : T('제 ' + BAT.turn + ' 턴 — 교전 중', 'Turn ' + BAT.turn + ' — action'))) +
        '  ·  ' + T('거리 ' + batDistTxt(BAT.dist) + ' (' + rgn + ')', 'Range ' + batDistTxt(BAT.dist) + ' (' + rgn + ')');
      if (BAT.regBanner && performance.now() < BAT.regBanner.until && typeof regBannerText === 'function') { try { bannerTxt = regBannerText(bannerTxt); } catch (e) { } }
      const bw = 560, bx = CW / 2 - bw / 2, by = sf.t + 6;
      ctx.save();
      ctx.fillStyle = 'rgba(8,14,24,.74)'; ctx.strokeStyle = 'rgba(201,163,106,.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, 44, 9); ctx.fill(); ctx.stroke();
      ctx.restore();
      textC(bannerTxt, CW / 2, by + 22, 19, '#ffe6ab', 'center', 500);
      /* 거리 게이지 — 왼쪽 접현 / 가운데 중거리 / 오른쪽 원거리 */
      const gx = bx + 90, gw = bw - 180, gy = by + 50;
      ctx.save();
      ctx.fillStyle = 'rgba(8,14,24,.66)'; ctx.fillRect(gx - 2, gy - 2, gw + 4, 10);
      var grd = ctx.createLinearGradient(gx, 0, gx + gw, 0);
      grd.addColorStop(0, 'rgba(255,140,90,.85)'); grd.addColorStop(.5, 'rgba(255,214,138,.75)'); grd.addColorStop(1, 'rgba(140,200,255,.8)');
      ctx.fillStyle = grd; ctx.fillRect(gx, gy, gw, 6);
      const kd = clamp((BAT.dist - 200) / 1000, 0, 1);
      ctx.fillStyle = '#fff6da'; ctx.beginPath(); ctx.arc(gx + gw * kd, gy + 3, 6, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();
      textC(T('접현', 'Close'), gx - 34, gy + 6, 14, 'rgba(255,170,120,.9)', 'center', 700);
      textC(T('원거리', 'Far'), gx + gw + 36, gy + 6, 14, 'rgba(150,205,255,.9)', 'center', 700);
    }
    /* 1.0.9 — 적 배 위 1줄 행동 예고 배지 + 조준 타이밍 황동 바 (화면 좌표 · 배를 최대한 가리지 않음) */
    if (!BAT.over) {
      try { batDrawIntentBadge(sf); } catch (e) { }
      if (BAT.state === 'aim' && BAT.timing && BAT.timing.active) { try { batDrawAimBar(sf); } catch (e) { } }
    }
    /* 내 배 상태 — 선체 아래 작은 속도 패널 대신 풍향은 HUD 풍향계가 담당 */
    if (!BAT.over && BAT.state !== 'choose' && BAT.state !== 'aim') {
      ctx.save(); ctx.globalAlpha = .8;
      textC(T('…', '…'), CW / 2, CH - sf.b - 8, 16, 'rgba(226,242,255,.8)', 'center', 500);
      ctx.restore();
    }
  }
};
SCENES.battle.repairAll = repairAll;

/* ---------------- 함선 그리기 (내 배 = 외형 커스텀 / 적선 = 클래스별 도색) ---------------- */
/* 2026-12-19 — 해전도 8방향 3/4 16비트 스프라이트(회전 없이 · 정수 2× 최근접 · 그림자·항적·물보라). 그리면 true. */
function batDrawPlayerShip(sh, t) {
  const cls = sh.cls || shipClassNow();
  const c = SHIP_BY_KEY[cls] || SHIP_BY_KEY.caravel;
  if (typeof ship8Draw === 'function' && ship8Draw(ctx, c.key, sh.x, sh.y, sh.a, {
    scale: 2, look: (typeof shipLookNow === 'function' ? shipLookNow() : null), wakeA: 0.86, bob: Math.sin(t * 1.6) * 0.5, phase: 0.2, shadowA: 0.5
  })) return true;
  const im = IMG['s.' + c.key];
  if (!im || !im.complete || !im.naturalWidth) return false;
  const src = (typeof shipLookCanvas === 'function') ? (shipLookCanvas(cls, shipLookNow()) || im) : im;
  const len = 240, sc = len / c.px[1];
  const w = c.px[0] * sc, h = c.px[1] * sc;
  ctx.save();
  ctx.translate(sh.x, sh.y);
  ctx.rotate(sh.a + Math.PI / 2 + Math.sin(t * 1.6) * 0.018);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, -w * c.pivot[0], -h * c.pivot[1], w, h);
  ctx.restore();
  return false;
}
function batDrawEnemyShip(sh, t) {
  const def = sh.def; if (!def) return false;
  const key = def.capClass || 'bark';
  const c = SHIP_BY_KEY[key] || SHIP_BY_KEY.caravel;
  const look = def.look || { paint: 'black', sail: 'none', figure: 'none', flag: 'royal' };
  if (typeof ship8Draw === 'function' && ship8Draw(ctx, c.key, sh.x, sh.y, sh.a, {
    scale: 2, look: look, wakeA: 0.86, bob: Math.sin(t * 1.5 + 1.3) * 0.5, phase: 1.7, shadowA: 0.5
  })) return true;
  const im = IMG['s.' + c.key];
  if (!im || !im.complete || !im.naturalWidth) return false;
  const src = (typeof shipLookCanvas === 'function') ? (shipLookCanvas(key, look) || im) : im;
  const len = 240, sc = len / c.px[1];
  const w = c.px[0] * sc, h = c.px[1] * sc;
  ctx.save();
  ctx.translate(sh.x, sh.y);
  ctx.rotate(sh.a + Math.PI / 2 + Math.sin(t * 1.5 + 1.3) * 0.018);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, -w * c.pivot[0], -h * c.pivot[1], w, h);
  ctx.restore();
  return false;
}
/*__SCENE_DEFS2__*/


/* ---------------- 레이아웃 ---------------- */
const stageEl = document.getElementById('stage');
/* 2026-12-26(1.0.5) — 안드로이드 인앱 브라우저(주소창·툴바가 innerHeight 에 안 반영되거나 늦게 반영)에서
   무대가 실제 보이는 화면보다 커져 우하단 「나가기」 칩이 오른쪽에서 잘리던 것:
   ① 실제 보이는 visualViewport 와 innerWidth/innerHeight 중 '작은 쪽'으로 무대를 맞춘다
   ② visualViewport resize·orientation·pageshow 에서도 다시 맞춘다
   ③ 그래도 무대가 화면을 넘으면 CSS max-width/max-height 로 자르고(#stage) 칩을 안쪽으로 민다(setActs). */
function layout() {
  let vw = window.innerWidth || 390, vh = window.innerHeight || 844;
  try {
    const vv = window.visualViewport;
    if (vv && vv.width && vv.height && Math.abs((vv.scale || 1) - 1) < 0.02) {
      vw = Math.min(vw, Math.round(vv.width));
      vh = Math.min(vh, Math.round(vv.height));
    }
  } catch (e) { }
  const s = Math.min(vw / CW, vh / CH);
  const w = Math.max(1, Math.floor(CW * s)), h = Math.max(1, Math.floor(CH * s));
  stageEl.style.width = w + 'px';
  stageEl.style.height = h + 'px';
  stageEl.style.setProperty('--u', (w / CW) + 'px');
  document.body.classList.toggle('desk', (vw - w) > 90);
  try { const ex = document.getElementById('extras'); if (ex) ex.style.transform = ''; } catch (e) { }
  try { if (typeof clampExtras === 'function') clampExtras(); } catch (e) { }
}
window.addEventListener('resize', layout);
window.addEventListener('orientationchange', () => setTimeout(layout, 120));
window.addEventListener('pageshow', () => setTimeout(layout, 60));
try { if (window.visualViewport) { window.visualViewport.addEventListener('resize', layout); window.visualViewport.addEventListener('scroll', layout); } } catch (e) { }
layout();
setTimeout(layout, 250); setTimeout(layout, 1200);

/* ---------------- 온디맨드 워머 (외부 웹 모드에서만 동작) ---------------- */
(function () {
  if (typeof SCENES === 'undefined') return;
  const SEA_KEYS = ['bg.ocean_tile_deep', 'bg.ocean_tile_mid', 'bg.ocean_tile_shal', 'bg.sea_crests', 'bg.map_london'].concat(
    (typeof ship8AllKeys === 'function' ? ship8AllKeys() : []).concat(
    ['s.player', 's.enemy', 's.bark', 's.caravel', 's.galleon', 's.frigate', 's.ship_of_line'].concat(
      ['l.sea_cove', 'l.sea_islet', 'l.sea_port'].concat(
        ['london', 'plymouth', 'bristol', 'dover', 'amsterdam', 'hamburg', 'lubeck', 'bergen', 'lisbon',
          'seville', 'barcelona', 'marseille', 'genoa', 'naples', 'venice', 'dubrovnik', 'istanbul',
          'alexandria', 'tunis', 'famagusta', 'madeira', 'canaries', 'azores', 'cape_verde']
          .map(k => 'l.port_' + k)).concat(['bg.m7_serpent']))));
  /* 8방향 3/4 선박 40프레임은 부팅 직후 조용히 미리 받아 둔다(약 350KB) */
  if (typeof prefetch === 'function' && typeof ship8AllKeys === 'function') { try { prefetch(ship8AllKeys()); } catch (e) { } }
  if (SCENES.sea && !SCENES.sea._warm) { const e = SCENES.sea.enter; SCENES.sea.enter = function (o) { if (typeof warm === 'function') warm(SEA_KEYS); return e.call(this, o); }; SCENES.sea._warm = 1; }
  if (SCENES.m8port && !SCENES.m8port._warm) { const e = SCENES.m8port.enter; SCENES.m8port.enter = function (o) { if (typeof warm === 'function') { try { warm(['bg.m8_' + ((o && o.port) || (typeof M8 !== 'undefined' ? M8.id : ''))]); } catch (x) { } } return e.call(this, o); }; SCENES.m8port._warm = 1; }
  if (SCENES.plymouth && !SCENES.plymouth._warm) { const e = SCENES.plymouth.enter; SCENES.plymouth.enter = function (o) { if (typeof warm === 'function') warm(['bg.pz1', 'bg.pz2', 'bg.pz3']); return e.call(this, o); }; SCENES.plymouth._warm = 1; }
})();

/* ---------------- 부트 ----------------
   2026-12-21 — 부트는 00_core.js 의 bootStart() (DOMContentLoaded) 로 옮겼다.
   핵심 모듈만 먼저 defer 로 받고 타이틀을 즉시 띄우므로, 40_battle.js(이 파일)는 나머지 모듈과 함께
   타이틀 뒤에서 동적으로 받아진다. core 에셋 → buildPatterns() 도 00_core 쪽에서 처리한다. */

/* ---------------- 대양 육지 텍스처(04d·04e) 유휴 선행 로드 ----------------
   타이틀을 벗어나 항구·도시에 들어간 뒤 놀고 있는 시간에 미리 받아 둔다(바다 진입 시 0대기). */
(function _seaTexIdle() {
  if (typeof S === 'undefined' || !S.mode || S.mode === 'title') { setTimeout(_seaTexIdle, 400); return; }
  if (typeof ensureSeaTexLoaded !== 'function') return;
  /* 첫 화면(플리머스·런던) 아트 프리로드가 끝난 뒤에 받는다 — 느린 회선에서 서로 대역폭을 뺏지 않게 */
  if (!window.__PREFETCH_FIRST_DONE && !(S.mode === 'sea')) {
    if (!_seaTexIdle.t0) _seaTexIdle.t0 = Date.now();
    if (Date.now() - _seaTexIdle.t0 < 12000) { setTimeout(_seaTexIdle, 400); return; }
  }
  const go = () => { try { const p = ensureSeaTexLoaded(); if (p && p.catch) p.catch(() => { }); } catch (e) { } };
  if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2200 }); else setTimeout(go, 600);
})();
