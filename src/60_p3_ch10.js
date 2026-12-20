/* =========================================================================
   60 — 3부 Ch10 「일곱 번째 증언」 (c10-1 ~ c10-10) — 1589년 봄 · 아조레스 · 대서양
   · 7인 집결(호크·헬레나·로렌초·투레·도윤·리드·살라자르) — 증언 대조로 E1~E3 완전한 진실 복원
   · 원본 약관 제8조 공개 · 동맹/결렬 선택(5.5 규칙) · 청산 함대 보스전 · 3부 완료 카드
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

window.M9_SCENES = window.M9_SCENES || [];
window.M9_SCENES.push(
  {
    id: 'c10-1', num: '10-1', part: 3, ch: 10, at: 'city:azores',
    title: { ko: '아조레스의 등불', en: 'Lanterns of the Azores' },
    obj: { ko: '아조레스 주점으로 들어가 일곱 사람의 증언을 대조하자', en: 'Enter the Azores inn and set the seven testimonies side by side' },
    steps: [
      { t: 'ch', ko: 'Ch10 · 일곱 번째 증언', en: 'Ch10 · The Seventh Testimony' },
      { t: 'ti', ko: '10-1 · 아조레스의 등불', en: '10-1 · Lanterns of the Azores' },
      { t: 'n', ko: '1589년 봄. 대서양 한가운데 아조레스의 섬. 밤 안개 속에서 섬의 등불이 하나둘 켜지고, 작은 포구에는 저마다 다른 깃을 단 배들이 나란히 매여 있다. 일곱 가문의 깃이 한 자리에 모인 것이다.',
        en: 'Spring 1589. An island of the Azores in the mid-Atlantic. In the night mist the island’s lanterns come alight one by one, and in the little harbour ships of many different colours lie moored side by side. The colours of seven houses have come to one place.' },
      { t: 's', w: '헬레나 반 데이크', we: 'Helena van Dijk', r: '북유럽 · 암스테르담', re: 'North Europe · Amsterdam',
        ko: '호크. 오래 기다리지 않았어. 봉쇄 때 사들이던 보험 증권을 이제는 이 섬에 들고 왔지. 당신이 읽은 장부와 내 장부가 같은 곳을 가리키고 있다는 걸 나도 알고 있어.',
        en: 'Hawk. I did not wait long. The insurance policies I bought during the blockade — I have brought them to this island. I too know that your ledger and mine point to the same place.' },
      { t: 's', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 · 지중해', re: 'Venice · Mediterranean',
        ko: '우리가 같은 바다를 보면서 서로 다른 거울을 들고 있었다는 게 참 우습지. 오늘 그 거울들을 한 탁자에 펼쳐 놓을 거다.',
        en: 'How strange that we watched the same sea through different mirrors. Tonight those mirrors will be spread on one table.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '일곱 사람 전부가 모였습니까.',
        en: 'Have all seven come?' },
      { t: 's', w: '헬레나 반 데이크', we: 'Helena van Dijk', r: '북유럽 · 암스테르담', re: 'North Europe · Amsterdam',
        ko: '엘미나의 투레, 부산포의 도윤, 보스턴의 리드, 아바나의 살라자르까지 — 전부 주점에 들어가 있다. 호크, 당신이 마지막이야.',
        en: 'Touré of Elmina, Kang of Busanpo, Reed of Boston, Salazar of Havana — all are inside the inn. Hawk, you are the last.' },
      { t: 'fx', fx: 'flag:p3_azores_seen|flag:p3_seven_gathered' }
    ]
  },
  {
    id: 'c10-2', num: '10-2', part: 3, ch: 10, at: 'room:azores_inn',
    title: { ko: '일곱 개의 거울 ①', en: 'Seven Mirrors, I' },
    obj: { ko: '남은 네 사람의 증언을 듣자', en: 'Hear the remaining four testimonies' },
    steps: [
      { t: 'ti', ko: '10-2 · 일곱 개의 거울 ①', en: '10-2 · Seven Mirrors, I' },
      { t: 'n', ko: '아조레스 주점. 촛대 일곱 개가 둥근 탁자 위에 놓이고, 일곱 가문의 사람들이 둘러앉는다. 벽난로의 불빛 아래로 오래된 양피지와 장부들이 펼쳐진다.',
        en: 'The Azores inn. Seven candlesticks stand on a round table, and the seven houses sit around it. By the hearth fire old parchments and ledgers are spread open.' },
      { t: 's', w: '헬레나 반 데이크', we: 'Helena van Dijk', r: '북유럽 · 암스테르담', re: 'North Europe · Amsterdam',
        ko: '리스본 봉쇄 때 나는 묶인 창고의 보험 증권을 헐값에 샀어. 다른 항구가 굶는 동안, 봉쇄는 나에게 기회였지. 그런데 증권 발행처가 전부 같은 곳이더군.',
        en: 'During the Lisbon blockade I bought the policies of the tied-up warehouses for a song. While other ports starved, the blockade was my chance. But every policy was issued by the same house.' },
      { t: 's', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 · 지중해', re: 'Venice · Mediterranean',
        ko: '반대쪽에서는 내가 곡물 중계를 살리려다 깨진 배 한 척을 보았어. 그게 호크가 뚫은 봉쇄선이었지. 우리는 같은 날 같은 바다를 반대로 보고 있었던 거다.',
        en: 'On the other side I saw one wrecked ship while trying to save the grain relay — it was the blockade ship Hawk broke. We were watching the same sea, from opposite sides, on the same day.' },
      { t: 's', w: '헬레나 반 데이크', we: 'Helena van Dijk', r: '북유럽 · 암스테르담', re: 'North Europe · Amsterdam',
        ko: '그리고 희망봉 — 나는 사본 장부를 얻었어. 침몰하기 한 달 전에 그 배들은 이미 손실로 적혀 있었지. 침몰은 손실이 아니라 청구서였어.',
        en: 'And the Cape — I obtained the copy ledger. A month before they sank, those ships were already entered as losses. The sinking was not a loss — it was an invoice.' },
      { t: 's', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 · 지중해', re: 'Venice · Mediterranean',
        ko: '나는 유언장을 손에 넣었지. 서명자는 살아 있었고, 그 이름은 내 가문의 것이었다. …그때부터 나는 이 탁자에 앉을 자격이 없는 사람이라는 걸 알고 있었어.',
        en: 'I took a will in hand. Its signatory was alive, and the name was my own house’s. …Since then I have known I was in no position to sit at this table.' },
      { t: 'fx', fx: 'flag:p3_mirrors_1|heg:atlantic:grey:+2' }
    ]
  },
  {
    id: 'c10-3', num: '10-3', part: 3, ch: 10, at: 'room:azores_inn',
    title: { ko: '일곱 개의 거울 ②', en: 'Seven Mirrors, II' },
    obj: { ko: '증언 대조 — 진실을 복원하자', en: 'Compare the testimonies and recover the truth' },
    steps: [
      { t: 'ti', ko: '10-3 · 일곱 개의 거울 ②', en: '10-3 · Seven Mirrors, II' },
      { t: 's', w: '다리우스 투레', we: 'Darius Touré', r: '엘미나 · 아프리카', re: 'Elmina · Africa',
        ko: '봉쇄를 피해 표류한 배에서 나는 사람들을 보았소. 희망봉에서는 조류와 별이 맞지 않았지. 그리고 동방에서는 밀수선의 항해 일지가 위조임을 알아보았소.',
        en: 'On the ship that drifted in from the blockade I saw people in her hold. At the Cape the current and the stars disagreed. And in the East I saw that the smuggler’s log was forged.' },
      { t: 's', w: '강도윤', we: 'Doyun Kang', r: '부산포 · 동아시아', re: 'Busanpo · East Asia',
        ko: '나는 봉쇄 소식으로 은값이 흔들려 조선 군비 장부가 흔들리는 것을 보았소. 희망봉에서 화약 배 한 척이 침몰했고, 그 명세에 내 상관의 이름이 적혀 있었지.',
        en: 'I watched the blockade news shake the silver price and with it Joseon’s defence accounts. At the Cape a powder ship sank, and on its manifest stood my superior’s name.' },
      { t: 's', w: '잭슨 리드', we: 'Jackson Reed', r: '보스턴 · 북미', re: 'Boston · North America',
        ko: '봉쇄로 대구 값이 폭등해서 우리 개척지는 굶기 직전이었어. 희망봉에서는 구조 신호를 받고 갔더니 사람은 없고 배만 불타고 있었고, 동방 밀수선의 서류에는 개척지 인수 계약서가 들어 있었어.',
        en: 'With cod prices soaring under the blockade our colony was close to starving. At the Cape I answered a distress flare and found no one, only a burning ship; and in the eastern smuggler’s papers lay a deed to take over our colony.' },
      { t: 's', w: '디에고 살라자르', we: 'Diego Salazar', r: '아바나 · 카리브', re: 'Havana · Caribbean',
        ko: '봉쇄선에 실린 건 곡물만이 아니라 사슬이었소. 희망봉에서 사슬을 끊었더니 남은 건 노예가 아니라 증인의 명단이었고 — 동방에서 쫓은 노예선의 선장은 내 어머니를 아는 사내였소.',
        en: 'What the blockade ships carried was chains, not only grain. At the Cape I cut the chains and found no slaves, only a list of witnesses; and the slaver I chased in the East was captained by a man who knew my mother.' },
      { t: 's', w: '헬레나 반 데이크', we: 'Helena van Dijk', r: '북유럽 · 암스테르담', re: 'North Europe · Amsterdam',
        ko: '…모순돼 보이는 말이 하나도 없어. 우리는 모두 같은 사건의 다른 조각을 보고 있었던 거야.',
        en: '…Not one account contradicts another. We were all watching different pieces of the same event.' },
      { t: 'fx', fx: 'flag:p3_mirrors_2|heg:atlantic:grey:+3' }
    ]
  },
  {
    id: 'c10-4', num: '10-4', part: 3, ch: 10, at: 'room:azores_inn',
    title: { ko: '모순의 자리', en: 'Where the Accounts Meet' },
    obj: { ko: '동맹을 맺을지, 결렬할지 결정하자', en: 'Decide whether to unite or part ways' },
    steps: [
      { t: 'ti', ko: '10-4 · 모순의 자리', en: '10-4 · Where the Accounts Meet' },
      { t: 'n', ko: '일곱 개의 촛불 아래, 서로 다른 일곱 개의 이야기가 한 장의 지도 위에 겹쳐진다. 리스본 봉쇄, 희망봉 유실, 마카오 밀수선 — 세 사건이 하나의 계산서로 이어진다.',
        en: 'Beneath seven candles, seven accounts overlap on one chart. The Lisbon blockade, the loss at the Cape, the Macao smuggler — three events joined into a single bill of reckoning.' },
      { t: 's', w: '다리우스 투레', we: 'Darius Touré', r: '엘미나 · 아프리카', re: 'Elmina · Africa',
        ko: '어느 시점도 거짓말하지 않았소. 다만 각자 본 것만 말했을 뿐 — 모순은 거짓이 아니라 시야의 차이였소.',
        en: 'No account lied. Each spoke only of what was seen — the contradictions were not falsehoods but differences of sight.' },
      { t: 's', w: '로렌초 모로시니', we: 'Lorenzo Morosini', r: '베네치아 · 지중해', re: 'Venice · Mediterranean',
        ko: '그렇다면 원본 증서와 이 일곱 증언을 한데 펼치면, 연맹의 계산은 더 이상 계산이 아니게 된다. 어느 도시도 그 계산을 믿지 않게 될 테니까.',
        en: 'Then if the original deed and these seven testimonies are laid open together, the League’s reckoning is no longer a reckoning. No city will believe the arithmetic again.' },
      { t: 'fx', fx: 'clue:c10_seventh|test:E1-hawk:owned|test:E1-helena:owned|test:E1-lorenzo:owned|test:E1-toure:owned|test:E1-doyun:owned|test:E1-reed:owned|test:E1-salazar:owned|test:E2-hawk:owned|test:E2-helena:owned|test:E2-lorenzo:owned|test:E2-toure:owned|test:E2-doyun:owned|test:E2-reed:owned|test:E2-salazar:owned|test:E3-hawk:owned|test:E3-helena:owned|test:E3-lorenzo:owned|test:E3-toure:owned|test:E3-doyun:owned|test:E3-reed:owned|test:E3-salazar:owned|fame:20|heg:atlantic:grey:+4' },
      { t: 's', w: '잭슨 리드', we: 'Jackson Reed', r: '보스턴 · 북미', re: 'Boston · North America',
        ko: '좋아, 다들 여기까지 왔으니 분명히 하자. 우리가 하나로 뭉치면 연맹의 계산을 무너뜨릴 수 있어. 흩어지면 각자 다시 굶지 — 어느 쪽이든 선택은 우리 몫이야.',
        en: 'Right — we have all come this far, so let us be clear. If we stand as one we can break the League’s arithmetic. Scattered, we starve again one by one — either way the choice is ours.' }
    ]
  },
  {
    id: 'c10-5', num: '10-5', part: 3, ch: 10, at: 'room:azores_inn',
    title: { ko: '동맹, 아니면 결렬', en: 'Alliance or Parting' },
    obj: { ko: '아조레스 부두 광장에서 원본 약관을 공개하자', en: 'Unfold the original clause in the square by the Azores quay' },
    steps: [
      { t: 'ti', ko: '10-5 · 동맹, 아니면 결렬', en: '10-5 · Alliance or Parting' },
      { t: 's', w: '헬레나 반 데이크', we: 'Helena van Dijk', r: '북유럽 · 암스테르담', re: 'North Europe · Amsterdam',
        ko: '호크. 마지막 결정은 당신이 해. 우리가 같은 배를 타고 일곱 번째 증언을 세상에 내놓을 것인지.',
        en: 'Hawk. The last decision is yours. Whether we sail together and bring the seventh testimony before the world.' },
      { t: 'c', ko: '어떻게 답할까.', en: 'How do you answer?', o: [
        { ko: '동맹을 맺는다 — 일곱 개의 거울로 하나의 함대를 이룬다', en: 'Forge the alliance — seven mirrors as one fleet', fx: 'flag:p3_alliance|flag:p3_choice_alliance|fame:15|royal:5|heg:atlantic:crown:+3|heg:iberia:anchor:-3|heg:west_eu:anchor:-3' },
        { ko: '각자의 길을 간다 — 증언은 공개하되 함대는 나누기로 한다', en: 'Go our own ways — the testimony is published, the fleets stay separate', fx: 'flag:p3_split|flag:p3_choice_split|fame:10|heg:atlantic:grey:+3|heg:iberia:anchor:-2' }
      ] },
      { t: 's', if: 'p3_alliance', w: '강도윤', we: 'Doyun Kang', r: '부산포 · 동아시아', re: 'Busanpo · East Asia',
        ko: '좋다. 그러면 내 판옥선의 포문은 호크의 깃과 함께 열리겠소.',
        en: 'Good. Then the guns of my panokseon open beside Hawk’s colours.' },
      { t: 's', if: 'p3_split', w: '강도윤', we: 'Doyun Kang', r: '부산포 · 동아시아', re: 'Busanpo · East Asia',
        ko: '각자의 바다를 지키자는 것이군. 증언은 여전히 세상의 것이오 — 내 깃은 부산포로 돌아가겠소.',
        en: 'Each keeps their own sea, then. The testimony still belongs to the world — my colours return to Busanpo.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '그러면 원본 약관을 세상 앞에 펼치자. 일곱 가문의 이름으로.',
        en: 'Then let us unfold the original clause before the world — in the names of seven houses.' },
      { t: 'fx', fx: 'flag:p3_choice_made' }
    ]
  },
  {
    id: 'c10-6', num: '10-6', part: 3, ch: 10, at: 'city:azores', cut: 1,
    title: { ko: '원본 약관', en: 'The Original Clause' },
    obj: { ko: '아조레스 앞바다로 나가 청산 함대를 막자', en: 'Put out from the Azores and meet the clearing fleet' },
    steps: [
      { t: 'ti', ko: '10-6 · 원본 약관', en: '10-6 · The Original Clause' },
      { t: 'n', ko: '아조레스 부두 광장. 일곱 가문의 사람들이 원형으로 서고, 그 가운데에 이자벨라가 보낸 거울 주형과 원본 약관이 놓인다. 섬 전체의 등불이 그 위로 모인다.',
        en: 'The quay square of the Azores. The people of seven houses stand in a ring, and in the middle lie the mirror mould Isabela sent and the original clause. Every lantern on the island gathers over them.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '「제1조 — 이 증서는 바다의 손실을 보상하지 않는다.」 「제2조 — 손실은 거울에 비친 만큼만 인정한다.」',
        en: '“Clause One — This instrument does not make good any loss at sea.” “Clause Two — Loss is honoured only as far as the mirror reflects.”' },
      { t: 's', w: '헬레나 반 데이크', we: 'Helena van Dijk', r: '북유럽 · 암스테르담', re: 'North Europe · Amsterdam',
        ko: '「제3조 — 보험료를 낸 자만이 바다를 말할 수 있다.」 「제4조 — 침몰한 배의 이름은 기록하지 않는다.」',
        en: '“Clause Three — Only he who has paid the premium may speak of the sea.” “Clause Four — The name of a sunken ship is not recorded.”' },
      { t: 's', w: '다리우스 투레', we: 'Darius Touré', r: '엘미나 · 아프리카', re: 'Elmina · Africa',
        ko: '「제5조 — 구조된 자는 구조한 자의 것이 된다.」 「제6조 — 겨울에 떠난 배는 여름에 돌아오지 않는다.」',
        en: '“Clause Five — He who is saved becomes the property of him who saved him.” “Clause Six — A ship that leaves in winter does not come home in summer.”' },
      { t: 's', w: '엘레오노라 반 데르 베르흐', we: 'Eleonora van der Bergh', r: '연맹 창립자 · 대장부', re: 'Founder of the League · the Grand Ledger',
        ko: '…「제7조 — 서명은 피로 하고, 효력은 영원하다.」 그리고 여덟째 줄. 일곱 가문의 서명까지. …호크, 너는 그 마지막 줄을 다르게 읽을 셈이로군.',
        en: '…“Clause Seven — signed in blood, and binding for ever.” And the eighth line — down to the seven signatures. …Hawk, you mean to read that last line differently.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '제8조 — 일곱 줄은 일곱 가문의 피로 서명되었고, 여덟째 줄은 바다에 돌려준다. 이 약관은 이제 바다 모두의 것이다.',
        en: 'Clause Eight — the seven lines are signed in the blood of seven houses, and the eighth is returned to the sea. This clause now belongs to everyone on the sea.' },
      { t: 'fx', fx: 'flag:p3_clause_open|clue:c10_seventh|clue:c8_sig|fame:25|heg:atlantic:grey:+4|heg:iberia:anchor:-3|heg:west_eu:anchor:-2|heg:north_eu:anchor:-2|heg:med:anchor:-2' }
    ]
  },
  {
    id: 'c10-7', num: '10-7', part: 3, ch: 10, at: 'sea', cut: 1,
    title: { ko: '검은 닻의 청산 함대', en: 'The Black Anchor’s Clearing Fleet' },
    obj: { ko: '연맹 기함 「검은 닻」을 격퇴하자', en: 'Repel the League flagship “Black Anchor”' },
    steps: [
      { t: 'ti', ko: '10-7 · 검은 닻의 청산 함대', en: '10-7 · The Black Anchor’s Clearing Fleet' },
      { t: 'n', ko: '아조레스 앞바다. 원본 약관이 공개되자마자 섬의 수평선에 검은 돛이 나타난다. 연맹의 청산 함대 — 맨 앞에는 네 층 갑판의 거대한 기함 「검은 닻」이 서 있다. 마르턴 반 데이크가 함교에 서 있다.',
        en: 'Off the Azores. The moment the original clause is made public, black canvas rises on the horizon. The League’s clearing fleet — and at its head the huge four-decked flagship, the “Black Anchor.” Maarten van Dijck stands on her bridge.' },
      { t: 's', w: '마르턴 반 데이크', we: 'Maarten van Dijck', r: '검은 닻 연맹 집행이사', re: 'Executive Director, Black Anchor League',
        ko: '호크. 그 증서를 공개하는 순간, 바다에는 다시 불확실성이 돌아온다. 배는 폭풍 없이도 가라앉고, 사람들은 다시 두려움 속에서 산다. 우리가 사 온 것은 그 두려움을 잠재우는 일이었다.',
        en: 'Hawk. The moment you publish that deed, uncertainty returns to the sea. Ships sink without storms, and people live in fear again. What we bought was the quieting of that fear.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '그 값을 치르는 사람은 언제나 다른 사람들이었다. 오늘은 내가 계산을 틀리게 만들겠다.',
        en: 'The ones who paid that price were always someone else. Today I make your reckoning wrong.' },
      { t: 'b', kind: 'anchor_manowar' },
      { t: 'n', ko: '「검은 닻」의 검은 돛이 찢어지며 바다로 내려앉는다. 마르턴은 마지막 구명정에서 바다 너머를 바라보듯 말한다 — 「…계산은 아직 끝나지 않았다. 대장부가 기다린다.」',
        en: 'The “Black Anchor”’s black canvas tears and falls into the sea. From a last longboat Maarten speaks as if looking past the water — “…The reckoning is not finished. The Grand Ledger waits.”' },
      { t: 'fx', fx: 'flag:p3_final_beaten|flag:p3_clearing_broken|heg:atlantic:crown:+3|heg:atlantic:anchor:-5|fame:20' }
    ]
  },
  {
    id: 'c10-8', num: '10-8', part: 3, ch: 10, at: 'city:azores',
    title: { ko: '일곱 번째 증언', en: 'The Seventh Testimony' },
    obj: { ko: '다음 겨울의 항로를 위해 돛을 올리자', en: 'Raise sail for next winter’s course' },
    steps: [
      { t: 'ti', ko: '10-8 · 일곱 번째 증언', en: '10-8 · The Seventh Testimony' },
      { t: 'n', ko: '아조레스의 아침. 섬의 종이 울리고, 일곱 가문의 배들이 포구에 나란히 서 있다. 파도에 비친 일곱 개의 돛이 한 방향을 가리킨다.',
        en: 'Morning at the Azores. The island’s bell rings out, and the ships of seven houses stand side by side in the harbour. Seven sails mirrored on the swell point one way.' },
      { t: 's', if: 'p3_alliance', w: '헬레나 반 데이크', we: 'Helena van Dijk', r: '북유럽 · 암스테르담', re: 'North Europe · Amsterdam',
        ko: '일곱 가문의 동맹이라… 장부에 적어 두겠어. 호크, 다음 겨울에는 이 동맹이 다시 바다에 모인다. 그때까지 연맹을 무너뜨리지 못하면 계산은 그대로 남아.',
        en: 'An alliance of seven houses… I will enter it in the ledger. Hawk — next winter this alliance gathers on the sea again. If the League stands until then, the reckoning remains.' },
      { t: 's', if: 'p3_split', w: '헬레나 반 데이크', we: 'Helena van Dijk', r: '북유럽 · 암스테르담', re: 'North Europe · Amsterdam',
        ko: '우리는 각자의 항로로 돌아가지만 — 일곱 번째 증언은 이미 바다의 것이다. 다음 겨울, 다시 이 자리에서 만나자.',
        en: 'We return to our own courses — but the seventh testimony is already the sea’s. Next winter, meet here again.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님, 리스본의 닻의 청산소에서 대장부 엘레오노라가 직접 회의를 연다고 합니다. 다음 겨울, 거기서 이 계산이 끝납니다.',
        en: 'Captain, word from the Anchor’s Clearing House at Lisbon: the Grand Ledger Eleonora herself will call a council. Next winter, this reckoning ends there.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '일곱 번째 증언은 바다에 돌려주었다. 이제 남은 것은 계산을 틀리게 만드는 일뿐이다.',
        en: 'The seventh testimony is given back to the sea. All that remains is to make the reckoning wrong.' },
      { t: 'fx', fx: 'flag:p3_ch10_done|flag:p3_done|fame:20|heg:atlantic:grey:+3' }
    ]
  },
  {
    id: 'c10-9', num: '10-9', part: 3, ch: 10, at: 'sea',
    title: { ko: '다음 겨울', en: 'Next Winter' },
    obj: { ko: '3부의 마지막 항로', en: 'The last course of Part Three' },
    steps: [
      { t: 'ti', ko: '10-9 · 다음 겨울', en: '10-9 · Next Winter' },
      { t: 'n', ko: '아조레스를 떠난 「{ship}」의 돛에 봄바람이 불어든다. 청산은 무너졌고, 검은 돛은 바다에서 자취를 감추었다. 그러나 바다 어딘가에는 아직 눈금 없는 닻이 남아 있다.',
        en: 'A spring wind fills the {ship}’s canvas as she leaves the Azores. The clearing is broken and the black sails have slipped from the sea. Yet somewhere on the water an anchor without a scale remains.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님, 동료들이 모두 합류한 것, 그리고 거울의 각인이 여덟 줄까지 열린 것 — 항해 일지에 다 적어 두었습니다.',
        en: 'Captain, the officers who joined you and the mirror’s clauses opened to eight lines — it is all in the ship’s log.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '이제 대장부 엘레오노라를 만나러 간다. 그녀의 계산을 틀리게 만들 준비를 하자.',
        en: 'Now we go to meet the Grand Ledger Eleonora. Let us make ready to make her reckoning wrong.' },
      { t: 'fx', fx: 'flag:p3_next_winter' }
    ]
  },
  {
    id: 'c10-10', num: '후일담', part: 3, ch: 11, at: 'sea',
    title: { ko: '같은 바다, 새로운 거울', en: 'The Same Sea, A New Mirror' },
    obj: { ko: '3부 완료', en: 'Part Three complete' },
    steps: [
      { t: 'ti', ko: '후일담 · 일곱 번째 증언', en: 'Afterword · The Seventh Testimony' },
      { t: 'n', ko: '1589년 봄. 바다는 조금 다르게 보인다. 청산의 날이 지나간 뒤 항구마다 공개된 장부가 걸렸고, 어부들은 다시 자기 배의 손실을 스스로 셈하게 되었다.',
        en: 'Spring 1589. The sea looks a little different. Since the day of clearing, public ledgers hang at every port, and fishermen count their own ships’ losses again.' },
      { t: 'n', ko: '리스본의 낡은 공방에는 다시 촛불이 켜지고, 이자벨라 코스타는 거울 주형을 공개된 선반에 올려 두었다. 일곱 가문의 이름은 장부가 아니라 바다의 이야기 속에 남았다.',
        en: 'Candles burn once more in the old Lisbon workshop, and Isabela Costa has set the mirror mould on an open shelf. The names of seven houses remain not in a ledger but in the tales of the sea.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님, 「{ship}」의 돛은 아직 멀쩡합니다. 다음 항로는 어디로 잡을까요.',
        en: 'Captain, the {ship}’s canvas is still sound. Where shall we set the next course?' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '리스본이다. 대장부의 청산 회의 — 거기서 이 계산의 끝을 보자.',
        en: 'Lisbon. The Grand Ledger’s clearing council — there we will see the end of this reckoning.' },
      { t: 'n', ko: '일곱 시점의 증언이 하나로 맞물렸고, 원본 약관의 여덟째 줄이 바다에 돌려졌다. 은과 화약의 동쪽 — 그 여정은 4부 「닻의 계절」에서 계속된다.',
        en: 'Seven testimonies locked into one, and the eighth line of the original clause was given back to the sea. Silver and Powder in the East — the journey continues in Part Four: The Season of the Anchor.' },
      { t: 'end' }
    ]
  }
);
