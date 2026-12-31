/* =========================================================================
   65 — 권역 전용 4대 선박 : 거북선 · 아타케부네 · 대형 정크선 · 바글라
   · 8방향 3/4 16비트 스프라이트(SHIP8_DATA 9클래스 72프레임 · 07_ships8_data.js)
   · 각국 조선소 특별 건조 (투자 Lv.3 번화항 + 권역 특산품 + 금화 · 2026-12-21 v2 시안 1:1)
   · 기함 전용 특수기 4종 (용머리 화포 · 일제 접현 · 화물창 보급 · 삼각돛 급선회) + 선박 고유 패시브
   · 바다 위 권역별 적선 통일 (아프리카/인도양 바글라 · 일본 근해 아타케부네 · 중국 근해 대형 정크선)
     → 나포(capture) 시 내 함대 편입·기함 탑승. 거북선은 부산포 특별 건조 전용(해적 등장 없음).
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* ---------------- 1. 데이터 ---------------- */
const REG_ORDER = ['turtle', 'atake', 'junk', 'baghla'];
const REG_SHIPS = {
  turtle: {
    key: 'turtle', ko: '거북선', en: 'Turtle Ship', subKo: 'Geobukseon · 조선 수군 전투선', subEn: 'Geobukseon · Joseon turtle warship',
    roleKo: '조선 수군 전투선', roleEn: 'Joseon turtle warship',
    capKo: '철갑 등껍질 · 용머리 선수 · 붉은 깃발', capEn: 'Iron shell roof · dragon-head prow · red banner',
    yardKo: '부산포 수군 조선소', yardEn: 'Busanpo Naval Shipyard',
    shortKo: '부산포', shortEn: 'Busanpo',
    ports: ['busanpo'], investLv: 3, gold: 42000, price: 42000,
    goods: [['cotton_cloth', 30], ['herb', 20], ['hemp_cloth', 20]],
    skill: 'turtle',
    passiveKo: '충각·접현 피해 ▲ · 철갑 피격 ▼', passiveEn: 'Ramming & boarding ▲ · incoming shot ▼',
    cls: { key: 'turtle', ko: '거북선', en: 'Turtle Ship', px: [370, 876], pivot: [0.5, 0.54],
      role: { ko: '조선 수군 전투선', en: 'Joseon turtle warship' }, speed: 0.86, hull: 1.7, cargo: 90,
      desc: { ko: '철갑 등껍질과 용머리 선수로 무장한 조선의 돌격 전함. 충각과 접현에 강하고 적 포탄을 잘 견딘다.',
              en: 'Joseon’s armored ram — a turtle-shell roof, a dragon-head prow and a hull that shrugs off broadsides.' } },
    stores: { food: 220, water: 220, fday: 15.5, wday: 15.5 },
    battle: { gun: 1.42, evade: 0.06, turn: 0.80, crew: 130, reload: 2, board: 1.45 }
  },
  atake: {
    key: 'atake', ko: '아타케부네', en: 'Atakebune', subKo: 'Atakebune · 일본 수군 전투선', subEn: 'Atakebune · Japanese war junk',
    roleKo: '일기토 · 나포 특화', roleEn: 'Duel & capture specialist',
    capKo: '다층 야구라 망루 · 검은 옻칠 선체 · 가문 문양(몬) 돛', capEn: 'Tiered yagura tower · black lacquer hull · mon sail',
    yardKo: '나가사키 · 히라도 조선소', yardEn: 'Nagasaki · Hirado Shipyard',
    shortKo: '나가사키 · 히라도', shortEn: 'Nagasaki · Hirado',
    ports: ['nagasaki', 'hirado'], investLv: 3, gold: 32000, price: 32000,
    goods: [['silver_ingot', 20], ['copper', 25], ['silk', 15]],
    skill: 'atake',
    passiveKo: '최대 선원 ▲ · 일기토 시작 기세 +25', passiveEn: 'Max crew ▲ · duel opening momentum +25',
    cls: { key: 'atake', ko: '아타케부네', en: 'Atakebune', px: [300, 760], pivot: [0.5, 0.54],
      role: { ko: '일기토 · 나포 특화', en: 'Duel & capture specialist' }, speed: 0.94, hull: 1.35, cargo: 84,
      desc: { ko: '다층 야구라와 가문 문양 돛을 단 일본의 대형 전함. 선원이 많고 일기토에 강하다.',
              en: 'A great Japanese war junk with a tiered yagura and a crested sail — many hands and a fierce duelist.' } },
    stores: { food: 220, water: 220, fday: 16, wday: 16 },
    battle: { gun: 1.28, evade: 0.09, turn: 0.88, crew: 130, reload: 2, board: 1.32 }
  },
  junk: {
    key: 'junk', ko: '대형 정크선', en: 'Great Ming Junk', subKo: 'Great Ming Junk · 명 원양 보물선', subEn: 'Great Ming Junk · Ming treasure ship',
    roleKo: '원양 교역 특화', roleEn: 'Ocean trade specialist',
    capKo: '묵직한 티크 목재 선체 · 황토빛 3연 대나무 돛 · 뱃머리 눈', capEn: 'Heavy teak hull · ochre three-tier battened sails · bow eye',
    yardKo: '마카오 · 천주 조선소', yardEn: 'Macao · Quanzhou Shipyard',
    shortKo: '마카오 · 천주', shortEn: 'Macao · Quanzhou',
    ports: ['macau', 'quanzhou'], investLv: 3, gold: 36000, price: 36000,
    goods: [['silk', 20], ['silver_ingot', 20], ['gunpowder', 25]],
    skill: 'junk',
    passiveKo: '최대 화물 적재 ▲ · 식량·물 소모 -25%', passiveEn: 'Largest hold ▲ · food & water use −25%',
    cls: { key: 'junk', ko: '대형 정크선', en: 'Great Ming Junk', px: [370, 830], pivot: [0.5, 0.54],
      role: { ko: '원양 교역 특화', en: 'Ocean trade specialist' }, speed: 0.88, hull: 1.5, cargo: 190,
      desc: { ko: '티크 목재 선체와 3연 대나무 돛을 갖춘 명의 원양 보물선. 게임에서 가장 큰 화물창을 지녔다.',
              en: 'Ming’s ocean-going treasure junk with a teak hull and three battened sails — the largest hold in the game.' } },
    stores: { food: 420, water: 420, fday: 17, wday: 17 },
    battle: { gun: 1.30, evade: 0.06, turn: 0.78, crew: 100, reload: 2, board: 1.08 }
  },
  baghla: {
    key: 'baghla', ko: '바글라', en: 'Baghlah', subKo: 'Baghlah · 스와힐리 대형 다우', subEn: 'Baghlah · Swahili ocean dhow',
    roleKo: '고속 탐험 특화', roleEn: 'Fast explorer',
    capKo: '거대한 흰 삼각 라틴 돛 2면 · 날렵한 곡선 선수', capEn: 'Two vast white lateen sails · long sweeping stem bow',
    yardKo: '몸바사 · 잔지바르 조선소', yardEn: 'Mombasa · Zanzibar Shipyard',
    shortKo: '몸바사 · 잔지바르', shortEn: 'Mombasa · Zanzibar',
    ports: ['mombasa', 'zanzibar'], investLv: 3, gold: 28000, price: 28000,
    goods: [['clove', 25], ['ivory', 15]],
    skill: 'baghla',
    passiveKo: '대양 최고 항해 속도 ▲ · 역풍 페널티 무시', passiveEn: 'Fastest sail at sea ▲ · ignores headwind penalty',
    cls: { key: 'baghla', ko: '바글라', en: 'Baghlah', px: [300, 680], pivot: [0.5, 0.54],
      role: { ko: '고속 탐험 특화', en: 'Fast explorer' }, speed: 1.24, hull: 1.05, cargo: 76,
      desc: { ko: '동아프리카와 인도양의 날렵한 대형 다우. 흰 삼각돛을 펼치면 어느 배보다 빠르다.',
              en: 'A sleek Swahili dhow of East Africa and the Indian Ocean — under white lateen sails nothing is faster.' } },
    stores: { food: 150, water: 150, fday: 11, wday: 11 },
    battle: { gun: 1.05, evade: 0.19, turn: 1.15, crew: 60, reload: 1, board: 1.02 }
  }
};
const REG_GOOD_ICON = {
  cotton_cloth: 'icon_cotton', herb: 'icon_herb', hemp_cloth: 'icon_hemp',
  silver_ingot: 'icon_g_silver_ingot', copper: 'icon_g_copper', silk: 'icon_g_silk',
  gunpowder: 'icon_g_gunpowder', clove: 'icon_g_cloves', ivory: 'icon_g_ivory'
};
const REG_SKILLS = {
  turtle: { id: 'dragon_cannon', ko: '용머리 화포', en: 'Dragon-Head Cannon', iconImg: 'icon_dragon_cannon',
    descKo: '뱃머리 용머리에서 정면 부채꼴 화염을 뿜어 적 기함에 선체 피해 220% · 화재 2턴',
    descEn: 'The dragon-head prow breathes a cone of flame — flagship hull damage 220% · burn 2 turns',
    lineKo: '기함 전용 특수기 · 정면 부채꼴 화염 · 선체 220% · 화재 2턴',
    lineEn: 'Flagship skill · frontal flame cone · hull 220% · burn 2 turns',
    chipsKo: ['선체 220%', '화재 2턴', '정면 420', '재사용 4턴'], chipsEn: ['Hull 220%', 'Burn 2 turns', 'Front 420', 'Reuse 4 turns'], cool: 4 },
  atake: { id: 'atake_grapple', ko: '일제 접현', en: 'Mass Grapple', icon: 'swords',
    descKo: '전 선원이 일제히 접현 돌격 — 즉시 거리를 좁히고 적 선원 28%를 쓸어낸 뒤 다음 백병전 +30%',
    descEn: 'All hands storm aboard at once — close in, sweep 28% of her crew, then +30% on your next boarding',
    lineKo: '기함 전용 특수기 · 즉시 접현 · 적 선원 -28% · 다음 백병전 +30%',
    lineEn: 'Flagship skill · close in · enemy crew −28% · next boarding +30%',
    chipsKo: ['즉시 접현', '적 선원 -28%', '백병전 +30%', '재사용 4턴'], chipsEn: ['Close in', 'Enemy crew −28%', 'Boarding +30%', 'Reuse 4 turns'], cool: 4 },
  junk: { id: 'hold_supply', ko: '화물창 보급', en: 'Hold Resupply', icon: 'chest',
    descKo: '화물창의 예비 물자로 선체 22% · 선원 18%를 응급 복구한다',
    descEn: 'Emergency repairs from the hold — restores 22% hull and 18% crew',
    lineKo: '기함 전용 특수기 · 선체 +22% · 선원 +18% · 응급 복구',
    lineEn: 'Flagship skill · hull +22% · crew +18% · emergency repair',
    chipsKo: ['선체 +22%', '선원 +18%', '즉시 복구', '재사용 4턴'], chipsEn: ['Hull +22%', 'Crew +18%', 'Instant', 'Reuse 4 turns'], cool: 4 },
  baghla: { id: 'lateen_turn', ko: '삼각돛 급선회', en: 'Lateen Sharp Turn', icon: 'compass',
    descKo: '삼각돛을 돌려 급선회 — 다음 적 포격 피해 -75% · 거리를 벌린다',
    descEn: 'Swing the lateen into a sharp turn — next enemy broadside −75% · opens the range',
    lineKo: '기함 전용 특수기 · 다음 피해 -75% · 거리 확보 · 급선회',
    lineEn: 'Flagship skill · next broadside −75% · opens the range',
    chipsKo: ['피해 -75%', '거리 확보', '급선회', '재사용 4턴'], chipsEn: ['Damage −75%', 'Open range', 'Sharp turn', 'Reuse 4 turns'], cool: 4 }
};
/* 바다 위 권역별 적선 — 1.1.22: 5개 해역 전부(북해·유럽 / 지중해 / 아프리카·인도양 / 동아시아 / 아메리카) */
const REG_PIRATE_GROUPS = {
  europe:   { reg: 'europe',   cls: 'frigate', kind: 'reg_privateer', ko: '사략선',         en: 'Privateer',
              ports: ['london', 'plymouth', 'bristol', 'dover', 'amsterdam', 'hamburg', 'lubeck', 'bergen',
                      'lisbon', 'seville', 'barcelona', 'madeira', 'canaries', 'azores', 'cape_verde',
                      'st_helena', 'noronha'] },
  med:      { reg: 'med',      cls: 'baghla',  kind: 'reg_barbary',   ko: '바르바리 갤리',  en: 'Barbary galley',
              ports: ['marseille', 'genoa', 'naples', 'venice', 'dubrovnik', 'istanbul', 'tunis',
                      'famagusta', 'alexandria', 'kaffa'] },
  japan:    { reg: 'japan',    cls: 'atake',   kind: 'reg_atake',     ko: '해적 아타케부네', en: 'Pirate atakebune',
              ports: ['nagasaki', 'hirado'] },
  china:    { reg: 'china',    cls: 'junk',    kind: 'reg_junk',      ko: '해적 대형 정크선', en: 'Pirate great junk',
              ports: ['macau', 'quanzhou', 'hanoi', 'manila'] },
  africa:   { reg: 'africa',   cls: 'baghla',  kind: 'reg_baghla',    ko: '해적 바글라',     en: 'Pirate baghlah',
              ports: ['mombasa', 'zanzibar', 'sofala', 'capetown', 'cape_anchorage', 'elmina',
                      'goa', 'malacca', 'cochin', 'calicut', 'colombo', 'aceh', 'makassar',
                      'mauritius', 'maldives', 'andaman'] },
  americas: { reg: 'americas', cls: 'frigate', kind: 'reg_buccaneer', ko: '버커니어',        en: 'Buccaneer',
              ports: ['havana', 'veracruz', 'cartagena', 'portobelo', 'roanoke', 'newhaven',
                      'boston', 'st_johns', 'jamestown'] }
};
const REG_PORT_GROUP = {};
for (const g in REG_PIRATE_GROUPS) for (const pid of REG_PIRATE_GROUPS[g].ports) REG_PORT_GROUP[pid] = g;
const REG = { pirT: 0, pirNext: {}, lastKey: 'turtle', draft: null };

