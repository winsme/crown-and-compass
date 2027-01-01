/* ---- rooms — 16비트 탑다운 실내 엔진 + 여관·조선소·교역소 ---- */
/* =========================================================================
   16비트 탑다운 실내 — 시안 그대로의 룸 배경 + 좌표 매핑 + 보행/충돌
   ========================================================================= */
function portDoorOld(at) {
  const b = PORT.blds.find(x => x.door === at);
  return b ? { x: b.x, y: b.y + 32 } : null;
}
/* 실내 좌표계: 시안 원본 픽셀. map 으로 캔버스 좌표로 변환한다. */
const ROOMCFG = { top: 215, psc: 1.96 };   /* 상단 HUD 바(199) + 여유 16 아래부터 실내를 그린다 — 위풍 NPC 머리·말풍선이 HUD에 가리지 않게 */

const ROOMS = {
  tavern: {
    bg: 'room.tavern', map: { sx: 21, sy: 52, sc: 0.6245, dx: 35 },
    walk: [[52, 400, 1020, 1150], [455, 1090, 645, 1255]],
    solid: [[380, 185, 520, 220], [58, 48, 278, 355], [412, 392, 392, 74],
            [58, 468, 228, 322], [106, 742, 90, 92], [82, 848, 245, 218],
            [772, 652, 242, 302], [872, 172, 145, 252], [872, 438, 130, 110]],
    door: [455, 1090, 190, 165], spawn: [545, 1110],
    talk: { at: [560, 430], who: '몰리', head: [560, 200] },
    exit: () => SCENES.port.enter({ at: portDoor(ROOMRET.tavern || 'tavern') }),
  },
  shipyard: {
    bg: 'room.shipyard', map: { sx: 28, sy: 37, sc: 0.6178, dx: 42 },
    walk: [[335, 470, 630, 1200], [625, 1010, 900, 1195]],
    solid: [[28, 590, 305, 330], [36, 900, 305, 185], [56, 1055, 145, 145], [168, 1075, 175, 125],
            [615, 165, 395, 845], [648, 1045, 125, 85], [885, 1075, 110, 125]],
    door: [420, 1180, 165, 120], spawn: [500, 1140],
    talk: { at: [470, 560], who: '하킨', head: [470, 430] },
    exit: () => SCENES.port.enter({ at: portDoor(ROOMRET.shipyard || 'shipyard') }),
  },
  trade: {
    bg: 'room.trade', map: { sx: 52, sy: 46, sc: 0.6231, dx: 54 },
    walk: [[290, 430, 715, 1200], [400, 1130, 545, 1255]],
    solid: [[222, 225, 585, 200], [52, 265, 185, 545], [52, 725, 235, 385], [162, 1015, 170, 145],
            [698, 365, 325, 345], [735, 695, 285, 315], [765, 1015, 195, 155]],
    door: [390, 1180, 165, 120], spawn: [470, 1140],
    talk: { at: [540, 430], who: '웰스', head: [540, 200] },
    exit: () => SCENES.port.enter({ at: portDoor(ROOMRET.trade || 'warehouse') }),
  },
};
const ROOMRET = {};
const ROOMST = {
  tavern: { x: 545, y: 1110, dir: 'up', ph: 0, mv: false, near: false },
  shipyard: { x: 500, y: 1140, dir: 'up', ph: 0, mv: false, near: false },
  trade: { x: 470, y: 1140, dir: 'up', ph: 0, mv: false, near: false },
};
const TAV = { get player() { return ROOMST.tavern; }, get near() { return ROOMST.tavern.near ? { type: 'molly' } : null; }, molly: { x: 560, y: 200 } };

function rmX(R, x) { return R.map.dx + (x - R.map.sx) * R.map.sc; }
function rmY(R, y) { return (R.map.dy != null ? R.map.dy : ROOMCFG.top) + (y - R.map.sy) * R.map.sc; }

