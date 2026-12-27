/* =========================================================================
   69 — 2026-12-26 (1.1.1) 자유 항해 · 5대 세계 유적 탐험 · 발견 CG 5장 · 세계 발견록 도감
   · 2026-12-27 (1.1.12) 5대 세계 유적 소문·단서·퍼즐·발견 문장 한/영 통윤문
   · 2026-12-27 (1.1.4) 모바일 가독성 긴급 패치 — 세계 발견록 카드 14.5~16u → 19~21u, 제목 26u,
     설명 1~2줄 요약(WONDER_LINE_SHORT) · 단서/보상/버튼 확대 · 줄 간격 1.5
   · 스토리용 「뱀의 계단」(37_m7_ruin.js)과는 완전히 별개의 자유 항해 전용 콘텐츠.
   · 5대 세계 유적 (100% 오리지널 아트·대사·이름):
       1. 북해·유럽   — 스톤헨지          (bristol · plymouth · london)
       2. 지중해      — 기자 대피라미드    (alexandria)
       3. 인도        — 타지마할          (calicut · cochin · goa)
       4. 동아시아    — 해안 석굴 사원     (busanpo · nagasaki)
       5. 아메리카    — 정글 계단 피라미드  (veracruz · havana)
   · 흐름: 인근 항구 여관·상회·교역소에서 소문(단서) 1줄 → 세계 해도·발견록에 유적 핀
           → 항구급 16비트 유적 맵(game/assets/ruins/*.webp) 직접 보행 → `!` 조사 2~4곳
           → 메인 조사 지점에서 선택 퍼즐 1개(정답 시 전리품 최대·오답 시 재도전)
           → 16비트 발견 CG(ruin_*.webp 800×450) + 금화·명성·희귀 유물 → 「세계 발견록」 기록
   · 저장: S.wonders (자유 모드 cac.freeSave 안에만 저장 — 스토리 저장 cac.m9save 절대 미침범)
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* =========================================================================
   0. 스타일 (해역 패권 지도와 같은 황동·양피지 톤)
   ========================================================================= */
(function () {
  try {
    if (document.getElementById('wd-style')) return;
    const st = document.createElement('style');
    st.id = 'wd-style';
    st.textContent = [
      /* 1.1.4 — 세계 발견록 · 유적 시트 모바일 가독성 (393px 기준 본문 19~21u · 제목 26u · 뱃지 19u) */
      '.wd-sum{padding:calc(var(--u)*12) calc(var(--u)*14);border-radius:calc(var(--u)*10);border:calc(var(--u)*1.3) solid rgba(201,163,83,.45);background:rgba(14,20,34,.72);text-align:left;margin-bottom:calc(var(--u)*10)}',
      '.wd-sum b{font-size:calc(var(--u)*26);color:#ffe6ab;font-weight:800;line-height:1.3}',
      '.wd-sum .sub{display:block;font-size:calc(var(--u)*20);color:#e0d3b3;line-height:1.55;margin-top:calc(var(--u)*5)}',
      '.wd-card{margin:calc(var(--u)*12) 0;padding:calc(var(--u)*13) calc(var(--u)*13);border-radius:calc(var(--u)*11);border:calc(var(--u)*1.4) solid rgba(201,163,83,.4);background:rgba(16,24,40,.74);text-align:left}',
      '.wd-card.found{border-color:rgba(120,220,150,.55);background:linear-gradient(180deg,rgba(16,36,28,.8),rgba(12,24,22,.8))}',
      '.wd-hd{display:flex;align-items:center;gap:calc(var(--u)*8)}',
      '.wd-no{flex:0 0 auto;width:calc(var(--u)*36);height:calc(var(--u)*36);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:calc(var(--u)*21);font-weight:800;color:#241606;background:linear-gradient(180deg,#e8c977,#b58c3c)}',
      '.wd-name{flex:1 1 auto;min-width:0;font-size:calc(var(--u)*26);font-weight:800;color:#ffe6ab;line-height:1.3}',
      '.wd-reg{display:inline-block;font-size:calc(var(--u)*19);font-weight:800;padding:calc(var(--u)*2.5) calc(var(--u)*9);border-radius:calc(var(--u)*999);border:calc(var(--u)*1.2) solid rgba(201,163,83,.65);color:#f8e4b0;background:rgba(30,24,12,.55);white-space:nowrap;line-height:1.35;vertical-align:middle;margin-left:calc(var(--u)*4)}',
      '.wd-badge{flex:0 0 auto;font-size:calc(var(--u)*19);font-weight:800;padding:calc(var(--u)*3) calc(var(--u)*9);border-radius:calc(var(--u)*999);border:calc(var(--u)*1.3) solid currentColor;white-space:nowrap;line-height:1.35}',
      '.wd-badge.found{color:#a8f0b8;background:rgba(70,160,96,.26)}',
      '.wd-badge.clue{color:#ffd98a;background:rgba(170,120,40,.28)}',
      '.wd-badge.off{color:#f3e6c4;background:rgba(90,78,54,.42)}',
      '.wd-sub{margin-top:calc(var(--u)*6);font-size:calc(var(--u)*19.5);color:#f0e5c8;line-height:1.5}',
      '.wd-sub .dim{color:#d2c4a0}',
      '.wd-sub .near{white-space:nowrap}',
      '.wd-sub b{color:#ffe6ab}',
      '.wd-line{margin-top:calc(var(--u)*7);font-size:calc(var(--u)*20.5);color:#ebdeb8;line-height:1.5}',
      '.wd-clue{margin-top:calc(var(--u)*8);padding:calc(var(--u)*8) calc(var(--u)*10);border-radius:calc(var(--u)*8);border:calc(var(--u)*1.1) solid rgba(201,163,83,.36);background:rgba(10,14,22,.5);font-size:calc(var(--u)*19.5);color:#e0d3b3;line-height:1.55}',
      '.wd-clue.on{color:#ffe6ab;border-color:rgba(255,210,122,.55);background:rgba(60,40,10,.42)}',
      '.wd-meta{margin-top:calc(var(--u)*8);font-size:calc(var(--u)*19.5);color:#e6d9b8;line-height:1.5}',
      '.wd-meta b{color:#ffe6ab}',
      '.wd-relic{margin-top:calc(var(--u)*7);font-size:calc(var(--u)*19.5);color:#ffd98c;line-height:1.55}',
      '.wd-relic b{color:#ffe6ab}',
      '.wd-btns{display:flex;flex-wrap:wrap;gap:calc(var(--u)*7);margin-top:calc(var(--u)*11)}',
      '.wd-btn{flex:1 1 calc(var(--u)*190);min-height:calc(var(--u)*54);padding:calc(var(--u)*7) calc(var(--u)*9);border-radius:calc(var(--u)*9);font-family:inherit;font-weight:800;font-size:calc(var(--u)*19.5);cursor:pointer;line-height:1.3}',
      '.wd-btn.primary{background:linear-gradient(180deg,#f0c65e,#b07a26);color:#231404;border:calc(var(--u)*1.4) solid #ffe6ab}',
      '.wd-btn.ghost{background:rgba(255,240,200,.06);color:#f0e2b6;border:calc(var(--u)*1.3) solid rgba(201,163,83,.5)}',
      '.wd-btn.off{background:rgba(60,52,36,.5);color:#c9b993;border:calc(var(--u)*1.2) dashed rgba(201,163,83,.4)}',
      '.wd-note{margin:calc(var(--u)*6) 0 calc(var(--u)*10);padding:calc(var(--u)*10) calc(var(--u)*12);border-radius:calc(var(--u)*8);border:calc(var(--u)*1.1) dashed rgba(201,163,83,.38);font-size:calc(var(--u)*19);color:#d2c4a0;line-height:1.55;text-align:left}',
      '.wd-q{margin:calc(var(--u)*4) 0 calc(var(--u)*10);padding:calc(var(--u)*11) calc(var(--u)*12);border-radius:calc(var(--u)*9);border:calc(var(--u)*1.3) solid rgba(201,163,83,.45);background:rgba(16,24,40,.74);font-size:calc(var(--u)*21);color:#ffe6ab;line-height:1.55;text-align:left;font-weight:700}',
      '.wd-opts{display:flex;flex-direction:column;gap:calc(var(--u)*8)}',
      '.wd-opt{display:block;width:100%;text-align:left;padding:calc(var(--u)*12) calc(var(--u)*13);min-height:calc(var(--u)*52);border-radius:calc(var(--u)*9);border:calc(var(--u)*1.3) solid rgba(201,163,83,.55);background:rgba(20,18,12,.6);color:#ffe8b6;font-family:inherit;font-weight:700;font-size:calc(var(--u)*20);line-height:1.42;cursor:pointer}',
      '.wd-opt:active{background:rgba(70,50,20,.8)}',
      '.wd-opt.bad{border-color:rgba(220,90,70,.85);background:rgba(70,20,14,.72);color:#ffb9a6;opacity:.85}',
      '.wd-opt.good{border-color:#8ee39a;background:rgba(30,90,56,.8);color:#d8ffe2}',
      '.wd-hint{margin-top:calc(var(--u)*8);padding:calc(var(--u)*8) calc(var(--u)*10);border-radius:calc(var(--u)*8);font-size:calc(var(--u)*19);line-height:1.55;color:#ffd9a0;border:calc(var(--u)*1.1) solid rgba(255,180,100,.5);background:rgba(60,30,10,.45)}',
      '.wd-msg{margin-top:calc(var(--u)*8);font-size:calc(var(--u)*19.5);line-height:1.55;color:#ffb9a6;font-weight:700}',
      '.wd-msg.ok{color:#a8f0bd}'
    ].join('\n');
    document.head.appendChild(st);
  } catch (e) { }
})();

/* =========================================================================
   1. 5대 세계 유적 데이터
      · walk / block 좌표는 맵 이미지(2304×1728) 실측 정규화 좌표.
        사각형 [x0,y0,x1,y1] / 타원 {e:[cx,cy,rx,ry], h:[내부rx,내부ry]}(h = 가운데 구멍).
      · walk 안이라도 block 에 걸리면 막힌다(돌벽·제단·물·건물).
   ========================================================================= */
const WONDER_ORDER = ['stonehenge', 'giza', 'taj_mahal', 'grotto', 'jungle_pyramid'];

