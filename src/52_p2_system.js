/* =========================================================================
   52 — 2부 「같은 바다, 다른 거울」 시스템 (Ch4~Ch6)
   · 증언 수집 장부 (E1·E2·E3 × 7시점 = 21) · 단서·진실 추적 · 거울의 각인 7줄
   · 6권역 × 4세력(왕실·연맹·자유·회색) 패권 영향력과 세계 효과
   · 2부 해전 적선(연맹 봉쇄선·호위 갤리온·마지막 기함 「검은 닻」)
   · 5척 함대 지령 · 2부 저장/복원 · 항해 일지 확장
   53_p2_ch4.js · 54_p2_ch5.js · 55_p2_ch6.js 가 M9_SCENES 뒤에 Ch4~Ch6 30씬을 붙인다.
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* 1부 씬 25개가 끝나는 지점 — 여기부터 2부. (53~55 로딩 전에 확정) */
window.P2_START = (window.M9_SCENES || []).length;   /* 25 */
window.P2_SCENES_READY = window.P2_SCENES_READY || false;

/* ---------------- 2부 상태 ---------------- */
const P2 = {
  started: false,
  t: {},          /* testimony id → 1(확정) | 2(불완전) */
  clues: {},      /* clue id → 1 */
  pub: {},        /* 공표한 증언 id */
  heg: {},        /* region → { crown, anchor, free, grey } */
  news: [],       /* { ko, en } 최근 소식 */
  newsFlags: {},
  flags: {}
};

const P2_FKEYS = ['crown', 'anchor', 'free', 'grey'];
const P2_FACTION = {
  crown: { ko: '왕실', en: 'Crown', col: '#e8c878' },
  anchor: { ko: '연맹', en: 'Anchor', col: '#c98cff' },
  free: { ko: '자유', en: 'Free', col: '#8ee39a' },
  grey: { ko: '회색', en: 'Grey', col: '#9db8c9' }
};
const P2_REGIONS = {
  west_eu: { ko: '영국·서유럽', en: 'Britain & West Europe', orig: { crown: 46, anchor: 24, free: 14, grey: 16 } },
  iberia: { ko: '이베리아', en: 'Iberia', orig: { crown: 38, anchor: 34, free: 12, grey: 16 } },
  auth: { ko: '', en: '' },
  north_eu: { ko: '북유럽', en: 'North Europe', orig: { crown: 26, anchor: 36, free: 22, grey: 16 } },
  med: { ko: '지중해·흑해', en: 'Mediterranean & Black Sea', orig: { crown: 30, anchor: 30, free: 16, grey: 24 } },
  africa: { ko: '아프리카', en: 'Africa', orig: { crown: 14, anchor: 26, free: 18, grey: 42 } },
  atlantic: { ko: '남대서양', en: 'South Atlantic', orig: { crown: 22, anchor: 26, free: 28, grey: 24 } }
};
delete P2_REGIONS.auth;
const P2_REGION_KEYS = ['west_eu', 'iberia', 'north_eu', 'med', 'africa', 'atlantic'];

/* 항구 → 권역 (항로표 기준) */
function p2RegionOfPort(pid) {
  try {
    const V = (typeof PORTSV3 !== 'undefined' && PORTSV3.ports) ? PORTSV3.ports : [];
    const p = V.find(x => x.id === pid);
    if (p && p.region) {
      if (p.region === 'atlantic') return 'atlantic';
      if (P2_REGIONS[p.region]) return p.region;
      if (p.region === 'northsea' || p.region === 'nordic') return 'north_eu';
      if (p.region === 'ottoman') return 'med';
    }
  } catch (e) { }
  if (pid === 'lisbon' || pid === 'seville') return 'iberia';
  if (pid === 'elmina' || pid === 'capetown' || pid === 'sofala' || pid === 'mombasa' || pid === 'zanzibar' || pid === 'kaffa') return 'africa';
  if (pid === 'st_helena' || pid === 'noronha' || pid === 'cape_anchorage' || pid === 'cape_verde' || pid === 'madeira' || pid === 'canaries' || pid === 'azores') return 'atlantic';
  return 'west_eu';
}

/* ---------------- 증언 21 (3대 사건 × 7인의 시점) ---------------- */
const P2_EVENTS = {
  1: { ko: 'E1 · 리스본 봉쇄', en: 'E1 · The Lisbon Blockade', date: { ko: '1588년 5월', en: 'May 1588' },
       sub: { ko: '곡물 선단을 묶어 물가를 만들었다 — 봉쇄선에 실린 것은 무엇이었나', en: 'Grain convoys tied up to set the price — what did the blockade ships really carry?' } },
  2: { ko: 'E2 · 희망봉 유실', en: 'E2 · Lost at the Cape', date: { ko: '1588년 8월', en: 'August 1588' },
       sub: { ko: '보험 걸린 선단 네 척이 사라졌다 — 폭풍인가, 계산인가', en: 'Four insured ships vanished — storm, or arithmetic?' } },
  3: { ko: 'E3 · 마카오 밀수선', en: 'E3 · The Macao Smuggler', date: { ko: '1588년 11월', en: 'November 1588' },
       sub: { ko: '동방으로 가는 은과 화약 — 동방 무역 장부가 검은 돛으로 넘어간다', en: 'Silver and powder bound east — the eastern ledger passes to black sails' } }
};
const P2_WHO = {
  hawk: { ko: '호크', en: 'Hawk' }, helena: { ko: '반 데이크', en: 'van Dijk' },
  lorenzo: { ko: '모로시니', en: 'Morosini' }, toure: { ko: '투레', en: 'Touré' },
  doyun: { ko: '강도윤', en: 'Doyun Kang' }, reed: { ko: '리드', en: 'Reed' }, salazar: { ko: '살라자르', en: 'Salazar' }
};
const P2_TESTIMONY = [
  /* ── E1 리스본 봉쇄 ── */
  { id: 'E1-hawk', ev: 1, who: 'hawk', title: { ko: '해적의 기습', en: 'A Pirate Raid' },
    text: { ko: '왕실 사략 면장을 들고 리스본 봉쇄선을 뚫었다. 그때는 부순 배가 곡물만 실은 게 아니라는 걸 몰랐다.',
      en: 'With a royal letter of marque I broke the Lisbon blockade. I did not know then that the ship I sank carried more than grain.' },
    short: { ko: '왕실 사략 면장으로 리스본 봉쇄선을 뚫었다. — 부순 배는 곡물선이었다.',
      en: 'With a royal letter of marque I broke the Lisbon blockade. — She was a grain ship, I took it.' } },
  { id: 'E1-helena', ev: 1, who: 'helena', title: { ko: '봉쇄는 기회였다', en: 'The Blockade Was an Opportunity' },
    text: { ko: '봉쇄로 묶인 창고의 보험 증권을 헐값에 샀다. 다른 항구가 굶는 동안, 봉쇄는 나에게 기회였다.',
      en: 'I bought the insurance policies of the tied-up warehouses for a song. While other ports starved, the blockade was my opportunity.' },
    short: { ko: '봉쇄로 묶인 창고의 보험 증권을 샀다.',
      en: 'I bought the insurance policies of the blockaded warehouses.' } },
  { id: 'E1-lorenzo', ev: 1, who: 'lorenzo', title: { ko: '중개인의 곡물선', en: 'The Broker’s Grain Ship' },
    text: { ko: '곡물 중계를 살리려 봉쇄선과 협상했다. 그런데 호크가 뚫은 배가 내가 세 놓은 곡물선이었다.',
      en: 'I bargained with the blockade to keep my grain brokerage alive. The ship Hawk broke was the very grain ship I had chartered.' },
    short: { ko: '곡물 중계를 살리려 협상했다. — 호크가 부순 배가 내 곡물선이었다.',
      en: 'I bargained to save the grain brokerage. — The ship Hawk broke was mine.' } },
  { id: 'E1-toure', ev: 1, who: 'toure', title: { ko: '표류한 배', en: 'The Drifting Ship' },
    text: { ko: '봉쇄를 피해 돌아가던 배가 엘미나에 표류했다. 구조한 배의 선창에 실린 것은 곡물이 아니라 사람이었다.',
      en: 'A ship running from the blockade drifted into Elmina. What we lifted from her hold was not grain — it was people.' },
    short: { ko: '봉쇄를 피해 돌아간 배가 엘미나에 표류했다. 구조한 배에는 사람이 실려 있었다.',
      en: 'A ship fleeing the blockade drifted into Elmina. There were people in her hold.' } },
  { id: 'E1-doyun', ev: 1, who: 'doyun', title: { ko: '은값의 파동', en: 'The Shiver in Silver' },
    text: { ko: '봉쇄 소식이 은값을 흔들자 조선의 군비 장부가 흔들렸다. 나는 화약을 실은 밀수선을 쫓았다.',
      en: 'News of the blockade shook the price of silver, and Joseon’s defence ledger with it. I went after a powder smuggler.' },
    short: { ko: '봉쇄 소식이 은값을 흔들어 군비 장부가 흔들렸다. 화약 밀수선을 쫓았다.',
      en: 'The blockade shook silver and our defence ledger. I chased a powder smuggler.' } },
  { id: 'E1-reed', ev: 1, who: 'reed', title: { ko: '대구 한 통의 값', en: 'The Price of a Barrel of Cod' },
    text: { ko: '대구 값이 폭등하자 개척지의 겨울 식량이 모자랐다. 나는 식량을 사려다 밀수선에 손을 댔다.',
      en: 'Cod prices soared and the colony’s winter stores fell short. Reaching for food, I put my hand to a smuggler.' },
    short: { ko: '대구 값 폭등. 개척지 식량을 사려다 밀수선에 손을 댔다.',
      en: 'Cod prices soared. Reaching for food, I touched a smuggler.' } },
  { id: 'E1-salazar', ev: 1, who: 'salazar', title: { ko: '곡물이 아닌 화물', en: 'Cargo That Was Not Grain' },
    text: { ko: '봉쇄선의 하역장에서 본 것은 곡물이 아니었다. 사람들이 사슬에 묶여 배에서 내려지고 있었다.',
      en: 'What I saw at the blockade’s quay was not grain. People were being led down the gangplanks in chains.' },
    short: { ko: '봉쇄선이 실은 것이 곡물이 아니라는 것을 보았다.',
      en: 'I saw that the blockade ships carried something other than grain.' } },
  /* ── E2 희망봉 유실 ── */
  { id: 'E2-hawk', ev: 2, who: 'hawk', title: { ko: '아버지와 같은 수법', en: 'The Same Method' },
    text: { ko: '희망봉의 선단 네 척은 폭풍이 아니라 계획된 유실이었다. 아버지의 배를 삼킨 것과 같은 수법 — 아버지는 화물이 아니라 증서를 실었고, 그들은 증서를 지우려 배를 가라앉혔다.',
      en: 'The four ships off the Cape were no storm’s work — they were lost on purpose, by the very method that sank my father. He carried no cargo but a deed, and they drowned the ship to erase it.' },
    short: { ko: '희망봉 선단 네 척이 사라졌다. 아버지의 배와 같은 수법이었다.',
      en: 'Four ships vanished off the Cape. The same hand that sank my father’s ship.' } },
  { id: 'E2-helena', ev: 2, who: 'helena', title: { ko: '청구서', en: 'An Invoice' },
    text: { ko: '사본 장부를 얻었다. 침몰하기 한 달 전에 그 배들은 이미 손실로 적혀 있었다. 침몰은 손실이 아니라 청구서였다.',
      en: 'I got the copy ledger. A month before they sank, those ships were already written down as losses. The sinking was not a loss — it was an invoice.' },
    short: { ko: '사본 장부를 얻었다. — 침몰은 손실이 아니라 청구서였다.',
      en: 'I got the copy ledger. — The sinking was an invoice, not a loss.' } },
  { id: 'E2-lorenzo', ev: 2, who: 'lorenzo', title: { ko: '살아 있는 서명자', en: 'The Surviving Signatory' },
    text: { ko: '난파선에서 유언장을 손에 넣었다. 서명자는 살아 있었고, 그 이름은 내 가문의 것이었다.',
      en: 'I took a will from the wreck. Its signatory was still alive, and the name was my family’s.' },
    short: { ko: '유언장을 손에 넣었다. 서명자는 살아 있었다.',
      en: 'I took a will from the wreck. Its signatory lived.' } },
  { id: 'E2-toure', ev: 2, who: 'toure', title: { ko: '조류와 별', en: 'Current and Star' },
    text: { ko: '그날 밤 조류는 북쪽으로 흘렀고 남십자성은 제자리에 있었다. 폭풍은 없었다 — 난파는 조작되었다.',
      en: 'That night the current ran north and the Southern Cross held its place. There was no storm — the wreck was staged.' },
    short: { ko: '조류와 별이 맞지 않았다. — 난파는 조작되었다.',
      en: 'Current and stars disagreed. — The wreck was staged.' } },
  { id: 'E2-doyun', ev: 2, who: 'doyun', title: { ko: '사라진 화약', en: 'The Missing Powder' },
    text: { ko: '조선으로 갈 화약을 실은 배가 침몰했고, 화물 명세에는 사라진 화약과 상관의 이름이 나란히 적혀 있었다.',
      en: 'The ship carrying powder for Joseon went down, and the manifest set the lost powder beside an officer’s name.' },
    short: { ko: '화약 화물을 실은 배가 침몰했다. 조선으로 갈 화약이 사라졌다.',
      en: 'A powder ship sank. The powder meant for Joseon is gone.' } },
  { id: 'E2-reed', ev: 2, who: 'reed', title: { ko: '불탄 구조 신호', en: 'The Signal That Burned' },
    text: { ko: '구조 신호를 받고 달려갔더니 구조된 사람은 없고 배만 불타고 있었다. 연기는 아래에서 위로 피어올랐다.',
      en: 'I answered a distress flare and found no one to rescue, only a ship burning — the smoke rising from below.' },
    short: { ko: '구조 신호를 받고 갔다. 구조된 사람이 없고, 배만 불탔다.',
      en: 'I answered a signal. No one to rescue, only a burning ship.' } },
  { id: 'E2-salazar', ev: 2, who: 'salazar', title: { ko: '사슬 대신 명단', en: 'A List in Place of Chains' },
    text: { ko: '배의 사슬을 끊었다. 배에 남은 것은 노예가 아니라 빼곡한 증인의 명단이었다.',
      en: 'I cut the chains aboard. What remained was no cargo of slaves, but a close-written list of witnesses.' },
    short: { ko: '사슬을 끊었다. 배에 남은 것은 증인의 명단이었다.',
      en: 'I cut the chains. What remained was a list of witnesses.' } },
  /* ── E3 마카오 밀수선 (3부) ── */
  { id: 'E3-hawk', ev: 3, who: 'hawk', title: { ko: '숨긴 문서', en: 'The Hidden Paper' },
    text: { ko: '왕실 사절 호위 중 밀수선을 나포했다. 화물이 은이자 나는 문서 하나를 숨겼다.', en: 'Escorting a royal envoy I took a smuggler. Her cargo was silver, and I hid one paper.' },
    short: { ko: '밀수선을 나포했다. 화물은 은이었다.', en: 'I took a smuggler. Her cargo was silver.' } },
  { id: 'E3-helena', ev: 3, who: 'helena', title: { ko: '베낀 장부', en: 'The Copied Ledger' },
    text: { ko: '동방 장부를 이관하는 배에 올랐다. 장부를 베끼다 발각되었다.', en: 'I boarded the ship carrying the eastern ledger. Copying it, I was found out.' },
    short: { ko: '동방 장부를 이관하는 배에 올랐다.', en: 'I boarded the ship carrying the eastern ledger.' } },
  { id: 'E3-lorenzo', ev: 3, who: 'lorenzo', title: { ko: '같은 탁자', en: 'The Same Table' },
    text: { ko: '은 거래의 중개인으로 앉았다. 맞은편에 연맹의 대리인이 같은 탁자에 앉아 있었다.', en: 'I sat as broker in a silver deal. Across the table sat the League’s agent.' },
    short: { ko: '은 거래의 중개인으로 앉았다.', en: 'I sat as broker in a silver deal.' } },
  { id: 'E3-toure', ev: 3, who: 'toure', title: { ko: '위조된 항해 일지', en: 'The Forged Log' },
    text: { ko: '천문 교류 사절으로 동방에 갔다. 밀수선의 항해 일지가 위조임을 알아보았다.', en: 'I went east with the astronomers’ embassy. Their smuggler’s log was forged, and I could see it.' },
    short: { ko: '천문 교류 사절. 항해 일지가 위조였다.', en: 'Astronomers’ embassy. The log was forged.' } },
  { id: 'E3-doyun', ev: 3, who: 'doyun', title: { ko: '화물 명세의 이름', en: 'A Name on the Manifest' },
    text: { ko: '밀수선 차단 작전에 나섰다. 상관의 이름이 화물 명세에 적혀 있었다.', en: 'I went out to stop the smuggler. My own superior’s name stood on the manifest.' },
    short: { ko: '밀수선 차단 작전. 상관의 이름이 화면에 있었다.', en: 'Stopping the smuggler. An officer’s name was on the manifest.' } },
  { id: 'E3-reed', ev: 3, who: 'reed', title: { ko: '인수 계약서', en: 'The Takeover Clause' },
    text: { ko: '인삼과 모피를 중계하다 밀수선의 서류에서 개척지 인수 계약서를 보았다.', en: 'Brokering ginseng and furs, I found a colony takeover deed among the smuggler’s papers.' },
    short: { ko: '밀수선의 서류에 개척지 인수 계약서가 있었다.', en: 'A colony takeover deed sat in the smuggler’s papers.' } },
  { id: 'E3-salazar', ev: 3, who: 'salazar', title: { ko: '어머니를 아는 선장', en: 'A Captain Who Knew My Mother' },
    text: { ko: '노예선을 추격했다. 밀수선의 선장은 내 어머니를 아는 사람이었다.', en: 'I chased a slaver. Her captain was a man who had known my mother.' },
    short: { ko: '노예선을 추격했다.', en: 'I chased a slaver.' } }
];
const P2_TEST_BY_ID = {};
for (const t of P2_TESTIMONY) P2_TEST_BY_ID[t.id] = t;

