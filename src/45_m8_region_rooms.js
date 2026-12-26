/* =========================================================================
   45 — M8 권역별 실내 룸 (m8rr_{region}_{kind}) · 2026-12-18 전면 개별 정합 · 2026-12-20 3부 india_sea/east_asia 12룸 추가 · 2026-12-21 korea/japan 실내 NPC 분리(east_asia 배경 공유)
   · 배경: ASSETS.room.{region}_{kind} 720×960 (24장) — 좌표는 배경 아트 픽셀
   · 방마다 가구(카운터·책상·배 뼈대·제단·옥좌·탁자) 실측 위치로 walk / solid /
     spawn / door / npc / talks 를 개별 지정 (하드코딩 공용 좌표 제거)
   · spawn 은 하단 컨트롤 바(화면 y=976 → 방 y=761) 위 y 710~745, 전신이 보이게
   · 안내인은 건물 종류×권역마다 다른 스프라이트(여관 4권역 모두 여성 주인) ·
     이름·역할·대사도 건물·권역·도시별로 구분
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* ── 24룸 개별 좌표·안내인 표 ─────────────────────────────────────────────
   walk/solid = [x1,y1,x2,y2] 방 픽셀 · door = [x, y, w, h] (y 이상 내려가면 퇴장)
   talk.at/head = 말풍선·판정 지점 · talk.r = 대화 반경
   keeper { ko,en,role,roleEn,lines[[ko,en],...] } — {city} 는 입장 도시명으로 치환 */