function roomCanStand(k, x, y) {
  const R = ROOMS[k];
  let inside = false;
  for (const w of R.walk) {
    if (x > w[0] + 10 && x < w[2] - 10 && y > w[1] + 8 && y < w[3] - 8) { inside = true; break; }
    if (x > w[0] - 12 && x < w[2] + 12 && y > w[1] - 12 && y < w[3] + 12) { inside = 'edge'; }
  }
  if (!inside) return false;
  for (const s of R.solid) {
    /* 아래(정면) 여백 44: 주인공이 커진 만큼(1.61→1.96) 발끝이 가구 앞면에 걸치지 않도록 */
    if (x > s[0] - 14 && x < s[0] + s[2] + 14 && y > s[1] - 10 && y < s[1] + s[3] + 44) return false;
  }
  return true;
}

/* =========================================================================
   1.1.29 (#2) — 실내 바닥 탭 이동
   방 좌표계(rmX/rmY)로 왕복 변환해, 탭한 바닥까지 보행 격자 BFS 경로로 걸어간다.
   길(서 있을 수 있는 바닥)을 누른 것이 아니면 무시한다.
   ========================================================================= */
function roomWalkGrid(k) {
  const R = ROOMS[k];
  if (R._wg) return R._wg;
  const C = 10;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const w of (R.walk || [])) { x0 = Math.min(x0, w[0]); y0 = Math.min(y0, w[1]); x1 = Math.max(x1, w[2]); y1 = Math.max(y1, w[3]); }
  if (!isFinite(x0)) return null;
  x0 = Math.floor(x0 / C) * C; y0 = Math.floor(y0 / C) * C;
  const cols = Math.ceil((x1 - x0) / C) + 1, rows = Math.ceil((y1 - y0) / C) + 1;
  const g = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = x0 + (c + .5) * C, y = y0 + (r + .5) * C;
    if (roomCanStand(k, x, y)) g[r * cols + c] = 1;
  }
  R._wg = { g: g, cols: cols, rows: rows, x0: x0, y0: y0, C: C };
  return R._wg;
}
function roomNearestCell(W, x, y, maxR) {
  const c0 = Math.max(0, Math.min(W.cols - 1, Math.floor((x - W.x0) / W.C))), r0 = Math.max(0, Math.min(W.rows - 1, Math.floor((y - W.y0) / W.C)));
  if (W.g[r0 * W.cols + c0]) return [c0, r0];
  let best = null, bd = 1e9;
  for (let rad = 1; rad <= maxR; rad++) {
    for (let dr = -rad; dr <= rad; dr++) for (let dc = -rad; dc <= rad; dc++) {
      const c = c0 + dc, r = r0 + dr;
      if (c < 0 || r < 0 || c >= W.cols || r >= W.rows) continue;
      if (!W.g[r * W.cols + c]) continue;
      const dd = dc * dc + dr * dr;
      if (dd < bd) { bd = dd; best = [c, r]; }
    }
    if (best && rad * rad >= bd) break;
  }
  return best;
}
function roomPathFind(k, tx, ty) {
  const R = ROOMS[k], p = ROOMST[k], W = roomWalkGrid(k);
  if (!W) return null;
  const st = roomNearestCell(W, p.x, p.y, 5), gl = roomNearestCell(W, tx, ty, 3);
  if (!st || !gl) return null;
  const s0 = st[1] * W.cols + st[0], g0 = gl[1] * W.cols + gl[0];
  const prev = new Int32Array(W.cols * W.rows).fill(-1);
  const q = [s0]; prev[s0] = s0;
  let found = false;
  for (let h = 0; h < q.length; h++) {
    const cur = q[h]; if (cur === g0) { found = true; break; }
    const c = cur % W.cols, r = (cur - c) / W.cols;
    for (const dv of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const cc = c + dv[0], rr = r + dv[1];
      if (cc < 0 || rr < 0 || cc >= W.cols || rr >= W.rows) continue;
      const ni = rr * W.cols + cc;
      if (!W.g[ni] || prev[ni] >= 0) continue;
      prev[ni] = cur; q.push(ni);
    }
  }
  if (!found) return null;
  const pts = [];
  for (let cur = g0; ; cur = prev[cur]) { const c = cur % W.cols, r = (cur - c) / W.cols; pts.push({ x: W.x0 + (c + .5) * W.C, y: W.y0 + (r + .5) * W.C }); if (cur === s0) break; }
  pts.reverse();
  /* 시야가 트인 곳까지 건너뛰어(룸 캔바스 검사) 경로를 다듬는다 */
  const freeLine = (a, b) => {
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 6));
    for (let i = 1; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n; if (!roomCanStand(k, x, y)) return false; }
    return true;
  };
  const out = []; let i = 0;
  while (i < pts.length) {
    out.push(pts[i]);
    if (i >= pts.length - 1) break;
    let j = Math.min(pts.length - 1, i + 16);
    for (; j > i + 1; j--) if (freeLine(pts[i], pts[j])) break;
    i = j;
  }
  /* 탭한 자리가 설 수 있는 곳이면 그 자리까지 정확히 */
  if (roomCanStand(k, tx, ty)) out.push({ x: tx, y: ty });
  return out;
}
function roomTapWalk(lx, ly) {
  const k = (typeof S !== 'undefined' && S) ? (S.mode || '') : '';
  if (!k || typeof ROOMS === 'undefined' || !ROOMS[k] || !ROOMST[k]) return false;
  try { if (document.querySelector('.modal:not(.hidden)') || document.querySelector('#dlg:not(.hidden)')) return false; } catch (e) { }
  const R = ROOMS[k], p = ROOMST[k], M = R.map || {}, sc = M.sc || 1;
  const dy0 = (M.dy != null ? M.dy : ROOMCFG.top);
  /* 화면(논리) 좌표 → 방 좌표 */
  const tx = (lx - (M.dx || 0)) / sc + (M.sx || 0), ty = (ly - dy0) / sc + (M.sy || 0);
  const bh = R.bgRect ? R.bgRect[3] : 960;
  if (ty < -20 || ty > bh + 20) return false;
  if (!roomCanStand(k, tx, ty)) {
    /* 살짝 빗나간 탭은 방 좌표 18px 안의 가장 가까운 바닥으로 */
    let best = null, bd = 1e9;
    for (let r = 5; r <= 18; r += 4) {
      for (let a = 0; a < 12; a++) {
        const th = a * TAU / 12, x = tx + Math.cos(th) * r, y = ty + Math.sin(th) * r;
        if (!roomCanStand(k, x, y)) continue;
        const dd = Math.hypot(x - tx, y - ty);
        if (dd < bd) { bd = dd; best = [x, y]; }
      }
      if (best) break;
    }
    if (!best) return false;
    const pth = roomPathFind(k, best[0], best[1]);
    if (!pth || !pth.length) return false;
    p.path = pth; return true;
  }
  const pth = roomPathFind(k, tx, ty);
  if (!pth || !pth.length) return false;
  p.path = pth;
  return true;
}

