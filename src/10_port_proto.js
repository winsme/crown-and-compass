/* ---- port(구 프로토타입 거리) — 런던 부두 체험판 렌더러 ---- */
/* =========================================================================
   런던 부두 · 광장 (도보 탐험)
   ========================================================================= */
const PORT = {
  W: 1300, H: 1280, quayY: 762,
  pier: { x0: 300, x1: 664, y0: 758, y1: 848 },
  blds: [
    { k: 'tavern', x: 206, y: 558, label: '닻과 청어', door: 'tavern' },
    { k: 'shipyard', x: 606, y: 558, label: '조선소', door: 'shipyard' },
    { k: 'warehouse', x: 1006, y: 558, label: '창고', door: 'warehouse' },
  ],
  props: [
    { k: 'taversign', x: 348, y: 596 }, { k: 'barrel', x: 74, y: 606 },
    { k: 'crates', x: 402, y: 590 }, { k: 'crates', x: 812, y: 588 },
    { k: 'barrel', x: 1160, y: 600 }, { k: 'crates', x: 1224, y: 590 },
    { k: 'lamp', x: 262, y: 650 }, { k: 'lamp', x: 400, y: 652 },
    { k: 'lamp', x: 830, y: 650 }, { k: 'lamp', x: 1150, y: 660 },
    { k: 'stall', x: 96, y: 700 }, { k: 'stall', x: 1120, y: 706 },
    { k: 'signpost', x: 186, y: 738 }, { k: 'barrel', x: 372, y: 726 },
    { k: 'crates', x: 742, y: 722 }, { k: 'chest', x: 560, y: 726 },
    { k: 'net', x: 900, y: 742 }, { k: 'barrel', x: 1000, y: 730 },
    { k: 'crates', x: 1092, y: 744 }, { k: 'net', x: 470, y: 748 },
    { k: 'barrel', x: 268, y: 748 }, { k: 'crates', x: 960, y: 596 },
  ],
  npcs: [
    { k: 'docker', x: 388, y: 812, name: '부두 노동자 벤', lines: ['선장님, 오늘 물결이 사납습니다. 템스 어귀는 안개가 짙어요.', '「붉은 갈고리」라 불리는 해적선이 요즘 서쪽 바다를 맴돈다더군요.'] },
    { k: 'official', x: 1050, y: 624, name: '항만 관리인 그레고리', lines: ['호크 선장. 빚 문서는 아직 관청 서랍에 있습니다.', '사략 허가를 받으러 왔다면, 왕실 심사관을 먼저 만나야 합니다.'] },
  ],
  ship: { x: 648, y: 878 },
  start: { x: 520, y: 668 },
  player: { x: 520, y: 668, dir: 'down', bob: 0, walkT: 0 },
  cam: { x: 0, y: 0 },
  near: null,
  parts: [],
};

function portCam() {
  PORT.cam.x = clamp(PORT.player.x - CW / 2, 0, PORT.W - CW);
  PORT.cam.y = 0;
}
function portSolidRects() {
  const r = [];
  for (const b of PORT.blds) {
    const m = MET['b.' + b.k];
    r.push({ x: b.x - m.w / 2 + 10, y: b.y - 24, w: m.w - 20, h: 24 });
  }
  for (const p of PORT.props) {
    const m = MET['p.' + p.k];
    if (!m) continue;
    r.push({ x: p.x - m.w * 0.32, y: p.y - m.h * 0.2, w: m.w * 0.64, h: m.h * 0.18 });
  }
  return r;
}
let SOLID_PORT = null;

function canWalk(x, y, r) {
  if (x < 26 || x > PORT.W - 26) return false;
  const pr = PORT.pier;
  const onPier = (x > pr.x0 + 10 && x < pr.x1 - 10 && y > pr.y0 - 4 && y < pr.y1 + 40);
  const street = (y > 566 && y < PORT.quayY - 10);
  if (!street && !onPier) return false;
  if (!SOLID_PORT) SOLID_PORT = portSolidRects();
  for (const s of SOLID_PORT) {
    if (x + r > s.x && x - r < s.x + s.w && y > s.y - 2 && y - r < s.y + s.h) return false;
  }
  return true;
}

