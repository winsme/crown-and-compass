/* =========================================================================
   61 — 4부 「닻의 계절」 시스템 (Ch11~Ch12, 2026-12-20)
   · 4부 시작(P4_START = 95) · Ch11 리스본 청산소 · Ch12 「크라운 & 컴퍼스」
   · 최종 보스 「검은 닻」 3페이즈 (포격전 → 접현 돌격 → 탄막 총공세 · 페이즈 전환 연출)
   · 남극 「얼어붙은 나침반」 (S.polar 3/3) → 보스 방어력·난이도 완화 + 히든 대사·증거 단서
   · 4대 멀티 엔딩 (왕실 대제독 · 세계 거상 · 자유 해적왕 · 세계 일주 대탐험가) + 공통(이름 없는 선장)
   · 뉴게임+ (계승 기록 4대 엔딩별 세계 효과 · 타이틀 「계승 시작」 버튼)
   · 초반 10분 손맛 보강 (교역소 추천 배지·한 줄 힌트, 첫 해전 한 줄 가이드·긴급 수리)
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* 3부 40씬(55~94)이 끝나는 지점 — 여기부터 4부. (62·63 로딩 전에 확정) */
window.P4_START = (window.M9_SCENES || []).length;   /* 95 */

const P4 = { started: false, iceAcc: 0, _startingNg: false, lastEndingShown: '' };

/* ---------------- 남극 극지 발견물 (S.polar) — Ch11 최종전 연동 ---------------- */
const P4_POLAR_KEYS = ['penguin', 'whale', 'aurora'];
function p4PolarCount() { try { return P4_POLAR_KEYS.filter(k => S.polar && S.polar[k]).length; } catch (e) { return 0; } }
function p4PolarDone() { return p4PolarCount() >= P4_POLAR_KEYS.length; }
function p4PolarEvidence() { try { return !!(M9.flags && M9.flags.p4_polar_evidence); } catch (e) { return false; } }

/* ---------------- 4부 사건·단서 확장 (증언 장부 4번째 묶음) ---------------- */
(function p4ExtendLedger() {
  try {
    if (typeof P2_EVENTS !== 'undefined' && !P2_EVENTS[4]) {
      P2_EVENTS[4] = { ko: 'E4 · 닻의 계절', en: 'E4 · The Season of the Anchor',
        date: { ko: '1589년 겨울', en: 'Winter 1589' },
        sub: { ko: '닻의 청산소 — 최종 봉쇄전과 네 갈래의 바다', en: 'The Anchor’s Clearing House — the final blockade and four seas to come' } };
    }
    if (typeof P2_CLUES === 'undefined') return;
    const ADD = [
      { id: 'c11_compass', ev: 4, title: { ko: '얼어붙은 나침반의 항해 일지', en: 'The Log of the Frozen Compass' },
        text: { ko: '남극 빙하 동굴에서 나온 1571년 첫 거울선의 항해 일지. 「검은 닻」의 첫 계약서에는 저울 없는 닻이 이미 찍혀 있었다 — 최종 기함의 장갑과 포문 배치까지 적혀 있다.', en: 'The 1571 log of the first mirror ship, found in the Antarctic ice cave. The Black Anchor’s first contract already bore the scale-less anchor — and it records her final flagship’s armour and gun lays.' } },
      { id: 'c11_clearing', ev: 4, title: { ko: '청산소 최종 원장', en: 'The Clearing House’s Final Ledger' },
        text: { ko: '리스본 청산소의 최종 원장. 파산한 항구 열두 곳의 채권이 한 탁자에서 계산되고, 맨 마지막 줄에 수장 엘레오노라의 서명이 남아 있다.', en: 'The final ledger of the Lisbon clearing house. The debts of twelve bankrupt ports are reckoned on one table, and at the last line stands Grand Master Eleonora’s signature.' } },
      { id: 'c12_charter', ev: 4, title: { ko: '모두의 바다 정관', en: 'Charter of the Common Sea' },
        text: { ko: '청산 회의에서 펼쳐진 새 정관. 일곱 가문의 증언과 항로가 상회·왕실·자유항 어느 한 곳의 독점이 되지 않도록 적었다.', en: 'The new charter unfolded at the clearing council. Seven houses’ testimonies and sea lanes are written so they never again belong to one house, crown or free port alone.' } }
    ];
    for (const c of ADD) if (!P2_CLUE_BY_ID[c.id]) { P2_CLUES.push(c); P2_CLUE_BY_ID[c.id] = c; }
    if (typeof P2_TRUTH !== 'undefined') {
      P2_TRUTH[4] = [
        { ko: '남극의 얼어붙은 나침반이 「검은 닻」의 약점을 가리킨다', en: 'The frozen compass of Antarctica points to the Black Anchor’s weakness', need: ['c11_compass'] },
        { ko: '청산의 계산은 리스본 청산소의 원장 한 권에서 끝난다', en: 'The reckoning of the clearing ends in one ledger at Lisbon', need: ['c11_clearing'] },
        { ko: '바다는 누구의 독점도 아니게 된다 — 모두의 바다 정관', en: 'The sea belongs to no monopoly — the Charter of the Common Sea', need: ['c12_charter'] }
      ];
    }
  } catch (e) { }
})();

/* ---------------- 4부 최종 보스 「검은 닻」 — 3페이즈 ---------------- */
const P4_BOSS_PHASES = [
  { n: 1, ko: '제1페이즈 · 현측 일제사격', en: 'Phase 1 · Broadside duel', short: { ko: '현측 일제사격', en: 'BROADSIDE DUEL' },
    line: { ko: '두 항렬의 포문이 한꺼번에 열린다 — 옆면을 맞출 때 포격하라', en: 'Two tiers of guns open together — fire when your side bears on her' } },
  { n: 2, ko: '제2페이즈 · 접현 돌격', en: 'Phase 2 · Boarding rush', short: { ko: '접현 돌격', en: 'BOARDING RUSH' },
    line: { ko: '적선이 갈고리를 던지며 붙어 온다 — 거리를 두거나 회피로 받아쳐라', en: 'She closes with grapnels — hold your distance or evade the rush' } },
  { n: 3, ko: '제3페이즈 · 탄막 총공세', en: 'Phase 3 · Firestorm', short: { ko: '탄막 총공세', en: 'FIRESTORM' },
    line: { ko: '현측과 선수 포문이 모두 불을 뿜는다 — 선체가 위험하면 수리하라', en: 'Every gun along her side and bow spits fire — repair when your hull runs low' } }
];
(function p4EnemyTypes() {
  if (typeof BAT_ENEMY_TYPES === 'undefined') return;
  BAT_ENEMY_TYPES.black_anchor_final = { kind: 'black_anchor_final',
    ko: '연맹 최종 기함 「검은 닻」 — 코르넬리스 비트', en: 'League final flagship “Black Anchor” — Cornelis Witt',
    /* 2026-12-25(10차) — 전투 HUD 이름표는 한 줄에 들어가는 짧은 이름(잘림 방지) */
    short: { ko: '「검은 닻」 코르넬리스 비트', en: '“Black Anchor” · Cornelis Witt' },
    /* 1.1.29 Phase5 (#50·#53) — 긴급 수리 2회×18%(옛 5회×30%)로 너프된 만큼 최종전 포문·명중을 소폭 낮춰 완주 가능선 유지: gun 1.44→1.34 · acc 0.61→0.59 */
    hull: 900, crew: 140, gun: 1.34, speed: 0.92, evade: 0.08, acc: 0.59, shots: 6, reload: 2, sailHp: 270,
    prize: 5200, loot: [2000, 3100], board: 1.24, capClass: 'ship_of_line', p4boss: true,
    look: { paint: 'black', sail: 'anchor', figure: 'sea_god', flag: 'royal' } };
})();

/* ---------------- 2026-12-25(10차) — 최종전 밸런스 조정표 ----------------
   프리셋(선체 520 · 예비 목재 5 · 결산 ①② 사용 · 수리 5회)의 실제 수동 플레이로 1→2→3페이즈→엔딩 도달이 가능하도록 맞춘 값.
   9차: 2페이즈 적 선체 62%(558) · 3페이즈 50%(450) · 2·3페이즈 적 장전 -1(매턴 발사) · 아군 회복 없음
        → 2페이즈 27턴에 선체 65/적 441 로 엔딩 도달 불가.
   10차: 페이즈별 적 선체 비율↓ · 적 장전은 2턴 유지 · 페이즈 전환 때 아군 선체 일부 회복 + 예비 목재 +1. */
const P4_BOSS_TUNE = {
  phaseFrac: { 2: 0.34, 3: 0.26 },      /* 페이즈 시작 시 적 선체 = 최대치 × 비율 (36%→34% · 28%→26%) */
  allyHeal: 0.28,                        /* 페이즈 전환 시 아군 선체 회복 = 최대치 × 비율 (25%→28%) */
  allyPlank: 1,                          /* 페이즈 전환 시 예비 목재 +1 (최대치까지) */
  pm: { 1: { gun: 1.00, acc: 1.00, shots: 0, reload: 0 },
        2: { gun: 0.86, acc: 0.93, shots: -1, reload: 0 },   /* Phase5: 긴급 수리 2회·60% 너프에 맞춰 2페이즈 0.88/0.95→0.86/0.93 */
        3: { gun: 0.92, acc: 0.98, shots: 0, reload: 0 } }    /* Phase5: 3페이즈 0.95/1.00→0.92/0.98 */
};
/* 최종전 패배 — 대본 재도전 루프를 끊고 항구 귀환·재출항으로 (10차 P0) */
function p4BossOnDefeat() {
  try {
    if (typeof BAT === 'undefined' || !BAT || !BAT.p4Boss) return false;
    if (BAT.result !== 'defeat') return false;
    const sc = (typeof m9Scene === 'function') ? m9Scene(M9.beat) : null;
    M9.awaitBattle = null; M9.battleDone = 0; M9.battleRes = '';
    M9.on = false; M9.lockTap = false; M9.typing = false;
    try { m9Close(); } catch (e) { }
    if (M9.flags) M9.flags.p4_boss_retry = 1;      /* 다시 출항하면 마틴의 전술 한 줄 → 해전부터 */
    if (sc && sc.id === 'c11-7') M9.si = 0;
    M9.holdUntil = performance.now() + 6000;
    return true;
  } catch (e) { return false; }
}
/* ---------------- 1.1.29 Phase5 (#53) — 최종전 「검은 닻」 시작 전 예상 승률 브리핑 ----------------
   실제 전투 수식(일제 6발·중거리 · 적 2턴 장전 · 페이즈별 1.44→.88→.95 포문 · 아군 페이즈 회복 25% +
   긴급 수리 2회×18% · 결산 ①②③ · 남극 증거 완화)을 그대로 옮긴 500판 몬테카를로. */
