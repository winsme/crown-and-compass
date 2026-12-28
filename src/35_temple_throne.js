/* =========================================================================
   세인트 폴 대성당 · 화이트홀 알현실 — M6 (유물 감정 · 출항 축복 · 사략 면장 · 작위)
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */

/* ---------------- 룸 정의 ---------------- */
ROOMS.temple = {
  bg: 'room.temple',
  bgRect: [0, 0, 720, 960],
  map: { sx: 0, sy: 0, sc: 1, dx: 0, dy: 215 },
  walk: [[46, 318, 674, 892]],
  solid: [
    [118, 128, 344, 200],              /* 제단 단 */
    [44, 344, 156, 440],               /* 좌측 의자 */
    [266, 344, 128, 440],              /* 우측 의자 */
    [512, 250, 150, 552],              /* 감정 데스크 */
    [396, 246, 50, 96], [396, 456, 50, 92], [396, 686, 50, 92],   /* 기둥 */
    [470, 118, 206, 130],              /* 상단 캐비닛 */
    [48, 120, 70, 80], [368, 120, 60, 78],                        /* 화분 */
  ],
  door: [288, 855, 148, 60], spawn: [366, 872],
  /* 성당 인물 4명 — 주교(제단) · 감정 수사(데스크) · 기도 신도 2명. 좌표는 배경 원본 픽셀 */
  npcs: [
    { spr: 'c.cath_bishop', x: 302, y: 306, z: 2 },
    { spr: 'c.cath_friar', x: 628, y: 470, z: 2, bob: true },
    { spr: 'c.cath_prayer_m', x: 120, y: 495, z: 2 },
    { spr: 'c.cath_prayer_w', x: 318, y: 680, z: 2 },
  ],
  talks: [
    { id: 'altar', at: [290, 386], head: [290, 196], label: '기도하기' },
    { id: 'relic', at: [462, 520], head: [628, 384], label: '유물 감정' },
  ],
  flick: [[258, 176, 96, .30], [438, 176, 96, .30], [186, 96, 70, .22], [556, 96, 70, .22], [50, 470, 60, .18], [664, 470, 60, .18]],
  exit: () => SCENES.port.enter({ at: portDoor(ROOMRET.temple || 'temple') }),
};
ROOMST.temple = { x: 366, y: 884, dir: 'up', ph: 0, mv: false, near: false, nearTalk: null };

ROOMS.throne = {
  bg: 'room.throne',
  bgRect: [0, 0, 720, 960],
  map: { sx: 0, sy: 0, sc: 1, dx: 0, dy: 215 },
  walk: [[92, 300, 628, 892]],
  solid: [
    [188, 60, 344, 282],               /* 왕좌 단 */
    [24, 322, 66, 238], [630, 322, 66, 238],
    [16, 612, 60, 248], [644, 612, 60, 248],
    [232, 326, 36, 24], [434, 320, 36, 24],
    [232, 494, 36, 24], [452, 494, 36, 24], [452, 664, 36, 24],
  ],
  door: [298, 826, 124, 62], spawn: [360, 856],
  /* 알현실 인물 — 여왕(옥좌) · 체임벌린(단상) · 근위병 4명 */
  npcs: [
    { spr: 'c.throne_queen', x: 362, y: 246, z: 1.5 },                                 /* 옥좌 — 엘리자베스 여왕 (승인 도트 v2) */
    { spr: 'c.throne_chamberlain', x: 452, y: 346, z: 2, bob: true },
    { spr: 'c.throne_guard', x: 250, y: 352, z: 2 },
    { spr: 'c.throne_guard', x: 250, y: 520, z: 2 },
    { spr: 'c.throne_guard_red', x: 470, y: 520, z: 2 },
    { spr: 'c.throne_guard_red', x: 470, y: 690, z: 2 },
  ],
  talks: [{ id: 'king', at: [360, 392], head: [452, 214], label: '알현하기' }],
  flick: [[200, 168, 90, .26], [520, 168, 90, .26], [80, 720, 80, .22], [640, 720, 80, .22]],
  exit: () => SCENES.port.enter({ at: portDoor(ROOMRET.throne || 'palace') }),
};
ROOMST.throne = { x: 360, y: 856, dir: 'up', ph: 0, mv: false, near: false, nearTalk: null };

