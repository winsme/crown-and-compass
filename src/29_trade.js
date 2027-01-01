/* =========================================================================
   29 — M3 교역 : 교역품 47종 · 항구별 시세(평상/호황/폭등/폭락) · 적재/손익 · 항구 투자(발전도)
   · 데이터 원본: data/ports_v3.json (1단계 35교역품) + data/goods.json (무게·변동성) + PHASE1_PLAN 5.1
   · 1.2 4단계 (2027-01-02) 경제 논리 정상화 — 지역 계수(특산 산지 -22% · 수요 +12% · 타 권역 희소 +35% · 번영 +2%/Lv)를
     매입가·매도가 양쪽에 똑같이 반영한다. 매입가 = 시장가치 × (1+매입수수료) × 매입 우대, 매도가 = 시장가치 × (1-매도수수료) × 매도 우대.
     → 어느 항구에서도 매도가 < 매입가(최소 1 G 차이). 우대가 겹쳐도 trSellOrderGuard(최외곽 래퍼)가 매입가 - 1 G 에서 멈춘다.
   · 권역 특산 차별화 — 각 항구는 그 권역 산지(local) · 대표 특산(spec) · 숨은 특산(hidden)만 취급한다(trSoldHere / trBuyRows).
   · 세율: 매입 3% → 1%(발전도 5), 매도 7% → 5%(발전도 5)
   · 투자 5등급: 2,000 / 8,000 / 25,000 / 60,000 / 150,000 G (PHASE1_PLAN 5.1)
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* ---------------- 분류 ---------------- */
const TR_CATS = {
  grain_salt: { ko: '식량·소금', en: 'Food & Salt' },
  spice: { ko: '향신료', en: 'Spices' },
  textile: { ko: '섬유', en: 'Textiles' },
  metal: { ko: '금속', en: 'Metals' },
  craft: { ko: '공예·사치', en: 'Craft & Luxury' },
  material: { ko: '자재', en: 'Naval Stores' },
  misc: { ko: '기타', en: 'Sundries' }
};
const TR_CAT_KEYS = ['grain_salt', 'spice', 'textile', 'metal', 'craft', 'material', 'misc'];

/* ---------------- 교역품 47종 (data/ports_v3.json · data/goods.json · 2026-12-21 동아시아 신규 5종) ---------------- */
const TR_GOODS = [
  { id: 'wheat', ko: '밀', en: 'Wheat', cat: 'grain_salt', base: 12, vol: 1, vola: 'L' },
  { id: 'pickled_herring', ko: '청어절임', en: 'Pickled herring', cat: 'grain_salt', base: 18, vol: 1, vola: 'L' },
  { id: 'dried_cod', ko: '건조대구', en: 'Dried cod', cat: 'grain_salt', base: 22, vol: 1, vola: 'L' },
  { id: 'salt', ko: '소금', en: 'Salt', cat: 'grain_salt', base: 14, vol: 1, vola: 'L' },
  { id: 'olive_oil', ko: '올리브유', en: 'Olive oil', cat: 'grain_salt', base: 30, vol: 2, vola: 'M' },
  { id: 'sugar', ko: '설탕', en: 'Sugar', cat: 'grain_salt', base: 56, vol: 3, vola: 'M' },
  { id: 'pepper', ko: '후추', en: 'Pepper', cat: 'spice', base: 90, vol: 2, vola: 'H' },
  { id: 'cinnamon', ko: '계피', en: 'Cinnamon', cat: 'spice', base: 110, vol: 2, vola: 'H' },
  { id: 'saffron', ko: '사프란', en: 'Saffron', cat: 'spice', base: 320, vol: 1, vola: 'H' },
  { id: 'wool_cloth', ko: '모직물', en: 'Wool cloth', cat: 'textile', base: 46, vol: 2, vola: 'M' },
  { id: 'linen', ko: '리넨', en: 'Linen', cat: 'textile', base: 52, vol: 2, vola: 'M' },
  { id: 'silk', ko: '비단', en: 'Silk', cat: 'textile', base: 150, vol: 1, vola: 'H' },
  { id: 'hemp_cloth', ko: '삼베', en: 'Hemp cloth', cat: 'textile', base: 30, vol: 2, vola: 'L' },
  { id: 'carpet', ko: '카펫', en: 'Carpet', cat: 'textile', base: 88, vol: 4, vola: 'M' },
  { id: 'iron', ko: '철', en: 'Iron', cat: 'metal', base: 26, vol: 3, vola: 'L' },
  { id: 'copper', ko: '구리', en: 'Copper', cat: 'metal', base: 34, vol: 3, vola: 'M' },
  { id: 'tin', ko: '주석', en: 'Tin', cat: 'metal', base: 40, vol: 3, vola: 'M' },
  { id: 'silver_ingot', ko: '은괴', en: 'Silver ingot', cat: 'metal', base: 210, vol: 2, vola: 'H' },
  { id: 'glassware', ko: '유리그릇', en: 'Glassware', cat: 'craft', base: 74, vol: 2, vola: 'M' },
  { id: 'clock', ko: '시계', en: 'Clock', cat: 'craft', base: 180, vol: 1, vola: 'H' },
  { id: 'instrument', ko: '악기', en: 'Musical instrument', cat: 'craft', base: 96, vol: 3, vola: 'M' },
  { id: 'sea_chart', ko: '해도', en: 'Sea chart', cat: 'craft', base: 240, vol: 1, vola: 'H' },
  { id: 'perfume', ko: '향유', en: 'Perfume', cat: 'craft', base: 68, vol: 1, vola: 'M' },
  { id: 'coral', ko: '산호', en: 'Coral', cat: 'craft', base: 150, vol: 2, vola: 'H' },
  { id: 'timber', ko: '목재', en: 'Timber', cat: 'material', base: 16, vol: 4, vola: 'L' },
  { id: 'oak', ko: '참나무', en: 'Oak', cat: 'material', base: 26, vol: 4, vola: 'L' },
  { id: 'tar', ko: '타르', en: 'Tar', cat: 'material', base: 22, vol: 3, vola: 'L' },
  { id: 'hemp', ko: '대마', en: 'Hemp', cat: 'material', base: 30, vol: 3, vola: 'M' },
  { id: 'rope', ko: '밧줄', en: 'Rope', cat: 'material', base: 36, vol: 2, vola: 'L' },
  { id: 'canvas', ko: '돛천', en: 'Sailcloth', cat: 'material', base: 44, vol: 2, vola: 'M' },
  { id: 'ironware', ko: '철물', en: 'Ironware', cat: 'material', base: 24, vol: 1, vola: 'L' },
  { id: 'gunpowder', ko: '화약', en: 'Gunpowder', cat: 'misc', base: 70, vol: 1, vola: 'H' },
  { id: 'amber', ko: '호박', en: 'Amber', cat: 'misc', base: 130, vol: 1, vola: 'H' },
  { id: 'tobacco', ko: '담배', en: 'Tobacco', cat: 'misc', base: 84, vol: 2, vola: 'H' },
  { id: 'furniture', ko: '가구', en: 'Furniture', cat: 'misc', base: 58, vol: 4, vola: 'L' },
  /* ── 2부 신규 7종 (DESIGN.md 8.4) ── */
  { id: 'dried_meat', ko: '말린고기', en: 'Dried meat', cat: 'grain_salt', base: 26, vol: 1, vola: 'L' },
  { id: 'clove', ko: '정향', en: 'Cloves', cat: 'spice', base: 130, vol: 2, vola: 'H' },
  { id: 'cotton_cloth', ko: '면직물', en: 'Cotton cloth', cat: 'textile', base: 38, vol: 2, vola: 'M' },
  { id: 'gold_dust', ko: '금가루', en: 'Gold dust', cat: 'metal', base: 480, vol: 1, vola: 'H' },
  { id: 'herb', ko: '약초', en: 'Herbs', cat: 'misc', base: 36, vol: 2, vola: 'M' },
  { id: 'fur', ko: '모피', en: 'Furs', cat: 'craft', base: 95, vol: 2, vola: 'H' },
  { id: 'ivory', ko: '상아', en: 'Ivory', cat: 'craft', base: 190, vol: 3, vola: 'H' },
  /* ── 2026-12-21 3부 동아시아 한·일·중 현지화 신규 5종 ── */
  { id: 'ginseng', ko: '인삼', en: 'Ginseng', cat: 'misc', base: 165, vol: 1, vola: 'H' },
  { id: 'celadon', ko: '청자', en: 'Celadon', cat: 'craft', base: 140, vol: 1, vola: 'H' },
  { id: 'porcelain', ko: '청화백자', en: 'Blue-and-white porcelain', cat: 'craft', base: 175, vol: 1, vola: 'H' },
  { id: 'tea', ko: '차', en: 'Tea', cat: 'misc', base: 95, vol: 1, vola: 'M' },
  { id: 'lacquerware', ko: '칠기', en: 'Lacquerware', cat: 'craft', base: 135, vol: 1, vola: 'H' }
];
const TR_GOOD_BY_ID = {};
for (const g of TR_GOODS) TR_GOOD_BY_ID[g.id] = g;
function trGood(gid) { return TR_GOOD_BY_ID[gid]; }
function trGoodName(g) { return LANG === 'en' ? g.en : g.ko; }
function trCatName(cat) { const c = TR_CATS[cat]; return c ? (LANG === 'en' ? c.en : c.ko) : cat; }

/* ---------------- 항구 3곳 (런던 · 플리머스 · 리스본) ----------------
   region: west_eu / iberia — 타 권역 희소품은 매입·매도 모두 +35%(먼 권역 수요지)
   local : 그 권역에서 나는 물건 — 그 항구가 실제로 파는 기본 목록(같은 권역이면 희소 프리미엄 없음)
   hidden: 발전도로 열리는 숨겨진 특산품(해금 후 매입·매도 모두 특산 -22% 적용) */
const TR_PORTS = {
  london: {
    id: 'london', ko: '런던', en: 'London', region: 'west_eu',
    spec: ['wool_cloth', 'clock'], dem: ['silk', 'pepper'], hidden: { 2: 'sea_chart', 3: 'saffron' },
    local: ['wheat', 'pickled_herring', 'dried_cod', 'wool_cloth', 'linen', 'hemp_cloth', 'iron', 'tin',
      'clock', 'instrument', 'tar', 'oak', 'rope', 'canvas', 'ironware', 'gunpowder', 'tobacco',
      'furniture', 'sea_chart', 'glassware', 'perfume', 'amber']
  },
  plymouth: {
    id: 'plymouth', ko: '플리머스', en: 'Plymouth', region: 'west_eu',
    spec: ['pickled_herring', 'wool_cloth'], dem: ['timber', 'tar'], hidden: { 2: 'amber', 3: 'silver_ingot' },
    local: ['wheat', 'pickled_herring', 'dried_cod', 'wool_cloth', 'linen', 'hemp_cloth', 'iron', 'tin',
      'clock', 'instrument', 'tar', 'oak', 'rope', 'canvas', 'ironware', 'gunpowder', 'tobacco',
      'furniture', 'sea_chart', 'glassware', 'perfume', 'amber']
  },
  lisbon: {
    id: 'lisbon', ko: '리스본', en: 'Lisbon', region: 'iberia',
    spec: ['salt', 'sugar'], dem: ['timber', 'wheat'], hidden: { 2: 'coral', 3: 'silk' },
    local: ['salt', 'sugar', 'olive_oil', 'silver_ingot', 'coral', 'silk', 'carpet', 'pepper',
      'cinnamon', 'saffron', 'copper', 'hemp_cloth', 'hemp']
  }
};
const TR_PORT_IDS = ['london', 'plymouth', 'lisbon'];
function trPortDef(pid) { return TR_PORTS[pid]; }
function trPortName(pid) { const p = TR_PORTS[pid]; return p ? (LANG === 'en' ? p.en : p.ko) : pid; }

/* ---------------- 발전도(투자 등급) ---------------- */
const TR_INVEST_COST = [2000, 8000, 25000, 60000, 150000];   /* 1→2, 2→3, 3→4, 4→5 */
const TR_LEVEL_NAMES = [
  { ko: '조그마한 포구', en: 'Small Haven' },
  { ko: '교역항', en: 'Trading Port' },
  { ko: '번화항', en: 'Bustling Port' },
  { ko: '대항', en: 'Great Port' },
  { ko: '왕실 항구', en: 'Royal Haven' }
];
function trLevel(pid) { trInit(); return clamp(S.invest[pid] || 1, 1, 5); }
function trLevelName(lv) { const n = TR_LEVEL_NAMES[clamp(lv, 1, 5) - 1]; return LANG === 'en' ? n.en : n.ko; }
function trInvestCost(lv) { return lv >= 5 ? null : TR_INVEST_COST[lv - 1]; }

/* ---------------- 시세 상태 ---------------- */
const TR_STATES = {
  calm: { ko: '평상', en: 'Calm', mult: 1.00, color: '#a99a76' },
  boom: { ko: '호황', en: 'Boom', mult: 1.18, color: '#8ee39a' },
  spike: { ko: '폭등', en: 'Spike', mult: 1.42, color: '#ffd980' },
  crash: { ko: '폭락', en: 'Crash', mult: 0.76, color: '#ff9d7a' }
};
function trStateInfo(st) { return TR_STATES[st] || TR_STATES.calm; }
function trStateLabel(st) { const s = trStateInfo(st); return LANG === 'en' ? s.en : s.ko; }

/* ---------------- 상태 초기화 ---------------- */
function trDayOrd() { return S.year * 360 + (S.mon - 1) * 30 + S.day; }
function trRng() {
  S.mkt.seed = (Math.imul(S.mkt.seed, 1103515245) + 12345) & 0x7fffffff;
  return S.mkt.seed / 0x7fffffff;
}
function trBaseS(pid, gid) {
  const p = TR_PORTS[pid];
  if (p.spec.indexOf(gid) >= 0) return 0.86;
  if (p.dem.indexOf(gid) >= 0) return 1.10;
  return 1.0;
}
/* ---------------- 1.2 4단계 — 경제 논리 정상화: 매입·매도 공통 가격 구조 ----------------
   예전에는 타 권역 수입 +35%를 매도가에만 얹어서, 같은 항구에서 '매입 17 G / 매도 21 G' 같은
   역전(사면 싸고 바로 팔면 비싼)이 생겼다. 이제 산지·수요·희소성 계수는 시장가치 하나로 묶어
   매입가 = 시장가치 × (1+매입수수료) × 매입 우대, 매도가 = 시장가치 × (1-매도수수료) × 매도 우대
   로 계산한다. 두 가격이 같은 시장가치를 쓰므로 수수료·우대가 없으면 항상 매도가 < 매입가다. */
