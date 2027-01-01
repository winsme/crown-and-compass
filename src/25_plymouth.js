/* =========================================================================
   19 — 플리머스 항구 (Z1 왕실 해군 부두 · Z2 호크 조선소·원형 포대 · Z3 시장 광장·성벽)
   · M2 에셋 3구역(1793px 와이드) 1px=1px 통합 · 벽-벽 이음매 마감
   · 문·충돌·보행은 아트 실측(타일 48px, 아트 타일 좌표 = 아트px/48, 월드 x = 아트x − 256)
   · 전용 실내 4곳(해군 본부·조선소 작업장·여관 「소금과 그물」·교역소) + 실내 NPC 5종
   · 보행 NPC 3종(왕실 해군·상선 선원·부두 인부) — 고정 NPC 와 1:1 키
   · 1:1 항구 지도(핀) · 한글/영문 병행
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

const PLY_OFF = 256, PLYW = 1793, PLY_H = 2384;
/* 구역 — 아트 타일 좌표계(ox = -256px)라서 zRect 가 월드 px 를 바로 만든다 */
const PLYZ = [
  { id: 'z1', key: 'bg.pz1', y: 0, sh: 674, ox: -PLY_OFF, name: '왕실 해군 부두', en: 'NAVY QUAY', sub: '방파제 · 등대', subEn: 'Breakwater · lighthouse' },
  { id: 'z2', key: 'bg.pz2', y: 674, sh: 806, ox: -PLY_OFF, name: '호크 조선소 · 원형 포대', en: 'SHIPYARD & BATTERY', sub: '교역소 · 창고' },
  { id: 'z3', key: 'bg.pz3', y: 1480, sh: 904, ox: -PLY_OFF, name: '시장 광장 · 성벽', en: 'MARKET SQUARE', sub: '세관 · 여관 · 종탑' }
];

const PLY_HERO = {
  /* ══════════ Z1 · 왕실 해군 부두 ══════════ */
  z1: {
    walk: [
      [0.35, 7.05, 36.65, 4.20],       /* 부두 석조 데크 */
      [7.55, 6.55, 29.45, 0.55],       /* 데크 위쪽 가장자리 띠 */
      [1.15, 6.40, 3.70, 0.70],        /* 등대 가는 돌길 입구 */
      [2.05, 5.50, 2.80, 1.00],        /* 등대 앞 */
      [15.50, 11.22, 4.90, 2.12],      /* 남쪽 성벽 계단 (→Z2) */
      [0.40, 13.30, 36.60, 0.74]       /* 성벽 아래 돌길 */
    ],
    block: [
      [4.95, 1.45, 3.30, 2.30],        /* 방파제 (위) */
      [4.75, 3.75, 2.45, 2.75],        /* 방파제 (아래) */
      [2.30, 7.85, 3.25, 2.60],        /* 그물 건조대 · 술통 (서쪽) */
      [6.10, 7.85, 2.25, 1.45],        /* 그물 건조대 2 */
      [9.50, 7.90, 2.15, 1.55],        /* 서쪽 캡스턴 */
      [11.70, 8.55, 2.75, 1.95],       /* 어물 바구니 · 술통 */
      [16.20, 7.90, 2.55, 1.60],       /* 가운데 캡스턴 */
      [24.70, 7.85, 5.35, 2.55],       /* 그물·술통 더미 (동쪽) */
      [31.20, 2.20, 5.50, 8.65],       /* 트레드휠 크레인 */
      [0.00, 11.22, 15.50, 2.08],      /* 남쪽 성벽 (계단 왼쪽) */
      [20.40, 11.22, 16.95, 2.08],     /* 남쪽 성벽 (계단 오른쪽) */
      [13.95, 12.20, 0.75, 0.95]       /* 계단 왼쪽 등잔 기둥 (위쪽만) */
    ],
    ellipses: [[4.05, 4.72, 1.20, 1.20, 2]],   /* 석조 등대 기단 */
    doors: [],
    lamps: [[14.45, 11.05], [20.95, 11.05], [7.2, 6.95]],
    spawn: [11.6, 7.8]
  },
  /* ══════════ Z2 · 호크 조선소 · 원형 포대 ══════════ */
  z2: {
    walk: [
      [11.28, 0.00, 2.56, 0.62],       /* 북쪽 성벽 계단 착지대 (←Z1) — 그림 계단 전체 폭 */
      [11.30, 0.30, 2.52, 2.72],       /* 북쪽 계단 — 폭 70px→121px */
      [11.86, 2.95, 2.59, 6.60],       /* 조선소 옆 길 — 울타리 문 앞까지 */
      [11.70, 9.35, 24.90, 3.60],      /* 가운데 화강암 거리 */
      [4.55, 11.15, 4.10, 1.80],       /* 조선소 앞 자갈마당 (왼쪽 계단 위) */
      [5.80, 12.95, 1.40, 2.85],       /* 남쪽 계단 1 */
      [25.20, 12.95, 1.30, 2.85],      /* 남쪽 계단 2 */
      [0.40, 15.60, 36.60, 1.19]       /* 남쪽 아래 돌길 (→Z3 돌길) */
    ],
    block: [
      [0.00, 0.00, 11.28, 11.15],      /* 호크 조선소 (지붕·늑재·작업장) */
      [11.28, 2.98, 0.70, 8.17],       /* 계단 오른쪽 조선소 벽 — 계단 폭만큼만 열어 둔다 */
      [0.00, 11.15, 4.55, 1.80],       /* 자갈마당 서쪽 */
      [8.65, 11.15, 3.30, 1.80],       /* 자갈마당 동쪽 */
      [5.60, 10.85, 6.35, 0.62],       /* 자갈마당 위 재목·통나무 더미 */
      [13.82, 0.00, 15.13, 1.55],      /* 북쪽 성벽 (계단 오른쪽) */
      [14.45, 1.50, 14.50, 7.50],      /* 교역소·창고 건물 줄 (문 5곳) */
      [28.95, 0.00, 8.40, 1.80],       /* 북동 성벽 모서리 */
      [21.25, 8.90, 1.15, 0.72],       /* 4번 문 앞 술통 */
      [0.00, 12.95, 5.80, 2.85],       /* 남쪽 성벽 (계단 1 왼쪽) */
      [7.20, 12.95, 18.00, 2.85],      /* 남쪽 성벽 (계단 1~2 사이) */
      [26.50, 12.95, 10.85, 2.85],     /* 남쪽 성벽 (계단 2 오른쪽) */
      [8.90, 15.20, 2.65, 0.65],       /* 아래 돌길 — 통나무 더미 */
      [12.40, 15.20, 2.90, 0.65],      /* 아래 돌길 — 재목 */
      [15.70, 15.15, 1.35, 0.70],      /* 술통 A */
      [17.75, 15.20, 0.95, 0.65],      /* 술통 B */
      [19.50, 15.15, 4.95, 0.72],      /* 거룻배 */
      [27.10, 15.20, 2.20, 0.65]       /* 동쪽 통·그물 */
    ],
    ellipses: [[31.40, 5.35, 4.05, 3.95, 2]],   /* 원형 포대 */
    doors: [
      /* 2026-12-18 — 계단 통로 한가운데 있어 오르내릴 때마다 조선소로 빨려 들어가던 문.
         그림 속 울타리 출입구(계단 왼쪽 벽)로 옮기고 '왼쪽(◀)으로만' 입장한다. */
      { id: 'ply_shipyard', name: '◀ 호크 조선소', en: '◀ HAWK SHIPYARD', room: 'ply_shipyard', tag: 'YARD',
        dir: 'left', labelDx: -96,
        at: [11.92, 7.55], out: [12.6, 7.85] },
      /* 1.1.9 — 네 문이 모두 같은 교역소로 연결되던 중복 정리: 시장은 여기 한 곳, 나머지는 이름·안내를 구분 */
      { id: 'ply_trade1', name: '교역소 · 시장', en: 'TRADE HOUSE · MARKET', room: 'ply_trade', tag: 'TRADE',
        at: [15.00, 8.88] },
      { id: 'ply_trade2', name: '호크 창고 (하역장)', en: 'HAWK WAREHOUSE · LOADING BAY', sheet: 'ply_hawkhall', tag: 'CARGO',
        at: [17.12, 8.85] },
      { id: 'ply_trade3', name: '계량소 · 시세표', en: 'WEIGH HOUSE · PRICES', sheet: 'ply_weigh', tag: 'WEIGH',
        at: [19.30, 8.85] },
      { id: 'ply_admiralty', name: '왕실 해군 본부', en: 'ROYAL NAVY BOARD', room: 'ply_admiralty', tag: 'ADMIRALTY',
        at: [23.78, 8.90] },
      { id: 'ply_trade4', name: '조선 자재 창고', en: 'NAVAL STORES', sheet: 'ply_timber', tag: 'STORES',
        at: [25.78, 8.85] }
    ],
    lamps: [[13.2, 3.1], [30.0, 12.4], [12.2, 12.6]],
    spawn: [13.0, 10.6]
  },
  /* ══════════ Z3 · 시장 광장 · 성벽 ══════════ */
  z3: {
    walk: [
      [15.95, 0.00, 2.95, 1.05],       /* 북쪽 성벽 계단 착지대 (←Z2) */
      [16.10, 1.00, 2.65, 3.10],       /* 북쪽 계단 */
      [3.55, 0.00, 28.40, 1.60],       /* 성벽 위 돌길 — Z2 아래 돌길과 맞닿아 계단으로 이어진다 */
      [10.60, 3.95, 12.10, 5.65],      /* 광장 (위) */
      [5.20, 6.95, 5.40, 2.60],        /* 서쪽 성문 앞 */
      [5.20, 9.55, 24.40, 4.45],       /* 광장 (아래) */
      [29.60, 13.60, 2.80, 0.45],      /* 세관 문 앞 짧은 보행대 */
      [17.10, 14.00, 2.30, 4.30]       /* 남쪽 해안 계단 */
    ],
    block: [
      [0.00, 0.00, 3.55, 1.60],        /* 성벽 위 돌길 서쪽 끝 (바다) */
      [31.95, 0.00, 5.45, 1.60],       /* 성벽 위 돌길 동쪽 끝 (종탑) */
      [0.00, 1.60, 15.95, 2.30],       /* 북쪽 성벽 (돌길 아래 벽면) */
      [18.75, 1.60, 18.60, 2.30],      /* 북쪽 성벽 계단 오른쪽 (돌길 아래) */
      [4.60, 3.90, 6.00, 3.05],        /* 서쪽 성문 벽 (닫힌 아치) */
      [0.00, 3.90, 5.20, 10.10],       /* 서쪽 망루·성벽·바다 */
      [9.40, 5.65, 4.90, 4.20],        /* 푸른 차양 좌판 (서) */
      [22.70, 1.90, 3.00, 6.60],       /* 마을 집 A */
      [25.70, 2.60, 1.70, 6.80],       /* 마을 집 B */
      [27.40, 2.90, 2.55, 6.50],       /* 세관/여관 아치 건물 */
      [20.55, 6.30, 4.00, 3.15],       /* 푸른 차양 좌판 (동) — 십자가 단과의 통로 확보 */
      [29.60, 9.70, 3.00, 3.62],       /* 아래 오른쪽 집 (세관) */
      [32.40, 0.30, 5.00, 13.25],      /* 성 앤드루 종탑 · 동쪽 건물 */
      [22.00, 9.85, 3.40, 3.60],       /* 갈색 차양 좌판 (동) */
      [25.25, 11.10, 0.95, 2.35],      /* 좌판 옆 바구니 */
      [6.90, 9.85, 3.50, 3.15],        /* 갈색 차양 좌판 (서) — 성문 앞 통로 확보 */
      [11.00, 10.95, 3.35, 2.30],      /* 양털 수레 — 아래 통로 확보 */
      [0.00, 14.00, 17.10, 4.83],      /* 남쪽 성벽 왼쪽 · 바다 */
      [19.40, 14.00, 18.00, 4.83]      /* 남쪽 성벽 오른쪽 · 바다 */
    ],
    ellipses: [[17.25, 10.00, 1.85, 0.95, 2.6]],   /* 시장 십자가 단 */
    doors: [
      { id: 'ply_tavern', name: '여관 「소금과 그물」', en: 'THE SALT & NET', room: 'ply_tavern', tag: 'INN',
        at: [28.20, 9.42] },
      { id: 'ply_customs', name: '세관', en: 'CUSTOMS HOUSE', room: 'ply_customs', tag: 'CUSTOMS',
        at: [31.45, 13.34] }
    ],
    lamps: [[12.4, 13.5], [26.9, 13.6], [8.0, 7.15]],
    spawn: [17.0, 4.9]
  }
};

/* ---------------- 좌표 헬퍼 ---------------- */
function plyRectPx(z, a) { return { x: a[0] * 48 + z.ox, y: z.y + a[1] * 48, w: a[2] * 48, h: a[3] * 48 }; }
for (const z of PLYZ) {
  const H = PLY_HERO[z.id];
  z.W = H.walk.map(a => plyRectPx(z, a));
  z.B = H.block.map(a => plyRectPx(z, a));
  z.E = (H.ellipses || []).map(e => ({ x: e[0] * 48 + z.ox, y: z.y + e[1] * 48, rx: e[2] * 48, ry: e[3] * 48, n: e[4] || 2 }));
  z.L = (H.lamps || []).map(l => ({ x: l[0] * 48 + z.ox, y: z.y + l[1] * 48 }));
  z.spawn = [H.spawn[0] * 48 + z.ox, z.y + H.spawn[1] * 48];
  z.doors = H.doors.map(d => ({
    d: d, x: d.at[0] * 48 + z.ox, y: z.y + d.at[1] * 48,
    out: d.out ? { x: d.out[0] * 48 + z.ox, y: z.y + d.out[1] * 48 } : null
  }));
  H.doors.forEach((d, i) => { d._z = z; d._w = z.doors[i]; });
}

const PLY_DOORS = [];
for (const z of PLYZ) for (const it of z.doors) PLY_DOORS.push({
  id: it.d.id, name: it.d.name, en: it.d.en, room: it.d.room, sheet: it.d.sheet, tag: it.d.tag,
  x: it.x / 48, y: it.y / 48,
  _door: { x: it.x, y: it.y }, _out: it.out, _z: z
});
/* 실내 → 플리머스 문 앞 복귀 */
const PLY_ROOM_BLD = { ply_admiralty: 'ply_admiralty', ply_shipyard: 'ply_shipyard', ply_tavern: 'ply_tavern', ply_trade: 'ply_trade1', ply_customs: 'ply_customs' };
function plyDoor(at) {
  const d = PLY_DOORS.find(x => x.id === at) || PLY_DOORS[0];
  const sc = SCENES.plymouth;
  if (sc && sc._inited) { /* bake ready */ }
  if (d._out && plyCanWalk(d._out.x, d._out.y, 17)) return { x: d._out.x, y: d._out.y };
  for (let rr = 26; rr <= 210; rr += 12) {
    for (let i = 0; i < 24; i++) {
      const ang = Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (TAU / 24);
      const x = d._door.x + Math.cos(ang) * rr, y = d._door.y + Math.sin(ang) * rr;
      if (y < d._door.y + 8) continue;
      if (plyCanWalk(x, y, 17)) return { x: x, y: y };
    }
  }
  return { x: d._door.x, y: d._door.y + 30 };
}

/* ---------------- 상태 ---------------- */
const PLY = {
  bake: null, sprCache: {},
  player: { x: 0, y: 0, dir: 'down', bob: 0, walkT: 0, mv: false },
  cam: { x: 0, y: 0 }, near: null, lbl: null, zone: null, banner: null,
  parts: [], enterT: 0, upGhost: false, chests: {},
  zoom: 1, zoomT: 1, zoomMin: 0.22, zoomMax: 1.6,
  pan: { x: 0, y: 0 }
};
const PLY_VM = { w: 720, h: 1300, z: 1, ox: 0, oy: 0 };
const PLY_ZBTN = { hit: [], zoomHit: null };
const PLY_SHIP = { x: 9.9 * 48 - PLY_OFF, y: 3.55 * 48, near: 9.9, nearY: 6.95 };

/* ---------------- NPC · 걷는 NPC · 명소 ---------------- */
const PLY_NPCS = [];
function plyNpc(k, zid, tx, ty, name, lines, filter) {
  const z = PLYZ.find(zz => zz.id === zid);
  const n = { k: k, x: (tx * 48 + z.ox) / 48, y: (z.y + ty * 48) / 48, name: name, lines: lines };
  if (filter) n.filter = filter;
  PLY_NPCS.push(n); return n;
}
/* Z1 부두 */
plyNpc('docker', 'z1', 9.0, 10.9, '부두 하역꾼 잭',
  ['짐은 다 내렸습니다. 해군 부두 쪽은 아직 짐이 쌓여 있군요.', '등대에 불이 꺼지면 밤이 아무리 어두워도 길을 잃지 않는다고 합니다.'], 'saturate(.92) brightness(1.02)');
plyNpc('official', 'z1', 15.3, 7.7, '해군 서기',
  ['왕실 해군 부두입니다. 사략 허가와 선박 등록은 해군 본부에서 합니다.', '호크 선장, 플리머스에 온 걸 환영합니다. 조선소는 성벽 계단 아래에 있습니다.'], 'saturate(.85) brightness(1.04)');
plyNpc('merchant', 'z1', 22.5, 8.05, '어물 행상',
  ['방금 올린 청어입니다! 소금에 절이면 일주일은 갑니다.', '여관 「소금과 그물」이 성 앤드루 광장에 있지요.'], 'hue-rotate(20deg) saturate(1.1)');
plyNpc('carpenter', 'z1', 21.0, 7.4, '밧줄 잡이',
  ['이 밧줄은 대형 갤리온 돛대도 버팁니다.', '크레인 옆은 위험하니 돌아가십시오.'], 'saturate(.9)');
