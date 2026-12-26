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
  return supplyPrice(missF, missW);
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

/* ---------------- 조선소 도크 — 5클래스 확인·교체 ---------------- */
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
function openShipDock() {
  const cur = shipClassNow();
  let rows = '';
  for (const c of SHIP_CLASSES) {
    const on = c.key === cur;
    const owned = shipIsOwned(c.key);
    const price = shipClassPrice(c.key);
    const nm = LANG === 'en' ? c.en : c.ko;
    const role = LANG === 'en' ? c.role.en : c.role.ko;
    const desc = LANG === 'en' ? c.desc.en : c.desc.ko;
    const modC = shipModBonus('cargo', c.key), modH = shipModBonus('hull', c.key), modS = shipModBonus('sail', c.key);
    let btns = '';
    if (!on && owned) {
      btns = '<button class="btn ghost" data-ship="' + c.key + '" style="flex:none;margin:0;height:calc(var(--u)*40);width:auto;padding:0 calc(var(--u)*10);font-size:calc(var(--u)*15)">' + T('갈아타기', 'Board') + '</button>';
    } else if (!on) {
      btns = '<button class="btn primary" data-buy="' + c.key + '" style="flex:none;margin:0 0 calc(var(--u)*3);height:calc(var(--u)*38);width:auto;padding:0 calc(var(--u)*8);font-size:calc(var(--u)*14)">' + T('건조 ', 'Build ') + num(price) + ' G</button>' +
        '<button class="btn ghost" data-ship="' + c.key + '" style="flex:none;margin:0;height:calc(var(--u)*34);width:auto;padding:0 calc(var(--u)*7);font-size:calc(var(--u)*12.5);line-height:1">' + T('시험 탑승', 'Trial') + '</button>';
    }
    rows += '<div style="display:flex;gap:calc(var(--u)*10);align-items:center;padding:calc(var(--u)*7) 0;border-bottom:calc(var(--u)*1) solid rgba(201,163,83,.18)">' +
      '<div style="width:calc(var(--u)*54);height:calc(var(--u)*84);flex:none;display:flex;align-items:center;justify-content:center;background:rgba(4,20,38,.55);border-radius:calc(var(--u)*4);border:calc(var(--u)*1) solid rgba(201,163,83,' + (on ? '.9' : '.25') + ')">' +
      '<img src="' + shipThumb(c.key) + '" style="height:calc(var(--u)*78);width:auto;image-rendering:pixelated">' +
      '</div>' +
      '<div style="flex:1;min-width:0">' +
      '<div style="font-size:calc(var(--u)*18.5);font-weight:800;color:' + (on ? '#ffe08a' : '#e6d6b0') + '">' + nm +
      (on ? ' <span style="font-size:calc(var(--u)*13);color:#8ee39a">' + T(' · 현재 배', ' · current') + '</span>' :
        (owned ? ' <span style="font-size:calc(var(--u)*12.5);color:#8ee39a">' + T(' · 보유', ' · owned') + '</span>' : '')) + '</div>' +
      '<div style="font-size:calc(var(--u)*13.5);color:#a99a76">' + role + ' · ' + T('화물 ', 'Hold ') + c.cargo + T('칸', '') +
      (modC ? ' +' + modC : '') + ' · ' + T('선체 ', 'Hull ') + Math.round(520 * c.hull * (1 + modH)) +
      ' · ' + T('속도 ', 'Speed ') + (c.speed * (1 + modS)).toFixed(2) + '</div>' +
      '<div style="font-size:calc(var(--u)*13.5);line-height:1.35;color:#c3b492;margin-top:calc(var(--u)*2)">' + desc + '</div>' +
      '</div>' +
      (btns ? '<div style="flex:none;display:flex;flex-direction:column;align-items:stretch">' + btns + '</div>' : '') +
      '</div>';
  }
  const prev = (typeof shipPrevHTML === 'function') ? shipPrevHTML(T('현재 내 배', 'Current ship') + ' · ' + shipClassName(cur)) : '';
  /* 2026-12-26(1.0.6) — 호위선 매도·편성 진입점: 조선소 시트 맨 위에 눈에 띄게 바로가기 */
  let fleetN = 1, fleetMx = 3;
  try { fleetN = (typeof fleetSize === 'function') ? fleetSize() : ((S.fleetShips || []).length + 1); } catch (e) { }
  try { fleetMx = (typeof fleetMax === 'function') ? fleetMax() : 3; } catch (e) { }
  const fleetBtn = '<button type="button" id="shFleetTop" style="display:block;width:100%;margin-bottom:calc(var(--u)*9);padding:calc(var(--u)*10) calc(var(--u)*10);border-radius:calc(var(--u)*7);border:calc(var(--u)*1.5) solid #ffe6ab;background:linear-gradient(180deg,#f7d488,#d79a3c 45%,#7a4a14);color:#2a1504;font-family:Hahmlet,serif;font-weight:800;font-size:calc(var(--u)*19);line-height:1.25;cursor:pointer;box-shadow:0 calc(var(--u)*2) calc(var(--u)*6) rgba(0,0,0,.45)">⚓ ' +
    T('함대 편성 · 매도 — 호위선 붙이기 / 매도 (' + fleetN + ' / ' + fleetMx + '척)', '⚓ Fleet formation & sell — escorts (' + fleetN + ' / ' + fleetMx + ')') + '</button>';
  const html = fleetBtn + prev + rows +
    '<div class="sep"></div><p style="font-size:calc(var(--u)*14);color:#8d7f5e">' +
    T('금화로 배를 건조해 보유하면 갈아탈 수 있고, 시험 탑승으로도 바로 갈아탈 수 있습니다. 대양에서는 현재 배의 모습으로 항해합니다.',
      'Build a ship with gold to add it to your fleet and board her, or take a trial sail at once. At sea you sail the ship you chose.') + '</p>';
  openSheet(T('조선소 · 함선 5클래스', 'Shipyard · Five ship classes'), html,
    [[T('⚓ 함대 편성 · 매도', '⚓ Fleet formation & sell'), () => { openFleetSheet(); }, 'primary'],
     [T('선박 개조', 'Ship refit'), () => { openShipyardMod('mod'); }, 'ghost'],
     [T('외형 커스텀', 'Exterior look'), () => { openShipyardMod('look'); }, 'ghost'],
     [T('🚢 권역 전용 4척 · 특별 건조', '🚢 4 regional ships · Special build'), () => { openRegionalShipyard(); }, 'ghost'],
     [T('닫기', 'Close'), closeSheet, 'ghost']]);
  try { window.__reopenSheet = openShipDock; } catch (e) { }   /* 2026-12-24(7차) — 언어 전환 시 새 언어로 다시 열기 */
  if (typeof drawShipPreview === 'function') drawShipPreview();
  try { const fbtn = document.getElementById('shFleetTop'); if (fbtn) fbtn.onclick = () => { openFleetSheet(); }; } catch (e) { }
  document.querySelectorAll('#modalBody [data-ship]').forEach(b => {
    b.onclick = () => {
      setShipClass(b.getAttribute('data-ship'));
      openShipDock();
    };
  });
  document.querySelectorAll('#modalBody [data-buy]').forEach(b => {
    b.onclick = () => {
      if (buyShipClass(b.getAttribute('data-buy'))) openShipDock();
    };
  });
}
