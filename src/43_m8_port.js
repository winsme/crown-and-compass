/* =========================================================================
   43 — M8 유럽 19항구 (런던·플리머스·리스본 + 19 = 22항구)
   · 항구마다 16비트 통짜 부두 아트 1장(좌우로 이어지는 와이드) — 카메라 좌우 이동
   · 아트를 3구역(Z1~Z3)으로 나눠 부두·시장·골목, 구역 버튼·1:1 항구 지도 연동
   · 걷는 NPC(좌우 방향 규칙 SIDE_LEFT 준수) · 문 앞 입장 · 전 건물 실내 연결
   · 교역소(35종 교역)·여관(휴식) 실내는 권역별 공용 세트를 쓴다
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* ---------------- 항구 데이터 ----------------
   좌표 = 아트 원본 픽셀 (아트 높이 761 = 상단 HUD 아래 도보 밴드 1:1)
   walk  : 보행 사각형 [x,y,w,h] (여러 개 합집합)
   doors : 문 (x = 문 중심, y = 문 앞 바닥) → 실내
   spots : 문 없는 명소 (가까이 서면 한 줄)
   zones : 구역 이름 + 카메라 기준 x
   d1/d2 : 문 종류 (trade = 교역소, inn = 여관)                        */
const M8P = {
  bristol: {
    ko: '브리스틀', en: 'Bristol', sub: '에이번 강 부두', subEn: 'Avon quay', region: 'west_eu', w: 1122,
    zones: [{ id: 'Z1', ko: '양털 부두', en: 'Wool quay', x: 220 }, { id: 'Z2', ko: '철물 거리', en: 'Iron row', x: 560 }, { id: 'Z3', ko: '크레인 마당', en: 'Crane yard', x: 900 }],
    walk: [[20, 170, 1080, 280]],
    doors: [{ x: 90, y: 190, kind: 'trade' }, { x: 1010, y: 176, kind: 'inn' }],
    spots: [{ x: 700, y: 400, ko: '무쇠 덩이', en: 'Iron pigs', lines: ['대서양으로 나갈 배들은 여기서 무쇠를 싣습니다.', '브리스틀의 장부를 펴면 무쇠와 양털이 절반을 차지하지요.'], linesEn: ['Ships bound for the Atlantic take on their iron here.', 'Open the Bristol books and iron and wool fill half the page.'] }],
    walkers: [{ wt: 'sailor', pts: [[180, 380], [520, 380], [520, 300], [180, 300]], ko: '부두 인부', en: 'Docker' },
      { wt: 'merchant', pts: [[760, 400], [1040, 400]], ko: '양털 상인', en: 'Wool merchant' }]
  },
  dover: {
    ko: '도버', en: 'Dover', sub: '백악 절벽 부두', subEn: 'Chalk cliff pier', region: 'west_eu', w: 1122,
    zones: [{ id: 'Z1', ko: '해협 부두', en: 'Channel pier', x: 240 }, { id: 'Z2', ko: '봉화 초소', en: 'Beacon post', x: 700 }],
    walk: [[20, 90, 1080, 150]],
    doors: [{ x: 980, y: 110, kind: 'trade' }, { x: 420, y: 120, kind: 'inn' }],
    spots: [{ x: 700, y: 200, ko: '해협 바라보기', en: 'The strait', lines: ['건너편 프랑스 땅이 흐릿하게 보입니다.', '밤이면 저 봉화에 불을 올립니다.'], linesEn: ['The coast of France shows faint across the water.', 'When night falls, they light that beacon.'] }],
    walkers: [{ wt: 'guard', pts: [[300, 170], [860, 170]], ko: '해협 초병', en: 'Strait watch' }]
  },
  seville: {
    ko: '세비야', en: 'Seville', sub: '황금의 탑 부두', subEn: 'Torre del Oro quay', region: 'iberia', w: 1536,
    zones: [{ id: 'Z1', ko: '세관 회랑', en: 'Customs arcade', x: 260 }, { id: 'Z2', ko: '은 수송 거리', en: 'Silver road', x: 760 }, { id: 'Z3', ko: '황금의 탑', en: 'Torre del Oro', x: 1240 }],
    walk: [[0, 150, 690, 270], [690, 300, 460, 120], [1150, 250, 250, 200]],
    doors: [{ x: 270, y: 262, kind: 'trade' }, { x: 455, y: 190, kind: 'inn' }],
    spots: [{ x: 1240, y: 380, ko: '황금의 탑', en: 'Torre del Oro', lines: ['탑 아래 사슬이 강을 가로지릅니다. 은을 실은 배를 지키는 닻이죠.', '세비야의 은이 유럽 절반의 시세를 흔듭니다.'], linesEn: ['A chain beneath the tower stretches across the river — the anchor that guards the silver ships.', 'Sevillian silver moves the price of half of Europe.'] }],
    walkers: [{ wt: 'merchant', pts: [[60, 380], [620, 380], [620, 330], [60, 330]], ko: '은 수송 서기', en: 'Silver clerk' },
      { wt: 'gentleman', pts: [[760, 400], [1100, 400]], ko: '연맹 전령', en: 'League courier' }]
  },
  amsterdam: {
    ko: '암스테르담', en: 'Amsterdam', sub: '청어 부두', subEn: 'Herring quay', region: 'northsea', w: 1536,
    zones: [{ id: 'Z1', ko: '청어 부두', en: 'Herring quay', x: 300 }, { id: 'Z2', ko: '호이스트 거리', en: 'Hoist street', x: 800 }, { id: 'Z3', ko: '운하 입구', en: 'Canal mouth', x: 1240 }],
    walk: [[20, 340, 1500, 140], [410, 350, 90, 60], [1080, 355, 90, 60]],
    doors: [{ x: 455, y: 362, kind: 'trade' }, { x: 1125, y: 365, kind: 'inn' }],
    spots: [{ x: 1280, y: 430, ko: '청어 통', en: 'Herring barrels', lines: ['이 통 하나는 함부르크까지 깨지지 않고 갑니다.', '암스테르담의 청어는 절이는 소금부터 다릅니다.'], linesEn: ['A barrel like this reaches Hamburg without a bruise.', "Amsterdam's herring starts with salt of a different kind."] }],
    walkers: [{ wt: 'merchant', pts: [[120, 460], [520, 460], [520, 405], [120, 405]], ko: '청어 상인', en: 'Herring trader' },
      { wt: 'woman', pts: [[700, 455], [1000, 455]], ko: '운하 아낙', en: 'Canal woman' }]
  },
  hamburg: {
    ko: '함부르크', en: 'Hamburg', sub: '곡물 창고 부두', subEn: 'Grain warehouse quay', region: 'northsea', w: 1312,
    zones: [{ id: 'Z1', ko: '곡물 부두', en: 'Grain quay', x: 260 }, { id: 'Z2', ko: '크레인 광장', en: 'Crane square', x: 700 }, { id: 'Z3', ko: '엘베 하구', en: 'Elbe mouth', x: 1100 }],
    walk: [[20, 290, 1270, 200], [440, 300, 100, 60]],
    doors: [{ x: 490, y: 300, kind: 'trade' }, { x: 1160, y: 320, kind: 'inn' }],
    spots: [{ x: 900, y: 470, ko: '항구 크레인', en: 'Harbour crane', lines: ['나무 크레인 하나로 돛대를 통째로 올립니다.', '곡물 배가 오면 온 부두가 밤새 삽질 소리입니다.'], linesEn: ['One wooden crane hoists a whole mast.', 'When the grain ships come in, the whole quay rings with shovels all night.'] }],
    walkers: [{ wt: 'sailor', pts: [[100, 470], [420, 470], [420, 400], [100, 400]], ko: '곡물 하역꾼', en: 'Grain stevedore' },
      { wt: 'merchant', pts: [[700, 475], [1080, 475]], ko: '한자 상인', en: 'Hanse merchant' }]
  },
  lubeck: {
    ko: '뤼베크', en: 'Lubeck', sub: '홀슈텐 성문 부두', subEn: 'Holstentor quay', region: 'northsea', w: 1086,
    zones: [{ id: 'Z1', ko: '소금 부두', en: 'Salt quay', x: 220 }, { id: 'Z2', ko: '홀슈텐 성문', en: 'Holstentor', x: 760 }],
    walk: [[20, 150, 1050, 290]],
    doors: [{ x: 860, y: 300, kind: 'trade' }, { x: 130, y: 170, kind: 'inn' }],
    spots: [{ x: 640, y: 400, ko: '소금 자루', en: 'Salt sacks', lines: ['뤼베크 소금은 한자동맹의 오래된 무기입니다.', '청어를 절이려면 소금이 먼저지요.'], linesEn: ["Lubeck salt is the Hanseatic League's oldest weapon.", 'To salt herring, you need the salt first.'] }],
    walkers: [{ wt: 'sailor', pts: [[345, 378], [700, 378]], ko: '소금꾼', en: 'Salter' }]
  },
  bergen: {
    ko: '베르겐', en: 'Bergen', sub: '브뤼겐 목조 부두', subEn: 'Bryggen wharf', region: 'nordic', w: 1330,
    zones: [{ id: 'Z1', ko: '대구 부두', en: 'Cod quay', x: 280 }, { id: 'Z2', ko: '브뤼겐 창고', en: 'Bryggen warehouses', x: 760 }, { id: 'Z3', ko: '건어장', en: 'Drying racks', x: 1150 }],
    walk: [[20, 240, 1290, 160], [370, 250, 100, 70]],
    doors: [{ x: 420, y: 258, kind: 'trade' }, { x: 860, y: 226, kind: 'inn' }],
    spots: [{ x: 1120, y: 380, ko: '건조대', en: 'Drying racks', lines: ['대구를 바람에 말리면 겨울 한 철이 든든합니다.', '타르 냄새가 목조 창고에 배어 있습니다.'], linesEn: ['Cod dried in the wind keeps a whole winter fed.', 'The smell of tar soaks right into the timber warehouses.'] }],
    walkers: [{ wt: 'sailor', pts: [[120, 450], [640, 450], [640, 390], [120, 390]], ko: '대구 어부', en: 'Cod fisherman' },
      { wt: 'merchant', pts: [[900, 370], [1240, 370]], ko: '타르 상인', en: 'Tar trader' }]
  },
  genoa: {
    ko: '제노바', en: 'Genoa', sub: '라 란테르나 부두', subEn: 'Lanterna quay', region: 'med', w: 1024,
    zones: [{ id: 'Z1', ko: '비단 회랑', en: 'Silk arcade', x: 240 }, { id: 'Z2', ko: '은행가 거리', en: "Bankers' row", x: 640 }, { id: 'Z3', ko: '등대 아래', en: 'Below the lantern', x: 900 }],
    walk: [[20, 240, 980, 140], [255, 245, 110, 60]],
    doors: [{ x: 310, y: 250, kind: 'trade' }, { x: 800, y: 250, kind: 'inn' }],
    spots: [{ x: 120, y: 340, ko: '라 란테르나', en: 'La Lanterna', lines: ['등대 불빛이 리구리아 해 전부를 비춥니다.', '제노바 은행가들은 왕보다 부지런합니다.'], linesEn: ['The lighthouse beam sweeps the whole Ligurian Sea.', "Genoa's bankers are busier than kings."] }],
    walkers: [{ wt: 'gentleman', pts: [[120, 350], [560, 350]], ko: '은행가', en: 'Banker' },
      { wt: 'sailor', pts: [[620, 355], [960, 355]], ko: '갤리 노꾼', en: 'Galley oar' }]
  },
  venice: {
    ko: '베네치아', en: 'Venice', sub: '산마르코 부두', subEn: 'San Marco quay', region: 'med', w: 1254,
    zones: [{ id: 'Z1', ko: '산마르코 광장', en: 'Piazza San Marco', x: 240 }, { id: 'Z2', ko: '아치 회랑', en: 'Arcade', x: 620 }, { id: 'Z3', ko: '대운하 어귀', en: 'Grand Canal mouth', x: 1000 }],
    walk: [[20, 120, 530, 440], [560, 120, 690, 330]],
    doors: [{ x: 420, y: 130, kind: 'trade' }, { x: 940, y: 230, kind: 'inn' }],
    spots: [{ x: 700, y: 380, ko: '곤돌라 정박지', en: 'Gondola moorings', lines: ['조수도 파도도 없는 도시, 물이 곧 길입니다.', '아르세날레에서 하루에 배 한 척을 찍어냅니다.'], linesEn: ['A city with no tide and no waves — here, water is the road.', 'The Arsenal turns out a ship a day.'] }],
    walkers: [{ wt: 'gentleman', pts: [[80, 480], [480, 480], [480, 400], [80, 400]], ko: '베네치아 귀족', en: 'Venetian noble' },
      { wt: 'merchant', pts: [[620, 350], [1120, 350]], ko: '유리 상인', en: 'Glass merchant' }]
  },
  marseille: {
    ko: '마르세유', en: 'Marseille', sub: '소금 바람 부두', subEn: 'Salt wind quay', region: 'med', w: 1024,
    zones: [{ id: 'Z1', ko: '소금 부두', en: 'Salt quay', x: 240 }, { id: 'Z2', ko: '사략 허가소', en: 'Privateer office', x: 700 }],
    walk: [[20, 80, 980, 180], [20, 200, 120, 80]],
    doors: [{ x: 70, y: 205, kind: 'trade' }, { x: 700, y: 90, kind: 'inn' }],
    spots: [{ x: 500, y: 240, ko: '소금 자루', en: 'Salt sacks', lines: ['바람이 소금기를 물고 옵니다. 벽마다 하얗게 앉았지요.', '사략 허가서 한 장이면 이 항구에서 이름을 바꿀 수 있습니다.'], linesEn: ['The wind comes in carrying salt; every wall wears a coat of white.', 'One letter of marque can give you a new name in this harbour.'] }],
    walkers: [{ wt: 'sailor', pts: [[200, 220], [620, 220]], ko: '소금꾼', en: 'Salter' }]
  },
  barcelona: {
    ko: '바르셀로나', en: 'Barcelona', sub: '조선 독 부두', subEn: 'Shipyard quay', region: 'med', w: 1086,
    zones: [{ id: 'Z1', ko: '조선 독', en: 'Building slips', x: 260 }, { id: 'Z2', ko: '산호 거리', en: 'Coral row', x: 760 }],
    walk: [[560, 78, 500, 120], [60, 40, 500, 120]],
    doors: [{ x: 760, y: 70, kind: 'trade' }, { x: 1010, y: 78, kind: 'inn' }],
    spots: [{ x: 220, y: 140, ko: '조선 독', en: 'Slipway', lines: ['갈레라를 물에 띄우는 날이면 온 성이 나옵니다.', '산호는 바르셀로나에서 값이 좋습니다.'], linesEn: ['The whole city turns out the day a galley goes into the water.', 'Coral fetches a good price in Barcelona.'] }],
    walkers: [{ wt: 'sailor', pts: [[120, 160], [600, 160]], ko: '배 목수', en: 'Shipwright' }]
  },
  naples: {
    ko: '나폴리', en: 'Naples', sub: '화산재 부두', subEn: 'Ash quay', region: 'med', w: 1330,
    zones: [{ id: 'Z1', ko: '올리브 부두', en: 'Olive quay', x: 300 }, { id: 'Z2', ko: '화산재 거리', en: 'Ash street', x: 780 }, { id: 'Z3', ko: '성벽 전망대', en: 'Rampart lookout', x: 1180 }],
    walk: [[20, 160, 1290, 280], [40, 300, 90, 30]],
    doors: [{ x: 75, y: 305, kind: 'trade' }, { x: 790, y: 170, kind: 'inn' }],
    spots: [{ x: 1120, y: 400, ko: '성벽 전망대', en: 'Rampart lookout', lines: ['베수비오가 연기를 올립니다. 재가 오면 항구가 하루 닫힙니다.', '나폴리 사람들은 화산을 이웃집 노인처럼 부릅니다.'], linesEn: ['Vesuvius is smoking. When the ash comes, the harbour shuts for the day.', 'The people of Naples talk of the volcano like an old neighbour.'] }],
    walkers: [{ wt: 'woman', pts: [[200, 420], [700, 420]], ko: '올리브 아낙', en: 'Olive woman' },
      { wt: 'sailor', pts: [[880, 400], [1180, 400]], ko: '화산재 인부', en: 'Ash hauler' }]
  },
  dubrovnik: {
    ko: '두브로브니크', en: 'Dubrovnik', sub: '라구사 부두', subEn: 'Ragusa quay', region: 'med', w: 1024,
    zones: [{ id: 'Z1', ko: '석회 부두', en: 'Limestone quay', x: 240 }, { id: 'Z2', ko: '성벽 아래', en: 'Under the walls', x: 760 }],
    walk: [[20, 150, 980, 140], [60, 60, 240, 110], [560, 60, 260, 110]],
    doors: [{ x: 150, y: 90, kind: 'trade' }, { x: 700, y: 90, kind: 'inn' }],
    spots: [{ x: 420, y: 260, ko: '은괴 궤', en: 'Silver chests', lines: ['라구사는 어느 편도 들지 않고 은을 맡아 줍니다.', '성벽 두께가 집 한 채만큼 됩니다.'], linesEn: ['Ragusa takes no side, and holds silver for anyone who asks.', 'The walls are as thick as a house is wide.'] }],
    walkers: [{ wt: 'merchant', pts: [[200, 280], [800, 280]], ko: '중립항 세관원', en: 'Neutral customs' }]
  },
  istanbul: {
    ko: '이스탄불', en: 'Istanbul', sub: '금각만 부두', subEn: 'Golden Horn quay', region: 'med', w: 1024,
    zones: [{ id: 'Z1', ko: '대바자르 어귀', en: 'Bazaar gate', x: 240 }, { id: 'Z2', ko: '향료 거리', en: 'Spice row', x: 620 }, { id: 'Z3', ko: '금각만', en: 'Golden Horn', x: 900 }],
    walk: [[10, 170, 1010, 110], [280, 165, 110, 40]],
    doors: [{ x: 330, y: 180, kind: 'trade' }, { x: 600, y: 175, kind: 'inn' }],
    spots: [{ x: 880, y: 250, ko: '향료 자루', en: 'Spice sacks', lines: ['계피와 후추가 여기서 유럽으로 갑니다.', '바자르 문 안쪽은 하루 종일 등불입니다.'], linesEn: ['Cinnamon and pepper leave here for Europe.', 'Inside the bazaar gate the lamps burn all day long.'] }],
    walkers: [{ wt: 'merchant', pts: [[120, 260], [560, 260]], ko: '향료 상인', en: 'Spice merchant' },
      { wt: 'guard', pts: [[640, 262], [980, 262]], ko: '오스만 세관병', en: 'Ottoman guard' }]
  },
  alexandria: {
    ko: '알렉산드리아', en: 'Alexandria', sub: '파로스 등대 부두', subEn: 'Pharos quay', region: 'med', w: 1086,
    zones: [{ id: 'Z1', ko: '등대 아래', en: 'Below the Pharos', x: 260 }, { id: 'Z2', ko: '곡물 창고', en: 'Grain store', x: 700 }, { id: 'Z3', ko: '나일 어귀', en: 'Nile mouth', x: 980 }],
    walk: [[150, 40, 600, 290], [760, 30, 310, 150], [360, 250, 120, 60]],
    doors: [{ x: 360, y: 270, kind: 'trade' }, { x: 880, y: 140, kind: 'inn' }],
    spots: [{ x: 90, y: 240, ko: '파로스 등대', en: 'Pharos lighthouse', lines: ['세계의 절반이 이 불빛을 보고 배를 돌립니다.', '곡물 창고가 가득 차면 유럽의 빵값이 내려갑니다.'], linesEn: ['Half the world steers by that light.', 'When the granaries fill, bread gets cheaper across Europe.'] }],
    walkers: [{ wt: 'merchant', pts: [[200, 300], [700, 300]], ko: '곡물 중개인', en: 'Grain broker' },
      { wt: 'sailor', pts: [[780, 160], [1040, 160]], ko: '나일 뱃사공', en: 'Nile boatman' }]
  },
  madeira: {
    ko: '마데이라', en: 'Madeira', sub: '포도주 부두', subEn: 'Wine jetty', region: 'atlantic', w: 1312,
    zones: [{ id: 'Z1', ko: '포도주 부두', en: 'Wine jetty', x: 400 }],
    walk: [[20, 240, 1260, 280], [600, 245, 110, 60]],
    doors: [{ x: 660, y: 250, kind: 'trade' }, { x: 1240, y: 250, kind: 'inn' }],
    spots: [{ x: 300, y: 420, ko: '포도 바구니', en: 'Grape baskets', lines: ['이 섬의 포도주는 배 안에서 더 익습니다.', '테라스 밭이 절벽을 따라 구불구불 이어집니다.'], linesEn: ["This island's wine grows better in the hold.", 'The terraces wind down the cliff in long, crooked steps.'] }],
    walkers: [{ wt: 'sailor', pts: [[120, 460], [620, 460]], ko: '포도주 하역꾼', en: 'Wine docker' }]
  },
  canaries: {
    ko: '카나리아', en: 'Canaries', sub: '노천 부두', subEn: 'Open jetty', region: 'atlantic', w: 1313,
    zones: [{ id: 'Z1', ko: '노천 부두', en: 'Open jetty', x: 400 }],
    walk: [[30, 80, 570, 220], [610, 150, 700, 250]],
    doors: [{ x: 900, y: 210, kind: 'trade' }, { x: 240, y: 100, kind: 'inn' }],
    spots: [{ x: 500, y: 300, ko: '카나리아 새', en: 'Canary birds', lines: ['노래하는 새를 배에 태우면 항해가 덜 외롭습니다.', '화산 돌이 검은 해안에 깔려 있습니다.'], linesEn: ['A singing bird aboard makes a voyage feel less lonely.', 'Black volcanic stone lies scattered along the shore.'] }],
    walkers: [{ wt: 'sailor', pts: [[300, 250], [560, 250]], ko: '물 긷는 선원', en: 'Water carrier' }]
  },
  azores: {
    ko: '아조레스', en: 'Azores', sub: '안개 부두', subEn: 'Misty jetty', region: 'atlantic', w: 1199,
    zones: [{ id: 'Z1', ko: '안개 부두', en: 'Misty jetty', x: 400 }],
    walk: [[20, 90, 1160, 230]],
    doors: [{ x: 250, y: 110, kind: 'trade' }, { x: 980, y: 100, kind: 'inn' }],
    spots: [{ x: 700, y: 280, ko: '안개 낀 절벽', en: 'Misty cliffs', lines: ['하루에 네 번씩 안개가 걷혔다 덮입니다.', '연맹 순찰대가 이 근처를 자주 지납니다.'], linesEn: ['The fog lifts and closes again four times a day.', 'League patrols pass this way often.'] }],
    walkers: [{ wt: 'sailor', pts: [[200, 290], [900, 290]], ko: '순찰 초병', en: 'Patrol watch' }]
  },
  cape_verde: {
    ko: '카보베르데', en: 'Cape Verde', sub: '소금밭 부두', subEn: 'Saltpan jetty', region: 'atlantic', w: 1254,
    zones: [{ id: 'Z1', ko: '소금밭 부두', en: 'Saltpan jetty', x: 400 }],
    walk: [[40, 80, 1140, 310]],
    doors: [{ x: 900, y: 130, kind: 'trade' }, { x: 220, y: 100, kind: 'inn' }],
    spots: [{ x: 1050, y: 380, ko: '소금밭', en: 'Salt pans', lines: ['바닷물을 말려 소금을 만듭니다. 이 배도 소금을 싣습니다.', '이 앞바다를 지나면 적도가 멀지 않습니다.'], linesEn: ['They rake sea water into salt here. This ship is loading salt too.', 'Past this water, the equator is close.'] }],
    walkers: [{ wt: 'sailor', pts: [[300, 370], [900, 370]], ko: '소금밭 인부', en: 'Saltpan hand' }]
  }
};