/* ---------------- 단서 (진실 추적) ---------------- */
const P2_CLUES = [
  { id: 'e1_people', ev: 1, title: { ko: '봉쇄선의 화물', en: 'Cargo of the Blockade Ships' },
    text: { ko: '봉쇄선의 하역장에서 사람들이 사슬에 묶여 배에서 내려지고 있었다. 곡물만 실은 배가 아니다.',
      en: 'At the blockade’s quay people were led down the gangplanks in chains. These ships carry more than grain.' } },
  { id: 'e1_manifest', ev: 1, title: { ko: '인부 180명', en: '“Labourers, 180”' },
    text: { ko: '봉쇄선 하역 명세서에 「곡물 사백 섬 — 인부 180명」이라는 줄이 적혀 있었다.',
      en: 'The blockade manifest reads: “grain, four hundred measures — labourers, 180.”' } },
  { id: 'e1_anchor', ev: 1, title: { ko: '저울 없는 닻', en: 'The Anchor Without a Scale' },
    text: { ko: '봉쇄 지시서와 보험 증권의 인장은 저울 없는 닻이다. 「재지 않는 자가 값을 매긴다」.',
      en: 'The seal on both the blockade orders and the policies is a scale-less anchor — “the one who does not weigh sets the price.”' } },
  { id: 'e1_clearing', ev: 1, title: { ko: '알렉산드리아 청산', en: 'The Alexandria Clearing' },
    text: { ko: '봉쇄가 풀리기 전에 알렉산드리아에서 곡물을 청산한다. 폭등한 곡물가를 누가 가져가는지가 계약서에 적혀 있다.',
      en: 'Before the blockade lifts, grain will be cleared at Alexandria. The contract names who collects the spiked price.' } },
  { id: 'e1_elmina', ev: 1, title: { ko: '표류선의 기록', en: 'The Drifting Ship’s Record' },
    text: { ko: '엘미나에 표류한 배의 선원은 말했다. 「봉쇄선에서 사람을 실어 내렸다. 곡물 창고가 비면 그들이 채운다.」',
      en: 'A sailor of the ship that drifted into Elmina: “They loaded people off the blockade ships. When a grain store empties, they fill it.”' } },
  { id: 'e2_storm', ev: 2, title: { ko: '오지 않은 폭풍', en: 'The Storm That Never Came' },
    text: { ko: '케이프타운 폭풍 관측소에는 그날 밤 폭풍 기록이 없다. 네 척은 폭풍 없이 사라졌다.',
      en: 'Cape Town’s storm observatory has no record of a storm that night. Four ships vanished without one.' } },
  { id: 'e2_blackbox', ev: 2, title: { ko: '인양꾼의 배', en: 'The Salvagers’ Ship' },
    text: { ko: '희망봉 앞바다에서 연맹의 인양선이 먼저 난파선을 뒤지고 있었다. 선장은 「서류를 찾아왔다」고 말했다.',
      en: 'Off the Cape a League salvage ship was already picking over the wreck. Her captain said he had come “for the papers.”' } },
  { id: 'e2_log', ev: 2, title: { ko: '난파선의 일지', en: 'The Wreck’s Logbook' },
    text: { ko: '선장의 일지 마지막 줄: 「보험 증서는 이미 청구되었다. 우리는 손실이 아니라 숫자다.」',
      en: 'Last line of the captain’s log: “The policies are already claimed. We are not a loss. We are a number.”' } },
  { id: 'e2_tide', ev: 2, title: { ko: '음바레의 증언', en: 'Mbare’s Word' },
    text: { ko: '음바레: 그날 밤 조류는 북쪽으로 흘렀고 바람은 잔잔했다. 그 위도에 폭풍은 없었다.',
      en: 'Mbare: that night the current ran north and the wind was light. At that latitude there was no storm.' } },
  { id: 'e2_envelope', ev: 2, title: { ko: '봉인된 유언장', en: 'The Sealed Will' },
    text: { ko: '케이프타운의 노파 마르타가 맡아 둔 선장의 유언장. 서명자는 베네치아 모로시니 가문의 이름이었다.',
      en: 'A captain’s will left in old Marta’s keeping at Cape Town. The signatory bore the Venetian name Morosini.' } },
  { id: 'e2_ledger', ev: 2, title: { ko: '사본 장부', en: 'The Copy Ledger' },
    text: { ko: '침몰 한 달 전에 이미 손실로 기재된 장부 사본. 배는 손실이 아니라 청구서였다.',
      en: 'A copy ledger entering the four ships as losses a month before they sank. They were invoices, not losses.' } },
  { id: 'c6_name', ev: 2, title: { ko: '닻의 이름', en: 'The Anchor’s Name' },
    text: { ko: '저울 없는 닻의 주인은 「검은 닻 연맹」 — 내부 호칭은 「닻지기」. 보험과 신용의 독점이다.',
      en: 'The scale-less anchor belongs to the Black Anchor League — “the Anchor-keepers” in their own speech. A monopoly of insurance and credit.' } },
  { id: 'c6_actuary', ev: 2, title: { ko: '수리사의 계산', en: 'The Actuary’s Arithmetic' },
    text: { ko: '아녜스 뒤부아: 「바다는 확률이다. 우리는 확률을 미리 산다. 당신 배가 언제 가라앉을지도 계산해 두었소.」',
      en: 'Agnès Dubois: “The sea is probability. We buy probability in advance. I have already worked out when your ship goes down.”' } }
];
const P2_CLUE_BY_ID = {};
for (const c of P2_CLUES) P2_CLUE_BY_ID[c.id] = c;

