/* =========================================================================
   28 — 선박 5클래스 (바르크 · 캐러벨 · 갤리온 · 프리깃 · 전열함)
   · 에셋: m2_misc.js ASSETS.ship {bark, caravel, galleon, frigate, ship_of_line}
   · 스프라이트는 선수 위(북쪽) 1방향 → 대양에서는 heading 으로 회전해 그린다.
   · 플리머스 조선소·런던 조선소·메뉴에서 확인·교체(시험 탑승) 가능.
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

const SHIP_CLASSES = [
  { key: 'bark', ko: '바르크', en: 'Bark', px: [140, 517], pivot: [0.4970, 0.5486],
    role: { ko: '소형 연안선', en: 'Coastal trader' }, speed: 1.08, hull: 0.82, cargo: 26,
    desc: { ko: '작고 날렵한 연안선. 얕은 항구에도 쉽게 드나들고 바람을 잘 탄다. 화물칸은 좁다.',
            en: 'A small, nimble coaster that slips into shallow harbours and catches light wind. A narrow hold.' } },
  { key: 'caravel', ko: '캐러벨', en: 'Caravel', px: [183, 587], pivot: [0.4950, 0.5601],
    role: { ko: '호크의 상선', en: 'Hawk’s trader' }, speed: 1.0, hull: 1.0, cargo: 48,
    desc: { ko: '호크 가문의 주력 범선. 균형 잡힌 돛과 가벼운 선체로 어디든 간다.',
            en: 'The Hawk family’s own caravel — balanced sails and a light hull for any sea.' } },
  { key: 'frigate', ko: '프리깃', en: 'Frigate', px: [226, 814], pivot: [0.4994, 0.5188],
    role: { ko: '쾌속 군함', en: 'Fast warship' }, speed: 1.12, hull: 1.15, cargo: 70,
    desc: { ko: '빠른 순찰·호위용 군함. 두 개의 포문과 날씬한 선체로 해적선을 따돌린다.',
            en: 'A swift patrol frigate with two gun ports and a slim hull that outruns raiders.' } },
  { key: 'galleon', ko: '갤리온', en: 'Galleon', px: [261, 820], pivot: [0.4981, 0.5520],
    role: { ko: '중형 무장 상선', en: 'Armed merchantman' }, speed: 0.92, hull: 1.25, cargo: 100,
    desc: { ko: '짐을 넉넉히 싣고 포문 세 개를 갖춘 중형선. 무거운 만큼 선회는 느리다.',
            en: 'A broad-beamed trader with three gun ports; heavy, so she turns slowly.' } },
  { key: 'ship_of_line', ko: '전열함', en: 'Ship of the line', px: [370, 876], pivot: [0.5003, 0.5433],
    role: { ko: '함대 주력', en: 'Fleet flagship' }, speed: 0.84, hull: 1.6, cargo: 140,
    desc: { ko: '세 개의 포문을 나란히 단 함대의 주력. 크고 묵직하지만 한 번 붙으면 강하다.',
            en: 'The fleet’s flagship, three tiers of guns. Big and slow, but decisive in close action.' } },
];
const SHIP_BY_KEY = {};
for (const c of SHIP_CLASSES) SHIP_BY_KEY[c.key] = c;

function shipClassName(k) {
  const c = SHIP_BY_KEY[k] || SHIP_BY_KEY.caravel;
  return LANG === 'en' ? c.en : c.ko;
}
function shipClassNow() { return SHIP_BY_KEY[S.shipClass] ? S.shipClass : 'caravel'; }

/* ===== M4 — 선박 개조 5슬롯 · 외형 커스텀 · 보유 선박 (32_ship_m4.js 와 함께 동작) ===== */
const SHIP_CLASS_PRICE = { bark: 1800, caravel: 4500, frigate: 7500, galleon: 12000, ship_of_line: 22000 };
const SHIP_M4_MODS = [
  { key: 'hull', ko: '선체 보강', en: 'Hull reinforcement', kind: 'pct',
    desc: { ko: '선체 최대 내구', en: 'Maximum hull' }, val: [0, 0.08, 0.16, 0.25], costs: [1000, 2800, 7000] },
  { key: 'sail', ko: '돛·장비', en: 'Sails & rigging', kind: 'pct',
    desc: { ko: '항해 속도', en: 'Sailing speed' }, val: [0, 0.07, 0.14, 0.22], costs: [1200, 3200, 8000] },
  { key: 'cargo', ko: '화물창 확장', en: 'Cargo hold', kind: 'slot',
    desc: { ko: '적재 한도', en: 'Cargo capacity' }, val: [0, 6, 12, 20], costs: [1200, 3000, 7500] },
  { key: 'guns', ko: '포문·무장', en: 'Gun ports', kind: 'pct',
    desc: { ko: '대포 화력·명중', en: 'Cannon power & aim' }, val: [0, 0.10, 0.20, 0.32], costs: [900, 2600, 6800] },
  { key: 'stores', ko: '보급창·선실', en: 'Stores & quarters', kind: 'cut',
    desc: { ko: '항차 식량·물 소모', en: 'Voyage food & water use' }, val: [0, 0.10, 0.18, 0.26], costs: [800, 2500, 6500] },
];
const SHIP_M4_MOD_BY_KEY = {};
for (const d of SHIP_M4_MODS) SHIP_M4_MOD_BY_KEY[d.key] = d;

