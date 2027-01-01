/* =========================================================================
   64 — 『바다를 건너는 시간』 후반 재미 보강 4대 시스템 (2026-12-21)
   ① 항구 투자 & 시세 파동 — 번영도 Lv.1→5 트랙 · 목표액/진행률 · 해금 2×2 · 지분/일일 배당 · 10개당 ±6% 시세 파동 · 스파크라인
   ② 권역별 현상수배 게시판 — 16명 네임드 해적 · WANTED 수배서 · 접수/추적/해결 도장 · 희귀 부품(대포/선수상) 확정 지급·함대 장착
   ③ 접현 선장 일기토 — duel_bg 16비트 무대 · 상단 체력/기세 · 적 전조 배너 · 베기/패링/강타 · 승리 파밍 배너
   ④ 1탭 세이브 파일 백업/불러오기 (.json) — 설정 시트 요약 카드 + 내려받기 + 검증·확인 후 복원(구세이브 호환)
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* =========================================================================
   0. 공통 — 에셋 URL · 스타일 주입 · 상태 초기화
   ========================================================================= */
function upBase() { return (typeof assetBaseURL === 'function') ? assetBaseURL() : ''; }
function upImg(name) { return upBase() + 'assets/img/upgrade/' + name + '.webp'; }
function upT(ko, en) { return (typeof LANG !== 'undefined' && LANG === 'en') ? en : ko; }
function upPad2(n) { return String(n).padStart(2, '0'); }
function upCopy() { return (typeof M9_COPY !== 'undefined') ? T(M9_COPY, '© 2026 wins1983') : T('© 2026 흑풍동자(wins1983). All rights reserved.', '© 2026 wins1983'); }

/* 0-1. 투자 지분(%) — Lv.1 0% → Lv.5 40% */
const UP_SHARE = [0, 5, 10, 25, 40];

/* 0-2. 희귀 부품(대포/선수상) */
const UP_GEAR = {
  royal_bronze: {
    id: 'royal_bronze', kind: 'cannon', unlockLv: 4, price: 18000, icon: 'icon_cannon',
    ko: '왕실 청동 6문포', en: 'Royal Bronze 6-Pdr',
    effKo: '현측 일제 피해 +8%', effEn: 'Broadside volley damage +8%',
    descKo: '청동 여섯 문을 일제로 쏟아내 현측 일제사격의 파괴력을 높인다.', descEn: 'Six bronze guns fired as one — a heavier broadside.',
    fx: { broadside: 0.08 }
  },
  dragon_maw: {
    id: 'dragon_maw', kind: 'cannon', unlockLv: 0, price: 42000, icon: 'icon_cannon_dragon',
    ko: '용의 아가리 32문포', en: 'Dragon-Maw 32-Pdr',
    effKo: '현측 포격 +14% · 화공탄 강화', effEn: 'Broadside +14% · stronger fire shot',
    descKo: '용의 아가리처럼 벌린 포구에서 불을 뿜는다. 현측 포격이 무섭게 무거워진다.', descEn: 'A maw of iron that spits flame — broadsides hit far harder.',
    fx: { broadside: 0.14, burn: 1 }
  },
  golden_lion: {
    id: 'golden_lion', kind: 'figurehead', unlockLv: 5, price: 26000, icon: 'icon_figurehead',
    ko: '황금 사자', en: 'Golden Lion',
    effKo: '접현 돌격 +10% · 선체 최대 +20', effEn: 'Boarding +10% · max hull +20',
    descKo: '황금빛 갈기를 세운 사자 선수상이 접현 돌격의 사기를 북돋운다.', descEn: 'A gilded lion at the prow lifts the crew in every boarding action.',
    fx: { board: 0.10, hull: 20 }
  },
  sea_serpent: {
    id: 'sea_serpent', kind: 'figurehead', unlockLv: 0, price: 22000, icon: 'icon_figurehead_serpent',
    ko: '바다뱀', en: 'Sea Serpent',
    effKo: '접현 돌격 +6% · 회피 +6%', effEn: 'Boarding +6% · evade +6%',
    descKo: '비늘 달린 바다뱀이 뱃머리를 감아 돌며 선원들의 손발을 빠르게 한다.', descEn: 'A scaled serpent coils the bow, quickening crew and helm alike.',
    fx: { board: 0.06, evade: 0.06 }
  }
};
const UP_GEAR_KINDS = { cannon: { ko: '대포', en: 'Cannon' }, figurehead: { ko: '선수상', en: 'Figurehead' } };
function upGearDef(id) { return UP_GEAR[id] || null; }
function upGearName(id) { const g = UP_GEAR[id]; return g ? upT(g.ko, g.en) : ''; }
function upGearEff(id) { const g = UP_GEAR[id]; return g ? upT(g.effKo, g.effEn) : ''; }

/* 0-3. 투자로 해금되는 희귀 특산품 (-20% 번영 할인) */
const UP_RARE_GOODS = {
  gold_dust: { needLv: 4, base: 480, price: 384, icon: 'icon_golddust' },
  saffron: { needLv: 5, base: 320, price: 256, icon: 'icon_saffron' }
};

/* 0-4. 상태 초기화 */
function upEnsure() {
  if (typeof S === 'undefined' || !S) return;
  if (!S.invProg || typeof S.invProg !== 'object') S.invProg = {};
  if (!S.invTotal || typeof S.invTotal !== 'object') S.invTotal = {};
  if (!S.invDiv || typeof S.invDiv !== 'object') S.invDiv = {};
  if (!S.invDiv.last || typeof S.invDiv.last !== 'object') S.invDiv.last = {};
  if (!S.invDiv.total || typeof S.invDiv.total !== 'object') S.invDiv.total = {};
  if (S.invDiv.day === undefined) S.invDiv.day = null;
  if (!S.gearOwned || typeof S.gearOwned !== 'object') S.gearOwned = {};
  if (!S.gearEquip || typeof S.gearEquip !== 'object') S.gearEquip = {};
  if (S.gearEquip.cannon === undefined) S.gearEquip.cannon = '';
  if (S.gearEquip.figurehead === undefined) S.gearEquip.figurehead = '';
  if (!S.wantedAt || typeof S.wantedAt !== 'object') S.wantedAt = {};
  if (!S.mktHist || typeof S.mktHist !== 'object') S.mktHist = {};
  if (!S.mktMove || typeof S.mktMove !== 'object') S.mktMove = {};
  if (!S.portTax || typeof S.portTax !== 'object') S.portTax = {};
  if (!S.wanted || typeof S.wanted !== 'object') S.wanted = { accepted: {}, defeated: {} };
  if (!S.wanted.accepted) S.wanted.accepted = {};
  if (!S.wanted.defeated) S.wanted.defeated = {};
}

function upPortMeta(pid) {
  try {
    const p = (SEA.ports || []).find(x => x.id === pid);
    if (p) return p;
  } catch (e) { }
  return null;
}
function upPortDailyTax(pid, lv) {
  upEnsure(); trInit();
  const p = upPortMeta(pid);
  const base = p ? (p.tier === 'big' ? 4000 : p.tier === 'mid' ? 3000 : 1900) : 2600;
  const day = trDayOrd();
  let h = 0; for (let i = 0; i < String(pid).length; i++) h = (h * 31 + String(pid).charCodeAt(i)) & 1023;
  const wave = 1 + 0.04 * Math.sin(day * 0.71 + h * 0.13);
  const acc = (S.portTax[pid] && S.portTax[pid].acc) || 0;
  return Math.max(200, Math.round(base * (1 + 0.01 * (lv - 1)) * wave + acc));
}
function upEstDividend(pid, lv) {
  const sh = UP_SHARE[clamp(lv, 1, 5) - 1] || 0;
  return Math.round(upPortDailyTax(pid, lv) * sh / 100);
}

/* 0-5. 시세 스파크라인 히스토리 */
function upSeedHistGood(pid, gid, m) {
  const b = trBaseS(pid, gid);
  const cur = (m.s[gid] == null) ? b : m.s[gid];
  const g = TR_GOOD_BY_ID[gid]; const ph = ((g ? g.base : 50) % 11) * 0.37;
  const arr = [];
  for (let i = 0; i < 12; i++) {
    const w = 0.055 * Math.sin(i * 0.83 + ph) + 0.02 * Math.sin(i * 1.9 + ph * 2);
    arr.push(Math.round(b * (1 + w) * 1000) / 1000);
  }
  arr[11] = Math.round(cur * 1000) / 1000;
  return arr;
}
function upEnsureHist(pid) {
  upEnsure(); trInit();
  if (!S.mktHist[pid] || typeof S.mktHist[pid] !== 'object') S.mktHist[pid] = {};
  const m = trPortMkt(pid);
  for (const g of TR_GOODS) {
    if (!Array.isArray(S.mktHist[pid][g.id]) || S.mktHist[pid][g.id].length < 2) S.mktHist[pid][g.id] = upSeedHistGood(pid, g.id, m);
  }
  return S.mktHist[pid];
}
function upPushHist(pid, gid, sval) {
  try {
    upEnsure();
    if (!S.mktHist[pid] || !S.mktHist[pid][gid]) return;
    const arr = S.mktHist[pid][gid];
    arr.push(Math.round(sval * 1000) / 1000);
    while (arr.length > 12) arr.shift();
  } catch (e) { }
}
function upMktOnDay(pid, gid) {
  try {
    upEnsure();
    if (!S.mktHist || !S.mktHist[pid] || !S.mktHist[pid][gid]) return;
    const m = trPortMkt(pid);
    upPushHist(pid, gid, m.s[gid] == null ? trBaseS(pid, gid) : m.s[gid]);
  } catch (e) { }
}

/* 시세 등락 배지: 기준가 대비 ±5% / ±15% 컷 */
const UP_BADGE_COL = { up: '#ffd980', up2: '#8ee39a', dn: '#ff7a66', dn2: '#ffb07a', flat: '#a99a76' };
function upGoodMove(pid, gid) {
  upEnsure(); trInit();
  const base = trBaseS(pid, gid), m = trPortMkt(pid);
  const s = (m.s[gid] == null) ? base : m.s[gid];
  const pct = Math.round((s / base - 1) * 100);
  let cls = 'flat', badge = '';
  if (pct >= 15) { cls = 'up'; badge = '▲' + upT('폭등', 'Surge') + ' +' + pct + '%'; }
  else if (pct >= 5) { cls = 'up2'; badge = '▲' + upT('상승', 'Rise') + ' +' + pct + '%'; }
  else if (pct <= -15) { cls = 'dn'; badge = '▼' + upT('폭락', 'Crash') + ' ' + pct + '%'; }
  else if (pct <= -5) { cls = 'dn2'; badge = '▼' + upT('하락', 'Fall') + ' ' + pct + '%'; }
  else { cls = pct > 0 ? 'up2' : (pct < 0 ? 'dn2' : 'flat'); badge = '─' + upT('보합', 'Steady') + (pct ? ' ' + (pct > 0 ? '+' : '') + pct + '%' : ''); }
  const mv = (S.mktMove[pid] && S.mktMove[pid][gid]) || null;
  return { pct: pct, cls: cls, badge: badge, s: s, base: base, mv: mv };
}
function upSparkSVG(vals, cls, base) {
  const arr = (Array.isArray(vals) && vals.length >= 2) ? vals.slice(-12) : [1, 1];
  const n = arr.length, w = 104, h = 36;
  const b = base || 1;
  const pctOf = v => clamp((v / b - 1) * 100, -30, 30);
  const xs = arr.map((_, i) => 2 + i * (w - 4) / (n - 1));
  const ys = arr.map(v => (h - 5) - ((pctOf(v) + 30) / 60) * (h - 10));
  let d = 'M' + xs[0].toFixed(1) + ',' + ys[0].toFixed(1);
  for (let i = 1; i < n; i++) d += ' H' + xs[i].toFixed(1) + ' V' + ys[i].toFixed(1);
  const col = UP_BADGE_COL[cls] || UP_BADGE_COL.flat;
  const yb = (h - 5) - 0.5 * (h - 10);
  let s = '<svg class="mk-spark up-spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true">';
  s += '<line x1="1" y1="' + yb.toFixed(1) + '" x2="' + (w - 1) + '" y2="' + yb.toFixed(1) + '" stroke="rgba(201,163,83,.45)" stroke-width="0.8" stroke-dasharray="2 2"/>';
  s += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2.4" stroke-linejoin="miter" stroke-linecap="square" shape-rendering="crispEdges"/>';
  s += '<circle cx="' + xs[n - 1].toFixed(1) + '" cy="' + ys[n - 1].toFixed(1) + '" r="2.2" fill="' + col + '" stroke="#1a1206" stroke-width="0.7"/>';
  s += '</svg>';
  return s;
}

/* 0-6. 거래 훅 — 시세 파동 기록 · 항구 교역세 적립 · 투자 진행률 */
function upOnTrade(pid, gid, side, qty, val) {
  try {
    upEnsure(); trInit();
    const m = trPortMkt(pid);
    const s = (m.s[gid] == null) ? trBaseS(pid, gid) : m.s[gid];
    if (!S.mktHist[pid]) upEnsureHist(pid);
    upPushHist(pid, gid, s);
    const base = trBaseS(pid, gid);
    const pct = Math.round((s / base - 1) * 100);
    if (!S.mktMove[pid]) S.mktMove[pid] = {};
    const prev = S.mktMove[pid][gid] || null;
    const same = prev && prev.side === side;
    S.mktMove[pid][gid] = { side: side, qty: (same ? prev.qty : 0) + qty, pct: pct };
    const feeRate = (side === 'buy') ? trFeeBuy(pid) : trFeeSell(pid);
    const fee = Math.max(1, Math.round(val * feeRate));
    if (!S.portTax[pid]) S.portTax[pid] = { acc: 0 };
    S.portTax[pid].acc = (S.portTax[pid].acc || 0) + fee;
    const lv = trLevel(pid), cost = trInvestCost(lv);
    if (cost) {
      const add = Math.max(1, Math.round(fee * 0.5));
      S.invProg[pid] = Math.min(cost, Math.round((S.invProg[pid] || 0) + add));
    }
  } catch (e) { }
}

/* 0-7. 일일 배당 자동 정산 (날이 바뀔 때) */
function upOnNewDaySettle() {
  try {
    upEnsure(); trInit();
    const today = trDayOrd();
    if (S.invDiv.day === today) return;
    S.invDiv.day = today;
    let total = 0;
    for (const pid of TR_PORT_IDS) {
      const lv = trLevel(pid);
      const sh = UP_SHARE[clamp(lv, 1, 5) - 1] || 0;
      const tax = upPortDailyTax(pid, lv);
      const div = Math.round(tax * sh / 100);
      S.invDiv.last[pid] = { tax: tax, share: sh, div: div, day: today };
      if (S.portTax[pid]) S.portTax[pid].acc = 0;
      if (div > 0) {
        S.gold += div; total += div; try { if (typeof goldWhy === 'function') goldWhy('항구 투자 배당', 'port dividend'); } catch (e) { }
        S.invDiv.total[pid] = (S.invDiv.total[pid] || 0) + div;
      }
    }
    S.mktMove = {};
    if (total > 0) {
      try { syncHUD(); if (typeof sfx === 'function') sfx('coin', .35); } catch (e) { }
      try { toast(upT('항구 투자 배당 +' + num(total) + ' G 입금', 'Port dividends +' + num(total) + ' G paid'), 2400); } catch (e) { }
    }
  } catch (e) { }
}

/* 0-8. 투자 해금/할인 규칙 */
function upRareGoodDisc(pid, gid) {
  const r = UP_RARE_GOODS[gid]; if (!r) return false;
  try { return trLevel(pid) >= r.needLv; } catch (e) { return false; }
}
function upInvest(pid) {
  upEnsure(); trInit();
  if (!TR_PORTS[pid]) return false;
  const lv = trLevel(pid), cost = trInvestCost(lv);
  if (!cost) { toast(upT('이미 최고 등급입니다', 'Already at the highest grade')); return false; }
  const prog = Math.min(cost, Math.max(0, Math.round(S.invProg[pid] || 0)));
  const need = Math.max(0, cost - prog);
  if (S.gold < need) { toast(upT('금화가 부족합니다 — ' + num(need) + ' G 필요', 'Not enough gold — ' + num(need) + ' G needed')); return false; }
  S.gold -= need;
  S.invTotal[pid] = (S.invTotal[pid] || 0) + need;
  S.invProg[pid] = 0;
  S.invest[pid] = lv + 1;
  /* 2부 패권 — 항구 투자로 왕실 신용 상승 */
  try {
    if (typeof p2RegionOfPort === 'function' && typeof p2HegShift === 'function') {
      const r = p2RegionOfPort(pid);
      p2HegShift(r, [['crown', 2], ['anchor', -2]]);
      if (typeof p2NewsAdd === 'function' && typeof P2_REGIONS !== 'undefined') {
        const rn = LANG === 'en' ? P2_REGIONS[r].en : P2_REGIONS[r].ko;
        p2NewsAdd(rn + upT(' — 항구 투자로 왕실의 신용이 올라섰다 (왕실 +2 · 연맹 -2)', ' — a port investment lifts the Crown’s credit (Crown +2 · Anchor -2)'),
          rn + ' — a port investment lifts the Crown’s credit (Crown +2 · Anchor -2)');
      }
    }
  } catch (e) { }
  syncHUD();
  if (typeof sfx === 'function') sfx('coin', .45);
  let extra = '';
  if (lv + 1 === 4) extra = upT(' · 해금: 명품 대포 「왕실 청동 6문포」 · 금가루 -20%', ' · Unlocked: Royal Bronze Six-Pounder · Gold dust −20%');
  else if (lv + 1 === 5) extra = upT(' · 해금: 명품 선수상 「황금 사자」 · 사프란 -20%', ' · Unlocked: Golden Lion · Saffron −20%');
  toast(upT(trPortName(pid) + ' 투자 완료 — 발전도 Lv.' + (lv + 1) + ' 「' + trLevelName(lv + 1) + '」' + extra,
    trPortName(pid) + ' invested — development Lv.' + (lv + 1) + ' “' + trLevelName(lv + 1) + '”' + extra), 3000);
  return true;
}

/* =========================================================================
   1. 희귀 부품 — 확정 지급 · 함대 장착 · 해전 반영
   ========================================================================= */
function upGearEquipped(kind) { upEnsure(); const id = S.gearEquip[kind]; return id && UP_GEAR[id] && UP_GEAR[id].kind === kind ? id : ''; }
function upGearOwned(id) { upEnsure(); return !!S.gearOwned[id]; }
function upGearEquip(id, silent) {
  upEnsure();
  const g = upGearDef(id); if (!g || !S.gearOwned[id]) return false;
  const k = g.kind;
  const cur = upGearEquipped(k);
  if (cur === id) { S.gearEquip[k] = ''; if (!silent) toast(upT(g.ko + ' 장착 해제', g.en + ' unequipped'), 1500); }
  else { S.gearEquip[k] = id; if (!silent) toast(upT(g.ko + ' 장착 — ' + g.effKo, g.en + ' equipped — ' + g.effEn), 1800); }
  if (typeof sfx === 'function') sfx('click', .3);
  return true;
}
function upGearGrant(id, src) {
  upEnsure();
  const g = upGearDef(id);
  if (!g) return null;
  let dup = false, comp = 0, equipped = false;
  if (!S.gearOwned[id]) {
    S.gearOwned[id] = true;
    if (!upGearEquipped(g.kind)) { S.gearEquip[g.kind] = id; equipped = true; }
  } else {
    dup = true; comp = 4000; S.gold += comp; try { if (typeof goldWhy === 'function') goldWhy('희귀 부품 분해', 'part salvaged'); } catch (e) { }
  }
  try { syncHUD(); if (typeof sfx === 'function') sfx('coin', .5); } catch (e) { }
  return { id: g.id, kind: g.kind, icon: g.icon, ko: g.ko, en: g.en, effKo: g.effKo, effEn: g.effEn, dup: dup, comp: comp, equipped: equipped };
}
function upGearBuy(pid, id) {
  upEnsure(); trInit();
  const g = upGearDef(id); if (!g) return false;
  const lv = trLevel(pid);
  if (g.unlockLv && lv < g.unlockLv) { toast(upT('발전도 Lv.' + g.unlockLv + ' 해금 — 지금은 Lv.' + lv, 'Unlocks at development Lv.' + g.unlockLv + ' — now Lv.' + lv)); return false; }
  if (!S.gearOwned[id]) {
    if (S.gold < g.price) { toast(upT('금화가 부족합니다 — ' + num(g.price) + ' G 필요', 'Not enough gold — ' + num(g.price) + ' G needed')); return false; }
    S.gold -= g.price; S.gearOwned[id] = true;
    if (!upGearEquipped(g.kind)) S.gearEquip[g.kind] = id; else S.gearEquip[g.kind] = id;
    syncHUD();
    if (typeof sfx === 'function') sfx('coin', .45);
    toast(upT(g.ko + ' 매입·장착 — ' + num(g.price) + ' G · ' + g.effKo, g.en + ' bought & equipped — ' + num(g.price) + ' G · ' + g.effEn), 2400);
    return true;
  }
  upGearEquip(id);
  return true;
}
function upBountyGearLineHTML(gear) {
  if (!gear) return '';
  const B = upBase();
  const eff = upT(gear.effKo, gear.effEn);
  const nm = upT(gear.ko, gear.en);
  if (gear.dup) {
    return '<p class="up-gline"><img src="' + upImg(gear.icon) + '" alt=""><span>' +
      upT('희귀 부품 「' + nm + '」 중복 보유 — 분해 대금 <b class="gold">+' + num(gear.comp) + ' G</b>',
        'Rare part “' + nm + '” already owned — salvaged for <b class="gold">+' + num(gear.comp) + ' G</b>') + '</span></p>';
  }
  return '<p class="up-gline"><img src="' + upImg(gear.icon) + '" alt=""><span>' +
    upT('희귀 부품 「' + nm + '」 확정 획득 — ' + eff + (gear.equipped ? ' · 함대 자동 장착' : ' · 교역소 투자/함대에서 장착'),
      'Rare part “' + nm + '” secured — ' + eff + (gear.equipped ? ' · auto-equipped to the fleet' : ' · equip at the trade house or fleet')) + '</span></p>';
}
function upApplyGearToBattle() {
  try {
    if (typeof BAT === 'undefined' || !BAT.P) return;
    const P = BAT.P;
    const can = upGearEquipped('cannon'), fig = upGearEquipped('figurehead');
    P.upGear = { cannon: can, figurehead: fig };
    if (can) {
      const f = UP_GEAR[can].fx || {};
      if (f.broadside) { P.gun *= (1 + f.broadside); P.gunsMod = (P.gunsMod || 0) + f.broadside; }
      if (f.burn) P.upFireBurn = (P.upFireBurn || 0) + f.burn;
    }
    if (fig) {
      const f = UP_GEAR[fig].fx || {};
      if (f.board) P.boardMul *= (1 + f.board);
      if (f.hull) { P.hullMax += f.hull; P.hull = Math.min(P.hullMax, P.hull + f.hull); }
      if (f.evade) P.evade = clamp(P.evade + f.evade, 0.03, 0.55);
    }
  } catch (e) { }
}
function upFleetGearHTML() {
  upEnsure();
  const can = upGearEquipped('cannon'), fig = upGearEquipped('figurehead');
  const slot = (kind) => {
    const cur = upGearEquipped(kind);
    const g = cur ? UP_GEAR[cur] : null;
    const owned = Object.keys(UP_GEAR).filter(id => UP_GEAR[id].kind === kind && S.gearOwned[id]);
    let h = '<div class="up-fgslot"><div class="up-fgico"><img src="' + upImg(g ? g.icon : (kind === 'cannon' ? 'icon_cannon' : 'icon_figurehead')) + '" alt=""></div>' +
      '<div class="up-fgtx"><small>' + upT(UP_GEAR_KINDS[kind].ko, UP_GEAR_KINDS[kind].en) + '</small><b>' +
      (g ? upT(g.ko, g.en) : upT('장착 없음', 'None equipped')) + '</b>' +
      (g ? '<em>' + upT(g.effKo, g.effEn) + '</em>' : '') + '</div>';
    if (owned.length > 1 || (owned.length === 1 && !cur)) {
      h += '<div class="up-fgbtns">' + owned.map(id => {
        const on = cur === id;
        return '<button class="up-fgbtn' + (on ? ' on' : '') + '" data-upfleet="' + id + '">' + (on ? upT('해제', 'Off') : upT('장착', 'Equip')) + '</button>';
      }).join('') + '</div>';
    }
    h += '</div>';
    return h;
  };
  return '<div class="up-fleetgear"><div class="up-fgh">' + upT('함대 장비 — 희귀 부품', 'Fleet gear — rare parts') + '</div>' + slot('cannon') + slot('figurehead') + '</div>';
}

