/* =========================================================================
   rooms_v3 — 런던 8개 건물 궁전급 실내 (은행·세관·여관·길드·보험·환전·사략심사·암시장)
   배경 art_src/rooms_v3/<room>.png (720×960) · 좌표는 배경 원본 픽셀
   데이터는 art_src/rooms_v3/MANIFEST.json 에서 그대로 옮겨 적었다(tools/gen_rooms_v3_js.py).
   ⓒ 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
const ROOMV3 = {
  "bank": {"walk":[[40,400,700,860]],"solid":[[15,248,690,155],[45,18,190,180],[278,25,155,175],[455,45,195,160],[635,65,85,100],[0,80,45,115],[35,735,130,105],[550,730,155,110],[0,0,20,960],[700,0,20,960]],"door":[282,812,150,60],"spawn":[357,845],"npcs":[{"spr":"c.bank_clerk","x":330,"y":248,"z":2,"bob":true}],"talks":[{"id":"bank","at":[330,468],"head":[330,148],"label":"거래하기"}],"flick":[[40,110,70,0.22],[232,118,70,0.24],[470,104,66,0.22],[655,104,66,0.22],[232,852,60,0.18],[492,852,60,0.18]],"name":"왕립 은행"},
  "customs": {"walk":[[185,330,605,860]],"solid":[[30,18,200,175],[258,18,145,175],[480,18,95,105],[478,130,205,115],[640,185,80,90],[38,242,182,155],[32,380,95,280],[38,648,105,155],[448,228,255,350],[585,680,120,160],[0,0,20,960],[700,0,20,960]],"door":[284,812,150,60],"spawn":[359,845],"npcs":[{"spr":"c.customs_officer","x":250,"y":300,"z":2,"bob":true}],"talks":[{"id":"customs","at":[300,420],"head":[250,200],"label":"통관 신고"}],"flick":[[480,70,60,0.2],[60,190,56,0.16],[300,200,50,0.14]],"name":"세관"},
  "inn": {"walk":[[225,300,705,860]],"solid":[[231,291,30,26],[40,140,180,160],[130,80,120,75],[242,38,75,95],[368,38,95,115],[478,15,220,340],[42,288,195,155],[48,518,195,195],[530,548,175,165],[562,338,125,135],[0,765,100,90],[645,745,75,95],[0,0,20,960],[700,0,20,960]],"door":[285,812,150,60],"spawn":[360,845],"npcs":[{"spr":"c.innkeeper","x":245,"y":305,"z":2,"bob":true}],"talks":[{"id":"inn","at":[330,430],"head":[248,232],"label":"방을 잡다"}],"flick":[[60,230,90,0.34],[130,350,60,0.2],[110,620,54,0.18],[630,640,54,0.18],[350,150,50,0.18],[60,350,44,0.16]],"name":"선원 여관"},
  "guild": {"walk":[[110,335,610,862]],"solid":[[70,22,180,200],[325,18,130,190],[472,52,200,155],[462,202,245,135],[172,268,320,240],[0,255,62,105],[58,468,88,72],[0,525,42,85],[638,465,85,100],[652,378,70,100],[0,880,720,80]],"door":[262,812,150,60],"spawn":[337,845],"npcs":[{"spr":"c.guild_clerk","x":330,"y":268,"z":2,"bob":true}],"talks":[{"id":"guild","at":[320,570],"head":[330,168],"label":"길드 접수"}],"flick":[[70,250,54,0.16],[600,190,54,0.16],[120,830,60,0.18],[600,830,60,0.18]],"name":"모험가 길드"},
  "insurance": {"walk":[[195,395,560,862]],"solid":[[0,25,190,480],[212,232,290,165],[312,192,90,70],[565,0,155,960],[0,0,160,30]],"door":[284,812,150,60],"spawn":[359,845],"npcs":[{"spr":"c.insure_broker","x":365,"y":248,"z":2,"bob":true}],"talks":[{"id":"insurance","at":[365,470],"head":[365,150],"label":"보험 들기"}],"flick":[[240,145,60,0.22],[470,155,60,0.22],[415,315,46,0.2],[215,850,60,0.18],[500,850,60,0.18]],"name":"해상보험"},
  "exchange": {"walk":[[225,215,487,862]],"solid":[[25,22,190,790],[242,18,200,195],[440,22,265,175],[488,232,215,535],[0,880,720,80]],"door":[284,812,150,60],"spawn":[359,845],"npcs":[{"spr":"c.exchanger","x":600,"y":262,"z":2,"bob":true}],"talks":[{"id":"exchange","at":[445,350],"head":[600,155],"label":"환전하기"}],"flick":[[60,120,54,0.18],[600,120,54,0.18],[290,130,54,0.18],[60,380,50,0.16],[60,700,50,0.16],[245,850,56,0.18],[490,850,56,0.18]],"name":"환전소"},
  "letter": {"walk":[[165,425,640,862]],"solid":[[88,32,120,215],[242,28,240,190],[492,32,135,215],[38,112,52,155],[636,122,58,145],[0,240,160,480],[648,170,72,700],[212,258,292,160],[568,498,80,145],[0,880,720,80]],"door":[284,812,150,60],"spawn":[359,845],"npcs":[{"spr":"c.marque_examiner","x":355,"y":272,"z":2,"bob":true}],"talks":[{"id":"letter","at":[355,470],"head":[355,150],"label":"심사 받기"}],"flick":[[60,160,56,0.24],[665,160,56,0.24],[240,880,54,0.18],[490,880,54,0.18]],"name":"왕실 사략 심사소"},
  "blackmarket": {"walk":[[140,330,560,862]],"solid":[[55,342,152,205],[18,85,105,250],[25,492,110,235],[122,122,145,205],[272,92,95,165],[372,122,135,205],[482,52,228,505],[582,455,128,170],[0,880,720,80],[0,0,18,960],[698,0,22,960]],"door":[285,812,150,60],"spawn":[360,845],"npcs":[{"spr":"c.smuggler","x":170,"y":350,"z":2,"bob":true}],"talks":[{"id":"blackmarket","at":[300,420],"head":[170,240],"label":"거래하기"}],"flick":[[305,220,70,0.26],[170,390,60,0.3],[245,880,52,0.18],[520,880,52,0.18]],"name":"암시장"}
};

/* 실내 → 런던 건물 id (퇴장 시 그 건물 문 앞 도로로 복귀) · 실내 NPC 대화 → 기존 서비스 시트 */
const ROOMV3_BLD = { bank: 'invest', customs: 'customs', inn: 'inn', guild: 'guild',
  insurance: 'insurance', exchange: 'quayhall', letter: 'office', blackmarket: 'blackmarket' };
