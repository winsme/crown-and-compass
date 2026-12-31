/* ---- tavern — 몰리 페어윈 · 주모 대화 + M6 테이블(블랙잭·주사위·소문·선원) ---- */
/* =========================================================================
   M6 여관 — 런던 「닻과 청어」(몰리 페어윈) · 플리머스 「소금과 그물」(주모)
   · 블랙잭: 베팅 → 배분 → 히트/스탠드/더블 → 딜러 17 스탠드 · 블랙잭 2.5배 · 하루 3판
   · 항해사 주사위: 상대와 3주사위 승부(트리플·스트레이트·페어) · 큰 주사위
   · 소문: 하루 1건 · 숨겨진 항로·현상범·선원 소문 / 선원 모집
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

const TAVX = { where: 'london', tab: 'bj', from: 'talk' };
function tavCtx() {
  if (TAVX.where === 'plymouth') {
    return { where: 'plymouth', host: '주모', hostEn: 'the keeper', house: '「소금과 그물」', houseEn: 'The Salt & Net' };
  }
  return { where: 'london', host: '몰리 페어윈', hostEn: 'Molly Fairwyn', house: '「닻과 청어」', houseEn: 'The Anchor & Herring' };
}
function tavernSetActs() {
  setActs([
    /* 1.1.29 (#57) — 자유 항해에서는 접객원(넬) 앞에서 대화하기가 넬에게 닿는다 */
    { id: 'act', kind: 'act', label: '대화하기', icon: 'compass', fn: () => {
        const st = (typeof ROOMST !== 'undefined') ? ROOMST.tavern : null;
        if (st && st.nearTalk && st.nearTalk.id === 'hostess' && st.nearTalk.pid) { if (typeof hostessTalk === 'function') hostessTalk(st.nearTalk.pid); return; }
        if (TAV.near) mollyTalk(); else toast(T('주인에게 가까이 가세요', 'Step closer to the keeper'));
      } },
    { id: 'out', kind: 'chip', label: '나가기', icon: 'chest', brass: true, fn: () => fadeTo(() => SCENES.port.enter({ at: portDoor('tavern') })) },
    { id: 'menu', kind: 'chip', label: '메뉴', icon: 'chest', fn: openMenu },
  ]);
}
/* 런던 몰리 */
function mollyTalk() {
  TAVX.where = 'london';
  const hi = S.molly === 0
    ? T('어서 와요, 선장님. 바람이 좋은 날은 손님도 많아서 좋아요.', 'Come in, Captain. A good wind brings good company.')
    : T('또 오셨네요, 호크 선장. 오늘은 테이블에 앉으시겠어요?', 'Back again, Captain Hawk. Will you take a seat at the table?');
  say('몰리 페어윈', hi, [
    { label: T('테이블에 앉는다 — 블랙잭 · 주사위', 'Sit at the table — blackjack · dice'), icon: 'dice', fn: () => { closeDialog(); tavOpen('bj', 'talk'); } },
    { label: T('소문을 듣는다', 'Ask for the news'), icon: 'chart', fn: () => { closeDialog(); tavOpen('rumor', 'talk'); } },
    { label: T('선원을 구한다', 'Look for hands'), icon: 'swords', fn: () => { closeDialog(); tavOpen('crew', 'talk'); } },
    { label: T('현상수배 수배서를 본다', 'Read the wanted posters'), icon: 'chart', fn: () => { closeDialog(); if (typeof openBountyBoard === 'function') openBountyBoard(); } },
    { label: T('🙏 기도하기', '🙏 Pray'), icon: null, fn: () => { closeDialog(); if (typeof cutInnPray === 'function') cutInnPray(S.mode); } },
    { label: T('닫기', 'Close'), fn: closeDialog },
  ], T('여관 간판 아가씨 · 호감도 ', 'Innkeeper · fondness ') + S.molly);
}
const RUMORS = [
  { ko: '「붉은 갈고리」라 불리는 해적선이 서쪽 바다를 맴돈다고 해요. 사슬탄을 아껴 두세요. 돛이 찢기면 도망도 못 하니까요.', en: 'A pirate brig called Red Hook prowls the western sea. Keep chain shot ready — torn sails leave you no way out.', f: () => { S.flags.pirate = true; } },
  { ko: '안개 너머에 지도에 없는 항구가 하나 있대요. 이름도 없고, 세관도 없다고요. 선장님 나침반이면 찾을 수 있을 거예요.', en: 'Beyond the fog lies a harbour no chart names — no name, no customs. Your compass may find it.', f: () => { S.flags.hiddenPort = true; } },
  { ko: '항만 관리인 그레고리… 그 사람 앞에서는 빚 이야기를 꺼내지 마세요. 서랍에 뭐가 들었는지 아는 사람은 저뿐이니까.', en: 'Harbour master Gregory — never mention debts in front of him. I am the only one who knows what is in his drawer.', f: () => { } },
  { ko: '조선소의 늙은 목수는 밤에만 배를 고쳐요. 낮에 가면 값이 두 배, 밤에 가면 반값이래요.', en: 'The old shipwright only works at night. By day he charges double; after dark, half.', f: () => { S.flags.nightShipwright = true; } },
  { ko: '리본 상회의 회계사가 요즘 서류를 뒤적인다더군요. 길드 계약금을 흥정할 수 있을지도 몰라요.', en: 'The counting-house clerk has been digging through ledgers. You might haggle a guild fee down.', f: () => { tavTipCompanion(); } },
  { ko: '해군이 템스 어귀에 순찰대를 늘렸어요. 악명이 높으면 사략 면장이 있어도 검문을 당한다고요.', en: 'The Navy has added patrols at the Thames mouth. A loud reputation draws them even with a letter of marque.', f: () => { } },
];
function tavTipCompanion() {
  if (typeof M6_COMPS === 'undefined' || !M6_COMPS.length) return;
  /* 1.1.19 — 스토리 모드의 마틴 홀은 길드 영입 대상이 아니고, 이미 탑승한 동료의 계약금 소문도 띄우지 않는다 */
  const _storyMode = !(typeof S !== 'undefined' && S && S.gameMode === 'free');
  const pool = M6_COMPS.filter(c => !(c.id === 'martin' && _storyMode) && !(typeof m6CompHired === 'function' && m6CompHired(c.id)));
  if (!pool.length) return;
  const c = pool[rndi(0, pool.length - 1)];
  S.tav.tip = { id: c.id, disc: 0.15 };
  toast(T('소문 — ' + c.name + '의 계약금을 15% 깎을 수 있습니다', 'Rumour — ' + c.en + '’s fee can be cut 15%'), 3000);
}
function mollyRumor() { tavOpen('rumor', 'talk'); }
function mollyRecruit() {
  say('몰리 페어윈', T('마틴 홀이 아직 이 항구에 있어요. 플리머스에서 온 일등항해사인데, 자네 같은 선장을 기다린다더군요.',
    'Martin Hall is still in port — a first mate from Plymouth, waiting for a captain like you.'),
  [
    { label: T('길드에서 만나 본다', 'Meet him at the guild'), icon: 'swords', fn: () => { closeDialog(); tavOpen('crew', 'talk'); } },
    { label: T('돌아가기', 'Back'), fn: mollyTalk },
  ], T('여관 간판 아가씨 · 호감도 ', 'Innkeeper · fondness ') + S.molly);
}

