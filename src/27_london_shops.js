/* =========================================================================
   19 — 런던 새 상점 3곳 : ☕ 커피하우스(Z2) · 🧥 양복점(Z3) · 🧭 항해용품점(Z1)
   · 실내 배경 720×960 (런던 v4 rooms webp) · 좌표는 배경 원본 픽셀
   · 기존 8개 실내(rooms_v3)와 같은 좌표계: map{dx:0,dy:215} — 상단 HUD 아래에서 시작
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

const SHOPS = {
  /* ── Z2 · 커피하우스 — 정보상의 소문 ── */
  coffeehouse: {
    name: '커피하우스', en: 'COFFEE HOUSE',
    npc: '커피하우스 주인 엘리엇', npcEn: 'Elliott, coffee-house keeper',
    walk: [[40, 295, 680, 795], [235, 778, 525, 875]],
    solid: [[25, 185, 670, 125],            /* 마호가니 카운터 */
            [55, 10, 190, 180],             /* 로스팅 가마 */
            [75, 275, 260, 292],            /* 긴 공용 테이블 */
            [440, 305, 190, 148],           /* 둥근 테이블 (위) */
            [435, 515, 200, 178],           /* 둥근 테이블 (아래) */
            [30, 285, 40, 278],             /* 왼쪽 벤치 */
            [365, 275, 55, 288],            /* 오른쪽 벤치 */
            [645, 330, 45, 90]],
    door: [290, 820, 175, 118], spawn: [380, 800],
    npcs: [{ spr: 'c.npc_coffeehouse', x: 390, y: 196, z: 1.95, bob: true }],
    talks: [{ id: 'coffee', at: [390, 356], head: [390, 120], label: '대화하기' }],
    flick: [[70, 120, 74, .22], [520, 120, 64, .20], [150, 862, 62, .18], [620, 862, 62, .18]]
  },
  /* ── Z3 · 양복점 — 예복(궁정 평판) ── */
  tailor: {
    name: '양복점', en: 'TAILOR',
    npc: '재단사 하웰', npcEn: 'Howell the tailor',
    walk: [[30, 415, 690, 803], [250, 778, 510, 875]],
    solid: [[15, 30, 240, 158],             /* 원단 선반 */
            [285, 40, 190, 148],            /* 마네킹 3구 */
            [450, 50, 82, 198],             /* 전신 거울 */
            [140, 218, 240, 168],           /* 재단 테이블 — 앞 여백을 줄여 재단사 곁으로 다가갈 수 있게 */
            [10, 268, 96, 165],             /* 촛대 작업대 */
            [410, 448, 118, 222]],          /* 실 타래 작업대 */
    door: [290, 825, 175, 112], spawn: [380, 792],
    npcs: [{ spr: 'c.npc_tailor', x: 250, y: 235, z: 1.95, bob: true }],
    talks: [{ id: 'tailor', at: [250, 432], head: [250, 130], label: '대화하기' }],
    flick: [[62, 300, 66, .24], [478, 500, 60, .22], [150, 866, 56, .18], [610, 866, 56, .18]]
  },
  /* ── Z1 · 항해용품점 — 항해 장비 ── */
  chandlery: {
    name: '항해용품점', en: 'SHIP CHANDLER',
    npc: '은퇴 갑판장 매튜', npcEn: 'Matthew, retired boatswain',
    walk: [[35, 370, 685, 798], [230, 758, 520, 856]],
    solid: [[10, 25, 250, 178],             /* 육분의·나침반 진열장 */
            [285, 5, 300, 215],             /* 대형 지구본 */
            [555, 45, 150, 228],            /* 해도 꽂이 */
            [155, 215, 475, 158],           /* 목제 카운터 */
            [0, 345, 78, 208],              /* 통·밧줄 타래 */
            [0, 452, 168, 118],             /* 상자 */
            [545, 362, 152, 188],           /* 장비 선반 */
            [545, 532, 158, 178],           /* 중형 지구본 */
            [0, 582, 158, 168]],            /* 닻 */
    door: [285, 790, 185, 148], spawn: [378, 756],
    npcs: [{ spr: 'c.npc_chandlery', x: 390, y: 222, z: 1.95, bob: true }],
    talks: [{ id: 'chandlery', at: [390, 418], head: [390, 150], label: '대화하기' }],
    flick: [[60, 140, 70, .20], [600, 120, 64, .20], [140, 870, 58, .18], [620, 870, 58, .18]]
  }
};

