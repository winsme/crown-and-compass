/* =========================================================================
   02 — 한글/영문 병행 지원 (ko / en)
   · 텍스트 분기만 사용한다 — 이미지·에셋은 한 벌만 둔다.
   · LANG 은 localStorage('cac.lang') 에 남고, 타이틀·메뉴·HUD·건물명·상점·
     런던 핵심 대화가 모두 이 값을 따라간다.
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

let LANG = 'ko';
try { LANG = localStorage.getItem('cac.lang') === 'en' ? 'en' : 'ko'; } catch (e) { }

/* ko/en 즉시 선택 */
function T(ko, en) { return LANG === 'en' ? en : ko; }

/* 사전 — 정확히 같은 한국어 문자열만 영문으로 바꾼다(없으면 원문 유지) */
const DICT = {
  /* --- 액션 · 버튼 --- */
  '대화하기': 'Talk', '입장하기': 'Enter', '출항하기': 'Set sail', '살펴보기': 'Look',
  '지도': 'Map', '메뉴': 'Menu', '알현하기': 'Attend audience', '거래하기': 'Trade',
  '나가기': 'Leave', '닫기': 'Close', '수리': 'Repair', '보급': 'Supplies',
  '고맙습니다': 'Thank you', '물러난다': 'Step back', '다음에': 'Later',
  '커피 한 잔': 'A cup of coffee', '소문 듣기': 'Hear the news',
  '예복 보기': 'See the suits', '장비 보기': 'See the gear',
  '닻을 올리고 출항': 'Weigh anchor and sail', '⚓ 닻을 올리고 출항': '⚓ Weigh anchor and sail',
  '이미 완전합니다': 'Already sound', '아직은 아니다': 'Not yet',
  /* 2026-12-24(5차) — 하단 버튼·장면 라벨 영문 누락 보강 */
  '교역소': 'Trade house', '출항': 'Set sail', '조사하기': 'Examine', '유적 지도': 'Ruin map', '선박 개조': 'Ship refit',
  '외형 커스텀': 'Exterior look', '입항': 'Enter port', '자동항해': 'Auto-sail', '배속': 'Speed', '수배서': 'Wanted',
  '교역하기': 'Trade', '여관': 'Inn', '조선소': 'Shipyard', '교역': 'Trade', '수리하기': 'Repair', '상태 보기': 'Condition',
  /* --- HUD · 시간 --- */
  '낮': 'Day', '노을': 'Dusk', '밤': 'Night',
  '식량': 'Food', '물': 'Water', '선체': 'Hull', '돛': 'Sail', '선원': 'Crew',
  '예비 목재': 'Spare timber', '풍향': 'Wind', '금화': 'Gold',
  /* --- 토스트 --- */
  '주변이 조용합니다 — 문 앞에서 ▲를 누르면 들어갑니다': 'Nothing near — press ▲ at a door to enter',
  '근위병이 길을 막습니다 — 「오늘 알현은 끝났다. 해가 뜨면 다시 오라.」': 'The guard blocks the way — "Today\'s audience is over. Come back at sunrise."',
  '1:1 플레이 시점': '1:1 play view',
  '런던 전경 — 손가락으로 끌어 둘러보세요': 'All London — drag to look around',
  '에드워드 곁으로 돌아왔습니다': 'Back to Edward',
  '빈 상자입니다': 'The chest is empty',
  '알 수 없는 암호입니다. (' : 'Unknown code. (',
  /* --- NPC 이름 --- */
  '부두 노동자 벤': 'Dockhand Ben', '항만 관리인 그레고리': 'Harbour master Gregory',
  '잡화 행상': 'Chandler hawker', '시장 상인 베스': 'Market trader Bess',
  '길드 서기 마일즈': 'Guild clerk Miles', '거래소 서기': 'Exchange clerk',
  '광장 행상': 'Square hawker', '시장 아낙': 'Market wife', '성당 목수': 'Cathedral carpenter',
  '길 안내인': 'Guide', '근위병': 'Royal guard', '궁정 상인 로웰': 'Court merchant Lowell',
  '정원의 귀부인': 'Lady of the garden', '골목 거지': 'Alley beggar', '밀수꾼 안내인': 'Smuggler guide',
  '호외 소년': 'Newsboy', '거리 악사': 'Street musician', '점쟁이': 'Fortune teller',
  '하역 인부': 'Dock hauler', '부두 서기': 'Quay clerk', '시장 손님': 'Market-goer',
  '산책하는 아낙': 'Strolling wife', '성당 순찰병': 'Cathedral patrol', '짐꾼': 'Porter',
  '궁정 하인': 'Palace servant', '부두 짐꾼': 'Quay porter', '아낙네': 'Townswoman',
  '왕실 근위병': 'Royal guardsman', '이정표': 'Signpost',
  '템스 창고': 'Thames warehouse', '구항구 하역장': 'Old Quay loading yard', '동쪽 민가': 'East tenements', '성당 서쪽 담장': 'Cathedral west wall',
  '왕실 정원': 'Royal garden', '런던탑 초소': 'Tower of London post',
  /* --- NPC 대사 --- */
  '선장님, 오늘 물결이 사납습니다. 템스 어귀는 안개가 짙어요.': 'Captain, the swell is rough today. Thick fog at the Thames mouth.',
  '「붉은 갈고리」라 불리는 해적선이 요즘 서쪽 바다를 맴돈다더군요.': 'A pirate ship called the Red Hook has been prowling the western sea.',
  '호크 선장. 빚 문서는 아직 관청 서랍에 있습니다.': 'Captain Hawk. Your debt papers are still in the customs drawer.',
  '사략 허가를 받으러 왔다면, 왕실 심사관을 먼저 만나야 합니다.': 'If you came for a letter of marque, see the royal examiner first.',
  '밧줄, 타르, 못 — 뭐든 있습니다.': 'Rope, tar, nails — I have it all.',
  '배를 띄우려면 밧줄부터 사야죠.': 'To launch a ship you buy rope first.',
  '모직물은 오늘 값이 좋습니다. 비단은 아직 비싸고요.': 'Wool is a good price today. Silk is still dear.',
  '런던 시장은 아침에 문을 엽니다. 해가 지면 값이 흐려져요.': 'The London market opens at dawn. Prices blur after sunset.',
  '의뢰는 안에서 접수합니다. 해도도 길드에서 팝니다.': 'Commissions are taken inside. The guild sells charts too.',
  '대성당 쪽 계단을 올라가면 기도실이 있습니다.': 'Up the cathedral steps you will find the chapel.',
  '보험 증서는 여기서 확인합니다.': 'Insurance papers are checked here.',
  '호크의 다음 항차는 인수 거절이라던데요.': 'They say Hawk\'s next voyage has been refused cover.',
  '사프란 한 줌 어떻습니까? 동방에서 막 들어왔습니다.': 'A pinch of saffron? Just in from the East.',
  '성당 앞에서는 장사가 잘 돼요.': 'Trade is good by the cathedral.',
  '사과 한 바구니 사 가세요.': 'Take a basket of apples.',
  '성당 미사가 끝나면 더 붐빕니다.': 'It gets busier after mass.',
  '성당 지붕 보수를 맡고 있습니다.': 'I am repairing the cathedral roof.',
  '돔은 아직도 공사 중입니다.': 'The dome is still under construction.',
  '다리만 건너면 광장입니다. 성당은 서쪽입니다.': 'Cross the bridge to the square. The cathedral is west.',
  '알현실은 남쪽 성당벽 위쪽입니다.': 'The audience hall is up past the south cathedral wall.',
  '알현은 낮에만 열린다. 해가 지면 문을 닫는다.': 'Audience is held by day. The doors close at sunset.',
  '궁전 안에서는 창을 들지 마라.': 'No blades inside the palace.',
  '여기는 화이트홀이다. 용건이 있으면 알현실로.': 'This is Whitehall. Take your business to the audience hall.',
  '이 뜰은 왕실 사람들만 걷는 곳이었지. 요즘은 좀 느슨해졌어.': 'This court was for the royal household only. It has loosened lately.',
  '사략 면장이 나오면 스페인 상선을 노려볼 만하지.': 'With a letter of marque, Spanish merchantmen look tempting.',
  '이 분수는 왕이 직접 도안했다고 하더군요.': 'They say the king designed this fountain himself.',
  '런던의 봄은 짧아요. 오늘 같은 날은 드물죠.': 'London springs are short. A day like this is rare.',
  '밤에만 열리는 문이 저기 있지… 아는 사람만 아는 곳이야.': 'There is a door that opens only at night... if you know it.',
  '런던탑 쪽 성벽은 밤에도 순찰이 돌아.': 'The Tower wall is patrolled even at night.',
  '부두에 배 한 척 숨겨 뒀네. 조용히 하게.': 'I have a boat hidden at the quay. Keep quiet.',
  '세관 눈을 피하려면 썰물을 기다려야 해.': 'To slip past customs, wait for the ebb.',
  '호외요! 호외! 커피하우스에 새 소문이 붙었어요!': 'Extra! Extra! Fresh rumours at the coffee house!',
  '한 장에 은화 한 닢! 오늘 항구 소식 다 있어요!': 'A penny a sheet! All of today\'s harbour news!',
  '부두 노래 한 곡 듣고 가시죠.': 'Stay for a dock ballad.',
  '이 골목은 바람이 좋아 르트 소리가 잘 퍼집니다.': 'The wind carries a lute well down this alley.',
  '사람의 길은 별에 적혀 있지. 다만 걸어야 보이지.': 'Our road is written in the stars — but you must walk it to see.',
  '양복점 주인은 손버릇이 좋아. 값은 세지만.': 'The tailor has good hands. His prices are steep.',
  '짐은 다 내렸습니다. 세관 서류만 남았어요.': 'Cargo is unloaded. Only the customs papers are left.',
  '이 배, 흘수선이 꽤 깊던데요?': 'This ship draws deep, doesn\'t she?',
  '출항 신고는 저 창구에서 합니다.': 'Clearance is at that window.',
  '템스 물길은 오늘 잔잔합니다.': 'The Thames is calm today.',
  '생선이 오늘은 싸네요.': 'Fish is cheap today.',
  '아침 시장은 이 골목이 끝입니다.': 'The morning market ends at this lane.',
  '이 분수는 왕이 도안했다더군요.': 'They say the king designed this fountain.',
  '런던의 봄은 짧아요.': 'London springs are short.',
  '해가 지면 이 길은 닫힌다. 서둘러라.': 'This road closes at sunset. Hurry.',
  '성당 앞에서는 조용히 하시오.': 'Keep quiet before the cathedral.',
  '비켜 주십시오, 짐이 무겁습니다.': 'Make way, my load is heavy.',
  '이 통은 세관으로 갑니다.': 'This cask goes to customs.',
  '알현실은 저 안쪽입니다.': 'The audience hall is further in.',
  '이 뜰에서 말을 몰지 마시오.': 'Do not ride in this court.',
  '썰물이면 배를 띄웁니다.': 'On the ebb I float the boat.',
  '이 골목에서 말을 아끼시오.': 'Mind your tongue in this alley.',
  '오늘 값이 왜 이래요?': 'Why are prices like this today?',
  '성문 계단까지 걸어서 한나절이네요.': 'It is half a day\'s walk to the gate stairs.',
  '멈춰라. 용건을 말하라.': 'Halt. State your business.',
  '이 테라스에서 뛰지 마라.': 'No running on this terrace.',
  '크레인이 밤새 짐을 올렸습니다. 장부는 세관 서기에게 넘겼고요.': 'The crane loaded all night. The ledger went to the customs clerk.',
  '이 창고 지붕엔 비둘기 둥지가 스무 개는 됩니다.': 'There are twenty pigeon nests on this warehouse roof.',
  '이 하역장 지붕엔 비둘기 둥지가 스무 개는 됩니다.': 'There are twenty pigeon nests on this loading-yard roof.',
  '골목 끝엔 늘 빨래가 걸려 있군요. 안개만 걷히면 금세 마릅니다.': 'Laundry always hangs at the lane\'s end. It dries fast once the fog lifts.',
  '이 동네 아이들은 상인의 셈을 배우며 자랍니다.': 'Children here grow up learning a merchant\'s arithmetic.',
  '돌담에 손바닥만 한 이끼가 앉았습니다. 세월이 두껍게 쌓였군요.': 'Palm-sized moss clings to the wall. The years lie thick here.',
  '담 너머에서 성가 소리가 새어 나옵니다.': 'Plainchant seeps over the wall.',
  '분수 물소리가 성벽을 따라 퍼집니다. 왕이 직접 도안했다는 소문이 있죠.': 'The fountain\'s water carries along the wall. They say the king drew it himself.',
  '정원사는 해가 지기 전에 문을 잠급니다.': 'The gardener locks the gate before sunset.',
  '탑 벽 아래 초소엔 불이 꺼져 있습니다. 순찰은 밤에만 돕니다.': 'The post below the Tower wall is dark. Patrols only at night.',
  '성벽에 손을 대면 얼음장처럼 차갑습니다.': 'Touch the wall and it is cold as ice.',
  '↑ 템스 부두 · 조선소 ｜ ↓ 상업가 · 중앙 광장 ｜ ※ 화이트홀은 낮에만 열립니다':
    '↑ Thames Quay · Shipyard  |  ↓ Merchant Row · Great Square  |  * Whitehall opens by day only',
  /* --- 시트 · 메뉴 --- */
  '선장의 기록': 'The Captain\'s Log', '바다 지도': 'Sea chart', '닫기 ': 'Close ',
  '이름': 'Name', '선박': 'Ship', '빚': 'Debt', '선원 ': 'Crew ',
  '암호를 입력하세요. 한글·영문 모두 됩니다.': 'Enter a code. Korean or English both work.',
  '실행': 'Run', '치트 콘솔': 'Cheat console',
  /* --- 타이틀 --- */
  '새 항해 시작': 'New voyage', '이어서 하기': 'Continue',
  '언어': 'Language', '소리': 'Sound', '음소거': 'Mute',

  /* --- M2 · 플리머스 --- */
  '부두 하역꾼 잭': 'Dock hauler Jack', '해군 서기': 'Navy clerk', '어물 행상': 'Fish hawker',
  '밧줄 잡이': 'Rope hand', '등대지기 딸': 'Lighthouse keeper’s daughter', '조선소 목수 루크': 'Shipwright Luke',
  '교역소 점원': 'Trade clerk', '포대 포병장': 'Battery master gunner', '부두 짐꾼': 'Quay porter',
  '청어 좌판 아낙': 'Herring stall wife', '세관 서기': 'Customs clerk', '광장 청소부': 'Square sweeper',
  '생선 아낙': 'Fishwife', '성 앤드루 종지기': 'St Andrew’s bell ringer',
  '왕실 해군 순찰병': 'Royal Navy patrol', '상선 선원': 'Merchant sailor', '하역 인부': 'Dock worker',
  '조선소 견습 선원': 'Shipyard apprentice', '포대 보초': 'Battery sentry', '선원': 'Sailor', '수레꾼': 'Carter',
  '석조 등대': 'Stone lighthouse', '트레드휠 크레인': 'Treadwheel crane', '원형 포대': 'Round gun battery',
  '서쪽 성문': 'West gate', '시장 십자가': 'Market cross', '성 앤드루 종탑': "St Andrew's bell tower",
  '남쪽 해안 계단': 'South shore steps',
  '짐은 다 내렸습니다. 해군 부두 쪽은 아직 짐이 쌓여 있군요.': 'Cargo is all unloaded. The navy quay is still piled high.',
  '등대에 불이 꺼지면 밤이 아무리 어두워도 길을 잃지 않는다고 합니다.': 'They say as long as the lighthouse burns, no night can lose you.',
  '왕실 해군 부두입니다. 사략 허가와 선박 등록은 해군 본부에서 합니다.': 'This is the Royal Navy quay. Letters of marque and ship registry are at the Navy Board.',
  '호크 선장, 플리머스에 온 걸 환영합니다. 조선소는 성벽 계단 아래에 있습니다.': 'Captain Hawk, welcome to Plymouth. The shipyard is below the wall steps.',
  '방금 올린 청어입니다! 소금에 절이면 일주일은 갑니다.': 'Fresh herring just landed! Salted, they keep a week.',
  '여관 「소금과 그물」이 성 앤드루 광장에 있지요.': 'The Salt & Net inn is on St Andrew’s square.',
  '이 밧줄은 대형 갤리온 돛대도 버팁니다.': 'This rope holds a galleon’s mast.',
  '크레인 옆은 위험하니 돌아가십시오.': 'Steer clear of the crane, it is dangerous.',
  '아버지가 등대 불을 지키고 계세요. 밤마다 탑 위에서 바다를 봅니다.': 'Father tends the lighthouse fire. Every night he watches the sea from the top.',
  '등대 앞까지는 그 돌길로 올라가면 돼요.': 'Just take that stone path up to the lighthouse.',
  '호크 조선소는 아직 썩 괜찮은 배만 짓습니다. 작업장 안으로 들어가 보시겠습니까?': 'Hawk Shipyard only builds decent ships. Care to step into the works?',
  '새 배는 조선공에게 말을 걸면 시험 탑승으로 갈아탈 수 있습니다.': 'Talk to the shipwright to switch ships for a trial sail.',
  '교역 상회·창고는 저기 문이 여러 곳입니다. 짐은 어느 문으로 들어와도 매어 둡니다.': 'The trade house and warehouses have several doors. Cargo is logged at any of them.',
  '오늘은 청어 절임 값이 좋습니다.': 'Pickled herring is a good price today.',
  '원형 포대에는 대포 세 문이 있습니다. 사략선이 다가오면 여기서 쏩니다.': 'The round battery mounts three guns. Privateers get shot at from here.',
  '포대 안은 들어갈 수 없습니다. 돌아가십시오.': 'No entry to the battery. Move along.',
  '이 아래 돌길은 해안 쪽 계단으로 이어집니다.': 'This lower lane leads to the shore steps and the south gate.',
  '술통은 발로 차지 마십시오, 무거워요.': 'Mind the barrels, they are heavy.',
  '오늘 올린 청어가 이렇게 싸요? 성 앤드루 축제 때문이라죠.': 'Herring this cheap today? Must be the St Andrew festival.',
  '세관과 여관은 저 아치문 안쪽입니다.': 'Customs and the inn are through that arch.',
  '통관 장부는 세관에 있습니다. 세관은 광장 남동쪽 건물입니다.': 'The customs ledger is at the Customs House, southeast of the square.',
  '여관 「소금과 그물」의 주모는 소문이 아주 빠르지요.': 'The keeper of The Salt & Net hears every rumour first.',
  '축제가 끝나면 이 광장을 치우는 것도 제 일입니다.': 'Clearing this square after the festival is my job.',
  '십자가 단에는 앉지 마십시오, 시장 사람들의 약속이 있습니다.': 'Don’t sit on the cross steps, that’s the market folk’s custom.',
  '서쪽 성문은 닫혀 있어요. 성벽 밖은 바다뿐이죠.': 'The west gate is shut. Nothing beyond the wall but sea.',
  '성 앤드루 종탑 종소리가 울리면 장이 끝납니다.': 'When St Andrew’s bell rings, the market closes.',
  '종탑은 아침 저녁으로 소리를 냅니다. 오늘은 바람이 좋아 잘 퍼지겠어요.': 'The bell tower sounds at dawn and dusk. Good wind carries it well today.',
  '남쪽 계단 아래는 해안입니다. 물에 빠지지 마십시오.': 'Below the south steps is the shore. Don’t fall in.',
  '부두 통행은 자유입니다. 크레인 아래로는 들어가지 마십시오.': 'The quay is open. Just stay out from under the crane.',
  '해군 본부는 성벽 계단 아래 교역소 거리에 있습니다.': 'The Navy Board is on the trade street below the wall steps.',
  '이 바람이면 런던까지 하루 반입니다.': 'With this wind, London is a day and a half away.',
  '방파제 너머는 물이 깊어 조심해야죠.': 'The water is deep beyond the breakwater.',
  '짐을 나르는 길이 좁아서 미안합니다.': 'Sorry the hauling lane is so narrow.',
  '성벽 위로는 올라가지 마십시오.': 'Do not climb the wall.',
  '갑판 닦는 법부터 배우고 있지요.': 'Starting from swabbing the deck.',
  '호크 조선소 배는 튼튼합니다. 값은 좀 비싸도요.': 'Hawk ships are stout, though they cost a bit.',
  '술통을 옮기는 중입니다. 발 조심하세요.': 'Moving barrels here — watch your step.',
  '해안 계단은 성 앤드루 쪽에 있습니다.': 'The shore steps are by St Andrew’s.',
  '포대 앞을 서성거리지 마시오.': 'Don’t loiter before the battery.',
  '포문은 바다 쪽을 향하고 있습니다.': 'The gun ports face the sea.',
  '종소리가 나면 장이 끝난다는 말이 있지요.': 'They say the market ends when the bell sounds.',
  '십자가 단 아래에서 만나기로 약속했습니다.': 'I promised to meet someone by the cross steps.',
  '양털 수레를 비켜 주세요.': 'Make way for the wool cart.',
  '오늘 장은 유난히 사람이 많군요.': 'Busier than usual at the market today.',
  '등대 꼭대기의 화톳불이 밤마다 바다를 밝힙니다.': 'The fire at the top of the lighthouse lights the sea every night.',
  '돌에 새긴 「이 항구를 지키는 불」이라는 글자가 희미하게 보입니다.': 'The old carving — “the fire that keeps this harbour” — is faintly legible.',
  '사람이 안에서 굴리는 바퀴로 짐을 올립니다. 하루 종일 삐걱거리죠.': 'A wheel walked from inside by men lifts the cargo. It creaks all day.',
  '동쪽 부두의 자랑거리입니다.': 'The pride of the east quay.',
  '화강암을 둥글게 쌓아 올린 포대 안에 대포 세 문이 있습니다.': 'Three guns sit inside a round granite battery.',
  '포구가 바다를 향해 나란히 열려 있습니다.': 'Their muzzles open side by side toward the sea.',
  '성문은 굳게 닫혀 있습니다. 성벽 밖은 바다뿐이라 열 일이 없다고 하네요.': 'The gate is shut tight — only sea lies beyond the wall.',
  '문 안쪽에 축제 깃발이 나붙어 있습니다.': 'Festival banners hang inside the gate.',
  '광장 한가운데 선 돌 십자가. 장이 설 때마다 이 아래에서 값을 매깁니다.': 'A stone cross stands mid-square; prices are called beneath it every market day.',
  '발치 계단에 앉으면 시장 사람들이 노해하니 조심하세요.': 'Sit on its steps and the market folk will scowl — be warned.',
  '성 앤드루 종탑이 광장을 내려다봅니다. 종소리는 바다 건너까지 들린다고 하죠.': 'St Andrew’s tower overlooks the square; they say its bell carries out to sea.',
  '돌벽에 이끼가 오래 앉아 있습니다.': 'Moss has long settled on the stone walls.',
  '계단 아래로 작은 포구가 내려다보입니다. 파도가 돌계단을 때립니다.': 'A little cove opens below the steps, waves breaking on the stone.',
  '여기서 배를 띄우려면 부두로 돌아가야 합니다.': 'To sail from here you must go back to the quay.',
  /* 실내 */
  '왕실 해병 파수병': 'Royal marine guard', '해군 위원': 'Navy commissioner', '조선공': 'Master shipwright', '주모': 'Innkeeper', '교역 상관': 'Trade factor',
  '왕실 해군 본부': 'Royal Navy Board', '호크 조선소 · 조선공': 'Hawk Shipyard · Shipwright',
  '여관 「소금과 그물」 · 주모': 'The Salt & Net · Innkeeper', '교역소 · 교역 상관': 'Trade house · Trade factor',
  '해군 본부입니다. 용건이 있으면 위원님께 말을 거십시오. 문은 늘 지키고 있습니다.': 'The Navy Board. Take your business to the commissioner; I keep the door.',
  '호크 선장, 플리머스 해군 본부에 온 것을 환영하네. 사략 면장과 선박 등록은 내가 맡고 있지.': 'Captain Hawk, welcome to the Plymouth Navy Board. Letters of marque and registry are mine to grant.',
  '함선 5클래스 보기': 'View the five ship classes', '함대 현황 보기': 'View fleet status', '호크의 함선': 'Hawk’s ship', '현재 배': 'Current ship',
  '호크 조선소 작업장에 온 걸 환영하네, 선장. 새로 늑재를 올리고 있지. 배를 바꿔 타 보겠는가?': 'Welcome to the Hawk shipyard works. We’re framing a new hull — will you try another ship?',
  '배 고르기 · 교체': 'Choose / switch ship', '선체 수리 (300 G)': 'Repair hull (300 G)',
  '어서 오세요, 선장님. 「소금과 그물」에 오신 걸 환영합니다. 청어는 오늘 아주 싱싱하죠.': 'Welcome, Captain, to The Salt & Net. The herring is very fresh today.',
  '소문 듣기': 'Hear the rumours', '교역소 창고는 늘 열려 있지요. 식량과 물, 필요한 것을 챙겨 가십시오.': 'The trade warehouse is always open. Take what food and water you need.',
  '보급 받기': 'Take supplies', '함대 현황': 'Fleet status',
  '런던과 플리머스 사이 해협에 안개가 잦아졌대요. 해무가 끼면 앞이 잘 보이지 않으니 속도를 줄이세요.': 'Fog is frequent in the Channel between London and Plymouth. Slow down when sea fog closes in.',
  '대양 한가운데에 떠다니는 나무상자가 늘었다고 해요. 건져 올리면 금화나 식량이 나온답니다.': 'Floating crates are turning up mid-ocean. Haul one in for coin or food.',
  '해적선 「붉은 갈고리」가 서쪽 바다를 맴돈다더군요. 항구 수역 밖으로 나가면 조심하세요.': 'The Red Hook prowls the western sea. Be careful outside the harbour waters.',
  '조선소에서 새 배를 시험 탑승으로 빌려준다고 해요. 전열함은 크고 묵직하지만 한 번 붙으면 강하답니다.': 'The shipyard lends new ships for trial sails. A ship of the line is heavy but strong once engaged.',
  '날씨가 변덕스러워요. 맑다가도 스콜이 몰아치면 파도가 높아지죠.': 'The weather turns quickly here — a squall can raise the waves out of a clear sky.',
  '소문을 들었습니다': 'Rumour noted', '안내인에게 가까이 가세요': 'Step closer to the keeper',
  '표류 상자에서 금화 ': 'From the drifting crate: ', '표류 술통에서 금화 ': 'From the drifting barrel: ',
  '건져 올리기': 'Salvage', '해무가 끼어듭니다 — 앞이 흐려집니다': 'Sea fog rolls in — visibility drops',
  '스콜이 몰아칩니다 — 파도와 바람이 거세집니다': 'A squall strikes — high waves and strong wind',
  '날씨가 개었습니다 — 맑은 바다': 'The sky clears — calm sea',
  '플리머스 전경 — 손가락으로 끌어 둘러보세요': 'All Plymouth — drag to look around',
  '왕실 해군 부두': 'Royal Navy Quay', '호크 조선소 · 원형 포대': 'Hawk Shipyard & Battery', '시장 광장 · 성벽': 'Market Square & Wall',
  /* 2026-12-21 — 동아시아 한·일·중 현지화: 신규 교역품 5종 */
  '인삼': 'Ginseng', '청자': 'Celadon', '청화백자': 'Blue-and-white porcelain', '차': 'Tea', '칠기': 'Lacquerware',
  /* 2026-12-21 — EN 전수 검수 보완 */
  '몰리 페어윈': 'Molly Fairwyn', '윌리엄 윈덤': 'William Wyndham',
  '이 골목은 바람이 좋아 류트 소리가 잘 퍼집니다.': 'The wind carries a lute well down this lane.',
  '이야기하기': 'Talk', '통관 신고': 'Clear cargo',
  'FLAG_PLACEHOLDER': 'FLAG_PLACEHOLDER'
};

