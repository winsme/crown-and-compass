/* =========================================================================
   56 — 3부 「은과 화약의 동쪽」 시스템 (Ch7~Ch10, 2026-12-20)
   · 8권역 패권 지도 확장 (기존 6 + 인도·동남아 / 동아시아)
   · 3부 해전 적선 7종 (밀수선 슬루프 · 정크 · 브리그 · 두아르테 멜루 기함 · 연맹 증인 사냥꾼 · 청산 집행선 · 청산 함대 기함)
   · 3부 단서 11종 (E3 밀수선 · Ch8 거울의 방 · Ch9 청산 · Ch10 일곱 번째 증언) + 제8조(7인의 서명)
   · PART THREE 표지·항해 일지·엔딩 카드·저장/복원 연결
   57_p3_ch7.js · 58_p3_ch8.js · 59_p3_ch9.js · 60_p3_ch10.js 가 M9_SCENES 뒤에 Ch7~Ch10 40씬을 붙인다.
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* 2부 30씬(25~54)이 끝나는 지점 — 여기부터 3부. (57~60 로딩 전에 확정) */
window.P3_START = (window.M9_SCENES || []).length;   /* 55 */

const P3 = { started: false };

/* ---------------- 8권역 패권 지도 확장 ---------------- */
(function p3ExtendRegions() {
  try {
    if (typeof P2_REGIONS !== 'undefined' && !P2_REGIONS.india_sea) {
      P2_REGIONS.india_sea = { ko: '인도·동남아', en: 'India & Southeast Asia', orig: { crown: 18, anchor: 24, free: 26, grey: 32 } };
      P2_REGIONS.east_asia = { ko: '동아시아', en: 'East Asia', orig: { crown: 24, anchor: 22, free: 20, grey: 34 } };
    }
    if (typeof P2_REGION_KEYS !== 'undefined') {
      for (const k of ['india_sea', 'east_asia']) if (P2_REGION_KEYS.indexOf(k) < 0) P2_REGION_KEYS.push(k);
    }
  } catch (e) { }
})();

/* ---------------- 3부 해전 적선 ---------------- */
(function p3EnemyTypes() {
  if (typeof BAT_ENEMY_TYPES === 'undefined') return;
  BAT_ENEMY_TYPES.smuggler_sloop = { kind: 'smuggler_sloop', ko: '밀수선 슬루프', en: 'Smuggler sloop',
    hull: 220, crew: 34, gun: 0.95, speed: 1.10, evade: 0.14, acc: 0.57, shots: 5, reload: 1, sailHp: 110,
    prize: 900, loot: [300, 560], board: 0.92, capClass: 'bark',
    look: { paint: 'black', sail: 'flame', figure: 'none', flag: 'merchant' } };
  BAT_ENEMY_TYPES.smuggler_junk = { kind: 'smuggler_junk', ko: '은·화약 밀수 정크', en: 'Silver & powder smuggler junk',
    hull: 300, crew: 52, gun: 1.08, speed: 0.96, evade: 0.09, acc: 0.59, shots: 5, reload: 1, sailHp: 140,
    prize: 1300, loot: [420, 720], board: 1.00, capClass: 'frigate',
    look: { paint: 'black', sail: 'anchor', figure: 'none', flag: 'merchant' } };
  BAT_ENEMY_TYPES.smuggler_brig = { kind: 'smuggler_brig', ko: '화약 밀수 프리깃', en: 'Powder smuggler frigate',
    hull: 330, crew: 58, gun: 1.14, speed: 1.02, evade: 0.10, acc: 0.60, shots: 5, reload: 1, sailHp: 150,
    prize: 1500, loot: [480, 800], board: 1.05, capClass: 'frigate',
    look: { paint: 'black', sail: 'anchor', figure: 'none', flag: 'merchant' } };
  BAT_ENEMY_TYPES.vidal_flagship = { kind: 'vidal_flagship', ko: '밀수선단 기함 「은의 돛」 — 두아르테 멜루', en: 'Smuggler flagship “Silver Sail” — Duarte Melo',
    hull: 520, crew: 96, gun: 1.34, speed: 0.94, evade: 0.08, acc: 0.62, shots: 6, reload: 2, sailHp: 220,
    prize: 3200, loot: [1200, 1900], board: 1.18, capClass: 'galleon',
    look: { paint: 'black', sail: 'anchor', figure: 'sea_serpent', flag: 'royal' } };
  BAT_ENEMY_TYPES.league_raider = { kind: 'league_raider', ko: '연맹 증인 사냥꾼', en: 'League witness-hunter',
    hull: 340, crew: 60, gun: 1.10, speed: 1.06, evade: 0.11, acc: 0.60, shots: 5, reload: 1, sailHp: 160,
    prize: 1500, loot: [420, 760], board: 1.02, capClass: 'frigate',
    look: { paint: 'black', sail: 'anchor', figure: 'none', flag: 'merchant' } };
  BAT_ENEMY_TYPES.clearing_galleon = { kind: 'clearing_galleon', ko: '연맹 청산 집행선', en: 'League clearing enforcer',
    hull: 460, crew: 88, gun: 1.30, speed: 0.88, evade: 0.07, acc: 0.61, shots: 6, reload: 2, sailHp: 200,
    prize: 2400, loot: [760, 1250], board: 1.14, capClass: 'galleon',
    look: { paint: 'black', sail: 'anchor', figure: 'sea_god', flag: 'royal' } };
  BAT_ENEMY_TYPES.anchor_manowar = { kind: 'anchor_manowar', ko: '연맹 기함 「검은 닻」 — 청산 함대', en: 'League flagship “Black Anchor” — clearing fleet',
    hull: 600, crew: 108, gun: 1.38, speed: 0.92, evade: 0.09, acc: 0.62, shots: 6, reload: 2, sailHp: 230,
    prize: 3800, loot: [1500, 2400], board: 1.22, capClass: 'ship_of_line',
    look: { paint: 'black', sail: 'anchor', figure: 'sea_god', flag: 'royal' } };
})();

