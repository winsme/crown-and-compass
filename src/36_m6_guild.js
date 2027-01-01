/* =========================================================================
   36 — M6 동료·길드 의뢰·작위/사략 상태 + 공용 효과 훅
   · 동료(항해사·회계사·조선공·포술장·외과의·갑판장): 차등 계약금 120~650 G,
     탑승 중 하루 유급, 항해 속도·교역 수수료·수리비·포격 명중·백병전에 실제 반영
   · 모험가 길드 의뢰 3종(운송·호위·소탕): 수락 → 조건 달성 → 길드 보고 → 금화·명성
   · 작위(시민→종사→기사→남작) · 왕실 평판 · 사략 면장 상태
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* ---------------- 상태 ---------------- */
function m6Ensure() {
  if (S.fame == null) S.fame = (S.renown || 0);
  if (S.royal == null) S.royal = 0;
  if (S.titleIdx == null) S.titleIdx = 0;
  if (!Array.isArray(S.crewList)) S.crewList = [];
  if (!S.crewAboard || typeof S.crewAboard !== 'object') S.crewAboard = {};
  if (!Array.isArray(S.relics)) S.relics = [];
  if (!S.guild || typeof S.guild !== 'object') S.guild = { day: -1, offers: [], active: null, done: 0, seed: 1 };
  if (!Array.isArray(S.guild.offers)) S.guild.offers = [];
  if (!S.guild.sp || typeof S.guild.sp !== 'object') S.guild.sp = {};
  if (S.guild.port === undefined) S.guild.port = '';
  if (S.guild.active === undefined) S.guild.active = null;
  if (!S.tav || typeof S.tav !== 'object') S.tav = { ord: -1, bj: 0, dice: 0, rumor: -1, tip: null };
  if (S.marque == null) S.marque = false;
  if (S.marqueStrikes == null) S.marqueStrikes = 0;
  if (S.warnedMarque == null) S.warnedMarque = false;
  if (!S.decree) S.decree = 0;
  if (S.crew == null && typeof m5CrewMax === 'function') S.crew = m5CrewMax();
  return S;
}
m6Ensure();

function m6DayOrd() { return (typeof trDayOrd === 'function') ? trDayOrd() : S.day; }
function m6Fame() { m6Ensure(); return Math.round(S.fame || 0); }
function m6Royal() { m6Ensure(); return clamp(Math.round(S.royal || 0), 0, 100); }
function m6AddFame(n) { m6Ensure(); S.fame = Math.max(0, Math.round((S.fame || 0) + n)); }
function m6AddRoyal(n) { m6Ensure(); S.royal = clamp(Math.round((S.royal || 0) + n), 0, 100); }

/* ---------------- 동료 데이터 (2026-12-20 — 동료 10명: 유럽 6명 분산 + 권역 특수 4명) ---------------- */
/* eff 키: speed(항해 속도) · trade(교역 수수료) · sell(매도가) · repair(수리비)
          · gun(포격 명중) · gunBig(대형선 포격) · board(백병전) · crew(백병전 선원 손실)
          · supply(아프리카·남대서양 보급 절감) · monsoon(인도·동아시아 몬순 항해) · spice(향신료 매입 할인)
          · sellEa(동아시아 은·도자기 매도가) */
const M6_GUILD_CITY = {
  london:    { ko: '런던', en: 'London', sub: { ko: '세인트 폴 성당 곁 · 런던 지부', en: 'By St Paul’s · London branch' } },
  lisbon:    { ko: '리스본', en: 'Lisbon', sub: { ko: '타구스 강 어귀 상회 거리', en: 'The guild row by the Tagus' } },
  amsterdam: { ko: '암스테르담', en: 'Amsterdam', sub: { ko: '운하 곁 조합 회관', en: 'Chamber house by the canal' } },
  venice:    { ko: '베네치아', en: 'Venice', sub: { ko: '산 마르코 광장 북쪽 회랑', en: 'North arcade of St Mark’s' } },
  istanbul:  { ko: '이스탄불', en: 'Istanbul', sub: { ko: '대바자르 곁 상회', en: 'Guild hall by the Grand Bazaar' } },
  capetown:  { ko: '케이프타운', en: 'Cape Town', sub: { ko: '테이블 산 아래 상회', en: 'Guild house under Table Mountain' } },
  goa:       { ko: '고아', en: 'Goa', sub: { ko: '만도비 강 어귀 상회', en: 'Guild hall on the Mandovi' } },
  malacca:   { ko: '말라카', en: 'Malacca', sub: { ko: '해협 다리 곁 상회', en: 'Guild by the strait bridge' } },
  busanpo:   { ko: '부산포', en: 'Busanpo', sub: { ko: '객사 곁 상회', en: 'Guild house beside the guest hall' } },
  macau:     { ko: '마카오', en: 'Macao', sub: { ko: '홍등 거리 상회', en: 'Guild hall on Lantern Street' } },
  nagasaki:  { ko: '나가사키', en: 'Nagasaki', sub: { ko: '구라 옆 상회', en: 'Guild beside the Gura' } },
  /* 2026-12-20 — 4부 북미·카리브 길드 (동료 12명) */
  boston:    { ko: '보스턴', en: 'Boston', sub: { ko: '자갈 광장 곁 개척 상회', en: 'Pioneer guild by the cobbled square' } },
  havana:    { ko: '아바나', en: 'Havana', sub: { ko: '산호석 광장 곁 자유항 상회', en: 'Free-port guild off the coral plaza' } }
};
const M6_COMPS = [
  /* ── 기존 유럽 동료 6명 — 런던 몰빵 제거, 유럽 5개 길드로 분산 ── */
  { id: 'martin', name: '마틴 홀', en: 'Martin Hall', role: '일등항해사', roleEn: 'First mate',
    stat: 42, statLabel: '항해', statEn: 'Navigation', fee: 480, wage: 20, spr: 'npc_commissioner', guild: 'london',
    eff: { speed: 0.07 }, perk: '항해 속도 +7% · 폭풍 1일 전 예보', perkEn: '+7% sailing speed · storm warning' },
  { id: 'jack', name: '잭 오스본', en: 'Jack Osborn', role: '갑판장', roleEn: 'Boatswain',
    stat: 36, statLabel: '통솔', statEn: 'Command', fee: 120, wage: 8, spr: 'npc_chandlery', guild: 'london',
    eff: { board: 0.08 }, perk: '백병전 +8% · 갑판 사기', perkEn: '+8% boarding · deck morale' },
  { id: 'wangfu', name: '왕푸', en: 'Wang Fu', role: '조선공', roleEn: 'Shipwright',
    stat: 52, statLabel: '수리', statEn: 'Repair', fee: 420, wage: 18, spr: 'npc_shipwright', guild: 'lisbon',
    eff: { repair: 0.12 }, perk: '수리비 -12% · 응급 방수', perkEn: '−12% repair cost · emergency patching' },
  { id: 'beatrice', name: '에디스 콜', en: 'Edith Cole', role: '회계사', roleEn: 'Accountant',
    stat: 58, statLabel: '상술', statEn: 'Commerce', fee: 560, wage: 24, spr: 'npc_fortune', guild: 'amsterdam',
    eff: { trade: 0.012, sell: 0.02 }, perk: '교역 수수료 -1.2%p · 매도가 +2%', perkEn: '−1.2% trade fee · +2% sale price' },
  { id: 'hale', name: '에드먼드 헤일', en: 'Edmund Hale', role: '외과의', roleEn: 'Surgeon',
    stat: 44, statLabel: '의술', statEn: 'Surgery', fee: 320, wage: 16, spr: 'npc_tailor', guild: 'venice',
    eff: { crew: 0.30 }, perk: '백병전 선원 손실 -30% · 질병 억제', perkEn: '−30% boarding crew losses' },
  { id: 'tom', name: '샘 배럿', en: 'Sam Barrett', role: '포술장', roleEn: 'Master gunner',
    stat: 60, statLabel: '포술', statEn: 'Gunnery', fee: 650, wage: 30, spr: 'ws_sailor', guild: 'istanbul',
    eff: { gun: 0.06 }, perk: '포격 명중 +6% · 포문 정비', perkEn: '+6% gunnery accuracy · gun drill' },
  /* ── 3부 권역 특수 동료 4명 — 각 권역 길드의 1컷 특별의뢰로 합류 · 특기 전부 고유 ── */
  { id: 'kalembe', name: '칼렘베', en: 'Kalembe', role: '원양 항해사', roleEn: 'Ocean navigator',
    stat: 50, statLabel: '항해', statEn: 'Navigation', fee: 780, wage: 32, spr: 'ws_swahili_merchant', guild: 'capetown', sp: true,
    eff: { supply: 0.15 }, perk: '아프리카·남대서양 항해 시 식량·물 소모 -15%', perkEn: '−15% food & water use in Africa & the South Atlantic' },
  { id: 'arjun', name: '아르준 나이르', en: 'Arjun Nair', role: '몬순 항해사', roleEn: 'Monsoon navigator',
    stat: 54, statLabel: '항해', statEn: 'Navigation', fee: 820, wage: 34, spr: 'ws_india_merchant', guild: 'goa', sp: true,
    eff: { monsoon: 0.06, spice: 0.08 }, perk: '몬순 역풍 완화(인도·동아시아 항해 +6%) · 향신료 매입 -8%', perkEn: '+6% sailing in India & East Asia (monsoon) · −8% spice purchase price' },
  { id: 'dohyeon', name: '박도현', en: 'Park Dohyeon', role: '수군 포술장', roleEn: 'Naval gunner',
    stat: 62, statLabel: '포술', statEn: 'Gunnery', fee: 900, wage: 38, spr: 'ws_korea_merchant', guild: 'busanpo', sp: true,
    eff: { gunBig: 0.10 }, perk: '대형선(프리깃·갤리온·전열함) 포격 화력 +10%', perkEn: '+10% gunnery in large ships (frigate · galleon · ship of the line)' },
  { id: 'linwei', name: '린웨이', en: 'Lin Wei', role: '은·도자기 교역상', roleEn: 'Silver & porcelain trader',
    stat: 56, statLabel: '상술', statEn: 'Commerce', fee: 880, wage: 36, spr: 'ws_eastasia_woman', guild: 'macau', sp: true,
    eff: { sellEa: 0.08 }, perk: '동아시아 은·도자기 매도가 +8%', perkEn: '+8% sale price for silver & porcelain in East Asia' },
  /* ── 4부 권역 특수 동료 2명 — 보스턴·아바나 길드 1컷 특별의뢰로 합류 · 특기 전부 고유 ── */
  { id: 'ezra', name: '에즈라 윈스럽', en: 'Ezra Winthrop', role: '개척 항해사', roleEn: 'Pioneer navigator',
    stat: 48, statLabel: '항해', statEn: 'Navigation', fee: 920, wage: 38, spr: 'wp_na_sailor', guild: 'boston', sp: true,
    eff: { arctic: 0.05, ice: 0.5 }, perk: '북미·대서양·남극 해역 항해 +5% · 빙하·유빙 피해(한파) -50%', perkEn: '+5% sailing in North America, the Atlantic & Antarctica · −50% glacier cold damage' },
  { id: 'rafael', name: '라파엘 몬토야', en: 'Rafael Montoya', role: '자유항 접현장', roleEn: 'Free-port boarding captain',
    stat: 60, statLabel: '접현', statEn: 'Boarding', fee: 940, wage: 38, spr: 'wp_cb_sailor', guild: 'havana', sp: true,
    eff: { board: 0.07, prize: 0.15 }, perk: '백병전 +7% · 나포·전투 전리품 +15%', perkEn: '+7% boarding · +15% prize and battle plunder' }
];
const M6_COMP_BY_ID = {};
for (const c of M6_COMPS) M6_COMP_BY_ID[c.id] = c;