/* 0-9. 4대 시스템 CSS (시안 16비트 도트 1:1) */
const UP_CSS = "\n#modalBody.up-sheet{padding:calc(var(--u)*18) calc(var(--u)*18) calc(var(--u)*74)}\n.mk-tabs{display:flex;gap:calc(var(--u)*5);margin-bottom:calc(var(--u)*9)}\n.mk-tabs .trtab{font-size:calc(var(--u)*25)}\n.mk-subtabs{display:flex;gap:calc(var(--u)*5);margin-bottom:calc(var(--u)*8)}\n.mk-subtab{flex:1 1 0;height:calc(var(--u)*44);margin:0;padding:0 calc(var(--u)*6);border-radius:calc(var(--u)*6);border:calc(var(--u)*1.3) solid rgba(201,163,83,.55);background:linear-gradient(180deg,rgba(43,54,82,.92),rgba(15,22,38,.95));color:#d6c69c;font-family:inherit;font-weight:700;font-size:calc(var(--u)*23);line-height:1;white-space:nowrap;cursor:pointer}\n.mk-subtab.on{border-color:#ffe08a;color:#fff1c8;background:linear-gradient(180deg,rgba(120,84,44,.95),rgba(46,32,18,.96));box-shadow:0 0 calc(var(--u)*8) rgba(255,205,110,.3)}\n.mk-sec{display:flex;align-items:baseline;justify-content:space-between;gap:calc(var(--u)*8);font-size:calc(var(--u)*26);font-weight:800;color:#e9cd93;letter-spacing:calc(var(--u)*.3);margin:calc(var(--u)*8) 0 calc(var(--u)*5);padding-bottom:calc(var(--u)*3);border-bottom:calc(var(--u)*1) solid rgba(201,163,83,.35)}\n.mk-sec small{font-size:calc(var(--u)*18);font-weight:500;color:#b7a882;letter-spacing:0;white-space:nowrap}\n.grn{color:#8ee39a}\n.gold{color:#ffe08a}\n.red{color:#ff9d7a}\n\n.mk-hero{position:relative;border-radius:calc(var(--u)*8);padding:calc(var(--u)*9) calc(var(--u)*11) calc(var(--u)*10);\n  border:calc(var(--u)*1.4) solid rgba(226,192,126,.78);\n  background-image:radial-gradient(120% 100% at 0% 0%, rgba(255,214,130,.18), rgba(0,0,0,0) 56%), linear-gradient(180deg, rgba(56,42,26,.97), rgba(14,20,32,.98));\n  box-shadow:inset 0 0 0 calc(var(--u)*1) rgba(4,7,14,.85), 0 calc(var(--u)*5) calc(var(--u)*14) rgba(0,0,0,.45);\n  margin-bottom:calc(var(--u)*2);}\n.mk-hero-top{display:flex;justify-content:space-between;align-items:flex-start;gap:calc(var(--u)*10)}\n.mk-kicker{font-size:calc(var(--u)*21);color:#cdb98c;letter-spacing:calc(var(--u)*.6);font-weight:600}\n.mk-lv{display:flex;align-items:baseline;flex-wrap:nowrap;gap:calc(var(--u)*5);line-height:1.15;margin-top:calc(var(--u)*1);min-width:0}\n.mk-lv b{font-size:calc(var(--u)*34);font-weight:800;color:#ffe08a;text-shadow:0 calc(var(--u)*2) calc(var(--u)*3) rgba(0,0,0,.6);white-space:nowrap}\n.mk-lv span{font-size:calc(var(--u)*22);font-weight:800;color:#fff1c8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}\n.mk-lv em{font-style:normal;font-size:calc(var(--u)*19);color:#b7a882;font-weight:600;white-space:nowrap;flex:0 0 auto}\n.mk-hero-r{text-align:right}\n.mk-goldchip{display:inline-flex;align-items:center;gap:calc(var(--u)*5);padding:calc(var(--u)*3) calc(var(--u)*9) calc(var(--u)*3) calc(var(--u)*5);\n  border-radius:calc(var(--u)*20);border:calc(var(--u)*1.2) solid rgba(226,192,126,.6);background:rgba(8,12,22,.62)}\n.mk-goldchip img{width:calc(var(--u)*28);height:calc(var(--u)*28);image-rendering:pixelated}\n.mk-goldchip b{font-size:calc(var(--u)*27);color:#ffe08a}\n.mk-goldchip span{font-size:calc(var(--u)*20);color:#e8d3a4}\n.mk-goldsub{font-size:calc(var(--u)*17);color:#8ee39a;margin-top:calc(var(--u)*3);font-weight:600}\n.mk-track{position:relative;display:flex;margin:calc(var(--u)*10) 0 calc(var(--u)*4)}\n.mk-track .mk-line{position:absolute;left:10%;right:10%;top:calc(var(--u)*17);height:calc(var(--u)*6);border-radius:calc(var(--u)*3);background:#221a0e;box-shadow:inset 0 0 0 calc(var(--u)*1) rgba(201,163,83,.25);overflow:hidden}\n.mk-track .mk-line i{display:block;height:100%;width:60%;background:linear-gradient(90deg,#8a6a2c 0%,#ffd980 85%,#fff3c4 100%);box-shadow:0 0 calc(var(--u)*6) rgba(255,214,130,.8)}\n.mk-node{position:relative;z-index:1;flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*4);min-width:0}\n.mk-dot{width:calc(var(--u)*40);height:calc(var(--u)*40);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:calc(var(--u)*20);font-weight:800;line-height:1}\n.mk-node.done .mk-dot{background:radial-gradient(circle at 38% 32%, #ffe9a8 0%, #c9973c 58%, #6a4716 100%);color:#3a2206;border:calc(var(--u)*1.4) solid #ffe6ab}\n.mk-node.cur .mk-dot{background:radial-gradient(circle at 38% 32%, #fffbe2 0%, #ffd05c 50%, #a86c18 100%);color:#3a1c04;border:calc(var(--u)*1.6) solid #fff1c0;box-shadow:0 0 0 calc(var(--u)*3) rgba(255,214,130,.25),0 0 calc(var(--u)*14) rgba(255,206,110,.9)}\n.mk-node.next .mk-dot{background:#13203a;color:#ffe08a;border:calc(var(--u)*1.8) solid #ffd980;box-shadow:0 0 calc(var(--u)*8) rgba(255,205,110,.45)}\n.mk-node.lock .mk-dot{background:#0d1626;color:#7d745f;border:calc(var(--u)*1.4) solid rgba(201,163,83,.45)}\n.mk-nl{font-size:calc(var(--u)*16.5);color:#a99a76;white-space:nowrap;letter-spacing:calc(var(--u)*-.2)}\n.mk-node.cur .mk-nl{color:#ffe08a;font-weight:800}\n.mk-node.next .mk-nl{color:#e9cd93;font-weight:700}\n.mk-trackcap{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:calc(var(--u)*2) calc(var(--u)*10);font-size:calc(var(--u)*20);color:#cbbd97;margin-bottom:calc(var(--u)*8)}\n.mk-trackcap>span{white-space:nowrap}\n.mk-trackcap b{color:#ffe08a;font-size:calc(var(--u)*22)}\n.mk-hstats{display:grid;grid-template-columns:repeat(4,1fr);gap:calc(var(--u)*6);margin-bottom:calc(var(--u)*7)}\n.mk-hstats>div{padding:calc(var(--u)*4) calc(var(--u)*4);border-radius:calc(var(--u)*5);background:rgba(6,12,22,.55);border:calc(var(--u)*1) solid rgba(201,163,83,.28);text-align:center}\n.mk-hstats small{display:block;font-size:calc(var(--u)*16.5);color:#b7a882;white-space:nowrap}\n.mk-hstats b{display:block;font-size:calc(var(--u)*23);color:#ffe6ab;margin-top:calc(var(--u)*1);white-space:nowrap}\n.mk-bigbtn{display:block;width:100%;margin:0;padding:calc(var(--u)*7) calc(var(--u)*10);border-radius:calc(var(--u)*7);font-family:inherit;text-align:center;cursor:pointer}\n.mk-bigbtn.gold{border:calc(var(--u)*1.8) solid #ffe6ab;background:linear-gradient(180deg,#f7d488 0%,#d79a3c 45%,#7a4a14 100%);color:#2a1504;box-shadow:inset 0 calc(var(--u)*1.6) 0 rgba(255,250,220,.55), 0 calc(var(--u)*3) calc(var(--u)*8) rgba(0,0,0,.5), 0 0 calc(var(--u)*12) rgba(255,205,110,.35)}\n.mk-bb-main{display:block;font-size:calc(var(--u)*29);font-weight:800;line-height:1.15}\n.mk-bb-sub{display:block;font-size:calc(var(--u)*17.5);font-weight:600;color:#4a2a08;margin-top:calc(var(--u)*2);white-space:nowrap}\n.mk-unl{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*7);margin-bottom:calc(var(--u)*2)}\n.mk-uc{position:relative;display:flex;flex-direction:column;gap:calc(var(--u)*4);padding:calc(var(--u)*6) calc(var(--u)*7);\n  border-radius:calc(var(--u)*6);border:calc(var(--u)*1.2) solid rgba(201,163,83,.42);background:linear-gradient(180deg,rgba(30,26,22,.92),rgba(10,14,24,.95));overflow:hidden}\n.mk-uc.cur{border-color:rgba(255,214,130,.8);box-shadow:0 0 calc(var(--u)*10) rgba(255,205,110,.16) inset, 0 0 calc(var(--u)*8) rgba(255,205,110,.14)}\n.mk-uc.lock{opacity:.9}\n.mk-uch{display:flex;align-items:center;justify-content:space-between;gap:calc(var(--u)*6)}\n.mk-ulv{font-size:calc(var(--u)*15);font-weight:800;padding:calc(var(--u)*1) calc(var(--u)*5);border-radius:calc(var(--u)*4);border:calc(var(--u)*1) solid currentColor;white-space:nowrap;line-height:1.35}\n.mk-uc.cur .mk-ulv{color:#ffe08a;background:rgba(96,64,16,.55)}\n.mk-uc.lock .mk-ulv{color:#b5a47c;background:rgba(12,16,26,.5)}\n.mk-utag{font-size:calc(var(--u)*15);font-weight:700;letter-spacing:calc(var(--u)*.3);white-space:nowrap}\n.mk-utag.cannon{color:#ffb07a}\n.mk-utag.fig{color:#8fd9ff}\n.mk-utag.goods{color:#8ee39a}\n.mk-ubody{display:flex;align-items:center;gap:calc(var(--u)*8)}\n.mk-uic{flex:0 0 auto;width:calc(var(--u)*66);height:calc(var(--u)*66);border-radius:calc(var(--u)*8);display:flex;align-items:center;justify-content:center;\n  background:radial-gradient(circle at 42% 34%, #2c4a74 0%, #122340 58%, #08101e 100%);border:calc(var(--u)*1.4) solid rgba(226,192,126,.65);box-shadow:inset 0 0 calc(var(--u)*8) rgba(0,0,0,.6)}\n.mk-uic img{width:calc(var(--u)*58);height:calc(var(--u)*58);object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 calc(var(--u)*2) calc(var(--u)*2) rgba(0,0,0,.6))}\n.mk-ut{min-width:0;display:flex;flex-direction:column;gap:calc(var(--u)*1)}\n.mk-ut b{font-size:calc(var(--u)*21);color:#ffe6ab;line-height:1.2;white-space:nowrap}\n.mk-ut em{font-style:normal;font-size:calc(var(--u)*15);color:#cbbd97;line-height:1.3;white-space:normal}\n.mk-div{border-radius:calc(var(--u)*7);border:calc(var(--u)*1.3) solid rgba(201,163,83,.5);background:linear-gradient(180deg,rgba(20,32,52,.88),rgba(8,12,22,.94));\n  padding:calc(var(--u)*7) calc(var(--u)*10);display:flex;align-items:center;gap:calc(var(--u)*10);margin-top:calc(var(--u)*7)}\n.mk-div-l{flex:0 0 auto;text-align:center;padding-right:calc(var(--u)*10);border-right:calc(var(--u)*1) solid rgba(201,163,83,.3)}\n.mk-div-l small{display:block;font-size:calc(var(--u)*17);color:#cbbd97;white-space:nowrap}\n.mk-div-l b{display:block;font-size:calc(var(--u)*40);color:#ffe08a;line-height:1.1}\n.mk-div-r{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:calc(var(--u)*5)}\n.mk-divbar{width:100%;height:calc(var(--u)*13);border-radius:calc(var(--u)*6);background:#0d1626;border:calc(var(--u)*1) solid rgba(201,163,83,.4);overflow:hidden}\n.mk-divbar i{display:block;height:100%;background:linear-gradient(90deg,#a8742a,#ffe08a);box-shadow:0 0 calc(var(--u)*6) rgba(255,214,130,.7)}\n.mk-divtx{font-size:calc(var(--u)*17);color:#d9c9a3;line-height:1.35;white-space:normal}\n.mk-divtx b{color:#ffe08a}\n.mk-divtx .mk-divnext{display:block;font-size:calc(var(--u)*15.5);color:#b7a882}\n.mk-hint{font-size:calc(var(--u)*17.5);line-height:1.35;color:#cbbd97;background:rgba(61,44,22,.35);border-left:calc(var(--u)*3) solid rgba(226,192,126,.6);padding:calc(var(--u)*4) calc(var(--u)*8);border-radius:calc(var(--u)*4);margin-bottom:calc(var(--u)*2);white-space:normal;color:#e6d8b4}\n.mk-hint b{color:#ffe08a}\n.mk-px{display:grid;grid-template-columns:1fr auto auto;align-items:center;gap:calc(var(--u)*7);padding:calc(var(--u)*4.5) calc(var(--u)*2);border-bottom:calc(var(--u)*1) solid rgba(201,163,83,.2)}\n.mk-pxl{min-width:0}\n.mk-pxn{font-size:calc(var(--u)*25);font-weight:800;color:#f0e2bf;line-height:1.2;display:flex;align-items:center;gap:calc(var(--u)*5)}\n.mk-tag{font-size:calc(var(--u)*14.5);font-weight:700;padding:0 calc(var(--u)*4);border-radius:calc(var(--u)*3);border:calc(var(--u)*1) solid currentColor;line-height:1.4;white-space:nowrap}\n.mk-tag.sp{color:#8ee39a}\n.mk-tag.dm{color:#ffc46a}\n.mk-pxs{font-size:calc(var(--u)*16);color:#b7a882;line-height:1.3;margin-top:calc(var(--u)*1);white-space:nowrap}\n.mk-spark{width:calc(var(--u)*104);height:calc(var(--u)*38);display:block}\n.mk-pxr{text-align:right;line-height:1.15}\n.mk-price{font-size:calc(var(--u)*28);color:#ffe08a;font-weight:800;white-space:nowrap}\n.mk-price span{font-size:calc(var(--u)*17);color:#b3a480;font-weight:600;margin-left:calc(var(--u)*1)}\n.mk-bdg{display:inline-block;font-size:calc(var(--u)*16.5);font-weight:800;padding:calc(var(--u)*1) calc(var(--u)*6);border-radius:calc(var(--u)*4);border:calc(var(--u)*1.2) solid currentColor;white-space:nowrap;margin-top:calc(var(--u)*2)}\n.mk-bdg.up{color:#ffe08a;background:rgba(255,214,130,.14);box-shadow:0 0 calc(var(--u)*6) rgba(255,205,110,.25)}\n.mk-bdg.up2{color:#8ee39a;background:rgba(142,227,154,.10)}\n.mk-bdg.dn{color:#ff7a66;background:rgba(255,110,90,.14)}\n.mk-bdg.dn2{color:#ffb07a;background:rgba(255,150,110,.10)}\n.mk-leg{display:flex;flex-wrap:wrap;gap:calc(var(--u)*3) calc(var(--u)*8);margin-top:calc(var(--u)*6);font-size:calc(var(--u)*16.5);color:#e2d3ae;white-space:nowrap}\n.mk-leg b.mut{color:#d9c9a3}\n.mk-leg b{font-weight:800}\n.mk-leg b.up{color:#ffe08a}.mk-leg b.up2{color:#8ee39a}.mk-leg b.dn{color:#ff7a66}.mk-leg b.dn2{color:#ffb07a}.mk-leg b.mut{color:#a99a76}\n.mk-footnote{font-size:calc(var(--u)*16);color:#8a7b58;line-height:1.4;margin-top:calc(var(--u)*5)}\n\n\n#modalBody.up-sheet{padding:calc(var(--u)*18) calc(var(--u)*18) calc(var(--u)*74)}\n.mk-tabs{display:flex;gap:calc(var(--u)*5);margin-bottom:calc(var(--u)*9)}\n.mk-tabs .trtab{font-size:calc(var(--u)*25)}\n.mk-sec{display:flex;align-items:baseline;justify-content:space-between;gap:calc(var(--u)*8);font-size:calc(var(--u)*26);font-weight:800;color:#e9cd93;letter-spacing:calc(var(--u)*.3);margin:calc(var(--u)*8) 0 calc(var(--u)*5);padding-bottom:calc(var(--u)*3);border-bottom:calc(var(--u)*1) solid rgba(201,163,83,.35)}\n.mk-sec small{font-size:calc(var(--u)*18);font-weight:500;color:#b7a882;letter-spacing:0;white-space:nowrap}\n.grn{color:#8ee39a}\n.gold{color:#ffe08a}\n.red{color:#ff9d7a}\n\n.mk-bsum{display:grid;grid-template-columns:repeat(4,1fr);gap:calc(var(--u)*6);margin-bottom:calc(var(--u)*8)}\n.mk-bsum>div{padding:calc(var(--u)*6) calc(var(--u)*4);border-radius:calc(var(--u)*6);background:rgba(6,12,22,.55);border:calc(var(--u)*1) solid rgba(201,163,83,.32);text-align:center}\n.mk-bsum small{display:block;font-size:calc(var(--u)*17);color:#b7a882;white-space:nowrap}\n.mk-bsum b{display:block;font-size:calc(var(--u)*24);color:#ffe6ab;margin-top:calc(var(--u)*1);white-space:nowrap}\n.mk-rtabs{display:flex;gap:calc(var(--u)*4);margin-bottom:calc(var(--u)*7)}\n.mk-rtab{flex:1 1 0;min-width:0;height:calc(var(--u)*40);border-radius:calc(var(--u)*5);border:calc(var(--u)*1.2) solid rgba(201,163,83,.5);background:linear-gradient(180deg,rgba(43,54,82,.92),rgba(15,22,38,.95));color:#d6c69c;font-family:inherit;font-weight:700;font-size:calc(var(--u)*18);line-height:1;white-space:nowrap;padding:0}\n.mk-rtab.on{border-color:#ffe08a;color:#fff1c8;background:linear-gradient(180deg,rgba(120,84,44,.95),rgba(46,32,18,.96));box-shadow:0 0 calc(var(--u)*8) rgba(255,205,110,.3)}\n.mk-rtab i{font-style:normal;font-size:calc(var(--u)*14);color:#ffd980;margin-left:calc(var(--u)*2)}\n.mk-bnote{font-size:calc(var(--u)*16.5);color:#a99a76;line-height:1.4;margin-bottom:calc(var(--u)*7);padding-left:calc(var(--u)*7);border-left:calc(var(--u)*2.5) solid rgba(226,192,126,.5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.pcard.mk-poster{position:relative;margin-bottom:calc(var(--u)*8);padding:calc(var(--u)*9) calc(var(--u)*10);border-radius:calc(var(--u)*7);border:calc(var(--u)*1.6) solid rgba(138,106,44,.95);\n  background-image:radial-gradient(120% 90% at 20% 0%, rgba(255,246,220,.55), rgba(255,255,255,0) 55%), linear-gradient(180deg,#f8eed4 0%,#ecdbb4 55%,#d8c096 100%);\n  box-shadow:inset 0 0 0 calc(var(--u)*1.5) rgba(255,255,255,.3), inset 0 0 calc(var(--u)*16) rgba(120,84,30,.28), 0 calc(var(--u)*4) calc(var(--u)*10) rgba(0,0,0,.45);color:#33240e;filter:none}\n.mk-ph{display:flex;gap:calc(var(--u)*10)}\n.mk-ptbox{position:relative;flex:0 0 auto;width:calc(var(--u)*132);height:calc(var(--u)*176);border-radius:calc(var(--u)*5);overflow:hidden;\n  border:calc(var(--u)*2.2) solid #6b4a1c;box-shadow:inset 0 0 0 calc(var(--u)*1.4) #e8c87a, 0 calc(var(--u)*2) calc(var(--u)*5) rgba(0,0,0,.35);background:#0a1220}\n.mk-ptbox img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;image-rendering:pixelated}\n.mk-ptbox::after{content:\"\";position:absolute;inset:0;box-shadow:inset 0 0 0 calc(var(--u)*1.4) rgba(255,225,150,.75), inset 0 0 calc(var(--u)*14) rgba(0,0,0,.45);pointer-events:none}\n.mk-stamp{position:absolute;left:calc(var(--u)*6);top:calc(var(--u)*6);padding:calc(var(--u)*1) calc(var(--u)*5);font-size:calc(var(--u)*15);font-weight:900;letter-spacing:calc(var(--u)*1);color:#ffd9c8;background:rgba(140,26,20,.86);border:calc(var(--u)*1.2) solid rgba(255,210,190,.75);border-radius:calc(var(--u)*3);transform:rotate(-7deg);text-shadow:0 1px 0 rgba(0,0,0,.5)}\n.mk-star{position:absolute;left:0;right:0;bottom:0;text-align:center;padding:calc(var(--u)*2) 0 calc(var(--u)*3);font-size:calc(var(--u)*17);letter-spacing:calc(var(--u)*1.4);color:#ffe08a;background:linear-gradient(180deg,rgba(6,10,18,0),rgba(6,10,18,.82) 55%);text-shadow:0 1px 2px #000}\n.mk-pm{flex:1 1 auto;min-width:0;display:flex;flex-direction:column}\n.mk-epi{font-size:calc(var(--u)*22);font-weight:800;color:#7c2418;line-height:1.15;letter-spacing:calc(var(--u)*.4)}\n.mk-pnm{display:flex;align-items:baseline;gap:calc(var(--u)*6);font-size:calc(var(--u)*31);font-weight:900;color:#2a1a06;line-height:1.15;letter-spacing:calc(var(--u)*.4);white-space:nowrap}\n.mk-pnm i{font-style:normal;font-size:calc(var(--u)*15);font-weight:600;color:#7a6238;letter-spacing:0}\n.mk-pb{display:flex;align-items:baseline;gap:calc(var(--u)*5);margin:calc(var(--u)*3) 0 calc(var(--u)*2);padding-bottom:calc(var(--u)*3);border-bottom:calc(var(--u)*1) dashed rgba(138,106,44,.55)}\n.mk-pb small{font-size:calc(var(--u)*17);color:#6f5729;font-weight:700}\n.mk-pb b{font-size:calc(var(--u)*34);font-weight:900;color:#8a1f1a;line-height:1;letter-spacing:calc(var(--u)*.3)}\n.mk-pb span{font-size:calc(var(--u)*18);color:#8a1f1a;font-weight:800}\n.mk-prow{display:flex;gap:calc(var(--u)*6);font-size:calc(var(--u)*16.5);line-height:1.4;color:#4a3818}\n.mk-prow span{flex:0 0 auto;color:#6f5729;font-weight:700;min-width:calc(var(--u)*58)}\n.mk-prow b{font-weight:700;color:#33240e}\n.mk-pfoot{display:flex;align-items:center;gap:calc(var(--u)*8);margin-top:calc(var(--u)*5);padding-top:calc(var(--u)*5);border-top:calc(var(--u)*1.2) solid rgba(138,106,44,.45)}\n.mk-rw{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:calc(var(--u)*7)}\n.mk-rw-ic{flex:0 0 auto;width:calc(var(--u)*52);height:calc(var(--u)*52);border-radius:calc(var(--u)*6);background:radial-gradient(circle at 42% 34%, #334f7e 0%, #14243f 58%, #080f1c 100%);border:calc(var(--u)*1.4) solid #8a6a2c;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 calc(var(--u)*8) rgba(0,0,0,.6)}\n.mk-rw-ic img{width:calc(var(--u)*45);height:calc(var(--u)*45);object-fit:contain;image-rendering:pixelated}\n.mk-rw-t{min-width:0;display:flex;flex-direction:column;line-height:1.25}\n.mk-rw-t small{font-size:calc(var(--u)*15);color:#8a2a12;font-weight:800;letter-spacing:calc(var(--u)*.4)}\n.mk-rw-t b{font-size:calc(var(--u)*21);color:#2a1a06;font-weight:900;white-space:nowrap}\n.mk-rw-t em{font-style:normal;font-size:calc(var(--u)*14.5);color:#4a3818;white-space:nowrap}\n.mk-pbtns{flex:0 0 auto;display:flex;flex-direction:column;gap:calc(var(--u)*4)}\n.mk-pb1{height:calc(var(--u)*33);padding:0 calc(var(--u)*9);border-radius:calc(var(--u)*5);border:calc(var(--u)*1.2) solid #e8b060;background:linear-gradient(180deg,#8d1f24,#59100f 55%,#2a0705);color:#ffe9b8;font-family:inherit;font-weight:800;font-size:calc(var(--u)*18);white-space:nowrap;line-height:1}\n.mk-pb2{height:calc(var(--u)*30);padding:0 calc(var(--u)*9);border-radius:calc(var(--u)*5);border:calc(var(--u)*1.2) solid rgba(138,106,44,.8);background:linear-gradient(180deg,#f0dfb8,#d2b886);color:#3a2608;font-family:inherit;font-weight:700;font-size:calc(var(--u)*16);white-space:nowrap;line-height:1}\n.mk-pb2.dis{opacity:.62}\n.mk-pstate{position:absolute;right:calc(var(--u)*-4);top:calc(var(--u)*10);padding:calc(var(--u)*2) calc(var(--u)*10);font-size:calc(var(--u)*15);font-weight:800;color:#fff1c8;white-space:nowrap;\n  background:linear-gradient(180deg,#8a6a2c,#4a3412);border:calc(var(--u)*1.2) solid #e8c87a;border-radius:calc(var(--u)*4) 0 0 calc(var(--u)*4);box-shadow:0 calc(var(--u)*2) calc(var(--u)*5) rgba(0,0,0,.35)}\n.mk-pstate.done{background:linear-gradient(180deg,#2f7a4a,#163a22);border-color:#8ee39a;color:#eafff0}\n.mk-poster.done .mk-ptbox img{filter:grayscale(.85) brightness(.82)}\n.mk-poster.done{filter:saturate(.88) brightness(.96)}\n.mk-solved{position:absolute;left:50%;top:52%;transform:translate(-50%,-50%) rotate(-10deg);padding:calc(var(--u)*1) calc(var(--u)*9);border:calc(var(--u)*2.6) double rgba(150,28,22,.86);border-radius:calc(var(--u)*5);\n  font-size:calc(var(--u)*25);font-weight:900;letter-spacing:calc(var(--u)*1.5);color:rgba(150,28,22,.9);background:rgba(255,244,220,.62);white-space:nowrap;pointer-events:none}\n.mk-mini-h{display:flex;justify-content:space-between;align-items:baseline;font-size:calc(var(--u)*21);font-weight:800;color:#e9cd93;margin:calc(var(--u)*3) 0 calc(var(--u)*5)}\n.mk-mini-h small{font-size:calc(var(--u)*16);font-weight:500;color:#b7a882}\n.mk-mini{display:flex;align-items:center;gap:calc(var(--u)*8);padding:calc(var(--u)*3) calc(var(--u)*6);border-radius:calc(var(--u)*6);border:calc(var(--u)*1) solid rgba(201,163,83,.3);background:rgba(8,12,22,.55);margin-bottom:calc(var(--u)*5)}\n.mk-mini-pt{width:calc(var(--u)*38);height:calc(var(--u)*50);border-radius:calc(var(--u)*4);overflow:hidden;border:calc(var(--u)*1.4) solid #8a6a2c;background:#0a1220;flex:0 0 auto}\n.mk-mini-pt img{width:100%;height:100%;object-fit:cover;image-rendering:pixelated}\n.mk-mini-t{flex:1 1 auto;min-width:0;line-height:1.25}\n.mk-mini-t b{display:block;font-size:calc(var(--u)*21);color:#ffe6ab;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.mk-mini-t small{display:block;font-size:calc(var(--u)*15.5);color:#b7a882;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.mk-mini-r{flex:0 0 auto;display:flex;align-items:center;gap:calc(var(--u)*6);text-align:right}\n.mk-mini-ic{width:calc(var(--u)*34);height:calc(var(--u)*34);border-radius:calc(var(--u)*5);background:radial-gradient(circle at 42% 34%, #2c4a74 0%, #122340 58%, #08101e 100%);border:calc(var(--u)*1.2) solid rgba(226,192,126,.6);display:flex;align-items:center;justify-content:center}\n.mk-mini-ic img{width:calc(var(--u)*28);height:calc(var(--u)*28);object-fit:contain;image-rendering:pixelated}\n.mk-mini-r b{display:block;font-size:calc(var(--u)*21);color:#ffe08a;white-space:nowrap}\n.mk-mini-r em{display:block;font-style:normal;font-size:calc(var(--u)*14.5);color:#b7a882;white-space:nowrap}\n\n\n#modalBody.up-sheet{padding:calc(var(--u)*18) calc(var(--u)*18) calc(var(--u)*74)}\n.mk-tabs{display:flex;gap:calc(var(--u)*5);margin-bottom:calc(var(--u)*9)}\n.mk-tabs .trtab{font-size:calc(var(--u)*25)}\n.mk-sec{display:flex;align-items:baseline;justify-content:space-between;gap:calc(var(--u)*8);font-size:calc(var(--u)*26);font-weight:800;color:#e9cd93;letter-spacing:calc(var(--u)*.3);margin:calc(var(--u)*8) 0 calc(var(--u)*5);padding-bottom:calc(var(--u)*3);border-bottom:calc(var(--u)*1) solid rgba(201,163,83,.35)}\n.mk-sec small{font-size:calc(var(--u)*18);font-weight:500;color:#b7a882;letter-spacing:0;white-space:nowrap}\n.grn{color:#8ee39a}\n.gold{color:#ffe08a}\n.red{color:#ff9d7a}\n\n#modalBody .mk-set .row{font-size:calc(var(--u)*22)}\n#modalBody .mk-set .row .btn.tiny{min-width:calc(var(--u)*104);height:calc(var(--u)*44)}\n.mk-chip{font-size:calc(var(--u)*17);font-weight:700;color:#8ee39a;border:calc(var(--u)*1.2) solid rgba(142,227,154,.7);border-radius:calc(var(--u)*12);padding:calc(var(--u)*2) calc(var(--u)*8);background:rgba(30,70,40,.35);white-space:nowrap}\n.mk-savecard{border-radius:calc(var(--u)*8);margin-bottom:calc(var(--u)*2);border:calc(var(--u)*1.4) solid rgba(226,192,126,.7);\n  background-image:radial-gradient(120% 100% at 0% 0%, rgba(255,214,130,.14), rgba(0,0,0,0) 56%), linear-gradient(180deg,rgba(48,38,24,.96),rgba(12,18,30,.97));\n  padding:calc(var(--u)*10) calc(var(--u)*12);box-shadow:inset 0 0 0 calc(var(--u)*1) rgba(4,7,14,.85), 0 calc(var(--u)*4) calc(var(--u)*12) rgba(0,0,0,.45)}\n.mk-sh{display:flex;justify-content:space-between;align-items:center;gap:calc(var(--u)*8);padding-bottom:calc(var(--u)*7);border-bottom:calc(var(--u)*1) solid rgba(201,163,83,.3)}\n.mk-sh small{display:block;font-size:calc(var(--u)*18);color:#cbbd97}\n.mk-sh b{display:block;font-size:calc(var(--u)*32);color:#ffe08a;line-height:1.15;font-variant-numeric:tabular-nums}\n.mk-sgrid{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*6) calc(var(--u)*10);margin-top:calc(var(--u)*8)}\n.mk-sgrid>div{padding:calc(var(--u)*7) calc(var(--u)*8);border-radius:calc(var(--u)*5);background:rgba(6,12,22,.5);border:calc(var(--u)*1) solid rgba(201,163,83,.25)}\n.mk-sgrid small{display:block;font-size:calc(var(--u)*16.5);color:#b7a882}\n.mk-sgrid b{display:block;font-size:calc(var(--u)*21);color:#ffe6ab;white-space:nowrap}\n.mk-sbwrap{display:flex;flex-direction:column;gap:calc(var(--u)*8);margin-top:calc(var(--u)*10)}\n.mk-sbtn{display:flex;align-items:center;gap:calc(var(--u)*11);width:100%;margin:0;padding:calc(var(--u)*12) calc(var(--u)*13);border-radius:calc(var(--u)*8);font-family:inherit;text-align:left;cursor:pointer}\n.mk-sbtn.gold{border:calc(var(--u)*1.8) solid #ffe6ab;background:linear-gradient(180deg,#f7d488 0%,#d79a3c 45%,#7a4a14 100%);color:#2a1504;box-shadow:inset 0 calc(var(--u)*1.6) 0 rgba(255,250,220,.55),0 calc(var(--u)*3) calc(var(--u)*8) rgba(0,0,0,.5),0 0 calc(var(--u)*12) rgba(255,205,110,.3)}\n.mk-sbtn.blue{border:calc(var(--u)*1.6) solid #8fb6ec;background:linear-gradient(180deg,#3f66a8 0%,#203d70 48%,#101f3c 100%);color:#eaf2ff;box-shadow:inset 0 calc(var(--u)*1.4) 0 rgba(220,235,255,.35),0 calc(var(--u)*3) calc(var(--u)*8) rgba(0,0,0,.5)}\n.mk-sic{flex:0 0 auto;width:calc(var(--u)*62);height:calc(var(--u)*62);border-radius:calc(var(--u)*7);display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.24);border:calc(var(--u)*1.2) solid rgba(255,255,255,.35)}\n.mk-sic svg,.mk-sic img{width:calc(var(--u)*50);height:calc(var(--u)*50);display:block;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 calc(var(--u)*1.5) calc(var(--u)*2) rgba(0,0,0,.55))}\n.mk-stx{display:flex;flex-direction:column;line-height:1.2;min-width:0}\n.mk-stx b{font-size:calc(var(--u)*27);font-weight:800;white-space:nowrap}\n.mk-stx small{font-size:calc(var(--u)*17);font-weight:600;opacity:.82;white-space:nowrap;margin-top:calc(var(--u)*2)}\n.mk-fleet{display:flex;align-items:flex-end;gap:calc(var(--u)*10);height:calc(var(--u)*46)}\n.mk-fleet img{height:calc(var(--u)*46);width:auto;image-rendering:pixelated;filter:drop-shadow(0 calc(var(--u)*1) calc(var(--u)*2) rgba(0,0,0,.6))}\n.mk-sgrid .mk-coin{width:calc(var(--u)*28);height:calc(var(--u)*28);image-rendering:pixelated;vertical-align:calc(var(--u)*-4);margin-right:calc(var(--u)*4)}\n.mk-sgrid .mk-sub{display:block;font-style:normal;font-size:calc(var(--u)*15.5);color:#cbbd97;margin-top:calc(var(--u)*2);white-space:nowrap}\n.mk-sgrid .mk-sub:first-of-type{margin-top:calc(var(--u)*1)}\n.mk-sincl{font-size:calc(var(--u)*16);color:#a99a76;margin-top:calc(var(--u)*7);padding-top:calc(var(--u)*6);border-top:calc(var(--u)*1) dashed rgba(201,163,83,.35);white-space:nowrap}\n.mk-snote{font-size:calc(var(--u)*18.5);color:#b7a882;line-height:1.55;margin-top:calc(var(--u)*10)}\n.mk-copy{text-align:center;margin-top:calc(var(--u)*8);font-size:calc(var(--u)*15);color:#8a7b58}\n.mk-close{margin-top:calc(var(--u)*8)}\n\n\n#duelUp{position:absolute;inset:0;z-index:95;overflow:hidden;font-family:\"Hahmlet\",\"HudSerif\",\"Noto Serif KR\",serif;color:#f6e9c8}\n#duelUp .mkd-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;image-rendering:pixelated;display:block}\n#duelUp .mkd-shade{position:absolute;inset:0;background:\n  linear-gradient(180deg, rgba(4,7,14,.86) 0%, rgba(4,7,14,.34) 15%, rgba(4,7,14,0) 27%, rgba(4,7,14,0) 78%, rgba(4,7,14,.7) 90%, rgba(4,7,14,.92) 100%),\n  radial-gradient(72% 42% at 50% 48%, rgba(4,7,14,0) 42%, rgba(4,7,14,.5) 100%)}\n#duelUp .mkd-top{position:absolute;left:calc(var(--u)*10);right:calc(var(--u)*10);top:calc(var(--u)*10);display:flex;align-items:stretch;gap:calc(var(--u)*5)}\n#duelUp .mkd-side{flex:1 1 0;min-width:0;border-radius:calc(var(--u)*8);border:calc(var(--u)*1.6) solid rgba(214,180,116,.92);\n  background-image:linear-gradient(180deg, rgba(70,42,26,.96) 0%, rgba(14,22,38,.97) 64%, rgba(8,12,22,.98) 100%);\n  box-shadow:inset 0 0 0 calc(var(--u)*1) rgba(4,7,14,.85), 0 calc(var(--u)*4) calc(var(--u)*12) rgba(0,0,0,.6);padding:calc(var(--u)*6) calc(var(--u)*8)}\n#duelUp .mkd-head{display:flex;align-items:center;gap:calc(var(--u)*7);margin-bottom:calc(var(--u)*3)}\n#duelUp .mkd-face{flex:0 0 auto;width:calc(var(--u)*42);height:calc(var(--u)*54);border-radius:calc(var(--u)*4);overflow:hidden;border:calc(var(--u)*1.6) solid #d8b268;background:#0a1120;box-shadow:0 0 calc(var(--u)*6) rgba(0,0,0,.6)}\n#duelUp .mkd-face img{width:100%;height:100%;object-fit:cover;image-rendering:pixelated}\n#duelUp .mkd-who{flex:1 1 auto;min-width:0;line-height:1.15}\n#duelUp .mkd-who small{display:block;font-size:calc(var(--u)*15);color:#c8b78d;letter-spacing:calc(var(--u)*.3);white-space:nowrap}\n#duelUp .mkd-who b{display:block;font-size:calc(var(--u)*20);font-weight:800;color:#fff1c8;white-space:nowrap}\n#duelUp .mkd-tag{flex:0 0 auto;align-self:flex-start;font-size:calc(var(--u)*14.5);font-weight:800;padding:calc(var(--u)*2) calc(var(--u)*5);border-radius:calc(var(--u)*4);white-space:nowrap;background:linear-gradient(180deg,#2b4f96,#16305e);color:#e8f1ff;border:calc(var(--u)*1.2) solid #6a8fd0}\n#duelUp .mkd-tag.red{background:linear-gradient(180deg,#8e1f1f,#4d0c0c);color:#ffe4e4;border-color:#c25a4a}\n#duelUp .mkd-bar{display:flex;align-items:center;gap:calc(var(--u)*5);margin-top:calc(var(--u)*4)}\n#duelUp .mkd-bar span{flex:0 0 auto;font-size:calc(var(--u)*16);font-weight:700;color:#e8d9b4;width:calc(var(--u)*30)}\n#duelUp .mkd-bar b{flex:0 0 auto;font-size:calc(var(--u)*19);font-weight:800;color:#ffe6ab;width:calc(var(--u)*36);text-align:right;font-variant-numeric:tabular-nums}\n#duelUp .mkd-tr{flex:1 1 auto;height:calc(var(--u)*16);border-radius:calc(var(--u)*4);background:#0b1220;border:calc(var(--u)*1.2) solid #3a2f18;overflow:hidden;box-shadow:inset 0 calc(var(--u)*2) calc(var(--u)*3) rgba(0,0,0,.6)}\n#duelUp .mkd-tr i{display:block;height:100%;border-radius:calc(var(--u)*2)}\n#duelUp .mkd-bar.hp .mkd-tr i{background:linear-gradient(180deg,#b6ffbe,#39b356 55%,#1c6e32)}\n#duelUp .mkd-bar.hp .mkd-tr i.red{background:linear-gradient(180deg,#ff8a7a,#d3332c 55%,#7a1512)}\n#duelUp .mkd-bar.mo .mkd-tr i{background:linear-gradient(180deg,#fff0b0,#e0aa36 55%,#8a5f14)}\n#duelUp .mkd-bar.mo .mkd-tr i.red{background:linear-gradient(180deg,#ffd0a0,#d9722c 55%,#7a2f10)}\n#duelUp .mkd-mid{flex:0 0 auto;width:calc(var(--u)*104);display:flex;align-items:center;justify-content:center}\n#duelUp .mkd-crest{width:calc(var(--u)*96);height:calc(var(--u)*96);border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;\n  background:radial-gradient(circle at 42% 32%, #3a2c16 0%, #1a140a 68%, #080604 100%);border:calc(var(--u)*2.2) solid #e0b768;\n  box-shadow:0 0 0 calc(var(--u)*2.5) rgba(20,12,4,.9), 0 0 calc(var(--u)*14) rgba(255,200,100,.4), inset 0 0 calc(var(--u)*10) rgba(0,0,0,.8)}\n#duelUp .mkd-crest img{width:calc(var(--u)*32);height:calc(var(--u)*32);image-rendering:pixelated}\n#duelUp .mkd-crest b{font-size:calc(var(--u)*17);color:#ffe6ab;letter-spacing:calc(var(--u)*1)}\n#duelUp .mkd-crest em{font-style:normal;font-size:calc(var(--u)*14);color:#e8b75d}\n#duelUp .mkd-loot{position:absolute;left:calc(var(--u)*12);right:calc(var(--u)*12);top:calc(var(--u)*216);display:flex;align-items:center;gap:calc(var(--u)*9);\n  padding:calc(var(--u)*8) calc(var(--u)*10);border-radius:calc(var(--u)*8);\n  border:calc(var(--u)*1.8) solid #ffd980;\n  background-image:radial-gradient(120% 130% at 0% 0%, rgba(255,220,140,.22), rgba(0,0,0,0) 55%), linear-gradient(180deg, rgba(58,36,16,.97) 0%, rgba(24,20,16,.97) 55%, rgba(10,12,18,.98) 100%);\n  box-shadow:inset 0 0 0 calc(var(--u)*1) rgba(4,7,14,.85), 0 calc(var(--u)*5) calc(var(--u)*16) rgba(0,0,0,.6), 0 0 calc(var(--u)*16) rgba(255,200,100,.28)}\n#duelUp .mkd-lseal{flex:0 0 auto;width:calc(var(--u)*64);height:calc(var(--u)*64);border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;\n  background:radial-gradient(circle at 40% 32%, #e85a44 0%, #a1261c 58%, #5a0f0a 100%);border:calc(var(--u)*2) solid #ffd0a0;\n  box-shadow:0 0 calc(var(--u)*10) rgba(255,120,60,.65), inset 0 0 calc(var(--u)*6) rgba(0,0,0,.45)}\n#duelUp .mkd-lseal span{font-size:calc(var(--u)*22);font-weight:900;color:#fff3d8;letter-spacing:calc(var(--u)*.5)}\n#duelUp .mkd-lseal small{font-size:calc(var(--u)*13);font-weight:700;color:#ffd6b0}\n#duelUp .mkd-lmain{flex:1 1 auto;min-width:0}\n#duelUp .mkd-lt{font-size:calc(var(--u)*21);font-weight:800;color:#ffe08a;letter-spacing:calc(var(--u)*.4);white-space:nowrap}\n#duelUp .mkd-li{display:flex;align-items:center;gap:calc(var(--u)*7);margin-top:calc(var(--u)*4)}\n#duelUp .mkd-liic{flex:0 0 auto;width:calc(var(--u)*46);height:calc(var(--u)*46);border-radius:calc(var(--u)*6);background:radial-gradient(circle at 42% 34%, #334f7e 0%, #14243f 58%, #080f1c 100%);border:calc(var(--u)*1.4) solid #8a6a2c;display:flex;align-items:center;justify-content:center}\n#duelUp .mkd-liic img{width:calc(var(--u)*40);height:calc(var(--u)*40);object-fit:contain;image-rendering:pixelated}\n#duelUp .mkd-li b{font-size:calc(var(--u)*24);font-weight:900;color:#fff1c8;white-space:nowrap}\n#duelUp .mkd-li span{font-size:calc(var(--u)*16.5);font-weight:600;color:#ffe0b0;white-space:nowrap}\n#duelUp .mkd-lside{flex:0 0 auto;text-align:right;display:flex;flex-direction:column;line-height:1.2;padding-left:calc(var(--u)*8);border-left:calc(var(--u)*1) solid rgba(201,163,83,.4)}\n#duelUp .mkd-lside b{font-size:calc(var(--u)*24);font-weight:900;color:#ffe08a;white-space:nowrap}\n#duelUp .mkd-lside span{font-size:calc(var(--u)*18);font-weight:700;color:#8ee39a;white-space:nowrap}\n#duelUp .mkd-lside small{font-size:calc(var(--u)*14);color:#cbbd97;white-space:nowrap}\n#duelUp .mkd-tele{position:absolute;right:calc(var(--u)*48);top:calc(var(--u)*556);display:flex;align-items:center;gap:calc(var(--u)*7);padding:calc(var(--u)*6) calc(var(--u)*12) calc(var(--u)*6) calc(var(--u)*8);border-radius:calc(var(--u)*8);\n  border:calc(var(--u)*1.8) solid #ffb46a;background:linear-gradient(180deg, rgba(120,28,16,.94), rgba(52,12,8,.95));\n  box-shadow:0 0 0 calc(var(--u)*2) rgba(60,14,6,.85), 0 0 calc(var(--u)*18) rgba(255,120,50,.65), inset 0 0 calc(var(--u)*10) rgba(255,160,80,.35)}\n#duelUp .mkd-tele::after{content:\"\";position:absolute;left:50%;bottom:calc(var(--u)*-14);transform:translateX(-50%);border-left:calc(var(--u)*12) solid transparent;border-right:calc(var(--u)*12) solid transparent;border-top:calc(var(--u)*15) solid #ffb46a;filter:drop-shadow(0 calc(var(--u)*2) 0 rgba(60,14,6,.9))}\n#duelUp .mkd-tg-ic{flex:0 0 auto;width:calc(var(--u)*40);height:calc(var(--u)*40);display:flex;align-items:center;justify-content:center;border-radius:50%;background:radial-gradient(circle at 40% 35%, #ffe9a8, #c9341c 60%, #5a1008 100%);border:calc(var(--u)*1.4) solid #ffd0a0}\n#duelUp .mkd-tg-ic img{width:calc(var(--u)*32);height:calc(var(--u)*32);image-rendering:pixelated}\n#duelUp .mkd-tg-tx b{display:block;font-size:calc(var(--u)*24);font-weight:900;color:#fff1c8;line-height:1.1;text-shadow:0 0 calc(var(--u)*6) rgba(255,150,80,.8);white-space:nowrap}\n#duelUp .mkd-tg-tx span{display:block;font-size:calc(var(--u)*16);color:#ffd6b0;font-weight:600;margin-top:calc(var(--u)*1);white-space:nowrap}\n#duelUp .mkd-pips{display:flex;gap:calc(var(--u)*3);margin-top:calc(var(--u)*3)}\n#duelUp .mkd-pips i{display:block;width:calc(var(--u)*18);height:calc(var(--u)*5);border-radius:calc(var(--u)*2);background:rgba(60,14,6,.85);border:calc(var(--u)*1) solid #ffb46a}\n#duelUp .mkd-pips i.on{background:linear-gradient(90deg,#fff1c8,#ffb46a);box-shadow:0 0 calc(var(--u)*5) rgba(255,170,90,.9)}\n#duelUp .mkd-spark{position:absolute;left:calc(var(--u)*345);top:calc(var(--u)*862);width:calc(var(--u)*84);height:calc(var(--u)*84);margin-left:calc(var(--u)*-42);margin-top:calc(var(--u)*-42);pointer-events:none;\n  background:radial-gradient(circle, rgba(255,250,220,.95) 0%, rgba(255,214,120,.7) 18%, rgba(255,150,40,.32) 38%, rgba(255,120,20,0) 70%);mix-blend-mode:screen}\n#duelUp .mkd-spark::before,#duelUp .mkd-spark::after{content:\"\";position:absolute;left:50%;top:50%;width:calc(var(--u)*96);height:calc(var(--u)*4);background:linear-gradient(90deg,rgba(255,240,190,0),rgba(255,250,225,.95),rgba(255,240,190,0));transform:translate(-50%,-50%) rotate(28deg);border-radius:50%}\n#duelUp .mkd-spark::after{transform:translate(-50%,-50%) rotate(-34deg);height:calc(var(--u)*3)}\n#duelUp .mkd-log{position:absolute;left:calc(var(--u)*12);right:calc(var(--u)*12);bottom:calc(var(--u)*176);display:flex;align-items:center;gap:calc(var(--u)*8);\n  padding:calc(var(--u)*7) calc(var(--u)*10);border-radius:calc(var(--u)*7);border:calc(var(--u)*1.4) solid rgba(208,174,110,.85);\n  background:linear-gradient(180deg, rgba(40,52,74,.95), rgba(10,16,28,.97));box-shadow:inset 0 0 0 calc(var(--u)*1) rgba(4,7,14,.8), 0 calc(var(--u)*4) calc(var(--u)*12) rgba(0,0,0,.5)}\n#duelUp .mkd-log b{flex:0 0 auto;font-size:calc(var(--u)*18);font-weight:800;color:#ffe08a;padding:calc(var(--u)*2) calc(var(--u)*6);border-radius:calc(var(--u)*4);border:calc(var(--u)*1.2) solid rgba(255,214,130,.6);background:rgba(90,60,20,.5);white-space:nowrap}\n#duelUp .mkd-log span{font-size:calc(var(--u)*17.5);font-weight:600;color:#e8d9b4;line-height:1.3;white-space:nowrap}\n#duelUp .mkd-log em{font-style:normal;font-weight:800}\n#duelUp .mkd-log em.red{color:#ff9d7a}\n#duelUp .mkd-log em.gold{color:#ffe08a}\n#duelUp .mkd-acts{position:absolute;left:calc(var(--u)*12);right:calc(var(--u)*12);bottom:calc(var(--u)*14);display:flex;gap:calc(var(--u)*8)}\n#duelUp .mkd-act{position:relative;flex:1 1 0;min-width:0;height:calc(var(--u)*148);margin:0;padding:calc(var(--u)*6) calc(var(--u)*4);border-radius:calc(var(--u)*10);\n  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*2);\n  border:calc(var(--u)*2) solid #e0b768;background:linear-gradient(180deg,#6b5426 0%,#3d2f13 52%,#1a1408 100%);color:#ffe6b0;font-family:inherit;cursor:pointer;\n  box-shadow:inset 0 calc(var(--u)*1.6) 0 rgba(255,236,190,.25), 0 calc(var(--u)*4) calc(var(--u)*10) rgba(0,0,0,.6)}\n#duelUp .mkd-act .mkd-ai{width:calc(var(--u)*62);height:calc(var(--u)*62);border-radius:50%;display:flex;align-items:center;justify-content:center;\n  background:radial-gradient(circle at 42% 34%, #4a3a1c 0%, #221a0c 68%, #0a0806 100%);border:calc(var(--u)*1.8) solid #d8b268;box-shadow:inset 0 0 calc(var(--u)*8) rgba(0,0,0,.7)}\n#duelUp .mkd-act .mkd-ai img{width:calc(var(--u)*46);height:calc(var(--u)*46);image-rendering:pixelated;object-fit:contain}\n#duelUp .mkd-act b{font-size:calc(var(--u)*28);font-weight:900;line-height:1.1;color:#fff1c8;letter-spacing:calc(var(--u)*.6)}\n#duelUp .mkd-act small{font-size:calc(var(--u)*15.5);font-weight:700;color:#e8d9b4;white-space:nowrap}\n#duelUp .mkd-act em{font-style:normal;font-size:calc(var(--u)*14.5);font-weight:600;color:#ffd980;white-space:nowrap}\n#duelUp .mkd-act.rec{border-color:#ffe6ab;background:linear-gradient(180deg,#8d1f24 0%,#59100f 52%,#2a0705 100%);box-shadow:inset 0 calc(var(--u)*1.6) 0 rgba(255,220,160,.3), 0 calc(var(--u)*4) calc(var(--u)*10) rgba(0,0,0,.6), 0 0 calc(var(--u)*16) rgba(255,190,80,.75)}\n#duelUp .mkd-act.rec .mkd-ai{border-color:#ffd980}\n#duelUp .mkd-recbadge{position:absolute;top:calc(var(--u)*-13);left:50%;transform:translateX(-50%);padding:calc(var(--u)*2) calc(var(--u)*9);border-radius:calc(var(--u)*10);font-size:calc(var(--u)*15);font-weight:800;color:#3a1c04;background:linear-gradient(180deg,#fff1b8,#ffcf5e);border:calc(var(--u)*1.2) solid #fff6d4;white-space:nowrap;box-shadow:0 0 calc(var(--u)*8) rgba(255,205,110,.7)}\n\n/* ── 2026-12-21 추가 (4대 시스템 실기) ── */\n#modalBody.up-sheet{padding:calc(var(--u)*18) calc(var(--u)*18) calc(var(--u)*74)}\n.up-uc .up-own{display:inline-block;margin-top:calc(var(--u)*2);padding:calc(var(--u)*2) calc(var(--u)*7);border-radius:calc(var(--u)*5);\n  font-family:inherit;font-size:calc(var(--u)*15.5);font-weight:800;line-height:1.3;white-space:nowrap;cursor:pointer;\n  border:calc(var(--u)*1.2) solid #e8b060;background:linear-gradient(180deg,#8d1f24,#59100f 55%,#2a0705);color:#ffe9b8}\n.up-uc .up-own.buy{border-color:#ffe6ab;background:linear-gradient(180deg,#f7d488,#d79a3c 48%,#7a4a14);color:#2a1504}\n.up-uc .up-own.on{border-color:#8ee39a;background:linear-gradient(180deg,#2f7a4a,#163a22);color:#eafff0;cursor:default}\n.up-uc button.up-own{appearance:none}\n.up-uc.lock .up-own{display:none}\n.up-uc .up-ulv{white-space:nowrap}\n.up-gline{display:flex;align-items:center;gap:calc(var(--u)*8);margin-top:calc(var(--u)*7);padding:calc(var(--u)*6) calc(var(--u)*8);border-radius:calc(var(--u)*6);\n  border:calc(var(--u)*1.2) solid rgba(226,192,126,.6);background:rgba(40,28,14,.55);font-size:calc(var(--u)*17);color:#f0e2bf;line-height:1.35}\n.up-gline img{flex:0 0 auto;width:calc(var(--u)*40);height:calc(var(--u)*40);object-fit:contain;image-rendering:pixelated}\n.up-gline b.gold{color:#ffe08a}\n.up-fleetgear{margin:calc(var(--u)*8) 0 calc(var(--u)*2);padding:calc(var(--u)*8) calc(var(--u)*10);border-radius:calc(var(--u)*7);\n  border:calc(var(--u)*1.2) solid rgba(201,163,83,.45);background:linear-gradient(180deg,rgba(30,26,22,.9),rgba(10,14,24,.94))}\n.up-fgh{font-size:calc(var(--u)*20);font-weight:800;color:#e9cd93;margin-bottom:calc(var(--u)*5)}\n.up-fgslot{display:flex;align-items:center;gap:calc(var(--u)*8);padding:calc(var(--u)*4) 0;border-top:calc(var(--u)*1) solid rgba(201,163,83,.2)}\n.up-fgico{flex:0 0 auto;width:calc(var(--u)*46);height:calc(var(--u)*46);border-radius:calc(var(--u)*6);display:flex;align-items:center;justify-content:center;\n  background:radial-gradient(circle at 42% 34%, #2c4a74 0%, #122340 58%, #08101e 100%);border:calc(var(--u)*1.2) solid rgba(226,192,126,.6)}\n.up-fgico img{width:calc(var(--u)*40);height:calc(var(--u)*40);object-fit:contain;image-rendering:pixelated}\n.up-fgtx{flex:1 1 auto;min-width:0;line-height:1.25}\n.up-fgtx small{display:block;font-size:calc(var(--u)*15);color:#b7a882}\n.up-fgtx b{display:block;font-size:calc(var(--u)*20);color:#ffe6ab;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.up-fgtx em{display:block;font-style:normal;font-size:calc(var(--u)*15);color:#cbbd97}\n.up-fgbtns{flex:0 0 auto;display:flex;flex-direction:column;gap:calc(var(--u)*4)}\n.up-fgbtn{height:calc(var(--u)*30);padding:0 calc(var(--u)*9);border-radius:calc(var(--u)*5);border:calc(var(--u)*1.2) solid #e8b060;background:linear-gradient(180deg,#8d1f24,#59100f 55%,#2a0705);\n  color:#ffe9b8;font-family:inherit;font-weight:800;font-size:calc(var(--u)*15);line-height:1;white-space:nowrap;cursor:pointer;appearance:none}\n.up-fgbtn.on{border-color:#8ee39a;background:linear-gradient(180deg,#2f7a4a,#163a22);color:#eafff0}\n#modalBody.up-sheet .pcard.mk-poster{margin-bottom:calc(var(--u)*8)}\n.mk-poster .mk-rw-t b{white-space:normal}\n.mk-pbtn-none{display:flex;align-items:center;justify-content:center}\n.up-mini-btn{all:unset;display:flex;align-items:center;gap:calc(var(--u)*8);width:100%;cursor:pointer}\n.up-mini-btn:active{opacity:.85}\n.up-saveerr{margin-top:calc(var(--u)*6);padding:calc(var(--u)*5) calc(var(--u)*8);border-radius:calc(var(--u)*5);border:calc(var(--u)*1) solid rgba(255,130,110,.7);\n  background:rgba(90,20,14,.5);color:#ffc4b4;font-size:calc(var(--u)*16.5);line-height:1.4}\n.up-sbtn{appearance:none}\n.up-sbtn:active{filter:brightness(1.08)}\n.up-savefile{display:none}\n.up-radios{display:flex;gap:calc(var(--u)*5);flex-wrap:wrap;margin-bottom:calc(var(--u)*7)}\n.up-radiotab{flex:0 0 auto;height:calc(var(--u)*38);padding:0 calc(var(--u)*9);border-radius:calc(var(--u)*5);border:calc(var(--u)*1.2) solid rgba(201,163,83,.5);\n  background:linear-gradient(180deg,rgba(43,54,82,.92),rgba(15,22,38,.95));color:#d6c69c;font-family:inherit;font-weight:700;font-size:calc(var(--u)*17.5);line-height:1;white-space:nowrap;cursor:pointer;appearance:none}\n.up-radiotab.on{border-color:#ffe08a;color:#fff1c8;background:linear-gradient(180deg,rgba(120,84,44,.95),rgba(46,32,18,.96));box-shadow:0 0 calc(var(--u)*8) rgba(255,205,110,.3)}\n.up-radiotab i{font-style:normal;font-size:calc(var(--u)*14);color:#ffd980;margin-left:calc(var(--u)*2)}\n/* ── 일기토 추가 상태 ── */\n#duelUp .mkd-loot{display:none}\n#duelUp .mkd-loot.on{display:flex}\n#duelUp .mkd-act.dis{opacity:.42;filter:grayscale(.55);cursor:not-allowed}\n#duelUp .mkd-act:active{transform:translateY(calc(var(--u)*1))}\n#duelUp .mkd-who b{white-space:normal;word-break:keep-all;font-size:calc(var(--u)*19);line-height:1.12}\n#duelUp .mkd-who small{white-space:normal}\n#duelUp .mkd-log span{white-space:normal}\n#duelUp .mkd-log{align-items:flex-start}\n#duelUp .mkd-act b{white-space:nowrap}\n#duelUp .mkd-return{display:flex;align-items:center;justify-content:center;width:100%;height:calc(var(--u)*78);margin:0;border-radius:calc(var(--u)*10);\n  border:calc(var(--u)*2) solid #ffe6ab;background:linear-gradient(180deg,#f7d488 0%,#d79a3c 45%,#7a4a14 100%);color:#2a1504;font-family:inherit;\n  font-size:calc(var(--u)*26);font-weight:900;letter-spacing:calc(var(--u)*.4);cursor:pointer;box-shadow:inset 0 calc(var(--u)*1.6) 0 rgba(255,250,220,.55),0 calc(var(--u)*4) calc(var(--u)*10) rgba(0,0,0,.6)}\n#duelUp .mkd-hit{animation:updShake .28s linear}\n@keyframes updShake{0%,100%{transform:translate(0,0)}25%{transform:translate(-3px,1px)}50%{transform:translate(3px,-1px)}75%{transform:translate(-2px,1px)}}\n#duelUp .mkd-flash{position:absolute;inset:0;background:#fff3c4;opacity:0;pointer-events:none}\n#duelUp .mkd-flash.on{animation:updFlash .32s ease-out}\n@keyframes updFlash{0%{opacity:.45}100%{opacity:0}}\n#duelUp .mkd-lt{white-space:normal}\n#duelUp .mkd-li b{white-space:normal}\n#duelUp .mkd-li span{white-space:normal}\n";
/* 1.0.8 — 수배서 UI 정리: 해역 필터 칩 1줄 가로 스크롤 · 카드 간격/가독성 · 상태별 단일 버튼 */
const UP_CSS_108 = "\n" +
  ".up-radios{display:flex;flex-wrap:nowrap;gap:calc(var(--u)*5);overflow-x:auto;overflow-y:hidden;margin:calc(var(--u)*-2) calc(var(--u)*-18) calc(var(--u)*6);padding:calc(var(--u)*2) calc(var(--u)*18) calc(var(--u)*4);-webkit-overflow-scrolling:touch;scrollbar-width:none}\n" +
  ".up-radios::-webkit-scrollbar{display:none}\n" +
  ".up-radiotab{flex:0 0 auto;height:calc(var(--u)*40);padding:0 calc(var(--u)*10);border-radius:calc(var(--u)*20);font-size:calc(var(--u)*17)}\n" +
  ".mk-bsum{gap:calc(var(--u)*5);margin-bottom:calc(var(--u)*7)}\n" +
  ".mk-bsum>div{padding:calc(var(--u)*5) calc(var(--u)*4)}\n" +
  ".mk-bsum b{font-size:calc(var(--u)*23)}\n" +
  ".mk-bnote{white-space:normal;overflow:visible;text-overflow:clip;line-height:1.4;padding-left:calc(var(--u)*7);margin-bottom:calc(var(--u)*6)}\n" +
  "#modalBody.up-sheet .pcard.mk-poster{margin-bottom:calc(var(--u)*6);padding:calc(var(--u)*8) calc(var(--u)*9)}\n" +
  ".pcard.mk-poster .mk-ph{gap:calc(var(--u)*9)}\n" +
  ".pcard.mk-poster .mk-ptbox{width:calc(var(--u)*122);height:calc(var(--u)*162)}\n" +
  ".pcard.mk-poster .mk-pfoot{margin-top:calc(var(--u)*4);padding-top:calc(var(--u)*4);gap:calc(var(--u)*7)}\n" +
  ".mk-pbtns{flex:0 0 auto;display:flex;flex-direction:column;justify-content:center;gap:calc(var(--u)*4)}\n" +
  ".mk-pb1{min-width:calc(var(--u)*112);height:calc(var(--u)*40);padding:0 calc(var(--u)*10);font-size:calc(var(--u)*18.5);cursor:pointer}\n" +
  ".mk-pb1:active{filter:brightness(1.12)}\n" +
  ".mk-mini{padding:calc(var(--u)*3.5) calc(var(--u)*7);margin-bottom:calc(var(--u)*4);gap:calc(var(--u)*8)}\n" +
  ".mk-mini-h{font-size:calc(var(--u)*21);margin:calc(var(--u)*5) 0 calc(var(--u)*6)}\n";