/* =========================================================================
   테이블 시트 — 탭
   ========================================================================= */
function tavOpen(tab, from) {
  TAVX.tab = tab || TAVX.tab;
  if (from) TAVX.from = from;
  const cx = tavCtx();
  const b = $('#modalBody');
  b.innerHTML =
    '<div class="m6hd"><h3>' + T(cx.house + ' · 테이블', cx.houseEn + ' · the table') + '</h3>' +
    '<div class="m6rt">' + T('블랙잭 ' + tavPlaysLeft('bj') + '/3<br>주사위 ' + tavPlaysLeft('dice') + '/3',
      'Blackjack ' + tavPlaysLeft('bj') + '/3<br>Dice ' + tavPlaysLeft('dice') + '/3') + '</div></div>' +
    '<div class="m6sub">' + T(cx.host + '가 카드를 섞고 주사위를 닦습니다.', cx.hostEn + ' shuffles the cards and wipes the dice.') + '</div>' +
    m6TabBar([{ id: 'bj', ko: '블랙잭', en: 'Blackjack' },
              { id: 'dice', ko: '주사위', en: 'Dice' },
              { id: 'rumor', ko: '소문', en: 'News' },
              { id: 'crew', ko: '선원', en: 'Crew' }], TAVX.tab) +
    '<div class="m6body">' +
      (TAVX.tab === 'bj' ? bjBodyHTML() : TAVX.tab === 'dice' ? diceBodyHTML() :
       TAVX.tab === 'rumor' ? tavRumorHTML() : tavCrewHTML()) +
    '</div>' +
    '<div class="m6btns" id="m6btns"></div>';
  const bb = $('#m6btns');
  m6Btn(bb, T('일어난다', 'Leave the table'), () => { closeSheet(); if (TAVX.from === 'talk') mollyTalk(); }, 'ghost');
  wireTabs(id => tavOpen(id));
  bjWire();
  diceWire();
  tavWireOthers();
  $('#modal').classList.remove('hidden');
}
function tavPlaysLeft(kind) { m6Ensure(); if (S.tav.ord !== m6DayOrd()) return 3; return Math.max(0, 3 - (S.tav[kind] || 0)); }
function tavUsePlay(kind) {
  m6Ensure();
  if (S.tav.ord !== m6DayOrd()) { S.tav.ord = m6DayOrd(); S.tav.bj = 0; S.tav.dice = 0; S.tav.rumor = -1; }
  S.tav[kind] = (S.tav[kind] || 0) + 1;
}

