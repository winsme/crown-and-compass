/* =========================================================================
   44 — M8CITY: 2×2 심리스 거점 대도시 11곳 (런던급 도시 탐색)
   · 도시 배경 = 시안 그대로 (assets/ports/{city}/map.webp, 2432×1835)
   · 문 6곳·표지·보행 rect 는 각 도시 아트 실측 좌표 (M8CITY_DATA)
   · 걷기 = rect 판정(4점), 문 앞 입장 → 기존 실내 룸 재사용, 지도 = 한 장짜리 1:1 도시 지도
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

const M8C = { id: '', d: null, px: 0, py: 0, dir: 'down', bob: 0, mv: false, walkT: 0, t: 0, near: null, lastDoor: null, npcs: [], zone: '', banner: null };

/* 실내 이름표 — 조선소·상회·명소 추가 (m8MakeRoom 이 읽는다) */
if (typeof M8_ROOMNAME !== 'undefined') {
  M8_ROOMNAME.ship = { ko: '조선소', en: 'Shipyard', npc_ko: '배 목수', npc_en: 'Shipwright', label_ko: '대화하기', label_en: 'Talk' };
  M8_ROOMNAME.guild = { ko: '상회', en: 'Guild hall', npc_ko: '상회 서기', npc_en: 'Guild clerk', label_ko: '대화하기', label_en: 'Talk' };
  M8_ROOMNAME.temple = { ko: '성전', en: 'Basilica', npc_ko: '사제', npc_en: 'Priest', label_ko: '대화하기', label_en: 'Talk' };
  M8_ROOMNAME.throne = { ko: '알현실', en: 'Presence chamber', npc_ko: '시종장', npc_en: 'Chamberlain', label_ko: '대화하기', label_en: 'Talk' };
}
/* 건물 안내인 대화 (m8RoomTalk 확장) — 권역·건물·도시별 이름·역할·대사 */
/* 2026-12-20 — 남극 빙하 정박지(antarctica): 극지 발견물 기록(황제펭귄·대왕고래·남극광) + 오두막/창고 무료 빙하 식수 보충 */
const M8C_POLAR = { penguin: ['황제펭귄', 'Emperor Penguin'], whale: ['대왕고래', 'Great Whale'], aurora: ['남극광', 'Southern Aurora'] };
function m8cPolarDiscover(id) {
  const nm = M8C_POLAR[id]; if (!nm || typeof S === 'undefined' || !S) return;
  S.polar = S.polar || {};
  if (!S.polar[id]) {
    S.polar[id] = 1;
    const n = Object.keys(S.polar).length;
    toast(T('❄ 극지 발견물 기록 — ' + nm[0] + ' (' + n + ' / 3)', '❄ Polar discovery recorded — ' + nm[1] + ' (' + n + ' / 3)'), 2800);
  }
}
function m8cGlacierWaterFill() {
  const wm = (typeof waterMax === 'function') ? waterMax() : 100;
  if (typeof S !== 'undefined' && S) S.water = wm;
  toast(T('❄ 빙하 식수를 가득 채웠습니다 — 맑고 차가운 물이 통을 넘칩니다', '❄ Water casks filled from the glacier — clear and cold'), 2600);
}
if (typeof m8RoomTalk === 'function') {
  const _m8RoomTalk0 = m8RoomTalk;
  m8RoomTalk = function (key, kind) {
    const st = ROOMST[key], R = (typeof ROOMS !== 'undefined') ? ROOMS[key] : null;
    if (!st.nearTalk) { toast(T('안내인에게 가까이 가세요', 'Walk closer to the keeper')); return; }
    /* 1.1.29 (#57) — 자유 항해 접객원 앞에서는 접객원 대화가 열린다 */
    if (st.nearTalk.id === 'hostess' && st.nearTalk.pid) { if (typeof hostessTalk === 'function') hostessTalk(st.nearTalk.pid); return; }
    const kp = (R && R.keeper) ? R.keeper : {
      ko: T('안내인', 'Keeper'), en: 'Keeper', role: T('안내인', 'Keeper'), roleEn: 'Keeper',
      lines: [['환영합니다.', 'Welcome.']]
    };
    const L = (kp.lines && kp.lines.length) ? kp.lines : [['환영합니다.', 'Welcome.']];
    const i = (st._t || 0) % L.length;
    st._t = (st._t || 0) + 1;
    const ln = L[i];
    const nm = T(kp.ko, kp.en), rl = T(kp.role, kp.roleEn), body = T(ln[0], ln[1]);
    /* 1.1.13 — 자유 모드 여관·길드 안내인: 이 근처 세계 유적 소문 선택지 (소문 1~2줄 + 수락 → 해도 수색 구역) */
    const wOpts = (typeof wonderKeeperOpts === 'function') ? wonderKeeperOpts(M8C.id, kind, nm, rl) : [];
    /* 2026-12-19 — 교역소·여관 안내인도 말을 걸면 금장 초상화 대화창이 먼저 뜬다(상점·숙박 시트는 선택지에서). */
    /* 2026-12-20 — 상회(길드) 안내인: 대화 → 동료·의뢰 시트 (항구 길드별 동료 10명 분산) */
    if (kind === 'guild') {
      say(nm, body, [
        { label: T('동료 · 의뢰 보기', 'Officers & contracts'), icon: 'compass', fn: () => { closeDialog(); m6GuildOpen('crew'); } }
      ].concat(wOpts).concat([
        { label: T('닫기', 'Close'), fn: closeDialog }
      ]), rl);
      return;
    }
    const polarOpt = (M8C.id === 'antarctica') ? [{ label: T('빙하 식수 가득 채우기 (무료)', 'Fill water from the glacier (free)'), fn: () => { closeDialog(); m8cGlacierWaterFill(); } }] : [];
    if (kind === 'trade') {
      say(nm, body, polarOpt.concat([
        { label: T('교역하기', 'Trade'), icon: 'coin', fn: () => { closeDialog(); openTradeSheet(M8C.id, 'buy'); } },
        { label: T('시세표 보기', 'Price board'), icon: 'chart', fn: () => { closeDialog(); openTradeSheet(M8C.id, 'prices'); } },
        { label: T('닫기', 'Close'), fn: closeDialog }
      ]), rl);
      return;
    }
    if (kind === 'inn') {
      const _rcost = (typeof hostessRestCost === 'function') ? hostessRestCost(24) : 24;
      say(nm, body, polarOpt.concat([
        { label: T('🌅 아침까지 자기 · 객실 (' + _rcost + ' G)', '🌅 Sleep until morning · room (' + _rcost + ' G)'), icon: 'chest', fn: () => { closeDialog(); m8RestSheet(); } }
      ]).concat(wOpts).concat([
        { label: T('닫기', 'Close'), fn: closeDialog }
      ]), rl);
      return;
    }
    /* 2026-12-24(6차) — 도시 조선소 안내인: 정비 시트(수리·예비 목재·개조)를 연다 */
    if (kind === 'ship' || kind === 'shipyard') {
      say(nm, body, [
        { label: T('🔧 배 정비 — 수리 · 예비 목재 · 개조', '🔧 Refit — repair, timber, upgrades'), icon: 'compass', fn: () => { closeDialog(); if (typeof m8ShipyardSheet === 'function') m8ShipyardSheet(); } },
        { label: T('닫기', 'Close'), fn: closeDialog }
      ], rl);
      return;
    }
    say(nm, body, [{ label: T('닫기', 'Close'), fn: closeDialog }], rl);
  };
}

/* ---- 보행망 자동 보수 (2026-12-17) -------------------------------------------------
   도시 데이터의 walk 사각형이 서로 닿지 않아 위/아래 구역이나 문 앞으로 걸어 올라가지
   못하던 문제를 고친다. ① 중첩 배열 평탄화 ② 스폰·문 앞 보행칸 추가
   ③ 떨어진 사각형 사이에 가장 짧은 '다리' 사각형을 놓아 한 덩어리로 잇는다. */
function m8cFixWalk(d) {
  if (!d || d._walkFixed) return;
  d._walkFixed = 1;
  const W = d.w, H = d.h;
  const out = [];
  const push = (r) => {
    if (!Array.isArray(r) || r.length < 4) return;
    for (const v of r) if (typeof v !== 'number' || !isFinite(v)) return;
    const a = [Math.max(0, Math.min(1, r[0])), Math.max(0, Math.min(1, r[1])),
               Math.max(0, Math.min(1, r[2])), Math.max(0, Math.min(1, r[3]))];
    if (a[2] - a[0] < 0.004 || a[3] - a[1] < 0.004) return;
    out.push(a);
  };
  for (const r of (d.walk || [])) {
    if (Array.isArray(r) && Array.isArray(r[0])) { for (const q of r) push(q); }
    else push(r);
  }
  /* 2026-12-27(1.1.14) — walkStrict: 손으로 정밀하게 그린 보행 사각형만 쓴다.
     (스폰·문 앞 157×104px 블록과 자동 다리·자동 연결 통로를 만들지 않는다 — 동아시아 항구 보행 정밀화) */
  if (!d.walkStrict) {
    /* 스폰 자리 */
    if (d.spawn) push([d.spawn[0] - 0.035, d.spawn[1] - 0.02, d.spawn[0] + 0.035, d.spawn[1] + 0.03]);
    /* 문 앞 — 문 좌표 아래쪽에 서 있을 칸 */
    for (const dd of (d.doors || [])) {
      push([dd.x - 0.034, dd.y - 0.024, dd.x + 0.034, dd.y + 0.036]);
    }
  }
  const touch = (a, b) => {
    const gx = Math.max(0, Math.max(a[0] - b[2], b[0] - a[2]));
    const gy = Math.max(0, Math.max(a[1] - b[3], b[1] - a[3]));
    return Math.max(gx * W, gy * H);          /* px 단위 간격 */
  };
  /* 컴포넌트 묶기 */
  const comp = out.map((_, i) => i);
  const find = (i) => { while (comp[i] !== i) { comp[i] = comp[comp[i]]; i = comp[i]; } return i; };
  const join = (a, b) => { a = find(a); b = find(b); if (a !== b) comp[a] = b; };
  const MERGE = 26;                            /* 26px 이내면 이어진 것으로 본다(플레이어 지름 20) */
  for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) {
    if (touch(out[i], out[j]) <= MERGE) join(i, j);
  }
  const bridge = (a, b) => {
    const gx = Math.max(a[0] - b[2], b[0] - a[2]);
    const gy = Math.max(a[1] - b[3], b[1] - a[3]);
    const MINW = 0.028;                        /* 다리 폭 ≈ 68px */
    if (gx * W >= gy * H) {
      /* 가로로 벌어짐 — y 겹침(없으면 가까운 쪽) */
      const y0 = Math.max(a[1], b[1]), y1 = Math.min(a[3], b[3]);
      let yy0, yy1;
      if (y1 - y0 > 0.02) { yy0 = y0; yy1 = y1; }
      else {
        const m = ((a[1] + a[3]) / 2 + (b[1] + b[3]) / 2) / 2;
        yy0 = m - MINW / 2; yy1 = m + MINW / 2;
      }
      if (yy1 - yy0 < MINW) { const m = (yy0 + yy1) / 2; yy0 = m - MINW / 2; yy1 = m + MINW / 2; }
      const x0 = Math.min(a[2], b[2]), x1 = Math.max(a[0], b[0]);
      push([x0, yy0, x1, yy1]);
    } else {
      const x0 = Math.max(a[0], b[0]), x1 = Math.min(a[2], b[2]);
      let xx0, xx1;
      if (x1 - x0 > 0.02) { xx0 = x0; xx1 = x1; }
      else {
        const m = ((a[0] + a[2]) / 2 + (b[0] + b[2]) / 2) / 2;
        xx0 = m - MINW / 2; xx1 = m + MINW / 2;
      }
      if (xx1 - xx0 < MINW) { const m = (xx0 + xx1) / 2; xx0 = m - MINW / 2; xx1 = m + MINW / 2; }
      const y0 = Math.min(a[3], b[3]), y1 = Math.max(a[1], b[1]);
      push([xx0, y0, xx1, y1]);
    }
  };
  /* 서로 다른 컴포넌트 중 가장 가까운 두 사각형을 잇는다 (최대 24회) */
  for (let guard = 0; !d.walkStrict && guard < 24; guard++) {
    let best = null, bd = 1e9;
    for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) {
      if (find(i) === find(j)) continue;
      const g = touch(out[i], out[j]);
      if (g > 900) continue;
      if (g < bd) { bd = g; best = [i, j]; }
    }
    if (!best) break;
    const n0 = out.length;
    bridge(out[best[0]], out[best[1]]);
    for (let k = n0; k < out.length; k++) comp[k] = k;
    for (let k = n0; k < out.length; k++) {
      if (touch(out[best[0]], out[k]) <= MERGE) join(k, best[0]);
      if (touch(out[best[1]], out[k]) <= MERGE) join(k, best[1]);
    }
    join(best[0], best[1]);
  }
  /* 사각형을 8px 넓혀 좁은 골목(반지름 10px)에서 끼지 않게 하고, 끊긴 구역을 이어 붙인다 */
  const W2 = d.w, H2 = d.h, PAD = d.walkStrict ? 3 : 8;
  d.walk = out.map(function (r) {
    return [Math.max(0, r[0] - PAD / W2), Math.max(0, r[1] - PAD / H2),
            Math.min(1, r[2] + PAD / W2), Math.min(1, r[3] + PAD / H2)];
  });
  if (d.walkStrict) {
    d._connected = 1;
    if (typeof m8cBuildGrid === 'function') m8cBuildGrid();
  } else if (m8cConnect(d)) {
    for (let i = 0; i < 8; i++) {
      const st = window.__cstats;
      if (!st || st.ncomp <= 1) break;
      if (!m8cConnect(d, true)) break;
    }
    try { m8cGridConnect(d); } catch (e) { }
    d._connected = 1;
    if (typeof m8cBuildGrid === 'function') m8cBuildGrid();
  } else {
    setTimeout(function () {
      try { if (!d._connected && m8cFixWalkRetry(d)) { d._connected = 1; m8cBuildGrid(); } } catch (e) { }
    }, 500);
  }
}

/* ---- 거리(돌바닥) 인식 보행로 연결 ------------------------------------------------
   도시 아트에서 밝은 돌바닥 픽셀을 뽑아 비용 지도로 쓰고, 끊긴 보행 구역 사이를
   '건물을 뚫지 않는' 최단 경로로 이어 준다. 경로는 30px 폭 보행 사각형으로 바꾼다. */
/* 게임의 24px 보행 그리드(자동 걷기·지도 핀이 쓰는 것)가 한 덩어리가 되도록
   가장 가까운 컴포넌트끼리 44px 폭 복도 사각형을 놓아 잇는다. */
function m8cGridConnect(d) {
  const CELL = M8C_GRID_CELL;
  for (let iter = 0; iter < 26; iter++) {
    m8cBuildGrid();
    const G = M8C.grid, cols = G.cols, rows = G.rows, g = G.g;
    const lab = new Int32Array(cols * rows).fill(-1);
    let ncomp = 0; const sizes = [];
    for (let s0 = 0; s0 < cols * rows; s0++) {
      if (!g[s0] || lab[s0] >= 0) continue;
      const q = [s0]; lab[s0] = ncomp; let n = 0;
      for (let h = 0; h < q.length; h++) {
        const c = q[h], ci = c % cols, cj = (c - ci) / cols; n++;
        for (const dv of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const i = ci + dv[0], j = cj + dv[1];
          if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
          const k = j * cols + i;
          if (!g[k] || lab[k] >= 0) continue;
          lab[k] = ncomp; q.push(k);
        }
      }
      sizes.push(n); ncomp++;
    }
    if (ncomp <= 1) return true;
    let mainC = lab[Math.max(0, Math.min(rows - 1, Math.floor(M8C.py / CELL))) * cols + Math.max(0, Math.min(cols - 1, Math.floor(M8C.px / CELL)))];
    if (mainC < 0) { let best = -1; for (let c = 0; c < ncomp; c++) if (sizes[c] > best) { best = sizes[c]; mainC = c; } }
    /* 본체에서 전체 격자를 훑어 가장 가까운 '다른 컴포넌트' 셀을 찾는다 */
    const dist = new Int32Array(cols * rows).fill(-1);
    const par = new Int32Array(cols * rows).fill(-1);
    const q2 = [];
    for (let k = 0; k < cols * rows; k++) if (lab[k] === mainC) { dist[k] = 0; q2.push(k); }
    let hit = -1;
    for (let h = 0; h < q2.length && hit < 0; h++) {
      const c = q2[h], ci = c % cols, cj = (c - ci) / cols;
      for (const dv of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = ci + dv[0], j = cj + dv[1];
        if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
        const k = j * cols + i;
        if (dist[k] >= 0) continue;
        dist[k] = dist[c] + 1; par[k] = c;
        if (lab[k] >= 0 && lab[k] !== mainC) { hit = k; break; }
        q2.push(k);
      }
    }
    if (hit < 0) return false;
    /* 경로 → 44px 복도 사각형 */
    const path = [];
    let k = hit;
    while (k >= 0) { const i = k % cols, j = (k - i) / cols; path.push([i, j]); k = par[k]; }
    path.reverse();
    let runA = path[0], lastDir = null;
    const addRect = (a, b) => {
      const x0 = (Math.min(a[0], b[0]) + 0.5) * CELL, x1 = (Math.max(a[0], b[0]) + 0.5) * CELL;
      const y0 = (Math.min(a[1], b[1]) + 0.5) * CELL, y1 = (Math.max(a[1], b[1]) + 0.5) * CELL;
      const pad = 22;
      d.walk.push([Math.max(0, x0 - pad) / d.w, Math.max(0, y0 - pad) / d.h,
                   Math.min(d.w, x1 + pad) / d.w, Math.min(d.h, y1 + pad) / d.h]);
    };
    for (let i = 1; i < path.length; i++) {
      const p = path[i], q3 = path[i - 1];
      const dir = (p[0] - q3[0]) + ',' + (p[1] - q3[1]);
      if (lastDir !== null && dir !== lastDir) { addRect(runA, q3); runA = q3; }
      lastDir = dir;
    }
    addRect(runA, path[path.length - 1]);
  }
  return true;
}

