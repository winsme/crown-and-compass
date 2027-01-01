/* =========================================================================
   50 — M9 1부 「유리 뒤의 바다」 스토리 엔진 · 시작 안내 · 배 조종법 · 세이브
   · 51_m9_script.js 의 25씬을 장소·상황에 맞춰 자동으로 재생한다.
   · 컷신은 게임 화면 위 양피지 상자(화면을 누르면 다음). 진행 중에는 월드가 멈춘다.
   · 튜토리얼은 짧은 단계 배너(건너뛰기 · 다시보기). 저작권 표기는 타이틀·설정·엔딩 3곳.
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

const M9 = {
  started: false, on: false, beat: 0, si: 0, steps: null,
  hero: 'edward', name: null,
  flags: {}, seen: {}, tut: {}, obj: null,
  awaitBattle: null, battleDone: 0,
  dv: null, dvT: null,
  holdUntil: 0, modeT: 0, lastMode: '', ty: null, full: '', typing: false, tutQueue: null,
  cardT: 0, afterTut: '', cur: null, autoSaveAt: 0, lockTap: false,
  needWalk: false, doneWhere: '',  /* 1.0.5 — 씬 종료 직후 같은 자리 자동 연쇄 방지 */
  chainSmooth: false, resumeBeat: -1, resumeSi: 0   /* 1.0.7 — 같은 방 연속 재생 · 씬 도중 이어하기 */
};

const M9_COPY = '© 2026 흑풍동자(wins1983). All rights reserved.';
const M9_SHIP = { ko: '잿빛 바다매', en: 'Ashen Hawk' };

function m9L(o, k) {
  if (!o) return '';
  if (typeof o === 'string') return tr(o);
  return (LANG === 'en' && o.en) ? o.en : (o.ko || '');
}
function m9HeroName() {
  const e = M9.hero === 'evelyn';
  if (LANG === 'en') return e ? 'Evelyn Hawk' : 'Edward Hawk';
  return e ? '에블린 호크' : '에드워드 호크';
}
function m9Tokens(s) {
  if (s == null) return '';
  let wnd = '';
  try { wnd = (typeof windName === 'function') ? windName() : ''; } catch (e) { }
  if (LANG === 'en' && wnd) wnd = wnd.replace(/\s*wind.*$/i, '');      /* 'NE wind 6.2 kn' → 'NE' */
  if (LANG !== 'en' && wnd) wnd = wnd.replace(/(풍)\s*[\d.]+\s*노트.*$/, '$1');  /* '북동풍 6.2노트' → '북동풍' */
  return String(s).replace(/\{hero\}/g, LANG === 'en' ? (M9.hero === 'evelyn' ? 'Evelyn' : 'Edward') : (M9.hero === 'evelyn' ? '에블린' : '에드워드'))
    .replace(/\{ship\}/g, LANG === 'en' ? M9_SHIP.en : M9_SHIP.ko)
    .replace(/\{wind\}/g, wnd || (LANG === 'en' ? 'Fair' : '순풍'))
    /* 2026-12-26 (1.0.7) — 여성 주인공(에블린) 분기: 남매·대명사 호칭 */
    .replace(/\{child\}/g, LANG === 'en' ? (M9.hero === 'evelyn' ? 'daughter' : 'son') : (M9.hero === 'evelyn' ? '딸' : '아들'))
    .replace(/\{he\}/g, LANG === 'en' ? (M9.hero === 'evelyn' ? 'she' : 'he') : (M9.hero === 'evelyn' ? '그녀' : '그'))
    .replace(/\{him\}/g, LANG === 'en' ? (M9.hero === 'evelyn' ? 'her' : 'him') : (M9.hero === 'evelyn' ? '그녀를' : '그를'))
    .replace(/\{his\}/g, LANG === 'en' ? (M9.hero === 'evelyn' ? 'her' : 'his') : (M9.hero === 'evelyn' ? '그녀의' : '그의'))
  /* 2026-12-24(6차) — 「잿빛 바다매」처럼 배 이름·인명의 받침에 맞춰 조사를 고른다 (2026-12-28 1.1.24: 배 이름 교체) */
  .replace(/「([^」]{1,24})」는/g, (m0, nm) => '「' + nm + '」' + m9JosaEun(nm, '는'))
  .replace(/「([^」]{1,24})」은/g, (m0, nm) => '「' + nm + '」' + m9JosaEun(nm, '은'))
  .replace(/「([^」]{1,24})」가/g, (m0, nm) => '「' + nm + '」' + m9JosaEun(nm, '가'))
  .replace(/「([^」]{1,24})」이/g, (m0, nm) => '「' + nm + '」' + m9JosaEun(nm, '이'))
  .replace(/「([^」]{1,24})」를/g, (m0, nm) => '「' + nm + '」' + m9JosaEun(nm, '를'))
  .replace(/「([^」]{1,24})」을/g, (m0, nm) => '「' + nm + '」' + m9JosaEun(nm, '을'))
  /* 1.1.29 (#23) — 짧은 고유명사 따옴표(「검은 닻」·「잿빛 바다매」 등 12자 이하) 안의 공백은
     줄바꿈·페이지 경계로 쓰지 않는다(NBSP). 「검은 / 닻」처럼 이름이 쪼개지지 않는다. */
  .replace(/「([^」]{1,12})」/g, (m0, nm) => '「' + nm.replace(/ /g, '\u00a0') + '」');
}
function m9JosaEun(nm, base) {
  /* base: '은'|'이'|'을' (받침 있을 때) / '는'|'가'|'를' (받침 없을 때) → 받침에 맞는 쪽 */
  if (LANG === 'en') return base;
  const t = String(nm || '').trim(); const ch = t.slice(-1);
  if (!ch) return base;
  const c = ch.charCodeAt(0);
  if (c < 0xAC00 || c > 0xD7A3) return base;
  const hasB = ((c - 0xAC00) % 28) > 0;
  const withB = { '은': '은', '는': '은', '이': '이', '가': '이', '을': '을', '를': '을' }[base];
  const noB = { '은': '는', '는': '는', '이': '가', '가': '가', '을': '를', '를': '를' }[base];
  return hasB ? withB : noB;
}
/* 1.1.29 (#18) — 부 표기·장 번호 통일: 내부 번호(4-1·6-5·Ch7·Ch11·12-1) 대신 «2부 1장» 형식으로만 보여 준다.
   부별 시작 장 번호를 기준으로 장 번호를 다시 센다 (1부 1~3장+후일담 · 2부 4~6장+후일담 · 3부 7~10장+후일담 · 4부 11~12장+후일담). */
const M9_PART_BASE_CH = { 1: 1, 2: 4, 3: 7, 4: 11 };
function m9IsAfterwordScene(s) {
  if (!s) return false;
  try {
    if (s.numKo === '후일담' || s.num === '후일담') return true;
    if (s.afterword) return true;
    const t = m9L(s.title || {}); if (/^후일담|^Afterword/i.test(t)) return true;
  } catch (e) { }
  return false;
}
function m9PartChapterLabel(s) {
  if (!s) return '';
  const part = clamp(s.part || 1, 1, 4);
  if (m9IsAfterwordScene(s)) return part + T('부 후일담', ' Afterword');
  const base = M9_PART_BASE_CH[part] || 1;
  const ch = (s.ch != null) ? s.ch : base;
  const n = Math.max(1, ch - base + 1);
  return part + T('부 ' + n + '장', ' Part · Ch.' + n);
}
function m9ChapterTitle(part, ch) {
  part = clamp(part || 1, 1, 4);
  const base = M9_PART_BASE_CH[part] || 1;
  const n = Math.max(1, (ch || base) - base + 1);
  const raw = (typeof P2_CHNAME !== 'undefined' && part === 2 && P2_CHNAME[ch]) ? P2_CHNAME[ch]
    : (typeof P3_CHNAME !== 'undefined' && part === 3 && P3_CHNAME[ch]) ? P3_CHNAME[ch]
    : (typeof P4_CHNAME !== 'undefined' && part === 4 && P4_CHNAME[ch]) ? P4_CHNAME[ch]
    : (part === 1 && typeof M9_CHNAME !== 'undefined' && M9_CHNAME[ch]) ? M9_CHNAME[ch] : null;
  const rawTxt = raw ? m9L(raw) : '';
  const isAfter = /후일담|Afterword/i.test(rawTxt);
  const nm = rawTxt.replace(/^Ch\s*\d+\s*[·:：-]?\s*/i, '').replace(/^후일담\s*[·:：-]?\s*/, '').replace(/^Afterword\s*[·:：-]?\s*/i, '').trim();
  const head = isAfter ? (part + T('부 후일담', ' Afterword')) : (part + T('부 ' + n + '장', ' Part · Ch.' + n));
  return head + (nm ? ' · ' + nm : '');
}
function m9SceneNum(sc) {
  if (!sc) return '';
  if (sc.part || sc.ch != null) return m9PartChapterLabel(sc);
  const n = sc.num || sc.id;
  return n === '후일담' ? T('후일담', 'Afterword') : '';
}
/* 장면 제목 앞의 내부 번호(6-5 · / Ch7 · / 12-1 ·)를 «2부 1장 ·» 으로 바꿔 준다 */
function m9NumUnify(txt) {
  const s = String(txt == null ? '' : txt);
  let sc = null;
  try { sc = (typeof M9 !== 'undefined' && M9) ? m9Scene(M9.beat) : null; } catch (e) { }
  if (!sc) return s;
  const m = /^\s*(?:Ch\s*\d+|\d+-\d+|후일담(?:\s*\d+)?)\s*(?:[·.\-:：]\s*)?(.*)$/.exec(s);
  if (!m) return s;
  const lab = m9PartChapterLabel(sc);
  const rest = (m[1] || '').trim();
  return lab + (rest ? ' · ' + rest : '');
}
function m9Scenes() { return window.M9_SCENES || []; }
function m9Scene(i) { return m9Scenes()[i] || null; }

/* ---------------- 지금 있는 곳 ---------------- */
/* 런던 실내(광역 런던 15_london + 20_rooms + 26_rooms_v3 + 27_london_shops) 모드 — 세이브 복원·항구 판정 공용 */
const M9_LONDON_MODES = { port: 1, tavern: 1, throne: 1, trade: 1, shipyard: 1, inn: 1, guild: 1, temple: 1,
  bank: 1, customs: 1, insurance: 1, exchange: 1, letter: 1, blackmarket: 1, coffeehouse: 1, tailor: 1, chandlery: 1 };
/* 2026-12-18 — 1×2 거점·중소항(new m8city) 실내는 모드가 m8c_<city>_<doorNo> 다.
   문 번호로 문 종류(inn/trade/ship/guild/throne/temple)를 되찾아 room:<city>_<kind> 로 맞춘다. */
function m9RoomKind(cid, n) {
  try {
    const d = (typeof M8CITY_DATA !== 'undefined' && M8CITY_DATA[cid]) ? M8CITY_DATA[cid] : null;
    if (d) {
      const dd = (d.doors || []).find(x => String(x.n) === String(n));
      if (dd) return dd.kind === 'landmark' ? (dd.room || 'temple') : dd.kind;
    }
  } catch (e) { }
  return '';
}
function m9PortId() {
  const m = S.mode || '';
  try { if (m === 'm8port' && M8 && M8.id) return M8.id; } catch (e) { }
  try { if (m === 'm8city' && M8C && M8C.id) return M8C.id; } catch (e) { }
  try { if (m.indexOf('m8c_') === 0 && M8C && M8C.id) return M8C.id; } catch (e) { }
  try { if (m.indexOf('m8r_') === 0 && M8 && M8.id) return M8.id; } catch (e) { }
  if (M9_LONDON_MODES[m]) return 'london';
  if (m === 'plymouth' || m.indexOf('ply_') === 0) return 'plymouth';
  try { if ((m === 'sea' || m === 'battle') && SEA && SEA.departPort) return SEA.departPort; } catch (e) { }
  return '';
}
function m9Where() {
  const m = S.mode || '';
  if (m === 'port') return 'london';
  if (m === 'plymouth') return 'plymouth';
  if (m.indexOf('ply_') === 0) return m;
  if (m === 'throne') return 'throne';
  if (m === 'tavern') return 'tavern';
  if (m === 'sea') return 'sea';
  if (m === 'battle') return 'battle';
  if (/^ruin[123]$/.test(m)) return m;
  if (/^m8r_/.test(m)) {
    const rest = m.slice(4);
    const i = rest.lastIndexOf('_');
    return 'room:' + rest.slice(0, i) + rest.slice(i);
  }
  if (/^m8c_/.test(m)) {            /* m8c_<city>_<n> → room:<city>_<kind> */
    const rest = m.slice(4);
    const i = rest.lastIndexOf('_');
    const cid = rest.slice(0, i), n = rest.slice(i + 1);
    const kind = m9RoomKind(cid, n) || n;
    return 'room:' + cid + '_' + kind;
  }
  if (m === 'm8port') { const p = m9PortId(); return p ? 'port:' + p : 'port'; }
  if (m === 'm8city') { const p = m9PortId(); return p ? 'city:' + p : 'city'; }
  return m;
}
function m9IsCity() {
  const w = m9Where();
  return w === 'plymouth' || w === 'london' || w === 'throne' || w === 'tavern' ||
    w.indexOf('ply_') === 0 || w.indexOf('port:') === 0 || w.indexOf('city:') === 0 || w.indexOf('room:') === 0 || /^ruin[123]$/.test(w);
}

/* ---------------- 효과 DSL ---------------- */
function m9Buy(gid, qty, cost) {
  if (typeof trInit !== 'function' || !TR_GOOD_BY_ID || !TR_GOOD_BY_ID[gid]) return;
  trInit();
  const c = S.cargo[gid] || (S.cargo[gid] = { qty: 0, avg: 0 });
  const need = Math.max(0, qty - c.qty);
  if (!need) return;
  const pay = Math.round(cost * need / qty);
  S.gold = Math.max(0, S.gold - pay);
  try { toast(T(trGoodName(TR_GOOD_BY_ID[gid]) + ' ' + need + '개 매입 — −' + num(pay) + ' G', 'Bought ' + need + ' ' + trGoodName(TR_GOOD_BY_ID[gid]) + ' — −' + num(pay) + ' G'), 2000); } catch (e) { }
  const tot = c.qty + need;
  c.avg = Math.round((c.avg * c.qty + pay) / Math.max(1, tot));
  c.qty = tot;
}
function m9Sell(gid, revenue) {
  if (typeof trInit !== 'function') return;
  trInit();
  const c = S.cargo[gid];
  if (!c || !c.qty) return;
  const q = c.qty;
  const gain = q >= 20 ? revenue : Math.round(revenue * q / 20);
  S.gold += gain; try { if (typeof goldWhy === 'function') goldWhy('청어절임 판매', 'herring sale'); } catch (e) { }
  delete S.cargo[gid];
  try { toast(T('청어절임 ' + q + '통 · ' + num(gain) + ' G', q + ' barrels · ' + num(gain) + ' G'), 2200); } catch (e) { }
}
function m9Fx(str) {
  if (!str) return;
  for (const part of String(str).split('|')) {
    if (!part) continue;
    const a = part.split(':');
    const k = a[0];
    try {
      switch (k) {
        case 'gold': { const dv = parseInt(a[1], 10); S.gold = Math.max(0, S.gold + dv); try { if (typeof goldWhy === 'function') goldWhy(dv >= 0 ? '보상' : '지불', dv >= 0 ? 'reward' : 'payment'); } catch (e) { }
          try { toast(dv >= 0 ? T('보상 +' + num(Math.abs(dv)) + ' G', 'Reward +' + num(Math.abs(dv)) + ' G') : T('지불 −' + num(Math.abs(dv)) + ' G', 'Paid −' + num(Math.abs(dv)) + ' G'), 2200); } catch (e) { } break; }
        case 'royal': S.royal = clamp((S.royal || 0) + parseInt(a[1], 10), 0, 100); break;
        case 'fame': S.fame = Math.max(0, (S.fame || 0) + parseInt(a[1], 10)); break;
        case 'crew': S.crew = Math.max(1, parseInt(a[1], 10)); break;
        case 'planks': S.planks = Math.max(0, parseInt(a[1], 10)); break;
        case 'flag': M9.flags[a[1]] = 1; S.flags['m9_' + a[1]] = 1; break;
        case 'buy': m9Buy(a[1], +a[2], +a[3]); break;
        case 'sell': m9Sell(a[1], +a[2]); break;
        case 'marque': S.marque = a[1]; break;
        case 'paydebt':
          if (S.gold >= 1800) { S.gold -= 1800; M9.flags.debt_paid = 1; S.flags.m9_debtPaid = 1;
            try { toast(T('빚 상환 — −1,800 G', 'Debt paid — −1,800 G'), 2400); } catch (e) { } }
          else { M9.flags.debt_ext = 1; S.gold = Math.max(0, S.gold - 240);
            try { toast(T('만기 연장 — −240 G', 'Extension — −240 G'), 2400); } catch (e) { } }
          break;
        case 'extend':
          M9.flags.debt_ext = 1; S.gold = Math.max(0, S.gold - 240); S.flags.m9_debtExt = 1;
          try { toast(T('만기 연장 — −240 G', 'Extension — −240 G'), 2400); } catch (e) { }
          break;
        case 'ruin':
          if (typeof M7_RUIN !== 'undefined') M7_RUIN.seen = true;
          S.flags.m9_ruinChart = 1; M9.flags.ruinChart = 1;
          break;
        case 'imprint':
          M9.flags.imprint = (M9.flags.imprint || 0) + (+a[1] || 1);
          break;
        case 'reward':
          M9.flags.imprint = (M9.flags.imprint || 0) + 2;      /* 제단 각인 2 + 뒤판 1 = 3 */
          M9.flags.bronzeKey = 1;
          S.flags.m9_bronzeKey = 1;
          try { if (typeof m6AddRelic === 'function') { m6AddRelic(); m6AddRelic(); } } catch (e) { }
          break;
      }
    } catch (e) { }
  }
  try { syncHUD(); } catch (e) { }
}

/* ---------------- 목표 배지·알림 ----------------
   2026-12-18 — 조타륜 위 상시 「현재 할 일」 바(#m9obj)는 없앴다.
   · 상단 HUD 아래(바다는 나침반 아래)에 「📜 1-3 소금과 그물 ›」 1줄 배지를 늘 띄운다. 누르면 항해 일지.
   · 목표가 새로 바뀔 때만 그 아래 중앙에 2.7초 한 줄 알림을 띄운다. */