const WONDERS = {
  /* ---------------------------------------------------------------- 1. 스톤헨지 */
  stonehenge: {
    id: 'stonehenge', ord: 1,
    name: { ko: '스톤헨지', en: 'Stonehenge' },
    sub: { ko: '「거인의 돌 원」', en: '“The Giants’ Ring”' },
    region: { ko: '북해·유럽', en: 'North Sea & Europe' }, terr: 'europe',
    nearPorts: ['bristol', 'plymouth', 'london'], port: 'bristol',
    chartPort: 'bristol', chartOff: [-150, -250],
    map: 'stonehenge', cg: 'ruin_stonehenge', w: 2304, h: 1728,
    spawn: [0.500, 0.962],
    walk: [
      [0.430, 0.935, 0.570, 1.000],                 /* 남쪽 흙길 */
      [0.447, 0.800, 0.548, 0.945],                 /* 문루 통로 ~ 돌길 아래 */
      [0.447, 0.545, 0.565, 0.812],                 /* 돌길 */
      { e: [0.500, 0.402, 0.232, 0.192], h: [0.176, 0.138] },   /* 바깥 돌 원(고리) */
      { e: [0.489, 0.395, 0.062, 0.082] },          /* 가운데 제단 둘레 포석 */
      [0.474, 0.466, 0.510, 0.548]                  /* 남쪽 이음길(제단 ↔ 고리) */
    ],
    block: [
      { e: [0.497, 0.372, 0.034, 0.031] },          /* 제단석 */
      { e: [0.358, 0.495, 0.014, 0.028] },          /* 고리 위 서 있는 돌(왼쪽) */
      { e: [0.696, 0.490, 0.014, 0.028] },          /* 고리 위 서 있는 돌(오른쪽) */
      /* 고리 돌길 위에 서 있는 큰 삼석문 기둥들 */
      { e: [0.469, 0.2215, 0.0145, 0.0165] }, { e: [0.531, 0.2215, 0.0145, 0.0165] },
      { e: [0.383, 0.278, 0.0130, 0.020] }, { e: [0.415, 0.285, 0.0130, 0.022] },
      { e: [0.589, 0.283, 0.0130, 0.022] }, { e: [0.624, 0.285, 0.0130, 0.020] }
    ],
    spots: [
      { id: 'gate', x: 0.500, y: 0.880, r: 92,
        name: { ko: '낡은 문루', en: 'The Old Gatehouse' },
        text: { ko: '참나무 문짝이 반쯤 열린 채 굳어 있다. 이끼 낀 문기둥에는 오래된 손자국이 패여 있고, 문 너머로 돌길이 돌 원을 향해 곧게 뻗어 있다.',
          en: 'The oak doors have frozen half open. Old handprints are worn into the moss on the gateposts, and beyond them a stone road runs straight toward the ring.' } },
      { id: 'trilithon', x: 0.500, y: 0.225, r: 95,
        name: { ko: '가장 높은 돌문', en: 'The Tallest Trilithon' },
        text: { ko: '거석 세 개가 두 기둥과 한 상인방을 이룬다. 동지의 첫 햇살이 바로 이 돌문을 지나 원의 한가운데를 비춘다고 전해진다.',
          en: 'Three great stones form two pillars and a lintel. Legend says the first light of the winter solstice passes through this very arch to touch the heart of the ring.' } },
      { id: 'altar', x: 0.497, y: 0.410, r: 104, main: true,
        name: { ko: '제단석', en: 'The Altar Stone' },
        text: { ko: '평평한 돌 위에 희미한 별자리 무늬가 새겨져 있다. 돌틈 사이로 무언가 반짝인다.',
          en: 'A faint constellation is carved into the flat stone. Something glints, wedged in a crack.' } }
    ],
    clue: { ko: '「동지의 첫 햇살이 가장 높은 돌문으로 들어와 제단석을 비추는 날, 거인의 원이 길을 연다더군. 해가 가장 짧은 날 새벽이라네.」',
      en: '“When the first light of the shortest day comes through the tallest trilithon and strikes the altar stone, the Giants’ Ring opens its way.”' },
    clueSrc: { ko: '브리스틀·플리머스·런던의 여관·상회·교역소', en: 'Inns, guilds and trade houses of Bristol, Plymouth and London' },
    puzzle: {
      title: { ko: '제단석의 별자리', en: 'The Altar Constellation' },
      q: { ko: '제단석의 별자리가 가리키는 돌문 — 해가 가장 짧은 날(동지) 첫 햇살이 지나가는 곳은?',
        en: 'The arch the altar constellation points to — where does the first light of the shortest day pass?' },
      hint: { ko: '「가장 높은 돌문 너머로 동지의 첫 햇살이 제단석에 내려앉는다.」',
        en: '“The first light of the winter solstice falls on the altar through the tallest trilithon.”' },
      choices: [
        { ko: '가장 높은 북쪽의 돌문', en: 'The tallest trilithon to the north' },
        { ko: '낮게 무너진 남쪽의 돌문', en: 'The low, fallen arch to the south' },
        { ko: '이끼 낀 문루의 참나무 문', en: 'The oak gate of the mossy gatehouse' }
      ], ans: 0
    },
    reward: { gold: 1200, fame: 12, clueBonus: 300 },
    relic: { ko: '새벽빛 서약석', en: 'Oathstone of Dawn',
      d: { ko: '동지의 첫 햇살 아래에서만 푸르게 빛나는 청동 조각. 거인의 원이 지켜 온 서약의 표징.', en: 'A bronze shard that glows blue only under the first light of the solstice — the token of the oath the Giants’ Ring has kept.' } },
    line: { ko: '솔즈베리 벌판 한가운데, 이끼 낀 거대한 돌문들이 원을 그리며 서 있다. 동지의 첫 햇살이 가장 높은 돌문을 지나 제단석에 닿는다는 전설이 내려온다.',
      en: 'In the middle of the Salisbury downs, mossy giants of stone stand in a ring. Legend says the first light of dawn passes the tallest arch and comes to rest on the altar stone.' },
    discover: { ko: '제단석의 별자리를 마침내 읽어 냈다 — 가장 높은 돌문으로 동지의 첫 햇살이 내려앉는다. 돌틈에서 청동 조각을 꺼내자 돌 원 전체가 잠시 푸르게 빛났다.',
      en: 'The constellation on the altar is read at last — on the shortest day, dawn falls through the tallest trilithon. As the bronze shard comes free from the crack, the whole ring glows blue for a breath.' }
  },

  /* ---------------------------------------------------------- 2. 기자 대피라미드 */
  giza: {
    id: 'giza', ord: 2,
    name: { ko: '기자 대피라미드', en: 'The Great Pyramid of Giza' },
    sub: { ko: '「모래를 삼킨 돌산」', en: '“The Stone Mountain”' },
    region: { ko: '지중해', en: 'Mediterranean' }, terr: 'med',
    nearPorts: ['alexandria'], port: 'alexandria',
    chartPort: 'alexandria', chartOff: [-260, -40],
    map: 'giza', cg: 'ruin_giza', w: 2304, h: 1728,
    spawn: [0.500, 0.965],
    walk: [
      [0.420, 0.930, 0.590, 0.995],                 /* 관문 앞 시장 길 */
      [0.466, 0.800, 0.524, 0.945],                 /* 관문 통로 */
      [0.440, 0.385, 0.535, 0.802],                 /* 큰 돌길(코즈웨이) */
      [0.330, 0.355, 0.700, 0.402],                 /* 피라미드 앞 광장 */
      [0.325, 0.215, 0.365, 0.402],                 /* 광장 왼쪽 곁길 */
      [0.645, 0.215, 0.700, 0.402],                 /* 광장 오른쪽 곁길 */
      [0.335, 0.552, 0.445, 0.592],                 /* 스핑크스 쪽 길 */
      [0.340, 0.590, 0.440, 0.688],                 /* 스핑크스 앞 광장 */
      [0.530, 0.607, 0.690, 0.667],                 /* 오벨리스크로 꺾어 내려가는 포석 길 */
      [0.663, 0.567, 0.780, 0.672]                  /* 오벨리스크 광장 */
    ],
    block: [
      [0.355, 0.020, 0.655, 0.357],                 /* 대피라미드 본체 */
      [0.374, 0.598, 0.426, 0.660],                 /* 스핑크스 광장 천막 */
      [0.715, 0.500, 0.758, 0.648],                 /* 오벨리스크 받침대 */
      [0.668, 0.536, 0.698, 0.592],                 /* 작은 사당 1 */
      [0.668, 0.662, 0.698, 0.720]                  /* 작은 사당 2 */
    ],
    spots: [
      { id: 'gate', x: 0.495, y: 0.925, r: 92,
        name: { ko: '순례자의 문', en: 'The Pilgrim’s Gate' },
        text: { ko: '사막 관문 아래 상인들이 천막을 펼쳤다. 관문 안쪽의 넓은 돌길이 아득히 높은 돌산의 입구로 이어진다.',
          en: 'Merchants spread their awnings beneath the desert gate. Inside, a broad causeway runs on toward the doorway of the stone mountain.' } },
      { id: 'door', x: 0.498, y: 0.345, r: 96, main: true,
        name: { ko: '왕의 통로', en: 'The King’s Passage' },
        text: { ko: '돌산의 입구가 캄캄하게 열려 있다. 문설주에는 「별을 따는 자의 길」이라 적힌 상형문자가 줄지어 새겨져 있다.',
          en: 'The mouth of the stone mountain is dark. Down the doorpost runs a line of hieroglyphs reading “the way of the star-plucker.”' } },
      { id: 'obelisk', x: 0.735, y: 0.652, r: 96,
        name: { ko: '상형문자 오벨리스크', en: 'The Carved Obelisk' },
        text: { ko: '첨탑 가득 상형문자가 새겨져 있다. 맨 꼭대기에는 북쪽 하늘의 별을 꿰뚫는 화살표가 있다.',
          en: 'Hieroglyphs pack the needle from base to tip. At the top, an arrow pierces a star in the northern sky.' } },
      { id: 'sphinx', x: 0.334, y: 0.545, r: 96,
        name: { ko: '스핑크스 광장', en: 'The Sphinx’s Court' },
        text: { ko: '모래에 반쯤 묻힌 인면사자상이 동쪽을 바라본다. 오래된 턱 아래 짧은 상형문자 한 줄 — 「별의 인장은 북의 별을 따르는 자에게.」',
          en: 'Half sunk in sand, the lion-bodied guardian faces east. Beneath its weathered jaw a single short line: “The Star Seal belongs to the one who follows the northern star.”' } }
    ],
    clue: { ko: '「관문을 지나 사막 길을 곧장 올라가게. 오벨리스크의 화살표는 사막이 아니라 북쪽 하늘의 별을 가리킨다더군.」',
      en: '“Go straight up the desert causeway beyond the gate. The arrow on the obelisk points at a star in the northern sky, not at the dunes.”' },
    clueSrc: { ko: '알렉산드리아 상회·여관·교역소', en: 'The guild, inn and trade house of Alexandria' },
    puzzle: {
      title: { ko: '상형문자의 수수께끼', en: 'The Hieroglyph Riddle' },
      q: { ko: '오벨리스크와 피라미드 입구에 새겨진 「별을 따는 자의 길」 — 상형문자가 가리키는 별은?',
        en: '“The way of the star-plucker” carved on the obelisk and the pyramid door — which star do the glyphs point to?' },
      hint: { ko: '「오벨리스크 꼭대기의 화살표는 북쪽 하늘의 별을 꿰뚫는다.」',
        en: '“The arrow atop the obelisk pierces a star in the northern sky.”' },
      choices: [
        { ko: '사막을 가르는 번개', en: 'Lightning that splits the desert' },
        { ko: '북쪽 하늘의 북극성', en: 'The pole star in the northern sky' },
        { ko: '바다를 삼키는 뱀', en: 'The serpent that swallows the sea' }
      ], ans: 1
    },
    reward: { gold: 1600, fame: 16, clueBonus: 350 },
    relic: { ko: '별의 인장', en: 'Star Seal',
      d: { ko: '북극성을 닮은 여덟 갈래 청금석 인장. 사막의 별지기가 이로 밤하늘을 재었다.', en: 'An eight-rayed lapis seal shaped like the pole star. The star-readers of the desert measured the night sky with it.' } },
    line: { ko: '카이로 관문 너머 사막에 하늘을 삼키는 돌산이 솟아 있다. 그 발치에는 인면사자상과 상형문자가 새겨진 오벨리스크가 병풍처럼 늘어서 있다.',
      en: 'Beyond the Cairo gate a stone mountain rises to swallow the sky. At its feet stand a lion-bodied guardian and an obelisk packed with hieroglyphs.' },
    discover: { ko: '문설주와 오벨리스크의 상형문자를 맞춰 읽었다 — 별을 따는 자의 길은 북쪽 하늘의 북극성을 가리킨다. 봉인이 풀리며 피라미드 깊은 틈에서 청금석 인장이 손에 들어왔다.',
      en: 'Doorpost and obelisk fit together at last — the way of the star-plucker points to the pole star. The seal gives way, and from a deep crack the lapis Star Seal comes into your hand.' }
  },

  /* --------------------------------------------------------------- 3. 타지마할 */
  taj_mahal: {
    id: 'taj_mahal', ord: 3,
    name: { ko: '타지마할', en: 'Taj Mahal' },
    sub: { ko: '「하얀 연꽃의 궁전」', en: '“The White Lotus Palace”' },
    region: { ko: '인도', en: 'India' }, terr: 'afro_ind',
    nearPorts: ['calicut', 'cochin', 'goa'], port: 'calicut',
    chartPort: 'calicut', chartOff: [70, -250],
    map: 'taj_mahal', cg: 'ruin_taj_mahal', w: 2304, h: 1728,
    spawn: [0.497, 0.745],
    walk: [
      [0.072, 0.149, 0.928, 0.180],                 /* 맨 위 횡길 */
      [0.072, 0.282, 0.317, 0.306], [0.683, 0.282, 0.928, 0.306],   /* 위쪽 횡길(좌·우) */
      [0.312, 0.385, 0.688, 0.408],                 /* 영묘 테라스 앞 큰 광장길(위) */
      [0.348, 0.406, 0.664, 0.440],                 /* 영묘 테라스 앞 큰 광장길(아래) */
      [0.094, 0.483, 0.427, 0.529], [0.576, 0.483, 0.906, 0.529],   /* 가운데 횡길(운하 위) */
      [0.072, 0.708, 0.430, 0.752], [0.570, 0.708, 0.928, 0.752],   /* 아래 횡길(좌·우) */
      [0.420, 0.732, 0.580, 0.757],                 /* 연못 아래 문 앞 */
      [0.167, 0.875, 0.3125, 0.900], [0.6875, 0.875, 0.823, 0.900], /* 맨 아래 횡길 */
      [0.072, 0.149, 0.094, 0.875],                 /* 왼쪽 바깥 길 V1 */
      [0.192, 0.149, 0.218, 0.440], [0.205, 0.420, 0.240, 0.875],   /* V2 위·아래 */
      [0.317, 0.149, 0.354, 0.440], [0.646, 0.149, 0.683, 0.440],   /* 영묘 좌우 옆길 */
      [0.375, 0.440, 0.423, 0.752], [0.576, 0.440, 0.624, 0.752],   /* 연못 좌우 중앙길 */
      [0.782, 0.149, 0.808, 0.440], [0.760, 0.420, 0.795, 0.875],   /* V7 위·아래 */
      [0.905, 0.149, 0.928, 0.875],                 /* 오른쪽 바깥 길 V8 */
      [0.352, 0.165, 0.653, 0.353],                 /* 백대리석 테라스 */
      [0.452, 0.350, 0.542, 0.388]                  /* 테라스 계단 */
    ],
    block: [
      [0.468, 0.448, 0.524, 0.730],                 /* 긴 반영 연못 */
      [0.156, 0.531, 0.375, 0.551], [0.624, 0.531, 0.844, 0.551],   /* 좌우 운하 */
      [0.405, 0.163, 0.610, 0.303],                 /* 백대리석 영묘 본체 */
      [0.352, 0.165, 0.385, 0.205], [0.620, 0.165, 0.653, 0.205],   /* 미나레트 위 */
      [0.352, 0.305, 0.385, 0.353], [0.620, 0.305, 0.653, 0.353]    /* 미나레트 아래 */
    ],
    spots: [
      { id: 'pool', x: 0.423, y: 0.600, r: 96,
        name: { ko: '반영의 못', en: 'The Mirror Pool' },
        text: { ko: '긴 연못의 양 끝에서 분수가 솟는다. 수면에 비친 하얀 돔이 조금씩 흔들리고, 물길은 정원을 정확히 넷으로 갈라 놓았다.',
          en: 'Fountains rise at both ends of the long pool. The white dome trembles in the water, and the channels divide the garden into four exact quarters.' } },
      { id: 'door', x: 0.497, y: 0.330, r: 98, main: true,
        name: { ko: '백대리석 문', en: 'The Marble Door' },
        text: { ko: '하얀 대리석 영묘의 아치가 길게 열려 있다. 문 위에는 연꽃잎을 겹겹이 새긴 부조가, 그 위로 커다란 돔이 하늘을 떠받치고 있다.',
          en: 'The white marble arch stands open. Above it, reliefs of layered lotus petals, and over them a great dome holds up the sky.' } },
      { id: 'mosque', x: 0.100, y: 0.470, r: 96,
        name: { ko: '붉은 사암 예배당', en: 'The Red Sandstone Chapel' },
        text: { ko: '정원 서쪽의 붉은 사암 건물이다. 문설주에 「네 물길이 한 중심을 가리킨다」는 글귀가 새겨져 있다.',
          en: 'A red sandstone building on the garden’s west side. Its doorpost reads: “Four channels point to one heart.”' } }
    ],
    clue: { ko: '「붉은 사암 문을 지나 긴 연못을 따라가게. 하얀 돔은 보름달 아래 핀 연꽃을 닮았다고들 하지. 돔 꼭대기의 연꽃 조각을 보면 알 걸세.」',
      en: '“Past the red sandstone gate, follow the long pool. They say the white dome is like a lotus blooming under a full moon — look at the lotus finial on its crown and you will know.”' },
    clueSrc: { ko: '캘리컷·코친·고아의 여관·상회·교역소', en: 'Inns, guilds and trade houses of Calicut, Cochin and Goa' },
    puzzle: {
      title: { ko: '돔의 비밀', en: 'The Dome’s Secret' },
      q: { ko: '정원의 네 물길이 가리키는 중심 — 백대리석 돔 꼭대기를 장식한 것은?',
        en: 'The heart that the four garden channels point to — what crowns the white marble dome?' },
      hint: { ko: '「하얀 돔은 보름달 아래 핀 연꽃을 닮았다.」',
        en: '“The white dome is like a lotus blooming under a full moon.”' },
      choices: [
        { ko: '보름달 아래 핀 연꽃', en: 'A lotus blooming under a full moon' },
        { ko: '사막의 모래언덕', en: 'A dune of the desert' },
        { ko: '바다의 소라', en: 'A conch of the sea' }
      ], ans: 0
    },
    reward: { gold: 1800, fame: 18, clueBonus: 400 },
    relic: { ko: '연꽃 백옥 조각', en: 'White Jade Lotus',
      d: { ko: '돔 꼭대기에서 떨어져 나온 듯한 백옥 연꽃 조각. 만지면 손끝이 서늘하고 물빛이 돈다.', en: 'A white jade lotus shard, as if fallen from the dome’s crown. It is cool to the touch and carries a shimmer of water.' } },
    line: { ko: '큰 강가 정원 한가운데, 달빛을 머금은 듯한 하얀 대리석 돔 궁전이 긴 연못에 그림자를 드리운다. 붉은 사암 문을 지나면 사계절 정원의 물길이 길을 안내한다.',
      en: 'At the heart of a riverside garden, a white marble dome seems to hold the moonlight, mirrored in a long pool. Past the red sandstone gate, the garden’s water channels lead the way.' },
    discover: { ko: '돔 위의 부조와 네 물길이 가리키는 중심을 확인했다 — 하얀 돔은 보름달 아래 핀 연꽃이다. 영묘의 문틈에서 백옥 연꽃 조각을 찾아냈다.',
      en: 'The reliefs on the dome and the four channels tell the same story — the white dome is a lotus under a full moon. From a seam in the tomb door, the white jade lotus comes free.' }
  },

  /* --------------------------------------------------------- 4. 해안 석굴 사원 */
  grotto: {
    id: 'grotto', ord: 4,
    name: { ko: '해안 석굴 사원', en: 'The Coastal Grotto Shrine' },
    sub: { ko: '「파도 위의 큰 부처」', en: '“The Great Buddha Above the Tide”' },
    region: { ko: '동아시아', en: 'East Asia' }, terr: 'east_asia',
    nearPorts: ['busanpo', 'nagasaki'], port: 'busanpo',
    chartPort: 'busanpo', chartOff: [130, -110],
    map: 'grotto', cg: 'ruin_grotto', w: 2304, h: 1728,
    spawn: [0.438, 0.792],
    walk: [
      [0.304, 0.745, 0.678, 0.840],                 /* 돌 부두 */
      [0.552, 0.820, 0.594, 0.935],                 /* 나무 잔교 */
      [0.378, 0.595, 0.498, 0.745],                 /* 아래 돌계단 + 중간 쉼터 */
      [0.378, 0.470, 0.498, 0.597],                 /* 위 돌계단 */
      [0.168, 0.348, 0.700, 0.475],                 /* 큰 돌 테라스 */
      [0.660, 0.400, 0.760, 0.475],                 /* 오른쪽 사다리 계단 */
      [0.720, 0.340, 0.848, 0.405],                 /* 오른쪽 쉼터 */
      [0.800, 0.225, 0.850, 0.345],                 /* 절벽 위 계단 */
      [0.760, 0.145, 0.876, 0.245]                  /* 절벽 위 마당 */
    ],
    block: [
      [0.345, 0.120, 0.515, 0.350],                 /* 석굴 큰 부처 */
      [0.243, 0.317, 0.309, 0.432], [0.550, 0.317, 0.615, 0.432],   /* 두 정자 */
      [0.391, 0.372, 0.412, 0.412], [0.478, 0.372, 0.498, 0.412],   /* 석등 */
      [0.420, 0.392, 0.455, 0.432],                 /* 향로 */
      [0.820, 0.022, 0.945, 0.150],                 /* 절벽 위 암자 */
      [0.700, 0.020, 0.770, 0.200]                  /* 망루 */
    ],
    spots: [
      { id: 'dock', x: 0.572, y: 0.885, r: 96,
        name: { ko: '나룻터', en: 'The Landing' },
        text: { ko: '작은 나룻배 한 척이 파도에 흔들린다. 부두 끝에는 낡은 밧줄과 함께 「이 위로는 바다의 숨을 세며 오르라」는 푯말이 서 있다.',
          en: 'A small boat rocks on the swell. At the pier’s end, beside a frayed rope, a wooden sign reads: “Climb from here counting the sea’s breath.”' } },
      { id: 'buddha', x: 0.430, y: 0.375, r: 100, main: true,
        name: { ko: '석굴의 큰 부처', en: 'The Great Buddha of the Grotto' },
        text: { ko: '동굴 안의 돌부처가 반쯤 감은 눈으로 바다를 내려다본다. 무릎 앞 향로에는 식지 않은 향 연기가 피어오르고, 옆 석등에 글귀가 새겨져 있다.',
          en: 'Seated in the cave, the stone Buddha watches the sea with half-closed eyes. Incense still curls from the burner at its knee, and a verse is cut into the lantern beside it.' } },
      { id: 'hermitage', x: 0.867, y: 0.175, r: 96,
        name: { ko: '절벽 위 암자', en: 'The Cliff Hermitage' },
        text: { ko: '절벽 꼭대기의 기와집이다. 문 앞에 「파도가 열 번 부서질 때마다 하나의 숨결을 새긴다」는 묵서가 남아 있다.',
          en: 'A tiled hermitage on the cliff top. Before its door, brush-written lines remain: “Each time the wave breaks ten times over, carve one breath.”' } },
      { id: 'tower', x: 0.735, y: 0.205, r: 96,
        name: { ko: '망루', en: 'The Watchtower' },
        text: { ko: '소나무 사이로 선 망루에서 석굴과 바다가 한눈에 내려다보인다. 먼 바다에 돛 하나가 지나간다.',
          en: 'From the watchtower among the pines the grotto and the sea lie open below. A single sail passes far out on the water.' } }
    ],
    clue: { ko: '「부두에서 돌계단을 따라 오르게. 석등에 적힌 글은 「파도가 열 번 부서질 때마다, 잠든 바다의 숨결을 새기라」였지. 큰 부처 앞 향로를 살펴보게.」',
      en: '“Climb the stone steps from the quay. The lantern reads: ‘Each time the wave breaks ten times, carve the breath of the sleeping sea.’ Look to the censer before the great Buddha.”' },
    clueSrc: { ko: '부산포·나가사키의 여관·상회·교역소', en: 'Inns, guilds and trade houses of Busanpo and Nagasaki' },
    puzzle: {
      title: { ko: '석등의 글', en: 'The Lantern Verse' },
      q: { ko: '향로 옆 석등에 새겨진 글 — 「파도가 열 번 부서질 때마다 무엇을 새기라」 했는가?',
        en: 'The verse on the lantern by the censer — “each time the wave breaks ten times, carve what?”' },
      hint: { ko: '「잠든 바다의 숨결을 새기라.」',
        en: '“Carve the breath of the sleeping sea.”' },
      choices: [
        { ko: '폭풍의 이름', en: 'The name of the storm' },
        { ko: '잠든 바다의 숨결', en: 'The breath of the sleeping sea' },
        { ko: '뱃사람의 노래', en: 'The song of the sailors' }
      ], ans: 1
    },
    reward: { gold: 2000, fame: 20, clueBonus: 450 },
    relic: { ko: '파도무늬 석향로', en: 'Wave-Pattern Stone Censer',
      d: { ko: '뚜껑에 파도무늬가 새겨진 작은 석향로. 안에서 맑은 향이 끊이지 않는다.', en: 'A small stone censer carved with waves on its lid. A clear fragrance rises from it without cease.' } },
    line: { ko: '파도가 부서지는 절벽 한가운데, 동굴처럼 뚫린 석굴에 거대한 돌부처가 앉아 바다를 내려다본다. 부두에서 돌계단을 따라 오르면 향로 연기가 계단을 감싼다.',
      en: 'In the face of a sea-washed cliff, a great stone Buddha sits in an open grotto looking down at the water. Climb the stone steps from the quay and incense smoke curls around the stairs.' },
    discover: { ko: '석등과 암자에 남은 글을 맞췄다 — 파도가 열 번 부서질 때마다 새겨야 할 것은 잠든 바다의 숨결이다. 향로 아래 봉인이 풀리며 파도무늬 석향로가 드러났다.',
      en: 'Lantern and hermitage agree at last — what must be carved each time the wave breaks ten times is the breath of the sleeping sea. The seal beneath the censer opens, and the wave-pattern stone censer is revealed.' }
  },

  /* ----------------------------------------------------- 5. 정글 계단 피라미드 */
  jungle_pyramid: {
    id: 'jungle_pyramid', ord: 5,
    name: { ko: '정글 계단 피라미드', en: 'The Jungle Step Pyramid' },
    sub: { ko: '「하늘을 오르는 돌계단」', en: '“Stairway to the Canopy Sky”' },
    region: { ko: '아메리카', en: 'The Americas' }, terr: 'americas',
    nearPorts: ['veracruz', 'havana'], port: 'veracruz',
    chartPort: 'veracruz', chartOff: [130, -250],
    map: 'jungle_pyramid', cg: 'ruin_jungle_pyramid', w: 2304, h: 1728,
    spawn: [0.500, 0.952],
    walk: [
      [0.468, 0.862, 0.532, 0.970],                 /* 나무 잔교 */
      [0.462, 0.800, 0.542, 0.870],                 /* 돌길 아래 */
      [0.452, 0.579, 0.550, 0.802],                 /* 옛 돌길 */
      [0.352, 0.430, 0.652, 0.579],                 /* 제단 광장 */
      [0.463, 0.205, 0.535, 0.430],                 /* 피라미드 중앙 계단 */
      [0.452, 0.186, 0.550, 0.212]                  /* 꼭대기 신전 앞 마당 */
    ],
    block: [
      [0.452, 0.020, 0.550, 0.192],                 /* 꼭대기 신전 */
      [0.472, 0.472, 0.536, 0.532],                 /* 제단 */
      [0.374, 0.430, 0.402, 0.485], [0.406, 0.420, 0.430, 0.465],   /* 비석 줄 위(왼쪽) */
      [0.575, 0.408, 0.604, 0.466], [0.604, 0.430, 0.625, 0.485],   /* 비석 줄 위(오른쪽) */
      [0.374, 0.512, 0.394, 0.572], [0.415, 0.512, 0.434, 0.570],   /* 비석 줄 아래(왼쪽) */
      [0.578, 0.512, 0.599, 0.572], [0.606, 0.505, 0.625, 0.568],   /* 비석 줄 아래(오른쪽) */
      [0.432, 0.392, 0.453, 0.432], [0.552, 0.392, 0.570, 0.432],   /* 계단 앞 기둥 */
      [0.420, 0.820, 0.445, 0.895]                  /* 나룻터 옆 돌머리 */
    ],
    spots: [
      { id: 'head', x: 0.450, y: 0.850, r: 96,
        name: { ko: '돌머리 조각상', en: 'The Stone Head' },
        text: { ko: '나룻터 옆 풀숲에 커다란 돌머리 조각이 놓여 있다. 이빨을 드러낸 얼굴이 강 건너편을 향하고 있다.',
          en: 'A great carved stone head lies in the grass beside the landing, its bared teeth turned toward the far bank.' } },
      { id: 'altar', x: 0.504, y: 0.545, r: 98, main: true,
        name: { ko: '제단 광장', en: 'The Altar Courtyard' },
        text: { ko: '비석들이 양옆으로 늘어선 광장 한가운데 평평한 제단이 있다. 제단 옆면에는 계단을 오르는 사자의 부조가 새겨져 있다.',
          en: 'In the middle of a courtyard lined with stelae sits a flat altar. Its side bears a relief of a herald climbing a stairway.' } },
      { id: 'summit', x: 0.500, y: 0.185, r: 96,
        name: { ko: '꼭대기 신전', en: 'The Summit Shrine' },
        text: { ko: '계단 끝 언덕의 작은 신전. 낡은 문기둥에 제단과 같은 무늬 — 재규어 머리를 한 손에 든 사자의 모습이 남아 있다.',
          en: 'A small shrine at the head of the stairs. Its worn doorpost bears the same image as the altar: a herald holding a jaguar-headed sceptre.' } }
    ],
    clue: { ko: '「나룻배를 대고 옛 돌길을 따라 걸어가게. 제단 광장의 부조에는 계단을 오르는 사자가 재규어 머리의 홀을 들고 있지. 꼭대기 신전 문양과 맞춰 보게.」',
      en: '“Tie up at the landing and follow the old causeway. The relief in the altar courtyard shows a herald climbing the stairs with a jaguar-headed sceptre. Match it with the summit shrine.”' },
    clueSrc: { ko: '베라크루즈·아바나의 여관·상회·교역소', en: 'Inns, guilds and trade houses of Veracruz and Havana' },
    puzzle: {
      title: { ko: '부조의 사자', en: 'The Herald in Relief' },
      q: { ko: '제단과 신전에 새겨진 계단을 오르는 사자 — 그 손에 든 것은?',
        en: 'The herald climbing the stairs on altar and shrine — what is held in his hand?' },
      hint: { ko: '「계단을 오르는 사자가 재규어 머리의 홀을 들고 있다.」',
        en: '“The herald on the stairs holds a jaguar-headed sceptre.”' },
      choices: [
        { ko: '옥으로 만든 원반', en: 'A disc of jade' },
        { ko: '깃털 달린 창', en: 'A feathered spear' },
        { ko: '재규어 머리의 홀', en: 'A jaguar-headed sceptre' }
      ], ans: 2
    },
    reward: { gold: 2400, fame: 24, clueBonus: 500 },
    relic: { ko: '재규어 옥가면', en: 'Jaguar Jade Mask',
      d: { ko: '재규어 이빨을 새긴 옥가면 조각. 빛을 받으면 정글의 이슬처럼 푸르게 번들거린다.', en: 'A jade mask shard carved with jaguar fangs. In the light it gleams green as jungle dew.' } },
    line: { ko: '강 상류 정글 깊은 곳, 이끼와 덩굴이 덮인 계단 피라미드가 하늘을 향해 솟았다. 나룻터에서 옛 돌길을 따라가면 제단 광장과 꼭대기 신전이 차례로 모습을 드러낸다.',
      en: 'Deep in the upper jungle, a stepped pyramid wrapped in moss and vine rises toward the sky. From the landing, the old causeway leads to the altar courtyard and, higher still, the summit shrine.' },
    discover: { ko: '제단 광장과 꼭대기 신전의 부조가 같은 장면을 가리키고 있었다 — 계단을 오르는 사자는 재규어 머리의 홀을 들고 있다. 신전 깊숙한 틈에서 재규어 옥가면을 꺼냈다.',
      en: 'Altar and summit reliefs tell the same tale — the herald climbing the stairs carries a jaguar-headed sceptre. From a deep crack in the shrine the jaguar jade mask comes free.' }
  }
};

