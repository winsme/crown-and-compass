/* =========================================================================
   런던 — 5구역 대도시 (Z1 템스 부두 · Z2 상업가 · Z3 광장/대성당 · Z4 화이트홀 · Z5 뒷골목)
   72×72 타일 · 표시 1타일 48px (16px 원화 ×3) · 승인 에셋 재사용 + 절차 16비트
   건물을 5줄 일자로 세우지 않고, 권역마다 앞뒤로 물러선 건물선 + 광장 + 골목 + 정원으로
   도시 블록을 짠다. 모든 좌표는 타일 단위(cx = 건물 문 중심 x, by = 건물 밑변 y).
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
/* 5구역 일체형 16비트 아트 폭(1281px)이 곧 런던 플레이 폭이다 — 절차 타일 잔재 0 */
const LT = 48, LON_TW = 1793 / 48, LON_TH = 4223 / 48;   /* 와이드 아트 폭 1793 (좌 256 + 원본 1281 + 우 256) */
/* Z1 T자 잔교 끝 — '출항(배 타기)' 표지·상호작용 지점 */
const LON_PIERHEAD = { x: 15.75 * 48, y: 1.55 * 48 };
const LON_W = LON_TW * LT, LON_H = LON_TH * LT;
const LON_WATER = 4.55;          /* 템스 수면 끝 = 부두 석축 (Z1 아트 실측) */
const LON_Z4Y0 = 2408 / 48, LON_Z4Y1 = 3369 / 48;   /* 화이트홀 개방 구역 (Z4 아트 띠) */

/* 결정적 해시 (베이크 결과가 실행마다 같도록) */
function lh(x, y, s) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const LONP = (tx, ty) => ({ x: (tx + 0.5) * LT, y: (ty + 0.5) * LT });

/* ---------------- 구역 ---------------- */
const LON_ZONES = [
  { id: 'Z1', name: '템스 부두 · 조선소', en: 'THAMES QUAY', y0: 8.4, y1: 23.6 },
  { id: 'Z2', name: '상업가 · 보험가', en: 'MERCHANT ROW', y0: 23.6, y1: 37.6 },
  { id: 'Z3', name: '중앙 광장 · 세인트 폴', en: "ST PAUL'S SQUARE", y0: 37.6, y1: 50.6 },
  { id: 'Z4', name: '화이트홀 왕실 지구', en: 'WHITEHALL', y0: 50.6, y1: 62.4, day: true },
  { id: 'Z5', name: '뒷골목 · 런던탑', en: 'BACK ALLEYS', y0: 62.4, y1: 72 },
];

/* ---------------- 건물 · 문 (PHASE1_PLAN 3.2 문 좌표 확정값) ----------------
   tile = [문 x타일, 문 y타일] · 스프라이트는 문 x 중앙, 문 y줄 위에 밑변을 맞춘다.  */
const LON_BLDS = [
  /* ── Z1 템스 부두 — 강변 창고 거리 (부두 중앙 잔교를 축으로 계단식) ── */
  { id: 'warehouse', name: '창고', cx: 7.4, by: 22.0, spr: 'b.warehouse', room: 'wh_london', tag: 'CARGO' },
  { id: 'shipyard', name: '조선소', cx: 20.0, by: 21.6, spr: 'b.shipyard', room: 'shipyard', tag: 'YARD' },
  { id: 'customs', name: '세관', cx: 27.4, by: 22.4, spr: 'b.l_customs', room: 'customs', tag: 'CUSTOMS' },
  { id: 'cranewh', name: '구항구 하역장', cx: 36.6, by: 22.0, spr: 'b.warehouse', filter: 'saturate(.72) brightness(.9) sepia(.16)', noDoor: true },
  /* ── Z2 상업·금융 — 작은 광장을 감싸는 코너 배치 ── */
  { id: 'market', name: '시장', cx: 8.0, by: 33.6, spr: 'b.l_market', room: 'trade', tag: 'MARKET' },
  { id: 'guild', name: '모험가 길드', cx: 18.6, by: 32.2, spr: 'b.l_guild', room: 'guild', tag: 'GUILD' },
  { id: 'invest', name: '은행 · 투자', cx: 30.6, by: 33.8, spr: 'b.l_bank', room: 'bank', tag: 'BANK' },
  { id: 'insurance', name: '왕실 보험 거래소', cx: 46.0, by: 32.4, spr: 'b.l_exchange', room: 'insurance', tag: 'EXCHANGE' },
  { id: 'exchange', name: '환전 · 상회', cx: 58.4, by: 33.8, spr: 'b.l_goldsmith', room: 'exchange', counterOnly: true, tag: 'GOLDSMITH' },
  /* ── Z3 세인트 폴 광장 — 대성당을 축으로 좌우 날개 ── */
  { id: 'tavern', name: '닻과 청어', cx: 7.6, by: 45.2, spr: 'b.l_tavern', room: 'tavern', tag: 'INN' },
  { id: 'inn', name: '여관 「황금 사슴」', cx: 19.4, by: 44.8, spr: 'b.l_inn', room: 'inn', tag: 'INN' },
  { id: 'temple', name: '세인트 폴 대성당', cx: 36.0, by: 45.4, spr: 'b.l_cathedral', sc: 1.1, room: 'temple', tag: "ST PAUL'S" },
  { id: 'crew', name: '선원 모집소', cx: 50.6, by: 44.9, spr: 'b.l_crew', sheet: 'crew', tag: 'CREW' },
  /* ── Z4 화이트홀 왕실 지구 — 궁전 + 좌우 정원 + 앞뜰 ── */
  { id: 'palace', name: '화이트홀 궁전', cx: 36.0, by: 59.6, spr: 'b.l_palace', room: 'throne', tag: 'WHITEHALL' },
  { id: 'office', name: '왕실 사략 심사소', cx: 56.0, by: 57.6, spr: 'b.l_admiralty', room: 'letter', dayOnly: true, tag: 'ADMIRALTY' },
  /* ── Z5 뒷골목 · 성벽 ── */
];

/* 부두 잔교 (물 위로 나간 목재 데크 — 걸을 수 있는 구간) */
const LON_PIERS = [
  { x0: 29.2, x1: 34.4, y0: 5.2, y1: 9.7 },
  { x0: 55.4, x1: 60.2, y0: 5.6, y1: 9.7 },
];

/* ---------------- NPC ---------------- */
const LON_NPCS = [
  { k: 'docker', x: 33.4, y: 11.4, name: '부두 노동자 벤', lines: ['선장님, 오늘 물결이 사납습니다. 템스 어귀는 안개가 짙어요.', '「붉은 갈고리」라 불리는 해적선이 요즘 서쪽 바다를 맴돈다더군요.'] },
  { k: 'official', x: 28.8, y: 23.4, name: '항만 관리인 그레고리', lines: ['호크 선장. 빚 문서는 아직 관청 서랍에 있습니다.', '사략 허가를 받으러 왔다면, 왕실 심사관을 먼저 만나야 합니다.'] },
  { k: 'merchant', x: 5.8, y: 35.2, name: '시장 상인 베스', lines: ['모직물은 오늘 값이 좋습니다. 비단은 아직 비싸고요.', '런던 시장은 아침에 문을 엽니다. 해가 지면 값이 흐려져요.'] },
  { k: 'carpenter', x: 21.9, y: 33.5, name: '길드 서기 마일즈', lines: ['의뢰는 안에서 접수합니다. 해도도 길드에서 팝니다.', '대성당 쪽 계단을 올라가면 기도실이 있습니다.'] },
  { k: 'docker', x: 33.0, y: 46.6, name: '부두 소년', filter: 'saturate(.7) brightness(1.08)', lines: ['대성당 돔이 오늘따라 크게 보여요!', '어른들은 다들 알현실 얘기만 해요.'] },
  { k: 'merchant', x: 40.6, y: 46.4, name: '광장 행상', filter: 'hue-rotate(-40deg) saturate(1.1)', lines: ['사프란 한 줌 어떻습니까? 동방에서 막 들어왔습니다.', '성당 앞에서는 장사가 잘 돼요.'] },
  { k: 'official', x: 30.4, y: 60.8, name: '근위병', guard: true, lines: ['알현은 낮에만 열린다. 해가 지면 문을 닫는다.', '궁전 안에서는 창을 들지 마라.'] },
  { k: 'official', x: 41.6, y: 60.8, name: '근위병', guard: true, lines: ['여기는 화이트홀이다. 용건이 있으면 알현실로.'] },
  { k: 'official', x: 23.6, y: 45.9, name: '근위병', guard: true, lines: ['해가 지면 이 길은 닫힌다. 서둘러라.'] },
  { k: 'official', x: 55.8, y: 46.2, name: '근위병', guard: true, lines: ['화이트홀은 해가 있을 때만 열린다.'] },
  { k: 'docker', x: 10.4, y: 68.6, name: '골목 거지', filter: 'saturate(.4) brightness(.8)', lines: ['밤에만 열리는 문이 뒤쪽에 있지… 아는 사람만 아는 곳이야.', '런던탑 쪽 성벽은 밤에도 순찰이 돌아.'] },
  { k: 'merchant', x: 65.6, y: 53.4, name: '궁정 상인 로웰', filter: 'hue-rotate(-70deg) saturate(1.1)', lines: ['이 정원은 왕실 사람들만 걷는 곳이었지. 요즘은 좀 느슨해졌어.', '사략 면장이 나오면 스페인 상선을 노려볼 만하지.'] },
  { k: 'molly', x: 16.8, y: 54.4, name: '정원의 귀부인', filter: 'hue-rotate(30deg) saturate(.9)', lines: ['이 분수는 왕이 직접 도안했다고 하더군요.', '런던의 봄은 짧아요. 오늘 같은 날은 드물죠.'] },
];

/* ---------------- 소품 (y정렬 · 일부 충돌) ---------------- */
function lp(k, x, y, o) { return Object.assign({ k: k, x: x * LT, y: y * LT }, o || {}); }
const LON_PROPS = [
  /* ── Z1 부두 · 하역장 ── */
  lp('crates', 3.9, 15.2), lp('barrel', 6.6, 14.6), lp('net', 10.2, 14.4), lp('crates', 12.4, 16.2),
  lp('barrel', 17.4, 15.4), lp('crates', 22.6, 15.0), lp('net', 24.6, 16.4),
  lp('barrel', 30.4, 16.4), lp('crates', 31.8, 18.4), lp('barrel', 32.6, 15.0),
  lp('crates', 40.6, 14.8), lp('barrel', 42.4, 15.8), lp('net', 45.2, 14.4),
  lp('crates', 49.0, 22.6), lp('barrel', 51.2, 22.8), lp('crates', 55.4, 22.5),
  lp('barrel', 58.2, 22.7), lp('crates', 62.4, 22.4), lp('net', 65.0, 22.6), lp('barrel', 68.2, 22.5),
  lp('signpost', 15.6, 15.0, { act: 'signpost' }),
  lp('crates', 28.8, 11.8), lp('barrel', 30.0, 12.4), lp('net', 26.8, 12.2), lp('barrel', 35.2, 11.4),
  lp('crates', 36.4, 10.9), lp('stall', 39.4, 12.6, { solid: [36, 10] }), lp('barrel', 42.0, 12.4),
  lp('crates', 22.2, 11.8), lp('net', 19.6, 12.2), lp('barrel', 44.6, 11.6),
  lp('chest', 62.0, 11.0, { act: 'chest', id: 'c1' }),
  /* ── Z2 상업가 · 노점 ── */
  lp('stall', 4.6, 35.4, { solid: [36, 10] }), lp('crates', 6.8, 35.0),
  lp('stall', 10.6, 35.6, { solid: [36, 10] }), lp('barrel', 12.4, 35.0),
  lp('barrel', 15.6, 33.9), lp('crates', 21.2, 33.7),
  lp('stall', 23.0, 31.8, { solid: [36, 10] }), lp('barrel', 25.0, 32.4), lp('crates', 26.2, 30.6),
  lp('stall', 36.2, 34.6, { solid: [36, 10] }), lp('barrel', 38.4, 35.4), lp('crates', 40.4, 34.2),
  lp('crates', 43.4, 33.8), lp('barrel', 50.4, 33.9), lp('stall', 53.0, 34.2, { solid: [36, 10] }),
  lp('crates', 63.4, 34.4), lp('barrel', 65.4, 34.6),
  lp('chest', 62.6, 35.6, { act: 'chest', id: 'c2' }),
  /* ── Z3 세인트 폴 광장 ── */
  lp('stall', 13.2, 46.6, { solid: [36, 10] }), lp('barrel', 15.4, 47.4),
  lp('crates', 24.2, 46.4), lp('barrel', 26.6, 47.2), lp('tree', 21.8, 48.7),
  lp('stall', 44.4, 46.4, { solid: [36, 10] }), lp('crates', 42.6, 47.0),
  lp('tree', 50.6, 48.7), lp('tree', 57.2, 47.4), lp('tree', 60.6, 46.6),
  lp('signpost', 30.2, 46.2, { act: 'signpost' }),
  lp('chest', 2.4, 47.4, { act: 'chest', id: 'c3' }),
  /* ── Z4 왕실 정원 · 앞뜰 ── */
  lp('barrel', 20.6, 61.6), lp('crates', 51.8, 61.2),
  /* ── Z5 뒷골목 ── */
  lp('crates', 3.0, 68.6), lp('barrel', 6.5, 69.0), lp('crates', 9.6, 70.4),
  lp('barrel', 16.2, 68.4), lp('crates', 23.0, 69.2), lp('barrel', 30.0, 69.6),
  lp('crates', 36.4, 69.0), lp('barrel', 45.2, 69.4), lp('crates', 61.0, 68.6),
  lp('chest', 32.0, 70.6, { act: 'chest', id: 'c4' }),
  /* ── Z1 골목 잡화 ── */
  lp('crates', 29.0, 13.8), lp('barrel', 30.4, 13.2), lp('net', 27.2, 13.6), lp('barrel', 35.6, 14.0),
  lp('crates', 36.8, 13.6), lp('stall', 37.8, 13.4, { solid: [36, 10] }),
  lp('crates', 48.8, 13.8), lp('barrel', 50.0, 13.4), lp('barrel', 55.6, 13.8), lp('crates', 56.8, 13.4),
  lp('crates', 5.2, 22.9), lp('barrel', 6.4, 23.6), lp('barrel', 15.0, 22.9), lp('crates', 16.2, 23.6),
  lp('crates', 24.6, 22.9), lp('barrel', 25.8, 23.6), lp('barrel', 38.6, 22.9), lp('crates', 39.8, 23.6),
  lp('crates', 47.2, 22.9), lp('barrel', 52.6, 22.9), lp('crates', 53.8, 23.6), lp('crates', 61.0, 22.9),
  lp('barrel', 62.2, 23.6), lp('barrel', 69.0, 23.2),
  /* ── Z2 노점 골목 ── */
  lp('crates', 2.2, 36.4), lp('barrel', 3.4, 36.9), lp('crates', 14.6, 36.4), lp('barrel', 15.8, 36.9),
  lp('crates', 28.4, 35.0), lp('barrel', 29.6, 34.6), lp('crates', 33.0, 36.7), lp('barrel', 34.2, 36.3),
  lp('crates', 48.6, 35.6), lp('barrel', 49.8, 35.2), lp('stall', 44.2, 36.6, { solid: [36, 10] }),
  lp('crates', 57.0, 35.6), lp('barrel', 58.2, 35.2), lp('barrel', 63.0, 35.2), lp('crates', 64.2, 35.7),
  /* ── Z3 광장 좌우 ── */
  lp('crates', 8.6, 46.2), lp('barrel', 9.8, 46.9), lp('crates', 34.2, 49.9), lp('barrel', 35.4, 50.2),
  lp('stall', 55.6, 46.8, { solid: [36, 10] }), lp('crates', 52.2, 48.8),
  lp('barrel', 63.0, 46.6), lp('crates', 64.4, 47.3), lp('crates', 17.0, 49.6), lp('barrel', 18.2, 50.1),
  /* ── Z4 앞뜰 ── */
  lp('crates', 24.6, 61.8), lp('barrel', 25.8, 61.3), lp('crates', 47.0, 61.8), lp('barrel', 48.2, 61.3),
  /* ── Z5 뒷골목 ── */
  lp('crates', 6.0, 66.8), lp('barrel', 7.2, 67.3), lp('crates', 13.6, 68.9), lp('barrel', 14.8, 69.3),
  lp('crates', 18.4, 68.2), lp('barrel', 19.6, 68.7), lp('crates', 44.0, 66.8), lp('barrel', 45.2, 67.3),
  lp('crates', 52.0, 70.4), lp('barrel', 53.2, 70.8), lp('crates', 63.0, 67.6), lp('barrel', 64.2, 68.1),
  lp('net', 42.0, 69.6),
];


/* 등불 (밤 광원) */
const LON_LAMPS = [
  /* 강변 산책로 */
  [9, 13.6], [18, 13.6], [26.4, 13.6], [31.4, 13.6], [40, 13.6], [48, 13.6], [57, 13.6], [65, 13.6],
  /* Z1 큰길 (길 남쪽 가장자리) */
  [6, 25.5], [14.4, 25.5], [21.4, 25.6], [29.4, 25.5], [37.6, 25.6], [46, 25.5], [54, 25.6], [62, 25.5], [69, 25.5],
  /* Z2 큰길 (길 남쪽 가장자리) */
  [4.6, 37.3], [13.2, 37.4], [21.6, 37.3], [28.6, 37.4], [37.0, 37.3], [44.0, 37.4], [52.4, 37.3], [60.6, 37.4], [68.0, 37.3],
  /* 세인트 폴 광장 둘레 */
  [12.0, 46.2], [17.6, 50.0], [25.0, 50.1], [30.6, 50.1], [41.4, 50.1], [47.0, 50.1], [54.4, 46.4], [60.6, 49.6], [66.8, 46.4],
  /* 화이트홀 앞뜰 · 정원 */
  [12.6, 59.9], [19.0, 59.9], [24.4, 59.9], [36.0, 62.0], [47.6, 59.9], [53.0, 59.9], [59.4, 59.9],
  /* 뒷골목 */
  [7.5, 68.6], [17.0, 68.4], [28.0, 68.8], [39.0, 68.6], [49.0, 68.8], [58.0, 68.6], [67.0, 68.6],
];

/* 거리 등잔대 — 밤 광원(LON_LAMPS)과 같은 자리에 세운다 */
for (const LM of LON_LAMPS) LON_PROPS.push(lp('lamp', LM[0], LM[1]));

const LON = {
  W: LON_W, H: LON_H,
  bake: null, sprCache: {}, solid: [], prof: {},
  player: { x: 33.2 * LT, y: 12.6 * LT, dir: 'down', bob: 0, walkT: 0, mv: false },
  cam: { x: 0, y: 0 },
  near: null, lbl: null, zone: null, zoneT: 0, banner: null,
  parts: [], enterT: 0, upGhost: false, openDoor: null,
  chests: {}, nightBlockT: 0,
};
const LON_ST = { ship: { x: 31.8 * LT, y: 6.6 * LT } };

/* ---------------- 팔레트 ---------------- */
const LPAL = {
  stone: { base: '#b3a68b', light: '#cfc2a4', dark: '#8b7f66', line: '#6b6250' },
  stone2: { base: '#9b9484', light: '#b8b1a0', dark: '#767061', line: '#565044' },
  lead: { base: '#4a5866', light: '#66788a', dark: '#333d49', ridge: '#8698aa' },
  tile: { base: '#8a4a32', light: '#ad6142', dark: '#5d2e1e', line: '#43200f' },
  brick: { base: '#9b5638', light: '#bb7048', dark: '#6d3a24', line: '#4a2415' },
  timber: { base: '#6b4a2a', light: '#8a6238', dark: '#432b16' },
  plaster: { base: '#d9c9a4', light: '#efe2c2', dark: '#b3a381' },
  gold: '#e8c878', goldD: '#a8853a', navy: '#2b3f6b', crim: '#7d1f24',
};

