/* =========================================================================
   41 — M5 : 해전 확장 · 나포 · 현상금 수배 · 해적 루트(악명 · 은신처)
   · 선박 5클래스 해전 체급(포격·회피·장전·기동) + M4 선박 개조(포문·무장) 연동
   · 현상수배 해적 5명(등급별 현상금·명성) · 악명(Notoriety) · 왕실 순찰대 추격
   · 해적 은신처 : 장물 처분 · 밀수품 매매 · 수배 세탁(뇌물/면죄) · 선원 영입
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* ---------------- 1. 선박 5클래스 해전 특성 (28_ships.js · 32_ship_m4.js 연동) ---------------- */
const SHIP_CLASS_BATTLE = {
  bark:         { gun: 0.86, evade: 0.20, turn: 1.15, crew: 24, reload: 1, board: 0.86 },
  caravel:      { gun: 1.00, evade: 0.14, turn: 1.00, crew: 40, reload: 1, board: 1.00 },
  frigate:      { gun: 1.20, evade: 0.17, turn: 1.10, crew: 56, reload: 1, board: 1.10 },
  galleon:      { gun: 1.28, evade: 0.08, turn: 0.85, crew: 72, reload: 2, board: 1.05 },
  ship_of_line: { gun: 1.45, evade: 0.05, turn: 0.78, crew: 96, reload: 2, board: 1.22 },
};
function m5CrewMax(key) {
  const k = (key && typeof SHIP_BY_KEY !== 'undefined' && SHIP_BY_KEY[key]) ? key : (typeof shipClassNow === 'function' ? shipClassNow() : 'caravel');
  return (SHIP_CLASS_BATTLE[k] || SHIP_CLASS_BATTLE.caravel).crew;
}
function m5CrewRestore() { S.crew = m5CrewMax(); }

/* ---------------- 2. 탄종 4종 (해전 지휘 패널) ---------------- */
const BAT_AMMO = [
  { id: 'ball',  ko: '일반탄', en: 'Round', icon: 'ball',  hull: 1.00, sail: 0.25, crew: 0.15, hit: 1.00, start: 99 },
  { id: 'chain', ko: '사슬탄', en: 'Chain', icon: 'chain', hull: 0.32, sail: 1.90, crew: 0.10, hit: 0.95, start: 8 },
  { id: 'fire',  ko: '화염탄', en: 'Fire',  icon: 'fire',  hull: 0.80, sail: 0.45, crew: 0.20, hit: 0.95, start: 6 },
  { id: 'grape', ko: '포도탄', en: 'Grape', icon: 'grape', hull: 0.26, sail: 0.10, crew: 2.00, hit: 1.00, start: 8 },
];
const BAT_AMMO_BY_ID = {};
for (const a of BAT_AMMO) BAT_AMMO_BY_ID[a.id] = a;

/* ---------------- 3. 적 함선 클래스 (해적 슬루프/브리그/갤리온 · 두목 · 호송 상선 · 왕실 순찰대) ---------------- */
const BAT_ENEMY_TYPES = {
  sloop:   { kind: 'sloop',   ko: '해적 슬루프',   en: 'Pirate sloop',           hull: 185, crew: 26, gun: 0.82, speed: 1.14, evade: 0.16, acc: 0.56, shots: 4, reload: 1, sailHp: 90,  prize: 520,  loot: [160, 300],  board: 0.82, capClass: 'bark',    look: { paint: 'black', sail: 'flame',   figure: 'none',        flag: 'royal' } },
  brig:    { kind: 'brig',    ko: '해적 프리깃',  en: 'Pirate frigate',            hull: 260, crew: 46, gun: 1.02, speed: 1.02, evade: 0.11, acc: 0.58, shots: 5, reload: 1, sailHp: 130, prize: 980,  loot: [260, 480],  board: 0.95, capClass: 'frigate', look: { paint: 'black', sail: 'dragon',  figure: 'none',        flag: 'royal' } },
  galleon: { kind: 'galleon', ko: '해적 갤리온',   en: 'Pirate galleon',         hull: 340, crew: 72, gun: 1.22, speed: 0.84, evade: 0.06, acc: 0.56, shots: 6, reload: 2, sailHp: 170, prize: 1900, loot: [500, 880],  board: 1.08, capClass: 'galleon', look: { paint: 'black', sail: 'compass', figure: 'none',        flag: 'royal' } },
  boss:    { kind: 'boss',    ko: '현상수배 두목', en: 'Wanted ringleader',      hull: 440, crew: 92, gun: 1.32, speed: 0.90, evade: 0.08, acc: 0.60, shots: 6, reload: 2, sailHp: 210, prize: 2800, loot: [900, 1500], board: 1.20, capClass: 'ship_of_line', look: { paint: 'red', sail: 'dragon', figure: 'sea_serpent', flag: 'royal' } },
  merchant:{ kind: 'merchant',ko: '호송 상선',     en: 'Escorted merchantman',   hull: 300, crew: 40, gun: 0.72, speed: 0.90, evade: 0.05, acc: 0.48, shots: 4, reload: 1, sailHp: 150, prize: 1400, loot: [420, 760],  board: 0.80, capClass: 'galleon', look: { paint: 'ochre', sail: 'anchor',  figure: 'none',        flag: 'merchant' }, trait: 'flee' },
  /* 1.1.22 — 살아 있는 바다: 화물 등급별 상선 (일반 상선 / 향신료선 / 비단선 / 은괴 보물선) — 이름·외형·전리품이 다르다 */
  convoy_grain:   { kind: 'convoy_grain',    ko: '일반 상선',    en: 'Merchantman',           hull: 300, crew: 40, gun: 0.72, speed: 0.90, evade: 0.05, acc: 0.48, shots: 4, reload: 1, sailHp: 150, prize: 1400, loot: [420, 760],   board: 0.80, capClass: 'galleon', look: { paint: 'ochre', sail: 'anchor',  figure: 'none', flag: 'merchant' },     trait: 'flee' },
  convoy_spice:   { kind: 'convoy_spice',    ko: '향신료선',    en: 'Spice trader',          hull: 320, crew: 44, gun: 0.78, speed: 0.92, evade: 0.05, acc: 0.49, shots: 4, reload: 1, sailHp: 160, prize: 2100, loot: [720, 1250],  board: 0.84, capClass: 'galleon', look: { paint: 'red',   sail: 'compass', figure: 'none', flag: 'royal_merchant' }, trait: 'flee' },
  convoy_silk:    { kind: 'convoy_silk',     ko: '비단선',      en: 'Silk trader',           hull: 330, crew: 48, gun: 0.82, speed: 0.90, evade: 0.05, acc: 0.50, shots: 4, reload: 1, sailHp: 170, prize: 2700, loot: [900, 1550],  board: 0.86, capClass: 'galleon', look: { paint: 'blue',  sail: 'wave',    figure: 'none', flag: 'merchant' },     trait: 'flee' },
  convoy_treasure:{ kind: 'convoy_treasure', ko: '은괴 보물선', en: 'Silver treasure ship', hull: 410, crew: 64, gun: 0.98, speed: 0.82, evade: 0.05, acc: 0.52, shots: 5, reload: 2, sailHp: 200, prize: 4000, loot: [1350, 2350], board: 0.95, capClass: 'galleon', look: { paint: 'white', sail: 'crown',   figure: 'lion', flag: 'royal' },        trait: 'flee' },
  patrol:  { kind: 'patrol',  ko: '왕실 순찰대',   en: 'Royal patrol',           hull: 340, crew: 60, gun: 1.12, speed: 1.06, evade: 0.12, acc: 0.58, shots: 5, reload: 1, sailHp: 180, prize: 1600, loot: [300, 560],  board: 1.05, capClass: 'frigate', look: { paint: 'white', sail: 'crown',   figure: 'lion',        flag: 'navy' } },
};