(function upInjectCSS() {
  if (typeof document === 'undefined') return;
  let s = document.getElementById('upStyle');
  if (!s) { s = document.createElement('style'); s.id = 'upStyle'; document.head.appendChild(s); }
  s.textContent = UP_CSS + UP_CSS_108;
})();

/* =========================================================================
   2. 항구 투자 & 시세 파동 UI
   ========================================================================= */
function upTrackHTML(lv) {
  const names = ['조그마한 포구', '교역항', '번화항', '대항', '왕실 항구'];
  const EN = ['Haven', 'Port', 'Bustling', 'Great', 'Royal'];
  let h = '<div class="mk-track"><div class="mk-line"><i style="width:' + Math.min(100, lv / 5 * 100) + '%"></i></div>';
  for (let i = 1; i <= 5; i++) {
    const cls = i < lv ? 'done' : (i === lv ? 'cur' : (i === lv + 1 ? 'next' : 'lock'));
    const dot = i < lv ? '✓' : String(i);
    h += '<div class="mk-node ' + cls + '"><span class="mk-dot">' + dot + '</span><span class="mk-nl">' + upT(names[i - 1], EN[i - 1]) + '</span></div>';
  }
  return h + '</div>';
}
function upUnlockCardsHTML(pid) {
  upEnsure();
  const lv = trLevel(pid);
  const B = upBase();
  const items = [
    { req: 4, tagCls: 'cannon', tagKo: '명품 대포', tagEn: 'Fine cannon', type: 'gear', gear: 'royal_bronze' },
    { req: 4, tagCls: 'goods', tagKo: '희귀 특산품', tagEn: 'Rare good', type: 'good', gid: 'gold_dust' },
    { req: 5, tagCls: 'fig', tagKo: '명품 선수상', tagEn: 'Figurehead', type: 'gear', gear: 'golden_lion' },
    { req: 5, tagCls: 'goods', tagKo: '희귀 특산품', tagEn: 'Rare good', type: 'good', gid: 'saffron' }
  ];
  let uh = '';
  for (const it of items) {
    const unlocked = lv >= it.req;
    const cls = unlocked ? 'cur' : 'lock';
    const lvTxt = it.req === 4 ? upT('Lv.4 대항 해금', 'Lv.4 unlock') : upT('Lv.5 왕실 항구 해금', 'Lv.5 unlock');
    if (it.type === 'gear') {
      const g = UP_GEAR[it.gear];
      const owned = !!S.gearOwned[g.id];
      const eq = upGearEquipped(g.kind) === g.id;
      let extra = '';
      if (unlocked) {
        if (!owned) extra = '<button class="up-own buy" data-upgear-buy="' + g.id + '">' + upT('매입 ' + num(g.price) + ' G', 'Buy ' + num(g.price) + ' G') + '</button>';
        else if (eq) extra = '<span class="up-own on">✓ ' + upT('장착 중', 'Equipped') + '</span>';
        else extra = '<button class="up-own" data-upgear-buy="' + g.id + '">' + upT('장착하기', 'Equip') + '</button>';
      }
      uh += '<div class="mk-uc ' + cls + '"><div class="mk-uch"><span class="mk-ulv">' + lvTxt + '</span><span class="mk-utag ' + it.tagCls + '">' + upT(it.tagKo, it.tagEn) + '</span></div>' +
        '<div class="mk-ubody"><div class="mk-uic"><img src="' + upImg(g.icon) + '" alt=""></div>' +
        '<div class="mk-ut"><b>' + upT(g.ko, g.en) + '</b><em>' + upT(g.effKo, g.effEn).replace(' · ', '<br>') + '</em>' + extra + '</div></div></div>';
    } else {
      const r = UP_RARE_GOODS[it.gid];
      const gg = TR_GOOD_BY_ID[it.gid];
      const nm = gg ? trGoodName(gg) : it.gid;
      uh += '<div class="mk-uc ' + cls + '"><div class="mk-uch"><span class="mk-ulv">' + lvTxt + '</span><span class="mk-utag ' + it.tagCls + '">' + upT(it.tagKo, it.tagEn) + '</span></div>' +
        '<div class="mk-ubody"><div class="mk-uic"><img src="' + upImg(r.icon) + '" alt=""></div>' +
        '<div class="mk-ut"><b>' + nm + '</b><em>' + upT('매입 ' + num(r.price) + ' G (기준 ' + num(r.base) + ')', 'Buy ' + num(r.price) + ' G (base ' + num(r.base) + ')') +
        '<br>' + upT('-20% 번영 할인', '−20% prosperity discount') + '</em></div></div></div>';
    }
  }
  return '<div class="mk-unl">' + uh + '</div>';
}
function upMarketPick(pid, n) {
  const port = TR_PORTS[pid]; if (!port) return [];
  const un = TR_GOODS.filter(g => trUnlocked(pid, g.id) && !g.bm);
  const scored = un.map(g => {
    const mv = upGoodMove(pid, g.id);
    let sc = Math.abs(mv.pct) * 2 + (mv.mv ? 100 : 0);
    if (port.spec.indexOf(g.id) >= 0 || port.hidden[2] === g.id || port.hidden[3] === g.id) sc += 12;
    if (port.dem.indexOf(g.id) >= 0) sc += 8;
    sc += Math.min(4, g.base / 100);
    return { g: g, sc: sc, mv: mv };
  });
  scored.sort((a, b) => b.sc - a.sc);
  return scored.slice(0, n || 4);
}
function upMarketRowHTML(pid, g) {
  const p = TR_PORTS[pid]; if (!p) return '';
  const mv = upGoodMove(pid, g.id);
  let tc = '', tt = '';
  if (p.spec.indexOf(g.id) >= 0 || p.hidden[2] === g.id || p.hidden[3] === g.id) { tc = 'sp'; tt = upT('특산', 'Local'); }
  else if (p.dem.indexOf(g.id) >= 0) { tc = 'dm'; tt = upT('수요', 'Wanted'); }
  const left = trStockLeft(pid, g.id), lim = trLimit(pid);
  const arrow = mv.pct >= 0 ? '▲' : '▼';
  const signPct = (mv.pct >= 0 ? '+' : '') + mv.pct + '%';
  let sub = '';
  if (mv.mv) {
    const sideTx = mv.mv.side === 'buy' ? upT('내 매입', 'Bought') : upT('내 매도', 'Sold');
    sub = sideTx + ' ' + mv.mv.qty + upT('개', '') + ' → ' + arrow + signPct + ' · ' + upT('재고 ', 'stock ') + left + '/' + lim;
  } else {
    sub = upT('오늘 거래 없음', 'No trades today') + ' · ' + upT('재고 ', 'stock ') + left + '/' + lim;
  }
  const hist = (S.mktHist[pid] && S.mktHist[pid][g.id]) || null;
  const spark = upSparkSVG(hist, mv.cls, mv.base);
  return '<div class="mk-px">' +
    '<div class="mk-pxl"><div class="mk-pxn">' + trGoodName(g) + (tt ? ' <span class="mk-tag ' + tc + '">' + tt + '</span>' : '') + '</div>' +
    '<div class="mk-pxs">' + sub + '</div></div>' +
    spark +
    '<div class="mk-pxr"><div class="mk-price">' + num(trBuyPrice(pid, g.id)) + '<span> ' + upT('G/개', 'G ea') + '</span></div>' +
    '<div class="mk-bdg ' + mv.cls + '">' + mv.badge + '</div></div>' +
    '</div>';
}
function upMarketLegendHTML() {
  return '<div class="mk-leg"><b class="up">▲' + upT('폭등', 'Surge') + '</b>+15% <b class="up2">▲' + upT('상승', 'Rise') + '</b>+5% <b class="mut">─' + upT('보합', 'Steady') + '</b> ' +
    '<b class="dn2">▼' + upT('하락', 'Fall') + '</b>-5% <b class="dn">▼' + upT('폭락', 'Crash') + '</b>-15%</div>';
}
function upWaveBlockHTML(pid, n) {
  upEnsure(); upEnsureHist(pid);
  const picks = upMarketPick(pid, n || 4);
  let h = '<div class="mk-sec"><span>' + upT('오늘의 ' + trPortName(pid) + ' 시세', 'Today’s ' + trPortName(pid) + ' market') + '</span><small>' + upT('대량 매매가 값을 움직입니다', 'Bulk trades move the price') + '</small></div>';
  h += '<div class="mk-hint"><b>' + upT('내가 사면 ▲오르고, 팔면 ▼내립니다', 'Buy to push ▲ up, sell to pull ▼ down') + '</b> — ' + upT('10개마다 ±6% · 최대 ±30%', '±6% per 10 · cap ±30%') + '</div>';
  for (const it of picks) h += upMarketRowHTML(pid, it.g);
  h += upMarketLegendHTML();
  return h;
}
let UP_INV_TAB = 'invest';   /* 1.0.5 — 번영·투자 시트: 'invest'(번영·투자) / 'market'(오늘의 시세) 구분 */
function upInvestHTML(pid) {
  upEnsure(); trInit();
  if (!trPortDef(pid)) return '';
  const _sub = (UP_INV_TAB === 'market') ? 'market' : 'invest';
  let _tabs = '<div class="mk-subtabs">' +
    '<button type="button" class="mk-subtab' + (_sub === 'invest' ? ' on' : '') + '" data-upinvt="invest">' + upT('번영 · 투자', 'Prosperity · Invest') + '</button>' +
    '<button type="button" class="mk-subtab' + (_sub === 'market' ? ' on' : '') + '" data-upinvt="market">' + upT('오늘의 시세', 'Today’s market') + '</button></div>';
  if (_sub === 'market') return _tabs + upWaveBlockHTML(pid, 6) +
    '<div class="mk-footnote">' + upT('큰 매매가 있을 때만 값이 움직입니다 — 10개마다 매입 ▲ / 매도 ▼ ±6%, 기준가 대비 최대 ±30%. 매일 자정(날짜 변경)에 한 칸씩 기준가로 돌아갑니다.', 'Only large trades move prices — per 10 units: buy ▲ / sell ▼ ±6%, capped at ±30% of base. Prices drift back one step each day.') + '</div>';
  const lv = trLevel(pid), cost = trInvestCost(lv);
  const lvName = trLevelName(lv);
  const pn = trPortName(pid);
  const prog = cost ? Math.min(cost, Math.max(0, Math.round(S.invProg[pid] || 0))) : 0;
  const need = cost ? Math.max(0, cost - prog) : 0;
  const pct = cost ? Math.min(100, Math.round(prog / cost * 100)) : 100;
  const can = !!cost && S.gold >= need;
  const share = UP_SHARE[lv - 1] || 0;
  const shareNext = lv < 5 ? UP_SHARE[lv] : share;
  const divNext = lv < 5 ? upEstDividend(pid, lv + 1) : 0;
  const nxtName = lv < 5 ? trLevelName(lv + 1) : '';
  let h = _tabs + '<div class="mk-hero">' +
    '<div class="mk-hero-top"><div class="mk-hero-l">' +
      '<div class="mk-kicker">' + upT(pn + ' 항구 번영도', pn + ' prosperity') + '</div>' +
      '<div class="mk-lv"><b>Lv.' + lv + '</b><em>/ 5</em><span>' + lvName + '</span></div></div>' +
    '<div class="mk-hero-r"><div class="mk-goldchip"><img src="' + iconURI('coin') + '" alt=""><b>' + num(S.gold) + '</b><span>G</span></div>' +
      '<div class="mk-goldsub">' + (lv < 5 ? (can ? upT('투자 가능 · 다음 등급 ', 'Ready · next ') : upT('금화 부족 · 다음 등급 ', 'Short · next ')) + num(cost) + ' G'
        : upT('최고 등급 달성', 'Highest grade reached')) + '</div></div></div>' +
    upTrackHTML(lv) +
    '<div class="mk-trackcap">' + (cost ? '<span>' + upT('다음 등급 <b>Lv.' + (lv + 1) + ' ' + nxtName + '</b>까지', 'Next <b>Lv.' + (lv + 1) + ' ' + nxtName + '</b>') + '</span><span><b>' + num(prog) + '</b> / ' + num(cost) + ' G (' + pct + '%)</span>'
      : '<span>' + upT('<b>Lv.5 왕실 항구</b> — 최고 등급', '<b>Lv.5 Royal Haven</b> — highest grade') + '</span><span><b>100%</b></span>') + '</div>' +
    '<div class="mk-hstats">' +
      '<div><small>' + upT('매입 수수료', 'Buy fee') + '</small><b>' + (trFeeBuy(pid) * 100).toFixed(1) + '%</b></div>' +
      '<div><small>' + upT('매도 수수료', 'Sell fee') + '</small><b>' + (trFeeSell(pid) * 100).toFixed(1) + '%</b></div>' +
      '<div><small>' + upT('품목 교역 한도', 'Trade limit') + '</small><b>' + trLimit(pid) + upT('개', '') + '</b></div>' +
      '<div><small>' + upT('번영 시세 우대', 'Prosperity market bonus') + '</small><b>+' + ((lv - 1) * 2) + '%</b></div>' +
    '</div>';
  if (cost) {
    h += '<button class="mk-bigbtn gold' + (can ? '' : ' dis') + '" data-invest="' + pid + '">' +
      '<span class="mk-bb-main">' + upT('투자하기 — ' + num(need) + ' G', 'Invest — ' + num(need) + ' G') + '</span>' +
      '<span class="mk-bb-sub">' + upT('Lv.' + (lv + 1) + ' ' + nxtName + ' · 지분 ' + share + '% → ' + shareNext + '% · 매일 배당 +' + num(divNext) + ' G',
        'Lv.' + (lv + 1) + ' ' + nxtName + ' · share ' + share + '% → ' + shareNext + '% · daily dividend +' + num(divNext) + ' G') + '</span></button>';
  }
  h += '</div>';
  /* 해금 미리보기 2×2 */
  h += '<div class="mk-sec"><span>' + upT('번영도 해금 미리보기', 'Prosperity unlocks') + '</span><small>' + upT('항구가 커질수록 명품이 열립니다', 'A greater port opens finer wares') + '</small></div>';
  h += upUnlockCardsHTML(pid);
  /* 내 투자 지분 · 배당 */
  const lastDiv = S.invDiv.last[pid] || null;
  const totalDiv = S.invDiv.total[pid] || 0;
  const taxNow = upPortDailyTax(pid, lv);
  const estNow = Math.round(taxNow * share / 100);
  let divLine = '';
  if (share > 0) {
    if (lastDiv && lastDiv.div > 0) divLine = upT('어제 배당 <b class="grn">+' + num(lastDiv.div) + ' G</b> 입금 (교역세 ' + num(lastDiv.tax) + ' G × ' + lastDiv.share + '%)',
      'Yesterday’s dividend <b class="grn">+' + num(lastDiv.div) + ' G</b> paid (port tax ' + num(lastDiv.tax) + ' G × ' + lastDiv.share + '%)');
    else divLine = upT('오늘 예상 배당 <b class="grn">+' + num(estNow) + ' G</b> (교역세 ' + num(taxNow) + ' G × ' + share + '%) · 날이 바뀌면 입금',
      'Today’s expected dividend <b class="grn">+' + num(estNow) + ' G</b> (port tax ' + num(taxNow) + ' G × ' + share + '%) · paid at daybreak');
  } else {
    divLine = upT('발전도 Lv.2부터 투자 지분 배당을 받습니다', 'Dividends begin at development Lv.2');
  }
  const nextLine = lv < 5
    ? upT('누적 <b>' + num(totalDiv) + ' G</b> · Lv.' + (lv + 1) + ' 달성 시 지분 <b>' + shareNext + '%</b> (+' + num(divNext) + ' G/일)',
      'Total <b>' + num(totalDiv) + ' G</b> · at Lv.' + (lv + 1) + ' share <b>' + shareNext + '%</b> (+' + num(divNext) + ' G/day)')
    : upT('누적 <b>' + num(totalDiv) + ' G</b> · 최고 지분 <b>' + share + '%</b>', 'Total <b>' + num(totalDiv) + ' G</b> · top share <b>' + share + '%</b>');
  h += '<div class="mk-div"><div class="mk-div-l"><small>' + upT('내 투자 지분', 'My share') + '</small><b>' + share + '%</b></div>' +
    '<div class="mk-div-r"><div class="mk-divbar"><i style="width:' + share + '%"></i></div>' +
    '<div class="mk-divtx"><span>' + divLine + '</span><span class="mk-divnext">' + nextLine + '</span></div></div></div>';
  /* 오늘의 시세는 위 「오늘의 시세」 탭으로 분리 (1.0.5) */
  h += '<div class="mk-footnote">' + upT('오늘 시세와 가격 파동은 위 「오늘의 시세」 탭에서 볼 수 있습니다.', 'Today’s prices and price waves are in the “Today’s market” tab above.') + '</div>';
  return h;
}
function upBindTrade(pid, tab) {
  const mb = document.querySelector('#modalBody'); if (!mb) return;
  try { mb.classList.add('up-sheet'); mb.classList.toggle('up-en', LANG === 'en'); } catch (e) { }
  if (tab === 'invest' || tab === 'prices') {
    for (const el of Array.from(mb.children)) {
      if (el.classList && el.classList.contains('mk-hero')) break;
      if (el.classList && el.classList.contains('mk-sec')) break;
      if (el.classList && (el.classList.contains('trcard') || el.classList.contains('trnote'))) el.style.display = 'none';
    }
  }
  mb.querySelectorAll('[data-upinvt]').forEach(b => {
    b.onclick = () => { UP_INV_TAB = b.getAttribute('data-upinvt'); openTradeSheet(pid, 'invest'); };
  });
  mb.querySelectorAll('[data-upgear-buy]').forEach(b => {
    b.onclick = () => { const id = b.getAttribute('data-upgear-buy'); upGearBuy(pid, id); openTradeSheet(pid, 'invest'); };
  });
  /* 투자 버튼은 기존 바인딩(doInvest → upInvest)이 처리하되, 부족할 때도 눌러 안내가 나오게 dis 속성만 해제 */
  mb.querySelectorAll('[data-invest]').forEach(b => { b.disabled = false; b.classList.remove('dis'); });
}
try {
  const _upTrPrices = trPricesHTML;
  trPricesHTML = function (pid) {
    let wave = '';
    try { upEnsure(); wave = '<div class="mk-sec"><span>' + upT('품목별 시세 파동 — ' + trPortName(pid), 'Goods price wave — ' + trPortName(pid)) + '</span><small>' + upT('최근 12시세', 'Last 12 ticks') + '</small></div>' + upWaveBlockHTML(pid, 6) + '<div class="sep"></div>'; } catch (e) { }
    return wave + _upTrPrices.apply(this, arguments);
  };
} catch (e) { }
try {
  const _upOpenTradeSheet = openTradeSheet;
  openTradeSheet = function (pid, tab) {
    const r = _upOpenTradeSheet.apply(this, arguments);
    try { upBindTrade(pid, tab || 'buy'); } catch (e) { }
    return r;
  };
} catch (e) { }
try {
  const _upTrBuyPrice = trBuyPrice;
  trBuyPrice = function (pid, gid) {
    let v = _upTrBuyPrice.apply(this, arguments);
    try { if (upRareGoodDisc(pid, gid)) v = Math.max(1, Math.round(v * 0.8)); } catch (e) { }
    return v;
  };
} catch (e) { }
try {
  const _upDoInvest = doInvest;
  doInvest = function (pid) { return upInvest(pid); };
} catch (e) { }
try {
  const _upOpenSheet = openSheet;
  openSheet = function (title, html, buttons) {
    const mb = document.querySelector('#modalBody');
    if (mb) mb.classList.remove('up-sheet');
    return _upOpenSheet.apply(this, arguments);
  };
} catch (e) { }