/* ---------------- 성당 씬 ---------------- */
SCENES.temple = {
  enter(opts) {
    S.mode = 'temple';
    roomEnter('temple', opts && opts.ret);
    const st = ROOMST.temple;
    if (opts && opts.ret === 'relic') { st.x = 456; st.y = 640; }
    uiMode('tavern');
    $('#hud').classList.remove('slim');
    $('#autobanner').classList.remove('show');
    templeActs();
    closeDialog();
  },
  tick(dt) {
    roomTick('temple', dt);
    const st = ROOMST.temple;
    const lbl = st.nearTalk ? (st.nearTalk.id === 'altar' ? T('기도하기', 'Pray') : T('유물 감정', 'Appraise')) : '대화하기';
    if (SCENES.temple._lbl !== lbl) { SCENES.temple._lbl = lbl; setActLabel('act', lbl); }
  },
  draw() { roomDraw('temple', performance.now() / 1000); }
};
function templeActs() {
  setActs([
    { id: 'act', kind: 'act', label: '대화하기', icon: 'compass', fn: templeInteract },
    { id: 'map', kind: 'chip', label: '지도', icon: 'chart', fn: openSeaMap },
    { id: 'menu', kind: 'chip', label: '메뉴', icon: 'chest', fn: openMenu },
    { id: 'out', kind: 'chip', label: T('나가기', 'Leave'), icon: 'chest', brass: true, fn: () => { if (typeof indoorExitNow === 'function') indoorExitNow(); } }
  ]);
}
function templeInteract() {
  const st = ROOMST.temple;
  if (!st.nearTalk) { toast(T('제단이나 감정 데스크에 가까이 가세요', 'Step closer to the altar or the appraisal desk')); return; }
  if (st.nearTalk.id === 'altar') templePrayStart();
  else templeRelics();
}
/* 기도하기 — 무릎 꿇고 기도하는 연출(48_cutscenes) 뒤에 제단 시트가 열린다 */
function templePrayStart() {
  if (typeof cutLondonTemplePray === 'function') cutLondonTemplePray(() => templeAltar());
  else templeAltar();
}

/* =========================================================================
   대성당 — 출항 축복 · 헌금 · 유물 감정
   ========================================================================= */
const M6_RELICS = [
  { id: 'astrolabe', ko: '녹슨 아스트롤라베', en: 'Tarnished astrolabe', fee: 120, value: 360,
    eff: { speed: 0.02 }, effKo: '항해 속도 +2%', effEn: '+2% sailing speed',
    clueKo: '청동 테두리에 별자리가 새겨져 있습니다.', clueEn: 'Constellations are etched around its bronze rim.' },
  { id: 'chart', ko: '젖은 해도 조각', en: 'Sodden chart fragment', fee: 120, value: 260,
    eff: { trade: 0.006 }, effKo: '교역 수수료 -0.6%p', effEn: '−0.6% trade fee',
    clueKo: '잉크가 번져 절반만 남았습니다.', clueEn: 'Half the ink has run.' },
  { id: 'reliquary', ko: '은 성물함', en: 'Silver reliquary', fee: 200, value: 640,
    eff: { bless: 1 }, effKo: '축복 지속 +1일', effEn: '+1 day of blessing',
    clueKo: '봉인이 굳게 닫혀 있습니다.', clueEn: 'The seal is tight shut.' },
  { id: 'medal', ko: '성인 메달', en: 'Saint’s medal', fee: 160, value: 420,
    eff: { gun: 0.03 }, effKo: '포격 명중 +3%', effEn: '+3% gunnery accuracy',
    clueKo: '한쪽 면이 닳아 누구인지 알 수 없습니다.', clueEn: 'One face is worn smooth.' },
  { id: 'coin', ko: '낯선 금화', en: 'Alien gold coin', fee: 180, value: 520,
    eff: { trade: 0.004, speed: 0.01 }, effKo: '교역 수수료 -0.4%p · 항해 +1%', effEn: '−0.4% trade fee · +1% sailing',
    clueKo: '글자가 이베리아 반도 것과 닮았습니다.', clueEn: 'The lettering looks Iberian.' },
  /* M7 — 유적 「뱀의 계단」 3층 제단함에서 나오는 유물 (감정 200 G · 추정 900 G) */
  { id: 'serpent_seal', ko: '뱀눈 인장', en: 'Serpent-eye seal', fee: 200, value: 900,
    eff: { trade: 0.004, gun: 0.02 }, effKo: '교역 수수료 -0.4%p · 포격 명중 +2%', effEn: '−0.4% trade fee · +2% gunnery',
    clueKo: '청동 테두리 안에서 옥빛 눈이 흔들립니다.', clueEn: 'A jade eye shifts inside its bronze rim.' },
];
const M6_RELIC_BY_ID = {};
for (const r of M6_RELICS) M6_RELIC_BY_ID[r.id] = r;
const M6_BLESS = { speed: 0.06, gun: 0.05, storm: 0.25, days: 3 };