/* ---------------- 4. 현상수배 해적 수배서 5장 (등급별 보상) ---------------- */
const WANTED_POSTERS = [
  { id: 'blacktooth', ko: '검은 이빨', en: 'Black Tooth', tier: 1, kind: 'sloop',
    region: { ko: '런던 서쪽 근해', en: 'Waters west of London' }, spawn: [14100, 1240],
    desc: { ko: '밤마다 템스 어귀를 기웃거리는 슬루프 선장. 작은 배지만 발이 빠르다.',
            en: 'A sloop captain who prowls the Thames mouth by night — small, but quick.' },
    reward: 900, fame: 12,
    hull: 175, crew: 24, gun: 0.78, speed: 1.14, evade: 0.17, acc: 0.54, shots: 4, reload: 1, sailHp: 85, prize: 520, loot: [180, 320], board: 0.80, capClass: 'bark',
    look: { paint: 'black', sail: 'flame', figure: 'none', flag: 'royal' } },
  { id: 'redhook', ko: '붉은 갈고리', en: 'Red Hook', tier: 2, kind: 'brig',
    region: { ko: '플리머스 남서 해역', en: 'South-west of Plymouth' }, spawn: [14560, 2180],
    desc: { ko: '서쪽 바다를 맴도는 프리깃. 사슬탄으로 돛을 찢어 도망칠 길을 끊는다.',
            en: 'A frigate haunting the western sea. She shreds sails with chain shot to cut off escape.' },
    reward: 1800, fame: 25,
    hull: 250, crew: 44, gun: 1.00, speed: 1.02, evade: 0.11, acc: 0.57, shots: 5, reload: 1, sailHp: 130, prize: 980, loot: [280, 500], board: 0.95, capClass: 'frigate',
    look: { paint: 'black', sail: 'dragon', figure: 'none', flag: 'royal' } },
  { id: 'ashfox', ko: '잿빛 여우', en: 'Ash Fox', tier: 3, kind: 'galleon',
    region: { ko: '리스본 서쪽 바다', en: 'West of Lisbon' }, spawn: [14450, 1700],
    desc: { ko: '무거운 갤리온을 몰고 다니며 약탈한 은을 싣고 다닌다. 한 번 붙으면 화력이 무섭다.',
            en: 'She sails a heavy galleon laden with plundered silver. Once engaged, her broadsides bite.' },
    reward: 2800, fame: 40,
    hull: 330, crew: 64, gun: 1.16, speed: 0.88, evade: 0.08, acc: 0.56, shots: 6, reload: 2, sailHp: 160, prize: 1800, loot: [450, 800], board: 1.02, capClass: 'galleon',
    look: { paint: 'ochre', sail: 'compass', figure: 'lion', flag: 'royal' } },
  { id: 'bloodparrot', ko: '피의 앵무', en: 'Blood Parrot', tier: 4, kind: 'boss',
    region: { ko: '남쪽 대해', en: 'The southern deep' }, spawn: [14250, 2550],
    desc: { ko: '두목급 해적. 갑판 백병전을 즐기며 항복한 선원도 가차 없다.',
            en: 'A ringleader who loves deck fighting and spares no crew that strikes its colours.' },
    reward: 4600, fame: 65,
    hull: 400, crew: 84, gun: 1.28, speed: 0.92, evade: 0.10, acc: 0.60, shots: 6, reload: 2, sailHp: 200, prize: 2600, loot: [800, 1300], board: 1.15, capClass: 'galleon',
    look: { paint: 'red', sail: 'dragon', figure: 'sea_god', flag: 'royal' } },
  { id: 'blackanchor', ko: '검은 닻', en: 'Black Anchor', tier: 5, kind: 'boss',
    region: { ko: '대양 한복판', en: 'Mid-ocean' }, spawn: [14250, 1600],
    desc: { ko: '전열함급 기함을 몰고 다니는 대해적. 왕실이 걸어 둔 현상금이 다섯 겹 별이다.',
            en: 'A great pirate in a ship-of-the-line. The Crown has set five stars on his head.' },
    reward: 7200, fame: 100,
    hull: 470, crew: 100, gun: 1.38, speed: 0.95, evade: 0.11, acc: 0.62, shots: 6, reload: 2, sailHp: 230, prize: 3200, loot: [1100, 1800], board: 1.25, capClass: 'ship_of_line',
    look: { paint: 'red', sail: 'dragon', figure: 'sea_serpent', flag: 'royal' } },
];
const WANTED_BY_ID = {};
for (const w of WANTED_POSTERS) WANTED_BY_ID[w.id] = w;
function m5WantedById(id) { return WANTED_BY_ID[id] || null; }
function m5WantedLookup(sub) {
  const s = String(sub || '').trim().toLowerCase().replace(/\s+/g, '');
  if (!s) return null;
  if (/^\d+$/.test(s)) return WANTED_POSTERS[parseInt(s, 10) - 1] || null;
  for (const w of WANTED_POSTERS) {
    if (s === w.id || s === w.ko || s === w.en.toLowerCase().replace(/\s+/g, '') || w.ko.indexOf(s) >= 0 || w.en.toLowerCase().indexOf(s) >= 0) return w;
  }
  return null;
}

