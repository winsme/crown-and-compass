/* =========================================================================
   57 — 3부 Ch7 「밀수선」 (c7-1 ~ c7-10) — 1588년 11월 · 마카오 · 나가사키 · 말라카
   · 은·화약 밀수선단(1588-11-02). 동방 무역 장부가 검은 돛으로 넘어간다.
   · 두아르테 멜루(밀수선단 선장) · 린웨이 · 상회장 황 · 강도윤 · 다리우스 투레 · 상회장 비크람
   · 해전 2회: 은·화약 밀수 정크 → 밀수선단 기함 「은의 돛」(보스전)
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

window.M9_SCENES = window.M9_SCENES || [];
window.M9_SCENES.push(
  {
    id: 'c7-1', num: '7-1', part: 3, ch: 7, at: 'sea',
    title: { ko: '동방으로', en: 'Eastward' },
    obj: { ko: '마카오로 항해하자 — 홍등 거리의 은과 화약', en: 'Sail for Macao — silver and powder on Lantern Street' },
    steps: [
      { t: 'cht', ko: '3부 · 은과 화약의 동쪽', en: 'Part Three · Silver and Powder in the East' },
      { t: 'ch', ko: 'Ch7 · 밀수선', en: 'Ch7 · The Smuggler' },
      { t: 'ti', ko: '7-1 · 동방으로', en: '7-1 · Eastward' },
      { t: 'n', ko: '1588년 11월 2일. 아프리카를 돌아 인도양으로 들어선 「{ship}」의 돛에 몬순이 불어든다. 카파에서 얻은 이름 — 검은 닻 연맹 — 이제 그 이름이 동쪽 바다에서 다시 고개를 든다.',
        en: '2 November 1588. Rounding Africa into the Indian Ocean, the {ship} catches the monsoon. The name won at Kaffa — the Black Anchor League — lifts its head again on eastern waters.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님, 고아와 말라카의 상회에서 같은 전갈이 왔습니다. 마카오와 나가사키에 은과 화약을 싣는 밀수선단이 떴다고 합니다. 화물의 수신인이 전부 「닻」이래요.',
        en: 'Captain — the guild houses at Goa and Malacca send the same message. A smuggler fleet carrying silver and powder has sailed for Macao and Nagasaki. Every consignee is “the Anchor.”' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '동방 무역 장부까지 실려 있다고 했습니까?',
        en: 'Did they say the eastern trade ledger is aboard as well?' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '예. 장부가 연맹으로 넘어가면 동방의 은과 향신료 값은 전부 그들의 셈이 됩니다. 늦으면 배가 먼저 출항한다고 했습니다.',
        en: 'Aye. If that ledger passes to the League, the price of every eastern silver and spice is theirs to reckon. If we are late, the ships sail first.' },
      { t: 'n', ko: '바다는 넓고, 몬순은 짧다. 선수는 마카오를 향한다. — 3부 「은과 화약의 동쪽」의 첫 돛이 올랐다.',
        en: 'The sea is wide and the monsoon is short. The bow turns for Macao. — The first sail of Part Three, Silver and Powder in the East, is raised.' },
      { t: 'fx', fx: 'flag:p3_started|flag:p3_ch7|heg:india_sea:anchor:+2|heg:east_asia:anchor:+2' }
    ]
  },
  {
    id: 'c7-2', num: '7-2', part: 3, ch: 7, at: 'city:macau',
    title: { ko: '홍등 거리', en: 'Lantern Street' },
    obj: { ko: '마카오 상회에서 밀수선단의 명세를 확인하자', en: 'Check the smuggler manifests at the Macao guild' },
    steps: [
      { t: 'ti', ko: '7-2 · 홍등 거리', en: '7-2 · Lantern Street' },
      { t: 'n', ko: '마카오. 붉은 등롱이 늘어선 좁은 거리 너머로 성바울 성당의 석조 파사드와 큰 계단이 하늘을 받치고 있다. 은괴 상자와 청화백자를 실은 수레가 거리를 오가고, 그 옆으로 검은 옷의 서기들이 조용히 장부를 넘긴다.',
        en: 'Macao. Beyond the narrow street hung with red lanterns, the stone front of St Paul’s lifts its great stair towards the sky. Carts of silver chests and blue-and-white porcelain pass along the road, and beside them clerks in black quietly turn pages.' },
      { t: 's', w: '린웨이', we: 'Lin Wei', r: '은·도자기 교역상 · 마카오', re: 'Silver & porcelain trader · Macao',
        ko: '호크 선장이군요. 마카오의 장부를 펼쳐 보니 당신이 이 항구에 온 이유가 벌써 적혀 있더군요.',
        en: 'Captain Hawk. I had only to open Macao’s ledger and your reason for coming was already written there.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '장부에 적혀 있다고요?',
        en: 'Written in the ledger?' },
      { t: 's', w: '린웨이', we: 'Lin Wei', r: '은·도자기 교역상 · 마카오', re: 'Silver & porcelain trader · Macao',
        ko: '은괴 서른 상자와 화약 통이 나가사키로 빠져나갔습니다. 명세에는 전부 「도자기」라고 적혀 있지만요. 이 거리의 상인들은 그 서류를 「검은 돛의 명세」라고 부릅니다.',
        en: 'Thirty chests of silver and casks of powder have slipped out for Nagasaki — all entered as “porcelain.” The merchants of this street call those papers the black-sail manifests.' },
      { t: 'n', ko: '거리 모퉁이에서 푸른 군복의 조선 장교가 다가온다. 어깨에 소금기와 화약 냄새가 밴 사내 — 부산포 수군의 강도윤이다.',
        en: 'From the corner of the street a Joseon officer in navy comes forward, salt and powder in the smell of his coat — Doyun Kang of the Busanpo naval station.' },
      { t: 's', w: '강도윤', we: 'Doyun Kang', r: '부산포 수군 장교', re: 'Naval officer · Busanpo',
        ko: '호크 가문의 선장. 나는 강도윤이다. 부산포를 떠나 마카오까지 왔지만, 내가 쫓던 밀수선의 화물 명세에는 내 상관의 이름이 적혀 있었다.',
        en: 'Captain of the Hawk line. I am Doyun Kang. I came from Busanpo to Macao, and on the manifest of the smuggler I chased stands my own superior’s name.' },
      { t: 's', w: '강도윤', we: 'Doyun Kang', r: '부산포 수군 장교', re: 'Naval officer · Busanpo',
        ko: '조선으로 갈 화약이 여기서 검은 돛으로 바뀐다. 이 배들을 멈추지 못하면 다음 겨울 바다가 어느 쪽 편이 될지 알 수 없소.',
        en: 'The powder meant for Joseon changes into black sails here. If these ships are not stopped, no one will know which side the sea favours next winter.' },
      { t: 'fx', fx: 'clue:e3_manifest|test:E3-doyun:owned|flag:p3_macau_seen|heg:east_asia:anchor:+1' }
    ]
  },
  {
    id: 'c7-3', num: '7-3', part: 3, ch: 7, at: 'room:macau_guild', cg: 'ch7_ledger',
    title: { ko: '흑등 장부', en: 'The Black-Lantern Ledger' },
    obj: { ko: '린웨이와 밀수선단의 다음 항로를 확인하자', en: 'Confirm the smuggler fleet’s next course with Lin Wei' },
    steps: [
      { t: 'ti', ko: '7-3 · 흑등 장부', en: '7-3 · The Black-Lantern Ledger' },
      { t: 'n', ko: '마카오 상회. 밖의 홍등 거리와 달리 방 안은 푸른 등잔불뿐이다. 상회장 황이 책상 위에 은괴 상자와 장부를 늘어놓고 주판을 튕기고 있다.',
        en: 'The Macao guild. Unlike Lantern Street, the room is lit by blue lamps. Guild Master Hwang sets chests of silver beside his ledgers and clicks his abacus.' },
      { t: 's', w: '상회장 황', we: 'Hwang the Guild Master', r: '상회장 · 동아시아', re: 'Guild Master · East Asia',
        ko: '동방 무역 장부가 이번 달에만 세 번 주인을 바꿨습니다. 마카오에서 나가사키로, 나가사키에서 다시 말라카로. 마지막 장부는 배에 실린 채 해협으로 빠져나갔지요.',
        en: 'The eastern trade ledger has changed hands three times this month alone: Macao to Nagasaki, Nagasaki to Malacca. The last ledger went aboard a ship and slipped out into the strait.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '그 장부에 무엇이 적혀 있습니까?',
        en: 'What stands written in that ledger?' },
      { t: 's', w: '상회장 황', we: 'Hwang the Guild Master', r: '상회장 · 동아시아', re: 'Guild Master · East Asia',
        ko: '은과 도자기, 화약, 그리고 어느 상회가 누구에게 빚을 졌는지가 적혀 있습니다. 이 장부가 검은 닻의 손에 들어가는 날, 동방의 상회는 모두 그들의 거래처로 전락하지요. 신용이 곧 빚이라는 건 선장도 잘 아실 겁니다.',
        en: 'Silver, porcelain, powder — and which guild owes what to whom. The day this ledger falls into the Black Anchor’s hands, every guild in the East becomes their client. You know as well as I that credit is only debt in finer clothes.' },
      { t: 's', w: '린웨이', we: 'Lin Wei', r: '은·도자기 교역상 · 마카오', re: 'Silver & porcelain trader · Macao',
        ko: '밀수선단의 기함은 「은의 돛」, 선장은 두아르테 멜루입니다. 포르투갈 사람이지만 어느 나라 깃도 달고 있지 않지요. 그 배는 나가사키에 들른 뒤 말라카 해협으로 되돌아갑니다.',
        en: 'Their flagship is the “Silver Sail,” under Duarte Melo — a Portuguese who flies no nation’s colours. She calls at Nagasaki, then turns back into the Malacca Strait.' },
      { t: 's', w: '상회장 황', we: 'Hwang the Guild Master', r: '상회장 · 동아시아', re: 'Guild Master · East Asia',
        ko: '나가사키로 가 보십시오. 구라의 창고 장부와 배에 실린 화물이 벌써 서로 맞지 않습니다. 그 틈이 곧 증거가 될 겁니다.',
        en: 'Go to Nagasaki. The Gura’s warehouse lists and the cargoes in the holds already disagree. That gap is your proof.' },
      { t: 'fx', fx: 'flag:p3_ledger_lead|clue:e3_powder|heg:east_asia:grey:+2' }
    ]
  },
  {
    id: 'c7-4', num: '7-4', part: 3, ch: 7, at: 'city:macau',
    title: { ko: '도자기 상자', en: 'The Porcelain Cases' },
    obj: { ko: '나가사키로 항해하자 — 구라의 창고와 밀수선', en: 'Sail for Nagasaki — the Gura’s warehouse and the smugglers' },
    steps: [
      { t: 'ti', ko: '7-4 · 도자기 상자', en: '7-4 · The Porcelain Cases' },
      { t: 'n', ko: '항구 창고 앞. 「도자기」라고 적힌 나무 상자들이 잔교로 옮겨지고 있다. 상자 하나가 비틀리자 뚜껑 틈으로 검은 가루가 떨어진다 — 화약이다.',
        en: 'Before the harbour store, wooden cases marked “porcelain” are carried to the pier. One tips, and black grains spill from the lid — gunpowder.' },
      { t: 's', w: '린웨이', we: 'Lin Wei', r: '은·도자기 교역상 · 마카오', re: 'Silver & porcelain trader · Macao',
        ko: '보셨지요. 화약은 세관의 장부에 오르지 않습니다. 은은 오르고, 화약은 도자기로 바뀌어 오르지요. 저는 그 이중 장부를 오 년째 봐 왔습니다.',
        en: 'You see it. Powder never enters the customs books. Silver does, and powder enters as porcelain. I have watched that double ledger for five years.' },
      { t: 'c', ko: '린웨이의 제안을 어떻게 할까?', en: 'What will you do with Lin Wei’s offer?', o: [
        { ko: '이중 장부의 사본을 받아 장부에 적는다', en: 'Take a copy of the double ledger for your own record', fx: 'clue:e3_silver|fame:6|flag:p3_linwei_copy' },
        { ko: '나가사키로 먼저 가 밀수선을 막겠다고 말한다', en: 'Say you will sail for Nagasaki first and stop the smugglers', fx: 'clue:e3_silver|royal:5|flag:p3_linwei_swift' }
      ] },
      { t: 's', w: '린웨이', we: 'Lin Wei', r: '은·도자기 교역상 · 마카오', re: 'Silver & porcelain trader · Macao',
        ko: '나가사키의 구라에는 제 통역이 있습니다. 「은의 돛」이 구라에 닿기 전에 도착하셔야 합니다. 늦으면 장부는 이미 검은 돛 위에 있을 테니까요.',
        en: 'I have an interpreter at the Gura in Nagasaki. You must arrive before the “Silver Sail” touches the Gura — or the ledger will already be under black sail.' },
      { t: 'fx', fx: 'flag:p3_porcelain_seen|heg:east_asia:crown:+1' }
    ]
  },
  {
    id: 'c7-5', num: '7-5', part: 3, ch: 7, at: 'city:nagasaki',
    title: { ko: '구라의 밤', en: 'Night at the Gura' },
    obj: { ko: '나가사키 앞바다로 나가 밀수선을 막자', en: 'Put out off Nagasaki and stop the smuggler' },
    steps: [
      { t: 'ti', ko: '7-5 · 구라의 밤', en: '7-5 · Night at the Gura' },
      { t: 'n', ko: '나가사키. 부채꼴 석판 출입교를 건너 만 안쪽에 떠 있는 데지마 위로 흰 회벽 구라의 창문 불빛이 번진다. 부두에는 푸른 등불 아래 흰 회벽 교역소와 기와지붕 상가가 겹치고, 만의 물 위에는 붉은 돛의 낯선 배 한 척이 정박해 있다.',
        en: 'Nagasaki. Across the fan-shaped stone bridge, lamplight from the white Gura spills over Dejima in the bay. Blue lanterns glow on the quay beside white-walled trade houses and tiled shops, and on the still water a strange ship with red sails lies at anchor.' },
      { t: 's', w: '린웨이', we: 'Lin Wei', r: '은·도자기 교역상 · 마카오', re: 'Silver & porcelain trader · Macao',
        ko: '저 붉은 돛이 「은의 돛」입니다. 낮에는 도자기 배로, 밤에는 은과 화약 배로 바뀌지요. 구라 창고의 명세와 배의 화물이 지금도 어긋나 있습니다.',
        en: 'Those red sails are the “Silver Sail.” By day she is a porcelain trader, by night a ship of silver and powder. Even now the Gura’s lists and her cargo disagree.' },
      { t: 's', w: '두아르테 멜루', we: 'Duarte Melo', r: '밀수선단 선장 · 검은 닻 연맹', re: 'Smuggler fleet captain · Black Anchor League',
        ko: '호크 가문의 배? 카파에서 우리를 쫓아왔다는 소문은 들었소. 이런 작은 섬까지 따라오다니 — 장부가 그만큼 탐이 나시오?',
        en: 'A Hawk ship? I heard you chased us out of Kaffa. To follow us to a little island like this — is the ledger worth that much to you?' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '당신이 싣고 있는 건 장부가 아니라 동방 상회들의 빚이다. 내려놓으시오.',
        en: 'What you carry is not a ledger — it is the debt of every eastern guild. Set it down.' },
      { t: 's', w: '두아르테 멜루', we: 'Duarte Melo', r: '밀수선단 선장 · 검은 닻 연맹', re: 'Smuggler fleet captain · Black Anchor League',
        ko: '빚은 원래 다른 사람 손에 있어야 재미있는 법이오. 받으려면 바다로 나오시오. 「은의 돛」은 깊은 물을 좋아하니까.',
        en: 'Debt is only interesting in someone else’s hands. If you want it back, come out on the water. The “Silver Sail” likes deep water.' },
      { t: 'fx', fx: 'clue:e3_powder|flag:p3_nagasaki_seen|heg:east_asia:anchor:+1' }
    ]
  },
  {
    id: 'c7-6', num: '7-6', part: 3, ch: 7, at: 'sea', cut: 1,
    title: { ko: '은과 화약의 정크', en: 'The Silver-and-Powder Junk' },
    obj: { ko: '나가사키 앞바다에서 밀수선 정크와 맞서자', en: 'Face the smuggler junk off Nagasaki' },
    steps: [
      { t: 'ti', ko: '7-6 · 은과 화약의 정크', en: '7-6 · The Silver-and-Powder Junk' },
      { t: 'n', ko: '나가사키 앞바다. 「은의 돛」은 안개 속으로 몸을 숨기고, 대신 붉은 돛을 접은 큰 정크 한 척이 길을 막아선다. 화약 통을 갑판에 실은 밀수선이다.',
        en: 'Off Nagasaki. The “Silver Sail” slips into the mist, and instead a great junk with furled red canvas bars the way — a smuggler with powder casks lashed to her deck.' },
      { t: 's', w: '두아르테 멜루', we: 'Duarte Melo', r: '밀수선단 선장 · 검은 닻 연맹', re: 'Smuggler fleet captain · Black Anchor League',
        ko: '장부는 말라카 해협으로 먼저 갑니다. 당신은 여기서 내 화약 배나 상대하시오.',
        en: 'The ledger goes ahead to the Malacca Strait. You can keep my powder ship company here.' },
      { t: 'b', kind: 'smuggler_junk' },
      { t: 'n', ko: '정크의 돛이 물속으로 떨어진다. 선창에서 기름 먹인 항해 일지와 은괴 상자 하나를 건져 올린다. 일지의 별자리는 이 위도의 밤하늘과 어긋나 있다 — 누군가 지나간 자리를 지워 놓았다.',
        en: 'The junk’s canvas falls into the water. From her hold you lift an oilskin logbook and one chest of silver. The stars in the log do not match the night sky of this latitude — someone has erased the places she passed.' },
      { t: 'fx', fx: 'clue:e3_log|flag:p3_junk_taken|heg:east_asia:crown:+3|heg:east_asia:anchor:-3' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님, 이 일지는 위조되었습니다. 별자리와 맞지 않아요. 진짜 항로는 말라카 해협 — 본대는 그쪽으로 갔습니다.',
        en: 'Captain, this log is forged. It does not match the stars. The true course is the Malacca Strait — the main fleet went that way.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '말라카로 간다. 「은의 돛」이 장부를 해협 밖으로 빼내기 전에.',
        en: 'To Malacca — before the “Silver Sail” carries the ledger out of the strait.' }
    ]
  },
  {
    id: 'c7-7', num: '7-7', part: 3, ch: 7, at: 'city:malacca',
    title: { ko: '해협의 천문사', en: 'The Astronomer of the Strait' },
    obj: { ko: '말라카 상회에서 은 거래의 탁자를 확인하자', en: 'Check the silver table at the Malacca guild' },
    steps: [
      { t: 'ti', ko: '7-7 · 해협의 천문사', en: '7-7 · The Astronomer of the Strait' },
      { t: 'n', ko: '말라카. 강 하구를 가로지른 나무 다리 너머로 술탄의 뾰족한 목조 궁전과 향신료 창고 지붕이 겹친다. 해협의 물빛이 붉게 흐르고, 부두에는 국적을 알 수 없는 배들이 밤을 기다리며 매여 있다.',
        en: 'Malacca. Beyond the wooden bridge over the river mouth rise the peaked timber roofs of the Sultan’s palace and the spice stores. The strait runs red at dusk, and ships of no known nation lie moored at the quay waiting for night.' },
      { t: 's', w: '다리우스 투레', we: 'Darius Touré', r: '엘미나 천문 유학자', re: 'Astronomer of Elmina',
        ko: '호크 선장. 희망봉에서 헤어진 뒤 나는 동방의 별을 보러 왔소. 천문 교류 사절 자격으로 말라카까지 왔는데 — 여기서 이상한 일지를 손에 넣었소.',
        en: 'Captain Hawk. Since we parted at the Cape I came east to study the stars. I travelled to Malacca with the astronomers’ embassy — and here I took a strange logbook in hand.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '밀수선의 항해 일지입니까?',
        en: 'The smuggler’s log?' },
      { t: 's', w: '다리우스 투레', we: 'Darius Touré', r: '엘미나 천문 유학자', re: 'Astronomer of Elmina',
        ko: '그렇소. 그런데 이 일지의 별자리는 이 위도에서 보이지 않는 별을 가리키고 있소. 위조된 항해 일지요. 진짜 밀수선단은 말라카 해협 북쪽 물길에 숨어 있소.',
        en: 'It is. Yet its stars point to lights that cannot be seen from this latitude. The log is forged. The real smuggler fleet hides in the northern channel of the Malacca Strait.' },
      { t: 's', w: '아르준 나이르', we: 'Arjun Nair', r: '몬순 항해사 · 고아', re: 'Monsoon navigator · Goa',
        ko: '그 물길이라면 제가 압니다. 몬순이 바뀌기 전 이틀 동안만 열리는 길이지요. 제가 키를 잡으면 역풍도 돌아서 갑니다.',
        en: 'That channel I know. It opens for only two days before the monsoon turns. With me at the helm even a headwind turns in our favour.' },
      { t: 'fx', fx: 'clue:e3_log|test:E3-toure:owned|flag:p3_malacca_seen|heg:india_sea:grey:+2' }
    ]
  },
  {
    id: 'c7-8', num: '7-8', part: 3, ch: 7, at: 'room:malacca_guild',
    title: { ko: '은 거래의 탁자', en: 'The Silver Table' },
    obj: { ko: '말라카 해협 북쪽 물길로 나가 「은의 돛」을 막자', en: 'Put out into the northern channel and stop the “Silver Sail”' },
    steps: [
      { t: 'ti', ko: '7-8 · 은 거래의 탁자', en: '7-8 · The Silver Table' },
      { t: 'n', ko: '말라카 상회. 티크 나무 기둥 사이로 항구와 해협이 내려다보인다. 상회장 비크람이 무게 저울을 탁자에 올려놓고 장부 두 권을 나란히 펼친다.',
        en: 'The Malacca guild. Between teak pillars the harbour and the strait fall away below. Guild Master Vikram sets his brass scales on the table and opens two ledgers side by side.' },
      { t: 's', w: '상회장 비크람', we: 'Vikram the Guild Master', r: '상회장 · 인도·동남아', re: 'Guild Master · India & Southeast Asia',
        ko: '왼쪽은 말라카 상회의 장부, 오른쪽은 밀수선이 들고 다니는 장부요. 같은 은 거래가 양쪽에 적혀 있는데 — 셈이 반대 방향으로 흐르고 있지요.',
        en: 'On the left the Malacca guild’s ledger; on the right the ledger the smugglers carry. The same silver deals appear in both — and the sums run in opposite directions.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '누가 옳은 장부입니까?',
        en: 'Which ledger is true?' },
      { t: 's', w: '상회장 비크람', we: 'Vikram the Guild Master', r: '상회장 · 인도·동남아', re: 'Guild Master · India & Southeast Asia',
        ko: '양쪽 다 진짜요. 우리는 은을 팔고, 그들은 같은 은을 두 번 판다고 장부에 적어 두었소. 그 이중 장부가 연맹의 손에 들어가면 말라카부터 고아까지의 상회가 전부 빚더미에 앉게 되오.',
        en: 'Both are true. We sell silver once; their book records the same silver sold twice. Once that double ledger reaches the League, every guild from Malacca to Goa is seated on a heap of debt.' },
      { t: 's', w: '상회장 비크람', we: 'Vikram the Guild Master', r: '상회장 · 인도·동남아', re: 'Guild Master · India & Southeast Asia',
        ko: '북쪽 물길로 가시오. 「은의 돛」이 거기 있소. 장부를 되찾으면 이 상회는 선장의 편에 서겠소.',
        en: 'Take the northern channel. The “Silver Sail” lies there. Bring the ledger back and this guild stands at your side.' },
      { t: 'fx', fx: 'clue:e3_ledger|flag:p3_ledger_known|heg:india_sea:crown:+2' }
    ]
  },
  {
    id: 'c7-9', num: '7-9', part: 3, ch: 7, at: 'sea', cut: 1,
    title: { ko: '은의 돛 — 두아르테 멜루', en: 'The Silver Sail — Duarte Melo' },
    obj: { ko: '밀수선단 기함 「은의 돛」과 보스전', en: 'Boss battle — the smuggler flagship “Silver Sail”' },
    steps: [
      { t: 'ti', ko: '7-9 · 은의 돛 — 두아르테 멜루', en: '7-9 · The Silver Sail — Duarte Melo' },
      { t: 'n', ko: '말라카 해협 북쪽 물길. 좁은 물길 양쪽으로 검은 돛이 늘어서 있다. 한가운데 가장 큰 배 — 붉은 돛에 저울 없는 닻을 그린 「은의 돛」이 포문을 열어젖힌다.',
        en: 'The northern channel of the Malacca Strait. Black sails line both sides of the narrows. In the midst, the greatest ship of all — red canvas bearing a scale-less anchor — the “Silver Sail” opens her gunports.' },
      { t: 's', w: '두아르테 멜루', we: 'Duarte Melo', r: '밀수선단 선장 · 검은 닻 연맹', re: 'Smuggler fleet captain · Black Anchor League',
        ko: '여기까지 따라올 줄은 몰랐군. 좋다, 장부는 이 배 선창에 있다. 가져가고 싶다면 이 물길을 통과해 보시오.',
        en: 'I did not think you would follow this far. Very well — the ledger lies in this ship’s hold. Try passing this channel if you want it.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '아버지의 배에도 같은 저울 없는 닻이 있었다. 통행세는 내가 받겠다.',
        en: 'My father’s ship bore that same scale-less anchor. I will collect the toll here.' },
      { t: 'b', kind: 'vidal_flagship' },
      { t: 'n', ko: '「은의 돛」의 돛대가 부러지며 검은 연기가 물 위에 퍼진다. 선창에서 기름 먹인 천에 싼 동방 무역 장부를 건져 올린다 — 두껍고 묵직하며, 여백마다 저울 없는 닻이 날인되어 있다.',
        en: 'The “Silver Sail”’s mast snaps and black smoke spreads over the water. From her hold you lift the eastern trade ledger wrapped in oilskin — thick, heavy, every margin stamped with a scale-less anchor.' },
      { t: 's', w: '두아르테 멜루', we: 'Duarte Melo', r: '밀수선단 선장 · 검은 닻 연맹', re: 'Smuggler fleet captain · Black Anchor League',
        ko: '…장부를 가져가도 소용없소. 그 장부는 계산일 뿐. 진짜 약관의 원본은 리스본의 거울의 방에 있소. 거울공의 딸이 아직 살아 있으니까.',
        en: '…Take the ledger, it does no good. That book is only arithmetic. The original clause lies in the Mirror Room at Lisbon — the mirror-maker’s daughter is still alive.' },
      { t: 'fx', fx: 'test:E3-hawk:owned|clue:e3_ledger|flag:p3_melo_beaten|heg:india_sea:crown:+3|heg:india_sea:anchor:-4|heg:east_asia:anchor:-3' }
    ]
  },
  {
    id: 'c7-10', num: '7-10', part: 3, ch: 7, at: 'city:goa',
    title: { ko: '거울의 방 소문', en: 'Word of the Mirror Room' },
    obj: { ko: '리스본으로 항해하자 — 거울의 방', en: 'Sail for Lisbon — the Mirror Room' },
    steps: [
      { t: 'ti', ko: '7-10 · 거울의 방 소문', en: '7-10 · Word of the Mirror Room' },
      { t: 'n', ko: '고아. 만도비 강 어귀의 붉은 라테라이트 성벽 아래, 후추 자루와 은괴 상자를 실은 배들이 다시 오가기 시작한다. 밀수선단이 사라진 해협에는 아침 햇살이 내려앉는다.',
        en: 'Goa. Below the red laterite walls at the mouth of the Mandovi, ships of pepper sacks and silver chests come and go once more. Morning light settles on the strait the smugglers have left.' },
      { t: 's', w: '상회장 비크람', we: 'Vikram the Guild Master', r: '상회장 · 인도·동남아', re: 'Guild Master · India & Southeast Asia',
        ko: '장부를 되찾아 주어서 고맙소. 멜루의 말이 사실이라면 — 1571년의 거울을 주조한 거울공의 딸이 리스본의 낡은 공방에 아직 살아 있다는 소문이 있소.',
        en: 'Thank you for bringing the ledger back. If Melo spoke true — word says the daughter of the mirror-maker who cast the 1571 mirrors still lives in an old Lisbon workshop.' },
      { t: 's', w: '아르준 나이르', we: 'Arjun Nair', r: '몬순 항해사 · 고아', re: 'Monsoon navigator · Goa',
        ko: '선장, 이 몬순을 타고 서쪽으로 가면 리스본까지 두 달입니다. 원문 약관과 주형 — 그 두 가지가 그 공방에 숨어 있다고 합니다.',
        en: 'Captain, riding this monsoon west, Lisbon is two months away. The original clause and the mould — they say both hide in that workshop.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '장부는 우리 손에 있다. 이제 거울의 방으로 간다.',
        en: 'The ledger is in our hands. Now for the Mirror Room.' },
      { t: 'n', ko: '동방 무역 장부를 챙기자, 어느새 바람의 방향이 바뀌어 있다. — 3부 Ch7 「밀수선」 끝. 리스본의 낡은 거울 공방에서 그 이야기가 이어진다.',
        en: 'As the eastern ledger is stowed away, the wind has already turned. — End of Part Three, Ch7 “The Smuggler.” The tale goes on in an old mirror workshop in Lisbon.' },
      { t: 'fx', fx: 'flag:p3_ch7_done|heg:iberia:grey:+2|fame:10' }
    ]
  }
);
