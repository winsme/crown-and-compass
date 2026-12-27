/* =========================================================================
   67 — 2026-12-26 (1.0.7) 항해 일지 탭 · 핵심 인물 관계 1줄 카드 · 단서/거울
   · 항해 일지 상단 [현재 목표 | 핵심 인물 | 단서 · 거울] 탭.
   · 핵심 인물: 지금 챕터에 나오는 3~4명만 초상화 + 상태 배지(내 편/동맹/경계/최종 적) + 1줄 요약.
     (106명을 다 외울 필요 없이 지금 누가 아군이고 누가 적인지만 보여 준다 — 승인 시안 cast_card_mockup.png)
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

(function () {
  if (typeof document === 'undefined' || document.getElementById('m9castcss')) return;
  const st = document.createElement('style');
  st.id = 'm9castcss';
  st.textContent = [
    '.m9jtabs{display:flex;gap:calc(var(--u)*6);margin:calc(var(--u)*2) 0 calc(var(--u)*10)}',
    '.m9jtab{flex:1 1 0;min-width:0;height:calc(var(--u)*52);border-radius:calc(var(--u)*8);border:calc(var(--u)*1.3) solid rgba(201,163,83,.5);',
    '  background:rgba(255,240,200,.05);color:#d8c8a2;font-family:inherit;font-weight:700;font-size:calc(var(--u)*19.5);white-space:nowrap;cursor:pointer}',
    '.m9jtab.on{background:linear-gradient(180deg,#e8c977,#b58c3c);color:#241606;border-color:#f0d79a}',
    '.m9castsum{margin:calc(var(--u)*4) 0 calc(var(--u)*10);padding:calc(var(--u)*11) calc(var(--u)*13);border-radius:calc(var(--u)*8);',
    '  border:calc(var(--u)*1.2) solid rgba(201,163,83,.32);background:rgba(14,20,34,.72);text-align:left}',
    '.m9castsum b{display:block;font-size:calc(var(--u)*22);color:#ffe6ab;font-weight:800;margin-bottom:calc(var(--u)*4);line-height:1.3}',
    '.m9castsum span{display:block;font-size:calc(var(--u)*18);color:#d9cba8;line-height:1.5}',
    '.m9castc{display:flex;gap:calc(var(--u)*11);align-items:center;margin:calc(var(--u)*7) 0;padding:calc(var(--u)*9) calc(var(--u)*11);border-radius:calc(var(--u)*9);',
    '  border:calc(var(--u)*1.2) solid rgba(201,163,83,.28);background:rgba(16,24,40,.66);text-align:left}',
    '.m9castc img{flex:0 0 auto;width:calc(var(--u)*62);height:calc(var(--u)*82);object-fit:cover;border-radius:calc(var(--u)*5);',
    '  border:calc(var(--u)*1.4) solid #c9a353;background:#0b1220;image-rendering:pixelated}',
    '.m9castc .hi{flex:1 1 auto;min-width:0}',
    '.m9castc .hd{display:flex;align-items:baseline;gap:calc(var(--u)*7);flex-wrap:wrap}',
    '.m9castc .nm{font-size:calc(var(--u)*22);color:#ffe6ab;font-weight:800;line-height:1.2}',
    '.m9castc .bd{margin-left:auto;flex:0 0 auto;font-size:calc(var(--u)*14.5);font-weight:800;padding:calc(var(--u)*2) calc(var(--u)*8);border-radius:calc(var(--u)*999);',
    '  border:calc(var(--u)*1.2) solid currentColor;white-space:nowrap}',
    '.m9castc .bd.ally{color:#8ee39a;background:rgba(70,160,96,.16)}',
    '.m9castc .bd.friend{color:#79d8c9;background:rgba(60,144,150,.16)}',
    '.m9castc .bd.warn{color:#ffd27a;background:rgba(170,120,40,.18)}',
    '.m9castc .bd.foe{color:#ff8d7a;background:rgba(180,56,44,.22)}',
    '.m9castc .rl{font-size:calc(var(--u)*16);color:#b9a97f;line-height:1.35;margin-top:calc(var(--u)*1)}',
    '.m9castc .ln{font-size:calc(var(--u)*18);color:#eadfbf;line-height:1.45;margin-top:calc(var(--u)*3);font-family:\'Hahmlet\',serif}',
    '.m9castnote{margin-top:calc(var(--u)*10);padding:calc(var(--u)*9) calc(var(--u)*11);border:calc(var(--u)*1) dashed rgba(201,163,83,.35);border-radius:calc(var(--u)*7);',
    '  font-size:calc(var(--u)*15.5);color:#a99a76;line-height:1.5;text-align:left}',
    '.m9clrow{padding:calc(var(--u)*8) calc(var(--u)*4);border-bottom:calc(var(--u)*1) dashed rgba(201,163,83,.2);text-align:left}',
    '.m9clrow b{display:block;font-size:calc(var(--u)*20);color:#ffe6ab;font-weight:700}',
    '.m9clrow span{display:block;font-size:calc(var(--u)*17);color:#cdbf9e;line-height:1.45}',
    '.m9clrow.off b{color:#7d7156}',
    '.m9clsec{margin:calc(var(--u)*12) 0 calc(var(--u)*4);font-size:calc(var(--u)*21);color:#e9cd93;font-weight:800;text-align:left;border-bottom:calc(var(--u)*1) solid rgba(201,163,83,.4);padding-bottom:calc(var(--u)*3)}'
  ].join('\n');
  document.head.appendChild(st);
})();

/* 상태 배지 — 시안: 초록=내 편 · 동맹, 노랑=경계, 빨강=최종 적 */
const M9_CAST_BADGE = {
  ally: { ko: '내 편', en: 'My side', cls: 'ally' },
  friend: { ko: '동맹', en: 'Ally', cls: 'friend' },
  warn: { ko: '경계', en: 'Wary', cls: 'warn' },
  foe: { ko: '최종 적', en: 'Final foe', cls: 'foe' }
};