/* =========================================================================
   3. 권역별 현상수배 게시판 — 16명 네임드 해적
   ========================================================================= */
const UP_REGIONS = {
  north: { ko: '북해', en: 'North Sea', shortKo: '북해 해', shortEn: 'North Sea' },
  med: { ko: '지중해', en: 'Mediterranean', shortKo: '지중해', shortEn: 'Mediterranean' },
  iberia: { ko: '이베리아', en: 'Iberia', shortKo: '이베리아', shortEn: 'Iberia' },
  caribbean: { ko: '카리브', en: 'Caribbean', shortKo: '카리브 해', shortEn: 'Caribbean Sea' },
  india_sea: { ko: '인도양', en: 'Indian Ocean', shortKo: '인도양', shortEn: 'Indian Ocean' },
  east_asia: { ko: '동아시아', en: 'East Asia', shortKo: '동아시아', shortEn: 'East Asia' },
  atlantic: { ko: '대서양', en: 'Atlantic', shortKo: '대서양', shortEn: 'Atlantic' }
};
const UP_REGION_ORDER = ['north', 'med', 'iberia', 'caribbean', 'india_sea', 'east_asia', 'atlantic'];
function upPosterStats(tier, kind) {
  const t = clamp(tier, 1, 5);
  const boss = kind === 'boss';
  return {
    hull: 150 + t * 95 + (boss ? 30 : 0), crew: 20 + t * 15 + (boss ? 6 : 0),
    gun: Math.round((0.76 + t * 0.095 + (boss ? 0.04 : 0)) * 100) / 100,
    speed: Math.round((1.14 - t * 0.035) * 100) / 100, evade: Math.round((0.17 - t * 0.014) * 1000) / 1000,
    acc: Math.round((0.53 + t * 0.016) * 1000) / 1000, shots: t <= 2 ? 4 : (t <= 4 ? 5 : 6), reload: t >= 4 ? 2 : 1,
    sailHp: 80 + t * 30, prize: 480 + t * 360, loot: [140 + t * 130, 280 + t * 280],
    board: Math.round((0.80 + t * 0.075) * 100) / 100
  };
}
function upMkPoster(o) {
  const kind = o.kind || (o.tier >= 4 ? 'boss' : (o.capClass === 'galleon' ? 'galleon' : (o.capClass === 'frigate' ? 'brig' : 'sloop')));
  const st = upPosterStats(o.tier, kind);
  return Object.assign({
    id: o.id, ko: o.ko, en: o.en, epi: { ko: '「' + o.epiKo + '」', en: '“' + o.epiEn + '”' },
    tier: o.tier, region: { id: o.region, ko: UP_REGIONS[o.region].ko, en: UP_REGIONS[o.region].en },
    regionLine: { ko: o.regLineKo, en: o.regLineEn },
    spawn: o.spawn, reward: o.reward, fame: o.fame, gear: o.gear, portrait: o.portrait,
    kind: kind, capClass: o.capClass, look: o.look,
    shipKo: o.shipKo, shipEn: o.shipEn, shipNameKo: o.shipNameKo, shipNameEn: o.shipNameEn,
    desc: { ko: o.descKo || '', en: o.descEn || '' }
  }, st);
}
const UP_BOUNTIES = [
  upMkPoster({ id: 'bartholomew', ko: '바르톨로뮤', en: 'Bartholomew', epiKo: '붉은 수염', epiEn: 'Red Beard', tier: 4, region: 'north',
    regLineKo: '북해 · 도버 해협 ~ 암스테르담 앞바다', regLineEn: 'North Sea · Strait of Dover – off Amsterdam', spawn: [20550, 6000],
    reward: 12000, fame: 45, gear: 'royal_bronze', portrait: 'tom_barrett', kind: 'brig', capClass: 'frigate',
    shipKo: '프리깃', shipEn: 'Frigate', shipNameKo: '붉은 갈매기', shipNameEn: 'Red Gull',
    look: { paint: 'black', sail: 'flame', figure: 'none', flag: 'royal' },
    descKo: '북해 해협을 제집처럼 드나드는 붉은 수염의 프리깃 선장.', descEn: 'A red-bearded brig captain who treats the Dover strait as his own.' }),
  upMkPoster({ id: 'blacktooth', ko: '그레이', en: 'Grey', epiKo: '검은 이빨', epiEn: 'Black Tooth', tier: 1, region: 'north',
    regLineKo: '북해 · 템스 어귀', regLineEn: 'North Sea · Mouth of the Thames', spawn: [20050, 5900],
    reward: 4000, fame: 10, gear: 'royal_bronze', portrait: 'blacktooth', kind: 'sloop', capClass: 'bark',
    shipKo: '슬루프', shipEn: 'Sloop', shipNameKo: '검은 이빨', shipNameEn: 'Black Tooth',
    look: { paint: 'black', sail: 'flame', figure: 'none', flag: 'royal' },
    descKo: '밤마다 템스 어귀를 기웃거리는 작고 빠른 슬루프 선장.', descEn: 'A small, quick sloop that prowls the Thames mouth by night.' }),
  upMkPoster({ id: 'redhook', ko: '크로우', en: 'Crow', epiKo: '붉은 갈고리', epiEn: 'Red Hook', tier: 2, region: 'north',
    regLineKo: '북해 · 플리머스 남서 해역', regLineEn: 'North Sea · South-west of Plymouth', spawn: [18800, 6300],
    reward: 6500, fame: 18, gear: 'sea_serpent', portrait: 'redhook', kind: 'brig', capClass: 'frigate',
    shipKo: '프리깃', shipEn: 'Frigate', shipNameKo: '붉은 갈고리', shipNameEn: 'Red Hook',
    look: { paint: 'red', sail: 'dragon', figure: 'none', flag: 'royal' },
    descKo: '사슬탄으로 돛을 찢어 도망칠 길을 끊는 서쪽 바다의 프리깃.', descEn: 'A western brig that shreds sails with chain shot to cut off escape.' }),
  upMkPoster({ id: 'frostmaw', ko: '올라프', en: 'Olaf', epiKo: '서리 아가리', epiEn: 'Frost Maw', tier: 3, region: 'north',
    regLineKo: '북해 · 베르겐 앞바다', regLineEn: 'North Sea · Off Bergen', spawn: [20800, 3600],
    reward: 9000, fame: 30, gear: 'sea_serpent', portrait: 'frostmaw', kind: 'brig', capClass: 'frigate',
    shipKo: '프리깃', shipEn: 'Frigate', shipNameKo: '겨울 늑대', shipNameEn: 'Winter Wolf',
    look: { paint: 'white', sail: 'wave', figure: 'sea_serpent', flag: 'royal' },
    descKo: '북해의 얼음 바람을 타고 나타나는 프리깃 선장.', descEn: 'A frigate captain who rides the frozen winds of the north.' }),
  upMkPoster({ id: 'hasan', ko: '카심', en: 'Kasim', epiKo: '안개 칼날', epiEn: 'Mist Blade', tier: 5, region: 'med',
    regLineKo: '지중해 · 베네치아 ~ 이스탄불 앞바다', regLineEn: 'Mediterranean · Venice – off Istanbul', spawn: [24400, 7900],
    reward: 16500, fame: 60, gear: 'golden_lion', portrait: 'redhook_mate', kind: 'galleon', capClass: 'galleon',
    shipKo: '갤리온', shipEn: 'Galleon', shipNameKo: '안개의 칼날', shipNameEn: 'Mist Blade',
    look: { paint: 'black', sail: 'compass', figure: 'golden_fish', flag: 'royal' },
    descKo: '아드리아 해의 안개 속에서 칼날처럼 나타나는 갤리온 선장.', descEn: 'A galleon captain who cuts out of Adriatic fog like a blade.' }),
  upMkPoster({ id: 'ashfox', ko: '발렌', en: 'Valen', epiKo: '잿빛 여우', epiEn: 'Ash Fox', tier: 3, region: 'med',
    regLineKo: '지중해 · 나폴리 앞바다', regLineEn: 'Mediterranean · Off Naples', spawn: [22900, 8600],
    reward: 8500, fame: 28, gear: 'golden_lion', portrait: 'ashfox', kind: 'galleon', capClass: 'galleon',
    shipKo: '갤리온', shipEn: 'Galleon', shipNameKo: '잿빛 포효', shipNameEn: 'Ash Roar',
    look: { paint: 'ochre', sail: 'compass', figure: 'lion', flag: 'royal' },
    descKo: '약탈한 은을 가득 싣고 다니는 무거운 갤리온 선장.', descEn: 'A heavy galleon captain laden with plundered silver.' }),
  upMkPoster({ id: 'irontusk', ko: '마테오', en: 'Mateo', epiKo: '강철 엄니', epiEn: 'Iron Tusk', tier: 4, region: 'med',
    regLineKo: '지중해 · 알렉산드리아 앞바다', regLineEn: 'Mediterranean · Off Alexandria', spawn: [26100, 10800],
    reward: 13500, fame: 48, gear: 'royal_bronze', portrait: 'irontusk', kind: 'boss', capClass: 'galleon',
    shipKo: '갤리온', shipEn: 'Galleon', shipNameKo: '강철 엄니', shipNameEn: 'Iron Tusk',
    look: { paint: 'red', sail: 'dragon', figure: 'none', flag: 'royal' },
    descKo: '동방 향료선을 노리는 레반트 해의 대해적.', descEn: 'A Levantine corsair who hunts the spice convoys of the East.' }),
  upMkPoster({ id: 'silkmoth', ko: '비앙카', en: 'Bianca', epiKo: '비단나방', epiEn: 'Silk Moth', tier: 2, region: 'med',
    regLineKo: '지중해 · 마르세유 ~ 제노바', regLineEn: 'Mediterranean · Marseille – Genoa', spawn: [21300, 7600],
    reward: 7000, fame: 20, gear: 'golden_lion', portrait: 'rosanne', kind: 'sloop', capClass: 'bark',
    shipKo: '슬루프', shipEn: 'Sloop', shipNameKo: '비단 날개', shipNameEn: 'Silk Wing',
    look: { paint: 'green', sail: 'star', figure: 'none', flag: 'royal' },
    descKo: '비단 밀수로 이름난 사자 만의 여선장.', descEn: 'A woman captain of the Gulf of Lions famed for silk smuggling.' }),
  upMkPoster({ id: 'diego', ko: '후안', en: 'Juan', epiKo: '은빛 상어', epiEn: 'Silver Shark', tier: 5, region: 'iberia',
    regLineKo: '이베리아 서쪽 대서양 · 리스본 ~ 마데이라', regLineEn: 'West Iberian Atlantic · Lisbon – Madeira', spawn: [17400, 9400],
    reward: 21000, fame: 80, gear: 'dragon_maw', portrait: 'diego_salazar', kind: 'boss', capClass: 'ship_of_line',
    shipKo: '전열함', shipEn: 'Ship of the line', shipNameKo: '은빛 상어', shipNameEn: 'Silver Shark',
    look: { paint: 'white', sail: 'crown', figure: 'sea_god', flag: 'royal' },
    descKo: '은빛 전열함을 몰고 대서양을 누비는 이름난 대해적.', descEn: 'A famed admiral who sails a silver ship of the line across the Atlantic.' }),
  upMkPoster({ id: 'bloodparrot', ko: '로시오', en: 'Rocio', epiKo: '피의 앵무', epiEn: 'Blood Parrot', tier: 4, region: 'iberia',
    regLineKo: '이베리아 · 세비야 앞바다', regLineEn: 'Iberia · Off Seville', spawn: [18600, 9700],
    reward: 14500, fame: 50, gear: 'royal_bronze', portrait: 'bloodparrot', kind: 'boss', capClass: 'galleon',
    shipKo: '갤리온', shipEn: 'Galleon', shipNameKo: '피의 앵무', shipNameEn: 'Blood Parrot',
    look: { paint: 'red', sail: 'dragon', figure: 'sea_god', flag: 'royal' },
    descKo: '은 선단을 노리며 갑판 백병전을 즐기는 두목급 해적.', descEn: 'A ringleader who hunts the silver fleets and loves deck fighting.' }),
  upMkPoster({ id: 'goldhand', ko: '산초', en: 'Sancho', epiKo: '황금 손', epiEn: 'Gold Hand', tier: 3, region: 'iberia',
    regLineKo: '이베리아 대서양 · 카나리아 ~ 카보베르데', regLineEn: 'Iberian Atlantic · Canaries – Cape Verde', spawn: [15900, 12800],
    reward: 11000, fame: 35, gear: 'dragon_maw', portrait: 'goldhand', kind: 'galleon', capClass: 'galleon',
    shipKo: '갤리온', shipEn: 'Galleon', shipNameKo: '황금 손', shipNameEn: 'Golden Hand',
    look: { paint: 'ochre', sail: 'compass', figure: 'golden_fish', flag: 'royal' },
    descKo: '황금 해안의 보물선을 노리는 탐욕스러운 항해사.', descEn: 'A greedy navigator stalking the treasure ships of the Gold Coast.' }),
  upMkPoster({ id: 'rafael', ko: '호아킨', en: 'Joaquín', epiKo: '모래시계', epiEn: 'Hourglass', tier: 4, region: 'caribbean',
    regLineKo: '카리브 해 · 아바나 ~ 포르토벨로', regLineEn: 'Caribbean Sea · Havana – Portobelo', spawn: [3700, 14500],
    reward: 18500, fame: 55, gear: 'sea_serpent', portrait: 'rafael_montoya', kind: 'brig', capClass: 'frigate',
    shipKo: '프리깃', shipEn: 'Frigate', shipNameKo: '모래시계', shipNameEn: 'Hourglass',
    look: { paint: 'blue', sail: 'star', figure: 'sea_serpent', flag: 'royal' },
    descKo: '보물선단의 항로를 시계처럼 정확히 읽어내는 카리브의 해적.', descEn: 'A Caribbean pirate who reads the treasure fleet’s route like a clock.' }),
  upMkPoster({ id: 'crimson', ko: '도밍고', en: 'Domingo', epiKo: '핏빛 조류', epiEn: 'Crimson Tide', tier: 5, region: 'caribbean',
    regLineKo: '카리브 해 · 카르타헤나 앞바다', regLineEn: 'Caribbean Sea · Off Cartagena', spawn: [4700, 15700],
    reward: 22500, fame: 75, gear: 'dragon_maw', portrait: 'domingo', kind: 'boss', capClass: 'galleon',
    shipKo: '갤리온', shipEn: 'Galleon', shipNameKo: '핏빛 조류', shipNameEn: 'Crimson Tide',
    look: { paint: 'red', sail: 'flame', figure: 'sea_god', flag: 'royal' },
    descKo: '스페인 은 수송선단 앞을 피로 물들이는 무법자.', descEn: 'An outlaw who stains the silver fleet’s wake crimson.' }),
  upMkPoster({ id: 'isabela', ko: '레오노르', en: 'Leonor', epiKo: '붉은 돛', epiEn: 'Red Sail', tier: 5, region: 'india_sea',
    regLineKo: '인도양 · 몰디브 ~ 코친', regLineEn: 'Indian Ocean · Maldives – Cochin', spawn: [35200, 16800],
    reward: 24000, fame: 80, gear: 'royal_bronze', portrait: 'isabel_salazar', kind: 'boss', capClass: 'galleon',
    shipKo: '갤리온', shipEn: 'Galleon', shipNameKo: '붉은 돛', shipNameEn: 'Red Sail',
    look: { paint: 'red', sail: 'crown', figure: 'lion', flag: 'royal' },
    descKo: '인도양 향신료 항로를 장악한 붉은 돛의 여왕.', descEn: 'The red-sailed queen who rules the spice lanes of the Indian Ocean.' }),
  upMkPoster({ id: 'christophe', ko: '크리스토프', en: 'Christophe', epiKo: '안개 망령', epiEn: 'Mist Wraith', tier: 5, region: 'east_asia',
    regLineKo: '동아시아 · 부산포 앞바다', regLineEn: 'East Asia · Off Busanpo', spawn: [45700, 10200],
    reward: 27500, fame: 90, gear: 'golden_lion', portrait: 'chaser_captain', kind: 'boss', capClass: 'ship_of_line',
    shipKo: '전열함', shipEn: 'Ship of the line', shipNameKo: '안개 망령', shipNameEn: 'Mist Wraith',
    look: { paint: 'black', sail: 'anchor', figure: 'sea_serpent', flag: 'royal' },
    descKo: '동아시아 해협의 안개를 타고 나타난다는 유령 같은 전열함 선장.', descEn: 'A ghostly ship-of-the-line captain said to ride the East Asian mists.' }),
  upMkPoster({ id: 'leviathan', ko: '그레고어', en: 'Gregor', epiKo: '심연의 포식자', epiEn: 'Abyssal Maw', tier: 5, region: 'atlantic',
    regLineKo: '대서양 · 세인트헬레나 ~ 케이프타운', regLineEn: 'Atlantic · St Helena – Cape Town', spawn: [21000, 25000],
    reward: 30000, fame: 100, gear: 'dragon_maw', portrait: 'leviathan', kind: 'boss', capClass: 'ship_of_line',
    shipKo: '전열함', shipEn: 'Ship of the line', shipNameKo: '심연의 포식자', shipNameEn: 'Abyssal Maw',
    look: { paint: 'black', sail: 'dragon', figure: 'sea_god', flag: 'royal' },
    descKo: '남대서양 깊은 바다에서 선단을 통째로 삼킨다는 전설의 해적.', descEn: 'A legendary corsair said to swallow whole convoys in the South Atlantic.' })
];
try {
  if (typeof WANTED_POSTERS !== 'undefined') {
    WANTED_POSTERS.length = 0;
    for (const w of UP_BOUNTIES) WANTED_POSTERS.push(w);
  }
  if (typeof WANTED_BY_ID !== 'undefined') {
    for (const k in WANTED_BY_ID) { if (!UP_BOUNTIES.some(x => x.id === k)) delete WANTED_BY_ID[k]; }
    for (const w of UP_BOUNTIES) WANTED_BY_ID[w.id] = w;
  }
} catch (e) { }
function upWantedById(id) { for (const w of UP_BOUNTIES) if (w.id === id) return w; return null; }
function upWantedRegionCount(rid) { return rid === 'all' ? UP_BOUNTIES.length : UP_BOUNTIES.filter(w => w.region.id === rid).length; }
function upWantedStatus(w) {
  upEnsure();
  const id = typeof w === 'string' ? w : w.id;
  return S.wanted.defeated[id] ? 'defeated' : (S.wanted.accepted[id] ? 'accepted' : 'open');
}
function upWantedDateTxt(id) {
  const d = (S.wantedAt && S.wantedAt[id]) || null;
  if (!d) return upT('해결', 'Taken');
  return d.y + '.' + upPad2(d.m) + '.' + upPad2(d.d);
}
function upWantedNameHTML(w, small) {
  return '<span class="up-wnm">' + upT(w.epi.ko, w.epi.en) + ' ' + upT(w.ko, w.en) + '</span>';
}
function upBountyCardHTML(w) {
  upEnsure();
  const st = upWantedStatus(w);
  const g = UP_GEAR[w.gear];
  let tag = '', scls = '';
  if (st === 'accepted') tag = upT('추적 중', 'Tracking');
  else if (st === 'defeated') { tag = upT('해결 ✓', 'Taken ✓'); scls = ' done'; }
  else tag = upT('미접수', 'Open');
  const rank = '★'.repeat(w.tier) + '☆'.repeat(Math.max(0, 5 - w.tier));
  const rwtag = upT('희귀 부품 보상 — ' + (g.kind === 'cannon' ? '명품 대포' : '명품 선수상'), 'Rare part reward — ' + (g.kind === 'cannon' ? 'fine cannon' : 'fine figurehead'));
  const rwef = upT(g.effKo + ' · 명성 +' + w.fame, g.effEn + ' · fame +' + w.fame);
  const shipLine = upT(w.shipKo + ' 「' + w.shipNameKo + '」 · 등급 ' + w.tier, w.shipEn + ' “' + w.shipNameEn + '” · Tier ' + w.tier);
  const solved = st === 'defeated' ? '<div class="mk-solved">' + upT('해결 ✓', 'Taken ✓') + '</div>' : '';
  /* 1.0.8 — 상태별 핵심 버튼 1개: 미접수 「수배 접수」 → 접수 후 「수배 해역으로 추적」 / 해결 후 「전리품 확인」 */
  let btns = '';
  if (st === 'defeated') {
    btns = '<button class="mk-pb1" data-upwact="loot:' + w.id + '">' + upT('전리품 확인', 'Claimed loot') + '</button>';
  } else if (st === 'accepted') {
    btns = '<button class="mk-pb1" data-upwact="track:' + w.id + '">' + upT('수배 해역으로 추적', 'Track to wanted waters') + '</button>';
  } else {
    btns = '<button class="mk-pb1" data-upwact="accept:' + w.id + '">' + upT('수배 접수', 'Accept bounty') + '</button>';
  }
  return '<div class="pcard mk-poster' + (st === 'defeated' ? ' done' : '') + '" data-wanted="' + w.id + '">' +
    '<div class="mk-pstate' + scls + '">' + tag + '</div>' +
    '<div class="mk-ph"><div class="mk-ptbox"><img src="' + ptUrl(w.portrait) + '" alt="">' +
    '<div class="mk-stamp">WANTED</div><div class="mk-star">' + rank + '</div>' + solved + '</div>' +
    '<div class="mk-pm"><div class="mk-epi">' + upT(w.epi.ko, w.epi.en) + '</div>' +
    '<div class="mk-pnm">' + upT(w.ko, w.en) + (LANG === 'en' ? '' : ' <i>' + w.en + '</i>') + '</div>' +
    '<div class="mk-pb"><small>' + upT('현상금', 'Bounty') + '</small><b>' + num(w.reward) + '</b><span>G</span></div>' +
    '<div class="mk-prow"><span>' + upT('출몰 해역', 'Waters') + '</span><b>' + upT(w.regionLine.ko, w.regionLine.en) + '</b></div>' +
    '<div class="mk-prow"><span>' + upT('기함', 'Flagship') + '</span><b>' + shipLine + '</b></div></div></div>' +
    '<div class="mk-pfoot"><div class="mk-rw"><div class="mk-rw-ic"><img src="' + upImg(g.icon) + '" alt=""></div>' +
    '<div class="mk-rw-t"><small>' + rwtag + '</small><b>' + upT(g.ko, g.en) + '</b><em>' + rwef + '</em></div></div>' +
    '<div class="mk-pbtns">' + btns + '</div></div></div>';
}
function upBountyMiniHTML(w) {
  const g = UP_GEAR[w.gear];
  return '<button class="mk-mini up-mini-btn" data-upwmini="' + w.id + '"><div class="mk-mini-pt"><img src="' + ptUrl(w.portrait) + '" alt=""></div>' +
    '<div class="mk-mini-t"><b>' + upT(w.epi.ko + ' ' + w.ko, w.epi.en + ' ' + w.en) + '</b><small>' + upT(UP_REGIONS[w.region.id].shortKo + ' · ' + w.regionLine.ko.replace(/^[^·]+·\s*/, ''), UP_REGIONS[w.region.id].shortEn + ' · ' + w.regionLine.en.replace(/^[^·]+·\s*/, '')) + '</small></div>' +
    '<div class="mk-mini-r"><div class="mk-mini-ic"><img src="' + upImg(g.icon) + '" alt=""></div><div><b>' + num(w.reward) + ' G</b><em>' +
    upT((g.kind === 'cannon' ? '대포' : '선수상') + ' 「' + g.ko + '」', (g.kind === 'cannon' ? 'Cannon' : 'Figurehead') + ' “' + g.en + '”') + '</em></div></div></button>';
}
let UP_BOARD_REG = 'all';
function upBoardPicks(reg) {
  upEnsure();
  if (reg === 'all') {
    const acc = UP_BOUNTIES.filter(w => upWantedStatus(w) === 'accepted');
    const def = UP_BOUNTIES.filter(w => upWantedStatus(w) === 'defeated');
    const open = UP_BOUNTIES.filter(w => upWantedStatus(w) === 'open').slice().sort((a, b) => (b.tier - a.tier) || (UP_REGION_ORDER.indexOf(a.region.id) - UP_REGION_ORDER.indexOf(b.region.id)) || (a.reward - b.reward));
    const feat = [];
    if (acc.length) feat.push(acc[0]);
    if (open.length && feat.length < 3) feat.push(open[0]);
    if (def.length && feat.length < 3) feat.push(def[0]);
    for (const w of open) { if (feat.length >= 3) break; if (feat.indexOf(w) < 0) feat.push(w); }
    for (const w of acc.concat(def)) { if (feat.length >= 3) break; if (feat.indexOf(w) < 0) feat.push(w); }
    return { cards: feat.slice(0, 3), minis: UP_BOUNTIES.filter(w => feat.indexOf(w) < 0) };
  }
  const cards = UP_BOUNTIES.filter(w => w.region.id === reg);
  const minis = UP_BOUNTIES.filter(w => w.region.id !== reg);
  return { cards: cards, minis: minis };
}
function openBountyBoard(reg) {
  upEnsure();
  if (reg) UP_BOARD_REG = reg;
  if (UP_BOARD_REG !== 'all' && !UP_REGION_ORDER.includes(UP_BOARD_REG)) UP_BOARD_REG = 'all';
  const cur = UP_BOARD_REG;
  const resolved = UP_BOUNTIES.filter(w => S.wanted.defeated[w.id]).length;
  let h = '<div class="mk-bsum">' +
    '<div><small>' + upT('명성', 'Fame') + '</small><b>' + num(S.fame || 0) + '</b></div>' +
    '<div><small>' + upT('악명', 'Notoriety') + '</small><b class="red">' + Math.round(S.notoriety || 0) + ' / 100</b></div>' +
    '<div><small>' + upT('내 현상금', 'Your bounty') + '</small><b>' + num(m5OwnBounty()) + ' G</b></div>' +
    '<div><small>' + upT('수배 해결', 'Taken') + '</small><b>' + resolved + ' / ' + UP_BOUNTIES.length + '</b></div></div>';
  h += '<div class="up-radios"><button class="up-radiotab' + (cur === 'all' ? ' on' : '') + '" data-upbreg="all">' + upT('전체', 'All') + ' <i>' + UP_BOUNTIES.length + '</i></button>';
  for (const rid of UP_REGION_ORDER) {
    h += '<button class="up-radiotab' + (cur === rid ? ' on' : '') + '" data-upbreg="' + rid + '">' + upT(UP_REGIONS[rid].ko, UP_REGIONS[rid].en) + ' <i>' + upWantedRegionCount(rid) + '</i></button>';
  }
  h += '</div>';
  h += '<div class="mk-bnote">' + upT('접수하면 해당 해역에 출현 — 격파·나포 시 현상금 + 희귀 부품 확정 획득', 'Accept to sail her waters — sink or capture for the bounty + a guaranteed rare part') + '</div>';
  const picks = upBoardPicks(cur);
  for (const w of picks.cards) h += upBountyCardHTML(w);
  if (picks.minis.length) {
    const miniHead = cur === 'all' ? upT('다른 해역의 수배범', 'Outlaws of other waters') : upT('다른 해역의 수배범', 'Outlaws of other waters');
    const miniSub = cur === 'all' ? upT('전체 ' + UP_BOUNTIES.length + '명 · 접수 대기', 'All ' + UP_BOUNTIES.length + ' · awaiting warrants') : upT('해역을 눌러 수배서 보기', 'Tap to open that region');
    h += '<div class="mk-mini-h"><span>' + miniHead + '</span><small>' + miniSub + '</small></div>';
    for (const w of picks.minis) h += upBountyMiniHTML(w);
  }
  openSheet(upT('현상수배 수배서 · WANTED', 'Wanted posters · WANTED'), h, [[upT('닫기', 'Close'), closeSheet, 'ghost']]);
  const mb = document.querySelector('#modalBody'); if (mb) { mb.classList.add('up-sheet'); mb.classList.toggle('up-en', LANG === 'en'); }
  mb.querySelectorAll('[data-upbreg]').forEach(b => { b.onclick = () => { UP_BOARD_REG = b.getAttribute('data-upbreg'); openBountyBoard(UP_BOARD_REG); }; });
  mb.querySelectorAll('[data-upwact]').forEach(b => {
    b.onclick = () => {
      const act = b.getAttribute('data-upwact') || '';
      const k = act.split(':')[0], id = act.split(':')[1];
      if (k === 'accept') { m5AcceptBounty(id); UP_BOARD_REG = cur; openBountyBoard(cur); }
      else if (k === 'track') { m5TrackWanted(id); }
      else if (k === 'loot') { upLootSheet(id); }
    };
  });
  mb.querySelectorAll('[data-upwmini]').forEach(b => {
    b.onclick = () => { const w = upWantedById(b.getAttribute('data-upwmini')); if (w) { UP_BOARD_REG = w.region.id; openBountyBoard(UP_BOARD_REG); } };
  });
  /* 1.0.8 — 1줄 가로 스크롤 해역 칩: 선택된 칩이 가운데 보이게 */
  const rbar = mb.querySelector('.up-radios'), ron = rbar && rbar.querySelector('.up-radiotab.on');
  if (rbar && ron) { try { rbar.scrollLeft = Math.max(0, ron.offsetLeft - (rbar.clientWidth - ron.offsetWidth) / 2); } catch (e) { } }
}
function upLootSheet(id) {
  upEnsure();
  const w = upWantedById(id); if (!w) return;
  const g = UP_GEAR[w.gear];
  const owned = !!S.gearOwned[g.id], eq = upGearEquipped(g.kind) === g.id;
  let h = '<div class="mk-savecard" style="padding:calc(var(--u)*10) calc(var(--u)*12)">' +
    '<div class="mk-sh"><div><small>' + upT('수배 해결 · ' + (S.wantedAt[id] ? upWantedDateTxt(id) : ''), 'Warrant taken · ' + (S.wantedAt[id] ? upWantedDateTxt(id) : '')) + '</small><b>' + upT(w.ko, w.en) + '</b></div>' +
    '<span class="mk-chip">' + upT('해결 ✓', 'Taken ✓') + '</span></div>' +
    '<div class="mk-sgrid"><div><small>' + upT('현상금', 'Bounty') + '</small><b>' + num(w.reward) + ' G</b></div>' +
    '<div><small>' + upT('명성', 'Fame') + '</small><b>+' + w.fame + '</b></div>' +
    '<div><small>' + upT('희귀 부품', 'Rare part') + '</small><b>' + upT(g.ko, g.en) + '</b><i class="mk-sub">' + upT(g.effKo, g.effEn) + '</i></div>' +
    '<div><small>' + upT('함대 상태', 'Fleet status') + '</small><b>' + (eq ? upT('장착 중 ✓', 'Equipped ✓') : (owned ? upT('보유 중', 'Owned') : upT('미보유', 'Not owned'))) + '</b></div></div></div>';
  openSheet(upT('전리품 확인', 'Claimed loot'), h, [[upT('닫기', 'Close'), () => { UP_BOARD_REG = w.region.id; openBountyBoard(w.region.id); }, 'primary']]);
  const mb = document.querySelector('#modalBody'); if (mb) mb.classList.add('up-sheet');
}