const TR_SPEC_MULT = 0.78, TR_DEM_MULT = 1.12, TR_FOREIGN_MULT = 1.35, TR_LV_STEP = 0.02;
function trIsForeign(pid, gid) {
  const p = TR_PORTS[pid]; if (!p) return false;
  if (trIsSpec(pid, gid)) return false;            /* 특산·숨은 특산은 그 항구 고유 산지 */
  return p.local.indexOf(gid) < 0;
}
function trPortFactor(pid, gid) {
  const p = TR_PORTS[pid]; if (!p) return 1;
  let f = 1;
  if (trIsSpec(pid, gid)) f *= TR_SPEC_MULT;       /* 산지 특산 -22% */
  if (p.dem.indexOf(gid) >= 0) f *= TR_DEM_MULT;   /* 지역 수요 +12% */
  if (trIsForeign(pid, gid)) f *= TR_FOREIGN_MULT; /* 타 권역 희소 +35% */
  return f;
}
/* 오늘 이 항구·이 물건의 시장 가치 배수(수수료·흥정·매매 우대 전) — 매입가·매도가가 같은 값을 쓴다 */
function trMarketMult(pid, gid, svOv) {
  const g = TR_GOOD_BY_ID[gid]; if (!g) return 0;
  const m = trPortMkt(pid);
  const sv = svOv != null ? svOv : (m.s[gid] == null ? trBaseS(pid, gid) : m.s[gid]);
  let mult = sv * trCatMult(pid, g.cat) * trSeasonMult(g.cat) * trPortFactor(pid, gid);
  mult *= 1 + TR_LV_STEP * (trLevel(pid) - 1);     /* 번영도 — 매입·매도 공통(+2%/Lv) */
  return mult;
}
/* 2026-12-21 — 시세 파동: 대량 매매 10개마다 ±6%(1개당 ±0.006) · 기준가 대비 최대 ±30% */
const TR_MKT_STEP = 0.006, TR_MKT_CAP = 0.30;
function trClampS(pid, gid, v) {
  const b = trBaseS(pid, gid);
  return clamp(v, b * (1 - TR_MKT_CAP), b * (1 + TR_MKT_CAP));
}
function trPortMkt(pid) {
  if (!S.mkt.p[pid]) S.mkt.p[pid] = { s: {}, used: {}, cat: {} };
  const m = S.mkt.p[pid];
  for (const g of TR_GOODS) if (m.s[g.id] == null) m.s[g.id] = trBaseS(pid, g.id);
  for (const c of TR_CAT_KEYS) if (!m.cat[c]) m.cat[c] = { st: 'calm', until: S.mkt.day + 2 };
  return m;
}
function trInit() {
  if (typeof S === 'undefined' || !S) return;
  if (!S.cargo) S.cargo = {};
  if (!S.invest) S.invest = { london: 1, plymouth: 1, lisbon: 1 };
  if (S.lastVoyage === undefined) S.lastVoyage = null;
  if (!S.mkt) S.mkt = { seed: 15880412, day: trDayOrd(), p: {} };
  if (!S.mkt.p) S.mkt.p = {};
  /* 1.1.29 (2027-01-01) — 성능: trBuyPrice·trStockLeft·trCargoUsed 등이 매번 trInit() 을 부르는데
     예전에는 그때마다 62개 항구 × 47품목 시세표를 전부 순회했다(교역 매입 탭 한 번에 51만 회 호출 → 10초 멈춤).
     이미 이 항구 목록으로 시세표를 만들어 두었으면 O(1) 로 빠져나온다. */
  if (S.mkt._initRef === TR_PORT_IDS && S.mkt._initN === TR_PORT_IDS.length && S.mkt._initOk) return;
  for (const pid of TR_PORT_IDS) trPortMkt(pid);
  S.mkt._initRef = TR_PORT_IDS; S.mkt._initN = TR_PORT_IDS.length; S.mkt._initOk = 1;
}
function trRollState() {
  const r = trRng();
  const days = 1 + Math.floor(trRng() * 3);
  let st = 'calm';
  if (r < 0.50) st = 'calm';
  else if (r < 0.70) st = 'boom';
  else if (r < 0.83) st = 'spike';
  else if (r < 0.94) st = 'crash';
  return { st: st, until: S.mkt.day + days };
}
function trCatState(pid, cat) {
  trInit();
  const m = trPortMkt(pid);
  let cs = m.cat[cat];
  if (!cs || S.mkt.day >= cs.until) {
    cs = m.cat[cat] = trRollState();
  }
  return cs;
}
function trCatMult(pid, cat) { return trStateInfo(trCatState(pid, cat).st).mult; }
function trSeasonMult(cat) {
  const i = TR_CAT_KEYS.indexOf(cat);
  return 1 + 0.025 * Math.sin((S.mon / 12) * TAU + i * 0.9);
}
/* 하루가 지날 때 — 수급(S) 0.06 회복 · 재고 한도 리셋 · 시세 상태 재추첨 */
function trOnNewDay() {
  trInit();
  const today = trDayOrd();
  if (today <= S.mkt.day) return;
  let steps = Math.min(30, today - S.mkt.day);
  while (steps-- > 0) {
    S.mkt.day++;
    for (const pid of TR_PORT_IDS) {
      const m = trPortMkt(pid);
      for (const g of TR_GOODS) {
        const base = trBaseS(pid, g.id);
        const cur = m.s[g.id];
        const d = base - cur;
        m.s[g.id] = trClampS(pid, g.id, cur + clamp(d, -0.06, 0.06));
        m.used[g.id] = 0;
        if (typeof upMktOnDay === 'function') { try { upMktOnDay(pid, g.id); } catch (e) { } }
      }
      for (const c of TR_CAT_KEYS) {
        const cs = m.cat[c];
        if (!cs || S.mkt.day >= cs.until) m.cat[c] = trRollState();
      }
    }
  }
}
function mktOnDayChange() { if (typeof trOnNewDay === 'function') { try { trOnNewDay(); } catch (e) { } } }
/* QA·이벤트용 — 특정 항구·분류 시세를 강제로 지정 */
function trForceState(pid, cat, st, days) {
  trInit();
  const m = trPortMkt(pid);
  m.cat[cat] = { st: TR_STATES[st] ? st : 'calm', until: S.mkt.day + (days || 2) };
  return m.cat[cat];
}

/* ---------------- 해금 · 가격 ---------------- */
function trUnlockLv(pid, gid) {
  const p = TR_PORTS[pid], g = TR_GOOD_BY_ID[gid];
  if (!p || !g) return 1;
  let need = g.base >= 300 ? 3 : g.base >= 130 ? 2 : 1;
  if (p.spec.indexOf(gid) >= 0) need = 1;            /* 그 항구의 대표 특산품은 처음부터 */
  if (p.hidden[2] === gid) need = 2;                 /* 숨겨진 특산품 — 발전도 2 */
  if (p.hidden[3] === gid) need = 3;                 /* 숨겨진 특산품 — 발전도 3 */
  return need;
}
/* 1.2 4단계 — 권역 특산 차별화: 항구는 그 권역 산지(local)·대표 특산(spec)·숨은 특산(hidden)만 취급한다.
   다른 권역의 사치품·특산품은 그 산지까지 가야 싸게 살 수 있다. */
function trSoldHere(pid, gid) {
  const p = TR_PORTS[pid]; if (!p) return false;
  if (trIsSpec(pid, gid)) return true;
  return p.local.indexOf(gid) >= 0;
}
function trUnlocked(pid, gid) { return trSoldHere(pid, gid) && trLevel(pid) >= trUnlockLv(pid, gid); }
function trIsSpec(pid, gid) {
  const p = TR_PORTS[pid];
  return p.spec.indexOf(gid) >= 0 || p.hidden[2] === gid || p.hidden[3] === gid;
}
function trFeeBuy(pid) {
  let f = 0.03 - 0.005 * (trLevel(pid) - 1);
  if (typeof m6TradeFeeCut === 'function') { try { f -= m6TradeFeeCut() + m6RelicBonus('trade'); } catch (e) { } }
  /* 1.1.29 (#57) — 그 항구 주점 접객원이 단골(2단계)이면 매입 수수료 0.5%p 인하 */
  try { if (typeof hostessFeeCut === 'function') f -= hostessFeeCut(pid); } catch (e) { }
  /* 2026-12-22 — 주인공 특기: 에블린 호크는 매입 관세 1% 절감 */
  try { if (typeof M9 !== 'undefined' && M9 && M9.hero === 'evelyn') f -= 0.01; } catch (e) { }
  return Math.max(0.004, f);
}
function trFeeSell(pid) {
  let f = 0.07 - 0.005 * (trLevel(pid) - 1);
  if (typeof m6TradeFeeCut === 'function') { try { f -= m6TradeFeeCut(); } catch (e) { } }
  /* 1.1.29 (#57) — 그 항구 주점 접객원이 단골(2단계)이면 매도 수수료 0.5%p 인하 */
  try { if (typeof hostessFeeCut === 'function') f -= hostessFeeCut(pid); } catch (e) { }
  /* 1.1.29 Phase5 (#51) — 오늘 이 항구 흥정 성공 시 매도 수수료 -1.5%p */
  try { const _bg = trBargainState(pid); if (_bg && _bg.ok) f -= (_bg.sellFee || 0); } catch (e) { }
  return Math.max(0.01, f);
}
function trLimit(pid) { return 20 + 10 * (trLevel(pid) - 1); }
function trStockLeft(pid, gid) {
  trInit();
  const m = trPortMkt(pid);
  return Math.max(0, trLimit(pid) - (m.used[gid] || 0));
}
function trBuyPrice(pid, gid, svOv) {
  trInit();
  const g = TR_GOOD_BY_ID[gid]; if (!g) return 0;
  let mult = trMarketMult(pid, gid, svOv);
  /* 1.1.29 Phase5 (#51) — 오늘 이 항구 흥정 성공 시 매입가 -4% */
  const _bg = trBargainState(pid); if (_bg && _bg.ok) mult *= (1 - (_bg.buy || 0));
  return Math.max(1, Math.round(g.base * mult * (1 + trFeeBuy(pid))));
}
/* ---------------- 1.1.29 Phase5 (#51) — 흥정 · 계약 · 대량 할인 ---------------- */
const TR_BULK_MIN = 12, TR_BULK_DISC = 0.03;
function trBulkFactor(qty) { return (qty >= TR_BULK_MIN) ? (1 - TR_BULK_DISC) : 1; }
function trBargainState(pid) {
  try { trInit(); const m = trPortMkt(pid); return (m.bargain && m.bargain.day === S.mkt.day) ? m.bargain : null; } catch (e) { return null; }
}
const TR_CONTRACT_PREMIUM = 1.12, TR_CONTRACT_DAYS = 8;
function trContractOffer(pid) {
  try {
    trInit();
    const p = TR_PORTS[pid]; if (!p) return null;
    const list = (p.dem && p.dem.length ? p.dem : p.spec).slice();
    if (!list.length) return null;
    const gid = list[(S.mkt.day + pid.length) % list.length];
    const g = TR_GOOD_BY_ID[gid]; if (!g) return null;
    const qty = 8 + 2 * (trLevel(pid) - 1);
    const price = Math.round(trSimSellRev(pid, gid, qty) * TR_CONTRACT_PREMIUM);
    return { pid: pid, gid: gid, qty: qty, price: price, dueDay: S.mkt.day + TR_CONTRACT_DAYS };
  } catch (e) { return null; }
}
function trContractActive() {
  try {
    trInit();
    const c = S.tradeContract; if (!c) return null;
    if (S.mkt.day > c.dueDay) { S.tradeContract = null; return null; }
    return c;
  } catch (e) { return null; }
}
function trContractSign(pid) {
  trInit();
  if (trContractActive()) { toast(T('이미 진행 중인 계약이 있습니다 — 먼저 이행하거나 기한을 넘기세요', 'A contract is already active — fulfil it or let it lapse'), 2200); return false; }
  const o = trContractOffer(pid); if (!o) return false;
  S.tradeContract = o;
  const g = TR_GOOD_BY_ID[o.gid];
  toast(T('📜 계약 체결 — ' + trPortName(pid) + '에 ' + trGoodName(g) + ' ' + o.qty + '개, ' + (o.dueDay - S.mkt.day) + '일 안에 (약정 ' + num(o.price) + ' G)', '📜 Contract signed — ' + o.qty + ' ' + trGoodName(g) + ' to ' + trPortName(pid) + ' within ' + (o.dueDay - S.mkt.day) + ' days (' + num(o.price) + ' G)'), 3200);
  try { sfx('coin', .3); } catch (e) { }
  return true;
}
function trContractFulfill(pid) {
  trInit();
  const c = trContractActive(); if (!c || c.pid !== pid) return false;
  const g = TR_GOOD_BY_ID[c.gid], h = S.cargo && S.cargo[c.gid];
  if (!g || !h || h.qty < c.qty) { toast(T('계약 물량이 부족합니다 — ' + trGoodName(g) + ' ' + c.qty + '개 필요 (보유 ' + ((h && h.qty) || 0) + ')', 'Not enough cargo — need ' + c.qty + ' ' + trGoodName(g)), 2200); return false; }
  const q = c.qty, price = c.price;
  h.qty -= q; if (h.qty <= 0) delete S.cargo[c.gid];
  S.gold += price; try { if (typeof goldWhy === 'function') goldWhy('계약 판매', 'contract sale'); } catch (e) { }
  S.tradeContract = null;
  syncHUD();
  try { sfx('coin', .4); } catch (e) { }
  toast(T('📜 계약 이행 완료 — ' + trGoodName(g) + ' ' + q + '개 · +' + num(price) + ' G', '📜 Contract fulfilled — ' + q + ' ' + trGoodName(g) + ' · +' + num(price) + ' G'), 3000);
  try { if (window.m9AutoSave) window.m9AutoSave(); } catch (e) { }
  return true;
}
function trBargainTry(pid) {
  trInit();
  const m = trPortMkt(pid);
  if (m.bargain && m.bargain.day === S.mkt.day) { toast(T('오늘 이 항구에서는 이미 흥정했습니다', 'You have already haggled here today'), 1800); return false; }
  let ch = 0.45 + Math.min(0.25, (S.fame || 0) * 0.002) + (trLevel(pid) - 1) * 0.05;
  try { if (typeof hostessLv === 'function' && hostessLv(pid) >= 2) ch += 0.10; } catch (e) { }
  ch = clamp(ch, 0.30, 0.90);
  const ok = (typeof trRng === 'function' ? trRng() : Math.random()) < ch;
  m.bargain = ok ? { day: S.mkt.day, ok: 1, buy: 0.04, sellFee: 0.015 } : { day: S.mkt.day, ok: 0 };
  if (ok) {
    toast(T('🤝 흥정 성공 — 오늘 이 항구 매입가 -4% · 매도 수수료 -1.5%p', '🤝 Haggled — buy prices −4% and sell fee −1.5pp here today'), 2600);
    try { sfx('coin', .3); } catch (e) { }
  } else {
    toast(T('🤝 흥정 실패 — 오늘은 물러섰습니다 (성공 확률 ' + Math.round(ch * 100) + '%)', '🤝 Haggle failed — backed off today (' + Math.round(ch * 100) + '% chance)'), 2200);
  }
  return ok;
}
/* 1.1.29 (#6) — 같은 항구에서 사서 그 자리에서 되파는 '무한 돈벌이' 차단.
   화물마다 어느 항구에서 샀는지(c.by = { 항구: 수량 })를 기록해 두고, 같은 항구에서 팔면
   ① 재판매 수수료 20%를 떼고 ② 재판매 상한(매입가의 88%)을 씌운다.
   1.2 4단계 — 매입가·매도가가 같은 시장가치를 쓰게 되면서 같은 항구 매입→매도는 그 자체로 이미 손해다
   (매입가 ×1.03 vs 매도가 ×0.95 → 약 -8%, 여기에 재판매 수수료 20%가 더 붙는다).
   → 같은 항구 매입→즉시 매도는 어떤 우대가 겹쳐도 항상 손해다. */
const TR_RESALE_FEE = 0.20;
/* 1.1.29 (#6) — 같은 항구 재판매가는 그 항구 매입가의 88%를 넘지 못한다(상한).
   번영도·특산 할인·루트·깃발 보너스가 겹쳐도 같은 항구 사서 되팔기는 항상 손해. */
const TR_RESALE_CAP = 0.88;
let TR_SP_LOCAL = 0;
let TR_FAC_LOCAL = -1;
let TR_ORDER_GUARD_OFF = 0;
function trSamePortQty(pid, gid, qty) {
  try {
    const c = S.cargo && S.cargo[gid];
    if (!c || !(qty > 0) || !c.by || typeof c.by !== 'object') return 0;
    return Math.min(qty, Math.max(0, c.by[pid] | 0));
  } catch (e) { return 0; }
}
function trSellPrice(pid, gid, svOv) {
  trInit();
  const g = TR_GOOD_BY_ID[gid]; if (!g) return 0;
  /* 1.1.29 (#6) — 같은 항구 재판매 물량인가. trSellPrice 를 감싸는 래퍼들(36·61·66·68)이
     인자를 줄여 넘겨도 유지되도록 4번째 인자 대신 전역 표시를 읽는다. */
  const samePort = !!TR_SP_LOCAL;
  /* 1.2 4단계 — 매입가와 똑같은 시장가치를 쓴다(지역 수요·희소성·산지·번영 계수의 좌우 대칭) */
  let mult = trMarketMult(pid, gid, svOv);
  if (samePort) mult *= (1 - TR_RESALE_FEE);           /* 같은 항구 재판매 수수료 20% */
  let sellBonus = 0;
  if (typeof m6SellBonus === 'function') { try { sellBonus = m6SellBonus(); } catch (e) { } }
  return Math.max(1, Math.round(g.base * mult * (1 - trFeeSell(pid)) * (1 + sellBonus)));
}
/* 1.2 4단계 — 경제 논리 불변 조건: 어느 항구에서도 표시·체결되는 매도가는 매입가보다 항상 낮다(최소 1 G 차이).
   매도 우대(거상의 길·깃발·장교·계승 등)가 겹쳐 매도가가 매입가를 넘으려 하면 매입가 − 1 G 에서 멈춘다.
   힘은 trSellGuardInstall 이 지금의 trSellPrice(모든 래퍼 바깥)을 한 겹 더 감싸고, 블랙마켓 물품(암시장 전용 시세)은 건너뛴다. */
function trSellOrderGuard(pid, gid, p, svOv) {
  if (TR_ORDER_GUARD_OFF) return p;
  try {
    const g = TR_GOOD_BY_ID[gid]; if (!g || g.bm) return p;
    if (!TR_PORTS[pid]) return p;
    let bp = 0; try { bp = trBuyPrice(pid, gid, svOv); } catch (e) { bp = 0; }
    if (bp > 1 && p > bp - 1) p = bp - 1;
  } catch (e) { }
  return p;
}
/* 매도가 래퍼들을 모두 씌운 뒤, 가장 바깥에 상한을 다시 덮어쓴다(73 로드 직후·68 자유 모드 훅 설치 직후에 부른다).
   나중에 추가되는 래퍼(68 루트·깃발 배율)까지 적용된 최종값이 항상 매입가 - 1 G 아래에 오도록. */