let M9_GOAL_LAST = '', M9_GOAL_T = 0;
function m9GoalLine() {   /* 상단 배지·메뉴 공통 한 줄 목표 — 지금 씬 제목(+들어갈 건물 힌트), 없으면 목표 문장 */
  const sc = m9Scene(M9.beat);
  if (sc && sc.title) {
    const lab = m9SceneNum(sc);
    let tt = m9Tokens(m9L(sc.title));
    if (typeof m9NumUnify === 'function') tt = m9NumUnify(tt);
    if (lab && tt.indexOf(lab) !== 0) tt = lab + ' ' + tt;
    return tt + (sc.hint ? ' · ' + m9Tokens(m9L(sc.hint)) : '');
  }
  return M9.obj ? m9Tokens(m9L(M9.obj)) : '';
}
function m9GoalNav() {
  /* 2026-12-23 — 퀘스트 목표 방향 화살표·거리: 현재 장소에서 목표 건물·항구까지의 방향각과 거리 */
  try {
    if (!M9.started) return null;
    let q = m9QuestTarget();
    /* 2026-12-24(5차) — 유적(4-1~4-3) 목표는 유적 정박지 자체를 목표로 본다(항구로 치지 않는다) */
    if (!q) {
      const sc0 = (typeof m9Scene === 'function') ? (m9Scene(M9.beat) || {}) : {};
      if (/^ruin[123]$/.test(String(sc0.at || '')) && typeof M7_RUIN !== 'undefined' && M7_RUIN.seen) q = { kind: 'ruin', city: 'serpent', scene: sc0.id };
      /* 2026-12-25(11차) — 최종전(11-6·11-7, 리스본 앞바다) 목표까지 거리·방향 화살표: 목표 항구 = 리스본 */
      else if (sc0.at === 'sea' && (sc0.id === 'c11-6' || sc0.id === 'c11-7')) q = { kind: 'city', city: 'lisbon', scene: sc0.id, final: true };
    }
    if (!q) return null;
    const mode = S.mode || '';
    let tx = null, ty = null, px = null, py = null, unit = null;
    if (mode === 'sea' && typeof SEA !== 'undefined' && SEA.ship) {
      /* 2026-12-25(11차) — 거리 단일화: 목표 배지도 자동항해 목록·세계 해도와 같은 출발점(seaOrigin: 항구·정박 반경 안이면 그 정박지)과
         같은 함수(seaNmBetween)를 쓴다. (예전엔 배의 실제 좌표를 써서 같은 항구가 195 ↔ 198 해리로 달랐다) */
      const _o = (typeof seaOrigin === 'function') ? seaOrigin() : SEA.ship;
      px = _o.x; py = _o.y;
      let tgP = null;
      if (q.kind === 'ruin') {
        try { if (typeof m7RuinDock === 'function') m7RuinDock(); } catch (e) { }
        tx = (M7_RUIN.dx != null ? M7_RUIN.dx : M7_RUIN.x); ty = (M7_RUIN.dy != null ? M7_RUIN.dy : M7_RUIN.y);
        tgP = { id: 'serpent', dx: tx, dy: ty };
      } else if (q.kind === 'room' || q.kind === 'city') {
        const p = (SEA.ports || []).find(x => x.id === q.city);
        if (p && (p.seen || q.final)) { try { seaDockPoint(p); } catch (e) { } tx = p.dx; ty = p.dy; tgP = p; }
      }
      if (tx == null && q.kind === 'room' && q.city === 'plymouth' && typeof M7_RUIN !== 'undefined' && M7_RUIN.seen) {
        try { m7RuinDock(); } catch (e) { }
        tx = (M7_RUIN.dx != null ? M7_RUIN.dx : M7_RUIN.x); ty = (M7_RUIN.dy != null ? M7_RUIN.dy : M7_RUIN.y);
        tgP = { id: 'serpent', dx: tx, dy: ty };
      }
      unit = 'nm';
      if (tx != null) {
        /* 2026-12-24(5차) — 해상 거리 = 현재 배 위치에서 목적지 정박지까지의 직선거리 ÷ 6 (해도·자동항해와 같은 값).
           도착 반경(SEA_DOCK_RADIUS, 43.3 해리) 안에 들면 「도착」 안내와 함께 남은 거리 0. */
        let ddx = tx - px, ddy = ty - py;
        try { if (typeof SEA !== 'undefined' && SEA.W) { if (ddx > SEA.W / 2) ddx -= SEA.W; else if (ddx < -SEA.W / 2) ddx += SEA.W; } } catch (e) { }
        const dstr = (typeof seaStraightPx === 'function') ? seaStraightPx(px, py, tx, ty) : Math.hypot(ddx, ddy);
        /* 1.1.29 (#8) — 배지 거리·도착도 자동항해 시트와 같은 함수(seaTripEstimate: A* 해로 길이 ÷ 6px)를 쓴다.
           시트·세계 해도·배지·보급이 모두 같은 해리 수를 보여 준다. */
        try {
          if (typeof seaTripEstimate === 'function') {
            const e9 = seaTripEstimate(tgP);
            const arrived = (dstr < (typeof SEA_ARRIVE_RADIUS === 'number' ? SEA_ARRIVE_RADIUS : 46)) || (typeof SEA !== 'undefined' && SEA.arrivedId && SEA.arrivedId === tgP.id && dstr < SEA_DOCK_RADIUS);
            const nmv = arrived ? 0 : Math.max(1, e9.leagues);
            return { ang: Math.atan2(ddy, ddx), d: arrived ? 0 : e9.px, unit: unit, nm: nmv, arrived: arrived };
          }
        } catch (e) { }
        return { ang: Math.atan2(ddy, ddx), d: dstr, unit: unit, nm: Math.max(1, Math.round(dstr / 6)), arrived: false };
      }
    } else if (mode === 'port' && typeof LON !== 'undefined' && LON && LON.player) {
      if (q.kind === 'city' && q.city === 'london') { tx = LON_PIERHEAD.x; ty = LON_PIERHEAD.y + 54; }
      else if (q.kind === 'room' && q.city === 'london' && typeof lonQuestGoalId === 'function') {
        const id = lonQuestGoalId(); const b = id && LON_BLDS.find(x => x.id === id);
        if (b && b._door) { tx = b._door.x; ty = b._door.y; }
      }
      px = LON.player.x; py = LON.player.y; unit = 'step';
    } else if (mode === 'plymouth' && typeof PLY !== 'undefined' && PLY && PLY.player) {
      if (q.kind === 'city' && q.city === 'plymouth') { const sp = plyMapSailPos(); tx = sp.x; ty = sp.y; }
      else if (q.kind === 'room' && q.city === 'plymouth' && typeof plyQuestGoalId === 'function') {
        const id = plyQuestGoalId(); const b = id && PLY_DOORS.find(x => x.id === id);
        if (b && b._door) { tx = b._door.x; ty = b._door.y; }
      }
      px = PLY.player.x; py = PLY.player.y; unit = 'step';
    } else if (mode === 'm8city' && typeof M8C !== 'undefined' && M8C && M8C.d) {
      if (q.city === M8C.id && q.kind === 'room') {
        const dd = (M8C.d.doors || []).find(d => d.kind === q.roomKind || (q.roomKind === 'shipyard' && d.kind === 'ship'));
        if (dd) { tx = dd.x * M8C.d.w; ty = (dd.ap != null ? dd.ap : dd.y * M8C.d.h + 26); }
      } else if (q.city === M8C.id && q.kind === 'city' && M8C.d.dock) { tx = M8C.d.dock[0] * M8C.d.w; ty = M8C.d.dock[1] * M8C.d.h; }
      px = M8C.px; py = M8C.py; unit = 'step';
      /* 1.1.29 (#1) — 걸음 수·방향을 직선이 아니라 '실제 걸어야 하는 격자 경로'로 계산한다.
         (배지가 동쪽 74~99걸음을 가리키는데 동쪽으로 가면 걸음 수가 늘던 문제) */
      if (tx != null && typeof m8cRouteTo === 'function') {
        try {
          const rt = m8cRouteTo(tx, ty);
          if (rt && rt.len > 0) {
            const lk = (typeof m8cRouteLook === 'function') ? m8cRouteLook(rt, 56) : null;
            const ax = lk ? lk.x : tx, ay = lk ? lk.y : ty;
            return { ang: Math.atan2(ay - M8C.py, ax - M8C.px), d: rt.len, unit: 'step' };
          }
        } catch (e) { }
      }
    } else if (mode === 'm8port' && typeof M8 !== 'undefined' && M8 && M8.p) {
      if (q.city === M8.id && q.kind === 'room') {
        const dd = (M8.p.doors || []).find(d => d.kind === q.roomKind); if (dd) { tx = dd.x; ty = dd.y; }
      }
      px = M8.px; py = M8.py; unit = 'step';
    }
    if (tx == null || tx == null || px == null) return null;
    const dx = tx - px, dy = ty - py; const d = Math.hypot(dx, dy);
    return { ang: Math.atan2(dy, dx), d: d, unit: unit };
  } catch (e) { return null; }
}
function m9GoalBadge() {
  const el = $('#m9goal'); if (!el) return;
  try { el.classList.remove('free'); } catch (e) { }   /* 1.1.10 — 자유 항해 전용 배지 폭 제한 해제 */
  const txt = m9GoalLine();
  const tx = el.querySelector('.tx'); if (tx) tx.textContent = txt;
  const ar = el.querySelector('.ar');
  const nav = (typeof m9GoalNav === 'function') ? m9GoalNav() : null;
  if (ar) {
    if (nav && nav.d > 24) {
      ar.textContent = '➤'; ar.style.display = 'inline-block';
      ar.style.transform = 'rotate(' + nav.ang.toFixed(2) + 'rad)';
      ar.title = T('목표 방향', 'Quest direction');
    } else { ar.textContent = '›'; ar.style.transform = ''; ar.title = ''; }
  }
  if (nav && nav.d <= 24) el.classList.add('arrived'); else el.classList.remove('arrived');
  document.querySelectorAll('#m9goal .dst').forEach(e => e.remove());
  if (nav && (nav.d > 24 || (nav.unit === 'nm' && nav.nm === 0))) {
    const _n = (nav.nm != null) ? nav.nm : Math.max(1, Math.round(nav.d / 6));
    const dtxt = nav.unit === 'nm' ? T(_n + ' 해리', _n + ' nm')
      : T(Math.round(nav.d / 12) + ' 걸음', Math.round(nav.d / 12) + ' paces');
    const s = document.createElement('span');
    s.className = 'dst';
    s.style.cssText = 'font-size:calc(var(--u)*15);color:#cbb37d;font-weight:600;white-space:nowrap';
    s.textContent = dtxt;
    el.insertBefore(s, ar || null);
    el.dataset.dist = dtxt;
  } else el.dataset.dist = '';
  const m0 = (typeof S !== 'undefined') ? (S.mode || '') : '';
  el.classList.toggle('sea', m0 === 'sea');
  /* 2026-12-18 — 해전·유적(ruinbar)에서는 같은 자리 상단 HUD 와 겹치므로 배지를 숨긴다 */
  el.classList.toggle('hidden', !M9.started || !txt || !!(M9.on || M9.dv) || m0 === 'battle' || /^ruin[123]$/.test(m0));
  /* 2026-12-20 — 목표 배지가 떠 있으면 일반 토스트(#toast)를 배지·알림 아래로 내려 겹치지 않게 */
  try { const tt = $('#toast'); if (tt) tt.classList.toggle('m9down', !el.classList.contains('hidden') && !el.classList.contains('sea') && m0 !== 'sea'); } catch (e) { }
  /* 2026-12-25(11차) — 목표 배지가 뜨거나 내려가면 바다 토스트·배너를 그 아래로 다시 정렬(겹침 방지) */
  try {
    if (m0 === 'sea' && typeof seaBannerLayout === 'function') {
      const nw = performance.now();
      if (!m9GoalBadge._lt || nw - m9GoalBadge._lt > 250) { m9GoalBadge._lt = nw; seaBannerLayout(); }
    }
  } catch (e) { }
  el.onclick = ev => { ev.stopPropagation(); try { m9Journal(); } catch (e) { } };
}
function m9GoalToast(txt, tries) {
  const el = $('#m9toast'); if (!el) return;
  const st = $('#stage');
  if (st && st.classList.contains('m9cut') && (tries | 0) < 30) {   /* 컷신 중이면 끝난 뒤로 */
    setTimeout(() => m9GoalToast(txt, (tries | 0) + 1), 500);
    return;
  }
  const tx = el.querySelector('.tx'); if (tx) tx.textContent = txt;
  /* 2026-12-24(6차) — 유적에서는 안내판(#ruinhint) 아래로 내려 겹치지 않게 */
  try { el.classList.toggle('ruin', /^ruin[123]$/.test((typeof S !== 'undefined' && S.mode) || '')); } catch (e) { }
  const hint = el.querySelector('.hint');
  if (hint) hint.textContent = T('(메뉴 → 항해 일지)', '(Menu → Ship’s log)');
  /* 2026-12-18 — 유적에서는 상단 왼쪽 ruinbar 와 겹치지 않게 아래로 내린다 */
  el.classList.toggle('ruin', /^ruin[123]$/.test((typeof S !== 'undefined' && S.mode) || ''));
  el.classList.remove('hidden', 'out');
  void el.offsetWidth;
  clearTimeout(M9_GOAL_T);
  M9_GOAL_T = setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => { if (el.classList.contains('out')) el.classList.add('hidden'); }, 480);
  }, 2700);
}
function m9ObjSync(silent) {
  const el = $('#m9obj');
  const txt = M9.obj ? m9Tokens(m9L(M9.obj)) : '';
  if (el) {   /* 상시 바는 화면에 띄우지 않는다 — 글자만 최신으로 유지(검사·호환) */
    const lbl = el.querySelector('.lb'); if (lbl) lbl.textContent = T('현재 할 일', 'Now');
    const tx = el.querySelector('.tx'); if (tx) tx.textContent = txt;
    el.classList.add('hidden');
  }
  m9GoalBadge();
  if (!M9.started || !txt) { M9_GOAL_LAST = ''; return; }
  if (txt !== M9_GOAL_LAST) {
    M9_GOAL_LAST = txt;
    if (!silent) m9GoalToast(txt);
  }
}
function m9ObjSet(o) { M9.obj = o || null; m9ObjSync(); }

/* ---------------- 2026-12-26 (1.0.7) — 16비트 이벤트 CG · 엔딩 일러스트 ---------------- */
function m9CgUrl(name) {
  try {
    const B = (typeof assetBaseURL === 'function') ? assetBaseURL() : '';
    return B + 'assets/img/cg/' + name + '.webp';
  } catch (e) { return ''; }
}
/* 컷씬 배경으로 CG 페이드인 — name 없으면 숨김
   1.1.19 — 깜빡임 수정: 숨길 때 src 비트맵까지 지우고, 새 CG 는 로드·디코딩이 끝난 뒤에만 페이드인.
   (이전에는 이전 CG 의 src 가 남아 새 CG 가 뜨기 전에 잠깐 보였다 — 1-2 → 1-6) */
function m9CgShow(name) {
  try {
    const el = $('#m9c'), im = $('#m9cCg'), sh = $('#m9cCgShade');
    if (el) el.classList.toggle('cg', !!name);
    if (sh) sh.classList.toggle('on', !!name);
    if (!im) return;
    const tok = (im._cgTok = (im._cgTok || 0) + 1);   /* 늦게 끝난 이전 로드는 무시 */
    if (!name) {
      im.onload = null; im.onerror = null;
      im.classList.remove('on');
      im.classList.add('hidden');
      im.removeAttribute('data-cg');
      im.removeAttribute('src');
      return;
    }
    /* 같은 CG 가 이미 떠 있으면 그대로 둔다(불필요한 재로딩·깜빡임 없음) */
    if (im.getAttribute('data-cg') === name && im.classList.contains('on') && !im.classList.contains('hidden') && im.complete && im.naturalWidth > 0) return;
    /* 이전 CG 의 잔상이 절대 보이지 않게 즉시 숨기고 src 를 비운다 */
    im.classList.remove('on');
    im.classList.add('hidden');
    im.removeAttribute('data-cg');
    im.removeAttribute('src');
    let revealed = false;
    const reveal = () => {
      if (revealed || im._cgTok !== tok) return;
      revealed = true;
      im.classList.remove('hidden');
      void im.offsetWidth;                 /* opacity 0 상태를 먼저 계산시켜 페이드인 */
      im.classList.add('on');
      im.setAttribute('data-cg', name);
    };
    const done = () => {
      if (im._cgTok !== tok) return;
      /* decode() 가 있으면 비트맵 디코딩까지 끝난 뒤 노출 (첫 프레임 깜빡임 방지) */
      if (typeof im.decode === 'function') {
        try { im.decode().then(reveal, reveal); return; } catch (e) { }
      }
      reveal();
    };
    im.onload = done;
    im.onerror = () => { if (im._cgTok === tok) { im.classList.remove('on'); im.classList.add('hidden'); im.removeAttribute('data-cg'); } };
    im.src = m9CgUrl(name);
    if (im.complete && im.naturalWidth > 0) done();   /* 캐시에 있어 바로 완료된 경우 */
  } catch (e) { }
}
/* 엔딩 카드(#m9end) 상단 일러스트 — name 없으면 감춤 (1.1.19 — 이전 src 잔상 제거 + 로드·디코딩 뒤 페이드인) */
function m9EndingArt(name) {
  try {
    const box = $('#m9endArt'), im = $('#m9endImg');
    if (!box || !im) return;
    const tok = (im._endTok = (im._endTok || 0) + 1);
    if (!name) {
      im.onload = null; im.onerror = null;
      box.classList.add('hidden');
      im.classList.remove('on');
      im.removeAttribute('data-cg');
      im.removeAttribute('src');
      return;
    }
    if (im.getAttribute('data-cg') === name && im.classList.contains('on') && im.complete && im.naturalWidth > 0) { box.classList.remove('hidden'); return; }
    im.classList.remove('on');
    im.removeAttribute('data-cg');
    im.removeAttribute('src');
    box.classList.remove('hidden');
    let revealed = false;
    const reveal = () => {
      if (revealed || im._endTok !== tok) return;
      revealed = true;
      requestAnimationFrame(() => {
        if (im._endTok !== tok) return;
        im.classList.remove('on');
        void im.offsetWidth;
        im.classList.add('on');
        im.setAttribute('data-cg', name);
      });
    };
    const done = () => {
      if (im._endTok !== tok) return;
      if (typeof im.decode === 'function') {
        try { im.decode().then(reveal, reveal); return; } catch (e) { }
      }
      reveal();
    };
    im.onload = done;
    im.onerror = () => { if (im._endTok === tok) { im.classList.remove('on'); im.removeAttribute('data-cg'); } };
    im.src = m9CgUrl(name);
    if (im.complete && im.naturalWidth > 0) done();
  } catch (e) { }
}