const M8RR_SPEC = {
  /* ══════════════ 지중해 (med) ══════════════ */
  med_trade: {
    walk: [[135, 345, 605, 800]], solid: [],
    door: [312, 786, 96, 40], spawn: [360, 738],
    npc: { spr: 'c.npc_trade_factor', x: 342, y: 374, z: 1.95, bob: 1 },
    talk: { at: [342, 412], head: [342, 262], r: 225 },
    keeper: { ko: '교역상 마르코', en: 'Marco the Factor', role: '교역소 주인', roleEn: 'Trade broker',
      lines: [['{city} 교역소에 온 걸 환영하네요. 향신료도 천도 다 있습니다.', 'Welcome to the {city} trade house — spice, cloth, all here.'],
              ['장부는 거짓말을 하지 않지요. 오늘 시세를 한번 볼까요?', 'Ledgers never lie. Shall we look at today\u2019s prices?']] }
  },
  med_inn: {
    walk: [[145, 205, 590, 800]],
    solid: [[262, 288, 140, 104], [422, 288, 138, 104], [215, 495, 145, 112], [402, 495, 152, 112],
            [148, 638, 108, 78], [594, 268, 108, 238], [634, 600, 62, 160], [68, 420, 68, 92], [170, 172, 92, 92]],
    door: [320, 786, 140, 40], spawn: [388, 738],
    npc: { spr: 'c.innk_med', x: 505, y: 686, z: 1.95, bob: 1 },
    talk: { at: [505, 724], head: [505, 586], r: 220 },
    keeper: { ko: '여관 주인 로사', en: 'Rosa the Innkeeper', role: '여관 주인', roleEn: 'Innkeeper',
      lines: [['{city} 여관에 오신 걸 환영해요. 국물 한 그릇 들까요?', 'Welcome to the {city} inn. A bowl of soup, perhaps?'],
              ['바닥이 따뜻한 자리를 남겨 두었어요. 푹 쉬어 가세요.', 'I saved you a warm corner. Rest well tonight.']] }
  },
  med_ship: {
    walk: [[215, 292, 655, 800]],
    solid: [[245, 195, 320, 330], [560, 520, 145, 275], [130, 615, 190, 185], [160, 160, 150, 132]],
    door: [325, 786, 140, 40], spawn: [432, 740],
    npc: { spr: 'c.carpenter', x: 385, y: 648, z: 1.42, bob: 1 },
    talk: { at: [385, 686], head: [385, 534], r: 230 },
    keeper: { ko: '아르세날레 목수 베토르', en: 'Vettor the Shipwright', role: '조선소 목수', roleEn: 'Shipwright',
      lines: [['보세요, 키에 대한 배가 벌써 뼈대를 갖췄답니다.', 'Look — the keel has already found her ribs.'],
              ['{city} 조선소의 목재는 물기를 잘 말려야 오래갑니다.', 'Timber at the {city} yard must dry well to last.']] }
  },
  med_guild: {
    walk: [[128, 348, 630, 815]],
    solid: [[238, 255, 262, 95], [240, 355, 280, 395], [338, 748, 70, 56],
            [42, 432, 100, 160], [50, 615, 55, 90], [585, 355, 108, 215], [672, 552, 48, 70], [585, 735, 105, 100]],
    door: [255, 796, 150, 40], spawn: [192, 722],
    npc: { spr: 'c.guild_clerk', x: 186, y: 398, z: 1.95, bob: 1 },
    talk: { at: [186, 436], head: [186, 288], r: 230 },
    keeper: { ko: '집정관 서기 니콜로', en: 'Nicolò the Guild Clerk', role: '상회 서기', roleEn: 'Guild clerk',
      lines: [['{city} 상회의 장부는 바다처럼 넓습니다. 무엇을 찾으십니까?', 'The ledgers of the {city} guild are as wide as the sea. What do you seek?'],
              ['좋은 배 한 척에는 좋은 계약서가 따라붙는 법이지요.', 'A good ship is always followed by a good contract.']] }
  },
  med_temple: {
    walk: [[150, 430, 585, 800]],
    solid: [[152, 478, 62, 50], [572, 478, 58, 50]],
    door: [318, 786, 140, 40], spawn: [360, 738],
    npc: { spr: 'c.cath_bishop', x: 360, y: 452, z: 1.9, bob: 1 },
    talk: { at: [360, 490], head: [360, 342], r: 230 },
    keeper: { ko: '대사제 안젤로', en: 'High Priest Angelo', role: '성전 사제', roleEn: 'Priest',
      lines: [['빛은 바다 위에도 내려앉습니다. 잠시 기도하고 가시지요.', 'Light falls upon the sea as well. Stay and pray a while.'],
              ['{city}의 뱃사람들은 출항 전 이 제단에 촛불을 올립니다.', 'Sailors of {city} light a candle here before they sail.']] }
  },
  med_throne: {
    walk: [[160, 432, 590, 800]], solid: [],
    door: [318, 786, 140, 40], spawn: [380, 738],
    npc: { spr: 'c.k_med', x: 382, y: 328, z: 1.5, bob: 1 },
    talk: { at: [382, 398], head: [382, 214], r: 240 },
    keeper: { ko: '총독 마리노', en: 'Doge Marino', role: '총독', roleEn: 'Doge',
      lines: [['{city}의 이름으로 그대를 맞이하노라. 용건을 말하시오.', 'In the name of {city} I receive you. State your business.'],
              ['바다를 지키는 자가 이 도시를 다스린다. 그대도 배 한 척쯤은 있겠지.', 'Whoever keeps the sea rules this city. You have a ship, I trust.']] }
  },

  /* ══════════════ 오스만 (ottoman) ══════════════ */
  ottoman_trade: {
    walk: [[140, 310, 620, 805]],
    solid: [[48, 300, 150, 235], [280, 250, 180, 55], [555, 285, 135, 280],
            [82, 560, 255, 195], [452, 638, 230, 210], [85, 478, 52, 68]],
    door: [350, 792, 96, 40], spawn: [392, 740],
    npc: { spr: 'c.npr_ottoman', x: 370, y: 294, z: 1.35, bob: 1 },
    talk: { at: [370, 332], head: [370, 180], r: 230 },
    keeper: { ko: '대상 아흐메트', en: 'Ahmet the Merchant', role: '교역소 주인', roleEn: 'Trade broker',
      lines: [['{city}의 향신료와 비단은 유럽의 절반으로 갑니다. 골라 보세요.', 'Spice and silk of {city} travel to half of Europe. Choose well.'],
              ['저울은 정직합니다. 값은 대화로 정하지요.', 'The scales are honest. The price, we settle by talk.']] }
  },
  ottoman_inn: {
    walk: [[230, 178, 530, 842]],
    solid: [[298, 420, 160, 148], [58, 688, 180, 152], [478, 690, 180, 150], [288, 760, 34, 62], [452, 760, 34, 62]],
    door: [342, 786, 96, 40], spawn: [388, 738],
    npc: { spr: 'c.innk_ottoman', x: 420, y: 684, z: 1.42, bob: 1 },
    talk: { at: [420, 722], head: [420, 570], r: 220 },
    keeper: { ko: '여관 주인 아이샤', en: 'Ayşe the Innkeeper', role: '여관 주인', roleEn: 'Innkeeper',
      lines: [['분수 소리를 들으며 쉬다 가세요. {city}의 밤은 길고 따뜻합니다.', 'Rest by the sound of the fountain. Nights in {city} are long and warm.'],
              ['민트 차 한 잔 올릴까요? 객실은 바로 잡아 드리지요.', 'Shall I bring mint tea? I will ready a room at once.']] }
  },
  ottoman_ship: {
    walk: [[130, 210, 475, 815]],
    solid: [[138, 228, 175, 395], [402, 322, 62, 265], [200, 80, 325, 112], [115, 88, 80, 105], [478, 600, 136, 235]],
    door: [322, 786, 120, 40], spawn: [360, 740],
    npc: { spr: 'c.npc_shipwright', x: 412, y: 678, z: 1.9, bob: 1 },
    talk: { at: [412, 716], head: [412, 560], r: 230 },
    keeper: { ko: '조선공 유수프', en: 'Yusuf the Shipwright', role: '조선소 목수', roleEn: 'Shipwright',
      lines: [['이 배는 오스만 갤리보다 빠르게 물을 가릅니다. 직접 보시겠습니까?', 'She cuts water faster than an Ottoman galley. Care to see her?'],
              ['{city}의 참나무는 소금기도 견뎌 냅니다.', 'The oak of {city} shrugs off the salt.']] }
  },
  ottoman_guild: {
    walk: [[165, 250, 565, 825]],
    solid: [[135, 145, 440, 95], [318, 250, 124, 72], [70, 262, 110, 440], [585, 262, 110, 440],
            [168, 335, 55, 78], [168, 585, 55, 68], [552, 335, 55, 78], [552, 585, 55, 68],
            [233, 640, 132, 46], [420, 640, 118, 46]],
    door: [320, 790, 120, 40], spawn: [288, 742],
    npc: { spr: 'c.npc_tailor', x: 488, y: 294, z: 1.95, bob: 1 },
    talk: { at: [488, 332], head: [488, 182], r: 230 },
    keeper: { ko: '상회장 하산', en: 'Hasan the Guild Master', role: '상회장', roleEn: 'Guild master',
      lines: [['{city} 상회는 신용으로 선다. 자네 배도 신용이 있는가?', 'The {city} guild stands on credit. Is your ship good for hers?'],
              ['향료와 융단 — 상회가 손대지 않는 물건이 없지.', 'Spices and carpets — there is little the guild does not handle.']] }
  },
  ottoman_temple: {
    walk: [[140, 300, 610, 800]],
    solid: [[160, 300, 60, 240], [500, 300, 60, 240]],
    door: [318, 786, 120, 40], spawn: [388, 742],
    npc: { spr: 'c.npc_chandlery', x: 395, y: 292, z: 1.9, bob: 1 },
    talk: { at: [395, 330], head: [395, 180], r: 230 },
    keeper: { ko: '이맘 셀림', en: 'Imam Selim', role: '성전 이맘', roleEn: 'Imam',
      lines: [['등불 하나가 항해자 하나의 길을 밝힙니다. 조용히 앉으시지요.', 'One lamp lights one sailor\u2019s road. Sit in peace a while.'],
              ['{city} 앞바다의 파도도 이 기도실에서는 들리지 않습니다.', 'Even the waves off {city} fall silent in this prayer hall.']] }
  },
  ottoman_throne: {
    walk: [[165, 400, 560, 842]],
    solid: [[245, 200, 270, 170], [288, 620, 206, 150], [168, 425, 56, 345], [550, 425, 56, 345]],
    door: [336, 826, 104, 30], spawn: [256, 724],
    npc: { spr: 'c.throne_king', x: 385, y: 322, z: 1.95, bob: 1 },
    talk: { at: [385, 392], head: [385, 210], r: 260 },
    keeper: { ko: '술탄 메흐메트', en: 'Sultan Mehmed', role: '술탄', roleEn: 'Sultan',
      lines: [['{city}의 통치는 바다의 통치와 같다. 배 한 척으로 무엇을 보이겠느냐?', 'Rule in {city} mirrors the sea. What will one ship show me?'],
              ['용하다는 선장의 이야기는 내 귀에도 들어 있다. 가까이 오라.', 'Word of a capable captain reaches my ear too. Come closer.']] }
  },

  /* ══════════════ 이베리아 (iberia) ══════════════ */
  iberia_trade: {
    walk: [[230, 220, 610, 805]],
    solid: [[140, 205, 400, 75], [235, 280, 290, 140], [512, 388, 112, 205],
            [62, 335, 80, 98], [98, 505, 125, 108], [480, 640, 210, 180], [480, 760, 230, 160], [70, 650, 85, 112]],
    door: [318, 788, 140, 40], spawn: [390, 740],
    npc: { spr: 'c.exchanger', x: 368, y: 272, z: 1.9, bob: 1 },
    talk: { at: [368, 312], head: [368, 164], r: 230 },
    keeper: { ko: '교역상 디에고', en: 'Diego the Factor', role: '교역소 주인', roleEn: 'Trade broker',
      lines: [['{city}의 은과 후추는 유럽의 값을 흔듭니다. 무엇을 실으시겠습니까?', 'Silver and pepper from {city} move the price of all Europe. What will you load?'],
              ['신대륙에서 온 배가 닿을 때면 이 책상 위가 가장 분주하지요.', 'When ships from the New World dock, this desk is the busiest spot in town.']] }
  },
  iberia_inn: {
    walk: [[150, 195, 600, 805]],
    solid: [[225, 225, 350, 128], [195, 425, 135, 95], [462, 412, 140, 90], [282, 575, 172, 92],
            [108, 690, 142, 98], [516, 700, 136, 90], [88, 400, 45, 110], [640, 460, 60, 105]],
    door: [305, 786, 120, 40], spawn: [392, 742],
    npc: { spr: 'c.innk_iberia', x: 398, y: 218, z: 1.95, bob: 1 },
    talk: { at: [398, 256], head: [398, 108], r: 230 },
    keeper: { ko: '여관 주인 카르멘', en: 'Carmen the Innkeeper', role: '여관 주인', roleEn: 'Innkeeper',
      lines: [['어서 오세요, 선장님. {city}의 포도주가 막 익었답니다.', 'Welcome, captain. The wine of {city} has just come into its own.'],
              ['긴 항해 끝엔 따뜻한 잠자리가 최고지요 — 방을 잡아 드릴게요.', 'After a long voyage a warm bed is best — I will keep one for you.']] }
  },
  iberia_ship: {
    walk: [[195, 220, 560, 820]],
    solid: [[410, 390, 190, 330], [105, 285, 95, 215], [505, 205, 100, 95],
            [610, 115, 90, 600], [60, 480, 190, 380], [540, 760, 160, 160]],
    door: [305, 788, 110, 40], spawn: [330, 742],
    npc: { spr: 'c.k_iberia', x: 340, y: 640, z: 1.5, bob: 1 },
    talk: { at: [340, 678], head: [340, 524], r: 230 },
    keeper: { ko: '조선공 알바로', en: 'Álvaro the Shipwright', role: '조선소 목수', roleEn: 'Shipwright',
      lines: [['대항해의 배는 가볍고 단단해야 합니다. 이 골격을 보세요.', 'Ships for the great voyages must be light and strong. Look at these ribs.'],
              ['{city}의 조선 목수들은 카라벨을 눈 감고도 짓지요.', 'The shipwrights of {city} could build a caravel blindfolded.']] }
  },
  iberia_guild: {
    walk: [[120, 365, 640, 875]],
    solid: [[270, 432, 220, 385], [236, 448, 46, 380], [480, 448, 44, 380], [335, 825, 70, 55],
            [45, 370, 82, 210], [45, 600, 82, 200], [638, 515, 82, 110], [638, 640, 82, 170],
            [140, 240, 120, 120], [510, 240, 110, 120]],
    door: [280, 862, 150, 40], spawn: [195, 726],
    npc: { spr: 'c.bank_clerk', x: 386, y: 424, z: 1.95, bob: 1 },
    talk: { at: [386, 443], head: [386, 290], r: 300 },
    keeper: { ko: '상회 서기 로드리고', en: 'Rodrigo the Guild Clerk', role: '상회 서기', roleEn: 'Guild clerk',
      lines: [['{city}의 콘술라도 장부는 정확합니다. 계약서를 펼쳐 보시지요.', 'The Consulado of {city} keeps exact books. Let us open the contract.'],
              ['신대륙 항로의 몫은 여기 앉아 정해집니다.', 'The share of the Indies route is settled right at this table.']] }
  },
  iberia_temple: {
    walk: [[140, 596, 600, 800]],
    solid: [[130, 540, 150, 52], [492, 540, 130, 52], [110, 620, 85, 250], [560, 620, 85, 250]],
    door: [318, 786, 120, 40], spawn: [380, 742],
    npc: { spr: 'c.cath_friar', x: 376, y: 614, z: 1.9, bob: 1 },
    talk: { at: [376, 652], head: [376, 500], r: 230 },
    keeper: { ko: '수도사 토마스', en: 'Friar Tomás', role: '성전 사제', roleEn: 'Friar',
      lines: [['먼 바다를 건너온 이에게 이 제단은 늘 열려 있지요.', 'To those who crossed far waters, this altar is always open.'],
              ['{city}의 금빛 제단은 바다가 준 은으로 빚어졌습니다.', 'The golden altar of {city} was cast from silver the sea gave up.']] }
  },
  iberia_throne: {
    walk: [[150, 495, 600, 805]], solid: [],
    door: [312, 786, 140, 40], spawn: [380, 742],
    npc: { spr: 'c.throne_chamberlain', x: 381, y: 386, z: 1.85, bob: 1 },
    talk: { at: [381, 452], head: [381, 270], r: 260 },
    keeper: { ko: '총독 펠리페', en: 'Viceroy Felipe', role: '총독', roleEn: 'Viceroy',
      lines: [['{city}의 왕관은 대양의 항로를 지키는 몫이오. 그대는 무엇을 바치겠소?', 'The crown of {city} guards the ocean routes. What do you bring to it?'],
              ['정복자의 후예는 바다 끝까지 이름을 남긴다. 그대의 배는 어디까지 갔는가?', 'Heirs of the conquerors write their names to the sea\u2019s edge. How far has your ship gone?']] }
  },

  /* ══════════════ 북유럽 (north) ══════════════ */
  north_trade: {
    walk: [[150, 240, 610, 805]],
    solid: [[230, 120, 335, 120], [188, 300, 114, 320], [95, 210, 55, 410], [95, 520, 60, 170],
            [598, 250, 84, 330], [612, 520, 70, 80], [612, 598, 70, 70],
            [120, 690, 212, 105], [445, 682, 235, 108]],
    door: [340, 786, 100, 40], spawn: [388, 742],
    npc: { spr: 'c.merchant', x: 228, y: 680, z: 1.42, bob: 1 },
    talk: { at: [228, 718], head: [228, 566], r: 230 },
    keeper: { ko: '교역상 헨드릭', en: 'Hendrik the Merchant', role: '교역소 주인', roleEn: 'Trade broker',
      lines: [['{city}의 장부는 한 푼도 틀리지 않습니다. 무엇을 사실 겁니까?', 'The ledger of {city} is never off by a coin. What will you buy?'],
              ['청어와 곡물, 목재 — 바다가 준 것은 다 있습니다.', 'Herring, grain, timber — everything the sea gives is on these shelves.']] }
  },
  north_inn: {
    walk: [[255, 180, 630, 805]],
    solid: [[360, 205, 270, 145], [100, 330, 100, 170], [572, 380, 88, 190], [315, 415, 165, 175],
            [100, 640, 135, 190], [545, 640, 125, 190], [100, 400, 60, 60]],
    door: [330, 786, 120, 40], spawn: [388, 742],
    npc: { spr: 'c.innk_north', x: 500, y: 198, z: 1.42, bob: 1 },
    talk: { at: [500, 236], head: [500, 84], r: 230 },
    keeper: { ko: '여관 주인 안나', en: 'Anna the Innkeeper', role: '여관 주인', roleEn: 'Innkeeper',
      lines: [['난로 곁 자리를 비워 두었어요. {city}의 밤은 차가우니까요.', 'I kept a seat by the fire. Nights in {city} bite hard.'],
              ['맥주 한 잔에 따뜻한 스튜까지 — 푹 쉬다 가세요.', 'A mug of ale and a hot stew — rest properly before you sail.']] }
  },
  north_ship: {
    walk: [[175, 260, 630, 810]],
    solid: [[205, 115, 390, 220], [110, 195, 95, 100], [85, 345, 85, 165], [85, 598, 135, 145],
            [285, 385, 220, 115], [340, 490, 80, 55], [290, 580, 140, 150], [500, 630, 145, 100],
            [520, 725, 70, 45], [610, 300, 95, 170], [560, 540, 90, 75], [622, 560, 70, 55], [640, 670, 70, 100]],
    door: [322, 790, 116, 40], spawn: [255, 738],
    npc: { spr: 'c.npr_north', x: 230, y: 556, z: 1.35, bob: 1 },
    talk: { at: [230, 594], head: [230, 442], r: 230 },
    keeper: { ko: '조선공 얀', en: 'Jan the Shipwright', role: '조선소 목수', roleEn: 'Shipwright',
      lines: [['참나무 골격에 타르를 세 번 입혔습니다. 북해도 끄떡없지요.', 'Oak ribs, three coats of tar. The North Sea will not shake her.'],
              ['{city}의 배는 낮고 넓어야 파도를 견딥니다.', 'Ships of {city} must be low and broad to ride these waves.']] }
  },
  north_guild: {
    walk: [[140, 250, 630, 815]],
    solid: [[310, 350, 150, 450], [268, 360, 44, 430], [458, 360, 44, 430], [360, 300, 50, 50], [360, 800, 50, 60],
            [95, 360, 45, 360], [590, 360, 55, 360]],
    door: [230, 790, 150, 40], spawn: [200, 726],
    npc: { spr: 'c.npc_commissioner', x: 190, y: 520, z: 1.9, bob: 1 },
    talk: { at: [190, 558], head: [190, 404], r: 230 },
    keeper: { ko: '집정관 빌럼', en: 'Regent Willem', role: '상회 집정관', roleEn: 'Guild regent',
      lines: [['{city}의 상회는 바다를 나눠 갖는 약속을 지킵니다. 서명하시겠습니까?', 'The guild of {city} keeps the bargain that divides the sea. Will you sign?'],
              ['이 탁자에 앉는 자는 배 한 척이 아니라 함대를 생각해야 하지요.', 'Whoever sits at this table must think of a fleet, not a single ship.']] }
  },
  north_temple: {
    walk: [[130, 300, 515, 892]],
    solid: [[340, 225, 90, 120], [268, 305, 245, 155], [185, 470, 160, 360], [435, 470, 160, 360],
            [125, 590, 46, 200], [560, 590, 56, 200]],
    door: [345, 862, 90, 40], spawn: [388, 730],
    npc: { spr: 'c.insure_broker', x: 388, y: 508, z: 1.95, bob: 1 },
    talk: { at: [388, 546], head: [388, 394], r: 230 },
    keeper: { ko: '목사 하르먼', en: 'Pastor Harmen', role: '성전 목사', roleEn: 'Pastor',
      lines: [['잔잔한 바다도 은혜입니다. 마음이 무거우면 잠시 앉으세요.', 'Even a still sea is grace. If your heart is heavy, sit awhile.'],
              ['{city}의 뱃사람들은 폭풍 전에 이 강단에서 같은 기도를 올립니다.', 'Sailors of {city} raise the same prayer from this pulpit before a storm.']] }
  },
  north_throne: {
    walk: [[180, 310, 550, 890]],
    solid: [[292, 292, 190, 122], [60, 360, 190, 470], [508, 360, 190, 470]],
    door: [345, 868, 90, 40], spawn: [388, 735],
    npc: { spr: 'c.k_north', x: 388, y: 428, z: 1.5, bob: 1 },
    talk: { at: [388, 492], head: [388, 312], r: 250 },
    keeper: { ko: '집정관 마르턴', en: 'Stadtholder Maarten', role: '집정관', roleEn: 'Stadtholder',
      lines: [['{city}의 결정은 이 상석에서 내려집니다. 용건을 말씀하시지요.', 'The decisions of {city} come down from this bench. State your case.'],
              ['상인들의 도시에서는 신용이 곧 왕관이오.', 'In a merchants\u2019 city, credit is the crown.']] }
  },

  /* ══════════════ 아프리카·스와힐리 (africa) — 2026-12-19 2부 신규 6룸 ══════════════
     산호석·조각목·금·상아·스와힐리 아치 — 유럽 4권역 재탕 금지, 아프리카 전용 배경 africa_* 6장 */
  africa_trade: {
    walk: [[40, 395, 690, 900]],
    solid: [[45, 430, 145, 135], [32, 665, 240, 125], [45, 570, 55, 80], [425, 468, 78, 74],
            [620, 425, 50, 100], [440, 592, 200, 108], [598, 555, 90, 70], [595, 650, 92, 118],
            [420, 700, 86, 62], [40, 850, 115, 55], [500, 848, 190, 58]],
    door: [300, 792, 120, 40], spawn: [360, 738],
    npc: { spr: 'c.afr_trade', x: 360, y: 470, z: 1.9, bob: 1 },
    talk: { at: [360, 508], head: [360, 356], r: 230 },
    keeper: { ko: '금가루 상인 코피', en: 'Kofi the Gold Trader', role: '교역소 주인', roleEn: 'Trade broker',
      lines: [['{city} 교역소는 금가루와 상아, 정향까지 다 있습니다. 무엇을 찾으십니까?', 'The {city} trade house deals in gold dust, ivory and cloves alike. What do you seek?'],
              ['저울은 정직합니다. 값은 장부와 대화로 정하지요.', 'The scales are honest. The price we settle by ledger and talk.']] }
  },
  africa_inn: {
    walk: [[40, 280, 690, 898]],
    solid: [[62, 212, 136, 72], [220, 226, 92, 58], [346, 232, 50, 58], [394, 172, 48, 120],
            [545, 212, 98, 66], [36, 290, 96, 112], [106, 328, 118, 100], [36, 470, 226, 32],
            [36, 488, 66, 114], [110, 512, 118, 70], [246, 580, 42, 38], [36, 638, 226, 30],
            [266, 512, 54, 50], [238, 688, 60, 55], [36, 772, 70, 90], [110, 752, 128, 80],
            [243, 798, 54, 50], [106, 862, 130, 44], [562, 392, 128, 110], [478, 462, 64, 146],
            [540, 528, 150, 80], [432, 502, 50, 40], [432, 558, 50, 42], [523, 602, 44, 40],
            [637, 602, 46, 44], [483, 748, 110, 70], [498, 812, 84, 55], [483, 868, 110, 40],
            [628, 755, 64, 135]],
    door: [305, 795, 105, 40], spawn: [360, 742],
    npc: { spr: 'c.afr_inn', x: 396, y: 604, z: 1.75, bob: 1 },   /* 2026-12-24(7차) — 발판(걸상) 위에 서 보이던 자리에서 바닥으로 */
    talk: { at: [396, 642], head: [396, 490], r: 220 },
    keeper: { ko: '여관 주인 에시', en: 'Esi the Innkeeper', role: '여관 주인', roleEn: 'Innkeeper',
      lines: [['{city} 여관에 오신 걸 환영해요. 향신료 차 한 잔 올릴까요?', 'Welcome to the {city} inn. Shall I bring a cup of spiced tea?'],
              ['발 담그고 한숨 돌리세요. 내일 배는 내일의 바람을 탑니다.', 'Rest your feet a while. Tomorrow\u2019s ship sails on tomorrow\u2019s wind.']] }
  },
  africa_ship: {
    walk: [[45, 250, 690, 898], [50, 100, 440, 260]],
    solid: [[52, 162, 126, 130], [68, 288, 80, 100], [260, 292, 72, 66], [308, 298, 74, 110],
            [118, 378, 154, 94], [328, 408, 70, 74], [388, 272, 262, 195], [150, 508, 400, 130],
            [40, 615, 62, 180], [118, 728, 176, 78],
            [118, 832, 166, 60], [440, 745, 150, 58], [600, 742, 64, 88], [472, 852, 170, 50],
            [625, 610, 55, 100]],
    door: [300, 792, 120, 40], spawn: [360, 742],
    npc: { spr: 'c.afr_ship', x: 630, y: 545, z: 1.9, bob: 1 },
    talk: { at: [630, 583], head: [630, 430], r: 230 },
    keeper: { ko: '조선공 마부토', en: 'Mabuto the Shipwright', role: '조선소 목수', roleEn: 'Shipwright',
      lines: [['보세요, 이 다우는 맹그로브 목재라 큰 물결에도 견딥니다.', 'Look — this dhow is built of mangrove timber and shrugs off heavy swells.'],
              ['{city} 조선소의 늦은 돛대와 야자 섬유 밧줄은 늘 말라 있어야 합니다.', 'At the {city} yard, the lateen yard and palm-fibre cordage must stay dry.']] }
  },
  africa_guild: {
    walk: [[40, 300, 690, 898], [210, 170, 510, 300]],
    solid: [[145, 285, 50, 245], [520, 285, 50, 245], [145, 635, 50, 205], [520, 635, 50, 205],
            [240, 368, 232, 322], [28, 358, 90, 155], [28, 648, 90, 155], [592, 358, 100, 155],
            [592, 648, 100, 155], [42, 218, 96, 70], [192, 252, 66, 70], [502, 212, 90, 66],
            [592, 222, 70, 70], [38, 852, 86, 60], [118, 868, 60, 42], [478, 872, 70, 38],
            [543, 852, 100, 58], [628, 838, 56, 70]],
    door: [300, 792, 120, 40], spawn: [360, 740],
    npc: { spr: 'c.afr_guild', x: 360, y: 330, z: 1.9, bob: 1 },
    talk: { at: [360, 372], head: [360, 216], r: 240 },
    keeper: { ko: '상회 서기 아두', en: 'Adu the Guild Clerk', role: '상회 서기', roleEn: 'Guild clerk',
      lines: [['{city} 상회의 장부에는 금가루와 정향, 계절풍의 방향까지 적혀 있습니다.', 'The ledgers of {city} record gold dust, cloves and even the monsoon winds.'],
              ['이 탁자에 펼친 해도가 다음 계절의 교역 항로를 정하지요.', 'The chart unrolled on this table sets next season\u2019s trading route.']] }
  },
  africa_temple: {
    walk: [[40, 420, 690, 898]],
    solid: [[270, 255, 175, 145], [185, 400, 345, 130], [148, 348, 60, 64], [522, 348, 60, 64],
            [48, 382, 64, 120], [612, 378, 60, 124], [28, 328, 46, 94], [645, 328, 48, 94]],
    door: [300, 792, 120, 40], spawn: [360, 738],
    npc: { spr: 'c.afr_temple', x: 360, y: 445, z: 1.8, bob: 1 },
    talk: { at: [360, 492], head: [360, 340], r: 240 },
    keeper: { ko: '예배당 사제 하산', en: 'Hasan the Imam', role: '성전 사제', roleEn: 'Priest',
      lines: [['별을 읽는 자는 길을 잃지 않습니다. 잠시 기도하고 가시지요.', 'Whoever reads the stars does not lose the way. Stay and pray a while.'],
              ['{city}의 뱃사람들은 출항 전 이 기도소에 향을 올립니다.', 'Sailors of {city} burn incense at this prayer niche before they sail.']] }
  },
  africa_throne: {
    walk: [[40, 420, 690, 898]],
    solid: [[155, 385, 390, 158], [112, 332, 52, 68], [552, 332, 52, 68], [192, 282, 48, 78],
            [482, 282, 48, 78], [192, 402, 46, 52], [482, 402, 52, 52], [76, 200, 44, 124],
            [600, 200, 50, 124], [38, 588, 46, 74], [82, 562, 76, 60], [70, 618, 52, 44],
            [642, 578, 48, 84], [572, 562, 70, 60], [508, 588, 50, 50], [82, 762, 76, 60],
            [158, 772, 56, 50], [82, 852, 76, 50], [32, 798, 46, 80], [42, 778, 50, 70],
            [572, 762, 70, 60], [508, 778, 46, 54], [558, 852, 80, 50], [636, 818, 56, 60],
            [622, 782, 56, 64]],
    door: [300, 792, 120, 40], spawn: [360, 742],
    npc: { spr: 'c.afr_throne', x: 360, y: 420, z: 1.55, bob: 1 },
    talk: { at: [360, 470], head: [360, 300], r: 240 },
    keeper: { ko: '술탄 이브라힘', en: 'Sultan Ibrahim', role: '술탄', roleEn: 'Sultan',
      lines: [['{city}의 이름으로 그대를 맞이하노라. 용건을 말하시오.', 'In the name of {city} I receive you. State your business.'],
              ['정향과 금가루가 오가는 바다, 그 바다를 지키는 자가 이 자리에 앉는다.', 'Whoever keeps the sea where cloves and gold dust flow is fit for this seat.']] }
  },
  /* ══════════════ 인도·동남아 (india_sea) — 2026-12-20 3부 신규 6룸 ══════════════
     라테라이트·흰 회벽·티크 기둥·황동 등잔·붉은 대지 타일 — 유럽·아프리카 재탕 금지, 전용 배경 india_sea_* 6장 */
  india_sea_trade: {
    walk: [[70, 428, 652, 935], [200, 335, 652, 432]],
    solid: [[20, 318, 84, 404], [120, 330, 70, 396], [190, 328, 196, 94], [536, 248, 166, 364]],
    door: [298, 940, 132, 20], spawn: [360, 730],
    npc: { spr: 'c.in_trade', x: 282, y: 302, z: 1.40, bob: 1 },
    talk: { at: [282, 486], head: [282, 184], r: 232 },
    keeper: { ko: '교역상 데브', en: 'Dev the Factor', role: '교역소 주인', roleEn: 'Trade broker',
      lines: [['{city} 교역소에는 후추와 계피, 면직물까지 다 있습니다. 무엇을 찾으십니까?', 'The {city} trade house keeps pepper, cinnamon and cotton cloth alike. What do you seek?'],
              ['저울은 정직합니다. 값은 장부와 대화로 정하지요.', 'The scales are honest. The price we settle by ledger and talk.']] }
  },
  india_sea_inn: {
    walk: [[205, 250, 505, 935]],
    solid: [[45, 298, 177, 154], [45, 520, 177, 160], [45, 720, 177, 142], [498, 298, 177, 154], [498, 520, 177, 160], [498, 720, 177, 142], [0, 0, 720, 232], [0, 232, 208, 68], [500, 232, 220, 68]],
    door: [250, 940, 190, 20], spawn: [340, 730],
    npc: { spr: 'c.in_inn', x: 392, y: 292, z: 1.35, bob: 1 },
    talk: { at: [392, 346], head: [392, 174], r: 225 },
    keeper: { ko: '여관 주인 미라', en: 'Mira the Innkeeper', role: '여관 주인', roleEn: 'Innkeeper',
      lines: [['{city} 여관에 오신 걸 환영해요. 야자숲 바람이 시원하지요?', 'Welcome to the {city} inn. The palm breeze is cool tonight, is it not?'],
              ['모기장 친 침대에 누우면 항해의 피로가 싹 가시지요.', 'A bed under the mosquito net washes a voyage’s weariness away.']] }
  },
  india_sea_ship: {
    walk: [[180, 270, 470, 935], [120, 400, 200, 560], [430, 700, 700, 935]],
    solid: [[120, 222, 192, 78], [140, 296, 172, 90], [15, 290, 147, 270], [18, 545, 114, 137], [408, 235, 284, 470], [0, 0, 720, 140], [0, 140, 120, 795], [690, 140, 30, 795]],
    door: [290, 940, 160, 20], spawn: [360, 745],
    npc: { spr: 'c.in_ship', x: 388, y: 640, z: 1.40, bob: 1 },
    talk: { at: [388, 700], head: [388, 522], r: 232 },
    keeper: { ko: '조선공 케샤바', en: 'Keshava the Shipwright', role: '조선소 목수', roleEn: 'Shipwright',
      lines: [['보세요, 티크 골격에 코이어 밧줄을 감고 있지요.', 'Look — teak ribs lashed with coir cordage.'],
              ['{city} 조선소의 티크는 물기를 잘 말려야 오래갑니다.', 'Timber at the {city} yard must dry well to last.']] }
  },
  india_sea_guild: {
    walk: [[80, 430, 640, 935]],
    solid: [[100, 285, 530, 135], [90, 415, 85, 90], [45, 545, 80, 120], [540, 375, 90, 150], [0, 300, 70, 260], [650, 300, 70, 260], [0, 560, 70, 160], [650, 560, 70, 160], [0, 760, 70, 175], [650, 760, 70, 175]],
    door: [285, 940, 140, 20], spawn: [360, 740],
    npc: { spr: 'c.in_guild', x: 360, y: 300, z: 1.40, bob: 1 },
    talk: { at: [360, 480], head: [360, 182], r: 240 },
    keeper: { ko: '상회장 비크람', en: 'Vikram the Guild Master', role: '상회장', roleEn: 'Guild master',
      lines: [['{city} 상회의 장부에는 계절풍의 방향까지 적혀 있지요.', 'The ledgers of {city} record even the monsoon winds.'],
              ['이 탁자에 펼친 해도가 다음 계절의 교역 항로를 정합니다.', 'The chart on this table sets next season’s trading route.']] }
  },
  india_sea_throne: {
    walk: [[72, 280, 648, 935]],
    solid: [[190, 225, 335, 135], [262, 352, 186, 50], [15, 145, 63, 127], [15, 320, 63, 152], [15, 500, 63, 152], [15, 700, 63, 162], [642, 145, 63, 127], [642, 320, 63, 152], [642, 500, 63, 152], [642, 700, 63, 162], [0, 0, 720, 142]],
    door: [260, 940, 200, 20], spawn: [360, 750],
    npc: { spr: 'c.in_throne', x: 356, y: 292, z: 1.43, bob: 1 },
    talk: { at: [356, 462], head: [356, 174], r: 250 },
    keeper: { ko: '라자 바스카르', en: 'Raja Bhaskar', role: '라자', roleEn: 'Raja',
      lines: [['{city}의 이름으로 그대를 맞이하노라. 용건을 말하시오.', 'In the name of {city} I receive you. State your business.'],
              ['향신료와 진주가 오가는 바다 — 그 바다를 지키는 자가 이 자리에 앉는다.', 'Whoever keeps the sea where spice and pearls flow is fit for this seat.']] }
  },
  india_sea_temple: {
    walk: [[72, 404, 650, 935]],
    solid: [[225, 112, 257, 293], [148, 348, 68, 68], [504, 348, 72, 68], [15, 108, 67, 444], [640, 108, 65, 444], [15, 630, 67, 202], [640, 630, 65, 202], [212, 818, 60, 74], [452, 818, 60, 74], [84, 838, 68, 64], [568, 838, 72, 64]],
    door: [260, 940, 200, 20], spawn: [360, 750],
    npc: { spr: 'c.in_temple', x: 360, y: 446, z: 1.43, bob: 1 },
    talk: { at: [360, 498], head: [360, 328], r: 242 },
    keeper: { ko: '사제 슈리', en: 'Shri the Priest', role: '사원 사제', roleEn: 'Temple priest',
      lines: [['빛은 바다 위에도 내려앉습니다. 잠시 기도하고 가시지요.', 'Light falls upon the sea as well. Stay and pray a while.'],
              ['{city}의 뱃사람들은 출항 전 이 신전에 마리골드 꽃환을 올립니다.', 'Sailors of {city} offer marigold garlands here before they sail.']] }
  },

  /* ══════════════ 동아시아(east_asia = 중국 명) — 2026-12-20 3부 신규 6룸 · 2026-12-21 중국(마카오·천주) 전용으로 문구 정리 ══════════════
     기둥·들보·한지 창호·주홍 기둥·기와 — 유럽·아프리카·인도 재탕 금지, 전용 배경 east_asia_* 6장 */
  east_asia_trade: {
    walk: [[40, 400, 682, 896]],
    solid: [[40, 168, 492, 230], [540, 148, 162, 334], [0, 100, 40, 482], [680, 100, 40, 482]],
    door: [298, 900, 136, 20], spawn: [360, 750],
    talk: { at: [300, 464], head: [300, 168], r: 236 },
    npc: { spr: 'c.ea_trade', x: 300, y: 286, z: 1.40, bob: 1 },
    keeper: { ko: '객주 주인 왕', en: 'Wang the Shopkeeper', role: '객주 주인', roleEn: 'Shop-house keeper',
      lines: [['{city} 객주에는 비단과 청화백자, 차 바구니가 다 있지요.', 'The {city} shop-house stocks silk, blue-and-white porcelain and tea chests alike.'],
              ['주판알이 튀면 장부가 맞아떨어졌다는 뜻입니다.', 'When the abacus clicks, the ledger balances.']] }
  },
  east_asia_inn: {
    walk: [[80, 260, 640, 928]],
    solid: [[30, 170, 228, 178], [418, 188, 284, 218], [35, 405, 220, 61], [40, 480, 62, 162], [85, 494, 161, 132], [85, 694, 161, 132], [468, 494, 168, 132], [468, 694, 168, 132], [638, 410, 67, 312], [44, 644, 138, 58], [40, 838, 156, 74], [568, 828, 134, 84], [0, 140, 36, 790], [684, 140, 36, 790]],
    door: [285, 930, 150, 20], spawn: [360, 750],
    talk: { at: [490, 470], head: [490, 328], r: 226 },
    npc: { spr: 'c.ea_inn', x: 490, y: 446, z: 1.35, bob: 1 },
    keeper: { ko: '여관 주인 춘', en: 'Chun the Innkeeper', role: '여관 주인', roleEn: 'Innkeeper',
      lines: [['{city} 여관에 오신 걸 환영합니다. 백주 한 사발과 만두 올릴까요?', 'Welcome to the {city} inn. Shall I bring a bowl of rice liquor and steamed buns?'],
              ['아궁이 불은 밤새 꺼지지 않지요. 따뜻하게 쉬다 가세요.', 'The hearth fire never dies overnight. Rest warm here.']] }
  },
  east_asia_ship: {
    walk: [[140, 300, 420, 930], [100, 580, 620, 930]],
    solid: [[168, 190, 198, 100], [95, 298, 157, 152], [58, 250, 98, 116], [20, 435, 102, 115], [318, 145, 374, 447], [0, 0, 720, 92], [0, 92, 62, 508], [688, 92, 32, 508]],
    door: [290, 935, 150, 20], spawn: [360, 745],
    talk: { at: [292, 604], head: [292, 442], r: 232 },
    npc: { spr: 'c.ea_ship', x: 292, y: 560, z: 1.40, bob: 1 },
    keeper: { ko: '조선공 노', en: 'Lu the Shipwright', role: '조선소 목수', roleEn: 'Shipwright',
      lines: [['보세요, 복건 대복선의 삼나무 골이 아주 곧지요.', 'Look — the cedar ribs of the Fujian sea-junk run straight and true.'],
              ['{city} 조선소의 삼나무는 물기를 잘 말려야 파도를 견딥니다.', 'The cedar at the {city} yard must cure well to stand the swell.']] }
  },
  east_asia_guild: {
    walk: [[70, 425, 650, 925]],
    solid: [[40, 318, 90, 114], [120, 325, 260, 99], [325, 340, 83, 82], [455, 194, 147, 142], [594, 294, 111, 232], [50, 254, 112, 102], [0, 120, 40, 480], [680, 120, 40, 480]],
    door: [268, 920, 170, 20], spawn: [360, 760],
    talk: { at: [240, 486], head: [240, 184], r: 240 },
    npc: { spr: 'c.ea_guild', x: 236, y: 302, z: 1.40, bob: 1 },
    keeper: { ko: '상회장 황', en: 'Huang the Guild Master', role: '상회장', roleEn: 'Guild master',
      lines: [['{city} 상회는 신용으로 섭니다. 자네 배도 신용이 있는가?', 'The {city} guild stands on credit. Is your ship good for hers?'],
              ['은괴 상자와 장부는 늘 이 책상 위에서 대조하지요.', 'Chests of silver and the ledgers are always checked at this desk.']] }
  },
  east_asia_throne: {
    walk: [[70, 412, 650, 935]],
    solid: [[200, 250, 322, 130], [260, 374, 186, 42], [158, 330, 48, 56], [514, 330, 52, 56], [15, 290, 81, 176], [614, 290, 91, 176], [118, 140, 50, 160], [538, 140, 54, 160], [0, 0, 720, 120], [0, 120, 62, 815], [658, 120, 62, 815]],
    door: [280, 940, 170, 20], spawn: [360, 760],
    /* 2026-12-20 — 사또 발끝이 책상 상판(두루마리) 위에 걸치지 않도록 의자 자리(책상 뒤쪽 y 266)로 올림 */
    talk: { at: [356, 472], head: [356, 148], r: 250 },
    npc: { spr: 'c.ea_throne', x: 356, y: 266, z: 1.43, bob: 1 },
    keeper: { ko: '지부 대인 정', en: 'Prefect Zheng', role: '지부', roleEn: 'Prefect',
      lines: [['{city} 지부 관아의 이름으로 그대를 맞이하노라. 용건을 말하시오.', 'In the name of the {city} prefect’s office I receive you. State your business.'],
              ['은과 화약이 오가는 바다 — 그 바다를 어지럽히는 자는 이 자리에서 다스린다.', 'Where silver and powder cross the sea, this seat keeps the peace.']] }
  },
  east_asia_temple: {
    walk: [[80, 390, 640, 935]],
    solid: [[190, 362, 336, 104], [245, 314, 231, 92], [116, 168, 86, 198], [514, 168, 88, 198], [34, 100, 62, 430], [624, 100, 62, 430], [0, 0, 720, 118], [0, 118, 42, 817], [680, 118, 40, 817], [76, 386, 66, 76], [76, 572, 66, 64], [0, 604, 60, 66], [580, 386, 66, 76], [578, 572, 66, 64], [654, 604, 66, 66]],
    door: [280, 940, 170, 20], spawn: [360, 750],
    talk: { at: [360, 570], head: [360, 396], r: 242 },
    npc: { spr: 'c.ea_temple', x: 360, y: 514, z: 1.43, bob: 1 },
    keeper: { ko: '방장 스님 혜원', en: 'Huiyuan the Abbot', role: '사찰 주지', roleEn: 'Head monk',
      lines: [['마음이 무거우면 잠시 앉으시오. 향 한 줄 올리고 가시지요.', 'If your heart is heavy, sit a while. Offer a stick of incense and go in peace.'],
              ['{city}의 뱃사람들은 출항 전 이 부처님 앞에 촛불을 밝힙니다.', 'Sailors of {city} light a candle before this Buddha ere they sail.']] }
  }
,
  /* ══════════════ 한국(korea = 조선, 부산포) — 2026-12-21 한·일·중 현지화: 배경·좌표는 east_asia_* 6장 공용, NPC·이름·대사만 조선 전용 ══════════════ */
  korea_trade: {
    walk: [[40, 400, 682, 896]],
    solid: [[40, 168, 492, 230], [540, 148, 162, 334], [0, 100, 40, 482], [680, 100, 40, 482]],
    door: [298, 900, 136, 20], spawn: [360, 750],
    talk: { at: [300, 464], head: [300, 168], r: 236 },
    npc: { spr: 'c.kr_trade', x: 300, y: 286, z: 1.40, bob: 1 },
    keeper: { ko: '객주 주인 박', en: 'Park the Shop-house Keeper', role: '객주 주인', roleEn: 'Shop-house keeper',
      lines: [['{city} 객주에는 인삼과 청자, 삼베 자루가 다 있지요. 은괴로 값을 치르면 장부가 깔끔합니다.', 'The {city} shop-house stocks ginseng, celadon and sacks of hemp. Pay in silver and the ledger stays neat.'],
              ['주판알이 튀면 장부가 맞아떨어졌다는 뜻입니다.', 'When the abacus clicks, the ledger balances.']] }
  },
  korea_inn: {
    walk: [[80, 260, 640, 928]],
    solid: [[30, 170, 228, 178], [418, 188, 284, 218], [35, 405, 220, 61], [40, 480, 62, 162], [85, 494, 161, 132], [85, 694, 161, 132], [468, 494, 168, 132], [468, 694, 168, 132], [638, 410, 67, 312], [44, 644, 138, 58], [40, 838, 156, 74], [568, 828, 134, 84], [0, 140, 36, 790], [684, 140, 36, 790]],
    door: [285, 930, 150, 20], spawn: [360, 750],
    talk: { at: [490, 470], head: [490, 328], r: 226 },
    npc: { spr: 'c.kr_inn', x: 490, y: 446, z: 1.35, bob: 1 },
    keeper: { ko: '여관 주인 순덕', en: 'Sundeok the Innkeeper', role: '여관 주인', roleEn: 'Innkeeper',
      lines: [['{city} 여관에 오신 걸 환영해요. 막걸리 한 사발과 국물 떡국 올릴까요?', 'Welcome to the {city} inn. Shall I set out a bowl of rice wine and rice-cake soup?'],
              ['아궁이 불은 밤새 꺼지지 않지요. 따뜻하게 쉬다 가세요.', 'The hearth fire never dies overnight. Rest warm here.']] }
  },
  korea_ship: {
    walk: [[140, 300, 420, 930], [100, 580, 620, 930]],
    solid: [[168, 190, 198, 100], [95, 298, 157, 152], [58, 250, 98, 116], [20, 435, 102, 115], [318, 145, 374, 447], [0, 0, 720, 92], [0, 92, 62, 508], [688, 92, 32, 508]],
    door: [290, 935, 150, 20], spawn: [360, 745],
    talk: { at: [292, 604], head: [292, 442], r: 232 },
    npc: { spr: 'c.kr_ship', x: 292, y: 560, z: 1.40, bob: 1 },
    keeper: { ko: '도편수 강', en: 'Kang the Master Shipwright', role: '조선소 도편수', roleEn: 'Master shipwright',
      lines: [['보세요, 판옥선 골격의 소나무 골이 아주 곧지요.', 'Look — the pine ribs of the panokseon run straight and true.'],
              ['{city} 조선소의 소나무는 물기를 잘 말려야 파도를 견딥니다.', 'The pine at the {city} yard must cure well to stand the swell.']] }
  },
  korea_guild: {
    walk: [[70, 425, 650, 925]],
    solid: [[40, 318, 90, 114], [120, 325, 260, 99], [325, 340, 83, 82], [455, 194, 147, 142], [594, 294, 111, 232], [50, 254, 112, 102], [0, 120, 40, 480], [680, 120, 40, 480]],
    door: [268, 920, 170, 20], spawn: [360, 760],
    talk: { at: [240, 486], head: [240, 184], r: 240 },
    npc: { spr: 'c.kr_guild', x: 236, y: 302, z: 1.40, bob: 1 },
    keeper: { ko: '상방 행수 김', en: 'Kim the Guild Steward', role: '상방 행수', roleEn: 'Guild steward',
      lines: [['{city} 상방은 신용으로 섭니다. 자네 배도 신용이 있는가?', 'The {city} guild stands on credit. Is your ship good for hers?'],
              ['삼베와 인삼 자루는 늘 이 책상 위에서 저울에 답니다.', 'Sacks of hemp and ginseng are always weighed on this desk.']] }
  },
  korea_throne: {
    walk: [[70, 412, 650, 935]],
    solid: [[200, 250, 322, 130], [260, 374, 186, 42], [158, 330, 48, 56], [514, 330, 52, 56], [15, 290, 81, 176], [614, 290, 91, 176], [118, 140, 50, 160], [538, 140, 54, 160], [0, 0, 720, 120], [0, 120, 62, 815], [658, 120, 62, 815]],
    door: [280, 940, 170, 20], spawn: [360, 760],
    /* 2026-12-20 — 사또 발끝이 책상 상판(두루마리) 위에 걸치지 않도록 의자 자리(책상 뒤쪽 y 266)로 올림 */
    talk: { at: [356, 472], head: [356, 148], r: 250 },
    npc: { spr: 'c.kr_throne', x: 356, y: 266, z: 1.43, bob: 1 },
    keeper: { ko: '첨사 유', en: 'Commander Yu', role: '부산첨사', roleEn: 'Garrison commander',
      lines: [['{city} 진영의 이름으로 그대를 맞이하노라. 용건을 말하시오.', 'In the name of the {city} garrison I receive you. State your business.'],
              ['은과 화약이 오가는 바다 — 왜관과 바다를 어지럽히는 자는 이 자리에서 다스린다.', 'Where silver and powder cross the sea, this seat keeps the wenkan and the waters in order.']] }
  },
  korea_temple: {
    walk: [[80, 390, 640, 935]],
    solid: [[190, 362, 336, 104], [245, 314, 231, 92], [116, 168, 86, 198], [514, 168, 88, 198], [34, 100, 62, 430], [624, 100, 62, 430], [0, 0, 720, 118], [0, 118, 42, 817], [680, 118, 40, 817], [76, 386, 66, 76], [76, 572, 66, 64], [0, 604, 60, 66], [580, 386, 66, 76], [578, 572, 66, 64], [654, 604, 66, 66]],
    door: [280, 940, 170, 20], spawn: [360, 750],
    talk: { at: [360, 570], head: [360, 396], r: 242 },
    npc: { spr: 'c.kr_temple', x: 360, y: 514, z: 1.43, bob: 1 },
    keeper: { ko: '주지 스님 혜안', en: 'Hye-an the Head Monk', role: '사찰 주지', roleEn: 'Head monk',
      lines: [['마음이 무거우면 잠시 앉으시오. 향 한 줄 올리고 가시지요.', 'If your heart is heavy, sit a while. Offer a stick of incense and go in peace.'],
              ['{city}의 뱃사람들은 출항 전 이 부처님 앞에 촛불을 밝힙니다.', 'Sailors of {city} light a candle before this Buddha ere they sail.']] }
  }
,
  /* ══════════════ 일본(japan = 에도, 나가사키·히라도) — 2026-12-21 한·일·중 현지화: 배경·좌표는 east_asia_* 6장 공용, NPC·이름·대사만 일본 전용 ══════════════ */
  japan_trade: {
    walk: [[40, 400, 682, 896]],
    solid: [[40, 168, 492, 230], [540, 148, 162, 334], [0, 100, 40, 482], [680, 100, 40, 482]],
    door: [298, 900, 136, 20], spawn: [360, 750],
    talk: { at: [300, 464], head: [300, 168], r: 236 },
    npc: { spr: 'c.jp_trade', x: 300, y: 286, z: 1.40, bob: 1 },
    keeper: { ko: '교역상 젠자에몬', en: 'Zen’zaemon the Trade Master', role: '교역소 주인', roleEn: 'Trade master',
      lines: [['{city} 교역소에는 은괴와 구리, 칠기와 차가 다 있지요.', 'The {city} trade house keeps silver, copper, lacquerware and tea alike.'],
              ['은괴 상자는 배에 싣기 전에 반드시 저울에 답니다.', 'Silver chests are always weighed before they go aboard.']] }
  },
  japan_inn: {
    walk: [[80, 260, 640, 928]],
    solid: [[30, 170, 228, 178], [418, 188, 284, 218], [35, 405, 220, 61], [40, 480, 62, 162], [85, 494, 161, 132], [85, 694, 161, 132], [468, 494, 168, 132], [468, 694, 168, 132], [638, 410, 67, 312], [44, 644, 138, 58], [40, 838, 156, 74], [568, 828, 134, 84], [0, 140, 36, 790], [684, 140, 36, 790]],
    door: [285, 930, 150, 20], spawn: [360, 750],
    talk: { at: [490, 470], head: [490, 328], r: 226 },
    npc: { spr: 'c.jp_inn', x: 490, y: 446, z: 1.35, bob: 1 },
    keeper: { ko: '료칸 여주인 오키쿠', en: 'Okiku the Ryokan Mistress', role: '료칸 여주인', roleEn: 'Ryokan mistress',
      lines: [['{city} 료칸에 오신 걸 환영합니다. 따뜻한 차와 사케 한 잔 올릴까요?', 'Welcome to the {city} ryokan. Shall I bring warm tea and a cup of sake?'],
              ['욕탕 물은 밤새 데워 두지요. 푹 쉬다 가세요.', 'The bath stays hot all night. Rest well before you sail.']] }
  },
  japan_ship: {
    walk: [[140, 300, 420, 930], [100, 580, 620, 930]],
    solid: [[168, 190, 198, 100], [95, 298, 157, 152], [58, 250, 98, 116], [20, 435, 102, 115], [318, 145, 374, 447], [0, 0, 720, 92], [0, 92, 62, 508], [688, 92, 32, 508]],
    door: [290, 935, 150, 20], spawn: [360, 745],
    talk: { at: [292, 604], head: [292, 442], r: 232 },
    npc: { spr: 'c.jp_ship', x: 292, y: 560, z: 1.40, bob: 1 },
    keeper: { ko: '선목 이치에몬', en: 'Ichiemon the Shipwright', role: '조선소 선목', roleEn: 'Shipwright',
      lines: [['보세요, 변철선 골격의 삼나무 골이 아주 곧지요.', 'Look — the cedar ribs of the sengokubune run straight and true.'],
              ['{city} 조선소의 삼나무는 물기를 잘 말려야 파도를 견딥니다.', 'The cedar at the {city} yard must cure well to stand the swell.']] }
  },
  japan_guild: {
    walk: [[70, 425, 650, 925]],
    solid: [[40, 318, 90, 114], [120, 325, 260, 99], [325, 340, 83, 82], [455, 194, 147, 142], [594, 294, 111, 232], [50, 254, 112, 102], [0, 120, 40, 480], [680, 120, 40, 480]],
    door: [268, 920, 170, 20], spawn: [360, 760],
    talk: { at: [240, 486], head: [240, 184], r: 240 },
    npc: { spr: 'c.jp_guild', x: 236, y: 302, z: 1.40, bob: 1 },
    keeper: { ko: '상관 행수 리에몬', en: 'Riemon the Guild Steward', role: '상관 행수', roleEn: 'Guild steward',
      lines: [['{city} 상관은 신용으로 섭니다. 자네 배도 신용이 있는가?', 'The {city} guild stands on credit. Is your ship good for hers?'],
              ['은괴 상자와 장부는 늘 이 책상 위에서 대조하지요.', 'Chests of silver and the ledgers are always checked at this desk.']] }
  },
  japan_throne: {
    walk: [[70, 412, 650, 935]],
    solid: [[200, 250, 322, 130], [260, 374, 186, 42], [158, 330, 48, 56], [514, 330, 52, 56], [15, 290, 81, 176], [614, 290, 91, 176], [118, 140, 50, 160], [538, 140, 54, 160], [0, 0, 720, 120], [0, 120, 62, 815], [658, 120, 62, 815]],
    door: [280, 940, 170, 20], spawn: [360, 760],
    /* 2026-12-20 — 사또 발끝이 책상 상판(두루마리) 위에 걸치지 않도록 의자 자리(책상 뒤쪽 y 266)로 올림 */
    talk: { at: [356, 472], head: [356, 148], r: 250 },
    npc: { spr: 'c.jp_throne', x: 356, y: 266, z: 1.43, bob: 1 },
    keeper: { ko: '부교 사다노리', en: 'Bugyō Sadanori', role: '규슈 부교', roleEn: 'Bugyō of Kyushu',
      lines: [['{city} 관청의 이름으로 그대를 맞이하노라. 용건을 말하시오.', 'In the name of the {city} magistrate’s office I receive you. State your business.'],
              ['구라의 은과 화약이 오가는 바다 — 어지럽히는 자는 이 자리에서 다스린다.', 'Where silver and powder cross at the Gura, this seat keeps the peace.']] }
  },
  japan_temple: {
    walk: [[80, 390, 640, 935]],
    solid: [[190, 362, 336, 104], [245, 314, 231, 92], [116, 168, 86, 198], [514, 168, 88, 198], [34, 100, 62, 430], [624, 100, 62, 430], [0, 0, 720, 118], [0, 118, 42, 817], [680, 118, 40, 817], [76, 386, 66, 76], [76, 572, 66, 64], [0, 604, 60, 66], [580, 386, 66, 76], [578, 572, 66, 64], [654, 604, 66, 66]],
    door: [280, 940, 170, 20], spawn: [360, 750],
    talk: { at: [360, 570], head: [360, 396], r: 242 },
    npc: { spr: 'c.jp_temple', x: 360, y: 514, z: 1.43, bob: 1 },
    keeper: { ko: '방장 스님 엔신', en: 'Enshin the Abbot', role: '사찰 주지', roleEn: 'Head monk',
      lines: [['마음이 무거우면 잠시 앉으시오. 향 한 줄 올리고 가시지요.', 'If your heart is heavy, sit a while. Offer a stick of incense and go in peace.'],
              ['{city}의 배 사람들은 출항 전 이 절에 들러 항해의 무사를 빕니다.', 'Those who sail from {city} stop at this temple to pray for a safe voyage.']] }
  }
,
  /* ═══════ 2026-12-20 — 4부: 북아메리카(north_america) 6종 · 카리브(caribbean) 6종 ═══════ */
  north_america_trade: {
    walk: [[250, 240, 700, 905], [150, 690, 700, 905]],
    solid: [[130, 336, 100, 316], [25, 245, 100, 115], [20, 595, 105, 125], [540, 215, 155, 130],
            [468, 245, 95, 80], [590, 320, 105, 85], [578, 422, 125, 145], [588, 565, 115, 90]],
    door: [295, 925, 130, 20], spawn: [360, 780],
    npc: { spr: 'c.na_trade', x: 190, y: 330, z: 1.40, bob: 1 },
    talk: { at: [275, 380], head: [275, 240], r: 230 },
    keeper: { ko: '교역소 주인 에드먼드', en: 'Edmund the Trade Master', role: '교역소 주인', roleEn: 'Trade master',
      lines: [['보스턴 교역소에 오신 걸 환영합니다. 담배·대구·모피 — 북미의 결실이 다 여기 있지요.', 'Welcome to the Boston trade house. Tobacco, cod and furs — every fruit of North America is here.'], ['무엇을 찾으십니까? 장부에 적어 드리겠습니다.', 'What are you after? I will enter it in the ledger.']] }
  },
  north_america_inn: {
    walk: [[265, 320, 700, 905], [40, 770, 700, 905]],
    solid: [[55, 80, 125, 395], [160, 300, 165, 160], [400, 270, 135, 90], [440, 345, 110, 95],
            [540, 295, 105, 150], [448, 392, 265, 100], [5, 478, 170, 255]],
    door: [300, 920, 130, 20], spawn: [360, 790],
    npc: { spr: 'c.na_inn', x: 505, y: 385, z: 1.40, bob: 1 },
    talk: { at: [600, 555], head: [600, 392], r: 232 },
    keeper: { ko: '여관 주인 마거릿', en: 'Margaret the Innkeeper', role: '여관 주인', roleEn: 'Innkeeper',
      lines: [['{city} 여관에 오신 걸 환영합니다. 벽난로 불은 밤새 꺼지지 않지요.', 'Welcome to the {city} inn. The hearth fire never dies overnight.'], ['따뜻한 스튜와 사과주 한 잔 올릴까요?', 'Shall I bring a warm stew and a mug of cider?']] }
  },
  north_america_ship: {
    walk: [[150, 290, 705, 905]],
    solid: [[188, 220, 172, 74], [422, 158, 84, 118], [348, 165, 82, 66], [392, 232, 290, 458],
            [14, 262, 122, 112], [102, 216, 88, 92], [8, 438, 178, 168], [170, 492, 74, 104],
            [5, 692, 232, 104], [55, 632, 112, 82], [152, 322, 82, 82], [642, 322, 78, 140],
            [642, 578, 78, 118], [630, 688, 90, 78], [610, 212, 70, 80]],
    door: [295, 925, 130, 20], spawn: [360, 770],
    npc: { spr: 'c.na_ship', x: 305, y: 372, z: 1.40, bob: 1 },
    talk: { at: [305, 458], head: [305, 296], r: 232 },
    keeper: { ko: '조선공 에번', en: 'Evan the Shipwright', role: '조선소 목수', roleEn: 'Shipwright',
      lines: [['보십시오, 참나무 골격이 바닥에 올라앉았습니다. 조수들이 꽁다리를 대고 있지요.', 'Look — the oak frame is up on the stocks and the lads are fitting the ribs.'], ['이 배가 뜨면 뉴펀들랜드 어장까지 한 달이면 다녀올 겁니다.', 'When she floats she will make Newfoundland and back in a month.']] }
  },
  north_america_guild: {
    walk: [[95, 230, 690, 905]],
    solid: [[40, 35, 120, 300], [18, 325, 58, 62], [180, 212, 48, 52], [450, 205, 100, 70],
            [552, 165, 64, 104], [590, 210, 62, 70], [640, 258, 66, 86], [148, 232, 412, 165]],
    door: [295, 925, 130, 20], spawn: [360, 770],
    npc: { spr: 'c.na_guild', x: 582, y: 375, z: 1.40, bob: 1 },
    talk: { at: [582, 468], head: [582, 306], r: 232 },
    keeper: { ko: '상회장 조너선', en: 'Jonathan the Guild Master', role: '상회장', roleEn: 'Guild master',
      lines: [['{city} 상회는 신용으로 섭니다. 장부에 적힌 이름은 대양을 건너도 지켜지지요.', 'The {city} guild stands on credit. A name in the ledger is honoured across the ocean.'], ['선장, 귀하의 배는 신용이 충분합니까?', 'Captain, is your ship good for her credit?']] }
  },
  north_america_throne: {
    walk: [[55, 340, 680, 905]],
    solid: [[248, 205, 252, 180], [58, 343, 112, 118], [43, 515, 130, 125], [43, 658, 115, 152],
            [575, 343, 116, 118], [573, 500, 117, 140], [568, 672, 118, 118]],
    door: [295, 925, 130, 20], spawn: [360, 800],
    npc: { spr: 'c.na_throne', x: 285, y: 362, z: 1.43, bob: 1 },
    talk: { at: [312, 462], head: [312, 262], r: 236 },
    keeper: { ko: '총독 토머스', en: 'Governor Thomas', role: '총독', roleEn: 'Governor',
      lines: [['왕의 이름으로 그대를 맞이하노라. 보스턴 식민지의 용건을 말하시오.', 'In the King’s name I receive you. State your business with the colony of Boston.'], ['이 바다의 질서는 왕관의 깃발 아래 지켜지고 있다.', 'The order of these waters is kept under the royal standard.']] }
  },
  north_america_temple: {
    walk: [[30, 335, 690, 905]],
    solid: [[250, 238, 226, 92], [515, 185, 92, 112], [33, 383, 238, 358], [453, 383, 238, 358]],
    door: [280, 940, 170, 20], spawn: [360, 760],
    npc: { spr: 'c.na_temple', x: 360, y: 368, z: 1.43, bob: 1 },
    talk: { at: [360, 480], head: [360, 328], r: 242 },
    keeper: { ko: '회중 목사 새뮤얼', en: 'Reverend Samuel', role: '회중 목사', roleEn: 'Meeting-house minister',
      lines: [['회중 예배당에 오신 것을 환영합니다. 잠시 무릎 꿇고 기도하시지요.', 'Welcome to the meeting house. Kneel a while and pray.'], ['{city}의 뱃사람들은 출항 전 이 강단 아래에서 축복을 구합니다.', 'The sailors of {city} seek a blessing at this pulpit before they sail.']] }
  },
  caribbean_trade: {
    walk: [[45, 252, 690, 905]],
    solid: [[45, 312, 336, 94], [62, 203, 96, 128], [155, 250, 74, 66], [45, 382, 130, 86],
            [480, 220, 86, 86], [603, 210, 58, 92], [530, 315, 138, 156], [610, 424, 52, 46]],
    door: [300, 925, 125, 20], spawn: [360, 790],
    npc: { spr: 'c.cb_trade', x: 300, y: 308, z: 1.40, bob: 1 },
    talk: { at: [300, 468], head: [300, 300], r: 232 },
    keeper: { ko: '교역소 주인 라몬', en: 'Ramón the Trade Master', role: '교역소 주인', roleEn: 'Trade master',
      lines: [['산호석 교역소에 오신 걸 환영합니다. 설탕·담배·럼 — 카리브의 부가 이 아치 아래 모이지요.', 'Welcome to the coral-stone trade house. Sugar, tobacco and rum — the wealth of the Caribbean gathers under these arches.'], ['은괴와 진주도 창고에 있으니 둘러보십시오.', 'Silver ingots and pearls fill the store too — look your fill.']] }
  },
  caribbean_inn: {
    walk: [[265, 320, 690, 905], [40, 770, 690, 905]],
    solid: [[5, 275, 240, 437], [425, 280, 90, 70], [635, 298, 68, 148], [455, 378, 162, 98],
            [528, 562, 140, 122], [528, 702, 145, 114], [476, 566, 48, 58], [25, 803, 192, 92], [535, 803, 172, 92]],
    door: [300, 925, 125, 20], spawn: [360, 800],
    npc: { spr: 'c.cb_inn', x: 115, y: 432, z: 1.40, bob: 1 },
    talk: { at: [300, 485], head: [300, 322], r: 236 },
    keeper: { ko: '여관 주인 카탈리나', en: 'Catalina the Innkeeper', role: '여관 주인', roleEn: 'Innkeeper',
      lines: [['{city} 여관이에요. 사탕수수 럼 한 잔 올릴까요? 해먹에 눕고 싶어도 잠은 객실에서 자야 해요.', 'Welcome to the {city} inn. Shall I pour a cane rum? You may dream in the hammock, but you sleep at the inn.'], ['항구에 오래 머문 선원들은 다 이 술잔을 기억하지요.', 'Every sailor long in this port remembers this cup.']] }
  },
  caribbean_ship: {
    walk: [[250, 228, 692, 905], [20, 662, 692, 905]],
    solid: [[95, 183, 78, 112], [166, 236, 60, 68], [80, 286, 162, 68], [80, 348, 72, 64],
            [120, 390, 44, 54], [45, 400, 190, 136], [6, 526, 148, 64], [6, 586, 98, 68],
            [136, 560, 52, 68], [238, 240, 116, 74], [366, 248, 328, 350], [648, 595, 72, 50]],
    door: [300, 925, 125, 20], spawn: [360, 790],
    npc: { spr: 'c.cb_ship', x: 305, y: 380, z: 1.40, bob: 1 },
    talk: { at: [305, 466], head: [305, 304], r: 232 },
    keeper: { ko: '조선공 니콜라스', en: 'Nicolás the Shipwright', role: '조선소 목수', roleEn: 'Shipwright',
      lines: [['마호가니 골격에 타르를 먹이고 있지요. 카리브의 뜨거운 바다를 견디려면 목재가 단단해야 합니다.', 'We are tarring the mahogany ribs — timber must be hard to stand the hot Caribbean sea.'], ['갤리온 한 척이면 보물선단의 호위가 충분할 겁니다.', 'One galleon like this is guard enough for a treasure fleet.']] }
  },
  caribbean_guild: {
    walk: [[45, 480, 690, 905]],
    solid: [[92, 300, 536, 172], [58, 418, 78, 96], [43, 494, 56, 110], [18, 583, 66, 100],
            [593, 423, 52, 80], [608, 493, 62, 110], [634, 583, 62, 100], [18, 698, 76, 136], [633, 688, 72, 152]],
    door: [270, 918, 170, 20], spawn: [360, 800],
    npc: { spr: 'c.cb_guild', x: 360, y: 322, z: 1.40, bob: 1 },
    talk: { at: [360, 535], head: [360, 368], r: 242 },
    keeper: { ko: '상회장 에르난', en: 'Hernán the Guild Master', role: '상회장', roleEn: 'Guild master',
      lines: [['콘술라도 상회는 은과 향신료의 값을 정합니다. 장부 한 장이 대양 건너 시세를 흔들지요.', 'The Consulado guild sets the price of silver and spice. One page of the ledger moves markets across the ocean.'], ['은괴 상자는 늘 이 책상 위에서 대조합니다.', 'The chests of silver are always counted at this desk.']] }
  },
  caribbean_throne: {
    walk: [[90, 415, 645, 905]],
    solid: [[208, 293, 308, 92], [0, 288, 96, 245], [620, 288, 100, 245],
            [110, 418, 28, 112], [580, 418, 28, 112], [56, 758, 28, 92], [634, 758, 28, 92]],
    door: [300, 925, 125, 20], spawn: [360, 790],
    npc: { spr: 'c.cb_throne', x: 302, y: 322, z: 1.43, bob: 1 },
    talk: { at: [360, 462], head: [360, 300], r: 236 },
    keeper: { ko: '총독 페르난도', en: 'Viceroy Fernando', role: '총독', roleEn: 'Governor',
      lines: [['스페인 왕실의 이름으로 그대를 맞이하노라. {city}의 용건을 말하시오.', 'In the name of the Spanish Crown I receive you. State your business in {city}.'], ['이 홍예 아래의 명령은 곧 대서양 저편의 법이 되지.', 'An order beneath this canopy becomes law across the Atlantic.']] }
  },
  caribbean_temple: {
    walk: [[130, 370, 590, 905], [40, 790, 690, 905]],
    solid: [[248, 283, 264, 80], [133, 288, 68, 166], [518, 288, 68, 166],
            [143, 485, 150, 262], [431, 485, 150, 262], [43, 478, 84, 280], [593, 478, 84, 280]],
    door: [280, 925, 160, 20], spawn: [360, 800],
    npc: { spr: 'c.cb_temple', x: 360, y: 372, z: 1.43, bob: 1 },
    talk: { at: [360, 505], head: [360, 352], r: 242 },
    keeper: { ko: '대성당 주교 하비에르', en: 'Bishop Javier', role: '대성당 주교', roleEn: 'Cathedral bishop',
      lines: [['산호석 대성당에 오신 것을 환영합니다. 잠시 무릎 꿇고 기도하시지요.', 'Welcome to the coral-stone cathedral. Kneel a while and pray.'], ['{city}의 보물선단은 출항 전 이 제대 앞에서 미사를 올립니다.', 'The treasure fleets of {city} take mass before this altar ere they sail.']] }
  }
,
  /* ═══════ 2026-12-20 — 4부 추가: 남극 빙하 정박지(antarctica) 2종 ═══════ */
  antarctica_trade: {
    walk: [[245, 330, 545, 900], [150, 615, 560, 900]],
    solid: [[45, 372, 220, 128], [70, 198, 135, 165], [505, 195, 70, 80], [438, 305, 62, 58],
            [505, 288, 90, 74], [582, 262, 62, 90], [582, 348, 86, 64], [543, 408, 120, 70],
            [532, 478, 150, 64], [555, 528, 128, 90], [30, 530, 128, 74], [28, 668, 90, 84],
            [70, 752, 70, 82], [25, 760, 230, 125], [508, 790, 175, 98], [626, 722, 60, 62]],
    door: [285, 925, 150, 20], spawn: [360, 780],
    npc: { spr: 'c.an_trade', x: 210, y: 372, z: 1.40, bob: 1 },
    talk: { at: [235, 562], head: [235, 400], r: 232 },
    keeper: { ko: '보급 창고 관리인 올라프', en: 'Olaf the Supply Master', role: '보급 창고 관리인', roleEn: 'Supply master',
      lines: [['{city} 보급 창고입니다. 물통과 식량, 모피, 밧줄, 장작 — 남극을 건너는 배에 필요한 것은 다 있지요.', 'The {city} supply storehouse. Water casks, food, furs, rope and firewood — all a ship crossing the Antarctic needs.'], ['빙하 식수는 무료로 가득 채워 드립니다. 창고의 통은 얼음 밑에서 길어 올린 것이라 맑습니다.', 'Glacier meltwater is filled free of charge — the casks are drawn from beneath the ice and run clear.']] }
  },
  antarctica_inn: {
    walk: [[215, 280, 530, 900], [20, 655, 700, 900]],
    solid: [[90, 82, 150, 250], [40, 125, 75, 150], [230, 220, 55, 62], [450, 268, 185, 118],
            [596, 216, 96, 56], [646, 218, 48, 56], [25, 336, 170, 226], [25, 556, 115, 62],
            [526, 436, 168, 156], [608, 398, 56, 42], [572, 606, 58, 58], [626, 582, 68, 110]],
    door: [285, 925, 150, 20], spawn: [360, 780],
    npc: { spr: 'c.an_inn', x: 300, y: 305, z: 1.40, bob: 1 },
    talk: { at: [360, 425], head: [360, 262], r: 232 },
    keeper: { ko: '탐험 오두막 관리인 아스트리드', en: 'Astrid the Cabin Keeper', role: '탐험 오두막 관리인', roleEn: 'Cabin keeper',
      lines: [['{city} 탐험 오두막에 오신 걸 환영합니다. 화덕 불은 밤새 꺼지지 않지요.', 'Welcome to the {city} explorers’ cabin. The hearth fire never dies overnight.'], ['얼음을 녹인 차 한 잔과 두꺼운 모피 담요를 준비해 두었습니다.', 'A cup of melted-ice tea and thick fur blankets are ready for you.']] }
  }

};