(function initShipM4State() {
  if (!S.shipMods || typeof S.shipMods !== 'object') S.shipMods = {};
  if (!S.shipLook || typeof S.shipLook !== 'object') S.shipLook = {};
  if (!S.shipLookOwned || typeof S.shipLookOwned !== 'object') S.shipLookOwned = {};
  if (!S.shipOwned || typeof S.shipOwned !== 'object') S.shipOwned = {};
  try {
    const m = JSON.parse(localStorage.getItem('cac.shipMods') || 'null'); if (m) Object.assign(S.shipMods, m);
    const l = JSON.parse(localStorage.getItem('cac.shipLook') || 'null'); if (l) Object.assign(S.shipLook, l);
    const o = JSON.parse(localStorage.getItem('cac.shipLookOwned') || 'null'); if (o) Object.assign(S.shipLookOwned, o);
    const w = JSON.parse(localStorage.getItem('cac.shipOwned') || 'null'); if (w) Object.assign(S.shipOwned, w);
  } catch (e) { }
  S.shipOwned.caravel = true;
  if (!S.shipLook.paint) S.shipLook.paint = 'orig';
  if (!S.shipLook.sail) S.shipLook.sail = 'none';
  if (!S.shipLook.figure) S.shipLook.figure = 'none';
  if (!S.shipLook.flag) S.shipLook.flag = 'hawk';
})();
function shipM4Save() {
  try {
    localStorage.setItem('cac.shipMods', JSON.stringify(S.shipMods || {}));
    localStorage.setItem('cac.shipLook', JSON.stringify(S.shipLook || {}));
    localStorage.setItem('cac.shipLookOwned', JSON.stringify(S.shipLookOwned || {}));
    localStorage.setItem('cac.shipOwned', JSON.stringify(S.shipOwned || {}));
  } catch (e) { }
}
function shipModsOf(key) {
  const k = SHIP_BY_KEY[key] ? key : shipClassNow();
  let m = S.shipMods[k];
  if (!m || typeof m !== 'object') m = S.shipMods[k] = {};
  for (const d of SHIP_M4_MODS) {
    let v = Number(m[d.key]);
    if (!(v >= 0)) v = 0;
    if (v > 3) v = 3;
    m[d.key] = Math.floor(v);
  }
  return m;
}
function shipModLevel(slot, key) { return shipModsOf(key)[slot] || 0; }
function shipModBonus(slot, key) {
  const d = SHIP_M4_MOD_BY_KEY[slot]; if (!d) return 0;
  return d.val[shipModLevel(slot, key)] || 0;
}
/* M6 — 개조 보너스 + 동료(포술장)·축복·유물 보정 */
function shipGunBonus(key) {
  let v = shipModBonus('guns', key);
  if (typeof m6GunBonus === 'function') { try { v += m6GunBonus() + m6BlessGunBonus() + m6RelicBonus('gun'); } catch (e) { } }
  return v;
}
function shipSupplyFactor(key) { return 1 - shipModBonus('stores', key); }

/* =========================================================================
   2026-12-20 — 식량·물 실시간 보급 시스템 (노광민 님 합의 사양)
   · 최대 적재량은 배 체급(선체·적재 비율)에 연동 — 카라벨 100/100 기준(8일·9일),
     프리깃·갤리온·전열함으로 갈수록 커진다.
   · 소모는 입항 정산이 아니라 '바다 항해 중' 흐른 항해 거리(일수)에 비례해 실시간으로 줄어든다.
   · 남은 일수 = 현재 적재 ÷ 하루 소모량. 하루 소모량은 배 체급 · 개조(보급창) · 함대 척수 보정.
   ========================================================================= */
const SHIP_STORES = {
  bark:         { food: 100, water: 100, fday: 11.5, wday: 11.5 },  /* 소형 연안선 — hull 0.82 · cargo 26 */
  caravel:      { food: 100, water: 100, fday: 10,   wday: 10 },    /* 호크의 캐러벨 — 100/100 → 하루 6칸(×0.6) 기준 100=16.7일 */
  frigate:      { food: 160, water: 160, fday: 13,   wday: 13 },    /* 쾌속 군함 — hull 1.15 · cargo 70 */
  galleon:      { food: 220, water: 220, fday: 15.5, wday: 15.5 },  /* 중형 무장 상선 — hull 1.25 · cargo 100 */
  ship_of_line: { food: 300, water: 300, fday: 18,   wday: 18 }     /* 함대 주력 — hull 1.6 · cargo 140 */
};
function shipStores(key) { return SHIP_STORES[key] || SHIP_STORES.caravel; }
function shipClassSafe(key) {
  try {
    const k = key || (typeof shipClassNow === 'function' ? shipClassNow() : S.shipClass);
    return SHIP_STORES[k] ? k : 'caravel';
  } catch (e) { return (S && SHIP_STORES[S.shipClass]) ? S.shipClass : 'caravel'; }
}
function foodMax() { return shipStores(shipClassSafe()).food; }
function waterMax() { return shipStores(shipClassSafe()).water; }
/* 2026-12-25(12차) — 사용자 승인 보급 밸런스: 거리·예상 시간(seaNominalKn · seaTripEstimate · supplyDayPx)은
   현실 24시간 기준 그대로 두고, 소모량만 0.6배. 곱셈은 foodPerDay()/waterPerDay() 가 쓰는 이 함수 한 곳에서만 한다.
   → HUD foodDays()/waterDays() · 항해 중 거리 소모(seaSupplyDrain) · 날짜 경과 소모(advanceTime) ·
     출항 전 「채우고 출항」 시트(seaTripSupplyNeed) 가 모두 같은 값(캐러벨 10 → 6/일)을 쓴다.
   ※ SHIP_STORES.fday/wday 자체는 건드리지 않는다(중복 곱셈·불일치 방지). */
const SUPPLY_USE_SCALE = 0.6;
function supplyUseFactor() {
  let sf = 1, ff = 1, cf = 1;
  try { if (typeof shipSupplyFactor === 'function') sf = shipSupplyFactor(shipClassSafe()); } catch (e) { }
  try { if (typeof fleetSupplyMult === 'function') ff = fleetSupplyMult(); } catch (e) { }
  /* 2026-12-20 — 칼렘베(원양 항해사): 아프리카·남대서양 해역에서 식량·물 소모 -15% */
  try { if (typeof m6SupplyFactor === 'function') cf = m6SupplyFactor(); } catch (e) { }
  /* 2026-12-21 — 권역 전용 4척 패시브(대형 정크선: 식량·물 소모 -25%) */
  try { if (typeof regSupplyFactor === 'function') cf *= regSupplyFactor(); } catch (e) { }
  return Math.max(0.3, sf * ff * cf) * SUPPLY_USE_SCALE;
}
function foodPerDay() { return shipStores(shipClassSafe()).fday * supplyUseFactor(); }
function waterPerDay() { return shipStores(shipClassSafe()).wday * supplyUseFactor(); }
function foodDays() { return Math.max(0, S.food || 0) / foodPerDay(); }
function waterDays() { return Math.max(0, S.water || 0) / waterPerDay(); }
function storesEmpty() { return (S.food || 0) <= 0.001 || (S.water || 0) <= 0.001; }
/* 2026-12-24(7차) — 보급 수치 단일 표기·단일 원천:
   · storeNum(v): HUD·시트·배너가 모두 같은 반올림(Math.round)으로 보여 준다(예전 HUD 는 floor, 시트는 round 라 1 차이).
   · clampStores(): 식량·물은 어느 배를 타든 foodMax·waterMax 를 넘지 않는다(배 교체·저장 복원 뒤에도 HUD·시트·예상치가 일치). */