/* ---------------- 5. 상태 초기화 ---------------- */
function m5InitState() {
  if (S.notoriety == null) S.notoriety = 0;
  S.notoriety = clamp(Math.round(S.notoriety), 0, 100);
  if (S.fame == null) S.fame = 0;
  if (S.stolen == null) S.stolen = 0;
  if (!S.wanted || typeof S.wanted !== 'object') S.wanted = { accepted: {}, defeated: {} };
  if (!S.wanted.accepted) S.wanted.accepted = {};
  if (!S.wanted.defeated) S.wanted.defeated = {};
  if (S.crew == null) S.crew = m5CrewMax();
  /* 기존 대양 해적 2척을 수배서의 「붉은 갈고리」·「검은 이빨」로 연결 */
  if (typeof SEA !== 'undefined' && SEA.pirates) {
    const a = SEA.pirates[0], b = SEA.pirates[1];
    if (a && a.wantedId == null) { a.wantedId = 'redhook'; a.kind = 'brig'; a.name = '해적 프리깃 「붉은 갈고리」'; }
    if (b && b.wantedId == null) { b.wantedId = 'blacktooth'; b.kind = 'sloop'; b.name = '해적 슬루프 「검은 이빨」'; }
  }
  return S;
}

/* ---------------- 6. 바다 좌표 도우미 ---------------- */
function m5OpenSeaNear(x, y) {
  x = clamp(x, 80, SEA.W - 80); y = clamp(y, 80, SEA.H - 80);
  const ok = (nx, ny) => nx >= 80 && ny >= 80 && nx <= SEA.W - 80 && ny <= SEA.H - 80 &&
    !shipBlockedAt(nx, ny, 72) && !seaSafeZone(nx, ny);
  if (ok(x, y)) return { x: Math.round(x), y: Math.round(y) };
  for (let r = 60; r <= 760; r += 50) {
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU;
      const nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r;
      if (ok(nx, ny)) return { x: Math.round(nx), y: Math.round(ny) };
    }
  }
  return { x: Math.round(x), y: Math.round(y) };
}
function m5NearestHomePort() {
  const ids = ['london', 'plymouth', 'lisbon'];
  let best = null, bd = 1e18;
  for (const p of SEA.ports) {
    if (ids.indexOf(p.id) < 0) continue;
    const d = dist(SEA.ship.x, SEA.ship.y, p.x, p.y);
    if (d < bd) { bd = d; best = p; }
  }
  return best || SEA.ports[0];
}
/* ---------------- 6b. 1.1.22 — 살아 있는 바다: 실제 교역로를 왕복하는 상선 11척 ----------------
   5개 해역(북해·유럽 / 지중해 / 아프리카·인도양 / 동아시아 / 아메리카)마다 2~3척.
   각 상선은 항구↔항구 왕복 항로의 물 위 웨이포인트를 따라 천천히 오가고, 종점 항구에 닿으면 잠시 머문 뒤 돌아온다.
   화물 등급(일반 상선 · 향신료선 · 비단선 · 은괴 보물선)마다 외형·이름·전리품(금화/나포선 값)이 다르다.
   모든 항로 구간은 shipBlockedAt(30)·seaHullBlocked 0으로 검증된 물 위 경로다. */