/* ---------------- 그리기 헬퍼 ---------------- */
function lrect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function lstone(g, x, y, w, h, p, cw, ch, seed) {
  cw = cw || 34; ch = ch || 16;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  lrect(g, x, y, w, h, p.line);
  let row = 0;
  for (let yy = y; yy < y + h; yy += ch, row++) {
    const off = (row % 2) ? cw / 2 : 0;
    for (let xx = x - off; xx < x + w; xx += cw) {
      const v = lh(xx | 0, yy | 0, seed || 7);
      lrect(g, xx + 1.5, yy + 1.5, cw - 3, ch - 3, v < .3 ? p.dark : v < .68 ? p.base : p.light);
      g.fillStyle = 'rgba(255,255,255,.09)'; g.fillRect(xx + 1.5, yy + 1.5, cw - 3, 2);
      g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(xx + 1.5, yy + ch - 3.5, cw - 3, 2);
    }
  }
  g.restore();
}
function lroof(g, x, y, w, h, p, seed, dir) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  lrect(g, x, y, w, h, p.base);
  const rh = 12, rw = 26;
  for (let yy = y, r = 0; yy < y + h; yy += rh, r++) {
    const off = (r % 2) ? rw / 2 : 0;
    for (let xx = x - off; xx < x + w; xx += rw) {
      const v = lh((xx + (seed || 0) * 31) | 0, (yy + (dir || 0) * 17) | 0, 3);
      lrect(g, xx + 1, yy + 1, rw - 2, rh - 2, v < .3 ? p.dark : v < .72 ? p.base : p.light);
    }
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, yy + rh - 2, w, 2);
    g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x, yy + 1, w, 1.5);
  }
  // 위에서 내려오는 명암
  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(1, 'rgba(0,0,0,.22)');
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.restore();
}
function lwin(g, x, y, w, h, lit, arc) {
  g.save();
  if (arc) {
    g.beginPath();
    g.moveTo(x, y + h); g.lineTo(x, y + w / 2);
    g.quadraticCurveTo(x + w / 2, y - w * .28, x + w, y + w / 2);
    g.lineTo(x + w, y + h); g.closePath();
  } else g.beginPath(), g.rect(x, y, w, h);
  g.fillStyle = lit ? '#f2c46a' : '#243244';
  g.fill();
  g.strokeStyle = '#3c2b17'; g.lineWidth = 3; g.stroke();
  g.fillStyle = lit ? 'rgba(255,238,190,.85)' : 'rgba(120,160,200,.16)';
  g.fillRect(x + 3, y + 3, w - 6, h * .45);
  g.fillStyle = '#3c2b17';
  g.fillRect(x + w / 2 - 1.5, y + (arc ? w * .18 : 2), 3, h - (arc ? w * .28 : 4));
  g.restore();
}
function ldoor(g, x, y, w, h, p) {
  p = p || { base: '#5b3a1c', light: '#7d542b', dark: '#3a2410' };
  g.save();
  g.beginPath();
  g.moveTo(x, y + h); g.lineTo(x, y + w / 2);
  g.quadraticCurveTo(x + w / 2, y - w * .22, x + w, y + w / 2);
  g.lineTo(x + w, y + h); g.closePath();
  g.fillStyle = p.dark; g.fill();
  g.clip();
  lrect(g, x + 2, y + 2, w - 4, h - 2, p.base);
  for (let yy = y + 4; yy < y + h; yy += 10) {
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 2, yy, w - 4, 2);
    g.fillStyle = 'rgba(255,220,160,.07)'; g.fillRect(x + 2, yy + 2, w - 4, 1);
  }
  g.restore();
  g.save();
  g.beginPath();
  g.moveTo(x, y + h); g.lineTo(x, y + w / 2);
  g.quadraticCurveTo(x + w / 2, y - w * .22, x + w, y + w / 2);
  g.lineTo(x + w, y + h);
  g.strokeStyle = '#2a1c0e'; g.lineWidth = 3; g.stroke();
  g.restore();
}
function lshadow(g, x, y, w, h, a) {
  g.save(); g.globalAlpha = a == null ? .42 : a; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(x + w / 2, y, w * .5, h, 0, 0, TAU); g.fill(); g.restore();
}
/* 화강암 바닥 판 (광장) — 위에서 본 평면 포장 */
function lflag(g, x, y, w, h, seed, cA, cB, cC, size) {
  const s = size || 64;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  lrect(g, x, y, w, h, cC);
  let r = 0;
  for (let yy = y; yy < y + h; yy += s, r++) {
    const off = (r % 2) ? s / 2 : 0;
    for (let xx = x - off; xx < x + w; xx += s) {
      const v = lh(xx | 0, yy | 0, seed);
      lrect(g, xx + 1.5, yy + 1.5, s - 3, s - 3, v < .34 ? cA : v < .74 ? cB : cA);
      g.fillStyle = 'rgba(255,252,238,.055)'; g.fillRect(xx + 1.5, yy + 1.5, s - 3, 1.5);
      g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(xx + 1.5, yy + s - 3, s - 3, 1.5);
      if (v > .82) { g.fillStyle = 'rgba(78,96,52,.16)'; g.fillRect(xx + 5, yy + s - 7, 9, 3); }
    }
  }
  /* 잔 입자 */
  for (let i = 0; i < Math.min(2600, (w * h) / 260); i++) {
    const px = x + lh(i, 1, seed + 5) * w, py = y + lh(i, 2, seed + 5) * h;
    const v = lh(i, 3, seed + 5);
    g.fillStyle = v < .5 ? 'rgba(255,250,232,.06)' : 'rgba(50,42,28,.07)';
    g.fillRect(px, py, 1.6, 1.6);
  }
  for (let i = 0; i < Math.max(4, (w * h) / 130000); i++) {
    const px = x + lh(i, 3, seed + 1) * w, py = y + lh(i, 7, seed + 2) * h;
    const rr = 70 + lh(i, 11, seed + 3) * 140;
    const rg = g.createRadialGradient(px, py, 0, px, py, rr);
    rg.addColorStop(0, lh(i, 13, seed) < .5 ? 'rgba(255,246,220,.06)' : 'rgba(30,22,12,.08)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(px - rr, py - rr, rr * 2, rr * 2);
  }
  g.restore();
}

/* 조약돌 도로 (텍스처 재사용 + 색 세척) */
function lcobble(g, x, y, w, h, tint, alpha, seed) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const pat = g.createPattern(IMG['t.cobble'], 'repeat');
  g.fillStyle = pat;
  const ox = ((seed || 0) * 37) % 192, oy = ((seed || 0) * 61) % 192;
  g.translate(-ox, -oy); g.fillRect(x + ox, y + oy, w, h);
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (tint) { g.globalAlpha = alpha == null ? .22 : alpha; g.fillStyle = tint; g.fillRect(x, y, w, h); g.globalAlpha = 1; }
  g.restore();
}

/* ---------------- 건물 스프라이트 변형 캐시 ---------------- */
function lonSpr(key, filter) {
  const ck = key + '|' + (filter || '');
  if (LON.sprCache[ck]) return LON.sprCache[ck];
  const im = IMG[key]; if (!im || !im.complete) return null;
  const m = MET[key] || { w: im.naturalWidth, h: im.naturalHeight };
  const c = document.createElement('canvas'); c.width = m.w; c.height = m.h;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  if (filter) g.filter = filter;
  g.drawImage(im, 0, 0);
  LON.sprCache[ck] = c; return c;
}

/* 실내 → 런던 문 앞 복귀 좌표 */
function portDoor(at) {
  if (!LON.bake) lonInit();
  const b = LON_BLDS.find(x => x.id === at);
  if (b) {
    const d = b._door;
    /* 문별로 지정한 "나오는 자리"가 있으면 그 자리 (2026-12-16) */
    if (b._out && lonCanWalk(b._out.x, b._out.y, 17)) return { x: b._out.x, y: b._out.y };
    /* 문 앞 바깥쪽(아래)부터 나선으로 넓혀 가며 설 수 있는 자리를 찾는다 */
    for (let rr = 30; rr <= 210; rr += 12) {
      for (let i = 0; i < 24; i++) {
        const ang = Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (TAU / 24);
        const x = d.x + Math.cos(ang) * rr, y = d.y + Math.sin(ang) * rr;
        if (y < d.y + 6) continue;                    /* 건물 안쪽으로는 내보내지 않는다 */
        if (lonCanWalk(x, y, 17)) return { x: x, y: y };
      }
    }
    return { x: d.x, y: d.y + 30 };
  }
  return { x: 33.2 * LT, y: 12.6 * LT };
}

/* ---------------- 지도 핀 자동 도보 (격자 BFS) ----------------
   2026-12-19 — 44_m8_city.js 도시 지도핀과 같이, 런던 1:1 지도에서 번호 핀(문)·출항 핀을 누르면
   보행 충돌(lonCanWalk)로 격자 길을 찾아 실제로 걸어간다. */
/* 1.1.29 (#3) — 건물 타일에는 높은 비용, 길 타일에는 낮은 비용.
   문 발판(건물 발자국) 주변의 아치·계단·외벽 앞과 막힘 사각형 주변을 비싼 길로 두어
   자동 경로가 건물 외벽·지붕 선을 따라가지 않고 큰길 한가운데로 가게 한다. */
function lonTileCost(x, y) {
  let cost = 1;
  const zs = zonesNear(y);
  for (const z of zs) {
    for (const it of z.doors) {
      const b = it.foot; if (!b) continue;
      if (x > b.x - 34 && x < b.x + b.w + 34 && y > b.y - 44 && y < b.y + b.h + 66) return 8;
    }
    for (const b of z.B) {
      if (x > b.x - 30 && x < b.x + b.w + 30 && y > b.y - 26 && y < b.y + b.h + 26) cost = Math.max(cost, 3);
    }
  }
  return cost;
}
const LON_GRID = 24;
function lonLineFree(a, b) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12));
  for (let i = 1; i <= n; i++) {
    const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n;
    if (!lonCanWalk(x, y, 17)) return false;
  }
  return true;
}
/* 비싼 길(건물 옆)을 지나지 않는 직선인가 — 경로 매끈화에 사용 */
function lonLineStreet(a, b) {
  return lonLineFree(a, b) && lonTileCost(a[0], a[1]) <= 1 && lonTileCost(b[0], b[1]) <= 1;
}
function lonPathFind(tx, ty) {
  const G = LON_GRID, x0 = LON_X0 + 2, y0 = 10;
  const nx = Math.ceil((LON_X1 - x0) / G) + 1, ny = Math.ceil((LON_H - y0) / G) + 1;
  const idx = (i, j) => j * nx + i;
  const free = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && lonCanWalk(x0 + i * G, y0 + j * G, 17);
  const cost = (i, j) => lonTileCost(x0 + i * G, y0 + j * G);
  const nearest = (i0, j0, maxR) => {
    if (free(i0, j0)) return [i0, j0];
    for (let rad = 1; rad <= maxR; rad++) {
      let best = null, bd = 1e9;
      for (let dj = -rad; dj <= rad; dj++) for (let di = -rad; di <= rad; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== rad) continue;
        if (!free(i0 + di, j0 + dj)) continue;
        const dd = di * di + dj * dj;
        if (dd < bd) { bd = dd; best = [i0 + di, j0 + dj]; }
      }
      if (best) return best;
    }
    return null;
  };
  const st = nearest(Math.round((LON.player.x - x0) / G), Math.round((LON.player.y - y0) / G), 8);
  const gl = nearest(Math.round((tx - x0) / G), Math.round((ty - y0) / G), 4);
  if (!st || !gl) return null;
  /* 1.1.29 (#3) — BFS(모든 칸 같은 비용) 대신 비용 가중 다익스트라: 길 1 · 건물 옆 3~8 */
  const N = nx * ny;
  const dist = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1);
  const s0 = idx(st[0], st[1]), g0 = idx(gl[0], gl[1]);
  const heap = [[0, s0]]; dist[s0] = 0; prev[s0] = s0;
  const push = (d, k) => {
    heap.push([d, k]); let i = heap.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; const t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p; }
  };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last; let i = 0;
      for (;;) {
        const l = i * 2 + 1, r = l + 1; let m = i;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === i) break;
        const t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m;
      }
    }
    return top;
  };
  let found = false, guard = 0;
  while (heap.length && guard++ < 80000) {
    const cur = pop();
    const d0 = cur[0], k0 = cur[1];
    if (d0 > dist[k0]) continue;
    if (k0 === g0) { found = true; break; }
    const ci = k0 % nx, cj = (k0 - ci) / nx;
    for (const d2 of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = ci + d2[0], nj = cj + d2[1];
      if (!free(ni, nj)) continue;
      const k = idx(ni, nj);
      const nd = d0 + cost(ni, nj);
      if (nd < dist[k]) { dist[k] = nd; prev[k] = k0; push(nd, k); }
    }
  }
  if (!found) return null;
  const pts = [];
  for (let k = g0; ; k = prev[k]) {
    const i = k % nx, j = (k - i) / nx;
    pts.push([x0 + i * G, y0 + j * G]);
    if (k === s0) break;
  }
  pts.reverse();
  /* 시야가 트인 지점까지 건너뛰어 경로를 부드럽게 — 건물 옆 비싼 칸을 건너뛰지 않게 비용도 본다 */
  const out = [];
  let i = 0;
  while (i < pts.length) {
    out.push(pts[i]);
    if (i >= pts.length - 1) break;
    let j = Math.min(pts.length - 1, i + 12);
    for (; j > i + 1; j--) if (lonLineFree(pts[i], pts[j]) && (j - i <= 2 || lonLineStreet(pts[i], pts[j]))) break;
    i = j;
  }
  /* 목표점이 실제로 걸을 수 있는 자리면 정확히 그 자리까지 */
  if (lonCanWalk(tx, ty, 17)) out.push([tx, ty]);
  return out;
}
function lonGoTo(tx, ty, label, done) {
  const path = lonPathFind(tx, ty);
  if (!path || !path.length) { toast(T('그 자리로 가는 길을 찾지 못했습니다 — 조타륜·방향키로 직접 걸어가거나 문 앞에서 입장하세요', 'No path there — walk with the D-pad or enter at the door.'), 2400); return false; }
  LON.path = path; LON.autoDir = null; LON.stallT = 0; LON.stallX = LON.player.x; LON.stallY = LON.player.y;
  LON._goto = done ? { done: done, tx: tx, ty: ty, retry: 0 } : null;
  if (label) toast(label, 1600);
  return true;
}
/* 문 앞에 설 자리 — portDoor(실내 복귀 자리)가 걸어갈 수 있으면 그대로, 성당(enterAtTop)은 계단 위 문 앞으로 */
function lonDoorStand(b) {
  if (b.enterAtTop) {
    for (let dy = -4; dy >= -40; dy -= 2) {
      const x = b._door.x, y = b._door.y + dy;
      if (lonCanWalk(x, y, 17)) return { x: x, y: y };
    }
  }
  const p0 = portDoor(b.id);
  if (lonCanWalk(p0.x, p0.y, 17)) return p0;
  for (let rr = 30; rr <= 300; rr += 10) {
    for (let i = 0; i < 32; i++) {
      const ang = Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (TAU / 32);
      const x = b._door.x + Math.cos(ang) * rr, y = b._door.y + Math.sin(ang) * rr;
      if (y < b._door.y + 8) continue;
      if (lonCanWalk(x, y, 17)) return { x: x, y: y };
    }
  }
  return p0;
}

/* ---------------- 광장 · 거리 장식 ---------------- */
function lonTree(g, x, y) {
  const m = MET['p.tree'] || { w: 78, h: 96 };
  g.save();
  g.globalAlpha = .28; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(x, y - 3, m.w * .3, 8, 0, 0, TAU); g.fill();
  g.globalAlpha = 1;
  g.drawImage(IMG['p.tree'], x - m.w / 2, y - m.h, m.w, m.h);
  g.restore();
}
function lonPaintDecor(g) {
  const L = (a) => a * LT;
  /* ── Z3 세인트 폴 광장 ── */
  lonFountain(g, L(36.0), L(48.4), 74);
  lonStatue(g, L(28.2), L(47.6));
  lonBench(g, L(31.2), L(49.7), 1);
  lonBench(g, L(40.8), L(49.7), -1);
  lonBench(g, L(22.4), L(49.6), 1);
  lonBench(g, L(49.8), L(49.6), -1);
  for (const t of [[12.4, 47.9], [19.4, 47.7], [50.8, 48.8], [57.6, 47.5], [64.4, 48.7], [5.2, 47.9], [68.6, 47.7], [44.4, 49.8]]) {
    lonTree(g, L(t[0]), L(t[1]));
  }
  /* 성당 앞 등잔대 · 화단 */
  lonPlanter(g, L(31.2), L(46.4)); lonPlanter(g, L(40.8), L(46.4));
  /* ── Z2 작은 쉼터 (은행 · 보험 사이) ── */
  lonWell(g, L(38.4), L(35.2));
  lonBench(g, L(36.0), L(37.0), 1);
  lonBench(g, L(40.8), L(37.0), -1);
  for (const t of [[35.0, 35.6], [41.6, 35.4]]) lonTree(g, L(t[0]), L(t[1]));
  /* 길드 앞 마당 · 여관 앞 물통 */
  lonTrough(g, L(23.4), L(45.4));
  for (const t of [[13.4, 34.6], [21.4, 34.4], [54.4, 34.6], [61.2, 34.4], [14.6, 32.4], [66.4, 31.8]]) {
    lonTree(g, L(t[0]), L(t[1]));
  }
  /* ── Z1 부두 하역장 자국 · 밧줄 더미 ── */
  for (const p of [[26.6, 16.8], [41.2, 16.4], [60.6, 16.2], [12.2, 12.6], [38.4, 12.4]]) lonRopeCoil(g, L(p[0]), L(p[1]));
  /* 강변 가로수 */
  for (const t of [[23.0, 13.4], [35.4, 13.4], [52.6, 13.2], [66.8, 13.4]]) lonTree(g, L(t[0]), L(t[1]));
  /* ── Z4 앞뜰 화분 · 깃발 자리 ── */
  for (const p of [[22.6, 62.0], [26.4, 62.0], [45.6, 62.0], [49.4, 62.0]]) lonPlanter(g, L(p[0]), L(p[1]));
  /* ── Z5 뒷골목 울타리 · 폐허 ── */
  lonFence(g, L(15.6), L(66.4), 4.2 * LT);
  lonFence(g, L(33.0), L(66.6), 5.0 * LT);
  lonFence(g, L(42.0), L(66.2), 4.0 * LT);
  for (const t of [[21.6, 64.8], [38.0, 66.0], [61.0, 66.2]]) lonTree(g, L(t[0]), L(t[1]));
}
function lonStatue(g, x, y) {
  g.save();
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y + 4, 44, 14, 0, 0, TAU); g.fill();
  lstone(g, x - 34, y - 30, 68, 34, LPAL.stone, 26, 14, 5);
  g.fillStyle = '#cfc2a4'; g.fillRect(x - 40, y - 38, 80, 10);
  g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x - 40, y - 30, 80, 4);
  /* 인물 */
  g.fillStyle = '#a89b80';
  g.fillRect(x - 12, y - 112, 24, 62);
  g.beginPath(); g.arc(x, y - 120, 14, 0, TAU); g.fill();
  g.fillStyle = '#8b7f66';
  g.fillRect(x - 18, y - 118, 36, 8);
  g.fillStyle = 'rgba(255,250,230,.22)'; g.fillRect(x - 12, y - 112, 6, 62);
  g.fillStyle = '#a89b80';
  g.fillRect(x - 22, y - 84, 44, 10);
  LON_EXTRA_SOLID.push({ x: x - 40, y: y - 130, w: 80, h: 134 });
  g.restore();
}
function lonBench(g, x, y, dir) {
  g.save(); g.translate(x, y); g.scale(dir, 1);
  g.fillStyle = 'rgba(0,0,0,.26)'; g.beginPath(); g.ellipse(0, 2, 50, 9, 0, 0, TAU); g.fill();
  g.fillStyle = '#4a3016'; g.fillRect(-46, -14, 92, 8);
  g.fillStyle = '#7d542b'; g.fillRect(-46, -18, 92, 6);
  g.fillStyle = '#8a6238'; g.fillRect(-46, -30, 92, 5);
  g.fillStyle = '#5b3a1c'; g.fillRect(-40, -10, 6, 12); g.fillRect(34, -10, 6, 12);
  g.restore();
}
function lonWell(g, x, y) {
  g.save();
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y + 2, 52, 16, 0, 0, TAU); g.fill();
  lstone(g, x - 46, y - 34, 92, 36, LPAL.stone, 24, 12, 7);
  g.fillStyle = '#cfc2a4'; g.beginPath(); g.ellipse(x, y - 34, 48, 16, 0, 0, TAU); g.fill();
  g.fillStyle = '#16324a'; g.beginPath(); g.ellipse(x, y - 33, 34, 11, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(150,200,235,.5)'; g.beginPath(); g.ellipse(x - 6, y - 35, 12, 4, 0, 0, TAU); g.fill();
  /* 지붕 · 두레박 */
  g.fillStyle = '#4a3016'; g.fillRect(x - 40, y - 92, 6, 58); g.fillRect(x + 34, y - 92, 6, 58);
  g.fillStyle = '#6b4a2a'; g.beginPath();
  g.moveTo(x - 50, y - 90); g.lineTo(x, y - 112); g.lineTo(x + 50, y - 90); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,230,180,.18)'; g.fillRect(x - 50, y - 92, 100, 4);
  g.strokeStyle = 'rgba(210,180,120,.8)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(x, y - 106); g.lineTo(x, y - 52); g.stroke();
  g.fillStyle = '#5b3a1c'; g.fillRect(x - 8, y - 54, 16, 14);
  LON_EXTRA_SOLID.push({ x: x - 48, y: y - 40, w: 96, h: 44 });
  g.restore();
}
function lonTrough(g, x, y) {
  g.save();
  g.fillStyle = 'rgba(0,0,0,.26)'; g.beginPath(); g.ellipse(x, y + 2, 46, 12, 0, 0, TAU); g.fill();
  g.fillStyle = '#5b3a1c'; g.fillRect(x - 42, y - 26, 84, 28);
  g.fillStyle = '#7d542b'; g.fillRect(x - 42, y - 26, 84, 5);
  g.fillStyle = '#2f6e99'; g.fillRect(x - 36, y - 21, 72, 12);
  g.fillStyle = 'rgba(160,210,240,.35)'; g.fillRect(x - 32, y - 20, 30, 4);
  g.restore();
}
function lonFence(g, x, y, w) {
  g.save();
  for (let i = 0; i <= w; i += 34) {
    g.fillStyle = '#4a3016'; g.fillRect(x + i, y - 46, 9, 48);
    g.fillStyle = '#6b4a2a'; g.fillRect(x + i + 1, y - 46, 4, 48);
    g.fillStyle = 'rgba(255,230,180,.16)'; g.fillRect(x + i, y - 46, 9, 3);
  }
  g.fillStyle = '#6b4a2a'; g.fillRect(x, y - 40, w, 7); g.fillRect(x, y - 18, w, 7);
  g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x, y - 34, w, 2); g.fillRect(x, y - 12, w, 2);
  LON_EXTRA_SOLID.push({ x: x, y: y - 46, w: w, h: 48 });
  g.restore();
}
function lonTopiary(g, x, y) {
  g.save();
  g.fillStyle = 'rgba(0,0,0,.26)'; g.beginPath(); g.ellipse(x, y + 2, 30, 10, 0, 0, TAU); g.fill();
  g.fillStyle = '#3a2412'; g.fillRect(x - 16, y - 14, 32, 16);
  g.fillStyle = '#4a6b35';
  g.beginPath(); g.ellipse(x, y - 52, 30, 44, 0, 0, TAU); g.fill();
  g.fillStyle = '#5c8040';
  g.beginPath(); g.ellipse(x - 8, y - 62, 18, 26, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(180,210,140,.18)';
  g.beginPath(); g.ellipse(x - 10, y - 74, 10, 12, 0, 0, TAU); g.fill();
  LON_EXTRA_SOLID.push({ x: x - 26, y: y - 30, w: 52, h: 32 });
  g.restore();
}
function lonRopeCoil(g, x, y) {
  g.save();
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x, y + 2, 26, 9, 0, 0, TAU); g.fill();
  for (let i = 0; i < 3; i++) {
    g.strokeStyle = i % 2 ? '#b08850' : '#8a6438'; g.lineWidth = 4;
    g.beginPath(); g.ellipse(x, y - i * 5, 22 - i * 3, 8 - i, 0, 0, TAU); g.stroke();
  }
  g.restore();
}