function m6Comp(id) { m6Ensure(); return S.crewList.indexOf(id) >= 0 ? M6_COMP_BY_ID[id] : null; }
function m6CompHired(id) { m6Ensure(); return S.crewList.indexOf(id) >= 0; }
function m6CompAboard(id) { m6Ensure(); return !!S.crewAboard[id]; }
/* 탑승 동료의 효과 합계 — 값이 없으면 0(기본 동작과 100% 동일) */
function m6CompBonus(key) {
  m6Ensure();
  let v = 0;
  for (const id in S.crewAboard) {
    if (!S.crewAboard[id]) continue;
    const c = M6_COMP_BY_ID[id];
    if (c && c.eff && c.eff[key]) v += c.eff[key];
  }
  return v;
}
function m6AboardCount() { m6Ensure(); let n = 0; for (const id in S.crewAboard) if (S.crewAboard[id]) n++; return n; }
/* 2026-12-20 — 함대 척수 연동 탑승 상한: 1척→2명 · 2척→3명 · 3척→4명 · 4~5척→최대 5명 */
function m6AboardCap() {
  let n = 1;
  try { if (typeof fleetSize === 'function') n = fleetSize(); } catch (e) { }
  return clamp(n + 1, 2, 5);
}
function m6AboardFree() { return Math.max(0, m6AboardCap() - m6AboardCount()); }
function m6FleetSize() { let n = 1; try { if (typeof fleetSize === 'function') n = fleetSize(); } catch (e) { } return n; }
/* 지금 있는 길드의 항구 id (런던 모드·m8city·m8port 실내 모두 m9PortId 로 판별) */
function m6GuildPort() {
  let p = '';
  try { if (typeof m9PortId === 'function') p = String(m9PortId() || ''); } catch (e) { }
  if (p === 'plymouth') p = 'london';
  if (!p || !M6_GUILD_CITY[p]) p = p || 'london';
  return p;
}
function m6GuildInfo(port) {
  port = port || m6GuildPort();
  const g = M6_GUILD_CITY[port];
  if (g) return { port: port, ko: g.ko, en: g.en, sub: g.sub.ko, subEn: g.sub.en,
    name: { ko: g.ko + ' 모험가 길드', en: g.en + ' Adventurers’ Guild' } };
  let ko = port, en = port;
  try { const d = (typeof M8CITY_DATA !== 'undefined' && M8CITY_DATA[port]) ? M8CITY_DATA[port] : null; if (d) { ko = d.ko; en = d.en; } } catch (e) { }
  return { port: port, ko: ko, en: en, sub: ko + ' 상회 접수대', subEn: en + ' guild desk',
    name: { ko: ko + ' 모험가 길드', en: en + ' Adventurers’ Guild' } };
}
/* 현재 권역 — 항구면 항구 권역, 바다면 가장 가까운 항구의 권역 */
function m6RegionNow() {
  let pid = '';
  try { if (S.mode === 'sea' && typeof SEA !== 'undefined' && SEA.ship && SEA.ports) {
    let best = 1e18;
    for (const p of SEA.ports) {
      const dx = (p.x || 0) - SEA.ship.x, dy = (p.y || 0) - SEA.ship.y;
      const d2 = dx * dx + dy * dy * 4;
      if (d2 < best) { best = d2; pid = p.id; }
    }
  } else if (typeof m9PortId === 'function') pid = String(m9PortId() || ''); } catch (e) { }
  if (pid) {
    /* 2026-12-20 — 4부 북미·카리브·남극 권역 (패권 8권역 밖 — 동료 특기·길드 의뢰 전용) */
    const P4R = { boston: 'north_america', roanoke: 'north_america', newhaven: 'north_america', st_johns: 'north_america', jamestown: 'north_america', greenland_s: 'north_america',
      havana: 'caribbean', veracruz: 'caribbean', cartagena: 'caribbean', portobelo: 'caribbean', antarctica: 'antarctica' };
    if (P4R[pid]) return P4R[pid];
    try { if (typeof p2RegionOfPort === 'function') return p2RegionOfPort(pid); } catch (e) { }
    const FB = { plymouth: 'west_eu', london: 'west_eu', bristol: 'west_eu', dover: 'west_eu', lisbon: 'iberia', seville: 'iberia',
      madeira: 'iberia', canaries: 'iberia', azores: 'iberia', cape_verde: 'iberia',
      amsterdam: 'north_eu', hamburg: 'north_eu', lubeck: 'north_eu', bergen: 'north_eu',
      genoa: 'med', venice: 'med', marseille: 'med', barcelona: 'med', naples: 'med', dubrovnik: 'med', istanbul: 'med', alexandria: 'med',
      kaffa: 'africa', elmina: 'africa', capetown: 'africa', sofala: 'africa', mombasa: 'africa', zanzibar: 'africa',
      noronha: 'atlantic', st_helena: 'atlantic', cape_anchorage: 'atlantic',
      goa: 'india_sea', malacca: 'india_sea', cochin: 'india_sea', calicut: 'india_sea', colombo: 'india_sea', aceh: 'india_sea', makassar: 'india_sea', mauritius: 'india_sea', maldives: 'india_sea', andaman: 'india_sea',
      busanpo: 'east_asia', macau: 'east_asia', nagasaki: 'east_asia', quanzhou: 'east_asia', hirado: 'east_asia', hanoi: 'east_asia', manila: 'east_asia', guam: 'east_asia' };
    if (FB[pid]) return FB[pid];
  }
  return 'west_eu';
}
function m6AboardWage() {
  m6Ensure();
  let w = 0;
  for (const id in S.crewAboard) if (S.crewAboard[id] && M6_COMP_BY_ID[id]) w += M6_COMP_BY_ID[id].wage;
  return w;
}
function m6FleetBonus() { return (S.titleIdx || 0) >= 3 ? 1 : 0; }   /* 남작 — 함대 +1척 */

/* 하루가 바뀌면 탑승 동료 유지비를 낸다 */
function m6OnDayChange() {
  m6Ensure();
  const wage = m6AboardWage();
  if (wage <= 0) return;
  if (S.gold >= wage) {
    S.gold -= wage;
    try { syncHUD(); } catch (e) { }
    try { toast(T('동료 유지비 ' + num(wage) + ' G', 'Crew upkeep ' + num(wage) + ' G'), 1500); } catch (e) { }
    return;
  }
  /* 유지비를 못 주면 가장 비싼 동료가 배를 떠난다 */
  let worst = null;
  for (const id in S.crewAboard) {
    if (!S.crewAboard[id]) continue;
    const c = M6_COMP_BY_ID[id];
    if (!worst || (c && c.wage > worst.wage)) worst = c;
  }
  if (worst) {
    S.crewAboard[worst.id] = false;
    try {
      toast(T('유지비를 주지 못해 ' + worst.name + josaKo(worst.name, '이') + ' 배를 떠났습니다', worst.en + ' left: upkeep unpaid'), 3200);
    } catch (e) { }
  }
}