/* 2026-12-25 — 카운터 앞(건너편) 추가 대화점: 영역별 실내마다 보행 가능 칸이 가장 넓게 대화 반경에 드는 '카운터 위 지점'.
   기존 talk.at(안내인 발밑)만으로는 카운터 건너편에 선 플레이어가 대화 반경 밖이던 방(68룸 중 62룸)을 보완. */
const M8RR_TALK2 = {"m8rr_med_trade":[348,556],"m8rr_med_inn":[396,620],"m8rr_med_guild":[204,604],"m8rr_med_temple":[364,636],"m8rr_med_throne":[380,620],"m8rr_ottoman_trade":[380,492],"m8rr_ottoman_inn":[380,364],"m8rr_ottoman_ship":[300,636],"m8rr_ottoman_guild":[380,604],"m8rr_ottoman_temple":[396,604],"m8rr_ottoman_throne":[380,652],"m8rr_iberia_trade":[348,636],"m8rr_iberia_inn":[364,588],"m8rr_iberia_ship":[348,428],"m8rr_iberia_guild":[380,588],"m8rr_iberia_throne":[380,652],"m8rr_north_trade":[428,508],"m8rr_north_inn":[380,556],"m8rr_north_ship":[380,604],"m8rr_north_guild":[364,428],"m8rr_north_temple":[268,508],"m8rr_north_throne":[380,700],"m8rr_africa_ship":[364,284],"m8rr_africa_temple":[460,716],"m8rr_africa_throne":[364,748],"m8rr_india_sea_trade":[380,668],"m8rr_india_sea_inn":[364,508],"m8rr_india_sea_guild":[380,668],"m8rr_india_sea_temple":[332,668],"m8rr_india_sea_throne":[380,668],"m8rr_east_asia_trade":[284,652],"m8rr_east_asia_inn":[380,732],"m8rr_east_asia_ship":[316,732],"m8rr_east_asia_guild":[332,668],"m8rr_east_asia_temple":[364,732],"m8rr_east_asia_throne":[364,636],"m8rr_korea_trade":[284,652],"m8rr_korea_inn":[380,732],"m8rr_korea_ship":[316,732],"m8rr_korea_guild":[332,668],"m8rr_korea_temple":[364,732],"m8rr_korea_throne":[364,636],"m8rr_japan_trade":[284,652],"m8rr_japan_inn":[380,732],"m8rr_japan_ship":[316,732],"m8rr_japan_guild":[332,668],"m8rr_japan_temple":[364,732],"m8rr_japan_throne":[364,636],"m8rr_north_america_trade":[380,652],"m8rr_north_america_inn":[476,700],"m8rr_north_america_ship":[396,732],"m8rr_north_america_guild":[364,684],"m8rr_north_america_temple":[364,732],"m8rr_north_america_throne":[364,684],"m8rr_caribbean_trade":[332,684],"m8rr_caribbean_inn":[364,684],"m8rr_caribbean_ship":[348,748],"m8rr_caribbean_guild":[348,700],"m8rr_caribbean_temple":[364,748],"m8rr_caribbean_throne":[348,684],"m8rr_antarctica_trade":[364,652],"m8rr_antarctica_inn":[316,684]};