/* 사건별 진실 3단계 (단서 조합으로 채워진다) */
const P2_TRUTH = {
  1: [
    { ko: '봉쇄선은 곡물만이 아니라 사람을 실었다', en: 'The blockade ships carried people, not only grain', need: ['e1_people', 'e1_manifest', 'e1_elmina'] },
    { ko: '인장은 저울 없는 닻 — 값의 주인이 따로 있다', en: 'The seal is a scale-less anchor — someone else sets the price', need: ['e1_anchor', 'c6_name'] },
    { ko: '폭등한 곡물값은 알렉산드리아 청산 계약으로 흘러간다', en: 'The spiked grain price flows to the Alexandria clearing contract', need: ['e1_clearing', 'c6_actuary'] }
  ],
  2: [
    { ko: '그날 밤 폭풍은 없었다', en: 'There was no storm that night', need: ['e2_storm', 'e2_tide'] },
    { ko: '배는 침몰 전에 이미 청구서로 적혀 있었다', en: 'The ships were entered as invoices before they sank', need: ['e2_ledger', 'e2_log', 'e2_blackbox'] },
    { ko: '아버지의 배와 같은 수법 — 화물이 아니라 증서가 표적이었다', en: 'The same hand that sank my father’s ship — the target was a deed, not cargo', need: ['E2-hawk'] }
  ]
};

/* 거울의 각인 7줄 (1·2줄은 1부에서 확인) */
const P2_CLAUSES = [
  { ko: '제1조 — 이 증서는 바다의 손실을 보상하지 않는다.', en: 'Clause One — This instrument does not make good any loss at sea.' },
  { ko: '제2조 — 손실은 거울에 비친 만큼만 인정한다.', en: 'Clause Two — Loss is honoured only as far as the mirror reflects.' },
  { ko: '제3조 — 보험료를 낸 자만이 바다를 말할 수 있다.', en: 'Clause Three — Only he who has paid the premium may speak of the sea.' },
  { ko: '제4조 — 침몰한 배의 이름은 기록하지 않는다.', en: 'Clause Four — The name of a sunken ship is not recorded.' },
  { ko: '제5조 — 구조된 자는 구조한 자의 것이 된다.', en: 'Clause Five — He who is saved becomes the property of him who saved him.' },
  { ko: '제6조 — 겨울에 떠난 배는 여름에 돌아오지 않는다.', en: 'Clause Six — A ship that leaves in winter does not come home in summer.' },
  { ko: '제7조 — 서명은 피로 하고, 효력은 영원하다.', en: 'Clause Seven — Signed in blood, and binding for ever.' }
];

/* ---------------- 기본값 · 정규화 ---------------- */
function p2Ensure() {
  if (!P2.t) P2.t = {};
  if (!P2.clues) P2.clues = {};
  if (!P2.pub) P2.pub = {};
  if (!P2.news) P2.news = [];
  if (!P2.newsFlags) P2.newsFlags = {};
  if (!P2.flags) P2.flags = {};
  if (!P2.heg) P2.heg = {};
  for (const r of P2_REGION_KEYS) {
    if (!P2.heg[r]) P2.heg[r] = Object.assign({}, P2_REGIONS[r].orig);
    for (const f of P2_FKEYS) if (P2.heg[r][f] == null) P2.heg[r][f] = P2_REGIONS[r].orig[f];
  }
  return P2;
}
function p2HegGet(region) { p2Ensure(); return P2.heg[region] || null; }

/* 권역 영향력 이동 — 합 100 유지(모자란 만큼 다른 세력에서 고르게 덜어낸다) */
function p2HegShift(region, pairs) {
  p2Ensure();
  const h = P2.heg[region]; if (!h) return null;
  const before = {};
  for (const f of P2_FKEYS) before[f] = h[f];
  for (const pr of (pairs || [])) {
    const f = pr[0], d = pr[1] | 0;
    if (h[f] == null) h[f] = 0;
    h[f] = clamp(h[f] + d, 0, 100);
  }
  let sum = 0; for (const f of P2_FKEYS) sum += h[f];
  let diff = 100 - sum, guard = 0;
  while (diff !== 0 && guard++ < 500) {
    const step = diff > 0 ? 1 : -1;
    let pick = null, best = -1;
    for (const f of P2_FKEYS) {
      const room = step > 0 ? 100 - h[f] : h[f];
      if (room > best) { best = room; pick = f; }
    }
    if (!pick || best <= 0) break;
    h[pick] += step; diff -= step;
  }
  /* 임계선(50·75)을 새로 넘은 세력은 세계 소식으로 알린다 */
  for (const f of P2_FKEYS) {
    const v = h[f], b = before[f];
    for (const th of [50, 75]) {
      const key = region + ':' + f + ':' + th;
      if (v >= th && !P2.newsFlags[key]) {
        P2.newsFlags[key] = 1;
        const rn = LANG === 'en' ? P2_REGIONS[region].en : P2_REGIONS[region].ko;
        const fn = LANG === 'en' ? P2_FACTION[f].en : P2_FACTION[f].ko;
        if (th === 50) p2NewsAdd(rn + ' — ' + fn + (LANG === 'en' ? ' influence has passed the half mark.' : '의 영향력이 과반을 넘었다.'),
          rn + ' — ' + fn + ' influence has passed the half mark.');
        else p2NewsAdd(rn + ' — ' + fn + (LANG === 'en' ? ' holds supremacy (75+).' : '이 패권을 쥐었다 (75 이상).'),
          rn + ' — ' + fn + ' holds supremacy (75+).');
      } else if (v < th && P2.newsFlags[key] && b >= th) {
        delete P2.newsFlags[key];
      }
    }
  }
  try { syncHUD(); } catch (e) { }
  return h;
}
function p2HegEffects(region) {
  p2Ensure();
  const h = P2.heg[region]; if (!h) return null;
  const ef = { anchor50: h.anchor >= 50, crown50: h.crown >= 50, free50: h.free >= 50, grey50: h.grey >= 50, phenom: null };
  for (const f of P2_FKEYS) if (h[f] >= 75) ef.phenom = f;
  return ef;
}

/* ---------------- 세계 소식 ---------------- */
function p2NewsAdd(ko, en) {
  p2Ensure();
  P2.news.unshift({ ko: ko, en: en || ko });
  if (P2.news.length > 16) P2.news.length = 16;
}

/* ---------------- 증언 · 단서 · 각인 ---------------- */
function p2TestOwned(id) { return P2.t[id] === 1; }
function p2TestPart(id) { return P2.t[id] === 2; }
function p2TestCount() { let n = 0; for (const id in P2.t) if (P2.t[id] === 1) n++; return n; }
function p2TestPartCount() { let n = 0; for (const id in P2.t) if (P2.t[id] === 2) n++; return n; }
/* 서로 다른 인물의 증언 수 → 각인 3~7줄 공개 (1·2줄은 1부) */
function p2DistinctPersons() {
  const s = {};
  for (const id in P2.t) { const t = P2_TEST_BY_ID[id]; if (t && P2.t[id]) s[t.who] = 1; }
  return Object.keys(s).length;
}
function p2ClauseCount() { return clamp(2 + p2DistinctPersons(), 2, 7); }
function p2ClueCount() { let n = 0; for (const id in P2.clues) if (P2.clues[id]) n++; return n; }

function p2TestimonyAdd(id, mode) {
  p2Ensure();
  const t = P2_TEST_BY_ID[id]; if (!t) return false;
  const cur = P2.t[id] || 0;
  const want = mode === 'part' ? 2 : 1;
  const c0 = p2ClauseCount();
  if (want === 1) P2.t[id] = 1; else if (cur === 0) P2.t[id] = 2;
  const c1 = p2ClauseCount();
  const who = LANG === 'en' ? P2_WHO[t.who].en : P2_WHO[t.who].ko;
  const title = LANG === 'en' ? t.title.en : t.title.ko;
  if (want === 1 && cur !== 1) {
    toast(T('📖 증언 확정 — ' + who + ' 「' + title + '」 (장부: 메뉴 → 항해 일지)', '📖 Testimony secured — ' + who + ' “' + title + '” (ledger: Menu → Ship’s log)'), 2800);
  } else if (want === 2 && cur === 0) {
    toast(T('📖 불완전한 증언 — ' + who + ' 「' + title + '」 (장부에 기록)', '📖 Partial testimony — ' + who + ' “' + title + '” (entered in the ledger)'), 2600);
  }
  if (c1 > c0) {
    setTimeout(() => {
      toast(T('🪞 거울의 각인이 한 줄 더 읽힌다 — ' + P2_CLAUSES[c1 - 1].ko.split(' — ')[0], '🪞 One more line of the mirror’s clause is read — ' + P2_CLAUSES[c1 - 1].en.split(' — ')[0]), 3000);
    }, 1200);
  }
  m9Save(true);
  return true;
}
function p2ClueAdd(id) {
  p2Ensure();
  const c = P2_CLUE_BY_ID[id]; if (!c) return false;
  if (P2.clues[id]) return false;
  P2.clues[id] = 1;
  toast(T('🔎 단서 획득 — 「' + c.title.ko + '」', '🔎 Clue found — “' + c.title.en + '”'), 2200);
  m9Save(true);
  return true;
}
/* 증언 공표 — 세상에 드러낸다: 연맹 -3, 회색 +2 (사건 권역) */
function p2PublishTestimony(id) {
  p2Ensure();
  if (!p2TestOwned(id)) return false;
  if (P2.pub[id]) return false;
  P2.pub[id] = 1;
  const t = P2_TEST_BY_ID[id];
  const reg = t.ev === 1 ? 'iberia' : (t.ev === 2 ? 'africa' : 'med');
  p2HegShift(reg, [['anchor', -3], ['grey', 2]]);
  const rn = LANG === 'en' ? P2_REGIONS[reg].en : P2_REGIONS[reg].ko;
  p2NewsAdd(T('증언이 공표되었다 — ' + rn + '의 거리에서 ' + (P2_WHO[t.who][LANG === 'en' ? 'en' : 'ko']) + '의 말이 돌기 시작했다',
    'A testimony goes public — ' + rn + ' begins to repeat ' + P2_WHO[t.who].en + '’s words'),
    'A testimony goes public — ' + rn + ' begins to repeat ' + P2_WHO[t.who].en + '’s words');
  toast(T('📣 증언 공표 — ' + rn + ' 연맹 -3 · 회색 +2', '📣 Testimony published — ' + rn + ' Anchor -3 · Grey +2'), 2600);
  m9Save(true);
  return true;
}

/* ---------------- 패권 세계 효과 (실제 반영) ---------------- */
function p2FeeAdj(pid) {
  const r = p2RegionOfPort(pid);
  p2Ensure();
  const h = P2.heg[r]; if (!h) return { buy: 0, sell: 0 };
  let buy = 0, sell = 0;
  if (h.anchor >= 50) { buy += 0.02; sell += 0.02; }
  if (h.crown >= 50) { buy += 0.01; }
  if (h.anchor >= 75) { sell += 0.01; }
  return { buy: buy, sell: sell };
}
function p2LimitBonus(pid) {
  const r = p2RegionOfPort(pid);
  p2Ensure();
  const h = P2.heg[r]; if (!h) return 0;
  let b = 0;
  if (h.free >= 50) b += 10;
  if (h.free >= 75) b += 10;
  return b;
}
/* 기존 교역 함수 확장 — 29_trade.js 의 전역 함수를 감싼다 */
(function p2WrapTrade() {
  if (typeof trFeeBuy !== 'function') return;
  const _feeBuy = trFeeBuy, _feeSell = trFeeSell, _limit = trLimit;
  trFeeBuy = function (pid) {
    let f = _feeBuy(pid);
    try { f += p2FeeAdj(pid).buy; } catch (e) { }
    return Math.max(0.004, f);
  };
  trFeeSell = function (pid) {
    let f = _feeSell(pid);
    try { f += p2FeeAdj(pid).sell; } catch (e) { }
    return Math.max(0.01, f);
  };
  trLimit = function (pid) {
    let n = _limit(pid);
    try { n += p2LimitBonus(pid); } catch (e) { }
    return n;
  };
})();

