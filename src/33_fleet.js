/* =========================================================================
   33 — 함대 (1단계 최대 3척: 기함 1 + 호위·나포선 2)
   · 바다: 기함 뒤 항적을 따라 호위선이 간격을 두고 함께 항해
   · 교역: 함대 전체 화물칸 합산 · 항차 식량·물 소모는 척수에 비례
   · 해전: 호위선이 기함 뒤·옆에 배치되고 포격 턴마다 지원 사격
   · M8 에서 5척까지 늘릴 수 있게 fleetMax() 한 곳에서 관리한다
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

const FLEET_MAX_PT1 = 3;          /* 1단계: 기함 + 호위 2척 */
const FLEET_MAX_M8 = 5;           /* M8 확장 여지 */
const FLEET_SUPPLY_PER_SHIP = 0.32;   /* 척당 식량·물 소모 +32% */
const FLEET_FIRE_PER_SHIP = 0.30;     /* 척당 지원 사격 화력 +30% */

function fleetMax() {
  const base = (typeof S !== 'undefined' && S && S.fleetM8) ? FLEET_MAX_M8 : FLEET_MAX_PT1;
  let extra = 0;
  if (typeof m6FleetBonus === 'function') { try { extra = m6FleetBonus(); } catch (e) { } }
  return base + extra;
}
function fleetInit() {
  if (!S.fleetShips || !Array.isArray(S.fleetShips)) S.fleetShips = [];
  try {
    const d = JSON.parse(localStorage.getItem('cac.fleet') || 'null');
    if (!S._fleetLoaded) { S._fleetLoaded = 1; if (Array.isArray(d)) S.fleetShips = d; }
  } catch (e) { }
  S.fleetShips = S.fleetShips.filter(s => s && SHIP_BY_KEY[s.cls]).slice(0, fleetMax() - 1);
  for (const s of S.fleetShips) { if (s.kind !== 'prize') s.kind = 'escort'; }
  return S.fleetShips;
}
function fleetSave() {
  try { localStorage.setItem('cac.fleet', JSON.stringify(S.fleetShips || [])); } catch (e) { }
}
function fleetCompanions() { fleetInit(); return S.fleetShips.slice(0, Math.max(0, fleetMax() - 1)); }
function fleetSize() { return 1 + fleetCompanions().length; }
function fleetFree() { return Math.max(0, fleetMax() - fleetSize()); }
/* 함대 전체 화물칸 — 기함 화물칸 + 호위선 화물칸 */
function fleetCargoBonus() {
  let n = 0;
  for (const s of fleetCompanions()) n += shipCargoMaxFor(s.cls);
  return n;
}
function fleetSupplyMult() { return 1 + FLEET_SUPPLY_PER_SHIP * fleetCompanions().length; }
function fleetFireBonus() { return FLEET_FIRE_PER_SHIP * fleetCompanions().length; }
function fleetSpeedMult() {
  /* 호위선이 늘면 대열을 맞추느라 조금 느려진다 */
  return 1 - 0.04 * fleetCompanions().length;
}
function fleetNameOf(s) {
  if (!s) return '';
  const n = (typeof LANG !== 'undefined' && LANG === 'en') ? (SHIP_BY_KEY[s.cls] || {}).en : (SHIP_BY_KEY[s.cls] || {}).ko;
  const role = s.kind === 'prize' ? T('나포선', 'Prize') : T('호위선', 'Escort');
  return (s.name || n) + ' · ' + role;
}
function fleetAdd(cls, kind) {
  fleetInit();
  if (!SHIP_BY_KEY[cls]) return { ok: false, why: 'class' };
  if (fleetFree() <= 0) return { ok: false, why: 'full' };
  S.fleetShips.push({ cls: cls, kind: kind === 'prize' ? 'prize' : 'escort' });
  fleetSave(); syncHUD();
  return { ok: true };
}
function fleetRemove(i) {
  fleetInit();
  if (i < 0 || i >= S.fleetShips.length) return false;
  S.fleetShips.splice(i, 1);
  fleetSave(); syncHUD();
  return true;
}
function fleetHas(cls) { return fleetCompanions().some(s => s.cls === cls); }