/* 각 항구에 자기 id 를 붙인다 (아트 키 bg.m8_<id> · 실내 키 m8r_<id>_<kind>) */
for (const k in M8P) { M8P[k].id = k; }

/* ---------------- 실내 (권역별 공용 세트) ---------------- */
const M8_ROOMSET = {
  west_eu: { trade: 'ply_trade', inn: 'ply_tavern' },
  iberia: { trade: 'trade', inn: 'inn' },
  northsea: { trade: 'chandlery', inn: 'coffeehouse' },
  nordic: { trade: 'guild', inn: 'inn' },
  med: { trade: 'exchange', inn: 'coffeehouse' },
  atlantic: { trade: 'ply_trade', inn: 'ply_tavern' }
};
const M8_ROOMNAME = {
  trade: { ko: '교역소', en: 'Trade house', npc_ko: '교역 중개인', npc_en: 'Trade broker', label_ko: '대화하기', label_en: 'Talk' },
  inn: { ko: '여관', en: 'Inn', npc_ko: '여관 주인', npc_en: 'Innkeeper', label_ko: '대화하기', label_en: 'Talk' }
};
/* 부두 사람 대사 — 항구마다 같은 결, 지역색은 항구 이름으로 갈린다 */
const M8_LINES = [
  ['오늘 부두는 조용합니다. 바람만 세지요.', 'The quay is quiet today. Only the wind is loud.'],
  ['출항하려면 돛이 마를 때까지 기다리시오.', 'Wait for the sails to dry before you sail.'],
  ['이 항구 물건은 값이 오르내립니다. 아침에 장부를 보시오.', 'Prices shift quickly here. Check the board in the morning.'],
  ['배 한 척 값보다 사람 하나 값이 무겁다던 시절이 있었지요.', 'There was a time a man cost more than a ship.']
];