/* 플레이어 행동 → 패권 영향력 */
(function p2WrapInvest() {
  if (typeof doInvest !== 'function') return;
  const _inv = doInvest;
  doInvest = function (pid) {
    const ok = _inv(pid);
    if (ok) {
      const r = p2RegionOfPort(pid);
      p2HegShift(r, [['crown', 2], ['anchor', -2]]);
      const rn = LANG === 'en' ? P2_REGIONS[r].en : P2_REGIONS[r].ko;
      p2NewsAdd(rn + T(' — 항구 투자로 왕실의 신용이 올라섰다 (왕실 +2 · 연맹 -2)', ' — a port investment lifts the Crown’s credit (Crown +2 · Anchor -2)'),
        rn + ' — a port investment lifts the Crown’s credit (Crown +2 · Anchor -2)');
    }
    return ok;
  };
})();
(function p2WrapBattle() {
  if (typeof batWinSunk === 'function') {
    const _w = batWinSunk;
    batWinSunk = function () {
      let kind = ''; try { kind = (BAT.E && BAT.E.def && BAT.E.def.kind) || ''; } catch (e) { }
      _w.apply(this, arguments);
      try { p2BattleHeg(kind); } catch (e) { }
    };
  }
  if (typeof batCaptureChoose === 'function') {
    const _c = batCaptureChoose;
    batCaptureChoose = function (mode) {
      let kind = ''; try { kind = (BAT.E && BAT.E.def && BAT.E.def.kind) || ''; } catch (e) { }
      const r = _c.apply(this, arguments);
      if (r) { try { p2BattleHeg(kind); } catch (e) { } }
      return r;
    };
  }
})();
function p2BattleHeg(kind) {
  if (!kind) return;
  let port = ''; try { port = (SEA && (SEA.lastPort || SEA.departPort)) || ''; } catch (e) { }
  const reg = p2RegionOfPort(port || 'london');
  if (kind === 'anchor_brig' || kind === 'anchor_galleon' || kind === 'blackanchor') {
    p2HegShift(reg, [['crown', 2], ['anchor', -3]]);
    const rn = LANG === 'en' ? P2_REGIONS[reg].en : P2_REGIONS[reg].ko;
    p2NewsAdd(rn + T(' — 연맹선 한 척이 바다에서 사라졌다 (왕실 +2 · 연맹 -3)', ' — a League ship has vanished from the sea (Crown +2 · Anchor -3)'),
      rn + ' — a League ship has vanished from the sea (Crown +2 · Anchor -3)');
  } else if (kind === 'sloop' || kind === 'brig' || kind === 'galleon' || kind === 'boss') {
    p2HegShift(reg, [['crown', 1], ['free', -1]]);
  }
}

/* ---------------- 2부 해전 적선 ---------------- */
(function p2EnemyTypes() {
  if (typeof BAT_ENEMY_TYPES === 'undefined') return;
  BAT_ENEMY_TYPES.anchor_brig = { kind: 'anchor_brig', ko: '연맹 봉쇄선', en: 'League blockade frigate',
    hull: 310, crew: 52, gun: 1.06, speed: 1.0, evade: 0.11, acc: 0.59, shots: 5, reload: 1, sailHp: 140,
    prize: 1400, loot: [420, 720], board: 1.0, capClass: 'frigate',
    look: { paint: 'black', sail: 'anchor', figure: 'none', flag: 'merchant' } };
  BAT_ENEMY_TYPES.anchor_galleon = { kind: 'anchor_galleon', ko: '연맹 호위 갤리온', en: 'League escort galleon',
    hull: 440, crew: 84, gun: 1.28, speed: 0.88, evade: 0.07, acc: 0.60, shots: 6, reload: 2, sailHp: 200,
    prize: 2400, loot: [760, 1250], board: 1.14, capClass: 'galleon',
    look: { paint: 'black', sail: 'anchor', figure: 'sea_serpent', flag: 'merchant' } };
  BAT_ENEMY_TYPES.blackanchor = { kind: 'blackanchor', ko: '검은 닻 — 마르턴의 기함', en: 'The Black Anchor — Maarten’s flagship',
    hull: 640, crew: 112, gun: 1.40, speed: 0.92, evade: 0.09, acc: 0.62, shots: 6, reload: 2, sailHp: 240,
    prize: 4200, loot: [1600, 2500], board: 1.26, capClass: 'ship_of_line',
    look: { paint: 'black', sail: 'anchor', figure: 'sea_god', flag: 'royal' } };
})();

/* ---------------- 2부 효과(fx) — 50 의 m9Fx 를 감싼다 ---------------- */
(function p2WrapFx() {
  const _fx = m9Fx;
  m9Fx = function (str) {
    if (!str) return;
    p2Ensure();
    const rest = [];
    for (const part of String(str).split('|')) {
      if (!part) continue;
      const a = part.split(':');
      const k = a[0];
      if (k === 'test') { p2TestimonyAdd(a[1], a[2] || 'owned'); }
      else if (k === 'clue') { p2ClueAdd(a[1]); }
      else if (k === 'heg') { p2HegShift(a[1], [[a[2], parseInt(a[3], 10) || 0]]); }
      else if (k === 'ship') { p2GrantShip(a[1]); }
      else if (k === 'fleetmax') { S.fleetM8 = 1; try { if (typeof fleetInit === 'function') fleetInit(); } catch (e) { } toast(T('2부 지령 — 함대를 5척(기함 + 호위 4척)까지 편성할 수 있습니다', 'Part Two decree — fleets may sail five ships (flagship + four escorts)'), 3000); }
      else if (k === 'p2flag') { P2.flags[a[1]] = 1; }
      else if (k === 'p2news') { p2NewsAdd(a.slice(1).join(':'), a.slice(1).join(':')); }
      else rest.push(part);
    }
    if (rest.length) _fx(rest.join('|'));
  };
})();
function p2GrantShip(cls) {
  if (!cls) return;
  try {
    if (typeof fleetAdd === 'function') {
      const r = fleetAdd(cls, 'prize');
      if (r && r.ok) {
        toast(T('함대에 편성 — ' + shipClassName(cls) + ' (나포선)', 'Joined the fleet — ' + shipClassName(cls) + ' (prize)'), 2600);
        return;
      }
    }
  } catch (e) { }
  try { if (typeof goldWhy === 'function') goldWhy('나포선 매각', 'prize sold'); } catch (e) { } S.gold = Math.round((S.gold || 0) + 900);
  toast(T('함대가 가득 차 나포선을 조선소에 팔았다 — +900 G', 'Fleet was full — the prize sold to the shipyard for +900 G'), 2400);
}