/* 1.1.4 — 세계 발견록 카드용 1~2줄 요약 (장문 w.line 은 데이터로 남겨 둔다) */
const WONDER_LINE_SHORT = {
  stonehenge: { ko: '솔즈베리 벌판의 거대한 돌 원 — 동지의 첫 햇살이 제단석에 닿는다.', en: 'A ring of giant stones on Salisbury Plain — the solstice dawn touches the altar.' },
  giza: { ko: '사막 위로 솟은 돌산 — 인면사자상과 상형문자 오벨리스크가 길을 안내한다.', en: 'A stone mountain above the desert — its sphinx and carved obelisk show the way.' },
  taj_mahal: { ko: '긴 연못에 비친 하얀 대리석 돔 궁전 — 사계절 정원의 물길을 따라.', en: 'A white marble domed palace mirrored in a long pool — follow the garden’s channels.' },
  grotto: { ko: '파도 부서지는 절벽의 석굴 — 거대한 돌부처가 바다를 내려다본다.', en: 'A cliffside grotto above the waves — a great stone Buddha watches over the sea.' },
  jungle_pyramid: { ko: '정글 깊은 곳 계단 피라미드 — 제단 광장과 꼭대기 신전.', en: 'A stepped pyramid deep in the jungle — altar courtyard and summit shrine.' }
};

