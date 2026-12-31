/* =========================================================================
   53 — 2부 Ch4 「봉쇄」 (c4-1 ~ c4-10) — 1588년 5월 · 리스본 · 세비야 · 알렉산드리아
   · 1부 엔딩 카드의 「2부 시작」 → c4-1(at:'p2start') 이 바로 열린다.
   · 선택 분기: 봉쇄선 돌파(해전) / 보험 증권 매입 — 둘 다 세비야로 이어진다.
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

window.M9_SCENES = window.M9_SCENES || [];
window.M9_SCENES.push(
  {
    id: 'c4-1', num: '4-1', part: 2, ch: 4, at: 'p2start',
    title: { ko: '봉쇄의 바다', en: 'A Sea Under Blockade' },
    obj: { ko: '리스본에 입항해 봉쇄의 현장을 보자', en: 'Enter Lisbon and see the blockade for yourself' },
    steps: [
      { t: 'cht', ko: '2부 · 같은 바다, 다른 거울', en: 'Part Two · The Same Sea, Other Mirrors' },
      { t: 'ch', ko: 'Ch4 · 봉쇄', en: 'Ch4 · The Blockade' },
      { t: 'ti', ko: '4-1 · 봉쇄의 바다', en: '4-1 · A Sea Under Blockade' },
      { t: 'n', ko: '1588년 5월. 뱀의 계단에서 얻은 청동 열쇠와 지도 한 장을 품에 넣은 채, 「{ship}」는 크레타를 떠나 서쪽으로 돛을 올렸다.',
        en: 'May, 1588. With the bronze key of the Serpent’s Stair and a single chart in your coat, the {ship} left Crete and stood west.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님, 리스본에서 소식이 왔습니다. 항구가 막혔습니다. 배 한 척도 드나들지 못한다고 합니다.',
        en: 'Captain — word has come up from Lisbon. The port is closed. Not a ship in or out.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '막혔다고요? 누가, 무슨 권한으로 말입니까?',
        en: 'Closed? By whom — and on whose authority?' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '권한이 아니라 보험입니다. 곡물 선단이 붙잡혀 있고, 값을 매기는 쪽에서 타구스 강 어귀를 막아섰다고 합니다. 왕실도 손을 쓰지 못하고요.',
        en: 'Not authority — insurance. The grain convoys are held, and the men who set the price have sealed the mouth of the Tagus. Even the Crown does nothing.' },
      { t: 'n', ko: '지중해 서쪽, 물빛이 검다. 서쪽 하늘에는 항구 쪽으로 한 줄기 회색 연기가 희미하게 걸려 있다.',
        en: 'The western Mediterranean lies dark. Far to the west, a single grey thread of smoke hangs over the harbour.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '아버지의 거울은 하나였습니다. 나머지 여섯이 어디에 있든 — 그 전에 이 봉쇄를 직접 봐야 합니다.',
        en: 'My father had one mirror. Wherever the other six may be — first I need to see this blockade with my own eyes.' },
      { t: 'fx', fx: 'fleetmax:5|flag:p2_start|heg:iberia:anchor:+3' },
      { t: 'n', ko: '「{ship}」의 돛에 바람이 찬다. 리스본 봉쇄의 소문이 해역마다 번지고 있다. — 함대 지령이 열렸다: 기함 곁에 호위함 네 척까지 세울 수 있다.',
        en: 'Wind fills the sails of the {ship}. Word of the Lisbon blockade spreads from sea to sea. — The fleet decree is open: four escorts may now stand beside your flagship.' }
    ]
  },
  {
    id: 'c4-2', num: '4-2', part: 2, ch: 4, at: 'city:lisbon',
    title: { ko: '닫힌 항구', en: 'The Closed Port' },
    obj: { ko: '여관 「소금그릇」에서 베아트리스의 이야기를 듣자', en: 'Hear Beatriz out at the Salt Bowl' },
    steps: [
      { t: 'ti', ko: '4-2 · 닫힌 항구', en: '4-2 · The Closed Port' },
      { t: 'n', ko: '리스본. 템스의 소란과는 다른 결의 고요가 항구를 덮고 있다. 부두마다 곡물 통이 쌓여 있고, 그 위에는 「인수 거절」이라 적힌 초록빛 종이가 펄럭인다.',
        en: 'Lisbon. A quieter, heavier hush than the Thames lies over the harbour. Grain barrels are stacked on every quay, and green slips reading “Cover Refused” flutter on top of them.' },
      { t: 'n', ko: '검은 돛 세 척이 강 어귀를 막아 섰다. 돛에는 저울 없는 닻과 거울이 나란히 그려져 있다. 세관 관리들은 눈을 내리깐 채 부두 끝에만 서 있다.',
        en: 'Three black sails bar the mouth of the river. Their canvas bears a mirror and the scale-less anchor. The customs men stand at the quay’s end with their eyes lowered.' },
      { t: 's', w: '베아트리스 로부', we: 'Beatriz Lobo', r: '주모 · 「소금그릇」', re: 'Innkeeper · The Salt Bowl',
        ko: '호크 선장? 런던에서 이름을 들었어요. 여기선 큰 소리치지 마세요 — 봉쇄선 놈들이 부두마다 눈을 달고 있으니.',
        en: 'Captain Hawk? Your name reached us from London. Keep your voice down here — the blockade ships have an eye on every quay.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '저 봉쇄선은 누구의 배입니까?',
        en: 'Whose ships are those out there?' },
      { t: 's', w: '베아트리스 로부', we: 'Beatriz Lobo', r: '주모 · 「소금그릇」', re: 'Innkeeper · The Salt Bowl',
        ko: '검은 돛에 거울을 그린 배들이에요. 왕실 세관도 손을 못 대요. …여관 「소금그릇」으로 오세요. 할 얘기는 사람 없는 데서 합시다.',
        en: 'Black sails with a mirror painted on them. Royal customs won’t touch them. …Come to the Salt Bowl. We’ll talk where no one’s listening.' },
      { t: 'fx', fx: 'flag:p2_lisbon_seen|heg:iberia:anchor:+2' },
      { t: 'n', ko: '부두의 곡물 통 하나가 비어 있다. 옆의 서류철에 붙은 종이에는 — 「곡물, 전량 보류. 다음 지시까지. — 닻」.',
        en: 'One grain barrel on the quay stands empty. The slip clipped to the file beside it reads — “Grain, all held. Until further order. — Anchor”.' }
    ]
  },
  {
    id: 'c4-3', num: '4-3', part: 2, ch: 4, at: 'room:lisbon_inn',
    title: { ko: '소금그릇의 밤', en: 'A Night at the Salt Bowl' },
    obj: { ko: '리스본 교역소에서 봉쇄선의 명세를 확인하자', en: 'Check the blockade manifests at the Lisbon trade house' },
    steps: [
      { t: 'ti', ko: '4-3 · 소금그릇의 밤', en: '4-3 · A Night at the Salt Bowl' },
      { t: 'n', ko: '여관 「소금그릇」. 촛불이 낮게 타고, 베아트리스가 잔을 내려놓으며 목소리를 낮춘다.',
        en: 'The Salt Bowl. Candles burn low; Beatriz sets down a cup and lowers her voice.' },
      { t: 's', w: '베아트리스 로부', we: 'Beatriz Lobo', r: '주모 · 「소금그릇」', re: 'Innkeeper · The Salt Bowl',
        ko: '봉쇄선에 실린 게 곡물만이 아니에요. 밤마다 부두로 사람들이 사슬에 묶여 끌려와요.',
        en: 'Grain isn’t all the blockade ships carry. Every night people are dragged onto the quay in chains.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '사람을? 곡물선에?',
        en: 'People? Aboard grain ships?' },
      { t: 's', w: '베아트리스 로부', we: 'Beatriz Lobo', r: '주모 · 「소금그릇」', re: 'Innkeeper · The Salt Bowl',
        ko: '어디로 가든, 봉쇄선 창고 명세에는 그냥 「인부」라고 적혀 있어요. 교역소 누녜스가 한 달 전부터 그 종이를 따로 추려 둔다고 해요.',
        en: 'Wherever they’re bound, the blockade’s warehouse lists just say “labourers”. Nunes at the trade house says he’s been setting those sheets aside for a month.' },
      { t: 'c', ko: '어떻게 할까?', en: 'What will you do?', o: [
        { ko: '하역장의 사슬을 직접 확인한다', en: 'See the chains at the quay yourself', fx: 'clue:e1_people|test:E1-salazar:part|royal:3|flag:p2_witness' },
        { ko: '베아트리스에게 증언을 부탁한다', en: 'Ask Beatriz to give her word for the record', fx: 'clue:e1_people|flag:p2_record|fame:5' }
      ] },
      { t: 'n', ko: '베아트리스가 촛불을 손가락으로 짚어 끈다. 가게 안의 소리들이 동시에 멎는다.',
        en: 'Beatriz presses out the candle with a fingertip. Every sound in the house stops at once.' },
      { t: 's', w: '베아트리스 로부', we: 'Beatriz Lobo', r: '주모 · 「소금그릇」', re: 'Innkeeper · The Salt Bowl',
        ko: '교역소로 가세요. 누녜스가 선장님을 기다릴 거예요. …오늘 밤은 아무것도 보지 못한 걸로 해 둡시다.',
        en: 'Go to the trade house. Nunes will be waiting for you. …Tonight, we saw nothing.' }
    ]
  },
  {
    id: 'c4-4', num: '4-4', part: 2, ch: 4, at: 'room:lisbon_trade',
    title: { ko: '봉쇄선의 명세', en: 'The Blockade Manifest' },
    obj: { ko: '리스본을 떠나 봉쇄선을 마주하자', en: 'Leave Lisbon and face the blockade squadron' },
    steps: [
      { t: 'ti', ko: '4-4 · 봉쇄선의 명세', en: '4-4 · The Blockade Manifest' },
      { t: 'n', ko: '교역소 창고. 서기 누녜스가 서류 더미 사이에서 얼굴을 든다. 그의 손끝이 한 장의 종이 위에서 멈춘다.',
        en: 'The trade house warehouse. Clerk Nunes looks up from between towers of ledgers, his fingertip stopping on a single sheet.' },
      { t: 's', w: '누녜스', we: 'Nunes', r: '리스본 교역소 서기', re: 'Clerk, Lisbon trade house',
        ko: '호크 선장. 베아트리스가 말했겠지요. 이달의 봉쇄선 하역 명세입니다. 곡물 사백 섬 — 그리고 「인부 180명」.',
        en: 'Captain Hawk. Beatriz will have told you. This month’s blockade manifest: four hundred measures of grain — and “labourers, 180”.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '인부가 아니라 사람입니다.',
        en: 'Not labourers. People.' },
      { t: 's', w: '누녜스', we: 'Nunes', r: '리스본 교역소 서기', re: 'Clerk, Lisbon trade house',
        ko: '그 종이를 센 사람은 아무도 없습니다. 보험 증서에는 「화물」이라고만 적혀 있으니까요. …그런데 이달에 상회 창고 쪽에서 헐값에 풀린 증권을 사들이고 있습니다.',
        en: 'Nobody has ever counted them. On the insurance papers they’re only “cargo”. …Yet this month the guild’s warehouses have been buying up policies sold off dirt-cheap.' },
      { t: 'c', ko: '명세서를 어떻게 할까?', en: 'What will you do with the manifest?', o: [
        { ko: '사본을 몰래 베낀다', en: 'Copy it by stealth', fx: 'clue:e1_manifest|clue:e1_anchor|test:E1-helena:part|flag:p2_copy' },
        { ko: '정식으로 열람을 요청한다', en: 'Demand to read it openly', fx: 'clue:e1_manifest|clue:e1_anchor|royal:4|flag:p2_open' }
      ] },
      { t: 'n', ko: '서류 끝에 인장 하나가 찍혀 있다. 저울 없는 닻 — 그 옆에 작은 글씨로 「재지 않는 자가 값을 매긴다」.',
        en: 'One seal sits at the foot of the papers: a scale-less anchor — and beside it, in small letters, “the one who does not weigh sets the price”.' },
      { t: 'fx', fx: 'flag:p2_manifest' },
      { t: 's', w: '누녜스', we: 'Nunes', r: '리스본 교역소 서기', re: 'Clerk, Lisbon trade house',
        ko: '선장, 해협을 지나시려면 조심하세요. 봉쇄선 기함의 선장은 루카스 브란트 — 사람을 잘도 물러서게 만드는 사내입니다.',
        en: 'Captain — be careful passing the strait. The blockade flagship is commanded by Lucas Brandt, a man who knows how to make others back down.' }
    ]
  },
  {
    id: 'c4-5', num: '4-5', part: 2, ch: 4, at: 'sea', cut: 1, cg: 'p2_ch4_blockade',
    title: { ko: '봉쇄선의 기함', en: 'The Blockade Flagship' },
    obj: { ko: '세비야로 항해하자 — 곡물 중계의 실상을 찾아서', en: 'Sail for Seville — trace the grain brokerage' },
    steps: [
      { t: 'ti', ko: '4-5 · 봉쇄선의 기함', en: '4-5 · The Blockade Flagship' },
      { t: 'n', ko: '타구스 강 어귀. 검은 돛 세 장이 해협을 가로질러 늘어서 있다. 가운데 배의 돛에는 거울이 그려져 있고, 돛대 꼭대기에는 붉은 사령 깃발이 걸려 있다.',
        en: 'The mouth of the Tagus. Three black sails line the strait. The middle ship bears a mirror on her canvas and a red commander’s pennant at the masthead.' },
      { t: 's', w: '루카스 브란트', we: 'Lucas Brandt', r: '연맹 봉쇄선 사령', re: 'League blockade commander',
        ko: '「{ship}」, 호크 가문의 배로군. 이 해협은 봉쇄되었다. 화물 명세와 보험 증권을 내놓아라. 없으면 지나갈 수 없다.',
        en: 'The {ship}. A Hawk ship. This strait is under blockade. Show your manifest and your policy — or you don’t pass.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '바다가 언제부터 당신들의 것이었습니까?',
        en: 'Since when is the sea yours?' },
      { t: 's', w: '루카스 브란트', we: 'Lucas Brandt', r: '연맹 봉쇄선 사령', re: 'League blockade commander',
        ko: '바다가 아니라 위험은 우리 것이지. 오늘 이 해협을 지나려면 선택은 둘뿐이다 — 보험을 사거나, 뚫거나.',
        en: 'Not the sea — the risk is ours. To pass this strait tonight you have two choices: buy the policy, or break through.' },
      { t: 'c', ko: '어떻게 할까?', en: 'What will you do?', o: [
        { ko: '봉쇄선을 뚫는다 — 현측 일제사격!', en: 'Break the blockade — open the gunports!', fx: 'flag:p2_break' },
        { ko: '보험 증권을 산다 (700 G)', en: 'Buy the policy (700 G)', fx: 'gold:-700|flag:p2_insure|clue:e1_anchor' }
      ] },
      { t: 's', if: 'p2_break', w: '루카스 브란트', we: 'Lucas Brandt', r: '연맹 봉쇄선 사령', re: 'League blockade commander',
        ko: '…어리석은 선택이군. 좋다. 오늘 그 거울에 네 이름을 새겨 주지.',
        en: '…A foolish choice. Very well — today that mirror will carry your name.' },
      { t: 'b', kind: 'anchor_brig', if: 'p2_break' },
      { t: 'n', if: 'p2_break', ko: '포성이 걷히자 검은 돛 한 장이 물속으로 기울어졌다. 뱃머리에 간신히 매달린 이름판 — 「모로시니 곡물 상회」.',
        en: 'As the guns fall silent, one black sail heels over into the water. A nameplate still clings to her bow: “Morosini Grain Company”.' },
      { t: 'n', if: 'p2_insure', ko: '증권에 인장이 찍힌다. 거울 속에서 저울 없는 닻이 희미하게 웃는 것 같다. 브란트가 손짓 한 번으로 통로를 열어 준다.',
        en: 'The policy is stamped. Inside the mirror a scale-less anchor seems to smile. Brandt opens the channel with a flick of his hand.' },
      { t: 'fx', if: 'p2_break', fx: 'test:E1-hawk:owned|heg:iberia:crown:+5|heg:iberia:anchor:-5' },
      { t: 'fx', if: 'p2_insure', fx: 'heg:iberia:anchor:+4' },
      { t: 'n', ko: '어쨌든 물길은 열렸다. 그런데 남쪽 부두에서 베네치아 배 한 척이 돛을 올려 다가온다. 둥근 모자에 자주색 벨벳 — 사람을 값으로 매기는 눈이다.',
        en: 'Either way the channel is open. Yet from the south quay a Venetian ship makes sail and comes alongside — a round hat, violet velvet, and eyes that price a man like cargo.' }
    ]
  },
  {
    id: 'c4-6', num: '4-6', part: 2, ch: 4, at: 'sea',
    title: { ko: '로렌초의 곡물선', en: 'Lorenzo’s Grain Ship' },
    obj: { ko: '세비야로 항해하자 — 황금의 탑 아래 은 수송 사무소', en: 'Sail for Seville — the silver office below the Golden Tower' },
    steps: [
      { t: 'ti', ko: '4-6 · 로렌초의 곡물선', en: '4-6 · Lorenzo’s Grain Ship' },
      { t: 's', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 곡물 중개인', re: 'Venetian grain broker',
        ko: '로렌초 모로시니라고 하네. 방금 그 일은… 내 배에 일어난 일이지.',
        en: 'Lorenzo Morosini. What just happened… happened to my ship.' },
      { t: 's', if: 'p2_break', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 곡물 중개인', re: 'Venetian grain broker',
        ko: '자네가 부순 배는 내가 세 놓은 곡물선이었어. 그런데 웃긴 건 — 그 배는 곡물만 실은 게 아니었다는 거지.',
        en: 'The ship you broke was the grain ship I had chartered. The joke of it — she carried more than grain.' },
      { t: 's', if: 'p2_insure', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 곡물 중개인', re: 'Venetian grain broker',
        ko: '보험을 샀군. 똑똑한 선택이지. 자네가 산 증권은 내가 세 놓은 곡물선의 것이었어 — 그리고 그 배는 곡물만 싣지 않았지.',
        en: 'You bought the policy. A clever choice — it belonged to my chartered grain ship, and she carried more than grain.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '무슨 뜻입니까?',
        en: 'What do you mean?' },
      { t: 's', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 곡물 중개인', re: 'Venetian grain broker',
        ko: '곡물 중계를 살리려고 봉쇄선 쪽과 마주 앉았지. 그런데 그들이 원한 건 곡물값이 아니라 「인부」 목록이었어. 사람을 실어 나르는 장사가 곡물보다 남으니까. 나는 봉쇄를 이용했고, 그들은 나를 이용했지.',
        en: 'I sat down with the blockade to save my brokerage. What they wanted wasn’t the price of grain but a list of “labourers”. Shipping people pays better than grain. I used the blockade — and they used me.' },
      { t: 'c', ko: '로렌초를 어떻게 할까?', en: 'How do you answer Lorenzo?', o: [
        { ko: '증언을 달라고 요구한다', en: 'Demand his testimony', fx: 'test:E1-lorenzo:part|flag:p2_lorenzo_demand' },
        { ko: '세비야의 곡물 중계를 거래로 받아낸다', en: 'Bargain for his Seville brokerage', fx: 'test:E1-lorenzo:part|gold:400|flag:p2_lorenzo_deal' }
      ] },
      { t: 'fx', if: 'p2_insure', fx: 'test:E1-hawk:owned' },
      { t: 's', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 곡물 중개인', re: 'Venetian grain broker',
        ko: '…세비야로 가게. 황금의 탑 아래, 은 수송 사무소 서기 오초아가 곡물 청산 서류를 쥐고 있지. 거기까지 가면 내 증언을 해 주겠네.',
        en: '…Go to Seville. Below the Golden Tower, the clerk Ochoa at the silver office keeps the grain clearing papers. Come that far and I’ll give you my testimony.' },
      { t: 'n', ko: '로렌초의 배가 남쪽으로 돌아간다. 뱃전에 매달린 부서진 통 하나에서 밀이 쏟아져 내린다.',
        en: 'Lorenzo’s ship turns south. From one broken barrel lashed to her rail, wheat spills into the sea.' }
    ]
  },
  {
    id: 'c4-7', num: '4-7', part: 2, ch: 4, at: 'city:seville',
    title: { ko: '황금의 탑 아래', en: 'Below the Golden Tower' },
    obj: { ko: '알렉산드리아로 항해하자 — 곡물 청산항', en: 'Sail for Alexandria — the grain clearing port' },
    steps: [
      { t: 'ti', ko: '4-7 · 황금의 탑 아래', en: '4-7 · Below the Golden Tower' },
      { t: 'n', ko: '세비야. 과달키비르 강 위로 황금의 탑이 붉게 서 있다. 은 수송 사무소의 문 앞에 사람들이 줄을 서 있고, 그 줄 끝에는 곡물 중계인들의 마차가 늘어서 있다.',
        en: 'Seville. The Golden Tower stands red above the Guadalquivir. A queue waits at the silver office door, and at its end a rank of grain brokers’ carts.' },
      { t: 's', w: '오초아', we: 'Ochoa', r: '은 수송 사무소 서기', re: 'Clerk, silver office',
        ko: '호크 선장. 모로시니가 전갈을 보냈군요. …보십시오. 이달의 곡물 청산 계약서입니다. 봉쇄가 풀리기 전에 알렉산드리아에서 곡물을 청산한다.',
        en: 'Captain Hawk. Morosini sent word. …Look here. This month’s grain clearing contract: grain to be cleared at Alexandria before the blockade lifts.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '봉쇄로 곡물값이 올랐는데, 청산은 알렉산드리아에서 벌어집니까?',
        en: 'The blockade drives grain prices up — yet the clearing is done at Alexandria.' },
      { t: 's', w: '오초아', we: 'Ochoa', r: '은 수송 사무소 서기', re: 'Clerk, silver office',
        ko: '누가 사고 누가 파는지는 계약서에 없습니다. 다만 청산이 끝나면 값이 다시 내려가고, 그 손실은 고스란히 보험료를 낸 쪽이 떠안게 되지요. 그리고… 북쪽 식민지에서 대구 값을 흔들어 식량 밀수에 손을 댄 선장 이야기가 이 편지에 적혀 있군요.',
        en: 'The contract names neither buyer nor seller. Only this: when the clearing ends, prices fall again, and the loss lands squarely on those who paid the premium. And… this letter also tells of a captain in the northern colonies who doctored the cod price and turned to food smuggling.' },
      { t: 'fx', fx: 'clue:e1_clearing|test:E1-reed:part|heg:iberia:crown:+2' },
      { t: 'n', ko: '사무소 벽, 은괴 대장 옆에 작은 종이 하나가 압정으로 박혀 있다. 「화약 — 동방행 화물 명세 발췌」. 알렉산드리아의 청산항과 이어져 있다.',
        en: 'Beside the great silver ledger on the office wall, a small slip is pinned: “Powder — extract from an eastward manifest.” A thread runs from it to the Alexandria clearing.' },
      { t: 's', w: '오초아', we: 'Ochoa', r: '은 수송 사무소 서기', re: 'Clerk, silver office',
        ko: '알렉산드리아로 가십시오. 곡물 창고 지구 여관 「나일의 잔」의 주모 자이나브가 청산 계약서 원본이 어디 있는지 알고 있소.',
        en: 'Go to Alexandria. Zainab, keeper of The Nile’s Cup by the grain warehouses, knows where the original clearing contract is kept.' }
    ]
  },
  {
    id: 'c4-8', num: '4-8', part: 2, ch: 4, at: 'city:alexandria',
    title: { ko: '곡물 청산항', en: 'The Grain Clearing Port' },
    obj: { ko: '알렉산드리아 교역소에서 청산 서류를 보자', en: 'See the clearing papers at the Alexandria trade house' },
    steps: [
      { t: 'ti', ko: '4-8 · 곡물 청산항', en: '4-8 · The Grain Clearing Port' },
      { t: 'n', ko: '알렉산드리아. 파로스 등대가 안개 너머로 번쩍인다. 곡물 창고 지구의 큰 창고들이 죄다 자물쇠가 걸려 있고, 자물쇠마다 저울 없는 닻의 봉인이 붙어 있다.',
        en: 'Alexandria. The Pharos blinks beyond the haze. Every great granary in the warehouse quarter is locked, and on each lock sits the seal of the scale-less anchor.' },
      { t: 's', w: '자이나브 사이드', we: 'Zainab Sayed', r: '주모 · 「나일의 잔」', re: 'Innkeeper · The Nile’s Cup',
        ko: '호크 선장이라고요? 세비야에서 전갈이 왔어요. …창고는 연맹 지부가 봉해 버렸어요. 곡물은 안에 그대로 있는데, 열 수 있는 사람이 아무도 없지요.',
        en: 'Captain Hawk? Word came from Seville. …The League branch has sealed the granaries. The grain is in there, but no one here may open them.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '창고가 아니라 계약서를 보면 되겠군요.',
        en: 'Then I’ll look at the contract, not the warehouse.' },
      { t: 's', w: '자이나브 사이드', we: 'Zainab Sayed', r: '주모 · 「나일의 잔」', re: 'Innkeeper · The Nile’s Cup',
        ko: '교역소에 원본이 있어요. 청산인이 누구인지도 거기 적혀 있겠지요. …조심하세요. 오늘 아침에도 검은 옷을 입은 서기가 그 서류를 찾아왔어요.',
        en: 'The original is at the trade house. It will name the clearing agent too. …Be careful. This morning a clerk in black came asking for those very papers.' }
    ]
  },
  {
    id: 'c4-9', num: '4-9', part: 2, ch: 4, at: 'room:alexandria_trade',
    title: { ko: '청산의 서류', en: 'The Clearing Papers' },
    obj: { ko: '배로 돌아가 동쪽 바다로 — 여름이 다가온다', en: 'Back to the ship and east — summer comes on' },
    steps: [
      { t: 'ti', ko: '4-9 · 청산의 서류', en: '4-9 · The Clearing Papers' },
      { t: 'n', ko: '교역소의 서류실. 청산 계약서 끝에 서명이 하나 찍혀 있다 — 「아녜스 뒤부아, 수리사」. 잉크가 다른 서류보다 유난히 푸르다.',
        en: 'The trade house paper room. One signature sits at the foot of the clearing contract — “Agnès Dubois, actuary”. Her ink is a deeper blue than any other line on the page.' },
      { t: 's', w: '교역소 서기', we: 'Trade house clerk', r: '알렉산드리아 교역소', re: 'Alexandria trade house',
        ko: '수리사란… 손해가 얼마나 날지 미리 셈하는 사람이지요. 이 서류에는 「청산은 봉쇄가 풀리는 날에. 손실은 보험료를 낸 자에게」라고 적혀 있습니다.',
        en: 'An actuary is… someone who works out in advance how much will be lost. This paper reads: “Clearing on the day the blockade lifts. The loss to fall on those who paid the premium.”' },
      { t: 'c', ko: '어떻게 할까?', en: 'What will you do?', o: [
        { ko: '계약서 사본을 빼낸다', en: 'Take a copy of the contract', fx: 'clue:e1_actuary|test:E1-doyun:part|flag:p2_alex_copy' },
        { ko: '청산인 자리를 제안받아 본다', en: 'Let them offer you the clearing seat', fx: 'clue:e1_actuary|gold:300|flag:p2_alex_seat' }
      ] },
      { t: 'n', ko: '서류철 한가운데에 동방으로 가는 화약 명세 발췌가 끼워져 있다. 조선으로 갈 화약 — 그리고 상관의 이름. 세비야에서 본 쪽지와 같은 필체다.',
        en: 'Tucked into the file is the eastward powder extract. Powder bound for Joseon — and an officer’s name. Same hand as the note in Seville.' },
      { t: 'fx', fx: 'heg:iberia:anchor:-2|heg:med:grey:+2|flag:p2_clearing_seen' },
      { t: 's', w: '교역소 서기', we: 'Trade house clerk', r: '알렉산드리아 교역소', re: 'Alexandria trade house',
        ko: '선장님, 다음 달이면 이 바다는 폭풍의 계절입니다. 남쪽으로 가시려거든 서두르세요. 희망봉 쪽으로 보험 걸린 선단이 간다는 소문도 벌써 돌고 있소.',
        en: 'Captain, next month the storm season is upon us. If you mean to go south, make haste. Word already runs of an insured convoy bound round the Cape.' }
    ]
  },
  {
    id: 'c4-10', num: '4-10', part: 2, ch: 4, at: 'sea',
    title: { ko: '여름의 소문', en: 'A Summer Rumour' },
    obj: { ko: '엘미나에 들러 남쪽 항로를 정하자', en: 'Call at Elmina and set your course south' },
    steps: [
      { t: 'ti', ko: '4-10 · 여름의 소문', en: '4-10 · A Summer Rumour' },
      { t: 'n', ko: '알렉산드리아를 떠난 배가 지중해의 빛을 뒤로한다. 날짜가 7월을 넘기고, 항구마다 봉쇄와 곡물 이야기로 시끄럽다.',
        en: 'The ship leaves Alexandria and puts the Mediterranean light astern. The calendar turns past July, and every port is loud with blockade and grain.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님, 리스본에서 들은 이야기가 맞다면 — 똑같은 인장을 단 배들이 희망봉으로 간대요. 보험 걸린 선단 네 척이 8월에 그 바다를 지난다고 합니다.',
        en: 'Captain — if the talk in Lisbon was true, ships with that same seal are bound for the Cape. Four insured vessels are to round it in August.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '봉쇄 때와 같은 인장이라… 그렇다면 희망봉에서 무슨 일이 벌어지는지 직접 봐야겠군요.',
        en: 'The same seal as the blockade. Then we had better see for ourselves what they mean to do at the Cape.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '남쪽으로 가려면 엘미나에 들러 물과 식량을 채우는 게 좋습니다. 황금해안 성채, 별의 제단이 있는 항구지요.',
        en: 'Going south, we should call at Elmina for water and stores. A castle on the Gold Coast — and a port with the Altar of Stars.' },
      { t: 'fx', fx: 'flag:p2_ch4_done|p2news:봉쇄된 리스본을 거쳐 알렉산드리아 청산 계약서가 세상에 나왔다|The Alexandria clearing contract has come to light by way of blockaded Lisbon' }
    ]
  }
);
