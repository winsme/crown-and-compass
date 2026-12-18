/* =========================================================================
   45 — M8 권역별 실내 룸 (m8rr_{region}_{kind}) · 2026-12-18 전면 개별 정합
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
    npc: { spr: 'c.bank_clerk', x: 386, y: 405, z: 1.95, bob: 1 },
    talk: { at: [386, 443], head: [386, 290], r: 250 },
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
    npc: { spr: 'c.afr_inn', x: 452, y: 560, z: 1.75, bob: 1 },
    talk: { at: [452, 598], head: [452, 446], r: 220 },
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
  }
};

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
  const REGIONS = ['med', 'ottoman', 'iberia', 'north', 'africa'];
  for (const reg of REGIONS) {
    for (const kind in KIND_META) {
      const key = 'm8rr_' + reg + '_' + kind;
      const asset = ASSETS.room[reg + '_' + kind];
      if (!asset || ROOMS[key]) continue;
      const sp = (typeof M8RR_SPEC !== 'undefined' && M8RR_SPEC[reg + '_' + kind]) ? M8RR_SPEC[reg + '_' + kind] : null;
      const npc = sp && sp.npc ? sp.npc : { spr: 'c.npr_' + reg, x: 360, y: 480, z: 1.5, bob: 1 };
      const tk = sp && sp.talk ? sp.talk : { at: [npc.x, npc.y + 36], head: [npc.x, npc.y - 90], r: 230 };
      ROOMS[key] = {
        name: '',
        bg: 'room.' + reg + '_' + kind,
        /* 좌표계: 배경 아트 픽셀(720×960) — 화면 y+215 로 매핑 */
        map: { sx: 0, sy: 0, sc: 1, dx: 0, dy: 215 },
        bgRect: [0, 0, 720, 960],
        walk: sp ? sp.walk : [[92, 420, 628, 800]],
        solid: sp ? sp.solid : [],
        door: sp ? sp.door : [320, 786, 120, 40],
        spawn: sp ? sp.spawn : [360, 738],
        npcs: [{ spr: npc.spr, x: npc.x, y: npc.y, z: npc.z, bob: npc.bob }],
        talks: [{ id: 'main', at: tk.at, head: tk.head, label_ko: KIND_META[kind].ko, label_en: KIND_META[kind].en }],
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
