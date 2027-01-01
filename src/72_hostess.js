/* =========================================================================
   72 — 1.1.29 (#57) 자유 항해 전용 · 메인 항구 12곳 주점 접객원 + 4단계 친밀도
   · 자유 항해(S.gameMode === 'free')에서만 등장한다. 스토리 모드에서는 주점·여관의
     기존 주인(주모)과 대화만 있고 접객원 NPC·선택지는 나타나지 않는다.
   · 12인: 런던 넬 · 리스본 호아나 · 베네치아 피오렐라 · 고아 메나카 · 말라카 사리나 ·
     부산포 연이 · 케이프타운 안네케 · 아바나 마리솔 · 알렉산드리아 야스민 ·
     이스탄불 페리데 · 마카오 메이린 · 나가사키 오치요 (work/sea_tavern_hostess_concept 승인 시안)
   · 대화창 초상화 = assets/img/portraits/hostess_<항구>.webp (120×160 무손실 webp, 그대로 유지)
   · 실내 표현(1.1.29 Phase5 재작업) = 전신 16비트 도트 assets/img/char/hsp_<항구>.webp (24~31×54) 를
     주인공·여관 주인과 같은 배율(z 1.96 → 화면 높이 ≈106px)로 빈 바닥에 세운다.
     반신 초상화+접객대(c.hostess_stand) 방식은 제거했다.
   · 대화창 = 스토리(#m9cBox)와 같은 하단 남색·금테 카드(좌측 금장 초상화 액자 · 한 줄 부제 ·
     어절 단위 2~4줄 페이지 · 탭해서 계속 ▼ · 선택지)
   · 4단계 친밀도 (S.free.host[항구].lv)
       1 안면 — 첫인사 + 항구 소문 · 시세/특산품 힌트
       2 단골 — 술 한 잔 대접(60 G) → 그 항구 여관 숙박 25% · 보급 5% · 매입/매도 수수료 0.5%p 할인
       3 신뢰 — 접객원의 개인 사연 + 세계 유적 소문(6인) 또는 교역 단서(6인)
       4 벗   — 소소한 항해 버프(항해 속도 +2% · 벗 항구 수리비 10% 할인) + 자유 항해 엔딩 후일담 한 줄
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';
const HOSTESS_GIFT = 60;          /* 한 잔 대접 — 소액 골드 */
const HOSTESS_STAGE = [
  { ko: '', en: '' },
  { ko: '안면', en: 'Acquainted' },
  { ko: '단골', en: 'Regular' },
  { ko: '신뢰', en: 'Trusted' },
  { ko: '벗', en: 'Friend' }
];
const HOSTESS_NEXT = [
  { ko: '', en: '' },
  { ko: '다음 — 술 한 잔 대접하기 (' + HOSTESS_GIFT + ' G)', en: 'Next — treat her to a drink (' + HOSTESS_GIFT + ' G)' },
  { ko: '다음 — 이야기를 더 듣기', en: 'Next — hear more of her story' },
  { ko: '다음 — 마음을 나누기', en: 'Next — share what is on her mind' },
  { ko: '벗 — 이제 항구마다 그녀의 등불이 함께 켜집니다', en: 'Friend — her lantern now burns for you' }
];
/* ── 12인 정의 ───────────────────────────────────────────────────────────
   room: 실내 배치 — kind:'tavern'(런던 「닻과 청어」 = ROOMS.tavern, 좌표는 배경 아트 픽셀)
         또는 kind:'inn' (m8 도시 여관 실내 = m8rr_{권역}_inn, 좌표는 배경 아트 픽셀)
   at: 플레이어가 다가서는 자리(대화 판정 중심) · r: 대화 반경
   stand: 반신 아래를 가리는 접객대 사용 여부(진짜 카운터 뒤에 서는 곳은 false)       */