/* =========================================================================
   16비트 텍스처 채우기 — 단색 사각형 대신 반복 타일 텍스처로 바닥을 채운다
   ========================================================================= */
function lonTex(g, key, x, y, w, h, o) {
  o = o || {};
  const sc = o.sc || 1;
  const pat = (typeof PAT !== 'undefined' && PAT[key]) || (IMG['t.' + key] ? g.createPattern(IMG['t.' + key], 'repeat') : null);
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  if (pat) {
    const ox = ((o.seed || 0) * 53) % 256, oy = ((o.seed || 0) * 97) % 256;
    g.translate(x - ox * sc, y - oy * sc);
    g.scale(sc, sc);
    g.fillStyle = pat;
    g.fillRect(0, 0, w / sc + 560, h / sc + 560);
  } else {
    g.fillStyle = o.fallback || '#8a7a5c'; g.fillRect(x, y, w, h);
  }
  g.restore();
  if (o.tint) {
    g.save(); g.globalAlpha = o.alpha == null ? .2 : o.alpha;
    g.fillStyle = o.tint; g.fillRect(x, y, w, h); g.restore();
  }
}

/* 궁전 계단 · 레드카펫 옆 화분 */
function lonPlanter(g, x, y) {
  g.save();
  g.fillStyle = 'rgba(0,0,0,.28)';
  g.beginPath(); g.ellipse(x, y + 2, 21, 7, 0, 0, TAU); g.fill();
  g.fillStyle = '#7d6f58'; g.beginPath();
  g.moveTo(x - 16, y - 26); g.lineTo(x + 16, y - 26); g.lineTo(x + 12, y); g.lineTo(x - 12, y); g.closePath(); g.fill();
  g.fillStyle = '#9c8d72'; g.fillRect(x - 17, y - 30, 34, 7);
  g.fillStyle = 'rgba(255,246,220,.22)'; g.fillRect(x - 17, y - 30, 34, 2);
  g.fillStyle = '#2f4a24';
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU;
    g.beginPath(); g.ellipse(x + Math.cos(a) * 11, y - 34 - Math.sin(a) * 5, 8, 6, a, 0, TAU); g.fill();
  }
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * TAU + .4;
    g.fillStyle = i % 2 ? '#d4483c' : '#e8c060';
    g.beginPath(); g.arc(x + Math.cos(a) * 10, y - 38 - Math.sin(a) * 5, 3.2, 0, TAU); g.fill();
  }
  g.restore();
}

/* ---------------- 건물 사각형 ---------------- */
function lonBldRect(b) {
  if (b._rect) return b._rect;
  const m = MET[b.spr] || { w: 392, h: 392 };
  const sc = b.sc || 1;
  const w = m.w * sc, h = m.h * sc;
  const r = { x: b.cx * LT - w / 2, y: b.by * LT - h, w: w, h: h };
  b._rect = r;
  b._door = { x: b.cx * LT, y: b.by * LT };
  return r;
}

/* =========================================================================
   베이크 — 바닥 · 물 · 건물 (정적 레이어 1회)
   ========================================================================= */
const LON_ROADS = [
  /* ① 강변 산책로 (템스 부두 보드워크) */
  { p: [[0, 11.9], [72, 11.9]], w: 4.8, s: 1, tint: '#8c96a2', a: .16 },
  /* ② Z1 부두 큰길 */
  { p: [[0, 24.1], [72, 24.1]], w: 3.4, s: 2 },
  /* ③ Z2 상업가 큰길 */
  { p: [[0, 35.9], [72, 35.9]], w: 3.2, s: 3, tint: '#b0763c', a: .14 },
  /* ④ 하이 스트리트 — 잔교에서 광장까지 은행 앞에서 한 번 꺾인다 */
  { p: [[31.9, 9.6], [31.6, 15.4], [30.4, 20.2], [30.2, 24.1], [28.2, 28.4], [25.9, 32.0], [25.0, 35.9], [25.4, 41.0], [26.6, 45.6]], w: 3.0, s: 4 },
  /* ⑤ 서쪽 골목 — 부두에서 궁정 정원까지 */
  { p: [[6.8, 9.8], [7.2, 16.0], [7.6, 24.1], [7.8, 30.0], [8.2, 35.9], [9.2, 41.2], [10.4, 45.6]], w: 2.6, s: 5 },
  /* ⑥ 동쪽 골목 — 부두에서 왕실 사략 심사소까지 */
  { p: [[60.1, 9.8], [60.4, 16.0], [59.9, 24.1], [59.7, 30.0], [60.0, 35.9], [60.8, 41.2], [61.8, 45.6]], w: 2.6, s: 6 },
  /* ⑦ 세로 연결 골목 */
  { p: [[13.8, 24.1], [13.8, 35.9]], w: 2.2, s: 7 },
  { p: [[22.4, 24.1], [22.6, 30.4]], w: 2.0, s: 8 },
  { p: [[44.0, 24.1], [43.8, 32.0]], w: 2.2, s: 9 },
  { p: [[56.6, 24.1], [56.4, 35.9]], w: 2.2, s: 10 },
  { p: [[66.4, 24.1], [66.8, 35.9]], w: 2.0, s: 11 },
  { p: [[54.0, 35.9], [54.6, 45.6]], w: 2.2, s: 12 },
  { p: [[16.4, 35.9], [16.6, 44.8]], w: 2.2, s: 13 },
  /* ⑧ 화이트홀 정원 길 */
  { p: [[11.4, 50.4], [12.8, 55.0], [13.4, 59.8], [15.0, 62.4]], w: 2.6, s: 14, tint: '#c9bda2', a: .22 },
  { p: [[63.0, 50.4], [64.6, 55.0], [63.6, 59.8], [62.8, 62.4]], w: 2.6, s: 15, tint: '#c9bda2', a: .22 },
  /* ⑨ 뒷골목 — 구불구불 */
  { p: [[0, 63.8], [6.8, 65.4], [13.6, 63.9], [21.0, 65.8], [28.4, 63.6], [36.0, 65.0], [43.4, 63.6], [50.0, 65.4], [57.4, 63.8], [65.0, 65.4], [72, 64.6]], w: 2.4, s: 16 },
  { p: [[0, 69.2], [13.0, 69.8], [26.0, 68.6], [38.0, 69.6], [50.0, 68.4], [62.0, 69.4], [72, 68.8]], w: 3.6, s: 17 },
  { p: [[8.0, 66.6], [8.4, 69.2]], w: 2.0, s: 18 },
  { p: [[24.0, 65.0], [24.4, 68.8]], w: 2.0, s: 19 },
  { p: [[45.0, 65.0], [45.6, 69.0]], w: 2.0, s: 20 },
];

/* 조약돌 포장 도로 (굵은 폴리라인 스트로크 + 연석) */
function lonRoad(g, pts, wT, opt) {
  const o = opt || {};
  const w = wT * LT;
  const path = () => {
    g.beginPath();
    g.moveTo(pts[0][0] * LT, pts[0][1] * LT);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0] * LT, pts[i][1] * LT);
  };
  g.save();
  g.lineCap = 'round'; g.lineJoin = 'round';
  path(); g.lineWidth = w + 16; g.strokeStyle = 'rgba(34,25,14,.26)'; g.stroke();
  path(); g.lineWidth = w + 7; g.strokeStyle = 'rgba(156,142,112,.55)'; g.stroke();
  /* 노면 조약돌 — 패턴을 축소해 잔 자갈로 깐다 */
  const ps = o.psc || .42;
  g.save();
  g.translate(pts[0][0] * LT, pts[0][1] * LT);
  g.scale(ps, ps);
  g.translate(-pts[0][0] * LT, -pts[0][1] * LT);
  path(); g.lineWidth = w / ps; g.strokeStyle = PAT['cob16']; g.stroke();
  g.restore();
  g.globalAlpha = .30; path(); g.lineWidth = w; g.strokeStyle = '#e6d2ac'; g.stroke(); g.globalAlpha = 1;
  if (o.tint) { g.globalAlpha = o.a == null ? .18 : o.a; path(); g.lineWidth = w; g.strokeStyle = o.tint; g.stroke(); g.globalAlpha = 1; }
  /* 차 바퀴 · 배수로 자국 */
  g.globalAlpha = .10; g.strokeStyle = '#1d1408'; g.lineWidth = w * .55; path(); g.stroke(); g.globalAlpha = 1;
  g.restore();
}

function lonCob(g, x, y, w, h, tint, alpha, seed, sc) {
  sc = sc || 0.5;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const pat = g.createPattern(IMG['t.cobble'], 'repeat');
  g.save(); g.scale(sc, sc);
  g.translate(-(((seed || 0) * 37) % 192), -(((seed || 0) * 61) % 192));
  g.fillStyle = pat;
  g.fillRect((x + ((seed || 0) * 37) % 192) / sc, (y + ((seed || 0) * 61) % 192) / sc, w / sc + 4, h / sc + 4);
  g.restore();
  if (tint) { g.globalAlpha = alpha == null ? .22 : alpha; g.fillStyle = tint; g.fillRect(x, y, w, h); g.globalAlpha = 1; }
  g.restore();
}
function lonSlab(g, x, y, w, h, seed, p, sw, sh) {
  sw = sw || 64; sh = sh || 32;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  lrect(g, x, y, w, h, p.line);
  let r = 0;
  for (let yy = y; yy < y + h; yy += sh, r++) {
    const off = (r % 2) ? sw / 2 : 0;
    for (let xx = x - off; xx < x + w; xx += sw) {
      const v = lh(xx | 0, yy | 0, seed);
      lrect(g, xx + 1.5, yy + 1.5, sw - 3, sh - 3, v < .32 ? p.dark : v < .74 ? p.base : p.light);
      g.fillStyle = 'rgba(255,250,232,.05)'; g.fillRect(xx + 1.5, yy + 1.5, sw - 3, 1.5);
      g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(xx + 1.5, yy + sh - 3, sw - 3, 1.5);
    }
  }
  for (let i = 0; i < Math.min(1800, (w * h) / 320); i++) {
    const px = x + lh(i, 1, seed + 9) * w, py = y + lh(i, 2, seed + 9) * h;
    g.fillStyle = lh(i, 3, seed + 9) < .5 ? 'rgba(255,250,232,.055)' : 'rgba(50,42,28,.06)';
    g.fillRect(px, py, 1.6, 1.6);
  }
  g.restore();
}

function lonGravel(g, x, y, w, h, base, seed) {
  lrect(g, x, y, w, h, base);
  for (let i = 0; i < (w * h) / 900; i++) {
    const px = x + lh(i, 1, seed) * w, py = y + lh(i, 2, seed) * h;
    const v = lh(i, 3, seed);
    g.fillStyle = v < .34 ? 'rgba(255,246,220,.30)' : v < .68 ? 'rgba(80,66,48,.26)' : 'rgba(150,140,120,.22)';
    g.fillRect(px, py, 2 + (v > .8 ? 2 : 0), 2);
  }
}