/* ---------------- 함대 편성 시트 ---------------- */
function openFleetSheet() {
  fleetInit();
  const flag = shipClassNow();
  const comp = fleetCompanions();
  const owned = Object.keys(S.shipOwned || {}).filter(k => SHIP_BY_KEY[k] && k !== flag);
  const cargo = trCargoMax();
  let h = '<div class="trcard">' +
    '<div class="trkv"><span>' + T('함대', 'Fleet') + '</span><b>' + fleetSize() + ' / ' + fleetMax() + T('척', '') + '</b></div>' +
    '<div class="trkv"><span>' + T('총 화물칸', 'Total hold') + '</span><b>' + cargo + T('칸', ' load') + '</b></div>' +
    '<div class="trkv"><span>' + T('항해 식량·물', 'Voyage stores') + '</span><b>+' + Math.round((fleetSupplyMult() - 1) * 100) + '%</b></div>' +
    '<div class="trkv"><span>' + T('지원 사격', 'Support fire') + '</span><b>+' + Math.round(fleetFireBonus() * 100) + '%</b></div>' +
    '</div>' +
    '<div class="trnote">' + ((typeof S !== 'undefined' && S.fleetM8)
      ? T('M8 칙령 — 기함 1척에 호위·나포선 최대 4척(함대 5척)까지 편성합니다. 호위선이 늘면 화물칸이 합산되고 항해 중 식량·물이 더 들며, 해전에서 지원 사격을 합니다.',
        'M8 decree — one flagship plus up to four escorts or prizes (five ships). Escorts add hold space, eat more stores on passage, and fire in support during battle.')
      : T('1단계에서는 기함 1척에 호위·나포선 2척까지 편성합니다. 호위선이 늘면 화물칸이 합산되고 항해 중 식량·물이 더 들며, 해전에서 지원 사격을 합니다.',
        'In phase 1 a fleet is one flagship plus two escorts or prizes. Escorts add hold space, eat more stores on passage, and fire in support during battle.')) + '</div>';
  h += '<div class="trsec">' + T('기함', 'Flagship') + '</div>';
  h += '<div class="trrow2"><div class="tn"><div class="trname">' + shipClassName(flag) + trTagHTML(T('기함', 'Flag'), '#ffd980') + '</div></div>' +
    '<div class="tp"><b>' + shipCargoMaxFor(flag) + T('칸', '') + '</b><span>' + T('화물칸', 'hold') + '</span></div>' +
    '<div class="ts">' + T('선체 ', 'hull ') + shipHullMaxFor(flag) + ' · ' + T('속도 ', 'speed ') + (SHIP_BY_KEY[flag] || {}).speed + '</div></div>';
  h += '<div class="trsec">' + T('호위 · 나포선 (' + comp.length + '/' + (fleetMax() - 1) + ')', 'Escorts & prizes (' + comp.length + '/' + (fleetMax() - 1) + ')') + '</div>';
  if (!comp.length) h += '<div class="trnote">' + T('함대에 붙일 배가 없습니다. 아래 보유 함선에서 편성하세요.', 'No escorts yet. Pick one of your ships below.') + '</div>';
  comp.forEach((s, i) => {
    h += '<div class="trrow2" data-fleet="' + i + '">' +
      '<div class="tn"><div class="trname">' + shipClassName(s.cls) + trTagHTML(s.kind === 'prize' ? T('나포선', 'Prize') : T('호위선', 'Escort'), '#8ee39a') + '</div></div>' +
      '<div class="tp"><b>' + shipCargoMaxFor(s.cls) + T('칸', '') + '</b><span>' + T('화물칸', 'hold') + '</span></div>' +
      '<div class="ts">' + T('선체 ', 'hull ') + shipHullMaxFor(s.cls) + ' · ' + T('속도 ', 'speed ') + ((SHIP_BY_KEY[s.cls] || {}).speed || 1) + '</div>' +
      '<div class="tc"><button class="trb" data-fleeto="' + i + '">' + T('대열에서 빼기', 'Detach') + '</button></div>' +
      '</div>';
  });
  h += '<div class="trsec">' + T('보유 함선', 'Ships you own') + '</div>';
  if (!owned.length) {
    h += '<div class="trnote">' + T('편성할 수 있는 다른 배가 없습니다. 조선소에서 배를 사거나 나포하세요.', 'No other ships to add. Buy one at the shipyard or take a prize.') + '</div>';
  } else {
    for (const k of owned) {
      const has = fleetHas(k);
      h += '<div class="trrow2">' +
        '<div class="tn"><div class="trname">' + shipClassName(k) + (has ? trTagHTML(T('함대', 'In fleet'), '#8ee39a') : '') + '</div></div>' +
        '<div class="tp"><b>' + shipCargoMaxFor(k) + T('칸', '') + '</b><span>' + T('화물칸', 'hold') + '</span></div>' +
        '<div class="ts">' + T('선체 ', 'hull ') + shipHullMaxFor(k) + ' · ' + T('속도 ', 'speed ') + ((SHIP_BY_KEY[k] || {}).speed || 1) + '</div>' +
        '<div class="tc">' + (has
          ? '<button class="trb dis" disabled>' + T('편성됨', 'In fleet') + '</button>'
          : '<button class="trb' + (fleetFree() <= 0 ? ' dis' : '') + '" ' + (fleetFree() <= 0 ? 'disabled' : '') + ' data-fleeta="' + k + '">' + T('함대에 편성', 'Add to fleet') + '</button>') +
        '</div></div>';
    }
  }
  openSheet(T('함대 편성', 'Fleet formation'), h, [[T('닫기', 'Close'), closeSheet, 'ghost']]);
  document.querySelectorAll('#modalBody [data-fleeta]').forEach(b => {
    b.onclick = () => {
      const r = fleetAdd(b.getAttribute('data-fleeta'), 'escort');
      if (!r.ok) toast(r.why === 'full' ? T('함대가 가득 찼습니다 (' + fleetMax() + '척)', 'Fleet is full (' + fleetMax() + ')') : T('편성할 수 없습니다', 'Cannot add'));
      else toast(T(shipClassName(b.getAttribute('data-fleeta')) + ' 호위선 편성 — 화물칸 +' + shipCargoMaxFor(b.getAttribute('data-fleeta')), 'Escort joined — hold +' + shipCargoMaxFor(b.getAttribute('data-fleeta'))), 2200);
      openFleetSheet();
    };
  });
  document.querySelectorAll('#modalBody [data-fleeto]').forEach(b => {
    b.onclick = () => {
      fleetRemove(parseInt(b.getAttribute('data-fleeto'), 10));
      toast(T('대열에서 뺐습니다', 'Detached'), 1600);
      openFleetSheet();
    };
  });
}