/* =========================================================================
   4. 현상수배 지급 · 해역 출현 연동 (M5 래핑)
   ========================================================================= */
try {
  const _upM5Init = m5InitState;
  m5InitState = function () {
    const r = _upM5Init.apply(this, arguments);
    upEnsure();
    try {
      if (typeof SEA !== 'undefined' && SEA.pirates) {
        for (const p of SEA.pirates) {
          if (p.wantedId && !p._upPlaced) {
            const w = upWantedById(p.wantedId);
            if (w) {
              const sp = m5OpenSeaNear(w.spawn[0], w.spawn[1]);
              p.x = sp.x; p.y = sp.y; p.kind = w.kind; p._upPlaced = 1;
              p.name = upT('해적 「' + w.ko + '」', 'Pirate “' + w.en + '”');
            }
          }
        }
      }
    } catch (e) { }
    return r;
  };
  m5WantedById = function (id) { return upWantedById(id); };
  m5WantedLookup = function (sub) {
    const s = String(sub || '').trim().toLowerCase().replace(/\s+/g, '');
    if (!s) return null;
    if (/^\d+$/.test(s)) return UP_BOUNTIES[parseInt(s, 10) - 1] || null;
    for (const w of UP_BOUNTIES) {
      const cands = [w.id, w.ko, w.en, w.epi.ko, w.epi.en, w.epi.ko + w.ko, w.epi.en + w.en].map(x => String(x).toLowerCase().replace(/[\s「」“”]/g, ''));
      if (cands.indexOf(s) >= 0 || cands.some(x => x && (x.indexOf(s) >= 0 || (s.length >= 2 && x.indexOf(s) === 0)))) return w;
    }
    return null;
  };
  m5WantedPosterName = function (w, lang) {
    const en = (lang || LANG) === 'en';
    return en ? 'Wanted “' + w.en + '”' : '현상수배 「' + w.ko + '」';
  };
  const _upM5Grant = m5GrantBountyReward;
  m5GrantBountyReward = function (id) {
    upEnsure();
    const w = upWantedById(id); if (!w) return null;
    const r = _upM5Grant.apply(this, arguments);
    if (!r) return null;
    try {
      S.wantedAt[id] = { y: S.year, m: S.mon, d: S.day };
      r.epiKo = w.epi.ko; r.epiEn = w.epi.en; r.gear = upGearGrant(w.gear, w);
      try { syncHUD(); } catch (e) { }
    } catch (e) { }
    return r;
  };
} catch (e) { }

