/* =========================================================================
   17 — 항구 지도(미니맵) · 르네상스 양피지 고지도
   · 5구역 일체형 아트(1281 × 4223px) 비율 그대로 — 세로로 긴 도시 지도
   · Z1~Z5 띠 · 건물 핀 · 현재 위치 반짝임 마커 · 나침반 · 축척
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

const PMAP2 = { paper: null };

/* 캔버스 좌표계 — 실제 런던 5구역 아트(Z1~Z5)를 세로로 그대로 이어 붙인 1:1 축소 미니맵 */
const MAP_ART_H = 4223;                       /* Z1~Z5 아트 전체 세로(px) */
function pmapLayout() {
  const c = PMAP.cv, W = c.width, H = c.height;
  const s = Math.min(W / ARTW, H / MAP_ART_H);
  /* 와이드 아트(1793) 는 아트 좌표 — 월드 x 에 ARTOFF(256) 를 더해 그린다 */
  return { W: W, H: H, s: s, ox: 0, oy: 0, X: x => (x + ARTOFF) * s, Y: y => y * s };
}

/* 실제 아트 합성 베이스 — 1회만 만든다 */
function pmapPaper(W, H) {
  if (PMAP2.paper && PMAP2.paper.width === W && PMAP2.paper.height === H) return PMAP2.paper;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const s = Math.min(W / ARTW, H / MAP_ART_H);
  g.fillStyle = '#0a1418'; g.fillRect(0, 0, W, H);
  /* 5구역 아트를 실제 y 위치에 그대로 축소 합성 */
  for (const z of ARTZ) {
    const im = IMG[z.key];
    if (!im || !im.complete || !im.naturalWidth) continue;
    const sy = Math.round(z.y * s), dh = Math.round(z.sh * s);
    g.drawImage(im, 0, 0, im.naturalWidth, z.sh, 0, sy, Math.round(im.naturalWidth * s), dh);
  }
  /* 구역 경계 — 황동 실선 + 그림자 */
  for (let i = 1; i < ARTZ.length; i++) {
    const y = Math.round(ARTZ[i].y * s);
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, y - 2, W, 4);
    g.fillStyle = 'rgba(226,186,104,.92)'; g.fillRect(0, y - 1, W, 2);
    g.fillStyle = 'rgba(255,236,180,.35)'; g.fillRect(0, y - 1, W, 1);
  }
  /* 테두리 비네팅 (암갈 + 황동) */
  const vg = g.createLinearGradient(0, 0, W, 0);
  vg.addColorStop(0, 'rgba(18,10,4,.55)'); vg.addColorStop(.10, 'rgba(18,10,4,0)');
  vg.addColorStop(.90, 'rgba(18,10,4,0)'); vg.addColorStop(1, 'rgba(18,10,4,.55)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  const vg2 = g.createLinearGradient(0, 0, 0, H);
  vg2.addColorStop(0, 'rgba(18,10,4,.50)'); vg2.addColorStop(.06, 'rgba(18,10,4,0)');
  vg2.addColorStop(.94, 'rgba(18,10,4,0)'); vg2.addColorStop(1, 'rgba(18,10,4,.50)');
  g.fillStyle = vg2; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(150,112,52,.85)'; g.lineWidth = 2;
  g.strokeRect(1, 1, W - 2, H - 2);
  PMAP2.paper = c;
  return c;
}