function p4BossEstStats() {
  try {
    const def = (typeof BAT_ENEMY_TYPES !== 'undefined' && BAT_ENEMY_TYPES.black_anchor_final) ? Object.assign({}, BAT_ENEMY_TYPES.black_anchor_final) : null;
    if (!def) return null;
    def.hullMax = def.hullMax || def.hull || 900; def.crewMax = def.crewMax || def.crew || 140;
    const cls = shipClassNow(), cb = (typeof SHIP_CLASS_BATTLE !== 'undefined' && SHIP_CLASS_BATTLE[cls]) ? SHIP_CLASS_BATTLE[cls] : SHIP_CLASS_BATTLE.caravel;
    const gunsMod = (typeof shipGunBonus === 'function') ? shipGunBonus(cls) : 0;
    const spd = (typeof shipSpeedFactor === 'function') ? shipSpeedFactor() : 1;
    const m = p4BossMods();
    const hullMax = S.hullMax || 520;
    return {
      cls: cls, gunsMod: gunsMod,
      hull: Math.max(1, Math.min(hullMax, Math.round(S.hull == null ? hullMax : S.hull))), hullMax: hullMax,
      gun: cb.gun * (1 + gunsMod) * ((typeof storesEmpty === 'function' && storesEmpty()) ? 0.70 : 1),
      evade: clamp(cb.evade + Math.max(0, spd - (cb.speed || 1)) * 0.25, 0.03, 0.40),
      reloadMax: Math.max(1, cb.reload - (gunsMod >= 0.20 ? 1 : 0)),
      planks: Math.max(0, Math.floor(S.planks || 0)), planksMax: (S.planksMax || 5),
      polar: !!p4PolarEvidence(), mods: m,
      fin: { testimony: (typeof p2TestCount === 'function' && p2TestCount() >= 5), charter: (typeof p2ClauseCount === 'function' && p2ClauseCount() >= 5), compass: !!p4PolarEvidence() },
      def: def, heroEv: (typeof M9 !== 'undefined' && M9 && M9.hero === 'evelyn')
    };
  } catch (e) { return null; }
}
function p4BossWinEstimate(trials) {
  const I = p4BossEstStats(); if (!I) return null;
  const N = Math.max(60, trials || 500);
  const TN = (typeof P4_BOSS_TUNE !== 'undefined') ? P4_BOSS_TUNE : { phaseFrac: { 2: 0.36, 3: 0.28 }, allyHeal: 0.25, allyPlank: 1, pm: { 1: {}, 2: { gun: 0.88, acc: 0.95, shots: -1, reload: 0 }, 3: { gun: 0.95, acc: 1.0, shots: 0, reload: 0 } } };
  const rnd = Math.random;
  const CFG = Object.assign({ repairs: 2, repairRate: 0.18, allyHeal: null }, (typeof window !== 'undefined' && window.__p4EstCfg) || {});
  const _heal = (CFG.allyHeal != null) ? CFG.allyHeal : TN.allyHeal;
  let wins = 0, turnsSum = 0;
  for (let ti = 0; ti < N; ti++) {
    let pHull = I.hull, pReload = 0, repairLeft = CFG.repairs, planks = I.planks;
    const eHullMax = Math.round(I.def.hullMax * I.mods.hull);
    let eHull = eHullMax, eCrew = I.def.crew;
    const eBase = { gun: +(I.def.gun * I.mods.gun).toFixed(3), acc: Math.min(0.95, +(I.def.acc * I.mods.acc).toFixed(3)), shots: I.def.shots, reloadTurns: I.def.reload || 2 };
    let phase = 1, eGun = eBase.gun, eAcc = eBase.acc, eShots = eBase.shots, eReloadTurns = eBase.reloadTurns, eReload = 0;
    const finUsed = {}; let accDown = 0, win = false;
    if (I.fin.compass) eShots = Math.max(3, eShots - 2);   /* 결산 ③ 나침반 약점 노출: 적 포문 -2 */
    for (let t = 1; t <= 140; t++) {
      /* ---- 아군 턴 ---- */
      let acted = false;
      if (!finUsed.charter && I.fin.charter) { finUsed.charter = 1; accDown = 4; }   /* 결산 ②: 적 명중 -25% (2턴 → 여유 있게 4턴) */
      if (!finUsed.testimony && I.fin.testimony && eHull > eHullMax * 0.30 && pReload <= 0) {
        finUsed.testimony = 1; eHull -= Math.round(eHullMax * 0.22); pReload = I.reloadMax; acted = true;
      }
      if (!acted) {
        /* 실제 규칙: 발사로 P.reload = reloadMax, 턴 끝에 1 감소 → reloadMax 가 1이면 매턴, 2면 두 턴마다 발사 */
        if (pReload > 1) { pReload--; }
        else if (pHull < I.hullMax * 0.50 && repairLeft > 0 && planks > 0 && pHull < I.hullMax * 0.85) {
          pHull = Math.min(I.hullMax, pHull + Math.round(I.hullMax * CFG.repairRate)); planks--; repairLeft--;
        } else {
          let hc = clamp(0.74 - (I.def.evade || 0) + I.gunsMod * 0.08, 0.15, 0.95);
          hc = clamp(hc * (I.heroEv ? 1 : 1.05), 0.06, 0.97);
          hc = clamp(hc, 0.38, 0.97);
          let hits = 0; for (let q = 0; q < 6; q++) if (rnd() < hc) hits++;
          eHull -= hits * 13.5 * I.gun;
          pReload = I.reloadMax;
        }
      }
      if (eHull <= 0) {
        if (phase >= 3) { win = true; turnsSum += t; break; }
        phase++;
        const pm = TN.pm[phase] || TN.pm[1];
        eHull = Math.max(1, Math.round(eHullMax * (phase === 2 ? TN.phaseFrac[2] : TN.phaseFrac[3])));
        eCrew = Math.min(I.def.crew, Math.max(eCrew, Math.round(I.def.crew * (phase === 2 ? 0.62 : 0.42))));
        eGun = +(eBase.gun * pm.gun).toFixed(3); eAcc = Math.min(0.95, +(eBase.acc * pm.acc).toFixed(3));
        eShots = Math.max(3, eShots + pm.shots); eReloadTurns = Math.max(1, eBase.reloadTurns + (pm.reload || 0)); eReload = (phase === 2 ? 0 : 1);
        pHull = Math.min(I.hullMax, pHull + Math.round(I.hullMax * _heal));
        if (TN.allyPlank > 0) planks = Math.min(I.planksMax, planks + TN.allyPlank);
        pReload = 0;
      }
      /* ---- 적 턴 ---- */
      if (eReload > 0) eReload--;
      else {
        const hc = clamp((eAcc * (accDown > 0 ? 0.75 : 1) - I.evade), 0.08, 0.92);
        const expHits = eShots * hc;
        let hits = 0; for (let q = 0; q < eShots; q++) if (rnd() < hc) hits++;
        if (expHits >= 0.4) { const lo = Math.max(0, Math.floor(expHits * 0.6)), hi = Math.max(lo + 1, Math.ceil(expHits * 1.4)); hits = clamp(hits, lo, Math.min(eShots, hi)); }
        pHull -= hits * eGun * 24;
        eReload = Math.max(0, eReloadTurns - 1);
      }
      if (accDown > 0) accDown--;
      if (pHull <= 0) break;
    }
    if (win) wins++;
  }
  return { pct: Math.round(wins / N * 100), trials: N, turns: wins ? Math.round(turnsSum / wins) : 0, inputs: I };
}
function p4BossFightNow(kind) {
  M9.awaitBattle = { kind: kind || 'black_anchor_final' };
  M9.battleDone = 0;
  try { if (M9.flags) delete M9.flags.p4_boss_retry; } catch (e) { }
  try { m9Close(); } catch (e) { }
  try { toast(T('해전 — 「검은 닻」이 포문을 연다', 'Battle — “Black Anchor” opens her ports'), 1800); } catch (e) { }
  setTimeout(() => { try { fadeTo(() => SCENES.battle.enter({ testKind: M9.awaitBattle.kind })); } catch (e) { } }, 500);
}
/* 최종전 출전 직전 브리핑 시트 — 예상 승률·구성 요소·남은 페이즈/회복 안내 */
function p4BossBriefOpen(kind) {
  let est = null; try { est = p4BossWinEstimate(500); } catch (e) { est = null; }
  if (!est) { p4BossFightNow(kind); return; }
  const I = est.inputs;
  const col = est.pct >= 70 ? '#8ee39a' : est.pct >= 45 ? '#ffd980' : '#ff9d7a';
  const lvl = est.pct >= 70 ? T('충분히 이길 만합니다', 'A favourable fight')
    : est.pct >= 45 ? T('해볼 만합니다 — 방심은 금물', 'Winnable — no carelessness')
      : est.pct >= 20 ? T('불리합니다 — 할 수 있는 준비를 더 하세요', 'Unfavourable — prepare what you can')
        : T('매우 불리합니다 — 이대로 나서면 위험합니다', 'Very unfavourable — risky as you stand');
  const kv = (k, v, c) => '<div class="trkv"><span>' + k + '</span><b style="color:' + (c || '#ffe6ab') + '">' + v + '</b></div>';
  let h = '<div class="trcard" style="display:block;text-align:center;padding:calc(var(--u)*10) calc(var(--u)*12)">' +
    '<div style="font-size:calc(var(--u)*17);color:#c98cff;letter-spacing:calc(var(--u)*1);font-weight:700">' + T('예상 승률 (500판 모의)', 'Estimated win chance (500 runs)') + '</div>' +
    '<div style="font-size:calc(var(--u)*54);font-weight:900;color:' + col + ';line-height:1.1">' + est.pct + '%</div>' +
    '<div style="font-size:calc(var(--u)*19);color:#ffe6ab">' + lvl + (est.turns ? T(' · 이길 때 평균 ' + est.turns + '턴', ' · avg ' + est.turns + ' turns to win') : '') + '</div></div>';
  /* 1.1.29 final — 2열 그리드에서 긴 값이 옆 열과 겹치고 우측이 잘리던 것: 전용 1열(.p4brief)로 세로 행 배치 + 값 줄바꿈 허용, 함급은 언어에 맞는 이름(shipClassName)으로 */
  const clsName = (typeof shipClassName === 'function') ? shipClassName(I.cls) : I.cls;
  h += '<div class="trsec">' + T('출전 구성', 'Your line-up') + '</div><div class="trcard p4brief">' +
    kv(T('내 선체', 'Hull'), I.hull + ' / ' + I.hullMax) +
    kv(T('함급 · 포문', 'Ship · guns'), clsName + ' · ×' + (Math.round(I.gun * 100) / 100) + ' · ' + T('장전 ' + (I.reloadMax + 1) + '턴', 'reload ' + (I.reloadMax + 1) + 't')) +
    kv(T('동료 · 개조 보너스', 'Bonuses'), T('포문 개조 +' + Math.round(I.gunsMod * 100) + '% · 회피 ' + Math.round(I.evade * 100) + '%', 'gun mod +' + Math.round(I.gunsMod * 100) + '% · evade ' + Math.round(I.evade * 100) + '%')) +
    kv(T('예비 목재 · 긴급 수리', 'Timber · repairs'), T('목재 ' + I.planks + ' · 수리 ' + BAT_REPAIR_MAX + '회 × 선체 ' + Math.round(I.hullMax * BAT_REPAIR_RATE), 'timber ' + I.planks + ' · ' + BAT_REPAIR_MAX + ' repairs × hull ' + Math.round(I.hullMax * BAT_REPAIR_RATE))) +
    kv(T('결산', 'Reckonings'), [I.fin.testimony ? '①' : null, I.fin.charter ? '②' : null, I.fin.compass ? '③' : null].filter(Boolean).join(' ') || T('없음', 'none'), I.fin.testimony || I.fin.charter || I.fin.compass ? '#ffd980' : '#ff9d7a') +
    kv(T('남극 나침반 증거', 'Antarctic compass'), I.polar ? T('있음 — 「검은 닻」 장갑·포문 -14%/-8%', 'yes — Black Anchor hull −14%, guns −8%') : T('없음', 'no'), I.polar ? '#8ee39a' : '#cbb37d') +
    '</div>';
  h += '<div class="trnote">' +
    T('「검은 닻」은 3페이즈입니다. 페이즈가 넘어갈 때마다 내 선체 28% 회복 + 예비 목재 +1 · 적 선체는 다시 34% → 26% 로 오릅니다. 패배해도 수리비·화물 손실 없이 다시 겨룰 수 있습니다.',
      '“Black Anchor” has 3 phases. At each turn of phase your hull recovers 28% and you gain +1 timber; her hull rises again to 34% → 26%. If you lose, you can fight again with no repair fee and no cargo loss.') +
    '</div>';
  openSheet(T('최종전 — 「검은 닻」', 'Final battle — “Black Anchor”'), h, [
    [T('⚔ 출전한다', '⚔ Sail into battle'), () => { closeSheet(); p4BossFightNow(kind); }, 'primary'],
    [T('한 번 더 돌아본다', 'Look over the plan again'), () => { closeSheet(); try { M9.on = true; M9.si = Math.max(0, (M9.si || 1) - 1); m9Open(); setTimeout(() => m9Step(), 260); } catch (e) { } }, 'ghost']
  ]);
  try { window.__p4Est = { pct: est.pct, inputs: { hull: I.hull, hullMax: I.hullMax, cls: I.cls, gun: I.gun, gunsMod: I.gunsMod, evade: I.evade, planks: I.planks, polar: I.polar, fin: I.fin } }; } catch (e) { }
}
window.p4BossWinEstimate = p4BossWinEstimate; window.p4BossBriefOpen = p4BossBriefOpen; window.p4BossFightNow = p4BossFightNow;
/* 남극 증거(얼어붙은 나침반) → 보스 방어력·난이도 완화 (실제 수식) */
function p4BossMods() {
  /* 1.1.29 Phase5 (#50·#53) — 긴급 수리 너프로 완화 폭을 조정: 장갑 -14% · 포문 -8% · 조준 -6% (옛 -20%·-14%·-10%) */
  if (p4PolarEvidence()) return { hull: 0.86, gun: 0.92, acc: 0.94, label: { ko: '남극의 나침반 증거 — 「검은 닻」 장갑·포문 -14%/-8%', en: 'Antarctic compass evidence — Black Anchor hull −14%, guns −8%' } };
  return { hull: 1.00, gun: 1.00, acc: 1.00, label: null };
}
function p4BossHud(on, txt) {
  try {
    let el = document.getElementById('p4bossHud');
    if (!on) { if (el) el.style.display = 'none'; return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'p4bossHud';
      el.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);top:calc(var(--u)*272);z-index:18;padding:calc(var(--u)*4) calc(var(--u)*14);border-radius:calc(var(--u)*7);background:rgba(10,8,20,.78);border:calc(var(--u)*1.5) solid #c98cff;color:#ffd980;font-weight:800;font-size:calc(var(--u)*20);pointer-events:none;white-space:nowrap';
      const st = document.getElementById('stage') || document.body; st.appendChild(el);
    }
    el.textContent = txt; el.style.display = 'block';
  } catch (e) { }
}
function p4BossPhaseBanner(phase, ph, info) {
  try {
    /* 9차 — 결산 배너가 떠 있으면 즉시 지워 두 배너가 겹치지 않게 한다(결산으로 페이즈가 넘어가는 순간) */
    document.querySelectorAll('.p4finbanner,.p4phasebanner').forEach(x => x.remove());
    try { toastClear(); } catch (e) { }
    const st = document.getElementById('stage') || document.body;
    const el = document.createElement('div');
    el.className = 'p4phasebanner';
    el.style.cssText = 'position:absolute;left:0;right:0;top:calc(var(--u)*480);text-align:center;z-index:30;pointer-events:none;transition:opacity .35s;opacity:0';
    /* 1.1.29 Phase5 (#53) — 페이즈 전환 안내: 회복량(내 선체 · 적 선체)과 남은 페이즈를 분명히 */
    const _inf = info || {};
    const _rem = Math.max(0, 3 - phase);
    const _line2 = (_inf.healed != null || _inf.ehRec != null)
      ? ('<div style="font-size:calc(var(--u)*20);color:#ffe6ab;margin-top:calc(var(--u)*4);font-weight:700">' +
        T('내 선체 +' + (_inf.healed || 0) + (_inf.pl || 0 ? ' · 예비 목재 +' + _inf.pl : '') + ' · 적 선체 ' + (_inf.eh || 0) + ' 회복(+' + (_inf.ehRec || 0) + ') · 남은 페이즈 ' + _rem,
          'Our hull +' + (_inf.healed || 0) + (_inf.pl || 0 ? ' · spare timber +' + _inf.pl : '') + ' · enemy hull to ' + (_inf.eh || 0) + ' (+' + (_inf.ehRec || 0) + ') · phases left ' + _rem) + '</div>') : '';
    el.innerHTML = '<div style="font-size:calc(var(--u)*19);color:#c98cff;letter-spacing:calc(var(--u)*2);font-weight:700">' +
      T('페이즈 ' + phase + ' / 3', 'PHASE ' + phase + ' / 3') + ' · ' + T('남은 페이즈 ' + _rem, _rem + ' left') + '</div>' +
      '<div style="font-size:calc(var(--u)*42);color:#ffd980;font-weight:900;text-shadow:0 2px 0 #3a1a00,0 0 18px #ff9d3a">' + m9L(ph.short) + '</div>' +
      '<div style="font-size:calc(var(--u)*19);color:#ffe6ab;margin-top:calc(var(--u)*3)">' + m9L(ph.line) + '</div>' + _line2;
    st.appendChild(el);
    try { batP4Layout(); } catch (e) { }
    requestAnimationFrame(() => { el.style.opacity = '1'; try { batP4Layout(); } catch (e) { } });
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => { el.remove(); try { batP4Layout(); } catch (e) { } }, 420); }, 1500);
  } catch (e) { }
}
/* ---------------- 「검은 닻」 결산 버튼 — 1회성 (2026-12-24 · 9차) ----------------
   플레이어가 원하는 타이밍에 직접 누르는 1회성 결산 액션. 실제 게임 변수를 조건으로 쓴다:
   ① 증언의 포격 — 확정 증언 p2TestCount() >= 5 · ② 각인의 사슬 — 각인 p2ClauseCount() >= 5 ·
   ③ 나침반 약점 노출 — 남극 「얼어붙은 나침반」 증거 p4PolarEvidence(). */