/* =========================================================================
   5. 접현 선장 일기토 — 16비트 도트 무대 · 체력/기세 · 전조 · 베기/패링/강타
   ========================================================================= */
const DUEL = {
  on: false, ctx: null, w: null, boss: false, turn: 1,
  php: 100, pmax: 100, pmo: 45, ehp: 100, emax: 100, emo: 35,
  intent: 'heavy', pips: 2, phase: 'choose', over: false, result: null, loot: null, busy: false,
  log: '', dmgIn: 0, dmgOut: 0, hits: 0
};
function upShouldDuel(E) {
  if (!E || !E.def) return false;
  const d = E.def;
  return !!(d.wanted || d.bountyId || d.kind === 'boss' || d.p4boss);
}
function upDuelHero() {
  const ev = (typeof M9 !== 'undefined' && M9 && M9.hero === 'evelyn');
  return { img: ev ? 'evelyn_hawk' : 'edward_hawk', ko: ev ? '에블린 호크' : '에드워드 호크', en: ev ? 'Evelyn Hawk' : 'Edward Hawk' };
}
function upDuelIntentPick() {
  const r = Math.random();
  DUEL.intent = r < 0.42 ? 'heavy' : (r < 0.72 ? 'slash' : 'guard');
  DUEL.pips = DUEL.intent === 'heavy' ? 2 : (DUEL.intent === 'slash' ? 1 : 0);
}
function upDuelLogStart() {
  const n = DUEL.turn;
  if (DUEL.intent === 'heavy') return upT('적이 <em class="red">강타</em>를 준비합니다 — <em class="gold">패링</em>을 맞추면 기세 +25 · 반격 피해 ×2',
    'The enemy prepares a <em class="red">heavy blow</em> — <em class="gold">Parry</em> to gain +25 momentum · ×2 counter');
  if (DUEL.intent === 'slash') return upT('적이 <em class="red">베기</em>를 노립니다 — <em class="gold">패링</em>으로 받아치거나 베기로 맞서라',
    'The enemy eyes a <em class="red">slash</em> — counter with <em class="gold">Parry</em> or trade with Slash');
  return upT('적이 <em class="gold">방어 태세</em>를 갖췄습니다 — <em class="red">강타</em>로 깨부숴라 (기세 30)',
    'The enemy takes a <em class="gold">guard stance</em> — break it with a <em class="red">Heavy blow</em> (30 momentum)');
}
function upStartDuel(ctx) {
  upEnsure();
  ctx = ctx || {};
  let w = ctx.wanted || null;
  if (!w && ctx.def && ctx.def.bountyId) w = upWantedById(ctx.def.bountyId);
  if (!w && ctx.def && ctx.def.wanted) w = ctx.def.wanted;
  DUEL.on = true; DUEL.ctx = ctx; DUEL.w = w; DUEL.boss = !!(ctx.boss || (!w && ctx.def && (ctx.def.kind === 'boss' || ctx.def.p4boss)));
  DUEL.turn = 1; DUEL.php = 100; DUEL.pmax = 100;
  DUEL.pmo = 45 + ((typeof regDuelStartMomentum === 'function') ? (+regDuelStartMomentum() || 0) : 0);
  DUEL.emax = w ? (100 + w.tier * 6) : 110; DUEL.ehp = DUEL.emax; DUEL.emo = 35;
  DUEL.phase = 'choose'; DUEL.over = false; DUEL.result = null; DUEL.loot = null; DUEL.busy = false;
  DUEL.dmgIn = 0; DUEL.dmgOut = 0; DUEL.hits = 0;
  upDuelIntentPick();
  DUEL.log = upDuelLogStart();
  upDuelMount();
  upDuelRender();
  try { if (typeof AUD !== 'undefined' && AUD.on && typeof bgmPlay === 'function') bgmPlay('bgm_battle'); } catch (e) { }
  try { if (typeof sfx === 'function') sfx('click', .35); } catch (e) { }
  return true;
}
function upDuelMount() {
  let d = document.getElementById('duelUp'); if (d) d.remove();
  d = document.createElement('div'); d.id = 'duelUp';
  d.innerHTML = '<img class="mkd-bg" src="' + upImg('duel_bg') + '" alt=""><div class="mkd-shade"></div>' +
    '<div class="mkd-flash" id="duelFlash"></div>' +
    '<div class="mkd-top" id="duelTop"></div>' +
    '<div class="mkd-loot" id="duelLoot"></div>' +
    '<div class="mkd-tele" id="duelTele"></div>' +
    '<div class="mkd-log" id="duelLog"></div>' +
    '<div class="mkd-acts" id="duelActs"></div>';
  const st = document.getElementById('stage') || document.body;
  st.appendChild(d);
  return d;
}
function upDuelTopHTML() {
  const h = upDuelHero(), w = DUEL.w, def = DUEL.ctx && DUEL.ctx.def;
  const shipN = (typeof shipClassName === 'function') ? shipClassName(shipClassNow()) : '';
  const eImg = w ? w.portrait : 'halloway';
  const eName = w ? upT(w.epi.ko + ' ' + w.ko, w.epi.en + ' ' + w.en) : upT(def.ko, def.en);
  const eSmall = w ? (upT(w.shipKo + ' · 현상수배 ', w.shipEn + ' · Wanted ') + '★'.repeat(w.tier)) : upT('적 기함', 'Enemy flagship');
  const php = Math.max(0, Math.round(DUEL.php)), ehp = Math.max(0, Math.round(DUEL.ehp));
  return '<div class="mkd-side p">' +
    '<div class="mkd-head"><div class="mkd-face"><img src="' + ptUrl(h.img) + '" alt=""></div>' +
    '<div class="mkd-who"><small>' + upT('호크 가문 선장', 'Hawk family captain') + '</small><b>' + upT(h.ko, h.en) + '</b></div><span class="mkd-tag">' + shipN + '</span></div>' +
    '<div class="mkd-bar hp"><span>' + upT('체력', 'HP') + '</span><div class="mkd-tr"><i style="width:' + clamp(DUEL.php / DUEL.pmax * 100, 0, 100) + '%"></i></div><b>' + php + '</b></div>' +
    '<div class="mkd-bar mo"><span>' + upT('기세', 'MO') + '</span><div class="mkd-tr"><i style="width:' + clamp(DUEL.pmo, 0, 100) + '%"></i></div><b>' + Math.round(DUEL.pmo) + '</b></div></div>' +
    '<div class="mkd-mid"><div class="mkd-crest"><img src="' + iconURI('swords') + '" alt=""><b>' + upT('일기토', 'Duel') + '</b><em>' + upT('제 ' + DUEL.turn + '합', 'Bout ' + DUEL.turn) + '</em></div></div>' +
    '<div class="mkd-side e">' +
    '<div class="mkd-head"><div class="mkd-face"><img src="' + ptUrl(eImg) + '" alt=""></div>' +
    '<div class="mkd-who"><small>' + eSmall + '</small><b>' + eName + '</b></div><span class="mkd-tag red">' + upT('적선', 'Enemy') + '</span></div>' +
    '<div class="mkd-bar hp"><span>' + upT('체력', 'HP') + '</span><div class="mkd-tr"><i class="red" style="width:' + clamp(DUEL.ehp / DUEL.emax * 100, 0, 100) + '%"></i></div><b>' + ehp + '</b></div>' +
    '<div class="mkd-bar mo"><span>' + upT('기세', 'MO') + '</span><div class="mkd-tr"><i class="red" style="width:' + clamp(DUEL.emo, 0, 100) + '%"></i></div><b>' + Math.round(DUEL.emo) + '</b></div></div>';
}
function upDuelTeleHTML() {
  if (DUEL.over) return '';
  let icon = iconURI('fire'), b = '', s = '';
  if (DUEL.intent === 'heavy') { b = upT('강타 전조!', 'Heavy blow incoming!'); s = upT('패링으로 받아쳐라', 'Parry to turn it back'); icon = iconURI('fire'); }
  else if (DUEL.intent === 'slash') { b = upT('베기 전조!', 'Slash incoming!'); s = upT('패링으로 받아치거나 베기로 맞서라', 'Parry or trade blows'); icon = iconURI('swords'); }
  else { b = upT('방어 태세!', 'Guard stance!'); s = upT('강타로 깨부숴라', 'Break it with a heavy blow'); icon = upImg('icon_shield'); }
  let pips = '';
  for (let i = 0; i < 3; i++) pips += '<i class="' + (i < DUEL.pips ? 'on' : '') + '"></i>';
  return '<div class="mkd-tg-ic"><img src="' + icon + '" alt=""></div>' +
    '<div class="mkd-tg-tx"><b>' + b + '</b><span>' + s + '</span><div class="mkd-pips">' + pips + '</div></div>';
}
function upDuelLootHTML() {
  const L = DUEL.loot; if (!L) return '';
  let li = '';
  if (L.gearName) li = '<div class="mkd-li"><div class="mkd-liic"><img src="' + upImg(L.icon) + '" alt=""></div><b>' + L.gearName + '</b><span>' + upT('×1 확정 · ' + L.gearEff, '×1 secured · ' + L.gearEff) + '</span></div>';
  else li = '<div class="mkd-li"><b>' + upT('적 선장 제압', 'Enemy captain downed') + '</b><span>' + upT('선원 절반 감소 · 함선에 큰 타격', 'Half her crew lost · hull battered') + '</span></div>';
  return '<div class="mkd-lseal"><span>' + upT('승리', 'WIN') + '</span><small>' + upT('보상', 'Loot') + '</small></div>' +
    '<div class="mkd-lmain"><div class="mkd-lt">' + L.title + '</div>' + li + '</div>' +
    '<div class="mkd-lside"><b>+' + num(L.gold) + ' G</b><span>' + upT('명성 +' + L.fame, 'Fame +' + L.fame) + '</span><small>' + L.sub + '</small></div>';
}
function upDuelRecAct() {
  if (DUEL.intent === 'guard') return DUEL.pmo >= 30 ? 'heavy' : 'slash';
  return 'parry';
}
function upDuelActsHTML() {
  if (DUEL.over) {
    return '<button class="mkd-return" id="duelReturn">' + upT(DUEL.result === 'win' ? '일기토를 마치고 갑판으로 복귀' : '항해로 복귀', DUEL.result === 'win' ? 'Return to the deck' : 'Back to the battle') + '</button>';
  }
  const rec = upDuelRecAct();
  const canHeavy = DUEL.pmo >= 30;
  const act = (id, img, label, small, em, opt) => {
    const o = opt || {};
    return '<button class="mkd-act' + (rec === id ? ' rec' : '') + (o.dis ? ' dis' : '') + '" data-updact="' + id + '"' + (o.dis ? ' disabled' : '') + '>' +
      (rec === id ? '<div class="mkd-recbadge">' + upT('추천', 'Best') + '</div>' : '') +
      '<div class="mkd-ai"><img src="' + img + '" alt=""></div><b>' + label + '</b><small>' + small + '</small><em>' + em + '</em></button>';
  };
  return act('slash', iconURI('swords'), upT('베기', 'Slash'), upT('빠른 일격', 'Quick strike'), upT('기세 +10', 'Momentum +10')) +
    act('parry', upImg('icon_shield'), upT('패링', 'Parry'), upT('전조 받아치기', 'Counter the tell'), upT('성공 시 기세 +25', '+25 momentum on success')) +
    act('heavy', iconURI('fire'), upT('강타', 'Heavy'), upT('기세 30 소모', 'Costs 30 momentum'), upT('큰 피해', 'Heavy damage'), { dis: !canHeavy });
}
function upDuelRender() {
  const d = document.getElementById('duelUp'); if (!d) return;
  const top = document.getElementById('duelTop'), tele = document.getElementById('duelTele'), log = document.getElementById('duelLog'), acts = document.getElementById('duelActs'), loot = document.getElementById('duelLoot');
  if (top) top.innerHTML = upDuelTopHTML();
  if (tele) { tele.innerHTML = upDuelTeleHTML(); tele.style.display = DUEL.over ? 'none' : 'flex'; }
  if (log) log.innerHTML = '<b>' + upT('제 ' + DUEL.turn + '합', 'Bout ' + DUEL.turn) + '</b><span>' + DUEL.log + '</span>';
  if (acts) {
    acts.innerHTML = upDuelActsHTML();
    acts.querySelectorAll('[data-updact]').forEach(b => { b.onclick = () => { if (!b.disabled) upDuelAct(b.getAttribute('data-updact')); }; });
    const rb = document.getElementById('duelReturn');
    if (rb) rb.onclick = () => upDuelClose();
  }
  if (loot) { loot.innerHTML = DUEL.loot ? upDuelLootHTML() : ''; loot.classList.toggle('on', !!DUEL.loot); }
  const fl = document.getElementById('duelFlash');
  if (fl && DUEL.dmgIn > 0) { fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); DUEL.dmgIn = 0; }
}
function upDuelGearBoardMul() {
  try { const fig = upGearEquipped('figurehead'); return fig ? (UP_GEAR[fig].fx.board || 0) : 0; } catch (e) { return 0; }
}
function upDuelAct(act) {
  if (!DUEL.on || DUEL.over || DUEL.busy) return false;
  if (act === 'heavy' && DUEL.pmo < 30) { try { toast(upT('기세가 부족합니다 (30 필요)', 'Not enough momentum (30 needed)')); } catch (e) { } return false; }
  DUEL.busy = true;
  const intent = DUEL.intent;
  const gm = 1 + upDuelGearBoardMul();
  let dealt = 0, taken = 0, pmoGain = 0, emoDelta = 0, noteKo = '', noteEn = '';
  if (act === 'slash') {
    pmoGain = 10;
    if (intent === 'heavy') { dealt = 15; taken = 24; noteKo = '선제 타격 — 강타가 반쯤 들어오며 양측이 크게 부딪힙니다'; noteEn = 'Rush strike — the heavy blow lands half-way as both captains clash'; }
    else if (intent === 'slash') { dealt = 15; taken = 9; noteKo = '베기끼리 맞부딪혔습니다'; noteEn = 'Slash meets slash'; }
    else { dealt = 4; taken = 0; noteKo = '방어에 막혔습니다 — 적 자세가 흔들립니다'; noteEn = 'Blocked by the guard — her stance shakes'; }
  } else if (act === 'parry') {
    if (intent === 'heavy') { dealt = 24; taken = 0; pmoGain = 25; emoDelta = -15; noteKo = '완벽한 패링! 강타를 받아쳐 큰 반격을 꽂았습니다'; noteEn = 'Perfect parry! The heavy blow turns into a crushing counter'; }
    else if (intent === 'slash') { dealt = 11; taken = 0; pmoGain = 15; emoDelta = -8; noteKo = '패링 성공 — 베기를 흘려 반격했습니다'; noteEn = 'Parry succeeds — her slash slips past into your riposte'; }
    else { dealt = 0; taken = 0; pmoGain = 5; noteKo = '적이 겨제로 칼을 거뒀습니다 — 기세만 다졌습니다'; noteEn = 'A feint — you hold and gather momentum'; }
  } else { /* heavy */
    if (intent === 'guard') { dealt = 25; taken = 0; emoDelta = -12; noteKo = '방어를 깨부쉈습니다! 큰 타격이 들어갑니다'; noteEn = 'Guard broken! The heavy blow crashes home'; }
    else if (intent === 'heavy') { dealt = 20; taken = 26; noteKo = '강타끼리 맞부딪혔습니다 — 양측 모두 휘청입니다'; noteEn = 'Heavy meets heavy — both captains stagger'; }
    else { dealt = 22; taken = 12; noteKo = '강타로 베기를 눌렀습니다'; noteEn = 'Your heavy blow overpowers her slash'; }
  }
  dealt = Math.round(dealt * gm);
  /* 2026-12-21 — 일기토 햅틱: 검격 합 18ms · 크리티컬(완벽 패링/방어 파괴) [20,15,35] */
  try {
    if (typeof haptic === 'function') {
      const crit = (act === 'parry' && intent === 'heavy') || (act === 'heavy' && intent === 'guard');
      if (crit) haptic([20, 15, 35]);
      else if (dealt > 0 || taken > 0) haptic(18);
    }
  } catch (e) { }
  if (act === 'heavy') DUEL.pmo = clamp(DUEL.pmo - 30, 0, 100);
  DUEL.pmo = clamp(DUEL.pmo + pmoGain, 0, 100);
  DUEL.emo = clamp(DUEL.emo + emoDelta + (taken > 0 ? 5 : 0), 0, 100);
  DUEL.ehp = Math.max(0, DUEL.ehp - dealt);
  DUEL.php = Math.max(0, DUEL.php - taken);
  DUEL.dmgIn = taken; DUEL.dmgOut = dealt;
  const dealtTxt = dealt > 0 ? upT('적 -' + dealt, 'enemy -' + dealt) : upT('적 피해 없음', 'no damage to enemy');
  const takenTxt = taken > 0 ? upT(' · 내 -' + taken, ' · you -' + taken) : '';
  const pmoTxt = pmoGain > 0 ? upT(' · 기세 +' + pmoGain, ' · momentum +' + pmoGain) : '';
  DUEL.log = '<em class="gold">' + upT(noteKo, noteEn) + '</em> — ' + dealtTxt + takenTxt + pmoTxt;
  upDuelRender();
  setTimeout(() => {
    if (!DUEL.on) return;
    if (DUEL.ehp <= 0) {
      DUEL.over = true; DUEL.result = 'win'; DUEL.phase = 'over';
      const w = DUEL.w;
      if (w) {
        const g = UP_GEAR[w.gear];
        DUEL.loot = { title: upT('일기토 승리 — 희귀 부품 파밍', 'Duel victory — rare part claimed'), gearName: upT(g.ko, g.en), gearEff: upT(g.effKo, g.effEn), icon: g.icon,
          gold: w.reward, fame: w.fame, sub: upT('「' + w.ko + '」 격파 시', 'On defeating “' + w.en + '”') };
      } else {
        DUEL.loot = { title: upT('일기토 승리 — 적 선장 격파', 'Duel victory — enemy captain downed'), gearName: '', icon: '', gold: 3000, fame: 20, sub: upT('접현 결전', 'Boarding showdown') };
      }
      DUEL.log = upT('<em class="gold">일기토 승리!</em> 적 선장이 갑판에 무릎을 꿇었습니다', '<em class="gold">Duel won!</em> The enemy captain falls to one knee');
      DUEL.busy = false; upDuelRender();
      try { if (typeof haptic === 'function') haptic([20, 15, 35]); } catch (e) { }   /* 일기토 승리 — [20,15,35] */
      try { if (typeof sfx === 'function') sfx('coin', .5); } catch (e) { }
    } else if (DUEL.php <= 0) {
      DUEL.over = true; DUEL.result = 'lose'; DUEL.phase = 'over'; DUEL.loot = null;
      DUEL.log = upT('<em class="red">패배</em> — 갑판에서 밀려났습니다 · 선원과 선체에 손실', '<em class="red">Defeated</em> — driven back across the deck · crew and hull take losses');
      DUEL.busy = false; upDuelRender();
    } else {
      DUEL.turn++;
      upDuelIntentPick();
      DUEL.log = upDuelLogStart();
      DUEL.busy = false; upDuelRender();
    }
  }, 420);
  return true;
}
function upDuelClose() {
  if (!DUEL.on) return;
  const d = document.getElementById('duelUp'); if (d) d.remove();
  const ctx = DUEL.ctx || {}, result = DUEL.result;
  DUEL.on = false; DUEL.over = false; DUEL.busy = false;
  try {
    if (ctx.fromBattle && typeof BAT !== 'undefined' && BAT.E && BAT.P && !BAT.over) {
      if (result === 'win') {
        /* 비현상범 두목 격파 — 접현 결전 보상 (현상범은 batWinSunk 가 현상금·희귀 부품 지급) */
        if (!DUEL.w) { try { S.gold += 3000; S.fame = (S.fame || 0) + 20; try { if (typeof goldWhy === 'function') goldWhy('접현 결전 보상', 'boarding duel'); } catch (e) { } syncHUD(); } catch (e) { } }
        /* 일기토 승리 — 적 선장 제압: 적 함선을 무력화하고 전투 승리 처리 (현상금·희귀 부품 확정 지급) */
        BAT.E.hull = 0; BAT.E.crew = 0; BAT.E.surrendered = false;
        BAT.state = 'choose'; BAT.pending = null; BAT.lock = 0;
        if (typeof batWinSunk === 'function') batWinSunk();
        else if (typeof batCapturePrompt === 'function') batCapturePrompt();
      } else if (result === 'lose') {
        const P = BAT.P;
        P.crew = Math.max(1, Math.round(P.crew * 0.82));
        P.hull = Math.max(1, Math.round(P.hull * 0.86));
        BAT.state = 'anim'; BAT.pending = null; BAT.lock = 0;
        try { toast(upT('일기토 패배 — 선원·선체 손실', 'Duel lost — crew and hull lost'), 2200); } catch (e) { }
        if (P.hull <= 1 && typeof batDefeat === 'function') batDefeat();
        else { BAT.state = 'choose'; batSchedule('next', 0.5); if (typeof batUpdateCmd === 'function') batUpdateCmd(); }
      } else {
        BAT.state = 'choose'; if (typeof batUpdateCmd === 'function') batUpdateCmd();
      }
    }
  } catch (e) { }
  try { if (typeof AUD !== 'undefined' && AUD.on) { if (typeof S !== 'undefined' && S.mode === 'battle') bgmPlay('bgm_battle'); else if (typeof bgmFor === 'function') bgmFor(S.mode); } } catch (e) { }
}
/* 해전 접현 → 일기토 발동 */
try {
  const _upBatInit = batInit;
  batInit = function (target, opt) {
    const r = _upBatInit.apply(this, arguments);
    try { BAT._upDuelDone = false; upApplyGearToBattle(); try { batUpdateCmd(); } catch (e) { } } catch (e) { }
    return r;
  };
  const _upBatPlayerBoard = batPlayerBoard;
  batPlayerBoard = function () {
    try {
      const E = BAT.E, P = BAT.P;
      if (E && P && !BAT.over && BAT.state === 'choose' && !E.surrendered && !BAT._upDuelDone && !DUEL.on && (BAT.dist || 0) <= 470 && upShouldDuel(E)) {
        BAT._upDuelDone = true; BAT.state = 'anim'; BAT.pending = null; BAT.lock = 0;
        const w = (E.def && (E.def.wanted || (E.def.bountyId && upWantedById(E.def.bountyId)))) || null;
        upStartDuel({ def: E.def, wanted: w, boss: !!(E.def && (E.def.kind === 'boss' || E.def.p4boss)), fromBattle: true });
        return true;
      }
    } catch (e) { }
    return _upBatPlayerBoard.apply(this, arguments);
  };
  const _upBatPlayerFire = batPlayerFire;
  batPlayerFire = function () {
    const r = _upBatPlayerFire.apply(this, arguments);
    try {
      if (r && BAT.lastFire && BAT.lastFire.ammo === 'fire' && BAT.P && BAT.P.upFireBurn && BAT.E) {
        BAT.E.burnTurns = Math.max(BAT.E.burnTurns || 0, 2 + BAT.P.upFireBurn);
        if (BAT.lastFire.burn) BAT.lastFire.burn = 3;
      }
    } catch (e) { }
    return r;
  };
} catch (e) { }