function storeNum(v) { return Math.max(0, Math.round(v || 0)); }
function clampStores() {
  try {
    const fm = foodMax(), wm = waterMax();
    if (S.food == null) S.food = fm; else if (S.food > fm) S.food = fm;
    if (S.water == null) S.water = wm; else if (S.water > wm) S.water = wm;
    if (S.food < 0) S.food = 0;
    if (S.water < 0) S.water = 0;
  } catch (e) { }
}
/* 남은 일수 표기 — 1일 이상은 반올림(화면의 수량과 같은 기준: 캐러벨 6/일 기준 80→13일 · 90→15일 · 100→17일), 1일 미만은 소수 첫째 자리
   2026-12-25(11차) — 내림이면 항해로 조금 줄어든 89.6(화면 90)이 '8일'로 보여 수량과 어긋났다 */
function daysTxt(d) {
  if (!(d > 0)) return LANG === 'en' ? '0d' : '0일';
  if (d >= 1) return Math.round(d) + (LANG === 'en' ? 'd' : '일');
  return (Math.ceil(d * 10) / 10).toFixed(1) + (LANG === 'en' ? 'd' : '일');
}
/* 2026-12-25(12차) — 항구 보급 단가(사용자 승인): 식량 3 G · 물 2 G / 1칸 (옛 5 G·4 G 의 절반).
   원탭 보급(supplyFillCost) · 「채우고 출항」(seaRestockPrice) · 교역소 +20 보급(웰스·플리머스)이 모두 이 값 하나를 쓴다.
   옛 5 G 단위 올림(min 5 G)은 폐지 — 3 G·2 G 단가와 어긋나지 않게 정확히 합산한다(예: 10칸+10칸 = 50 G, 6칸+6칸 = 30 G). */
const SUPPLY_FOOD_PRICE = 3, SUPPLY_WATER_PRICE = 2;
function supplyPrice(f, w) {
  f = Math.max(0, f || 0); w = Math.max(0, w || 0);
  return (f + w < 1) ? 0 : Math.round(f * SUPPLY_FOOD_PRICE + w * SUPPLY_WATER_PRICE);
}
/* 1탭 가득 보급 — 교역소 보급 단가(식량 3 G · 물 2 G / 1칸) 기준, 모자란 만큼만 */
function supplyFillCost() {
  /* 2026-12-25(10차) — 「채우고 출항」(seaRestockPrice)과 같은 계산으로 통일: HUD 에 보이는 반올림 수량(storeNum) 기준의
     정수 부족분. 12차 — 단가 3 G·2 G 는 supplyPrice() 한 곳에서 계산한다. */
  const missF = Math.max(0, Math.round(foodMax() - storeNum(S.food))), missW = Math.max(0, Math.round(waterMax() - storeNum(S.water)));
  /* 1.1.29 (#57) — 그 항구 접객원이 단골(2단계)이면 보급 5% 할인 */
  const _hm = (typeof hostessSupplyMul === 'function') ? hostessSupplyMul() : 1;
  return Math.round(supplyPrice(missF, missW) * _hm);
}
function supplyFillAll(opt) {
  const o = opt || {};
  const fm = foodMax(), wm = waterMax();
  if ((S.food || 0) >= fm - 0.5 && (S.water || 0) >= wm - 0.5) {
    if (!o.quiet) toast(T('식량과 물이 이미 가득 찼습니다', 'Stores and water are already full'));
    return false;
  }
  const cost = o.cost != null ? o.cost : supplyFillCost();
  if (S.gold < cost) { toast(T('금화가 부족합니다 — ' + num(cost) + ' G 필요', 'Not enough gold — ' + num(cost) + ' G needed')); return false; }
  S.gold -= cost; S.food = fm; S.water = wm;
  if (o.crew && typeof m5CrewRestore === 'function') { try { m5CrewRestore(); } catch (e) { } }
  try { syncHUD(); } catch (e) { }
  if (!o.quiet) toast(T('🍗 1탭 보급 완료 — 식량·물 가득 (' + cost + ' G) · ' + daysTxt(foodDays()) + ' / ' + daysTxt(waterDays()),
    'One-tap resupply — stores and water full (' + cost + ' G) · ' + daysTxt(foodDays()) + ' / ' + daysTxt(waterDays())), 2400);
  return true;
}
function shipClassPrice(key) { return SHIP_CLASS_PRICE[key] || 0; }
function shipIsOwned(key) { return !!(S.shipOwned && S.shipOwned[key]); }
function shipM4RefreshStats() {
  if (typeof S === 'undefined' || !S) return;
  const oldMax = S.hullMax || 520;
  const nm = shipHullMaxFor();
  if (S.hull == null) S.hull = nm;
  /* 2026-12-24(5차) — '선체 보강'은 최대치와 함께 늘어난 몫만큼 현재 선체도 채워 준다
     (예전에는 비율만 유지해 200/520 → 216/562 로, 대금을 내고도 선체가 제자리인 것처럼 보였다) */
  else S.hull = Math.max(1, Math.min(nm, Math.round(S.hull + Math.max(0, nm - oldMax))));
  S.hullMax = nm;
  if (typeof syncHUD === 'function') syncHUD();
}

/* M3 — 선박 클래스별 실제 성능: 화물칸(cargo) · 선체(hullMax) · 속도 배율 (+M4 개조 보정) */
function shipCargoMaxFor(key) {
  const k = SHIP_BY_KEY[key] ? key : shipClassNow();
  const c = SHIP_BY_KEY[k] || SHIP_BY_KEY.caravel;
  return (c.cargo || 48) + shipModBonus('cargo', k);
}
function shipHullMaxFor(key) {
  const k = SHIP_BY_KEY[key] ? key : shipClassNow();
  const c = SHIP_BY_KEY[k] || SHIP_BY_KEY.caravel;
  return Math.round(520 * (c.hull || 1) * (1 + shipModBonus('hull', k)));
}
/* M6 — 선박 속도 × (1 + 개조 + 동료 항해사 + 축복 + 유물) */
function shipSpeedFactor() {
  const c = SHIP_BY_KEY[shipClassNow()] || SHIP_BY_KEY.caravel;
  let extra = 0;
  if (typeof m6SpeedBonus === 'function') { try { extra += m6SpeedBonus() + m6BlessSpeedBonus() + m6RelicBonus('speed'); } catch (e) { } }
  /* 1.1.29 (#57) — 항구의 벗(접객원 4단계)이 하나라도 있으면 항해 속도 +2% */
  try { if (typeof hostessFriendSpeed === 'function') extra += hostessFriendSpeed(); } catch (e) { }
  return (c.speed || 1) * (1 + shipModBonus('sail') + extra);
}
function applyShipStats(key) {
  if (typeof S === 'undefined' || !S) return;
  const oldMax = S.hullMax || 520;
  const nm = shipHullMaxFor(key);
  if (S.hull == null) S.hull = nm;
  else S.hull = Math.max(1, Math.min(nm, Math.round(S.hull * nm / oldMax)));
  S.hullMax = nm;
  if (typeof clampStores === 'function') clampStores();   /* 2026-12-24(7차) — 새 배의 최대치에 맞춰 보급 수치 동기화 */
  if (typeof syncHUD === 'function') syncHUD();
}