const HOSTESS_DEF = {
  london: {
    pid: 'london', ko: '넬 하로게이트', en: 'Nell Harrogate', sko: '넬', sen: 'Nell',
    house: { ko: '닻과 청어', en: 'The Anchor & Herring' },
    room: { kind: 'tavern', x: 400, y: 620, z: 1.96, atx: 316, aty: 654 },
    r: 150,
    l1: [
      ['어서 오세요, 선장님! 닻 내리자마자 문부터 여시는 걸 보니, 오늘 바람이 참 좋으셨나 봐요.',
       'Welcome in, Captain! You opened the door before the anchor was even dry — must have been a fair wind behind you today.'],
      ['템스 강 어귀에 밤안개가 끼면 세관 배들이 눈이 먼 척한대요. 그런 밤에만 들어오는 화물이 있다는 소문도 있고요. …그리고 런던에선 모직물과 시계가 싸요. 동방의 비단과 후추는 여기서 제일 비싸게 쳐 준답니다.',
       'When the fog settles on the Thames mouth, the customs boats suddenly go blind, they say — and cargo slips in on nights like that. …And here in London wool cloth and clocks go cheap; silk and pepper from the East fetch the best price in England right here.']
    ],
    again: ['어서 오세요, 선장님! 오늘은 어떤 이야기를 주워 드릴까요?', 'Welcome in, Captain! What story shall I fetch for you today?'],
    l2: [
      ['어머, 저한테 한 잔이요? 그럼 오늘은 제가 쏠게요 — 우리 집 백랍잔 맥주, 거품은 제가 미리 다 걷어 냈어요.',
       'Oh — a drink for me? Then this round is mine. House pewter, and I have skimmed the foam off already.'],
      ['이제 선장님은 우리 집 단골이에요. 이 항구에서 여관비는 4분의 1, 보급은 5%, 수수료도 조금 깎아 드릴게요. 몰리 언니한테는 내가 잘 말해 둘 테니 걱정 마세요.',
       'That makes you a regular of ours, Captain. A quarter off your bed in this port, five percent off supplies, and a little off the broker’s fee. Leave Molly to me.']
    ],
    l3: [
      ['…선장님한테만 하는 이야기예요. 저는 요크셔의 작은 객잔에서 주전자부터 닦으며 컸어요. 아버지가 빚을 남기고 떠난 해에 런던으로 올라왔지요. 여기서는 배가 들어올 때마다 부두 소문을 제일 먼저 줍는 게 제 일이에요. 웃고 떠드는 게 무기인 줄 알았는데… 가끔은 아무한테도 못 한 이야기를 하고 싶어지더라고요.',
       '…this stays between us, Captain. I grew up scrubbing jugs in a small Yorkshire inn. The year my father left his debts behind and vanished, I came up to London. My trade here is catching every whisper of the quay before anyone else. I thought chatter was my armour — but some days I want to tell a story I have never told a soul.'],
      ['그래서 하나 가르쳐 드릴게요. 플리머스 동쪽 해안 절벽 위에 이끼 낀 큰 돌들이 원을 그리고 서 있대요. 동지의 첫 햇살이 가장 높은 돌문을 지나 제단석에 닿는 날, 그 원이 길을 연다고 해요. 해가 가장 짧은 날 새벽이요 — 잊지 마세요.',
       'So let me give you one. On the cliffs east of Plymouth, great mossy stones stand in a ring. When the first light of the shortest day passes the tallest arch and touches the altar stone, the ring opens its way. Dawn of the shortest day, Captain — don’t forget.'],
      { wonder: 'stonehenge' }
    ],
    l4: [
      ['선장님, 저 오늘 처음으로 남의 배가 무사히 돌아오길 빌었어요. …웃지 마세요, 진심이니까. 다음에 오실 땐 이 자리에 선장님 잔을 미리 올려 둘게요.',
       'Captain, today I prayed for another person’s ship to come home safe — a first for me. …don’t laugh, I meant it. Next time you come in, your cup will already be waiting on this bar.'],
      ['이제 선장님은 제 벗이에요. 런던에 등불 하나는 늘 켜 둘게요 — 그 등불이 보이면 항해가 조금 빨라지고(＋2%), 이 항구에서 배를 고치면 값도 10% 덜 들 거예요.',
       'You are my friend now, Captain. I’ll keep a lantern lit in London — with it in sight your ship sails a little faster (+2%), and repairs here will cost you 10% less.'],
      ['런던 「닻과 청어」의 넬은 템스에 배가 닿을 때마다 누구보다 먼저 문을 열어 두고, 선장의 백랍잔을 닦아 놓는다.',
       'Nell of the Anchor & Herring in London has the door open before any anchor is dry, and keeps the Captain’s pewter polished.']
    ]
  },
  lisbon: {
    pid: 'lisbon', ko: '호아나 파셰쿠', en: 'Joana Pacheco', sko: '호아나', sen: 'Joana',
    house: { ko: '소금그릇', en: 'The Salt Bowl' },
    room: { kind: 'inn', x: 390, y: 430, z: 1.96, atx: 390, aty: 526 },
    r: 150,
    l1: [
      ['소금은 바람을 타고 오지요. 선장님, 오늘은 어떤 짠맛을 찾으시오?',
       'Salt rides in on the wind. Captain, what kind of brine are you looking for today?'],
      ['알가르브 소금밭 주인이 요즘 값을 감춘답니다. 큰 배가 들어오면 그만큼 소금도 귀해지니까요. …이 항구에선 소금과 설탕이 값싸요. 설탕은 동쪽 끝 — 부산포나 나가사키로 실어 가면 값이 꽤 오릅니다.',
       'The salt-flat masters of the Algarve are hiding their prices of late — every great ship in port makes salt dearer. …Here in Lisbon salt and sugar go cheap. Carry sugar to the far east, to Busanpo or Nagasaki, and its price climbs well.']
    ],
    again: ['어서 오시오, 선장님. 오늘 바람은 어느 쪽에서 불었소?', 'Welcome, Captain. From which quarter did the wind blow today?'],
    l2: [
      ['…한 잔 받으시겠소? 테라코타 단지에 담긴 집 술이오. 소금기 밴 바람을 씻어 내기엔 이만한 게 없지요.',
       '…will you take a cup? House wine, drawn from a terracotta jug. Nothing washes the salt wind out of a throat better.'],
      ['고맙소. 이제 선장님은 이 집의 단골이오. 이 항구에서 묵고, 보급하고, 값을 치를 때마다 내가 조금씩 덜어 드리겠소 — 여관비 4분의 1, 보급 5%, 수수료 조금.',
       'Thank you. You are a regular of this house now. Lodge here, take on supplies, pay your fees, and I’ll shave a little off each — a quarter off lodging, five percent off supplies, a little off the broker’s cut.']
    ],
    l3: [
      ['저는 알가르브 소금밭에서 태어났소. 아침이면 소금 결정 사이로 물이 빠지고, 해가 지면 하얀 산이 남았지요. 열두 살 때부터 소금 자루를 세었으니, 값과 조수 흐름은 몸이 먼저 알았소. …큰 배 한 척이 소금밭 하나를 망하게 하고, 또 한 척이 마을 하나를 살리더군요. 그래서 저는 사람을 볼 때 배를 먼저 보는 버릇이 생겼소. 선장님은… 꽤 괜찮은 배를 타고 오셨더군요.',
       'I was born on the salt flats of the Algarve. By morning the water drained between the crystals, and by dusk a white mountain stood where it had been. I counted salt sacks from the age of twelve — price and tide came to me before thought did. …One great ship can ruin a salt flat, and another can save a village. So I have learned to look at a man’s ship before the man. You, Captain… came in on a good one.'],
      ['…값을 아는 내가 거래의 비밀 하나를 알려 드리지요. 이 항구에서 설탕을 사서 어디에 파는 게 좋은지, 요즘 값을 내가 직접 셈해 드리겠소.',
       '…then let me share one secret of the trade. Where best to sell the sugar you buy in this port — I’ll reckon today’s prices for you myself.'],
      { trade: 'sugar' }
    ],
    l4: [
      ['선장님, 소금밭 사람은 좀처럼 남을 믿지 않지요. …그런데 선장님이 오신 날은 자루를 몇 번이나 다시 세었어요. 기다려지니까요.',
       'Captain, salt-flat folk rarely trust easily. …But on the days you dock, I count the sacks two or three times over. Because I am waiting.'],
      ['이제 선장님은 제 벗이오. 이 항구에 등불 하나를 더 밝혀 두겠소 — 항해가 조금 빨라지고(＋2%), 이 항구에서 배를 고치면 값도 10% 덜 들 것이오.',
       'You are my friend now, Captain. I’ll keep one more lamp burning in Lisbon — your ship will sail a touch faster (+2%), and repairs here will cost 10% less.'],
      ['리스본 「소금그릇」의 호아나는 선장의 배가 지날 때마다 소금 한 자루를 챙겨 두고, 돌아오는 날의 조수를 미리 재어 둔다.',
       'Joana of the Salt Bowl in Lisbon sets aside a sack of salt for the Captain’s ship, and reads the tide against the day it returns.']
    ]
  },
  venice: {
    pid: 'venice', ko: '피오렐라 갈리', en: 'Fiorella Galli', sko: '피오렐라', sen: 'Fiorella',
    house: { ko: '물 위의 등불', en: 'Lantern on the Water' },
    room: { kind: 'inn', x: 385, y: 465, z: 1.96, atx: 289, aty: 473 },
    r: 150,
    l1: [
      ['물 위의 등불이 꺼지기 전에 오셨네요. 한 잔 드시면, 오늘 베네치아의 이야기도 한 잔 드리지요.',
       'You came before the lanterns on the water went out. Buy a glass, and I’ll pour you today’s Venice as well.'],
      ['아르세날레의 야간 조수가 요즘 부쩍 바빠요. 어느 집이 밤새 갤리온을 손보고 있는지, 짐작 가시나요? …그리고 베네치아에선 유리그릇과 융단이 싸요. 유리그릇은 도버나 동방의 마카오 쪽에서, 융단은 런던·암스테르담 쪽에서 값을 후하게 쳐 준답니다.',
       'The night crews of the Arsenale have been terribly busy. Care to guess whose galleon is being patched by lantern light? …And here in Venice glass and carpets come cheap. Glass fetches well in Dover or east away in Macao; carpets, in London and Amsterdam.']
    ],
    again: ['또 오셨네요? …기다린 건 아니에요. 정말이에요.', 'Back again? …I wasn’t waiting. Truly.'],
    l2: [
      ['어머, 저한테 한 잔이요? …그럼 오늘은 제가 따라 드릴게요. 금빛 포도주예요. 쟁반 위에서 넘치지 않게 받아 드셔야 해요.',
       'Oh — a glass for me? …Then let me pour. Golden wine, and do take it from the tray without spilling a drop.'],
      ['좋아요. 오늘부터 선장님은 제 단골이에요. 이 항구에서 여관비 4분의 1, 보급 5%, 수수료도 살짝 덜어 드릴게요.',
       'Very well. From today you are my regular, Captain. A quarter off your lodging here, five percent off supplies, and a little off the broker’s fee.']
    ],
    l3: [
      ['저는 운하가 내려다보이는 이 집에서 태어났어요. 어릴 때부터 손님들의 이야기를 다 듣고 자랐지요 — 어느 상인이 값을 속이고, 어느 선장이 짐을 숨기는지. …베네치아에서는 소문에도 값이 있다고 믿어요. 그런데 선장님 이야기만은, 값을 매기고 싶지 않더군요.',
       'I was born in this house above the canal, and grew up hearing every story the guests let slip — which merchant cheats the scales, which captain hides cargo. …In Venice I hold that even gossip has a price. But your story, Captain, I find I do not want to price at all.'],
      ['…그럼 한 가지, 값을 깎아 드릴게요. 베네치아의 유리그릇은 가볍고 깨지기 쉬워서, 어디로 싣느냐에 따라 값이 크게 달라져요.',
       '…then let me give you one at a discount. Venetian glass is light and brittle, and its price swings wide with the port you carry it to.'],
      { trade: 'glassware' }
    ],
    l4: [
      ['선장님, 등불이 꺼진 뒤의 운하는 취한 사공의 것이라지만… 저는 선장님이 부두로 돌아가는 길을 아는 분이었으면 좋겠어요. …농담이에요. 반은.',
       'Captain, they say the canal after the lanterns go out belongs to drunken gondoliers… but I should like you to be someone who knows the way back to the quay. …A joke. Half a joke.'],
      ['선장님이 제 벗이 되셨으니, 베네치아의 등불 하나는 선장님 몫으로 남겨 둘게요 — 항해가 조금 빨라지고(＋2%), 이 항구의 수리비도 10% 가벼워집니다.',
       'Now that you are my friend, one lantern in Venice stays lit for you — your ship sails a little faster (+2%), and repairs here cost 10% less.'],
      ['베네치아 「물 위의 등불」의 피오렐라는 선장의 배가 운하를 지날 때면 등불을 하나 더 밝히고, 오늘의 소문을 가장 비싼 값에 아껴 둔다.',
       'Fiorella of the Lantern on the Water in Venice lights one extra lamp when the Captain’s ship passes the canal, and saves the day’s best gossip for him alone.']
    ]
  },
  goa: {
    pid: 'goa', ko: '메나카 나이크', en: 'Menaka Naik', sko: '메나카', sen: 'Menaka',
    house: { ko: '후추 그늘 주점', en: 'The Pepper Shade' },
    room: { kind: 'inn', x: 400, y: 600, z: 1.96, atx: 316, aty: 634 },
    l1: [
      ['후추 향에 코가 마비될 땐, 이 집에서 물 한 사발부터 드세요. 이야기는 그다음이에요.',
       'When the pepper smell numbs your nose, start with a bowl of water at this house. The talk comes after.'],
      ['말라바르 해안에 새 배가 떴다는군요. 후추를 가득 싣고, 세금은 한 푼도 안 냈다더라고요. …고아에선 후추와 계피, 면직물이 싸요. 은괴와 화약은 여기선 귀하니, 유럽에서 사 오면 값이 꽤 나갈 거예요.',
       'A new ship has appeared off the Malabar coast, they say — loaded to the rails with pepper and not a coin of tax paid. …In Goa pepper, cinnamon and cotton cloth go cheap, but silver and gunpowder are dear; bring those from Europe and they’ll fetch a fine price.']
    ],
    again: ['어서 오세요, 선장님! 오늘은 물부터 드릴까요, 이야기부터 드릴까요?', 'Welcome, Captain! Water first today, or the talk first?'],
    l2: [
      ['어이쿠, 선장님이 저한테 한 잔이요? 그럼 제가 따라 드릴게요 — 놋쇠 쟁반에 흙잔 두 개, 야자술이에요. 천천히 드세요, 꽤 세거든요.',
       'Oh ho — a drink for me, Captain? Then let me pour — two clay cups on a brass tray, palm toddy. Sip it slowly, it bites.'],
      ['좋아요! 이제 선장님은 이 집 단골이에요. 이 항구에선 여관비 4분의 1, 보급 5%, 수수료도 살짝 깎아 드릴게요.',
       'Good! You are a regular of this house now, Captain. Here you get a quarter off lodging, five percent off supplies and a little off the fees.']
    ],
    l3: [
      ['저는 후추 창고 골목에서 태어났어요. 아버지가 주점을 열었고, 저는 매운 향에 코가 마비된 선원들한테 물부터 내오는 일을 했지요. …어느 날은 배 한 척이 통째로 골목에 후추를 쏟았어요. 그날 이후로 이 동네 사람들은 후추 냄새만 맡아도 누가 왔는지 알아요. 선장님은… 후추가 아니라 바다 냄새가 나요. 좋은 냄새예요.',
       'I was born in the pepper-store alley. My father opened this tavern, and my work was to carry water first to sailors whose noses had gone numb from the spice. …One day a whole ship spilled its pepper into the lane. Since then the folk of this quarter can tell who has come by the smell of pepper alone. You, Captain… smell of the sea, not of pepper. It is a good smell.'],
      ['…그럼 선장님한테만, 거래의 비밀 하나. 후추는 어디서든 잘 팔리지만, 어디에 싣느냐에 따라 값이 하늘과 땅 차이예요.',
       '…then just for you, one secret of the trade. Pepper sells well everywhere — but where you carry it makes a world of difference.'],
      { trade: 'pepper' }
    ],
    l4: [
      ['선장님, 저 오늘 손님들한테 물을 다섯 번이나 잘못 내왔어요. 다 선장님 생각이 나서요. …웃지 마세요! 제가 웃음이 시원하다고들 하는데, 오늘은 좀 다르네요.',
       'Captain, I have carried water to the wrong table five times today — every time my mind was on you. …don’t laugh! They say my laugh is bold, but today it is not quite itself.'],
      ['선장님은 이제 제 벗이에요. 고아에 등불 하나 더 켜 둘게요 — 항해가 조금 빨라지고(＋2%), 이 항구에서 배 고치는 값도 10% 덜 들어요.',
       'You are my friend now, Captain. I’ll light one more lamp in Goa — your ship sails a little faster (+2%), and repairs here cost 10% less.'],
      ['고아 「후추 그늘 주점」의 메나카는 선장의 배가 닿으면 물 한 사발을 먼저 올리고, 그다음에 제일 시원한 웃음을 준다.',
       'Menaka of the Pepper Shade in Goa sets out a bowl of water first when the Captain’s ship docks — then her brightest laugh.']
    ]
  },
  malacca: {
    pid: 'malacca', ko: '사리나 푸테리', en: 'Sarina Puteri', sko: '사리나', sen: 'Sarina',
    house: { ko: '홍등 주막', en: 'Red Lantern Inn' },
    room: { kind: 'inn', x: 400, y: 700, z: 1.96, atx: 316, aty: 734 },
    l1: [
      ['홍등이 켜지면 이 해협의 소문도 따라 켜지는 법이지요. 어느 나라 말로 들어 보시겠어요?',
       'When the red lanterns light up, the gossip of the strait lights up with them. Which language would you like it in?'],
      ['해협에 밤마다 안개가 길을 바꿔 놓는다죠. 옛 뱃사공들은 그 안개 속에서 누가 배를 숨기는지 안다더군요. …말라카에선 정향과 후추, 비단이 싸요. 은괴와 쇠, 밀은 여기서 값이 좋고요.',
       'Every night the strait’s fog shifts the channels, they say — and the old boatmen know whose ship hides in it. …In Malacca cloves, pepper and silk go cheap; silver, iron and wheat fetch a good price here.']
    ],
    again: ['어서 오세요. 홍등이 켜졌으니, 오늘은 이야기가 많아요.', 'Come in. The lanterns are lit, so there is no end of talk today.'],
    l2: [
      ['어머, 저요? 그럼 제가 청화백자 찻주전자에 차를 새로 우려 드릴게요. 술보다 몸에 좋아요, 선장님.',
       'Oh — for me? Then let me brew fresh tea in the blue-and-white pot. Better for you than liquor, Captain.'],
      ['좋아요, 이제 선장님은 이 집 단골이에요. 이 항구에선 여관비 4분의 1, 보급 5%, 수수료도 살짝 덜어 드릴게요.',
       'Good — you are a regular of this house now. A quarter off lodging here, five percent off supplies, and a touch off the fees.']
    ],
    l3: [
      ['저는 말레이·중국·포르투갈 선원이 뒤섞여 드나드는 해협 항구에서 자랐어요. 세 나라 말을 다 알아듣지만, 사실 제가 제일 잘 알아듣는 건… 말을 아끼는 손님의 표정이더군요. 아버지가 그러셨어요. 「홍등이 세 번 깜빡이면 문을 닫아라. 하지만 손님의 잔이 비어 있으면, 등은 네가 알아서 다시 켜라.」',
       'I grew up in a strait port where Malay, Chinese and Portuguese sailors mix. I understand all three tongues — but what I read best is the face of a guest who says little. My father used to say: “When the red lantern blinks three times, shut the door. But if a guest’s cup is empty, you light it again yourself.”'],
      ['…그래서 오늘은 제가 비밀 하나를 켜 드리게요. 정향은 향신료 중에서도 값이 센데, 어디에서 파느냐에 따라 값이 크게 달라져요.',
       '…so today let me light one secret for you. Clove is among the dearest of spices — and where you sell it changes its price greatly.'],
      { trade: 'clove' }
    ],
    l4: [
      ['선장님, 홍등이 세 번 깜빡였어요. 문 닫을 시간이지요. …그런데 선장님 잔이 비어 있네요. 아버지 말대로라면, 제가 등불을 다시 켜야겠어요.',
       'Captain, the lantern has blinked three times — time to close. …But your cup is empty. By my father’s rule, I must light the lamp again.'],
      ['선장님은 이제 제 벗이에요. 말라카의 홍등 하나는 선장님 몫으로 남겨 두지요 — 항해가 조금 빨라지고(＋2%), 이 항구의 수리비도 10% 가벼워집니다.',
       'You are my friend now, Captain. One red lantern in Malacca stays lit for you — your ship sails a little faster (+2%), and repairs here cost 10% less.'],
      ['말라카 「홍등 주막」의 사리나는 선장의 배가 해협에 들면 홍등을 하나 더 켜 두고, 세 나라 말로 가장 다정한 인사를 준비한다.',
       'Sarina of the Red Lantern Inn in Malacca lights an extra lantern when the Captain enters the strait, and keeps the kindest greeting ready in three languages.']
    ]
  },
  busanpo: {
    pid: 'busanpo', ko: '연이', en: 'Yeoni', sko: '연이', sen: 'Yeoni',
    house: { ko: '객잔 한지등', en: 'Hanji Lantern Inn' },
    room: { kind: 'inn', x: 300, y: 700, z: 1.96, atx: 384, aty: 734 },
    l1: [
      ['한지등 불빛이 흔들리면, 먼 바다에서 오신 손님이라는 뜻이지요. 따뜻한 국물부터 올리겠습니다.',
       'When the hanji lantern flickers, it means a guest from a far sea has arrived. I’ll bring the warm soup first.'],
      ['왜관 너머 조선소에 밤새 불이 꺼지지 않는다지요. 수군이 새 배를 감추고 있는지는… 글쎄요, 저도 새벽에만 봤어요. …부산포에선 인삼과 청자, 삼베가 값싸요. 은괴와 화약, 설탕과 유리그릇은 여기서 값을 후하게 쳐 준답니다.',
       'They say the yard beyond the wakan never goes dark. Whether the navy is hiding a new ship there… well, I have only seen it before dawn. …Here in Busanpo ginseng, celadon and hemp go cheap, while silver, gunpowder, sugar and glass fetch a fine price.']
    ],
    again: ['어서 오세요, 선장님. 오늘 등불은 유난히 잘 타네요.', 'Welcome, Captain. The lantern burns bright tonight.'],
    l2: [
      ['어머… 저한테요? 그럼 오늘은 제가 따뜻한 국물 한 그릇과 막걸리 한 사발을 올리겠습니다. 몸을 데우셔야 해요, 선장님.',
       'Oh… for me? Then let me set out a bowl of hot soup and a cup of rice wine. You must warm yourself, Captain.'],
      ['고맙습니다. 이제 선장님은 이 객잔의 단골이시지요. 이 항구에서 여관비 4분의 1, 보급 5%, 수수료도 조금 덜어 드리겠습니다.',
       'Thank you. You are a regular of this inn now, Captain. A quarter off lodging here, five percent off supplies, and a little off the fees.']
    ],
    l3: [
      ['저는 왜관 너머 이 객잔에서 자랐어요. 새벽녘 한지 등불을 다는 일이 하루의 끝이었지요. 손님이 배를 붙이고 오셨는지, 목까지 감았는지 먼저 살피는 버릇이 생긴 것도 그때부터예요. …사람 좋은 척하는 말은 싫어서, 그냥 손이 먼저 나가요. 선장님은… 그런 저를 한 번도 나무라지 않으셨어요.',
       'I grew up in this inn beyond the wakan. My day ended at dawn, hanging the hanji lanterns. That is when I got the habit of seeing first whether a guest has drunk or gone hungry. …I dislike fine words, so my hands move first. You, Captain, have never once scolded me for it.'],
      ['…그래서 한 가지 귀띔을 드릴게요. 부산포 동쪽 절벽 해안에, 바다를 내려다보는 큰 돌부처가 계신다는 이야기를 들었어요. 부두에서 돌계단을 따라 오르고, 석등에 새긴 글을 눈여겨보라고 했지요.',
       '…so let me whisper something to you. East of Busanpo, on the cliff coast, they say a great stone Buddha looks down at the sea. Climb the stone steps from the quay, and mind what is carved on the stone lantern.'],
      { wonder: 'grotto' }
    ],
    l4: [
      ['선장님, 오늘은 새벽에 등불을 다는 손이 한 번 멈췄어요. 선장님 배가 오는 날이면, 밤이 짧아지니까요. …이런 말, 다른 손님한테는 안 해요.',
       'Captain, this dawn my hand paused while hanging the lanterns. On the days your ship comes in, the night grows short. …I do not say this to other guests.'],
      ['이제 선장님은 제 벗이시지요. 부산포의 한지등 하나는 선장님 몫으로 밤새 걸어 두겠습니다 — 항해가 조금 빨라지고(＋2%), 이 항구의 수리비도 10% 가벼워집니다.',
       'You are my friend now, Captain. One hanji lantern in Busanpo stays lit for you through the night — your ship sails a little faster (+2%), and repairs here cost 10% less.'],
      ['부산포 「객잔 한지등」의 연이는 선장의 배가 밤바다에 닿으면 가장 밝은 등불을 문 앞에 걸어 두고, 식지 않은 국물을 준비해 둔다.',
       'Yeoni of the Hanji Lantern Inn in Busanpo hangs her brightest lantern by the door when the Captain sails in by night, and keeps the soup hot.']
    ]
  },
  capetown: {
    pid: 'capetown', ko: '안네케 스트로먼', en: 'Anneke Stuurman', sko: '안네케', sen: 'Anneke',
    house: { ko: '폭풍의 정박', en: 'The Storm’s Berth' },
    room: { kind: 'inn', x: 330, y: 700, z: 1.96, atx: 414, aty: 734 },
    r: 160,
    l1: [
      ['폭풍이 몰아치기 전에 들어오셨네요. 이 집 불은 꺼지지 않으니, 젖은 외투부터 벗으세요.',
       'You have come in ahead of the gale. This hearth never goes cold, so off with that wet coat first.'],
      ['테이블보 구름이 희망봉에 걸리면 이튿날은 배를 못 띄워요. 그런 밤에 관측소 불빛이 유난히 밝다면… 누군가 밤새 뭘 고치고 있다는 뜻이지요. …케이프타운에선 밀과 말린 고기가 싸요. 쇠와 타르는 여기서 값이 좋고요.',
       'When the tablecloth cloud settles on the Cape, no ship leaves the next day. And if the observatory lamp burns unusually bright on such a night… someone is mending something till dawn. …Here at the Cape, wheat and dried meat go cheap; iron and tar fetch a good price.']
    ],
    again: ['바람이 아직 잦아들지 않았네요. 앉으세요, 선장님.', 'The wind hasn’t dropped yet. Sit, Captain.'],
    l2: [
      ['어, 한 잔이요? 그럼 스파이스드 빈트를 데워 드릴게요. 뿔잔에 담아서요 — 폭풍 부는 밤에 이만한 게 없지요.',
       'Oh, a drink for me? Then let me warm a spiced bint — in the horn cup. Nothing better on a night of gales.'],
      ['고마워요, 선장님. 이제 이 집의 단골이네요. 이 항구에선 여관비 4분의 1, 보급 5%, 수수료도 살짝 덜어 드릴게요.',
       'Thank you, Captain. You are a regular of this house now. A quarter off lodging here, five percent off supplies, and a touch off the fees.']
    ],
    l3: [
      ['저는 케이프 반도에서 태어났어요. 어머니는 이 땅의 사람이고, 아버지는 바다 건너에서 온 사람이지요. 어릴 때부터 희망봉 폭풍 관측소를 드나드는 선원들을 봤어요. 폭풍에 밀려온 배에서 내린 선장들은 다들 같은 얼굴을 하고 있었어요 — 살아 있다는 게 믿기지 않는 얼굴. 그래서 제가 제일 먼저 하는 일이 외투부터 벗기는 거예요.',
       'I was born on the Cape peninsula — my mother from this land, my father from across the sea. Since childhood I have watched the sailors come and go at the storm observatory. The captains who step off a ship driven in by a gale all wear the same face — the face of a man who cannot quite believe he is alive. So the first thing I do is take his wet coat.'],
      ['…그래서 거래의 요령 하나를 알려 드릴게요. 이 항구의 밀은 어디로 가느냐에 따라 값이 크게 달라요.',
       '…so let me tell you one trick of the trade. The wheat of this port is worth very different sums depending on where you carry it.'],
      { trade: 'wheat' }
    ],
    l4: [
      ['선장님, 폭풍이 잦아들면 다시 오시겠다고 약속하셨잖아요. …저는 그 약속을 여섯 번 세었어요. 오늘은 일곱 번째네요.',
       'Captain, you promised to come back when the gale eased. …I have counted that promise six times. Tonight makes seven.'],
      ['이제 선장님은 제 벗이에요. 희망봉에 등불 하나는 선장님 배가 돌아올 때까지 꺼지지 않을 거예요 — 항해가 조금 빨라지고(＋2%), 이 항구의 수리비도 10% 가벼워집니다.',
       'You are my friend now, Captain. One lamp at the Cape will not go out until your ship comes home — your ship sails a little faster (+2%), and repairs here cost 10% less.'],
      ['케이프타운 「폭풍의 정박」의 안네케는 폭풍이 몰아치는 밤마다 창가에 등불을 하나 더 밝히고, 선장의 배가 무사히 정박하길 기다린다.',
       'Anneke of the Storm’s Berth at Cape Town lights one more lamp in the window on every gale-torn night, watching for the Captain’s ship to come safe to berth.']
    ]
  },
  havana: {
    pid: 'havana', ko: '마리솔 솔라노', en: 'Marisol Solano', sko: '마리솔', sen: 'Marisol',
    house: { ko: '럼 주점 여관', en: 'Rum Tavern Inn' },
    room: { kind: 'inn', x: 350, y: 660, z: 1.96, atx: 266, aty: 694 },
    r: 170,
    l1: [
      ['보물선단이 들어오는 날엔 럼부터 따라 드려요. 선장님, 오늘은 단맛으로 가실까요, 독한 걸로 가실까요?',
       'On treasure-fleet days the rum goes first. Captain, are you here for the sweet one or the strong one?'],
      ['성채 아치 성문이 밤새 닫혀 있었다면, 그건 은괴를 옮긴 거예요. 내일 아침 몇 척이 떠나는지 세어 보세요. …아바나에선 설탕과 담배, 은괴가 값싸요. 비단과 리넨, 시계 같은 사치품은 여기서 값을 후하게 쳐 준답니다.',
       'If the fortress arch stayed shut all night, silver was moving. Count the ships that leave in the morning. …In Havana sugar, tobacco and silver go cheap; silk, linen and clocks fetch a fine price here.']
    ],
    again: ['어서 오세요, 선장님! 오늘 럼은 유난히 달콤하네요.', 'Welcome, Captain! The rum is sweeter than usual today.'],
    l2: [
      ['어머, 선장님이 저한테 한 잔이요? 그럼 럼 한 잔 따라 드릴게요 — 사탕수수 한 토막 곁들여서요. 쓴 술은 단 것과 함께 마셔야 제맛이지요.',
       'Oh, the Captain is buying me a drink? Then let me pour the rum — with a piece of cane on the side. Bitter liquor wants something sweet beside it.'],
      ['좋아요! 이제 선장님은 이 여관의 단골이에요. 이 항구에선 여관비 4분의 1, 보급 5%, 수수료도 살짝 덜어 드릴게요.',
       'Good! You are a regular of this inn now, Captain. A quarter off lodging here, five percent off supplies, and a touch off the fees.']
    ],
    l3: [
      ['저는 아바나 항구의 크리오야 집안에서 태어났어요. 보물선단이 들어오는 날이면 럼과 사탕수수 향이 여관 문을 밀고 들어왔지요. 손님 얼굴만 봐도 보물선을 실었는지 빚쟁이인지 읽어 냈어요. …근데 선장님은 어느 쪽도 아니더군요. 그냥, 바다를 좋아하는 얼굴이에요. 그런 얼굴은 오랜만에 봤어요.',
       'I was born to a criolla family in Havana harbour. On treasure-fleet days the smell of rum and cane pushed the inn door open before anyone knocked. I could read a man’s face and tell whether he carried treasure or debts. …You are neither, Captain. You just have the face of someone who loves the sea. I had not seen that face in a long while.'],
      ['…그래서 오늘은 옛 이야기 하나를 꺼내 드릴게요. 베라크루즈 북쪽 해안 정글에 계단 피라미드가 숨어 있다는 이야기예요. 나룻배를 대고 옛 돌길을 따라 걸어가라더군요. 제단 광장 부조에 새겨진 재규어 머리 홀을 기억하라고 했어요.',
       '…so let me bring out an old tale for you. They say a stepped pyramid hides in the jungle on the coast north of Veracruz. Take a boat to the shore and follow the old stone road — and remember the jaguar-head sceptre carved on the altar courtyard.'],
      { wonder: 'jungle_pyramid' }
    ],
    l4: [
      ['선장님, 저 오늘 럼을 세 번이나 잘못 따라 드렸어요. 손님이 웃더라고요. …당당하게 웃어 넘겼지만, 사실 선장님 배가 들어오는 날이라 그런 거예요.',
       'Captain, I poured the wrong glass three times tonight. The guests laughed. …I laughed it off grandly, but the truth is your ship came in today.'],
      ['이제 선장님은 제 벗이에요. 아바나에 등불 하나 더 밝혀 둘게요 — 항해가 조금 빨라지고(＋2%), 이 항구의 수리비도 10% 가벼워집니다.',
       'You are my friend now, Captain. I’ll light one more lamp in Havana — your ship sails a little faster (+2%), and repairs here cost 10% less.'],
      ['아바나 「럼 주점 여관」의 마리솔은 보물선단이 들어오는 날에도 선장의 배를 먼저 찾아, 럼 한 잔과 가장 큰 웃음을 내민다.',
       'Marisol of the Rum Tavern Inn in Havana looks for the Captain’s ship before any treasure fleet, and meets him with a glass of rum and her biggest laugh.']
    ]
  },
  alexandria: {
    pid: 'alexandria', ko: '야스민 아바스', en: 'Yasmine Abbas', sko: '야스민', sen: 'Yasmine',
    house: { ko: '나일의 잔', en: 'The Cup of the Nile' },
    /* Phase5 — 여관 주인과 겹치던 자리에서 빈 바닥(300·655)으로 이동 */
    room: { kind: 'inn', x: 300, y: 655, z: 1.96, atx: 384, aty: 689 },
    l1: [
      ['나일이 불어나면 곡물 값이 먼저 내려가요. 선장님, 오늘 실을 곡식은 제가 귀띔해 드릴까요?',
       'When the Nile rises, the price of grain falls first. Captain, shall I whisper what grain to load today?'],
      ['파로스 등대 불이 어제는 세 번 짧게 깜빡였어요. 등대지기가 아닌 다른 손이 불을 올렸다는 뜻이지요. …알렉산드리아에선 밀과 리넨이 싸요. 재목과 은괴는 여기서 값이 좋고요.',
       'The Pharos light blinked three short times last night — some hand other than the keeper’s fed the flame. …Here in Alexandria wheat and linen go cheap; timber and silver fetch a good price.']
    ],
    again: ['어서 오세요, 선장님. 오늘 나일은 잔잔하네요.', 'Welcome, Captain. The Nile is still today.'],
    l2: [
      ['어머, 저에게요? 그럼 연꽃잔에 물을 따르겠어요 — 나일의 물은 맑아서 마음까지 맑아진답니다. 구리 물병도 함께 놓아 드릴게요.',
       'Oh — for me? Then let me pour into the lotus cup. Nile water runs clear, and clears the heart with it. I’ll set the copper ewer beside you too.'],
      ['감사해요, 선장님. 이제 이 집의 단골이시지요. 이 항구에선 여관비 4분의 1, 보급 5%, 수수료도 살짝 덜어 드릴게요.',
       'Thank you, Captain. You are a regular of this house now. A quarter off lodging here, five percent off supplies, and a touch off the fees.']
    ],
    l3: [
      ['저는 나일 강변에서 곡물 배를 부리던 집안의 딸이에요. 강이 불어나면 곡물 값이 먼저 내려갔고, 강이 마르면 사람들의 얼굴이 먼저 말랐지요. 그래서 저는 사람을 볼 때 손부터 보네요. 손이 굳은 사람은 마음도 굳었다는 걸 알거든요. …선장님 손은, 닻줄을 많이 만진 손이네요. 좋은 손이에요.',
       'I am the daughter of a family that ran grain barges on the Nile. When the river rose the price of grain fell first; when it sank, people’s faces dried first. So I look at a man’s hands before his face — hard hands tell me a hard heart. …Yours are hands that have hauled many a hawser, Captain. Good hands.'],
      ['…그리고 오늘은 한 가지 귀띔을 드릴게요. 알렉산드리아 서쪽 사막 해안에 거대한 돌산 같은 무덤이 있다는 이야기를 들었어요. 관문을 지나 사막 길을 곧게 올라가라더군요. 오벨리스크가 사막이 아니라 북쪽 하늘의 별을 가리킨다고 해요.',
       '…and today, one thing to whisper to you. On the desert shore west of Alexandria, they say a tomb rises like a mountain of stone. Pass the gateway and climb the desert road straight on — the obelisk points not to the sand but to the stars in the north.'],
      { wonder: 'giza' }
    ],
    l4: [
      ['선장님, 나일이 불어날 때마다 이 집 앞 강물이 잔잔해져요. …선장님 배가 들어오는 날마다 이 집 잔도 같이 잔잔해지면 좋겠어요.',
       'Captain, whenever the Nile rises the river before this house grows still. …I should like this house to grow still on the days your ship comes in, too.'],
      ['이제 선장님은 제 벗이에요. 알렉산드리아의 등불 하나는 선장님 몫으로 밤새 두겠어요 — 항해가 조금 빨라지고(＋2%), 이 항구의 수리비도 10% 가벼워집니다.',
       'You are my friend now, Captain. One lamp in Alexandria stays lit for you all night — your ship sails a little faster (+2%), and repairs here cost 10% less.'],
      ['알렉산드리아 「나일의 잔」의 야스민은 강이 불어나는 날이면 선장의 배를 먼저 찾아, 맑은 물 한 잔을 올리고 안부를 묻는다.',
       'Yasmine of the Cup of the Nile in Alexandria seeks out the Captain’s ship when the river rises, sets a cup of clear water before him and asks how he fares.']
    ]
  },
  istanbul: {
    pid: 'istanbul', ko: '페리데 알틴', en: 'Feride Altın', sko: '페리데', sen: 'Feride',
    house: { ko: '세 개의 등불', en: 'Three Lanterns' },
    /* Phase5 — 여관 주인(z 1.42, 420·684)과 겹치던 자리에서 광장 쪽 빈 바닥(300·655)으로 이동 */
    room: { kind: 'inn', x: 300, y: 655, z: 1.96, atx: 384, aty: 689 },
    l1: [
      ['세 개의 등불 중 어느 자리에 앉으시겠어요? 유럽 쪽, 아시아 쪽, 아니면 흑해 쪽 — 이야기가 다 달라요.',
       'Which of the three lanterns will you sit by? The European side, the Asian side, or the Black Sea side — the talk is different at each.'],
      ['금각만 저쪽에서 사프란 짐이 밤에 들어온대요. 세관에 잡히지 않은 짐은, 그만큼 다른 곳에서 몸값을 치르지요. …이스탄불에선 융단과 계피가 값싸요. 은괴와 시계는 여기서 값을 후하게 쳐 준답니다.',
       'Saffron bales come into the Golden Horn by night, they say. Cargo that slips the customs pays its price somewhere else. …Here in Istanbul carpets and cinnamon go cheap; silver and clocks fetch a fine price.']
    ],
    again: ['어서 오세요, 선장님. 오늘은 어느 등불 아래에 앉으시겠어요?', 'Welcome, Captain. Under which lantern will you sit today?'],
    l2: [
      ['어느 등불 아래서 드시겠어요? …그럼 제가 흑해 쪽 등잔에 불을 밝히고, 한 잔 따라 드릴게요. 오늘 밤 이야기는 그 불꽃 세 가닥에 나눠 담아 두었어요.',
       'Under which lantern will you take it? …Then I’ll trim the Black Sea flame and pour you a glass. Tonight’s stories are split between the three flames.'],
      ['좋아요, 선장님은 이제 이 집의 단골이에요. 이 항구에서 여관비 4분의 1, 보급 5%, 수수료도 조금 덜어 드릴게요.',
       'Good — you are a regular of this house now, Captain. A quarter off lodging here, five percent off supplies, and a little off the fees.']
    ],
    l3: [
      ['저는 금각만 부두의 대상 숙소에서 자랐어요. 유럽 쪽 손님, 아시아 쪽 손님, 흑해 쪽 손님 — 세 방향의 이야기가 밤마다 이 집에서 교차했지요. 「세 개의 등불」이라는 이름은 그래서 생겼어요. 저는 어느 등잔 아래 앉느냐에 따라 다른 이야기를 들려주는 사람이에요. …그런데 선장님은, 세 등불을 다 켜 두고도 듣지 못한 이야기가 있는 사람이더군요.',
       'I was raised in the caravanserai on the Golden Horn quay. Guests from the European side, the Asian side, the Black Sea side — three streams of talk crossed in this house each night. That is where the Three Lanterns took their name. I am the one who tells a different tale depending on the lantern you sit beneath. …But you, Captain, sit under all three flames and still have a story you have not told.'],
      ['…그래서 오늘은 한 가지 알려 드릴게요. 이스탄불의 융단은 유럽 쪽으로 실어 가면 값이 크게 오릅니다.',
       '…so today let me tell you one thing. The carpets of Istanbul climb steeply in price when you carry them toward Europe.'],
      { trade: 'carpet' }
    ],
    l4: [
      ['선장님, 오늘은 세 등불을 다 켜 두었어요. 어느 쪽에 앉으셔도 제 이야기가 들리도록요. …이런 건 처음이에요.',
       'Captain, tonight I lit all three lanterns at once — so that whichever you choose, you will hear my story. …That is a first.'],
      ['이제 선장님은 제 벗이에요. 이스탄불의 등불 하나는 선장님 몫으로 꺼지지 않게 두겠어요 — 항해가 조금 빨라지고(＋2%), 이 항구의 수리비도 10% 가벼워집니다.',
       'You are my friend now, Captain. One lantern in Istanbul will not go out for you — your ship sails a little faster (+2%), and repairs here cost 10% less.'],
      ['이스탄불 「세 개의 등불」의 페리데는 선장의 배가 금각만에 들면 세 등불을 한꺼번에 밝히고, 유럽 쪽 등잔 아래 자리를 비워 둔다.',
       'Feride of the Three Lanterns in Istanbul lights all three flames at once when the Captain’s ship enters the Golden Horn, and leaves the seat under the European lantern empty.']
    ]
  },
  macau: {
    pid: 'macau', ko: '메이린 피멘텔', en: 'Mei-Lin Pimentel', sko: '메이린', sen: 'Mei-Lin',
    house: { ko: '홍등 여관', en: 'Red Lantern Inn' },
    room: { kind: 'inn', x: 350, y: 620, z: 1.96, atx: 266, aty: 654 },
    l1: [
      ['홍등이 하나 켜지면 배가 들어오고, 둘이 켜지면 소문이 들어와요. 선장님은 어느 쪽을 들으러 오셨어요?',
       'One red lantern lit means a ship has come in. Two lit means a rumor has. Which brought you here, Captain?'],
      ['성 바울 성당 돌계단 아래에서 밤마다 등불이 오가는 걸 봤어요. 포르투갈 사제도 「코 없는 배」 이야기만은 피한다던데, 그 은화가 어디서 났을까요? …마카오에선 비단과 청화백자, 화약이 싸요. 후추와 상아, 은괴는 여기서 값이 좋고요.',
       'I have seen lanterns come and go beneath the steps of St. Paul’s every night. Even the Portuguese priests avoid talk of the “noseless ship” — so where did that silver come from? …Here in Macao silk, porcelain and gunpowder go cheap; pepper, ivory and silver fetch a good price.']
    ],
    again: ['선장님, 홍등이 또 켜졌어요. 오늘은 무슨 이야기를 들으러 오셨어요?', 'Captain, another lantern just lit. What did you come to hear today?'],
    l2: [
      ['어머, 선장님이 저한테요? 그럼 제가 접부채를 접고, 한 잔 따라 드릴게요. 부채 접는 소리가 들리면 다음 손님이 온 거예요 — 아직 안 접었으니까, 선장님 차례네요.',
       'Oh, the Captain for me? Then let me close my fan and pour. When the fan closes, the next guest has come — and I haven’t closed it yet, so this one’s yours.'],
      ['좋아요. 이제 선장님은 이 여관의 단골이에요. 이 항구에선 여관비 4분의 1, 보급 5%, 수수료도 살짝 덜어 드릴게요.',
       'Good. You are a regular of this inn now, Captain. A quarter off lodging here, five percent off supplies, and a touch off the fees.']
    ],
    l3: [
      ['저는 포르투갈인 아버지와 광둥인 어머니 사이에서 태어났어요. 홍등 거리의 여관에서 광둥어, 포르투갈어, 말레이어를 섞어 말하며 컸지요. 영리하고 짓궂다는 말을 많이 들었어요. …사실은, 손님이 돈을 얼마나 쥐었는지 부채 접는 소리만 듣고도 알 정도로 눈치가 빠른 게, 그냥 무서워서 그런 거예요. 이 거리에서 살아남으려면 그래야 했으니까요.',
       'I was born to a Portuguese father and a Cantonese mother, and grew up in a lantern-street inn speaking Cantonese, Portuguese and Malay all mixed. People call me clever and sly. …The truth is, hearing a guest’s fortune in the click of a folding fan is how a girl survives on this street. I learned it because I was afraid.'],
      ['…그래서 오늘은 한 가지 알려 드릴게요. 마카오의 비단은 서쪽 바다와 동쪽 바다, 어디로 싣느냐에 따라 값이 달라요.',
       '…so today let me tell you one thing. Macao’s silk is worth very different sums depending on whether you carry it west or east.'],
      { trade: 'silk' }
    ],
    l4: [
      ['선장님, 부채를 아직 안 접었어요. …다음 손님이 와도, 오늘은 선장님 자리를 비워 두지 않을게요.',
       'Captain, I still haven’t closed the fan. …Even if another guest comes, today I won’t give your seat away.'],
      ['이제 선장님은 제 벗이에요. 마카오의 홍등 하나는 선장님 몫으로 꺼지지 않게 해 둘게요 — 항해가 조금 빨라지고(＋2%), 이 항구의 수리비도 10% 가벼워집니다.',
       'You are my friend now, Captain. One red lantern in Macao will not go out for you — your ship sails a little faster (+2%), and repairs here cost 10% less.'],
      ['마카오 「홍등 여관」의 메이린은 선장의 배가 홍등 거리에 들면 부채를 접지 않고 기다리며, 세 나라 말로 첫인사를 준비한다.',
       'Mei-Lin of the Red Lantern Inn in Macao waits with her fan still open when the Captain’s ship comes into Lantern Street, and readies a greeting in three tongues.']
    ]
  },
  nagasaki: {
    pid: 'nagasaki', ko: '오치요', en: 'O-Chiyo', sko: '오치요', sen: 'O-Chiyo',
    house: { ko: '마치야 여관', en: 'Machiya Inn' },
    /* 1.1.29 final — 자리 재배치: 옛 x·y(350·760)는 여관 입장 spawn(360·750)과 14px 차이라 들어오자마자 주인공과 겹쳤고,
       옛 atx·aty(266·794)는 왼쪽 아래 탁자·벤치 옆이라 발이 가구에 걸쳤다.
       → 같은 실내(마카오와 같은 배경)의 중앙 빈 통로(350·620)에 세우고, 주인공 대화 자리는 바로 아래 빈 바닥(350·716) */
    room: { kind: 'inn', x: 350, y: 620, z: 1.96, atx: 350, aty: 716 },
    l1: [
      ['데지마 쪽에서 바람이 불어오네요. 먼 바다에서 오신 손님께는 갓 구운 카스테라를 먼저 내드려요.',
       'The wind is blowing in from Dejima. For guests from far seas, the freshly baked castella comes first.'],
      ['데지마의 상인이 요즘 밤마다 은괴를 다시 세는 것 같아요. 난학 상인도 모르는 은의 행방이 있다는 얘기도 들었고요. …나가사키에선 은괴와 구리, 칠기가 싸요. 비단과 화약, 인삼과 설탕은 여기서 값을 좋게 쳐 줍니다.',
       'The Dejima merchants seem to recount their silver every night. They say some of it goes where even the rangaku scholars cannot trace. …Here in Nagasaki silver, copper and lacquerware go cheap; silk, gunpowder, ginseng and sugar fetch a good price.']
    ],
    again: ['어서 오세요, 선장님. 오늘은 바람이 데지마 쪽에서 불어오네요.', 'Welcome, Captain. Today the wind comes from Dejima.'],
    l2: [
      ['어머, 저한테요? 그럼 갓 구운 카스테라를 한 조각 더 드릴게요 — 옻칠 상자에 네 조각, 방금 구운 거예요. 차도 새로 우려 드릴게요.',
       'Oh, for me? Then let me add another slice of castella — four pieces in the lacquer box, baked just now. I’ll brew fresh tea too.'],
      ['고맙습니다, 선장님. 이제 이 여관의 단골이시지요. 이 항구에선 여관비 4분의 1, 보급 5%, 수수료도 살짝 덜어 드릴게요.',
       'Thank you, Captain. You are a regular of this inn now. A quarter off lodging here, five percent off supplies, and a touch off the fees.']
    ],
    l3: [
      ['저는 데지마 너머 마치야 여관의 아가씨예요. 남만 선원과 명나라 상인이 드나드는 집이라, 카스테라 굽는 냄새가 하루 종일 떠나지 않지요. 호기심이 많아서 손님들 이야기를 다 듣고 싶어 했어요. …하지만 어느 날부터인가, 먼 데서 온 손님이 돌아갈 때가 제일 무섭더라고요. 오늘은 그 무서움이 조금 덜했어요. 선장님이 다시 올 것 같아서요.',
       'I am the girl of the machiya inn beyond Dejima. Portuguese sailors and Ming merchants pass through, so the smell of baking castella never leaves the air. I was curious, and wanted to hear every guest’s tale. …But one day I found the hardest moment was watching a guest from far away leave. Today that was a little easier — because I think you will come back.'],
      ['…그래서 한 가지 알려 드릴게요. 부산포 동쪽 절벽 해안에, 바다를 내려다보는 큰 돌부처가 계신다는 이야기를 들었어요. 부두에서 돌계단을 따라 오르고, 석등에 적힌 글을 새겨 보라고 했지요.',
       '…so let me tell you one thing. East of Busanpo, on the cliff coast, they say a great stone Buddha looks down at the sea. Climb the stone steps from the quay, and read what is carved on the stone lantern.'],
      { wonder: 'grotto' }
    ],
    l4: [
      ['선장님, 오늘 카스테라를 네 조각 구웠어요. …원래는 두 조각만 굽는데, 네 조각 구운 날은 유난히 기다리는 날이에요.',
       'Captain, I baked four pieces of castella today. …I usually bake two. A day I bake four is a day I am waiting for someone.'],
      ['이제 선장님은 제 벗이에요. 나가사키의 등불 하나는 선장님 몫으로 밤새 켜 둘게요 — 항해가 조금 빨라지고(＋2%), 이 항구의 수리비도 10% 가벼워집니다.',
       'You are my friend now, Captain. One lamp in Nagasaki stays lit for you through the night — your ship sails a little faster (+2%), and repairs here cost 10% less.'],
      ['나가사키 「마치야 여관」의 오치요는 선장의 배가 데지마에 닿으면 카스테라를 네 조각 구워 두고, 차를 새로 우려 기다린다.',
       'O-Chiyo of the Machiya Inn in Nagasaki bakes four pieces of castella when the Captain’s ship reaches Dejima, and brews fresh tea while she waits.']
    ]
  }
};
/* ── 배경 아트 픽셀 → 방 좌표 변환 ──────────────────────────────────────
   런던 주점(ROOMS.tavern)은 시안 원본 픽셀을 map.sc(0.6245)·map.dx(35)·map.dy(215) 로 화면에 옮겨 그린다.
   접객원 자리를 배경 아트 픽셀로 정해 두면 그대로 역산해 쓸 수 있다(아트에서 눈으로 확인하기 쉽다).
   m8 권역 실내(m8rr_*)는 map = {sx:0,sy:0,sc:1,dx:0,dy:215} 이므로 아트 픽셀이 그대로 방 좌표다. */
