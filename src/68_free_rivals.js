/* =========================================================================
   68 — 2026-12-26 (1.1.0) 자유 항해 모드 · 5해역 라이벌 상단 패권 · 해역 제압 CG 7장
   · 타이틀 「새 항해 시작」 → [스토리 모드 | 자유 항해 모드] 2택 카드 · 저장 슬롯 완전 분리
     - 스토리 모드: 기존 cac.m9save* 그대로
     - 자유 항해 모드: cac.freeSave (전용 슬롯, S.gameMode = 'free') — 서로 덮어쓰지 않는다
   · 5해역 라이벌 상단(계단식 난이도) — 항구 투자 · 교역 · 수배서 · 상회 의뢰 · 해적 소탕으로 점유율 상승
     - 점유율 ≥ 70% → 「결전 도전」 → 라이벌 기함과 1.0.9 해전(예고·조준 타이밍 그대로)
     - 승리(기함 격파) 또는 점유율 100% → 라이벌 영구 퇴출 + 해역 제압 CG 팝업
     - 제압 혜택: 관세 면제 · 특산 -10% · 안전 항로 (영구)
     - 패배해도 게임오버 아님 — 가까운 항구로 구조되어 재도전
   · 자유 모드 엔딩: 5해역 전부 제압 「세계의 패자」 · 총자산/항구 목표 「바다의 거상」
   · 해역 제압 CG 5장(conq_*) + 자유 엔딩 CG 2장(free_end_*) — game/assets/cg/*.webp 800×450
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* =========================================================================
   0. 상태 · 상수
   ========================================================================= */
const FREE_SAVE_KEY = 'cac.freeSave';
const FREE_ORDER = ['europe', 'med', 'afro_ind', 'east_asia', 'americas'];
const FREE_TERR = [
  { id: 'europe', n: 1, ko: '북해·유럽', en: 'North Sea & Europe' },
  { id: 'med', n: 2, ko: '지중해', en: 'Mediterranean' },
  { id: 'afro_ind', n: 3, ko: '아프리카·인도양', en: 'Africa & Indian Ocean' },
  { id: 'east_asia', n: 4, ko: '동아시아', en: 'East Asia' },
  { id: 'americas', n: 5, ko: '아메리카', en: 'The Americas' }
];
const FREE_TERR_BY_ID = {}; for (const t of FREE_TERR) FREE_TERR_BY_ID[t.id] = t;

/* 점유율 포인트 항목별 이름 */
const FREE_PKIND = {
  inv: { ko: '투자', en: 'Invest' }, trade: { ko: '교역', en: 'Trade' }, bounty: { ko: '수배', en: 'Bounty' },
  guild: { ko: '의뢰', en: 'Guild' }, sea: { ko: '소탕', en: 'Raids' }
};
/* 항구 투자(발전도) 한 단계당 점유율 포인트 */
const FREE_INV_PTS = { 2: 8, 3: 15, 4: 22, 5: 30 };
/* 「바다의 거상」 목표 */
const FREE_TYCOON = { assets: 120000, lv2: 15 };
/* 점유율 70% → 결전 도전 */
const FREE_CHALLENGE_PCT = 70;

/* 5해역 라이벌 상단 — 100% 오리지널 (계단식 난이도) */
const FREE_RIVALS = {
  europe: {
    id: 'europe', tier: { ko: '입문', en: 'Novice' }, stars: 1, need: 120,
    reg: { ko: '북해·유럽', en: 'North Sea & Europe' },
    house: { ko: '푸른 나침반 상단', en: 'The Blue Compass Company' },
    name: { ko: '하르트만 셸크', en: 'Hartmann Schelk' },
    epi: { ko: '「북풍의 저울」', en: '“The Northwind Scale”' },
    flag: { ko: '「북풍의 서약」', en: '“Northwind Oath”' },
    flagShort: { ko: '「북풍의 서약」', en: '“Northwind Oath”' },
    cls: { ko: '프리깃', en: 'Frigate' },
    fleet: { ko: '기함 1척 — 호위 없음', en: '1 flagship, no escort' },
    reward: { gold: 6000, fame: 25, title: { ko: '북해의 항해자', en: 'Voyager of the North Sea' } },
    cg: 'conq_europe',
    line: { ko: '북해와 유럽의 항로를 푸른 나침반 상단의 깃발로 나눠 가진 입문 상대. 항구 투자와 청어·밀 교역만으로도 충분히 밀어낼 수 있다.',
      en: 'The entry rival — she divides the North Sea and European lanes under the Blue Compass banner. Port investment and herring-and-wheat trade alone can push her out.' },
    defeat: { ko: '하르트만이 부러진 돛대를 붙들고 무릎을 꿇었다. 「북풍의 서약」이 붉은 깃을 내린다.',
      en: 'Hartmann drops to one knee on her splintered deck. “Northwind Oath” strikes her colours.' }
  },
  med: {
    id: 'med', tier: { ko: '중급', en: 'Intermediate' }, stars: 2, need: 150,
    reg: { ko: '지중해', en: 'Mediterranean' },
    house: { ko: '황금 저울 상단', en: 'The Golden Scale Company' },
    name: { ko: '비토리아 말체티', en: 'Vittoria Malchetti' },
    epi: { ko: '「황금 저울」', en: '“The Golden Scale”' },
    flag: { ko: '「금빛 저울」', en: '“The Golden Scale”' },
    flagShort: { ko: '「금빛 저울」', en: '“The Golden Scale”' },
    cls: { ko: '갤리온', en: 'Galleon' },
    fleet: { ko: '갤리온 1척 — 호위 없음', en: '1 galleon, no escort' },
    reward: { gold: 9000, fame: 35, title: { ko: '지중해의 지배자', en: 'Master of the Middle Sea' } },
    cg: 'conq_med',
    line: { ko: '베네치아·제노바·이스탄불의 시장을 황금 저울로 재는 중급 상대. 갤리온의 두꺼운 선체를 노려 보급하고 포격을 몰아쳐야 한다.',
      en: 'A seasoned house that weighs the markets of Venice, Genoa and Istanbul on its golden scales. Her galleon carries thick timbers — wear her down and press the broadside.' },
    defeat: { ko: '비토리아가 저울을 내려놓고 웃었다. 「오늘은 당신 편이 더 무겁군요.」 금빛 저울이 부서진 돛과 함께 내려앉는다.',
      en: 'Vittoria sets her scales down and smiles. “Yours is the heavier side today.” The golden scale sinks with her tattered sail.' }
  },
  afro_ind: {
    id: 'afro_ind', tier: { ko: '중상급', en: 'Advanced' }, stars: 3, need: 190,
    reg: { ko: '아프리카·인도양', en: 'Africa & Indian Ocean' },
    house: { ko: '붉은 사암 상단', en: 'The Red Sandstone Company' },
    name: { ko: '오바데이 아킨솔라', en: 'Obadei Akinsola' },
    epi: { ko: '「붉은 사암」', en: '“Red Sandstone”' },
    flag: { ko: '「사암의 왕관」', en: '“Sandstone Crown”' },
    flagShort: { ko: '「사암의 왕관」', en: '“Sandstone Crown”' },
    cls: { ko: '갤리온', en: 'Galleon' },
    fleet: { ko: '갤리온 1척 — 호위선 2~3척 권장', en: '1 galleon — 2–3 escorts advised' },
    reward: { gold: 12000, fame: 45, title: { ko: '인도양의 항해사', en: 'Navigator of the Indian Ocean' } },
    cg: 'conq_afro_ind',
    line: { ko: '희망봉에서 인도양까지 향신료 항로를 쥔 중상급 상대. 넓은 해역이라 항구 투자와 수배서 해적 처치를 함께 묶어야 한다. 호위선 2~3척 권장.',
      en: 'A rising power holding the spice lanes from the Cape to the Indian Ocean. Spread wide — link port investment with wanted-pirate bounties. Two or three escorts advised.' },
    defeat: { ko: '오바데이의 기함이 모래빛 돛을 내리고 흔들린다. 「사암의 왕관은 당신의 관이 되었군.」',
      en: 'Obadei’s flagship strikes her sand-coloured sails and rolls low. “The Sandstone Crown is your crown now.”' }
  },
  east_asia: {
    id: 'east_asia', tier: { ko: '상급', en: 'Expert' }, stars: 4, need: 175,
    reg: { ko: '동아시아', en: 'East Asia' },
    house: { ko: '창해 상단', en: 'The Azure Sea Company' },
    name: { ko: '위안펑', en: 'Yuan Feng' },
    epi: { ko: '「청룡의 눈」', en: '“Eye of the Azure Dragon”' },
    flag: { ko: '「창해의 청룡」', en: '“Azure Dragon of the Deep”' },
    flagShort: { ko: '「창해의 청룡」', en: '“Azure Dragon of the Deep”' },
    cls: { ko: '전열함', en: 'Ship of the line' },
    fleet: { ko: '전열함 1척 — 풀 함대 권장', en: '1 ship of the line — full fleet advised' },
    reward: { gold: 15000, fame: 60, title: { ko: '동아시아의 패자', en: 'Overlord of the East' } },
    cg: 'conq_east_asia',
    line: { ko: '부산포·마카오·나가사키의 바다를 내려다보는 상급 상대. 전열함의 포문이 두 겹이라 회피로 반격 기회를 만들고 조준 정타를 노려야 한다.',
      en: 'An expert house watching over Busanpo, Macao and Nagasaki. Her ship of the line fires in heavy tiers — use evasion to open counter windows and aim for perfect volleys.' },
    defeat: { ko: '위안펑이 청룡 깃을 천천히 접었다. 「동쪽 바다가 당신의 이름을 부르기 시작했군.」',
      en: 'Yuan Feng lowers the azure dragon banner. “The eastern sea is beginning to call your name.”' }
  },
  americas: {
    id: 'americas', tier: { ko: '최종 결전', en: 'Final Duel' }, stars: 5, need: 210,
    reg: { ko: '아메리카', en: 'The Americas' },
    house: { ko: '황금 독수리 상회', en: 'The Golden Eagle Company' },
    name: { ko: '카탈리나 데 라 베가', en: 'Catalina de la Vega' },
    epi: { ko: '「황금 독수리」', en: '“The Golden Eagle”' },
    flag: { ko: '「황금 독수리」', en: '“Golden Eagle”' },
    flagShort: { ko: '「황금 독수리」', en: '“Golden Eagle”' },
    cls: { ko: '전열함', en: 'Ship of the line' },
    fleet: { ko: '전열함 1척 — 풀 함대 결전', en: '1 ship of the line — full-fleet final battle' },
    reward: { gold: 20000, fame: 90, title: { ko: '신대륙의 정복자', en: 'Conqueror of the New World' } },
    cg: 'conq_americas',
    line: { ko: '카리브 보물선단과 북미 항로를 모두 쥔 최종 결전 상대. 풀 함대와 조준 타이밍·호위선 지원을 총동원해 기함을 격파하라.',
      en: 'The final rival, holding the Caribbean treasure fleet and the northern colonies alike. Bring the full fleet, perfect aim and every escort volley to break her flagship.' },
    defeat: { ko: '카탈리나가 황금 독수리 깃을 찢어 바다에 던졌다. 「신대륙의 바다는… 이제 당신의 것이오.」',
      en: 'Catalina tears the golden eagle banner and casts it on the swell. “The New World’s seas are yours now.”' }
  }
};

/* 라이벌 기함 — BAT_ENEMY_TYPES 에 등록 (1.0.9 해전 시스템 그대로 사용) */
const FREE_RIVAL_BAT = {
  europe: { kind: 'brig', ko: '프리깃 「북풍의 서약」', en: 'Frigate “Northwind Oath”', short: { ko: '「북풍의 서약」 하르트만 셸크', en: '“Northwind Oath” · Hartmann Schelk' },
    hull: 280, crew: 44, gun: 1.02, speed: 1.02, evade: 0.11, acc: 0.56, shots: 5, reload: 1, sailHp: 140, prize: 1800, loot: [500, 800], board: 0.95, capClass: 'frigate',
    look: { paint: 'blue', sail: 'star', figure: 'none', flag: 'royal' } },
  med: { kind: 'galleon', ko: '갤리온 「금빛 저울」', en: 'Galleon “The Golden Scale”', short: { ko: '「금빛 저울」 비토리아', en: '“Golden Scale” · Vittoria' },
    hull: 360, crew: 68, gun: 1.16, speed: 0.90, evade: 0.08, acc: 0.58, shots: 6, reload: 2, sailHp: 170, prize: 2400, loot: [700, 1100], board: 1.04, capClass: 'galleon',
    look: { paint: 'ochre', sail: 'compass', figure: 'lion', flag: 'royal' } },
  afro_ind: { kind: 'galleon', ko: '갤리온 「사암의 왕관」', en: 'Galleon “Sandstone Crown”', short: { ko: '「사암의 왕관」 오바데이', en: '“Sandstone Crown” · Obadei' },
    hull: 420, crew: 80, gun: 1.24, speed: 0.88, evade: 0.08, acc: 0.59, shots: 6, reload: 2, sailHp: 195, prize: 3000, loot: [900, 1400], board: 1.10, capClass: 'galleon',
    look: { paint: 'red', sail: 'dragon', figure: 'sea_serpent', flag: 'royal' } },
  east_asia: { kind: 'boss', ko: '전열함 「창해의 청룡」', en: 'Ship of the line “Azure Dragon of the Deep”', short: { ko: '「창해의 청룡」 위안펑', en: '“Azure Dragon” · Yuan Feng' },
    hull: 470, crew: 94, gun: 1.30, speed: 0.92, evade: 0.10, acc: 0.61, shots: 6, reload: 2, sailHp: 220, prize: 3600, loot: [1200, 1800], board: 1.16, capClass: 'ship_of_line',
    look: { paint: 'blue', sail: 'wave', figure: 'sea_god', flag: 'royal' } },
  americas: { kind: 'boss', ko: '전열함 「황금 독수리」', en: 'Ship of the line “Golden Eagle”', short: { ko: '「황금 독수리」 카탈리나', en: '“Golden Eagle” · Catalina' },
    hull: 560, crew: 112, gun: 1.38, speed: 0.94, evade: 0.11, acc: 0.63, shots: 6, reload: 2, sailHp: 250, prize: 4800, loot: [1800, 2600], board: 1.24, capClass: 'ship_of_line',
    look: { paint: 'red', sail: 'crown', figure: 'golden_fish', flag: 'royal' } }
};