function setShipClass(key, quiet) {
  if (!SHIP_BY_KEY[key]) return false;
  /* 화물이 새 배의 화물칸(함대 합산 포함)보다 많으면 갈아탈 수 없다 */
  const cap = shipCargoMaxFor(key) + ((typeof fleetCargoBonus === 'function') ? fleetCargoBonus() : 0);
  if (typeof trCargoUsed === 'function' && trCargoUsed() > cap) {
    if (!quiet) toast(T('화물이 너무 많아 ' + shipClassName(key) + '로는 갈아탈 수 없습니다 (화물칸 ' + shipCargoMaxFor(key) + '칸)',
      'Too much cargo to board the ' + shipClassName(key) + ' (hold ' + shipCargoMaxFor(key) + ')'));
    return false;
  }
  S.shipClass = key;
  applyShipStats(key);
  try { localStorage.setItem('cac.ship', key); } catch (e) { }
  if (typeof syncHUD === 'function') syncHUD();
  if (!quiet) toast(shipClassName(key) + ' — ' + (shipIsOwned(key) ? T('갈아탔습니다', 'You board her') : T('시험 탑승으로 갈아탔습니다', 'Switched for a trial sail')));
  return true;
}
(function restoreShipClass() {
  try {
    const k = localStorage.getItem('cac.ship');
    if (k && SHIP_BY_KEY[k]) S.shipClass = k;
  } catch (e) { }
  applyShipStats(S.shipClass || 'caravel');
})();

/* 대양 위 선체 길이(px) — 시안 sea_playable_1to1 처럼 화면 폭의 13~16% 수준 */
const SEA_SHIP_LEN = 112;
/* 2026-12-19 — 5클래스 8방향 3/4 16비트 선박(08_ships8.js): 진행 각도에서 가장 가까운 8방향 스프라이트를
   회전 없이 1× 정수 픽셀로 그린다. 8방향 이미지가 없으면 아래 기존 회전 렌더로 폴백. */
function drawClassShip(key, x, y, a, opt) {
  const c = SHIP_BY_KEY[key] || SHIP_BY_KEY.caravel;
  const o = opt || {};
  if (typeof ship8Draw === 'function' && ship8Draw(ctx, c.key, x, y, a, o)) return;
  const im = IMG['s.' + c.key];
  if (!im || !im.complete || !im.naturalWidth) return;
  /* M4 외형 커스텀(도색·돛 문양·선수상·깃발) 합성 스프라이트로 그린다 */
  if (typeof shipDrawOn === 'function' && shipDrawOn(ctx, key, x, y, a, opt)) return;
  const sc = (o.len || SEA_SHIP_LEN) / c.px[1];
  const w = c.px[0] * sc, h = c.px[1] * sc;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a + Math.PI / 2 + (o.bob == null ? Math.sin(performance.now() / 900) * 0.02 : o.bob));
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(im, -w * c.pivot[0], -h * c.pivot[1], w, h);
  ctx.restore();
}
/* 선체 길이·폭(px) — 충돌/그림자 계산용 */
function shipClassSize(key, len) {
  const c = SHIP_BY_KEY[key] || SHIP_BY_KEY.caravel;
  const sc = (len || SEA_SHIP_LEN) / c.px[1];
  return { w: c.px[0] * sc, h: c.px[1] * sc };
}

/* ---------------- 조선소 도크 — 5클래스 확인·교체·여러 척 건조 (1.1.16) ---------------- */
function shipThumb(key) {
  const c = SHIP_BY_KEY[key]; if (!c) return '';
  /* 8방향 3/4 스프라이트의 대표 각도(SE)를 썸네일로 */
  if (typeof ship8ImgOf === 'function' && typeof SHIP8_DATA !== 'undefined' && SHIP8_DATA.classes && SHIP8_DATA.classes[c.key]) {
    const im8 = ship8ImgOf(c.key, 'SE');
    if (im8 && im8.src) return im8.src;
  }
  const im = IMG['s.' + c.key];
  return im ? im.src : '';
}

/* ===== 1.1.16 — 조선소 다중 건조 (교역소식 수량 바) =========================
   · 배 줄을 누르면 [최저] [−] [직접 입력] [+] [MAX] 수량 바가 펼쳐진다 (한 번에 한 클래스).
   · MAX = min(금화로 살 수 있는 척수, 함대 빈 자리 fleetMax() - fleetSize()).
   · 처음 보유하는 클래스의 첫 1척은 기존처럼 기함 교체, 추가분·이미 보유한 클래스는 호위선(fleetAdd 'escort').
   · 저장 형식은 그대로(S.shipOwned 불리언 맵 + S.fleetShips) — 옛 세이브 호환.
   ======================================================================== */