function tr(s) {
  if (s == null || LANG === 'ko') return s;
  const v = DICT[s];
  return v == null ? s : v;
}

/* 건물 이름 — 각 문 항목의 en 을 쓴다 */
function bName(b) {
  if (!b) return '';
  return (LANG === 'en' && b.en) ? b.en : b.name;
}
function phaseLabel(ph) {
  return LANG === 'en' ? ({ '낮': 'Day', '노을': 'Dusk', '밤': 'Night' }[ph] || ph) : ph;
}

/* 접근성 라벨(aria-label) — 화면 낭독기용 표기. 언어를 따라간다 */
function applyAriaLang() {
  try {
    const A = LANG === 'en';
    const set = (id, ko, en) => { const el = document.getElementById(id); if (el) el.setAttribute('aria-label', A ? en : ko); };
    set('goldHit', '금화', 'Gold'); set('btnSound', '소리', 'Sound');
    const pm = { up: ['위', 'Up'], left: ['왼쪽', 'Left'], right: ['오른쪽', 'Right'], down: ['아래', 'Down'] };
    for (const k in pm) document.querySelectorAll('#pad .pb.' + k).forEach(el => el.setAttribute('aria-label', A ? pm[k][1] : pm[k][0]));
  } catch (e) { }
}

/* 접근성 라벨(aria-label) — 화면 낭독기용 표기. 언어를 따라간다 */
function applyAriaLang() {
  try {
    const A = LANG === 'en';
    const set = (id, ko, en) => { const el = document.getElementById(id); if (el) el.setAttribute('aria-label', A ? en : ko); };
    set('goldHit', '금화', 'Gold'); set('btnSound', '소리', 'Sound');
    const pm = { up: ['위', 'Up'], left: ['왼쪽', 'Left'], right: ['오른쪽', 'Right'], down: ['아래', 'Down'] };
    for (const k in pm) document.querySelectorAll('#pad .pb.' + k).forEach(el => el.setAttribute('aria-label', A ? pm[k][1] : pm[k][0]));
  } catch (e) { }
}