/* 현재 챕터 키 — part:ch (예: 'P1:1', 'P2:4', 'P4:11') */
function m9CastKey(sc) {
  try {
    const s = sc || m9Scene(M9.beat);
    if (!s) return 'P1:1';
    return 'P' + (s.part || 1) + ':' + s.ch;
  } catch (e) { return 'P1:1'; }
}

const M9_CAST = {
  'P1:1': {
    head: { ko: '1부 · Ch1 빚의 항구 · 플리머스', en: 'Part One · Ch1 The Port of Debt · Plymouth' },
    sum: { ko: '1588년 봄. 아버지가 남긴 빚 1,800 G와 낡은 캐러벨 한 척으로 첫 항차를 올려야 한다.',
      en: 'Spring, 1588. A debt of 1,800 gold and one weathered caravel — the first voyage must pay for both.' },
    cast: [
      { pt: 'martin_hall', name: { ko: '마틴 홀', en: 'Martin Hall' }, role: { ko: '호크 가문의 항해사', en: 'Navigator of the Hawk line' }, badge: 'ally', tag: { ko: '항해사', en: 'Navigator' },
        line: { ko: '바람과 항로를 읽으며 끝까지 곁을 지킨다.', en: 'Reads wind and course, and stands by you to the end.' } },
      { pt: 'martins', name: { ko: '크레이븐', en: 'Craven' }, role: { ko: '플리머스의 채권자', en: 'Creditor of Plymouth' }, badge: 'warn', tag: { ko: '채권자', en: 'Creditor' },
        line: { ko: '어음을 들고 배와 이름까지 경매에 넘기려 한다.', en: 'Holds the note and means to auction off ship and name alike.' } },
      { pt: 'greta', name: { ko: '그레타', en: 'Greta' }, role: { ko: '여관 「소금과 그물」 주모', en: 'Innkeeper of The Salt & Net' }, badge: 'friend', tag: { ko: '소금과 그물', en: 'The Salt & Net' },
        line: { ko: '소문과 일거리를 호크의 귀에 전해 준다.', en: 'Passes rumour and honest work your way.' } },
      { pt: 'tom_aske', name: { ko: '톰 애스크', en: 'Tom Aske' }, role: { ko: '호크 조선소 조선공', en: 'Shipwright of the Hawk yard' }, badge: 'friend', tag: { ko: '조선소', en: 'Shipyard' },
        line: { ko: '낡은 배를 손봐 주고 첫 출항을 배웅한다.', en: 'Mends the old hull and sees you off on the first tide.' } }
    ]
  },
  'P1:2': {
    head: { ko: '1부 · Ch2 청어와 사슬 · 도버 · 런던', en: 'Part One · Ch2 Herring and Chain · Dover · London' },
    sum: { ko: '청어절임으로 빚을 벌어라. 그러나 세관과 사략의 서류가 바다를 옥죄고, 보험은 인수를 거절한다.',
      en: 'Earn the debt with pickled herring — but customs, privateer papers and refused cover close round the sea.' },
    cast: [
      { pt: 'crawford', name: { ko: '크로퍼드', en: 'Crawford' }, role: { ko: '도버 세관원', en: 'Customs officer of Dover' }, badge: 'warn', tag: { ko: '도버 세관', en: 'Dover customs' },
        line: { ko: '밀수를 권하고, 정직한 신고는 대가를 치르게 한다.', en: 'Offers an easy smuggle — and makes honest papers cost dear.' } },
      { pt: 'oswin', name: { ko: '오스윈', en: 'Oswin' }, role: { ko: '브리스틀 보험 서기', en: 'Insurance clerk of Bristol' }, badge: 'friend', tag: { ko: '보험 서기', en: 'Insurance clerk' },
        line: { ko: '인수 거절서에서 거울 인장을 찾아 보여 준다.', en: 'Finds the mirror seal on the refused policy and shows it to you.' } },
      { pt: 'halloway', name: { ko: '할로웨이', en: 'Colonel Halloway' }, role: { ko: '왕실 사략 심사관', en: 'Royal privateer examiner' }, badge: 'warn', tag: { ko: '사략 심사관', en: 'Privateer examiner' },
        line: { ko: '면장을 대가로 명성과 보증금 500 G를 요구한다.', en: 'Sets fame and a 500-gold bond as the price of a letter of marque.' } },
      { pt: 'molly_fairwyn', name: { ko: '몰리 페어윈', en: 'Molly Fairwyn' }, role: { ko: '주점 「닻과 청어」 주인', en: 'Keeper of The Anchor & Herring' }, badge: 'friend', tag: { ko: '닻과 청어', en: 'Anchor & Herring' },
        line: { ko: '런던 주점에서 한 잔과 다음 항로를 내민다.', en: 'A cup and the next course, from her London tavern.' } }
    ]
  },
  'P1:3': {
    head: { ko: '1부 · Ch3 반쪽 약관 · 플리머스', en: 'Part One · Ch3 The Half Clause · Plymouth' },
    sum: { ko: '30일 만기. 부서진 약관의 반쪽을 쥔 채 빚을 갚고, 아버지가 왜 돌아오지 못했는지 되묻는다.',
      en: 'Thirty days fall due. With half a broken clause in hand, you pay the debt and ask why your father never came home.' },
    cast: [
      { pt: 'martin_hall', name: { ko: '마틴 홀', en: 'Martin Hall' }, role: { ko: '호크 가문의 항해사', en: 'Navigator of the Hawk line' }, badge: 'ally', tag: { ko: '항해사', en: 'Navigator' },
        line: { ko: '아버지의 마지막 항해를 알고 있는 유일한 증인.', en: 'The one witness who knows your father’s last voyage.' } },
      { pt: 'martins', name: { ko: '크레이븐', en: 'Craven' }, role: { ko: '플리머스의 채권자', en: 'Creditor of Plymouth' }, badge: 'warn', tag: { ko: '채권자', en: 'Creditor' },
        line: { ko: '빚을 받는 동시에 약관의 존재를 의심한다.', en: 'Collects the debt — and doubts the clause is worth anything.' } },
      { pt: 'lisbon_courier', name: { ko: '리스본 전령', en: 'Lisbon courier' }, role: { ko: '봉쇄 소식을 나르는 전령', en: 'Courier bearing news of the blockade' }, badge: 'friend', tag: { ko: '리스본', en: 'Lisbon' },
        line: { ko: '리스본이 닫혔다는 소식을 부두에 내려놓는다.', en: 'Leaves word at the quay that Lisbon has been closed.' } },
      { pt: 'molly_fairwyn', name: { ko: '몰리 페어윈', en: 'Molly Fairwyn' }, role: { ko: '주점 「닻과 청어」 주인', en: 'Keeper of The Anchor & Herring' }, badge: 'friend', tag: { ko: '런던', en: 'London' },
        line: { ko: '다음 겨울 리스본의 초대를 귀띔한다.', en: 'Hints at a summons from Lisbon for the coming winter.' } }
    ]
  },
  'P1:4': {
    head: { ko: '1부 · 후일담 뱀의 계단 · 유적', en: 'Part One · Afterword The Serpent’s Stair · The ruin' },
    sum: { ko: '반쪽 약관이 가리키는 유적, 뱀의 계단. 제단의 각인과 청동 열쇠를 챙겨 나온다.',
      en: 'The ruin the half clause points to: the Serpent’s Stair. You carry out the altar’s imprint and a bronze key.' },
    cast: [
      { pt: 'martin_hall', name: { ko: '마틴 홀', en: 'Martin Hall' }, role: { ko: '호크 가문의 항해사', en: 'Navigator of the Hawk line' }, badge: 'ally', tag: { ko: '항해사', en: 'Navigator' },
        line: { ko: '유적의 지도와 등불을 챙겨 함께 내려간다.', en: 'Brings the chart and lantern and goes down with you.' } },
      { pt: 'martins', name: { ko: '크레이븐', en: 'Craven' }, role: { ko: '플리머스의 채권자', en: 'Creditor of Plymouth' }, badge: 'warn', tag: { ko: '채권자', en: 'Creditor' },
        line: { ko: '빚은 받았지만 이 배가 왜 살아남았는지는 모른다.', en: 'Paid in full — and still wondering why this ship survived.' } },
      { pt: 'greta', name: { ko: '그레타', en: 'Greta' }, role: { ko: '여관 「소금과 그물」 주모', en: 'Innkeeper of The Salt & Net' }, badge: 'friend', tag: { ko: '플리머스', en: 'Plymouth' },
        line: { ko: '유적으로 떠나는 배에 보급을 싸 준다.', en: 'Packs the stores for the run to the ruin.' } },
      { pt: 'lisbon_courier', name: { ko: '리스본 전령', en: 'Lisbon courier' }, role: { ko: '봉쇄 소식을 나르는 전령', en: 'Courier bearing news of the blockade' }, badge: 'friend', tag: { ko: '리스본', en: 'Lisbon' },
        line: { ko: '2부의 바다는 이미 검은 돛으로 덮여 있다.', en: 'By Part Two the sea is already covered in black sails.' } }
    ]
  },
  'P2:4': {
    head: { ko: '2부 · Ch4 봉쇄 · 리스본 앞바다', en: 'Part Two · Ch4 The Blockade · off Lisbon' },
    sum: { ko: '1588년 5월, 리스본 앞바다가 검은 돛으로 닫혔다. 봉쇄선과 곡물선 사이에서 첫 증언을 캔다.',
      en: 'May, 1588. Black sails close the approaches to Lisbon. The first testimony is dug out between blockade and grain ship.' },
    cast: [
      { pt: 'lucas_brandt', name: { ko: '루카스 브란트', en: 'Lucas Brandt' }, role: { ko: '연맹 봉쇄선 사령', en: 'Commander of the League blockade' }, badge: 'warn', tag: { ko: '봉쇄선', en: 'Blockade' },
        line: { ko: '봉쇄선을 지휘하며 지나가는 배마다 명세를 요구한다.', en: 'Commands the blockade line and demands a manifest from every hull.' } },
      { pt: 'beatriz_loubo', name: { ko: '베아트리스 로부', en: 'Beatriz Lobo' }, role: { ko: '주모 · 리스본 「소금그릇」', en: 'Keeper of the Salt Bowl, Lisbon' }, badge: 'friend', tag: { ko: '소금그릇', en: 'Salt Bowl' },
        line: { ko: '봉쇄의 틈과 숨은 뱃길을 안다.', en: 'Knows the gaps in the blockade and the hidden lanes.' } },
      { pt: 'lorenzo_morosini', name: { ko: '로렌초 모로시니', en: 'Lorenzo Morosini' }, role: { ko: '베네치아 책략가', en: 'Venetian schemer' }, badge: 'friend', tag: { ko: '베네치아', en: 'Venice' },
        line: { ko: '곡물선을 잃은 만큼 자기 이익으로 먼저 손을 내민다.', en: 'Having lost his grain ship, he reaches out first — for his own interest.' } },
      { pt: 'maarten_vandijck', name: { ko: '마르턴 호프만', en: 'Maarten Hofman' }, role: { ko: '검은 닻 연맹 집행이사', en: 'Director of the Black Anchor League' }, badge: 'foe', tag: { ko: '집행이사', en: 'Director' },
        line: { ko: '청산의 칼을 쥔 남자. 모든 항구를 장부로 묶는다.', en: 'Holds the blade of the clearing; every port is to be bound in a ledger.' } }
    ]
  },
  'P2:5': {
    head: { ko: '2부 · Ch5 유실 · 희망봉 · 인도양', en: 'Part Two · Ch5 Lost at the Cape · Cape of Good Hope · Indian Ocean' },
    sum: { ko: '희망봉을 돌며 폭풍과 인양선을 지난다. 바다가 삼킨 장부의 사본이 조금씩 드러난다.',
      en: 'Round the Cape through storm and salvagers. Bit by bit the copy of the drowned ledger comes to light.' },
    cast: [
      { pt: 'marta', name: { ko: '마르타', en: 'Marta' }, role: { ko: '케이프타운 「폭풍의 정박」 주인', en: 'Keeper of the Storm’s Anchorage, Cape Town' }, badge: 'friend', tag: { ko: '케이프타운', en: 'Cape Town' },
        line: { ko: '폭풍을 피하는 정박법을 일러 준다.', en: 'Teaches you where to anchor when the storm rises.' } },
      { pt: 'mbare', name: { ko: '음바레', en: 'Mbare' }, role: { ko: '몸바사 항해사', en: 'Navigator of Mombasa' }, badge: 'friend', tag: { ko: '몸바사', en: 'Mombasa' },
        line: { ko: '인도양의 몬순과 섬길을 꿰고 있다.', en: 'Knows the monsoon and the island lanes of the Indian Ocean.' } },
      { pt: 'salvage_captain', name: { ko: '인양선 선장', en: 'Salvage captain' }, role: { ko: '연맹 인양선의 선장', en: 'Master of a League salvage ship' }, badge: 'warn', tag: { ko: '인양선', en: 'Salvage' },
        line: { ko: '바다에 가라앉은 장부를 건져 올리는 연맹의 손.', en: 'The League’s hand, hauling drowned ledgers back up.' } },
      { pt: 'agnes_dubois', name: { ko: '아녜스 뒤부아', en: 'Agnès Dubois' }, role: { ko: '연맹 수리사', en: 'Actuary of the League' }, badge: 'foe', tag: { ko: '수리사', en: 'Actuary' },
        line: { ko: '모든 계산을 장부로 만들고 사람을 숫자로 본다.', en: 'Turns every reckoning into a ledger and sees people as figures.' } }
    ]
  },
  'P2:6': {
    head: { ko: '2부 · Ch6 닻의 이름 · 흑해 카파', en: 'Part Two · Ch6 The Anchor’s Name · Kaffa, Black Sea' },
    sum: { ko: '흑해의 성벽 항구 카파. 검은 닻의 초대장을 받고 밀수 부두에서 연맹의 실체와 마주한다.',
      en: 'Kaffa, a walled port on the Black Sea. An invitation under the Black Anchor leads to a meeting on the smuggling quay.' },
    cast: [
      { pt: 'agnes_dubois', name: { ko: '아녜스 뒤부아', en: 'Agnès Dubois' }, role: { ko: '연맹 수리사', en: 'Actuary of the League' }, badge: 'foe', tag: { ko: '수리사', en: 'Actuary' },
        line: { ko: '초대장을 보내고 당신의 값을 직접 매긴다.', en: 'Sends the invitation — and puts a price on you herself.' } },
      { pt: 'maarten_vandijck', name: { ko: '마르턴 호프만', en: 'Maarten Hofman' }, role: { ko: '검은 닻 연맹 집행이사', en: 'Director of the Black Anchor League' }, badge: 'foe', tag: { ko: '집행이사', en: 'Director' },
        line: { ko: '부두에 내려와 함께 하자며 손을 내민다.', en: 'Comes down to the quay and offers his hand — join us.' } },
      { pt: 'yusuf_kaffa', name: { ko: '케말', en: 'Kemal' }, role: { ko: '성벽 주막 주인', en: 'Keeper of the gate tavern' }, badge: 'friend', tag: { ko: '카파', en: 'Kaffa' },
        line: { ko: '초대장이 오는 밤과 밀수 부두의 사정을 안다.', en: 'Knows the night the letter came and how the quay really works.' } },
      { pt: 'martin_hall', name: { ko: '마틴 홀', en: 'Martin Hall' }, role: { ko: '호크 가문의 항해사', en: 'Navigator of the Hawk line' }, badge: 'ally', tag: { ko: '항해사', en: 'Navigator' },
        line: { ko: '연맹의 제안을 의심하며 끝까지 곁을 지킨다.', en: 'Distrusts the League’s offer, and stays at your side.' } }
    ]
  },
  'P2:7': {
    head: { ko: '2부 · 후일담 같은 바다 · 동방으로', en: 'Part Two · Afterword The Same Sea · Eastward' },
    sum: { ko: '닻의 이름을 부른 뒤, 밀수선단이 검은 돛을 이끌고 은과 화약의 뱃길로 향한다.',
      en: 'Once the Anchor’s name is called, the smugglers lead black sails to the road of silver and powder.' },
    cast: [
      { pt: 'agnes_dubois', name: { ko: '아녜스 뒤부아', en: 'Agnès Dubois' }, role: { ko: '연맹 수리사', en: 'Actuary of the League' }, badge: 'foe', tag: { ko: '수리사', en: 'Actuary' },
        line: { ko: '동방의 장부를 먼저 챙기기 위해 돛을 올린다.', en: 'Sets sail to seize the eastern ledger first.' } },
      { pt: 'duarte_melo', name: { ko: '두아르테 멜루', en: 'Duarte Melo' }, role: { ko: '밀수선단 선장', en: 'Master of the smuggler fleet' }, badge: 'warn', tag: { ko: '밀수선단', en: 'Smuggler fleet' },
        line: { ko: '은의 돛을 달고 마카오로 향한다.', en: 'Bears the Silver Sail for Macao.' } },
      { pt: 'martin_hall', name: { ko: '마틴 홀', en: 'Martin Hall' }, role: { ko: '호크 가문의 항해사', en: 'Navigator of the Hawk line' }, badge: 'ally', tag: { ko: '항해사', en: 'Navigator' },
        line: { ko: '동방 항로의 첫 돛을 올린다.', en: 'Sets the first sail on the eastern road.' } },
      { pt: 'yusuf_kaffa', name: { ko: '케말', en: 'Kemal' }, role: { ko: '성벽 주막 주인', en: 'Keeper of the gate tavern' }, badge: 'friend', tag: { ko: '카파', en: 'Kaffa' },
        line: { ko: '카파에서 동방의 소문을 전해 준다.', en: 'Passes on the rumours of the East from Kaffa.' } }
    ]
  },
  'P3:7': {
    head: { ko: '3부 · Ch7 밀수선 · 마카오', en: 'Part Three · Ch7 The Smuggler · Macao' },
    sum: { ko: '마카오 홍등 거리. 밀수선의 흑등 장부를 건져 은과 화약의 뱃길을 턴다.',
      en: 'The lantern streets of Macao. Haul up the smugglers’ black-lantern ledger and turn the road of silver and powder.' },
    cast: [
      { pt: 'duarte_melo', name: { ko: '두아르테 멜루', en: 'Duarte Melo' }, role: { ko: '밀수선단 선장 「은의 돛」', en: 'Master of the smuggler fleet, the Silver Sail' }, badge: 'warn', tag: { ko: '밀수선단', en: 'Smuggler fleet' },
        line: { ko: '연맹의 은과 화약을 나르며 장부를 지킨다.', en: 'Carries the League’s silver and powder, and guards its ledger.' } },
      { pt: 'lin_wei', name: { ko: '린웨이', en: 'Lin Wei' }, role: { ko: '마카오 교역상', en: 'Factor of Macao' }, badge: 'friend', tag: { ko: '마카오', en: 'Macao' },
        line: { ko: '은과 도자기의 값을 아는 중개인.', en: 'The broker who knows the price of silver and porcelain.' } },
      { pt: 'agnes_dubois', name: { ko: '아녜스 뒤부아', en: 'Agnès Dubois' }, role: { ko: '연맹 수리사', en: 'Actuary of the League' }, badge: 'foe', tag: { ko: '수리사', en: 'Actuary' },
        line: { ko: '동방 거래의 모든 숫자를 장부에 적어 둔다.', en: 'Writes every figure of the eastern trade into her ledger.' } },
      { pt: 'martin_hall', name: { ko: '마틴 홀', en: 'Martin Hall' }, role: { ko: '호크 가문의 항해사', en: 'Navigator of the Hawk line' }, badge: 'ally', tag: { ko: '항해사', en: 'Navigator' },
        line: { ko: '낯선 동방 바다에서도 항로를 잡아 준다.', en: 'Finds the course even in these unfamiliar eastern seas.' } }
    ]
  },
  'P3:8': {
    head: { ko: '3부 · Ch8 거울의 방 · 리스본', en: 'Part Three · Ch8 The Mirror Room · Lisbon' },
    sum: { ko: '리스본의 낡은 공방에서 거울공의 딸 이자벨라를 찾는다. 일곱 가문의 서명이 드러난다.',
      en: 'In an old Lisbon workshop you find Isabela, the mirror-maker’s daughter. The signatures of seven houses come to light.' },
    cast: [
      { pt: 'isabela_costa', name: { ko: '이자벨라 코스타', en: 'Isabela Costa' }, role: { ko: '거울공의 딸 · 리스본', en: 'Daughter of the mirror-maker, Lisbon' }, badge: 'friend', tag: { ko: '거울공의 딸', en: 'Mirror-maker’s daughter' },
        line: { ko: '1571년 거울 주형을 지켜 온 증인. 약관의 원문을 알고 있다.', en: 'Kept the 1571 mirror mould safe; she knows the clause in the original.' } },
      { pt: 'eleonora_vdbergh', name: { ko: '엘레오노라 베르흐', en: 'Eleonora Bergh' }, role: { ko: '연맹 창립자 · 수장', en: 'Founder · Grand Master' }, badge: 'foe', tag: { ko: '수장', en: 'Grand Master' },
        line: { ko: '증인을 지우려 명령서를 내린다.', en: 'Issues the seizure order to erase the witness.' } },
      { pt: 'agnes_dubois', name: { ko: '아녜스 뒤부아', en: 'Agnès Dubois' }, role: { ko: '연맹 수리사', en: 'Actuary of the League' }, badge: 'foe', tag: { ko: '수리사', en: 'Actuary' },
        line: { ko: '증인 사냥꾼을 풀어 공방을 노린다.', en: 'Looses witness-hunters on the workshop.' } },
      { pt: 'martin_hall', name: { ko: '마틴 홀', en: 'Martin Hall' }, role: { ko: '호크 가문의 항해사', en: 'Navigator of the Hawk line' }, badge: 'ally', tag: { ko: '항해사', en: 'Navigator' },
        line: { ko: '공방의 문을 걸어 잠그고 이자벨라를 지킨다.', en: 'Bars the workshop door and stands guard over Isabela.' } }
    ]
  },
  'P3:9': {
    head: { ko: '3부 · Ch9 청산 · 베네치아 · 부산포', en: 'Part Three · Ch9 The Clearing · Venice · Busanpo' },
    sum: { ko: '1589년 3월. 열두 항구가 연맹의 장부에 넘어간다. 베네치아에서 맞서고 부산포에서 포문을 연다.',
      en: 'March, 1589. Twelve ports pass into the League’s ledger. You make a stand at Venice, and open the guns of Busanpo.' },
    cast: [
      { pt: 'lorenzo_morosini', name: { ko: '로렌초 모로시니', en: 'Lorenzo Morosini' }, role: { ko: '베네치아 책략가', en: 'Venetian schemer' }, badge: 'friend', tag: { ko: '베네치아', en: 'Venice' },
        line: { ko: '가문의 도시를 지키려 상단 연합을 이끈다.', en: 'Leads the merchants’ league to save his family’s city.' } },
      { pt: 'park_dohyeon', name: { ko: '박도현', en: 'Park Dohyeon' }, role: { ko: '부산포 수군 포술장', en: 'Gunnery officer of Busanpo' }, badge: 'friend', tag: { ko: '부산포', en: 'Busanpo' },
        line: { ko: '조선의 포문을 열어 연맹 청산 집행선을 맞선다.', en: 'Opens Joseon’s guns against the League’s clearing enforcer.' } },
      { pt: 'agnes_dubois', name: { ko: '아녜스 뒤부아', en: 'Agnès Dubois' }, role: { ko: '연맹 수리사', en: 'Actuary of the League' }, badge: 'foe', tag: { ko: '수리사', en: 'Actuary' },
        line: { ko: '베네치아의 탁자에서 청산을 직접 진행한다.', en: 'Runs the clearing herself from a table in Venice.' } },
      { pt: 'martin_hall', name: { ko: '마틴 홀', en: 'Martin Hall' }, role: { ko: '호크 가문의 항해사', en: 'Navigator of the Hawk line' }, badge: 'ally', tag: { ko: '항해사', en: 'Navigator' },
        line: { ko: '청산 전령과 집행선 사이에서 항로를 지킨다.', en: 'Keeps the course between couriers and enforcers.' } }
    ]
  },
  'P3:10': {
    head: { ko: '3부 · Ch10 일곱 번째 증언 · 아조레스', en: 'Part Three · Ch10 The Seventh Testimony · The Azores' },
    sum: { ko: '아조레스의 등불 아래 일곱 증언을 맞춘다. 원본 약관의 마지막 조항이 밝혀진다.',
      en: 'Under the lanterns of the Azores the seven testimonies are set side by side. The last clause of the original is read.' },
    cast: [
      { pt: 'eleonora_vdbergh', name: { ko: '엘레오노라 베르흐', en: 'Eleonora Bergh' }, role: { ko: '연맹 창립자 · 수장', en: 'Founder · Grand Master' }, badge: 'foe', tag: { ko: '수장', en: 'Grand Master' },
        line: { ko: '청산 함대를 보내 원본 약관을 거둬 가려 한다.', en: 'Sends the clearing fleet to take the original clause away.' } },
      { pt: 'isabela_costa', name: { ko: '이자벨라 코스타', en: 'Isabela Costa' }, role: { ko: '거울공의 딸 · 리스본', en: 'Daughter of the mirror-maker, Lisbon' }, badge: 'friend', tag: { ko: '증인', en: 'Witness' },
        line: { ko: '약관의 원문을 읽어 일곱 번째 증언을 완성한다.', en: 'Reads the original aloud and completes the seventh testimony.' } },
      { pt: 'lin_wei', name: { ko: '린웨이', en: 'Lin Wei' }, role: { ko: '마카오 교역상', en: 'Factor of Macao' }, badge: 'friend', tag: { ko: '마카오', en: 'Macao' },
        line: { ko: '동방 거래의 증언을 아조레스 탁자에 올린다.', en: 'Lays the eastern trade’s testimony on the Azores table.' } },
      { pt: 'martin_hall', name: { ko: '마틴 홀', en: 'Martin Hall' }, role: { ko: '호크 가문의 항해사', en: 'Navigator of the Hawk line' }, badge: 'ally', tag: { ko: '항해사', en: 'Navigator' },
        line: { ko: '다음 겨울 리스본으로 향하는 돛을 올린다.', en: 'Sets sail for Lisbon before the next winter.' } }
    ]
  },
  'P3:11': {
    head: { ko: '3부 · 후일담 일곱 번째 증언', en: 'Part Three · Afterword The Seventh Testimony' },
    sum: { ko: '일곱 증언이 맞춰졌다. 남은 것은 겨울의 리스본, 청산소의 마지막 계산이다.',
      en: 'The seven testimonies agree. What remains is Lisbon in winter — the last reckoning at the clearing house.' },
    cast: [
      { pt: 'eleonora_vdbergh', name: { ko: '엘레오노라 베르흐', en: 'Eleonora Bergh' }, role: { ko: '연맹 창립자 · 수장', en: 'Founder · Grand Master' }, badge: 'foe', tag: { ko: '수장', en: 'Grand Master' },
        line: { ko: '리스본 청산소에서 직접 회의를 소집한다.', en: 'Calls the council in person at the Lisbon clearing house.' } },
      { pt: 'isabela_costa', name: { ko: '이자벨라 코스타', en: 'Isabela Costa' }, role: { ko: '거울공의 딸', en: 'Daughter of the mirror-maker' }, badge: 'friend', tag: { ko: '증인', en: 'Witness' },
        line: { ko: '증언을 안고 겨울 리스본으로 간다.', en: 'Travels to winter Lisbon with her testimony.' } },
      { pt: 'martin_hall', name: { ko: '마틴 홀', en: 'Martin Hall' }, role: { ko: '호크 가문의 항해사', en: 'Navigator of the Hawk line' }, badge: 'ally', tag: { ko: '항해사', en: 'Navigator' },
        line: { ko: '겨울 바다의 항로를 미리 살핀다.', en: 'Sounds out the winter course ahead of time.' } },
      { pt: 'agnes_dubois', name: { ko: '아녜스 뒤부아', en: 'Agnès Dubois' }, role: { ko: '연맹 수리사', en: 'Actuary of the League' }, badge: 'foe', tag: { ko: '수리사', en: 'Actuary' },
        line: { ko: '마지막 계산을 위해 청산소로 먼저 간다.', en: 'Goes on ahead to the clearing house for the final reckoning.' } }
    ]
  },
  'P4:11': {
    head: { ko: '4부 · Ch11 닻의 계절 · 리스본 청산소', en: 'Part Four · Ch11 The Season of the Anchor · Lisbon clearing house' },
    sum: { ko: '1589년 겨울, 리스본 청산소. 연맹이 열두 항구를 삼키려는 날, 수장의 최후안을 듣고 네 갈래 길을 고른다.',
      en: 'Winter, 1589, at the Lisbon clearing house. On the day the League would swallow twelve ports, you hear the Grand Master’s last offer and choose among four roads.' },
    cast: [
      { pt: 'martin_hall', name: { ko: '마틴 홀', en: 'Martin Hall' }, role: { ko: '호크 가문의 항해사', en: 'Navigator of the Hawk line' }, badge: 'ally', tag: { ko: '항해사', en: 'Navigator' },
        line: { ko: '단서와 항로를 챙기며 끝까지 곁을 지킨다.', en: 'Keeps the clues and the course — and stays by you to the end.' } },
      { pt: 'eleonora_vdbergh', name: { ko: '엘레오노라 베르흐', en: 'Eleonora Bergh' }, role: { ko: '연맹 창립자 · 수장', en: 'Founder · Grand Master' }, badge: 'foe', tag: { ko: '수장', en: 'Grand Master' },
        line: { ko: '배신당한 바다를 돈과 약관으로 통제하려는 여인.', en: 'Would rule a betrayed sea by coin and clause.' } },
      { pt: 'cornelis_dewitt', name: { ko: '코르넬리스 비트', en: 'Cornelis Witt' }, role: { ko: '청산소 집행관', en: 'Enforcer of the clearing house' }, badge: 'warn', tag: { ko: '집행관', en: 'Enforcer' },
        line: { ko: '수장의 계산을 현장에서 집행한다.', en: 'Carries out the Grand Master’s reckoning on the spot.' } },
      { pt: 'agnes_dubois', name: { ko: '아녜스 뒤부아', en: 'Agnès Dubois' }, role: { ko: '연맹 수리사', en: 'Actuary of the League' }, badge: 'foe', tag: { ko: '수리사', en: 'Actuary' },
        line: { ko: '마지막 장부의 숫자를 맞춘다.', en: 'Balances the figures in the final ledger.' } }
    ]
  },
  'P4:12': {
    head: { ko: '4부 · Ch12 크라운 & 컴퍼스 · 마지막 계산', en: 'Part Four · Ch12 Crown & Compass · The last reckoning' },
    sum: { ko: '일곱 가문의 발언이 끝나면 바다가 누구의 것인지 정해진다. 네 갈래 결말 중 하나를 고른다.',
      en: 'When the seven houses have spoken, the sea will belong to someone. One of four endings is yours to choose.' },
    cast: [
      { pt: 'eleonora_vdbergh', name: { ko: '엘레오노라 베르흐', en: 'Eleonora Bergh' }, role: { ko: '연맹 창립자 · 수장', en: 'Founder · Grand Master' }, badge: 'foe', tag: { ko: '수장', en: 'Grand Master' },
        line: { ko: '마지막 계산에서 바다의 주인을 정하려 한다.', en: 'Means to settle who owns the sea at the last reckoning.' } },
      { pt: 'martin_hall', name: { ko: '마틴 홀', en: 'Martin Hall' }, role: { ko: '호크 가문의 항해사', en: 'Navigator of the Hawk line' }, badge: 'ally', tag: { ko: '항해사', en: 'Navigator' },
        line: { ko: '당신의 선택이 어떤 결말이든 함께 배를 띄운다.', en: 'Whatever you choose, he sails out beside you.' } },
      { pt: 'isabela_costa', name: { ko: '이자벨라 코스타', en: 'Isabela Costa' }, role: { ko: '거울공의 딸', en: 'Daughter of the mirror-maker' }, badge: 'friend', tag: { ko: '증인', en: 'Witness' },
        line: { ko: '일곱 번째 증언으로 마지막 계산을 뒤집는다.', en: 'Turns the last reckoning with the seventh testimony.' } },
      { pt: 'agnes_dubois', name: { ko: '아녜스 뒤부아', en: 'Agnès Dubois' }, role: { ko: '연맹 수리사', en: 'Actuary of the League' }, badge: 'foe', tag: { ko: '수리사', en: 'Actuary' },
        line: { ko: '계산이 틀리자 처음으로 당황한다.', en: 'For the first time her arithmetic fails her.' } }
    ]
  },
  'P4:13': {
    head: { ko: '4부 · 후일담 모두의 바다', en: 'Part Four · Afterword The Common Sea' },
    sum: { ko: '남은 배들이 각자의 항구로 돌아간다. 다음 회차의 바다가 열린다.',
      en: 'The remaining ships return to their own harbours. The next voyage opens.' },
    cast: [
      { pt: 'martin_hall', name: { ko: '마틴 홀', en: 'Martin Hall' }, role: { ko: '호크 가문의 항해사', en: 'Navigator of the Hawk line' }, badge: 'ally', tag: { ko: '항해사', en: 'Navigator' },
        line: { ko: '다음 회차에도 같은 자리에서 돛을 올린다.', en: 'In the next voyage he still sets the sail at your side.' } },
      { pt: 'isabela_costa', name: { ko: '이자벨라 코스타', en: 'Isabela Costa' }, role: { ko: '거울공의 딸', en: 'Daughter of the mirror-maker' }, badge: 'friend', tag: { ko: '증인', en: 'Witness' },
        line: { ko: '거울을 바다에 돌려주고 공방을 지킨다.', en: 'Returns the mirror to the sea and keeps her workshop.' } },
      { pt: 'ezra_winthrop', name: { ko: '에즈라 윈스럽', en: 'Ezra Winthrop' }, role: { ko: '보스턴 개척 항해사', en: 'Pioneer navigator of Boston' }, badge: 'friend', tag: { ko: '보스턴', en: 'Boston' },
        line: { ko: '신대륙의 새 항로를 알려 준다.', en: 'Points out the new lanes of the Americas.' } },
      { pt: 'rafael_montoya', name: { ko: '라파엘 몬토야', en: 'Rafael Montoya' }, role: { ko: '아바나 길드 접현장', en: 'Guild agent of Havana' }, badge: 'friend', tag: { ko: '아바나', en: 'Havana' },
        line: { ko: '자유항 아바나의 이름을 바다에 올린다.', en: 'Writes the free port of Havana onto the sea.' } }
    ]
  }
};