/* 런타임 정의(이미지·좌표·캐시) — WONDERS 원본은 그대로 두고 참조만 만든다 */
function wonderDef(id) {
  const w = WONDERS[id]; if (!w) return null;
  if (!w._rt) w._rt = { id: w.id, w: w.w, h: w.h, walk: w.walk, block: w.block, spots: w.spots, spawn: w.spawn };
  return w._rt;
}
function wonderActive(id) { return (typeof WONDER !== 'undefined' && WONDER.id === id); }

/* =========================================================================
   2. 상태 · 저장 (S.wonders — 자유 모드 cac.freeSave 안에만 저장)
   ========================================================================= */
function wonderStRO() {
  try { return (typeof S !== 'undefined' && S && S.wonders && typeof S.wonders === 'object') ? S.wonders : null; } catch (e) { return null; }
}
function wonderSt() {
  if (typeof S === 'undefined' || !S) return { v: 1, cl: {}, found: {}, sp: {}, relic: [] };
  if (!S.wonders || typeof S.wonders !== 'object') S.wonders = { v: 1, cl: {}, found: {}, sp: {}, relic: [] };
  const W = S.wonders;
  if (!W.cl || typeof W.cl !== 'object') W.cl = {};
  if (!W.found || typeof W.found !== 'object') W.found = {};
  if (!W.sp || typeof W.sp !== 'object') W.sp = {};
  if (!Array.isArray(W.relic)) W.relic = [];
  return W;
}
function wonderHasClue(id) { const W = wonderStRO(); return !!(W && W.cl && W.cl[id]); }
function wonderIsFound(id) { const W = wonderStRO(); return !!(W && W.found && W.found[id]); }
function wonderFoundCount() {
  const W = wonderStRO(); let n = 0;
  for (const id of WONDER_ORDER) if (W && W.found && W.found[id]) n++;
  return n;
}
function wonderSpotsSeen(id) {
  const W = wonderStRO();
  if (!W || !W.sp || !W.sp[id]) return 0;
  return Object.keys(W.sp[id]).length;
}
function wonderSave() {
  try { if (typeof freeSave === 'function' && typeof freeOn === 'function' && freeOn()) freeSave(); } catch (e) { }
}
function wonderNearPort(portId) {
  if (!portId) return null;
  for (const id of WONDER_ORDER) { const w = WONDERS[id]; if (w.nearPorts.indexOf(portId) >= 0) return w; }
  return null;
}
function wonderPortName(pid) { try { return (typeof trPortName === 'function') ? trPortName(pid) : pid; } catch (e) { return pid; } }

/* =========================================================================
   3. 보행 판정 (walk ∪ 사각형/타원 − block)
   ========================================================================= */
function wdInShape(s, x, y) {
  if (Array.isArray(s)) return x >= s[0] && x <= s[2] && y >= s[1] && y <= s[3];
  if (s && s.e) {
    const dx = (x - s.e[0]) / s.e[2], dy = (y - s.e[1]) / s.e[3];
    if (dx * dx + dy * dy > 1) return false;
    if (s.h) { const hx = (x - s.e[0]) / s.h[0], hy = (y - s.e[1]) / s.h[1]; if (hx * hx + hy * hy < 1) return false; }
    return true;
  }
  return false;
}
function wonderWalkAt(d, nx, ny) {
  let ok = false;
  for (const s of (d.walk || [])) { if (wdInShape(s, nx, ny)) { ok = true; break; } }
  if (!ok) return false;
  for (const s of (d.block || [])) { if (wdInShape(s, nx, ny)) return false; }
  return true;
}
function wonderCanWalk(d, px, py, r) {
  const nx = px / d.w, ny = py / d.h;
  const rx = (r || 0) / d.w, ry = (r || 0) / d.h;
  return wonderWalkAt(d, nx, ny) && wonderWalkAt(d, nx - rx, ny) && wonderWalkAt(d, nx + rx, ny) && wonderWalkAt(d, nx, ny - ry) && wonderWalkAt(d, nx, ny + ry);
}
/* 몸통 판정 — 중심 ±4px, 위아래 ±8px (m8city 의 m8cFree 와 같은 감각) */
function wonderFree(d, x, y) {
  return wonderCanWalk(d, x, y, 4) && wonderCanWalk(d, x, y - 8, 4) && wonderCanWalk(d, x, y + 8, 4);
}

/* =========================================================================
   4. 이미지 (유적 맵 · 발견 CG)
   ========================================================================= */
const WONDER_IMGS = {};
function wonderMapUrl(w) {
  try {
    const B = (typeof assetBaseURL === 'function') ? assetBaseURL() : '';
    const M = window.ASSET_MANIFEST;
    if (M && M.ruins && M.ruins[w.map] && M.ruins[w.map].u) return B + M.ruins[w.map].u;
    return B + 'assets/ruins/' + w.map + '.webp';
  } catch (e) { return 'assets/ruins/' + w.map + '.webp'; }
}
function wonderImg(id) {
  const w = WONDERS[id]; if (!w) return null;
  if (WONDER_IMGS[id]) return WONDER_IMGS[id];
  const im = new Image();
  try { im.crossOrigin = 'anonymous'; } catch (e) { }
  im.decoding = 'async';
  im.onload = function () { try { if (!w._rt) wonderDef(id); w._rt._imgOk = true; } catch (e) { } };
  im.src = wonderMapUrl(w);
  WONDER_IMGS[id] = im;
  return im;
}
function wonderCgUrl(id) {
  const w = WONDERS[id]; if (!w) return '';
  try { return (typeof m9CgUrl === 'function') ? m9CgUrl(w.cg) : 'assets/img/cg/' + w.cg + '.webp'; } catch (e) { return 'assets/img/cg/' + w.cg + '.webp'; }
}

/* =========================================================================
   5. 단서(소문) 획득 · 토스트
   ========================================================================= */
function wonderClueGet(id, quiet) {
  const w = WONDERS[id]; if (!w) return false;
  if (typeof freeOn !== 'function' || !freeOn()) return false;
  const W = wonderSt();
  if (W.cl[id]) return false;
  W.cl[id] = Date.now();
  try { if (typeof sfx === 'function') sfx('coin', .35); } catch (e) { }
  if (!quiet) {
    try {
      toast(T('📜 소문 획득 — ' + w.name.ko + ': ' + w.clue.ko + '  (🏛 세계 발견록에 단서가 기록되었습니다 — 인근 항구 메뉴의 「🏛 유적 탐험」)',
        '📜 Rumour heard — ' + w.name.en + ': ' + w.clue.en + '  (Recorded in the World Wonders codex — use “🏛 Explore the wonder” in a nearby port’s menu)'), 6200);
    } catch (e) { }
  }
  wonderSave();
  /* 1.1.7 — 첫 유적 소문을 들은 순간, 탑승 중인 루트 부관이 한마디 (상황마다 1회) */
  try { if (typeof freeAdvisorMoment === 'function') freeAdvisorMoment('wonder', { wid: id }); } catch (e) { }
  return true;
}
/* 지금 이 항구에 '가까운 유적'이 있으면 반환 (현재 위치 기준) */
function wonderAtCurrentPort() {
  try {
    const pid = (typeof m9PortId === 'function') ? m9PortId() : '';
    return pid ? wonderNearPort(pid) : null;
  } catch (e) { return null; }
}