function m8cFixWalkRetry(d) {
  if (!m8cConnect(d)) return false;
  for (let i = 0; i < 8; i++) {
    const st = window.__cstats;
    if (!st || st.ncomp <= 1) break;
    if (!m8cConnect(d, true)) break;
  }
  try { m8cGridConnect(d); } catch (e) { }
  m8cBuildGrid();
  return true;
}
function m8cStreetMap(d) {
  if (d._street) return d._street;
  const im = (typeof IMG !== 'undefined') ? IMG['bg.city_' + M8C.id] : null;
  if (!im || !im.complete || !im.naturalWidth) return null;
  const SW = 152, SH = Math.max(8, Math.round(SW * d.h / d.w));
  const c = document.createElement('canvas'); c.width = SW; c.height = SH;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = true;
  g.drawImage(im, 0, 0, SW, SH);
  let px;
  try { px = g.getImageData(0, 0, SW, SH).data; } catch (e) { return null; }
  const sc = new Uint8Array(SW * SH);
  for (let i = 0; i < SW * SH; i++) {
    const r = px[i * 4], gg = px[i * 4 + 1], b = px[i * 4 + 2];
    const mx2 = Math.max(r, gg, b), mn2 = Math.min(r, gg, b);
    const L = (mx2 + mn2) / 2, S2 = mx2 ? (mx2 - mn2) / mx2 : 0;
    sc[i] = (L > 92 && S2 < 0.46) ? 1 : (L > 70 && S2 < 0.30 ? 1 : 0);
  }
  d._street = { w: SW, h: SH, sc: sc };
  return d._street;
}
function m8cConnect(d, plain) {
  const S = m8cStreetMap(d);
  if (!S) return false;
  const GW = S.w, GH = S.h, sc = S.sc;
  const cellW = d.w / GW, cellH = d.h / GH;
  const walkGrid = new Uint8Array(GW * GH);
  /* 플레이어(반지름 10)가 실제로 설 수 있는 셀만 — 사각형이 스치는 것과 구분한다 */
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const x = (i + 0.5) * cellW, y = (j + 0.5) * cellH;
    walkGrid[j * GW + i] = m8cFree(x, y) ? 1 : 0;
  }
  /* 컴포넌트 */
  const lab = new Int32Array(GW * GH).fill(-1);
  let ncomp = 0;
  const comps = [];
  for (let s0 = 0; s0 < GW * GH; s0++) {
    if (!walkGrid[s0] || lab[s0] >= 0) continue;
    const q = [s0]; lab[s0] = ncomp; let n = 0;
    for (let h = 0; h < q.length; h++) {
      const c = q[h], ci = c % GW, cj = (c - ci) / GW; n++;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const i = ci + di, j = cj + dj;
        if (i < 0 || j < 0 || i >= GW || j >= GH) continue;
        const k = j * GW + i;
        if (!walkGrid[k] || lab[k] >= 0) continue;
        lab[k] = ncomp; q.push(k);
      }
    }
    comps.push(n); ncomp++;
  }
  window.__cstats = { ncomp: ncomp, comps: comps.slice(), rects: d.walk.length, added: 0, skipped: 0 };
  if (ncomp <= 1) return true;
  /* 스폰이 속한 컴포넌트 = 본체 */
  const sc0 = Math.max(0, Math.min(GW - 1, Math.round(M8C.px / cellW)));
  const sr0 = Math.max(0, Math.min(GH - 1, Math.round(M8C.py / cellH)));
  let mainC = lab[sr0 * GW + sc0];
  if (mainC < 0) {
    /* 스폰 셀이 서 있지 못하면 가장 가까운 보행 셀, 그것도 없으면 가장 큰 컴포넌트 */
    let bd2 = 1e9;
    for (let s0 = 0; s0 < GW * GH; s0++) {
      if (!walkGrid[s0]) continue;
      const i = s0 % GW, j = (s0 - i) / GW;
      const dx2 = (i - sc0) * cellW, dy2 = (j - sr0) * cellH;
      const dd2 = dx2 * dx2 + dy2 * dy2;
      if (dd2 < bd2) { bd2 = dd2; mainC = lab[s0]; }
    }
  }
  if (mainC < 0) { let bestN = -1; for (let c = 0; c < ncomp; c++) if (comps[c] > bestN) { bestN = comps[c]; mainC = c; } }
  if (mainC < 0) mainC = 0;
  /* 큰 컴포넌트부터 본체에 잇는다 */
  const order = [];
  for (let c = 0; c < ncomp; c++) if (c !== mainC) order.push(c);
  order.sort((a, b) => comps[b] - comps[a]);
  const added = [];
  const cost = new Float32Array(GW * GH);
  const prev = new Int32Array(GW * GH);
  const dxy = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  for (const c of order) {
    /* 시작 셀 집합 = 이 컴포넌트의 셀, 목표 = 본체 셀 */
    cost.fill(1e9); prev.fill(-1);
    const q = [];
    for (let k = 0; k < GW * GH; k++) if (lab[k] === c) { cost[k] = 0; q.push(k); }
    /* Dijkstra (비용: 거리 1 + 비(非)돌바닥 6) */
    const done = new Uint8Array(GW * GH);
    let found = -1;
    while (q.length) {
      let bi = 0;
      for (let i = 1; i < q.length; i++) if (cost[q[i]] < cost[q[bi]]) bi = i;
      const cur = q[bi]; q[bi] = q[q.length - 1]; q.pop();
      if (done[cur]) continue;
      done[cur] = 1;
      if (lab[cur] === mainC && cost[cur] > 0) { found = cur; break; }
      const ci = cur % GW, cj = (cur - ci) / GW;
      for (const dv of dxy) {
        const i = ci + dv[0], j = cj + dv[1];
        if (i < 0 || j < 0 || i >= GW || j >= GH) continue;
        const k = j * GW + i;
        if (done[k]) continue;
        const step = (dv[0] && dv[1]) ? 1.414 : 1;
        const wgt = step + (plain || sc[k] ? 0 : 6);
        if (cost[cur] + wgt < cost[k]) { cost[k] = cost[cur] + wgt; prev[k] = cur; q.push(k); }
      }
    }
    if (found < 0) { window.__cstats.skipped++; continue; }
    /* 경로 → 보행 사각형 (직선 구간마다 하나, 폭 30px) */
    const path = [];
    let k = found;
    while (k >= 0) { const i = k % GW, j = (k - i) / GW; path.push([i, j]); k = prev[k]; if (path.length > 4000) break; }
    path.reverse();
    const flush = (a, b) => {
      const x0 = (Math.min(a[0], b[0]) + 0.5) * cellW, x1 = (Math.max(a[0], b[0]) + 0.5) * cellW;
      const y0 = (Math.min(a[1], b[1]) + 0.5) * cellH, y1 = (Math.max(a[1], b[1]) + 0.5) * cellH;
      const px0 = Math.max(0, x0 - 16), px1 = Math.min(d.w, x1 + 16);
      const py0 = Math.max(0, y0 - 16), py1 = Math.min(d.h, y1 + 16);
      added.push([px0 / d.w, py0 / d.h, px1 / d.w, py1 / d.h]);
    };
    let runA = path[0], lastDir = null;
    for (let i = 1; i < path.length; i++) {
      const p = path[i], q2 = path[i - 1];
      const dir = (p[0] - q2[0]) + ',' + (p[1] - q2[1]);
      if (lastDir !== null && dir !== lastDir) { flush(runA, q2); runA = q2; }
      lastDir = dir;
    }
    flush(runA, path[path.length - 1]);
    /* 이 컴포넌트를 본체로 합친다 */
    for (let k2 = 0; k2 < GW * GH; k2++) if (lab[k2] === c) lab[k2] = mainC;
    for (const r of added) d.walk.push(r);
    /* 새로 깐 사각형을 그리드에 반영 */
    for (const r of added) {
      for (let j = Math.floor(r[1] * d.h / cellH); j <= Math.ceil(r[3] * d.h / cellH); j++) {
        for (let i = Math.floor(r[0] * d.w / cellW); i <= Math.ceil(r[2] * d.w / cellW); i++) {
          if (i < 0 || j < 0 || i >= GW || j >= GH) continue;
          walkGrid[j * GW + i] = 1; lab[j * GW + i] = mainC;
        }
      }
    }
    window.__cstats.added += added.length;
    added.length = 0;
  }
  window.__cstats.rectsAfter = d.walk.length;
  return true;
}

/* ---- 2026-12-18 — 도시 아트에서 뽑은 보행 마스크 -------------------------------------
   문제(사용자 스샷 1000025648·652): 데이터의 walk 사각형이 '구역 블록'처럼 잡혀 있어
   지붕 위를 걸을 수 있고(리스본), 정작 1층 문 앞 돌길·계단은 비어 걸어 올라갈 수 없었다.
   해결: 도시 아트 픽셀을 1/3 해상도로 읽어 ① 돌길/광장/계단(밝고 채도 낮은 석재)을 뽑고
        ② 지붕·벽(붉은 기와·어두운 그림자·높은 채도)은 막는다.
        보행 = (기존 walk 사각형 ∪ 사각형에서 60px 이내로 이어진 돌길) − 지붕·벽
   이렇게 하면 손으로 잡은 길은 그대로 살고, 눈에 보이는 계단·골목이 자동으로 열리며,
   지붕은 어디서도 밟히지 않는다. */
const M8C_AMS = 3;                 /* 마스크 축소 배율 (1/3) */
const M8C_CFG = { L0: 42, L1: 235, SMAX: 0.50, THR: 0.40, BLUR_R: 2, BLUR_P: 3, DIL: 6, DILTHR: 4 };
/* 2026-12-18 v2 — 픽셀 이진 판정이 아니라 '돌길 확률'을 흐려서 쓴다.
   v1은 아트의 딩더링·그림자 때문에 돌길 한가운데에 1px 구멍이 생기고 벽 표시가 길을 끊어,
   스폰에서 ▲를 눌러도 15px 만 움직이고 문 앞까지 걸어갈 수 없었다(사용자 스샷 1000025652 등).
   v2: ① 돌길/지붕/물/막힘 분류 ② 반경 2 박스블러 ×3 (가우시안 σ≈1.8) ③ 0.40 이상 = 길
       ④ 손으로 잡은 walk 사각형은 지붕만 아니면 길로 인정 ⑤ 지붕·물이 아닌 칸으로 6칸 번지기
          (그림자 몇 px 때문에 끊긴 길 — 리스본 조선소·암스테르담 운하 다리 — 을 잇는다)
       ⑥ 문 앞 발판을 열고(carve) 길에 연결 */
function m8cArtMask(d) {
  if (d._am) return d._am;
  const im = (typeof IMG !== 'undefined') ? IMG['bg.city_' + (d.id || M8C.id)] : null;
  if (!im || !im.complete || !im.naturalWidth) return null;
  const W = Math.max(8, Math.round(d.w / M8C_AMS)), H = Math.max(8, Math.round(d.h / M8C_AMS));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = true;
  try { g.drawImage(im, 0, 0, W, H); } catch (e) { return null; }
  let px;
  try { px = g.getImageData(0, 0, W, H).data; } catch (e) { return null; }
  const N = W * H, CFG = (d.maskCfg ? Object.assign({}, M8C_CFG, d.maskCfg) : M8C_CFG);
  const street = new Uint8Array(N), solid = new Uint8Array(N), roof = new Uint8Array(N), water = new Uint8Array(N);
  for (let k = 0; k < N; k++) {
    const r = px[k * 4], gg = px[k * 4 + 1], b = px[k * 4 + 2];
    const mx = r > gg ? (r > b ? r : b) : (gg > b ? gg : b);
    const mn = r < gg ? (r < b ? r : b) : (gg < b ? gg : b);
    const L = (mx + mn) / 2, S = mx ? (mx - mn) / mx : 0;
    street[k] = (L > CFG.L0 && L < CFG.L1 && S < CFG.SMAX && !(b > r + 6 && b > 55 && L < 170) && !(gg > r + 10 && gg > b + 10)) ? 1 : 0;
    solid[k] = ((S > 0.60 && r > b + 24 && L < 150) || L < 30 || (b > r + 16 && b > 60)) ? 1 : 0;
    /* 물(파랑)은 어떤 경우에도 길이 아니다. 반면 길 위의 '어두운 그림자'(사람·가로등·자갈)는
       1~2px 점으로 흩어져 있어 번지기(dilate)로 메워야 한다 — 예전엔 이 점이 길을 막았다. */
    /* 물 판정을 넓힌다 — 청록·남색 물이 '돌길'로 잡혀 수로를 걸어 건너던 문제(리스본 스샷 1000025652).
       파랑이 조금이라도 우세하고 어둡거나 채도가 있으면 물로 본다. */
    water[k] = ((b > r + 6 && b > 55 && L < 170) || (b > r + 16 && b > 60)) ? 1 : 0;
    /* 2026-12-20 — 기와·테라코타 지붕은 적갈색(r>g)이다. 올리브색 모래·이끼(소팔라 시장 바닥 r≈g)를 지붕으로
       잘못 잡아 보행을 막던 것을 고친다(빨강이 초록보다 확실히 높을 때만 지붕). */
    /* 2026-12-20 — 세부 권역 지붕색 보정: CFG.ROOF_OFF(테라코타 벽돌 바닥이 많은 항구)면 지붕 픽셀 판정을 끈다 */
    roof[k] = CFG.ROOF_OFF ? 0 : ((S > 0.52 && r > b + 22 && r > gg + 15 && L > 40 && L < 158) ? 1 : 0);
  }
  /* 2026-12-20 — 지붕색(적갈색)으로 잘못 잡힌 바닥 자갈·흙·화분·나무 상자 같은 작은 점은 지붕에서 뺀다.
     실제 지붕은 이어진 큰 덩어리(30칸 ≈ 270px² 이상)다. 작은 점이 마스크에 구멍을 내
     방향키 보행이 제자리에서 막히던 문제(2부 소팔라·잔지바르 등)를 막는다. */
  {
    const rc = new Int32Array(N).fill(-1), rcomp = [], rsizes = [];
    for (let s0 = 0; s0 < N; s0++) {
      if (!roof[s0] || rc[s0] >= 0) continue;
      const q2 = [s0]; rc[s0] = rsizes.length; const list = [];
      for (let h3 = 0; h3 < q2.length; h3++) {
        const k = q2[h3]; list.push(k); const ki = k % W, kj = (k - ki) / W;
        for (const dv of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ii = ki + dv[0], jj = kj + dv[1];
          if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue;
          const kk = jj * W + ii;
          if (!roof[kk] || rc[kk] >= 0) continue;
          rc[kk] = rsizes.length; q2.push(kk);
        }
      }
      rsizes.push(list.length); rcomp.push(list);
    }
    const RMIN = (CFG.ROOF_MIN != null) ? CFG.ROOF_MIN : 30;
    for (let c3 = 0; c3 < rcomp.length; c3++) if (rsizes[c3] < RMIN) for (const k of rcomp[c3]) roof[k] = 0;
  }
  /* ② 돌길 점수 → 박스 블러 ×3 */
  let score = new Float32Array(N);
  for (let k = 0; k < N; k++) score[k] = (street[k] && !solid[k] && !roof[k]) ? 1 : 0;
  const R = CFG.BLUR_R;
  for (let p = 0; p < CFG.BLUR_P; p++) {
    const tmp = new Float32Array(N), out = new Float32Array(N), d2 = 2 * R + 1;
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        let s = 0;
        for (let t = -R; t <= R; t++) { const ii = Math.max(0, Math.min(W - 1, i + t)); s += score[j * W + ii]; }
        tmp[j * W + i] = s / d2;
      }
    }
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        let s = 0;
        for (let t = -R; t <= R; t++) { const jj = Math.max(0, Math.min(H - 1, j + t)); s += tmp[jj * W + i]; }
        out[j * W + i] = s / d2;
      }
    }
    score = out;
  }
  /* ③④ 길 = 흐린 점수 ≥ THR, 지붕·막힘은 더 높은 문턱. 손으로 잡은 사각형은 지붕이 아니면 길 */
  const mask = new Uint8Array(N);
  const rect = new Uint8Array(N);
  const flat = [];
  for (const rr of (d.walk || [])) { if (!rr) continue; if (Array.isArray(rr[0])) { for (const q of rr) flat.push(q); } else flat.push(rr); }
  for (const q of flat) {
    if (!q || q.length < 4) continue;
    const i0 = Math.max(0, Math.floor(q[0] * W)), i1 = Math.min(W - 1, Math.ceil(q[2] * W));
    const j0 = Math.max(0, Math.floor(q[1] * H)), j1 = Math.min(H - 1, Math.ceil(q[3] * H));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) rect[j * W + i] = 1;
  }
  /* 1.1.29 Phase1.5 — rect 덮어쓰기 규칙 (실험용 전역 __walkRule 로 강제 가능)
     cur: 손 사각형 안이면 무조건 길(기본값) / art: 아트 돌길 점수만 / artq: 완화 문턱 / artq2: 조금 완화 */
  const wrule = d.walkRule || (typeof window !== 'undefined' && window.__walkRule) || 'cur';
  for (let k = 0; k < N; k++) {
    let ok = score[k] >= CFG.THR;
    if (solid[k] || roof[k]) ok = ok && score[k] >= CFG.THR * 1.35;
    if (rect[k] && !roof[k] && !(d.walkOnly && water[k])) {
      if (wrule === 'cur') ok = true;
      else if (wrule === 'artq') ok = ok || score[k] >= CFG.THR * 0.55;
      else if (wrule === 'artq2') ok = ok || score[k] >= CFG.THR * 0.8;
    }
    if (d.noRoof && roof[k]) ok = false;   /* 2026-12-18 리스본 — 지붕 위는 절대 밟지 않는다 (force 로 여는 길 제외) */
    mask[k] = ok ? 1 : 0;
  }
  /* ⑤ 지붕·물이 아닌 칸으로만 6칸 번지기 — 그림자 몇 px 로 끊긴 길을 잇는다 */
  for (let p = 0; p < CFG.DIL; p++) {
    const nxt = new Uint8Array(mask);
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
      const k = j * W + i;
      if (mask[k] || roof[k] || water[k]) continue;
      let n = 0;
      if (mask[k - 1]) n++; if (mask[k + 1]) n++; if (mask[k - W]) n++; if (mask[k + W]) n++;
      if (mask[k - W - 1]) n++; if (mask[k - W + 1]) n++; if (mask[k + W - 1]) n++; if (mask[k + W + 1]) n++;
      if (n >= CFG.DILTHR) nxt[k] = 1;
    }
    mask.set(nxt);
  }
  /* 2026-12-26(1.0.6) — walkOnly: 손으로 지정한 보행 사각형(walk) 밖은 길이 아니다.
     아트의 밝은 석재(담장·절벽·건물 벽·잔디)가 전 도시에서 보행으로 새던 문제를 막는다.
     여기서 자른 뒤에도 force · 문 앞(carve) · 잔교(openDock) · 연결 통로(connectTo)는 직접 연다. */
  if (d.walkOnly) {
    for (let k = 0; k < N; k++) if (!rect[k] && mask[k]) mask[k] = 0;
  }
  /* ⑦ 걸어 다닐 수 있는 덩어리 — 스폰·문·큰 광장이 속한 곳만 남긴다 */
  const lab = new Int32Array(N).fill(-1);
  const sizes = [];
  let nc = 0;
  for (let s0 = 0; s0 < N; s0++) {
    if (!mask[s0] || lab[s0] >= 0) continue;
    const q = [s0]; lab[s0] = nc; let cnt = 0;
    for (let h2 = 0; h2 < q.length; h2++) {
      const k = q[h2], ki = k % W, kj = (k - ki) / W; cnt++;
      for (const dk of [1, -1, W, -W]) {
        const kk = k + dk;
        if (kk < 0 || kk >= N) continue;
        if ((dk === 1 && ki === W - 1) || (dk === -1 && ki === 0)) continue;
        if (!mask[kk] || lab[kk] >= 0) continue;
        lab[kk] = nc; q.push(kk);
      }
    }
    sizes.push(cnt); nc++;
  }
  if (nc > 1) {
    const keep = new Int32Array(nc).fill(0);
    const sp = d.spawn || [0.5, 0.9];
    const si = Math.max(0, Math.min(W - 1, Math.round(sp[0] * W)));
    const sj = Math.max(0, Math.min(H - 1, Math.round(sp[1] * H)));
    if (lab[sj * W + si] >= 0) keep[lab[sj * W + si]] = 1;
    for (const dd of (d.doors || [])) {
      const i = Math.max(0, Math.min(W - 1, Math.round(dd.x * W)));
      const j = Math.max(0, Math.min(H - 1, Math.round((dd.y * d.h + 24) / M8C_AMS)));
      for (let r2 = 0; r2 <= 10; r2++) {
        let hit = -1;
        for (let dj = -r2; dj <= r2 && hit < 0; dj++) for (let di = -r2; di <= r2; di++) {
          const ii = Math.max(0, Math.min(W - 1, i + di)), jj = Math.max(0, Math.min(H - 1, j + dj));
          if (mask[jj * W + ii]) { hit = lab[jj * W + ii]; break; }
        }
        if (hit >= 0) { keep[hit] = 1; break; }
      }
    }
    if (!keep.some(v => v)) { let bi = 0; for (let c2 = 1; c2 < nc; c2++) if (sizes[c2] > sizes[bi]) bi = c2; keep[bi] = 1; }
    for (let c2 = 0; c2 < nc; c2++) if (sizes[c2] > 400) keep[c2] = 1;
    for (let k = 0; k < N; k++) if (mask[k] && !keep[lab[k]]) mask[k] = 0;
  }
  /* 2026-12-18 — 도시별 보정 통로: block(막을 띠 — 성벽·수로 위로 넘어가지 않게) → force(열 통로 — 새 돌계단·다리·테라코타 광장) */
  const blk = new Uint8Array(N);
  const _rect = (q, val) => {
    if (!q || q.length < 4) return;
    const i0 = Math.max(0, Math.floor(q[0] * W)), i1 = Math.min(W - 1, Math.ceil(q[2] * W));
    const j0 = Math.max(0, Math.floor(q[1] * H)), j1 = Math.min(H - 1, Math.ceil(q[3] * H));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { mask[j * W + i] = val; if (!val) blk[j * W + i] = 1; }
  };
  for (const q of (d.block || [])) _rect(q, 0);
  for (const q of (d.force || [])) { _rect(q, 1); }
  /* 2026-12-18 — 길 한가운데의 1~2칸 점구멍(나무·가로등·그림자·소품) 메우기.
     block 으로 막은 칸(blk)·지붕·물은 건드리지 않는다. 12px 격자길이 점구멍에서 끊기지 않게. */
  for (let pass = 0; pass < 3; pass++) {
    const nxt = new Uint8Array(mask);
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
      const k = j * W + i;
      if (mask[k] || blk[k] || roof[k] || water[k]) continue;
      let n = 0;
      if (mask[k - 1]) n++; if (mask[k + 1]) n++; if (mask[k - W]) n++; if (mask[k + W]) n++;
      if (mask[k - W - 1]) n++; if (mask[k - W + 1]) n++; if (mask[k + W - 1]) n++; if (mask[k + W + 1]) n++;
      if (n >= 4) nxt[k] = 1;
    }
    mask.set(nxt);
  }
  d._am = { w: W, h: H, m: mask, street: street, roof: roof, solid: solid, water: water, rect: rect };
  /* 주인공 시작점은 무조건 서 있어야 한다 — 부두·계단 끝에서 물에 서는 일 방지.
     마스크 위라도 주변 10px 가 막혀 있으면(▲가 안 먹는다) 조금 넓게 열고 길에 잇는다. */
  try {
    const sp2 = d.spawn || [0.5, 0.9];
    const px0 = sp2[0] * d.w, py0 = sp2[1] * d.h;
    const i0 = Math.floor(px0 / M8C_AMS), j0 = Math.floor(py0 / M8C_AMS);
    const freeAt = (x, y) => {
      const pts = [[x, y], [x - 9, y], [x + 9, y], [x, y - 8], [x, y + 8]];
      for (const q of pts) {
        const i = Math.floor(q[0] / M8C_AMS), j = Math.floor(q[1] / M8C_AMS);
        if (i < 1 || j < 1 || i >= W - 1 || j >= H - 1) return false;
        if (!mask[j * W + i]) return false;
      }
      return true;
    };
    if (!mask[j0 * W + i0] || !freeAt(px0, py0)) { m8cCarve(d, px0, py0, 34, 30); m8cConnectTo(d, px0, py0); }
    d._spawnFree = freeAt(px0, py0);
  } catch (e) { }
  return d._am;
}
/* 문 앞 발판이 본래 길 덩어리와 끊겨 있으면(건물 그림자·계단 1~2칸) 그 문까지 통로를 이어 준다.
   물을 12px 넘게 가로질러야 하면 잇지 않는다(수로 위로 사람이 걸어가는 것처럼 보이므로). */
