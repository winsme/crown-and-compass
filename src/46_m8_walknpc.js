/* =========================================================================
   46 — M8 권역별 NPC: 고정 NPC(npcFixed) + 걷는 NPC(walkers)
   · 시트: np_<region>.png 4열×3행 = [아래][위][옆모습] · 반대쪽은 옆 행 좌우 반전
     (빽스텝 금지) — 시트마다 옆 행이 보는 쪽이 다르므로 표의 dir 로 실제 시선을 적는다.
     2026-12-19 실측(3행 4프레임 얼굴 피부 무게중심): np_med·np_iberia·np_north·np_ottoman·np_africa·
     ws_woman·ws_africa_woman·ws_gentleman·ws_guard = 왼쪽 / ws_merchant·ws_swahili_merchant·ws_sailor·
     wp_sailor·wp_africa_sailor·wp_docker·wp_navy = 오른쪽.
   · 크기: 주인공 1:1 — 주인공 프레임 72px×PSCALE(1.27)=91px, 이 시트의 인물 높이는
     프레임 80px 중 74px 이므로 74×1.22≈90px 로 그린다 (M8NPC_SCALE).
   · npcFixed: 3명 — 그 자리에 서서(아래쪽) 권역별 역할·대사로 말을 건다.
   · walkers:  3~4명 — 도시 데이터의 왕복 경로(pts, 정규화 좌표)를 따라 걷는다.
     경로는 전부 보행 마스크로 검증된 넓은 광장·부두·큰길만 지난다.
   · 옛 데이터(walkers 없음: 바르셀로나·소항구)는 npcFixed 자리에서 좌우 왕복(legacy).
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

const M8NPCSHEET = {
  med:        { key: 'np_med', fw: 52, fh: 80 },
  ottoman:    { key: 'np_ottoman', fw: 49, fh: 80 },
  iberia:     { key: 'np_iberia', fw: 52, fh: 80 },
  north:      { key: 'np_north', fw: 52, fh: 80 },
  northsea:   { key: 'np_north', fw: 52, fh: 80 },
  nordic:     { key: 'np_north', fw: 52, fh: 80 },
  /* 도시 데이터의 sheet 필드에서 직접 쓰는 권역 시트 별칭 */
  np_med:     { key: 'np_med', fw: 52, fh: 80 },
  np_ottoman: { key: 'np_ottoman', fw: 49, fh: 80 },
  np_iberia:  { key: 'np_iberia', fw: 52, fh: 80 },
  np_north:   { key: 'np_north', fw: 52, fh: 80 },
  /* 2026-12-18 — 도시 거리 NPC 다양화: 기존 4×3 걷기 시트(48×72 프레임)를 그대로 쓴다 */
  ws_woman:     { key: 'ws_woman', fw: 48, fh: 72, sc: 1.30 },
  ws_merchant:  { key: 'ws_merchant', fw: 48, fh: 72, sc: 1.30, dir: 'right' },
  ws_sailor:    { key: 'ws_sailor', fw: 48, fh: 72, sc: 1.30, dir: 'right' },
  ws_gentleman: { key: 'ws_gentleman', fw: 48, fh: 72, sc: 1.30 },
  ws_guard:     { key: 'ws_guard', fw: 48, fh: 72, sc: 1.30 },
  wp_navy:      { key: 'wp_navy', fw: 48, fh: 72, sc: 1.30, dir: 'right' },
  wp_sailor:    { key: 'wp_sailor', fw: 48, fh: 72, sc: 1.30, dir: 'right' },
  wp_docker:    { key: 'wp_docker', fw: 48, fh: 72, sc: 1.30, dir: 'right' },
  /* 2026-12-19 — 2부 아프리카·스와힐리 권역 시트 (피부 갈색·스와힐리 복식 팔레트) */
  africa:             { key: 'np_africa', fw: 49, fh: 80 },
  np_africa:          { key: 'np_africa', fw: 49, fh: 80 },
  ws_africa_woman:    { key: 'ws_africa_woman', fw: 48, fh: 72, sc: 1.30 },
  ws_swahili_merchant:{ key: 'ws_swahili_merchant', fw: 48, fh: 72, sc: 1.30, dir: 'right' },
  wp_africa_sailor:   { key: 'wp_africa_sailor', fw: 48, fh: 72, sc: 1.30, dir: 'right' },
  /* 2026-12-20 — 3부 인도·동남아 / 동아시아 권역 시트 (전부 3행 옆모습 = 왼쪽 보기 → dir 지정 없음) */
  india_sea:            { key: 'np_india', fw: 52, fh: 80 },
  east_asia:            { key: 'np_eastasia', fw: 52, fh: 80 },
  np_india:             { key: 'np_india', fw: 52, fh: 80 },
  np_eastasia:          { key: 'np_eastasia', fw: 52, fh: 80 },
  ws_india_woman:       { key: 'ws_india_woman', fw: 48, fh: 72, sc: 1.30 },
  ws_india_merchant:    { key: 'ws_india_merchant', fw: 48, fh: 72, sc: 1.30 },
  wp_india_sailor:      { key: 'wp_india_sailor', fw: 48, fh: 72, sc: 1.30 },
  ws_eastasia_woman:    { key: 'ws_eastasia_woman', fw: 48, fh: 72, sc: 1.30 },
  ws_eastasia_merchant: { key: 'ws_eastasia_merchant', fw: 48, fh: 72, sc: 1.30 },
  wp_eastasia_sailor:   { key: 'wp_eastasia_sailor', fw: 48, fh: 72, sc: 1.30 },
  /* 2026-12-21 — 한·일·중 현지화: 동아시아(east_asia)를 korea(조선)·japan(에도)·china(명)로 분리.
     옛 east_asia 시트(np_eastasia·ws_eastasia_woman·wp_eastasia_sailor)는 명나라풍으로 다시 그려 china 전용이 됐다.
     전부 3행 옆모습 = 왼쪽 보기 → dir 지정 없음. */
  korea:                { key: 'np_korea', fw: 52, fh: 80 },
  japan:                { key: 'np_japan', fw: 52, fh: 80 },
  china:                { key: 'np_eastasia', fw: 52, fh: 80 },
  np_korea:             { key: 'np_korea', fw: 52, fh: 80 },
  np_japan:             { key: 'np_japan', fw: 52, fh: 80 },
  ws_korea_woman:       { key: 'ws_korea_woman', fw: 48, fh: 72, sc: 1.30 },
  ws_korea_merchant:    { key: 'ws_korea_merchant', fw: 48, fh: 72, sc: 1.30 },
  wp_korea_sailor:      { key: 'wp_korea_sailor', fw: 48, fh: 72, sc: 1.30 },
  ws_japan_woman:       { key: 'ws_japan_woman', fw: 48, fh: 72, sc: 1.30 },
  ws_japan_merchant:    { key: 'ws_japan_merchant', fw: 48, fh: 72, sc: 1.30 },
  wp_japan_sailor:      { key: 'wp_japan_sailor', fw: 48, fh: 72, sc: 1.30 },
  /* 2026-12-20 — 4부 북아메리카 / 카리브 권역 시트 (3행 옆모습 = 왼쪽 보기 → dir 지정 없음) */
  north_america:        { key: 'np_north_america', fw: 52, fh: 80 },
  caribbean:            { key: 'np_caribbean', fw: 52, fh: 80 },
  np_north_america:     { key: 'np_north_america', fw: 52, fh: 80 },
  np_caribbean:         { key: 'np_caribbean', fw: 52, fh: 80 },
  ws_na_woman:          { key: 'ws_na_woman', fw: 48, fh: 72, sc: 1.30 },
  ws_na_merchant:       { key: 'ws_na_merchant', fw: 48, fh: 72, sc: 1.30 },
  wp_na_sailor:         { key: 'wp_na_sailor', fw: 48, fh: 72, sc: 1.30 },
  ws_cb_woman:          { key: 'ws_cb_woman', fw: 48, fh: 72, sc: 1.30 },
  ws_cb_merchant:       { key: 'ws_cb_merchant', fw: 48, fh: 72, sc: 1.30 },
  wp_cb_sailor:         { key: 'wp_cb_sailor', fw: 48, fh: 72, sc: 1.30 },
  /* 2026-12-20 — 남극 빙하 정박지 시트 */
  antarctica:           { key: 'np_antarctica', fw: 52, fh: 80 },
  np_antarctica:        { key: 'np_antarctica', fw: 52, fh: 80 },
  ws_polar_woman:       { key: 'ws_polar_woman', fw: 48, fh: 72, sc: 1.30 },
  /* 2026-12-27 (1.1.5) — 자유 항해 라이벌 5인 v4 전용 본거지 NPC 시트 (v4_sprites.js ASSETS_EXTRA.char · 4×3 48×72 · 옆모습 왼쪽) */
  ws_rival_hans:        { key: 'ws_rival_hans', fw: 48, fh: 72, sc: 1.30 },
  ws_rival_bianca:      { key: 'ws_rival_bianca', fw: 48, fh: 72, sc: 1.30 },
  ws_rival_kofi:        { key: 'ws_rival_kofi', fw: 48, fh: 72, sc: 1.30 },
  ws_rival_jinmyeong:   { key: 'ws_rival_jinmyeong', fw: 48, fh: 72, sc: 1.30 },
  ws_rival_carmen:      { key: 'ws_rival_carmen', fw: 48, fh: 72, sc: 1.30 }
};
/* 주인공과 같은 1:1 키 — 74px 인물 × 1.22 = 90px (주인공 71×1.27=90px) */
const M8NPC_SCALE = 1.22;