SCENES.port = {
  enter(opts) {
    S.mode = 'port';
    $('#title').classList.add('hidden');
    uiMode('port');
    $('#hud').classList.remove('slim');
    SOLID_PORT = null;
    PORT._upGhost = !!IN.up;
    PORT._lbl = null;
    if (opts && opts.at) { PORT.player.x = opts.at.x; PORT.player.y = opts.at.y; PORT.player.dir = 'down'; }
    else { PORT.player.x = PORT.start.x; PORT.player.y = PORT.start.y; PORT.player.dir = 'down'; }
    $('#autobanner').classList.remove('show');
    portCam();
    portSetActs();
    syncHUD();
    closeDialog();
  },
  tick(dt) {
    advanceTime(dt * 1.6);
    const p = PORT.player, sp = 170;
    let dx = (IN.right - IN.left), dy = (IN.down - IN.up);
    if (dx && dy) { dx *= 0.707; dy *= 0.707; }
    const nx = p.x + dx * sp * dt, ny = p.y + dy * sp * dt;
    if (canWalk(nx, p.y, 16)) p.x = nx;
    if (canWalk(p.x, ny, 16)) p.y = ny;
    p.mv = false;
    if (dx || dy) {
      p.walkT += dt * 9;
      p.bob = Math.abs(Math.sin(p.walkT)) * -1.6;
      if (Math.abs(dx) > Math.abs(dy)) p.dir = dx > 0 ? 'right' : 'left';
      else p.dir = dy > 0 ? 'down' : 'up';
      p.mv = true;
      if (Math.random() < dt * 6) PORT.parts.push({ x: p.x + rnd(-6, 6), y: p.y, t: 0, life: .5 });
    } else { p.bob *= 0.9; p.walkT = 0; }
    for (const q of PORT.parts) q.t += dt;
    PORT.parts = PORT.parts.filter(q => q.t < q.life);
    portCam();
    let best = null, bd = 116;
    for (const b of PORT.blds) {
      const d = dist(p.x, p.y, b.x, b.y - 4);
      if (d < bd) { bd = d; best = { type: 'door', b }; }
    }
    for (const n of PORT.npcs) {
      const d = dist(p.x, p.y, n.x, n.y);
      if (d < bd) { bd = d; best = { type: 'npc', n }; }
    }
    for (const pr of PORT.props) {
      if (pr.k !== 'signpost' && pr.k !== 'chest') continue;
      const d = dist(p.x, p.y, pr.x, pr.y);
      if (d < 92 && d < bd) { bd = d; best = { type: 'prop', pr }; }
    }
    const ds = dist(p.x, p.y, PORT.ship.x, PORT.ship.y - 60);
    if (ds < 152) best = { type: 'ship' };
    PORT.near = best;
    setActDisabled('act', !best);
    // 라벨: 정박지 앞이면 출항하기, 그 밖에는 대화하기
    const lbl = !best ? '대화하기' : (best.type === 'ship' ? '출항하기' : '대화하기');
    if (PORT._lbl !== lbl) { PORT._lbl = lbl; setActLabel('act', lbl); }
    // 문 바로 앞에서 ▲(W) → 별도 버튼 없이 실내로
    if (!IN.up) PORT._upGhost = false;
    if (IN.up && !PORT._upGhost && best && best.type === 'door') {
      const b = best.b;
      if (Math.abs(p.x - b.x) < 56 && p.y > b.y - 46) { portEnterDoor(b); return; }
    }
  },
  draw() {
    const cam = PORT.cam, ph = phaseNow(), t = performance.now() / 1000;
    const qy = PORT.quayY;

    // ---- 바다 ----
    ctx.save();
    ctx.beginPath(); ctx.rect(0, qy + 48, CW, CH - qy - 48); ctx.clip();
    ctx.fillStyle = '#0b2a47'; ctx.fillRect(0, qy + 48, CW, CH - qy);
    drawOcean({ x: cam.x, y: (t * 9) % 520 }, t, { dens: .85, alpha: .9 });
    // 수면 반사 (등불·달빛)
    for (const lx of [262, 400, 830, 1150]) {
      const sx = lx - cam.x;
      const ph = .55 + Math.sin(t * 1.6 + lx) * .18;
      const rgw = ctx.createLinearGradient(0, qy + 50, 0, qy + 230);
      rgw.addColorStop(0, 'rgba(255,196,110,' + (.20 * ph) + ')');
      rgw.addColorStop(1, 'rgba(255,180,90,0)');
      ctx.fillStyle = rgw; ctx.fillRect(sx - 26, qy + 50, 52, 180);
      ctx.strokeStyle = 'rgba(255,214,140,' + (.26 * ph) + ')';
      for (let i = 0; i < 7; i++) {
        const yy = qy + 62 + i * 18 + Math.sin(t * 2 + i) * 2;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sx - 14 - i, yy); ctx.lineTo(sx + 14 + i, yy); ctx.stroke();
      }
    }
    const wg = ctx.createLinearGradient(0, qy + 48, 0, CH);
    wg.addColorStop(0, 'rgba(8,28,52,.20)'); wg.addColorStop(1, 'rgba(3,12,26,.55)');
    ctx.fillStyle = wg; ctx.fillRect(0, qy + 48, CW, CH - qy);
    ctx.restore();

    // ---- 거리 바닥 ----
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, CW, qy); ctx.clip();
    ctx.fillStyle = '#6a5a44'; ctx.fillRect(0, 0, CW, qy);
    ctx.save();
    ctx.scale(.62, .62);
    ctx.translate(-((cam.x * .62) % TSZ.stone), 0);
    ctx.fillStyle = PAT.stone;
    ctx.fillRect(0, 0, (CW + TSZ.stone) / .62, (qy + TSZ.stone) / .62);
    ctx.restore();
    // 큰 얼룩 · 잔 자갈 — 타일 반복감 깨기
    for (let i = 0; i < 30; i++) {
      const sx2 = ((i * 277) % 1900) - cam.x;
      if (sx2 < -260 || sx2 > CW + 260) continue;
      const sy2 = (i * 151) % (qy - 40);
      const rr2 = 70 + (i % 5) * 46;
      const rg2 = ctx.createRadialGradient(sx2, sy2, 0, sx2, sy2, rr2);
      const dark = i % 3 !== 0;
      rg2.addColorStop(0, dark ? 'rgba(18,13,6,.075)' : 'rgba(255,240,205,.055)');
      rg2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg2; ctx.fillRect(sx2 - rr2, sy2 - rr2, rr2 * 2, rr2 * 2);
    }
    for (let i = 0; i < 240; i++) {
      const sx2 = ((i * 97) % 1900) - cam.x, sy2 = (i * 233) % qy;
      if (sx2 < 0 || sx2 > CW) continue;
      ctx.fillStyle = i % 2 ? 'rgba(255,240,205,.10)' : 'rgba(28,20,10,.12)';
      ctx.fillRect(sx2, sy2, 3, 3);
    }
    const pg = ctx.createLinearGradient(0, 0, 0, qy);
    pg.addColorStop(0, 'rgba(14,11,6,.40)'); pg.addColorStop(.30, 'rgba(14,11,6,.04)'); pg.addColorStop(.86, 'rgba(0,0,0,.06)'); pg.addColorStop(1, 'rgba(0,0,0,.30)');
    ctx.fillStyle = pg; ctx.fillRect(0, 0, CW, qy);
    // 배수로 · 길 경계
    ctx.fillStyle = 'rgba(40,30,18,.35)';
    ctx.fillRect(0, qy - 78, CW, 3);
    ctx.restore();

    // ---- 안벽 + 계단 ----
    ctx.save();
    ctx.beginPath(); ctx.rect(0, qy - 4, CW, 52); ctx.clip();
    ctx.save(); ctx.translate(-(cam.x % TSZ.quay), 0);
    ctx.fillStyle = PAT.quay; ctx.fillRect(0, qy - 4, CW + TSZ.quay, 56);
    ctx.restore();
    ctx.fillStyle = 'rgba(255,240,210,.16)'; ctx.fillRect(0, qy - 4, CW, 3);
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, qy + 38, CW, 10);
    ctx.restore();
    // 계단 (좌측)
    for (let i = 0; i < 3; i++) {
      const sx = 178 - cam.x + i * 10, sw = 88 - i * 20, sy = qy - 16 + i * 12;
      ctx.fillStyle = '#6b6155'; ctx.fillRect(sx, sy, sw, 12);
      ctx.fillStyle = '#8b8072'; ctx.fillRect(sx, sy, sw, 3);
      ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.fillRect(sx, sy + 9, sw, 3);
    }
    // 안벽 사다리
    {
      const lx = 120 - cam.x;
      ctx.save();
      ctx.fillStyle = '#5a3d1c'; ctx.fillRect(lx, qy + 2, 8, 74); ctx.fillRect(lx + 34, qy + 2, 8, 74);
      ctx.fillStyle = '#8a6132';
      for (let i = 0; i < 6; i++) ctx.fillRect(lx, qy + 10 + i * 12, 42, 5);
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(lx, qy + 2, 42, 6);
      ctx.restore();
    }
    // 계류 고리
    for (let i = 0; i < 6; i++) {
      const bx = 240 + i * 150 - cam.x;
      ctx.fillStyle = '#2b2118'; ctx.fillRect(bx, qy - 18, 14, 18);
      ctx.fillStyle = '#6a5433'; ctx.fillRect(bx, qy - 18, 14, 4);
    }

    // ---- 잔교 ----
    const pr = PORT.pier;
    const px0 = pr.x0 - cam.x, px1 = pr.x1 - cam.x, py0 = pr.y0 - cam.y, py1 = pr.y1 - cam.y;
    ctx.save();
    ctx.beginPath(); ctx.rect(px0, py0, px1 - px0, py1 - py0 + 90); ctx.clip();
    ctx.save(); ctx.translate(-(cam.x % TSZ.quay), -(cam.y % TSZ.quay));
    ctx.fillStyle = PAT.quay; ctx.fillRect(px0 + (cam.x % TSZ.quay), py0 + (cam.y % TSZ.quay), px1 - px0, py1 - py0 + 90);
    ctx.restore();
    ctx.strokeStyle = 'rgba(30,26,20,.3)'; ctx.lineWidth = 2;
    for (let y = py0 + 16; y < py1 + 90; y += 14) { ctx.beginPath(); ctx.moveTo(px0, y); ctx.lineTo(px1, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,225,175,.10)'; ctx.lineWidth = 1;
    for (let y = py0 + 18; y < py1 + 90; y += 14) { ctx.beginPath(); ctx.moveTo(px0, y); ctx.lineTo(px1, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(30,20,10,.45)';
    for (let y = py0 + 22; y < py1 + 86; y += 28) for (let x = px0 + 14; x < px1 - 8; x += 44) ctx.fillRect(x, y, 3, 3);
    ctx.fillStyle = 'rgba(18,10,4,.34)'; ctx.fillRect(px0, py0, px1 - px0, 8);
    ctx.fillStyle = 'rgba(255,235,190,.16)'; ctx.fillRect(px0, py0 + 8, px1 - px0, 3);
    const shg = ctx.createLinearGradient(0, py1 + 60, 0, py1 + 90);
    shg.addColorStop(0, 'rgba(0,0,0,0)'); shg.addColorStop(1, 'rgba(0,0,0,.45)');
    ctx.fillStyle = shg; ctx.fillRect(px0, py1 + 60, px1 - px0, 30);
    ctx.restore();
    // 말뚝 + 밧줄 난간
    for (let i = 0; i < 6; i++) {
      const bx = px0 + 16 + i * ((px1 - px0) / 5.4);
      ctx.fillStyle = '#2c1c0c'; ctx.fillRect(bx, py1 + 20, 12, 74);
      ctx.fillStyle = '#5b3a18'; ctx.fillRect(bx, py1 + 20, 5, 74);
      ctx.fillStyle = '#a5793c'; ctx.fillRect(bx - 1, py1 + 18, 14, 5);
      if (i < 5) {
        const nx = px0 + 16 + (i + 1) * ((px1 - px0) / 5.4);
        ctx.strokeStyle = 'rgba(196,158,92,.85)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(bx + 6, py1 + 34);
        ctx.quadraticCurveTo((bx + nx) / 2 + 6, py1 + 46, nx + 6, py1 + 34); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(4,14,26,.5)'; ctx.fillRect(bx + 2, py1 + 94, 8, 22);
    }

    // ---- 깊이 정렬 ----
    const items = [];
    for (const b of PORT.blds) items.push({
      y: b.y, f: () => {
        const m = MET['b.' + b.k];
        const bx = b.x - m.w / 2 - cam.x, by = b.y - m.h - cam.y;
        ctx.save();
        ctx.globalAlpha = .45; ctx.fillStyle = '#000';
        ctx.beginPath(); ctx.ellipse(bx + m.w / 2, b.y - 2, m.w * 0.46, 12, 0, 0, TAU); ctx.fill();
        ctx.restore();
        drawImg('b.' + b.k, bx, by);
        // 창문 따뜻한 불빛
        {
          const wg2 = .5 + Math.sin(t * 1.7 + b.x) * .18;
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          for (const [wx, wy] of [[0.26, 0.56], [0.64, 0.53], [0.45, 0.42]]) {
            const gx = bx + m.w * wx, gy = by + m.h * wy;
            const rg = ctx.createRadialGradient(gx, gy, 2, gx, gy, 62);
            rg.addColorStop(0, 'rgba(255,206,120,' + (.34 * wg2) + ')');
            rg.addColorStop(1, 'rgba(255,180,90,0)');
            ctx.fillStyle = rg; ctx.fillRect(gx - 62, gy - 62, 124, 124);
            ctx.fillStyle = 'rgba(255,226,160,' + (.6 * wg2) + ')';
            ctx.fillRect(gx - 6, gy - 8, 12, 16);
            ctx.fillStyle = 'rgba(90,50,12,.75)';
            ctx.fillRect(gx - 1, gy - 8, 2, 16);
          }
          ctx.restore();
        }
        const lw = Math.max(112, b.label.length * 25 + 26);
        const sx = b.x - cam.x;
        if (sx < 40 || sx > CW - 40) return;
        const lx = clamp(sx - lw / 2, 10, CW - lw - 10), ly = b.y - m.h * 0.44;
        ctx.save();
        const g = ctx.createLinearGradient(0, ly, 0, ly + 36);
        g.addColorStop(0, '#3a2a12'); g.addColorStop(1, '#1a1206');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.roundRect(lx, ly, lw, 36, 5); ctx.fill();
        ctx.strokeStyle = '#b8913f'; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
        textC(b.label, lx + lw / 2, ly + 19, 23, '#ffdf9d', 'center', 800);
      }
    });
    for (const p of PORT.props) items.push({
      y: p.y, f: () => {
        const m = MET['p.' + p.k]; if (!m) return;
        drawImg('p.' + p.k, p.x - m.w / 2 - cam.x, p.y - m.h);
      }
    });
    for (const n of PORT.npcs) items.push({
      y: n.y, f: () => {
        const bobY = Math.sin(t * 1.6 + n.x) * 1.2;
        shadowEllipse(n.x - cam.x, n.y, 15, 5, .35);
        drawImg('c.' + n.k, n.x - 26 - cam.x, n.y - 76 + bobY);
        if (PORT.near && PORT.near.type === 'npc' && PORT.near.n === n) bubble(n.x - cam.x, n.y - 96 + bobY);
      }
    });
    items.push({
      y: PORT.ship.y - 40, f: () => {
        const m = MET['s.player'];
        ctx.save(); ctx.globalAlpha = .25; ctx.fillStyle = '#04101c';
        ctx.beginPath(); ctx.ellipse(PORT.ship.x - cam.x, PORT.ship.y - 14, m.w * 0.34, 14, 0, 0, TAU); ctx.fill(); ctx.restore();
        // 물 위 반사 (수면 안쪽만)
        ctx.save();
        ctx.beginPath(); ctx.rect(0, PORT.quayY + 50, CW, CH - PORT.quayY - 50); ctx.clip();
        ctx.globalAlpha = .13;
        ctx.translate(PORT.ship.x - cam.x, PORT.ship.y - 6); ctx.scale(1, -0.34);
        ctx.drawImage(IMG['s.player'], -m.w / 2, -m.h * 0.58, m.w, m.h);
        ctx.restore();
        drawImg('s.player', PORT.ship.x - m.w / 2 - cam.x, PORT.ship.y - m.h * 0.58);
        // 계류줄
        ctx.save(); ctx.strokeStyle = 'rgba(206,176,118,.85)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(PORT.ship.x - 42 - cam.x, PORT.ship.y - 96);
        ctx.quadraticCurveTo(PORT.ship.x - 120 - cam.x, PORT.ship.y - 40, 470 - cam.x, 838);
        ctx.stroke(); ctx.restore();
        if (PORT.near && PORT.near.type === 'ship') bubble(PORT.ship.x - cam.x, PORT.ship.y - 190);
      }
    });
    const p = PORT.player;
    items.push({ y: p.y, f: () => { drawPlayer(p.x - cam.x, p.y, p.dir, p.bob, p.mv, p.walkT); } });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.f();

    for (const b of PORT.blds) {
      if (PORT.near && PORT.near.type === 'door' && PORT.near.b === b) bubble(b.x - cam.x, b.y + 8);
    }
    for (const q of PORT.parts) {
      ctx.save(); ctx.globalAlpha = (1 - q.t / q.life) * .3;
      ctx.fillStyle = '#d8caa8'; ctx.fillRect(q.x - cam.x, q.y - 4, 4, 4);
      ctx.restore();
    }
    drawPhaseTint(ph, PORT.player.x - cam.x, PORT.player.y);
    const vg = ctx.createRadialGradient(CW / 2, CH * .40, CH * .30, CW / 2, CH * .45, CH * .78);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.40)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, CW, CH);
  }
};