const M8 = { id: null, p: null, cam: { x: 0, y: 0 }, oy: 215, near: null, zone: null, banner: null, walkers: [],
  t: 0, mapSel: null, lastDoor: null, talk: null };

/* ---------------- 문·구역 헬퍼 ---------------- */
function m8TextW(txt, size, weight) {
  ctx.save();
  ctx.font = (weight || 600) + ' ' + size + 'px "Hahmlet","Noto Serif KR",serif';
  const w = ctx.measureText(txt).width;
  ctx.restore();
  return w;
}
function m8DoorX(d) { return d.x; }
function m8ZoneOf(x) {
  const P = M8.p; if (!P) return null;
  let z = P.zones[0];
  for (const q of P.zones) if (x >= q.x - (q.w || 340)) z = q;
  return z;
}
function m8ZoneById(id) { return (M8.p.zones || []).find(z => z.id === id) || M8.p.zones[0]; }

/* ---------------- 보행·충돌 ---------------- */
function m8WalkRects(zid) {
  const P = M8.p;
  return P.walk || [];
}
function m8CanWalk(x, y, r) {
  const P = M8.p;
  r = r || 16;
  if (x < 6 || x > P.w - 6) return false;
  if (y < 40 || y > 700) return false;
  let ok = false;
  for (const w of P.walk) {
    if (x + r > w[0] && x - r < w[0] + w[2] && y + r > w[1] && y - r < w[1] + w[3]) { ok = true; break; }
  }
  if (!ok) return false;
  for (const d of (P.doors || [])) {
    const dx = Math.abs(x - d.x), dy = Math.abs(y - (d.y + 12));
    if (dx < (d.hw || 30) && dy < 14) return false;     /* 문 앞 발판은 막지 않는다 — 아래에서 입장 */
  }
  return true;
}
function m8NpcHit(x, y, r) {
  r = (r == null ? 12 : r) + 14;
  for (const n of M8.walkers) {
    if (Math.abs(x - n.x) > r + 4 || Math.abs(y - n.y) > r + 4) continue;
    if (Math.hypot(x - n.x, y - n.y) < r) return n;
  }
  return null;
}
function m8WalkP(x, y) {
  if (!m8CanWalk(x, y, 16)) return false;
  if (m8NpcHit(M8.px, M8.py)) return true;
  return !m8NpcHit(x, y);
}

/* ---------------- 걷는 NPC ---------------- */
function m8BuildWalkers() {
  M8.walkers = [];
  const P = M8.p;
  (P.walkers || []).forEach((w, wi) => {
    const pts = w.pts.map(q => [q[0], q[1]]);
    /* 주인공 스폰과 60px 안이면 시작점을 두 번째 지점 쪽으로 옮긴다 */
    let st = 0;
    if (Math.hypot(pts[0][0] - M8.px, pts[0][1] - M8.py) < 60 && pts.length > 1) st = 1;
    M8.walkers.push({ wt: w.wt, pts: pts, i: st, x: pts[st][0], y: pts[st][1],
      face: 'down', fr: 0, walkFr: 0, bob: 0, sp: w.sp || 34, ko: w.ko, en: w.en, wait: 0, pauseT: 0, side: 1 });
  });
  /* 2026-12-18 — 걷는 NPC끼리·고정 NPC와 겹쳐 서면 '반쪽만 잘린 사람'처럼 보였다(도버 Z2 스샷).
     시작점이 서로 56px 안이면 보행로 위에서 서로 반대쪽으로 밀어 둔다. */
  const fixed = (M8.p.npcs || []).map(n => [n.x, n.y]);
  M8.walkers.forEach((a, ai) => {
    for (let t = 0; t < 6; t++) {
      let moved = false;
      for (const [fx, fy] of fixed) {
        if (Math.hypot(a.x - fx, a.y - fy) < 56) { a.x += (a.x >= fx ? 1 : -1) * 22; moved = true; }
      }
      for (let bi = 0; bi < M8.walkers.length; bi++) {
        if (bi === ai) continue;
        const b = M8.walkers[bi];
        if (Math.hypot(a.x - b.x, a.y - b.y) < 56) { a.x += (a.x >= b.x ? 1 : -1) * 22; moved = true; }
      }
      /* 보행로 밖으로 밀려나면 멈춘다 */
      if (!m8CanWalk(a.x, a.y, 12)) { a.x = a.pts[a.i][0]; a.y = a.pts[a.i][1]; break; }
      if (!moved) break;
    }
    a.pts = a.pts.map(q => [Math.min(Math.max(q[0], 20), (M8.p.w || 1122) - 20), q[1]]);
    a.x0 = a.pts[0][0]; a.x1 = a.pts[a.pts.length - 1][0];
  });
}
function m8TickWalkers(dt) {
  const px = M8.px, py = M8.py;
  for (const n of M8.walkers) {
    if (n.wait > 0) { n.wait -= dt; continue; }
    const tgt = n.pts[n.i];
    const dx = tgt[0] - n.x, dy = tgt[1] - n.y, d = Math.hypot(dx, dy);
    if (d < 5) { n.i = (n.i + 1) % n.pts.length; n.wait = .5 + Math.random() * 1.2; continue; }
    let nx = n.x + dx / d * n.sp * dt, ny = n.y + dy / d * n.sp * dt;
    const dP = Math.hypot(px - n.x, py - n.y);
    if (dP < 54) {
      /* 주인공을 뚫지 않게 옆으로 비켜선다 */
      const ux = -dy / d, uy = dx / d, ss = Math.max(n.sp, 80) * dt;
      let best = 0, bd = dP;
      for (const s of [n.side, -n.side]) {
        const cx = n.x + ux * s * ss, cy = n.y + uy * s * ss;
        if (!m8CanWalk(cx, cy, 12)) continue;
        const dd = Math.hypot(px - cx, py - cy);
        if (dd > bd) { bd = dd; best = s; }
      }
      if (best) { nx = n.x + ux * best * ss; ny = n.y + uy * best * ss; n.side = best; }
      else if (dP < 30) { n.wait = .12; continue; }
    }
    if (!m8CanWalk(nx, ny, 12)) { n.i = (n.i + 1) % n.pts.length; continue; }
    n.x = nx; n.y = ny;
    if (Math.abs(dx) > Math.abs(dy)) n.face = dx > 0 ? 'right' : 'left';
    else n.face = dy > 0 ? 'down' : 'up';
    n.walkFr = (n.walkFr + dt * 7) % 4;
    n.bob = Math.abs(Math.sin(n.walkFr * Math.PI / 2)) * -1.4;
  }
}

/* ---------------- 구역·카메라 ---------------- */
function m8CamUpdate() {
  const P = M8.p, vw = 720;
  M8.cam.x = clamp(M8.px - vw * 0.5, 0, Math.max(0, P.w - vw));
}