function m8cLinkDoors(d) {
  const A = d._am; if (!A) return;
  const W = A.w, H = A.h, m = A.m;
  /* 가장 큰 덩어리 */
  const lab = new Int32Array(W * H).fill(-1);
  const sizes = [];
  for (let s0 = 0; s0 < W * H; s0++) {
    if (!m[s0] || lab[s0] >= 0) continue;
    const q = [s0]; lab[s0] = sizes.length; let cnt = 0;
    for (let h2 = 0; h2 < q.length; h2++) {
      const k = q[h2], ki = k % W, kj = (k - ki) / W; cnt++;
      for (const dk of [1, -1, W, -W]) {
        const kk = k + dk; if (kk < 0 || kk >= W * H) continue;
        if ((dk === 1 && ki === W - 1) || (dk === -1 && ki === 0)) continue;
        if (!m[kk] || lab[kk] >= 0) continue;
        lab[kk] = sizes.length; q.push(kk);
      }
    }
    sizes.push(cnt);
  }
  if (!sizes.length) return;
  let main = 0;
  for (let c = 1; c < sizes.length; c++) if (sizes[c] > sizes[main]) main = c;
  for (const dd of (d.doors || [])) {
    const ci = Math.round(dd.x * d.w / M8C_AMS);
    const cj = Math.round(((dd.ap != null ? dd.ap : dd.y * d.h) + 10) / M8C_AMS);
    if (ci < 1 || cj < 1 || ci >= W - 1 || cj >= H - 1) continue;
    if (lab[cj * W + ci] === main) continue;
    let best = null, bd = 1e9;
    for (let j = Math.max(1, cj - 60); j < Math.min(H - 1, cj + 60); j++) {
      for (let i = Math.max(1, ci - 60); i < Math.min(W - 1, ci + 60); i++) {
        if (lab[j * W + i] !== main) continue;
        const dd2 = (i - ci) * (i - ci) + (j - cj) * (j - cj);
        if (dd2 < bd) { bd = dd2; best = [i, j]; }
      }
    }
    if (!best) continue;
    const n = Math.max(Math.abs(best[0] - ci), Math.abs(best[1] - cj));
    let waterCells = 0;
    for (let k = 0; k <= n; k++) {
      const i = Math.round(ci + (best[0] - ci) * k / Math.max(1, n));
      const j = Math.round(cj + (best[1] - cj) * k / Math.max(1, n));
      if (d._am && A.solid && A.solid[j * W + i]) waterCells++;
    }
    if (waterCells > 4) continue;      /* 물 12px 넘게 가로지르지 않는다 */
    for (let k = 0; k <= n; k++) {
      const i = Math.round(ci + (best[0] - ci) * k / Math.max(1, n));
      const j = Math.round(cj + (best[1] - cj) * k / Math.max(1, n));
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const ii = i + di, jj = j + dj;
        if (ii > 0 && jj > 0 && ii < W - 1 && jj < H - 1) m[jj * W + ii] = 1;
      }
    }
  }
  if (typeof m8cBuildGrid === 'function') m8cBuildGrid();
}
function m8cMaskAt(x, y) {
  const A = M8C.d && M8C.d._am;
  if (!A) return -1;
  const i = Math.floor(x / M8C_AMS), j = Math.floor(y / M8C_AMS);
  if (i < 0 || j < 0 || i >= A.w || j >= A.h) return 0;
  return A.m[j * A.w + i];
}
/* 2026-12-18 — 마스크의 가장 큰 연결 덩어리(본체) — 문·잔교 통로를 '본체'로만 잇는다.
   (잔교나 문 앞 발판이 물/그림자로 끊긴 작은 섬이면 그 안의 칸으로 이어 봐야 소용없었다) */
function m8cMainComp(A) {
  if (A._comp) return A._comp;
  const W = A.w, H = A.h, m = A.m;
  const lab = new Int32Array(W * H).fill(-1);
  let best = 0, bestN = 0, nc = 0;
  for (let s0 = 0; s0 < W * H; s0++) {
    if (!m[s0] || lab[s0] >= 0) continue;
    const q = [s0]; lab[s0] = nc; let n = 0;
    for (let h = 0; h < q.length; h++) {
      const k = q[h], ki = k % W, kj = (k - ki) / W; n++;
      for (const dk of [1, -1, W, -W]) {
        const kk = k + dk; if (kk < 0 || kk >= W * H) continue;
        if ((dk === 1 && ki === W - 1) || (dk === -1 && ki === 0)) continue;
        if (!m[kk] || lab[kk] >= 0) continue;
        lab[kk] = nc; q.push(kk);
      }
    }
    if (n > bestN) { bestN = n; best = nc; }
    nc++;
  }
  A._comp = { lab: lab, main: best, n: bestN };
  return A._comp;
}
/* 문 앞 발판을 마스크에 강제로 열어 준다 — 아트에 돌길이 흐릿해도 입구는 서야 한다 */
function m8cCarve(d, x, y, rx, ry) {
  const A = d._am; if (!A) return;
  const ci = Math.round(x / M8C_AMS), cj = Math.round(y / M8C_AMS);
  const wi = Math.max(1, Math.round(rx / M8C_AMS)), wj = Math.max(1, Math.round(ry / M8C_AMS));
  for (let j = cj - wj; j <= cj + wj; j++) for (let i = ci - wi; i <= ci + wi; i++) {
    if (i < 1 || j < 1 || i >= A.w - 1 || j >= A.h - 1) continue;
    if ((i - ci) * (i - ci) / (wi * wi) + (j - cj) * (j - cj) / (wj * wj) > 1.05) continue;
    A.m[j * A.w + i] = 1;
  }
}
function m8cConnectTo(d, x, y, maxR) {
  const A = d._am; if (!A) return;
  const C = m8cMainComp(A);
  const ci = Math.round(x / M8C_AMS), cj = Math.round(y / M8C_AMS);
  let bi = -1, bj = -1, bd = 1e9;
  const RMAX = maxR || 90;
  for (let r = 1; r <= RMAX; r++) {
    for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
      const i = ci + di, j = cj + dj;
      if (i < 1 || j < 1 || i >= A.w - 1 || j >= A.h - 1) continue;
      if (!A.m[j * A.w + i] || C.lab[j * A.w + i] !== C.main) continue;
      const dd2 = di * di + dj * dj;
      if (dd2 < bd) { bd = dd2; bi = i; bj = j; }
    }
    if (bi >= 0 && r * r >= bd) break;
  }
  if (bi < 0) return;
  const n = Math.max(Math.abs(bi - ci), Math.abs(bj - cj));
  for (let k = 0; k <= n; k++) {
    const i = Math.round(ci + (bi - ci) * k / n), j = Math.round(cj + (bj - cj) * k / n);
    /* 2026-12-18 — 연결 통로를 9px → 27px 폭으로 넓힌다(12px 보행 격자가 통과하도록) */
    for (let w = -4; w <= 4; w++) {
      if (A.m[j * A.w + i + w] !== undefined && i + w > 0 && i + w < A.w - 1) A.m[j * A.w + i + w] = 1;
      if (A.m[(j + w) * A.w + i] !== undefined && j + w > 0 && j + w < A.h - 1) A.m[(j + w) * A.w + i] = 1;
    }
    /* 1.0.6 — 27px 통로는 12px 격자 몸통(±8px)이 빠듯해 한 칸도 못 건너는 문이 있었다 — 통로 양옆을 한 칸 더 연다 */
    for (let w = -4; w <= 4; w++) {
      if (j + w > 0 && j + w < A.h - 1) for (let u = -1; u <= 1; u++) {
        if (i + u > 0 && i + u < A.w - 1) A.m[(j + w) * A.w + i + u] = 1;
      }
      if (i + w > 0 && i + w < A.w - 1) for (let u = -1; u <= 1; u++) {
        if (j + u > 0 && j + u < A.h - 1) A.m[(j + u) * A.w + i + w] = 1;
      }
    }
  }
}
function m8cFixDoors(d) {
  if (!d || d._doorsFixed) return false;
  if (!m8cArtMask(d)) return false;
  d._doorsFixed = 1;
  try { m8cLinkDoors(d); } catch (e) { }
  for (const dd of (d.doors || [])) {
    /* 2026-12-18 — 데이터에 발판 y(apy) 를 직접 지정한 문은 그 자리를 발판으로 쓴다 (리스본 교역소 1층 아치 앞 등) */
    const ap = (dd.apy != null) ? Math.round(dd.apy * d.h) : m8cDoorApron(d, dd);
    if (ap != null) { dd.ap = ap; dd.ay = Math.round(ap - 24); }
    else { dd.ap = Math.round(dd.y * d.h + 44); dd.ay = Math.round(dd.y * d.h); }
    m8cCarve(d, dd.x * d.w, dd.ap, 30, 24);
    /* 2026-12-19 — 문 앞 발판 주변을 넉넉히 연다(폭 68px · 발판 앞뒤 12~42px).
       아트의 계단 그림자·디딤돌 틈으로 마스크가 끊겨 퇴장 직후 발이 붙는 곳을 없앤다. */
    {
      const A = d._am;
      if (A) {
        const ci = Math.round(dd.x * d.w / M8C_AMS), cj = Math.round(dd.ap / M8C_AMS);
        const hw = Math.round(38 / M8C_AMS), hj0 = Math.round(12 / M8C_AMS), hj1 = Math.round(46 / M8C_AMS);
        for (let j = cj - hj0; j <= cj + hj1; j++) for (let i = ci - hw; i <= ci + hw; i++) {
          if (i > 0 && j > 0 && i < A.w - 1 && j < A.h - 1) A.m[j * A.w + i] = 1;
        }
      }
    }
    /* 1.0.6 — (문 앞 발판 상자 ap-12..ap+42 는 그대로 두어 격자 칸이 설 자리를 확보한다) */
    m8cConnectTo(d, dd.x * d.w, dd.ap);
  }
  /* 2026-12-18 — ⚓ 출항 승선 지점(나무 잔교 끝·돌부두)까지 보행 마스크를 뚫고 본래 길과 잇는다.
     예전엔 문(apron)만 뚫어 잔교 위 흰 타원 중심을 밟을 수 없었다(특히 꺾인 잔교). */
  if (d.dock) {
    try {
      const dx = d.dock[0] * d.w, dy = d.dock[1] * d.h;
      m8cOpenDock(d, dx, dy);
    } catch (e) { }
  }
  /* 2026-12-26(1.0.6) — walkOnly 로 사각형 밖을 자른 뒤 격자(12px)가 끊긴 곳(문 앞·잔교·계단틈)을
     가장 짧은 거리의 통로로 이어 준다. 통로는 건물·물을 되도록 피하고(비용), 길이가 36px 폭이다. */
  try { m8cGridRepair(d); } catch (e) { }
  /* 1.1.29 Phase1.5 — 도시별 시각 오브젝트 정밀 충돌(성벽·야자수·건물 외벽·크레인·등대·다리 지붕·돛대).
     자동 복구 통로(m8cGridRepair)가 오브젝트를 다시 열지 않도록 모든 복구 뒤에 적용한다. */
  try { m8cApplyObjBlock(d); } catch (e) { }
  if (typeof m8cBuildGrid === 'function') m8cBuildGrid();
  return true;
}
/* 도시별 오브젝트 충돌 — 정규화 사각형 [x0,y0,x1,y1] 을 마스크에서 닫는다 (1.1.29 Phase1.5) */
function m8cApplyObjBlock(d) {
  const A = d && d._am; if (!A) return 0;
  const id = d.id || M8C.id;
  const list = d.objBlock || ((typeof M8C_OBJ_BLOCK !== 'undefined' && M8C_OBJ_BLOCK[id]) ? M8C_OBJ_BLOCK[id] : null);
  if (!list || !list.length) return 0;
  const W = A.w, H = A.h, m = A.m;
  let n = 0;
  for (const q of list) {
    if (!q || q.length < 4) continue;
    const i0 = Math.max(0, Math.floor(q[0] * W)), i1 = Math.min(W - 1, Math.ceil(q[2] * W));
    const j0 = Math.max(0, Math.floor(q[1] * H)), j1 = Math.min(H - 1, Math.ceil(q[3] * H));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * W + i; if (m[k]) { m[k] = 0; n++; }
    }
  }
  A._objN = n;
  return n;
}
/* 도시별 오브젝트 충돌 목록 (정규화 좌표 · 1.1.29 Phase1.5에서 도시 아트를 눈으로 실측해 추가)
   리스본(성당·궁전·성벽·성문·시장 좌판·하단 건물·등대 요새·배·크레인·창고), 도버·브리스톨(우물·수레·좌판·건물·바리케이드·부두 짐), 마데이라(집·배·절벽).
   각 도시 문·잔교 연결성(spawn↔모든 문↔dock BFS)을 전수 통과한 사각형만 넣었다. */