function m6RelicList() { m6Ensure(); return S.relics; }
function m6RelicHas(id) { return m6RelicList().some(r => r.id === id && r.appraised); }
function m6RelicBonus(key) {
  m6Ensure();
  let v = 0;
  for (const r of S.relics) {
    if (!r.appraised) continue;
    const d = M6_RELIC_BY_ID[r.id];
    if (d && d.eff && d.eff[key]) v += d.eff[key];
  }
  return v;
}
function m6AddRelic(id) {
  m6Ensure();
  const d = id ? M6_RELIC_BY_ID[id] : M6_RELICS[rndi(0, M6_RELICS.length - 1)];
  if (!d) return;
  if (S.relics.length >= 8) return;
  S.relics.push({ id: d.id, appraised: false });
  try { toast(T('미감정 유물을 얻었습니다 — 대성당에서 감정하세요', 'Unidentified relic recovered — appraise it at the cathedral'), 2600); } catch (e) { }
}
/* 축복 상태 — m6DayOrd 기준 */
function m6BlessLeft() {
  m6Ensure();
  if (!S.bless) return 0;
  const ord = S.bless.ord != null ? S.bless.ord : null;
  if (ord == null) return 0;
  return Math.max(0, (S.bless.until || 0) - ord + 1 - (m6DayOrd() - ord));
}
function m6BlessOn() { return m6BlessLeft() > 0; }
function m6TakeBless() {
  m6Ensure();
  const ord = m6DayOrd();
  if (S.bless && S.bless.takenOrd === ord) return false;
  const days = M6_BLESS.days + Math.round(m6RelicBonus('bless'));
  S.bless = { ord: ord, until: ord + days - 1, takenOrd: ord, ko: true };
  S.crewLoyalty = Math.min(100, (S.crewLoyalty || 70) + 5);
  S.fame = (S.fame || 0) + 0;
  try { syncHUD(); } catch (e) { }
  return true;
}
function m6BlessSpeedBonus() { return m6BlessOn() ? M6_BLESS.speed : 0; }
function m6BlessGunBonus() { return m6BlessOn() ? M6_BLESS.gun : 0; }
function m6BlessStormMul() { return m6BlessOn() ? (1 - M6_BLESS.storm) : 1; }