function hostessArtToRoom(R, ax, ay) {
  const M = (R && R.map) || {};
  const sc = M.sc || 1, dx = M.dx || 0, sx = M.sx || 0, sy = M.sy || 0;
  /* 배경은 (0, by) 에 원본 픽셀로 그려지고, 방 좌표 y 는 같은 by 를 기준(.dy)으로 잡는다.
     그래서 아트 y 는 sc 만 나누면 방 y 가 된다.
     런던 주점: 영y = sy + ay/sc (예: 아트 620 → 1045) · m8 권역 실내(sc 1): 영y = ay */
  return [sx + (ax - dx) / sc, sy + ay / sc];
}
/* ── 상태 (S.free.host — 자유 저장에만 남는다) ─────────────────────────── */
function hostessState() {
  try {
    if (typeof freeOn !== 'function' || !freeOn()) return null;
    const F = (typeof freeSt === 'function') ? freeSt() : (S.free = S.free || {});
    if (!F) return null;
    if (!F.host || typeof F.host !== 'object') F.host = {};
    return F.host;
  } catch (e) { return null; }
}
function hostessLv(pid) {
  const H = hostessState(); if (!H || !H[pid]) return 0;
  return Math.max(0, Math.min(4, H[pid].lv | 0));
}
function hostessSetLv(pid, lv) {
  const H = hostessState(); if (!H) return;
  H[pid] = H[pid] || {};
  H[pid].lv = lv; H[pid].ts = Date.now();
  try { if (typeof freeSave === 'function') freeSave(); } catch (e) { }
}
function hostessOn() {
  try { return (typeof freeOn === 'function') && freeOn(); } catch (e) { return false; }
}
/* 현재 있는 항구 id (런던·플리머스·m8 도시 실내 포함) */
function hostessCurPort() {
  try {
    const m = String((typeof S !== 'undefined' && S && S.mode) || '');
    if (m === 'port' || m === 'tavern' || m === 'shipyard' || m === 'trade') return 'london';
    if (m === 'plymouth' || m === 'ply_tavern' || m.indexOf('ply_') === 0) return 'plymouth';
    if ((m === 'm8city' || m.indexOf('m8c_') === 0) && typeof M8C !== 'undefined' && M8C && M8C.id) return M8C.id;
    if (m.indexOf('m8r_') === 0 && typeof M8 !== 'undefined' && M8 && M8.id) return M8.id;
    return '';
  } catch (e) { return ''; }
}
/* ── 2단계(단골) 혜택 — 그 항구에서만 ────────────────────────────────── */
function hostessBoon(pid) { return hostessOn() && hostessLv(pid) >= 2; }
function hostessBoonCur() { return hostessBoon(hostessCurPort()); }
function hostessRestCost(base) {
  try { return hostessBoonCur() ? Math.max(1, Math.round(base * 0.75)) : base; } catch (e) { return base; }
}
function hostessSupplyMul() { try { return hostessBoonCur() ? 0.95 : 1; } catch (e) { return 1; } }
function hostessFeeCut(pid) { try { return hostessBoon(pid) ? 0.005 : 0; } catch (e) { return 0; } }
/* ── 4단계(벗) 버프 — 소폭 ─────────────────────────────────────────────── */
function hostessFriends() {
  const H = hostessState(); const out = [];
  if (!H) return out;
  for (const pid in HOSTESS_DEF) if ((H[pid] && (H[pid].lv | 0)) >= 4) out.push(pid);
  return out;
}
function hostessFriendSpeed() { try { return hostessFriends().length ? 0.02 : 0; } catch (e) { return 0; } }
function hostessRepairFactor() { try { return hostessBoon(hostessCurPort()) && hostessLv(hostessCurPort()) >= 4 ? 0.9 : 1; } catch (e) { return 1; } }
/* ── 실내 등장 (자유 항해 · 해당 항구 · inn/tavern 실내에서만) ─────────── */
function hostessRoomEnsure(key, kind) {
  try {
    const R = (typeof ROOMS !== 'undefined') ? ROOMS[key] : null;
    if (!R) return;
    let pid = '';
    if (key === 'tavern') pid = 'london';
    else {
      const cur = (typeof M8 !== 'undefined' && M8 && M8.id) || (typeof M8C !== 'undefined' && M8C && M8C.id) || '';
      const D = HOSTESS_DEF[cur];
      if (D && D.room && D.room.kind === 'inn' && (kind === 'inn' || kind === 'inn')) pid = cur;
    }
    const D = pid ? HOSTESS_DEF[pid] : null;
    const ok = !!(D && hostessOn());
    /* 기존에 넣어 둔 접객원이 있으면 먼저 걷어낸다(모드 전환·항구 변경 대비) */
    if (Array.isArray(R.npcs)) R.npcs = R.npcs.filter(n => !n || !n._hostess);
    if (!ok) { if (R.hostess) { delete R.hostess; } return; }
    const rm = D.room;
    /* 1.1.29 Phase5(사용자 지적) — 반신 초상화+접객대를 없애고, 주인공(36×54×1.96)·여관 주인과 같은 전신 도트(54px)를 z 1.96 으로 세운다 */
    const z = 1.96;
    const p0 = hostessArtToRoom(R, rm.x, rm.y);
    const p1 = hostessArtToRoom(R, rm.atx != null ? rm.atx : rm.x, rm.aty != null ? rm.aty : rm.y + 90);
    const npc = { spr: 'c.hostess_' + pid, x: p0[0], y: p0[1], z: z, bob: 1, _hostess: pid };
    R.npcs = (R.npcs || []).concat([npc]);
    R.hostess = { at: p1, r: D.r || 150, pid: pid, talk: { id: 'hostess', pid: pid } };
    try { if (typeof warm === 'function') warm(['c.hostess_' + pid]); } catch (e) { }
  } catch (e) { }
}
window.hostessRoomEnsure = hostessRoomEnsure;
/* ── 대화 ────────────────────────────────────────────────────────────── */
function hostessHearts(lv) { return '♥'.repeat(Math.max(0, lv)) + '♡'.repeat(Math.max(0, 4 - Math.max(0, lv))); }
function hostessRole(pid, lv) {
  const D = HOSTESS_DEF[pid];
  const st = HOSTESS_STAGE[lv] || HOSTESS_STAGE[0];
  /* 1.1.29 Phase5 — 부제는 한 줄에: 접객원 · ♥♥♥♡ 신뢰 3/4 (줄바꿈·말줄임 없음) */
  return T('접객원 · ', 'Attendant · ') + hostessHearts(lv) + (st.ko ? ' ' + T(st.ko, st.en) : '') + ' ' + lv + '/4';
}
function hostessName(pid) { const D = HOSTESS_DEF[pid]; return T(D.ko, D.en); }
/* ── 1.1.29 Phase5(사용자 지적) — 접객원 대화창을 스토리·라이벌과 같은 하단 남색·금테 카드(#m9cBox)로 통일 ──
   · 좌측 금장 액자에 초상화(assets/img/portraits/hostess_<pid>.webp) · 이름/부제 한 줄
   · 대사는 m9Paginate 와 같은 어절 단위로 2~4줄씩 페이지 분할 · 타이핑 중 흐린 ▼ → 완료 뒤 밝은 ▼
   · 마지막 페이지가 끝나면 선택지(#m9cOpts)가 카드 안에 뜬다. 실내는 잠시 멈추고(스토리와 같은 m9cut) 닫으면 되돌린다. */