/* ---------------- 길드 의뢰 (2026-12-20 — 권역별 사연 + 1컷 특별의뢰) ---------------- */
const M6_QUEST_TYPES = {
  haul: { ko: '운송', en: 'Haul', icon: 'chest', reward: 520, fame: 3, gift: 'wool', label: '운송 의뢰' },
  escort: { ko: '호위', en: 'Escort', icon: 'compass', reward: 640, fame: 4, gift: null, label: '호위 의뢰' },
  raid: { ko: '소탕', en: 'Raid', icon: 'swords', reward: 1200, fame: 8, gift: null, label: '소탕 의뢰' },
  special: { ko: '특별의뢰', en: 'Special commission', icon: 'compass', reward: 600, fame: 12, gift: null, label: '특별의뢰' }
};
const M6_QUEST_DESTS = [
  { id: 'plymouth', ko: '플리머스', en: 'Plymouth' },
  { id: 'lisbon', ko: '리스본', en: 'Lisbon' },
  { id: 'unknown', ko: '미지의 항구', en: 'the unknown harbour' },
  { id: 'cove', ko: '해적 은신처 바깥', en: 'the pirate cove' },
  { id: 'london', ko: '런던', en: 'London' }
];
/* 권역별 의뢰 목적지·품목 후보 */
const M6_REGION_PORTS = {
  west_eu: ['plymouth', 'bristol', 'dover', 'london'],
  iberia: ['lisbon', 'seville', 'madeira', 'canaries', 'azores'],
  north_eu: ['amsterdam', 'hamburg', 'lubeck', 'bergen'],
  med: ['genoa', 'venice', 'marseille', 'barcelona', 'naples', 'dubrovnik', 'istanbul', 'alexandria'],
  africa: ['elmina', 'capetown', 'sofala', 'mombasa', 'zanzibar', 'kaffa'],
  india_sea: ['goa', 'cochin', 'calicut', 'colombo', 'malacca', 'aceh', 'makassar'],
  east_asia: ['busanpo', 'macau', 'nagasaki', 'quanzhou', 'hirado', 'hanoi', 'manila'],
  /* 2026-12-20 — 4부 북미·카리브 길드 의뢰 */
  north_america: ['boston', 'roanoke', 'newhaven', 'st_johns', 'jamestown', 'greenland_s'],
  caribbean: ['havana', 'veracruz', 'cartagena', 'portobelo']
};
const M6_REGION_GOODS = {
  west_eu: ['wool_cloth', 'pickled_herring', 'iron'],
  iberia: ['salt', 'sugar', 'silver_ingot'],
  north_eu: ['pickled_herring', 'tar', 'oak'],   /* 1.2 4단계 — 북해 항구들이 취급하지 않는 timber 대신 tar/oak(지역 취급 품목) */
  med: ['olive_oil', 'glassware', 'silk', 'wheat'],
  africa: ['gold_dust', 'ivory', 'clove'],
  india_sea: ['pepper', 'cinnamon', 'cotton_cloth', 'clove'],
  east_asia: ['silk', 'porcelain', 'tea', 'hemp_cloth', 'herb', 'ginseng', 'celadon', 'lacquerware'],
  north_america: ['dried_cod', 'fur', 'timber', 'iron'],
  caribbean: ['sugar', 'tobacco', 'silver_ingot', 'rum']
};
/* 권역별 일일 의뢰 — 의뢰인 한마디 + 배경 사연 1~2줄 */
const M6_QUEST_STORY = {
  west_eu: {
    haul: { who: { ko: '런던 직물 조합의 서기', en: 'Clerk of the London cloth guild' },
      quote: { ko: '템스 안개로 모직물 배가 발이 묶였습니다. 이 짐을 오늘 안에 부쳐 주십시오.', en: 'The Thames fog has tied up the wool barges. Get this load through today, please.' },
      tale: { ko: '플리머스의 창고 주인이 겨울 옷감을 기다리다 벼랑 끝에 섰습니다. 한 짐이면 그 집 겨울은 무사히 납니다.', en: 'A Plymouth warehouse keeper is at the cliff edge waiting for winter cloth. One load keeps his household through the winter.' } },
    escort: { who: { ko: '도버 세관의 늙은 관리', en: 'Old clerk of Dover customs' },
      quote: { ko: '해협에 사략선이 늘었습니다. 이 상선을 부두 안까지 데려다주십시오.', en: 'Privateers have thickened in the strait. See this merchantman safe to her quay.' },
      tale: { ko: '선주는 가족을 배에 태운 채 출항 날짜를 미루고 있습니다. 호위 한 척이면 떠날 수 있다고 합니다.', en: 'Her master keeps delaying the sailing with his family aboard. With one escort he says he can finally leave.' } },
    raid: { who: { ko: '플리머스 어부 조합장', en: 'Master of the Plymouth fishermen’s guild' },
      quote: { ko: '그물을 끊어 간 검은 돛이 또 나타났습니다. 놈을 한 척 잡아 주십시오.', en: 'The black sail that cut our nets is back. Take one of them for us.' },
      tale: { ko: '어부 셋이 이번 달 벌이를 통째로 잃었습니다. 항구 사람들이 길드에 몰려와 있습니다.', en: 'Three fishermen lost a whole month’s catch. The harbour folk are crowding the guild door.' } }
  },
  iberia: {
    haul: { who: { ko: '리스본 소금 상회의 대리', en: 'Factor of the Lisbon salt house' },
      quote: { ko: '타구스 강 어귀에 소금 배들이 묶여 있소. 이 짐을 실어 내면 상회가 숨을 돌리오.', en: 'The salt barges are tied up at the mouth of the Tagus. Carry this load and the house can breathe.' },
      tale: { ko: '봉쇄 이후 곡물 값이 흔들리자 소금까지 동이 나고 있습니다. 부두마다 장부를 낀 상인들이 줄을 섰습니다.', en: 'Since the blockade grain prices have swung and now salt is running out. Ledger-holders queue on every quay.' } },
    escort: { who: { ko: '세비야 은 수송 사무소의 서기', en: 'Clerk of the Seville silver office' },
      quote: { ko: '은괴 상자를 싣는 배에 검은 돛이 따라붙고 있습니다. 부두까지 호위해 주십시오.', en: 'A black sail is trailing the ship carrying silver chests. Escort her to the quay.' },
      tale: { ko: '수송 명세서에 적힌 값보다 배에 실린 은이 무겁습니다. 누군가 이 배를 원하고 있습니다.', en: 'The silver aboard weighs heavier than the manifest says. Someone wants this ship.' } },
    raid: { who: { ko: '리스본 부두의 짐꾼 조합', en: 'Porter’s guild of the Lisbon quay' },
      quote: { ko: '하역장 옆을 기웃거리던 해적선을 쫓아 주십시오. 아이들이 밤에 부두로 못 나옵니다.', en: 'Drive off the pirate ship lurking by the unloading yard. The children cannot come out at night.' },
      tale: { ko: '배 한 척이 사라질 때마다 부두 노동자 몇 명이 같이 사라집니다. 이번에는 먼저 잡아야 합니다.', en: 'Each time a ship vanishes, a few dockhands vanish with it. This time we strike first.' } }
  },
  north_eu: {
    haul: { who: { ko: '암스테르담 조합의 창고지기', en: 'Warehouse keeper of the Amsterdam chamber' },
      quote: { ko: '청어절임 독이 비어 가고 있습니다. 이 통들을 실어 주시면 겨울 셈이 맞아떨어집니다.', en: 'The herring barrels are running empty. Carry these casks and the winter ledger balances.' },
      tale: { ko: '동쪽 항구의 소금 창고가 닫혀 청어 절임이 귀해졌습니다. 겨울 전에 한 몫은 챙겨야 합니다.', en: 'With the eastern salt houses shut, pickled herring has become precious. We need our share turned before winter.' } },
    escort: { who: { ko: '함부르크 목재 상인', en: 'Hamburg timber merchant' },
      quote: { ko: '참나무 배가 해적에게 겁을 먹고 출항을 미루고 있습니다. 호위가 필요합니다.', en: 'The oak ship sits afraid of pirates and will not sail. She needs an escort.' },
      tale: { ko: '조선소의 새 배가 기다리는 목재입니다. 하루 늦으면 계약이 깨집니다.', en: 'A new hull at the yard is waiting on this timber. A day late and the contract breaks.' } },
    raid: { who: { ko: '뤼베크 상회의 늙은 집사', en: 'Old steward of the Lübeck chamber' },
      quote: { ko: '발트해를 떠도는 해적선을 쫓아 주십시오. 상회 창고의 자물쇠가 요즘 잘 열립니다.', en: 'Hunt down the pirate ship roaming the Baltic. Our warehouse locks open too easily these days.' },
      tale: { ko: '한자동맹 시절의 낡은 해적 깃발을 단 배가 다시 나타났다는 소문이 돕니다.', en: 'Word says a ship flies an old Hanseatic-era pirate flag once more.' } }
  },
  med: {
    haul: { who: { ko: '베네치아 유리 공방 조합의 서기', en: 'Clerk of the Venetian glassmakers’ guild' },
      quote: { ko: '유리 상자를 늦으면 조합 면허가 흔들립니다. 제발 오늘 안에 부쳐 주십시오.', en: 'One late crate of glass and the guild licence wobbles. Get it there today, please.' },
      tale: { ko: '공방 주인은 가마 불을 끄지 못한 채 납기일을 세고 있습니다. 한 상자면 위기를 넘깁니다.', en: 'The master keeps the furnace lit and counts the deadline. One crate carries them past the crisis.' } },
    escort: { who: { ko: '제노바 선주의 미망인', en: 'Widow of a Genoese shipowner' },
      quote: { ko: '남편의 배를 부두까지 호위해 주세요. 아이들과 배 한 척뿐입니다.', en: 'Escort my husband’s ship to the quay. All I have left is the children and one ship.' },
      tale: { ko: '보험을 들어 주지 않겠다는 통고가 온 뒤로 불길한 배가 미행하고 있습니다.', en: 'Since the notice refusing cover came, an ill-omened ship follows at her heels.' } },
    raid: { who: { ko: '알렉산드리아 곡물 중개인', en: 'Alexandria grain broker' },
      quote: { ko: '곡물 배 둘레를 맴도는 해적선을 쫓아 주시오. 이번 겨울 곡물 값이 걸려 있소.', en: 'Drive off the pirate circling our grain ships. This winter’s grain price hangs on it.' },
      tale: { ko: '봉쇄가 풀린 뒤에도 부두에는 곡물 통이 모자랍니다. 해적 한 척이 항로를 막고 있습니다.', en: 'Even after the blockade the quay is short of grain barrels. One pirate blocks the lane.' } }
  },
  africa: {
    haul: { who: { ko: '엘미나 금가루 상인', en: 'Elmina gold-dust trader' },
      quote: { ko: '금가루 자루가 창고에 묶여 있습니다. 이 짐을 실어 내면 마을 사람들이 숨을 놓습니다.', en: 'Sacks of gold dust are locked in the warehouse. Carry this load and the village can breathe.' },
      tale: { ko: '카보베르데에서 배 한 척이 돌아오지 못해 시장이 멈춰 섰습니다. 한 짐이면 다시 돌아갑니다.', en: 'A ship failed to return from Cape Verde and the market has stopped. One load sets it turning again.' } },
    escort: { who: { ko: '케이프타운의 늙은 주모', en: 'Old innkeeper of Cape Town' },
      quote: { ko: '육포와 물을 실은 배가 폭풍 사이로 떠나야 합니다. 호위해 주시겠어요?', en: 'A ship of dried meat and water must slip between squalls. Will you escort her?' },
      tale: { ko: '희망봉 앞바다에서 배 네 척이 사라진 뒤로 선원들이 호위 없이는 출항하지 않습니다.', en: 'Since four ships vanished off the Cape, no crew will sail without an escort.' } },
    raid: { who: { ko: '몸바사 상회의 젊은 서기', en: 'Young clerk of the Mombasa guild' },
      quote: { ko: '정향 창고를 노리는 해적선을 쫓아 주십시오. 이번 철 정향이 다 걸려 있습니다.', en: 'Chase off the pirate hunting our clove stores. This season’s cloves are all at stake.' },
      tale: { ko: '정향 건조장 널판 위에 해적의 표식이 새겨진 깃발이 떨어져 있었습니다.', en: 'A pirate-marked flag was found on the boards of the clove-drying yard.' } }
  },
  india_sea: {
    haul: { who: { ko: '고아 향신료 상회의 서기', en: 'Clerk of the Goa spice house' },
      quote: { ko: '말라바르 후추 자루가 부두에 쌓여 있습니다. 이 짐을 실어 주시면 배가 몬순을 탈 수 있습니다.', en: 'Malabar pepper sacks are piled on the quay. Carry this load and the ship can ride the monsoon.' },
      tale: { ko: '몬순이 바뀌기 전 마지막 배입니다. 후추를 놓치면 반년을 기다려야 합니다.', en: 'This is the last ship before the monsoon turns. Miss the pepper and the house waits half a year.' } },
    escort: { who: { ko: '말라카 해협의 파일럿', en: 'Pilot of the Malacca Strait' },
      quote: { ko: '향신료 창고를 지나 해협을 넘어야 합니다. 이 배를 좁은 물길까지 호위해 주십시오.', en: 'We must pass the spice stores and cross the strait. Escort this ship through the narrows.' },
      tale: { ko: '해협에는 깃을 감춘 배들이 밤마다 국적을 바꾸며 다닙니다. 누가 적인지 알 수 없습니다.', en: 'Ships with furled colours change flags nightly in the strait. No one can tell who is the enemy.' } },
    raid: { who: { ko: '코친의 코코넛 농민 대표', en: 'Elder of the Cochin coconut farmers' },
      quote: { ko: '해안 마을에 불을 지르러 오는 배들을 쫓아 주십시오. 아이들이 파도 소리만 들어도 웁니다.', en: 'Drive off the ships that come to burn the shore villages. The children cry at the sound of waves.' },
      tale: { ko: '한 달 사이 마을 세 곳이 비었습니다. 해적선 한 척을 잡으면 다시 살 수 있을 겁니다.', en: 'Three villages have emptied in a month. Take one pirate ship and they can live here again.' } }
  },
  east_asia: {
    haul: { who: { ko: '부산포 객주의 늙은 주인', en: 'Old keeper of the Busanpo shop-house' },
      quote: { ko: '삼베와 약초 자루가 비에 젖기 전에 실어 주십시오. 장마가 코앞입니다.', en: 'Get the hemp and herb sacks aboard before the rain. The monsoon is at the door.' },
      tale: { ko: '저잣거리 상인들이 밤새 천막 아래에서 짐을 지키고 있습니다. 배 한 척이면 숨을 돌립니다.', en: 'Market folk have guarded the bales all night under tarps. One ship lets them breathe.' } },
    escort: { who: { ko: '마카오 홍등 거리의 상인 연합', en: 'Merchants’ league of Macao’s Lantern Street' },
      quote: { ko: '은괴 상자를 실은 배를 잔교까지 호위해 주십시오. 검은 돛이 따라붙고 있습니다.', en: 'Escort the ship of silver chests to the pier. A black sail is following her.' },
      tale: { ko: '연맹의 밀수선이 은 값을 흔든 뒤로 상인들이 서로를 의심하기 시작했습니다.', en: 'Since League smugglers shook the silver price, the merchants suspect one another.' } },
    raid: { who: { ko: '나가사키 구라의 통역', en: 'Interpreter of the Nagasaki Gura' },
      quote: { ko: '은과 화약을 나르는 밀수선을 한 척 잡아 주십시오. 명세와 화물이 서로 다릅니다.', en: 'Take one of the smugglers carrying silver and powder. The manifest and the cargo do not match.' },
      tale: { ko: '구라의 창고 명세와 배에 실린 화물이 어긋나 있습니다. 명세를 맞추려면 배를 세워야 합니다.', en: 'The Gura’s warehouse lists disagree with what ships carry. Stopping a ship will set the account right.' } }
  },
  north_america: {
    haul: { who: { ko: '보스턴 개척 상회의 창고지기', en: 'Warehouse keeper of the Boston pioneer guild' },
      quote: { ko: '대구와 목재가 겨울 전에 들어와야 합니다. 이 짐을 부쳐 주십시오.', en: 'Cod and timber must come in before winter. Get this load through, please.' },
      tale: { ko: '개척지의 첫 겨울은 창고 한 칸이 비면 버티지 못합니다. 부두마다 뱃사공들이 날짜를 세고 있습니다.', en: 'A colony’s first winter cannot spare an empty storeroom. On every quay the boatmen count the days.' } },
    escort: { who: { ko: '세인트존스 대구 어장의 선주', en: 'Owner of a St. Johns cod boat' },
      quote: { ko: '어장을 지나 뉴헤이븐까지 가야 합니다. 검은 돛이 따라붙고 있습니다.', en: 'She must pass the fishing grounds to Newhaven. A black sail is on her heels.' },
      tale: { ko: '대구를 실은 배가 돌아오지 못하면 어장 전체가 겨울을 굶습니다.', en: 'If the cod boat fails to return, the whole fishing ground goes hungry.' } },
    raid: { who: { ko: '그린란드 남단 보급소의 등대지기', en: 'Lamp-keeper of the Greenland supply post' },
      quote: { ko: '빙하 해역을 떠도는 해적선을 쫓아 주십시오. 보급선이 들어오지 못합니다.', en: 'Drive off the pirate prowling the glacier waters. The supply ships cannot get in.' },
      tale: { ko: '북극항로의 보급선이 벌써 두 번이나 되돌아갔습니다. 이번에는 길을 열어야 합니다.', en: 'Two supply ships have turned back from the Arctic route already. This time the way must be cleared.' } }
  },
  caribbean: {
    haul: { who: { ko: '아바나 럼 상회의 서기', en: 'Clerk of the Havana rum house' },
      quote: { ko: '설탕과 담배 상자가 부두에 묶였습니다. 이 짐을 실어 내면 상회가 숨을 돌립니다.', en: 'Sugar and tobacco crates are stuck on the quay. Carry this load and the house can breathe.' },
      tale: { ko: '보물선단이 늦어져 아바나의 창고가 넘칩니다. 한 짐만 빠져도 금고가 막힙니다.', en: 'The treasure fleet is late and Havana’s warehouses are overflowing. One load moved unblocks the counting house.' } },
    escort: { who: { ko: '카르타헤나 은 수송 사무소의 서기', en: 'Clerk of the Cartagena silver office' },
      quote: { ko: '은괴 상자를 싣는 배가 베라크루즈로 갑니다. 부두까지 호위해 주십시오.', en: 'The ship of silver chests sails for Veracruz. Escort her to the quay.' },
      tale: { ko: '은 수송선을 노리는 사략선이 카리브를 떠돕니다. 이번 항차는 특히 위험합니다.', en: 'Privateers hunting the silver convoy roam the Caribbean. This run is especially dangerous.' } },
    raid: { who: { ko: '포르토벨로의 자유항 주민 대표', en: 'Spokesman of the Portobelo free-port folk' },
      quote: { ko: '자유항 깃을 내리려는 해적선을 쫓아 주십시오. 아이들이 다시 부두로 나올 수 있게요.', en: 'Drive off the pirate who would haul down the free-port colours. Let the children come back to the quay.' },
      tale: { ko: '국기 없는 바다를 선언한 뒤로 자유항을 시험하는 배들이 몰려듭니다.', en: 'Since the flagless sea was declared, ships that test the free port come in waves.' } }
  }
};