/* Z1~Z5 뱃지 자리 — 같은 구역 핀과 겹치지 않는 y를 고른다 */
function pmapBadgeSpots(L) {
  const out = [];
  for (const z of ARTZ) {
    const y0 = L.Y(z.y), y1 = L.Y(z.y + z.sh);
    const pins = LON_BLDS.filter(b => b._door && b._door.y >= z.y && b._door.y < z.y + z.sh)
      .map(b => ({ x: L.X(b._door.x), y: L.Y(b._door.y) }));
    const cands = [0, -34, 34, -68, 68, -102, 102, -136, 136];
    let pick = null;
    for (const dy of cands) {
      const y = (y0 + y1) / 2 + dy;
      if (y < y0 + 20 || y > y1 - 20) continue;
      let clash = false;
      for (const p of pins) if (Math.abs(p.y - y) < 30 && p.x < 76) { clash = true; break; }
      if (!clash) { pick = y; break; }
    }
    out.push({ id: z.id, y: pick == null ? (y0 + y1) / 2 : pick });
  }
  return out;
}

function drawPortMapBase(g) {
  const L = pmapLayout(), W = L.W, H = L.H;
  PMAP.view = L;
  g.clearRect(0, 0, W, H);
  g.drawImage(pmapPaper(W, H), 0, 0);
  /* 구역 뱃지 — 왼쪽 여백(핀 회피) */
  for (const b of pmapBadgeSpots(L)) {
    g.save();
    g.fillStyle = 'rgba(250,242,216,.97)';
    g.beginPath(); g.roundRect(6, b.y - 15, 52, 30, 5); g.fill();
    g.strokeStyle = 'rgba(120,86,34,.95)'; g.lineWidth = 2; g.stroke();
    g.font = '500 20px "Hahmlet","Noto Serif KR",serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#160c02'; g.fillText(b.id, 32, b.y + .5);
    g.restore();
  }
}

/* 매 프레임 — 핀 · 현재 위치 */
function pmapLoop() {
  const c = PMAP.cv;
  if (!c || !document.body.contains(c)) { PMAP.raf = 0; return; }
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  if (PMAP.base) g.drawImage(PMAP.base, 0, 0);
  const L = PMAP.view || pmapLayout();
  const t = (performance.now() - PMAP.t0) / 1000;

  /* 지금 보이는 화면 범위 (월드 px) */
  g.save();
  g.strokeStyle = 'rgba(255,226,150,.55)'; g.lineWidth = 1.6;
  g.setLineDash([5, 4]);
  g.strokeRect(L.X(LON.cam.x), L.Y(LON.cam.y), L.s * (VM.w || CW), L.s * (VM.h || CH));
  g.restore();

  /* 건물 핀 (doors.at 실측 좌표) */
  LON_BLDS.forEach((b, i) => {
    if (!b._door) return;
    const px = L.X(b._door.x), py = L.Y(b._door.y);
    const on = PMAP.sel === b.id;
    g.save();
    g.fillStyle = on ? '#8c2f2a' : 'rgba(250,242,218,.98)';
    g.beginPath(); g.arc(px, py, on ? 15 : 12, 0, TAU); g.fill();
    g.strokeStyle = on ? '#3a1408' : 'rgba(74,52,24,.95)'; g.lineWidth = 2;
    g.beginPath(); g.arc(px, py, on ? 15 : 12, 0, TAU); g.stroke();
    g.font = '500 ' + (on ? 18 : 16) + 'px "Hahmlet","Noto Serif KR",serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = on ? '#fff2d2' : '#160c02';
    g.fillText(String(i + 1), px, py + .5);
    g.restore();
  });

  /* 현재 위치 — 금빛 마커 */
  const px = L.X(LON.player.x), py = L.Y(LON.player.y);
  const puls = (Math.sin(t * 3.4) + 1) / 2;
  g.save();
  g.strokeStyle = 'rgba(255,214,120,' + (.28 + puls * .45) + ')'; g.lineWidth = 2.4;
  g.beginPath(); g.arc(px, py, 9 + puls * 9, 0, TAU); g.stroke();
  g.fillStyle = '#ffd670';
  g.beginPath(); g.arc(px, py, 6.4, 0, TAU); g.fill();
  g.strokeStyle = '#54330a'; g.lineWidth = 1.8;
  g.beginPath(); g.arc(px, py, 6.4, 0, TAU); g.stroke();
  g.restore();
  PMAP.raf = requestAnimationFrame(pmapLoop);
}