const M5_CONVOY_TIERS = {
  merchant: { kind: 'convoy_grain',    ko: '일반 상선',    en: 'Merchantman',           col: '#ffe6ab', cls: 'galleon', respawnMs: 45000, look: { paint: 'ochre', sail: 'anchor',  figure: 'none', flag: 'merchant' } },
  spice:    { kind: 'convoy_spice',    ko: '향신료선',     en: 'Spice trader',          col: '#ffc98f', cls: 'galleon', respawnMs: 60000, look: { paint: 'red',   sail: 'compass', figure: 'none', flag: 'royal_merchant' } },
  silk:     { kind: 'convoy_silk',     ko: '비단선',       en: 'Silk trader',           col: '#cfe6ff', cls: 'galleon', respawnMs: 65000, look: { paint: 'blue',  sail: 'wave',    figure: 'none', flag: 'merchant' } },
  treasure: { kind: 'convoy_treasure', ko: '은괴 보물선',  en: 'Silver treasure ship',  col: '#ffe066', cls: 'galleon', respawnMs: 80000, look: { paint: 'white', sail: 'crown',   figure: 'lion', flag: 'royal' } }
};
const M5_CONVOY_PTS = {
  hart: [[20251,5363],[20325,5425],[20350,5450],[20150,5650],[19450,5850],[19025,6150],[17950,7850],[18050,8750],[18124,8826]],
  nwind: [[20823,5098],[20952,3005]],
  pepper: [[18124,8826],[18150,9150],[18200,9225],[18250,9250],[18850,9450],[21750,9050],[22050,9050],[23950,9550],[24810,9405],[24945,9270],[24975,9210],[25020,9105],[25095,9105],[25125,9060],[25155,8505],[25320,8370],[25838,8170]],
  crimson: [[22509,7024],[23750,8350],[24650,9950],[25896,10709]],
  cape: [[23622,27732],[23650,28250],[25950,27650],[28450,22550],[28027,19998]],
  monsoon: [[34689,14885],[35550,17350],[38650,17450],[39350,17150],[40400,18375],[40409,18408]],
  mingsilk: [[43796,12407],[45550,10750],[45874,10283]],
  manila: [[42741,13157],[44076,15157]],
  sugar: [[3485,12738],[1250,13550],[846,13797]],
  isthmus: [[3997,16330],[4801,16149]],
  silver: [[3485,12738],[4350,12250],[4625,12175],[18643,9218]],
};
const M5_CONVOY_ROUTES = [
  { id: 'hart', a: 'london', b: 'lisbon', tier: 'merchant', ko: '황금 사슴', en: 'Golden Hart', at: 0.16, spd: 24, dwell: 4 },
  { id: 'nwind', a: 'amsterdam', b: 'bergen', tier: 'merchant', ko: '북풍의 날개', en: 'Northwind Wing', at: 0.2, spd: 24, dwell: 4 },
  { id: 'pepper', a: 'lisbon', b: 'istanbul', tier: 'spice', ko: '황금 후추', en: 'Golden Pepper', at: 0.25, spd: 28, dwell: 5 },
  { id: 'crimson', a: 'venice', b: 'alexandria', tier: 'silk', ko: '붉은 비단', en: 'Crimson Silk', at: 0.25, spd: 26, dwell: 5 },
  { id: 'cape', a: 'capetown', b: 'mombasa', tier: 'merchant', ko: '희망봉의 바람', en: 'Cape Wind', at: 0.25, spd: 24, dwell: 4 },
  { id: 'monsoon', a: 'goa', b: 'malacca', tier: 'spice', ko: '몬순의 향기', en: 'Monsoon Spice', at: 0.25, spd: 28, dwell: 5 },
  { id: 'mingsilk', a: 'quanzhou', b: 'nagasaki', tier: 'silk', ko: '명의 비단', en: 'Ming Silk', at: 0.25, spd: 26, dwell: 5 },
  { id: 'manila', a: 'macau', b: 'manila', tier: 'treasure', ko: '마닐라 은선', en: 'Manila Silver', at: 0.25, spd: 23, dwell: 6 },
  { id: 'sugar', a: 'havana', b: 'veracruz', tier: 'merchant', ko: '카리브의 설탕', en: 'Caribbean Sugar', at: 0.25, spd: 24, dwell: 4 },
  { id: 'isthmus', a: 'portobelo', b: 'cartagena', tier: 'silk', ko: '카르타헤나 비단', en: 'Cartagena Silk', at: 0.25, spd: 26, dwell: 5 },
  { id: 'silver', a: 'havana', b: 'seville', tier: 'treasure', ko: '은빛 물결', en: 'Silver Wave', at: 0.22, spd: 25, dwell: 6 },
];
function m5IsConvoyKind(kind) { return kind === 'merchant' || kind === 'escort' || (typeof kind === 'string' && kind.indexOf('convoy_') === 0); }
/* 항구 A→B 웨이포인트를 왕복 고리(A→B→A)로: B 정점과 A 정점에서 잠시 입항·상륙한다 */
function m5ConvoyLoop(pts) {
  const fwd = pts.map(p => ({ x: p[0], y: p[1] }));
  if (fwd.length < 2) return fwd;
  const back = [];
  for (let i = fwd.length - 2; i >= 1; i--) back.push({ x: fwd[i].x, y: fwd[i].y });
  return fwd.concat(back);
}
/* 고리 위 호 길이 비율(0~1)의 위치 — 출발 때 상선들이 해역 곳곳에 흩어져 있게 한다 */
function m5ConvoyPlace(loop, frac) {
  const N = loop.length, W = SEA.W || 1; let total = 0; const seg = [];
  for (let i = 0; i < N; i++) {
    const p = loop[i], q = loop[(i + 1) % N]; let dx = q.x - p.x; if (dx > W / 2) dx -= W; else if (dx < -W / 2) dx += W;
    const d = Math.hypot(dx, q.y - p.y); seg.push(d); total += d;
  }
  let t = (((frac % 1) + 1) % 1) * total;
  for (let i = 0; i < N; i++) {
    const p = loop[i], q = loop[(i + 1) % N]; let dx = q.x - p.x; if (dx > W / 2) dx -= W; else if (dx < -W / 2) dx += W;
    if (t <= seg[i] || i === N - 1) {
      const k = seg[i] ? Math.min(1, t / seg[i]) : 0;
      return { x: seaWx(p.x + dx * k), y: p.y + (q.y - p.y) * k, i: i, a: Math.atan2(q.y - p.y, dx) };
    }
    t -= seg[i];
  }
  return { x: loop[0].x, y: loop[0].y, i: 0, a: 0 };
}
function m5InitConvoys() {
  if (SEA.convoys && SEA.convoys.length && SEA.convoys[0].loop) return SEA.convoys;
  const list = [];
  for (const r of M5_CONVOY_ROUTES) {
    const T = M5_CONVOY_TIERS[r.tier] || M5_CONVOY_TIERS.merchant;
    const base = M5_CONVOY_PTS[r.id]; if (!base || base.length < 2) continue;
    const loop = m5ConvoyLoop(base);
    const pl = m5ConvoyPlace(loop, r.at == null ? 0.25 : r.at);
    list.push({
      id: r.id, x: pl.x, y: pl.y, a: pl.a, alive: true, kind: T.kind, convoy: true, cool: 0,
      tier: r.tier, cls: T.cls, look: T.look, labelCol: T.col,
      spd: r.spd || 24, dwell: r.dwell || 4, respawnMs: T.respawnMs || 50000,
      name: T.ko + ' 「' + r.ko + '」', nameEn: T.en + ' “' + r.en + '”',
      loop: loop, i: pl.i, stopB: base.length - 1, wait: 0, deadAt: 0
    });
  }
  SEA.convoys = list;
  return SEA.convoys;
}
/* 상선 한 척의 항로 이동: 왕복 고리를 따라가고, 종점(A·B)에 닿으면 잠시 머문다.
   격침·도주로 사라진 상선은 일정 시간 뒤 출발 항구에서 다시 출항한다(살아 있는 바다). */
function m5ConvoyTickOne(c, dt) {
  const nowMs = performance.now();
  if (!c.alive) {
    if (!c.deadAt) { c.deadAt = nowMs; return; }
    if (nowMs - c.deadAt >= (c.respawnMs || 50000) && c.loop && c.loop.length >= 2) {
      c.alive = true; c.deadAt = 0; c.i = 0; c.wait = 1.5;
      c.x = c.loop[0].x; c.y = c.loop[0].y;
      c.a = Math.atan2(c.loop[1].y - c.loop[0].y, c.loop[1].x - c.loop[0].x);
      c.cool = nowMs + 8000;   /* 재출항 직후엔 잠시 교전 없음 */
    }
    return;
  }
  if (c.wait > 0) { c.wait = Math.max(0, c.wait - dt); return; }
  const N = c.loop.length; if (N < 2) return;
  const tg = c.loop[(c.i + 1) % N], W = SEA.W || 1;
  let dx = tg.x - c.x; if (dx > W / 2) dx -= W; else if (dx < -W / 2) dx += W;
  const dy = tg.y - c.y, d = Math.hypot(dx, dy), step = (c.spd || 24) * dt;
  if (d <= step + 0.5) {
    c.x = seaWx(tg.x); c.y = tg.y; c.i = (c.i + 1) % N;
    if (c.i === 0 || c.i === c.stopB) c.wait = c.dwell || 4;   /* 항구 기항 — 잠시 머문 뒤 되돌아간다 */
  } else {
    c.a = Math.atan2(dy, dx);
    c.x = seaWx(c.x + dx / d * step); c.y = c.y + dy / d * step;
  }
}