function lonPaintGround(g) {
  const wt = LON_WATER * LT;

  /* ---------- ① 바탕 : 16비트 자갈 흙 ---------- */
  lonTex(g, 'gravel16', 0, wt, LON_W, LON_H + 340 - wt, { sc: 1.05, seed: 4, tint: '#6a5230', alpha: .22 });

  /* ---------- ② 도시 전체 조약돌 (따뜻한 회갈색 바탕) ---------- */
  lonTex(g, 'cob16', 0, 14.6 * LT, LON_W, LON_H - 14.6 * LT + 340, { sc: .30, seed: 23, tint: '#6b5233', alpha: .28 });
  lonTex(g, 'cob16', 0, 14.6 * LT, LON_W, LON_H - 14.6 * LT + 340, { sc: .20, seed: 24, tint: '#c79b62', alpha: .10 });

  /* ---------- ③ Z1 템스 부두 — 석판 안벽 · 하역 데크 ---------- */
  lflag(g, 0, wt, LON_W, 14.8 * LT - wt, 17, '#b7ab90', '#c8bb9e', '#9a8f76', 96);
  lonTex(g, 'stone16', 0, wt, LON_W, 14.8 * LT - wt, { sc: .24, seed: 18, tint: '#d8c39a', alpha: .18 });
  for (let x = 0; x < LON_W; x += 132) { g.fillStyle = 'rgba(40,30,18,.14)'; g.fillRect(x, wt, 2, 14.8 * LT - wt); }
  for (let y = wt + 96; y < 14.8 * LT; y += 118) { g.fillStyle = 'rgba(40,30,18,.12)'; g.fillRect(0, y, LON_W, 2); }
  /* 하역 목재 데크 */
  for (const st of [[2.0, 13.6, 5.6, 1.9], [17.4, 13.2, 5.4, 1.9], [23.8, 18.4, 4.6, 2.2], [40.0, 13.4, 5.8, 1.9], [48.6, 22.2, 6.6, 1.8]]) {
    lonTex(g, 'wood16', st[0] * LT, st[1] * LT, st[2] * LT, st[3] * LT, { sc: .5, seed: 5, tint: '#6b4a28', alpha: .30 });
    g.fillStyle = 'rgba(24,14,6,.30)'; g.fillRect(st[0] * LT, st[1] * LT, st[2] * LT, 2);
    g.fillStyle = 'rgba(255,228,176,.10)'; g.fillRect(st[0] * LT, st[1] * LT + 2, st[2] * LT, 2);
  }
  /* 물때 · 짐 자국 */
  g.fillStyle = 'rgba(30,60,40,.22)'; g.fillRect(0, wt, LON_W, 8);
  for (let i = 0; i < 90; i++) {
    const px = lh(i, 1, 8) * LON_W, py = wt + 30 + lh(i, 2, 8) * (13.2 * LT - wt);
    const rr = 26 + lh(i, 3, 8) * 70;
    const rg = g.createRadialGradient(px, py, 0, px, py, rr);
    rg.addColorStop(0, lh(i, 4, 8) < .5 ? 'rgba(20,14,8,.10)' : 'rgba(255,246,220,.06)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(px - rr, py - rr, rr * 2, rr * 2);
  }

  /* ---------- ④ Z5 뒷골목 — 검은 흙 · 물웅덩이 ---------- */
  lonTex(g, 'path16', 0, 62.4 * LT, LON_W, LON_H - 62.4 * LT + 340, { sc: .34, seed: 61, tint: '#1c1309', alpha: .50 });
  lonTex(g, 'cob16', 0, 62.4 * LT, LON_W, LON_H - 62.4 * LT, { sc: .26, seed: 65, tint: '#150e06', alpha: .38 });

  /* ---------- ⑤ 거리망 ---------- */
  for (const rd of LON_ROADS) lonRoad(g, rd.p, rd.w, { tint: rd.tint, a: rd.a });
  /* 길가 연석 (주요 큰길만) */
  for (const rd of [LON_ROADS[1], LON_ROADS[2]]) {
    const y = rd.p[0][1] * LT;
    g.fillStyle = 'rgba(52,40,24,.30)'; g.fillRect(0, y - rd.w * LT / 2 - 5, LON_W, 4);
    g.fillStyle = 'rgba(255,246,222,.14)'; g.fillRect(0, y - rd.w * LT / 2 - 1, LON_W, 2);
    g.fillStyle = 'rgba(255,246,222,.10)'; g.fillRect(0, y + rd.w * LT / 2 + 1, LON_W, 2);
    g.fillStyle = 'rgba(52,40,24,.26)'; g.fillRect(0, y + rd.w * LT / 2 + 4, LON_W, 3);
  }

  /* ---------- ⑥ Z2 시장 앞 진흙 · 지푸라기 ---------- */
  lonTex(g, 'gravel16', 1.6 * LT, 33.4 * LT, 12.4 * LT, 4.6 * LT, { sc: .75, seed: 31, tint: '#a07844', alpha: .40 });
  for (let i = 0; i < 130; i++) {
    const px = (1.8 + lh(i, 1, 33) * 12) * LT, py = (33.6 + lh(i, 2, 33) * 4.2) * LT;
    g.strokeStyle = 'rgba(232,208,142,.5)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(px, py); g.lineTo(px + 5, py - 3); g.stroke();
  }
  /* 하수도 격자 */
  for (const dv of [[13.9, 25.6], [30.6, 29.2], [44.2, 31.0], [56.2, 27.6], [26.2, 35.6], [62.0, 33.0]]) {
    const px = dv[0] * LT, py = dv[1] * LT;
    g.fillStyle = '#3b3226'; g.fillRect(px - 14, py - 8, 28, 16);
    g.fillStyle = '#585044'; for (let i = 0; i < 4; i++) g.fillRect(px - 11 + i * 7, py - 6, 3, 12);
  }

  /* ---------- ⑦ Z3 세인트 폴 광장 — 대리석 판 ---------- */
  const px0 = 0, py0 = 45.4 * LT, pw = LON_W, ph = (50.6 - 45.4) * LT;
  lflag(g, px0, py0, pw, ph, 41, '#cfc2a2', '#dbcfae', '#b4a888', 64);
  lonTex(g, 'stone16', px0, py0, pw, ph, { sc: .22, seed: 43, tint: '#efe4c4', alpha: .20 });
  {
    const cx = 36.0 * LT, cy = 48.2 * LT;
    for (let i = 0; i < 24; i++) {
      const a0 = Math.PI * 2 / 24 * i, a1 = a0 + Math.PI * 2 / 48;
      g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 268, a0, a1); g.closePath();
      g.fillStyle = i % 2 ? 'rgba(255,250,232,.13)' : 'rgba(86,76,56,.14)';
      g.fill();
    }
    g.strokeStyle = 'rgba(96,84,62,.40)'; g.lineWidth = 4;
    for (const rr of [104, 176, 248]) { g.beginPath(); g.ellipse(cx, cy, rr, rr * .62, 0, 0, TAU); g.stroke(); }
  }
  /* 대성당 앞 계단 */
  for (let i = 0; i < 4; i++) {
    const yy = 45.4 * LT + i * 11;
    g.fillStyle = i % 2 ? '#b7ab90' : '#c6baa0';
    g.fillRect(31.4 * LT + i * 3, yy, 9.2 * LT - i * 6, 11);
    g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(31.4 * LT + i * 3, yy + 9, 9.2 * LT - i * 6, 3);
  }
  /* 광장 경계 연석 */
  g.fillStyle = 'rgba(96,84,60,.24)'; g.fillRect(0, 45.2 * LT, LON_W, 4); g.fillRect(0, 50.6 * LT - 2, LON_W, 4);

  /* ---------- ⑧ Z4 화이트홀 — 좌우 정원 · 앞뜰 ---------- */
  for (const gd of [[1.6, 25.4, 50.8, 57.2, 12.5], [46.6, 70.4, 50.8, 57.0, 63.8]]) {
    const x0 = gd[0] * LT, x1 = gd[1] * LT, y0 = gd[2] * LT, y1 = gd[3] * LT;
    lonTex(g, 'grass16', x0, y0, x1 - x0, y1 - y0, { sc: .5, seed: 71, tint: '#33501f', alpha: .48 });
    /* 잔디 얼룩 */
    for (let i = 0; i < 70; i++) {
      const px = x0 + lh(i, 1, 4) * (x1 - x0), py = y0 + lh(i, 2, 4) * (y1 - y0), rr = 40 + lh(i, 3, 4) * 90;
      const rg = g.createRadialGradient(px, py, 0, px, py, rr);
      rg.addColorStop(0, lh(i, 4, 4) < .5 ? 'rgba(120,150,70,.10)' : 'rgba(20,40,14,.12)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.fillRect(px - rr, py - rr, rr * 2, rr * 2);
    }
    /* 자갈 산책로 (십자) */
    const mx = gd[4] * LT, my = (y0 + y1) / 2;
    lonTex(g, 'gravel16', x0 + 30, my - 30, x1 - x0 - 60, 60, { sc: .55, seed: 73, tint: '#c9bda2', alpha: .40 });
    lonTex(g, 'gravel16', mx - 30, y0 + 16, 60, y1 - y0 - 32, { sc: .55, seed: 75, tint: '#c9bda2', alpha: .40 });
    /* 화단 테두리 */
    g.strokeStyle = 'rgba(60,46,26,.55)'; g.lineWidth = 5;
    g.strokeRect(x0 + 8, y0 + 8, x1 - x0 - 16, y1 - y0 - 16);
    g.strokeStyle = 'rgba(226,212,176,.28)'; g.lineWidth = 2;
    g.strokeRect(x0 + 11, y0 + 11, x1 - x0 - 22, y1 - y0 - 22);
  }
  /* 궁전 옆 통로 (정원 ↔ 앞뜰) */
  for (const c of [[25.4, 27.0], [45.0, 46.6]]) {
    lonTex(g, 'stone16', c[0] * LT, 50.6 * LT, (c[1] - c[0]) * LT, 11.8 * LT, { sc: .9, seed: 77, tint: '#c9bda2', alpha: .26 });
  }
  /* 앞뜰 대리석 */
  lflag(g, 18.0 * LT, 59.6 * LT, 36.0 * LT, 2.9 * LT, 81, '#ddd3b6', '#e9e0c6', '#c3b99d', 56);
  lonTex(g, 'marble16', 18.0 * LT, 59.6 * LT, 36.0 * LT, 2.9 * LT, { sc: .3, seed: 83, tint: '#f2ead2', alpha: .26 });
  g.fillStyle = 'rgba(120,96,64,.08)'; g.fillRect(18.0 * LT, 59.6 * LT, 36.0 * LT, 2.9 * LT);
  /* 궁전 정문 계단 */
  for (let i = 0; i < 3; i++) {
    g.fillStyle = i % 2 ? '#cec3a6' : '#dbd1b6';
    g.fillRect((36 - 4.4) * LT + i * 8, 59.6 * LT + i * 8, (8.8 - i * 1.1) * LT, 8);
    g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect((36 - 4.4) * LT + i * 8, 59.6 * LT + i * 8 + 6, (8.8 - i * 1.1) * LT, 2);
  }

  /* ---------- ⑨ 건물 앞 보도 · 연석 ---------- */
  const apron = (r, by) => {
    const y = by * LT;
    lonTex(g, 'stone16', r.x - 7, y + 2, r.w + 14, 17, { sc: .4, seed: 5, tint: '#b9ac8f', alpha: .30 });
    g.fillStyle = 'rgba(40,30,18,.30)'; g.fillRect(r.x - 7, y + 17, r.w + 14, 3);
    g.fillStyle = 'rgba(255,250,232,.10)'; g.fillRect(r.x - 7, y + 2, r.w + 14, 2);
  };
  for (const b of LON_BLDS) apron(lonBldRect(b), b.by);
  for (const f of LON_FILL) apron(lonFillRect(f), f.by);

  /* ---------- ⑩ 왕실 융단 (앞뜰 → 알현실 계단) ---------- */
  const cx2 = 36.0 * LT;
  g.fillStyle = 'rgba(0,0,0,.26)'; g.fillRect(cx2 - 2.1 * LT, 59.4 * LT, 4.2 * LT, 3.2 * LT);
  g.fillStyle = '#5c161c'; g.fillRect(cx2 - 2 * LT, 59.5 * LT, 4 * LT, 3.1 * LT);
  g.fillStyle = '#7d2026'; g.fillRect(cx2 - 1.85 * LT, 59.5 * LT, 3.7 * LT, 3.1 * LT);
  for (let y = 59.5 * LT; y < 62.6 * LT; y += 12) {
    g.fillStyle = 'rgba(232,200,120,.18)'; g.fillRect(cx2 - 1.7 * LT, y, 3.4 * LT, 3);
    g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(cx2 - 1.7 * LT, y + 3, 3.4 * LT, 2);
  }
  g.fillStyle = '#e0c072'; g.fillRect(cx2 - 2 * LT, 59.5 * LT, 3, 3.1 * LT); g.fillRect(cx2 + 2 * LT - 3, 59.5 * LT, 3, 3.1 * LT);

  /* ---------- ⑪ 구역 경계 · 접지 그늘 · 얼룩 ---------- */
  for (const yy of [24.1, 35.9, 45.4, 50.6, 59.6]) {
    g.fillStyle = 'rgba(46,36,22,.16)'; g.fillRect(0, yy * LT - 2, LON_W, 3);
  }
  for (const b of LON_BLDS) {
    const r = lonBldRect(b);
    lshadow(g, r.x + 8, r.y + r.h + 6, r.w - 16, 22, .30);
  }
  for (const f of LON_FILL) {
    const r = lonFillRect(f);
    lshadow(g, r.x + 6, r.y + r.h + 5, r.w - 12, 18, .26);
  }
  for (let i = 0; i < 150; i++) {
    const px = lh(i, 1, 9) * LON_W, py = wt + lh(i, 2, 9) * (LON_H - wt);
    const rr = 40 + lh(i, 3, 9) * 120;
    const rg = g.createRadialGradient(px, py, 0, px, py, rr);
    rg.addColorStop(0, lh(i, 4, 9) < .5 ? 'rgba(20,14,8,.09)' : 'rgba(255,240,205,.05)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(px - rr, py - rr, rr * 2, rr * 2);
  }
  /* 수레바퀴 자국 */
  for (const tr of [[20, 25.0, 9], [33, 36.4, 10], [44, 68.8, 12]]) {
    for (let k = 0; k < 2; k++) {
      g.fillStyle = 'rgba(40,30,18,.13)';
      g.fillRect(tr[0] * LT, tr[1] * LT + k * 26, tr[2] * LT, 5);
    }
  }
}

/* ---------------- 템스 강 · 부두 ---------------- */
function lonPaintWater(g) {
  const wl = LON_WATER * LT;
  /* 물 */
  const wg = g.createLinearGradient(0, 0, 0, wl + 24);
  wg.addColorStop(0, '#123a5e'); wg.addColorStop(.55, '#17496f'); wg.addColorStop(1, '#0d2c48');
  g.fillStyle = wg; g.fillRect(0, 0, LON_W, wl + 24);
  /* 잔물결 (정적) */
  for (let i = 0; i < 520; i++) {
    const x = lh(i, 1, 5) * LON_W, y = 6 + lh(i, 2, 5) * (wl - 16);
    const w = 8 + lh(i, 3, 5) * 24;
    g.strokeStyle = lh(i, 4, 5) > .72 ? 'rgba(214,240,255,.30)' : 'rgba(150,200,235,.18)';
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * .5, y - 2.4, x + w, y); g.stroke();
  }
  /* 배 위 물빛 반사 */
  for (let i = 0; i < 40; i++) {
    const x = lh(i, 7, 15) * LON_W, y = wl - 8 - lh(i, 8, 15) * 26;
    g.strokeStyle = 'rgba(226,246,255,.14)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 18 + lh(i, 9, 15) * 26, y); g.stroke();
  }
  /* 안벽 (16비트 석축) */
  lonTex(g, 'stone16', 0, wl - 14, LON_W, 56, { sc: .42, seed: 12, tint: '#6c7686', alpha: .30 });
  lrect(g, 0, wl - 14, LON_W, 4, 'rgba(255,240,210,.22)');
  lrect(g, 0, wl + 30, LON_W, 9, 'rgba(0,0,0,.36)');
  lrect(g, 0, wl - 14, LON_W, 8, 'rgba(30,60,40,.34)');
  /* 계류 고리 · 말뚝 */
  for (let x = 56; x < LON_W; x += 176) {
    g.fillStyle = '#2b2118'; g.fillRect(x, wl + 2, 15, 30);
    g.strokeStyle = '#7a6238'; g.lineWidth = 4;
    g.beginPath(); g.arc(x + 7, wl + 15, 8, 0, TAU); g.stroke();
  }
  for (let x = 96; x < LON_W; x += 232) {
    g.fillStyle = '#2b2118'; g.fillRect(x, wl - 8, 16, 34);
    g.fillStyle = '#6a5433'; g.fillRect(x + 2, wl - 8, 5, 34);
    g.fillStyle = 'rgba(255,228,176,.2)'; g.fillRect(x, wl - 8, 16, 3);
  }
  /* 잔교 2기 */
  for (const pr of LON_PIERS) lonPier(g, pr.x0, pr.x1, pr.y0, pr.y1);
  /* 소형 보트 */
  lonBoat(g, 20.0 * LT, 2.6 * LT, 1);
  lonBoat(g, 47.0 * LT, 2.2 * LT, -1);
  lonBoat(g, 66.0 * LT, 2.5 * LT, 1);
  lonBoat(g, 25.4 * LT, 4.6 * LT, 1);
  lonBoat(g, 39.8 * LT, 4.2 * LT, -1);
  lonBoat(g, 50.6 * LT, 5.4 * LT, 1);
}
function lonPier(g, x0, x1, y0, y1) {
  const px = x0 * LT + 22, pw = (x1 - x0) * LT - 44, py = y0 * LT, ph = (y1 - y0) * LT;
  g.save();
  /* 물 위 그림자 */
  g.globalAlpha = .30; g.fillStyle = '#04121e';
  g.beginPath(); g.ellipse(px + pw / 2, py - 4, pw * .5, 16, 0, 0, TAU); g.fill();
  g.globalAlpha = .16; g.fillRect(px + 12, py - 20, pw - 24, ph + 12);
  g.globalAlpha = 1;
  /* 상판 (16비트 목재) */
  lonTex(g, 'wood16', px, py, pw, ph, { sc: .45, seed: 21, tint: '#6a4524', alpha: .26 });
  /* 판자 이음 (가로) */
  for (let y = py + 8; y < py + ph; y += 13) {
    g.fillStyle = 'rgba(30,17,7,.34)'; g.fillRect(px, y, pw, 2);
    g.fillStyle = 'rgba(255,228,176,.10)'; g.fillRect(px, y + 2, pw, 1);
    for (let x = px + 10 + ((y / 13) | 0) % 3 * 46; x < px + pw - 6; x += 138) {
      g.fillStyle = 'rgba(30,18,8,.22)'; g.fillRect(x, y, 2, 13);
      g.fillStyle = 'rgba(214,184,132,.22)'; g.fillRect(x, y + 6, 3, 3);
    }
  }
  /* 세로 장선 */
  for (const f of [.07, .5, .93]) {
    g.fillStyle = 'rgba(40,24,10,.30)'; g.fillRect(px + pw * f - 4, py, 8, ph);
    g.fillStyle = 'rgba(255,220,170,.07)'; g.fillRect(px + pw * f - 3, py, 3, ph);
  }
  /* 좌우 테두리 빔 */
  g.fillStyle = '#2e1c0c'; g.fillRect(px - 6, py - 4, 8, ph + 8); g.fillRect(px + pw - 2, py - 4, 8, ph + 8);
  g.fillStyle = '#6b4520'; g.fillRect(px - 5, py - 4, 3, ph + 8); g.fillRect(px + pw + 2, py - 4, 3, ph + 8);
  /* 물쪽 머리 (T자 빔) */
  g.fillStyle = '#3a2412'; g.fillRect(px - 12, py - 11, pw + 24, 13);
  g.fillStyle = '#7d542b'; g.fillRect(px - 12, py - 9, pw + 24, 5);
  g.fillStyle = 'rgba(255,228,176,.20)'; g.fillRect(px - 12, py - 11, pw + 24, 2);
  /* 말뚝 — 좌우로 튀어나온 기둥 (잔교로 읽히게) */
  for (let y = py + 14; y < py + ph; y += 74) {
    for (const sx of [px - 8, px + pw + 8]) {
      g.fillStyle = 'rgba(4,12,20,.32)';
      g.beginPath(); g.ellipse(sx + 4, y + 18, 11, 6, 0, 0, TAU); g.fill();
      g.fillStyle = '#241505'; g.beginPath(); g.arc(sx, y + 6, 8, 0, TAU); g.fill();
      g.fillStyle = '#6b4520'; g.beginPath(); g.arc(sx, y + 5, 5.5, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,228,176,.30)'; g.beginPath(); g.arc(sx - 2, y + 3, 2, 0, TAU); g.fill();
    }
  }
  /* 계류봉 · 밧줄 */
  for (const bx of [px + 26, px + pw - 40]) {
    g.fillStyle = '#2c1c0c'; g.fillRect(bx, py - 28, 16, 36);
    g.fillStyle = '#6b4520'; g.fillRect(bx + 2, py - 28, 6, 36);
    g.fillStyle = 'rgba(255,220,170,.22)'; g.fillRect(bx, py - 28, 16, 3);
  }
  g.strokeStyle = 'rgba(206,180,128,.5)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(px + 30, py - 34); g.quadraticCurveTo(px + pw * .5, py - 22, px + pw - 34, py - 34); g.stroke();
  /* 육지 접합부 */
  g.fillStyle = 'rgba(20,12,4,.35)'; g.fillRect(px - 2, py + ph - 5, pw + 4, 7);
  g.restore();
}
function lonBoat(g, x, y, dir) {
  g.save(); g.translate(x, y); g.scale(dir, 1);
  g.fillStyle = 'rgba(4,16,28,.34)';
  g.beginPath(); g.ellipse(0, 14, 46, 9, 0, 0, TAU); g.fill();
  g.beginPath();
  g.moveTo(-48, 0); g.quadraticCurveTo(-30, 18, 30, 16); g.quadraticCurveTo(52, 12, 60, -2);
  g.quadraticCurveTo(40, 12, 12, 11); g.quadraticCurveTo(-20, 11, -48, 0); g.closePath();
  g.fillStyle = '#5b3a1c'; g.fill(); g.strokeStyle = '#2e1c0c'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#7d542b'; g.fillRect(-26, 2, 52, 4);
  // 노
  g.strokeStyle = '#a5793c'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-8, 4); g.lineTo(-34, -18); g.stroke();
  g.beginPath(); g.moveTo(10, 4); g.lineTo(36, -16); g.stroke();
  g.restore();
}

/* =========================================================================
   건물 페인팅 — 스프라이트 재사용 + 절차 대형 건축
   ========================================================================= */
const LON_EXTRA_SOLID = [];   /* 절차 건물/수목 등 추가 충돌 (px) */
let LON_FOUNTAIN = null;

function lonPaintBuildings(g) {
  const list = LON_BLDS.map(b => ({ b: b, r: lonBldRect(b) }));
  for (const f of LON_FILL) list.push({ f: f, r: lonFillRect(f) });
  list.sort((a, c) => (a.r.y + a.r.h) - (c.r.y + c.r.h));
  for (const it of list) {
    if (it.f) {
      const c = lonSpr(it.f.spr, it.f.f);
      if (c) {
        g.save(); g.globalAlpha = .33; g.fillStyle = '#000';
        g.beginPath(); g.ellipse(it.r.x + it.r.w / 2, it.r.y + it.r.h - 4, it.r.w * .46, 13, 0, 0, TAU); g.fill(); g.restore();
        if (it.f.flip) {
          g.save(); g.translate(it.r.x + it.r.w, it.r.y); g.scale(-1, 1);
          g.drawImage(c, 0, 0, it.r.w, it.r.h); g.restore();
        } else g.drawImage(c, it.r.x, it.r.y, it.r.w, it.r.h);
        LON_EXTRA_SOLID.push({ x: it.r.x + 6, y: it.r.y + 8, w: it.r.w - 12, h: it.r.h - 8 });
      }
      continue;
    }
    lonPaintSpriteBld(g, it.b, it.r);
    LON_EXTRA_SOLID.push({ x: it.r.x + 8, y: it.r.y + 10, w: it.r.w - 16, h: it.r.h - 10 });
  }
  /* 런던탑 (랜드마크 · 16비트 성 스프라이트) */
  const tm = MET['b.l_tower'] || { w: 447, h: 400 };
  const tr = LON.tower = { x: 56 * LT - tm.w / 2, y: 67.6 * LT - tm.h, w: tm.w, h: tm.h };
  const tc = lonSpr('b.l_tower');
  if (tc) {
    g.save(); g.globalAlpha = .34; g.fillStyle = '#000';
    g.beginPath(); g.ellipse(tr.x + tr.w / 2, tr.y + tr.h - 6, tr.w * .44, 16, 0, 0, TAU); g.fill(); g.restore();
    g.drawImage(tc, tr.x, tr.y, tr.w, tr.h);
  }
  LON_EXTRA_SOLID.push({ x: tr.x + 10, y: tr.y + 40, w: tr.w - 20, h: tr.h - 46 });
  /* 왕실 정원 · 분수 */
  lonPaintGarden(g);
  /* 광장 · 거리 장식 */
  lonPaintDecor(g);
  /* 뒷골목 성벽 (런던탑 좌우 · 남쪽 성벽) */
  lonCityWall(g, 0, 45 * LT, 71.4 * LT);
  lonCityWall(g, 63 * LT, LON_W, 71.4 * LT);
  LON_EXTRA_SOLID.push({ x: 0, y: 71.4 * LT - 14, w: 45 * LT, h: 40 });
  LON_EXTRA_SOLID.push({ x: 63 * LT, y: 71.4 * LT - 14, w: LON_W - 63 * LT, h: 40 });
  /* 부두 크레인 */
  lonCrane(g, 14 * LT, 9.2 * LT, false);
  lonCrane(g, 46 * LT, 9.2 * LT, true);
  LON_EXTRA_SOLID.push({ x: 13 * LT, y: 9.0 * LT, w: 2 * LT, h: 22 });
  LON_EXTRA_SOLID.push({ x: 45 * LT, y: 9.0 * LT, w: 2 * LT, h: 22 });
}

function lonPaintSpriteBld(g, b, r) {
  const c = lonSpr(b.spr, b.filter);
  if (!c) return;
  g.save(); g.globalAlpha = .34; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(r.x + r.w / 2, r.y + r.h - 4, r.w * .46, 14, 0, 0, TAU); g.fill(); g.restore();
  g.drawImage(c, r.x, r.y, r.w, r.h);
  /* 창문 온기 */
  g.save(); g.globalCompositeOperation = 'lighter';
  const winY = r.y + r.h * .58, winX = r.x + r.w * .5;
  const rg = g.createRadialGradient(winX, winY, 4, winX, winY, r.w * .38);
  rg.addColorStop(0, 'rgba(255,186,96,.10)'); rg.addColorStop(1, 'rgba(255,160,70,0)');
  g.fillStyle = rg; g.fillRect(winX - r.w * .4, winY - r.w * .4, r.w * .8, r.w * .8);
  g.restore();
  lonDoorMat(g, b._door.x, b._door.y + 10, b.noDoor);
}

/* 문 앞 매트 + 등불 */
function lonDoorMat(g, x, y, none) {
  if (none) return;
  g.save();
  g.fillStyle = 'rgba(0,0,0,.32)';
  g.beginPath(); g.ellipse(x, y - 4, 46, 15, 0, 0, TAU); g.fill();
  for (let i = 0; i < 3; i++) {
    const w = 96 - i * 9;
    g.fillStyle = i === 0 ? '#a89b80' : '#8e8268';
    g.fillRect(x - w / 2, y - 16 + i * 9, w, 9);
    g.fillStyle = 'rgba(255,246,220,.16)'; g.fillRect(x - w / 2, y - 16 + i * 9, w, 2);
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x - w / 2, y - 8 + i * 9, w, 2);
  }
  g.fillStyle = '#5c1a1c'; g.fillRect(x - 34, y + 10, 68, 14);
  g.fillStyle = '#7a2a26'; g.fillRect(x - 32, y + 11, 64, 11);
  g.strokeStyle = 'rgba(226,196,120,.65)'; g.lineWidth = 2;
  g.strokeRect(x - 30, y + 12, 60, 9);
  for (const s of [-1, 1]) {
    g.fillStyle = '#2a2118'; g.fillRect(x + s * 56 - 3, y - 26, 6, 34);
    g.fillStyle = '#6b5426'; g.fillRect(x + s * 56 - 9, y - 34, 18, 10);
    g.fillStyle = 'rgba(255,206,120,.9)'; g.fillRect(x + s * 56 - 6, y - 32, 12, 7);
  }
  g.restore();
}