function roomTick(k, dt) {
  const R = ROOMS[k], p = ROOMST[k];
  advanceTime(dt * 1.6);
  const sp = 300;                     /* 시안 픽셀/초 */
  let dx = (IN.right - IN.left), dy = (IN.down - IN.up);
  if (dx && dy) { dx *= .7071; dy *= .7071; }
  let moved = false;
  /* 1.1.29 (#2) — 탭 이동 경로가 있으면 그 길을 따라 걷는다(방향키를 누르면 즉시 수동) */
  if (p.path && p.path.length) {
    if (dx || dy) { p.path = null; }
    else {
      let step = sp * dt;
      let guard = 0;
      while (step > 0 && p.path.length && guard++ < 8) {
        const w = p.path[0], ddx = w.x - p.x, ddy = w.y - p.y, dl = Math.hypot(ddx, ddy);
        if (dl <= step || dl < 0.001) { p.x = w.x; p.y = w.y; step -= dl; p.path.shift(); }
        else {
          p.x += ddx / dl * step; p.y += ddy / dl * step; step = 0;
          if (Math.abs(ddx) > Math.abs(ddy)) p.dir = ddx > 0 ? 'right' : 'left'; else p.dir = ddy > 0 ? 'down' : 'up';
        }
        moved = true;
      }
      if (!p.path.length) p.path = null;
    }
  }
  if (!moved && (dx || dy)) {
    if (dx) { const nx = p.x + dx * sp * dt; if (roomCanStand(k, nx, p.y)) { p.x = nx; moved = true; } }
    if (dy) { const ny = p.y + dy * sp * dt; if (roomCanStand(k, p.x, ny)) { p.y = ny; moved = true; } }
  }
  p.mv = moved;
  if (moved) {
    p.ph = (p.ph + dt * 7.2) % 4;
    if (dx || dy) { if (Math.abs(dx) > Math.abs(dy)) p.dir = dx > 0 ? 'right' : 'left'; else p.dir = dy > 0 ? 'down' : 'up'; }
  } else { p.ph = 0; }
  if (R.talks) {
    let best = null, bd = 999;
    /* 1.1.29 (#5) — 바로 옆에 서 있고도 「가까이 가세요」가 반복되던 것: 대화 반경을 넓히고(＋45px)
       안내인 몸 바로 옆(반경 안)에 서 있으면 대화점 거리와 무관하게 대화할 수 있다. */
    const tr2 = (R.talkR || 200) + 45;
    for (const tk of R.talks) {
      const d = dist(p.x, p.y, tk.at[0], tk.at[1]);
      if (d < tr2 && d < bd) { bd = d; best = tk; }
    }
    if (!best && R.npcs && R.npcs.length) {
      for (const n of R.npcs) {
        if (dist(p.x, p.y, n.x, n.y) < tr2 + 30) { best = R.talks[0]; break; }
      }
    }
    p.nearTalk = best;
    p.near = !!best;
  } else {
    p.near = dist(p.x, p.y, R.talk.at[0], R.talk.at[1]) < 255;
    p.nearTalk = p.near ? { id: 'main' } : null;
  }
  /* 1.1.29 (#57) — 자유 항해 접객원: 그 앞에 다가서면 주인 대신 접객원과 대화한다 */
  if (R.hostess) {
    const hd = dist(p.x, p.y, R.hostess.at[0], R.hostess.at[1]);
    if (hd < (R.hostess.r || 150)) { p.nearTalk = R.hostess.talk; p.near = true; }
  }
  setActDisabled('act', !p.near);
  const D = R.door;
  if (p.y >= D[1] && p.x > D[0] - 10 && p.x < D[0] + D[2] + 10 && IN.down) {
    if (!R._exitT || performance.now() - R._exitT > 1400) {
      R._exitT = performance.now();
      IN.down = 0;
      R.exit();
    }
  }
}