/* 걷는 NPC — 도시 데이터의 npcFixed(고정) + walkers(왕복 경로)로 목록을 만든다 */
const M8_REGION_OF = { istanbul: 'ottoman', alexandria: 'ottoman',
  /* 2026-12-21 — 동아시아 5항구: 부산포=조선 / 나가사키·히라도=일본 / 마카오·천주=명 */
  busanpo: 'korea', nagasaki: 'japan', hirado: 'japan', macau: 'china', quanzhou: 'china' };
function m8cBuildWalkers(d) {
  const want = M8_REGION_OF[d.id || M8C.id] || d.region;
  const baseReg = M8NPCSHEET[want] ? want : 'med';
  const regOf = (r) => (r && M8NPCSHEET[r]) ? r : baseReg;
  const list = [];
  const wet = (x, y) => (typeof m8cOnWater === 'function' && m8cOnWater(x, y));
  const hasWalkers = Array.isArray(d.walkers) && d.walkers.length > 0;
  const sheetOf = (o) => (o && o.sheet && M8NPCSHEET[o.sheet]) ? o.sheet : '';
  const make = (o, x, y, fixed) => ({
    uid: '', fixed: !!fixed, x: x, y: y, reg: regOf(o.reg), sheet: sheetOf(o),
    ko: o.ko || '', en: o.en || '', role: o.role || '', roleEn: o.roleEn || '',
    lines: o.lines || null, face: o.face || 'down',
    moving: false, walkFr: 0, bob: 0, wait: 0
  });
  /* ① 고정 NPC — npcFixed 3명 */
  (d.npcFixed || []).forEach((base, k) => {
    let x = base.x * d.w, y = base.y * d.h;
    /* 2026-12-24 — 물 위나 보행 불가 자리(난간·다리 기둥·벽 속)에 서 있으면 육지 보행칸으로 옮긴다.
       (암스테르담 부두 NPC가 바다 위, 말라카 아낙이 난간 위에 서 있던 문제) */
    if (wet(x, y) || (typeof m8cCanWalk === 'function' && !m8cCanWalk(x, y, 5))) {
      let best = null, bd = 1e9;
      for (let r = 18; r <= 300 && !best; r += 12) {
        for (let a = 0; a < 24; a++) {
          const cx = x + Math.cos(a * Math.PI / 12) * r, cy = y + Math.sin(a * Math.PI / 12) * r;
          if (wet(cx, cy) || !m8cCanWalk(cx, cy, 9)) continue;
          let ll = 0, rr2 = 0;
          while (ll < 96 && m8cCanWalk(cx - (ll + 12), cy, 9) && !wet(cx - (ll + 12), cy)) ll += 12;
          while (rr2 < 96 && m8cCanWalk(cx + (rr2 + 12), cy, 9) && !wet(cx + (rr2 + 12), cy)) rr2 += 12;
          if (ll + rr2 < 48) continue;
          const dd = (cx - x) * (cx - x) + (cy - y) * (cy - y);
          if (dd < bd) { bd = dd; best = [cx, cy]; }
        }
      }
      if (best) { x = best[0]; y = best[1]; }
    }
    const n = make(base, x, y, hasWalkers);
    n.uid = 'f' + k;
    { const av = m8cAvoidApron(n.x, n.y); n.x = av[0]; n.y = av[1]; }
    if (!hasWalkers) {
      /* 옛 데이터(바르셀로나·소항구) — 지금까지처럼 자리에서 좌우 왕복
         2026-12-19 — 데이터에 span(폭 대비 반경)이 있으면 그 폭으로만 왕복한다.
         (우물·표지판·배 등 소품을 넘어가지 않게 항구별로 왕복 폭을 잡아 둔다) */
      const lim = (base.span ? Math.max(0, Math.floor(base.span * d.w / 12) * 12) : 150);
      let l = 0, r = 0;
      while (l < lim && m8cCanWalk(x - (l + 12), y, 9) && !wet(x - (l + 12), y)) l += 12;
      while (r < lim && m8cCanWalk(x + (r + 12), y, 9) && !wet(x + (r + 12), y)) r += 12;
      if (l + r < 36) { l = 8; r = 8; }
      n.fixed = false; n.legacy = true;
      n.x0 = x - l; n.x1 = x + r;
      n.dir = (r >= l ? 1 : -1);
      n.face = n.dir > 0 ? 'right' : 'left';
      n.wait = Math.random() * 1.2;
    }
    list.push(n);
  });
  /* ② 걷는 NPC — walkers (경로 왕복) */
  if (hasWalkers) {
    d.walkers.forEach((w, k) => {
      const pts = (w.pts || []).map(q => [q[0] * d.w, q[1] * d.h]);
      if (pts.length < 2) return;
      let si = 0;
      for (let t = 0; t < pts.length; t++) {
        const p = pts[t];
        const farP = Math.hypot(p[0] - M8C.px, p[1] - M8C.py) > 70;
        const farN = !list.some(n => Math.hypot(p[0] - n.x, p[1] - n.y) < 70);
        if (farP && farN) { si = t; break; }
      }
      const n = make(w, pts[si][0], pts[si][1], false);
      n.uid = 'w' + k;
      /* 경로 꼭짓점이 문 앞·부두 입구에 걸치면 바닥으로 비켜 경로를 다시 잡는다 */
      n.pts = pts.map(q => m8cAvoidApron(q[0], q[1]));
      /* 2026-12-24 — 걷는 NPC의 경로 꼭짓점이 난간·물·다리 밖처럼 못 서는 자리면 가까운 보행칸으로 옮긴다.
         옮길 곳이 없으면 이 NPC는 세우지 않는다(낸간 위에 떠서 길을 막는 일 방지). */
      let npcOk = true;
      n.pts = n.pts.map(q => {
        if (typeof m8cNpcSafeSpot === 'function') {
          const s = m8cNpcSafeSpot(q[0], q[1], 120);
          if (!s) { npcOk = false; return q; }
          return s;
        }
        return q;
      });
      if (!npcOk) return;
      { const av = m8cAvoidApron(n.x, n.y); n.x = av[0]; n.y = av[1]; }
      if (typeof m8cNpcSafeSpot === 'function') { const s = m8cNpcSafeSpot(n.x, n.y, 90); if (!s) return; n.x = s[0]; n.y = s[1]; }
      n.pts[si] = [n.x, n.y];
      n.i = si; n.step = (si < pts.length - 1) ? 1 : -1;
      n.sp = w.sp || 42;
      n.wait = Math.random() * 0.8;
      n.face = 'down';
      list.push(n);
    });
  }
  return list;
}