/* ---------------- 7. 현상수배 · 악명 · 순찰대 ---------------- */
function m5WantedStatus(w) {
  m5InitState();
  const id = typeof w === 'string' ? w : w.id;
  return S.wanted.defeated[id] ? 'defeated' : (S.wanted.accepted[id] ? 'accepted' : 'open');
}
function m5WantedPosterName(w, lang) {
  const en = (lang || LANG) === 'en';
  return en ? 'Wanted “' + w.en + '”' : '현상수배 「' + w.ko + '」';
}
function m5EnsureWantedShip(w) {
  m5InitState();
  if (!w) return null;
  let p = SEA.pirates.find(x => x.wantedId === w.id && x.alive);
  if (p) return p;
  const sp = m5OpenSeaNear(w.spawn[0], w.spawn[1]);
  p = { x: sp.x, y: sp.y, a: 0, alive: true, wantedId: w.id, kind: w.kind, name: m5WantedPosterName(w, LANG) };
  SEA.pirates.push(p);
  if (SEA.fog) seaReveal(p.x, p.y, 300, false);
  return p;
}
function m5AcceptBounty(id) {
  m5InitState();
  const w = m5WantedById(id); if (!w) return false;
  if (S.wanted.defeated[id]) { toast(T('이미 사로잡은 현상범입니다', 'This outlaw is already taken')); return false; }
  if (S.wanted.accepted[id]) { toast(T('이미 수배를 접수했습니다', 'Bounty already accepted')); return true; }
  S.wanted.accepted[id] = true;
  m5EnsureWantedShip(w);
  if (typeof sfx === 'function') sfx('click', .35);
  toast(T('수배 접수 — ' + m5WantedPosterName(w, 'ko') + ' · 현상금 ' + num(w.reward) + ' G',
    'Bounty accepted — ' + m5WantedPosterName(w, 'en') + ' · ' + num(w.reward) + ' G'), 2400);
  return true;
}
function m5GrantBountyReward(id) {
  m5InitState();
  const w = m5WantedById(id); if (!w) return null;
  if (S.wanted.defeated[id] || !S.wanted.accepted[id]) return null;
  S.wanted.defeated[id] = true;
  S.gold += w.reward; try { if (typeof goldWhy === 'function') goldWhy('현상금', 'bounty'); } catch (e) { }
  S.fame = (S.fame || 0) + w.fame;
  syncHUD();
  return { gold: w.reward, fame: w.fame, ko: w.ko, en: w.en };
}
function m5TrackWanted(id) {
  m5InitState();
  const w = m5WantedById(id); if (!w) return false;
  if (S.wanted.defeated[id]) { toast(T('이미 사로잡은 현상범입니다', 'This outlaw is already taken')); return false; }
  if (!S.wanted.accepted[id]) m5AcceptBounty(id);
  const p = m5EnsureWantedShip(w);
  closeSheet();
  fadeTo(() => {
    SCENES.sea.enter({ keep: true });
    const sp = m5OpenSeaNear(p.x + 420, p.y + 150);
    SEA.ship.x = sp.x; SEA.ship.y = sp.y; SEA.ship.v = 0;
    SEA.ship.a = Math.atan2(p.y - sp.y, p.x - sp.x);
    if (SEA.fog) { seaReveal(SEA.ship.x, SEA.ship.y, 900, true); seaReveal(p.x, p.y, 500, true); }
    seaCam(); syncHUD();
    toast(T('수배 해역 — 「' + w.ko + '」의 기척이 가깝습니다', 'Wanted waters — “' + w.en + '” is close'), 2400);
  });
  return true;
}
function m5OwnBounty() { return Math.round((S.notoriety || 0) * 30); }
function m5PatrolTargetCount() {
  const n = S.notoriety || 0;
  return n >= 80 ? 3 : n >= 50 ? 2 : n >= 25 ? 1 : 0;
}
function m5SyncPatrols() {
  m5InitState();
  if (typeof SEA === 'undefined' || !SEA.pirates) return 0;
  const want = m5PatrolTargetCount();
  /* 죽은 순찰대는 치운다 */
  for (let i = SEA.pirates.length - 1; i >= 0; i--) {
    const p = SEA.pirates[i];
    if (p.kind === 'patrol' && !p.alive) SEA.pirates.splice(i, 1);
  }
  let cur = SEA.pirates.filter(p => p.kind === 'patrol' && p.alive).length;
  while (cur > want) {
    for (let i = SEA.pirates.length - 1; i >= 0; i--) {
      if (SEA.pirates[i].kind === 'patrol') { SEA.pirates.splice(i, 1); cur--; break; }
    }
  }
  let guard = 0;
  while (cur < want && guard++ < 6) {
    const base = (SEA.ship && SEA.ship.x != null) ? SEA.ship : { x: 14200, y: 2400 };
    const ang = (cur * 2.2 + 0.7) % TAU;
    const sp = m5OpenSeaNear(base.x + Math.cos(ang) * (1050 + cur * 120), base.y + Math.sin(ang) * (1050 + cur * 120));
    SEA.pirates.push({ x: sp.x, y: sp.y, a: 0, alive: true, kind: 'patrol', patrol: true,
      name: '왕실 순찰대', cool: (typeof performance !== 'undefined' ? performance.now() : 0) + 1800 });
    cur++;
  }
  return cur;
}
function m5NotorietyAdd(n, why) {
  m5InitState();
  const before = S.notoriety;
  S.notoriety = clamp(Math.round(S.notoriety + (n || 0)), 0, 100);
  m5SyncPatrols();
  return S.notoriety - before;
}

