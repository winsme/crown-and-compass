/* =========================================================================
   62 — 4부 Ch11 「닻의 계절」 (c11-1 ~ c11-10) — 1589년 겨울 · 리스본 청산소
   · 엘레오노라의 최후안 · 태도 결정 4갈래 (봉쇄선 돌파 / 청산 입찰 / 장부 소각 / 항로 공개)
   · 남극 「얼어붙은 나침반」 (S.polar 3/3) 히든 대사·증거 c11_compass → 최종 보스 완화
   · 최종 봉쇄전 「검은 닻」 3페이즈 (포격전 → 접현 돌격 → 탄막 총공세) · 코르넬리스 드 비트
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

window.M9_SCENES = window.M9_SCENES || [];
window.M9_SCENES.push(
  {
    id: 'c11-1', num: '11-1', part: 4, ch: 11, at: 'sea', cut: 1,
    title: { ko: '겨울의 리스본', en: 'Lisbon in Winter' },
    obj: { ko: '리스본으로 입항하자 — 청산소의 부름', en: 'Enter Lisbon — the clearing house has called' },
    steps: [
      { t: 'ch', ko: 'Ch11 · 닻의 계절', en: 'Ch11 · The Season of the Anchor' },
      { t: 'ti', ko: '11-1 · 겨울의 리스본', en: '11-1 · Lisbon in Winter' },
      { t: 'n', ko: '1589년 겨울. 타구스 강 어귀의 물빛이 납처럼 무겁다. 검은 돛이 항구에 먼저 들어와 있고, 부두마다 저울 없는 닻의 깃이 바람에 젖어 있다. 청산소가 보낸 부름은 사흘 뒤 — 그러나 겨울 바다는 그보다 먼저 닫힌다.',
        en: 'Winter 1589. The mouth of the Tagus lies heavy as lead. Black sails are already in port, and on every quay the colours of the scale-less anchor hang wet in the wind. The clearing house’s summons is for three days hence — but the winter sea closes sooner than that.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님, 리스본입니다. 청산소의 회의는 사흘 뒤라고 합니다만 — 항구의 창고마다 검은 봉인이 붙어 있습니다. 총수 엘레오노라가 이번에는 직접 나온다더군요.',
        en: 'Captain, Lisbon. The clearing council is three days away, they say — but black seals are fixed to every warehouse in port. Word is Grand Master Eleonora comes in person this time.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '일곱 가문에 전갈을 보내라. 이 계산은 이번 겨울에 끝낸다.',
        en: 'Send word to seven houses. This reckoning ends this winter.' },
      { t: 'fx', fx: 'flag:p4_arrive_lisbon|fame:5' }
    ]
  },
  {
    id: 'c11-2', num: '11-2', part: 4, ch: 11, at: 'city:lisbon',
    title: { ko: '청산소의 겨울', en: 'Winter at the Clearing House' },
    obj: { ko: '리스본 상회 안 청산소로 들어가자', en: 'Enter the clearing house inside the Lisbon guild' },
    steps: [
      { t: 'ti', ko: '11-2 · 청산소의 겨울', en: '11-2 · Winter at the Clearing House' },
      { t: 'n', ko: '리스본. 아우구스타 광장의 검은 천막 아래 계산 장부를 든 사람들이 줄 서 있고, 상회 건물에는 저울 없는 닻과 함께 「청산소」라는 새 간판이 걸려 있다. 헬레나와 로렌초가 광장 모퉁이에서 기다리고 있다.',
        en: 'Lisbon. Under black awnings on Augusta Square, men with account books stand in queues, and over the guild house hangs a new sign beside the scale-less anchor: “Clearing House.” Helena and Lorenzo wait at the corner of the square.' },
      { t: 's', w: '헬레나 반 데이크', we: 'Helena van Dijk', r: '북유럽 · 암스테르담', re: 'North Europe · Amsterdam',
        ko: '호크. 암스테르담에서 온 배로 먼저 도착했어. 청산소의 원장은 아직 닫혀 있지만 — 엘레오노라는 이미 우리에게 졌다고 생각하고 있어.',
        en: 'Hawk. I arrived first on a ship from Amsterdam. The clearing ledger is still shut — but Eleonora already believes she has lost to us.' },
      { t: 's', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 · 지중해', re: 'Venice · Mediterranean',
        ko: '그녀가 준 마지막 선택지를 들어 보게. 봉쇄선을 돌파하든, 입찰하든, 소각하든, 공개하든 — 어느 쪽이든 값은 바다가 치르네.',
        en: 'Hear the last choices she offers. Break the blockade, bid, burn or publish — whichever you choose, the sea pays the price.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '청산소로 가자. 이번에는 내가 계산을 맞출 차례다.',
        en: 'To the clearing house. This time the reckoning is mine to set right.' },
      { t: 'fx', fx: 'flag:p4_lisbon_arrived' }
    ]
  },
  {
    id: 'c11-3', num: '11-3', part: 4, ch: 11, at: 'room:lisbon_guild', cg: 'p4_ch11_clearing',
    title: { ko: '청산소 — 총수의 최후안', en: 'The Clearing House — the Grand Master’s Last Offer' },
    obj: { ko: '총수 엘레오노라의 최후안을 듣자', en: 'Hear Grand Master Eleonora’s last offer' },
    steps: [
      { t: 'ti', ko: '11-3 · 청산소 — 총수의 최후안', en: '11-3 · The Clearing House — the Grand Master’s Last Offer' },
      { t: 'n', ko: '리스본 상회 안 청산소. 긴 탁자 위에는 열두 항구의 이름이 적힌 장부와 보험 증권이 탑처럼 쌓였고, 탁자 끝에는 총수 엘레오노라 반 데르 베르흐가 홀로 앉아 있다. 벽난로 불빛이 그녀의 검은 벨벳 소매를 스친다.',
        en: 'The clearing house inside the Lisbon guild. Ledgers and insurance policies bearing the names of twelve ports rise in stacks along the long table, and alone at its end sits Grand Master Eleonora van der Bergh, hearth-fire sliding across her black velvet sleeve.' },
      { t: 's', w: '엘레오노라 반 데르 베르흐', we: 'Eleonora van der Bergh', r: '연맹 창립자 · 총수', re: 'Founder of the League · Grand Master',
        ko: '호크. 겨울이 바다를 닫기 전에 이 계산을 끝내야 한다. 이 탁자 위에 길이 넷 놓여 있으니, 하나를 고르거라.',
        en: 'Hawk. This reckoning must end before winter shuts the sea. Four roads are laid on this table. Choose one.' },
      { t: 's', w: '엘레오노라 반 데르 베르흐', we: 'Eleonora van der Bergh', r: '연맹 창립자 · 총수', re: 'Founder of the League · Grand Master',
        ko: '첫째, 내 봉쇄선을 뚫어라. 왕실의 이름으로 내 함대를 바다에서 지워 버리는 길이다. 둘째, 청산에 뛰어들어라. 내 장부를 네 손으로 사들이는 길. 셋째, 장부를 태워라. 신용을 불사르고 바다를 네 것으로 삼는 길. 넷째, 항로를 세상에 펼쳐라. 모든 해도를 바다에 돌려주는 길이다.',
        en: 'One: break my blockade, and wipe my fleet from the sea in the Crown’s name. Two: bid in the clearing, and buy my ledger into your own hands. Three: burn the ledger, set credit ablaze, and take the sea for yourself. Four: open the sea lanes, and give every chart back to the water.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님, 어느 길을 택하셔도 연맹의 계산은 무너집니다. 다만 그 뒤에 남는 바다가 달라질 뿐이지요.',
        en: 'Captain, whichever road you take, the League’s arithmetic falls apart. What differs is the sea that remains after.' },
      { t: 's', if: 'p4_polar', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '그런데 선장님, 남극에서 가져오신 그 얼어붙은 나침반 말입니다. 빈 칼자루 속에서 1571년의 항해 일지가 나왔습니다. 「검은 닻」의 장갑 두께와 포문 배치가 하나도 빠짐없이 적혀 있더군요.',
        en: 'But Captain — that frozen compass you brought back from Antarctica. Inside its hollow hilt lay a voyage log of 1571: the thickness of the “Black Anchor”’s armour and every gun along her sides.' },
      { t: 's', if: 'p4_polar', w: '엘레오노라 반 데르 베르흐', we: 'Eleonora van der Bergh', r: '연맹 창립자 · 총수', re: 'Founder of the League · Grand Master',
        ko: '…그 일지는 내가 태워 버린 줄 알았는데. 남극까지 쫓아가 그것을 찾아낼 줄은 몰랐구나. 좋다, 호크. 그 증거는 마지막 탁자에서 계산을 통째로 바꿔 놓겠지.',
        en: '…I thought I had burned that log. I never dreamt anyone would sail to Antarctica to find it. Very well, Hawk — at the last table, that evidence will turn the reckoning on its head.' },
      { t: 'fx', if: 'p4_polar', fx: 'clue:c11_compass|flag:p4_polar_evidence|flag:p4_polar_seen|fame:10' }
    ]
  },
  {
    id: 'c11-4', num: '11-4', part: 4, ch: 11, at: 'room:lisbon_guild',
    title: { ko: '네 갈래 태도', en: 'Four Roads' },
    obj: { ko: '이 바다에 남길 태도를 고르자', en: 'Choose the stand you leave on this sea' },
    steps: [
      { t: 'ti', ko: '11-4 · 네 갈래 태도', en: '11-4 · Four Roads' },
      { t: 's', w: '엘레오노라 반 데르 베르흐', we: 'Eleonora van der Bergh', r: '연맹 창립자 · 총수', re: 'Founder of the League · Grand Master',
        ko: '고르라, 호크. 이 바다에 남길 네 태도를. 나는 그 태도가 어떤 원장보다 정직하다고 믿는다.',
        en: 'Choose, Hawk. The stand you would leave on this sea. I believe that stand is more honest than any ledger.' },
      { t: 'c', ko: '어떻게 답할까?', en: 'How do you answer?', o: [
        { ko: '봉쇄선을 돌파한다 — 왕실의 이름으로 연맹의 봉쇄선을 바다에서 지운다', en: 'Break the blockade — wipe the League’s blockade from the sea in the Crown’s name',
          fx: 'flag:p4_att_break|royal:25|fame:15|heg:west_eu:crown:+4|heg:iberia:anchor:-3' },
        { ko: '청산에 입찰한다 — 연맹의 장부를 내 손으로 사서 공동 상회를 세운다', en: 'Bid in the clearing — buy the League’s ledger with my own hands and found a common company',
          fx: 'flag:p4_att_bid|fame:10|heg:iberia:grey:+3|heg:west_eu:grey:+2' },
        { ko: '장부를 소각한다 — 약관과 장부를 불태우고 국기 없는 바다를 선언한다', en: 'Burn the ledger — set clause and ledger alight and declare a flagless sea',
          fx: 'flag:p4_att_burn|noto:30|fame:15|heg:iberia:anchor:-2|heg:atlantic:free:+3|heg:west_eu:free:+2' },
        { ko: '항로를 공개한다 — 모든 해도와 시세를 바다에 돌려준다', en: 'Publish the sea lanes — give every chart and price back to the sea',
          fx: 'flag:p4_att_open|fame:20|heg:atlantic:grey:+2|heg:iberia:anchor:-2' }
      ] },
      { t: 's', if: 'p4_att_break', w: '헬레나 반 데이크', we: 'Helena van Dijk', r: '북유럽 · 암스테르담', re: 'North Europe · Amsterdam',
        ko: '왕실의 이름을 빌린다… 좋아. 그렇다면 나도 내 보험 증권을 왕실 함대의 깃 아래 걸겠어.',
        en: 'You borrow the Crown’s name… good. Then I will hang my policies under the royal ensign as well.' },
      { t: 's', if: 'p4_att_bid', w: '베아트리스 콜', we: 'Beatrice Cole', r: '회계사 · 암스테르담', re: 'Accountant · Amsterdam',
        ko: '입찰이라… 런던과 플리머스, 그리고 우리 상회의 창고까지 다 더하면 입찰가는 넘습니다. 제가 장부를 잡겠습니다.',
        en: 'A bid… London, Plymouth and our own warehouses all told will cover the price. Leave the bookkeeping to me.' },
      { t: 's', if: 'p4_att_burn', w: '잭 오스본', we: 'Jack Osborn', r: '갑판장', re: 'Boatswain',
        ko: '장부를 태운다고? 하! 갑판 위에서 불을 피우는 건 내 전문이지. 화로는 어디 있나?',
        en: 'Burn the ledger? Ha! Fires on deck are my trade. Where is the hearth?' },
      { t: 's', if: 'p4_att_open', w: '린웨이', we: 'Lin Wei', r: '은·도자기 교역상 · 마카오', re: 'Silver & porcelain trader · Macao',
        ko: '해도를 모두에게 연다… 동방의 상인들은 그날을 오래 기다렸습니다. 제 장부가 증인이 되겠습니다.',
        en: 'Open the charts to all… the merchants of the East have waited long for that day. Let my ledger be witness.' },
      { t: 'fx', fx: 'flag:p4_att_made|fame:5' }
    ]
  },
  {
    id: 'c11-5', num: '11-5', part: 4, ch: 11, at: 'room:lisbon_guild',
    title: { ko: '출항 준비', en: 'Making Ready to Sail' },
    obj: { ko: '리스본 앞바다로 나가 청산 함대를 막자', en: 'Put out from Lisbon and meet the clearing fleet' },
    steps: [
      { t: 'ti', ko: '11-5 · 출항 준비', en: '11-5 · Making Ready to Sail' },
      { t: 'n', ko: '청산소의 탁자가 비고, 엘레오노라가 마지막 말을 남긴다. 「청산 함대가 리스본 앞바다에서 기다린다. 기함 「검은 닻」 — 마르턴이 남긴 자리를 코르넬리스 드 비트가 이어받았다.」',
        en: 'The clearing table empties, and Eleonora leaves a last word: “The clearing fleet waits off Lisbon. The flagship ‘Black Anchor’ — Cornelis de Witt has taken the place Maarten left behind.”' },
      { t: 's', if: 'p4_att_break', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '왕실 함대가 도착하기 전에 우리가 먼저 길을 연다. 옆면을 맞출 때 포격 — 접현해 오면 회피로 받아친다.',
        en: 'We open the road before the royal fleet arrives. Fire when our side bears — and evade when she comes to grapple.' },
      { t: 's', if: 'p4_att_bid', w: '베아트리스 콜', we: 'Beatrice Cole', r: '회계사 · 암스테르담', re: 'Accountant · Amsterdam',
        ko: '입찰가를 확보하려면 연맹의 기함을 먼저 무력화해야 합니다. 선장님, 예비 목재를 챙겨 두셨지요? 선체가 위험하면 배 위에서 바로 수리하십시오.',
        en: 'To secure the bid we must first break their flagship. Captain — you have spare timber aboard? Repair at once when the hull runs low.' },
      { t: 's', if: 'p4_att_burn', w: '잭 오스본', we: 'Jack Osborn', r: '갑판장', re: 'Boatswain',
        ko: '갑판 불이 오르기 전에 「검은 닻」을 태워 버립시다. 접현해서 갑판을 차지하면 그 배의 이름도 우리 것이죠.',
        en: 'Let us burn the “Black Anchor” before the deck fires rise. Board her and take the deck, and her name is ours too.' },
      { t: 'fx', if: 'p4_att_burn', fx: 'noto:10' },
      { t: 's', if: 'p4_att_open', w: '이자벨라 코스타', we: 'Isabela Costa', r: '거울공의 딸 · 리스본', re: 'The mirror-maker’s daughter · Lisbon',
        ko: '해도를 열기 전에 그 배의 포문을 닫아야 합니다. 남극에서 가져오신 증거가 있다면, 오늘 그 나침반이 바늘을 돌릴 것입니다.',
        en: 'Before the charts are opened, her guns must be shut. If you carry the evidence from Antarctica, that compass will swing its needle today.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '돛을 올리겠습니다. 검은 닻 — 눈금 없는 자. 이번에는 세 번의 물결이 옵니다. 페이즈마다 전술을 바꾸십시오.',
        en: 'Raising sail. The Black Anchor — the scale-less one. This time three waves come. Change your tactics with each phase.' },
      { t: 'fx', fx: 'flag:p4_ready|heg:iberia:anchor:-2' }
    ]
  },
  {
    id: 'c11-6', num: '11-6', part: 4, ch: 11, at: 'sea', cut: 1,
    title: { ko: '검은 닻, 리스본 앞바다', en: 'The Black Anchor off Lisbon' },
    obj: { ko: '연맹 최종 기함 「검은 닻」을 상대하자', en: 'Face the League’s final flagship, the “Black Anchor”' },
    steps: [
      { t: 'ti', ko: '11-6 · 검은 닻, 리스본 앞바다', en: '11-6 · The Black Anchor off Lisbon' },
      { t: 'n', ko: '리스본 앞바다. 겨울 파도 위로 네 층 갑판의 거대한 흑색 기함이 모습을 드러낸다. 현측과 선수마다 포문이 열리고, 돛에는 저울 없는 닻이 크게 그려져 있다. 함교에 선 코르넬리스 드 비트가 차가운 눈으로 이쪽을 내려다본다.',
        en: 'Off Lisbon. Over the winter swell appears a huge black flagship of four decks. Gun ports open along her sides and bow, and on her canvas sprawls the scale-less anchor. On her bridge Cornelis de Witt looks down with cold eyes.' },
      { t: 's', w: '코르넬리스 드 비트', we: 'Cornelis de Witt', r: '검은 닻 연맹 청산소 집행관', re: 'Clearing-house enforcer, Black Anchor League',
        ko: '호크. 나는 코르넬리스 드 비트, 청산소의 집행관이다. 마르턴은 계산을 그르친 남자였지. 나는 다르다 — 이 바다의 모든 계약은 결국 내 원장에 적힌다.',
        en: 'Hawk. I am Cornelis de Witt, enforcer of the clearing house. Maarten was a man who got his arithmetic wrong. I am not — every contract on this sea is written in my ledger in the end.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '원장은 오늘 바다에 떠 있을 뿐이다. 포문을 열어라.',
        en: 'Today your ledger floats on the water. Open the gun ports.' },
      { t: 's', if: 'p4_polar_evidence', w: '코르넬리스 드 비트', we: 'Cornelis de Witt', r: '검은 닻 연맹 청산소 집행관', re: 'Clearing-house enforcer, Black Anchor League',
        ko: '…그 나침반! 남극에서 1571년의 항해 일지를 꺼내 왔다는 말인가? 장갑 배치까지 적힌 그 일지를… 태워 버렸어야 했다.',
        en: '…That compass! You mean you dug the 1571 log out of Antarctica — the one that lists even our armour? I should have burned it.' },
      { t: 'fx', fx: 'flag:p4_boss_seen|fame:10' }
    ]
  },
  {
    id: 'c11-7', num: '11-7', part: 4, ch: 11, at: 'sea', cut: 1, cg: 'p4_ch12_final',
    title: { ko: '최후의 봉쇄전 — 「검은 닻」', en: 'The Final Blockade — the “Black Anchor”' },
    obj: { ko: '3페이즈에 걸쳐 「검은 닻」을 격파하자', en: 'Break the “Black Anchor” through three phases' },
    steps: [
      { t: 'ti', ko: '11-7 · 최후의 봉쇄전 — 「검은 닻」', en: '11-7 · The Final Blockade — the “Black Anchor”' },
      { t: 'n', ko: '「검은 닻」의 돛이 바람을 가득 받는다. 세 번의 물결이 온다 — 제1페이즈 현측 일제사격, 제2페이즈 접현 돌격, 제3페이즈 탄막 총공세. 세 번 모두 버텨야 그 배는 가라앉는다.',
        en: 'The “Black Anchor” fills her canvas. Three waves come — phase one, a broadside duel; phase two, a boarding rush; phase three, a firestorm. Ride out all three and only then does she sink.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님 — 배 옆면을 맞출 때 「포격」! 접현해 오면 「회피」나 「백병전」으로 받아치고, 선체가 위험하면 「수리」로 버티십시오!',
        en: 'Captain — fire when our side bears on her! When she grapples, answer with Evade or Board — and when the hull runs low, hold on with Repair!' },
      { t: 'b', kind: 'black_anchor_final' },
      { t: 'n', ko: '첫 물결은 현측 일제사격이었다. 두 번째 물결에서 적선이 갈고리를 던지며 접현해 왔고, 마지막 탄막 총공세가 돛을 태웠다. 세 번의 물결을 모두 버틴 끝에 「검은 닻」이 천천히 기울어 스스로 가라앉는다.',
        en: 'The first wave was a broadside duel. In the second the enemy threw grapnels and came alongside, and the last firestorm set the canvas ablaze. Having weathered all three, the “Black Anchor” lists slowly and goes down by her own weight.' },
      { t: 's', w: '코르넬리스 드 비트', we: 'Cornelis de Witt', r: '검은 닻 연맹 청산소 집행관', re: 'Clearing-house enforcer, Black Anchor League',
        ko: '…계산이 틀렸다. 총수… 이번에는 원장이 승소하지 못했습니다. 호크 — 네 바다가 어떤 얼굴을 할지, 나는 물 위에서 지켜보겠다.',
        en: '…The arithmetic was wrong. Grand Master… this time the ledger did not prevail. Hawk — I will watch from the water to see what face your sea takes.' },
      { t: 'fx', fx: 'flag:p4_boss_beaten|flag:p4_clearing_broken|clue:c11_clearing|fame:25|heg:iberia:crown:+3|heg:iberia:anchor:-5' }
    ]
  },
  {
    id: 'c11-8', num: '11-8', part: 4, ch: 11, at: 'city:lisbon',
    title: { ko: '청산소의 아침', en: 'Morning at the Clearing House' },
    obj: { ko: '청산소 원장을 회수하고 회의를 준비하자', en: 'Recover the clearing ledger and prepare the council' },
    steps: [
      { t: 'ti', ko: '11-8 · 청산소의 아침', en: '11-8 · Morning at the Clearing House' },
      { t: 'n', ko: '다음 날 아침. 리스본 항구의 검은 깃이 내려가고, 부두의 사람들이 하나둘 배를 향해 손을 흔든다. 청산소 안에서는 열두 항구의 채권이 적힌 최종 원장이 회수되어 탁자 위에 놓인다.',
        en: 'Next morning. The black colours come down over Lisbon harbour, and one by one the people on the quay wave to your ship. Inside the clearing house the final ledger of twelve ports’ debts is recovered and laid on the table.' },
      { t: 's', w: '이자벨라 코스타', we: 'Isabela Costa', r: '거울공의 딸 · 리스본', re: 'The mirror-maker’s daughter · Lisbon',
        ko: '청산소 원장을 회수했습니다. 열두 항구의 빚이 한 권에 적혀 있어요. 이제 이 원장이 어디로 가느냐에 따라 바다가 달라집니다.',
        en: 'The clearing ledger is recovered. The debts of twelve ports are written in one volume. Where this ledger goes now decides what the sea becomes.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '회의를 열자. 일곱 가문 모두에게 알려라. 이 계산의 마지막 탁자는 청산 회의장에서 차린다.',
        en: 'Call the council. Tell all seven houses. The last table of this reckoning is set in the clearing council chamber.' },
      { t: 'fx', fx: 'flag:p4_ledger_taken|fame:10' }
    ]
  },
  {
    id: 'c11-9', num: '11-9', part: 4, ch: 11, at: 'room:lisbon_guild',
    title: { ko: '총수의 계산', en: 'The Grand Master’s Reckoning' },
    obj: { ko: '청산소에서 엘레오노라와 마지막 이야기를 나누자', en: 'Speak a last time with Eleonora at the clearing house' },
    steps: [
      { t: 'ti', ko: '11-9 · 총수의 계산', en: '11-9 · The Grand Master’s Reckoning' },
      { t: 'n', ko: '청산소의 벽난로는 식어 있고, 엘레오노라는 빈 탁자 곁에 홀로 서 있다. 패배한 사람의 얼굴이 아니라, 오래 계산한 사람의 차분한 얼굴이다.',
        en: 'The hearth of the clearing house is cold, and Eleonora stands alone by the empty table. Not the face of the defeated, but the calm face of one who has reckoned for a long time.' },
      { t: 's', w: '엘레오노라 반 데르 베르흐', we: 'Eleonora van der Bergh', r: '연맹 창립자 · 총수', re: 'Founder of the League · Grand Master',
        ko: '나를 이긴 것은 포문이 아니다, 호크. 네가 택한 태도다. 보험은 실제로 사람을 살린다 — 나는 그 사실을 믿었다. 다만 나는 그 값을 모든 항구에게서 억지로 받아 갔다.',
        en: 'It was not your guns that beat me, Hawk — it was the stand you chose. Insurance does save lives; I believed that. But I wrung its price from every port by force.' },
      { t: 's', if: 'p4_att_break', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '왕실은 보험을 관장하되, 그 값을 백성에게서 억지로 걷지 않겠다.',
        en: 'The Crown will keep the insurance, but it will not wring its price from the people.' },
      { t: 's', if: 'p4_att_break', w: '엘레오노라 반 데르 베르흐', we: 'Eleonora van der Bergh', r: '연맹 창립자 · 총수', re: 'Founder of the League · Grand Master',
        ko: '…왕실의 세금이 오르는 날, 오늘의 네 이름을 기억하겠지.',
        en: '…On the day the Crown’s taxes rise, they will remember your name.' },
      { t: 's', if: 'p4_att_bid', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '내가 이 원장을 사겠다. 그리고 보험료를 절반으로 낮추겠다.',
        en: 'I will buy this ledger, and I will halve the premiums.' },
      { t: 's', if: 'p4_att_bid', w: '엘레오노라 반 데르 베르흐', we: 'Eleonora van der Bergh', r: '연맹 창립자 · 총수', re: 'Founder of the League · Grand Master',
        ko: '장부를 가진 자가 계산한다… 좋다. 네가 계산해 보아라.',
        en: 'Whoever holds the ledger does the reckoning… good. Let us see you reckon.' },
      { t: 's', if: 'p4_att_burn', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '이 장부와 약관은 불태운다. 바다는 누구의 계산도 아니다.',
        en: 'This ledger and clause burn. The sea is no one’s arithmetic.' },
      { t: 's', if: 'p4_att_burn', w: '엘레오노라 반 데르 베르흐', we: 'Eleonora van der Bergh', r: '연맹 창립자 · 총수', re: 'Founder of the League · Grand Master',
        ko: '신용이 사라진 바다가 어떤 얼굴이 될지… 내가 지켜보겠다.',
        en: 'What a sea without credit will look like… I will watch.' },
      { t: 'fx', if: 'p4_att_burn', fx: 'noto:10' },
      { t: 's', if: 'p4_att_open', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '이 원장과 해도를 모두에게 공개하겠다.',
        en: 'I will open this ledger and every chart to all.' },
      { t: 's', if: 'p4_att_open', w: '엘레오노라 반 데르 베르흐', we: 'Eleonora van der Bergh', r: '연맹 창립자 · 총수', re: 'Founder of the League · Grand Master',
        ko: '모두가 계산할 수 있는 바다라… 그 계산은 아직 아무도 해 본 적이 없다.',
        en: 'A sea where everyone can reckon… no one has tried that arithmetic yet.' },
      { t: 's', w: '엘레오노라 반 데르 베르흐', we: 'Eleonora van der Bergh', r: '연맹 창립자 · 총수', re: 'Founder of the League · Grand Master',
        ko: '내일 청산 회의장에서 최후의 결론을 내리지. 나는 아직 청산소의 총수다.',
        en: 'Tomorrow the clearing council will bring the last conclusion. I am still the Grand Master of the clearing house.' },
      { t: 'fx', fx: 'flag:p4_ch11_done|fame:15|heg:iberia:grey:+3' }
    ]
  },
  {
    id: 'c11-10', num: '11-10', part: 4, ch: 11, at: 'city:lisbon',
    title: { ko: '청산 회의 전야', en: 'The Eve of the Clearing Council' },
    obj: { ko: '청산 회의장으로 가자 — 리스본 알현실', en: 'Go to the clearing council chamber — the Lisbon presence hall' },
    steps: [
      { t: 'ti', ko: '11-10 · 청산 회의 전야', en: '11-10 · The Eve of the Clearing Council' },
      { t: 'n', ko: '밤. 타구스 강에 일곱 가문의 배가 나란히 정박해 있고, 배마다 일곱 개의 등불이 켜져 있다. 청산 회의장의 높은 문 앞에는 왕관과 컴퍼스가 새겨진 큰 인장이 내걸린다 — 이 바다를 재는 두 가지 자.',
        en: 'Night. Seven houses’ ships lie side by side on the Tagus, seven lanterns on every hull. Before the high doors of the council chamber hangs a great seal cut with a crown and a compass — the two rulers of this sea.' },
      { t: 's', w: '헬레나 반 데이크', we: 'Helena van Dijk', r: '북유럽 · 암스테르담', re: 'North Europe · Amsterdam',
        ko: '일곱 가문이 모두 리스본에 도착했어. 내일이면 이 바다 전체의 계산이 끝난다.',
        en: 'All seven houses have reached Lisbon. Tomorrow the reckoning of this whole sea ends.' },
      { t: 's', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 · 지중해', re: 'Venice · Mediterranean',
        ko: '준비됐나, 호크? 내일 회의장에서 네 태도가 어떤 바다를 남길지 — 바다가 지켜보고 있다네.',
        en: 'Ready, Hawk? Tomorrow in the chamber the sea itself will watch what stand you leave behind.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '내일은 내가 계산을 맞춘다. 모두 회의장으로.',
        en: 'Tomorrow I set the reckoning right. All of you — to the chamber.' },
      { t: 'fx', fx: 'flag:p4_council_eve|fame:10' }
    ]
  }
);