/* ---------------- 그리기 ---------------- */
function m8Band() { return { top: 215, h: Math.max(320, CH - 215 - 286) }; }
/* 아트 맨 아래(물)의 평균 빛깔 — 아래 공간을 같은 물빛으로 잇는다 (항구당 1회 계산) */
function m8WaterColor(P, im) {
  if (P._wcol) return P._wcol;
  try {
    const c = document.createElement('canvas'); c.width = 64; c.height = 10;
    const g = c.getContext('2d');
    g.drawImage(im, 0, 761 - 12, P.w, 12, 0, 0, 64, 10);
    const d = g.getImageData(0, 0, 64, 10).data;
    let r = 0, gg = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
    P._wcol = 'rgb(' + Math.round(r / n) + ',' + Math.round(gg / n) + ',' + Math.round(b / n) + ')';
  } catch (e) { P._wcol = 'rgb(13,35,56)'; }
  return P._wcol;
}
function m8DrawArt(P, cam, im) {
  const band = m8Band();
  const TOP = band.top;
  M8.oy = TOP;
  if (!im || !im.complete || !im.naturalWidth) return;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  if (band.h >= 761) {
    ctx.drawImage(im, Math.round(-cam.x), TOP, P.w, 761);
    /* 남는 아래 공간은 물 — 아트 맨 아래 물결 띠를 늘려 깊은 물그늘로 마감 */
    const gap = band.h - 761;
    if (gap > 4) {
      /* 남는 아래 공간은 이 항구 아트의 물빛 그대로 — 아트 아래 100px 를 알파 페더링해
         경계선이 보이지 않게 잇고, 잔잔한 물결 반짝임만 얹는다 */
      let col = m8WaterColor(P, im);
      const y0 = TOP + 761;
      /* 잘못된 물색(예: '#0d2338' 이 그대로 남은 경우)이면 표준 심해색으로 대체 — addColorStop 파싱 에러 방지 */
      if (!/^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/.test(col)) col = 'rgb(13,35,56)';
      const rgb = col.replace('rgb(', '').replace(')', '').split(',').map(v => parseInt(v, 10));
      const rgba = a => 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a + ')';
      ctx.save();
      /* 1) 아트 아래쪽을 물빛으로 녹이기 (알파 0 → 1) */
      const fe = ctx.createLinearGradient(0, y0 - 100, 0, y0 + 2);
      fe.addColorStop(0, rgba(0));
      fe.addColorStop(.55, rgba(.55));
      fe.addColorStop(1, rgba(1));
      ctx.fillStyle = fe; ctx.fillRect(0, y0 - 100, CW, 102);
      /* 2) 아래 공간은 같은 물빛으로 채우고 아주 완만한 깊이 그늘만 */
      ctx.fillStyle = col; ctx.fillRect(0, y0, CW, gap + 2);
      const g = ctx.createLinearGradient(0, y0, 0, TOP + band.h);
      g.addColorStop(0, rgba(0));
      g.addColorStop(.5, 'rgba(0,0,0,.07)');
      g.addColorStop(1, 'rgba(0,0,0,.22)');
      ctx.fillStyle = g; ctx.fillRect(0, y0, CW, gap + 2);
      /* 3) 잔잔한 물결 반짝임 */
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) {
        const a = (Math.sin(M8.t * .85 + i * 1.9) + 1) / 2;
        ctx.globalAlpha = .045 + a * .05;
        ctx.fillStyle = '#dff0fb';
        const x = ((i * 187 + M8.t * 24) % (CW + 260)) - 130;
        ctx.fillRect(x, y0 + 22 + i * Math.max(16, gap / 10), 54 + a * 46, 1.8);
      }
      ctx.restore();
      ctx.restore();
    }
  } else {
    const cut = 761 - band.h;
    M8.oy = TOP - cut;
    ctx.drawImage(im, 0, cut, P.w, band.h, Math.round(-cam.x), TOP, P.w, band.h);
  }
  /* 아래 끝 70px 를 깊은 물그늘로 녹여 이어 붙인 바다와 이음새가 보이지 않게 */
  if (band.h > 780) {
    const fg = ctx.createLinearGradient(0, TOP + 761 - 70, 0, TOP + 761 + 6);
    fg.addColorStop(0, 'rgba(2,7,15,0)');
    fg.addColorStop(1, 'rgba(2,7,15,.55)');
    ctx.fillStyle = fg; ctx.fillRect(0, TOP + 761 - 70, CW, 76);
  }
  ctx.restore();
}
function m8Draw() {
  const P = M8.p, cam = M8.cam, im = IMG['bg.m8_' + P.id];
  ctx.fillStyle = '#0a1620'; ctx.fillRect(0, 0, CW, CH);
  m8DrawArt(P, cam, im);
  const TOP = M8.oy;
  const items = [];
  /* 걷는 NPC */
  for (const n of M8.walkers) {
    const sx = n.x - cam.x, sy = n.y + TOP;
    if (sx < -80 || sx > CW + 80) continue;
    items.push({ y: n.y, f: () => {
      heroContactShadow(sx, sy - 2, 15, 5, .34);
      drawCitizen({ wt: n.wt, face: n.face, walkFr: n.walkFr }, sx, sy, n.bob);
      if (M8.near && M8.near.type === 'npc' && M8.near.n === n) bubble(sx, sy - 96);
    } });
  }
  /* 문 표시 — 문 앞에 놓인 황동 문패 */
  for (const d of (P.doors || [])) {
    const sx = d.x - cam.x, sy = d.y + TOP;
    if (sx < -120 || sx > CW + 120) continue;
    items.push({ y: d.y + 2, f: () => m8DoorSign(d, sx, sy) });
  }
  /* 주인공 */
  {
    const sx = M8.px - cam.x, sy = M8.py + TOP;
    items.push({ y: M8.py, f: () => drawPlayer(sx, sy, M8.dir, M8.bob, M8.mv, M8.walkT) });
  }
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.f();
  m8Haze();
  m8ZoneStrip();
  m8BannerDraw();
  m8PortTitle();
}
/* 항구 공기 — 시간대 빛·수면 반사 (아트 위에 아주 옅게) */
function m8Haze() {
  const t = M8.t, ph = (typeof phaseNow === 'function') ? phaseNow() : 'day';
  const P = M8.p;
  const band = m8Band();
  const g = ctx.createLinearGradient(0, band.top, 0, band.top + band.h);
  if (ph === 'night') { g.addColorStop(0, 'rgba(10,20,50,.42)'); g.addColorStop(.6, 'rgba(6,12,34,.30)'); g.addColorStop(1, 'rgba(4,8,24,.18)'); }
  else if (ph === 'dusk') { g.addColorStop(0, 'rgba(90,40,20,.20)'); g.addColorStop(1, 'rgba(60,20,10,.10)'); }
  else { g.addColorStop(0, 'rgba(255,236,190,.05)'); g.addColorStop(1, 'rgba(20,40,70,.06)'); }
  ctx.fillStyle = g; ctx.fillRect(0, band.top, CW, band.h);
  /* 물결 반짝임 — 아트의 물가 아래쪽에만 */
  const wy = M8.oy + (P.wline || 600);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 10; i++) {
    const a = (Math.sin(t * .8 + i * 1.7) + 1) / 2;
    ctx.globalAlpha = .045 + a * .05;
    ctx.fillStyle = '#bfe6ff';
    const x = ((i * 173 + t * 22) % (CW + 200)) - 100;
    ctx.fillRect(x, wy + 30 + i * 12, 60 + a * 40, 2);
  }
  ctx.restore();
}
function m8DoorSign(d, sx, sy) {
  sx = sx; sy = sy;
  const nm = d.kind === 'trade' ? T('교역소', 'Trade house') : T('여관', 'Inn');
  const near = M8.near && M8.near.type === 'door' && M8.near.d === d;
  ctx.save();
  /* 문 앞 바닥 빛 */
  const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, 62);
  g.addColorStop(0, near ? 'rgba(255,216,140,.34)' : 'rgba(255,206,120,.16)');
  g.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(sx, sy - 4, 62, 24, 0, 0, TAU); ctx.fill();
  /* 황동 문패 */
  const w = Math.max(76, m8TextW(nm, 15, 700) + 26), h = 26;
  const by = sy - 34 - (near ? 4 : 0);
  /* 오른쪽 구역 버튼(Z1~Z3 띠) 뒤로 문패가 숨지 않게 — 그 폭만큼 오른쪽 한계를 당긴다 */
  const stripW = (M8.p && (M8.p.zones || []).length > 1) ? 96 : 10;
  sx = clamp(sx, w / 2 + 8, CW - stripW - w / 2);
  ctx.fillStyle = 'rgba(0,0,0,.42)';
  ctx.beginPath(); ctx.roundRect(sx - w / 2 + 2, by + 3, w, h, 6); ctx.fill();
  const gg = ctx.createLinearGradient(0, by, 0, by + h);
  gg.addColorStop(0, near ? '#8a6a2e' : '#6b5228'); gg.addColorStop(1, '#2a2013');
  ctx.fillStyle = gg; ctx.beginPath(); ctx.roundRect(sx - w / 2, by, w, h, 6); ctx.fill();
  ctx.strokeStyle = near ? '#ffe08a' : 'rgba(201,168,106,.85)'; ctx.lineWidth = near ? 2.4 : 1.6; ctx.stroke();
  textC(nm, sx, by + h / 2 + 1, 15, near ? '#fff0c8' : '#e8cf9a', 'center', 700);
  /* 문 아이콘 */
  ctx.fillStyle = near ? '#ffe08a' : '#d8bd80';
  ctx.fillRect(sx - 3, by - 9, 6, 6);
  ctx.restore();
}
function m8PortTitle() {
  const P = M8.p;
  const z = m8ZoneOf(M8.px) || P.zones[0];
  ctx.save();
  const w = 300, h = 74, x = 26, y = 232;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(12,20,34,.90)'); g.addColorStop(1, 'rgba(6,10,18,.80)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(201,168,106,.85)'; ctx.lineWidth = 2; ctx.stroke();
  textC(T(P.ko, P.en), x + 16, y + 26, 26, '#ffe6ab', 'left', 800);
  textC(T(P.sub, P.subEn), x + 16, y + 52, 15, '#b9a97f', 'left', 500);
  textC(T(z.ko, z.en), x + w - 14, y + 26, 15, '#ffd980', 'right', 700);
  ctx.restore();
}
function m8ZoneStrip() {
  const P = M8.p, list = P.zones || [];
  if (list.length < 2) return;
  /* 2026-12-23 — Z1~Z3 개발 코드 대신 실제 구역명(2줄까지) */
  const x = CW - 94, y0 = 208, w = 78, h = 66, gap = 10;
  M8.zbtn = [];
  const cur = m8ZoneOf(M8.px);
  for (let i = 0; i < list.length; i++) {
    const z = list[i], y = y0 + i * (h + gap), on = cur && z.id === cur.id;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.45)';
    ctx.beginPath(); ctx.roundRect(x + 3, y + 4, w, h, 8); ctx.fill();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, on ? '#6d5228' : '#4a3a22');
    g.addColorStop(.5, on ? '#3e2c14' : '#2a2013');
    g.addColorStop(1, '#150f07');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
    ctx.strokeStyle = on ? '#ffe08a' : 'rgba(201,168,106,.85)'; ctx.lineWidth = on ? 3 : 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,238,196,.75)';
    for (const [bx, by] of [[x + 7, y + 7], [x + w - 7, y + 7], [x + 7, y + h - 7], [x + w - 7, y + h - 7]]) {
      ctx.beginPath(); ctx.arc(bx, by, 2.2, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = on ? 'rgba(244,230,198,.96)' : 'rgba(228,210,172,.90)';
    ctx.beginPath(); ctx.roundRect(x + 7, y + h / 2 - 16, w - 14, 32, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(120,92,48,.7)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
    zoneStripLabel(z, x + w / 2, y + h / 2, w - 14, on);
    M8.zbtn.push({ x: x, y: y, w: w, h: h, z: z });
  }
}
function m8BannerDraw() {
  const b = M8.banner; if (!b) return;
  const a = b.t < .3 ? b.t / .3 : (b.t > 2.1 ? Math.max(0, (2.6 - b.t) / .5) : 1);
  ctx.save(); ctx.globalAlpha = a;
  const txt = T(b.z.ko, b.z.en), w = m8TextW(txt, 26, 800) + 60;
  const x = (CW - w) / 2, y = 262;
  ctx.fillStyle = 'rgba(8,12,20,.78)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 52, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(201,168,106,.9)'; ctx.lineWidth = 2; ctx.stroke();
  textC(txt, CW / 2, y + 26, 26, '#ffe6ab', 'center', 800);
  ctx.restore();
}

/* ---------------- 입력·틱 ---------------- */
function m8ZoneButtonAt(x, y) {
  for (const b of (M8.zbtn || [])) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  return null;
}
function m8JumpZone(z) {
  const P = M8.p;
  /* 구역 안의 보행 지점으로 이동 */
  const w = P.walk[0];
  let tx = z.x, ty = null;
  for (const q of P.walk) {
    if (tx >= q[0] && tx <= q[0] + q[2]) { ty = q[1] + q[3] * 0.65; break; }
  }
  if (ty == null) { tx = w[0] + w[2] * .5; ty = w[1] + w[3] * .65; }
  M8.px = clamp(tx, w[0] + 24, P.w - 24); M8.py = ty;
  if (z.id !== M8.zone) { M8.zone = z.id; M8.banner = { z: z, t: 0 }; }
  m8CamUpdate();
  if (typeof toast === 'function') toast(T(z.ko, z.en), 1400);
}
function m8Tick(dt) {
  const P = M8.p; if (!P) return;
  M8.t += dt;
  advanceTime(dt * 1.6);
  /* 1.1.29 Phase1.5 (#2 잔여) — 탭 보행 경로 추종. 방향 입력이 들어오면 즉시 수동 조작으로 전환 */
  const _manual = (IN.right - IN.left) || (IN.down - IN.up);
  if (M8.path && _manual) { M8.path = null; M8._pdir = null; M8._pdl = 0; }
  if (M8.path && M8.path.length) {
    const wp = M8.path[0];
    const vx = wp[0] - M8.px, vy = wp[1] - M8.py, dl = Math.hypot(vx, vy);
    if (dl < 8) {
      M8.path.shift(); M8._pdir = null; M8._pdl = 0;
      if (!M8.path.length) { M8.path = null; M8._pdir = null; M8._pdl = 0; }
    } else { M8._pdir = [vx / dl, vy / dl]; M8._pdl = dl; }
  }
  const _auto = !!(M8._pdir && !_manual);
  let dx = (IN.right - IN.left), dy = (IN.down - IN.up);
  if (_auto) { dx = M8._pdir[0]; dy = M8._pdir[1]; }
  else if (dx && dy) { dx *= .7071; dy *= .7071; }
  const sp = 232;
  const px0 = M8.px, py0 = M8.py;
  const _dt = (_auto && M8._pdl != null) ? Math.min(dt, M8._pdl / Math.max(1, sp)) : dt;
  const nx = M8.px + dx * sp * _dt, ny = M8.py + dy * sp * _dt;
  if (_auto) {
    if (m8CanWalk(nx, M8.py, 16)) M8.px = nx;
    if (m8CanWalk(M8.px, ny, 16)) M8.py = ny;
  } else {
    if (m8WalkP(nx, M8.py)) M8.px = nx;
    if (m8WalkP(M8.px, ny)) M8.py = ny;
  }
  /* 자동 이동이 제자리에서 막히면 0.9초 뒤 멈추고 안내 */
  if (M8.path) {
    if (Math.abs(M8.px - (M8._pstallX || 0)) + Math.abs(M8.py - (M8._pstallY || 0)) > 4) {
      M8._pstallX = M8.px; M8._pstallY = M8.py; M8._pstallT = 0;
    } else {
      M8._pstallT = (M8._pstallT || 0) + dt;
      if (M8._pstallT > 0.9) {
        M8.path = null; M8._pdir = null; M8._pdl = 0; M8._pstallT = 0;
        toast(T('길이 막혀 자동 이동을 멈췄습니다 — 방향 버튼으로 직접 걸어가세요', 'The way is blocked — walk the rest with the D-pad.'), 2200);
      }
    }
  }
  M8.mv = false;
  if (Math.abs(M8.px - px0) + Math.abs(M8.py - py0) > .2 && (dx || dy)) {
    M8.walkT += dt * 9;
    M8.bob = Math.abs(Math.sin(M8.walkT)) * -1.6;
    if (Math.abs(dx) > Math.abs(dy)) M8.dir = dx > 0 ? 'right' : 'left';
    else M8.dir = dy > 0 ? 'down' : 'up';
    M8.mv = true;
    if (typeof stepSfx === 'function') stepSfx();
  } else { M8.bob *= .9; M8.walkT = 0; }
  m8TickWalkers(dt);
  m8CamUpdate();
  const z = m8ZoneOf(M8.px);
  if (z && M8.zone !== z.id) { M8.zone = z.id; M8.banner = { z: z, t: 0 }; }
  if (M8.banner) { M8.banner.t += dt; if (M8.banner.t > 2.6) M8.banner = null; }
  /* 근접 — 문 → NPC → 명소 (1.1.29 #5 반경 확대) */
  let best = null, bd = 118;
  for (const d of (P.doors || [])) {
    /* 문 정면 바로 앞(좁은 가로 폭 + 짧은 거리)에서만 인식 */
    const relP = M8.py - d.y;
    if (Math.abs(M8.px - d.x) > 58 || relP < 0 || relP > 86) continue;
    const dd = Math.hypot(M8.px - d.x, M8.py - (d.y + 30));
    if (dd < bd) { bd = dd; best = { type: 'door', d: d }; }
  }
  const doorLock = best && best.type === 'door' && bd < 84;
  if (!doorLock) for (const n of M8.walkers) {
    const dd = Math.hypot(M8.px - n.x, M8.py - n.y);
    if (dd < bd) { bd = dd; best = { type: 'npc', n: n }; }
  }
  for (const s of (P.spots || [])) {
    const dd = Math.hypot(M8.px - s.x, M8.py - s.y);
    if (dd < 106 && dd < bd) { bd = dd; best = { type: 'spot', s: s }; }
  }
  M8.near = best;
  /* 문 정면 앞에서 ▲ → 바로 입장 (2026-12-18 통일) */
  if (best && best.type === 'door') {
    if (!IN.up) M8._upGhost = false;
    else if (!M8._upGhost) { M8._upGhost = true; try { m8EnterDoor(best.d); } catch (e) { } return; }
  } else { M8._upGhost = !!IN.up; }
  const lbl = best ? (best.type === 'door' ? T('입장', 'Enter') : (best.type === 'spot' ? T('살펴보기', 'Look') : T('대화하기', 'Talk'))) : '대화하기';
  if (M8._lbl !== lbl) { M8._lbl = lbl; setActLabel('act', lbl); }
  setActDisabled('act', !best);
}
/* =========================================================================
   1.1.29 Phase1.5 (#2 잔여) — 구 항구 화면(m8port) 탭 보행
   길(보행 사각형)을 탭하면 12px 격자 BFS 경로를 따라 걸어간다.
   ========================================================================= */
function m8pLineFree(a, b) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12));
  for (let i = 1; i <= n; i++) {
    const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n;
    if (!m8CanWalk(x, y, 16)) return false;
  }
  return true;
}
function m8pPathRaw(x0, y0, G, nx, ny, free, st, gl, target) {
  const idx = (i, j) => j * nx + i;
  const seen = new Uint8Array(nx * ny), prev = new Int32Array(nx * ny).fill(-1);
  const q = [idx(st[0], st[1])]; seen[q[0]] = 1;
  const gi = idx(gl[0], gl[1]);
  let found = false;
  for (let qi = 0; qi < q.length && qi < 60000; qi++) {
    const cur = q[qi];
    if (cur === gi) { found = true; break; }
    const ci = cur % nx, cj = (cur - ci) / nx;
    for (const d2 of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = ci + d2[0], nj = cj + d2[1];
      if (!free(ni, nj)) continue;
      const k = idx(ni, nj);
      if (seen[k]) continue;
      seen[k] = 1; prev[k] = cur; q.push(k);
    }
  }
  if (!found) return null;
  const pts = [];
  for (let k = gi; k !== -1; k = prev[k]) {
    const i = k % nx, j = (k - i) / nx;
    pts.push([x0 + i * G, y0 + j * G]);
    if (k === idx(st[0], st[1])) break;
  }
  pts.reverse();
  const out = [];
  let i = 0;
  while (i < pts.length) {
    out.push(pts[i]);
    if (i >= pts.length - 1) break;
    let j = Math.min(pts.length - 1, i + 8);
    for (; j > i + 1; j--) if (m8pLineFree(pts[i], pts[j])) break;
    i = j;
  }
  out.push(target);
  return out;
}
function m8pPathFind(tx, ty) {
  const P = M8.p; if (!P) return null;
  const G = 12, x0 = 6, y0 = 40, x1 = P.w - 6, y1 = 700;
  const nx = Math.ceil((x1 - x0) / G) + 1, ny = Math.ceil((y1 - y0) / G) + 1;
  const free = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && m8CanWalk(x0 + i * G, y0 + j * G, 16);
  const sI = Math.round((M8.px - x0) / G), sJ = Math.round((M8.py - y0) / G);
  const gI = Math.round((tx - x0) / G), gJ = Math.round((ty - y0) / G);
  if (!free(sI, sJ) || !free(gI, gJ)) {
    let best = null, bd = 1e9;
    for (let dj = -4; dj <= 4; dj++) for (let di = -4; di <= 4; di++) {
      const i = gI + di, j = gJ + dj;
      if (!free(i, j)) continue;
      const dd = di * di + dj * dj;
      if (dd < bd) { bd = dd; best = [i, j]; }
    }
    if (!best) return null;
    return m8pPathRaw(x0, y0, G, nx, ny, free, [sI, sJ], best, [x0 + best[0] * G, y0 + best[1] * G]);
  }
  return m8pPathRaw(x0, y0, G, nx, ny, free, [sI, sJ], [gI, gJ], [tx, ty]);
}
function m8pGoTo(tx, ty) {
  const path = m8pPathFind(tx, ty);
  if (!path || !path.length) return false;
  M8.path = path; M8._pdir = null; M8._pdl = 0;
  M8._pstallT = 0; M8._pstallX = M8.px; M8._pstallY = M8.py;
  return true;
}
function m8pTapWalk(lx, ly) {
  if (S.mode !== 'm8port' || !M8.p) return false;
  try { if (document.querySelector('.modal:not(.hidden)') || document.querySelector('#dlg:not(.hidden)')) return false; } catch (e) { }
  const band = m8Band();
  if (ly < band.top || ly > band.top + band.h) return false;
  if (m8ZoneButtonAt(lx, ly)) return false;
  const wx = M8.cam.x + lx, wy = ly - M8.oy;
  let t = null;
  if (m8CanWalk(wx, wy, 16)) t = [wx, wy];
  else {
    let bd = 1e9;
    for (let r = 6; r <= 40; r += 4) {
      for (let a = 0; a < 16; a++) {
        const th = a * Math.PI / 8, x = wx + Math.cos(th) * r, y = wy + Math.sin(th) * r;
        if (!m8CanWalk(x, y, 16)) continue;
        const dd = Math.hypot(x - wx, y - wy);
        if (dd < bd) { bd = dd; t = [x, y]; }
      }
      if (t) break;
    }
  }
  if (!t) return false;
  return m8pGoTo(t[0], t[1]);
}
function m8Interact() {
  const n = M8.near;
  if (!n) { toast(T('가까이 다가가세요', 'Move closer')); return; }
  if (n.type === 'door') return m8EnterDoor(n.d);
  if (n.type === 'npc') {
    const q = n.n;
    M8.talk = M8.talk || {};
    const key = M8.id + '|' + (q.ko || '');
    const i = (M8.talk[key] || 0) % M8_LINES.length;
    M8.talk[key] = i + 1;
    say(T(q.ko, q.en), T(M8_LINES[i][0], M8_LINES[i][1] || M8_LINES[i][0]), [{ label: T('닫기', 'Close'), fn: closeDialog }],
      T('부두 사람', 'Quay folk'));
    return;
  }
  if (n.type === 'spot') {
    const s = n.s;
    M8.talk = M8.talk || {};
    const key = M8.id + '|spot|' + s.ko;
    const i = (M8.talk[key] || 0) % s.lines.length;
    M8.talk[key] = i + 1;
    say(T(s.ko, s.en), T(s.lines[i], (s.linesEn && s.linesEn[i]) || s.lines[i]), [{ label: T('닫기', 'Close'), fn: closeDialog }],
      T('명소', 'Landmark'));
    return;
  }
}
function m8EnterDoor(d) {
  const set = M8_ROOMSET[M8.p.region] || M8_ROOMSET.west_eu;
  const src = d.kind === 'trade' ? set.trade : (d.kind === 'ship' ? 'shipyard' : set.inn);
  const key = 'm8r_' + M8.id + '_' + d.kind;
  m8MakeRoom(key, src, d.kind);
  M8.lastDoor = d;
  try { if (typeof toastClear === 'function') toastClear(); } catch (e) { }
  try {
    const R = (typeof ROOMS !== 'undefined') ? ROOMS[key] : null;
    if (R && R.bg && typeof window.__whenVoyageReady === 'function') { window.__whenVoyageReady([R.bg], () => { fadeTo(() => SCENES[key].enter()); }); return; }
  } catch (e) { }
  fadeTo(() => SCENES[key].enter());
}
/* 실내 키 생성 — 권역 공용 세트의 배경·좌표를 그대로 쓰고 이름·출구만 항구에 맞춘다 */
function m8MakeRoom(key, srcKey, kind) {
  if (ROOMS[key]) return ROOMS[key];
  const src = ROOMS[srcKey];
  if (!src) return null;
  const P = M8.p, nm = M8_ROOMNAME[kind];
  const R = JSON.parse(JSON.stringify({
    bg: src.bg, bgRect: src.bgRect, map: src.map, walk: src.walk, solid: src.solid,
    door: src.door, spawn: src.spawn, npcs: src.npcs, talks: src.talks, flick: src.flick, kind: kind,
    talkR: src.talkR || 230, keeper: src.keeper || null
  }));
  R.name = T(P.ko, P.en) + ' · ' + T(nm.ko, nm.en);
  R.npcs = (R.npcs || []).map(n => ({ spr: n.spr, x: n.x, y: n.y, z: n.z, bob: n.bob }));
  R.talks = (R.talks || []).map(t => ({ id: t.id, at: t.at, head: t.head, label: T(nm.label_ko, nm.label_en) }));
  /* 2026-12-18 — 권역별 실내(m8rr_*)는 talks 가 비어 있어 안내인 nearTalk 가 영영 null 이었다(안내인에게 대화 불가).
     안내인(NPC) 바로 앞을 대화 지점으로 채운다 — 교역소 상점 시트 · 여관 숙박 시트가 열린다. */
  if (!R.talks.length && (R.npcs || []).length) {
    const n0 = R.npcs[0];
    R.talks = [{ id: 'main', at: [n0.x, n0.y + 36], head: [n0.x, n0.y - 78], label: T(nm.label_ko, nm.label_en) }];
  }
  R.talkR = src.talkR || 230;
  /* 2026-12-18 — 건물·권역·도시별 안내인 이름·역할·대사. {city} 는 현재 도시명으로 치환 */
  if (R.keeper) {
    const ck = (typeof M8 !== 'undefined' && M8 && M8.p) ? M8.p : { ko: '', en: '' };
    const cen = ck.en ? (ck.en.charAt(0) + ck.en.slice(1).toLowerCase()) : '';
    const sub = (s, c) => String(s == null ? '' : s).replace(/\{city\}/g, c || '');
    const kp = R.keeper;
    R.keeper = {
      ko: (ck.ko ? ck.ko + ' ' : '') + sub(kp.ko, ck.ko),
      en: sub(kp.en, cen) + (cen ? ' of ' + cen : ''),
      role: (ck.ko ? ck.ko + ' ' : '') + sub(kp.role, ck.ko),
      roleEn: (cen ? cen + ' ' : '') + sub(kp.roleEn, cen),
      lines: (kp.lines || []).map(l => [sub(l[0], ck.ko), sub(l[1], cen)])
    };
  }
  /* 1.1.29 (#46) — 초상·스프라이트·이름을 한 데이터로: 카파 「성벽 여관」 주인은 스토리 6-6 의 케말과 같은 인물(초상 yusuf_kaffa) */
  try {
    const _cid = (typeof M8 !== 'undefined' && M8 && M8.id) ? M8.id : '';
    if (_cid === 'kaffa' && kind === 'inn') {
      if (R.npcs && R.npcs[0]) R.npcs[0].spr = 'c.innkeeper';
      R.keeper = { ko: '케말', en: 'Kemal', role: '성벽 여관 주인', roleEn: 'Wall Inn keeper',
        lines: [['성벽 여관에 온 걸 환영하네. 카파의 밤은 성벽이 지켜 주지.', 'Welcome to the Wall Inn. The wall keeps Kaffa’s night.'],
                ['밀수 부두 이야기는 조용히 해 두게. 벽에도 귀가 있으니까.', 'Keep talk of the smuggling quay quiet. Even the walls have ears.']] };
    }
  } catch (e) { }
  R.exit = () => m8BackToPort();
  ROOMS[key] = R;
  ROOMST[key] = { x: R.spawn[0], y: R.spawn[1], dir: 'up', ph: 0, mv: false, near: false, nearTalk: null };
  SCENES[key] = {
    enter() {
      S.mode = key;
      roomEnter(key);
      /* 1.1.29 (#57) — 자유 항해·메인 항구 12곳의 여관(주점)에만 고유 접객원이 선다 */
      try { if (typeof hostessRoomEnsure === 'function') hostessRoomEnsure(key, kind); } catch (e) { }
      uiMode('tavern');
      $('#hud').classList.remove('slim');
      $('#autobanner').classList.remove('show');
      closeDialog();
      setActs([
        { id: 'act', kind: 'act', label: T(nm.label_ko, nm.label_en), svg: SVG_TALK, fn: () => m8RoomTalk(key, kind) },
        { id: 'map', kind: 'chip', label: '지도', icon: 'chart', fn: () => openM8Map() },
        { id: 'menu', kind: 'chip', label: '메뉴', icon: 'chest', fn: openMenu },
        /* 2026-12-22 — 문까지 걸어가지 않아도 되는 나가기 버튼 */
        { id: 'out', kind: 'chip', label: T('나가기', 'Leave'), icon: 'chest', brass: true, fn: () => { if (typeof indoorExitNow === 'function') indoorExitNow(); else try { R.exit(); } catch (e) { } } }
      ]);
      if (!S.flags['m8r_' + key]) {
        S.flags['m8r_' + key] = 1;
        const _hh = (typeof hostessOn === 'function' && hostessOn() && ROOMS[key] && ROOMS[key].hostess) ? T('안내인·접객원에게 다가가 대화하기', 'walk up to the keeper or the hostess') : T('안내인에게 다가가 대화하기', 'walk up to the keeper');
        toastRoomHint(T(R.name + ' — ' + _hh, R.name + ' — ' + _hh), 2200);
      }
      /* 1.1.29 (#31) — 목표 NPC 의 방에 들어서면 자동으로 대화를 시작한다 */
      if (window.__m8rGoalAuto === key) {
        window.__m8rGoalAuto = 0;
        setTimeout(() => { try { if (S.mode === key && typeof m8RoomAutoStart === 'function') m8RoomAutoStart(key, kind); } catch (e) { } }, 820);
      }
    },
    tick(dt) { roomTick(key, dt); },
    draw() { roomDraw(key, performance.now() / 1000); }
  };
  return R;
}
/* 1.1.29 (#31) — 목표 NPC 방에 들어서면 입장과 함께 자동으로 대화(상대 시트)를 연다 */
function m8RoomAutoStart(key, kind) {
  if (S.mode !== key) return;
  const cid = (typeof M8 !== 'undefined' && M8 && M8.id) ? M8.id : ((typeof M8C !== 'undefined' && M8C && M8C.id) ? M8C.id : '');
  if (kind === 'trade') { try { openTradeSheet(cid, 'buy'); return; } catch (e) { } }
  if (kind === 'ship' || kind === 'shipyard') { if (typeof m8ShipyardSheet === 'function') { m8ShipyardSheet(); return; } }
  if (kind === 'guild') { if (typeof m6GuildOpen === 'function') { m6GuildOpen('crew'); return; } }
  if (kind === 'temple') { if (typeof templeAltar === 'function') { templeAltar(); return; } }
  if (kind === 'inn') { if (typeof m8RestSheet === 'function') { m8RestSheet(); return; } }
  try { m8RoomTalk(key, kind); } catch (e) { }
}
function m8RoomTalk(key, kind) {
  const st = ROOMST[key];
  if (!st.nearTalk) { toast(T('안내인에게 가까이 가세요', 'Walk closer to the keeper')); return; }
  if (kind === 'trade') { openTradeSheet(M8.id, 'buy'); return; }
  /* 2026-12-24(5차) — 런던 밖 항구·도시의 조선소: 예전에는 안내인 대화가 여관 숙박 시트(m8RestSheet)를 열어
     '조선소에서 정비' 대금(24 G)을 내도 선체가 그대로였다. 이제 조선소 시트(수리·개조·외형·예비 목재)를 연다. */
  if (kind === 'ship' || kind === 'shipyard') { m8ShipyardSheet(); return; }
  m8RestSheet();
}
function m8ShipyardSheet() {
  const P = (typeof M8 !== 'undefined' && M8 && M8.p) ? M8.p : { ko: (typeof M8C !== 'undefined' && M8C && M8C.d) ? M8C.d.ko : '', en: '' };
  const cost = (typeof m6RepairCost === 'function') ? m6RepairCost(300) : 300;
  const hp = Math.round(S.hull / S.hullMax * 100);
  const needRepair = S.hull < S.hullMax - 0.5 || (S.sailHp || 0) < (S.sailMax || 200) - 0.5;
  const status = (typeof shipStatusHTML === 'function') ? shipStatusHTML() : '';
  const h = status + '<div class="sep"></div>' +
    '<p>' + T('선체와 돛을 <b class="gold">완전히</b> 수리합니다. 비용 <b class="gold">' + num(cost) + ' G</b> · 소요 4시간',
      'Restores hull and sails <b class="gold">completely</b>. Cost <b class="gold">' + num(cost) + ' G</b> · 4 hours') + '</p>' +
    (needRepair ? '' : '<p style="font-size:calc(var(--u)*16);color:#8ee39a">' + T('선체와 돛이 이미 온전합니다', 'Hull and sails are already sound') + '</p>');
  /* 2026-12-25(10차) — 「Shipyard shipyard」 중복 제거: 영문 항구명이 없으면 그냥 Shipyard */
  openSheet(T(((P && P.ko) || '') + ' 조선소', (P && P.en) ? (P.en + ' shipyard') : 'Shipyard'),
    h,
    [
      [(needRepair ? T('수리하기 (' + num(cost) + ' G)', 'Repair (' + num(cost) + ' G)') : T('이미 완전합니다', 'Already sound')), () => {
        const full = S.hull >= S.hullMax && (S.sailHp || 0) >= (S.sailMax || 200);
        if (full) { toast(T('선체가 이미 온전합니다', 'The hull is already sound')); return; }
        if (S.gold < cost) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
        S.gold -= cost; S.hull = S.hullMax; S.sailHp = S.sailMax || 200;
        advanceTime(240); syncHUD();
        toast(T('선체와 돛을 완전히 수리했습니다 — 선체 ' + Math.round(S.hull) + '/' + S.hullMax + ' (' + Math.round(S.hull / S.hullMax * 100) + '%)',
          'Hull and sails fully repaired — hull ' + Math.round(S.hull) + '/' + S.hullMax + ' (' + Math.round(S.hull / S.hullMax * 100) + '%)'), 2400);
        m8ShipyardSheet();
      }, 'primary'],
      [T('예비 목재 보충 (150 G)', 'Restock spare timber (150 G)'), () => {
        const max = S.planksMax || 5;
        if ((S.planks || 0) >= max) { toast(T('예비 목재가 이미 가득합니다', 'Spare timber is already full')); return; }
        if (S.gold < 150) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
        S.gold -= 150; S.planks = max; syncHUD(); toast(T('예비 목재 ' + max + '개를 실었습니다', 'Loaded ' + max + ' spare planks'), 1800); m8ShipyardSheet();
      }, 'ghost'],
      [T('선박 개조', 'Ship refit'), () => { closeSheet(); if (typeof openShipyardMod === 'function') openShipyardMod('mod'); }, 'ghost'],
      [T('외형 커스텀', 'Exterior look'), () => { closeSheet(); if (typeof openShipyardMod === 'function') openShipyardMod('look'); }, 'ghost'],
      [T('나간다', 'Leave'), closeSheet, 'ghost']
    ]);
  try { window.__reopenSheet = m8ShipyardSheet; } catch (e) { }   /* 2026-12-24(7차) — 언어 전환 시 새 언어로 다시 열기 */
}
function m8RestSheet() {
  const P = M8.p;
  /* 1.1.29 (#57) — 그 항구 접객원이 단골(2단계)이면 숙박비 25% 할인 */
  const cost = (typeof hostessRestCost === 'function') ? hostessRestCost(24) : 24;
  let h = innNightNoteHTML() + '<div class="trnote">' + T('여관에서 하룻밤 묵으면 항해 식량·물이 채워지고 선원이 쉽니다. 다음 날 아침 07:00 에 깨어납니다. (숙박 ' + cost + ' G)',
    'A night at the inn refills stores and water, and the crew rests. You wake at 07:00 next morning. (' + cost + ' G)') + '</div>';
  h += '<div class="trcard"><div class="trkv"><span>' + T('식량', 'Food') + '</span><b>' + ((typeof storeNum === 'function') ? storeNum(S.food) : Math.round(S.food || 0)) + ' / ' + Math.round(foodMax()) + ' · ' + daysTxt(foodDays()) + '</b></div>' +
    '<div class="trkv"><span>' + T('물', 'Water') + '</span><b>' + ((typeof storeNum === 'function') ? storeNum(S.water) : Math.round(S.water || 0)) + ' / ' + Math.round(waterMax()) + ' · ' + daysTxt(waterDays()) + '</b></div>' +
    '<div class="trkv"><span>' + T('금화', 'Gold') + '</span><b>' + num(S.gold) + ' G</b></div></div>';
  const supBtn = [T('🍗 1탭 가득 보급 (' + supplyFillCost() + ' G)', '🍗 One-tap resupply (' + supplyFillCost() + ' G)'), () => { if (supplyFillAll()) { closeSheet(); } }, 'ghost'];
  const sleepBtn = [innSleepBtnLabel(cost), () => {
      if (S.gold < cost) { toast(T('금화가 모자랍니다', 'Not enough gold')); return; }
      S.gold -= cost; syncHUD(); closeSheet();
      if (typeof cutInnRest === 'function') {
        cutInnRest({ apply: () => {
            if (typeof cutInnSleepApply === 'function') cutInnSleepApply();
            else { S.food = foodMax(); S.water = waterMax(); if (typeof m5CrewRestore === 'function') m5CrewRestore(); syncHUD(); }
          },
          onDone: () => { toast(T('푹 쉬었습니다 — 식량과 물이 가득 찼습니다', 'Rested — stores and water are full'), 2200); } });
      } else {
        S.food = (typeof foodMax === 'function' ? foodMax() : 100);
        S.water = (typeof waterMax === 'function' ? waterMax() : 100);
        if (typeof m5CrewRestore === 'function') m5CrewRestore();
        syncHUD();
        toast(T('푹 쉬었습니다 — 식량과 물이 가득 찼습니다', 'Rested — stores and water are full'), 2200);
      }
    }, isNightNow() ? 'primary' : 'ghost'];
  const prayBtn = [T('🙏 기도하기', '🙏 Pray'), () => { closeSheet(); if (typeof cutInnPray === 'function') cutInnPray(S.mode); }, 'ghost'];
  const leaveBtn = [T('나간다', 'Leave'), closeSheet, 'ghost'];
  /* 2026-12-23 — 밤에는 「🌅 아침까지 자기」를 맨 앞 강조 버튼으로 */
  openSheet(T(P.ko + ' · ' + T('여관', 'Inn'), P.en + ' · Inn'), h,
    isNightNow() ? [sleepBtn, supBtn, prayBtn, leaveBtn] : [supBtn, sleepBtn, prayBtn, leaveBtn]);
}
function m8BackToPort() {
  const d = M8.lastDoor;
  if (!d) { SCENES.m8port.enter({ port: M8.id }); return; }
  SCENES.m8port.enter({ port: M8.id, at: [d.x, d.y + 46] });
}