/* ---------------- 컷신 ---------------- */
function m9Stage(on) {
  const st = $('#stage'); if (!st) return;
  st.classList.toggle('m9cut', !!on);
  const sc = SCENES[S.mode];
  if (on) { if (sc) sc.paused = true; }
  else { for (const k in SCENES) SCENES[k].paused = false; }
  const el = $('#m9obj');
  if (el) el.classList.toggle('hidden', !!on || !M9.obj || !M9.started);
  try { m9GoalBadge(); } catch (e) { }
}
/* 장 제목만 화면 위에 잠깐 — 게임 화면을 가리지 않는다 */
function m9ShowChap(txt) {
  const el = $('#m9chap'); if (!el) return;
  el.querySelector('.tt').textContent = txt;
  el.classList.add('on');
  const tp = $('#m9cTap'); if (tp) { tp.textContent = T('탭해서 계속', 'Tap to continue'); tp.classList.remove('hidden'); }
}
function m9HideChap() {
  const el = $('#m9chap'); if (el) el.classList.remove('on');
  const tp = $('#m9cTap'); if (tp) tp.classList.add('hidden');
  clearTimeout(M9.chapT);
}
function m9ShowCard(kind, title, sub) {
  const c = $('#m9cCard');
  c.classList.remove('hidden');
  c.className = kind === 'ch' ? 'ch' : 'ti';
  const tTxt = String(m9L(title) || (LANG === 'en' ? (title && title.en) : (title && title.ko)) || '');
  const after = /^후일담/.test(tTxt) || /^Afterword/i.test(tTxt);
  const titleTxt0 = m9Tokens(m9L(title));
  c.innerHTML = '<div class="ov">' + (kind === 'ch' && !after ? (LANG === 'en' ? 'PART ONE' : '1부') : '') + '</div>' +
    '<div class="tt">' + (typeof m9NumUnify === 'function' ? m9NumUnify(titleTxt0) : titleTxt0) + '</div>' +
    (sub ? '<div class="sb">' + m9Tokens(m9L(sub)) + '</div>' : '') +
    '<div class="ln"></div>';
  $('#m9cBox').classList.add('hidden');
  const tp = $('#m9cTap'); if (tp) { tp.textContent = T('탭해서 계속', 'Tap to continue'); tp.classList.remove('hidden'); }
  M9.cardT = performance.now();
  if (typeof m9CardAutoDismiss === 'function') m9CardAutoDismiss(M9.chainSmooth ? 900 : (M9.cur && M9.cur.cg ? 1300 : 1700));
}
/* 2026-12-23(4차) — 씬 전환 제목 카드가 HUD·대사창·「아침까지 자기」 버튼을 오래 가리지 않게 자동으로 넘긴다
   2026-12-26 (1.0.7) — 같은 방 연속 씬(chainSmooth)은 900ms, CG 씬은 1300ms 로 줄여 흐름이 끊기지 않게 */
function m9CardAutoDismiss(ms) {
  clearTimeout(M9.cardTimer);
  M9.cardTimer = setTimeout(() => {
    if (!M9.on) return;
    const c = $('#m9cCard');
    if (c && !c.classList.contains('hidden')) { m9HideCard(); m9Step(); }
  }, (ms > 0 ? ms : 1700));
}
function m9HideCard() {
  clearTimeout(M9.cardTimer);
  $('#m9cCard').classList.add('hidden');
  $('#m9cBox').classList.remove('hidden');
  const tp = $('#m9cTap'); if (tp) tp.classList.add('hidden');
}
function m9Open() {

  const el = $('#m9c');
  if (!el) return;
  el.classList.remove('hidden');
  el.classList.add('on');
  m9Stage(true);
  $('#m9cBox').classList.add('hidden');
  $('#m9cCard').classList.add('hidden');
  const tp0 = $('#m9cTap'); if (tp0) tp0.classList.add('hidden');
  const sc = m9Scene(M9.beat);
  M9.cur = sc;
  /* 2026-12-19 — 초상화·컷씬 반신 준비(06_portraits.js) */
  if (typeof ptStoryOpen === 'function') { try { ptStoryOpen(sc); } catch (e) { } }
  /* 2026-12-26 (1.0.7) — 이벤트 CG 배경 + 리스본 상회 등 4부 NPC 도트 분기 */
  m9CgShow(sc && sc.cg ? sc.cg : null);
  if (typeof m8rrStoryCue === 'function') { try { m8rrStoryCue(sc); } catch (e) { } }
}
function m9Close() {
  const el = $('#m9c');
  if (el) { el.classList.add('hidden'); el.classList.remove('on'); }
  /* 1.1.20 — 대화창을 닫는 마지막 탭의 click 이벤트가 방금 되살아난 하단 버튼(교역소·출항 등) 위로
     그대로 떨어져 시트가 저절로 열리던 문제(도버 2-1 도장 대사 뒤 교역소)를 막는다.
     1.1.25 — 닫기가 #m9c 를 누른 손가락(pointerdown)으로 시작됐으면 그 pointer id 를 기억해 두고, 그 손가락이
     떼지는 순간(m9Bind 의 pointerup/pointercancel)에 가드를 '뗀 뒤 400ms'까지 늘린다 — 420ms 넘게 누르고
     있다가 떼는 느린 탭·길게 누르기에서도 같은 제스처의 click 이 드러난 교역소/출항 칩 위로 새지 않게. */
  try {
    window.__m9ClickGuardUntil = performance.now() + 420;
    if (window.__m9OvPtr != null) window.__m9ClosePtr = window.__m9OvPtr;
  } catch (e) { }
  clearInterval(M9.ty);
  M9.typing = false;
  M9.tyDone = null;
  M9._paging = false; M9.pages = null; M9.pi = 0;
  M9.on = false;
  const tp = $('#m9cTap'); if (tp) tp.classList.add('hidden');
  m9Stage(false);
  m9CgShow(null);
  if (typeof ptStoryClose === 'function') { try { ptStoryClose(); } catch (e) { } }
  if (typeof m8rrStoryCue === 'function') { try { m8rrStoryCue(null); } catch (e) { } }
}
function m9TextSpd() {
  try { return clamp(parseInt(localStorage.getItem('cac.m9spd') || '1', 10) || 1, 1, 3); } catch (e) { return 1; }
}
/* 2026-12-26(1.0.5) — 긴 대사를 3~4줄 단위 페이지로 나눈다 (대사창이 화면 절반을 먹지 않게).
   1.1.29 (#23) — 페이지 분할을 어절(공백) 경계에서만 한다: 단어(어절) 중간을 절대 자르지 않는다.
   우선순위: 따옴표·괄호 바깥의 문장 끝(. ! ? …)이 SOFTMIN 이상이면 그곳에서, 아니면 마지막 공백(어절) 경계에서
   자른다. 한 어절은 정해진 폭을 조금 넘겨도(최대 MAX+10자) 통째로 둔다. 영문도 단어 경계. */