/* ---------------- 채움 가옥 (도시 밀도 · 상호작용 없음) ---------------- */
const LON_FILL = [
  /* ── Z1 강변 뒤편 · 하역장 헛간 (앞줄 건물 사이로 지붕만 내미는 뒷줄) ── */
  { cx: 13.1, by: 19.0, spr: 'b.l_smith', f: 'saturate(.85) brightness(.92)', sc: 1 },
  { cx: 44.6, by: 20.2, spr: 'b.l_wharf', f: 'saturate(.9) brightness(.94)', sc: 1 },
  { cx: 51.2, by: 21.8, spr: 'b.l_marina', f: 'saturate(.95) brightness(.95)', sc: 1 },
  { cx: 58.8, by: 20.0, spr: 'b.l_cottage', f: 'saturate(.85) brightness(.9)', sc: 1 },
  { cx: 65.8, by: 21.4, spr: 'b.l_guild2', f: 'sepia(.24) brightness(.93)', sc: 1 },
  /* ── Z2 환전가 뒤편 · 골목 안쪽 ── */
  { cx: 66.8, by: 33.4, spr: 'b.l_shop', f: 'saturate(.95) brightness(.96)', sc: 1 },
  { cx: 24.5, by: 30.2, spr: 'b.l_smith', f: 'sepia(.3) brightness(.95)', sc: .92 },
  /* ── Z3 광장 좌우 날개 ── */
  { cx: 60.8, by: 45.3, spr: 'b.l_herb', f: 'saturate(1.05) brightness(1.0)', sc: 1 },
  { cx: 67.8, by: 44.6, spr: 'b.l_home', f: 'saturate(.92) brightness(.98)', sc: 1 },
  { cx: 26.6, by: 41.6, spr: 'b.l_cottage', f: 'saturate(.9) brightness(.94)', sc: .9 },
  /* ── Z5 뒷골목 빈민가 ── */
  { cx: 3.4, by: 66.8, spr: 'b.l_cottage', f: 'saturate(.45) brightness(.6)', sc: 1 },
  { cx: 19.0, by: 67.2, spr: 'b.l_guild2', f: 'sepia(.55) saturate(.6) brightness(.66)', sc: 1 },
  { cx: 66.0, by: 66.4, spr: 'b.l_shop', f: 'saturate(.5) brightness(.62)', sc: .95 },
];
function lonFillRect(f) {
  const m = MET[f.spr] || { w: 392, h: 392 };
  const w = m.w * f.sc, h = m.h * f.sc;
  return { x: f.cx * LT - w / 2, y: f.by * LT - h, w: w, h: h };
}

/* ---------------- (코드 도형 건축 폐기 — 전부 16비트 스프라이트) ---------------- */
function lonPaintGarden(g) {
  const hedge = (hx, hy, hw, hh) => {
    g.fillStyle = 'rgba(0,0,0,.30)'; g.fillRect(hx + 3, hy + hh - 4, hw, 6);
    g.fillStyle = '#2f4a24'; g.fillRect(hx, hy, hw, hh);
    for (let y = hy; y < hy + hh; y += 8) {
      for (let x = hx; x < hx + hw; x += 8) {
        const v = lh(x | 0, y | 0, 3);
        g.fillStyle = v < .4 ? '#3d5c2c' : v < .75 ? '#4a6b35' : '#33501f';
        g.fillRect(x + 1, y + 1, 6, 6);
      }
    }
    g.fillStyle = 'rgba(180,210,140,.16)'; g.fillRect(hx, hy, hw, 2);
    LON_EXTRA_SOLID.push({ x: hx + 2, y: hy + 2, w: hw - 4, h: hh - 4 });
  };
  /* 석조 난간 (게이트 구간은 비운다) */
  const rail = (x0, x1, y, gates) => {
    const segs = [];
    let cur = x0;
    for (const gt of (gates || [])) { segs.push([cur, gt[0]]); cur = gt[1]; }
    segs.push([cur, x1]);
    for (const sg of segs) {
      if (sg[1] - sg[0] < 24) continue;
      const yy = y * LT;
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(sg[0] * LT, yy + 10, (sg[1] - sg[0]) * LT, 8);
      g.fillStyle = '#9c9078'; g.fillRect(sg[0] * LT, yy - 6, (sg[1] - sg[0]) * LT, 14);
      g.fillStyle = 'rgba(255,246,224,.24)'; g.fillRect(sg[0] * LT, yy - 6, (sg[1] - sg[0]) * LT, 3);
      for (let x = sg[0] * LT; x < sg[1] * LT; x += 26) {
        g.fillStyle = '#8e8268'; g.fillRect(x, yy - 16, 9, 24);
        g.fillStyle = '#b3a68b'; g.fillRect(x + 1, yy - 20, 7, 6);
        g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 7, yy - 16, 2, 24);
      }
      LON_EXTRA_SOLID.push({ x: sg[0] * LT, y: yy - 8, w: (sg[1] - sg[0]) * LT, h: 18 });
    }
  };
  /* ── 서쪽 정원 ── */
  rail(1.9, 25.1, 50.9, [[10.9, 14.1]]);
  rail(1.9, 25.1, 57.3, [[10.9, 14.1]]);
  hedge(3.0 * LT, 52.2 * LT, 6.4 * LT, 22);
  hedge(3.0 * LT, 55.6 * LT, 6.4 * LT, 22);
  hedge(16.6 * LT, 52.2 * LT, 6.8 * LT, 22);
  hedge(16.6 * LT, 55.6 * LT, 6.8 * LT, 22);
  for (const tp of [[6.6, 51.7], [6.6, 56.4], [20.4, 51.7], [20.4, 56.4], [14.0, 56.4]]) {
    lonTopiary(g, tp[0] * LT, tp[1] * LT);
  }
  LON_FOUNTAIN = { x: 10.4 * LT, y: 54.4 * LT };
  lonFountain(g, LON_FOUNTAIN.x, LON_FOUNTAIN.y, 66);
  /* ── 동쪽 정원 ── */
  rail(46.9, 70.1, 50.9, [[62.2, 65.4]]);
  rail(46.9, 51.0, 57.0, []);
  rail(61.2, 70.1, 57.0, [[62.2, 65.4]]);
  hedge(47.6 * LT, 52.2 * LT, 3.4 * LT, 20);
  hedge(47.6 * LT, 55.6 * LT, 3.4 * LT, 20);
  hedge(66.0 * LT, 52.2 * LT, 3.8 * LT, 20);
  hedge(66.0 * LT, 55.6 * LT, 3.8 * LT, 20);
  for (const tp of [[49.4, 51.7], [49.4, 56.4], [67.8, 51.7], [67.8, 56.4], [64.0, 56.4]]) {
    lonTopiary(g, tp[0] * LT, tp[1] * LT);
  }
  lonFountain(g, 63.6 * LT, 54.2 * LT, 62);
  /* ── 화단 (꽃) ── */
  for (let i = 0; i < 90; i++) {
    const side = i % 2;
    const bx = side ? 50.4 : 2.6, bw = side ? 18 : 24;
    const px = (bx + lh(i, 1, 4) * bw) * LT, py = (51.2 + lh(i, 2, 4) * 5.6) * LT;
    const c = ['#c9553f', '#e3b23c', '#d76a8a', '#e8e0c8'][Math.floor(lh(i, 3, 4) * 4)];
    g.fillStyle = c; g.beginPath(); g.ellipse(px, py, 4, 3, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(30,60,20,.5)'; g.fillRect(px - 1, py + 2, 2, 3);
  }
}
function lonFountain(g, cx, cy, rr) {
  g.save();
  g.globalAlpha = .3; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(cx, cy + 18, rr + 6, 20, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 8 + i * Math.PI / 4;
    const px = cx + Math.cos(a) * (rr + 10), py = cy + Math.sin(a) * (rr * .62 + 10);
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath();
  g.fillStyle = '#a89b80'; g.fill();
  g.strokeStyle = '#6b6250'; g.lineWidth = 4; g.stroke();
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 8 + i * Math.PI / 4;
    const px = cx + Math.cos(a) * (rr - 6), py = cy + Math.sin(a) * (rr * .62 - 6);
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath();
  const wg = g.createLinearGradient(cx - rr, cy - rr, cx + rr, cy + rr);
  wg.addColorStop(0, '#4f8fb8'); wg.addColorStop(.5, '#2f6e99'); wg.addColorStop(1, '#1d4f75');
  g.fillStyle = wg; g.fill();
  g.strokeStyle = 'rgba(190,230,255,.35)'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#c9bda2'; g.fillRect(cx - 7, cy - 34, 14, 34);
  g.beginPath(); g.ellipse(cx, cy - 36, 22, 9, 0, 0, TAU); g.fillStyle = '#b3a68b'; g.fill();
  g.strokeStyle = 'rgba(160,220,255,.55)'; g.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU;
    g.beginPath(); g.moveTo(cx, cy - 40);
    g.quadraticCurveTo(cx + Math.cos(a) * 26, cy - 52, cx + Math.cos(a) * 34, cy - 8);
    g.stroke();
  }
  g.restore();
  LON_EXTRA_SOLID.push({ x: cx - rr, y: cy - rr * .62, w: rr * 2, h: rr * 1.3 });
}

function lonCrane(g, x, y, flip) {
  g.save(); g.translate(x, y); g.scale(flip ? -1 : 1, 1);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 0, 46, 12, 0, 0, TAU); g.fill();
  g.fillStyle = '#4a3016'; g.fillRect(-34, -18, 68, 18);
  g.fillStyle = '#6b4520'; g.fillRect(-30, -14, 60, 8);
  g.fillStyle = '#5b3a1c'; g.fillRect(-10, -150, 16, 134);
  g.fillStyle = '#7d542b'; g.fillRect(-8, -150, 6, 134);
  g.strokeStyle = '#5b3a1c'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, -140); g.lineTo(70, -122); g.stroke();
  g.beginPath(); g.moveTo(0, -100); g.lineTo(58, -118); g.stroke();
  g.strokeStyle = 'rgba(200,170,110,.9)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(70, -122); g.lineTo(70, -56); g.stroke();
  g.fillStyle = '#3a2a18'; g.fillRect(64, -56, 12, 10);
  g.restore();
}

function lonCityWall(g, x0, x1, y) {
  lonTex(g, 'stone16', x0, y, x1 - x0, 84, { sc: .45, seed: 19, tint: '#6a7078', alpha: .28 });
  for (let x = x0; x < x1; x += 48) { g.fillStyle = '#a89b80'; g.fillRect(x + 6, y - 14, 26, 16); }
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x0, y - 2, x1 - x0, 6);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0, y + 80, x1 - x0, 8);
}

/* =========================================================================
   런던 씬 — 이동 · 상호작용 · 그리기
   ========================================================================= */
function lonZ4Open() {
  const h = S.min / 60;
  return h >= 6 && h < 19;
}
function lonZoneAt(y) {
  const ty = y / LT;
  for (const z of LON_ZONES) if (ty >= z.y0 && ty < z.y1) return z;
  return ty < LON_ZONES[0].y0 ? LON_ZONES[0] : LON_ZONES[LON_ZONES.length - 1];
}
function lonInit() {
  if (LON.bake) return;
  LON_EXTRA_SOLID.length = 0;
  for (const b of LON_BLDS) lonBldRect(b);
  const c = document.createElement('canvas');
  c.width = LON_W; c.height = LON_H + 340;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  lonPaintGround(g);
  lonPaintWater(g);
  lonPaintBuildings(g);
  /* 하단 여유분 (카메라가 지도 끝까지 내려갈 수 있도록) */
  g.save(); g.beginPath(); g.rect(0, LON_H, LON_W, 340); g.clip();
  g.fillStyle = '#241a10'; g.fillRect(0, LON_H, LON_W, 340);
  g.restore();
  LON.bake = c;
  /* 충돌: 건물 · 절차 구조물 · 소품 */
  LON.solid = LON_EXTRA_SOLID.slice();
  for (const p of LON_PROPS) {
    if (!p.solid) continue;
    const m = MET['p.' + p.k] || { w: 60, h: 40 };
    p._sol = { x: p.x - p.solid[0] / 2, y: p.y - p.solid[1] / 2, w: p.solid[0], h: p.solid[1] };
    LON.solid.push(p._sol);
  }
}
function lonCanWalk(x, y, r) {
  if (x < 22 || x > LON_W - 22 || y > LON_H - 22) return false;
  if (y < LON_WATER * LT + 14) {
    let onPier = false;
    for (const pr of LON_PIERS) {
      if (x > pr.x0 * LT + 12 && x < pr.x1 * LT - 12 && y > pr.y0 * LT + 26 && y < pr.y1 * LT) { onPier = true; break; }
    }
    if (!onPier) return false;
  }
  for (const s of LON.solid) {
    if (x + r > s.x && x - r < s.x + s.w && y > s.y && y - r < s.y + s.h) return false;
  }
  return true;
}
function lonCamUpdate() {
  const p = LON.player;
  /* 상단 HUD 바(199) + 여유 16 아래로 화면을 내린다 → 잔교·배·머리가 HUD에 가리지 않는다 */
  const VIEW_TOP = 215, VIEW_H = CH - VIEW_TOP - 286;
  const pan = LON.pan || { x: 0, y: 0 };
  const Z = LON.zoom || 1;
  /* 확대/축소 — 화면에 담기는 월드 크기 */
  const vw = CW / Z, vh = CH / Z;
  /* 월드 x 범위 = ARTX0(−256) ~ ARTX1(1537) — 와이드 확장부 포함 */
  const xa = (typeof ARTX0 === 'number' ? ARTX0 : 0), xb = (typeof ARTX1 === 'number' ? ARTX1 : LON_W);
  const mx = Math.max(0, (xb - xa) - vw);
  const cx = mx > 0 ? clamp(clamp(p.x - vw / 2 - xa, 0, mx) + pan.x / Z, 0, mx) : mx / 2;
  LON.cam.x = xa + cx;
  /* 축소 상태에서는 도시 위쪽 끝까지 담을 수 있게 위 한계를 배율에 맞춰 내린다 */
  LON.cam.y = clamp(p.y - (VIEW_TOP + VIEW_H * 0.56) / Z + pan.y / Z, Math.min(-230, -VIEW_TOP / Z), Math.max(0, LON_H + 340 - vh));
}

SCENES.port = {
  enter(opts) {
    lonInit();
    S.mode = 'port';
    $('#title').classList.add('hidden');
    uiMode('port');
    $('#hud').classList.remove('slim');
    $('#autobanner').classList.remove('show');
    LON.upGhost = !!IN.up;
    LON.lbl = null; LON.near = null;
    /* 2026-12-23(4차) — 실내에서 돌아오면 지난 자동 도보 상태를 끝낸다(나가자마자 다시 걸어가 들어가던 루프 방지) */
    LON.path = null; LON.autoDir = null; LON._goto = null; LON.stallT = 0;
    const p = LON.player;
    if (opts && opts.at) { p.x = opts.at.x; p.y = opts.at.y; }
    else if (opts && opts.x != null) { p.x = opts.x; p.y = opts.y; }
    else { p.x = 13.05 * LT; p.y = 6.40 * LT; }
    p.dir = 'down'; p.bob = 0; p.walkT = 0; p.mv = false;
    LON.zone = lonZoneAt(p.y);
    lonCamUpdate();
    lonSetActs();
    syncHUD();
    closeDialog();
  },
  tick(dt) {
    advanceTime(dt * 1.6);
    const p = LON.player, sp = 168 * (window.__QA_SP || 1);   /* __QA_SP: 자동 QA 보행 배속 (실플레이 1) */
    /* ── 안전 복구: 충돌 박스 안에 갇혔으면 가장 가까운 바닥으로 꺼낸다 ── */
    if (!lonCanWalk(p.x, p.y, 17)) {
      let best = null, bd = 1e9;
      for (let r = 10; r <= 260; r += 10) {
        for (let i = 0; i < 36; i++) {
          const a = i / 36 * TAU;
          const qx = p.x + Math.cos(a) * r, qy = p.y + Math.sin(a) * r;
          if (lonCanWalk(qx, qy, 17)) {
            const dd = Math.hypot(qx - p.x, qy - p.y);
            if (dd < bd) { bd = dd; best = [qx, qy]; }
          }
        }
        if (best) break;
      }
      if (best) { p.x = best[0]; p.y = best[1]; lonCamUpdate(); }
    }
    /* 지도 핀 자동 도보 — 경로가 있으면 그쪽으로. D패드·키보드 입력이 오면 즉시 수동 복귀 */
    if (LON.path && (IN.left || IN.right || IN.up || IN.down)) {
      LON.path = null; LON.autoDir = null; LON._goto = null; LON.stallT = 0;
    }
    let _arrived = null;
    if (LON.path && LON.path.length) {
      const wp = LON.path[0];
      const vx = wp[0] - p.x, vy = wp[1] - p.y, dl = Math.hypot(vx, vy);
      if (dl < 10) {
        LON.path.shift(); LON.autoDir = null;
        if (!LON.path.length) {
          LON.path = null;
          if (LON._goto) { _arrived = LON._goto.done; LON._goto = null; }
        }
      } else { LON.autoDir = [vx / dl, vy / dl]; LON._dl = dl; }
    }
    if (_arrived) { try { _arrived(); } catch (e) { } return; }
    const _manual = (IN.right - IN.left) || (IN.down - IN.up);
    let dx = (IN.right - IN.left), dy = (IN.down - IN.up);
    if (LON.autoDir && !_manual) { dx = LON.autoDir[0]; dy = LON.autoDir[1]; }
    else if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
    const prevY = p.y, prevX = p.x;
    /* 자동 도보는 다음 경유점을 지나치지 않게 한 걸음 폭을 남은 거리로 제한 (m8cTickWalk 와 같음) */
    const _dt = (LON.autoDir && !_manual && LON._dl != null) ? Math.min(dt, LON._dl / Math.max(1, sp)) : dt;
    const nx = p.x + dx * sp * _dt, ny = p.y + dy * sp * _dt;
    if (LON.autoDir && !_manual) {
      /* 2026-12-19 — 자동 도보는 44_m8_city.js 처럼 NPC 몸통에 막히지 않는다(길 위 행인에 끼어 멈추던 문제) */
      if (lonCanWalk(nx, p.y, 17)) p.x = nx;
      if (lonCanWalk(p.x, ny, 17)) p.y = ny;
    } else {
      if (lonWalkP(nx, p.y)) p.x = nx;
      if (lonWalkP(p.x, ny)) p.y = ny;
    }
    /* Z4는 낮에만 개방 — 밤에는 근위병이 막는다 */
    const inZ4 = p.y > LON_Z4Y0 * LT && p.y < LON_Z4Y1 * LT;
    const wasZ4 = prevY > LON_Z4Y0 * LT && prevY < LON_Z4Y1 * LT;
    if (inZ4 && !wasZ4 && !lonZ4Open()) {
      p.y = prevY; p.x = prevX;
      if (performance.now() - LON.nightBlockT > 4000) {
        LON.nightBlockT = performance.now();
        toast('근위병이 길을 막습니다 — 「오늘 알현은 끝났다. 해가 뜨면 다시 오라.」', 3200);
      }
    }
    p.mv = false;
    if (Math.abs(p.x - prevX) + Math.abs(p.y - prevY) > 0.2 && (dx || dy)) {
      p.walkT += dt * 9;
      p.bob = Math.abs(Math.sin(p.walkT)) * -1.6;
      if (Math.abs(dx) > Math.abs(dy)) p.dir = dx > 0 ? 'right' : 'left';
      else p.dir = dy > 0 ? 'down' : 'up';
      p.mv = true;
      if (typeof stepSfx === 'function') stepSfx();
      if (Math.random() < dt * 5) LON.parts.push({ x: p.x + rnd(-8, 8), y: p.y, t: 0, life: .55 });
    } else { p.bob *= 0.9; p.walkT = 0; }
    if (LON.path) {
      if (Math.abs(p.x - (LON.stallX || 0)) + Math.abs(p.y - (LON.stallY || 0)) > 4) {
        LON.stallX = p.x; LON.stallY = p.y; LON.stallT = 0;
      } else {
        LON.stallT = (LON.stallT || 0) + dt;
        if (LON.stallT > 1.0) {
          /* 2026-12-23 — 막히면(NPC 등) 바로 포기하지 않고 현재 자리에서 경로를 다시 찾아 우회한다 */
          const g = LON._goto;
          if (g && g.tx != null && (g.retry || 0) < 4) {
            g.retry = (g.retry || 0) + 1;
            const np = lonPathFind(g.tx, g.ty);
            if (np && np.length) {
              LON.path = np; LON.autoDir = null; LON.stallT = 0; LON.stallX = p.x; LON.stallY = p.y;
              return;
            }
          }
          LON.path = null; LON.autoDir = null; LON._goto = null; LON.stallT = 0;
          toast(T('길이 막혀 자동 이동을 멈췄습니다 — 조타륜·방향키로 직접 걸어가세요', 'The way is blocked — auto-walk stopped. Walk the rest with the D-pad.'), 2400);
        }
      }
    }
    for (const q of LON.parts) q.t += dt;
    LON.parts = LON.parts.filter(q => q.t < q.life);
    /* 자유 시점 — 이동 입력이 들어오면 에드워드 시점으로 부드럽게 복귀 */
    if (LON.pan && (LON.pan.x || LON.pan.y) && (dx || dy)) {
      LON.pan.x *= .62; LON.pan.y *= .62;
      if (Math.abs(LON.pan.x) < 1.5 && Math.abs(LON.pan.y) < 1.5) { LON.pan.x = 0; LON.pan.y = 0; }
    }
    lonCamUpdate();
    /* 구역 배너 */
    const z = lonZoneAt(p.y);
    if (z !== LON.zone) { LON.zone = z; LON.banner = { z: z, t: 0 }; }
    if (LON.banner) { LON.banner.t += dt; if (LON.banner.t > 2.6) LON.banner = null; }
    /* 근접 대상 — 1.1.29 (#5) 반경 확대(104 → 124): 바로 옆·한 발짝 빗나간 자리에서도 잡히게 */
    let best = null, bd = 124;
    for (const b of LON_BLDS) {
      if (b.noDoor) continue;
        /* 문 정면(아래·일부는 위) 좁은 창 안에서만 인식 — 옆을 스쳐도 잡히지 않게 */
      const relL = p.y - b._door.y;
      const frontL = b.enterAtTop ? (relL <= -2 && relL >= -70) : (relL >= 0 && relL <= 88);
      if (Math.abs(p.x - b._door.x) > 58 || !frontL) continue;
      const d = dist(p.x, p.y, b._door.x, b._door.y + 22);
      if (d < bd) { bd = d; best = { type: 'door', b: b }; }
    }
    for (const n of LON_NPCS) {
      const d = dist(p.x, p.y, n.x * LT, n.y * LT);
      if (d < bd) { bd = d; best = { type: 'npc', n: n }; }
    }
    for (const pr of LON_PROPS) {
      if (!pr.act) continue;
      const d = dist(p.x, p.y, pr.x, pr.y);
      if (d < 96 && d < bd) { bd = d; best = { type: 'prop', pr: pr }; }
    }
    /* 구석 명소 — 살펴보기 */
    if (typeof LON_SPOTS !== 'undefined') {
      for (const s of LON_SPOTS) {
        const d = dist(p.x, p.y, s.x * LT, s.y * LT);
        if (d < 86 && d < bd) { bd = d; best = { type: 'spot', sp: s }; }
      }
    }
    if (LON.tower) {
      const t = LON.tower;
      const d = dist(p.x, p.y, t.x + t.w / 2, t.y + t.h + 6);
      if (d < 150 && d < bd) { bd = d; best = { type: 'tower' }; }
    }
    const dph = dist(p.x, p.y, LON_PIERHEAD.x, LON_PIERHEAD.y + 40);
    if (dph < 150) best = { type: 'ship' };
    const ds = dist(p.x, p.y, LON_ST.ship.x, LON_ST.ship.y + 60);
    if (ds < 150) best = { type: 'ship' };
    LON.near = best;
    setActDisabled('act', !best);
    const lbl = !best ? '대화하기' : (best.type === 'ship' ? '출항하기' : best.type === 'spot' ? '살펴보기' : best.type === 'door' ? '입장하기' : '대화하기');
    if (LON.lbl !== lbl) { LON.lbl = lbl; setActLabel('act', lbl); }
    /* 문 앞에서 ▲ → 자동 입장 — 계단·계단 폭 전체에서 걸리도록 좌우 여유 96px (2026-12-16)
       단, 계단 위에 문이 있는 성당은 계단을 다 올라가 문 앞에 섰을 때만 입장한다 */
    if (!IN.up) LON.upGhost = false;
    if (IN.up && !LON.upGhost && !window.__QA_NOAUTO && best && best.type === 'door' && !LON.path) {
      const b = best.b;
      const atDoor = !(b.enterAtTop && p.y > b._door.y - 6);
      const relA = p.y - b._door.y;
      const frontA = b.enterAtTop ? (relA <= 0 && relA >= -26) : (relA >= 0 && relA <= 26);
      if (atDoor && Math.abs(p.x - b._door.x) < 34 && frontA) { lonEnterDoor(b); return; }
    }
  },
  draw() { lonDraw(); }
};