/* ---------------- 1:1 항구 지도 ---------------- */
function openM8Map() {
  if (typeof openSheet !== 'function') return;
  const P = M8.p;
  /* 2026-12-22 — 실내에서 지도를 열면 안내 + 「나가기」 버튼 */
  const indoor = (typeof isIndoorMode === 'function') && isIndoorMode();
  const btns = [[T('닫기', 'Close'), closeSheet, 'ghost']];
  if (indoor) btns.unshift([T('🚪 나가기', '🚪 Leave'), () => { closeSheet(); if (typeof indoorExitNow === 'function') indoorExitNow(); }, 'primary']);
  /* 2026-12-23 — 퀘스트 목표 건물(여관·교역소)을 지도 핀과 목록에 표시 */
  const _qk = (typeof m9QuestRoomKinds === 'function') ? m9QuestRoomKinds(M8.id) : null;
  const _goalDoor = (_qk === 'trade' || _qk === 'inn') ? ((P.doors || []).find(dd => dd.kind === _qk) || null) : null;
  /* 1.1.29 (#15) — 목표가 다른 도시에 있으면 «먼저 출항해 그 도시로 가라»를 보여 준다 */
  let _qOther = '';
  try {
    const _qt = (typeof m9QuestTarget === 'function') ? m9QuestTarget() : null;
    if (_qt && !_goalDoor && _qt.city && _qt.city !== M8.id) {
      const _cp = (SEA.ports || []).find(x => x.id === _qt.city);
      const _cn = _cp ? T(_cp.name, _cp.en || _cp.name) : _qt.city;
      const _jj = (typeof roJosa === 'function') ? roJosa(_cn) : '로';
      const _bn = (typeof m8cGoalKindName === 'function') ? m8cGoalKindName(_qt.roomKind || 'city') : { ko: '', en: '' };
      _qOther = _qt.kind === 'city'? T('🎯 목표는 ' + _cn + ' — 먼저 출항해 ' + _cn + _jj + ' 가라. ', '🎯 Goal: ' + _cn + ' — set sail for ' + _cn + ' first. ')
        : T('🎯 목표는 ' + _cn + '의 ' + _bn.ko + ' — 먼저 출항해 ' + _cn + _jj + ' 가라. ', '🎯 Goal: the ' + _bn.en + ' in ' + _cn + ' — set sail for ' + _cn + ' first. ');
    }
  } catch (e) { }
  let _dlist = '<div id="m8mapdoors" style="display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*5);margin-top:calc(var(--u)*6)">';
  (P.doors || []).forEach((dd, i) => {
    const g = (dd === _goalDoor);
    const nm = dd.kind === 'trade' ? T('교역소', 'Trade house') : T('여관', 'Inn');
    _dlist += '<button type="button" data-m8pdoor="' + i + '" style="padding:calc(var(--u)*6) calc(var(--u)*8);border-radius:calc(var(--u)*7);border:calc(var(--u)*1.4) solid ' + (g ? '#ffe08a' : 'rgba(201,163,83,.55)') + ';background:' + (g ? 'rgba(90,61,20,.9)' : 'rgba(20,18,12,.6)') + ';color:#ffe8b6;font-family:Hahmlet,serif;font-weight:700;font-size:calc(var(--u)*17);cursor:pointer">' + (g ? '🎯 ' : '') + nm + '</button>';
  });
  _dlist += '</div>';
  openSheet(T('지도 · ' + P.ko, 'Chart · ' + P.en),
    '<canvas id="m8mapcv" width="620" height="' + Math.round(620 * 761 / P.w + 150) + '" style="width:100%;height:auto;display:block"></canvas>' +
    (indoor ? '<div class="indoor-note">🏠 ' + T('실내에서는 지도로 이동할 수 없습니다 — 「나가기」로 나간 뒤 걸어가세요.', 'Indoors, the map cannot walk you there — tap “Leave”, then walk with the D-pad.') + '</div>' : '') +
    _dlist +
    '<div id="m8mapInfo" style="margin-top:calc(var(--u)*8);font-size:calc(var(--u)*19);color:#a99a76;line-height:1.45;min-height:calc(var(--u)*46)">' +
    (indoor ? T('지금 실내입니다. 지도는 참고용이며, 밖으로 나가면 걸어 다닐 수 있습니다.', 'You are indoors. This chart is for reference only; go outside to walk.') :
      (_goalDoor ? T('🎯 목표: ' + (_goalDoor.kind === 'trade' ? '교역소' : '여관'), '🎯 Goal: ' + (_goalDoor.kind === 'trade' ? 'Trade house' : 'Inn')) + ' — ' : _qOther) +
      T('금빛 표식이 지금 서 있는 자리입니다. 건물 이름을 누르면 그 문 앞으로 갑니다.', 'Golden marker = you. Tap a building name to go to its door.')) + '</div>',
    btns);
  const cv = document.getElementById('m8mapcv'); if (!cv) return;
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  /* 마호가니 액자 */
  const wood = g.createLinearGradient(0, 0, W, H);
  wood.addColorStop(0, '#5c3618'); wood.addColorStop(.4, '#3a1e0c'); wood.addColorStop(1, '#241105');
  g.fillStyle = wood; g.fillRect(0, 0, W, H);
  const pad = 14, sw = W - pad * 2, sh = Math.round(sw * 761 / P.w);
  const ox = pad, oy = 26;
  const im = IMG['bg.m8_' + P.id];
  if (im && im.complete) { g.imageSmoothingEnabled = false; g.drawImage(im, ox, oy, sw, sh); }
  else { g.fillStyle = '#1a2a33'; g.fillRect(ox, oy, sw, sh); }
  g.strokeStyle = 'rgba(201,163,83,.9)'; g.lineWidth = 2; g.strokeRect(ox - 2, oy - 2, sw + 4, sh + 4);
  /* 구역 띠 */
  (P.zones || []).forEach((z, i) => {
    const x0 = ox + (i === 0 ? 0 : z.x - 340) / P.w * sw;
    const x1 = ox + (i === P.zones.length - 1 ? P.w : z.x + 340) / P.w * sw;
    g.strokeStyle = 'rgba(255,224,138,.55)'; g.setLineDash([6, 5]); g.lineWidth = 1.5;
    g.strokeRect(Math.max(ox, x0), oy, Math.min(sw, x1 - x0), sh);
    g.setLineDash([]);
    const znm = T(z.ko, z.en);
    const zw = Math.max(54, znm.length * 14 + 14);
    g.fillStyle = 'rgba(10,14,22,.72)';
    g.fillRect(Math.max(ox, x0) + 4, oy + 6 + i * 22, zw, 18);
    g.fillStyle = '#ffe08a'; g.font = '700 12px "Hahmlet",serif'; g.textAlign = 'left';
    g.fillText(znm, Math.max(ox, x0) + 9, oy + 19 + i * 22);
  });
  /* 문 핀 */
  (P.doors || []).forEach(d => {
    const x = ox + d.x / P.w * sw, y = oy + d.y / 761 * sh;
    const gd = (_goalDoor === d);
    if (gd) { g.strokeStyle = '#ffe08a'; g.lineWidth = 3.5; g.beginPath(); g.arc(x, y, 11 + Math.sin(performance.now() / 300) * 1.5, 0, TAU); g.stroke(); }
    g.fillStyle = d.kind === 'trade' ? '#ffd980' : '#8ee39a';
    g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = gd ? '#ffe08a' : '#f2e4c4'; g.font = '600 11px "Hahmlet",serif'; g.textAlign = 'center';
    g.fillText((gd ? '🎯 ' : '') + (d.kind === 'trade' ? T('교역', 'Trade') : T('여관', 'Inn')), x, y - 12);
  });
  /* 현재 위치 */
  const px = ox + M8.px / P.w * sw, py = oy + M8.py / 761 * sh;
  g.fillStyle = '#ffe08a';
  g.beginPath(); g.arc(px, py, 7 + Math.sin(performance.now() / 300) * 1.4, 0, TAU); g.fill();
  g.strokeStyle = '#fff6d0'; g.lineWidth = 2; g.stroke();
  /* 범례 */
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, H - 52, W, 52);
  g.fillStyle = '#c3b492'; g.font = '600 15px "Hahmlet",serif'; g.textAlign = 'left';
  g.fillText((P.zones || []).map(z => (typeof LANG !== 'undefined' && LANG === 'en' ? z.en : z.ko)).join('   ·   '), 16, H - 28);
  /* 목록 버튼 — 문 앞으로 이동 */
  document.querySelectorAll('#m8mapdoors [data-m8pdoor]').forEach(b => {
    b.onclick = () => {
      const dd = (P.doors || [])[+b.getAttribute('data-m8pdoor')]; if (!dd) return;
      closeSheet();
      M8.px = Math.min(Math.max(dd.x, 24), P.w - 24); M8.py = Math.min(dd.y + 44, (P.walk[0][1] + P.walk[0][3]) - 10);
      m8CamUpdate();
      toast(T((dd.kind === 'trade' ? '교역소' : '여관') + ' 앞으로 왔습니다', (dd.kind === 'trade' ? 'Trade house' : 'Inn') + ' — at the door'), 1600);
    };
  });
}