/* ---------------- 권역 1컷 특별의뢰 (동료 합류 사건 — 딱 1번의 결정적 사건) ---------------- */
const M6_SPECIAL = {
  kalembe: {
    key: 'kalembe', comp: 'kalembe', port: 'capetown', kind: 'battle', enemy: 'smuggler_sloop', reward: 600, fame: 12,
    title: { ko: '케이프 앞바다의 표류선', en: 'The Drifting Ship off the Cape' },
    cond: { ko: '바다에서 해적·밀수선 1척을 격파하거나 나포', en: 'Sink or capture one pirate or smuggler ship at sea' },
    intro: [
      { ko: '선장, 나는 칼렘베. 이 바다를 사십 년 넘게 읽어 온 항해사일세.', en: 'Captain, I am Kalembe — a navigator who has read this sea for forty years.' },
      { ko: '케이프 앞바다 표류선에서 겨울 보급이 통째로 사라졌네. 검은 돛 한 척일세. 놈을 잡으면 내가 직접 키를 잡겠네.', en: 'A winter supply vanished off a drifting ship at the Cape — one black sail. Take him, and I will take your helm.' }
    ],
    accept: { ko: '표류선의 밀수선을 잡겠다 — 의뢰 수락', en: 'Take the smuggler — accept the commission' },
    thanks: { ko: '자네 덕분에 케이프의 겨울이 살았네. 내 키를 맡기지 — 원양의 역풍도 보급 걱정 없이 버티게 될 걸세.', en: 'You saved a Cape winter today. Take my helm — we will weather the ocean headwinds without worrying over stores.' }
  },
  arjun: {
    key: 'arjun', comp: 'arjun', port: 'goa', kind: 'battle', enemy: 'smuggler_junk', reward: 600, fame: 12,
    title: { ko: '몬순 해협의 밀수선', en: 'The Smuggler in the Monsoon Strait' },
    cond: { ko: '바다에서 해적·밀수선 1척을 격파하거나 나포', en: 'Sink or capture one pirate or smuggler ship at sea' },
    intro: [
      { ko: '나는 아르준 나이르. 몬순의 방향을 달력보다 먼저 읽는 사람이오.', en: 'I am Arjun Nair. I read the monsoon’s turn before the calendar does.' },
      { ko: '해협에 밀수선 한 척이 향신료 창고를 털었소. 그 배를 잡으면 몬순 항로와 향신료 흥정을 내가 맡겠소.', en: 'A smuggler in the strait emptied our spice stores. Take her, and I will handle both the monsoon course and the spice bargains.' }
    ],
    accept: { ko: '밀수선을 잡겠다 — 의뢰 수락', en: 'Take the smuggler — accept the commission' },
    thanks: { ko: '훌륭하오. 이제 역풍이 불어도 같은 길을 두 번 잃지 않을 거요. 향신료 값도 내 흥정에 맡기시오.', en: 'Splendid. Even in a headwind we will not lose the course twice. Leave the spice prices to my bargaining.' }
  },
  dohyeon: {
    key: 'dohyeon', comp: 'dohyeon', port: 'busanpo', kind: 'battle', enemy: 'smuggler_brig', reward: 600, fame: 12,
    title: { ko: '부산포 앞바다의 밀수선', en: 'The Smuggler off Busanpo' },
    cond: { ko: '바다에서 해적·밀수선 1척을 격파하거나 나포', en: 'Sink or capture one pirate or smuggler ship at sea' },
    intro: [
      { ko: '나는 수군 포술장 박도현. 판옥선의 포문은 내 손끝으로 깨어나오.', en: 'I am Park Dohyeon, gunner of the naval station. A panokseon’s guns wake at my fingertips.' },
      { ko: '부산포 앞바다에 남의 깃을 단 밀수선이 정박했소. 한 척을 쳐부수면 이 바다가 다시 조선의 물길이 되오.', en: 'A smuggler flying foreign colours lies off Busanpo. Break her, and this sea runs under Joseon colours again.' }
    ],
    accept: { ko: '밀수선을 쳐부수겠다 — 의뢰 수락', en: 'Break the smuggler — accept the commission' },
    thanks: { ko: '좋은 포격이었소. 큰 배의 포문이라면 이 박도현에게 맡기시오 — 대형선 화력이 열의 하나 더 오를 것이오.', en: 'Fine shooting. Leave the guns of a large ship to me — her broadside will gain a tenth more.' }
  },
  linwei: {
    key: 'linwei', comp: 'linwei', port: 'macau', kind: 'escort', dest: 'nagasaki', hull: 50, reward: 600, fame: 12,
    title: { ko: '은괴 호송선 — 나가사키까지', en: 'The Silver Convoy — to Nagasaki' },
    cond: { ko: '나가사키에 도착 — 선체 50% 이상 유지', en: 'Reach Nagasaki with hull above 50%' },
    intro: [
      { ko: '마카오의 린웨이입니다. 은도 도자기도, 그리고 장부도 셈으로 따집니다.', en: 'Lin Wei of Macao. Silver, porcelain and ledgers — I weigh them all in sums.' },
      { ko: '나가사키로 은괴 상자를 급히 보내야 합니다. 검은 돛이 뒤를 쫓고 있어요. 부두까지 무사히 호송해 주시면 제 장부를 당신 편에 두겠습니다.', en: 'A chest of silver must reach Nagasaki in haste. A black sail is following. Bring her safe to the pier and my ledger stays on your side.' }
    ],
    accept: { ko: '나가사키까지 호송하겠다 — 의뢰 수락', en: 'Escort her to Nagasaki — accept the commission' },
    thanks: { ko: '약속대로 왔군요. 은과 도자기라면 동아시아 어느 부두에서도 제가 가장 좋은 값을 받아 드리겠습니다.', en: 'You kept your word. For silver and porcelain, I will fetch you the best price on any East Asian quay.' }
  },
  ezra: {
    key: 'ezra', comp: 'ezra', port: 'boston', kind: 'battle', enemy: 'anchor_brig', reward: 700, fame: 14,
    title: { ko: '뉴잉글랜드 앞바다의 봉쇄선', en: 'The Blockade Ship off New England' },
    cond: { ko: '바다에서 해적·연맹선 1척을 격파하거나 나포', en: 'Sink or capture one pirate or League ship at sea' },
    intro: [
      { ko: '나는 에즈라 윈스럽. 이 개척지의 해도를 내 손으로 그려 온 항해사요.', en: 'I am Ezra Winthrop — a navigator who has charted this colony with his own hands.' },
      { ko: '그린란드에서 내려온 유빙 사이로 검은 돛 한 척이 보스턴 앞바다를 막았소. 놈을 쫓아내면 이 키를 맡겠소.', en: 'A black sail has barred Boston roads among the ice drifting down from Greenland. Drive him off, and I take your helm.' }
    ],
    accept: { ko: '봉쇄선을 몰아내겠다 — 의뢰 수락', en: 'Drive off the blockade ship — accept the commission' },
    thanks: { ko: '고맙소. 이제 북미와 대서양, 남극 빙해에서도 속도를 잃지 않겠소. 유빙의 한파도 두렵지 않소.', en: 'My thanks. Now we lose no speed in North America, the Atlantic or the Antarctic ice. The glacier cold will not touch us.' }
  },
  rafael: {
    key: 'rafael', comp: 'rafael', port: 'havana', kind: 'battle', enemy: 'anchor_galleon', reward: 700, fame: 14,
    title: { ko: '아바나 항구의 사략선', en: 'The Privateer in Havana Harbour' },
    cond: { ko: '바다에서 해적·연맹선 1척을 격파하거나 나포', en: 'Sink or capture one pirate or League ship at sea' },
    intro: [
      { ko: '라파엘 몬토야다. 자유항의 갑판에서는 내 갈고리가 제일 빠르지.', en: 'Rafael Montoya. On a free port’s deck my grapnel flies first.' },
      { ko: '새 깃을 내리라는 사략선 한 척이 아바나 앞바다에 떠 있다. 한 번 접현해서 차례를 가르치면, 네 배의 갑판을 내가 맡겠다.', en: 'A privateer sits off Havana telling us to strike our new colours. Teach him a lesson at grappling range, and your deck is mine to lead.' }
    ],
    accept: { ko: '접현해서 가르쳐 주겠다 — 의뢰 수락', en: 'Board him and teach him — accept the commission' },
    thanks: { ko: '시원한 접현이었어! 이제 내 갈고리가 네 편이야. 나포든 격파든, 전리품은 한 몫 더 챙겨 주지.', en: 'A clean boarding! Now my grapnel is yours. Prize or plunder, you take a share more.' }
  }
};
const M6_SPECIAL_BY_PORT = {};
for (const k in M6_SPECIAL) M6_SPECIAL_BY_PORT[M6_SPECIAL[k].port] = k;