function templeAltar() {
  m6Ensure();
  const taken = S.bless && S.bless.takenOrd === m6DayOrd();
  const left = m6BlessLeft();
  const b = $('#modalBody');
  b.innerHTML =
    '<div class="m6hd"><h3>' + T('세인트 폴 대성당', 'St Paul’s Cathedral') + '</h3>' +
    '<div class="m6rt">' + (left ? T('축복 ' + left + '일 남음', 'Blessing ' + left + ' day(s)') : T('축복 없음', 'No blessing')) + '</div></div>' +
    '<div class="m6sub">' + T('촛불이 길게 늘어집니다. 주교가 고개를 숙입니다.', 'Candles stretch long. The bishop bows his head.') + '</div>' +
    '<div class="m6card">' +
      '<div class="m6kv2">' +
        '<div><span>' + T('출항 축복', 'Sailing blessing') + '</span><b>' + (taken ? T('오늘 받음', 'Received today') : T('받을 수 있음', 'Available')) + '</b></div>' +
        '<div><span>' + T('지속', 'Lasts') + '</span><b>' + M6_BLESS.days + T('일', ' days') + '</b></div>' +
      '</div>' +
      '<div class="m6perk">' + T('항해 속도 +6% · 전투 명중 +5% · 폭풍 피해 -25% · 선원 충성 +5', '+6% sailing speed · +5% gunnery · −25% storm damage · +5 crew loyalty') + '</div>' +
    '</div>' +
    '<div class="m6card">' +
      '<div class="m6kv2">' +
        '<div><span>' + T('헌금', 'Offering') + '</span><b>200 G</b></div>' +
        '<div><span>' + T('효과', 'Effect') + '</span><b>' + T('악명 -3 · 왕실 +1', 'notoriety −3 · royal +1') + '</b></div>' +
      '</div>' +
      '<div class="m6perk">' + T('소액 헌금으로 악명을 조금 씻고 왕실 평판을 쌓습니다.', 'A small offering washes off some notoriety and earns royal regard.') + '</div>' +
    '</div>' +
    '<div class="m6note">' + T('축복은 하루 한 번입니다. 유물 감정은 오른쪽 데스크에서 합니다.', 'One blessing a day. Appraisals are at the desk to the right.') + '</div>' +
    '<div class="m6btns" id="m6btns"></div>';
  const bb = $('#m6btns');
  m6Btn(bb, taken ? T('오늘의 축복은 이미 받았습니다', 'Blessing already received today')
    : T('출항 축복 받기', 'Receive the blessing'), () => {
      if (taken) { toast(T('오늘은 이미 축복을 받았습니다', 'You already took today’s blessing')); return; }
      closeSheet();
      const apply = () => {
        if (!m6TakeBless()) { toast(T('오늘은 이미 축복을 받았습니다', 'You already took today’s blessing')); templeAltar(); return; }
        toast(T('출항 축복 — 3일간 항해 +6% · 명중 +5% · 폭풍 -25%', 'Blessing — 3 days: +6% speed · +5% gunnery · −25% storm'), 3200);
        templeAltar();
      };
      if (typeof cutLondonTemplePray === 'function') cutLondonTemplePray(apply);
      else apply();
    }, taken ? 'ghost' : 'primary');
  m6Btn(bb, T('헌금 200 G', 'Offering 200 G'), () => {
    if (S.gold < 200) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
    S.gold -= 200;
    S.notoriety = clamp((S.notoriety || 0) - 3, 0, 100);
    m6AddRoyal(1); m6AddFame(1);
    syncHUD();
    toast(T('헌금했습니다 — 악명 -3 · 왕실 평판 +1', 'Offered — notoriety −3 · royal +1'), 2400);
    templeAltar();
  }, 'ghost');
  m6Btn(bb, T('유물 감정', 'Appraise relics'), () => templeRelics(), 'ghost');
  m6Btn(bb, T('나가기', 'Close'), () => { closeSheet(); templeActs(); }, 'ghost');
  $('#modal').classList.remove('hidden');
}
function templeRelics() {
  m6Ensure();
  const list = S.relics;
  let h = '<div class="m6hd"><h3>' + T('유물 감정 · 성당 서기', 'Relic appraisal · cathedral clerk') + '</h3>' +
    '<div class="m6rt">' + T('미감정 ' + list.filter(r => !r.appraised).length + '점', list.filter(r => !r.appraised).length + ' unidentified') + '</div></div>' +
    '<div class="m6sub">' + T('수사가 돋보기를 든다. “값을 매기려면 감정비가 듭니다.”', 'The friar lifts his loupe. “Appraisal costs coin, captain.”') + '</div>';
  if (!list.length) {
    h += '<div class="m6note">' + T('감정할 유물이 없습니다. 해전의 전리품이나 표류물에서 나온 물건을 가져오세요.', 'Nothing to appraise. Bring relics from battle plunder or drifting wrecks.') + '</div>';
  } else {
    for (const r of list) {
      const d = M6_RELIC_BY_ID[r.id];
      if (!d) continue;
      h += '<div class="m6item relic' + (r.appraised ? ' owned' : '') + '">' +
        '<div class="m6relicpic">' + (r.appraised
          ? (d.id === 'serpent_seal' && typeof ASSETS !== 'undefined' && ASSETS.char && ASSETS.char.m7_relic_eye
            ? '<img src="' + ASSETS.char.m7_relic_eye + '" alt="">' : '◈')
          : '?') + '</div>' +
        '<div class="m6main"><div class="m6nm">' + (r.appraised ? T(d.ko, d.en) : T('미감정 유물', 'Unidentified relic')) +
          '<span class="m6tag">' + (r.appraised ? T('감정됨', 'Appraised') : T('감정 필요', 'Needs appraisal')) + '</span></div>' +
          '<div class="m6st">' + (r.appraised
            ? T('가치 ' + num(d.value) + ' G · ' + d.effKo, 'worth ' + num(d.value) + ' G · ' + d.effEn)
            : T(d.clueKo, d.clueEn)) + '</div>' +
          (r.appraised ? '<div class="m6perk">' + T(d.effKo, d.effEn) + '</div>' : '') +
        '</div>' +
        '<div class="m6side">' + (r.appraised
          ? '<button class="m6go" data-offer="' + d.id + '">' + T('봉헌', 'Offer') + '</button>'
          : '<div class="m6fee">' + T('감정비', 'fee') + '<b>' + num(d.fee) + ' G</b></div><button class="m6go" data-appraise="' + d.id + '">' + T('감정', 'Appraise') + '</button>') +
        '</div></div>';
    }
  }
  h += '<div class="m6btns" id="m6btns"></div>';
  $('#modalBody').innerHTML = h;
  const bb = $('#m6btns');
  m6Btn(bb, T('제단으로', 'To the altar'), () => templeAltar(), 'ghost');
  m6Btn(bb, T('나가기', 'Close'), () => { closeSheet(); templeActs(); }, 'ghost');
  document.querySelectorAll('#modalBody [data-appraise]').forEach(el => el.onclick = () => {
    const d = M6_RELIC_BY_ID[el.dataset.appraise];
    if (!d) return;
    if (S.gold < d.fee) { toast(T('감정비가 모자랍니다 — ' + num(d.fee) + ' G', 'Not enough gold for the fee — ' + num(d.fee) + ' G')); return; }
    S.gold -= d.fee;
    const rec = S.relics.find(x => x.id === d.id && !x.appraised);
    if (rec) rec.appraised = true;
    syncHUD();
    toast(T('감정 완료 — ' + d.ko + ' · ' + d.effKo, 'Appraised — ' + d.en + ' · ' + d.effEn), 3200);
    templeRelics();
  });
  document.querySelectorAll('#modalBody [data-offer]').forEach(el => el.onclick = () => {
    const d = M6_RELIC_BY_ID[el.dataset.offer];
    if (!d) return;
    S.relics = S.relics.filter(x => !(x.id === d.id && x.appraised));
    S.gold += d.value; try { if (typeof goldWhy === 'function') goldWhy('성당 봉헌', 'cathedral offering'); } catch (e) { } m6AddFame(1); m6AddRoyal(1); syncHUD();
    toast(T('성당에 봉헌했습니다 — ' + num(d.value) + ' G · 명성 +1', 'Offered to the cathedral — ' + num(d.value) + ' G · fame +1'), 2600);
    templeRelics();
  });
  $('#modal').classList.remove('hidden');
}
/* 옛 호출부 호환 — 길드로 연결 */
function templeGuild() { m6GuildOpen('crew'); }