const SHIP_YARD = { open: null, sel: 0 };
let _shyCSSDone = false;
function shyInjectCSS() {
  if (_shyCSSDone || typeof document === 'undefined' || document.getElementById('shycss')) { _shyCSSDone = true; return; }
  _shyCSSDone = true;
  const st = document.createElement('style'); st.id = 'shycss';
  st.textContent = `
/* 1.1.16 — 조선소 다중 건조: 다크우드 #17110a · 황동 #c9a24b · Hahmlet */
.trsumline.shysum{font-size:calc(var(--u)*18.5)}
.trsumline.shysum b{font-size:calc(var(--u)*20.5)}
.trc.shyrow{padding:calc(var(--u)*7) calc(var(--u)*9) calc(var(--u)*8);background:linear-gradient(180deg,rgba(36,27,16,.94),rgba(23,17,10,.97));border:calc(var(--u)*1.2) solid rgba(201,162,75,.42)}
.trc.shyrow.sel{border-color:rgba(255,217,138,.75);background:linear-gradient(180deg,rgba(74,56,28,.78),rgba(28,21,13,.96))}
.trc.shyrow.open{border-color:#ffe08a;box-shadow:0 0 calc(var(--u)*10) rgba(255,205,110,.22)}
.shyhd{display:flex;gap:calc(var(--u)*8);align-items:flex-start;cursor:pointer;touch-action:manipulation}
.shythumb{width:calc(var(--u)*46);height:calc(var(--u)*68);flex:none;display:flex;align-items:center;justify-content:center;background:rgba(6,22,40,.6);border-radius:calc(var(--u)*4);border:calc(var(--u)*1) solid rgba(201,162,75,.3)}
.shyrow.cur .shythumb{border-color:rgba(201,162,75,.9)}
.shythumb img{height:calc(var(--u)*62);width:auto;max-width:calc(var(--u)*42);object-fit:contain;image-rendering:pixelated}
.shymn{flex:1;min-width:0}
.shy1{display:flex;align-items:center;gap:calc(var(--u)*5);min-width:0}
.shynm{font-family:Hahmlet,'Noto Serif KR',serif;font-weight:800;font-size:calc(var(--u)*21);color:#e6d6b0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.25}
.shyrow.cur .shynm{color:#ffe08a}
.shyown{flex:none;font-size:calc(var(--u)*13);font-weight:800;color:#8ee39a;border:calc(var(--u)*1) solid rgba(142,227,154,.5);background:rgba(23,54,38,.55);border-radius:calc(var(--u)*4);padding:calc(var(--u)*.5) calc(var(--u)*5);line-height:1.35;white-space:nowrap}
.shyown.cur{color:#ffe08a;border-color:rgba(255,224,138,.55);background:rgba(74,54,22,.6)}
.shypr{margin-left:auto;flex:none;font-family:Hahmlet,'Noto Serif KR',serif;font-weight:800;font-size:calc(var(--u)*19);color:#ffe08a;white-space:nowrap}
.shy2{font-size:calc(var(--u)*13.5);color:#a99a76;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:calc(var(--u)*1)}
.shydesc{font-size:calc(var(--u)*13.5);line-height:1.36;color:#c3b492;margin-top:calc(var(--u)*2)}
.shyfoot{display:flex;align-items:center;gap:calc(var(--u)*6);margin-top:calc(var(--u)*5);min-height:calc(var(--u)*34)}
.shysel{flex:1;min-width:0;font-size:calc(var(--u)*15);font-weight:800;color:#ffe39a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.btn.shybtn{flex:none;width:auto;min-width:calc(var(--u)*86);margin:0;height:calc(var(--u)*38);padding:0 calc(var(--u)*12);font-size:calc(var(--u)*15.5);border-radius:calc(var(--u)*6);line-height:1}
.shynote{font-size:calc(var(--u)*14.5);line-height:1.42;color:#cbbd97;margin-top:calc(var(--u)*5)}
.trhint.one.shyhint{font-size:calc(var(--u)*16.5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.trfoot .tf2 .shyfopt{font-size:calc(var(--u)*17);color:#b3a480;font-weight:600}
.shynote.bad{color:#ff9d7a;font-weight:700}
.shynav{display:flex;gap:calc(var(--u)*5);flex-wrap:wrap}
.shynavb{flex:1 1 calc(50% - var(--u)*3);min-width:0;height:calc(var(--u)*46);margin:0;padding:0 calc(var(--u)*6);border-radius:calc(var(--u)*6);border:calc(var(--u)*1.3) solid rgba(201,162,75,.6);background:linear-gradient(180deg,rgba(52,38,20,.92),rgba(23,17,10,.96));color:#e6d6b0;font-family:Hahmlet,'Noto Serif KR',serif;font-weight:700;font-size:calc(var(--u)*17.5);line-height:1;white-space:nowrap;cursor:pointer;touch-action:manipulation}
.shynavb.wide{flex:1 1 100%}
.shynavb:active{background:linear-gradient(180deg,rgba(168,124,60,.96),rgba(70,50,26,.96))}
`;
  document.head.appendChild(st);
}