/* 2026-12-23 — 문 앞(진입) 타일 금지 · 플레이어 접근 시 비켜주기.
   NPC 가 문 앞에 서서 입구를 막던 문제(선술집 8분 진입 불가)를 막는다. */
function m8cDoorApronNear(x, y, rad) {
  const d = (typeof M8C !== 'undefined') ? M8C.d : null;
  if (!d) return null;
  if (d.doors) for (const dd of d.doors) {
    const px = dd.x * d.w, py = (dd.ap != null ? dd.ap : dd.y * d.h + 26);
    if (Math.hypot(x - px, y - py) < (rad || 62)) return { x: px, y: py, d: dd };
  }
  /* 2026-12-23 — 부두 입구(출항 지점)도 문과 같이 비워 둔다 */
  if (d.dock) {
    const px = d.dock[0] * d.w, py = d.dock[1] * d.h;
    if (Math.hypot(x - px, y - py) < (rad || 62)) return { x: px, y: py, d: null, dock: 1 };
  }
  return null;
}
/* 2026-12-24 — NPC가 서도 되는 자리인지: 몸(반지름 5)이 보행 가능하고 물·물가 10px 안을 밟지 않는다.
   안 되면 주변 12~rad px를 훑어 가장 가까운 안전한 보행칸을 돌려준다. 없으면 null. */