/* ---------------- 8. 바다 진입·틱 훅 (30_sea.js 가 호출) ---------------- */
function m5OnSeaEnter() {
  m5InitState();
  m5InitConvoys();
  for (const w of WANTED_POSTERS) {
    if (S.wanted.accepted[w.id] && !S.wanted.defeated[w.id]) m5EnsureWantedShip(w);
  }
  m5SyncPatrols();
}
function m5OnSeaTick(dt) {
  if (!SEA.convoys) return false;
  const sh = SEA.ship, nowMs = performance.now();
  /* 1.1.22 — 해전 직후 재조우 쿨타임에는 상선도 강제 교전하지 않는다 */
  const safeHere = nowMs < (SEA.immune || 0) || nowMs < (SEA.pirateCalmUntil || 0) || !!seaSafeZone(sh.x, sh.y);
  for (const c of SEA.convoys) {
    m5ConvoyTickOne(c, dt);
    if (!c.alive) continue;
    if (nowMs < (c.cool || 0) || safeHere) continue;
    const d = dist(sh.x, sh.y, c.x, c.y);
    if (d < 130) { SEA.why = 'convoy-battle'; if (typeof seaBattleKeepAuto === 'function') seaBattleKeepAuto(); SEA.auto = false; NAV.path = null; startBattle(c); return true; }
  }
  return false;
}
/* 해전 승패 → 악명·장물 (2026-12-23 — 선택지(격침·약탈·매각·나포)별 악명 차이를 미리 계산하는 순수 함수 분리) */
function m5NotorietyPreview(def, mode) {
  if (!def) return 0;
  let n = 0;
  if (m5IsConvoyKind(def.kind)) {
    n = 10;
    if (mode === 'sell') n = 12;
    else if (mode === 'keep') n = 14;
  } else if (def.kind === 'patrol') {
    n = 8 + (mode === 'keep' ? 2 : 0);
  } else if (def.bountyId) {
    n = -3 + (mode === 'keep' ? -1 : 0);
  } else if (def.kind === 'sloop' || def.kind === 'brig' || def.kind === 'galleon' || def.kind === 'boss') {
    n = -1 + (mode === 'keep' ? -1 : 0);
  }
  return n;
}
function m5CombatNotoriety(def, mode) {
  m5InitState();
  if (!def) return 0;
  const n = m5NotorietyPreview(def, mode);
  let stolen = 0;
  if (m5IsConvoyKind(def.kind)) stolen = Math.round((def.loot[0] + def.loot[1]) * 0.35);
  if (stolen > 0) S.stolen = (S.stolen || 0) + stolen;
  if (n) m5NotorietyAdd(n, 'combat');
  return n;
}

/* ---------------- 9. 현상수배 수배서 화면 ---------------- */
function m5Kv(k, v, col) {
  return '<div class="trkv"><span>' + k + '</span><b' + (col ? ' style="color:' + col + '"' : '') + '>' + v + '</b></div>';
}
function m5PosterSub(w) {
  const cls = BAT_ENEMY_TYPES[w.kind] || BAT_ENEMY_TYPES.sloop;
  return T('등급 ', 'Tier ') + w.tier + ' · ' +
    (LANG === 'en' ? cls.en : cls.ko) + ' · ' + (LANG === 'en' ? w.region.en : w.region.ko);
}
function m5PosterBtns(w, st) {
  if (st === 'defeated') {
    return '<button class="prb dis" disabled data-wact="none">' + T('해결됨 ✓', 'Taken ✓') + '</button>';
  }
  if (st === 'accepted') {
    return '<button class="prb primary" data-wact="track:' + w.id + '">' + T('수배 해역으로 추적', 'Track to wanted waters') + '</button>' +
      '<button class="prb" data-wact="done:' + w.id + '" disabled>' + T('수배 중', 'Accepted') + '</button>';
  }
  return '<button class="prb primary" data-wact="accept:' + w.id + '">' + T('수배 접수', 'Accept bounty') + '</button>' +
    '<button class="prb" data-wact="track:' + w.id + '">' + T('바로 추적', 'Track now') + '</button>';
}
function openBountyBoard() {
  m5InitState();
  const resolved = WANTED_POSTERS.filter(w => S.wanted.defeated[w.id]).length;
  const head = '<div class="trcard">' +
    m5Kv(T('명성', 'Fame'), num(S.fame || 0), '#8ee39a') +
    m5Kv(T('악명 (Notoriety)', 'Notoriety'), Math.round(S.notoriety || 0) + ' / 100', (S.notoriety >= 50 ? '#ff9d7a' : '#ffe6ab')) +
    m5Kv(T('내 현상금', 'Your bounty'), num(m5OwnBounty()) + ' G', '#ffd980') +
    m5Kv(T('수배 해결', 'Outlaws taken'), resolved + ' / ' + WANTED_POSTERS.length, '#ffe6ab') +
    '</div>' +
    '<p style="font-size:calc(var(--u)*14.5);color:#b9a97f;line-height:1.45">' +
    T('왕실 해군 본부·여관·길드에 붙은 수배서입니다. 수배를 접수하면 해당 해역에 현상범이 나타나며, 격파하거나 나포하면 현상금과 명성이 지급됩니다.',
      'Posters from the Royal Navy Board, inns and guilds. Accept one and the outlaw sails her waters; sink or capture her for gold and fame.') +
    '</p><div class="sep"></div>';
  let cards = '';
  for (const w of WANTED_POSTERS) {
    const st = m5WantedStatus(w);
    cards += '<div class="pcard' + (st === 'defeated' ? ' defeated' : '') + '" data-wanted="' + w.id + '">' +
      '<div class="prow"><span class="pname">' + T(m5WantedPosterName(w, 'ko'), m5WantedPosterName(w, 'en')) + '</span>' +
      '<span class="pstar">' + '★'.repeat(w.tier) + '</span></div>' +
      '<div class="psub">' + m5PosterSub(w) + '</div>' +
      '<div class="pdesc">' + T(w.desc.ko, w.desc.en) + '</div>' +
      '<div class="pmeta"><span>' + T('현상금', 'Bounty') + ' <b>' + num(w.reward) + ' G</b></span>' +
      '<span>' + T('명성', 'Fame') + ' <b>+' + w.fame + '</b></span>' +
      '<span>' + T('선체', 'Hull') + ' <b>' + w.hull + '</b></span></div>' +
      '<div class="pbtns">' + m5PosterBtns(w, st) + '</div></div>';
  }
  openSheet(T('현상수배 수배서 · WANTED', 'Wanted posters · WANTED'), head + cards,
    [[T('닫기', 'Close'), closeSheet, 'ghost']]);
  document.querySelectorAll('#modalBody [data-wact]').forEach(b => {
    b.onclick = () => {
      const act = b.getAttribute('data-wact') || '';
      const [k, id] = act.split(':');
      if (k === 'accept') { m5AcceptBounty(id); openBountyBoard(); }
      else if (k === 'track') { m5TrackWanted(id); }
    };
  });
}