function m8rrBuild() {
  if (typeof ROOMS === 'undefined' || typeof ASSETS === 'undefined' || !ASSETS.room) return false;
  const KIND_META = {
    trade: { ko: '교역소', en: 'Trade house' },
    inn: { ko: '여관', en: 'Inn' },
    ship: { ko: '조선소', en: 'Shipyard' },
    guild: { ko: '상회', en: 'Guild hall' },
    temple: { ko: '성전', en: 'Basilica' },
    throne: { ko: '알현실', en: 'Presence chamber' }
  };
  /* 2026-12-21 — korea·japan 실내는 배경·좌표가 east_asia_* 6장과 같고 NPC·이름·대사만 나라별 전용 */
  const REGIONS = ['med', 'ottoman', 'iberia', 'north', 'africa', 'india_sea', 'east_asia', 'korea', 'japan', 'north_america', 'caribbean', 'antarctica'];
  const BGREG = { korea: 'east_asia', japan: 'east_asia' };
  for (const reg of REGIONS) {
    for (const kind in KIND_META) {
      const key = 'm8rr_' + reg + '_' + kind;
      const assetReg = BGREG[reg] || reg;
      const asset = ASSETS.room[assetReg + '_' + kind];
      if (!asset || ROOMS[key]) continue;
      const sp = (typeof M8RR_SPEC !== 'undefined' && M8RR_SPEC[reg + '_' + kind]) ? M8RR_SPEC[reg + '_' + kind] : null;
      const npc = sp && sp.npc ? sp.npc : { spr: 'c.npr_' + reg, x: 360, y: 480, z: 1.5, bob: 1 };
      const tk = sp && sp.talk ? sp.talk : { at: [npc.x, npc.y + 36], head: [npc.x, npc.y - 90], r: 230 };
      ROOMS[key] = {
        name: '',
        bg: 'room.' + assetReg + '_' + kind,
        /* 좌표계: 배경 아트 픽셀(720×960) — 화면 y+215 로 매핑 */
        map: { sx: 0, sy: 0, sc: 1, dx: 0, dy: 215 },
        bgRect: [0, 0, 720, 960],
        walk: sp ? sp.walk : [[92, 420, 628, 800]],
        solid: sp ? sp.solid : [],
        door: sp ? sp.door : [320, 786, 120, 40],
        spawn: sp ? sp.spawn : [360, 738],
        npcs: [{ spr: npc.spr, x: npc.x, y: npc.y, z: npc.z, bob: npc.bob }],
        /* 2026-12-25 — 카운터 건너편(앞)에 서 있을 때도 대화가 걸리도록 방마다 '카운터 앞 대화점'을 하나 더 둔다
           (M8RR_TALK2: 방별 추가 대화점 — 기존 안내인 발밑 대화점은 그대로 둔다) */
        talks: (function () {
          const arr = [{ id: 'main', at: tk.at, head: tk.head, label_ko: KIND_META[kind].ko, label_en: KIND_META[kind].en }];
          const t2 = (typeof M8RR_TALK2 !== 'undefined' && M8RR_TALK2[key]) ? M8RR_TALK2[key] : null;
          if (t2) arr.push({ id: 'main', at: t2, head: tk.head, label_ko: KIND_META[kind].ko, label_en: KIND_META[kind].en });
          return arr;
        })(),
        talkR: tk.r || 230,
        keeper: sp && sp.keeper ? sp.keeper : null,
        kind: kind, region: reg
      };
    }
  }
  return true;
}
window.m8rrBuild = m8rrBuild;
m8rrBuild();