function m8cNpcSafeSpot(x, y, rad) {
  const d = (typeof M8C !== 'undefined') ? M8C.d : null;
  if (!d) return [x, y];
  const water = (px, py) => (typeof m8cOnWater === 'function' && m8cOnWater(px, py));
  const ok = (px, py) => {
    if (px < 16 || py < 16 || px > d.w - 16 || py > d.h - 16) return false;
    if (water(px, py) || water(px - 10, py) || water(px + 10, py) || water(px, py - 10) || water(px, py + 10)) return false;
    if (typeof m8cCanWalk === 'function' && !m8cCanWalk(px, py, 5)) return false;
    return true;
  };
  if (ok(x, y)) return [x, y];
  for (let r = 12; r <= (rad || 120); r += 10) {
    for (let k = 0; k < 24; k++) {
      const a = k / 24 * Math.PI * 2;
      const nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r;
      if (ok(nx, ny)) return [nx, ny];
    }
  }
  return null;
}
/* 문 앞·부두 입구·좁은 길을 비워 두기 — NPC 시작 위치·경로 꼭짓점을 안전한 바닥으로 비킨다 */
function m8cAvoidApron(x, y) {
  const d = (typeof M8C !== 'undefined') ? M8C.d : null;
  if (!d || !m8cDoorApronNear(x, y, 62)) return [x, y];
  for (let r = 18; r <= 220; r += 14) {
    for (let k = 0; k < 20; k++) {
      const a = k / 20 * Math.PI * 2;
      const nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r;
      if (nx < 16 || ny < 16 || nx > d.w - 16 || ny > d.h - 16) continue;
      if (m8cOnWater && m8cOnWater(nx, ny)) continue;
      if (!m8cCanWalk(nx, ny, 8)) continue;
      if (m8cDoorApronNear(nx, ny, 66)) continue;
      /* 주변에 걸을 칸이 있어야 (좁은 통로 한가운데로 옮기지 않는다) */
      if (!m8cCanWalk(nx + 12, ny, 6) || !m8cCanWalk(nx - 12, ny, 6)) continue;
      return [nx, ny];
    }
  }
  return [x, y];
}
function m8cNpcYield(n, dt) {
  /* 문 앞이면 문에서, 플레이어가 가까우면 플레이어에서 멀어지는 쪽으로 한 걸음 비킨다 */
  const tryAway = (rx, ry, minD) => {
    const dx0 = n.x - rx, dy0 = n.y - ry, dist = Math.hypot(dx0, dy0);
    if (dist >= minD) return false;
    const st = 64 * dt;
    const dirs = dist < 1 ? [[0, 1], [0, -1], [1, 0], [-1, 0], [.7, .7], [-.7, .7]] : [[dx0 / dist, dy0 / dist]];
    for (const d of dirs) {
      const nx = n.x + d[0] * st, ny = n.y + d[1] * st;
      if (typeof m8cOnWater === 'function' && m8cOnWater(nx, ny)) continue;
      if (typeof m8cCanWalk === 'function' && !m8cCanWalk(nx, ny, 5)) continue;
      n.x = nx; n.y = ny; n.moving = true;
      n.walkFr = (n.walkFr + dt * 6.4) % 4;
      n.bob = Math.abs(Math.sin(n.walkFr * Math.PI / 2)) * -1.2;
      return true;
    }
    return false;
  };
  const dp = m8cDoorApronNear(n.x, n.y, 58);
  if (dp && tryAway(dp.x, dp.y, 62)) return true;
  if (Math.hypot(M8C.px - n.x, M8C.py - n.y) < 52) return tryAway(M8C.px, M8C.py, 56);
  return false;
}
function m8cTickWalkers(dt) {
  const list = M8C.npcs || [];
  for (const n of list) {
    if (n.fixed) { n.moving = false; n.walkFr = 0; if (m8cNpcYield(n, dt)) { /* 비켜섬 */ } continue; }
    if (m8cNpcYield(n, dt)) { if (n.wait > 0) n.wait = Math.min(n.wait, .2); continue; }
    if (n.wait > 0) { n.wait -= dt; n.moving = false; n.walkFr = 0; continue; }
    if (n.legacy) {
      const nx = n.x + n.dir * 20 * dt;
      /* 물 위·벽 위로는 한 걸음도 내딛지 않는다 */
      if ((typeof m8cOnWater === 'function' && m8cOnWater(nx, n.y)) ||
          (typeof m8cCanWalk === 'function' && !m8cCanWalk(nx, n.y, 9))) { n.dir = -n.dir; n.face = n.dir > 0 ? 'right' : 'left'; n.wait = .4; continue; }
      n.x = nx;
      if (n.x <= n.x0) { n.x = n.x0; n.dir = 1; n.face = 'right'; n.wait = .8 + Math.random() * 1.4; }
      else if (n.x >= n.x1) { n.x = n.x1; n.dir = -1; n.face = 'left'; n.wait = .8 + Math.random() * 1.4; }
      n.moving = true;
      n.walkFr = (n.walkFr + dt * 6.4) % 4;
      n.bob = Math.abs(Math.sin(n.walkFr * Math.PI / 2)) * -1.2;
      continue;
    }
    /* 경로 왕복 — 꼭짓점에 닿으면 다음 꼭짓점으로, 양 끝에서는 잠시 쉬고 되돌아간다 */
    const tgt = n.pts[n.i + n.step];
    if (!tgt) { n.step = -n.step; continue; }
    const dx = tgt[0] - n.x, dy = tgt[1] - n.y, d = Math.hypot(dx, dy);
    if (d < 4) {
      n.i += n.step;
      if (n.i <= 0) { n.i = 0; n.step = 1; n.wait = .7 + Math.random() * 1.2; }
      else if (n.i >= n.pts.length - 1) { n.i = n.pts.length - 1; n.step = -1; n.wait = .7 + Math.random() * 1.2; }
      n.moving = false;
      continue;
    }
    /* 주인공과 겹치지 않게 — 가까우면 멈추지 않고 비켜서 지나가게 한다 */
    if (Math.hypot(M8C.px - n.x, M8C.py - n.y) < 46) { n.moving = false; continue; }
    const nx = n.x + dx / d * n.sp * dt, ny = n.y + dy / d * n.sp * dt;
    if (typeof m8cOnWater === 'function' && m8cOnWater(nx, ny)) { n.step = -n.step; n.wait = .3; continue; }
    if (typeof m8cCanWalk === 'function' && !m8cCanWalk(nx, ny, 5)) { n.step = -n.step; n.wait = .3; continue; }
    n.x = nx; n.y = ny;
    if (Math.abs(dx) > Math.abs(dy)) n.face = dx > 0 ? 'right' : 'left';
    else n.face = dy > 0 ? 'down' : 'up';
    n.moving = true;
    n.walkFr = (n.walkFr + dt * 6.4) % 4;
    n.bob = Math.abs(Math.sin(n.walkFr * Math.PI / 2)) * -1.2;
  }
}