/* =========================================================================
   6. 세계 발견록 도감 · 유적 정보 시트 · 퍼즐 시트 · 발견 CG 카드
   ========================================================================= */
function wonderStatusBadge(id) {
  if (wonderIsFound(id)) return '<span class="wd-badge found">✓ ' + T('발견 완료', 'Discovered') + '</span>';
  if (wonderHasClue(id)) return '<span class="wd-badge clue">📜 ' + T('단서 획득', 'Rumour heard') + '</span>';
  return '<span class="wd-badge off">· ' + T('미발견', 'Undiscovered') + '</span>';
}
function wonderCardHTML(id, noBtns) {
  const w = WONDERS[id];
  const found = wonderIsFound(id), clue = wonderHasClue(id);
  const spSeen = wonderSpotsSeen(id), spTot = w.spots.length;
  const isFree = (typeof freeOn === 'function') ? freeOn() : false;
  const ports = w.nearPorts.map(p => wonderPortName(p)).join(' · ');
  const bonus = w.reward.clueBonus || 0;
  const short = (typeof WONDER_LINE_SHORT !== 'undefined' && WONDER_LINE_SHORT[id]) ? T(WONDER_LINE_SHORT[id].ko, WONDER_LINE_SHORT[id].en) : T(w.line.ko, w.line.en);
  let h = '<div class="wd-card' + (found ? ' found' : '') + '" data-wdcard="' + id + '">' +
    '<div class="wd-hd"><span class="wd-no">' + w.ord + '</span>' +
    '<span class="wd-name">' + T(w.name.ko, w.name.en) + '<span class="wd-reg">' + T(w.region.ko, w.region.en) + '</span></span>' +
    wonderStatusBadge(id) + '</div>' +
    '<div class="wd-sub">' + T(w.sub.ko, w.sub.en) + ' <span class="near">· <span class="dim">' + T('인근 항구', 'Near ports') + '</span> <b>' + ports + '</b></span></div>' +
    '<div class="wd-line">' + short + '</div>' +
    '<div class="wd-clue' + (clue ? ' on' : '') + '">📜 ' + (clue ? T(w.clue.ko, w.clue.en)
      : T('소문 미획득 — 인근 항구의 여관·상회·교역소에서 듣습니다 (퍼즐 힌트 · 금화 보너스).',
        'No rumour yet — ask at a nearby port’s inn, guild or trade house (puzzle hint · bonus gold).')) + '</div>' +
    '<div class="wd-meta">' + T('조사 지점', 'Survey') + ' <b>' + spSeen + ' / ' + spTot + '</b> · ' +
    T('보상', 'Reward') + ' <b>' + T('금화 ' + num(w.reward.gold) + ' G · 명성 +' + w.reward.fame, num(w.reward.gold) + ' G · +' + w.reward.fame + ' fame') + '</b>' +
    (clue ? '<br>' + T('단서 보너스 <b>+' + num(bonus) + ' G</b>', 'Rumour bonus <b>+' + num(bonus) + ' gold</b>') : '') + '</div>' +
    (found ? '<div class="wd-relic">🏺 ' + T('희귀 유물 「' + w.relic.ko + '」 — ' + w.relic.d.ko, 'Rare relic “' + w.relic.en + '” — ' + w.relic.d.en) + '</div>' : '');
  if (noBtns) return h + '</div>';
  h += '<div class="wd-btns">';
  if (isFree) h += '<button type="button" class="wd-btn primary" data-wdact="go" data-wdid="' + id + '">🏛 ' + T(found ? '다시 탐험' : '탐험 시작', found ? 'Explore again' : 'Explore') + '</button>';
  h += '<button type="button" class="wd-btn ghost" data-wdact="travel" data-wdid="' + id + '">📍 ' + T('인근 항구로 이동', 'Nearby port') + '</button>';
  if (found) h += '<button type="button" class="wd-btn ghost" data-wdact="cg" data-wdid="' + id + '">🖼 ' + T('발견 CG 다시 보기', 'Discovery CG') + '</button>';
  h += '</div></div>';
  return h;
}
function wonderBindCardButtons() {
  const mb = document.querySelector('#modalBody'); if (!mb) return;
  mb.querySelectorAll('[data-wdact]').forEach(el => {
    el.onclick = (ev) => {
      ev.stopPropagation();
      const act = el.getAttribute('data-wdact'), id = el.getAttribute('data-wdid');
      const w = WONDERS[id]; if (!w) return;
      if (act === 'go') { closeSheet(); setTimeout(() => { try { wonderEnter(id); } catch (e) { } }, 140); }
      else if (act === 'travel') {
        if (typeof freeOn === 'function' && freeOn()) {
          closeSheet(); setTimeout(() => { try { fadeTo(() => { try { if (typeof freeEnterPort === 'function') freeEnterPort(w.port); } catch (e) { } }); } catch (e) { } }, 120);
        } else {
          try { toast(T('인근 항구로의 이동은 자유 항해 모드에서 쓸 수 있습니다', 'Fast travel to a nearby port works in Free Sail mode'), 2000); } catch (e) { }
        }
      } else if (act === 'cg') { closeSheet(); setTimeout(() => { try { wonderShowCg(id, true); } catch (e) { } }, 150); }
      else if (act === 'rumor') {
        if (typeof freeOn === 'function' && freeOn() && wonderAtCurrentPort() && wonderAtCurrentPort().id === id) {
          wonderClueGet(id); closeSheet(); setTimeout(() => { try { wonderOpenSheet(id, { port: (typeof m9PortId === 'function') ? m9PortId() : '' }); } catch (e) { } }, 160);
        }
      }
    };
  });
}
function wonderOpenCodex() {
  try {
    if (typeof openSheet !== 'function') return;
    const isFree = (typeof freeOn === 'function') ? freeOn() : false;
    const n = wonderFoundCount();
    let h = '<div class="wd-sum"><b>🏛 ' + T('세계 발견록 ' + n + ' / 5', 'World wonders ' + n + ' / 5') + '</b>' +
      '<span class="sub">' + T('다섯 해역에 잠든 5대 세계 유적. 인근 항구에서 소문을 듣고, 유적 맵을 직접 걸어 조사 지점(!)을 찾아 퍼즐을 풀면 발견 CG와 희귀 유물이 기록됩니다.',
        'Five world wonders across the five seas. Hear the rumour in a nearby port, walk the site, examine the ! points and solve the riddle to record each discovery CG and rare relic.') + '</span>' +
      (!isFree ? '<span class="sub" style="color:#ffb07a">' + T('※ 세계 유적 탐험은 타이틀 → 자유 항해 모드에서 도전할 수 있습니다.', '※ World wonder exploration is played in Free Sail mode.') + '</span>' : '') +
      '</div>';
    for (const id of WONDER_ORDER) h += wonderCardHTML(id);
    h += '<div class="wd-note">' + T('여는 방법 — ① 인근 항구의 「🏛 유적 탐험」 ② 메뉴 → 해역 패권 지도 → 「🏛 세계 발견록」 ③ 세계 해도의 🏛 핀. 소문을 들은 유적은 금빛, 발견한 유적은 초록으로 빛납니다. 기록은 자유 항해 저장(cac.freeSave)에만 남고 스토리 저장은 건드리지 않습니다.',
      'How to open — ① “🏛 Explore wonder” in a nearby port ② Menu → Sea dominance chart → “🏛 World wonders” ③ the 🏛 pins on the world chart. Ruins with a rumour glow gold; discovered ones glow green. Records live only in the free-save slot (cac.freeSave) — the story save is never touched.') + '</div>';
    openSheet(T('세계 발견록', 'World wonders codex'), h, [[T('닫기', 'Close'), closeSheet, 'ghost']]);
    const mb = document.querySelector('#modalBody'); if (mb) mb.classList.add('up-sheet');
    wonderBindCardButtons();
  } catch (e) { }
}
function wonderOpenSheet(id, opts) {
  try {
    const w = WONDERS[id]; if (!w) return;
    opts = opts || {};
    if (typeof openSheet !== 'function') return;
    const isFree = (typeof freeOn === 'function') ? freeOn() : false;
    const curPort = (opts.port != null) ? opts.port : ((typeof m9PortId === 'function') ? m9PortId() : '');
    const here = !!(curPort && w.nearPorts.indexOf(curPort) >= 0);
    const clue = wonderHasClue(id), found = wonderIsFound(id);
    /* 가까운 항구에서 열었다면 아직 단서가 없어도 「소문 묻기」로 바로 얻을 수 있게 한다 */
    let h = wonderCardHTML(id, true);
    if (!isFree) h += '<div class="wd-note" style="color:#ffb07a">' + T('※ 유적에 들어가 직접 탐험하려면 타이틀 → 자유 항해 모드로 시작하세요.', '※ To walk the site yourself, start from the title in Free Sail mode.') + '</div>';
    else if (here && !clue) h += '<div class="wd-note">' + T('이 항구의 여관·상회·교역소 안내인에게 「' + w.name.ko + ' 소문」을 묻거나 아래 「📜 소문 묻기」를 누르세요 — 퍼즐 힌트 + 금화 보너스 ' + num(w.reward.clueBonus || 0) + ' G.',
      'Ask a keeper here about ' + w.name.en + ', or tap “📜 Ask for the rumour” below — puzzle hint + ' + num(w.reward.clueBonus || 0) + ' gold bonus.') + '</div>';
    else if (clue) h += '<div class="wd-note">' + T('📜 단서의 출처 — ' + w.clueSrc.ko + '. 퍼즐 힌트로 쓰이고, 정답 시 금화 +' + num(w.reward.clueBonus || 0) + ' G.',
      '📜 Rumour source — ' + w.clueSrc.en + '. It hints at the puzzle and adds +' + num(w.reward.clueBonus || 0) + ' gold for a correct answer.') + '</div>';
    const btns = [];
    if (isFree) btns.push([T('🏛 탐험 시작', '🏛 Explore'), () => { closeSheet(); setTimeout(() => { try { wonderEnter(id, { port: curPort }); } catch (e) { } }, 120); }, 'primary']);
    if (isFree && here && !clue) btns.push([T('📜 소문 묻기', '📜 Ask for the rumour'), () => { wonderClueGet(id); closeSheet(); setTimeout(() => { try { wonderOpenSheet(id, { port: curPort }); } catch (e) { } }, 160); }, 'ghost']);
    if (found) btns.push([T('🖼 발견 CG 다시 보기', '🖼 Discovery CG'), () => { closeSheet(); setTimeout(() => { try { wonderShowCg(id, true); } catch (e) { } }, 150); }, 'ghost']);
    btns.push([T('🏛 세계 발견록', '🏛 World wonders'), () => { closeSheet(); setTimeout(() => { try { wonderOpenCodex(); } catch (e) { } }, 150); }, 'ghost']);
    btns.push([T('닫기', 'Close'), closeSheet, 'ghost']);
    openSheet(T('🏛 ' + w.name.ko, '🏛 ' + w.name.en), h, btns);
    const mb = document.querySelector('#modalBody'); if (mb) mb.classList.add('up-sheet');
    wonderBindCardButtons();
  } catch (e) { }
}

/* 퍼즐 / 선택 — 오답이어도 막히지 않는다(재도전 가능, 단서가 있으면 힌트) */
function wonderPuzzleOpen(id) {
  try {
    const w = WONDERS[id]; if (!w) return;
    const clue = wonderHasClue(id);
    let h = '<div class="wd-q">' + T(w.puzzle.q.ko, w.puzzle.q.en) + '</div>';
    if (clue) h += '<div class="wd-clue on">📜 ' + T('소문의 힌트 — ', 'Rumour hint — ') + T(w.puzzle.hint.ko, w.puzzle.hint.en) + '</div>';
    h += '<div class="wd-opts">';
    w.puzzle.choices.forEach((c, i) => { h += '<button type="button" class="wd-opt" data-wdopt="' + i + '">' + T(c.ko, c.en) + '</button>'; });
    h += '</div><div id="wdMsg" class="wd-msg" style="display:none"></div>';
    h += '<div class="wd-note">' + T('정답이면 발견 완료 — 금화 ' + num(w.reward.gold + (clue ? (w.reward.clueBonus || 0) : 0)) + ' G · 명성 +' + w.reward.fame + (clue ? ' (단서 보너스 포함)' : '') + ' · 희귀 유물 「' + w.relic.ko + '」. 틀려도 몇 번이든 다시 고를 수 있습니다.',
      'A correct answer discovers the wonder — ' + num(w.reward.gold + (clue ? (w.reward.clueBonus || 0) : 0)) + ' gold · +' + w.reward.fame + ' fame' + (clue ? ' (incl. rumour bonus)' : '') + ' · rare relic “' + w.relic.en + '”. A wrong answer never locks you out — try again.') + '</div>';
    openSheet(T(w.name.ko + ' — ' + w.puzzle.title.ko, w.name.en + ' — ' + w.puzzle.title.en), h, [[T('잠시 물러나기', 'Step back'), closeSheet, 'ghost']]);
    const mb = document.querySelector('#modalBody'); if (mb) mb.classList.add('up-sheet');
    mb.querySelectorAll('[data-wdopt]').forEach(el => {
      el.onclick = (ev) => {
        ev.stopPropagation();
        const i = +el.getAttribute('data-wdopt');
        if (i === w.puzzle.ans) {
          el.classList.add('good');
          try { if (typeof sfx === 'function') sfx('coin', .5); } catch (e) { }
          closeSheet();
          setTimeout(() => { try { wonderDiscover(id); } catch (e) { } }, 160);
        } else {
          el.classList.add('bad');
          try { if (typeof sfx === 'function') sfx('click', .3); } catch (e) { }
          const msg = document.getElementById('wdMsg');
          if (msg) {
            msg.style.display = '';
            msg.innerHTML = T('그 답은 아닌 것 같다. 무늬를 다시 떠올려 보자' + (clue ? ' — 소문의 힌트를 참고해도 좋다.' : ' — 인근 항구에서 소문을 들으면 힌트를 얻는다.'),
              'That does not seem right. Picture the carving again' + (clue ? ' — the rumour hint is above.' : ' — a rumour from a nearby port would give a hint.'));
          }
        }
      };
    });
  } catch (e) { }
}