const M8C_OBJ_BLOCK = {
  lisbon: [
    [0.445,0.52,0.595,0.665], [0.61,0.5,0.77,0.665], [0.305,0.03,0.465,0.225], [0.567,0.03,0.72,0.225],
    [0.265,0.62,0.319,0.695], [0.353,0.62,0.405,0.695], [0.445,0.665,0.49,0.7], [0.523,0.665,0.595,0.7],
    [0.61,0.665,0.669,0.692], [0.702,0.665,0.77,0.692], [0.228,0.28,0.285,0.365], [0.245,0.295,0.335,0.398],
    [0.32,0.305,0.372,0.402], [0.368,0.32,0.417,0.404], [0.415,0.318,0.456,0.408], [0.563,0.3,0.735,0.406],
    [0.198,0.42,0.262,0.54], [0.125,0.222,0.197,0.318], [0.2,0.245,0.27,0.34], [0.135,0.045,0.29,0.105],
    [0.74,0,0.885,0.095], [0.62,0.19,0.768,0.245], [0.802,0.178,0.81,0.212], [0.705,0.25,0.75,0.295],
    [0.84,0.325,0.935,0.415], [0.905,0.35,0.995,0.465], [0.855,0.43,0.935,0.5], [0.93,0.44,1,0.5],
    [0.062,0.615,0.225,0.885], [0.225,0.7,0.265,0.885], [0.285,0.75,0.5,0.905], [0.935,0.64,1,0.8],
    [0.765,0.755,0.82,0.845], [0.775,0.72,0.8,0.76], [0.8,0.695,0.83,0.735], [0.795,0.72,0.865,0.875],
    [0.905,0.795,0.99,0.855], [0.665,0.755,0.72,0.81], [0.705,0.675,0.752,0.72], [0.715,0.765,0.75,0.81],
    [0.147,0.118,0.187,0.178], [0.26,0.108,0.29,0.172], [0.522,0.08,0.562,0.128], [0.52,0.168,0.56,0.218],
    [0.19,0.2,0.25,0.235], [0.243,0.592,0.277,0.648], [0.243,0.66,0.3,0.715], [0.355,0.675,0.398,0.715],
    [0.735,0.575,0.78,0.655], [0.552,0.428,0.585,0.512], [0.615,0.428,0.69,0.512], [0.89,0,0.99,0.095],
    [0.83,0.665,0.855,0.705], [0.82,0.225,0.89,0.27]
  ],
  dover: [
    [0.02,0.212,0.075,0.255], [0.098,0.222,0.145,0.272], [0.195,0.218,0.32,0.262], [0.443,0.176,0.5,0.232],
    [0.533,0.146,0.607,0.198], [0.625,0.222,0.705,0.264], [0.705,0.222,0.79,0.27], [0.24,0.328,0.47,0.488],
    [0.13,0.425,0.25,0.5], [0,0.44,0.12,0.557], [0.565,0.35,0.765,0.488], [0.76,0.425,0.845,0.5],
    [0.805,0.4,0.975,0.488], [0.845,0.467,0.992,0.535], [0.625,0.498,0.68,0.521], [0.57,0.665,0.66,0.7],
    [0.19,0.725,0.295,0.775], [0,0.755,0.145,0.835], [0.205,0.765,0.275,0.815], [0.3,0.82,0.365,0.875],
    [0.402,0.763,0.446,0.815], [0.425,0.845,0.5,0.93], [0.555,0.725,0.665,0.805]
  ],
  bristol: [
    [0.14,0.155,0.225,0.212], [0.395,0.15,0.48,0.21], [0.49,0.165,0.545,0.222], [0.595,0.21,0.7,0.258],
    [0.745,0.21,0.81,0.25], [0.855,0.22,0.925,0.278], [0.04,0.205,0.145,0.26], [0.21,0.235,0.35,0.272],
    [0.38,0.238,0.47,0.275], [0.62,0.238,0.735,0.275], [0.76,0.232,0.82,0.27], [0.02,0.43,0.152,0.492],
    [0.15,0.42,0.225,0.492], [0.22,0.375,0.435,0.488], [0.535,0.335,0.755,0.488], [0.752,0.43,0.85,0.492],
    [0.85,0.385,0.985,0.482], [0.86,0.47,0.995,0.535], [0.04,0.495,0.15,0.565], [0.075,0.5,0.135,0.53],
    [0.555,0.665,0.655,0.7], [0.3,0.7,0.365,0.762], [0.82,0.76,0.905,0.8], [0.755,0.762,0.82,0.8],
    [0.93,0.775,1,0.845], [0.925,0.85,1,0.9], [0.68,0.815,0.735,0.858], [0.515,0.845,0.585,0.925],
    [0.555,0.76,0.6,0.812]
  ],
  madeira: [
    [0.1,0.385,0.36,0.455], [0.36,0.385,0.44,0.425], [0.445,0.385,0.47,0.43], [0.52,0.385,0.62,0.44],
    [0.62,0.385,0.7,0.452], [0.7,0.385,0.735,0.5], [0.735,0.38,0.855,0.475], [0.725,0.455,0.8,0.503],
    [0.855,0.385,0.985,0.475], [0.555,0.64,0.625,0.735], [0.385,0.69,0.55,0.86], [0.235,0.775,0.285,0.82],
    [0.16,0.755,0.21,0.8]
  ],
  colombo: [
    [0.615,0.49,0.73,0.52], [0.78,0.49,0.86,0.535], [0.425,0.575,0.475,0.63]
  ]
};
function m8cGridRepair(d) {
  const A = d && d._am; if (!A) return;
  const CELL = M8C_GRID_CELL;
  for (let iter = 0; iter < 80; iter++) {
    m8cBuildGrid();
    const G = M8C.grid, cols = G.cols, rows = G.rows, g = G.g;
    const N = cols * rows;
    const comp = new Int32Array(N).fill(-1);
    let nc = 0; const sizes = [];
    for (let s0 = 0; s0 < N; s0++) {
      if (!g[s0] || comp[s0] >= 0) continue;
      const q = [s0]; comp[s0] = nc; let cnt = 0;
      for (let h = 0; h < q.length; h++) {
        const cur = q[h], c = cur % cols, r = (cur - c) / cols; cnt++;
        for (const dv of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const cc = c + dv[0], rr = r + dv[1];
          if (cc < 0 || rr < 0 || cc >= cols || rr >= rows) continue;
          const ni = rr * cols + cc;
          if (!g[ni] || comp[ni] >= 0) continue;
          if (!m8cCellEdge(c, r, cc, rr)) continue;
          comp[ni] = nc; q.push(ni);
        }
      }
      sizes.push(cnt); nc++;
    }
    if (nc <= 1) return;
    /* 본체 = 스폰이 속한 컴포넌트(없으면 가장 큰 것) */
    const sp = d.spawn || [0.5, 0.9];
    const sc0 = Math.max(0, Math.min(cols - 1, Math.floor(sp[0] * d.w / CELL)));
    const sr0 = Math.max(0, Math.min(rows - 1, Math.floor(sp[1] * d.h / CELL)));
    let main = comp[sr0 * cols + sc0];
    if (main < 0) { let bi = 0; for (let i = 1; i < nc; i++) if (sizes[i] > sizes[bi]) bi = i; main = bi; }
    /* 다익스트라: 본체의 모든 칸에서 출발 → 다른 컴포넌트의 '걸을 수 있는 칸'에 닿으면 통로를 연다 */
    const cost = new Float32Array(N).fill(1e9);
    const prev = new Int32Array(N).fill(-1);
    const done = new Uint8Array(N);
    const q = [];
    for (let k = 0; k < N; k++) if (comp[k] === main) { cost[k] = 0; q.push(k); }
    let goal = -1;
    while (q.length) {
      let bi = 0;
      for (let i = 1; i < q.length; i++) if (cost[q[i]] < cost[q[bi]]) bi = i;
      const cur = q[bi]; q[bi] = q[q.length - 1]; q.pop();
      if (done[cur]) continue; done[cur] = 1;
      const c = cur % cols, r = (cur - c) / cols;
      if (comp[cur] !== main && comp[cur] >= 0 && g[cur]) { goal = cur; break; }
      for (const dv of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const cc = c + dv[0], rr = r + dv[1];
        if (cc < 0 || rr < 0 || cc >= cols || rr >= rows) continue;
        const ni = rr * cols + cc;
        if (done[ni]) continue;
        const cx = (cc + .5) * CELL, cy = (rr + .5) * CELL;
        const mi = Math.max(0, Math.min(A.w - 1, Math.floor(cx / M8C_AMS))), mj = Math.max(0, Math.min(A.h - 1, Math.floor(cy / M8C_AMS)));
        let step = 1;
        if (!g[ni]) step += A.water[mj * A.w + mi] ? 22 : (A.roof[mj * A.w + mi] ? 14 : 8);
        const ncst = cost[cur] + step;
        if (ncst < cost[ni]) { cost[ni] = ncst; prev[ni] = cur; q.push(ni); }
      }
    }
    if (goal < 0) return;
    /* 경로를 따라 36px 폭으로 마스크를 연다 */
    let k = goal; let guard = 0;
    while (k >= 0 && guard++ < 4000) {
      const c = k % cols, r = (k - c) / cols;
      const cx = (c + .5) * CELL, cy = (r + .5) * CELL;
      const ci = Math.round(cx / M8C_AMS), cj = Math.round(cy / M8C_AMS);
      const R = 6;
      for (let j = cj - R; j <= cj + R; j++) for (let i = ci - R; i <= ci + R; i++) {
        if (i > 0 && j > 0 && i < A.w - 1 && j < A.h - 1) A.m[j * A.w + i] = 1;
      }
      k = prev[k];
    }
  }
}
/* 잔교 승선 지점: ① 먼저 본래 열린 길 덩어리에서 가장 가까운 칸을 찾고 ② 잔교 끝을 타원으로 열고
   ③ 둘 사이를 9px 폭 통로로 잇는다 — 물을 가로지르지 않고 잔교 방향으로만 이어지게. */
function m8cOpenDock(d, x, y) {
  const A = d._am; if (!A) return;
  const C = m8cMainComp(A);
  const ci = Math.round(x / M8C_AMS), cj = Math.round(y / M8C_AMS);
  let bi = -1, bj = -1, bd = 1e9;
  for (let r = 2; r <= 140; r++) {
    for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
      const i = ci + di, j = cj + dj;
      if (i < 1 || j < 1 || i >= A.w - 1 || j >= A.h - 1) continue;
      if (!A.m[j * A.w + i]) continue;
      if (A.water && A.water[j * A.w + i]) continue;      /* 물 칸은 길로 보지 않는다 */
      if (C.lab[j * A.w + i] !== C.main) continue;        /* 본체(가장 큰 길 덩어리)로만 잇는다 */
      /* 2026-12-19 — 정박지 타원(38×28) 바깥의 본체 칸으로 잇는다.
         타원 안쪽(잔교 끝 단상)에 있는 칸을 고르면 잔교 폭이 안 넓어져 노로냐처럼 좁은 잔교에서 막혔다. */
      { const ex = di * M8C_AMS / 40, ey = dj * M8C_AMS / 30; if (ex * ex + ey * ey < 1) continue; }
      const dd2 = di * di + dj * dj;
      if (dd2 < bd) { bd = dd2; bi = i; bj = j; }
    }
    if (bi >= 0 && r * r > bd) break;
  }
  m8cCarve(d, x, y, 44, 34);
  if (bi < 0) return;
  const n = Math.max(Math.abs(bi - ci), Math.abs(bj - cj));
  for (let k = 0; k <= n; k++) {
    const i = Math.round(ci + (bi - ci) * k / Math.max(1, n));
    const j = Math.round(cj + (bj - cj) * k / Math.max(1, n));
    /* 2026-12-18 — 잔교 통로 27px(±3) → 2026-12-19 33px(±5): 좁은 나무 잔교(노로냐 등)에서 몸(±4px)이 걸리지 않게 */
    for (let w = -6; w <= 6; w++) {
      for (const q of [[i + w, j], [i, j + w]]) {
        if (q[0] > 0 && q[1] > 0 && q[0] < A.w - 1 && q[1] < A.h - 1) A.m[q[1] * A.w + q[0]] = 1;
      }
    }
    for (let w = -6; w <= 6; w++) {
      for (let u = -1; u <= 1; u++) {
        if (i + w > 0 && i + w < A.w - 1 && j + u > 0 && j + u < A.h - 1) A.m[(j + u) * A.w + i + w] = 1;
        if (j + w > 0 && j + w < A.h - 1 && i + u > 0 && i + u < A.w - 1) A.m[(j + w) * A.w + i + u] = 1;
      }
    }
  }
}
/* 문 앞 발판 — 문 좌표에서 아래로 내려가며 '사람이 설 수 있는 돌길'을 찾는다.
   아치 문 아래(문턱)가 나오면 그 값을 문 좌표로 삼는다(지붕 위 좌표 교정). */
function m8cDoorApron(d, dd) {
  const A = d._am;
  if (!A) return null;
  const x = dd.x * d.w;
  const y0 = dd.y * d.h;
  const i = Math.max(0, Math.min(A.w - 1, Math.round(x / M8C_AMS)));
  let best = null;
  for (let dy = -10; dy <= 300; dy += 3) {
    const j = Math.round((y0 + dy) / M8C_AMS);
    if (j < 1 || j >= A.h - 1) break;
    /* 세 칸 폭이 열려 있고, 아래로 40px 이상 이어지는 자리 */
    let ok = true;
    for (let dj = -1; dj <= 2; dj++) {
      for (let di = -1; di <= 1; di++) {
        if (!A.m[(j + dj) * A.w + (i + di)]) { ok = false; break; }
      }
      if (!ok) break;
    }
    if (!ok) continue;
    let run = 0;
    for (let dj = 0; dj < 14; dj++) { if (A.m[(j + dj) * A.w + i]) run++; else break; }
    if (run < 13) continue;
    best = (j * M8C_AMS); break;
  }
  return best;
}

function m8cCanWalk(x, y, r) {
  const d = M8C.d;
  r = (r == null ? 1 : r);
  /* 아트에서 뽑은 보행 마스크가 있으면 그쪽이 정답 — 지붕 위를 밟지 않는다 */
  if (d._am) {
    const A = d._am;
    const pts = [[x, y], [x - r, y], [x + r, y], [x, y - r * .8], [x, y + r * .8]];
    for (const q of pts) {
      const i = Math.floor(q[0] / M8C_AMS), j = Math.floor(q[1] / M8C_AMS);
      if (i < 0 || j < 0 || i >= A.w || j >= A.h) return false;
      if (!A.m[j * A.w + i]) return false;
    }
    return true;
  }
  for (const rc of d.walk) {
    if (x - r >= rc[0] * d.w && x + r <= rc[2] * d.w && y - r >= rc[1] * d.h && y + r <= rc[3] * d.h) return true;
  }
  return false;
}
/* 2026-12-18 — 걷는 NPC가 물 위(A.water)로 나가지 않게 하는 판정 */
function m8cOnWater(x, y) {
  const A = M8C.d && M8C.d._am;
  if (!A || !A.water) return false;
  const i = Math.floor(x / M8C_AMS), j = Math.floor(y / M8C_AMS);
  if (i < 0 || j < 0 || i >= A.w || j >= A.h) return false;
  return !!A.water[j * A.w + i];
}
function m8cFree(x, y) {
  /* 2026-12-18 — 몸 반경을 10 → 7px 로. 24px 격자 길(7칸=21px)에서 ±10px 를 요구하면
     정작 길 한가운데서도 막혀 방향키가 먹지 않았다(걸어서 문까지 못 감). */
  const r = 3;
  return m8cCanWalk(x - r, y, 1) && m8cCanWalk(x + r, y, 1) && m8cCanWalk(x, y - 8, 1) && m8cCanWalk(x, y + 8, 1);
}
/* 큰 한 걸음을 3px 씩 나눠 옮긴다 — 빠른 이동(테스트·터보)에서도 벽을 통과하지 않는다
   2026-12-18 — 하위 스텝마다 좌표를 M8C.px/py 에 반영한다. 예전엔 m8cClampMove 가 늘 첫 좌표를
   기준으로 미끄러져, 1스텝은 통과하고 2스텝째가 막히면 첫 좌표로 되돌아가 제자리에서 떨었다. */