function m6PortName(id) {
  try { const V = (typeof PORTSV3 !== 'undefined' && PORTSV3.ports) ? PORTSV3.ports : []; const p = V.find(x => x.id === id); if (p) return LANG === 'en' ? (p.name_en || p.name_ko) : p.name_ko; } catch (e) { }
  try { const d = (typeof M8CITY_DATA !== 'undefined' && M8CITY_DATA[id]) ? M8CITY_DATA[id] : null; if (d) return d.ko; } catch (e) { }
  const d = M6_QUEST_DESTS.find(x => x.id === id);
  return d ? d.ko : id;
}
function m6PortNameEn(id) {
  try { const V = (typeof PORTSV3 !== 'undefined' && PORTSV3.ports) ? PORTSV3.ports : []; const p = V.find(x => x.id === id); if (p) return p.name_en || p.name_ko; } catch (e) { }
  try { const d = (typeof M8CITY_DATA !== 'undefined' && M8CITY_DATA[id]) ? M8CITY_DATA[id] : null; if (d) return d.en; } catch (e) { }
  const d = M6_QUEST_DESTS.find(x => x.id === id);
  return d ? d.en : id;
}
function m6QuestGoodName(gid) {
  if (typeof trGoodName === 'function' && typeof trGood === 'function') {
    const g = trGood(gid);
    if (g) return trGoodName(g);
  }
  return gid === 'wool_cloth' ? T('모직물', 'wool cloth') : gid;
}
function m6Josa(name, withB, noB) {
  const n = String(name || '').trim(); if (!n) return noB;
  const c = n.charCodeAt(n.length - 1);
  if (c < 0xac00 || c > 0xd7a3) return withB;
  return ((c - 0xac00) % 28) > 0 ? withB : noB;
}
function m6SpecialState(key) {
  m6Ensure();
  if (S.guild.sp && S.guild.sp[key]) return 'done';
  const a = S.guild.active;
  if (a && a.sp === key && a.state !== 'done') return a.state === 'ready' ? 'ready' : 'active';
  return 'none';
}

/* 현재 길드 항구의 권역 */
function m6GuildRegion(port) {
  port = port || m6GuildPort();
  const P4R = { boston: 'north_america', roanoke: 'north_america', newhaven: 'north_america', st_johns: 'north_america', jamestown: 'north_america', greenland_s: 'north_america',
    havana: 'caribbean', veracruz: 'caribbean', cartagena: 'caribbean', portobelo: 'caribbean' };
  if (P4R[port]) return P4R[port];
  try { if (typeof p2RegionOfPort === 'function') { const r = p2RegionOfPort(port); if (r) return r; } } catch (e) { }
  return 'west_eu';
}
/* 날짜 + 길드 항구 시드 → 그날 그 길드의 의뢰 3건 (권역 사연 포함) */
function m6GuildRefresh(force) {
  m6Ensure();
  const today = m6DayOrd();
  const gp = m6GuildPort();
  if (!force && S.guild.day === today && S.guild.port === gp && S.guild.offers.length === 3) return;
  const region = m6GuildRegion(gp);
  let ph = 7;
  for (let i = 0; i < gp.length; i++) ph = (Math.imul(ph, 31) + gp.charCodeAt(i)) & 0x7fffffff;
  let seed = (Math.imul(today, 1103515245) + ph + 12345) & 0x7fffffff;
  const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const types = ['haul', 'escort', 'raid'];
  let ports = (M6_REGION_PORTS[region] || M6_REGION_PORTS.west_eu).filter(x => x !== gp && x !== 'london');
  if (!ports.length) ports = ['plymouth', 'dover', 'lisbon'];
  const goods = M6_REGION_GOODS[region] || M6_REGION_GOODS.west_eu;
  const st = M6_QUEST_STORY[region] || M6_QUEST_STORY.west_eu;
  const offers = [];
  for (const tp of types) {
    const dest = tp === 'raid' ? 'sea' : ports[Math.floor(rnd() * ports.length)];
    const o = { id: tp + '-' + gp + '-' + today, type: tp, dest: dest, state: 'offer', day: today, port: gp, region: region };
    if (tp === 'haul') {
      o.good = goods[Math.floor(rnd() * goods.length)];
      o.qty = 4 + Math.floor(rnd() * 5) * 2;         /* 4·6·8·10·12 */
      o.reward = 420 + o.qty * 18 + Math.floor(rnd() * 60);
    } else if (tp === 'escort') {
      o.hull = 60;
      o.reward = 560 + Math.floor(rnd() * 180);
    } else {
      o.kills = 1;
      o.reward = 1000 + Math.floor(rnd() * 360);
    }
    const sv = st[tp] || null;
    if (sv) o.story = { who: sv.who, quote: sv.quote, tale: sv.tale };
    o.prog = 0;
    offers.push(o);
  }
  S.guild.day = today; S.guild.port = gp; S.guild.offers = offers;
  if (S.guild.active) {
    /* 기한이 지난 일반 의뢰는 자동 실패 (특별의뢰는 기한 없음) */
    if (!S.guild.active.sp && S.guild.active.day != null && today - S.guild.active.day > 4 && S.guild.active.state !== 'done') {
      S.guild.active = null;
    }
  }
}
function m6QuestActive() { m6Ensure(); return S.guild.active; }
function m6QuestText(o) {
  if (!o) return '';
  if (o.type === 'special' && o.sp && M6_SPECIAL[o.sp]) {
    const sp = M6_SPECIAL[o.sp];
    return T(sp.cond.ko, sp.cond.en);
  }
  if (o.type === 'haul') {
    return T(m6QuestGoodName(o.good) + ' ' + o.qty + '개를 싣고 ' + m6PortName(o.dest) + '에 도착',
      'Carry ' + o.qty + ' ' + m6QuestGoodName(o.good) + ' to ' + m6PortNameEn(o.dest));
  }
  if (o.type === 'escort') {
    return T(m6PortName(o.dest) + '까지 호위 — 선체 ' + o.hull + '% 이상 유지',
      'Escort to ' + m6PortNameEn(o.dest) + ' — keep hull above ' + o.hull + '%');
  }
  return T('해적선 ' + (o.kills || 1) + '척을 격침하거나 나포', 'Sink or take ' + (o.kills || 1) + ' pirate ship(s)');
}
/* 입항 시 — 운송·호위 조건 판정 */
function m6OnArrive(portId) {
  m6Ensure();
  const o = S.guild.active;
  if (!o || o.state === 'done' || !portId) return;
  if (o.dest !== portId) return;
  if (o.type === 'special' && o.sp) {
    const sp = M6_SPECIAL[o.sp];
    if (sp && sp.kind === 'escort') {
      const frac = Math.round((S.hull / (S.hullMax || 520)) * 100);
      o.arrived = true; o.prog = frac >= o.hull ? 1 : 0;
      if (frac >= o.hull) { o.state = 'ready'; toast(T('호송 완료 — ' + m6PortName(sp.port) + ' 길드에 보고하세요', 'Escort complete — report at the ' + m6PortNameEn(sp.port) + ' guild'), 2600); }
      else toast(T('선체가 너무 상했습니다 (' + frac + '%) — 호위 실패', 'Hull too damaged (' + frac + '%) — escort failed'), 2600);
    }
    return;
  }
  if (o.type === 'haul') {
    const c = S.cargo && S.cargo[o.good] ? S.cargo[o.good].qty : 0;
    o.arrived = true;
    o.prog = Math.min(1, c >= o.qty ? 1 : c / o.qty);
    if (c >= o.qty) { o.state = 'ready'; toast(T('의뢰 조건 달성 — ' + m6PortName(o.port != null ? o.port : 'london') + ' 길드에 보고하세요', 'Contract met — report at the ' + m6PortNameEn(o.port != null ? o.port : 'london') + ' guild'), 2600); }
    else toast(T('짐이 모자랍니다 — ' + m6QuestGoodName(o.good) + ' ' + o.qty + '개 필요', 'Cargo short — ' + o.qty + ' ' + m6QuestGoodName(o.good) + ' needed'), 2600);
  } else if (o.type === 'escort') {
    const frac = Math.round((S.hull / (S.hullMax || 520)) * 100);
    o.arrived = true;
    o.prog = frac >= o.hull ? 1 : 0;
    if (frac >= o.hull) { o.state = 'ready'; toast(T('호위 완료 — ' + m6PortName(o.port != null ? o.port : 'london') + ' 길드에 보고하세요', 'Escort complete — report at the ' + m6PortNameEn(o.port != null ? o.port : 'london') + ' guild'), 2600); }
    else toast(T('선체가 너무 상했습니다 (' + frac + '%) — 호위 실패', 'Hull too damaged (' + frac + '%) — escort failed'), 2600);
  }
}
/* 해전 승리 시 — 소탕 의뢰 + 특별의뢰 */
function m6OnBattleWon(def, mode) {
  m6Ensure();
  const o = S.guild.active;
  if (o && o.type === 'raid' && o.state !== 'done') {
    o.prog = Math.min(1, (o.prog || 0) + 1);
    if (o.prog >= (o.kills || 1)) { o.state = 'ready'; toast(T('소탕 완료 — ' + m6PortName(o.port != null ? o.port : 'london') + ' 길드에 보고하세요', 'Raid complete — report at the ' + m6PortNameEn(o.port != null ? o.port : 'london') + ' guild'), 2600); }
  }
  if (o && o.type === 'special' && o.sp && o.state === 'active') {
    const sp = M6_SPECIAL[o.sp];
    if (sp && sp.kind === 'battle') {
      o.prog = 1; o.state = 'ready';
      toast(T('특별의뢰 조건 달성 — ' + m6PortName(sp.port) + ' 길드에 보고하세요', 'Special commission met — report at the ' + m6PortNameEn(sp.port) + ' guild'), 2800);
    }
  }
  /* 사략 면장 — 적국·해적 나포는 합법, 동맹국·자국 상선은 박탈 */
  m6MarqueOnCombat(def, mode);
}

/* ---------------- 사략 면장 ---------------- */
const M6_MARQUE = { deposit: 500, fame: 20, royal: 10 };
function m6MarqueState() {
  m6Ensure();
  if (S.marque === 'granted') return 'granted';
  if (S.marque === 'revoked') return 'revoked';
  if (S.marque === 'warned') return 'warned';
  if (S.marque) return 'deposit';
  return 'none';
}
function m6MarqueLootMul() {
  const st = m6MarqueState();
  let m = st === 'granted' ? 1.25 : 1;
  if ((S.titleIdx || 0) >= 2) m += 0.15;      /* 기사 작위 — 사략 보상 +15% */
  return m;
}
function m6MarqueOnCombat(def, mode) {
  m6Ensure();
  if (!def) return;
  const friendly = def.kind === 'merchant' || def.kind === 'patrol' || /^convoy_/.test(def.kind);
  if (!friendly) {
    if (m6MarqueState() === 'granted') m6AddRoyal(1);
    return;
  }
  if (m6MarqueState() !== 'granted' && m6MarqueState() !== 'warned') return;
  S.marqueStrikes = (S.marqueStrikes || 0) + 1;
  if (S.marqueStrikes === 1) {
    S.marque = 'warned';
    m6AddRoyal(-15);
    try { toast(T('경고 — 동맹국·자국 상선을 공격했습니다. 다시 나포하면 사략 면장이 박탈됩니다', 'Warning — you struck a friendly ship. Another prize and your letter is revoked'), 3600); } catch (e) { }
  } else {
    S.marque = 'revoked';
    m6AddRoyal(-40);
    m6AddFame(-10);
    try { S.notoriety = clamp((S.notoriety || 0) + 15, 0, 100); } catch (e) { }
    try {
      toast(T('사략 면장이 박탈되었습니다 — 왕실 평판 -40 · 악명 +15', 'Letter of marque revoked — royal standing −40 · notoriety +15'), 4000);
    } catch (e) { }
  }
}
function m6MarqueWarningOnBattleStart(def) {
  if (!def) return;
  if (def.kind !== 'merchant' && def.kind !== 'patrol' && !/^convoy_/.test(def.kind)) return;
  const st = m6MarqueState();
  if (st === 'granted') {
    setTimeout(() => toast(T('동맹국·자국 선박입니다 — 나포하면 사략 면장이 박탈됩니다', 'A friendly ship — taking her costs you the letter of marque'), 3400), 700);
  }
}