plyNpc('molly', 'z1', 5.6, 7.35, '등대지기 딸',
  ['아버지가 등대 불을 지키고 계세요. 밤마다 탑 위에서 바다를 봅니다.', '등대 앞까지는 그 돌길로 올라가면 돼요.'], 'saturate(1.02)');
/* Z2 조선소·교역소 */
plyNpc('carpenter', 'z2', 14.05, 10.85, '조선소 목수 루크',
  ['호크 조선소는 아직 썩 괜찮은 배만 짓습니다. 작업장 안으로 들어가 보시겠습니까?', '새 배는 조선공에게 말을 걸면 시험 탑승으로 갈아탈 수 있습니다.'], 'saturate(.9) brightness(1.04)');
plyNpc('merchant', 'z2', 20.6, 10.25, '교역소 점원',
  ['교역 상회·창고는 저기 문이 여러 곳입니다. 짐은 어느 문으로 들어와도 매어 둡니다.', '오늘은 청어 절임 값이 좋습니다.'], 'hue-rotate(-25deg)');
plyNpc('official', 'z2', 29.5, 10.3, '포대 포병장',
  ['원형 포대에는 대포 세 문이 있습니다. 사략선이 다가오면 여기서 쏩니다.', '포대 안은 들어갈 수 없습니다. 돌아가십시오.'], 'saturate(.8) hue-rotate(-18deg)');
plyNpc('docker', 'z2', 9.2, 16.45, '부두 짐꾼',
  ['이 아래 돌길은 해안 쪽 계단으로 이어집니다.', '술통은 발로 차지 마십시오, 무거워요.'], 'saturate(.92) brightness(1.02)');
/* Z3 광장 */
plyNpc('merchant', 'z3', 15.2, 9.2, '청어 좌판 아낙',
  ['오늘 올린 청어가 이렇게 싸요? 성 앤드루 축제 때문이라죠.', '세관과 여관은 저 아치문 안쪽입니다.'], 'hue-rotate(-40deg) saturate(1.1)');
plyNpc('official', 'z3', 26.9, 10.3, '세관 서기',
  ['통관 장부는 세관에 있습니다. 세관은 광장 남동쪽 건물입니다.', '여관 「소금과 그물」의 주모는 소문이 아주 빠르지요.'], 'saturate(.85) brightness(1.05)');
plyNpc('docker', 'z3', 15.6, 13.3, '광장 청소부',
  ['축제가 끝나면 이 광장을 치우는 것도 제 일입니다.', '십자가 단에는 앉지 마십시오, 시장 사람들의 약속이 있습니다.'], 'saturate(.9)');
plyNpc('molly', 'z3', 7.6, 8.6, '생선 아낙',
  ['서쪽 성문은 닫혀 있어요. 성벽 밖은 바다뿐이죠.', '성 앤드루 종탑 종소리가 울리면 장이 끝납니다.'], 'hue-rotate(30deg) saturate(.95)');
plyNpc('official', 'z3', 28.6, 11.6, '성 앤드루 종지기',
  ['종탑은 아침 저녁으로 소리를 냅니다. 오늘은 바람이 좋아 잘 퍼지겠어요.', '남쪽 계단 아래는 해안입니다. 물에 빠지지 마십시오.'], 'saturate(.82) brightness(1.04)');

/* 걷는 NPC 3종 — 평지 돌길만 순찰 (계단·화단·좌판·건물 침범 0) */
const PLY_WALKERS = [];
function plyWalker(o) {
  const z = PLYZ.find(zz => zz.id === o.zid);
  const wpts = o.pts.map(p => [(p[0] * 48 + z.ox) / 48, (z.y + p[1] * 48) / 48]);
  const n = { k: o.k, wt: o.wt, x: wpts[0][0], y: wpts[0][1], name: o.name, lines: o.lines, walker: 1 };
  if (o.filter) n.filter = o.filter;
  PLY_NPCS.push(n);
  const w = { npc: n, pts: wpts, i: 1, sp: o.sp || 38, wait: 0, t: 0 };
  PLY_WALKERS.push(w);
  return w;
}
/* Z1 왕실 해군 병사 — 부두 데크 한 바퀴 */
plyWalker({ zid: 'z1', k: 'docker', wt: 'navy', name: '왕실 해군 순찰병',
  pts: [[8.9, 7.45], [8.9, 10.9], [24.2, 10.9], [24.2, 7.45]], sp: 34,
  lines: ['부두 통행은 자유입니다. 크레인 아래로는 들어가지 마십시오.', '해군 본부는 성벽 계단 아래 교역소 거리에 있습니다.'] });
/* Z1 상선 선원 — 데크 위쪽 가장자리 */
plyWalker({ zid: 'z1', k: 'docker', wt: 'sailor', name: '상선 선원',
  pts: [[12.0, 6.85], [30.0, 6.85]], sp: 36,
  lines: ['이 바람이면 런던까지 하루 반입니다.', '방파제 너머는 물이 깊어 조심해야죠.'] });
/* Z1 부두 인부 — 성벽 아래 돌길 */
plyWalker({ zid: 'z1', k: 'docker', wt: 'docker', name: '하역 인부',
  pts: [[2.6, 10.7], [13.0, 10.7]], sp: 32,
  lines: ['짐을 나르는 길이 좁아서 미안합니다.', '성벽 위로는 올라가지 마십시오.'] });
/* Z2 상선 선원 — 조선소 옆 길 ↔ 교역소 거리 */
plyWalker({ zid: 'z2', k: 'docker', wt: 'sailor', name: '조선소 견습 선원',
  pts: [[17.2, 11.0], [27.4, 11.0], [27.4, 12.2], [17.2, 12.2]], sp: 34,
  lines: ['갑판 닦는 법부터 배우고 있지요.', '호크 조선소 배는 튼튼합니다. 값은 좀 비싸도요.'] });
/* Z2 부두 인부 — 아래 돌길 */
plyWalker({ zid: 'z2', k: 'docker', wt: 'docker', name: '하역 인부',
  pts: [[1.0, 16.45], [35.0, 16.45]], sp: 34,
  lines: ['술통을 옮기는 중입니다. 발 조심하세요.', '해안 계단은 성 앤드루 쪽에 있습니다.'] });
/* Z2 왕실 해군 병사 — 포대 앞 거리 */
plyWalker({ zid: 'z2', k: 'docker', wt: 'navy', name: '포대 보초',
  pts: [[29.5, 10.2], [35.6, 10.2], [35.6, 12.4], [29.5, 12.4]], sp: 30,
  lines: ['포대 앞을 서성거리지 마시오.', '포문은 바다 쪽을 향하고 있습니다.'] });
/* Z3 상선 선원 — 광장 위쪽 */
plyWalker({ zid: 'z3', k: 'docker', wt: 'sailor', name: '선원',
  pts: [[15.6, 4.6], [20.0, 4.6], [20.0, 5.9], [15.6, 5.9]], sp: 32,
  lines: ['종소리가 나면 장이 끝난다는 말이 있지요.', '십자가 단 아래에서 만나기로 약속했습니다.'] });
/* Z3 부두 인부 — 광장 아래 십자가 둘레 */
plyWalker({ zid: 'z3', k: 'docker', wt: 'docker', name: '수레꾼',
  pts: [[14.9, 11.6], [14.9, 13.2], [21.4, 13.2], [21.4, 11.6]], sp: 32,
  lines: ['양털 수레를 비켜 주세요.', '오늘 장은 유난히 사람이 많군요.'] });

/* 구석 명소 */
const PLY_SPOTS = [];
function plySpot(zid, tx, ty, name, lines, en) {
  const z = PLYZ.find(zz => zz.id === zid);
  const s = { k: 'spot', z: zid, x: tx, y: (z.y + ty * 48) / 48, name: name, en: en, lines: lines };
  PLY_SPOTS.push(s); return s;
}
plySpot('z1', 4.05, 6.45, '석조 등대',
  ['등대 꼭대기의 화톳불이 밤마다 바다를 밝힙니다.', '돌에 새긴 「이 항구를 지키는 불」이라는 글자가 희미하게 보입니다.'], 'Stone lighthouse');
plySpot('z1', 33.8, 11.2, '트레드휠 크레인',
  ['사람이 안에서 굴리는 바퀴로 짐을 올립니다. 하루 종일 삐걱거리죠.', '동쪽 부두의 자랑거리입니다.'], 'Treadwheel crane');
plySpot('z2', 31.4, 9.85, '원형 포대',
  ['화강암을 둥글게 쌓아 올린 포대 안에 대포 세 문이 있습니다.', '포구가 바다를 향해 나란히 열려 있습니다.'], 'Round gun battery');
plySpot('z3', 8.0, 7.3, '서쪽 성문',
  ['성문은 굳게 닫혀 있습니다. 성벽 밖은 바다뿐이라 열 일이 없다더군요.', '문 안쪽에 축제 깃발이 나붙어 있습니다.'], 'West gate');
plySpot('z3', 17.25, 11.4, '시장 십자가',
  ['광장 한가운데 선 돌 십자가. 장이 설 때마다 이 아래에서 값을 매깁니다.', '발치 계단에 앉으면 시장 사람들이 노해하니 조심하세요.'], 'Market cross');
plySpot('z3', 29.15, 10.9, '성 앤드루 종탑',
  ['성 앤드루 종탑이 광장을 내려다봅니다. 종소리는 바다 건너까지 들린다고 하죠.', '돌벽에 이끼가 오래 앉아 있습니다.'], "St Andrew's bell tower");
plySpot('z3', 18.25, 17.9, '남쪽 해안 계단',
  ['계단 아래로 작은 포구가 내려다보입니다. 파도가 돌계단을 때립니다.', '여기서 배를 띄우려면 부두로 돌아가야 합니다.'], 'South shore steps');

/* ---------------- 보행 판정 ---------------- */
const PLY_X0 = -PLY_OFF + 8, PLY_X1 = PLYW - PLY_OFF - 8;
function plyZonesNear(y) {
  const out = [];
  for (const z of PLYZ) if (y >= z.y - 30 && y <= z.y + z.sh + 30) out.push(z);
  return out.length ? out : [plyZoneAt(y)];
}
function plyZoneAt(y) {
  for (const z of PLYZ) if (y < z.y + z.sh) return z;
  return PLYZ[PLYZ.length - 1];
}
function plyCanWalk(x, y, r) {
  r = r || 17;
  if (x < PLY_X0 || x > PLY_X1) return false;
  if (y < 6 || y > PLY_H - 6) return false;
  const zs = plyZonesNear(y);
  let ok = false;
  for (const z of zs) {
    for (const w of z.W) {
      if (x + r > w.x && x - r < w.x + w.w && y + r > w.y && y - r < w.y + w.h) { ok = true; break; }
    }
    if (!ok) {
      for (const w of z.W) {
        if (x > w.x + 2 && x < w.x + w.w - 2 && y > w.y + 2 && y < w.y + w.h - 2) { ok = true; break; }
      }
    }
    if (ok) break;
  }
  if (!ok) return false;
  for (const z of zs) {
    for (const b of z.B) {
      if (x + r > b.x && x - r < b.x + b.w && y > b.y && y - r < b.y + b.h) return false;
    }
    for (const e of z.E) {
      const dx = Math.abs(x - e.x) / (e.rx + r), dy = Math.abs(y - e.y) / (e.ry + r);
      if (Math.pow(dx, e.n) + Math.pow(dy, e.n) < 1) return false;
    }
  }
  return true;
}
const PLY_NPC_R = 15;
function plyNpcHit(x, y, rad) {
  rad = (rad == null ? 13 : rad) + PLY_NPC_R;
  for (const n of PLY_NPCS) {
    if (n.ghost) continue;
    const nx = n.x * 48, ny = n.y * 48;
    if (Math.abs(x - nx) > rad + 2 || Math.abs(y - ny) > rad + 2) continue;
    if (Math.hypot(x - nx, y - ny) < rad) return n;
  }
  return null;
}
function plyWalkP(x, y) {
  if (!plyCanWalk(x, y, 17)) return false;
  if (plyNpcHit(PLY.player.x, PLY.player.y)) return true;
  return !plyNpcHit(x, y);
}

/* ---------------- 거리 탭 자동 도보 (BFS) ----------------
   플리머스 거리(길)를 탭하면 계단·통로를 피해 그 자리까지 걸어간다. (지도 핀은 즉시 입장·출항) */
function plyLineFree(a, b) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12));
  for (let i = 1; i <= n; i++) {
    const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n;
    if (!plyCanWalk(x, y, 17)) return false;
  }
  return true;
}
function plyPathFind(tx, ty) {
  const G = 24, x0 = PLY_X0, y0 = 8;
  const nx = Math.ceil((PLY_X1 - x0) / G), ny = Math.ceil((PLY_H - y0) / G);
  const idx = (i, j) => j * nx + i;
  const sI = Math.round((PLY.player.x - x0) / G), sJ = Math.round((PLY.player.y - y0) / G);
  const gI = Math.round((tx - x0) / G), gJ = Math.round((ty - y0) / G);
  const free = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && plyCanWalk(x0 + i * G, y0 + j * G, 17);
  if (!free(sI, sJ) || !free(gI, gJ)) {
    /* 목표 칸이 좁은 통로면 주변에서 가장 가까운 자유 칸으로 */
    let best = null, bd = 1e9;
    for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) {
      const i = gI + di, j = gJ + dj;
      if (!free(i, j)) continue;
      const dd = di * di + dj * dj;
      if (dd < bd) { bd = dd; best = [i, j]; }
    }
    if (!best) return null;
    return plyPathFindPt(x0, y0, G, nx, ny, free, [sI, sJ], best, [x0 + best[0] * G, y0 + best[1] * G]);
  }
  return plyPathFindPt(x0, y0, G, nx, ny, free, [sI, sJ], [gI, gJ], [tx, ty]);
}
function plyPathFindPt(x0, y0, G, nx, ny, free, st, gl, target) {
  const idx = (i, j) => j * nx + i;
  const seen = new Uint8Array(nx * ny), prev = new Int32Array(nx * ny).fill(-1);
  const q = [idx(st[0], st[1])]; seen[q[0]] = 1;
  const gi = idx(gl[0], gl[1]);
  let found = false;
  for (let qi = 0; qi < q.length && qi < 40000; qi++) {
    const cur = q[qi];
    if (cur === gi) { found = true; break; }
    const ci = cur % nx, cj = (cur - ci) / nx;
    for (const d2 of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = ci + d2[0], nj = cj + d2[1];
      if (!free(ni, nj)) continue;
      const k = idx(ni, nj);
      if (seen[k]) continue;
      seen[k] = 1; prev[k] = cur; q.push(k);
    }
  }
  if (!found) return null;
  const pts = [];
  for (let k = gi; k !== -1; k = prev[k]) {
    const i = k % nx, j = (k - i) / nx;
    pts.push([x0 + i * G, y0 + j * G]);
    if (k === idx(st[0], st[1])) break;
  }
  pts.reverse();
  const out = [];
  let i = 0;
  while (i < pts.length) {
    out.push(pts[i]);
    if (i >= pts.length - 1) break;          /* 2026-12-19 — 마지막 점에서 j===i 로 제자리 무한 push 하던 버그 */
    let j = Math.min(pts.length - 1, i + 8);
    for (; j > i + 1; j--) if (plyLineFree(pts[i], pts[j])) break;
    i = j;
  }
  out.push(target);
  return out;
}
function plyGoTo(tx, ty, label, done) {
  const path = plyPathFind(tx, ty);
  if (!path || !path.length) { toast(T('그 자리로 가는 길을 찾지 못했습니다 — 조타륜·방향키로 직접 걸어가거나 문 앞에서 입장하세요', 'No path there — walk with the D-pad or enter at the door.'), 2400); return false; }
  PLY.path = path; PLY.autoDir = null; PLY.stallT = 0; PLY.stallX = PLY.player.x; PLY.stallY = PLY.player.y;
  /* 2026-12-19 — 도착하면 부를 콜백(문 앞 도착 → 입장 · 배 앞 도착 → 출항 시트) */
  PLY._goto = done ? { done: done, tx: tx, ty: ty, retry: 0 } : null;
  if (label) toast(label, 1600);
  return true;
}

/* 걷는 NPC 키 규격 — 보행 시트 정면 71px → 고정 NPC(75px)와 1:1 */
/* 1.1.29 (#56, 2027-01-01) — 항구 밖 NPC 를 주인공과 1:1 로(알파 90px) — 런던·플리머스 공통 기준.
   기존 75px 는 주인공(90px)의 0.83배로 60개 m8 도시보다 작았다. */
const PLY_NPC_SC = 90 / 75;
const PLY_CS = (75 / 71) * PLY_NPC_SC;
/* 보행 시트 side 행의 기본 방향 — 2026-12-17 시트 4컷을 확대해 직접 확인.
     navy·sailor·docker 모두 오른쪽(→)을 봄 → 왼쪽으로 갈 때만 뒤집으면 된다.
   (런던 5종 중 gentleman·woman·guard 처럼 왼쪽을 보는 시트를 쓰게 되면 여기에 추가) */