/* 2026-12-26 (1.0.7) — 4부 리스본 상회(c11-3·c11-4·c11-5·c11-9)는 엘레오노라 반 데르 베르흐와의 대면.
   방 안 도트 NPC 를 할아버지(상회 서기 c.bank_clerk)가 아니라 여성 도트(c.innk_iberia)로 바꿔 보여 준다.
   (사용자 제보: 할아버지 도트에게 말 걸었는데 여자 초상화가 떠서 어색했다) */
const M8RR_STORY_NPC = {
  'c11-3': { room: 'm8rr_iberia_guild', spr: 'c.innk_iberia' },
  'c11-4': { room: 'm8rr_iberia_guild', spr: 'c.innk_iberia' },
  'c11-5': { room: 'm8rr_iberia_guild', spr: 'c.innk_iberia' },
  'c11-9': { room: 'm8rr_iberia_guild', spr: 'c.innk_iberia' }
};
function m8rrStoryCue(sc) {
  try {
    if (typeof ROOMS === 'undefined') return;
    const R = ROOMS['m8rr_iberia_guild'];
    if (!R || !R.npcs || !R.npcs[0]) return;
    const want = (sc && M8RR_STORY_NPC[sc.id]) ? M8RR_STORY_NPC[sc.id].spr : 'c.bank_clerk';
    if (R.npcs[0].spr !== want) R.npcs[0].spr = want;
  } catch (e) { }
}
window.m8rrStoryCue = m8rrStoryCue;