const HSD = { open: false, pid: '', pages: [], pi: 0, typing: false, ty: null, full: '', btns: [], text: '' };
function hsd$() {
  return { ov: document.getElementById('m9c'), box: document.getElementById('m9cBox'), who: document.getElementById('m9cWho'),
    role: document.getElementById('m9cRole'), tx: document.getElementById('m9cTx'), nx: document.getElementById('m9cNx'),
    opts: document.getElementById('m9cOpts'), fr: document.getElementById('m9cFrame'), cv: document.getElementById('m9cPt') };
}
function hsdOpen(pid) {
  const e = hsd$(); if (!e.ov || !e.box) return false;
  HSD.open = true; HSD.pid = pid;
  try { if (typeof closeDialog === 'function') closeDialog(); } catch (x) { }
  try { if (typeof closeSheet === 'function') closeSheet(); } catch (x) { }
  e.ov.classList.remove('hidden'); e.ov.classList.add('on');
  const card = document.getElementById('m9cCard'); if (card) card.classList.add('hidden');
  const tap = document.getElementById('m9cTap'); if (tap) tap.classList.add('hidden');
  const cg = document.getElementById('m9cCg'); if (cg) cg.classList.add('hidden');
  if (e.box) { e.box.classList.remove('hidden', 'narr', 'ch', 'cut', 'noimg'); e.box.classList.add('haspt'); }
  if (e.fr) e.fr.classList.remove('hidden');
  e.who.textContent = hostessName(pid);
  e.role.textContent = hostessRole(pid, hostessLv(pid));
  try { if (typeof m9FitName === 'function') m9FitName(); } catch (x) { }
  try { requestAnimationFrame(() => { try { if (typeof m9FitName === 'function') m9FitName(); } catch (x2) { } }); } catch (x) { }
  try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { try { if (typeof m9FitName === 'function' && HSD.open) m9FitName(); } catch (x3) { } }); } catch (x) { }
  const ptid = 'hostess_' + pid;
  try { if (typeof ptScale === 'function') ptScale(); } catch (x) { }
  try { if (typeof ptImg === 'function') ptImg(ptid); } catch (x) { }
  try { if (typeof ptPaint === 'function') ptPaint(e.cv, ptid); } catch (x) { }
  try { if (typeof PT !== 'undefined' && PT) PT.storyId = ptid; } catch (x) { }
  try { if (typeof m9Stage === 'function') m9Stage(true); else { const st = document.getElementById('stage'); if (st) st.classList.add('m9cut'); } } catch (x) { }
  return true;
}
function hsdClose() {
  const e = hsd$(); if (!e.ov) return;
  clearInterval(HSD.ty); HSD.typing = false; HSD.open = false; HSD.btns = []; HSD.pages = []; HSD.text = '';
  if (e.opts) e.opts.innerHTML = '';
  if (e.nx) { e.nx.classList.add('off'); e.nx.classList.remove('typing'); }
  if (e.box) e.box.classList.add('hidden');
  e.ov.classList.add('hidden'); e.ov.classList.remove('on');
  try { if (typeof PT !== 'undefined' && PT) PT.storyId = null; } catch (x) { }
  try { if (typeof m9Stage === 'function') m9Stage(false); else { const st = document.getElementById('stage'); if (st) st.classList.remove('m9cut'); } } catch (x) { }
  try { window.__m9ClickGuardUntil = performance.now() + 320; } catch (x) { }
}
function hsdOpts() {
  const e = hsd$(); if (!e.opts) return;
  e.opts.innerHTML = '';
  (HSD.btns || []).forEach((b, i) => {
    const btn = document.createElement('button');
    btn.className = 'opt' + (i === 0 ? ' pri' : '');
    btn.type = 'button';
    btn.innerHTML = '<span>▸</span><b></b>';
    btn.querySelector('b').textContent = b.label;
    btn.addEventListener('pointerdown', ev => { try { ev.stopPropagation(); } catch (x) { } });
    btn.onclick = ev => { try { ev.stopPropagation(); } catch (x) { } try { if (typeof sfx === 'function') sfx('click', .22); } catch (x) { } if (typeof b.fn === 'function') b.fn(); };
    e.opts.appendChild(btn);
  });
  try { const bb = e.opts.querySelector('b'); if (bb) { /* keep */ } } catch (x) { }
}
function hsdType() {
  const e = hsd$();
  const pg = HSD.pages[HSD.pi] || '';
  const isLast = (HSD.pi >= HSD.pages.length - 1);
  HSD.full = pg; HSD.typing = true;
  clearInterval(HSD.ty);
  e.tx.textContent = ''; e.opts.innerHTML = '';
  e.nx.classList.remove('off'); e.nx.classList.add('typing'); e.nx.textContent = T('탭해서 계속 ▼', 'Tap to continue ▼');
  let i = 0;
  const finish = () => { clearInterval(HSD.ty); HSD.typing = false; e.nx.classList.remove('typing'); if (isLast) hsdOpts(); };
  let spd = 1; try { spd = (typeof m9TextSpd === 'function') ? m9TextSpd() : 1; } catch (x) { spd = 1; }
  const br = (t) => (typeof brHtml === 'function') ? brHtml(t) : String(t).replace(/\n/g, '<br>');
  if (spd >= 3) { e.tx.innerHTML = br(pg); finish(); return; }
  const stepN = spd === 2 ? 4 : 2, iv = spd === 2 ? 10 : 14;
  HSD.ty = setInterval(() => {
    i += stepN;
    e.tx.innerHTML = br(pg.slice(0, i));
    if (i >= pg.length) finish();
  }, iv);
}
function hsdTap() {
  if (!HSD.open) return;
  const e = hsd$();
  if (HSD.typing) {                     /* 타이핑 중이면 먼저 다 보여 준다 */
    clearInterval(HSD.ty); HSD.typing = false;
    e.tx.innerHTML = (typeof brHtml === 'function') ? brHtml(HSD.full) : String(HSD.full).replace(/\n/g, '<br>');
    e.nx.classList.remove('typing');
    if (HSD.pi >= HSD.pages.length - 1) hsdOpts();
    return;
  }
  if (HSD.pi < HSD.pages.length - 1) { HSD.pi++; hsdType(); return; }
  /* 마지막 페이지·선택지 표시 중 — 선택은 버튼으로만 */
}
(function hsdBind() {
  const ov = document.getElementById('m9c');
  if (ov && !ov._hsdBound) {
    ov._hsdBound = 1;
    ov.addEventListener('pointerdown', e => { if (!HSD.open) return; try { e.preventDefault(); } catch (x) { } hsdTap(); }, { passive: false });
  }
})();
function hostessClose() { hsdClose(); }
function hostessSay(pid, body, btns) {
  hsdOpen(pid);
  HSD.text = String(body == null ? '' : body);
  let pages;
  try { pages = (typeof m9Paginate === 'function') ? m9Paginate(HSD.text) : [HSD.text]; } catch (x) { pages = [HSD.text]; }
  HSD.pages = (pages && pages.length) ? pages : [HSD.text];
  HSD.pi = 0;
  HSD.btns = (btns || []).map(b => ({ label: b.label, fn: b.fn }));
  if (!HSD.btns.length) HSD.btns = [{ label: T('닫기', 'Close'), fn: hostessClose }];
  hsdType();
}
window.hostessClose = hostessClose;
function hostessStatus(pid) {
  /* 1.1.29 (#57) — 하트·단계는 역할 줄(hostessRole)에 한 번만 표시한다. 본문에는 '다음 조건'만. */
  const lv = hostessLv(pid);
  const nx = HOSTESS_NEXT[lv] || HOSTESS_NEXT[0];
  return T(nx.ko, nx.en);
}
function hostessTradeTip(gid) {
  try {
    if (typeof trInit === 'function') trInit();
    const ids = (typeof TR_PORT_IDS !== 'undefined') ? TR_PORT_IDS : [];
    let best = null;
    for (const p of ids) { const pr = trSellPrice(p, gid); if (pr > 0 && (!best || pr > best.price)) best = { pid: p, price: pr }; }
    if (!best) return '';
    const g = (typeof trGood === 'function') ? trGood(gid) : null;
    const gn = g ? trGoodName(g) : gid;
    const pn = (typeof trPortName === 'function') ? trPortName(best.pid) : best.pid;
    /* 1.1.29 Phase5 (#51, 사용자 확정) — 정확한 도착지 가격 대신 시세 등급(높음/보통/낮음) 안내 */
    let gr = T('높음', 'High');
    try { if (typeof trGrade === 'function') { const k = trGrade(best.pid, gid); gr = T(k === 'high' ? '높음' : (k === 'mid' ? '보통' : '낮음'), k === 'high' ? 'High' : (k === 'mid' ? 'Mid' : 'Low')); } } catch (e) { }
    return T('📈 ' + gn + ' — 오늘은 ' + pn + ' 쪽 시세가 가장 좋습니다 (높음).', '📈 ' + gn + ' — today the best price is on the ' + pn + ' side (High).');
  } catch (e) { return ''; }
}
function hostessBoonLine() {
  /* 1.1.29 (#57) — 대사에서 이미 말한 수치를 아래 줄이 또 반복하지 않도록 짧은 적용 안내만 */
  return T('🎁 단골 혜택 적용 — 이 항구에서 여관·보급·수수료가 조금씩 가벼워졌습니다.',
           '🎁 Regular’s perks active — lodging, supplies and fees are all a little lighter in this port.');
}
function hostessBuffLine() {
  return T('🏮 벗의 등불 — 벗이 생긴 뒤로 항해 속도가 조금 오르고, 벗의 항구에서 선체를 고치면 값이 덜 듭니다.',
           '🏮 A friend’s lantern — with a friend ashore your ship sails a touch faster, and hull repairs in a friend’s port cost less.');
}
function hostessTalk(pid) {
  const D = HOSTESS_DEF[pid]; if (!D) return;
  if (!hostessOn()) return;
  const lv = hostessLv(pid);
  const L1 = D.l1, L2 = D.l2, L3 = D.l3, L4 = D.l4;
  if (lv < 1) {
    hostessSay(pid, T(L1[0][0], L1[0][1]), [
      { label: T('이야기를 더 듣는다', 'Hear her out'), fn: () => {
          if (hostessLv(pid) < 1) hostessSetLv(pid, 1);
          hostessSay(pid, T(L1[1][0], L1[1][1]), [
            { label: T('고맙다 — 다음에 또 오지', 'Thanks — I’ll be back'), fn: hostessClose }
          ]);
          try { toast(T('♥ ' + D.sko + '와 안면을 텄습니다 — 친밀도 1/4 (안면)', '♥ You are acquainted with ' + D.sen + ' — affinity 1/4 (Acquainted)'), 2600); } catch (e) { }
        } },
      { label: T('닫기', 'Close'), fn: hostessClose }
    ]);
    return;
  }
  if (lv === 1) {
    hostessSay(pid, T(D.again[0], D.again[1]), [
      { label: T('🍶 한 잔 대접하기 (' + HOSTESS_GIFT + ' G)', '🍶 Treat her to a drink (' + HOSTESS_GIFT + ' G)'), fn: () => hostessGift(pid) },
      { label: T('닫기', 'Close'), fn: hostessClose }
    ]);
    return;
  }
  if (lv === 2) {
    hostessSay(pid, T(D.again[0], D.again[1]), [
      { label: T('이야기를 더 듣는다', 'Hear more of her story'), fn: () => hostessStory(pid) },
      { label: T('닫기', 'Close'), fn: hostessClose }
    ]);
    return;
  }
  if (lv === 3) {
    hostessSay(pid, T(D.again[0], D.again[1]), [
      { label: T('마음을 나눈다', 'Share what is on her mind'), fn: () => hostessBond(pid) },
      { label: T('닫기', 'Close'), fn: hostessClose }
    ]);
    return;
  }
  hostessSay(pid, T(D.again[0], D.again[1]), [
    { label: T('후일담을 떠올린다', 'Recall her afterword'), fn: () => {
        hostessSay(pid, T(L4[2][0], L4[2][1]), [{ label: T('닫기', 'Close'), fn: hostessClose }]);
      } },
    { label: T('닫기', 'Close'), fn: hostessClose }
  ]);
}
function hostessGift(pid) {
  const D = HOSTESS_DEF[pid];
  if (S.gold < HOSTESS_GIFT) { toast(T('금화가 부족합니다 — ' + HOSTESS_GIFT + ' G 필요', 'Not enough gold — ' + HOSTESS_GIFT + ' G needed')); return; }
  S.gold -= HOSTESS_GIFT; try { syncHUD(); } catch (e) { }
  hostessSay(pid, T(D.l2[0][0], D.l2[0][1]), [
    { label: T('잔을 기울인다', 'Drink together'), fn: () => {
        if (hostessLv(pid) < 2) hostessSetLv(pid, 2);
        hostessSay(pid, T(D.l2[1][0], D.l2[1][1]), [
          { label: T('기쁘게 받아들인다', 'Gladly accept'), fn: hostessClose }
        ]);
        try { toast(T('♥ ' + D.sko + '와 단골이 되었습니다 — 이 항구 여관·보급·수수료 할인 (친밀도 2/4)', '♥ You are now a regular of ' + D.sen + ' — lodging, supplies and fee discounts in this port (2/4)'), 3000); } catch (e) { }
      } }
  ]);
}
function hostessStory(pid) {
  const D = HOSTESS_DEF[pid], L3 = D.l3;
  hostessSay(pid, T(L3[0][0], L3[0][1]), [
    { label: T('계속 듣는다', 'Listen on'), fn: () => {
        if (hostessLv(pid) < 3) hostessSetLv(pid, 3);
        let clue = T(L3[1][0], L3[1][1]);
        if (L3[2] && L3[2].trade) { const tip = hostessTradeTip(L3[2].trade); if (tip) clue += '\n' + tip; }
        hostessSay(pid, clue, [
          { label: T('고맙다, 새겨 듣겠다', 'Thank you — I’ll remember it'), fn: () => {
            hostessClose();
            /* 세계 유적 소문이면 해도에 수색 구역이 열린다(자유 항해 전용).
               소문 토스트·부관 한마디 팝업이 대화창을 덮지 않도록 창을 닫은 뒤에 부른다. */
            if (L3[2] && L3[2].wonder) {
              try { if (typeof wonderClueGet === 'function') wonderClueGet(L3[2].wonder); } catch (e) { }
            }
          } }
        ]);
        try { toast(T('♥ ' + D.sko + '와 신뢰를 쌓았습니다 — 친밀도 3/4 (신뢰)', '♥ Trusted by ' + D.sen + ' — affinity 3/4 (Trusted)'), 2600); } catch (e) { }
      } }
  ]);
}
function hostessBond(pid) {
  const D = HOSTESS_DEF[pid], L4 = D.l4;
  hostessSay(pid, T(L4[0][0], L4[0][1]), [
    { label: T('손을 마주 잡는다', 'Take her hand'), fn: () => {
        if (hostessLv(pid) < 4) hostessSetLv(pid, 4);
        hostessSay(pid, T(L4[1][0], L4[1][1]), [
          { label: T('벗으로서 다음 항해를 약속한다', 'Promise the next voyage as friends'), fn: hostessClose }
        ]);
        try { toast(T('🏮 ' + D.sko + '와 벗이 되었습니다 — 자유 항해 엔딩 후일담에 그녀의 이야기가 이어집니다 (친밀도 4/4)', '🏮 You and ' + D.sen + ' are friends now — her story joins the free-sail ending (4/4)'), 3200); } catch (e) { }
      } }
  ]);
}
window.hostessTalk = hostessTalk;
/* ── 자유 항해 엔딩 후일담 한 줄(벗이 된 접객원마다) ─────────────────── */
function hostessEndingLine() {
  try {
    const fr = hostessFriends();
    if (!fr.length) return '';
    const lines = fr.map(pid => T(HOSTESS_DEF[pid].l4[2][0], HOSTESS_DEF[pid].l4[2][1]));
    const head = T('🏮 항구의 벗들 — ', '🏮 Friends in port — ');
    return head + lines.join('<br>');
  } catch (e) { return ''; }
}
window.hostessEndingLine = hostessEndingLine;
/* ── 자유 항해 시작 시 초기화 확인(새 항해는 S.free 를 새로 만든다) ───── */
(function () { try { if (typeof freeSt === 'function') freeSt(); } catch (e) { } })();