/* ---------------- 소문 탭 ---------------- */
function tavRumorHTML() {
  const used = S.tav.ord === m6DayOrd() && S.tav.rumor === m6DayOrd();
  const cx = tavCtx();
  const shown = (S.rumors || []).slice(-3);
  return '<div class="m6host">' + m6Portrait(cx.where === 'plymouth' ? 'npc_tavern_keeper' : 'ws_woman') +
    '<div class="m6hostmain"><div class="m6nm">' + T(cx.host, cx.hostEn) + '<span class="m6tag">' + T('여관 주인', 'Innkeeper') + '</span></div>' +
    '<div class="m6st">' + T('호감도 ', 'fondness ') + '<b>' + S.molly + '</b> · ' + T('오늘의 소문 ', 'today’s news ') + (used ? T('들음', 'heard') : T('남음', 'open')) + '</div></div></div>' +
    '<div class="m6note">' + T('소문은 하루에 한 번 들을 수 있고, 실제로 항로·현상범·계약금 정보가 열립니다.', 'One rumour a day — and it opens real routes, outlaws or contract fees.') + '</div>' +
    (shown.length ? shown.map(r => '<div class="m6rumor">“' + r + '”</div>').join('') : '') +
    '<div class="m6qbtns">' + (used
      ? '<span class="m6qstate">' + T('오늘 소문은 다 들었습니다 — 내일 다시', 'All the news for today — come back tomorrow') + '</span>'
      : '<button class="m6go on" data-rumor="1">' + T('소문 듣기', 'Hear the news') + '</button>') + '</div>';
}
function tavRumorTake() {
  m6Ensure();
  if (S.tav.ord === m6DayOrd() && S.tav.rumor === m6DayOrd()) { toast(T('오늘은 이미 들었습니다', 'You already heard today’s news')); return; }
  S.tav.ord = m6DayOrd(); S.tav.rumor = m6DayOrd();
  const r = RUMORS[rndi(0, RUMORS.length - 1)];
  try { r.f(); } catch (e) { }
  S.molly = (S.molly || 0) + 1;
  if (!Array.isArray(S.rumors)) S.rumors = [];
  S.rumors.push(T(r.ko, r.en));
  toast(T('소문을 기록했습니다 · 호감도 +1', 'News noted · fondness +1'), 2000);
  tavOpen('rumor');
}
/* ---------------- 선원 탭 ---------------- */
function tavCrewHTML() {
  const max = (typeof m5CrewMax === 'function') ? m5CrewMax() : 40;
  const cur = Math.min(max, Math.round(S.crew == null ? max : S.crew));
  const miss = Math.max(0, max - cur);
  const cost = Math.max(24, miss * 6);
  const tip = S.tav.tip;
  const tipComp = tip && M6_COMP_BY_ID[tip.id];
  let h = '<div class="m6kv2">' +
    '<div><span>' + T('선원', 'Crew') + '</span><b>' + cur + ' / ' + max + '</b></div>' +
    '<div><span>' + T('탑승 동료', 'Officers') + '</span><b>' + m6AboardCount() + '/' + ((typeof m6AboardCap === 'function') ? m6AboardCap() : 2) + T('명', '') + '</b></div>' +
    '</div>';
  h += '<div class="m6note">' + T('잃은 선원은 여기서 채웁니다. 해전·나포로 갑판이 비면 배가 느려집니다.', 'Replace lost hands here — an empty deck slows the ship.') + '</div>';
  h += '<div class="m6item"><div class="m6main"><div class="m6nm">' + T('선원 모집', 'Recruit hands') + '</div>' +
    '<div class="m6st">' + (miss ? T('빈자리 ' + miss + '명', miss + ' berths open') : T('정원이 찼습니다', 'Full complement')) + '</div></div>' +
    '<div class="m6side"><div class="m6fee">' + T('값', 'cost') + '<b>' + num(cost) + ' G</b></div>' +
    '<button class="m6go' + (miss ? '' : ' dis') + '" data-recruit="1">' + T('고용', 'Hire') + '</button></div></div>';
  if (tipComp) {
    h += '<div class="m6item tip"><div class="m6main"><div class="m6nm">' + T(tipComp.name, tipComp.en) + '<span class="m6tag">' + T(tipComp.role, tipComp.roleEn) + '</span></div>' +
      '<div class="m6st">' + T('길드 계약금 -15% 소문', 'guild fee −15% rumour') + '</div>' +
      '<div class="m6perk">' + T(tipComp.perk, tipComp.perkEn) + '</div></div>' +
      '<div class="m6side"><button class="m6go" data-toguild="1">' + T('길드로', 'Guild') + '</button></div></div>';
  }
  h += '<div class="m6qbtns"><button class="m6go" data-rumor2="1">' + T('술 한 잔 사고 이야기 듣기 (20 G)', 'Buy a round and listen (20 G)') + '</button></div>';
  return h;
}
function tavWireOthers() {
  const q = sel => document.querySelectorAll('#modalBody ' + sel);
  q('[data-rumor]').forEach(el => el.onclick = () => tavRumorTake());
  q('[data-rumor2]').forEach(el => el.onclick = () => {
    if (S.gold < 20) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
    S.gold -= 20; S.molly = (S.molly || 0) + 1; syncHUD();
    toast(T('한 잔 걸쳤습니다 · 호감도 +1', 'A round bought · fondness +1'), 1800);
    tavRumorTake();
  });
  q('[data-recruit]').forEach(el => el.onclick = () => tavRecruitCrew());
  q('[data-toguild]').forEach(el => el.onclick = () => { closeSheet(); m6GuildOpen('crew'); });
}
function tavRecruitCrew() {
  const max = (typeof m5CrewMax === 'function') ? m5CrewMax() : 40;
  const cur = Math.min(max, Math.round(S.crew == null ? max : S.crew));
  const miss = Math.max(0, max - cur);
  if (!miss) { toast(T('선원이 이미 가득합니다', 'Crew already full')); return; }
  const cost = Math.max(24, miss * 6);
  if (S.gold < cost) { toast(T('금화가 부족합니다 — ' + num(cost) + ' G', 'Not enough gold — ' + num(cost) + ' G')); return; }
  S.gold -= cost; S.crew = max; syncHUD();
  toast(T('선원 ' + miss + '명 고용 — ' + num(cost) + ' G', 'Recruited ' + miss + ' hands — ' + num(cost) + ' G'), 2200);
  tavOpen('crew');
}