const P4_FINISHERS = [
  { id: 'testimony', mark: '①', ko: '증언의 포격', en: 'Salvo of Testimony',
    cond: () => (typeof p2TestCount === 'function') && p2TestCount() >= 5,
    need: () => ({ ko: '확정 증언 ' + ((typeof p2TestCount === 'function') ? p2TestCount() : 0) + ' / 5', en: 'Firm testimony ' + ((typeof p2TestCount === 'function') ? p2TestCount() : 0) + ' / 5' }) },
  { id: 'charter', mark: '②', ko: '각인의 사슬', en: 'Chains of the Charter',
    cond: () => (typeof p2ClauseCount === 'function') && p2ClauseCount() >= 5,
    need: () => ({ ko: '각인 ' + ((typeof p2ClauseCount === 'function') ? p2ClauseCount() : 0) + ' / 5', en: 'Clauses ' + ((typeof p2ClauseCount === 'function') ? p2ClauseCount() : 0) + ' / 5' }) },
  { id: 'compass', mark: '③', ko: '나침반 약점 노출', en: 'Expose Weak Point',
    cond: () => (typeof p4PolarEvidence === 'function') && p4PolarEvidence(),
    need: () => ({ ko: '남극 나침반 증거 필요', en: 'Antarctic compass evidence needed' }) }
];
function p4FinisherDef(id) { return P4_FINISHERS.find(f => f.id === id) || null; }
function p4FinisherLine(f) {
  const E = BAT.E; if (!E || !E.def) return '';
  if (f.id === 'testimony') {
    const dmg = Math.max(1, Math.round(E.hullMax * 0.22));
    return T('일곱 가문 포격 · 선체 -' + dmg + ' · 장전 초기화', 'Seven squadrons · hull −' + dmg + ' · guns unloaded');
  }
  if (f.id === 'charter') return T('접현 돌격 봉인 2턴 · 적 명중 −25% 2턴', 'Boarding sealed 2 turns · acc −25% 2 turns');
  const sh0 = E.def.shots, sh1 = Math.max(3, sh0 - 2);
  return T('적 포문 ' + sh0 + '→' + sh1 + '문 · 다음 포격 +40% (1턴)', 'Guns ' + sh0 + '→' + sh1 + ' · next broadside +40% (1 turn)');
}
function p4FinisherState() {
  const B = BAT.p4Boss; if (!B) return [];
  if (!B.finisherUsed) B.finisherUsed = {};
  return P4_FINISHERS.map(f => {
    let ok = false; try { ok = !!f.cond(); } catch (e) { ok = false; }
    return { id: f.id, f: f, ok: ok, used: !!B.finisherUsed[f.id] };
  });
}
function p4FinisherBanner(title, sub) {
  try {
    document.querySelectorAll('.p4finbanner,.p4phasebanner').forEach(x => x.remove());
    try { toastClear(); } catch (e) { }
    const st = document.getElementById('stage') || document.body;
    const el = document.createElement('div');
    el.className = 'p4finbanner';
    el.style.cssText = 'position:absolute;left:0;right:0;top:calc(var(--u)*480);text-align:center;z-index:31;pointer-events:none;transition:opacity .3s;opacity:0';
    el.innerHTML = '<div style="font-size:calc(var(--u)*17);color:#c98cff;letter-spacing:calc(var(--u)*2);font-weight:800">' + T('결산 · 「검은 닻」', 'RECKONING · “BLACK ANCHOR”') + '</div>' +
      '<div style="font-size:calc(var(--u)*40);color:#ffd980;font-weight:900;text-shadow:0 2px 0 #3a1a00,0 0 18px #ff9d3a">' + title + '</div>' +
      (sub ? '<div style="font-size:calc(var(--u)*19);color:#ffe6ab;margin-top:calc(var(--u)*2)">' + sub + '</div>' : '');
    st.appendChild(el);
    try { batP4Layout(); } catch (e) { }
    requestAnimationFrame(() => { el.style.opacity = '1'; try { batP4Layout(); } catch (e) { } });
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => { el.remove(); try { batP4Layout(); } catch (e) { } }, 380); }, 1500);
  } catch (e) { }
}
/* 지휘 패널의 전용 결산 바 — 조건이 충족된 결산 버튼만 보이고, 발동한 버튼은 「사용 완료」 비활성 */
function p4FinisherBar() {
  try {
    const box = document.getElementById('batcmd'); if (!box) return;
    let el = document.getElementById('p4finbar');
    const B = BAT.p4Boss;
    if (!B || !BAT.E || BAT.over) { if (el) { el.style.display = 'none'; el.innerHTML = ''; } return; }
    const st = p4FinisherState();
    if (!st.some(s => s.ok || s.used)) { if (el) { el.style.display = 'none'; el.innerHTML = ''; } return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'p4finbar'; el.className = 'p4finbar';
      const cmds = document.getElementById('bcCmds');
      const sk = document.getElementById('bcSkill');
      if (cmds && cmds.parentNode === box) box.insertBefore(el, (sk && sk.parentNode === box) ? sk : cmds);
      else box.appendChild(el);
    }
    el.style.display = '';
    const can = BAT.state === 'choose' && !BAT.over;
    el.innerHTML = '<div class="p4finhd">' + T('⚖ 결산 — 한 번뿐인 발동', '⚖ Reckoning · once each') + '</div><div class="p4finrow">' +
      st.filter(s => s.ok || s.used).map(s => {
        const f = s.f, used = s.used, dis = used || !can;
        return '<button type="button" class="p4fin' + (used ? ' used' : (dis ? ' wait' : ' ready')) + '" data-p4fin="' + f.id + '"' + (dis ? ' disabled' : '') + '>' +
          '<b>' + f.mark + ' ' + T(f.ko, f.en) + '</b>' +
          '<small>' + (used ? T('사용 완료', 'Used') : p4FinisherLine(f)) + '</small></button>';
      }).join('') + '</div>';
    el.querySelectorAll('[data-p4fin]').forEach(b => {
      b.onclick = () => { if (!b.disabled) p4FinisherUse(b.getAttribute('data-p4fin')); };
    });
  } catch (e) { }
}
function p4FinisherUse(id) {
  const B = BAT.p4Boss, E = BAT.E, P = BAT.P;
  if (!B || !E || !P || BAT.over || BAT.state !== 'choose') return false;
  const f = p4FinisherDef(id); if (!f) return false;
  if (!B.finisherUsed) B.finisherUsed = {};
  if (B.finisherUsed[id]) { toast(T('이미 사용한 결산입니다', 'That reckoning has already been spent')); return false; }
  let okc = false; try { okc = !!f.cond(); } catch (e) { okc = false; }
  if (!okc) { const nd = f.need(); toast(T('조건이 아직 갖춰지지 않았습니다 — ', 'Not yet — ') + T(nd.ko, nd.en)); return false; }
  B.finisherUsed[id] = 1;
  BAT.state = 'anim'; BAT.pending = null; BAT.lock = 0;
  p4FinisherBanner(f.mark + ' ' + T(f.ko, f.en), '');
  try { if (typeof haptic === 'function') haptic([28, 22, 48]); } catch (e) { }
  try { if (typeof sfx === 'function') sfx('fire', .5); } catch (e) { }
  try {
    if (id === 'testimony') {
      /* ① 증언의 포격 — 일곱 가문 함대 지원 포격: 현재 페이즈 최대 HP의 22% + 적 장전 초기화 */
      const h0 = E.hull;
      const plan = Math.max(1, Math.round(E.hullMax * 0.22));
      E.hull = Math.max(0, E.hull - plan);
      const real = Math.round(h0 - E.hull);
      E.reload = Math.max(E.reload || 0, Math.max(1, E.def.reloadTurns || 1));
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i / 7) * TAU + 0.2;
        batFxVolley({ x: E.x + Math.cos(a) * 520, y: E.y + Math.sin(a) * 520 }, E, 2, 1, 'ball', false);
      }
      for (let i = 0; i < 4; i++) BAT.fx.push({ kind: 'hit', x: E.x + batRand(-34, 34), y: E.y + batRand(-26, 26), t: -i * 0.07, life: 0.55, r: 58 });
      batFxText('-' + real, E.x, E.y - 86, '#ffdf9d', { size: 34, weight: 700, life: 1.25 });
      batFxText(T('일곱 가문의 포격!', 'The seven houses fire!'), P.x, P.y - 102, '#ffe6ab', { size: 23, weight: 700, life: 1.25 });
      BAT.shake = 0.7;
      bLog('「' + f.ko + '」 발동! 일곱 가문 함대 지원 포격 — 적 선체 -' + real + ' · 적 장전 초기화',
           '“' + f.en + '”! Squadrons of the seven houses fire — enemy hull −' + real + ' · guns unloaded');
      BAT.lastFinisher = { id: id, dmg: real, reload: E.reload, turn: BAT.turn };
      batUpdateCmd(); batHUD();
      batCheckOutcome();
    } else if (id === 'charter') {
      /* ② 각인의 사슬 — 접현 돌격 봉인 2턴 + 적 명중률 -25% 2턴 */
      B.chainRushBlock = 2; B.accDebuffTurns = 2;
      BAT.fx.push({ kind: 'chain', x: E.x, y: E.y, t: 0, life: 1.6 });
      batFxText(T('각인의 사슬!', 'Chains of the Charter!'), P.x, P.y - 102, '#ffe6ab', { size: 23, weight: 700, life: 1.25 });
      batFxText(T('접현 봉인 · 적 명중 −25%', 'Boarding sealed · acc −25%'), E.x, E.y - 96, '#ffd980', { size: 21, weight: 600, life: 1.35 });
      BAT.shake = 0.4;
      bLog('「' + f.ko + '」 발동! 약관의 사슬이 적선을 묶는다 — 접현 돌격 봉인 2턴 · 적 명중률 -25% (2턴)',
           '“' + f.en + '”! The charter’s chains bind her — boarding rush sealed 2 turns · enemy accuracy −25% (2 turns)');
      BAT.lastFinisher = { id: id, rushBlock: 2, accDown: 0.25, turn: BAT.turn };
      batUpdateCmd(); batHUD();
      batSchedule('enemy', 0.9);
    } else if (id === 'compass') {
      /* ③ 나침반 약점 노출 — 적 포문 -2문(3페이즈 8→6) + 다음 포격 피해 +40% (1턴) */
      const before = E.def.shots;
      B.gunCut = (B.gunCut || 0) + 2;
      E.def.shots = Math.max(3, before - 2);
      const after = E.def.shots;
      B.critNext = { untilTurn: BAT.turn + 1, mul: 0.4 };
      batFxText(T('약점 노출!', 'Weak point exposed!'), P.x, P.y - 102, '#ffe6ab', { size: 23, weight: 700, life: 1.25 });
      batFxText(T('적 포문 ' + before + '→' + after + '문', 'Enemy guns ' + before + '→' + after), E.x, E.y - 96, '#ffd980', { size: 21, weight: 600, life: 1.35 });
      BAT.shake = 0.4;
      bLog('「' + f.ko + '」 발동! 얼어붙은 나침반이 약점을 가리킨다 — 적 포문 ' + before + '→' + after + '문 · 다음 포격 피해 +40% (1턴)',
           '“' + f.en + '”! The frozen compass marks her weakness — enemy guns ' + before + '→' + after + ' · next broadside +40% (1 turn)');
      BAT.lastFinisher = { id: id, shotsBefore: before, shotsAfter: after, crit: 0.4, turn: BAT.turn };
      batUpdateCmd(); batHUD();
      batSchedule('enemy', 0.9);
    }
  } catch (e) { }
  return true;
}
function p4BossNextPhase() {
  const B = BAT.p4Boss, E = BAT.E; if (!B || !E) return;
  if (B.phase >= 3) return;
  B.phase++;
  const ph = P4_BOSS_PHASES[B.phase - 1];
  const base = B.base;
  const TN = P4_BOSS_TUNE;
  const frac = (B.phase === 2 ? TN.phaseFrac[2] : TN.phaseFrac[3]);
  const _eh0 = Math.round(E.hull);
  E.hull = Math.max(1, Math.round(E.hullMax * frac));
  const _ehRec = Math.max(0, Math.round(E.hull) - _eh0);
  E.crew = Math.min(E.crewMax, Math.max(E.crew, Math.round(E.crewMax * (B.phase === 2 ? 0.62 : 0.42))));
  E.surrendered = false; E.burnTurns = 0;
  const pm = TN.pm[B.phase] || TN.pm[1];
  E.def.gun = +(base.gun * pm.gun).toFixed(3);
  E.def.acc = Math.min(0.95, +(base.acc * pm.acc).toFixed(3));
  E.def.shots = Math.max(3, base.shots + pm.shots - (B.gunCut || 0));   /* 9차 — 「나침반 약점 노출」 결산의 포문 약화는 다음 페이즈에도 유지 */
  E.def.reloadTurns = Math.max(1, base.reloadTurns + pm.reload);
  E.reload = B.phase === 2 ? 0 : 1;
  /* 2026-12-24(8차) P0-1 — 페이즈 전환 소프트락 수정.
     예전에는 state='anim' · lock=1.25 · pending=null 로만 두어 lock 이 끝난 뒤 아무도 턴을 시작하지 않았다 →
     state 가 'anim' 에 머문 채 모든 행동 버튼 비활성 + 턴 정지(2페이즈 부활 후 엔딩 도달 불가).
     이제 전환 배너 뒤에 batNextTurn 을 예약하고, 플레이어 재장전·회피 상태를 풀어 새 페이즈의 첫 플레이어 턴을 정상 시작한다. */
  BAT.over = false; BAT.result = null; BAT.state = 'anim'; BAT.lock = 1.25; BAT.pending = null;
  if (BAT.P) { BAT.P.reload = 0; BAT.P.evadeNext = false; BAT.P.maneuver = false; BAT.P.evadeMul = 0; BAT.P.burn = 0; }
  /* 2026-12-25(10차) — 페이즈 전환 때 아군도 한숨을 돌린다: 선체 일부 회복 + 예비 목재 +1 */
  let _healed = 0, _pl = 0;
  try {
    const P2 = BAT.P;
    if (P2 && TN.allyHeal > 0 && P2.hullMax > 0) {
      const h0 = P2.hull;
      P2.hull = Math.min(P2.hullMax, P2.hull + Math.round(P2.hullMax * TN.allyHeal));
      _healed = Math.round(P2.hull - h0);
      if (TN.allyPlank > 0) { const pmax = (S.planksMax || 5); _pl = Math.min(TN.allyPlank, Math.max(0, pmax - (S.planks || 0))); S.planks = Math.min(pmax, (S.planks || 0) + _pl); try { syncHUD(); } catch (e) { } }
      if (_healed > 0 || _pl > 0) bLog('선원들이 급히 배를 땜질한다 — 내 선체 +' + _healed + (_pl ? ' · 예비 목재 +' + _pl : '') + ' · 남은 페이즈 ' + Math.max(0, 3 - B.phase),
        'The crew patch her up in haste — our hull +' + _healed + (_pl ? ' · spare timber +' + _pl : '') + ' · phases left ' + Math.max(0, 3 - B.phase));
    }
  } catch (e) { }
  BAT.shake = 0.75;
  batSchedule('next', 1.25);
  B.trans = (B.trans || 0) + 1;
  B.phaseLog.push({ phase: B.phase, hull: E.hull, hullMax: E.hullMax, gun: E.def.gun, acc: E.def.acc, shots: E.def.shots, reload: E.def.reloadTurns });
  p4BossPhaseBanner(B.phase, ph, { healed: _healed, pl: _pl, eh: Math.round(E.hull), ehRec: _ehRec });
  try { batFxText(m9L(ph.short), E.x, E.y - 120, '#ffd980'); } catch (e) { }
  try { bLog('「검은 닻」 ' + ph.ko + ' — 적 선체 ' + Math.round(E.hull) + '/' + E.hullMax + ' 회복 (+' + _ehRec + ')', '“Black Anchor” ' + ph.en + ' — her hull recovers to ' + Math.round(E.hull) + '/' + E.hullMax + ' (+' + _ehRec + ')'); } catch (e) { }   /* 2026-12-24(8차) — 해전 로그 한 줄을 넘겨 잘리던 긴 문장을 짧은 페이즈 이름으로(안내는 배너·토스트가 맡는다) */
  /* 2026-12-25(11차) — 페이즈 2·3 적 선체 회복(324·252)을 로그로 분명히 알린다 */
  /* 2026-12-25(10차) — 페이즈 배너와 같은 내용의 토스트를 겹쳐 띄우지 않는다(배너가 안내를 맡는다) */
  try { toastClear(); } catch (e) { }
  try { batUpdateCmd(); batHUD(); } catch (e) { }
}

