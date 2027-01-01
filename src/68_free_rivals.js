/* =========================================================================
   68 — 2026-12-26 (1.1.0) 자유 항해 모드 · 5해역 라이벌 상단 패권 · 해역 제압 CG 7장
   · 2026-12-27 (1.1.4) 모바일 가독성 긴급 패치 — 해역 패권 지도 카드 본문 14.5~16u → 19~21u, 제목 25~26u,
     장황한 설명 1줄 요약(FREE_LINE_SHORT)·제압 혜택 칩 3개(관세 0% · 특산 -10% · 안전 항로)·제압 CG 고아 줄바꿈 제거
   · 2026-12-27 (1.1.12) 자유 모드 대사 전면 통윤문 — 라이벌 5인 30장면 · 부관 3인 출항 브리핑·핵심 순간 한마디를 한/영 모두 인물 어조에 맞게 다시 씀(진명 직역투·「선장」 중복 제거)
   · 2026-12-27 (1.1.5) 라이벌 v4 5인 전면 교체(동아시아 대표 진명 · 남성 · he/him · rival_jinmyeong · v4 본거지 도트 NPC 5종)
     + 자유 모드 3가지 인생 루트(거상 merchant · 패왕 conqueror · 탐험가 explorer · S.freeRoute · 탐험가 엔딩 free_end_explorer)
     + 자유 3루트 선택 화면 · 라이벌 대사창(#frvd) · 엔딩 CG(#m9end.freecg) 다크 우드/황동/크림 19~26u 통일 + 하단 고정 닫기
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
/* 「바다의 거상」 옛 목표(1.1.20 이하 — 총자산·발전도). 1.1.21 부터는 거상의 길(5해역 상관 → 4대 교역축 → 왕실 독점 칙허장)이 정식 목표.
   FREE_TYCOON 은 옛 저장 호환·기록 표시용으로만 남긴다. */
const FREE_TYCOON = { assets: 120000, lv2: 15 };
/* 1.1.21 — 거상의 길 전면 개편: 5해역 상관 개설(해역마다 내 깃발 ● 1곳) → 4대 대양 교역축 완주 → 왕실 독점 칙허장 매입(150,000 G) */
const FREE_CHARTER = { price: 150000, cg: 'free_tycoon_charter' };
const FREE_BRANCH_SHORT = {
  europe: { ko: '유럽', en: 'Europe' }, med: { ko: '지중해', en: 'Med' },
  afro_ind: { ko: '인도양', en: 'Indian Ocean' }, east_asia: { ko: '동아시아', en: 'East Asia' }, americas: { ko: '아메리카', en: 'Americas' }
};
/* 4대 대양 교역축 — 실제 교역품 id·권역 기준(1.1.21 코드 검증: 동아시아=silk·tea·celadon·porcelain·lacquerware, 아프리카·인도양=pepper·cinnamon·clove·saffron,
   아메리카=silver_ingot·sugar·tobacco, 유럽=north/europe·med=wool_cloth·clock·glassware·instrument — 모두 Lv.1 현지 매입 가능) */
const FREE_AXES = [
  { id: 'ea_eu', mark: '①', from: ['east_asia'], to: ['europe', 'med'], goods: ['silk', 'tea', 'celadon', 'porcelain', 'lacquerware'],
    name: { ko: '동아시아 → 유럽', en: 'East Asia → Europe' },
    goodsTxt: { ko: '비단 · 차 · 청자 · 청화백자 · 칠기', en: 'Silk · Tea · Celadon · Porcelain · Lacquerware' },
    desc: { ko: '동아시아 항구에서 사서 유럽(북해·유럽/지중해) 항구에서 판다', en: 'Buy in East Asian ports, sell in Europe (North Sea/Europe or the Mediterranean)' } },
  { id: 'ind_eu', mark: '②', from: ['afro_ind'], to: ['europe', 'med'], goods: ['pepper', 'cinnamon', 'clove', 'saffron'],
    name: { ko: '인도양 → 유럽', en: 'Indian Ocean → Europe' },
    goodsTxt: { ko: '후추 · 계피 · 정향 · 사프란', en: 'Pepper · Cinnamon · Cloves · Saffron' },
    desc: { ko: '아프리카·인도양 항구에서 사서 유럽 항구에서 판다', en: 'Buy in African or Indian Ocean ports, sell in Europe' } },
  { id: 'am_eu', mark: '③', from: ['americas'], to: ['europe', 'med'], goods: ['silver_ingot', 'sugar', 'tobacco'],
    name: { ko: '아메리카 → 유럽', en: 'Americas → Europe' },
    goodsTxt: { ko: '은괴 · 설탕 · 담배', en: 'Silver ingot · Sugar · Tobacco' },
    desc: { ko: '아메리카 항구에서 사서 유럽 항구에서 판다', en: 'Buy in American ports, sell in Europe' } },
  { id: 'eu_ea', mark: '④', from: ['europe', 'med'], to: ['east_asia'], goods: ['wool_cloth', 'clock', 'glassware', 'instrument'],
    name: { ko: '유럽 → 동아시아', en: 'Europe → East Asia' },
    goodsTxt: { ko: '모직물 · 시계 · 유리그릇 · 악기', en: 'Wool cloth · Clock · Glassware · Musical instrument' },
    desc: { ko: '유럽 항구에서 사서 동아시아 항구에서 판다', en: 'Buy in European ports, sell in East Asian ports' } }
];
const FREE_AXIS_BY_ID = {}; for (const a of FREE_AXES) FREE_AXIS_BY_ID[a.id] = a;
/* 세계 해도 황금 항로선 경유 항구(항구 id — SEA.ports 좌표) */
const FREE_AXIS_ROUTES = {
  ea_eu: ['macau', 'malacca', 'colombo', 'capetown', 'st_helena', 'lisbon', 'london'],
  ind_eu: ['calicut', 'zanzibar', 'capetown', 'canaries', 'seville'],
  am_eu: ['havana', 'azores', 'lisbon'],
  eu_ea: ['london', 'lisbon', 'capetown', 'mauritius', 'makassar', 'manila', 'busanpo']
};
/* 번호 메달 자리(경유지 인덱스) — 축마다 서로 겹치지 않게 */
const FREE_AXIS_MID = { ea_eu: 4, ind_eu: 1, am_eu: 1, eu_ea: 3 };
/* 점유율 70% → 결전 도전 (1.1.17 이하 옛 규칙 — 1.1.18 부터는 항구 깃발 과반이 결전 조건) */
const FREE_CHALLENGE_PCT = 70;

/* =========================================================================
   1.1.18 — 전 항구 거점 깃발 · 방어 예고 (자유 항해 전용 · 스토리 모드 무침범)
   · 항구 장악(내 깃발 ●)
     - 중소항: 발전도 Lv.2 투자(2,000 G) 또는 누적 교역 3,000 G 또는 길드 의뢰 1건
     - 대도시(big): 발전도 Lv.3 투자(누적 10,000 G) 또는 (Lv.2 투자 + 교역·의뢰 1회)
   · 해역 제압: 과반 깃발 장악 → ⚔ 본거지 라이벌 결전 (승리 시 남은 항구 일괄 내 깃발 · 영구 퇴출)
               전 항구 100% 깃발 → 🕊 전투 없이 평화 퇴출
   · 방어: 라이벌이 살아 있는 해역에서만 30일 방치 또는 결전 패배 → 내 깃발 1곳 흔들림
           → 15일 유예(방문·교역·투자로 방어) → 넘기면 미점령(○)으로 복귀 · 제압한 해역은 영구 안전
   ========================================================================= */
const FREE_FLAG_COND = {
  MID: { ko: '발전도 Lv.2 투자(2,000 G) · 누적 교역 3,000 G · 길드 의뢰 1건', en: 'Lv.2 investment (2,000 G) · G 3,000 cumulative trade · one guild contract' },
  BIG: { ko: '발전도 Lv.3 투자(누적 10,000 G) · Lv.2 투자 + 교역·의뢰 1회', en: 'Lv.3 investment (G 10,000 total) · Lv.2 plus one trade or contract' }
};
const FREE_DEFENSE = { NEGLECT: 30, GRACE: 15 };   /* 30일 방치 → 15일 유예 */
const FREE_TRADE_GOAL = 3000;                     /* 중소항 교역 누적 목표(G) */

/* 5해역 라이벌 상단 — 100% 오리지널 (계단식 난이도 · 1.1.3 대표 5인 전면 리뉴얼)
   1.1.3 — 한글 발음 쉬운 개명(여3:남2) · 16비트 개인 초상화(rival_*) · 6단계 30장면 대사 · 5개 본거지 항구 도트 NPC 직접 대면 */
const FREE_RIVALS = {
  europe: {
    id: 'europe', tier: { ko: '입문', en: 'Novice' }, stars: 1, need: 120,
    reg: { ko: '북해·유럽', en: 'North Sea & Europe' },
    house: { ko: '푸른 나침반 상단', en: 'The Blue Compass Company' },
    name: { ko: '한스 베버', en: 'Hans Weber' }, sex: 'm', pt: 'rival_hans',
    hub: 'hamburg', hubName: { ko: '함부르크', en: 'Hamburg' },
    epi: { ko: '「북풍의 저울」', en: '“The Northwind Scale”' },
    flag: { ko: '「북풍의 서약」', en: '“Northwind Oath”' },
    flagShort: { ko: '「북풍의 서약」', en: '“Northwind Oath”' },
    cls: { ko: '프리깃', en: 'Frigate' },
    fleet: { ko: '기함 1척 — 호위 없음', en: '1 flagship, no escort' },
    reward: { gold: 6000, fame: 25, title: { ko: '북해의 항해자', en: 'Voyager of the North Sea' } },
    cg: 'conq_europe',
    line: { ko: '북해와 유럽 항로를 푸른 나침반 상단의 깃발로 나눠 가진 입문 상대. 항구 투자와 청어·밀 교역만으로도 밀어낼 수 있다.',
      en: 'The entry rival — he holds the North Sea and European lanes under the Blue Compass banner. Port investment and herring-and-wheat trade can push him out.' },
    defeat: { ko: '한스가 부러진 돛대를 붙들고 무릎을 꿇는다. 「북풍의 서약」이 붉은 깃을 내렸다.',
      en: 'Hans drops to one knee beside his splintered mast, and “Northwind Oath” strikes her colours.' },
    greet: { ko: '북해의 안개가 짙군. 요즘 부두마다 자네 이름이 오르내린다더군.',
      en: 'Thick fog on the North Sea. And your name is on every quay these days.' },
    farewell: { ko: '「북풍의 서약」은 이미 북해를 떠났네. 그 자리에 남은 건 안개뿐이지.',
      en: '“Northwind Oath” has already left the North Sea. Only fog remains where she stood.' }
  },
  med: {
    id: 'med', tier: { ko: '중급', en: 'Intermediate' }, stars: 2, need: 150,
    reg: { ko: '지중해', en: 'Mediterranean' },
    house: { ko: '황금 저울 상단', en: 'The Golden Scale Company' },
    name: { ko: '비앙카 로시', en: 'Bianca Rossi' }, sex: 'f', pt: 'rival_bianca',
    hub: 'venice', hubName: { ko: '베네치아', en: 'Venice' },
    epi: { ko: '「황금 저울」', en: '“The Golden Scale”' },
    flag: { ko: '「금빛 저울」', en: '“The Golden Scale”' },
    flagShort: { ko: '「금빛 저울」', en: '“The Golden Scale”' },
    cls: { ko: '갤리온', en: 'Galleon' },
    fleet: { ko: '갤리온 1척 — 호위 없음', en: '1 galleon, no escort' },
    reward: { gold: 9000, fame: 35, title: { ko: '지중해의 지배자', en: 'Master of the Middle Sea' } },
    cg: 'conq_med',
    line: { ko: '베네치아·제노바·이스탄불의 시장을 황금 저울로 재는 중급 상대. 두꺼운 갤리온 선체를 갈아 놓고 포격을 몰아쳐야 한다.',
      en: 'A seasoned house that weighs the markets of Venice, Genoa and Istanbul on its golden scales. Her galleon carries thick timbers — wear her down and press the broadside.' },
    defeat: { ko: '비앙카가 저울을 내려놓고 옅게 웃었다. 「오늘은 당신 쪽이 더 무겁군요.」 금빛 저울이 찢긴 돛과 함께 물 위로 내려앉는다.',
      en: 'Bianca sets her scales down and smiles. “Yours is the heavier side today.” The golden scale sinks with her tattered sail.' },
    greet: { ko: '오늘은 저울에 아무것도 올리지 않았어요. 당신이 무엇을 올릴지, 보고 있지요.',
      en: 'I have put nothing on the scales today. I am watching to see what you will place there.' },
    farewell: { ko: '황금 저울 상단은 산마르코의 물길로 돌아갔어요. 저울은 당신 몫으로 남겨 두었답니다.',
      en: 'The Golden Scale has gone back to San Marco’s canals. The scales are yours to keep.' }
  },
  afro_ind: {
    id: 'afro_ind', tier: { ko: '중상급', en: 'Advanced' }, stars: 3, need: 190,
    reg: { ko: '아프리카·인도양', en: 'Africa & Indian Ocean' },
    house: { ko: '붉은 사암 상단', en: 'The Red Sandstone Company' },
    name: { ko: '코피 다우', en: 'Kofi Dao' }, sex: 'm', pt: 'rival_kofi',
    hub: 'calicut', hubName: { ko: '캘리컷', en: 'Calicut' },
    epi: { ko: '「붉은 사암」', en: '“Red Sandstone”' },
    flag: { ko: '「사암의 왕관」', en: '“Sandstone Crown”' },
    flagShort: { ko: '「사암의 왕관」', en: '“Sandstone Crown”' },
    cls: { ko: '갤리온', en: 'Galleon' },
    fleet: { ko: '갤리온 1척 — 호위선 2~3척 권장', en: '1 galleon — 2–3 escorts advised' },
    reward: { gold: 12000, fame: 45, title: { ko: '인도양의 항해사', en: 'Navigator of the Indian Ocean' } },
    cg: 'conq_afro_ind',
    line: { ko: '희망봉에서 인도양까지 향신료 항로를 쥔 중상급 상대. 해역이 넓어 항구 투자와 수배서 해적 소탕을 함께 해야 한다. 호위선 2~3척 권장.',
      en: 'A rising power holding the spice lanes from the Cape to the Indian Ocean. The sea is wide — combine port investment with pirate bounties. Two or three escorts advised.' },
    defeat: { ko: '코피의 기함이 모래빛 돛을 내리며 흔들린다. 「사암의 왕관은 이제 자네 것이네.」',
      en: 'Kofi’s flagship lowers its sand-coloured sails and rolls low. “The Sandstone Crown is yours now.”' },
    greet: { ko: '하하! 캘리컷에 또 왔군. 향신료 냄새를 맡으러 왔나, 아니면… 다른 속셈인가?',
      en: 'Haha! Back in Calicut again? Come for the scent of spice — or for something else?' },
    farewell: { ko: '붉은 사암 상단은 몬순을 타고 떠났네. 다만 향신료 향은 이 부두에 아직 남아 있지.',
      en: 'The Red Sandstone Company sailed off with the monsoon. Still, the scent of spice hangs over this quay.' }
  },
  east_asia: {
    id: 'east_asia', tier: { ko: '상급', en: 'Expert' }, stars: 4, need: 175,
    reg: { ko: '동아시아', en: 'East Asia' },
    house: { ko: '창해 상단', en: 'The Azure Sea Company' },
    name: { ko: '진명', en: 'Jin Myeong' }, sex: 'm', pt: 'rival_jinmyeong',
    hub: 'busanpo', hubName: { ko: '부산포', en: 'Busanpo' },
    epi: { ko: '「청룡의 눈」', en: '“Eye of the Azure Dragon”' },
    flag: { ko: '「창해의 청룡」', en: '“Azure Dragon of the Deep”' },
    flagShort: { ko: '「창해의 청룡」', en: '“Azure Dragon of the Deep”' },
    cls: { ko: '전열함', en: 'Ship of the line' },
    fleet: { ko: '전열함 1척 — 풀 함대 권장', en: '1 ship of the line — full fleet advised' },
    reward: { gold: 15000, fame: 60, title: { ko: '동아시아의 패자', en: 'Overlord of the East' } },
    cg: 'conq_east_asia',
    line: { ko: '부산포·마카오·나가사키의 바다를 내려다보는 상급 상대. 전열함의 포문이 두 겹이라, 회피로 반격 틈을 만든 뒤 조준 정타를 노려야 한다.',
      en: 'An expert house watching over Busanpo, Macao and Nagasaki. His ship of the line fires in heavy tiers — use evasion to open counter windows and aim for perfect volleys.' },
    defeat: { ko: '진명이 청룡 깃을 천천히 접었다. 「동쪽 바다가 이제 선장의 깃을 알아보는군요.」',
      en: 'Jin Myeong lowers the azure dragon banner. “The eastern sea knows your colours now.”' },
    greet: { ko: '오늘 부산포의 물결은 잔잔합니다. 선장의 깃은 아직 이 장부에 오르지 않았지요.',
      en: 'Busanpo’s swell is calm today. Your banner has not yet been entered in this ledger.' },
    farewell: { ko: '창해 상단의 깃은 이미 내려졌습니다. 동쪽 바다는 이제 선장의 장부에 맡기겠습니다.',
      en: 'The Azure Sea Company’s banner is already lowered. I leave the eastern sea to your ledger.' }
  },
  americas: {
    id: 'americas', tier: { ko: '최종 결전', en: 'Final Duel' }, stars: 5, need: 210,
    reg: { ko: '아메리카', en: 'The Americas' },
    house: { ko: '황금 독수리 상회', en: 'The Golden Eagle Company' },
    name: { ko: '카르멘 베가', en: 'Carmen Vega' }, sex: 'f', pt: 'rival_carmen',
    hub: 'havana', hubName: { ko: '아바나', en: 'Havana' },
    epi: { ko: '「황금 독수리」', en: '“The Golden Eagle”' },
    flag: { ko: '「황금 독수리」', en: '“Golden Eagle”' },
    flagShort: { ko: '「황금 독수리」', en: '“Golden Eagle”' },
    cls: { ko: '전열함', en: 'Ship of the line' },
    fleet: { ko: '전열함 1척 — 풀 함대 결전', en: '1 ship of the line — full-fleet final battle' },
    reward: { gold: 20000, fame: 90, title: { ko: '신대륙의 정복자', en: 'Conqueror of the New World' } },
    cg: 'conq_americas',
    line: { ko: '카리브 보물선단과 북미 항로를 모두 쥔 최종 결전 상대. 풀 함대와 호위선을 총동원해 기함을 격파하라.',
      en: 'The final rival, holding the Caribbean treasure fleet and the northern colonies alike. Bring the full fleet and every escort to break her flagship.' },
    defeat: { ko: '카르멘이 황금 독수리 깃을 찢어 바다에 던진다. 「신대륙의 바다는… 이제 네 것이야.」',
      en: 'Carmen tears the golden eagle banner and throws it on the swell. “The New World’s seas are yours now.”' },
    greet: { ko: '아바나의 햇살은 여전히 뜨겁지. 네 깃발이 어디까지 번지는지 독수리가 지켜보고 있어.',
      en: 'Havana’s sun is as hot as ever. The eagle is watching just how far your banner spreads.' },
    farewell: { ko: '황금 독수리 상회는 아바나를 떠났어. 신대륙의 바다는 이제 네 이름으로 불리겠군.',
      en: 'The Golden Eagle Company has quit Havana. The New World’s seas will answer to your name now.' }
  }
};

/* 1.1.4 — 해역 패권 지도 카드용 핵심 1줄 요약 (장황한 3줄 설명 r.line 은 데이터로 남겨 둔다)
   1.1.18 — 깃발 규칙 기준으로 다시 씀 (중소항 5곳·대도시 6곳 → 과반 6 / 대도시 6·중소 4 → 과반 6 등) */
const FREE_LINE_SHORT = {
  europe: { ko: '입문 상대 — 중소항은 Lv.2 투자만으로 깃발이 올라간다. 과반 6곳이면 결전.', en: 'Entry rival — a Lv.2 investment plants a flag at small ports. Six of eleven calls the duel.' },
  med: { ko: '중급 상대 — 대도시 6곳이 관문. 중소항부터 묶어 과반 6곳을.', en: 'Intermediate — six major ports hold the line. Tie up the small ones first for a majority of six.' },
  afro_ind: { ko: '중상급 상대 — 12항구로 넓다. 중소항을 먼저 묶어 과반 7곳을.', en: 'Advanced — a wide sea of twelve ports. Bind the small ports first for a majority of seven.' },
  east_asia: { ko: '상급 상대 — 대도시 3곳, 중소항 4곳. 과반 4곳이면 결전.', en: 'Expert — three major, four small ports. A majority of four calls the duel.' },
  americas: { ko: '최종 결전 — 9항구. 과반 5곳이면 결전, 풀 함대와 호위선을 총동원하라.', en: 'Final duel — nine ports. A majority of five calls her out; bring the full fleet.' }
};

/* 라이벌 기함 — BAT_ENEMY_TYPES 에 등록 (1.0.9 해전 시스템 그대로 사용) */
const FREE_RIVAL_BAT = {
  europe: { kind: 'brig', ko: '프리깃 「북풍의 서약」', en: 'Frigate “Northwind Oath”', short: { ko: '「북풍의 서약」 한스', en: '“Northwind Oath” · Hans' },
    hull: 280, crew: 44, gun: 1.02, speed: 1.02, evade: 0.11, acc: 0.56, shots: 5, reload: 1, sailHp: 140, prize: 1800, loot: [500, 800], board: 0.95, capClass: 'frigate',
    look: { paint: 'blue', sail: 'star', figure: 'none', flag: 'royal' } },
  med: { kind: 'galleon', ko: '갤리온 「금빛 저울」', en: 'Galleon “The Golden Scale”', short: { ko: '「금빛 저울」 비앙카', en: '“Golden Scale” · Bianca' },
    hull: 360, crew: 68, gun: 1.16, speed: 0.90, evade: 0.08, acc: 0.58, shots: 6, reload: 2, sailHp: 170, prize: 2400, loot: [700, 1100], board: 1.04, capClass: 'galleon',
    look: { paint: 'ochre', sail: 'compass', figure: 'lion', flag: 'royal' } },
  afro_ind: { kind: 'galleon', ko: '갤리온 「사암의 왕관」', en: 'Galleon “Sandstone Crown”', short: { ko: '「사암의 왕관」 코피', en: '“Sandstone Crown” · Kofi' },
    hull: 420, crew: 80, gun: 1.24, speed: 0.88, evade: 0.08, acc: 0.59, shots: 6, reload: 2, sailHp: 195, prize: 3000, loot: [900, 1400], board: 1.10, capClass: 'galleon',
    look: { paint: 'red', sail: 'dragon', figure: 'sea_serpent', flag: 'royal' } },
  east_asia: { kind: 'boss', ko: '전열함 「창해의 청룡」', en: 'Ship of the line “Azure Dragon of the Deep”', short: { ko: '「창해의 청룡」 진명', en: '“Azure Dragon” · Jin Myeong' },
    hull: 470, crew: 94, gun: 1.30, speed: 0.92, evade: 0.10, acc: 0.61, shots: 6, reload: 2, sailHp: 220, prize: 3600, loot: [1200, 1800], board: 1.16, capClass: 'ship_of_line',
    look: { paint: 'blue', sail: 'wave', figure: 'sea_god', flag: 'royal' } },
  americas: { kind: 'boss', ko: '전열함 「황금 독수리」', en: 'Ship of the line “Golden Eagle”', short: { ko: '「황금 독수리」 카르멘', en: '“Golden Eagle” · Carmen' },
    hull: 560, crew: 112, gun: 1.38, speed: 0.94, evade: 0.11, acc: 0.63, shots: 6, reload: 2, sailHp: 250, prize: 4800, loot: [1800, 2600], board: 1.24, capClass: 'ship_of_line',
    look: { paint: 'red', sail: 'crown', figure: 'golden_fish', flag: 'royal' } }
};

/* 1.1.5 — 자유 항해 3가지 인생 루트 (시작 시트에서 선택 · S.freeRoute 로 자유 저장 cac.freeSave 에만 기록)
   · 기존 루트 없는 저장은 freeRouteNorm() 이 'conqueror'(1.1.0~1.1.4 의 해역 제압 목표)로 폴백한다. */
const FREE_ROUTES = {
  merchant: {
    id: 'merchant', icon: '💰', ko: '거상의 길', en: 'Merchant’s Path', tag: { ko: '거상', en: 'Merchant' },
    /* 1.1.7 — 루트 카드 2줄: 감성 1줄 + 부관·핵심 효과 1줄 (숫자 목표는 출항 브리핑에서 부관이 직접 말한다) */
    flavor: { ko: '싼 물건을 비싸게 팔아 바다의 큰손이 되는 길', en: 'Buy low, sell high, and rule the sea trade.' },
    sub: { ko: '부관 에디스 콜 · 매도가 +5%', en: 'Officer Edith Cole · +5% sale price' },
    goal: { ko: '거상의 길 — 5해역 상관 개설 · 4대 대양 교역축 완주 · 왕실 독점 칙허장 (150,000 G)', en: 'Branch offices in all five seas, four golden trade axes, then the Royal Monopoly Charter (150,000 G)' },
    perk: { ko: '시작 자금 +5,000 G (17,000 G) · 매도가 +5%', en: 'Start with +5,000 gold (17,000 G) · sales +5%' },
    officer: 'beatrice',   /* 1.1.6 — 시작 부관 무료 합류: 에디스 콜(회계사) */
    end: { ko: '바다의 거상', en: 'Merchant Prince of the Sea' }, endKey: 'tycoon', cg: 'free_end_tycoon'
  },
  conqueror: {
    id: 'conqueror', icon: '⚔️', ko: '패왕의 길', en: 'Conqueror’s Path', tag: { ko: '패왕', en: 'Conqueror' },
    flavor: { ko: '다섯 해역 라이벌을 꺾고 바다의 주인이 되는 길', en: 'Break all five rival guilds and claim the seas.' },
    sub: { ko: '부관 샘 배럿 · 포격 +12%', en: 'Officer Sam Barrett · +12% cannon power' },
    goal: { ko: '5해역 라이벌 상단 전부 제압', en: 'Defeat all five rival companies' },
    perk: { ko: '포격 화력 +12%', en: 'Cannon power +12%' },
    officer: 'tom',   /* 1.1.6 — 시작 부관 무료 합류: 샘 배럿(포술장) */
    end: { ko: '세계의 패자', en: 'Sovereign of the Seas' }, endKey: 'emperor', cg: 'free_end_emperor'
  },
  explorer: {
    id: 'explorer', icon: '🏛️', ko: '탐험가의 길', en: 'Explorer’s Path', tag: { ko: '탐험가', en: 'Explorer' },
    flavor: { ko: '숨겨진 세계 유적 5곳을 찾아 지도의 끝을 여는 길', en: 'Find five world wonders and map the unknown.' },
    sub: { ko: '부관 마틴 홀 · 속도 +8%', en: 'Officer Martin Hall · +8% ship speed' },
    goal: { ko: '5대 세계 유적 전부 발견 · 세계 발견록 완주', en: 'Discover all five world wonders' },
    perk: { ko: '보급 소모 -20% · 항해 속도 +8% · 만재 보급 출발', en: 'Provisions −20% · sailing +8% · full stores' },
    officer: 'martin',   /* 1.1.6 — 시작 부관 무료 합류: 마틴 홀(일등항해사) */
    end: { ko: '세계의 발견자', en: 'Discoverer of the World' }, endKey: 'explorer', cg: 'free_end_explorer'
  }
};
const FREE_ROUTE_IDS = ['merchant', 'conqueror', 'explorer'];
function freeRouteNorm(r) { return FREE_ROUTE_IDS.indexOf(r) >= 0 ? r : 'conqueror'; }
function freeRoute() {
  /* 1.1.29 (#14) — 루트는 한 곳(S.free.route ? S.freeRoute)에서만 읽어 배지·선장 기록·부관·퍼크가 항상 같은 루트를 본다 */
  try {
    if (typeof S === 'undefined' || !S) return 'conqueror';
    const r = (S.free && S.free.route) || S.freeRoute;
    return freeRouteNorm(r);
  } catch (e) { return 'conqueror'; }
}
function freeRouteCfg() { return FREE_ROUTES[freeRoute()] || FREE_ROUTES.conqueror; }
/* 1.1.6 — 루트별 시작 부관 1명 무료 합류: 기존 36_m6_guild.js 의 M6_COMPS id(beatrice·tom·martin)와
   S.crewList · S.crewAboard 를 그대로 재사용한다. 자유 저장(cac.freeSave)에만 적용 — 스토리 저장 무침범. */
const FREE_ROUTE_OFFICER = { merchant: 'beatrice', conqueror: 'tom', explorer: 'martin' };
const FREE_OFFICER_FALLBACK = {
  beatrice: { name: '에디스 콜', en: 'Edith Cole', role: '회계사', roleEn: 'Accountant', perk: '교역 수수료 -1.2%p · 매도가 +2%', perkEn: '−1.2% trade fee · +2% sale price' },
  tom: { name: '샘 배럿', en: 'Sam Barrett', role: '포술장', roleEn: 'Master gunner', perk: '포격 명중 +6% · 포문 정비', perkEn: '+6% gunnery accuracy · gun drill' },
  martin: { name: '마틴 홀', en: 'Martin Hall', role: '일등항해사', roleEn: 'First mate', perk: '항해 속도 +7% · 폭풍 1일 전 예보', perkEn: '+7% sailing speed · storm warning' }
};
function freeOfficerId(route) { const rt = freeRouteNorm(route || freeRoute()); return FREE_ROUTE_OFFICER[rt] || FREE_ROUTE_OFFICER.conqueror; }
function freeOfficerInfo(route) {
  const id = freeOfficerId(route);
  let c = null;
  try { if (typeof M6_COMP_BY_ID !== 'undefined' && M6_COMP_BY_ID[id]) c = M6_COMP_BY_ID[id]; } catch (e) { }
  return c || Object.assign({ id: id }, FREE_OFFICER_FALLBACK[id] || FREE_OFFICER_FALLBACK.martin);
}
function freeOfficerCardLine(route) {
  const c = freeOfficerInfo(route);
  return T('시작 부관 ' + c.name + '(' + c.role + ') 무료 합류', 'Starts with ' + c.en + ' (' + c.roleEn + ') — free');
}
function freeOfficerIntroLine(route) {
  const c = freeOfficerInfo(route);
  return T('시작 부관 · ' + c.name + '(' + c.role + ') 무료 합류 — ' + c.perk, 'Starting officer · ' + c.en + ' (' + c.roleEn + ') joins free — ' + c.perkEn);
}
/* 루트 부관을 1회만 지급한다.
   · 이미 고용·탑승 중이면 중복 추가 금지
   · 지급 기록(F.crewGranted[route])이 있으면(해고·이탈 포함) 다시 넣지 않는다
   · 부관이 아닌 다른 동료가 이미 있는 옛 저장은 건드리지 않는다(crewList 가 비어 있을 때만 폴백 합류) */
function freeEnsureRouteCrew(route) {
  try {
    if (typeof M6_COMP_BY_ID === 'undefined') return false;
    const rt = freeRouteNorm(route || freeRoute());
    const id = freeOfficerId(rt);
    const c = M6_COMP_BY_ID[id]; if (!c) return false;
    if (!Array.isArray(S.crewList)) S.crewList = [];
    if (!S.crewAboard || typeof S.crewAboard !== 'object') S.crewAboard = {};
    const F = freeSt(); if (!F) return false;
    if (!F.crewGranted || typeof F.crewGranted !== 'object') F.crewGranted = {};
    if (S.crewList.indexOf(id) >= 0) { F.crewGranted[rt] = 1; return false; }
    if (F.crewGranted[rt]) return false;
    if (S.crewList.length > 0) return false;
    S.crewList.push(id);
    S.crewAboard[id] = true;
    F.crewGranted[rt] = 1;
    return true;
  } catch (e) { return false; }
}
function freeRouteIs(id) { try { return freeOn() && freeRoute() === id; } catch (e) { return false; } }
function freeEndingSeen(key) { try { const F = freeStRO(); return !!(F && F.endings && F.endings[key]); } catch (e) { return false; } }
function freeRouteGoalMet() {
  const id = freeRoute();
  /* 1.1.21 — 거상의 길: 목표 달성은 칙허장 매입(→ 전용 CG → freeEnding('tycoon')) 경로로만. 자동 엔딩 발동 없음 */
  if (id === 'merchant') return freeEndingSeen('tycoon');
  if (id === 'explorer') return (typeof wonderFoundCount === 'function') ? wonderFoundCount() >= 5 : false;
  return freeConqueredCount() >= 5;
}
/* 루트 목표를 달성하면 그 루트의 엔딩을 한 번 띄운다 (CG 카드가 떠 있지 않을 때만)
   1.1.7 — 엔딩 직전, 함께한 부관이 마무리 한마디를 전한다 (탑승 중일 때 · 1회) */
function freeRouteEndingCheck() {
  try {
    if (!freeOn() || FREE.cardOpen || RVT.open) return;
    if (typeof S === 'undefined' || !S || S.mode === 'title' || S.mode === 'battle') return;
    const cfg = freeRouteCfg();
    if (!cfg || !cfg.endKey || freeEndingSeen(cfg.endKey)) return;
    if (!freeRouteGoalMet()) return;
    if ((FREE.advPending && FREE.advPending.kind === 'finish') || (FREE.adv && FREE.adv.kind === 'finish')) return;
    const F = freeSt(); if (!F) return;
    if (!F.advisorSeen.finish && freeAdvisorAboard()) {
      freeAdvisorMoment('finish', { then: () => { try { freeEnding(cfg.endKey); } catch (e) { } } });
      return;
    }
    freeEnding(cfg.endKey);
  } catch (e) { }
}

/* =========================================================================
   0b. 1.1.7 — 부관(참모) 브리핑 & 핵심 순간 한마디 (자유 항해 전용)
   · 시작 인트로: #frvd 금장 액자 초상화 대화 모달로 루트 부관이 3마디 브리핑
   · 핵심 순간: 비차단 초상화 카드(#frvadv)로 1~2문장 조언 — 상황마다 1회(S.free.advisorSeen)
     (70% 결전 가능 · 세계 유적 소문 · 식량·물 부족 · 해역 제압 · 루트 목표 달성/엔딩 직전)
   · 탑승 중인 루트 부관(에디스 콜·샘 배럿·마틴 홀)이 없으면(해고·대기) 표시를 생략한다.
   ========================================================================= */