/* ---------------- 장면 ---------------- */
SCENES.m8port = {
  enter(opts) {
    opts = opts || {};
    const pid = opts.port || M8.id;
    const P = M8P[pid];
    if (!P) { toast(T('알 수 없는 항구입니다', 'Unknown harbour')); return; }
    if (M8.id !== pid) {
      M8.id = pid; M8.p = P;
      M8.px = P.w * .5; M8.py = 0;
      const w0 = P.walk[0];
      M8.px = clamp(P.w * .5, w0[0] + 30, P.w - 30);
      M8.py = w0[1] + w0[3] * .62;
      M8.zone = (m8ZoneOf(M8.px) || P.zones[0]).id;
      m8BuildWalkers();
      M8.dir = 'down'; M8.bob = 0; M8.mv = false; M8.walkT = 0;
    }
    if (opts.at) { M8.px = opts.at[0]; M8.py = opts.at[1]; }
    M8.path = null; M8._pdir = null; M8._pdl = 0;
    if (!M8.p.wline) {
      let wy = 0;
      for (const w of M8.p.walk) wy = Math.max(wy, w[1] + w[3]);
      M8.p.wline = wy;
    }
    S.mode = 'm8port';
    const ttl = $('#title'); if (ttl) ttl.classList.add('hidden');
    uiMode('port');
    $('#hud').classList.remove('slim');
    $('#autobanner').classList.remove('show');
    syncHUD(); closeDialog();
    m8SetActs();
    m8CamUpdate();
    if (typeof bgmFor === 'function') bgmFor('m8port');
    if (typeof m6OnArrive === 'function') { try { m6OnArrive(pid); } catch (e) { } }
    if (!S.flags['m8_' + pid]) {
      S.flags['m8_' + pid] = 1;
      toast(T(P.ko + ' — ' + P.sub, P.en + ' — ' + P.subEn), 2600);
    }
  },
  tick(dt) { m8Tick(dt); },
  draw() { m8Draw(); }
};