/* ---------------- 작위 ---------------- */
const M6_TITLES = [
  { ko: '시민', en: 'Citizen', fame: 0, royal: 0, fee: 0, decree: '항해와 교역의 자유를 허한다.' },
  { ko: '종사', en: 'Yeoman', fame: 20, royal: 10, fee: 300, decree: '템스와 플리머스의 통행세를 절반으로 줄인다.' },
  { ko: '기사', en: 'Knight', fame: 60, royal: 35, fee: 1200, decree: '사략 나포의 보상을 15% 더한다.' },
  { ko: '남작', en: 'Baron', fame: 150, royal: 70, fee: 3000, decree: '함대를 한 척 더 거느리도록 허한다.' },
];
function m6Title() { m6Ensure(); return M6_TITLES[clamp(S.titleIdx || 0, 0, M6_TITLES.length - 1)]; }
function m6TitleName() { const t = m6Title(); return T(t.ko, t.en); }
function m6NextTitle() { m6Ensure(); return M6_TITLES[(S.titleIdx || 0) + 1] || null; }
function m6TitleProgress() {
  const nt = m6NextTitle();
  if (!nt) return { frac: 1, need: null };
  const f = m6Fame(), r = m6Royal();
  const pf = nt.fame > 0 ? Math.min(1, f / nt.fame) : 1;
  const pr = nt.royal > 0 ? Math.min(1, r / nt.royal) : 1;
  return { frac: Math.min(pf, pr), need: nt };
}
function m6TitleCanPromote() {
  const nt = m6NextTitle();
  if (!nt) return false;
  return m6Fame() >= nt.fame && m6Royal() >= nt.royal && S.gold >= nt.fee;
}
function m6PromoteTitle() {
  const nt = m6NextTitle();
  if (!nt) { toast(T('이미 최고 작위입니다', 'Already the highest rank')); return false; }
  if (m6Fame() < nt.fame) { toast(T('명성이 모자랍니다 — ' + nt.fame + ' 필요', 'Fame short — ' + nt.fame + ' needed')); return false; }
  if (m6Royal() < nt.royal) { toast(T('왕실 평판이 모자랍니다 — ' + nt.royal + ' 필요', 'Royal standing short — ' + nt.royal + ' needed')); return false; }
  if (S.gold < nt.fee) { toast(T('서임 비용이 모자랍니다 — ' + num(nt.fee) + ' G', 'Not enough gold for the fee — ' + num(nt.fee) + ' G')); return false; }
  S.gold -= nt.fee;
  S.titleIdx = (S.titleIdx || 0) + 1;
  S.decree = S.titleIdx;
  syncHUD();
  return true;
}

/* ---------------- 공용 효과 훅 (다른 모듈에서 호출) ---------------- */
function m6SpeedBonus() {
  let v = m6CompBonus('speed');
  /* 아르준 나이르 — 몬순 역풍 완화: 인도·동남아 / 동아시아 해역에서 항해 +6% */
  try { const r = m6RegionNow(); if (r === 'india_sea' || r === 'east_asia') v += m6CompBonus('monsoon'); } catch (e) { }
  /* 2026-12-20 — 에즈라 윈스럽: 북미·대서양·카리브·남극 해역 항해 +5% */
  try { const r = m6RegionNow(); if (r === 'north_america' || r === 'atlantic' || r === 'caribbean' || r === 'antarctica') v += m6CompBonus('arctic'); } catch (e) { }
  return v;
}
function m6TradeFeeCut() { return m6CompBonus('trade'); }
function m6SellBonus() { return m6CompBonus('sell'); }
function m6RepairCost(base) {
  const cut = clamp(m6CompBonus('repair'), 0, 0.5);
  let v = Math.round(base * (1 - cut));
  if ((S.titleIdx || 0) >= 1) v = Math.round(v * 0.9);   /* 종사 — 조선공 우대 */
  /* 1.1.29 (#57) — 그 항구의 벗(접객원 4단계)이 있으면 수리비 10% 할인 */
  try { if (typeof hostessRepairFactor === 'function') v = Math.round(v * hostessRepairFactor()); } catch (e) { }
  return Math.max(1, v);
}
function m6GunBonus() {
  let v = m6CompBonus('gun');
  /* 박도현 — 대형선(프리깃·갤리온·전열함) 포격 화력 +10% */
  try {
    const big = ['frigate', 'galleon', 'ship_of_line'];
    const k = (typeof shipClassNow === 'function') ? shipClassNow() : S.shipClass;
    if (big.indexOf(k) >= 0) v += m6CompBonus('gunBig');
  } catch (e) { }
  return v;
}
function m6BoardBonus() { return m6CompBonus('board'); }
/* 2026-12-20 — 라파엘 몬토야: 나포·전투 전리품 +15% (61_p4_system.js 의 batCaptureChoose 래핑에서 사용) */
function m6PrizeBonus() { return m6CompBonus('prize'); }
/* 2026-12-20 — 에즈라 윈스럽: 남극·빙해 한파 피해 -50% (61_p4_system.js 의 빙하 항해 피해에서 사용) */
function m6IceFactor() { return Math.max(0.2, 1 - m6CompBonus('ice')); }
function m6CrewLossMul() { return Math.max(0.4, 1 - m6CompBonus('crew')); }
function m6CustomsFactor() { return (S.titleIdx || 0) >= 1 ? 0.5 : 1; }   /* 종사 — 통행세 절반 */
/* 칼렘베 — 아프리카·남대서양 해역에서 식량·물 소모 -15% (28_ships supplyUseFactor 에서 호출) */
function m6SupplyFactor() {
  try { const r = m6RegionNow(); if (r === 'africa' || r === 'atlantic') return Math.max(0.5, 1 - m6CompBonus('supply')); } catch (e) { }
  return 1;
}
function m6IsSpiceGood(gid) { return ['pepper', 'nutmeg', 'clove', 'cinnamon', 'ginger', 'saffron'].indexOf(gid) >= 0; }
function m6IsEaSilverGood(gid) { return gid === 'silver_ingot' || gid === 'porcelain'; }
/* 아르준 — 향신료 매입 -8% · 린웨이 — 동아시아 은·도자기 매도가 +8% (거래 가격 함수 감싸기) */
(function m6WrapTrade() {
  if (typeof trBuyPrice === 'function') {
    const _buy = trBuyPrice;
    trBuyPrice = function (pid, gid, sv) {
      let p = _buy(pid, gid, sv);
      try { const c = m6CompBonus('spice'); if (c > 0 && m6IsSpiceGood(gid)) p = Math.max(1, Math.round(p * (1 - c))); } catch (e) { }
      return p;
    };
  }
  if (typeof trSellPrice === 'function') {
    const _sell = trSellPrice;
    trSellPrice = function (pid, gid, sv) {
      let p = _sell(pid, gid, sv);
      try {
        const b = m6CompBonus('sellEa');
        if (b > 0 && m6IsEaSilverGood(gid)) {
          let reg = '';
          try { reg = (typeof p2RegionOfPort === 'function') ? p2RegionOfPort(pid) : ''; } catch (e) { }
          if (reg === 'east_asia') p = Math.max(1, Math.round(p * (1 + b)));
        }
      } catch (e) { }
      return p;
    };
  }
})();

/* =========================================================================
   모험가 길드 — 시트 UI (2026-12-20 — 길드별 동료 · 탑승 정원 · 권역 사연 · 1컷 특별의뢰)
   ========================================================================= */