const FREE_OFFICER_PORTRAIT = { beatrice: 'beatrice_cole', tom: 'tom_barrett', martin: 'martin_hall' };
const FREE_ADVISOR_MS = 9000;
const FREE_ADVISOR_BRIEF = {
  /* 1.1.12 — 부관 3인 출항 브리핑 통윤문: 에디스=담백·정확한 존대 / 샘=호탕한 반말 / 마틴=차분한 탐험가 톤 */
  merchant: [
    { ko: '선장님, 회계사 에디스 콜입니다. 닻을 올리기 전에 장부부터 맞춰 두지요. 시작 자금은 17,000 G — 한 푼도 헛되이 쓰지 않으실 거라 믿습니다.',
      en: 'Captain — Edith Cole, your accountant. Books first, then we sail. 17,000 gold to start, and not a coin wasted.' },
    { ko: '이번 장사는 세 걸음입니다. 첫째, 다섯 해역에 상관을 하나씩 — 유럽·지중해·인도양·동아시아·아메리카, 해역마다 내 깃발(●)이 꽂힌 항구가 한 곳 이상이면 그 해역 상관이 열립니다.',
      en: 'Three steps to this venture. First, one branch office in each of the five seas — Europe, the Mediterranean, the Indian Ocean, East Asia and the Americas. A single port flying your flag opens that sea’s office.' },
    { ko: '둘째, 네 대양의 황금 교역축을 잇는 일이지요 — 동아시아·인도양·아메리카의 특산품을 유럽으로, 유럽의 공산품을 동아시아로 실어 팔면 됩니다. 마지막은 런던 왕실 은행에서 15만 G로 독점 칙허장을 사는 것. …네, 출항하실까요?',
      en: 'Second, link the four golden trade axes: carry East Asian, Indian Ocean and American goods to Europe, and European wares out to East Asia. Last, buy the Royal Monopoly Charter for 150,000 G at the Royal Bank in London. …Shall we sail?' }
  ],
  conqueror: [
    { ko: '하하! 선장, 오늘부터 포문은 내가 맡는다. 북해의 한스 베버 — 저 녀석 깃부터 꺾어 보자고!',
      en: 'Ha! Captain — the guns are mine from today. Hans Weber in the North Sea? Let us be the ones who break his colours first!' },
    { ko: '해역 항구의 과반수에 깃발을 꽂으면 그 녀석 기함에 정면 결전을 걸 수 있어. 아니면 100%까지 밀어붙여 조용히 내쫓아도 되고. 마음대로 골라.',
      en: 'Plant your flag in a majority of the sea’s ports and you can call their flagship out. Or push to a hundred and squeeze them off quiet. Your pick.' },
    { ko: '포격 화력은 12% 더 얹어 뒀다. 대포랑 호위선부터 단단히 챙기고, 다섯 해역의 대가리를 차례로 깨부수러 가자고!',
      en: 'Twelve percent more behind your broadside. Load up on guns and escorts — then stove in all five seas, one by one!' }
  ],
  explorer: [
    { ko: '선장님, 일등항해사 마틴 홀입니다. 항로는 제가 지키겠습니다. 이번 목표는 다섯 세계 유적 — 우선 유럽의 스톤헨지부터 가 볼까요.',
      en: 'Martin Hall, first mate, Captain. I will keep your course true. Our goal: five wonders. Start with Stonehenge, in Europe.' },
    { ko: '유적 소문은 인근 항구의 여관과 길드에서 흘러나옵니다. 소문을 들으면 세계 해도에 흐릿한 수색 구역이 뜨지요 — 그 해역까지 직접 배를 몰고 가서 해안을 살펴보시면 됩니다.',
      en: 'Rumours of a wonder slip out of the inns and guild halls of nearby ports. Hear one, and a faint search zone appears on the world chart — sail to those waters and search the coast yourself.' },
    { ko: '바다는 넓습니다. 식량과 물은 넉넉히 싣고, 폭풍만 조심해 출항하시죠. 속도는 걱정 마십시오 — 돛을 잘 부려 보겠습니다.',
      en: 'The sea is wide, Captain. Fill the holds with food and water to spare, and only mind the storms. As for speed — leave the sails to me.' }
  ]
};

/* 핵심 순간 한마디 — 3인 개별 말투(에디스=차분·꼼꼼 / 샘=호쾌·직설 / 마틴=신중·든든) */
const FREE_ADVISOR_LINES = {
  /* 1.1.12 — 핵심 순간 한마디 통윤문: 에디스=장부·씨앗 은유의 담백한 존대 / 샘=포문·쇠사슬 은유의 호탕한 반말 / 마틴=항로·날씨를 살피는 차분한 존대 */
  beatrice: {
    duel70: c => ({ ko: c.reg.ko + ' 과반 항구에 깃발을 꽂았습니다. 지금 결전을 걸어 단번에 정리하셔도 좋고, 100%까지 채워 조용히 물러나게 하셔도 됩니다. 다만 — 함대와 보급은 장부를 보듯 꼼꼼히 확인하고 나가시죠.',
      en: c.reg.en + ': your flag flies over a majority of the ports. You may call the duel and settle it at once, or fill every bar to a hundred and see them off quietly. But check your fleet and stores as carefully as a ledger before you sail.' }),
    defense: c => ({ ko: '선장님, ' + c.house.ko + '가 ' + c.port.ko + '에 손을 뻗고 있습니다. ' + FREE_DEFENSE.GRACE + '일 안에 그 항구를 방문하거나 교역·투자로 발자국을 남기시면 깃발은 그대로 지킬 수 있습니다. 지키는 데는 하루면 되지만, 되찾는 건 두 배로 번거롭지요.',
      en: 'Captain, ' + c.house.en + ' is reaching for ' + c.port.en + '. Visit the port within ' + FREE_DEFENSE.GRACE + ' days, or trade or invest there, and the flag stays yours. Holding it takes a day; winning it back takes twice the work.' }),
    wonder: c => ({ ko: '오늘 처음 세계 유적의 소문을 들었습니다. 해도에 흐릿한 수색 구역이 표시됐으니, 그 해역까지 직접 배를 몰고 가세요. 해안 가까이 닿으면 「🧭 상륙 조사」가 열립니다.',
      en: 'Our first rumour of a world wonder has come in. A faint search zone now marks the world chart — sail to those waters yourself. Close in on the coast and “Land here” opens.' }),
    supply: c => ({ ko: '식량과 물이 눈에 띄게 줄었습니다. ' + (c.port ? c.port.ko + '처럼 ' : '') + '가까운 보급항에 들러 채우세요. 빈 창고로 나선 원정은 장부에 손실부터 적히는 법입니다.',
      en: 'Food and water are running low. ' + (c.port ? 'Put in at a supply port such as ' + c.port.en + ' and top up. ' : 'Put in at the nearest supply port before we drop below three days. ') + 'A voyage that sails on empty stores books its losses first.' }),
    conquered: c => ({ ko: c.reg.ko + ' 제압을 축하드립니다. 관세 면제에 특산 10% 할인 — 큰 몫을 챙기셨네요. ' + (c.next ? '다음은 ' + c.next.reg.ko + '의 ' + c.next.nm.ko + '입니다. 항구 투자도 차분히 이어 가시죠.' : '이제 다섯 해역이 모두 장부에 올랐습니다. 참 보기 드문 큰 장부를 만드셨습니다, 선장님.'),
      en: c.reg.en + ' is ours at last. Customs waived and local goods ten percent cheaper — a fine line in the ledger. ' + (c.next ? 'Next: ' + c.next.nm.en + ' of ' + c.next.reg.en + '. Let us keep the port investments coming, calmly.' : 'All five seas are entered in the ledger now. What a remarkable book you have kept, Captain.') }),
    finish: c => ({ ko: '선장님, 장부를 끝까지 맞춰 봤습니다. 다섯 해역 상관에 네 대양 교역축, 그리고 황금 봉랍이 찍힌 칙허장까지 — 이만한 장부는 처음입니다. 이제 누구도 선장님을 「바다의 거상」이라 부르는 걸 망설이지 않겠지요.',
      en: 'Captain, the books balance to the last line — five branch offices, four golden trade axes, and now the charter under its golden seal. I have never kept a finer ledger. No one will hesitate to call you Merchant Prince of the Sea now.' }),
    /* 1.1.21 — 거상의 길 4대 대양 교역축 완성 축하 한마디(축마다 1회) */
    tradeaxis: c => ({ ko: (c.axn && c.axn.ko ? '「' + c.axn.ko + '」' : '새 교역축') + ' 황금 항로가 열렸습니다. 장부에 굵은 금줄이 하나 그어졌네요 — 다음 축도 같은 요령입니다. 출발 권역에서 사서 도착 권역에서 파시면 됩니다.',
      en: (c.axn && c.axn.en ? c.axn.en : 'A new trade axis') + ' golden route is open — a bold gold line in the ledger. The next axis works the same way: buy in the origin region, sell in the destination region.' }),
    /* 1.1.8 — 7대 권역 은행: 대출 만기 연체 경고(1회) */
    bankdue: c => ({ ko: '선장님, 대출 만기가 지났습니다. 장부에 붉은 줄이 그어졌어요. 당장 독촉하는 사람은 없지만, 연체 중에는 새 대출이 막힙니다 — 어느 항구 은행에서나 갚을 수 있으니 틈날 때 정리하시죠.',
      en: 'Captain, the loan is past its term — there is a red line in the ledger now. No one is hounding you yet, but new borrowing is barred while it is overdue. You can repay at any port bank, so clear it when you can.' }),
    /* 1.1.9 — 7대 권역 창고: 보관비 미납(출고 시 잔액 부족 → 이월) · 왕실 항차 보험금 환급 한마디 */
    whfee: c => ({ ko: '선장님, 창고 보관비가 ' + c.left + ' G 밀렸습니다. 금화가 모자라 지금 낸 만큼만 장부에 적어 두었어요 — 화물은 그대로 있으니 서두르지 마시고, 다음 출고 때 정산하시죠. 장부는 거짓말을 하지 않지요.',
      en: 'Captain, ' + c.left + ' G of storage fee is still unpaid. Gold was short, so I entered only what you paid — your cargo stays untouched. No need to hurry; we will settle the rest at your next collection. A ledger never lies.' }),
    insclaim: c => ({ ko: '선장님, 왕실 보험금 ' + num(c.amt) + ' G가 입금되었습니다. 손실의 70% — 장부에 정확히 적어 두었어요. 다음 항구에 닿으면 보험은 저절로 끝난답니다.',
      en: 'Captain, the royal insurance has paid ' + num(c.amt) + ' G — seventy percent of the loss, entered exactly in the ledger. It closes by itself at our next landfall.' })
  },
  tom: {
    duel70: c => ({ ko: c.reg.ko + ', 과반 장악이다! 이제 ' + c.rnm.ko + ' 그 녀석 기함에 정면으로 결전을 걸 수 있어. 포문은 이미 달궈 뒀지 — 대포랑 호위선만 챙기면 바로 한 판 붙어도 돼!',
      en: c.reg.en + ' — a majority of the ports are ours! You can call out ' + c.rnm.en + '’s flagship head-on now. The guns are hot — load up and bring your escorts, and we can have it out this minute!' }),
    defense: c => ({ ko: '야, 선장! ' + c.house.ko + ' 녀석들이 ' + c.port.ko + '에 손을 대려고 한다! ' + FREE_DEFENSE.GRACE + '일 안에 한 번 들르거나 교역·투자 한 번만 해 두면 그냥 넘어가지 않아. 빈손으로 두면 깃발을 뽑아 간다고!',
      en: 'Hey, Captain! ' + c.house.en + ' is reaching for ' + c.port.en + '! Drop in, trade or invest there within ' + FREE_DEFENSE.GRACE + ' days and they will leave it alone. Leave it empty and they will pull our flag down!' }),
    wonder: c => ({ ko: '세계 유적 소문이 처음 귀에 들어왔다고? 해도에 흐릿하게 표시된 수색 구역이 바로 그곳이야 — 직접 배 몰고 가서 해안을 뒤져 보자고! 가까이 가면 「🧭 상륙 조사」가 뜬다!',
      en: 'First word of a world wonder, eh? That faint search zone on the world chart is the spot — take the ship there and comb the coast! “Land here” pops up once you are close!' }),
    supply: c => ({ ko: '휴, 식량이랑 물이 얼마 안 남았어. ' + (c.port ? c.port.ko + '처럼 ' : '') + '가까운 항구에 잠깐 들러 가득 실어 놓고 가자고 — 빈 창고로 무슨 결전이야!',
      en: 'Hmph — food and water are nearly gone. ' + (c.port ? 'Duck into the nearest port, say ' + c.port.en + ', and fill her right up — ' : 'Duck into the nearest port and fill her right up — ') + 'no one wins a fight on an empty hold!' }),
    conquered: c => ({ ko: c.reg.ko + ' 제압! 깃발을 꺾어 놨어, 통쾌하지! ' + (c.next ? '다음은 ' + c.next.reg.ko + '의 ' + c.next.nm.ko + ' 차례야 — 대포부터 단단히 챙겨서 가자고!' : '하하하, 이제 다섯 해역 전부가 우리 깃발이야! 통쾌하다, 선장!'),
      en: c.reg.en + ' — taken! Their colours are down, and it feels grand! ' + (c.next ? 'Next: ' + c.next.nm.en + ' of ' + c.next.reg.en + ' — load the guns good and proper and let us go!' : 'Hahaha — all five seas fly our colours now! What a fight, Captain!') }),
    finish: c => ({ ko: '다섯 해역, 전부 우리 깃발이야! 하하하! 북해 안개부터 카리브 물결까지 — 이 바다의 주인은 이제 선장님 하나뿐이라고!',
      en: 'Five seas, every one flying our colours — hahaha! From the North Sea fog to the Caribbean swell, there is one master of these waters now, and it is you, Captain!' }),
    tradeaxis: c => ({ ko: (c.axn && c.axn.ko ? '「' + c.axn.ko + '」' : '새 교역축') + ' 황금 항로 개통이다! 배 한 척 실어 나른 보람이 있지 — 다음 항로도 같은 식으로 뚫어 보자고!',
      en: (c.axn && c.axn.en ? c.axn.en : 'A new trade axis') + ' — a golden route cut open! Worth the cargo, that one. Let us cut the next lane the same way!' }),
    bankdue: c => ({ ko: '어이, 선장! 은행 빚 만기가 지났다더군. 당장 누가 쫓아오진 않아도, 연체 상태론 새 빚을 한 푼도 못 내! 빚은 쇠사슬처럼 질기니, 항구에 들르면 어느 은행에서든 얼른 갚아 버리자고!',
      en: 'Hey, Captain! Word is the bank loan is past due. Nobody is chasing you yet — but you cannot borrow another coin while it is overdue! A debt is like a chain, tough and cold: next port we touch, let us pay it off at any bank!' }),
    whfee: c => ({ ko: '어이, 선장! 창고 보관비가 ' + c.left + ' G 아직 남았어. 금화가 딸려서 낸 만큼만 털어 넣었지 — 화물은 그대로 있으니 걱정 말라고! 다음에 출고할 때 나머지도 같이 정리하자고!',
      en: 'Hey, Captain! You still owe ' + c.left + ' G in storage fees. Gold was short, so we paid what we could — and your cargo is right where it was! Settle the rest next time you collect!' }),
    insclaim: c => ({ ko: '하! 보험금 ' + num(c.amt) + ' G가 들어왔어! 손실의 70%를 캐내다니, 이번 항차엔 보험 들어 두길 잘했지! 다음 항구에 닿으면 슬그머니 끝난다고!',
      en: 'Ha! ' + num(c.amt) + ' G of insurance came in — seventy percent of the loss clawed back! Good thing we took that policy this voyage! It quietly ends at the next port.' })
  },
  martin: {
    duel70: c => ({ ko: c.reg.ko + ' 과반의 항구에 깃발이 올랐습니다. 결전을 걸거나, 100%까지 채워 평화롭게 물러나게 할 수도 있지요. 서두르지 마시고 선체와 보급, 날씨부터 살피세요.',
      en: c.reg.en + ' — your flags cover a majority of the ports. You can call the duel, or push to a hundred and let them retire in peace. No need to hurry — look to hull, stores and weather first.' }),
    defense: c => ({ ko: '선장님, ' + c.house.ko + '의 움직임이 보입니다 — ' + c.port.ko + '입니다. ' + FREE_DEFENSE.GRACE + '일의 여유가 있으니 서두르지 마시고, 그 항구에 들러 방문·교역·투자 중 하나만 남기시면 됩니다. 지켜야 할 깃발이지요.',
      en: 'Captain, ' + c.house.en + ' is moving on ' + c.port.en + '. You have ' + FREE_DEFENSE.GRACE + ' days — no need to rush; call at the port and visit, trade or invest once. It is a flag worth keeping.' }),
    wonder: c => ({ ko: '세계 유적의 첫 소문이 들어왔습니다. 해도에 표시된 수색 구역은 어림짐작일 뿐이지요 — 그 해역까지 직접 항해해 해안을 살피시면 「🧭 상륙 조사」가 열립니다.',
      en: 'The first whisper of a world wonder has reached us. The search zone on the world chart is only a rough guess — sail there and search the coast; “Land here” will open.' }),
    supply: c => ({ ko: '식량과 물이 줄고 있습니다. ' + (c.port ? c.port.ko + '처럼 ' : '') + '가까운 보급항을 거치시죠. 잔여가 사흘을 밑돌기 전에 채워 두면 마음 놓고 항해할 수 있지요.',
      en: 'Food and water are thinning. ' + (c.port ? 'Put in at a nearby supply port, ' + c.port.en + ', before we drop below three days — then we can sail easy.' : 'Put in at the nearest supply port before we drop below three days. The sea is wide — even a fine ship goes nowhere on empty stores.') }),
    conquered: c => ({ ko: c.reg.ko + '의 깃이 내려갔습니다. 이제 그 바다는 안전한 항로가 되었죠. ' + (c.next ? '다음 해역은 ' + c.next.reg.ko + '의 ' + c.next.nm.ko + '입니다 — 보급과 날씨를 살펴 서두르지 말고 출항하시죠.' : '다섯 해역이 모두 안전한 항로가 되었습니다. 참 기나긴 항해였지요, 선장님.'),
      en: c.reg.en + ' — the flag has come down. Those lanes are safe for your colours now. ' + (c.next ? 'Next: ' + c.next.nm.en + ' of ' + c.next.reg.en + ' — check stores and weather, and sail when ready.' : 'All five seas are safe lanes now. What a long voyage it has been, Captain.') }),
    finish: c => ({ ko: '스톤헨지부터 정글의 피라미드까지, 다섯 유적이 모두 기록되었군요. 이 먼 항해를 곁에서 지켜 낸 보람이 있습니다. 이제 지도의 끝이 열렸습니다, 선장님.',
      en: 'From Stonehenge to the pyramid in the jungle — all five wonders are recorded. It was worth every mile to keep this course beside you. The edge of the map has opened at last, Captain.' }),
    tradeaxis: c => ({ ko: (c.axn && c.axn.ko ? '「' + c.axn.ko + '」' : '새 교역축') + ' 항로가 열렸습니다. 먼 바다를 잇는 길이 하나 더 이어졌지요. 다음 축도 서두르지 말고, 보급과 날씨를 살펴 출항하시죠.',
      en: (c.axn && c.axn.en ? c.axn.en : 'A new trade axis') + ' — the route lies open, and one more far sea is joined to the next. Take your time on the next axis: check stores and weather before you sail.' }),
    bankdue: c => ({ ko: '선장님, 은행 대출 만기가 지났습니다. 연체 중에는 새 대출이 막힙니다. 서두르지 마시고 가까운 항구 은행에 들러 장부부터 정리해 두시지요.',
      en: 'Captain, the bank loan has passed its term. New borrowing is blocked while it is overdue. No need to rush — put into the nearest port bank and set the ledger right first.' }),
    whfee: c => ({ ko: '선장님, 창고 보관비 ' + c.left + ' G가 남았습니다. 화물은 그대로 보관되어 있으니 마음 놓으시고, 금화가 모이는 대로 다음 출고에 정산하시지요.',
      en: 'Captain, ' + c.left + ' G of storage fee remains. Your cargo is safe in the warehouse — settle the balance when your gold allows, at the next collection.' }),
    insclaim: c => ({ ko: '선장님, 왕실 보험금 ' + num(c.amt) + ' G가 환급되었습니다. 손실의 70%이지요 — 다음 항구에 무사히 닿으면 보험은 자동으로 종료됩니다.',
      en: 'Captain, the royal insurance refunded ' + num(c.amt) + ' G — seventy percent of the loss. The policy closes of its own accord on our next safe landfall.' })
  }
};
function freeAdvisorAboard() {
  try {
    if (!freeOn()) return false;
    const id = freeOfficerId(freeRoute());
    return !!(S.crewAboard && S.crewAboard[id]);
  } catch (e) { return false; }
}
function freeAdvisorBlocked() {
  try {
    if (FREE.cardOpen || RVT.open || FREE.adv) return true;
    const m = document.getElementById('modal'); if (m && !m.classList.contains('hidden')) return true;
    const t = document.getElementById('title'); if (t && !t.classList.contains('hidden')) return true;
    const e = document.getElementById('m9end'); if (e && !e.classList.contains('hidden')) return true;
    const d = document.getElementById('dlg'); if (d && !d.classList.contains('hidden')) return true;
    return false;
  } catch (e) { return false; }
}
function freeAdvisorLine(officerId, kind, ctx) {
  ctx = ctx || {};
  const rv = (ctx.tid && FREE_RIVALS[ctx.tid]) ? FREE_RIVALS[ctx.tid] : null;
  const reg = rv ? rv.reg : { ko: '', en: '' };
  const rnm = rv ? rv.name : { ko: '', en: '' };
  const w = (ctx.wid && typeof WONDERS !== 'undefined' && WONDERS[ctx.wid]) ? WONDERS[ctx.wid] : null;
  const wn = w ? w.name : { ko: '', en: '' };
  let port = null;
  try {
    if (ctx.portName) port = ctx.portName;
    else if (ctx.portId && typeof TR_PORTS !== 'undefined' && TR_PORTS[ctx.portId]) port = { ko: TR_PORTS[ctx.portId].ko, en: TR_PORTS[ctx.portId].en };
  } catch (e) { }
  let next = null;
  try {
    if (kind === 'conquered') {
      for (const t of FREE_ORDER) {
        if (ctx.tid && t === ctx.tid) continue;
        if (!freeRivalOut(t)) { next = { reg: FREE_RIVALS[t].reg, nm: FREE_RIVALS[t].name }; break; }
      }
    }
  } catch (e) { }
  const ax = (ctx.axis && FREE_AXIS_BY_ID[ctx.axis]) ? FREE_AXIS_BY_ID[ctx.axis] : null;
  const axn = ax ? ax.name : { ko: '', en: '' };
  const L = FREE_ADVISOR_LINES[officerId] || FREE_ADVISOR_LINES.beatrice;
  let fn = L ? L[kind] : null;
  /* 1.1.21 — 4대 교역축 축하 한마디는 축마다 종류가 다르므로(axis_<id>) tradeaxis 문장을 쓴다 */
  if (typeof fn !== 'function' && L && String(kind).indexOf('axis_') === 0) fn = L.tradeaxis;
  if (typeof fn !== 'function') return null;
  return fn(Object.assign({}, ctx, { reg: reg, rnm: rnm, house: rv ? rv.house : { ko: '', en: '' }, wn: wn, port: port, next: next, ax: ax, axn: axn, route: ctx.route || freeRoute() }));   /* 1.1.9 — ctx 의 amt·left·bill 등도 문장 함수로 전달 · 1.1.18 house/portName */
}
function frvAdvEl() {
  let el = document.getElementById('frvadv');
  if (!el) {
    el = document.createElement('div'); el.id = 'frvadv'; el.className = 'hidden';
    el.innerHTML = '<div class="pf"><canvas id="frvadvCv" width="120" height="160"></canvas></div>' +
      '<div class="bd"><div class="hd"><b id="frvadvNm"></b><span id="frvadvRl"></span></div><div id="frvadvTx"></div></div>';
    (document.getElementById('stage') || document.body).appendChild(el);
    el.addEventListener('click', (ev) => { try { ev.stopPropagation(); } catch (e) { } freeAdvisorHide(true); });
  }
  return el;
}
function freeAdvisorShow(kind, ctx, then) {
  try {
    const id = freeOfficerId(freeRoute());
    const c = freeOfficerInfo();
    const line = freeAdvisorLine(id, kind, Object.assign({ route: freeRoute() }, ctx || {}));
    if (!line) { if (typeof then === 'function') { try { then(); } catch (e) { } } return false; }
    const el = frvAdvEl();
    const en = (typeof LANG !== 'undefined' && LANG === 'en');
    const nm = document.getElementById('frvadvNm'), rl = document.getElementById('frvadvRl'), tx = document.getElementById('frvadvTx');
    if (nm) nm.textContent = en ? c.en : c.name;
    if (rl) rl.textContent = en ? c.roleEn : c.role;
    if (tx) { const s = en ? line.en : line.ko; tx.innerHTML = (typeof brHtml === 'function') ? brHtml(s) : s; }
    const pt = FREE_OFFICER_PORTRAIT[id] || '';
    const cv = document.getElementById('frvadvCv');
    if (cv && pt) {
      ptImg(pt); ptPaint(cv, pt);
      const im = PT.imgs[pt];
      if (im && !im.complete) im.addEventListener('load', () => { try { if (FREE.adv && FREE.adv.pt === pt) ptPaint(cv, pt); } catch (e) { } }, { once: true });
    }
    if (FREE.adv && FREE.adv.timer) { try { clearTimeout(FREE.adv.timer); } catch (e) { } }
    FREE.adv = { kind: kind, pt: pt, then: (typeof then === 'function') ? then : null, timer: 0 };
    el.classList.remove('hidden');
    FREE.adv.timer = setTimeout(() => { try { freeAdvisorHide(true); } catch (e) { } }, FREE_ADVISOR_MS);
    try { requestAnimationFrame(() => { if (FREE.adv && FREE.adv.kind === kind) el.classList.add('show'); }); } catch (e) { el.classList.add('show'); }
    try { if (typeof sfx === 'function') sfx('click', .2); } catch (e) { }
    return true;
  } catch (e) { return false; }
}
function freeAdvisorHide(runThen) {
  try {
    const el = document.getElementById('frvadv'); if (el) { el.classList.remove('show'); el.classList.add('hidden'); }
    const cur = FREE.adv; FREE.adv = null;
    if (cur && cur.timer) { try { clearTimeout(cur.timer); } catch (e) { } }
    if (runThen && cur && typeof cur.then === 'function') { try { cur.then(); } catch (e) { } }
  } catch (e) { }
}
function freeAdvisorMoment(kind, ctx) {
  try {
    if (!freeOn()) return false;
    const c2 = ctx ? Object.assign({}, ctx) : {};
    const then = (typeof c2.then === 'function') ? c2.then : null; delete c2.then;
    const defer = !!c2.defer; delete c2.defer;   /* defer: 뒤따라 열릴 대화·CG가 끝난 뒤에 띄운다 */
    if (!freeAdvisorAboard()) return false;
    const F = freeSt(); if (!F) return false;
    if (!F.advisorSeen) F.advisorSeen = {};
    if (F.advisorSeen[kind]) return false;
    F.advisorSeen[kind] = 1;
    try { freeSave(); } catch (e) { }
    FREE.advPending = { kind: kind, ctx: c2, then: then };
    if (!defer) freeAdvisorTick();
    return true;
  } catch (e) { return false; }
}
function freeAdvisorTick() {
  try {
    if (!freeOn()) return;
    if (S.mode === 'title' || S.mode === 'battle') return;
    if (FREE.adv) return;
    if (FREE.advPending) {
      if (!freeAdvisorBlocked()) { const p = FREE.advPending; FREE.advPending = null; freeAdvisorShow(p.kind, p.ctx, p.then); }
      return;
    }
    /* 1.1.18 — 반복 알림 큐(방어 예고 등): 막힌 화면(시트·대화·전투)이 닫히면 차례로 띄운다 */
    if (Array.isArray(FREE.advQ) && FREE.advQ.length) {
      if (!freeAdvisorBlocked()) { const q = FREE.advQ.shift(); freeAdvisorShow(q.kind, q.ctx, q.then); }
      return;
    }
    if (freeAdvisorBlocked()) return;
    if (S.mode !== 'sea') return;
    if (!freeAdvisorAboard()) return;
    const F = freeSt(); if (!F) return;
    if (F.advisorSeen.supply) return;
    const fd = (typeof foodDays === 'function') ? foodDays() : 99;
    const wd = (typeof waterDays === 'function') ? waterDays() : 99;
    const empty = (typeof storesEmpty === 'function') ? storesEmpty() : false;
    if (!(empty || fd <= 3 || wd <= 3)) return;
    let portId = '';
    try { const np = (typeof nearestSupplyPort === 'function') ? nearestSupplyPort() : null; if (np && np.p) portId = np.p.id; } catch (e) { }
    freeAdvisorMoment('supply', { portId: portId, which: empty ? 'empty' : ((fd <= 3 && wd <= 3) ? 'both' : (fd <= 3 ? 'food' : 'water')) });
  } catch (e) { }
}
/* 1.1.18 — 반복되는 부관 알림(방어 예고)은 1회 플래그(advisorSeen) 없이 큐에 넣어 매번 띄운다 */
function freeAdvisorNotice(kind, ctx) {
  try {
    if (!freeOn() || !freeAdvisorAboard()) return false;
    const c2 = Object.assign({}, ctx || {});
    const then = (typeof c2.then === 'function') ? c2.then : null; delete c2.then;
    if (!Array.isArray(FREE.advQ)) FREE.advQ = [];
    FREE.advQ.push({ kind: kind, ctx: c2, then: then });
    try { freeAdvisorTick(); } catch (e) { }
    return true;
  } catch (e) { return false; }
}
/* 1.1.10 — 부관 초상화 프리로드: 루트 선택 화면이 열릴 때/브리핑 전에 미리 받아 decode → 카드가 열리는 순간 0ms 표시(빈 칸 깜빡임 0) */
function frvPreloadPortrait(pt) {
  try {
    if (!pt) return;
    const im = ptImg(pt); if (!im) return;
    try { if (im.decode) { const pr = im.decode(); if (pr && pr.catch) pr.catch(() => { }); } } catch (e) { }
  } catch (e) { }
}
function frvPreloadOfficers() {
  try { for (const k in FREE_OFFICER_PORTRAIT) frvPreloadPortrait(FREE_OFFICER_PORTRAIT[k]); } catch (e) { }
}
function freeAdvisorIntro(route) {
  try {
    if (!freeOn()) return;
    const rt = freeRouteNorm(route || freeRoute());
    const cfg = FREE_ROUTES[rt]; if (!cfg) return;
    const c = freeOfficerInfo(rt);
    const steps = (FREE_ADVISOR_BRIEF[rt] || []).map(x => ({ w: 'a', ko: x.ko, en: x.en }));
    if (!steps.length) return;
    const en = (typeof LANG !== 'undefined' && LANG === 'en');
    const pt = FREE_OFFICER_PORTRAIT[c.id] || '';
    frvPreloadOfficers();
    /* 1.1.10 — 사용자 지시: 상단 「출항 브리핑 ⚔ 패왕의 길」 알약 배지 · 하단 「출항 준비 / 해역 패권 지도 보기」 2버튼 전부 제거.
       카드만 깔끔하게 — 대화 끝까지 탭하면 마지막 줄 「닫기 ▾」 → 한 번 더 탭하면 스르륵 닫히고 바로 항구 보행(지도·발견록은 항해 일지에 있음) */
    frvSceneOpen({
      stage: 'brief_' + rt,
      who: { a: { name: en ? c.en : c.name, role: en ? c.roleEn : c.role, pt: pt } },
      steps: steps,
      opts: [],
      foot: { none: true }
    });
    /* 열린 직후 한 프레임 더 그려 초상화 캔버스가 빈 칸 없이 바로 차게 */
    try { requestAnimationFrame(() => { try { if (RVT.open && RVT.stage === 'brief_' + rt) frvPaintFor(pt); } catch (e) { } }); } catch (e) { }
  } catch (e) { }
}