/* ---------------- 2. 등록 (5클래스 옆에 9클래스 체계로 편입) ---------------- */
(function regRegister() {
  for (const k of REG_ORDER) {
    const d = REG_SHIPS[k];
    SHIP_BY_KEY[k] = d.cls;
    SHIP_CLASS_PRICE[k] = d.price;
    SHIP_STORES[k] = d.stores;
    SHIP_CLASS_BATTLE[k] = d.battle;
  }
  /* 권역 해적 적선 3종 (BAT_ENEMY_TYPES) — 나포 시 capClass 로 지역 전용 선박 편입 */
  if (typeof BAT_ENEMY_TYPES !== 'undefined') {
    BAT_ENEMY_TYPES.reg_atake = { kind: 'reg_atake', ko: '해적 아타케부네', en: 'Pirate atakebune',
      hull: 360, crew: 100, gun: 1.20, speed: 0.90, evade: 0.08, acc: 0.58, shots: 6, reload: 2, sailHp: 180,
      prize: 2200, loot: [600, 1000], board: 1.16, capClass: 'atake', trait: null,
      look: { paint: 'orig', sail: 'none', figure: 'none', flag: 'royal' } };
    BAT_ENEMY_TYPES.reg_junk = { kind: 'reg_junk', ko: '해적 대형 정크선', en: 'Pirate great junk',
      hull: 390, crew: 82, gun: 1.24, speed: 0.86, evade: 0.06, acc: 0.56, shots: 6, reload: 2, sailHp: 190,
      prize: 2100, loot: [560, 980], board: 1.05, capClass: 'junk', trait: null,
      look: { paint: 'orig', sail: 'none', figure: 'none', flag: 'royal' } };
    BAT_ENEMY_TYPES.reg_baghla = { kind: 'reg_baghla', ko: '해적 바글라', en: 'Pirate baghlah',
      hull: 285, crew: 56, gun: 1.06, speed: 1.16, evade: 0.18, acc: 0.57, shots: 5, reload: 1, sailHp: 140,
      prize: 1750, loot: [480, 860], board: 0.98, capClass: 'baghla', trait: null,
      look: { paint: 'orig', sail: 'none', figure: 'none', flag: 'royal' } };
    /* 1.1.22 — 5개 해역 특색 해적: 유럽 사략선 · 지중해 바르바리 갤리 · 아메리카 버커니어 */
    BAT_ENEMY_TYPES.reg_privateer = { kind: 'reg_privateer', ko: '사략선', en: 'Privateer',
      hull: 300, crew: 48, gun: 1.08, speed: 1.06, evade: 0.15, acc: 0.58, shots: 5, reload: 1, sailHp: 150,
      prize: 1600, loot: [460, 840], board: 1.02, capClass: 'frigate', trait: null,
      look: { paint: 'blue', sail: 'compass', figure: 'none', flag: 'royal' } };
    BAT_ENEMY_TYPES.reg_barbary = { kind: 'reg_barbary', ko: '바르바리 갤리', en: 'Barbary galley',
      hull: 285, crew: 62, gun: 1.02, speed: 1.16, evade: 0.18, acc: 0.56, shots: 5, reload: 1, sailHp: 145,
      prize: 1650, loot: [470, 860], board: 1.06, capClass: 'baghla', trait: null,
      look: { paint: 'red', sail: 'none', figure: 'none', flag: 'royal' } };
    BAT_ENEMY_TYPES.reg_buccaneer = { kind: 'reg_buccaneer', ko: '버커니어', en: 'Buccaneer',
      hull: 305, crew: 52, gun: 1.10, speed: 1.06, evade: 0.14, acc: 0.58, shots: 5, reload: 1, sailHp: 160,
      prize: 1700, loot: [500, 880], board: 1.06, capClass: 'frigate', trait: null,
      look: { paint: 'black', sail: 'wave', figure: 'none', flag: 'royal' } };
  }
  /* 28_ships 의 restoreShipClass 는 4척 등록 전에 돌므로 저장된 기함 클래스를 여기서 다시 적용 */
  try {
    const k = localStorage.getItem('cac.ship');
    if (k && SHIP_BY_KEY[k]) { S.shipClass = k; applyShipStats(k); }
  } catch (e) { }
})();

/* ---------------- 3. 패시브 훅 ---------------- */
function regNoLook(key) { return !!REG_SHIPS[key]; }
function regIsRegional(key) { return !!REG_SHIPS[key]; }
function regSupplyFactor() { return (typeof shipClassNow === 'function' && shipClassNow() === 'junk') ? 0.75 : 1; }
function regWindFactor(wf) {
  /* 바글라 — 역풍 페널티 무시 (어느 방향이든 최소 0.8 의 돛 효율) */
  return (typeof shipClassNow === 'function' && shipClassNow() === 'baghla') ? Math.max(wf, 0.8) : wf;
}
function regIncomingMul() {
  const P = (typeof BAT !== 'undefined') ? BAT.P : null;
  return (P && P.armor) ? P.armor : 1;
}
function regDuelStartMomentum() {
  try { return (typeof shipClassNow === 'function' && shipClassNow() === 'atake') ? 25 : 0; } catch (e) { return 0; }
}
function regPirateLabel(p) {
  if (!p || !p.reg || p.name) return null;
  const G = REG_PIRATE_GROUPS[p.reg];
  return G ? { ko: G.ko, en: G.en } : null;
}
function regOnBatInit() {
  const P = BAT.P; if (!P) return;
  BAT.skillCool = 0; BAT.regBanner = null; BAT.regFx = []; BAT.lastSkill = null;
  const cls = P.cls;
  if (cls === 'turtle') P.armor = 0.85;          /* 철갑 — 적 포격 피해 -15% */
  if (cls === 'atake') P.regBoard = 1.0;
  P.regCls = (cls && REG_SKILLS[cls]) ? cls : null;
}
function regOnNextTurn() {
  if (typeof BAT === 'undefined') return;
  if ((BAT.skillCool || 0) > 0) BAT.skillCool = Math.max(0, BAT.skillCool - 1);
}

