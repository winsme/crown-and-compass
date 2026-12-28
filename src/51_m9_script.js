/* =========================================================================
   51 — M9 1부 「유리 뒤의 바다」 스크립트 (Ch1 8 · Ch2 9 · Ch3 5 · 후일담 3 = 25씬)
   · 대사는 ko / en 한 벌씩. LANG 에 따라 하나만 읽는다.
   · {hero} = 선택한 주인공 이름, {ship} = 현재 배 이름.
   · step 종류 — ti(장면 표제) · ch(챕터 표제) · n(나레이션) · s(대사)
                · c(선택) · fx(효과) · b(해전) · tut(튜토리얼 예약) · dive(잠수) · end(엔딩)
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

window.M9_SCENES = [
  /* ===================== Ch1 「빚의 항구」 ===================== */
  {
    id: '1-1', ch: 1, at: 'newgame',
    title: { ko: '빚의 항구', en: 'The Port of Debt' },
    /* 2026-12-18 — 타이틀 「새 항해 시작」 → 이름 선택만. 배경 나레이션·1부 제목은 부두(1-2)에서 이어진다. */
    steps: [
      { t: 'hero' },
      { t: 'go', to: 'plymouth' }
    ]
  },
  {
    id: '1-2', ch: 1, at: 'plymouth', cg: 'p1_seizure',
    title: { ko: '압류 통고', en: 'Notice of Seizure' },
    obj: { ko: '여관 「소금과 그물」에서 청어절임 소문을 들어 보자', en: 'Hear the herring talk at the Salt & Net inn' },
    tut: 'start',
    steps: [
      { t: 'cht', ko: '1부 · 유리 뒤의 바다', en: 'Part One · The Sea Behind Glass' },
      { t: 'n', ko: '1588년 4월, 잉글랜드 남서쪽 플리머스. 아버지의 배는 끝내 돌아오지 않았고, 부두에 남은 건 낡은 캐러벨 「소금의 딸」 한 척과 아직 지워지지 않은 이름뿐이다.',
        en: 'April 1588. Plymouth, on England’s south-western coast. Your father’s ship never came home. All that is left on the quay is one old caravel, the Daughter of Salt — and a name not yet struck from the register.' },
      { t: 'n', ko: '닻줄이 물을 훑는다. 오늘 아침, 채권자가 사람을 보냈다.',
        en: 'An anchor line drags through the water. This morning, the creditor sent his men.' },
      { t: 'n', ko: '부두 끝, 밧줄 냄새와 소금기가 끼는 자리에 채권자 크레이븐이 서 있다. 뒤에는 서기 둘.',
        en: 'At the end of the quay, where the air is thick with rope and salt, the creditor Craven waits with two clerks at his back.' },
      { t: 's', w: '크레이븐', we: 'Craven', r: '채권자', re: 'Creditor',
        ko: '호크 선장. 자네 아버지가 남긴 어음이 아직 살아 있소. 1,800 G, 만기까지 30일.',
        en: 'Captain Hawk. The note your father left behind still stands. Eighteen hundred gold, due in thirty days.' },
      { t: 's', w: '크레이븐', we: 'Craven', r: '채권자', re: 'Creditor',
        ko: '못 갚으면 이 배는 경매로 넘어가오. 배 이름까지 덤으로 팔리겠소.',
        en: 'If you can’t pay, the ship goes to auction — her name sold along with her.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '아버지의 빚을 제가 갚아야 합니까?',
        en: 'My father’s debt — is it mine to pay?' },
      { t: 's', w: '크레이븐', we: 'Craven', r: '채권자', re: 'Creditor',
        ko: '바다는 빚을 남기지 않는다더군. 빚을 물려받는 건 사람뿐이라고. …틀린 말이었소.',
        en: 'They say the sea leaves no debts behind — only people do. …A fine saying. Turns out it isn’t true.' },
      { t: 'n', ko: '그가 어음을 접어 품에 넣는다. 30일. 바람이 좋으면 세 항차는 나갈 수 있는 시간이다.',
        en: 'He folds the note and tucks it into his coat. Thirty days. With a fair wind, a man could make three voyages in that time.' },
      { t: 'fx', fx: 'flag:debt' }
    ]
  },
  {
    id: '1-3', ch: 1, at: 'ply_tavern',
    title: { ko: '소금과 그물', en: 'The Salt & Net' },
    obj: { ko: '교역소에서 청어절임 20통을 사 두자 (약 306 G)', en: 'Buy 20 barrels of pickled herring at the trade house (about 306 G)' },
    steps: [
      { t: 'ti', ko: '1-3 · 소금과 그물', en: '1-3 · The Salt & Net' },
      { t: 'n', ko: '여관 안은 진한 소금 냄새와 낮은 웃음소리로 가득하다. 주모 그레타가 잔을 닦다 말고 고개를 든다.',
        en: 'The inn is thick with the smell of salt and the hum of low laughter. Greta the innkeeper looks up from the cup she is wiping.' },
      { t: 's', w: '그레타', we: 'Greta', r: '주모 · 소금과 그물', re: 'Innkeeper · The Salt & Net',
        ko: '호크 집 {child}이구나. 아버지 잔은 아직 벽에 걸려 있어. 아무도 내리려 하지 않지.',
        en: 'So you’re the Hawk {child}. Your father’s cup is still on the wall. No one has had the heart to take it down.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '빚을 갚아야 합니다. 이번 주에 값을 올릴 물건이 있을까요?',
        en: 'I have a debt to clear. Is there anything that’ll fetch more this week?' },
      { t: 's', w: '그레타', we: 'Greta', r: '주모 · 소금과 그물', re: 'Innkeeper · The Salt & Net',
        ko: '청어절임. 런던 놈들이 사재기를 시작했어. 여기선 열여덟, 템스에선 스물넷을 부르더라고.',
        en: 'Pickled herring. The London buyers have started hoarding. Eighteen a barrel here — twenty-four on the Thames, they say.' },
      { t: 's', w: '그레타', we: 'Greta', r: '주모 · 소금과 그물', re: 'Innkeeper · The Salt & Net',
        ko: '스무 통이면 충분해. 대신 배에 싣고 나면 냄새는 각오해야 할 거야.',
        en: 'Twenty barrels will do. Just be ready for the smell once they’re aboard.' }
    ]
  },
  {
    id: '1-4', ch: 1, at: 'ply_trade',
    title: { ko: '시장의 아침', en: 'Morning at the Market' },
    obj: { ko: '조선소에서 아버지 배를 손보자', en: 'Have your father’s ship looked at in the shipyard' },
    steps: [
      { t: 'ti', ko: '1-4 · 시장의 아침', en: '1-4 · Morning at the Market' },
      { t: 'n', ko: '교역소 창고. 청어절임 통이 산처럼 쌓여 있다. 서기가 장부를 펼쳐 손끝으로 값을 짚어 보인다.',
        en: 'The trade house warehouse. Barrels of pickled herring rise like hills; the clerk opens his ledger and taps the price with a finger.' },
      { t: 's', w: '교역 중개인', we: 'Trade broker', r: '플리머스 교역소', re: 'Plymouth trade house',
        ko: '청어절임 스무 통, 306 G. 수수료까지 포함한 값이오.',
        en: 'Twenty barrels of pickled herring — three hundred and six gold, fees included.' },
      { t: 'c', ko: '어떻게 할까?', en: 'What will you do?', o: [
        { ko: '스무 통을 산다 (306 G)', en: 'Take all twenty (306 G)', fx: 'buy:pickled_herring:20:306' },
        { ko: '값을 조금 깎아 본다', en: 'Try to talk him down', fx: 'buy:pickled_herring:20:292' }
      ] },
      { t: 'n', ko: '통을 배에 옮기자 등 뒤에서 갈매기가 울었다. 배가 한 뼘쯤 가라앉은 기분이 든다.',
        en: 'As the barrels go aboard, a gull cries behind you. The ship sits a little lower — and so does your heart.' }
    ]
  },
  {
    id: '1-5', ch: 1, at: 'ply_shipyard',
    title: { ko: '호크 조선소', en: 'The Hawk Shipyard' },
    obj: { ko: '부두로 가서 닻을 올리자', en: 'Go to the quay and weigh anchor' },
    steps: [
      { t: 'ti', ko: '1-5 · 호크 조선소', en: '1-5 · The Hawk Shipyard' },
      { t: 'n', ko: '조선소에는 아버지의 냄새가 남아 있다. 톱밥과 타르, 그리고 오래된 소나무.',
        en: 'The shipyard still smells of your father: sawdust, tar, and old pine.' },
      { t: 's', w: '톰 애스크', we: 'Tom Aske', r: '조선공', re: 'Shipwright',
        ko: '용골이 두 뼘쯤 먹었어. 돛대는 아직 버텨. 목재 다섯 개비면 이번 항차는 나갈 만해.',
        en: 'The keel’s taken about two spans of damage. Mast still holds. Five timbers and she’ll make this voyage.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '얼마입니까?',
        en: 'What do I owe you?' },
      { t: 's', w: '톰 애스크', we: 'Tom Aske', r: '조선공', re: 'Shipwright',
        ko: '아버지가 외상으로 남긴 게 있어서. 이번엔 돈 안 받지. 대신 돌아와서 갚아.',
        en: 'Your father left a bit on my slate. This one’s free. Come back and settle it.' },
      { t: 'fx', fx: 'planks:5' },
      { t: 'n', ko: '새 목재 냄새가 배 안으로 번진다. 이번 항해에서 유일한 사치다.',
        en: 'The smell of new timber spreads through the hold. It’s the only luxury this voyage will have.' }
    ]
  },
  {
    id: '1-6', ch: 1, at: 'sea', cg: 'p1_departure',
    title: { ko: '첫 출항', en: 'First Departure' },
    obj: { ko: '런던으로 항해하자 — 자동항해로도 갈 수 있다', en: 'Sail for London — auto-sail will do it too' },
    tut: 'sea',
    steps: [
      { t: 'ti', ko: '1-6 · 첫 출항', en: '1-6 · First Departure' },
      { t: 'n', ko: '닻이 바닥에서 떨어지는 소리. 돛이 부풀고, 플리머스의 지붕들이 뒤로 흐른다.',
        en: 'The anchor breaks free of the seabed. The sail fills, and the roofs of Plymouth slide astern.' },
      /* 1.1.19 — 마틴 홀은 1-8 런던 입항에서 처음 만난다. 첫 출항(1-6)은 주인공이 바람을 살핀다 */
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '바람은 {wind}, 물결은 잔잔합니다. 템스까지 하루면 닿겠군요.',
        en: 'The wind is {wind}, and the swell is easy. A day’s sail to the Thames.' },
      { t: 'n', ko: '바다가 배를 들어 올린다. 아버지가 날마다 보던 것이 이것이었을까?',
        en: 'The sea lifts the hull. Is this what your father saw every day?' }
    ]
  },
  {
    id: '1-7', ch: 1, at: 'sea',
    title: { ko: '붉은 갈고리', en: 'The Red Hook' },
    obj: { ko: '런던 항구에 입항하자', en: 'Enter the harbour at London' },
    steps: [
      { t: 'ti', ko: '1-7 · 붉은 갈고리', en: '1-7 · The Red Hook' },
      { t: 'n', ko: '런던으로 향하는 항로에 검은 돛 하나가 미리 서 있다. 돛에는 붉은 갈고리가 그려져 있다.',
        en: 'A black sail is already waiting on the London course. A red hook is painted on her canvas.' },
      { t: 's', w: '붉은 갈고리의 부하', we: 'Red Hook’s mate', r: '해적 슬루프', re: 'Pirate sloop',
        ko: '청어 냄새가 진동하는 배로군. 통을 내려놓으면 목숨만은 살려 주지.',
        en: 'A ship that reeks of herring. Leave the barrels and you keep your lives.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '아버지 배에 손대는 자는 처음이 아닙니다.',
        en: 'You’re not the first to lay a hand on my father’s ship.' },
      { t: 'b', kind: 'sloop' },
      { t: 'n', ko: '연기가 걷히자 바다가 다시 파랗다. 손이 떨린다. 그래도 배는 앞으로 간다.',
        en: 'When the smoke clears, the sea is blue again. Your hands are shaking. The ship sails on anyway.' }
    ]
  },
  {
    id: '1-8', ch: 1, at: 'london',
    title: { ko: '템스의 첫 이익', en: 'First Profit on the Thames' },
    obj: { ko: '도버로 향하자 — 세관 검문이 기다린다', en: 'Make for Dover — customs will be waiting' },
    steps: [
      { t: 'ti', ko: '1-8 · 템스의 첫 이익', en: '1-8 · First Profit on the Thames' },
      { t: 'n', ko: '템스 강 어귀. 안개가 걷히고 런던 브리지의 아치가 모습을 드러낸다.',
        en: 'The mouth of the Thames. The fog lifts, and the arches of London Bridge come into view.' },
      { t: 's', w: '부두 서기', we: 'Quay clerk', r: '런던 부두', re: 'London quay',
        ko: '청어절임 스무 통, 480 G. 값이 좋은 날이오. 런던은 지금 청어에 굶주려 있지.',
        en: 'Twenty barrels of pickled herring — four hundred and eighty gold. A good day to sell. London’s starving for herring.' },
      { t: 'fx', fx: 'sell:pickled_herring:480' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '젊은 항해사', re: 'Young navigator',
        ko: '실례합니다, 선장님. 아버지 배에서 일했던 마틴 홀이라고 합니다.',
        en: 'Forgive me, Captain. My name is Martin Hall. I served aboard your father’s ship.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '아버지 배를 기억하는 사람이 아직 있었나요?',
        en: 'There are still people who remember my father’s ship?' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '젊은 항해사', re: 'Young navigator',
        ko: '용골이 두 뼘 상하고도 그 배는 런던까지 갔습니다. 저도 그렇게 해낼 수 있습니다. 데려가 주십시오.',
        en: 'Her keel was hurt two spans, and still she made London. I can do as much. Take me on.' },
      { t: 'fx', fx: 'crew:8|flag:martin' },
      { t: 'n', ko: '마틴이 밧줄을 감는다. 손이 빠르고, 말이 적다. 나쁜 항해사는 아니다.',
        en: 'Martin coils a rope. Quick hands, few words. Not a bad navigator.' }
    ]
  },

  /* ===================== Ch2 「청어와 사슬」 ===================== */
  {
    id: '2-1', ch: 2, at: 'port:dover',
    title: { ko: '세관 검문', en: 'Customs' },
    obj: { ko: '브리스틀로 항해하자', en: 'Sail for Bristol' },
    steps: [
      { t: 'ch', ko: 'Ch2 · 청어와 사슬', en: 'Ch2 · Herring and Chain' },
      { t: 'ti', ko: '2-1 · 세관 검문', en: '2-1 · Customs' },
      { t: 'n', ko: '도버의 절벽은 회색이다. 세관 검문소에는 종이와 잉크 냄새가 가득하다.',
        en: 'The cliffs at Dover are grey. The customs house smells of paper and ink.' },
      { t: 's', w: '크로퍼드', we: 'Crawford', r: '세관원', re: 'Customs officer',
        ko: '청어절임? …런던에서 내렸다면서 도버에는 서류가 없군?',
        en: 'Pickled herring? You landed it at London — so where are your papers for Dover?' },
      { t: 's', w: '크로퍼드', we: 'Crawford', r: '세관원', re: 'Customs officer',
        ko: '한 가지만 묻지. 이 통 안에 비단이 몇 필이나 섞여 있나?',
        en: 'One question. How many bolts of silk are hidden in those barrels?' },
      { t: 's', w: '크로퍼드', we: 'Crawford', r: '세관원', re: 'Customs officer',
        ko: '내가 눈을 감아 주면 600 G. 왕실 평판은 조금 잃겠지만, 바다는 넓으니까.',
        en: 'I look the other way, and it’s six hundred gold in your purse. A little royal favour lost — but the sea is wide.' },
      { t: 'c', ko: '어떻게 할까?', en: 'What will you do?', o: [
        { ko: '밀수를 받아들인다 (+600 G)', en: 'Accept the smuggler’s deal (+600 G)', fx: 'gold:600|royal:-8|flag:smuggle' },
        { ko: '정직하게 신고한다', en: 'Declare it honestly', fx: 'royal:2|flag:honest' }
      ] },
      { t: 'n', ko: '크로퍼드가 도장을 찍는다. 잉크가 마르기도 전에 배는 이미 해협으로 나가고 있다.',
        en: 'Crawford stamps the paper. Before the ink dries, your ship is already standing out into the Channel.' }
    ]
  },
  {
    id: '2-2', ch: 2, at: 'sea',
    title: { ko: '첫 현측 포격', en: 'The First Broadside' },
    obj: { ko: '브리스틀로 항해하자 — 보험 서기는 여관 「타르와 대구」에 있다', en: 'Sail for Bristol — the insurance clerk keeps to The Tar & Cod' },
    steps: [
      { t: 'ti', ko: '2-2 · 첫 현측 포격', en: '2-2 · The First Broadside' },
      { t: 'n', ko: '해협을 벗어나자 서쪽에서 돛 두 장이 따라붙는다. 앞선 배가 포문을 연다.',
        en: 'Clear of the Channel, two sails come up from the west. The leading ship opens her gunports.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님, 이번엔 도망칠 게 아니라 옆구리를 보여 줘야 합니다. 나란히 붙이세요.',
        en: 'Captain — this time we show them our side, not our stern. Bring her alongside.' },
      { t: 'b', kind: 'brig' },
      { t: 'n', ko: '우리 포구가 불을 뿜자 두 번째 돛은 방향을 틀었다. 마틴이 짧게 웃는다. 「이제 됐습니다.」',
        en: 'When our guns speak, the second sail turns away. Martin lets out a short laugh. “That’ll do.”' }
    ]
  },
  {
    id: '2-3', ch: 2, at: 'room:bristol_inn', cg: 'p1_insurance',
    title: { ko: '인수 거절', en: 'Cover Refused' },
    hint: { ko: '브리스틀 여관 「타르와 대구」로', en: 'The Tar & Cod inn, Bristol' },
    obj: { ko: '브리스틀 여관 「타르와 대구」에서 보험 서기 오스윈을 만나자', en: 'Meet Oswin the insurance clerk at The Tar & Cod inn, Bristol' },
    steps: [
      { t: 'ti', ko: '2-3 · 인수 거절', en: '2-3 · Cover Refused' },
      { t: 'n', ko: '브리스틀 여관 「타르와 대구」의 뒷방. 보험 서기 오스윈이 장부를 벽처럼 쌓아 놓고는, 먼지 앉은 창가에서 서류를 넘긴다.',
        en: 'The back room of The Tar & Cod, a Bristol inn. Oswin the insurance clerk has ledgers stacked like walls, and hands over the papers by a dusty window.' },
      { t: 's', w: '오스윈', we: 'Oswin', r: '보험 서기', re: 'Insurance clerk',
        ko: '호크? …어제 서류가 올라왔습니다. 다음 항차는 인수 거절입니다.',
        en: 'Hawk? …Your papers came up yesterday. The next voyage is refused cover.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '이유가 무엇입니까?',
        en: 'On what grounds?' },
      { t: 's', w: '오스윈', we: 'Oswin', r: '보험 서기', re: 'Insurance clerk',
        ko: '이유는 적혀 있지 않습니다. 다만 결재란에 이런 인장이 찍혀 있군요. 거울이 새겨진.',
        en: 'No grounds are written. Only this seal in the approval box. A mirror, engraved.' },
      { t: 'n', ko: '오스윈이 서류를 뒤집는다. 거울 인장이 흐릿한 빛을 돌려준다.',
        en: 'Oswin turns the paper over. The mirror seal gives back a dim gleam.' },
      { t: 'fx', fx: 'flag:mirror_seal' }
    ]
  },
  {
    id: '2-4', ch: 2, at: 'room:bristol_inn',
    title: { ko: '거울 인장', en: 'The Mirror Seal' },
    obj: { ko: '런던 보험 거래소로 가자', en: 'Go to the London insurance exchange' },
    steps: [
      { t: 'ti', ko: '2-4 · 거울 인장', en: '2-4 · The Mirror Seal' },
      { t: 'n', ko: '여관 「타르와 대구」. 간판 아가씨 로잔이 잔을 내려놓는다.',
        en: 'The Tar & Cod. Rosanne, the girl who works the taps, sets down a cup.' },
      { t: 's', w: '로잔', we: 'Rosanne', r: '간판 아가씨 · 타르와 대구', re: 'Barmaid · The Tar & Cod',
        ko: '보험 안 들어주는 집이 요즘 하나둘 늘고 있어요. 값이 아니라 사람을 보는 거죠.',
        en: 'More and more houses are refusing cover these days. They look at who you are now, not what you pay.' },
      { t: 's', w: '로잔', we: 'Rosanne', r: '간판 아가씨 · 타르와 대구', re: 'Barmaid · The Tar & Cod',
        ko: '리스본에서 오는 서류엔 늘 같은 인장이 찍혀 있어요. 거울이요. 뒤집어 보면 웃고 있대요.',
        en: 'Papers from Lisbon always carry the same seal. A mirror. Turn it over, they say, and it’s smiling.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '거울 연맹… 선장님 아버지가 마지막 항해에서 그 말을 하셨습니다. 그때는 뜻을 몰랐어요.',
        en: 'The Mirror League… Your father said those words on his last voyage. I didn’t understand them then.' }
    ]
  },
  {
    /* 2026-12-19 — 런던항 부두에 내리자마자 터지지 않고, 상업가의 보험 거래소·환전·상회·길드 안으로 들어가야 발동 */
    id: '2-5', ch: 2, at: ['insurance', 'exchange', 'guild'],
    title: { ko: '거래소의 서류', en: 'Papers at the Exchange' },
    hint: { ko: '런던 보험 거래소로', en: 'London Insurance Exchange' },
    obj: { ko: '왕실 사략 심사소에서 신청하자 (화이트홀)', en: 'Apply at the royal privateer office (Whitehall)' },
    steps: [
      { t: 'ti', ko: '2-5 · 거래소의 서류', en: '2-5 · Papers at the Exchange' },
      { t: 'n', ko: '런던 보험 거래소, 돌계단 위. 서기 펜윅이 서류를 넘긴다.',
        en: 'At the top of the stone steps of the London insurance exchange, the clerk Fenwick passes over a bundle of papers.' },
      { t: 's', w: '펜윅', we: 'Fenwick', r: '거래소 서기', re: 'Exchange clerk',
        ko: '거절은 여기서 내린 게 아닙니다. 리스본의 한 집에서 내려온 지시입니다.',
        en: 'The refusal didn’t come from here. It came down from a house in Lisbon.' },
      { t: 's', w: '펜윅', we: 'Fenwick', r: '거래소 서기', re: 'Exchange clerk',
        ko: '그리고… 사략 면장을 신청하시려면 심사소에 서류 세 가지를 내셔야 합니다. 명성, 선박 등록, 보증금 500 G.',
        en: 'And… to apply for a letter of marque you must lodge three things at the board: fame, a ship’s register, and a deposit of five hundred gold.' },
      { t: 'n', ko: '화이트홀의 심사소는 런던탑 북쪽, 근위병이 서 있는 낮은 건물이다.',
        en: 'The Whitehall office stands north of the Tower — a low building with a guardsman at the door.' }
    ]
  },
  {
    /* 2026-12-19 — 부두가 아니라 Z4 왕실 사략 심사소 안(letter)으로 들어가야 발동 */
    id: '2-6', ch: 2, at: 'letter',
    title: { ko: '사략 심사소', en: 'The Privateer Office' },
    hint: { ko: '사략 심사소로 (화이트홀)', en: 'Privateer Office (Whitehall)' },
    obj: { ko: '화이트홀 궁전 알현실로 가자 — 낮에만 열린다', en: 'Go to the Whitehall presence chamber — open by day' },
    steps: [
      { t: 'ti', ko: '2-6 · 사략 심사소', en: '2-6 · The Privateer Office' },
      { t: 'n', ko: '대령 할로웨이가 장갑을 벗으며 앉는다. 책상 위에는 서류 세 더미와 낡은 나침반 하나.',
        en: 'Colonel Halloway sits down, pulling off a glove. Three stacks of papers and an old compass lie on the desk.' },
      { t: 's', w: '할로웨이', we: 'Halloway', r: '왕실 사략 심사관', re: 'Royal privateer examiner',
        ko: '호크 가문. 네 아버지는 사략 면장 없이 바다로 나갔지. 그래서 돌아오지 못했어.',
        en: 'The Hawks. Your father went to sea without a letter of marque — and never came home.' },
      { t: 's', w: '할로웨이', we: 'Halloway', r: '왕실 사략 심사관', re: 'Royal privateer examiner',
        ko: '서류는 갖췄나. 명성, 등록, 보증금 500 G. …보증금은 다음 항차 수익으로 대신해도 좋네.',
        en: 'Have you the papers? Fame, register, five hundred gold. …The deposit may be taken from your next voyage.' },
      { t: 'c', ko: '서류를 낸다.', en: 'Lodge the papers.', o: [
        { ko: '보증금 500 G를 낸다', en: 'Pay the 500 G deposit', fx: 'gold:-500|flag:deposit' },
        { ko: '다음 항차 수익으로 대신한다', en: 'Take it from the next voyage', fx: 'flag:deposit_later' }
      ] },
      { t: 's', w: '할로웨이', we: 'Halloway', r: '왕실 사략 심사관', re: 'Royal privateer examiner',
        ko: '면장은 여왕의 이름으로 나온다. …화이트홀에서 직접 받으러 가게. 낮에만 열리네.',
        en: 'The letter comes in the Queen’s name. …Collect it at Whitehall yourself. It opens only by day.' }
    ]
  },
  {
    id: '2-7', ch: 2, at: 'throne',
    title: { ko: '화이트홀', en: 'Whitehall' },
    obj: { ko: '여관 「닻과 청어」에서 몰리를 만나자', en: 'Meet Molly at the Anchor & Herring' },
    steps: [
      { t: 'ti', ko: '2-7 · 화이트홀', en: '2-7 · Whitehall' },
      { t: 'n', ko: '대리석 홀. 촛불이 바람에 휘고, 서류 끝의 봉랍이 붉다.',
        en: 'A hall of marble. Candles lean in the draught, and the wax on the document is red.' },
      { t: 's', w: '윌리엄 윈덤', we: 'William Wyndham', r: '궁정 서기', re: 'Court secretary',
        ko: '여왕 폐하의 이름으로, 이 배에 스페인 상선을 나포할 권리를 허하오.',
        en: 'In the name of Her Majesty, this ship is granted the right to take Spanish merchantmen.' },
      { t: 's', w: '윌리엄 윈덤', we: 'William Wyndham', r: '궁정 서기', re: 'Court secretary',
        ko: '그리고 「손실은 거울에 비친 만큼만 인정한다」는 그 조항 — 이 면장에도 똑같이 적혀 있소. 이상한 나라지.',
        en: 'And that clause of yours — loss honoured only as far as the mirror reflects — is copied into this letter too. A strange country, ours.' },
      { t: 's', w: '애쉬포드 경', we: 'Lord Ashford', r: '왕실 사략선 선장', re: 'Captain of a royal privateer',
        ko: '호크… 그 이름의 배가 템스에 정박해 있다더군. 우리는 곧 다시 만나게 될 거야.',
        en: 'Hawk… a ship of that name is lying at anchor in the Thames, I hear. We shall meet again soon.' },
      { t: 'fx', fx: 'marque:granted|flag:marque' },
      { t: 'n', ko: '봉랍이 손바닥에 닿자 차갑다. 아버지는 이 차가움 없이 바다로 나갔다.',
        en: 'The seal is cold in your palm. Your father went to sea without this cold.' }
    ]
  },
  {
    id: '2-8', ch: 2, at: 'tavern',
    title: { ko: '닻과 청어', en: 'The Anchor & Herring' },
    obj: { ko: '플리머스로 항해하자 — 애쉬포드의 사략선이 기다린다', en: 'Sail for Plymouth — Ashford’s privateer is waiting' },
    steps: [
      { t: 'ti', ko: '2-8 · 닻과 청어', en: '2-8 · The Anchor & Herring' },
      { t: 'n', ko: '몰리 페어윈이 잔을 밀어 온다. 오늘은 셈이 아니라 사람을 본다.',
        en: 'Molly Fairwyn slides a cup across. Today she’s reading the person, not the ledger.' },
      { t: 's', w: '몰리 페어윈', we: 'Molly Fairwyn', r: '여관 「닻과 청어」', re: 'The Anchor & Herring',
        ko: '애쉬포드의 사략선이 플리머스 앞바다를 맴돌고 있어요. 아버지 때부터 그 집은 호크의 화물만 노렸죠.',
        en: 'Ashford’s privateer has been prowling off Plymouth. That house has hunted Hawk cargo since your father’s day.' },
      { t: 's', w: '몰리 페어윈', we: 'Molly Fairwyn', r: '여관 「닻과 청어」', re: 'The Anchor & Herring',
        ko: '나포하면 배를 통째로 가져요. 격침하면 화물값이 두 배고요. 어느 쪽이든 이름은 남아요.',
        en: 'Take her and you keep the whole ship. Sink her and the cargo pays double. Either way, a name is made.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '화약통은 마지막에 쓰세요, 선장님. 저 배는 접현전을 좋아합니다.',
        en: 'Hold the powder to the last, Captain. That ship likes to come alongside.' }
    ]
  },
  {
    id: '2-9', ch: 2, at: 'sea',
    title: { ko: '첫 나포전', en: 'The First Prize' },
    obj: { ko: '플리머스로 돌아가자 — 만기가 다가온다', en: 'Return to Plymouth — the due date nears' },
    steps: [
      { t: 'ti', ko: '2-9 · 첫 나포전', en: '2-9 · The First Prize' },
      { t: 'n', ko: '런던을 떠난 지 얼마 지나지 않아, 검은 돛 하나가 천천히 옆구리를 내민다. 애쉬포드의 사략선이다.',
        en: 'Not long out of London, a black sail slowly shows her flank. Ashford’s privateer.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '붙어서 나포합니다. 선장님, 화약통은 마지막에 쓰세요.',
        en: 'We close and take her. Captain — the powder at the last.' },
      { t: 'b', kind: 'brig' },
      { t: 'n', ko: '적선이 깃을 내렸다. 갈고리 밧줄이 바다를 가로지르고, 두 배가 하나의 그림자로 겹친다.',
        en: 'The enemy strikes her colours. Grappling lines cross the water, and two ships become one shadow.' }
    ]
  },

  /* ===================== Ch3 「반쪽 약관」 ===================== */
  {
    id: '3-1', ch: 3, at: 'plymouth', cut: 1,
    title: { ko: '만기', en: 'The Due Date' },
    obj: { ko: '플리머스 앞바다에서 아버지 배를 찾자', en: 'Search the water off Plymouth for your father’s ship' },
    steps: [
      { t: 'ch', ko: 'Ch3 · 반쪽 약관', en: 'Ch3 · The Half Clause' },
      { t: 'ti', ko: '3-1 · 만기', en: '3-1 · The Due Date' },
      { t: 'n', ko: '플리머스 부두에 다시 서니 날짜가 눈에 밟힌다. 크레이븐이 어음을 흔든다.',
        en: 'Back at the Plymouth quay, the date glares after you. Craven waves the note.' },
      { t: 's', w: '크레이븐', we: 'Craven', r: '채권자', re: 'Creditor',
        ko: '스물아흐레째오, 호크 선장. 1,800 G. 오늘로 끝냅시다.',
        en: 'Day twenty-nine, Captain Hawk. Eighteen hundred gold. Let’s finish it today.' },
      { t: 'c', ko: '빚을 어떻게 할까?', en: 'What will you do about the debt?', o: [
        { ko: '빚을 갚는다 (1,800 G)', en: 'Pay the debt (1,800 G)', fx: 'paydebt' },
        { ko: '만기를 연장한다 (+240 G, 15일)', en: 'Extend it (+240 G, 15 days)', fx: 'extend' }
      ] },
      { t: 's', if: 'debt_ext', w: '크레이븐', we: 'Craven', r: '채권자', re: 'Creditor',
        ko: '…좋소. 대신 담보를 하나 더 받지. 그 거울을.',
        en: '…Very well. Then one more surety. The mirror.' },
      { t: 's', if: 'debt_ext', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '그건 아버지의 유품입니다.',
        en: 'That is all that came back of my father.' },
      { t: 's', if: 'debt_ext', w: '크레이븐', we: 'Craven', r: '채권자', re: 'Creditor',
        ko: '그럼 갚으시오. 바다는 기다려 주지 않으니까.',
        en: 'Then pay. The sea doesn’t wait — and neither do I.' },
      { t: 's', if: 'debt_paid', w: '크레이븐', we: 'Craven', r: '채권자', re: 'Creditor',
        ko: '…전액이라. 아버지도 이만큼은 한 번에 못 냈지. 어음을 여기서 끊겠소.',
        en: '…In full. Your father never managed that in one purse. I’ll cut the note here.' },
      { t: 's', if: 'debt_paid', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '그 거울은 팔지 않습니다. 아버지의 바다가 아직 그 안에 있으니까.',
        en: 'The mirror is not for sale. My father’s sea is still inside it.' },
      { t: 's', if: 'debt_paid', w: '크레이븐', we: 'Craven', r: '채권자', re: 'Creditor',
        ko: '…언젠가 스스로 내놓게 될 거요. 그 거울은 값을 매기는 물건이 아니니까.',
        en: '…One day you’ll give it up yourself. That mirror isn’t a thing with a price.' }
    ]
  },
  {
    id: '3-2', ch: 3, at: 'sea',
    title: { ko: '잠수', en: 'The Dive' },
    obj: { ko: '난파선의 서랍과 거울 뒤판을 살피자', en: 'Search the wreck — a drawer, the back of a mirror' },
    steps: [
      { t: 'ti', ko: '3-2 · 잠수', en: '3-2 · The Dive' },
      { t: 'n', ko: '플리머스 앞바다, 물빛이 검다. 마틴이 닻줄에 매달 밧줄을 감는다.',
        en: 'The water off Plymouth is black. Martin coils the line you’ll hang from.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '세 번이면 충분합니다. 숨이 차면 밧줄을 두 번 당기세요.',
        en: 'Three dives should do it. If your breath runs out, pull the line twice.' },
      { t: 'dive' },
      { t: 'n', ko: '세 번째 잠수에서 손이 나무에 닿았다. 썩은 선체가 아니라, 아직 형태를 지닌 배다.',
        en: 'On the third dive your hand finds timber. Not rot — a hull that still remembers its shape.' },
            { t: 'n', ko: '선실은 물로 가득하지만 서랍은 닫혀 있다. 안에서 아버지의 필체가 적힌 종이가 나온다.',
        en: 'The cabin is full of water, but the drawer is shut. Inside lies a paper in your father’s hand.' },
      { t: 's', w: '아버지의 항해 일지', we: 'Father’s log', r: '「반쪽 약관」', re: 'The Half Clause',
        ko: '제2조 — 손실은 거울에 비친 만큼만 인정한다. 그 문장이 우리를 가라앉혔다.',
        en: 'Clause Two — loss is honoured only as far as the mirror reflects. That sentence sank us.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '곡물 화물 전부가 보험에 걸려 있었습니다. 그런데 손실은 절반만 인정됐습니다.',
        en: 'The whole grain cargo was insured. They honoured only half the loss.' },
      { t: 'n', ko: '일지 사이에서 마른 곡물 한 줌이 떨어진다. 8년이 지났는데도 아직 노란빛이다.',
        en: 'A pinch of dried grain falls from the pages. Eight years on, it’s still yellow.' },
      { t: 'n', ko: '갑판에는 깨진 거울이 못 박혀 있다. 뒤판을 떼자 안쪽에 문장이 새겨져 있다.',
        en: 'A cracked mirror is nailed to the deck. Pry off the back plate and a line is cut into it.' },
      { t: 's', w: '새겨진 문장', we: 'The graven line', r: '거울 뒤판', re: 'Back of the mirror',
        ko: '제2조 — 손실은 거울에 비친 만큼만 인정한다.',
        en: 'Clause Two — loss is honoured only as far as the mirror reflects.' },
      { t: 'n', ko: '증언 각인 하나를 얻었다. 거울 조각이 손바닥에서 차갑게 빛난다.',
        en: 'You take one testimony imprint. The shard lies cold in your palm.' },
      { t: 'fx', fx: 'imprint:1' }
    ]
  },
  {
    id: '3-3', ch: 3, at: 'sea',
    title: { ko: '거울의 사주', en: 'Hired by the Mirror' },
    obj: { ko: '플리머스 여관에서 마틴의 소문을 듣자', en: 'Hear Martin’s rumour at the Plymouth inn' },
    steps: [
      { t: 'ti', ko: '3-3 · 거울의 사주', en: '3-3 · Hired by the Mirror' },
      { t: 'n', ko: '돌아가는 길에 돛 두 장이 항로를 막는다. 깃발에는 거울이 그려져 있다.',
        en: 'On the way back, two sails block the course. A mirror is painted on their flags.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '연맹이 직접 보낸 겁니다. 선장님, 이번엔 셋 중 하나입니다. 싸우거나, 달리거나, 가라앉거나.',
        en: 'The League sent them. Captain, there are three choices: fight, run, or go down.' },
      { t: 'b', kind: 'brig' },
      { t: 'n', ko: '바다가 다시 조용해졌다. 손에 쥔 거울 조각만 아직 차갑다.',
        en: 'The sea goes quiet again. Only the shard in your hand is still cold.' }
    ]
  },
  {
    id: '3-4', ch: 3, at: 'ply_tavern',
    title: { ko: '크레타의 소문', en: 'A Rumour from Crete' },
    obj: { ko: '크레타로 가자 — 뱀의 계단', en: 'Sail for Crete — the Serpent’s Stair' },
    steps: [
      { t: 'ti', ko: '3-4 · 크레타의 소문', en: '3-4 · A Rumour from Crete' },
      { t: 'n', ko: '여관. 마틴이 지도를 펼친다. 크레타 남부, 뱀의 계단.',
        en: 'The inn. Martin spreads a chart. Southern Crete — the Serpent’s Stair.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '아버지가 마지막으로 남긴 말이 있습니다. 뱀의 계단에 세 번째 증언이 있다고요.',
        en: 'The last thing your father said to me: the third testimony lies at the Serpent’s Stair.' },
      { t: 's', w: '그레타', we: 'Greta', r: '주모 · 소금과 그물', re: 'Innkeeper · The Salt & Net',
        ko: '그 바다로 가려면 해도가 필요해. 길드에서 1,200 G에 판다더라. …이번엔 내가 사 둘까?',
        en: 'You’ll need a chart for that water. The guild sells one for twelve hundred. …Shall I stand you this one?' },
      { t: 'fx', fx: 'ruin:unlock' },
      { t: 'n', ko: '그레타가 해도를 밀어 온다. 크레타 남부 해안에 작은 표식 하나가 찍혀 있다.',
        en: 'Greta slides the chart across. One small mark on the southern coast of Crete.' }
    ]
  },
  {
    id: '3-5', ch: 3, at: 'plymouth',
    title: { ko: '봉쇄 전령', en: 'The Blockade Courier' },
    obj: { ko: '크레타 남부 해안에 상륙하자 — 뱀의 계단', en: 'Land on the southern coast of Crete — the Serpent’s Stair' },
    steps: [
      { t: 'ti', ko: '3-5 · 봉쇄 전령', en: '3-5 · The Blockade Courier' },
      { t: 'n', ko: '부두에 리스본에서 온 전령이 쓰러져 있다. 옷자락에 거울 인장이 찍혀 있다.',
        en: 'A courier from Lisbon has collapsed on the quay. A mirror seal is stamped on his coat.' },
      { t: 's', w: '리스본 전령', we: 'Lisbon courier', r: '봉쇄 소식', re: 'Word of the blockade',
        ko: '리스본이… 막혔습니다. 바다가 거울로 덮였습니다. 일곱 개의 거울이…',
        en: 'Lisbon is… closed. The sea is covered with mirrors. Seven of them…' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '아버지의 거울은 하나였습니다. 나머지 여섯은 어디에 있습니까?',
        en: 'My father had one mirror. Where are the other six?' },
      { t: 'n', ko: '1부의 마지막 항로가 열린다. 뱀의 계단, 그리고 리스본의 봉쇄.',
        en: 'The last course of Part One opens: the Serpent’s Stair, and the blockade at Lisbon.' }
    ]
  },

  /* ===================== 후일담 「뱀의 계단」 ===================== */
  {
    id: '4-1', ch: 4, at: 'ruin1', numKo: '후일담 1', numEn: 'Afterword 1',
    title: { ko: '덩굴 입구', en: 'The Vine-Clad Entrance' },
    obj: { ko: '횃불을 들고 덩굴 입구 → 뱀 문양을 지나 성수 회랑으로', en: 'Torch in hand: enter the vine-clad stair, read the sigil, descend to the hall' },
    steps: [
      { t: 'ch', ko: '후일담 · 뱀의 계단', en: 'Afterword · The Serpent’s Stair' },
      { t: 'ti', ko: '후일담 1 · 덩굴 입구', en: 'Afterword 1 · The Vine-Clad Entrance' },
      { t: 'n', ko: '크레타 남부의 협곡. 덩굴이 덮인 계단이 바다 쪽으로 입을 벌리고 있다.',
        en: 'A gorge in southern Crete. A vine-covered stair opens its mouth toward the sea.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '여기까지 오는 동안 배가 세 번이나 방향을 바꿨습니다. 누군가 우리를 이끌고 있습니다.',
        en: 'The ship changed course three times on the way here. Someone is bringing us.' },
      { t: 'n', ko: '횃불에 불이 붙는다. 계단 아래에서 바람이 아니라 숨소리 같은 것이 올라온다.',
        en: 'The torch catches. From below the stair comes something that isn’t wind — more like breathing.' },
      { t: 'n', ko: '입구의 뱀 문양이 횃불 빛에 따라 눈을 뜬다. 바닥에는 발판이 흩어져 있다.',
        en: 'The serpent cut into the entrance opens its eyes in the torchlight. Plates are scattered across the floor.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '발판을 밟으면 문이 열립니다. 순서를 틀리면… 숨이 막히겠죠.',
        en: 'Step on the plates and the door opens. Get the order wrong and… we suffocate, I suppose.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '아버지는 이 계단을 걸어 내려갔습니다. 우리도 같은 길로 갑니다.',
        en: 'My father walked down this stair. We take the same road.' },
    ]
  },
  {
    id: '4-2', ch: 4, at: 'ruin2', numKo: '후일담 2', numEn: 'Afterword 2',
    title: { ko: '성수 회랑', en: 'The Hall of Still Water' },
    obj: { ko: '심부 제단으로 가자', en: 'Reach the altar at the heart' },
    steps: [
      { t: 'ti', ko: '후일담 2 · 성수 회랑', en: 'Afterword 2 · The Hall of Still Water' },
      { t: 'n', ko: '지하 2층의 물은 무릎까지 차 있다. 벽의 구멍에서 다트가 날아온다.',
        en: 'The water on the second level reaches your knees. Darts fly from holes in the wall.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '제단의 수수께끼는 둘째 석판이라고 했습니다. 기억하세요.',
        en: 'The riddle of the altar — the second slab. Remember it.' },
      { t: 'n', ko: '물결이 흔들릴 때마다 벽의 뱀 조각이 살아 움직이는 것 같다.',
        en: 'Each ripple makes the carved serpents on the wall seem to move.' }
    ]
  },
  {
    id: '4-3', ch: 4, at: 'ruin3', cut: 1, numKo: '후일담 3', numEn: 'Afterword 3',
    title: { ko: '심부 제단', en: 'The Altar at the Heart' },
    obj: { ko: '1부 완료', en: 'Part One complete' },
    steps: [
      { t: 'ti', ko: '후일담 3 · 심부 제단', en: 'Afterword 3 · The Altar at the Heart' },
      { t: 'n', ko: '제단이 숨을 쉰다. 청동 뱀의 눈이 꺼지고, 바닥에 세 번째 증언이 새겨진다.',
        en: 'The altar breathes. The bronze serpent’s eyes go dark, and a third testimony is cut into the floor.' },
      { t: 's', w: '제단의 목소리', we: 'The altar’s voice', r: '뱀의 계단 · 심부', re: 'The Serpent’s Stair',
        ko: '거울은 바다를 비추지 않는다. 바다가 거울을 비춘다.',
        en: 'The mirror does not reflect the sea. The sea reflects the mirror.' },
      { t: 'n', ko: '증언 각인 셋, 청동 사슬 열쇠, 그리고 리스본에서 알렉산드리아로 가는 항로 지도.',
        en: 'Three testimony imprints, a bronze chain key, and a chart from Lisbon to Alexandria.' },
      { t: 'fx', fx: 'reward:ruin' },
      { t: 'end' }
    ]
  }
];