/* =========================================================================
   6. 1탭 세이브 파일 백업/불러오기 (.json) + 설정 시트
   ========================================================================= */
const UP_AUX_KEYS = ['cac.fleet', 'cac.ship', 'cac.shipMods', 'cac.shipLook', 'cac.shipLookOwned', 'cac.shipOwned', 'cac.m9hero', 'cac.lang', 'cac.sound', 'cac.ngplus', 'cac.legacy'];
function upWhenText(save) {
  const s = (save && save.s) || (typeof S !== 'undefined' ? S : {}) || {};
  const yr = s.year || 1588, mo = s.mon || 4, da = s.day || 12, mn = (s.min != null ? s.min : 600);
  const hh = Math.floor(mn / 60) % 24, mm = Math.floor(mn % 60);
  return yr + '.' + upPad2(mo) + '.' + upPad2(da) + ' ' + upPad2(hh) + ':' + upPad2(mm);
}
function upSaveFileName(save) {
  const s = (save && save.s) || (typeof S !== 'undefined' ? S : {}) || {};
  const yr = s.year || 1588, mo = s.mon || 4, da = s.day || 12, mn = (s.min != null ? s.min : 600);
  const hh = Math.floor(mn / 60) % 24, mm = Math.floor(mn % 60);
  return 'coc_save_' + yr + '-' + upPad2(mo) + '-' + upPad2(da) + '_' + upPad2(hh) + upPad2(mm) + '.json';
}
function upFleetSummary(save) {
  upEnsure();
  const s = (save && save.s) || {};
  const classes = [];
  try {
    if (save && save.s) {
      if (s.shipClass) classes.push(s.shipClass);
      const fl = s.fleetShips || [];
      for (const fs of fl) if (fs && fs.cls) classes.push(fs.cls);
    } else {
      classes.push(typeof shipClassNow === 'function' ? shipClassNow() : (S.shipClass || 'caravel'));
      if (typeof fleetCompanions === 'function') for (const fs of fleetCompanions()) if (fs && fs.cls) classes.push(fs.cls);
    }
  } catch (e) { }
  if (!classes.length) classes.push('caravel');
  const names = classes.map(c => (typeof shipClassName === 'function' ? shipClassName(c) : c));
  return { n: classes.length, classes: classes, names: names };
}
function upSceneProgress(save) {
  const scs = (typeof m9Scenes === 'function') ? m9Scenes() : ((typeof M9_SCENES !== 'undefined') ? M9_SCENES : []);
  const total = scs.length || 115;
  const beat = (save && typeof save.beat === 'number') ? save.beat : ((typeof M9 !== 'undefined' && M9) ? (M9.beat | 0) : 0);
  const cur = scs[clamp(beat, 0, total - 1)] || scs[0] || {};
  const part = cur.part || 1;
  const ch = cur.ch || 1;
  const starts = [0, window.P2_START || 25, window.P3_START || 55, window.P4_START || 95, total];
  const p0 = starts[clamp(part - 1, 0, 4)] || 0, p1 = starts[clamp(part, 1, 4)] || total;
  /* 2026-12-25(11차) — 진행률은 '지금 씬까지 도달한 몫'으로 센다: 12-5 결론은 15/20 = 75%(예전엔 14/20=70%) . 마지막 씬이면 100% */
  const pct = clamp(Math.round(((beat >= total ? total : beat) - p0 + (beat < total ? 1 : 0)) / Math.max(1, p1 - p0) * 100), 0, 100);
  let nm = null;
  try {
    nm = part === 4 ? (P4_CHNAME && P4_CHNAME[ch]) : part === 3 ? (P3_CHNAME && P3_CHNAME[ch]) : part === 2 ? (P2_CHNAME && P2_CHNAME[ch]) : (typeof M9_CHNAME !== 'undefined' && M9_CHNAME[ch]);
  } catch (e) { }
  const chKo = (nm && nm.ko) || ('Ch' + ch), chEn = (nm && nm.en) || ('Ch' + ch);
  const mainKo = part + '부 ' + chKo, mainEn = 'Part ' + part + ' · ' + chEn;
  let subKo = '', subEn = '';
  if (beat >= total) { subKo = '모든 여정 완결'; subEn = 'All voyages complete'; }
  else if (part === 1) { subKo = '1부 ' + pct + '%'; subEn = 'Part 1 · ' + pct + '%'; }
  else if (part === 2) { subKo = '1부 완결 · 2부 ' + pct + '%'; subEn = 'Part 1 done · Part 2 ' + pct + '%'; }
  else if (part === 3) { subKo = '1·2부 완결 · 3부 ' + pct + '%'; subEn = 'Parts 1–2 done · Part 3 ' + pct + '%'; }
  else { subKo = '1·2·3부 완결 · 4부 ' + pct + '%'; subEn = 'Parts 1–3 done · Part 4 ' + pct + '%'; }
  return { mainKo: mainKo, mainEn: mainEn, subKo: subKo, subEn: subEn, part: part, ch: ch, pct: pct };
}
function upPortSummary() {
  upEnsure(); trInit();
  let pid = 'london';
  try {
    if (typeof SEA !== 'undefined' && SEA.lastPort) pid = SEA.lastPort;
    if (typeof m9PortId === 'function') { const mp = m9PortId(); if (mp && TR_PORTS[mp]) pid = mp; }
  } catch (e) { }
  if (!TR_PORTS[pid]) pid = 'london';
  const lv = trLevel(pid);
  const pn = trPortName(pid);
  const hero = upDuelHero();
  return { pid: pid, ko: pn + ' Lv.' + lv + ' ' + trLevelName(lv), en: pn + ' Lv.' + lv + ' ' + (typeof TR_LEVEL_NAMES !== 'undefined' ? TR_LEVEL_NAMES[clamp(lv, 1, 5) - 1].en : trLevelName(lv)),
    capKo: '선장 ' + hero.ko, capEn: 'Captain ' + hero.en };
}
function upBuildBackup() {
  upEnsure();
  try { if (typeof m9Save === 'function') m9Save(true); } catch (e) { }
  let save = null;
  try { save = JSON.parse(localStorage.getItem('cac.m9save') || 'null'); } catch (e) { }
  if (!save || !save.s) return null;
  const aux = {};
  for (const k of UP_AUX_KEYS) { try { const v = localStorage.getItem(k); if (v != null) aux[k] = v; } catch (e) { } }
  const prog = upSceneProgress(save);
  const fl = upFleetSummary(save);
  const data = {
    app: 'bada-geonneoneun-sigan', kind: 'coc-save-backup', v: 1, t: Date.now(),
    exportedAt: new Date().toISOString(), when: upWhenText(save),
    meta: { gold: Math.round((save.s && save.s.gold) || 0), beat: save.beat, progressKo: prog.mainKo, fleet: fl.n },
    save: save, aux: aux
  };
  const filename = upSaveFileName(save);
  return { filename: filename, data: data, json: JSON.stringify(data, null, 1) };
}
function upParseBackup(text) {
  let j = null;
  try { j = JSON.parse(String(text == null ? '' : text)); } catch (e) { return { ok: false, err: 'json' }; }
  if (!j || typeof j !== 'object' || Array.isArray(j)) return { ok: false, err: 'shape' };
  let save = null, aux = {};
  if (j.kind === 'coc-save-backup' && j.save && typeof j.save === 'object') { save = j.save; aux = (j.aux && typeof j.aux === 'object') ? j.aux : {}; }
  else if (j.s && typeof j.s === 'object' && j.beat != null) { save = j; }
  else return { ok: false, err: 'shape' };
  if (!save.s || typeof save.s !== 'object' || Array.isArray(save.s)) return { ok: false, err: 'state' };
  const scenes = (typeof M9_SCENES !== 'undefined') ? M9_SCENES.length : 115;
  const beatN = Number(save.beat);
  if (!isFinite(beatN) || beatN < 0 || beatN > scenes + 4) return { ok: false, err: 'beat' };
  save.beat = Math.round(beatN);
  if (save.v == null) save.v = 4;
  const s = save.s;
  if (typeof s.gold !== 'number' || !isFinite(s.gold) || s.gold < 0) return { ok: false, err: 'gold' };
  if (s.cargo != null && (typeof s.cargo !== 'object' || Array.isArray(s.cargo))) return { ok: false, err: 'cargo' };
  if (s.invest != null && (typeof s.invest !== 'object' || Array.isArray(s.invest))) return { ok: false, err: 'invest' };
  return { ok: true, save: save, aux: aux };
}
function upSaveErrText(err) {
  const map = {
    json: ['파일을 읽을 수 없습니다 — 올바른 JSON 세이브 파일이 아닙니다.', 'Cannot read the file — not a valid JSON save.'],
    shape: ['세이브 파일 형식이 아닙니다.', 'Not a save-file format.'],
    state: ['세이브 데이터가 손상되었습니다 (상태 없음).', 'Save data is damaged (missing state).'],
    beat: ['세이브 데이터가 손상되었습니다 (진행 지점 오류).', 'Save data is damaged (bad progress point).'],
    gold: ['세이브 데이터가 손상되었습니다 (소지금 오류).', 'Save data is damaged (bad gold value).'],
    cargo: ['세이브 데이터가 손상되었습니다 (화물 오류).', 'Save data is damaged (bad cargo).'],
    invest: ['세이브 데이터가 손상되었습니다 (투자 오류).', 'Save data is damaged (bad investment).'],
    read: ['파일을 읽지 못했습니다.', 'Could not read the file.']
  };
  const a = map[err] || ['세이브 파일을 불러올 수 없습니다.', 'Could not load the save file.'];
  return upT(a[0], a[1]);
}
function upShowSaveErr(err) {
  const el = document.getElementById('upSaveErr');
  if (el) { el.textContent = upSaveErrText(err); el.classList.remove('hidden'); }
  else { try { toast(upSaveErrText(err), 2600); } catch (e) { } }
}
function upExportSave() {
  const b = upBuildBackup();
  if (!b) { try { toast(upT('저장할 항해가 없습니다', 'There is no voyage to save')); } catch (e) { } return null; }
  try {
    const blob = new Blob([b.json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = b.filename; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    setTimeout(() => { try { a.remove(); URL.revokeObjectURL(url); } catch (e) { } }, 1800);
  } catch (e) {
    try {
      const a = document.createElement('a'); a.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(b.json); a.download = b.filename;
      document.body.appendChild(a); a.click(); setTimeout(() => { try { a.remove(); } catch (e2) { } }, 800);
    } catch (e2) { }
  }
  window.__upLastExport = { filename: b.filename, json: b.json };
  try { if (typeof sfx === 'function') sfx('coin', .35); } catch (e) { }
  try { toast(upT('세이브 파일 저장 — ' + b.filename, 'Save file exported — ' + b.filename), 2400); } catch (e) { }
  return b.filename;
}
function upHandleFile(file) {
  if (!file) return;
  const rd = new FileReader();
  rd.onload = () => {
    const parsed = upParseBackup(String(rd.result == null ? '' : rd.result));
    if (!parsed.ok) { upShowSaveErr(parsed.err); return; }
    upShowRestoreConfirm(parsed, file.name || '');
  };
  rd.onerror = () => upShowSaveErr('read');
  rd.readAsText(file);
}
function upShowRestoreConfirm(parsed, fname) {
  const save = parsed.save;
  const prog = upSceneProgress(save);
  const fl = upFleetSummary(save);
  const when = upWhenText(save);
  const gold = Math.round(save.s.gold || 0);
  let h = '<div class="mk-savecard" style="padding:calc(var(--u)*10) calc(var(--u)*12)">' +
    '<div class="mk-sh"><div><small>' + upT('불러올 세이브 파일', 'Save file to restore') + '</small><b>' + when + '</b></div><span class="mk-chip">' + upT('파일 확인됨', 'File verified') + '</span></div>' +
    '<div class="mk-sgrid">' +
      '<div><small>' + upT('소지금', 'Gold') + '</small><b>' + num(gold) + ' G</b></div>' +
      '<div><small>' + upT('함대 ' + fl.n + '척', 'Fleet · ' + fl.n) + '</small><b>' + fl.names.slice(0, 3).join(' · ') + '</b></div>' +
      '<div><small>' + upT('진행', 'Progress') + '</small><b>' + upT(prog.mainKo, prog.mainEn) + '</b><i class="mk-sub">' + upT(prog.subKo, prog.subEn) + '</i></div>' +
      '<div><small>' + upT('파일', 'File') + '</small><b class="up-fname">' + (fname || upSaveFileName(save)) + '</b></div>' +
    '</div></div>' +
    '<p class="mk-snote">' + upT('이 파일을 복원하면 <b>지금 진행 중인 항해가 덮어써집니다.</b> OK를 누르면 즉시 그 항해로 건너갑니다.', 'Restoring this file <b>overwrites your current voyage.</b> Tap Restore to continue from it at once.') + '</p>';
  openSheet(upT('세이브 파일 복원 확인', 'Confirm save restore'), h, [
    [upT('복원하기', 'Restore'), () => upApplyBackup(parsed), 'primary'],
    [upT('취소', 'Cancel'), () => upM9Settings(), 'ghost']
  ]);
  const mb = document.querySelector('#modalBody'); if (mb) mb.classList.add('up-sheet');
}
function upApplyBackup(parsed) {
  if (!parsed || !parsed.ok) return false;
  try {
    localStorage.setItem('cac.m9save', JSON.stringify(parsed.save));
    const aux = parsed.aux || {};
    for (const k in aux) {
      if (aux[k] == null) continue;
      try { localStorage.setItem(k, typeof aux[k] === 'string' ? aux[k] : JSON.stringify(aux[k])); } catch (e) { }
    }
    try { closeSheet(); } catch (e) { }
    if (typeof m9Continue === 'function') m9Continue();
    setTimeout(() => { try { upEnsure(); } catch (e) { } }, 40);
    try { toast(upT('세이브 파일을 복원했습니다 — ' + upWhenText(parsed.save), 'Save file restored — ' + upWhenText(parsed.save)), 2600); } catch (e) { }
    return true;
  } catch (e) { return false; }
}
/* =========================================================================
   2026-12-23 — 세이브 슬롯 UI (자동 cac.m9save 호환 + 수동 슬롯 1~3)
   ========================================================================= */
function upSlotInfo(n) {
  try { return (typeof m9SaveInfo === 'function') ? m9SaveInfo(n) : null; } catch (e) { return null; }
}
function upSlotRowsHTML() {
  const rows = [];
  const mk = (n, ko, en, isAuto) => {
    const info = upSlotInfo(n);
    const d = info ? info.d : null;
    let sub = upT('비어 있음', 'Empty');
    if (d) {
      let pr = null, fl = null;
      try { pr = upSceneProgress(d); } catch (e) { }
      try { fl = upFleetSummary(d); } catch (e) { }
      sub = (pr ? upT(pr.mainKo, pr.mainEn) + ' · ' : '') + num(Math.round((d.s && d.s.gold) || 0)) + ' G' + (fl ? upT(' · 함대 ' + fl.n + '척', ' · fleet ' + fl.n) : '');
    }
    const when = info ? info.when : upT('비어 있음', 'Empty');
    let btns = '';
    if (isAuto) {
      btns = d ? '<button class="mk-slbtn" data-upslot-load="auto">' + upT('불러오기', 'Load') + '</button>' : '';
    } else {
      btns = '<button class="mk-slbtn gold" data-upslot-save="' + n + '">' + upT('저장', 'Save') + '</button>' +
        (d ? '<button class="mk-slbtn" data-upslot-load="' + n + '">' + upT('불러오기', 'Load') + '</button>' : '');
    }
    return '<div class="mk-slot' + (d ? '' : ' empty') + '" data-slotrow="' + n + '">' +
      '<div class="mk-slotinfo"><small>' + upT(ko, en) + ' · ' + when + '</small><b>' + sub + '</b></div>' +
      '<div class="mk-slotbtns">' + btns + '</div></div>';
  };
  rows.push(mk('auto', '자동 저장', 'Auto save', true));
  rows.push(mk(1, '슬롯 1', 'Slot 1', false));
  rows.push(mk(2, '슬롯 2', 'Slot 2', false));
  rows.push(mk(3, '슬롯 3', 'Slot 3', false));
  return '<div class="mk-slots">' + rows.join('') + '</div>';
}
function upSlotSaveNow(n) {
  if (typeof M9 === 'undefined' || !M9.started) { try { toast(upT('저장할 항해가 없습니다', 'No voyage to save')); } catch (e) { } return; }
  const ok = (typeof m9SaveSlot === 'function') && m9SaveSlot(+n);
  if (ok) { try { toast(upT('슬롯 ' + n + '에 저장했습니다', 'Saved to slot ' + n), 1800); } catch (e) { } }
  else { try { toast(upT('저장하지 못했습니다', 'Could not save')); } catch (e) { } }
  try { closeSheet(); } catch (e) { }
  setTimeout(() => { try { upM9Settings(); } catch (e) { } }, 120);
}
function upSlotConfirmSave(n) {
  const info = upSlotInfo(n);
  if (!info || !info.d) { upSlotSaveNow(n); return; }
  const d = info.d;
  let pr = null; try { pr = upSceneProgress(d); } catch (e) { }
  const h = '<p>' + upT('슬롯 ' + n + '에 이미 저장된 항해가 있습니다.', 'Slot ' + n + ' already holds a voyage.') + '</p>' +
    '<p style="font-size:calc(var(--u)*19);color:#c9b78f">' + upT('저장 일시', 'Saved') + ': <b class="gold">' + info.when + '</b>' + (pr ? ' · ' + upT(pr.mainKo, pr.mainEn) : '') + '</p>' +
    '<div class="sep"></div>' +
    '<p>' + upT('지금 항해로 슬롯 ' + n + '번을 <b class="bad">덮어씁니다</b>. 되돌릴 수 없습니다.', 'This overwrites slot ' + n + ' with the current voyage. This cannot be undone.') + '</p>';
  openSheet(upT('슬롯 ' + n + ' 덮어쓰기 확인', 'Overwrite slot ' + n + '?'), h, [
    [upT('덮어쓰기 저장', 'Overwrite'), () => { upSlotSaveNow(n); }, 'primary'],
    [upT('취소', 'Cancel'), () => { closeSheet(); setTimeout(upM9Settings, 120); }, 'ghost']
  ]);
  const mb = document.querySelector('#modalBody'); if (mb) { mb.classList.add('up-sheet'); mb.classList.toggle('up-en', LANG === 'en'); }
}
function upSlotLoadNow(n) {
  try { closeSheet(); } catch (e) { }
  setTimeout(() => { try { m9Continue(n === 'auto' ? undefined : +n); } catch (e) { } }, 120);
}
function upSlotConfirmLoad(n) {
  const info = upSlotInfo(n);
  if (!info || !info.d) { try { toast(upT('빈 슬롯입니다', 'This slot is empty')); } catch (e) { } return; }
  const d = info.d;
  let pr = null; try { pr = upSceneProgress(d); } catch (e) { }
  const name = (n === 'auto') ? upT('자동 저장', 'Auto save') : upT('슬롯 ' + n, 'Slot ' + n);
  const h = '<p>' + upT(name + '의 항해를 불러옵니다.', 'Load the voyage saved in ' + name + '.') + '</p>' +
    '<p style="font-size:calc(var(--u)*19);color:#c9b78f">' + upT('저장 일시', 'Saved') + ': <b class="gold">' + info.when + '</b>' + (pr ? ' · ' + upT(pr.mainKo, pr.mainEn) : '') + '</p>' +
    '<div class="sep"></div>' +
    '<p>' + upT('지금 진행 중인 항해는 이 저장 내용으로 <b class="bad">바뀝니다</b>.', 'The voyage in progress is replaced by this save.') + '</p>';
  openSheet(upT('불러오기 확인 — ' + name, 'Confirm load — ' + name), h, [
    [upT('불러오기', 'Load'), () => { upSlotLoadNow(n); }, 'primary'],
    [upT('취소', 'Cancel'), () => { closeSheet(); setTimeout(upM9Settings, 120); }, 'ghost']
  ]);
  const mb = document.querySelector('#modalBody'); if (mb) { mb.classList.add('up-sheet'); mb.classList.toggle('up-en', LANG === 'en'); }
}

function upM9Settings() {
  upEnsure();
  const info = (typeof m9SaveInfo === 'function') ? m9SaveInfo() : null;
  const s = info ? info.d : null;
  const prog = upSceneProgress(s);
  const fl = upFleetSummary(s);
  const port = upPortSummary();
  const hero = upDuelHero();
  const whenTxt = upWhenText(s);
  const savedChip = s ? upT('자동 저장됨', 'Auto-saved') : upT('아직 저장 전', 'Not saved yet');
  let h = '<div class="m9set mk-set">' +
    '<div class="row"><span>' + upT('언어', 'Language') + '</span><span>' +
      '<button class="btn tiny' + (LANG === 'ko' ? ' primary' : ' ghost') + '" data-lang2="ko">' + T('한국어', 'KOREAN') + '</button> ' +
      '<button class="btn tiny' + (LANG === 'en' ? ' primary' : ' ghost') + '" data-lang2="en">ENGLISH</button></span></div>' +
    '<div class="row"><span>' + upT('소리', 'Sound') + '</span><span><button class="btn tiny ghost" id="m9snd">' +
      ((typeof AUD !== 'undefined' && AUD.on) ? upT('켜짐', 'On') : upT('꺼짐', 'Off')) + '</button></span></div>' +
    '<div class="row"><span>' + upT('스토리', 'Story') + '</span><span>' +
      ((typeof M9 !== 'undefined' && M9.started) ? upT(prog.mainKo + ' 진행 중', prog.mainEn + ' in progress') : upT('시작 전', 'Not started')) + '</span></div>' +
    '<div class="row"><span>' + upT('저장', 'Save') + '</span><span>' + (whenTxt + ' · ' + (s ? upT('자동', 'Auto') : upT('없음', 'None'))) + '</span></div>' +
    '</div><div class="sep"></div>';
  h += '<div class="mk-sec"><span>' + upT('세이브 파일 백업', 'Save-file backup') + '</span><small>' + upT('1탭으로 저장 · 복원', 'One-tap export · restore') + '</small></div>';
  h += '<div class="mk-savecard">' +
    '<div class="mk-sh"><div><small>' + upT('마지막 저장', 'Last saved') + '</small><b>' + whenTxt + '</b></div><span class="mk-chip">' + savedChip + '</span></div>' +
    '<div class="mk-sgrid">' +
      '<div><small>' + upT('소지금', 'Gold') + '</small><b><img class="mk-coin" src="' + iconURI('coin') + '" alt="">' + num(Math.round(S.gold || 0)) + ' G</b></div>' +
      '<div><small>' + upT('함대 ' + fl.n + '척', 'Fleet · ' + fl.n) + '</small><b class="mk-fleet">' +
        fl.classes.slice(0, 3).map(c => '<img src="' + upBase() + 'assets/img/ship8/' + c + '_N.webp" alt="">').join('') +
        '</b><i class="mk-sub">' + fl.names.slice(0, 3).join(' · ') + '</i></div>' +
      '<div><small>' + upT('진행', 'Progress') + '</small><b>' + upT(prog.mainKo, prog.mainEn) + '</b><i class="mk-sub">' + upT(prog.subKo, prog.subEn) + '</i></div>' +
      '<div><small>' + upT('거점', 'Home port') + '</small><b>' + upT(port.ko, port.en) + '</b><i class="mk-sub">' + upT(port.capKo, port.capEn) + '</i></div>' +
    '</div>' +
    '<div class="mk-sincl">' + upT('담기는 것 — 소지금 · 함대 · 항구 투자 · 시세 · 스토리 진행 · 장교/유물', 'Included — gold · fleet · port investments · prices · story · officers & relics') + '</div>' +
  '</div>';
  /* 2026-12-23 — 세이브 슬롯: 자동 저장 + 수동 슬롯 1~3 */
  h += '<div class="mk-sec"><span>' + upT('세이브 슬롯 — 자동 + 수동 3칸', 'Save slots — auto + 3 manual') + '</span><small>' + upT('슬롯별 저장 · 불러오기', 'Save · load per slot') + '</small></div>' + upSlotRowsHTML();
  const fnPreview = upSaveFileName(s);
  h += '<div class="mk-sbwrap">' +
    '<button class="mk-sbtn gold up-sbtn" id="upSaveExport"><span class="mk-sic"><img src="' + upImg('icon_floppy') + '" alt=""></span>' +
      '<span class="mk-stx"><b>' + upT('세이브 파일 저장 (.json)', 'Export save file (.json)') + '</b><small>' + fnPreview + ' ' + upT('내려받기', 'download') + '</small></span></button>' +
    '<button class="mk-sbtn blue up-sbtn" id="upSaveImport"><span class="mk-sic"><img src="' + upImg('icon_folder') + '" alt=""></span>' +
      '<span class="mk-stx"><b>' + upT('세이브 파일 불러오기', 'Import save file') + '</b><small>' + upT('파일을 고르면 확인 후 현재 항해에 복원', 'Pick a file, confirm, then restore to this voyage') + '</small></span></button>' +
    '</div>' +
    '<input type="file" id="upSaveFile" class="up-savefile" accept=".json,application/json,text/plain">' +
    '<div id="upSaveErr" class="up-saveerr hidden"></div>' +
    '<p class="mk-snote">' + upT('버튼 한 번으로 백업 파일이 내려받아지며, 기기를 바꾸거나 브라우저 데이터를 지워도 이 파일 하나로 이어서 항해할 수 있습니다. 불러오기를 누르면 파일을 확인한 뒤 지금 진행이 덮어써집니다.',
      'One tap downloads a backup file. Change device or clear browser data and this single file carries your voyage on. Loading asks you to confirm before it overwrites the current voyage.') + '</p>' +
    '<div class="mk-copy">' + upCopy() + '</div>';
  openSheet(upT('설정', 'Settings'), h, [[upT('닫기', 'Close'), closeSheet, 'ghost']]);
  const mb = document.querySelector('#modalBody'); if (mb) { mb.classList.add('up-sheet'); mb.classList.toggle('up-en', LANG === 'en'); }
  mb.querySelectorAll('[data-lang2]').forEach(b => {
    b.onclick = ev => { ev.stopPropagation(); setLang(b.getAttribute('data-lang2')); closeSheet(); setTimeout(upM9Settings, 160); };
  });
  const sb = document.getElementById('m9snd');
  if (sb) sb.onclick = ev => { ev.stopPropagation(); try { toggleSound(); } catch (e) { } closeSheet(); setTimeout(upM9Settings, 160); };
  const ex = document.getElementById('upSaveExport');
  if (ex) ex.onclick = ev => { ev.stopPropagation(); upExportSave(); };
  const im = document.getElementById('upSaveImport'), fi = document.getElementById('upSaveFile');
  if (im && fi) {
    im.onclick = ev => { ev.stopPropagation(); try { const er = document.getElementById('upSaveErr'); if (er) er.classList.add('hidden'); fi.click(); } catch (e) { } };
    fi.onchange = () => { const f = (fi.files && fi.files[0]) || null; if (f) upHandleFile(f); try { fi.value = ''; } catch (e) { } };
  }
  mb.querySelectorAll('[data-upslot-save]').forEach(b => {
    b.onclick = ev => { ev.stopPropagation(); upSlotConfirmSave(b.getAttribute('data-upslot-save')); };
  });
  mb.querySelectorAll('[data-upslot-load]').forEach(b => {
    b.onclick = ev => { ev.stopPropagation(); upSlotConfirmLoad(b.getAttribute('data-upslot-load')); };
  });
  return true;
}
try { m9Settings = function () { return upM9Settings(); }; } catch (e) { }

/* =========================================================================
   7. 초기화 · 기존 래퍼 연결
   ========================================================================= */
try { trInvestHTML = function (pid) { return upInvestHTML(pid); }; } catch (e) { }
try {
  const _upTrOnNewDay = trOnNewDay;
  trOnNewDay = function () {
    const r = _upTrOnNewDay.apply(this, arguments);
    try { upOnNewDaySettle(); } catch (e) { }
    return r;
  };
} catch (e) { }
try {
  const _upOpenFleetSheet = openFleetSheet;
  openFleetSheet = function () {
    const r = _upOpenFleetSheet.apply(this, arguments);
    try {
      const mb = document.querySelector('#modalBody'); if (!mb) return r;
      const old = mb.querySelector('.up-fleetgear'); if (old) old.remove();
      const wrap = document.createElement('div'); wrap.innerHTML = upFleetGearHTML();
      const gear = wrap.firstElementChild;
      if (!gear) return r;
      const btns = mb.querySelector('#mbtns');
      if (btns && btns.parentNode === mb) mb.insertBefore(gear, btns); else mb.appendChild(gear);
      gear.querySelectorAll('[data-upfleet]').forEach(b => {
        b.onclick = () => { upGearEquip(b.getAttribute('data-upfleet')); openFleetSheet(); };
      });
    } catch (e) { }
    return r;
  };
} catch (e) { }

upEnsure();
try { if (typeof S !== 'undefined' && S.wanted && !S.wanted.accepted) { S.wanted.accepted = {}; S.wanted.defeated = {}; } } catch (e) { }

try { const st=document.getElementById('upStyle'); if(st) st.textContent += '\n#modalBody.up-sheet .mk-rw-t em{white-space:normal !important;line-height:1.3 !important;word-break:keep-all;overflow-wrap:normal;font-size:calc(var(--u)*14.8)}#modalBody.up-sheet .mk-rw-t b{white-space:normal !important}#modalBody.up-sheet .mk-prow b{white-space:normal !important;line-height:1.3 !important}#modalBody.up-sheet .mk-uc .mk-ut em{white-space:normal;line-height:1.32}#modalBody.up-sheet .mk-ut b{white-space:normal;line-height:1.2}#modalBody.up-sheet .mk-bnote{white-space:normal !important;line-height:1.35;overflow:visible !important;text-overflow:clip !important}#modalBody.up-sheet .mk-mini-t b,#modalBody.up-sheet .mk-mini-t small{white-space:normal !important;line-height:1.25;overflow:visible !important;text-overflow:clip !important}#modalBody.up-sheet .mk-mini{align-items:flex-start}#modalBody.up-sheet .mk-sgrid>div{min-width:0}#modalBody.up-sheet .mk-sgrid b{white-space:normal !important;line-height:1.22;overflow-wrap:anywhere}#modalBody.up-sheet .mk-sgrid .mk-sub{white-space:normal !important;line-height:1.3}#modalBody.up-sheet .mk-sincl{white-space:normal !important;line-height:1.4}#modalBody.up-sheet .mk-stx b,#modalBody.up-sheet .mk-stx small{white-space:normal !important;line-height:1.25}#modalBody.up-sheet .mk-sh b{white-space:normal;line-height:1.15}#modalBody.up-sheet .mk-bb-sub{white-space:normal !important;line-height:1.3}#modalBody.up-sheet .mk-trackcap{flex-wrap:wrap;gap:calc(var(--u)*4);line-height:1.3}#modalBody.up-sheet .mk-sec{flex-wrap:wrap;gap:calc(var(--u)*2) calc(var(--u)*8)}#modalBody.up-sheet .mk-uc .mk-uch{gap:calc(var(--u)*4)}#modalBody.up-sheet .mk-ulv{font-size:calc(var(--u)*14.5)}#modalBody.up-en .mk-lv span{font-size:calc(var(--u)*19.5);white-space:nowrap}#modalBody.up-en .mk-lv b{font-size:calc(var(--u)*30)}#modalBody.up-en .mk-lv em{font-size:calc(var(--u)*17.5)}#modalBody.up-en .mk-lv{gap:calc(var(--u)*4)}#modalBody.up-en .mk-utag{font-size:calc(var(--u)*14.5)}#modalBody.up-en .mk-ut b{font-size:calc(var(--u)*17.5)}#modalBody.up-sheet .mk-ut b{word-break:keep-all;overflow-wrap:normal}#modalBody.up-sheet .mk-sbtn .mk-sic{flex:0 0 auto}'; } catch(e){}

try {
  const st = document.getElementById('upStyle');
  if (st) st.textContent += '\n.mk-slots{display:flex;flex-direction:column;gap:calc(var(--u)*5);margin-bottom:calc(var(--u)*8)}'
    + '\n.mk-slot{display:flex;align-items:center;justify-content:space-between;gap:calc(var(--u)*8);padding:calc(var(--u)*6) calc(var(--u)*9);border-radius:calc(var(--u)*6);border:calc(var(--u)*1.2) solid rgba(201,163,83,.5);background:linear-gradient(180deg,rgba(30,26,22,.92),rgba(10,14,24,.95))}'
    + '\n.mk-slot.empty{opacity:.78;border-style:dashed}'
    + '\n.mk-slotinfo{min-width:0;display:flex;flex-direction:column;line-height:1.25}'
    + '\n.mk-slotinfo small{font-size:calc(var(--u)*16);color:#b7a882}'
    + '\n.mk-slotinfo b{font-size:calc(var(--u)*19);color:#ffe6ab;white-space:normal;word-break:keep-all}'
    + '\n.mk-slotbtns{flex:0 0 auto;display:flex;gap:calc(var(--u)*4)}'
    + '\n.mk-slbtn{height:calc(var(--u)*40);padding:0 calc(var(--u)*10);border-radius:calc(var(--u)*5);border:calc(var(--u)*1.2) solid rgba(201,163,83,.75);background:linear-gradient(180deg,rgba(43,54,82,.95),rgba(15,22,38,.97));color:#ffe6ab;font-family:inherit;font-weight:700;font-size:calc(var(--u)*17);white-space:nowrap;cursor:pointer}'
    + '\n.mk-slbtn.gold{border-color:#ffe6ab;background:linear-gradient(180deg,#f7d488,#d79a3c 45%,#7a4a14);color:#2a1504}'
    + '\n.mk-slbtn:active{filter:brightness(1.12)}';
} catch (e) { }

/* QA · 확인용 공개 핸들 */
window.upQA = {
  ensure: upEnsure, invest: upInvest, gearBuy: upGearBuy, gearEquip: upGearEquip,
  gear: UP_GEAR, share: UP_SHARE, rare: UP_RARE_GOODS, bounties: UP_BOUNTIES, regions: UP_REGIONS,
  wantedById: upWantedById, board: openBountyBoard, loot: upLootSheet,
  duelState: function () {
    return { on: DUEL.on, turn: DUEL.turn, php: DUEL.php, pmax: DUEL.pmax, pmo: DUEL.pmo, ehp: DUEL.ehp, emax: DUEL.emax,
      emo: DUEL.emo, intent: DUEL.intent, pips: DUEL.pips, rec: upDuelRecAct(), over: DUEL.over, result: DUEL.result, busy: DUEL.busy,
      loot: DUEL.loot, log: DUEL.log };
  },
  duelAct: upDuelAct, duelClose: upDuelClose, startDuel: upStartDuel,
  buildBackup: upBuildBackup, parseBackup: upParseBackup, exportSave: upExportSave, applyBackup: upApplyBackup,
  settings: upM9Settings, handleText: function (text) { const p = upParseBackup(text); return p.ok ? { ok: true, when: upWhenText(p.save), gold: p.save.s.gold } : p; },
  move: upGoodMove, marketPick: upMarketPick, hist: upEnsureHist, settle: upOnNewDaySettle,
  progress: upSceneProgress, fleetSummary: upFleetSummary, portSummary: upPortSummary, whenText: upWhenText, fileName: upSaveFileName,
  slots: () => ({ auto: upSlotInfo('auto'), s1: upSlotInfo(1), s2: upSlotInfo(2), s3: upSlotInfo(3) }), saveSlot: m9SaveSlot, slotInfo: upSlotInfo
};