const PLY_SIDE_LEFT = {};
function plySideFlip(wt, f) { return PLY_SIDE_LEFT[wt] ? (f === 'right') : (f === 'left'); }
/* 대화·정지 중 바라보는 방향 — 플레이어와 더 크게 벌어진 축을 본다 */
function plyFaceToPlayer(nx, ny, px, py) {
  const dx = px - nx, dy = py - ny;
  if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? 'left' : 'right';
  return dy < 0 ? 'up' : 'down';
}
function drawPlyWalker(n, sx, sy, bobY) {
  const im = IMG['c.wp_' + n.wt];
  if (!im || !im.complete || !im.naturalWidth) return;
  const f = n.face || 'down';
  const row = f === 'up' ? 1 : (f === 'left' || f === 'right') ? 2 : 0;
  const fr = (n.walkFr || 0) % 4;
  const w = 48 * PLY_CS, h = 72 * PLY_CS;
  const flip = plySideFlip(n.wt, f);
  ctx.save();
  if (flip) { ctx.translate(sx, 0); ctx.scale(-1, 1); }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(im, fr * 48, row * 72, 48, 72, flip ? -w / 2 : sx - w / 2, sy - h + 2 + bobY, w, h);
  ctx.restore();
}
function plyNpcH(n) {
  if (n.walker && n.wt) return 72 * PLY_CS;
  const m = MET['c.' + n.k]; return (m ? m.h : 76) * PLY_NPC_SC;
}
/* 2026-12-23 — 문 앞(진입) 타일 금지 + 플레이어 접근 시 비켜주기 (선술집 문 막힘 방지) */
function plyDoorFrontNear(x, y, rad) {
  for (const b of PLY_DOORS) {
    const dx = b._door.x, dy = b._door.y + 22;
    if (Math.hypot(x - dx, y - dy) < (rad || 62)) return { x: dx, y: dy };
  }
  return null;
}
function plyNpcYieldStep(n, dt) {
  const px = n.x * 48, py = n.y * 48;
  const tryAway = (rx, ry, minD) => {
    const dx0 = px - rx, dy0 = py - ry, dist = Math.hypot(dx0, dy0);
    if (dist >= minD) return false;
    const st = 78 * dt;
    /* 정확히 그 자리(dist=0)면 아래·좌우 등 열린 쪽으로 한 걸음 */
    const dirs = dist < 1 ? [[0, 1], [0, -1], [1, 0], [-1, 0], [.7, .7], [-.7, .7]] : [[dx0 / dist, dy0 / dist]];
    for (const d of dirs) {
      const nx = px + d[0] * st, ny = py + d[1] * st;
      if (!plyCanWalk(nx, ny, 13)) continue;
      n.x = nx / 48; n.y = ny / 48; return true;
    }
    return false;
  };
  const df = plyDoorFrontNear(px, py, 58);
  if (df && tryAway(df.x, df.y, 64)) return true;
  if (Math.hypot(PLY.player.x - px, PLY.player.y - py) < 52) return tryAway(PLY.player.x, PLY.player.y, 56);
  return false;
}
function plyTickWalkers(dt) {
  const p = PLY.player;
  /* 고정 NPC — 문 앞에 서 있거나 플레이어가 막히면 비켜선다 */
  for (const n of PLY_NPCS) {
    if (n.walker) continue;
    plyNpcYieldStep(n, dt);
  }
  for (const w of PLY_WALKERS) {
    const n = w.npc;
    const px = n.x * 48, py = n.y * 48;
    const dP = Math.hypot(p.x - px, p.y - py);
    if (!(w.wait > 0) && plyNpcYieldStep(n, dt)) { w.wait = Math.min(w.wait || 0, .1); continue; }
    const talking = PLY.near && PLY.near.type === 'npc' && PLY.near.n === n;
    const dlgOn = !(document.getElementById('dlg') || { classList: { contains: () => true } }).classList.contains('hidden');
    if (talking) n.face = plyFaceToPlayer(px, py, p.x, p.y);
    if (talking && dlgOn) { w.wait = Math.max(w.wait, .3); n.face = plyFaceToPlayer(px, py, p.x, p.y); }
    if (w.wait > 0) { w.wait -= dt; w.t = 0; continue; }
    const tgt = w.pts[w.i];
    const tx = tgt[0] * 48, ty = tgt[1] * 48;
    const dx = tx - px, dy = ty - py;
    const dd = Math.hypot(dx, dy);
    if (dd < 6) {
      w.i = (w.i + 1) % w.pts.length;
      w.wait = .4 + Math.random() * 1.4;
      continue;
    }
    const step = Math.min(dd, w.sp * dt);
    let nx = px + dx / dd * step, ny = py + dy / dd * step;
    /* 주인공과 부딪히면 옆으로 비켜선다 */
    if (dP < 62) {
      const ux = -dy / dd, uy = dx / dd;
      const ss = Math.max(w.sp, 90) * dt;
      let bestS = 0, bestD = dP - .05;
      for (const s of [w.side || 1, -(w.side || 1)]) {
        const cx2 = px + ux * s * ss, cy2 = py + uy * s * ss;
        if (!plyCanWalk(cx2, cy2, 13)) continue;
        const dd2 = Math.hypot(p.x - cx2, p.y - cy2);
        if (dd2 > bestD) { bestD = dd2; bestS = s; }
      }
      if (bestS) { nx = px + ux * bestS * ss; ny = py + uy * bestS * ss; w.side = bestS; }
      else if (dP < 34) { w.wait = .15; n.bob = 0; continue; }
    }
    let moved = false;
    if (plyCanWalk(nx, ny, 13)) { n.x = nx / 48; n.y = ny / 48; moved = true; }
    else if (plyCanWalk(nx, py, 13)) { n.x = nx / 48; moved = true; }
    else if (plyCanWalk(px, ny, 13)) { n.y = ny / 48; moved = true; }
    if (!moved) { w.i = (w.i + 1) % w.pts.length; w.wait = .5; }
    n.walkT = (n.walkT || 0) + dt * 9;
    if (Math.abs(dx) >= Math.abs(dy)) n.face = dx > 0 ? 'right' : 'left';
    else n.face = dy > 0 ? 'down' : 'up';
    if (moved) n.walkFr = Math.floor((n.walkT % TAU) / (TAU / 4)) % 4;
    n.bob = moved ? Math.abs(Math.sin(n.walkT)) * -1.7 : 0;
  }
}

/* ---------------- 베이크 ---------------- */
function plyBakeCanvas(g) {
  for (const z of PLYZ) {
    const im = IMG[z.key];
    if (!im || !im.complete || !im.naturalWidth) continue;
    g.save();
    g.imageSmoothingEnabled = false;
    const dh = Math.min(z.sh, im.naturalHeight);
    g.drawImage(im, 0, 0, im.naturalWidth, dh, 0, z.y, PLYW, dh);
    g.restore();
  }
  /* 마지막 구역 아래 — 해안 물결 끝을 반전해 여유분 마감 */
  {
    const z = PLYZ[PLYZ.length - 1], im = IMG[z.key];
    if (im && im.complete && im.naturalWidth) {
      const hStrip = 120;
      g.save();
      g.translate(0, z.y + z.sh + hStrip); g.scale(1, -1);
      g.drawImage(im, 0, im.naturalHeight - hStrip, PLYW, hStrip, 0, 0, PLYW, hStrip);
      g.restore();
      const fg = g.createLinearGradient(0, z.y + z.sh, 0, z.y + z.sh + hStrip + 60);
      fg.addColorStop(0, 'rgba(6,8,12,.0)'); fg.addColorStop(.55, 'rgba(6,8,12,.74)'); fg.addColorStop(1, 'rgba(6,8,12,1)');
      g.fillStyle = fg; g.fillRect(0, z.y + z.sh, PLYW, hStrip + 60);
      g.fillStyle = '#070a10'; g.fillRect(0, z.y + z.sh + hStrip + 60, PLYW, 340);
    }
  }
  /* ── 벽-벽 이음매 마감 ── */
  const seam = (y, upH, upA, dnH, dnA) => {
    let g2 = g.createLinearGradient(0, y - upH, 0, y);
    g2.addColorStop(0, 'rgba(6,5,3,0)'); g2.addColorStop(1, 'rgba(6,5,3,' + upA + ')');
    g.fillStyle = g2; g.fillRect(0, y - upH, PLYW, upH);
    g2 = g.createLinearGradient(0, y, 0, y + dnH);
    g2.addColorStop(0, 'rgba(6,5,3,' + dnA + ')'); g2.addColorStop(1, 'rgba(6,5,3,0)');
    g.fillStyle = g2; g.fillRect(0, y, PLYW, dnH);
  };
  seam(674, 26, 0.32, 22, 0.26);       /* Z1 성벽 → Z2 계단 */
  seam(1480, 34, 0.30, 26, 0.32);      /* Z2 성벽 → Z3 성벽 */
  /* 좌우 가장자리 그늘 */
  for (const [x0, x1, a0, a1] of [[0, 26, .20, 0], [PLYW - 26, PLYW, 0, .20]]) {
    const eg = g.createLinearGradient(x0, 0, x1, 0);
    eg.addColorStop(0, 'rgba(6,8,10,' + a0 + ')'); eg.addColorStop(1, 'rgba(6,8,10,' + a1 + ')');
    g.fillStyle = eg; g.fillRect(x0, 0, x1 - x0, PLY_H);
  }
  g.fillStyle = '#070a10'; g.fillRect(0, PLY_H + 300, PLYW, 520);
}
/* 외부 웹(온디맨드) 빌드 — 구역 아트가 늦게 도착하면 한 번 굽고 끝나 화면이 비어 버린다.
   도착한 구역 수를 서명으로 두고, 바뀌면 다시 굽는다. */
function plySig() {
  return (typeof imgSig === 'function') ? imgSig(PLYZ.map(z => z.key))
    : PLYZ.map(z => { const im = IMG[z.key]; return (im && im.complete && im.naturalWidth) ? 1 : 0; }).join('');
}
function plyInit(force) {
  const sig = plySig();
  if (PLY.bake && !force && PLY.bakeSig === sig) return;
  const c = document.createElement('canvas');
  c.width = PLYW; c.height = PLY_H + 300;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#0a0d13'; g.fillRect(0, 0, PLYW, PLY_H + 300);
  plyBakeCanvas(g);
  PLY.bake = c;
  PLY.bakeSig = sig;
  SCENES.plymouth._inited = true;
}