/* 언어 바꾸기 — 화면에 이미 떠 있는 것까지 즉시 갱신 */
/* 2026-12-24(7차) — 탭 제목(document.title)도 언어를 따라간다(EN: Time to Cross the Sea / KO: 바다를 건너는 시간) */
function syncDocTitle() {
  try { document.title = (LANG === 'en') ? 'Time to Cross the Sea' : '바다를 건너는 시간'; } catch (e) { }
}
function setLang(v) {
  LANG = (v === 'en') ? 'en' : 'ko';
  try { localStorage.setItem('cac.lang', LANG); } catch (e) { }
  document.documentElement.lang = LANG;
  try { syncDocTitle(); } catch (e) { }
  try { applyAriaLang(); } catch (e) { }
  try {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const ko = el.getAttribute('data-ko') || el.textContent;
      if (!el.getAttribute('data-ko')) el.setAttribute('data-ko', ko);
      el.textContent = LANG === 'en' ? (el.getAttribute('data-en') || tr(ko)) : ko;
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      const ko = el.getAttribute('data-ph-ko') || el.placeholder;
      if (!el.getAttribute('data-ph-ko')) el.setAttribute('data-ph-ko', ko);
      el.placeholder = LANG === 'en' ? (el.getAttribute('data-ph-en') || tr(ko)) : ko;
    });
  } catch (e) { }
  try { syncLangButtons(); } catch (e) { }
  try { if (typeof S !== 'undefined' && S.mode === 'port') lonSetActs(); } catch (e) { }
  try { if (typeof S !== 'undefined' && S.mode === 'tavern') tavernSetActs(); } catch (e) { }
  try { if (typeof refreshActsLang === 'function') refreshActsLang(); } catch (e) { }
  try { if (typeof S !== 'undefined' && S.mode === 'lisbon' && typeof lisbonSetActs === 'function') lisbonSetActs(); } catch (e) { }
  try { syncHUD(); } catch (e) { }
  try { if (typeof m9ObjSync === 'function') m9ObjSync(); } catch (e) { }
  try { if (typeof batUpdateCmd === 'function' && typeof S !== 'undefined' && S.mode === 'battle') batUpdateCmd(); } catch (e) { }
  try { if (typeof PMAP !== 'undefined' && PMAP.cv) { PMAP2.paper = null; drawPortMapBase(PMAP.base.getContext('2d')); pmapLegend(); pmapInfo(); } } catch (e) { }
  try { if (typeof refreshTitleLang === 'function') refreshTitleLang(); } catch (e) { }
  /* 2026-12-24(6차) — 언어를 바꿀 때 이전 언어로 떠 있던 토스트('날씨가 개었습니다' 등)를 지운다
     2026-12-25(11차) — 사전에 있는 문구면 새 언어로 다시 띄우고, 아니면 지운다 */
  try { if (typeof toastRetranslate === 'function') toastRetranslate(); else if (typeof toastClear === 'function') toastClear(); } catch (e) { }
  try { if (typeof m9OnLangChange === 'function') m9OnLangChange(); } catch (e) { }
  /* 열려 있는 메뉴·설정 시트도 새 언어로 다시 그린다 */
  try { if (typeof modalRefreshLang === 'function') modalRefreshLang(); } catch (e) { }
}
function syncLangButtons() {
  document.querySelectorAll('[data-lang]').forEach(b => {
    b.classList.toggle('on', b.getAttribute('data-lang') === LANG);
  });
}
function initLang() {
  document.documentElement.lang = LANG;
  try { syncDocTitle(); } catch (e) { }
  try { applyAriaLang(); } catch (e) { }
  try { applyAriaLang(); } catch (e) { }
  document.querySelectorAll('[data-i18n]').forEach(el => {
    if (!el.getAttribute('data-ko')) el.setAttribute('data-ko', el.textContent);
    el.textContent = LANG === 'en' ? (el.getAttribute('data-en') || tr(el.getAttribute('data-ko'))) : el.getAttribute('data-ko');
  });
  syncLangButtons();
}
