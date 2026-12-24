/* =========================================================================
   54 — 2부 Ch5 「유실」 (c5-1 ~ c5-10) — 1588년 8월 · 엘미나 · 케이프타운 · 희망봉 · 세인트헬레나 · 잔지바르
   · 아프리카·남대서양 신규 항구 9곳 중 엘미나·케이프타운·희망봉 정박지·세인트헬레나·잔지바르를 통과한다.
   · 인양꾼의 배(해전) → 난파선의 일지 → 음바레의 증언 → 사본 장부 → 연맹 추격선(해전).
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

window.M9_SCENES = window.M9_SCENES || [];
window.M9_SCENES.push(
  {
    id: 'c5-1', num: '5-1', part: 2, ch: 5, at: 'city:elmina',
    title: { ko: '황금해안의 표류선', en: 'A Drifting Ship on the Gold Coast' },
    obj: { ko: '주점 「금가루 잔」에서 표류선의 선원을 만나자', en: 'Meet the drifting ship’s sailor at the Gold Dust Cup' },
    steps: [
      { t: 'ch', ko: 'Ch5 · 유실', en: 'Ch5 · Lost at the Cape' },
      { t: 'ti', ko: '5-1 · 황금해안의 표류선', en: '5-1 · A Drifting Ship on the Gold Coast' },
      { t: 'n', ko: '1588년 8월. 엘미나. 성 조지 요새의 흰 성벽 아래로 붉은 흙 부두가 이어진다. 정박지에는 돛대가 부러진 배 한 척이 간신히 기대어 있고, 선원들이 사슬과 밧줄을 나르며 무엇인가를 숨기고 있다.',
        en: 'August, 1588. Elmina. A red-earth quay runs below the white walls of St George’s Castle. In the anchorage a ship with a snapped mast leans against the pier, and sailors haul chain and rope as if hiding something.' },
      { t: 's', w: '아마라', we: 'Amara', r: '별의 제단의 지기', re: 'Keeper of the Altar of Stars',
        ko: '호크 가문의 선장. 별이 늦게 오는 밤이지요. …저 배를 보셨나요. 봉쇄를 피해 돌아가던 배가 표류해 왔어요. 선창에 실린 것이 곡물이 아니라 사람이었소.',
        en: 'Captain of the Hawk line. A night when the stars come late. …Did you see that ship? She drifted in running from the blockade. What lay in her hold was not grain — it was people.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '사람들은 어디로 갔습니까.',
        en: 'Where have the people gone?' },
      { t: 's', w: '아마라', we: 'Amara', r: '별의 제단의 지기', re: 'Keeper of the Altar of Stars',
        ko: '이미 내려졌소. 자유인으로 남은 이는 한 사람뿐 — 주점 「금가루 잔」에 숨어 있소. 그가 당신에게 말해 줄 게 있대요.',
        en: 'Landed already. Only one man remains a free man — hidden at the Gold Dust Cup. He says he has something to tell you.' },
      { t: 'fx', fx: 'heg:africa:grey:+3|flag:p2_elmina_seen' }
    ]
  },
  {
    id: 'c5-2', num: '5-2', part: 2, ch: 5, at: 'room:elmina_inn',
    title: { ko: '금가루 잔', en: 'The Gold Dust Cup' },
    obj: { ko: '케이프타운으로 항해하자 — 희망봉 전초', en: 'Sail for Cape Town — the outpost of the Cape' },
    steps: [
      { t: 'ti', ko: '5-2 · 금가루 잔', en: '5-2 · The Gold Dust Cup' },
      { t: 'n', ko: '주점 「금가루 잔」. 산호석 벽에 금가루 냄새가 배어 있다. 구석 자리에 사슬 자국이 남은 팔을 한 선원이 앉아 있다.',
        en: 'The Gold Dust Cup. Coral-stone walls breathe the smell of gold dust. In the corner sits a sailor whose arm still carries the mark of a chain.' },
      { t: 's', w: '표류선 선원', we: 'Drifting ship’s sailor', r: '봉쇄선에서 풀려난 선원', re: 'Sailor freed from a blockade ship',
        ko: '봉쇄선에서 사람을 실어 내렸습니다. 창고가 비면 우리를 곡물 대신 채워 넣었어요. …리스본의 창고는 이미 비어 있었습니다.',
        en: 'They loaded people off the blockade ships. When a store ran empty they put us in instead of grain. …The Lisbon stores were already empty.' },
      { t: 'c', ko: '어떻게 할까.', en: 'What will you do?', o: [
        { ko: '선원의 증언을 장부에 적는다', en: 'Enter the sailor’s account in the ledger', fx: 'clue:e1_elmina|test:E1-toure:part|fame:4' },
        { ko: '그를 항구 당국에 넘기겠다고 약속한다', en: 'Promise to bring him before the port authority', fx: 'clue:e1_elmina|test:E1-toure:part|royal:4' }
      ] },
      { t: 's', w: '아마라', we: 'Amara', r: '별의 제단의 지기', re: 'Keeper of the Altar of Stars',
        ko: '이 바다에서 별은 길을 알려 주지. 그러나 사람이 별을 팔면, 길도 함께 팔린다. …희망봉으로 가시오. 오지 않은 폭풍 이야기가 벌써 그쪽에서 들려오니.',
        en: 'On this sea the stars show the road. But when a man sells the stars, the road is sold with them. …Go to the Cape. Word of a storm that never came is already blowing from there.' },
      { t: 'fx', fx: 'heg:africa:anchor:-2|heg:africa:grey:+2' }
    ]
  },
  {
    id: 'c5-3', num: '5-3', part: 2, ch: 5, at: 'city:capetown',
    title: { ko: '테이블만의 폭풍', en: 'Storm over Table Bay' },
    obj: { ko: '주점 「폭풍의 정박」에서 노파 마르타를 만나자', en: 'Call on old Marta at the Storm’s Anchorage' },
    steps: [
      { t: 'ti', ko: '5-3 · 테이블만의 폭풍', en: '5-3 · Storm over Table Bay' },
      { t: 'n', ko: '케이프타운. 테이블 산의 평평한 그림자가 만에 깔린다. 폭풍 관측소의 깃대에는 시커먼 천이 매달려 있고, 수리 독의 배들은 하나같이 돛을 내린 채 부두에 묶여 있다.',
        en: 'Cape Town. The flat shadow of Table Mountain lies on the bay. At the storm observatory a black cloth hangs from the mast, and every ship in the repair dock lies tied up with her canvas down.' },
      { t: 'n', ko: '부두에는 사람들이 모여 있다. 다들 같은 이야기를 한다 — 지난주 밤, 폭풍이 몰아친 사이 보험 걸린 선단 네 척이 사라졌다고.',
        en: 'People crowd the quay, all saying the same thing — last week, under a gale, four insured ships vanished.' },
      { t: 's', w: '마르타', we: 'Marta', r: '주인 노파 · 「폭풍의 정박」', re: 'Old proprietress · The Storm’s Anchorage',
        ko: '폭풍? 이 늙은이가 사십 년을 이 만에서 보았는데 — 그날 밤 여기엔 폭풍이 없었어. 관측소 장부에도 없다고 적혀 있고.',
        en: 'Storm? I have kept this bay forty years — that night there was no storm here. The observatory ledger says so too.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '네 척이 폭풍 없이 사라졌다면, 배들은 어디로 갔습니까.',
        en: 'If four ships vanished without a storm — where did they go?' },
      { t: 's', w: '마르타', we: 'Marta', r: '주인 노파 · 「폭풍의 정박」', re: 'Old proprietress · The Storm’s Anchorage',
        ko: '희망봉 앞바다. 파도가 아니라 「서류」를 건지러 그 쪽에 검은 배들이 먼저 갔더라고. …우리 주점으로 와요. 따뜻한 거 한 잔 주면서 얘기하지.',
        en: 'Off the Cape. Black ships went out before the waves did — to fish up “papers”, they say. …Come to my house. I will pour you something warm and we will talk.' }
    ]
  },
  {
    id: 'c5-4', num: '5-4', part: 2, ch: 5, at: 'room:capetown_inn',
    title: { ko: '폭풍의 정박', en: 'The Storm’s Anchorage' },
    obj: { ko: '희망봉 정박지로 가자 — 난파 현장', en: 'Go to the Cape Anchorage — the wreck site' },
    steps: [
      { t: 'ti', ko: '5-4 · 폭풍의 정박', en: '5-4 · The Storm’s Anchorage' },
      { t: 'n', ko: '주점 「폭풍의 정박」. 벽에는 배에서 건져 올린 조각들이 걸려 있다. 마르타가 관측소 장부를 펼친다.',
        en: 'The Storm’s Anchorage. Pieces salvaged from ships hang on the walls. Marta opens the observatory ledger.' },
      { t: 's', w: '마르타', we: 'Marta', r: '주인 노파 · 「폭풍의 정박」', re: 'Old proprietress · The Storm’s Anchorage',
        ko: '보라. 그날 밤 풍속은 0. 바람 한 점 없었어. 그런데 그날 밤 다른 어부는 희망봉 쪽에서 구조 신호를 보았다고 했지.',
        en: 'Look. That night the wind was nothing — not a breath. Yet a fisherman swore he saw a distress flare towards the Cape.' },
      { t: 's', w: '마르타', we: 'Marta', r: '주인 노파 · 「폭풍의 정박」', re: 'Old proprietress · The Storm’s Anchorage',
        ko: '어부가 달려갔더니 사람은 없고 배만 불타고 있었대. 연기는 아래에서 위로 피어올랐다고 — 선창에서 불을 지른 거지. 보험 걸린 배를 구조하려 간 게 아니라, 보험을 태우러 간 배가 있어.',
        en: 'He rowed out and found no one — only a ship burning, smoke rising from below. Someone had fired the hold. Whoever went out there did not go to rescue an insured ship; they went to burn one.' },
      { t: 'c', ko: '어떻게 할까.', en: 'What will you do?', o: [
        { ko: '관측소 장부의 사본을 받는다', en: 'Take a copy of the observatory ledger', fx: 'clue:e2_storm|test:E2-reed:part|flag:p2_ledger_copy' },
        { ko: '어부를 찾아가 이야기를 듣는다', en: 'Seek out the fisherman and hear him', fx: 'clue:e2_storm|test:E2-reed:part|heg:africa:grey:+2' }
      ] },
      { t: 'n', ko: '벽에 걸린 조각 하나가 눈에 띈다. 검게 탄 선미판 — 그 위에 희미하게, 눈금 없는 닻의 자국.',
        en: 'One piece on the wall catches your eye. A scorched stern board, with on it the faint mark of a scale-less anchor.' },
      { t: 'fx', fx: 'heg:africa:anchor:-2|flag:p2_observatory' },
      { t: 's', w: '마르타', we: 'Marta', r: '주인 노파 · 「폭풍의 정박」', re: 'Old proprietress · The Storm’s Anchorage',
        ko: '희망봉 정박지로 가. 난파 현장은 그보다 조금 더 남쪽이야. 조심하라고 — 그 바다는 지금 산 자보다 죽은 자가 많은데, 산 자가 더 나쁘단다.',
        en: 'Go to the Cape Anchorage. The wreck lies a little further south. Be careful — out there the dead now outnumber the living, and the living are the worse company.' }
    ]
  },
  {
    id: 'c5-5', num: '5-5', part: 2, ch: 5, at: 'city:cape_anchorage',
    title: { ko: '희망봉 정박지', en: 'The Cape Anchorage' },
    obj: { ko: '희망봉 앞바다로 나가 난파 현장을 조사하자', en: 'Put out onto the water off the Cape and search the wreck site' },
    steps: [
      { t: 'ti', ko: '5-5 · 희망봉 정박지', en: '5-5 · The Cape Anchorage' },
      { t: 'n', ko: '희망봉 정박지. 암초 사이로 부서진 돛대와 통 조각들이 떠다닌다. 천막 대피소에 모인 선원들은 하나같이 바다 쪽을 피해 앉아 있다.',
        en: 'The Cape Anchorage. Broken spars and staves drift among the reefs. The sailors gathered by the tent shelter all sit facing away from the water.' },
      { t: 's', w: '천막 대피소의 노선원', we: 'Old sailor at the shelter', r: '희망봉 정박지', re: 'Cape Anchorage',
        ko: '밤에 검은 배 하나가 들어왔다가 다시 나갔어요. 돛에 거울이 그려져 있었죠. 이튿날 아침, 바다에는 그 배들의 깃발만 떠 있었습니다.',
        en: 'A black ship came in at night and went straight out again — a mirror on her canvas. By morning only their colours were left floating on the water.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '검은 배는 어느 쪽으로 갔습니까.',
        en: 'Which way did the black ship go?' },
      { t: 's', w: '천막 대피소의 노선원', we: 'Old sailor at the shelter', r: '희망봉 정박지', re: 'Cape Anchorage',
        ko: '그대로 바다 쪽이요. 아직도 나뭇조각을 건지고 있을 거예요. …선장, 저놈들은 사람을 구하러 온 게 아니에요. 찾아온 게 따로 있지.',
        en: 'Straight out to sea. They will still be fishing timbers out of the water. …Captain, those men did not come to save anyone. They came looking for something else.' },
      { t: 'fx', fx: 'flag:p2_anchorage_seen' }
    ]
  },
  {
    id: 'c5-6', num: '5-6', part: 2, ch: 5, at: 'sea', cut: 1,
    title: { ko: '인양꾼의 배', en: 'The Salvagers’ Ship' },
    obj: { ko: '세인트헬레나로 항해하자 — 절벽 선술집의 항해사', en: 'Sail for St Helena — the navigator at the cliff tavern' },
    steps: [
      { t: 'ti', ko: '5-6 · 인양꾼의 배', en: '5-6 · The Salvagers’ Ship' },
      { t: 'n', ko: '희망봉 앞바다. 부서진 선체 네 척이 검은 바위처럼 물에 걸려 있다. 그 사이를 큰 갤리온 한 척이 천천히 누비며 닻줄로 나뭇조각을 끌어 올리고 있다. 돛에는 눈금 없는 닻.',
        en: 'Off the Cape. Four broken hulls hang in the water like black reefs. Between them a great galleon moves slowly, dragging timbers up on lines. On her canvas, a scale-less anchor.' },
      { t: 's', w: '인양선 선장', we: 'Salvage captain', r: '연맹 인양선', re: 'League salvage ship',
        ko: '호크 가문의 배? 여기는 우리 일터다. 물러서라. 이 난파선의 모든 것은 이미 우리 것이오.',
        en: 'A Hawk ship? This is our workplace. Stand off. All that lies in this wreck is already ours.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '무엇을 찾아왔습니까. 곡물입니까, 아니면 서류입니까.',
        en: 'What did you come for — grain, or papers?' },
      { t: 's', w: '인양선 선장', we: 'Salvage captain', r: '연맹 인양선', re: 'League salvage ship',
        ko: '…네가 무엇을 보았든, 그걸 나눌 수 있는 건 이 배의 포문뿐이다.',
        en: '…Whatever you have seen, the only thing aboard that will share it is my guns.' },
      { t: 'b', kind: 'anchor_galleon' },
      { t: 'n', ko: '인양선의 돛이 물속으로 가라앉는다. 선창에서 기름 먹인 보자기 하나를 건져 올린다. 안에는 선장의 일지와 — 낯익은 필체의 쪽지 한 장.',
        en: 'The salvage ship’s canvas sinks beneath the water. From her hold you lift an oilskin packet: a captain’s log — and a single note in a hand you know.' },
      { t: 'fx', fx: 'clue:e2_blackbox|clue:e2_log|test:E2-hawk:owned|heg:africa:crown:+4|heg:africa:anchor:-4' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님… 이 필체는 아버님의 것입니다. 「네 척은 폭풍에 침몰하지 않았다. 나처럼. — R. H.」',
        en: 'Captain… this is your father’s hand. “These four did not go down in a storm. Nor did I. — R. H.”' },
      { t: 'n', ko: '일지의 마지막 줄: 「보험 증서는 이미 청구되었다. 우리는 손실이 아니라 숫자다.」 난파선의 뱃머리에는 겨우 이름 한 줄이 남아 있다 — 「아버지가 타고 나갔던 바로 그 배와 같은 조선소의 이름」.',
        en: 'Last line of the log: “The policies are already claimed. We are not a loss. We are a number.” On the bow of the wreck one line of lettering survives — the mark of the very yard that built your father’s ship.' }
    ]
  },
  {
    id: 'c5-7', num: '5-7', part: 2, ch: 5, at: 'city:st_helena',
    title: { ko: '절벽의 항해사', en: 'The Navigator on the Cliff' },
    obj: { ko: '잔지바르로 항해하자 — 정향의 섬', en: 'Sail for Zanzibar — the isle of cloves' },
    steps: [
      { t: 'ti', ko: '5-7 · 절벽의 항해사', en: '5-7 · The Navigator on the Cliff' },
      { t: 'n', ko: '세인트헬레나. 바다 위에 홀로 솟은 화산섬의 절벽 아래, 절벽 선술집의 등불이 저녁 안개에 떠 있다. 창가에 앉은 사내가 별자리 표를 펼쳐 놓고 있다.',
        en: 'St Helena. Beneath the cliffs of a volcanic isle alone in the sea, a lantern at the cliff tavern floats in the evening haze. At the window a man sits over a star chart.' },
      { t: 's', w: '음바레', we: 'Mbare', r: '항해사 · 몸바사', re: 'Navigator · Mombasa',
        ko: '당신이 희망봉의 난파선을 뒤진 선장이군요. 나는 음바레. 그날 밤 그 선단의 키를 잡았던 배가 나였소.',
        en: 'You are the captain who searched the wreck at the Cape. I am Mbare. I was at the helm of that convoy that night.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '당신이 키를 잡고 있었는데 폭풍이었단 말입니까.',
        en: 'You had the helm, and they call it a storm?' },
      { t: 's', w: '음바레', we: 'Mbare', r: '항해사 · 몸바사', re: 'Navigator · Mombasa',
        ko: '폭풍은 없었소. 그날 밤 조류는 북쪽으로 흘렀고, 남십자성은 제자리에 있었지. 파도 한 점 일지 않았소. 나는 이틀 뒤 다른 배로 옮겨 탔고 — 그 밤에 배 네 척이 물속으로 들어갔소.',
        en: 'There was no storm. That night the current ran north and the Southern Cross held its place. Not a ripple. Two days later I was put aboard another ship — and that night four went under.' },
      { t: 'c', ko: '어떻게 할까.', en: 'What will you do?', o: [
        { ko: '음바레의 증언을 기록한다', en: 'Record Mbare’s testimony', fx: 'clue:e2_tide|test:E2-toure:part|flag:p2_mbare' },
        { ko: '그를 내 항해사로 청한다', en: 'Ask him to sail with you', fx: 'clue:e2_tide|test:E2-toure:part|flag:p2_mbare|fame:5' }
      ] },
      { t: 's', w: '음바레', we: 'Mbare', r: '항해사 · 몸바사', re: 'Navigator · Mombasa',
        ko: '한 가지 더. 그 선단의 장부 사본을 실은 배가 동쪽으로 갔소. 정향의 섬 잔지바르에 닿기 전에 연맹이 먼저 가 있을 거요. …그들을 조심하시오, 선장.',
        en: 'One more thing. The ship carrying a copy of the convoy’s ledger went east. The League will be at Zanzibar before you. …Mind them, Captain.' },
      { t: 'fx', fx: 'heg:atlantic:grey:+2|heg:africa:anchor:-2' }
    ]
  },
  {
    id: 'c5-8', num: '5-8', part: 2, ch: 5, at: 'city:zanzibar',
    title: { ko: '정향의 섬', en: 'The Isle of Cloves' },
    obj: { ko: '정향 건조장 주점에서 사본 장부를 찾자', en: 'Look for the copy ledger at the clove-drying tavern' },
    steps: [
      { t: 'ti', ko: '5-8 · 정향의 섬', en: '5-8 · The Isle of Cloves' },
      { t: 'n', ko: '잔지바르. 정향 냄새가 바다까지 밀려온다. 다층 아치 궁전 아래, 정향 건조장의 널판 위에 붉은 정향이 말라가고 있다. 그 사이로 검은 옷의 서기 하나가 급히 지나간다.',
        en: 'Zanzibar. The smell of cloves rolls out to sea. Below the many-arched palace red cloves dry on the boards of the drying yard, and among them a clerk in black hurries past.' },
      { t: 's', w: '네피사', we: 'Nepisa', r: '통역 · 정향 건조장 주점', re: 'Interpreter · Clove-drying tavern',
        ko: '선장님이 찾는 게 그 장부겠지요. 방금 그 서기가 같은 걸 찾다가 비어 갔어요. 제가 먼저 챙겨 두었습니다.',
        en: 'The ledger, I suppose. The clerk in black came hunting the same thing and left empty-handed. I had put it aside first.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '왜 우리를 도와주는 겁니까.',
        en: 'Why help us?' },
      { t: 's', w: '네피사', we: 'Nepisa', r: '통역 · 정향 건조장 주점', re: 'Interpreter · Clove-drying tavern',
        ko: '이 섬에서 정향을 사 가는 자들이 정해져 있어요. 연맹이 값의 주인이 되면, 우리는 향료를 팔 수 없게 됩니다. …주점으로 오세요. 거기서 보여 드리지요.',
        en: 'The men who come to buy cloves on this island are a fixed few. If the League masters the price, we will have no one left to sell our spice to. …Come to the tavern. I will show you there.' }
    ]
  },
  {
    id: 'c5-9', num: '5-9', part: 2, ch: 5, at: 'room:zanzibar_inn',
    title: { ko: '사본 장부', en: 'The Copy Ledger' },
    obj: { ko: '카파로 항해하자 — 흑해의 성벽 항구', en: 'Sail for Kaffa — the walled port on the Black Sea' },
    steps: [
      { t: 'ti', ko: '5-9 · 사본 장부', en: '5-9 · The Copy Ledger' },
      { t: 'n', ko: '정향 건조장 주점. 네피사가 기름 먹인 보자기를 펼친다. 안에서 장부 한 권과 봉인된 편지 한 통이 나온다.',
        en: 'The clove-drying tavern. Nepisa unrolls an oilskin packet: out come a ledger and a sealed letter.' },
      { t: 's', w: '네피사', we: 'Nepisa', r: '통역 · 정향 건조장 주점', re: 'Interpreter · Clove-drying tavern',
        ko: '사본 장부입니다. 보세요 — 선단 네 척은 침몰하기 한 달 전에 이미 「손실」로 적혀 있어요. 침몰은 손실이 아니라 청구서였던 거죠. 그리고 이 유언장 — 서명자는 베네치아 모로시니 가문의 이름입니다.',
        en: 'The copy ledger. Look — the four ships were entered as “losses” a month before they sank. They were an invoice, not a loss. And this will: its signatory bears the Morosini name of Venice.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '선단에 화약을 싣고 있던 배도 있었습니까.',
        en: 'Was there a ship carrying powder in the convoy?' },
      { t: 's', w: '네피사', we: 'Nepisa', r: '통역 · 정향 건조장 주점', re: 'Interpreter · Clove-drying tavern',
        ko: '한 척요. 화물 명세에 「조선행 화약 — 상관 성명」이라고 적혀 있더군요. 그리고 장부 끝에는… 이상한 항로 표시가 하나 있습니다. 흑해의 카파 — 「성벽 밀수 부두」.',
        en: 'One. The manifest reads “Powder bound for Joseon — the officer’s name.” And at the end of the ledger is… an odd course mark. Kaffa, on the Black Sea — “the walled smuggling quay”.' },
      { t: 'c', ko: '어떻게 할까.', en: 'What will you do?', o: [
        { ko: '장부와 유언장을 모두 챙긴다', en: 'Take both the ledger and the will', fx: 'clue:e2_envelope|clue:e2_ledger|test:E2-helena:part|test:E2-lorenzo:part|test:E2-doyun:part|flag:p2_copy_ledger' },
        { ko: '유언장을 네피사에게 맡기고 장부 사본만 뜬다', en: 'Leave the will with Nepisa and copy only the ledger', fx: 'clue:e2_envelope|clue:e2_ledger|test:E2-helena:part|test:E2-doyun:part|fame:6|flag:p2_copy_ledger2' }
      ] },
      { t: 'fx', fx: 'heg:africa:anchor:-3|heg:africa:grey:+2' },
      { t: 's', w: '네피사', we: 'Nepisa', r: '통역 · 정향 건조장 주점', re: 'Interpreter · Clove-drying tavern',
        ko: '선장, 빨리 떠나세요. 검은 웃음을 가진 서기가 당신 배를 봤어요. 그 장부를 쥔 채로 이 바다를 떠나면 — 그들이 쫓아올 겁니다.',
        en: 'Captain, leave quickly. The clerk with the black smile has seen your ship. Sail out holding that ledger, and they will follow.' }
    ]
  },
  {
    id: 'c5-10', num: '5-10', part: 2, ch: 5, at: 'sea',
    title: { ko: '봉쇄의 추격', en: 'The Blockade’s Pursuit' },
    obj: { ko: '카파로 항해하자 — 흑해의 성벽 항구', en: 'Sail for Kaffa — the walled port on the Black Sea' },
    steps: [
      { t: 'ti', ko: '5-10 · 봉쇄의 추격', en: '5-10 · The Blockade’s Pursuit' },
      { t: 'n', ko: '잔지바르를 떠난 지 반나절. 뒤에서 검은 돛 하나가 빠르게 따라온다. 돛에는 눈금 없는 닻 — 연맹 추격선이다.',
        en: 'Half a day out of Zanzibar, a black sail comes up fast astern. An scale-less anchor on her canvas — a League chaser.' },
      { t: 's', w: '추격선 선장', we: 'Chaser captain', r: '연맹 추격선', re: 'League chaser',
        ko: '호크 선장. 장부를 내려놓고 가라. 그 종이는 네가 읽을 수 있는 종이가 아니다.',
        en: 'Captain Hawk. Set the ledger down and go. That paper was never yours to read.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '내 아버지의 배가 적힌 장부다. 내가 읽는다.',
        en: 'It is a ledger with my father’s ship written in it. I will read it.' },
      { t: 'b', kind: 'anchor_brig' },
      { t: 'n', ko: '추격선이 돛을 내리고 멈춘다. 장부는 아직 우리 손에 있다. 이제 그 장부에 적힌 이름을 찾아 떠날 차례다.',
        en: 'The chaser strikes her sail and lies to. The ledger is still in our hands. Now to seek the name written in it.' },
      { t: 'fx', fx: 'flag:p2_ch5_done|heg:africa:crown:+3|heg:africa:anchor:-3|p2news:희망봉에서 사라진 선단 네 척은 폭풍이 아니라 이미 청구된 손실이었다|The four ships lost off the Cape were no storm’s work — they were losses claimed in advance' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님, 장부의 마지막 표식은 흑해 카파였습니다. 저기서 닻의 주인이 기다리고 있을 것 같습니다.',
        en: 'Captain — the last mark in the ledger was Kaffa, on the Black Sea. I think the anchor’s owner is waiting there.' }
    ]
  }
);