function m6GuildOpen(tab) {
  m6Ensure();
  m6GuildRefresh(false);
  const t = tab || 'crew';
  const gp = m6GuildPort();
  const gi = m6GuildInfo(gp);
  const b = $('#modalBody');
  const right = T('의뢰 ' + S.guild.offers.length + '건 · 명성 ' + num(m6Fame()),
                  S.guild.offers.length + ' contracts · fame ' + num(m6Fame()));
  b.innerHTML =
    '<div class="m6hd"><h3>' + T(gi.name.ko, gi.name.en) + '</h3>' +
    '<div class="m6rt">' + right + '</div></div>' +
    '<div class="m6sub">' + T(gi.sub, gi.subEn) + '</div>' +
    '<div class="m6capbar">' + T('⚓ 탑승 정원 ' + m6AboardCount() + '/' + m6AboardCap() + '명 · 함대 ' + m6FleetSize() + '척 (1척당 1명 · 최대 5명)',
      '⚓ Berths ' + m6AboardCount() + '/' + m6AboardCap() + ' · fleet ' + m6FleetSize() + ' (one per ship · max 5)') + '</div>' +
    m6TabBar([{ id: 'crew', ko: '동료 영입', en: 'Officers' },
              { id: 'quest', ko: '의뢰', en: 'Contracts' },
              { id: 'chart', ko: '해도 · 수배', en: 'Charts' }], t) +
    (t === 'crew' ? m6GuildCrewHTML(gp) : t === 'quest' ? m6GuildQuestHTML(gp) : m6GuildChartHTML()) +
    '<div class="m6foot">' + T('탑승 ' + m6AboardCount() + '/' + m6AboardCap() + '명 · 하루 유지비 ' + num(m6AboardWage()) + ' G · 함대 척수를 늘리면 정원이 늘어납니다 (2 / 3 / 4 / 5명)',
      m6AboardCount() + '/' + m6AboardCap() + ' aboard · upkeep ' + num(m6AboardWage()) + ' G/day · growing the fleet adds berths (2 / 3 / 4 / 5)') + '</div>' +
    '<div class="m6btns" id="m6btns"></div>';
  const bb = $('#m6btns');
  wireTabs(id => m6GuildOpen(id));
  wireGuild();
  $('#modal').classList.remove('hidden');
}
function m6TabBar(tabs, cur) {
  return '<div class="m6tabs">' + tabs.map(t =>
    '<button class="m6tab' + (t.id === cur ? ' on' : '') + '" data-tab="' + t.id + '">' +
    T(t.ko, t.en) + '</button>').join('') + '</div>';
}
function wireTabs(fn) {
  document.querySelectorAll('#modalBody .m6tab').forEach(el => {
    el.onclick = () => { try { sfx('click', .25); } catch (e) { } fn(el.dataset.tab); };
  });
}
function m6Btn(parent, label, fn, cls) {
  const el = document.createElement('button');
  el.className = 'btn ' + (cls || '');
  el.textContent = label;
  el.onclick = fn;
  parent.appendChild(el);
  return el;
}
function m6Portrait(spr, cls) {
  const uri = (typeof ASSETS !== 'undefined' && ASSETS.char && ASSETS.char[spr]) ? ASSETS.char[spr] : '';
  /* 걷기 시트(ws_/wp_, 192×216 = 4×4컷)는 첫 프레임(정면)만 잘라 보여준다 */
  const sheet = /^(ws_|wp_)/.test(spr || '');
  if (sheet) {
    return '<div class="m6por sheet ' + (cls || '') + '" style="background-image:url(\'' + uri + '\')"></div>';
  }
  return '<div class="m6por ' + (cls || '') + '"><img src="' + uri + '" alt=""></div>';
}
function m6CompRowHTML(c) {
  const hired = m6CompHired(c.id), aboard = m6CompAboard(c.id);
  const gi = m6GuildInfo(c.guild);
  const spDone = c.sp ? m6SpecialState(c.id) : '';
  let badge = '';
  if (c.sp) {
    if (spDone === 'done' || hired) badge = '<span class="m6spbadge on">' + T('★ 특별의뢰 합류', '★ Joined by commission') + '</span>';
    else if (spDone === 'active' || spDone === 'ready') badge = '<span class="m6spbadge act">' + T('★ 특별의뢰 진행 중', '★ Commission in progress') + '</span>';
    else badge = '<span class="m6spbadge">' + T('★ 특별의뢰로 계약금 없이 합류', '★ Joins free via special commission') + '</span>';
  }
  return '<div class="m6item' + (hired ? ' owned' : '') + '">' +
    m6Portrait(c.spr) +
    '<div class="m6main">' +
      '<div class="m6nm">' + T(c.name, c.en) + '<span class="m6tag">' + T(c.role, c.roleEn) + '</span>' + badge + '</div>' +
      '<div class="m6st">' + T(gi.ko + ' 길드', gi.en + ' guild') + ' · ' + T(c.statLabel, c.statEn) + ' <b>' + c.stat + '</b> · ' + T('급여', 'wage') + ' ' + c.wage + ' G/' + T('일', 'day') + '</div>' +
      '<div class="m6perk">' + T(c.perk, c.perkEn) + '</div>' +
    '</div>' +
    '<div class="m6side">' +
      (hired
        ? '<button class="m6go' + (aboard ? ' on' : '') + '" data-crew="' + c.id + '">' + (aboard ? T('탑승 중', 'Aboard') : T('대기', 'Waiting')) + '</button>'
        : '<div class="m6fee">' + T('계약금', 'fee') + '<b>' + num(c.fee) + ' G</b></div><button class="m6go" data-hire="' + c.id + '">' + T('영입', 'Hire') + '</button>') +
    '</div>' +
  '</div>';
}
function m6GuildCrewHTML(gp) {
  gp = gp || m6GuildPort();
  const cap = m6AboardCap(), cnt = m6AboardCount();
  let h = '<div class="m6note">' + T('계약금은 역할·능력치에 따라 다릅니다. 탑승 중인 동료는 하루 유지비가 들고, 그 효과가 항해·교역·수리·포격에 그대로 반영됩니다. 현재 탑승 정원 ' + cnt + '/' + cap + '명 (함대 ' + m6FleetSize() + '척 · 1척당 1명, 최대 5명).',
    'Fees follow each officer’s craft and skill. Those aboard draw daily upkeep, and their effects feed straight into sailing, trade, repairs and gunnery. Berths now ' + cnt + '/' + cap + ' (fleet ' + m6FleetSize() + ' · one per ship, max 5).') + '</div>';
  /* 1.1.19 — 스토리 모드의 마틴 홀은 1-8 에서 합류하는 호크 가문의 항해사다. 길드 동료 목록에 '영입'으로 다시 내보내지 않는다.
     (옛 저장에서 이미 길드로 영입한 경우에만 행을 남겨 탑승/대기 전환을 유지) */
  const _storyMode = !(typeof S !== 'undefined' && S && S.gameMode === 'free');
  const _hideMartin = (c) => _storyMode && c.id === 'martin' && !m6CompHired('martin');
  const here = M6_COMPS.filter(c => c.guild === gp && !_hideMartin(c));
  const away = M6_COMPS.filter(c => c.guild !== gp && !_hideMartin(c));
  if (_storyMode && typeof m9MartinAboard === 'function' && m9MartinAboard()) {
    h += '<div class="m6note">' + T('마틴 홀은 호크 가문의 일등항해사로 이미 함께 항해 중입니다.', 'Martin Hall already sails with you as first mate of the Hawk line.') + '</div>';
  }
  if (here.length) {
    h += '<div class="m6sec">' + T('이 길드의 동료', 'Officers at this guild') + '</div>';
    for (const c of here) h += m6CompRowHTML(c);
  } else {
    h += '<div class="m6note">' + T('이 항구 길드에는 상주 동료가 없습니다. 동료는 아래 다른 항구 길드에서 만날 수 있습니다.',
      'No officers are stationed at this guild. Meet them at the other guilds listed below.') + '</div>';
  }
  if (away.length) {
    h += '<div class="m6sec">' + T('다른 항구 길드의 동료 (' + away.length + '명)', 'Officers at other guilds (' + away.length + ')') + '</div>';
    for (const c of away) {
      const gi = m6GuildInfo(c.guild);
      const hired = m6CompHired(c.id);
      h += '<div class="m6item away' + (hired ? ' owned' : '') + '">' +
        '<div class="m6main">' +
          '<div class="m6nm">' + T(c.name, c.en) + '<span class="m6tag">' + T(c.role, c.roleEn) + '</span></div>' +
          '<div class="m6st">' + T('📍 ' + gi.ko + ' 길드', '📍 ' + gi.en + ' guild') + (hired ? T(' · 영입 완료', ' · hired') : '') + '</div>' +
          '<div class="m6perk">' + T(c.perk, c.perkEn) + '</div>' +
        '</div>' +
      '</div>';
    }
  }
  return h;
}
function m6GuildQuestHTML(gp) {
  gp = gp || m6GuildPort();
  const act = S.guild.active;
  const actLive = !!(act && act.state !== 'done');
  let h = '';
  /* ── 1컷 특별의뢰 (이 권역의 특수 동료 합류 사건) ── */
  const spKey = M6_SPECIAL_BY_PORT[gp] || '';
  if (spKey && M6_SPECIAL[spKey]) {
    const sp = M6_SPECIAL[spKey], c = M6_COMP_BY_ID[sp.comp];
    const st = m6SpecialState(spKey);
    if (st === 'done') {
      h += '<div class="m6note">' + T('★ 특별의뢰 완료 — ' + c.name + m6Josa(c.name, '이', '가') + ' 합류했습니다.', '★ Special commission complete — ' + c.en + ' has joined.') + '</div>';
    } else if (actLive && act.sp === spKey) {
      const done = act.state === 'ready';
      h += '<div class="m6quest act sp">' +
        '<div class="m6qhead"><span class="m6qtype">' + T('★ 특별의뢰 · ' + c.name + ' 합류 사건', '★ Special commission · ' + c.en) + '</span>' +
        '<span class="m6qstate ' + (done ? 'ok' : '') + '">' + (done ? T('조건 달성', 'Ready') : T('진행 중', 'In progress')) + '</span></div>' +
        '<div class="m6qtext"><b>' + T(sp.title.ko, sp.title.en) + '</b> — ' + m6QuestText(act) + '</div>' +
        '<div class="m6qecon"><span>' + T('보상', 'Reward') + ' <b>' + num(sp.reward || 0) + ' G · ' + T('명성 +' + (sp.fame || 10), 'fame +' + (sp.fame || 10)) + ' · ' + T(c.name + ' 합류', c.en + ' joins') + '</b></span></div>' +
        '<div class="m6qbtns">' +
          (done ? '<button class="m6go on" data-report="1">' + T('길드에 보고', 'Report') + '</button>' : '') +
          '<button class="m6go" data-abandon="1">' + T('의뢰 포기', 'Abandon') + '</button>' +
        '</div></div>';
    } else {
      h += '<div class="m6quest sp">' +
        '<div class="m6qhead"><span class="m6qtype">' + T('★ 특별의뢰 · ' + c.name + ' 합류 사건', '★ Special commission · ' + c.en) + '</span>' +
        '<span class="m6qstate">' + T('1컷 사건', 'One deed') + '</span></div>' +
        '<div class="m6qgold" style="margin:calc(var(--u)*3) 0">' + T('보상 — ' + c.name + ' 합류 · ' + num(sp.reward || 0) + ' G · 명성 +' + (sp.fame || 10), 'Reward — ' + c.en + ' joins · ' + num(sp.reward || 0) + ' G · fame +' + (sp.fame || 10)) + '</div>' +
        '<div class="m6qtext"><b>' + T(sp.title.ko, sp.title.en) + '</b> — ' + T(sp.intro[1].ko, sp.intro[1].en) + '</div>' +
        '<div class="m6qstory">' + T('한 번의 결정적 사건: ' + sp.cond.ko + '. 해결하고 이 길드로 돌아와 보고하면 ' + c.name + m6Josa(c.name, '이', '가') + ' 계약금 없이 합류합니다.',
          'One decisive deed: ' + sp.cond.en + '. Settle it, report back here, and ' + c.en + ' (' + c.roleEn + ') joins without a fee.') + '</div>' +
        '<div class="m6qbtns"><button class="m6go' + (actLive ? ' dis' : '') + '" data-spaccept="' + spKey + '">' + T('수락하고 이야기 듣기', 'Accept and hear them out') + '</button></div>' +
      '</div>';
    }
  }
  /* ── 수락 중인 일반 의뢰 ── */
  if (actLive && !act.sp) {
    const done = act.state === 'ready';
    const tp = M6_QUEST_TYPES[act.type] || M6_QUEST_TYPES.haul;
    h += '<div class="m6quest act">' +
      '<div class="m6qhead"><span class="m6qtype">' + T(tp.ko, tp.en) + '</span>' +
      '<span class="m6qstate ' + (done ? 'ok' : '') + '">' + (done ? T('조건 달성', 'Ready') : T('진행 중', 'In progress')) + '</span></div>' +
      (act.story ? '<div class="m6quote">“' + T(act.story.quote.ko, act.story.quote.en) + '” — ' + T(act.story.who.ko, act.story.who.en) + '</div>' : '') +
      '<div class="m6qtext">' + m6QuestText(act) + '</div>' +
      '<div class="m6qecon"><span>' + T('보상', 'Reward') + ' <b>' + num(act.reward) + ' G</b></span><span>' + T('명성', 'Fame') + ' <b>+' + tp.fame + '</b></span></div>' +
      '<div class="m6qbtns">' +
        (done ? '<button class="m6go on" data-report="1">' + T('길드에 보고', 'Report') + '</button>' : '') +
        '<button class="m6go" data-abandon="1">' + T('의뢰 포기', 'Abandon') + '</button>' +
      '</div></div>';
  }
  h += '<div class="m6note">' + T('의뢰는 하루마다 새로 붙습니다 — 항구마다 사연과 목적지가 다릅니다. 수락은 한 건만 — 조건을 채우면 길드로 돌아와 보고하세요.',
    'Fresh notices are posted each day — each port has its own stories and destinations. Hold one contract at a time; once the terms are met, report back here.') + '</div>';
  for (const o of S.guild.offers) {
    const tp = M6_QUEST_TYPES[o.type];
    const mine = act && act.id === o.id && act.state !== 'done';
    h += '<div class="m6quest' + (mine ? ' mine' : '') + '">' +
      '<div class="m6qhead"><span class="m6qtype">' + T(tp.ko, tp.en) + '</span>' +
      '<span class="m6qgold">' + num(o.reward) + ' G · ' + T('명성', 'fame') + ' +' + tp.fame + '</span></div>' +
      (o.story ? '<div class="m6quote">“' + T(o.story.quote.ko, o.story.quote.en) + '” — ' + T(o.story.who.ko, o.story.who.en) + '</div>' : '') +
      (o.story ? '<div class="m6qstory">' + T(o.story.tale.ko, o.story.tale.en) + '</div>' : '') +
      '<div class="m6qtext">' + m6QuestText(o) + '</div>' +
      '<div class="m6qbtns">' + (mine ? '<span class="m6qstate">' + T('수락함', 'Accepted') + '</span>'
        : '<button class="m6go' + (actLive ? ' dis' : '') + '" data-accept="' + o.id + '">' + T('수락', 'Accept') + '</button>') + '</div>' +
    '</div>';
  }
  return h;
}
function m6GuildChartHTML() {
  return '<div class="m6note">' + T('지역 해도와 현상수배 수배서는 길드 접수대에서 삽니다.', 'Regional charts and wanted posters are sold at the guild desk.') + '</div>' +
    '<div class="m6item"><div class="m6main"><div class="m6nm">' + T('도버 해협 해도', 'Dover Strait chart') + '</div>' +
    '<div class="m6st">' + T('런던~플리머스 항로 표시', 'Marks the London–Plymouth run') + '</div></div>' +
    '<div class="m6side"><div class="m6fee">' + T('값', 'price') + '<b>800 G</b></div><button class="m6go" data-chart="dover">' + T('구입', 'Buy') + '</button></div></div>' +
    '<div class="m6item"><div class="m6main"><div class="m6nm">' + T('북해 해도', 'North Sea chart') + '</div>' +
    '<div class="m6st">' + T('북방 항로 표시', 'Marks the northern routes') + '</div></div>' +
    '<div class="m6side"><div class="m6fee">' + T('값', 'price') + '<b>2,000 G</b></div><button class="m6go" data-chart="north">' + T('구입', 'Buy') + '</button></div></div>' +
    '<div class="m6item"><div class="m6main"><div class="m6nm">' + T('현상수배 수배서', 'Wanted posters') + '</div>' +
    '<div class="m6st">' + T('수배 해적 5명 · 현상금', 'Five outlaws · bounty') + '</div></div>' +
    '<div class="m6side"><button class="m6go" data-poster="1">' + T('보기', 'Open') + '</button></div></div>';
}
function wireGuild() {
  const q = sel => document.querySelectorAll('#modalBody ' + sel);
  q('[data-hire]').forEach(el => el.onclick = () => m6Hire(el.dataset.hire));
  q('[data-crew]').forEach(el => el.onclick = () => m6ToggleAboard(el.dataset.crew));
  q('[data-accept]').forEach(el => el.onclick = () => m6QuestAccept(el.dataset.accept));
  q('[data-spaccept]').forEach(el => el.onclick = () => m6SpecialTalk(el.dataset.spaccept));
  q('[data-report]').forEach(el => el.onclick = () => m6QuestReport());
  q('[data-abandon]').forEach(el => el.onclick = () => { S.guild.active = null; toast(T('의뢰를 포기했습니다', 'Contract abandoned')); m6GuildOpen('quest'); });
  q('[data-chart]').forEach(el => el.onclick = () => {
    const cost = el.dataset.chart === 'dover' ? 800 : 2000;
    if (S.gold < cost) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
    S.gold -= cost; S.chart = el.dataset.chart; syncHUD();
    toast(T('해도를 손에 넣었습니다', 'Chart acquired')); m6GuildOpen('chart');
  });
  q('[data-poster]').forEach(el => el.onclick = () => { if (typeof openBountyBoard === 'function') openBountyBoard(); });
}
function m6Hire(id) {
  m6Ensure();
  const c = M6_COMP_BY_ID[id];
  if (!c || m6CompHired(id)) return;
  if (S.gold < c.fee) { toast(T('계약금이 모자랍니다 — ' + num(c.fee) + ' G', 'Not enough gold — fee ' + num(c.fee) + ' G')); return; }
  S.gold -= c.fee;
  S.crewList.push(id);
  const room = m6AboardFree() > 0;
  S.crewAboard[id] = room;
  syncHUD();
  toast(room ? T(c.name + ' 영입 — 계약금 ' + num(c.fee) + ' G · 탑승', c.en + ' hired — fee ' + num(c.fee) + ' G, aboard')
             : T(c.name + ' 영입 — 계약금 ' + num(c.fee) + ' G · 탑승 정원이 가득 차 대기', c.en + ' hired — fee ' + num(c.fee) + ' G, waiting (berths full)'), 2600);
  m6GuildOpen('crew');
}
function m6ToggleAboard(id) {
  m6Ensure();
  const c = M6_COMP_BY_ID[id];
  if (!c) return;
  if (!S.crewAboard[id] && m6AboardCount() >= m6AboardCap()) {
    toast(T('탑승 정원이 가득 찼습니다 (' + m6AboardCount() + '/' + m6AboardCap() + '명) — 함대에 배를 편성하면 정원이 늘어납니다',
      'No free berth (' + m6AboardCount() + '/' + m6AboardCap() + ') — add a ship to the fleet for another berth'), 2800);
    return;
  }
  S.crewAboard[id] = !S.crewAboard[id];
  toast(S.crewAboard[id] ? T(c.name + ' 탑승 (' + m6AboardCount() + '/' + m6AboardCap() + ')', c.en + ' aboard (' + m6AboardCount() + '/' + m6AboardCap() + ')')
                         : T(c.name + ' 대기', c.en + ' waiting'));
  m6GuildOpen('crew');
}
function m6QuestAccept(id) {
  m6Ensure();
  if (S.guild.active && S.guild.active.state !== 'done') { toast(T('이미 수락한 의뢰가 있습니다', 'You already hold a contract')); return; }
  const o = S.guild.offers.find(x => x.id === id);
  if (!o) return;
  o.state = 'active'; o.prog = 0; o.arrived = false;
  S.guild.active = o;
  toast(T('의뢰를 수락했습니다 — ' + m6QuestText(o), 'Contract accepted — ' + m6QuestText(o)), 3000);
  m6GuildOpen('quest');
}
/* 1컷 특별의뢰 — 기존 초상화 대화창으로 짧은 대화 → 수락 */
function m6SpecialTalk(key) {
  m6Ensure();
  const sp = M6_SPECIAL[key], c = M6_COMP_BY_ID[sp && sp.comp];
  if (!sp || !c) return;
  if (m6GuildPort() !== sp.port) { toast(T('이 길드의 특별의뢰가 아닙니다', 'That commission belongs to another guild'), 2200); return; }
  const st = m6SpecialState(key);
  if (st === 'done') { toast(T('이미 완료한 특별의뢰입니다', 'Already completed')); return; }
  if (S.guild.active && S.guild.active.state !== 'done') { toast(T('이미 수락한 의뢰가 있습니다 — 먼저 그것을 마치세요', 'You already hold a contract — finish it first'), 2600); return; }
  const gi = m6GuildInfo(sp.port);
  const nm = T(c.name, c.en), rl = T(c.role + ' · ' + gi.ko + ' 길드', c.roleEn + ' · ' + gi.en + ' guild');
  closeSheet();
  say(nm, T(sp.intro[0].ko, sp.intro[0].en), [
    { label: T('계속 듣는다', 'Listen on'), icon: 'compass', fn: () => {
        say(nm, T(sp.intro[1].ko, sp.intro[1].en), [
          { label: T(sp.accept.ko, sp.accept.en), icon: 'compass', fn: () => { closeDialog(); m6SpecialAccept(key); } },
          { label: T('나중에 다시 오겠다', 'Not yet — I will return'), icon: null, fn: () => { closeDialog(); m6GuildOpen('quest'); } }
        ], rl);
    } },
    { label: T('나중에 다시 오겠다', 'Not yet — I will return'), icon: null, fn: () => { closeDialog(); m6GuildOpen('quest'); } }
  ], rl);
}
function m6SpecialAccept(key) {
  m6Ensure();
  const sp = M6_SPECIAL[key], c = M6_COMP_BY_ID[sp && sp.comp];
  if (!sp || !c) return;
  if (m6GuildPort() !== sp.port) { toast(T('이 길드의 특별의뢰가 아닙니다', 'That commission belongs to another guild'), 2200); return; }
  if (m6SpecialState(key) === 'done') { toast(T('이미 완료한 특별의뢰입니다', 'Already completed')); return; }
  if (S.guild.active && S.guild.active.state !== 'done' && S.guild.active.sp !== key) { toast(T('이미 수락한 의뢰가 있습니다 — 그것을 마치고 오세요', 'You already hold a contract — finish it first'), 2600); return; }
  const act = { id: 'sp-' + key, type: 'special', sp: key, kind: sp.kind, dest: sp.dest || 'sea', hull: sp.hull || 0,
    state: 'active', day: m6DayOrd(), port: sp.port, region: m6GuildRegion(sp.port), reward: sp.reward || 0, fame: sp.fame || 10, kills: 1, prog: 0 };
  S.guild.active = act;
  toast(T('특별의뢰 수락 — ' + m6QuestText(act), 'Special commission accepted — ' + m6QuestText(act)), 3200);
  m6GuildOpen('quest');
}
function m6SpecialReport(o) {
  const sp = M6_SPECIAL[o.sp], c = M6_COMP_BY_ID[sp.comp];
  S.guild.sp = S.guild.sp || {};
  S.guild.sp[o.sp] = 1;
  S.guild.done = (S.guild.done || 0) + 1;
  S.guild.active = null;
  S.gold = (S.gold || 0) + (sp.reward || 0); try { if (typeof goldWhy === 'function') goldWhy('길드 특별의뢰 보상', 'special commission reward'); } catch (e) { }
  m6AddFame(sp.fame || 10);
  let joined = false, refunded = 0;
  if (!m6CompHired(c.id)) {
    S.crewList.push(c.id);
    if (m6AboardFree() > 0) { S.crewAboard[c.id] = true; } else { S.crewAboard[c.id] = false; }
    joined = true;
  } else {
    refunded = Math.round(c.fee * 0.5);
    S.gold += refunded; try { if (typeof goldWhy === 'function') goldWhy('길드 계약금 반환', 'guild refund'); } catch (e) { }
  }
  syncHUD();
  const gi = m6GuildInfo(sp.port);
  const nm = T(c.name, c.en), rl = T(c.role + ' · ' + gi.ko + ' 길드', c.roleEn + ' · ' + gi.en + ' guild');
  const aboard = !!S.crewAboard[c.id];
  const tail = joined
    ? (aboard ? T('탑승했다.', ' aboard.') : T('탑승 정원이 가득 차 대기 중이다 — 길드 「동료」 탭에서 태울 수 있다.', ' waiting — berths are full. Swap officers from the guild crew tab.'))
    : T('우대 계약으로 계약금 ' + num(refunded) + ' G를 돌려받았다.', 'preferential contract: ' + num(refunded) + ' G of the fee refunded.');
  closeSheet();
  say(nm, T(sp.thanks.ko, sp.thanks.en), [
    { label: T('함께 항해하자 — 동료 탭 보기', 'Sail with me — open the crew tab'), icon: 'compass', fn: () => { closeDialog(); m6GuildOpen('crew'); } },
    { label: T('닫기', 'Close'), icon: null, fn: () => { closeDialog(); m6GuildOpen('crew'); } }
  ], rl);
  toast(T('특별의뢰 완료 — ' + nm + (joined ? ' 합류' : ' 우대 계약') + ' · ' + num(sp.reward || 0) + ' G · 명성 +' + (sp.fame || 10) + ' · ' + tail,
    'Special commission complete — ' + c.en + ' · ' + num(sp.reward || 0) + ' G · fame +' + (sp.fame || 10) + ' · ' + tail), 3800);
}
function m6QuestReport() {
  m6Ensure();
  const o = S.guild.active;
  if (!o || o.state !== 'ready') { toast(T('아직 조건을 채우지 못했습니다', 'The terms are not met yet')); return; }
  if (o.type === 'special' && o.sp) { m6SpecialReport(o); return; }
  const tp = M6_QUEST_TYPES[o.type];
  S.gold += o.reward; try { if (typeof goldWhy === 'function') goldWhy('길드 의뢰 보상', 'guild commission reward'); } catch (e) { }
  m6AddFame(tp.fame);
  m6AddRoyal(o.type === 'raid' ? 3 : 2);
  if (o.type === 'haul') {
    /* 운송품을 길드에 넘긴다 */
    const c = S.cargo && S.cargo[o.good];
    if (c) { c.qty = Math.max(0, c.qty - o.qty); if (c.qty <= 0) delete S.cargo[o.good]; }
  }
  S.guild.done = (S.guild.done || 0) + 1;
  S.guild.active = null;
  S.guild.offers = S.guild.offers.filter(x => x.id !== o.id);
  syncHUD();
  const thanks = o.story && o.story.who ? T(o.story.who.ko + ': “고맙습니다, 선장.” ', o.story.who.en + ': “Thank you, Captain.” ') : '';
  toast(thanks + T('의뢰 완료 — ' + num(o.reward) + ' G · 명성 +' + tp.fame + ' · 왕실 평판 +2', 'Contract done — ' + num(o.reward) + ' G · fame +' + tp.fame + ' · royal +2'), 3200);
  m6GuildOpen('quest');
}