const SHOP_ROOM = { coffeehouse: 'coffeehouse', tailor: 'tailor', chandlery: 'chandlery' };

/* 실내 등록 — 기존 rooms_v3 와 같은 좌표계·같은 씬 인터페이스 */
for (const k in SHOPS) {
  const V = SHOPS[k];
  ROOMS[k] = {
    bg: 'room.' + k, bgRect: [0, 0, 720, 960], map: { sx: 0, sy: 0, sc: 1, dx: 0, dy: 215 },
    walk: V.walk, solid: V.solid, door: V.door, spawn: V.spawn,
    npcs: V.npcs, talks: V.talks, flick: V.flick, name: V.name,
    exit: () => SCENES.port.enter({ at: portDoor(ROOMRET[k] || k) })
  };
  ROOMST[k] = { x: V.spawn[0], y: V.spawn[1], dir: 'up', ph: 0, mv: false, near: false, nearTalk: null };
  SCENES[k] = {
    enter(opts) {
      S.mode = k;
      roomEnter(k, opts && opts.ret);
      uiMode('tavern');
      $('#hud').classList.remove('slim');
      $('#autobanner').classList.remove('show');
      closeDialog();
      shopActs(k);
      if (!S.flags['shop_' + k]) {
        S.flags['shop_' + k] = 1;
        toastRoomHint(T(V.name + ' — 주인에게 다가가 「대화하기」', V.en + ' — walk up and tap Talk'), 2400);
      }
      if (typeof sfx === 'function') sfx('door', .5);
      if (typeof bgmFor === 'function') bgmFor('port');
    },
    tick(dt) {
      roomTick(k, dt);
      const st = ROOMST[k];
      const lbl = st.nearTalk ? (st.nearTalk.label || '대화하기') : '대화하기';
      if (SCENES[k]._lbl !== lbl) { SCENES[k]._lbl = lbl; setActLabel('act', lbl); }
    },
    draw() { roomDraw(k, performance.now() / 1000); }
  };
}

function shopActs(k) {
  const V = SHOPS[k];
  const chip = () => {
    if (k === 'coffeehouse') return { id: 'rumor', kind: 'chip', label: '소문 듣기', icon: 'chart', fn: () => coffeeRumor() };
    if (k === 'tailor') return { id: 'suit', kind: 'chip', label: '예복 보기', icon: 'chest', fn: () => tailorSheet() };
    return { id: 'gear', kind: 'chip', label: '장비 보기', icon: 'compass', fn: () => chandlerSheet() };
  };
  setActs([
    { id: 'act', kind: 'act', label: '대화하기', icon: 'compass', fn: () => shopTalk(k) },
    chip(),
    { id: 'out', kind: 'chip', label: '나가기', icon: 'chest', fn: () => ROOMS[k].exit() },
    { id: 'map', kind: 'chip', label: '지도', icon: 'chart', fn: () => openPortMap('port') },
    { id: 'menu', kind: 'chip', label: '메뉴', icon: 'chest', fn: openMenu }
  ]);
}

function shopTalk(k) {
  const st = ROOMST[k];
  const V = SHOPS[k];
  if (!st.nearTalk) { toast(T(V.npc + '에게 가까이 가세요', 'Walk closer to ' + V.npcEn)); return; }
  if (k === 'coffeehouse') coffeeTalk();
  else if (k === 'tailor') tailorTalk();
  else chandlerTalk();
}