/* ---------------- 3부 사건·단서 ---------------- */
(function p3ExtendLedger() {
  try {
    if (typeof P2_EVENTS !== 'undefined' && P2_EVENTS[3]) {
      P2_EVENTS[3].sub = { ko: '동방으로 가는 은과 화약 — 동방 무역 장부가 검은 돛으로 넘어간다', en: 'Silver and powder bound east — the eastern ledger passes to black sails' };
    }
    if (typeof P2_CLUES === 'undefined') return;
    const ADD = [
      { id: 'e3_manifest', ev: 3, title: { ko: '밀수선 화물 명세', en: 'Smuggler’s Cargo Manifest' },
        text: { ko: '마카오·나가사키 밀수선의 명세서 — 「은괴 320상자 · 화약 180통 · 수신인: 닻」.', en: 'Manifest of the Macao–Nagasaki smugglers: “silver 320 chests · powder 180 casks · consignee: the Anchor.”' } },
      { id: 'e3_ledger', ev: 3, title: { ko: '동방 무역 장부', en: 'The Eastern Trade Ledger' },
        text: { ko: '동방 무역의 수입과 화물이 적힌 장부. 여백마다 저울 없는 닻이 날인되어 있다 — 장부가 연맹으로 이관되고 있다.', en: 'The ledger of eastern trade and cargo, stamped in the margin with a scale-less anchor — it is passing to the League.' } },
      { id: 'e3_silver', ev: 3, title: { ko: '은 거래의 탁자', en: 'The Silver Table' },
        text: { ko: '마카오와 나가사키의 은 거래에는 늘 같은 중개인과 같은 서류가 따라붙는다. 수신인은 끝까지 「닻」이다.', en: 'The silver deals of Macao and Nagasaki always bring the same broker and the same papers. The consignee is always “the Anchor.”' } },
      { id: 'e3_log', ev: 3, title: { ko: '위조된 항해 일지', en: 'The Forged Log' },
        text: { ko: '밀수선의 항해 일지는 별자리와 맞지 않는다. 누군가 지나간 자리를 지워 놓았다.', en: 'The smuggler’s log does not match the stars. Someone has erased the places it passed.' } },
      { id: 'e3_powder', ev: 3, title: { ko: '화약 밀수 창고', en: 'The Powder Store' },
        text: { ko: '나가사키 구라 옆 창고에 화약 통이 쟁여져 있다. 명세에는 「도자기」로 적혀 있다.', en: 'Powder casks fill a store beside the Nagasaki Gura — listed on the manifest as “porcelain.”' } },
      { id: 'c8_mold', ev: 3, title: { ko: '거울 주형', en: 'The Mirror Mould' },
        text: { ko: '이자벨라 코스타가 숨겨 온 1571년 거울의 주형. 일곱 개의 거울은 모두 이 하나의 틀에서 주조되었다.', en: 'The mould of the 1571 mirrors that Isabela Costa has kept hidden. All seven mirrors were cast from this one frame.' } },
      { id: 'c8_clause6', ev: 3, title: { ko: '제6조 원문', en: 'Clause Six, Original' },
        text: { ko: '「제6조 — 겨울에 떠난 배는 여름에 돌아오지 않는다.」 원본 약관의 여섯째 줄이 활자로 확인된다.', en: '“Clause Six — a ship that leaves in winter does not come home in summer.” The sixth line of the original is confirmed in type.' } },
      { id: 'c8_clause7', ev: 3, title: { ko: '제7조 원문', en: 'Clause Seven, Original' },
        text: { ko: '「제7조 — 서명은 피로 하고, 효력은 영원하다.」 일곱 가문의 피로 쓴 마지막 조항.', en: '“Clause Seven — signed in blood, and binding for ever.” The last clause, written in the blood of seven houses.' } },
      { id: 'c8_sig', ev: 3, title: { ko: '일곱 가문의 서명', en: 'The Seven Signatures' },
        text: { ko: '약관 끝의 여덟 번째 줄 — 7인의 서명이 마침내 드러난다. 호크 가문의 이름도 그 안에 있다.', en: 'The eighth line at the foot of the clause — the seven signatures at last unveiled. The name of Hawk is among them.' } },
      { id: 'c9_clearing', ev: 3, title: { ko: '청산 명세', en: 'The Clearing Schedule' },
        text: { ko: '1589년 3월 15일, 파산한 항구 12곳을 연맹 신용으로 인수하는 청산 명세. 내 항구의 이름도 적혀 있다.', en: 'The clearing schedule of 15 March 1589: twelve bankrupt ports taken in by League credit. Your port is on the list.' } },
      { id: 'c10_seventh', ev: 3, title: { ko: '일곱 번째 증언', en: 'The Seventh Testimony' },
        text: { ko: '일곱 시점의 증언을 대조하면 E1~E3의 완전한 진실이 복원된다. 원본 증서는 바다 모두의 것이 된다.', en: 'Set the seven testimonies side by side and the whole truth of E1–E3 returns. The original deed belongs to everyone on the sea.' } }
    ];
    for (const c of ADD) if (!P2_CLUE_BY_ID[c.id]) { P2_CLUES.push(c); P2_CLUE_BY_ID[c.id] = c; }
    if (typeof P2_TRUTH !== 'undefined') {
      P2_TRUTH[3] = [
        { ko: '동방 무역 장부는 밀수선을 타고 연맹으로 넘어간다', en: 'The eastern trade ledger passes to the League by smuggler ship', need: ['e3_ledger', 'e3_manifest'] },
        { ko: '은과 화약은 명세를 바꿔 실린다 — 「도자기」 상자 안의 화약', en: 'Silver and powder travel under false names — powder inside “porcelain” cases', need: ['e3_powder', 'e3_silver'] },
        { ko: '밀수선의 항해 일지는 위조되었고, 별자리와 맞지 않는다', en: 'The smuggler’s log is forged and does not match the stars', need: ['e3_log'] },
        { ko: '원본 약관의 여섯째·일곱째 줄과 7인의 서명이 거울 주형에 남아 있다', en: 'Clauses Six and Seven and the seven signatures survive in the mirror mould', need: ['c8_mold', 'c8_clause6', 'c8_clause7', 'c8_sig'] }
      ];
    }
  } catch (e) { }
})();