(function p4WrapBattle() {
  if (typeof batInit !== 'function') return;
  const _batInit = batInit, _batWinSunk = batWinSunk, _batEnemyTurn = batEnemyTurn;
  const _batEnemySurrenders = (typeof batEnemySurrenders === 'function') ? batEnemySurrenders : null;
  const _batUpdateCmd = (typeof batUpdateCmd === 'function') ? batUpdateCmd : null;

  batInit = function (target, opt) {
    _batInit.apply(this, arguments);
    try {
      BAT.p4Boss = null;
      const def = BAT.E && BAT.E.def;
      if (def && def.kind === 'black_anchor_final') {
        const m = p4BossMods();
        const B = { phase: 1, phases: 3, trans: 0, polar: p4PolarEvidence(), mods: m, phaseLog: [],
          finisherUsed: {}, gunCut: 0, chainRushBlock: 0, accDebuffTurns: 0, critNext: null,
          base: { hullMax: def.hullMax, gun: def.gun, acc: def.acc, shots: def.shots, reloadTurns: def.reloadTurns } };
        BAT.p4Boss = B;
        /* 남극 「얼어붙은 나침반」 증거 — 장갑·포문·조준 완화 (실제 수치) */
        BAT.E.hullMax = Math.round(BAT.E.hullMax * m.hull);
        BAT.E.hull = BAT.E.hullMax;
        def.gun = +(def.gun * m.gun).toFixed(3);
        def.acc = +(def.acc * m.acc).toFixed(3);
        B.base.gun = def.gun; B.base.acc = def.acc;
        B.phaseLog.push({ phase: 1, hull: BAT.E.hull, hullMax: BAT.E.hullMax, gun: def.gun, acc: def.acc, shots: def.shots, reload: def.reloadTurns, polar: B.polar });
        try {
          bLog('「검은 닻」 — ' + P4_BOSS_PHASES[0].ko + (B.polar ? ' · 남극의 얼어붙은 나침반이 약점을 가리킨다 (장갑·포문 완화)' : ''),
            '“Black Anchor” — ' + P4_BOSS_PHASES[0].en + (B.polar ? ' · the frozen compass points to her weakness (armour & guns eased)' : ''));
          if (B.polar) toast(T('❄ 얼어붙은 나침반의 증거 — 「검은 닻」 장갑·화력 완화', '❄ Frozen compass evidence — Black Anchor armour & guns eased'), 3000);
        } catch (e) { }
        try { batUpdateCmd(); batHUD(); } catch (e) { }
      }
    } catch (e) { }
  };

  batWinSunk = function () {
    try {
      const B = BAT.p4Boss;
      if (B && B.phase < 3 && BAT.E && !BAT.over) {
        /* 적 선체가 0 이 되어도 다음 페이즈로 넘어간다 (최종 기함은 3페이즈 모두 격파해야 침몰) */
        if (BAT.E.hull <= 0) { p4BossNextPhase(); return; }
      }
    } catch (e) { }
    return _batWinSunk.apply(this, arguments);
  };

  if (_batEnemySurrenders) {
    batEnemySurrenders = function () {
      try { if (BAT.p4Boss) return false; } catch (e) { }   /* 최종 기함은 항복하지 않는다 — 3페이즈 격파 */
      return _batEnemySurrenders.apply(this, arguments);
    };
  }

  batEnemyTurn = function (counter) {
    const B = BAT.p4Boss, E0 = BAT.E;
    const ph0 = B ? B.phase : 0;
    /* 9차 — 「각인의 사슬」 결산: 적 명중률 −25% (2턴). 기본 포격은 E.def.acc 를 읽으므로 호출 동안만 보정 */
    const accMul = (B && B.accDebuffTurns > 0) ? 0.75 : 1;
    let _accSaved = null;
    if (B && E0 && E0.def && accMul !== 1) { _accSaved = E0.def.acc; E0.def.acc = +(_accSaved * accMul).toFixed(3); }
    try { _batEnemyTurn.apply(this, arguments); }
    finally { if (_accSaved != null && E0 && E0.def) E0.def.acc = _accSaved; }
    try {
      if (!B || BAT.over || !BAT.E || !BAT.P) return;
      if (B.phase !== ph0) return;                    /* 페이즈가 바뀌었으면 새 페이즈의 추가 공격은 하지 않는다 */
      if (BAT.state !== 'anim') return;
      /* 9차 — 「각인의 사슬」 결산: 봉인 중에는 2페이즈 접현 돌격이 발동하지 않는다 */
      if (B.phase === 2 && BAT.E.hull > 0 && (B.chainRushBlock || 0) <= 0 && batRand() < 0.55) {
        /* 제2페이즈 — 접현 돌격: 갑판 백병전 (선원·선체 동시 압박) */
        const dmg = Math.max(4, Math.round(BAT.E.def.gun * batRand(9, 15) * 0.6));
        const cl = Math.max(1, Math.round(3 * (typeof m6CrewLossMul === 'function' ? m6CrewLossMul() : 1)));
        const _h0 = BAT.P.hull, _c0 = BAT.P.crew;
        BAT.P.hull = Math.max(0, BAT.P.hull - dmg);
        BAT.P.crew = Math.max(1, BAT.P.crew - cl);
        const _dR = Math.round(_h0 - BAT.P.hull), _cR = _c0 - BAT.P.crew;
        bLog('적의 접현 돌격 — 갑판 백병전! 내 선원 -' + _cR + ' · 선체 -' + _dR,
          'Enemy boarding rush — deck melee! crew -' + _cR + ' · hull -' + _dR);
        batFxText(T('접현 돌격!', 'Boarding!'), BAT.P.x, BAT.P.y - 92, '#ff9d7a');
        BAT.shake = Math.max(BAT.shake, 0.3);
        try { if (typeof haptic === 'function') haptic(36); } catch (e) { }   /* 아군 피격 36ms */
        if (BAT.P.hull <= 0) batSchedule('defeat', 0.9);
        batHUD(); batUpdateCmd();
      } else if (B.phase === 3 && BAT.E.hull > 0 && BAT.P.hull > 0) {
        /* 제3페이즈 — 탄막 총공세: 화염탄 추가 사격 */
        const shots = 4, per = BAT.E.def.gun * 14;
        const hc = clamp(BAT.E.def.acc * accMul * 0.68 - (BAT.P.evadeNext ? 0.2 : 0), 0.05, 0.9);
        let hits = 0, dmg = 0;
        for (let i = 0; i < shots; i++) if (batRand() < hc) { hits++; dmg += per * batRand(0.8, 1.1); }
        dmg = Math.round(dmg * (BAT.P.evadeNext ? 0.5 : 1));
        if (S.cheat && S.cheat.inv) dmg = 0;
        const _fh0 = BAT.P.hull;
        if (dmg > 0) {
          BAT.P.hull = Math.max(0, BAT.P.hull - dmg);
          batFxVolley(BAT.E, BAT.P, shots, hits, 'fire');
          batFxText('-' + Math.round(_fh0 - BAT.P.hull), BAT.P.x, BAT.P.y - 80, '#ff9d7a');
          BAT.shake = Math.max(BAT.shake, 0.34);
          try { if (typeof haptic === 'function') haptic(36); } catch (e) { }   /* 아군 피격 36ms */
        }
        bLog('탄막 총공세 — 화염탄 ' + shots + '발 · ' + hits + '발 명중 · 내 선체 -' + Math.round(_fh0 - BAT.P.hull),
          'Firestorm barrage — ' + shots + ' fire shots · ' + hits + ' hit · our hull -' + Math.round(_fh0 - BAT.P.hull));
        if (BAT.P.hull <= 0) batSchedule('defeat', 0.9);
        batHUD(); batUpdateCmd();
      }
      /* 적 턴이 한 번 끝날 때마다 지속 턴 수를 줄인다 (이번 턴 포함 2턴) */
      if (B.accDebuffTurns > 0) B.accDebuffTurns--;
      if (B.chainRushBlock > 0) B.chainRushBlock--;
    } catch (e) { }
  };

  if (_batUpdateCmd) {
    batUpdateCmd = function () {
      _batUpdateCmd.apply(this, arguments);
      try {
        const B = BAT.p4Boss;
        if (B && BAT.E && !BAT.over) {
          const ph = P4_BOSS_PHASES[B.phase - 1];
          p4BossHud(true, T('⚔ 「검은 닻」 ', '⚔ “Black Anchor” ') + B.phase + ' / 3 · ' + m9L(ph.short) + (B.polar ? T(' · ❄ 나침반 증거', ' · ❄ compass evidence') : ''));
        } else p4BossHud(false);
        p4FinisherBar();
        try { batP4Layout(); } catch (e) { }
      } catch (e) { }
    };
  }
  /* 2026-12-25(10차) — 해전 HUD 매 틱: 최종전 오버레이(보스 HUD·토스트·페이즈/결산 배너)를 배가 없는 띠에 세로로 모은다 */
  if (typeof batHUD === 'function') {
    const _batHUD = batHUD;
    batHUD = function () { const r = _batHUD.apply(this, arguments); try { batP4Layout(); } catch (e) { } return r; };
  }
})();

/* ---------------- 2026-12-25(10차) — 최종전 오버레이 배치 ----------------
   보스 HUD·토스트·페이즈/결산 배너가 적함·아군함·지휘 패널과 겹치지 않도록, 두 배가 차지하지 않는 세로 띠
   (① 턴 배너 아래 ~ 위쪽 배 위 ② 두 배 사잇길 ③ 아래쪽 배 아래 ~ 지휘 패널 위) 중 가장 넓은 곳에 차례로 쌓는다. */
function batP4ShipBand() {
  try {
    if (typeof BAT === 'undefined' || !BAT || !BAT.P || !BAT.E || !BAT.cam) return null;
    const st = document.getElementById('stage'); if (!st) return null;
    const sr = st.getBoundingClientRect(); if (!(sr.width > 0)) return null;
    const kr = sr.width / 720;
    const CHu = sr.height / kr;
    const sf = (typeof batSafe === 'function') ? batSafe() : { t: 150 };
    const s = BAT.cam.s || 1, mid = (typeof batCamMid === 'function') ? batCamMid() : { x: CW / 2, y: CH / 2 };
    const ey = (BAT.E.y - BAT.cam.cy) * s + mid.y, py = (BAT.P.y - BAT.cam.cy) * s + mid.y;
    const bc = document.getElementById('batcmd');
    let bcTop = CHu - 10;
    if (bc && !bc.classList.contains('hidden')) { const br = bc.getBoundingClientRect(); if (br.height > 0) bcTop = (br.top - sr.top) / kr; }
    const HALF = Math.round(128 * s * 0.82);
    const hi = Math.min(ey, py), lo = Math.max(ey, py);
    const bands = [
      { top: Math.round(sf.seaT != null ? sf.seaT : sf.t + 62), bottom: Math.round(hi - HALF - 8) },
      { top: Math.round(lo + HALF + 8), bottom: Math.round(bcTop - 8) },
      { top: Math.round(hi + HALF + 8), bottom: Math.round(lo - HALF - 8) }
    ].filter(b => b.bottom - b.top >= 36);
    bands.sort((a, b) => (b.bottom - b.top) - (a.bottom - a.top));
    return { bands: bands, bcTop: bcTop, CHu: CHu, kr: kr };
  } catch (e) { return null; }
}
function batP4Layout() {
  try {
    if (typeof S === 'undefined' || !S || S.mode !== 'battle' || typeof BAT === 'undefined' || !BAT || !BAT.p4Boss) return;
    const info = batP4ShipBand(); if (!info || !info.bands.length) return;
    const kr = info.kr;
    const items = [];
    const bn = document.querySelector('.p4phasebanner, .p4finbanner');
    const hud = document.getElementById('p4bossHud');
    /* 2026-12-25(10차) — 배너가 떠 있는 동안(1.5초)에는 같은 내용의 보스 HUD 를 잠시 숨겨 자리를 만든다(짧은 화면 640에서 배너가
       지휘 패널을 덮던 것 방지). 배너가 사라지면 바로 다시 보인다. */
    try { if (hud) hud.style.visibility = bn ? 'hidden' : ''; } catch (e) { }
    if (bn) items.push({ el: bn, h: Math.ceil(bn.offsetHeight / kr), banner: true });
    else if (hud && hud.style.display !== 'none' && hud.textContent) items.push({ el: hud, h: Math.ceil(hud.offsetHeight / kr) });
    const to = document.getElementById('toast');
    if (to && !to.classList.contains('overmodal') && !to.classList.contains('overdlg')) {
      /* 페이드아웃 중(opacity>0)에도 자리를 지켜 보스 HUD 가 그 위로 겹쳐 올라가지 않게 */
      let op = 1; try { op = parseFloat(getComputedStyle(to).opacity); } catch (e) { }
      if (to.classList.contains('show') || op > 0.02) items.push({ el: to, h: Math.ceil(to.offsetHeight / kr) });
    }
    if (!items.length) return;
    const gap = 8;
    const total = items.reduce((a, it) => a + it.h, 0) + gap * (items.length - 1);
    const band = info.bands.find(b => (b.bottom - b.top) >= total) || info.bands[0];
    let y;
    if (band.bottom - band.top >= total) y = band.top + Math.max(0, Math.round(((band.bottom - band.top) - total) / 2));
    else y = Math.max(212, band.bottom - total);   /* 넘치면 띠의 아래 끝(지휘 패널 위)에 맞춰 위로 쌓는다 — 지휘 패널·상단 HUD 는 절대 넘지 않는다 */
    for (const it of items) { it.el.style.top = 'calc(var(--u)*' + Math.round(y) + ')'; y += it.h + gap; }
  } catch (e) { }
}