function m9Paginate(text) {
  const s = String(text == null ? '' : text);
  const en = (typeof LANG !== 'undefined' && LANG === 'en');
  const MAX = en ? 104 : 54, SOFTMIN = en ? 46 : 22, SLACK = en ? 14 : 10;
  if (s.length <= MAX + SLACK) return [s];
  const out = [];
  let rest = s.trim();
  const depthAt = (str, idx) => {
    let d = 0, dq = 0;
    const n = Math.min(idx, str.length);
    for (let i = 0; i < n; i++) {
      const c = str[i];
      if (c === '「' || c === '『' || c === '“' || c === '‘' || c === '(' || c === '[') d++;
      else if (c === '」' || c === '』' || c === '”' || c === '’' || c === ')' || c === ']') d = Math.max(0, d - 1);
      else if (c === '"') dq = 1 - dq;                 /* 영문 곧은 따옴표 " … " 도 안쪽으로 본다 */
    }
    return d + dq;
  };
  const isWs = (c) => c === ' ' || c === '\n' || c === '\t';
  /* str[i-1] 이 공백일 때, 그 공백 바로 앞까지가 문장 끝(. ! ? … + 닫는 따옴표)인지 */
  const isSentEnd = (str, i) => {
    let k = i - 2;
    while (k >= 0 && /[”’」』"')\]]/.test(str[k])) k--;
    return k >= 0 && /[.!?…。！？]/.test(str[k]);
  };
  /* 어절 경계(공백 바로 뒤 위치)만 후보로 삼아 자를 위치를 고른다. 반환값은 다음 페이지 시작 위치. */
  const cutAt = (str, lim) => {
    const hard = Math.min(str.length - 1, lim + SLACK);   /* 한 어절은 이만큼 넘겨서라도 통째로 */
    let sent = -1, sp = -1;
    for (let i = 1; i <= hard; i++) {
      if (!isWs(str[i - 1])) continue;
      if (depthAt(str, i) !== 0) continue;                 /* 「…」·“…”·(…) 안에서는 끊지 않는다 */
      sp = i;
      if (isSentEnd(str, i)) sent = i;
    }
    if (sent >= SOFTMIN) return sent;
    if (sp >= SOFTMIN) return sp;
    /* lim 근처에 마땅한 경계가 없으면 lim 이후 첫 공백까지 한 어절만 넘긴다(그것도 없으면 어쩔 수 없이 lim) */
    let k = -1;
    for (let j = lim + 1; j < str.length && j <= lim + 40; j++) { if (isWs(str[j])) { k = j; break; } }
    if (k > 0) return k;
    return Math.min(str.length, lim);
  };
  let guard = 0;
  while (rest.length > MAX + SLACK && guard++ < 40) {
    let n = cutAt(rest, MAX);
    if (n <= 0) break;
    out.push(rest.slice(0, n).trim());
    rest = rest.slice(n).trim();
  }
  if (rest.length) out.push(rest);
  return out.length ? out : [s];
}
function m9Type(text, done) {
  const t = $('#m9cTx');
  /* 페이지 분할 — 짧은 대사는 1페이지 그대로 */
  if (!M9._paging) {
    M9.pages = m9Paginate(text);
    M9.pi = 0;
    M9._paging = true;
  }
  const pg = M9.pages[M9.pi] || text;
  const isLast = (M9.pi >= M9.pages.length - 1);
  M9.fullAll = text;
  M9.full = pg; M9.typing = true; M9.tyDone = done || null;
  let i = 0;
  t.textContent = '';
  clearInterval(M9.ty);
  /* 1.1.29 (#28) — 타이핑 중에는 ▼를 흐리게(typing), 타이핑이 끝나면 밝게 보여 준다 */
  const nx = $('#m9cNx');
  if (nx) { nx.classList.remove('off'); nx.classList.add('typing'); nx.textContent = T('탭해서 계속 ▼', 'Tap to continue ▼'); }
  const finish = () => { clearInterval(M9.ty); M9.typing = false; if (nx) nx.classList.remove('typing'); if (isLast) { const d = M9.tyDone; M9.tyDone = null; if (d) d(); } else if (M9.types) { M9.types(); } };
  const spd = m9TextSpd();
  if (spd >= 3) { t.innerHTML = brHtml(pg); finish(); return; }
  const stepN = spd === 2 ? 4 : 2, iv = spd === 2 ? 10 : 14;
  M9.ty = setInterval(() => {
    i += stepN;
    t.innerHTML = brHtml(pg.slice(0, i));
    if (i >= pg.length) finish();
  }, iv);
}
function m9PageNext() {
  if (!M9.pages || M9.pi >= M9.pages.length - 1) return false;
  M9.pi++;
  const done = M9.tyDone;
  const full = M9.fullAll;
  M9._paging = true;
  m9Type(full, done);
  return true;
}
/* 화자 이름·직함 한 줄 고정 — 넘치면 글자 크기를 살짝 줄이고(0.9배까지), 그보다 작아야 하면
   1.1.29부터는 부제(.nm)가 다음 줄로 내려가 말줄임 없이 온전히 보인다 */
function m9FitName() {
  try {
    const who = document.getElementById('m9cWho'), role = document.getElementById('m9cRole'), main = document.getElementById('m9cMain');
    if (!who || !role || !main) return;
    who.style.fontSize = ''; role.style.fontSize = '';
    const avail = main.clientWidth; if (!avail) return;
    const ww = who.scrollWidth, rw = role.scrollWidth;
    const gap = 8;
    if (ww + gap + rw > avail) {
      const k = (avail - gap - 3) / Math.max(1, ww + rw);   /* 3px 여유 — 정수 반올림 오차로 다시 넘치지 않게 */
      if (k < 0.9) return;   /* 조금 줄여서 겨우 맞는 정도가 아니면 줄이지 않고 부제 줄바꿈에 맡긴다(9~15px 글씨가 작아지지 않게) */
      const fw = parseFloat(getComputedStyle(who).fontSize) || 16, fr = parseFloat(getComputedStyle(role).fontSize) || 10;
      who.style.fontSize = (fw * k).toFixed(1) + 'px';
      role.style.fontSize = (fr * k).toFixed(1) + 'px';
    }
  } catch (e) { }
}
function m9Tap() {
  if (!M9.on) return;
  const chap = $('#m9chap');
  if (chap && chap.classList.contains('on')) { m9HideChap(); M9.si++; m9Step(); return; }
  const card = $('#m9cCard');
  if (card && !card.classList.contains('hidden')) { m9HideCard(); return m9Step(); }
  if (M9.typing) {                       /* 타이핑 중이면 먼저 다 보여준다 */
    clearInterval(M9.ty); M9.typing = false;
    $('#m9cTx').innerHTML = brHtml(M9.full);
    const nx = $('#m9cNx'); if (nx) nx.classList.remove('typing');   /* 다 보여 준 순간 ▼를 밝게 */
    if (M9.tyDone || M9.types) {          /* 마지막 페이지가 아니면 콜백은 아직 */
      const isLastP = !M9.pages || M9.pi >= M9.pages.length - 1;
      if (!isLastP) { if (M9.types) M9.types(); return; }
    }
    /* 2026-12-18 — 타자 완료 콜백을 건너뛰어 선택지(c)가 아예 뜨지 않고 다음 탭에 선택이 통째로 넘어가던 버그.
       선택지·화자 표시를 박은 직후 콜백(선택지 생성)을 그대로 실행한다. */
    const d = M9.tyDone; M9.tyDone = null;
    if (d) { try { d(); } catch (e) { } }
    return;
  }
  if (M9.lockTap) return;                 /* 선택지·이름 고르기는 버튼으로만 */
  if (M9.pages && M9.pi < M9.pages.length - 1) { if (m9PageNext()) return; }   /* 1.0.5 — 다음 페이지로 */
  M9.si++;
  m9Step();
}
function m9Step() {
  if (!M9.on || !M9.steps) return;      /* 2026-12-18 — 전투 뒤 420ms 창에 겹친 탭/타이머가 다음 씬까지 두 번 마무리하던 것 방지 */
  const steps = M9.steps || [];
  if (M9.si >= steps.length) return m9Finish();
  const st = steps[M9.si];
  if (st.if && !M9.flags[st.if]) { M9.si++; return m9Step(); }
  M9.lockTap = true;                     /* 스텝이 화면에 그려지기 전의 탭은 버린다 */
  switch (st.t) {
    case 'ch':
    case 'ti':
      /* 2026-12-26 (1.0.7) — 같은 방에서 이어지는 연속 씬은 장 구분 표제로 또 멈추지 않는다 */
      if (M9.chainSmooth && !(M9.cur && M9.cur.cg)) { M9.si++; return m9Step(); }
      M9.lockTap = false;
      m9ShowCard(st.t, st, null);
      if (typeof ptStoryStep === 'function') { try { ptStoryStep('card', st); } catch (e) { } }
      M9.si++;
      break;
    case 'cht':                       /* 장 제목만 2초 — 검은 대기 화면 없이 게임 화면 위에서 */
      $('#m9cCard').classList.add('hidden');
      $('#m9cBox').classList.add('hidden');      /* 2026-12-18 — 직전 화면(이름 고르기 등)의 글자가 제목 밑에 남아 보이던 것 */
      $('#m9cOpts').innerHTML = '';
      M9.lockTap = false;
      m9ShowChap(m9Tokens(m9L(st)));
      M9.si++;
      clearTimeout(M9.chapT);
      M9.chapT = setTimeout(() => { if (M9.on) { m9HideChap(); m9Step(); } }, M9.chainSmooth ? 1200 : 2000);
      break;
    case 'n':
      m9HideCard();
      M9._paging = false;
      $('#m9cBox').classList.remove('ch');
      $('#m9cWho').textContent = '';
      $('#m9cRole').textContent = '';
      $('#m9cBox').classList.add('narr');
      $('#m9cOpts').innerHTML = '';
      M9.choices = null; M9.lockTap = false;
      if (typeof ptStoryStep === 'function') { try { ptStoryStep('n', st); } catch (e) { } }
      m9Type(m9Tokens(m9L(st)), () => m9Mark());
      break;
    case 's':
      m9HideCard();
      M9._paging = false;
      $('#m9cBox').classList.remove('narr', 'ch');
      $('#m9cWho').textContent = m9Tokens(m9L({ ko: st.w, en: st.we || st.w }));
      $('#m9cRole').textContent = st.r ? m9Tokens(m9L({ ko: st.r, en: st.re || st.r })) : '';
      $('#m9cOpts').innerHTML = '';
      M9.choices = null; M9.lockTap = false;
      if (typeof ptStoryStep === 'function') { try { ptStoryStep('s', st); } catch (e) { } }
      m9FitName();
      m9Type(m9Tokens(m9L(st)), () => m9Mark());
      break;
    case 'fx':
      m9Fx(st.fx);
      M9.si++; return m9Step();
    case 'c': {
      m9HideCard();
      M9._paging = false;
      $('#m9cBox').classList.remove('narr');
      $('#m9cBox').classList.add('ch');
      $('#m9cWho').textContent = '';
      $('#m9cRole').textContent = '';
      if (typeof ptStoryStep === 'function') { try { ptStoryStep('c', st); } catch (e) { } }
      M9.lockTap = false;
      m9Type(m9Tokens(m9L(st)), () => {
        const box = $('#m9cOpts');
        box.innerHTML = '';
        M9.choices = st.o || [];
        M9.lockTap = true;
        for (const o of (st.o || [])) {
          const b = document.createElement('button');
          b.className = 'opt';
          b.innerHTML = '<span>▸</span><b>' + m9Tokens(m9L(o)) + '</b>';
          b.onclick = ev => {
            ev.stopPropagation();
            M9.choices = null; M9.lockTap = false;
            box.innerHTML = '';
            if (o.fx) m9Fx(o.fx);
            M9.si++; m9Step();
          };
          box.appendChild(b);
        }
        m9Mark(true);
      });
      break;
    }
    case 'hero':
      m9HideCard();
      M9.lockTap = true;
      m9HeroPick();
      break;
    case 'b':
      /* 1.1.29 Phase5 (#53) — 최종전은 시작 전에 예상 승률 브리핑 시트를 먼저 보여 주고, 「출전한다」를 누르면 전투로 */
      if ((st.kind || '') === 'black_anchor_final' && typeof p4BossBriefOpen === 'function') { try { m9Close(); } catch (e) { } p4BossBriefOpen(st.kind); break; }
      M9.awaitBattle = { kind: st.kind || 'sloop' };
      M9.battleDone = 0;
      try { if (M9.flags) delete M9.flags.p4_boss_retry; } catch (e) { }   /* 10차 — 재도전 표시는 실제로 해전에 들어갈 때 지운다 */
      m9Close();
      try { toast(T('해전 — 적선이 접근합니다', 'Battle — an enemy closes'), 1800); } catch (e) { }
      setTimeout(() => { try { fadeTo(() => SCENES.battle.enter({ testKind: M9.awaitBattle.kind })); } catch (e) { } }, 500);
      break;
    case 'dive':
      m9Close();
      m9DiveStart();
      break;
    case 'go': {
      const to = st.to || 'plymouth';
      const tt = $('#title');
      if (tt) { tt.classList.add('leave'); setTimeout(() => { tt.classList.remove('leave'); tt.classList.add('hidden'); }, 320); }
      M9.si++; m9Finish();
      /* 2026-12-21 — 160ms 인위 지연 제거 · 1-2 가 바로 뜨도록 대기 짧게(페이드가 걷힐 때 장 제목이 겹친다) */
      M9.holdUntil = performance.now() + 360;
      const enter = () => {
        try {
          fadeTo(() => {
            if (to === 'london') SCENES.port.enter();
            else if (to === 'sea') SCENES.sea.enter({ depart: 'plymouth' });
            else SCENES.plymouth.enter();
          });
        } catch (e) { }
      };
      /* 남은 모듈 + 플리머스 부두 배경(bg.pz1~3)이 아직이면 검은 화면 대신 준비 안내 후 들어간다(이미 왔으면 0ms) */
      const need = (to === 'london' || to === 'sea') ? [] : ['bg.pz1', 'bg.pz2', 'bg.pz3'];
      if (typeof window.__whenVoyageReady === 'function') window.__whenVoyageReady(need, enter); else enter();
      return;
    }
    case 'tut':
      M9.si++; return m9Step();
    case 'end': {
      const sc0 = m9Scene(M9.beat);
      if (sc0) { M9.seen[sc0.id] = 1; if (sc0.obj) M9.obj = sc0.obj; }
      M9.beat = Math.min(m9Scenes().length, M9.beat + 1);
      M9.awaitBattle = null;
      M9.on = false;
      m9Close();
      m9ObjSync();
      m9Save(true);
      m9Ending();
      M9.si = steps.length;
      return;
    }
    default:
      M9.si++; return m9Step();
  }
}
/* ▼ 다음 표시 */
function m9Mark(noTap) {
  const nx = $('#m9cNx'); if (!nx) return;
  nx.textContent = T('탭해서 계속 ▼', 'Tap to continue ▼');
  nx.classList.remove('typing');
  nx.classList.toggle('off', !!noTap);
}
function m9Finish() {
  const sc = m9Scene(M9.beat);
  m9Close();
  if (sc) {
    M9.seen[sc.id] = 1;
    if (sc.id === '1-2') M9.seen['1-1'] = 1;   /* 1-1 은 1-2 로 합쳐졌다 — 함께 본 것으로 기록 */
    if (sc.obj) M9.obj = sc.obj;
    M9.cur = null;
  }
  M9.beat = Math.min(m9Scenes().length, M9.beat + 1);
  M9.si = 0;
  M9.steps = null;
  M9.choices = null;
  /* 2026-12-26 (1.0.7) — 같은 방(실내)·같은 NPC 의 연속 씬은 끊지 않고 이어서 재생한다.
     다른 건물로 걸어가는 맛(방 밖·다른 항구·도시 광장)은 그대로 둔다.
     · 다음 씬이 지금 있는 '같은 방'(w)을 무대로 하면 → 자동으로 이어짐(chainSmooth: 표제 카드 생략)
     · 그 밖(도시·다른 건물·바다 제외) → 걸어가거나 행동 버튼을 눌러야 열린다. */
  const curW = m9Where();
  const nxt = m9Scene(M9.beat);
  const sameRoom = !!(sc && nxt && curW && curW.indexOf('room:') === 0 && nxt.at !== 'sea' && nxt.at !== 'newgame' && m9AtMatch(nxt, curW));
  const sameSea = !!(nxt && nxt.at === 'sea');
  M9.chainSmooth = sameRoom;
  M9.holdUntil = performance.now() + (sameRoom ? 520 : (sameSea ? 700 : 900));
  try { M9.doneWhere = curW; M9.needWalk = !sameRoom; } catch (e) { }
  m9ObjSync();
  m9Save(true);
  const nx = m9Scene(M9.beat);
  const tutKey = sc && sc.tut;
  /* 장면이 예약한 튜토리얼 → 잠시 뒤 배너 */
  setTimeout(() => {
    if (tutKey) m9Tut(tutKey);
    else if (m9IsCity() && !M9.tut.city && M9.tut.start) setTimeout(() => m9Tut('city'), 700);
  }, 950);
}

/* ---------------- 선택한 이름 ---------------- */
function m9HeroPick() {
  const box = $('#m9cBox');
  box.classList.remove('narr');
  box.classList.add('ch');
  $('#m9cWho').textContent = T('항해 일지', 'Ship’s log');
  $('#m9cRole').textContent = T('1588년 4월 · 플리머스', 'April 1588 · Plymouth');
  $('#m9cTx').innerHTML = brHtml(T('어느 이름으로 바다를 건너시겠습니까?', 'Under which name will you cross the sea?'));
  const opts = $('#m9cOpts');
  opts.innerHTML = '';
  /* 2026-12-22 — 주인공 초상화·능력치·특기를 선택 화면에 표시 */
  const HERO_INFO = {
    edward: { ko: '에드워드 호크', en: 'Edward Hawk', pt: 'edward_hawk',
      desc: { ko: '아버지의 항해 일지를 이어받는다', en: 'He takes up his father’s log' },
      stats: { ko: '항해 4 · 포격 4 · 교역 3', en: 'Navigation 4 · Guns 4 · Trade 3' },
      spec: { ko: '특기 · 포격 명중 +5%', en: 'Specialty · Cannon accuracy +5%' } },
    evelyn: { ko: '에블린 호크', en: 'Evelyn Hawk', pt: 'evelyn_hawk',
      desc: { ko: '아버지의 배를 되찾으러 나선다', en: 'She goes to reclaim her father’s ship' },
      stats: { ko: '항해 4 · 포격 3 · 교역 4', en: 'Navigation 4 · Guns 3 · Trade 4' },
      spec: { ko: '특기 · 매입 관세 1% 절감', en: 'Specialty · Buy tax 1% lower' } }
  };
  const mk = (key) => {
    const H = HERO_INFO[key];
    const ko = H.ko, en = H.en;
    const desc = m9L(H.desc);
    const b = document.createElement('button');
    b.className = 'opt hero' + (M9.hero === key ? ' on' : '');
    b.dataset.hero = key;
    let purl = '';
    try { if (typeof ptUrl === 'function') purl = ptUrl(H.pt); } catch (e) { purl = ''; }
    b.innerHTML = '<span class="sw"></span>' +
      (purl ? '<img class="hpt" src="' + purl + '" alt="" draggable="false">' : '') +
      '<span class="hinfo"><b>' + (LANG === 'en' ? en : ko) + '</b><i>' + desc + '</i>' +
      '<em>' + T('능력치 ', 'Stats ') + m9L(H.stats) + '</em>' +
      '<em><u>' + m9L(H.spec) + '</u></em></span>';
    b.onclick = ev => {
      ev.stopPropagation();
      M9.hero = key; M9.name = LANG === 'en' ? en : ko;
      try { localStorage.setItem('cac.m9hero', key); } catch (e) { }
      opts.querySelectorAll('.opt.hero').forEach(x => x.classList.toggle('on', x === b));
      $('#m9cOk').classList.remove('hidden');
    };
    opts.appendChild(b);
  };
  mk('edward');
  mk('evelyn');
  let ok = $('#m9cOk');
  if (!ok) {
    ok = document.createElement('button');
    ok.id = 'm9cOk'; ok.className = 'm9ok';
    opts.parentElement.appendChild(ok);
  }
  ok.textContent = T('이 이름으로 항해 시작', 'Sail under this name');
  ok.classList.remove('hidden');
  ok.onclick = ev => {
    ev.stopPropagation();
    ok.classList.add('hidden');
    M9.flags.heroPicked = 1;
    M9.lockTap = false;
    M9.si++; m9Step();
  };
  m9Mark(true);
}

/* ---------------- 튜토리얼 ---------------- */
const M9_TUT = {
  start: {
    t: { ko: '항해 일지 · 첫 목표', en: 'Ship’s log · first goal' },
    steps: [
      { ko: '빚 1,800 G, 만기 30일. 플리머스에서 청어절임을 사서 런던에 팔면 첫 항차가 됩니다.',
        en: 'A debt of 1,800 G, due in 30 days. Buy pickled herring at Plymouth and sell it in London — that is your first voyage.' },
      { ko: '현재 목표와 조종법 다시보기는 아래 [메뉴] → [항해 일지]에서 언제든 볼 수 있습니다.',
        en: 'Your current goal and the sailing guide are always in [Menu] → [Ship’s log] below.' }
    ]
  },
  city: {
    t: { ko: '걷기 · 문 열기', en: 'Walking · doors' },
    steps: [
      { ko: '방향키·WASD, 또는 화면 왼쪽 아래 조타륜을 밀어 걸어 다닙니다. 손가락으로 끌어도 됩니다.',
        en: 'Walk with the arrow keys / WASD, or push the wheel at the bottom left. Dragging works too.' },
      { ko: '문패가 반짝이는 문 앞에 서면 「입장하기」가 켜집니다. 누르거나 위로 걸어 들어가면 실내로 들어갑니다.',
        en: 'Stand at a door whose sign glows and “Enter” lights up. Press it, or walk up through the door.' },
      { ko: '「지도」 버튼을 누르면 지금 서 있는 구역과 건물 위치가 1:1로 표시됩니다.',
        en: 'The “Map” button shows your zone and the buildings at 1:1.' },
      { ko: '현재 목표와 조종법 다시보기는 아래 [메뉴] → [항해 일지]에서 언제든 볼 수 있습니다.',
        en: 'Your current goal and the sailing guide are always in [Menu] → [Ship’s log] below.' }
    ]
  },
  sea: {
    t: { ko: '배 조종법', en: 'Sailing' },
    steps: [
      { ko: '화면을 누르고 있으면 그 방향으로 뱃머리가 돕니다. 왼쪽 아래 조타륜을 밀어도 됩니다.',
        en: 'Press and hold on the sea: the bow turns toward your finger. The wheel at the bottom left works too.' },
      { ko: '「자동항해」를 누르면 발견한 항구·유적 목록이 열립니다. 고르면 항로를 알아서 잡고, 섬은 스스로 피합니다.',
        en: '“Auto-sail” lists the harbours and ruins you have found. Pick one and the ship finds her own course, steering around islands.' },
      { ko: '항구에 가까이 가면 「입항」 버튼이 나타납니다. 누르면 도시로 들어갑니다.',
        en: 'Near a harbour an “Enter port” button appears. Press it to go ashore.' }
    ]
  }
};
function m9Tut(key) {
  const T0 = M9_TUT[key];
  if (!T0) return;
  const el = $('#m9tut');
  if (!el) return;
  if (M9.on || M9.dv) { M9.tutQueue = key; return; }   /* 컷신·잠수 중이면 끝난 뒤로 미룬다 */
  M9.tutCur = { key: key, i: 0, steps: T0.steps, title: T0.t };
  el.classList.remove('hidden');
  el.classList.add('on');
  const objEl = $('#m9obj'); if (objEl) objEl.classList.add('hidden');
  m9TutPaint();
}
function m9TutPaint() {
  const c = M9.tutCur; if (!c) return;
  const el = $('#m9tut');
  el.querySelector('.tt').textContent = m9L(c.title);
  el.querySelector('.tx').textContent = m9L(c.steps[c.i]) ;
  const dots = el.querySelector('.dots');
  dots.innerHTML = '';
  for (let i = 0; i < c.steps.length; i++) {
    const d = document.createElement('i');
    d.className = i === c.i ? 'on' : '';
    dots.appendChild(d);
  }
  el.querySelector('.nx').textContent = c.i >= c.steps.length - 1 ? T('알겠습니다', 'Got it') : T('다음', 'Next');
  const sk = el.querySelector('.sk'); if (sk) sk.textContent = T('건너뛰기', 'Skip');
}
function m9TutNext() {
  const c = M9.tutCur; if (!c) return;
  if (c.i >= c.steps.length - 1) return m9TutClose();
  c.i++; m9TutPaint();
}
function m9TutClose() {
  const c = M9.tutCur;
  if (c) M9.tut[c.key] = 1;
  M9.tutCur = null;
  const el = $('#m9tut');
  if (el) { el.classList.add('hidden'); el.classList.remove('on'); }
  m9ObjSync();
  try { m9Save(true); } catch (e) { }
}

/* ---------------- 잠수 미니게임 ---------------- */
function m9DiveStart() {
  const el = $('#m9dive'); if (!el) return;
  M9.dv = { i: 0, ok: 0, p: 0, dir: 1, zone: [0.40, 0.62] };
  el.classList.remove('hidden');
  m9Stage(true);
  $('#m9diveLog').innerHTML = '';
  m9DivePaint();
  clearInterval(M9.dvT);
  M9.dvT = setInterval(m9DiveTick, 16);
}
function m9DiveTick() {
  const d = M9.dv; if (!d) return;
  d.p += d.dir * 0.011;
  if (d.p >= 1) { d.p = 1; d.dir = -1; }
  if (d.p <= 0) { d.p = 0; d.dir = 1; }
  const mk = $('#m9diveMk');
  if (mk) mk.style.bottom = (d.p * 100).toFixed(1) + '%';
  const zn = $('#m9diveZone');
  if (zn) { zn.style.bottom = (d.zone[0] * 100).toFixed(1) + '%'; zn.style.height = ((d.zone[1] - d.zone[0]) * 100).toFixed(1) + '%'; }
}
function m9DivePaint() {
  const d = M9.dv; if (!d) return;
  const t = $('#m9diveNum'); if (t) t.textContent = Math.min(3, d.i + 1) + ' / 3';
}
function m9DiveTap() {
  const d = M9.dv; if (!d) return;
  const hit = d.p >= d.zone[0] && d.p <= d.zone[1];
  if (hit) d.ok++;
  d.i++;
  const log = $('#m9diveLog');
  if (log) {
    const li = document.createElement('div');
    li.className = hit ? 'ok' : 'no';
    li.textContent = T('잠수 ' + d.i + ' — ', 'Dive ' + d.i + ' — ') + (hit ? T('밧줄이 나무에 닿았다', 'the line found timber') : T('물만 움켜쥐었다', 'only water'));
    log.appendChild(li);
  }
  if (d.i >= 3) {
    clearInterval(M9.dvT); M9.dvT = null;
    const el = $('#m9dive');
    if (el) el.classList.add('hidden');
    M9.dv = null;
    m9Stage(false);
    try { toast(d.ok ? T('난파선을 찾았다 — 「반쪽 약관」', 'The wreck is found — the Half Clause') : T('닻줄이 낡은 돛대에 걸렸다 — 난파선을 찾았다', 'The line caught an old mast — the wreck is found'), 2600); } catch (e) { }
    M9.on = true;
    m9Open();
    M9.si++;
    M9.lockTap = true;
    setTimeout(() => m9Step(), 320);
    return;
  }
  d.zone = d.i === 1 ? [0.44, 0.58] : [0.46, 0.54];
  m9DivePaint();
}

/* ---------------- 엔딩 카드 ---------------- */
function m9Ending() {
  const el = $('#m9end');
  if (!el) return;
  try { $('#toast').classList.remove('show'); } catch (e) { }
  el.classList.remove('hidden');
  m9Stage(true);
  try { if (typeof bgmFor === 'function') bgmFor('title'); } catch (e) { }
  m9EndingArt('ending');
  const t = el.querySelector('.body');
  t.innerHTML =
    '<p class="ov">' + T('1부 완료', 'Part One complete') + '</p>' +
    '<h2>' + T('유리 뒤의 바다 — 끝', 'The Sea Behind Glass — the end') + '</h2>' +
    '<p>' + T('빚은 갚았고, 배는 돌아왔고, 거울은 하나 남았다. 리스본이 막혔다는 소식과 함께 2부가 시작된다.',
      'The debt is paid, the ship came home, and one mirror remains. Word comes that Lisbon is closed — and Part Two begins.') + '</p>' +
    '<div class="next">' +
    '<div class="nh">' + T('2부 예고 · 일곱 개의 거울', 'Part Two · Seven Mirrors') + '</div>' +
    '<ul>' +
    '<li>' + T('봉쇄된 리스본 — 거울이 덮은 바다', 'Lisbon under blockade — a sea covered with mirrors') + '</li>' +
    '<li>' + T('거울 연맹의 항로와 아버지의 마지막 약관', 'The Mirror League’s sea lanes and your father’s last clause') + '</li>' +
    '<li>' + T('나머지 여섯 개의 거울이 가리키는 곳', 'Where the other six mirrors point') + '</li>' +
    '</ul></div>' +
    '<div class="cr">' +
    '<p>' + T('기획 · 시나리오 · 아트 · 프로그램 — 흑풍동자', 'Design · story · art · code — wins1983') + '</p>' +
    '<p>' + T('바다를 건너는 시간 · 1부 「유리 뒤의 바다」', 'Time to Cross the Sea · Part One') + '</p>' +
    '<p class="cp">' + T(M9_COPY, '© 2026 wins1983') + '</p>' +
    '</div>';
}
function m9EndingClose(toTitle) {
  $('#m9end').classList.add('hidden');
  m9Stage(false);
  m9Save(true);
  if (toTitle) {
    try { location.reload(); } catch (e) { }
  }
}

/* ---------------- 2026-12-23 — 현재 퀘스트 목표 건물 판정 (모든 항구 지도 핀·목록 공통) ----------------
   지금 씬의 at 값(room:<city>_<kind> / city:<port> / ply_* / 런던 실내)을 보고
   「지금 가야 할 건물」을 돌려준다. 지도 핀·범례 목록·퀘스트 화살표가 모두 이걸 쓴다. */
function m9QuestTarget() {
  try {
    if (typeof M9 === 'undefined' || !M9 || !M9.started) return null;
    const sc = (typeof m9Scene === 'function') ? (m9Scene(M9.beat) || {}) : {};
    let at = sc.at;
    if (Array.isArray(at)) at = at[0];
    at = String(at || '');
    let mm = at.match(/^room:([a-z_0-9]+)_(inn|trade|ship|guild|temple|throne|tavern|shipyard)$/);
    if (mm) return { kind: 'room', city: mm[1], roomKind: mm[2], scene: sc.id };
    if (at === 'ply_tavern') return { kind: 'room', city: 'plymouth', roomKind: 'tavern', scene: sc.id };
    if (/^ply_trade/.test(at)) return { kind: 'room', city: 'plymouth', roomKind: 'trade', scene: sc.id };
    if (at === 'ply_shipyard') return { kind: 'room', city: 'plymouth', roomKind: 'shipyard', scene: sc.id };
    if (at === 'ply_admiralty') return { kind: 'room', city: 'plymouth', roomKind: 'admiralty', scene: sc.id };
    if (at === 'ply_customs') return { kind: 'room', city: 'plymouth', roomKind: 'customs', scene: sc.id };
    const LON = { tavern: 'tavern', throne: 'throne', port: 'warehouse', insurance: 'insurance', exchange: 'exchange', guild: 'guild',
      letter: 'letter', blackmarket: 'blackmarket', customs: 'customs', bank: 'bank', temple: 'temple', tailor: 'tailor',
      chandlery: 'chandlery', coffeehouse: 'coffeehouse', inn: 'inn' };
    if (LON[at]) return { kind: 'room', city: 'london', roomKind: LON[at], scene: sc.id };
    mm = at.match(/^(?:city|port):([a-z_0-9]+)$/);
    if (mm) return { kind: 'city', city: mm[1], scene: sc.id };
    if (at === 'plymouth') return { kind: 'city', city: 'plymouth', scene: sc.id };
    if (at === 'london' || at === 'port') return { kind: 'city', city: 'london', scene: sc.id };
  } catch (e) { }
  return null;
}
function m9QuestRoomKinds(city) {
  const q = m9QuestTarget();
  if (!q || q.kind !== 'room' || q.city !== city) return null;
  return q.roomKind;
}

/* ---------------- 일지 · 설정 · 세이브 ---------------- */
/* 2026-12-23(4차) — 빚을 청산했으면(3-1에서 전액 상환) 메뉴·일지의 「빚 1,800 G · 만기 …」 줄을 더 이상 쓰지 않는다 */
function m9DebtPaid() {
  try { return !!((M9.flags && M9.flags.debt_paid) || (S.flags && S.flags.m9_debtPaid)); } catch (e) { return false; }
}
/* 1.1.19 — 마틴 홀 합류 여부(1-8 「템스의 첫 이익」 flag:martin).
   합류 전에는 메뉴·인물 탭·길드에 이름을 내보내지 않는다. 옛 저장·챕터 선택(2부부터)은 1-8 을 지났으면 합류로 본다. */
function m9MartinAboard() {
  try {
    if (M9 && M9.flags && M9.flags.martin) return true;
    if (S && S.flags && S.flags.m9_martin) return true;
    if (M9 && M9.seen && M9.seen['1-8']) return true;
  } catch (e) { }
  return false;
}
const M9_CHNAME = {
  1: { ko: 'Ch1 · 빚의 항구', en: 'Ch1 · The Port of Debt' },
  2: { ko: 'Ch2 · 청어와 사슬', en: 'Ch2 · Herring and Chain' },
  3: { ko: 'Ch3 · 반쪽 약관', en: 'Ch3 · The Half Clause' },
  4: { ko: '후일담 · 뱀의 계단', en: 'Afterword · The Serpent’s Stair' }
};
function m9Journal() {
  const sc = m9Scene(M9.beat);
  let h = '<p style="font-size:calc(var(--u)*21);color:#c2ad83;font-weight:600">' + T('1부 「유리 뒤의 바다」', 'Part One · The Sea Behind Glass') + '</p>';
  if (M9.obj) {
    h += '<div class="m9jobj"><b>' + T('현재 할 일', 'Now') + '</b><span>' + m9Tokens(m9L(M9.obj)) + '</span></div>';
  }
  /* 2026-12-23 — 스포일러 차단: 실제로 밟은(seen) 챕터만 보여주고, 같은 챕터라도 아직 보지 않은 장면 제목은 ???,
     도달하지 않은 다음 챕터는 이름조차 ??? 로 숨긴다. (1부 4장과 2부 4장이 ch 번호를 공유하던 문제도 함께 해결) */
  const ALL = m9Scenes();
  const curIdx = sc ? ALL.indexOf(sc) : -1;
  const chKey = (s) => (/^c/.test(s.id) ? 'P' : '1') + ':' + s.ch;
  const seenCh = {};
  ALL.forEach((s, i) => { if (M9.seen[s.id] || i === curIdx) seenCh[chKey(s)] = 1; });
  let chK = null, shownNextMask = false;
  const CH_NAME_OF_KEY = (k, ch) => {
    const part = k.slice(0, 1);
    if (part === 'P') return { ko: 'Ch' + ch, en: 'Ch' + ch };
    return M9_CHNAME[ch] || { ko: 'Ch' + ch, en: 'Ch' + ch };
  };
  ALL.forEach((s, i) => {
    const k = chKey(s);
    if (!seenCh[k]) {
      if (!shownNextMask) {
        shownNextMask = true;
        h += '<div class="m9jch">???</div><div class="m9jsc"><i>·</i><span>???</span></div>';
      }
      return;
    }
    if (k !== chK) {
      chK = k;
      h += '<div class="m9jch">' + m9L(CH_NAME_OF_KEY(k, s.ch)) + '</div>';
    }
    const seen = !!M9.seen[s.id];
    const now = sc === s;
    h += '<div class="m9jsc' + (seen ? ' on' : '') + (now ? ' now' : '') + '">' +
      '<i>' + (seen ? '✓' : (now ? '▸' : '·')) + '</i><span>' + ((seen || now) ? (s.id + ' ' + m9Tokens(m9L(s.title))) : '???') + '</span></div>';
  });
  h += '<div class="m9jend"></div>';
  h += '<div class="sep"></div>' +
    '<p style="font-size:calc(var(--u)*21);color:#d3c2a0;line-height:1.6">' +
    (m9DebtPaid() ? T('빚 청산 완료 — 1,800 G 상환', 'Debt settled — 1,800 G repaid')
      : T('빚 1,800 G · 만기 30일 · 현재 ' + Math.round(S.gold) + ' G', 'Debt 1,800 G · due in 30 days · now ' + Math.round(S.gold) + ' G')) + '</p>';
  openSheet(T('항해 일지', 'Ship’s log'), h, [
    [T('배 조종법 다시보기', 'Sailing guide again'), () => { closeSheet(); setTimeout(() => m9Tut('sea'), 260); }, 'ghost'],
    [T('걷기·문 안내 다시보기', 'Walking & doors again'), () => { closeSheet(); setTimeout(() => m9Tut('city'), 260); }, 'ghost'],
    /* 1.1.0 — 해역 패권 지도 (자유 항해의 5해역 라이벌 상단) 진입 버튼 */
    [T('🏴 해역 패권', '🏴 Sea dominance'), () => { closeSheet(); setTimeout(() => { try { if (typeof freeOpenRivalsSheet === 'function') freeOpenRivalsSheet(); } catch (e) { } }, 200); }, 'ghost'],
    [T('설정 · 저장', 'Settings & save'), () => { closeSheet(); setTimeout(m9Settings, 200); }, 'primary'],
    [T('닫기', 'Close'), closeSheet, 'ghost']
  ]);
}
function m9Settings() {
  const s = m9SaveInfo();
  let h = '<div class="m9set"><div class="row"><span>' + T('언어', 'Language') + '</span><span>' +
    '<button class="btn tiny' + (LANG === 'ko' ? ' primary' : ' ghost') + '" data-lang2="ko">' + T('한국어', 'KOREAN') + '</button> ' +
    '<button class="btn tiny' + (LANG === 'en' ? ' primary' : ' ghost') + '" data-lang2="en">ENGLISH</button></span></div>' +
    '<div class="row"><span>' + T('소리', 'Sound') + '</span><span><button class="btn tiny ghost" id="m9snd">' +
    (AUD.on ? T('켜짐', 'On') : T('꺼짐', 'Off')) + '</button></span></div>' +
    '<div class="row"><span>' + T('스토리', 'Story') + '</span><span>' + (M9.started ? T('진행 중', 'In progress') : T('시작 전', 'Not started')) + '</span></div>' +
    '<div class="row"><span>' + T('대사 속도', 'Text speed') + '</span><span><button class="btn tiny ghost" id="m9spd">' + T('×' + m9TextSpd(), '×' + m9TextSpd()) + '</button></span></div>' +
    '<div class="row"><span>' + T('저장', 'Save') + '</span><span>' + (s ? s.when : T('없음', 'None')) + '</span></div>' +
    '</div>' +
    '<div class="sep"></div>' +
    '<p style="font-size:calc(var(--u)*15);color:#8a7b58;line-height:1.5">' +
    T('저장은 장면이 끝날 때마다 자동으로 됩니다. 아래에서 직접 저장하거나 불러올 수 있습니다.',
      'The story saves itself at the end of every scene. You can also save or load here.') + '</p>' +
    '<div style="text-align:center;margin-top:calc(var(--u)*10);font-size:calc(var(--u)*14);color:#8a7b58">' + T(M9_COPY, '© 2026 wins1983') + '</div>';
  openSheet(T('설정', 'Settings'), h, [
    [T('지금 저장', 'Save now'), () => { m9Save(); toast(T('저장했습니다', 'Saved'), 1400); m9Settings(); }, 'primary'],
    [T('불러오기', 'Load'), () => { closeSheet(); m9Continue(); }, 'ghost'],
    [T('닫기', 'Close'), closeSheet, 'ghost']
  ]);
  try { window.__reopenSheet = m9Settings; } catch (e) { }
  document.querySelectorAll('[data-lang2]').forEach(b => {
    b.onclick = ev => { ev.stopPropagation(); setLang(b.getAttribute('data-lang2')); closeSheet(); setTimeout(m9Settings, 160); };
  });
  const sb = document.getElementById('m9snd');
  if (sb) sb.onclick = ev => { ev.stopPropagation(); try { toggleSound(); } catch (e) { } closeSheet(); setTimeout(m9Settings, 160); };
  const spb = document.getElementById('m9spd');
  if (spb) spb.onclick = ev => { ev.stopPropagation(); const n = m9TextSpd() === 1 ? 2 : (m9TextSpd() === 2 ? 3 : 1); try { localStorage.setItem('cac.m9spd', String(n)); } catch (e) { } closeSheet(); setTimeout(m9Settings, 160); toast(T('대사 속도 ×' + n + (n === 3 ? ' (즉시 표시)' : ''), 'Text speed ×' + n + (n === 3 ? ' (instant)' : '')), 1400); };
}
function m9WhenFmt(dt) {
  /* 2026-12-23 — 영문판은 en-US 로케일(Dec 23, 2026, 1:34 AM), 한국어는 기존 표기 */
  const p2 = n => String(n).padStart(2, '0');
  if (LANG === 'en') {
    try { return dt.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }); } catch (e) { }
  }
  return dt.getFullYear() + '.' + p2(dt.getMonth() + 1) + '.' + p2(dt.getDate()) + ' ' + p2(dt.getHours()) + ':' + p2(dt.getMinutes());
}
/* 2026-12-23 — 세이브 슬롯: 자동(cac.m9save 그대로 호환) + 수동 슬롯 1~3(cac.m9slotN) */
const M9_SLOT_KEYS = { auto: 'cac.m9save', 1: 'cac.m9slot1', 2: 'cac.m9slot2', 3: 'cac.m9slot3' };
function m9SlotKey(n) { return (n == null || n === 'auto' || n === 0 || n === '0') ? 'cac.m9save' : (M9_SLOT_KEYS[n] || null); }
function m9SaveInfo(slot) {
  try {
    const key = m9SlotKey(slot);
    if (!key) return null;
    const d = JSON.parse(localStorage.getItem(key) || 'null');
    if (!d) return null;
    return { d: d, when: m9WhenFmt(new Date(d.t || 0)), slot: (slot == null ? 'auto' : slot) };
  } catch (e) { return null; }
}
function m9Snapshot() {
  try {
    /* 2026-12-23 — 유적(4-1~)·바다 위치·유적 발견까지 저장: 새로고침·이어하기에서 퀘스트 단계·위치·유적 상태가
       되돌아가지 않게 한다. */
    const rm = /^ruin[123]$/.test(S.mode || '') ? S.mode : '';
    let rp = null;
    if (rm && typeof ROOMST !== 'undefined' && ROOMST[rm]) rp = [Math.round(ROOMST[rm].x), Math.round(ROOMST[rm].y), ROOMST[rm].dir || 'up'];
    const seaS = (S.mode === 'sea' && typeof SEA !== 'undefined' && SEA.ship) ? {
      x: Math.round(SEA.ship.x), y: Math.round(SEA.ship.y), a: +(+SEA.ship.a || 0).toFixed(3),
      depart: SEA.departPort || SEA.lastPort || null, target: (SEA.auto && SEA.target) ? SEA.target.id : null
    } : null;
    /* 2026-12-25(10차) — 최종전 패배 시트가 열린 채 저장(8초 자동 저장 포함)되면 전투 중간 상태로 굳었다.
       패배 직후의 저장은 「항구에서 정비 중」 상태로 남긴다(새로고침·이어하기 → 항구 복귀). */
    const _p4LoseSave = !!(S.mode === 'battle' && typeof BAT !== 'undefined' && BAT && BAT.over && BAT.p4Boss && BAT.result === 'defeat');
    const _snapPort = _p4LoseSave ? (((typeof SEA !== 'undefined' && SEA && (SEA.lastPort || SEA.departPort)) || m9PortId())) : m9PortId();
    const d = {
      v: 6, t: Date.now(), beat: M9.beat, hero: M9.hero, flags: M9.flags, seen: M9.seen, tut: M9.tut,
      /* 2026-12-24(8차) — 해전 중 새로고침·이어하기: 대본 스텝 위치(si)와 기다리던 해전(awaitB)을 함께 저장.
         예전에는 si·awaitBattle 이 빠져서, 이어하기로 마지막 해전을 끝내면 다음 스텝이 아니라 대본 도입부부터
         다시 시작했고(도주 루프) 최종전은 BAT.story=false 로 되살아나 도주가 가능했다. */
      si: M9.si | 0,
      awaitB: (M9.awaitBattle && M9.awaitBattle.kind) ? { kind: M9.awaitBattle.kind } : null,
      obj: M9.obj, where: _p4LoseSave ? ('port:' + _snapPort) : m9Where(), mode: _p4LoseSave ? 'm8port' : S.mode, port: _snapPort,
      p4boss: (S.mode === 'battle' && !_p4LoseSave && typeof BAT !== 'undefined' && BAT.p4Boss) ? { phase: BAT.p4Boss.phase, trans: BAT.p4Boss.trans, base: BAT.p4Boss.base,
        /* 2026-12-24(9차) — 결산 버튼(1회성) 사용 여부·지속 효과도 저장해 새로고침 악용/복원 오류 방지 */
        finisherUsed: Object.assign({}, BAT.p4Boss.finisherUsed || {}), gunCut: BAT.p4Boss.gunCut || 0,
        chainRushBlock: BAT.p4Boss.chainRushBlock || 0, accDebuffTurns: BAT.p4Boss.accDebuffTurns || 0,
        critNext: BAT.p4Boss.critNext ? { untilTurn: BAT.p4Boss.critNext.untilTurn, mul: BAT.p4Boss.critNext.mul } : null } : null,
      /* 2026-12-23 — 유적 상태·위치·발견 플래그, 바다 좌표 */
      r: S.ruin || null, rm: rm, rp: rp,
      rs: (typeof M7_RUIN !== 'undefined' && M7_RUIN.seen) ? 1 : 0,
      sea: _p4LoseSave ? null : seaS,
      /* 2026-12-22 — 해전 중 세이브: 선택 대기 중인 전투 상태 스냅샷 (새로고침 후 이어하기에서 전투 복원) */
      bat: (S.mode === 'battle' && !_p4LoseSave && typeof batSnap === 'function') ? batSnap() : null,
      p2: (typeof p2Save === 'function') ? p2Save() : null,
      p3: (typeof p3Save === 'function') ? p3Save() : null,
      p4: (typeof p4Save === 'function') ? p4Save() : null,
      s: {
        gold: S.gold, food: S.food, water: S.water, hull: S.hull, hullMax: S.hullMax, sailHp: S.sailHp,
        sailMax: S.sailMax, planks: S.planks, planksMax: S.planksMax, crew: S.crew, shipClass: S.shipClass, fame: S.fame, royal: S.royal,
        notoriety: S.notoriety, marque: S.marque, cargo: S.cargo, year: S.year, mon: S.mon, day: S.day, min: S.min,
        flags: S.flags,
        /* 2026-12-23 — 발견한 항구(seen) 저장: 새로고침 뒤에도 수집 현황·입항 목록 유지 */
        seenPorts: (typeof SEA !== 'undefined' && SEA.ports) ? SEA.ports.filter(p => p.seen).map(p => p.id) : [],
        /* 2부 — 함대 5척 · 투자 · 시세 · 장교 · 유물 */
        fleetM8: S.fleetM8, fleetShips: S.fleetShips, shipOwned: S.shipOwned, shipLook: S.shipLook, shipLookOwned: S.shipLookOwned,
        shipMods: S.shipMods, invest: S.invest, mkt: S.mkt, titleIdx: S.titleIdx, relics: S.relics, crewList: S.crewList,
        crewAboard: S.crewAboard, bless: S.bless, guild: S.guild,
        polar: S.polar,  /* 2026-12-20 — 남극 극지 발견물(S.polar) 저장/복원 (Ch11 최종전 완화 연동) */
        /* 2026-12-21 — 현상수배 접수/해결 · 항구 투자 진행/배당 · 시세 파동 · 희귀 부품 */
        wanted: S.wanted, upInv: { prog: S.invProg, total: S.invTotal, div: S.invDiv },
        upGear: { owned: S.gearOwned, equip: S.gearEquip, wantedAt: S.wantedAt },
        upMkt: { hist: S.mktHist, move: S.mktMove, tax: S.portTax },
        /* 1.1.8 — 7대 권역 은행 통합 계좌(대출·예금) — 스토리 저장(cac.m9save)에만 기록 */
        bank: S.bank || null,
        /* 1.1.9 — 7대 권역 창고(S.wh) · 런던 왕실 항차 보험(S.ins) — 스토리 저장(cac.m9save)에만 기록 */
        wh: S.wh || null,
        ins: S.ins || null
      }
    };
    return d;
  } catch (e) { return null; }
}
function m9Save(auto) {
  try {
    /* 1.1.0 — 자유 항해 모드: 스토리 저장(cac.m9save)을 절대 건드리지 않고 자유 항해 전용 슬롯(cac.freeSave)에만 저장한다 */
    if (typeof S !== 'undefined' && S && S.gameMode === 'free') { try { if (typeof freeSave === 'function') freeSave(); } catch (e) { } return true; }
    if (typeof window !== 'undefined') window.__m9LastSaveAt = Date.now();
    const d = m9Snapshot(); if (!d) return false;
    localStorage.setItem('cac.m9save', JSON.stringify(d));
    if (!auto) { }
    return true;
  } catch (e) { return false; }
}
/* 수동 슬롯 1~3 에 저장 — 현재 항해를 그대로 복사한다 */
function m9SaveSlot(n) {
  try {
    const key = m9SlotKey(n); if (!key || key === 'cac.m9save' || n === 'auto' || n == null) return false;
    const d = m9Snapshot(); if (!d) return false;
    localStorage.setItem(key, JSON.stringify(d));
    return true;
  } catch (e) { return false; }
}
function m9HasSaveSlot(n) { return !!m9SaveInfo(n); }
function m9HasSave() { return !!m9SaveInfo(); }
/* 1.1.29 (#42) — 세이브 표시를 내부 씬 번호('26씬') 대신 장면 이름으로: '2부 · 봉쇄의 바다' */
function m9SaveSceneName(d) {
  try {
    const ALL = m9Scenes(); if (!ALL || !ALL.length || !d) return '';
    const total = ALL.length;
    const beat = clamp(d.beat | 0, 0, total);
    if (beat >= total) return T('4부 완료', 'Part Four complete');
    const sc = ALL[Math.min(beat, total - 1)] || {};
    const P2S = window.P2_START || 25, P3S = window.P3_START || 55, P4S = window.P4_START || 95;
    const part = beat >= P4S ? 4 : beat >= P3S ? 3 : beat >= P2S ? 2 : 1;
    const pl = LANG === 'en' ? ['Part One', 'Part Two', 'Part Three', 'Part Four'][part - 1] : (part + '부');
    const ti = sc.title ? (LANG === 'en' ? (sc.title.en || sc.title.ko) : sc.title.ko) : '';
    return pl + (ti ? ' · ' + ti : '');
  } catch (e) { return ''; }
}
function m9Continue(slot) {
  const info = m9SaveInfo(slot);
  if (!info) { toast(T('저장된 항해가 없습니다 — 새 항해를 시작합니다', 'No saved voyage — starting anew'), 2200); return m9NewGame(); }
  /* 2026-12-21 — 나머지 모듈(2·3·4부 시스템 등)이 아직 실리는 중이면 p2Load/p3Load/p4Load 가 빠지지 않도록
     다 실린 뒤에 복원한다. 누른 직후에는 준비 안내를 바로 내민다. */
  if (typeof window.__whenScriptsReady === 'function' && !window.__SCRIPTS_READY_DONE) {
    try {
      const tt = $('#title'); if (tt) tt.classList.add('await');
      window.__whenScriptsReady(() => { try { const t2 = $('#title'); if (t2) t2.classList.remove('await'); voyageLoadUI(false); m9Continue(slot); } catch (e) { } });
      voyageLoadUI(true, T('항해를 준비하는 중…', 'Preparing the voyage…'));
    } catch (e) { }
    return;
  }
  const d = info.d;
  /* 2026-12-23 — 수동 슬롯에서 불러오면 그 항해를 자동 슬롯(이어하기)으로도 맞춰 둔다 */
  try { if (slot != null && slot !== 'auto' && slot !== 0 && slot !== '0') localStorage.setItem('cac.m9save', JSON.stringify(d)); } catch (e) { }
  M9.beat = clamp(d.beat | 0, 0, m9Scenes().length);
  M9.si = Math.max(0, d.si | 0);
  /* 2026-12-26 (1.0.7) — 씬 도중 저장에서 이어하기: 같은 씬이 처음부터 다시 재생되지 않게 스텝 위치를 기억 */
  M9.resumeBeat = M9.si > 0 ? M9.beat : -1; M9.resumeSi = M9.si > 0 ? M9.si : 0;
  M9.chainSmooth = false;
  M9.hero = d.hero === 'evelyn' ? 'evelyn' : 'edward';   /* 2026-12-24(8차) — 대본 스텝 위치 복원 */
  M9.flags = d.flags || {}; M9.seen = d.seen || {}; M9.tut = d.tut || {}; M9.obj = d.obj || null;
  M9.started = true;
  const s = d.s || {};
  for (const k of ['gold', 'food', 'water', 'hull', 'hullMax', 'sailHp', 'sailMax', 'planks', 'planksMax', 'crew', 'shipClass', 'fame', 'royal', 'notoriety', 'marque', 'cargo', 'year', 'mon', 'day', 'min',
    'fleetM8', 'fleetShips', 'shipOwned', 'shipLook', 'shipLookOwned', 'shipMods', 'invest', 'mkt', 'titleIdx', 'relics', 'crewList', 'crewAboard', 'bless', 'guild', 'polar', 'wanted']) {
    if (s[k] !== undefined) S[k] = s[k];
  }
  /* 2026-12-21 — 투자 진행·배당 · 희귀 부품 · 시세 파동 저장값 복원 (구세이브 호환: 없으면 초기화) */
  try {
    S.invProg = (s.upInv && s.upInv.prog) ? s.upInv.prog : {};
    S.invTotal = (s.upInv && s.upInv.total) ? s.upInv.total : {};
    S.invDiv = (s.upInv && s.upInv.div) ? s.upInv.div : null;
    S.gearOwned = (s.upGear && s.upGear.owned) ? s.upGear.owned : {};
    S.gearEquip = (s.upGear && s.upGear.equip) ? s.upGear.equip : {};
    S.wantedAt = (s.upGear && s.upGear.wantedAt) ? s.upGear.wantedAt : {};
    S.mktHist = (s.upMkt && s.upMkt.hist) ? s.upMkt.hist : null;
    S.mktMove = (s.upMkt && s.upMkt.move) ? s.upMkt.move : null;
    S.portTax = (s.upMkt && s.upMkt.tax) ? s.upMkt.tax : null;
    /* 1.1.8 — 7대 권역 은행 계좌 복원(구세이브에는 없으므로 없으면 초기화 — 자유 저장 침범 0) */
    S.bank = (s.bank && typeof s.bank === 'object') ? s.bank : null;
    if (typeof bankEnsure === 'function') { try { bankEnsure(); } catch (e2) { } }
    /* 1.1.9 — 7대 권역 창고·항차 보험 복원(없으면 초기화 — 자유 저장 침범 0) */
    S.wh = (s.wh && typeof s.wh === 'object') ? s.wh : null;
    if (typeof whEnsure === 'function') { try { whEnsure(); } catch (e2) { } }
    S.ins = (s.ins && typeof s.ins === 'object') ? s.ins : null;
    if (typeof insEnsure === 'function') { try { insEnsure(); } catch (e2) { } }
    if (typeof upEnsure === 'function') { try { upEnsure(); } catch (e2) { } }
  } catch (e) { }
  if (s.flags) S.flags = s.flags;
  /* 2026-12-23 — 발견한 항구(seen) 복원 (구세이브에는 없으므로 있으면만 반영) */
  try {
    if (Array.isArray(s.seenPorts) && typeof SEA !== 'undefined' && SEA.ports) {
      const _sp = {}; for (const id of s.seenPorts) _sp[id] = 1;
      for (const p of SEA.ports) { if (_sp[p.id] && !p.seen) { p.seen = true; SEA.discovered++; } }
    }
  } catch (e) { }
  /* 2026-12-23 — 유적 상태·발견 복원 (4-3 진행 차단 방지) */
  if (d.r) S.ruin = d.r;
  if (typeof M7_RUIN !== 'undefined' && (d.rs || (d.flags && d.flags.m9_ruinChart) || (S.flags && S.flags.m9_ruinChart))) M7_RUIN.seen = true;
  if (d.p2 && typeof p2Load === 'function') { try { p2Load(d.p2); } catch (e) { } }
  if (d.p3 && typeof p3Load === 'function') { try { p3Load(d.p3); } catch (e) { } }
  if (d.p4 && typeof p4Load === 'function') { try { p4Load(d.p4); } catch (e) { } }
  if (!S.cargo) S.cargo = {};
  try { if (typeof fleetSave === 'function') fleetSave(); } catch (e) { }
  $('#title').classList.add('hidden');
  M9.holdUntil = performance.now() + 1200; M9.needWalk = false; M9.doneWhere = '';
  m9ObjSync(true);
  syncHUD();
  const port = d.port || (m9Where().indexOf('port:') === 0 ? m9Where().slice(5) : '');
  const mode = d.mode || '';
  const enterScene = () => {
    fadeTo(() => {
      try {
        if (mode === 'sea') {
          /* 2026-12-23 — 저장한 바다 좌표·방향·출항항·자동항해 목적지 복원 */
          const sv = d.sea || null;
          SCENES.sea.enter(sv ? { depart: sv.depart || port || 'plymouth', keep: true } : { depart: port || 'plymouth' });
          if (sv) {
            if (typeof SEA !== 'undefined' && SEA.ship) { SEA.ship.x = sv.x; SEA.ship.y = sv.y; SEA.ship.a = sv.a; SEA.ship.v = 0; SEA.lastX = sv.x; SEA.lastY = sv.y; }
            if (sv.depart) { SEA.departPort = sv.depart; SEA.lastPort = sv.depart; }
            try { if (typeof seaCam === 'function') seaCam(); } catch (e2) { }
            if (sv.target) {
              const tg0 = (sv.target === 'serpent' && typeof M7_RUIN !== 'undefined') ? M7_RUIN : (typeof SEA !== 'undefined' ? SEA.ports.find(q => q.id === sv.target) : null);
              try { if (tg0 && typeof setAutoSail === 'function') setAutoSail(tg0); } catch (e2) { }
            }
          }
          return;
        }
        if (mode === 'battle') {
          /* 2026-12-22 — 해전 중 새로고침 후 이어하기: 바다 초기화 후 전투 스냅샷 복원 (없으면 바다로)
             바다 텍스처(04d·04e)가 아직 안 받아졌으면 SCENES.sea.enter 가 비동기로 미뤄질 수 있어
             — 바다가 실제로 열린 뒤에 전투를 복원한다 (안 그러면 잠시 뒤 바다 enter 가 전투 화면을 덮었다).
             바다 초기화 중 생기는 부수 변화(안개 발견 +50 G · 시간·식량 소모)는 되돌려
             골드·날짜가 저장값 그대로 전투로 이어진다. */
          const keepS = { gold: S.gold, food: S.food, water: S.water, year: S.year, mon: S.mon, day: S.day, min: S.min };
          const resumeBat = () => {
            try {
              S.gold = keepS.gold; S.food = keepS.food; S.water = keepS.water;
              S.year = keepS.year; S.mon = keepS.mon; S.day = keepS.day; S.min = keepS.min;
              toastClear(); syncHUD();
            } catch (e) { }
            /* 2026-12-24(8차) — 대본 해전(최종전 등) 복원: 기다리던 해전과 스텝 위치를 되살린다.
               이게 없으면 BAT.story=false 가 되어 최종전에서 도주가 열리고, 도주·승리 뒤 대본 도입부가 다시 떠서
               항구로 빠져나가지 못하는 루프가 됐다(영문 실기기 보고). 구세이브(awaitB 없음)도 현재 씬의 해전 스텝으로 추정. */
            try {
              const kind = (d.bat && d.bat.testKind) || '';
              if (d.awaitB && d.awaitB.kind) M9.awaitBattle = { kind: d.awaitB.kind };
              else if (kind) {
                const st = (typeof m9BattleStepAtBeat === 'function') ? m9BattleStepAtBeat(kind) : null;
                if (st) M9.awaitBattle = { kind: st.kind || kind };
              }
              if (kind) {
                const st2 = (typeof m9BattleStepAtBeat === 'function') ? m9BattleStepAtBeat(kind) : null;
                if (st2 && (d.si == null || !(d.si > 0))) M9.si = st2.si;
              }
            } catch (e) { }
            if (d.bat && typeof batResume === 'function') { try { batResume(d.bat); } catch (e) { } }
            try { if (d.p4boss && typeof BAT !== 'undefined' && BAT.p4Boss) { BAT.p4Boss.phase = clamp(d.p4boss.phase | 0, 1, 3); BAT.p4Boss.trans = d.p4boss.trans | 0; if (d.p4boss.base) Object.assign(BAT.p4Boss.base, d.p4boss.base);
              /* 9차 — 결산 버튼 사용 여부·지속 효과 복원 */
              BAT.p4Boss.finisherUsed = Object.assign({}, d.p4boss.finisherUsed || {}); BAT.p4Boss.gunCut = d.p4boss.gunCut | 0;
              BAT.p4Boss.chainRushBlock = d.p4boss.chainRushBlock | 0; BAT.p4Boss.accDebuffTurns = d.p4boss.accDebuffTurns | 0;
              BAT.p4Boss.critNext = d.p4boss.critNext ? { untilTurn: d.p4boss.critNext.untilTurn | 0, mul: d.p4boss.critNext.mul || 0.4 } : null;
              try { batUpdateCmd(); batHUD(); } catch (e) { } } } catch (e) { }
          };
          SCENES.sea.enter({ depart: port || 'plymouth' });
          if (S.mode === 'sea') resumeBat();
          else {
            let tries = 0;
            const iv = setInterval(() => {
              if (S.mode === 'sea') { clearInterval(iv); resumeBat(); }
              else if (++tries > 300) clearInterval(iv);
            }, 100);
          }
          return;
        }
        if (mode === 'plymouth' || mode.indexOf('ply_') === 0) { SCENES.plymouth.enter(); return; }
        if (mode === 'm8city' && typeof M8CITY_DATA !== 'undefined' && M8CITY_DATA[port]) { SCENES.m8city.enter({ port: port }); return; }
        if ((mode === 'm8port' || mode.indexOf('m8r_') === 0 || mode.indexOf('m8c_') === 0) && port) { SCENES.m8port.enter({ port: port }); return; }
        if (mode === 'ruin1' || mode === 'ruin2' || mode === 'ruin3') {
          /* 2026-12-23 — 유적 안에서 새로고침: 런던으로 튕기지 않고 저장한 층·자리로 돌아간다 */
          const fl = +mode.replace('ruin', '');
          const at = (d.rp && d.rp.length >= 2) ? [d.rp[0], d.rp[1]] : null;
          try { if (typeof m7Ensure === 'function') m7Ensure(); } catch (e2) { }
          SCENES['ruin' + fl].enter({ at: at });
          return;
        }
        if (M9_LONDON_MODES[mode]) { SCENES.port.enter(); return; }
        SCENES.plymouth.enter();
      } catch (e) { try { SCENES.port.enter(); } catch (e2) { } }
    });
  };
  /* 2026-12-21 — 복귀 첫 화면 배경이 아직 안 왔으면 검은 화면 대신 준비 안내 후 들어간다(이미 왔으면 0ms) */
  let waitKeys = [];
  if (mode === 'plymouth' || mode.indexOf('ply_') === 0 || !mode) waitKeys = ['bg.pz1', 'bg.pz2', 'bg.pz3'];
  else if (mode === 'port') waitKeys = ['bg.z1hero'];
  if (typeof window.__whenVoyageReady === 'function') window.__whenVoyageReady(waitKeys, enterScene); else enterScene();
  toast(T('항해를 이어갑니다', 'Continuing the voyage'), 1800);
  /* 1부 완료 지점(beat 28)이면 2부 Ch4-1 을 자연스럽게 연다 (52_p2_system.js) */
  setTimeout(() => { try { if (typeof p2OnContinue === 'function') p2OnContinue(); } catch (e) { } }, 900);
}