function p3Line8Unlocked() {
  try { return !!(M9.flags && M9.flags.p3_line8); } catch (e) { return false; }
}
const P3_CLAUSE8 = { ko: '제8조(서명) — 이 증서의 일곱 줄은 일곱 가문의 피로 서명되었고, 여덟째 줄은 바다에 돌려준다.', en: 'Clause Eight (signatures) — the seven lines of this deed are signed in the blood of seven houses; the eighth is returned to the sea.' };

/* ---------------- 3부 시작·저장·복원 ---------------- */
function p3Ensure() {
  try { if (typeof p2Ensure === 'function') p2Ensure(); } catch (e) { }
  if (M9 && M9.flags && M9.flags.p3_started) P3.started = true;
  return P3;
}
function p3Begin() {
  p3Ensure();
  if (!P3.started) {
    try {
      const d0 = S.year * 360 + (S.mon - 1) * 30 + S.day, d1 = 1588 * 360 + 10 * 30 + 2;
      if (d0 < d1) { S.year = 1588; S.mon = 11; S.day = 2; S.min = 8 * 60; }
    } catch (e) { }
    P3.started = true;
    if (M9.flags) M9.flags.p3_started = 1;
    if (S.flags) S.flags.p3 = 1;
    try { p2NewsAdd('마카오·나가사키에 은과 화약 밀수선단 — 동방 무역 장부가 검은 돛으로 넘어간다', 'Smugglers of silver and powder at Macao and Nagasaki — the eastern ledger passes to black sails'); } catch (e) { }
    try { p2NewsAdd('리스본의 낡은 거울 공방에 1571년 거울공의 딸이 살고 있다는 소문', 'Word of the mirror-maker’s daughter of 1571, alive in an old Lisbon workshop'); } catch (e) { }
  }
  try { syncHUD(); } catch (e) { }
}
function p3Save() { return { started: !!P3.started }; }
function p3Reset() { P3.started = false; }
function p3Load(d) {
  P3.started = !!(d && d.started);
  if (P3.started) { try { p2Ensure(); } catch (e) { } }
}
function p3PlayScene(idx) {
  idx = clamp(idx, 0, m9Scenes().length - 1);
  M9.beat = idx;
  M9.si = 0;
  M9.steps = (m9Scene(idx) || {}).steps || [];
  M9.on = true; M9.lockTap = true; M9.awaitBattle = null; M9.battleDone = 0; M9.battleRes = '';
  M9.tutQueue = null;
  m9Open();
  setTimeout(() => { try { if (M9.on) m9Step(); } catch (e) { } }, 280);
}
function p3StartPart3() {
  const e = $('#m9end'); if (e) e.classList.add('hidden');
  m9Stage(false);
  p3Begin();
  M9.started = true;
  /* 1.1.29 (#18) — 3부 로딩 중 배지에 «1부 1장»이 잠간 보이던 것: 시작 씬을 바로 잡아 둔다 */
  M9.beat = window.P3_START || 55;
  try { m9Save(true); } catch (err) { }
  try { fadeTo(() => { SCENES.sea.enter({ depart: 'goa' }); }); } catch (err) { }
  setTimeout(() => { try { p3PlayScene(window.P3_START); } catch (err) { } }, 760);
}
function p3OnContinue() {
  p3Ensure();
  if (M9.beat === window.P3_START && !M9.seen['c7-1']) { p3StartPart3(); return; }
  if (M9.beat > window.P3_START) p3Begin();
  if (typeof p4OnContinue === 'function') { try { p4OnContinue(); } catch (e) { } }
}