/* ───────────────────────── ☕ 커피하우스 ───────────────────────── */
const SHOP_RUMORS = [
  ['스페인 은선단이 리스본을 떠났다더군. 서쪽 바람을 타면 사흘이면 만나지.',
   'A Spanish silver fleet has left Lisbon. Three days west with this wind.'],
  ['「붉은 갈고리」의 선장이 런던에 사람을 심었어. 항구 노동자 중에 스파이가 있다네.',
   'The Red Hook has planted a man in London. There is a spy among the dockhands.'],
  ['왕실 사략 심사소가 요즘 깐깐해졌어. 보증금 500G 없이는 서류도 안 받더군.',
   'The marque office has turned strict. No 500 G deposit, no papers.'],
  ['동인도에서 돌아온 배가 향신료를 가득 실었다더니, 창고 값이 두 배가 됐어.',
   'A ship back from the Indies is full of spice — warehouse rates have doubled.'],
  ['새로 문 연 양복점 주인은 왕실 의상실 출신이라더군. 알현 때 예복이 다르면 대우도 다르지.',
   'The new tailor came from the royal wardrobe. Dress well at court and you are treated well.'],
  ['템스 어귀에 안개가 길게 끼면 그 뒤엔 폭풍이 온다네. 사흘 안에 피하는 게 좋아.',
   'Long fog at the Thames mouth means a gale behind it. Shelter within three days.']
];
function coffeeTalk() {
  const _cnm = T(SHOPS.coffeehouse.npc, SHOPS.coffeehouse.npcEn), _crl = T('커피하우스 주인 · 엘리엇', 'Coffee-house keeper · Elliott');
  const _wopt = (typeof wonderKeeperOpts === 'function') ? wonderKeeperOpts('london', 'coffeehouse', _cnm, _crl) : [];
  say(_cnm, T('어서 오시게, 선장. 오늘 원두는 동방에서 막 들어왔네. 커피 한 잔에 런던의 소문이 한 아름 딸려 오지.',
    'Come in, Captain. Today\'s beans are fresh from the East. A cup comes with an armful of London rumour.'),
    [
      { label: T('커피 한 잔 (20 G)', 'A cup of coffee (20 G)'), icon: 'grape', fn: coffeeBuy }
    ].concat(_wopt).concat([
      { label: '닫기', fn: closeDialog }
    ]), _crl);
}
function coffeeBuy() {
  if (S.gold < 20) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
  S.gold -= 20; advanceTime(30); syncHUD();
  if (typeof sfx === 'function') sfx('coin', .3);
  toast(T('커피 한 잔 — 20 G · 30분이 흘렀습니다', 'A cup of coffee — 20 G · half an hour passes'), 2200);
  coffeeRumor();
}
function coffeeRumor() {
  /* M3 — 시세 변동 소문(호황·폭등·폭락)이 먼저 흘러나올 때가 있다 */
  let ko, en;
  const mr = (typeof trMarketRumor === 'function' && Math.random() < 0.55) ? trMarketRumor() : null;
  if (mr) { ko = mr; en = mr; }
  else {
    const i = Math.floor(Math.random() * SHOP_RUMORS.length);
    const r = SHOP_RUMORS[i];
    ko = r[0]; en = r[1];
  }
  S.rumors = S.rumors || [];
  if (S.rumors.indexOf(ko) < 0) { S.rumors.push(ko); if (S.rumors.length > 8) S.rumors.shift(); }
  openSheet(T('커피하우스 · 오늘의 소문', 'Coffee house · today\'s rumour'),
    '<p style="font-size:calc(var(--u)*22);line-height:1.7">' + T(ko, en) + '</p>' +
    '<div class="sep"></div><p style="font-size:calc(var(--u)*16);color:#a99a76">' +
    T('들은 소문은 「메뉴」의 선장 기록에 쌓입니다.', 'Rumours you hear are kept in the Captain\'s Log under Menu.') + '</p>',
    [[T('한 잔 더 (20 G)', 'Another cup (20 G)'), () => { closeSheet(); coffeeBuy(); }, 'primary'],
     [T('닫기', 'Close'), closeSheet, 'ghost']]);
}