/* ---------------- 화이트홀 알현실 ---------------- */
SCENES.throne = {
  enter(opts) {
    if (!lonZ4Open()) {
      SCENES.port.enter({ at: portDoor('palace') });
      toast(T('오늘 알현은 끝났습니다 — 낮에 다시 오십시오', 'Today’s audience is over — return by daylight'));
      return;
    }
    S.mode = 'throne';
    roomEnter('throne', opts && opts.ret);
    uiMode('tavern');
    $('#hud').classList.remove('slim');
    $('#autobanner').classList.remove('show');
    throneActs();
    closeDialog();
    if (!S.flags.audienceSeen) {
      S.flags.audienceSeen = 1;
      setTimeout(() => say('윌리엄 윈덤', T('호크 선장이오. 왕실 알현실에 온 것을 환영하오. 용건을 말하시오.',
        'Captain Hawk. Welcome to the royal presence chamber. State your business.'), [
        { label: T('알현하기', 'Attend audience'), icon: null, fn: throneAudienceStart },
        { label: '나가기', icon: null, fn: closeDialog }], T('궁정 서기', 'Court secretary')), 700);
    }
  },
  tick(dt) { roomTick('throne', dt); },
  draw() { roomDraw('throne', performance.now() / 1000); }
};
function throneActs() {
  setActs([
    { id: 'act', kind: 'act', label: '알현하기', icon: 'compass', fn: throneAudienceStart },
    { id: 'map', kind: 'chip', label: '지도', icon: 'chart', fn: openSeaMap },
    { id: 'menu', kind: 'chip', label: '메뉴', icon: 'chest', fn: openMenu },
    { id: 'out', kind: 'chip', label: T('나가기', 'Leave'), icon: 'chest', brass: true, fn: () => { if (typeof indoorExitNow === 'function') indoorExitNow(); } }
  ]);
}
/* 알현하기 — 한쪽 무릎 꿇고 예를 갖춘 뒤(48_cutscenes) 알현 대사·시트로 이어진다 */
function throneAudienceStart() {
  if (typeof cutLondonAudience === 'function') cutLondonAudience(() => throneTalk());
  else throneTalk();
}
function throneTalk() {
  const opts = [
    { label: T('여왕 폐하께 알현한다', 'Attend the Queen'), icon: null, fn: () => { closeDialog(); openAudience(); } },
    { label: T('국왕께 인사드린다', 'Greet the sovereign'), icon: null, fn: () => say(T('엘리자베스 여왕', 'Queen Elizabeth'),
        T('바다 너머의 소문이 이 홀까지 닿는구나. 호크의 이름은 아버지 때부터 알고 있었다.',
          'Word from beyond the sea reaches this hall. The Hawks have been known to me since your father’s day.'),
        [{ label: T('물러난다', 'Step back'), icon: null, fn: throneTalk }], T('잉글랜드 여왕', 'Queen of England')) },
    { label: T('애쉬포드 경과 이야기한다', 'Speak with Lord Ashford'), icon: null, fn: () => say(T('애쉬포드 경', 'Lord Ashford'),
        T('호크… 그 이름의 배가 템스에 정박해 있다더군. 우리는 곧 다시 만나게 될 거야.',
          'Hawk… a ship of that name lies at anchor in the Thames. We will meet again soon.'),
        [{ label: T('물러난다', 'Step back'), icon: null, fn: throneTalk }], T('왕실 사략선 선장', 'Captain of a royal privateer')) },
    { label: T('닫기', 'Close'), icon: null, fn: closeDialog },
  ];
  say('윌리엄 윈덤', m6MarqueState() === 'granted'
    ? T('면장은 이미 그대의 손에 있소. 바다에서 이름을 남기시오.', 'The letter is already in your hand. Make your name at sea.')
    : T('용건을 말하시오, 호크 선장.', 'State your business, Captain Hawk.'), opts, T('궁정 서기', 'Court secretary'));
}