function lonSetActs() {
  /* 1.1.29 (#32) — 하단 버튼 목록·순서를 모든 항구와 통일: 대화하기 · 지도 · 메뉴 + 교역소 · 출항 (버튼 = 즉시 입장) */
  setActs([
    { id: 'act', kind: 'act', label: '대화하기', svg: SVG_TALK, fn: lonInteract },
    { id: 'map', kind: 'chip', label: '지도', icon: 'chart', fn: () => openPortMap('port') },
    { id: 'menu', kind: 'chip', label: '메뉴', icon: 'chest', fn: openMenu },
    { id: 'trade', kind: 'chip', label: T('교역소', 'Trade'), icon: 'coin', fn: () => { const b = LON_BLDS.find(x => x.room === 'trade'); if (b) lonEnterDoor(b); else openTradeSheet('london', 'buy'); } },
    { id: 'supply', kind: 'chip', label: T('보급·수리', 'Supply·Repair'), icon: 'meat', fn: () => { if (typeof openSupplyRepairSheet === 'function') openSupplyRepairSheet(); } },
    { id: 'sail', kind: 'chip', label: T('출항', 'Set sail'), icon: 'compass', fn: openDepart }
  ]);
}

/* ---------------- 상호작용 ---------------- */
function lonInteract() {
  /* 2026-12-23 — 버튼을 누른 그 순간의 자리에서 가장 가까운 대상을 다시 찾는다 (틱 사이에 남은 먼 NPC를 잡던 문제) */
  let n = LON.near;
  try {
    const p = LON.player, cv = [];
    let bd = 124, best = null;
    for (const b of LON_BLDS) {
      if (b.noDoor) continue;
      const relL = p.y - b._door.y;
      const frontL = b.enterAtTop ? (relL <= -2 && relL >= -70) : (relL >= 0 && relL <= 88);
      if (Math.abs(p.x - b._door.x) > 58 || !frontL) continue;
      const d = dist(p.x, p.y, b._door.x, b._door.y + 22);
      if (d < bd) { bd = d; best = { type: 'door', b: b }; }
    }
    for (const q of LON_NPCS) { const d = dist(p.x, p.y, q.x * LT, q.y * LT); if (d < bd) { bd = d; best = { type: 'npc', n: q }; } }
    for (const pr of LON_PROPS) { if (!pr.act) continue; const d = dist(p.x, p.y, pr.x, pr.y); if (d < 96 && d < bd) { bd = d; best = { type: 'prop', pr: pr }; } }
    if (typeof LON_SPOTS !== 'undefined') for (const sp of LON_SPOTS) { const d = dist(p.x, p.y, sp.x * LT, sp.y * LT); if (d < 86 && d < bd) { bd = d; best = { type: 'spot', sp: sp }; } }
    if (LON.tower) { const t = LON.tower, d = dist(p.x, p.y, t.x + t.w / 2, t.y + t.h + 6); if (d < 150 && d < bd) { bd = d; best = { type: 'tower' }; } }
    if (dist(p.x, p.y, LON_PIERHEAD.x, LON_PIERHEAD.y + 40) < 150) best = { type: 'ship' };
    if (dist(p.x, p.y, LON_ST.ship.x, LON_ST.ship.y + 60) < 150) best = { type: 'ship' };
    if (best) { n = best; LON.near = best; }
  } catch (e) { }
  if (!n) { toast('주변이 조용합니다 — 문 앞에서 ▲를 누르면 들어갑니다'); return; }
  if (n.type === 'door') lonEnterDoor(n.b);
  else if (n.type === 'npc') {
    const lines = n.n.lines;
    const i = Math.floor(Math.random() * lines.length);
    say(n.n.name, lines[i], [{ label: '닫기', icon: null, fn: closeDialog }]);
  } else if (n.type === 'ship') openDepart();
  else if (n.type === 'spot') {
    const s = n.sp;
    const lines = s.lines || [];
    const i = Math.floor(Math.random() * lines.length);
    say(s.name, lines[i], [{ label: '닫기', icon: null, fn: closeDialog }]);
  }
  else if (n.type === 'tower') lonSheet('tower');
  else if (n.type === 'prop') {
    const pr = n.pr;
    if (pr.act === 'signpost') {
      say('이정표', '↑ 템스 부두 · 조선소 ｜ ↓ 상업가 · 중앙 광장 ｜ ※ 화이트홀은 낮에만 열립니다',
        [{ label: '닫기', fn: closeDialog }]);
    } else if (pr.act === 'chest') {
      if (LON.chests[pr.id]) { toast('빈 상자입니다'); return; }
      LON.chests[pr.id] = 1;
      S.gold += 140; try { if (typeof goldWhy === 'function') goldWhy('낡은 상자', 'old chest'); } catch (e) { } syncHUD();
      toast(T('낡은 상자에서 은화 140 G를 찾았습니다', 'Found 140 silver in an old chest'));
    }
  }
}
function lonEnterDoor(b) {
  if (LON.enterT && performance.now() - LON.enterT < 800) return;
  LON.enterT = performance.now();
  IN.up = 0;
  if (typeof sfx === 'function') sfx('door', .45);
  /* 1.1.29 (#44) — 문 앞 안내 토스트(「…앞으로 걸어갑니다」)가 문 안까지 남지 않게 지운다 */
  try { if (typeof toastClear === 'function') toastClear(); } catch (e) { }
  /* 개장 시간이 있는 건물 — 문 앞에서 막는다 (실내로 들어가기 전) */
  if (b.dayOnly && !lonZ4Open()) {
    say(T('근위병', 'Royal guard'), T('이 문은 낮에만 열립니다. 해가 뜨면 다시 오시오.', 'This door opens only by day. Come back after sunrise.'),
      [{ label: '닫기', fn: closeDialog }]); return;
  }
  if (b.nightOnly) {
    const h = S.min / 60;
    if (h < 21 && h > 3) {
      say(T('골목의 사내', 'Alley man'), T('이 문은 밤에만 열리네. 해가 지고 다시 오게.', 'This door opens only at night. Come back after dark.'),
        [{ label: '닫기', fn: closeDialog }]); return;
    }
  }
  if (b.room) {
    const sc = SCENES[b.room];
    /* 1.1.29 (#43) — 실내 배경이 아직 안 왔을 때 검은 화면이 길게 비지 않게: 배경이 올 때까지 「항해를 준비하는 중…」 */
    try {
      const R = (typeof ROOMS !== 'undefined') ? ROOMS[b.room] : null;
      if (R && R.bg && typeof window.__whenVoyageReady === 'function') { window.__whenVoyageReady([R.bg], () => { fadeTo(() => sc.enter({ ret: b.id })); }); return; }
    } catch (e) { }
    fadeTo(() => sc.enter({ ret: b.id }));
    return;
  }
  if (b.sheet) {
    if (b.sheet === 'marque' && !lonZ4Open()) {
      say(T('근위병', 'Royal guard'), T('심사소는 낮에만 문을 엽니다. 해가 뜨면 다시 오시오.', 'The marque office opens only by day. Come back after sunrise.'),
        [{ label: '닫기', fn: closeDialog }]); return;
    }
    lonSheet(b.sheet);
  }
}
function lonSheet(id) {
  const B = (label, fn, kind) => [label, fn, kind];
  if (id === 'customs') {
    /* 2026-12-23(4차) — 납부한 날에는 「통행 신고 (30 G)」 버튼을 없애고 완료 안내만 보여 준다 */
    const paid = (S.customsStampLondon === trDayOrd());
    /* 2026-12-25(11차) — 빈 배(화물 가치 0)에는 통행세를 받지 않는다 */
    let cval = 0;
    try { trInit(); for (const gid in S.cargo) { const c = S.cargo[gid]; if (c && c.qty > 0) cval += c.qty * trSellPrice('london', gid); } } catch (e) { }
    const cfee = cval > 0 ? 30 : 0;
    const cBtns = paid
      ? [B(T('오늘 통행 신고 완료', 'Declared for today'), () => { closeSheet(); toast(T('오늘 통행 신고는 이미 마쳤습니다', 'Passage declared for today')); }, 'ghost'), B('닫기', closeSheet, 'ghost')]
      : [B(cfee > 0 ? T('통행 신고 (' + cfee + ' G)', 'Declare passage (' + cfee + ' G)') : T('통행 신고 — 통행세 없음 (0 G)', 'Declare passage — no duty (0 G)'), () => {
        if (S.customsStampLondon === trDayOrd()) { toast(T('오늘 통행 신고는 이미 마쳤습니다', 'Passage already declared today')); return; }
        S.gold = Math.max(0, S.gold - cfee); S.customsStampLondon = trDayOrd();
        syncHUD(); closeSheet();
        toast(cfee > 0 ? T('통행 신고를 마쳤습니다 — ' + cfee + ' G', 'Passage declared — ' + cfee + ' G') : T('통행 신고를 마쳤습니다 — 통행세 없음', 'Passage declared — no duty due')); lonSheet('customs');
      }, 'primary'),
      B('닫기', closeSheet, 'ghost')];
    openSheet(T('세관 · 통행 검문', 'Customs · passage check'),
      '<p>' + T('세관원이 화물 목록을 훑어봅니다.', 'The customs officer runs an eye over your cargo list.') + '</p><div class="sep"></div>' +
      '<p>' + T(cfee > 0 ? '· 통행세: ' + num(cfee) + ' G' : '· 화물이 없어 통행세가 0 G 입니다', cfee > 0 ? '· Passage duty: ' + num(cfee) + ' G' : '· No cargo aboard — no passage duty (0 G)') + '</p><p>' + T('· 밀수 적발 시 화물 압수 + 벌금 500 G', '· Smuggling found: cargo seized + 500 G fine') + '</p>' +
      (paid ? '<p style="color:#8ee39a;font-weight:700">' + T('✔ 오늘 통행 신고를 마쳤습니다 — 배는 자유로이 나갈 수 있습니다.', '✔ Declared for today — your ship may sail freely.') + '</p>'
        : '<p style="font-size:calc(var(--u)*17);color:#a99a76">' + T('오늘은 검문이 느슨합니다. 배에 실린 것이 많지 않다면 그냥 지나가도 됩니다.', 'The watch is light today. If your hold is not heavy, you may simply pass.') + '</p>'),
      cBtns);
  } else if (id === 'invest') {
    /* M3 — 런던 항구 투자(발전도) 실제 시트 */
    openInvestSheet('london');
  } else if (id === 'insurance') {
    openSheet(T('왕실 보험 거래소', 'Royal Insurance Exchange'),
      '<p>' + T('보험 서기가 장부를 펼칩니다.', 'The insurance clerk opens the ledger.') + '</p><div class="sep"></div>' +
      '<p>' + T('“호크의 다음 항차는 인수 거절입니다.”', '“The Hawk’s next voyage is declined.”') + '</p>' +
      '<p style="font-size:calc(var(--u)*17);color:#a99a76">' + T('2장 「청어와 사슬」 — 보험 거래소에서 서류를 확인하십시오.', 'Ch2 “Herring and Chain” — check the papers at the insurance exchange.') + '</p>',
      [B(T('서류 확인', 'Check the papers'), () => { closeSheet(); toast(T('단서를 얻었습니다 — 보험 장부의 각주', 'Clue gained — a footnote in the insurance ledger')); }, 'primary'),
       B('닫기', closeSheet, 'ghost')]);
  } else if (id === 'exchange') {
    /* M3 — 환전상회에서도 런던 시세표·항구 투자로 바로 연결 */
    trInit();
    openSheet(T('환전 · 상회 — 런던 시세', 'Goldsmith & Exchange — London prices'),
      '<p>' + T('금은 세공인이 저울을 듭니다.', 'The goldsmith lifts his scales.') + '</p><div class="sep"></div>' +
      '<p>' + T('· 스페인 은괴 현재 런던 매입가', '· Spanish silver ingot, London buy price') + ' <b class="gold">' + num(trBuyPrice('london', 'silver_ingot')) + ' G</b></p>' +
      '<p>' + T('· 런던 발전도', '· London development') + ' <b class="gold">Lv.' + trLevel('london') + ' ' + trLevelName(trLevel('london')) + '</b></p>' +
      '<p>' + T('· 교역품 ' + TR_GOODS.length + '종 시세는 시세표에서 확인합니다.', '· See the price board for all ' + TR_GOODS.length + ' goods.') + '</p>' +
      '<p style="font-size:calc(var(--u)*17);color:#a99a76">' + T('환전은 항구마다 환율이 다릅니다.', 'Exchange rates differ by port.') + '</p>',
      [[T('런던 시세표 보기', 'London price board'), () => { closeSheet(); openTradeSheet('london', 'prices'); }, 'primary'],
       [T('런던 항구 투자', 'Invest in London'), () => { closeSheet(); openTradeSheet('london', 'invest'); }, 'ghost'],
       B('닫기', closeSheet, 'ghost')]);
  } else if (id === 'inn') {
    /* 1.1.29 (#57) — 런던 접객원 넬이 단골(2단계)이면 숙박비 25% 할인 (60 → 45 G) */
    const _lc0 = 60, _lc = (typeof hostessRestCost === 'function') ? hostessRestCost(_lc0) : _lc0;
    openSheet(T('여관 「황금 사슴」', 'The Golden Hart Inn'),
      innNightNoteHTML() +
      '<p>' + T('여관 주인이 열쇠를 집어 듭니다. 층 아래 잔 부딪는 소리가 잦아듭니다.', 'The innkeeper lifts a key from its hook as the din below fades.') + '</p><div class="sep"></div>' +
      '<p>· ' + T('식량', 'Food') + ' <b class="gold">' + ((typeof storeNum === 'function') ? storeNum(S.food) : Math.round(S.food || 0)) + ' / ' + Math.round(foodMax()) + ' · ' + daysTxt(foodDays()) + '</b> · ' + T('물', 'Water') + ' <b class="gold">' + ((typeof storeNum === 'function') ? storeNum(S.water) : Math.round(S.water || 0)) + ' / ' + Math.round(waterMax()) + ' · ' + daysTxt(waterDays()) + '</b></p>' +
      '<p>· ' + T('하룻밤 숙박 — ' + _lc + ' G', 'A night’s lodging — ' + _lc + ' G') + (_lc < _lc0 ? ' <span style="color:#8ee39a">' + T('(단골 할인 −' + (_lc0 - _lc) + ' G)', '(regular’s discount −' + (_lc0 - _lc) + ' G)') + '</span>' : '') + '</p>' +
      '<p>· ' + T('다음 날 아침 07:00 에 깨어납니다 (식량·물 보급 · 선원 회복)', 'You wake at 07:00 next morning (stores refilled · crew rested)') + '</p>',
      [B(T('🍗 1탭 가득 보급 (' + supplyFillCost() + ' G)', '🍗 One-tap resupply (' + supplyFillCost() + ' G)'), () => {
        if (supplyFillAll()) closeSheet();
      }, 'ghost'),
       B(innSleepBtnLabel(_lc), () => {
        if (S.gold < _lc) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
        S.gold -= _lc; syncHUD(); closeSheet();
        if (typeof cutInnRest === 'function') {
          cutInnRest({ apply: () => { if (typeof cutInnSleepApply === 'function') cutInnSleepApply(); },
            onDone: () => { toast(T('푹 잤습니다 — 식량과 물이 가득 찼습니다', 'Well rested — stores and water are full'), 2200); } });
        } else {
          advanceTime(6 * 60); S.food = foodMax(); S.water = waterMax();
          if (typeof m5CrewRestore === 'function') m5CrewRestore();
          syncHUD(); toast(T('여관에서 6시간 쉬었습니다 — ' + clockStr(), 'Rested six hours at the inn — ' + clockStr()));
        }
      }, 'primary'),
       B(T('🙏 기도하기', '🙏 Pray'), () => { closeSheet(); if (typeof cutInnPray === 'function') cutInnPray('inn'); }, 'ghost'),
       B('닫기', closeSheet, 'ghost')]);
  } else if (id === 'crew') {
    openSheet(T('선원 모집소', 'Crew office'),
      '<p>' + T('모집관이 명부를 넘깁니다.', 'The recruiter turns the muster roll.') + '</p><div class="sep"></div>' +
      '<p>' + T('· 선원 1명 — 120 G (숙련 +40 G)', '· One sailor — 120 G (veteran +40 G)') + '</p><p>' + T('· 현재 선원 ', '· Crew aboard ') + '<b class="gold">' + (S.crew || 12) + T('명', ' men') + '</b></p>' +
      '<p style="font-size:calc(var(--u)*17);color:#a99a76">' + T('해전·나포로 선원을 잃으면 여기서 채웁니다.', 'Lose crew in battle or boarding and you can fill the ranks here.') + '</p>',
      [B(T('선원 3명 고용 (360 G)', 'Hire 3 sailors (360 G)'), () => {
        if (S.gold < 360) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
        S.gold -= 360; S.crew = (S.crew || 12) + 3; syncHUD(); closeSheet();
        toast(T('선원 3명을 고용했습니다', 'Hired 3 sailors'));
      }, 'primary'),
       B('닫기', closeSheet, 'ghost')]);
  } else if (id === 'marque') {
    openSheet(T('왕실 사략 심사소', 'Royal Marque Office'),
      '<p>' + T('심사관이 서류 세 통을 요구합니다.', 'The examiner calls for three sets of papers.') + '</p><div class="sep"></div>' +
      '<p>' + T('· 왕실 평판 10 이상 — 현재 ', '· Royal standing 10 or more — now ') + '<b class="gold">' + (typeof m6Royal === 'function' ? m6Royal() : 0) + '</b></p><p>' + T('· 선박 등록증', '· Ship’s register') + '</p><p>' + T('· 보증금 500 G', '· Deposit of 500 G') + '</p>' +
      '<p style="font-size:calc(var(--u)*17);color:#a99a76">' + T('서류가 갖춰지면 화이트홀 궁전 알현실에서 면장이 수여됩니다. (낮에만 개방)', 'With the papers in order, the letter of marque is granted at the Whitehall presence chamber. (Open by day only.)') + '</p>',
      [B(T('보증금 500 G 예치', 'Lodge the 500 G deposit'), () => {
        if (typeof m6Royal === 'function' && m6Royal() < 10) { toast(T('왕실 평판이 모자랍니다 — 10 이상 필요', 'Royal standing short — 10 needed')); return; }
        if (S.marque) { toast(T('이미 보증금을 예치했습니다 — 알현실로 가십시오', 'Deposit already paid — go to the presence chamber')); return; }
        if (S.gold < 500) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
        S.gold -= 500; S.marque = true; syncHUD(); closeSheet();
        toast(T('보증금 예치 완료 — 알현실로 가십시오', 'Deposit lodged — go to the presence chamber'));
      }, 'primary'),
       B('닫기', closeSheet, 'ghost')]);
  } else if (id === 'tower') {
    openSheet(T('런던탑', 'Tower of London'),
      '<p>' + T('흰 성벽이 템스 강을 굽어봅니다.', 'The white walls look down upon the Thames.') + '</p><div class="sep"></div>' +
      '<p>' + T('랜드마크 도감 등록 — ', 'Landmark recorded — ') + '<b class="gold">' + T('런던탑', 'Tower of London') + '</b></p>' +
      '<p style="font-size:calc(var(--u)*17);color:#a99a76">' + T('1단계 22개 랜드마크 중 1곳.', 'One of 22 landmarks in Stage 1.') + '</p>',
      [B('닫기', closeSheet, 'ghost')]);
  }
}