/* ───────────────────────── 🧥 양복점 ───────────────────────── */
function tailorTalk() {
  const dressed = !!S.flags.dressed;
  say(T(SHOPS.tailor.npc, SHOPS.tailor.npcEn), dressed
    ? T('예복은 잘 맞으신가요, 선장? 알현실에서도 손색이 없을 겁니다.', 'Does the coat fit, Captain? It will do you credit at court.')
    : T('어서 오시오. 왕실 의상실에서 손을 익힌 사람일세. 알현실에 그 차림으로 들어갈 순 없지.',
      'Welcome. I learned my trade in the royal wardrobe. You cannot enter the audience hall dressed like that.'),
    [
      { label: dressed ? T('예복 다시 맞추기 (150 G)', 'Refit court suit (150 G)') : T('예복 맞추기 (300 G)', 'Fit court suit (300 G)'), icon: 'chest', fn: tailorBuy },
      { label: '닫기', fn: closeDialog }
    ], T('재단사 · 하웰', 'Tailor · Howell'));
}
function tailorBuy() {
  const dressed = !!S.flags.dressed;
  const cost = dressed ? 150 : 300;
  if (S.gold < cost) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
  S.gold -= cost;
  if (!dressed) { S.flags.dressed = 1; S.renown = (S.renown || 0) + 1; }
  syncHUD();
  if (typeof sfx === 'function') sfx('coin', .3);
  closeSheet();
  toast(dressed ? T('예복을 다시 손봤습니다 — ' + cost + ' G', 'Coat adjusted — ' + cost + ' G')
    : T('예복 완성 — 궁정 평판 +1 · ' + cost + ' G', 'Court dress fitted — Court standing +1 · ' + cost + ' G'), 2600);
  tailorTalk();
}
function tailorSheet() {
  const dressed = !!S.flags.dressed;
  openSheet(T('양복점 · 예복', 'Tailor · court dress'),
    '<p>' + T('재단사가 옷본을 펼칩니다.', 'The tailor unrolls his patterns.') + '</p><div class="sep"></div>' +
    '<p>' + T('· 예복 한 벌 — 300 G (알현 시 궁정 평판 +1)', '· Court suit — 300 G (Court standing +1 at audience)') + '</p>' +
    '<p>' + T('· 현재 복장', '· Current dress') + ' — <b class="gold">' +
    (dressed ? T('예복 (재단 완료)', 'Court suit (fitted)') : T('갑판복', 'Deck clothes')) + '</b></p>' +
    '<div class="sep"></div><p style="font-size:calc(var(--u)*16);color:#a99a76">' +
    T('알현실에서 예복을 갖춰 입으면 평판이 더 오릅니다.', 'Attending court in a fitted suit raises your standing further.') + '</p>',
    [[dressed ? T('다시 맞추기 (150 G)', 'Adjust again (150 G)') : T('예복 맞추기 (300 G)', 'Order a suit (300 G)'), () => tailorBuy(), 'primary'],
     [T('닫기', 'Close'), closeSheet, 'ghost']]);
}