/* ---------------- 새 항해 ---------------- */
/* 2026-12-22 — 세이브가 있으면 덮어쓰기 전에 확인 창을 먼저 띄운다 */
function m9StartNew() {
  if (typeof P4 !== 'undefined' && P4 && P4._startingNg) return m9NewGame();
  const info = m9SaveInfo();
  if (!info) return m9NewGame();
  const d = info.d || {};
  const when = info.when;
  const where = d.beat != null ? m9SaveSceneName(d) : '';
  openSheet(T('새 항해', 'New voyage'),
    '<p>' + T('이미 항해가 저장되어 있습니다.', 'You already have a saved voyage.') + '</p>' +
    '<p style="font-size:calc(var(--u)*19);color:#c9b78f">' + T('저장 일시', 'Saved') + ': <b class="gold">' + when + '</b>' + (where ? ' · ' + where : '') + '</p>' +
    '<div class="sep"></div>' +
    '<p>' + T('「새 항해」를 시작하면 지금의 저장과 진행 상황을 <b class="bad">덮어씁니다</b>. 되돌릴 수 없습니다.',
      'Starting a new voyage will <b class="bad">overwrite</b> your current save and progress. This cannot be undone.') + '</p>',
    [[T('새로 시작 (덮어쓰기)', 'Start new (overwrite)'), () => { closeSheet(); m9NewGame(); }, 'primary'],
     ...(m9PartUnlocked(2) ? [[T('챕터 선택 (덮어쓰기)', 'Chapter Select (overwrite)'), () => { closeSheet(); m9OpenPartSelect(); }, 'ghost']] : []),
     [T('취소', 'Cancel'), closeSheet, 'ghost']]);
}
/* ---------------- 챕터 선택해서 시작 (2부 · 3부 · 4부) ----------------
   2026-12-24(8차) — 노광민 님 「엔딩까지 봤으면 2부 3부 4부 선택해서 시작하게 해줘」 → 문구 「챕터 선택 / Chapter Select」 확정.
   · 해금:  2부 = 1부 완결 저장(beat ≥ P2_START 또는 2부 이후 진입 기록)
            3부 = 2부 완결 저장(beat ≥ P3_START 또는 3부 이후 진입 기록)
            4부 = 3부 완결 저장(beat ≥ P4_START 또는 4부 진입 기록)
            엔딩까지 본 기록(cac.p4endings 1개 이상 · 저장의 p4_done · beat ≥ 씬 수)이 있으면 2·3·4부 모두 열림.
   · 시작 상태: m9ResetRun 뒤 1부 완결 보상(청동 열쇠·유적 지도·각인 3·유물 2)을 주고,
            3부는 2부(Ch4~Ch6), 4부는 2·3부(Ch4~Ch10) 장면의 fx(증언·단서·각인·깃·함대 지령 등, 선택 장면은 첫 갈래)를
            순서대로 적용해 그 부에 막 도달했을 때와 같은 상태를 만들고, 그 부에서 거쳐 간 항구를 발견 처리한다.
   · 각 부 시작은 기존 연결(p2StartPart2 · p3StartPart3 · p4StartPart4)을 그대로 쓴다. */