/* ---------------- 4. 기함 특수기 — 전투 연동 ---------------- */
function regSkillIconURL(cls, def) {
  if (def.iconImg && typeof upImg === 'function') return upImg(def.iconImg);
  return (typeof iconURI === 'function') ? iconURI(def.icon || 'compass') : '';
}
function regEnsureSkillEl() {
  const box = document.getElementById('batcmd'); if (!box) return null;
  let el = document.getElementById('bcSkill');
  if (!el) {
    el = document.createElement('div'); el.id = 'bcSkill'; el.className = 'bcrow regskrow'; el.style.display = 'none';
    const cmds = document.getElementById('bcCmds');
    if (cmds && cmds.parentNode === box) box.insertBefore(el, cmds); else box.appendChild(el);
  }
  return el;
}
function regUpdateSkillRow() {
  const el = regEnsureSkillEl(); if (!el) return;
  const P = (typeof BAT !== 'undefined') ? BAT.P : null;
  const cls = P && P.cls;
  const def = (cls && REG_SKILLS[cls]) ? REG_SKILLS[cls] : null;
  if (!def || !P || BAT.over) { el.style.display = 'none'; el.innerHTML = ''; return; }
  el.style.display = '';
  const cool = BAT.skillCool || 0;
  const ready = cool <= 0 && BAT.state === 'choose' && !BAT.over;
  const ship = REG_SHIPS[cls];
  const nm = LANG === 'en' ? def.en : def.ko;
  const line = LANG === 'en' ? def.lineEn : def.lineKo;
  el.innerHTML =
    '<button class="regsk' + (ready ? ' ready' : '') + '" data-regskill="1" type="button">' +
      '<span class="regsk-ic"><img src="' + regSkillIconURL(cls, def) + '" alt=""></span>' +
      '<span class="regsk-tx"><b>' + nm + (ready ? ' <i class="regsk-tag">' + T('발동!', 'Ready!') + '</i>' : '') + '</b>' +
      '<span>' + line + '</span></span>' +
      '<span class="regsk-cd">' + T('재사용', 'Reuse') + '<b>' + (cool > 0 ? cool + T('턴', 't') : def.cool + T('턴', 't')) + '</b></span>' +
    '</button>';
  const btn = el.querySelector('[data-regskill]');
  if (btn) btn.onclick = () => {
    if (ready) regUseSkill();
    else if (cool > 0) toast(T('특수기 재사용까지 ' + cool + '턴 남았습니다', 'Skill recharging — ' + cool + ' turn(s) left'));
    else if (BAT.state !== 'choose') toast(T('지금은 명령을 고를 수 없습니다', 'Not your turn to give orders'));
  };
}
function regUseSkill() {
  const P = BAT.P, E = BAT.E;
  if (!P || !E || BAT.over || BAT.state !== 'choose') return false;
  const cls = P.cls, def = REG_SKILLS[cls]; if (!def) return false;
  if ((BAT.skillCool || 0) > 0) { toast(T('특수기 재사용까지 ' + BAT.skillCool + '턴', 'Skill recharging — ' + BAT.skillCool + ' turn(s)')); return false; }
  const rg = (typeof batRangeInfo === 'function') ? batRangeInfo() : { dmg: 1, id: 'mid', ko: '', en: '' };
  BAT.state = 'anim'; BAT.pending = null; BAT.lock = 0;
  BAT.skillCool = def.cool;
  const now = performance.now();
  const sDef = REG_SKILLS[cls];
  if (cls === 'turtle') {
    /* 「용머리 화포」 — 정면 부채꼴 화염 · 선체 220% · 화재 2턴 */
    BAT.tbearing = BAT.bearing; P.ta = BAT.bearing; P.a = BAT.bearing; E.ta = BAT.bearing + Math.PI;
    BAT.tdist = clamp(BAT.dist, 300, 640);
    const base = 13.5 * P.gun * 6 * 2.2 * rg.dmg;
    const dmg = Math.max(1, Math.round(base * (typeof batRand === 'function' ? batRand(0.94, 1.06) : 1)));
    E.hull = Math.max(0, E.hull - dmg);
    E.sailHp = Math.max(0, E.sailHp - Math.round(E.sailMax * 0.12));
    E.burnTurns = Math.max(E.burnTurns || 0, 2);
    /* 2026-12-21 v2 — 뱃머리 용머리 '입끝'(프레임 실측)에서만 발사. 선체·갑판·선미를 절대 덮지 않는다 */
    const mo = regTurtleMouthWorld(P);
    const tp = regEnemyAimPoint(E);
    const fang = Math.atan2(tp.y - mo.y, tp.x - mo.x);
    const flen = Math.max(120, Math.hypot(tp.x - mo.x, tp.y - mo.y));
    const fseed = Math.floor(Math.random() * 9000) + 17;
    BAT.regFx.push({ kind: 'cone', t0: now, life: 1400, x0: mo.x + Math.cos(fang) * 12, y0: mo.y + Math.sin(fang) * 12,
      ang: fang, len: flen, seed: fseed });
    BAT.regFx.push({ kind: 'burst', t0: now + 250, life: 1050, x: tp.x, y: tp.y, seed: fseed + 53 });
    batFxText('-' + dmg, tp.x, tp.y - 78, '#fff0c4', { size: 32, weight: 700, life: 1.15 });
    batFxText(T('🔥 화재 2턴', '🔥 Burn 2 turns'), tp.x, tp.y - 134, '#ffc24d', { size: 22, weight: 600, life: 1.15 });
    bLog('「' + sDef.ko + '」 발동! ' + E.def.ko + ' 선체 -' + dmg + ' · 화재 2턴',
         '“' + sDef.en + '”! ' + E.def.en + ' hull −' + dmg + ' · burn 2 turns');
    BAT.regBanner = { ko: '제 ' + BAT.turn + ' 턴 — 기함 특수기 「' + sDef.ko + '」 발동!',
                      en: 'Turn ' + BAT.turn + ' — flagship skill “' + sDef.en + '”!', until: now + 2400 };
    BAT.shake = 0.5;
    BAT.lastSkill = { cls: 'turtle', id: sDef.id, dmg: dmg, burn: 2, turn: BAT.turn };
    batCheckOutcome();
  } else if (cls === 'atake') {
    /* 「일제 접현」 — 즉시 접현 + 적 선원 -28% + 다음 백병전 +30% */
    BAT.tbearing = BAT.bearing; BAT.tdist = 240; P.ta = BAT.bearing; E.ta = BAT.bearing + Math.PI;
    const crewDmg = Math.max(1, Math.round(E.crew * 0.28));
    E.crew = Math.max(0, E.crew - crewDmg);
    E.sailHp = Math.max(0, E.sailHp - Math.round(E.sailMax * 0.15));
    P.regBoardMul = 1.3;
    batFxText(T('일제 접현!', 'Mass grapple!'), P.x, P.y - 98, '#ffe6ab');
    batFxText(T('적 선원 -', 'Crew −') + crewDmg, E.x, E.y - 98, '#ff9d7a');
    bLog('「' + sDef.ko + '」 발동! 전 선원 접현 돌격 — 적 선원 -' + crewDmg + ' · 다음 백병전 +30%',
         '“' + sDef.en + '”! All hands storm aboard — enemy crew −' + crewDmg + ' · next boarding +30%');
    BAT.regBanner = { ko: '제 ' + BAT.turn + ' 턴 — 기함 특수기 「' + sDef.ko + '」 발동!',
                      en: 'Turn ' + BAT.turn + ' — flagship skill “' + sDef.en + '”!', until: now + 2400 };
    BAT.shake = 0.36;
    BAT.lastSkill = { cls: 'atake', id: sDef.id, crewDmg: crewDmg, turn: BAT.turn };
    batCheckOutcome();
  } else if (cls === 'junk') {
    /* 「화물창 보급」 — 선체 +22% · 선원 +18% 응급 복구 */
    const hg = Math.max(1, Math.round(P.hullMax * 0.22)), cg = Math.max(1, Math.round(P.crewMax * 0.18));
    P.hull = Math.min(P.hullMax, P.hull + hg);
    P.crew = Math.min(P.crewMax, P.crew + cg);
    P.sailHp = Math.min(P.sailMax, P.sailHp + Math.round(P.sailMax * 0.10));
    batFxText(T('선체 +', 'Hull +') + hg, P.x, P.y - 100, '#8ee39a');
    batFxText(T('선원 +', 'Crew +') + cg, P.x, P.y - 68, '#8cc8ff');
    bLog('「' + sDef.ko + '」 발동! 화물창의 예비 물자로 응급 복구 — 선체 +' + hg + ' · 선원 +' + cg,
         '“' + sDef.en + '”! Emergency repairs from the hold — hull +' + hg + ' · crew +' + cg);
    BAT.regBanner = { ko: '제 ' + BAT.turn + ' 턴 — 기함 특수기 「' + sDef.ko + '」 발동!',
                      en: 'Turn ' + BAT.turn + ' — flagship skill “' + sDef.en + '”!', until: now + 2400 };
    BAT.lastSkill = { cls: 'junk', id: sDef.id, hull: hg, crew: cg, turn: BAT.turn };
    batSchedule('enemy', 0.9);
  } else if (cls === 'baghla') {
    /* 「삼각돛 급선회」 — 다음 적 포격 피해 -75% · 거리 확보 */
    P.evadeNext = true; P.evadeMul = 0.25;
    BAT.tbearing = BAT.bearing + (batRand() < 0.5 ? -0.6 : 0.6);
    BAT.tdist = clamp(BAT.dist + 380, 320, 1500);
    P.ta = BAT.tbearing + Math.PI; E.ta = BAT.tbearing;
    batFxText(T('삼각돛 급선회!', 'Lateen sharp turn!'), P.x, P.y - 100, '#8cc8ff');
    bLog('「' + sDef.ko + '」 발동! 삼각돛을 돌려 급선회 — 다음 적 포격 피해 -75% · 거리 확보',
         '“' + sDef.en + '”! Swinging on the lateen — next enemy broadside −75% · opens the range');
    BAT.regBanner = { ko: '제 ' + BAT.turn + ' 턴 — 기함 특수기 「' + sDef.ko + '」 발동!',
                      en: 'Turn ' + BAT.turn + ' — flagship skill “' + sDef.en + '”!', until: now + 2400 };
    BAT.lastSkill = { cls: 'baghla', id: sDef.id, evade: 0.75, turn: BAT.turn };
    batSchedule('enemy', 0.85);
  }
  /* 2026-12-21 — 기함 특수기(용머리 화포·일제 접현·화물창 보급·삼각돛 급선회) 햅틱 [28,22,48] */
  try { if (typeof haptic === 'function') haptic([28, 22, 48]); } catch (e) { }
  try { batUpdateCmd(); batHUD(); } catch (e) { }
  try { if (typeof sfx === 'function') sfx('fire', .5); } catch (e) { }
  return true;
}
function regBannerText(bannerTxt) {
  const b = BAT.regBanner; if (!b) return bannerTxt;
  const rgn = (typeof batRangeName === 'function') ? batRangeName() : '';
  return T(b.ko, b.en) + '  ·  ' + T('거리 ' + batDistTxt(BAT.dist) + ' (' + rgn + ')', 'Range ' + batDistTxt(BAT.dist) + ' (' + rgn + ')');
}
/* =========================================================================
   전투 이펙트 v2 (2026-12-21) — 거북선 「용머리 화포」 부채꼴 화염 + 착탄 화염구
   · 발사점: 거북선 스프라이트 프레임의 용머리 입끝(방향별 픽셀 실측, 2× 배율)
   · 부채꼴 다층 화염(붉은주황 광휘 → 주황 몸통 → 황금·백열 심지) + 불혀 줄기
     + 자잘한 16비트 불티(2~7px)·연기 입자 — 내 갑판·선미 침범 0
   · 착탄: 16비트 픽셀 화염구 폭발 + 화염 파동 링 2겹 + 흩어지는 불꽃 파편·연기
   ========================================================================= */