function trSellGuardInstall() {
  try {
    if (typeof trSellPrice !== 'function' || trSellPrice._orderGuarded) return;
    const _s = trSellPrice;
    trSellPrice = function (pid, gid) {
      let p = _s.apply(this, arguments);
      try { if (p > 0) p = trSellOrderGuard(pid, gid, p, arguments[2]); } catch (e) { }
      return p;
    };
    trSellPrice._orderGuarded = true;
  } catch (e) { }
}
/* 수량 전량을 팔 때의 실수령 합계 — 매도할수록 시세(S)가 내려가는 것을 그대로 계산.
   같은 항구에서 산 물량(c.by[pid])부터 먼저 팔리며 재판매 수수료·상한이 붙는다. */
function trSellUnitPrice(pid, gid, svOv, samePort) {
  TR_SP_LOCAL = samePort ? 1 : 0;
  let p;
  try { p = trSellPrice(pid, gid, svOv); } finally { TR_SP_LOCAL = 0; }
  if (samePort) {
    let bp = 0; try { bp = trBuyPrice(pid, gid); } catch (e) { bp = 0; }
    if (bp > 0) p = Math.min(p, Math.max(1, Math.floor(bp * TR_RESALE_CAP)));
  }
  return p;
}
function trSimSellRev(pid, gid, qty) {
  trInit();
  const m = trPortMkt(pid);
  let sv = m.s[gid] == null ? trBaseS(pid, gid) : m.s[gid], rev = 0;
  const loc = trSamePortQty(pid, gid, qty);
  for (let i = 0; i < qty; i++) {
    rev += trSellUnitPrice(pid, gid, sv, i < loc);
    sv = trClampS(pid, gid, sv - TR_MKT_STEP);
  }
  return rev;
}
/* 1.1.29 (#7) — 같은 항구 재판매 여부를 고정해 매도가를 계산(시세 변동 안내용) */
function trSellPriceCtx(pid, gid, svOv, samePort) { return trSellUnitPrice(pid, gid, svOv, !!samePort); }
function trPriceFactorsCtx(pid, gid, side, forceLocal) {
  const p = TR_FAC_LOCAL; TR_FAC_LOCAL = (forceLocal == null ? -1 : forceLocal);
  try { return trPriceFactors(pid, gid, side); } finally { TR_FAC_LOCAL = p; }
}

/* =========================================================================
   2026-12-23 — 교역 가격 변동·항로 비교 UI (실제 매입·매도 계산과 같은 배수에서 뽑는다)
   · trPriceFactors: ▲ 수요 높음 +23% / ▼ 공급 과잉 -15% 처럼 가격을 만든 요인을 그대로 분해
   · trReachable: 지금 발견한 항구만 추천(도달 가능 항구만 표시)
   ========================================================================= */
function trReachable(pid) {
  try {
    if (typeof SEA !== 'undefined' && SEA.ports) {
      const p = SEA.ports.find(q => q.id === pid);
      if (!p) return false;
      return !!p.seen;
    }
  } catch (e) { }
  return true;
}
function trPriceFactors(pid, gid, side) {
  const g = TR_GOOD_BY_ID[gid], p = TR_PORTS[pid];
  if (!g || !p) return [];
  const m = trPortMkt(pid);
  const baseS = trBaseS(pid, gid);
  const sv = (m.s[gid] == null) ? baseS : m.s[gid];
  const out = [];
  /* 1.1.29 (#7) — 변동 요인을 항목별로 분리 표시하기 위해 각 요인에 고정 키(k)를 붙인다 */
  const push = (txt, mult, tone, key) => {
    if (!isFinite(mult) || Math.abs(mult - 1) < 0.005) return;
    out.push({ k: key || txt, txt: txt, pct: Math.round((mult - 1) * 100), tone: tone || (mult >= 1 ? 'up' : 'dn') });
  };
  const isSpec = trIsSpec(pid, gid), isDem = p.dem.indexOf(gid) >= 0, isFor = trIsForeign(pid, gid);
  /* 1.2 4단계 — 구조 요인은 매입·매도 공통: 산지 특산 -22% · 지역 수요 +12% · 타 권역 희소 +35% */
  if (isSpec) push(T('특산 산지', 'Local origin'), baseS * TR_SPEC_MULT, 'dn', 'base');
  else if (isDem) push(T('수요 높음', 'High demand'), baseS * TR_DEM_MULT, 'up', 'base');
  else if (Math.abs(baseS - 1) >= 0.005) push(baseS > 1 ? T('수요 높음', 'High demand') : T('특산', 'Local'), baseS, baseS > 1 ? 'up' : 'dn', 'base');
  if (isSpec && isDem) push(T('수요 높음', 'High demand'), TR_DEM_MULT, 'up', 'dem');
  if (isFor) push(T('타 권역 희소', 'Scarce outside its region'), TR_FOREIGN_MULT, 'up', 'import');
  /* 수급 압력 — 내 매입/매도로 기준가에서 벗어난 폭 (최대 ±30%) */
  const press = sv / baseS;
  if (Math.abs(press - 1) >= 0.005) push(press > 1 ? T('수요 높음', 'Demand high') : T('공급 과잉', 'Supply glut'), press, press > 1 ? 'up' : 'dn', 'press');
  const cs = trCatState(pid, g.cat), si = trStateInfo(cs.st);
  if (cs.st !== 'calm') push(T('시세 ', 'Market ') + trStateLabel(cs.st), si.mult, si.mult >= 1 ? 'up' : 'dn', 'cat');
  const sm = trSeasonMult(g.cat);
  push(T('계절', 'Season'), sm, sm >= 1 ? 'up' : 'dn', 'season');
  const lv = trLevel(pid);
  if (lv > 1) push(side === 'buy' ? T('번영 시세', 'Prosperous market') : T('번영 우대', 'Prosperity'), 1 + TR_LV_STEP * (lv - 1), 'up', 'lv');
  if (side === 'sell') {
    /* 1.1.29 (#6) — 같은 항구에서 산 화물을 그 자리에서 되팔 때: 재판매 수수료 20% + 상한(매입가의 88%) */
    const localResale = (TR_FAC_LOCAL >= 0) ? !!TR_FAC_LOCAL : (trSamePortQty(pid, gid, 1) > 0);
    if (localResale) {
      /* 상한(매입가의 88%)까지 포함한 실제 같은 항구 재판매 하락률을 그대로 보여 준다 */
      let rm = 1 - TR_RESALE_FEE;
      try { const no = trSellPriceCtx(pid, gid, null, 0), sp = trSellPriceCtx(pid, gid, null, 1); if (no > 0 && sp > 0) rm = sp / no; } catch (e) { }
      push(T('같은 항구 재판매', 'Same-port resale'), rm, 'dn', 'resale');
    }
    let sb = 0;
    try { if (typeof m6SellBonus === 'function') sb = m6SellBonus(); } catch (e) { }
    if (sb) push(T('장교·유물', 'Officers & relics'), 1 + sb, 'up', 'crew');
    /* 1.2 4단계 — 린웨이: 동아시아에서 은·청화백자 매도가 +8% (36_m6_guild 래퍼와 같은 조건) */
    try {
      if (typeof m6CompBonus === 'function' && typeof m6IsEaSilverGood === 'function' && m6IsEaSilverGood(gid)) {
        const b = m6CompBonus('sellEa');
        if (b > 0 && typeof p2RegionOfPort === 'function' && p2RegionOfPort(pid) === 'east_asia') push(T('동아시아 은·도자기 우대', 'East Asia silver & porcelain'), 1 + b, 'up', 'ea');
      }
    } catch (e) { }
    try { if (typeof p4NgActive === 'function' && p4NgActive('merchant')) push(T('계승: 내 상회', 'Legacy: My House'), 1.03, 'up', 'legacy'); } catch (e) { }
    /* 1.1.29 (#7) — 자유 모드 루트·깃발 보너스도 항목별로 분리 표시 (실제 매도가에 곱해지는 것과 같은 조건) */
    try { if (typeof freeRouteIs === 'function' && freeRouteIs('merchant')) push(T('거상의 길 매도 우대', 'Merchant path sell bonus'), 1.05, 'up', 'froute'); } catch (e) { }
    try { if (typeof freeOn === 'function' && freeOn() && typeof freePortOwned === 'function' && freePortOwned(pid)) push(T('내 깃발 항구 우대', 'Own-flag port bonus'), 1.03, 'up', 'fflag'); } catch (e) { }
    push(T('매도 수수료', 'Sell fee'), 1 - trFeeSell(pid), 'dn', 'fee');
    /* 1.2 4단계 — 우대가 겹쳐도 매도가는 매입가 - 1 G 를 넘지 못한다: 실제로 잘린 비율을 그대로 칩으로 보여 준다 */
    try {
      const actual = trSellPrice(pid, gid);
      TR_ORDER_GUARD_OFF++;
      let raw = actual; try { raw = trSellPrice(pid, gid); } finally { TR_ORDER_GUARD_OFF--; }
      if (raw > 0 && actual > 0 && actual < raw) push(T('매입가 상한(차익 방지)', 'Capped below buy price'), actual / raw, 'dn', 'ordcap');
    } catch (e) { }
  } else {
    /* 매입 우대 — 실제 매입가 래퍼(36·64·68)가 곱하는 것과 같은 조건 */
    const _bg = trBargainState(pid);
    if (_bg && _bg.ok) push(T('흥정', 'Haggled'), 1 - (_bg.buy || 0.04), 'dn', 'bargain');
    try {
      if (typeof m6CompBonus === 'function' && typeof m6IsSpiceGood === 'function' && m6IsSpiceGood(gid)) {
        const c = m6CompBonus('spice'); if (c > 0) push(T('장교: 향신료 매입', 'Officer: spice purchase'), 1 - c, 'dn', 'spice');
      }
    } catch (e) { }
    try { if (typeof upRareGoodDisc === 'function' && upRareGoodDisc(pid, gid)) push(T('희귀품 번영 할인', 'Rare good discount'), 0.80, 'dn', 'rare'); } catch (e) { }
    try { if (typeof freeOn === 'function' && freeOn() && typeof freeRivalOut === 'function' && typeof freeTerrOfPort === 'function' && freeRivalOut(freeTerrOfPort(pid)) && trIsSpec(pid, gid)) push(T('해역 제압 특산 할인', 'Sea held: local goods'), 0.90, 'dn', 'fsea'); } catch (e) { }
    push(T('매입 수수료', 'Buy fee'), 1 + trFeeBuy(pid), 'dn', 'fee');
  }
  return out;
}
function trFactorChipsHTML(factors) {
  if (!factors || !factors.length) return '';
  return '<div class="trfac">' + factors.map(f => {
    const col = f.pct >= 15 ? '#ffd980' : (f.pct > 0 ? '#8ee39a' : (f.pct <= -15 ? '#ff7a66' : '#ffb07a'));
    return '<span class="trfch" style="color:' + col + ';border-color:' + col + '">' +
      (f.pct >= 0 ? '▲ ' : '▼ ') + f.txt + ' ' + (f.pct >= 0 ? '+' : '') + f.pct + '%</span>';
  }).join('') + '</div>';
}
/* 1.1.29 (#7) — 거래 전/후의 가격 요인을 항목별로 비교해 변동을 분리해 보여 준다.
   (수급 변화와 깃발·루트·번영 같은 보너스를 한 문장으로 뭉개지 않는다) */
function trFactorDiff(b1, b2) {
  const toMap = (list) => { const o = {}; (list || []).forEach(f => { o[f.k || f.txt] = { txt: f.txt, pct: f.pct | 0 }; }); return o; };
  const A = toMap(b1), B = toMap(b2), keys = {}, out = [];
  for (const k in A) keys[k] = 1; for (const k in B) keys[k] = 1;
  for (const k in keys) {
    if (k === 'resale') continue;   /* 같은 항구 재판매 항목은 전후 같은 기준으로 고정 — 반올림 잔물결 무시 */
    const a = A[k] ? A[k].pct : 0, b = B[k] ? B[k].pct : 0, d = b - a;
    if (Math.abs(d) < 1) continue;
    const nm = (k === 'press') ? T('수급(내 거래)', 'Supply/demand (my trade)') : ((B[k] && B[k].txt) || (A[k] && A[k].txt) || k);
    out.push({ k: k, txt: nm, dp: d, tone: d >= 0 ? 'up' : 'dn' });
  }
  out.sort((x, y) => Math.abs(y.dp) - Math.abs(x.dp));
  return out;
}
/* =========================================================================
   1.1.29 Phase5 (#51) — 시세 등급(높음/보통/낮음) · 항차 비용을 반영한 유망 항로 · 흥정 · 계약 · 대량 할인
   · 등급은 실제 오늘 값(특산 -22%·수요 +12%·시세 상태·수급·계절 포함)을 기준가와 견준다: 낮음(≤-8%) / 보통 / 높음(≥+8%)
   · 유망 항로는 수수료(가격에 포함) · 보급(식량 3 G·물 2 G) · 수리비 · 항해 일수를 내부에서 계산해 고르되,
     화면에는 방향과 체감(소폭 이득/이득/큰 이득) · 며칠인지만 보여 준다(정답 가격 숫자는 보여 주지 않는다).
   ========================================================================= */
const TR_GRADE_META = {
  high: { ko: '높음', en: 'High', col: '#ffb07a', bg: 'rgba(255,150,110,.12)' },
  mid: { ko: '보통', en: 'Mid', col: '#e6d6b0', bg: 'rgba(230,214,176,.10)' },
  low: { ko: '낮음', en: 'Low', col: '#8ee39a', bg: 'rgba(120,220,150,.12)' }
};
function trGrade(pid, gid) {
  try {
    trInit();
    const g = TR_GOOD_BY_ID[gid]; if (!g || !g.base) return 'mid';
    const bp = trBuyPrice(pid, gid);
    const r = bp / g.base;
    if (r >= 1.08) return 'high';
    if (r <= 0.92) return 'low';
    return 'mid';
  } catch (e) { return 'mid'; }
}
function trGradeTag(pid, gid) {
  const k = trGrade(pid, gid), m = TR_GRADE_META[k];
  return '<span class="trgrade ' + k + '" style="color:' + m.col + ';border-color:' + m.col + ';background:' + m.bg + '">' + T(m.ko, m.en) + '</span>';
}
/* 항차 비용(보급 식량·물 + 수리비)과 일수 — 내부 계산용 */
function trVoyageTotalCost(from, to) {
  const c = trVoyageCost(from, to);
  const fp = (typeof SUPPLY_FOOD_PRICE === 'number') ? SUPPLY_FOOD_PRICE : 3;
  const wp = (typeof SUPPLY_WATER_PRICE === 'number') ? SUPPLY_WATER_PRICE : 2;
  const supply = Math.round(c.food * fp + c.water * wp);
  let repair = c.repair || 0;
  try { if (from && to && typeof m6RepairCost === 'function') repair = m6RepairCost(repair); } catch (e) { }
  return { dist: c.dist || trRouteDist(from, to), days: Math.max(1, c.days || 1), supply: supply, repair: Math.round(repair), total: supply + Math.round(repair) };
}
function trLotQty(pid, gid) {
  const g = TR_GOOD_BY_ID[gid]; if (!g) return 0;
  let q = Math.min(trStockLeft(pid, gid), Math.floor(trCargoMax() / g.vol));
  if (q <= 0) return 0;
  /* 금화 한도(지금 가진 돈으로 살 수 있는 만큼) */
  let gold = Math.max(0, S.gold || 0), sv = (trPortMkt(pid).s[gid] == null ? trBaseS(pid, gid) : trPortMkt(pid).s[gid]), cnt = 0;
  for (let i = 0; i < q; i++) { const pr = trBuyPrice(pid, gid, sv); if (gold < pr) break; gold -= pr; cnt++; sv = trClampS(pid, gid, sv + TR_MKT_STEP); }
  return cnt;
}
function trFeelLabel(net, days) {
  const pd = net / Math.max(1, days);
  if (pd >= 150) return { k: 'big', ko: '큰 이득', en: 'Rich gain' };
  if (pd >= 55) return { k: 'good', ko: '이득', en: 'Good gain' };
  if (pd > 0) return { k: 'small', ko: '소폭 이득', en: 'Slight gain' };
  return null;
}
/* 매입 항구 pid·물건 gid 를 도착지 dest 에 팔 때의 순익/일 (수수료·보급·수리·일수 포함) */
function trRoutePlan(pid, gid, dest) {
  try {
    const g = TR_GOOD_BY_ID[gid]; if (!g || dest === pid || !TR_PORTS[dest]) return null;
    const qty = trLotQty(pid, gid);
    if (qty <= 0) return null;
    const cost = trSimBuyCost(pid, gid, qty);
    const rev = trSimSellRev(dest, gid, qty);
    const vc = trVoyageTotalCost(pid, dest);
    const net = rev - cost - vc.total;
    const days = vc.days;
    return { pid: dest, qty: qty, cost: cost, rev: rev, vc: vc, net: net, days: days, perDay: net / days, grade: trGrade(dest, gid), feel: trFeelLabel(net, days) };
  } catch (e) { return null; }
}
/* 매입 화면: 이 항구에서 사서 발견한 다른 항구에 팔 때 — 거리·보급·수리·일수까지 반영해 하루 순익이 가장 좋은 곳.
   반환: { pid, net, perDay, days, grade, feel, alt(가까운 다른 항구), profit(개당 순익 — 내부 정렬용) } */