/* 1.1.29 Phase5 — 실내 인물 발밑 접지 그림자: 바깥은 넓고 옅게, 중심은 진하게 두 겹으로 찍어 바닥에 붙어 보이게 */
function roomContactShadow(cx, cy, rx, ry) {
  try {
    ctx.save(); ctx.fillStyle = '#000';
    ctx.globalAlpha = .26;
    ctx.beginPath(); ctx.ellipse(cx, cy + ry * 0.25, rx * 1.28, ry * 1.55, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = .46;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.restore();
  } catch (e) { }
}
function roomDraw(k, t) {
  const R = ROOMS[k], p = ROOMST[k], sc = R.map.sc, pad = ROOMCFG.psc;
  const bgi = IMG[R.bg];
  if (bgi && bgi.complete) {
    /* 배경이 화면보다 짧으면(720×863 · 720×960) 아래를 바닥 띠로 이어 붙이고 어둡게 가라앉힌다 */
    /* 배경은 좌표계(map.dy 또는 ROOMCFG.top)와 같은 y에서 그린다 — 배경과 인물 좌표가 어긋나지 않게 */
    const baseTop = (R.map.dy != null ? R.map.dy : ROOMCFG.top);
    const bx = R.bgRect ? R.bgRect[0] : 0, by = baseTop + (R.bgRect ? R.bgRect[1] : 0);
    const bw = R.bgRect ? R.bgRect[2] : 720, bh = R.bgRect ? R.bgRect[3] : 863;
    ctx.drawImage(bgi, bx, by, bw, bh);
    const extra = (CH - 286) - (by + bh);
    if (extra > 0) {
      /* 아트(720×863 · 720×960) 아래 남는 화면은 가구를 복제하지 않고,
         방의 바닥색 기운만 살린 '어두운 석조 바닥 + 비네트'로 깔끔히 마감한다. */
      /* 방 색기와 무관하게 중립 석조 톤 — 카펫·가구 색이 번지지 않게 고정 */
      R._floorCol = R._floorCol || 'rgb(64,58,50)';
      ctx.fillStyle = R._floorCol;
      ctx.fillRect(0, by + bh, 720, extra);
      const eg = ctx.createLinearGradient(0, by + bh, 0, by + bh + extra);
      eg.addColorStop(0, 'rgba(0,0,0,0)');
      eg.addColorStop(.30, 'rgba(6,5,4,.16)');
      eg.addColorStop(.68, 'rgba(5,4,4,.38)');
      eg.addColorStop(1, 'rgba(4,4,5,.62)');
      ctx.fillStyle = eg;
      ctx.fillRect(0, by + bh, 720, extra);
      /* 이음새 — 벽 그늘이 바닥으로 떨어지듯 짧게 덮는다 */
      const sg = ctx.createLinearGradient(0, by + bh, 0, by + bh + 46);
      sg.addColorStop(0, 'rgba(0,0,0,.62)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, by + bh, 720, 42);
      /* 좌우 가장자리 비네트 */
      const vg = ctx.createLinearGradient(0, 0, 720, 0);
      vg.addColorStop(0, 'rgba(0,0,0,.42)'); vg.addColorStop(.16, 'rgba(0,0,0,0)');
      vg.addColorStop(.84, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.42)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, by + bh, 720, extra);
    }
  }
  /* 촛불 일렁임 (아주 약하게) */
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const L of (R.flick || [])) {
    const f = L[3] * (.75 + Math.sin(t * 2.4 + L[0]) * .25);
    const cx = rmX(R, L[0]), cy = rmY(R, L[1]), r = L[2] * sc;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, 'rgba(255,190,110,' + f.toFixed(3) + ')');
    g.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  ctx.restore();
  /* 인물 — npc(R.npcs)와 플레이어를 발끝 y 로 정렬해 그린다 (원경 인물이 앞 인물에 가리지 않도록) */
  const items = [];
  for (const n of (R.npcs || [])) {
    const ni = IMG[n.spr]; if (!ni || !ni.complete) continue;
    const z = n.z || 1, w = ni.width * z, h = ni.height * z;
    const cx = rmX(R, n.x), cy = rmY(R, n.y);
    items.push({ y: cy, f: () => {
      const bob = n.bob ? Math.sin(t * 1.5 + n.x * .07) * 1.2 : 0;
      /* 1.1.29 Phase5(사용자 지적: NPC 가 허공에 떠 보임) — 발밑 접지 그림자를 두 겹(부드러운 바깥 + 진한 중심)으로 또렷하게 */
      roomContactShadow(cx, cy - 1, Math.max(12, w * .32), Math.max(4.5, w * .085));
      ctx.drawImage(ni, Math.round(cx - w / 2), Math.round(cy - h + bob + (n.dy || 0)), w, h);
    } });
  }
  const wf = p.mv ? heroWalkKey((p.dir === 'left' || p.dir === 'right' ? 'side' : p.dir), Math.floor(p.ph))
                  : heroIdleKey((p.dir === 'left' || p.dir === 'right' ? 'side' : p.dir));
  const im = IMG[wf];
  /* 48_cutscenes — 컷신 중에는 서 있는 주인공을 건너뛰고 무릎 꿇은 포즈가 그 자리에 그려진다 */
  const cutHide = (typeof cutHeroHidden === 'function' && cutHeroHidden(k));
  if (!cutHide && im && im.complete) {
    const w = 36 * pad, h = 54 * pad;
    const cx = rmX(R, p.x), cy = rmY(R, p.y);
    items.push({ y: cy, f: () => {
      /* 1.1.29 Phase5(사용자 지적: 주인공이 허공에 떠 보임) — 발밑 접지 그림자(두 겹)를 또렷하게 */
      roomContactShadow(cx, cy - 1, Math.max(14, w * .32), 5.8);
      const x = cx - w / 2, y = cy - h + (p.mv && Math.floor(p.ph) % 2 ? 1 : 0);
      if (p.dir === 'left') {
        ctx.save(); ctx.translate(x + w / 2, 0); ctx.scale(-1, 1); ctx.translate(-(x + w / 2), 0);
        ctx.drawImage(im, x, y, w, h); ctx.restore();
      } else ctx.drawImage(im, x, y, w, h);
    } });
  }
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.f();
  /* 말풍선 — 가까이 가면, 또는 이 방에서 기다리는 스토리 씬이 있으면(! 표식)
     1.1.29 (#4) — '!' 가 NPC 얼굴이나 주인공 등을 가리지 않도록 실제 NPC 스프라이트 꼭대기(머리) 위로 올리다. */
  if (!cutHide) {
    const hd = (p.nearTalk && p.nearTalk.head) || (R.talk && R.talk.head);
    const _qHere = (typeof m9PendingHere === 'function') && m9PendingHere();
    if (hd && (p.near || _qHere)) {
      let bx = rmX(R, hd[0]), by = rmY(R, hd[1]) - 10;
      try {
        let n0 = null, nd = 1e9;
        for (const n of (R.npcs || [])) { const dd2 = Math.hypot(n.x - hd[0], n.y - hd[1]); if (dd2 < nd) { nd = dd2; n0 = n; } }
        if (n0) {
          const ni = IMG[n0.spr], z = n0.z || 1;
          const hh = (ni && ni.height ? ni.height : 150) * z;
          const top = rmY(R, n0.y) - hh;
          bx = rmX(R, n0.x);
          by = Math.min(by, top - 22);
        }
      } catch (e) { }
      bubble(bx, by);
    }
  }
}