/* 모듈 임시 상태(저장 안 함) */
const FREE = { battleFrom: null, cardOpen: null, afterCard: null, badgeLast: 0, _hooks: false, _justSavedAt: 0 };

/* =========================================================================
   1. 스타일
   ========================================================================= */
(function freeCss() {
  if (typeof document === 'undefined' || document.getElementById('frvcss')) return;
  const st = document.createElement('style');
  st.id = 'frvcss';
  st.textContent = [
    /* 타이틀 모드 선택 카드 */
    '.frm-pick{display:flex;flex-direction:column;gap:calc(var(--u)*10)}',
    '.frm-mode{display:block;width:100%;text-align:left;font-family:inherit;color:#eadfbf;cursor:pointer;line-height:1.3}',
    '.frm-mode{border:calc(var(--u)*1.4) solid rgba(201,163,83,.55);border-radius:calc(var(--u)*10);background:rgba(16,24,40,.72);padding:calc(var(--u)*12) calc(var(--u)*13)}',
    '.frm-mode.free{border-color:rgba(120,200,180,.6);background:linear-gradient(180deg,rgba(16,34,40,.84),rgba(12,22,32,.84))}',
    '.frm-mode:active{transform:scale(.985)}',
    '.frm-mode .hd{display:flex;align-items:center;gap:calc(var(--u)*9)}',
    '.frm-mode .ic{font-size:calc(var(--u)*28);line-height:1}',
    '.frm-mode .tt{font-size:calc(var(--u)*23);font-weight:800;color:#ffe6ab}',
    '.frm-mode .tag{margin-left:auto;font-size:calc(var(--u)*13.5);font-weight:800;padding:calc(var(--u)*2) calc(var(--u)*8);border-radius:calc(var(--u)*999);border:calc(var(--u)*1.2) solid rgba(201,163,83,.6);color:#ffe6ab;white-space:nowrap}',
    '.frm-mode.free .tag{border-color:rgba(120,200,180,.7);color:#a9f0dd}',
    '.frm-mode .sb{display:block;font-size:calc(var(--u)*16.5);color:#cdbf9e;line-height:1.45;margin-top:calc(var(--u)*5)}',
    '.frm-mode .sv{display:block;font-size:calc(var(--u)*15);color:#a99a76;line-height:1.45;margin-top:calc(var(--u)*8);border-top:calc(var(--u)*1) dashed rgba(201,163,83,.3);padding-top:calc(var(--u)*6)}',
    '.frm-mode .sv b{color:#ffe6ab}',
    '.frm-mode .sv .on{color:#8ee39a;font-weight:700}',
    '.frm-sec{margin:calc(var(--u)*10) 0 calc(var(--u)*4);font-size:calc(var(--u)*18);font-weight:800;color:#e9cd93;text-align:left}',
    '.frm-row{display:flex;flex-wrap:wrap;gap:calc(var(--u)*8);margin:calc(var(--u)*3) 0 calc(var(--u)*8)}',
    '.frm-chip{flex:1 1 calc(var(--u)*118);height:calc(var(--u)*50);border-radius:calc(var(--u)*8);font-family:inherit;font-weight:700;font-size:calc(var(--u)*18.5);cursor:pointer;white-space:nowrap}',
    '.frm-chip{border:calc(var(--u)*1.3) solid rgba(201,163,83,.5);background:rgba(255,240,200,.05);color:#d8c8a2}',
    '.frm-chip.on{background:linear-gradient(180deg,#e8c977,#b58c3c);color:#241606;border-color:#f0d79a}',
    '.frm-note{font-size:calc(var(--u)*15.5);color:#b7a782;line-height:1.5;text-align:left;margin-top:calc(var(--u)*6)}',
    '.frm-note.warn{color:#ffb07a}',
    /* 해역 패권 지도 시트 */
    '.frv-sum{padding:calc(var(--u)*10) calc(var(--u)*12);border-radius:calc(var(--u)*9);border:calc(var(--u)*1.3) solid rgba(201,163,83,.45);background:rgba(14,20,34,.72);text-align:left;margin-bottom:calc(var(--u)*8)}',
    '.frv-sum b{font-size:calc(var(--u)*22);color:#ffe6ab;font-weight:800}',
    '.frv-sum .sub{display:block;font-size:calc(var(--u)*15.5);color:#c2b390;line-height:1.5;margin-top:calc(var(--u)*4)}',
    '.frv-card{margin:calc(var(--u)*8) 0;padding:calc(var(--u)*10) calc(var(--u)*11);border-radius:calc(var(--u)*9);border:calc(var(--u)*1.2) solid rgba(201,163,83,.34);background:rgba(16,24,40,.68);text-align:left}',
    '.frv-card.out{border-color:rgba(120,220,150,.55);background:linear-gradient(180deg,rgba(16,36,28,.8),rgba(12,24,22,.8))}',
    '.frv-card.lock{opacity:.86}',
    '.frv-hd{display:flex;align-items:center;gap:calc(var(--u)*7);flex-wrap:wrap}',
    '.frv-no{flex:0 0 auto;width:calc(var(--u)*30);height:calc(var(--u)*30);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:calc(var(--u)*17);font-weight:800;color:#241606;background:linear-gradient(180deg,#e8c977,#b58c3c)}',
    '.frv-reg{font-size:calc(var(--u)*21.5);font-weight:800;color:#ffe6ab;line-height:1.2}',
    '.frv-tier{font-size:calc(var(--u)*13.5);font-weight:800;padding:calc(var(--u)*1.5) calc(var(--u)*7);border-radius:calc(var(--u)*999);border:calc(var(--u)*1.1) solid rgba(201,163,83,.6);color:#f0d79a;white-space:nowrap}',
    '.frv-badge{margin-left:auto;flex:0 0 auto;font-size:calc(var(--u)*14.5);font-weight:800;padding:calc(var(--u)*2) calc(var(--u)*8);border-radius:calc(var(--u)*999);border:calc(var(--u)*1.2) solid currentColor;white-space:nowrap}',
    '.frv-badge.win{color:#8ee39a;background:rgba(70,160,96,.18)}',
    '.frv-badge.open{color:#ffd27a;background:rgba(170,120,40,.18)}',
    '.frv-badge.off{color:#a99a76;background:rgba(80,70,50,.2)}',
    '.frv-who{margin-top:calc(var(--u)*5);font-size:calc(var(--u)*16.5);color:#eadfbf;line-height:1.45}',
    '.frv-who b{color:#ffe6ab;font-weight:800}',
    '.frv-who .dim{color:#b9a97f}',
    '.frv-bar{position:relative;height:calc(var(--u)*15);margin:calc(var(--u)*8) 0 calc(var(--u)*4);border-radius:calc(var(--u)*999);border:calc(var(--u)*1.2) solid rgba(201,163,83,.55);background:rgba(4,8,14,.7);overflow:hidden}',
    '.frv-fill{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#8a6c34,#e8c977);border-radius:calc(var(--u)*999)}',
    '.frv-card.out .frv-fill{background:linear-gradient(90deg,#3f8f5c,#8ee39a)}',
    '.frv-mark{position:absolute;top:0;bottom:0;left:70%;width:calc(var(--u)*2);background:#fff2cc;opacity:.9}',
    '.frv-pct{display:flex;justify-content:space-between;font-size:calc(var(--u)*14.5);color:#c9b78f;line-height:1.3}',
    '.frv-pct b{color:#ffe6ab}',
    '.frv-parts{margin-top:calc(var(--u)*3);font-size:calc(var(--u)*14.5);color:#a99a76;line-height:1.45}',
    '.frv-line{margin-top:calc(var(--u)*5);font-size:calc(var(--u)*15.5);color:#cdbf9e;line-height:1.5}',
    '.frv-rew{margin-top:calc(var(--u)*4);font-size:calc(var(--u)*14.5);color:#e2cf9f;line-height:1.45}',
    '.frv-rew b{color:#ffe6ab}',
    '.frv-go{display:block;width:100%;margin-top:calc(var(--u)*8);height:calc(var(--u)*46);border-radius:calc(var(--u)*8);font-family:inherit;font-weight:800;font-size:calc(var(--u)*19);cursor:pointer}',
    '.frv-go.on{background:linear-gradient(180deg,#f0c65e,#b07a26);color:#231404;border:calc(var(--u)*1.3) solid #ffe6ab}',
    '.frv-go.dis{background:rgba(60,52,36,.5);color:#9c8d6c;border:calc(var(--u)*1.2) dashed rgba(201,163,83,.35);cursor:default}',
    '.frv-go.out{background:rgba(40,110,70,.4);color:#a8f0bd;border:calc(var(--u)*1.2) solid rgba(120,220,150,.6);cursor:default}',
    '.frv-note{margin:calc(var(--u)*4) 0 calc(var(--u)*8);padding:calc(var(--u)*8) calc(var(--u)*10);border-radius:calc(var(--u)*7);border:calc(var(--u)*1) dashed rgba(201,163,83,.32);font-size:calc(var(--u)*14.5);color:#a99a76;line-height:1.5;text-align:left}',
    '.frv-tyco{margin-top:calc(var(--u)*10);padding:calc(var(--u)*10) calc(var(--u)*11);border-radius:calc(var(--u)*9);border:calc(var(--u)*1.3) solid rgba(201,163,83,.45);background:rgba(20,22,34,.72);text-align:left}',
    '.frv-tyco .tt{font-size:calc(var(--u)*20);font-weight:800;color:#ffe6ab}',
    '.frv-tyco .row{font-size:calc(var(--u)*15.5);color:#cdbf9e;margin-top:calc(var(--u)*5);line-height:1.4}',
    '.frv-tyco .row b{color:#ffe6ab}',
    '.frv-cgmarks{display:flex;flex-wrap:wrap;gap:calc(var(--u)*5);margin-top:calc(var(--u)*6)}',
    '.frv-cg{font-size:calc(var(--u)*13.5);padding:calc(var(--u)*2) calc(var(--u)*7);border-radius:calc(var(--u)*999);border:calc(var(--u)*1) solid rgba(201,163,83,.4);color:#c9b78f}',
    '.frv-cg.on{color:#8ee39a;border-color:rgba(120,220,150,.6);background:rgba(40,110,70,.22)}',
    /* 제압 축하 카드 안의 혜택 칩 */
    '.frc-ben{display:flex;flex-wrap:wrap;justify-content:center;gap:calc(var(--u)*6);margin:calc(var(--u)*8) 0 calc(var(--u)*4)}',
    '.frc-ben span{font-size:calc(var(--u)*16);font-weight:700;color:#ffe6ab;border:calc(var(--u)*1.2) solid rgba(201,163,83,.6);border-radius:calc(var(--u)*999);padding:calc(var(--u)*3) calc(var(--u)*10);background:rgba(20,30,44,.6)}'
  ].join('\n');
  document.head.appendChild(st);
})();

/* =========================================================================
   2. 상태 · 점유율 계산
   ========================================================================= */
