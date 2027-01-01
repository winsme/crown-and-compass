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

  /* ---------------- 1.2 Phase 2 설정 — 시세 영향(±18%) · 바다 조우 · 소문 피드 ---------------- */
  const RA_P2 = {
    IMPACT_CAP: 0.18,        /* 라이벌 시세 영향 절대 상한 ±18% */
    IMPACT_DECAY: 0.82,      /* 하루마다 남는 비율 — 10일 뒤 약 14%, 14일 뒤 약 6% */
    IMPACT_MIN: 0.006,       /* 이보다 작아지면 삭제 */
    ENC_RANGE: 520,          /* 조우 인식 거리(세계 좌표 px) */
    ENC_COOL_DAYS: 2,        /* 같은 상단 재조우 쿨타임(게임 일) */
    ENC_COOL_MS: 60000,      /* 같은 상단 재조우 최소 실제 시간(ms) */
    ENC_ANY_MS: 25000        /* 조우 1회 뒤 전역 실제 시간 쿨타임(ms) */
  };
  /* 상단 고유 포인트 색 — 한스 청색 · 비앙카 금색 · 코피 사암빛 · 진명 청록 · 카르멘 로즈 */
  const RA_ENC_ACCENT = { europe: '#4f9dff', med: '#ffd166', afro_ind: '#e2a85c', east_asia: '#2dd4bf', americas: '#ff6f91' };
  /* 조우 협상·회피 성향 — 카르멘(공격형)·진명(경계)만 확률 회피, 나머지는 깔끔한 회피 */
  const RA_ENC_CFG = {
    europe:    { evade: 1,    kind: 'truce', tollRate: 0,     tollMin: 0,   tollMax: 0 },
    med:       { evade: 1,    kind: 'info',  tollRate: 0,     tollMin: 0,   tollMax: 0 },
    afro_ind:  { evade: 1,    kind: 'toll',  tollRate: 0.018, tollMin: 60,  tollMax: 420 },
    east_asia: { evade: 0.55, kind: 'toll',  tollRate: 0.028, tollMin: 120, tollMax: 900 },
    americas:  { evade: 0.40, kind: 'toll',  tollRate: 0.055, tollMin: 180, tollMax: 1500 }
  };
  /* 첫 조우 한 페이지 대사 — 2~3줄 안에 들어가도록 짧고 자연스럽게(어절 단위 줄바꿈 · 말줄임 없음) */
  const RA_ENC_LINE = {
    europe:    { ko: '한스가 손을 흔듭니다. “북해에서 또 만났군. 오늘은 싸우지 않겠나?”', en: 'Hans waves from his rail. “Met again in the North Sea. Truce today?”' },
    med:       { ko: '비앙카가 장부를 덮습니다. “싸우기 전에, 시세 이야기 하나 들으실래요?”', en: 'Bianca shuts her ledger, smiling. “Before we fight, want a price tip?”' },
    afro_ind:  { ko: '코피가 호탕하게 웃습니다. “통행세만 내면 향신료 길을 비켜 주지.”', en: 'Kofi laughs heartily. “Pay the toll and I’ll clear the spice lane.”' },
    east_asia: { ko: '진명이 장부를 덮습니다. “이 바다는 내 장부에 적혀 있소. 물러서겠소?”', en: 'Jin Myeong closes his ledger. “These waters are mine. Withdraw, or pay?”' },
    americas:  { ko: '카르멘이 웃습니다. “지나려면 통행료를 내. 아니면 내 포탄을 맞던가.”', en: 'Carmen grins over her gunports. “Pay a steep toll, or eat my broadside.”' }
  };
  const RA_ENC = { open: false, tid: '', page: null, mode: 'choice', busy: false, key: 0, rollOverride: null, failTimer: 0, last: null };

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
      raEnsureP2(ai);
      return ai;
    }
    if (typeof ai._lastDay !== 'number') ai._lastDay = today;
    if (!Array.isArray(ai._hooks)) ai._hooks = [];
    raEnsureP2(ai);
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
      try {
        raPushRumor(raStateRO(), 'raid', tid,
          r.name.ko + ', ' + raPortKo(to) + ' 앞바다에서 내 깃발을 압박한다',
          r.name.en + ' prowls off ' + raPortEn(to) + ', pressing your flag', day);
      } catch (e) { }
      return;
    }
    const rng = raDayRng(tid, day, 'loot|' + to);
    const loot = 420 + Math.floor(rng() * 6) * 110;
    st.gold += loot;
    raLog(st, r.name.ko + ', ' + raPortKo(to) + ' 앞바다 수송선을 습격해 ' + raNum(loot) + ' G를 챙겼다',
      r.name.en + ' raids a convoy off ' + raPortEn(to) + ' for ' + raNum(loot) + ' G', day);
    try {
      raPushRumor(raStateRO(), 'raid', tid,
        r.name.ko + ', ' + raPortKo(to) + ' 앞바다 수송선을 습격해 ' + raNum(loot) + ' G를 챙겼다',
        r.name.en + ' raids a convoy off ' + raPortEn(to) + ' for ' + raNum(loot) + ' G', day);
    } catch (e) { }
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
            /* 1.2 Phase 2 — 매각은 그 항구 시세를 밀어 내린다(최대 -18%) + 큰 거래는 소문으로 */
            try {
              raMarketImpact(tid, to, cg.goodId, 'sell', cg.qty);
              if (cg.qty >= 12) {
                raPushRumor(raStateRO(), 'trade', tid,
                  nmK + ', ' + raPortKo(to) + '에 ' + g.ko + ' ' + cg.qty + '개를 팔아 시세를 내렸다',
                  nmE + ' sells ' + cg.qty + ' ' + g.en + ' at ' + raPortEn(to) + ', easing prices', day);
              }
            } catch (e) { }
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
          /* 1.2 Phase 2 — 매입은 그 항구 시세를 밀어 올린다(최대 +18%) · 장거리 출항은 소문으로 */
          try {
            raMarketImpact(tid, st.port, plan.gid, 'buy', plan.qty);
            if (plan.days >= 8) {
              raPushRumor(raStateRO(), 'sail', tid,
                nmK + ', ' + raPortKo(st.port) + '에서 ' + g.ko + ' ' + plan.qty + '개를 싣고 ' + raPortKo(plan.dest) + '로 장거리 항로 (' + plan.days + '일)',
                nmE + ' loads ' + plan.qty + ' ' + g.en + ' at ' + raPortEn(st.port) + ' for a long haul to ' + raPortEn(plan.dest) + ' (' + plan.days + 'd)', day);
            }
          } catch (e) { }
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
    try {
      raPushRumor(raStateRO(), 'invest', tid,
        r.name.ko + ', ' + raPortKo(pid) + ' 항구 발전에 ' + raNum(cost) + ' G를 투자했다',
        r.name.en + ' invests ' + raNum(cost) + ' G in ' + raPortEn(pid), day);
    } catch (e) { }
  }

  /* ---------------- 하루 진행 (멱등: 같은 날 두 번 해도 한 번만) ---------------- */
  function rivalAIDayTick() {
    if (typeof freeOn !== 'function' || !freeOn()) return false;
    try {
      const F = (typeof freeSt === 'function') ? freeSt() : null; if (!F) return false;
      const ai = raEnsureIn(F); const today = raToday();
      if (ai._lastDay > today) ai._lastDay = today;
      let n = 0; const t0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : 0;
      while (ai._lastDay < today && n < 400) { ai._lastDay++; raDecayMarket(ai); raStepDay(ai, ai._lastDay); n++; }
      if (n > 0) {
        const dt = ((typeof performance !== 'undefined' && performance.now) ? performance.now() : 0) - t0;
        RA.perf.ticks += n; RA.perf.days++; RA.perf.totalMs += dt; RA.perf.lastMs = dt / n;
        if (dt / n > RA.perf.maxMsPerDay) RA.perf.maxMsPerDay = dt / n;
      }
      return true;
    } catch (e) { return false; }
  }
  window.rivalAIDayTick = rivalAIDayTick;

  /* Phase 2 훅 — 플레이어 교역/조우가 발생했을 때 상단 AI 가 받아 적고(기록), side 가 오면 그 상단의 시세 영향도 반영한다 */
  window.rivalAIOnTrade = function rivalAIOnTrade(tid, portId, goodId, qty, side) {
    try {
      if (typeof freeOn !== 'function' || !freeOn()) return false;
      if (!tid || RA_ORDER.indexOf(tid) < 0) return false;
      const F = (typeof freeSt === 'function') ? freeSt() : null; if (!F) return false;
      const ai = raEnsureIn(F); if (!ai) return false;
      if (!Array.isArray(ai._hooks)) ai._hooks = [];
      ai._hooks.push({ kind: 'trade', tid: tid, portId: portId || '', goodId: goodId || '', qty: Math.max(0, Math.round(qty || 0)), day: raToday() });
      if (ai._hooks.length > 20) ai._hooks.splice(0, ai._hooks.length - 20);
      const sd = (side === 'buy' || side === 'sell' || side === 'up' || side === 'down') ? side : 'buy';
      if (qty > 0) raMarketImpact(tid, portId, goodId, sd, qty);
      return true;
    } catch (e) { return false; }
  };
  window.rivalAIEnsure = function () {
    try { if (typeof freeOn !== 'function' || !freeOn()) return false; const F = (typeof freeSt === 'function') ? freeSt() : null; return !!raEnsureIn(F); } catch (e) { return false; }
  };

  /* ---------------- 위치 보간 (항구 ↔ 목적지, 세계 좌표) ---------------- */
  function raPos(tid, st, frac) {
    /* 검수용 — 테스트가 상단 위치를 잠시 지정할 때만(_qaPos) */
    if (st && st._qaPos && isFinite(st._qaPos.x) && isFinite(st._qaPos.y)) return { x: st._qaPos.x, y: st._qaPos.y, k: 0.5, sailing: true };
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
      '.frai-hint{margin-top:calc(var(--u)*5);font-size:calc(var(--u)*15.5);color:#8f866f;line-height:1.4}',
      /* 1.2 Phase 2 — 상단 동향 소문 피드 */
      '.frai-rums{margin-top:calc(var(--u)*8);padding:calc(var(--u)*7) calc(var(--u)*8);border-radius:calc(var(--u)*8);border:calc(var(--u)*1.2) solid rgba(201,163,83,.32);background:rgba(9,15,27,.74)}',
      '.frai-rumhd{font-size:calc(var(--u)*16.5);font-weight:800;color:#ffe6ab;line-height:1.35;margin-bottom:calc(var(--u)*4)}',
      '.frai-rumhd span{font-weight:600;color:#a99a76;margin-left:calc(var(--u)*4)}',
      '.frai-rum{display:flex;align-items:flex-start;gap:calc(var(--u)*5);font-size:calc(var(--u)*16.5);line-height:1.42;color:#efe2bd;padding:calc(var(--u)*2.5) 0;word-break:keep-all;overflow-wrap:break-word}',
      '.frai-rum i{flex:0 0 auto;width:calc(var(--u)*7);height:calc(var(--u)*7);border-radius:50%;background:var(--hc,#c9a353);margin-top:calc(var(--u)*7)}',
      '.frai-rum span{flex:1 1 auto;min-width:0;white-space:normal;overflow:visible;text-overflow:clip}',
      '.frai-rum em{font-style:normal;color:#a99a76;font-size:calc(var(--u)*14.5);white-space:nowrap;margin-left:calc(var(--u)*3)}',
      '.frai-rum.none{color:#a99a76;font-size:calc(var(--u)*15.5)}',
      /* 1.2 Phase 2 — 교역소 시세 영향 배지 */
      '.raimp{display:flex;flex-direction:column;gap:calc(var(--u)*3);margin:calc(var(--u)*6) 0 calc(var(--u)*2);padding:calc(var(--u)*6) calc(var(--u)*8)}',
      '.raimp-it{display:block;font-size:calc(var(--u)*17);line-height:1.4;color:#efe2bd;padding:calc(var(--u)*3) calc(var(--u)*8);border-radius:calc(var(--u)*6);border:calc(var(--u)*1.1) solid rgba(201,163,83,.34);border-left:calc(var(--u)*4) solid var(--hc,#c9a353);background:rgba(9,15,27,.78);word-break:keep-all;overflow-wrap:break-word}',
      '.raimp-it b{color:var(--hc,#ffe08a);font-weight:800}',
      '.raimp-it i{font-style:normal;color:#a99a76;font-size:calc(var(--u)*14.5);white-space:nowrap;margin-left:calc(var(--u)*3)}',
      /* 1.2 Phase 2 — 바다 위 상단 조우 : 살아 있는 바다 캔버스 위 하단 오버레이 카드(단색 배경 금지) */
      '#raEnc{position:absolute;inset:0;z-index:71;background:transparent;pointer-events:auto}',
      '#raEnc.hidden{display:none}',
      '#raEncBox{position:absolute;left:calc(var(--u)*12);right:calc(var(--u)*12);bottom:calc(var(--u)*26);pointer-events:auto;box-sizing:border-box;',
      '  padding:calc(var(--u)*15) calc(var(--u)*16) calc(var(--u)*12);border:calc(var(--u)*1.7) solid rgba(214,180,116,.92);border-top:calc(var(--u)*4.5) solid var(--ac,#d6b474);',
      '  border-radius:calc(var(--u)*8);',
      '  background-image:radial-gradient(circle at calc(var(--u)*9) calc(var(--u)*9),rgba(255,238,196,.16) 0 calc(var(--u)*2),rgba(0,0,0,0) calc(var(--u)*5)),linear-gradient(180deg,rgba(24,34,54,.97) 0%,rgba(9,14,26,.985) 60%,rgba(5,9,17,.99) 100%);',
      '  box-shadow:0 calc(var(--u)*8) calc(var(--u)*26) rgba(0,0,0,.7),inset 0 0 calc(var(--u)*30) rgba(201,163,83,.07);color:#f2e6c8}',
      '#raEncBox .raenc-bar{position:absolute;left:calc(var(--u)*16);right:calc(var(--u)*16);top:calc(var(--u)*-4.5);height:calc(var(--u)*4.5);background:linear-gradient(90deg,var(--ac,#d6b474),rgba(255,240,200,.15) 55%,rgba(0,0,0,0));display:block}',
      '.raenc-row{display:flex;align-items:flex-start;gap:calc(var(--u)*12)}',
      '.raenc-pt{flex:0 0 auto}',
      '.raenc-main{flex:1 1 auto;min-width:0}',
      '.raenc-nm{display:flex;align-items:baseline;gap:calc(var(--u)*8);row-gap:calc(var(--u)*1);flex-wrap:wrap;min-width:0;padding-bottom:calc(var(--u)*5);border-bottom:calc(var(--u)*1) solid rgba(201,163,83,.28)}',
      '.raenc-nm span{font-family:"Hahmlet",serif;font-weight:700;font-size:calc(var(--u)*28);color:#ffdf9d;letter-spacing:calc(var(--u)*.2);white-space:nowrap;flex:0 0 auto;max-width:100%;line-height:1.2}',
      '.raenc-nm i{font-style:normal;font-size:calc(var(--u)*16.5);color:var(--ac,#c8b58b);white-space:normal;overflow:visible;text-overflow:clip;min-width:0;max-width:100%;flex:0 1 auto;line-height:1.3}',
      '.raenc-tag{display:inline-block;font-size:calc(var(--u)*15);font-weight:800;color:#0d1119;background:var(--ac,#d6b474);border-radius:calc(var(--u)*999);padding:calc(var(--u)*1.5) calc(var(--u)*8);margin-top:calc(var(--u)*5);line-height:1.35;white-space:nowrap}',
      '.raenc-tx{font-family:"Hahmlet",serif;font-weight:500;font-size:calc(var(--u)*27);line-height:1.58;color:#f8efd8;word-break:keep-all;overflow-wrap:break-word;margin-top:calc(var(--u)*6);letter-spacing:calc(var(--u)*.1);text-shadow:0 calc(var(--u)*1) calc(var(--u)*2) rgba(0,0,0,.45);white-space:normal;overflow:visible;text-overflow:clip}',
      '.raenc-opts{display:flex;flex-direction:column;gap:calc(var(--u)*6);margin-top:calc(var(--u)*9)}',
      '.raenc-opts:empty{display:none}',
      '.raenc-opts .ropt{display:flex;align-items:center;gap:calc(var(--u)*8);width:100%;text-align:left;cursor:pointer;padding:calc(var(--u)*8) calc(var(--u)*11);border-radius:calc(var(--u)*6);border:calc(var(--u)*1.2) solid rgba(201,163,83,.45);background:rgba(255,240,200,.045);color:#f6ebce;font-family:"Hahmlet",serif;font-size:calc(var(--u)*24);font-weight:500;min-height:calc(var(--u)*54);line-height:1.3;box-sizing:border-box}',
      '.raenc-opts .ropt:active{background:rgba(255,240,200,.12)}',
      '.raenc-opts .ropt.pri{border-color:var(--ac,#ffd98a);background:rgba(255,217,138,.12);color:#ffe9b8}',
      '.raenc-opts .ropt.fight{border-color:rgba(255,120,110,.75);color:#ffd9d0}',
      '.raenc-opts .ropt.evade{border-color:rgba(140,210,255,.55);color:#dbeeff}'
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
        '<div class="frai-rums" id="fraiRums"></div>' +
        '<div class="frai-hint">' + raT('표식 번호 = 해역 번호(1~5) · 색 = 상단 · 점선 = 항해 중 항로', 'Marker number = sea (1–5) · colour = house · dotted line = voyage in progress') + '</div>' +
      '</div></div>';
  }
  function raRefreshRows() {
    const box = document.getElementById('fraiRows'); if (!box) return;
    const ai = raStateRO(); if (!ai) return;
    const html = raRowsHTML(ai);
    if (box._raiLast !== html) { box._raiLast = html; box.innerHTML = html; }
    const rb = document.getElementById('fraiRums');
    if (rb) {
      const rh = raRumorsHTML(ai);
      if (rb._raiLast !== rh) { rb._raiLast = rh; rb.innerHTML = rh; }
    }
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

  /* =========================================================================
     1.2 Phase 2 — 시세 영향(±18%) · 바다 조우 · 소문 피드
     · 자유 항해 전용 · 100% 오프라인 · 스토리 모드 무침범
     ========================================================================= */

  /* ---------- 시세 영향 : 상단 매입은 +, 매도는 −, 하루마다 감쇠 ---------- */
  function raEnsureP2(ai) {
    if (!ai) return ai;
    if (!ai.market || typeof ai.market !== 'object') ai.market = {};
    if (!Array.isArray(ai._rumors)) ai._rumors = [];
    if (!ai._enc || typeof ai._enc !== 'object') ai._enc = { map: {}, lastAny: 0 };
    if (!ai._enc.map || typeof ai._enc.map !== 'object') ai._enc.map = {};
    if (typeof ai._enc.lastAny !== 'number') ai._enc.lastAny = 0;
    if (typeof ai._encSeq !== 'number') ai._encSeq = 0;
    if (!ai._encCount || typeof ai._encCount !== 'object') ai._encCount = {};
    return ai;
  }
  function raClampImp(v) {
    if (typeof v !== 'number' || !isFinite(v)) v = 0;
    return Math.max(-RA_P2.IMPACT_CAP, Math.min(RA_P2.IMPACT_CAP, v));
  }
  function raDaysAgoTxt(day) {
    const ago = Math.max(0, raToday() - (day == null ? raToday() : day));
    return ago <= 0 ? raT('오늘', 'today') : raT(ago + '일 전', ago + 'd ago');
  }
  function raMarketImpact(tid, pid, gid, side, qty) {
    try {
      if (typeof freeOn !== 'function' || !freeOn() || !pid || !gid) return 0;
      if (RA_ORDER.indexOf(tid) < 0) return 0;
      if (typeof TR_GOOD_BY_ID !== 'undefined' && !TR_GOOD_BY_ID[gid]) return 0;
      const F = (typeof freeSt === 'function') ? freeSt() : null; if (!F) return 0;
      const ai = raEnsureP2(raEnsureIn(F)); if (!ai) return 0;
      const q = Math.max(1, Math.round(qty || 1));
      const dir = (side === 'sell' || side === 'down' || side === -1) ? -1 : 1;
      const mag = Math.min(0.075, 0.012 + q * 0.0016);        /* 1회 거래 1.2% ~ 7.5% */
      const key = pid + '|' + gid;
      const cur = ai.market[key] || (ai.market[key] = { pid: pid, gid: gid, tid: tid, v: 0, day: raToday() });
      cur.v = raClampImp((cur.v || 0) + dir * mag);
      cur.tid = tid; cur.day = raToday();
      const keys = Object.keys(ai.market);
      if (keys.length > 32) {
        keys.sort((a, b) => Math.abs(ai.market[a].v || 0) - Math.abs(ai.market[b].v || 0));
        for (let i = 0; i < keys.length - 32; i++) delete ai.market[keys[i]];
      }
      return cur.v;
    } catch (e) { return 0; }
  }
  function raDecayMarket(ai) {
    try {
      if (!ai || !ai.market) return;
      for (const key in ai.market) {
        const e = ai.market[key]; if (!e) continue;
        e.v = (e.v || 0) * RA_P2.IMPACT_DECAY;
        if (Math.abs(e.v) < RA_P2.IMPACT_MIN) delete ai.market[key];
      }
    } catch (e) { }
  }
  function raMktDelta(pid, gid) {
    try {
      const ai = raStateRO(); const m = ai && ai.market;
      if (!m) return 0;
      const e = m[pid + '|' + gid];
      return e ? raClampImp(e.v || 0) : 0;
    } catch (e) { return 0; }
  }
  function raMktMult(pid, gid) { return 1 + raMktDelta(pid, gid); }
  /* 반올림까지 포함해 가격 비율이 절대 ±18% 를 넘지 않게(위로는 내림, 아래로는 올림) */
  function raMktPrice(base, pid, gid) {
    const v = raMktDelta(pid, gid);
    if (!v || !(base > 0)) return base;
    let p = Math.round(base * (1 + v));
    if (v > 0) p = Math.min(p, Math.floor(base * (1 + RA_P2.IMPACT_CAP)));
    else p = Math.max(p, Math.ceil(base * (1 - RA_P2.IMPACT_CAP)));
    return Math.max(1, p);
  }
  function raMarketList() {
    try {
      const ai = raStateRO(); const m = ai && ai.market; if (!m) return [];
      const out = [];
      for (const key in m) { const e = m[key]; if (e) out.push({ pid: e.pid, gid: e.gid, tid: e.tid, v: Math.round((e.v || 0) * 10000) / 10000, day: e.day }); }
      out.sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
      return out;
    } catch (e) { return []; }
  }
  function raPushRumor(ai, kind, tid, ko, en, day) {
    try {
      if (!ai) return;
      raEnsureP2(ai);
      const d = (day == null) ? raToday() : day;
      const top = ai._rumors[0];
      if (top && top.ko === ko) return;
      ai._rumors.unshift({ kind: kind || 'note', tid: tid || '', ko: ko, en: en, day: d });
      if (ai._rumors.length > 5) ai._rumors.length = 5;
    } catch (e) { }
  }
  function raRumorsHTML(ai) {
    const list = (ai && Array.isArray(ai._rumors)) ? ai._rumors : [];
    if (!list.length) return '<div class="frai-rum none">📣 ' + raT('아직 들려온 소문이 없습니다 — 하루가 지나면 상단의 움직임이 소문으로 흐릅니다.', 'No rumours yet — rival moves will travel as word as days pass.') + '</div>';
    let h = '<div class="frai-rumhd">📣 ' + raT('최근 소문', 'Latest word') + ' <span>' + list.length + ' / 5</span></div>';
    for (const e of list) {
      const acc = RA_ENC_ACCENT[e.tid] || (RA_CFG[e.tid] && RA_CFG[e.tid].color) || '#c9a353';
      h += '<div class="frai-rum" data-kind="' + (e.kind || '') + '" data-tid="' + (e.tid || '') + '" style="--hc:' + acc + '"><i></i><span>' +
        raT(e.ko, e.en) + ' <em>· ' + raDaysAgoTxt(e.day) + '</em></span></div>';
    }
    return h;
  }
  /* 교역소 시트 상단 — 최근 이 항구 시세를 움직인 상단 배지 */
  function raInjectTradeImpact(pid) {
    try {
      if (typeof freeOn !== 'function' || !freeOn() || !pid) return;
      const mb = document.getElementById('modalBody'); if (!mb) return;
      const old = document.getElementById('raImpBadge'); if (old) old.remove();
      const ai = raStateRO(); if (!ai || !ai.market) return;
      const list = [];
      for (const key in ai.market) { const e = ai.market[key]; if (e && e.pid === pid && Math.abs(e.v || 0) >= 0.008) list.push(e); }
      if (!list.length) return;
      list.sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
      const shown = list.slice(0, 2);
      const div = document.createElement('div');
      div.id = 'raImpBadge'; div.className = 'raimp'; div.setAttribute('data-raimp', '1');
      let h = '';
      for (const e of shown) {
        const r = FREE_RIVALS[e.tid], c = RA_CFG[e.tid], g = raGoodInfo(e.gid);
        if (!r || !c) continue;
        const acc = RA_ENC_ACCENT[e.tid] || c.color;
        const pct = Math.max(1, Math.round(Math.abs(e.v) * 100));
        const up = (e.v || 0) > 0;
        const head = up ? raT(r.house.ko + ' 매입 영향 ↑', r.house.en + ' buying pressure ↑')
          : raT(r.house.ko + ' 매도 영향 ↓', r.house.en + ' selling pressure ↓');
        h += '<span class="raimp-it" data-tid="' + e.tid + '" data-gid="' + e.gid + '" data-dir="' + (up ? 'up' : 'dn') + '" style="--hc:' + acc + '">' +
          '<b>⚖ ' + head + '</b> ' + raT(g.ko + ' ' + (up ? '+' : '−') + pct + '%', g.en + ' ' + (up ? '+' : '−') + pct + '%') +
          ' <i>· ' + raDaysAgoTxt(e.day) + '</i></span>';
      }
      if (!h) return;
      div.innerHTML = h;
      const sep = mb.querySelector(':scope > .sep');
      if (sep && sep.parentNode) sep.parentNode.insertBefore(div, sep.nextSibling);
      else mb.insertBefore(div, mb.firstChild);
    } catch (e) { }
  }

  /* ---------- 바다 조우 : 쿨타임 · 판정 준비 ---------- */
  function raEncCanMeet(ai, tid) {
    try {
      const now = Date.now();
      if (now < (ai._enc.lastAny || 0)) return false;
      const rec = ai._enc.map && ai._enc.map[tid];
      if (rec) {
        if (now < (rec.real || 0)) return false;
        if (raDayFrac() < (rec.until || 0)) return false;
      }
      return true;
    } catch (e) { return false; }
  }
  function raEncSetCool(ai, tid) {
    try {
      if (!ai) return;
      raEnsureP2(ai);
      const now = Date.now();
      ai._enc.map[tid] = { until: raDayFrac() + RA_P2.ENC_COOL_DAYS, real: now + RA_P2.ENC_COOL_MS, day: raToday() };
      ai._enc.lastAny = now + RA_P2.ENC_ANY_MS;
      ai._encSeq = (ai._encSeq || 0) + 1;
      ai._encCount[tid] = (ai._encCount[tid] || 0) + 1;
    } catch (e) { }
  }
  function raEncResetCool(tid) {
    try {
      const ai = raStateRO(); if (!ai) return false;
      raEnsureP2(ai);
      if (tid) delete ai._enc.map[tid]; else ai._enc.map = {};
      ai._enc.lastAny = 0;
      return true;
    } catch (e) { return false; }
  }
  function raTollFor(tid) {
    const ec = RA_ENC_CFG[tid];
    const g = Math.max(0, Math.round((typeof S !== 'undefined' && S && S.gold) || 0));
    if (!(ec && ec.tollRate > 0)) return 0;
    let t = Math.round(g * ec.tollRate / 10) * 10;
    t = Math.max(ec.tollMin, Math.min(ec.tollMax, t));
    return Math.max(0, Math.min(g, t));
  }
  /* 비앙카의 시세 쪽지 — 내 화물(없으면 그녀의 선호 품목) 중 오늘 가장 비싸게 팔리는 항구 */
  function raInfoTip(tid) {
    try {
      if (typeof trSellPrice !== 'function') return null;
      const gids = [];
      if (S.cargo) for (const gid in S.cargo) if (S.cargo[gid] && S.cargo[gid].qty > 0) gids.push(gid);
      const fav = (RA_CFG[tid] && RA_CFG[tid].fav) || [];
      for (const g of fav) if (gids.indexOf(g) < 0) gids.push(g);
      const ports = raTradePorts();
      for (let gi = 0; gi < Math.min(gids.length, 3); gi++) {
        const gid = gids[gi];
        if (typeof TR_GOOD_BY_ID !== 'undefined' && !TR_GOOD_BY_ID[gid]) continue;
        let best = null;
        for (const p of ports) {
          let pr = 0; try { pr = trSellPrice(p.id, gid); } catch (e) { pr = 0; }
          if (pr > 0 && (!best || pr > best.price)) best = { pid: p.id, price: pr };
        }
        if (best) {
          const pn = raPortName(best.pid), g = raGoodInfo(gid);
          return { gid: gid, pid: best.pid, price: best.price, g: g.ko, ge: g.en, p: pn.ko, pe: pn.en };
        }
      }
    } catch (e) { }
    return null;
  }

  /* ---------- 바다 조우 : 오버레이 카드(살아 있는 바다 위 하단 카드) ---------- */
  function raEncEl() {
    let ov = document.getElementById('raEnc');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'raEnc'; ov.className = 'hidden';
    ov.innerHTML =
      '<div id="raEncBox" role="dialog" aria-label="rival encounter">' +
        '<i class="raenc-bar"></i>' +
        '<div class="raenc-row">' +
          '<div class="raenc-pt ptfr"><canvas id="raEncPt" width="120" height="160"></canvas></div>' +
          '<div class="raenc-main">' +
            '<div class="raenc-nm"><span id="raEncWho"></span><i id="raEncRole"></i></div>' +
            '<div class="raenc-tag" id="raEncTag"></div>' +
            '<div class="raenc-tx" id="raEncTx"></div>' +
            '<div class="raenc-opts" id="raEncOpts"></div>' +
          '</div>' +
        '</div>' +
      '</div>';
    (document.getElementById('stage') || document.body).appendChild(ov);
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach(function (t) {
      ov.addEventListener(t, function (ev) { try { ev.stopPropagation(); } catch (e) { } }, { passive: true });
    });
    return ov;
  }
  function raEncPaintPortrait(tid) {
    try {
      const r = FREE_RIVALS[tid]; if (!r || !r.pt) return;
      const cv = document.getElementById('raEncPt'); if (!cv) return;
      if (typeof ptScale === 'function') ptScale();
      if (typeof ptImg === 'function') {
        const im = ptImg(r.pt);
        if (im && !im.complete) im.addEventListener('load', function () { try { if (RA_ENC.open && RA_ENC.tid === tid && typeof ptPaint === 'function') ptPaint(cv, r.pt); } catch (e) { } }, { once: true });
      }
      if (typeof ptPaint === 'function') ptPaint(cv, r.pt);
    } catch (e) { }
  }
  function raEncRender(mode, page, btns) {
    const ov = raEncEl(); if (!ov) return;
    const tid = RA_ENC.tid, r = FREE_RIVALS[tid]; if (!r) return;
    const c = RA_CFG[tid], ec = RA_ENC_CFG[tid];
    const acc = RA_ENC_ACCENT[tid] || c.color;
    const box = document.getElementById('raEncBox');
    if (box) { box.style.setProperty('--ac', acc); box.setAttribute('data-tid', tid); box.setAttribute('data-accent', acc); box.setAttribute('data-mode', mode); box.setAttribute('data-kind', RA_ENC.kind || 'choice'); }
    const who = document.getElementById('raEncWho'), role = document.getElementById('raEncRole'), tag = document.getElementById('raEncTag');
    const tx = document.getElementById('raEncTx'), opts = document.getElementById('raEncOpts');
    if (who) who.textContent = raT(r.name.ko, r.name.en);
    if (role) role.textContent = raT(r.house.ko + ' · ' + c.tag.ko, r.house.en + ' — ' + c.tag.en);
    if (tag) tag.textContent = RA_ENC.kind === 'evade-fail' ? raT('💨 회피 실패', '💨 Evade failed')
      : (mode === 'choice' ? raT('⚔ 상단 조우', '⚔ Rival encounter') : raT('🤝 통행 협상', '🤝 Passage parley'));
    if (tx) tx.textContent = page ? raT(page.ko, page.en) : '';
    if (opts) {
      opts.innerHTML = '';
      (btns || []).forEach(function (b) {
        const el = document.createElement('button');
        el.type = 'button'; el.className = 'ropt' + (b.cls ? ' ' + b.cls : '');
        el.setAttribute('data-raenc', b.id);
        el.textContent = raT(b.ko, b.en);
        el.addEventListener('pointerdown', function (ev) { try { ev.stopPropagation(); } catch (e) { } });
        el.onclick = function (ev) { try { ev.stopPropagation(); } catch (e) { } try { if (typeof sfx === 'function') sfx('click', .2); } catch (e) { } raEncAct(b.id); };
        opts.appendChild(el);
      });
    }
    ov.classList.remove('hidden');
    try { requestAnimationFrame(function () { try { if (typeof ptScale === 'function') ptScale(); } catch (e) { } }); } catch (e) { }
  }
  function raEncOpen(tid, source) {
    try {
      if (RA_ORDER.indexOf(tid) < 0) return false;
      if (typeof freeOn !== 'function' || !freeOn()) return false;
      const F = (typeof freeSt === 'function') ? freeSt() : null;
      const ai = raEnsureP2(raEnsureIn(F)); if (!ai) return false;
      if (RA_ENC.failTimer) { clearTimeout(RA_ENC.failTimer); RA_ENC.failTimer = 0; }
      RA_ENC.open = true; RA_ENC.tid = tid; RA_ENC.mode = 'choice'; RA_ENC.kind = 'choice'; RA_ENC.busy = false; RA_ENC.key++; RA_ENC.tip = null;
      try { if (typeof freeAdvisorHide === 'function') freeAdvisorHide(false); } catch (e) { }
      try { const adv = document.getElementById('frvadv'); if (adv) { adv.classList.remove('show'); adv.classList.add('hidden'); } } catch (e) { }
      const line = RA_ENC_LINE[tid] || { ko: '낯선 상단이 다가옵니다.', en: 'A rival company closes in.' };
      RA_ENC.page = line;
      raEncSetCool(ai, tid);
      /* 자동항해·배속을 기억해 두고 카드 동안만 배를 멈춘다 — 닫으면 그대로 이어 간다(seaBattleKeepAuto/ResumeAuto) */
      try { if (typeof seaBattleKeepAuto === 'function') seaBattleKeepAuto(); } catch (e) { }
      try { if (typeof SEA !== 'undefined' && SEA) { SEA.auto = false; if (typeof NAV !== 'undefined' && NAV) NAV.path = null; } } catch (e) { }
      try { if (typeof SEA !== 'undefined' && SEA) SEA.pirateCalmUntil = Math.max(SEA.pirateCalmUntil || 0, performance.now() + 15000); } catch (e) { }
      const ec = RA_ENC_CFG[tid];
      const btns = [
        { id: 'fight', ko: '⚔️ 교전', en: '⚔️ Engage', cls: 'fight' },
        { id: 'talk', ko: '🤝 통행 협상', en: '🤝 Negotiate passage', cls: '' },
        { id: 'evade', ko: ec.evade < 1 ? ('💨 회피 (성공 ' + Math.round(ec.evade * 100) + '%)') : '💨 회피',
          en: ec.evade < 1 ? ('💨 Evade (' + Math.round(ec.evade * 100) + '%)') : '💨 Evade', cls: 'evade' }
      ];
      raEncRender('choice', line, btns);
      raEncPaintPortrait(tid);
      RA_ENC.last = { tid: tid, source: source || 'sea', at: Date.now() };
      return true;
    } catch (e) { return false; }
  }
  function raEncClose(noResume) {
    try {
      if (RA_ENC.failTimer) { clearTimeout(RA_ENC.failTimer); RA_ENC.failTimer = 0; }
      RA_ENC.open = false; RA_ENC.busy = false; RA_ENC.tid = ''; RA_ENC.page = null;
      const ov = document.getElementById('raEnc'); if (ov) ov.classList.add('hidden');
      const opts = document.getElementById('raEncOpts'); if (opts) opts.innerHTML = '';
      if (!noResume) { try { if (typeof seaBattleResumeAuto === 'function' && typeof SEA !== 'undefined' && SEA && SEA._resumeTarget) seaBattleResumeAuto(); } catch (e) { } }
    } catch (e) { }
  }
  function raEncShowResult(tid, page, kind) {
    RA_ENC.tid = tid; RA_ENC.page = page; RA_ENC.mode = 'result'; RA_ENC.kind = kind || 'parley'; RA_ENC.busy = false;
    raEncRender('result', page, [{ id: 'sail', ko: '계속 항해', en: 'Sail on', cls: 'pri' }]);
  }
  function raEncAct(id) {
    if (!RA_ENC.open) return;
    const tid = RA_ENC.tid;
    if (id === 'fight') { raEncStartBattle(tid, 'engage'); return; }
    if (id === 'talk') { raEncNegotiate(tid); return; }
    if (id === 'evade') { raEncEvade(tid); return; }
    if (id === 'sail') { raEncClose(); return; }
  }
  function raEncNegotiate(tid) {
    try {
      const r = FREE_RIVALS[tid], ec = RA_ENC_CFG[tid];
      const ai = raStateRO(); raEnsureP2(ai);
      let page = null, gold = 0;
      if (ec.kind === 'truce') {
        page = { ko: '한스가 길을 비켜 줍니다. “친구에게 통행료는 없지. 좋은 항해를!”', en: 'Hans makes way. “No toll for a friend. Fair winds!”' };
      } else if (ec.kind === 'info') {
        const tip = raInfoTip(tid);
        page = tip
          ? { ko: '비앙카가 쪽지를 건넵니다. “' + tip.g + '은 오늘 ' + tip.p + '가 제일 비싸요.”', en: 'Bianca slips you a note. “' + tip.ge + ' sells best at ' + tip.pe + ' today.”' }
          : { ko: '비앙카가 쪽지를 건넵니다. “적어 둔 항구에서 값을 잘 쳐줄 거예요.”', en: 'Bianca slips you a note. “You’ll get a good price at the port on this slip.”' };
        RA_ENC.tip = tip || null;
      } else {
        const toll = raTollFor(tid);
        gold = toll;
        if (toll > 0) { try { S.gold = Math.max(0, (S.gold || 0) - toll); if (typeof goldWhy === 'function') goldWhy('통행세', 'passage toll'); syncHUD(); } catch (e) { } }
        const n = raNum(toll);
        if (tid === 'afro_ind') page = { ko: '코피가 ' + n + ' G를 받고 길을 비켜 줍니다. “향신료나 싣고 또 오게.”', en: 'Kofi takes ' + n + ' G toll and clears the lane. “Bring spice next time.”' };
        else if (tid === 'east_asia') page = { ko: '진명이 ' + n + ' G를 받고 장부에 적습니다. “질서는 값이 있지요.”', en: 'Jin Myeong takes ' + n + ' G and notes it. “Order has its price.”' };
        else page = { ko: '카르멘이 ' + n + ' G를 챙기고 비켜 줍니다. “현명한 선택이야.”', en: 'Carmen pockets ' + n + ' G and lets you pass. “Smart choice.”' };
      }
      try {
        raPushRumor(ai, 'encounter', tid,
          r.name.ko + '와 바다에서 조우 — 통행 협상으로 빠져나왔다' + (gold > 0 ? ' (' + raNum(gold) + ' G)' : ''),
          'Encountered ' + r.name.en + ' at sea — talked your way past' + (gold > 0 ? ' (' + raNum(gold) + ' G)' : ''), raToday());
      } catch (e) { }
      try { if (typeof sfx === 'function') sfx('coin', .25); } catch (e) { }
      raEncShowResult(tid, page, 'parley');
    } catch (e) { raEncClose(); }
  }
  function raEncEvade(tid) {
    try {
      const r = FREE_RIVALS[tid], ec = RA_ENC_CFG[tid];
      const ai = raStateRO(); raEnsureP2(ai);
      if (ec.evade >= 1) {
        try {
          raPushRumor(ai, 'encounter', tid,
            r.name.ko + '와 바다에서 마주쳤지만 조용히 돛을 돌려 빠져나왔다',
            'Slipped quietly past ' + r.name.en + ' at sea', raToday());
        } catch (e) { }
        raEncClose();
        try { toast(raT('돛을 돌려 조용히 빠져나왔습니다', 'You turn your sails and slip away quietly'), 2200); } catch (e) { }
        return;
      }
      const pct = Math.round(ec.evade * 100);
      let roll = Math.random();
      if (RA_ENC.rollOverride != null) { roll = RA_ENC.rollOverride; RA_ENC.rollOverride = null; }
      if (roll < ec.evade) {
        try {
          raPushRumor(ai, 'encounter', tid,
            r.name.ko + '의 추격을 뿌리치고 회피에 성공했다 (' + pct + '%)',
            'Outran ' + r.name.en + ' and broke away (' + pct + '%)', raToday());
        } catch (e) { }
        raEncClose();
        try { toast(raT('회피 성공 (' + pct + '%) — ' + r.name.ko + '가 뒤따르지 않습니다', 'Evaded (' + pct + '%) — ' + r.name.en + ' holds back'), 2400); } catch (e) { }
        return;
      }
      /* 회피 실패 → 교전 */
      RA_ENC.busy = true; RA_ENC.kind = 'evade-fail';
      const page = { ko: '회피 실패 — ' + r.name.ko + '의 포문이 열립니다!', en: 'Evade failed — ' + r.name.en + ' opens her gunports!' };
      raEncRender('result', page, []);
      if (RA_ENC.failTimer) clearTimeout(RA_ENC.failTimer);
      RA_ENC.failTimer = setTimeout(function () { RA_ENC.failTimer = 0; raEncStartBattle(tid, 'evade-fail'); }, 750);
    } catch (e) { raEncClose(); }
  }

  /* ---------- 상단 교전 : 플레이어 성장·함대에 맞춘 스케일 ---------- */
  function raEncKindTid(kind) { return (typeof kind === 'string' && kind.indexOf('ra_enc_') === 0) ? kind.slice(7) : ''; }
  function raEncScale(tid) {
    const b = FREE_RIVAL_BAT[tid], r = FREE_RIVALS[tid];
    let pp = 1, pGun = 1, pCrew = 40, pHull = 520;
    try {
      const cls = (typeof shipClassNow === 'function') ? shipClassNow() : 'caravel';
      const cb = (typeof SHIP_CLASS_BATTLE !== 'undefined' && SHIP_CLASS_BATTLE[cls]) || { gun: 1, crew: 40 };
      pGun = (cb.gun || 1) * (1 + (typeof shipGunBonus === 'function' ? shipGunBonus() : 0));
      pCrew = Math.max(16, (S.crewMax || cb.crew || 40));
      pHull = Math.max(1, (S.hullMax || 520));
      const hullK = Math.min(1.8, Math.max(0.8, pHull / 520));
      const gunK = Math.max(0.8, pGun);
      const crewK = Math.min(2.4, Math.max(0.7, (cb.crew || 40) / 40));
      const escK = 1 + 0.30 * Math.max(0, ((typeof fleetSize === 'function') ? fleetSize() : 1) - 1);
      const fameK = 1 + Math.min(0.35, (S.fame || 0) / 300);
      pp = Math.max(0.55, Math.min(2.0, (0.30 * hullK + 0.35 * gunK + 0.15 * crewK + 0.20 * escK) * fameK));
    } catch (e) { pp = 1; }
    const stars = (r && r.stars) || 1;
    const tierMul = 0.86 + (stars - 1) * 0.065;
    const scale = Math.max(0.40, Math.min(1.22, (0.52 + 0.42 * (pp - 1)) * tierMul));
    /* 초반 원킬 방지 — 적 선체·포문·선원이 내 배를 넘지 않게 상한 */
    const hull = Math.max(120, Math.min(Math.round(b.hull * scale), Math.round(pHull * 0.95)));
    const crew = Math.max(18, Math.min(Math.round(b.crew * scale), Math.round(pCrew * 1.15)));
    const gun = Math.max(0.62, Math.min(+(b.gun * (0.80 + 0.22 * Math.min(1.2, scale))).toFixed(3), Math.floor(pGun * 0.96 * 1000) / 1000));
    const shots = Math.max(3, Math.min(b.shots, Math.round(b.shots * (0.70 + 0.30 * Math.min(1, scale)))));
    return {
      kind: 'ra_enc_' + tid, ko: b.ko, en: b.en, short: b.short,
      hull: hull, crew: crew, gun: gun, speed: b.speed, evade: b.evade, acc: Math.max(0.46, b.acc - 0.02),
      shots: shots, reload: b.reload, sailHp: Math.max(60, Math.round(b.sailHp * scale)),
      prize: Math.max(200, Math.round(b.prize * scale)), loot: [Math.max(80, Math.round(b.loot[0] * scale)), Math.max(140, Math.round(b.loot[1] * scale))],
      board: b.board, capClass: b.capClass, look: b.look,
      scale: +scale.toFixed(3), pp: +pp.toFixed(3)
    };
  }
  function raEncMakePirate(tid) {
    const def = raEncScale(tid);
    try { if (typeof BAT_ENEMY_TYPES !== 'undefined') BAT_ENEMY_TYPES[def.kind] = def; } catch (e) { }
    let x = 0, y = 0, a = 0;
    try { if (typeof SEA !== 'undefined' && SEA.ship) { x = SEA.ship.x; y = SEA.ship.y; a = SEA.ship.a || 0; } } catch (e) { }
    RA_ENC.battleDef = def;
    return { kind: def.kind, x: x, y: y, a: a, alive: true, cool: 0, encounter: true, rivalTid: tid };
  }
  function raEncStartBattle(tid, how) {
    try {
      const r = FREE_RIVALS[tid]; if (!r) { raEncClose(); return; }
      const ai = raStateRO(); raEnsureP2(ai); if (ai) raEncSetCool(ai, tid);
      const pirate = raEncMakePirate(tid);
      RA_ENC.battleHow = how || 'engage';
      try { if (typeof seaBattleKeepAuto === 'function') seaBattleKeepAuto(); } catch (e) { }
      raEncClose(true);
      try { if (typeof SEA !== 'undefined' && SEA) SEA.why = 'rival-encounter'; } catch (e) { }
      try { if (typeof SEA !== 'undefined' && SEA) SEA.auto = false; if (typeof NAV !== 'undefined' && NAV) NAV.path = null; } catch (e) { }
      try { toast(raT('⚔ ' + r.name.ko + '와 교전 — ' + r.cls.ko + ' ' + r.flag.ko, '⚔ Battle with ' + r.name.en + ' — ' + r.cls.en + ' ' + r.flag.en), 2400); } catch (e) { }
      if (typeof startBattle === 'function') startBattle(pirate);
    } catch (e) { try { raEncClose(); } catch (x) { } }
  }
  function raEncVictoryReward(tid) {
    const r = FREE_RIVALS[tid], cfg = RA_CFG[tid], stars = (r && r.stars) || 1;
    const out = { tid: tid, cargo: null, cargoGid: '', cargoQty: 0, goldAlt: 0 };
    try {
      const gid = (cfg.fav || []).find(g => typeof TR_GOOD_BY_ID !== 'undefined' && TR_GOOD_BY_ID[g]) || 'wheat';
      const g = raGoodInfo(gid);
      const want = 2 + (stars >= 3 ? 1 : 0);
      let can = want;
      try {
        const used = (typeof trCargoUsed === 'function') ? trCargoUsed() : 0;
        const max = (typeof trCargoMax === 'function') ? trCargoMax() : 48;
        const vol = Math.max(1, g.vol || 1);
        can = Math.max(0, Math.min(want, Math.floor((max - used) / vol)));
      } catch (e) { can = want; }
      if (can > 0) {
        if (!S.cargo) S.cargo = {};
        const c = S.cargo[gid] || (S.cargo[gid] = { qty: 0, avg: 0 });
        c.avg = c.qty > 0 ? (c.avg * c.qty) / (c.qty + can) : 0;
        c.qty += can;
        out.cargo = g; out.cargoGid = gid; out.cargoQty = can;
      } else {
        const alt = 90 + stars * 40; S.gold = (S.gold || 0) + alt; out.goldAlt = alt;
      }
      const ai = raStateRO(); raEnsureP2(ai);
      raEncSetCool(ai, tid);
      raPushRumor(ai, 'encounter', tid,
        r.name.ko + '와의 교전에서 이겨 ' + (out.cargoQty ? g.ko + ' ' + out.cargoQty + '개' : raNum(out.goldAlt) + ' G') + '를 챙겼다',
        'Beat ' + r.name.en + ' in a sea skirmish and seized ' + (out.cargoQty ? out.cargoQty + ' ' + g.en : raNum(out.goldAlt) + ' G'), raToday());
      try { syncHUD(); } catch (e) { }
    } catch (e) { }
    return out;
  }
  function raEncAppendVictoryLine(extra) {
    try {
      if (!extra) return;
      const mb = document.getElementById('modalBody'); if (!mb) return;
      const btns = mb.querySelector('#mbtns');
      let line = '';
      if (extra.cargoQty) line += '📦 ' + raT('전리품 화물 — ' + extra.cargo.ko + ' ' + extra.cargoQty + '개', 'Prize cargo — ' + extra.cargo.en + ' ×' + extra.cargoQty);
      if (extra.goldAlt) line += (line ? ' · ' : '') + '🪙 ' + raT('금화 +' + raNum(extra.goldAlt) + ' G', 'Gold +' + raNum(extra.goldAlt) + ' G');
      if (!line) return;
      const old = mb.querySelector('[data-raenc-extra]'); if (old) old.remove();
      const p = document.createElement('p');
      p.className = 'raenc-extra'; p.setAttribute('data-raenc-extra', '1');
      p.style.cssText = 'font-size:calc(var(--u)*18);color:#ffe08a;margin-top:calc(var(--u)*6)';
      p.textContent = line;
      if (btns && btns.parentNode) btns.parentNode.insertBefore(p, btns);
      else mb.appendChild(p);
    } catch (e) { }
  }
  function raEncAfterDefeat(tid) {
    try {
      const r = FREE_RIVALS[tid]; if (!r) return;
      const ai = raStateRO(); raEnsureP2(ai);
      raEncSetCool(ai, tid);
      raPushRumor(ai, 'encounter', tid,
        r.name.ko + '와 교전했지만 밀려 가까운 항구로 구조되었다',
        'Lost a skirmish to ' + r.name.en + ' and was towed to a nearby port', raToday());
    } catch (e) { }
  }
  /* 해상 조우 감지 — 바다 틱마다 가볍게 거리만 본다 */
  function raEncounterTick() {
    try {
      if (RA_ENC.open) return false;
      if (typeof freeOn !== 'function' || !freeOn()) return false;
      if (typeof S === 'undefined' || !S || S.mode !== 'sea') return false;
      if (typeof SEA === 'undefined' || !SEA.ship) return false;
      if (typeof document !== 'undefined' && document.querySelector('.modal:not(.hidden)')) return false;
      const now = performance.now();
      if (now < (SEA.pirateCalmUntil || 0) || now < (SEA.immune || 0)) return false;
      try { if (typeof seaSafeZone === 'function' && seaSafeZone(SEA.ship.x, SEA.ship.y)) return false; } catch (e) { }
      const ai = raStateRO(); if (!ai) return false;
      raEnsureP2(ai);
      if (Date.now() < (ai._enc.lastAny || 0)) return false;
      const frac = raDayFrac();
      let best = null, bd = RA_P2.ENC_RANGE;
      for (const tid of RA_ORDER) {
        const st = ai[tid]; if (!st) continue;
        if (typeof freeRivalOut === 'function' && freeRivalOut(tid)) continue;
        if (!raEncCanMeet(ai, tid)) continue;
        const pos = raPos(tid, st, frac);
        const d = raDist(SEA.ship, pos);
        if (d < bd) { bd = d; best = tid; }
      }
      if (!best) return false;
      return raEncOpen(best, 'sea');
    } catch (e) { return false; }
  }

  /* ---------- 실제 시장 · 교역소 · 해전 · 바다 틱에 갈고리 ---------- */
  try {
    if (typeof trBuyPrice === 'function' && !trBuyPrice._raiMktWrapped) {
      const _p = trBuyPrice;
      trBuyPrice = function (pid, gid) {
        const base = _p.apply(this, arguments);
        try {
          if (base > 0 && typeof freeOn === 'function' && freeOn()) return raMktPrice(base, pid, gid);
        } catch (e) { }
        return base;
      };
      trBuyPrice._raiMktWrapped = true;
    }
  } catch (e) { }
  try {
    if (typeof trSellPrice === 'function' && !trSellPrice._raiMktWrapped) {
      const _p = trSellPrice;
      trSellPrice = function (pid, gid) {
        const base = _p.apply(this, arguments);
        try {
          if (base > 0 && typeof freeOn === 'function' && freeOn()) return raMktPrice(base, pid, gid);
        } catch (e) { }
        return base;
      };
      trSellPrice._raiMktWrapped = true;
    }
  } catch (e) { }
  try {
    if (typeof openTradeSheet === 'function' && !openTradeSheet._raiMktWrapped) {
      const _o = openTradeSheet;
      openTradeSheet = function (pid, tab) {
        const r = _o.apply(this, arguments);
        try { raInjectTradeImpact(pid); } catch (e) { }
        return r;
      };
      openTradeSheet._raiMktWrapped = true;
    }
  } catch (e) { }
  try {
    if (typeof trMarketRumor === 'function' && !trMarketRumor._raiWrapped) {
      const _rm = trMarketRumor;
      trMarketRumor = function () {
        const orig = _rm.apply(this, arguments);
        try {
          if (typeof freeOn === 'function' && freeOn()) {
            const ai = raStateRO(); const list = (ai && Array.isArray(ai._rumors)) ? ai._rumors : [];
            if (list.length) {
              const top = list[0];
              const line = raT(top.ko, top.en);
              if (!orig) return line;
              if (Math.random() < 0.5) return line;
            }
          }
        } catch (e) { }
        return orig;
      };
      trMarketRumor._raiWrapped = true;
    }
  } catch (e) { }
  try {
    if (typeof batWinSunk === 'function' && !batWinSunk._raiEncWrapped) {
      const _bw = batWinSunk;
      batWinSunk = function () {
        let tid = '';
        try { if (typeof BAT !== 'undefined' && BAT && BAT.E && BAT.E.def) tid = raEncKindTid(BAT.E.def.kind); } catch (e) { }
        if (!tid) return _bw.apply(this, arguments);
        let extra = null;
        try { extra = raEncVictoryReward(tid); } catch (e) { }
        const r = _bw.apply(this, arguments);
        try { if (extra) raEncAppendVictoryLine(extra); } catch (e) { }
        return r;
      };
      batWinSunk._raiEncWrapped = true;
    }
  } catch (e) { }
  try {
    if (typeof batDefeat === 'function' && !batDefeat._raiEncWrapped) {
      const _bd = batDefeat;
      batDefeat = function () {
        let tid = '';
        try { if (typeof BAT !== 'undefined' && BAT && BAT.E && BAT.E.def) tid = raEncKindTid(BAT.E.def.kind); } catch (e) { }
        const r = _bd.apply(this, arguments);
        try { if (tid) raEncAfterDefeat(tid); } catch (e) { }
        return r;
      };
      batDefeat._raiEncWrapped = true;
    }
  } catch (e) { }
  try {
    if (typeof SCENES !== 'undefined' && SCENES.sea && typeof SCENES.sea.tick === 'function' && !SCENES.sea.tick._raiWrapped) {
      const _st = SCENES.sea.tick;
      SCENES.sea.tick = function () {
        const r = _st.apply(this, arguments);
        try { if (typeof S !== 'undefined' && S && S.mode === 'sea') raEncounterTick(); } catch (e) { }
        return r;
      };
      SCENES.sea.tick._raiWrapped = true;
    }
  } catch (e) { }
  /* 조우 카드가 떠 있는 동안에는 부관 팝업이 그 위를 가리지 않게 */
  try {
    if (typeof freeAdvisorShow === 'function' && !freeAdvisorShow._raiEncWrapped) {
      const _fas = freeAdvisorShow;
      freeAdvisorShow = function () { try { if (RA_ENC.open) return false; } catch (e) { } return _fas.apply(this, arguments); };
      freeAdvisorShow._raiEncWrapped = true;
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
      lastDraw: Object.assign({}, RA.lastDraw), hooks: (ai._hooks || []).length,
      rumorCount: Array.isArray(ai._rumors) ? ai._rumors.length : 0, marketCount: ai.market ? Object.keys(ai.market).length : 0,
      encounterOpen: !!(RA_ENC && RA_ENC.open), rivals: rivals };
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
    onTrade(tid, portId, goodId, qty, side) { return window.rivalAIOnTrade(tid, portId, goodId, qty, side); },
    openSheet() { try { freeOpenRivalsSheet(); return true; } catch (e) { return String(e); } },
    seaMap() { try { openSeaMap(); return true; } catch (e) { return String(e); } },
    /* ---- Phase 2 검수 API ---- */
    market() { return { cap: RA_P2.IMPACT_CAP, decay: RA_P2.IMPACT_DECAY, entries: raMarketList() }; },
    mktDelta(pid, gid) { return raMktDelta(pid, gid); },
    impact(tid, pid, gid, side, qty) { return raMarketImpact(tid, pid, gid, side, qty); },
    resetMarket() { try { const ai = raStateRO(); if (ai) { raEnsureP2(ai).market = {}; return true; } } catch (e) { } return false; },
    rumors() { try { const ai = raStateRO(); return (ai && Array.isArray(ai._rumors)) ? ai._rumors.map(e => ({ kind: e.kind, tid: e.tid, ko: e.ko, en: e.en, day: e.day })) : []; } catch (e) { return []; } },
    panelRumors() { return Array.from(document.querySelectorAll('#fraiRums .frai-rum')).map(e => e.innerText.replace(/\s+/g, ' ').trim()); },
    forceEncounter(tid) { return raEncOpen(tid, 'qa'); },
    closeEncounter() { raEncClose(); return true; },
    resetEncounter(tid) { return raEncResetCool(tid); },
    setEncounterRoll(v) { RA_ENC.rollOverride = (v == null) ? null : +v; return true; },
    placeRivalNear(tid, dx, dy) {
      try {
        const ai = raStateRO(); if (!ai || !ai[tid] || typeof SEA === 'undefined' || !SEA.ship) return false;
        const ox = (dx == null ? 260 : +dx), oy = (dy == null ? 0 : +dy);
        ai[tid]._qaPos = { x: seaWx(SEA.ship.x + ox), y: SEA.ship.y + oy };
        return true;
      } catch (e) { return false; }
    },
    clearRivalNear(tid) { try { const ai = raStateRO(); if (ai && ai[tid]) delete ai[tid]._qaPos; return true; } catch (e) { return false; } },
    encounterTick() { return raEncounterTick(); },
    encounter() {
      const ov = document.getElementById('raEnc'), box = document.getElementById('raEncBox'), tx = document.getElementById('raEncTx'), cv = document.getElementById('raEncPt');
      if (!ov || ov.classList.contains('hidden') || !RA_ENC.open) return { open: false };
      const r = FREE_RIVALS[RA_ENC.tid] || {};
      const br = box ? box.getBoundingClientRect() : null;
      let lines = 0, lh = 0, th = 0;
      if (tx) {
        const cs = getComputedStyle(tx);
        lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.4;
        th = tx.getBoundingClientRect().height;
        lines = lh > 0 ? Math.round(th / lh * 100) / 100 : 0;
      }
      let pt = { id: r.pt || '', loaded: false, w: 0, h: 0 };
      try { const im = (typeof PT !== 'undefined' && PT.imgs && r.pt) ? PT.imgs[r.pt] : null; if (im) { pt.loaded = !!(im.complete && im.naturalWidth > 0); pt.w = im.naturalWidth; pt.h = im.naturalHeight; } } catch (e) { }
      return {
        open: true, tid: RA_ENC.tid, mode: RA_ENC.mode, kind: RA_ENC.kind,
        accent: box ? (box.style.getPropertyValue('--ac') || '').trim() : '', accentAttr: box ? box.getAttribute('data-accent') : '',
        who: (document.getElementById('raEncWho') || {}).innerText || '',
        role: (document.getElementById('raEncRole') || {}).innerText || '',
        tag: (document.getElementById('raEncTag') || {}).innerText || '',
        text: tx ? tx.innerText : '',
        lines: lines, textH: Math.round(th), lineH: Math.round(lh), clipped: tx ? (tx.scrollWidth > tx.clientWidth + 1 || tx.scrollHeight > tx.clientHeight + 1) : false,
        ellipsis: tx ? /(\.\.\.|…)/.test(tx.innerText || '') : false,
        opts: Array.from(document.querySelectorAll('#raEncOpts .ropt')).map(b => ({ id: b.getAttribute('data-raenc'), label: b.innerText.trim() })),
        portrait: pt, portraitPainted: !!(cv && cv.width > 0),
        rect: br ? [Math.round(br.left), Math.round(br.top), Math.round(br.width), Math.round(br.height)] : null,
        overlayBg: ov ? getComputedStyle(ov).backgroundColor : '', boxBg: box ? getComputedStyle(box).backgroundColor : '',
        tip: RA_ENC.tip || null
      };
    }
  };
})();