function m9SaveListAll() {
  const out = [];
  for (const sl of [null, 1, 2, 3]) {
    try { const info = m9SaveInfo(sl); if (info && info.d) out.push(info.d); } catch (e) { }
  }
  return out;
}
function m9EndingSeen() {
  try {
    if (typeof P4_ENDINGS_KEY !== 'undefined') {
      const a = JSON.parse(localStorage.getItem(P4_ENDINGS_KEY) || '[]');
      if (Array.isArray(a) && a.length) return true;
    }
  } catch (e) { }
  const total = (typeof m9Scenes === 'function') ? m9Scenes().length : 115;
  for (const d of m9SaveListAll()) {
    const fl = d.flags || {};
    if (fl.p4_done || fl.p4_ending) return true;
    if ((d.beat | 0) >= total) return true;
  }
  return false;
}
function m9PartUnlocked(part) {
  try {
    part = part | 0;
    if (part <= 1) return true;
    if (m9EndingSeen()) return true;
    const P2S = window.P2_START || 25, P3S = window.P3_START || 55, P4S = window.P4_START || 95;
    const total = (typeof m9Scenes === 'function') ? m9Scenes().length : 115;
    for (const d of m9SaveListAll()) {
      const fl = d.flags || {}, beat = d.beat | 0;
      if (beat >= total) return true;
      if (part === 2) {
        if (beat >= P2S || fl.p2 || fl.p2_start || fl.p2_started || fl.p3_started || fl.p4_started || fl.p4_done) return true;
      } else if (part === 3) {
        if (beat >= P3S || fl.p3_started || fl.p3_ch7 || fl.p3_done || fl.p4_started || fl.p4_done) return true;
      } else if (part === 4) {
        if (beat >= P4S || fl.p4_started || fl.p4_done) return true;
      }
    }
  } catch (e) { }
  return false;
}
function m9CanStartPart2() { return m9PartUnlocked(2); }
function m9PartStartInfo(part) {
  if (part === 1) return {
    n: 1, en: 'One',
    title: { ko: '1부 · 유리 뒤의 바다', en: 'Part One · The Sea Behind Glass' },
    sub: { ko: '1장~3장 · 빚의 항구에서 반쪽 약관까지', en: 'Chapters 1–3 · from the Port of Debt to the Half Clause' },
    desc: { ko: '1588년 4월. 플리머스의 빚에서, 에드워드 / 에블린으로 처음 시작합니다.', en: 'April 1588. Begin at the beginning in Plymouth’s debt as Edward or Evelyn.' },
    carry: { ko: '모든 기록을 새로 쓰기 시작합니다 (처음부터).', en: 'Starts from a clean slate.' },
    meta: { ko: '1부 1장 · 플리머스', en: 'Part One, Ch.1 · Plymouth' },
    need: { ko: '처음부터', en: 'From the beginning' }
  };
  if (part === 3) return {
    n: 3, en: 'Three',
    title: { ko: '3부 · 은과 화약의 동쪽', en: 'Part Three · Silver and Powder in the East' },
    sub: { ko: '3부 1~4장 · 마카오 밀수선에서 아조레스의 일곱 번째 증언까지', en: 'Chapters 1–4 · from the Macao smugglers to the seventh testimony at the Azores' },
    desc: { ko: '1588년 11월. 2부까지의 증언·단서·거울의 각인·발견 항구를 그대로 안고 인도양 고아 앞바다에서 돛을 올립니다.', en: 'November 1588. Carrying every testimony, clue, mirror clause and discovered harbour of Parts One–Two, set sail off Goa in the Indian Ocean.' },
    carry: { ko: '2부까지의 증언 · 단서 · 거울의 각인 · 발견 항구 · 함대 지령이 함께 주어집니다.', en: 'The testimony, clues, mirror clauses, discovered harbours and fleet decree of Parts One–Two come with you.' },
    meta: { ko: '3부 1장 · 동방으로 · 고아 앞바다', en: 'Part Three, Ch.1 · Eastward · off Goa' },
    need: { ko: '2부를 완료', en: 'Part Two is complete' }
  };
  if (part === 4) return {
    n: 4, en: 'Four',
    title: { ko: '4부 · 닻의 계절', en: 'Part Four · The Season of the Anchor' },
    sub: { ko: '4부 1~2장 · 리스본 청산소에서 최종 봉쇄전과 4대 엔딩까지', en: 'Chapters 1–2 · from the Lisbon clearing house to the final blockade and four endings' },
    desc: { ko: '1589년 겨울. 3부까지의 증언·단서·거울의 각인·발견 항구를 그대로 안고 리스본 앞바다에서 돛을 올립니다.', en: 'Winter 1589. Carrying every testimony, clue, mirror clause and discovered harbour of Parts One–Three, set sail off Lisbon.' },
    carry: { ko: '3부까지의 증언 · 단서 · 거울의 각인 · 발견 항구 · 함대 지령이 함께 주어집니다.', en: 'The testimony, clues, mirror clauses, discovered harbours and fleet decree of Parts One–Three come with you.' },
    meta: { ko: '4부 1장 · 겨울의 리스본 · 리스본 앞바다', en: 'Part Four, Ch.1 · Lisbon in Winter · off Lisbon' },
    need: { ko: '3부를 완료', en: 'Part Three is complete' }
  };
  return {
    n: 2, en: 'Two',
    title: { ko: '2부 · 같은 바다, 다른 거울', en: 'Part Two · The Same Sea, Other Mirrors' },
    sub: { ko: '2부 1~3장 · 봉쇄의 바다에서 닻의 이름까지', en: 'Chapters 1–3 · from the sea under blockade to the Anchor’s name' },
    desc: { ko: '1588년 5월. 1부를 건너뛰고 봉쇄된 리스본 남서 앞바다에서 돛을 올립니다.', en: 'May 1588. Skips Part One and begins off south-west Lisbon, under blockade.' },
    carry: { ko: '1부 완결 보상(청동 열쇠 · 유적 지도 · 각인 · 유물)과 발견 항구가 함께 주어집니다.', en: 'Part One’s completion rewards (bronze key · ruin chart · imprints · relics) and discovered harbours come with you.' },
    meta: { ko: '2부 1장 · 봉쇄의 바다 · 리스본 남서 앞바다', en: 'Part Two, Ch.1 · A Sea Under Blockade · off south-west Lisbon' },
    need: { ko: '1부를 완료', en: 'Part One is complete' }
  };
}
/* 이전 부 장면에 적힌 항구(city:/port:/room:<id>_xxx) — 그 부에서 거쳐 간 발견 항구 */
function m9PortsFromScenes(from, to) {
  const out = {};
  try {
    const ALL = m9Scenes();
    for (let i = from; i < to && i < ALL.length; i++) {
      const at = String((ALL[i] && ALL[i].at) || '');
      let mm = at.match(/^(?:city|port):([a-z_0-9]+)$/);
      if (!mm) mm = at.match(/^room:([a-z_0-9]+)_(?:inn|trade|ship|guild|temple|throne|tavern|shipyard|customs|bank|exchange|insurance|chandlery|coffeehouse|tailor|blackmarket|warehouse)$/);
      if (mm) out[mm[1]] = 1;
    }
  } catch (e) { }
  return out;
}
/* 이전 부 장면의 fx 를 순서대로 적용 — 증언·단서·깃·각인·보상·함대 지령이 실제 플레이와 같게 쌓인다.
   if 조건 스텝은 조건이 맞을 때만, 선택 장면(c)은 첫 번째 갈래를 기본으로 적용한다. */
