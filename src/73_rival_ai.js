/* =========================================================================
   73 — 2027-01-01 (1.2 AI Phase 1) 5대 상단 생활형 AI — 항해 · 교역 · 성향
   · 자유 항해 모드 전용(S.free.rivalAI[tid]) · 스토리 모드 무침범 · 100% 오프라인 결정론(시드)
   · 각 상단이 하루(trDayOrd)마다 한 동작: 항해 → 도착 → 매각/습격/방어/투자 → 다음 항로 선택
   · 성향(가중치): europe 방어·교역 / med 시세꾼 / afro_ind 장거리 원정 / east_asia 투자·계산 / americas 공격·기습
   · 성능: 좌표 직선거리만 사용(A* 없음) · 해상 A*·매 프레임 경로 계산 없음 · 하루 5인 합계 < 5ms 목표
   · 표시: 해역 패권 시트 「상단 동향 (Live Rival AI)」 패널 + 세계 해도/바다/미니맵 이동 표식(부드러운 보간)
   · Phase 2 훅: rivalAIOnTrade(tid, portId, goodId, qty) — 시장 영향·조우 연결용(지금은 기록만)
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

(function () {
  if (window.__RIVAL_AI_P1) return;
  window.__RIVAL_AI_P1 = true;

  const RA_ORDER = ['europe', 'med', 'afro_ind', 'east_asia', 'americas'];

  /* 성향 가중치 + 표시 메타 (brief: tradeW · investW · defendW · aggrW · longHaul) */
  const RA_CFG = {
    europe: {
      color: '#4f9dff',
      tag: { ko: '방어·교역형', en: 'Defender · Trader' },
      desc: { ko: '안정·방어형 — 청어·밀 교역과 본거지 방어를 우선한다', en: 'Steady defender — herring and wheat first, home waters watched' },
      home: 'hamburg', gold0: 16000, qtyMax: 34, spend: 0.45, reserve: 1500, investBase: 600,
      fav: ['pickled_herring', 'wheat', 'dried_cod', 'salt'],
      w: { tradeW: 0.55, investW: 0.25, defendW: 0.80, aggrW: 0.05, longHaul: 0.15 }
    },
    med: {
      color: '#ffd166',
      tag: { ko: '시세꾼', en: 'Arbitrageur' },
      desc: { ko: '값싼 항구에서 사서 비싼 가까운 항구로 — 회전이 빠른 차익 교역', en: 'Buys cheap, sells dear in nearby ports — fast-turn arbitrage' },
      home: 'venice', gold0: 20000, qtyMax: 26, spend: 0.46, reserve: 1500, investBase: 700,
      fav: ['glassware', 'carpet', 'silk', 'pepper', 'salt'],
      w: { tradeW: 0.95, investW: 0.12, defendW: 0.12, aggrW: 0.20, longHaul: 0.25 }
    },
    afro_ind: {
      color: '#ff5c45',
      tag: { ko: '원정·호위형', en: 'Expedition · Escort' },
      desc: { ko: '장거리 향신료 원정형 — 고가 화물을 먼 항구까지 실어 나른다', en: 'Long-haul spice expeditionary — carries precious cargo to far harbours' },
      home: 'calicut', gold0: 24000, qtyMax: 22, spend: 0.42, reserve: 1500, investBase: 700,
      fav: ['pepper', 'cinnamon', 'clove', 'saffron', 'silk', 'ivory'],
      w: { tradeW: 0.70, investW: 0.10, defendW: 0.20, aggrW: 0.25, longHaul: 0.90 }
    },
    east_asia: {
      color: '#2dd4bf',
      tag: { ko: '투자·계산형', en: 'Investor · Calculator' },
      desc: { ko: '자금을 모아 근해 항구에 투자하고 발전을 챙긴다', en: 'Builds its purse and invests in home-region harbours' },
      home: 'busanpo', gold0: 32000, qtyMax: 22, spend: 0.26, reserve: 2500, investBase: 500,
      fav: ['ginseng', 'celadon', 'porcelain', 'silk', 'tea'],
      w: { tradeW: 0.40, investW: 0.75, defendW: 0.45, aggrW: 0.05, longHaul: 0.35 }
    },
    americas: {
      color: '#c084fc',
      tag: { ko: '공격·기습형', en: 'Raider · Ambusher' },
      desc: { ko: '내 깃발·방치된 항구를 노려 빠르게 달려든다 (기존 30+15일 규칙 준수)', en: 'Races for your flags and neglected ports (existing 30+15 day rules untouched)' },
      home: 'havana', gold0: 22000, qtyMax: 22, spend: 0.46, reserve: 1500, investBase: 700,
      fav: ['sugar', 'tobacco', 'silver_ingot', 'gold_dust'],
      w: { tradeW: 0.45, investW: 0.10, defendW: 0.15, aggrW: 0.85, longHaul: 0.45 }
    }
  };

  const RA_ACT = {
    sail: { ic: '⛵', ko: '항해', en: 'Sailing' },
    trade: { ic: '💰', ko: '교역', en: 'Trade' },
    invest: { ic: '🏗', ko: '투자', en: 'Invest' },
    defend: { ic: '🛡', ko: '방어', en: 'Defend' },
    raid: { ic: '⚔', ko: '기습', en: 'Raid' },
    idle: { ic: '⚓', ko: '정박', en: 'Idle' }
  };

  const RA = { perf: { ticks: 0, days: 0, totalMs: 0, lastMs: 0, maxMsPerDay: 0 }, lastDraw: { mini: 0, sea: 0, chart: 0, panel: 0 }, panelOpen: true, timer: 0 };

  /* ---------------- 공통 유틸 ---------------- */
  function raIsEn() { try { return LANG === 'en'; } catch (e) { return false; } }
  function raT(ko, en) { try { return T(ko, en); } catch (e) { return raIsEn() ? en : ko; } }
  function raNum(n) { try { return num(n); } catch (e) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); } }
  function raToday() { try { return (typeof freeDay === 'function') ? freeDay() : 0; } catch (e) { return 0; } }
  function raDayFrac() {
    try { return raToday() + (Math.max(0, Math.min(1439.9, (S && S.min) || 0)) / 1440); } catch (e) { return raToday(); }
  }
  function raHash(str) {
    let h = 2166136261 >>> 0;
    str = String(str);
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function raRng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function raDayRng(tid, day, salt) {
    const seed = (raHash(tid + '|' + (salt || '') + '|' + day) ^ Math.imul(day | 0, 2654435761)) >>> 0;
    return raRng(seed);
  }

  /* ---------------- 정적 항구/교역품 정보 (TR_PORTS 를 변형하지 않는다) ---------------- */
  const RA_PORT = {};      /* pid -> { id, ko, en, terr, region, tier, spec, dem, x, y } */
  let RA_GOODS_N = 0;
  function raPortInfo(pid) {
    if (RA_PORT[pid]) return RA_PORT[pid];
    let p = null, v = null, tp = null;
    try { if (typeof SEA !== 'undefined' && SEA.ports) p = SEA.ports.find(q => q.id === pid) || null; } catch (e) { }
    try { if (typeof PORTSV3 !== 'undefined' && PORTSV3.ports) v = PORTSV3.ports.find(q => q.id === pid) || null; } catch (e) { }
    try { if (typeof TR_PORTS !== 'undefined' && TR_PORTS[pid]) tp = TR_PORTS[pid]; } catch (e) { }
    const gok = gid => { try { return !!(typeof TR_GOOD_BY_ID !== 'undefined' && TR_GOOD_BY_ID[gid]); } catch (e) { return false; } };
    let spec = (v && v.specialty) || (tp && tp.spec) || [];
    let dem = (v && v.demand) || (tp && tp.dem) || [];
    if (!Array.isArray(spec)) spec = []; if (!Array.isArray(dem)) dem = [];
    spec = spec.filter(gok); dem = dem.filter(gok);
    let terr = '';
    try { terr = (typeof freeTerrOfPort === 'function') ? freeTerrOfPort(pid) : ''; } catch (e) { }
    const info = {
      id: pid,
      ko: (v && v.name_ko) || (tp && tp.ko) || (p && p.name) || pid,
      en: (v && v.name_en) || (tp && tp.en) || (p && p.en) || pid,
      terr: terr, region: (v && v.region) || (tp && tp.region) || (p && p.region) || '',
      tier: (v && v.tier) || (p && p.tier) || 'port',
      spec: spec, dem: dem,
      x: p ? p.x : 0, y: p ? p.y : 0
    };
    RA_PORT[pid] = info; return info;
  }
  function raPortKo(pid) { return raPortInfo(pid).ko; }
  function raPortEn(pid) { return raPortInfo(pid).en; }
  function raPortName(pid) { const i = raPortInfo(pid); return { ko: i.ko, en: i.en }; }
  function raGoodInfo(gid) {
    try { const g = TR_GOOD_BY_ID[gid]; if (g) return g; } catch (e) { }
    return { id: gid, ko: gid, en: gid, base: 20, cat: 'misc' };
  }
  /* 항구 목록(교역 가능 — 보급항·은신처·남극 제외) */
  let RA_PORTS = null;
  function raTradePorts() {
    if (RA_PORTS) return RA_PORTS;
    const out = [];
    try {
      for (const p of SEA.ports) {
        if (!p || p.id === 'cove' || p.id === 'unknown' || p.id === 'antarctica') continue;
        if (p.tier === 'supply') continue;
        const info = raPortInfo(p.id);
        if (!(info.x || info.y)) continue;
        out.push(info);
      }
    } catch (e) { }
    RA_PORTS = out; return out;
  }
  function raTerritoryPorts(tid) {
    try { if (typeof freePortList === 'function') return freePortList(tid); } catch (e) { }
    return [];
  }
  /* 상품별 특산 해역들 — 어느 해역에서도 특산이 아니면 타 해역 수입 프리미엄(+35%) */
  const RA_GOOD_TERRS = {};
  function raGoodTerrs(gid) {
    if (RA_GOOD_TERRS[gid]) return RA_GOOD_TERRS[gid];
    const a = [];
    for (const p of raTradePorts()) { if (p.spec.indexOf(gid) >= 0 && p.terr && a.indexOf(p.terr) < 0) a.push(p.terr); }
    RA_GOOD_TERRS[gid] = a; return a;
  }
  function raJit(key, day) { const r = raDayRng(key, day, 'jit'); return 0.97 + r() * 0.06; }
  /* 라이벌 체감 매입가 — 특산 -14% · 수요 +10% · 일별 ±3% (플레이어 시세와 독립, 결정론) */
  function raBuyPrice(pid, gid, day) {
    const g = raGoodInfo(gid); if (!(g.base > 0)) return 0;
    const m = raPortInfo(pid);
    let f = 1;
    if (m.spec.indexOf(gid) >= 0) f *= 0.86;
    if (m.dem.indexOf(gid) >= 0) f *= 1.10;
    return Math.max(1, Math.round(g.base * f * raJit(pid + '|b|' + gid, day)));
  }
  /* 라이벌 체감 매도가 — 수요 +10% · 타 해역 특산 수입 +35% · 특산 동해역 -10% · 일별 ±3% */
  function raSellPrice(pid, gid, day) {
    const g = raGoodInfo(gid); if (!(g.base > 0)) return 0;
    const m = raPortInfo(pid);
    let f = 1;
    if (m.dem.indexOf(gid) >= 0) f *= 1.10;
    if (m.spec.indexOf(gid) >= 0) f *= 0.90;
    const ts = raGoodTerrs(gid);
    if (ts.length && m.terr && ts.indexOf(m.terr) < 0) f *= 1.35;
    return Math.max(1, Math.round(g.base * f * raJit(pid + '|s|' + gid, day)));
  }
  function raDist(a, b) {
    try { if (typeof seaDist === 'function') return seaDist(a.x, a.y, b.x, b.y); } catch (e) { }
    const W = (typeof SEA !== 'undefined' && SEA.W) || 1; let dx = b.x - a.x;
    if (dx > W / 2) dx -= W; else if (dx < -W / 2) dx += W;
    return Math.hypot(dx, b.y - a.y);
  }
  /* 항해 일수 — 직선거리만(빠른 좌표 계산) · 장거리 성향은 원양 항해가 조금 빠르다 */
  function raTravelDays(distPx, cfg, fast) {
    const sp = (cfg.w.longHaul >= 0.6 ? 1.18 : 1) * (fast ? 1.35 : 1);
    return Math.max(1, Math.min(14, Math.round(distPx / 4500 / sp)));
  }

  /* ---------------- 상태 생성/복구 ---------------- */
  function raInitialLog(tid, today) {
    const r = FREE_RIVALS[tid];
    return {
      ko: r.name.ko + ' — ' + r.hubName.ko + '에서 돛을 손보며 시세를 살핀다',
      en: r.name.en + ' — tending sails at ' + r.hubName.en + ', watching the prices',
      day: today
    };
  }
  function raNewRival(tid, today) {
    const c = RA_CFG[tid], lg = raInitialLog(tid, today);
    return {
      gold: c.gold0, port: c.home, dest: null, departDay: today, eta: today, totalDays: 0,
      cargo: null, action: 'idle', lastActionDay: today, lastLog: lg, history: [lg],
      stats: { trades: 0, profit: 0, invests: 0, raids: 0 },
      raidPid: null, raidKind: null, purpose: null
    };
  }
  function raRepairRival(tid, st, today) {
    const c = RA_CFG[tid], r = FREE_RIVALS[tid];
    if (typeof st.gold !== 'number' || !isFinite(st.gold)) st.gold = c.gold0;
    if (!st.port || !raPortInfo(st.port).terr) st.port = c.home;
    if (st.dest && !raPortInfo(st.dest).terr) st.dest = null;
    if (typeof st.departDay !== 'number') st.departDay = today;
    if (typeof st.eta !== 'number') st.eta = today;
    if (typeof st.totalDays !== 'number') st.totalDays = 0;
    if (st.cargo && (typeof st.cargo !== 'object' || !st.cargo.goodId || !(st.cargo.qty > 0))) st.cargo = null;
    if (typeof st.action !== 'string') st.action = st.dest ? 'sail' : 'idle';
    if (st.purpose === undefined) st.purpose = null;
    if (st.dest && st.action !== 'sail') { st.purpose = st.action; st.action = 'sail'; }
    if (typeof st.lastActionDay !== 'number') st.lastActionDay = today;
    if (!st.stats || typeof st.stats !== 'object') st.stats = { trades: 0, profit: 0, invests: 0, raids: 0 };
    for (const k of ['trades', 'profit', 'invests', 'raids']) if (typeof st.stats[k] !== 'number') st.stats[k] = 0;
    if (!Array.isArray(st.history)) st.history = [];
    if (!st.lastLog || typeof st.lastLog !== 'object') st.lastLog = raInitialLog(tid, today);
    return st;
  }
  function raEnsureIn(F) {
    if (!F) return null;
    const today = raToday();
    let ai = F.rivalAI;
    if (!ai || typeof ai !== 'object' || ai._v !== 1 || !ai.europe) {
      ai = F.rivalAI = { _v: 1, _lastDay: today, _hooks: [] };
      for (const tid of RA_ORDER) ai[tid] = raNewRival(tid, today);
      return ai;
    }
    if (typeof ai._lastDay !== 'number') ai._lastDay = today;
    if (!Array.isArray(ai._hooks)) ai._hooks = [];
    for (const tid of RA_ORDER) {
      if (!ai[tid] || typeof ai[tid] !== 'object') ai[tid] = raNewRival(tid, today);
      else raRepairRival(tid, ai[tid], today);
    }
    return ai;
  }
  /* 무변형 읽기 — 없으면 null (그리기 함수에서 상태를 만들지 않는다) */
  function raStateRO() {
    try { return (S && S.free && S.free.rivalAI && S.free.rivalAI._v === 1) ? S.free.rivalAI : null; } catch (e) { return null; }
  }

  /* ---------------- 로그 ---------------- */
  function raLog(st, ko, en, day) {
    const e = { ko: ko, en: en, day: day };
    st.lastLog = e; st.lastActionDay = day;
    if (!Array.isArray(st.history)) st.history = [];
    st.history.unshift(e);
    if (st.history.length > 5) st.history.length = 5;
  }

  /* ---------------- 의사결정 ---------------- */
  function raGoodsAtPort(pid, cfg) {
    const m = raPortInfo(pid);
    let list = m.spec.slice();
    if (!list.length) list = ['wheat', 'salt', 'timber'];
    /* 성향 선호 품목을 앞에 (같은 항구에 있으면 우선 검토) */
    list.sort((a, b) => {
      const fa = cfg.fav.indexOf(a), fb = cfg.fav.indexOf(b);
      return ((fa < 0 ? 99 : fa) - (fb < 0 ? 99 : fb)) || (raGoodInfo(b).base - raGoodInfo(a).base);
    });
    return list;
  }
  /* 유럽 방어·교역형 — 그 항구에 청어·밀이 있으면 그것만 본다(성향 우선) */
  function raPickGoods(tid, cfg, pid) {
    const list = raGoodsAtPort(pid, cfg);
    if (tid === 'europe') {
      const pref = list.filter(g => cfg.fav.indexOf(g) >= 0);
      if (pref.length) return pref;
    }
    return list;
  }
  /* 매입 항로 계획: 지금 항구에서 살 수 있는 특산품 → 성향에 맞는 목적 항구 */
  function raPlanTrade(tid, st, day) {
    const cfg = RA_CFG[tid], A = raPortInfo(st.port);
    const gold = st.gold - cfg.reserve;
    if (!(gold > 0)) return null;
    const goods = raPickGoods(tid, cfg, st.port);
    const ports = raTradePorts();
    const rng = raDayRng(tid, day, 'trade');
    let best = null;
    for (let gi = 0; gi < goods.length; gi++) {
      const gid = goods[gi];
      const g = raGoodInfo(gid);
      const buy = raBuyPrice(st.port, gid, day);
      if (!(buy > 0)) continue;
      let qty = Math.floor((st.gold * cfg.spend) / buy);
      qty = Math.min(cfg.qtyMax, qty);
      if (qty < 5) continue;
      /* 선호 품목 가산(안정·방어형의 청어·밀 우선 등) */
      const favRank = cfg.fav.indexOf(gid);
      const favBonus = favRank >= 0 ? (1 + 0.10 * (cfg.fav.length - favRank) / cfg.fav.length) : 1;
      for (let di = 0; di < ports.length; di++) {
        const D = ports[di]; if (D.id === st.port) continue;
        const dist = raDist(A, D);
        /* 성향별 항로 범위: 시세꾼·유럽·아메리카는 근해, 원정형은 원양 개방 */
        let maxD = 8200;
        if (tid === 'med') maxD = 6500;
        else if (tid === 'europe') maxD = 6000;
        else if (tid === 'east_asia') maxD = 8200;
        else if (tid === 'americas') maxD = 7600;
        else if (tid === 'afro_ind') maxD = 99999;
        if (dist > maxD) continue;
        /* 아메리카·유럽 근해 성향은 자기 해역 우선, 원정형은 먼 항구 우선 */
        const sameTerr = (D.terr === A.terr);
        if (tid === 'europe' && !sameTerr) continue;      /* 방어·교역형 — 유럽 근해만 돈다 */
        const sell = raSellPrice(D.id, gid, day);
        const margin = sell - buy;
        if (margin <= 0) continue;
        const profit = margin * qty;
        const days = raTravelDays(dist, cfg);
        let score;
        if (tid === 'afro_ind') score = profit * (1 + cfg.w.longHaul * Math.min(1.25, dist / 12000)) / (1 + days * 0.05);
        else if (tid === 'med') score = profit / Math.max(1, days);
        else if (tid === 'europe') score = profit / Math.max(1, days) * (sameTerr ? 1.18 : 0.80);
        else if (tid === 'east_asia') score = profit / Math.max(1, days) * (sameTerr ? 1.15 : 0.82);
        else score = profit / Math.max(1, days);
        score *= favBonus;
        score += rng() * 12;
        if (!best || score > best.score) best = { score: score, gid: gid, dest: D.id, qty: qty, buy: buy, sell: sell, days: days, dist: dist, profit: profit };
      }
    }
    return best;
  }
  /* 기습 대상 — 아메리카: 내 깃발 항구(방치·흔들림 우선) 또는 부유한 약탈 항구.
     깃발·유예 판정은 절대 건드리지 않는다 — 무대는 freeDefenseDayTick(30일 방치 → 15일 유예) 그대로. */
  function raPickRaidTarget(tid, st, day) {
    if (!(RA_CFG[tid].w.aggrW >= 0.5)) return null;
    const rng = raDayRng(tid, day, 'raid');
    try {
      const warnPid = (typeof freeWarnPortOf === 'function') ? freeWarnPortOf(tid) : '';
      if (warnPid && warnPid !== st.port) return { pid: warnPid, kind: 'pressure' };
      const own = [];
      for (const p of raTerritoryPorts(tid)) {
        const rec = (typeof freePortRecRO === 'function') ? freePortRecRO(p.id) : null;
        if (rec && rec.own) own.push(p.id);
      }
      if (own.length) {
        const cand = own.filter(id => id !== st.port);
        if (cand.length) {
          let neglect = 0;
          try { const F = (typeof freeStRO === 'function') ? freeStRO() : null; neglect = (F && typeof F.terrLast[tid] === 'number') ? (day - F.terrLast[tid]) : 0; } catch (e) { }
          /* 방치가 쌓였거나(8일+) 흔들리는 깃발이 있으면 반드시, 그 전이라도 가끔(25%) 내 깃발 앞을 지나간다 */
          const doPressure = neglect >= 8 || !!warnPid || rng() < 0.25;
          if (doPressure) {
            const weak = (typeof freePickWeakPort === 'function') ? freePickWeakPort(tid) : '';
            const pid = (weak && cand.indexOf(weak) >= 0) ? weak : cand[0];
            if (pid) return { pid: pid, kind: 'pressure' };
          }
        }
      }
    } catch (e) { }
    /* 내 깃발이 없거나 지금 그 항구에 있으면 — 해역에서 가장 부유한 항구의 수송선을 노린다 */
    const A = raPortInfo(st.port);
    let best = null;
    for (const p of raTradePorts()) {
      if (p.terr !== A.terr || p.id === st.port) continue;
      try { if (typeof freePortOwned === 'function' && freePortOwned(p.id)) continue; } catch (e) { }
      let val = 0; for (const gid of p.spec) val = Math.max(val, raGoodInfo(gid).base || 0);
      const d = raDist(A, p);
      if (d > 9000) continue;
      const sc = val - d / 400;
      if (!best || sc > best.sc) best = { sc: sc, pid: p.id };
    }
    if (!best) return null;
    return { pid: best.pid, kind: 'plunder' };
  }
  function raResolveRaid(tid, st, day, to) {
    const r = FREE_RIVALS[tid], cfg = RA_CFG[tid];
    const kind = st.raidKind || 'plunder';
    st.raidKind = null; st.raidPid = null;
    st.stats.raids++;
    st.action = 'raid';
    const owned = (() => { try { return (typeof freePortOwned === 'function') && freePortOwned(to); } catch (e) { return false; } })();
    if (kind === 'pressure' || owned) {
      /* 기존 FREE_DEFENSE (30일 방치 → 15일 유예) 판정은 freeDefenseDayTick 이 담당 — AI 는 깃발을 건드리지 않는다 */
      const wasWarn = (() => { try { const rec = (typeof freePortRecRO === 'function') ? freePortRecRO(to) : null; return !!(rec && rec.warn); } catch (e) { return false; } })();
      if (wasWarn) {
        raLog(st, r.name.ko + ', ' + raPortKo(to) + '의 흔들리는 깃발을 압박한다 — 유예 안에 방어해야 한다',
          r.name.en + ' presses the wavering flag at ' + raPortEn(to) + ' — defend within the grace period', day);
      } else {
        raLog(st, r.name.ko + ', ' + raPortKo(to) + ' 앞바다에 나타나 내 깃발을 노려본다 — 방어를 확인하라',
          r.name.en + ' prowls off ' + raPortEn(to) + ', eyeing your flag — check its defence', day);
      }
      return;
    }
    const rng = raDayRng(tid, day, 'loot|' + to);
    const loot = 420 + Math.floor(rng() * 6) * 110;
    st.gold += loot;
    raLog(st, r.name.ko + ', ' + raPortKo(to) + ' 앞바다 수송선을 습격해 ' + raNum(loot) + ' G를 챙겼다',
      r.name.en + ' raids a convoy off ' + raPortEn(to) + ' for ' + raNum(loot) + ' G', day);
  }

  function raStepDay(ai, day) {
    for (let i = 0; i < RA_ORDER.length; i++) {
      const tid = RA_ORDER[i];
      try {
        if (typeof freeRivalOut === 'function' && freeRivalOut(tid)) continue;
        const st = ai[tid]; if (!st) continue;
        const cfg = RA_CFG[tid], r = FREE_RIVALS[tid];
        const nmK = r.name.ko, nmE = r.name.en;

        /* 1) 항해 중 — 도착일이면 도착 처리 */
        if (st.dest) {
          if (day < st.eta) continue;
          const from = st.port, to = st.dest, act = st.purpose || st.action;
          st.port = to; st.dest = null; st.departDay = day; st.eta = day; st.totalDays = 0; st.purpose = null;
          if (st.cargo) {
            const cg = st.cargo; st.cargo = null;
            const sell = raSellPrice(to, cg.goodId, day);
            const rev = sell * cg.qty, cost = cg.buyPrice * cg.qty, profit = rev - cost;
            st.gold += rev; st.stats.trades++; st.stats.profit += profit;
            st.action = 'trade';
            const g = raGoodInfo(cg.goodId);
            raLog(st,
              nmK + ', ' + raPortKo(to) + '에서 ' + g.ko + ' ' + cg.qty + '개 매각 (' + (profit >= 0 ? '+' : '') + raNum(profit) + ' G)',
              nmE + ' sells ' + cg.qty + ' ' + g.en + ' at ' + raPortEn(to) + ' (' + (profit >= 0 ? '+' : '') + raNum(profit) + ' G)', day);
          } else if (act === 'raid') {
            raResolveRaid(tid, st, day, to);
          } else if (act === 'defend') {
            st.action = 'defend';
            raLog(st, nmK + ', ' + raPortKo(to) + ' 부두 방어 순찰을 마쳤다', nmE + ' finished a defence patrol of ' + raPortEn(to), day);
          } else if (act === 'invest') {
            raInvestAt(tid, st, day, to);
          } else {
            st.action = 'idle';
          }
          continue;
        }

        /* 2) 정박 중 — 성향 가중치로 오늘의 행동 결정 */
        const rng = raDayRng(tid, day, 'decide');
        const roll = rng();
        const plan = raPlanTrade(tid, st, day);
        const raid = raPickRaidTarget(tid, st, day);
        const terrPorts = raTerritoryPorts(tid);
        const investCost = cfg.investBase + (st.stats.invests % 4) * 220;
        const canInvest = st.gold >= investCost + cfg.reserve && terrPorts.length > 0;
        const canDefend = terrPorts.length > 0;
        const opts = []; let tot = 0;
        const push = (act, w) => { if (w > 0) { tot += w; opts.push([act, tot]); } };
        push('trade', plan ? cfg.w.tradeW : 0);
        push('invest', canInvest ? cfg.w.investW : 0);
        push('defend', canDefend ? cfg.w.defendW : 0);
        push('raid', raid ? cfg.w.aggrW : 0);
        push('idle', 0.06);
        let act = 'idle';
        const x = roll * tot;
        for (let k = 0; k < opts.length; k++) if (x <= opts[k][1]) { act = opts[k][0]; break; }

        if (act === 'trade' && plan) {
          const g = raGoodInfo(plan.gid);
          const cost = plan.buy * plan.qty;
          st.gold -= cost;
          st.cargo = { goodId: plan.gid, qty: plan.qty, buyPrice: plan.buy };
          st.dest = plan.dest; st.departDay = day; st.eta = day + plan.days; st.totalDays = plan.days;
          st.action = 'sail'; st.purpose = 'trade';
          raLog(st,
            nmK + ', ' + raPortKo(st.port) + '에서 ' + g.ko + ' ' + plan.qty + '개 매입 → ' + raPortKo(plan.dest) + ' (' + plan.days + '일)',
            nmE + ' buys ' + plan.qty + ' ' + g.en + ' at ' + raPortEn(st.port) + ' → ' + raPortEn(plan.dest) + ' (' + plan.days + 'd)', day);
        } else if (act === 'invest') {
          raInvestAt(tid, st, day, st.port);
        } else if (act === 'raid' && raid) {
          const A = raPortInfo(st.port), D = raPortInfo(raid.pid);
          const dist = raDist(A, D), days = raTravelDays(dist, cfg, true);
          st.dest = raid.pid; st.departDay = day; st.eta = day + days; st.totalDays = days;
          st.action = 'sail'; st.purpose = 'raid'; st.raidPid = raid.pid; st.raidKind = raid.kind;
          raLog(st,
            raid.kind === 'pressure'
              ? nmK + ', ' + raPortKo(st.port) + '에서 출항해 ' + raPortKo(raid.pid) + '의 내 깃발로 기습 항로를 잡는다 (' + days + '일)'
              : nmK + ', ' + raPortKo(st.port) + '에서 ' + raPortKo(raid.pid) + ' 앞바다로 약탈 항로를 잡는다 (' + days + '일)',
            raid.kind === 'pressure'
              ? nmE + ' leaves ' + raPortEn(st.port) + ' on a raid course for your flag at ' + raPortEn(raid.pid) + ' (' + days + 'd)'
              : nmE + ' sets a plunder course from ' + raPortEn(st.port) + ' to the waters off ' + raPortEn(raid.pid) + ' (' + days + 'd)', day);
        } else if (act === 'defend') {
          const home = cfg.home;
          if (st.port !== home) {
            const dist = raDist(raPortInfo(st.port), raPortInfo(home)), days = raTravelDays(dist, cfg);
            st.dest = home; st.departDay = day; st.eta = day + days; st.totalDays = days; st.action = 'sail'; st.purpose = 'defend';
            raLog(st, nmK + ', ' + raPortKo(st.port) + '에서 출항해 본거지 ' + raPortKo(home) + ' 방어로 돌아간다 (' + days + '일)',
              nmE + ' leaves ' + raPortEn(st.port) + ' to guard the home port ' + raPortEn(home) + ' (' + days + 'd)', day);
          } else {
            st.action = 'defend';
            const pt = raPortKo(home);
            raLog(st, nmK + ', ' + pt + ' 부두 방어와 창고를 점검했다', nmE + ' inspected the defences and warehouses at ' + raPortEn(home), day);
          }
        } else {
          st.action = 'idle';
          raLog(st, nmK + ', ' + raPortKo(st.port) + ' 정박지에서 하루를 쉬며 장부를 맞춘다', nmE + ' spends the day at ' + raPortEn(st.port) + ' checking the ledger', day);
        }
      } catch (e) { }
    }
  }
  function raInvestAt(tid, st, day, pid) {
    const cfg = RA_CFG[tid], r = FREE_RIVALS[tid];
    const cost = cfg.investBase + (st.stats.invests % 4) * 220;
    if (st.gold < cost) { st.action = 'idle'; return; }
    st.gold -= cost; st.stats.invests++; st.action = 'invest';
    st.dest = null; st.departDay = day; st.eta = day; st.totalDays = 0;
    raLog(st, r.name.ko + ', ' + raPortKo(pid) + ' 항구 발전에 ' + raNum(cost) + ' G를 투자했다',
      r.name.en + ' invests ' + raNum(cost) + ' G in the development of ' + raPortEn(pid), day);
  }

  /* ---------------- 하루 진행 (멱등: 같은 날 두 번 해도 한 번만) ---------------- */
  function rivalAIDayTick() {
    if (typeof freeOn !== 'function' || !freeOn()) return false;
    try {
      const F = (typeof freeSt === 'function') ? freeSt() : null; if (!F) return false;
      const ai = raEnsureIn(F); const today = raToday();
      if (ai._lastDay > today) ai._lastDay = today;
      let n = 0; const t0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : 0;
      while (ai._lastDay < today && n < 400) { ai._lastDay++; raStepDay(ai, ai._lastDay); n++; }
      if (n > 0) {
        const dt = ((typeof performance !== 'undefined' && performance.now) ? performance.now() : 0) - t0;
        RA.perf.ticks += n; RA.perf.days++; RA.perf.totalMs += dt; RA.perf.lastMs = dt / n;
        if (dt / n > RA.perf.maxMsPerDay) RA.perf.maxMsPerDay = dt / n;
      }
      return true;
    } catch (e) { return false; }
  }
  window.rivalAIDayTick = rivalAIDayTick;

  /* Phase 2 훅 — 플레이어 교역/조우가 발생했을 때 상단 AI 가 받아 적을 자리 (P1 은 기록만) */
  window.rivalAIOnTrade = function rivalAIOnTrade(tid, portId, goodId, qty) {
    try {
      if (typeof freeOn !== 'function' || !freeOn()) return false;
      if (!tid || RA_ORDER.indexOf(tid) < 0) return false;
      const F = (typeof freeSt === 'function') ? freeSt() : null; if (!F) return false;
      const ai = raEnsureIn(F); if (!ai) return false;
      if (!Array.isArray(ai._hooks)) ai._hooks = [];
      ai._hooks.push({ kind: 'trade', tid: tid, portId: portId || '', goodId: goodId || '', qty: Math.max(0, Math.round(qty || 0)), day: raToday() });
      if (ai._hooks.length > 20) ai._hooks.splice(0, ai._hooks.length - 20);
      return true;
    } catch (e) { return false; }
  };
  window.rivalAIEnsure = function () {
    try { if (typeof freeOn !== 'function' || !freeOn()) return false; const F = (typeof freeSt === 'function') ? freeSt() : null; return !!raEnsureIn(F); } catch (e) { return false; }
  };

  /* ---------------- 위치 보간 (항구 ↔ 목적지, 세계 좌표) ---------------- */
  function raPos(tid, st, frac) {
    const W = (typeof SEA !== 'undefined' && SEA.W) || 1;
    const A = raPortInfo(st.port);
    if (!st.dest) return { x: A.x, y: A.y, k: 0, sailing: false };
    const B = raPortInfo(st.dest);
    if (frac == null) frac = raDayFrac();
    const span = Math.max(1, st.totalDays || 1);
    let k = (frac - st.departDay) / span; k = k < 0 ? 0 : (k > 1 ? 1 : k);
    let dx = B.x - A.x;
    if (dx > W / 2) dx -= W; else if (dx < -W / 2) dx += W;
    let x = A.x + dx * k;
    if (x < 0) x += W; else if (x >= W) x -= W;
    return { x: x, y: A.y + (B.y - A.y) * k, k: k, sailing: true };
  }

  /* ---------------- 표시 문구 ---------------- */
  function raStatus(tid, st) {
    if (typeof freeRivalOut === 'function' && freeRivalOut(tid)) return { ko: '은퇴 — 상단 해산', en: 'Retired — company disbanded', cls: 'ret', ic: '🕊' };
    if (st.dest) {
      const left = Math.max(0, Math.ceil(st.eta - raDayFrac()));
      const dn = raPortName(st.dest);
      return { ko: '항해 중 → ' + dn.ko + ' (' + left + '일)', en: 'Sailing → ' + dn.en + ' (' + left + 'd)', cls: 'sail', ic: '⛵' };
    }
    const pn = raPortName(st.port);
    return { ko: '정박: ' + pn.ko, en: 'Docked: ' + pn.en, cls: 'dock', ic: '⚓' };
  }

  /* ---------------- UI: 스타일 ---------------- */
  (function raCss() {
    if (typeof document === 'undefined' || document.getElementById('raicss')) return;
    const st = document.createElement('style'); st.id = 'raicss';
    st.textContent = [
      '.frai{margin:calc(var(--u)*4) 0 calc(var(--u)*10);padding:calc(var(--u)*11) calc(var(--u)*11) calc(var(--u)*9);border-radius:calc(var(--u)*11);border:calc(var(--u)*1.4) solid rgba(201,163,83,.55);background:linear-gradient(180deg,rgba(20,31,50,.9),rgba(11,17,29,.9));text-align:left}',
      '.frai-hd{display:flex;align-items:center;gap:calc(var(--u)*6);flex-wrap:nowrap}',
      '.frai-tt{font-size:calc(var(--u)*22);font-weight:800;color:#ffe6ab;line-height:1.3;white-space:nowrap}',
      '.frai-live{display:inline-block;font-size:calc(var(--u)*13.5);font-weight:800;color:#8ee39a;border:calc(var(--u)*1.1) solid rgba(120,220,150,.65);border-radius:calc(var(--u)*999);padding:calc(var(--u)*1.5) calc(var(--u)*6);margin-left:calc(var(--u)*3);vertical-align:middle;line-height:1.3;white-space:nowrap}',
      '.frai-tog{margin-left:auto;flex:0 0 auto;font-family:inherit;font-size:calc(var(--u)*16.5);font-weight:800;color:#ffe6ab;background:rgba(44,32,14,.72);border:calc(var(--u)*1.2) solid rgba(201,163,83,.62);border-radius:calc(var(--u)*8);padding:calc(var(--u)*4) calc(var(--u)*10);cursor:pointer;white-space:nowrap;line-height:1.3}',
      '.frai-ds{margin-top:calc(var(--u)*4);font-size:calc(var(--u)*17);color:#cdbf9e;line-height:1.45}',
      '.frai-mapwrap{position:relative;margin-top:calc(var(--u)*7);border:calc(var(--u)*1.5) solid rgba(201,163,83,.6);border-radius:calc(var(--u)*8);overflow:hidden;background:#0a2036;line-height:0}',
      '.frai-map{display:block;width:100%;height:auto}',
      '.frai-row{display:flex;align-items:flex-start;gap:calc(var(--u)*8);margin-top:calc(var(--u)*7);padding:calc(var(--u)*7) calc(var(--u)*8) calc(var(--u)*7) calc(var(--u)*8);border-radius:calc(var(--u)*8);border:calc(var(--u)*1.2) solid rgba(201,163,83,.32);border-left:calc(var(--u)*4.5) solid var(--hc,#c9a353);background:rgba(9,15,27,.74)}',
      '.frai-row.ret{opacity:.68;border-left-color:#8d8570}',
      '.frai-bdg{flex:0 0 auto;width:calc(var(--u)*32);height:calc(var(--u)*32);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:calc(var(--u)*19);font-weight:900;color:#0d1119;background:var(--hc,#c9a353);box-shadow:0 0 0 calc(var(--u)*1.5) rgba(255,240,200,.8);margin-top:calc(var(--u)*1.5);line-height:1}',
      '.frai-main{flex:1 1 auto;min-width:0}',
      '.frai-l1{display:flex;flex-wrap:wrap;align-items:center;gap:calc(var(--u)*4) calc(var(--u)*6);line-height:1.32}',
      '.frai-nm{font-size:calc(var(--u)*20);font-weight:800;color:#ffe6ab}',
      '.frai-hs{font-size:calc(var(--u)*16);color:#cdbf9e}',
      '.frai-tg{display:inline-block;font-size:calc(var(--u)*15);font-weight:800;color:#0d1119;background:var(--hc,#c9a353);border-radius:calc(var(--u)*999);padding:calc(var(--u)*1.5) calc(var(--u)*7);white-space:nowrap;line-height:1.35}',
      '.frai-l2{display:flex;flex-wrap:wrap;align-items:baseline;gap:calc(var(--u)*3) calc(var(--u)*9);margin-top:calc(var(--u)*3);font-size:calc(var(--u)*18);line-height:1.4}',
      '.frai-st{color:#eef5ff;font-weight:800}',
      '.frai-gold{color:#ffe08a;font-weight:800}',
      '.frai-cargo{color:#d6c8a4}',
      '.frai-log{margin-top:calc(var(--u)*3);font-size:calc(var(--u)*17.5);color:#f0e2b6;line-height:1.45}',
      '.frai-stat{margin-top:calc(var(--u)*2.5);font-size:calc(var(--u)*15.5);color:#a99a76;line-height:1.4}',
      '.frai-stat b{color:#d9c9a2;font-weight:700}',
      '.frai-hint{margin-top:calc(var(--u)*5);font-size:calc(var(--u)*15.5);color:#8f866f;line-height:1.4}'
    ].join('\n');
    document.head.appendChild(st);
  })();

  function raRowHTML(tid, st) {
    const r = FREE_RIVALS[tid], c = RA_CFG[tid];
    const n = (typeof FREE_TERR_BY_ID !== 'undefined' && FREE_TERR_BY_ID[tid]) ? FREE_TERR_BY_ID[tid].n : '';
    const out = (typeof freeRivalOut === 'function') && freeRivalOut(tid);
    const s = raStatus(tid, st);
    let cargoTxt;
    if (out) cargoTxt = '—';
    else if (st.cargo) { const g = raGoodInfo(st.cargo.goodId); cargoTxt = raT(g.ko + ' ' + st.cargo.qty + '개', g.en + ' ×' + st.cargo.qty); }
    else cargoTxt = raT('빈 화물창', 'empty hold');
    const stTxt = raT(c.stats ? s.ko : s.ko, s.en);
    const logTxt = (st.lastLog && st.lastLog.ko) ? raT(st.lastLog.ko, st.lastLog.en) : '';
    const statTxt = out ? raT('상단 해산 — 더 이상 움직이지 않습니다', 'Company disbanded — no longer active')
      : raT('교역 ' + st.stats.trades + ' · 이익 ' + (st.stats.profit >= 0 ? '+' : '') + raNum(st.stats.profit) + ' G · 투자 ' + st.stats.invests + ' · 기습 ' + st.stats.raids,
        'Trades ' + st.stats.trades + ' · Profit ' + (st.stats.profit >= 0 ? '+' : '') + raNum(st.stats.profit) + ' G · Invests ' + st.stats.invests + ' · Raids ' + st.stats.raids);
    const tagTxt = raT(c.tag.ko, c.tag.en);
    return '<div class="frai-row' + (out ? ' ret' : '') + '" data-frai="' + tid + '" style="--hc:' + c.color + '">' +
      '<div class="frai-bdg">' + n + '</div>' +
      '<div class="frai-main">' +
        '<div class="frai-l1"><b class="frai-nm">' + raT(r.name.ko, r.name.en) + '</b>' +
          '<span class="frai-hs">' + raT(r.house.ko, r.house.en) + '</span>' +
          '<span class="frai-tg">' + tagTxt + '</span></div>' +
        '<div class="frai-l2"><span class="frai-st">' + s.ic + ' ' + stTxt + '</span>' +
          (out ? '' : '<span class="frai-gold">' + raNum(Math.round(st.gold)) + ' G</span>') +
          (out ? '' : '<span class="frai-cargo">📦 ' + cargoTxt + '</span>') + '</div>' +
        '<div class="frai-log">💬 ' + logTxt + '</div>' +
        '<div class="frai-stat">' + statTxt + '</div>' +
      '</div></div>';
  }
  function raRowsHTML(ai) {
    let h = '';
    for (const tid of RA_ORDER) { const st = ai && ai[tid]; if (st) h += raRowHTML(tid, st); }
    return h;
  }

  /* 표식 겹침 방지 — 가까운 표식은 동서남북으로 살짝 밀고 리더선을 긋는다 */
  function raSpread(items, minD, W, H, pad) {
    const placed = [];
    for (const it of items) {
      let x = it.x, y = it.y, tries = 0;
      while (tries < 28 && placed.some(p => Math.hypot(p.x - x, p.y - y) < minD)) {
        tries++;
        const k = Math.ceil(tries / 4), dir = tries % 4, off = k * minD * 0.82;
        x = it.x + (dir === 0 ? off : dir === 1 ? -off : 0);
        y = it.y + (dir === 0 ? 0 : dir === 1 ? 0 : dir === 2 ? off : -off);
      }
      x = Math.max(pad, Math.min(W - pad, x)); y = Math.max(pad, Math.min(H - pad, y));
      placed.push({ x: x, y: y, it: it });
    }
    return placed;
  }
  /* ---------------- UI: 패널 월드 약도 캔버스 ---------------- */
  function raMapProject(W, H) {
    const SW = (typeof SEA !== 'undefined' && SEA.W) || 1, SH = (typeof SEA !== 'undefined' && SEA.H) || 1;
    const pad = 6;
    const sc = Math.min((W - pad * 2) / SW, (H - pad * 2) / SH);
    return { sc: sc, ox: (W - SW * sc) / 2, oy: (H - SH * sc) / 2, X: x => (W - SW * sc) / 2 + x * sc, Y: y => (H - SH * sc) / 2 + y * sc };
  }
  function raDrawPanelMap() {
    const cv = document.getElementById('fraiMap'); if (!cv || !cv.getContext) return;
    if (typeof freeOn !== 'function' || !freeOn()) return;
    const ai = raStateRO(); if (!ai) return;
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, P = raMapProject(W, H);
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1a5f8f'); bg.addColorStop(.5, '#134c78'); bg.addColorStop(1, '#0f3f65');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    try {
      const ov = (typeof landMini === 'function') ? landMini() : null;
      if (ov) {
        g.imageSmoothingEnabled = true;
        g.drawImage(ov, P.X(0), P.Y(0), SEA.W * P.sc, SEA.H * P.sc);
      }
    } catch (e) { }
    /* 항구 거점 작은 점 */
    g.save();
    for (const p of raTradePorts()) {
      const x = P.X(p.x), y = P.Y(p.y);
      g.beginPath(); g.arc(x, y, p.tier === 'big' || p.tier === 'heart' ? 2.2 : 1.5, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,224,150,.55)'; g.fill();
    }
    g.restore();
    const frac = raDayFrac(), now = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000;
    let drawn = 0;
    const raw = [];
    for (const tid of RA_ORDER) {
      const st = ai[tid]; if (!st) continue;
      if (typeof freeRivalOut === 'function' && freeRivalOut(tid)) continue;
      const pos = raPos(tid, st, frac);
      raw.push({ tid: tid, st: st, pos: pos, x: P.X(pos.x), y: P.Y(pos.y) });
    }
    const placed = raSpread(raw, 36, W, H, 20);
    for (const pl of placed) {
      const tid = pl.it.tid, st = pl.it.st, pos = pl.it.pos, cfg = RA_CFG[tid];
      const ox = pl.it.x, oy = pl.it.y, x = pl.x, y = pl.y;
      if (pos.sailing) {
        const B = raPortInfo(st.dest);
        g.save(); g.setLineDash([5, 4]); g.lineWidth = 2; g.strokeStyle = cfg.color; g.globalAlpha = .78;
        g.beginPath(); g.moveTo(x, y); g.lineTo(P.X(B.x), P.Y(B.y)); g.stroke(); g.restore();
      }
      if (Math.hypot(x - ox, y - oy) > 2.5) {
        g.save(); g.globalAlpha = .75; g.lineWidth = 2; g.strokeStyle = cfg.color;
        g.beginPath(); g.moveTo(ox, oy); g.lineTo(x, y); g.stroke();
        g.beginPath(); g.arc(ox, oy, 3, 0, Math.PI * 2); g.fillStyle = cfg.color; g.fill(); g.restore();
      }
      /* 항해 중 파동 링 */
      if (pos.sailing) {
        const pr = (now * 1.6 + (FREE_TERR_BY_ID[tid] ? FREE_TERR_BY_ID[tid].n : 0) * .2) % 1;
        g.beginPath(); g.arc(x, y, 15 + pr * 12, 0, Math.PI * 2);
        g.strokeStyle = cfg.color; g.globalAlpha = (1 - pr) * .8; g.lineWidth = 2.4; g.stroke(); g.globalAlpha = 1;
      }
      g.beginPath(); g.arc(x, y, 16.5, 0, Math.PI * 2);
      g.fillStyle = '#0b1018'; g.fill();
      g.beginPath(); g.arc(x, y, 14, 0, Math.PI * 2);
      g.fillStyle = cfg.color; g.fill();
      g.lineWidth = 1.8; g.strokeStyle = 'rgba(255,245,214,.9)'; g.stroke();
      g.fillStyle = '#0d1119'; g.font = '900 18px "Hahmlet","Noto Serif KR",serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(String(FREE_TERR_BY_ID[tid] ? FREE_TERR_BY_ID[tid].n : ''), x, y + .5);
      drawn++;
    }
    RA.lastDraw.panel = drawn;
    g.strokeStyle = 'rgba(226,190,116,.9)'; g.lineWidth = 2; g.strokeRect(1, 1, W - 2, H - 2);
  }

  /* ---------------- UI: 시트 패널 삽입 ---------------- */
  function raPanelHTML() {
    return '<div class="frai" id="frai">' +
      '<div class="frai-hd"><span class="frai-tt">🗺 ' + raT('상단 동향', 'Live Rival AI') + ' <span class="frai-live">● LIVE</span></span>' +
        '<button type="button" class="frai-tog" id="fraiTog">' + raT('접기', 'Hide') + '</button></div>' +
      '<div class="frai-ds" id="fraiDs">' + raT('다섯 상단이 실제로 항구를 옮기며 교역·투자·방어·기습을 이어 갑니다. 약도 표식과 동향은 하루가 지날 때마다 갱신됩니다.',
        'The five houses sail, trade, invest, defend and raid day by day. Map markers and status refresh as each day passes.') + '</div>' +
      '<div id="fraiBody">' +
        '<div class="frai-mapwrap"><canvas id="fraiMap" class="frai-map" width="660" height="338"></canvas></div>' +
        '<div class="frai-rows" id="fraiRows"></div>' +
        '<div class="frai-hint">' + raT('표식 번호 = 해역 번호(1~5) · 색 = 상단 · 점선 = 항해 중 항로', 'Marker number = sea (1–5) · colour = house · dotted line = voyage in progress') + '</div>' +
      '</div></div>';
  }
  function raRefreshRows() {
    const box = document.getElementById('fraiRows'); if (!box) return;
    const ai = raStateRO(); if (!ai) return;
    const html = raRowsHTML(ai);
    if (box._raiLast !== html) { box._raiLast = html; box.innerHTML = html; }
  }
  function raStopTimer() { if (RA.timer) { clearInterval(RA.timer); RA.timer = 0; } }
  function raStartTimer() {
    raStopTimer();
    RA.timer = setInterval(function () {
      const cv = document.getElementById('fraiMap'), modal = document.getElementById('modal');
      if (!cv || !modal || modal.classList.contains('hidden')) { raStopTimer(); return; }
      if (!RA.panelOpen) return;
      try { raDrawPanelMap(); } catch (e) { }
      try { raRefreshRows(); } catch (e) { }
    }, 90);
  }
  function raInsertPanel() {
    if (typeof freeOn !== 'function' || !freeOn()) return;
    const mb = document.getElementById('modalBody'); if (!mb) return;
    if (!document.getElementById('frai')) {
      const firstCard = mb.querySelector('.frv-card');
      if (firstCard) firstCard.insertAdjacentHTML('beforebegin', raPanelHTML());
      else {
        const sum = mb.querySelector('.frv-sum');
        if (sum) sum.insertAdjacentHTML('afterend', raPanelHTML());
      }
      const tog = document.getElementById('fraiTog');
      if (tog) tog.onclick = function (ev) {
        ev.stopPropagation(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
        RA.panelOpen = !RA.panelOpen;
        const body = document.getElementById('fraiBody');
        if (body) body.style.display = RA.panelOpen ? '' : 'none';
        tog.textContent = RA.panelOpen ? raT('접기', 'Hide') : raT('펼치기', 'Show');
        if (RA.panelOpen) { try { raDrawPanelMap(); raRefreshRows(); } catch (e) { } }
      };
      const body = document.getElementById('fraiBody');
      if (body) body.style.display = RA.panelOpen ? '' : 'none';
      if (tog) tog.textContent = RA.panelOpen ? raT('접기', 'Hide') : raT('펼치기', 'Show');
    }
    try { raDrawPanelMap(); } catch (e) { }
    try { raRefreshRows(); } catch (e) { }
    raStartTimer();
    window.__reopenSheet = null;   /* 유지: 시트 재열기 캐시와 충돌 없음 */
  }

  /* ---------------- 지도 표식: 미니맵 · 바다 · 세계 해도 ---------------- */
  function raDrawMiniMarkers() {
    RA.lastDraw.mini = 0;
    if (typeof freeOn !== 'function' || !freeOn()) return;
    const ai = raStateRO(); if (!ai) return;
    const c = document.getElementById('seamini'); if (!c || !c.getContext) return;
    const g = c.getContext('2d'), W = c.width, H = c.height;
    const sc = Math.min(W / SEA.W, H / SEA.H) * .99, ox = (W - SEA.W * sc) / 2, oy = (H - SEA.H * sc) / 2;
    const frac = raDayFrac(); let n = 0;
    const raw = [];
    for (const tid of RA_ORDER) {
      const st = ai[tid]; if (!st) continue;
      if (typeof freeRivalOut === 'function' && freeRivalOut(tid)) continue;
      const pos = raPos(tid, st, frac);
      raw.push({ tid: tid, pos: pos, x: ox + pos.x * sc, y: oy + pos.y * sc });
    }
    for (const pl of raSpread(raw, 9, W, H, 5)) {
      const tid = pl.it.tid, pos = pl.it.pos, x = pl.x, y = pl.y, cfg = RA_CFG[tid];
      g.beginPath(); g.arc(x, y, 4.4, 0, Math.PI * 2); g.fillStyle = 'rgba(8,10,16,.95)'; g.fill();
      g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fillStyle = cfg.color; g.fill();
      if (pos.sailing) { g.lineWidth = 1; g.strokeStyle = 'rgba(255,246,214,.95)'; g.stroke(); }
      n++;
    }
    RA.lastDraw.mini = n;
  }
  function raDrawSeaMarkers() {
    RA.lastDraw.sea = 0;
    if (typeof freeOn !== 'function' || !freeOn()) return;
    if (typeof SEA === 'undefined' || typeof ctx === 'undefined') return;
    const ai = raStateRO(); if (!ai) return;
    const cam = SEA.cam, W = SEA.W, H = SEA.H, frac = raDayFrac();
    let n = 0;
    for (const tid of RA_ORDER) {
      const st = ai[tid]; if (!st) continue;
      if (typeof freeRivalOut === 'function' && freeRivalOut(tid)) continue;
      const pos = raPos(tid, st, frac), cfg = RA_CFG[tid];
      let x = pos.x - cam.x; const y = pos.y - cam.y;
      if (x > W / 2) x -= W; else if (x < -W / 2) x += W;
      if (x < -90 || x > CW + 90 || y < -90 || y > CH + 90) continue;
      const num = FREE_TERR_BY_ID[tid] ? FREE_TERR_BY_ID[tid].n : '';
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, 25, 0, Math.PI * 2); ctx.fillStyle = 'rgba(7,10,16,.85)'; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2); ctx.fillStyle = cfg.color; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,246,214,.95)'; ctx.stroke();
      ctx.fillStyle = '#0d1119'; ctx.font = '900 24px "Hahmlet","Noto Serif KR",serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(num), x, y + 1);
      const r = FREE_RIVALS[tid], lbl = raT(r.name.ko, r.name.en);
      ctx.font = '800 22px "Hahmlet","Noto Serif KR",serif';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(6,10,18,.92)'; ctx.strokeText(lbl, x, y + 46);
      ctx.fillStyle = '#fff1cf'; ctx.fillText(lbl, x, y + 46);
      ctx.restore();
      n++;
    }
    RA.lastDraw.sea = n;
  }
  function raDrawChartMarkers() {
    RA.lastDraw.chart = 0;
    if (typeof freeOn !== 'function' || !freeOn()) return;
    if (typeof CHART === 'undefined' || !CHART || !CHART.cv || !CHART.cv.isConnected) return;
    const ai = raStateRO(); if (!ai) return;
    const g = CHART.cv.getContext('2d'), W = CHART.cv.width, H = CHART.cv.height;
    let V; try { V = chartView(); } catch (e) { return; }
    if (!V) return;
    const frac = raDayFrac(); let n = 0;
    const raw = [];
    for (const tid of RA_ORDER) {
      const st = ai[tid]; if (!st) continue;
      if (typeof freeRivalOut === 'function' && freeRivalOut(tid)) continue;
      const pos = raPos(tid, st, frac);
      const x = V.X(pos.x), y = V.Y(pos.y);
      if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
      raw.push({ tid: tid, st: st, pos: pos, x: x, y: y });
    }
    for (const pl of raSpread(raw, V.all ? 30 : 34, W, H, 20)) {
      const tid = pl.it.tid, st = pl.it.st, pos = pl.it.pos, cfg = RA_CFG[tid];
      const oxp = pl.it.x, oyp = pl.it.y, x = pl.x, y = pl.y;
      if (pos.sailing) {
        const B = raPortInfo(st.dest), bx = V.X(B.x), by = V.Y(B.y);
        g.save(); g.setLineDash([6, 5]); g.lineWidth = 2.2; g.strokeStyle = cfg.color; g.globalAlpha = .8;
        g.beginPath(); g.moveTo(x, y); g.lineTo(bx, by); g.stroke(); g.restore();
      }
      if (Math.hypot(x - oxp, y - oyp) > 2.5) {
        g.save(); g.globalAlpha = .75; g.lineWidth = 2; g.strokeStyle = cfg.color;
        g.beginPath(); g.moveTo(oxp, oyp); g.lineTo(x, y); g.stroke();
        g.beginPath(); g.arc(oxp, oyp, 3, 0, Math.PI * 2); g.fillStyle = cfg.color; g.fill(); g.restore();
      }
      g.beginPath(); g.arc(x, y, 14, 0, Math.PI * 2); g.fillStyle = 'rgba(8,10,16,.92)'; g.fill();
      g.beginPath(); g.arc(x, y, 11.5, 0, Math.PI * 2); g.fillStyle = cfg.color; g.fill();
      g.lineWidth = 2; g.strokeStyle = 'rgba(255,246,214,.95)'; g.stroke();
      g.fillStyle = '#0d1119'; g.font = '900 15px "Hahmlet","Noto Serif KR",serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(String(FREE_TERR_BY_ID[tid] ? FREE_TERR_BY_ID[tid].n : ''), x, y + .5);
      if (!V.all) {
        /* 권역 확대 보기에서는 해도 위에 이름표도 붙인다(전체 보기는 표식만) */
        const rv = FREE_RIVALS[tid], lbl = raT(rv.name.ko, rv.name.en);
        g.font = '800 13px "Hahmlet","Noto Serif KR",serif'; g.textBaseline = 'top';
        g.lineWidth = 4; g.strokeStyle = 'rgba(250,243,226,.92)'; g.strokeText(lbl, x, y + 17);
        g.fillStyle = '#2a1c0a'; g.fillText(lbl, x, y + 17);
      }
      n++;
    }
    RA.lastDraw.chart = n;
  }

  /* ---------------- 기존 함수에 조용히 갈고리 걸기 ---------------- */
  try {
    if (typeof freeSt === 'function' && !freeSt._raiWrapped) {
      const _fs = freeSt;
      freeSt = function () {
        const F = _fs.apply(this, arguments);
        try { raEnsureIn(F); } catch (e) { }
        return F;
      };
      freeSt._raiWrapped = true;
    }
  } catch (e) { }
  try {
    if (typeof advanceTime === 'function' && !advanceTime._raiWrapped) {
      const _adv = advanceTime;
      advanceTime = function (dtMin) {
        let d0 = 0; try { d0 = S.year * 360 + (S.mon - 1) * 30 + S.day; } catch (e) { }
        const r = _adv.apply(this, arguments);
        try {
          const d1 = S.year * 360 + (S.mon - 1) * 30 + S.day;
          if (d1 !== d0 && S.mode !== 'title' && typeof freeOn === 'function' && freeOn()) rivalAIDayTick();
        } catch (e) { }
        return r;
      };
      advanceTime._raiWrapped = true;
    }
  } catch (e) { }
  try {
    if (typeof drawSeaMini === 'function' && !drawSeaMini._raiWrapped) {
      const _dm = drawSeaMini;
      drawSeaMini = function () { const r = _dm.apply(this, arguments); try { raDrawMiniMarkers(); } catch (e) { } return r; };
      drawSeaMini._raiWrapped = true;
    }
  } catch (e) { }
  try {
    if (typeof drawChart === 'function' && !drawChart._raiWrapped) {
      const _dc = drawChart;
      drawChart = function () { const r = _dc.apply(this, arguments); try { raDrawChartMarkers(); } catch (e) { } return r; };
      drawChart._raiWrapped = true;
    }
  } catch (e) { }
  try {
    if (typeof SCENES !== 'undefined' && SCENES.sea && typeof SCENES.sea.draw === 'function' && !SCENES.sea.draw._raiWrapped) {
      const _sd = SCENES.sea.draw;
      SCENES.sea.draw = function () { const r = _sd.apply(this, arguments); try { raDrawSeaMarkers(); } catch (e) { } return r; };
      SCENES.sea.draw._raiWrapped = true;
    }
  } catch (e) { }
  try {
    if (typeof freeOpenRivalsSheet === 'function' && !freeOpenRivalsSheet._raiWrapped) {
      const _os = freeOpenRivalsSheet;
      freeOpenRivalsSheet = function () {
        const r = _os.apply(this, arguments);
        try { raInsertPanel(); } catch (e) { }
        return r;
      };
      freeOpenRivalsSheet._raiWrapped = true;
    }
  } catch (e) { }
  try {
    if (typeof freeConquer === 'function' && !freeConquer._raiWrapped) {
      const _fc = freeConquer;
      freeConquer = function (tid) {
        const r = _fc.apply(this, arguments);
        try {
          if (typeof freeOn === 'function' && freeOn() && RA_ORDER.indexOf(tid) >= 0) {
            const ai = (S && S.free && S.free.rivalAI && S.free.rivalAI._v === 1) ? S.free.rivalAI : null;
            const st = ai && ai[tid]; const rv = FREE_RIVALS[tid];
            if (st && rv) {
              st.dest = null; st.cargo = null; st.action = 'idle'; st.departDay = raToday(); st.eta = raToday(); st.totalDays = 0;
              raLog(st, rv.house.ko + ' 해산 — ' + rv.reg.ko + ' 바다에서 물러났다',
                rv.house.en + ' disbanded — withdrew from the waters of ' + rv.reg.en, raToday());
            }
          }
        } catch (e) { }
        return r;
      };
      freeConquer._raiWrapped = true;
    }
  } catch (e) { }

  /* ---------------- 검수용 공개 API ---------------- */
  function raSnapshot() {
    if (typeof freeOn !== 'function' || !freeOn()) return { active: false, initialized: false };
    const ai = raStateRO();
    if (!ai) return { active: true, initialized: false };
    const today = raToday(), frac = raDayFrac(), rivals = {};
    for (const tid of RA_ORDER) {
      const st = ai[tid]; if (!st) continue;
      const r = FREE_RIVALS[tid], cfg = RA_CFG[tid];
      rivals[tid] = {
        tid: tid, name: r.name, house: r.house, tag: cfg.tag, color: cfg.color,
        weights: { tradeW: cfg.w.tradeW, investW: cfg.w.investW, defendW: cfg.w.defendW, aggrW: cfg.w.aggrW, longHaul: cfg.w.longHaul },
        gold: Math.round(st.gold), port: st.port, dest: st.dest, departDay: st.departDay, eta: st.eta, totalDays: st.totalDays,
        cargo: st.cargo ? { goodId: st.cargo.goodId, qty: st.cargo.qty, buyPrice: st.cargo.buyPrice } : null,
        action: st.action, lastActionDay: st.lastActionDay,
        lastLog: st.lastLog ? { ko: st.lastLog.ko, en: st.lastLog.en, day: st.lastLog.day } : null,
        history: (st.history || []).slice(0, 5).map(e => ({ ko: e.ko, en: e.en, day: e.day })),
        stats: { trades: st.stats.trades, profit: st.stats.profit, invests: st.stats.invests, raids: st.stats.raids },
        out: (typeof freeRivalOut === 'function') ? freeRivalOut(tid) : false,
        status: raStatus(tid, st), pos: raPos(tid, st, frac)
      };
    }
    return { active: true, initialized: true, lastDay: ai._lastDay, today: today, dayFrac: frac,
      perf: { ticks: RA.perf.ticks, days: RA.perf.days, totalMs: RA.perf.totalMs, lastMs: RA.perf.lastMs, maxMsPerDay: RA.perf.maxMsPerDay },
      lastDraw: Object.assign({}, RA.lastDraw), hooks: (ai._hooks || []).length, rivals: rivals };
  }
  window.rivalAIState = raSnapshot;
  window.rivalAIQA = {
    active() { return (typeof freeOn === 'function') && freeOn(); },
    ensure() { return window.rivalAIEnsure(); },
    state() { return raSnapshot(); },
    tick() { try { return rivalAIDayTick(); } catch (e) { return false; } },
    /* 하루씩 실제 게임 시간을 넘겨(방어 규칙 포함) n일 진행 */
    advance(n) {
      const k = Math.max(0, Math.round(n || 0));
      for (let i = 0; i < k; i++) { try { advanceTime(1440); } catch (e) { } }
      return raSnapshot();
    },
    rows() { return Array.from(document.querySelectorAll('#fraiRows .frai-row')).map(e => e.innerText.replace(/\s+/g, ' ').trim()); },
    panel() {
      const el = document.getElementById('frai'); const cv = document.getElementById('fraiMap');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { present: true, open: RA.panelOpen, rows: document.querySelectorAll('#fraiRows .frai-row').length,
        mapW: cv ? cv.width : 0, mapH: cv ? cv.height : 0, rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
        toggle: (document.getElementById('fraiTog') || {}).innerText || '' };
    },
    lastDraw() { return Object.assign({}, RA.lastDraw); },
    perf() { return Object.assign({}, RA.perf); },
    resetPerf() { RA.perf = { ticks: 0, days: 0, totalMs: 0, lastMs: 0, maxMsPerDay: 0 }; return true; },
    onTrade(tid, portId, goodId, qty) { return window.rivalAIOnTrade(tid, portId, goodId, qty); },
    openSheet() { try { freeOpenRivalsSheet(); return true; } catch (e) { return String(e); } },
    seaMap() { try { openSeaMap(); return true; } catch (e) { return String(e); } }
  };
})();
