/* =========================================================================
   46 — M8 권역별 걷는 NPC (지중해·오스만·이베리아·북유럽)
   · 시트: np_<region>.png 4열×3행 = [아래][위][왼쪽] · 오른쪽은 왼쪽 행 좌우 반전
     (side 행이 '왼쪽'을 보므로 f==='right' 일 때만 뒤집는다 — 빽스텝 금지)
   · 크기: 런던 시민과 같은 75px 높이 · 16비트 결 · 발끝 기준선 정렬
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

const M8NPCSHEET = {
  med:      { key: 'np_med', fw: 52, fh: 80, h: 75, side: 'left' },
  ottoman:  { key: 'np_ottoman', fw: 49, fh: 80, h: 75, side: 'left' },
  iberia:   { key: 'np_iberia', fw: 52, fh: 80, h: 75, side: 'left' },
  north:    { key: 'np_north', fw: 52, fh: 80, h: 75, side: 'left' },
  northsea: { key: 'np_north', fw: 52, fh: 80, h: 75, side: 'left' },
  nordic:   { key: 'np_north', fw: 52, fh: 80, h: 75, side: 'left' }
};

/* 걷는 NPC — 도시 데이터의 npcFixed 지점에서 좌우 보행로를 찾아 왕복한다 */
const M8_REGION_OF = { istanbul: 'ottoman', alexandria: 'ottoman' };
function m8cBuildWalkers(d) {
  const want = M8_REGION_OF[d.id || M8C.id] || d.region;
  const reg = M8NPCSHEET[want] ? want : 'med';
  const list = [];
  for (const base of (d.npcFixed || [])) {
    const x = base.x * d.w, y = base.y * d.h;
    /* 좌우로 걸을 수 있는 구간(최대 ±150px) — 없으면 제자리 대기 */
    let l = 0, r = 0;
    while (l < 150 && m8cCanWalk(x - (l + 12), y, 9)) l += 12;
    while (r < 150 && m8cCanWalk(x + (r + 12), y, 9)) r += 12;
    if (l + r < 36) { l = 8; r = 8; }
    list.push({
      x: x, y: y, x0: x - l, x1: x + r, dir: (r >= l ? 1 : -1),
      reg: reg, walkFr: 0, wait: Math.random() * 1.2, bob: 0, moving: false
    });
  }
  return list;
}

function m8cTickWalkers(dt) {
  const list = M8C.npcs || [];
  for (const n of list) {
    if (n.wait > 0) { n.wait -= dt; n.moving = false; n.walkFr = 0; continue; }
    n.x += n.dir * 20 * dt;
    if (n.x <= n.x0) { n.x = n.x0; n.dir = 1; n.wait = .8 + Math.random() * 1.4; }
    else if (n.x >= n.x1) { n.x = n.x1; n.dir = -1; n.wait = .8 + Math.random() * 1.4; }
    n.moving = true;
    n.walkFr = (n.walkFr + dt * 6.4) % 4;
    n.bob = Math.abs(Math.sin(n.walkFr * Math.PI / 2)) * -1.2;
  }
}

/* 시트 그리기 — 발끝(nx, ny) 기준, 좌우는 side 행 반전 */
function m8cDrawWalker(n, nx, ny) {
  const S = M8NPCSHEET[n.reg] || M8NPCSHEET.med;
  const im = IMG['c.' + S.key];
  const fr = n.moving ? Math.floor(n.walkFr) : 0;
  const row = 2;                        /* 좌우 행만 쓴다 — 걷는 NPC는 좌우로만 왕복 */
  ctx.save();
  ctx.globalAlpha = .26; ctx.fillStyle = '#04080f';
  ctx.beginPath(); ctx.ellipse(nx, ny - 2, 15, 5.5, 0, 0, TAU); ctx.fill();
  ctx.restore();
  if (!im || !im.naturalWidth) return;
  const flip = (n.dir > 0);            /* side 행은 왼쪽을 봄 → 오른쪽으로 갈 때 뒤집는다 */
  const w = S.fw, h = S.fh;
  const bobY = n.moving && Math.floor(n.walkFr) % 2 ? 1 : 0;
  ctx.save();
  if (flip) { ctx.translate(Math.round(nx), 0); ctx.scale(-1, 1); }
  ctx.drawImage(im, fr * S.fw, row * S.fh, S.fw, S.fh,
                flip ? -Math.round(w / 2) : Math.round(nx - w / 2), Math.round(ny - h + 3 + (n.bob || 0) + bobY), w, h);
  ctx.restore();
}