function m9JournalTabsHTML(tab) {
  const t = (tab === 'cast' || tab === 'clue') ? tab : 'goal';
  const mk = (k, ko, en) => '<button class="m9jtab' + (t === k ? ' on' : '') + '" data-m9jtab="' + k + '">' + T(ko, en) + '</button>';
  return '<div class="m9jtabs">' + mk('goal', '현재 목표', 'Current goal') + mk('cast', '핵심 인물', 'Key figures') + mk('clue', '단서 · 거울', 'Clues & mirror') + '</div>';
}

function m9JournalCastHTML() {
  const sc = (typeof m9Scene === 'function') ? m9Scene(M9.beat) : null;
  const key = m9CastKey(sc);
  const D = M9_CAST[key] || M9_CAST['P1:1'];
  let h = '<div class="m9castsum"><b>' + T(D.head.ko, D.head.en) + '</b><span>' + T(D.sum.ko, D.sum.en) + '</span></div>';
  for (const c of D.cast) {
    /* 1.1.19 — Ch1 에서 마틴 홀은 1-8 에서 처음 만난다. 합류 전에는 '핵심 인물' 탭에 내보내지 않는다 */
    if (key === 'P1:1' && c.pt === 'martin_hall' && !(typeof m9MartinAboard === 'function' && m9MartinAboard())) continue;
    const B = M9_CAST_BADGE[c.badge] || M9_CAST_BADGE.friend;
    let url = '';
    try { if (typeof ptUrl === 'function') url = ptUrl(c.pt); } catch (e) { }
    h += '<div class="m9castc">' + (url ? '<img src="' + url + '" alt="" draggable="false">' : '') +
      '<div class="hi"><div class="hd"><span class="nm">' + T(c.name.ko, c.name.en) + '</span>' +
      '<span class="bd ' + B.cls + '">' + T(B.ko + ' · ' + c.tag.ko, B.en + ' · ' + c.tag.en) + '</span></div>' +
      '<div class="rl">' + T(c.role.ko, c.role.en) + '</div>' +
      '<div class="ln">' + T(c.line.ko, c.line.en) + '</div></div></div>';
  }
  h += '<div class="m9castnote">' + T('118명 다 외울 필요 없이, 지금 챕터에 나오는 3~4명만 표로 정리해 줍니다. 배지 색 — 초록: 내 편·동맹 / 노랑: 경계 / 빨강: 최종 적.',
    'No need to remember 118 names — just the three or four who matter in this chapter. Badge colours — green: my side and allies / amber: wary / red: final foe.') + '</div>';
  return h;
}

