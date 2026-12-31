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

/* 2026-12-19 — 호위·나포선 역할 3종(1탭 전환)
   · 전투함 — 지원 사격 +75%/척(대폭 강화) · 화물칸 ×0.85(소폭 감소) · 보급 +32%
   · 수송선 — 화물칸 ×1.30(+30%) · 항해 보급 +8%/척(절감) · 지원 사격 +10.5%
   · 균형   — 기본값 · 화물 ×1.0 · 보급 +32% · 지원 사격 +30% */
const FLEET_ROLE_ORDER = ['combat', 'transport', 'balance'];
const FLEET_ROLE = {
  combat:    { ko: '전투함', en: 'Warship',   icon: '⚔️', cargoMul: 0.85, supply: FLEET_SUPPLY_PER_SHIP, fire: FLEET_FIRE_PER_SHIP * 2.5 },
  transport: { ko: '수송선', en: 'Freighter', icon: '📦', cargoMul: 1.30, supply: 0.08, fire: FLEET_FIRE_PER_SHIP * 0.35 },
  balance:   { ko: '균형',   en: 'Balanced',  icon: '⚖️', cargoMul: 1.00, supply: FLEET_SUPPLY_PER_SHIP, fire: FLEET_FIRE_PER_SHIP },
};
const FLEET_SELL_RATE = 0.55;          /* 함선 매도가 = 선박 기준가의 55% */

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
  for (const s of S.fleetShips) {
    if (s.kind !== 'prize') s.kind = 'escort';
    if (!FLEET_ROLE[s.role]) s.role = 'balance';
  }
  return S.fleetShips;
}
function fleetSave() {
  try { localStorage.setItem('cac.fleet', JSON.stringify(S.fleetShips || [])); } catch (e) { }
}
function fleetCompanions() { fleetInit(); return S.fleetShips.slice(0, Math.max(0, fleetMax() - 1)); }
function fleetSize() { return 1 + fleetCompanions().length; }
function fleetFree() { return Math.max(0, fleetMax() - fleetSize()); }
/* 역할 헬퍼 */
function fleetRoleKey(s) { const r = s && s.role; return FLEET_ROLE[r] ? r : 'balance'; }
function fleetRoleDef(s) { return FLEET_ROLE[fleetRoleKey(s)]; }
function fleetRoleName(role) { const d = FLEET_ROLE[role] || FLEET_ROLE.balance; return LANG === 'en' ? d.en : d.ko; }
function fleetShipCargo(s) { if (!s) return 0; return Math.round(shipCargoMaxFor(s.cls) * fleetRoleDef(s).cargoMul); }
/* 함대 전체 화물칸 — 기함 화물칸 + 호위선 화물칸(역할 보정 반영) */
function fleetCargoBonus() {
  let n = 0;
  for (const s of fleetCompanions()) n += fleetShipCargo(s);
  return n;
}
function fleetSupplyMult() {
  let n = 0;
  for (const s of fleetCompanions()) n += fleetRoleDef(s).supply;
  return 1 + n;
}
function fleetFireBonus() {
  let n = 0;
  for (const s of fleetCompanions()) n += fleetRoleDef(s).fire;
  return n;
}
function fleetCargoCapWith(flagCls, list) {
  let cap = shipCargoMaxFor(flagCls);
  for (const s of list) cap += fleetShipCargo(s);
  return cap;
}
function fleetPersist() {
  fleetSave();
  try { if (typeof shipM4Save === 'function') shipM4Save(); } catch (e) { }
  try { if (typeof syncHUD === 'function') syncHUD(); } catch (e) { }
  try { if (typeof m9Save === 'function' && typeof M9 !== 'undefined' && M9.started) m9Save(true); } catch (e) { }
}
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
  S.fleetShips.push({ cls: cls, kind: kind === 'prize' ? 'prize' : 'escort', role: 'balance' });
  fleetSave(); syncHUD();
  return { ok: true };
}
/* 역할 1탭 전환 — 화물칸이 줄어드는 전환(전투함)은 적재량이 넘치면 거부 */
function fleetSetRole(i, role) {
  fleetInit();
  if (!FLEET_ROLE[role]) return { ok: false, why: 'role' };
  const s = S.fleetShips[i];
  if (!s) return { ok: false, why: 'none' };
  const prev = fleetRoleKey(s);
  if (prev === role) return { ok: true, same: true };
  s.role = role;
  if (typeof trCargoUsed === 'function' && typeof trCargoMax === 'function' && trCargoUsed() > trCargoMax()) {
    s.role = prev;
    return { ok: false, why: 'cargo', cap: trCargoMax() };
  }
  fleetPersist();
  return { ok: true };
}
/* 기함 교체 — 함대에 붙은 호위·나포선과 기함 자리를 맞바꾼다 */
function fleetSwapFlagship(i) {
  fleetInit();
  const comp = fleetCompanions();
  const s = comp[i];
  if (!s) return { ok: false, why: 'none' };
  const oldFlag = shipClassNow();
  if (s.cls === oldFlag) return { ok: false, why: 'same' };
  const list = S.fleetShips.map((x, j) => j === i ? { cls: oldFlag, kind: 'escort', role: fleetRoleKey(s) } : x);
  const used = (typeof trCargoUsed === 'function') ? trCargoUsed() : 0;
  const cap = fleetCargoCapWith(s.cls, list);
  if (used > cap) return { ok: false, why: 'cargo', cap: cap };
  S.fleetShips = list;
  if (!S.shipOwned || typeof S.shipOwned !== 'object') S.shipOwned = {};
  S.shipOwned[oldFlag] = true; S.shipOwned[s.cls] = true;
  S.shipClass = s.cls;
  applyShipStats(s.cls);
  try { localStorage.setItem('cac.ship', s.cls); } catch (e) { }
  fleetPersist();
  return { ok: true, cls: s.cls, old: oldFlag };
}
/* 기함 교체 — 보유선(함대 밖)을 기함으로. 빈 자리가 있으면 옛 기함은 호위선으로 남는다 */
function fleetPromoteOwned(cls) {
  fleetInit();
  if (!SHIP_BY_KEY[cls]) return { ok: false, why: 'class' };
  if (!S.shipOwned || !S.shipOwned[cls]) return { ok: false, why: 'own' };
  const oldFlag = shipClassNow();
  if (cls === oldFlag) return { ok: false, why: 'same' };
  const inFleet = fleetCompanions().findIndex(s => s.cls === cls);
  if (inFleet >= 0) return fleetSwapFlagship(inFleet);
  const list = S.fleetShips.slice();
  const joined = list.length < Math.max(0, fleetMax() - 1);
  if (joined) list.push({ cls: oldFlag, kind: 'escort', role: 'balance' });
  const used = (typeof trCargoUsed === 'function') ? trCargoUsed() : 0;
  const cap = fleetCargoCapWith(cls, list);
  if (used > cap) return { ok: false, why: 'cargo', cap: cap };
  S.fleetShips = list;
  if (!S.shipOwned || typeof S.shipOwned !== 'object') S.shipOwned = {};
  S.shipOwned[oldFlag] = true; S.shipOwned[cls] = true;
  S.shipClass = cls;
  applyShipStats(cls);
  try { localStorage.setItem('cac.ship', cls); } catch (e) { }
  fleetPersist();
  return { ok: true, cls: cls, old: oldFlag, joined: joined };
}
function fleetSellPrice(cls) { return Math.round(shipClassPrice(cls) * FLEET_SELL_RATE); }
/* 함선 매도 — 기함 아닌 호위/나포선(함대 자리)을 기준가 55%에 판다 */
function fleetSellCompanion(i) {
  fleetInit();
  const s = S.fleetShips[i];
  if (!s) return { ok: false, why: 'none' };
  const flag = shipClassNow();
  if (s.cls === flag) return { ok: false, why: 'flag' };
  const list = S.fleetShips.slice();
  list.splice(i, 1);
  const used = (typeof trCargoUsed === 'function') ? trCargoUsed() : 0;
  const cap = fleetCargoCapWith(flag, list);
  if (used > cap) return { ok: false, why: 'cargo', cap: cap };
  const price = fleetSellPrice(s.cls);
  S.fleetShips = list;
  S.gold += price; try { if (typeof goldWhy === 'function') goldWhy('함선 매도', 'ship sold'); } catch (e) { }
  const still = (s.cls === flag) || list.some(x => x.cls === s.cls);
  if (!still && S.shipOwned) delete S.shipOwned[s.cls];
  fleetPersist();
  try { if (typeof sfx === 'function') sfx('coin', .5); } catch (e) { }
  return { ok: true, gold: price, cls: s.cls };
}
/* 함선 매도 — 함대 밖 보유선 */
function fleetSellOwned(cls) {
  fleetInit();
  if (!SHIP_BY_KEY[cls] || cls === shipClassNow()) return { ok: false, why: 'flag' };
  if (!S.shipOwned || !S.shipOwned[cls]) return { ok: false, why: 'own' };
  if (fleetCompanions().some(x => x.cls === cls)) return { ok: false, why: 'fleet' };
  const price = fleetSellPrice(cls);
  delete S.shipOwned[cls];
  S.gold += price; try { if (typeof goldWhy === 'function') goldWhy('함선 매도', 'ship sold'); } catch (e) { }
  fleetPersist();
  try { if (typeof sfx === 'function') sfx('coin', .5); } catch (e) { }
  return { ok: true, gold: price, cls: cls };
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
function fleetRoleChipsHTML(i, cur) {
  let h = '<div class="flroles">';
  for (const r of FLEET_ROLE_ORDER) {
    const d = FLEET_ROLE[r];
    h += '<button class="flrole' + (r === cur ? ' on' : '') + '" data-flrole="' + i + ':' + r + '">' + d.icon + ' ' + (LANG === 'en' ? d.en : d.ko) + '</button>';
  }
  return h + '</div>';
}
function fleetSellConfirm(kind, ref) {
  fleetInit();
  let cls = '', label = '';
  if (kind === 'comp') {
    const s = S.fleetShips[parseInt(ref, 10)];
    if (!s) return;
    cls = s.cls;
    label = shipClassName(cls) + ' · ' + (s.kind === 'prize' ? T('나포선', 'Prize') : T('호위선', 'Escort'));
  } else {
    cls = String(ref || '');
    if (!SHIP_BY_KEY[cls]) return;
    label = shipClassName(cls) + ' · ' + T('보유선', 'Owned');
  }
  const price = fleetSellPrice(cls);
  const h = '<div class="trcard">' +
    '<div class="trkv"><span>' + T('매도 함선', 'Ship') + '</span><b>' + label + '</b></div>' +
    '<div class="trkv"><span>' + T('매도 대금', 'Sale price') + '</span><b>' + num(price) + ' G</b></div>' +
    '<div class="trkv"><span>' + T('선박 기준가', 'List price') + '</span><b>' + num(shipClassPrice(cls)) + ' G</b></div>' +
    '<div class="trkv"><span>' + T('매도 비율', 'Rate') + '</span><b>55%</b></div>' +
    '</div>' +
    '<div class="trnote">' + T('되돌릴 수 없습니다. 매도하면 이 배는 함대에서 빠지고 보유 목록에서 사라집니다.', 'This cannot be undone. The ship leaves your fleet and is no longer owned.') + '</div>';
  openSheet(T('함선 매도 확인', 'Sell ship — confirm'), h, [
    [T('매도 확정 +' + num(price) + ' G', 'Sell for +' + num(price) + ' G'), () => {
      const r = kind === 'comp' ? fleetSellCompanion(parseInt(ref, 10)) : fleetSellOwned(ref);
      if (!r.ok) {
        toast(r.why === 'cargo' ? T('화물이 너무 많아 팔 수 없습니다 (화물칸 ' + r.cap + '칸)', 'Too much cargo to sell her (hold ' + r.cap + ')') : T('매도할 수 없습니다', 'Cannot sell'));
        openFleetSheet();
        return;
      }
      toast(T(shipClassName(r.cls) + ' 매도 — +' + num(r.gold) + ' G', shipClassName(r.cls) + ' sold — +' + num(r.gold) + ' G'), 2400);
      openFleetSheet();
    }, 'primary'],
    [T('취소', 'Cancel'), openFleetSheet, 'ghost']
  ]);
}
function openFleetSheet() {
  fleetInit();
  const flag = shipClassNow();
  const comp = fleetCompanions();
  const owned = Object.keys(S.shipOwned || {}).filter(k => SHIP_BY_KEY[k] && k !== flag);
  const cargo = trCargoMax();
  const shared = '<div class="trkv flshared"><span>' + T('함대 공동 운용', 'Shared by the whole fleet') + '</span><b>' +
    T('식량 ', 'Food ') + ((typeof storeNum === 'function') ? storeNum(S.food) : Math.round(S.food || 0)) + ' / ' + Math.round(foodMax()) + ' (' + daysTxt(foodDays()) + ') · ' + T('물 ', 'Water ') + ((typeof storeNum === 'function') ? storeNum(S.water) : Math.round(S.water || 0)) + ' / ' + Math.round(waterMax()) + ' (' + daysTxt(waterDays()) + ') · ' +
    T('선원 ', 'Crew ') + (S.crew || 0) + T('명', '') + '</b></div>';
  let h = '<div class="trcard">' +
    '<div class="trkv"><span>' + T('함대', 'Fleet') + '</span><b>' + fleetSize() + ' / ' + fleetMax() + T('척', '') + '</b></div>' +
    '<div class="trkv"><span>' + T('총 화물칸', 'Total hold') + '</span><b>' + cargo + T('칸', ' load') + '</b></div>' +
    '<div class="trkv"><span>' + T('항해 식량·물 소모', 'Voyage stores') + '</span><b>+' + Math.round((fleetSupplyMult() - 1) * 100) + '%</b></div>' +
    '<div class="trkv"><span>' + T('지원 사격', 'Support fire') + '</span><b>+' + Math.round(fleetFireBonus() * 100) + '%</b></div>' +
    shared +
    '</div>' +
    '<div class="trnote">' + T('호위·나포선마다 역할 칩을 한 번 눌러 전환합니다. ⚔️ 전투함은 지원 사격이 크게 늘고 화물칸이 조금 줄며, 📦 수송선은 화물칸이 30% 늘고 항해 보급 소모가 줄어듭니다. ⚖️ 균형은 기본값입니다. 식량·물·선원은 기함과 모든 동반선이 함께 씁니다.',
      'Tap a role chip on any escort or prize. ⚔️ Warship adds much more support fire with a slightly smaller hold, 📦 Freighter gives +30% hold and lighter voyage stores, ⚖️ Balanced is the default. Food, water and crew are shared by the flagship and every companion.') + '</div>';
  h += '<div class="trsec">' + T('기함', 'Flagship') + '</div>';
  h += '<div class="trrow2"><div class="tn"><div class="trname">' + shipClassName(flag) + trTagHTML(T('기함', 'Flag'), '#ffd980') + '</div></div>' +
    '<div class="tp"><b>' + shipCargoMaxFor(flag) + T('칸', '') + '</b><span>' + T('화물칸', 'hold') + '</span></div>' +
    '<div class="ts">' + T('선체 ', 'hull ') + shipHullMaxFor(flag) + ' · ' + T('속도 ', 'speed ') + (SHIP_BY_KEY[flag] || {}).speed + '</div></div>';
  h += '<div class="trsec">' + T('호위 · 나포선 (' + comp.length + '/' + (fleetMax() - 1) + ')', 'Escorts & prizes (' + comp.length + '/' + (fleetMax() - 1) + ')') + '</div>';
  if (!comp.length) h += '<div class="trnote">' + T('함대에 붙일 배가 없습니다. 아래 보유 함선에서 편성하세요.', 'No escorts yet. Pick one of your ships below.') + '</div>';
  comp.forEach((s, i) => {
    const rd = fleetRoleDef(s);
    const baseCargo = shipCargoMaxFor(s.cls), eff = fleetShipCargo(s);
    const cargoTxt = (baseCargo !== eff) ? baseCargo + ' → <b>' + eff + '</b>' + T('칸', '') : '<b>' + eff + '</b>' + T('칸', '');
    h += '<div class="flship" data-fleet="' + i + '">' +
      '<div class="flhead"><div class="flnm">' + shipClassName(s.cls) + trTagHTML(s.kind === 'prize' ? T('나포선', 'Prize') : T('호위선', 'Escort'), '#8ee39a') + '</div>' +
      '<div class="flcargo">' + T('화물 ', 'Hold ') + cargoTxt + '</div></div>' +
      '<div class="flstat">' + T('선체 ', 'hull ') + shipHullMaxFor(s.cls) + ' · ' + T('속도 ', 'speed ') + ((SHIP_BY_KEY[s.cls] || {}).speed || 1) +
      ' · ' + T('지원 사격 ', 'support ') + '+' + Math.round(rd.fire * 100) + '% · ' + T('항해 보급 ', 'stores ') + '+' + Math.round(rd.supply * 100) + '%</div>' +
      fleetRoleChipsHTML(i, fleetRoleKey(s)) +
      '<div class="flacts">' +
      '<button class="flact" data-flag="' + i + '">⚓ ' + T('기함으로', 'Flagship') + '</button>' +
      '<button class="flact sell" data-fsell="comp:' + i + '">' + T('매도', 'Sell') + ' +' + num(fleetSellPrice(s.cls)) + ' G</button>' +
      '<button class="flact dim" data-fleeto="' + i + '">' + T('대열에서 빼기', 'Detach') + '</button>' +
      '</div></div>';
  });
  h += '<div class="trsec">' + T('보유 함선', 'Ships you own') + '</div>';
  if (!owned.length) {
    h += '<div class="trnote">' + T('편성할 수 있는 다른 배가 없습니다. 조선소에서 배를 사거나 나포하세요.', 'No other ships to add. Buy one at the shipyard or take a prize.') + '</div>';
  } else {
    for (const k of owned) {
      const idx = comp.findIndex(x => x.cls === k);
      const has = idx >= 0;
      h += '<div class="flship own" data-own="' + k + '">' +
        '<div class="flhead"><div class="flnm">' + shipClassName(k) + (has ? trTagHTML(T('함대', 'In fleet'), '#8ee39a') : '') + '</div>' +
        '<div class="flcargo">' + T('화물 ', 'Hold ') + shipCargoMaxFor(k) + T('칸', '') + '</div></div>' +
        '<div class="flstat">' + T('선체 ', 'hull ') + shipHullMaxFor(k) + ' · ' + T('속도 ', 'speed ') + ((SHIP_BY_KEY[k] || {}).speed || 1) + '</div>' +
        '<div class="flacts">' + (has
          ? '<button class="flact" data-flag="' + idx + '">⚓ ' + T('기함으로', 'Flagship') + '</button>'
          : '<button class="flact' + (fleetFree() <= 0 ? ' dis' : '') + '" ' + (fleetFree() <= 0 ? 'disabled' : '') + ' data-fleeta="' + k + '">' + T('함대에 편성', 'Add to fleet') + '</button>' +
            '<button class="flact" data-ownflag="' + k + '">⚓ ' + T('기함으로', 'Flagship') + '</button>' +
            '<button class="flact sell" data-fsell="own:' + k + '">' + T('매도', 'Sell') + ' +' + num(fleetSellPrice(k)) + ' G</button>') +
        '</div></div>';
    }
  }
  openSheet(T('함대 편성', 'Fleet formation'), h, [[T('닫기', 'Close'), closeSheet, 'ghost']]);
  document.querySelectorAll('#modalBody [data-fleeta]').forEach(b => {
    b.onclick = () => {
      const k = b.getAttribute('data-fleeta');
      const r = fleetAdd(k, 'escort');
      if (!r.ok) toast(r.why === 'full' ? T('함대가 가득 찼습니다 (' + fleetMax() + '척)', 'Fleet is full (' + fleetMax() + ')') : T('편성할 수 없습니다', 'Cannot add'));
      else toast(T(shipClassName(k) + ' 호위선 편성 — 화물칸 +' + shipCargoMaxFor(k), 'Escort joined — hold +' + shipCargoMaxFor(k)), 2200);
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
  document.querySelectorAll('#modalBody [data-flrole]').forEach(b => {
    b.onclick = () => {
      const p = b.getAttribute('data-flrole').split(':');
      const i = parseInt(p[0], 10), role = p[1];
      const r = fleetSetRole(i, role);
      if (!r.ok) toast(r.why === 'cargo' ? T('화물이 너무 많아 전투함으로 바꿀 수 없습니다 (화물칸 ' + r.cap + '칸)', 'Too much cargo for a warship role (hold ' + r.cap + ')') : T('역할을 바꿀 수 없습니다', 'Cannot change role'), 2200);
      else if (!r.same) toast(T((S.fleetShips[i] ? shipClassName(S.fleetShips[i].cls) : '') + ' — ' + fleetRoleName(role) + ' 역할', 'Role set — ' + fleetRoleName(role)), 1800);
      openFleetSheet();
    };
  });
  document.querySelectorAll('#modalBody [data-flag]').forEach(b => {
    b.onclick = () => {
      const r = fleetSwapFlagship(parseInt(b.getAttribute('data-flag'), 10));
      if (!r.ok) toast(r.why === 'cargo' ? T('화물이 너무 많아 기함을 바꿀 수 없습니다 (화물칸 ' + r.cap + '칸)', 'Too much cargo to change flagship (hold ' + r.cap + ')') : T('기함을 바꿀 수 없습니다', 'Cannot change flagship'), 2200);
      else toast(T(shipClassName(r.cls) + ' — 새 기함 · ' + shipClassName(r.old) + josaKo(shipClassName(r.old), '은') + ' 호위선으로', shipClassName(r.cls) + ' — new flagship · ' + shipClassName(r.old) + ' now escort'), 2400);
      openFleetSheet();
    };
  });
  document.querySelectorAll('#modalBody [data-ownflag]').forEach(b => {
    b.onclick = () => {
      const k = b.getAttribute('data-ownflag');
      const r = fleetPromoteOwned(k);
      if (!r.ok) toast(r.why === 'cargo' ? T('화물이 너무 많아 기함을 바꿀 수 없습니다 (화물칸 ' + r.cap + '칸)', 'Too much cargo to change flagship (hold ' + r.cap + ')') : T('기함을 바꿀 수 없습니다', 'Cannot change flagship'), 2200);
      else toast(T(shipClassName(r.cls) + ' — 새 기함' + (r.joined ? ' · ' + shipClassName(r.old) + ' 호위선 전환' : ' · ' + shipClassName(r.old) + ' 보유선 전환'), shipClassName(r.cls) + ' — new flagship'), 2400);
      openFleetSheet();
    };
  });
  document.querySelectorAll('#modalBody [data-fsell]').forEach(b => {
    b.onclick = () => {
      const p = String(b.getAttribute('data-fsell') || '').split(':');
      fleetSellConfirm(p[0], p.slice(1).join(':'));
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
    const escortLook = { paint: 'orig', sail: 'none', figure: 'none', flag: 'hawk' };
    /* 2026-12-19 — 8방향 3/4 스프라이트(그림자·항적·물보라 포함) 로 그리면 낡은 타원 그림자는 생략 */
    const mov = Math.hypot((sh.x - p.x), (sh.y - p.y)) > 0.5;
    if (!(typeof ship8Draw === 'function' && ship8Draw(ctx, s.cls, px, py, p.a, {
      scale: 1, look: escortLook, wakeA: mov ? 0.82 : 0.5, bob: Math.round(Math.sin(t * 1.6 + i) * 0.6), phase: i * 1.3
    }))) {
      const sz = shipClassSize(s.cls, len);
      ctx.save();
      ctx.globalAlpha = .26; ctx.fillStyle = '#04101c';
      ctx.beginPath(); ctx.ellipse(px, py + sz.h * .30, sz.w * .55 + 6, 11, 0, 0, TAU); ctx.fill();
      ctx.restore();
      drawClassShip(s.cls, px, py, p.a, { len: len });
    }
  });
}

/* ---------------- 해전 — 호위선 배치 · 지원 사격 ---------------- */
/* 2026-12-19 — 해전 호위선은 8방향 스프라이트 1× 로 그린다(기함·적선은 2×).
   체급이 작아진 만큼 간격을 다시 잡아 기함과 겹치지 않고 안전 영역 안에 들어온다. */
function fleetBattleEscorts(P) {
  return fleetCompanions().map((s, i) => {
    const row = Math.floor(i / 2), col = (i % 2 ? 1 : -1);
    return {
      cls: s.cls,
      dx: -150 - row * 110,
      dy: col * (134 + row * 4),
      look: { paint: 'orig', sail: 'none', figure: 'none', flag: 'hawk' }
    };
  });
}
/* 지원 사격 계산 — 1.0.9: 호위선 1척당 1발(최대 4척) · 포격·백병전 모두 · 척당 선체 피해 소~중(역할 보정 반영) */
function batEscortSupport(fromBoard) {
  const esc = ((typeof BAT !== 'undefined' && BAT.escorts) ? BAT.escorts : []).slice(0, 4);
  if (!esc.length || !BAT.E) return null;
  const E = BAT.E, P = BAT.P;
  const ev = (typeof batEnemyEvade === 'function') ? batEnemyEvade() : 0;
  const ch = clamp(0.74 - ev * 0.5, 0.28, 0.92);
  /* 2026-12-19 — 역할(전투함·군형·수송선)에 따른 지원 사격 보너스를 실제 피해에 반영 */
  const fb = 1 + ((typeof fleetFireBonus === 'function') ? fleetFireBonus() : 0);
  const mul = fromBoard ? 0.8 : 1;
  let hits = 0, dmg = 0, crew = 0, shots = 0;
  for (let i = 0; i < esc.length; i++) {
    shots++;
    if (batRand() < ch) {
      hits++;
      dmg += P.gun * 15 * batRand(0.85, 1.12) * fb * mul;
      crew += 1;
    }
  }
  dmg = Math.round(dmg);
  crew = Math.round(crew);
  if (hits > 0) {
    const h0 = E.hull, c0 = E.crew;
    E.hull = Math.max(0, E.hull - dmg);
    E.crew = Math.max(0, E.crew - crew);
    dmg = Math.round(h0 - E.hull); crew = c0 - E.crew;
  } else { dmg = 0; crew = 0; }
  return { ships: esc.length, shots: shots, hits: hits, dmg: dmg, crew: crew, fromBoard: !!fromBoard };
}