function trBestBuyDest(pid, gid) {
  let best = null;
  try {
    trInit();
    const g = TR_GOOD_BY_ID[gid]; if (!g) return null;
    const cands = [];
    for (const d of TR_PORT_IDS) {
      if (d === pid || !TR_PORTS[d] || !trReachable(d)) continue;
      const p = trRoutePlan(pid, gid, d);
      if (p && p.net > 0) cands.push(p);
    }
    if (!cands.length) return null;
    cands.sort((a, b) => b.perDay - a.perDay);
    best = cands[0];
    best.profit = best.net / Math.max(1, best.qty);   /* 개당 순익(내부용) */
    /* 가까운 항구 대안 — 가장 가까운 다른 후보(유망할 때만) */
    const others = cands.filter(c => c.pid !== best.pid);
    if (others.length) {
      others.sort((a, b) => a.vc.dist - b.vc.dist);
      const alt = others[0];
      best.alt = { pid: alt.pid, days: alt.days, grade: alt.grade, feel: alt.feel, perDay: alt.perDay };
    }
  } catch (e) { }
  return best;
}
/* 매도 화면: 지금 수량을 다른 도달 가능 항구에서 팔 때 — 항차 비용(보급·수리)까지 빼고 하루 순익이 가장 좋은 곳 */
function trBestSellDest(pid, gid, qty) {
  let best = null;
  try {
    trInit();
    const n = Math.max(1, qty || 1);
    const here = trSimSellRev(pid, gid, n);
    const cands = [];
    for (const d of TR_PORT_IDS) {
      if (d === pid || !TR_PORTS[d] || !trReachable(d)) continue;
      const rev = trSimSellRev(d, gid, n);
      const vc = trVoyageTotalCost(pid, d);
      const netv = (rev - here) - vc.total;   /* 여기서 파는 것보다 나은 몫(항차 비용 차감) */
      if (netv > 0) cands.push({ pid: d, rev: rev, gain: rev - here, vc: vc, netv: netv, perDay: netv / Math.max(1, vc.days), days: vc.days, grade: trGrade(d, gid), feel: trFeelLabel(netv, vc.days) });
    }
    if (!cands.length) return null;
    cands.sort((a, b) => b.perDay - a.perDay);
    best = cands[0];
  } catch (e) { }
  return best;
}
/* 유망 항로 배지 — 1.1.29 Phase5(사용자 확정): 정확한 금액 숫자 없이 방향·체감·며칠만 (예: 🧭 리스본 쪽 유리 · 약 3일 · 큰 이득) */
function trRouteBadgeHTML(pid, gid, qty, mode) {
  if (mode === 'buy') {
    const b = trBestBuyDest(pid, gid);
    if (!b) return '';
    const fl = b.feel ? (' · ' + T(b.feel.ko, b.feel.en)) : '';
    return '<span class="trroute">🧭 ' + T(trPortName(b.pid) + ' 쪽 유리 · 약 ' + b.days + '일', trPortName(b.pid) + ' side looks better · about ' + b.days + 'd') + fl +
      (b.alt ? '<i>' + T(' · ' + trPortName(b.alt.pid) + '도 ' + (b.alt.feel ? b.alt.feel.ko : '이득'), ' · ' + trPortName(b.alt.pid) + ' too' + (b.alt.feel ? ' (' + b.alt.feel.en + ')' : '')) + '</i>' : '') + '</span>';
  }
  const b = trBestSellDest(pid, gid, qty || 1);
  if (!b) return '';
  const fl = b.feel ? (' · ' + T(b.feel.ko, b.feel.en)) : '';
  return '<span class="trroute">🧭 ' + T(trPortName(b.pid) + ' 쪽 유리 · 약 ' + b.days + '일', trPortName(b.pid) + ' side looks better · about ' + b.days + 'd') + fl + '</span>';
}

/* ---------------- 적재 · 손익 ---------------- */
function trCargoUsed() { trInit(); let u = 0; for (const gid in S.cargo) u += S.cargo[gid].qty * TR_GOOD_BY_ID[gid].vol; return u; }
function trCargoCount() { trInit(); let n = 0; for (const gid in S.cargo) n += S.cargo[gid].qty; return n; }
function trCargoMax() {
  const base = (typeof shipCargoMaxFor === 'function') ? shipCargoMaxFor(shipClassNow()) : 48;
  /* M6 함대 — 호위·나포선의 화물칸을 합산한다 */
  const fleet = (typeof fleetCargoBonus === 'function') ? fleetCargoBonus() : 0;
  return base + fleet;
}
function trAvgBuyAll() {
  trInit(); let q = 0, c = 0;
  for (const gid in S.cargo) { q += S.cargo[gid].qty; c += S.cargo[gid].qty * S.cargo[gid].avg; }
  return q ? c / q : 0;
}
function trSellAllValue(pid) {
  trInit(); let v = 0;
  for (const gid in S.cargo) { const n = S.cargo[gid].qty; v += trSimSellRev(pid, gid, n); }
  return v;
}
function trExpectedProfit(pid) {
  trInit(); let p = 0;
  for (const gid in S.cargo) {
    const c = S.cargo[gid];
    if (!c || c.qty <= 0) continue;
    p += trSimSellRev(pid, gid, c.qty) - c.avg * c.qty;
  }
  return Math.round(p);
}
/* 세 항구 중 가장 유리한 매도처와 그 예상 순익 */
function trBestSell(fromPid) {
  trInit();
  let best = null, be = -Infinity;
  for (const pid of TR_PORT_IDS) {
    if (fromPid && pid === fromPid) continue;
    if (!TR_PORTS[pid] || !trReachable(pid)) continue;   /* 2026-12-23 — 도달 가능(발견) 항구만 */
    const e = trExpectedProfit(pid);
    if (e > be) { be = e; best = pid; }
  }
  if (!best) return { pid: fromPid || 'london', exp: 0, none: true };
  return { pid: best, exp: Math.round(be) };
}
function trCargoRows(pid) {
  trInit();
  const rows = [];
  for (const gid in S.cargo) {
    const c = S.cargo[gid], g = TR_GOOD_BY_ID[gid];
    if (!c || c.qty <= 0 || !g) continue;
    /* 1.1.29 (#6) — 줄에 보이는 개당 매도가도 실제 첫 잔의 값(같은 항구 재판매 수수료 반영) */
    const sell = Math.round(trSimSellRev(pid, gid, 1));
    const rev = trSimSellRev(pid, gid, c.qty);
    const total = rev - c.avg * c.qty;
    rows.push({ id: gid, g: g, qty: c.qty, avg: c.avg, vol: g.vol, sell: sell,
      unit: total / c.qty, total: total });
  }
  rows.sort((a, b) => b.total - a.total);
  return rows;
}
function trBuyMax(pid, gid, goldCap) {
  trInit();
  const g = TR_GOOD_BY_ID[gid]; if (!g) return 0;
  if (!trUnlocked(pid, gid)) return 0;
  const n = Math.min(trStockLeft(pid, gid), Math.floor((trCargoMax() - trCargoUsed()) / g.vol));
  const m = trPortMkt(pid);
  let sv = m.s[gid] == null ? trBaseS(pid, gid) : m.s[gid];
  let gold = goldCap == null ? S.gold : goldCap;
  let cnt = 0;
  for (let i = 0; i < n; i++) {
    const pr = trBuyPrice(pid, gid, sv);
    if (gold < pr) break;
    gold -= pr; cnt++;
    sv = trClampS(pid, gid, sv + TR_MKT_STEP);
  }
  return cnt;
}
function tradeBuy(pid, gid, qty) {
  trInit();
  const g = TR_GOOD_BY_ID[gid]; if (!g || !TR_PORTS[pid]) return { ok: false, why: 'bad' };
  if (!trUnlocked(pid, gid)) {
    toast(T(trPortName(pid) + '는 아직 이 물건을 팔지 않습니다 — 발전도 Lv.' + trUnlockLv(pid, gid) + ' 해금',
      trPortName(pid) + ' does not sell this yet — unlocks at development Lv.' + trUnlockLv(pid, gid)));
    return { ok: false, why: 'locked' };
  }
  const m = trPortMkt(pid);
  const left = trStockLeft(pid, gid);
  const space = Math.floor((trCargoMax() - trCargoUsed()) / g.vol);
  let want = Math.min(qty, left, space);
  if (want <= 0) {
    let why = 'gold';
    if (left <= 0) why = 'limit'; else if (space <= 0) why = 'cargo';
    toast(why === 'limit' ? T('오늘 거래 한도를 다 채웠습니다', 'Today\'s trade limit is used up')
      : why === 'cargo' ? T('화물칸이 부족합니다', 'Not enough cargo space')
      : T('금화가 부족합니다', 'Not enough gold'));
    return { ok: false, why: why };
  }
  let cost = 0, bought = 0;
  for (let i = 0; i < want; i++) {
    const pr = trBuyPrice(pid, gid);
    if (S.gold - cost < pr) break;
    cost += pr; bought++;
    const base = trBaseS(pid, gid);
    m.s[gid] = trClampS(pid, gid, (m.s[gid] == null ? base : m.s[gid]) + TR_MKT_STEP);
  }
  if (!bought) { toast(T('금화가 부족합니다', 'Not enough gold')); return { ok: false, why: 'gold' }; }
  /* 1.1.29 Phase5 (#51) — 대량 할인(12개 이상 -3%) 실제 반영 */
  let bulkDisc = 0;
  if (bought >= TR_BULK_MIN) { bulkDisc = Math.round(cost * TR_BULK_DISC); cost -= bulkDisc; }
  S.gold -= cost;
  const c = S.cargo[gid] || (S.cargo[gid] = { qty: 0, avg: 0 });
  c.avg = (c.avg * c.qty + cost) / (c.qty + bought);
  c.qty += bought;
  /* 1.1.29 (#6) — 매입 항구 기록(같은 항구 재판매 판정용) */
  if (!c.by || typeof c.by !== 'object') c.by = {};
  c.by[pid] = (c.by[pid] | 0) + bought;
  /* 1.1.21 — 거상의 길 4대 교역축: 매입 항구의 권역을 화물에 기록(구매 이력 없는 옛 화물은 출처 없음으로 안전 처리) */
  try { if (typeof freeTycoonOnBuy === 'function') freeTycoonOnBuy(pid, gid, bought); } catch (e) { }
  m.used[gid] = (m.used[gid] || 0) + bought;
  if (typeof upOnTrade === 'function') { try { upOnTrade(pid, gid, 'buy', bought, cost); } catch (e) { } }
  syncHUD();
  if (typeof sfx === 'function') sfx('coin', .3);
  toast(T(trGoodName(g) + ' ×' + bought + ' 매입 — ' + num(cost) + ' G (1개 ' + Math.round(cost / bought) + ' G)' + (bulkDisc ? ' · 대량 할인 -' + num(bulkDisc) + ' G' : ''),
    trGoodName(g) + ' ×' + bought + ' bought — ' + num(cost) + ' G (' + Math.round(cost / bought) + ' G each)' + (bulkDisc ? ' · bulk discount −' + num(bulkDisc) + ' G' : '')), 1500);
  try { if (window.m9AutoSave) window.m9AutoSave(); } catch (e) { }
  return { ok: true, qty: bought, cost: cost };
}
function tradeSell(pid, gid, qty) {
  trInit();
  const g = TR_GOOD_BY_ID[gid]; const c = S.cargo[gid];
  if (!g || !c || c.qty <= 0) return { ok: false, why: 'none' };
  const n = Math.min(qty, c.qty);
  if (n <= 0) return { ok: false, why: 'qty' };
  const m = trPortMkt(pid);
  let rev = 0;
  /* 1.1.29 (#6) — 이 항구에서 산 물량(재판매)부터 먼저 팔린다(수수료 20% · 수입 우대 없음) */
  const locSell = trSamePortQty(pid, gid, n);
  for (let i = 0; i < n; i++) {
    rev += trSellUnitPrice(pid, gid, null, i < locSell);
    const base = trBaseS(pid, gid);
    m.s[gid] = trClampS(pid, gid, (m.s[gid] == null ? base : m.s[gid]) - TR_MKT_STEP);
  }
  const costBasis = c.avg * n;
  const profit = Math.round(rev - costBasis);
  c.qty -= n;
  /* 매입 항구별 잔량 갱신 — 같은 항구 물량부터 소진한 뒤 다른 항구 물량을 소진 */
  try {
    if (c.by && typeof c.by === 'object') {
      let left = n;
      if (locSell > 0) { c.by[pid] = (c.by[pid] | 0) - locSell; left -= locSell; if (c.by[pid] <= 0) delete c.by[pid]; }
      for (const k in c.by) {
        if (left <= 0) break;
        const take = Math.min(left, c.by[k] | 0);
        c.by[k] = (c.by[k] | 0) - take; left -= take;
        if (c.by[k] <= 0) delete c.by[k];
      }
      if (!Object.keys(c.by).length) delete c.by;
    }
  } catch (e) { }
  /* 1.1.21 — 거상의 길 4대 교역축: 팔린 수량의 매입 권역을 소진하며 도착 권역과 맞으면 축 완성 */
  try { if (typeof freeTycoonOnSell === 'function') freeTycoonOnSell(pid, gid, n, c); } catch (e) { }
  S.gold += rev; try { if (typeof goldWhy === 'function') goldWhy('교역 판매', 'trade sale'); } catch (e) { }
  if (c.qty <= 0) delete S.cargo[gid];
  if (typeof upOnTrade === 'function') { try { upOnTrade(pid, gid, 'sell', n, rev); } catch (e) { } }
  syncHUD();
  if (typeof sfx === 'function') sfx('coin', .35);
  toast(T(trGoodName(g) + ' ×' + n + ' 매도 — +' + num(rev) + ' G (순익 ' + (profit >= 0 ? '+' : '') + num(profit) + ' G)' + (locSell > 0 ? ' · 같은 항구 재판매 ' + locSell + '개 수수료 20%' : ''),
    trGoodName(g) + ' ×' + n + ' sold — +' + num(rev) + ' G (profit ' + (profit >= 0 ? '+' : '') + num(profit) + ' G)' + (locSell > 0 ? ' · ' + locSell + ' resold in the same port (20% fee)' : '')), 1600);
  try { if (window.m9AutoSave) window.m9AutoSave(); } catch (e) { }
  return { ok: true, qty: n, rev: rev, profit: profit };
}

/* ---------------- 항차 비용 (식량 · 물 · 수리비) ---------------- */
const TR_ROUTE_DIST = {};
const TR_PAIR_DIST = {};   /* 2027-01-01 — 항구 쌍별 해로 거리 메모(같은 쌍을 수천 번 다시 재지 않게) */
function trRouteDist(a, b) {
  if (a === b) return 0;
  const _pk = a + '|' + b;
  if (TR_PAIR_DIST[_pk] != null) return TR_PAIR_DIST[_pk];
  const _d = trRouteDistRaw(a, b);
  TR_PAIR_DIST[_pk] = _d; TR_PAIR_DIST[b + '|' + a] = _d;
  return _d;
}
function trRouteDistRaw(a, b) {
  if (a === b) return 0;
  /* 2026-12-23 — 바다 해도·자동항해와 같은 단일 계산(실제 해로 길이 ÷ 6 = 해리)으로 통일 */
  if (typeof seaLegLeagues === 'function' && typeof SEA !== 'undefined' && SEA.ports) {
    const pa = SEA.ports.find(x => x.id === a), pb = SEA.ports.find(x => x.id === b);
    if (pa && pb) { const d = seaLegLeagues(pa, pb); if (d) return d; }
  }
  if (!Object.keys(TR_ROUTE_DIST).length && typeof PORTSV3 !== 'undefined' && PORTSV3.routes) {
    for (const r of PORTSV3.routes) {
      const k1 = r.a + '|' + r.b, k2 = r.b + '|' + r.a;
      if (!TR_ROUTE_DIST[k1] || r.dist < TR_ROUTE_DIST[k1]) { TR_ROUTE_DIST[k1] = r.dist; TR_ROUTE_DIST[k2] = r.dist; }
    }
  }
  /* 다익스트라(소규모) */
  const dist = {}, seen = {};
  const nodes = {};
  nodes[a] = 1;
  for (const k in TR_ROUTE_DIST) { const p = k.split('|'); nodes[p[0]] = 1; nodes[p[1]] = 1; }
  dist[a] = 0;
  for (;;) {
    let u = null, best = 1e9;
    for (const n in nodes) if (!seen[n] && dist[n] != null && dist[n] < best) { best = dist[n]; u = n; }
    if (u == null) break;
    seen[u] = 1;
    if (u === b) return dist[u];
    for (const k in TR_ROUTE_DIST) {
      const p = k.split('|');
      const v = p[0] === u ? p[1] : (p[1] === u ? p[0] : null);
      if (!v || seen[v]) continue;
      const nd = dist[u] + TR_ROUTE_DIST[k];
      if (dist[v] == null || nd < dist[v]) dist[v] = nd;
    }
  }
  /* 항로표에 없으면 대양 좌표 직선거리로 어림 */
  if (typeof SEA !== 'undefined' && SEA.ports) {
    const pa = SEA.ports.find(x => x.id === a), pb = SEA.ports.find(x => x.id === b);
    if (pa && pb) return Math.round(Math.hypot(pa.x - pb.x, pa.y - pb.y) * 0.85);
  }
  return 300;
}
function trVoyageCost(from, to) {
  const dist = trRouteDist(from, to);
  if (!dist) return { dist: 0, food: 0, water: 0, repair: 0, days: 0 };
  /* M4 보급창·선실 개조 — 항차 식량·물 소모 절감 (수리비는 그대로) */
  const sf = (typeof shipSupplyFactor === 'function') ? shipSupplyFactor() : 1;
  /* M6 함대 — 호위선이 늘면 식량·물 소모가 척당 +32% */
  const ff = (typeof fleetSupplyMult === 'function') ? fleetSupplyMult() : 1;
  const rawFood = Math.ceil((Math.ceil(dist / 70) + 2) * ff);
  const rawWater = Math.ceil((Math.ceil(dist / 85) + 2) * ff);
  return {
    dist: dist,
    food: Math.max(1, Math.ceil(rawFood * sf - 1e-9)),
    water: Math.max(1, Math.ceil(rawWater * sf - 1e-9)),
    repair: Math.max(4, Math.round(dist * 0.05) + 4),
    days: Math.max(1, Math.ceil(dist / 300))
  };
}
function voyageSettle(from, to, quiet) {
  trInit();
  if (!from || !to || from === to) return null;
  const c = trVoyageCost(from, to);
  if (!c.dist) return null;
  if (typeof m6BlessStormMul === 'function') { try { c.repair = Math.max(0, Math.round(c.repair * m6BlessStormMul())); } catch (e) { } }
  /* 2026-12-20 — 식량·물은 입항 정산이 아니라 항해 중 실시간으로 줄어든다(30_sea.js seaSupplyDrain).
     입항 때는 수리비만 정산한다. */
  const g = Math.min(S.gold, c.repair);
  S.gold -= g;
  S.lastVoyage = { from: from, to: to, dist: c.dist, food: 0, water: 0, repair: c.repair, day: trDayOrd() };
  syncHUD();
  /* 2026-12-25(11차) — quiet: 현장 전환(fadeTo → toastClear)에 지워지지 않게 항구에 들어간 뒤 30_sea 의 seaEnterPort 가 토스트로 알린다 */
  if (!quiet) toast(T('항차 결산 — 수리비 -' + c.repair + ' G (식량·물은 항해 중 실시간 소모)', 'Voyage costs — repair -' + c.repair + ' G (stores are used up at sea)'), 2600);
  try { if (window.m9AutoSave) window.m9AutoSave(); } catch (e) { }
  return S.lastVoyage;
}