/* 모달 본문 */
function pmapBody() {
  const host = document.getElementById('mapBody'); if (!host) return;
  if (PMAP.raf) { cancelAnimationFrame(PMAP.raf); PMAP.raf = 0; }
  if (PMAP.tab === 'sea') { mountWorldChart(host); return; }
  host.innerHTML =
    '<div style="display:flex;justify-content:center">' +
    '<div style="max-height:calc(var(--u)*560);overflow:auto;-webkit-overflow-scrolling:touch;border-radius:calc(var(--u)*4);background:rgba(0,0,0,.28)">' +
    '<canvas id="pmapcv" width="440" height="1040" style="width:calc(var(--u)*520);height:auto;display:block"></canvas></div></div>' +
    '<div style="text-align:center;font-size:calc(var(--u)*17);color:#c3ab7c;margin-top:calc(var(--u)*4)">' +
    T('지도를 위아래로 밀면 도시 전체를 볼 수 있습니다', 'Scroll the map to see all of London') + '</div>' +
    '<div id="pmapInfo" style="margin-top:calc(var(--u)*6);font-size:calc(var(--u)*22);color:#e6d6b0;line-height:1.4;min-height:calc(var(--u)*40)">' +
    T('금빛 표식이 지금 서 있는 자리입니다. 번호 핀을 눌러 보세요.', 'The gold mark is where you stand. Tap a numbered pin.') + '</div>' +
    '<div id="pmapZones" style="margin-top:calc(var(--u)*2);font-size:calc(var(--u)*20);color:#c3ab7c;line-height:1.4"></div>' +
    '<div id="pmapLegend" style="display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*2) calc(var(--u)*8);margin-top:calc(var(--u)*5);' +
    'max-height:calc(var(--u)*200);overflow:auto"></div>';
  const zbox = document.getElementById('pmapZones');
  if (zbox) zbox.innerHTML = LON_ZONES.map(z => '<b style="color:#ffd98a">' + z.id + '</b> ' + (LANG === 'en' ? z.en : z.name)).join(' &nbsp;·&nbsp; ');
  pmapLegend();
  PMAP.cv = document.getElementById('pmapcv');
  PMAP.base = document.createElement('canvas');
  PMAP.base.width = PMAP.cv.width; PMAP.base.height = PMAP.cv.height;
  drawPortMapBase(PMAP.base.getContext('2d'));
  PMAP.t0 = performance.now();
  PMAP.cv.addEventListener('click', pmapClick);
  pmapLoop();
  /* 내가 있는 곳이 처음부터 보이게 스크롤 */
  requestAnimationFrame(() => {
    const cv = PMAP.cv, box = cv && cv.parentElement;
    const L = PMAP.view || pmapLayout();
    if (!cv || !box) return;
    const r = cv.getBoundingClientRect();
    const sc = r.height / cv.height;
    const py = L.Y(LON.player.y) * sc;
    box.scrollTop = Math.max(0, py - box.clientHeight * 0.42);
  });
}

/* 범례 */
function pmapLegend() {
  const box = document.getElementById('pmapLegend'); if (!box) return;
  box.innerHTML = '';
  LON_BLDS.forEach((b, i) => {
    const d = document.createElement('div');
    const on = PMAP.sel === b.id;
    d.style.cssText = 'display:flex;align-items:center;gap:calc(var(--u)*5);font-size:calc(var(--u)*20);line-height:1.3;' +
      'color:' + (on ? '#ffe08a' : '#e0cfa6') + ';font-weight:' + (on ? '800' : '700') + ';cursor:pointer';
    d.textContent = (i + 1) + '. ' + bName(b);
    d.onclick = () => { PMAP.sel = on ? null : b.id; pmapLegend(); pmapInfo(); };
    box.appendChild(d);
  });
}