/* ---------------- 항해 일지 (1·2부 통합) ---------------- */
const P2_CHNAME = {
  4: { ko: 'Ch4 · 봉쇄', en: 'Ch4 · The Blockade' },
  5: { ko: 'Ch5 · 유실', en: 'Ch5 · Lost at the Cape' },
  6: { ko: 'Ch6 · 닻의 이름', en: 'Ch6 · The Anchor’s Name' },
  7: { ko: '후일담 · 같은 바다', en: 'Afterword · The Same Sea' }
};
function m9Journal() {
  p2Ensure();
  const sc = m9Scene(M9.beat);
  let h = '';
  let curPart = 0;
  let chKey = '';
  /* 2026-12-22 — 항해 일지 스포일러 방지: 도달하지 않은 챕터·장면 제목·부 제목은 ??? */
  const ALL = m9Scenes();
  const curIdx = sc ? ALL.indexOf(sc) : -1;
  /* 2026-12-23 — 스포일러 차단 강화: 실제로 본(seen) 장면이 있는 챕터만 이름을 열고,
     같은 챕터라도 아직 보지 않은 장면은 ???, 도달하지 않은 다음 챕터·다음 부는 한 줄 ??? 로만 남긴다. */
  const grpSeen = {}, partSeen = {};
  ALL.forEach((s) => {
    const part = s.part || 1, k = part + '|' + s.ch;
    if (M9.seen[s.id]) { grpSeen[k] = 1; partSeen[part] = 1; }
  });
  if (sc && !partSeen[sc.part || 1]) { grpSeen[(sc.part || 1) + '|' + sc.ch] = 1; partSeen[sc.part || 1] = 1; }
  /* 1.1.29 (#22) — 일지: ① 현재 목표를 맨 위에 고정 ② 지난(완료한) 장은 접어 두고 ③ 엔딩 조건도 접어 둔다 */
  const curKey = sc ? ((sc.part || 1) + '|' + sc.ch) : '';
  const partName = (p) => T(p === 4 ? '4부 「닻의 계절」' : (p === 3 ? '3부 「은과 화약의 동쪽」' : (p === 2 ? '2부 「같은 바다, 다른 거울」' : '1부 「유리 뒤의 바다」')),
    p === 4 ? 'Part Four · The Season of the Anchor' : (p === 3 ? 'Part Three · Silver and Powder in the East' : (p === 2 ? 'Part Two · The Same Sea, Other Mirrors' : 'Part One · The Sea Behind Glass')));
  const sceneLine = (s, mark) => {
    const now = sc === s;
    const seen = !!M9.seen[s.id];
    return '<div class="m9jsc' + (seen ? ' on' : '') + (now ? ' now' : '') + '">' +
      '<i>' + (now ? '▸' : (mark || (seen ? '✓' : '·'))) + '</i><span>' + ((seen || now) ? m9Tokens(m9L(s.title)) : '???') + '</span></div>';
  };
  const renderRange = (list) => {
    let out = '', lastPart = 0, lastKey = '';
    for (const s of list) {
      const part = s.part || 1, key = part + '|' + s.ch;
      if (!grpSeen[key]) continue;
      if (part !== lastPart) { lastPart = part; out += '<p style="font-size:calc(var(--u)*20);color:#c2ad83;font-weight:600;margin-top:calc(var(--u)*8)">' + partName(part) + '</p>'; }
      if (key !== lastKey) { lastKey = key; out += '<div class="m9jch">' + m9ChapterTitle(part, s.ch) + '</div>'; }
      out += sceneLine(s);
    }
    return out;
  };
  /* ① 현재 목표 카드 — 맨 위 고정 */
  let top = '';
  if (sc) {
    const lab = m9PartChapterLabel(sc);
    let tt = m9Tokens(m9L(sc.title));
    try { tt = m9NumUnify(tt); } catch (e) { }
    if (tt.indexOf(lab) !== 0) tt = lab + ' · ' + tt;
    top += '<div class="m9jobj" style="border-color:rgba(255,224,138,.75);background:rgba(90,61,20,.55)">' +
      '<b>' + T('🎯 현재 목표', '🎯 Current goal') + '</b><span style="font-size:calc(var(--u)*20);font-weight:800;color:#ffe6ab">' + tt + '</span>' +
      (sc.hint ? '<span style="display:block;margin-top:calc(var(--u)*4);color:#ffe08a;font-weight:700">➡ ' + m9Tokens(m9L(sc.hint)) + '</span>' : '') +
      '</div>';
  }
  if (M9.obj) top += '<div class="m9jobj"><b>' + T('해야 할 일', 'What to do') + '</b><span>' + m9Tokens(m9L(M9.obj)) + '</span></div>';
  h = top;
  /* ② 현재 장 — 펼친 채로 / 지난(완료한) 기록 — 접어 둠 */
  const curList = ALL.filter(s => ((s.part || 1) + '|' + s.ch) === curKey);
  const pastList = ALL.filter(s => ((s.part || 1) + '|' + s.ch) !== curKey);
  h += renderRange(curList);
  let pastCount = 0; try { for (const s of pastList) if (M9.seen[s.id]) pastCount++; } catch (e) { }
  if (pastCount > 0) {
    h += '<details class="m9jfold" style="margin-top:calc(var(--u)*10);border:calc(var(--u)*1) solid rgba(201,163,83,.3);border-radius:calc(var(--u)*7);padding:calc(var(--u)*6) calc(var(--u)*9);background:rgba(4,20,38,.3)">' +
      '<summary style="cursor:pointer;font-size:calc(var(--u)*18);color:#c9b78f;font-weight:700">' + T('✔ 완료한 기록 보기 (' + pastCount + '장면)', '✔ Completed so far (' + pastCount + ' scenes)') + '</summary>' +
      renderRange(pastList) + '</details>';
  }
  let maskedTail = false;
  for (const s of ALL) { if (!grpSeen[((s.part || 1) + '|' + s.ch)]) { maskedTail = true; break; } }
  if (maskedTail) h += '<div class="m9jch" style="margin-top:calc(var(--u)*14)">???</div><div class="m9jsc"><i>·</i><span>???</span></div>';
  h += '<div class="m9jend"></div>';
  /* 2026-12-23 — 수집 현황(발견 항구·유물·선박·엔딩 n/m) + 엔딩 분기 진행(달성/미달성 힌트, 스포일러 방지) */
  try { if (typeof p4CollectionBoardHTML === 'function') h += p4CollectionBoardHTML(); } catch (e) { }
  try {
    const eb = (typeof p4EndingBoardHTML === 'function') ? p4EndingBoardHTML() : '';
    if (eb) h += '<details class="m9jfold" style="margin-top:calc(var(--u)*8);border:calc(var(--u)*1) solid rgba(201,163,83,.3);border-radius:calc(var(--u)*7);padding:calc(var(--u)*6) calc(var(--u)*9);background:rgba(4,20,38,.3)">' +
      '<summary style="cursor:pointer;font-size:calc(var(--u)*18);color:#c9b78f;font-weight:700">' + T('🏁 엔딩 조건 보기', '🏁 Ending conditions') + '</summary>' + eb + '</details>';
  } catch (e) { }
  h += '<div class="sep"></div>';
  h += '<p style="font-size:calc(var(--u)*20);color:#d3c2a0;line-height:1.6">' +
    T('증언 확정 ' + p2TestCount() + ' · 불완전 ' + p2TestPartCount() + ' / 21 · 단서 ' + p2ClueCount() + '/' + P2_CLUES.length + ' · 각인 ' + p2ClauseCount() + '/7',
      'Testimony ' + p2TestCount() + ' firm · ' + p2TestPartCount() + ' partial / 21 · clues ' + p2ClueCount() + '/' + P2_CLUES.length + ' · clauses ' + p2ClauseCount() + '/7') + '</p>' +
    '<p style="font-size:calc(var(--u)*18);color:#a99a76;line-height:1.5">' +
    /* 2026-12-25(10차) — 일지 날짜가 1588년으로 고정돼 4부(1589년) HUD와 어긋나던 것: 실제 연도 S.year 를 쓴다 */
    (M9.beat > 0 ? T(S.year + '년 ' + S.mon + '월 ' + S.day + '일 · 금화 ' + num(Math.round(S.gold)) + ' G', S.mon + '/' + S.day + ', ' + S.year + ' · ' + num(Math.round(S.gold)) + ' G')
      : (m9DebtPaid() ? T('빚 청산 완료', 'Debt settled') : T('빚 1,800 G · 만기 30일', 'Debt 1,800 G · due in 30 days'))) + '</p>';
  /* 2026-12-26 (1.0.7) — 항해 일지 상단 탭: [현재 목표 | 핵심 인물 | 단서 · 거울] (승인 시안 cast_card_mockup.png) */
  const _jt = (window.__m9jTab === 'cast' || window.__m9jTab === 'clue') ? window.__m9jTab : 'goal';
  const _jtabs = (typeof m9JournalTabsHTML === 'function') ? m9JournalTabsHTML(_jt) : '';
  let _jbody = h;
  if (_jt === 'cast' && typeof m9JournalCastHTML === 'function') _jbody = m9JournalCastHTML();
  else if (_jt === 'clue' && typeof m9JournalClueHTML === 'function') _jbody = m9JournalClueHTML();
  /* 1.1.29 (#31) — 이름을 「해역 패권」 하나로 통일하면서 두 버튼(스토리 세력 지형 · 자유 항해 라이벌)이 같은 이름으로 나란히 보이지 않게 모드에 맞는 하나만 둔다 */
  const _isFreeJ = (typeof freeOn === 'function') ? freeOn() : (S && S.gameMode === 'free');
  const _domBtn = _isFreeJ
    ? [T('🏴 해역 패권', '🏴 Sea dominance'), () => { closeSheet(); setTimeout(() => { try { if (typeof freeOpenRivalsSheet === 'function') freeOpenRivalsSheet(); } catch (e) { } }, 150); }, 'ghost']
    : [T('⚖ 해역 패권', '⚖ Sea dominance'), () => { closeSheet(); setTimeout(p2OpenHegemony, 150); }, 'ghost'];
  openSheet(T('항해 일지', 'Ship’s log'), _jtabs + _jbody, [
    [T('📖 증언 장부', '📖 Testimony ledger'), () => { closeSheet(); setTimeout(() => p2OpenLedger('test'), 150); }, 'primary'],
    _domBtn,
    /* 1.1.1 — 자유 항해 5대 세계 유적 · 발견 CG · 세계 발견록 도감 */
    [T('🏛 세계 발견록', '🏛 World wonders'), () => { closeSheet(); setTimeout(() => { try { if (typeof wonderOpenCodex === 'function') wonderOpenCodex(); } catch (e) { } }, 150); }, 'ghost'],
    [T('배 조종법 다시보기', 'Sailing guide again'), () => { closeSheet(); setTimeout(() => m9Tut('sea'), 240); }, 'ghost'],
    [T('설정 · 저장', 'Settings & save'), () => { closeSheet(); setTimeout(m9Settings, 180); }, 'ghost'],
    [T('닫기', 'Close'), closeSheet, 'ghost']
  ]);
  try {
    document.querySelectorAll('#modalBody [data-m9jtab]').forEach(b => {
      b.onclick = ev => { ev.stopPropagation(); window.__m9jTab = b.getAttribute('data-m9jtab'); closeSheet(); setTimeout(m9Journal, 90); };
    });
  } catch (e) { }
  try { window.__reopenSheet = m9Journal; } catch (e) { }
}

/* ---------------- 증언 장부 UI ---------------- */
(function p2InjectCss() {
  if (typeof document === 'undefined' || document.getElementById('p2css')) return;
  const st = document.createElement('style');
  st.id = 'p2css';
  st.textContent = [
    '#modal{z-index:80}',
    '.p2tabs{display:flex;gap:calc(var(--u)*6);margin:calc(var(--u)*6) 0 calc(var(--u)*10);flex-wrap:wrap}',
    '.p2tab{flex:1 1 auto;min-width:calc(var(--u)*106);height:calc(var(--u)*60);border-radius:calc(var(--u)*7);border:calc(var(--u)*1.3) solid rgba(201,163,83,.45);background:rgba(255,240,200,.05);color:#d8c8a2;font-family:inherit;font-weight:600;font-size:calc(var(--u)*22);cursor:pointer}',
    '.p2tab.on{background:linear-gradient(180deg,#e8c977,#b58c3c);color:#241606;border-color:#f0d79a}',
    '.p2sum{font-size:calc(var(--u)*19);color:#c9b78f;line-height:1.5;margin:calc(var(--u)*2) 0 calc(var(--u)*6)}',
    '.p2ev{margin:calc(var(--u)*14) 0 calc(var(--u)*4);font-size:calc(var(--u)*25);font-weight:800;color:#e9cd93;border-bottom:calc(var(--u)*1) solid rgba(201,163,83,.4);padding-bottom:calc(var(--u)*3)}',
    '.p2ev i{font-style:normal;font-weight:500;font-size:calc(var(--u)*17);color:#9a8a6c;margin-left:calc(var(--u)*6)}',
    '.p2evs{font-size:calc(var(--u)*17);color:#9a8a6c;line-height:1.45;margin-bottom:calc(var(--u)*6)}',
    '.p2row{display:flex;gap:calc(var(--u)*8);align-items:flex-start;padding:calc(var(--u)*9) calc(var(--u)*11);margin:calc(var(--u)*5) 0;border-radius:calc(var(--u)*7);border:calc(var(--u)*1.2) solid rgba(201,163,83,.25);background:rgba(4,20,38,.4);cursor:pointer}',
    '.p2row.on{border-color:rgba(142,227,154,.55)}',
    '.p2row.part{border-color:rgba(255,217,128,.5)}',
    '.p2row .st{flex:0 0 auto;width:calc(var(--u)*24);text-align:center;font-size:calc(var(--u)*24);color:#7d7156}',
    '.p2row.on .st{color:#9ff0ab}.p2row.part .st{color:#ffd980}',
    '.p2row .bd{min-width:0;flex:1}',
    '.p2row .nm{font-size:calc(var(--u)*21);color:#ffe6ab;font-weight:700;line-height:1.3}',
    '.p2row .tt{font-size:calc(var(--u)*19);color:#dccaa2;line-height:1.35}',
    '.p2row .sub{font-size:calc(var(--u)*16);color:#9a8a6c;line-height:1.4;margin-top:calc(var(--u)*2)}',
    '.p2tag{display:inline-block;font-size:calc(var(--u)*15);padding:calc(var(--u)*1) calc(var(--u)*7);border-radius:calc(var(--u)*4);border:calc(var(--u)*1) solid currentColor;margin-left:calc(var(--u)*6);vertical-align:middle;font-weight:600}',
    '.p2txt{padding:calc(var(--u)*11) calc(var(--u)*13);border-left:calc(var(--u)*3) solid #c9a353;background:rgba(255,240,200,.07);border-radius:calc(var(--u)*5);font-family:\'Hahmlet\',serif;font-size:calc(var(--u)*23);line-height:1.55;color:#fff0d2;margin:calc(var(--u)*8) 0}',
    '.p2cl{display:flex;gap:calc(var(--u)*8);padding:calc(var(--u)*8) calc(var(--u)*4);font-size:calc(var(--u)*21);line-height:1.5;border-bottom:calc(var(--u)*1) dashed rgba(201,163,83,.18)}',
    '.p2cl.on{color:#ffe6ab;font-family:\'Hahmlet\',serif}',
    '.p2cl.off{color:#6d6450}',
    '.p2truth{display:flex;gap:calc(var(--u)*8);align-items:flex-start;font-size:calc(var(--u)*19);line-height:1.45;padding:calc(var(--u)*5) 0;color:#8a7f66}',
    '.p2truth.on{color:#bfe9c5}',
    '.p2truth i{font-style:normal;width:calc(var(--u)*22);flex:0 0 auto}',
    '.p2heg{margin:calc(var(--u)*9) 0;padding:calc(var(--u)*10) calc(var(--u)*12);border-radius:calc(var(--u)*7);border:calc(var(--u)*1.2) solid rgba(201,163,83,.28);background:rgba(4,20,38,.38)}',
    '.p2heg h4{margin:0 0 calc(var(--u)*5);font-size:calc(var(--u)*23);color:#ffe6ab;font-weight:800;display:flex;justify-content:space-between;align-items:baseline}',
    '.p2heg h4 small{font-size:calc(var(--u)*16);color:#c9a353;font-weight:600}',
    '.p2bar{display:flex;height:calc(var(--u)*26);border-radius:calc(var(--u)*6);overflow:hidden;border:calc(var(--u)*1) solid rgba(201,163,83,.4);background:#0a1424}',
    '.p2bar i{display:block;height:100%}',
    '.p2lg{display:flex;flex-wrap:wrap;gap:calc(var(--u)*4) calc(var(--u)*12);margin-top:calc(var(--u)*5);font-size:calc(var(--u)*17);color:#c9b78f}',
    '.p2lg b{font-weight:700}',
    '.p2ef{margin-top:calc(var(--u)*6);font-size:calc(var(--u)*17);color:#b9a97f;line-height:1.5}',
    '.p2ef em{font-style:normal;color:#8ee39a}',
    '.p2news{padding:calc(var(--u)*7) 0;border-bottom:calc(var(--u)*1) dashed rgba(201,163,83,.2);font-size:calc(var(--u)*19);line-height:1.45;color:#d9cba8}',
    '.p2hint{margin-top:calc(var(--u)*8);font-size:calc(var(--u)*16);color:#8a7b58;line-height:1.5}'
  ].join('\n');
  document.head.appendChild(st);
})();

