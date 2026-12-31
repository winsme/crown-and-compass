/* =========================================================================
   55 — 2부 Ch6 「닻의 이름」 (c6-1 ~ c6-9) + 후일담 (c6-10) — 1588년 겨울 · 카파 · 이스탄불 · 베네치아
   · 세 증언(봉쇄·유실·아버지의 수법)이 맞물려 「검은 닻 연맹」이라는 이름에 도달한다.
   · 마르턴 호프만와의 첫 직접 대면 — 가입 제안(분기) / 거절·공표 → 기함 「검은 닻」과의 보스전.
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

window.M9_SCENES = window.M9_SCENES || [];
window.M9_SCENES.push(
  {
    id: 'c6-1', num: '6-1', part: 2, ch: 6, at: 'city:kaffa',
    title: { ko: '흑해의 성벽 항구', en: 'The Walled Port on the Black Sea' },
    obj: { ko: '「성벽 여관」에서 케말을 만나자', en: 'Find Kemal at the Wall Inn' },
    steps: [
      { t: 'ch', ko: 'Ch6 · 닻의 이름', en: 'Ch6 · The Anchor’s Name' },
      { t: 'ti', ko: '6-1 · 흑해의 성벽 항구', en: '6-1 · The Walled Port on the Black Sea' },
      { t: 'n', ko: '1588년 겨울. 카파. 제노바 사람들이 쌓은 성벽이 검은 바다를 등지고 서 있다. 성벽 아래 밀수 부두에는 깃 없는 배들이 밤낮없이 드나들고, 창고마다 저울 없는 닻의 봉인이 찍혀 있다.',
        en: 'Winter, 1588. Kaffa. The walls the Genoese raised stand with the Black Sea at their back. Below them flagless ships come and go at the smuggling quay by day and night, and every warehouse door carries the seal of the scale-less anchor.' },
      { t: 's', w: '케말', we: 'Kemal', r: '성벽 여관 주인 · 밀수 부두', re: 'Wall Inn keeper · smuggling quay',
        ko: '호크 선장. 잔지바르에서 전갈이 왔소. 장부를 챙겨 왔다더군. 여기까지 오다니 — 대단한 고집이오.',
        en: 'Captain Hawk. Word came from Zanzibar that you took the ledger. And you came all this way — remarkable persistence.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '이 부두에서 검은 돛 배들이 무엇을 나릅니까?',
        en: 'What do the black-sailed ships carry out of this quay?' },
      { t: 's', w: '케말', we: 'Kemal', r: '성벽 여관 주인 · 밀수 부두', re: 'Wall Inn keeper · smuggling quay',
        ko: '사람, 곡물, 화약… 값이 되는 것이면 다. 하지만 나는 장부를 넘기는 장사만 하오. 여관으로 오시오. 찾는 이름이 거기 있으니.',
        en: 'People, grain, powder… whatever fetches a price. But I deal in one thing only: passing ledgers on. Come to the inn. The name you’re looking for is there.' }
    ]
  },
  {
    id: 'c6-2', num: '6-2', part: 2, ch: 6, at: 'room:kaffa_inn',
    title: { ko: '닻의 이름', en: 'The Anchor’s Name' },
    obj: { ko: '이스탄불로 항해하자 — 왕실 사절의 부름', en: 'Sail for Istanbul — a royal envoy is asking for you' },
    steps: [
      { t: 'ti', ko: '6-2 · 닻의 이름', en: '6-2 · The Anchor’s Name' },
      { t: 'n', ko: '「성벽 여관」. 벽난로 옆 낡은 탁자 위에 장부 세 권이 펼쳐져 있다 — 봉쇄의 명세, 희망봉의 사본 장부, 그리고 1부에서 건진 반쪽 약관.',
        en: 'The Wall Inn. On an old table by the hearth three ledgers lie open — the blockade manifest, the Cape copy ledger, and the half clause you brought out of Part One.' },
      { t: 's', w: '케말', we: 'Kemal', r: '성벽 여관 주인 · 밀수 부두', re: 'Wall Inn keeper · smuggling quay',
        ko: '보시오. 세 문서의 인장이 모두 같소. 저울 없는 닻. 동료들은 스스로를 「닻지기」라 부르고, 밖에서는 「검은 닻 연맹」이라 하지. 보험과 신용 — 바다의 위험 그 자체를 사고파는 자들이오.',
        en: 'Look. All three papers bear the same seal: a scale-less anchor. Among themselves they call themselves the Anchor-keepers; outside, men say the Black Anchor League. Insurance and credit — they buy and sell the risk of the sea itself.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '검은 닻 연맹 — 이제 그 이름을 드러낼 때가 된 것 같군요.',
        en: 'The Black Anchor League — time that name came out into the open.' },
      { t: 's', w: '케말', we: 'Kemal', r: '성벽 여관 주인 · 밀수 부두', re: 'Wall Inn keeper · smuggling quay',
        ko: '하지만 조심하시오. 그 이름을 부르는 자는 이미 그들의 셈에 들어 있소. 집행이사 마르턴 호프만 — 이 겨울 이 부두로 온다는 소문이 있소.',
        en: 'But be careful. Whoever speaks that name is already in their arithmetic. Maarten Hofman, their executive director — word says he is coming to this quay this winter.' },
      { t: 'c', ko: '케말에게 어떻게 할까?', en: 'What will you do with Kemal?', o: [
        { ko: '장부 세 권의 사본을 산다 (400 G)', en: 'Buy copies of all three (400 G)', fx: 'gold:-400|clue:c6_name|flag:p2_yusuf_buy' },
        { ko: '케말의 신뢰를 얻어 함께 나누겠다고 말한다', en: 'Win Kemal’s trust and promise to share', fx: 'clue:c6_name|fame:5|flag:p2_yusuf_friend' }
      ] },
      { t: 'fx', fx: 'flag:p2_name_known|heg:africa:anchor:-2' },
      { t: 's', w: '케말', we: 'Kemal', r: '성벽 여관 주인 · 밀수 부두', re: 'Wall Inn keeper · smuggling quay',
        ko: '이스탄불에 왕실 사절이 와 있소. 자네를 찾더군. 가 보시오 — 사절의 서류가 이 겨울의 판을 바꿀 테니.',
        en: 'There is a royal envoy in Istanbul asking for you. Go to him — the envoy’s papers will change this winter’s game.' }
    ]
  },
  {
    id: 'c6-3', num: '6-3', part: 2, ch: 6, at: 'city:istanbul',
    title: { ko: '사절의 부탁', en: 'The Envoy’s Errand' },
    obj: { ko: '베네치아로 항해하자 — 물 위의 등불', en: 'Sail for Venice — lantern on the water' },
    steps: [
      { t: 'ti', ko: '6-3 · 사절의 부탁', en: '6-3 · The Envoy’s Errand' },
      { t: 'n', ko: '이스탄불. 금각만의 종소리와 대바자르의 인파 사이로, 영국 사절의 마차가 은행 거리 끝에 멈춰 있다. 마차에서 내린 사내 — 윌리엄 윈덤의 얼굴이다.',
        en: 'Istanbul. Through the bells of the Golden Horn and the press of the Grand Bazaar, an English envoy’s carriage stops at the end of the bankers’ street. The man who steps down is William Wyndham.' },
      { t: 's', w: '윌리엄 윈덤', we: 'William Wyndham', r: '여왕의 사절', re: 'Envoy of the Queen',
        ko: '호크 선장. 화이트홀에서 뵌 얼굴이군. 지금은 여왕 폐하의 사절로 오스만에 와 있소. …베네치아로 밀서를 하나 가져가야 하는데, 내 배는 이 항구에 붙잡혀 있소.',
        en: 'Captain Hawk. A face I remember from Whitehall. I am here as Her Majesty’s envoy to the Porte. …I must get a sealed letter to Venice, and my ship is held in this harbour.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '무슨 내용의 밀서입니까?',
        en: 'What does the letter say?' },
      { t: 's', w: '윌리엄 윈덤', we: 'William Wyndham', r: '여왕의 사절', re: 'Envoy of the Queen',
        ko: '왕실이 보험과 창고의 주인을 조사하기로 했소. 베네치아 상회에 있는 그들의 장부와, 수리사라 불리는 여자의 명단을 가져와야 하지. 자네가 그 이름을 쫓고 있다는 말을 들었소.',
        en: 'The Crown has resolved to look into who owns the insurance and the warehouses. Their ledgers at the Venetian guild, and the list of a woman they call the actuary, must be brought back. I hear you’re already hunting that name.' },
      { t: 'c', ko: '어떻게 할까?', en: 'What will you do?', o: [
        { ko: '사절의 밀서를 거둔다', en: 'Take the envoy’s sealed letter', fx: 'royal:8|flag:p2_envoy|flag:p2_letter' },
        { ko: '밀서는 사양하고 사절을 함께 가자고 청한다', en: 'Decline the letter, but ask him to come along', fx: 'fame:5|flag:p2_envoy_free' }
      ] },
      { t: 's', w: '윌리엄 윈덤', we: 'William Wyndham', r: '여왕의 사절', re: 'Envoy of the Queen',
        ko: '베네치아에 닿거든 상회에 가 보시오. 「물 위의 등불」의 주인도 당신을 도울 것이오. …한 가지만 기억하시오 — 그들은 계산을 두려워하지 않소. 계산이 틀어지는 것을 두려워할 뿐이지.',
        en: 'When you reach Venice, go to the guild. The keeper of the Lantern on the Water will help you too. …One thing to remember: they do not fear arithmetic. They fear arithmetic that comes out wrong.' }
    ]
  },
  {
    id: 'c6-4', num: '6-4', part: 2, ch: 6, at: 'city:venice',
    title: { ko: '물 위의 등불', en: 'Lantern on the Water' },
    obj: { ko: '베네치아 상회로 가자 — 수리사의 계산', en: 'Go to the Venetian guild — the actuary’s reckoning' },
    steps: [
      { t: 'ti', ko: '6-4 · 물 위의 등불', en: '6-4 · Lantern on the Water' },
      { t: 'n', ko: '베네치아. 대운하의 물 위로 등불이 흔들리고, 아르세날레의 망치 소리가 밤 늦게까지 멎지 않는다. 곤돌라 하나가 다리 밑에서 다가온다 — 자주색 벨벳의 로렌초 모로시니.',
        en: 'Venice. Lanterns sway on the Grand Canal, and the hammers of the Arsenale do not stop till late. A gondola slides out from under a bridge — Lorenzo Morosini in violet velvet.' },
      { t: 's', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 책략가', re: 'Venetian schemer',
        ko: '호크. 희망봉의 장부를 갖고 왔다지. 나도 한몫 끼워 주게. 모로시니 가문의 이름 — 내 이름을 되찾아 주면 상회의 수리사 명단을 넘기겠네.',
        en: 'Hawk. They say you carry the Cape ledger. Cut me a share. Restore the name of Morosini — my name — and I’ll hand you the guild’s list of actuaries.' },
      { t: 'c', ko: '로렌초의 제안을 어떻게 할까?', en: 'How do you answer Lorenzo?', o: [
        { ko: '이름을 되찾아 주겠다고 약속하고 거래한다', en: 'Promise to restore his name and deal', fx: 'flag:p2_lorenzo_pact|test:E2-lorenzo:owned' },
        { ko: '약속 대신 유언장의 진실을 그대로 알려 준다', en: 'No promises — tell him the truth in the will', fx: 'fame:5|test:E2-lorenzo:owned|flag:p2_lorenzo_truth' }
      ] },
      { t: 's', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 책략가', re: 'Venetian schemer',
        ko: '상회로 가게. 수리사가 기다리고 있지. 그 여자는 배가 언제 가라앉을지까지 미리 셈해 두는 여자야. …내 말을 기억하게. 그 여자 앞에서는 숫자를 흔들어야 하네.',
        en: 'Go to the guild. The actuary waits. She calculates down to the day a ship will sink. …Mark me: before her, you must shake the numbers.' },
      { t: 'fx', fx: 'flag:p2_venice_seen' }
    ]
  },
  {
    id: 'c6-5', num: '6-5', part: 2, ch: 6, at: 'room:venice_guild',
    title: { ko: '수리사의 계산', en: 'The Actuary’s Reckoning' },
    obj: { ko: '베네치아를 떠나 흑해로 항해하자', en: 'Leave Venice and sail for the Black Sea' },
    steps: [
      { t: 'ti', ko: '6-5 · 수리사의 계산', en: '6-5 · The Actuary’s Reckoning' },
      { t: 'n', ko: '베네치아 상회. 긴 탁자 끝에 검은 옷의 여인이 앉아 있다. 손끝이 장부의 숫자 위를 쓸고 지나간다. 그녀가 고개를 들지 않은 채 말한다.',
        en: 'The Venetian guild. At the end of a long table sits a woman in black, her fingertips sweeping over columns of figures. She speaks without looking up.' },
      { t: 's', w: '아녜스 뒤부아', we: 'Agnès Dubois', r: '수리사 · 검은 닻 연맹', re: 'Actuary · Black Anchor League',
        ko: '호크 선장. 당신의 배는 수리 등급 열둘입니다. 선체 두께, 돛의 나이, 선원의 품삯 — 모두 숫자로 적혀 있지요. 바다는 확률입니다. 우리는 그 확률을 미리 사 둡니다.',
        en: 'Captain Hawk. Your ship is actuary grade twelve. Hull thickness, age of sails, crew wages — all set down as numbers. The sea is probability. We buy probability in advance.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '아버지의 배도 그렇게 계산하셨습니까?',
        en: 'Did you calculate my father’s ship the same way?' },
      { t: 's', w: '아녜스 뒤부아', we: 'Agnès Dubois', r: '수리사 · 검은 닻 연맹', re: 'Actuary · Black Anchor League',
        ko: '…리처드 호크는 계산 밖이었지요. 그는 보험을 들어 달라고 하지 않았습니다. 증서를 들고 왔어요. 그래서 그 배는 손실이 아니라 — 지워야 할 숫자가 되었습니다.',
        en: '…Richard Hawk was outside the arithmetic. He did not ask for cover. He came carrying a deed. So his ship was not a loss — it became a number to be erased.' },
      { t: 'c', ko: '수리사에게 어떻게 할까?', en: 'How do you answer the actuary?', o: [
        { ko: '그녀의 계산을 받아들여 명단을 받아 낸다', en: 'Accept her arithmetic and take the list', fx: 'clue:c6_actuary|flag:p2_agnes_deal' },
        { ko: '계산이 틀렸음을 증명하겠다고 선언한다', en: 'Declare that her arithmetic will be proved wrong', fx: 'clue:c6_actuary|fame:6|flag:p2_agnes_defy' }
      ] },
      { t: 'fx', fx: 'heg:med:anchor:-2|heg:med:grey:+2|flag:p2_agnes' },
      { t: 's', w: '아녜스 뒤부아', we: 'Agnès Dubois', r: '수리사 · 검은 닻 연맹', re: 'Actuary · Black Anchor League',
        ko: '집행이사가 당신을 부릅니다. 카파의 밀수 부두에서. …가 보시죠. 당신의 숫자가 아직 얼마나 남았는지 직접 확인해 보시도록.',
        en: 'The director calls for you. At the smuggling quay in Kaffa. …Go. See how much of your number is left.' }
    ]
  },
  {
    id: 'c6-6', num: '6-6', part: 2, ch: 6, at: 'sea',
    title: { ko: '검은 닻의 추격', en: 'Chased by the Black Anchor' },
    obj: { ko: '흑해 카파로 항해하자', en: 'Sail for Kaffa on the Black Sea' },
    steps: [
      { t: 'ti', ko: '6-6 · 검은 닻의 추격', en: '6-6 · Chased by the Black Anchor' },
      { t: 'n', ko: '베네치아를 떠난 배가 아드리아 해를 빠져나간다. 저녁 무렵, 뒤에서 검은 돛 두 장이 빠르게 따라붙는다. 돛에는 저울 없는 닻이 그려져 있다 — 연맹의 호위 갤리온이다.',
        en: 'Out of Venice and clear of the Adriatic. Towards evening two black sails run up fast astern — the scale-less anchor on their canvas. A League escort galleon.' },
      { t: 's', w: '연맹 호위선 선장', we: 'League escort captain', r: '검은 닻 연맹', re: 'Black Anchor League',
        ko: '호크. 수리사의 계산서가 아직 청구되지 않았지. 오늘 받으러 왔다.',
        en: 'Hawk. The actuary’s invoice has not been collected yet. We have come to collect today.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '계산서라면 제가 직접 갚겠습니다. 현측을 여십시오!',
        en: 'Then I will pay the invoice myself. Open the gunports!' },
      { t: 'b', kind: 'anchor_galleon' },
      { t: 'n', ko: '검은 돛 한 장이 물속으로 기울어졌다. 남은 한 척도 돛을 내리고 멀어진다. 바다가 조용해지자, 멀리서 작은 돛단배 하나가 이쪽으로 다가온다.',
        en: 'One black sail heels over into the water. The other strikes her canvas and falls away. As the sea falls quiet, a small single-masted boat comes towards you from afar.' },
      { t: 'fx', fx: 'flag:p2_escort_beaten|heg:med:crown:+4|heg:med:anchor:-4' }
    ]
  },
  {
    id: 'c6-7', num: '6-7', part: 2, ch: 6, at: 'sea',
    title: { ko: '검은 닻의 초대장', en: 'An Invitation under the Black Anchor' },
    obj: { ko: '카파로 항해하자 — 밀수 부두의 대면', en: 'Sail for Kaffa — the meeting at the smuggling quay' },
    steps: [
      { t: 'ti', ko: '6-7 · 검은 닻의 초대장', en: '6-7 · An Invitation under the Black Anchor' },
      { t: 'n', ko: '작은 배가 뱃전에 닿는다. 사내가 봉랍을 찍은 편지를 올려 보낸다. 봉랍은 검은 밀랍 — 저울 없는 닻.',
        en: 'The small boat comes alongside. A man holds up a letter sealed in black wax — a scale-less anchor.' },
      { t: 's', w: '마르턴 호프만', we: 'Maarten Hofman', r: '검은 닻 연맹 집행이사', re: 'Director · Black Anchor',
        ko: '「호크 선장에게. 당신 아버지와 한 번 앉았던 자리에 당신을 초대하오. 카파 밀수 부두, 겨울이 깊기 전에. — 마르턴 호프만」',
        en: '“To Captain Hawk. I invite you to the seat where I once sat with your father. Kaffa smuggling quay, before the winter deepens. — Maarten Hofman.”' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님, 함정일 수 있습니다. …하지만 저 사내는 아버님과 만난 적이 있다고 했습니다. 가 봐야 합니다.',
        en: 'Captain, it may be a trap. …But the man says he met your father. We have to go.' },
      { t: 'fx', fx: 'flag:p2_invited' }
    ]
  },
  {
    id: 'c6-8', num: '6-8', part: 2, ch: 6, at: 'city:kaffa', cut: 1, cg: 'p2_ch6_blackanchor',
    title: { ko: '밀수 부두의 대면', en: 'The Meeting at the Smuggling Quay' },
    obj: { ko: '바다로 나가 닻의 이름을 부르자', en: 'Put out to sea and speak the anchor’s name' },
    steps: [
      { t: 'ti', ko: '6-8 · 밀수 부두의 대면', en: '6-8 · The Meeting at the Smuggling Quay' },
      { t: 'n', ko: '카파 밀수 부두. 검은 외투의 사내가 창고 불빛 아래 서 있다. 웃는 얼굴의 채권자 — 마르턴 호프만. 그 뒤로 저울 없는 닻을 단 기함 한 척이 정박해 있다.',
        en: 'The smuggling quay at Kaffa. A man in a black coat stands under a warehouse lamp — Maarten Hofman, the creditor with a smiling face. Behind him lies a flagship bearing the scale-less anchor.' },
      { t: 's', w: '마르턴 호프만', we: 'Maarten Hofman', r: '검은 닻 연맹 집행이사', re: 'Director · Black Anchor',
        ko: '호크 선장. 드디어 얼굴을 보는군. 아버지와는 서류로만 이야기했지. …좋은 분이었소. 다만 계산을 거부했을 뿐.',
        en: 'Captain Hawk. At last, face to face. Your father and I spoke only on paper. …He was a fine man. He merely refused to count.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '아버지의 배를 가라앉힌 것은 당신들입니까?',
        en: 'Was it you who sank my father’s ship?' },
      { t: 's', w: '마르턴 호프만', we: 'Maarten Hofman', r: '검은 닻 연맹 집행이사', re: 'Director · Black Anchor',
        ko: '바다는 배를 가라앉히지. 우리는 계산만 했소. …제안하지. 우리와 함께 앉으시오. 봉쇄도 유실도 당신 손으로 계산하게 해 주겠소. 거절한다면 — 당신 배도 계산서 한 줄로 남을 뿐.',
        en: 'The sea sinks ships. We only did the arithmetic. …An offer: sit with us. Blockades and losses you would reckon with your own hand. Refuse, and your ship becomes one line on an invoice.' },
      { t: 'c', ko: '어떻게 답할까?', en: 'How do you answer?', o: [
        { ko: '연맹에 가입한다 — 계산석에 앉는다', en: 'Join the League — take a seat at the reckoning', fx: 'flag:p2_choose_join|gold:12000|fame:20|heg:med:anchor:+6|heg:iberia:anchor:+4|test:E2-hawk:owned' },
        { ko: '거절한다 — 내 배는 내가 계산한다', en: 'Refuse — I count my own ship', fx: 'flag:p2_choose_refuse|flag:p2_fight|royal:10|fame:15' },
        { ko: '증언을 세상에 공개하겠다고 선언한다', en: 'Declare that you will publish the testimony', fx: 'flag:p2_choose_expose|flag:p2_fight|fame:25|heg:med:grey:+4|heg:iberia:anchor:-4|heg:africa:anchor:-4' }
      ] },
      { t: 's', if: 'p2_choose_join', w: '마르턴 호프만', we: 'Maarten Hofman', r: '검은 닻 연맹 집행이사', re: 'Director · Black Anchor',
        ko: '현명한 선택이오. 당신 자리는 비어 있었지. …이제 바다의 위험이 당신 원장에 적히겠소.',
        en: 'A wise choice. Your seat at the reckoning stood empty. …Now the risk of the sea will be written in your ledger.' },
      { t: 'n', if: 'p2_choose_join', ko: '마르턴이 금화 자루와 봉랍을 건넨다. 봉랍에는 저울 없는 닻. 손에 쥐자 차갑다 — 아버지의 거울과 같은 차가움이다.',
        en: 'Maarten hands over a purse of gold and a seal — the scale-less anchor. It is cold in your palm, the same cold as your father’s mirror.' },
      { t: 's', if: 'p2_fight', w: '마르턴 호프만', we: 'Maarten Hofman', r: '검은 닻 연맹 집행이사', re: 'Director · Black Anchor',
        ko: '…아쉽군. 아버지와 똑같은 대답이오. 그렇다면 계산대로 하지. — 「검은 닻」, 돛을 올려라.',
        en: '…A pity. The very answer your father gave. Then let us do it by the numbers. — “Black Anchor”, make sail.' },
      { t: 'b', kind: 'blackanchor', if: 'p2_fight' },
      { t: 'n', if: 'p2_fight', ko: '포성이 멎었다. 검은 돛의 기함이 비스듬히 기울어 물속으로 가라앉는다. 마르턴은 작은 배에 올라 성벽 쪽 그늘로 사라졌다 — 그러나 그의 「검은 닻」은 바다 밑에 남았다.',
        en: 'The guns fall silent. The black flagship heels over and slides under. Maarten has taken a small boat into the shadow of the walls — but his “Black Anchor” remains on the seabed.' },
      /* 1.1.29 (#55) — "배가 갑자기 생긴다" 정합성: 기함은 침몰했고, 함께 정박해 있던 연맹 호위 프리깃(6-6 아드리아 해에서 도망친 그 호위선)을 나포해 함대에 붙인다 */
      { t: 'n', if: 'p2_fight', ko: '밀수 부두에 함께 정박해 있던 검은 돛의 호위 프리깃 한 척 — 아드리아 해에서 도망치던 그 연맹 호위선 — 이 그제야 소제를 감고 돛을 내렸다. 마르턴의 기함이 바다 밑으로 사라진 자리, 나포한 호위 프리깃에는 우리 깃발이 올라간다.',
        en: 'A black-sailed escort frigate moored beside the smuggling quay — the very League escort that slipped away in the Adriatic — finally strikes her colours and lowers her canvas. Where Maarten’s flagship went down, the captured escort now flies our colours.' },
      { t: 'fx', if: 'p2_fight', fx: 'gold:3000|fame:30|ship:frigate|heg:med:crown:+5|heg:med:anchor:-5' },
      { t: 'fx', if: 'p2_choose_expose', fx: 'flag:p2_exposed|test:E2-hawk:owned|test:E1-hawk:owned' },
      { t: 'fx', fx: 'flag:p2_ch6_done|p2news:카파 밀수 부두에서 검은 닻 연맹의 이름이 세상에 드러났다|The Black Anchor League’s name is spoken aloud at the Kaffa smuggling quay' }
    ]
  },
  {
    id: 'c6-9', num: '6-9', part: 2, ch: 6, at: 'sea',
    title: { ko: '닻의 이름을 부르다', en: 'Calling the Anchor by Its Name' },
    obj: { ko: '닻의 이름을 부르다 — 2부의 마지막 항로', en: 'Call the anchor by its name — the last course of Part Two' },
    steps: [
      { t: 'ti', ko: '6-9 · 닻의 이름을 부르다', en: '6-9 · Calling the Anchor by Its Name' },
      { t: 'n', ko: '카파를 떠난 배가 흑해의 물결 위에 있다. 저울 없는 닻 — 이제 그 이름을 안다. 검은 닻 연맹. 바다의 위험을 사고팔던 자들.',
        en: 'Out of Kaffa, the ship rides the Black Sea swell. The scale-less anchor — now its name is known. The Black Anchor League, who bought and sold the risk of the sea.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님. 봉쇄의 명세, 희망봉의 장부, 아버님의 쪽지… 세 증언이 모두 맞물렸습니다. 이제 증언은 다 모였습니다.',
        en: 'Captain. The blockade manifest, the Cape ledger, your father’s note… all three testimonies lock together. They’re all in the testimony ledger now.' },
      { t: 's', if: 'p2_choose_join', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '…그런데 선장님, 우리는 지금 그들의 식탁에 앉아 있습니다. 이 이름을 얻은 대가가 이것인지, 저는 아직 모르겠습니다.',
        en: '…But Captain, we’re sitting at their reckoning table now. Whether that’s the price of the name, I can’t yet tell.' },
      { t: 's', if: 'p2_fight', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '「검은 닻」을 바다 밑에 가라앉혔습니다. 마르턴은 도망쳤지만 — 이제 세상이 그들의 이름을 압니다. 이 겨울은 우리가 이겼습니다.',
        en: 'We sent the “Black Anchor” to the seabed. Maarten escaped — but the world now knows their name. This winter is ours.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '아버지는 화물이 아니라 증서를 실었습니다. 저는 그 증서의 나머지 줄을 읽겠습니다.',
        en: 'My father carried a deed, not cargo. I will read the rest of its lines.' },
      { t: 'fx', fx: 'flag:p2_called|heg:africa:anchor:-2|heg:med:crown:+2' },
      { t: 'n', ko: '바람이 돛을 부풀린다. 이제 다음 겨울의 항로가 바다 저편에서 기다리고 있다.',
        en: 'The wind fills the sail. Ahead, across the water, the next winter’s course is waiting.' }
    ]
  },
  {
    id: 'c6-10', num: '후일담', part: 2, ch: 7, at: 'sea',
    title: { ko: '같은 바다', en: 'The Same Sea' },
    obj: { ko: '2부 완료', en: 'Part Two complete' },
    steps: [
      { t: 'ti', ko: '후일담 · 같은 바다', en: 'Afterword · The Same Sea' },
      { t: 'n', ko: '1589년 봄이 오기 전, 바다는 조금 다르게 보인다. 리스본의 봉쇄는 풀렸고 곡물값은 제자리로 돌아왔다. 그러나 보험의 주인은 아직 그대로다.',
        en: 'Before the spring of 1589, the sea looks a little different. The Lisbon blockade has lifted and grain has come back to its old price. Yet insurance is still in the same hands.' },
      { t: 'n', ko: '희망봉의 난파 현장에는 이제 아무것도 없다. 다만 선원들 사이에 — 「보험 걸린 배는 폭풍 없이도 가라앉는다」는 말이 돈다.',
        en: 'Nothing is left at the wreck site off the Cape. Only a saying runs among sailors: “An insured ship can sink without a storm.”' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님, 「{ship}」의 돛은 아직 멀쩡합니다. 다음 항로는 어디로 잡을까요?',
        en: 'Captain, the {ship}’s canvas is still sound. Where do we sail next?' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '동쪽입니다. 거울의 방 — 일곱 줄의 나머지가 동쪽에서 기다리고 있습니다.',
        en: 'East. The Mirror Room — the rest of the seven lines waits in the East.' },
      { t: 'n', ko: '거울의 각인은 아직 다 읽히지 않았다. 서명은 피로 하고, 효력은 영원하다 — 일곱 서명이 남아 있다. 같은 바다, 다른 거울. 3부 「은과 화약의 동쪽」에서 계속된다.',
        en: 'The mirror’s clauses are not all read yet. Signed in blood, and binding for ever — the seven signatures remain. The same sea, other mirrors. The story continues in Part Three: Silver and Powder in the East.' },
      { t: 'end' }
    ]
  }
);