const REG_TURTLE_MOUTH_PX = {
  E: [126, 50], SE: [126, 76], S: [45, 100], SW: [2, 74],
  W: [2, 44], NW: [3, 34], N: [43, 30], NE: [125, 37]
};
function regTurtleMouthWorld(P) {
  const a = (P && P.a != null) ? P.a : 0;
  const dir = (typeof ship8DirFromAngle === 'function') ? ship8DirFromAngle(a) : 'NE';
  const F = (typeof ship8Frame === 'function') ? ship8Frame('turtle', dir) : null;
  const m = REG_TURTLE_MOUTH_PX[dir] || REG_TURTLE_MOUTH_PX.NE;
  if (F) return { x: P.x + (m[0] - F.ax) * 2, y: P.y + (m[1] - F.ay) * 2, dir: dir };
  return { x: P.x + Math.cos(a) * 150, y: P.y + Math.sin(a) * 150, dir: dir };
}
/* 적함 선체 중심(스프라이트 프레임 기준) — 착탄·화염 종점 */
function regEnemyAimPoint(E) {
  try {
    const key = (E.def && E.def.capClass) || 'bark';
    const dir = (typeof ship8DirFromAngle === 'function') ? ship8DirFromAngle(E.a) : 'S';
    const F = (typeof ship8Frame === 'function') ? ship8Frame(key, dir) : null;
    if (F) return { x: E.x + (F.w * 0.5 - F.ax) * 2, y: E.y + (F.h * 0.62 - F.ay) * 2 };
  } catch (e) { }
  return { x: E.x, y: E.y };
}
function regFxHash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function regFxEaseOut(k) { k = k < 0 ? 0 : (k > 1 ? 1 : k); return 1 - Math.pow(1 - k, 3); }
function regFxEmberColor(r) {
  return r < 0.20 ? '255,250,226' : (r < 0.50 ? '255,214,104' : (r < 0.80 ? '255,150,44' : '236,86,24'));
}
/* ---- 부채꼴 화염 ---- */
function regDrawFlameCone(ctx, f, now, tsec) {
  const k = clamp((now - f.t0) / f.life, 0, 1);
  const cs = Math.cos(f.ang), sn = Math.sin(f.ang), px = -sn, py = cs;
  const len = f.len, tanS = Math.tan(0.36);
  const head = regFxEaseOut(k / 0.24);
  const tail = k < 0.60 ? 0 : Math.pow((k - 0.60) / 0.40, 1.7) * 0.90;
  if (head <= tail) return;
  const fade = k < 0.04 ? k / 0.04 : (k < 0.72 ? 1 : Math.max(0, 1 - (k - 0.72) / 0.28));
  const Rof = (u) => (7 + len * u * tanS) * (1 + 0.05 * Math.sin(tsec * 21 + u * 15 + (f.seed || 0) % 7));
  const U = (q) => tail + (head - tail) * q;
  const seed = f.seed || 0;

  /* 0) 연기 — 불길 뒤로 피어오르는 따뜻한 회갈색 연기 퍼프 + 16비트 연기 조각 */
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 16; i++) {
    const r1 = regFxHash(seed + i * 7.3), r2 = regFxHash(seed + i * 13.7 + 4);
    const q = (r1 + k * 0.30) % 1;
    const u = U(0.10 + 0.85 * q);
    const d = len * u;
    const lat = (r2 * 2 - 1) * Rof(u) * (0.72 + 0.50 * u) + Math.sin(tsec * 2.2 + i) * 6;
    const sx = f.x0 + cs * d + px * lat, sy = f.y0 + sn * d + py * lat - k * 34 - i * 0.5;
    const rr = 10 + 24 * u + k * 18;
    const al = 0.19 * fade * (0.30 + 0.70 * u) * (1 - k * 0.50);
    if (al <= 0.012) continue;
    ctx.fillStyle = 'rgba(44,36,38,' + al.toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(sx, sy, rr * 0.9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(126,104,92,' + (al * 0.55).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(sx - rr * 0.18, sy - rr * 0.24, rr * 0.5, 0, Math.PI * 2); ctx.fill();
  }
  /* 16비트 연기 조각 — 자잘한 회갈색 사각 입자(3~8px)가 불길 가장자리에서 피어오른다 */
  for (let i = 0; i < 36; i++) {
    const r1 = regFxHash(seed + i * 4.17 + 71), r2 = regFxHash(seed + i * 6.53 + 93), r3 = regFxHash(seed + i * 8.21 + 57);
    const q = (r1 + k * 0.55) % 1;
    const u = U(0.05 + 0.90 * q);
    const lat = (r3 * 2 - 1) * Rof(u) * (0.86 + 0.34 * u);
    const sz = 3 + Math.floor(r2 * 4) + (r3 > 0.8 ? 2 : 0);
    const sx = f.x0 + cs * (len * u) + px * lat + Math.sin(tsec * 1.8 + i * 3.1) * 5;
    const sy = f.y0 + sn * (len * u) + py * lat - k * 46 - r2 * 18;
    const al = 0.26 * fade * Math.min(1, q * 6) * (1 - q * 0.55);
    if (al <= 0.02) continue;
    ctx.fillStyle = (r2 < 0.5 ? 'rgba(58,48,48,' : 'rgba(104,88,80,') + al.toFixed(3) + ')';
    ctx.fillRect(Math.round(sx - sz / 2), Math.round(sy - sz / 2), sz, sz);
  }
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  /* 1) 바깥 붉은주황 광휘 — 부채꼴 전체를 감싸는 넓은 불빛 */
  const N = 26;
  for (let i = 0; i < N; i++) {
    const u = U((i + 0.5) / N);
    const d = len * u;
    const cx = f.x0 + cs * d, cy = f.y0 + sn * d;
    const rr = Rof(u) * 1.30 + 8;
    const al = (0.34 * fade) * (0.50 + 0.50 * Math.sqrt(u)) * (1 - 0.25 * u);
    const rg = ctx.createRadialGradient(cx, cy, 1, cx, cy, rr);
    rg.addColorStop(0, 'rgba(255,98,24,' + al.toFixed(3) + ')');
    rg.addColorStop(0.6, 'rgba(255,58,12,' + (al * 0.62).toFixed(3) + ')');
    rg.addColorStop(1, 'rgba(176,22,4,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.fill();
  }
  /* 2) 주황빛 몸통 */
  for (let i = 0; i < N; i++) {
    const u = U((i + 0.5) / N);
    const d = len * u;
    const cx = f.x0 + cs * d, cy = f.y0 + sn * d;
    const rr = Rof(u) * 0.80 + 4;
    const al = (0.30 * fade) * (0.62 + 0.38 * Math.sqrt(u));
    const rg = ctx.createRadialGradient(cx, cy, 1, cx, cy, rr);
    rg.addColorStop(0, 'rgba(255,172,54,' + al.toFixed(3) + ')');
    rg.addColorStop(0.55, 'rgba(255,112,24,' + (al * 0.55).toFixed(3) + ')');
    rg.addColorStop(1, 'rgba(255,80,16,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.fill();
  }
  /* 3) 황금·백열 심지 줄기 — 입끝에서 뻗는 밝은 불줄기 (입 주변일수록 백열) */
  for (let i = 0; i < 20; i++) {
    const u = U((i + 0.5) / 20);
    const d = len * u;
    const cx = f.x0 + cs * d, cy = f.y0 + sn * d;
    const rr = 5 + len * u * tanS * 0.30;
    const al = Math.min(1, (0.40 * fade) * (1 - 0.48 * u) * (1 + 1.05 * Math.max(0, 1 - u * 3.2)));
    const rg = ctx.createRadialGradient(cx, cy, 1, cx, cy, rr);
    rg.addColorStop(0, 'rgba(255,247,212,' + al.toFixed(3) + ')');
    rg.addColorStop(0.5, 'rgba(255,212,100,' + (al * 0.58).toFixed(3) + ')');
    rg.addColorStop(1, 'rgba(255,170,40,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.fill();
  }
  /* 4) 타오르는 불혀 — 부채꼴 안을 길게 흐르는 부드러운 황금 불줄기 5줄 */
  for (let j = 0; j < 5; j++) {
    const r1 = regFxHash(seed + j * 3.7 + 11), r2 = regFxHash(seed + j * 9.1 + 23);
    const lane = (j / 4 * 2 - 1) * 0.62 + (r1 - 0.5) * 0.14;
    const umax = head * (0.46 + 0.34 * r1);
    if (umax <= tail) continue;
    const ph = r2 * 6.2832;
    ctx.strokeStyle = 'rgba(255,226,140,' + (0.17 * fade).toFixed(3) + ')';
    ctx.lineWidth = 5.0 + r1 * 4.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let s = 0; s <= 14; s++) {
      const u = tail + (umax - tail) * (s / 14);
      const R = Rof(u);
      const lat = lane * R * 0.80 + Math.sin(u * len * 0.036 + tsec * 8 + ph) * R * 0.14;
      const sx = f.x0 + cs * (len * u) + px * lat, sy = f.y0 + sn * (len * u) + py * lat;
      if (s === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }
  /* 5) 16비트 불티 — 자잘한 네모 조각(2~7px)이 부채꼴 안을 흐르며 타오른다 */
  for (let i = 0; i < 230; i++) {
    const r1 = regFxHash(seed + i * 1.37), r2 = regFxHash(seed + i * 2.91 + 17), r3 = regFxHash(seed + i * 4.73 + 41);
    const prog = (r1 + k * (1.30 + r2 * 0.85)) % 1;
    const u = tail + (head - tail) * prog;
    if (u < 0.015 || u > 0.995) continue;
    const latMax = Rof(u) * 0.98;
    const lat = (r3 * 2 - 1) * latMax * (0.30 + 0.72 * Math.sqrt(prog)) + Math.sin(tsec * 11 + i * 1.7) * 3.0 * u;
    const sx = f.x0 + cs * (len * u) + px * lat, sy = f.y0 + sn * (len * u) + py * lat;
    let sz = 2 + Math.floor(r2 * 4);                 /* 2~5px */
    if (r3 > 0.86) sz += 2;                          /* 가끔 6~7px */
    if (u < 0.14) sz = Math.min(8, sz + 1);
    if (prog > 0.6 && r1 > 0.7) sz += 1;
    const al = fade * Math.min(1, prog * 9) * (1 - 0.30 * u) * (0.60 + 0.40 * r1);
    if (al <= 0.03) continue;
    const cc = regFxEmberColor(r3);
    ctx.fillStyle = 'rgba(' + cc + ',' + Math.min(1, al).toFixed(3) + ')';
    ctx.fillRect(Math.round(sx - sz / 2), Math.round(sy - sz / 2), sz, sz);
    if (sz >= 5 && r1 > 0.45) {
      ctx.fillStyle = 'rgba(255,244,196,' + Math.min(1, al * 0.8).toFixed(3) + ')';
      ctx.fillRect(Math.round(sx - sz / 2), Math.round(sy - sz / 2), sz - 2, sz - 2);
    }
  }
  /* 입끝 청백 섬광 — 발사 직후 0.5초 */
  if (k < 0.5) {
    const mf = 1 - k / 0.5;
    const mr = 24 + 38 * Math.min(1, k / 0.12);
    const mg = ctx.createRadialGradient(f.x0, f.y0, 1, f.x0, f.y0, mr);
    mg.addColorStop(0, 'rgba(255,252,230,' + (0.80 * mf).toFixed(3) + ')');
    mg.addColorStop(0.4, 'rgba(255,206,92,' + (0.50 * mf).toFixed(3) + ')');
    mg.addColorStop(1, 'rgba(255,120,30,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(f.x0, f.y0, mr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
/* ---- 착탄 화염구 폭발 ---- */
function regDrawFireBurst(ctx, f, now, tsec) {
  if (now < f.t0) return;
  const k = clamp((now - f.t0) / f.life, 0, 1);
  const kf = Math.min(1, k / 0.42);
  const grow = 1 - Math.pow(1 - kf, 3);
  const fade = k < 0.07 ? k / 0.07 : Math.pow(Math.max(0, 1 - (k - 0.07) / 0.93), 1.25);
  const cx = f.x, cy = f.y, seed = f.seed || 0;

  /* 0) 검은 연기 기둥 (source-over) */
  ctx.save();
  for (let i = 0; i < 14; i++) {
    const r1 = regFxHash(seed + i * 5.1), r2 = regFxHash(seed + i * 8.7 + 9);
    const an = r1 * Math.PI * 2;
    const dist = (0.20 + 0.60 * r2) * grow * 66;
    const sx = cx + Math.cos(an) * dist, sy = cy + Math.sin(an) * dist * 0.72 - k * (36 + 34 * r1);
    const rr = (11 + 20 * r2) + k * 26;
    const al = 0.30 * fade * (0.45 + 0.55 * r2);
    if (al <= 0.012) continue;
    ctx.fillStyle = 'rgba(38,30,32,' + al.toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(sx, sy, rr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(116,94,84,' + (al * 0.5).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(sx - rr * 0.22, sy - rr * 0.28, rr * 0.55, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  /* 1) 화염구 광휘 — 붉은주황 → 황금 → 백열 중심 */
  const Rg = 26 + 92 * grow;
  const g1 = ctx.createRadialGradient(cx, cy, 2, cx, cy, Rg);
  g1.addColorStop(0, 'rgba(255,240,180,' + (0.60 * fade).toFixed(3) + ')');
  g1.addColorStop(0.24, 'rgba(255,196,72,' + (0.58 * fade).toFixed(3) + ')');
  g1.addColorStop(0.50, 'rgba(255,112,28,' + (0.44 * fade).toFixed(3) + ')');
  g1.addColorStop(0.80, 'rgba(208,48,12,' + (0.26 * fade).toFixed(3) + ')');
  g1.addColorStop(1, 'rgba(140,18,4,0)');
  ctx.fillStyle = g1; ctx.beginPath(); ctx.arc(cx, cy, Rg, 0, Math.PI * 2); ctx.fill();

  /* 2) 16비트 화염구 — 8px 픽셀 블록 격자로 타오르는 불덩어리 (안→밖: 백열→황금→주황→주홍) */
  ctx.globalCompositeOperation = 'source-over';      /* 16비트 픽셀 블록은 또렷하게 */
  const cell = 8, Rf = 14 + 76 * grow;
  const gx0 = Math.floor((cx - Rf) / cell), gx1 = Math.ceil((cx + Rf) / cell);
  const gy0 = Math.floor((cy - Rf) / cell), gy1 = Math.ceil((cy + Rf) / cell);
  for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) {
    const ox = gx * cell + cell / 2 - cx, oy = gy * cell + cell / 2 - cy;
    const d = Math.hypot(ox, oy) / Rf;
    const ns = regFxHash(gx * 73.1 + gy * 191.3 + seed * 0.37);
    const lim = 0.70 + ns * 0.36;
    if (d > lim) continue;
    const q = d / lim;
    const al = Math.min(1, fade * (0.92 - q * 0.28));
    if (al <= 0.02) continue;
    ctx.fillStyle = q < 0.24 ? 'rgba(255,252,226,' + al.toFixed(3) + ')'
      : q < 0.48 ? 'rgba(255,224,110,' + al.toFixed(3) + ')'
      : q < 0.72 ? 'rgba(255,166,52,' + (al * 0.95).toFixed(3) + ')'
      : q < 0.90 ? 'rgba(240,92,24,' + (al * 0.9).toFixed(3) + ')'
      : 'rgba(176,38,10,' + (al * 0.85).toFixed(3) + ')';
    ctx.fillRect(Math.round(gx * cell), Math.round(gy * cell), cell, cell);
  }
  ctx.globalCompositeOperation = 'lighter';

  /* 3) 화염 파동 링 — 황금 충격파(점선 16비트) + 주홍 안쪽 링 + 백열 섬광 링 */
  const ring = (R, lw, rgb, al, dash) => {
    if (al <= 0.01 || R <= 0) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(' + rgb + ',' + Math.min(1, al).toFixed(3) + ')';
    ctx.lineWidth = Math.max(1.5, lw);
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  };
  ring(22 + 122 * grow, 9 * (1 - k) + 2, '255,200,96', 0.85 * fade, [16, 7]);
  ring(16 + 92 * grow, 6 * (1 - k) + 1.5, '255,106,32', 0.62 * fade, null);
  if (k < 0.45) ring(10 + 60 * grow, 3.2, '255,246,206', 0.85 * (1 - k / 0.45), null);

  /* 4) 흩어지는 불꽃 파편 — 사방으로 튀며 살짝 낙하, 짧은 픽셀 잔상 */
  for (let i = 0; i < 52; i++) {
    const r1 = regFxHash(seed + i * 2.13 + 5), r2 = regFxHash(seed + i * 3.71 + 19), r3 = regFxHash(seed + i * 6.37 + 31);
    const an = r1 * Math.PI * 2;
    const spd = 44 + 120 * r2;
    const tt = Math.min(1, k * 1.22);
    const d = spd * (1 - Math.pow(1 - tt, 2.2));
    const drop = tt * tt * 44;
    const sx = cx + Math.cos(an) * d, sy = cy + Math.sin(an) * d * 0.80 + drop;
    const sz = 2 + Math.floor(r3 * 4) + (r3 > 0.88 ? 2 : 0);
    const al = Math.pow(1 - k, 1.4) * (0.65 + 0.35 * r1);
    if (al <= 0.04) continue;
    const cc = regFxEmberColor(r3 + 0.13);
    ctx.fillStyle = 'rgba(' + cc + ',' + Math.min(1, al).toFixed(3) + ')';
    ctx.fillRect(Math.round(sx - sz / 2), Math.round(sy - sz / 2), sz, sz);
    const ux = Math.cos(an), uy = Math.sin(an) * 0.8 + tt * 0.25, ul = Math.hypot(ux, uy) || 1;
    ctx.fillStyle = 'rgba(' + cc + ',' + Math.min(1, al * 0.42).toFixed(3) + ')';
    ctx.fillRect(Math.round(sx - ux / ul * (sz + 2) - 1), Math.round(sy - uy / ul * (sz + 2) - 1), Math.max(2, sz - 1), Math.max(2, sz - 1));
  }
  /* 5) 중심 백열 섬광 (초반) */
  if (k < 0.30) {
    const ff = 1 - k / 0.30;
    const R2 = 12 + 34 * Math.min(1, k / 0.10);
    const g2 = ctx.createRadialGradient(cx, cy, 1, cx, cy, R2);
    g2.addColorStop(0, 'rgba(255,255,242,' + (0.72 * ff).toFixed(3) + ')');
    g2.addColorStop(0.55, 'rgba(255,222,118,' + (0.40 * ff).toFixed(3) + ')');
    g2.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(cx, cy, R2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function regDrawBattleFx(ctx, t) {
  const list = BAT.regFx; if (!list || !list.length) return;
  const now = performance.now(), tsec = now / 1000;
  ctx.save();
  for (const f of list) {
    if (now - f.t0 < 0 || now - f.t0 > f.life) continue;
    if (f.kind === 'cone') regDrawFlameCone(ctx, f, now, tsec);
    else if (f.kind === 'burst') regDrawFireBurst(ctx, f, now, tsec);
  }
  ctx.restore();
  BAT.regFx = list.filter(f => now - f.t0 < f.life);
}
/* 아타케부네 「일제 접현」 — 다음 백병전 +30% (boardMul 배율) */
try {
  const _regBoard = batPlayerBoard;
  batPlayerBoard = function () {
    const P = BAT.P;
    let mul = 0;
    if (P && P.regBoardMul) { mul = P.regBoardMul; P.boardMul *= mul; P.regBoardMul = 0; }
    const r = _regBoard.apply(this, arguments);
    if (mul && P) P.boardMul /= mul;
    try { if (mul && typeof DUEL !== 'undefined' && DUEL.on) DUEL.pmo = clamp(DUEL.pmo + 15, 0, 100); } catch (e) { }
    return r;
  };
} catch (e) { }

/* ---------------- 5. 바다 위 권역별 적선 통일 ---------------- */
function regNearestPortGroup(x, y) {
  if (typeof SEA === 'undefined' || !SEA.ports) return null;
  let best = null, bd = 1e18;
  for (const p of SEA.ports) {
    if (p.id === 'cove' || p.id === 'unknown') continue;
    const d = seaDist(x, y, p.x, p.y);
    if (d < bd) { bd = d; best = p; }
  }
  if (!best) return null;
  return REG_PORT_GROUP[best.id] || null;
}
/* 1.1.22 — 거점 치안 연동: 1.1.18의 내 깃발(●)·라이벌 제압 상태에 따라 권역 해적의 수와 재출현 간격이 달라진다.
   · 미장악·라이벌 활개 해역       : 최대 2척 · 재출현 16초
   · 내 깃발(●) 거점이 있는 해역    : 최대 1척 · 재출현 32초(2배) — 개척한 보람이 체감된다
   · 라이벌 제압(전 해역 장악) 해역 : 0척 — 1.1.18 안전 항로(해적선 접근 없음)와 동일 */
function regPirateSecurity() {
  const out = { cap: 2, respawnMs: 16000, terr: '', owned: 0, cleared: false };
  try {
    if (typeof freeOn === 'function' && freeOn() && typeof freeTerrAtPoint === 'function' && typeof SEA !== 'undefined' && SEA.ship) {
      const tid = freeTerrAtPoint(SEA.ship.x, SEA.ship.y); out.terr = tid || '';
      if (tid) {
        out.cleared = (typeof freeRivalOut === 'function') && freeRivalOut(tid);
        out.owned = (typeof freeOwnedCount === 'function') ? (freeOwnedCount(tid) | 0) : 0;
        if (out.cleared) { out.cap = 0; out.respawnMs = 60000; }
        else if (out.owned > 0) { out.cap = 1; out.respawnMs = 32000; }
      }
    }
  } catch (e) { }
  return out;
}
function regPirateTick(dt) {
  if (typeof SEA === 'undefined' || !SEA.pirates || !SEA.ship) return;
  dt = Math.min(0.1, dt || 0.016);
  const sh = SEA.ship, nowMs = performance.now();
  const calm = nowMs < (SEA.pirateCalmUntil || 0);   /* 1.1.22 — 해전 직후 재조우 쿨타임 */
  /* 1) 권역 해적 — 죽거나 멀어진 것은 정리하고, 가까우면 다가온다 */
  for (let i = SEA.pirates.length - 1; i >= 0; i--) {
    const p = SEA.pirates[i];
    if (!p.reg) continue;
    if (!p.alive) {
      SEA.pirates.splice(i, 1);
      const sec0 = regPirateSecurity();
      let left = 0; for (const q of SEA.pirates) if (q.alive && q.reg === p.reg) left++;
      if (left < sec0.cap) REG.pirNext[p.reg] = nowMs + (sec0.respawnMs || 16000);
      continue;
    }
    const d = seaDist(sh.x, sh.y, p.x, p.y);
    if (d > 3800) { SEA.pirates.splice(i, 1); continue; }
    if (!calm && d > 260 && d < 1700 && nowMs >= (p.cool || 0)) {
      let pdx = sh.x - p.x;
      if (pdx > SEA.W / 2) pdx -= SEA.W; else if (pdx < -SEA.W / 2) pdx += SEA.W;
      const a = Math.atan2(sh.y - p.y, pdx);
      p.a = a;
      const v = 42 * dt;
      const nx = seaWx(p.x + Math.cos(a) * v), ny = p.y + Math.sin(a) * v;
      if (!shipBlockedAt(nx, ny, 42)) { p.x = nx; p.y = ny; }
    }
  }
  REG.pirT = (REG.pirT || 0) + dt;
  if (REG.pirT < 1.5) return;
  REG.pirT = 0;
  /* 2026-12-23 — 1부(유럽 항해)에서는 권역 해적을 띄우지 않는다 (조우 빈도 대폭 하향 · 완만한 곡선) */
  const _beat = (typeof M9 !== 'undefined' && M9 && M9.started) ? (M9.beat | 0) : 99;
  if (_beat < 28) return;
  if (calm) return;
  const grp = regNearestPortGroup(sh.x, sh.y);
  if (!grp) return;
  const sec = regPirateSecurity();
  if (sec.cap <= 0) return;                                   /* 제압 해역 — 안전 항로 */
  let mine = 0; for (const p of SEA.pirates) if (p.alive && p.reg === grp) mine++;
  if (mine >= sec.cap) return;                                /* 해역 치안: 미장악 2척 · 내 깃발 1척 */
  if (nowMs < (REG.pirNext[grp] || 0)) return;
  if (nowMs < (SEA.immune || 0) || (typeof seaSafeZone === 'function' && seaSafeZone(sh.x, sh.y))) return;
  const G = REG_PIRATE_GROUPS[grp];
  let sp = null;
  for (let tries = 0; tries < 16 && !sp; tries++) {
    const a = Math.random() * Math.PI * 2;
    const r = 520 + Math.random() * 260;
    const q = m5OpenSeaNear(sh.x + Math.cos(a) * r, sh.y + Math.sin(a) * r);
    /* 항구 경비 수역(seaSafeZone)에는 절대 스폰하지 않는다 */
    if (seaDist(sh.x, sh.y, q.x, q.y) > 360 && !(typeof seaSafeZone === 'function' && seaSafeZone(q.x, q.y))) sp = q;
  }
  if (!sp) return;
  let dx = sh.x - sp.x; if (dx > SEA.W / 2) dx -= SEA.W; else if (dx < -SEA.W / 2) dx += SEA.W;
  SEA.pirates.push({ x: sp.x, y: sp.y, a: Math.atan2(sh.y - sp.y, dx), alive: true, kind: G.kind, reg: grp,
    name: G.ko, nameEn: G.en, cool: nowMs + 4200 });
  REG.pirNext[grp] = nowMs + 7000;   /* 2척까지는 잠깐 간격을 두고 차례로 등장 */
}
try {
  if (typeof m5OnSeaTick === 'function') {
    const _regSeaTick = m5OnSeaTick;
    m5OnSeaTick = function (dt) {
      const r = _regSeaTick.apply(this, arguments);
      if (r) return r;
      try { regPirateTick(dt); } catch (e) { }
      return r;
    };
  }
  if (typeof SCENES !== 'undefined' && SCENES.sea && SCENES.sea.enter) {
    const _regSeaEnter = SCENES.sea.enter;
    SCENES.sea.enter = function () {
      const r = _regSeaEnter.apply(this, arguments);
      try { REG.pirT = 1.4; regPirateTick(0.016); } catch (e) { }
      return r;
    };
  }
} catch (e) { }

/* ---------------- 6. 조선소 특별 건조 (시안 1:1) ---------------- */
function regCurrentPortId() {
  try { if (typeof M8C !== 'undefined' && M8C && M8C.id) return M8C.id; } catch (e) { }
  try { if (typeof M8 !== 'undefined' && M8 && M8.id) return M8.id; } catch (e) { }
  try { if (typeof SEA !== 'undefined' && SEA.lastPort) return SEA.lastPort; } catch (e) { }
  return '';
}
function regDefaultShipForPort(pid) {
  for (const k of REG_ORDER) if (REG_SHIPS[k].ports.indexOf(pid) >= 0) return k;
  return REG.lastKey || 'turtle';
}
function regYardState(key) {
  const meta = REG_SHIPS[key];
  const curPort = regCurrentPortId();
  let best = meta.ports[0], bl = 0;
  for (const pid of meta.ports) {
    let lv = 1;
    try { lv = trLevel(pid); } catch (e) { lv = 1; }
    if (bl === 0 || lv > bl) { best = pid; bl = lv; }
  }
  /* 지금 서 있는 항구가 이 배의 조선소이고 조건을 갖췄으면 그 항구를 우선 표시 */
  if (meta.ports.indexOf(curPort) >= 0) {
    let clv = 1; try { clv = trLevel(curPort); } catch (e) { clv = 1; }
    if (clv >= meta.investLv || clv > bl) { best = curPort; bl = clv; }
  }
  return { pid: best, lv: bl, ok: bl >= meta.investLv };
}
function regHaveGood(gid) {
  try { trInit(); } catch (e) { }
  const c = (S.cargo && S.cargo[gid]) ? S.cargo[gid] : null;
  return c && c.qty > 0 ? Math.floor(c.qty + 1e-6) : 0;
}
function regPortName(pid) {
  try { const p = (SEA.ports || []).find(x => x.id === pid); if (p) return LANG === 'en' ? (p.en || p.name) : p.name; } catch (e) { }
  return pid;
}
function regShipState(key) {
  const meta = REG_SHIPS[key];
  const yard = regYardState(key);
  const goods = meta.goods.map(g => {
    const tid = g[0], need = g[1];
    const gd = (typeof TR_GOOD_BY_ID !== 'undefined') ? TR_GOOD_BY_ID[tid] : null;
    const have = regHaveGood(tid);
    return { gid: tid, name: gd ? trGoodName(gd) : tid, icon: upImg(REG_GOOD_ICON[tid] || 'icon_cannon'), need: need, have: have, ok: have >= need };
  });
  const goldOk = (S.gold || 0) >= meta.gold;
  const allOk = yard.ok && goldOk && goods.every(g => g.ok);
  const owned = !!(S.shipOwned && S.shipOwned[key]);
  const current = (typeof shipClassNow === 'function') && shipClassNow() === key;
  return { yard: yard, goods: goods, goldOk: goldOk, allOk: allOk, owned: owned, current: current };
}
function regDockClear() { const cv = document.getElementById('regsyCv'); return cv; }
function drawRegDockPreview(key) {
  const cv = document.getElementById('regsyCv'); if (!cv) return;
  const g = cv.getContext('2d'); const W = cv.width, H = cv.height;
  g.imageSmoothingEnabled = false;
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#1d4d74'); gr.addColorStop(.42, '#153c60'); gr.addColorStop(1, '#0a2038');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const rg = g.createRadialGradient(W * .5, H * .46, 20, W * .5, H * .5, W * .56);
  rg.addColorStop(0, 'rgba(120,180,214,.28)'); rg.addColorStop(.5, 'rgba(60,120,165,.10)'); rg.addColorStop(1, 'rgba(4,14,28,.5)');
  g.fillStyle = rg; g.fillRect(0, 0, W, H);
  try { if (typeof _shipPrevRose === 'function') { g.save(); g.globalAlpha = .5; g.drawImage(_shipPrevRose(1000, 660), 0, 0, W, H); g.restore(); } } catch (e) { }
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const yy = H * (0.64 + i * 0.045);
    for (let k = 0; k < 4; k++) {
      const x0 = W * (0.05 + 0.90 * ((k + ((i * 37 + k * 11) % 5) / 10) / 4));
      const wl = W * (0.05 + 0.04 * ((i + k) % 3) / 2), amp = 4 + (i % 3) * 2;
      g.strokeStyle = 'rgba(196,232,252,' + (0.10 + 0.05 * (i % 3)).toFixed(3) + ')'; g.lineWidth = 3;
      g.beginPath();
      for (let x = 0; x <= wl; x += 12) {
        const y2 = yy + Math.sin(x * 0.05 + i * 1.7 + k) * amp;
        if (x === 0) g.moveTo(x0 + x, y2); else g.lineTo(x0 + x, y2);
      }
      g.stroke();
    }
  }
  const bg = g.createLinearGradient(0, H * 0.70, 0, H);
  bg.addColorStop(0, 'rgba(4,10,20,0)'); bg.addColorStop(1, 'rgba(4,10,20,.68)');
  g.fillStyle = bg; g.fillRect(0, H * 0.70, W, H * 0.30);
  const F = (typeof ship8Frame === 'function') ? ship8Frame(key, 'SE') : null;
  const img = (typeof ship8ImgOf === 'function') ? ship8ImgOf(key, 'SE') : null;
  const ready = !!(F && img && img.complete && img.naturalWidth);
  if (!ready) {
    if (img && !img.__regWait) {
      img.__regWait = 1;
      img.addEventListener('load', () => { try { const c2 = document.getElementById('regsyCv'); if (c2 && c2.getAttribute('data-regkey') === key) drawRegDockPreview(key); } catch (e) { } }, { once: true });
    }
    return;
  }
  const k = 4;                                   /* 정수 4× 최근접 — 1도트=1픽셀 유지 */
  const w = F.w * k, h = F.h * k;
  const x0 = Math.round(W * 0.5 - w * 0.5), y0 = Math.round(H * 0.50 - h * 0.5);
  g.save(); g.globalAlpha = 0.55;
  const S8 = (typeof ship8Shadow === 'function') ? ship8Shadow(key, 'SE') : null;
  if (S8) g.drawImage(S8.cv, Math.round(x0 - S8.fx * k), Math.round(y0 - S8.fy * k), S8.cv.width * k, S8.cv.height * k);
  g.restore();
  const fx = x0 + F.ax * k, fy = y0 + F.ay * k;
  const rx = w * 0.40, ry = h * 0.10;
  g.save();
  g.strokeStyle = 'rgba(228,246,255,.30)'; g.lineWidth = 8; g.setLineDash([36, 22]);
  g.beginPath(); g.ellipse(fx - w * 0.04, fy - ry * 1.2, rx, ry, 0, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]); g.strokeStyle = 'rgba(236,250,255,.42)'; g.lineWidth = 4;
  g.beginPath(); g.ellipse(fx - w * 0.04, fy - ry * 1.2, rx * 1.06, ry * 1.05, 0, 0, Math.PI * 2); g.stroke();
  g.restore();
  g.drawImage(img, x0, y0, w, h);
}
function regGoodChipHTML(g) {
  return '<div class="regsy-good' + (g.ok ? ' ok' : '') + '">' +
    '<img src="' + g.icon + '" alt="">' +
    '<div><b>' + g.name + '</b><span>' + g.have + '/' + g.need + (g.ok ? ' ✓' : ' ✗') + '</span>' +
    '<em>' + T('보유 ' + g.have + '개', 'Held ' + g.have) + '</em></div></div>';
}
function regShipyardTabHTML(key, cur) {
  const meta = REG_SHIPS[key], st = regShipState(key);
  let sub, cls;
  if (st.current) { sub = T('현재 기함 ✓', 'Current flagship ✓'); cls = ' own'; }
  else if (st.owned) { sub = T('보유 ✓', 'Owned ✓'); cls = ' own'; }
  else if (st.allOk) { sub = T(meta.shortKo + ' · 건조 가능 ✓', meta.shortEn + ' · ready ✓'); cls = ' ok'; }
  else { sub = T(meta.shortKo, meta.shortEn); cls = ''; }
  return '<button class="regsy-tab' + (key === cur ? ' on' : '') + '" data-regship="' + key + '">' +
    '<b>' + T(meta.ko, meta.en) + '</b><span class="' + cls + '">' + sub + '</span></button>';
}
function regShipyardHTML(key) {
  const meta = REG_SHIPS[key], st = regShipState(key), skill = REG_SKILLS[key];
  const portNm = regPortName(st.yard.pid);
  let hereNow = ''; try { hereNow = regCurrentPortId(); } catch (e) { }
  const homeHere = (meta.ports || []).indexOf(hereNow) >= 0;
  const lvTxt = T(portNm + ' 항구 투자 Lv.' + meta.investLv + ' · ' + trLevelName(meta.investLv),
                  portNm + ' port investment Lv.' + meta.investLv + ' · ' + trLevelName(meta.investLv));
  const lvBadge = st.yard.ok ? '<span class="ok">' + T('달성 ✓', 'Met ✓') + '</span>'
    : '<span class="no">' + T('Lv.' + st.yard.lv + ' / ' + meta.investLv, 'Lv.' + st.yard.lv + ' / ' + meta.investLv) + '</span>';
  const track = (typeof upTrackHTML === 'function') ? upTrackHTML(st.yard.lv) : '';
  const goodsHtml = st.goods.map(regGoodChipHTML).join('');
  const goldTxt = num(meta.gold) + ' G';
  const haveTxt = T('보유 ' + num(Math.floor(S.gold || 0)) + ' G', 'Held ' + num(Math.floor(S.gold || 0)) + ' G') + (st.goldOk ? ' ✓' : ' ✗');
  const bpTxt = T(meta.ko + ' 도면', meta.en + ' plans') + (st.yard.ok ? ' ✓' : '');
  const skillChips = (LANG === 'en' ? skill.chipsEn : skill.chipsKo).map(c => '<span>' + c + '</span>').join('');
  const needTxt = meta.goods.map(g => {
    const gd = TR_GOOD_BY_ID[g[0]];
    return (gd ? trGoodName(gd) : g[0]) + ' ' + g[1];
  }).join(' · ');
  const tabs = REG_ORDER.map(k => regShipyardTabHTML(k, key)).join('');
  const ownedTxt = st.owned ? (st.current ? T(' · 현재 기함', ' · current flagship') : T(' · 보유 함선', ' · owned')) : '';
  return '<div class="regsy">' +
    /* 도크 미리보기 */
    '<div class="regsy-dock">' +
      '<canvas id="regsyCv" width="1000" height="660" data-regkey="' + key + '"></canvas>' +
      '<div class="regsy-docktl"><b>' + T('도크 미리보기 · ' + meta.ko, 'Dock preview · ' + meta.en) + '</b>' +
        '<span>' + T(meta.subKo, meta.subEn) + '</span></div>' +
      '<div class="regsy-flag">' + T('기함 전용', 'Flagship only') + '</div>' +
      '<div class="regsy-cap">' + T(meta.capKo, meta.capEn) + '</div>' +
    '</div>' +
    /* 고향 조선소가 아닌 항구에서 열었을 때의 안내 */
    (homeHere ? '' : '<div class="regsy-sechead"><span class="no regsy-note">' + T('※ ' + meta.ko + josaKo(meta.ko, '은') + ' ' + meta.shortKo + ' 조선소에서만 건조할 수 있습니다 — 여기서는 조건과 도면만 살펴봅니다.', '※ The ' + meta.en + ' can be built only at the ' + meta.shortEn + ' shipyard — here you can only inspect her plans and requirements.') + '</span></div>') +
    /* 특별 건조 조건 */
    '<div class="regsy-sechead"><b>' + T('특별 건조 조건', 'Special build requirements') + '</b>' +
      '<span class="' + (st.allOk ? 'ok' : 'no') + '">' + (st.allOk ? T('모두 충족 — 건조 가능 ✓', 'All met — ready to build ✓') : T('조건 미충족', 'Requirements not met')) + '</span></div>' +
    '<div class="regsy-card">' +
      '<div class="regsy-lvline"><b>' + lvTxt + '</b>' + lvBadge + '</div>' +
      track +
      '<div class="regsy-goods">' + goodsHtml + '</div>' +
      '<div class="regsy-pay"><span class="coin"><img src="' + iconURI('coin') + '" alt=""><b>' + goldTxt + '</b>' +
        '<em class="' + (st.goldOk ? 'ok' : 'no') + '">' + haveTxt + '</em></span>' +
        '<span class="bp' + (st.yard.ok ? ' ok' : '') + '">' + bpTxt + '</span></div>' +
    '</div>' +
    /* 기함 전용 특수기 */
    '<div class="regsy-sechead"><b>' + T('기함 전용 특수기', 'Flagship skill') + '</b>' +
      '<span>' + T(meta.ko + josaKo(meta.ko, '을') + ' 기함으로 편성하면 해전에서 사용', 'Used in battle when the ' + meta.en + ' is your flagship') + '</span></div>' +
    '<div class="regsy-skill">' +
      '<div class="ic"><img src="' + regSkillIconURL(key, skill) + '" alt=""></div>' +
      '<div class="tx"><div class="tt"><b>' + T(skill.ko, skill.en) + '</b><span class="tag">' + T('기함 전용', 'Flagship only') + '</span></div>' +
      '<p>' + T(skill.descKo, skill.descEn) + '</p>' +
      '<div class="chips">' + skillChips + '</div></div>' +
    '</div>' +
    /* 권역 전용 4척 */
    '<div class="regsy-sechead"><b>' + T('권역 전용 4척', 'Four realm ships') + '</b>' +
      '<span>' + T('각국 조선소 · 투자 Lv.3 해금', 'Each realm’s shipyard · unlocks at investment Lv.3') + '</span></div>' +
    '<div class="regsy-grid">' + tabs + '</div>' +
    /* 건조 버튼 */
    '<button class="regsy-build' + (st.allOk ? '' : ' dis') + '" id="regsyBuild" data-regbuild="' + key + '"' + (st.allOk ? '' : ' disabled') + '>' +
      '<b>' + T(meta.ko + ' 특별 건조 — ' + goldTxt, meta.en + ' — special build ' + goldTxt) + '</b>' +
      '<span>' + T(needTxt + ' 소모 · 건조 즉시 기함 배치', 'Uses ' + needTxt + ' · takes the flagship at once') + ownedTxt + '</span>' +
    '</button>' +
  '</div>';
}
function openRegionalShipyard(portId, shipKey) {
  try { trInit(); } catch (e) { }
  const pid = portId || regCurrentPortId();
  let key = shipKey || regDefaultShipForPort(pid);
  if (!REG_SHIPS[key]) key = 'turtle';
  REG.lastKey = key;
  const meta = REG_SHIPS[key];
  /* 2026-12-24(7차) — 제목은 '지금 서 있는 항구의 조선소' 이름을 쓴다.
     예전에는 어떤 항구에서 열어도 배의 고향 조선소(예: 세비야에서 거북선 → '부산포 수군 조선소')가 제목에 나왔다. */
  const curPort = (typeof regCurrentPortId === 'function') ? regCurrentPortId() : pid;
  const hereOk = (meta.ports || []).indexOf(curPort) >= 0;
  const curNm = regPortName(curPort || pid);
  const title = hereOk
    ? T(meta.yardKo + ' · 특별 건조', meta.yardEn + ' · Special build')
    : T(curNm + ' 조선소 · 특별 건조', curNm + ' shipyard · Special build');
  openSheet(title, regShipyardHTML(key), [[T('닫기', 'Close'), closeSheet, 'ghost']]);
  /* 2026-12-24(7차) — 시트를 연 채 언어를 바꿔도 제목·내용이 새 언어로 다시 그려지게 */
  try { window.__reopenSheet = () => openRegionalShipyard(pid, key); } catch (e) { }
  const mb = document.getElementById('modalBody');
  if (mb) mb.classList.add('regsy-sheet');
  drawRegDockPreview(key);
  if (mb) {
    mb.querySelectorAll('[data-regship]').forEach(b => {
      b.onclick = () => openRegionalShipyard(pid, b.getAttribute('data-regship'));
    });
    const bb = mb.querySelector('[data-regbuild]');
    if (bb) bb.onclick = () => { if (bb.disabled) { regBuildDeny(key); return; } regBuildShip(key, pid); };
  }
}
function regBuildDeny(key) {
  const st = regShipState(key), meta = REG_SHIPS[key];
  if (!st.yard.ok) { toast(T(regPortName(st.yard.pid) + ' 항구 투자 Lv.' + meta.investLv + '가 필요합니다 (현재 Lv.' + st.yard.lv + ')', regPortName(st.yard.pid) + ' investment Lv.' + meta.investLv + ' required (now Lv.' + st.yard.lv + ')')); return; }
  if (!st.goldOk) { toast(T('금화가 부족합니다 — ' + num(meta.gold) + ' G 필요', 'Not enough gold — ' + num(meta.gold) + ' G needed')); return; }
  const miss = st.goods.filter(g => !g.ok).map(g => g.name + ' ' + g.have + '/' + g.need).join(', ');
  toast(T('특산품이 부족합니다 — ' + miss, 'Materials missing — ' + miss));
}
function regBuildShip(key, pid) {
  try { trInit(); } catch (e) { }
  const meta = REG_SHIPS[key];
  const st = regShipState(key);
  if (!st.allOk) { regBuildDeny(key); return false; }
  /* 재료 · 금화 차감 */
  for (const g of meta.goods) {
    const c = S.cargo[g[0]]; if (!c) return false;
    c.qty = Math.max(0, c.qty - g[1]);
    if (c.qty <= 0.0001) delete S.cargo[g[0]];
  }
  S.gold -= meta.gold;
  if (!S.shipOwned || typeof S.shipOwned !== 'object') S.shipOwned = {};
  S.shipOwned[key] = true;
  /* 기함 배치 — 화물이 너무 많으면 보유 함선으로만 등록 */
  let switched = false;
  if (typeof setShipClass === 'function') switched = setShipClass(key, true);
  if (switched) {
    try { if (typeof m5CrewRestore === 'function') m5CrewRestore(); } catch (e) { }
    try { if (typeof renderShipPrev === 'function') renderShipPrev(); } catch (e) { }
  }
  try { if (typeof shipM4Save === 'function') shipM4Save(); } catch (e) { }
  try { localStorage.setItem('cac.ship', key); } catch (e) { }
  try { if (typeof syncHUD === 'function') syncHUD(); } catch (e) { }
  try { if (typeof sfx === 'function') sfx('coin', .5); } catch (e) { }
  toast(switched
    ? T(meta.ko + ' 특별 건조 완공 — ' + num(meta.gold) + ' G · 기함으로 배치했습니다', meta.en + ' built — ' + num(meta.gold) + ' G · she is your flagship')
    : T(meta.ko + ' 특별 건조 완공 — 화물이 많아 보유 함선으로 등록했습니다', meta.en + ' built — too much cargo to board her now; she joins your ships'), 3000);
  openRegionalShipyard(pid, key);
  return true;
}

/* ---------------- 7. 조선소 실내 안내인 대화 → 특별 건조 (m8RoomTalk 래핑) ---------------- */
try {
  if (typeof m8RoomTalk === 'function') {
    const _regM8Talk = m8RoomTalk;
    m8RoomTalk = function (key, kind) {
      if (kind === 'ship') {
        const st = (typeof ROOMST !== 'undefined') ? ROOMST[key] : null;
        if (!st || !st.nearTalk) { toast(T('안내인에게 가까이 가세요', 'Walk closer to the keeper')); return; }
        const R = (typeof ROOMS !== 'undefined') ? ROOMS[key] : null;
        const kp = (R && R.keeper) ? R.keeper : { ko: T('조선소 도편수', 'Master shipwright'), en: 'Master shipwright',
          role: T('조선소 도편수', 'Master shipwright'), roleEn: 'Master shipwright', lines: [['환영합니다.', 'Welcome.']] };
        const L = (kp.lines && kp.lines.length) ? kp.lines : [['환영합니다.', 'Welcome.']];
        const i = (st._t || 0) % L.length; st._t = (st._t || 0) + 1;
        const ln = L[i];
        const portId = regCurrentPortId();
        const k0 = regDefaultShipForPort(portId);
        const yard = regYardState(k0);
        const meta0 = REG_SHIPS[k0];
        say(T(kp.ko, kp.en), T(ln[0], ln[1]), [
          /* 2026-12-24(5차) — 조선소 정비(수리) 선택지 추가: 대금을 내면 선체·돛이 실제로 회복된다 */
          { label: T('🔧 선체 수리 (' + ((typeof m6RepairCost === 'function') ? m6RepairCost(300) : 300) + ' G)', '🔧 Repair hull (' + ((typeof m6RepairCost === 'function') ? m6RepairCost(300) : 300) + ' G)'), icon: 'hammer',
            fn: () => { closeDialog(); if (typeof m8ShipyardSheet === 'function') m8ShipyardSheet(); else openShipyardMod('mod'); } },
          { label: T('⚓ 특별 건조 — ' + meta0.ko + (yard.ok ? ' (건조 가능 ✓)' : ''), '⚓ Special build — ' + meta0.en + (yard.ok ? ' (ready ✓)' : '')),
            icon: 'hammer', fn: () => { closeDialog(); openRegionalShipyard(portId, k0); } },
          { label: T('⛵ 선박 5클래스 · 구매·교체', '⛵ Ship classes · buy & board'), icon: 'compass', fn: () => { closeDialog(); openShipDock(); } },
          { label: T('🛠 선박 개조 · 외형 커스텀', '🛠 Ship refit & exterior look'), icon: 'hammer', fn: () => { closeDialog(); openShipyardMod('mod'); } },
          { label: T('나가기', 'Leave'), fn: closeDialog }
        ], T(kp.role, kp.roleEn));
        return;
      }
      return _regM8Talk.apply(this, arguments);
    };
  }
} catch (e) { }

/* ---------------- 8. CSS (시안 1:1 — 16비트 목재·황동) ---------------- */
const REG_CSS = `
#modalBody.regsy-sheet{padding:calc(var(--u)*14) calc(var(--u)*14) calc(var(--u)*58)}
#modalBody.regsy-sheet h3{font-size:calc(var(--u)*25)}
.regsy-dock{position:relative;border:calc(var(--u)*1.6) solid #c9a353;border-radius:calc(var(--u)*6);overflow:hidden;background:#0c2a46;box-shadow:inset 0 0 0 calc(var(--u)*1) rgba(4,10,20,.8),0 calc(var(--u)*3) calc(var(--u)*9) rgba(0,0,0,.45)}
.regsy-dock canvas{display:block;width:100%;height:auto;image-rendering:pixelated}
.regsy-docktl{position:absolute;left:calc(var(--u)*9);top:calc(var(--u)*8);display:flex;flex-direction:column;gap:calc(var(--u)*1)}
.regsy-docktl b{font-size:calc(var(--u)*20);font-weight:800;color:#f6e2b4;text-shadow:0 calc(var(--u)*1) 0 rgba(0,0,0,.7)}
.regsy-docktl span{font-size:calc(var(--u)*14);color:#b6cfe6;text-shadow:0 calc(var(--u)*1) 0 rgba(0,0,0,.7)}
.regsy-flag{position:absolute;right:calc(var(--u)*8);top:calc(var(--u)*8);font-size:calc(var(--u)*14);font-weight:800;color:#2a1406;background:linear-gradient(180deg,#f2cf7d,#c99a44);border:calc(var(--u)*1.2) solid #7a5a26;border-radius:calc(var(--u)*3);padding:calc(var(--u)*2) calc(var(--u)*7);white-space:nowrap}
.regsy-cap{position:absolute;left:calc(var(--u)*9);bottom:calc(var(--u)*8);font-size:calc(var(--u)*14.5);color:#ece4d0;background:rgba(8,16,28,.74);border:calc(var(--u)*1) solid rgba(201,163,83,.45);border-radius:calc(var(--u)*3);padding:calc(var(--u)*2) calc(var(--u)*7);white-space:nowrap;max-width:calc(100% - var(--u)*18);overflow:hidden;text-overflow:ellipsis}
.regsy-sechead{display:flex;justify-content:space-between;align-items:baseline;gap:calc(var(--u)*6);margin:calc(var(--u)*10) calc(var(--u)*2) calc(var(--u)*4)}
.regsy-sechead b{font-size:calc(var(--u)*20.5);font-weight:800;color:#f2d9a0}
.regsy-sechead span{font-size:calc(var(--u)*13.5);color:#b6a482;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.regsy-sechead span.regsy-note{white-space:normal;overflow:visible;text-overflow:clip;line-height:1.35}   /* 2026-12-24(7차) — 고향 조선소 안내는 두 줄로 접혀도 다 보이게 */
.regsy-sechead span.ok{color:#8ee39a;font-weight:800}
.regsy-sechead span.no{color:#ff9d7a;font-weight:700}
.regsy-card{border:calc(var(--u)*1.5) solid rgba(201,163,83,.55);border-radius:calc(var(--u)*5);background:rgba(10,16,26,.66);padding:calc(var(--u)*7) calc(var(--u)*8) calc(var(--u)*8)}
.regsy-lvline{display:flex;justify-content:space-between;align-items:baseline;gap:calc(var(--u)*6)}
.regsy-lvline b{font-size:calc(var(--u)*18);color:#ffe6ab;font-weight:800}
.regsy-lvline span.ok{color:#8ee39a;font-weight:800;font-size:calc(var(--u)*15)}
.regsy-lvline span.no{color:#ff9d7a;font-weight:700;font-size:calc(var(--u)*15)}
.regsy-goods{display:flex;gap:calc(var(--u)*5);margin-top:calc(var(--u)*5)}
.regsy-good{flex:1 1 0;min-width:0;display:flex;gap:calc(var(--u)*4);align-items:center;border:calc(var(--u)*1.2) solid rgba(201,163,83,.42);border-radius:calc(var(--u)*4);background:rgba(16,24,38,.72);padding:calc(var(--u)*4) calc(var(--u)*4)}
.regsy-good.ok{border-color:rgba(142,227,154,.65)}
.regsy-good img{width:calc(var(--u)*30);height:calc(var(--u)*30);flex:none;object-fit:contain;image-rendering:pixelated}
.regsy-good div{min-width:0;display:flex;flex-direction:column;line-height:1.18}
.regsy-good b{font-size:calc(var(--u)*14.5);color:#f2d9a0;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.regsy-good span{font-size:calc(var(--u)*13.5);font-weight:800;color:#ff9d7a}
.regsy-good.ok span{color:#8ee39a}
.regsy-good em{font-size:calc(var(--u)*12);color:#9a8b6c;font-style:normal;white-space:nowrap}
.regsy-pay{display:flex;justify-content:space-between;align-items:center;gap:calc(var(--u)*5);margin-top:calc(var(--u)*6);border:calc(var(--u)*1.2) solid rgba(201,163,83,.42);border-radius:calc(var(--u)*4);padding:calc(var(--u)*4) calc(var(--u)*6);background:rgba(16,24,38,.72)}
.regsy-pay .coin{display:flex;align-items:center;gap:calc(var(--u)*4);min-width:0}
.regsy-pay .coin img{width:calc(var(--u)*22);height:calc(var(--u)*22);flex:none;image-rendering:pixelated}
.regsy-pay .coin b{font-size:calc(var(--u)*16.5);color:#ffd980;font-weight:800;white-space:nowrap}
.regsy-pay .coin em{font-style:normal;font-size:calc(var(--u)*13);color:#b6a482;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.regsy-pay .coin em.ok{color:#8ee39a;font-weight:700}
.regsy-pay .coin em.no{color:#ff9d7a;font-weight:700}
.regsy-pay .bp{flex:none;font-size:calc(var(--u)*14.5);font-weight:800;color:#9a8b6c;border:calc(var(--u)*1.2) solid rgba(201,163,83,.42);border-radius:calc(var(--u)*3);padding:calc(var(--u)*2) calc(var(--u)*6);white-space:nowrap}
.regsy-pay .bp.ok{color:#2a1406;background:linear-gradient(180deg,#f2cf7d,#c99a44);border-color:#7a5a26}
.regsy-skill{display:flex;gap:calc(var(--u)*7);align-items:flex-start;border:calc(var(--u)*1.5) solid rgba(201,163,83,.55);border-radius:calc(var(--u)*5);background:linear-gradient(180deg,rgba(48,30,16,.78),rgba(14,12,10,.78));padding:calc(var(--u)*7) calc(var(--u)*8)}
.regsy-skill .ic{width:calc(var(--u)*50);height:calc(var(--u)*50);flex:none;border-radius:calc(var(--u)*4);border:calc(var(--u)*1.2) solid rgba(201,163,83,.6);background:rgba(8,12,20,.82);display:flex;align-items:center;justify-content:center;overflow:hidden}
.regsy-skill .ic img{width:calc(var(--u)*42);height:calc(var(--u)*42);object-fit:contain;image-rendering:pixelated}
.regsy-skill .tx{min-width:0;flex:1}
.regsy-skill .tt{display:flex;align-items:center;gap:calc(var(--u)*5);flex-wrap:wrap}
.regsy-skill .tt b{font-size:calc(var(--u)*20);font-weight:800;color:#ffe6ab}
.regsy-skill .tag{font-size:calc(var(--u)*12);font-weight:800;color:#2a1406;background:linear-gradient(180deg,#f2cf7d,#c99a44);border-radius:calc(var(--u)*3);padding:calc(var(--u)*1) calc(var(--u)*5)}
.regsy-skill p{margin:calc(var(--u)*1) 0 0;font-size:calc(var(--u)*14.5);line-height:1.36;color:#dccdaa}
.regsy-skill .chips{display:flex;flex-wrap:wrap;gap:calc(var(--u)*3);margin-top:calc(var(--u)*4)}
.regsy-skill .chips span{font-size:calc(var(--u)*12.5);color:#ffe0a8;border:calc(var(--u)*1.1) solid rgba(201,163,83,.6);background:rgba(40,26,12,.8);border-radius:calc(var(--u)*3);padding:calc(var(--u)*1.5) calc(var(--u)*5);font-weight:700}
.regsy-grid{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*4)}
.regsy-tab{display:flex;flex-direction:column;align-items:flex-start;gap:calc(var(--u)*1);text-align:left;border:calc(var(--u)*1.4) solid rgba(201,163,83,.42);border-radius:calc(var(--u)*4);background:linear-gradient(180deg,rgba(38,34,30,.92),rgba(16,14,12,.94));padding:calc(var(--u)*5) calc(var(--u)*7);font-family:inherit;cursor:pointer}
.regsy-tab.on{border-color:#ffe08a;background:linear-gradient(180deg,rgba(96,68,32,.95),rgba(34,24,12,.96));box-shadow:0 0 calc(var(--u)*7) rgba(255,205,110,.28)}
.regsy-tab b{font-size:calc(var(--u)*17);font-weight:800;color:#f2d9a0}
.regsy-tab span{font-size:calc(var(--u)*12.5);color:#a99a76;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.regsy-tab span.ok{color:#8ee39a;font-weight:700}
.regsy-tab span.own{color:#ffd980;font-weight:700}
.regsy-build{display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*1.5);width:100%;margin-top:calc(var(--u)*8);padding:calc(var(--u)*7) calc(var(--u)*6);border-radius:calc(var(--u)*5);border:calc(var(--u)*1.6) solid #e8b060;background:linear-gradient(180deg,#f0cc7a,#c9973f 55%,#8a5f22);color:#2a1406;font-family:inherit;cursor:pointer;box-shadow:0 calc(var(--u)*3) calc(var(--u)*8) rgba(0,0,0,.5),inset 0 calc(var(--u)*1.4) 0 rgba(255,246,210,.45)}
.regsy-build b{font-size:calc(var(--u)*21);font-weight:900;letter-spacing:calc(var(--u)*.2)}
.regsy-build span{font-size:calc(var(--u)*13);font-weight:700;color:#4a3210;text-align:center;line-height:1.3}
.regsy-build.dis{filter:grayscale(.75) brightness(.72);cursor:default}
/* 해전 특수기 행 (지휘 패널) */
.regskrow{padding:0;border:0;background:none}
.regsk{display:flex;align-items:center;gap:calc(var(--u)*8);width:100%;height:calc(var(--u)*48);padding:calc(var(--u)*4) calc(var(--u)*8);border-radius:calc(var(--u)*6);border:calc(var(--u)*1.4) solid #a5602a;background:linear-gradient(180deg,rgba(70,36,18,.96),rgba(34,16,8,.97));color:#ffe6ab;font-family:inherit;cursor:pointer;text-align:left;box-shadow:inset 0 0 0 calc(var(--u)*1) rgba(4,7,14,.8)}
.regsk.ready{border-color:#ffb347;background:linear-gradient(180deg,#8a3d16,#5a240d 55%,#2b0f06);box-shadow:0 0 calc(var(--u)*10) rgba(255,150,60,.38),inset 0 0 0 calc(var(--u)*1) rgba(4,7,14,.8)}
.regsk:not(.ready){filter:grayscale(.45) brightness(.8);cursor:default}
.regsk-ic{width:calc(var(--u)*36);height:calc(var(--u)*36);flex:none;display:flex;align-items:center;justify-content:center;border-radius:calc(var(--u)*5);background:rgba(10,6,4,.6);border:calc(var(--u)*1) solid rgba(255,190,110,.5);overflow:hidden}
.regsk-ic img{width:calc(var(--u)*30);height:calc(var(--u)*30);object-fit:contain;image-rendering:pixelated}
.regsk-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:calc(var(--u)*1)}
.regsk-tx b{font-size:calc(var(--u)*17.5);font-weight:800;color:#ffe6ab;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:flex;align-items:center;gap:calc(var(--u)*5)}
.regsk-tag{font-style:normal;font-size:calc(var(--u)*12);font-weight:900;color:#2a1406;background:#ffc45c;border-radius:calc(var(--u)*3);padding:calc(var(--u)*1) calc(var(--u)*4);flex:none}
.regsk-tx span{font-size:calc(var(--u)*12.5);color:#e3c9a0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.regsk-cd{flex:none;text-align:right;font-size:calc(var(--u)*11.5);color:#c9a87c;line-height:1.15}
.regsk-cd b{display:block;font-size:calc(var(--u)*16);color:#ffe6ab;font-weight:800}
`;
(function regInjectCSS() {
  if (typeof document === 'undefined') return;
  let s = document.getElementById('regStyle');
  if (!s) { s = document.createElement('style'); s.id = 'regStyle'; document.head.appendChild(s); }
  s.textContent = REG_CSS;
})();
