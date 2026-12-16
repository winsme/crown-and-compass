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

/* ---------------- 동료 데이터 ---------------- */
/* eff 키: speed(항해 속도) · trade(교역 수수료) · sell(매도가) · repair(수리비)
          · gun(포격 명중) · board(백병전) · crew(백병전 선원 손실) */
const M6_COMPS = [
  { id: 'martin', name: '마틴 홀', en: 'Martin Hall', role: '일등항해사', roleEn: 'First mate',
    stat: 42, statLabel: '항해', statEn: 'Navigation', fee: 480, wage: 20, spr: 'npc_commissioner',
    eff: { speed: 0.07 }, perk: '항해 속도 +7% · 폭풍 1일 전 예보', perkEn: '+7% sailing speed · storm warning',
    price: '런던 길드' },
  { id: 'beatrice', name: '베아트리스 콜', en: 'Beatrice Cole', role: '회계사', roleEn: 'Quartermaster',
    stat: 58, statLabel: '상술', statEn: 'Commerce', fee: 560, wage: 24, spr: 'npc_fortune',
    eff: { trade: 0.012, sell: 0.02 }, perk: '교역 수수료 -1.2%p · 매도가 +2%', perkEn: '−1.2%p trade fee · +2% sale price',
    price: '런던 길드' },
  { id: 'wangfu', name: '왕푸', en: 'Wang Fu', role: '조선공', roleEn: 'Shipwright',
    stat: 52, statLabel: '수리', statEn: 'Repair', fee: 420, wage: 18, spr: 'npc_shipwright',
    eff: { repair: 0.12 }, perk: '수리비 -12% · 응급 방수', perkEn: '−12% repair cost · emergency patching',
    price: '런던 길드' },
  { id: 'tom', name: '톰 배럿', en: 'Tom Barrett', role: '포술장', roleEn: 'Master gunner',
    stat: 60, statLabel: '포술', statEn: 'Gunnery', fee: 650, wage: 30, spr: 'ws_sailor',
    eff: { gun: 0.06 }, perk: '포격 명중 +6% · 포문 정비', perkEn: '+6% gunnery accuracy · gun drill',
    price: '런던 길드' },
  { id: 'hale', name: '에드먼드 헤일', en: 'Edmund Hale', role: '외과의', roleEn: 'Surgeon',
    stat: 44, statLabel: '의술', statEn: 'Surgery', fee: 320, wage: 16, spr: 'npc_tailor',
    eff: { crew: 0.30 }, perk: '백병전 선원 손실 -30% · 질병 억제', perkEn: '−30% boarding crew losses',
    price: '런던 길드' },
  { id: 'jack', name: '잭 오스본', en: 'Jack Osborn', role: '갑판장', roleEn: 'Boatswain',
    stat: 36, statLabel: '통솔', statEn: 'Command', fee: 120, wage: 8, spr: 'npc_chandlery',
    eff: { board: 0.08 }, perk: '백병전 +8% · 갑판 사기', perkEn: '+8% boarding · deck morale',
    price: '런던 길드' },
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
      toast(T('유지비를 주지 못해 ' + worst.name + '이(가) 배를 떠났습니다', worst.en + ' left: upkeep unpaid'), 3200);
    } catch (e) { }
  }
}

/* ---------------- 길드 의뢰 ---------------- */
const M6_QUEST_TYPES = {
  haul: { ko: '운송', en: 'Haul', icon: 'chest', reward: 520, fame: 3, gift: 'wool' },
  escort: { ko: '호위', en: 'Escort', icon: 'compass', reward: 640, fame: 4, gift: null },
  raid: { ko: '소탕', en: 'Raid', icon: 'swords', reward: 1200, fame: 8, gift: null },
};
const M6_QUEST_DESTS = [
  { id: 'plymouth', ko: '플리머스', en: 'Plymouth' },
  { id: 'lisbon', ko: '리스본', en: 'Lisbon' },
  { id: 'unknown', ko: '미지의 항구', en: 'the unknown harbour' },
  { id: 'cove', ko: '해적 은신처 바깥', en: 'the pirate cove' },
  { id: 'london', ko: '런던', en: 'London' },
];

