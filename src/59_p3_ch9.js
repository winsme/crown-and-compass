/* =========================================================================
   59 — 3부 Ch9 「청산」 (c9-1 ~ c9-10) — 1589년 3월 15일 · 베네치아 · 런던 · 인도 · 동아시아
   · 연맹의 항구 인수(1589-03-15). 12개 항구가 파산 위기 — 플리머스·리스본도 표적
   · 왕실 감찰 수락/거절 선택(p3_royal_accept) · 청산 집행선 해전 · 총수 엘레오노라의 편지
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

window.M9_SCENES = window.M9_SCENES || [];
window.M9_SCENES.push(
  {
    id: 'c9-1', num: '9-1', part: 3, ch: 9, at: 'sea',
    title: { ko: '청산의 날', en: 'The Day of Clearing' },
    obj: { ko: '베네치아로 항해하자 — 수리사의 탁자', en: 'Sail for Venice — the actuary’s table' },
    steps: [
      { t: 'ch', ko: 'Ch9 · 청산', en: 'Ch9 · The Clearing' },
      { t: 'ti', ko: '9-1 · 청산의 날', en: '9-1 · The Day of Clearing' },
      { t: 'n', ko: '1589년 3월 15일. 지중해의 아침 물빛이 회색으로 젖어 있다. 항구마다 검은 돛의 전령선이 닿았고, 파산한 항구 열두 곳의 창고 문에는 같은 봉인이 붙었다 — 저울 없는 닻.',
        en: '15 March 1589. The morning water of the Mediterranean is soaked grey. Black-sailed couriers have reached every port, and the same seal is fixed to the warehouse doors of twelve bankrupt harbours — a scale-less anchor.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '청산이 시작됐습니다. 연맹의 신용이 파산 항구 열두 곳을 한꺼번에 넘겨받는다고 합니다. 플리머스, 리스본, 베네치아, 말라카… 우리가 지나온 항구들입니다.',
        en: 'The clearing has begun. They say League credit takes over all twelve bankrupt ports at once. Plymouth, Lisbon, Venice, Malacca… every port we passed through.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '인수는 강제로 진행된다. 막을 수 있는 건 항구의 신용을 직접 세우는 것뿐이다. 베네치아로 가자.',
        en: 'The takeover goes ahead by force. The only way to stop it is to stand up the ports’ own credit. To Venice.' },
      { t: 'fx', fx: 'flag:p3_clearing_day|heg:iberia:anchor:+2|heg:med:anchor:+2|heg:india_sea:anchor:+2|heg:east_asia:anchor:+2|heg:west_eu:anchor:+2|heg:north_eu:anchor:+2|heg:africa:anchor:+2|heg:atlantic:anchor:+2' }
    ]
  },
  {
    id: 'c9-2', num: '9-2', part: 3, ch: 9, at: 'city:venice',
    title: { ko: '수리사의 탁자', en: 'The Actuary’s Table' },
    obj: { ko: '베네치아 상회로 가 모로시니 가문과 상단 연합을 맺자', en: 'Go to the Venice guild and align with the Morosini and the merchant league' },
    steps: [
      { t: 'ti', ko: '9-2 · 수리사의 탁자', en: '9-2 · The Actuary’s Table' },
      { t: 'n', ko: '베네치아. 산 마르코 광장 북쪽 회랑에 검은 천막이 드리워지고, 그 아래로 장부를 낀 사람들이 길게 줄을 서 있다. 탁자 하나에 아녜스 뒤부아와 로렌초 모로시니가 마주 앉아 있다.',
        en: 'Venice. Black awnings hang along the north arcade of St Mark’s, and under them a long queue of men clutch their account books. At one table Agnès Dubois sits face to face with Lorenzo Morosini.' },
      { t: 's', w: '아녜스 뒤부아', we: 'Agnès Dubois', r: '수리사 · 검은 닻 연맹', re: 'Actuary · Black Anchor League',
        ko: '호크 선장, 때맞춰 오셨군요. 청산은 이미 시작되었고, 이 도시도 오늘 저녁이면 연맹의 장부에 넘어갑니다. 선장의 배도 예외가 아니지요.',
        en: 'Captain Hawk, you are just in time. The clearing has begun, and by tonight this city belongs in the League’s ledger. As does your ship.' },
      { t: 's', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 책략가', re: 'Venetian schemer',
        ko: '우리 둘 다 이 탁자에 앉아 본 적이 있지. 은 거래의 중개인 자리에 연맹의 대리인이 마주 앉았던 그 밤 — 나는 마다가스카르의 은을 두 번 세어 팔았어.',
        en: 'You and I have both sat at a table like this. The night a League agent sat across from me at the silver broker’s table, I sold Madagascar silver counted twice.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '로렌초, 당신의 가문이 그 장부에 서명했다. 지금은 어느 쪽입니까?',
        en: 'Lorenzo, your house signed that ledger. Whose side are you on now?' },
      { t: 's', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 책략가', re: 'Venetian schemer',
        ko: '내 가문의 도시가 오늘 저녁 연맹의 창고로 바뀐다면, 내 서명은 이미 끝난 셈이지. 베네치아 상단은 내가 설득하겠다. 호크, 상회로 가세.',
        en: 'If my family’s city becomes a League warehouse by tonight, my signature is already spent. I will bring the Venetian merchants round myself. Hawk — to the guild.' },
      { t: 'fx', fx: 'test:E3-lorenzo:owned|flag:p3_lorenzo_ally|clue:e3_silver|heg:med:grey:+2' }
    ]
  },
  {
    id: 'c9-3', num: '9-3', part: 3, ch: 9, at: 'room:venice_guild',
    title: { ko: '상단 연합', en: 'The Merchants’ League' },
    obj: { ko: '런던으로 항해하자 — 왕실의 감찰', en: 'Sail for London — the royal inspection' },
    steps: [
      { t: 'ti', ko: '9-3 · 상단 연합', en: '9-3 · The Merchants’ League' },
      { t: 'n', ko: '베네치아 상회. 로렌초가 상회 서기 앞에 은 거래 장부와 가문의 인장을 펼쳐 놓는다. 방 안의 상인들이 숨을 죽인 채 탁자를 내려다본다.',
        en: 'The Venice guild. Before the guild clerk Lorenzo spreads the silver ledger and his family seal. The merchants in the room hold their breath over the table.' },
      { t: 's', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 책략가', re: 'Venetian schemer',
        ko: '베네치아 상단은 오늘부터 이중 장부를 쓰지 않는다. 우리 은은 한 번만 팔고, 그 값을 상회 장부에 공개한다. 호크 — 당신이 동방 무역 장부를 되찾은 자로서 증인이 되어 주게.',
        en: 'From today the Venetian merchants keep no double ledger. Our silver is sold once, and its price is opened in the guild book. Hawk — stand as witness, you who recovered the eastern trade ledger.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '증인이 되겠습니다. 그리고 이 도시의 이름으로 — 연맹의 청산을 거부합니다.',
        en: 'I will witness it. And in this city’s name, I refuse the League’s clearing.' },
      { t: 's', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 책략가', re: 'Venetian schemer',
        ko: '좋다. 다음은 런던이다. 왕실이 감찰을 보내면 청산은 힘을 잃지 — 아니면 왕실이 연맹 편에 설 수도 있다. 어느 쪽이든 먼저 도착해야 한다.',
        en: 'Good. Next is London. If the Crown sends an inspection, the clearing loses its footing — or the Crown may side with the League. Either way we must arrive first.' },
      { t: 'fx', fx: 'flag:p3_venice_saved|clue:c9_clearing|heg:med:crown:+3|heg:med:anchor:-4|fame:12' }
    ]
  },
  {
    id: 'c9-4', num: '9-4', part: 3, ch: 9, at: 'london',
    title: { ko: '왕실 감찰', en: 'The Royal Inspection' },
    obj: { ko: '런던 앞바다로 나가 청산 집행선을 막자', en: 'Put out off London and stop the clearing enforcer' },
    steps: [
      { t: 'ti', ko: '9-4 · 왕실 감찰', en: '9-4 · The Royal Inspection' },
      { t: 'n', ko: '런던. 화이트홀 궁전의 창문마다 촛불이 밝혀져 있고, 부두에는 왕실의 깃발을 단 배들이 빼곡하다. 궁정 서기 체임벌린 윈덤이 계단 위에서 기다리고 있다.',
        en: 'London. Candles burn in every window of Whitehall, and ships under royal colours crowd the quay. Court secretary Wyndham waits at the head of the stairs.' },
      { t: 's', w: '체임벌린 윈덤', we: 'Chamberlain Wyndham', r: '궁정 서기 · 여왕의 사절', re: 'Court secretary · the Queen’s envoy',
        ko: '호크 선장. 궁정은 검은 닻 연맹의 「청산」을 알고 있소. 왕실은 감찰관을 보내 항구들의 장부를 조사할 수 있지만 — 선장이 감찰 수락의 서명을 해야 그 명분이 선다.',
        en: 'Captain Hawk. The court knows of the Black Anchor League’s Clearing. The Crown may send inspectors to examine the ports’ ledgers — but the warrant has force only if you sign to accept the royal inspection.' },
      { t: 'c', ko: '왕실의 감찰을 어떻게 할까?', en: 'What will you do about the royal inspection?', o: [
        { ko: '왕실 감찰을 수락한다 — 왕실의 이름으로 연맹의 청산을 조사한다', en: 'Accept the royal inspection — examine the clearing in the Crown’s name', fx: 'flag:p3_royal_accept|royal:10|fame:8|heg:west_eu:crown:+4|heg:west_eu:anchor:-3' },
        { ko: '거절한다 — 항구의 신용은 항구가 스스로 세운다', en: 'Refuse — the ports will stand up their own credit', fx: 'flag:p3_royal_refuse|fame:8|heg:west_eu:grey:+4|heg:west_eu:anchor:-2' }
      ] },
      { t: 's', w: '체임벌린 윈덤', we: 'Chamberlain Wyndham', r: '궁정 서기 · 여왕의 사절', re: 'Court secretary · the Queen’s envoy',
        ko: '…좋소. 어느 쪽이든 왕실은 이제 이 청산을 눈여겨보게 될 것이오. 다만 서두르시오 — 연맹의 청산 집행선이 이미 런던 앞바다에 닿았소.',
        en: '…Very well. Either way the Crown now keeps its eye on this clearing. But make haste — the League’s clearing enforcer has already reached the waters off London.' },
      { t: 'fx', fx: 'flag:p3_london_seen|heg:west_eu:grey:+2' }
    ]
  },
  {
    id: 'c9-5', num: '9-5', part: 3, ch: 9, at: 'sea', cut: 1,
    title: { ko: '연맹 청산 집행선', en: 'The League Clearing Enforcer' },
    obj: { ko: '청산 집행선을 격퇴하자', en: 'Drive off the clearing enforcer' },
    steps: [
      { t: 'ti', ko: '9-5 · 연맹 청산 집행선', en: '9-5 · The League Clearing Enforcer' },
      { t: 'n', ko: '런던 앞바다. 검은 돛을 가득 올린 큰 갤리온 한 척이 항구 어귀를 막아섰다. 선수에는 저울 없는 닻 — 청산 집행선이다. 그 뒤로 플리머스 쪽 항로가 희미하게 보인다.',
        en: 'Off London. A great galleon under full black canvas bars the mouth of the port. On her bow a scale-less anchor — the clearing enforcer. Beyond her the Plymouth lane lies faint on the water.' },
      { t: 's', w: '연맹 호위선 선장', we: 'League escort captain', r: '검은 닻 연맹', re: 'Black Anchor League',
        ko: '이 항구의 청산은 오늘로 끝났다. 호크 가문의 배는 즉시 항로를 비켜라. 이것이 마지막 통고다.',
        en: 'This port’s clearing is ended as of today. Hawk ship, clear the lane at once. This is the last notice.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '플리머스의 빚은 내가 진다. 이 항구는 넘겨줄 수 없다.',
        en: 'I owe Plymouth’s debt myself. This port is not yours to take.' },
      { t: 'b', kind: 'clearing_galleon' },
      { t: 'n', ko: '청산 집행선의 돛이 타며 검은 재가 바다 위로 흩날린다. 항구의 종이 울리고, 부두에서 사람들이 배를 향해 손을 흔든다.',
        en: 'The enforcer’s canvas burns and black ash scatters over the water. The harbour bell rings out, and from the quay the townsfolk wave towards your ship.' },
      { t: 'fx', fx: 'flag:p3_clearing_beaten|flag:p3_west_saved|clue:c9_clearing|heg:west_eu:crown:+3|heg:west_eu:anchor:-4|fame:12' }
    ]
  },
  {
    id: 'c9-6', num: '9-6', part: 3, ch: 9, at: 'city:goa',
    title: { ko: '고아의 후추 창고를 지켜라', en: 'Hold the Pepper Stores of Goa' },
    obj: { ko: '부산포로 항해하자 — 조정의 이름으로', en: 'Sail for Busanpo — in the court’s name' },
    steps: [
      { t: 'ti', ko: '9-6 · 고아의 후추 창고를 지켜라', en: '9-6 · Hold the Pepper Stores of Goa' },
      { t: 'n', ko: '고아. 만도비 강 부두에 청산 전령이 세운 검은 깃발이 펄럭인다. 붉은 성벽 아래 후추 창고들의 문이 굳게 닫혀 있고, 상인들이 상회 앞에 모여 있다.',
        en: 'Goa. A black clearing flag flutters on the Mandovi quay. Below the red walls the pepper stores stand shut, and merchants gather before the guild.' },
      { t: 's', w: '아르준 나이르', we: 'Arjun Nair', r: '몬순 항해사 · 고아', re: 'Monsoon navigator · Goa',
        ko: '말라바르의 후추 창고가 전부 연맹의 담보로 잡혔소. 코친도, 캘리컷도 같은 편지를 받았지. 몬순을 타면 하루면 닿소 — 선장, 함께 가시오.',
        en: 'Every pepper store of Malabar is pledged to the League. Cochin and Calicut got the same letter. On the monsoon it is a day’s sail — come with me, Captain.' },
      { t: 's', w: '상회장 비크람', we: 'Vikram the Guild Master', r: '상회장 · 인도·동남아', re: 'Guild Master · India & Southeast Asia',
        ko: '우리는 은을 판매한 값으로 빚을 갚지 않겠소. 후추를 우리 손으로 팔아 상회의 신용을 세우겠소. 선장이 증인이 되어 이 장부에 서명해 주시오.',
        en: 'We will not pay our debt with the price of sold silver. We will sell our pepper with our own hands and stand up our guild’s credit. Sign this book as witness, Captain.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '서명하겠습니다. 그리고 이 항구의 이름으로 — 청산을 거부합니다.',
        en: 'I will sign. And in this port’s name — I refuse the clearing.' },
      { t: 'fx', fx: 'flag:p3_goa_saved|heg:india_sea:crown:+3|heg:india_sea:anchor:-4|fame:12' }
    ]
  },
  {
    id: 'c9-7', num: '9-7', part: 3, ch: 9, at: 'city:busanpo', cg: 'p3_ch9_busanpo',
    title: { ko: '부산포의 포문', en: 'The Guns of Busanpo' },
    obj: { ko: '마카오로 항해하자 — 은과 도자기의 값', en: 'Sail for Macao — the price of silver and porcelain' },
    steps: [
      { t: 'ti', ko: '9-7 · 부산포의 포문', en: '9-7 · The Guns of Busanpo' },
      { t: 'n', ko: '부산포. 초승달 모양 포구에 조선의 판옥선들이 줄지어 매여 있고, 돌성벽 위로 검은 돛의 청산 전령이 올라가 깃발을 꽂으려 한다. 석축 부두에는 관아 관리들이 모여 있다.',
        en: 'Busanpo. In the crescent harbour Joseon panokseons lie in a row, and on the stone wall a black-sailed clearing herald is about to plant his flag. Officials gather on the masonry quay.' },
      { t: 's', w: '박도현', we: 'Park Dohyeon', r: '수군 포술장 · 부산포', re: 'Naval gunner · Busanpo',
        ko: '이 항구의 포문은 아직 조선의 것이다. 밀수선 화물 명세에 적힌 이름은 조정으로 올려 보냈다 — 이제 상관의 청산도 빛을 잃었소.',
        en: 'The guns of this harbour are still Joseon’s. The names on the smuggler manifest have gone up to the court — and now even my superior’s clearing has lost its force.' },
      { t: 's', w: '상회장 황', we: 'Hwang the Guild Master', r: '상회장 · 동아시아', re: 'Guild Master · East Asia',
        ko: '조정의 문서가 도착하면 연맹의 청산은 부산포에서 효력이 없소. 그 문서를 나르는 배에 선장의 깃을 걸어 주시오 — 조정 문서와 함께라면 아무도 막지 못하오.',
        en: 'Once the court’s papers arrive, the League’s clearing has no force at Busanpo. Fly your colours on the ship that carries them — with the court’s papers no one can stop it.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '조정 문서와 함께 청산을 거부하는 성명을 마카오로 보내겠습니다.',
        en: 'I will send the court’s papers and a refusal of the clearing to Macao.' },
      { t: 'fx', fx: 'flag:p3_busanpo_saved|heg:east_asia:crown:+3|heg:east_asia:anchor:-4|fame:12' }
    ]
  },
  {
    id: 'c9-8', num: '9-8', part: 3, ch: 9, at: 'city:macau',
    title: { ko: '은의 값, 도자기의 값', en: 'The Price of Silver, the Price of Porcelain' },
    obj: { ko: '아조레스로 항해하자 — 일곱 번째 증언', en: 'Sail for the Azores — the seventh testimony' },
    steps: [
      { t: 'ti', ko: '9-8 · 은의 값, 도자기의 값', en: '9-8 · The Price of Silver, the Price of Porcelain' },
      { t: 'n', ko: '마카오. 홍등 거리 상회 창고의 문이 활짝 열려 있고, 은괴와 청화백자 상자가 부두로 쏟아져 나온다. 린웨이가 주판을 두드리며 장부를 펼친다.',
        en: 'Macao. The doors of the Lantern Street warehouse stand wide, and chests of silver and blue-and-white porcelain pour onto the quay. Lin Wei clicks her abacus over the open ledger.' },
      { t: 's', w: '린웨이', we: 'Lin Wei', r: '은·도자기 교역상 · 마카오', re: 'Silver & porcelain trader · Macao',
        ko: '연맹이 은 값을 한 순간에 끌어올리고 도자기를 싸게 쓸어 담았습니다. 서류를 파헤쳐 보니 — 청산 자금의 절반이 마카오의 은과 도자기에서 나왔더군요. 제 장부에 그 흐름을 뒤집어 적어 두었습니다.',
        en: 'The League drove the silver price up in a moment and swept up porcelain cheap. Going through the papers — half their clearing funds came out of Macao’s silver and porcelain. I have written that flow backwards in my ledger.' },
      { t: 's', w: '린웨이', we: 'Lin Wei', r: '은·도자기 교역상 · 마카오', re: 'Silver & porcelain trader · Macao',
        ko: '이제 은과 도자기는 시장에서 공개된 값으로만 거래됩니다. 연맹의 계산이 어긋나기 시작했어요. 선장, 당신이 이 장부에 서명해 주세요.',
        en: 'From now on silver and porcelain trade only at the public price. The League’s reckoning has begun to slip. Captain — sign this ledger for me.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '서명하겠습니다. 그리고 아조레스로 가겠습니다 — 일곱 증언이 거기서 만납니다.',
        en: 'I will sign. And then to the Azores — the seven testimonies meet there.' },
      { t: 'fx', fx: 'flag:p3_macau_saved|flag:p3_ch9_done|heg:east_asia:grey:+3|heg:east_asia:anchor:-3|fame:12' }
    ]
  },
  {
    id: 'c9-9', num: '9-9', part: 3, ch: 9, at: 'sea', cut: 1,
    title: { ko: '총수의 편지', en: 'The Grand Master’s Letter' },
    obj: { ko: '아조레스로 항해하자', en: 'Sail for the Azores' },
    steps: [
      { t: 'ti', ko: '9-9 · 총수의 편지', en: '9-9 · The Grand Master’s Letter' },
      { t: 'n', ko: '대서양. 검은 돛의 작은 전령선 한 척이 「{ship}」 곁을 스치며 봉인된 편지를 던지고 사라진다. 봉인에는 저울 없는 닻 — 편지를 펴자, 잉크처럼 또렷한 목소리가 바다 위에 울린다.',
        en: 'The Atlantic. A small black-sailed courier skims past the {ship}, drops a sealed letter, and is gone. The seal bears a scale-less anchor — opened, the letter speaks over the water in a voice as clear as ink.' },
      { t: 's', w: '엘레오노라 반 데르 베르흐', we: 'Eleonora van der Bergh', r: '연맹 창립자 · 총수', re: 'Founder of the League · Grand Master',
        ko: '호크 선장. 나는 엘레오노라 반 데르 베르흐다. 스무 해 전, 바다가 나를 배신했을 때 나는 결심했지. 바다는 언제나 배신한다. 그렇다면 그 배신을 미리 사 두자고.',
        en: 'Captain Hawk. I am Eleonora van der Bergh. Twenty years ago the sea betrayed me, and I made up my mind: the sea will always betray you — so buy the betrayal in advance.' },
      { t: 's', w: '엘레오노라 반 데르 베르흐', we: 'Eleonora van der Bergh', r: '연맹 창립자 · 총수', re: 'Founder of the League · Grand Master',
        ko: '네가 내 장부를 흐트러뜨렸다. 하지만 장부를 흐트러뜨리는 일도 내 계산 안에 들어 있지. 아조레스로 오너라. 일곱 증언이 모이는 자리라면 나도 관심이 있으니.',
        en: 'You have upset my reckoning. But even an upset reckoning sits inside the odds. Come to the Azores — if seven testimonies are to meet there, I too have an interest.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '…편지가 저절로 말을 거는 것 같았습니다. 엘레오노라 — 이 모든 계산이 시작된 자리의 이름이지요.',
        en: '…It was as though the letter spoke on its own. Eleonora — the name where all this reckoning began.' },
      { t: 'fx', fx: 'flag:p3_eleonora_letter|heg:atlantic:anchor:+2|heg:atlantic:grey:+2' }
    ]
  },
  {
    id: 'c9-10', num: '9-10', part: 3, ch: 9, at: 'sea',
    title: { ko: '아조레스로', en: 'To the Azores' },
    obj: { ko: '아조레스에 상륙하자 — 일곱 증언이 모이는 곳', en: 'Land at the Azores — where seven testimonies meet' },
    steps: [
      { t: 'ti', ko: '9-10 · 아조레스로', en: '9-10 · To the Azores' },
      { t: 'n', ko: '대서양 한가운데. 청산의 날이 지나간 뒤 바다는 조금 다르게 보인다. 항구마다 공개된 장부가 걸리고, 검은 돛의 전령선들은 하나둘 자취를 감추었다.',
        en: 'Mid-Atlantic. Since the day of clearing the sea looks a little different. Public ledgers hang at every port, and the black-sailed couriers have slipped away one by one.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '아조레스가 눈앞입니다. 선장님 — 그 섬에는 이미 다른 깃의 배들이 닻을 내리고 있습니다. 베네치아 자주색, 네덜란드 검은 돛, 엘미나의 청동 깃까지.',
        en: 'The Azores lie ahead. Captain — ships of other colours already ride at anchor there. Venetian purple, Dutch black canvas, even Elmina’s bronze pennant.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '일곱이다. 일곱 시점이 모이는 거다. 원본 증서를 펼칠 준비를 해라.',
        en: 'Seven. The seven eyes are gathering. Make ready to unfold the original deed.' },
      { t: 'fx', fx: 'flag:p3_to_azores|flag:p3_all_now|fame:8|heg:atlantic:grey:+2' }
    ]
  }
);