/* 라파엘 몬토야 — 나포·전투 전리품 +15% (실제 지급액) */
(function p4WrapCapture() {
  if (typeof batCaptureChoose !== 'function') return;
  const _choose = batCaptureChoose;
  batCaptureChoose = function (mode) {
    try {
      const ci = BAT.captureInfo;
      const b = (typeof m6PrizeBonus === 'function') ? m6PrizeBonus() : 0;
      if (ci && b > 0 && !ci._p4Prize) {
        ci.lootGold = Math.round(ci.lootGold * (1 + b));
        ci.sellGold = Math.round(ci.sellGold * (1 + b));
        ci._p4Prize = 1;
      }
    } catch (e) { }
    return _choose.apply(this, arguments);
  };
})();

/* ---------------- 4부 시작·저장·복원 ---------------- */
function p4Ensure() {
  try { if (typeof p3Ensure === 'function') p3Ensure(); } catch (e) { }
  if (M9 && M9.flags && M9.flags.p4_started) P4.started = true;
  return P4;
}
function p4Begin() {
  p4Ensure();
  if (!P4.started) {
    try {
      const d0 = S.year * 360 + (S.mon - 1) * 30 + S.day, d1 = 1589 * 360 + 11 * 30 + 5;
      if (d0 < d1) { S.year = 1589; S.mon = 12; S.day = 5; S.min = 8 * 60; }
    } catch (e) { }
    P4.started = true;
    if (M9.flags) M9.flags.p4_started = 1;
    if (S.flags) S.flags.p4 = 1;
    try { p2NewsAdd('리스본 청산소에 수장 엘레오노라가 최후의 청산 회의를 소집한다 — 검은 닻의 계절이 온다', 'At the Lisbon clearing house Grand Master Eleonora calls a last clearing council — the season of the Black Anchor is come'); } catch (e) { }
  }
  /* 남극 극지 발견물 완료(S.polar 3/3) → 히든 대사·증거 플래그 (나침반 일지 증거까지 발동) */
  try {
    if (M9.flags) {
      if (p4PolarDone()) { M9.flags.p4_polar = 1; M9.flags.p4_polar_evidence = 1; }
      else { delete M9.flags.p4_polar; delete M9.flags.p4_polar_evidence; }
    }
  } catch (e) { }
  try { syncHUD(); } catch (e) { }
}
function p4Save() { return { started: !!P4.started }; }
function p4Reset() { P4.started = false; P4.iceAcc = 0; P4.lastEndingShown = ''; try { S.polar = {}; } catch (e) { } }
function p4Load(d) { P4.started = !!(d && d.started); if (P4.started) { try { p2Ensure(); } catch (e) { } } }
function p4PlayScene(idx) {
  idx = clamp(idx, 0, m9Scenes().length - 1);
  M9.beat = idx; M9.si = 0;
  M9.steps = (m9Scene(idx) || {}).steps || [];
  M9.on = true; M9.lockTap = true; M9.awaitBattle = null; M9.battleDone = 0; M9.battleRes = '';
  M9.tutQueue = null;
  m9Open();
  setTimeout(() => { try { if (M9.on) m9Step(); } catch (e) { } }, 280);
}
function p4StartPart4() {
  const e = $('#m9end'); if (e) e.classList.add('hidden');
  m9Stage(false);
  p4Begin();
  M9.started = true;
  /* 1.1.29 (#18) — 4부 로딩 중 배지 번짐 방지: 시작 씬을 바로 잡아 둔다 */
  M9.beat = window.P4_START || 95;
  try { m9Save(true); } catch (err) { }
  try { fadeTo(() => { SCENES.sea.enter({ depart: 'lisbon' }); }); } catch (err) { }
  setTimeout(() => { try { p4PlayScene(window.P4_START); } catch (err) { } }, 760);
}
function p4OnContinue() {
  p4Ensure();
  if (M9.beat === window.P4_START && !M9.seen['c11-1']) { p4StartPart4(); return; }
  if (M9.beat > window.P4_START) p4Begin();
}

/* ---------------- 4부 항해 일지 이름 ---------------- */
const P4_CHNAME = {
  11: { ko: 'Ch11 · 닻의 계절', en: 'Ch11 · The Season of the Anchor' },
  12: { ko: 'Ch12 · 크라운 & 컴퍼스', en: 'Ch12 · Crown & Compass' },
  13: { ko: '후일담 · 모두의 바다', en: 'Afterword · The Common Sea' }
};

/* =========================================================================
   4대 멀티 엔딩 + 공통 엔딩 「이름 없는 선장」
   ========================================================================= */
const P4_ENDING_META = {
  admiral: {
    id: 'admiral', ov: { ko: '4부 완료 · 최종 엔딩 ①', en: 'Part Four complete · Final ending ①' },
    name: { ko: '왕실 대제독', en: 'Royal Grand Admiral' },
    title: { ko: '붉은 십자가와 황금 닻', en: 'The Red Cross and the Golden Anchor' },
    desc: { ko: '여왕의 특허장이 리스본의 회의장에서 펼쳐졌다. 호크 가문의 선장은 왕실 대제독의 검을 받들고, 검은 닻 연맹은 해체되었다. 왕실이 바다의 보험을 관장하고, 일곱 가문에는 배상금이 돌아가고, 약관은 모두에게 공개된다 — 다만 왕실의 세금이 오른다.',
      en: 'The Queen’s letters patent are unfolded in the Lisbon council chamber. The captain of the Hawk line takes up the sword of Royal Grand Admiral, and the Black Anchor League is dissolved. The Crown keeps the sea’s insurance, the seven houses are repaid, and the clause lies open to all — though the Crown’s taxes rise.' },
    epilogue: { ko: '플리머스 제독부 — 새긴 황금 닻 아래, 일곱 가문의 배가 왕실의 기수 아래 나란히 서 있다.',
      en: 'The Admiralty at Plymouth — beneath a new golden anchor, the ships of seven houses lie side by side under the royal ensign.' },
    world: { ko: '왕실이 해상보험을 관장한다 — 다음 회차: 봉쇄는 사라지지만 세율이 오른다 (거래 수수료 +2%p · 해상보험 수리비 -25%)',
      en: 'The Crown keeps sea insurance — next run: blockades are gone, but taxes rise (trade fees +2% · insurance repair −25%)' },
    short: { ko: '세율↑ · 해상보험', en: 'Tax up · Sea insurance' },
    wf: { taxUp: 0.02, insurance: 0.75, blockadeOff: true, branch: false, riskPlus: 0, smuggleBonus: 0, pricesOpen: false },
    color: '#e8c878'
  },
  merchant: {
    id: 'merchant', ov: { ko: '4부 완료 · 최종 엔딩 ②', en: 'Part Four complete · Final ending ②' },
    name: { ko: '세계 거상', en: 'World Merchant' },
    title: { ko: '장부의 주인', en: 'Master of the Ledger' },
    desc: { ko: '청산 입찰에서 연맹의 장부를 통째로 사들인 선장은 세계 최초의 공동 상회를 세웠다. 엘레오노라의 계산은 이제 이 상회의 계산이 된다. 보험료가 절반으로 내려가고, 바다의 위험이 조금 잦아든다 — 다만 누군가는 여전히 계산한다.',
      en: 'The captain who bought the League’s whole ledger at the clearing bid founds the world’s first common trading company. Eleonora’s reckoning is now the company’s reckoning. Premiums fall by half and the sea grows a little safer — yet someone still keeps the accounts.' },
    epilogue: { ko: '세계 최초의 공동 상회 — 리스본의 옛 청산소에 「내 상회」의 깃이 걸리고, 항구마다 지부의 등불이 켜진다.',
      en: 'The world’s first common company — the flag of “My House” hangs over Lisbon’s old clearing house, and a branch lamp burns in every port.' },
    world: { ko: '연맹의 장부가 내 것이 된다 — 다음 회차: 전 항구에 「내 상회」 지부가 있어 교역 수수료 -1%p · 매도가 +3%',
      en: 'The League’s ledger becomes mine — next run: a “My House” branch in every port: trade fees −1% · sale prices +3%' },
    short: { ko: '내 상회 지부', en: 'My House branches' },
    wf: { taxUp: 0, insurance: 1, blockadeOff: false, branch: true, riskPlus: 0, smuggleBonus: 0, pricesOpen: false },
    color: '#8ee39a'
  },
  pirate: {
    id: 'pirate', ov: { ko: '4부 완료 · 최종 엔딩 ③', en: 'Part Four complete · Final ending ③' },
    name: { ko: '자유 해적왕', en: 'Free Pirate King' },
    title: { ko: '국기 없는 바다', en: 'The Flagless Sea' },
    desc: { ko: '약관과 장부가 회의장의 화로에서 타올랐다. 선장은 카리브의 자유 항구에서 국기 없는 바다를 선언한다. 신용의 계산이 끝나고, 바다는 다시 위험해진다 — 그러나 이제 그 바다는 누구의 것도 아니다.',
      en: 'The clause and the ledgers burn in the council hearth. From a free port in the Caribbean the captain declares a flagless sea. The arithmetic of credit is ended and the sea grows dangerous again — but it belongs to no one now.' },
    epilogue: { ko: '카리브의 자유 항구 — 검은 돛도 왕실의 깃도 아닌, 제 깃을 단 배들만이 모인다.',
      en: 'A free port in the Caribbean — no black sail, no royal ensign, only ships wearing colours of their own.' },
    world: { ko: '신용 체계가 무너진다 — 다음 회차: 위험도 +1 (항구 경비 수역 축소) · 밀수 이익 +30%',
      en: 'The credit system falls — next run: danger +1 (smaller harbour safe waters) · smuggling profits +30%' },
    short: { ko: '위험도↑ · 밀수 이익', en: 'Danger up · Smuggling profit' },
    wf: { taxUp: 0, insurance: 1, blockadeOff: false, branch: false, riskPlus: 1, smuggleBonus: 0.30, pricesOpen: false },
    color: '#ff9d7a'
  },
  explorer: {
    id: 'explorer', ov: { ko: '4부 완료 · 최종 엔딩 ④', en: 'Part Four complete · Final ending ④' },
    name: { ko: '세계 일주 대탐험가', en: 'World Circumnavigator' },
    title: { ko: '해도는 모두의 것', en: 'The Chart Belongs to All' },
    desc: { ko: '항로와 시세가 모두에게 공개되고, 남극의 얼어붙은 나침반까지 더해져 해도가 완성되었다. 일곱 가문의 사람들이 다시 세계 일주를 함께 나선다. 봉쇄는 무의미해지고, 바다는 처음으로 모두의 것이 된다.',
      en: 'Sea lanes and prices are opened to all, and with the frozen compass of Antarctica the chart is complete. The people of seven houses set out once more on a voyage round the world. Blockade loses its meaning, and the sea belongs to everyone for the first time.' },
    epilogue: { ko: '세계 일주의 항로 — 북쪽 빙해에서 남극 펭귄 곶까지, 일곱 개의 돛이 같은 지도 위를 지난다.',
      en: 'The round-the-world course — from the northern ice to Penguin Cape in Antarctica, seven sails cross one shared chart.' },
    world: { ko: '항로와 시세가 공개된다 — 다음 회차: 시세표에서 전 항구의 시세를 바로 볼 수 있다 (전 항구 시세 노출)',
      en: 'Sea lanes and prices lie open — next run: every port’s prices are shown at once in the price board (all-port market exposure)' },
    short: { ko: '전 항구 시세 노출', en: 'All-port prices open' },
    wf: { taxUp: 0, insurance: 1, blockadeOff: false, branch: false, riskPlus: 0, smuggleBonus: 0, pricesOpen: true },
    color: '#8cc8ff'
  },
  nameless: {
    id: 'nameless', ov: { ko: '4부 완료 · 공통 엔딩', en: 'Part Four complete · Common ending' },
    name: { ko: '이름 없는 선장', en: 'The Nameless Captain' },
    title: { ko: '바다는 그대로', en: 'The Sea Remains' },
    desc: { ko: '청산의 계절이 지나갔다. 조건을 다 채우지 못한 선장은 이름 없는 채로 바다에 남는다. 일곱 사람은 모두 살아 있고, 거울은 여전히 일곱 개다. 실패가 아니라 열린 결말 — 바다는 다시 도전할 사람을 기다린다.',
      en: 'The season of the anchor has passed. The captain who met none of the final conditions stays on the water without a title. All seven live, and the mirrors are still seven. Not a failure but an open ending — the sea waits for whoever will try again.' },
    epilogue: { ko: '바다는 그대로 — 일곱 가문의 배들이 각자의 항구로 돌아가고, 다음 항해를 약속한다.',
      en: 'The sea remains — the ships of seven houses return to their own ports and promise another voyage.' },
    world: { ko: '계승할 뚜렷한 기록은 없다 — 다음 회차는 평범한 바다에서 시작한다',
      en: 'No clear legacy to carry — the next run begins on an ordinary sea' },
    short: { ko: '기록 없음', en: 'No legacy' },
    wf: { taxUp: 0, insurance: 1, blockadeOff: false, branch: false, riskPlus: 0, smuggleBonus: 0, pricesOpen: false },
    color: '#c9bb99'
  }
};