function m6PortName(id) {
  const d = M6_QUEST_DESTS.find(x => x.id === id);
  return d ? d.ko : id;
}
function m6PortNameEn(id) {
  const d = M6_QUEST_DESTS.find(x => x.id === id);
  return d ? d.en : id;
}
function m6QuestGoodName(gid) {
  if (typeof trGoodName === 'function' && typeof trGood === 'function') {
    const g = trGood(gid);
    if (g) return trGoodName(g);
  }
  return gid === 'wool' ? T('모직물', 'wool') : gid;
}

/* 날짜 시드 → 그날의 의뢰 3건 (하루가 바뀌면 새로 뜬다) */
function m6GuildRefresh(force) {
  m6Ensure();
  const today = m6DayOrd();
  if (!force && S.guild.day === today && S.guild.offers.length === 3) return;
  let seed = (today * 1103515245 + 12345) & 0x7fffffff;
  const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const types = ['haul', 'escort', 'raid'];
  const offers = [];
  for (const tp of types) {
    const cand = M6_QUEST_DESTS.filter(d => d.id !== 'london');
    const dest = cand[Math.floor(rnd() * cand.length)];
    const o = { id: tp + '-' + today, type: tp, dest: dest.id, state: 'offer', day: today };
    if (tp === 'haul') {
      o.good = 'wool'; o.qty = 4 + Math.floor(rnd() * 5) * 2;         /* 4·6·8·10·12필 */
      o.reward = 420 + o.qty * 18 + Math.floor(rnd() * 60);
    } else if (tp === 'escort') {
      o.hull = 60;
      o.reward = 560 + Math.floor(rnd() * 180);
    } else {
      o.kills = 1;
      o.reward = 1000 + Math.floor(rnd() * 360);
    }
    o.prog = 0;
    offers.push(o);
  }
  S.guild.day = today; S.guild.offers = offers;
  if (S.guild.active) {
    /* 기한이 지난 의뢰는 자동 실패 */
    if (S.guild.active.day != null && today - S.guild.active.day > 4 && S.guild.active.state !== 'done') {
      S.guild.active = null;
    }
  }
}
function m6QuestActive() { m6Ensure(); return S.guild.active; }
function m6QuestText(o) {
  if (!o) return '';
  if (o.type === 'haul') {
    return T(m6QuestGoodName(o.good) + ' ' + o.qty + '필을 싣고 ' + m6PortName(o.dest) + '에 도착',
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
  if (o.type === 'haul') {
    const c = S.cargo && S.cargo[o.good] ? S.cargo[o.good].qty : 0;
    o.arrived = true;
    o.prog = Math.min(1, c >= o.qty ? 1 : c / o.qty);
    if (c >= o.qty) { o.state = 'ready'; toast(T('의뢰 조건 달성 — 런던 길드에 보고하세요', 'Contract met — report at the London guild'), 2600); }
    else toast(T('짐이 모자랍니다 — ' + m6QuestGoodName(o.good) + ' ' + o.qty + '필 필요', 'Cargo short — ' + o.qty + ' ' + m6QuestGoodName(o.good) + ' needed'), 2600);
  } else if (o.type === 'escort') {
    const frac = Math.round((S.hull / (S.hullMax || 520)) * 100);
    o.arrived = true;
    o.prog = frac >= o.hull ? 1 : 0;
    if (frac >= o.hull) { o.state = 'ready'; toast(T('호위 완료 — 런던 길드에 보고하세요', 'Escort complete — report at the London guild'), 2600); }
    else toast(T('선체가 너무 상했습니다 (' + frac + '%) — 호위 실패', 'Hull too damaged (' + frac + '%) — escort failed'), 2600);
  }
}
/* 해전 승리 시 — 소탕 의뢰 */
function m6OnBattleWon(def, mode) {
  m6Ensure();
  const o = S.guild.active;
  if (o && o.type === 'raid' && o.state !== 'done') {
    o.prog = Math.min(1, (o.prog || 0) + 1);
    if (o.prog >= (o.kills || 1)) { o.state = 'ready'; toast(T('소탕 완료 — 런던 길드에 보고하세요', 'Raid complete — report at the London guild'), 2600); }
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
  const friendly = def.kind === 'merchant' || def.kind === 'patrol';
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
  if (def.kind !== 'merchant' && def.kind !== 'patrol') return;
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
function m6SpeedBonus() { return m6CompBonus('speed'); }
function m6TradeFeeCut() { return m6CompBonus('trade'); }
function m6SellBonus() { return m6CompBonus('sell'); }
function m6RepairCost(base) {
  const cut = clamp(m6CompBonus('repair'), 0, 0.5);
  let v = Math.round(base * (1 - cut));
  if ((S.titleIdx || 0) >= 1) v = Math.round(v * 0.9);   /* 종사 — 조선공 우대 */
  return Math.max(1, v);
}
function m6GunBonus() { return m6CompBonus('gun'); }
function m6BoardBonus() { return m6CompBonus('board'); }
function m6CrewLossMul() { return Math.max(0.4, 1 - m6CompBonus('crew')); }
function m6CustomsFactor() { return (S.titleIdx || 0) >= 1 ? 0.5 : 1; }   /* 종사 — 통행세 절반 */

/* =========================================================================
   모험가 길드 — 시트 UI
   ========================================================================= */
function m6GuildOpen(tab) {
  m6Ensure();
  m6GuildRefresh(false);
  const t = tab || 'crew';
  const b = $('#modalBody');
  const right = T('의뢰 ' + S.guild.offers.length + '건 · 명성 ' + num(m6Fame()),
                  S.guild.offers.length + ' contracts · fame ' + num(m6Fame()));
  b.innerHTML =
    '<div class="m6hd"><h3>' + T('모험가 길드', 'Adventurers’ Guild') + '</h3>' +
    '<div class="m6rt">' + right + '</div></div>' +
    '<div class="m6sub">' + T('세인트 폴 성당 곁 · 런던 지부', 'By St Paul’s · the London branch') + '</div>' +
    m6TabBar([{ id: 'crew', ko: '동료 영입', en: 'Officers' },
              { id: 'quest', ko: '의뢰', en: 'Contracts' },
              { id: 'chart', ko: '해도 · 수배', en: 'Charts' }], t) +
    (t === 'crew' ? m6GuildCrewHTML() : t === 'quest' ? m6GuildQuestHTML() : m6GuildChartHTML()) +
    '<div class="m6foot">' + T('탑승 ' + m6AboardCount() + '명 · 하루 유지비 ' + num(m6AboardWage()) + ' G',
      m6AboardCount() + ' aboard · upkeep ' + num(m6AboardWage()) + ' G/day') + '</div>' +
    '<div class="m6btns" id="m6btns"></div>';
  const bb = $('#m6btns');
  m6Btn(bb, T('닫기', 'Close'), () => { closeSheet(); tavernSetActs && (S.mode === 'tavern') && tavernSetActs(); if (S.mode === 'guild') guildActs(); }, 'ghost');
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
function m6GuildCrewHTML() {
  let h = '<div class="m6note">' + T('계약금은 역할·능력치에 따라 다릅니다. 탑승 중인 동료는 하루 유지비가 들고, 그 효과가 항해·교역·수리·포격에 그대로 반영됩니다.',
    'Fees follow each officer’s craft and skill. Those aboard draw daily upkeep, and their effects feed straight into sailing, trade, repairs and gunnery.') + '</div>';
  for (const c of M6_COMPS) {
    const hired = m6CompHired(c.id), aboard = m6CompAboard(c.id);
    h += '<div class="m6item' + (hired ? ' owned' : '') + '">' +
      m6Portrait(c.spr) +
      '<div class="m6main">' +
        '<div class="m6nm">' + T(c.name, c.en) + '<span class="m6tag">' + T(c.role, c.roleEn) + '</span></div>' +
        '<div class="m6st">' + T(c.statLabel, c.statEn) + ' <b>' + c.stat + '</b> · ' + T('급여', 'wage') + ' ' + c.wage + ' G/' + T('일', 'day') + '</div>' +
        '<div class="m6perk">' + T(c.perk, c.perkEn) + '</div>' +
      '</div>' +
      '<div class="m6side">' +
        (hired
          ? '<button class="m6go' + (aboard ? ' on' : '') + '" data-crew="' + c.id + '">' + (aboard ? T('탑승 중', 'Aboard') : T('대기', 'Waiting')) + '</button>'
          : '<div class="m6fee">' + T('계약금', 'fee') + '<b>' + num(c.fee) + ' G</b></div><button class="m6go" data-hire="' + c.id + '">' + T('영입', 'Hire') + '</button>') +
      '</div>' +
    '</div>';
  }
  return h;
}
function m6GuildQuestHTML() {
  const act = S.guild.active;
  let h = '';
  if (act && act.state !== 'done') {
    const done = act.state === 'ready';
    h += '<div class="m6quest act">' +
      '<div class="m6qhead"><span class="m6qtype">' + T(M6_QUEST_TYPES[act.type].ko, M6_QUEST_TYPES[act.type].en) + '</span>' +
      '<span class="m6qstate ' + (done ? 'ok' : '') + '">' + (done ? T('조건 달성', 'Ready') : T('진행 중', 'In progress')) + '</span></div>' +
      '<div class="m6qtext">' + m6QuestText(act) + '</div>' +
      '<div class="m6qecon"><span>' + T('보상', 'Reward') + ' <b>' + num(act.reward) + ' G</b></span><span>' + T('명성', 'Fame') + ' <b>+' + (M6_QUEST_TYPES[act.type].fame) + '</b></span></div>' +
      '<div class="m6qbtns">' +
        (done ? '<button class="m6go on" data-report="1">' + T('길드에 보고', 'Report') + '</button>' : '') +
        '<button class="m6go" data-abandon="1">' + T('의뢰 포기', 'Abandon') + '</button>' +
      '</div></div>';
  }
  h += '<div class="m6note">' + T('의뢰는 하루마다 새로 붙습니다. 수락은 한 건만 — 조건을 채우면 길드로 돌아와 보고하세요.',
    'Fresh notices are posted each day. Hold one contract at a time; once the terms are met, report back here.') + '</div>';
  for (const o of S.guild.offers) {
    const tp = M6_QUEST_TYPES[o.type];
    const mine = act && act.id === o.id && act.state !== 'done';
    h += '<div class="m6quest' + (mine ? ' mine' : '') + '">' +
      '<div class="m6qhead"><span class="m6qtype">' + T(tp.ko, tp.en) + '</span>' +
      '<span class="m6qgold">' + num(o.reward) + ' G · ' + T('명성', 'fame') + ' +' + tp.fame + '</span></div>' +
      '<div class="m6qtext">' + m6QuestText(o) + '</div>' +
      '<div class="m6qbtns">' + (mine ? '<span class="m6qstate">' + T('수락함', 'Accepted') + '</span>'
        : '<button class="m6go' + (act && act.state !== 'done' ? ' dis' : '') + '" data-accept="' + o.id + '">' + T('수락', 'Accept') + '</button>') + '</div>' +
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
  q('[data-report]').forEach(el => el.onclick = () => m6QuestReport());
  q('[data-abandon]').forEach(el => el.onclick = () => { S.guild.active = null; toast(T('의뢰를 포기했습니다', 'Contract abandoned')); m6GuildOpen('quest'); });
  q('[data-chart]').forEach(el => el.onclick = () => {
    const cost = el.dataset.chart === 'dover' ? 800 : 2000;
    if (S.gold < cost) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
    S.gold -= cost; S.chart = el.dataset.chart; syncHUD();
    toast(T('해도를 손애 넣었습니다', 'Chart acquired')); m6GuildOpen('chart');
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
  S.crewAboard[id] = true;
  syncHUD();
  toast(T(c.name + ' 영입 — 계약금 ' + num(c.fee) + ' G · 탑승', c.en + ' hired — fee ' + num(c.fee) + ' G, aboard'), 2400);
  m6GuildOpen('crew');
}
function m6ToggleAboard(id) {
  m6Ensure();
  const c = M6_COMP_BY_ID[id];
  if (!c) return;
  S.crewAboard[id] = !S.crewAboard[id];
  toast(S.crewAboard[id] ? T(c.name + ' 탑승', c.en + ' aboard') : T(c.name + ' 대기', c.en + ' waiting'));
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
function m6QuestReport() {
  m6Ensure();
  const o = S.guild.active;
  if (!o || o.state !== 'ready') { toast(T('아직 조건을 채우지 못했습니다', 'The terms are not met yet')); return; }
  const tp = M6_QUEST_TYPES[o.type];
  S.gold += o.reward;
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
  toast(T('의뢰 완료 — ' + num(o.reward) + ' G · 명성 +' + tp.fame + ' · 왕실 평판 +2', 'Contract done — ' + num(o.reward) + ' G · fame +' + tp.fame + ' · royal +2'), 3200);
  m6GuildOpen('quest');
}