/* ---------------- 10. 해적 은신처 ---------------- */
const M5_CONTRABAND = ['tobacco', 'amber', 'saffron', 'silver_ingot'];
function m5ContraBuyPrice(g) { return Math.round(g.base * 0.55); }
function m5ContraSellPrice(g) { return Math.round(g.base * 0.95); }
function m5CoveRow(action, title, sub, btns) {
  return '<div class="trrow"><div class="trmain"><div class="trname">' + title + '</div>' +
    '<div class="trsub wrap">' + sub + '</div></div><div class="trbtns">' + btns + '</div></div>';
}
function openCoveSheet() {
  m5InitState();
  if (typeof trInit === 'function') trInit();
  if (!S.cargo) S.cargo = {};
  const crewNow = (S.crew == null ? m5CrewMax() : Math.min(S.crew, m5CrewMax()));
  const missing = Math.max(0, m5CrewMax() - crewNow);
  const recruitCost = Math.max(40, missing * 6);
  const bribePts = Math.min(25, Math.floor(S.notoriety || 0));
  const bribeCost = Math.max(1, bribePts) * 50;
  const bribeShow = bribePts > 0 ? bribePts : 25;
  const amnestyCost = 2000 + Math.round((S.notoriety || 0) * 60);
  const head = '<div class="trcard">' +
    m5Kv(T('금화', 'Gold'), num(S.gold) + ' G', '#ffd980') +
    m5Kv(T('악명 (Notoriety)', 'Notoriety'), Math.round(S.notoriety || 0) + ' / 100', (S.notoriety >= 50 ? '#ff9d7a' : '#ffe6ab')) +
    m5Kv(T('내 현상금', 'Your bounty'), num(m5OwnBounty()) + ' G', '#ffd980') +
    m5Kv(T('명성', 'Fame'), num(S.fame || 0), '#8ee39a') +
    m5Kv(T('장물', 'Stolen goods'), num(S.stolen || 0) + ' G', '#ffe6ab') +
    m5Kv(T('선원', 'Crew'), crewNow + ' / ' + m5CrewMax(), '#ffe6ab') +
    '</div>' +
    '<div class="trrumor">' + T('붉은 갈고리의 밀수꾼들이 조용히 물건을 넘겨받습니다. 입을 닫는 값은 악명으로 치릅니다.',
      'Red Hook’s smugglers take the cargo without questions. They charge in notoriety.') + '</div>';

  let h = head;
  h += '<div class="trsec">' + T('장물 처분', 'Fence stolen goods') + '</div>';
  h += m5CoveRow('fence', T('장물 처분', 'Fence the goods'),
    T('장물 ' + num(S.stolen || 0) + ' G를 현금으로 바꿉니다 · 악명 +2',
      'Turn ' + num(S.stolen || 0) + ' G of stolen goods into coin · notoriety +2'),
    '<button class="trb' + ((S.stolen || 0) <= 0 ? ' dis' : '') + '" data-coveact="fence">' + T('처분', 'Fence') + '</button>');

  h += '<div class="trsec">' + T('밀수품 매매', 'Contraband') + '</div>';
  for (const gid of M5_CONTRABAND) {
    const g = TR_GOOD_BY_ID[gid]; if (!g) continue;
    const qty = (S.cargo[gid] && S.cargo[gid].qty) || 0;
    const bp = m5ContraBuyPrice(g) * 5, sp = m5ContraSellPrice(g);
    h += m5CoveRow('contra', trGoodName(g),
      T('밀수 매입 ' + num(bp) + ' G (5개) · 매도 ' + num(sp) + ' G/개 · 보유 ' + qty + '개',
        'Buy ' + num(bp) + ' G (5) · sell ' + num(sp) + ' G/ea · held ' + qty),
      '<button class="trb' + (S.gold < bp ? ' dis' : '') + '" data-coveact="buy:' + gid + '">' + T('매입', 'Buy') + '</button>' +
      '<button class="trb' + (qty <= 0 ? ' dis' : '') + '" data-coveact="sell:' + gid + '">' + T('매도', 'Sell') + '</button>');
  }

  h += '<div class="trsec">' + T('수배 세탁', 'Launder the bounty') + '</div>';
  h += m5CoveRow('bribe', T('뇌물 — 악명 -' + bribeShow, 'Bribe — notoriety -' + bribeShow),
    T('순찰대의 기록을 지웁니다 · ' + num(bribeCost) + ' G', 'Erase the patrol ledger · ' + num(bribeCost) + ' G'),
    '<button class="trb' + (bribePts <= 0 || S.gold < bribeCost ? ' dis' : '') + '" data-coveact="bribe">' + T('뇌물', 'Bribe') + '</button>');
  h += m5CoveRow('amnesty', T('면죄 — 악명 0', 'Amnesty — notoriety 0'),
    T('모든 수배를 거둡니다 · ' + num(amnestyCost) + ' G', 'Clear every warrant · ' + num(amnestyCost) + ' G'),
    '<button class="trb' + ((S.notoriety || 0) <= 0 || S.gold < amnestyCost ? ' dis' : '') + '" data-coveact="amnesty">' + T('면죄', 'Amnesty') + '</button>');

  h += '<div class="trsec">' + T('선원 · 보급', 'Crew & supplies') + '</div>';
  h += m5CoveRow('recruit', T('선원 영입', 'Recruit crew'),
    T('빠진 선원 ' + missing + '명을 채웁니다 · ' + num(recruitCost) + ' G', 'Fill ' + missing + ' berths · ' + num(recruitCost) + ' G'),
    '<button class="trb' + (missing <= 0 || S.gold < recruitCost ? ' dis' : '') + '" data-coveact="recruit">' + T('영입', 'Recruit') + '</button>');
  h += m5CoveRow('supply', T('식량 · 물', 'Food & water'),
    T('식량 +20 (80 G) · 물 +20 (60 G)', 'Food +20 (80 G) · water +20 (60 G)'),
    '<button class="trb" data-coveact="supply:food">' + T('식량', 'Food') + '</button>' +
    '<button class="trb" data-coveact="supply:water">' + T('물', 'Water') + '</button>');

  openSheet(T('해적 은신처 · 붉은 갈고리', 'Pirate cove · Red Hook'), h,
    [[T('현상수배 수배서', 'Wanted posters'), () => { openBountyBoard(); }, 'ghost'],
     [T('출항', 'Set sail'), closeSheet, 'primary']]);
  document.querySelectorAll('#modalBody [data-coveact]').forEach(b => {
    b.onclick = () => {
      const act = b.getAttribute('data-coveact') || '';
      if (act === 'fence') coveFence();
      else if (act === 'bribe') coveBribe();
      else if (act === 'amnesty') coveAmnesty();
      else if (act === 'recruit') coveRecruit();
      else if (act.indexOf('buy:') === 0) coveBuyContra(act.slice(4));
      else if (act.indexOf('sell:') === 0) coveSellContra(act.slice(5));
      else if (act.indexOf('supply:') === 0) coveSupply(act.slice(7));
    };
  });
}
function coveFence() {
  if ((S.stolen || 0) <= 0) { toast(T('처분할 장물이 없습니다', 'No stolen goods to fence')); return; }
  const v = S.stolen; S.gold += v; S.stolen = 0; try { if (typeof goldWhy === 'function') goldWhy('장물 처분', 'fence'); } catch (e) { }
  m5NotorietyAdd(2, 'fence');
  syncHUD();
  if (typeof sfx === 'function') sfx('coin', .4);
  toast(T('장물을 처분했습니다 — +' + num(v) + ' G · 악명 +2', 'Fenced the goods — +' + num(v) + ' G · notoriety +2'), 2200);
  openCoveSheet();
}
function coveBuyContra(gid) {
  const g = TR_GOOD_BY_ID[gid]; if (!g) return false;
  const qty = 5, price = m5ContraBuyPrice(g) * qty;
  if (S.gold < price) { toast(T('금화가 부족합니다', 'Not enough gold')); return false; }
  if (trCargoUsed() + g.vol * qty > trCargoMax()) { toast(T('화물칸이 부족합니다', 'No room in the hold')); return false; }
  S.gold -= price;
  trInit(); S.cargo[gid] = { qty: ((S.cargo[gid] && S.cargo[gid].qty) || 0) + qty, avg: m5ContraBuyPrice(g) };
  m5NotorietyAdd(1, 'smuggle');
  syncHUD();
  if (typeof sfx === 'function') sfx('coin', .35);
  toast(T(trGoodName(g) + ' ' + qty + '개 밀수 매입 — ' + num(price) + ' G · 악명 +1',
    'Smuggled ' + qty + ' ' + trGoodName(g) + ' — ' + num(price) + ' G · notoriety +1'), 2000);
  openCoveSheet();
  return true;
}
function coveSellContra(gid) {
  const g = TR_GOOD_BY_ID[gid]; if (!g) return false;
  const c = S.cargo && S.cargo[gid];
  if (!c || c.qty <= 0) { toast(T('팔 물건이 없습니다', 'Nothing to sell')); return false; }
  const rev = c.qty * m5ContraSellPrice(g);
  S.gold += rev; try { if (typeof goldWhy === 'function') goldWhy('밀수품 판매', 'contraband sale'); } catch (e) { }
  delete S.cargo[gid];
  syncHUD();
  if (typeof sfx === 'function') sfx('coin', .35);
  toast(T(trGoodName(g) + ' ' + c.qty + '개 매도 — +' + num(rev) + ' G', 'Sold ' + c.qty + ' ' + trGoodName(g) + ' — +' + num(rev) + ' G'), 2000);
  openCoveSheet();
  return true;
}
function coveBribe() {
  const pts = Math.min(25, Math.floor(S.notoriety || 0));
  if (pts <= 0) { toast(T('세탁할 수배가 없습니다', 'No warrant to launder')); return false; }
  const cost = pts * 50;
  if (S.gold < cost) { toast(T('금화가 부족합니다 — ' + num(cost) + ' G 필요', 'Not enough gold — ' + num(cost) + ' G needed')); return false; }
  S.gold -= cost; S.notoriety = Math.max(0, S.notoriety - pts);
  m5SyncPatrols(); syncHUD();
  toast(T('뇌물 — 악명 -' + pts + ' · ' + num(cost) + ' G', 'Bribe — notoriety -' + pts + ' · ' + num(cost) + ' G'), 2200);
  openCoveSheet();
  return true;
}
function coveAmnesty() {
  if ((S.notoriety || 0) <= 0) { toast(T('세탁할 수배가 없습니다', 'No warrant to launder')); return false; }
  const cost = 2000 + Math.round(S.notoriety * 60);
  if (S.gold < cost) { toast(T('금화가 부족합니다 — ' + num(cost) + ' G 필요', 'Not enough gold — ' + num(cost) + ' G needed')); return false; }
  S.gold -= cost; S.notoriety = 0;
  S.fame = Math.max(0, (S.fame || 0) - 5);
  m5SyncPatrols(); syncHUD();
  toast(T('면죄 — 모든 수배가 사라졌습니다 · ' + num(cost) + ' G', 'Amnesty — every warrant is gone · ' + num(cost) + ' G'), 2400);
  openCoveSheet();
  return true;
}
function coveRecruit() {
  const missing = Math.max(0, m5CrewMax() - (S.crew == null ? m5CrewMax() : Math.min(S.crew, m5CrewMax())));
  if (missing <= 0) { toast(T('선원이 이미 가득합니다', 'Crew is already full')); return false; }
  const cost = Math.max(40, missing * 6);
  if (S.gold < cost) { toast(T('금화가 부족합니다 — ' + num(cost) + ' G 필요', 'Not enough gold — ' + num(cost) + ' G needed')); return false; }
  S.gold -= cost; S.crew = m5CrewMax(); syncHUD();
  toast(T('선원 ' + missing + '명 영입 — ' + num(cost) + ' G', 'Recruited ' + missing + ' — ' + num(cost) + ' G'), 2000);
  openCoveSheet();
  return true;
}
function coveSupply(kind) {
  const isFood = kind === 'food', cost = isFood ? 80 : 60;
  const cur = isFood ? S.food : S.water;
  const lim = isFood ? foodMax() : waterMax();
  if (cur >= lim) { toast(T('이미 가득합니다', 'Already full')); return false; }
  if (S.gold < cost) { toast(T('금화가 부족합니다', 'Not enough gold')); return false; }
  S.gold -= cost;
  if (isFood) S.food = Math.min(lim, S.food + 20); else S.water = Math.min(lim, S.water + 20);
  syncHUD();
  toast((isFood ? T('식량', 'Food') : T('물', 'Water')) + ' +20 · ' + cost + ' G', 1800);
  openCoveSheet();
  return true;
}

/* ---------------- 11. 치트 보조 ---------------- */
function m5CheatBattleOpt(kind) {
  const map = { sloop: 'sloop', brig: 'brig', galleon: 'galleon', boss: 'boss', merchant: 'merchant', patrol: 'patrol' };
  return { testKind: map[kind] || 'sloop' };
}

/* 초기화 */
m5InitState();