/* 모듈 임시 상태(저장 안 함) */
const FREE = { battleFrom: null, cardOpen: null, afterCard: null, badgeLast: 0, _hooks: false, _justSavedAt: 0, adv: null, advPending: null, advQ: [], _portSeen: '' };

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
    '.frm-sec{margin:calc(var(--u)*12) 0 calc(var(--u)*5);font-size:calc(var(--u)*21);font-weight:800;color:#e9cd93;text-align:left;line-height:1.35}',
    '.frm-row{display:flex;flex-wrap:wrap;gap:calc(var(--u)*8);margin:calc(var(--u)*3) 0 calc(var(--u)*8)}',
    '.frm-chip{flex:1 1 calc(var(--u)*118);height:calc(var(--u)*52);border-radius:calc(var(--u)*8);font-family:inherit;font-weight:700;font-size:calc(var(--u)*20);cursor:pointer;white-space:nowrap}',
    '.frm-chip{border:calc(var(--u)*1.3) solid rgba(201,163,83,.5);background:rgba(255,240,200,.05);color:#d8c8a2}',
    '.frm-chip.on{background:linear-gradient(180deg,#e8c977,#b58c3c);color:#241606;border-color:#f0d79a}',
    '.frm-note{font-size:calc(var(--u)*19);color:#d6c8a4;line-height:1.5;text-align:left;margin-top:calc(var(--u)*8)}',
    '.frm-note.warn{color:#ffb07a}',
    /* 해역 패권 지도 시트 — 1.1.4 모바일 가독성 (393px 기준 본문 19~21u · 제목 25~26u · 뱃지 19u) */
    '.frv-sum{padding:calc(var(--u)*12) calc(var(--u)*14);border-radius:calc(var(--u)*10);border:calc(var(--u)*1.3) solid rgba(201,163,83,.45);background:rgba(14,20,34,.72);text-align:left;margin-bottom:calc(var(--u)*10)}',
    '.frv-sum b{font-size:calc(var(--u)*26);color:#ffe6ab;font-weight:800;line-height:1.3}',
    '.frv-sum .sub{display:block;font-size:calc(var(--u)*20);color:#e0d3b3;line-height:1.55;margin-top:calc(var(--u)*5)}',
    '.frv-sum .sub.tit{color:#ffe6ab}',
    '.frv-card{margin:calc(var(--u)*12) 0;padding:calc(var(--u)*13) calc(var(--u)*13);border-radius:calc(var(--u)*11);border:calc(var(--u)*1.4) solid rgba(201,163,83,.4);background:rgba(16,24,40,.74);text-align:left}',
    '.frv-card.out{border-color:rgba(120,220,150,.55);background:linear-gradient(180deg,rgba(16,36,28,.8),rgba(12,24,22,.8))}',
    '.frv-card.lock{opacity:.9}',
    '.frv-hd{display:flex;align-items:center;gap:calc(var(--u)*8);flex-wrap:wrap}',
    '.frv-no{flex:0 0 auto;width:calc(var(--u)*36);height:calc(var(--u)*36);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:calc(var(--u)*21);font-weight:800;color:#241606;background:linear-gradient(180deg,#e8c977,#b58c3c)}',
    '.frv-reg{font-size:calc(var(--u)*26);font-weight:800;color:#ffe6ab;line-height:1.2}',
    '.frv-tier{display:inline-block;font-size:calc(var(--u)*19);font-weight:800;padding:calc(var(--u)*2.5) calc(var(--u)*9);border-radius:calc(var(--u)*999);border:calc(var(--u)*1.2) solid rgba(201,163,83,.65);color:#f8e4b0;background:rgba(30,24,12,.55);white-space:nowrap;line-height:1.35;vertical-align:middle}',
    '.frv-badge{margin-left:auto;flex:0 0 auto;font-size:calc(var(--u)*19);font-weight:800;padding:calc(var(--u)*3) calc(var(--u)*9);border-radius:calc(var(--u)*999);border:calc(var(--u)*1.3) solid currentColor;white-space:nowrap;line-height:1.35}',
    '.frv-badge.win{color:#a8f0b8;background:rgba(70,160,96,.26)}',
    '.frv-badge.open{color:#ffd98a;background:rgba(170,120,40,.28)}',
    '.frv-badge.off{color:#f3e6c4;background:rgba(90,78,54,.42)}',
    '.frv-top{display:flex;align-items:flex-start;gap:calc(var(--u)*11);margin-top:calc(var(--u)*9)}',
    '.frv-ptbox{flex:0 0 auto;width:calc(var(--u)*72);height:calc(var(--u)*96);border:calc(var(--u)*1.6) solid #c9a353;border-radius:calc(var(--u)*5);background:#0c0e14;overflow:hidden;box-shadow:inset 0 0 0 calc(var(--u)*1.5) #3a2a12,0 calc(var(--u)*2) calc(var(--u)*6) rgba(0,0,0,.55)}',
    '.frv-pt{display:block;width:100%;height:100%;image-rendering:pixelated;-ms-interpolation-mode:nearest-neighbor}',
    '.frv-info{flex:1 1 auto;min-width:0}',
    '.frv-who{margin-top:0;font-size:calc(var(--u)*20.5);color:#f0e5c8;line-height:1.5}',
    '.frv-who b{color:#ffe6ab;font-weight:800}',
    '.frv-who .dim{color:#d2c4a0}',
    '.frv-epi{white-space:nowrap}',
    '.frv-nm{font-size:calc(var(--u)*25);color:#ffe6ab;font-weight:800;line-height:1.3}',
    '.frv-hub{margin-top:calc(var(--u)*5);font-size:calc(var(--u)*20);color:#ffdf9c;line-height:1.42}',
    '.frv-hub b{color:#ffe6ab}',
    '.frv-hub2{margin-top:calc(var(--u)*3);font-size:calc(var(--u)*19);color:#d6c8a4;line-height:1.45}',
    '.frv-hub2 b{color:#f3e2b8}',
    '.frv-bar{position:relative;height:calc(var(--u)*18);margin:calc(var(--u)*11) 0 calc(var(--u)*7);border-radius:calc(var(--u)*999);border:calc(var(--u)*1.3) solid rgba(201,163,83,.6);background:rgba(4,8,14,.7);overflow:hidden}',
    '.frv-fill{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#8a6c34,#e8c977);border-radius:calc(var(--u)*999)}',
    '.frv-card.out .frv-fill{background:linear-gradient(90deg,#3f8f5c,#8ee39a)}',
    '.frv-mark{position:absolute;top:0;bottom:0;left:70%;width:calc(var(--u)*2.6);background:#fff2cc;opacity:.95}',
    '.frv-pct{display:flex;justify-content:space-between;align-items:baseline;gap:calc(var(--u)*8);flex-wrap:wrap;font-size:calc(var(--u)*19.5);color:#e6d9b8;line-height:1.35}',
    '.frv-pct b{color:#ffe6ab;font-size:calc(var(--u)*21)}',
    '.frv-parts{margin-top:calc(var(--u)*5);font-size:calc(var(--u)*19);color:#d2c4a0;line-height:1.45}',
    '.frv-line{margin-top:calc(var(--u)*8);font-size:calc(var(--u)*20.5);color:#ebdeb8;line-height:1.5}',
    '.frv-rew{margin-top:calc(var(--u)*8);font-size:calc(var(--u)*20.5);color:#f0e2b6;line-height:1.55}',
    '.frv-rew b{color:#ffe6ab}',
    '.frv-benlbl{margin-top:calc(var(--u)*9);font-size:calc(var(--u)*20.5);color:#f0e2b6;line-height:1.4}',
    '.frv-ben{display:flex;flex-wrap:wrap;gap:calc(var(--u)*6);margin-top:calc(var(--u)*5)}',
    '.frv-ben span{display:inline-flex;align-items:center;gap:calc(var(--u)*3);font-size:calc(var(--u)*19);font-weight:800;color:#ffe6ab;border:calc(var(--u)*1.3) solid rgba(201,163,83,.65);border-radius:calc(var(--u)*999);padding:calc(var(--u)*3.5) calc(var(--u)*8.5);background:rgba(26,36,52,.8);white-space:nowrap;line-height:1.25}',
    '.frv-ben span.cg{border-color:rgba(120,220,150,.6);color:#a8f0b8;background:rgba(40,110,70,.24)}',
    '.frv-go{display:block;width:100%;margin-top:calc(var(--u)*8);height:calc(var(--u)*50);border-radius:calc(var(--u)*9);font-family:inherit;font-weight:800;font-size:calc(var(--u)*20);cursor:pointer}',
    '.frv-go.on{background:linear-gradient(180deg,#f0c65e,#b07a26);color:#231404;border:calc(var(--u)*1.4) solid #ffe6ab}',
    '.frv-go.dis{background:rgba(60,52,36,.5);color:#d8c7a0;border:calc(var(--u)*1.2) dashed rgba(201,163,83,.45);cursor:default}',
    '.frv-go.out{background:rgba(40,110,70,.42);color:#b8f4c8;border:calc(var(--u)*1.3) solid rgba(120,220,150,.6);cursor:default}',
    '.frv-note{margin:calc(var(--u)*6) 0 calc(var(--u)*10);padding:calc(var(--u)*10) calc(var(--u)*12);border-radius:calc(var(--u)*8);border:calc(var(--u)*1.1) dashed rgba(201,163,83,.38);font-size:calc(var(--u)*19);color:#d2c4a0;line-height:1.55;text-align:left}',
    '.frv-tyco{margin-top:calc(var(--u)*12);padding:calc(var(--u)*12) calc(var(--u)*13);border-radius:calc(var(--u)*10);border:calc(var(--u)*1.3) solid rgba(201,163,83,.45);background:rgba(20,22,34,.72);text-align:left}',
    '.frv-tyco .tt{font-size:calc(var(--u)*23);font-weight:800;color:#ffe6ab;line-height:1.35}',
    '.frv-tyco .row{font-size:calc(var(--u)*19.5);color:#ebdeb8;margin-top:calc(var(--u)*6);line-height:1.5}',
    '.frv-tyco .row b{color:#ffe6ab}',
    '.frv-cgmarks{display:flex;flex-wrap:wrap;gap:calc(var(--u)*5);margin-top:calc(var(--u)*6)}',
    '.frv-cg{display:inline-block;font-size:calc(var(--u)*18);font-weight:800;padding:calc(var(--u)*2) calc(var(--u)*8);border-radius:calc(var(--u)*999);border:calc(var(--u)*1.1) solid rgba(201,163,83,.5);color:#f0e2b6;white-space:nowrap}',
    '.frv-cg.on{color:#a8f0b8;border-color:rgba(120,220,150,.6);background:rgba(40,110,70,.22)}',
    /* 1.1.21 — 거상의 길: 5해역 상관 칩 · 4대 교역축 카드 · 보조 버튼 */
    '.frt-branches{display:flex;flex-wrap:wrap;gap:calc(var(--u)*5);margin-top:calc(var(--u)*6)}',
    '.frt-bchip{display:inline-flex;align-items:center;gap:calc(var(--u)*4);font-size:calc(var(--u)*18.5);font-weight:800;padding:calc(var(--u)*3.5) calc(var(--u)*9);border-radius:calc(var(--u)*999);border:calc(var(--u)*1.2) solid rgba(110,124,152,.55);color:#cfc6ae;background:rgba(16,22,38,.7);white-space:nowrap}',
    '.frt-bchip.on{color:#ffe6ab;border-color:rgba(201,163,83,.88);background:linear-gradient(180deg,rgba(82,58,22,.94),rgba(36,25,10,.96))}',
    '.frt-ds{margin-top:calc(var(--u)*6);font-size:calc(var(--u)*18);color:#cdbf9e;line-height:1.5;text-align:left}',
    '.frt-axes{display:flex;flex-direction:column;gap:calc(var(--u)*6);margin-top:calc(var(--u)*7)}',
    '.frt-axis{padding:calc(var(--u)*7) calc(var(--u)*10);border-radius:calc(var(--u)*8);border:calc(var(--u)*1.2) solid rgba(110,124,152,.5);background:rgba(12,18,32,.62)}',
    '.frt-axis.on{border-color:rgba(201,163,83,.9);background:linear-gradient(180deg,rgba(66,47,18,.88),rgba(28,20,10,.92))}',
    '.frt-axis .hd{font-size:calc(var(--u)*20.5);font-weight:800;color:#f0e2b6;line-height:1.3;text-align:left}',
    '.frt-axis.on .hd{color:#ffe6ab}',
    '.frt-axis .hd .no{display:inline-block;min-width:calc(var(--u)*24);color:#e2c07a}',
    '.frt-axis .hd .st{color:#a8f0b8;font-size:calc(var(--u)*17.5);font-weight:800;white-space:nowrap}',
    '.frt-axis .ds{margin-top:calc(var(--u)*2);font-size:calc(var(--u)*18);color:#cdbf9e;line-height:1.48;text-align:left}',
    '.frv-go.ghost{background:rgba(44,31,16,.78);color:#ffe6ab;border:calc(var(--u)*1.4) solid rgba(201,162,75,.6)}',
    /* 1.1.18 — 항구 깃발 칩 [● 부산포] [○ 나가사키] [⚠ D-12 리스본] — 누르면 자동항해 */
    '.frv-chips{display:flex;flex-wrap:wrap;gap:calc(var(--u)*5);margin-top:calc(var(--u)*7)}',
    '.frpchip{display:inline-flex;align-items:center;gap:calc(var(--u)*4);font-family:inherit;font-weight:800;font-size:calc(var(--u)*19);line-height:1.25;padding:calc(var(--u)*4.5) calc(var(--u)*9);border-radius:calc(var(--u)*999);border:calc(var(--u)*1.3) solid rgba(110,124,152,.55);background:rgba(16,22,38,.72);color:#cfc6ae;white-space:nowrap;cursor:pointer}',
    '.frpchip:active{filter:brightness(1.2)}',
    '.frpchip.own{color:#ffe6ab;border-color:rgba(201,163,83,.8);background:linear-gradient(180deg,rgba(78,56,22,.94),rgba(34,24,10,.95))}',
    '.frpchip.warn{color:#ffd9c6;border-color:#ff6b52;background:linear-gradient(180deg,rgba(126,28,18,.95),rgba(60,12,8,.96))}',
    '.frpchip .ic{font-style:normal;font-size:calc(var(--u)*16.5);line-height:1}',
    /* 1.1.18 — 항구 입항 배지(#frpbadge): 목표 배지(#m9goal) 바로 아래에 붙는다(겹침 0) */
    '#frpbadge{position:absolute;left:calc(var(--u)*14);top:calc(var(--u)*252);z-index:27;display:inline-flex;align-items:center;gap:calc(var(--u)*6);padding:calc(var(--u)*4) calc(var(--u)*11);border-radius:calc(var(--u)*999);font-family:"Hahmlet",serif;font-weight:800;font-size:calc(var(--u)*18);line-height:1.3;white-space:nowrap;border:calc(var(--u)*1.3) solid rgba(201,163,83,.75);background:rgba(24,18,8,.9);color:#ffe6ab;box-shadow:0 calc(var(--u)*2) calc(var(--u)*8) rgba(0,0,0,.45);pointer-events:none}',
    '#frpbadge.hidden{display:none}',
    '#frpbadge.rival{color:#d6ccb4;border-color:rgba(112,126,156,.6);background:rgba(14,20,34,.86)}',
    '#frpbadge.warn{color:#ffd9c6;border-color:#ff6b52;background:linear-gradient(180deg,rgba(126,28,18,.96),rgba(58,10,8,.97));animation:frpbPulse 1s ease-in-out infinite alternate}',
    '#frpbadge .bi{font-style:normal;line-height:1}',
    '@keyframes frpbPulse{from{box-shadow:0 0 calc(var(--u)*2) rgba(255,107,82,.35)}to{box-shadow:0 0 calc(var(--u)*10) rgba(255,107,82,.85)}}',
    /* 제압 축하 카드 안의 혜택 칩 */
    '.frc-ben{display:flex;flex-wrap:wrap;justify-content:center;gap:calc(var(--u)*6);margin:calc(var(--u)*8) 0 calc(var(--u)*4)}',
    '.frc-ben span{font-size:calc(var(--u)*18);font-weight:700;color:#ffe6ab;border:calc(var(--u)*1.2) solid rgba(201,163,83,.6);border-radius:calc(var(--u)*999);padding:calc(var(--u)*3) calc(var(--u)*10);background:rgba(20,30,44,.6)}',
    /* 1.1.3 — 라이벌 카드: 16비트 초상화 + 새 이름 + 📍 본거지 + 💬 대화 / ⚔ 결전 도전 (1.1.4 확대) */
    '.frv-acts{display:flex;align-items:stretch;gap:calc(var(--u)*7);margin-top:calc(var(--u)*11)}',
    '.frv-acts .frv-go{margin-top:0;flex:1 1 auto;width:auto;min-width:0;font-size:calc(var(--u)*19.5);height:auto;min-height:calc(var(--u)*54);padding:calc(var(--u)*6) calc(var(--u)*8);line-height:1.3;display:flex;align-items:center;justify-content:center;text-align:center}',
    '.frv-talk{flex:0 0 auto;font-family:inherit;font-weight:800;font-size:calc(var(--u)*19.5);cursor:pointer;padding:0 calc(var(--u)*11);min-height:calc(var(--u)*54);border-radius:calc(var(--u)*9);border:calc(var(--u)*1.4) solid rgba(120,200,180,.72);background:linear-gradient(180deg,rgba(22,56,56,.9),rgba(14,34,40,.9));color:#b4f4e2;white-space:nowrap}',
    '.frv-talk:active{transform:scale(.97)}',
    /* 1.1.3 — 라이벌 전용 대화 모달 (금장 초상화 액자 + 어두운 배경 + 탭해서 계속 ▼) */
    /* 1.1.8 — 라이벌 대사·부관 브리핑(#frvd): 화면을 덮지 않는 하단 카드(#frvadv 계열)로 통일.
       항구맵은 그대로 또렷하게(어둠·블러 없음) · 왼쪽 초상화 + 오른쪽 이름·직함·대사 · 카드 바로 아래 고정 버튼 */
    /* 1.1.11 — 사용자 지시: 대화창 열려 있을 때 항구맵 빈 곳(화면 어디든)을 탭해도 다음 줄 → 마지막 줄이면 닫힘 */
    '#frvd{position:absolute;inset:0;z-index:85;display:flex;flex-direction:column;justify-content:flex-end;align-items:stretch;gap:calc(var(--u)*8);padding:0 calc(var(--u)*10) calc(var(--u)*428);color:#eadfbf;pointer-events:auto}',
    '#frvd.hidden{display:none}',
    /* 1.1.10 — 부관 브리핑: 위 알약 배지·하단 버튼 없이 카드만 · 닫힐 때 스르륵(0.18초) */
    '#frvd{transition:opacity .18s ease,transform .18s ease}',
    '#frvd.closing{opacity:0;transform:translateY(calc(var(--u)*14))}',
    '#frvd.closing,#frvd.closing .bx,#frvd.closing #frvdFoot{pointer-events:none}',
    '#frvd.nohd .hd{display:none}',
    '#frvd .sh{display:none}',
    '#frvd .hd{position:relative;z-index:2;align-self:center;max-width:100%;display:flex;flex-wrap:wrap;align-items:baseline;justify-content:center;gap:calc(var(--u)*4) calc(var(--u)*10);padding:calc(var(--u)*3) calc(var(--u)*11);border-radius:calc(var(--u)*8);border:calc(var(--u)*1) solid rgba(201,162,75,.55);background:rgba(16,11,6,.84);box-shadow:0 calc(var(--u)*2) calc(var(--u)*8) rgba(0,0,0,.5);text-align:center}',
    '#frvd .hd .rg{font-size:calc(var(--u)*19);font-weight:700;color:#e2c07a;letter-spacing:calc(var(--u)*.6)}',
    '#frvd .hd .hs{font-family:\"Hahmlet\",serif;font-size:calc(var(--u)*23);font-weight:800;color:#ffe6ab;letter-spacing:calc(var(--u)*.3);text-shadow:0 calc(var(--u)*1) calc(var(--u)*3) rgba(0,0,0,.9);text-align:center}',
    '#frvd .bx{position:relative;z-index:3;margin:0;padding:calc(var(--u)*12) calc(var(--u)*14) calc(var(--u)*12);border:calc(var(--u)*1.7) solid #c9a24b;border-radius:calc(var(--u)*10);background-image:linear-gradient(180deg,rgba(46,33,18,.97) 0%,rgba(28,20,11,.985) 55%,rgba(18,13,7,.99) 100%);box-shadow:0 calc(var(--u)*8) calc(var(--u)*24) rgba(0,0,0,.62),inset 0 0 calc(var(--u)*28) rgba(201,162,75,.10);pointer-events:auto;cursor:pointer;overflow:hidden}',
    '#frvd .row{display:flex;align-items:stretch;gap:calc(var(--u)*12);min-width:0}',
    '#frvd .ptfr{flex:0 0 auto;align-self:center}',
    '#frvd .ptfr.hido{display:none}',
    '#frvd .bd{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;justify-content:center}',
    '#frvd .cap{display:none}',
    '#frvd .nm{display:flex;align-items:baseline;gap:calc(var(--u)*8);margin-bottom:calc(var(--u)*4);padding-bottom:calc(var(--u)*4);border-bottom:calc(var(--u)*1) solid rgba(201,162,75,.32);min-width:0}',
    '#frvd .nm span{font-family:\"Hahmlet\",serif;font-weight:700;font-size:calc(var(--u)*27);color:#ffdf9d;letter-spacing:calc(var(--u)*.2);white-space:nowrap;flex:0 0 auto}',
    '#frvd .nm i{font-style:normal;font-size:calc(var(--u)*21);color:#d8c8a2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;margin-left:auto;text-align:right}',
    '#frvd .bx.narr .nm{display:none}',
    '#frvdTx{font-family:\"Hahmlet\",serif;font-weight:500;font-size:calc(var(--u)*25);line-height:1.46;color:#f6ecd4;letter-spacing:calc(var(--u)*.1);text-shadow:0 calc(var(--u)*1) calc(var(--u)*2) rgba(0,0,0,.45)}',
    '#frvd .bx.narr #frvdTx{color:#eadfbf;font-style:italic}',
    '#frvdTx .brq{font-style:normal}',
    '#frvdTx .brq.ro{margin-right:-0.34em}',
    '#frvdTx .brq.lo{margin-left:-0.05em}',
    '#frvdNote{margin-top:calc(var(--u)*6);padding:calc(var(--u)*5) calc(var(--u)*9);border-radius:calc(var(--u)*6);border:calc(var(--u)*1) dashed rgba(201,162,75,.45);font-size:calc(var(--u)*21);color:#eadfbf;line-height:1.4;text-align:center}',
    '#frvdNote:empty{display:none}',
    '#frvdNx{display:block;text-align:right;margin-top:calc(var(--u)*3);padding-right:calc(var(--u)*4);font-size:calc(var(--u)*21.5);line-height:1.45;color:#e2c07a;animation:m9bob 1.1s ease-in-out infinite}',
    '#frvdNx.off{display:none}',
    '#frvdNx.typing{opacity:.2;animation:none}',   /* 1.1.29 (#28) 타이핑 중 ▼는 흐리게, 완료 뒤 밝게 */
    '#frvdOpts{display:flex;flex-direction:column;gap:calc(var(--u)*7);margin-top:calc(var(--u)*9)}',
    '#frvdOpts:empty{display:none}',
    '#frvdOpts .opt{display:flex;align-items:center;gap:calc(var(--u)*8);width:100%;text-align:left;cursor:pointer;padding:calc(var(--u)*8) calc(var(--u)*11);border-radius:calc(var(--u)*7);border:calc(var(--u)*1.2) solid rgba(201,162,75,.55);background:rgba(255,240,200,.05);color:#f6ebce;font-family:\"Hahmlet\",serif;font-size:calc(var(--u)*23);font-weight:500;min-height:calc(var(--u)*56)}',
    '#frvdOpts .opt span{color:#e2c07a}',
    '#frvdOpts .opt b{font-weight:500}',
    '#frvdOpts .opt.pri{border-color:#ffd98a;background:linear-gradient(180deg,#e8c977,#b58c3c);color:#241606}',
    '#frvdOpts .opt.pri span{color:#3a2608}',
    '#frvdOpts .opt.pri b{font-weight:800}',
    /* 카드 바로 아래(조타륜 위) 고정 버튼 — 다크우드/황동 · 브리핑은 2버튼(출항 준비 / 해역 패권 지도 보기) */
    '#frvdFoot{position:relative;z-index:4;flex:0 0 auto;display:none;gap:calc(var(--u)*8);pointer-events:auto}',
    '#frvdClose{flex:1 1 auto;min-width:0;min-height:calc(var(--u)*54);padding:0 calc(var(--u)*16);border-radius:calc(var(--u)*9);font-family:\"Hahmlet\",serif;font-weight:700;font-size:calc(var(--u)*22);cursor:pointer;border:calc(var(--u)*1.5) solid #c9a24b;background:linear-gradient(180deg,#3c2c17,#22180c);color:#ffe6ab;box-shadow:0 calc(var(--u)*4) calc(var(--u)*12) rgba(0,0,0,.55)}',
    '#frvdClose:active{filter:brightness(1.22)}',
    '#frvdClose.pri{border-color:#ffd98a;background:linear-gradient(180deg,#e8c977,#b58c3c);color:#241606}',
    '#frvdFoot.two #frvdClose{flex:1 1 0;min-width:0;padding:0 calc(var(--u)*8);font-size:calc(var(--u)*20.5);white-space:nowrap}',
    '#frvdFoot #frvdSub{display:none}',
    '#frvdFoot.two #frvdSub{display:block;flex:1 1 0;min-width:0;min-height:calc(var(--u)*54);padding:0 calc(var(--u)*8);border-radius:calc(var(--u)*9);font-family:"Hahmlet",serif;font-weight:700;font-size:calc(var(--u)*20.5);cursor:pointer;white-space:nowrap;border:calc(var(--u)*1.5) solid rgba(120,200,180,.72);background:linear-gradient(180deg,rgba(22,56,56,.9),rgba(14,34,40,.9));color:#b4f4e2;box-shadow:0 calc(var(--u)*4) calc(var(--u)*12) rgba(0,0,0,.55)}',
    '#frvdFoot.two #frvdSub:active{filter:brightness(1.22)}',
    /* 1.1.7 — 핵심 순간 부관 한마디 카드(#frvadv): 비차단 · 초상화 + 1~2문장 · 탭하면 닫힘 · 다크 우드/황동/크림 19~22u */
    '#frvadv{position:absolute;left:calc(var(--u)*12);right:calc(var(--u)*12);bottom:calc(var(--u)*430);z-index:48;display:flex;align-items:stretch;gap:calc(var(--u)*10);padding:calc(var(--u)*10) calc(var(--u)*12);border:calc(var(--u)*1.7) solid #c9a24b;border-radius:calc(var(--u)*10);background-image:linear-gradient(180deg,rgba(46,33,18,.97) 0%,rgba(28,20,11,.985) 55%,rgba(18,13,7,.99) 100%);box-shadow:0 calc(var(--u)*8) calc(var(--u)*24) rgba(0,0,0,.62),inset 0 0 calc(var(--u)*28) rgba(201,162,75,.10);color:#f6ecd4;cursor:pointer;opacity:0;transform:translateY(calc(var(--u)*8));transition:opacity .18s,transform .18s;pointer-events:none;text-align:left;overflow:hidden}',
    '#frvadv.show{opacity:1;transform:none;pointer-events:auto}',
    '#frvadv.hidden{display:none}',
    '#frvadv .pf{flex:0 0 auto;width:calc(var(--u)*80);height:calc(var(--u)*107);border:calc(var(--u)*1.6) solid #c9a24b;border-radius:calc(var(--u)*4);background:#0c0e14;overflow:hidden;box-shadow:inset 0 0 0 calc(var(--u)*1.4) #3a2a12,0 calc(var(--u)*2) calc(var(--u)*6) rgba(0,0,0,.55)}',
    '#frvadv .pf canvas{display:block;width:100%;height:100%;image-rendering:pixelated;-ms-interpolation-mode:nearest-neighbor}',
    '#frvadv .bd{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;justify-content:center}',
    '#frvadv .hd{display:flex;align-items:baseline;gap:calc(var(--u)*8);margin-bottom:calc(var(--u)*4);padding-bottom:calc(var(--u)*4);border-bottom:calc(var(--u)*1) solid rgba(201,162,75,.32);min-width:0}',
    '#frvadv .hd b{font-family:"Hahmlet",serif;font-weight:700;font-size:calc(var(--u)*22);color:#ffdf9d;white-space:nowrap;flex:0 0 auto}',
    '#frvadv .hd span{font-size:calc(var(--u)*19);color:#d8c8a2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;margin-left:auto}',
    '#frvadvTx{font-family:"Hahmlet",serif;font-weight:500;font-size:calc(var(--u)*20.5);line-height:1.5;color:#f6ecd4;letter-spacing:calc(var(--u)*.1)}',
    '#frvadvTx .brq{font-style:normal}',
    /* 1.1.5 — 자유 항해 3가지 인생 루트 선택 카드 (다크 우드 · 황동 테두리 · 크림 19~23u) */
    '#modalBody.up-sheet.shmod{padding-bottom:0}',
    '#modalBody.frstart #mbtns{gap:calc(var(--u)*8)}',
    '.frm-sec small{font-size:calc(var(--u)*19);font-weight:600;color:#c9b78e;margin-left:calc(var(--u)*6)}',
    '.frm-routes{display:flex;flex-direction:column;gap:calc(var(--u)*8);margin:calc(var(--u)*3) 0 calc(var(--u)*10)}',
    '.frm-route{display:block;width:100%;text-align:left;font-family:inherit;cursor:pointer;line-height:1.38;color:#eadfbf;border:calc(var(--u)*1.4) solid rgba(201,162,75,.55);border-radius:calc(var(--u)*11);background:linear-gradient(180deg,rgba(38,27,14,.94),rgba(21,15,9,.96));padding:calc(var(--u)*10) calc(var(--u)*13)}',
    '.frm-route.on{border-color:#ffd98a;background:linear-gradient(180deg,rgba(78,55,25,.96),rgba(34,23,11,.97));box-shadow:0 0 calc(var(--u)*10) rgba(255,205,110,.28),inset 0 0 0 calc(var(--u)*1) rgba(255,230,171,.35)}',
    '.frm-route:active{transform:scale(.99)}',
    '.frm-route .rt-hd{display:flex;align-items:center;gap:calc(var(--u)*8)}',
    '.frm-route .rt-ic{flex:0 0 auto;font-size:calc(var(--u)*26);line-height:1}',
    '.frm-route .rt-nm{font-size:calc(var(--u)*26);font-weight:800;color:#ffe6ab;white-space:nowrap}',
    /* 1.1.7 — 루트 카드: 중복 태그·목표 숫자·혜택·엔딩 줄 제거 → 감성 1줄 + 부관·핵심 효과 1줄 */
    '.frm-route .rt-fl{display:block;margin-top:calc(var(--u)*5);font-size:calc(var(--u)*20.5);color:#f6ecd4;line-height:1.45}',
    '.frm-route .rt-sub{display:block;margin-top:calc(var(--u)*3);font-size:calc(var(--u)*19.5);color:#ffd98a;font-weight:700;line-height:1.4}',
    /* 1.1.5 — 자유 항해 엔딩 CG 화면(#m9end.freecg): 다크 우드 · 황동 테두리 · 크림 19~32u · 하단 고정 버튼 */
    '#m9end.freecg{background:#17110a;align-items:stretch;justify-content:flex-start;padding:0;overflow:hidden}',
    '#m9end.freecg .wrap{display:flex;flex-direction:column;height:100%;max-width:calc(var(--u)*620);margin:0 auto;padding:calc(var(--u)*14) calc(var(--u)*14) 0;overflow:hidden}',
    '#m9end.freecg #m9endArt{flex:0 0 auto;border:calc(var(--u)*1.8) solid #c9a24b;border-radius:calc(var(--u)*10);margin:0 0 calc(var(--u)*12);box-shadow:0 calc(var(--u)*8) calc(var(--u)*24) rgba(0,0,0,.55)}',
    '#m9end.freecg .body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:0 calc(var(--u)*2) calc(var(--u)*8);display:flex;flex-direction:column}',
    '#m9end.freecg .body>*:first-child{margin-top:auto}',
    '#m9end.freecg .body>*:last-child{margin-bottom:auto}',
    '#m9end.freecg .ov{font-size:calc(var(--u)*19);letter-spacing:calc(var(--u)*1.4);color:#e2c07a;margin-bottom:calc(var(--u)*5)}',
    '#m9end.freecg h2{font-family:\"Hahmlet\",serif;font-weight:700;font-size:calc(var(--u)*32);color:#ffe6ab;margin:0 0 calc(var(--u)*10);line-height:1.25}',
    '#m9end.freecg p{font-family:\"Hahmlet\",serif;font-size:calc(var(--u)*21);line-height:1.62;color:#eadfbf;margin:0 0 calc(var(--u)*10)}',
    '#m9end.freecg .next{margin:calc(var(--u)*10) 0;padding:calc(var(--u)*11) calc(var(--u)*13);text-align:left;border:calc(var(--u)*1.3) solid rgba(201,162,75,.6);border-radius:calc(var(--u)*9);background:rgba(42,30,15,.62)}',
    '#m9end.freecg .nh{font-family:\"Hahmlet\",serif;font-weight:700;font-size:calc(var(--u)*23);color:#ffe6ab;margin-bottom:calc(var(--u)*6)}',
    '#m9end.freecg ul{margin:0;padding-left:calc(var(--u)*18)}',
    '#m9end.freecg li{font-size:calc(var(--u)*19.5);line-height:1.55;color:#e6d8b6;margin-bottom:calc(var(--u)*4)}',
    '#m9end.freecg .cr{margin-top:calc(var(--u)*10);padding-top:calc(var(--u)*8);border-top:calc(var(--u)*1) solid rgba(201,162,75,.3)}',
    '#m9end.freecg .cr p{font-size:calc(var(--u)*19);color:#d6c8a4;margin:0 0 calc(var(--u)*2)}',
    '#m9end.freecg .cp{font-size:calc(var(--u)*19)!important;color:#c9b78e!important;letter-spacing:calc(var(--u)*.2)}',
    '#m9end.freecg .bt{flex:0 0 auto;display:flex;gap:calc(var(--u)*8);justify-content:center;margin:0;padding:calc(var(--u)*10) calc(var(--u)*2) calc(var(--u)*16);background:linear-gradient(180deg,rgba(23,17,10,0),#17110a 42%)}',
    '#m9end.freecg .bt button{flex:1 1 0;min-width:0;font-family:\"Hahmlet\",serif;font-weight:700;font-size:calc(var(--u)*21);height:calc(var(--u)*56);padding:0 calc(var(--u)*10);border-radius:calc(var(--u)*9);cursor:pointer;white-space:nowrap}',
    '#m9end.freecg #m9endBtn{border:calc(var(--u)*1.4) solid #ffd98a;background:linear-gradient(180deg,#e8c977,#b58c3c);color:#241606}',
    '#m9end.freecg #m9endTitle{border:calc(var(--u)*1.4) solid rgba(201,162,75,.65);background:rgba(44,31,16,.78);color:#eadfbf}'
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
    S.free = { v: 1, pts: {}, out: {}, tradeAcc: {}, cgSeen: {}, endings: {}, titles: [], rv: {} };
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
  if (!F.rv || typeof F.rv !== 'object') F.rv = {};
  if (!F.advisorSeen || typeof F.advisorSeen !== 'object') F.advisorSeen = {};   /* 1.1.7 — 부관 한마디 1회 플래그 */
  /* 1.1.21 — 거상의 길: F.tycoon = { axes: {축id:1}, charter: 0|1 } (5해역 상관은 F.ports 깃발에서 실시간 계산) */
  if (!F.tycoon || typeof F.tycoon !== 'object') F.tycoon = { axes: {}, charter: 0 };
  if (!F.tycoon.axes || typeof F.tycoon.axes !== 'object') F.tycoon.axes = {};
  if (typeof F.tycoon.charter !== 'number') F.tycoon.charter = 0;
  /* 1.1.18 — 항구 깃발 기록(F.ports[pid] = {own, tr, tc, q, warn, lost}) · 해역 마지막 활동일(F.terrLast[tid]) */
  if (!F.ports || typeof F.ports !== 'object') F.ports = {};
  if (!F.terrLast || typeof F.terrLast !== 'object') F.terrLast = {};
  if (typeof trDayOrd === 'function') {
    const _td = trDayOrd();
    for (const tid of FREE_ORDER) if (typeof F.terrLast[tid] !== 'number') F.terrLast[tid] = _td;
  }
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
function freeNeed(tid) { const r = FREE_RIVALS[tid]; return r ? r.need : 100; }   /* 옛 점수 기준(1.1.17 이하) — 1.1.18 규칙에선 쓰지 않는다 */
/* =========================================================================
   2b. 1.1.18 — 전 항구 거점 깃발 · 해역 과반/100% · 15일 방어 예고
   항구 깃발은 자유 항해 모드에서만 계산·저장한다(S.free.ports — 스토리 저장 무침범).
   S.free.ports[pid] = { own: 0|1, tr: 누적 교역 G, tc: 교역 횟수, q: 완료한 길드 의뢰 수,
                         warn: null | { day, until, cause }, lost: 0|1 }
   ========================================================================= */