/* ---------------- 그리기 ---------------- */
function lonDraw() {
  const cam = LON.cam, t = performance.now() / 1000, ph = phaseNow();
  /* 정적 레이어 — cam.y 가 음수면 지도 위쪽 바깥은 템스 물빛으로 채운다 */
  if (cam.y < 0) { ctx.fillStyle = '#122c2f'; ctx.fillRect(0, 0, CW, CH); }
  ctx.drawImage(LON.bake, cam.x, cam.y, CW, CH, 0, 0, CW, CH);
  /* 물결 (템스) */
  if (cam.y < LON_WATER * LT + 48) {
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, CW, LON_WATER * LT + 48 - cam.y); ctx.clip();
    for (let i = 0; i < 70; i++) {
      const wx = (i * 137.5 + t * (6 + (i % 5) * 2)) % (LON_W);
      const wy = 14 + ((i * 53) % (8 * LT - 30));
      const sx = wx - cam.x, sy = wy - cam.y;
      if (sx < -40 || sx > CW + 40) continue;
      ctx.strokeStyle = i % 3 ? 'rgba(170,215,245,.22)' : 'rgba(226,246,255,.34)';
      ctx.lineWidth = 2;
      const w = 10 + (i % 7) * 4;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + w * .5, sy - 2.6, sx + w, sy); ctx.stroke();
    }
    ctx.restore();
  }
  /* 깃발 · 연기 */
  lonFlags(t);
  lonSmoke(t);
  /* y 정렬 (소품 · NPC · 플레이어) */
  const items = [];
  for (const p of LON_PROPS) {
    const m = MET['p.' + p.k]; if (!m) continue;
    if (p.x + 90 < cam.x || p.x - 90 > cam.x + CW || p.y + 140 < cam.y || p.y - 140 > cam.y + CH) continue;
    items.push({ y: p.y, f: () => {
      ctx.save(); ctx.globalAlpha = .3; ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.ellipse(p.x - cam.x, p.y - 2, m.w * .3, 5, 0, 0, TAU); ctx.fill(); ctx.restore();
      drawImg('p.' + p.k, p.x - m.w / 2 - cam.x, p.y - m.h - cam.y);
    } });
  }
  for (const n of LON_NPCS) {
    const nx = n.x * LT, ny = n.y * LT;
    if (nx < cam.x - 120 || nx > cam.x + CW + 120 || ny < cam.y - 160 || ny > cam.y + CH + 160) continue;
    items.push({ y: ny, f: () => {
      const bobY = Math.sin(t * 1.6 + nx) * 1.2;
      const spr = n.filter ? lonSpr('c.' + n.k, n.filter) : IMG['c.' + n.k];
      shadowEllipse(nx - cam.x, ny - cam.y, 15, 5, .35);
      if (spr && spr.width) {
        const m = MET['c.' + n.k] || { w: 52, h: 76 };
        const flip = LON.player.x < nx;
        ctx.save();
        if (flip) { ctx.translate(nx - cam.x, 0); ctx.scale(-1, 1); }
        /* flip 이면 원점이 NPC 중심으로 옮겨졌으므로 -w/2, 아니면 화면 좌표에서 직접 뺀다 */
        ctx.drawImage(spr, flip ? -m.w / 2 : nx - cam.x - m.w / 2, ny - m.h - cam.y + bobY, m.w, m.h);
        ctx.restore();
      }
      if (LON.near && LON.near.type === 'npc' && LON.near.n === n) bubble(nx - cam.x, ny - cam.y - m2h(n) - 18 + bobY);
    } });
  }
  /* 내 배 */
  items.push({ y: LON_ST.ship.y + 90, f: () => {
    const m = MET['s.player'];
    const sx = LON_ST.ship.x - cam.x, sy = LON_ST.ship.y - cam.y;
    /* 2026-12-19 — 8방향 3/4 스프라이트(SE) 정박 배 */
    const pc15 = shipClassNow();
    if (typeof ship8Draw === 'function' && typeof ship8IsReady === 'function' && ship8IsReady(pc15, 'SE')) {
      const look15 = (typeof shipLookNow === 'function') ? shipLookNow() : null;
      ship8Draw(ctx, pc15, sx, sy, Math.PI / 4, { dir: 'SE', scale: 1, look: look15, wake: false, spray: false, shadowA: 0.42, bob: 0 });
      if (LON.near && LON.near.type === 'ship') bubble(sx, sy - ship8Frame(pc15, 'SE').h - 6);
      return;
    }
    ctx.save(); ctx.globalAlpha = .26; ctx.fillStyle = '#04101c';
    ctx.beginPath(); ctx.ellipse(sx, sy + 82, m.w * .34, 14, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.save(); ctx.globalAlpha = .13;
    ctx.translate(sx, sy + 96); ctx.scale(1, -0.30);
    ctx.drawImage(IMG['s.player'], -m.w / 2, -m.h * .58, m.w, m.h);
    ctx.restore();
    drawImg('s.player', sx - m.w / 2, sy - m.h * .58);
    if (LON.near && LON.near.type === 'ship') bubble(sx, sy - m.h * .58 - 26);
  } });
  items.push({ y: LON_PIERHEAD.y + 2, f: () => {
    const sx = LON_PIERHEAD.x - cam.x, sy = LON_PIERHEAD.y - cam.y;
    const near = LON.near && LON.near.type === 'ship' && dist(LON.player.x, LON.player.y, LON_PIERHEAD.x, LON_PIERHEAD.y + 40) < 150;
    const sw = Math.sin(t * 2) * 1.2;
    ctx.save();
    ctx.fillStyle = '#3a2a17'; ctx.fillRect(sx - 3, sy - 34, 6, 36);           /* 기둥 */
    ctx.fillStyle = '#8a6632';
    ctx.beginPath(); ctx.roundRect(sx - 56 + sw * .3, sy - 96, 112, 62, 7); ctx.fill();
    ctx.strokeStyle = near ? '#ffe6ab' : '#e8c878'; ctx.lineWidth = near ? 3.5 : 2.5; ctx.stroke();
    textC('▲ 출항', sx + sw * .3, sy - 78, 24, '#fff1c8', 'center', 900);
    textC('배 타기', sx + sw * .3, sy - 52, 18, '#f0dcae', 'center', 800);
    ctx.restore();
    if (near) bubble(sx, sy - 112);
  } });
  const p = LON.player;
  items.push({ y: p.y, f: () => drawPlayer(p.x - cam.x, p.y - cam.y, p.dir, p.bob, p.mv, p.walkT) });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.f();
  /* 먼지 */
  for (const q of LON.parts) {
    ctx.save(); ctx.globalAlpha = (1 - q.t / q.life) * .3;
    ctx.fillStyle = '#d8caa8'; ctx.fillRect(q.x - cam.x, q.y - cam.y - 4, 4, 4); ctx.restore();
  }
  /* 등불 광원 */
  lonLamps(t, ph);
  /* 간판 */
  lonSigns();
  /* 문 앞 표식 */
  for (const b of LON_BLDS) {
    if (b.noDoor) continue;
    const _qg = (typeof m9PendingTarget === 'function') ? m9PendingTarget() : null;
    const _isQGoal = !!(_qg && _qg.kind === 'room' && _qg.city === 'london' && _qg.roomKind === b.id);
    if ((LON.near && LON.near.type === 'door' && LON.near.b === b) || _isQGoal) bubble(b._door.x - cam.x, b._door.y - cam.y - 10);
  }
  /* 구역 배너 */
  if (LON.banner) lonBanner(LON.banner);
  /* 미니맵 (구역 표시) */
  lonZoneStrip();
  drawPhaseTint(ph, p.x - cam.x, p.y - cam.y);
  const vg = ctx.createRadialGradient(CW / 2, CH * .40, CH * .30, CW / 2, CH * .45, CH * .78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.42)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, CW, CH);
}
function m2h(n) { const m = MET['c.' + n.k]; return m ? m.h : 76; }