function wonderDiscover(id) {
  const w = WONDERS[id]; if (!w) return;
  const W = wonderSt();
  const already = !!W.found[id];
  if (!already) {
    const clue = !!W.cl[id];
    const bonus = clue ? (w.reward.clueBonus || 0) : 0;
    W.found[id] = Date.now();
    W.cl[id] = W.cl[id] || 0;
    if (W.relic.indexOf(id) < 0) W.relic.push(id);
    S.gold = (S.gold || 0) + w.reward.gold + bonus;
    S.fame = (S.fame || 0) + w.reward.fame;
    try { if (typeof syncHUD === 'function') syncHUD(); } catch (e) { }
    wonderSave();
  }
  wonderShowCg(id, already);
}
function wonderShowCg(id, replay) {
  try {
    const w = WONDERS[id]; if (!w) return;
    const W = wonderSt();
    const clue = !!(W.cl && W.cl[id]);
    const bonus = clue ? (w.reward.clueBonus || 0) : 0;
    const n = wonderFoundCount();
    const inScene = (typeof S !== 'undefined' && S && S.mode === 'wonder');
    const html = replay
      ? '<p class="ov">' + T('세계 유적 발견 · 다시 보기', 'World wonder · Discovery replay') + '</p>' +
        '<h2>' + T(w.name.ko, w.name.en) + '</h2>' +
        '<p>' + T(w.discover.ko, w.discover.en) + '</p>' +
        '<div class="next"><div class="nh">' + T('기록', 'Record') + '</div><ul>' +
        '<li>' + T('희귀 유물 「' + w.relic.ko + '」 — ' + w.relic.d.ko, 'Rare relic “' + w.relic.en + '” — ' + w.relic.d.en) + '</li>' +
        '<li>' + T('세계 발견록 ' + n + ' / 5', 'World wonders ' + n + ' / 5') + '</li>' +
        '</ul></div>' +
        '<div class="cr"><p>' + T('바다를 건너는 시간 · 자유 항해', 'Time to Cross the Sea · Free sail') + '</p>' +
        '<p class="cp">' + T(typeof M9_COPY !== 'undefined' ? M9_COPY : '© 2026 흑풍동자(wins1983). All rights reserved.', '© 2026 wins1983') + '</p></div>'
      : '<p class="ov">' + T('세계 유적 발견 · ' + n + ' / 5', 'World wonder discovered · ' + n + ' / 5') + '</p>' +
        '<h2>' + T(w.name.ko, w.name.en) + '</h2>' +
        '<p>' + T(w.discover.ko, w.discover.en) + '</p>' +
        '<div class="next"><div class="nh">' + T('획득', 'Rewards') + '</div><ul>' +
        '<li>' + T('금화 +' + num(w.reward.gold + bonus) + ' G · 명성 +' + w.reward.fame + (bonus ? ' (소문 단서 보너스 +' + num(bonus) + ' G)' : ''),
          '+' + num(w.reward.gold + bonus) + ' gold · +' + w.reward.fame + ' fame' + (bonus ? ' (rumour bonus +' + num(bonus) + ' gold)' : '')) + '</li>' +
        '<li>' + T('희귀 유물 「' + w.relic.ko + '」 — ' + w.relic.d.ko, 'Rare relic “' + w.relic.en + '” — ' + w.relic.d.en) + '</li>' +
        '<li>' + T('세계 발견록 ' + n + ' / 5' + (n >= 5 ? ' — 다섯 세계 유적을 모두 발견했다!' : ''), 'World wonders ' + n + ' / 5' + (n >= 5 ? ' — all five wonders discovered!' : '')) + '</li>' +
        '</ul></div>' +
        '<div class="cr"><p>' + T('바다를 건너는 시간 · 자유 항해', 'Time to Cross the Sea · Free sail') + '</p>' +
        '<p class="cp">' + T(typeof M9_COPY !== 'undefined' ? M9_COPY : '© 2026 흑풍동자(wins1983). All rights reserved.', '© 2026 wins1983') + '</p></div>';
    if (typeof freeCgCardHTML === 'function') {
      freeCgCardHTML({
        id: 'wonder_' + id, cg: w.cg, html: html,
        btn: T(inScene ? '유적으로 돌아가기' : '계속하기', inScene ? 'Back to the site' : 'Continue'),
        onClose: () => {
          try { wonderSave(); } catch (e) { }
          try {
            if (inScene) toast(T('🏛 ' + w.name.ko + ' — 발견 기록을 저장했습니다 (세계 발견록 ' + n + ' / 5)', '🏛 ' + w.name.en + ' — discovery saved (World wonders ' + n + ' / 5)'), 2600);
          } catch (e) { }
        }
      });
    }
  } catch (e) { }
}

/* =========================================================================
   7. 유적 보행 씬 (SCENES.wonder)
   ========================================================================= */
const WONDER = { id: '', d: null, px: 0, py: 0, dir: 'up', bob: 0, mv: false, walkT: 0, t: 0, near: null, camx: 0, camy: 0, back: null, overlay: false, _lbl: '' };

function wonderSetActs() {
  if (typeof setActs !== 'function') return;
  setActs([
    { id: 'act', kind: 'act', label: T('조사하기', 'Examine'), svg: (typeof SVG_TALK !== 'undefined' ? SVG_TALK : undefined), fn: () => { try { wonderInteract(); } catch (e) { } } },
    { id: 'info', kind: 'chip', label: T('유적 정보', 'Site notes'), icon: 'chart', fn: () => { try { wonderOpenSheet(WONDER.id, { port: (WONDER.back && WONDER.back.port) || '' }); } catch (e) { } } },
    { id: 'codex', kind: 'chip', label: T('발견록', 'Codex'), icon: 'chest', fn: () => { try { wonderOpenCodex(); } catch (e) { } } },
    { id: 'menu', kind: 'chip', label: T('메뉴', 'Menu'), icon: 'chest', fn: () => { try { if (typeof openMenu === 'function') openMenu(); } catch (e) { } } },
    { id: 'leave', kind: 'chip', label: T('돌아가기', 'Leave'), icon: 'compass', fn: () => { try { wonderExit(); } catch (e) { } } }
  ]);
}
function wonderCam() {
  const d = WONDER.d; if (!d) return;
  const band = (typeof m8Band === 'function') ? m8Band() : { top: 215, h: CH - 215 - 286 };
  const visH = CH - band.top - 304;
  WONDER.camx = clamp(WONDER.px - CW / 2, 0, Math.max(0, d.w - CW));
  WONDER.camy = clamp(WONDER.py - visH / 2, 0, Math.max(0, d.h - visH));
}
function wonderNear() {
  const d = WONDER.d; if (!d) return null;
  let best = null, bd = 1e9;
  for (const sp of d.spots) {
    const x = sp.x * d.w, y = sp.y * d.h;
    const dd = Math.hypot(WONDER.px - x, WONDER.py - y);
    const rr = sp.r || 92;
    if (dd < rr && dd < bd) { bd = dd; best = { s: sp, x: x, y: y }; }
  }
  return best;
}
function wonderMoveStep(dx, dy) {
  const d = WONDER.d;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 3));
  let x = WONDER.px, y = WONDER.py;
  for (let i = 0; i < n; i++) {
    const nx = x + dx / n, ny = y + dy / n;
    if (wonderFree(d, nx, ny)) { x = nx; y = ny; continue; }
    let moved = false;
    if (Math.abs(dy) >= Math.abs(dx)) {
      if (wonderFree(d, nx, y)) { x = nx; moved = true; }
      else if (wonderFree(d, x, ny)) { y = ny; moved = true; }
    } else {
      if (wonderFree(d, x, ny)) { y = ny; moved = true; }
      else if (wonderFree(d, nx, y)) { x = nx; moved = true; }
    }
    if (!moved) {
      for (let k = 1; k <= 6 && !moved; k++) {
        if (Math.abs(dy) >= Math.abs(dx)) {
          if (wonderFree(d, x - k, ny)) { x -= k; y = ny; moved = true; }
          else if (wonderFree(d, x + k, ny)) { x += k; y = ny; moved = true; }
        } else {
          if (wonderFree(d, nx, y - k)) { y -= k; x = nx; moved = true; }
          else if (wonderFree(d, nx, y + k)) { y += k; x = nx; moved = true; }
        }
      }
    }
    if (!moved) break;
  }
  return [x, y];
}
function wonderInteract() {
  const n = wonderNear(); WONDER.near = n;
  if (!n) { try { toast(T('주변을 둘러보세요 — 반짝이는 ! 표시를 조사할 수 있습니다', 'Look around — you can examine the glowing ! marks'), 1600); } catch (e) { } return; }
  const sp = n.s; const w = WONDERS[WONDER.id]; if (!w || !sp) return;
  const W = wonderSt();
  const first = !(W.sp[WONDER.id] && W.sp[WONDER.id][sp.id]);
  if (first) {
    W.sp[WONDER.id] = W.sp[WONDER.id] || {};
    W.sp[WONDER.id][sp.id] = 1;
    wonderSave();
  }
  const found = wonderIsFound(WONDER.id);
  const opts = [];
  if (sp.main && !found) opts.push({ label: T('🔍 자세히 살펴본다', '🔍 Examine closely'), icon: 'compass', fn: () => { closeDialog(); setTimeout(() => { try { wonderPuzzleOpen(WONDER.id); } catch (e) { } }, 160); } });
  if (sp.main && found) opts.push({ label: T('🖼 발견 CG 다시 보기', '🖼 Discovery CG'), icon: 'compass', fn: () => { closeDialog(); setTimeout(() => { try { wonderShowCg(WONDER.id, true); } catch (e) { } }, 160); } });
  opts.push({ label: T('닫기', 'Close'), fn: closeDialog });
  say(T(sp.name.ko, sp.name.en), T(sp.text.ko, sp.text.en), opts, T(w.name.ko + ' · ' + sp.name.ko, w.name.en + ' · ' + sp.name.en));
}
function wonderEnter(id, opts) {
  const w = WONDERS[id]; if (!w) return;
  if (typeof freeOn !== 'function' || !freeOn()) {
    try { toast(T('세계 유적 탐험은 자유 항해 모드에서 즐길 수 있습니다 (타이틀 → 자유 항해)', 'World wonder exploration is played in Free Sail mode (title → Free Sail)'), 2600); } catch (e) { }
    return;
  }
  opts = opts || {};
  let back = opts.back;
  if (!back) {
    if (S.mode === 'wonder' && WONDER.back) back = WONDER.back;
    else back = { mode: S.mode, port: ((typeof m9PortId === 'function') ? m9PortId() : '') || ((opts.port != null) ? opts.port : ''), sea: S.mode === 'sea' };
  }
  try { if (typeof closeSheet === 'function') closeSheet(); } catch (e) { }
  const go = () => { try { SCENES.wonder.enter({ id: id, back: back, at: opts.at || null }); } catch (e) { } };
  try { if (typeof fadeTo === 'function') fadeTo(go); else go(); } catch (e) { go(); }
}
function wonderExit() {
  const b = WONDER.back || {};
  const w = WONDERS[WONDER.id];
  const pid = b.port || (w ? w.port : 'london');
  try { if (typeof fadeTo === 'function') {
    fadeTo(() => {
      try {
        if (b.sea && typeof SCENES !== 'undefined' && SCENES.sea) { SCENES.sea.enter({ keep: true }); return; }
        if (typeof freeEnterPort === 'function') freeEnterPort(pid); else SCENES.port.enter();
      } catch (e) { }
    });
  } else { if (typeof freeEnterPort === 'function') freeEnterPort(pid); } } catch (e) { }
}
function wonderSnap() {
  if (!WONDER.id || !WONDERS[WONDER.id]) return null;
  return { id: WONDER.id, back: (WONDER.back && WONDER.back.mode) || 'm8city', port: (WONDER.back && WONDER.back.port) || WONDERS[WONDER.id].port,
    x: Math.round(WONDER.px), y: Math.round(WONDER.py) };
}
function wonderResume(ws) {
  try {
    if (!ws || !WONDERS[ws.id]) return;
    SCENES.wonder.enter({ id: ws.id, back: { mode: ws.back || 'm8city', port: ws.port || WONDERS[ws.id].port }, at: [ws.x || 0, ws.y || 0] });
  } catch (e) { }
}