function roomEnter(k, ret) {
  const R = ROOMS[k], p = ROOMST[k];
  /* 2026-12-23(4차) — 실내에 들어올 때 배경·주인공 스프라이트를 미리 요청한다.
     (지연 로딩 빌드에서 스프라이트가 아직 없으면 roomDraw 가 주인공을 건너뛰어 ‘실내 캐릭터 미표시’가 됐다) */
  try {
    if (typeof warm === 'function') {
      const ws = [R.bg];
      for (const d of ['up', 'down', 'side']) ws.push(heroIdleKey(d));
      for (const d of ['up', 'down', 'side']) ws.push(heroWalkKey(d, 0));
      warm(ws);
    }
  } catch (e) { }
  if (ret) ROOMRET[k] = ret;
  p.x = R.spawn[0]; p.y = R.spawn[1]; p.dir = 'up'; p.ph = 0; p.mv = false; p.near = false;
  p.path = null;   /* 1.1.29 (#2) — 방에 새로 들어오면 이전 탭 이동 경로를 지운다 */
  R._exitT = 0;
}

SCENES.tavern = {
  enter(opts) {
    if (typeof TAVX !== 'undefined') TAVX.where = 'london';
    S.mode = 'tavern';
    roomEnter('tavern', opts && opts.ret);
    /* 1.1.29 (#57) — 자유 항해에서만 런던 「닻과 청어」 접객원(넬)이 주점 안에 선다 */
    try { if (typeof hostessRoomEnsure === 'function') hostessRoomEnsure('tavern', 'tavern'); } catch (e) { }
    uiMode('tavern');
    $('#hud').classList.remove('slim');
    tavernSetActs();
    closeDialog();
  },
  tick(dt) { roomTick('tavern', dt); },
  draw() { roomDraw('tavern', performance.now() / 1000); }
};
SCENES.shipyard = {
  enter(opts) {
    S.mode = 'shipyard';
    roomEnter('shipyard', opts && opts.ret);
    uiMode('tavern');
    $('#hud').classList.remove('slim');
    $('#autobanner').classList.remove('show');
    closeDialog();
    shipyardActs();
  },
  tick(dt) { roomTick('shipyard', dt); },
  draw() { roomDraw('shipyard', performance.now() / 1000); }
};
SCENES.trade = {
  enter(opts) {
    S.mode = 'trade';
    roomEnter('trade', opts && opts.ret);
    uiMode('tavern');
    $('#hud').classList.remove('slim');
    $('#autobanner').classList.remove('show');
    closeDialog();
    tradeActs();
  },
  tick(dt) { roomTick('trade', dt); },
  draw() { roomDraw('trade', performance.now() / 1000); }
};