/* ---------------- 대양 — 기함 뒤 항적을 따라 항해 ---------------- */
function fleetTrailPoint(sh, back) {
  const tr = (typeof SEA !== 'undefined' && SEA.trail) ? SEA.trail : [];
  let acc = 0, px = sh.x, py = sh.y, pa = sh.a;
  for (let i = tr.length - 1; i >= 0; i--) {
    const q = tr[i];
    const d = Math.hypot(px - q.x, py - q.y);
    if (acc + d >= back) {
      const k = d > 0.001 ? (back - acc) / d : 0;
      return { x: px + (q.x - px) * k, y: py + (q.y - py) * k, a: pa };
    }
    acc += d; px = q.x; py = q.y; pa = q.a;
  }
  return { x: sh.x - Math.cos(sh.a) * back, y: sh.y - Math.sin(sh.a) * back, a: sh.a };
}
function fleetDrawSea(cam, sh, t) {
  const comp = fleetCompanions();
  if (!comp.length) return;
  const moving = (sh.v || 0) > 12;
  /* M8 — 종대(일렬) → 쐐기(역 V) 대형. 5척이 모두 HUD 에 가리지 않는다.
     호위 1·2 = 뒤 140 · 좌우 ±70 / 호위 3·4 = 뒤 270 · 좌우 ±135 */
  comp.forEach((s, i) => {
    const row = Math.floor(i / 2), col = (i % 2 ? 1 : -1);
    const back = 140 + row * 130;
    const side = col * (70 + row * 65);
    const p = moving ? fleetTrailPoint(sh, back) : {
      x: sh.x - Math.cos(sh.a) * back, y: sh.y - Math.sin(sh.a) * back, a: sh.a
    };
    const px = p.x + Math.cos(p.a + Math.PI / 2) * side - cam.x;
    const py = p.y + Math.sin(p.a + Math.PI / 2) * side - cam.y;
    if (px < -120 || px > CW + 120 || py < -120 || py > CH + 120) return;
    const len = SEA_SHIP_LEN * 0.84;
    const sz = shipClassSize(s.cls, len);
    ctx.save();
    ctx.globalAlpha = .26; ctx.fillStyle = '#04101c';
    ctx.beginPath(); ctx.ellipse(px, py + sz.h * .30, sz.w * .55 + 6, 11, 0, 0, TAU); ctx.fill();
    ctx.restore();
    drawClassShip(s.cls, px, py, p.a, { len: len });
  });
}

/* ---------------- 해전 — 호위선 배치 · 지원 사격 ---------------- */
function fleetBattleEscorts(P) {
  return fleetCompanions().map((s, i) => ({
    cls: s.cls,
    dx: -160 - i * 22,
    dy: (i % 2 ? 1 : -1) * (96 + i * 10),
    look: { paint: 'orig', sail: 'none', figure: 'none', flag: 'hawk' }
  }));
}
/* 지원 사격 계산 — 포격 턴마다 호위선이 2문씩 쏜다 */
function batEscortSupport() {
  const esc = (typeof BAT !== 'undefined' && BAT.escorts) ? BAT.escorts : [];
  if (!esc.length || !BAT.E) return null;
  const E = BAT.E, P = BAT.P;
  const ev = batEnemyEvade();
  const ch = clamp(0.66 - ev * 0.5, 0.22, 0.9);
  let hits = 0, dmg = 0, shots = 0;
  for (const s of esc) {
    for (let i = 0; i < 2; i++) {
      shots++;
      if (batRand() < ch) { hits++; dmg += P.gun * 7.2 * batRand(0.85, 1.12); }
    }
  }
  dmg = Math.round(dmg);
  if (hits) {
    E.hull = Math.max(0, E.hull - dmg);
    E.crew = Math.max(0, E.crew - Math.max(0, Math.round(hits * 0.8)));
  }
  return { ships: esc.length, shots: shots, hits: hits, dmg: dmg };
}