function m9ReplayFxRange(from, to) {
  try {
    const ALL = m9Scenes();
    try { window.__m9QuietUntil = performance.now() + 5000; } catch (e) { }
    for (let i = from; i < to && i < ALL.length; i++) {
      const sc = ALL[i]; if (!sc) continue;
      for (const st of (sc.steps || [])) {
        if (!st) continue;
        if (st.if && !(M9.flags && M9.flags[st.if])) continue;
        if (st.t === 'fx' && st.fx) { try { m9Fx(st.fx); } catch (e) { } }
        else if (st.t === 'c') { const o = (st.o || [])[0]; if (o && o.fx) { try { m9Fx(o.fx); } catch (e) { } } }
      }
    }
  } catch (e) { }
  try { toastClear(); } catch (e) { }
}
function m9StartPart2Fresh() { m9StartPartFresh(2); }
function m9StartPartFresh(part) {
  part = clamp(part | 0, 1, 4);
  /* 1.1.29 (#17) — 1부도 고를 수 있다: 처음부터 새로 시작 */
  if (part === 1) { try { window.__M9_NEWGAME_COUNT = (window.__M9_NEWGAME_COUNT || 0); } catch (e) { } m9NewGame(); return; }
  /* 나머지 모듈(2·3·4부 시스템)이 아직 받아지는 중이면 다 실린 뒤에 시작한다 */
  if (!window.__SCRIPTS_READY_DONE && typeof window.__whenScriptsReady === 'function') {
    try { voyageLoadUI(true, T('항해를 준비하는 중…', 'Preparing the voyage…')); } catch (e) { }
    window.__whenScriptsReady(() => { try { voyageLoadUI(false); } catch (e) { } m9StartPartFresh(part); });
    return;
  }
  m9ResetRun();
  M9.started = true;
  const ALL = m9Scenes();
  const P2S = window.P2_START || 25, P3S = window.P3_START || 55, P4S = window.P4_START || 95;
  const start = part === 2 ? P2S : (part === 3 ? P3S : P4S);
  for (let i = 0; i < start && i < ALL.length; i++) { if (ALL[i] && ALL[i].id) M9.seen[ALL[i].id] = 1; }
  /* 1부 완결 보상 — 2부부터 시작과 같은 기본 상태 (청동 열쇠·유적 지도·각인 3·유물 2) */
  M9.flags = M9.flags || {};
  M9.flags.imprint = 3; M9.flags.bronzeKey = 1; M9.flags.ruinChart = 1; M9.flags.p1_done = 1;
  M9.flags.martin = 1;   /* 1.1.19 — 2부부터는 1-8 에서 합류한 마틴 홀이 처음부터 함께 있다 */
  S.flags = S.flags || {}; S.flags.m9_bronzeKey = 1; S.flags.m9_ruinChart = 1; S.flags.m9_martin = 1;
  try { if (typeof M7_RUIN !== 'undefined') M7_RUIN.seen = true; } catch (e) { }
  try { if (typeof m6AddRelic === 'function') { m6AddRelic(); m6AddRelic(); } } catch (e) { }
  const disc = { london: 1, plymouth: 1, dover: 1, bristol: 1 };
  if (part >= 3) {
    try { if (typeof p2Begin === 'function') p2Begin(); } catch (e) { }
    m9ReplayFxRange(P2S, start);
    const pp = m9PortsFromScenes(0, start);
    for (const k in pp) disc[k] = 1;
    disc.goa = 1;                       /* 3부 시작 정박지 */
  }
  if (part >= 4) { try { if (typeof p3Begin === 'function') p3Begin(); } catch (e) { } }
  try {
    for (const pid in disc) { const p = SEA.ports.find(q => q.id === pid); if (p && !p.seen) p.seen = true; }
    SEA.discovered = SEA.ports.filter(p => p.seen).length;
  } catch (e) { }
  const tt0 = $('#title'); if (tt0) tt0.classList.add('hidden');
  try { $('#m9obj').classList.add('hidden'); } catch (e) { }
  try { toastClear(); } catch (e) { }
  if (part === 2) { try { p2StartPart2(); } catch (e) { } return; }
  if (part === 3) { try { if (typeof p3StartPart3 === 'function') p3StartPart3(); } catch (e) { } return; }
  try { if (typeof p4StartPart4 === 'function') p4StartPart4(); } catch (e) { }
}
/* 부 선택 시트 — 열린 부는 카드로 고르고, 잠긴 부는 🔒 와 해금 조건을 보여 준다.
   1.1.29 (#16·#17) — 1부도 넣어 처음부터 다시 확인할 수 있게 하고, 잠긴 부를 누르면
   현재 진행도와 함께 «2부를 완료하면 열립니다. 현재 2부 6장 진행 중»처럼 안내한다. */
function m9ProgressNow() {
  let part = 1;
  for (const n of [4, 3, 2]) { if (m9PartUnlocked(n)) { part = n; break; } }
  let beat = 0;
  try { beat = Math.max(0, M9.beat | 0); } catch (e) { }
  try { const d = m9SaveInfo(); if (d && d.d && (d.d.beat | 0) > beat) beat = d.d.beat | 0; } catch (e) { }
  try { if (m9EndingSeen()) return { part: 4, label: T('4부 완료', 'Part Four complete') }; } catch (e) { }
  const sc = (typeof m9Scene === 'function') ? m9Scene(beat) : null;
  const sp = (sc && sc.part) ? sc.part : part;
  const lab = (typeof m9PartChapterLabel === 'function') ? m9PartChapterLabel(sc || { part: sp, ch: 1 }) : (sp + '부');
  return { part: sp, label: lab + T(' 진행 중', ' in progress') };
}
function m9OpenPartSelect() {
  const rows = [1, 2, 3, 4].map(n => {
    const i = m9PartStartInfo(n), un = m9PartUnlocked(n);
    return '<div class="pcard" data-pickpart="' + n + '" data-locked="' + (un ? '0' : '1') + '" style="' + (un ? 'cursor:pointer' : 'cursor:pointer;opacity:.78;filter:grayscale(.45)') + '">' +
      '<div class="prow"><span class="pname">' + T(i.title.ko, i.title.en) + '</span><span class="pstar">' + (un ? '⚓' : '🔒') + '</span></div>' +
      '<div class="psub">' + T(i.sub.ko, i.sub.en) + '</div>' +
      (un
        ? ('<div class="pdesc">' + T(i.desc.ko, i.desc.en) + '</div><div class="pmeta"><span>' + T(i.meta.ko, i.meta.en) + '</span></div>')
        : ('<div class="psub" style="margin-top:calc(var(--u)*3);color:#8a2a12;font-weight:700">' + T(i.need.ko + '해야 열립니다.', 'Opens once ' + i.need.en + '.') + '</div>')) +
      '</div>';
  }).join('');
  const head = '<p style="font-size:calc(var(--u)*16);color:#d8c8a4;line-height:1.45;margin-bottom:calc(var(--u)*8)">' +
    T('고른 부의 첫 장부터 시작합니다. 뒤 부를 고르면 이전 부의 진행(증언·단서·각인·발견 항구·보상)은 그대로 이어집니다.',
      'Begin at the first chapter of the part you choose. Picking a later part carries over the progress of the earlier parts (testimony, clues, clauses, harbours, rewards).') + '</p>';
  openSheet(T('챕터 선택', 'Chapter Select'), head + rows, [[T('닫기', 'Close'), closeSheet, 'ghost']]);
  document.querySelectorAll('#modalBody [data-pickpart]').forEach(el => {
    el.onclick = () => {
      const n = parseInt(el.getAttribute('data-pickpart'), 10);
      if (!n) return;
      if (!m9PartUnlocked(n)) {
        /* 1.1.29 (#16) — 잠긴 부: 반응 없음 대신 현재 진행도와 함께 안내 */
        const i = m9PartStartInfo(n);
        const pr = m9ProgressNow();
        try { sfx('click', .2); } catch (e) { }
        toast(T(n + '부는 ' + i.need.ko + '하면 열립니다. 현재 ' + pr.label + '.', 'Part ' + n + ' opens once ' + i.need.en + '. Now: ' + pr.label + '.'), 3200);
        return;
      }
      try { sfx('click', .3); } catch (e) { }
      m9ConfirmPartStart(n);
    };
  });
}
function m9ConfirmPartStart(part) {
  const i = m9PartStartInfo(part || 2);
  const EN = { 1: 'One', 2: 'Two', 3: 'Three', 4: 'Four' };
  const titleKo = i.n + '부부터 시작', titleEn = 'Start from Part ' + (EN[i.n] || 'One');
  openSheet(T(titleKo, titleEn),
    '<p>' + (i.n === 1 ? T('처음부터 ' + i.title.ko + ' — ' + i.meta.ko + ' — 를 새로 시작합니다.', 'Begins ' + i.title.en + ' — ' + i.meta.en + ' — from the very start.')
      : T('이전 부를 건너뛰고 ' + i.title.ko + ' — ' + i.meta.ko + ' — 에서 시작합니다.', 'Skips the earlier parts and begins ' + i.title.en + ' — ' + i.meta.en + '.')) + '</p>' +
    '<p style="font-size:calc(var(--u)*18);color:#c9b78f">' + T(i.carry.ko, i.carry.en) + '</p>' +
    '<div class="sep"></div><p>' + T('지금의 저장은 <b class="bad">덮어씁니다</b>.', 'Your current save will be <b class="bad">overwritten</b>.') + '</p>',
    [[T(i.n + '부부터 시작 (덮어쓰기)', titleEn + ' (overwrite)'), () => { closeSheet(); m9StartPartFresh(i.n); }, 'primary'],
     [T('취소', 'Cancel'), closeSheet, 'ghost']]);
}
function m9ResetRun() {
  S.gold = 1200; S.food = 80; S.water = 90;
  S.hull = 520; S.hullMax = 520; S.sailHp = 200; S.sailMax = 200;
  S.planks = 5; S.planksMax = 5;
  /* 2026-12-23 — 선원 수 통일: 항구(6명)·해전(40/40)이 서로 다른 숫자를 보여주던 것 → 현재 배의 해전 정원으로 시작 */
  S.crew = (typeof m5CrewMax === 'function') ? m5CrewMax() : 6;
  window.__hudPrevGold = null;
  S.shipClass = 'caravel';
  S.year = 1588; S.mon = 4; S.day = 12; S.min = 10 * 60;
  /* 2026-12-26 (1.0.3) — 새 항해는 바람도 처음(-0.7 북동풍)부터. 직전 항해의 동적 풍향·목표를 이어받지 않는다 */
  try { S.wind = { a: -0.7, s: 6.2 }; if (typeof SEA !== 'undefined' && SEA.wx) { SEA.wx.windTargetA = -0.7; SEA.wx.windT = 45 + Math.random() * 20; } } catch (e) { }
  S.cargo = {}; S.flags = { pirate: true };
  S.fame = 0; S.royal = 0; S.notoriety = 0; S.marque = null; S.relics = [];
  S.ruin = null; S.inv = {};
  /* 2부 상태 초기화 — 5척 함대·투자·시세·장교·함대 편성 */
  S.fleetM8 = 0; S.fleetShips = []; S.shipOwned = { caravel: true }; S.shipLook = { paint: 'orig', sail: 'none', figure: 'none', flag: 'hawk' }; S.shipLookOwned = {}; S.shipMods = {};
  S.invest = { london: 1, plymouth: 1, lisbon: 1 }; S.mkt = null; S.titleIdx = 0; S.crewList = []; S.crewAboard = {}; S.bless = null; S.guild = null;
  /* 2026-12-21 — 4대 시스템 상태 초기화 */
  S.invProg = {}; S.invTotal = {}; S.invDiv = null; S.gearOwned = {}; S.gearEquip = {}; S.wantedAt = {};
  S.mktHist = null; S.mktMove = null; S.portTax = null; S.wanted = { accepted: {}, defeated: {} };
  S.bank = null;   /* 1.1.8 — 새 항해는 7대 권역 은행 계좌(대출·예금)도 초기화 */
  S.wh = null; S.ins = null;   /* 1.1.9 — 새 항해는 7대 권역 창고·항차 보험도 초기화 */
  try { localStorage.removeItem('cac.fleet'); } catch (e) { }
  try { if (typeof p2Reset === 'function') p2Reset(); } catch (e) { }
  try { if (typeof p3Reset === 'function') p3Reset(); } catch (e) { }
  try { if (typeof p4Reset === 'function') p4Reset(); } catch (e) { }
  try { if (typeof TAVX !== 'undefined') TAVX.where = 'london'; } catch (e) { }
  M9.flags = {}; M9.seen = {}; M9.tut = {}; M9.obj = null; M9.beat = 0; M9.si = 0;
  M9.started = true; M9.awaitBattle = null; M9.battleDone = 0;
  M9.needWalk = false; M9.doneWhere = ''; M9.chainSmooth = false; M9.resumeBeat = -1; M9.resumeSi = 0;
  try { if (typeof M7_RUIN !== 'undefined') M7_RUIN.seen = false; } catch (e) { }
  try { if (typeof SEA !== 'undefined' && SEA.ports) { SEA.discovered = 0; for (const p of SEA.ports) { p.seen = !!p.home; if (p.seen) SEA.discovered++; } } } catch (e) { }
  try { M9.hero = localStorage.getItem('cac.m9hero') === 'evelyn' ? 'evelyn' : 'edward'; } catch (e) { M9.hero = 'edward'; }
  try { S.mode = 'title'; } catch (e) { }
  syncHUD();
}
function m9NewGame() {
  m9ResetRun();
  /* 「새 항해 시작」 → 타이틀 글자·버튼은 즉시 걷고 원화만 배경으로 남긴 채 1-1 이름 선택부터 */
  const tt0 = $('#title');
  if (tt0) { tt0.classList.add('pick'); tt0.classList.remove('leave', 'await'); }
  try { M9.seen['1-1'] = 1; } catch (e) { }   /* 1-1 은 이름 선택과 함께 시작된다 */
  /* 인트로는 타이틀 원화 위에 얹는다 — 플리머스로 넘어갈 때 타이틀을 닫는다 */
  $('#m9obj').classList.add('hidden');
  M9.steps = (m9Scene(0) || {}).steps || [];
  M9.si = 0;
  M9.on = true;
  M9.lockTap = true;
  m9Open();
  /* 2026-12-21 — 누른 즉시(인위적 260ms 지연 제거) 이름 선택 UI를 같은 프레임에 그린다 */
  M9.holdUntil = 0; M9.needWalk = false; M9.doneWhere = '';
  try { window.__M9_NEWGAME_COUNT = (window.__M9_NEWGAME_COUNT || 0) + 1; } catch (e) { }
  m9Step();
}