/* ---------------- 항구 투자 ---------------- */
function doInvest(pid) {
  trInit();
  const lv = trLevel(pid), cost = trInvestCost(lv);
  if (!cost) { toast(T('이미 최고 등급입니다', 'Already at the highest grade')); return false; }
  if (S.gold < cost) { toast(T('금화가 부족합니다 — ' + num(cost) + ' G 필요', 'Not enough gold — ' + num(cost) + ' G needed')); return false; }
  S.gold -= cost;
  S.invest[pid] = lv + 1;
  syncHUD();
  if (typeof sfx === 'function') sfx('coin', .45);
  toast(T(trPortName(pid) + ' 투자 완료 — 발전도 Lv.' + (lv + 1) + ' 「' + trLevelName(lv + 1) + '」',
    trPortName(pid) + ' invested — development Lv.' + (lv + 1) + ' “' + trLevelName(lv + 1) + '”'), 2600);
  try { if (window.m9AutoSave) window.m9AutoSave(); } catch (e) { }
  return true;
}

/* ---------------- 소문 ---------------- */
function trMarketRumor() {
  trInit();
  const cands = [];
  for (const pid of TR_PORT_IDS) for (const cat of TR_CAT_KEYS) {
    const cs = trCatState(pid, cat);
    if (cs.st !== 'calm') cands.push({ pid: pid, cat: cat, st: cs.st });
  }
  if (!cands.length) return null;
  const c = cands[Math.floor(Math.random() * cands.length)];
  const pn = trPortName(c.pid), cn = trCatName(c.cat), sn = trStateLabel(c.st);
  const sign = TR_STATES[c.st].mult >= 1 ? '+' : '-';
  const pct = Math.round(Math.abs(TR_STATES[c.st].mult - 1) * 100);
  return T(pn + ' 교역소 소식 — ' + cn + ' 시세가 ' + sn + '(' + sign + pct + '%)이라더군. 시세표를 확인하게.',
    pn + ' trade news — ' + cn + ' prices are in a ' + sn.toLowerCase() + ' (' + sign + pct + '%). Check the board.');
}
function trHotCat(pid) {
  trInit();
  let hot = null, best = 1;
  for (const cat of TR_CAT_KEYS) {
    const m = trCatMult(pid, cat);
    if (Math.abs(m - 1) > Math.abs(best - 1)) { best = m; hot = cat; }
  }
  return hot;
}

/* =========================================================================
   M3 교역 UI — 매입 / 매도 / 시세 / 투자 (기존 양피지·황동 프레임 .sheet 공용)
   ========================================================================= */
function trTagHTML(txt, col) {
  return '<span style="display:inline-block;font-size:calc(var(--u)*21);line-height:1.25;padding:calc(var(--u)*1) calc(var(--u)*6);' +
    'border-radius:calc(var(--u)*4);border:calc(var(--u)*1) solid ' + (col || '#a99a76') + ';color:' + (col || '#a99a76') +
    ';vertical-align:middle;margin-left:calc(var(--u)*5);white-space:nowrap">' + txt + '</span>';
}
function trBtnHTML(attr, label, dis) {
  return '<button class="trb' + (dis ? ' dis' : '') + '" ' + attr + '>' + label + '</button>';
}
function trTabsHTML(pid, tab) {
  const tabs = [['buy', T('매입', 'Buy')], ['sell', T('매도', 'Sell')], ['prices', T('시세', 'Prices')], ['invest', T('투자', 'Invest')]];
  let h = '<div style="display:flex;gap:calc(var(--u)*4);margin-bottom:calc(var(--u)*8)">';
  for (const [k, lab] of tabs) {
    h += '<button class="trtab' + (tab === k ? ' on' : '') + '" data-ttab="' + k + '">' + lab + '</button>';
  }
  return h + '</div>';
}
/* 지금 화물을 가장 유리한 항구에서 정산할 때의 매출·순익(매입 원가·수수료·항차 경비 포함) */
function trCargoSettle(pid) {
  trInit();
  if (!trCargoCount()) return { pid: pid, rev: 0, cost: 0, net: 0, none: true, days: 0 };
  const cands = [pid].concat(TR_PORT_IDS.filter(d => d !== pid && TR_PORTS[d] && trReachable(d)));
  let best = null;
  for (const d of cands) {
    let rv = 0, cs = 0;
    for (const gid in S.cargo) { const c = S.cargo[gid]; if (!c || c.qty <= 0) continue; rv += trSimSellRev(d, gid, c.qty); cs += c.avg * c.qty; }
    const vc = (d === pid) ? { total: 0, days: 0 } : trVoyageTotalCost(pid, d);
    const net = rv - cs - vc.total;
    if (!best || net > best.net) best = { pid: d, rev: rv, cost: cs, vc: vc, net: net, days: vc.days };
  }
  return best;
}
function trSummaryCompactHTML(pid) {
  trInit();
  const used = trCargoUsed(), max = trCargoMax(), cnt = trCargoCount();
  const st = cnt ? trCargoSettle(pid) : null;
  const net = st ? st.net : 0, rev = st ? st.rev : 0;
  const ecol = net >= 0 ? '#8ee39a' : '#ff9d7a';
  return '<div class="trsumline">' +
    '<span>' + T('금화', 'Gold') + ' <b class="gold">' + num(S.gold) + ' G</b></span>' +
    '<span>' + T('적재', 'Cargo') + ' <b>' + used + '/' + max + '</b></span>' +
    '<span>' + T('예상 매출', 'Est. sales') + ' <b>' + (cnt ? ('+' + num(rev) + ' G') : '—') + '</b></span>' +
    '<span>' + T('순익', 'Net') + ' <b style="color:' + ecol + '">' + (cnt ? ((net >= 0 ? '+' : '') + num(net) + ' G') : '—') + '</b></span>' +
    '</div>';
}
function trSummaryHTML(pid) {
  trInit();
  const used = trCargoUsed(), max = trCargoMax(), cnt = trCargoCount();
  const avg = trAvgBuyAll();
  const st = cnt ? trCargoSettle(pid) : null;
  const net = st ? st.net : 0, rev = st ? st.rev : 0;
  const ecol = net >= 0 ? '#8ee39a' : '#ff9d7a';
  let h = '<div class="trcard">' +
    '<div class="trkv"><span>' + T('금화', 'Gold') + '</span><b>' + num(S.gold) + ' G</b></div>' +
    '<div class="trkv"><span>' + T('적재', 'Cargo') + '</span><b>' + used + ' / ' + max + ' ' + T('칸', 'load') + '</b></div>' +
    '<div class="trkv"><span>' + T('평균 매입가', 'Average buy price') + '</span><b>' + (cnt ? (Math.round(avg) + ' G / ' + T('개', 'unit')) : '—') + '</b></div>' +
    '<div class="trkv"><span>' + T('예상 매출', 'Estimated sales') + '</span><b class="gold">' + (cnt ? ('+' + num(rev) + ' G') : '—') + '</b></div>' +
    '<div class="trkv"><span>' + T('예상 순익', 'Estimated net') + '</span><b style="color:' + ecol + '">' + (cnt ? ((net >= 0 ? '+' : '') + num(net) + ' G') : '—') + '</b></div>' +
    '</div>';
  h += '<div class="trnote">' +
    T('순익 = 매출 − 매입 원가 − 수수료 − 항차 경비(보급·수리)' + (st && !st.none && st.pid !== pid ? ' · 최적 ' + trPortName(st.pid) + ' 기준 (' + st.days + '일)' : ' · 이 항구에서 정산 기준') +
      ' · 교역 한도 품목당 ' + trLimit(pid) + '개',
      'Net = sales − purchase cost − fees − voyage expenses (supplies & repairs)' + (st && !st.none && st.pid !== pid ? ' · best at ' + trPortName(st.pid) + ' (' + st.days + 'd)' : ' · settled here') +
      ' · limit ' + trLimit(pid) + ' per good') +
    '</div>';
  if (S.lastVoyage) {
    const v = S.lastVoyage;
    h += '<div class="trnote" style="color:#c9b98f">' +
      T('직전 항차 ' + trPortName(v.from) + '→' + trPortName(v.to) + ' (' + v.dist + ' 해리) — 수리비 -' + v.repair + ' G · 식량·물은 항해 중 소모',
        'Last voyage ' + trPortName(v.from) + '→' + trPortName(v.to) + ' (' + v.dist + ' nm) — repair -' + v.repair + ' G · stores used at sea') +
      '</div>';
  }
  return h;
}

/* =========================================================================
   M3.5 교역 수량 카운터 — 품목별 [−10][−][수량][+][+10][최대] + 하단 확정 바
   ========================================================================= */