/* 시트 그리기 — 발끝(nx, ny) 기준, 4방향 행(0=아래 1=위 2=옆)
   옆모습 시트가 보는 쪽(S.dir)과 실제로 걷는 쪽이 다를 때만 좌우 반전한다 */
function m8cDrawWalker(n, nx, ny) {
  const S = M8NPCSHEET[n.sheet] || M8NPCSHEET[n.reg] || M8NPCSHEET.med;
  const im = IMG['c.' + S.key];
  const fr = n.moving ? Math.floor(n.walkFr) : 0;
  const face = n.face || 'down';
  const row = face === 'down' ? 0 : (face === 'up' ? 1 : 2);
  const flip = (S.dir === 'right') ? (face === 'left') : (face === 'right');
  const sc = S.sc || M8NPC_SCALE;
  const w = Math.round(S.fw * sc), h = Math.round(S.fh * sc);
  ctx.save();
  ctx.globalAlpha = .26; ctx.fillStyle = '#04080f';
  ctx.beginPath(); ctx.ellipse(nx, ny - 2, 18, 6.5, 0, 0, TAU); ctx.fill();
  ctx.restore();
  if (!im || !im.naturalWidth) return;
  const bobY = n.moving && Math.floor(n.walkFr) % 2 ? 1 : 0;
  ctx.save();
  if (flip) { ctx.translate(Math.round(nx), 0); ctx.scale(-1, 1); }
  ctx.drawImage(im, fr * S.fw, row * S.fh, S.fw, S.fh,
                flip ? -Math.round(w / 2) : Math.round(nx - w / 2),
                Math.round(ny - h + 3 * sc + (n.bob || 0) + bobY), w, h);
  ctx.restore();
}