/* 총자산 — 금화 + 보유 선박 + 함대 + 항구 투자 + 화물 */
function p4TotalAssets() {
  let v = Math.round(S.gold || 0);
  try {
    const V = { bark: 2200, caravel: 3600, frigate: 9000, galleon: 15000, ship_of_line: 24000 };
    for (const k in (S.shipOwned || {})) if (S.shipOwned[k]) v += V[k] || 3000;
    for (const s of (S.fleetShips || [])) v += Math.round((V[s.cls] || 4000) * 0.7);
  } catch (e) { }
  try { if (typeof TR_PORT_IDS !== 'undefined' && typeof trLevel === 'function') for (const p of TR_PORT_IDS) v += (trLevel(p) - 1) * 6000; } catch (e) { }
  try { if (S.cargo) for (const gid in S.cargo) { const c = S.cargo[gid], g = TR_GOOD_BY_ID[gid]; if (g && c) v += Math.round((c.avg || 0) * (c.qty || 0)); } } catch (e) { }
  return Math.round(v);
}
function p4InvestTotal() {
  let n = 0;
  try { if (typeof TR_PORT_IDS !== 'undefined' && typeof trLevel === 'function') for (const p of TR_PORT_IDS) n += (trLevel(p) - 1); } catch (e) { }
  return n;
}
function p4Stats() {
  try { if (typeof p2Ensure === 'function') p2Ensure(); } catch (e) { }
  const fl = M9.flags || {};
  return {
    royal: Math.round(S.royal || 0), fame: Math.round(S.fame || 0), notoriety: Math.round(S.notoriety || 0),
    gold: Math.round(S.gold || 0), assets: p4TotalAssets(), invest: p4InvestTotal(),
    fleet: (typeof fleetSize === 'function') ? fleetSize() : 1, crew: (S.crewList || []).length,
    testimony: (typeof p2TestCount === 'function') ? p2TestCount() : 0,
    pub: (typeof P2 !== 'undefined' && P2 && P2.pub) ? Object.keys(P2.pub).length : 0,
    clues: (typeof p2ClueCount === 'function') ? p2ClueCount() : 0,
    clauses: (typeof p2ClauseCount === 'function') ? p2ClauseCount() : 0,
    polar: p4PolarCount(), polarDone: p4PolarDone(), evidence: !!fl.p4_polar_evidence, royalAccept: !!fl.p3_royal_accept,
    att: fl.p4_att_break ? 'break' : (fl.p4_att_bid ? 'bid' : (fl.p4_att_burn ? 'burn' : (fl.p4_att_open ? 'open' : '')))
  };
}
/* 엔딩 조건 판정 — 4대 멀티 엔딩 + 공통(이름 없는 선장) */
/* 1.1.29 Phase5 (#54) — 엔딩 조건 총량 재계산(전리품 50% 하향·긴급 수리 너프 반영):
   · 증언·단서는 10-4·본편 보상으로 자동 충족(증언 21 · 단서 27) → 문턱 유지
   · 왕실 평판 50 → 45 (본편 선택지만으로 도달: 본편 긍정 상한 ≈ 81)
   · 총자산 40,000 → 32,000 (함선·투자 평가액 포함: 전리품 하향 뒤 반복 교역/약탈 부담 경감)
   · 악명 45 → 38 (3부 장부 소각 +10 · 수송선 약탈 +10~14 · 장물 처분 +2 로 도달 가능하게) */
const P4_ENDING_RULES = {
  admiral: (s) => s.att === 'break' && s.royalAccept && s.royal >= 45 && s.testimony >= 5,
  merchant: (s) => s.att === 'bid' && s.testimony >= 4 && s.assets >= 32000 && s.invest >= 2,
  pirate: (s) => s.att === 'burn' && s.notoriety >= 38 && s.testimony >= 5 && s.clues >= 20,
  explorer: (s) => s.att === 'open' && s.testimony >= 5 && s.clues >= 20 && s.polarDone
};
function p4EvalEnding() {
  const s = p4Stats();
  const ok = {};
  for (const k in P4_ENDING_RULES) { try { ok[k] = !!P4_ENDING_RULES[k](s); } catch (e) { ok[k] = false; } }
  let id = 'nameless';
  for (const k of ['admiral', 'merchant', 'pirate', 'explorer']) if (ok[k]) { id = k; break; }
  return { id: id, ok: ok, stats: s };
}
function p4EvalAndFlag() {
  const r = p4EvalEnding();
  if (M9.flags) {
    M9.flags.p4_ending_id = r.id;
    for (const k in P4_ENDING_META) { if (k === r.id) M9.flags['p4_end_' + k] = 1; else delete M9.flags['p4_end_' + k]; }
  }
  return r;
}
function p4EndingMeta() {
  const id = (M9.flags && M9.flags.p4_ending_id) || 'nameless';
  return P4_ENDING_META[id] || P4_ENDING_META.nameless;
}

/* ---------------- 계승 기록 (뉴게임+) — localStorage ---------------- */
const P4_LEGACY_KEY = 'cac.legacy';
const P4_NGPLUS_KEY = 'cac.ngplus';
const P4_ENDINGS_KEY = 'cac.p4endings';
/* 지금까지 달성한 4대 엔딩 — 계승 기록(3칸)과 별도로 영구 보관 + 이번 회차 플래그 */
function p4AchievedEndings() {
  const out = {};
  try {
    const a = JSON.parse(localStorage.getItem(P4_ENDINGS_KEY) || '[]');
    if (Array.isArray(a)) for (const id of a) if (P4_ENDING_META[id] && id !== 'nameless') out[id] = 1;
  } catch (e) { }
  try { for (const k of ['admiral', 'merchant', 'pirate', 'explorer']) if (typeof M9 !== 'undefined' && M9 && M9.flags && M9.flags['p4_end_' + k]) out[k] = 1; } catch (e) { }
  return out;
}
function p4CollectionCounts() {
  let portsSeen = 0, portsTotal = 0;
  try { if (typeof SEA !== 'undefined' && SEA.ports) { const arr = SEA.ports.filter(p => p.id !== 'cove' && p.id !== 'unknown'); portsTotal = arr.length; portsSeen = arr.filter(p => p.seen).length; } } catch (e) { }
  let relics = 0, relicsTotal = 6;
  try {
    if (typeof M6_RELICS !== 'undefined') relicsTotal = M6_RELICS.length;
    const uniq = {}; for (const r of (S.relics || [])) if (r && r.id) uniq[r.id] = 1;
    relics = Object.keys(uniq).length;
  } catch (e) { }
  let ships = 0, shipsTotal = 5;
  try {
    if (typeof SHIP_CLASSES !== 'undefined') shipsTotal = SHIP_CLASSES.length;
    for (const k in (S.shipOwned || {})) if (S.shipOwned[k]) ships++;
  } catch (e) { }
  let endings = 0; const endingsTotal = 4;
  try { endings = Object.keys(p4AchievedEndings()).length; } catch (e) { }
  return { portsSeen: portsSeen, portsTotal: portsTotal, relics: relics, relicsTotal: relicsTotal, ships: ships, shipsTotal: shipsTotal, endings: endings, endingsTotal: endingsTotal };
}
function p4CollectionSummaryLine() {
  const c = p4CollectionCounts();
  return T('⚓ 발견 항구 ' + c.portsSeen + '/' + c.portsTotal + ' · 🏺 유물 ' + c.relics + '/' + c.relicsTotal + ' · ⛵ 선박 ' + c.ships + '/' + c.shipsTotal + ' · 🏁 엔딩 ' + c.endings + '/' + c.endingsTotal,
    '⚓ Harbours ' + c.portsSeen + '/' + c.portsTotal + ' · 🏺 Relics ' + c.relics + '/' + c.relicsTotal + ' · ⛵ Ships ' + c.ships + '/' + c.shipsTotal + ' · 🏁 Endings ' + c.endings + '/' + c.endingsTotal);
}
function p4CollectionBoardHTML() {
  const c = p4CollectionCounts();
  /* 2026-12-24(6차) — 영문 일지에서 「9/ 62」처럼 보이던 간격: 숫자·슬래시 사이에 줄바꿈 없는 공백을 넣는다 */
  const cell = (ico, ko, en, n, m, col) => '<div class="m9jcell"><small>' + ico + '&nbsp;' + T(ko, en) + '</small><b style="color:' + (col || '#ffe6ab') + '">' + n + '<i>&nbsp;/&nbsp;' + m + '</i></b></div>';
  return '<div class="m9jch">📊 ' + T('수집 현황', 'Collection') + '</div><div class="m9jboard">' +
    cell('⚓', '발견 항구', 'Harbours', c.portsSeen, c.portsTotal) +
    cell('🏺', '유물', 'Relics', c.relics, c.relicsTotal) +
    cell('⛵', '선박', 'Ships', c.ships, c.shipsTotal) +
    cell('🏁', '엔딩', 'Endings', c.endings, c.endingsTotal, c.endings > 0 ? '#8ee39a' : '#ffe6ab') +
    '</div>';
}
/* 엔딩 분기 진행 — 스포일러 보호: 실재로 선택하기 전에는 선택 문구·엔딩 정식 이름을 가린다 */
function p4EndingBoardHTML() {
  let st = null;
  try { st = p4Stats(); } catch (e) { return ''; }
  if (!st) return '';
  const ach = p4AchievedEndings();
  const rows = [
    { id: 'admiral', ko: '① 왕실 계열', en: '① Crown line', nko: '왕실 대제독', nen: 'Royal Grand Admiral',
      items: [
        { ok: st.att === 'break', label: st.att === 'break' ? T('4부 선택: 봉쇄선 돌파', 'Part 4: break the blockade') : T('4부 최종 선택', 'Part 4 final choice'), cur: st.att === 'break' ? T('선택함', 'done') : (st.att ? T('다른 길', 'other') : T('미정', 'not yet')) },
        { ok: !!st.royalAccept, label: T('왕실 감찰 수락', 'Accept royal inspection'), cur: st.royalAccept ? T('수락', 'yes') : T('아직', 'no') },
        { ok: st.royal >= 45, label: T('왕실 평판 45+', 'Crown standing 45+'), cur: st.royal + '/45' },
        { ok: st.testimony >= 5, label: T('증언 5+', 'Testimony 5+'), cur: st.testimony + '/5' }
      ] },
    { id: 'merchant', ko: '② 상인 계열', en: '② Merchant line', nko: '세계 거상', nen: 'World Merchant',
      items: [
        { ok: st.att === 'bid', label: st.att === 'bid' ? T('4부 선택: 청산 입찰', 'Part 4: bid in the clearing') : T('4부 최종 선택', 'Part 4 final choice'), cur: st.att === 'bid' ? T('선택함', 'done') : (st.att ? T('다른 길', 'other') : T('미정', 'not yet')) },
        { ok: st.testimony >= 4, label: T('증언 4+', 'Testimony 4+'), cur: st.testimony + '/4' },
        { ok: st.assets >= 32000, label: T('총자산 32,000+', 'Assets 32,000+'), cur: num(st.assets) + ' G' },
        { ok: st.invest >= 2, label: T('항구 투자 2등급+', 'Port investment 2+'), cur: st.invest + '/2' }
      ] },
    { id: 'pirate', ko: '③ 자유 계열', en: '③ Free line', nko: '자유 해적왕', nen: 'Free Pirate King',
      items: [
        { ok: st.att === 'burn', label: st.att === 'burn' ? T('4부 선택: 장부 소각', 'Part 4: burn the ledger') : T('4부 최종 선택', 'Part 4 final choice'), cur: st.att === 'burn' ? T('선택함', 'done') : (st.att ? T('다른 길', 'other') : T('미정', 'not yet')) },
        { ok: st.notoriety >= 38, label: T('악명 38+', 'Notoriety 38+'), cur: st.notoriety + '/38' },
        { ok: st.testimony >= 5, label: T('증언 5+', 'Testimony 5+'), cur: st.testimony + '/5' },
        { ok: st.clues >= 20, label: T('단서 20+', 'Clues 20+'), cur: st.clues + '/20' }
      ] },
    { id: 'explorer', ko: '④ 탐험 계열', en: '④ Explorer line', nko: '세계 일주 대탐험가', nen: 'World Circumnavigator',
      items: [
        { ok: st.att === 'open', label: st.att === 'open' ? T('4부 선택: 항로 공개', 'Part 4: open the lanes') : T('4부 최종 선택', 'Part 4 final choice'), cur: st.att === 'open' ? T('선택함', 'done') : (st.att ? T('다른 길', 'other') : T('미정', 'not yet')) },
        { ok: st.testimony >= 5, label: T('증언 5+', 'Testimony 5+'), cur: st.testimony + '/5' },
        { ok: st.clues >= 20, label: T('단서 20+', 'Clues 20+'), cur: st.clues + '/20' },
        { ok: !!st.polarDone, label: T('남극 「얼어붙은 나침반」 완료', 'Antarctic “Frozen Compass” done'), cur: st.polar + '/3' }
      ] }
  ];
  let h = '<div class="m9jch">🧭&nbsp;' + T('엔딩 분기 진행', 'Ending branches') + '&nbsp;<span style="font-size:calc(var(--u)*16.5);color:#9a8a66;font-weight:500">' + T('(4부에서 최종 선택 · 조건 미달은 미달성)', '(final choice in Part 4 · unmet conditions show as Not yet)') + '</span></div>';
  for (const r of rows) {
    const done = r.items.every(i => i.ok);
    const got = !!ach[r.id];
    const name = got ? T(r.nko, r.nen) : T(r.ko, r.en);
    const chip = got ? ('<span class="m9jchip done">' + T('달성 ✓', 'Achieved ✓') + '</span>') : (done ? ('<span class="m9jchip ready">' + T('조건 충족', 'Ready') + '</span>') : ('<span class="m9jchip off">' + T('미달성', 'Not yet') + '</span>'));
    h += '<div class="m9jendrow' + (got ? ' done' : (done ? ' ready' : '')) + '">' +
      '<div class="m9jehd"><b>' + name + '</b>' + chip + '</div><div class="m9jec">' +
      r.items.map(it => '<span class="m9jci' + (it.ok ? ' ok' : ' no') + '">' + (it.ok ? '✓ ' : '✗ ') + it.label + '&nbsp;·&nbsp;<i>' + it.cur + '</i></span>').join('') +
      '</div></div>';
  }
  h += '<div class="m9jstat">' + T('증언 ' + st.testimony + '/21 · 각인 ' + st.clauses + '/7 · 왕실 평판 ' + st.royal + ' · 명성 ' + st.fame + ' · 악명 ' + st.notoriety + ' · 총자산 ' + num(st.assets) + ' G · 항구 투자 ' + st.invest + '등급 · 극지 발견 ' + st.polar + '/3',
    'Testimony ' + st.testimony + '/21 · Clauses ' + st.clauses + '/7 · Crown ' + st.royal + ' · Fame ' + st.fame + ' · Notoriety ' + st.notoriety + ' · Assets ' + num(st.assets) + ' G · Port investment ' + st.invest + ' · Polar finds ' + st.polar + '/3') + '</div>';
  return h;
}