function m9JournalClueHTML() {
  let h = '';
  try {
    if (typeof p2Ensure === 'function') p2Ensure();
    const clues = (typeof P2_CLUES !== 'undefined') ? P2_CLUES : [];
    const owned = (typeof P2 !== 'undefined' && P2 && P2.clues) ? P2.clues : {};
    let n = 0;
    h += '<div class="m9clsec">' + T('모은 단서 (' + p2ClueCount() + '/' + clues.length + ')', 'Clues gathered (' + p2ClueCount() + '/' + clues.length + ')') + '</div>';
    for (const c of clues) {
      const on = !!owned[c.id];
      if (on) n++;
      h += '<div class="m9clrow' + (on ? '' : ' off') + '"><b>' + (on ? '🔎 ' + T(c.title.ko, c.title.en) : T('??? — 아직 모은 단서가 아닙니다', '??? — not yet found')) + '</b>' +
        (on ? '<span>' + T(c.text.ko, c.text.en) + '</span>' : '') + '</div>';
    }
    if (!n) h += '<div class="m9castnote">' + T('아직 단서가 없습니다. 항구를 돌고 사람을 만나면 단서가 하나씩 모입니다.', 'No clues yet. As you visit ports and meet people, clues gather one by one.') + '</div>';
    h += '<div class="m9clsec">' + T('거울의 각인 (' + p2ClauseCount() + '/7)', 'Mirror clauses (' + p2ClauseCount() + '/7)') + '</div>';
    const cs = (typeof P2_CLAUSES !== 'undefined') ? P2_CLAUSES : [];
    const cnt = (typeof p2ClauseCount === 'function') ? p2ClauseCount() : 2;
    for (let i = 0; i < cs.length; i++) {
      const on = i < cnt;
      h += '<div class="m9clrow' + (on ? '' : ' off') + '"><b>' + (on ? T(cs[i].ko, cs[i].en) : T('제' + (i + 1) + '조 — ???', 'Clause ' + (i + 1) + ' — ???')) + '</b></div>';
    }
    h += '<div class="m9castnote">' + T('증언 ' + p2TestCount() + ' 확정 · 불완전 ' + p2TestPartCount() + ' / 21. 서로 다른 인물의 증언이 모이면 거울의 각인이 한 줄씩 읽힙니다.',
      'Testimony ' + p2TestCount() + ' firm · ' + p2TestPartCount() + ' partial / 21. As testimonies from different people gather, the mirror’s clauses are read line by line.') + '</div>';
  } catch (e) { }
  return h;
}