function m8cMoveStep(dx, dy) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 3));
  let x = M8C.px, y = M8C.py;
  for (let i = 0; i < n; i++) {
    M8C.px = x; M8C.py = y;
    const r = m8cClampMove(x + dx / n, y + dy / n);
    x = r[0]; y = r[1];
  }
  return [x, y];
}
function m8cEscapeSpot(x, y) {
  for (let r = 3; r <= 30; r += 3) {
    let best = null, bd = 1e9;
    for (let a = 0; a < 16; a++) {
      const ang = a * TAU / 16;
      const xx = x + Math.cos(ang) * r, yy = y + Math.sin(ang) * r;
      if (!m8cFree(xx, yy)) continue;
      const dd = Math.hypot(xx - x, yy - y);
      if (dd < bd) { bd = dd; best = [xx, yy]; }
    }
    if (best) return best;
  }
  return null;
}
function m8cClampMove(nx, ny) {
  /* 2026-12-26(1.0.5) — 중심점만 열린 틈(광장·분수대·가판대·잔교 가장자리)에 끼어 몸통 판정(m8cFree)이
     막히면 사방으로 꼼짝도 못 하던 것: 지금 자리가 m8cFree 가 아니면 가장 가까운 m8cFree 자리로 빠져나온다. */
  if (!m8cFree(M8C.px, M8C.py)) {
    const esc = m8cEscapeSpot(M8C.px, M8C.py);
    if (esc) { M8C.px = esc[0]; M8C.py = esc[1]; return [M8C.px, M8C.py]; }
  }
  if (m8cFree(nx, ny)) return [nx, ny];
  /* 2026-12-18 — 순수 좌우/상하 이동(dy=0 또는 dx=0)일 때 아래 미끄러짐 분기가 제자리(m8cFree(px,py))를
     '성공'으로 반환해, 중심 칸이 열려 있어도 한 걸음도 못 가고 제자리에 떨던 버그를 막는다. */
  if (nx !== M8C.px && ny !== M8C.py && m8cFree(nx, M8C.py)) return [nx, M8C.py];
  if (nx !== M8C.px && ny !== M8C.py && m8cFree(M8C.px, ny)) return [M8C.px, ny];
  /* 2026-12-24 — 좁은 다리 입구·기둥 옆처럼 몸통(±8px)이 2~3px 걸리는 곳에서 멈추지 않도록,
     진행 방향의 '옆'으로 1~6px 비켜서며 보행칸을 찾는다. (예전엔 진행 방향으로만 밀어 헛수고라
     말라카 나무다리 입구 기둥 틈에 몸이 걸리면 제자리에서 꼼짝도 못 했다.) */
  const dx = nx - M8C.px, dy = ny - M8C.py;
  for (let k = 1; k <= 6; k++) {
    if (Math.abs(dy) >= Math.abs(dx)) {
      if (m8cFree(M8C.px - k, ny)) return [M8C.px - k, ny];
      if (m8cFree(M8C.px + k, ny)) return [M8C.px + k, ny];
    } else {
      if (m8cFree(nx, M8C.py - k)) return [nx, M8C.py - k];
      if (m8cFree(nx, M8C.py + k)) return [nx, M8C.py + k];
    }
  }
  /* 2026-12-24 — 그래도 막히면 중심점 기준으로는 통과시킨다. '지금 중심'까지 열려 있어야 한다는
     예전 조건 때문에 좁은 틈에 몸이 걸린 자리에서 완전히 갇히던 것을 막는다. */
  if (m8cCanWalk(nx, ny, 0)) return [nx, ny];
  for (let k = 1; k <= 6; k++) {
    if (Math.abs(dy) >= Math.abs(dx)) {
      if (m8cFree(nx, M8C.py - k)) return [nx, M8C.py - k];
      if (m8cFree(nx, M8C.py + k)) return [nx, M8C.py + k];
    } else {
      if (m8cFree(M8C.px - k, ny)) return [M8C.px - k, ny];
      if (m8cFree(M8C.px + k, ny)) return [M8C.px + k, ny];
    }
  }
  return [M8C.px, M8C.py];
}

function m8cNear() {
  const d = M8C.d;
  /* 2026-12-23 — ‘가까운 대상 우선’: 문·부두·NPC·명소를 종류 우선 없이 실제 거리로 고른다.
     (예전에는 문이 74px 밖까지 먼저 잡혀, 바로 옆 NPC/명소를 무시하거나 반대로
      문 앞을 지날 때 엉뚱한 대상이 잡혔다). 라벨과 동작은 이 함수가 돌려준 같은 대상으로 정한다. */
  let best = null, bd = 1e9;
  for (const dd of d.doors) {
    const x = dd.x * d.w;
    const ap = (dd.ap != null) ? dd.ap : dd.y * d.h + 26;
    /* 2026-12-25(10차) — 문 바로 앞·발판 위에 서 있는데도 「가까이에서 다시 눌러 주세요」가 뜨던 것:
       판정을 문 발판 중심(ap-24) 기준 거리로 넓힌다 (좌우 64 · 앞뒤 -56..+104 · 거리 118). */
    const cy0 = ap - 24;
    const relC = M8C.py - cy0;
    if (Math.abs(M8C.px - x) > 72 || relC < -60 || relC > 112) continue;
    const dist = Math.hypot(M8C.px - x, relC);
    if (dist < 132 && dist < bd) { bd = dist; best = { type: 'door', d: dd, x: x, y: cy0 }; }
  }
  if (d.dock) {
    const dx = d.dock[0] * d.w, dy = d.dock[1] * d.h;
    const dist = Math.hypot(M8C.px - dx, M8C.py - dy);
    if (dist < 104 && dist < bd) { bd = dist; best = { type: 'dock', x: dx, y: dy }; }
  }
  for (const n of M8C.npcs) {
    /* 1.1.29 (#5) — 바로 옆·살짝 빗나간 자리에서도 반경 안으로: NPC 반경 76 → 108px */
    const dist = Math.hypot(M8C.px - n.x, M8C.py - n.y);
    if (dist < 108 && dist < bd) { bd = dist; best = { type: 'npc', n: n, x: n.x, y: n.y }; }
  }
  for (const sp of (d.spots || [])) {
    const x = sp.x * d.w, y = sp.y * d.h;
    const dist = Math.hypot(M8C.px - x, M8C.py - y);
    if (dist < 104 && dist < bd) { bd = dist; best = { type: 'spot', s: sp, x: x, y: y }; }
  }
  return best;
}

const M8C_LINES = [
  ['오늘도 항구는 숨을 쉽니다. 배가 기다리고요.', 'The harbour breathes today. The ships are waiting.'],
  ['멀리서 온 선원 이야기는 밤이 길어도 모자랍니다.', "Sailors' tales from far away outlast the night."],
  ['이 도시의 시세는 바다가 정합니다.', 'The sea sets the prices of this city.'],
];

function m8cInteract() {
  /* 테스트·지도 핀 경로에서 tick 이 M8C.near 를 채우기 전에 부를 수 있다 — 그 자리에서 다시 잡는다 */
  /* 항상 지금 위치에서 다시 잡는다 — 틱 사이에 남은 이전 near(명소 등)가 문 입장을 가로채지 않게 */
  const n = (function () { try { return m8cNear(); } catch (e) { return M8C.near; } })();
  M8C.near = n;
  if (!n) { toast(T('가까이에서 다시 눌러 주세요', 'Get closer first'), 1200); return; }
  if (n.type === 'door') { m8cEnterDoor(n.d); return; }
  if (n.type === 'dock') { openDepart(); return; }
  if (n.type === 'npc') {
    /* 2026-12-18 — NPC마다 권역별 역할 이름과 대사(없으면 옛 공용 대사)로 말을 건다 */
    const q = n.n;
    M8C.talk = M8C.talk || {};
    const key = M8C.id + '|npc|' + (q.uid || (Math.round(n.x) + '|' + Math.round(n.y)));
    const lines = (q.lines && q.lines.length) ? q.lines : M8C_LINES;
    const i = (M8C.talk[key] || 0) % lines.length;
    M8C.talk[key] = i + 1;
    const ln = lines[i];
    const body = Array.isArray(ln) ? T(ln[0], ln[1] || ln[0]) : T(String(ln), String(ln));
    const nm = q.ko ? T(q.ko, q.en || q.ko) : T('사람', 'Folk');
    const rl = q.role ? T(q.role, q.roleEn || q.role) : T(M8C.d.ko, M8C.d.en);
    say(nm, body, [{ label: T('닫기', 'Close'), fn: closeDialog }], rl);
    return;
  }
  const s = n.s;
  M8C.talk = M8C.talk || {};
  const key = M8C.id + '|spot|' + s.ko;
  const lines = (s.lines && s.lines.length) ? s.lines : M8C_LINES;
  const i = (M8C.talk[key] || 0) % lines.length;
  M8C.talk[key] = i + 1;
  const ln = lines[i];
  const body = Array.isArray(ln) ? T(ln[0], ln[1] || ln[0]) : T(String(ln), String(ln));
  if (s.polar && typeof m8cPolarDiscover === 'function') { try { m8cPolarDiscover(s.polar); } catch (e) { } }
  say(T(s.ko, s.en), body, [{ label: T('닫기', 'Close'), fn: closeDialog }], T('명소', 'Landmark'));
}

/* 도시 → 실내 권역 (이스탄불·알렉산드리아는 오스만, 이베리아 3곳은 이베리아 실내) */
function m8cRoomRegion(city) {
  /* 2026-12-21 — 한·일·중 현지화: 동아시아 5항구의 실내 NPC를 나라별로 나눈다.
     부산포=조선(korea) · 나가사키·히라도=일본(japan) · 마카오·천주=명(east_asia 공용 룸 유지) */
  const EAL = { busanpo: 'korea', nagasaki: 'japan', hirado: 'japan' };
  if (city && EAL[city]) return EAL[city];
  /* 2026-12-20 — 3부 신규 18항구: 인도·동남아 / 동아시아 전용 실내 */
  if (city && typeof M8CITY_DATA !== 'undefined' && M8CITY_DATA[city]) {
    const rr = M8CITY_DATA[city].region;
    if (rr === 'india_sea' || rr === 'east_asia' || rr === 'north_america' || rr === 'caribbean' || rr === 'antarctica') return rr;
  }
  /* 2026-12-18 — 1×2 중소·보급항 11곳도 권역별 실내(m8rr_*)로 들어간다 */
  const RR = { istanbul: 'ottoman', alexandria: 'ottoman', seville: 'iberia', lisbon: 'iberia', barcelona: 'iberia',
               amsterdam: 'north', hamburg: 'north', venice: 'med', genoa: 'med', naples: 'med', marseille: 'med',
               dover: 'north', bristol: 'north', lubeck: 'north', bergen: 'north',
               dubrovnik: 'med', famagusta: 'med', tunis: 'ottoman',
               madeira: 'iberia', canaries: 'iberia', azores: 'iberia', cape_verde: 'iberia',
               /* 2026-12-19 — 2부 신규 9항구: 카파는 흑해 성벽·제노바풍이라 오스만 룸, 나머지 8곳은 아프리카 전용 룸 */
               kaffa: 'ottoman',
               elmina: 'africa', capetown: 'africa', sofala: 'africa', mombasa: 'africa', zanzibar: 'africa',
               st_helena: 'africa', noronha: 'africa', cape_anchorage: 'africa' };
  return RR[city] || 'med';
}
function m8cRoomSrc(dd) {
  const reg = m8cRoomRegion(M8C.id);
  const kind = dd.kind === 'landmark' ? dd.room : dd.kind;
  const key = 'm8rr_' + reg + '_' + kind;
  if (typeof ROOMS !== 'undefined' && ROOMS[key]) return key;
  const set = (typeof M8_ROOMSET !== 'undefined' && M8_ROOMSET[M8C.d.region]) ? M8_ROOMSET[M8C.d.region] : M8_ROOMSET.med;
  if (dd.kind === 'trade') return set.trade || 'trade';
  if (dd.kind === 'inn') return set.inn || 'inn';
  if (dd.kind === 'ship') return 'shipyard';
  if (dd.kind === 'guild') return 'guild';
  return dd.room === 'throne' ? 'throne' : 'temple';
}
/* 1.1.29 (#15·#19) — 목표 건물 이름·오입장 안내 단일 규칙 */
function m8cGoalKindName(kind) {
  const K = { trade: ['교역소', 'Trade house'], inn: ['여관', 'Inn'], ship: ['조선소', 'Shipyard'], shipyard: ['조선소', 'Shipyard'], guild: ['상회', 'Guild hall'], temple: ['성전', 'Temple'], throne: ['알현실', 'Throne hall'], bank: ['은행', 'Bank'], wh: ['창고', 'Warehouse'], insurance: ['보험 거래소', 'Insurance exchange'], exchange: ['거래소', 'Exchange'], customs: ['세관', 'Customs house'], tavern: ['주점', 'Tavern'], warehouse: ['창고', 'Warehouse'] };
  const x = K[kind] || ['건물', 'building'];
  return { ko: x[0], en: x[1] };
}
function m8cQuestHere() {
  try {
    const q = (typeof m9QuestTarget === 'function') ? m9QuestTarget() : null;
    if (!q || (q.kind !== 'room' && q.kind !== 'city')) return null;
    return q;
  } catch (e) { return null; }
}
function m8cEnterDoor(dd) {
  try { if (typeof toastClear === 'function') toastClear(); } catch (e) { }
  /* 2026-12-23(4차) — 문에 들어가는 순간 자동이동 상태를 확실히 끝낸다(나와서 다시 이어 걸어 들어가는 루프 방지) */
  M8C._path = null; M8C._goto = null; M8C.mv = false; M8C._stallT = 0; M8C._bestD = 1e9; M8C._retry = 0;
  const srcKey = m8cRoomSrc(dd);
  const kind = dd.kind === 'landmark' ? dd.room : dd.kind;
  /* 1.1.29 (#19) — 이 도시에 목표 건물이 있는데 다른 건물에 들어가면 짧게 알린다 */
  let _goalOk = false;
  try {
    const q = m8cQuestHere();
    if (q && q.city === M8C.id) {
      if (q.kind === 'city') toast(T('목표는 이 도시의 부두입니다 — 잔교로 나가서 출항하세요.', 'Your goal is this port’s quay — go out to the jetty and set sail.'), 2400);
      else {
        const want = q.roomKind;
        const ok = kind === want || dd.room === want || (want === 'shipyard' && dd.kind === 'ship');
        _goalOk = ok;
        if (!ok) { const nm = m8cGoalKindName(want); toast(T('목표는 ' + nm.ko + '입니다 — 여기가 아닙니다.', 'Your goal is the ' + nm.en + ' — not here.'), 2500); }
      }
    }
  } catch (e) { }
  const key = 'm8c_' + M8C.id + '_' + dd.n;
  if (typeof m8MakeRoom === 'function' && ROOMS[srcKey]) {
    if (typeof M8 !== 'undefined') { M8.p = { ko: M8C.d.ko, en: M8C.d.en, region: M8C.d.region, w: M8C.d.w || 2432 }; M8.id = M8C.id; }
    m8MakeRoom(key, srcKey, kind);
    const R = ROOMS[key];
    if (R) {
      const nm = M8_ROOMNAME[kind] || { ko: '실내', en: 'Interior', label_ko: '대화하기', label_en: 'Talk' };
      R.name = T(M8C.d.ko, M8C.d.en) + ' · ' + T(nm.ko, nm.en);
      R.exit = () => m8cBack();
      M8C.lastDoor = dd;
      if (typeof ROOMST !== 'undefined' && ROOMST[key]) { ROOMST[key].x = R.spawn[0]; ROOMST[key].y = R.spawn[1]; }
      const _e0 = SCENES[key].enter;
      SCENES[key].enter = function () { _e0.call(this); if (typeof bgmFor === 'function') bgmFor(key); };
      /* 1.1.29 (#31) — 목표 NPC 의 방에 들어서면 자동으로 대화(상대 시트)를 연다 */
      if (_goalOk) window.__m8rGoalAuto = key;
      /* 1.1.29 (#43) — 실내 배경이 올 때까지 기다렸다가 페이드(검은 화면 방지) */
      try {
        if (R.bg && typeof window.__whenVoyageReady === 'function') { window.__whenVoyageReady([R.bg], () => { fadeTo(() => SCENES[key].enter()); }); return; }
      } catch (e) { }
      fadeTo(() => SCENES[key].enter());
      return;
    }
  }
  toast(T('아직 문이 닫혀 있습니다', 'The door is still closed'), 1400);
}
function m8cBack() {
  const dd = M8C.lastDoor;
  M8C._enterCool = (M8C.t || 0) + 0.6;
  M8C._path = null; M8C._goto = null; M8C.mv = false;
  if (!dd) { SCENES.m8city.enter({ port: M8C.id }); return; }
  SCENES.m8city.enter({ port: M8C.id, at: [dd.x * M8C.d.w, (dd.ap != null ? dd.ap + 14 : dd.y * M8C.d.h + 40)] });
}