/* ---------------- 카메라 · 확대/축소 · 자유 시점 ---------------- */
function plyFitZoom() {
  const band = Math.max(320, CH - 215 - 286);
  return clamp(Math.min(CW / PLYW, band / PLY_H) * 0.985, PLY.zoomMin, 1);
}
function plyZoomTo(z) { PLY.zoomT = clamp(z, PLY.zoomMin, PLY.zoomMax); }
function plyZoomToggle() {
  const fit = plyFitZoom();
  if (PLY.zoomT > fit + 0.06) { plyZoomTo(fit); PLY.pan.x = 0; PLY.pan.y = 0; toast(T('플리머스 전경 — 손가락으로 끌어 둘러보세요', 'All Plymouth — drag to look around'), 1700); }
  else { plyZoomTo(1); PLY.pan.x = 0; PLY.pan.y = 0; toast('1:1 플레이 시점', 1200); }
  plyCamUpdate();
}
function plyZoomTick(dt) {
  const d = PLY.zoomT - PLY.zoom;
  if (Math.abs(d) < 0.0015) { PLY.zoom = PLY.zoomT; return; }
  PLY.zoom += d * Math.min(1, dt * 9.5);
  plyCamUpdate();
}
function plyViewCalc() {
  const Z = PLY.zoom || 1;
  PLY_VM.z = Z; PLY_VM.w = CW / Z; PLY_VM.h = CH / Z;
  PLY_VM.ox = Math.max(0, (CW - PLYW * Z) / 2);
  PLY_VM.oy = 0;
}
function plyCamUpdate() {
  const p = PLY.player;
  const VIEW_TOP = 215, VIEW_H = CH - VIEW_TOP - 286;
  const pan = PLY.pan || { x: 0, y: 0 };
  const Z = PLY.zoom || 1;
  const vw = CW / Z, vh = CH / Z;
  const mx = Math.max(0, PLYW - vw);
  const cx = mx > 0 ? clamp(clamp(p.x - vw / 2 - PLY_X0, 0, mx) + pan.x / Z, 0, mx) : mx / 2;
  PLY.cam.x = PLY_X0 + cx;
  PLY.cam.y = clamp(p.y - (VIEW_TOP + VIEW_H * 0.56) / Z + pan.y / Z, Math.min(-230, -VIEW_TOP / Z), Math.max(0, PLY_H + 340 - vh));
}
function plyPanClamp() {
  const p = PLY.player;
  const VIEW_TOP = 215, VIEW_H = CH - VIEW_TOP - 286;
  const Z = PLY.zoom || 1;
  const vw = CW / Z, vh = CH / Z;
  const mx = Math.max(0, PLYW - vw);
  const bx = mx > 0 ? clamp(p.x - vw / 2 - PLY_X0, 0, mx) : mx / 2;
  const by = p.y - (VIEW_TOP + VIEW_H * 0.56) / Z;
  PLY.pan.x = clamp(PLY.pan.x / Z, -bx, mx - bx) * Z;
  PLY.pan.y = clamp(PLY.pan.y / Z, -230 - by, (PLY_H + 340 - vh) - by) * Z;
}
function plyPanHome(msg) {
  PLY.pan.x = 0; PLY.pan.y = 0;
  PLY.zoomT = 1; PLY.zoom = 1;
  plyCamUpdate();
  if (msg) toast(msg, 1400);
}
function plyJumpTo(zid) {
  const z = PLYZ.find(zz => zz.id === String(zid).toLowerCase());
  if (!z) return;
  const p = PLY.player;
  PLY.zoom = 1; PLY.zoomT = 1; PLY.pan.x = 0; PLY.pan.y = 0;
  p.x = z.spawn[0]; p.y = z.spawn[1];
  p.dir = 'down'; p.bob = 0; p.walkT = 0;
  PLY.zone = plyZoneAt(p.y);
  PLY.banner = { z: PLY.zone, t: 0 };
  plyCamUpdate();
}
function plyZoneStrip() {
  /* 2026-12-23 — Z1~Z3 개발 코드 대신 실제 구역명(2줄까지) */
  const x = CW - 94, y0 = 208, w = 78, h = 66, gap = 10;
  PLY_ZBTN.hit.length = 0;
  /* 1.1.29 (#39) — 구역 버튼은 지도 안으로. 항구 화면에는 전체/1:1 퀵버튼만 남긴다 */
  for (let i = 0; i < 0; i++) {
    const z = PLYZ[i], y = y0 + i * (h + gap);
    const on = PLY.zone === z;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.45)';
    ctx.beginPath(); ctx.roundRect(x + 3, y + 4, w, h, 8); ctx.fill();
    const gg = ctx.createLinearGradient(0, y, 0, y + h);
    gg.addColorStop(0, on ? '#6d5228' : '#4a3a22');
    gg.addColorStop(.5, on ? '#3e2c14' : '#2a2013');
    gg.addColorStop(1, '#150f07');
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
    ctx.strokeStyle = on ? '#ffe08a' : 'rgba(201,168,106,.85)';
    ctx.lineWidth = on ? 3 : 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,238,196,.75)';
    for (const [bx, by] of [[x + 7, y + 7], [x + w - 7, y + 7], [x + 7, y + h - 7], [x + w - 7, y + h - 7]]) {
      ctx.beginPath(); ctx.arc(bx, by, 2.2, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = on ? 'rgba(244,230,198,.96)' : 'rgba(228,210,172,.90)';
    ctx.beginPath(); ctx.roundRect(x + 7, y + h / 2 - 16, w - 14, 32, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(120,92,48,.7)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
    zoneStripLabel(z, x + w / 2, y + h / 2, w - 14, on);
    if (on) textC(T('현재', 'HERE'), x + w / 2, y + h - 10, 10.5, '#ffd98a', 'center', 800);
    PLY_ZBTN.hit.push({ x: x, y: y, w: w, h: h, zone: z });
  }
  {
    const y = y0;
    const fit = PLY.zoom < plyFitZoom() + 0.06;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.45)';
    ctx.beginPath(); ctx.roundRect(x + 3, y + 4, w, h, 8); ctx.fill();
    const gg = ctx.createLinearGradient(0, y, 0, y + h);
    gg.addColorStop(0, fit ? '#6d5228' : '#4a3a22'); gg.addColorStop(.5, fit ? '#3e2c14' : '#2a2013'); gg.addColorStop(1, '#150f07');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
    ctx.strokeStyle = fit ? '#ffe08a' : 'rgba(201,168,106,.85)'; ctx.lineWidth = fit ? 3 : 2; ctx.stroke();
    const cx = x + w / 2, cy = y + 24;
    ctx.strokeStyle = fit ? '#fff0c8' : '#e8cf9a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx - 3, cy - 3, 9, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 4.5, cy + 4.5); ctx.lineTo(cx + 12, cy + 12); ctx.stroke();
    ctx.restore();
    textC(fit ? T('전체', 'All') : '1:1', x + w / 2, y + h - 16, 17, fit ? '#ffd98a' : '#e8cf9a', 'center', 600);
    PLY_ZBTN.zoomHit = { x: x, y: y, w: w, h: h };
  }
}
function plyHomeChip() {
  if (!PLY.pan || (!PLY.pan.x && !PLY.pan.y && Math.abs((PLY.zoom || 1) - 1) < 0.02)) return;
  const w = 106, h = 34, x = CW - 14 - w, y = 592;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.42)';
  ctx.beginPath(); ctx.roundRect(x + 3, y + 4, w, h, 7); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#f7ecd0'); g.addColorStop(.6, '#e6d3aa'); g.addColorStop(1, '#cfb083');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,40,.95)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.restore();
  textS(T('◎ 내 위치', '◎ My spot'), x + w / 2, y + h / 2 + 1, 16, '#3a2810', 'center', 600);
}
/* 캔버스 터치/클릭 — 구역 버튼 · 확대 토글 · 내 위치 */
cv.addEventListener('pointerdown', e => {
  if (S.mode !== 'plymouth') return;
  const q = cvToLogical(e);
  if (PLY_ZBTN.zoomHit && q.x >= PLY_ZBTN.zoomHit.x && q.x <= PLY_ZBTN.zoomHit.x + PLY_ZBTN.zoomHit.w && q.y >= PLY_ZBTN.zoomHit.y && q.y <= PLY_ZBTN.zoomHit.y + PLY_ZBTN.zoomHit.h) { e.preventDefault(); plyZoomToggle(); return; }
  for (const b of PLY_ZBTN.hit) {
    if (q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h) { e.preventDefault(); plyJumpTo(b.zone.id); return; }
  }
  if (PLY.pan && (PLY.pan.x || PLY.pan.y || Math.abs((PLY.zoom || 1) - 1) > 0.02) && q.x >= CW - 14 - 106 && q.y >= 592 && q.y <= 592 + 34) {
    plyPanHome(T('에드워드 곁으로 돌아왔습니다', 'Back to Edward')); return;
  }
}, { passive: false });
const PLY_PAN = { on: false, x: 0, y: 0, moved: 0, id: null };
/* 1.1.29 (#2) — 플리머스 거리(길)를 탭하면 그 자리까지 걸어간다. */
const PLY_TAP = { on: false, x: 0, y: 0, moved: 0 };
function plyTapWalk(lx, ly) {
  if (S.mode !== 'plymouth') return false;
  try { if (document.querySelector('.modal:not(.hidden)') || document.querySelector('#dlg:not(.hidden)')) return false; } catch (e) { }
  if (ly < 215 || ly > CH - 286) return false;
  if (PLY_ZBTN.zoomHit && lx >= PLY_ZBTN.zoomHit.x && lx <= PLY_ZBTN.zoomHit.x + PLY_ZBTN.zoomHit.w && ly >= PLY_ZBTN.zoomHit.y && ly <= PLY_ZBTN.zoomHit.y + PLY_ZBTN.zoomHit.h) return false;
  for (const b of PLY_ZBTN.hit) if (lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h) return false;
  if (PLY.pan && (PLY.pan.x || PLY.pan.y || Math.abs((PLY.zoom || 1) - 1) > 0.02) && lx >= CW - 14 - 106 && ly >= 592 && ly <= 592 + 34) return false;
  const Z = PLY.zoom || 1;
  plyViewCalc();
  const wx = PLY.cam.x + (lx - PLY_VM.ox) / Z, wy = PLY.cam.y + ly / Z;
  if (wx < PLY_X0 || wx > PLY_X1 || wy < 6 || wy > PLY_H - 6) return false;
  let t = null;
  if (plyCanWalk(wx, wy, 17)) t = [wx, wy];
  else {
    let bd = 1e9;
    for (let r = 5; r <= 26; r += 4) {
      for (let a = 0; a < 16; a++) {
        const th = a * Math.PI / 8, x = wx + Math.cos(th) * r, y = wy + Math.sin(th) * r;
        if (!plyCanWalk(x, y, 17)) continue;
        const dd = Math.hypot(x - wx, y - wy);
        if (dd < bd) { bd = dd; t = [x, y]; }
      }
      if (t) break;
    }
  }
  if (!t) return false;
  return plyGoTo(t[0], t[1], '', null);
}
cv.addEventListener('pointerdown', e => {
  if (S.mode !== 'plymouth') return;
  const q = cvToLogical(e);
  if (PLY_ZBTN.zoomHit && q.x >= PLY_ZBTN.zoomHit.x && q.x <= PLY_ZBTN.zoomHit.x + PLY_ZBTN.zoomHit.w && q.y >= PLY_ZBTN.zoomHit.y && q.y <= PLY_ZBTN.zoomHit.y + PLY_ZBTN.zoomHit.h) { e.preventDefault(); plyZoomToggle(); return; }
  for (const b of PLY_ZBTN.hit) {
    if (q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h) { e.preventDefault(); plyJumpTo(b.zone.id); return; }
  }
  if (PLY.pan && (PLY.pan.x || PLY.pan.y || Math.abs((PLY.zoom || 1) - 1) > 0.02) && q.x >= CW - 14 - 106 && q.y >= 592 && q.y <= 592 + 34) {
    plyPanHome(T('에드워드 곁으로 돌아왔습니다', 'Back to Edward')); return;
  }
}, { passive: false });
const PLY_PINC = { n: 0, id1: null, id2: null, x1: 0, y1: 0, x2: 0, y2: 0, d0: 0, z0: 1, cx: 0, cy: 0 };
function plyPincDist() { return Math.hypot(PLY_PINC.x2 - PLY_PINC.x1, PLY_PINC.y2 - PLY_PINC.y1); }
cv.addEventListener('pointerdown', e => {
  if (S.mode !== 'plymouth') return;
  const q = cvToLogical(e);
  if (PLY_ZBTN.zoomHit && q.x >= PLY_ZBTN.zoomHit.x && q.x <= PLY_ZBTN.zoomHit.x + PLY_ZBTN.zoomHit.w && q.y >= PLY_ZBTN.zoomHit.y && q.y <= PLY_ZBTN.zoomHit.y + PLY_ZBTN.zoomHit.h) return;
  for (const b of PLY_ZBTN.hit) if (q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h) return;
  if (PLY_PINC.n === 1) { PLY_TAP.on = false; PLY_PINC.id2 = e.pointerId; PLY_PINC.d0 = plyPincDist(); PLY_PINC.z0 = PLY.zoom; PLY_PINC.cx = (PLY_PINC.x1 + q.x) / 2; PLY_PINC.cy = (PLY_PINC.y1 + q.y) / 2; PLY_PAN.on = false; return; }
  PLY_TAP.on = true; PLY_TAP.x = q.x; PLY_TAP.y = q.y; PLY_TAP.moved = 0;
  PLY_PAN.on = true; PLY_PAN.x = q.x; PLY_PAN.y = q.y; PLY_PAN.moved = 0;
  PLY_PINC.n = 1; PLY_PINC.x1 = q.x; PLY_PINC.y1 = q.y; PLY_PINC.id1 = e.pointerId;
}, { passive: true });
cv.addEventListener('pointermove', e => {
  if (S.mode !== 'plymouth') return;
  const q = cvToLogical(e);
  if (PLY_PINC.n === 2) {
    if (e.pointerId === PLY_PINC.id1) { PLY_PINC.x1 = q.x; PLY_PINC.y1 = q.y; }
    else if (e.pointerId === PLY_PINC.id2) { PLY_PINC.x2 = q.x; PLY_PINC.y2 = q.y; }
    else return;
    const d = plyPincDist();
    if (PLY_PINC.d0 > 12 && d > 12) {
      const nz = clamp(PLY_PINC.z0 * d / PLY_PINC.d0, PLY.zoomMin, PLY.zoomMax);
      const wx0 = PLY.cam.x + (PLY_PINC.cx - PLY_VM.ox) / PLY.zoom;
      const wy0 = PLY.cam.y + PLY_PINC.cy / PLY.zoom;
      PLY.zoom = nz; PLY.zoomT = nz;
      plyCamUpdate();
      const wx1 = PLY.cam.x + (PLY_PINC.cx - PLY_VM.ox) / Math.max(.05, nz);
      const wy1 = PLY.cam.y + PLY_PINC.cy / Math.max(.05, nz);
      PLY.pan.x += (wx0 - wx1) * nz; PLY.pan.y += (wy0 - wy1) * nz;
      plyPanClamp(); plyCamUpdate();
    }
    return;
  }
  if (!PLY_PAN.on) return;
  if (PLY_PAN.id != null && e.pointerId !== PLY_PAN.id) return;
  const dx = q.x - PLY_PAN.x, dy = q.y - PLY_PAN.y;
  PLY_PAN.x = q.x; PLY_PAN.y = q.y; PLY_PAN.id = e.pointerId;
  if (PLY_TAP.on) PLY_TAP.moved += Math.abs(dx) + Math.abs(dy);
  PLY_PAN.moved += Math.abs(dx) + Math.abs(dy);
  if (PLY_PAN.moved < 10) return;
  PLY.pan.x -= dx; PLY.pan.y -= dy;
  plyPanClamp(); plyCamUpdate();
}, { passive: true });
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) {
  cv.addEventListener(ev, e => {
    const wasTap = (ev === 'pointerup' && PLY_TAP.on && PLY_TAP.moved < 12 && PLY_PINC.n <= 1);
    if (ev !== 'pointerleave') PLY_TAP.on = false;
    PLY_PAN.on = false; PLY_PAN.id = null;
    if (PLY_PINC.n === 2 && e && (e.pointerId === PLY_PINC.id1 || e.pointerId === PLY_PINC.id2)) { PLY_PINC.n = 0; PLY_PINC.d0 = 0; }
    else if (PLY_PINC.n === 1) { PLY_PINC.n = 0; }
    /* 1.1.29 (#2) — 드래그·핀치가 아닌 '탭'이면 그 자리로 걸어간다 */
    if (wasTap && S.mode === 'plymouth' && e) { try { plyTapWalk(PLY_TAP.x, PLY_TAP.y); } catch (er) { } }
  }, { passive: true });
}