function m8SetActs() {
  setActs([
    { id: 'act', kind: 'act', label: M8.near && M8.near.type === 'door' ? T('입장', 'Enter') : '대화하기', svg: SVG_TALK, fn: m8Interact },
    { id: 'map', kind: 'chip', label: '지도', icon: 'chart', fn: openM8Map },
    { id: 'menu', kind: 'chip', label: '메뉴', icon: 'chest', fn: openMenu },
    { id: 'trade', kind: 'chip', label: T('교역소', 'Trade'), icon: 'coin', fn: () => {
        const d = (M8.p.doors || []).find(x => x.kind === 'trade');
        if (d) { M8.px = d.x; M8.py = Math.min(d.y + 46, M8.p.walk[0][1] + M8.p.walk[0][3]); m8EnterDoor(d); }
      } },
    { id: 'sail', kind: 'chip', label: T('출항', 'Set sail'), icon: 'compass', fn: openDepart }
  ]);
}

/* =========================================================================
   M8 — 19항구 교역소 등록 (35종 교역품 · 권역별 로컬 품목)
   · PORTSV3 의 특산(specialty)·수요(demand)·권역을 그대로 옮긴다
   · 35종에 없는 품목(마데이라 포도주·카나리아 새)은 2단계 신규 품목이라 제외
   · 1.2 4단계 (2027-01-02) — 이 권역 풀(local)이 그 항구가 실제로 파는 기본 목록이 된다.
     항구는 자기 권역 산지(local) + 대표 특산(spec) + 숨은 특산(hidden)만 취급하고(29_trade.js trSoldHere),
     다른 권역의 물건은 산지까지 가야 산다. 가격은 매입·매도 모두 같은 시장가치를 쓴다.
   ========================================================================= */