/* ---------------- 1:1 도시 지도 (한 장) ---------------- */
function openM8CityMap() {
  if (typeof openSheet !== 'function') return;
  const d = M8C.d;
  const uri = (typeof ASSETS !== 'undefined' && ASSETS.bg && ASSETS.bg['city_' + M8C.id]) ? ASSETS.bg['city_' + M8C.id] : '';
  const KC = { trade: '#e8ac3a', inn: '#6cb070', ship: '#5c9cd8', guild: '#b680e2', temple: '#3fc7c2', throne: '#d64545', landmark: '#e8685c', bank: '#f5d061', wh: '#c98a3c' };
  const KNAME = { trade: { ko: '교역소', en: 'Trade house' }, inn: { ko: '여관', en: 'Inn' }, ship: { ko: '조선소', en: 'Shipyard' },
    guild: { ko: '상회', en: 'Guild hall' }, temple: { ko: '성전', en: 'Temple' }, throne: { ko: '알현실', en: 'Throne hall' }, landmark: { ko: '명소', en: 'Landmark' },
    bank: { ko: '은행', en: 'Bank' }, wh: { ko: '창고', en: 'Warehouse' } };
  /* 2026-12-23 — 현재 퀘스트 목표 건물(예: 브리스틀 여관)을 핀·목록에 표시 */
  const _qt = (typeof m9QuestTarget === 'function') ? m9QuestTarget() : null;
  const _qk = (_qt && _qt.kind === 'room' && _qt.city === M8C.id) ? _qt.roomKind : null;
  const _isGoal = (dd) => {
    if (!_qk) return false;
    const kk = dd.kind === 'landmark' ? (dd.room || 'temple') : dd.kind;
    return kk === _qk || dd.room === _qk || (_qk === 'shipyard' && dd.kind === 'ship');
  };
  let pins = '';
  let goalDoor = null;
  for (const dd of d.doors) {
    /* 2026-12-18 — 5번 성전·6번 알현실(landmark 포함)에도 1~4번과 다른 색 원형 배지 */
    const kk = dd.kind === 'landmark' ? (dd.room || 'temple') : dd.kind;
    const col = KC[kk] || KC.landmark;
    const goal = _isGoal(dd);
    if (goal) goalDoor = dd;
    /* 1.1.10 — 은행·창고도 다른 건물과 똑같이 번호 핀(dd.n — 예: 부산포 8 은행 · 9 창고). 누르면 실제 길 자동 보행 → 입장 그대로 */
    pins += '<div class="m8cp' + (goal ? ' goal' : '') + '" style="left:' + (dd.x * 100).toFixed(2) + '%;top:' + (dd.y * 100).toFixed(2) + '%;background:' + col + ';' +
      (goal ? 'box-shadow:0 0 0 calc(var(--u)*2.6) #ffe08a, 0 0 calc(var(--u)*12) #ffd980;z-index:3' : '') + '">' + dd.n + (goal ? '<i style="position:absolute;left:50%;top:-90%;transform:translateX(-50%);font-style:normal;font-size:calc(var(--u)*17);line-height:1">🎯</i>' : '') + '</div>';
  }
  /* 1.1.11 — 문 없는 명소 점(.m8cp.sp)이 번호 핀·출항 핀과 겹쳐 숫자를 가리지 않게, 핀에 붙은 점은 지도에서 뺀다
     (부산포 8번 은행 핀 위에 「왜관」 점이 겹치던 문제 — 전 항구 공통) */
  const _mapWU = 584, _mapHU = 584 * 1835 / 2432;   /* .sheet 안 지도 크기(u) = 620u − 좌우 18u */
  const _pinPts = d.doors.map(dd => [dd.x, dd.y, 24]).concat(d.dock ? [[d.dock[0], d.dock[1], 40]] : []);   /* 핀 반지름 15u + 점 7u + 여백 2u (출항 핀은 알약형 40u) */
  for (const sp of (d.spots || [])) {
    let clash = false;
    for (const pp of _pinPts) {
      if (Math.hypot((sp.x - pp[0]) * _mapWU, (sp.y - pp[1]) * _mapHU) < pp[2]) { clash = true; break; }
    }
    if (clash) continue;
    pins += '<div class="m8cp sp" style="left:' + (sp.x * 100).toFixed(2) + '%;top:' + (sp.y * 100).toFixed(2) + '%"></div>';
  }
  /* 2026-12-26(1.0.6) — 지도에 「출항」 잔교 핀 (누르면 자동 보행으로 잔교까지 걷는다) */
  if (d.dock) {
    pins += '<div class="m8cp dock" id="m8cdockpin" style="left:' + (d.dock[0] * 100).toFixed(2) + '%;top:' + (d.dock[1] * 100).toFixed(2) + '%">⚓ <span>' + T('출항', 'Sail') + '</span></div>';
  }
  pins += '<div class="m8cp me" style="left:' + (M8C.px / d.w * 100).toFixed(2) + '%;top:' + (M8C.py / d.h * 100).toFixed(2) + '%"></div>';
  /* 2026-12-23 — Z1·Z2 같은 개발용 구역 코드는 숨기고 실제 구역명만 */
  const zones = (d.zones || []).map(z => '<div class="m8cz" style="left:' + (z.rect[0] * 100).toFixed(1) + '%;top:' + (z.rect[1] * 100).toFixed(1) +
    '%;width:' + ((z.rect[2] - z.rect[0]) * 100).toFixed(1) + '%;height:' + ((z.rect[3] - z.rect[1]) * 100).toFixed(1) + '%"><span>' + T(z.ko, z.en) + '</span></div>').join('');
  const indoor = (typeof isIndoorMode === 'function') && isIndoorMode();
  /* 건물 목록 — 목표 건물을 🎯 로 표시, 누르면 문 앞까지 자동 이동 */
  let listHtml = '<div id="m8cgoalnote" style="margin-top:calc(var(--u)*6);font-size:calc(var(--u)*17);color:#ffe08a">' +
    (goalDoor ? T('🎯 목표: ' + T((KNAME[goalDoor.kind === 'landmark' ? (goalDoor.room || 'temple') : goalDoor.kind] || KNAME.landmark).ko, (KNAME[goalDoor.kind === 'landmark' ? (goalDoor.room || 'temple') : goalDoor.kind] || KNAME.landmark).en), '🎯 Goal: ' + (KNAME[goalDoor.kind === 'landmark' ? (goalDoor.room || 'temple') : goalDoor.kind] || KNAME.landmark).en)
      : (function () {
        /* 1.1.29 (#15) — 목표가 다른 도시에 있으면 «먼저 출항해 그 도시로 가라»를 넣는다 */
        try {
          const _q = m8cQuestHere();
          if (_q && _q.city && _q.city !== M8C.id) {
            const _cp = (SEA.ports || []).find(x => x.id === _q.city);
            const _cn = _cp ? T(_cp.name, _cp.en || _cp.name) : _q.city;
            const _jj = (typeof roJosa === 'function') ? roJosa(_cn) : '로';
            if (_q.kind === 'city') return T('🎯 목표는 ' + _cn + ' — 먼저 출항해 ' + _cn + _jj + ' 가라.', '🎯 Goal: ' + _cn + ' — set sail for ' + _cn + ' first.');
            const _bn = m8cGoalKindName(_q.roomKind);
            return T('🎯 목표는 ' + _cn + '의 ' + _bn.ko + ' — 먼저 출항해 ' + _cn + _jj + ' 가라.', '🎯 Goal: the ' + _bn.en + ' in ' + _cn + ' — set sail for ' + _cn + ' first.');
          }
        } catch (e) { }
        return T('지금 이 도시에 방문할 목표 건물은 없습니다.', 'No quest building in this city right now.');
      })()) + '</div>' +
    '<div id="m8cdoorlist" style="display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*5);margin-top:calc(var(--u)*5)">';
  d.doors.forEach((dd, i) => {
    const kk = dd.kind === 'landmark' ? (dd.room || 'temple') : dd.kind;
    const nm = KNAME[kk] || KNAME.landmark;
    const goal = _isGoal(dd);
    /* 1.1.10 — 목록 라벨도 번호 체계 그대로: N. 은행 · M. 창고 (이모지 폐지) */
    listHtml += '<button type="button" data-m8door="' + i + '" style="text-align:left;padding:calc(var(--u)*6) calc(var(--u)*8);border-radius:calc(var(--u)*7);border:calc(var(--u)*1.4) solid ' + (goal ? '#ffe08a' : 'rgba(201,163,83,.55)') + ';background:' + (goal ? 'rgba(90,61,20,.9)' : 'rgba(20,18,12,.6)') + ';color:#ffe8b6;font-family:Hahmlet,serif;font-weight:700;font-size:calc(var(--u)*17);cursor:pointer">' +
      (goal ? '🎯 ' : '') + dd.n + '. ' + T(nm.ko, nm.en) + '</button>';
  });
  listHtml += '</div>';
  if (d.dock) {
    listHtml += '<button type="button" data-m8dock="1" style="width:100%;text-align:left;margin-top:calc(var(--u)*5);padding:calc(var(--u)*7) calc(var(--u)*9);border-radius:calc(var(--u)*7);border:calc(var(--u)*1.4) solid rgba(120,210,205,.75);background:rgba(18,54,58,.72);color:#d8fbf6;font-family:Hahmlet,serif;font-weight:700;font-size:calc(var(--u)*17);cursor:pointer">⚓ ' + T('출항하기', 'Set sail') + '</button>';
  }
  const h = '<div class="m8cmap">' +
    (uri ? '<img class="m8cimg" src="' + uri + '" alt="">' : '<div class="m8cimg" style="background:#0c1727"></div>') +
    zones + pins + '</div>' +
    (indoor ? '<div class="indoor-note">🏠 ' + T('실내에서는 지도로 이동할 수 없습니다 — 「나가기」로 나간 뒤 다시 고르세요. (핀은 비활성)', 'Indoors, the map cannot walk you there — tap “Leave”, then pick a destination. (Pins disabled)') + '</div>' : '') +
    listHtml +
    '<div class="trnote">' + (indoor ? T('지금 실내입니다. 지도는 참고용입니다.', 'You are indoors. This chart is for reference only.') :
      T('1:1 도시 지도 — 번호 핀 = 건물 문 · ⚓ = 출항 · ⦿ = 나의 위치 · 🎯 금빛 핀 = 퀘스트 목표. 핀·목록을 누르면 바로 들어갑니다.',
      'City 1:1 chart — numbered pins are doors · ⚓ = sail · ⦿ you · 🎯 gold pin = quest goal. Tap a pin or list item to enter at once.')) + '</div>';
  const btns = [[T('닫기', 'Close'), closeSheet, 'ghost']];
  if (indoor) btns.unshift([T('🚪 나가기', '🚪 Leave'), () => { closeSheet(); if (typeof indoorExitNow === 'function') indoorExitNow(); }, 'primary']);
  openSheet(T(M8C.d.ko + ' 도시 지도', M8C.d.en + ' City Chart'), h, btns);
  setTimeout(() => {
    const sheet = document.querySelector('#modal .sheet');
    if (!sheet) return;
    const walkDoor = (dd) => {
      if (indoor) { try { toast(T('실내에서는 지도로 이동할 수 없습니다 — 「나가기」를 누르세요', 'Indoors: the map cannot walk you — tap “Leave” first'), 2000); } catch (e) { } return; }
      /* 1.1.29 (#32) — 건물 버튼·핀은 즉시 입장한다(걸어가는 것을 강제하지 않는다 — 걷기는 분위기용) */
      closeSheet();
      const _kk = dd.kind === 'landmark' ? (dd.room || 'temple') : dd.kind;
      const _nm = KNAME[_kk] || KNAME.landmark;
      try { toast(T('「' + T(_nm.ko, _nm.en) + '」로 들어갑니다', 'Entering the ' + _nm.en), 1400); } catch (e) { }
      M8C.px = dd.x * d.w; M8C.py = (dd.ap != null ? dd.ap : dd.y * d.h + 34);
      m8cEnterDoor(dd);
    };
    const els = sheet.querySelectorAll('.m8cp:not(.sp):not(.me)');
    els.forEach((el, i) => {
      if (indoor) el.classList.add('dis');
      el.addEventListener('click', () => { const dd = d.doors[i]; if (dd) walkDoor(dd); });
    });
    sheet.querySelectorAll('[data-m8door]').forEach((el) => {
      el.addEventListener('click', () => { const dd = d.doors[+el.getAttribute('data-m8door')]; if (dd) walkDoor(dd); });
    });
    const walkDock = () => {
      if (!d.dock) return;
      if (indoor) { try { toast(T('실내에서는 지도로 이동할 수 없습니다 — 「나가기」를 누르세요', 'Indoors: the map cannot walk you — tap “Leave” first'), 2000); } catch (e) { } return; }
      closeSheet();
      try { toast(T('⚓ 출항 준비', 'Ready to sail'), 1300); } catch (e) { }
      M8C.px = d.dock[0] * d.w; M8C.py = d.dock[1] * d.h;
      try { openDepart(); } catch (e) { }
    };
    const dp = sheet.querySelector('#m8cdockpin');
    if (dp) { if (indoor) dp.classList.add('dis'); dp.addEventListener('click', walkDock); }
    sheet.querySelectorAll('[data-m8dock]').forEach((el) => { if (indoor) el.classList.add('dis'); el.addEventListener('click', walkDock); });
  }, 80);
}

/* --- 보행 그리드(24px 셀) + BFS 경로 — rect 가 끊겨도 길을 찾아 간다 --- */
/* 2026-12-18 — 24px 격자는 좁은 다리(6~9px)를 건너지 못해 조선소·길드로 길찾기가 끊겼다. 12px 로. */
const M8C_GRID_CELL = 12;
function m8cBuildGrid() {
  const d = M8C.d;
  const cols = Math.ceil(d.w / M8C_GRID_CELL), rows = Math.ceil(d.h / M8C_GRID_CELL);
  const g = new Uint8Array(cols * rows);
  /* 2026-12-22 — 격자 통행 판정을 "실제로 걸을 수 있는가(m8cCanWalk 중심점)"와 똑같이 맞춘다.
     예전에는 3×3 마스크 중 하나만 열려 있어도 길로 잡아, 실제 몸(±1px)이 못 지나는 칸을 지나는
     경로가 나와 구역 경계에서 자동 이동이 멈췄다(리스본 성전·알현실 핀). */
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const cx = (c + .5) * M8C_GRID_CELL, cy = (r + .5) * M8C_GRID_CELL;
    if (cx < 10 || cy < 10 || cx > d.w - 10 || cy > d.h - 10) continue;
    /* 2026-12-23 — 몸통 반경 포함한 실제 통행 판정(m8cFree)으로 칸을 연다: 지붕 처마·담장·기둥 옆
       1~2px 띠 위로 경로가 올라가던 것 차단 */
    if (m8cCanWalk(cx, cy, 1) && m8cFree(cx, cy)) g[r * cols + c] = 1;
  }
  M8C.grid = { g: g, cols: cols, rows: rows };
}
function m8cCellOf(x, y) {
  const G = M8C.grid;
  return { c: clamp(Math.floor(x / M8C_GRID_CELL), 0, G.cols - 1), r: clamp(Math.floor(y / M8C_GRID_CELL), 0, G.rows - 1) };
}
function m8cNearestCell(c, r) {
  const G = M8C.grid;
  if (G.g[r * G.cols + c]) return { c: c, r: r };
  for (let rad = 1; rad <= 8; rad++) {
    for (let dr = -rad; dr <= rad; dr++) for (let dc = -rad; dc <= rad; dc++) {
      if (Math.max(Math.abs(dr), Math.abs(dc)) !== rad) continue;
      const rr = r + dr, cc = c + dc;
      if (rr < 0 || cc < 0 || rr >= G.rows || cc >= G.cols) continue;
      if (G.g[rr * G.cols + cc]) return { c: cc, r: rr };
    }
  }
  return null;
}
/* 이웃 칸 사이가 실제로 뚫려 있는지 — 12px 격자 두 칸 중심 사이를 4점으로 검사.
   벽 1~2칸(3~6px)은 격자에 보이지 않아, 이 검사 없이는 벽을 가로지르는 길이 나온다. */
function m8cCellEdge(c1, r1, c2, r2) {
  /* 이웃 칸 중심 사이를 5점으로 검사 — 실제 걷기 판정(m8cCanWalk 중심점)과 같은 기준 */
  const x1 = (c1 + .5) * M8C_GRID_CELL, y1 = (r1 + .5) * M8C_GRID_CELL;
  const x2 = (c2 + .5) * M8C_GRID_CELL, y2 = (r2 + .5) * M8C_GRID_CELL;
  for (const t of [0.2, 0.4, 0.5, 0.6, 0.8]) {
    const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
    if (!m8cCanWalk(x, y, 1) || !m8cFree(x, y)) return false;
  }
  return true;
}
function m8cBFS(sc, sr, tc, tr) {
  const G = M8C.grid;
  if (!G.g[tr * G.cols + tc] || !G.g[sr * G.cols + sc]) return null;
  const prev = new Int32Array(G.cols * G.rows).fill(-1);
  const q = [sr * G.cols + sc]; prev[q[0]] = q[0];
  const goal = tr * G.cols + tc;
  let head = 0;
  while (head < q.length) {
    const cur = q[head++];
    if (cur === goal) break;
    const c = cur % G.cols, r = (cur / G.cols) | 0;
    for (const [dc, dr] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const cc = c + dc, rr = r + dr;
      if (cc < 0 || rr < 0 || cc >= G.cols || rr >= G.rows) continue;
      const ni = rr * G.cols + cc;
      if (!G.g[ni] || prev[ni] !== -1) continue;
      if (!m8cCellEdge(c, r, cc, rr)) continue;
      prev[ni] = cur; q.push(ni);
    }
  }
  if (prev[goal] === -1) return null;
  const path = [];
  let cur = goal;
  while (cur !== sr * G.cols + sc) { path.push(cur); cur = prev[cur]; }
  path.reverse();
  return path.map(i => ({ x: (i % G.cols + .5) * M8C_GRID_CELL, y: (((i / G.cols) | 0) + .5) * M8C_GRID_CELL }));
}
/* =========================================================================
   1.1.29 (#1) — 목표 문까지 '실제 길' 경로·방향·걸음 수
   직선거리가 아니라 격자 BFS(걸을 수 있는 칸만) 경로 길이를 쓴다.
   ========================================================================= */