function lonFlags(t) {
  const cam = LON.cam;
  const spots = [[30.2 * LT, 62.6 * LT], [41.8 * LT, 62.6 * LT], [20.4 * LT, 50.4 * LT], [51.6 * LT, 50.4 * LT]];
  for (const s of spots) {
    const sx = s[0] - cam.x, sy = s[1] - cam.y;
    if (sx < -60 || sx > CW + 60 || sy < -80 || sy > CH + 80) continue;
    ctx.save();
    ctx.strokeStyle = '#6b5426'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - 96); ctx.stroke();
    const w = 40, h = 26;
    const wave = Math.sin(t * 2.4 + s[0]) * 5;
    ctx.fillStyle = '#7d1f24';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 94);
    ctx.quadraticCurveTo(sx + w * .5, sy - 94 + wave, sx + w, sy - 88 + wave * .4);
    ctx.lineTo(sx + w, sy - 88 + h + wave * .4);
    ctx.quadraticCurveTo(sx + w * .5, sy - 88 + h + wave, sx, sy - 94 + h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8c878';
    ctx.fillRect(sx + w * .38, sy - 82 + wave * .5, 8, 8);
    ctx.restore();
  }
}
function lonSmoke(t) {
  const cam = LON.cam;
  const spots = [[6 * LT, 15 * LT], [20 * LT, 15.5 * LT], [37 * LT, 15 * LT], [44 * LT, 21 * LT], [9 * LT, 34 * LT], [46 * LT, 33 * LT], [12 * LT, 66 * LT]];
  for (const s of spots) {
    const sx = s[0] - cam.x;
    if (sx < -80 || sx > CW + 80) continue;
    for (let i = 0; i < 5; i++) {
      const k = (t * .22 + i * .2) % 1;
      const y = s[1] - cam.y - 30 - k * 90;
      const x = sx + Math.sin(t * .8 + i * 1.7) * 12 + k * 14;
      ctx.save(); ctx.globalAlpha = (1 - k) * .22;
      ctx.fillStyle = '#cfd8e0';
      ctx.beginPath(); ctx.arc(x, y, 7 + k * 16, 0, TAU); ctx.fill(); ctx.restore();
    }
  }
}
function lonLamps(t, ph) {
  if (ph === '낮') return;
  const cam = LON.cam;
  const a = ph === '밤' ? 1 : .55;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const L of LON_LAMPS) {
    const sx = L[0] * LT - cam.x, sy = L[1] * LT - cam.y;
    if (sx < -80 || sx > VM.w + 80 || sy < -80 || sy > VM.h + 80) continue;
    const f = (0.82 + Math.sin(t * 2.6 + L[0]) * .18) * a;
    const rg = ctx.createRadialGradient(sx, sy - 20, 2, sx, sy - 20, 96);
    rg.addColorStop(0, 'rgba(255,206,120,' + (.42 * f) + ')');
    rg.addColorStop(.5, 'rgba(255,180,80,' + (.16 * f) + ')');
    rg.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = rg; ctx.fillRect(sx - 96, sy - 116, 192, 192);
    ctx.fillStyle = 'rgba(255,228,168,' + (.85 * f) + ')';
    ctx.fillRect(sx - 4, sy - 26, 8, 10);
  }
  ctx.restore();
}
function lonSigns() {
  const cam = LON.cam;
  for (const b of LON_BLDS) {
    const r = b._rect;
    const sx = b._door.x - cam.x;
    if (sx < -160 || sx > CW + 160) continue;
    const big = false;
    const sy = (r.y + r.h * 0.44) - cam.y;
    if (sy < -40 || sy > CH + 40) continue;
    const fs = 20;
    const w = Math.max(112, b.name.length * 21 + 24);
    const hh = 34;
    const lx = clamp(sx - w / 2, 8, CW - w - 8);
    const near = LON.near && LON.near.type === 'door' && LON.near.b === b;
    ctx.save();
    const g = ctx.createLinearGradient(0, sy, 0, sy + hh);
    g.addColorStop(0, near ? '#4a3218' : '#33240f'); g.addColorStop(1, '#150e04');
    ctx.fillStyle = g;
    if (big) ctx.globalAlpha = .92;
    ctx.beginPath(); ctx.roundRect(lx, sy, w, hh, 5); ctx.fill();
    ctx.strokeStyle = near ? '#ffe08a' : '#b8913f'; ctx.lineWidth = near ? 2.6 : 2; ctx.stroke();
    ctx.restore();
    textC(b.name, lx + w / 2, sy + hh / 2, fs, near ? '#fff0c8' : '#ffdf9d', 'center', 800);
  }
}
function lonBanner(bn) {
  const k = Math.min(1, bn.t / .3) * Math.min(1, (2.6 - bn.t) / .45);
  if (k <= 0) return;
  const z = bn.z;
  /* 1.1.6 — 구역 이름표를 상단 목표 배지(#m9goal, y 203~245u) 아래로 내리고(m8city·m8port 이름표와 같은 규칙)
     폭을 520u 로 줄여 오른쪽 구역 버튼 열(x 626u~)과도 겹치지 않게 한다. */
  const w = 520, h = 96, x = (CW - w) / 2, y = 252;
  ctx.save();
  ctx.globalAlpha = k;
  /* 그림자 */
  ctx.fillStyle = 'rgba(0,0,0,.5)';
  ctx.beginPath(); ctx.roundRect(x + 4, y + 7, w, h, 9); ctx.fill();
  /* 오크 판 */
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#6a4526'); g.addColorStop(.42, '#3a2716'); g.addColorStop(1, '#170f07');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill();
  /* 나뭇결 */
  for (let i = 0; i < 7; i++) {
    const yy = y + 12 + i * 12;
    ctx.strokeStyle = i % 2 ? 'rgba(0,0,0,.16)' : 'rgba(255,226,170,.05)';
    ctx.lineWidth = i % 2 ? 2 : 1.4;
    ctx.beginPath(); ctx.moveTo(x + 8, yy); ctx.bezierCurveTo(x + w * .3, yy + 3, x + w * .7, yy - 3, x + w - 8, yy); ctx.stroke();
  }
  /* 황동 테 + 리벳 */
  ctx.strokeStyle = '#d8ae5e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x + 1.5, y + 1.5, w - 3, h - 3, 9); ctx.stroke();
  ctx.strokeStyle = 'rgba(94,66,22,.9)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 7); ctx.stroke();
  for (const [bx, by] of [[x + 13, y + 13], [x + w - 13, y + 13], [x + 13, y + h - 13], [x + w - 13, y + h - 13]]) {
    ctx.fillStyle = '#f6e2b0'; ctx.beginPath(); ctx.arc(bx, by, 3.6, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(70,48,14,.85)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  /* 양피지 리본 */
  const pw = w - 74, ph = 46, px = x + 37, py = y + (h - ph) / 2;
  const pg = ctx.createLinearGradient(0, py, 0, py + ph);
  pg.addColorStop(0, '#f7ecd0'); pg.addColorStop(.6, '#e6d3aa'); pg.addColorStop(1, '#cfb083');
  ctx.fillStyle = pg;
  ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,40,.9)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(px + 4, py + 3, pw - 8, 2);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = k;
  /* 2026-12-23 — 개발용 Z1~Z5 코드 없이 실제 구역명만 */
  textS((LANG === 'en' ? z.en : z.name), CW / 2, py + (LANG === 'en' ? 26 : 17), LANG === 'en' ? 22 : 26, '#3a2810', 'center', 600);
  if (LANG !== 'en') textS(z.en, CW / 2, py + 35, 13.5, '#7a6437', 'center', 500);
  ctx.restore();
}
function lonZoneStrip() {
  const x = CW - 44, y0 = 190, h = 70, gap = 8;
  ctx.save();
  ctx.globalAlpha = .82;
  for (let i = 0; i < LON_ZONES.length; i++) {
    const z = LON_ZONES[i], y = y0 + i * (h + gap);
    const on = LON.zone === z;
    ctx.fillStyle = on ? 'rgba(201,163,83,.92)' : 'rgba(10,16,30,.72)';
    ctx.beginPath(); ctx.roundRect(x, y, 34, h, 6); ctx.fill();
    ctx.strokeStyle = on ? '#ffe08a' : 'rgba(201,163,83,.55)'; ctx.lineWidth = 2; ctx.stroke();
    { const _zl = zoneWrap2(zoneShortName(z), 4);
      textC(_zl[0], x + 17, y + h / 2 + (_zl.length > 1 ? -7 : 1), _zl.length > 1 ? 11.5 : 13, on ? '#1a1206' : '#d8c79c', 'center', 800);
      if (_zl[1]) textC(_zl[1], x + 17, y + h / 2 + 9, 11.5, on ? '#1a1206' : '#d8c79c', 'center', 800); }
  }
  const p = LON.player;
  const py = y0 + clamp((p.y / LON_H) * (LON_ZONES.length * (h + gap)), 0, LON_ZONES.length * (h + gap) - 8);
  ctx.fillStyle = '#ffe08a';
  ctx.beginPath(); ctx.arc(x - 9, py, 5, 0, TAU); ctx.fill();
  ctx.restore();
}


/* =========================================================================
   항구 지도 (미니맵) — 마호가니 액자 · 양피지 · 구역/건물/현재 위치
   ========================================================================= */
const PMAP = { tab: 'port', cv: null, base: null, raf: 0, sel: null, view: null, t0: 0 };

function openPortMap(tab) {
  PMAP.tab = tab || 'port';
  PMAP.sel = null;
  /* 2026-12-22 — 실내에서 지도를 열면 핀 비활성 + 「나가기」 버튼 */
  const indoor = (typeof isIndoorMode === 'function') && isIndoorMode();
  const btns = [[T('닫기', 'Close'), closeSheet, 'ghost']];
  if (indoor) btns.unshift([T('🚪 나가기', '🚪 Leave'), () => { closeSheet(); if (typeof indoorExitNow === 'function') indoorExitNow(); }, 'primary']);
  openSheet(T('지도', 'Chart'), '<div id="mapTabs" style="display:flex;gap:calc(var(--u)*8)"></div>' +
    '<div id="mapBody" style="margin-top:calc(var(--u)*10)"></div>',
    btns);
  /* 1.0.9 — 세계 해도 탭은 내용이 시트보다 길어져 「닫기」 버튼이 반쯤 잘리던 것: 시트 바닥 고정 바(shmod)로 */
  try { const _mb = document.getElementById('modalBody'); if (_mb) _mb.classList.add('shmod'); } catch (e) { }
  pmapTabs();
  pmapBody();
}
function pmapTabs() {
  const tb = document.getElementById('mapTabs'); if (!tb) return;
  tb.innerHTML = '';
  const mk = (id, label) => {
    const b = document.createElement('button');
    b.className = 'btn ' + (PMAP.tab === id ? '' : 'ghost');
    b.style.margin = '0'; b.style.flex = '1'; b.style.width = 'auto';
    b.style.height = 'calc(var(--u)*56)'; b.style.fontSize = 'calc(var(--u)*22)';
    b.textContent = label;
    b.onclick = () => { PMAP.tab = id; pmapTabs(); pmapBody(); };
    tb.appendChild(b);
  };
  mk('port', T('⚓ 항구 지도', '⚓ Port chart'));
  mk('sea', T('🧭 세계 해도', '🧭 World chart'));
}
function pmapBody() {
  const host = document.getElementById('mapBody'); if (!host) return;
  if (PMAP.raf) { cancelAnimationFrame(PMAP.raf); PMAP.raf = 0; }
  if (PMAP.tab === 'sea') { mountWorldChart(host); return; }
  host.innerHTML =
    '<canvas id="pmapcv" width="620" height="672" style="width:100%;height:auto;display:block"></canvas>' +
    '<div id="pmapInfo" style="margin-top:calc(var(--u)*8);font-size:calc(var(--u)*19);color:#a99a76;line-height:1.45;min-height:calc(var(--u)*50)">' +
    '금빛 표식이 지금 서 있는 자리입니다. 구역이나 건물 번호를 눌러 보세요.</div>' +
    '<div id="pmapZones" style="margin-top:calc(var(--u)*4);font-size:calc(var(--u)*16);color:#8d7f5e;line-height:1.4"></div>' +
    '<div id="pmapLegend" style="display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*3) calc(var(--u)*8);margin-top:calc(var(--u)*6)"></div>';
  const zbox = document.getElementById('pmapZones');
  if (zbox) {
    /* 1.1.29 (#39) — 항구 화면의 구역 버튼을 지도 안으로 합쳤다: 여기서 구역을 누르면 그 구역으로 바로 간다 */
    if (typeof isIndoorMode === 'function' && isIndoorMode()) {
      zbox.innerHTML = LON_ZONES.map(z => '<b style="color:#c3a86e">' + z.name + '</b>').join(' &nbsp;·&nbsp; ');
    } else {
      zbox.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:calc(var(--u)*5);margin-top:calc(var(--u)*3)">' +
        LON_ZONES.map(z => '<button type="button" class="trflt" data-zjump="' + z.id + '">' + T(z.name, z.en || z.name) + '</button>').join('') + '</div>';
      zbox.querySelectorAll('[data-zjump]').forEach(bt => {
        bt.onclick = () => { const zid = bt.getAttribute('data-zjump'); closeSheet(); setTimeout(() => { try { lonJumpTo(zid); } catch (e) { } }, 120); };
      });
    }
  }
  pmapLegend();
  PMAP.cv = document.getElementById('pmapcv');
  PMAP.base = document.createElement('canvas');
  PMAP.base.width = PMAP.cv.width; PMAP.base.height = PMAP.cv.height;
  drawPortMapBase(PMAP.base.getContext('2d'));
  PMAP.t0 = performance.now();
  PMAP.cv.addEventListener('click', pmapClick);
  pmapLoop();
}
function pmapLegend() {
  const box = document.getElementById('pmapLegend'); if (!box) return;
  box.innerHTML = '';
  LON_BLDS.forEach((b, i) => {
    const d = document.createElement('div');
    const on = PMAP.sel === b.id;
    d.style.cssText = 'display:flex;align-items:center;gap:calc(var(--u)*5);font-size:calc(var(--u)*17);' +
      'color:' + (on ? '#ffe08a' : '#c3b492') + ';font-weight:' + (on ? '800' : '600') + ';cursor:pointer';
    d.textContent = (i + 1) + '. ' + b.name;
    d.onclick = () => { PMAP.sel = on ? null : b.id; pmapLegend(); pmapInfo(); };
    box.appendChild(d);
  });
}
function pmapInfo() {
  const el = document.getElementById('pmapInfo'); if (!el) return;
  const b = LON_BLDS.find(x => x.id === PMAP.sel);
  const z = LON.ZONE_SEL ? LON_ZONES.find(x => x.id === LON.ZONE_SEL) : null;
  if (b) {
    const r = lonBldRect(b);
    const d = Math.hypot(LON.player.x - b._door.x, LON.player.y - b._door.y);
    const zn = LANG === 'en' ? zoneOfY(b._door.y).en : zoneOfY(b._door.y).name;
    el.innerHTML = '<b style="color:#ffdf9d">' + bName(b) + '</b>' +
      ((LANG === 'en' && b.tag) ? ' <span style="color:#8d7f5e">· ' + b.tag + '</span>' : '') +
      '<br>' + zn + ' · ' + T('지금 자리에서 ' + Math.round(d / LT * 4) + ' 걸음', Math.round(d / LT * 4) + ' steps away') +
      (b.noDoor ? T(' · 들어갈 수 없는 건물', ' · no entrance') : T(' · 문 앞에서 ▲ 입장', ' · tap ▲ at the door'));
  } else if (z) {
    el.innerHTML = '<b style="color:#ffdf9d">' + (LANG === 'en' ? z.en : z.name) + '</b><br>' +
      '<span style="color:#8d7f5e">' + (LANG === 'en' ? z.name : z.en) + '</span>';
  }
}
function zoneOfY(y) { return lonZoneAt(y); }

function pmapLayout() {
  const c = PMAP.cv, W = c.width, H = c.height;
  const s = 540 / LON_TW;
  return { W: W, H: H, s: s, ox: 40, oy: 86, X: x => 40 + x * s, Y: y => 86 + y * s };
}
function drawPortMapBase(g) {
  const L = pmapLayout(), W = L.W, H = L.H;
  PMAP.view = L;
  /* ── 마호가니 액자 ── */
  const wood = g.createLinearGradient(0, 0, W, H);
  wood.addColorStop(0, '#5c3618'); wood.addColorStop(.35, '#3a1e0c'); wood.addColorStop(.62, '#4a2a12'); wood.addColorStop(1, '#241105');
  g.fillStyle = wood; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 120; i++) {
    const y = lh(i, 1, 21) * H;
    g.strokeStyle = lh(i, 2, 21) < .5 ? 'rgba(0,0,0,.16)' : 'rgba(160,110,60,.10)';
    g.lineWidth = 1 + lh(i, 3, 21) * 2;
    g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(W * .3, y + (lh(i, 4, 21) - .5) * 26, W * .7, y + (lh(i, 5, 21) - .5) * 26, W, y);
    g.stroke();
  }
  /* 황동 모서리 장식 */
  const stud = (x, y) => {
    g.fillStyle = '#c9a353'; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill();
    g.fillStyle = '#f0d79a'; g.beginPath(); g.arc(x - 2, y - 2, 4, 0, TAU); g.fill();
    g.strokeStyle = '#7a5c22'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.stroke();
  };
  stud(20, 20); stud(W - 20, 20); stud(20, H - 20); stud(W - 20, H - 20);
  stud(20, H / 2); stud(W - 20, H / 2);

  /* ── 양피지 ── */
  const pad = 26;
  g.save();
  g.beginPath(); g.roundRect(pad, pad, W - pad * 2, H - pad * 2, 6); g.clip();
  const pg = g.createLinearGradient(pad, pad, W - pad, H - pad);
  pg.addColorStop(0, '#f2e6c8'); pg.addColorStop(.45, '#e9dbb8'); pg.addColorStop(1, '#ddc9a0');
  g.fillStyle = pg; g.fillRect(pad, pad, W - pad * 2, H - pad * 2);
  for (let i = 0; i < 2200; i++) {
    const x = pad + lh(i, 1, 31) * (W - pad * 2), y = pad + lh(i, 2, 31) * (H - pad * 2);
    g.fillStyle = lh(i, 3, 31) < .5 ? 'rgba(120,92,52,.05)' : 'rgba(255,250,232,.16)';
    g.fillRect(x, y, 1.6, 1.6);
  }
  for (let i = 0; i < 12; i++) {
    const x = pad + lh(i, 5, 33) * (W - pad * 2), y = pad + lh(i, 6, 33) * (H - pad * 2);
    const r = 40 + lh(i, 7, 33) * 120;
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, 'rgba(150,112,58,.07)'); rg.addColorStop(1, 'rgba(150,112,58,0)');
    g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  /* ── 구역 바탕 ── */
  const zonesBg = { Z1: 'rgba(176,146,96,.22)', Z2: 'rgba(190,158,104,.20)', Z3: 'rgba(206,186,140,.26)', Z4: 'rgba(150,164,110,.24)', Z5: 'rgba(126,110,86,.26)' };
  for (const z of LON_ZONES) {
    const y0 = Math.max(z.y0, LON_WATER), y1 = Math.min(z.y1, LON_TH);
    g.fillStyle = zonesBg[z.id] || 'rgba(160,140,100,.2)';
    g.fillRect(L.X(0), L.Y(y0), L.s * LON_TW, L.Y(y1) - L.Y(y0));
  }
  /* ── 템스 강 ── */
  g.save();
  g.beginPath(); g.rect(pad, pad, W - pad * 2, L.Y(LON_WATER) - pad); g.clip();
  const wg = g.createLinearGradient(0, pad, 0, L.Y(LON_WATER));
  wg.addColorStop(0, '#8fb0bd'); wg.addColorStop(1, '#a9c4cc');
  g.fillStyle = wg; g.fillRect(pad, pad, W - pad * 2, L.Y(LON_WATER) - pad);
  for (let i = 0; i < 90; i++) {
    const x = L.X(lh(i, 1, 7) * LON_TW), y = pad + 6 + lh(i, 2, 7) * (L.Y(LON_WATER) - pad - 12);
    g.strokeStyle = 'rgba(70,110,126,.30)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + lh(i, 3, 7) * 22, y); g.stroke();
  }
  g.restore();
  g.strokeStyle = 'rgba(74,96,110,.65)'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(pad, L.Y(LON_WATER)); g.lineTo(W - pad, L.Y(LON_WATER)); g.stroke();
  g.fillStyle = 'rgba(60,86,102,.72)';
  g.font = '500 17px "Hahmlet","Noto Serif KR",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('T H A M E S   ·   템 스   강', (pad + W - pad) / 2, (pad + L.Y(LON_WATER)) / 2 + 4);

  /* ── 거리망 ── */
  g.save();
  g.strokeStyle = 'rgba(120,86,46,.42)'; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const rd of LON_ROADS) {
    g.beginPath();
    g.moveTo(L.X(rd.p[0][0]), L.Y(rd.p[0][1]));
    for (let i = 1; i < rd.p.length; i++) g.lineTo(L.X(rd.p[i][0]), L.Y(rd.p[i][1]));
    g.lineWidth = 1.6 + rd.w * 0.9;
    g.stroke();
  }
  g.restore();

  /* ── 정원 · 광장 ── */
  g.fillStyle = 'rgba(96,126,62,.34)';
  g.fillRect(L.X(1.6), L.Y(50.8), L.s * 23.8, L.s * 6.4);
  g.fillRect(L.X(46.6), L.Y(50.8), L.s * 23.8, L.s * 6.4);
  g.fillStyle = 'rgba(214,198,158,.42)';
  g.fillRect(L.X(0), L.Y(45.4), L.s * LON_TW, L.s * 5.2);

  /* ── 구역 경계 (점선) ── */
  g.save();
  g.setLineDash([7, 6]); g.strokeStyle = 'rgba(120,88,44,.55)'; g.lineWidth = 2;
  for (const z of LON_ZONES) {
    if (z.y0 <= LON_WATER) continue;
    g.beginPath(); g.moveTo(L.X(0), L.Y(z.y0)); g.lineTo(L.X(LON_TW), L.Y(z.y0)); g.stroke();
  }
  g.restore();
  /* ── 구역 표식 (왼쪽 가장자리 — 실제 구역명 배지, Z1~Z5 코드 없음) ── */
  for (const z of LON_ZONES) {
    const y0 = Math.max(z.y0, LON_WATER), y1 = Math.min(z.y1, LON_TH);
    const yy = L.Y((y0 + y1) / 2);
    const _nm = zoneShortName(z);
    g.save();
    g.font = '500 15px "Hahmlet","Noto Serif KR",serif';
    const _tw = g.measureText(_nm).width, _bw = Math.max(34, Math.min(120, _tw + 14));
    g.fillStyle = 'rgba(58,42,20,.72)';
    g.beginPath(); g.roundRect(L.X(0) + 4, yy - 13, _bw, 26, 5); g.fill();
    g.strokeStyle = 'rgba(226,196,120,.8)'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = '#ffe6ab';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(_nm, L.X(0) + 4 + _bw / 2, yy + 1);
    g.restore();
  }
  /* ── 건물 (번호 핀 + 지붕) ── */
  LON_BLDS.forEach((b, i) => {
    const r = lonBldRect(b);
    const x = L.X(r.x / LT), y = L.Y(r.y / LT), w = Math.max(10, L.s * r.w / LT), h = Math.max(8, L.s * r.h / LT);
    g.save();
    g.globalAlpha = .95;
    g.fillStyle = b.noDoor ? 'rgba(150,132,102,.95)' : 'rgba(186,150,96,.95)';
    g.beginPath(); g.roundRect(x, y - h * .46, w, h * .42, 2); g.fill();
    g.strokeStyle = 'rgba(70,46,20,.85)'; g.lineWidth = 1.6; g.stroke();
    g.strokeStyle = 'rgba(70,46,20,.35)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x + w / 2, y - h * .46); g.lineTo(x + w / 2, y - h * .04); g.stroke();
    g.restore();
    const px = x + w / 2, py = y - h * .46;
    g.save();
    g.fillStyle = PMAP.sel === b.id ? '#ffe08a' : '#c9a353';
    g.beginPath(); g.arc(px, py, 9.5, 0, TAU); g.fill();
    g.strokeStyle = '#2a1a06'; g.lineWidth = 2; g.beginPath(); g.arc(px, py, 9.5, 0, TAU); g.stroke();
    g.fillStyle = '#241505'; g.font = '500 12px "Hahmlet","Noto Serif KR",serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(i + 1), px, py + .5);
    g.restore();
  });
  /* 런던탑 · 성당 표식 */
  if (LON.tower) {
    const tr = LON.tower;
    g.fillStyle = 'rgba(52,40,28,.8)';
    g.beginPath(); g.roundRect(L.X(tr.x / LT), L.Y((tr.y + tr.h * .3) / LT), L.s * tr.w / LT, L.s * tr.h * .6 / LT, 2); g.fill();
    g.fillStyle = '#e8c878'; g.font = '500 15px "Hahmlet","Noto Serif KR",serif';
    g.textAlign = 'center'; g.fillText('♜', L.X(tr.x / LT + tr.w / LT / 2), L.Y((tr.y + tr.h * .6) / LT));
  }
  /* 잔교 */
  g.fillStyle = 'rgba(96,66,34,.85)';
  for (const pr of LON_PIERS) {
    g.fillRect(L.X(pr.x0), L.Y(pr.y0), L.s * (pr.x1 - pr.x0), L.s * (pr.y1 - pr.y0));
  }
  /* 분수 표식 */
  g.fillStyle = 'rgba(80,140,170,.75)';
  for (const f of [[36.0, 48.4], [10.4, 54.4], [63.6, 54.2]]) {
    g.beginPath(); g.arc(L.X(f[0]), L.Y(f[1]), 4.5, 0, TAU); g.fill();
  }

  /* ── 나침반 · 축척 ── */
  const cxp = W - pad - 52, cyp = pad + 96;
  g.save(); g.translate(cxp, cyp);
  g.strokeStyle = 'rgba(96,68,34,.65)'; g.lineWidth = 2;
  g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.stroke();
  g.beginPath(); g.arc(0, 0, 22, 0, TAU); g.stroke();
  for (let i = 0; i < 4; i++) {
    g.save(); g.rotate(Math.PI / 2 * i);
    g.fillStyle = i === 0 ? '#7d1f24' : '#4a3418';
    g.beginPath(); g.moveTo(0, -30); g.lineTo(7, -8); g.lineTo(-7, -8); g.closePath(); g.fill();
    g.restore();
  }
  g.fillStyle = '#3a2a12'; g.font = '500 15px "Hahmlet","Noto Serif KR",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('N', 0, -42);
  g.restore();
  /* 축척 */
  g.strokeStyle = 'rgba(74,52,24,.7)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(pad + 22, H - pad - 26); g.lineTo(pad + 22 + L.s * 6, H - pad - 26); g.stroke();
  g.beginPath(); g.moveTo(pad + 22, H - pad - 32); g.lineTo(pad + 22, H - pad - 20); g.stroke();
  g.beginPath(); g.moveTo(pad + 22 + L.s * 6, H - pad - 32); g.lineTo(pad + 22 + L.s * 6, H - pad - 20); g.stroke();
  g.fillStyle = 'rgba(74,52,24,.8)'; g.font = '500 13px "Hahmlet","Noto Serif KR",serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText('0', pad + 16, H - pad - 44);
  g.fillText('60 보', pad + 26 + L.s * 6, H - pad - 44);

  /* ── 제목 카르투슈 ── */
  g.save();
  g.fillStyle = 'rgba(58,42,20,.70)';
  g.beginPath(); g.roundRect(pad + 8, pad + 6, 268, 44, 4); g.fill();
  g.fillStyle = '#ffe6ab'; g.font = '500 20px "Hahmlet","Noto Serif KR",serif';
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText('PORT OF LONDON', pad + 20, pad + 22);
  g.fillStyle = 'rgba(255,230,171,.78)'; g.font = '500 13px "Hahmlet","Noto Serif KR",serif';
  g.fillText('런던 항구 지도 · 1588', pad + 20, pad + 40);
  g.restore();
  g.restore();
  /* 액자 안쪽 테두리 */
  g.strokeStyle = 'rgba(196,154,74,.85)'; g.lineWidth = 3;
  g.beginPath(); g.roundRect(pad, pad, W - pad * 2, H - pad * 2, 6); g.stroke();
  g.strokeStyle = 'rgba(60,40,16,.55)'; g.lineWidth = 1.5;
  g.beginPath(); g.roundRect(pad + 5, pad + 5, W - pad * 2 - 10, H - pad * 2 - 10, 4); g.stroke();
}

function pmapLoop() {
  const c = PMAP.cv;
  if (!c || !document.body.contains(c)) { PMAP.raf = 0; return; }
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  if (PMAP.base) g.drawImage(PMAP.base, 0, 0);
  const L = PMAP.view || pmapLayout();
  const t = (performance.now() - PMAP.t0) / 1000;
  const px = L.X(LON.player.x / LT), py = L.Y(LON.player.y / LT);
  /* 선택 구역 강조 */
  if (PMAP.sel) {
    const b = LON_BLDS.find(x => x.id === PMAP.sel);
    if (b) {
      const r = lonBldRect(b);
      g.save();
      g.strokeStyle = 'rgba(255,224,138,' + (.55 + Math.sin(t * 4) * .3) + ')';
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(L.X(r.x / LT) + L.s * r.w / LT / 2, L.Y(r.y / LT) - L.s * r.h / LT * .46, 18, 0, TAU);
      g.stroke(); g.restore();
    }
  }
  /* 현재 위치 반짝임 */
  g.save();
  for (let i = 0; i < 2; i++) {
    const k = ((t * .55 + i * .5) % 1);
    g.globalAlpha = (1 - k) * .55;
    g.strokeStyle = '#ffe08a'; g.lineWidth = 2.5;
    g.beginPath(); g.arc(px, py, 8 + k * 22, 0, TAU); g.stroke();
  }
  g.globalAlpha = 1;
  g.fillStyle = 'rgba(20,12,4,.35)';
  g.beginPath(); g.ellipse(px, py + 3, 7, 3, 0, 0, TAU); g.fill();
  g.fillStyle = '#ffe08a';
  g.beginPath(); g.moveTo(px, py - 12); g.lineTo(px + 9, py); g.lineTo(px, py + 10); g.lineTo(px - 9, py); g.closePath(); g.fill();
  g.strokeStyle = '#4a2c08'; g.lineWidth = 2; g.stroke();
  g.restore();
  PMAP.raf = requestAnimationFrame(pmapLoop);
}
function pmapClick(e) {
  const c = PMAP.cv; if (!c) return;
  const r = c.getBoundingClientRect();
  const mx = (e.clientX - r.left) / r.width * c.width;
  const my = (e.clientY - r.top) / r.height * c.height;
  const L = PMAP.view || pmapLayout();
  let best = null, bd = 42;
  for (const b of LON_BLDS) {
    const x = L.X(b._door.x), y = L.Y(b._door.y);
    const d = Math.hypot(x - mx, y - my);
    if (d < bd) { bd = d; best = b; }
  }
  if (best) {
    PMAP.sel = best.id;
    pmapLegend(); pmapInfo();
    toast(bName(best) + ' — ' + zoneOfY(best._door.y).id);
    return;
  }
  /* 구역 터치 */
  const ty = (my - L.oy) / L.s;
  if (ty >= 0 && ty <= LON_H && mx > L.ox && mx < L.ox + L.s * ARTW) {
    const z = lonZoneAt(ty);
    LON.ZONE_SEL = z.id;
    PMAP.sel = null;
    pmapLegend(); pmapInfo();
    toast((LANG === 'en' ? z.en : z.name));
    return;
  }
  PMAP.sel = null; pmapLegend(); pmapInfo();
}