const ROOMV3_SHEET = { bank: 'invest', customs: 'customs', inn: 'inn', guild: null,
  insurance: 'insurance', exchange: 'exchange', letter: 'marque', blackmarket: 'blackmarket' };
const ROOMV3_NPC = { bank: '왕립 은행 총재', customs: '세관 관리', inn: '여관 주인',
  guild: '길드 접수원', insurance: '보험 중개인', exchange: '환전상',
  letter: '왕실 사략 심사관', blackmarket: '암시장 상인' };
const ROOMV3_NAME_EN = { bank: 'Royal Bank', customs: 'Customs House', inn: 'Sailors’ Inn', guild: 'Adventurers’ Guild',
  insurance: 'Marine Insurance', exchange: 'Money Changer', letter: 'Royal Marque Office', blackmarket: 'Black Market' };
const ROOMV3_NPC_EN = { bank: 'Governor of the Royal Bank', customs: 'customs officer', inn: 'innkeeper', guild: 'guild clerk',
  insurance: 'insurance broker', exchange: 'money changer', letter: 'marque examiner', blackmarket: 'fence' };
const ROOMV3_TALK_EN = { '거래하기': 'Trade', '통관 신고': 'Clear cargo', '방을 잡다': 'Take a room', '길드 접수': 'Guild desk',
  '보험 들기': 'Marine insurance', '환전하기': 'Change money', '심사 받기': 'Interview' };

for (const k in ROOMV3) {
  const V = ROOMV3[k];
  ROOMS[k] = {
    bg: 'room.' + k, bgRect: [0, 0, 720, 960], map: { sx: 0, sy: 0, sc: 1, dx: 0, dy: 215 },
    walk: V.walk, solid: V.solid, door: V.door, spawn: V.spawn,
    npcs: V.npcs, talks: V.talks, flick: V.flick,
    exit: () => SCENES.port.enter({ at: portDoor(ROOMRET[k] || ROOMV3_BLD[k]) }),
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
      roomV3Acts(k);
      if (!S.flags['v3_' + k]) {
        S.flags['v3_' + k] = 1;
        toastRoomHint(T(ROOMV3[k].name + ' — 안내인에게 다가가 대화하기', (ROOMV3_NAME_EN[k] || ROOMV3[k].name) + ' — walk up to the keeper to talk'), 2200);
      }
    },
    tick(dt) {
      roomTick(k, dt);
      const st = ROOMST[k];
      const rawLbl = st.nearTalk ? (st.nearTalk.label || '대화하기') : '대화하기';
      const lbl = T(rawLbl, ROOMV3_TALK_EN[rawLbl] || rawLbl);
      if (SCENES[k]._lbl !== lbl) { SCENES[k]._lbl = lbl; setActLabel('act', lbl); }
    },
    draw() { roomDraw(k, performance.now() / 1000); },
  };
}

function roomV3Acts(k) {
  setActs([
    { id: 'act', kind: 'act', label: '대화하기', icon: 'compass', fn: () => roomV3Talk(k) },
    { id: 'map', kind: 'chip', label: '지도', icon: 'chart', fn: () => openPortMap('port') },
    { id: 'menu', kind: 'chip', label: '메뉴', icon: 'chest', fn: openMenu },
    /* 2026-12-22 — 문까지 걸어가지 않아도 되는 나가기 버튼 */
    { id: 'out', kind: 'chip', label: T('나가기', 'Leave'), icon: 'chest', brass: true, fn: () => { if (typeof indoorExitNow === 'function') indoorExitNow(); else try { ROOMS[k].exit(); } catch (e) { } } }
  ]);
}
function roomV3Talk(k) {
  const st = ROOMST[k];
  if (!st.nearTalk) { toast(T(ROOMV3_NPC[k] + '에게 가까이 가세요', 'Step closer to the ' + (ROOMV3_NPC_EN[k] || 'keeper'))); return; }
  /* 1.1.8 — 왕립 은행은 전용 은행장(아서 페리) 대화 → 7대 권역 은행 시트(대출·예금·안내·투자) */
  if (k === 'bank' && typeof bankDialog === 'function') { bankDialog('london'); return; }
  const sheet = ROOMV3_SHEET[k];
  if (k === 'guild') { m6GuildOpen('crew'); return; }
  lonSheet(sheet);
}