function freeOn() {
  try { return !!(typeof S !== 'undefined' && S && S.gameMode === 'free'); } catch (e) { return false; }
}
function freeSt() {
  if (typeof S === 'undefined' || !S) return null;
  if (!S.free || typeof S.free !== 'object') {
    S.free = { v: 1, pts: {}, out: {}, tradeAcc: {}, cgSeen: {}, endings: {}, titles: [] };
  }
  const F = S.free;
  if (!F.pts || typeof F.pts !== 'object') F.pts = {};
  for (const tid of FREE_ORDER) {
    if (!F.pts[tid] || typeof F.pts[tid] !== 'object') F.pts[tid] = {};
    for (const k in FREE_PKIND) if (typeof F.pts[tid][k] !== 'number') F.pts[tid][k] = 0;
  }
  if (!F.out || typeof F.out !== 'object') F.out = {};
  if (!F.tradeAcc || typeof F.tradeAcc !== 'object') F.tradeAcc = {};
  if (!F.cgSeen || typeof F.cgSeen !== 'object') F.cgSeen = {};
  if (!F.endings || typeof F.endings !== 'object') F.endings = {};
  if (!Array.isArray(F.titles)) F.titles = [];
  return F;
}
function freeStRO() {
  try { return (typeof S !== 'undefined' && S && S.free && typeof S.free === 'object') ? S.free : null; } catch (e) { return null; }
}
function freeTerrOfRegion(reg) {
  if (reg === 'north' || reg === 'iberia' || reg === 'west_eu') return 'europe';
  if (reg === 'med' || reg === 'ottoman') return 'med';
  if (reg === 'africa' || reg === 'atlantic' || reg === 'india_sea') return 'afro_ind';
  if (reg === 'east_asia') return 'east_asia';
  if (reg === 'north_america' || reg === 'caribbean') return 'americas';
  return '';
}
function freeTerrOfPort(pid) {
  if (!pid) return '';
  if (pid === 'kaffa') return 'med';
  try {
    if (typeof SEA !== 'undefined' && SEA.ports) {
      const p = SEA.ports.find(q => q.id === pid);
      if (p) return freeTerrOfRegion(p.region);
    }
  } catch (e) { }
  try {
    if (typeof TR_PORTS !== 'undefined' && TR_PORTS[pid]) return freeTerrOfRegion(TR_PORTS[pid].region);
  } catch (e) { }
  return '';
}
function freePortList(tid) {
  try {
    if (typeof SEA === 'undefined' || !SEA.ports) return [];
    return SEA.ports.filter(p => p.id !== 'cove' && p.id !== 'antarctica' && p.tier !== 'supply' && freeTerrOfPort(p.id) === tid);
  } catch (e) { return []; }
}
/* 바다 위 한 점 → 가장 가까운 항구의 해역 */
function freeTerrAtPoint(x, y) {
  try {
    if (typeof SEA === 'undefined' || !SEA.ports) return '';
    let best = null, bd = Infinity;
    for (const p of SEA.ports) {
      if (p.id === 'cove' || p.id === 'unknown' || p.id === 'antarctica') continue;
      const d = seaDist(x, y, p.x, p.y);
      if (d < bd) { bd = d; best = p; }
    }
    return best ? freeTerrOfPort(best.id) : '';
  } catch (e) { return ''; }
}
function freeTerrAtSea() {
  try { if (typeof SEA !== 'undefined' && SEA.ship) return freeTerrAtPoint(SEA.ship.x, SEA.ship.y); } catch (e) { }
  return '';
}
function freeTerrName(tid, en) {
  const t = FREE_TERR_BY_ID[tid]; if (!t) return tid;
  return (en != null ? en : (typeof LANG !== 'undefined' && LANG === 'en')) ? t.en : t.ko;
}
function freeRivalOut(tid) {
  try { const F = freeStRO(); return !!(F && F.out && F.out[tid]); } catch (e) { return false; }
}
function freePtsOf(tid, kind) {
  const F = freeStRO(); if (!F || !F.pts || !F.pts[tid]) return 0;
  if (kind) return F.pts[tid][kind] | 0;
  let s = 0; for (const k in FREE_PKIND) s += (F.pts[tid][k] | 0);
  return s;
}
function freeNeed(tid) { const r = FREE_RIVALS[tid]; return r ? r.need : 100; }
function freeShare(tid) {
  if (freeRivalOut(tid)) return 100;
  const p = freePtsOf(tid), need = freeNeed(tid);
  return Math.max(0, Math.min(99, Math.floor(p / need * 100)));
}
function freeCanChallenge(tid) {
  if (freeRivalOut(tid)) return false;
  const F = freeStRO(); if (!F) return false;
  return freePtsOf(tid) * 100 >= freeNeed(tid) * FREE_CHALLENGE_PCT;
}
function freeConqueredCount() {
  let n = 0; for (const tid of FREE_ORDER) if (freeRivalOut(tid)) n++;
  return n;
}
function freeTitleName(tid) { const r = FREE_RIVALS[tid]; return r && r.reward && r.reward.title ? r.reward.title : null; }

/* 점유율 포인트 적립 (자유 항해 모드에서만) */
function freeAddPts(tid, kind, n, silent) {
  try {
    if (!freeOn() || !FREE_RIVALS[tid]) return;
    const F = freeSt(); if (!F) return;
    if (F.out[tid]) return;
    n = Math.round(n || 0); if (n <= 0) return;
    const before = freeShare(tid);
    F.pts[tid][kind] = (F.pts[tid][kind] | 0) + n;
    const tot = freePtsOf(tid), need = freeNeed(tid);
    if (before < FREE_CHALLENGE_PCT && freeCanChallenge(tid)) {
      try { toast(T('⚔ ' + freeTerrName(tid, false) + ' 점유율 70% 돌파 — 라이벌 기함에 결전을 걸 수 있습니다 (메뉴 → 해역 패권 지도)', '⚔ ' + freeTerrName(tid, true) + ' share passes 70% — you may now challenge the rival flagship (Menu → Sea dominance chart)'), 3200); sfx('coin', .4); } catch (e) { }
    } else if (!silent && before < 100 && tot < need) {
      /* 조용히: 잦은 토스트 방지 */
    }
    if (tot >= need) freeConquer(tid, 'peace');
    else freeSave();
  } catch (e) { }
}

/* =========================================================================
   3. 기존 시스템 훅 (투자 · 교역 · 수배 · 상회 의뢰 · 해전 · 관세)
   ========================================================================= */
function freeHookUpInvest() {
  if (typeof upInvest === 'function' && !upInvest._freeWrapped) {
    const _upInvest = upInvest;
    upInvest = function (pid) {
      let before = 1; try { before = trLevel(pid); } catch (e) { }
      const ok = _upInvest.apply(this, arguments);
      try {
        if (ok && freeOn()) {
          const lv = trLevel(pid);
          if (lv > before) { const tid = freeTerrOfPort(pid); if (tid) freeAddPts(tid, 'inv', FREE_INV_PTS[lv] || 0); }
        }
      } catch (e) { }
      return ok;
    };
    upInvest._freeWrapped = true;
  }
  if (typeof doInvest === 'function' && !doInvest._freeWrapped) {
    /* 64_sea_upgrade.js 의 doInvest → upInvest 경유가 원래 경로지만, 다른 경로가 upInvest 를 직접 부르지 않는지 한 번 더 감싼다 */
    const _doInvest = doInvest;
    doInvest = function (pid) { return _doInvest.apply(this, arguments); };
    doInvest._freeWrapped = true;
  }
}
function freeHookTrade() {
  if (typeof upOnTrade !== 'function' || upOnTrade._freeWrapped) return;
  const _upOnTrade = upOnTrade;
  upOnTrade = function (pid, gid, side, qty, val) {
    try {
      if (freeOn()) {
        const tid = freeTerrOfPort(pid);
        if (tid && !freeRivalOut(tid)) {
          const F = freeSt();
          F.tradeAcc[tid] = (F.tradeAcc[tid] || 0) + Math.max(0, Math.round(val || 0)) / 1000;
          const add = Math.floor(F.tradeAcc[tid]);
          if (add >= 1) { F.tradeAcc[tid] -= add; freeAddPts(tid, 'trade', add, true); }
        }
      }
    } catch (e) { }
    return _upOnTrade.apply(this, arguments);
  };
  upOnTrade._freeWrapped = true;
}
function freeTerrOfBounty(regionId) {
  if (regionId === 'north' || regionId === 'iberia') return 'europe';
  if (regionId === 'med') return 'med';
  if (regionId === 'atlantic' || regionId === 'india_sea' || regionId === 'africa') return 'afro_ind';
  if (regionId === 'east_asia') return 'east_asia';
  if (regionId === 'caribbean' || regionId === 'north_america') return 'americas';
  return '';
}
function freeHookBounty() {
  if (typeof m5GrantBountyReward !== 'function' || m5GrantBountyReward._freeWrapped) return;
  const _f = m5GrantBountyReward;
  m5GrantBountyReward = function (id) {
    const res = _f.apply(this, arguments);
    try {
      if (res && freeOn()) {
        let w = null;
        if (typeof upWantedById === 'function') w = upWantedById(id);
        if (!w && typeof m5WantedById === 'function') w = m5WantedById(id);
        if (w) {
          const reg = (w.region && w.region.id) ? w.region.id : w.region;
          const tid = freeTerrOfBounty(reg);
          if (tid) freeAddPts(tid, 'bounty', Math.max(1, (w.tier | 0)) * 5);
        }
      }
    } catch (e) { }
    return res;
  };
  m5GrantBountyReward._freeWrapped = true;
}
function freeHookGuild() {
  if (typeof m6QuestReport === 'function' && !m6QuestReport._freeWrapped) {
    const _f = m6QuestReport;
    m6QuestReport = function () {
      let active = null; try { active = (S.guild && S.guild.active) ? Object.assign({}, S.guild.active) : null; } catch (e) { }
      const r = _f.apply(this, arguments);
      try {
        if (freeOn() && active && (!S.guild || !S.guild.active)) {
          let port = active.port; if (!port && typeof m6GuildPort === 'function') port = m6GuildPort();
          const tid = freeTerrOfPort(port);
          if (tid) freeAddPts(tid, 'guild', 8);
        }
      } catch (e) { }
      return r;
    };
    m6QuestReport._freeWrapped = true;
  }
  if (typeof m6SpecialReport === 'function' && !m6SpecialReport._freeWrapped) {
    const _f = m6SpecialReport;
    m6SpecialReport = function (o) {
      const r = _f.apply(this, arguments);
      try {
        if (freeOn() && o) {
          const tid = freeTerrOfPort(o.port || (typeof M6_SPECIAL !== 'undefined' && M6_SPECIAL[o.sp] ? M6_SPECIAL[o.sp].port : ''));
          if (tid) freeAddPts(tid, 'guild', 15);
        }
      } catch (e) { }
      return r;
    };
    m6SpecialReport._freeWrapped = true;
  }
}
function freeHookTradeFee() {
  if (typeof trFeeBuy === 'function' && !trFeeBuy._freeWrapped) {
    const _b = trFeeBuy, _s = trFeeSell;
    trFeeBuy = function (pid) { try { if (freeOn() && freeRivalOut(freeTerrOfPort(pid))) return 0; } catch (e) { } return _b.apply(this, arguments); };
    trFeeBuy._freeWrapped = true;
    trFeeSell = function (pid) { try { if (freeOn() && freeRivalOut(freeTerrOfPort(pid))) return 0; } catch (e) { } return _s.apply(this, arguments); };
    trFeeSell._freeWrapped = true;
  }
  if (typeof trBuyPrice === 'function' && !trBuyPrice._freeWrapped) {
    const _p = trBuyPrice;
    trBuyPrice = function (pid, gid, svOv) {
      const p = _p.apply(this, arguments);
      try {
        if (freeOn() && freeRivalOut(freeTerrOfPort(pid)) && typeof trIsSpec === 'function' && trIsSpec(pid, gid)) return Math.max(1, Math.round(p * 0.90));
      } catch (e) { }
      return p;
    };
    trBuyPrice._freeWrapped = true;
  }
}
/* 해전 결과 — 라이벌 기함 격파/나포 = 해역 제압 · 일반 해적 소탕 = 해역 점유율 +3 */
function freeHookBattle() {
  if (typeof batWinSunk === 'function' && !batWinSunk._freeWrapped) {
    const _f = batWinSunk;
    batWinSunk = function () {
      try {
        if (typeof BAT !== 'undefined' && BAT && BAT.pirate && BAT.pirate.rivalId) return freeRivalFinish(BAT.pirate.rivalId, 'sunk');
      } catch (e) { }
      let def = null; try { def = (BAT && BAT.E && BAT.E.def) || null; } catch (e) { }
      const r = _f.apply(this, arguments);
      try { if (freeOn() && def && !def.bountyId && (def.kind === 'sloop' || def.kind === 'brig' || def.kind === 'galleon' || def.kind === 'boss')) freeBattleSeaPts(); } catch (e) { }
      return r;
    };
    batWinSunk._freeWrapped = true;
  }
  if (typeof batCapturePrompt === 'function' && !batCapturePrompt._freeWrapped) {
    const _f = batCapturePrompt;
    batCapturePrompt = function () {
      try {
        if (typeof BAT !== 'undefined' && BAT && BAT.pirate && BAT.pirate.rivalId) return freeRivalFinish(BAT.pirate.rivalId, 'capture');
      } catch (e) { }
      return _f.apply(this, arguments);
    };
    batCapturePrompt._freeWrapped = true;
  }
  if (typeof batCaptureChoose === 'function' && !batCaptureChoose._freeWrapped) {
    const _f = batCaptureChoose;
    batCaptureChoose = function (mode) {
      let def = null; try { def = (BAT && BAT.E && BAT.E.def) || null; } catch (e) { }
      const r = _f.apply(this, arguments);
      try { if (r && freeOn() && def && !def.bountyId && (def.kind === 'sloop' || def.kind === 'brig' || def.kind === 'galleon' || def.kind === 'boss')) freeBattleSeaPts(); } catch (e) { }
      return r;
    };
    batCaptureChoose._freeWrapped = true;
  }
}
function freeBattleSeaPts() {
  try {
    if (!freeOn()) return;
    const tid = freeTerrAtSea() || freeTerrOfPort((typeof SEA !== 'undefined' && SEA.departPort) || '');
    if (tid && !freeRivalOut(tid)) freeAddPts(tid, 'sea', 3, true);
  } catch (e) { }
}
/* 안전 항로 — 제압한 해역에서는 일반 해적선이 접근하지 못한다 */
function freeHookSafeLane() {
  if (typeof seaPushPirateOutOfSafe === 'function' && !seaPushPirateOutOfSafe._freeWrapped) {
    const _f = seaPushPirateOutOfSafe;
    seaPushPirateOutOfSafe = function (p) {
      try {
        if (freeOn() && p && p.alive !== false && !p.wantedId && p.rivalId == null && p.kind !== 'patrol') {
          const tid = freeTerrAtPoint(p.x, p.y);
          if (tid && freeRivalOut(tid)) {
            const q = freeFarSeaPoint(p.x, p.y);
            if (q) { p.x = q.x; p.y = q.y; p.cool = performance.now() + 14000; return; }
          }
        }
      } catch (e) { }
      return _f.apply(this, arguments);
    };
    seaPushPirateOutOfSafe._freeWrapped = true;
  }
}
function freeFarSeaPoint(fromX, fromY) {
  try {
    if (typeof SEA === 'undefined' || !SEA.ports) return null;
    const cands = SEA.ports.filter(p => p.id !== 'cove' && p.id !== 'unknown' && p.id !== 'antarctica' && !freeRivalOut(freeTerrOfPort(p.id)));
    let best = null, bd = -1;
    for (const p of cands) {
      const d = seaDist(p.x, p.y, fromX, fromY);
      if (d > bd) { bd = d; best = p; }
    }
    if (!best) return null;
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * TAU;
      const nx = best.x + Math.cos(a) * (420 + k * 12), ny = best.y + Math.sin(a) * (420 + k * 12);
      if (nx < 80 || ny < 80 || nx > SEA.W - 80 || ny > SEA.H - 80) continue;
      if (shipBlockedAt(nx, ny, 60)) continue;
      return { x: nx, y: ny };
    }
    return { x: best.x + 420, y: best.y + 420 };
  } catch (e) { return null; }
}