const TR_CART = { pid: null, tab: null, buy: {}, sell: {}, note: null };
function trCartMap(tab) { return tab === 'sell' ? TR_CART.sell : TR_CART.buy; }
function trCartClear(tab) { const m = trCartMap(tab); for (const k in m) delete m[k]; }
function trCartKinds(tab) { const m = trCartMap(tab); let n = 0; for (const k in m) if (m[k] > 0) n++; return n; }
function trCartQty(tab) { const m = trCartMap(tab); let n = 0; for (const k in m) n += (m[k] || 0); return n; }
/* 수량을 살 때 값이 오르는 것(수급 S +0.012/개)까지 그대로 계산 */
function trSimBuyCost(pid, gid, qty) {
  trInit();
  const g = TR_GOOD_BY_ID[gid]; if (!g || qty <= 0) return 0;
  const m = trPortMkt(pid);
  let sv = m.s[gid] == null ? trBaseS(pid, gid) : m.s[gid], cost = 0;
  for (let i = 0; i < qty; i++) {
    cost += trBuyPrice(pid, gid, sv);
    sv = trClampS(pid, gid, sv + TR_MKT_STEP);
  }
  /* 1.1.29 Phase5 (#51) — 대량 할인: 같은 물건 12개 이상 한 번에 매입하면 총액 -3% */
  return Math.round(cost * trBulkFactor(qty));
}
function trCartBuyCost(pid, ov) {
  const m = TR_CART.buy; let t = 0;
  for (const gid in m) {
    const q = (ov && ov[gid] != null) ? ov[gid] : m[gid];
    if (q > 0) t += trSimBuyCost(pid, gid, q);
  }
  return t;
}
function trCartReservedVol(exceptGid) {
  const m = TR_CART.buy; let v = 0;
  for (const k in m) {
    if (k === exceptGid) continue;
    const g = TR_GOOD_BY_ID[k]; if (g) v += (m[k] || 0) * g.vol;
  }
  return v;
}
function trCartBuyMaxQty(pid, gid) {
  const g = TR_GOOD_BY_ID[gid]; if (!g) return 0;
  const space = Math.floor((trCargoMax() - trCargoUsed() - trCartReservedVol(gid)) / g.vol);
  return Math.max(0, Math.min(trStockLeft(pid, gid), space) - (TR_CART.buy[gid] || 0));
}
function trCartSellSum(pid) {
  const m = TR_CART.sell; let rev = 0, cost = 0, qty = 0, used = 0;
  for (const gid in m) {
    const q = m[gid]; if (!(q > 0)) continue;
    const c = S.cargo[gid], g = TR_GOOD_BY_ID[gid];
    if (!c || !g) continue;
    rev += trSimSellRev(pid, gid, q); cost += c.avg * q; qty += q; used += q * g.vol;
  }
  return { rev: rev, cost: cost, profit: rev - cost, qty: qty, used: used };
}
function trCartSet(tab, pid, gid, want) {
  const m = trCartMap(tab);
  want = Math.max(0, Math.floor(want || 0));
  if (tab === 'buy') {
    const g = TR_GOOD_BY_ID[gid];
    if (!g) return;
    const space = Math.floor((trCargoMax() - trCargoUsed() - trCartReservedVol(gid)) / g.vol);
    want = Math.min(want, trStockLeft(pid, gid), space);
    /* 금화 한도 — 다른 품목 선택까지 합쳐 넘지 않게 한 개씩 줄인다 */
    while (want > 0) {
      const ov = {}; ov[gid] = want;
      if (trCartBuyCost(pid, ov) <= S.gold) break;
      want--;
    }
  } else {
    const c = S.cargo[gid];
    want = Math.min(want, c ? c.qty : 0);
  }
  if (want > 0) m[gid] = want; else delete m[gid];
  return want;
}
function trCartStep(tab, pid, gid, mode) {
  const cur = trCartMap(tab)[gid] || 0;
  let want = cur;
  if (mode === 'max') {
    want = tab === 'buy' ? (cur + trCartBuyMaxQty(pid, gid)) : ((S.cargo[gid] && S.cargo[gid].qty) || 0);
  } else if (mode === 'zero') { want = 0; }
  else want = cur + (parseInt(mode, 10) || 0);
  trCartSet(tab, pid, gid, want);
  trCartPaint(pid, tab);
  if (typeof sfx === 'function') sfx('coin', .12);
}
/* 화면 갱신 — 수량·행 합계·하단 바만 다시 쓴다(스크롤 유지) */
function trCartPaint(pid, tab) {
  const m = trCartMap(tab);
  const body = document.getElementById('modalBody'); if (!body) return;
  body.querySelectorAll('[data-q]').forEach(el => {
    const gid = el.getAttribute('data-q');
    const q = m[gid] || 0;
    el.textContent = q;
    el.classList.toggle('on', q > 0);
  });
  body.querySelectorAll('[data-rowsum]').forEach(el => {
    const gid = el.getAttribute('data-rowsum');
    const q = m[gid] || 0;
    if (tab === 'buy') {
      el.textContent = q > 0 ? (' · ×' + q + ' = ' + num(trSimBuyCost(pid, gid, q)) + ' G') : '';
    } else {
      const c = S.cargo[gid];
      if (q > 0 && c) {
        const rev = trSimSellRev(pid, gid, q), pf = rev - c.avg * q;
        el.textContent = '×' + q + ' = +' + num(rev) + ' G (' + (pf >= 0 ? '+' : '') + num(Math.round(pf)) + ' G)';
        el.style.color = pf >= 0 ? '#8ee39a' : '#ff9d7a';
      } else { el.textContent = ''; el.style.color = '#8ee39a'; }
    }
  });
  body.querySelectorAll('[data-row]').forEach(el => {
    const gid = el.getAttribute('data-row');
    el.classList.toggle('sel', (m[gid] || 0) > 0);
  });
  const used = trCargoUsed(), max = trCargoMax();
  const kinds = trCartKinds(tab), qty = trCartQty(tab);
  const kEl = document.getElementById('tfKinds'), qEl = document.getElementById('tfQty');
  if (kEl) kEl.textContent = kinds; if (qEl) qEl.textContent = qty;
  let gold = 0, after = used, over = false, short = false;
  if (tab === 'buy') {
    gold = trCartBuyCost(pid);
    for (const gid in m) { const g = TR_GOOD_BY_ID[gid]; if (g) after += (m[gid] || 0) * g.vol; }
    over = after > max; short = gold > S.gold;
  } else {
    const s = trCartSellSum(pid);
    gold = s.rev; after = used - s.used; over = false; short = false;
  }
  const gEl = document.getElementById('tfGold');
  if (gEl) {
    if (tab === 'buy') gEl.innerHTML = T('총 <b class="' + (short ? 'bad' : 'gold') + '">' + num(gold) + ' G</b> <i>(수수료 포함)</i>', 'Total <b class="' + (short ? 'bad' : 'gold') + '">' + num(gold) + ' G</b> <i>(fee incl.)</i>');
    else {
      /* 1.1.29 Phase5 (#51) — 매출과 순이익을 분리해 표시 */
      const _ss = trCartSellSum(pid), _pf = Math.round(_ss.profit);
      gEl.innerHTML = T('매출 <b class="gold">+' + num(gold) + ' G</b> · 순익 <b class="' + (_pf >= 0 ? 'gold' : 'bad') + '">' + (_pf >= 0 ? '+' : '') + num(_pf) + ' G</b>',
        'Sales <b class="gold">+' + num(gold) + ' G</b> · Net <b class="' + (_pf >= 0 ? 'gold' : 'bad') + '">' + (_pf >= 0 ? '+' : '') + num(_pf) + ' G</b>');
    }
  }
  const cEl = document.getElementById('tfCargo');
  if (cEl) {
    cEl.innerHTML = T('적재 <b class="' + (over ? 'bad' : 'gold') + '">' + used + ' → ' + after + '</b> / ' + max + '칸',
      'Cargo <b class="' + (over ? 'bad' : 'gold') + '">' + used + ' → ' + after + '</b> / ' + max);
    cEl.classList.toggle('bad', over);
  }
  const cf = document.getElementById('tfConfirm');
  if (cf) {
    const dis = qty <= 0 || over || short;
    cf.classList.toggle('dis', dis);
    cf.disabled = !!dis;
    cf.textContent = tab === 'buy' ? T('매입 확정', 'Buy now') : T('매도 확정', 'Sell now');
  }
  return { kinds: kinds, qty: qty, gold: gold, after: after, over: over, short: short };
}
/* 확정 — 담아 둔 수량을 한 번에 거래 */
function trCartCommit(pid, tab) {
  const m = trCartMap(tab);
  const st = trCartPaint(pid, tab);
  if (st.qty <= 0) { toast(T('수량을 먼저 고르세요', 'Pick a quantity first')); return { ok: false }; }
  if (st.over) { toast(T('화물칸이 부족합니다 — 수량을 줄이세요', 'Not enough cargo space — reduce the quantity')); return { ok: false }; }
  if (st.short) { toast(T('금화가 부족합니다 — 수량을 줄이세요', 'Not enough gold — reduce the quantity')); return { ok: false }; }
  let done = 0, gold = 0, nKinds = 0;
  const ids = Object.keys(m);
  const _sellPre = (tab === 'sell') ? trCartSellSum(pid) : null;   /* 매출·순익 분리 표시용 */
  /* 2026-12-22 — 거래 전후 시세를 비교해 "왜 가격이 바뀌었는지" 한 줄 안내를 남긴다 */
  const beforePrice = {}, beforeFac = {}, beforeSp = {};
  for (const gid of ids) {
    const q = m[gid] || 0; if (q <= 0) continue;
    /* 1.1.29 (#7) — 매도 전후 가격을 '같은 기준'(그 물량의 재판매 여부)으로 비교한다.
       안 그러면 재판매 수수료가 사라진 것까지 시세 변동처럼 보인다. */
    const sp = (tab === 'sell' && trSamePortQty(pid, gid, q) > 0) ? 1 : 0;
    beforeSp[gid] = sp;
    beforePrice[gid] = tab === 'buy' ? trBuyPrice(pid, gid) : trSellPriceCtx(pid, gid, null, sp);
    /* 1.1.29 (#7) — 변동 요인을 항목별로 비교하기 위해 거래 전 요인을 스냅샷한다 */
    try { beforeFac[gid] = trPriceFactorsCtx(pid, gid, tab, tab === 'sell' ? sp : -1); } catch (e) { beforeFac[gid] = []; }
  }
  for (const gid of ids) {
    const q = m[gid] || 0; if (q <= 0) continue;
    const r = tab === 'buy' ? tradeBuy(pid, gid, q) : tradeSell(pid, gid, q);
    if (r && r.ok) { done += r.qty; gold += (tab === 'buy' ? r.cost : r.rev); nKinds++; }
  }
  trCartClear(tab);
  TR_CART.note = null;
  if (done > 0) {
    const ch = [];
    for (const gid in beforePrice) {
      const sp = beforeSp[gid] || 0;
      const p1 = tab === 'buy' ? trBuyPrice(pid, gid) : trSellPriceCtx(pid, gid, null, sp);
      if (p1 !== beforePrice[gid]) {
        let fac = [];
        try { fac = trFactorDiff(beforeFac[gid] || [], trPriceFactorsCtx(pid, gid, tab, tab === 'sell' ? sp : -1)); } catch (e) { fac = []; }
        ch.push({ gid: gid, from: beforePrice[gid], to: p1, fac: fac, sp: sp });
      }
    }
    if (ch.length) TR_CART.note = { pid: pid, tab: tab, items: ch };
  }
  syncHUD();
  /* 2026-12-21 — 대량 교역(매도 확정) 수익 확정: 가볍고 기분 좋은 [12,18,12] */
  if (done > 0 && tab === 'sell' && gold > 0) { try { if (typeof haptic === 'function') haptic([12, 18, 12]); } catch (e) { } }
  if (done > 0) {
    if (tab === 'sell' && _sellPre) {
      const _pf = Math.round(_sellPre.profit || 0);
      toast(T(nKinds + '종 ' + done + '개 매도 — 매출 +' + num(Math.round(gold)) + ' G · 순익 ' + (_pf >= 0 ? '+' : '') + num(_pf) + ' G',
        nKinds + ' kinds, ' + done + ' units sold — sales +' + num(Math.round(gold)) + ' G · net ' + (_pf >= 0 ? '+' : '') + num(_pf) + ' G'), 2000);
    } else {
      toast(T(nKinds + '종 ' + done + '개 매입 — ' + num(Math.round(gold)) + ' G', nKinds + ' kinds, ' + done + ' units bought — ' + num(Math.round(gold)) + ' G'), 1600);
    }
  } else {
    toast(T('거래를 마치지 못했습니다', 'Nothing could be traded'));
  }
  return { ok: done > 0, qty: done, gold: gold };
}

/* =========================================================================
   2026-12-26(1.0.5) — 교역 1안 「컴팩트 리스트 + 탭 펼치기」
   · 평소엔 품목당 1~2줄 요약(이름·배지 / 가격 / 재고·적재칸·합계 / 추천 항로 이득)으로 한 화면에 6~8품목
   · 품목 줄을 누르면 그 품목만 아래로 펼쳐 가격 요인 칩 + [−10][−][수량][＋][＋10][최대]
   · 상단 필터·정렬 칩: 매입 전체 / 특산·추천 / 이득순 ↓ · 매도 보유 / 흑자만 + 흑자만 담기 / 전체 전량 담기
   ========================================================================= */