function m8cQuestDoor() {
  try {
    const q = (typeof m9PendingTarget === 'function') ? m9PendingTarget() : null;
    if (!q || q.kind !== 'room' || q.city !== M8C.id || !M8C.d) return null;
    for (const dd of (M8C.d.doors || [])) {
      if (dd.kind === q.roomKind || dd.room === q.roomKind || (q.roomKind === 'shipyard' && dd.kind === 'ship')) return dd;
    }
  } catch (e) { }
  return null;
}
function m8cDoorGoalXY(dd) { return [dd.x * M8C.d.w, (dd.ap != null ? dd.ap : dd.y * M8C.d.h + 26)]; }
function m8cRouteTo(tx, ty) {
  if (!M8C.grid) m8cBuildGrid();
  const G = M8C.grid; if (!G) return null;
  const t = m8cCellOf(tx, ty), s = m8cCellOf(M8C.px, M8C.py);
  const nt = m8cNearestCell(t.c, t.r), ns = m8cNearestCell(s.c, s.r);
  if (!nt || !ns) return null;
  let path = m8cBFS(ns.c, ns.r, nt.c, nt.r);
  if (!path && M8C.d && !M8C.d._connected) {
    try { if (m8cFixWalkRetry(M8C.d)) { M8C.d._connected = 1; m8cBuildGrid(); } } catch (e) { }
    const ns2 = m8cNearestCell(m8cCellOf(M8C.px, M8C.py).c, m8cCellOf(M8C.px, M8C.py).r);
    const nt2 = m8cNearestCell(m8cCellOf(tx, ty).c, m8cCellOf(tx, ty).r);
    if (ns2 && nt2) path = m8cBFS(ns2.c, ns2.r, nt2.c, nt2.r);
  }
  if (!path) return null;
  const pts = path.slice();
  const ex = (nt.c + .5) * M8C_GRID_CELL, ey = (nt.r + .5) * M8C_GRID_CELL;
  let len = Math.hypot(M8C.px - pts[0].x, M8C.py - pts[0].y);
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  len += Math.hypot(tx - ex, ty - ey);
  pts.push({ x: tx, y: ty });
  return { len: len, pts: pts };
}
/* 경로를 따라 lookahead(px) 앞의 점 — 배지 화살표가 '지금 걸어야 할 방향'을 가리킨다 */
function m8cRouteLook(rt, look) {
  if (!rt || !rt.pts || !rt.pts.length) return null;
  let acc = 0, px = M8C.px, py = M8C.py;
  for (const pt of rt.pts) {
    const seg = Math.hypot(pt.x - px, pt.y - py);
    if (seg > 0.5 && acc + seg >= look) { const k = (look - acc) / seg; return { x: px + (pt.x - px) * k, y: py + (pt.y - py) * k }; }
    acc += seg; px = pt.x; py = pt.y;
  }
  return rt.pts[rt.pts.length - 1];
}
/* 1.1.29 (#1) — 목표 건물까지의 금빛 점선 경로와 '!' 표식 (화면 밖이면 가장자리 유도 화살표) */
function m8cDrawQuestPath(band) {
  const dd = m8cQuestDoor(); if (!dd) return;
  const g = m8cDoorGoalXY(dd);
  const rt = m8cRouteTo(g[0], g[1]); if (!rt || rt.len < 6) return;
  const t = (M8C.t || 0);
  ctx.save();
  /* 경로 위 발자국 점 — 플레이어 발끝에서 시작, 약간 굵은 점이 흐르며 방향을 보인다 */
  let acc = 0, px = M8C.px, py = M8C.py;
  const total = Math.max(1, rt.len);
  for (let i = 0; i < rt.pts.length; i++) {
    const pt = rt.pts[i];
    const seg = Math.hypot(pt.x - px, pt.y - py); acc += seg;
    const sx = pt.x - M8C.camx, sy = pt.y - M8C.camy + band.top;
    if (sx > -24 && sx < CW + 24 && sy > band.top - 20 && sy < band.top + band.h + 24 && acc > 18) {
      const fadeEnd = Math.min(1, acc / 60);
      const flow = .45 + .35 * Math.sin(t * 4.2 - acc * 0.06);
      /* 획을 줄여 가는 연결선 */
      if (i > 0 && acc > 20) {
        const qx = px - M8C.camx, qy = py - M8C.camy + band.top;
        ctx.strokeStyle = 'rgba(255,214,110,' + (.30 * fadeEnd).toFixed(3) + ')';
        ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(sx, sy); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,226,150,' + ((0.50 + flow * .45) * fadeEnd).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(sx, sy, (i % 3 === 0) ? 4.6 : 3.2, 0, TAU); ctx.fill();
    }
    px = pt.x; py = pt.y;
    if (acc > total) break;
  }
  /* 진행 방향 화살촉 — 플레이어 앞 40px 지점에 세워 두어 시선을 따라가게 */
  const lk = m8cRouteLook(rt, 46);
  if (lk) {
    const ax = lk.x - M8C.camx, ay = lk.y - M8C.camy + band.top;
    const ang = Math.atan2(lk.y - M8C.py, lk.x - M8C.px);
    const bob = Math.sin(t * 5) * 3;
    ctx.save();
    ctx.translate(ax + Math.cos(ang) * bob, ay + Math.sin(ang) * bob);
    ctx.rotate(ang);
    ctx.fillStyle = 'rgba(255,236,170,.92)';
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-6, 10); ctx.lineTo(-1, 0); ctx.lineTo(-6, -10); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  /* 목표 건물이 화면 밖이면 화면 가장자리에 '!' 와 방향 화살표 */
  const gsx = g[0] - M8C.camx, gsy = g[1] - M8C.camy + band.top;
  const inX = gsx > 10 && gsx < CW - 10, inY = gsy > band.top + 6 && gsy < band.top + band.h - 6;
  if (!(inX && inY)) {
    const cx = CW / 2, cy = band.top + band.h / 2;
    const ang = Math.atan2(gsy - cy, gsx - cx);
    const rx = (CW / 2 - 30) / Math.max(0.001, Math.abs(Math.cos(ang))), ry = (band.h / 2 - 30) / Math.max(0.001, Math.abs(Math.sin(ang)));
    const rr = Math.min(rx, ry);
    const ex = cx + Math.cos(ang) * rr, ey = cy + Math.sin(ang) * rr;
    ctx.save();
    ctx.translate(ex, ey);
    ctx.fillStyle = 'rgba(10,16,30,.58)'; ctx.strokeStyle = 'rgba(255,224,138,.82)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(-17, -17, 34, 34, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,230,171,.94)'; ctx.font = '900 24px "Hahmlet",serif'; ctx.textAlign = 'center';
    ctx.fillText('!', 0, 9);
    ctx.textAlign = 'left';
    ctx.rotate(ang);
    ctx.fillStyle = 'rgba(255,236,170,.9)';
    ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(24, 9); ctx.lineTo(28, 0); ctx.lineTo(24, -9); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
/* 1.1.29 (#2) — 마을 보행로를 탭하면 그 길로 자동 보행한다(지도 핀과 같은 격자 길찾기).
   길(보행칸) 위를 누른 것이 아니면 건물·물·장식 위 탭으로 보고 무시한다. */
function m8cTapWalk(lx, ly) {
  const d = M8C.d; if (!d || S.mode !== 'm8city') return false;
  try { if (document.querySelector('.modal:not(.hidden)') || document.querySelector('#dlg:not(.hidden)')) return false; } catch (e) { }
  const band = (typeof m8Band === 'function') ? m8Band() : { top: 215, h: CH - 215 - 286 };
  if (ly < band.top + 2 || ly > band.top + band.h - 2) return false;   /* 상단 HUD·하단 조타대 무시 */
  const wx = lx + M8C.camx, wy = (ly - band.top) + M8C.camy;
  if (wx < 4 || wy < 4 || wx > d.w - 4 || wy > d.h - 4) return false;
  if (!M8C.grid) m8cBuildGrid();
  /* 탭한 자리가 보행칸이면 그대로, 빗나갔으면 22px 안의 가장 가까운 보행칸으로 */
  let tx = wx, ty = wy;
  if (!m8cFree(wx, wy)) {
    let best = null, bd = 1e9;
    for (let r = 4; r <= 22; r += 3) {
      for (let a = 0; a < 16; a++) {
        const th = a * TAU / 16, x = wx + Math.cos(th) * r, y = wy + Math.sin(th) * r;
        if (x < 4 || y < 4 || x > d.w - 4 || y > d.h - 4) continue;
        if (!m8cFree(x, y)) continue;
        const dd = Math.hypot(x - wx, y - wy);
        if (dd < bd) { bd = dd; best = [x, y]; }
      }
      if (best) break;
    }
    if (!best) return false;                    /* 길이 아닌 곳(건물·물·장식) 탭 — 무시 */
    tx = best[0]; ty = best[1];
  }
  /* 걸음 목표를 꼭 눈금 한가운데가 아니어도 탭한 자리 그대로 보행 */
  m8cWalkTo(tx, ty, null);
  if (!M8C._path) return false;
  return true;
}
function m8cWalkTo(tx, ty, done) {
  if (!M8C.grid) m8cBuildGrid();
  let t = m8cCellOf(tx, ty);
  const nt = m8cNearestCell(t.c, t.r);
  if (!nt) {
    toast(T('그곳까지 자동으로 갈 길이 없습니다 — 조타륜·방향키로 직접 걸어가세요', 'No auto-walk route there — walk with the D-pad.'), 2200);
    return;
  }
  tx = (nt.c + .5) * M8C_GRID_CELL; ty = (nt.r + .5) * M8C_GRID_CELL;
  const s = m8cCellOf(M8C.px, M8C.py);
  const ns = m8cNearestCell(s.c, s.r);
  if (!ns) {
    toast(T('지금 자리에서 길을 찾지 못했습니다 — 조타륜·방향키로 직접 걸어가세요', 'Cannot find a path from here — walk with the D-pad.'), 2200);
    return;
  }
  let path = m8cBFS(ns.c, ns.r, nt.c, nt.r);
  /* 2026-12-24(7차) — 도시에 막 들어와 배경 그림이 아직 안 올라와 보행로 연결(m8cFixWalkRetry)이 끝나기 전에
     지도를 눌러도 길을 찾도록, 실패하면 그 자리에서 연결을 한 번 다시 시도하고 재탐색한다 */
  if (!path && M8C.d && !M8C.d._connected) {
    try { if (m8cFixWalkRetry(M8C.d)) { M8C.d._connected = 1; m8cBuildGrid(); } } catch (e) { }
    const s2 = m8cCellOf(M8C.px, M8C.py), ns2 = m8cNearestCell(s2.c, s2.r), nt2 = m8cNearestCell(t.c, t.r);
    if (ns2 && nt2) path = m8cBFS(ns2.c, ns2.r, nt2.c, nt2.r);
  }
  if (!path) {
    toast(T('길이 막혀 자동으로 갈 수 없습니다 — 조타륜·방향키로 직접 걸어가세요', 'The way is blocked — auto-walk cannot get there. Walk with the D-pad.'), 2400);
    return;
  }
  path.push({ x: tx, y: ty });
  M8C._path = path; M8C._pi = 0; M8C._goto = { x: tx, y: ty, done: done || null };
  M8C._stallT = 0; M8C._bestD = 1e9;
}

function m8cAutoSlide(nx, ny) {
  /* 자동 이동 전용 미끄러짐 — 몸통 판정(m8cFree)을 통과하는 좌표만 돌려준다. 막히면 null */
  const px = M8C.px, py = M8C.py;
  if (m8cFree(nx, py) && (m8cFree(px, py))) return [nx, py];
  if (m8cFree(px, ny) && (m8cFree(px, py))) return [px, ny];
  const dx = nx - px, dy = ny - py;
  for (let k = 1; k <= 5; k++) {
    if (Math.abs(dy) >= Math.abs(dx)) {
      if (m8cFree(nx, py - k)) return [nx, py - k];
      if (m8cFree(nx, py + k)) return [nx, py + k];
    } else {
      if (m8cFree(px - k, ny)) return [px - k, ny];
      if (m8cFree(px + k, ny)) return [px + k, ny];
    }
  }
  return null;
}
function m8cTickWalk(dt) {
  if (!M8C._path || !M8C._goto) return false;
  /* 1.1.14 — 수동 보행이 몸통 판정이 걸리는 자리(문 앞·광장 가장자리)에 선 채로 지도를 누르면 자동 보행이
     시작부터 갇히던 것: 먼저 몸이 들어갈 수 있는 가장 가까운 자리로 빠져나와 길을 잇는다. */
  if (!m8cFree(M8C.px, M8C.py)) {
    const esc0 = m8cEscapeSpot(M8C.px, M8C.py);
    if (esc0) { M8C.px = esc0[0]; M8C.py = esc0[1]; }
  }
  const spd = 232 * dt * (M8C._speedMul || 1);
  let guard = 0;
  while (guard++ < 8) {
    if (M8C._pi >= M8C._path.length) {
      const g = M8C._goto; M8C._path = null;
      const dist = Math.hypot(g.x - M8C.px, g.y - M8C.py);
      if (dist > 14 && (M8C._retry || 0) < 2) {
        /* 경로가 끊겨 목표에 못 미치면 현재 위치에서 다시 길을 찾는다 */
        M8C._retry = (M8C._retry || 0) + 1;
        M8C._goto = null;
        m8cWalkTo(g.x, g.y, g.done);
        return false;
      }
      M8C._retry = 0; M8C._goto = null; M8C.mv = false;
      if (dist > 14) {
        /* 도착하지 못했으면 입장 콜백을 부르지 않고 이유 + 수동 이동 안내를 띄운다 */
        toast(T('길이 막혀 자동 이동을 멈췄습니다 — 조타륜·방향키로 직접 걸어가세요', 'The way is blocked — auto-walk stopped. Walk the rest with the D-pad.'), 2400);
        return false;
      }
      if (g.done) g.done();
      return false;
    }
    const wp = M8C._path[M8C._pi];
    const dx = wp.x - M8C.px, dy = wp.y - M8C.py;
    const dist = Math.hypot(dx, dy);
    if (dist < 4.5) { M8C._pi++; M8C._stallT = 0; M8C._bestD = 1e9; continue; }
    const step = Math.max(Math.min(spd, dist), Math.min(1.6, dist));
    const nx = M8C.px + dx / dist * step, ny = M8C.py + dy / dist * step;
    const px0 = M8C.px, py0 = M8C.py;
    let moved = false;
    /* 2026-12-23 — 자동 이동은 몸통 판정(m8cFree)만 통과한다: 벽·지붕 가장자리를 몸통으로 뚫는
       ‘중심점 통과’ fallback 을 쓰지 않는다. 막히면 옆으로 미끄러지거나 경로를 다시 찾는다. */
    const okMid = m8cFree(nx, ny) && m8cFree((px0 + nx) / 2, (py0 + ny) / 2) && m8cFree((px0 + nx) / 2, py0) && m8cFree(px0, (py0 + ny) / 2);
    if (okMid) { M8C.px = nx; M8C.py = ny; moved = true; }
    else {
      const r = m8cAutoSlide(nx, ny);
      if (r) { M8C.px = r[0]; M8C.py = r[1]; moved = true; }
    }
    if (moved) {
      const nd = Math.hypot(wp.x - M8C.px, wp.y - M8C.py);
      if (nd < (M8C._bestD == null ? 1e9 : M8C._bestD) - 0.25) { M8C._bestD = nd; M8C._stallT = 0; }
      else {
        /* 2026-12-22 — 같은 웨이포인트에서 제자리를 맴돌면(진행 없음) 잠시 뒤 다음 칸으로 넘어간다 */
        M8C._stallT = (M8C._stallT || 0) + dt;
        if (M8C._stallT > 0.35) { M8C._stallT = 0; M8C._bestD = 1e9; M8C._pi++; continue; }
      }
      if (Math.abs(dx) > Math.abs(dy)) M8C.dir = dx > 0 ? 'right' : 'left';
      else M8C.dir = dy > 0 ? 'down' : 'up';
      M8C.mv = true; M8C.walkT += dt * 9;
      M8C.bob = Math.abs(Math.sin(M8C.walkT)) * -1.6;
      if (typeof stepSfx === 'function') stepSfx();
      return true;
    }
    /* 한 걸음도 못 나갔다 — 0.4초 이상 막히면 다음 칸으로 넘어가 본다 */
    M8C._stallT = (M8C._stallT || 0) + dt;
    if (M8C._stallT > 0.4) { M8C._stallT = 0; M8C._bestD = 1e9; M8C._pi++; continue; }
    return false;
  }
  return true;
}

/* ---------------- 장면 ---------------- */
SCENES.m8city = {
  enter(opts) {
    opts = opts || {};
    const pid = opts.port || M8C.id || 'venice';
    const d = (typeof M8CITY_DATA !== 'undefined') ? M8CITY_DATA[pid] : null;
    if (!d) { SCENES.m8port.enter(opts); return; }
    if (M8C.id !== pid || M8C.d !== d) {
      M8C.id = pid; M8C.d = d;
      M8C.px = d.spawn[0] * d.w; M8C.py = d.spawn[1] * d.h;
      M8C.npcs = (typeof m8cBuildWalkers === 'function') ? m8cBuildWalkers(d) : [];
      M8C.dir = 'down'; M8C.bob = 0; M8C.mv = false; M8C.walkT = 0; M8C._goto = null; M8C._path = null; M8C._retry = 0; M8C.near = null;
      M8C.zone = ''; M8C.banner = null;
      m8cFixWalk(d);
      m8cFixDoors(d);
      m8cBuildGrid();
      if (typeof m8cBuildWalkers === 'function') M8C.npcs = m8cBuildWalkers(d);
    }
    if (opts.at) { M8C.px = opts.at[0]; M8C.py = opts.at[1]; }
    if (typeof warm === 'function') warm(['bg.city_' + pid]);
    if (typeof m8rrBuild === 'function') { try { m8rrBuild(); } catch (e) { } }
    S.mode = 'm8city';
    const ttl = $('#title'); if (ttl) ttl.classList.add('hidden');
    uiMode('port');
    $('#hud').classList.remove('slim');
    $('#autobanner').classList.remove('show');
    syncHUD(); closeDialog();
    setActs([
      { id: 'act', kind: 'act', label: '대화하기', svg: SVG_TALK, fn: m8cInteract },
      { id: 'map', kind: 'chip', label: '지도', icon: 'chart', fn: openM8CityMap },
      { id: 'menu', kind: 'chip', label: '메뉴', icon: 'chest', fn: openMenu },
      { id: 'trade', kind: 'chip', label: T('교역소', 'Trade'), icon: 'coin', fn: () => {
          const dd = M8C.d.doors.find(x => x.kind === 'trade');
          if (dd) { M8C.px = dd.x * M8C.d.w; M8C.py = dd.y * M8C.d.h + 40; m8cEnterDoor(dd); }
        } },
      { id: 'supply', kind: 'chip', label: T('보급·수리', 'Supply·Repair'), icon: 'meat', fn: () => { if (typeof openSupplyRepairSheet === 'function') openSupplyRepairSheet(); } },
      { id: 'sail', kind: 'chip', label: T('출항', 'Set sail'), icon: 'compass', fn: openDepart }
    ]);
    if (typeof bgmFor === 'function') bgmFor('m8city');
    if (typeof m6OnArrive === 'function') { try { m6OnArrive(pid); } catch (e) { } }
    if (!S.flags['m8c_' + pid]) {
      S.flags['m8c_' + pid] = 1;
      toast(T(d.ko + ' — 큰길을 따라 걸어 보세요', d.en + ' — walk the main streets'), 2600);
    }
    m8cCam();
  },
  tick(dt) {
    const d = M8C.d; if (!d) return;
    /* 도시 아트가 늦게 도착하면 그때 한 번 거리 인식 연결을 다시 시도한다 */
    if (!d._doorsFixed) {
      const im3 = (typeof IMG !== 'undefined') ? IMG['bg.city_' + M8C.id] : null;
      if (im3 && im3.naturalWidth) {
        try { if (m8cFixDoors(d)) { M8C.npcs = (typeof m8cBuildWalkers === 'function') ? m8cBuildWalkers(d) : []; } } catch (e) { }
      }
    }
    if (!d._connected) {
      const im2 = (typeof IMG !== 'undefined') ? IMG['bg.city_' + M8C.id] : null;
      if (im2 && im2.naturalWidth) {
        try {
          if (m8cFixWalkRetry(d)) { d._connected = 1; m8cBuildGrid(); }
        } catch (e) { }
      }
    }
    M8C.t += dt;
    if (typeof advanceTime === 'function') advanceTime(dt * 1.6);
    if (typeof m8cTickWalkers === 'function') m8cTickWalkers(dt);
    let moving = m8cTickWalk(dt);
    /* 2026-12-26(1.0.6) — 자동 보행 중 방향키를 누르면 즉시 수동 조작으로 전환 */
    if (moving && M8C._path && (IN.right || IN.left || IN.up || IN.down)) { M8C._path = null; M8C._goto = null; M8C._retry = 0; M8C.mv = false; moving = false; }
    if (!moving) {
      const dx = (IN.right - IN.left), dy = (IN.down - IN.up);
      if (dx && dy) { /* 대각선 */
        const spd = 232 * dt * .7071 * (M8C._speed || 1);
        const r = m8cMoveStep(dx * spd, dy * spd);
        M8C.px = r[0]; M8C.py = r[1];
        M8C.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        M8C.mv = true; M8C.walkT += dt * 9; M8C.bob = Math.abs(Math.sin(M8C.walkT)) * -1.6;
      } else if (dx || dy) {
        const spd = 232 * dt * (M8C._speed || 1);
        const nx = dx * spd, ny = dy * spd;
        const r = m8cMoveStep(nx, ny);
        M8C.px = r[0]; M8C.py = r[1];
        if (dx) M8C.dir = dx > 0 ? 'right' : 'left';
        if (dy) M8C.dir = dy > 0 ? 'down' : 'up';
        M8C.mv = true; M8C.walkT += dt * 9; M8C.bob = Math.abs(Math.sin(M8C.walkT)) * -1.6;
      } else { M8C.mv = false; M8C.bob *= .9; }
      if (M8C.mv && typeof stepSfx === 'function') stepSfx();
    }
    const n = m8cNear();
    M8C.near = n;
    /* 문 정면 앞에서 ▲ → 입장 (2026-12-18) — ▲를 누른 채 걸어와도 문 앞 발판에 닿으면 반드시 들어간다.
       (예전 _upGhost 는 접근 중 계속 누르고 있으면 입장을 막아 중소항에서 ▲가 안 먹었다) */
    if (n && (n.type === 'door' || n.type === 'dock')) {
      /* 2026-12-23(4차) — 지도 핀 자동 이동 중에는 길가의 다른 문·부두를 밟아도 열지 않는다(도착한 목적지만 입장) */
      if (M8C._path) { /* auto-walking: no interaction */ }
      else if (IN.up && M8C.t > (M8C._enterCool || 0)) {
        M8C._enterCool = M8C.t + 0.45; M8C._upGhost = true;
        try { if (n.type === 'door') m8cEnterDoor(n.d); else openDepart(); } catch (e) { }
        return;
      }
      if (!IN.up) M8C._upGhost = false;
    } else { M8C._upGhost = !!IN.up; }
    const lbl = n ? (n.type === 'door' ? T('입장', 'Enter') : (n.type === 'dock' ? T('출항', 'Set sail') : (n.type === 'spot' ? T('살펴보기', 'Look') : T('대화하기', 'Talk')))) : '대화하기';
    if (M8C._lbl !== lbl) { M8C._lbl = lbl; if (typeof setActLabel === 'function') setActLabel('act', lbl); }
    if (typeof setActDisabled === 'function') setActDisabled('act', !n);
    /* 구역 배너 */
    const z = (d.zones || []).find(z => M8C.px >= z.rect[0] * d.w && M8C.px <= z.rect[2] * d.w && M8C.py >= z.rect[1] * d.h && M8C.py <= z.rect[3] * d.h);
    if (z && M8C.zone !== z.id) { M8C.zone = z.id; M8C.banner = { z: z, t: 0 }; }
    if (M8C.banner) { M8C.banner.t += dt; if (M8C.banner.t > 2.6) M8C.banner = null; }
    m8cCam();
  },
  draw() { m8cDraw(); }
};

/* 1.0.6 — 컷씬 동안에는 도시 그림을 화면 전체에 꽉 채운다(컷씬 배경이 빈 남색 벽으로 비지 않게) */
function m8cCutView() {
  try { const el = document.getElementById('m9c'); return !!(el && el.classList.contains('on') && !el.classList.contains('hidden') && el.classList.contains('cut')); } catch (e) { return false; }
}
function m8cCam() {
  const d = M8C.d;
  const band = (typeof m8Band === 'function') ? m8Band() : { top: 215 };
  const visH = m8cCutView() ? CH : CH - band.top - 304;
  M8C.camx = clamp(M8C.px - CW / 2, 0, Math.max(0, d.w - CW));
  M8C.camy = clamp(M8C.py - visH / 2, 0, Math.max(0, d.h - visH));
}

/* 문 발판 노란 타원·승선 지점 물색 타원·근접 링 — 배경 바로 위(인물보다 먼저) 그리는 바닥 레이어.
   2026-12-18 — 예전엔 인물 뒤에 그려져 중소항에서 플레이어 머리 위에 타원이 얹혔다. */
function m8cDrawFloorPads(d, band) {
  for (const dd of (d.doors || [])) {
    const wx2 = dd.x * d.w, wy2 = (dd.ay != null ? dd.ay : dd.y * d.h);
    const mx = wx2 - M8C.camx, my = wy2 - M8C.camy + band.top;
    if (mx < -60 || mx > CW + 60 || my < band.top - 6 || my > CH - 230) continue;
    const nearD = Math.hypot(M8C.px - wx2, M8C.py - wy2);
    const fade = nearD < 220 ? 1 : Math.max(.55, 1 - (nearD - 220) / 700);
    const pulse = .60 + .40 * Math.sin(M8C.t * 2.6 + (dd.n || 0) * 1.7);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = 'rgba(255,226,150,' + (.20 + .16 * pulse).toFixed(3) + ')';
    ctx.beginPath(); ctx.ellipse(mx, my + 4, 26, 9, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,232,170,' + (.55 + .35 * pulse).toFixed(3) + ')';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(mx, my + 4, 26, 9, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  if (d.dock) {
    const wx3 = d.dock[0] * d.w, wy3 = d.dock[1] * d.h;
    const mx = wx3 - M8C.camx, my = wy3 - M8C.camy + band.top;
    if (mx > -80 && mx < CW + 80 && my > band.top - 20 && my < CH - 200) {
      const nearD = Math.hypot(M8C.px - wx3, M8C.py - wy3);
      const fade = nearD < 220 ? 1 : Math.max(.55, 1 - (nearD - 220) / 700);
      const pulse = .60 + .40 * Math.sin(M8C.t * 2.6 + 4.2);
      const hot = !!(M8C.near && M8C.near.type === 'dock');
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.fillStyle = 'rgba(120,220,255,' + (hot ? .34 : .20 + .14 * pulse).toFixed(3) + ')';
      ctx.beginPath(); ctx.ellipse(mx, my + 4, 30, 11, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(160,235,255,' + (hot ? .95 : .55 + .35 * pulse).toFixed(3) + ')';
      ctx.lineWidth = hot ? 2.6 : 1.8;
      ctx.beginPath(); ctx.ellipse(mx, my + 4, 30, 11, 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }
  }
  const n = M8C.near;
  if (n) {
    const bx = n.x - M8C.camx, by = n.y - M8C.camy + band.top;
    ctx.save();
    ctx.strokeStyle = 'rgba(250,220,140,.95)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(bx, by - 6, 20, 8, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(12,18,30,.9)';
    ctx.beginPath(); ctx.arc(bx, by - 6, 3.4, 0, TAU); ctx.fill();
    ctx.restore();
  }
}
function m8cDraw() {
  const d = M8C.d;
  const cutv = m8cCutView();
  if (cutv) { M8C.camx = clamp(M8C.px - CW / 2, 0, Math.max(0, d.w - CW)); M8C.camy = clamp(M8C.py - CH / 2, 0, Math.max(0, d.h - CH)); }
  const band = cutv ? { top: 0, h: CH } : ((typeof m8Band === 'function') ? m8Band() : { top: 215, h: CH - 215 - 304 });
  const im = IMG['bg.city_' + M8C.id];
  ctx.fillStyle = '#0a1a2e';
  ctx.fillRect(0, 0, CW, CH);
  if (im && im.complete && im.naturalWidth) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(im, -Math.round(M8C.camx), band.top - Math.round(M8C.camy), d.w, d.h);
    ctx.restore();
  } else {
    ctx.fillStyle = '#123252';
    ctx.fillRect(0, band.top, CW, band.h);
    ctx.fillStyle = '#ffe6ab';
    ctx.font = '600 22px "Hahmlet",serif';
    ctx.textAlign = 'center';
    ctx.fillText(T('항해를 준비하는 중…', 'Preparing the voyage…'), CW / 2, band.top + band.h / 2);
    ctx.textAlign = 'left';
  }
  /* 바닥 표시(문 발판·승선 지점·근접 링)는 인물보다 먼저 — 플레이어 머리 위에 겹치지 않게 */
  m8cDrawFloorPads(d, band);
  /* 걷는 NPC + 주인공 — 발끝 y 로 정렬해 그린다 */
  const items = [];
  for (const n of M8C.npcs) {
    const nx = n.x - M8C.camx, ny = n.y - M8C.camy + band.top;
    if (nx < -70 || nx > CW + 70 || ny < -40 || ny > CH + 90) continue;
    items.push({ y: n.y, f: () => m8cDrawWalker(n, nx, ny) });
  }
  const sx = M8C.px - M8C.camx, sy = M8C.py - M8C.camy + band.top;
  items.push({ y: M8C.py, f: () => drawPlayer(sx, sy, M8C.dir, M8C.bob, M8C.mv, M8C.walkT) });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.f();
  /* 1.1.29 (#1) — 스토리 목표 문까지 금빛 점선 경로(실제 보행칸 BFS) */
  try { m8cDrawQuestPath(band); } catch (e) { }
  /* 문 표시 — 지도를 열지 않아도 어디가 교역소·여관·조선소·길드·성전·궁전 문인지 보인다 */
  const _qT = (typeof m9PendingTarget === 'function') ? m9PendingTarget() : null;
  const _qKind = (_qT && _qT.kind === 'room' && _qT.city === M8C.id) ? _qT.roomKind : null;
  for (const dd of (d.doors || [])) {
    const wx2 = dd.x * d.w, wy2 = (dd.ay != null ? dd.ay : dd.y * d.h);
    const mx = wx2 - M8C.camx, my = wy2 - M8C.camy + band.top;
    if (mx < -60 || mx > CW + 60 || my < band.top - 6 || my > CH - 230) continue;
    const kk = dd.kind === 'landmark' ? (dd.room || 'temple') : dd.kind;
    const nn = (typeof M8_ROOMNAME !== 'undefined' && M8_ROOMNAME[kk]) ? M8_ROOMNAME[kk] : null;
    const lab = (dd.kind === 'bm' && typeof bmIsNight === 'function') ? (bmIsNight() ? T('암시장', 'Black market') : T('암시장 (닫힘)', 'Black market (closed)')) : (nn ? T(nn.ko, nn.en) : T('문', 'Door'));
    const nearD = Math.hypot(M8C.px - wx2, M8C.py - wy2);
    const fade = nearD < 220 ? 1 : Math.max(.55, 1 - (nearD - 220) / 700);
    const pulse = .60 + .40 * Math.sin(M8C.t * 2.6 + (dd.n || 0) * 1.7);
    ctx.save();
    ctx.globalAlpha = fade;
    /* (바닥 반짝임은 m8cDrawFloorPads 로 인물 뒤에 그린다) */
    /* 문 위 표지 — 작은 금빛 다이아 + 이름표 */
    const ty2 = my - 40;                    /* 이름표는 1층 문틀 바로 위 */
    ctx.fillStyle = 'rgba(10,16,28,.82)';
    ctx.font = '700 16px "Hahmlet",serif';
    const lw = ctx.measureText(lab).width + 24;
    const lx = Math.max(6, Math.min(CW - lw - 6, mx - lw / 2));
    ctx.fillRect(lx, ty2 - 19, lw, 27);
    ctx.strokeStyle = 'rgba(201,163,83,' + (.55 + .35 * pulse).toFixed(3) + ')';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(lx, ty2 - 19, lw, 27);
    ctx.fillStyle = '#ffe6ab';
    ctx.textAlign = 'center';
    ctx.fillText(lab, lx + lw / 2, ty2);
    ctx.textAlign = 'left';
    /* 2026-12-26(1.0.5) — 지금 가야 할 목표 문 위에 금빛 '!' 표식
       1.1.29 (#4) — 반투명으로 바꾸고 이름표 위로 더 올려 사람·주인공을 가리지 않게 */
    if (_qKind && (dd.kind === _qKind || dd.room === _qKind || (_qKind === 'shipyard' && dd.kind === 'ship'))) {
      const qy = ty2 - 50 + Math.sin(M8C.t * 4) * 3;
      ctx.fillStyle = 'rgba(10,16,30,.58)'; ctx.strokeStyle = 'rgba(255,224,138,.78)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(mx - 19, qy - 19, 38, 38, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,230,171,.92)'; ctx.font = '900 26px "Hahmlet",serif'; ctx.textAlign = 'center';
      ctx.fillText('!', mx, qy + 10);
      ctx.textAlign = 'left';
    }
    /* 이름표 → 문 연결 표식 */
    ctx.fillStyle = 'rgba(255,226,150,' + (.6 + .3 * pulse).toFixed(3) + ')';
    ctx.beginPath();
    ctx.moveTo(mx, ty2 + 15); ctx.lineTo(mx + 5, ty2 + 9); ctx.lineTo(mx + 2.5, ty2 + 9);
    ctx.lineTo(mx + 2.5, ty2 + 2); ctx.lineTo(mx - 2.5, ty2 + 2); ctx.lineTo(mx - 2.5, ty2 + 9);
    ctx.lineTo(mx - 5, ty2 + 9); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  /* 승선 지점 — 배가 정박한 나무 잔교 위 ⚓ 출항 표지 */
  if (d.dock) {
    const wx3 = d.dock[0] * d.w, wy3 = d.dock[1] * d.h;
    const mx = wx3 - M8C.camx, my = wy3 - M8C.camy + band.top;
    if (mx > -80 && mx < CW + 80 && my > band.top - 20 && my < CH - 200) {
      const nearD = Math.hypot(M8C.px - wx3, M8C.py - wy3);
      const fade = nearD < 220 ? 1 : Math.max(.55, 1 - (nearD - 220) / 700);
      const pulse = .60 + .40 * Math.sin(M8C.t * 2.6 + 4.2);
      const hot = !!(M8C.near && M8C.near.type === 'dock');
      ctx.save();
      ctx.globalAlpha = fade;
      /* (잔교 위 반짝임은 m8cDrawFloorPads 로 인물 뒤에 그린다) */
      const ty2 = my - 46;
      const lab = '⚓ ' + T('출항', 'Set sail');
      ctx.font = '700 16px "Hahmlet",serif';
      const lw = ctx.measureText(lab).width + 26;
      const lx = Math.max(6, Math.min(CW - lw - 6, mx - lw / 2));
      ctx.fillStyle = 'rgba(8,24,40,.86)';
      ctx.fillRect(lx, ty2 - 20, lw, 28);
      ctx.strokeStyle = 'rgba(120,224,255,' + (.6 + .35 * pulse).toFixed(3) + ')';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(lx, ty2 - 20, lw, 28);
      ctx.fillStyle = '#c9f1ff';
      ctx.textAlign = 'center';
      ctx.fillText(lab, lx + lw / 2, ty2);
      ctx.textAlign = 'left';
      ctx.restore();
    }
  }
  /* 2026-12-26(1.0.5) — 밤에는 항구 풍경 자체가 어두워진다(밤 배너 글자 대신 시각 표현) · 문·등불 주변은 따뜻하게 */
  try {
    const ph = phaseNow();
    if (ph !== '낮') {
      drawPhaseTint(ph, sx, sy);
      if (ph === '밤') {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (const dd of (d.doors || [])) {
          const gx = dd.x * d.w - M8C.camx, gy = (dd.ap != null ? dd.ap : dd.y * d.h + 26) - M8C.camy + band.top - 40;
          if (gx < -140 || gx > CW + 140 || gy < band.top - 140 || gy > band.top + band.h + 140) continue;
          const rg = ctx.createRadialGradient(gx, gy, 4, gx, gy, 92);
          rg.addColorStop(0, 'rgba(255,196,96,.34)'); rg.addColorStop(1, 'rgba(255,180,80,0)');
          ctx.fillStyle = rg; ctx.fillRect(gx - 96, gy - 96, 192, 192);
        }
        ctx.restore();
      }
    }
  } catch (e) { }
  /* 구역 배너 */
  if (M8C.banner) {
    const z = M8C.banner.z;
    const a = Math.min(1, M8C.banner.t * 3) * (M8C.banner.t > 2.1 ? Math.max(0, (2.6 - M8C.banner.t) / .5) : 1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(10,16,28,.86)';
    const t1 = T(z.ko, z.en);   /* 2026-12-23 — 개발용 Z1~Z5 접두사 제거, 실제 구역명만 */
    /* 2026-12-24(7차) — 구역 배너가 상단 왼쪽 목표 배지(논리 y≈band.top+31 아래)와 겹치지 않게
       배지 아래로 내리고, 긴 구역명(영문 포함)은 칸 안에 들어오도록 글자 크기를 줄인다 */
    let fs = 24;
    ctx.font = '700 ' + fs + 'px "Hahmlet",serif';
    let w = ctx.measureText(t1).width + 44;
    while (w > CW - 24 && fs > 13) { fs -= 1; ctx.font = '700 ' + fs + 'px "Hahmlet",serif'; w = ctx.measureText(t1).width + 44; }
    const by = band.top + 40;
    ctx.fillRect(CW / 2 - w / 2, by, w, 46);
    ctx.strokeStyle = '#c9a353'; ctx.lineWidth = 2;
    ctx.strokeRect(CW / 2 - w / 2, by, w, 46);
    ctx.fillStyle = '#f6d88c';
    ctx.textAlign = 'center';
    ctx.fillText(t1, CW / 2, by + 25 + fs * 0.36);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

/* 바다 항해 → 거점 도시 진입 라우팅 (SCENES.m8port.enter 감싸기) */
(function () {
  const install = () => {
    if (typeof SCENES === 'undefined' || !SCENES.m8port) { setTimeout(install, 200); return; }
    if (SCENES.m8port._m8cWrap) return;
    const CITIES = (typeof M8CITY_DATA !== 'undefined') ? Object.keys(M8CITY_DATA) : [];
    if (!CITIES.length) { setTimeout(install, 300); return; }
    const enter0 = SCENES.m8port.enter;
    SCENES.m8port.enter = function (opts) {
      const pid = (opts && opts.port) || (typeof M8 !== 'undefined' ? M8.id : '');
      if (CITIES.includes(pid) && M8CITY_DATA[pid]) { SCENES.m8city.enter(opts); return; }
      return enter0.call(this, opts);
    };
    SCENES.m8port._m8cWrap = 1;
  };
  install();
})();