SCENES.wonder = {
  enter(opts) {
    opts = opts || {};
    const id = opts.id || WONDER.id || 'stonehenge';
    const w = WONDERS[id]; if (!w) return;
    const d = wonderDef(id);
    WONDER.id = id; WONDER.d = d;
    WONDER.back = opts.back || WONDER.back || { mode: 'm8city', port: w.port };
    const sp = (opts.at && isFinite(opts.at[0]) && isFinite(opts.at[1])) ? opts.at : [w.spawn[0] * d.w, w.spawn[1] * d.h];
    WONDER.px = sp[0]; WONDER.py = sp[1];
    if (!wonderFree(d, WONDER.px, WONDER.py)) { WONDER.px = w.spawn[0] * d.w; WONDER.py = w.spawn[1] * d.h; }
    WONDER.dir = 'up'; WONDER.bob = 0; WONDER.mv = false; WONDER.walkT = 0; WONDER.t = 0; WONDER.near = null; WONDER._lbl = '';
    S.mode = 'wonder';
    const ttl = $('#title'); if (ttl) ttl.classList.add('hidden');
    if (typeof uiMode === 'function') uiMode('port');
    const hud = $('#hud'); if (hud) hud.classList.remove('slim');
    const ab = $('#autobanner'); if (ab) ab.classList.remove('show');
    try { if (typeof syncHUD === 'function') syncHUD(); } catch (e) { }
    try { if (typeof closeDialog === 'function') closeDialog(); } catch (e) { }
    wonderSetActs();
    try { if (typeof bgmFor === 'function') bgmFor('m8city'); } catch (e) { }
    wonderCam();
    wonderImg(id);
    try {
      const st = wonderStRO();
      const seen = wonderSpotsSeen(id);
      toast(T('🏛 ' + w.name.ko + ' — 반짝이는 ! 표시 ' + w.spots.length + '곳을 조사해 보세요' + (seen ? ' (' + seen + ' / ' + w.spots.length + ')' : ''),
        '🏛 ' + w.name.en + ' — examine the glowing ! marks (' + w.spots.length + ' points)'), 2800);
    } catch (e) { }
  },
  tick(dt) {
    const d = WONDER.d; if (!d) return;
    WONDER.t += dt;
    try { if (typeof advanceTime === 'function') advanceTime(dt * 1.6); } catch (e) { }
    const dx = (IN.right - IN.left), dy = (IN.down - IN.up);
    const spd = 232 * dt;
    let moved = false;
    if (dx && dy) {
      const r = wonderMoveStep(dx * spd * .7071, dy * spd * .7071);
      moved = (r[0] !== WONDER.px || r[1] !== WONDER.py);
      WONDER.px = r[0]; WONDER.py = r[1];
      WONDER.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    } else if (dx || dy) {
      const r = wonderMoveStep(dx * spd, dy * spd);
      moved = (r[0] !== WONDER.px || r[1] !== WONDER.py);
      WONDER.px = r[0]; WONDER.py = r[1];
      if (dx) WONDER.dir = dx > 0 ? 'right' : 'left';
      if (dy) WONDER.dir = dy > 0 ? 'down' : 'up';
    }
    WONDER.mv = moved;
    if (moved) { WONDER.walkT += dt * 9; WONDER.bob = Math.abs(Math.sin(WONDER.walkT)) * -1.6; try { if (typeof stepSfx === 'function') stepSfx(); } catch (e) { } }
    else WONDER.bob *= .9;
    const n = wonderNear(); WONDER.near = n;
    const lbl = n ? T('조사하기', 'Examine') : T('둘러보기', 'Look around');
    if (WONDER._lbl !== lbl) { WONDER._lbl = lbl; try { if (typeof setActLabel === 'function') setActLabel('act', lbl); } catch (e) { } }
    wonderCam();
  },
  draw() {
    const d = WONDER.d; if (!d) return;
    const band = (typeof m8Band === 'function') ? m8Band() : { top: 215, h: CH - 215 - 286 };
    const im = wonderImg(WONDER.id);
    ctx.fillStyle = '#0a1a2e'; ctx.fillRect(0, 0, CW, CH);
    if (im && im.complete && im.naturalWidth) {
      ctx.save(); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(im, -Math.round(WONDER.camx), band.top - Math.round(WONDER.camy), d.w, d.h);
      ctx.restore();
    } else {
      ctx.fillStyle = '#123252'; ctx.fillRect(0, band.top, CW, band.h);
      ctx.fillStyle = '#ffe6ab'; ctx.font = '600 22px "Hahmlet",serif'; ctx.textAlign = 'center';
      ctx.fillText(T('유적을 불러오는 중…', 'Loading the site…'), CW / 2, band.top + band.h / 2);
      ctx.textAlign = 'left';
    }
    /* walk/block 디버그 오버레이 (검수용 · 기본은 꺼짐) */
    if (WONDER.overlay || window.__wdOverlay) {
      try {
        const mk = wonderMaskCanvas(WONDER.id);
        ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = .95;
        ctx.drawImage(mk, 0, 0, mk.width, mk.height, -Math.round(WONDER.camx), band.top - Math.round(WONDER.camy), d.w, d.h);
        ctx.restore();
      } catch (e) { }
    }
    /* 조사 지점 ! 표시 */
    const W = wonderStRO();
    for (const sp of d.spots) {
      const sx = sp.x * d.w - WONDER.camx, sy = sp.y * d.h - WONDER.camy + band.top;
      if (sx < -60 || sx > CW + 60 || sy < band.top - 60 || sy > band.top + band.h + 60) continue;
      const seen = !!(W && W.sp && W.sp[WONDER.id] && W.sp[WONDER.id][sp.id]);
      const hot = !!(WONDER.near && WONDER.near.s && WONDER.near.s.id === sp.id);
      const pulse = .62 + .38 * Math.sin(WONDER.t * 3.2 + (sp.x * 31 + sp.y * 17));
      ctx.save();
      if (!seen) {
        const rr = hot ? 20 : 15 + pulse * 2;
        ctx.beginPath(); ctx.arc(sx, sy - 34, rr, 0, TAU);
        ctx.fillStyle = hot ? 'rgba(255,226,140,.96)' : 'rgba(250,220,140,' + (.78 + .18 * pulse).toFixed(3) + ')';
        ctx.fill();
        ctx.lineWidth = hot ? 3.4 : 2.4; ctx.strokeStyle = hot ? '#fff6d8' : '#6a4a14'; ctx.stroke();
        ctx.fillStyle = '#2a1a06'; ctx.font = '800 ' + (hot ? 27 : 22) + 'px "Hahmlet",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('!', sx, sy - 33);
      } else {
        ctx.beginPath(); ctx.arc(sx, sy - 32, 12, 0, TAU);
        ctx.fillStyle = 'rgba(40,110,74,.82)'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(150,240,190,.9)'; ctx.stroke();
        ctx.fillStyle = '#d8ffe2'; ctx.font = '800 15px "Hahmlet",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('✓', sx, sy - 31);
      }
      /* 이름표 */
      if (hot) {
        ctx.font = '700 15px "Hahmlet","Noto Serif KR",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        const nm = T(sp.name.ko, sp.name.en);
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,12,18,.9)'; ctx.strokeText(nm, sx, sy - 60);
        ctx.fillStyle = '#ffe9b8'; ctx.fillText(nm, sx, sy - 60);
      }
      ctx.restore();
    }
    /* 가까운 지점 링 */
    if (WONDER.near) {
      const bx = WONDER.near.x - WONDER.camx, by = WONDER.near.y - WONDER.camy + band.top;
      ctx.save(); ctx.strokeStyle = 'rgba(250,220,140,.95)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(bx, by - 4, 20, 8, 0, 0, TAU); ctx.stroke(); ctx.restore();
    }
    /* 주인공 */
    const sx2 = WONDER.px - WONDER.camx, sy2 = WONDER.py - WONDER.camy + band.top;
    try { if (typeof drawPlayer === 'function') drawPlayer(sx2, sy2, WONDER.dir, WONDER.bob, WONDER.mv, WONDER.walkT); } catch (e) { }
    /* 왼쪽 위 유적 이름 띠 */
    try {
      const w = WONDERS[WONDER.id];
      if (w) {
        ctx.save();
        ctx.font = '800 19px "Hahmlet","Noto Serif KR",serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
        const tx = CW - 16, ty = band.top + 28;
        ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(8,12,20,.82)'; ctx.strokeText('🏛 ' + T(w.name.ko, w.name.en), tx, ty);
        ctx.fillStyle = '#ffe6ab'; ctx.fillText('🏛 ' + T(w.name.ko, w.name.en), tx, ty);
        ctx.restore();
      }
    } catch (e) { }
  }
};

/* =========================================================================
   8. 검수(오버레이) 마스크 캔버스 — walk 초록 · block 빨강
   ========================================================================= */
function wonderMaskCanvas(id) {
  const d = wonderDef(id); if (!d) return null;
  if (d._maskCv) return d._maskCv;
  const SW = 576, SH = 432;
  const c = document.createElement('canvas'); c.width = SW; c.height = SH;
  const g = c.getContext('2d');
  g.clearRect(0, 0, SW, SH);
  g.fillStyle = 'rgba(40,220,110,.36)';
  for (let j = 0; j < SH; j += 2) for (let i = 0; i < SW; i += 2) {
    if (wonderWalkAt(d, (i + 1) / SW, (j + 1) / SH)) g.fillRect(i, j, 2, 2);
  }
  g.fillStyle = 'rgba(255,70,70,.46)';
  for (const s of (d.block || [])) {
    g.beginPath();
    if (Array.isArray(s)) g.rect(s[0] * SW, s[1] * SH, (s[2] - s[0]) * SW, (s[3] - s[1]) * SH);
    else if (s && s.e) g.ellipse(s.e[0] * SW, s.e[1] * SH, s.e[2] * SW, s.e[3] * SH, 0, 0, TAU);
    g.fill();
  }
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.2;
  const w = WONDERS[id];
  if (w) {
    g.fillStyle = '#ffe08a';
    for (const sp of w.spots) { g.beginPath(); g.arc(sp.x * SW, sp.y * SH, 5, 0, TAU); g.fill(); g.stroke(); }
    g.fillStyle = '#7ad0ff';
    g.beginPath(); g.arc(w.spawn[0] * SW, w.spawn[1] * SH, 5, 0, TAU); g.fill(); g.stroke();
  }
  d._maskCv = c;
  return c;
}

/* =========================================================================
   9. 기존 시스템 연결 (주점·길상·상회 소문 / 도시 진입 / 도시 지도 / 세계 해도 핀)
   ========================================================================= */