/* 라이벌 기함 등록 (BAT_ENEMY_TYPES) */
function freeRegisterRivals() {
  try {
    if (typeof BAT_ENEMY_TYPES === 'undefined') return;
    for (const tid of FREE_ORDER) {
      const b = FREE_RIVAL_BAT[tid], key = 'rival_' + tid;
      if (BAT_ENEMY_TYPES[key]) continue;
      BAT_ENEMY_TYPES[key] = b;
    }
  } catch (e) { }
}
function freeBindHooks() {
  if (FREE._hooks) return; FREE._hooks = true;
  try { freeRegisterRivals(); } catch (e) { }
  try { freeHookUpInvest(); } catch (e) { }
  try { freeHookTrade(); } catch (e) { }
  try { freeHookBounty(); } catch (e) { }
  try { freeHookGuild(); } catch (e) { }
  try { freeHookTradeFee(); } catch (e) { }
  try { freeHookBattle(); } catch (e) { }
  try { freeHookSafeLane(); } catch (e) { }
  /* 상단 목표 배지 — 자유 항해에서는 스토리 목표(1-1 …) 대신 자유 목표 배지를 그리게 갈아끼운다 */
  try {
    if (typeof m9GoalBadge === 'function' && !m9GoalBadge._freeWrapped) {
      const _g = m9GoalBadge;
      m9GoalBadge = function () {
        if (freeOn()) { try { freeGoalBadge(); } catch (e) { } return; }
        return _g.apply(this, arguments);
      };
      m9GoalBadge._freeWrapped = true;
    }
  } catch (e) { }
}

/* =========================================================================
   4. 해역 제압 (결전 승리 또는 점유율 100%) · 제압 CG 카드
   ========================================================================= */
function freeRivalFinish(tid, how) {
  /* 라이벌 기함 격파/나포 — BAT 결과 정리 후 제압 처리 */
  try {
    if (typeof BAT !== 'undefined' && BAT && BAT.over && BAT.result === 'sunk' && FREE._rivalDone === tid) return;
    FREE._rivalDone = tid;
    if (typeof BAT !== 'undefined' && BAT) {
      BAT.over = true; BAT.result = 'sunk'; BAT.state = 'over'; BAT.pending = null; BAT.lock = 0;
      try { if (typeof batEndCommon === 'function') batEndCommon(); } catch (e) { }
      try { if (BAT.pirate && BAT.pirate.alive != null) BAT.pirate.alive = false; } catch (e) { }
    }
    try { if (typeof haptic === 'function') haptic([28, 22, 48]); } catch (e) { }
    try { syncHUD(); } catch (e) { }
    freeConquer(tid, 'battle', how || 'sunk');
  } catch (e) { }
}
function freeConquer(tid, how) {
  try {
    if (!freeOn()) return;
    const F = freeSt(); const r = FREE_RIVALS[tid]; if (!r || F.out[tid]) return;
    F.out[tid] = how || 'battle';
    /* 보상: 금화 · 명성 · 칭호 */
    try {
      S.gold = Math.round((S.gold || 0) + r.reward.gold);
      if (typeof goldWhy === 'function') goldWhy('해역 제압 보상', 'sea conquest reward');
      S.fame = (S.fame || 0) + r.reward.fame;
    } catch (e) { }
    if (F.titles.indexOf(tid) < 0) F.titles.push(tid);
    F.cgSeen[r.cg] = 1;
    try { syncHUD(); if (typeof sfx === 'function') sfx('coin', .55); } catch (e) { }
    try { freeSave(); } catch (e) { }
    freeConquestPopup(tid, how);
  } catch (e) { }
}
function freeCgCardHTML(o) {
  /* #m9end (스토리 엔딩 카드) 그대로 — 배경 일러스트 + 본문 + 버튼 2개 */
  const el = document.getElementById('m9end');
  if (!el) return;
  try { if (typeof closeSheet === 'function') closeSheet(); } catch (e) { }
  el.classList.remove('hidden');
  try { if (typeof toastClear === 'function') toastClear(); } catch (e) { }
  /* 금화 변동 토스트(goldWhy → 420ms 뒤)가 카드 위에 겹치지 않게 카드가 떠 있는 동안 한 번 더 지운다 */
  try { [300, 650, 1000].forEach(ms => setTimeout(() => { try { if (FREE.cardOpen) { if (typeof toastClear === 'function') toastClear(); } } catch (e2) { } }, ms)); } catch (e) { }
  try { if (typeof m9Stage === 'function') m9Stage(true); } catch (e) { }
  try { if (typeof bgmFor === 'function') bgmFor('title'); } catch (e) { }
  try { if (typeof m9EndingArt === 'function') m9EndingArt(o.cg); } catch (e) { }
  const body = el.querySelector('.body'); if (body) body.innerHTML = o.html || '';
  const eb = document.getElementById('m9endBtn'), et = document.getElementById('m9endTitle');
  FREE.cardOpen = o.id || 'card';
  if (eb) {
    eb.textContent = o.btn || T('계속 항해하기', 'Sail on');
    eb.onclick = (ev) => {
      if (ev) ev.stopPropagation();
      freeCloseCgCard();
      try { if (typeof o.onClose === 'function') o.onClose(); } catch (e2) { }
    };
  }
  if (et) {
    if (o.titleBtn === false) { et.classList.add('hidden'); et.onclick = null; }
    else {
      et.classList.remove('hidden');
      et.textContent = o.titleBtn || T('타이틀로', 'To title');
      et.onclick = (ev) => { if (ev) ev.stopPropagation(); try { freeSave(); location.reload(); } catch (e2) { } };
    }
  }
}
function freeCloseCgCard() {
  const el = document.getElementById('m9end');
  if (el) el.classList.add('hidden');
  try { if (typeof m9Stage === 'function') m9Stage(false); } catch (e) { }
  try { if (typeof m9EndingArt === 'function') m9EndingArt(null); } catch (e) { }
  FREE.cardOpen = null;
}
function freeConquestPopup(tid, how) {
  const r = FREE_RIVALS[tid];
  const F = freeSt();
  const n = freeConqueredCount();
  const peace = how === 'peace';
  const html =
    '<p class="ov">' + (peace ? T('해역 제압 · 평화 퇴출', 'Sea held · bought out') : T('해역 제압 · 결전 승리', 'Sea held · decisive victory')) + '</p>' +
    '<h2>' + T(r.reg.ko + ' 제압', r.reg.en + ' held') + '</h2>' +
    '<p>' + T(r.house.ko + ' ' + r.name.ko + ' ' + r.epi.ko + (peace ? ' — 점유율 100%. 상단이 깃발을 접고 바다를 떠났다.' : ' — ' + r.defeat.ko),
      r.house.en + ' — ' + r.name.en + ' ' + r.epi.en + (peace ? ': 100% share. The company folds its banner and sails away.' : '. ' + r.defeat.en)) + '</p>' +
    '<div class="frc-ben"><span>🛃 ' + T('관세 면제', 'Customs waived') + '</span><span>📦 ' + T('특산 -10%', 'Local goods −10%') + '</span><span>🛡 ' + T('안전 항로', 'Safe lanes') + '</span></div>' +
    '<div class="next"><div class="nh">' + T('획득', 'Rewards') + '</div><ul>' +
    '<li>' + T('금화 +' + num(r.reward.gold) + ' G · 명성 +' + r.reward.fame, '+' + num(r.reward.gold) + ' gold · +' + r.reward.fame + ' fame') + '</li>' +
    '<li>' + T('칭호 「' + r.reward.title.ko + '」', 'Title “' + r.reward.title.en + '”') + '</li>' +
    '<li>' + T('해역 제압 ' + n + ' / 5' + (n >= 5 ? ' — 다섯 해역을 모두 손에 넣었다!' : ''), 'Seas held ' + n + ' / 5' + (n >= 5 ? ' — all five seas are yours!' : '')) + '</li>' +
    '</ul></div>' +
    '<div class="cr"><p>' + T('바다를 건너는 시간 · 자유 항해', 'Time to Cross the Sea · Free sail') + '</p>' +
    '<p class="cp">' + T(typeof M9_COPY !== 'undefined' ? M9_COPY : '© 2026 흑풍동자(wins1983). All rights reserved.', '© 2026 wins1983') + '</p></div>';
  freeCgCardHTML({
    id: 'conq_' + tid, cg: r.cg, html: html,
    btn: T('계속 항해하기', 'Sail on'),
    onClose: () => {
      /* 결전 승리면 항구/바다로 복귀, 점유율 100% 평화 퇴출이면 보던 화면 그대로 이어 간다 */
      if (how !== 'peace') freeReturnFromRival();
      setTimeout(() => { try { freeSave(); } catch (e) { } }, 500);
      if (freeConqueredCount() >= 5 && !F.endings.emperor) setTimeout(() => { try { freeEnding('emperor'); } catch (e) { } }, 420);
    }
  });
}
function freeReturnFromRival() {
  try {
    const bf = FREE.battleFrom || null; FREE.battleFrom = null;
    if (bf && bf.sea) {
      fadeTo(() => { try { SCENES.sea.enter({ keep: true }); } catch (e) { } });
      return;
    }
    const pid = (bf && bf.port) || (typeof SEA !== 'undefined' ? (SEA.departPort || SEA.lastPort) : '') || 'london';
    fadeTo(() => { freeEnterPort(pid); });
  } catch (e) { }
}
function freeEnterPort(pid) {
  pid = pid || 'london';
  try {
    if (pid === 'london') { SCENES.port.enter(); return; }
    if (pid === 'plymouth') { SCENES.plymouth.enter(); return; }
    if (typeof M8P !== 'undefined' && M8P[pid]) { SCENES.m8port.enter({ port: pid }); return; }
    if (typeof M8CITY_DATA !== 'undefined' && M8CITY_DATA[pid]) { SCENES.m8port.enter({ port: pid }); return; }
    SCENES.port.enter();
  } catch (e) { try { SCENES.port.enter(); } catch (e2) { } }
}

/* =========================================================================
   5. 자유 모드 엔딩 (세계의 패자 · 바다의 거상)
   ========================================================================= */