/* ---- 알현 시트 : 여왕 흉상 · 사략 면장 봉랍 · 작위 게이지 ---- */
function openAudience() {
  m6Ensure();
  const st = m6MarqueState();
  const fam = m6Fame(), roy = m6Royal();
  const nt = m6NextTitle();
  const prog = m6TitleProgress();
  const cameo = (typeof ASSETS !== 'undefined' && ASSETS.char && ASSETS.char.queen_cameo) ? ASSETS.char.queen_cameo : '';
  const sealCls = st === 'granted' ? 'ok' : st === 'revoked' ? 'rev' : st === 'warned' ? 'warn' : 'none';
  const sealTxt = st === 'granted' ? T('발급됨', 'Granted') : st === 'revoked' ? T('박탈됨', 'Revoked')
    : st === 'warned' ? T('경고', 'Warned') : st === 'deposit' ? T('보증금 예치됨', 'Deposit paid') : T('미발급', 'Not issued');
  const canGrant = st !== 'granted' && st !== 'warned' && fam >= M6_MARQUE.fame && roy >= M6_MARQUE.royal && (S.marque || S.gold >= M6_MARQUE.deposit);
  let h =
    '<div class="m6hd"><h3>' + T('화이트홀 궁전 · 알현실', 'Whitehall Palace · Presence chamber') + '</h3></div>' +
    '<div class="m6aud">' +
      '<div class="m6cameoWrap"><div class="m6cameoPic"><img src="' + cameo + '" alt="' + T('엘리자베스 여왕 초상', 'Portrait of Queen Elizabeth') + '"></div></div>' +
      '<div class="m6qname">' + T('엘리자베스 여왕', 'Queen Elizabeth') + '</div>' +
      '<div class="m6qrole">' + T('잉글랜드 여왕', 'Queen of England') + '</div>' +
      '<div class="m6meters">' +
        '<div class="m6mt"><span>' + T('왕실 평판', 'Royal') + '</span><b>' + roy + '</b></div>' +
        '<div class="m6mt"><span>' + T('명성', 'Fame') + '</span><b>' + fam + '</b></div>' +
        '<div class="m6mt"><span>' + T('작위', 'Rank') + '</span><b>' + m6TitleName() + '</b></div>' +
      '</div>' +
    '</div>' +
    '<div class="m6marque">' +
      '<div class="m6mtext"><div class="m6mname">' + T('사략 면장', 'Letter of marque') + '<span class="m6men">Letters of Marque</span></div>' +
      '<div class="m6mrule"></div>' +
      '<div class="m6mcond">' + T('보증금 500 G · 명성 20 · 평판 10', 'Deposit 500 G · fame 20 · standing 10') + '</div>' +
      '<div class="m6mstate ' + sealCls + '">' + sealTxt + '</div></div>' +
      '<div class="m6seal ' + sealCls + '"><span>⚓</span></div>' +
    '</div>' +
    '<div class="m6gauge">' +
      '<div class="m6glabel"><span>' + T('작위 · ', 'Rank · ') + '<b>' + m6TitleName() + '</b></span>' +
      '<span>' + T('명성 ', 'fame ') + fam + ' / ' + (nt ? nt.fame : fam) + '</span></div>' +
      '<div class="m6gbar"><i style="width:' + Math.round(prog.frac * 100) + '%"></i>' +
        '<em></em><em></em></div>' +
      '<div class="m6gfoot">' +
        '<span>' + (nt ? T('다음 서임 · ' + nt.ko, 'Next rank · ' + nt.en) : T('최고 작위입니다', 'Highest rank held')) + '</span>' +
        '<span>' + (nt ? T('서임비 ' + num(nt.fee) + ' G', 'fee ' + num(nt.fee) + ' G') : '—') + '</span>' +
        '<span>' + T('왕실 평판 ' + roy + ' / ' + (nt ? nt.royal : roy), 'royal ' + roy + ' / ' + (nt ? nt.royal : roy)) + '</span>' +
        '<span>' + T('명성 ' + fam + ' / ' + (nt ? nt.fame : fam), 'fame ' + fam + ' / ' + (nt ? nt.fame : fam)) + '</span>' +
      '</div>' +
    '</div>' +
    '<div class="m6decree">' + T('왕실 칙령 — ', 'Royal decree — ') + T(M6_TITLES[clamp(S.decree || 0, 0, 3)].decree, M6_DECREE_EN[clamp(S.decree || 0, 0, 3)]) + '</div>' +
    '<div class="m6warn">' + T('동맹국·자국 상선을 나포하면 면장이 박탈됩니다. 경고 뒤 또 나포하면 실제로 회수됩니다.',
      'Taking a friendly ship forfeits the letter — first a warning, then it is revoked for good.') + '</div>' +
    /* 1.1.21 — 거상의 길: 자유 항해에서 런던 알현실의 왕실 독점 칙허장 매입(해금 시) */
    ((typeof freeCharterBankHTML === 'function') ? freeCharterBankHTML() : '') +
    '<div class="m6btns" id="m6btns"></div>';
  $('#modalBody').innerHTML = h;
  const bb = $('#m6btns');
  m6Btn(bb, st === 'granted' ? T('면장 발급 완료', 'Letter granted')
    : (S.marque ? T('사략 면장 발급', 'Issue the letter') : T('칙령을 받는다 (500 G)', 'Warrant — deposit 500 G')),
    () => grantMarque(), canGrant ? 'primary' : 'ghost');
  m6Btn(bb, nt ? T('작위 청원 · ' + nt.ko, 'Petition · ' + nt.en) : T('작위 청원', 'Petition'), () => {
    if (!m6PromoteTitle()) { openAudience(); return; }
    const t = m6Title();
    toast(T('서임 — ' + t.ko + ' · 칙령: ' + t.decree, 'Created ' + t.en + ' · decree: ' + m6DecreeEn()), 4000);
    openAudience();
  }, 'ghost');
  m6Btn(bb, T('물러난다', 'Step back'), () => { closeSheet(); throneActs(); }, 'ghost');
  $('#modal').classList.remove('hidden');
  /* 1.1.21 — 알현실 안의 칙허장 바로가기 버튼 연결 */
  try { if (typeof freeCharterBind === 'function') freeCharterBind(document.querySelector('#modalBody')); } catch (e) { }
}
const M6_DECREE_EN = [
  'Freedom of navigation and trade is granted.',
  'Passage dues at Thames and Plymouth are halved.',
  'Privateering prizes pay fifteen per cent more.',
  'One more ship may sail under your flag.',
];
function m6DecreeEn() { return M6_DECREE_EN[clamp(S.decree || 0, 0, 3)]; }
function grantMarque() {
  m6Ensure();
  const st = m6MarqueState();
  if (st === 'granted') { toast(T('이미 발급되었습니다', 'Already granted')); return; }
  if (st === 'warned') { toast(T('경고 상태입니다 — 자국 상선을 더 나포하지 마십시오', 'You are under warning — do not take another friendly ship')); return; }
  if (m6Fame() < M6_MARQUE.fame) { toast(T('명성이 모자랍니다 — ' + M6_MARQUE.fame + ' 필요', 'Fame short — ' + M6_MARQUE.fame + ' needed')); return; }
  if (m6Royal() < M6_MARQUE.royal) { toast(T('왕실 평판이 모자랍니다 — ' + M6_MARQUE.royal + ' 필요', 'Royal standing short — ' + M6_MARQUE.royal + ' needed')); return; }
  if (!S.marque) {
    if (S.gold < M6_MARQUE.deposit) { toast(T('보증금이 모자랍니다 — ' + num(M6_MARQUE.deposit) + ' G', 'Not enough for the deposit — ' + num(M6_MARQUE.deposit) + ' G')); return; }
    S.gold -= M6_MARQUE.deposit;
    S.marque = true;
  }
  S.marque = 'granted';
  S.flags.letter = 1;
  m6AddRoyal(6); m6AddFame(3);
  syncHUD();
  closeSheet();
  say(T('엘리자베스 여왕', 'Queen Elizabeth'),
    T('호크 선장. 이제 그대의 포는 잉글랜드의 이름으로 쏠 수 있다. 스페인과 프랑스의 배를 가져오라.',
      'Captain Hawk. Your guns may now speak in England’s name. Bring me Spanish and French ships.'),
    [{ label: T('충성을 맹세합니다', 'I pledge my loyalty'), icon: null, fn: () => {
        closeDialog();
        toast(T('사략 면장 획득 — 왕실 평판 +6 · 적국·해적 나포 합법 · 보상 +25%', 'Letter of marque — royal +6 · enemy prizes lawful · +25% reward'), 3800);
        throneActs();
      } }], T('잉글랜드 여왕', 'Queen of England'));
}