/* ───────────────────────── 🧭 항해용품점 ───────────────────────── */
function chandlerTalk() {
  say(T(SHOPS.chandlery.npc, SHOPS.chandlery.npcEn), T('갑판장 매튜일세. 30년 바다에 있다가 이제는 닻·밧줄이나 팔고 있지. 배를 성하게 하려면 여기서 다 갖추게.',
    'Boatswain Matthew. Thirty years at sea, now I sell anchors and rope. Fit your ship out here.'),
    [
      { label: T('예비 목재 보충 (120 G)', 'Restock spare timber (120 G)'), icon: 'chest', fn: chandlerPlanks },
      { label: T('외판 · 닻줄 정비 (200 G)', 'Overhaul planking & anchor cable (200 G)'), icon: 'hammer', fn: chandlerRepair },
      { label: '닫기', fn: closeDialog }
    ], T('항해용품점 주인 · 매튜', 'Ship chandler · Matthew'));
}
function chandlerPlanks() {
  const max = S.planksMax || 5;
  if ((S.planks || 0) >= max) { toast(T('예비 목재가 이미 가득합니다', 'Spare timber is already full')); return; }
  if (S.gold < 120) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
  S.gold -= 120; S.planks = Math.min(max, (S.planks || 0) + 2); syncHUD();
  if (typeof sfx === 'function') sfx('coin', .3);
  toast(T('예비 목재 +2 — 120 G', 'Spare timber +2 — 120 G'), 2000);
  chandlerTalk();
}
function chandlerRepair() {
  if (S.hull >= S.hullMax && (S.sailHp || 0) >= (S.sailMax || 200)) { toast(T('이미 온전합니다', 'Already sound')); return; }
  if (S.gold < 200) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
  S.gold -= 200;
  /* 2026-12-23(4차) — 실제로 오른 만큼(상한 100%에 걸린 몫 제외)을 알리고 최종 선체 %를 함께 보여 HUD·상태 수치와 맞춘다 */
  const _h0 = S.hull, _s0 = S.sailHp || 0;
  S.hull = Math.min(S.hullMax, S.hull + 80);
  S.sailHp = Math.min(S.sailMax || 200, (S.sailHp || 0) + 40);
  const _dh = Math.round(S.hull - _h0), _ds = Math.round((S.sailHp || 0) - _s0);
  const _hp = Math.round(S.hull / S.hullMax * 100);
  syncHUD();
  if (typeof sfx === 'function') sfx('coin', .3);
  toast(T('외판·닻줄 정비 — 선체 +' + _dh + ' · 돛 +' + _ds + ' (200 G) · 선체 ' + _hp + '%', 'Hull and cable refit — Hull +' + _dh + ' · Sail +' + _ds + ' (200 G) · hull ' + _hp + '%'), 2400);
  chandlerTalk();
}
function chandlerSheet() {
  openSheet(T('항해용품점 · 장비', 'Ship chandler · gear'),
    shopLine(T('선체', 'Hull'), Math.round(S.hull) + ' / ' + S.hullMax) +
    shopLine(T('돛', 'Sail'), Math.round(S.sailHp || 0) + ' / ' + (S.sailMax || 200)) +
    shopLine(T('예비 목재', 'Spare timber'), (S.planks || 0) + ' / ' + (S.planksMax || 5)) +
    shopLine(T('금화', 'Gold'), num(S.gold) + ' G') +
    '<div class="sep"></div>' +
    '<p>' + T('· 예비 목재 +2 — 120 G', '· Spare timber +2 — 120 G') + '</p>' +
    '<p>' + T('· 외판·닻줄 정비 (선체 +80 · 돛 +40) — 200 G', '· Hull & cable refit (Hull +80 · Sail +40) — 200 G') + '</p>' +
    '<p style="font-size:calc(var(--u)*16);color:#a99a76">' +
    T('육분의·나침반·해도는 길드에서 팝니다.', 'Sextants, compasses and charts are sold at the guild.') + '</p>',
    [[T('예비 목재 (120 G)', 'Spare timber (120 G)'), () => { closeSheet(); chandlerPlanks(); }, 'primary'],
     [T('정비 (200 G)', 'Refit (200 G)'), () => { closeSheet(); chandlerRepair(); }, 'ghost'],
     [T('닫기', 'Close'), closeSheet, 'ghost']]);
}
function shopLine(k, v) {
  return '<div style="display:flex;justify-content:space-between;padding:calc(var(--u)*4) 0;' +
    'border-bottom:calc(var(--u)*1) solid rgba(201,163,83,.18)"><span style="color:#b9a97f">' + k +
    '</span><b class="gold">' + v + '</b></div>';
}