function bubble(x, y) {
  const t = performance.now() / 300;
  const by = y + Math.sin(t) * 3;
  ctx.save();
  /* 1.1.29 (#4) — '!' 배지는 반투명으로: 인물 얼굴·주인공 등을 가리지 않게 */
  ctx.fillStyle = 'rgba(10,16,30,.52)';
  ctx.strokeStyle = 'rgba(232,200,120,.78)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x - 16, by - 16, 32, 32, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,230,171,.92)';
  textC('!', x, by + 1, 22, 'rgba(255,230,171,.92)', 'center', 900);
  ctx.restore();
}

/* 주인공 렌더 배율 — 부두 NPC(톰·그레고리)와 건물 출입문에 맞춘 체격 (2026-12-15 1.27배) */
const PSCALE = 1.27;

function drawPlayer(x, y, dir, bob, moving, walkT) {
  const d = (dir === 'left' || dir === 'right') ? 'side' : dir;
  /* 정지 = 새 시트 p0 그대로(보행 p0와 동일 그림) → 멈출 때·걸을 때 외형 100% 동일 */
  let key = heroIdleKey(d);
  const squash = 1;
  if (moving) {
    const fr = Math.floor((walkT % TAU) / (TAU / 4)) % 4;
    key = heroWalkKey(d, fr);
  }
  const w = 48 * PSCALE * squash, h = 72 * PSCALE / squash;
  ctx.save();
  ctx.globalAlpha = moving ? .42 : .36;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(x, y - 2, 15 * PSCALE * (2 - squash), 4.5 * PSCALE, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  drawImg(key, x - w / 2, y - h + 2 + bob, w, h, dir === 'left');
}

function drawPhaseTint(ph, px, py) {
  if (ph === '낮') {
    ctx.save(); ctx.globalAlpha = .05; ctx.fillStyle = '#ffe9a8'; ctx.fillRect(0, 0, CW, CH); ctx.restore();
    return;
  }
  if (ph === '노을') {
    ctx.save();
    const g = ctx.createLinearGradient(0, 0, 0, CH);
    g.addColorStop(0, 'rgba(255,140,60,.30)'); g.addColorStop(.55, 'rgba(220,90,60,.16)'); g.addColorStop(1, 'rgba(80,30,60,.28)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
    ctx.restore();
    return;
  }
  // 밤
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, CH);
  g.addColorStop(0, 'rgba(8,16,44,.62)'); g.addColorStop(.6, 'rgba(10,20,52,.58)'); g.addColorStop(1, 'rgba(6,10,30,.72)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
  // 등불 광원
  if (px != null) {
    const rg = ctx.createRadialGradient(px, py - 20, 10, px, py - 20, 190);
    rg.addColorStop(0, 'rgba(255,196,96,.34)'); rg.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rg; ctx.fillRect(px - 200, py - 220, 400, 400);
  }
  ctx.restore();
}

/* ---------------- 런던 액션 ---------------- */
function portSetActs() {
  setActs([
    { id: 'act', kind: 'act', label: '대화하기', icon: 'compass', fn: portInteract },
    { id: 'map', kind: 'chip', label: '지도', icon: 'chart', fn: openSeaMap },
    { id: 'menu', kind: 'chip', label: '메뉴', icon: 'chest', fn: openMenu },
  ]);
}
function portEnterDoor(b) {
  if (PORT._enterT && performance.now() - PORT._enterT < 900) return;
  PORT._enterT = performance.now();
  IN.up = 0;
  if (b.door === 'tavern') fadeTo(() => SCENES.tavern.enter());
  else if (b.door === 'shipyard') fadeTo(() => SCENES.shipyard.enter());
  else fadeTo(() => SCENES.trade.enter());
}
function portInteract() {
  const n = PORT.near;
  if (!n) { toast('주변이 조용합니다 — 문 앞에서 ▲를 누르면 들어갑니다'); return; }
  if (n.type === 'door') {
    portEnterDoor(n.b);
  } else if (n.type === 'npc') {
    const lines = n.n.lines.slice();
    const i = Math.floor(Math.random() * lines.length);
    say(n.n.name, lines[i], [{ label: '닫기', icon: null, fn: closeDialog }]);
  } else if (n.type === 'ship') {
    openDepart();
  } else if (n.type === 'prop') {
    if (n.pr.k === 'signpost') say('이정표', '← 런던 광장 ｜ ↑ 여관 「닻과 청어」 ｜ → 조선소 · 창고 · 잔교', [{ label: '닫기', fn: closeDialog }]);
    if (n.pr.k === 'chest') { S.gold += 120; try { if (typeof goldWhy === 'function') goldWhy('낡은 상자', 'old chest'); } catch (e) { } syncHUD(); toast('낡은 상자에서 은화 120 G를 찾았습니다'); n.pr.k = 'barrel'; }
  }
}