/* ---------------- 그리기 ---------------- */
/* Z2 → Z1 부두로 올라가는 계단 푯말 (▲ 부두 · 출항) — 길을 한눈에 찾게 */
function plyStairSign() {
  const cam = PLY.cam;
  /* 2026-12-18 — 오른쪽 건물 지붕 위로 치우쳐 있던 푯말을 계단 바로 앞 중앙으로 */
  const wx = 12.55 * 48 - PLY_OFF, wy = 674 + 2.92 * 48;
  const sx = wx - cam.x, sy = wy - cam.y;
  if (sx < -220 || sx > CW + 220 || sy < -90 || sy > CH + 90) return;
  const txt = T('▲ 부두 · 출항', '▲ Quay · Sail');
  const fs = 18;
  const w = Math.max(132, txt.length * (LANG === 'en' ? 11 : 19) + 28), hh = 34;
  ctx.save();
  const g = ctx.createLinearGradient(0, sy, 0, sy + hh);
  g.addColorStop(0, '#4a3218'); g.addColorStop(1, '#150e04');
  ctx.fillStyle = g; ctx.globalAlpha = .94;
  ctx.beginPath(); ctx.roundRect(sx - w / 2, sy, w, hh, 5); ctx.fill();
  ctx.strokeStyle = '#e8c878'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.globalAlpha = 1;
  textC(txt, sx, sy + hh / 2 + 1, fs, '#ffeab4', 'center', 800);
  ctx.restore();
}
function plyDoorSigns() {
  const cam = PLY.cam;
  const placed = [];
  /* 가까운 문부터 놓고, 겹치면 아래로 한 줄씩 비켜 이름표가 서로 가리지 않게 한다 (MERCHANT HOUSE ↔ HAWK SHIPYARD) */
  const cand = [];
  for (const b of PLY_DOORS) {
    const near = PLY.near && PLY.near.type === 'door' && PLY.near.b === b;
    const d = Math.hypot(PLY.player.x - b._door.x, PLY.player.y - b._door.y);
    if (!near && d > 190) continue;
    cand.push({ b, near, d });
  }
  cand.sort((a, c) => a.d - c.d);
  for (const cd of cand) {
    const b = cd.b, near = cd.near;
    const sx = b._door.x - cam.x;
    if (sx < -170 || sx > CW + 170) continue;
    const sy0 = b._door.y - 74 - cam.y;
    if (sy0 < -60 || sy0 > CH + 60) continue;
    const nm = bName(b);
    const fs = 19;
    const w = Math.max(112, nm.length * (LANG === 'en' ? 12 : 20) + 26);
    const hh = 32;
    const lx = clamp(sx - w / 2 + (b._door.labelDx || 0), 8, CW - w - 8);
    let sy = sy0;
    for (let k = 0; k < 4; k++) {
      const hit = placed.some(r => !(lx + w < r.x - 4 || r.x + r.w + 4 < lx || sy + hh < r.y - 4 || r.y + r.h + 4 < sy));
      if (!hit) break;
      sy -= hh + 8;   /* 위로 비켜 올린다 — 문 그림은 아래에 그대로 */
    }
    placed.push({ x: lx, y: sy, w: w, h: hh });
    ctx.save();
    const g = ctx.createLinearGradient(0, sy, 0, sy + hh);
    g.addColorStop(0, near ? '#4a3218' : '#33240f'); g.addColorStop(1, '#150e04');
    ctx.fillStyle = g; ctx.globalAlpha = .90;
    ctx.beginPath(); ctx.roundRect(lx, sy, w, hh, 5); ctx.fill();
    ctx.strokeStyle = near ? '#ffe08a' : '#b8913f'; ctx.lineWidth = near ? 2.6 : 2; ctx.stroke();
    ctx.fillStyle = '#1b1206';
    ctx.beginPath(); ctx.moveTo(lx + 14, sy + hh); ctx.lineTo(lx + 22, sy + hh + 7); ctx.lineTo(lx + 30, sy + hh); ctx.fill();
    ctx.restore();
    textC(nm, lx + w / 2, sy + hh / 2, fs, near ? '#fff0c8' : '#ffdf9d', 'center', 800);
  }
}
function plyGlow(ph, t) {
  const cam = PLY.cam;
  /* 문가 등불 */
  if (ph !== '낮') {
    const a = ph === '밤' ? 1 : .45;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const b of PLY_DOORS) {
      const sx = b._door.x - cam.x, sy = b._door.y - 18 - cam.y;
      if (sx < -90 || sx > CW + 90 || sy < -90 || sy > CH + 90) continue;
      const rg = ctx.createRadialGradient(sx, sy, 2, sx, sy, 66);
      rg.addColorStop(0, 'rgba(255,198,110,' + (.30 * a) + ')'); rg.addColorStop(1, 'rgba(255,150,60,0)');
      ctx.fillStyle = rg; ctx.fillRect(sx - 66, sy - 66, 132, 132);
    }
    for (const z of PLYZ) for (const L of z.L) {
      const sx = L.x - cam.x, sy = L.y - cam.y;
      if (sx < -70 || sx > CW + 70 || sy < -70 || sy > CH + 70) continue;
      const fl = .8 + Math.sin(t * 3.1 + L.x) * .2;
      const rg = ctx.createRadialGradient(sx, sy - 26, 2, sx, sy - 26, 58);
      rg.addColorStop(0, 'rgba(255,206,120,' + (.36 * a * fl) + ')'); rg.addColorStop(1, 'rgba(255,150,60,0)');
      ctx.fillStyle = rg; ctx.fillRect(sx - 58, sy - 84, 116, 116);
    }
    ctx.restore();
  }
  /* 등대 화톳불 — 밤에도 늘 타오른다 */
  {
    const z = PLYZ[0];
    const fx = 4.12 * 48 + z.ox - cam.x, fy = z.y + 1.05 * 48 - cam.y;
    if (fx > -160 && fx < CW + 160 && fy > -120 && fy < CH + 160) {
      const fl = .75 + Math.sin(t * 7) * .18 + Math.sin(t * 13.3) * .08;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const rg = ctx.createRadialGradient(fx, fy, 2, fx, fy, 110 * fl);
      rg.addColorStop(0, 'rgba(255,214,130,' + (.42 * fl) + ')'); rg.addColorStop(.5, 'rgba(255,150,70,.16)'); rg.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(fx, fy, 110 * fl, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }
}
function plyDraw() {
  /* 구역 아트가 늦게 도착해도 검은 화면으로 남지 않게 — 그리기 직전에 매번 확인해 다시 굽는다.
     (컷신 중에는 tick 이 멈추므로 tick 에만 두면 1-2 진입 직후 배경이 비어 보인다) */
  if (!PLY.bake || PLY.bakeSig !== plySig()) { try { plyInit(true); } catch (e) { } }
  const cam = PLY.cam, t = performance.now() / 1000, ph = phaseNow();
  plyViewCalc();
  ctx.fillStyle = '#0a1b24'; ctx.fillRect(0, 0, CW, CH);
  ctx.save();
  ctx.translate(PLY_VM.ox, PLY_VM.oy);
  ctx.scale(PLY_VM.z, PLY_VM.z);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(PLY.bake, Math.max(0, cam.x + PLY_OFF), cam.y, PLY_VM.w, PLY_VM.h, 0, 0, PLY_VM.w, PLY_VM.h);
  const items = [];
  for (const n of PLY_NPCS) {
    const nx = n.x * 48, ny = n.y * 48;
    if (nx < cam.x - 140 || nx > cam.x + PLY_VM.w + 140 || ny < cam.y - 180 || ny > cam.y + PLY_VM.h + 180) continue;
    items.push({
      y: ny, f: () => {
        const walker = n.walker;
        const bobY = walker ? (n.bob || 0) : Math.sin(t * 1.6 + nx) * 1.2;
        heroContactShadow(nx - cam.x, ny - cam.y, 15, 5, .35);
        if (walker && n.wt) {
          drawPlyWalker(n, nx - cam.x, ny - cam.y, bobY);
        } else {
          const spr = n.filter ? lonSpr('c.' + n.k, n.filter) : IMG['c.' + n.k];
          if (spr && spr.width) {
            const m = MET['c.' + n.k] || { w: 52, h: 76 };
            const flip = walker && n.face ? n.face === 'left' : PLY.player.x < nx;
            ctx.save();
            if (flip) { ctx.translate(nx - cam.x, 0); ctx.scale(-1, 1); }
            const _dw = m.w * PLY_NPC_SC, _dh = m.h * PLY_NPC_SC;
            ctx.drawImage(spr, flip ? -_dw / 2 : nx - cam.x - _dw / 2, ny - _dh - cam.y + bobY, _dw, _dh);
            ctx.restore();
          }
        }
        if (PLY.near && PLY.near.type === 'npc' && PLY.near.n === n) bubble(nx - cam.x, ny - cam.y - plyNpcH(n) - 44 + bobY);
      }
    });
  }
  /* 정박한 내 배 (선택한 5클래스) — 등대 오른쪽 물가 */
  items.push({
    y: PLY_SHIP.y + 90, f: () => {
      const sx = PLY_SHIP.x - cam.x, sy = PLY_SHIP.y - cam.y;
      const pc = shipClassNow();
      /* 2026-12-19 — 정박한 내 배도 8방향 3/4 16비트 스프라이트(SE 대표 각도)로 */
      if (typeof ship8Draw === 'function' && typeof ship8IsReady === 'function' && ship8IsReady(pc, 'SE')) {
        const look = (typeof shipLookNow === 'function') ? shipLookNow() : null;
        ctx.save(); ctx.globalAlpha = .16;
        ctx.translate(sx, sy + 12); ctx.scale(1, -0.32);
        ship8Body(ctx, pc, 'SE', 0, 0, { scale: 1, look: look });
        ctx.restore();
        ship8Draw(ctx, pc, sx, sy, Math.PI / 4, { dir: 'SE', scale: 1, look: look, wake: false, spray: false, shadowA: 0.42, bob: 0 });
        return;
      }
      const sz = shipClassSize(shipClassNow(), 104);
      ctx.save(); ctx.globalAlpha = .24; ctx.fillStyle = '#04101c';
      ctx.beginPath(); ctx.ellipse(sx, sy + sz.h * .28, sz.w * .55, 12, 0, 0, TAU); ctx.fill(); ctx.restore();
      ctx.save(); ctx.globalAlpha = .16;
      ctx.translate(sx, sy + sz.h * .34); ctx.scale(1, -0.32);
      drawClassShip(shipClassNow(), 0, 0, -Math.PI / 2, { len: 104, bob: 0 });
      ctx.restore();
      drawClassShip(shipClassNow(), sx, sy, -Math.PI / 2, { len: 104 });
    }
  });
  /* 출항 표지 */
  items.push({
    y: PLY_SHIP.nearY * 48 + 2, f: () => {
      const sx = PLY_SHIP.near * 48 + PLYZ[0].ox - cam.x, sy = PLY_SHIP.nearY * 48 - cam.y;
      const near = PLY.near && PLY.near.type === 'ship';
      const sw = Math.sin(t * 2) * 1.2;
      ctx.save();
      ctx.fillStyle = '#3a2a17'; ctx.fillRect(sx - 3, sy - 34, 6, 36);
      ctx.fillStyle = '#8a6632';
      ctx.beginPath(); ctx.roundRect(sx - 56 + sw * .3, sy - 92, 112, 58, 7); ctx.fill();
      ctx.strokeStyle = near ? '#ffe6ab' : '#e8c878'; ctx.lineWidth = near ? 3.5 : 2.5; ctx.stroke();
      ctx.restore();
      textC('▲ ' + T('출항', 'Sail'), sx + sw * .3, sy - 75, 22, '#fff1c8', 'center', 900);
      textC(T('플리머스 항', 'Plymouth'), sx + sw * .3, sy - 51, 16, '#f0dcae', 'center', 800);
      if (near) bubble(sx, sy - 108);
    }
  });
  const p = PLY.player;
  items.push({ y: p.y, f: () => drawPlayer(p.x - cam.x, p.y - cam.y, p.dir, p.bob, p.mv, p.walkT) });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.f();
  /* 명소 핀 */
  for (const s of PLY_SPOTS) {
    const sx = s.x * 48 + PLYZ[0].ox - cam.x, sy = s.y * 48 - cam.y;
    if (sx < -40 || sx > PLY_VM.w + 40 || sy < -40 || sy > PLY_VM.h + 40) continue;
    /* s.y 는 월드 타일 단위 (z.y 포함) → 월드 px = s.y*48 */
    const sy2 = s.y * 48 - cam.y;
    const near = PLY.near && PLY.near.type === 'spot' && PLY.near.sp === s;
    ctx.save();
    ctx.globalAlpha = near ? .95 : .42 + Math.sin(t * 2.2 + s.x) * .16;
    ctx.fillStyle = '#f0d79a'; ctx.strokeStyle = 'rgba(64,44,12,.92)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(sx, sy2 - 7, 5.5, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx, sy2 - 1.5); ctx.lineTo(sx, sy2 + 5); ctx.stroke();
    ctx.restore();
    if (near) bubble(sx, sy2 - 26);
  }
  for (const q of PLY.parts) {
    ctx.save(); ctx.globalAlpha = (1 - q.t / q.life) * .3;
    ctx.fillStyle = '#d8caa8'; ctx.fillRect(q.x - cam.x, q.y - cam.y - 4, 4, 4); ctx.restore();
  }
  plyGlow(ph, t);
  plyDoorSigns();
  plyStairSign();
  for (const b of PLY_DOORS) {
    const _qg = (typeof m9PendingTarget === 'function') ? m9PendingTarget() : null;
    const _isQGoal = !!(_qg && _qg.kind === 'room' && _qg.city === 'plymouth' && (b.room === _qg.roomKind || (b.id === 'ply_tavern' && _qg.roomKind === 'tavern') || (b.id === 'ply_trade1' && _qg.roomKind === 'trade')));
    if ((PLY.near && PLY.near.type === 'door' && PLY.near.b === b) || _isQGoal) bubble(b._door.x - cam.x, b._door.y - cam.y - 14);
  }
  /* 구역 배너 */
  if (PLY.banner) {
    const a = Math.min(1, PLY.banner.t / .35) * Math.min(1, (2.6 - PLY.banner.t) / .5);
    if (a > 0) {
      const txt = (LANG === 'en' ? PLY.banner.z.en : PLY.banner.z.name);
      ctx.save(); ctx.globalAlpha = a * .92;
      const w = Math.max(260, txt.length * 22 + 60);
      /* 1.1.6 — 상단 목표 배지(y 203~245u)와 겹치지 않게 이름표를 배지 아래로 (런던·m8 도시와 같은 규칙) */
      const bx = (CW - w) / 2, by = 252;
      const g = ctx.createLinearGradient(0, by, 0, by + 56);
      g.addColorStop(0, 'rgba(46,32,14,.92)'); g.addColorStop(1, 'rgba(14,9,3,.92)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(bx, by, w, 54, 8); ctx.fill();
      ctx.strokeStyle = '#d8b264'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
      textC(txt, CW / 2, by + 28, 26, 'rgba(255,236,190,' + a + ')', 'center', 800);
      /* 2026-12-23 — 영문판에 한글이 나오던 버그(z.sub ↔ z.en 반대)와 Z1 개발 코드 제거: 실제 구역명만 */
      textC((LANG === 'en' ? (PLY.banner.z.en + (PLY.banner.z.subEn ? ' · ' + PLY.banner.z.subEn : '')) : (PLY.banner.z.name + (PLY.banner.z.sub ? ' · ' + PLY.banner.z.sub : ''))), CW / 2, by + 68, 15, 'rgba(255,226,160,' + (a * .8) + ')', 'center', 700);
    }
  }
  ctx.restore();
  /* 화면 좌표 */
  plyHomeChip();
  plyZoneStrip();
  drawPhaseTint(ph, (p.x - cam.x) * PLY_VM.z + PLY_VM.ox, (p.y - cam.y) * PLY_VM.z + PLY_VM.oy);
  const vg = ctx.createRadialGradient(CW / 2, CH * .40, CH * .30, CW / 2, CH * .45, CH * .78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.42)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, CW, CH);
}

/* ---------------- 동작 ---------------- */
function plySetActs() {
  /* 1.1.29 (#32) — 하단 버튼 목록·순서를 모든 항구와 통일: 대화하기 · 지도 · 메뉴 + 교역소 · 출항 (버튼 = 즉시 입장) */
  setActs([
    { id: 'act', kind: 'act', label: '대화하기', svg: SVG_TALK, fn: plyInteract },
    { id: 'map', kind: 'chip', label: '지도', icon: 'chart', fn: () => openPlyMap('port') },
    { id: 'menu', kind: 'chip', label: '메뉴', icon: 'chest', fn: openMenu },
    { id: 'trade', kind: 'chip', label: T('교역소', 'Trade'), icon: 'coin', fn: () => { const b = PLY_DOORS.find(x => x.room === 'ply_trade1') || PLY_DOORS.find(x => x.room && x.room.indexOf('ply_trade') === 0); if (b) plyEnterDoor(b); else openTradeSheet('plymouth', 'buy'); } },
    { id: 'sail', kind: 'chip', label: T('출항', 'Set sail'), icon: 'compass', fn: openDepart }
  ]);
}
function plyInteract() {
  /* 2026-12-23 — 누른 그 순간의 자리에서 가장 가까운 대상을 다시 찾는다 (라벨과 실제 대상이 어긋나던 문제) */
  let n = PLY.near;
  try {
    const p = PLY.player; let bd = 124, best = null;
    for (const b of PLY_DOORS) {
      if (b._door.dir === 'left') {
        if (Math.abs(p.y - b._door.y) > 58) continue;
        const rx = p.x - b._door.x; if (rx < 2 || rx > 84) continue;
      } else if (!doorFrontHit(p.x, p.y, b._door.x, b._door.y, 58, 0, 88)) continue;
      const d = dist(p.x, p.y, b._door.x, b._door.y + 22);
      if (d < bd) { bd = d; best = { type: 'door', b: b }; }
    }
    for (const q of PLY_NPCS) { const d = dist(p.x, p.y, q.x * 48, q.y * 48); if (d < bd) { bd = d; best = { type: 'npc', n: q }; } }
    for (const sp of PLY_SPOTS) { const d = dist(p.x, p.y, sp.x * 48 + PLYZ[0].ox, sp.y * 48); if (d < 86 && d < bd) { bd = d; best = { type: 'spot', sp: sp }; } }
    if (dist(p.x, p.y, PLY_SHIP.near * 48 + PLYZ[0].ox, PLY_SHIP.nearY * 48 + 40) < 130) best = { type: 'ship' };
    if (best) { n = best; PLY.near = best; }
  } catch (e) { }
  if (!n) { toast('주변이 조용합니다 — 문 앞에서 ▲를 누르면 들어갑니다'); return; }
  if (n.type === 'door') plyEnterDoor(n.b);
  else if (n.type === 'npc') {
    const lines = n.n.lines;
    const i = Math.floor(Math.random() * lines.length);
    /* 2026-12-22 — 조선소 목수 루크: "작업장에 들어가 보겠는가?" 물음에 실제 선택지(둘러보기)를 준다 */
    if (n.n.name === '조선소 목수 루크') {
      say(n.n.name, '호크 조선소는 아직 썩 괜찮은 배만 짓습니다. 작업장 안으로 들어가 보시겠습니까?', [
        { label: T('작업장 둘러보기 (안으로 들어간다)', 'Look around the works (go inside)'), icon: 'hammer', fn: () => { closeDialog(); fadeTo(() => SCENES.ply_shipyard.enter({ ret: 'ply_shipyard' })); } },
        { label: T('그냥 둔다', 'Not now'), icon: null, fn: closeDialog }
      ]);
      return;
    }
    say(n.n.name, lines[i], [{ label: '닫기', icon: null, fn: closeDialog }]);
  } else if (n.type === 'ship') openDepart();
  else if (n.type === 'spot') {
    const s = n.sp, lines = s.lines || [];
    say(s.name, lines[Math.floor(Math.random() * lines.length)], [{ label: '닫기', icon: null, fn: closeDialog }]);
  }
}
function plyEnterDoor(b) {
  if (PLY.enterT && performance.now() - PLY.enterT < 800) return;
  PLY.enterT = performance.now();
  IN.up = 0;
  if (typeof sfx === 'function') sfx('door', .45);
  try { if (typeof toastClear === 'function') toastClear(); } catch (e) { }
  if (b.room) {
    const sc = SCENES[b.room];
    try {
      const R = (typeof ROOMS !== 'undefined') ? ROOMS[b.room] : null;
      if (R && R.bg && typeof window.__whenVoyageReady === 'function') { window.__whenVoyageReady([R.bg], () => { fadeTo(() => sc.enter({ ret: b.id })); }); return; }
    } catch (e) { }
    fadeTo(() => sc.enter({ ret: b.id }));
    return;
  }
  if (b.sheet) lonSheet(b.sheet);
}

SCENES.plymouth = {
  _inited: false,
  enter(opts) {
    plyInit();
    S.mode = 'plymouth';
    $('#title').classList.add('hidden');
    uiMode('port');
    $('#hud').classList.remove('slim');
    $('#autobanner').classList.remove('show');
    PLY.upGhost = !!IN.up;
    PLY.lbl = null; PLY.near = null;
    /* 2026-12-23(4차) — 실내에서 돌아오면 지난 자동 도보 상태를 끝낸다(루프 방지) */
    PLY.path = null; PLY.autoDir = null; PLY._goto = null; PLY.stallT = 0;
    const p = PLY.player;
    if (opts && opts.at) { p.x = opts.at.x; p.y = opts.at.y; }
    else { const z = PLYZ[1]; p.x = z.spawn[0]; p.y = z.spawn[1]; }
    p.dir = 'down'; p.bob = 0; p.walkT = 0; p.mv = false;
    PLY.zone = plyZoneAt(p.y);
    PLY.pan.x = 0; PLY.pan.y = 0; PLY.zoom = 1; PLY.zoomT = 1;
    plyCamUpdate();
    plySetActs();
    syncHUD();
    closeDialog();
    if (typeof bgmFor === 'function') bgmFor('port');
  },
  tick(dt) {
    if (PLY.bake && PLY.bakeSig !== plySig()) plyInit(true);
    advanceTime(dt * 1.6);
    plyZoomTick(dt);
    plyTickWalkers(dt);
    const p = PLY.player, sp = 168 * (window.__QA_SP || 1);   /* __QA_SP: 자동 QA 보행 배속 (실플레이 1) */
    /* 끼임 안전 복구 */
    if (!plyCanWalk(p.x, p.y, 17)) {
      let best = null, bd = 1e9;
      for (let r = 10; r <= 260 && !best; r += 10) {
        for (let i = 0; i < 36; i++) {
          const a = i / 36 * TAU;
          const qx = p.x + Math.cos(a) * r, qy = p.y + Math.sin(a) * r;
          if (plyCanWalk(qx, qy, 17)) {
            const dd = Math.hypot(qx - p.x, qy - p.y);
            if (dd < bd) { bd = dd; best = [qx, qy]; }
          }
        }
      }
      if (best) { p.x = best[0]; p.y = best[1]; plyCamUpdate(); }
    }
    /* 지도 핀 자동 도보 — 경로가 있으면 그쪽으로. D패드·키보드 입력이 오면 즉시 수동 복귀 */
    if (PLY.path && (IN.left || IN.right || IN.up || IN.down)) {
      PLY.path = null; PLY.autoDir = null; PLY._goto = null; PLY.stallT = 0;
    }
    let _arrived = null;
    if (PLY.path && PLY.path.length) {
      const wp = PLY.path[0];
      const vx = wp[0] - p.x, vy = wp[1] - p.y, dl = Math.hypot(vx, vy);
      if (dl < 10) {
        PLY.path.shift(); PLY.autoDir = null;
        if (!PLY.path.length) {
          PLY.path = null;
          if (PLY._goto) { _arrived = PLY._goto.done; PLY._goto = null; }
        }
      } else { PLY.autoDir = [vx / dl, vy / dl]; PLY._dl = dl; }
    }
    if (_arrived) { try { _arrived(); } catch (e) { } return; }
    const _manual = (IN.right - IN.left) || (IN.down - IN.up);
    let dx = (IN.right - IN.left), dy = (IN.down - IN.up);
    if (PLY.autoDir && !_manual) { dx = PLY.autoDir[0]; dy = PLY.autoDir[1]; }
    else if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
    const prevX = p.x, prevY = p.y;
    /* 자동 도보는 다음 경유점을 지나치지 않게 한 걸음 폭을 남은 거리로 제한 (m8cTickWalk 와 같음) */
    const _dt = (PLY.autoDir && !_manual && PLY._dl != null) ? Math.min(dt, PLY._dl / Math.max(1, sp)) : dt;
    const nx = p.x + dx * sp * _dt, ny = p.y + dy * sp * _dt;
    if (PLY.autoDir && !_manual) {
      /* 2026-12-19 — 자동 도보는 44_m8_city.js 처럼 NPC 몸통에 막히지 않는다(길 위 행인에 끼어 멈추던 문제) */
      if (plyCanWalk(nx, p.y, 17)) p.x = nx;
      if (plyCanWalk(p.x, ny, 17)) p.y = ny;
    } else {
      if (plyWalkP(nx, p.y)) p.x = nx;
      if (plyWalkP(p.x, ny)) p.y = ny;
    }
    p.mv = false;
    if (Math.abs(p.x - prevX) + Math.abs(p.y - prevY) > 0.2 && (dx || dy)) {
      p.walkT += dt * 9;
      p.bob = Math.abs(Math.sin(p.walkT)) * -1.6;
      if (Math.abs(dx) > Math.abs(dy)) p.dir = dx > 0 ? 'right' : 'left';
      else p.dir = dy > 0 ? 'down' : 'up';
      p.mv = true;
      if (typeof stepSfx === 'function') stepSfx();
      if (Math.random() < dt * 5) PLY.parts.push({ x: p.x + rnd(-8, 8), y: p.y, t: 0, life: .55 });
    } else { p.bob *= 0.9; p.walkT = 0; }
    if (PLY.path) {
      if (Math.abs(p.x - (PLY.stallX || 0)) + Math.abs(p.y - (PLY.stallY || 0)) > 4) {
        PLY.stallX = p.x; PLY.stallY = p.y; PLY.stallT = 0;
      } else {
        PLY.stallT = (PLY.stallT || 0) + dt;
        if (PLY.stallT > 0.9) {
          /* 2026-12-23 — 막히면(NPC 등) 현재 자리에서 경로를 다시 찾아 우회한다 */
          const g = PLY._goto;
          if (g && g.tx != null && (g.retry || 0) < 4) {
            g.retry = (g.retry || 0) + 1;
            const np = plyPathFind(g.tx, g.ty);
            if (np && np.length) {
              PLY.path = np; PLY.autoDir = null; PLY.stallT = 0; PLY.stallX = p.x; PLY.stallY = p.y;
              return;
            }
          }
          PLY.path = null; PLY.autoDir = null; PLY._goto = null; PLY.stallT = 0;
          toast(T('길이 막혀 자동 이동을 멈췄습니다 — 조타륜·방향키로 직접 걸어가세요', 'The way is blocked — auto-walk stopped. Walk the rest with the D-pad.'), 2400);
        }
      }
    }
    for (const q of PLY.parts) q.t += dt;
    PLY.parts = PLY.parts.filter(q => q.t < q.life);
    if (PLY.pan && (PLY.pan.x || PLY.pan.y) && (dx || dy)) {
      PLY.pan.x *= .62; PLY.pan.y *= .62;
      if (Math.abs(PLY.pan.x) < 1.5 && Math.abs(PLY.pan.y) < 1.5) { PLY.pan.x = 0; PLY.pan.y = 0; }
    }
    plyCamUpdate();
    const z = plyZoneAt(p.y);
    if (z !== PLY.zone) { PLY.zone = z; PLY.banner = { z: z, t: 0 }; }
    if (PLY.banner) { PLY.banner.t += dt; if (PLY.banner.t > 2.6) PLY.banner = null; }
    /* 근접 대상 */
    /* 1.1.29 Phase1.5 (#5 잔여) — 근접 반경 확대(104 → 124 · 문 좌우 58 · 정면 0..88): 런던·구 항구와 같은 기준 */
    let best = null, bd = 124;
    for (const b of PLY_DOORS) {
      if (b._door.dir === 'left') {
        /* 왼쪽으로 들어가는 문 — 문 오른쪽(복도 쪽)에 서 있어야 잡힌다 */
        if (Math.abs(p.y - b._door.y) > 58) continue;
        const rx = p.x - b._door.x;
        if (rx < 2 || rx > 84) continue;
      } else if (!doorFrontHit(p.x, p.y, b._door.x, b._door.y, 58, 0, 88)) continue;
      const d = dist(p.x, p.y, b._door.x, b._door.y + 22);
      if (d < bd) { bd = d; best = { type: 'door', b: b }; }
    }
    for (const n of PLY_NPCS) {
      const d = dist(p.x, p.y, n.x * 48, n.y * 48);
      if (d < bd) { bd = d; best = { type: 'npc', n: n }; }
    }
    for (const s of PLY_SPOTS) {
      const d = dist(p.x, p.y, s.x * 48 + PLYZ[0].ox, s.y * 48);
      if (d < 86 && d < bd) { bd = d; best = { type: 'spot', sp: s }; }
    }
    const dsh = dist(p.x, p.y, PLY_SHIP.near * 48 + PLYZ[0].ox, PLY_SHIP.nearY * 48 + 40);
    if (dsh < 130) best = { type: 'ship' };
    PLY.near = best;
    setActDisabled('act', !best);
    const lbl = !best ? '대화하기' : (best.type === 'ship' ? '출항하기' : best.type === 'spot' ? '살펴보기' : best.type === 'door' ? '입장하기' : '대화하기');
    if (PLY.lbl !== lbl) { PLY.lbl = lbl; setActLabel('act', lbl); }
    /* 문 앞에서 ▲ → 자동 입장 */
    if (!IN.up) PLY.upGhost = false;
    if (!IN.left) PLY.leftGhost = false;
    if (best && best.type === 'door' && !PLY.path) {
      const b = best.b;
      const leftDoor = (b._door.dir === 'left');
      if (leftDoor) {
        /* 왼쪽 문 — ◀ 를 눌렀을 때만. ▲(계단 오르기)로는 절대 들어가지 않는다 */
        if (IN.left && !PLY.leftGhost) { PLY.leftGhost = true; plyEnterDoor(b); return; }
      } else if (IN.up && !PLY.upGhost) {
        PLY.upGhost = true;
        if (doorFrontHit(p.x, p.y, b._door.x, b._door.y, 34, 0, 30)) { plyEnterDoor(b); return; }
      }
    }
  },
  draw() { plyDraw(); }
};

/* =========================================================================
   플리머스 전용 실내 4곳 — 720×960 아트 1:1, dy 215 규약
   ========================================================================= */
const PLY_ROOMS = {
  ply_admiralty: {
    name: '왕실 해군 본부', en: 'Royal Navy Board',
    walk: [[35, 395, 690, 795], [270, 790, 460, 870]],
    solid: [[0, 0, 720, 250], [0, 0, 30, 870], [692, 0, 28, 870], [200, 268, 325, 178], [40, 120, 105, 270], [565, 230, 130, 165],
            [0, 860, 258, 100], [468, 860, 252, 100]],
    door: [270, 852, 190, 55], spawn: [360, 840], talkR: 290,
    npcs: [{ spr: 'c.npc_commissioner', x: 265, y: 262, z: 2, bob: true },
           { spr: 'c.npc_marine', x: 512, y: 798, z: 2, bob: true }],
    talks: [{ id: 'commissioner', at: [265, 500], head: [265, 178], label: '대화하기' },
            { id: 'marine', at: [512, 748], head: [512, 668], label: '이야기하기' }],
    flick: [[360, 112, 72, .28], [70, 92, 48, .15], [640, 92, 48, .15], [70, 760, 60, .18], [650, 760, 60, .18]]
  },
  ply_shipyard: {
    name: '호크 조선소 작업장', en: 'Hawk Shipyard Works',
    walk: [[35, 250, 690, 765], [222, 760, 492, 872]],
    solid: [[30, 0, 660, 302], [35, 285, 215, 120], [55, 380, 205, 235], [35, 600, 160, 158],
            [595, 240, 110, 125], [385, 355, 220, 130], [610, 385, 95, 90], [450, 480, 145, 165],
            [610, 485, 95, 80], [470, 570, 190, 155],
            [0, 0, 30, 960], [695, 0, 25, 960], [0, 870, 218, 90], [496, 870, 224, 90]],
    door: [222, 852, 268, 60], spawn: [360, 800], talkR: 280,
    npcs: [{ spr: 'c.npc_shipwright', x: 465, y: 352, z: 2, bob: true }],
    talks: [{ id: 'shipwright', at: [358, 486], head: [465, 226], label: '대화하기' }],
    flick: [[205, 104, 62, .26], [505, 560, 82, .28], [84, 700, 52, .14]]
  },
  ply_tavern: {
    name: '여관 「소금과 그물」', en: 'The Salt & Net',
    walk: [[35, 330, 685, 785], [270, 780, 460, 878]],
    solid: [[0, 0, 720, 120], [165, 245, 485, 80], [30, 140, 120, 195], [20, 300, 115, 175],
            [25, 495, 95, 120], [125, 345, 110, 140], [110, 575, 155, 150], [440, 515, 220, 220],
            [560, 270, 120, 210], [0, 0, 25, 960], [695, 0, 25, 960], [0, 880, 268, 80], [456, 880, 264, 80]],
    door: [270, 852, 190, 60], spawn: [360, 850], talkR: 300,
    npcs: [{ spr: 'c.npc_tavern_keeper', x: 350, y: 190, z: 2, bob: true }],
    talks: [{ id: 'tavern_keeper', at: [350, 392], head: [350, 150], label: '대화하기' }],
    flick: [[70, 220, 70, .22], [350, 120, 60, .16], [640, 240, 60, .18], [130, 640, 60, .22], [500, 590, 56, .22]]
  },
  ply_customs: {
    name: '플리머스 세관', en: 'Plymouth Customs House', bg: 'room.customs',
    walk: [[170, 330, 620, 872], [250, 780, 230, 92]],
    solid: [[30, 18, 200, 175], [258, 18, 145, 175], [480, 18, 95, 105], [478, 130, 205, 115], [640, 185, 80, 90],
            [38, 242, 182, 155], [32, 380, 95, 280], [38, 648, 105, 155], [448, 228, 255, 350], [585, 680, 120, 160],
            [0, 0, 20, 960], [700, 0, 20, 960], [0, 880, 270, 80], [452, 880, 268, 80]],
    door: [284, 852, 150, 60], spawn: [359, 840], talkR: 300,
    npcs: [{ spr: 'c.customs_officer', x: 250, y: 300, z: 2, bob: true }],
    talks: [{ id: 'customs', at: [300, 450], head: [250, 200], label: '통관 신고' }],
    flick: [[480, 70, 60, .2], [60, 190, 56, .16], [300, 200, 50, .14], [250, 820, 52, .16], [470, 820, 52, .16]]
  },
  ply_trade: {
    name: '교역소 · 창고', en: 'Trade House & Warehouse',
    walk: [[50, 285, 670, 790], [265, 785, 455, 872]],
    solid: [[55, 378, 260, 130], [50, 35, 110, 230], [150, 120, 140, 150], [450, 90, 120, 180],
            [560, 50, 140, 240], [55, 255, 145, 110], [50, 535, 160, 165], [45, 650, 125, 130],
            [170, 715, 60, 60], [495, 295, 155, 220], [520, 555, 130, 165], [610, 520, 90, 140],
            [515, 715, 110, 65], [0, 0, 45, 960], [670, 0, 50, 960], [0, 880, 265, 80], [450, 880, 270, 80]],
    door: [265, 852, 190, 65], spawn: [360, 840], talkR: 340,
    npcs: [{ spr: 'c.npc_trade_factor', x: 545, y: 292, z: 2, bob: true }],
    talks: [{ id: 'trade_factor', at: [468, 590], head: [545, 190], label: '대화하기' }],
    flick: [[80, 332, 60, .18], [620, 262, 56, .16], [120, 822, 56, .15], [600, 822, 56, .15]]
  }
};
for (const k in PLY_ROOMS) {
  const R = PLY_ROOMS[k];
  ROOMS[k] = {
    bg: R.bg || ('room.' + k), bgRect: [0, 0, 720, 960], map: { sx: 0, sy: 0, sc: 1, dx: 0, dy: 215 },
    walk: R.walk, solid: R.solid, door: R.door, spawn: R.spawn, talkR: R.talkR,
    npcs: R.npcs, talks: R.talks, flick: R.flick,
    exit: () => SCENES.plymouth.enter({ at: plyDoor(ROOMRET[k] || PLY_ROOM_BLD[k]) })
  };
  ROOMST[k] = { x: R.spawn[0], y: R.spawn[1], dir: 'up', ph: 0, mv: false, near: false, nearTalk: null };
  SCENES[k] = {
    enter(opts) {
      S.mode = k;
      roomEnter(k, opts && opts.ret);
      uiMode('tavern');
      $('#hud').classList.remove('slim');
      $('#autobanner').classList.remove('show');
      closeDialog();
      plyRoomActs(k);
      if (typeof bgmFor === 'function') bgmFor('port');
      if (!S.flags['ply_' + k]) {
        S.flags['ply_' + k] = 1;
        toastRoomHint(T(R.name + ' — ‘대화하기’로 안내인에게 말을 겁니다', R.en + ' — tap Talk to speak with the keeper'), 2200);
      }
    },
    tick(dt) {
      roomTick(k, dt);
      const st = ROOMST[k];
      const lbl = st.nearTalk ? (st.nearTalk.label || '대화하기') : '대화하기';
      if (SCENES[k]._lbl !== lbl) { SCENES[k]._lbl = lbl; setActLabel('act', lbl); }
    },
    draw() { roomDraw(k, performance.now() / 1000); }
  };
}
function plyRoomActs(k) {
  const list = [
    { id: 'act', kind: 'act', label: '대화하기', icon: 'compass', fn: () => plyRoomTalk(k) },
    { id: 'map', kind: 'chip', label: '지도', icon: 'chart', fn: () => openPlyMap('port') },
    { id: 'menu', kind: 'chip', label: '메뉴', icon: 'chest', fn: openMenu },
    /* 2026-12-22 — 문까지 걸어가지 않아도 되는 나가기 버튼 */
    { id: 'out', kind: 'chip', label: T('나가기', 'Leave'), icon: 'chest', brass: true, fn: () => { if (typeof indoorExitNow === 'function') indoorExitNow(); else try { ROOMS[k].exit(); } catch (e) { } } }
  ];
  if (k === 'ply_trade') {
    list.splice(1, 0, { id: 'trade', kind: 'act', label: T('교역하기', 'Trade'), icon: 'coin', fn: () => openTradeSheet('plymouth', 'buy') });
  }
  if (k === 'ply_customs') {
    list.splice(1, 0, { id: 'clear', kind: 'act', label: T('통관 신고', 'Clear cargo'), icon: 'chart', fn: plyCustomsSheet });
  }
  if (k === 'ply_shipyard') {
    list.splice(1, 0, { id: 'mod', kind: 'chip', label: T('선박 개조', 'Ship refit'), icon: 'hammer', fn: () => openShipyardMod('mod') });
    list.splice(2, 0, { id: 'look', kind: 'chip', label: T('외형 커스텀', 'Exterior look'), icon: 'compass', fn: () => openShipyardMod('look') });
  }
  setActs(list);
}
function plyRepairSheet() {
  const full = S.hull >= S.hullMax && (S.sailHp || 0) >= (S.sailMax || 200);
  const cost = (typeof m6RepairCost === 'function') ? m6RepairCost(300) : 300;
  openSheet(T('조선소 · 선체 수리', 'Shipyard · Repair'),
    shipStatusHTML() + '<div class="sep"></div><p>' + T('선체와 돛을 완전히 수리합니다. 비용 <b class="gold">' + num(cost) + ' G</b> · 소요 4시간', 'Restores hull and sails. Cost <b class="gold">' + num(cost) + ' G</b> · 4 hours') +
    (cost < 300 ? '<br><span style="font-size:calc(var(--u)*16);color:#8ee39a">' + T('조선공·작위 우대 -' + (300 - cost) + ' G', 'Shipwright/rank discount −' + (300 - cost) + ' G') + '</span>' : '') + '</p>',
    [[full ? '이미 완전합니다' : T('수리하기 (' + num(cost) + ' G)', 'Repair (' + num(cost) + ' G)'), () => {
      if (full) { toast(T('선체가 이미 온전합니다', 'The hull is already sound')); return; }
      if (S.gold < cost) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
      S.gold -= cost; S.hull = S.hullMax; S.sailHp = S.sailMax;
      advanceTime(240); syncHUD(); closeSheet(); toast(T('선체와 돛을 완전히 수리했습니다 — 선체 ' + Math.round(S.hull) + '/' + S.hullMax + ' (' + Math.round(S.hull / S.hullMax * 100) + '%)', 'Hull and sails fully repaired — hull ' + Math.round(S.hull) + '/' + S.hullMax + ' (' + Math.round(S.hull / S.hullMax * 100) + '%)'), 2400);
    }, 'primary'], [T('닫기', 'Close'), closeSheet, 'ghost']]);
}
function plySupplySheet() {
  const buy = (kind, cost, amt) => {
    const cur = kind === 'food' ? S.food : S.water;
    const lim = kind === 'food' ? foodMax() : waterMax();
    if (cur >= lim) { toast(T('이미 가득합니다', 'Already full')); return; }
    if (S.gold < cost) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
    S.gold -= cost;
    if (kind === 'food') S.food = Math.min(lim, S.food + amt); else S.water = Math.min(lim, S.water + amt);
    syncHUD(); toast(T((kind === 'food' ? '식량' : '물') + ' +' + amt + ' · ' + cost + ' G · 남은 ', (kind === 'food' ? 'Food' : 'Water') + ' +' + amt + ' · ' + cost + ' G · left ') + daysTxt(kind === 'food' ? foodDays() : waterDays()));
  };
  const fc = supplyFillCost();
  openSheet(T('교역소 · 보급', 'Trade house · Supplies'),
    '<p>' + T('식량', 'Food') + ' <b class="gold">' + ((typeof storeNum === 'function') ? storeNum(S.food) : Math.round(S.food || 0)) + ' / ' + Math.round(foodMax()) + ' · ' + daysTxt(foodDays()) + '</b></p>' +
    '<p>' + T('물', 'Water') + ' <b class="gold">' + ((typeof storeNum === 'function') ? storeNum(S.water) : Math.round(S.water || 0)) + ' / ' + Math.round(waterMax()) + ' · ' + daysTxt(waterDays()) + '</b></p><div class="sep"></div>' +
    '<p>' + T('1탭 가득 보급 — 식량·물을 한 번에 가득 채웁니다', 'One-tap resupply — fills food and water at once') + ' : <b class="gold">' + (fc ? fc + ' G' : T('이미 가득', 'full')) + '</b></p>' +
    '<p>' + T('식량 +20 : <b class="gold">' + supplyPrice(20, 0) + ' G</b><br>물 +20 : <b class="gold">' + supplyPrice(0, 20) + ' G</b>', 'Food +20: <b class="gold">' + supplyPrice(20, 0) + ' G</b><br>Water +20: <b class="gold">' + supplyPrice(0, 20) + ' G</b>') + '</p>',
    [[fc ? T('🍗 1탭 가득 보급 (' + fc + ' G)', '🍗 One-tap resupply (' + fc + ' G)') : T('이미 가득', 'Already full'), () => { if (supplyFillAll()) plySupplySheet(); }, 'primary'],
     [T('식량 보급 (' + supplyPrice(20, 0) + ' G)', 'Food (' + supplyPrice(20, 0) + ' G)'), () => buy('food', supplyPrice(20, 0), 20), 'ghost'],
     [T('물 보급 (' + supplyPrice(0, 20) + ' G)', 'Water (' + supplyPrice(0, 20) + ' G)'), () => buy('water', supplyPrice(0, 20), 20), 'ghost'],
     [T('닫기', 'Close'), closeSheet, 'ghost']]);
}
function plyRoomTalk(k) {
  const st = ROOMST[k];
  if (!st.nearTalk) { toast(T('안내인에게 가까이 가세요', 'Step closer to the keeper')); return; }
  const id = st.nearTalk.id;
  if (k === 'ply_admiralty') {
    if (id === 'marine') {
      say('왕실 해병 파수병', '해군 본부입니다. 용건이 있으면 위원님께 말을 거십시오. 문은 늘 지키고 있습니다.', [{ label: '닫기', fn: closeDialog }], '왕실 해군 본부');
      return;
    }
    say('해군 위원', '호크 선장, 플리머스 해군 본부에 온 것을 환영하네. 사략 면장과 선박 등록은 내가 맡고 있지.', [
      { label: T('현상수배 수배서 보기', 'View wanted posters'), icon: 'chart', fn: () => { closeDialog(); if (typeof openBountyBoard === 'function') openBountyBoard(); } },
      { label: '함선 5클래스 보기', icon: 'compass', fn: () => { closeDialog(); openShipDock(); } },
      { label: T('함대 편성 — 최대 ' + fleetMax() + '척', 'Fleet formation — up to ' + fleetMax()), icon: 'compass', fn: () => { closeDialog(); openFleetSheet(); } },
      { label: '함대 현황 보기', icon: 'chart', fn: () => { closeDialog(); openSheet(T('호크의 함선', 'Hawk’s ship'), shipStatusHTML() + '<div class="sep"></div><p>' + T('현재 배', 'Current ship') + ': <b class="gold">' + shipClassName(shipClassNow()) + '</b></p>', [['닫기', closeSheet, 'ghost']]); } },
      { label: T('항구 투자 — 발전도 Lv.' + trLevel('plymouth'), 'Port investment — Lv.' + trLevel('plymouth')), icon: 'coin', fn: () => { closeDialog(); openTradeSheet('plymouth', 'invest'); } },
      { label: '닫기', fn: closeDialog }
    ], T('왕실 해군 본부 · 해군 위원', 'Royal Navy Board · Navy Commissioner'));
  } else if (k === 'ply_shipyard') {
    say('조선공', '호크 조선소 작업장에 온 걸 환영하네, 선장. 새로 늑재를 올리고 있지. 배를 바꿔 타 보겠는가?', [
      { label: T('배 고르기 · 교체', 'Choose / change ship'), icon: 'compass', fn: () => { closeDialog(); openShipDock(); } },
      { label: T('함대 편성 · 매도 — 호위선 붙이기', 'Fleet formation & sell ships'), icon: 'compass', fn: () => { closeDialog(); openFleetSheet(); } },
      { label: '선체 수리 (300 G)', icon: 'hammer', fn: () => { closeDialog(); plyRepairSheet(); } },
      { label: '닫기', fn: closeDialog }
    ], '호크 조선소 · 조선공');
  } else if (k === 'ply_tavern') {
    TAVX.where = 'plymouth';
    const _wopt = (typeof wonderKeeperOpts === 'function') ? wonderKeeperOpts('plymouth', 'tavern', '주모', T('여관 「소금과 그물」 · 주모', 'The Salt & Net · keeper')) : [];
    say('주모', T('어서 오세요, 선장님. 「소금과 그물」에 오신 걸 환영합니다. 청어는 오늘 아주 싱싱하죠.',
      'Welcome, captain, to The Salt & Net. The herring is very fresh today.'), [
      { label: T('테이블에 앉는다 — 블랙잭 · 주사위', 'Sit at the table — blackjack · dice'), icon: 'dice', fn: () => { closeDialog(); tavOpen('bj', 'talk'); } },
      { label: T('소문을 듣는다', 'Ask for the news'), icon: 'chart', fn: () => { closeDialog(); tavOpen('rumor', 'talk'); } },
      { label: T('선원을 구한다', 'Look for hands'), icon: 'swords', fn: () => { closeDialog(); tavOpen('crew', 'talk'); } },
      { label: T('현상수배 수배서 보기', 'Wanted posters'), icon: 'chart', fn: () => { closeDialog(); if (typeof openBountyBoard === 'function') openBountyBoard(); } }
    ].concat(_wopt).concat([
      { label: '닫기', fn: closeDialog }
    ]), T('여관 「소금과 그물」 · 주모', 'The Salt & Net · keeper'));
  } else if (k === 'ply_customs') {
    trInit();
    say(T('세관 관리', 'Customs officer'), T('플리머스 세관입니다. 이 항구를 드나드는 화물은 모두 이 장부에 적힙니다. 통행세를 내고 도장을 받아 가십시오.', 'Plymouth Customs. Every cargo entering or leaving this harbour is entered in this ledger. Pay the duty and have your stamp.'), [
      { label: T('플리머스 시세 보기', 'Plymouth prices'), icon: 'coin', fn: () => { closeDialog(); openTradeSheet('plymouth', 'prices'); } },
      { label: T('닫기', 'Close'), fn: closeDialog }
    ], T('플리머스 세관 · 세관 관리', 'Plymouth Customs · Customs officer'));
  } else if (k === 'ply_trade') {
    trInit();
    say('교역 상관', '교역소 창고는 늘 열려 있지요. 식량과 물, 필요한 것을 챙겨 가십시오.', [
      { label: T('시세표 보기', 'Price board'), icon: 'chart', fn: () => { closeDialog(); openTradeSheet('plymouth', 'prices'); } },
      { label: T('항구 투자 — 발전도 Lv.' + trLevel('plymouth'), 'Port investment — Lv.' + trLevel('plymouth')), icon: 'chest', fn: () => { closeDialog(); openTradeSheet('plymouth', 'invest'); } },
      { label: T('보급 받기', 'Take supplies'), icon: 'meat', fn: () => { closeDialog(); plySupplySheet(); } },
      { label: T('닫기', 'Close'), fn: closeDialog }
    ], '교역소 · 교역 상관');
  }
}
/* 플리머스 세관 — 16비트 실내에서 통관·통행세 처리 */
function plyCustomsValuation() {
  trInit();
  let v = 0;
  for (const gid in S.cargo) { const c = S.cargo[gid]; if (!c || c.qty <= 0) continue; v += c.qty * trSellPrice('plymouth', gid); }
  return Math.round(v);
}
function plyCustomsContraband() {
  const out = [];
  const list = (typeof M5_CONTRABAND !== 'undefined') ? M5_CONTRABAND : ['tobacco', 'amber', 'saffron', 'silver_ingot'];
  for (const gid of list) { const c = S.cargo[gid]; if (c && c.qty > 0) out.push(gid); }
  return out;
}
function plyCustomsSheet() {
  trInit();
  const val = plyCustomsValuation();
  /* 종사 작위 — 통행세 절반(최소액도 함께 준다) */
  const cf = (typeof m6CustomsFactor === 'function') ? m6CustomsFactor() : 1;
  /* 2026-12-25(11차) — 화물이 없으면 통행세 0 G(예전에는 빈 배에도 최소액 30 G 를 받았다) */
  const fee = val > 0 ? Math.max(Math.round(30 * cf), Math.round(val * 0.03 * cf)) : 0;
  const clear = S.customsStamp === trDayOrd();
  const cont = plyCustomsContraband();
  const contTxt = cont.length
    ? T('밀수품 ' + cont.map(gid => trGoodName(trGood(gid))).join(' · ') + josaKo(cont[cont.length - 1] ? trGoodName(trGood(cont[cont.length - 1])) : '', '이') + ' 적발될 수 있습니다',
      'Contraband aboard: ' + cont.map(gid => trGoodName(trGood(gid))).join(' · '))
    : T('선고할 밀수품은 없습니다', 'Nothing to declare');
  let h = '<div class="trcard" style="display:block">' +
    '<div style="font-size:calc(var(--u)*15);line-height:1.55;color:#dbcdad">' +
      T(val > 0 ? '· 통행세 — 화물 가치의 3% <b class="gold">' + num(fee) + ' G</b> (최소 30 G)'
             : '· 화물이 없어 통행세가 <b class="gold">0 G</b> 입니다 (화물 가치의 3%, 최소 30 G)',
        val > 0 ? '· Passage duty — 3% of cargo value: <b class="gold">' + num(fee) + ' G</b> (min. 30 G)'
             : '· No cargo aboard, so no passage duty: <b class="gold">0 G</b> (3% of cargo value, min. 30 G)') + '<br>' +
      T('· 현재 화물 가치 <b class="gold">' + num(val) + ' G</b> · 적재 ' + trCargoUsed() + '/' + trCargoMax() + '칸',
        '· Manifold value <b class="gold">' + num(val) + ' G</b> · cargo ' + trCargoUsed() + '/' + trCargoMax()) +
    '</div></div>' +
    '<div class="trrumor" style="font-size:calc(var(--u)*15)">' + T('세관원의 장부 — ', 'The clerk’s ledger — ') + contTxt + '</div>' +
    '<p style="font-size:calc(var(--u)*15);color:#c3b48f">' +
      T(clear ? '오늘 도장은 이미 받았습니다. 배는 자유로이 나갈 수 있습니다.'
              : '도장을 받으면 오늘 하루 플리머스 출항이 자유롭습니다.',
        clear ? 'Today’s stamp is already in the book.' : 'A stamp clears your departure for today.') + '</p>';
  openSheet(T('세관 · 통관 신고', 'Customs — clearing the manifest'), h,
    [[clear ? T('오늘 통관 완료', 'Already cleared today') : (fee > 0 ? T('통행세 내고 도장 받기 (' + num(fee) + ' G)', 'Pay duty & get stamped (' + num(fee) + ' G)') : T('통행세 없이 도장 받기 (0 G)', 'Get stamped — no duty (0 G)')), () => {
        if (S.customsStamp === trDayOrd()) { toast(T('오늘은 이미 통관했습니다', 'Already cleared today')); return; }
        if (S.gold < fee) { toast(T('금화가 부족합니다 — ' + num(fee) + ' G 필요', 'Not enough gold — ' + num(fee) + ' G needed')); return; }
        S.gold -= fee; S.customsStamp = trDayOrd();
        syncHUD(); closeSheet();
        if (typeof sfx === 'function') sfx('coin', .35);
        toast(T('통관 완료 — 도장을 받았습니다 (' + num(fee) + ' G)', 'Cleared — stamped (' + num(fee) + ' G)'), 2200);
      }, 'primary'],
     [T('밀수품 자진 신고', 'Declare contraband'), () => {
        const c2 = plyCustomsContraband();
        if (!c2.length) { toast(T('신고할 밀수품이 없습니다', 'Nothing to declare')); return; }
        for (const gid of c2) delete S.cargo[gid];
        syncHUD(); closeSheet();
        toast(T('밀수품을 압수당했습니다 — 벌금은 면제됩니다', 'Contraband seized — no fine'), 2400);
      }, 'ghost'],
     [T('닫기', 'Close'), closeSheet, 'ghost']]);
}

const PLY_RUMORS = [
  '런던과 플리머스 사이 해협에 안개가 잦아졌대요. 해무가 끼면 앞이 잘 보이지 않으니 속도를 줄이세요.',
  '대양 한가운데에 떠다니는 나무상자가 늘었다고 해요. 건져 올리면 금화나 식량이 나온답니다.',
  '해적선 「붉은 갈고리」가 서쪽 바다를 맴돈다더군요. 항구 수역 밖으로 나가면 조심하세요.',
  '조선소에서 새 배를 시험 탑승으로 빌려준다고 해요. 전열함은 크고 묵직하지만 한 번 붙으면 강하답니다.',
  '날씨가 변덕스러워요. 맑다가도 스콜이 몰아치면 파도가 높아지죠.'
];
function plyKeeperRumor() {
  let r = null;
  if (typeof trMarketRumor === 'function' && Math.random() < 0.6) r = trMarketRumor();
  if (!r) r = PLY_RUMORS[rndi(0, PLY_RUMORS.length - 1)];
  say('주모', r, [{ label: '고맙습니다', icon: 'coin', fn: () => { closeDialog(); toast('소문을 들었습니다'); } }], '여관 「소금과 그물」 · 주모');
}
/* =========================================================================
   플리머스 1:1 항구 지도 (Z1~Z3 아트를 그대로 세로로 이은 핀 지도)
   2026-12-19 — 44_m8_city.js(도시 지도)와 같은 색 번호 핀(DOM)·범례 칩으로 정비.
   번호 핀·출항 핀을 누르면 시트를 닫고 바로 입장 / 출항 준비를 연다(다른 60개 항구와 통일).
   ========================================================================= */
const PLY_MAP = { tab: 'port', cv: null, base: null, raf: 0, sel: null, view: null, t0: 0 };
/* 지도 표시 폭(u). 핀 30u 와의 비율을 고정해 화면 폭이 달라도 핀 겹침 계산이 같다 */
const PLY_MAP_W = 520;
/* 이웃 핀과 겹치는 교역 건물 줄(2·4·6번)은 한 줄 아래로 내려 번호를 깔끔히 — 문 자리에서 핀까지 연결선을 긋는다 */
const PLY_PIN_DY = { ply_trade1: 5.4, ply_trade3: 5.4, ply_trade4: 5.4 };
/* 핀 색 — 44_m8_city.js 도시 지도(.m8cp)와 같은 계열: 교역=금 · 여관=초록 · 조선소=파랑 · 길드/관청=보라 · 세관/특수=산호 */
function plyZoneOfY(y) {
  for (const z of PLYZ) { if (y >= z.y && y < z.y + z.sh) return z; }
  return PLYZ[PLYZ.length - 1];
}
function plyQuestGoalId() {
  try {
    const q = (typeof m9QuestTarget === 'function') ? m9QuestTarget() : null;
    if (!q || q.kind !== 'room' || q.city !== 'plymouth') return null;
    const rk = q.roomKind;
    if (rk === 'shipyard') return 'ply_shipyard';
    if (rk === 'tavern') return 'ply_tavern';
    if (rk === 'trade') return 'ply_trade1';
    if (rk === 'admiralty') return 'ply_admiralty';
    if (rk === 'customs') return 'ply_customs';
  } catch (e) { }
  return null;
}
function plyPinColor(b) {
  const room = (b && (b.room || b.id)) || '';
  if (room === 'ply_shipyard' || room === 'shipyard') return '#5c9cd8';
  if (room === 'ply_tavern' || room === 'tavern' || room === 'inn') return '#6cb070';
  if (room === 'ply_admiralty' || room === 'guild' || room === 'bank') return '#b680e2';
  if (room === 'ply_customs' || room === 'customs') return '#e8685c';
  return '#e8ac3a';
}
function plyMapSailPos() { return { x: PLY_SHIP.near * 48 + PLYZ[0].ox, y: PLY_SHIP.nearY * 48 }; }
/* 문 앞에 설 자리 — plyDoor(실내 복귀 자리)가 걸어갈 수 있는 자리면 그대로, 아니면 아래로 넓혀 찾는다 */
function plyDoorStand(b) {
  const p0 = plyDoor(b.id);
  if (plyCanWalk(p0.x, p0.y, 17)) return p0;
  for (let rr = 30; rr <= 300; rr += 10) {
    for (let i = 0; i < 32; i++) {
      const ang = Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (TAU / 32);
      const x = b._door.x + Math.cos(ang) * rr, y = b._door.y + Math.sin(ang) * rr;
      if (y < b._door.y + 8) continue;
      if (plyCanWalk(x, y, 17)) return { x: x, y: y };
    }
  }
  return p0;
}
function openPlyMap(tab) {
  PLY_MAP.tab = tab || 'port';
  PLY_MAP.sel = null;
  /* 2026-12-22 — 실내에서 지도를 열면 핀 비활성 + 「나가기」 버튼 */
  const indoor = (typeof isIndoorMode === 'function') && isIndoorMode();
  const btns = [[T('닫기', 'Close'), closeSheet, 'ghost']];
  if (indoor) btns.unshift([T('🚪 나가기', '🚪 Leave'), () => { closeSheet(); if (typeof indoorExitNow === 'function') indoorExitNow(); }, 'primary']);
  openSheet(T('지도', 'Chart'), '<div id="pmapTabs" style="display:flex;gap:calc(var(--u)*8)"></div>' +
    '<div id="pmapBody2" style="margin-top:calc(var(--u)*10)"></div>',
    btns);
  /* 1.0.9 — 세계 해도 탭은 내용이 시트보다 길어져 「닫기」 버튼이 반쯤 잘리던 것: 시트 바닥 고정 바(shmod)로 */
  try { const _mb = document.getElementById('modalBody'); if (_mb) _mb.classList.add('shmod'); } catch (e) { }
  plyMapTabs();
  plyMapBody();
}
function plyMapTabs() {
  const tb = document.getElementById('pmapTabs'); if (!tb) return;
  tb.innerHTML = '';
  const mk = (id, label) => {
    const b = document.createElement('button');
    b.className = 'btn ' + (PLY_MAP.tab === id ? '' : 'ghost');
    b.style.margin = '0'; b.style.flex = '1'; b.style.width = 'auto';
    b.style.height = 'calc(var(--u)*56)'; b.style.fontSize = 'calc(var(--u)*22)';
    b.textContent = label;
    b.onclick = () => { PLY_MAP.tab = id; plyMapTabs(); plyMapBody(); };
    tb.appendChild(b);
  };
  mk('port', T('⚓ 항구 지도', '⚓ Port chart'));
  mk('sea', T('🧭 세계 해도', '🧭 World chart'));
}
function plyMapLayout() {
  const c = PLY_MAP.cv, W = c.width, H = c.height;
  const s = Math.min(W / PLYW, H / PLY_H);
  const ox = (W - PLYW * s) / 2, oy = 0;
  return { W, H, s, ox, oy, X: x => ox + (x + PLY_OFF) * s, Y: y => oy + y * s };
}
function plyMapBody() {
  const host = document.getElementById('pmapBody2'); if (!host) return;
  if (PLY_MAP.raf) { cancelAnimationFrame(PLY_MAP.raf); PLY_MAP.raf = 0; }
  if (PLY_MAP.tab === 'sea') { mountWorldChart(host); return; }
  host.innerHTML =
    '<div style="display:flex;justify-content:center">' +
    '<div class="mpwrap" id="plyMapWrap" style="width:calc(var(--u)*' + PLY_MAP_W + ');max-width:100%">' +
    '<canvas id="plymapcv" width="880" height="1170"></canvas></div></div>' +
    ((typeof isIndoorMode === 'function' && isIndoorMode()) ? '<div class="indoor-note">🏠 ' + T('실내에서는 지도 핀으로 이동할 수 없습니다 — 「나가기」로 나간 뒤 다시 고르세요. (핀은 비활성)', 'Indoors, map pins cannot walk you there — tap “Leave”, then pick a destination. (Pins disabled)') + '</div>' : '') +
    '<div class="trnote" style="text-align:center">' +
    T('플리머스 1:1 항구 지도 — 번호 핀 = 건물 문 · ⚓ = 출항 · 금빛 = 나의 위치 · 🎯 = 퀘스트 목표. 핀을 누르면 그 건물로 바로 들어갑니다.',
      'Plymouth 1:1 chart — numbered pins are doors, ⚓ sets sail, golden marker = you, 🎯 = quest goal. Tap a pin to enter at once.') + '</div>' +
    '<div id="plymapZones" style="display:flex;flex-wrap:wrap;gap:calc(var(--u)*5);margin-top:calc(var(--u)*6)"></div>' +
    '<div id="plymapInfo" style="margin-top:calc(var(--u)*2);font-size:calc(var(--u)*19);color:#e6d6b0;line-height:1.4;min-height:calc(var(--u)*44)"></div>' +
    '<div id="plymapLegend" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:calc(var(--u)*5) calc(var(--u)*6);margin-top:calc(var(--u)*6)"></div>';
  PLY_MAP.cv = document.getElementById('plymapcv');
  PLY_MAP.base = document.createElement('canvas');
  PLY_MAP.base.width = PLY_MAP.cv.width; PLY_MAP.base.height = PLY_MAP.cv.height;
  drawPlyMapBase(PLY_MAP.base.getContext('2d'));
  PLY_MAP.t0 = performance.now();
  plyMapBuildPins();
  plyMapLegend();
  plyMapInfo();
  plyMapLoop();
  /* 1.1.29 (#39) — 구역 바로 가기 버튼을 지도 안에 */
  try {
    const zb = document.getElementById('plymapZones');
    if (zb && !(typeof isIndoorMode === 'function' && isIndoorMode())) {
      zb.innerHTML = PLYZ.map(z => '<button type="button" class="trflt" data-pzjump="' + z.id + '">' + T(z.name, z.en || z.name) + '</button>').join('');
      zb.querySelectorAll('[data-pzjump]').forEach(b => { b.onclick = () => { const zid = b.getAttribute('data-pzjump'); closeSheet(); setTimeout(() => { try { plyJumpTo(zid); } catch (e) { } }, 120); }; });
    }
  } catch (e) { }
}
function drawPlyMapBase(g) {
  const L = plyMapLayout(); PLY_MAP.view = L;
  const W = L.W, H = L.H, K = W / 440;
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#0a1418'; g.fillRect(0, 0, W, H);
  g.imageSmoothingEnabled = true;
  for (const z of PLYZ) {
    const im = IMG[z.key];
    if (!im || !im.complete || !im.naturalWidth) continue;
    g.drawImage(im, 0, 0, im.naturalWidth, z.sh, L.ox, L.Y(z.y), PLYW * L.s, z.sh * L.s);
  }
  /* 구역 경계 — 황동 실선 */
  for (let i = 1; i < PLYZ.length; i++) {
    const y = Math.round(L.Y(PLYZ[i].y));
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, y - 2 * K, W, 4 * K);
    g.fillStyle = 'rgba(226,186,104,.92)'; g.fillRect(0, y - K, W, 2 * K);
  }
  /* 구역 배지 — 핀과 겹치지 않는 왼쪽 가장자리 (2026-12-23 — 실제 구역명만) */
  for (const z of PLYZ) {
    const y0 = L.Y(z.y), y1 = L.Y(z.y + z.sh);
    const y = (y0 + y1) / 2;
    const _nm = zoneShortName(z);
    g.save();
    const maxTW = 80 * K;
    let fs = 16 * K;
    g.font = '500 ' + fs + 'px "Hahmlet","Noto Serif KR",serif';
    let tw = g.measureText(_nm).width;
    if (tw > maxTW) { fs = Math.max(9 * K, fs * maxTW / tw); g.font = '500 ' + fs + 'px "Hahmlet","Noto Serif KR",serif'; tw = g.measureText(_nm).width; }
    const bw = Math.min(96 * K, Math.max(44 * K, tw + 12 * K)), bh = 24 * K;
    g.fillStyle = 'rgba(250,242,216,.97)';
    g.beginPath(); g.roundRect(6 * K, y - bh / 2, bw, bh, 5 * K); g.fill();
    g.strokeStyle = 'rgba(120,86,34,.95)'; g.lineWidth = 1.5 * K; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#160c02'; g.fillText(_nm, 6 * K + bw / 2, y + .5 * K);
    g.restore();
  }
  /* 테두리·비네팅 */
  const vg = g.createLinearGradient(0, 0, 0, H);
  vg.addColorStop(0, 'rgba(18,10,4,.45)'); vg.addColorStop(.08, 'rgba(18,10,4,0)');
  vg.addColorStop(.92, 'rgba(18,10,4,0)'); vg.addColorStop(1, 'rgba(18,10,4,.45)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(150,112,52,.85)'; g.lineWidth = 2 * K; g.strokeRect(1 * K, 1 * K, W - 2 * K, H - 2 * K);
}
/* 색 번호 핀 — 44_m8_city.js .m8cp 와 같은 원형 배지(30u·흰 테두리)를 DOM 으로 얹는다 */
function plyMapBuildPins() {
  const wrap = document.getElementById('plyMapWrap'); if (!wrap) return;
  wrap.querySelectorAll('.mppin,.mpstem').forEach(e => e.remove());
  const pct = (x, y) => ({ left: (x + PLY_OFF) / PLYW * 100, top: y / PLY_H * 100 });
  const put = (cls, left, top, html, key, onClick, col) => {
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'mppin ' + cls + ((typeof isIndoorMode === 'function' && isIndoorMode()) ? ' dis' : ''); el.dataset.key = key;
    el.style.left = left.toFixed(3) + '%'; el.style.top = top.toFixed(3) + '%';
    if (col) el.style.background = col;
    el.innerHTML = html;
    el.addEventListener('click', ev => { if (ev) { ev.preventDefault(); ev.stopPropagation(); } onClick(); });
    const on = () => { PLY_MAP.sel = key; plyMapHighlight(); plyMapInfo(key); };
    el.addEventListener('pointerenter', on);
    el.addEventListener('focus', on);
    wrap.appendChild(el);
    return el;
  };
  /* 출항 핀 — 배 앞(⚓) */
  {
    const s = plyMapSailPos(), p = pct(s.x, s.y);
    let sailGoal = false;
    try { const q = (typeof m9QuestTarget === 'function') ? m9QuestTarget() : null; sailGoal = !!(q && q.kind === 'city' && q.city === 'plymouth'); } catch (e) { }
    const sel = put((sailGoal ? 'goal ' : '') + 'sail', p.left, p.top, '⚓' + (sailGoal ? '<i style="position:absolute;left:50%;top:-90%;transform:translateX(-50%);font-style:normal;font-size:calc(var(--u)*17);line-height:1">🎯</i>' : '') + '<span class="plbl">' + T('출항', 'Sail') + '</span>', 'ship', () => plyMapGo('ship', -1));
    if (sailGoal) { sel.style.boxShadow = '0 0 0 calc(var(--u)*2.6) #ffe08a, 0 0 calc(var(--u)*12) #ffd980'; sel.style.zIndex = 3; }
  }
  const _goal = (typeof plyQuestGoalId === 'function') ? plyQuestGoalId() : null;
  PLY_DOORS.forEach((b, i) => {
    const d = pct(b._door.x, b._door.y);
    const dy = PLY_PIN_DY[b.id] || 0;
    if (dy) {
      const st = document.createElement('div');
      st.className = 'mpstem';
      st.style.left = d.left.toFixed(3) + '%'; st.style.top = d.top.toFixed(3) + '%';
      st.style.height = dy.toFixed(3) + '%';
      wrap.appendChild(st);
    }
    const el = put((b.id === _goal ? 'goal ' : '') + '', d.left, d.top + dy, String(i + 1) + (b.id === _goal ? '<i style="position:absolute;left:50%;top:-90%;transform:translateX(-50%);font-style:normal;font-size:calc(var(--u)*17);line-height:1">🎯</i>' : ''), b.id, () => plyMapGo('door', i), plyPinColor(b));
    if (b.id === _goal) { el.style.boxShadow = '0 0 0 calc(var(--u)*2.6) #ffe08a, 0 0 calc(var(--u)*12) #ffd980'; el.style.zIndex = 3; }
  });
}
function plyMapHighlight() {
  document.querySelectorAll('#plyMapWrap .mppin').forEach(el => el.classList.toggle('on', el.dataset.key === PLY_MAP.sel));
  document.querySelectorAll('#plymapLegend .mpleg').forEach(el => el.classList.toggle('on', el.dataset.key === PLY_MAP.sel));
}
function plyMapLoop() {
  const c = PLY_MAP.cv;
  if (!c || !document.body.contains(c)) { PLY_MAP.raf = 0; return; }
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  if (PLY_MAP.base) g.drawImage(PLY_MAP.base, 0, 0);
  const L = PLY_MAP.view || plyMapLayout();
  const K = L.W / 440;
  const t = (performance.now() - PLY_MAP.t0) / 1000;
  if (S.mode === 'plymouth') {
    /* 지금 보이는 화면 범위 */
    g.save();
    g.strokeStyle = 'rgba(255,226,150,.55)'; g.lineWidth = 1.2 * K; g.setLineDash([4 * K, 3 * K]);
    g.strokeRect(L.X(PLY.cam.x), L.Y(PLY.cam.y), L.s * (PLY_VM.w || CW), L.s * (PLY_VM.h || CH));
    g.restore();
    /* 현재 위치 — 금빛 마커 */
    const px = L.X(PLY.player.x), py = L.Y(PLY.player.y);
    const puls = (Math.sin(t * 3.4) + 1) / 2;
    g.save();
    g.strokeStyle = 'rgba(255,214,120,' + (.28 + puls * .45) + ')'; g.lineWidth = 2 * K;
    g.beginPath(); g.arc(px, py, (6 + puls * 7) * K, 0, TAU); g.stroke();
    g.fillStyle = '#ffd670'; g.beginPath(); g.arc(px, py, 4.6 * K, 0, TAU); g.fill();
    g.strokeStyle = '#54330a'; g.lineWidth = 1.4 * K; g.beginPath(); g.arc(px, py, 4.6 * K, 0, TAU); g.stroke();
    g.restore();
  }
  PLY_MAP.raf = requestAnimationFrame(plyMapLoop);
}
function plyMapLegend() {
  const box = document.getElementById('plymapLegend'); if (!box) return;
  box.innerHTML = '';
  const row = (key, col, num, zone, name, tag, onClick) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'mpleg' + (PLY_MAP.sel === key ? ' on' : '') + ((typeof isIndoorMode === 'function' && isIndoorMode()) ? ' dis' : ''); b.dataset.key = key;
    b.innerHTML = '<span class="mplegnum" style="background:' + col + '">' + num + '</span>' +
      '<span class="mplegz">' + zone + '</span><span class="mplegnm">' + name + '</span>' +
      (tag ? '<span class="mplegtg">' + tag + '</span>' : '');
    b.onclick = onClick;
    b.addEventListener('pointerenter', () => { PLY_MAP.sel = key; plyMapHighlight(); plyMapInfo(key); });
    box.appendChild(b);
    /* 칸이 좁아 영문 태그가 잘리면 태그만 뺀다 — 이름은 절대 잘리지 않게 */
    const tg = b.querySelector('.mplegtg'), nm = b.querySelector('.mplegnm');
    if (nm) {
      /* 한 줄에 안 들어가면 영문 태그를 먼저 떼고, 그래도 길면 두 줄로 (이름 잘림 방지) */
      if (tg && (nm.scrollWidth > nm.clientWidth || b.scrollWidth > b.clientWidth)) tg.remove();
      if (nm.scrollWidth > nm.clientWidth || b.scrollWidth > b.clientWidth) nm.classList.add('long');
    }
  };
  const _sz = plyZoneOfY(plyMapSailPos().y);
  row('ship', '#ffd670', '⚓', (LANG === 'en' ? _sz.en : _sz.name), T('출항 (배 타기)', 'Sail (board ship)'), '', () => plyMapGo('ship', -1));
  const _pg = (typeof plyQuestGoalId === 'function') ? plyQuestGoalId() : null;
  PLY_DOORS.forEach((b, i) => row(b.id, plyPinColor(b), String(i + 1), (LANG === 'en' ? b._z.en : b._z.name), (b.id === _pg ? '🎯 ' : '') + bName(b), (LANG === 'en' ? (typeof trTagClean === 'function' ? trTagClean(bName(b), b.tag || '') : (b.tag || '')) : ''), () => plyMapGo('door', i)));
}
function plyMapInfo(sel) {
  const el = document.getElementById('plymapInfo'); if (!el) return;
  if (sel === undefined) sel = PLY_MAP.sel;
  if (sel === 'ship') {
    const s = plyMapSailPos();
    const d = Math.hypot(PLY.player.x - s.x, PLY.player.y - s.y);
    el.innerHTML = '<b style="color:#ffdf9d">' + T('출항 (배 타기)', 'Sail (board ship)') + '</b>' +
      '<br>' + T('지금 자리에서 ' + Math.round(d / 48 * 4) + ' 걸음 · 누르면 바로 출항 준비를 엽니다', Math.round(d / 48 * 4) + ' steps away · tap to open departure at once');
    return;
  }
  const b = PLY_DOORS.find(x => x.id === sel);
  if (!b) {
    if (typeof isIndoorMode === 'function' && isIndoorMode()) {
      el.innerHTML = '<b style="color:#ffd980">' + T('실내입니다 — 지도로는 이동할 수 없습니다. 「나가기」를 누르거나 문으로 걸어 나가세요.', 'You are indoors — the map cannot walk you. Tap “Go outside” or walk out the door.') + '</b>';
      return;
    }
    el.innerHTML = '';
    return;
  }
  const z = b._z;
  const d = Math.hypot(PLY.player.x - b._door.x, PLY.player.y - b._door.y);
  el.innerHTML = '<b style="color:#ffdf9d">' + bName(b) + '</b>' +
    ((LANG === 'en' && (typeof trTagClean === 'function' ? trTagClean(bName(b), b.tag || '') : (b.tag || ''))) ? ' <span style="color:#8d7f5e">· ' + trTagClean(bName(b), b.tag || '') + '</span>' : '') +
    ((typeof plyQuestGoalId === 'function' && plyQuestGoalId() === b.id) ? ' <span style="color:#ffe08a">🎯</span>' : '') +
    '<br>' + (LANG === 'en' ? (z.en + (z.subEn ? ' · ' + z.subEn : '')) : (z.name + (z.sub ? ' · ' + z.sub : ''))) + ' · ' +
    T('지금 자리에서 ' + Math.round(d / 48 * 4) + ' 걸음', Math.round(d / 48 * 4) + ' steps away') +
    (S.mode === 'plymouth' ? T(' · 누르면 바로 입장합니다', ' · tap to enter at once') : '');
}
/* 핀·범례 클릭 → 시트를 닫고 바로 입장 / 출항 준비 (1.1.29 — 다른 60개 항구와 통일, 걷기 강제 없음) */
function plyMapGo(kind, i) {
  /* 2026-12-22 — 실내에서 핀을 누르면 이동하지 않고 안내를 띄운다 */
  if (S.mode !== 'plymouth') {
    const el = document.getElementById('plymapInfo');
    if (el) el.innerHTML = '<b style="color:#ffd980">' + T('실내입니다 — 지도로는 이동할 수 없습니다. 「나가기」를 누르거나 문으로 걸어 나가세요.', 'You are indoors — the map cannot walk you. Tap “Go outside” or walk out the door.') + '</b>';
    try { toast(T('실내에서는 지도로 이동할 수 없습니다 — 「나가기」를 누르세요', 'Indoors: the map cannot walk you — tap “Leave” first'), 2000); } catch (e) { }
    return;
  }
  const b = (kind === 'door') ? PLY_DOORS[i] : null;
  PLY_MAP.sel = (kind === 'ship') ? 'ship' : (b ? b.id : null);
  plyMapHighlight();
  closeSheet();
  /* 남아 있던 자동 도보 상태를 끝내고, 좌표를 문 앞/배 앞으로 바로 옮긴다 */
  PLY.path = null; PLY.autoDir = null; PLY._goto = null; PLY.stallT = 0;
  const p = PLY.player;
  if (kind === 'ship') {
    const s = plyMapSailPos();
    p.x = s.x; p.y = s.y + 24; p.dir = 'down'; p.bob = 0; p.walkT = 0; p.mv = false;
    PLY.zone = plyZoneAt(p.y);
    plyCamUpdate();
    try { toast(T('⚓ 출항 준비', 'Ready to sail'), 1300); } catch (e) { }
    if (typeof openDepart === 'function') openDepart();
  } else if (b) {
    const t = plyDoorStand(b);
    p.x = t.x; p.y = t.y; p.dir = 'up'; p.bob = 0; p.walkT = 0; p.mv = false;
    PLY.zone = plyZoneAt(p.y);
    plyCamUpdate();
    plyEnterDoor(b);
  }
}