function p4LegacyList() {
  try {
    const d = JSON.parse(localStorage.getItem(P4_LEGACY_KEY) || 'null');
    if (!d) return [];
    if (Array.isArray(d.slots)) return d.slots;
    return [];
  } catch (e) { return []; }
}
function p4LatestLegacy() { const L = p4LegacyList(); return L.length ? L[L.length - 1] : null; }
function p4SaveLegacy(endingId) {
  try {
    const meta = P4_ENDING_META[endingId] || P4_ENDING_META.nameless;
    const st = p4Stats();
    const rec = {
      v: 1, ending: endingId, label: { ko: meta.name.ko, en: meta.name.en },
      hero: (typeof m9HeroName === 'function') ? m9HeroName() : '', heroId: M9.hero,
      title: LANG === 'en' ? meta.title.en : meta.title.ko,
      at: S.year + '-' + String(S.mon).padStart(2, '0') + '-' + String(S.day).padStart(2, '0'),
      stats: st, worldFlags: Object.assign({}, meta.wf),
      effect: { ko: meta.world.ko, en: meta.world.en }
    };
    const L = p4LegacyList().filter(x => !(x.heroId === rec.heroId && x.ending === rec.ending));
    L.push(rec);
    while (L.length > 3) L.shift();
    localStorage.setItem(P4_LEGACY_KEY, JSON.stringify({ v: 1, slots: L }));
    /* 2026-12-23 — 엔딩 수집(4대 엔딩)은 3칸 계승 기록과 별도로 영구 보관 */
    try {
      if (endingId && P4_ENDING_META[endingId] && endingId !== 'nameless') {
        const a = p4AchievedEndings(); a[endingId] = 1;
        localStorage.setItem(P4_ENDINGS_KEY, JSON.stringify(Object.keys(a)));
      }
    } catch (e) { }
    return rec;
  } catch (e) { return null; }
}
function p4NgActive(kind) {
  if (!P4.ng) return false;
  if (!kind) return true;
  return P4.ng.ending === kind;
}
function p4NgBoot() {
  try {
    const d = JSON.parse(localStorage.getItem(P4_NGPLUS_KEY) || 'null');
    if (d && d.ending) P4.ng = d;
  } catch (e) { }
}
function p4StartNgPlus(rec) {
  rec = rec || p4LatestLegacy();
  if (!rec) return false;
  P4._startingNg = true;
  try {
    m9NewGame();
  } finally { P4._startingNg = false; }
  P4.ng = { ending: rec.ending, worldFlags: Object.assign({}, rec.worldFlags || (P4_ENDING_META[rec.ending] || P4_ENDING_META.nameless).wf), label: rec.label, heroName: rec.hero, from: rec.title };
  try { localStorage.setItem(P4_NGPLUS_KEY, JSON.stringify(P4.ng)); } catch (e) { }
  try {
    if (typeof p2Ensure === 'function') p2Ensure();
    p2NewsAdd('전설의 선장 ' + (rec.hero || '') + '의 계승이 이 바다에 남았다 — 「' + rec.label.ko + '」의 바다 (세율·보험·상회·위험도·시세)',
      'The legacy of the legendary captain ' + (rec.hero || '') + ' remains on this sea — the sea of the ' + rec.label.en);
  } catch (e) { }
  const m = P4_ENDING_META[rec.ending] || P4_ENDING_META.nameless;
  try { toast(T('계승 시작 — ' + m.name.ko + '의 바다 · ' + m.short.ko, 'Legacy voyage — the sea of the ' + m.name.en + ' · ' + m.short.en), 3600); } catch (e) { }
  try { m9Save(true); } catch (e) { }
  return true;
}
/* 타이틀 「계승 시작」 버튼 — 계승 기록이 있으면 표시 */
function p4TitleSync() {
  try {
    const tb = document.querySelector('#title .tbtns'); if (!tb) return;
    const legacy = p4LatestLegacy();
    let b = document.getElementById('btnNg');
    if (!legacy) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('button'); b.id = 'btnNg'; b.className = 'btn ghost';
      b.style.cssText = 'border-color:#c98cff;color:#e9d4ff;font-size:calc(var(--u)*20);letter-spacing:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 calc(var(--u)*10)';
      b.onclick = ev => { ev.stopPropagation(); try { sfx('click', .3); } catch (e) { } p4StartNgPlus(legacy); };
      tb.appendChild(b);
    }
    const meta = P4_ENDING_META[legacy.ending] || P4_ENDING_META.nameless;
    b.textContent = T('계승 시작 — ' + meta.name.ko, 'Legacy — ' + meta.name.en);
    b.setAttribute('data-ending', legacy.ending);
  } catch (e) { }
}

/* ---------------- 뉴게임+ 세계 효과 (실제 수식에 연결) ---------------- */
(function p4NgEffects() {
  /* ① 왕실 대제독 — 세율(수수료 +2%p) / ② 세계 거상 — 내 상회 지부 (수수료 -1%p · 매도가 +3%) */
  if (typeof trFeeBuy === 'function' && typeof trFeeSell === 'function') {
    const _fb = trFeeBuy, _fs = trFeeSell;
    trFeeBuy = function () {
      let f = _fb.apply(this, arguments);
      if (p4NgActive('admiral')) f += 0.02;
      if (p4NgActive('merchant')) f -= 0.01;
      return Math.max(0.004, f);
    };
    trFeeSell = function () {
      let f = _fs.apply(this, arguments);
      if (p4NgActive('admiral')) f += 0.02;
      if (p4NgActive('merchant')) f -= 0.01;
      return Math.max(0.01, f);
    };
  }
  if (typeof trSellPrice === 'function') {
    const _sp = trSellPrice;
    trSellPrice = function () {
      let p = _sp.apply(this, arguments);
      try { if (p4NgActive('merchant')) p = Math.max(1, Math.round(p * 1.03)); } catch (e) { }
      return p;
    };
  }
  /* ① 해상보험 — 수리비 -25% */
  if (typeof m6RepairCost === 'function') {
    const _rc = m6RepairCost;
    m6RepairCost = function () {
      let v = _rc.apply(this, arguments);
      try { if (p4NgActive('admiral')) v = Math.max(1, Math.round(v * 0.75)); } catch (e) { }
      return v;
    };
  }
  /* ③ 자유 해적왕 — 위험도 +1 (항구 경비 수역 300 → 150px) · 밀수 이익 +30% */
  if (typeof seaSafeZone === 'function') {
    const _sz = seaSafeZone;
    seaSafeZone = function (x, y) {
      const r = _sz.apply(this, arguments);
      if (!r || !p4NgActive('pirate')) return r;
      try { for (const p of SEA.ports) if (seaDist(x, y, p.x, p.y) < 150) return p; return null; } catch (e) { return r; }
    };
  }
  if (typeof m5ContraSellPrice === 'function') {
    const _cs = m5ContraSellPrice;
    m5ContraSellPrice = function (g) {
      let v = _cs.apply(this, arguments);
      try { if (p4NgActive('pirate')) v = Math.round(v * 1.30); } catch (e) { }
      return v;
    };
  }
  /* ④ 세계 일주 대탐험가 — 전 항구 시세 노출 (시세표에 전 항구 시세 목록 추가) */
  if (typeof trPricesHTML === 'function') {
    const _ph = trPricesHTML;
    trPricesHTML = function (pid) {
      let h = _ph.apply(this, arguments);
      try { if (p4NgActive('explorer')) h += p4AllPortsPricesHTML(pid); } catch (e) { }
      return h;
    };
  }
})();
function p4AllPortsPricesHTML(pid) {
  if (typeof TR_PORT_IDS === 'undefined' || typeof trPortName !== 'function') return '';
  let h = '<div class="trsec">' + T('계승 — 전 항구 시세 노출 (대탐험가의 해도)', 'Legacy — all ports’ prices open (Circumnavigator’s chart)') + '</div>';
  h += '<div class="trhint">' + T('이전 회차의 항로와 시세가 공개되어 있습니다 — 전 항구의 특산·수요·시세 상태를 한눈에 봅니다.', 'The last voyage’s lanes and prices lie open — every port’s specialties, demands and market states at a glance.') + '</div>';
  let n = 0;
  for (const id of TR_PORT_IDS) {
    const p = TR_PORTS[id]; if (!p) continue;
    n++;
    const sp = (p.spec || []).slice(0, 2).map(g => { const gg = TR_GOOD_BY_ID[g]; return gg ? trGoodName(gg) + ' ' + num(trBuyPrice(id, g)) + ' G' : ''; }).join(' · ');
    const dm = (p.dem || []).slice(0, 2).map(g => { const gg = TR_GOOD_BY_ID[g]; return gg ? trGoodName(gg) : ''; }).join(' · ');
    const sts = [];
    try { for (const cat of TR_CAT_KEYS) { const cs = trCatState(id, cat); if (cs.st !== 'calm') { const si = trStateInfo(cs.st); sts.push(trCatName(cat) + ' ' + trStateLabel(cs.st) + ' ' + (si.mult >= 1 ? '+' : '') + Math.round((si.mult - 1) * 100) + '%'); } } } catch (e) { }
    h += '<div class="p2cl' + (id === pid ? ' on' : '') + '"><span style="flex:0 0 calc(var(--u)*96);color:#ffe6ab">' + trPortName(id) + '</span><span>' +
      T('특산', 'Local') + ' ' + (sp || '—') + ' · ' + T('수요', 'Wanted') + ' ' + (dm || '—') + (sts.length ? ' · ' + sts.join(' · ') : '') + '</span></div>';
  }
  h += '<div class="trnote">' + T('전 ' + n + '항구 시세 노출 — 계승 효과', n + ' ports exposed — legacy effect') + '</div>';
  return h;
}

/* =========================================================================
   초반 10분 손맛 보강 ③ — 플리머스~런던 교역소 「추천」 배지 + 한 줄 힌트
   ========================================================================= */
const P4_EARLY_PORTS = { plymouth: 1, london: 1, dover: 1, bristol: 1 };
const P4_EARLY_REC = {};
function p4EarlyBest(pid) {
  if (!P4_EARLY_PORTS[pid] || typeof trBuyPrice !== 'function') return null;
  try {
    const p = TR_PORTS[pid]; if (!p) return null;
    /* 2026-12-23 — 도달 가능한(발견한) 항구만 추천 대상. 아직 발견 전이면 아는 항구(본항·런던·플리머스)로 */
    const all = ['london', 'plymouth', 'dover', 'bristol', 'lisbon'];
    let ds = all.filter(x => x !== pid && TR_PORTS[x] && (typeof trReachable !== 'function' || trReachable(x)));
    if (!ds.length) ds = all.filter(x => x !== pid && TR_PORTS[x]);
    const key = pid + '|' + (S.mkt ? S.mkt.day : 0) + '|' + ds.join(',');
    if (P4_EARLY_REC[key]) return P4_EARLY_REC[key];
    let best = null;
    for (const gid of (p.spec || [])) {
      if (typeof trUnlocked === 'function' && !trUnlocked(pid, gid)) continue;
      const buy = trBuyPrice(pid, gid);
      for (const d of ds) {
        const s = trSellPrice(d, gid);
        if (!best || (s - buy) > best.profit) best = { buy: buy, sell: s, dest: d, profit: s - buy, good: gid };
      }
    }
    P4_EARLY_REC[key] = best;
    return best;
  } catch (e) { return null; }
}
function p4EarlyRec(pid, gid) {
  const b = p4EarlyBest(pid);
  return (b && b.good === gid) ? b : null;
}
function p4EarlyHint(pid, gid, rec) {
  try {
    const g = TR_GOOD_BY_ID[gid]; if (!g || !rec) return '';
    const dn = trPortName(rec.dest);
    return T('💡 추천 — ' + trGoodName(g) + '을 여기서 ' + num(rec.buy) + ' G에 사서 ' + dn + '에 ' + num(rec.sell) + ' G에 팔면 +' + num(rec.profit) + ' G 이득',
      '💡 Pick — buy ' + trGoodName(g) + ' here at ' + num(rec.buy) + ' G and sell in ' + dn + ' at ' + num(rec.sell) + ' G for +' + num(rec.profit) + ' G');
  } catch (e) { return ''; }
}
function p4EarlyTradeHint(pid) {
  if (!P4_EARLY_PORTS[pid]) return '';
  try {
    const best = p4EarlyBest(pid);
    if (!best || best.profit <= 0) return '';
    const g = TR_GOOD_BY_ID[best.good];
    const dn = trPortName(best.dest);
    return '<div class="trhint p4rec" data-p4rec="' + best.good + '" style="color:#ffe08a;border-color:rgba(232,201,119,.55)">' +
      T('💡 첫 교역 안내 — 이 항구에서 싸게 살 특산품은 「' + trGoodName(g) + '」 ' + num(best.buy) + ' G. 발견한 항구 중 ' + dn + '에 팔면 이득 (' + dn + '에 ' + num(best.sell) + ' G · 개당 +' + num(best.profit) + ' G). 「매입」에서 ＋ 로 수량을 고르고 맨 아래 「매입 확정」을 누르세요.',
        '💡 First-trading tip — the local specialty to buy cheap here is ' + trGoodName(g) + ' at ' + num(best.buy) + ' G. Among discovered ports, sells well in ' + dn + ' (' + dn + ' at ' + num(best.sell) + ' G · +' + num(best.profit) + ' G each). Set the amount with ＋ and tap “Confirm buy” below.') + '</div>';
  } catch (e) { return ''; }
}

/* =========================================================================
   초반 10분 손맛 보강 ② — 첫 해전 한 줄 가이드 + 긴급 수리 (예비 목재)
   ========================================================================= */
