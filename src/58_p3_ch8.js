/* =========================================================================
   58 — 3부 Ch8 「거울의 방」 (c8-1 ~ c8-10) — 1588년 12월 · 리스본
   · 이자벨라 코스타(1571년 거울공의 딸)의 낡은 공방 · 원본 약관·주형·7인의 서명
   · 6번째·7번째 줄 공개 + 제8조(7인의 서명) 열림 (p3_line8)
   · 해전 1회: 연맹 증인 사냥꾼(league_raider)
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

window.M9_SCENES = window.M9_SCENES || [];
window.M9_SCENES.push(
  {
    id: 'c8-1', num: '8-1', part: 3, ch: 8, at: 'city:lisbon',
    title: { ko: '리스본의 낡은 공방', en: 'The Old Workshop in Lisbon' },
    obj: { ko: '여관 「소금그릇」에서 베아트리스의 이야기를 듣자', en: 'Hear Beatriz out at the Salt Bowl' },
    steps: [
      { t: 'ch', ko: 'Ch8 · 거울의 방', en: 'Ch8 · The Mirror Room' },
      { t: 'ti', ko: '8-1 · 리스본의 낡은 공방', en: '8-1 · The Old Workshop in Lisbon' },
      { t: 'n', ko: '1588년 12월. 리스본. 동방 무역 장부를 품에 넣고 돌아온 항구에는 다시 겨울 안개가 내려앉았다. 템스와 다른 종류의 고요가 부두마다 쌓여 있고, 골목 어귀마다 검은 외투의 사내들이 사람을 세고 있다.',
        en: 'December 1588. Lisbon. Winter fog has settled again on the harbour you returned to with the eastern ledger in your coat. A quiet unlike the Thames lies on every quay, and at each alley mouth men in black coats count the passers-by.' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님, 상회 거리의 낡은 공방 하나가 눈에 띕니다. 간판도 없는 집인데, 매일 밤 안쪽에서 촛불이 새어 나온다고 합니다.',
        en: 'Captain — one old workshop on the guild row stands out. No sign on the door, yet candlelight leaks from inside every night, they say.' },
      { t: 's', w: '베아트리스 로보', we: 'Beatriz Loubo', r: '주모 · 「소금그릇」', re: 'Innkeeper · The Salt Bowl',
        ko: '호크 선장? 동방에서 돌아오셨네요. …큰 소리치지 마세요. 요즘은 리스본의 모든 부두에 검은 닻의 눈이 달렸어요.',
        en: 'Captain Hawk? Back from the East. …Keep your voice down. These days every quay in Lisbon has the black anchor’s eye on it.' },
      { t: 's', w: '베아트리스 로보', we: 'Beatriz Loubo', r: '주모 · 「소금그릇」', re: 'Innkeeper · The Salt Bowl',
        ko: '거울의 방이요? 그 공방 얘기는 나도 들었어요. 이자벨라 코스타 — 아버지가 1571년에 일곱 개의 거울을 주조한 거울공이래요. 그 집 얘기는 여관에서 해요.',
        en: 'The Mirror Room? I have heard of that workshop. Isabela Costa — they say her father cast the seven mirrors of 1571. We will talk about that house at my inn.' },
      { t: 'fx', fx: 'flag:p3_lisbon_seen|clue:e3_silver|heg:iberia:grey:+2' }
    ]
  },
  {
    id: 'c8-2', num: '8-2', part: 3, ch: 8, at: 'room:lisbon_inn',
    title: { ko: '소금그릇의 밤', en: 'A Night at the Salt Bowl' },
    obj: { ko: '리스본 상회에서 압류 명령을 확인하자', en: 'Check the seizure order at the Lisbon guild' },
    steps: [
      { t: 'ti', ko: '8-2 · 소금그릇의 밤', en: '8-2 · A Night at the Salt Bowl' },
      { t: 'n', ko: '여관 「소금그릇」. 촛불이 낮게 타고, 베아트리스가 잔을 내려놓으며 목소리를 낮춘다.',
        en: 'The Salt Bowl. Candles burn low; Beatriz sets down a cup and lowers her voice.' },
      { t: 's', w: '베아트리스 로보', we: 'Beatriz Loubo', r: '주모 · 「소금그릇」', re: 'Innkeeper · The Salt Bowl',
        ko: '이자벨라 부인은 이 골목에서 사십 년을 버텼어요. 1571년에 아버지가 거울을 주조하고 돌아가신 뒤로, 공방 문을 닫고 아버지의 주형과 문서를 숨겨 왔지요.',
        en: 'Madame Isabela has held this alley for forty years. After her father cast the mirrors in 1571 and died, she shut the workshop and hid his mould and papers.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '연맹은 그 공방을 알고 있습니까?',
        en: 'Does the League know of that workshop?' },
      { t: 's', w: '베아트리스 로보', we: 'Beatriz Loubo', r: '주모 · 「소금그릇」', re: 'Innkeeper · The Salt Bowl',
        ko: '어제부터 검은 외투들이 골목 어귀에 서 있어요. 오늘 밤이 지나면 그 집 문을 두드릴 거예요. …상회에 가 보세요. 로드리고가 오늘 아침 압류 명령서를 받았어요.',
        en: 'Since yesterday men in black coats stand at the mouth of the alley. If tonight passes, they will knock on her door. …Try the guild. Rodrigo received a seizure order this morning.' },
      { t: 'fx', fx: 'flag:p3_beatriz_told|heg:iberia:grey:+2' }
    ]
  },
  {
    id: 'c8-3', num: '8-3', part: 3, ch: 8, at: 'room:lisbon_guild',
    title: { ko: '압류 명령서', en: 'The Seizure Order' },
    obj: { ko: '낡은 거울 공방으로 가 이자벨라를 만나자', en: 'Go to the old mirror workshop and meet Isabela' },
    steps: [
      { t: 'ti', ko: '8-3 · 압류 명령서', en: '8-3 · The Seizure Order' },
      { t: 'n', ko: '리스본 상회. 상회 서기 로드리고가 서류 더미 사이에서 창백한 얼굴로 한 장을 내민다.',
        en: 'The Lisbon guild. Among stacks of papers, guild clerk Rodrigo hands over a single sheet with a pale face.' },
      { t: 's', w: '상회 서기 로드리고', we: 'Rodrigo the Guild Clerk', r: '상회 서기 · 이베리아', re: 'Guild clerk · Iberia',
        ko: '호크 선장, 이 문서를 보십시오. 「리스본 구역 거울 공방 일체의 재산을 연맹 신용으로 압류한다. 사유: 담보 계약 위반.」 서명은… 수리사 아녜스 뒤부아입니다.',
        en: 'Captain Hawk, look at this. “All property of the mirror workshop in the old quarter is seized to League credit. Grounds: breach of collateral.” Signed… by the actuary Agnès Dubois.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '담보 계약이라니. 거울공은 연맹에 빚을 진 적이 없을 텐데.',
        en: 'Collateral? The mirror-maker owed the League nothing.' },
      { t: 's', w: '상회 서기 로드리고', we: 'Rodrigo the Guild Clerk', r: '상회 서기 · 이베리아', re: 'Guild clerk · Iberia',
        ko: '그렇기 때문에 압류 명령서에 「1571년 증서 제8조」라는 낡은 문구가 붙어 있습니다. 상회 창고에 사본이 남아 있지만… 원본은 그 공방에 있다고 들었습니다. 서둘러 가십시오.',
        en: 'That is why the order carries an old phrase: “deed of 1571, Clause Eight.” We keep a copy in the guild store, but… I hear the original is in that workshop. Go quickly.' },
      { t: 'fx', fx: 'flag:p3_seizure_order|clue:c8_mold' }
    ]
  },
  {
    id: 'c8-4', num: '8-4', part: 3, ch: 8, at: 'city:lisbon',
    title: { ko: '이자벨라 코스타', en: 'Isabela Costa' },
    obj: { ko: '여관 「소금그릇」 뒤방에서 주형을 펼쳐 보자', en: 'Open the mould in the back room of the Salt Bowl' },
    steps: [
      { t: 'ti', ko: '8-4 · 이자벨라 코스타', en: '8-4 · Isabela Costa' },
      { t: 'n', ko: '낡은 거울 공방. 문을 두드리자 안쪽에서 오랜 침묵이 흐른 뒤, 검은 레이스 베일을 쓴 노파가 문틈으로 얼굴을 내민다. 손에는 작은 은 거울 하나가 들려 있다.',
        en: 'The old mirror workshop. At your knock a long silence answers, then an old woman in a black lace veil shows her face at the gap of the door. A small silver hand-mirror rests in her hands.' },
      { t: 's', w: '이자벨라 코스타', we: 'Isabela Costa', r: '거울공의 딸 · 리스본', re: 'Mirror-maker’s daughter · Lisbon',
        ko: '…호크 가문의 아이구나. 그 눈은 아버지를 닮았어. 나는 이자벨라 코스타. 1571년에 저 일곱 거울을 주조한 거울공의 딸이다.',
        en: '…A child of the Hawk line. Those eyes are your father’s. I am Isabela Costa, daughter of the mirror-maker who cast those seven mirrors in 1571.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '아버지의 배가 실은 증서의 원본을 찾고 있습니다. 연맹이 오늘 밤 이 공방을 압류하러 온다고 들었습니다.',
        en: 'I am looking for the original deed my father’s ship carried. I hear the League comes to seize this workshop tonight.' },
      { t: 's', w: '이자벨라 코스타', we: 'Isabela Costa', r: '거울공의 딸 · 리스본', re: 'Mirror-maker’s daughter · Lisbon',
        ko: '나도 그들은 알고 있다. 사십 년을 숨겼으니 이제 눈에 띌 때도 되었지. …여관 「소금그릇」 뒤방으로 가자. 이 골목에는 벌써 눈이 붙어 있다.',
        en: 'I know of them too. Forty years of hiding, and now it is time I was seen. …Let us go to the back room of the Salt Bowl. This alley already has eyes on it.' },
      { t: 'fx', fx: 'flag:p3_isabela_met|heg:iberia:grey:+2' }
    ]
  },
  {
    id: 'c8-5', num: '8-5', part: 3, ch: 8, at: 'room:lisbon_inn',
    title: { ko: '거울 주형', en: 'The Mirror Mould' },
    obj: { ko: '이자벨라의 원본 약관을 끝까지 읽자', en: 'Read Isabela’s original clause to the end' },
    steps: [
      { t: 'ti', ko: '8-5 · 거울 주형', en: '8-5 · The Mirror Mould' },
      { t: 'n', ko: '「소금그릇」 뒤방. 이자벨라가 기름 먹인 보자기를 풀어 무거운 청동 주형 하나를 탁자에 올린다. 일곱 개의 거울은 모두 이 하나의 틀에서 주조되었다.',
        en: 'The back room of the Salt Bowl. Isabela unfolds an oilskin cloth and sets a heavy bronze mould on the table. All seven mirrors were cast from this single frame.' },
      { t: 's', w: '이자벨라 코스타', we: 'Isabela Costa', r: '거울공의 딸 · 리스본', re: 'Mirror-maker’s daughter · Lisbon',
        ko: '아버지는 거울 뒤판에 약관을 새기고, 가문마다 한 조각씩 나눠 주었단다. 조각이 모이면 약관이 완성되고, 원본은 이 주형 속에 숨어 있지.',
        en: 'My father engraved the clause on the backs of the mirrors and gave one piece to each house. Gather the pieces and the clause is whole — and the original hides in this mould.' },
      { t: 'n', ko: '주형 안쪽을 열자 안으로 접힌 양피지가 드러난다. 활자처럼 또렷한 원문 약관 — 다섯째 줄까지는 이미 읽었던 것과 같고, 여섯째 줄과 일곱째 줄이 이제 눈앞에 펼쳐진다.',
        en: 'Opened, the mould reveals a folded parchment inside: the original clause, as crisp as type. Five lines match what you have already read; the sixth and seventh now unfold before your eyes.' },
      { t: 's', w: '이자벨라 코스타', we: 'Isabela Costa', r: '거울공의 딸 · 리스본', re: 'Mirror-maker’s daughter · Lisbon',
        ko: '읽어 보아라. 「제6조 — 겨울에 떠난 배는 여름에 돌아오지 않는다.」 아버지는 이 문장이 저주인 줄 알았단다.',
        en: 'Read it. “Clause Six — a ship that leaves in winter does not come home in summer.” My father thought that sentence a curse.' },
      { t: 'fx', fx: 'clue:c8_mold|clue:c8_clause6|flag:p3_clause6_read|fame:6' }
    ]
  },
  {
    id: 'c8-6', num: '8-6', part: 3, ch: 8, at: 'room:lisbon_inn',
    title: { ko: '일곱 가문의 서명', en: 'The Seven Signatures' },
    obj: { ko: '증인을 지키자 — 공방 골목으로', en: 'Guard the witness — back to the workshop alley' },
    steps: [
      { t: 'ti', ko: '8-6 · 일곱 가문의 서명', en: '8-6 · The Seven Signatures' },
      { t: 's', w: '이자벨라 코스타', we: 'Isabela Costa', r: '거울공의 딸 · 리스본', re: 'Mirror-maker’s daughter · Lisbon',
        ko: '「제7조 — 서명은 피로 하고, 효력은 영원하다.」 그리고 맨 끝의 여덟 번째 줄을 보아라.',
        en: '“Clause Seven — signed in blood, and binding for ever.” And now the eighth line at the very foot.' },
      { t: 'n', ko: '양피지 끝에 일곱 개의 서명이 나란히 놓여 있다. 베네치아 모로시니, 암스테르담 반 데이크, 엘미나 투레, 부산포 강, 보스턴 리드, 아바나 살라자르 — 그리고 호크.',
        en: 'Seven signatures stand side by side at the foot of the parchment. Morosini of Venice, van Dijk of Amsterdam, Touré of Elmina, Kang of Busanpo, Reed of Boston, Salazar of Havana — and Hawk.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '아버지의 서명이… 여덟 번째가 아니라 일곱 번째 줄이었군요. 이 증서는 일곱 가문이 함께 만든 것이었습니다.',
        en: 'My father’s signature… not the eighth, but the seventh. This deed was made by seven houses together.' },
      { t: 's', w: '이자벨라 코스타', we: 'Isabela Costa', r: '거울공의 딸 · 리스본', re: 'Mirror-maker’s daughter · Lisbon',
        ko: '그렇다. 그들은 그 서명을 빌려 바다의 손실을 사고팔았다. 사십 년 만에 이 증언을 꺼내 놓는구나.',
        en: 'It is so. They borrowed those signatures to buy and sell the losses of the sea. After forty years, I bring this testimony out.' },
      { t: 'fx', fx: 'clue:c8_clause7|clue:c8_sig|flag:p3_line8|flag:p3_isabela_testimony|fame:12|heg:iberia:anchor:-3|heg:iberia:grey:+3' }
    ]
  },
  {
    id: 'c8-7', num: '8-7', part: 3, ch: 8, at: 'city:lisbon',
    title: { ko: '증인을 지워라', en: 'Erase the Witness' },
    obj: { ko: '리스본 앞바다로 나가 증인 사냥꾼을 막자', en: 'Put out off Lisbon and stop the witness-hunters' },
    steps: [
      { t: 'ti', ko: '8-7 · 증인을 지워라', en: '8-7 · Erase the Witness' },
      { t: 'n', ko: '낡은 공방 골목. 검은 외투의 사내들이 문을 부수려 하고, 그 앞에 검은 망토를 쓴 여인이 서 있다. 손에는 두꺼운 계산 장부 — 아녜스 뒤부아다.',
        en: 'The old workshop alley. Men in black coats are about to break in the door, and before them stands a woman in a black cloak with a heavy ledger of figures in her arms — Agnès Dubois.' },
      { t: 's', w: '아녜스 뒤부아', we: 'Agnès Dubois', r: '수리사 · 검은 닻 연맹', re: 'Actuary · Black Anchor League',
        ko: '호크 선장. 이 증인을 지우는 데 드는 비용은 이미 계산해 두었소. 당신이 개입하면 그 숫자가 달라지지.',
        en: 'Captain Hawk. I have already reckoned the cost of erasing this witness. If you interfere, the number changes.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '계산에 없는 변수가 하나 있다. 내 배다.',
        en: 'There is one variable your arithmetic lacks. My ship.' },
      { t: 'c', ko: '어떻게 할까?', en: 'What will you do?', o: [
        { ko: '이자벨라를 내 배에 태워 피신시킨다', en: 'Take Isabela aboard and shelter her', fx: 'flag:p3_guard_isabela|flag:p3_guard_ship|fame:5' },
        { ko: '골목 앞을 정면으로 막아선다', en: 'Stand straight across the alley mouth', fx: 'flag:p3_guard_isabela|flag:p3_guard_stand|royal:5' }
      ] },
      { t: 'n', ko: '증인 사냥꾼의 배가 부두에 접근한다. 검은 돛에는 저울 없는 닻 — 이자벨라를 빼앗기려는 연맹의 배다.',
        en: 'The witness-hunters’ ship closes on the quay. On her black canvas a scale-less anchor — a League ship come to take Isabela.' },
      { t: 'fx', fx: 'flag:p3_raider_comes|heg:iberia:anchor:+2' }
    ]
  },
  {
    id: 'c8-8', num: '8-8', part: 3, ch: 8, at: 'sea', cut: 1,
    title: { ko: '연맹 증인 사냥꾼', en: 'The League Witness-Hunter' },
    obj: { ko: '연맹 증인 사냥꾼을 격퇴하자', en: 'Drive off the League witness-hunter' },
    steps: [
      { t: 'ti', ko: '8-8 · 연맹 증인 사냥꾼', en: '8-8 · The League Witness-Hunter' },
      { t: 'n', ko: '리스본 앞바다. 검은 돛을 내린 쾌속선이 증인 사냥꾼들을 태우고 다가온다. 갑판 위에서 아녜스 뒤부아가 손을 들자, 그 배가 포문을 연다.',
        en: 'Off Lisbon. A fast ship with black canvas, witness-hunters aboard, comes on. Raising her hand on the deck, Agnès Dubois gives the order and the ship opens her gunports.' },
      { t: 's', w: '아녜스 뒤부아', we: 'Agnès Dubois', r: '수리사 · 검은 닻 연맹', re: 'Actuary · Black Anchor League',
        ko: '증인 한 사람은 확률 백분의 일이오. 그 백분의 일이 당신 배를 가라앉히는 셈이 될지 — 지금 확인해 보지.',
        en: 'One witness is one chance in a hundred. Whether that hundredth becomes the reckoning that sinks your ship — let us find out now.' },
      { t: 'b', kind: 'league_raider' },
      { t: 'n', ko: '증인 사냥꾼의 배가 연기와 함께 물속으로 기울어 간다. 아녜스 뒤부아는 구명정 위에서 장부를 펼친 채 조용히 숫자를 적고 있다.',
        en: 'The witness-hunter heels over into the water in smoke. From a longboat, Agnès Dubois quietly enters figures in her ledger.' },
      { t: 's', w: '아녜스 뒤부아', we: 'Agnès Dubois', r: '수리사 · 검은 닻 연맹', re: 'Actuary · Black Anchor League',
        ko: '…보아라, 숫자가 바뀌었다. 이제 당신의 손실은 우리 계산에서 뺄 수 없다.',
        en: '…See, the number has changed. Your loss can no longer be subtracted from our reckoning.' },
      { t: 'fx', fx: 'flag:p3_raider_beaten|flag:p3_isabela_safe|heg:iberia:crown:+3|heg:iberia:anchor:-4|fame:10' }
    ]
  },
  {
    id: 'c8-9', num: '8-9', part: 3, ch: 8, at: 'city:lisbon', cg: 'ch8_mirror',
    title: { ko: '이자벨라의 증언', en: 'Isabela’s Testimony' },
    obj: { ko: '청산의 소식이 들려오는 바다로 나가자', en: 'Put to sea — word of the clearing is coming in' },
    steps: [
      { t: 'ti', ko: '8-9 · 이자벨라의 증언', en: '8-9 · Isabela’s Testimony' },
      { t: 'n', ko: '리스본 부두. 이자벨라가 배에서 내려, 배웅하러 나온 시민들 앞에서 원본 약관을 펼쳐 보인다. 낡은 양피지에 일곱 서명과 여덟째 줄이 햇빛 아래 드러난다.',
        en: 'The Lisbon quay. Isabela steps ashore and, before the townsfolk gathered to see her off, opens the original clause. On the worn parchment, seven signatures and an eighth line show in the sun.' },
      { t: 's', w: '이자벨라 코스타', we: 'Isabela Costa', r: '거울공의 딸 · 리스본', re: 'Mirror-maker’s daughter · Lisbon',
        ko: '나는 이자벨라 코스타. 1571년 거울을 주조한 거울공의 딸이다. 이 증서는 일곱 가문이 바다를 나눠 갖는 데 쓴 문서가 아니었다 — 바다의 손실을 사고팔려고 만든 문서였다.',
        en: 'I am Isabela Costa, daughter of the mirror-maker who cast the mirrors of 1571. This deed was never a paper to divide the sea among seven houses — it was made to buy and sell the losses of the sea.' },
      { t: 's', w: '이자벨라 코스타', we: 'Isabela Costa', r: '거울공의 딸 · 리스본', re: 'Mirror-maker’s daughter · Lisbon',
        ko: '이제 이 약관은 바다 모두의 것이다. 일곱 번째 줄을 읽어 줄까 — 아니, 그건 선장이 직접 일곱 사람 앞에서 읽어야 한다.',
        en: 'Now this clause belongs to everyone on the sea. Shall I read the seventh line? — No, the Captain must read it before all seven in person.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '아조레스. 일곱 시점의 증언이 만나는 곳으로 가겠습니다.',
        en: 'The Azores. I will go where the seven testimonies meet.' },
      { t: 'fx', fx: 'flag:p3_isabela_public|flag:p3_sig_public|fame:12|heg:iberia:anchor:-3|heg:iberia:grey:+3' }
    ]
  },
  {
    id: 'c8-10', num: '8-10', part: 3, ch: 8, at: 'sea',
    title: { ko: '청산의 예고', en: 'The Reckoning Foretold' },
    obj: { ko: '베네치아로 항해하자 — 수리사의 탁자', en: 'Sail for Venice — the actuary’s table' },
    steps: [
      { t: 'ti', ko: '8-10 · 청산의 예고', en: '8-10 · The Reckoning Foretold' },
      { t: 'n', ko: '1589년 3월. 리스본을 떠난 「{ship}」의 돛에 다시 봄바람이 불어든다. 그러나 항구마다 같은 전갈이 날아들고 있다 — 3월 15일, 연맹의 신용으로 파산한 항구 열두 곳을 한꺼번에 인수한다는 「청산」.',
        en: 'March 1589. A spring wind fills the {ship}’s canvas as she leaves Lisbon. But the same message flies into every port — on 15 March the League will take twelve bankrupt ports at once in the “Clearing.”' },
      { t: 's', w: '마틴 홀', we: 'Martin Hall', r: '항해사', re: 'Navigator',
        ko: '선장님, 열두 항구 중에 플리머스와 리스본도 있습니다. 우리가 거쳐 온 항구들이 인수 목록에 올라 있어요.',
        en: 'Captain, Plymouth and Lisbon are among the twelve. The ports we passed through stand on the takeover list.' },
      { t: 's', w: '{hero}', we: '{hero}', r: '호크 가문의 선장', re: 'Captain of the Hawk line',
        ko: '인수는 강제로 진행된다. 막을 수 있는 건 항구를 직접 지키는 것뿐이다. 베네치아로 가자.',
        en: 'The takeover goes forward by force. The only way to stop it is to hold the ports ourselves. To Venice.' },
      { t: 'fx', fx: 'flag:p3_ch8_done|flag:p3_clearing_due|heg:iberia:anchor:+2|fame:8' }
    ]
  }
);
