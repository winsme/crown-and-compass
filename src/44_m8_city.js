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
  M8_ROOMNAME.ship = { ko: '조선소', en: 'Shipyard', npc_ko: '배 목수', npc_en: 'Shipwright', label_ko: '조선소 이야기', label_en: 'Shipyard' };
  M8_ROOMNAME.guild = { ko: '상회', en: 'Guild hall', npc_ko: '상회 서기', npc_en: 'Guild clerk', label_ko: '상회 이야기', label_en: 'Guild' };
  M8_ROOMNAME.temple = { ko: '성전', en: 'Basilica', npc_ko: '사제', npc_en: 'Priest', label_ko: '기도하기', label_en: 'Pray' };
  M8_ROOMNAME.throne = { ko: '알현실', en: 'Presence chamber', npc_ko: '시종장', npc_en: 'Chamberlain', label_ko: '알현', label_en: 'Audience' };
}
/* 상회·조선소·성전·알현실 안내인 대화 (m8RoomTalk 의 확장) */
if (typeof m8RoomTalk === 'function') {
  const _m8RoomTalk0 = m8RoomTalk;
  m8RoomTalk = function (key, kind) {
    const st = ROOMST[key];
    if (!st.nearTalk) { toast(T('안내인에게 가까이 가세요', 'Walk closer to the keeper')); return; }
    if (kind === 'trade') { openTradeSheet(M8C.id, 'buy'); return; }
    if (kind === 'inn') { m8RestSheet(); return; }
    const L = {
      ship: [['이번 시즌에는 선체를 다시 두르면 좋겠군요.', 'This season she could use a new hull skin.'],
             ['돛대는 발틱 목재가 제일입니다.', 'Baltic timber makes the finest masts.']],
      guild: [['이 항구의 상회는 신용이 생명입니다.', 'Credit is the life of a guild house.'],
              ['외교 서류도 대신 부칩니다. 수수료는 적고요.', 'We forward papers too — for a small fee.']],
      temple: [['바다는 하나의 성경입니다.', 'The sea is a scripture of its own.'],
               ['항해자의 기도는 침묵으로 들립니다.', "A sailor's prayer is heard in silence."]],
      throne: [['각하의 이름은 이미 알고 있습니다.', 'Your name is already known here.'],
               ['칙령은 기회를 기다립니다.', 'The decree awaits its moment.']]
    }[kind] || [['환영합니다.', 'Welcome.']];
    const i = (st._t || 0) % L.length;
    st._t = (st._t || 0) + 1;
    say(T(L[i][0], L[i][1]), T('안내인', 'Keeper'), [{ label: T('닫기', 'Close'), fn: closeDialog }], T('안내인', 'Keeper'));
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
  /* 스폰 자리 */
  if (d.spawn) push([d.spawn[0] - 0.035, d.spawn[1] - 0.02, d.spawn[0] + 0.035, d.spawn[1] + 0.03]);
  /* 문 앞 — 문 좌표 아래쪽에 서 있을 칸 */
  for (const dd of (d.doors || [])) {
    push([dd.x - 0.034, dd.y - 0.024, dd.x + 0.034, dd.y + 0.036]);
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
  for (let guard = 0; guard < 24; guard++) {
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
  const W2 = d.w, H2 = d.h, PAD = 8;
  d.walk = out.map(function (r) {
    return [Math.max(0, r[0] - PAD / W2), Math.max(0, r[1] - PAD / H2),
            Math.min(1, r[2] + PAD / W2), Math.min(1, r[3] + PAD / H2)];
  });
  if (m8cConnect(d)) {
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

function m8cCanWalk(x, y, r) {
  const d = M8C.d;
  for (const rc of d.walk) {
    if (x - r >= rc[0] * d.w && x + r <= rc[2] * d.w && y - r >= rc[1] * d.h && y + r <= rc[3] * d.h) return true;
  }
  return false;
}
function m8cFree(x, y) {
  const r = 10;
  return m8cCanWalk(x - r, y, 1) && m8cCanWalk(x + r, y, 1) && m8cCanWalk(x, y - 8, 1) && m8cCanWalk(x, y + 8, 1);
}
function m8cClampMove(nx, ny) {
  if (m8cFree(nx, ny)) return [nx, ny];
  if (m8cFree(nx, M8C.py)) return [nx, M8C.py];
  if (m8cFree(M8C.px, ny)) return [M8C.px, ny];
  return [M8C.px, M8C.py];
}

function m8cNear() {
  const d = M8C.d;
  let best = null, bd = 1e9;
  for (const dd of d.doors) {
    const x = dd.x * d.w, y = dd.y * d.h;
    /* 문 정면 바로 앞(좁은 가로 폭 + 짧은 거리)에서만 인식 */
    const relC = M8C.py - y;
    if (Math.abs(M8C.px - x) > 46 || relC < 4 || relC > 70) continue;
    const dist = Math.hypot(M8C.px - x, M8C.py - (y + 26));
    if (dist < bd) { bd = dist; best = { type: 'door', d: dd, x: x, y: y }; }
  }
  if (!(best && bd < 74)) for (const n of M8C.npcs) {
    const dist = Math.hypot(M8C.px - n.x, M8C.py - n.y);
    if (dist < 70 && dist < bd) { bd = dist; best = { type: 'npc', n: n, x: n.x, y: n.y }; }
  }
  for (const sp of (d.spots || [])) {
    const x = sp.x * d.w, y = sp.y * d.h;
    const dist = Math.hypot(M8C.px - x, M8C.py - y);
    if (dist < 86 && dist < bd) { bd = dist; best = { type: 'spot', s: sp, x: x, y: y }; }
  }
  return best;
}

const M8C_LINES = [
  ['오늘도 항구는 숨을 쉽니다. 배가 기다리고요.', 'The harbour breathes today. The ships are waiting.'],
  ['멀리서 온 선원 이야기는 밤이 길어도 모자랍니다.', "Sailors' tales from far away outlast the night."],
  ['이 도시의 시세는 바다가 정합니다.', 'The sea sets the prices of this city.'],
];

function m8cInteract() {
  const n = M8C.near;
  if (!n) { toast(T('가까이에서 다시 눌러 주세요', 'Get closer first'), 1200); return; }
  if (n.type === 'door') { m8cEnterDoor(n.d); return; }
  if (n.type === 'npc') {
    M8C.talk = M8C.talk || {};
    const key = M8C.id + '|' + Math.round(n.x) + '|' + Math.round(n.y);
    const i = (M8C.talk[key] || 0) % M8C_LINES.length;
    M8C.talk[key] = i + 1;
    say(T(M8C_LINES[i][0], M8C_LINES[i][1]), T('사람', 'Folk'), [{ label: T('닫기', 'Close'), fn: closeDialog }], T(M8C.d.ko, M8C.d.en));
    return;
  }
  const s = n.s;
  M8C.talk = M8C.talk || {};
  const key = M8C.id + '|spot|' + s.ko;
  const i = (M8C.talk[key] || 0) % M8C_LINES.length;
  M8C.talk[key] = i + 1;
  say(T(s.ko, s.en), T(s.lines[i], s.lines[i]), [{ label: T('닫기', 'Close'), fn: closeDialog }], T('명소', 'Landmark'));
}

/* 도시 → 실내 권역 (이스탄불·알렉산드리아는 오스만, 이베리아 3곳은 이베리아 실내) */
function m8cRoomRegion(city) {
  const RR = { istanbul: 'ottoman', alexandria: 'ottoman', seville: 'iberia', lisbon: 'iberia', barcelona: 'iberia',
               amsterdam: 'north', hamburg: 'north', venice: 'med', genoa: 'med', naples: 'med', marseille: 'med' };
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
function m8cEnterDoor(dd) {
  const srcKey = m8cRoomSrc(dd);
  const kind = dd.kind === 'landmark' ? dd.room : dd.kind;
  const key = 'm8c_' + M8C.id + '_' + dd.n;
  if (typeof m8MakeRoom === 'function' && ROOMS[srcKey]) {
    if (typeof M8 !== 'undefined') M8.p = { ko: M8C.d.ko, en: M8C.d.en, region: M8C.d.region, w: 2432 };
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
      fadeTo(() => SCENES[key].enter());
      return;
    }
  }
  toast(T('아직 문이 닫혀 있습니다', 'The door is still closed'), 1400);
}
function m8cBack() {
  const dd = M8C.lastDoor;
  if (!dd) { SCENES.m8city.enter({ port: M8C.id }); return; }
  SCENES.m8city.enter({ port: M8C.id, at: [dd.x * M8C.d.w, dd.y * M8C.d.h + 40] });
}

/* ---------------- 1:1 도시 지도 (한 장) ---------------- */
function openM8CityMap() {
  if (typeof openSheet !== 'function') return;
  const d = M8C.d;
  const uri = (typeof ASSETS !== 'undefined' && ASSETS.bg && ASSETS.bg['city_' + M8C.id]) ? ASSETS.bg['city_' + M8C.id] : '';
  const KC = { trade: '#e8ac3a', inn: '#6cb070', ship: '#5c9cd8', guild: '#b680e2', landmark: '#e8685c' };
  let pins = '';
  for (const dd of d.doors) {
    pins += '<div class="m8cp" style="left:' + (dd.x * 100).toFixed(2) + '%;top:' + (dd.y * 100).toFixed(2) + '%;background:' + KC[dd.kind] + '">' + dd.n + '</div>';
  }
  for (const sp of (d.spots || [])) {
    pins += '<div class="m8cp sp" style="left:' + (sp.x * 100).toFixed(2) + '%;top:' + (sp.y * 100).toFixed(2) + '%"></div>';
  }
  pins += '<div class="m8cp me" style="left:' + (M8C.px / d.w * 100).toFixed(2) + '%;top:' + (M8C.py / d.h * 100).toFixed(2) + '%"></div>';
  const zones = (d.zones || []).map(z => '<div class="m8cz" style="left:' + (z.rect[0] * 100).toFixed(1) + '%;top:' + (z.rect[1] * 100).toFixed(1) +
    '%;width:' + ((z.rect[2] - z.rect[0]) * 100).toFixed(1) + '%;height:' + ((z.rect[3] - z.rect[1]) * 100).toFixed(1) + '%"><span>' + z.id + ' ' + T(z.ko, z.en) + '</span></div>').join('');
  const h = '<div class="m8cmap">' +
    (uri ? '<img class="m8cimg" src="' + uri + '" alt="">' : '<div class="m8cimg" style="background:#0c1727"></div>') +
    zones + pins + '</div>' +
    '<div class="trnote">' + T('1:1 도시 지도 — 번호 핀 = 건물 문 · ⦿ = 나의 위치. 핀을 누르면 걸어 갑니다.',
      '1:1 city chart — numbered pins are doors, the ring is you. Tap a pin to walk there.') + '</div>';
  openSheet(T(M8C.d.ko + ' 도시 지도', M8C.d.en + ' City Chart'), h, [[T('닫기', 'Close'), closeSheet, 'ghost']]);
  setTimeout(() => {
    const sheet = document.querySelector('#modal .sheet');
    if (!sheet) return;
    const els = sheet.querySelectorAll('.m8cp:not(.sp):not(.me)');
    els.forEach((el, i) => {
      el.addEventListener('click', () => {
        const dd = d.doors[i];
        closeSheet();
        m8cWalkTo(dd.x * d.w, dd.y * d.h + 34, () => m8cEnterDoor(dd));
      });
    });
  }, 80);
}

/* --- 보행 그리드(24px 셀) + BFS 경로 — rect 가 끊겨도 길을 찾아 간다 --- */
const M8C_GRID_CELL = 24;
function m8cBuildGrid() {
  const d = M8C.d;
  const cols = Math.ceil(d.w / M8C_GRID_CELL), rows = Math.ceil(d.h / M8C_GRID_CELL);
  const g = new Uint8Array(cols * rows);
  for (const rc of d.walk) {
    const c0 = Math.max(0, Math.floor((rc[0] * d.w + 10) / M8C_GRID_CELL)), r0 = Math.max(0, Math.floor((rc[1] * d.h + 10) / M8C_GRID_CELL));
    const c1l = Math.ceil((rc[2] * d.w - 10) / M8C_GRID_CELL) - 1, r1l = Math.ceil((rc[3] * d.h - 10) / M8C_GRID_CELL) - 1;
    const c1 = Math.min(cols - 1, c1l), r1 = Math.min(rows - 1, r1l);
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const cx = (c + .5) * M8C_GRID_CELL, cy = (r + .5) * M8C_GRID_CELL;
      if (cx >= rc[0] * d.w && cx <= rc[2] * d.w && cy >= rc[1] * d.h && cy <= rc[3] * d.h) g[r * cols + c] = 1;
    }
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
function m8cWalkTo(tx, ty, done) {
  if (!M8C.grid) m8cBuildGrid();
  let t = m8cCellOf(tx, ty);
  const nt = m8cNearestCell(t.c, t.r);
  if (!nt) { toast(T('그곳으로는 걸어 갈 수 없습니다', 'Cannot walk there'), 1300); return; }
  tx = (nt.c + .5) * M8C_GRID_CELL; ty = (nt.r + .5) * M8C_GRID_CELL;
  const s = m8cCellOf(M8C.px, M8C.py);
  const ns = m8cNearestCell(s.c, s.r);
  let path = m8cBFS(ns.c, ns.r, nt.c, nt.r);
  if (!path) { toast(T('길이 막혀 있어 걷지 못합니다', 'The way is blocked'), 1300); return; }
  path.push({ x: tx, y: ty });
  M8C._path = path; M8C._pi = 0; M8C._goto = { x: tx, y: ty, done: done || null };
}

function m8cTickWalk(dt) {
  if (!M8C._path || !M8C._goto) return false;
  const spd = 232 * dt * (M8C._speedMul || 1);
  let guard = 0;
  while (guard++ < 6) {
    if (M8C._pi >= M8C._path.length) {
      const g = M8C._goto; M8C._path = null;
      const dist = Math.hypot(g.x - M8C.px, g.y - M8C.py);
      if (dist > 60 && (M8C._retry || 0) < 2) {
        /* 경로가 끊겨 목표에 못 미치면 현재 위치에서 다시 길을 찾는다 */
        M8C._retry = (M8C._retry || 0) + 1;
        M8C._goto = null;
        m8cWalkTo(g.x, g.y, g.done);
        return false;
      }
      M8C._retry = 0; M8C._goto = null; M8C.mv = false;
      /* 최후 폴백도 벽을 뚫지 않는다 — 직선 위 세 점이 모두 보행 가능할 때만 스냅 */
      if (dist > 8) {
        const mx = (M8C.px + g.x) / 2, my = (M8C.py + g.y) / 2;
        if (m8cCanWalk(g.x, g.y, 1) && m8cCanWalk(M8C.px, M8C.py, 1) && m8cCanWalk(mx, my, 1)) {
          M8C._snaps = (M8C._snaps || 0) + 1; M8C.px = g.x; M8C.py = g.y;
        }
      }
      if (g.done) g.done();
      return false;
    }
    const wp = M8C._path[M8C._pi];
    const dx = wp.x - M8C.px, dy = wp.y - M8C.py;
    const dist = Math.hypot(dx, dy);
    if (dist < 9) { M8C._pi++; continue; }
    const step = Math.max(Math.min(spd, dist), Math.min(1.6, dist));
    const nx = M8C.px + dx / dist * step, ny = M8C.py + dy / dist * step;
    /* 경로는 보행 그리드 위 — 중심점이 rect 합집합 안이면 전진 (좁은 연결 통로도 통과) */
    /* 한 걸음도 벽을 뚫지 않게 — 중간점까지 확인 */
    if (m8cCanWalk(nx, ny, 1) && m8cCanWalk((M8C.px + nx) / 2, (M8C.py + ny) / 2, 1)) { M8C.px = nx; M8C.py = ny; }
    else { M8C._pi++; continue; }
    if (Math.abs(dx) > Math.abs(dy)) M8C.dir = dx > 0 ? 'right' : 'left';
    else M8C.dir = dy > 0 ? 'down' : 'up';
    M8C.mv = true; M8C.walkT += dt * 9;
    M8C.bob = Math.abs(Math.sin(M8C.walkT)) * -1.6;
    if (typeof stepSfx === 'function') stepSfx();
    return true;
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
      m8cBuildGrid();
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
    const moving = m8cTickWalk(dt);
    if (!moving) {
      const dx = (IN.right - IN.left), dy = (IN.down - IN.up);
      if (dx && dy) { /* 대각선 */
        const spd = 232 * dt * .7071;
        const r = m8cClampMove(M8C.px + dx * spd, M8C.py + dy * spd);
        M8C.px = r[0]; M8C.py = r[1];
        M8C.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        M8C.mv = true; M8C.walkT += dt * 9; M8C.bob = Math.abs(Math.sin(M8C.walkT)) * -1.6;
      } else if (dx || dy) {
        const spd = 232 * dt;
        const nx = M8C.px + dx * spd, ny = M8C.py + dy * spd;
        const r = m8cClampMove(nx, ny);
        M8C.px = r[0]; M8C.py = r[1];
        if (dx) M8C.dir = dx > 0 ? 'right' : 'left';
        if (dy) M8C.dir = dy > 0 ? 'down' : 'up';
        M8C.mv = true; M8C.walkT += dt * 9; M8C.bob = Math.abs(Math.sin(M8C.walkT)) * -1.6;
      } else { M8C.mv = false; M8C.bob *= .9; }
      if (M8C.mv && typeof stepSfx === 'function') stepSfx();
    }
    const n = m8cNear();
    M8C.near = n;
    /* 문 정면 앞에서 ▲ → 바로 입장 (2026-12-18 통일) */
    if (n && n.type === 'door') {
      if (!IN.up) M8C._upGhost = false;
      else if (!M8C._upGhost) { M8C._upGhost = true; try { m8cEnterDoor(n.d); } catch (e) { } return; }
    } else { M8C._upGhost = !!IN.up; }
    const lbl = n ? (n.type === 'door' ? T('입장', 'Enter') : '대화하기') : '대화하기';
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

function m8cCam() {
  const d = M8C.d;
  const band = (typeof m8Band === 'function') ? m8Band() : { top: 215 };
  const visH = CH - band.top - 304;
  M8C.camx = clamp(M8C.px - CW / 2, 0, Math.max(0, d.w - CW));
  M8C.camy = clamp(M8C.py - visH / 2, 0, Math.max(0, d.h - visH));
}

function m8cDraw() {
  const d = M8C.d;
  const band = (typeof m8Band === 'function') ? m8Band() : { top: 215, h: CH - 215 - 304 };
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
    ctx.fillText(T('도시를 불러오는 중…', 'Loading the city…'), CW / 2, band.top + band.h / 2);
    ctx.textAlign = 'left';
  }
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
  /* 근접 표시 */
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
  /* 문 표시 — 지도를 열지 않아도 어디가 교역소·여관·조선소·길드·성전·궁전 문인지 보인다 */
  for (const dd of (d.doors || [])) {
    const wx2 = dd.x * d.w, wy2 = dd.y * d.h;
    const mx = wx2 - M8C.camx, my = wy2 - M8C.camy + band.top;
    if (mx < -60 || mx > CW + 60 || my < band.top - 6 || my > CH - 230) continue;
    const kk = dd.kind === 'landmark' ? (dd.room || 'temple') : dd.kind;
    const nn = (typeof M8_ROOMNAME !== 'undefined' && M8_ROOMNAME[kk]) ? M8_ROOMNAME[kk] : null;
    const lab = nn ? T(nn.ko, nn.en) : T('문', 'Door');
    const nearD = Math.hypot(M8C.px - wx2, M8C.py - wy2);
    const fade = nearD < 220 ? 1 : Math.max(.55, 1 - (nearD - 220) / 700);
    const pulse = .60 + .40 * Math.sin(M8C.t * 2.6 + (dd.n || 0) * 1.7);
    ctx.save();
    ctx.globalAlpha = fade;
    /* 바닥 반짝임 */
    ctx.fillStyle = 'rgba(255,226,150,' + (.20 + .16 * pulse).toFixed(3) + ')';
    ctx.beginPath(); ctx.ellipse(mx, my + 4, 26, 9, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,232,170,' + (.55 + .35 * pulse).toFixed(3) + ')';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(mx, my + 4, 26, 9, 0, 0, TAU); ctx.stroke();
    /* 문 위 표지 — 작은 금빛 다이아 + 이름표 */
    const ty2 = my - 58;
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
    /* 이름표 → 문 연결 표식 */
    ctx.fillStyle = 'rgba(255,226,150,' + (.6 + .3 * pulse).toFixed(3) + ')';
    ctx.beginPath();
    ctx.moveTo(mx, ty2 + 15); ctx.lineTo(mx + 5, ty2 + 9); ctx.lineTo(mx + 2.5, ty2 + 9);
    ctx.lineTo(mx + 2.5, ty2 + 2); ctx.lineTo(mx - 2.5, ty2 + 2); ctx.lineTo(mx - 2.5, ty2 + 9);
    ctx.lineTo(mx - 5, ty2 + 9); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  /* 구역 배너 */
  if (M8C.banner) {
    const z = M8C.banner.z;
    const a = Math.min(1, M8C.banner.t * 3) * (M8C.banner.t > 2.1 ? Math.max(0, (2.6 - M8C.banner.t) / .5) : 1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(10,16,28,.86)';
    const t1 = z.id + '  ' + T(z.ko, z.en);
    ctx.font = '700 24px "Hahmlet",serif';
    const w = ctx.measureText(t1).width + 44;
    ctx.fillRect(CW / 2 - w / 2, band.top + 18, w, 46);
    ctx.strokeStyle = '#c9a353'; ctx.lineWidth = 2;
    ctx.strokeRect(CW / 2 - w / 2, band.top + 18, w, 46);
    ctx.fillStyle = '#f6d88c';
    ctx.textAlign = 'center';
    ctx.fillText(t1, CW / 2, band.top + 49);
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