TR_CART.open = null;
TR_CART.flt = { buy: 'all', sell: 'all' };
function trBuyGainOf(pid, gid) {
  /* 유망 항로(거리·보급·수리·일수 반영) — 정렬·필터용. 화면에는 금액 숫자 없이 방향과 체감만 보여 준다 */
  let best = null;
  try { best = trBestBuyDest(pid, gid); } catch (e) { }
  if (best && best.net > 0) return { pid: best.pid, gain: Math.round(best.perDay), days: best.days, grade: best.grade, feel: best.feel, net: best.net };
  return null;
}
function trBuyRows(pid) {
  const p = TR_PORTS[pid];
  const flt = TR_CART.flt.buy || 'all';
  /* 2027-01-01 — 성능: 유망 항로(gain)는 「이득순」 정렬에만 쓴다(전체·특산 탭 표시에는 안 쓴다).
     예전에는 47품목 × 62항구의 항차 계산(해로 A* 포함)을 매입 탭을 열 때마다 전부 돌려
     폰에서 몇 초씩 멈췄다(매입 탭 터치가 먹통처럼 보임). 기본 목록에서는 계산하지 않는다. */
  const needGain = (flt === 'profit');
  /* 1.2 4단계 — 이 항구가 취급하는 품목만 보여 준다(권역 산지 local + 대표·숨은 특산 spec/hidden).
     다른 권역의 사치품·특산품은 산지까지 가야 산다. */
  const rows = TR_GOODS.filter(g => !g.bm && trSoldHere(pid, g.id)).map(g => {
    const un = trUnlocked(pid, g.id);
    const isSpec = un && (p.spec.indexOf(g.id) >= 0 || p.hidden[2] === g.id || p.hidden[3] === g.id);
    const gain = (un && needGain) ? trBuyGainOf(pid, g.id) : null;
    let p4rec = null;
    try { if (un && typeof p4EarlyRec === 'function') { const r0 = p4EarlyRec(pid, g.id); if (r0 && r0.profit > 0) p4rec = r0; } } catch (e) { }
    const isDem = un && p.dem.indexOf(g.id) >= 0;
    return { g: g, un: un, isSpec: isSpec, isDem: isDem, gain: gain, p4rec: p4rec };
  });
  const cnt = { all: 0, spec: 0, profit: 0 };
  for (const r of rows) {
    if (!r.un) continue;
    cnt.all++;
    if (r.isSpec || r.p4rec) cnt.spec++;
    if (r.gain) cnt.profit++;
  }
  let list = rows;
  if (flt === 'spec') list = rows.filter(r => r.un && (r.isSpec || r.p4rec || r.isDem));
  else if (flt === 'profit') list = rows.slice().sort((a, b) => ((b.gain ? b.gain.gain : -1e9) - (a.gain ? a.gain.gain : -1e9)) || ((a.un ? 0 : 1) - (b.un ? 0 : 1)) || (a.g.base - b.g.base));
  else list = rows.slice().sort((a, b) => {
    const ua = a.un ? 0 : 1, ub = b.un ? 0 : 1; if (ua !== ub) return ua - ub;
    const sa = a.isSpec ? 0 : 1, sb = b.isSpec ? 0 : 1; if (sa !== sb) return sa - sb;
    return a.g.base - b.g.base;
  });
  return { list: list, cnt: cnt };
}
function trSellRows(pid) {
  const flt = TR_CART.flt.sell || 'all';
  const all = trCargoRows(pid).slice().sort((a, b) => b.unit - a.unit);
  const cnt = { all: all.length, profit: all.filter(r => r.unit >= 0).length };
  const list = (flt === 'profit') ? all.filter(r => r.unit >= 0) : all;
  return { list: list, cnt: cnt, all: all };
}
function trFilterBarHTML(pid, tab, cnt) {
  const f = (TR_CART.flt[tab] || 'all');
  const chip = (k, lab, n) => '<button type="button" class="trflt' + (f === k ? ' on' : '') + '" data-tflt="' + k + '">' + lab + (n != null ? ' <b>' + n + '</b>' : '') + '</button>';
  if (tab === 'buy') {
    return '<div class="trflbar">' +
      chip('all', T('전체', 'All'), cnt.all) +
      chip('spec', T('특산·추천', 'Local · picks'), cnt.spec) +
      chip('profit', T('이득순 ↓', 'By gain ↓'), null) +
      '</div>';
  }
  return '<div class="trflbar">' +
    chip('all', T('보유', 'Owned'), cnt.all) +
    chip('profit', T('흑자만', 'In profit'), cnt.profit) +
    '<span class="trflgap"></span>' +
    '<button type="button" class="trflfill" data-tfill="profit">' + T('흑자만 담기', 'Profitable only') + '</button>' +
    '<button type="button" class="trflfill alt" data-tfill="all">' + T('전체 전량 담기', 'Take all') + '</button>' +
    '</div>';
}
function trBuyRowHTML(pid, g) {
  const un = trUnlocked(pid, g.id);
  const p = TR_PORTS[pid];
  const open = (TR_CART.open === g.id);
  if (!un) {
    return '<div class="trc dis2" data-row="' + g.id + '">' +
      '<div class="trl1"><span class="trcn">' + trGoodName(g) + '</span>' + trTagHTML('🔒 Lv.' + trUnlockLv(pid, g.id), '#c9a353') + '<span class="trcp dim">—</span></div>' +
      '<div class="trl2"><span class="trcs">' + trCatName(g.cat) + ' · ' + g.vol + T('칸', ' load') + ' · ' + T('발전도 Lv.' + trUnlockLv(pid, g.id) + ' 해금', 'Unlocks at Lv.' + trUnlockLv(pid, g.id)) + '</span><span class="trcb dim">' + T('품절', 'Locked') + '</span></div>' +
      '</div>';
  }
  const bp = trBuyPrice(pid, g.id), left = trStockLeft(pid, g.id);
  let tags = '';
  if (p.spec.indexOf(g.id) >= 0) tags += trTagHTML(T('특산', 'Local'), '#8ee39a');
  else if (p.hidden[2] === g.id || p.hidden[3] === g.id) tags += trTagHTML(T('숨은 특산', 'Rare'), '#8ee39a');
  if (p.dem.indexOf(g.id) >= 0) tags += trTagHTML(T('수요', 'Wanted'), '#ffd980');
  let p4rec = null;
  try { if (typeof p4EarlyRec === 'function') { p4rec = p4EarlyRec(pid, g.id); if (p4rec && p4rec.profit > 0) tags += trTagHTML(T('추천', 'Pick'), '#ffe08a'); else p4rec = null; } } catch (e) { p4rec = null; }
  const q = TR_CART.buy[g.id] || 0;
  const max = trCartBuyMaxQty(pid, g.id);
  const have = (S.cargo && S.cargo[g.id] && S.cargo[g.id].qty) || 0;
  let sellHere = 0; try { sellHere = Math.round(trSellPrice(pid, g.id)); } catch (e) { sellHere = 0; }
  /* 1.1.29 Phase5 (#51, 사용자 확정) — 물건별 높음/보통/낮음 태그(오늘 실제 값 기준). 도착지 정답 금액은 줄에 쓰지 않는다. */
  let h = '<div class="trc' + (q > 0 ? ' sel' : '') + (open ? ' open' : '') + '" data-row="' + g.id + '">' +
    '<div class="trch" data-open="' + g.id + '">' +
      '<div class="trl1"><span class="trcn">' + trGoodName(g) + '</span>' + trGradeTag(pid, g.id) + tags + '<span class="trcp">' + num(bp) + ' G</span></div>' +
      '<div class="trl2"><span class="trcs">' + T('매입', 'Buy') + ' <b>' + num(bp) + '</b> · ' + T('매도', 'Sell') + ' <b>' + num(sellHere) + '</b> · ' + T('보유', 'Hold') + ' <b>' + have + '</b><span class="trsum" data-rowsum="' + g.id + '">' + (q > 0 ? ' · ×' + q + ' = ' + num(trSimBuyCost(pid, g.id, q)) + ' G' : '') + '</span></span>' +
      '<span class="trcb dim" style="font-size:calc(var(--u)*15.5)" title="' + T('재고 ', 'Stock ') + left + '/' + trLimit(pid) + '">' + left + '/' + trLimit(pid) + ' · ' + g.vol + T('칸', 'u') + '</span></div>' +
    '</div>';
  if (open) {
    /* 2027-01-01 — 유망 항로 배지(다른 항구 61곳과의 항차 비교 + 해로 A*)는 행을 눌러 펼치는 순간 바로 뜨도록
       자리만 만들어 두고 렌더 뒤 trBuyBadgeFill 이 비동기로 채운다. */
    h += '<div class="trcd"><div class="trrbwrap" data-trb="' + g.id + '"></div>' +
      (fac_html(trPriceFactors(pid, g.id, 'buy'))) +
      '<div class="tc">' +
        '<button type="button" class="trs' + (max < 10 ? ' dim' : '') + '" data-tb="' + g.id + '" data-d="-10">−10</button>' +
        '<button type="button" class="trs" data-tb="' + g.id + '" data-d="-1">−</button>' +
        '<span class="trq' + (q > 0 ? ' on' : '') + '" data-q="' + g.id + '">' + q + '</span>' +
        '<button type="button" class="trs" data-tb="' + g.id + '" data-d="1">＋</button>' +
        '<button type="button" class="trs" data-tb="' + g.id + '" data-d="10">＋10</button>' +
        '<button type="button" class="trs mx" data-tb="' + g.id + '" data-d="max">' + T('최대', 'Max') + '</button>' +
      '</div>' +
      '<div class="trbnote">' + T('💠 같은 물건 ' + TR_BULK_MIN + '개 이상 한 번에 매입하면 총액 -' + Math.round(TR_BULK_DISC * 100) + '% 대량 할인', '💠 Buy ' + TR_BULK_MIN + '+ of one good at once for a ' + Math.round(TR_BULK_DISC * 100) + '% bulk discount') + '</div></div>';
  }
  return h + '</div>';
}
function trBuyBadgeFill(pid) {
  const gid = TR_CART.open; if (!gid) return;
  setTimeout(() => {
    try {
      const mb = document.getElementById('modalBody'); if (!mb) return;
      const host = mb.querySelector('.trrbwrap[data-trb="' + gid + '"]');
      if (!host || !host.isConnected || TR_CART.tab !== 'buy') return;
      const badge = trRouteBadgeHTML(pid, gid, 0, 'buy');
      host.innerHTML = badge || '';
      if (!badge) host.style.display = 'none';
    } catch (e) { }
  }, 60);
}
function fac_html(factors) {
  return (typeof trFactorChipsHTML === 'function') ? (trFactorChipsHTML(factors) || '') : '';
}
function trSellRowHTML(pid, r) {
  const g = r.g;
  const col = r.unit >= 0 ? '#8ee39a' : '#ff9d7a';
  const q = TR_CART.sell[g.id] || 0;
  const open = (TR_CART.open === g.id);
  const fac = trFactorChipsHTML(trPriceFactors(pid, g.id, 'sell'));
  /* 1.1.29 Phase5 (#51, 사용자 확정) — 다른 항구의 정확한 금액 대신 방향·체감만: 🧭 리스본 쪽 유리 · 약 3일 */
  const b = trBestSellDest(pid, g.id, r.qty || 1);
  const right = b
    ? '<span class="trcb up" style="font-size:calc(var(--u)*15.5)">🧭 ' + T(trPortName(b.pid) + ' 쪽 · 약 ' + b.days + '일' + (b.feel ? ' · ' + b.feel.ko : ''), trPortName(b.pid) + ' · about ' + b.days + 'd' + (b.feel ? ' · ' + b.feel.en : '')) + '</span>'
    : '<span class="trcb dim" style="font-size:calc(var(--u)*15.5)">' + T('여기서 최선', 'Best here') + '</span>';
  /* 한 줄에 매입가 · 보유 · 예상 순익(이 항구에서 정산 기준 합계) — 도착지 정답 금액은 쓰지 않는다 */
  let h = '<div class="trc' + (q > 0 ? ' sel' : '') + (open ? ' open' : '') + '" data-row="' + g.id + '">' +
    '<div class="trch" data-open="' + g.id + '">' +
      '<div class="trl1"><span class="trcn">' + trGoodName(g) + '</span>' + trGradeTag(pid, g.id) + trTagHTML('×' + r.qty, '#e6d6b0') + '<span class="trcp" style="color:' + col + '">' + num(r.sell) + ' G</span></div>' +
      '<div class="trl2"><span class="trcs">' + T('매입', 'Buy') + ' <b>' + Math.round(r.avg) + '</b> · ' + T('보유', 'Hold') + ' <b>' + r.qty + '</b> · ' + T('예상', 'Est.') + ' <b style="color:' + col + '">' + (r.total >= 0 ? '+' : '') + num(Math.round(r.total)) + ' G</b> <span style="color:#cbb37d">(' + T('개당', 'per') + ' ' + (r.unit >= 0 ? '+' : '') + Math.round(r.unit) + ')</span><span class="trsum" data-rowsum="' + g.id + '" style="color:' + col + '"></span></span>' + right + '</div>' +
    '</div>';
  if (open) {
    const badge = trRouteBadgeHTML(pid, g.id, r.qty || 1, 'sell');
    h += '<div class="trcd">' + (badge ? '<div class="trrbwrap">' + badge + '</div>' : '') +
      (fac || '<div class="trfac"><span class="trfch" style="color:#8ee39a;border-color:#8ee39a">' + T('기준 가격', 'Base price') + '</span></div>') +
      '<div class="tc">' +
        '<button type="button" class="trs" data-ts="' + g.id + '" data-d="-10">−10</button>' +
        '<button type="button" class="trs" data-ts="' + g.id + '" data-d="-1">−</button>' +
        '<span class="trq' + (q > 0 ? ' on' : '') + '" data-q="' + g.id + '">' + q + '</span>' +
        '<button type="button" class="trs" data-ts="' + g.id + '" data-d="1">＋</button>' +
        '<button type="button" class="trs" data-ts="' + g.id + '" data-d="10">＋10</button>' +
        '<button type="button" class="trs mx" data-ts="' + g.id + '" data-d="max">' + T('전량', 'All') + '</button>' +
      '</div></div>';
  }
  return h + '</div>';
}
function trFootHTML(pid, tab) {
  return '<div class="trfootgap" style="height:calc(var(--u)*16)"></div><div class="trfoot" id="trFoot">' +
    '<div class="tf1"><span>' + T('선택', 'Picked') + ' <b id="tfKinds">0</b>' + T('종', '') + ' · <b id="tfQty">0</b>' + T('개', '') + '</span>' +
      '<span id="tfGold">' + T('총 <b class="gold">0 G</b>', 'Total <b class="gold">0 G</b>') + '</span></div>' +
    '<div class="tf2" id="tfCargo">' + T('적재', 'Cargo') + ' 0 → 0 / ' + trCargoMax() + T('칸', '') + '</div>' +
    '<div class="tf3">' +
      '<button class="trb" data-treset="1">' + T('초기화', 'Clear') + '</button>' +
      '<button class="trb go" id="tfConfirm" data-tconfirm="1">' + (tab === 'buy' ? T('매입 확정', 'Buy now') : T('매도 확정', 'Sell now')) + '</button>' +
      /* 2027-01-01 — 사용자 확정(하단 닫기 + 우상단 ×): 교역소 하단 바에 닫기 버튼 복원(#36 에서 뺐던 것) — 초기화·확정과 같은 바 안이라 겹치지 않는다 */
      '<button class="trb" data-tclose="1">' + T('닫기', 'Close') + '</button>' +
    '</div></div>';
}
function trContractHTML(pid) {
  trInit();
  const cur = trContractActive();
  let h = '<div class="trsec">📜 계약 판매</div>';
  if (cur) {
    const g = TR_GOOD_BY_ID[cur.gid];
    const h_now = S.cargo && S.cargo[cur.gid] ? S.cargo[cur.gid].qty : 0;
    const left = Math.max(0, cur.dueDay - S.mkt.day);
    h += '<div class="trcard" style="display:block;padding:calc(var(--u)*8) calc(var(--u)*10)">' +
      '<div class="trkv"><span>' + T('진행 중', 'Active') + '</span><b>' + T(trPortName(cur.pid) + ' · ' + trGoodName(g) + ' ×' + cur.qty, trPortName(cur.pid) + ' · ' + trGoodName(g) + ' ×' + cur.qty) + '</b></div>' +
      '<div class="trkv"><span>' + T('약정 금액', 'Agreed price') + '</span><b class="gold">' + num(cur.price) + ' G</b></div>' +
      '<div class="trkv"><span>' + T('기한', 'Due') + '</span><b>' + T(left + '일 남음', left + 'd left') + ' · ' + T('보유 ' + h_now + '개', 'held ' + h_now) + '</b></div>' +
      (cur.pid === pid
        ? (h_now >= cur.qty
          ? '<button type="button" class="trb go" data-tcontract="fulfill" style="width:100%;margin-top:calc(var(--u)*6)">' + T('📜 계약 이행 — ' + num(cur.price) + ' G 받기', '📜 Fulfil contract — take ' + num(cur.price) + ' G') + '</button>'
          : '<div class="trnote">' + T('이 항구에 ' + trGoodName(g) + ' ' + cur.qty + '개를 실고 오면 계약을 이행할 수 있습니다.', 'Bring ' + cur.qty + ' ' + trGoodName(g) + ' here to fulfil the contract.') + '</div>')
        : '<div class="trnote">' + T(trPortName(cur.pid) + '에서 이행하는 계약입니다.', 'Fulfil this contract at ' + trPortName(cur.pid) + '.') + '</div>') +
      '</div>';
    return h;
  }
  const o = trContractOffer(pid);
  if (!o) return h;
  const g = TR_GOOD_BY_ID[o.gid];
  h += '<div class="trcard" style="display:block;padding:calc(var(--u)*8) calc(var(--u)*10)">' +
    '<div class="trkv"><span>' + T('오늘의 제안', "Today’s offer") + '</span><b>' + trGoodName(g) + ' ×' + o.qty + '</b></div>' +
    '<div class="trkv"><span>' + T('약정 금액', 'Agreed price') + '</span><b class="gold">' + num(o.price) + ' G</b></div>' +
    '<div class="trkv"><span>' + T('기한', 'Due') + '</span><b>' + T(TR_CONTRACT_DAYS + '일 안에 이 항구로', 'Within ' + TR_CONTRACT_DAYS + ' days, back here') + '</b></div>' +
    '<div class="trnote">' + T('계약은 오늘 값을 기준으로 +' + Math.round((TR_CONTRACT_PREMIUM - 1) * 100) + '% 높은 값을 약정합니다. 물건은 어디서 사 와도 되고, 기한이 지나면 사라집니다.', 'A contract locks in ' + Math.round((TR_CONTRACT_PREMIUM - 1) * 100) + '% above today’s price. Buy the goods anywhere; it lapses if the deadline passes.') + '</div>' +
    '<button type="button" class="trb go" data-tcontract="sign" style="width:100%;margin-top:calc(var(--u)*6)">' + T('📜 계약 체결', '📜 Sign contract') + '</button>' +
    '</div>';
  return h;
}
function trPricesHTML(pid) {
  trInit();
  const p = TR_PORTS[pid];
  let h = '<div class="trcard" style="display:block;padding:calc(var(--u)*9) calc(var(--u)*10)">' +
    '<div class="trlegend">' +
    '<b style="color:#ffe08a">' + T('특산', 'Local') + '</b> ' + p.spec.map(id => trGoodName(trGood(id))).join(' · ') + ' — ' + T('매입·매도 -22%', 'buy & sell -22%') + '<br>' +
    '<b style="color:#ffe08a">' + T('수요', 'Wanted') + '</b> ' + p.dem.map(id => trGoodName(trGood(id))).join(' · ') + ' — ' + T('매입·매도 +12%', 'buy & sell +12%') + '<br>' +
    '<b style="color:#ffe08a">' + T('타 권역 희소품', 'Scarce foreign goods') + '</b> — ' + T('매입·매도 +35% (산지에서 사야 싸다)', 'buy & sell +35% (buy at the source)') +
    '</div></div>';
  const rum = trMarketRumor();
  h += '<div class="trrumor">' + (rum ? '📣 ' + rum : T('오늘 항구 시세는 대체로 평온합니다.', 'The markets are calm today.')) + '</div>';
  h += '<div class="trsec">' + T('분류별 시세 — ' + trPortName(pid) + ' · 물건별 등급', 'Market by category — ' + trPortName(pid) + ' · grade by good') + '</div>';
  for (const cat of TR_CAT_KEYS) {
    const cs = trCatState(pid, cat), si = trStateInfo(cs.st);
    const leftDays = Math.max(0, cs.until - S.mkt.day);
    const goods = TR_GOODS.filter(g => g.cat === cat && trUnlocked(pid, g.id));
    /* 1.1.29 Phase5 (#51, 사용자 확정) — 시세표의 각 물건에 높음/보통/낮음 작은 태그(평온일에도 실제 가격 기준) */
    let sample = goods.map(g => trGoodName(g) + ' <b>' + num(trBuyPrice(pid, g.id)) + '</b>/' + num(trSellPrice(pid, g.id)) + ' ' + trGradeTag(pid, g.id)).join(' · ');
    /* 1.2 4단계 — 이 항구가 취급하지 않는 분류는 "여기서 팔면 받는 값(수입 매도가)" 표본을 보여 준다 */
    let impNote = '';
    if (!goods.length) {
      const imp = TR_GOODS.filter(g => g.cat === cat && !g.bm && !trSoldHere(pid, g.id)).sort((a, b) => b.base - a.base).slice(0, 3);
      if (imp.length) { sample = imp.map(g => trGoodName(g) + ' <b>' + num(trSellPrice(pid, g.id)) + '</b>').join(' · '); impNote = ' <span class="trlegend">' + T('수입 매도', 'import sell') + '</span>'; }
    }
    h += '<div class="trrow2" style="padding:calc(var(--u)*7) 0">' +
      '<div class="tn"><div class="trname">' + trCatName(cat) +
        (cs.st === 'calm' ? trTagHTML(trStateLabel(cs.st), si.color)
          : trTagHTML(trStateLabel(cs.st) + ' ' + (si.mult >= 1 ? '+' : '') + Math.round((si.mult - 1) * 100) + '% · ' + T(leftDays + '일', leftDays + 'd'), si.color)) +
      '</div></div>' +
      '<div class="ts" style="white-space:normal">' + ((sample + impNote) || T('표본 없음', 'No sample')) + '</div>' +
      '</div>';
  }
  h += '<div class="trnote">' +
    T('표본 값은 이 항구의 매입가/매도가입니다(취급하지 않는 분류는 이 항구에 가져다 팔 때 받는 수입 매도가) · 등급(높음/보통/낮음)은 기준가 대비 오늘 이 항구의 매입가 수준입니다 · 시세는 날마다 바뀌며 소문으로 먼저 흘러나옵니다.',
      'Shown prices are this port’s buy/sell (an untraded category shows the import sale price you would get here) · the grade (High / Mid / Low) compares today’s buy price here with the base price · Prices shift daily, and rumours reach you first.') + '</div>';
  h += trContractHTML(pid);
  return h;
}
function trInvestHTML(pid) {
  trInit();
  const lv = trLevel(pid), cost = trInvestCost(lv);
  const p = TR_PORTS[pid];
  const nxtHidden = p.hidden[lv + 1];
  let h = '<div class="trcard" style="display:block">' +
    '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:calc(var(--u)*6)">' +
      '<b class="trbig">' + T(trPortName(pid) + ' 발전도 Lv.' + lv + ' · ' + trLevelName(lv),
        trPortName(pid) + ' development Lv.' + lv + ' · ' + trLevelName(lv)) + '</b>' +
      '<span class="trlegend">' + lv + ' / 5</span></div>' +
    '<div class="trbar"><i style="width:' + (lv / 5 * 100) + '%"></i></div>' +
    '<div class="trkv2">' +
      '<span>' + T('매입 수수료', 'Buy fee') + ' <b class="gold">' + (trFeeBuy(pid) * 100).toFixed(1) + '%</b></span>' +
      '<span>' + T('매도 수수료', 'Sell fee') + ' <b class="gold">' + (trFeeSell(pid) * 100).toFixed(1) + '%</b></span>' +
      '<span>' + T('품목당 교역 한도', 'Limit per good') + ' <b class="gold">' + trLimit(pid) + T('개', '') + '</b></span>' +
      '<span>' + T('번영 시세 우대', 'Prosperity market bonus') + ' <b class="gold">+' + ((lv - 1) * 2) + '%</b></span>' +
    '</div></div>';
  h += '<div class="trsec">' + T('현재 혜택 · 해금', 'Current benefits & unlocks') + '</div>';
  h += '<div class="trpair"><span>' + T('특산품', 'Local specialty') + '</span><b>' + p.spec.map(id => trGoodName(trGood(id))).join(' · ') + ' (' + T('매입·매도 -22%', 'buy & sell -22%') + ')</b></div>';
  h += '<div class="trpair"><span>' + T('숨은 특산품', 'Rare local') + '</span><b>' +
    (lv >= 2 ? trGoodName(trGood(p.hidden[2])) + ' ✓' : T('Lv.2 해금', 'Lv.2 unlock')) + ' · ' +
    (lv >= 3 ? trGoodName(trGood(p.hidden[3])) + ' ✓' : T('Lv.3 해금', 'Lv.3 unlock')) + '</b></div>';
  h += '<div class="trpair"><span>' + T('상위 교역품', 'Premium goods') + '</span><b>' +
    (lv >= 2 ? T('호박·비단·산호·시계·은괴 ✓', 'Amber · Silk · Coral · Clock · Silver ✓') : T('Lv.2 해금 (호박·비단·산호·시계·은괴)', 'Lv.2 (Amber · Silk · Coral · Clock · Silver)')) + ' · ' +
    (lv >= 3 ? T('사프란·해도 ✓', 'Saffron · Sea chart ✓') : T('사프란·해도 (Lv.3 해금)', 'Saffron · Sea chart (Lv.3)')) + '</b></div>';
  if (cost) {
    h += '<div class="trsec">' + T('다음 등급 (Lv.' + (lv + 1) + ' ' + trLevelName(lv + 1) + ')', 'Next grade (Lv.' + (lv + 1) + ' ' + trLevelName(lv + 1) + ')') + '</div>';
    h += '<div class="trlist">' +
      '· ' + T('수수료 매입 ' + ((0.03 - 0.005 * lv) * 100).toFixed(1) + '% / 매도 ' + ((0.07 - 0.005 * lv) * 100).toFixed(1) + '%',
        'Fees buy ' + ((0.03 - 0.005 * lv) * 100).toFixed(1) + '% / sell ' + ((0.07 - 0.005 * lv) * 100).toFixed(1) + '%') + '<br>' +
      '· ' + T('품목당 교역 한도 ' + (20 + 10 * lv) + '개 (현재 ' + trLimit(pid) + '개)', 'Limit ' + (20 + 10 * lv) + ' per good (now ' + trLimit(pid) + ')') + '<br>' +
      '· ' + T('번영 시세 우대 +' + lv * 2 + '% (매입·매도 공통)', 'Prosperity market bonus +' + lv * 2 + '% (buy & sell)') +
      (nxtHidden ? '<br>· ' + T('숨은 특산품 「' + trGoodName(trGood(nxtHidden)) + '」 해금', 'Rare local “' + trGoodName(trGood(nxtHidden)) + '” unlocked') : '') +
      (lv + 1 === 2 ? '<br>· ' + T('상위 교역품 (호박·비단·산호·시계·은괴) 해금', 'Premium goods (amber, silk, coral, clock, silver) unlocked') : '') +
      (lv + 1 === 3 ? '<br>· ' + T('상위 교역품 (사프란·해도) 해금', 'Premium goods (saffron, sea chart) unlocked') : '') +
      '</div>';
    const can = S.gold >= cost;
    h += '<div style="margin-top:calc(var(--u)*10)">' + trBtnHTML('data-invest="' + pid + '"', T('투자하기 — ' + num(cost) + ' G', 'Invest — ' + num(cost) + ' G'), !can) + '</div>';
    h += '<div class="trnote">' +
      (can ? T('누르면 즉시 금화가 차감되고 발전도가 오릅니다.', 'Tapping deducts gold at once and raises development.')
        : T('금화가 ' + num(cost - S.gold) + ' G 부족합니다.', 'Short by ' + num(cost - S.gold) + ' G.')) + '</div>';
  } else {
    h += '<div class="trsec">' + T('최고 등급에 도달했습니다.', 'Highest grade reached.') + '</div>';
  }
  return h;
}
function openTradeSheet(pid, tab) {
  trInit();
  if (!TR_PORTS[pid]) return;
  tab = tab || 'buy';
  /* 1.1.29 (#36) — 제목은 '교역소' 하나. 지금 탭(매입/매도/시세/투자)은 아래 탭 줄이 보여 준다(같은 이름 중복 제거) */
  const title = T(trPortName(pid) + ' 교역소', trPortName(pid) + ' trade house');
  if (TR_CART.pid !== pid || TR_CART.tab !== tab) { trCartClear('buy'); trCartClear('sell'); TR_CART.note = null; }
  TR_CART.pid = pid; TR_CART.tab = tab;
  /* 1.0.5 — 매입·매도 탭은 요약을 콤팩트하게(긴 설명줄 생략) */
  let html = trTabsHTML(pid, tab) + ((tab === 'buy' || tab === 'sell') ? trSummaryCompactHTML(pid) : trSummaryHTML(pid));
  /* 1.1.29 Phase5 (#51) — 흥정(하루 한 번) 버튼 · 진행 중 계약 안내 */
  {
    const _bg = trBargainState(pid), _cc = trContractActive();
    let _row = '<div class="trbrow">' +
      '<button type="button" class="trb" data-tbargain="1"' + (_bg ? ' disabled' : '') + '>' +
      (_bg ? (_bg.ok ? T('🤝 오늘 흥정 완료 (매입 -4% · 매도 수수료 -1.5%p)', '🤝 Haggled today (buy −4% · sell fee −1.5pp)') : T('🤝 오늘 흥정 실패', '🤝 Haggle failed today')) : T('🤝 흥정하기 (하루 한 번)', '🤝 Haggle (once a day)')) + '</button></div>';
    if (_cc) {
      const _g = TR_GOOD_BY_ID[_cc.gid], _hn = S.cargo && S.cargo[_cc.gid] ? S.cargo[_cc.gid].qty : 0, _lf = Math.max(0, _cc.dueDay - S.mkt.day);
      _row += '<div class="trcnote">📜 ' + T('계약 — ' + trPortName(_cc.pid) + ' ' + trGoodName(_g) + ' ×' + _cc.qty + ' · 약정 ' + num(_cc.price) + ' G · ' + _lf + '일 남음 (보유 ' + _hn + ')',
        'Contract — ' + trPortName(_cc.pid) + ' ' + trGoodName(_g) + ' ×' + _cc.qty + ' · ' + num(_cc.price) + ' G · ' + _lf + 'd left (held ' + _hn + ')') + '</div>';
      if (tab === 'sell' && _cc.pid === pid && _hn >= _cc.qty) {
        _row += '<button type="button" class="trb go trfulfil" data-tcontract="fulfill">' + T('📜 계약 이행 — ' + num(_cc.price) + ' G 받기', '📜 Fulfil contract — take ' + num(_cc.price) + ' G') + '</button>';
      }
    }
    html += _row;
  }
  /* 2026-12-22 — 방금 매입·매도로 시세가 변했으면 이유를 한 줄로 보여 준다 */
  /* 1.1.29 (#7) — '공급이 늘었는데 가격이 올랐다'처럼 모순돼 보이던 문구를 고친다:
     가격이 내렸으면 내렸다고, 올랐으면 올랐다고 방향을 있는 그대로 쓰고,
     원인은 변동 요인을 항목별로 분리해 표시한다(수급 ▼ / 깃발·루트·번영 ▲ …). */
  if (TR_CART.note && TR_CART.note.pid === pid && TR_CART.note.tab === tab && TR_CART.note.items) {
    const parts = TR_CART.note.items.map(it => {
      const g = TR_GOOD_BY_ID[it.gid];
      const nm = g ? trGoodName(g) : it.gid;
      const dir = it.to < it.from ? 'dn' : (it.to > it.from ? 'up' : 'same');
      const ar = dir === 'dn' ? '▼' : (dir === 'up' ? '▲' : '＝');
      const fc = (it.fac || []).map(f => (f.dp >= 0 ? '▲ ' : '▼ ') + f.txt + ' ' + (f.dp >= 0 ? '+' : '') + f.dp + '%p').join(' · ');
      return '<div style="margin-top:calc(var(--u)*3)"><b>' + nm + '</b> ' + num(it.from) + ' G → ' + num(it.to) + ' G ' + ar +
        (it.sp ? ' <span style="font-size:calc(var(--u)*14);color:#cbb37d">' + T('(같은 항구 재판매 기준)', '(same-port resale basis)') + '</span>' : '') +
        (fc ? '<div style="font-size:calc(var(--u)*15);color:#cbb37d;font-weight:600">' + T('변동 요인', 'Causes') + ': ' + fc + '</div>' : '') + '</div>';
    }).join('');
    const head = tab === 'buy'
      ? T('📈 방금 매입으로 시세가 바뀌었습니다', '📈 Your purchase moved the price')
      : T('🧾 방금 매도로 시세가 바뀌었습니다', '🧾 Your sale moved the price');
    html += '<div class="trnote trchg" style="color:#ffd980">' + head + parts + '</div>';
  }
  /* 1.0.5 — 요인 칩 설명은 접은 행 안에서 보이므로 긴 안내줄은 뺀다 (컴팩트 리스트) */
  if (tab === 'buy') {
    const br = trBuyRows(pid);
    html += '<div class="trsec">' + T('매입 — 이 항구가 파는 물건 (' + br.cnt.all + '/' + TR_GOODS.length + ')', 'Buy — sold here (' + br.cnt.all + '/' + TR_GOODS.length + ')') + '</div>';
    html += '<div class="trhint one">' + T('품목을 누르면 수량 버튼이 펼쳐집니다 · 아래 「매입 확정」으로 거래', 'Tap an item to open its quantity buttons · “Buy now” below to trade') + '</div>';
    html += trFilterBarHTML(pid, 'buy', br.cnt);
    html += '<div class="trlist2">';
    for (const it of br.list) html += trBuyRowHTML(pid, it.g);
    html += '</div>';
    if (!br.list.length) html += '<p class="trnote">' + T('조건에 맞는 품목이 없습니다 — 다른 필터를 눌러 보세요.', 'No goods match this filter — try another.') + '</p>';
    html += trFootHTML(pid, 'buy');
  } else if (tab === 'sell') {
    const sr = trSellRows(pid);
    html += '<div class="trsec">' + T('매도 — 배에 싣고 있는 화물 (' + sr.cnt.all + '종)', 'Sell — cargo aboard (' + sr.cnt.all + ')') + '</div>';
    if (!sr.cnt.all) html += '<p class="trnote">' + T('싣고 있는 화물이 없습니다. 「매입」에서 물건을 사 두세요.', 'No cargo aboard. Buy goods in the Buy tab.') + '</p>';
    else {
      html += '<div class="trhint one">' + T('품목을 누르면 수량 버튼 · 「흑자만 담기」·「전체 전량 담기」로 한 번에 담기', 'Tap an item for quantity buttons · or fill at once with “Profitable only” / “Take all”') + '</div>';
      html += trFilterBarHTML(pid, 'sell', sr.cnt);
      html += '<div class="trlist2">';
      for (const r of sr.list) html += trSellRowHTML(pid, r);
      html += '</div>';
      if (!sr.list.length) html += '<p class="trnote">' + T('흑자가 나는 화물이 없습니다 — 다른 항구에 팔거나 「보유」를 눌러 보세요.', 'Nothing is in profit here — try another port, or switch to “Owned”.') + '</p>';
      html += '<div class="trnote">' +
        T('매도할 때마다 그 물건의 시세(S)가 내려가 다음 매도가가 조금씩 낮아집니다.', 'Each sale lowers that good\'s local price a little for the next unit.') + '</div>';
    }
    html += trFootHTML(pid, 'sell');
  } else if (tab === 'prices') {
    html += trPricesHTML(pid);
  } else {
    html += trInvestHTML(pid);
  }
  const m = $('#modalBody');
  const keepScroll = (m && !m.classList.contains('hidden') && S._trLastTab === tab) ? m.scrollTop : 0;
  S._trLastTab = tab;
  openSheet(title, html, []);
  const bind = () => {
    document.querySelectorAll('#modalBody [data-ttab]').forEach(b => {
      b.onclick = () => { TR_CART.open = null; openTradeSheet(pid, b.getAttribute('data-ttab')); };
    });
    /* 1.0.5 — 품목 줄 탭: 그 품목만 펼치기/접기 (스크롤 위치 유지) */
    document.querySelectorAll('#modalBody [data-open]').forEach(b => {
      b.onclick = () => {
        const gid = b.getAttribute('data-open');
        const mb = document.getElementById('modalBody'); const sc = mb ? mb.scrollTop : 0;
        TR_CART.open = (TR_CART.open === gid) ? null : gid;
        openTradeSheet(pid, tab);
        requestAnimationFrame(() => { const el = document.getElementById('modalBody'); if (el) el.scrollTop = sc; });
      };
    });
    document.querySelectorAll('#modalBody [data-tflt]').forEach(b => {
      b.onclick = () => {
        TR_CART.flt[tab] = b.getAttribute('data-tflt');
        const mb = document.getElementById('modalBody'); const sc = mb ? mb.scrollTop : 0;
        openTradeSheet(pid, tab);
        requestAnimationFrame(() => { const el = document.getElementById('modalBody'); if (el) el.scrollTop = sc; });
      };
    });
    /* 1.0.5 — 매도 원탭: 흑자만 담기 / 전체 전량 담기 */
    document.querySelectorAll('#modalBody [data-tfill]').forEach(b => {
      b.onclick = () => {
        const mode = b.getAttribute('data-tfill');
        const rows = trCargoRows(pid);
        for (const r of rows) {
          if (mode === 'profit' && !(r.unit >= 0)) { delete TR_CART.sell[r.g.id]; continue; }
          trCartSet('sell', pid, r.g.id, r.qty);
        }
        if (typeof sfx === 'function') { try { sfx('coin', .12); } catch (e) { } }
        trCartPaint(pid, tab);
        const mb = document.getElementById('modalBody'); const sc = mb ? mb.scrollTop : 0;
        openTradeSheet(pid, tab);
        requestAnimationFrame(() => { const el = document.getElementById('modalBody'); if (el) el.scrollTop = sc; });
      };
    });
    document.querySelectorAll('#modalBody [data-tb]').forEach(b => {
      b.onclick = () => trCartStep('buy', pid, b.getAttribute('data-tb'), b.getAttribute('data-d'));
    });
    document.querySelectorAll('#modalBody [data-ts]').forEach(b => {
      b.onclick = () => trCartStep('sell', pid, b.getAttribute('data-ts'), b.getAttribute('data-d'));
    });
    const rs = document.querySelector('#modalBody [data-treset]');
    if (rs) rs.onclick = () => { trCartClear(tab); openTradeSheet(pid, tab); toast(T('선택을 지웠습니다', 'Selection cleared'), 1200); };
    const cf = document.querySelector('#modalBody [data-tconfirm]');
    if (cf) cf.onclick = () => {
      const before = Object.assign({}, trCartMap(tab));
      const r = trCartCommit(pid, tab);
      if (r && r.ok) {
        S._trKeep = Object.keys(before).length;
        openTradeSheet(pid, tab);
      }
    };
    const cl = document.querySelector('#modalBody [data-tclose]');
    if (cl) cl.onclick = closeSheet;
    /* 1.1.29 Phase5 (#51) — 흥정 · 계약 */
    document.querySelectorAll('#modalBody [data-tbargain]').forEach(b => {
      b.onclick = () => { trBargainTry(pid); openTradeSheet(pid, tab); };
    });
    document.querySelectorAll('#modalBody [data-tcontract]').forEach(b => {
      b.onclick = () => {
        const act = b.getAttribute('data-tcontract');
        if (act === 'sign') { trContractSign(pid); openTradeSheet(pid, tab); }
        else if (act === 'fulfill') { if (trContractFulfill(pid)) openTradeSheet(pid, tab); }
      };
    });
    document.querySelectorAll('#modalBody [data-invest]').forEach(b => {
      b.onclick = () => {
        const id = b.getAttribute('data-invest');
        doInvest(id);
        openTradeSheet(id, 'invest');
      };
    });
  };
  const mb0 = $('#modalBody');
  if (mb0) mb0.classList.add('trsheet');
  bind();
  if (tab === 'buy' || tab === 'sell') trCartPaint(pid, tab);
  if (tab === 'buy' && TR_CART.open) trBuyBadgeFill(pid);
  if (keepScroll) requestAnimationFrame(() => { const el = $('#modalBody'); if (el) el.scrollTop = keepScroll; });
}
function openInvestSheet(pid) { openTradeSheet(pid || 'london', 'invest'); }
function openCargoSheet(pid) {
  trInit();
  const used = trCargoUsed(), max = trCargoMax(), cnt = trCargoCount(), avg = trAvgBuyAll();
  pid = pid || (function () { try { return SEA.lastPort || 'london'; } catch (e) { return 'london'; } })();
  if (!TR_PORTS[pid]) pid = 'london';
  const rows = trCargoRows(pid);
  let h = '<div class="trcard">' +
    '<div class="trkv"><span>' + T('적재', 'Cargo') + '</span><b>' + used + ' / ' + max + ' ' + T('칸', 'load') + '</b></div>' +
    '<div class="trkv"><span>' + T('평균 매입가', 'Average buy price') + '</span><b>' + (cnt ? Math.round(avg) + ' G / ' + T('개', 'unit') : '—') + '</b></div>' +
    '<div class="trkv"><span>' + T('예상 순익', 'Estimated profit') + '</span><b style="color:' + (trExpectedProfit(pid) >= 0 ? '#8ee39a' : '#ff9d7a') + '">' +
      (cnt ? ((trExpectedProfit(pid) >= 0 ? '+' : '') + num(trExpectedProfit(pid)) + ' G') : '—') + '</b></div>' +
    '<div class="trkv"><span>' + T('기준 항구', 'Priced at') + '</span><b>' + trPortName(pid) + '</b></div>' +
    '</div>';
  if (!rows.length) h += '<p style="font-size:calc(var(--u)*16);color:#a99a76;margin-top:calc(var(--u)*8)">' + T('화물칸이 비어 있습니다.', 'The hold is empty.') + '</p>';
  for (const r of rows) {
    h += '<div class="trrow"><div class="trmain"><div class="trname">' + trGoodName(r.g) + trTagHTML('×' + r.qty, '#e6d6b0') + '</div>' +
      '<div class="trsub">' + T('평균 매입가', 'Average buy price') + ' ' + Math.round(r.avg) + ' G · ' + r.vol + T('칸', ' load') + ' · ' + trPortName(pid) + ' ' + T('매도', 'sell') + ' ' + num(r.sell) + ' G</div></div>' +
      '<div class="trprice"><b style="color:' + (r.total >= 0 ? '#8ee39a' : '#ff9d7a') + '">' + (r.total >= 0 ? '+' : '') + num(Math.round(r.total)) + ' G</b><span>' + T('순익', 'profit') + '</span></div></div>';
  }
  openSheet(T('화물 장부', 'Cargo ledger'), h, [[T('닫기', 'Close'), closeSheet, 'ghost']]);
}