function freeAssets() {
  try {
    let a = Math.max(0, Math.round(S.gold || 0));
    if (S.cargo && typeof TR_GOOD_BY_ID !== 'undefined') {
      for (const gid in S.cargo) {
        const c = S.cargo[gid]; const g = TR_GOOD_BY_ID[gid];
        if (c && c.qty > 0 && g) a += Math.round(c.qty * g.base);
      }
    }
    if (S.invTotal) for (const pid in S.invTotal) a += Math.max(0, Math.round(S.invTotal[pid] || 0));
    return a;
  } catch (e) { return 0; }
}
function freeTycoonStats() {
  let lv2 = 0;
  try {
    const ids = (typeof TR_PORT_IDS !== 'undefined') ? TR_PORT_IDS : [];
    for (const pid of ids) { const lv = (S.invest && S.invest[pid]) ? (S.invest[pid] | 0) : 1; if (lv >= 2) lv2++; }
  } catch (e) { }
  const assets = freeAssets();
  return { assets: assets, assetsGoal: FREE_TYCOON.assets, lv2: lv2, lv2Goal: FREE_TYCOON.lv2, met: assets >= FREE_TYCOON.assets && lv2 >= FREE_TYCOON.lv2 };
}
function freeEnding(kind) {
  try {
    if (!freeOn()) return;
    const F = freeSt();
    const st = freeTycoonStats();
    const n = freeConqueredCount();
    if (kind === 'emperor') { F.endings.emperor = 1; F.cgSeen.free_end_emperor = 1; }
    else { F.endings.tycoon = 1; F.cgSeen.free_end_tycoon = 1; }
    freeSave();
    const tits = (F.titles || []).map(id => freeTitleName(id)).filter(Boolean).map(t => '「' + T(t.ko, t.en) + '」');
    const html = kind === 'emperor'
      ? '<p class="ov">' + T('자유 항해 엔딩 · 세계의 패자', 'Free-sail ending · Sovereign of the Seas') + '</p>' +
        '<h2>' + T('세계의 패자', 'Sovereign of the Seas') + '</h2>' +
        '<p>' + T('다섯 해역의 라이벌 상단이 모두 무너졌다. 북해의 안개에서 카리브의 산호초까지, 이제 이 바다를 가르는 깃발은 하나뿐이다 — 당신의 깃발이.',
          'All five rival houses have fallen. From the North Sea fogs to the Caribbean reefs, one banner rules the waves now — yours.') + '</p>' +
        '<div class="next"><div class="nh">' + T('기록', 'Record') + '</div><ul>' +
        '<li>' + T('해역 제압 5 / 5 — 모든 해역에 관세 면제 · 특산 -10% · 안전 항로가 열렸습니다', 'Seas held 5 / 5 — customs waived, local goods −10% and safe lanes across every sea') + '</li>' +
        (tits.length ? '<li>' + T('칭호 ' + tits.join(' '), 'Titles ' + tits.join(' ')) + '</li>' : '') +
        '<li>' + T('총자산 ' + num(st.assets) + ' G · 엔딩 뒤에도 계속 자유 항해를 즐길 수 있습니다', 'Total assets ' + num(st.assets) + ' G · keep sailing freely after the ending') + '</li>' +
        '</ul></div>' +
        '<div class="cr"><p>' + T('바다를 건너는 시간 · 자유 항해', 'Time to Cross the Sea · Free sail') + '</p>' +
        '<p class="cp">' + T(typeof M9_COPY !== 'undefined' ? M9_COPY : '© 2026 흑풍동자(wins1983). All rights reserved.', '© 2026 wins1983') + '</p></div>'
      : '<p class="ov">' + T('자유 항해 엔딩 · 바다의 거상', 'Free-sail ending · Merchant Prince of the Sea') + '</p>' +
        '<h2>' + T('바다의 거상', 'Merchant Prince of the Sea') + '</h2>' +
        '<p>' + T('금화와 향료, 비단과 은괴가 항구마다 창고를 채운다. 바다는 여전히 넓고 장부의 숫자는 끝없이 늘어난다. 사람들은 당신을 바다의 거상이라 부른다.',
          'Gold, spices, silk and silver fill the warehouses of harbour after harbour. The sea is still wide and the ledger never stops growing — and they call you the Merchant Prince of the Sea.') + '</p>' +
        '<div class="next"><div class="nh">' + T('기록', 'Record') + '</div><ul>' +
        '<li>' + T('총자산 ' + num(st.assets) + ' G (목표 ' + num(st.assetsGoal) + ' G)', 'Total assets ' + num(st.assets) + ' G (goal ' + num(st.assetsGoal) + ' G)') + '</li>' +
        '<li>' + T('발전도 Lv.2 이상 항구 ' + st.lv2 + '곳 (목표 ' + st.lv2Goal + '곳)', 'Ports at development Lv.2+ ' + st.lv2 + ' (goal ' + st.lv2Goal + ')') + '</li>' +
        '<li>' + T('해역 제압 ' + n + ' / 5 · 엔딩 뒤에도 계속 자유 항해를 즐길 수 있습니다', 'Seas held ' + n + ' / 5 · keep sailing freely after the ending') + '</li>' +
        '</ul></div>' +
        '<div class="cr"><p>' + T('바다를 건너는 시간 · 자유 항해', 'Time to Cross the Sea · Free sail') + '</p>' +
        '<p class="cp">' + T(typeof M9_COPY !== 'undefined' ? M9_COPY : '© 2026 흑풍동자(wins1983). All rights reserved.', '© 2026 wins1983') + '</p></div>';
    freeCgCardHTML({
      id: 'ending_' + kind, cg: kind === 'emperor' ? 'free_end_emperor' : 'free_end_tycoon', html: html,
      btn: T('계속 자유 항해하기', 'Keep sailing free'),
      titleBtn: T('타이틀로', 'To title'),
      onClose: () => { try { freeSave(); } catch (e) { } }
    });
  } catch (e) { }
}

/* =========================================================================
   6. 해역 패권 지도 시트
   ========================================================================= */