const M8_TRADE_LOCAL = {
  west_eu: ['wheat', 'pickled_herring', 'dried_cod', 'wool_cloth', 'linen', 'hemp_cloth', 'iron', 'tin',
    'clock', 'instrument', 'tar', 'oak', 'rope', 'canvas', 'ironware', 'gunpowder', 'tobacco', 'furniture'],
  iberia: ['salt', 'sugar', 'olive_oil', 'silver_ingot', 'coral', 'carpet', 'copper', 'hemp_cloth', 'hemp', 'wheat'],
  northsea: ['pickled_herring', 'dried_cod', 'salt', 'wheat', 'oak', 'timber', 'tar', 'hemp', 'rope', 'canvas',
    'iron', 'ironware', 'wool_cloth', 'linen', 'hemp_cloth', 'glassware', 'clock', 'instrument', 'furniture'],
  nordic: ['dried_cod', 'timber', 'oak', 'tar', 'hemp', 'rope', 'canvas', 'iron', 'ironware', 'pickled_herring',
    'wool_cloth', 'wheat'],
  med: ['olive_oil', 'salt', 'silk', 'glassware', 'carpet', 'coral', 'perfume', 'linen', 'sugar', 'pepper',
    'cinnamon', 'wheat', 'iron', 'copper', 'silver_ingot', 'hemp_cloth'],
  atlantic: ['salt', 'sugar', 'dried_cod', 'timber', 'rope', 'canvas', 'wheat', 'tobacco', 'hemp', 'ironware'],
  /* 2부 아프리카·남대서양 권역 (2026-12-18) */
  africa: ['salt', 'wheat', 'dried_meat', 'gold_dust', 'ivory', 'clove', 'cotton_cloth', 'herb', 'fur',
    'pepper', 'iron', 'gunpowder', 'copper', 'timber', 'tar', 'glassware', 'silk', 'carpet', 'sugar',
    'linen', 'wool_cloth', 'silver_ingot', 'ironware', 'hemp', 'rope', 'canvas'],
  /* 2026-12-20 — 3부 인도·동남아 · 동아시아 권역 (교역품 id 기준) */
  india_sea: ['pepper', 'cinnamon', 'clove', 'cotton_cloth', 'ivory', 'silk', 'gold_dust', 'saffron', 'sugar',
    'salt', 'wheat', 'timber', 'rope', 'canvas', 'iron', 'gunpowder', 'silver_ingot', 'coral', 'herb', 'glassware',
    'copper', 'tin', 'ironware', 'hemp', 'linen', 'carpet', 'perfume'],
  east_asia: ['silk', 'silver_ingot', 'gunpowder', 'cotton_cloth', 'herb', 'saffron', 'sugar', 'ivory', 'pepper',
    'salt', 'wheat', 'timber', 'rope', 'canvas', 'iron', 'copper', 'tin', 'ironware', 'hemp', 'linen', 'carpet',
    'clock', 'glassware', 'perfume', 'tobacco'],
  /* 2026-12-21 — 한·일·중 현지화: 동아시아(east_asia)를 korea(조선)·japan(에도)·china(명) 세 풀로 분리.
     이 풀에 든 품목은 그 나라 '국내산'이라 타 권역 수입 프리미엄(+35%)이 붙지 않는다. */
  korea: ['ginseng', 'celadon', 'cotton_cloth', 'hemp_cloth', 'hemp', 'herb', 'salt', 'dried_cod', 'dried_meat',
    'wheat', 'timber', 'oak', 'rope', 'canvas', 'iron', 'ironware', 'copper', 'tin', 'tar', 'furniture'],
  japan: ['silver_ingot', 'copper', 'lacquerware', 'tea', 'ironware', 'iron', 'porcelain', 'tin', 'dried_cod', 'salt',
    'wheat', 'timber', 'oak', 'rope', 'canvas', 'hemp', 'hemp_cloth', 'cotton_cloth', 'furniture', 'tar'],
  china: ['silk', 'porcelain', 'tea', 'gunpowder', 'sugar', 'cotton_cloth', 'hemp_cloth', 'hemp', 'salt', 'wheat',
    'timber', 'rope', 'canvas', 'iron', 'copper', 'tin', 'ironware', 'furniture', 'clock', 'instrument', 'perfume', 'herb', 'tobacco'],
  /* 2026-12-20 — 4부 북아메리카 · 카리브 · 남극 권역 (교역품 id 기준) */
  north_america: ['dried_cod', 'fur', 'timber', 'tobacco', 'salt', 'wheat', 'oak', 'tar', 'hemp', 'rope', 'canvas',
    'iron', 'ironware', 'gunpowder', 'wool_cloth', 'linen', 'pickled_herring', 'dried_meat'],
  caribbean: ['sugar', 'tobacco', 'silver_ingot', 'gold_dust', 'copper', 'ironware', 'silk', 'linen', 'wool_cloth',
    'glassware', 'clock', 'perfume', 'coral', 'salt', 'wheat', 'dried_meat', 'herb', 'timber', 'iron'],
  antarctica: ['dried_cod', 'fur', 'dried_meat', 'salt', 'timber', 'rope', 'canvas', 'tar', 'wheat', 'ironware',
    'iron', 'hemp', 'oak', 'pickled_herring']
};
/* 2026-12-21 — 동아시아 항구 → 나라별 교역 풀 (korea/japan/china). 다른 항구는 권역(region) 풀을 그대로 쓴다. */
const M8_TRADE_POOLS = M8_TRADE_LOCAL;
const M8_EA_POOL = { busanpo: 'korea', nagasaki: 'japan', hirado: 'japan', macau: 'china', quanzhou: 'china' };
const M8_TRADE_HIDDEN = {
  bristol: { 2: 'amber' }, dover: { 2: 'silk' }, seville: { 2: 'saffron' },
  amsterdam: { 2: 'sea_chart' }, hamburg: { 2: 'amber' }, lubeck: { 2: 'clock' },
  bergen: { 2: 'canvas' }, genoa: { 2: 'silk' }, venice: { 2: 'saffron', 3: 'carpet' },
  marseille: { 2: 'perfume' }, barcelona: { 2: 'coral' }, naples: { 2: 'perfume' },
  dubrovnik: { 2: 'silver_ingot' }, istanbul: { 2: 'saffron' }, alexandria: { 2: 'linen' },
  madeira: { 2: 'sugar' }, canaries: { 2: 'sugar' }, azores: { 2: 'tobacco' }, cape_verde: { 2: 'salt' },
  /* 2026-12-21 — 한·일·중 숨은 특산 (발전도 Lv.2 / Lv.3 해금) */
  busanpo: { 2: 'hemp_cloth', 3: 'herb' },
  nagasaki: { 2: 'tea', 3: 'ironware' },
  hirado: { 2: 'lacquerware', 3: 'copper' },
  macau: { 2: 'tea', 3: 'sugar' },
  quanzhou: { 2: 'gunpowder', 3: 'sugar' }
};
(function m8TradePorts() {
  if (typeof TR_PORTS === 'undefined' || typeof TR_GOOD_BY_ID === 'undefined') return;
  const V = (typeof PORTSV3 !== 'undefined' && PORTSV3.ports) || [];
  for (const pid in M8P) {
    if (TR_PORTS[pid]) continue;
    const v = V.find(q => q.id === pid) || {};
    const reg = v.region || M8P[pid].region || 'west_eu';
    const pool = M8_EA_POOL[pid] || reg;
    const spec = (v.specialty || []).filter(g => TR_GOOD_BY_ID[g]);
    const dem = (v.demand || []).filter(g => TR_GOOD_BY_ID[g]);
    const local = (M8_TRADE_POOLS[pool] || M8_TRADE_POOLS[reg] || M8_TRADE_POOLS.west_eu).filter(g => TR_GOOD_BY_ID[g]);
    for (const g of spec) if (local.indexOf(g) < 0) local.push(g);
    TR_PORTS[pid] = {
      id: pid, ko: v.name_ko || M8P[pid].ko, en: v.name_en || M8P[pid].en, region: reg,
      spec: spec, dem: dem, hidden: M8_TRADE_HIDDEN[pid] || {}, local: local
    };
    if (typeof TR_PORT_IDS !== 'undefined' && TR_PORT_IDS.indexOf(pid) < 0) TR_PORT_IDS.push(pid);
  }
})();

/* 2026-12-18 — 2부 신규 9항구(엘미나·케이프타운·카파 등)도 교역 장부를 연다.
   M8CITY_DATA 에 있고 아직 TR_PORTS 에 없는 항구를 PORTSV3(특산·수요·권역) 로 등록 */
(function part2TradePorts() {
  if (typeof TR_PORTS === 'undefined' || typeof TR_GOOD_BY_ID === 'undefined' || typeof M8CITY_DATA === 'undefined') return;
  const L = (typeof M8_TRADE_LOCAL !== 'undefined') ? M8_TRADE_LOCAL : null;
  const V = (typeof PORTSV3 !== 'undefined' && PORTSV3.ports) || [];
  for (const pid in M8CITY_DATA) {
    if (TR_PORTS[pid] || pid === 'tunis' || pid === 'famagusta') continue;
    const v = V.find(q => q.id === pid) || {};
    const c = M8CITY_DATA[pid];
    const reg = v.region || c.region || 'africa';
    const pool = (typeof M8_EA_POOL !== 'undefined' && M8_EA_POOL[pid]) || reg;
    const spec = (v.specialty || []).filter(g => TR_GOOD_BY_ID[g]);
    const dem = (v.demand || []).filter(g => TR_GOOD_BY_ID[g]);
    const local = ((L && (L[pool] || L[reg] || L.med)) || ['wheat', 'salt']).filter(g => TR_GOOD_BY_ID[g]).slice();
    for (const g of spec) if (local.indexOf(g) < 0) local.push(g);
    TR_PORTS[pid] = { id: pid, ko: v.name_ko || c.ko, en: v.name_en || c.en, region: reg, spec: spec, dem: dem,
      hidden: (typeof M8_TRADE_HIDDEN !== 'undefined' && M8_TRADE_HIDDEN[pid]) || {}, local: local };
    if (typeof TR_PORT_IDS !== 'undefined' && TR_PORT_IDS.indexOf(pid) < 0) TR_PORT_IDS.push(pid);
  }
})();

/* 2026-12-17 — 새 보급·교역항(튀니스·파마구스타)도 교역 장부를 연다 */
(function isleTradePorts() {
  if (typeof TR_PORTS === 'undefined' || typeof TR_GOOD_BY_ID === 'undefined') return;
  const L = (typeof M8_TRADE_LOCAL !== 'undefined') ? M8_TRADE_LOCAL : null;
  const extra = {
    tunis: { ko: '튀니스', en: 'Tunis', region: 'ottoman',
      spec: ['olive_oil', 'carpet'], dem: ['timber', 'wool_cloth'], hidden: { 2: 'silk' } },
    famagusta: { ko: '파마구스타', en: 'Famagusta', region: 'med',
      spec: ['sugar', 'coral'], dem: ['wheat', 'salt'], hidden: { 2: 'carpet' } }
  };
  for (const pid in extra) {
    if (TR_PORTS[pid]) continue;
    const e = extra[pid];
    const local = ((L && L[e.region]) || (L && L.med) || ['wheat', 'salt', 'olive_oil', 'sugar']).slice();
    for (const g of e.spec) if (local.indexOf(g) < 0) local.push(g);
    TR_PORTS[pid] = { id: pid, ko: e.ko, en: e.en, region: e.region,
      spec: e.spec, dem: e.dem, hidden: e.hidden, local: local };
    if (typeof TR_PORT_IDS !== 'undefined' && TR_PORT_IDS.indexOf(pid) < 0) TR_PORT_IDS.push(pid);
  }
})();