/* ---------------- 진행 감시 ---------------- */
function m9AtMatch(sc, w) {
  const at = sc.at;
  if (at === 'chain') return true;
  if (Array.isArray(at)) return at.some(a => m9AtMatch({ at: a }, w));
  if (at === w) return true;
  /* 2026-12-18 — 같은 항구라도 큰 도시는 m8city(city:), 작은 부두는 m8port(port:) 로 모드가 갈린다.
     대본의 port:<id> 는 city:<id> 와 같은 항구로 본다 (도버·브리스틀이 1×2 m8city 로 바뀐 뒤). */
  if (typeof at === 'string' && typeof w === 'string' && at.indexOf(':') > 0 && w.indexOf(':') > 0) {
    const a = at.split(':'), b = w.split(':');
    if (a[1] === b[1] && ((a[0] === 'port' && b[0] === 'city') || (a[0] === 'city' && b[0] === 'port'))) return true;
  }
  return false;
}
/* 2026-12-24(8차) — 현재 대본 beat(씬) 안에서 kind 와 같은 해전 스텝을 찾는다 (해전 중 새로고침 복원용) */
function m9BattleStepAtBeat(kind) {
  try {
    if (!M9 || !M9.started) return null;
    const sc = m9Scene(M9.beat); if (!sc || !sc.steps) return null;
    for (let i = 0; i < sc.steps.length; i++) {
      const st = sc.steps[i];
      if (st && st.t === 'b' && (!kind || (st.kind || 'sloop') === kind)) return { kind: st.kind || 'sloop', si: i };
    }
  } catch (e) { }
  return null;
}
function m9Tick() {
  if (!M9.started) return;
  try { if (!M9.on && typeof m8rrStoryCue === 'function') m8rrStoryCue(m9Scene(M9.beat)); } catch (e) { }
  try { if (typeof m7SyncSeen === 'function') m7SyncSeen(); } catch (e) { }
  try { m9GoalBadge(); } catch (e) { }
  const now = performance.now();
  /* 해전이 끝나기를 기다리는 장면 */
  if (M9.awaitBattle) {
    try {
      if (S.mode === 'battle') {
        if (BAT && BAT.over) { M9.battleDone = 1; M9.battleRes = BAT.result || ''; }
        return;
      }
      const abKind = (M9.awaitBattle && M9.awaitBattle.kind) || '';
      if (M9.battleDone) {
        const res = M9.battleRes || '';
        const won = !(res === 'defeat' || res === 'flee' || res === 'enemy-escaped');   /* 2026-12-18 — 패배·도주는 장면을 넘기지 않고 재도전 */
        M9.awaitBattle = null; M9.battleDone = 0; M9.battleRes = '';
        M9.steps = M9.steps || (m9Scene(M9.beat) || {}).steps || [];
        if (!won) {
          if (abKind === 'black_anchor_final') { try { p4BossOnDefeat(); } catch (e) { } return; }   /* 2026-12-25(10차) — 최종전은 재도전 루프 없이 패배 시트·항구 귀환 */
          const sb = M9.steps[M9.si] || {};
          M9.awaitBattle = { kind: sb.kind || 'sloop' };
          M9.on = true;
          toast(T('해전에서 물러설 수 없다 — 다시 맞서자', 'There is no turning back — face them again'), 2200);
          setTimeout(() => { try { fadeTo(() => SCENES.battle.enter({ testKind: M9.awaitBattle && M9.awaitBattle.kind })); } catch (e) { } }, 900);
          return;
        }
        M9.on = true;
        m9Open();
        M9.si++;
        M9.lockTap = true;             /* 첫 스텝이 뜨기 전 탭으로 다음 씬을 건너뛰지 않게 */
        setTimeout(() => m9Step(), 420);
      }
    } catch (e) { M9.awaitBattle = null; }
    return;
  }
  if (M9.on || M9.dv) return;
  if (now < M9.holdUntil) return;
  if (M9.tutQueue) { const k = M9.tutQueue; M9.tutQueue = null; m9Tut(k); return; }
  if (M9.tutCur) return;
  const modal = document.querySelector('.modal:not(.hidden)');
  if (modal) return;
  if (document.querySelector('#dlg:not(.hidden)')) return;
  if (S.mode === 'title' || S.mode === 'battle') return;
  const sc = m9Scene(M9.beat);
  if (!sc) return;
  if (sc.at === 'newgame') return;
  const w = m9Where();
  if (sc.at === 'sea' && M9.modeT < 1.6) return;
  if (sc.at === 'ruin3' && !(S.ruin && S.ruin.solved)) return;
  if (!m9AtMatch(sc, w)) return;
  /* 2026-12-26(1.0.5) — 방금 끝난 그 자리에서 연달아 같은 방·도시 씬을 자동 재생하지 않는다 (바다 연속 씬은 예외) */
  if (m9ChainBlocked(sc, w)) return;
  M9.steps = sc.steps || [];
  M9.si = 0;
  /* 2026-12-26 (1.0.7) — 9-2 중복 재생 수정: 새로고침·이어하기로 씬 도중(si>0) 복귀했으면
     처음(si=0)부터 다시 틀지 않고 저장된 스텝부터 이어서 재생한다. */
  try {
    if (M9.resumeBeat === M9.beat && M9.resumeSi > 0) {
      M9.si = Math.min(M9.steps.length - 1, M9.resumeSi);
      M9.resumeBeat = -1; M9.resumeSi = 0;
    }
  } catch (e) { }
  /* 2026-12-25(10차) — 최종전 패배 뒤 정비하고 다시 출항하면 대본 처음이 아니라 마지막 전술 한 줄(마틴) 직전부터 */
  try {
    if (M9.flags && M9.flags.p4_boss_retry && sc.id === 'c11-7' && M9.si === 0) {
      const bi = M9.steps.findIndex(x => x && x.t === 'b');
      if (bi > 0) M9.si = bi - 1;
    }
  } catch (e) { }
  M9.on = true;
  M9.lockTap = true;
  M9.needWalk = false; M9.doneWhere = '';
  m9Open();
  m9StepSoon();
}
/* 2026-12-26(1.0.5) — 씬이 끝난 직후에는 같은 자리(방·도시)라도 다음 씬을 곧바로 자동 재생하지 않는다.
   플레이어가 걸어 나가거나(다른 곳으로 이동) 행동 버튼을 눌러야 다음 씬이 열린다. 바다 위 연속 항해 씬은 예외. */
function m9ChainBlocked(sc, w) {
  try {
    if (!M9 || !sc) return false;
    if (!M9.needWalk) return false;
    if (sc.at === 'sea' || w === 'sea') return false;       /* 바다 위 연속 씬은 그대로 자동 진행 */
    /* 2026-12-26 (1.0.7) — 같은 방에서 이어지는 연속 씬은 막지 않는다(예: 10-2~10-5 아조레스 주점, 11-3~11-5 리스본 상회) */
    if (w && w.indexOf('room:') === 0 && m9AtMatch(sc, w)) return false;
    return w === M9.doneWhere;
  } catch (e) { return false; }
}
/* 행동 버튼(대화하기 등)을 눌렀을 때 — 같은 자리에서 기다리던 다음 씬이 있으면 그 씬을 연다 */
function m9ActionGate() {
  try {
    if (M9.on || M9.dv || !M9.started) return false;
    if (M9.tutCur || M9.tutQueue) return false;
    if (document.querySelector('.modal:not(.hidden)') || document.querySelector('#dlg:not(.hidden)') || document.querySelector('#m9c:not(.hidden)')) return false;
    const sc = m9Scene(M9.beat); if (!sc) return false;
    if (sc.at === 'sea' || sc.at === 'newgame') return false;
    if (!M9.needWalk) return false;
    const w = m9Where();
    if (w !== M9.doneWhere) return false;
    if (!m9AtMatch(sc, w)) return false;
    M9.steps = sc.steps || [];
    M9.si = 0;
    try {
      if (M9.resumeBeat === M9.beat && M9.resumeSi > 0) { M9.si = Math.min(M9.steps.length - 1, M9.resumeSi); M9.resumeBeat = -1; M9.resumeSi = 0; }
    } catch (e) { }
    M9.chainSmooth = false;
    M9.on = true; M9.lockTap = true; M9.needWalk = false; M9.doneWhere = '';
    m9Open();
    m9StepSoon();
    return true;
  } catch (e) { return false; }
}
/* 2026-12-26(1.0.5) — 같은 자리에서 다음 씬을 기다리는 중인가 (행동 버튼·'!' 표식용) */
function m9PendingHere() {
  try {
    if (!M9 || !M9.started || M9.on || M9.dv) return false;
    if (!M9.needWalk) return false;
    if (M9.tutCur || document.querySelector('.modal:not(.hidden)') || document.querySelector('#dlg:not(.hidden)')) return false;
    const sc = m9Scene(M9.beat); if (!sc) return false;
    if (sc.at === 'sea' || sc.at === 'newgame') return false;
    const w = m9Where();
    return w === M9.doneWhere && m9AtMatch(sc, w);
  } catch (e) { return false; }
}
/* 다음 씬이 「지금 서 있는 도시의 건물·방」을 목표로 하고 아직 시작 전이면 그 목표를 돌려준다 ('!' 표식) */
function m9PendingTarget() {
  try {
    if (!M9 || !M9.started || M9.on || M9.dv || !M9.needWalk) return null;
    const q = m9QuestTarget();
    return q || null;
  } catch (e) { return null; }
}
function m9StepSoon() { setTimeout(() => { if (M9.on) m9Step(); }, 220); }

/* 모드 체류 시간 */
setInterval(() => {
  const m = S.mode || '';
  if (m !== M9.lastMode) { M9.lastMode = m; M9.modeT = 0; }
  else M9.modeT += 0.15;
}, 150);
/* 2026-12-24(8차) — 타이틀 「챕터 선택」 버튼: m9Tick 은 M9.started 전엔 일찍 빠지므로 따로 묶는다.
   해금된 부가 하나라도 있으면(2부 해금) 보이고, 누르면 2·3·4부 선택 시트를 연다. */
function m9BindTitleParts() {
  const b = $('#btnPartPick');
  if (!b) return;
  const can = m9PartUnlocked(2);
  const want = can ? '' : 'none';
  if (b.style.display !== want) b.style.display = want;
  if (!b._partBound) {
    b._partBound = 1;
    b.onclick = () => {
      try { sfx('click', .3); } catch (e) { }
      try { m9OpenPartSelect(); } catch (e) { }
    };
  }
}
setInterval(() => { try { m9BindTitleParts(); } catch (e) { } }, 250);
try { m9BindTitleParts(); } catch (e) { }
setInterval(m9Tick, 150);

/* ---------------- 입력 연결 ---------------- */
(function m9Bind() {
  const ov = $('#m9c');
  if (ov) ov.addEventListener('pointerdown', e => {
    e.preventDefault();
    try { window.__m9OvPtr = (e.pointerId != null ? e.pointerId : null); } catch (er) { }
    m9Tap();
  }, { passive: false });
  /* 1.1.20 — m9Close 직후(420ms)의 click 은 삼킨다 — 대화를 닫은 탭이 아래 버튼을 누르지 않게(캡처 단계)
     1.1.25 — 도버 2-1 「크로퍼드가 도장을 찍는다…」 마지막 대사에서 손가락을 420ms 넘게 누르고 있다가 떼면
     (느린 탭·길게 누르기) 1.1.20 가드가 이미 끝나 있어, 방금 드러난 「교역소」 칩 위로 click 이 떨어져
     교역소 실내로 들어가 버렸다. 이제는 ① 닫기가 시작된 그 손가락(pointer id)이 떼질 때까지 기다렸다가
     '뗀 순간 + 400ms'까지 가드를 늘리고, ② 가드 동안에는 click 뿐 아니라 pointerdown/up·touch·mouse·dblclick
     도 모두 삼킨다(합성 click·지연 click·긴 누르기 뒤 click 포함). 제스처가 끝나고 400ms 가 지나면
     새로 누르는 정상 탭(교역소 입장 포함)은 그대로 동작한다. */
  const M9_BLEED_MS = 400;
  const m9GuardOn = () => { const u = window.__m9ClickGuardUntil || 0; return !!u && performance.now() < u; };
  const m9Swallow = e => {
    try { e.stopPropagation(); e.preventDefault(); } catch (er) { }
    try { if (e.stopImmediatePropagation) e.stopImmediatePropagation(); } catch (er) { }
  };
  try {
    const m9EndOv = e => {
      const id = (e && e.pointerId != null) ? e.pointerId : null;
      const cp = window.__m9ClosePtr;
      if (cp != null && (id == null || id === cp) && (e.type === 'pointerup' || e.type === 'pointercancel')) {
        window.__m9ClosePtr = null;
        if (window.__m9OvPtr === cp) window.__m9OvPtr = null;
        window.__m9ClickGuardUntil = Math.max(window.__m9ClickGuardUntil || 0, performance.now() + M9_BLEED_MS);
        m9Swallow(e);                      /* 닫은 손가락의 pointerup/pointercancel 자체도 아래 UI 에 닿지 않게 */
        return;
      }
      if (window.__m9OvPtr != null && id != null && id === window.__m9OvPtr) window.__m9OvPtr = null;
    };
    addEventListener('pointerup', m9EndOv, true);
    addEventListener('pointercancel', m9EndOv, true);
    ['pointerdown', 'pointerup', 'pointercancel', 'mousedown', 'mouseup', 'click', 'dblclick', 'auxclick', 'contextmenu', 'touchstart', 'touchend', 'touchcancel'].forEach(n => {
      addEventListener(n, e => {
        if ((e.type === 'pointerup' || e.type === 'pointercancel') && window.__m9ClosePtr != null && e.pointerId === window.__m9ClosePtr) return;   /* 위 m9EndOv 가 먼저 처리 */
        if (m9GuardOn()) m9Swallow(e);
      }, { capture: true, passive: false });
    });
  } catch (e) { }
  addEventListener('keydown', e => {
    if (!M9.on) return;
    if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); m9Tap(); }
  });
  const tn = $('#m9tutNext'), ts = $('#m9tutSkip');
  if (tn) tn.onclick = e => { e.stopPropagation(); m9TutNext(); };
  if (ts) ts.onclick = e => { e.stopPropagation(); m9TutClose(); };
  const dv = $('#m9diveBtn');
  if (dv) dv.onclick = e => { e.stopPropagation(); m9DiveTap(); };
  const ob = $('#m9obj');
  if (ob) ob.onclick = e => { e.stopPropagation(); m9Journal(); };
  const eb = $('#m9endBtn'), et = $('#m9endTitle');
  if (eb) eb.onclick = e => { e.stopPropagation(); m9EndingClose(false); };
  if (et) et.onclick = e => { e.stopPropagation(); m9EndingClose(true); };
  /* 타이틀 버튼 — 새 항해는 1-1 부터, 이어서 하기는 세이브 복원 */
  const bs = $('#btnStart'), bc = $('#btnCont');
  if (bs) bs.onclick = () => m9StartNew();
  if (bc) bc.onclick = () => m9Continue();
  /* 2026-12-18 — 타이틀이 뜨자마자(스크립트가 다 받아지기 전에) 누른 클릭은 셸 선행 로더가
     __START_REQ 에 담아 둔는다. 부트(bootTitle)가 끝난 뒤 그 요청을 그대로 실행한다. */
  window.__START_HANDLER_READY = true;
  if (window.__BOOTED && window.__START_REQ && typeof window.__consumeStartReq === 'function') { try { window.__consumeStartReq(); } catch (e) { } }
  /* 컷신·튜토리얼 중에는 액션 버튼이 먹지 않게 */
  const _main = mainAction;
  mainAction = function () { if (M9.on || M9.tutCur || M9.dv) return true; return _main(); };
  /* 치트 — 스토리 이동 (검수용) */
  const _cheat = runCheat;
  runCheat = function (raw) {
    const c = String(raw || '').trim();
    let mm = c.match(/^(?:스토리|story)\s*(리셋|reset)?\s*(\d+)?$/i);
    if (mm) {
      closeCheat();
      if (mm[1]) {
        m9ResetRun(); m9Save(); toast(T('스토리를 처음으로 되돌렸습니다', 'Story reset'), 1800);
        return;
      }
      if (mm[2]) {
        const n = clamp(parseInt(mm[2], 10) - 1, 0, m9Scenes().length - 1);
        M9.beat = n; M9.si = 0; M9.started = true;
        if (n >= 1) M9.seen['1-1'] = 1;   /* 이름 선택(1-1)은 이미 지난 것으로 */
        M9.steps = (m9Scene(n) || {}).steps || [];
        M9.on = true; m9Open(); m9StepSoon();
        toast(T('스토리 ' + (n + 1) + '씬', 'Story scene ' + (n + 1)), 1500);
        return;
      }
      M9.started = true;
      if (M9.on) { M9.si++; m9Step(); }
      else {
        M9.steps = (m9Scene(M9.beat) || {}).steps || [];
        M9.si = 0; M9.on = true; m9Open(); m9StepSoon();
      }
      return;
    }
    if (/^(튜토리얼|tutorial)\s*(바다|배|sea)?$/.test(c)) { closeCheat(); m9Tut('sea'); return; }
    if (/^(튜토리얼|tutorial)\s*(도시|걷기|city)?$/.test(c)) { closeCheat(); m9Tut('city'); return; }
    return _cheat(raw);
  };
  /* 저작권 — 메뉴(설정 역할) 하단에 이미 있으므로, 타이틀·설정·엔딩 3곳 확인용 */
})();

/* ---------------- 2026-12-23 — 자동 저장 강화 ----------------
   씬 종료 때만 저장하던 탓에 도중에 새로고침하면 골드·화물·보급·위치가 마지막 씬으로 롤백됐다.
   · 8초마다 + 페이지 숨김/이탈(pagehide·visibilitychange) + 주요 행동 직후(window.m9AutoSave) 저장.
   · 대화·컷신·전투·시트 중에도 저장하되 전투 중이면 bat 스냅샷이 함께 담긴다. */
window.m9AutoSave = function () {
  try { if (typeof M9 !== 'undefined' && M9 && M9.started && S.mode !== 'title' && typeof m9Save === 'function') m9Save(true); } catch (e) { }
};
setInterval(() => {
  try {
    if (typeof M9 !== 'undefined' && M9 && M9.started && S.mode !== 'title' && typeof m9Save === 'function') m9Save(true);
  } catch (e) { }
}, 8000);
try {
  addEventListener('pagehide', () => { try { window.m9AutoSave(); } catch (e) { } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { try { window.m9AutoSave(); } catch (e) { } } });
} catch (e) { }

/* ---------------- 검수용 공개 API ---------------- */
function m9ConsumeStartReq() {
  const k = window.__START_REQ; if (!k || !window.__BOOTED) return;
  window.__START_REQ = null;
  try { const tt = $('#title'); if (tt) tt.classList.remove('await'); } catch (e) { }
  try { if (k === 'cont') m9Continue(); else if (typeof m9StartNew === 'function') m9StartNew(); else m9NewGame(); } catch (e) { }
}
window.__consumeStartReq = m9ConsumeStartReq;
window.m9QA = {
  state() {
    return {
      started: M9.started, on: M9.on, beat: M9.beat, id: (m9Scene(M9.beat) || {}).id || null,
      seen: Object.keys(M9.seen).length, obj: M9.obj ? m9L(M9.obj) : null, where: m9Where(),
      hero: M9.hero, tut: Object.keys(M9.tut), await: M9.awaitBattle ? M9.awaitBattle.kind : null,
      modal: !!document.querySelector('.modal:not(.hidden)'), line: ($('#m9cTx') || {}).textContent || ''
    };
  },
  tap() { m9Tap(); },
  playScene(n) {
    M9.started = true; M9.beat = clamp(n - 1, 0, m9Scenes().length - 1); M9.si = 0;
    M9.steps = (m9Scene(M9.beat) || {}).steps || []; M9.on = true; m9Open(); m9StepSoon();
  },
  hero(k) { M9.hero = k; },
  save() { return m9Save(); },
  info() { return m9SaveInfo(); },
  tut(k) { m9Tut(k); },
  close() { M9.on = false; m9Close(); },
  end() { m9Ending(); }
};