/* PART THREE 표지 + 항해 일지 3부 이름 + 엔딩 판정 (52 의 것을 3부까지 확장) */
const P3_CHNAME = {
  7: { ko: 'Ch7 · 밀수선', en: 'Ch7 · The Smuggler' },
  8: { ko: 'Ch8 · 거울의 방', en: 'Ch8 · The Mirror Room' },
  9: { ko: 'Ch9 · 청산', en: 'Ch9 · The Clearing' },
  10: { ko: 'Ch10 · 일곱 번째 증언', en: 'Ch10 · The Seventh Testimony' },
  11: { ko: '후일담 · 일곱 번째 증언', en: 'Afterword · The Seventh Testimony' }
};

/* ---------------- QA 확장 ---------------- */
(function p3QA() {
  if (typeof window === 'undefined' || !window.m9QA) return;
  const q = window.m9QA;
  const _play = q.playScene;
  q.playScene = function (n) {
    if ((n - 1) >= window.P3_START) { p3Ensure(); p3Begin(); }
    return _play(n);
  };
  q.p3 = function () {
    p3Ensure();
    return { started: P3.started, line8: p3Line8Unlocked(), flags: Object.keys(M9.flags || {}).filter(k => k.indexOf('p3_') === 0),
      scenes: m9Scenes().length, p3start: window.P3_START };
  };
})();