function p2OpenLedger(tab, sel) {
  p2Ensure();
  tab = tab || 'test';
  const tabs = [
    ['test', T('증언', 'Testimony')],
    ['clue', T('단서 · 진실', 'Clues · Truth')],
    ['clause', T('거울의 각인', 'Mirror clauses')],
    ['news', T('세계 소식', 'World news')]
  ];
  let h = '<div class="p2tabs">' + tabs.map(x => '<button class="p2tab' + (x[0] === tab ? ' on' : '') + '" data-p2tab="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
  h += '<div class="p2sum">' +
    T('확정 증언 ' + p2TestCount() + ' · 불완전 ' + p2TestPartCount() + ' / 21 · 단서 ' + p2ClueCount() + '/' + P2_CLUES.length + ' · 각인 ' + p2ClauseCount() + '/7',
      'Firm testimony ' + p2TestCount() + ' · partial ' + p2TestPartCount() + ' / 21 · clues ' + p2ClueCount() + '/' + P2_CLUES.length + ' · clauses ' + p2ClauseCount() + '/7') + '</div>';

  if (tab === 'test') {
    for (const evk of [1, 2, 3]) {
      const ev = P2_EVENTS[evk];
      h += '<div class="p2ev">' + m9L(ev) + '<i>' + T(ev.date.ko, ev.date.en) + (evk === 3 ? T(' · 3부', ' · Part Three') : '') + '</i></div>';
      h += '<div class="p2evs">' + m9L(ev.sub) + '</div>';
      for (const t of P2_TESTIMONY.filter(x => x.ev === evk)) {
        const st = P2.t[t.id] || 0;
        const cls = st === 1 ? ' on' : (st === 2 ? ' part' : '');
        const ic = st === 1 ? '✓' : (st === 2 ? '◐' : '·');
        const tag = st === 1 ? T('확정', 'Firm') : (st === 2 ? T('불완전', 'Partial') : T('미확인', 'Unheard'));
        const col = st === 1 ? '#8ee39a' : (st === 2 ? '#ffd980' : '#8a7f66');
        const who = LANG === 'en' ? P2_WHO[t.who].en : P2_WHO[t.who].ko;
        h += '<div class="p2row' + cls + '" data-p2test="' + t.id + '"><div class="st">' + ic + '</div><div class="bd">' +
          '<div class="nm">' + who + ' <span class="p2tag" style="color:' + col + '">' + tag + '</span></div>' +
          '<div class="tt">' + (st ? m9L(t.title) : T('아직 듣지 못한 증언', 'Testimony not yet heard')) + '</div>' +
          (st === 1 && P2.pub[t.id] ? '<div class="sub" style="color:#8ee39a">' + T('📣 세상에 공표됨', '📣 Published abroad') + '</div>' : '') +
          '</div></div>';
      }
    }
    h += '<div class="p2hint">' + T('증언을 누르면 자세히 볼 수 있습니다. 확정된 증언은 「공표」해 연맹의 영향력을 깎을 수 있습니다. 불완전한 증언은 한 줄이 지워져 있습니다.',
      'Tap a testimony to read it. Firm testimony can be published to cut the League’s influence. Partial testimony has one line erased.') + '</div>';
  } else if (tab === 'clue') {
    for (const evk of [1, 2, 3, 4]) {
      if (!P2_EVENTS[evk]) continue;
      h += '<div class="p2ev">' + m9L(P2_EVENTS[evk]) + '<i>' + T('진실 추적', 'Truth tracked') + '</i></div>';
      for (const tr of (P2_TRUTH[evk] || [])) {
        const ok = (tr.need || []).some(k => P2.clues[k] || P2.t[k]);
        h += '<div class="p2truth' + (ok ? ' on' : '') + '"><i>' + (ok ? '✓' : '○') + '</i><span>' + m9L(tr) + '</span></div>';
      }
      h += '<div class="p2evs" style="margin-top:calc(var(--u)*6)">' + T('단서', 'Clues') + '</div>';
      for (const c of P2_CLUES.filter(x => x.ev === evk)) {
        const got = !!P2.clues[c.id];
        h += '<div class="p2row' + (got ? ' on' : '') + '" style="cursor:default"><div class="st">' + (got ? '✓' : '·') + '</div><div class="bd">' +
          '<div class="nm">' + (got ? m9L(c.title) : T('아직 찾지 못한 단서', 'Clue not yet found')) + '</div>' +
          (got ? '<div class="sub" style="color:#cfc0a0;font-size:calc(var(--u)*18)">' + m9L(c.text) + '</div>' : '') + '</div></div>';
      }
    }
  } else if (tab === 'clause') {
    const cc = p2ClauseCount();
    h += '<div class="p2ev">' + T('일곱 개의 거울 — 약관 7줄', 'Seven Mirrors — the seven clauses') + '</div>';
    for (let i = 0; i < 7; i++) {
      const on = i < cc;
      h += '<div class="p2cl ' + (on ? 'on' : 'off') + '">' + (on ? m9L(P2_CLAUSES[i]) : T('제' + (i + 1) + '조 — 아직 해독되지 않았다', 'Clause ' + ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'][i] + ' — not yet read')) + '</div>';
    }
    /* 2026-12-20 — 8번째 줄(7인의 서명): 3부 Ch8 거울의 방에서 열린다 */
    {
      const c8 = (typeof p3Line8Unlocked === 'function') && p3Line8Unlocked();
      h += '<div class="p2cl ' + (c8 ? 'on' : 'off') + '">' + (c8 ? m9L(P3_CLAUSE8) : T('제8조(서명) — 아직 열리지 않았다 (3부 Ch8 거울의 방)', 'Clause Eight (signatures) — not yet opened (Part Three, Ch8)')) + '</div>';
    }
    h += '<div class="p2hint">' + T('1·2줄은 1부에서 읽었다. 서로 다른 인물의 증언이 1개 늘 때마다 3~7줄이 한 줄씩 읽힌다 (지금 ' + p2DistinctPersons() + '명 · ' + cc + '줄). 8번째 줄(7인의 서명)은 3부 Ch8 거울의 방에서 완성된다.',
      'Clauses One and Two were read in Part One. Each new testimony from a different person reads one more line, Three through Seven (now ' + p2DistinctPersons() + ' voices · ' + cc + ' lines). The eighth line — the seven signatures — is completed in Part Three, Ch8 The Mirror Room.') + '</div>';
    h += '<div class="p2txt">' + T('「바다가 삼킨 것은 보상하지 않는다. — 닻의 모임」', '“What the sea has swallowed is not made good. — The Anchor’s Assembly”') + '</div>';
  } else {
    h += '<div class="p2ev">' + T('세계 소식', 'World news') + '</div>';
    if (!P2.news.length) h += '<div class="p2hint">' + T('아직 들려온 소식이 없습니다.', 'No news has come in yet.') + '</div>';
    for (const n of P2.news) h += '<div class="p2news">📣 ' + (LANG === 'en' ? n.en : n.ko) + '</div>';
    h += '<div class="p2hint">' + T('내 행동(항구 투자 · 연맹선 격파 · 증언 공표 · 이야기의 선택)이 권역별 영향력을 바꾸고, 50·75를 넘으면 이곳에 소식이 오릅니다.',
      'Your deeds — port investment, broken League ships, published testimony, story choices — shift regional influence; crossing 50 or 75 brings word here.') + '</div>';
  }
  openSheet(T('증언 장부', 'Testimony Ledger'), h, [
    [T('⚖ 해역 패권 보기', '⚖ Sea dominance'), () => { closeSheet(); setTimeout(p2OpenHegemony, 120); }, 'primary'],
    [T('닫기', 'Close'), closeSheet, 'ghost']
  ]);
  document.querySelectorAll('#modalBody [data-p2tab]').forEach(b => {
    b.onclick = () => { p2OpenLedger(b.getAttribute('data-p2tab')); };
  });
  document.querySelectorAll('#modalBody [data-p2test]').forEach(b => {
    b.onclick = () => { p2TestimonyDetail(b.getAttribute('data-p2test')); };
  });
}

function p2TestimonyDetail(id) {
  p2Ensure();
  const t = P2_TEST_BY_ID[id]; if (!t) return;
  const st = P2.t[id] || 0;
  const ev = P2_EVENTS[t.ev];
  const who = LANG === 'en' ? P2_WHO[t.who].en : P2_WHO[t.who].ko;
  const col = st === 1 ? '#8ee39a' : (st === 2 ? '#ffd980' : '#8a7f66');
  const tag = st === 1 ? T('확정 증언', 'Firm testimony') : (st === 2 ? T('불완전 — 한 줄이 지워졌다', 'Partial — one line erased') : T('아직 듣지 못함', 'Not yet heard'));
  let h = '<div class="p2sum">' + m9L(ev) + ' · ' + who + ' <span class="p2tag" style="color:' + col + '">' + tag + '</span></div>';
  if (st) {
    h += '<div class="p2txt">' + m9L(t.title) + '<br><br>' + m9L(st === 1 ? t.text : t.short) + '</div>';
    if (st === 2) h += '<div class="p2hint">' + T('이 증언은 불완전한 형태(여관·소문·문서)로만 들어 한 줄이 빠져 있다. 1부처럼 직접 겪거나 그 인물을 동료로 만들면 확정된다.',
      'Heard only in part (an inn, a rumour, a paper), one line is missing. Experience it yourself or win the speaker as an ally, and it becomes firm.') + '</div>';
    if (st === 1 && P2.pub[id]) h += '<div class="p2hint" style="color:#8ee39a">' + T('📣 이미 세상에 공표했다.', '📣 Already published abroad.') + '</div>';
  } else {
    h += '<div class="p2txt" style="color:#8a7f66">' + T('아직 이 시점의 이야기를 듣지 못했다. 이 사건을 직접 겪거나, 여관·문서·동료를 통해 그 사람의 목소리를 들으면 장부에 기록된다.',
      'You have not yet heard this side of the story. Experience the event yourself — or hear the voice through an inn, a paper, an ally — and it is entered here.') + '</div>';
  }
  const btns = [];
  if (st === 1 && !P2.pub[id]) {
    btns.push([T('📣 세상에 공표한다 (연맹 -3 · 회색 +2)', '📣 Publish it abroad (Anchor -3 · Grey +2)'), () => {
      if (p2PublishTestimony(id)) { closeSheet(); setTimeout(() => p2TestimonyDetail(id), 120); }
    }, 'primary']);
  }
  btns.push([T('← 증언 장부로', '← Back to the ledger'), () => { p2OpenLedger('test'); }, 'ghost']);
  btns.push([T('닫기', 'Close'), closeSheet, 'ghost']);
  openSheet(m9L(t.title), h, btns);
}

/* ---------------- 패권 지도 UI ---------------- */
function p2OpenHegemony() {
  p2Ensure();
  let h = '<div class="p2sum">' + T('바다는 네 세력의 힘겨루기로 움직입니다. 권역마다 네 세력의 영향력 합은 언제나 100입니다.',
    'The sea turns on four powers. In every region the four influences always sum to 100.') + '</div>';
  h += '<div class="p2lg" style="margin-bottom:calc(var(--u)*8)">' +
    P2_FKEYS.map(f => '<span style="color:' + P2_FACTION[f].col + '"><b>' + T(P2_FACTION[f].ko, P2_FACTION[f].en) + '</b></span>').join('') + '</div>';
  for (const r of P2_REGION_KEYS) {
    const hg = P2.heg[r], ef = p2HegEffects(r);
    const reg = P2_REGIONS[r];
    h += '<div class="p2heg"><h4><span>' + m9L(reg) + '</span>' +
      (ef.phenom ? '<small style="color:' + P2_FACTION[ef.phenom].col + '">★ ' + T('패권', 'Supremacy') + ' · ' + T(P2_FACTION[ef.phenom].ko, P2_FACTION[ef.phenom].en) + '</small>' : '<small>' + T('합 100', 'total 100') + '</small>') + '</h4>';
    h += '<div class="p2bar">' + P2_FKEYS.map(f => '<i style="width:' + hg[f] + '%;background:' + P2_FACTION[f].col + '"></i>').join('') + '</div>';
    h += '<div class="p2lg">' + P2_FKEYS.map(f => '<span style="color:' + P2_FACTION[f].col + '">' + T(P2_FACTION[f].ko, P2_FACTION[f].en) + ' <b>' + hg[f] + '</b></span>').join('') + '</div>';
    const lines = [];
    if (ef.anchor50) lines.push(T('연맹 ≥50 — 이 권역 교역소 수수료 +2%', 'Anchor ≥50 — trade fees +2% in this region'));
    if (ef.crown50) lines.push(T('왕실 ≥50 — 이 권역 관세(매입 수수료) +1%', 'Crown ≥50 — customs (buy fee) +1% in this region'));
    if (ef.free50) lines.push(T('자유 ≥50 — 밀수 루트 개방, 품목당 교역 한도 +10', 'Free ≥50 — smuggling routes open, trade limit +10 per good'));
    if (ef.grey50) lines.push(T('회색 ≥50 — 유적·원주민 단서가 장부에 먼저 보인다', 'Grey ≥50 — ruin and native clues surface first in the ledger'));
    if (ef.phenom) lines.push(T('★ 패권 — ' + P2_FACTION[ef.phenom].ko + '가 이 권역의 셈법을 쥐었다', '★ Supremacy — the ' + P2_FACTION[ef.phenom].en + ' holds the reckoning here'));
    if (!lines.length) lines.push(T('아직 어느 세력도 과반을 넘지 못했다.', 'No power has yet passed the half mark.'));
    h += '<div class="p2ef">' + lines.map(x => '· ' + x).join('<br>') + '</div>';
    /* 권역 특산 */
    const sp = p2RegionSpecs(r);
    if (sp) h += '<div class="p2ef" style="color:#a99a76">' + T('특산 — ', 'Specialties — ') + sp + '</div>';
    h += '</div>';
  }
  h += '<div class="p2hint">' + T('영향력은 항구 투자(왕실 +2 · 연맹 -2), 연맹선 격파(왕실 +2 · 연맹 -3 · 조우한 바다의 권역), 해적 소탕(왕실 +1 · 자유 -1), 증언 공표(연맹 -3 · 회색 +2), 이야기의 선택으로 바뀝니다. 함대 지령 — 기함 + 호위 4척(최대 5척).',
      'Influence moves with port investment (Crown +2 · Anchor -2), broken League ships (Crown +2 · Anchor -3, in the region where you met them), pirate sweeps (Crown +1 · Free -1), published testimony (Anchor -3 · Grey +2), and story choices. Fleet decree — flagship plus four escorts (five ships max).') + '</div>';
  openSheet(T('해역 패권', 'Sea dominance'), h, [
    [T('📖 증언 장부 보기', '📖 Testimony ledger'), () => { closeSheet(); setTimeout(() => p2OpenLedger('test'), 120); }, 'primary'],
    [T('닫기', 'Close'), closeSheet, 'ghost']
  ]);
}
function p2RegionSpecs(region) {
  try {
    const V = (typeof PORTSV3 !== 'undefined' && PORTSV3.ports) ? PORTSV3.ports : [];
    const out = [];
    for (const p of V) {
      if (p2RegionOfPort(p.id) !== region) continue;
      if (!p.specialty || !p.specialty.length) continue;
      const gs = p.specialty.map(g => { const gd = (typeof TR_GOOD_BY_ID !== 'undefined') ? TR_GOOD_BY_ID[g] : null; return gd ? trGoodName(gd) : g; });
      out.push(T(p.name_ko, p.name_en || p.name_ko) + ' ' + gs.join('·'));
    }
    return out.slice(0, 6).join(', ');
  } catch (e) { return ''; }
}

/* ---------------- 2부 시작 · 저장 · 복원 ---------------- */
function p2Begin() {
  p2Ensure();
  if (!P2.started) {
    /* 1588-05-20 리스본 봉쇄 — 1부(1588-04)보다 뒤면 날짜를 봉쇄 시점으로 */
    try {
      const d0 = S.year * 360 + (S.mon - 1) * 30 + S.day, d1 = 1588 * 360 + 4 * 30 + 20;
      if (d0 < d1) { S.year = 1588; S.mon = 5; S.day = 20; S.min = 8 * 60; }
    } catch (e) { }
    P2.started = true;
    S.fleetM8 = 1;
    if (S.flags) S.flags.p2 = 1;
    try { if (typeof fleetInit === 'function') fleetInit(); } catch (e) { }
    p2NewsAdd('리스본 봉쇄 — 곡물 선단이 묶이고 유럽 곡물값이 한 달에 38% 올랐다', 'Lisbon blockaded — grain convoys tied up and European grain up 38% in a month');
    p2NewsAdd('희망봉 앞바다에서 보험 걸린 선단 소문이 돈다 — 아직 확인되지 않았다', 'Word of an insured convoy in trouble off the Cape — unconfirmed as yet');
    p2NewsAdd('검은 돛에 거울을 단 배들 — 어느 나라의 깃도 아니다', 'Black sails bearing a mirror — no nation’s colours');
  }
  try { syncHUD(); } catch (e) { }
}
function p2Save() {
  p2Ensure();
  return { started: P2.started, t: P2.t, clues: P2.clues, pub: P2.pub, heg: P2.heg, news: P2.news.slice(0, 16), newsFlags: P2.newsFlags, flags: P2.flags };
}
function p2Load(d) {
  if (!d) return;
  P2.started = !!d.started;
  P2.t = d.t || {};
  P2.clues = d.clues || {};
  P2.pub = d.pub || {};
  P2.heg = d.heg || {};
  P2.news = d.news || [];
  P2.newsFlags = d.newsFlags || {};
  P2.flags = d.flags || {};
  p2Ensure();
}
function p2Reset() {
  P2.started = false; P2.t = {}; P2.clues = {}; P2.pub = {}; P2.heg = {}; P2.news = []; P2.newsFlags = {}; P2.flags = {};
  p2Ensure();
}

/* 2부 타이틀(장 표지) — 'ch' 카드의 PART TWO 문구를 위해 50 의 m9ShowCard 를 대체 */
const P2_PART_NAME = { 1: { ko: '1부 · 유리 뒤의 바다', en: 'PART ONE' }, 2: { ko: '2부 · 같은 바다, 다른 거울', en: 'PART TWO' }, 3: { ko: '3부 · 은과 화약의 동쪽', en: 'PART THREE' }, 4: { ko: '4부 · 닻의 계절', en: 'PART FOUR' } };
function m9ShowCard(kind, title, sub) {
  const c = $('#m9cCard');
  c.classList.remove('hidden');
  c.className = kind === 'ch' ? 'ch' : 'ti';
  const sc = m9Scene(M9.beat);
  const part = clamp((sc && sc.part) || 1, 1, 4);
  const tTxt = String(m9L(title) || (LANG === 'en' ? (title && title.en) : (title && title.ko)) || '');
  const after = /^후일담/.test(tTxt) || /^Afterword/i.test(tTxt);
  const pn = P2_PART_NAME[part] || P2_PART_NAME[1];
  const ov = (kind === 'ch' && !after) ? (LANG === 'en' ? pn.en : pn.ko) : '';
  c.innerHTML = '<div class="ov">' + ov + '</div>' +
    '<div class="tt">' + (typeof m9NumUnify === 'function' ? m9NumUnify(m9Tokens(m9L(title))) : m9Tokens(m9L(title))) + '</div>' +
    (sub ? '<div class="sb">' + m9Tokens(m9L(sub)) + '</div>' : '') +
    '<div class="ln"></div>';
  $('#m9cBox').classList.add('hidden');
  M9.cardT = performance.now();
  if (typeof m9CardAutoDismiss === 'function') m9CardAutoDismiss();
}
/* 목표 배지 한 줄 — 2부는 num(4-1 …)을 쓴다 · 2026-12-19 실내 발동 씬은 들어갈 건물 힌트를 붙인다 */
function m9GoalLine() {
  const sc = m9Scene(M9.beat);
  if (sc && sc.title) return m9SceneNum(sc) + ' ' + m9Tokens(m9L(sc.title)) + (sc.hint ? ' · ' + m9Tokens(m9L(sc.hint)) : '');
  return M9.obj ? m9Tokens(m9L(M9.obj)) : '';
}
/* 언어를 바꿀 때 그려져 있는 챕터 배너·표지 카드를 새 언어로 다시 그린다 (02_i18n setLang 에서 호출) */
function m9OnLangChange() {
  try {
    const stp = (M9 && M9.steps && M9.on) ? M9.steps[M9.si - 1] : null;
    const chap = document.getElementById('m9chap');
    if (chap && chap.classList.contains('on') && stp && stp.t === 'cht') {
      m9ShowChap(m9Tokens(m9L(stp)));
    }
    const card = document.getElementById('m9cCard');
    if (card && !card.classList.contains('hidden') && stp && (stp.t === 'ch' || stp.t === 'ti')) {
      m9ShowCard(stp.t, stp, null);
    }
    /* 2026-12-24(6차) — 1·2·3부 완료 카드와 4부 엔딩 카드가 떠 있는 채로 언어를 바꾸면 새 언어로 다시 그린다 */
    const e2 = document.getElementById('m9end');
    if (e2 && !e2.classList.contains('hidden') && typeof m9Ending === 'function') m9Ending();
  } catch (e) { }
}

/* 2부 씬 시작 (종료 카드의 「2부 시작」·이어하기에서 불린다) */
function p2PlayScene(idx) {
  idx = clamp(idx, 0, m9Scenes().length - 1);
  M9.beat = idx;
  M9.si = 0;
  M9.steps = (m9Scene(idx) || {}).steps || [];
  M9.on = true; M9.lockTap = true; M9.awaitBattle = null; M9.battleDone = 0; M9.battleRes = '';
  M9.tutQueue = null;
  m9Open();
  setTimeout(() => { try { if (M9.on) m9Step(); } catch (e) { } }, 280);
}
function p2StartPart2() {
  const e = $('#m9end'); if (e) e.classList.add('hidden');
  m9Stage(false);
  p2Ensure();
  p2Begin();
  M9.started = true;
  /* 1.1.29 (#18) — 부 시작 로딩 동안 배지가 «1부 1장»을 보여 주지 않도록 시작 씬을 바로 잡아 둔다 */
  M9.beat = window.P2_START || 25;
  try { m9Save(true); } catch (err) { }
  /* 2026-12-24(6차) — 2부는 리스본 앞바다에서 시작한다. (예전엔 알렉산드리아 앞바다에서 출발해
     지중해를 가로질러 이베리아 해안을 돌아가야 했고, 역풍·좁은 하구에 막혀 4-2를 통과할 수 없었다) */
  try {
    fadeTo(() => {
      try { SCENES.sea.enter({ depart: 'lisbon', at: [15700, 10250], a: -0.59 }); } catch (e2) { }
    });
  } catch (err) { }
  setTimeout(() => { try { p2PlayScene(window.P2_START); } catch (err) { } }, 760);
}
/* 이어하기 직후 — 1부 완료 지점(beat == P2_START, 25)이면 2부 Ch4-1 을 바로 연다 */
function p2OnContinue() {
  p2Ensure();
  if (M9.beat === window.P2_START && !M9.seen['c4-1']) {
    p2StartPart2();
    return;
  }
  if (M9.beat > window.P2_START) {
    p2Begin();
  }
  if (typeof p3OnContinue === 'function') { try { p3OnContinue(); } catch (e) { } }
}

/* ---------------- 종료 카드 (1부 → 2부 연결 · 2부 완결) ---------------- */
function m9Ending() {
  const el = $('#m9end');
  if (!el) return;
  try { $('#toast').classList.remove('show'); } catch (e) { }
  el.classList.remove('hidden');
  m9Stage(true);
  try { if (typeof bgmFor === 'function') bgmFor('title'); } catch (e) { }
  const total = m9Scenes().length;
  const p3s = window.P3_START || total;
  const isPart3End = M9.beat > p3s;
  const isPart2End = (M9.beat > window.P2_START || (M9.beat >= total && total > window.P2_START));
  const t = el.querySelector('.body');
  const eb = $('#m9endBtn'), et = $('#m9endTitle');
  if (!isPart2End) {
    t.innerHTML =
      '<p class="ov">' + T('1부 완료', 'Part One complete') + '</p>' +
      '<h2>' + T('유리 뒤의 바다 — 끝', 'The Sea Behind Glass — the end') + '</h2>' +
      '<p>' + T('빚은 갚았고, 배는 돌아왔고, 거울은 하나 남았다. 리스본이 막혔다는 소식과 함께 2부가 시작된다.',
        'The debt is paid, the ship came home, and one mirror remains. Word comes that Lisbon is closed — and Part Two begins.') + '</p>' +
      '<div class="next">' +
      '<div class="nh">' + T('2부 · 같은 바다, 다른 거울', 'Part Two · The Same Sea, Other Mirrors') + '</div>' +
      '<ul>' +
      '<li>' + T('봉쇄된 리스본 — 곡물과 사슬, 그리고 저울 없는 닻', 'Lisbon under blockade — grain and chains, and a scale-less anchor') + '</li>' +
      '<li>' + T('희망봉에서 사라진 네 척 — 오지 않은 폭풍', 'Four ships lost off the Cape — the storm that never came') + '</li>' +
      '<li>' + T('닻의 이름 — 검은 닻 연맹과의 첫 대면', 'The anchor’s name — the first meeting with the Black Anchor League') + '</li>' +
      '</ul></div>' +
      '<div class="cr">' +
      '<p>' + T('기획 · 시나리오 · 아트 · 프로그램 — 흑풍동자', 'Design · story · art · code — wins1983') + '</p>' +
      '<p>' + T('바다를 건너는 시간 · 1부 「유리 뒤의 바다」', 'Time to Cross the Sea · Part One') + '</p>' +
      '<p class="cp">' + T(M9_COPY, '© 2026 wins1983') + '</p>' +
      '</div>';
    if (eb) eb.textContent = T('2부 · 같은 바다, 다른 거울 시작', 'Begin Part Two · The Same Sea, Other Mirrors');
    if (et) et.textContent = T('타이틀로', 'To title');
  } else if (!isPart3End) {
    p2Ensure();
    p2Begin();
    t.innerHTML =
      '<p class="ov">' + T('2부 완료', 'Part Two complete') + '</p>' +
      '<h2>' + T('같은 바다, 다른 거울 — 끝', 'The Same Sea, Other Mirrors — the end') + '</h2>' +
      '<p>' + T('봉쇄는 뚫렸고, 유실은 드러났고, 닻의 이름이 불렸다. 그러나 검은 닻 연맹은 사라지지 않았다 — 다음 겨울, 동방으로 가는 은과 화약의 배가 돛을 올린다.',
        'The blockade is broken, the loss laid bare, and the anchor’s name is spoken aloud. Yet the Black Anchor League has not gone — next winter, ships of silver and powder make sail for the East.') + '</p>' +
      '<p style="font-size:calc(var(--u)*17);color:#c9bb99">' + T('증언 확정 ' + p2TestCount() + ' / 21 · 불완전 ' + p2TestPartCount() + ' · 단서 ' + p2ClueCount() + '/' + P2_CLUES.length + ' · 거울의 각인 ' + p2ClauseCount() + '/7 · 함대 ' + (typeof fleetSize === 'function' ? fleetSize() : 1) + '척',
        'Testimony ' + p2TestCount() + ' / 21 firm · ' + p2TestPartCount() + ' partial · clues ' + p2ClueCount() + '/' + P2_CLUES.length + ' · mirror clauses ' + p2ClauseCount() + '/7 · fleet ' + (typeof fleetSize === 'function' ? fleetSize() : 1) + ' ships') + '</p>' +
      '<div class="next">' +
      '<div class="nh">' + T('3부 예고 · 은과 화약의 동쪽', 'Part Three · Silver and Powder in the East') + '</div>' +
      '<ul>' +
      '<li>' + T('마카오·나가사키로 가는 밀수선 — E3 「마카오 밀수선」', 'The smugglers bound for Macao and Nagasaki — E3 “The Macao Smuggler”') + '</li>' +
      '<li>' + T('거울의 방 — 이자벨라 코스타와 원본 약관의 여섯째·일곱째 줄', 'The Mirror Room — Isabela Costa and the sixth and seventh lines of the original clause') + '</li>' +
      '<li>' + T('닻의 청산 — 파산하는 항구들, 그리고 일곱 번째 증언', 'The Anchor’s Clearing — the ports going under, and the seventh testimony') + '</li>' +
      '</ul></div>' +
      '<div class="cr">' +
      '<p>' + T('기획 · 시나리오 · 아트 · 프로그램 — 흑풍동자', 'Design · story · art · code — wins1983') + '</p>' +
      '<p>' + T('바다를 건너는 시간 · 2부 「같은 바다, 다른 거울」', 'Time to Cross the Sea · Part Two') + '</p>' +
      '<p class="cp">' + T(M9_COPY, '© 2026 wins1983') + '</p>' +
      '</div>';
    if (eb) eb.textContent = (M9.beat === p3s) ? T('3부 · 은과 화약의 동쪽 시작', 'Begin Part Three · Silver and Powder in the East') : T('계속 항해하기', 'Sail on');
    if (et) et.textContent = T('타이틀로', 'To title');
  } else {
    /* 2026-12-20 — 3부 완료 카드 */
    p2Ensure();
    if (typeof p3Begin === 'function') { try { p3Begin(); } catch (e) { } }
    const l8 = (typeof p3Line8Unlocked === 'function' && p3Line8Unlocked());
    t.innerHTML =
      '<p class="ov">' + T('3부 완료', 'Part Three complete') + '</p>' +
      '<h2>' + T('은과 화약의 동쪽 — 끝', 'Silver and Powder in the East — the end') + '</h2>' +
      '<p>' + T('동방 무역 장부는 회수되었고, 거울의 방에서 원본 약관과 일곱 가문의 서명이 드러났다. 청산의 날, 일곱 시점의 증언이 아조레스에서 하나로 맞물렸다 — 이제 남은 것은 이 계산을 틀리게 만드는 일이다.',
        'The eastern ledger is recovered, and in the Mirror Room the original clause and the seven signatures were laid bare. On the day of clearing, seven testimonies locked together at the Azores — all that remains is to make the reckoning wrong.') + '</p>' +
      '<p style="font-size:calc(var(--u)*17);color:#c9bb99">' + T('증언 확정 ' + p2TestCount() + ' / 21 · 단서 ' + p2ClueCount() + '/' + P2_CLUES.length + ' · 거울의 각인 ' + p2ClauseCount() + '/7' + (l8 ? ' · 제8조(서명) 열림' : '') + ' · 권역 8 · 함대 ' + (typeof fleetSize === 'function' ? fleetSize() : 1) + '척 · 동료 ' + ((typeof m6AboardCount === 'function') ? m6AboardCount() : 0) + '/' + ((typeof m6AboardCap === 'function') ? m6AboardCap() : 2),
        'Testimony ' + p2TestCount() + ' / 21 firm · clues ' + p2ClueCount() + '/' + P2_CLUES.length + ' · mirror clauses ' + p2ClauseCount() + '/7' + (l8 ? ' · Clause Eight (signatures) open' : '') + ' · 8 regions · fleet ' + (typeof fleetSize === 'function' ? fleetSize() : 1) + ' · officers ' + ((typeof m6AboardCount === 'function') ? m6AboardCount() : 0) + '/' + ((typeof m6AboardCap === 'function') ? m6AboardCap() : 2)) + '</p>' +
      '<div class="next">' +
      '<div class="nh">' + T('4부 예고 · 닻의 계절', 'Part Four · The Season of the Anchor') + '</div>' +
      '<ul>' +
      '<li>' + T('일곱 번째 증언 — 일곱 가문의 원본 증서와 동맹의 조건', 'The Seventh Testimony — the seven houses’ original deed and the terms of alliance') + '</li>' +
      '<li>' + T('엘레오노라 베르흐 — 수장의 청산 회의', 'Eleonora Bergh — the Grand Master’s clearing council') + '</li>' +
      '<li>' + T('『검은 닻』 최종 봉쇄전 — 4대 엔딩', 'The final blockade of the “Black Anchor” — four endings') + '</li>' +
      '</ul></div>' +
      '<div class="cr">' +
      '<p>' + T('기획 · 시나리오 · 아트 · 프로그램 — 흑풍동자', 'Design · story · art · code — wins1983') + '</p>' +
      '<p>' + T('바다를 건너는 시간 · 3부 「은과 화약의 동쪽」', 'Time to Cross the Sea · Part Three') + '</p>' +
      '<p class="cp">' + T(M9_COPY, '© 2026 wins1983') + '</p>' +
      '</div>';
    /* 2026-12-20 — 4부 시작 연결: 3부 완료 지점(beat == P4_START)이면 버튼이 「4부 · 닻의 계절 시작」 */
    if (window.P4_START && M9.beat === window.P4_START && !M9.seen['c11-1']) {
      if (eb) eb.textContent = T('4부 · 닻의 계절 시작', 'Begin Part Four · The Season of the Anchor');
    } else if (eb) eb.textContent = T('계속 항해하기', 'Sail on');
    if (et) et.textContent = T('타이틀로', 'To title');
  }
  try { m9Save(true); } catch (e) { }
}
function m9EndingClose(toTitle) {
  const e = $('#m9end'); if (e) e.classList.add('hidden');
  m9Stage(false);
  try { m9Save(true); } catch (err) { }
  if (toTitle) { try { location.reload(); } catch (err) { } return; }
  /* 1부 완료 직후(beat == P2_START, 25)이고 2부 첫 씬을 아직 안 봤으면 → 2부 시작 */
  if (M9.beat === window.P2_START && !M9.seen['c4-1']) { p2StartPart2(); return; }
  /* 2부 완료 직후(beat == P3_START)이고 3부 첫 씬을 아직 안 봤으면 → 3부 시작 */
  if (window.P3_START && M9.beat === window.P3_START && !M9.seen['c7-1'] && typeof p3StartPart3 === 'function') { p3StartPart3(); return; }
  /* 3부 완료 직후(beat == P4_START)이고 4부 첫 씬을 아직 안 봤으면 → 4부 시작 */
  if (window.P4_START && M9.beat === window.P4_START && !M9.seen['c11-1'] && typeof p4StartPart4 === 'function') { p4StartPart4(); return; }
}
/* 1부 'end' 스텝 뒤에는 m9Ending 이 1부 카드를, 2부 마지막 'end' 뒤에는 2부 카드를 띄운다 (위 함수가 판별). */

/* ---------------- 치트·QA 확장 ---------------- */
(function p2WrapCheat() {
  if (typeof runCheat !== 'function') return;
  const _rc = runCheat;
  runCheat = function (raw) {
    const c = String(raw || '').trim();
    const m = c.match(/^(?:스토리|story)\s*(\d+)$/i);
    if (m) {
      const n = parseInt(m[1], 10) - 1;
      if (n >= window.P2_START) { p2Ensure(); p2Begin(); }
    }
    return _rc(raw);
  };
})();
(function p2QA() {
  if (typeof window === 'undefined' || !window.m9QA) return;
  const q = window.m9QA;
  const _play = q.playScene;
  q.playScene = function (n) {
    if ((n - 1) >= window.P2_START) { p2Ensure(); p2Begin(); }
    return _play(n);
  };
  q.p2 = function () {
    p2Ensure();
    return { started: P2.started, t: Object.keys(P2.t).length, owned: p2TestCount(), part: p2TestPartCount(), pub: Object.keys(P2.pub).length,
      clues: p2ClueCount(), clauses: p2ClauseCount(), distinct: p2DistinctPersons(), heg: JSON.parse(JSON.stringify(P2.heg)), news: P2.news.length };
  };
  q.ledger = function (tab) { try { p2OpenLedger(tab || 'test'); return true; } catch (e) { return String(e); } };
  q.hegemony = function () { try { p2OpenHegemony(); return true; } catch (e) { return String(e); } };
})();