function freeBarHTML(pct) {
  const p = Math.max(0, Math.min(100, pct));
  return '<div class="frv-bar"><div class="frv-fill" style="width:' + p + '%"></div><div class="frv-mark"></div></div>';
}
function freePtsBreakdown(tid) {
  const F = freeStRO();
  const parts = [];
  for (const k in FREE_PKIND) {
    const v = (F && F.pts && F.pts[tid]) ? (F.pts[tid][k] | 0) : 0;
    if (v > 0) parts.push(T(FREE_PKIND[k].ko + ' ', FREE_PKIND[k].en + ' ') + v);
  }
  return parts.join(' · ');
}
function freeRivalCardHTML(tid) {
  const r = FREE_RIVALS[tid];
  const F = freeStRO();
  const out = freeRivalOut(tid);
  const can = freeCanChallenge(tid);
  const sh = freeShare(tid);
  const pts = freePtsOf(tid), need = freeNeed(tid);
  const free = freeOn();
  const b = FREE_RIVAL_BAT[tid];
  const statusCls = out ? 'win' : (can ? 'open' : 'off');
  const statusTxt = out ? T('제압 완료', 'Held') : (can ? T('결전 가능', 'Duel ready') : T('점유율 ' + sh + '%', sh + '% share'));
  const cgSeen = !!(F && F.cgSeen && F.cgSeen[r.cg]);
  let btn;
  if (out) btn = '<div class="frv-go out">✓ ' + T('제압 완료 — 관세 면제 · 특산 -10% · 안전 항로', 'Held — customs waived · local goods −10% · safe lanes') + '</div>';
  else if (can) btn = '<button type="button" class="frv-go on" data-frvgo="' + tid + '">⚔ ' + T('결전 도전 — ' + r.name.ko + ' 기함', 'Duel the flagship — ' + r.name.en) + '</button>';
  else btn = '<div class="frv-go dis">' + T('🔒 점유율 70% 이상이면 결전 도전 (지금 ' + sh + '%)', '🔒 Reach 70% share to challenge (now ' + sh + '%)') + '</div>';
  const rw = r.reward;
  return '<div class="frv-card' + (out ? ' out' : '') + '">' +
    '<div class="frv-hd"><span class="frv-no">' + (FREE_TERR_BY_ID[tid] ? FREE_TERR_BY_ID[tid].n : '') + '</span>' +
    '<span class="frv-reg">' + T(r.reg.ko, r.reg.en) + '</span>' +
    '<span class="frv-tier">' + T(r.tier.ko, r.tier.en) + ' · ' + '★'.repeat(r.stars) + '</span>' +
    '<span class="frv-badge ' + statusCls + '">' + statusTxt + '</span></div>' +
    '<div class="frv-who"><b>' + T(r.house.ko, r.house.en) + '</b> — <b>' + T(r.name.ko, r.name.en) + '</b> ' + T(r.epi.ko, r.epi.en) + '<br>' +
    '<span class="dim">' + T('기함', 'Flagship') + '</span> <b>' + T(r.cls.ko + ' ' + r.flag.ko, r.cls.en + ' ' + r.flag.en) + '</b> <span class="dim">(' + T(r.cls.ko, r.cls.en) + ')</span><br>' +
    '<span class="dim">' + T(r.fleet.ko, r.fleet.en) + ' · ' + T('해역 항구 ' + freePortList(tid).length + '곳', freePortList(tid).length + ' harbours in this sea') + '</span></div>' +
    freeBarHTML(out ? 100 : sh) +
    '<div class="frv-pct"><span>' + T('점유율', 'Share') + ' <b>' + (out ? 100 : sh) + '%</b></span>' +
    '<span>' + T('70% 결전 · 100% 평화 퇴출', '70% duel · 100% bought out') + '</span></div>' +
    '<div class="frv-parts">' + T('포인트 ' + pts + ' / ' + need, 'Points ' + pts + ' / ' + need) +
    (freePtsBreakdown(tid) ? ' — ' + freePtsBreakdown(tid) : '') + '</div>' +
    '<div class="frv-line">' + T(r.line.ko, r.line.en) + '</div>' +
    '<div class="frv-rew">' + T('보상', 'Reward') + ' <b>' + num(rw.gold) + ' G</b> · ' + T('명성 +' + rw.fame, 'fame +' + rw.fame) + ' · ' + T('칭호 「' + rw.title.ko + '」', 'title “' + rw.title.en + '”') + '<br>' +
    T('제압 혜택', 'Benefit') + ' <b>🛃 ' + T('관세 면제', 'customs waived') + ' · 📦 ' + T('특산 -10%', 'local goods −10%') + ' · 🛡 ' + T('안전 항로', 'safe lanes') + '</b>' +
    ' · <span class="frv-cg' + (cgSeen ? ' on' : '') + '">🖼 ' + T('제압 CG ', 'Conquest CG ') + (cgSeen ? '✓ ' + T('확인', 'seen') : T('미확인', 'not yet')) + '</span></div>' +
    btn + '</div>';
}
function freeTycoonBlockHTML() {
  const st = freeTycoonStats();
  const F = freeStRO();
  const seen = !!(F && F.endings && F.endings.tycoon);
  const n = freeConqueredCount();
  const seenE = !!(F && F.endings && F.endings.emperor);
  const pa = Math.min(100, Math.floor(st.assets / st.assetsGoal * 100));
  const pl = Math.min(100, Math.floor(st.lv2 / st.lv2Goal * 100));
  let h = '<div class="frv-tyco">';
  h += '<div class="tt">👑 ' + T('세계의 패자', 'Sovereign of the Seas') + '</div>';
  h += '<div class="row">' + T('다섯 해역 제압 <b>' + n + ' / 5</b>' + (n >= 5 ? ' — 달성!' : ''), 'Seas held <b>' + n + ' / 5</b>' + (n >= 5 ? ' — complete!' : '')) + '</div>';
  h += freeBarHTML(n * 20);
  if (n >= 5 || seenE) h += '<button type="button" class="frv-go on" data-frvend="emperor">👑 ' + T(seenE ? '세계의 패자 엔딩 다시 보기' : '세계의 패자 엔딩 보기', seenE ? 'Replay the Sovereign ending' : 'View the Sovereign ending') + '</button>';
  h += '</div>';
  h += '<div class="frv-tyco">';
  h += '<div class="tt">🏆 ' + T('바다의 거상', 'Merchant Prince of the Sea') + (seen ? ' <span class="frv-cg on">✓ ' + T('확인', 'seen') + '</span>' : '') + '</div>';
  h += '<div class="row">' + T('총자산 <b>' + num(st.assets) + ' G</b> / ' + num(st.assetsGoal) + ' G <span style="color:#a99a76">(금화 + 화물 기준가 + 항구 투자 누적액)</span>', 'Total assets <b>' + num(st.assets) + ' G</b> / ' + num(st.assetsGoal) + ' G <span style="color:#a99a76">(gold + cargo at base price + port investment)</span>') + '</div>';
  h += freeBarHTML(pa);
  h += '<div class="row">' + T('발전도 Lv.2 이상 항구 <b>' + st.lv2 + '</b> / ' + st.lv2Goal + '곳', 'Ports at development Lv.2+ <b>' + st.lv2 + '</b> / ' + st.lv2Goal) + '</div>';
  h += freeBarHTML(pl);
  if (st.met || seen) h += '<button type="button" class="frv-go on" data-frvend="tycoon">🏆 ' + T(seen ? '바다의 거상 엔딩 다시 보기' : '바다의 거상 엔딩 보기', seen ? 'Replay the Merchant Prince ending' : 'View the Merchant Prince ending') + '</button>';
  h += '</div>';
  return h;
}
function freeOpenRivalsSheet() {
  try {
    if (typeof S === 'undefined' || !S) return;
    const isFree = freeOn();
    const n = freeConqueredCount();
    const F = freeStRO();
    const tits = (F && F.titles) ? F.titles.map(id => freeTitleName(id)).filter(Boolean).map(t => '「' + T(t.ko, t.en) + '」') : [];
    let h = '<div class="frv-sum"><b>🏴 ' + T('해역 제압 ' + n + ' / 5', 'Seas held ' + n + ' / 5') + '</b>' +
      (tits.length ? '<span class="sub">' + T('칭호 ', 'Titles ') + tits.join(' ') + '</span>' : '') +
      '<span class="sub">' + T('다섯 해역의 라이벌 상단이 바다를 나눠 가지고 있습니다. 항구 투자·교역·수배서·상회 의뢰·해적 소탕으로 점유율을 올리고, 70%를 넘기면 라이벌 기함에 결전을 걸어 한 번에 끝낼 수 있습니다. 100%까지 채워 평화롭게 내보내도 됩니다.',
        'Five rival houses divide these waters. Raise your share with port investment, trade, wanted bounties, guild commissions and raids — past 70% you may duel the rival flagship and finish her in one blow, or fill the bar to 100% and buy her out.') + '</span>' +
      (!isFree ? '<span class="sub" style="color:#ffb07a">' + T('※ 해역 패권 다툼은 타이틀 → 자유 항해 모드에서 도전할 수 있습니다.', '※ The dominance contest is played in Free Sail mode.') + '</span>' : '') +
      '</div>';
    for (const tid of FREE_ORDER) h += freeRivalCardHTML(tid);
    h += freeTycoonBlockHTML();
    h += '<div class="frv-note">' + T('점유율 오르는 법 — 항구 투자 발전도 Lv.2 +8 · Lv.3 +15 · Lv.4 +22 · Lv.5 +30 / 해역 교역 1,000 G당 +1 / 수배서 해적 처치 등급×5 / 상회 의뢰 완료 +8 (특별 +15) / 해적선 격파·나포 +3. 결전에서 패해도 게임오버가 아닙니다 — 가까운 항구로 구조되어 다시 도전할 수 있습니다.',
      'Raising your share — port investment Lv.2 +8 · Lv.3 +15 · Lv.4 +22 · Lv.5 +30 / trade 1,000 G +1 / wanted pirate tier × 5 / guild commission +8 (special +15) / pirate sunk or captured +3. Losing the duel is not game over — a rescue ship carries you to the nearest port to try again.') + '</div>';
    openSheet(T('해역 패권 지도', 'Sea dominance chart'), h, [
      [T('🏛 세계 발견록', '🏛 World wonders'), () => { closeSheet(); setTimeout(() => { try { if (typeof wonderOpenCodex === 'function') wonderOpenCodex(); } catch (e) { } }, 150); }, 'ghost'],
      [T('닫기', 'Close'), closeSheet, 'ghost']]);
    const mb = document.querySelector('#modalBody'); if (mb) mb.classList.add('up-sheet');
    document.querySelectorAll('#modalBody [data-frvgo]').forEach(el => {
      el.onclick = (ev) => { ev.stopPropagation(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation(); freeChallenge(el.getAttribute('data-frvgo')); };
    });
    document.querySelectorAll('#modalBody [data-frvend]').forEach(el => {
      el.onclick = (ev) => { ev.stopPropagation(); closeSheet(); const k = el.getAttribute('data-frvend'); setTimeout(() => { try { freeEnding(k); } catch (e) { } }, 160); };
    });
  } catch (e) { }
}

/* =========================================================================
   7. 결전 도전 → 라이벌 기함 해전
   ========================================================================= */
function freeChallenge(tid) {
  try {
    if (!freeOn()) { toast(T('해역 패권 다툼은 자유 항해 모드에서 즐길 수 있습니다', 'The dominance contest is played in Free Sail mode'), 2200); return; }
    const r = FREE_RIVALS[tid]; if (!r) return;
    if (freeRivalOut(tid)) { toast(T('이미 제압한 해역입니다', 'This sea is already yours'), 1800); return; }
    if (!freeCanChallenge(tid)) { toast(T('점유율 70% 이상이 되어야 결전을 걸 수 있습니다 — 지금 ' + freeShare(tid) + '%', 'Reach 70% share before the decisive battle — now ' + freeShare(tid) + '%'), 2400); return; }
    const b = FREE_RIVAL_BAT[tid];
    const esc = (typeof fleetCompanions === 'function') ? fleetCompanions().length : 0;
    const clsN = (typeof shipClassName === 'function') ? shipClassName(shipClassNow()) : '캐러벨';
    const html = '<div class="frv-card out" style="margin-top:0">' +
      '<div class="frv-who"><b>' + T(r.house.ko + ' · ' + r.name.ko, r.house.en + ' · ' + r.name.en) + '</b> ' + T(r.epi.ko, r.epi.en) + '<br>' +
      T('기함', 'Flagship') + ' <b>' + T(r.cls.ko + ' ' + r.flag.ko, r.cls.en + ' ' + r.flag.en) + '</b><br>' +
      T('선체 ' + b.hull + ' · 선원 ' + b.crew + ' · 포문 ' + b.shots + '문 · ' + r.fleet.ko, 'Hull ' + b.hull + ' · crew ' + b.crew + ' · ' + b.shots + ' guns · ' + r.fleet.en) + '</div></div>' +
      '<p style="font-size:calc(var(--u)*17);color:#e9dcbd;line-height:1.5;text-align:left">' +
      T('내 기함 <b>' + clsN + '</b> · 선체 ' + Math.round(S.hull || 0) + ' / ' + (S.hullMax || 0) + ' · 선원 ' + Math.round(S.crew || 0) + '명 · 호위선 ' + esc + '척.<br>적의 다음 행동 예고를 읽고, 회피로 반격 기회를 만들거나 포격의 조준 타이밍을 노려 일제 정타를 꽂으세요.',
        'Your flagship <b>' + clsN + '</b> · hull ' + Math.round(S.hull || 0) + ' / ' + (S.hullMax || 0) + ' · crew ' + Math.round(S.crew || 0) + ' · escorts ' + esc + '.<br>Read the enemy telegraph, evade to earn a counter, and time your broadside for a perfect volley.') + '</p>' +
      '<div class="frv-note" style="margin-top:0">' + T('⚔ 승리하면 해역 제압 — 라이벌 영구 퇴출 + 제압 CG + 관세 면제 · 특산 -10% · 안전 항로.<br>패배해도 게임오버가 아닙니다. 가까운 항구로 구조되어 다시 도전할 수 있습니다.',
        '⚔ Win: the sea is yours — rival gone for good, conquest CG, customs waived · local goods −10% · safe lanes.<br>Defeat is not game over: a rescue ship carries you to the nearest port and you can try again.') + '</div>';
    openSheet(T('결전 — ' + r.name.ko, 'Decisive battle — ' + r.name.en), html, [
      [T('⚔ 결전 시작', '⚔ Begin the battle'), () => { closeSheet(); freeStartRivalBattle(tid); }, 'primary'],
      [T('돌아가기', 'Back'), () => { closeSheet(); setTimeout(freeOpenRivalsSheet, 140); }, 'ghost'],
      [T('닫기', 'Close'), closeSheet, 'ghost']
    ]);
  } catch (e) { }
}
function freeStartRivalBattle(tid) {
  const r = FREE_RIVALS[tid]; if (!r) return;
  try {
    FREE.battleFrom = { tid: tid, sea: (S.mode === 'sea'), port: (typeof m9PortId === 'function') ? (m9PortId() || null) : null, mode: S.mode };
    FREE._rivalDone = null;
    fadeTo(() => {
      try { SCENES.battle.enter({ kind: 'rival_' + tid, rivalId: tid, alive: true }); }
      catch (e) { }
    });
    toast(T('⚔ 결전 — ' + r.cls.ko + ' ' + r.flag.ko + '가 포문을 열었습니다', '⚔ Decisive battle — ' + r.cls.en + ' ' + r.flag.en + ' opens her gunports'), 2400);
  } catch (e) { }
}

/* =========================================================================
   8. 자유 목표 배지 · 메뉴 상태 줄
   ========================================================================= */
function freeGoalLine() {
  if (!freeOn()) return '';
  const n = freeConqueredCount();
  return T('자유 항해 · 해역 제압 ' + n + ' / 5', 'Free sail · Seas held ' + n + ' / 5');
}
function freeMenuStatusLine() {
  const F = freeStRO();
  const n = freeConqueredCount();
  const tits = (F && F.titles) ? F.titles.map(id => freeTitleName(id)).filter(Boolean).map(t => '「' + T(t.ko, t.en) + '」') : [];
  return '<p>' + T('해역 제압', 'Seas held') + ' <b class="gold">' + n + ' / 5</b>' +
    (tits.length ? ' · ' + T('칭호', 'Titles') + ' <b class="gold">' + tits.join(' ') + '</b>' : '') + '</p>';
}
function freeGoalBadge() {
  try {
    const el = document.getElementById('m9goal'); if (!el || !freeOn()) return;
    const tx = el.querySelector('.tx'); if (tx) tx.textContent = freeGoalLine();
    const ic = el.querySelector('.ic'); if (ic) ic.textContent = '🏴';
    const ar = el.querySelector('.ar'); if (ar) { ar.textContent = '›'; ar.style.transform = ''; }
    document.querySelectorAll('#m9goal .dst').forEach(e => e.remove());
    el.classList.remove('arrived');
    const m0 = S.mode || '';
    el.classList.toggle('sea', m0 === 'sea');
    el.classList.toggle('hidden', m0 === 'title' || m0 === 'battle' || /^ruin[123]$/.test(m0) || !!FREE.cardOpen);
    try { const tt = document.getElementById('toast'); if (tt) tt.classList.toggle('m9down', !el.classList.contains('hidden') && m0 !== 'sea'); } catch (e) { }
    if (el._freeBound !== 1) {
      el._freeBound = 1;
      el.onclick = (ev) => { ev.stopPropagation(); try { if (freeOn()) freeOpenRivalsSheet(); else m9Journal(); } catch (e) { } };
    }
  } catch (e) { }
}
setInterval(freeGoalBadge, 300);

/* =========================================================================
   9. 자유 항해 저장 · 복원 (cac.freeSave — 스토리 저장 cac.m9save 와 완전 분리)
   ========================================================================= */
function freeSaveInfo() {
  try {
    const d = JSON.parse(localStorage.getItem(FREE_SAVE_KEY) || 'null');
    if (!d || !d.free) return null;
    const when = (typeof m9WhenFmt === 'function') ? m9WhenFmt(new Date(d.t || 0)) : new Date(d.t || 0).toLocaleString();
    return { d: d, when: when, slot: 'free' };
  } catch (e) { return null; }
}
function freeHasSave() { return !!freeSaveInfo(); }
function freeWhereTxt(d) {
  try {
    if (!d) return '';
    if (d.mode === 'sea') { const p = d.port || (d.sea && d.sea.depart); return T((p ? trPortName(p) : '바다') + ' 앞바다', 'Off ' + (p ? trPortName(p) : 'sea')); }
    const pid = d.port || '';
    if (!pid) return T('항구', 'Port');
    return trPortName(pid);
  } catch (e) { return ''; }
}
function freeSnapshot() {
  try {
    if (typeof S === 'undefined' || !S) return null;
    if (S.mode === 'title' || S.mode === 'battle') return null;
    const seaS = (S.mode === 'sea' && typeof SEA !== 'undefined' && SEA.ship) ? {
      x: Math.round(SEA.ship.x), y: Math.round(SEA.ship.y), a: +(+SEA.ship.a || 0).toFixed(3),
      depart: SEA.departPort || SEA.lastPort || null, target: (SEA.auto && SEA.target) ? SEA.target.id : null
    } : null;
    const d = {
      v: 1, t: Date.now(), hero: (typeof M9 !== 'undefined' && M9 && M9.hero === 'evelyn') ? 'evelyn' : 'edward',
      free: JSON.parse(JSON.stringify(S.free || {})),
      where: (typeof m9Where === 'function') ? m9Where() : '', mode: S.mode, port: (typeof m9PortId === 'function') ? m9PortId() : '',
      sea: seaS,
      s: {
        gold: S.gold, food: S.food, water: S.water, hull: S.hull, hullMax: S.hullMax, sailHp: S.sailHp,
        sailMax: S.sailMax, planks: S.planks, planksMax: S.planksMax, crew: S.crew, shipClass: S.shipClass, fame: S.fame, royal: S.royal,
        notoriety: S.notoriety, marque: S.marque, cargo: S.cargo, year: S.year, mon: S.mon, day: S.day, min: S.min,
        flags: S.flags,
        seenPorts: (typeof SEA !== 'undefined' && SEA.ports) ? SEA.ports.filter(p => p.seen).map(p => p.id) : [],
        fleetM8: S.fleetM8, fleetShips: S.fleetShips, shipOwned: S.shipOwned, shipLook: S.shipLook, shipLookOwned: S.shipLookOwned,
        shipMods: S.shipMods, invest: S.invest, mkt: S.mkt, titleIdx: S.titleIdx, relics: S.relics, crewList: S.crewList,
        crewAboard: S.crewAboard, bless: S.bless, guild: S.guild,
        polar: S.polar,
        wonders: S.wonders,
        wanted: S.wanted, upInv: { prog: S.invProg, total: S.invTotal, div: S.invDiv },
        upGear: { owned: S.gearOwned, equip: S.gearEquip, wantedAt: S.wantedAt },
        upMkt: { hist: S.mktHist, move: S.mktMove, tax: S.portTax }
      }
    };
    /* 1.1.1 — 세계 유적 보행 씬에서 저장하면 그 유적 위치까지 이어서 복원한다 */
    if (S.mode === 'wonder' && typeof wonderSnap === 'function') {
      try { const ws = wonderSnap(); if (ws) { d.mode = 'wonder'; d.port = ws.port; d.wonder = ws; } } catch (e) { }
    }
    return d;
  } catch (e) { return null; }
}
function freeSave() {
  try {
    if (!freeOn()) return false;
    const d = freeSnapshot(); if (!d) return false;
    localStorage.setItem(FREE_SAVE_KEY, JSON.stringify(d));
    FREE._justSavedAt = Date.now();
    return true;
  } catch (e) { return false; }
}
function freeRestore(d) {
  if (!d || !d.s) return false;
  try {
    const s = d.s || {};
    for (const k of ['gold', 'food', 'water', 'hull', 'hullMax', 'sailHp', 'sailMax', 'planks', 'planksMax', 'crew', 'shipClass', 'fame', 'royal', 'notoriety', 'marque', 'cargo', 'year', 'mon', 'day', 'min',
      'fleetM8', 'fleetShips', 'shipOwned', 'shipLook', 'shipLookOwned', 'shipMods', 'invest', 'mkt', 'titleIdx', 'relics', 'crewList', 'crewAboard', 'bless', 'guild', 'polar', 'wanted', 'wonders']) {
      if (s[k] !== undefined) S[k] = s[k];
    }
    S.invProg = (s.upInv && s.upInv.prog) ? s.upInv.prog : {};
    S.invTotal = (s.upInv && s.upInv.total) ? s.upInv.total : {};
    S.invDiv = (s.upInv && s.upInv.div) ? s.upInv.div : null;
    S.gearOwned = (s.upGear && s.upGear.owned) ? s.upGear.owned : {};
    S.gearEquip = (s.upGear && s.upGear.equip) ? s.upGear.equip : {};
    S.wantedAt = (s.upGear && s.upGear.wantedAt) ? s.upGear.wantedAt : {};
    S.mktHist = (s.upMkt && s.upMkt.hist) ? s.upMkt.hist : null;
    S.mktMove = (s.upMkt && s.upMkt.move) ? s.upMkt.move : null;
    S.portTax = (s.upMkt && s.upMkt.tax) ? s.upMkt.tax : null;
    if (s.flags) S.flags = s.flags;
    if (!S.cargo) S.cargo = {};
    try { if (Array.isArray(s.seenPorts) && typeof SEA !== 'undefined' && SEA.ports) { const m = {}; for (const id of s.seenPorts) m[id] = 1; for (const p of SEA.ports) if (m[p.id]) p.seen = true; SEA.discovered = SEA.ports.filter(p => p.seen).length; } } catch (e) { }
    try { if (typeof upEnsure === 'function') upEnsure(); } catch (e) { }
    try { trInit(); } catch (e) { }
    S.gameMode = 'free';
    S.free = d.free || {};
    freeSt();
    try { if (typeof M9 !== 'undefined' && M9) { M9.hero = d.hero === 'evelyn' ? 'evelyn' : 'edward'; M9.started = false; M9.on = false; M9.awaitBattle = null; } } catch (e) { }
    try { if (typeof fleetSave === 'function') fleetSave(); } catch (e) { }
    try { syncHUD(); } catch (e) { }
    const tt = document.getElementById('title'); if (tt) tt.classList.add('hidden');
    try { if (typeof closeSheet === 'function') closeSheet(); } catch (e) { }
    FREE._rivalDone = null; FREE.cardOpen = null;
    const port = d.port || ((d.where && d.where.indexOf('port:') === 0) ? d.where.slice(5) : '') || (d.sea && d.sea.depart) || 'london';
    const mode = d.mode || '';
    const enter = () => {
      try {
        /* 1.1.1 — 세계 유적 보행 씬 복원 */
        if (mode === 'wonder' && d.wonder && d.wonder.id && typeof wonderResume === 'function' && typeof WONDERS !== 'undefined' && WONDERS[d.wonder.id]) {
          wonderResume(d.wonder); return;
        }
        if (mode === 'sea') {
          const sv = d.sea || null;
          SCENES.sea.enter(sv ? { depart: sv.depart || port || 'london', keep: true } : { depart: port || 'london' });
          if (sv && typeof SEA !== 'undefined' && SEA.ship) {
            SEA.ship.x = sv.x; SEA.ship.y = sv.y; SEA.ship.a = sv.a; SEA.ship.v = 0; SEA.lastX = sv.x; SEA.lastY = sv.y;
            if (sv.depart) { SEA.departPort = sv.depart; SEA.lastPort = sv.depart; }
            try { if (typeof seaCam === 'function') seaCam(); } catch (e2) { }
            if (sv.target && typeof setAutoSail === 'function') { const tg0 = SEA.ports.find(q => q.id === sv.target); if (tg0) { try { setAutoSail(tg0); } catch (e2) { } } }
          }
          return;
        }
        if (mode === 'm8city' && typeof M8CITY_DATA !== 'undefined' && M8CITY_DATA[port]) { SCENES.m8city.enter({ port: port }); return; }
        if ((mode === 'm8port' || mode.indexOf('m8r_') === 0 || mode.indexOf('m8c_') === 0) && port) { SCENES.m8port.enter({ port: port }); return; }
        if (mode === 'plymouth' || mode.indexOf('ply_') === 0) { SCENES.plymouth.enter(); return; }
        freeEnterPort(port || 'london');
      } catch (e) { try { freeEnterPort(port || 'london'); } catch (e2) { } }
    };
    /* 항구 배경이 아직 안 왔으면 검은 화면 대신 준비 안내 후 들어간다 */
    try { if (typeof window.__whenVoyageReady === 'function') window.__whenVoyageReady([], enter); else enter(); } catch (e) { enter(); }
    return true;
  } catch (e) { return false; }
}
function freeContinue() {
  const info = freeSaveInfo();
  if (!info) { toast(T('저장된 자유 항해가 없습니다', 'No saved free voyage'), 2000); return; }
  if (typeof window.__whenScriptsReady === 'function' && !window.__SCRIPTS_READY_DONE) {
    try {
      const tt = document.getElementById('title'); if (tt) tt.classList.add('await');
      window.__whenScriptsReady(() => { try { const t2 = document.getElementById('title'); if (t2) t2.classList.remove('await'); if (typeof voyageLoadUI === 'function') voyageLoadUI(false); freeContinue(); } catch (e) { } });
      if (typeof voyageLoadUI === 'function') voyageLoadUI(true, T('항해를 준비하는 중…', 'Preparing the voyage…'));
    } catch (e) { }
    return;
  }
  freeRestore(info.d);
  toast(T('자유 항해를 이어갑니다', 'Continuing the free voyage'), 1800);
}
/* 자유 항해 새로 시작 — 스토리 저장(cac.m9save*)은 건드리지 않는다 */
function freeStart(hero, port) {
  try {
    if (typeof m9ResetRun === 'function') m9ResetRun();   /* 모든 상태 초기화 (M9.started 는 아래에서 끈다) */
  } catch (e) { }
  try {
    M9.started = false; M9.on = false; M9.awaitBattle = null; M9.dv = null; M9.steps = []; M9.obj = null; M9.seen = {};
    M9.hero = (hero === 'evelyn') ? 'evelyn' : 'edward';
    try { localStorage.setItem('cac.m9hero', M9.hero); } catch (e) { }
  } catch (e) { }
  S.gameMode = 'free';
  S.free = { v: 1, pts: {}, out: {}, tradeAcc: {}, cgSeen: {}, endings: {}, titles: [], hero: ((typeof M9 !== 'undefined' && M9 && M9.hero) || 'edward'), startPort: port || 'london', born: Date.now() };
  /* 1.1.1 — 세계 유적 발견 기록(S.wonders)도 새 자유 항해에서 초기화 */
  try { delete S.wonders; } catch (e) { S.wonders = null; }
  freeSt();
  /* 자유 항해 시작 자금 · 보급 · 모든 항구 개방 */
  S.gold = 12000; S.food = 80; S.water = 90;
  try { S.crew = (typeof m5CrewMax === 'function') ? m5CrewMax() : 40; } catch (e) { }
  try {
    for (const p of SEA.ports) { if (p.id !== 'cove' && p.id !== 'unknown') p.seen = true; }
    SEA.discovered = SEA.ports.filter(p => p.seen).length;
  } catch (e) { }
  try { syncHUD(); } catch (e) { }
  const tt = document.getElementById('title'); if (tt) { tt.classList.add('hidden'); tt.classList.remove('await'); }
  try { if (typeof closeSheet === 'function') closeSheet(); } catch (e) { }
  FREE._rivalDone = null; FREE.cardOpen = null; FREE.battleFrom = null;
  const pid = (port === 'plymouth' || port === 'lisbon') ? port : 'london';
  fadeTo(() => {
    freeEnterPort(pid);
    setTimeout(() => { try { freeSave(); } catch (e) { } }, 300);
    setTimeout(() => { try { freeShowIntro(); } catch (e) { } }, 650);
  });
}
function freeShowIntro() {
  try {
    if (!freeOn()) return;
    const html = '<p style="font-size:calc(var(--u)*17);color:#e9dcbd;line-height:1.55;text-align:left">' +
      T('1588년 봄 — <b>자유 항해</b>. 빚도, 정해진 이야기도 없습니다. 그러나 다섯 해역의 바다는 <b>라이벌 상단</b>들이 나눠 가지고 있습니다.<br><br>' +
        '· 항구 <b>투자</b> · 해역 <b>교역</b> · 수배서 <b>해적</b> · 상회 <b>의뢰</b> · <b>해적 소탕</b>으로 그 해역 점유율을 올리세요.<br>' +
        '· 점유율 <b>70%</b>를 넘기면 라이벌 기함에 <b>결전</b>을 걸어 한 번에 몰아낼 수 있습니다. 또는 <b>100%</b>까지 채워 평화롭게 내보내도 됩니다.<br>' +
        '· 해역을 제압하면 그 바다는 영구히 당신의 것 — <b>관세 면제 · 특산 -10% · 안전 항로</b>가 열립니다.<br><br>' +
        '위쪽 <b>🏴 자유 항해 배지</b>를 누르면 언제든 <b>해역 패권 지도</b>를 엽니다. 저장은 스토리 모드와 완전히 분리된 <b>자유 항해 전용 슬롯</b>에 됩니다.',
        'Spring 1588 — <b>Free Sail</b>. No debt, no scripted tale. Yet the five seas are divided among <b>rival companies</b>.<br><br>' +
        '· Raise your share in each sea with port <b>investment</b>, <b>trade</b>, wanted <b>bounties</b>, guild <b>commissions</b> and <b>raids</b>.<br>' +
        '· Past <b>70%</b> share you may duel the rival flagship and oust her in one blow — or fill the bar to <b>100%</b> and buy her out peacefully.<br>' +
        '· A sea you hold is yours for good: <b>customs waived · local goods −10% · safe lanes</b>.<br><br>' +
        'Tap the <b>🏴 Free Sail badge</b> at the top to open the <b>sea dominance chart</b> any time. Your free voyage saves to its own slot, fully separate from the story.') + '</p>';
    openSheet(T('자유 항해 — 다섯 해역의 라이벌', 'Free sail — five rival seas'), html, [
      [T('항해 시작', 'Set sail'), closeSheet, 'primary'],
      [T('🏴 해역 패권 지도 보기', '🏴 Open dominance chart'), () => { closeSheet(); setTimeout(freeOpenRivalsSheet, 140); }, 'ghost']
    ]);
  } catch (e) { }
}

/* =========================================================================
   10. 타이틀 — 스토리 모드 / 자유 항해 모드 선택 · 이어서 하기(두 저장 선택) · 저장 표시
   ========================================================================= */
function freeTitleStart() {
  try { if (typeof sfx === 'function') sfx('click', .3); } catch (e) { }
  freeOpenModePicker();
}
function freeModeCardsHTML() {
  const si = (typeof m9SaveInfo === 'function') ? m9SaveInfo() : null;
  const fi = freeSaveInfo();
  const stTxt = si ? T('저장 <b>' + ((si.d.beat | 0) + 1) + '씬</b> · ' + si.when + ' — 시작하면 이 스토리 저장만 새로 씁니다.', 'Saved <b>scene ' + ((si.d.beat | 0) + 1) + '</b> · ' + si.when + ' — starting overwrites this story save only.') : T('저장된 스토리 없음 — 시작해도 자유 항해 저장은 그대로입니다.', 'No story save — your free voyage save stays untouched.');
  const frTxt = fi ? T('저장 <b>' + freeWhereTxt(fi.d) + '</b> · ' + fi.when + ' — 시작하면 이 자유 항해 저장만 새로 씁니다.', 'Saved <b>' + freeWhereTxt(fi.d) + '</b> · ' + fi.when + ' — starting overwrites this free voyage save only.') : T('저장된 자유 항해 없음 — 시작해도 스토리 저장은 그대로입니다.', 'No free voyage — your story save stays untouched.');
  return '<div class="frm-pick">' +
    '<button type="button" class="frm-mode" data-frmmode="story">' +
    '<span class="hd"><span class="ic">📖</span><span class="tt">' + T('스토리 모드', 'Story mode') + '</span><span class="tag">' + T('115씬', '115 scenes') + '</span></span>' +
    '<span class="sb">' + T('「일곱 개의 거울」 — 1부~4부 대항해 서사. 에드워드 / 에블린으로 플리머스의 빚에서 시작합니다.', '“Seven Mirrors” — the four-part voyage. Begin in Plymouth’s debt as Edward or Evelyn.') + '</span>' +
    '<span class="sv">' + T('저장 슬롯 ', 'Save slot ') + '<b>' + T('스토리 전용', 'story only') + '</b> (cac.m9save)<br>' + stTxt + '</span></button>' +
    '<button type="button" class="frm-mode free" data-frmmode="free">' +
    '<span class="hd"><span class="ic">🏴</span><span class="tt">' + T('자유 항해 모드', 'Free Sail mode') + '</span><span class="tag">' + T('5해역 패권', '5 rival seas') + '</span></span>' +
    '<span class="sb">' + T('다섯 해역의 라이벌 상단과 패권 다툼 — 항구 투자·교역·수배서·결전 해전·해역 제압 CG·자유 엔딩 2종.', 'Contest the five rival companies — port investment, trade, bounties, flagship duels, conquest CGs and two free endings.') + '</span>' +
    '<span class="sv">' + T('저장 슬롯 ', 'Save slot ') + '<b>' + T('자유 항해 전용', 'free sail only') + '</b> (cac.freeSave)<br>' + frTxt + '</span></button>' +
    '</div>' +
    '<div class="frm-note">' + T('두 모드의 저장은 완전히 분리되어 있습니다 — 서로 덮어쓰지 않습니다.', 'The two modes save separately and never overwrite each other.') + '</div>';
}
function freeOpenModePicker() {
  openSheet(T('모드 선택', 'Choose a mode'), freeModeCardsHTML(), [[T('닫기', 'Close'), closeSheet, 'ghost']]);
  document.querySelectorAll('#modalBody [data-frmmode]').forEach(el => {
    el.onclick = (ev) => {
      ev.stopPropagation();
      const m = el.getAttribute('data-frmmode');
      if (m === 'story') { closeSheet(); setTimeout(() => { try { m9StartNew(); } catch (e) { } }, 80); }
      else { closeSheet(); setTimeout(() => { try { freeOpenFreeStartSheet(); } catch (e) { } }, 80); }
    };
  });
}
function freeOpenFreeStartSheet() {
  const sel = { hero: ((typeof M9 !== 'undefined' && M9 && M9.hero) === 'evelyn') ? 'evelyn' : 'edward', port: 'london' };
  const fi = freeSaveInfo();
  const html = () =>
    '<div class="frm-sec">' + T('주인공', 'Protagonist') + '</div>' +
    '<div class="frm-row">' +
    '<button type="button" class="frm-chip' + (sel.hero === 'edward' ? ' on' : '') + '" data-frhero="edward">' + T('에드워드 호크', 'Edward Hawk') + '</button>' +
    '<button type="button" class="frm-chip' + (sel.hero === 'evelyn' ? ' on' : '') + '" data-frhero="evelyn">' + T('에블린 호크', 'Evelyn Hawk') + '</button>' +
    '</div>' +
    '<div class="frm-sec">' + T('시작 항구', 'Starting port') + '</div>' +
    '<div class="frm-row">' +
    '<button type="button" class="frm-chip' + (sel.port === 'london' ? ' on' : '') + '" data-frport="london">' + T('런던', 'London') + '</button>' +
    '<button type="button" class="frm-chip' + (sel.port === 'plymouth' ? ' on' : '') + '" data-frport="plymouth">' + T('플리머스', 'Plymouth') + '</button>' +
    '<button type="button" class="frm-chip' + (sel.port === 'lisbon' ? ' on' : '') + '" data-frport="lisbon">' + T('리스본', 'Lisbon') + '</button>' +
    '</div>' +
    '<div class="frm-note">' + T('자유 항해는 전용 슬롯(<b>cac.freeSave</b>)에만 저장됩니다. 스토리 모드의 저장(cac.m9save)은 절대 덮어쓰지 않습니다.<br>모든 항구가 열려 있고, 시작 자금 12,000 G · 완전한 보급 · 캐러벨 한 척으로 출발합니다.',
      'Free Sail saves only to its own slot (<b>cac.freeSave</b>) and never overwrites your story save (cac.m9save).<br>Every harbour is open — start with 12,000 G, full stores and one caravel.') + '</div>' +
    (fi ? '<div class="frm-note warn">' + T('지금의 자유 항해 저장(' + freeWhereTxt(fi.d) + ' · ' + fi.when + ')은 새 자유 항해를 시작하면 덮어써집니다. 스토리 저장은 그대로입니다.', 'Your current free voyage save (' + freeWhereTxt(fi.d) + ' · ' + fi.when + ') will be overwritten by a new free voyage. Your story save is untouched.') + '</div>' : '');
  const bind = () => {
    document.querySelectorAll('#modalBody [data-frhero]').forEach(el => el.onclick = (ev) => {
      ev.stopPropagation(); sel.hero = el.getAttribute('data-frhero');
      document.querySelectorAll('#modalBody [data-frhero]').forEach(q => q.classList.toggle('on', q.getAttribute('data-frhero') === sel.hero));
    });
    document.querySelectorAll('#modalBody [data-frport]').forEach(el => el.onclick = (ev) => {
      ev.stopPropagation(); sel.port = el.getAttribute('data-frport');
      document.querySelectorAll('#modalBody [data-frport]').forEach(q => q.classList.toggle('on', q.getAttribute('data-frport') === sel.port));
    });
  };
  openSheet(T('자유 항해 시작', 'Start free sail'), html(), [
    [T('🏴 자유 항해 시작', '🏴 Set sail free'), () => { closeSheet(); setTimeout(() => { try { freeStart(sel.hero, sel.port); } catch (e) { } }, 80); }, 'primary'],
    [T('취소', 'Cancel'), closeSheet, 'ghost']
  ]);
  bind();
  const mb = document.querySelector('#modalBody'); if (mb) { mb.classList.add('up-sheet'); }
}
function freeOpenContinuePicker() {
  const si = m9SaveInfo(), fi = freeSaveInfo();
  const html = '<div class="frm-pick">' +
    (si ? '<button type="button" class="frm-mode" data-frcont="story"><span class="hd"><span class="ic">📖</span><span class="tt">' + T('스토리 저장', 'Story save') + '</span><span class="tag">' + T('스토리 모드', 'Story') + '</span></span>' +
      '<span class="sb">' + T('스토리 진행 ' + ((si.d.beat | 0) + 1) + '씬 · ' + si.when, 'Story scene ' + ((si.d.beat | 0) + 1) + ' · ' + si.when) + '</span></button>' : '') +
    (fi ? '<button type="button" class="frm-mode free" data-frcont="free"><span class="hd"><span class="ic">🏴</span><span class="tt">' + T('자유 항해 저장', 'Free voyage save') + '</span><span class="tag">' + T('자유 항해 모드', 'Free Sail') + '</span></span>' +
      '<span class="sb">' + T(freeWhereTxt(fi.d) + ' · ' + fi.when + ' · 해역 제압 ' + freeConqueredCountIn(fi.d) + ' / 5', freeWhereTxt(fi.d) + ' · ' + fi.when + ' · seas held ' + freeConqueredCountIn(fi.d) + ' / 5') + '</span></button>' : '') +
    '</div><div class="frm-note">' + T('어느 저장을 이어서 할지 고르세요. 두 저장은 따로 보관됩니다.', 'Pick which save to continue. The two saves are kept apart.') + '</div>';
  openSheet(T('이어서 하기', 'Continue'), html, [[T('닫기', 'Close'), closeSheet, 'ghost']]);
  document.querySelectorAll('#modalBody [data-frcont]').forEach(el => {
    el.onclick = (ev) => {
      ev.stopPropagation();
      const k = el.getAttribute('data-frcont');
      closeSheet();
      setTimeout(() => { try { if (k === 'story') m9Continue(); else freeContinue(); } catch (e) { } }, 80);
    };
  });
}
function freeConqueredCountIn(d) {
  try { const f = d && d.free; if (!f || !f.out) return 0; let n = 0; for (const tid of FREE_ORDER) if (f.out[tid]) n++; return n; } catch (e) { return 0; }
}
function freeTitleContinue() {
  const si = (typeof m9SaveInfo === 'function') ? m9SaveInfo() : null;
  const fi = freeSaveInfo();
  if (!si && !fi) { toast(T('저장된 항해가 없습니다 — 새 항해를 시작합니다', 'No saved voyage — starting anew'), 2200); return; }
  if (si && fi) { freeOpenContinuePicker(); return; }
  if (fi) { freeContinue(); return; }
  m9Continue();
}
function freeUpdateTitleSaveStat() {
  try {
    const el = document.getElementById('tSaveStat'); if (!el) return;
    const tt = document.getElementById('title'); if (tt && tt.classList.contains('hidden')) return;
    const si = (typeof m9SaveInfo === 'function') ? m9SaveInfo() : null;
    const fi = freeSaveInfo();
    let h = '';
    if (si) h += '📖 ' + T('스토리 <b>' + ((si.d.beat | 0) + 1) + '씬</b> · ' + si.when, 'Story <b>scene ' + ((si.d.beat | 0) + 1) + '</b> · ' + si.when);
    if (fi) h += (h ? '<br>' : '') + '🏴 ' + T('자유 항해 <b>' + freeWhereTxt(fi.d) + '</b> · ' + fi.when, 'Free sail <b>' + freeWhereTxt(fi.d) + '</b> · ' + fi.when);
    el.innerHTML = h ? (T('이어서 할 저장', 'Continue a save') + '<br>' + h) : '';
  } catch (e) { }
}
setInterval(freeUpdateTitleSaveStat, 900);
/* 부트 시 타이틀 버튼 재연결 — 새 항해 시작 → 모드 선택(스토리/자유) · 이어서 하기 → 저장 선택 */
function freeBindTitle() {
  try {
    const bs = document.getElementById('btnStart'); if (bs) bs.onclick = freeTitleStart;
    const bc = document.getElementById('btnCont'); if (bc) bc.onclick = freeTitleContinue;
  } catch (e) { }
  freeUpdateTitleSaveStat();
}
function freeConsumeStartReq() {
  const k = window.__START_REQ; if (!k || !window.__BOOTED) return;
  window.__START_REQ = null;
  try { const tt = document.getElementById('title'); if (tt) tt.classList.remove('await'); } catch (e) { }
  try {
    if (k === 'cont') freeTitleContinue();
    else if (k === 'new') { if (typeof freeOpenModePicker === 'function') freeOpenModePicker(); else if (typeof m9StartNew === 'function') m9StartNew(); else m9NewGame(); }
    else if (typeof m9StartNew === 'function') m9StartNew(); else m9NewGame();
  } catch (e) { }
}
try { window.__consumeStartReq = freeConsumeStartReq; } catch (e) { }
freeBindTitle();
setInterval(freeBindTitle, 3000);
try { window.__whenScriptsReady(() => { try { freeBindHooks(); } catch (e) { } }); } catch (e) { setTimeout(() => { try { freeBindHooks(); } catch (e2) { } }, 2500); }
/* 씬을 떠나기 전·숨김 시 자유 항해 자동 저장 (스토리 모드는 기존 경로 그대로) */
try {
  const _oldAuto = window.m9AutoSave;
  window.m9AutoSave = function () {
    try {
      if (freeOn()) { if (S.mode !== 'title' && S.mode !== 'battle') freeSave(); return; }
    } catch (e) { }
    if (typeof _oldAuto === 'function') return _oldAuto.apply(this, arguments);
  };
} catch (e) { }
setInterval(() => { try { if (freeOn() && S.mode !== 'title' && S.mode !== 'battle' && !FREE.cardOpen) freeSave(); } catch (e) { } }, 7000);
try {
  addEventListener('pagehide', () => { try { if (freeOn() && S.mode !== 'title' && S.mode !== 'battle') freeSave(); } catch (e) { } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { try { if (freeOn() && S.mode !== 'title' && S.mode !== 'battle') freeSave(); } catch (e) { } } });
} catch (e) { }

/* =========================================================================
   11. 검수용 공개 API
   ========================================================================= */
window.freeQA = {
  on() { return freeOn(); },
  state() {
    const F = freeStRO();
    return {
      gameMode: S.gameMode || '', mode: S.mode, port: (typeof m9PortId === 'function') ? m9PortId() : '', gold: Math.round(S.gold || 0),
      hero: (typeof M9 !== 'undefined' && M9) ? M9.hero : '', where: (typeof m9Where === 'function') ? m9Where() : '',
      share: FREE_ORDER.reduce((o, t) => { o[t] = freeShare(t); return o; }, {}),
      pts: FREE_ORDER.reduce((o, t) => { o[t] = freePtsOf(t); return o; }, {}),
      out: FREE_ORDER.reduce((o, t) => { o[t] = freeRivalOut(t) ? 1 : 0; return o; }, {}),
      titles: (F && F.titles) ? F.titles.slice() : [], endings: (F && F.endings) ? Object.assign({}, F.endings) : {},
      conquered: freeConqueredCount(), hasSave: freeHasSave(), storySave: (typeof m9SaveInfo === 'function') ? !!m9SaveInfo() : false,
      tycoon: freeTycoonStats(), card: FREE.cardOpen
    };
  },
  keys() { return { free: localStorage.getItem(FREE_SAVE_KEY) ? JSON.parse(localStorage.getItem(FREE_SAVE_KEY)) : null, story: localStorage.getItem('cac.m9save') ? JSON.parse(localStorage.getItem('cac.m9save')) : null }; },
  addPts(tid, kind, n) { freeAddPts(tid, kind, n, true); return freeShare(tid); },
  setShare(tid, pct) { /* 테스트용: 원하는 점유율에 맞춰 포인트 맞추기 */ const need = freeNeed(tid); const cur = freePtsOf(tid); const want = Math.ceil(need * (pct || 0) / 100); const diff = want - cur; if (diff > 0) freeAddPts(tid, 'guild', diff, true); return freeShare(tid); },
  openSheet() { freeOpenRivalsSheet(); },
  challenge(tid) { freeChallenge(tid); },
  startBattle(tid) { freeStartRivalBattle(tid); },
  winBattle() { const tid = FREE.battleFrom && FREE.battleFrom.tid; if (tid) freeRivalFinish(tid, 'sunk'); },
  conquer(tid) { freeConquer(tid, 'battle'); },
  ending(kind) { freeEnding(kind); },
  save() { return freeSave(); },
  start(hero, port) { freeStart(hero, port); },
  continueFree() { freeContinue(); },
  modePicker() { freeOpenModePicker(); },
  startSheet() { freeOpenFreeStartSheet(); },
  intro() { freeShowIntro(); },
  card() { return FREE.cardOpen; },
  elHTML(sel) { const e = document.querySelector(sel); return e ? e.innerHTML : null; }
};