function freeDay() { try { return (typeof trDayOrd === 'function') ? trDayOrd() : 0; } catch (e) { return 0; } }
function freePortOf(pid) {
  try { if (typeof SEA !== 'undefined' && SEA.ports) return SEA.ports.find(p => p.id === pid) || null; } catch (e) { }
  return null;
}
function freePortIsBig(pid) { const p = freePortOf(pid); return !!(p && p.tier === 'big'); }
function freePortName(pid) {
  const p = freePortOf(pid);
  return p ? T(p.name, p.en || p.name) : pid;
}
function freePortRecRO(pid) { try { const F = freeStRO(); return (F && F.ports && F.ports[pid]) ? F.ports[pid] : null; } catch (e) { return null; } }
function freePortRec(pid) {
  try {
    const F = freeSt(); if (!F) return null;
    if (!F.ports || typeof F.ports !== 'object') F.ports = {};
    let r = F.ports[pid];
    if (!r || typeof r !== 'object') r = F.ports[pid] = { own: 0, tr: 0, tc: 0, q: 0, warn: null, lost: 0 };
    if (typeof r.own !== 'number') r.own = 0;
    if (typeof r.tr !== 'number') r.tr = 0;
    if (typeof r.tc !== 'number') r.tc = 0;
    if (typeof r.q !== 'number') r.q = 0;
    if (r.lost == null) r.lost = 0;
    if (r.warn === undefined) r.warn = null;
    return r;
  } catch (e) { return null; }
}
function freePortTotal(tid) { try { return freePortList(tid).length; } catch (e) { return 0; } }
function freeMajority(tid) { const n = freePortTotal(tid); return n ? Math.floor(n / 2) + 1 : 0; }   /* 과반 = 절반 초과 (11→6 · 10→6 · 12→7 · 7→4 · 9→5) */
function freeOwnedCount(tid) {
  if (freeRivalOut(tid)) return freePortTotal(tid);
  let n = 0;
  try { for (const p of freePortList(tid)) { const r = freePortRecRO(p.id); if (r && r.own) n++; } } catch (e) { }
  return n;
}
function freePortOwned(pid) {
  if (!pid) return false;
  try {
    const tid = freeTerrOfPort(pid); if (!tid) return false;
    if (freeRivalOut(tid)) return true;
    const r = freePortRecRO(pid); return !!(r && r.own);
  } catch (e) { return false; }
}
function freePortCondMet(pid) {
  try {
    const tid = freeTerrOfPort(pid); if (!tid) return false;
    if (freeRivalOut(tid)) return true;
    const r = freePortRecRO(pid) || {};
    const lv = (typeof trLevel === 'function') ? trLevel(pid) : (((typeof S !== 'undefined' && S && S.invest && S.invest[pid]) ? Math.max(1, S.invest[pid] | 0) : 1));
    if (freePortIsBig(pid)) return lv >= 3 || (lv >= 2 && ((r.tc || 0) >= 1 || (r.q || 0) >= 1));
    return lv >= 2 || (r.tr || 0) >= FREE_TRADE_GOAL || (r.q || 0) >= 1;
  } catch (e) { return false; }
}
function freePortStatus(pid) {   /* 'own' | 'warn' | 'rival' | '' */
  try {
    if (!freeOn() || !pid) return '';
    const tid = freeTerrOfPort(pid); if (!tid) return '';
    if (freeRivalOut(tid)) return 'own';
    const r = freePortRecRO(pid);
    if (r && r.warn) return 'warn';
    if (r && r.own) return 'own';
    return 'rival';
  } catch (e) { return ''; }
}
function freeWarnDaysLeft(w) { try { return Math.max(0, Math.ceil(w.until - freeDay())); } catch (e) { return 0; } }
function freeShare(tid) {
  if (freeRivalOut(tid)) return 100;
  const tot = freePortTotal(tid); if (!tot) return 0;
  return Math.max(0, Math.min(100, Math.floor(freeOwnedCount(tid) / tot * 100)));
}
function freeCanChallenge(tid) {
  if (freeRivalOut(tid)) return false;
  const F = freeStRO(); if (!F) return false;
  return freeOwnedCount(tid) >= freeMajority(tid);
}
function freeConqueredCount() {
  let n = 0; for (const tid of FREE_ORDER) if (freeRivalOut(tid)) n++;
  return n;
}
function freeTitleName(tid) { const r = FREE_RIVALS[tid]; return r && r.reward && r.reward.title ? r.reward.title : null; }
function freeWarnPortOf(tid) {
  try { for (const p of freePortList(tid)) { const r = freePortRecRO(p.id); if (r && r.warn) return p.id; } } catch (e) { }
  return '';
}
/* 내 깃발 중 가장 약한 곳(발전도·교역이 낮은 곳) — 라이벌이 노리는 곳 */
function freePickWeakPort(tid) {
  try {
    const list = [];
    for (const p of freePortList(tid)) { const r = freePortRecRO(p.id); if (r && r.own && !r.warn) list.push(p.id); }
    if (!list.length) return '';
    const lvOf = (pid) => { try { return trLevel(pid); } catch (e) { return 1; } };
    list.sort((a, b) => (lvOf(a) - lvOf(b)) || ((((freePortRecRO(a) || {}).tr) | 0) - (((freePortRecRO(b) || {}).tr) | 0)));
    return list[0];
  } catch (e) { return ''; }
}
function freePortAfterOwnChange(tid, beforeOwn) {
  try {
    if (!freeOn() || freeRivalOut(tid)) return;
    const tot = freePortTotal(tid), own = freeOwnedCount(tid), maj = freeMajority(tid);
    if (own >= tot) { freeConquer(tid, 'peace'); return; }   /* 전 항구 100% → 전투 없이 평화 퇴출 */
    /* 1.1.21 — 그 해역 첫 깃발: 5해역 상관 개설 알림 */
    if (beforeOwn <= 0 && own >= 1) { try { freeBranchOpened(tid); } catch (e) { } }
    if (own >= maj && beforeOwn < maj) {
      const rv = FREE_RIVALS[tid];
      try { toast(T('⚔ ' + freeTerrName(tid, false) + ' 과반 장악 (' + own + ' / ' + tot + '곳) — ' + rv.hubName.ko + '의 ' + rv.name.ko + '에게 결전을 걸 수 있습니다 (해역 패권)', '⚔ ' + freeTerrName(tid, true) + ' majority (' + own + ' / ' + tot + ') — you can call out ' + rv.name.en + ' at ' + rv.hubName.en + ' (Sea dominance chart)'), 3600); sfx('coin', .4); } catch (e) { }
      try { freeAdvisorMoment('duel70', { tid: tid }); } catch (e) { }
    } else {
      try { sfx('coin', .3); } catch (e) { }
    }
    try { freeSave(); } catch (e) { }
  } catch (e) { }
}
function freePortTryCapture(pid, why) {
  try {
    if (!freeOn() || !pid) return false;
    const tid = freeTerrOfPort(pid); if (!tid) return false;
    const r = freePortRec(pid); if (!r) return false;
    if (freeRivalOut(tid)) { if (!r.own) { r.own = 1; r.warn = null; r.lost = 0; } return false; }
    if (r.own) return false;
    if (!freePortCondMet(pid)) return false;
    const before = freeOwnedCount(tid);
    r.own = 1; r.warn = null; r.lost = 0;
    try {
      const nm = freePortName(pid), tot = freePortTotal(tid), own = freeOwnedCount(tid);
      toast(T('🚩 ' + nm + '에 내 깃발을 꽂았습니다 (' + own + ' / ' + tot + '곳) — 관세 0% · 매도 +3% · 보급 할인', '🚩 Your flag flies at ' + nm + ' (' + own + ' / ' + tot + ') — tariff 0% · sales +3% · supply discount'), 2800);
      sfx('coin', .45);
    } catch (e) { }
    freePortAfterOwnChange(tid, before);
    try { freeSave(); } catch (e) { }
    try { freePortBadgeTick(); } catch (e) { }
    return true;
  } catch (e) { return false; }
}
function freePortDefend(pid, how) {
  try {
    if (!freeOn() || !pid) return false;
    const tid = freeTerrOfPort(pid); if (!tid || freeRivalOut(tid)) return false;
    const r = freePortRec(pid); if (!r || !r.warn) return false;
    r.warn = null;
    try { toast(T('🛡 ' + freePortName(pid) + ' 방어 완료 — 깃발을 지켰습니다', '🛡 ' + freePortName(pid) + ' defended — your flag stays'), 2600); sfx('coin', .4); } catch (e) { }
    try { freeSave(); } catch (e) { }
    try { freePortBadgeTick(); } catch (e) { }
    return true;
  } catch (e) { return false; }
}
/* 항구 방문(입항) — 흔들리는 항구면 방어 완료 · 방문으로 되찾을 수 있으면 되찾는다 · 활동일 갱신 */
function freePortVisit(pid) {
  try {
    if (!freeOn() || !pid) return;
    const tid = freeTerrOfPort(pid); if (!tid || freeRivalOut(tid)) return;
    const F = freeSt(); if (!F) return;
    F.terrLast[tid] = freeDay();
    const r = freePortRec(pid);
    if (r && r.warn) { freePortDefend(pid, 'visit'); return; }
    if (r && !r.own) freePortTryCapture(pid, 'visit');
  } catch (e) { }
}
function freeDefenseWarn(tid, pid, cause) {
  try {
    if (!freeOn() || !tid || !pid || freeRivalOut(tid)) return false;
    if (freeWarnPortOf(tid)) return false;   /* 한 해역에 흔들리는 항구는 한 번에 1곳만 */
    const r = freePortRec(pid); if (!r || !r.own || r.warn) return false;
    const today = freeDay();
    r.warn = { day: today, until: today + FREE_DEFENSE.GRACE, cause: cause || 'neglect' };
    const rv = FREE_RIVALS[tid], nm = freePortName(pid);
    try {
      toast(T('⚠ ' + rv.house.ko + '가 ' + nm + '에 손을 뻗습니다 — ' + FREE_DEFENSE.GRACE + '일 안에 방문·교역·투자로 방어하세요!', '⚠ ' + rv.house.en + ' reaches for ' + nm + ' — visit, trade or invest within ' + FREE_DEFENSE.GRACE + ' days to defend it!'), 4200);
    } catch (e) { }
    try { freeAdvisorNotice('defense', { tid: tid, pid: pid, portId: pid, portName: freePortOf(pid) ? { ko: freePortOf(pid).name, en: freePortOf(pid).en } : null, days: FREE_DEFENSE.GRACE, cause: cause || 'neglect' }); } catch (e) { }
    try { freeSave(); } catch (e) { }
    try { freePortBadgeTick(); } catch (e) { }
    return true;
  } catch (e) { return false; }
}
function freeDefenseStolen(tid, pid) {
  try {
    const rv = FREE_RIVALS[tid], nm = freePortName(pid);
    toast(T('⚑ ' + rv.house.ko + '가 ' + nm + ' 깃발을 뺐었습니다 — 다시 방문해 되찾으세요', '⚑ ' + rv.house.en + ' has torn down your flag at ' + nm + ' — visit again to win it back'), 3800);
    try { sfx('door', .3); } catch (e) { }
  } catch (e) { }
}
/* 결전 패배 → 내 깃발 1곳이 15일 동안 흔들린다 (라이벌이 살아 있는 해역에서만) */
function freeDefenseOnDefeat(tid) {
  try {
    if (!freeOn() || !tid || freeRivalOut(tid)) return false;
    if (freeWarnPortOf(tid)) return false;
    const pid = freePickWeakPort(tid);
    if (!pid) return false;
    return freeDefenseWarn(tid, pid, 'defeat');
  } catch (e) { return false; }
}
/* 하루가 지날 때 — 유예 만료(빼앗김) · 30일 방치(흔들림) 판정. 랜덤 기습 없음 */
function freeDefenseDayTick() {
  try {
    if (!freeOn()) return;
    const F = freeSt(); if (!F) return;
    const today = freeDay();
    let changed = false;
    for (const tid of FREE_ORDER) {
      if (freeRivalOut(tid)) continue;
      let active = '';
      for (const p of freePortList(tid)) {
        const r = freePortRec(p.id);
        if (!r || !r.warn) continue;
        if (today >= r.warn.until) {
          r.own = 0; r.warn = null; r.lost = 1; r.tr = 0; r.tc = 0; r.q = 0;
          F.terrLast[tid] = today;
          changed = true;
          freeDefenseStolen(tid, p.id);
        } else active = p.id;
      }
      if (active) continue;
      if (freeOwnedCount(tid) <= 0) continue;
      const last = (typeof F.terrLast[tid] === 'number') ? F.terrLast[tid] : today;
      if (today - last >= FREE_DEFENSE.NEGLECT) {
        const pid = freePickWeakPort(tid);
        if (pid && freeDefenseWarn(tid, pid, 'neglect')) changed = true;
      }
    }
    if (changed) { try { freeSave(); } catch (e) { } try { freePortBadgeTick(); } catch (e) { } }
  } catch (e) { }
}
/* 기존 세이브 호환 — 이미 조건을 충족한 항구(투자 Lv.2/Lv.3)와 제압한 해역은 로드 시 내 깃발로 반영 */
function freePortsMigrate() {
  try {
    if (!freeOn()) return;
    const F = freeSt(); if (!F) return;
    let changed = false;
    const today = freeDay();
    for (const tid of FREE_ORDER) {
      if (typeof F.terrLast[tid] !== 'number') { F.terrLast[tid] = today; changed = true; }
      const out = freeRivalOut(tid);
      for (const p of freePortList(tid)) {
        const r = freePortRec(p.id);
        if (out) { if (!r.own) { r.own = 1; r.warn = null; r.lost = 0; changed = true; } continue; }
        if (r.own || r.lost) continue;
        if (freePortCondMet(p.id)) { r.own = 1; changed = true; }
      }
    }
    if (changed) { try { freeSave(); } catch (e) { } }
  } catch (e) { }
}
/* 옛 점수 적립 — 1.1.18 부터는 기록만 남기고 깃발·제압에는 관여하지 않는다 */
function freeAddPts(tid, kind, n, silent) {
  try {
    if (!freeOn() || !FREE_RIVALS[tid]) return;
    const F = freeSt(); if (!F) return;
    if (F.out[tid]) return;
    n = Math.round(n || 0); if (n <= 0) return;
    F.pts[tid][kind] = (F.pts[tid][kind] | 0) + n;
    if (!silent) freeSave();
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
        if (ok && freeOn() && pid) {
          const lv = trLevel(pid);
          if (lv > before) {
            const tid = freeTerrOfPort(pid);
            if (tid) {
              /* 1.1.18 — 투자: 발전도 Lv.2/Lv.3 조건 → 깃발 · 흔들리던 항구면 방어 완료 · 활동일 갱신 */
              try { const F = freeSt(); F.terrLast[tid] = freeDay(); } catch (e) { }
              freePortDefend(pid, 'invest');
              freePortTryCapture(pid, 'invest');
              try { freeSave(); } catch (e) { }
              freePortBadgeTick();
            }
            freeAddPts(tid, 'inv', FREE_INV_PTS[lv] || 0);
          }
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
      if (freeOn() && pid) {
        const tid = freeTerrOfPort(pid);
        if (tid && !freeRivalOut(tid)) {
          const F = freeSt();
          const r = freePortRec(pid);
          const v = Math.max(0, Math.round(val || 0));
          /* 1.1.18 — 항구별 누적 교역 G · 교역 횟수 · 활동일 갱신 → 중소항 3,000 G / 대도시 Lv.2+교역 1회 조건 */
          if (r) { r.tr = (r.tr || 0) + v; if (v > 0) r.tc = (r.tc || 0) + 1; }
          F.terrLast[tid] = freeDay();
          /* 옛 해역 누적 기록(tradeAcc)도 그대로 남긴다 */
          F.tradeAcc[tid] = (F.tradeAcc[tid] || 0) + v / 1000;
          const add = Math.floor(F.tradeAcc[tid]);
          if (add >= 1) { F.tradeAcc[tid] -= add; freeAddPts(tid, 'trade', add, true); }
          freePortDefend(pid, 'trade');
          freePortTryCapture(pid, 'trade');
          freePortBadgeTick();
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
/* 1.1.18 — 길드 의뢰 1건 완료: 그 항구의 의뢰 수 +1 → 중소항은 의뢰 1건만으로 깃발, 대도시는 Lv.2 + 의뢰 1회 */
function freeGuildQuestDone(pid) {
  try {
    if (!freeOn() || !pid) return;
    const tid = freeTerrOfPort(pid); if (!tid) return;
    const r = freePortRec(pid); if (!r) return;
    r.q = (r.q | 0) + 1;
    try { const F = freeSt(); F.terrLast[tid] = freeDay(); } catch (e) { }
    freePortDefend(pid, 'quest');
    freePortTryCapture(pid, 'quest');
    freePortBadgeTick();
  } catch (e) { }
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
          freeGuildQuestDone(port);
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
          freeGuildQuestDone(o.port || (typeof M6_SPECIAL !== 'undefined' && M6_SPECIAL[o.sp] ? M6_SPECIAL[o.sp].port : ''));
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
    /* 1.1.18 — 내 깃발(●) 항구도 관세 0% (제압한 해역과 동일) */
    trFeeBuy = function (pid) { try { if (freeOn() && freePortOwned(pid)) return 0; } catch (e) { } return _b.apply(this, arguments); };
    trFeeBuy._freeWrapped = true;
    trFeeSell = function (pid) { try { if (freeOn() && freePortOwned(pid)) return 0; } catch (e) { } return _s.apply(this, arguments); };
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
  try { freeHookM8City(); } catch (e) { }
  try { freeHookBattleDefeat(); } catch (e) { }
  try { freeHookRoutePerks(); } catch (e) { }
  try { freeHookPortBenefits(); } catch (e) { }   /* 1.1.18 — 내 깃발 항구 보급 할인(중소 10% · 대도시 15%) */
  try { freeHookDayChange(); } catch (e) { }      /* 1.1.18 — 하루가 지날 때 방어 유예/30일 방치 판정 */
  /* 1.2 4단계 — 자유 모드 래퍼(루트·깃발 배율)까지 다 씌운 뒤 매도가 최외곽 상한(매입가 - 1 G)을 다시 덮는다 */
  try { if (typeof trSellGuardInstall === 'function') trSellGuardInstall(); } catch (e) { }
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

/* 1.1.18 — 내 깃발 항구 보급 할인: 지금 있는 항구가 내 깃발이면 중소 10% · 대도시 15% */
function freeSupplyDisc() {
  try {
    if (!freeOn()) return 1;
    const m = S.mode || '';
    if (!(m === 'port' || m === 'plymouth' || m === 'm8port' || m === 'm8city')) return 1;
    const pid = (typeof m9PortId === 'function') ? m9PortId() : '';
    if (pid && freePortOwned(pid)) return freePortIsBig(pid) ? 0.85 : 0.90;
  } catch (e) { }
  return 1;
}
function freeHookPortBenefits() {
  if (typeof supplyPrice === 'function' && !supplyPrice._freeFlagWrapped) {
    const _p = supplyPrice;
    supplyPrice = function (f, w) {
      const v = _p.apply(this, arguments);
      try { const d = freeSupplyDisc(); if (d < 1 && v > 0) return Math.max(1, Math.round(v * d)); } catch (e) { }
      return v;
    };
    supplyPrice._freeFlagWrapped = true;
  }
  if (typeof seaRestockPrice === 'function' && !seaRestockPrice._freeFlagWrapped) {
    const _p = seaRestockPrice;
    seaRestockPrice = function (f, w) {
      const v = _p.apply(this, arguments);
      try { const d = freeSupplyDisc(); if (d < 1 && v > 0) return Math.max(1, Math.round(v * d)); } catch (e) { }
      return v;
    };
    seaRestockPrice._freeFlagWrapped = true;
  }
}
/* 1.1.18 — 날이 바뀔 때(advanceTime → mktOnDayChange) 방어 판정을 건다 */
function freeHookDayChange() {
  if (typeof mktOnDayChange === 'function' && !mktOnDayChange._freeWrapped) {
    const _f = mktOnDayChange;
    mktOnDayChange = function () {
      const r = _f.apply(this, arguments);
      try { if (freeOn() && S.mode !== 'title' && S.mode !== 'battle') freeDefenseDayTick(); } catch (e) { }
      return r;
    };
    mktOnDayChange._freeWrapped = true;
  }
}

/* 1.1.5 — 루트별 혜택 훅: 거상=매도가 +5% · 패왕=포격 화력 +12% · 탐험가=보급 소모 -20% · 항해 속도 +8%
   1.1.18 — 내 깃발(●) 항구 매도가 +3% 추가 */
function freeHookRoutePerks() {
  if (typeof trSellPrice === 'function' && !trSellPrice._freeRouteWrapped) {
    const _s = trSellPrice;
    trSellPrice = function () {
      let p = _s.apply(this, arguments);
      try {
        const pid = arguments[0];
        if (freeRouteIs('merchant')) p = Math.max(1, Math.round(p * 1.05));
        if (freeOn() && pid && freePortOwned(pid)) p = Math.max(1, Math.round(p * 1.03));
      } catch (e) { }
      return p;
    };
    trSellPrice._freeRouteWrapped = true;
  }
  if (typeof shipGunBonus === 'function' && !shipGunBonus._freeRouteWrapped) {
    const _g = shipGunBonus;
    shipGunBonus = function () {
      let v = _g.apply(this, arguments);
      try { if (freeRouteIs('conqueror')) v += 0.12; } catch (e) { }
      return v;
    };
    shipGunBonus._freeRouteWrapped = true;
  }
  if (typeof shipSupplyFactor === 'function' && !shipSupplyFactor._freeRouteWrapped) {
    const _f = shipSupplyFactor;
    shipSupplyFactor = function () {
      let v = _f.apply(this, arguments);
      try { if (freeRouteIs('explorer')) v *= 0.8; } catch (e) { }
      return v;
    };
    shipSupplyFactor._freeRouteWrapped = true;
  }
  if (typeof shipSpeedFactor === 'function' && !shipSpeedFactor._freeRouteWrapped) {
    const _f = shipSpeedFactor;
    shipSpeedFactor = function () {
      let v = _f.apply(this, arguments);
      try { if (freeRouteIs('explorer')) v *= 1.08; } catch (e) { }
      return v;
    };
    shipSpeedFactor._freeRouteWrapped = true;
  }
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
    /* 1.1.18 — 결전 승리(일괄) 또는 100% 평화 퇴출: 해역의 모든 항구가 내 깃발로 전환 · 방어 흔들림 해소 */
    try {
      for (const p of freePortList(tid)) { const pr = freePortRec(p.id); if (pr) { pr.own = 1; pr.warn = null; pr.lost = 0; } }
      F.terrLast[tid] = freeDay();
    } catch (e) { }
    try { freeBranchOpened(tid); } catch (e) { }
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
    /* 1.1.7 — 해역 제압 순간, 부관 한마디 (5해역째로 루트 목표를 달성하면 엔딩 직전 'finish' 한마디로 대신) */
    try { if (!freeRouteGoalMet()) freeAdvisorMoment('conquered', { tid: tid, how: how || 'battle', defer: true }); } catch (e) { }
    /* 1.1.3 — 제압 대화(결전 승리 win / 100% 평화 퇴출 peace100) → 기존 제압 CG 카드 */
    const stage = (how === 'peace') ? 'peace100' : 'win';
    try {
      freeRivalTalk(tid, stage, { endLabel: T('계속', 'Continue'), onDone: () => freeConquestPopup(tid, how) });
    } catch (e) { freeConquestPopup(tid, how); }
  } catch (e) { }
}
function freeCgCardHTML(o) {
  /* #m9end (스토리 엔딩 카드) 그대로 — 배경 일러스트 + 본문 + 버튼 2개 */
  const el = document.getElementById('m9end');
  if (!el) return;
  try { if (typeof closeSheet === 'function') closeSheet(); } catch (e) { }
  el.classList.remove('hidden');
  el.classList.add('freecg');   /* 1.1.5 — 자유 항해 CG 카드: 다크 우드/황동/크림 통일 + 하단 고정 버튼 */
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
      /* 1.1.5 — 카드를 닫으면 루트 목표 달성 여부를 보고, 달성했으면 그 루트의 엔딩을 이어서 띄운다 */
      try { setTimeout(() => { try { freeRouteEndingCheck(); } catch (e3) { } }, 460); } catch (e2) { }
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
  if (el) { el.classList.add('hidden'); el.classList.remove('freecg'); }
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
    '<p>' + T(r.house.ko + ' ' + r.name.ko + ' ' + r.epi.ko + (peace ? ' — 해역의 모든 항구에 깃발이 올랐다. 상단이 깃발을 접고 바다를 떠났다.' : ' — ' + r.defeat.ko),
      r.house.en + ' — ' + r.name.en + ' ' + r.epi.en + (peace ? ': every port in the sea flies your flag. The company folds its banner and sails away.' : '. ' + r.defeat.en)) + '</p>' +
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
      if (freeConqueredCount() >= 5 && !F.endings.emperor) setTimeout(() => { try { if (freeRoute() === 'conqueror') freeRouteEndingCheck(); else freeEnding('emperor'); } catch (e) { } }, 420);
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
/* =========================================================================
   5a. 1.1.21 — 거상의 길: 5해역 상관 → 4대 대양 교역축 → 왕실 독점 칙허장
   · 상관(개점): 5해역(FREE_ORDER)마다 내 깃발(●) 항구 1곳 이상 — 1.1.18 깃발 시스템 그대로 사용
   · 교역축: 화물(S.cargo[gid].orig)에 매입 항구의 해역을 기록 → 도착 해역에서 팔면 그 축 완성
     (옛 저장의 출처 기록이 없는 화물은 orig 가 없어도 안전하게 지나간다)
   · 칙허장: 상관 5/5 + 교역축 4/4 → 150,000 G 매입 → free_tycoon_charter CG → 바다의 거상 엔딩(F.endings.tycoon)
   ========================================================================= */
function freeBranchOf(tid) {
  try { return freeOwnedCount(tid) >= 1; } catch (e) { return false; }
}
function freeBranchStats() {
  const map = {}; let count = 0;
  for (const tid of FREE_ORDER) { const ok = freeBranchOf(tid); map[tid] = ok; if (ok) count++; }
  return { map: map, count: count, total: FREE_ORDER.length };
}
function freeAxisStats() {
  const F = freeStRO();
  const done = (F && F.tycoon && F.tycoon.axes) ? F.tycoon.axes : {};
  const map = {}; let count = 0;
  for (const ax of FREE_AXES) { const ok = !!done[ax.id]; map[ax.id] = ok; if (ok) count++; }
  return { map: map, count: count, total: FREE_AXES.length };
}
/* 해역에 첫 깃발이 꽂혀 그 해역 상관이 열릴 때 1회 알림 (깃발 토스트가 끝난 뒤에 뜨게 살짝 늦춤) */
function freeBranchOpened(tid) {
  try {
    if (!freeOn() || !tid) return false;
    const F = freeSt(); if (!F) return false;
    if (!F.tycoon.branchSeen || typeof F.tycoon.branchSeen !== 'object') F.tycoon.branchSeen = {};
    if (F.tycoon.branchSeen[tid]) return false;
    F.tycoon.branchSeen[tid] = 1;
    try { freeSave(); } catch (e) { }
    setTimeout(() => {
      try {
        const br = freeBranchStats();
        const nm = T(FREE_BRANCH_SHORT[tid].ko, FREE_BRANCH_SHORT[tid].en);
        toast(T('🏛 ' + nm + ' 상관 개설 (' + br.count + ' / 5) — 거상의 길', '🏛 ' + nm + ' branch office opened (' + br.count + ' / 5) — Merchant’s Path'), 3400);
        if (typeof sfx === 'function') sfx('coin', .45);
      } catch (e2) { }
    }, 2900);
    return true;
  } catch (e) { return false; }
}
function freeTycoonStats() {
  let lv2 = 0;
  try {
    const ids = (typeof TR_PORT_IDS !== 'undefined') ? TR_PORT_IDS : [];
    for (const pid of ids) { const lv = (S.invest && S.invest[pid]) ? (S.invest[pid] | 0) : 1; if (lv >= 2) lv2++; }
  } catch (e) { }
  const assets = freeAssets();
  const br = freeBranchStats(), ax = freeAxisStats();
  const F = freeStRO();
  const bought = !!(F && F.tycoon && F.tycoon.charter);
  const seen = !!(F && F.endings && F.endings.tycoon);
  const unlocked = br.count >= br.total && ax.count >= ax.total;
  const gold = Math.round(S.gold || 0);
  return { assets: assets, assetsGoal: FREE_TYCOON.assets, lv2: lv2, lv2Goal: FREE_TYCOON.lv2, met: unlocked,
    branches: br.map, branchCount: br.count, branchTotal: br.total,
    axes: ax.map, axisCount: ax.count, axisTotal: ax.total,
    unlocked: unlocked, bought: bought, seen: seen, price: FREE_CHARTER.price, gold: gold,
    canBuy: unlocked && !bought && gold >= FREE_CHARTER.price, need: Math.max(0, FREE_CHARTER.price - gold) };
}
/* 매입 — 매입 항구의 해역을 화물 출처로 기록(최근 매입이 마지막 칸) */
function freeTycoonOnBuy(pid, gid, qty) {
  try {
    if (!freeOn() || !pid || !(qty > 0)) return;
    const tid = freeTerrOfPort(pid); if (!tid) return;
    const c = S.cargo && S.cargo[gid]; if (!c) return;
    if (!Array.isArray(c.orig)) c.orig = [];
    const last = c.orig[c.orig.length - 1];
    if (last && last[0] === tid) last[1] = (last[1] | 0) + qty;
    else c.orig.push([tid, qty]);
    /* 출처 합계는 보유 수량을 넘지 않게 정리(옛 화물과 섞였을 때 안전) */
    let tot = 0; for (const e of c.orig) tot += e[1] | 0;
    while (tot > c.qty && c.orig.length) { const e = c.orig[0]; const over = tot - c.qty; const cut = Math.min(over, e[1] | 0); e[1] = (e[1] | 0) - cut; tot -= cut; if (e[1] <= 0) c.orig.shift(); }
  } catch (e) { }
}
/* 매도 — 팔린 수량만큼 최근 출처부터 소진하며 도착 해역과 맞는 교역축을 완성한다 */
function freeTycoonOnSell(pid, gid, qty, c) {
  try {
    if (!freeOn() || !pid || !(qty > 0) || !c) return;
    const dest = freeTerrOfPort(pid); if (!dest) return;
    const orig = Array.isArray(c.orig) ? c.orig : null;
    if (!orig || !orig.length) return;   /* 옛 화물(출처 기록 없음) — 교역축 계산 없이 지나간다 */
    let left = qty;
    while (left > 0 && orig.length) {
      const e = orig[orig.length - 1];
      const have = e[1] | 0; if (have <= 0) { orig.pop(); continue; }
      const take = Math.min(left, have);
      e[1] = have - take; left -= take;
      freeAxisTryComplete(e[0], dest, gid, take);
      if (e[1] <= 0) orig.pop();
    }
    if (orig.length === 0) delete c.orig;
  } catch (e) { }
}
function freeAxisTryComplete(fromTid, destTid, gid, qty) {
  try {
    if (!freeOn() || !(qty > 0)) return null;
    const F = freeSt(); if (!F) return null;
    if (!F.tycoon || typeof F.tycoon !== 'object') F.tycoon = { axes: {}, charter: 0 };
    if (!F.tycoon.axes || typeof F.tycoon.axes !== 'object') F.tycoon.axes = {};
    let done = null;
    for (const ax of FREE_AXES) {
      if (F.tycoon.axes[ax.id]) continue;
      if (ax.from.indexOf(fromTid) < 0) continue;
      if (ax.to.indexOf(destTid) < 0) continue;
      if (ax.goods.indexOf(gid) < 0) continue;
      F.tycoon.axes[ax.id] = 1; done = ax; break;
    }
    if (!done) return null;
    try { freeSave(); } catch (e) { }
    const n = freeAxisStats().count;
    /* 매도 토스트(1300ms)가 끝난 뒤에 축 개통 토스트가 뜨게 살짝 늦춘다 */
    try {
      setTimeout(() => {
        try {
          toast(T('🛣 황금 항로 개통 — ' + done.name.ko + ' (' + n + ' / 4)', '🛣 Golden route open — ' + done.name.en + ' (' + n + ' / 4)'), 4200);
          if (typeof sfx === 'function') sfx('coin', .55);
          if (typeof haptic === 'function') haptic([18, 14, 26]);
        } catch (e2) { }
      }, 1360);
    } catch (e) { }
    /* 부관 축하 카드 — 큐에 넣어 거래 시트가 닫힌 뒤 차례대로 뜬다(짧은 시간에 둘이 겹쳐도 안 사라짐) */
    try { freeAdvisorNotice('axis_' + done.id, { axis: done.id }); } catch (e) { }
    /* 마지막 한 조각이 맞으면 칙허장 해금 안내 */
    try {
      const st = freeTycoonStats();
      if (st.unlocked && !st.bought) {
        setTimeout(() => {
          try {
            toast(T('👑 5해역 상관 5/5 · 4대 교역축 4/4 — 런던 왕실 은행·알현실에서 왕실 독점 칙허장(150,000 G)을 매입할 수 있습니다', '👑 Five branch offices and four golden axes — the Royal Monopoly Charter (150,000 G) is now available at London’s Royal Bank or Audience Hall'), 6200);
          } catch (e2) { }
        }, 5700);
      }
    } catch (e) { }
    try { freeSave(); } catch (e) { }
    return done;
  } catch (e) { return null; }
}
/* 런던 왕실 은행 · 화이트홀 알현실에 붙는 칙허장 매입 블록(자유 항해 전용) */
function freeCharterBankHTML() {
  try {
    if (!freeOn()) return '';
    const st = freeTycoonStats();
    let h = '<div class="frv-tyco">';
    h += '<div class="tt">👑 ' + T('왕실 독점 칙허장', 'Royal Monopoly Charter') + (st.bought ? ' <span class="frv-cg on">✓ ' + T('보유', 'held') + '</span>' : '') + '</div>';
    h += '<div class="row">' + T('5해역 상관 <b>' + st.branchCount + ' / 5</b> · 4대 대양 교역축 <b>' + st.axisCount + ' / 4</b>', 'Branch offices <b>' + st.branchCount + ' / 5</b> · golden trade axes <b>' + st.axisCount + ' / 4</b>') + '</div>';
    if (st.bought) {
      h += '<div class="row">' + T('템스 강 왕실 은행의 장부에 그대의 이름이 오른 뒤, 바다는 하나의 장부가 되었다.', 'With your name entered in the Royal Bank’s ledger by the Thames, the sea itself has become one ledger.') + '</div>';
    } else if (st.unlocked) {
      h += '<div class="row">' + T('다섯 해역 상관과 네 대양 교역축이 모두 갖춰졌습니다. <b>150,000 G</b>로 왕실 독점 칙허장을 매입하십시오.', 'Five branch offices and four golden trade axes are all in place. Purchase the Royal Monopoly Charter for <b>150,000 G</b>.') + '</div>';
      h += '<button type="button" class="frv-go on" data-frcharter="1">👑 ' + T('왕실 독점 칙허장 매입 (150,000 G)', 'Buy the Charter (150,000 G)') + '</button>';
    } else {
      h += '<div class="row" style="color:#d2c4a0;font-size:calc(var(--u)*18.5)">' + T('다섯 해역 상관(해역마다 내 깃발 ● 1곳)과 4대 대양 교역축을 모두 완성하면 이곳에서 왕실 독점 칙허장을 매입할 수 있습니다.', 'Complete branch offices in all five seas (one port flying your flag ● in each) and the four golden trade axes to buy the Royal Monopoly Charter here.') + '</div>';
    }
    h += '</div>';
    return h;
  } catch (e) { return ''; }
}
function freeCharterBind(root) {
  try {
    const r = root || document;
    r.querySelectorAll('[data-frcharter]').forEach(el => {
      if (el._frcBound) return; el._frcBound = 1;
      el.onclick = (ev) => {
        if (ev) { try { ev.stopPropagation(); } catch (e) { } try { if (ev.stopImmediatePropagation) ev.stopImmediatePropagation(); } catch (e) { } }
        const mode = el.getAttribute('data-frcharter');
        if (mode === 'cg') { try { closeSheet(); } catch (e) { } setTimeout(() => { try { freeCharterCard(); } catch (e) { } }, 140); }
        else { try { freeCharterSheet(); } catch (e) { } }
      };
    });
  } catch (e) { }
}
/* 칙허장 매입 확인 시트(단일 닫기 바) */
function freeCharterSheet() {
  try {
    if (!freeOn()) { toast(T('거상의 길은 자유 항해 모드에서 즐길 수 있습니다', 'Merchant’s Path is played in Free Sail mode'), 2200); return; }
    const st = freeTycoonStats();
    const gold = st.gold, price = st.price, need = st.need;
    let h = '<div class="frv-tyco" style="margin-top:0">';
    h += '<div class="tt">👑 ' + T('왕실 독점 칙허장', 'Royal Monopoly Charter') + '</div>';
    h += '<div class="row">' + T('1단계 · 5해역 상관 <b>' + st.branchCount + ' / 5</b>', 'Step 1 · Branch offices <b>' + st.branchCount + ' / 5</b>') + '</div>';
    h += '<div class="frt-branches">' + FREE_ORDER.map(tid => '<span class="frt-bchip' + (st.branches[tid] ? ' on' : '') + '">' + (st.branches[tid] ? '● ' : '○ ') + T(FREE_BRANCH_SHORT[tid].ko, FREE_BRANCH_SHORT[tid].en) + '</span>').join('') + '</div>';
    h += '<div class="row">' + T('2단계 · 4대 대양 교역축 <b>' + st.axisCount + ' / 4</b>', 'Step 2 · Golden trade axes <b>' + st.axisCount + ' / 4</b>') + '</div>';
    h += '<div class="frt-branches">' + FREE_AXES.map(ax => '<span class="frt-bchip' + (st.axes[ax.id] ? ' on' : '') + '">' + (st.axes[ax.id] ? '● ' : '○ ') + ax.mark + ' ' + T(ax.name.ko, ax.name.en) + '</span>').join('') + '</div>';
    h += '<div class="row">' + T('3단계 · 매입가 <b>' + num(price) + ' G</b> · 보유 금화 <b>' + num(gold) + ' G</b>', 'Step 3 · Price <b>' + num(price) + ' G</b> · gold in hand <b>' + num(gold) + ' G</b>') + '</div>';
    if (st.bought) h += '<div class="frv-note" style="margin-bottom:0">' + T('이미 왕실 독점 칙허장을 매입했습니다 — 칙허장은 영구히 유효합니다.', 'The Royal Monopoly Charter is already yours — it holds for good.') + '</div>';
    else if (!st.unlocked) h += '<div class="frv-note" style="margin-bottom:0">' + T('🔒 5해역 상관 5/5 와 4대 대양 교역축 4/4 를 모두 완성해야 매입할 수 있습니다. (지금 상관 ' + st.branchCount + '/5 · 교역축 ' + st.axisCount + '/4)', '🔒 Complete all five branch offices and all four golden trade axes first. (now ' + st.branchCount + '/5 · ' + st.axisCount + '/4)') + '</div>';
    else if (need > 0) h += '<div class="frv-note" style="margin-bottom:0">' + T('금화가 ' + num(need) + ' G 부족합니다 — 보유 ' + num(gold) + ' G / 필요 ' + num(price) + ' G', 'Short by ' + num(need) + ' G — you hold ' + num(gold) + ' G of ' + num(price) + ' G') + '</div>';
    else h += '<div class="frv-note" style="margin-bottom:0">' + T('150,000 G를 지불하면 왕실 독점 칙허장이 발급되고, 「바다의 거상」 엔딩이 시작됩니다. 매입 후 잔여 금화 ' + num(gold - price) + ' G.', 'Paying 150,000 G issues the Royal Monopoly Charter and opens the “Merchant Prince of the Sea” ending. Gold left after purchase: ' + num(gold - price) + ' G.') + '</div>';
    h += '</div>';
    h += '<div class="frv-note">' + T('※ 런던 왕실 은행과 화이트홀 궁전 알현실에서도 같은 칙허장을 매입할 수 있습니다.', '※ The same charter may also be bought at London’s Royal Bank or the Whitehall audience hall.') + '</div>';
    const btns = [];
    if (st.bought) btns.push([T('🖼 칙허장 CG 다시 보기', '🖼 Replay the charter CG'), () => { closeSheet(); setTimeout(() => { try { freeCharterCard(); } catch (e) { } }, 140); }, 'ghost']);
    else if (st.unlocked && need <= 0) btns.push([T('👑 매입 (150,000 G)', '👑 Buy (150,000 G)'), () => { freeCharterPay(); }, 'primary']);
    btns.push([T('닫기', 'Close'), closeSheet, 'ghost']);
    openSheet(T('왕실 독점 칙허장', 'Royal Monopoly Charter'), h, btns);
    const mb = document.querySelector('#modalBody'); if (mb) { mb.classList.add('up-sheet'); mb.classList.add('shmod'); }
  } catch (e) { }
}
/* 150,000 G 지불 → 칙허장 보유 기록 → 전용 CG 이벤트 카드(디코딩 후 페이드인) → 바다의 거상 엔딩 */
function freeCharterPay() {
  try {
    if (!freeOn()) return false;
    const st = freeTycoonStats();
    if (!st.unlocked) { toast(T('5해역 상관 5/5 · 4대 교역축 4/4를 먼저 완성하세요', 'Complete the five branch offices and four trade axes first'), 2600); return false; }
    if (st.bought) { toast(T('이미 왕실 독점 칙허장을 매입했습니다', 'The Royal Monopoly Charter is already yours'), 2200); return false; }
    if (st.gold < FREE_CHARTER.price) { toast(T('금화가 부족합니다 — ' + num(FREE_CHARTER.price) + ' G 필요 (보유 ' + num(st.gold) + ' G)', 'Not enough gold — ' + num(FREE_CHARTER.price) + ' G needed (you hold ' + num(st.gold) + ' G)'), 2600); return false; }
    S.gold = Math.round((S.gold || 0) - FREE_CHARTER.price);
    try { if (typeof goldWhy === 'function') goldWhy('왕실 독점 칙허장', 'Royal Monopoly Charter'); } catch (e) { }
    const F = freeSt(); if (F) {
      if (!F.tycoon || typeof F.tycoon !== 'object') F.tycoon = { axes: {}, charter: 0 };
      F.tycoon.charter = 1; F.tycoon.charterDay = freeDay();
      F.cgSeen[FREE_CHARTER.cg] = 1;
    }
    try { syncHUD(); } catch (e) { }
    try { if (typeof sfx === 'function') sfx('coin', .6); } catch (e) { }
    try { if (typeof haptic === 'function') haptic([22, 16, 34]); } catch (e) { }
    try { freeSave(); } catch (e) { }
    try { closeSheet(); } catch (e) { }
    setTimeout(() => { try { freeCharterCard(); } catch (e) { } }, 160);
    return true;
  } catch (e) { return false; }
}
/* 왕실 독점 칙허장 이벤트 CG 카드 — free_end_tycoon 과 같은 방식(디코딩 후 페이드인)으로 표시 */
function freeCharterCard() {
  try {
    if (!freeOn()) return;
    const html =
      '<p class="ov">' + T('자유 항해 · 거상의 길 피날레', 'Free sail · Merchant’s Path finale') + '</p>' +
      '<h2>' + T('왕실 독점 칙허장', 'Royal Monopoly Charter') + '</h2>' +
      '<p>' + T('템스 강가 왕실 은행의 큰 문이 열리고, 황금 봉랍이 찍힌 두루마리가 당신의 손에 놓인다. 붉은 리본이 풀리는 순간, 다섯 해역의 상관과 네 대양의 황금 항로가 모두 이 한 장의 칙허장 아래 묶였다.',
        'The great doors of the Royal Bank by the Thames swing open, and a scroll heavy with a golden seal is laid in your hands. As the crimson ribbon falls away, five branch offices and four golden sea lanes are bound together under this one charter.') + '</p>' +
      '<div class="next"><div class="nh">' + T('칙허장', 'Charter') + '</div><ul>' +
      '<li>' + T('5해역 상관 5 / 5 — 유럽 · 지중해 · 인도양 · 동아시아 · 아메리카', 'Branch offices 5 / 5 — Europe · Mediterranean · Indian Ocean · East Asia · Americas') + '</li>' +
      '<li>' + T('4대 대양 교역축 4 / 4 — 네 황금 항로가 세계 해도를 잇는다', 'Four golden trade axes 4 / 4 — four golden routes now span the world chart') + '</li>' +
      '<li>' + T('지불 150,000 G · 잔여 금화 ' + num(Math.round(S.gold || 0)) + ' G', 'Paid 150,000 G · gold left ' + num(Math.round(S.gold || 0)) + ' G') + '</li>' +
      '</ul></div>' +
      '<div class="cr"><p>' + T('바다를 건너는 시간 · 자유 항해', 'Time to Cross the Sea · Free sail') + '</p>' +
      '<p class="cp">' + T(typeof M9_COPY !== 'undefined' ? M9_COPY : '© 2026 흑풍동자(wins1983). All rights reserved.', '© 2026 wins1983') + '</p></div>';
    freeCgCardHTML({
      id: 'tycoon_charter', cg: FREE_CHARTER.cg, html: html,
      btn: T('👑 엔딩 보기', '👑 View the ending'), titleBtn: false,
      onClose: () => { setTimeout(() => { try { freeEnding('tycoon'); } catch (e) { } }, 120); }
    });
  } catch (e) { }
}
/* 세계 해도 — 완성한 대양 교역축을 황금 항로선으로 (30_sea.js drawChart 가 호출) */
function freeChartGoldenAxes(g, V) {
  try {
    if (typeof freeOn !== 'function' || !freeOn()) return;
    CHART.lastAxes = CHART.lastAxes || [];
    const F = freeStRO();
    const done = (F && F.tycoon && F.tycoon.axes) ? F.tycoon.axes : {};
    const k = V.k || 1;
    const rw = Math.max(1, Math.min(1.8, k * 0.95));
    for (let ai = 0; ai < FREE_AXES.length; ai++) {
      const ax = FREE_AXES[ai]; if (!done[ax.id]) continue;
      const ids = FREE_AXIS_ROUTES[ax.id] || []; if (ids.length < 2) continue;
      const wp = [];
      for (const id of ids) {
        const p = SEA.ports.find(q => q.id === id);
        if (p) wp.push([V.X(p.x), V.Y(p.y)]);
      }
      if (wp.length < 2) continue;
      const path = () => {
        g.beginPath(); g.moveTo(wp[0][0], wp[0][1]);
        for (let i = 1; i < wp.length - 1; i++) {
          const mx = (wp[i][0] + wp[i + 1][0]) / 2, my = (wp[i][1] + wp[i + 1][1]) / 2;
          g.quadraticCurveTo(wp[i][0], wp[i][1], mx, my);
        }
        g.lineTo(wp[wp.length - 1][0], wp[wp.length - 1][1]);
      };
      g.save();
      g.lineJoin = 'round'; g.lineCap = 'round';
      path(); g.strokeStyle = 'rgba(255,208,96,.32)'; g.lineWidth = 11 * rw; g.stroke();
      path(); g.strokeStyle = 'rgba(92,56,10,.92)'; g.lineWidth = 6.2 * rw; g.stroke();
      path(); g.strokeStyle = '#f2c351'; g.lineWidth = 3.4 * rw; g.stroke();
      path(); g.setLineDash([9 * rw, 8 * rw]); g.strokeStyle = 'rgba(255,246,206,.95)'; g.lineWidth = 1.5 * rw; g.stroke(); g.setLineDash([]);
      /* 화살촉(도착 항구) */
      const L = wp[wp.length - 1], B = wp[wp.length - 2];
      let dx = L[0] - B[0], dy = L[1] - B[1]; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
      const ah = 13 * rw, aw = 7 * rw;
      g.beginPath();
      g.moveTo(L[0] - dx * (2 * rw), L[1] - dy * (2 * rw));
      g.lineTo(L[0] - dx * ah - dy * aw, L[1] - dy * ah + dx * aw);
      g.lineTo(L[0] - dx * ah + dy * aw, L[1] - dy * ah - dx * aw);
      g.closePath();
      g.fillStyle = '#ffd76b'; g.strokeStyle = '#5c380a'; g.lineWidth = 2 * rw; g.fill(); g.stroke();
      /* 중간 번호 메달 ①②③④ (축마다 지정한 경유지) */
      const mi = Math.max(1, Math.min(wp.length - 2, (typeof FREE_AXIS_MID !== 'undefined' && FREE_AXIS_MID[ax.id] != null) ? FREE_AXIS_MID[ax.id] : Math.floor(wp.length / 2)));
      const mp = wp[mi];
      const R = 10 * rw;
      g.beginPath(); g.arc(mp[0], mp[1], R, 0, TAU); g.fillStyle = '#2a1a08'; g.fill();
      g.strokeStyle = '#ffd76b'; g.lineWidth = 2 * rw; g.stroke();
      g.fillStyle = '#ffe6a6'; g.font = '800 ' + Math.round(13 * rw) + 'px "Hahmlet","Noto Serif KR",serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(ax.mark, mp[0], mp[1] + 0.5);
      g.restore();
      CHART.lastAxes.push({ id: ax.id, mark: ax.mark, pts: wp.map(q => [Math.round(q[0]), Math.round(q[1])]) });
    }
  } catch (e) { }
}
function freeEnding(kind) {
  try {
    if (!freeOn()) return;
    const F = freeSt();
    const st = freeTycoonStats();
    const n = freeConqueredCount();
    if (kind === 'emperor') { F.endings.emperor = 1; F.cgSeen.free_end_emperor = 1; }
    else if (kind === 'explorer') { F.endings.explorer = 1; F.cgSeen.free_end_explorer = 1; }
    else { F.endings.tycoon = 1; F.cgSeen.free_end_tycoon = 1; }
    freeSave();
    const tits = (F.titles || []).map(id => freeTitleName(id)).filter(Boolean).map(t => '「' + T(t.ko, t.en) + '」');
    let html = kind === 'explorer'
      ? '<p class="ov">' + T('자유 항해 엔딩 · 세계의 발견자', 'Free-sail ending · Discoverer of the World') + '</p>' +
        '<h2>' + T('세계의 발견자', 'Discoverer of the World') + '</h2>' +
        '<p>' + T('솔즈베리의 돌 원, 사막의 대피라미드, 하얀 대리석 궁전, 절벽의 석굴, 정글의 계단 피라미드 — 다섯 세계 유적이 모두 당신의 나침반 아래 이름을 올렸다. 「세계 발견록」의 마지막 장을 덮는 순간, 바다 저편의 지도가 다시 넓게 펼쳐진다.', 'From the stone ring on Salisbury Plain to the desert pyramids, the white marble palace, the cliffside grotto and the jungle stepped pyramid — all five wonders now bear your compass’s mark. As the last page of the codex closes, the map beyond the sea opens wide again.') + '</p>' +
        '<div class="next"><div class="nh">' + T('기록', 'Record') + '</div><ul>' +
        '<li>' + T('세계 발견록 5 / 5 — 희귀 유물 5종을 모두 모았습니다', 'World wonders 5 / 5 — all five rare relics recovered') + '</li>' +
        '<li>' + T('해역 제압 ' + n + ' / 5 · 총자산 ' + num(st.assets) + ' G', 'Seas held ' + n + ' / 5 · total assets ' + num(st.assets) + ' G') + '</li>' +
        (tits.length ? '<li>' + T('칭호 ' + tits.join(' '), 'Titles ' + tits.join(' ')) + '</li>' : '') +
        '<li>' + T('엔딩 뒤에도 계속 자유 항해를 즐길 수 있습니다', 'keep sailing freely after the ending') + '</li>' +
        '</ul></div>' +
        '<div class="cr"><p>' + T('바다를 건너는 시간 · 자유 항해', 'Time to Cross the Sea · Free sail') + '</p>' +
        '<p class="cp">' + T(typeof M9_COPY !== 'undefined' ? M9_COPY : '© 2026 흑풍동자(wins1983). All rights reserved.', '© 2026 wins1983') + '</p></div>'
      : kind === 'emperor'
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
        '<p>' + T('황금 봉랍이 찍힌 왕실 독점 칙허장이 템스의 아침 햇빛을 받는다. 동아시아의 비단과 차, 인도양의 향신료, 신대륙의 은이 네 황금 항로를 따라 런던의 창고로 흘러든다. 다섯 해역의 상관이 모두 당신의 깃발 아래 서 있는 지금, 사람들은 당신을 「바다의 거상」이라 부른다.',
          'The Royal Monopoly Charter gleams in the morning light over the Thames, its golden seal still warm. Silk and tea from East Asia, spices from the Indian Ocean, silver from the New World — all flow along four golden routes into the warehouses of London. With a branch office flying your flag in every sea, they call you the Merchant Prince of the Sea.') + '</p>' +
        '<div class="next"><div class="nh">' + T('기록', 'Record') + '</div><ul>' +
        '<li>' + T('왕실 독점 칙허장 매입 — 150,000 G', 'Royal Monopoly Charter purchased — 150,000 G') + '</li>' +
        '<li>' + T('5해역 상관 5 / 5 · 4대 대양 교역축 4 / 4', 'Branch offices 5 / 5 · golden trade axes 4 / 4') + '</li>' +
        '<li>' + T('총자산 ' + num(st.assets) + ' G · 해역 제압 ' + n + ' / 5', 'Total assets ' + num(st.assets) + ' G · seas held ' + n + ' / 5') + '</li>' +
        (tits.length ? '<li>' + T('칭호 ' + tits.join(' '), 'Titles ' + tits.join(' ')) + '</li>' : '') +
        '<li>' + T('엔딩 뒤에도 계속 자유 항해를 즐길 수 있습니다', 'keep sailing freely after the ending') + '</li>' +
        '</ul></div>' +
        '<div class="cr"><p>' + T('바다를 건너는 시간 · 자유 항해', 'Time to Cross the Sea · Free sail') + '</p>' +
        '<p class="cp">' + T(typeof M9_COPY !== 'undefined' ? M9_COPY : '© 2026 흑풍동자(wins1983). All rights reserved.', '© 2026 wins1983') + '</p></div>';
    /* 1.1.29 (#57) — 자유 항해 엔딩 후일담: 4단계(벗)가 된 주점 접객원의 한 줄을 기록에 잇는다 */
    try {
      const _he = (typeof hostessEndingLine === 'function') ? hostessEndingLine() : '';
      if (_he) html = html.replace('</ul></div>', '<li>' + _he + '</li></ul></div>');
    } catch (e) { }
    freeCgCardHTML({
      id: 'ending_' + kind, cg: kind === 'emperor' ? 'free_end_emperor' : (kind === 'explorer' ? 'free_end_explorer' : 'free_end_tycoon'), html: html,
      btn: T('계속 자유 항해하기', 'Keep sailing free'),
      titleBtn: T('타이틀로', 'To title'),
      onClose: () => { try { freeSave(); } catch (e) { } }
    });
  } catch (e) { }
}

/* =========================================================================
   6. 해역 패권 지도 시트
   ========================================================================= */
function freeBarHTML(pct, markPct) {
  const p = Math.max(0, Math.min(100, pct));
  return '<div class="frv-bar"><div class="frv-fill" style="width:' + p + '%"></div><div class="frv-mark"' + (markPct != null ? ' style="left:' + Math.max(0, Math.min(100, markPct)) + '%"' : '') + '></div></div>';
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
  const tot = freePortTotal(tid), own = freeOwnedCount(tid), maj = freeMajority(tid);
  const statusCls = out ? 'win' : (can ? 'open' : 'off');
  const statusTxt = out ? T('제압 완료', 'Held') : (can ? T('결전 가능', 'Duel ready') : T('미제압', 'Not held'));
  const cgSeen = !!(F && F.cgSeen && F.cgSeen[r.cg]);
  let act;
  if (out) act = '<div class="frv-go out">✓ ' + T('제압 완료 — 혜택 적용 중', 'Held — benefits active') + '</div>';
  else if (can) act = '<button type="button" class="frv-go on" data-frvgo="' + tid + '">⚔ ' + T('결전 도전 — ' + r.name.ko + ' 기함', 'Duel — ' + r.name.en + '’s flagship') + '</button>';
  else act = '<div class="frv-go dis">' + T('🔒 과반 ' + maj + '곳에서 결전 (지금 ' + own + '곳)', '🔒 Duel at ' + maj + ' of ' + tot + ' (now ' + own + ')') + '</div>';
  const rw = r.reward;
  const talkBtn = '<button type="button" class="frv-talk" data-frvtalk="' + tid + '">💬 ' + T('대화', 'Talk') + '</button>';
  const short = (typeof FREE_LINE_SHORT !== 'undefined' && FREE_LINE_SHORT[tid]) ? T(FREE_LINE_SHORT[tid].ko, FREE_LINE_SHORT[tid].en) : T(r.line.ko, r.line.en);
  const cgChip = (out || cgSeen) ? '<span class="cg">🖼 ' + T('제압 CG ✓ 확인', 'Conquest CG ✓ seen') + '</span>' : '';
  /* 1.1.18 — 항구 깃발 칩 [● 부산포] [○ 나가사키] [⚠ D-12 리스본] — 누르면 자동항해 */
  let chips = '';
  for (const p of freePortList(tid)) {
    const rec = freePortRecRO(p.id) || null;
    let cls = 'rival', ic = '○', nmTxt = T(p.name, p.en || p.name);
    if (out || (rec && rec.own)) { cls = 'own'; ic = '●'; }
    if (!out && rec && rec.warn) { cls = 'warn'; ic = '⚠'; nmTxt = 'D-' + Math.max(1, freeWarnDaysLeft(rec.warn)) + ' ' + nmTxt; }
    chips += '<button type="button" class="frpchip ' + cls + '" data-frvport="' + p.id + '" data-frpstatus="' + cls + '"><i class="ic">' + ic + '</i>' + nmTxt + '</button>';
  }
  const majPct = tot ? Math.round(maj / tot * 100) : 50;
  const partsTxt = out ? T('해역의 모든 항구 ' + tot + '곳에 내 깃발', 'All ' + tot + ' ports fly your flag')
    : (can ? T('깃발 ' + own + ' / ' + tot + ' — 과반 달성, 결전을 걸 수 있습니다', 'Flags ' + own + ' / ' + tot + ' — majority reached, call the duel')
           : T('깃발 ' + own + ' / ' + tot + '곳 · 과반 ' + maj + '까지 ' + Math.max(0, maj - own) + '곳', 'Flags ' + own + ' / ' + tot + ' · ' + Math.max(0, maj - own) + ' to the majority of ' + maj));
  const pctR = out ? T('제압 완료', 'Held') : T('과반 ' + maj + ' 결전 · 전 항구 ' + tot + ' 평화 퇴출', 'Duel at ' + maj + ' · Peace at ' + tot);
  const leadTxt = freeWarnPortOf(tid) ? T('⚠ 흔들리는 항구가 있습니다 — 15일 안에 방문·교역·투자로 방어하세요', '⚠ A port is wavering — visit, trade or invest within 15 days to defend it') : '';
  return '<div class="frv-card' + (out ? ' out' : '') + '">' +
    '<div class="frv-hd"><span class="frv-no">' + (FREE_TERR_BY_ID[tid] ? FREE_TERR_BY_ID[tid].n : '') + '</span>' +
      '<span class="frv-reg">' + T(r.reg.ko, r.reg.en) + '</span>' +
      '<span class="frv-badge ' + statusCls + '">' + statusTxt + '</span></div>' +
    '<div class="frv-top">' +
      '<div class="frv-ptbox"><canvas class="frv-pt" data-frvpt="' + r.pt + '" width="120" height="160"></canvas></div>' +
      '<div class="frv-info">' +
        '<div class="frv-who"><span class="frv-tier">' + T(r.tier.ko, r.tier.en) + ' · ' + '★'.repeat(r.stars) + '</span> ' +
        '<b class="frv-nm">' + T(r.name.ko, r.name.en) + '</b> <span class="frv-epi">' + T(r.epi.ko, r.epi.en) + '</span><br>' +
        '<span class="dim">' + T(r.house.ko, r.house.en) + '</span></div>' +
        '<div class="frv-hub">📍 ' + T('본거지: ' + r.hubName.ko + '항 · 해역 항구 ' + tot + '곳', r.hubName.en + ' harbour · ' + tot + ' harbours') + '</div>' +
        '<div class="frv-hub2">' + T('기함 ', 'Flagship ') + '<b>' + T(r.cls.ko + ' ' + r.flag.ko, r.cls.en + ' ' + r.flag.en) + '</b></div>' +
        '<div class="frv-hub2">' + T(r.fleet.ko, r.fleet.en) + '</div>' +
      '</div>' +
    '</div>' +
    freeBarHTML(out ? 100 : sh, majPct) +
    '<div class="frv-pct"><span>' + T('점유율', 'Share') + ' <b>' + (out ? 100 : sh) + '%</b></span>' +
    '<span>' + pctR + '</span></div>' +
    '<div class="frv-parts">' + partsTxt + '</div>' +
    '<div class="frv-chips">' + chips + '</div>' +
    (leadTxt ? '<div class="frv-parts" style="color:#ffb79e">' + leadTxt + '</div>' : '') +
    '<div class="frv-line">' + short + '</div>' +
    '<div class="frv-rew">' + T('보상', 'Reward') + ' <b>' + num(rw.gold) + ' G</b> · ' + T('명성', 'fame') + ' <b>+' + rw.fame + '</b><br>' +
    T('칭호', 'Title') + ' <b>' + T('「' + rw.title.ko + '」', '“' + rw.title.en + '”') + '</b></div>' +
    '<div class="frv-benlbl">' + T('제압 혜택', 'On conquest') + '</div>' +
    '<div class="frv-ben"><span>🛃 ' + T('관세 0%', 'tariff 0%') + '</span><span>📦 ' + T('특산 -10%', 'local −10%') + '</span><span>🛡 ' + T('안전 항로', 'safe lanes') + '</span>' + cgChip + '</div>' +
    '<div class="frv-acts">' + talkBtn + act + '</div></div>';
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
  h += '<div class="tt">🏆 ' + T('거상의 길', 'Merchant’s Path') + ' <span style="font-weight:700;color:#e2c07a;font-size:calc(var(--u)*19)">— ' + T('바다의 거상', 'Merchant Prince of the Sea') + '</span>' + (seen ? ' <span class="frv-cg on">✓ ' + T('확인', 'seen') + '</span>' : '') + '</div>';
  /* 1단계 — 5해역 상관 개설 */
  h += '<div class="row">' + T('1단계 · 5해역 상관 <b>' + st.branchCount + ' / 5</b>' + (st.branchCount >= 5 ? ' — 달성!' : ''), 'Step 1 · Branch offices <b>' + st.branchCount + ' / 5</b>' + (st.branchCount >= 5 ? ' — complete!' : '')) + '</div>';
  h += freeBarHTML(st.branchCount / st.branchTotal * 100);
  h += '<div class="frt-branches">' + FREE_ORDER.map(tid => '<span class="frt-bchip' + (st.branches[tid] ? ' on' : '') + '">' + (st.branches[tid] ? '● ' : '○ ') + T(FREE_BRANCH_SHORT[tid].ko, FREE_BRANCH_SHORT[tid].en) + '</span>').join('') + '</div>';
  h += '<div class="frt-ds">' + T('해역마다 내 깃발(●) 항구 1곳 이상 — 항구 칩을 눌러 투자·교역·의뢰로 깃발을 꽂으세요.', 'At least one port flying your flag (●) in each sea — tap a port chip and win it with investment, trade or a guild contract.') + '</div>';
  /* 2단계 — 4대 대양 교역축 */
  h += '<div class="row" style="margin-top:calc(var(--u)*11)">' + T('2단계 · 4대 대양 교역축 <b>' + st.axisCount + ' / 4</b>' + (st.axisCount >= 4 ? ' — 달성!' : ''), 'Step 2 · Golden trade axes <b>' + st.axisCount + ' / 4</b>' + (st.axisCount >= 4 ? ' — complete!' : '')) + '</div>';
  h += freeBarHTML(st.axisCount / st.axisTotal * 100);
  h += '<div class="frt-axes">';
  for (const ax of FREE_AXES) {
    const on = !!st.axes[ax.id];
    h += '<div class="frt-axis' + (on ? ' on' : '') + '">' +
      '<div class="hd"><span class="no">' + ax.mark + '</span>' + T(ax.name.ko, ax.name.en) + (on ? ' <span class="st">✓ ' + T('황금 항로 개통', 'Golden route open') + '</span>' : '') + '</div>' +
      '<div class="ds">' + T('추천 ' + ax.goodsTxt.ko + ' — ' + ax.desc.ko, ax.goodsTxt.en + ' — ' + ax.desc.en) + '</div>' +
      '</div>';
  }
  h += '</div>';
  /* 3단계 — 왕실 독점 칙허장 */
  h += '<div class="row" style="margin-top:calc(var(--u)*11)">' + T('3단계 · 왕실 독점 칙허장 <b>' + num(st.price) + ' G</b>', 'Step 3 · Royal Monopoly Charter <b>' + num(st.price) + ' G</b>') + '</div>';
  if (st.bought) {
    h += '<div class="frt-ds">' + T('✓ 매입 완료 — 런던 왕실 은행·알현실의 장부에 이름이 올랐습니다.', '✓ Purchased — your name is entered in the Royal Bank’s ledger in London.') + '</div>';
    h += '<button type="button" class="frv-go ghost" data-frcharter="cg">🖼 ' + T('왕실 독점 칙허장 CG 다시 보기', 'Replay the charter CG') + '</button>';
  } else if (st.unlocked) {
    h += '<div class="frt-ds">' + T('상관 5/5 · 교역축 4/4 완성 — 칙허장을 매입하면 「바다의 거상」 엔딩이 시작됩니다.', 'Branch offices 5/5 and axes 4/4 — buying the charter opens the “Merchant Prince of the Sea” ending.') + '</div>';
    h += '<button type="button" class="frv-go on" data-frcharter="1">👑 ' + T('왕실 독점 칙허장 매입 (150,000 G)', 'Buy the Charter (150,000 G)') + '</button>';
    h += '<div class="frt-ds">' + T('런던 왕실 은행·화이트홀 궁전 알현실에서도 매입할 수 있습니다.', 'Also available at London’s Royal Bank and the Whitehall audience hall.') + '</div>';
  } else {
    h += '<div class="frt-ds">' + T('상관 ' + st.branchCount + '/5 · 교역축 ' + st.axisCount + '/4 — 모두 완성하면 런던 왕실 은행·알현실에서 칙허장을 매입할 수 있습니다.', 'Offices ' + st.branchCount + '/5 · axes ' + st.axisCount + '/4 — complete them all to buy the charter at London’s Royal Bank or Audience Hall.') + '</div>';
    h += '<div class="frv-go dis">🔒 ' + T('상관 5/5 · 교역축 4/4 완성 후 해금', 'Locked until 5/5 offices and 4/4 axes') + '</div>';
  }
  if (seen) h += '<button type="button" class="frv-go on" data-frvend="tycoon">🏆 ' + T('바다의 거상 엔딩 다시 보기', 'Replay the Merchant Prince ending') + '</button>';
  h += '</div>';
  /* 1.1.5 — 탐험가의 길: 세계 발견록 5 / 5 → 「세계의 발견자」 엔딩 */
  const wn = (typeof wonderFoundCount === 'function') ? wonderFoundCount() : 0;
  const seenW = !!(F && F.endings && F.endings.explorer);
  h += '<div class="frv-tyco">';
  h += '<div class="tt">🧭 ' + T('세계의 발견자', 'Discoverer of the World') + (seenW ? ' <span class="frv-cg on">✓ ' + T('확인', 'seen') + '</span>' : '') + '</div>';
  h += '<div class="row">' + T('세계 발견록 <b>' + wn + ' / 5</b>' + (wn >= 5 ? ' — 달성!' : ''), 'World wonders <b>' + wn + ' / 5</b>' + (wn >= 5 ? ' — complete!' : '')) + '</div>';
  h += freeBarHTML(wn * 20);
  if (wn >= 5 || seenW) h += '<button type="button" class="frv-go on" data-frvend="explorer">🧭 ' + T(seenW ? '세계의 발견자 엔딩 다시 보기' : '세계의 발견자 엔딩 보기', seenW ? 'Replay the Discoverer ending' : 'View the Discoverer ending') + '</button>';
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
    let h = '<div class="frv-sum"><b>🏴 ' + T('해역 제압 ' + n + ' / 5', 'Seas held ' + n + ' / 5') +
      ' · ' + T('깃발 ' + FREE_ORDER.reduce((s, t) => s + freeOwnedCount(t), 0) + ' / ' + FREE_ORDER.reduce((s, t) => s + freePortTotal(t), 0), 'Flags ' + FREE_ORDER.reduce((s, t) => s + freeOwnedCount(t), 0) + ' / ' + FREE_ORDER.reduce((s, t) => s + freePortTotal(t), 0)) + '</b>' +
      (tits.length ? '<span class="sub tit">' + T('칭호 ', 'Titles ') + tits.join(' ') + '</span>' : '') +
      '<span class="sub">' + T('다섯 해역의 라이벌 상단이 바다를 나눠 가지고 있습니다. 항구마다 깃발을 꽂아 해역의 과반을 넘기면 결전, 전 항구를 채우면 평화 퇴출입니다. 항구 칩을 누르면 바로 그 항구로 자동항해합니다.',
        'Five rival houses divide these waters. Plant your flag in a majority of a sea’s ports to call the duel; fill every port to see them off in peace. Tap a port chip to auto-sail there at once.') + '</span>' +
      (!isFree ? '<span class="sub" style="color:#ffb07a">' + T('※ 해역 패권 다툼은 타이틀 → 자유 항해 모드에서 도전할 수 있습니다.', '※ The dominance contest is played in Free Sail mode.') + '</span>' : '') +
      '</div>';
    for (const tid of FREE_ORDER) h += freeRivalCardHTML(tid);
    h += freeTycoonBlockHTML();
    h += '<div class="frv-note">' + T('깃발 꽂는 법 — 중소항: 발전도 Lv.2 투자(2,000 G) · 누적 교역 3,000 G · 길드 의뢰 1건 중 하나. 대도시: Lv.3 투자(누적 10,000 G) 또는 Lv.2 투자 + 교역·의뢰 1회.<br>내 깃발 항구 혜택: 관세 0% · 매도 +3% · 보급 할인(중소 10% · 대도시 15%).<br>방어: 라이벌이 남은 해역에서 30일 넘게 발길이 끊기거나 결전에 지면 내 깃발 1곳이 15일 동안 흔들립니다(⚠ D-N). 기한 안에 방문·교역·투자하면 방어, 넘기면 빼앗깁니다. 제압한 해역은 영구히 안전합니다.',
      'Planting a flag — small ports: Lv.2 investment (2,000 G) · G 3,000 cumulative trade · one guild contract. Major ports: Lv.3 investment (G 10,000 total), or Lv.2 plus one trade or contract.<br>Your flag gives tariff 0% · sales +3% · supply discount (10% small · 15% major).<br>Defence: neglect a living rival’s sea for 30 days, or lose a duel, and one of your flags wavers for 15 days (⚠ D-N). Visit, trade or invest in time to hold it; otherwise it is lost. A sea you have taken is safe for good.') + '</div>';
    openSheet(T('해역 패권', 'Sea dominance'), h, [
      [T('🏛 세계 발견록', '🏛 World wonders'), () => { closeSheet(); setTimeout(() => { try { if (typeof wonderOpenCodex === 'function') wonderOpenCodex(); } catch (e) { } }, 150); }, 'ghost'],
      [T('닫기', 'Close'), closeSheet, 'ghost']]);
    const mb = document.querySelector('#modalBody'); if (mb) { mb.classList.add('up-sheet'); mb.classList.add('shmod'); }   /* 1.1.18 — 하단 고정 닫기 하나(우상단 X 중복 제거) */
    /* 1.1.3 — 카드 16비트 초상화(ptPaint) + 💬 대화 버튼 */
    document.querySelectorAll('#modalBody [data-frvpt]').forEach(cv => {
      try {
        const id = cv.getAttribute('data-frvpt');
        ptImg(id); ptPaint(cv, id);
        const im = PT.imgs[id];
        if (im && !im.complete) im.addEventListener('load', () => { try { ptPaint(cv, id); } catch (e) { } }, { once: true });
      } catch (e) { }
    });
    document.querySelectorAll('#modalBody [data-frvtalk]').forEach(el => {
      el.onclick = (ev) => { ev.stopPropagation(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation(); freeRivalNpcTalk(el.getAttribute('data-frvtalk'), true); };
    });
    document.querySelectorAll('#modalBody [data-frvgo]').forEach(el => {
      el.onclick = (ev) => { ev.stopPropagation(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation(); freeChallenge(el.getAttribute('data-frvgo')); };
    });
    document.querySelectorAll('#modalBody [data-frvend]').forEach(el => {
      el.onclick = (ev) => { ev.stopPropagation(); closeSheet(); const k = el.getAttribute('data-frvend'); setTimeout(() => { try { freeEnding(k); } catch (e) { } }, 160); };
    });
    /* 1.1.21 — 거상의 길 칙허장 바로가기 버튼(카드에서 매입 확인 시트 · CG 다시 보기) */
    document.querySelectorAll('#modalBody [data-frcharter]').forEach(el => {
      el.onclick = (ev) => {
        ev.stopPropagation(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
        const mode = el.getAttribute('data-frcharter');
        if (mode === 'cg') { try { closeSheet(); } catch (e) { } setTimeout(() => { try { freeCharterCard(); } catch (e) { } }, 150); }
        else { try { freeCharterSheet(); } catch (e) { } }
      };
    });
    /* 1.1.18 — 항구 깃발 칩: 누르면 바로 자동항해 (바다면 그 자리, 항구면 출항+자동항해 · 보급이 모자라면 「채우고 출항」 확인) */
    document.querySelectorAll('#modalBody [data-frvport]').forEach(el => {
      el.onclick = (ev) => {
        ev.stopPropagation(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
        const pid = el.getAttribute('data-frvport');
        const p = (typeof SEA !== 'undefined') ? SEA.ports.find(x => x.id === pid) : null; if (!p) return;
        try { closeSheet(); } catch (e) { }
        setTimeout(() => {
          try {
            if (typeof seaAutoSailAsk === 'function') seaAutoSailAsk(p);
            else if (typeof seaAutoSailGo === 'function') seaAutoSailGo(p);
          } catch (e) { }
        }, 150);
      };
    });
  } catch (e) { }
}

/* =========================================================================
   7. 결전 도전 → 라이벌 기함 해전
   ========================================================================= */
/* 1.1.3 — 결전 도전: 첫 도전이면 duel70 대면 컷씬(4~5줄) 뒤 결전 확인 시트 → 1.0.9 해전 */
function freeChallenge(tid) {
  try {
    if (!freeOn()) { toast(T('해역 패권 다툼은 자유 항해 모드에서 즐길 수 있습니다', 'The dominance contest is played in Free Sail mode'), 2200); return; }
    const r = FREE_RIVALS[tid]; if (!r) return;
    if (freeRivalOut(tid)) { toast(T('이미 제압한 해역입니다', 'This sea is already yours'), 1800); return; }
    if (!freeCanChallenge(tid)) { const _own = freeOwnedCount(tid), _maj = freeMajority(tid), _tot = freePortTotal(tid); toast(T('해역 항구 과반(' + _maj + ' / ' + _tot + '곳)에 깃발을 꽂아야 결전을 걸 수 있습니다 — 지금 ' + _own + '곳', 'Reach a majority of ports (' + _maj + ' of ' + _tot + ') before the decisive battle — now ' + _own), 2600); return; }
    const F = freeSt();
    const key = 'd70_' + tid;
    if (F.rv[key]) { freeChallengeSheet(tid); return; }
    F.rv[key] = 1; try { freeSave(); } catch (e) { }
    freeRivalTalk(tid, 'duel70', { endLabel: '⚔ ' + T('결전 준비', 'Prepare the duel'), onDone: () => freeChallengeSheet(tid) });
  } catch (e) { }
}
function freeChallengeSheet(tid) {
  try {
    if (!freeOn()) { toast(T('해역 패권 다툼은 자유 항해 모드에서 즐길 수 있습니다', 'The dominance contest is played in Free Sail mode'), 2200); return; }
    const r = FREE_RIVALS[tid]; if (!r) return;
    if (freeRivalOut(tid)) { toast(T('이미 제압한 해역입니다', 'This sea is already yours'), 1800); return; }
    if (!freeCanChallenge(tid)) { const _own = freeOwnedCount(tid), _maj = freeMajority(tid), _tot = freePortTotal(tid); toast(T('해역 항구 과반(' + _maj + ' / ' + _tot + '곳)에 깃발을 꽂아야 결전을 걸 수 있습니다 — 지금 ' + _own + '곳', 'Reach a majority of ports (' + _maj + ' of ' + _tot + ') before the decisive battle — now ' + _own), 2600); return; }
    const b = FREE_RIVAL_BAT[tid];
    const esc = (typeof fleetCompanions === 'function') ? fleetCompanions().length : 0;
    const clsN = (typeof shipClassName === 'function') ? shipClassName(shipClassNow()) : '캐러벨';
    const html = '<div class="frv-card out" style="margin-top:0">' +
      '<div class="frv-who"><b>' + T(r.house.ko + ' · ' + r.name.ko, r.house.en + ' · ' + r.name.en) + '</b> ' + T(r.epi.ko, r.epi.en) + '<br>' +
      T('기함', 'Flagship') + ' <b>' + T(r.cls.ko + ' ' + r.flag.ko, r.cls.en + ' ' + r.flag.en) + '</b><br>' +
      T('선체 ' + b.hull + ' · 선원 ' + b.crew + ' · 포문 ' + b.shots + '문 · ' + r.fleet.ko, 'Hull ' + b.hull + ' · crew ' + b.crew + ' · ' + b.shots + ' guns · ' + r.fleet.en) + '</div></div>' +
      '<p style="font-size:calc(var(--u)*20);color:#ebe0c4;line-height:1.55;text-align:left">' +
      T('내 기함 <b>' + clsN + '</b> · 선체 ' + Math.round(S.hull || 0) + ' / ' + (S.hullMax || 0) + ' · 선원 ' + Math.round(S.crew || 0) + '명 · 호위선 ' + esc + '척.<br>적의 다음 행동 예고를 읽고, 회피로 반격 기회를 만들거나 포격의 조준 타이밍을 노려 일제 정타를 꽂으세요.',
        'Your flagship <b>' + clsN + '</b> · hull ' + Math.round(S.hull || 0) + ' / ' + (S.hullMax || 0) + ' · crew ' + Math.round(S.crew || 0) + ' · escorts ' + esc + '.<br>Read the enemy telegraph, evade to earn a counter, and time your broadside for a perfect volley.') + '</p>' +
      '<div class="frv-note" style="margin-top:0">' + T('⚔ 승리하면 해역 제압 — 남은 항구까지 일괄 내 깃발이 되고 라이벌은 영구 퇴출, 제압 CG + 관세 면제 · 특산 -10% · 안전 항로.<br>패배해도 게임오버는 아닙니다 — 가까운 항구로 구조되어 다시 도전할 수 있고, 대신 내 깃발 1곳이 15일 동안 흔들립니다.',
        '⚔ Win: the sea is yours — every remaining port raises your flag, the rival leaves for good, conquest CG, customs waived · local goods −10% · safe lanes.<br>Defeat is not game over: a rescue ship carries you to the nearest port and you may try again — but one of your flags will waver for 15 days.') + '</div>';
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
    /* 2027-01-01 — 바다에서 자동항해 중 결전을 걸어도, 전투를 마치고 바다로 돌아오면
       자동항해 목적지와 배속이 그대로 이어지게 목적지를 기억해 둔다. */
    if (S.mode === 'sea' && typeof seaBattleKeepAuto === 'function') { try { seaBattleKeepAuto(); } catch (e0) { } }
    FREE.battleFrom = { tid: tid, sea: (S.mode === 'sea'), port: (typeof m9PortId === 'function') ? (m9PortId() || null) : null, mode: S.mode };
    FREE._rivalDone = null;
    fadeTo(() => {
      try { SCENES.battle.enter({ kind: 'rival_' + tid, rivalId: tid, alive: true }); }
      catch (e) { }
    });
    toast(T('⚔ 결전 — ' + r.cls.ko + ' ' + r.flag.ko + '가 포문을 열었습니다', '⚔ Decisive battle — ' + r.cls.en + ' ' + r.flag.en + ' opens all gunports'), 2400);
  } catch (e) { }
}

/* =========================================================================
   8. 자유 목표 배지 · 메뉴 상태 줄
   ========================================================================= */
function freeGoalLine() {
  if (!freeOn()) return '';
  const id = freeRoute();
  const fk = (v) => { v = Math.round(v || 0); return v >= 1000 ? ((Math.round(v / 100) / 10).toString().replace(/\.0$/, '') + 'k') : String(v); };
  if (id === 'merchant') {
    const st = freeTycoonStats();
    /* 1.1.21 — 거상의 길: 5해역 상관 · 4대 교역축 진행을 한 줄 배지로 */
    if (st.bought) return T('거상의 길 · 칙허장 보유', 'Merchant’s · Charter held');
    return T('거상의 길 · 상관 ' + st.branchCount + '/5 · 교역축 ' + st.axisCount + '/4', 'Merchant’s · ' + st.branchCount + '/5 · ' + st.axisCount + '/4');
  }
  if (id === 'explorer') {
    const wn = (typeof wonderFoundCount === 'function') ? wonderFoundCount() : 0;
    return T('탐험가의 길 · 세계 유적 ' + wn + ' / 5', 'Explorer’s · Wonders ' + wn + '/5');
  }
  const n = freeConqueredCount();
  return T('패왕의 길 · 해역 제압 ' + n + ' / 5', 'Conqueror’s · Seas ' + n + '/5');
}
function freeMenuStatusLine() {
  const F = freeStRO();
  const cfg = freeRouteCfg();
  const n = freeConqueredCount();
  const tits = (F && F.titles) ? F.titles.map(id => freeTitleName(id)).filter(Boolean).map(t => '「' + T(t.ko, t.en) + '」') : [];
  return '<p>' + T('인생 루트', 'Life route') + ' <b class="gold">' + cfg.icon + ' ' + T(cfg.ko, cfg.en) + '</b> — ' + T(cfg.goal.ko, cfg.goal.en) + '</p>' +
    '<p>' + T('해역 제압', 'Seas held') + ' <b class="gold">' + n + ' / 5</b>' +
    (tits.length ? ' · ' + T('칭호', 'Titles') + ' <b class="gold">' + tits.join(' ') + '</b>' : '') + '</p>';
}
function freeGoalBadge() {
  try {
    if (freeOn()) { if (Date.now() - (FREE._routeChk || 0) > 1200) { FREE._routeChk = Date.now(); freeRouteEndingCheck(); } try { freeAdvisorTick(); } catch (e) { } try { freePortBadgeTick(); } catch (e) { } }
    const el = document.getElementById('m9goal'); if (!el || !freeOn()) return;
    const cfg = freeRouteCfg();
    const tx = el.querySelector('.tx'); if (tx) tx.textContent = freeGoalLine();
    const ic = el.querySelector('.ic'); if (ic) ic.textContent = cfg.icon;
    const ar = el.querySelector('.ar'); if (ar) { ar.textContent = '›'; ar.style.transform = ''; }
    document.querySelectorAll('#m9goal .dst').forEach(e => e.remove());
    el.classList.remove('arrived');
    el.classList.add('free');   /* 1.1.10 — 자유 목표 배지는 폭을 제한해 우상단 Sail 표지와 겹치지 않게 */
    const m0 = S.mode || '';
    el.classList.toggle('sea', m0 === 'sea');
    el.classList.toggle('hidden', m0 === 'title' || m0 === 'battle' || /^ruin[123]$/.test(m0) || !!FREE.cardOpen);
    try { const tt = document.getElementById('toast'); if (tt) tt.classList.toggle('m9down', !el.classList.contains('hidden') && m0 !== 'sea'); } catch (e) { }
    if (el._freeBound !== 1) {
      el._freeBound = 1;
      el.onclick = (ev) => {
        ev.stopPropagation();
        try {
          if (!freeOn()) { m9Journal(); return; }
          /* 탐험가의 길은 목표 배지 → 세계 발견록, 거상·패왕은 해역 패권 지도(하단에 거상·발견자 엔딩 블록) */
          if (freeRoute() === 'explorer' && typeof wonderOpenCodex === 'function') wonderOpenCodex(); else freeOpenRivalsSheet();
        } catch (e) { }
      };
    }
  } catch (e) { }
}
setInterval(freeGoalBadge, 300);

/* =========================================================================
   8b. 1.1.18 — 항구 입항 배지 (#frpbadge: 내 깃발 / 라이벌 영향권 / 방어 필요 D-N)
   목표 배지(#m9goal) 바로 아래에 동적으로 붙여 절대 겹치지 않는다(한/영 공통).
   ========================================================================= */
function freePortBadgeEl() {
  try {
    let el = document.getElementById('frpbadge');
    if (!el) {
      el = document.createElement('div'); el.id = 'frpbadge'; el.className = 'hidden';
      el.innerHTML = '<i class="bi"></i><span class="bt"></span>';
      (document.getElementById('stage') || document.body).appendChild(el);
    }
    return el;
  } catch (e) { return null; }
}
function freePortSceneKey() {
  try {
    if (!freeOn()) return '';
    const m = S.mode || '';
    if (m === 'port' || m === 'plymouth' || m === 'm8port' || m === 'm8city') return (typeof m9PortId === 'function') ? (m9PortId() || '') : '';
  } catch (e) { }
  return '';
}
function freePortBadgeTick() {
  try {
    const el = freePortBadgeEl(); if (!el) return;
    if (!freeOn()) { el.classList.add('hidden'); FREE._portSeen = ''; return; }
    const m = S.mode || '';
    if (m === 'title' || m === 'battle' || m === 'sea') { FREE._portSeen = ''; el.classList.add('hidden'); return; }
    const pid = freePortSceneKey();
    if (!pid) { FREE._portSeen = ''; el.classList.add('hidden'); return; }
    if (FREE._portSeen !== pid) { FREE._portSeen = pid; try { freePortVisit(pid); } catch (e) { } }
    const st = freePortStatus(pid);
    if (!st) { el.classList.add('hidden'); return; }
    const en = (typeof LANG !== 'undefined' && LANG === 'en');
    const bi = el.querySelector('.bi'), bt = el.querySelector('.bt');
    let cls = 'own', ic = '●', tx = en ? 'Your flag' : '내 깃발';
    if (st === 'warn') {
      const r = freePortRecRO(pid); const left = r && r.warn ? Math.max(1, freeWarnDaysLeft(r.warn)) : 1;
      cls = 'warn'; ic = '⚠'; tx = en ? ('Defend · D-' + left) : ('방어 필요 · D-' + left);
    } else if (st === 'rival') { cls = 'rival'; ic = '○'; tx = en ? 'Rival waters' : '라이벌 영향권'; }
    el.className = cls;
    if (bi) bi.textContent = ic;
    if (bt) bt.textContent = tx;
    /* 목표 배지(#m9goal) 바로 아래에 붙여 절대 겹치지 않게 (한/영·글자 크기 무관) */
    try {
      const gb = document.getElementById('m9goal');
      if (gb && !gb.classList.contains('hidden')) {
        const r = gb.getBoundingClientRect();
        /* 1.1.29 (#41) — 요소는 #stage 기준 절대 위치다. 데스크톱에서 게임이 가운데 정렬되면
           뷰포트 좌표를 그대로 넣어 화면 밖으로 밀리던 것(「라이벌 영향권」 잘림) 수정 */
        const st = (typeof stageEl !== 'undefined' && stageEl) ? stageEl.getBoundingClientRect() : { left: 0, top: 0 };
        const uu = parseFloat(st.width) / 720 || 0.55;
        el.style.left = Math.max(4, Math.round(r.left - st.left)) + 'px';
        el.style.top = Math.round(r.bottom - st.top + uu * 7) + 'px';
      } else { el.style.left = ''; el.style.top = ''; }
    } catch (e) { }
  } catch (e) { }
}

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
      route: freeRoute(),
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
        upMkt: { hist: S.mktHist, move: S.mktMove, tax: S.portTax },
        /* 1.1.8 — 7대 권역 은행 통합 계좌(대출·예금) — 자유 저장(cac.freeSave)에만 독립 기록 */
        bank: S.bank || null,
        /* 1.1.9 — 7대 권역 창고(S.wh) · 런던 왕실 항차 보험(S.ins) — 자유 저장(cac.freeSave)에만 독립 기록 */
        wh: S.wh || null,
        ins: S.ins || null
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
    /* 1.1.8 — 7대 권역 은행 계좌 복원(없으면 초기화 — 스토리 저장 침범 0) */
    S.bank = (s.bank && typeof s.bank === 'object') ? s.bank : null;
    if (typeof bankEnsure === 'function') { try { bankEnsure(); } catch (e) { } }
    /* 1.1.9 — 7대 권역 창고·항차 보험 복원(없으면 초기화 — 스토리 저장 침범 0) */
    S.wh = (s.wh && typeof s.wh === 'object') ? s.wh : null;
    if (typeof whEnsure === 'function') { try { whEnsure(); } catch (e) { } }
    S.ins = (s.ins && typeof s.ins === 'object') ? s.ins : null;
    if (typeof insEnsure === 'function') { try { insEnsure(); } catch (e) { } }
    if (s.flags) S.flags = s.flags;
    if (!S.cargo) S.cargo = {};
    try { if (Array.isArray(s.seenPorts) && typeof SEA !== 'undefined' && SEA.ports) { const m = {}; for (const id of s.seenPorts) m[id] = 1; for (const p of SEA.ports) if (m[p.id]) p.seen = true; SEA.discovered = SEA.ports.filter(p => p.seen).length; } } catch (e) { }
    try { if (typeof upEnsure === 'function') upEnsure(); } catch (e) { }
    try { trInit(); } catch (e) { }
    S.gameMode = 'free';
    S.free = d.free || {};
    /* 1.1.5 — 루트 없는 옛 자유 저장은 'conqueror' 로 폴백 */
    S.freeRoute = freeRouteNorm(d.route || (d.free && d.free.route));
    S.free.route = S.freeRoute;   /* 1.1.29 (#14) — 저장본과 화면 표기가 갈리지 않도록 두 곳을 같이 맞춘다 */
    freeSt();
    /* 1.1.18 — 기존 세이브 호환(이미 조건을 채운 항구·제압한 해역 → 내 깃발) + 지난 유예/방치 판정 */
    try { freePortsMigrate(); } catch (e) { }
    try { FREE._portSeen = ''; } catch (e) { }
    try { freeDefenseDayTick(); } catch (e) { }
    /* 1.1.6 — 부관 없는(crewList 가 빈) 기존 자유 저장도 루트 부관 1명이 조용히 자동 합류·탑승 (1회) */
    try { freeEnsureRouteCrew(S.freeRoute); } catch (e) { }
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
function freeStart(hero, port, route) {
  const rt = freeRouteNorm(route);
  try {
    if (typeof m9ResetRun === 'function') m9ResetRun();   /* 모든 상태 초기화 (M9.started 는 아래에서 끈다) */
  } catch (e) { }
  try {
    M9.started = false; M9.on = false; M9.awaitBattle = null; M9.dv = null; M9.steps = []; M9.obj = null; M9.seen = {};
    M9.hero = (hero === 'evelyn') ? 'evelyn' : 'edward';
    try { localStorage.setItem('cac.m9hero', M9.hero); } catch (e) { }
  } catch (e) { }
  S.gameMode = 'free';
  S.freeRoute = rt;   /* 1.1.5 — 인생 루트(merchant · conqueror · explorer) */
  S.free = { v: 1, pts: {}, out: {}, tradeAcc: {}, cgSeen: {}, endings: {}, titles: [], rv: {}, ports: {}, terrLast: {}, tycoon: { axes: {}, charter: 0 }, route: rt, hero: ((typeof M9 !== 'undefined' && M9 && M9.hero) || 'edward'), startPort: port || 'london', born: Date.now() };
  /* 1.1.1 — 세계 유적 발견 기록(S.wonders)도 새 자유 항해에서 초기화 */
  try { delete S.wonders; } catch (e) { S.wonders = null; }
  freeSt();
  FREE._portSeen = '';
  /* 1.1.6 — 루트별 시작 부관 1명 무료 합류·탑승 (S.crewList · S.crewAboard) */
  try { freeEnsureRouteCrew(rt); } catch (e) { }
  /* 자유 항해 시작 자금 · 보급 · 모든 항구 개방 (1.1.5 — 루트별 시작 보너스) */
  S.gold = 12000 + (rt === 'merchant' ? 5000 : 0);
  S.food = 80; S.water = 90;
  if (rt === 'explorer') { try { S.food = (typeof foodMax === 'function') ? foodMax() : 100; S.water = (typeof waterMax === 'function') ? waterMax() : 100; } catch (e) { } }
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
  try { frvPreloadOfficers(); } catch (e) { }   /* 1.1.10 — 브리핑 카드 열기 전에 부관 초상화 프리로드 */
  fadeTo(() => {
    freeEnterPort(pid);
    setTimeout(() => { try { freeSave(); } catch (e) { } }, 300);
    setTimeout(() => { try { freeShowIntro(); } catch (e) { } }, 650);
  });
}
function freeShowIntro() {
  /* 1.1.7 — 빽빽한 설명 팝업 대신, 루트 부관이 #frvd 대화 상자로 직접 3마디 브리핑
     1.1.8 — #frvd 가 하단 카드가 되어 뒤 항구맵이 그대로 보이므로, 항구 그림이 실제로 그려진 뒤에 띄운다 */
  const go = () => { try { freeAdvisorIntro(freeRoute()); } catch (e) { } };
  let tries = 0;
  const ready = () => {
    try {
      const m = (typeof S !== 'undefined' && S && S.mode) || '';
      if (m === 'port' && typeof ARTZ !== 'undefined' && typeof IMG !== 'undefined') {
        return ARTZ.some(a => { const im = IMG[a.key]; return !!(im && im.complete && im.naturalWidth > 0); });
      }
      if (m === 'm8city' && typeof M8C !== 'undefined' && M8C.id) {
        const im = IMG['bg.city_' + M8C.id]; return !!(im && im.complete && im.naturalWidth > 0);
      }
      return true;
    } catch (e) { return true; }
  };
  const tick = () => {
    if (ready() || ++tries > 45) {
      const r = () => { try { requestAnimationFrame(() => requestAnimationFrame(go)); } catch (e) { go(); } };
      r(); return;
    }
    setTimeout(tick, 120);
  };
  tick();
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
  const stTxt = si ? T('저장 <b>' + m9SaveSceneName(si.d) + '</b> · ' + si.when + ' — 시작하면 이 스토리 저장만 새로 씁니다.', 'Saved <b>' + m9SaveSceneName(si.d) + '</b> · ' + si.when + ' — starting overwrites this story save only.') : T('저장된 스토리 없음 — 시작해도 자유 항해 저장은 그대로입니다.', 'No story save — your free voyage save stays untouched.');
  const frTxt = fi ? T('저장 <b>' + freeWhereTxt(fi.d) + '</b> · ' + fi.when + ' — 시작하면 이 자유 항해 저장만 새로 씁니다.', 'Saved <b>' + freeWhereTxt(fi.d) + '</b> · ' + fi.when + ' — starting overwrites this free voyage save only.') : T('저장된 자유 항해 없음 — 시작해도 스토리 저장은 그대로입니다.', 'No free voyage — your story save stays untouched.');
  return '<div class="frm-pick">' +
    '<button type="button" class="frm-mode" data-frmmode="story">' +
    '<span class="hd"><span class="ic">📖</span><span class="tt">' + T('스토리 모드', 'Story mode') + '</span><span class="tag">' + T('115씬', '115 scenes') + '</span></span>' +
    '<span class="sb">' + T('「일곱 개의 거울」 — 1부~4부 대항해 서사. 에드워드 / 에블린으로 플리머스의 빚에서 시작합니다.', '“Seven Mirrors” — the four-part voyage. Begin in Plymouth’s debt as Edward or Evelyn.') + '</span>' +
    '<span class="sv">' + T('저장 슬롯 ', 'Save slot ') + '<b>' + T('스토리 전용', 'story only') + '</b><br>' + stTxt + '</span></button>' +
    '<button type="button" class="frm-mode free" data-frmmode="free">' +
    '<span class="hd"><span class="ic">🏴</span><span class="tt">' + T('자유 항해 모드', 'Free Sail mode') + '</span><span class="tag">' + T('5해역 패권', '5 rival seas') + '</span></span>' +
    '<span class="sb">' + T('다섯 해역의 라이벌 상단과 패권 다툼 — 인생 루트 3종(거상·패왕·탐험가) · 항구 투자·교역·수배서·결전 해전·5대 세계 유적·자유 엔딩 3종.', 'Contest the five rival companies — three life routes (Merchant · Conqueror · Explorer), port investment, trade, bounties, flagship duels, five world wonders and three free endings.') + '</span>' +
    '<span class="sv">' + T('저장 슬롯 ', 'Save slot ') + '<b>' + T('자유 항해 전용', 'free sail only') + '</b><br>' + frTxt + '</span></button>' +
    '</div>' +
    '<div class="frm-note">' + T('두 모드의 저장은 완전히 분리되어 있습니다 — 서로 덮어쓰지 않습니다.', 'The two modes save separately and never overwrite each other.') + '</div>';
}
function freeOpenModePicker() {
  try { frvPreloadOfficers(); } catch (e) { }   /* 1.1.10 — 부관 초상화 미리 받기 */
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
  try { frvPreloadOfficers(); } catch (e) { }   /* 1.1.10 — 루트 선택 화면이 열릴 때 beatrice·tom·martin 초상화 프리로드 */
  const sel = { hero: ((typeof M9 !== 'undefined' && M9 && M9.hero) === 'evelyn') ? 'evelyn' : 'edward', port: 'london',
    route: freeRouteNorm((typeof S !== 'undefined' && S && S.freeRoute) || 'conqueror') };
  const fi = freeSaveInfo();
  /* 1.1.7 — 루트 카드 2줄(감성 1줄 + 부관·핵심 효과 1줄) · 중복 태그 배지/목표 숫자/엔딩 줄 제거 */
  const routeCards = () => FREE_ROUTE_IDS.map(id => {
    const c = FREE_ROUTES[id];
    return '<button type="button" class="frm-route' + (sel.route === id ? ' on' : '') + '" data-frroute="' + id + '">' +
      '<span class="rt-hd"><span class="rt-ic">' + c.icon + '</span><span class="rt-nm">' + T(c.ko, c.en) + '</span></span>' +
      '<span class="rt-fl">' + T(c.flavor.ko, c.flavor.en) + '</span>' +
      '<span class="rt-sub">' + T(c.sub.ko, c.sub.en) + '</span></button>';
  }).join('');
  const html = () =>
    '<div class="frm-sec">' + T('인생 루트', 'Life route') + '</div>' +
    '<div class="frm-routes">' + routeCards() + '</div>' +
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
    /* 1.1.7 — 개발자 용어 제거: 하단 안내 딱 1줄 */
    '<div class="frm-note">' + T('스토리와 별도 슬롯에 저장 · 모든 항구 개방', 'Saved separately from Story Mode · All ports open') + '</div>' +
    (fi ? '<div class="frm-note warn">' + T('지금의 자유 항해 저장(' + freeWhereTxt(fi.d) + ' · ' + fi.when + ')은 새 자유 항해를 시작하면 덮어써집니다. 스토리 저장은 그대로입니다.', 'Your current free voyage save (' + freeWhereTxt(fi.d) + ' · ' + fi.when + ') will be overwritten by a new free voyage. Your story save is untouched.') + '</div>' : '');
  const bind = () => {
    document.querySelectorAll('#modalBody [data-frroute]').forEach(el => el.onclick = (ev) => {
      ev.stopPropagation(); sel.route = freeRouteNorm(el.getAttribute('data-frroute'));
      document.querySelectorAll('#modalBody [data-frroute]').forEach(q => q.classList.toggle('on', q.getAttribute('data-frroute') === sel.route));
    });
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
    [T('🏴 자유 항해 시작', '🏴 Set sail free'), () => { closeSheet(); setTimeout(() => { try { freeStart(sel.hero, sel.port, sel.route); } catch (e) { } }, 80); }, 'primary'],
    [T('닫기', 'Close'), closeSheet, 'ghost']
  ]);
  bind();
  const mb = document.querySelector('#modalBody');
  if (mb) { mb.classList.add('up-sheet'); mb.classList.add('shmod'); }   /* 1.1.5 — 하단 고정 바(시작·닫기) */
}
function freeOpenContinuePicker() {
  const si = m9SaveInfo(), fi = freeSaveInfo();
  const html = '<div class="frm-pick">' +
    (si ? '<button type="button" class="frm-mode" data-frcont="story"><span class="hd"><span class="ic">📖</span><span class="tt">' + T('스토리 저장', 'Story save') + '</span><span class="tag">' + T('스토리 모드', 'Story') + '</span></span>' +
      '<span class="sb">' + T(m9SaveSceneName(si.d) + ' · ' + si.when, m9SaveSceneName(si.d) + ' · ' + si.when) + '</span></button>' : '') +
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
/* 1.1.29 Phase5(사용자 지시 #4) — 타이틀 기본 화면은 저장 카드 없이 깔끔하게(새 항해 시작·이어서 하기·챕터 선택).
   「이어서 하기」를 누르면 저장 슬롯 카드(스토리/자유)가 담긴 팝업(#tsavePop)이 열리고, 카드를 누르면 바로 이어한다. */
function tsaveCardHTML(kind, icon, name, sub, when) {
  return '<button type="button" class="tsvcard ' + kind + '" data-tsave="' + kind + '">' +
    '<span class="ic">' + icon + '</span><span class="tx"><b>' + name + '</b><small>' + sub + '</small><i>' + when + '</i></span>' +
    '<span class="go">' + T('이어하기 ›', 'Resume ›') + '</span></button>';
}
function tsavePopEl() {
  let el = document.getElementById('tsavePop');
  if (el) return el;
  const tt = document.getElementById('title'); if (!tt) return null;
  el = document.createElement('div'); el.id = 'tsavePop'; el.className = 'hidden';
  el.innerHTML = '<div class="tsp-box"><button type="button" class="tsp-x" id="tSavePopX" aria-label="닫기">×</button>' +
    '<div class="tsp-hd">' + T('이어서 하기', 'Continue') + '</div><div class="tsp-list" id="tSavePopList"></div>' +
    '<div class="tsp-note">' + T('이어할 저장을 고르세요 · 두 저장은 따로 보관됩니다', 'Pick a save to resume · the two saves are kept apart') + '</div></div>';
  tt.appendChild(el);
  el.addEventListener('click', (ev) => { if (ev.target === el) tsavePopClose(); });
  const x = el.querySelector('#tSavePopX'); if (x) x.onclick = (ev) => { ev.stopPropagation(); tsavePopClose(); };
  const list = el.querySelector('#tSavePopList');
  list.addEventListener('click', (ev) => {
    const b = ev.target && ev.target.closest ? ev.target.closest('[data-tsave]') : null;
    if (!b) return;
    ev.stopPropagation();
    const k = b.getAttribute('data-tsave');
    try { sfx('click', .3); } catch (e) { }
    tsavePopClose();
    setTimeout(() => { try { if (k === 'story') m9Continue(); else if (k === 'free') freeContinue(); } catch (e) { } }, 60);
  });
  return el;
}
function tsavePopClose() { const el = document.getElementById('tsavePop'); if (el) el.classList.add('hidden'); }
function tsavePopOpen() {
  const si = (typeof m9SaveInfo === 'function') ? m9SaveInfo() : null;
  const fi = freeSaveInfo();
  if (!si && !fi) { toast(T('저장된 항해가 없습니다 — 새 항해를 시작합니다', 'No saved voyage — starting anew'), 2200); return false; }
  const el = tsavePopEl(); if (!el) return false;
  const list = el.querySelector('#tSavePopList');
  let h = '';
  if (si) h += tsaveCardHTML('story', '📖', T('스토리', 'Story'), m9SaveSceneName(si.d), si.when);
  if (fi) h += tsaveCardHTML('free', '🏴', T('자유 항해', 'Free sail'), T(freeWhereTxt(fi.d) + ' · 해역 제압 ' + freeConqueredCountIn(fi.d) + ' / 5', freeWhereTxt(fi.d) + ' · seas held ' + freeConqueredCountIn(fi.d) + ' / 5'), fi.when);
  list.innerHTML = h;
  el.classList.remove('hidden');
  try { sfx('click', .25); } catch (e) { }
  return true;
}
window.tsavePopOpen = tsavePopOpen; window.tsavePopClose = tsavePopClose;
function freeTitleContinue() {
  /* 1.1.29 Phase5(사용자 지시 #4) — 「이어서 하기」 = 저장 슬롯 카드 팝업을 연다(가장 최근 저장을 조용히 이어하지 않는다) */
  tsavePopOpen();
}
function freeUpdateTitleSaveStat() {
  try {
    const el = document.getElementById('tSaveStat'); if (!el) return;
    const tt = document.getElementById('title'); if (tt && tt.classList.contains('hidden')) return;
    const si = (typeof m9SaveInfo === 'function') ? m9SaveInfo() : null;
    const fi = freeSaveInfo();
    /* 1.1.29 Phase5(사용자 지시 #4) — 타이틀 기본 화면에는 저장 카드를 꺼내 두지 않는다(팝업에서만). */
    if (el._h !== '') { el._h = ''; el.innerHTML = ''; el.classList.remove('has'); }
    const bc = document.getElementById('btnCont'); if (bc) bc.style.display = (si || fi) ? '' : 'none';
    if (!si && !fi) tsavePopClose();
  } catch (e) { }
}
setInterval(freeUpdateTitleSaveStat, 900);
/* 부트 시 타이틀 버튼 재연결 — 새 항해 시작 → 모드 선택(스토리/자유) · 이어서 하기 → 저장 선택 */
function freeBindTitle() {
  try {
    const bs = document.getElementById('btnStart'); if (bs) bs.onclick = freeTitleStart;
    const bc = document.getElementById('btnCont'); if (bc) bc.onclick = freeTitleContinue;
    const el = document.getElementById('tSaveStat');
    if (el && !el._bound) {
      el._bound = 1;
      el.addEventListener('click', (ev) => {
        const b = ev.target && ev.target.closest ? ev.target.closest('[data-tsave]') : null;
        if (!b) return;
        ev.stopPropagation();
        const k = b.getAttribute('data-tsave');
        try { sfx('click', .3); } catch (e) { }
        if (k === 'story') m9Continue(); else if (k === 'free') freeContinue();
      });
    }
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
   10b. 라이벌 6단계 대사 (1명당 6장면 × 5명 = 30장면 · 한/영) + 전용 대화 모달
        + 5개 본거지 항구 도트 NPC(`!`) 직접 대면   — 1.1.3
   · first(첫 대면) · warn35(35% 돌파 견제) · duel70(70% 결전 직전 컷씬)
     · win(결전 승리) · peace100(100% 평화 퇴출) · lose(결전 패배)
   · w: 'r' 라이벌 · 'h' 주인공 · 'n' 나레이션
   ========================================================================= */
const FREE_RIVAL_TALK = {
  /* 1.1.22 — 5인 30장면 대사 톤업: 번역투를 걷어 내고, 소리 내어 말해도 자연스러운 사극풍 대사로!
     한스=노련한 북해 뱃사람의 직설적 하오체 / 비앙카=도도한 베네치아 귀부인의 정중한 존댓말 / 코피=호탕한 하게체 / 진명=절제된 격식체 / 카르멘=도발적 반말 */
  europe: {
    first: [
      { w: 'r', ko: '북해에 낯선 돛이 뜨면 보통은 그냥 지나치지 않소. 요즘은 함부르크 부두마다 자네 이름으로 시끄럽더군.', en: 'When a strange sail rises in the North Sea, I seldom just let it pass. Lately every Hamburg quay is loud with your name.' },
      { w: 'h', ko: '푸른 나침반 상단의 한스 베버 선장. 북해 항로를 나눠 가진 분으로 들었습니다.', en: 'Captain Hans Weber of the Blue Compass Company. They say you hold a share of the North Sea lanes.' },
      { w: 'r', ko: '나눠 가졌다고? 허. 바람은 누구의 것도 아니지. 그 바람을 누가 더 오래 버티느냐 — 그게 전부요.', en: 'A share? Hah. No man owns the wind. Who can stand it longer — that is the whole of it.' },
      { w: 'r', ko: '북풍의 서약이 지켜보고 있소. 내 바다에서 장사하겠거든, 내 방식부터 배워 오시오.', en: 'The Northwind Oath is watching. If you mean to trade in my waters, come learn my way of it first.' }
    ],
    warn35: [
      { w: 'r', ko: '자네 이름이 함부르크 창고에도, 뤼베크 계단에도 이미 붙었더군. 빠르긴 빠르오.', en: 'Your name is already up in the Hamburg warehouses and on the Lübeck stairs. Quick work, I will grant you.' },
      { w: 'r', ko: '북해는 넓지 않소. 안개가 걷히면 누가 어디에 서 있는지 다 보이는 바다야.', en: 'The North Sea is not so wide. When the fog lifts, a man sees exactly who stands where.' },
      { w: 'r', ko: '한 번만 더 내 항로를 건드리면, 그다음 인사는 나침반이 아니라 포문으로 하겠소.', en: 'Touch my lanes one more time, and my next greeting comes from the gunports, not a compass.' }
    ],
    duel70: [
      { w: 'r', ko: '끝내 여기까지 왔군. 자네 깃발이 내 북해의 반을 가리고 있소.', en: 'So you have come this far after all. Your colours now cover half my North Sea.' },
      { w: 'h', ko: '물러설 생각은 없습니다. 이 바다의 몫은 직접 겨루어 정하죠.', en: 'I have no intention of backing down. Let us settle this sea’s share face to face.' },
      { w: 'r', ko: '좋아. 나는 서른 해 동안 이 바다에서 서약을 지켜 왔소. 오늘 그 서약이 얼마짜리인지 보여 주겠소.', en: 'Good. I have kept my oath on this water for thirty years. Today I will show you what it is worth.' },
      { w: 'r', ko: '「북풍의 서약」, 돛을 올려라! 북해가 누구 편인지 가려 보자!', en: 'Northwind Oath — make sail! Let the North Sea show whose side it takes!' }
    ],
    win: [
      { w: 'r', ko: '…부러진 돛대를 붙들고 서 있게 될 줄은 몰랐군. 자네 포문이 내 서약을 이겼소.', en: '…I did not think I would end up clutching a splintered mast. Your guns have beaten my oath.' },
      { w: 'h', ko: '좋은 승부였습니다, 선장님.', en: 'That was a fine fight, Captain.' },
      { w: 'r', ko: '북해는 자네 것이오. 다만 안개는 배신하는 법이 없지. 나보다 오래 버텨 보시오.', en: 'The North Sea is yours. The fog never betrays a man — see if you can hold it longer than I did.' },
      { w: 'n', ko: '「북풍의 서약」이 붉은 깃을 내리자, 푸른 나침반의 깃발이 안개 속으로 사라졌다.', en: '“Northwind Oath” strikes her colours, and the Blue Compass banner fades into the fog.' }
    ],
    peace100: [
      { w: 'r', ko: '함부르크 창고도, 베르겐의 대구도 이제 전부 자네 나침반을 가리키더군. 백 번을 세어 봐도 마찬가지요.', en: 'The Hamburg warehouses, the Bergen cod — all of it points to your compass now. I counted a hundred times.' },
      { w: 'h', ko: '싸우지 않고 끝내고 싶었습니다. 선장님은 북해에 남으셔도 됩니다.', en: 'I hoped to end this without a fight. You need not leave the North Sea, Captain.' },
      { w: 'r', ko: '아니, 서약은 서약이오. 상단 깃발은 내가 접겠소. 대신 이 바다를 — 늙은 선장이 나침반을 아끼듯 아껴 주시오.', en: 'No. An oath is an oath. I will fold the company’s banner myself — only keep this sea the way an old captain keeps his compass.' },
      { w: 'n', ko: '한스 베버가 「북풍의 서약」의 깃발을 접고 함부르크의 안개 속으로 조용히 물러났다.', en: 'Hans Weber folds the banner of “Northwind Oath” and slips quietly away into the Hamburg fog.' }
    ],
    lose: [
      { w: 'r', ko: '훌륭한 포격이었소. 다만 북해에서 내 서약을 꺾으려면 서른 해는 더 항해해야 할 것이오.', en: 'A fine broadside. But to break my oath in the North Sea, you will need thirty more years of sailing.' },
      { w: 'h', ko: '…배를 고쳐 다시 오겠습니다. 그때 서약을 듣겠습니다.', en: '…I will mend my ship and come back. Then you can tell me about your oath.' }
    ]
  },
  med: {
    first: [
      { w: 'r', ko: '베네치아의 다리 위에서 당신 이야기를 들었어요. 「바다의 몫을 정직하게 세는 선장」이라고요.', en: 'I heard of you on a bridge in Venice. “A captain who counts their share of the sea honestly,” they said.' },
      { w: 'h', ko: '황금 저울 상단의 비앙카 로시. 지중해의 시세를 쥔 분으로 들었습니다.', en: 'Bianca Rossi of the Golden Scale Company — they say the Mediterranean’s prices move at your nod.' },
      { w: 'r', ko: '시세를 정하는 건 아니에요. 값이 붙는 것과, 값으로 못 재는 것을 가려내는 거지요. …당신이 올린 건 아직 가볍네요.', en: 'I do not set prices. I tell what can be priced and what cannot. …What you have put on is still light.' },
      { w: 'r', ko: '좋아요. 이 바다에서 내 저울과 견줄 만한 배를 만들 수 있는지, 두고 보죠.', en: 'Very well. Let us see whether you can build a ship that balances my scales.' }
    ],
    warn35: [
      { w: 'r', ko: '제노바 창고에서도, 이스탄불 시장에서도 요즘 당신 이름이 먼저 오르내리더군요. 제 몫이 자꾸 얇아져서 말이에요.', en: 'In Genoa’s warehouses and Istanbul’s bazaar your name comes up first these days. My share is growing thin because of it.' },
      { w: 'r', ko: '세금은 정직하지만, 세금을 매기는 사람은 정직할 필요가 없지요. 다음에는 좀 아프게 매겨 드릴게요.', en: 'A tax is honest; the one who sets it need not be. Next time I will set yours a little more painfully.' }
    ],
    duel70: [
      { w: 'r', ko: '드디어 저울이 당신 쪽으로 기울었군요. 이대로 두면 베네치아에서도 내 이름보다 당신 이름이 먼저 불릴 텐데요.', en: 'At last the scales have tipped your way. Left like this, Venice will call your name before mine.' },
      { w: 'h', ko: '당신이 매긴 값이라면 오늘 치르겠습니다.', en: 'If that is the price you have set, I will pay it today.' },
      { w: 'r', ko: '값은 금화가 아니에요, 선장. 이 바다에서 누가 더 무거운가 — 저울이 묻는 건 그것뿐이지요.', en: 'The price is not gold, Captain. Who weighs heavier on this sea — that is all the scales ask.' },
      { w: 'r', ko: '「금빛 저울」, 포문을 열어라! 베네치아의 계산은 한 번도 틀린 적이 없어요.', en: 'Golden Scale — open the gunports! Venice’s arithmetic has never once been wrong.' }
    ],
    win: [
      { w: 'r', ko: '…금빛 저울이 이렇게 기울어 본 건 처음이에요. 선장, 당신은 계산 밖의 걸 가지고 있군요.', en: '…The Golden Scale has never tipped like this. Captain, you have something beyond arithmetic.' },
      { w: 'h', ko: '저울은 정직하다고 하셨지요. 오늘은 제 쪽이 무거웠습니다.', en: 'You said the scale is honest. Today mine was the heavier pan.' },
      { w: 'r', ko: '지중해의 몫은 가져가세요. 다만 기억하세요 — 저울은 언제든 다시 기울 수 있다는 것을.', en: 'Take the Mediterranean’s share. But remember — the scales can tip again at any hour.' },
      { w: 'n', ko: '비앙카가 금빛 저울을 내려놓았다. 찢긴 돛과 함께 황금 저울 상단의 깃발이 물 위로 내려앉았다.', en: 'Bianca sets down her golden scales. With her tattered sails, the banner of the Golden Scale sinks onto the water.' }
    ],
    peace100: [
      { w: 'r', ko: '백 번을 세어 봤어요. 제노바도, 베네치아도, 이스탄불도 — 이제 이 바다의 값은 당신이 매기더군요.', en: 'I counted a hundred times. Genoa, Venice, Istanbul — you set the price of this sea now.' },
      { w: 'h', ko: '싸우지 않고 끝나서 다행입니다, 비앙카. 저울 앞에서도 부끄럼 없는 거래였습니다.', en: 'I am glad it ended without a fight, Bianca. Nothing to be ashamed of before the scales.' },
      { w: 'r', ko: '정직한 거래라… 좋아요, 상단 깃발은 접겠어요. 대신 금화를 셀 때 저울을 잊지 마세요.', en: 'Honest trade… Very well, I will fold the company’s banner. But do not forget the scales when you count your gold.' },
      { w: 'n', ko: '비앙카 로시가 산마르코 광장 쪽으로 몸을 돌렸다. 황금 저울 상단의 깃발이 천천히 내려앉았다.', en: 'Bianca Rossi turns and walks toward Piazza San Marco. The Golden Scale’s banner comes down, slowly.' }
    ],
    lose: [
      { w: 'r', ko: '오늘은 접시가 당신 쪽으로 기울지 않았네요. 다음에는 계산을 더 정확히 해 오시지요.', en: 'The pan did not tip your way today. Come back when your arithmetic is more exact.' },
      { w: 'h', ko: '…저울은 이제부터 제가 다시 재겠습니다.', en: '…From now on, I will do my own weighing.' }
    ]
  },
  afro_ind: {
    first: [
      { w: 'r', ko: '하하! 캘리컷 연꽃 연못에 새 돛이 들어왔다길래 나와 봤지. 자네가 그 호크 선장인가?', en: 'Haha! They told me a new sail had come into Calicut’s lotus pond, so I came to see. You must be Captain Hawk?' },
      { w: 'h', ko: '붉은 사암 상단의 코피 다우. 인도양의 향신료는 모두 당신 손을 거친다고 들었습니다.', en: 'Kofi Dao of the Red Sandstone Company. They say every spice in the Indian Ocean passes through your hands.' },
      { w: 'r', ko: '쥐고 있는 게 아니라, 몬순이 실어다 주는 걸 받아 쥐는 거지. 자네도 한 번 맡아 보게!', en: 'I do not hoard them — the monsoon carries them in and I catch them. Take a breath of it yourself!' },
      { w: 'r', ko: '마음에 들었네. 하지만 이 바다의 사암 빛은 아직 내 것이니, 함부로 밟지 말게나.', en: 'I like you. But the sandstone colour of this sea is still mine — mind where you step.' }
    ],
    warn35: [
      { w: 'r', ko: '허, 자네 이름이 코친에서 고아까지 다 퍼졌어. 내 향신료 창고에도 자네 깃이 걸리기 시작했더군.', en: 'Ho — your name has spread from Cochin to Goa. Your colours are starting to hang over my spice stores.' },
      { w: 'r', ko: '인도양의 바람은 한쪽 편만 오래 불지 않네. 오늘 자네 편이면, 내일은 내 편이지.', en: 'The Indian Ocean’s wind never blows long for one man. With you today, with me tomorrow.' },
      { w: 'r', ko: '몬순이 바뀔 때까지는… 내 바다에서 발을 조심하는 게 좋을 걸세.', en: 'Until the monsoon turns… mind where you step in my sea.' }
    ],
    duel70: [
      { w: 'r', ko: '정말 끝까지 왔군! 자네 깃발이 사암의 왕관보다 높이 떴어.', en: 'You came all the way after all! Your banner flies higher than the Sandstone Crown itself.' },
      { w: 'h', ko: '향신료의 값은 바람이 정해도, 이 바다의 주인은 배가 정하지요.', en: 'The wind may set the price of spice — but the master of this sea is settled by ships.' },
      { w: 'r', ko: '호탕한 대답이군! 마음에 들었네. 사암 위에 왕관을 얹을 자격이 있는지, 오늘 직접 보여 보게나!', en: 'A bold answer! I like it. Show me today whether you are fit to set a crown on this sandstone!' },
      { w: 'r', ko: '「사암의 왕관」, 돛을 펴라! 몬순이 어느 쪽을 밀어 주는지 보자고!', en: 'Sandstone Crown — spread the sails! Let us see which way the monsoon pushes!' }
    ],
    win: [
      { w: 'r', ko: '하하하! 통쾌하군! 내 기함이 돛을 내렸으니, 오늘은 몬순이 자네 편이었어.', en: 'Hahaha! Splendid! My flagship has struck her sails — today the monsoon was yours.' },
      { w: 'h', ko: '명예로운 해전이었습니다, 코피. 후회 없는 승부였습니다.', en: 'That was an honourable battle, Kofi — a fight with no regrets.' },
      { w: 'r', ko: '인도양을 가져가게. 다만 향신료 냄새는 어디까지나 따라다니는 법 — 자네도 곧 알게 될 걸세.', en: 'Take the Indian Ocean. Still, the scent of spice follows a man everywhere — you will learn that soon enough.' },
      { w: 'n', ko: '코피 다우가 웃으며 사암의 왕관 깃을 내렸다. 붉은 사암 상단의 돌탑이 캘리컷 물가에 고요히 잠겼다.', en: 'Kofi Dao lowers the Sandstone Crown’s banner with a laugh. The red sandstone towers of his company fall still along Calicut’s shore.' }
    ],
    peace100: [
      { w: 'r', ko: '백 가지 향신료를 다 세어 봐도 답은 하나로군. 캘리컷 저잣거리도, 코친의 후릿그물도 이제 자네를 부르네.', en: 'Count all a hundred spices and the answer is one. Calicut’s market street and Cochin’s fishing nets call your name now.' },
      { w: 'h', ko: '싸움까지 가지 않아 다행입니다. 코피, 이 바다는 여전히 당신이 아는 그대로일 겁니다.', en: 'I am glad it never came to a battle. Kofi, this sea will still be the sea you knew.' },
      { w: 'r', ko: '고맙군! 그럼 상단의 깃은 접겠어. 대신 내 향신료는 언제든 자네 배에 실어 주지 — 옛 경쟁자의 선의일세.', en: 'Thank you! Then I will fold the company’s colours. But my spices will load onto your ship any day — an old rival’s goodwill.' },
      { w: 'n', ko: '코피 다우가 호탕하게 웃으며 붉은 사암 상단의 깃발을 접었다. 캘리컷의 연꽃 연못은 잔잔했다.', en: 'Kofi Dao laughs heartily and folds the banner of the Red Sandstone Company. Calicut’s lotus pond lies calm.' }
    ],
    lose: [
      { w: 'r', ko: '하하! 이번엔 내 몬순이 더 세게 불었군. 그래도 자네 솜씨, 마음에 들었어.', en: 'Haha! My monsoon blew harder this time. Still, I liked your style.' },
      { w: 'h', ko: '다음 몬순에 다시 찾아오겠습니다.', en: 'I will come back with the next monsoon.' }
    ]
  },
  east_asia: {
    first: [
      { w: 'r', ko: '부산포 장터에 낯선 깃이 걸렸습니다. 창해 상단의 장부에 없는 이름이라, 직접 보러 왔지요.', en: 'A strange banner has gone up in Busanpo’s market — a name in no ledger of the Azure Sea Company. So I came to see it myself.' },
      { w: 'h', ko: '창해 상단의 진명 상단장. 동쪽 바다가 당신 손에 있다고 들었습니다.', en: 'Guild Master Jin Myeong of the Azure Sea Company. They say the eastern waters lie in your keeping.' },
      { w: 'r', ko: '쥐었다기보다는, 잠시 맡아 두고 있을 뿐입니다. 바다는 모든 강이 모인 뒤에야 주인이 정해지는 법이지요.', en: 'Kept? Rather, I am only holding them for a time. A sea finds its master only after every river has come down to it.' },
      { w: 'r', ko: '선장의 강물이 어디까지 흐르는지, 이 청룡의 눈으로 지켜보겠습니다.', en: 'I will watch with the Azure Dragon’s eye, to see how far your river runs.' }
    ],
    warn35: [
      { w: 'r', ko: '바다 건너 마카오의 창고에서도 선장의 이름이 오르내리더군요. 그 물결은 머지않아 이 부산포까지 밀려오겠지요.', en: 'They speak of you in the warehouses of Macao, Captain. That tide will reach Busanpo before long.' },
      { w: 'r', ko: '용은 잠을 자면서도 물길을 기억합니다. 깨우지 않는 편이 서로에게 좋을 듯하군요.', en: 'A dragon remembers the course of the water even in its sleep. It would be well for both of us if I were not woken.' }
    ],
    duel70: [
      { w: 'r', ko: '…어느새 여기까지 오셨군요. 청룡의 수면이 흔들리고 있습니다.', en: '…So you have reached this far. The Azure Dragon’s waters are stirring.' },
      { w: 'h', ko: '진명 상단장. 이제 이 바다의 몫은 말이 아니라 돛으로 정할 때가 됐습니다.', en: 'Guild Master Jin Myeong. The time has come to settle this sea’s share with sails, not words.' },
      { w: 'r', ko: '좋습니다. 저는 십 년 동안 장부로 이 바다를 지켜 왔습니다. 선장은 무엇으로 다스리시겠습니까?', en: 'Very well. For ten years I have kept this sea by the ledger. With what will you rule it, Captain?' },
      { w: 'h', ko: '지난 십 년의 기록이 아니라, 앞으로 제가 새로 열 항로로요.', en: 'Not the record of the past ten years — the new routes I am about to open.' },
      { w: 'n', ko: '진명이 부채를 탁 접었다. 「창해의 청룡」이 돛을 올렸습니다.', en: 'Jin Myeong snaps his fan shut. “Azure Dragon of the Deep” makes sail.' }
    ],
    win: [
      { w: 'r', ko: '…청룡의 깃은 제가 접겠습니다. 십 년의 장부도 오늘은 선장의 돛을 이기지 못했군요.', en: '…I will fold the Azure Dragon’s banner myself. Ten years of ledgers could not beat your sails today.' },
      { w: 'h', ko: '좋은 승부였습니다. 동쪽 바다는 당신이 알던 그대로 남아 있을 겁니다.', en: 'It was a good contest. The eastern sea will remain as you have always known it.' },
      { w: 'r', ko: '이제 동쪽 바다도 선장의 깃을 알아보는군요. 허나 바다는 기억이 길지요 — 잘 다스리십시오.', en: 'The eastern sea knows your colours now. But the sea has a long memory — rule it well.' },
      { w: 'n', ko: '진명이 청룡 깃을 천천히 접었다. 창해 상단의 깃발이 부산포 바람에 실려 내려갔다.', en: 'Jin Myeong slowly lowers the azure dragon banner. The Azure Sea Company’s colours drift down in the Busanpo wind.' }
    ],
    peace100: [
      { w: 'r', ko: '십 년의 장부를 처음부터 끝까지 펼쳐 보았습니다. 어느 쪽을 봐도 선장의 이름이 먼저 적혀 있더군요.', en: 'I have opened ten years of ledgers from first page to last. On every page, your name is written first.' },
      { w: 'h', ko: '힘을 쓰지 않고 끝나 다행입니다. 동쪽 바다의 상단장 자리는 진명 님이 계셔야 합니다.', en: 'I am glad it ended without force. This eastern sea still needs you at its head, Master Jin.' },
      { w: 'r', ko: '아니요. 상단은 깃을 접겠습니다. 다만 이 바다의 물길은, 제가 알려 드린 그대로 써 주십시오.', en: 'No. The company will fold its banner. Only — use these waterways as I taught you.' },
      { w: 'n', ko: '진명이 조용히 고개를 숙이고 물러섰다. 창해 상단의 청룡 깃이 내려졌다.', en: 'Jin Myeong bows his head in silence and withdraws. The Azure Sea Company’s dragon banner comes down.' }
    ],
    lose: [
      { w: 'r', ko: '장부가 아직 한 계절 모자랐군요. 청룡은 오늘도 잠들지 않았습니다.', en: 'Your ledger is still one season short, Captain. The Azure Dragon did not sleep today either.' },
      { w: 'h', ko: '…그 한 계절을 채워, 다시 찾아오겠습니다.', en: '…I will fill that missing season and return.' }
    ]
  },
  americas: {
    first: [
      { w: 'r', ko: '아바나 항구가 들썩이더군. 황금 독수리 보물선단 코앞에서 새 상회가 간판을 걸었다고.', en: 'All Havana is buzzing. A new company has hung out its sign right under the Golden Eagle’s treasure fleet.' },
      { w: 'h', ko: '황금 독수리 상회의 카르멘 베가. 신대륙의 바다를 쥔 분으로 들었습니다.', en: 'Carmen Vega of the Golden Eagle Company. They say the waters of the New World are yours.' },
      { w: 'r', ko: '쥐었지. 카리브 보물선단, 북미의 은 — 전부 독수리 날개 아래야. …근데 재밌는 얼굴이네, 너.', en: 'I do. The Caribbean treasure fleet, the silver of the north — all under the eagle’s wings. …But you have an interesting face.' },
      { w: 'r', ko: '잘 지켜 봐, 선장. 독수리가 바다를 내려다보는 동안엔 누구도 높이 날지 못해.', en: 'Watch closely, Captain. While the eagle looks down on the sea, no one flies higher.' }
    ],
    warn35: [
      { w: 'r', ko: '소문이 아바나까지 왔어. 네 깃발이 카리브의 반을 덮기 시작했다고.', en: 'Word reached Havana. Your banner now covers half the Caribbean.' },
      { w: 'r', ko: '황금 독수리는 제 그림자 안에서 다른 날개가 펄럭이는 걸 못 참아. 경고는 한 번뿐이야.', en: 'The Golden Eagle does not suffer other wings beating in her shadow. You get one warning.' }
    ],
    duel70: [
      { w: 'r', ko: '…결국 해냈군. 신대륙의 바다를 반으로 가른 선장이 바로 앞에 서 있어.', en: '…You actually did it. The captain who split the New World’s sea in two stands right here.' },
      { w: 'h', ko: '카르멘 베가. 이제 독수리 날개가 어디까지 뻗는지 직접 보겠습니다.', en: 'Carmen Vega. Now I will see for myself how far the eagle’s wings truly reach.' },
      { w: 'r', ko: '좋아! 재미있어지잖아. 난 스페인 은선단을 털던 시절부터 이 바다를 주름잡았어.', en: 'Good! Now it gets interesting. I have ruled this sea since the days I was plundering Spanish silver fleets.' },
      { w: 'r', ko: '보물선단 하나면 도시를 살 수 있어. 네 배 한 척이 황금 독수리 앞에서 뭘 할 수 있는지 보자고!', en: 'One treasure fleet can buy a city. Let us see what a single ship can do against the Golden Eagle!' },
      { w: 'h', ko: '충분히 해 볼 만한 승부입니다.', en: 'It will be quite enough.' }
    ],
    win: [
      { w: 'r', ko: '…하! 황금 독수리가 떨어진 건 처음이야. 네 포문, 정말 독하네.', en: '…Ha! The Golden Eagle has never been shot down before. Those guns of yours are vicious.' },
      { w: 'h', ko: '당신의 날개는 정말 강했습니다. 이 바다를 지키기에 충분한 상대였습니다.', en: 'Your wings were strong — a foe worthy of this sea.' },
      { w: 'r', ko: '신대륙의 바다는 이제 네 것이야. 보물선단도, 은의 항로도. …근데 언젠가 기억해 — 독수리는 떨어진 자리에서 다시 날아올라.', en: 'The New World’s seas are yours now — fleet, silver roads, all of it. …But remember: an eagle rises again from where it fell.' },
      { w: 'n', ko: '카르멘 베가가 황금 독수리 깃을 찢어 바다에 던졌다. 신대륙의 파도가 그 깃을 삼켰다.', en: 'Carmen Vega tears the golden eagle banner and casts it on the swell. The waves of the New World swallow it.' }
    ],
    peace100: [
      { w: 'r', ko: '백 번을 세어 봤어. 카리브의 보물선단도, 베라크루즈의 은이도 전부 네 이름으로 적혀 있더군.', en: 'I counted a hundred times. The Caribbean treasure fleet, the silver of Veracruz — all of it is written under your name now.' },
      { w: 'h', ko: '독수리를 떨어뜨리지 않고 끝낼 수 있어 다행입니다.', en: 'I am glad this could end without bringing the eagle down.' },
      { w: 'r', ko: '허. 그럼 상회의 깃발은 내리지. 대신 약속해 — 이 바다의 보물은 나눠 가지고, 독수리의 이름은 그대로 두겠다고.', en: 'Ha. Then the company’s banner comes down. But promise me — you will share this sea’s treasure and leave the eagle its name.' },
      { w: 'n', ko: '카르멘 베가가 모자를 벗어 가슴에 얹었다. 황금 독수리 상회의 깃발이 아바나의 노을 속으로 내려갔다.', en: 'Carmen Vega removes her hat and presses it to her breast. The Golden Eagle’s banner sinks into the Havana sunset.' }
    ],
    lose: [
      { w: 'r', ko: '하하! 아직 독수리 그림자 밖으로 못 빠져나왔군. 이 바다는 한 겹 더 깊어.', en: 'Haha! Still not out from under the eagle’s shadow. This sea runs one layer deeper than you think.' },
      { w: 'h', ko: '…그 겹을 헤치고 다시 찾아오겠습니다.', en: '…I will cut through that layer and return.' }
    ]
  }
};

/* 5개 해역 대표의 본거지 항구 (1곳씩) — 자유 항해 모드에서만 도트 NPC 출현 */
const FREE_RIVAL_HUB = { hamburg: 'europe', venice: 'med', calicut: 'afro_ind', busanpo: 'east_asia', havana: 'americas' };
const FREE_RIVAL_NPC = {
  /* 1.1.5 — 라이벌 v4 복장 톤 전용 도트 NPC 시트 5종(v4_sprites.js ASSETS_EXTRA.char · 46_m8_walknpc.js M8NPCSHEET 등록)
     한스=은발·네이비 코트 / 비앙카=진홍 캡·드레스 / 코피=크림 터번·붉은 망토 / 진명=청록·남색 장포·상투(남) / 카르멘=붉은 깃털·검붉은 코트 */
  europe:    { pos: [0.5330, 0.7917], sheet: 'ws_rival_hans',   reg: 'north' },   /* 1.1.5 — 부두 고정 뱃사공(1080,1368)과 겹치던 자리에서 오른쪽 잔교 광장으로 (안전 좌표 실측 1228,1368) */
  med:       { pos: [0.505, 0.790], sheet: 'ws_rival_bianca',   reg: 'med' },
  afro_ind:  { pos: [0.325, 0.690], sheet: 'ws_rival_kofi',     reg: 'india_sea' },
  east_asia: { pos: [0.56, 0.745], sheet: 'ws_rival_jinmyeong', reg: 'korea' },
  americas:  { pos: [0.545, 0.740], sheet: 'ws_rival_carmen',   reg: 'caribbean' }
};
function freeRivalHubTid(pid) { return FREE_RIVAL_HUB[pid] || ''; }
function freeRivalStageOf(tid) {
  if (freeRivalOut(tid)) return 'gone';
  if (freeCanChallenge(tid)) return 'duel70';
  if (freeShare(tid) >= 35) return 'warn35';
  return 'first';
}

/* ─── 라이벌 대화 모달 (금장 초상화 액자 + 어두운 배경 + 탭해서 계속 ▼) ─── */
const RVT = { open: false, tid: '', stage: '', steps: [], i: 0, typing: null, full: '', ended: false, onDone: null, endOpts: null, note: '', endLabel: '', scene: null, footMain: null, footSub: null };
function frvHeroInfo() {
  const ev = (typeof M9 !== 'undefined' && M9 && M9.hero === 'evelyn');
  return { id: ev ? 'evelyn_hawk' : 'edward_hawk', ko: ev ? '에블린 호크' : '에드워드 호크', en: ev ? 'Evelyn Hawk' : 'Edward Hawk',
    roleKo: ev ? '호크 가문의 여선장' : '호크 가문의 선장', roleEn: 'Captain of House Hawk' };
}
function frvSpeaker(tid, w) {
  if (RVT.scene && RVT.scene[w]) return RVT.scene[w];   /* 1.1.7 — 부관 브리핑 등 범용 장면의 화자 */
  const r = FREE_RIVALS[tid]; if (!r) return null;
  const en = (typeof LANG !== 'undefined' && LANG === 'en');
  if (w === 'h') { const h = frvHeroInfo(); return { name: en ? h.en : h.ko, role: en ? h.roleEn : h.roleKo, pt: h.id }; }
  if (w === 'n') return null;
  return { name: en ? r.name.en : r.name.ko, role: en ? r.house.en : r.house.ko, pt: r.pt };
}
function frvModalEl() {
  let el = document.getElementById('frvd');
  if (!el) {
    el = document.createElement('div'); el.id = 'frvd'; el.className = 'hidden';
    /* 1.1.8 — 하단 카드(#frvadv 계열): 왼쪽 초상화 + 오른쪽 이름·직함·대사 · 카드 아래 고정 버튼 */
    /* 1.1.11 — 사용자 지시: 카드 위 알약 배지(지역·상단명)는 카드 안 이름·역할과 겹치므로 없앤다(부관 브리핑과 통일) */
    el.innerHTML = '' +
      '<div class="bx" id="frvdBox"><div class="row">' +
      '<div class="ptfr" id="frvdFrame"><canvas id="frvdCv" width="120" height="160"></canvas></div>' +
      '<div class="bd" id="frvdBd"><div class="nm"><span id="frvdWho"></span><i id="frvdRole"></i></div>' +
      '<div id="frvdTx"></div><div id="frvdNote"></div><div id="frvdNx"></div></div></div>' +
      '<div id="frvdOpts"></div><div class="cap" id="frvdCap"></div></div>' +
      '<div id="frvdFoot"><button type="button" id="frvdClose"></button><button type="button" id="frvdSub"></button></div>';
    (document.getElementById('stage') || document.body).appendChild(el);
    el.addEventListener('click', (ev) => {
      try {
        if (ev.target && ev.target.closest && ev.target.closest('#frvdOpts button')) return;
        if (ev.target && ev.target.closest && ev.target.closest('#frvdFoot')) return;   /* 1.1.5 — 하단 고정 닫기 바 */
      } catch (e) { }
      frvTap();
    });
    const fc = el.querySelector('#frvdClose');
    if (fc) fc.addEventListener('click', (ev) => { try { ev.stopPropagation(); } catch (e) { } frvFootClose(); });
    const fsb = el.querySelector('#frvdSub');
    if (fsb) fsb.addEventListener('click', (ev) => { try { ev.stopPropagation(); } catch (e) { } const cb = RVT.footSub; RVT.footSub = null; if (typeof cb === 'function') { try { cb(); } catch (e) { } } });
  }
  return el;
}
/* 1.1.7 — #frvd 하단 고정 바 설정: 기본(라이벌 대사)은 「닫기」 하나, 부관 브리핑은 2버튼(출항 준비 / 해역 패권 지도 보기) */
function frvSetFoot(o) {
  const fc = document.getElementById('frvdClose'), fs = document.getElementById('frvdSub'), ft = document.getElementById('frvdFoot');
  /* 1.1.11 — 사용자 지시: 카드 안 「닫기 ▾」와 겹치는 하단 고정 [닫기] 바를 없앤다.
     실제 행동 선택지(60%↑ 결전 도전·작별 인사 등)는 카드 안 #frvdOpts 버튼으로만 표시한다. */
  const none = !(o && (o.show || o.main || o.sub || typeof o.mainFn === 'function'));
  const sub = (o && o.sub) ? o.sub : null;
  RVT.footMain = (o && typeof o.mainFn === 'function') ? o.mainFn : null;
  RVT.footSub = sub ? sub.fn : null;
  if (ft) { ft.style.display = none ? 'none' : ''; ft.classList.toggle('two', !!sub); }
  if (fc) { fc.textContent = (o && o.main) ? o.main : T('닫기', 'Close'); fc.className = (o && o.mainCls) ? o.mainCls : ''; }
  if (fs) { fs.textContent = sub ? sub.label : ''; fs.className = ''; }
}
/* 1.1.7 — 라이벌 대사(#frvd)와 같은 금장 액자 모달을 부관 브리핑 등 범용 장면에 연다 */
function frvSceneOpen(o) {
  o = o || {};
  const steps = o.steps || []; if (!steps.length) return;
  const el = frvModalEl();
  RVT.open = true; RVT.tid = ''; RVT.stage = o.stage || 'scene'; RVT.steps = steps; RVT.i = 0;
  RVT.scene = o.who || null;
  RVT.onDone = o.onDone || null; RVT.endOpts = o.opts || null; RVT.note = o.note || ''; RVT.endLabel = o.endLabel || T('계속', 'Continue');
  RVT.ended = false; RVT.lastPt = '';
  const en = (typeof LANG !== 'undefined' && LANG === 'en');
  const rg = document.getElementById('frvdReg'), hs = document.getElementById('frvdHouse');
  if (rg) rg.textContent = o.reg ? (en ? o.reg.en : o.reg.ko) : '';
  if (hs) hs.textContent = o.house ? (en ? o.house.en : o.house.ko) : '';
  try { el.classList.add('nohd'); } catch (e) { }   /* 1.1.11 — 위 알약 배지 없음(카드 통일) */
  try { clearTimeout(RVT._closeT); } catch (e) { }
  el.classList.remove('hidden'); el.classList.remove('closing');
  frvSetFoot(o.foot || null);
  try { if (typeof closeDialog === 'function') closeDialog(); } catch (e) { }
  try { if (typeof haptic === 'function') haptic(12); } catch (e) { }
  frvShowStep();
}
function frvSizePortrait() {
  try {
    const fr = document.getElementById('frvdFrame'); if (!fr) return;
    const st = document.getElementById('stage');
    const sw = (st && st.clientWidth) ? st.clientWidth : (window.innerWidth || 390);
    /* 1.1.11 — 사용자 지시: 초상화 확대. 120×160 도트를 150×200u(393px 기준 약 82×109 CSS px, 3:4 비율)로 키운다.
       기기 DPR 과 무관하게 u 에 비례해 같은 크기로 보이게(--pk = 1.25u) 하고 image-rendering:pixelated 유지 */
    const u = sw / 720;
    fr.style.setProperty('--pk', String(u * 1.25));
  } catch (e) { }
}
function frvPaintFor(pt) {
  try {
    const cv = document.getElementById('frvdCv'); if (!cv || !pt) return;
    ptImg(pt); ptPaint(cv, pt);
    const im = PT.imgs[pt];
    if (im && !im.complete) im.addEventListener('load', () => { try { if (RVT.open && RVT.lastPt === pt) ptPaint(cv, pt); } catch (e) { } }, { once: true });
    RVT.lastPt = pt;
  } catch (e) { }
}
function freeRivalTalk(tid, stage, o) {
  o = o || {};
  const r = FREE_RIVALS[tid]; if (!r) { if (o.onDone) o.onDone(); return; }
  const steps = (o.steps && o.steps.length) ? o.steps : (FREE_RIVAL_TALK[tid] || {})[stage];
  if (!steps || !steps.length) { if (o.onDone) o.onDone(); return; }
  const el = frvModalEl();
  RVT.open = true; RVT.tid = tid; RVT.stage = stage; RVT.steps = steps; RVT.i = 0;
  RVT.onDone = o.onDone || null; RVT.endOpts = o.opts || null; RVT.note = o.note || ''; RVT.endLabel = o.endLabel || T('계속', 'Continue');
  RVT.ended = false; RVT.lastPt = ''; RVT.scene = null;
  const en = (typeof LANG !== 'undefined' && LANG === 'en');
  const rg = document.getElementById('frvdReg'), hs = document.getElementById('frvdHouse');
  if (rg) rg.textContent = en ? r.reg.en : r.reg.ko;
  if (hs) hs.textContent = en ? r.house.en : (r.house.ko + ' ' + r.epi.ko);
  try { el.classList.add('nohd'); clearTimeout(RVT._closeT); } catch (e) { }   /* 1.1.11 — 위 알약 배지 없음 */
  el.classList.remove('hidden'); el.classList.remove('closing');
  try { frvPreloadPortrait(r.pt); frvPreloadPortrait(frvHeroInfo().id); } catch (e) { }   /* 1.1.10 — 초상화 미리 받아 두기 */
  frvSetFoot(null);   /* 1.1.5 — 하단 고정 닫기 버튼(라이벌 대사 기본값) */
  try { if (typeof closeDialog === 'function') closeDialog(); } catch (e) { }
  try { if (typeof haptic === 'function') haptic(12); } catch (e) { }
  frvShowStep();
}
function frvShowStep() {
  const st = RVT.steps[RVT.i]; if (!st) { frvEnd(); return; }
  const en = (typeof LANG !== 'undefined' && LANG === 'en');
  const sp = frvSpeaker(RVT.tid, st.w);
  const who = document.getElementById('frvdWho'), role = document.getElementById('frvdRole');
  const tx = document.getElementById('frvdTx'), nx = document.getElementById('frvdNx'), opts = document.getElementById('frvdOpts');
  const note = document.getElementById('frvdNote'), cap = document.getElementById('frvdCap'), bx = document.getElementById('frvdBd'), frame = document.getElementById('frvdFrame');
  if (opts) opts.innerHTML = '';
  if (note) { note.textContent = ''; }
  if (nx) { nx.classList.remove('off'); nx.classList.add('typing'); nx.textContent = T('탭해서 계속 ▼', 'Tap to continue ▼'); nx.style.display = ''; }
  RVT.ended = false;
  frvSizePortrait();
  if (sp) {
    if (who) who.textContent = sp.name;
    if (role) role.textContent = sp.role || '';
    if (bx) bx.classList.remove('narr');
    if (frame) frame.classList.remove('hido');
    if (cap) cap.textContent = sp.name;
    frvPaintFor(sp.pt);
  } else {
    if (who) who.textContent = ''; if (role) role.textContent = '';
    if (bx) bx.classList.add('narr');
    if (frame) frame.classList.add('hido');
    if (cap) cap.textContent = '';
  }
  const text = String(en ? st.en : st.ko);
  RVT.full = text;
  clearInterval(RVT.typing); RVT.typing = null;
  const finish = () => {
    RVT.typing = null;
    if (tx) tx.innerHTML = (typeof brHtml === 'function') ? brHtml(text) : text;
    if (nx) nx.classList.remove('typing');
    if (RVT.i >= RVT.steps.length - 1) frvEnd();
    else if (nx) nx.classList.remove('off');
  };
  if (!tx) { finish(); return; }
  if (typeof brHtml !== 'function') { RVT.typing = null; tx.textContent = text; if (RVT.i >= RVT.steps.length - 1) frvEnd(); else if (nx) nx.classList.remove('off'); return; }
  let i = 0; tx.innerHTML = '';
  RVT.typing = setInterval(() => {
    i += 2; tx.innerHTML = brHtml(text.slice(0, i));
    if (i >= text.length) { clearInterval(RVT.typing); finish(); }
  }, 16);
}
function frvTap() {
  if (!RVT.open) return;
  const tx = document.getElementById('frvdTx'), nx = document.getElementById('frvdNx');
  if (RVT.typing) {
    clearInterval(RVT.typing); RVT.typing = null;
    if (tx) tx.innerHTML = (typeof brHtml === 'function') ? brHtml(RVT.full) : RVT.full;
    if (nx) nx.classList.remove('typing');
    if (RVT.i >= RVT.steps.length - 1) frvEnd(); else if (nx) nx.classList.remove('off');
    return;
  }
  if (RVT.ended) {
    /* 1.1.10 — 선택지 버튼이 없는 카드(부관 브리핑 등)는 마지막 줄에서 한 번 더 탭하면 스르륵 닫힌다 */
    const box = document.getElementById('frvdOpts');
    if (!box || !box.children.length) frvFootClose();
    return;
  }
  if (RVT.i < RVT.steps.length - 1) { RVT.i++; frvShowStep(); }
  else frvEnd();
  try { if (typeof sfx === 'function') sfx('click', .15); } catch (e) { }
}
function frvEnd() {
  RVT.ended = true;
  const nx = document.getElementById('frvdNx');
  const note = document.getElementById('frvdNote'); if (note) note.textContent = RVT.note || '';
  const box = document.getElementById('frvdOpts'); if (!box) return;
  box.innerHTML = '';
  const btns = [];
  if (RVT.endOpts && RVT.endOpts.length) {
    /* 1.1.5 — 선택지가 「닫기」 하나뿐이면 하단 고정 닫기 버튼이 대신하므로 상자 안에 겹쳐 그리지 않는다 */
    const onlyClose = RVT.endOpts.length === 1 && RVT.endOpts[0].fn === frvClose;
    if (!onlyClose) for (const b of RVT.endOpts) btns.push(b);
  } else if (RVT.onDone) {
    btns.push({ label: RVT.endLabel || T('계속', 'Continue'), cls: 'pri', fn: () => { const cb = RVT.onDone; RVT.onDone = null; frvClose(); try { if (cb) cb(); } catch (e) { } } });
  }
  for (const b of btns) {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'opt' + (b.cls ? ' ' + b.cls : '');
    el.innerHTML = '<span>▸</span><b>' + b.label + '</b>';
    el.onclick = (ev) => { ev.stopPropagation(); try { if (b.fn) b.fn(); } catch (e) { } };
    box.appendChild(el);
  }
  /* 1.1.10 — 버튼이 없으면 마지막 줄 「닫기 ▾」만 조용히 남긴다(탭하면 닫힘) · 버튼이 있으면 접기 안내 숨김 */
  if (nx) {
    nx.classList.remove('typing');
    if (!btns.length) { nx.textContent = T('닫기 ▾', 'Close ▾'); nx.classList.remove('off'); }
    else nx.classList.add('off');
  }
}
/* 1.1.5 — 대사창 하단 고정 닫기: 컷씬(onDone)은 '계속'과 같은 경로로 이어 가 뒤따르는 CG·시트가 빠지지 않게 한다 */
function frvFootClose() {
  if (!RVT.open) return;
  /* 1.1.7 — 부관 브리핑 등 장면 지정 하단 버튼(footMain)이 있으면 그것을 실행 */
  if (typeof RVT.footMain === 'function') { const fm = RVT.footMain; RVT.footMain = null; try { fm(); } catch (e) { } return; }
  try {
    if (!RVT.ended && typeof RVT.onDone === 'function') {
      const cb = RVT.onDone; RVT.onDone = null; frvClose();
      try { cb(); } catch (e) { }
      return;
    }
  } catch (e) { }
  frvClose();
}
function frvClose() {
  RVT.open = false; clearInterval(RVT.typing); RVT.typing = null; RVT.ended = false;
  RVT.scene = null; RVT.footMain = null; RVT.footSub = null;
  const el = document.getElementById('frvd');
  if (el) {
    /* 1.1.10 — 카드가 스르륵 사라진다(0.18초) · 그 사이 새 대사가 열리면 취소 */
    el.classList.add('closing');
    try { clearTimeout(RVT._closeT); } catch (e) { }
    RVT._closeT = setTimeout(() => { try { if (!RVT.open) { el.classList.add('hidden'); el.classList.remove('closing'); } } catch (e) { } }, 190);
  }
  const box = document.getElementById('frvdOpts'); if (box) box.innerHTML = '';
  try { frvSetFoot(null); } catch (e) { }
  try { if (typeof sfx === 'function') sfx('click', .2); } catch (e) { }
}

/* 본거지 항구 NPC 대화 — 점유율/제압 상태에 따라 6단계 중 알맞은 장면 */
function freeRivalNpcTalk(tid, fromMap) {
  try {
    const r = FREE_RIVALS[tid]; if (!r) return;
    const en = (typeof LANG !== 'undefined' && LANG === 'en');
    const F = freeSt();
    if (freeRivalOut(tid)) {
      if (fromMap) { toast(T('이미 제압한 해역입니다 — 상단은 본거지를 떠났습니다', 'This sea is already yours — the company has left its home port'), 2000); return; }
      freeRivalTalk(tid, '', { steps: [{ w: 'r', ko: r.farewell.ko, en: r.farewell.en }],
        note: T('📜 이미 제압한 해역 — 상단은 본거지를 떠났습니다', '📜 This sea is already yours — the company has left its home port'),
        opts: [{ label: T('닫기', 'Close'), fn: frvClose }] });
      return;
    }
    const sh = freeShare(tid);
    const can = freeCanChallenge(tid);
    const ownN = freeOwnedCount(tid), totN = freePortTotal(tid), majN = freeMajority(tid);
    const note = T('📍 해역 깃발 ' + ownN + ' / ' + totN + '곳 · 과반 ' + majN + ' · 점유율 ' + sh + '%', '📍 Sea flags ' + ownN + ' / ' + totN + ' · majority ' + majN + ' · share ' + sh + '%');
    if (can) {
      freeRivalTalk(tid, 'duel70', { note: note + T(' — ⚔ 결전을 걸 수 있습니다', ' — you may call the duel now'),
        opts: [
          { label: '⚔ ' + T('결전 도전', 'Duel the flagship'), cls: 'pri', fn: () => { frvClose(); setTimeout(() => freeChallengeSheet(tid), 90); } },
          { label: T('작별 인사', 'Part ways'), fn: frvClose }
        ] });
      return;
    }
    if (sh >= 35) {
      freeRivalTalk(tid, 'warn35', { note: note + T(' — 과반 ' + majN + '곳을 넘기면 결전을 걸 수 있습니다', ' — pass ' + majN + ' ports to call the duel'),
        opts: [{ label: T('닫기', 'Close'), fn: frvClose }] });
      return;
    }
    const key = 'first_' + tid;
    if (!fromMap && F.rv[key]) {
      freeRivalTalk(tid, '', { steps: [{ w: 'r', ko: r.greet.ko, en: r.greet.en }], note: note,
        opts: [{ label: T('닫기', 'Close'), fn: frvClose }] });
      return;
    }
    F.rv[key] = 1; try { freeSave(); } catch (e) { }
    freeRivalTalk(tid, 'first', { note: note + T(' — 깃발이 늘면 상단이 견제에 나섭니다', ' — the company takes notice as your flags spread'),
      opts: [{ label: T('닫기', 'Close'), fn: frvClose }] });
  } catch (e) { }
}

/* ─── 본거지 항구 도트 NPC — 자유 항해 모드에서만 ─── */
function freeRivalNpcFor(d) {
  const pid = (d && d.id) || (typeof M8C !== 'undefined' ? M8C.id : '');
  if (!freeOn() || !d || !pid) return null;
  const tid = FREE_RIVAL_HUB[pid]; if (!tid) return null;
  const r = FREE_RIVALS[tid], cfg = FREE_RIVAL_NPC[tid]; if (!r || !cfg) return null;
  let x = cfg.pos[0] * d.w, y = cfg.pos[1] * d.h;
  try { if (typeof m8cAvoidApron === 'function') { const av = m8cAvoidApron(x, y); x = av[0]; y = av[1]; } } catch (e) { }
  try { if (typeof m8cNpcSafeSpot === 'function') { const s = m8cNpcSafeSpot(x, y, 220); if (s) { x = s[0]; y = s[1]; } } } catch (e) { }
  return { uid: 'rv_' + tid, fixed: true, x: x, y: y, reg: cfg.reg, sheet: cfg.sheet, face: 'down',
    moving: false, walkFr: 0, bob: 0, wait: 0, rivalTid: tid, rivalGone: freeRivalOut(tid) ? 1 : 0,
    ko: r.name.ko, en: r.name.en, role: r.house.ko, roleEn: r.house.en, lines: null };
}
function freeDrawRivalGone(n, nx, ny) {
  try {
    const r = FREE_RIVALS[n.rivalTid]; if (!r) return;
    const en = (typeof LANG !== 'undefined' && LANG === 'en');
    ctx.save();
    ctx.globalAlpha = .24; ctx.fillStyle = '#04080f';
    ctx.beginPath(); ctx.ellipse(nx, ny - 2, 20, 7, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#5a3d1f'; ctx.fillRect(Math.round(nx) - 2, Math.round(ny) - 52, 4, 52);
    const label = en ? (r.house.en + ' — gone') : (r.house.ko + ' — 떠난 자리');
    ctx.font = '700 14px "Hahmlet",serif';
    const lw = Math.min(CW - 16, ctx.measureText(label).width + 20);
    const lx = Math.max(6, Math.min(CW - lw - 6, Math.round(nx) - lw / 2));
    ctx.fillStyle = 'rgba(14,20,32,.9)'; ctx.strokeStyle = 'rgba(201,163,83,.6)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(lx, Math.round(ny) - 76, lw, 24, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#cdbf9e'; ctx.textAlign = 'center';
    ctx.fillText(label, lx + lw / 2, Math.round(ny) - 59);
    ctx.restore();
  } catch (e) { }
}
function freeDrawRivalMark(n, nx, ny) {
  try {
    const r = FREE_RIVALS[n.rivalTid]; if (!r) return;
    const en = (typeof LANG !== 'undefined' && LANG === 'en');
    const t = performance.now() / 1000;
    const S = (typeof M8NPCSHEET !== 'undefined') ? (M8NPCSHEET[n.sheet] || M8NPCSHEET[n.reg] || M8NPCSHEET.med) : { fh: 72, sc: 1.3 };
    const sc = S.sc || (typeof M8NPC_SCALE !== 'undefined' ? M8NPC_SCALE : 1.22);
    const hh = Math.round(S.fh * sc);
    const nm = en ? r.name.en : r.name.ko;
    const bx = Math.round(nx), by = Math.round(ny - hh - 30 + Math.sin(t * 4) * 3);
    ctx.save();
    /* 발밑 금빛 링 */
    ctx.strokeStyle = 'rgba(255,214,120,.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(nx, ny - 2, 24, 9, 0, 0, TAU); ctx.stroke();
    /* 1.1.18 — 과반 장악 시 `!` → 붉은 칼(⚔) 배지 · 그 전에는 `!` */
    const duelReady = (typeof freeCanChallenge === 'function') && freeCanChallenge(n.rivalTid);
    if (duelReady) {
      ctx.fillStyle = 'rgba(58,10,8,.96)'; ctx.strokeStyle = '#ff6b4d'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(bx - 17, by - 17, 34, 34, 7); ctx.fill(); ctx.stroke();
      /* 붉은 칼 두 자루 — 교차 */
      const _sword = (sx) => {
        ctx.save(); ctx.translate(bx, by); ctx.scale(sx, 1); ctx.rotate(-Math.PI / 4);
        ctx.strokeStyle = '#ff8a66'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 9); ctx.lineTo(0, -8); ctx.stroke();
        ctx.fillStyle = '#ffd0b8'; ctx.beginPath(); ctx.moveTo(-2.4, -7.5); ctx.lineTo(0, -13); ctx.lineTo(2.4, -7.5); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ffe1cf'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-5.5, 5); ctx.lineTo(5.5, 5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 5); ctx.lineTo(0, 11); ctx.stroke();
        ctx.restore();
      };
      _sword(1); _sword(-1);
    } else {
      /* `!` 배지 */
      ctx.fillStyle = 'rgba(10,16,30,.94)'; ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(bx - 16, by - 16, 32, 32, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe6ab'; ctx.font = '900 22px "Hahmlet",serif'; ctx.textAlign = 'center';
      ctx.fillText('!', bx, by + 8);
    }
    /* 이름표 */
    ctx.font = '700 15px "Hahmlet",serif';
    const lw = ctx.measureText(nm).width + 20;
    const lx = Math.max(6, Math.min(CW - lw - 6, bx - lw / 2));
    const ly = by - 22;
    ctx.fillStyle = 'rgba(10,16,28,.88)';
    ctx.fillRect(lx, ly - 20, lw, 24);
    ctx.strokeStyle = 'rgba(201,163,83,.78)'; ctx.lineWidth = 1.2;
    ctx.strokeRect(lx, ly - 20, lw, 24);
    ctx.fillStyle = '#ffe6ab';
    ctx.fillText(nm, lx + lw / 2, ly - 3);
    ctx.restore();
  } catch (e) { }
}
function freeHookM8City() {
  try {
    if (typeof m8cBuildWalkers === 'function' && !m8cBuildWalkers._freeWrapped) {
      const _bw = m8cBuildWalkers;
      m8cBuildWalkers = function (d) {
        let list = _bw.apply(this, arguments) || [];
        try {
          if (freeOn()) {
            list = list.filter(n => !n.rivalTid);
            const extra = freeRivalNpcFor(d);
            if (extra) list.push(extra);
          }
        } catch (e) { }
        return list;
      };
      m8cBuildWalkers._freeWrapped = true;
    }
  } catch (e) { }
  try {
    if (typeof m8cDrawWalker === 'function' && !m8cDrawWalker._freeWrapped) {
      const _dw = m8cDrawWalker;
      m8cDrawWalker = function (n, nx, ny) {
        try {
          if (n && n.rivalTid) {
            if (n.rivalGone) { freeDrawRivalGone(n, nx, ny); return; }
            _dw.apply(this, arguments);
            freeDrawRivalMark(n, nx, ny);
            return;
          }
        } catch (e) { }
        return _dw.apply(this, arguments);
      };
      m8cDrawWalker._freeWrapped = true;
    }
  } catch (e) { }
  try {
    if (typeof m8cInteract === 'function' && !m8cInteract._freeWrapped) {
      const _it = m8cInteract;
      m8cInteract = function () {
        try {
          if (freeOn()) {
            const near = (typeof m8cNear === 'function') ? m8cNear() : ((typeof M8C !== 'undefined') ? M8C.near : null);
            if (near && near.type === 'npc' && near.n && near.n.rivalTid) { freeRivalNpcTalk(near.n.rivalTid, false); return; }
          }
        } catch (e) { }
        return _it.apply(this, arguments);
      };
      m8cInteract._freeWrapped = true;
    }
  } catch (e) { }
}
/* 결전 패배 — 재도전 여운 대사(lose 2줄) 뒤 기존 표류 시트 */
function freeHookBattleDefeat() {
  try {
    if (typeof batDefeat !== 'function' || batDefeat._freeWrapped) return;
    const _bd = batDefeat;
    batDefeat = function () {
      let tid = '';
      try { if (freeOn() && typeof BAT !== 'undefined' && BAT && BAT.pirate && BAT.pirate.rivalId) tid = BAT.pirate.rivalId; } catch (e) { }
      if (tid && FREE_RIVALS[tid] && FREE_RIVAL_TALK[tid] && FREE_RIVAL_TALK[tid].lose) {
        if (RVT.open && RVT.tid === tid) return;
        try { BAT.over = true; BAT.lock = 0; } catch (e) { }
        /* 1.1.18 — 결전 패배: 내 깃발 1곳이 15일 동안 흔들림(방어 예고) */
        try { freeDefenseOnDefeat(tid); } catch (e) { }
        const args = arguments, self = this;
        freeRivalTalk(tid, 'lose', { endLabel: T('표류한 배를 붙들고…', 'Cling to the wreck…'), onDone: () => { try { BAT.over = false; } catch (e) { } try { _bd.apply(self, args); } catch (e) { } } });
        return;
      }
      return _bd.apply(this, arguments);
    };
    batDefeat._freeWrapped = true;
  } catch (e) { }
}

/* =========================================================================
   11. 검수용 공개 API
   ========================================================================= */
function freePortsQA() {
  const F = freeStRO(); const today = freeDay();
  const out = {};
  for (const tid of FREE_ORDER) {
    const ports = freePortList(tid).map(p => {
      const r = freePortRecRO(p.id) || {};
      return { id: p.id, nameKo: p.name, nameEn: p.en, tier: p.tier, own: !!(r.own || freeRivalOut(tid)),
        warn: r.warn ? { day: r.warn.day, until: r.warn.until, left: freeWarnDaysLeft(r.warn), cause: r.warn.cause || '' } : null,
        tr: r.tr || 0, tc: r.tc || 0, q: r.q || 0, lost: r.lost || 0,
        lv: (typeof trLevel === 'function') ? trLevel(p.id) : 1 };
    });
    out[tid] = { ko: FREE_RIVALS[tid].reg.ko, en: FREE_RIVALS[tid].reg.en, total: ports.length, majority: freeMajority(tid), owned: freeOwnedCount(tid),
      share: freeShare(tid), out: !!freeRivalOut(tid), canChallenge: freeCanChallenge(tid), warnPort: freeWarnPortOf(tid),
      last: (F && F.terrLast && typeof F.terrLast[tid] === 'number') ? F.terrLast[tid] : null,
      sinceDays: (F && F.terrLast && typeof F.terrLast[tid] === 'number') ? today - F.terrLast[tid] : 0, ports: ports };
  }
  return { day: today, total: FREE_ORDER.reduce((s, t) => s + out[t].total, 0), owned: FREE_ORDER.reduce((s, t) => s + out[t].owned, 0), terrs: out };
}
window.freeQA = {
  on() { return freeOn(); },
  state() {
    const F = freeStRO();
    return {
      gameMode: S.gameMode || '', mode: S.mode, port: (typeof m9PortId === 'function') ? m9PortId() : '', gold: Math.round(S.gold || 0),
      hero: (typeof M9 !== 'undefined' && M9) ? M9.hero : '', where: (typeof m9Where === 'function') ? m9Where() : '',
      share: FREE_ORDER.reduce((o, t) => { o[t] = freeShare(t); return o; }, {}),
      flags: FREE_ORDER.reduce((o, t) => { o[t] = freeOwnedCount(t); return o; }, {}),
      pts: FREE_ORDER.reduce((o, t) => { o[t] = freePtsOf(t); return o; }, {}),
      out: FREE_ORDER.reduce((o, t) => { o[t] = freeRivalOut(t) ? 1 : 0; return o; }, {}),
      titles: (F && F.titles) ? F.titles.slice() : [], endings: (F && F.endings) ? Object.assign({}, F.endings) : {},
      conquered: freeConqueredCount(), hasSave: freeHasSave(), storySave: (typeof m9SaveInfo === 'function') ? !!m9SaveInfo() : false,
      tycoon: freeTycoonStats(), card: FREE.cardOpen,
      route: freeRoute(), routeIs: freeRouteCfg().id, endingsAll: (F && F.endings) ? Object.assign({}, F.endings) : {},
      advisorSeen: (F && F.advisorSeen) ? Object.assign({}, F.advisorSeen) : {},
      goldStart: Math.round(S.gold || 0)
    };
  },
  keys() { return { free: localStorage.getItem(FREE_SAVE_KEY) ? JSON.parse(localStorage.getItem(FREE_SAVE_KEY)) : null, story: localStorage.getItem('cac.m9save') ? JSON.parse(localStorage.getItem('cac.m9save')) : null }; },
  addPts(tid, kind, n) { freeAddPts(tid, kind, n, true); return freeShare(tid); },
  setShare(tid, pct) { /* 1.1.18 — 깃발 수로 환산(시험용): 앞선 항구부터 강제로 장악. 100%는 forceOwn·conquer 사용 */ try { const tot = freePortTotal(tid); const want = Math.max(0, Math.min(tot, Math.round(tot * (pct || 0) / 100))); let own = freeOwnedCount(tid); for (const p of freePortList(tid)) { if (own >= want) break; const r = freePortRec(p.id); if (!(r.own || freeRivalOut(tid))) { r.own = 1; r.lost = 0; own++; } } freeSave(); return freeShare(tid); } catch (e) { return 0; } },
  /* 1.1.18 — 전 항구 깃발·방어 예고 검수용 */
  flags() { return freePortsQA(); },
  portStatus(pid) { return freePortStatus(pid); },
  portCond(pid) { return freePortCondMet(pid); },
  forceOwn(pid) { try { const tid = freeTerrOfPort(pid); if (!tid || freeRivalOut(tid)) return false; const r = freePortRec(pid); if (!r || r.own) return false; const before = freeOwnedCount(tid); r.own = 1; r.warn = null; r.lost = 0; freePortAfterOwnChange(tid, before); freeSave(); return true; } catch (e) { return false; } },
  setInv(pid, lv) { try { trInit(); S.invest[pid] = Math.max(1, Math.min(5, lv | 0)); freePortTryCapture(pid, 'qa'); return freePortOwned(pid); } catch (e) { return false; } },
  visit(pid) { freePortVisit(pid); return freePortStatus(pid); },
  warn(tid, pid, cause) { const p = pid || freePickWeakPort(tid); return freeDefenseWarn(tid, p, cause || 'qa'); },
  defeat(tid) { return freeDefenseOnDefeat(tid); },
  dayTick() { freeDefenseDayTick(); return freePortsQA(); },
  advanceDays(n) { try { advanceTime(Math.round((n || 0) * 1440)); } catch (e) { } freeDefenseDayTick(); return freePortsQA(); },
  setTerrLast(tid, d) { try { const F = freeSt(); F.terrLast[tid] = d; freeSave(); return true; } catch (e) { return false; } },
  owned(tid) { return freeOwnedCount(tid); },
  tick() { try { freeAdvisorTick(); } catch (e) { } try { freePortBadgeTick(); } catch (e) { } return true; },
  notify() { try { freeAdvisorTick(); } catch (e) { } return true; },
  openSheet() { freeOpenRivalsSheet(); },
  challenge(tid) { freeChallenge(tid); },
  startBattle(tid) { freeStartRivalBattle(tid); },
  winBattle() { const tid = FREE.battleFrom && FREE.battleFrom.tid; if (tid) freeRivalFinish(tid, 'sunk'); },
  conquer(tid) { freeConquer(tid, 'battle'); },
  ending(kind) { freeEnding(kind); },
  /* 1.1.21 — 거상의 길 검수용 */
  charterSheet() { freeCharterSheet(); },
  charterPay() { return freeCharterPay(); },
  charterCard() { freeCharterCard(); },
  tycoon() { return freeTycoonStats(); },
  save() { return freeSave(); },
  start(hero, port, route) { freeStart(hero, port, route); },
  setRoute(id) { try { S.freeRoute = freeRouteNorm(id); if (S.free) S.free.route = S.freeRoute; freeSave(); } catch (e) { } return freeRoute(); },
  routeCheck() { freeRouteEndingCheck(); },
  footClose() { frvFootClose(); },
  continueFree() { freeContinue(); },
  modePicker() { freeOpenModePicker(); },
  startSheet() { freeOpenFreeStartSheet(); },
  intro() { freeShowIntro(); },
  card() { return FREE.cardOpen; },
  elHTML(sel) { const e = document.querySelector(sel); return e ? e.innerHTML : null; },
  /* 1.1.3 — 라이벌 대화·본거지 NPC 검수용 */
  talk(tid, stage, o) { freeRivalTalk(tid, stage || freeRivalStageOf(tid), o || { opts: [{ label: '닫기', fn: frvClose }] }); },
  npcTalk(tid) { freeRivalNpcTalk(tid, false); },
  mapTalk(tid) { freeRivalNpcTalk(tid, true); },
  tapTalk() { frvTap(); },
  closeTalk() { frvClose(); },
  talkState() { const g = id => { const e = document.getElementById(id); return e ? e.textContent : ''; }; return { open: RVT.open, tid: RVT.tid, stage: RVT.stage, i: RVT.i, n: (RVT.steps || []).length, ended: RVT.ended, text: g('frvdTx'), who: g('frvdWho'), role: g('frvdRole'), note: g('frvdNote'), opts: Array.from(document.querySelectorAll('#frvdOpts button')).map(b => b.textContent), cap: g('frvdCap') }; },
  hubOf(pid) { return freeRivalHubTid(pid); },
  stageOf(tid) { return freeRivalStageOf(tid); },
  npcIn() { try { return (M8C.npcs || []).filter(n => n.rivalTid).map(n => ({ tid: n.rivalTid, x: Math.round(n.x), y: Math.round(n.y), gone: !!n.rivalGone, sheet: n.sheet })); } catch (e) { return []; } },
  challengeSheet(tid) { freeChallengeSheet(tid); },
  goPort(pid) { freeEnterPort(pid); },
  officer() { try { const c = freeOfficerInfo(); return { route: freeRoute(), id: freeOfficerId(), name: c.name, nameEn: c.en, role: c.role, roleEn: c.roleEn, crewList: (S.crewList || []).slice(), aboard: Object.assign({}, S.crewAboard || {}), granted: (S.free && S.free.crewGranted) ? Object.assign({}, S.free.crewGranted) : {}, speed: (typeof m6SpeedBonus === 'function') ? m6SpeedBonus() : null, feeCut: (typeof m6TradeFeeCut === 'function') ? m6TradeFeeCut() : null, sell: (typeof m6SellBonus === 'function') ? m6SellBonus() : null, gun: (typeof m6GunBonus === 'function') ? m6GunBonus() : null }; } catch (e) { return null; } },
  ensureCrew() { try { return freeEnsureRouteCrew(freeRoute()); } catch (e) { return false; } },
  /* 1.1.7 — 부관 브리핑·핵심 순간 한마디 검수용 */
  advisor(kind, o) {
    try {
      const k = kind || 'duel70';
      const ctx = { tid: 'europe', wid: 'stonehenge', portId: 'london' };
      if (o && typeof o === 'object') Object.assign(ctx, o);
      if ((k === 'duel70' || k === 'conquered') && ctx.tid && freeRivalOut(ctx.tid)) ctx.tid = FREE_ORDER.find(t => !freeRivalOut(t)) || 'europe';
      freeAdvisorHide(false);
      const F = freeSt(); if (F && F.advisorSeen) delete F.advisorSeen[k];
      return freeAdvisorShow(k, ctx, null);
    } catch (e) { return false; }
  },
  advisorHide() { try { freeAdvisorHide(false); } catch (e) { } },
  advisorClose() { try { freeAdvisorHide(true); } catch (e) { } },
  advisorState() {
    try {
      const g = id => { const e = document.getElementById(id); return e ? e.textContent : ''; };
      const el = document.getElementById('frvadv'); const F = freeStRO();
      return { open: !!FREE.adv, shown: !!(el && el.classList.contains('show')), kind: FREE.adv ? FREE.adv.kind : '', name: g('frvadvNm'), role: g('frvadvRl'), text: g('frvadvTx'), seen: (F && F.advisorSeen) ? Object.assign({}, F.advisorSeen) : {}, pending: FREE.advPending ? FREE.advPending.kind : '' };
    } catch (e) { return null; }
  },
  advisorMoment(kind, ctx) { return freeAdvisorMoment(kind, ctx || {}); },
  advisorIntro(rt) { try { if (rt) S.freeRoute = freeRouteNorm(rt); freeAdvisorIntro(rt || freeRoute()); } catch (e) { } },
  talks() { return FREE_RIVAL_TALK; }
};