/* 보유 척수 — 현재 기함(shipClassNow) + 호위·나포선(fleetShips) 합산, 함대 밖 예비 보유는 1척 */
function shipOwnedCount(key) {
  let n = 0;
  try { if (shipClassNow() === key) n++; } catch (e) { }
  try { const fl = S.fleetShips || []; for (const s of fl) if (s && s.cls === key) n++; } catch (e) { }
  if (n === 0 && shipIsOwned(key)) n = 1;
  return n;
}
function shipYardFree() {
  let fmax = 3, fsz = 1;
  try { if (typeof fleetMax === 'function') fmax = fleetMax(); } catch (e) { }
  try { if (typeof fleetSize === 'function') fsz = fleetSize(); } catch (e) { }
  return Math.max(0, fmax - fsz);
}
/* 지금 이 클래스를 몇 척까지 건조할 수 있는지 — MAX = min(금화로 살 수 있는 척수, 함대 빈 자리) */
function shipYardMax(key) {
  const price = shipClassPrice(key);
  const gold = Math.floor(S.gold || 0);
  const byGold = price > 0 ? Math.floor(gold / price) : 0;
  const byFleet = shipYardFree();
  let max = Math.min(byGold, byFleet);
  let why = '';
  if (max < 1) {
    if (byFleet < 1) why = 'full';
    else if (byGold < 1) why = 'gold';
    else why = 'none';
  }
  /* 처음 보유하는 클래스는 첫 1척이 기함 교체 — 화물이 새 배 화물칸보다 많으면 갈아탈 수 없다(기존 규칙) */
  if (max >= 1 && !shipIsOwned(key) && typeof trCargoUsed === 'function' && trCargoUsed() > shipCargoMaxFor(key)) {
    max = 0; why = 'cargo';
  }
  return { max: Math.max(0, max), why: why, byGold: byGold, byFleet: byFleet, price: price, gold: gold };
}
function shipYardWhyTxt(key, info) {
  const fs = (typeof fleetSize === 'function') ? fleetSize() : 1;
  const fm = (typeof fleetMax === 'function') ? fleetMax() : 3;
  if (info.why === 'full') return T('함대가 가득 찼습니다 (' + fs + '/' + fm + ')', 'The fleet is full (' + fs + '/' + fm + ')');
  if (info.why === 'gold') return T('금화가 부족합니다 — ' + num(info.price) + ' G 필요', 'Not enough gold — ' + num(info.price) + ' G needed');
  if (info.why === 'cargo') return T('화물이 너무 많아 ' + shipClassName(key) + '로는 갈아탈 수 없습니다 (화물칸 ' + shipCargoMaxFor(key) + '칸)', 'Too much cargo to board the ' + shipClassName(key) + ' (hold ' + shipCargoMaxFor(key) + ')');
  return T('지금은 건조할 수 없습니다', 'Cannot build right now');
}
/* 수량 바 — [최저] [−] [직접 숫자 입력] [+] [MAX] (교역소·창고 whstp 그대로) */
function shyStepperHTML(key, q, max) {
  return '<div class="whstp plain">' +
    '<button type="button" class="wstb' + (max < 1 ? ' dis' : '') + '" data-shyst="min" data-shyk="' + key + '">' + T('최저', 'Min') + '</button>' +
    '<button type="button" class="wstb pm' + (q <= 0 ? ' dis' : '') + '" data-shyst="-1" data-shyk="' + key + '">−</button>' +
    '<input type="number" inputmode="numeric" min="1" step="1" pattern="[0-9]*" class="wstin" data-shyin="' + key + '" value="' + (q > 0 ? q : '') + '" placeholder="' + T('척수', 'Qty') + '" aria-label="' + T('척수', 'Ships') + '">' +
    '<button type="button" class="wstb pm' + (q >= max ? ' dis' : '') + '" data-shyst="1" data-shyk="' + key + '">+</button>' +
    '<button type="button" class="wstb max' + (max < 1 ? ' dis' : '') + '" data-shyst="max" data-shyk="' + key + '">MAX</button>' +
    '</div>';
}
function shyExpandHTML(key, q, info) {
  const max = info.max;
  let note;
  if (max < 1) {
    note = '<div class="shynote bad">' + (info.why === 'full' ? '⛔ ' : '⚠️ ') + shipYardWhyTxt(key, info) +
      (info.why === 'full' ? T(' — 「함대 편성 · 매도」에서 호위선을 정리하면 자리가 납니다', ' — free a berth in “Fleet formation & sell”') : '') + '</div>';
  } else {
    const owned = shipIsOwned(key);
    const curIs = (shipClassNow() === key);
    let tail;
    if (owned) tail = T('호위선으로 편성 (함대 빈 자리 ' + info.byFleet + ')', 'added as escorts (free berths ' + info.byFleet + ')');
    else if (max <= 1) tail = curIs ? T('지금 타는 배를 소유로 확정', 'buys the ship you sail') : T('첫 1척은 기함 교체', 'becomes your flagship');
    else tail = curIs
      ? T('첫 1척은 지금 타는 배를 소유로 확정, 나머지 최대 ' + (max - 1) + '척은 호위선', 'the first buys the ship you sail, up to ' + (max - 1) + ' escorts')
      : T('첫 1척은 기함 교체, 나머지 최대 ' + (max - 1) + '척은 호위선', 'first becomes your flagship, up to ' + (max - 1) + ' escorts');
    note = '<div class="shynote">' + T('최대 ' + max + '척', 'Up to ' + max) + ' · ' + tail + '</div>';
  }
  return '<div class="trcd">' + shyStepperHTML(key, q, max) + note + '</div>';
}
/* 화면 갱신 — 선택 척수·줄 표시·하단 바만 다시 쓴다(스크롤 유지) */
function shipYardPaint() {
  const body = document.getElementById('modalBody'); if (!body) return null;
  const key = SHIP_YARD.open;
  const info = key ? shipYardMax(key) : null;
  if (info && SHIP_YARD.sel > info.max) SHIP_YARD.sel = info.max;
  if (SHIP_YARD.sel < 0) SHIP_YARD.sel = 0;
  const q = key ? (SHIP_YARD.sel | 0) : 0;
  body.querySelectorAll('[data-shyrow]').forEach(row => {
    const k = row.getAttribute('data-shyrow');
    const on = (key === k);
    const sel = on ? q : 0;
    row.classList.toggle('sel', sel > 0);
    row.classList.toggle('open', on);
    const st = row.querySelector('[data-shysel]');
    if (st) st.textContent = sel > 0 ? T('선택 ' + sel + '척', 'Picked ' + sel) : '';
    const ft = row.querySelector('[data-shyfoot]');
    if (ft) ft.style.display = ((on && sel > 0) || ft.getAttribute('data-shyfoot') === '1') ? 'flex' : 'none';
    if (on) {
      const inp = row.querySelector('[data-shyin]');
      if (inp && document.activeElement !== inp) inp.value = sel > 0 ? String(sel) : '';
      row.querySelectorAll('[data-shyst]').forEach(b => {
        const m = b.getAttribute('data-shyst'); let dis = false;
        if (m === 'min' || m === 'max') dis = info.max < 1;
        else if (m === '-1') dis = sel <= 0;
        else if (m === '1') dis = sel >= info.max;
        b.classList.toggle('dis', dis);
      });
    }
  });
  const total = key ? q * shipClassPrice(key) : 0;
  const nEl = document.getElementById('shyfN'), sEl = document.getElementById('shyfSum'), fEl = document.getElementById('shyfFleet'), cf = document.getElementById('shyfBuild');
  if (nEl) nEl.textContent = String(q);
  if (sEl) sEl.textContent = num(total) + ' G';
  const X = (typeof fleetSize === 'function') ? fleetSize() : 1;
  const FM = (typeof fleetMax === 'function') ? fleetMax() : 3;
  const swap = (key && q > 0 && !shipIsOwned(key)) ? 1 : 0;
  const Y = X + Math.max(0, q - swap);
  const swapCur = swap && (key === shipClassNow());
  if (fEl) fEl.innerHTML = T('함대', 'Fleet') + ' <b>' + X + ' → ' + Y + '</b> / ' + FM + (swap ? '<span class="shyfopt">' + (swapCur ? T(' · 첫 척은 지금 배 구입', ' · first buys your ship') : T(' · 첫 척은 기함 교체', ' · first swaps flagship')) + '</span>' : '');
  if (cf) { const dis = q < 1; cf.classList.toggle('dis', dis); cf.disabled = !!dis; }
  return { q: q, total: total, X: X, Y: Y, max: info ? info.max : 0 };
}
function openShipDock(keepState) {
  if (!keepState) { SHIP_YARD.open = null; SHIP_YARD.sel = 0; }
  try { if (typeof bankInjectCSS === 'function') bankInjectCSS(); } catch (e) { }
  shyInjectCSS();
  const cur = shipClassNow();
  let fN = 1, fMx = 3;
  try { fN = (typeof fleetSize === 'function') ? fleetSize() : ((S.fleetShips || []).length + 1); } catch (e) { }
  try { fMx = (typeof fleetMax === 'function') ? fleetMax() : 3; } catch (e) { }
  const free = Math.max(0, fMx - fN);
  const gold = Math.floor(S.gold || 0);
  const sum = '<div class="trsumline shysum"><span>' + T('금화', 'Gold') + ' <b class="gold">' + num(gold) + ' G</b></span>' +
    '<span>' + T('함대', 'Fleet') + ' <b>' + fN + '/' + fMx + '</b></span>' +
    '<span>' + T('빈 자리', 'Free') + ' <b>' + free + '</b></span></div>';
  let rows = '';
  for (const c of SHIP_CLASSES) {
    const key = c.key;
    const on = key === cur;
    const owned = shipIsOwned(key);
    const cnt = shipOwnedCount(key);
    const price = shipClassPrice(key);
    const nm = LANG === 'en' ? c.en : c.ko;
    const role = LANG === 'en' ? c.role.en : c.role.ko;
    const desc = LANG === 'en' ? c.desc.en : c.desc.ko;
    const modC = shipModBonus('cargo', key), modH = shipModBonus('hull', key), modS = shipModBonus('sail', key);
    const open = (SHIP_YARD.open === key);
    const sel = open ? (SHIP_YARD.sel | 0) : 0;
    const badge = on ? T('현재 배 ×' + cnt, 'Current ×' + cnt) : (cnt > 0 ? T('보유 ×' + cnt, 'Owned ×' + cnt) : '');
    const btn = on ? '' : '<button type="button" class="btn ghost shybtn" data-ship="' + key + '">' + (owned ? T('갈아타기', 'Board') : T('시험 탑승', 'Trial')) + '</button>';
    rows += '<div class="trc shyrow' + (on ? ' cur' : '') + (sel > 0 ? ' sel' : '') + (open ? ' open' : '') + '" data-shyrow="' + key + '">' +
      '<div class="shyhd" data-shyopen="' + key + '">' +
        '<div class="shythumb"><img src="' + shipThumb(key) + '" alt="" draggable="false"></div>' +
        '<div class="shymn">' +
          '<div class="shy1"><span class="shynm">' + nm + '</span>' + (badge ? '<span class="shyown' + (on ? ' cur' : '') + '">' + badge + '</span>' : '') + '<span class="shypr">' + num(price) + ' G</span></div>' +
          '<div class="shy2">' + role + ' · ' + T('화물 ', 'Hold ') + c.cargo + T('칸', '') + (modC ? ' +' + modC : '') + ' · ' + T('선체 ', 'Hull ') + Math.round(520 * c.hull * (1 + modH)) + ' · ' + T('속도 ', 'Speed ') + (c.speed * (1 + modS)).toFixed(2) + '</div>' +
          '<div class="shydesc">' + desc + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="shyfoot" data-shyfoot="' + (btn ? '1' : '0') + '"' + (btn || sel > 0 ? '' : ' style="display:none"') + '>' +
        '<span class="shysel" data-shysel="' + key + '">' + (sel > 0 ? T('선택 ' + sel + '척', 'Picked ' + sel) : '') + '</span>' + btn +
      '</div>' +
      (open ? shyExpandHTML(key, sel, shipYardMax(key)) : '') +
      '</div>';
  }
  const prev = (typeof shipPrevHTML === 'function') ? shipPrevHTML(T('현재 내 배', 'Current ship') + ' · ' + shipClassName(cur)) : '';
  /* 2026-12-26(1.0.6) — 호위선 매도·편성 진입점: 조선소 시트 맨 위에 눈에 띄게 바로가기 */
  const fleetBtn = '<button type="button" id="shFleetTop" style="display:block;width:100%;margin-bottom:calc(var(--u)*9);padding:calc(var(--u)*10) calc(var(--u)*10);border-radius:calc(var(--u)*7);border:calc(var(--u)*1.5) solid #ffe6ab;background:linear-gradient(180deg,#f7d488,#d79a3c 45%,#7a4a14);color:#2a1504;font-family:Hahmlet,serif;font-weight:800;font-size:calc(var(--u)*19);line-height:1.25;cursor:pointer;box-shadow:0 calc(var(--u)*2) calc(var(--u)*6) rgba(0,0,0,.45)">⚓ ' +
    T('함대 편성 · 매도 — 호위선 붙이기 / 매도 (' + fN + ' / ' + fMx + '척)', '⚓ Fleet formation & sell — escorts (' + fN + ' / ' + fMx + ')') + '</button>';
  const hint = '<div class="trhint one shyhint">' + T('배를 누르면 수량 바 · 아래 「건조 확정」으로 건조', 'Tap a ship for the qty bar · “Build now” below') + '</div>';
  const note = '<p class="trnote" style="font-size:calc(var(--u)*14);color:#8d7f5e">' +
    T('금화로 배를 건조하면 보유 함선에 더해집니다. 처음 보유하는 배의 첫 1척은 기함으로 갈아타며, 같은 배의 추가분은 호위선으로 편성됩니다. 시험 탑승으로도 금화 없이 바로 갈아탈 수 있습니다.',
      'Building a ship with gold adds her to your fleet. The first of a class you do not own becomes your flagship; further ships of the same class join as escorts. You can also trial-sail any class at no cost.') + '</p>';
  const nav = '<div class="trsec">' + T('조선소 메뉴', 'Shipyard menu') + '</div>' +
    '<div class="shynav">' +
      '<button type="button" class="shynavb" data-shynav="mod">🛠 ' + T('선박 개조', 'Ship refit') + '</button>' +
      '<button type="button" class="shynavb" data-shynav="look">🎨 ' + T('외형 커스텀', 'Exterior look') + '</button>' +
      '<button type="button" class="shynavb wide" data-shynav="reg">🚢 ' + T('권역 전용 4척 · 특별 건조', '4 regional ships · Special build') + '</button>' +
    '</div>';
  const foot = '<div class="trfootgap" style="height:calc(var(--u)*16)"></div>' +
    '<div class="trfoot" id="shyFoot">' +
      '<div class="tf1"><span>' + T('선택', 'Picked') + ' <b id="shyfN">0</b>' + T('척', '') + '</span>' +
        '<span>' + T('합계', 'Total') + ' <b class="gold" id="shyfSum">0 G</b></span></div>' +
      '<div class="tf2" id="shyfFleet">' + T('함대', 'Fleet') + ' <b>' + fN + ' → ' + fN + '</b> / ' + fMx + '</div>' +
      '<div class="tf3">' +
        '<button type="button" class="trb" data-shyreset="1">' + T('초기화', 'Clear') + '</button>' +
        '<button type="button" class="trb go" id="shyfBuild" data-shybuild="1">' + T('건조 확정', 'Build now') + '</button>' +
        '<button type="button" class="trb" data-shyclose="1">' + T('닫기', 'Close') + '</button>' +
      '</div></div>';
  const html = fleetBtn + prev + sum + hint + '<div class="trlist2">' + rows + '</div>' + note + nav + foot;
  const mb0 = document.getElementById('modalBody');
  const keep = (mb0 && !document.getElementById('modal').classList.contains('hidden') && mb0.classList.contains('trsheet')) ? (mb0.scrollTop || 0) : 0;
  openSheet(T('조선소 · 함선 5클래스', 'Shipyard · Five ship classes'), html, []);
  const mb = document.getElementById('modalBody');
  if (mb) { mb.classList.add('trsheet'); mb.scrollTop = keep; }
  try { window.__reopenSheet = () => { openShipDock(true); }; } catch (e) { }   /* 2026-12-24(7차) — 언어 전환 시 새 언어로 다시 열기 */
  if (typeof drawShipPreview === 'function') drawShipPreview();
  try { const fbtn = document.getElementById('shFleetTop'); if (fbtn) fbtn.onclick = () => { openFleetSheet(); }; } catch (e) { }
  /* 배 줄 탭 → 수량 바 펼침/접기 (스크롤 유지) */
  document.querySelectorAll('#modalBody [data-shyopen]').forEach(el => {
    el.onclick = () => {
      const k = el.getAttribute('data-shyopen');
      const sc = mb ? mb.scrollTop : 0;
      if (SHIP_YARD.open === k) { SHIP_YARD.open = null; SHIP_YARD.sel = 0; }
      else { SHIP_YARD.open = k; SHIP_YARD.sel = 0; }
      openShipDock(true);
      requestAnimationFrame(() => {
        const m2 = document.getElementById('modalBody'); if (!m2) return;
        m2.scrollTop = sc;
        if (SHIP_YARD.open !== k) return;
        /* 펼친 수량 바가 고정 바·화면 아래에 가리면 보이게 살짝 스크롤 (줄 머리는 미리보기 아래에 남긴다) */
        try {
          const cd = m2.querySelector('[data-shyrow="' + k + '"] .trcd'); if (!cd) return;
          const footEl = document.getElementById('shyFoot');
          const mr = m2.getBoundingClientRect();
          const lim = Math.min(mr.bottom, footEl ? footEl.getBoundingClientRect().top : mr.bottom) - 8;
          let delta = cd.getBoundingClientRect().bottom - lim;
          if (delta > 0) {
            const hd = m2.querySelector('[data-shyrow="' + k + '"] .shyhd');
            const pv = m2.querySelector('.shprev');
            const topLim = pv ? pv.getBoundingClientRect().bottom : mr.top;
            const room = hd ? (hd.getBoundingClientRect().top - topLim - 4) : 0;
            if (room > 0) delta = Math.min(delta, room);
            m2.scrollTop += Math.ceil(delta) + 4;
          }
        } catch (e) { }
      });
    };
  });
  /* 최저 · − · + · MAX */
  document.querySelectorAll('#modalBody [data-shyst]').forEach(el => {
    el.onclick = (ev) => {
      if (ev) ev.stopPropagation();
      if (el.classList.contains('dis')) return;
      const k = el.getAttribute('data-shyk'); if (k !== SHIP_YARD.open) return;
      const info = shipYardMax(k);
      const mode = el.getAttribute('data-shyst');
      let want = SHIP_YARD.sel | 0;
      if (mode === 'min') want = Math.min(1, info.max);
      else if (mode === 'max') want = info.max;
      else want = want + (parseInt(mode, 10) || 0);
      SHIP_YARD.sel = Math.max(0, Math.min(want, info.max));
      shipYardPaint();
      try { if (typeof sfx === 'function') sfx('click', .12); } catch (e) { }
    };
  });
  /* 직접 숫자 입력 */
  document.querySelectorAll('#modalBody [data-shyin]').forEach(el => {
    const k = el.getAttribute('data-shyin');
    el.addEventListener('input', () => {
      const info = shipYardMax(k);
      let v = parseInt(String(el.value).replace(/[^0-9]/g, ''), 10);
      if (!isFinite(v) || v < 0) v = 0;
      if (v > info.max) { v = info.max; el.value = String(info.max); }
      SHIP_YARD.sel = Math.max(0, Math.min(v, info.max));
      shipYardPaint();
    });
    el.addEventListener('blur', () => { el.value = (SHIP_YARD.sel | 0) > 0 ? String(SHIP_YARD.sel | 0) : ''; shipYardPaint(); });
    el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } });
  });
  /* 초기화 · 건조 확정 · 닫기 */
  const rs = document.querySelector('#modalBody [data-shyreset]');
  if (rs) rs.onclick = () => { SHIP_YARD.sel = 0; shipYardPaint(); try { if (typeof sfx === 'function') sfx('click', .12); } catch (e) { } };
  const cf = document.querySelector('#modalBody [data-shybuild]');
  if (cf) cf.onclick = () => {
    if (cf.classList.contains('dis') || cf.disabled) return;
    const k = SHIP_YARD.open; if (!k) return;
    const q = SHIP_YARD.sel | 0; if (q < 1) return;
    const r = (typeof buildShipClass === 'function') ? buildShipClass(k, q) : null;
    if (r && r.ok) SHIP_YARD.sel = 0;
    const sc = mb ? mb.scrollTop : 0;
    openShipDock(true);
    requestAnimationFrame(() => { const m3 = document.getElementById('modalBody'); if (m3) m3.scrollTop = sc; });
  };
  document.querySelectorAll('#modalBody [data-shyclose]').forEach(el => { el.onclick = () => closeSheet(); });
  /* 조선소 메뉴 — 선박 개조 · 외형 커스텀 · 권역 전용 4척 */
  document.querySelectorAll('#modalBody [data-shynav]').forEach(el => {
    el.onclick = () => {
      const t = el.getAttribute('data-shynav');
      if (t === 'mod') openShipyardMod('mod');
      else if (t === 'look') openShipyardMod('look');
      else if (t === 'reg' && typeof openRegionalShipyard === 'function') openRegionalShipyard();
    };
  });
  /* 갈아타기 · 시험 탑승 (기존 그대로) */
  document.querySelectorAll('#modalBody [data-ship]').forEach(b => {
    b.onclick = (ev) => {
      if (ev) ev.stopPropagation();
      setShipClass(b.getAttribute('data-ship'));
      openShipDock();
    };
  });
  shipYardPaint();
  if (keep) requestAnimationFrame(() => { const m4 = document.getElementById('modalBody'); if (m4) m4.scrollTop = keep; });
}