/* 9-1. m8city (큰 도시) 안내인 대화에서 소문 1줄 */
(function () {
  if (typeof m8RoomTalk !== 'function') return;
  const _prev = m8RoomTalk;
  m8RoomTalk = function (key, kind) {
    try {
      if (typeof freeOn === 'function' && freeOn() && typeof M8C !== 'undefined' && M8C.id && (kind === 'inn' || kind === 'trade' || kind === 'guild')) {
        const w = wonderNearPort(M8C.id);
        if (w) wonderClueGet(w.id);
      }
    } catch (e) { }
    return _prev.apply(this, arguments);
  };
})();
/* 9-2. 플리머스 「여관 소금과 그물」 · 런던 커피하우스에서도 소문 */
(function () {
  if (typeof plyRoomTalk === 'function') {
    const _ply = plyRoomTalk;
    plyRoomTalk = function (k) {
      try { if (typeof freeOn === 'function' && freeOn() && k === 'ply_tavern') { const w = wonderNearPort('plymouth'); if (w) wonderClueGet(w.id); } } catch (e) { }
      return _ply.apply(this, arguments);
    };
  }
  if (typeof shopTalk === 'function') {
    const _shop = shopTalk;
    shopTalk = function (k) {
      try { if (typeof freeOn === 'function' && freeOn() && k === 'coffeehouse') { const w = wonderNearPort('london'); if (w) wonderClueGet(w.id); } } catch (e) { }
      return _shop.apply(this, arguments);
    };
  }
})();
/* 9-3. 큰 도시에 들어오면 「🏛 유적 탐험」 칩 추가 + 첫 방문 안내 */
function wonderOnPortEnter() {
  try {
    if (typeof S === 'undefined' || !S || S.mode !== 'm8city' || !freeOn()) return;
    const pid = (typeof M8C !== 'undefined' && M8C) ? M8C.id : '';
    const w = pid ? wonderNearPort(pid) : null; if (!w) return;
    if (typeof setActs === 'function' && Array.isArray(LAST_ACTS) && !LAST_ACTS.some(a => a.id === 'wonder')) {
      setActs(LAST_ACTS.concat([{ id: 'wonder', kind: 'chip', label: T('🏛 유적 탐험', '🏛 Explore wonder'), icon: 'compass',
        fn: () => { try { wonderOpenSheet(w.id, { port: (M8C && M8C.id) || pid }); } catch (e) { } } }]));
    }
    WONDER._nearT = WONDER._nearT || {};
    if (!WONDER._nearT[pid]) {
      WONDER._nearT[pid] = 1;
      setTimeout(() => {
        try { toast(T('🏛 이 항구 근처에 세계 유적 「' + w.name.ko + '」이(가) 있습니다 — 아래 「🏛 유적 탐험」 버튼 (여관·상회 안내인에게 말을 걸면 소문을 들을 수 있습니다)',
          '🏛 A world wonder, ' + w.name.en + ', lies near this port — tap “🏛 Explore wonder” below (ask the inn or guild keeper for a rumour)'), 4200); } catch (e) { }
      }, 900);
    }
  } catch (e) { }
}
if (typeof SCENES !== 'undefined' && SCENES.m8city && SCENES.m8city.enter) {
  const _m8cEnter0 = SCENES.m8city.enter;
  SCENES.m8city.enter = function (opts) {
    const r = _m8cEnter0.apply(this, arguments);
    try { wonderOnPortEnter(); } catch (e) { }
    return r;
  };
}
/* 9-4. 도시 지도 시트에 유적 핀 (누르면 유적 정보) */
(function () {
  if (typeof openM8CityMap !== 'function') return;
  const _openMap = openM8CityMap;
  openM8CityMap = function () {
    const r = _openMap.apply(this, arguments);
    try {
      if (!(typeof freeOn === 'function' && freeOn())) return r;
      const pid = (typeof M8C !== 'undefined' && M8C && M8C.id) ? M8C.id : '';
      const w = pid ? wonderNearPort(pid) : null; if (!w) return r;
      const mapEl = document.querySelector('#modal .m8cmap'); if (!mapEl) return r;
      const pin = document.createElement('button');
      pin.type = 'button'; pin.id = 'm8cwonderpin'; pin.className = 'm8cpw';
      pin.style.cssText = 'position:absolute;left:50%;top:9%;transform:translate(-50%,-50%);padding:calc(var(--u)*5) calc(var(--u)*10);border-radius:calc(var(--u)*999);border:calc(var(--u)*1.6) solid #ffe08a;background:linear-gradient(180deg,#e8c977,#b58c3c);color:#241606;font-family:Hahmlet,serif;font-weight:800;font-size:calc(var(--u)*15);white-space:nowrap;cursor:pointer;z-index:4;box-shadow:0 0 calc(var(--u)*10) rgba(255,220,120,.7)';
      pin.textContent = '🏛 ' + T(w.name.ko, w.name.en);
      pin.onclick = (ev) => { ev.stopPropagation(); closeSheet(); setTimeout(() => { try { wonderOpenSheet(w.id, { port: pid }); } catch (e) { } }, 150); };
      mapEl.appendChild(pin);
    } catch (e) { }
    return r;
  };
})();
/* 9-5. 세계 해도 핀 (30_sea.js drawChart · chartMapTap 에서 호출) */
function wonderChartPins(V, W, H) {
  const out = [];
  try {
    if (typeof freeOn !== 'function' || !freeOn()) return out;
    if (typeof SEA === 'undefined' || !SEA.ports || !V || typeof V.X !== 'function') return out;
    const W2 = wonderStRO();
    for (const id of WONDER_ORDER) {
      const w = WONDERS[id];
      const p = SEA.ports.find(q => q.id === w.chartPort) || SEA.ports.find(q => w.nearPorts.indexOf(q.id) >= 0);
      if (!p) continue;
      const ox = w.chartOff ? w.chartOff[0] : 0, oy = w.chartOff ? w.chartOff[1] : 0;
      out.push({ id: id, x: V.X(p.x + ox), y: V.Y(p.y + oy),
        clue: !!(W2 && W2.cl && W2.cl[id]), found: !!(W2 && W2.found && W2.found[id]) });
    }
  } catch (e) { }
  return out;
}
/* 9-6. 메뉴(선장의 기록)에 「유적 탐험」 · 「세계 발견록」 버튼 */
function wonderMenuItems() {
  const items = [];
  try {
    if (typeof freeOn !== 'function' || !freeOn()) return items;
    const w = wonderAtCurrentPort();
    const n = wonderFoundCount();
    if (w) items.push([T('🏛 이 항구의 유적 탐험 — ' + w.name.ko, '🏛 Explore the wonder here — ' + w.name.en),
      () => { closeSheet(); setTimeout(() => { try { wonderOpenSheet(w.id, { port: ((typeof m9PortId === 'function') ? m9PortId() : '') }); } catch (e) { } }, 140); }, 'ghost']);
    items.push([T('🏛 세계 발견록 — ' + n + ' / 5', '🏛 World wonders — ' + n + ' / 5'),
      () => { closeSheet(); setTimeout(() => { try { wonderOpenCodex(); } catch (e) { } }, 140); }, 'ghost']);
  } catch (e) { }
  return items;
}

/* =========================================================================
   10. 검수 도구 (window.wonderQA) — Playwright 검증 전용
   ========================================================================= */
window.wonderQA = {
  ids: () => WONDER_ORDER.slice(),
  def: (id) => { const w = WONDERS[id]; return w ? { id: w.id, w: w.w, h: w.h, spawn: w.spawn, walk: w.walk, block: w.block, spots: w.spots.map(s => ({ id: s.id, x: s.x, y: s.y, r: s.r || 92, main: !!s.main })), nearPorts: w.nearPorts, port: w.port, cg: w.cg, map: w.map } : null; },
  enter: (id, opts) => { SCENES.wonder.enter(Object.assign({ id: id }, opts || {})); return true; },
  setPos: (nx, ny) => { const d = WONDER.d; if (!d) return null; WONDER.px = nx * d.w; WONDER.py = ny * d.h; wonderCam(); return [Math.round(WONDER.px), Math.round(WONDER.py)]; },
  interact: () => { wonderInteract(); },
  near: () => (WONDER.near ? WONDER.near.s.id : null),
  spotsOf: (id) => (WONDERS[id] ? WONDERS[id].spots.map(s => ({ id: s.id, x: s.x, y: s.y, r: s.r || 92, main: !!s.main })) : []),
  exit: () => { wonderExit(); },
  overlay: (on) => { WONDER.overlay = (on !== false); return WONDER.overlay; },
  openCodex: () => { wonderOpenCodex(); },
  openSheet: (id, opts) => { wonderOpenSheet(id, opts || {}); },
  openPuzzle: (id) => { wonderPuzzleOpen(id); },
  answer: (id, i) => { const w = WONDERS[id]; if (!w) return false; if (i === w.puzzle.ans) { closeSheet(); wonderDiscover(id); return true; } return false; },
  clue: (id) => wonderClueGet(id),
  state: () => ({
    mode: (typeof S !== 'undefined' && S) ? S.mode : '', gameMode: (S && S.gameMode) || '', id: WONDER.id,
    px: Math.round(WONDER.px), py: Math.round(WONDER.py), near: WONDER.near ? WONDER.near.s.id : null,
    found: wonderFoundCount(), clues: WONDER_ORDER.filter(id => wonderHasClue(id)),
    foundList: WONDER_ORDER.filter(id => wonderIsFound(id)),
    spots: WONDER.id ? wonderSpotsSeen(WONDER.id) : 0,
    gold: (typeof S !== 'undefined' && S) ? Math.round(S.gold || 0) : 0,
    fame: (typeof S !== 'undefined' && S) ? Math.round(S.fame || 0) : 0,
    card: (typeof FREE !== 'undefined' && FREE) ? FREE.cardOpen : null,
    back: WONDER.back
  }),
  free: (x, y) => { const d = WONDER.d; return d ? wonderFree(d, x, y) : false; },
  freeAt: (id, nx, ny) => { const d = wonderDef(id); return d ? wonderFree(d, nx * d.w, ny * d.h) : false; },
  pxFree: (id, nx, ny) => { const d = wonderDef(id); return d ? wonderWalkAt(d, nx, ny) : false; },
  bfs: (id) => {
    const d = wonderDef(id); const w = WONDERS[id]; if (!d || !w) return null;
    const CELL = 12, cols = Math.ceil(d.w / CELL), rows = Math.ceil(d.h / CELL);
    const open = new Uint8Array(cols * rows); let openN = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const cx = (c + .5) * CELL, cy = (r + .5) * CELL;
      if (wonderFree(d, cx, cy)) { open[r * cols + c] = 1; openN++; }
    }
    const sc = clamp(Math.floor(w.spawn[0] * d.w / CELL), 0, cols - 1), sr = clamp(Math.floor(w.spawn[1] * d.h / CELL), 0, rows - 1);
    const seen = new Uint8Array(cols * rows);
    let reached = 0;
    if (open[sr * cols + sc]) {
      const q = [sr * cols + sc]; seen[q[0]] = 1; reached = 1;
      for (let h = 0; h < q.length; h++) {
        const cur = q[h], cc = cur % cols, rr = (cur / cols) | 0;
        for (const dv of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const i = cc + dv[0], j = rr + dv[1];
          if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
          const ni = j * cols + i;
          if (!open[ni] || seen[ni]) continue; seen[ni] = 1; reached++; q.push(ni);
        }
      }
    }
    const reach = {};
    for (const sp of d.spots) {
      const px = sp.x * d.w, py = sp.y * d.h, rr = sp.r || 92;
      let ok = false;
      for (let k = 0; k < cols * rows && !ok; k++) {
        if (!seen[k]) continue;
        const cx = ((k % cols) + .5) * CELL, cy = (((k / cols) | 0) + .5) * CELL;
        if (Math.hypot(cx - px, cy - py) < rr) ok = true;
      }
      reach[sp.id] = ok;
    }
    return { reach: reach, spawnOpen: open[sr * cols + sc] === 1, open: openN, reached: reached };
  },
  /* 5곳 walk/block 오버레이 밀착 시트 캔버스 생성 (DOM에 붙이고 반환) */
  sheet: () => new Promise((res) => {
    const CWID = 576, CHT = 432, cols = 2, rows = 3;
    const host = document.createElement('div');
    host.id = 'wonderQASheetHost';
    host.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#0b1420;padding:14px;display:grid;grid-template-columns:' + cols + 'fr ' + cols + 'fr;gap:12px;width:' + (cols * CWID + 14 * 2 + 12) + 'px';
    document.body.appendChild(host);
    let left = WONDER_ORDER.length;
    WONDER_ORDER.forEach((id) => {
      const w = WONDERS[id];
      const box = document.createElement('div');
      box.style.cssText = 'position:relative;width:' + CWID + 'px;height:' + CHT + 'px';
      const cv = document.createElement('canvas'); cv.width = CWID; cv.height = CHT; cv.id = 'wdqa_' + id;
      box.appendChild(cv);
      const cap = document.createElement('div');
      cap.textContent = w.ord + '. ' + w.name.ko + ' / ' + w.name.en + ' — green=walk, red=block';
      cap.style.cssText = 'position:absolute;left:6px;top:4px;font:700 16px Hahmlet,serif;color:#fff;text-shadow:0 0 4px #000,0 0 2px #000';
      box.appendChild(cap);
      host.appendChild(box);
      const im = wonderImg(id);
      const draw = () => {
        const g = cv.getContext('2d');
        g.fillStyle = '#0b1420'; g.fillRect(0, 0, CWID, CHT);
        if (im && im.naturalWidth) g.drawImage(im, 0, 0, CWID, CHT);
        g.drawImage(wonderMaskCanvas(id), 0, 0);
        if (--left <= 0) res(true);
      };
      if (im && im.complete && im.naturalWidth) draw(); else { im.onload = draw; im.onerror = draw; }
    });
    /* 6번째 칸: 범례 */
    const leg = document.createElement('div');
    leg.style.cssText = 'width:' + CWID + 'px;height:' + CHT + 'px;display:flex;flex-direction:column;justify-content:center;gap:10px;padding:20px;box-sizing:border-box;font:700 18px Hahmlet,serif;color:#ffe6ab';
    leg.innerHTML = '<div style="font-size:24px">🏛 5대 세계 유적 — walk/block 검수 시트</div>' +
      '<div><span style="display:inline-block;width:18px;height:18px;background:rgba(40,220,110,.6);border:1px solid #7dffb0;margin-right:8px"></span>초록 = 걸을 수 있는 길 (walk − block)</div>' +
      '<div><span style="display:inline-block;width:18px;height:18px;background:rgba(255,70,70,.6);border:1px solid #ff9a9a;margin-right:8px"></span>빨강 = 막힌 영역 (block: 제단·건물·물·비석)</div>' +
      '<div>노란 점 = 조사 지점(!) · 파란 점 = 시작 위치</div>' +
      '<div style="color:#c2b390;font-size:15px;line-height:1.5">이 초록 영역은 게임의 실제 보행 판정(wonderWalkAt)으로 계산된다. 초록이 하늘·돌벽·물 위로 번지지 않았는지 눈으로 확인할 것.</div>';
    host.appendChild(leg);
  }),
  hideSheet: () => { const h = document.getElementById('wonderQASheetHost'); if (h) h.remove(); }
};