function p4RepairTurnCost() { return 1; }
function p4BattleRepairGain() {
  const P = BAT.P; if (!P) return 0;
  /* 1.1.29 Phase5 (#50 · 사용자 확정) — 긴급 수리 회복량을 기존(30%)의 60% = 18% 로 낮춘다(전투당 2회 한도) */
  const rate = (typeof BAT_REPAIR_RATE === 'number') ? BAT_REPAIR_RATE : 0.18;
  return Math.max(1, Math.round(P.hullMax * rate));
}
function p4BattleGuideHTML() {
  try {
    if (S.flags && S.flags.p4_batGuide) return '';
    return '<div class="p4bguide" style="margin-top:calc(var(--u)*4);padding:calc(var(--u)*4) calc(var(--u)*9);border-radius:calc(var(--u)*6);background:rgba(232,201,119,.14);border:calc(var(--u)*1.2) solid rgba(232,201,119,.55);color:#fff0c8;font-size:calc(var(--u)*18);line-height:1.35;text-align:center">' +
      '💡 ' + T('배 옆면 맞출 때 「포격」! 선체가 위험하면 「수리」(예비 목재 1)로 버티세요', 'Fire when your side bears on them! When the hull runs low, use “Repair” (1 spare timber)') + '</div>';
  } catch (e) { return ''; }
}
function p4BattleGuideMark() {
  try {
    if (S.flags && !S.flags.p4_batGuide) {
      S.flags.p4_batGuide = 1;
      try { if (typeof M9 !== 'undefined' && M9 && M9.flags) M9.flags.p4_batGuide = 1; } catch (e) { }
      try { m9Save(true); } catch (e) { }
    }
  } catch (e) { }
}

/* =========================================================================
   m9Fx 확장 — p4eval · noto · p4flag
   ========================================================================= */
(function p4WrapFx() {
  const _fx = m9Fx;
  m9Fx = function (str) {
    if (!str) return;
    const rest = [];
    for (const part of String(str).split('|')) {
      if (!part) continue;
      const a = part.split(':');
      const k = a[0];
      try {
        if (k === 'p4eval') { p4EvalAndFlag(); }
        else if (k === 'noto') { S.notoriety = clamp(Math.round((S.notoriety || 0) + (parseInt(a[1], 10) || 0)), 0, 100); }
        else if (k === 'p4flag') { M9.flags[a[1]] = 1; if (S.flags) S.flags['p4_' + a[1]] = 1; }
        else rest.push(part);
      } catch (e) { rest.push(part); }
    }
    if (rest.length) _fx(rest.join('|'));
    try { syncHUD(); } catch (e) { }
  };
})();

/* =========================================================================
   4부 엔딩 카드 (m9Ending 덮어쓰기) + 3부 → 4부 연결
   ========================================================================= */
function p4EndingBodyHTML(id) {
  const meta = P4_ENDING_META[id] || P4_ENDING_META.nameless;
  const ev = p4EvalEnding();
  const st = ev.stats;
  const fates = [];
  fates.push(T('① 왕실 대제독 — 봉쇄선 돌파 · 왕실 감찰 수락 · 왕실 평판 45+ · 증언 5+', '① Royal Grand Admiral — break the blockade · accept royal inspection · Crown standing 45+ · testimony 5+'));
  fates.push(T('② 세계 거상 — 청산 입찰 · 증언 4+ · 총자산 32,000+ · 항구 투자 2등급+', '② World Merchant — bid in the clearing · testimony 4+ · assets 32,000+ · port investment 2+'));
  fates.push(T('③ 자유 해적왕 — 장부 소각 · 악명 38+ · 증언 5+ · 단서 20+', '③ Free Pirate King — burn the ledger · notoriety 38+ · testimony 5+ · clues 20+'));
  fates.push(T('④ 세계 일주 대탐험가 — 항로 공개 · 증언 5+ · 단서 20+ · 남극 「얼어붙은 나침반」 완료', '④ World Circumnavigator — open the lanes · testimony 5+ · clues 20+ · Antarctic “Frozen Compass” complete'));
  /* 2026-12-24(7차) — 항목이 줄 중간에서 갈라져 「함대 1 / 척」처럼 숫자·단위가 따로 떨어지지 않게 항목별 nowrap */
  const w1 = (m9HeroName ? m9HeroName() : '');
  const statItems = LANG === 'en'
    ? [w1, 'Crown ' + st.royal, 'Fame ' + st.fame, 'Notoriety ' + st.notoriety, 'Assets ' + num(st.assets) + ' G', 'Fleet ' + st.fleet + (st.fleet === 1 ? ' ship' : ' ships'),
       'Testimony ' + st.testimony + ' / 21', 'Clues ' + st.clues, 'Clauses ' + st.clauses + ' / 7', 'Port investment ' + st.invest, 'Polar finds ' + st.polar + ' / 3'].concat(st.evidence ? ['❄ Compass evidence'] : [])
    : [w1, '왕실 평판 ' + st.royal, '명성 ' + st.fame, '악명 ' + st.notoriety, '총자산 ' + num(st.assets) + ' G', '함대 ' + st.fleet + '척',
       '증언 ' + st.testimony + ' / 21', '단서 ' + st.clues, '각인 ' + st.clauses + ' / 7', '항구 투자 ' + st.invest + '등급', '극지 발견물 ' + st.polar + ' / 3'].concat(st.evidence ? ['❄ 나침반 증거 확보'] : []);
  const statLine = '<p style="font-size:calc(var(--u)*16);color:#c9bb99">' + statItems.map(function (x) { return '<span style="white-space:nowrap">' + x + '</span>'; }).join(' · ') + '</p>';
  return '<p class="ov" style="color:' + meta.color + '">' + T(meta.ov.ko, meta.ov.en) + '</p>' +
    '<h2 style="color:' + meta.color + '">' + T(meta.name.ko, meta.name.en) + ' — ' + T(meta.title.ko, meta.title.en) + '</h2>' +
    '<p>' + T(meta.desc.ko, meta.desc.en) + '</p>' +
    '<p style="font-size:calc(var(--u)*17);color:#c9bb99">' + T(meta.epilogue.ko, meta.epilogue.en) + '</p>' +
    statLine +
    '<div class="next" style="border-color:' + meta.color + '">' +
      '<div class="nh" style="color:' + meta.color + '">' + T('다음 회차의 바다 — 뉴게임+ 계승', 'The Next Voyage — New Game+ Legacy') + '</div>' +
      '<p style="margin:0 0 calc(var(--u)*6)">' + T(meta.world.ko, meta.world.en) + '</p>' +
      '<ul style="margin:0">' + fates.map(s => '<li style="font-size:calc(var(--u)*15);color:#a99a76">' + s + '</li>').join('') + '</ul>' +
    '</div>' +
    '<div class="cr">' +
      '<p>' + T('기획 · 시나리오 · 아트 · 프로그램 — 흑풍동자', 'Design · story · art · code — wins1983') + '</p>' +
      '<p>' + T('바다를 건너는 시간 · 4부 「닻의 계절」', 'Time to Cross the Sea · Part Four') + '</p>' +
      '<p>' + T('4대 멀티 엔딩 · 뉴게임+ 계승 기록 저장 완료', 'Four endings · New Game+ legacy saved') + '</p>' +
      '<p class="cp">' + T(M9_COPY, '© 2026 wins1983') + '</p>' +
    '</div>';
}
const _p4PrevEnding = m9Ending;
m9Ending = function () {
  if ((M9.beat || 0) <= window.P4_START) return _p4PrevEnding.apply(this, arguments);
  /* 4부 최종 엔딩 — 조건 판정 + 계승 기록 저장 */
  let id = (M9.flags && M9.flags.p4_ending_id) || '';
  if (!id || !P4_ENDING_META[id]) { const r = p4EvalAndFlag(); id = r.id; }
  const el = $('#m9end'); if (!el) return;
  try { $('#toast').classList.remove('show'); } catch (e) { }
  el.classList.remove('hidden');
  m9Stage(true);
  try { if (typeof bgmFor === 'function') bgmFor('title'); } catch (e) { }
  /* 2026-12-26 (1.0.7) — 엔딩 카드 상단 에필로그 일러스트 */
  try { if (typeof m9EndingArt === 'function') m9EndingArt('ending'); } catch (e) { }
  el.querySelector('.body').innerHTML = p4EndingBodyHTML(id);
  const eb = $('#m9endBtn'), et = $('#m9endTitle');
  if (eb) eb.textContent = T('타이틀로 · 계승 시작', 'To title · begin legacy');
  if (et) et.textContent = T('타이틀로', 'To title');
  if (P4.lastEndingShown !== id + '|' + (M9.hero || '')) {
    P4.lastEndingShown = id + '|' + (M9.hero || '');
    try { p4SaveLegacy(id); } catch (e) { }
    try { if (S.flags) S.flags.p4_ending = id; } catch (e) { }
    if (M9.flags) { M9.flags.p4_ending = id; M9.flags.p4_ch12_done = 1; M9.flags.p4_done = 1; }
  }
  try { m9Save(true); } catch (e) { }
};
const _p4PrevEndingClose = m9EndingClose;
m9EndingClose = function (toTitle) {
  if ((M9.beat || 0) > window.P4_START) {
    const e = $('#m9end'); if (e) e.classList.add('hidden');
    m9Stage(false);
    try { m9Save(true); } catch (e) { }
    if (toTitle) { try { location.reload(); } catch (e) { } }
    return;
  }
  return _p4PrevEndingClose.apply(this, arguments);
};

/* m9NewGame 덮어쓰기 — 일반 새 항해면 뉴게임+ 계승을 지운다 (계승 시작은 p4StartNgPlus) */
(function p4WrapNewGame() {
  const _ng = m9NewGame;
  m9NewGame = function () {
    if (!P4._startingNg) {
      P4.ng = null;
      try { localStorage.removeItem(P4_NGPLUS_KEY); } catch (e) { }
    }
    return _ng.apply(this, arguments);
  };
})();

/* ---------------- QA 확장 ---------------- */
(function p4QAExt() {
  if (typeof window === 'undefined' || !window.m9QA) return;
  const q = window.m9QA;
  const _play = q.playScene;
  q.playScene = function (n) {
    if ((n - 1) >= window.P4_START) { p4Ensure(); p4Begin(); }
    return _play(n);
  };
  q.p4 = function () {
    p4Ensure();
    return { started: P4.started, ng: P4.ng ? P4.ng.ending : null, polar: p4PolarCount(), evidence: p4PolarEvidence(),
      ending: (M9.flags && M9.flags.p4_ending_id) || '', att: p4Stats().att, scenes: m9Scenes().length, p4start: window.P4_START,
      flags: Object.keys(M9.flags || {}).filter(k => k.indexOf('p4_') === 0) };
  };
  q.legacy = function () { return p4LegacyList(); };
  q.evalEnding = function () { return p4EvalEnding(); };
})();
window.p4QA = {
  polar: () => p4PolarCount(), polarDone: () => p4PolarDone(),
  evalEnding: () => p4EvalEnding(), endingMeta: (id) => P4_ENDING_META[id] || null,
  legacyList: () => p4LegacyList(), latestLegacy: () => p4LatestLegacy(),
  startNgPlus: (rec) => p4StartNgPlus(rec), titleSync: () => p4TitleSync(),
  ng: () => P4.ng ? { ending: P4.ng.ending, worldFlags: P4.ng.worldFlags } : null,
  boss: () => BAT.p4Boss ? { phase: BAT.p4Boss.phase, trans: BAT.p4Boss.trans, polar: BAT.p4Boss.polar, mods: BAT.p4Boss.mods,
    hullMax: BAT.E && BAT.E.hullMax, hull: BAT.E && BAT.E.hull, gun: BAT.E && BAT.E.def && BAT.E.def.gun, acc: BAT.E && BAT.E.def && BAT.E.def.acc,
    shots: BAT.E && BAT.E.def && BAT.E.def.shots, reload: BAT.E && BAT.E.def && BAT.E.def.reloadTurns, log: BAT.p4Boss.phaseLog } : null,
  earlyRec: (pid, gid) => p4EarlyRec(pid, gid),
  probe: (ending) => {
    /* 뉴게임+ 세계 효과 실측용 — P4.ng 만 잠시 바꿔 실제 함수 반환값을 잰다 */
    const keep = P4.ng; P4.ng = { ending: ending, worldFlags: (P4_ENDING_META[ending] || P4_ENDING_META.nameless).wf };
    const out = {};
    try {
      out.feeBuy = +(trFeeBuy('london') * 100).toFixed(2); out.feeSell = +(trFeeSell('london') * 100).toFixed(2);
      out.repair = m6RepairCost(300); out.sell = trSellPrice('london', 'wool_cloth');
      out.contra = m5ContraSellPrice(TR_GOOD_BY_ID.pepper || { base: 100 });
      out.safe = (function () { try { const p = SEA.ports && SEA.ports[0]; return p ? !!seaSafeZone(p.x + 220, p.y) : null; } catch (e) { return null; } })();
      out.pricesOpen = p4NgActive('explorer');
    } catch (e) { out.err = String(e); }
    P4.ng = keep;
    return out;
  }
};

/* 남극 「얼어붙은 나침반」 3종 완료 즉시 히든 대사·증거 플래그 (Ch11-3 분기를 위해) */
(function p4WrapPolar() {
  if (typeof m8cPolarDiscover !== 'function') return;
  const _pd = m8cPolarDiscover;
  m8cPolarDiscover = function (id) {
    const r = _pd.apply(this, arguments);
    try {
      if (p4PolarDone()) {
        if (M9.flags) { M9.flags.p4_polar = 1; M9.flags.p4_polar_evidence = 1; }
        if (S.flags) S.flags.p4_polar = 1;
        try { m9Save(true); } catch (e) { }
        try { toast(T('❄ 극지 발견물 3/3 완료 — 얼어붙은 나침반의 증거를 확보했습니다 (「검은 닻」 약점)', '❄ Polar finds 3/3 complete — the frozen compass evidence is yours (Black Anchor weakness)'), 3000); } catch (e) { }
      }
    } catch (e) { }
    return r;
  };
})();

/* ---------------- 초기화: 뉴게임+ 부팅 · 타이틀 버튼 ---------------- */
p4NgBoot();
/* 2026-12-21 — 이 모듈이 늦게 실렸을 때(나머지 모듈 동적 로드) 이미 「새 항해」가 시작됐다면, 그 시작은
   계승 시작(p4StartNgPlus)일 수 없으므로(계승 시작은 이 모듈 안에만 있다) 남아 있던 NG+ 계승을 지운다. */
try {
  if (typeof M9 !== 'undefined' && M9.started && !P4._startingNg && (window.__M9_NEWGAME_COUNT || 0) > 0) {
    P4.ng = null;
    try { localStorage.removeItem(P4_NGPLUS_KEY); } catch (e2) { }
  }
} catch (e) { }
try { p4TitleSync(); } catch (e) { }
setTimeout(() => { try { p4TitleSync(); } catch (e) { } }, 600);
setTimeout(() => { try { p4TitleSync(); } catch (e) { } }, 2200);
