/* =========================================================================
   15b — 런던 5구역 전면 재구축 (v2 · 시안 concept_london_playable.png 100% 목표)
   · 회색 알약 도로 폐기 → 16비트 석조 연석 + 촘촘한 세트(setts) 포장
   · 5줄 테트리스 배치 폐기 → 3단 입체 동선
       Z1 템스 부두(수면) → [성벽 + 대계단] → Z2 상업가 → [운하 + 런던 브리지]
       → Z3 세인트 폴 원형 광장(조각 분수대) → [성벽 + 대계단] → Z4 화이트홀 테라스
       → [좁은 골목 계단] → Z5 뒷골목 · 런던탑
   · 바닥: AI 생성 16비트 세트/석판/잔디 타일 + 절차 연석·계단·난간·화단
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* ------------------------------------------------------------------ *
 * 1. 좌표계 — 3단 지형
 * ------------------------------------------------------------------ */
const V2 = {
  RIVER: 9.0,          /* 템스 수면 끝 */
  WALK: 9.60,          /* 부두 산책로 시작 */
  QROW: 19.20,         /* Z1 건물 문 앞 (부두 큰길 위쪽) */
  QLANE: 21.40,        /* Z1 큰길 끝 / 1단 성벽 시작 */
  WALL1: 22.90,        /* 1단 성벽 끝 → Z2 */
  Z2ROW: 29.20,        /* Z2 건물 문 앞 */
  CANN: 33.60,         /* 운하 북안 */
  CANW: 34.15,         /* 운하 수면 */
  CANS: 36.85,         /* 운하 남안 */
  CANE: 37.40,
  PLZ: 37.40,          /* Z3 광장 시작 */
  PX: 37.0, PY: 43.80, PR: 6.90,   /* 광장 원 */
  WALL2: 51.40,        /* 2단 성벽 → Z4 테라스 */
  TERR: 52.90,
  PAL: 61.20,          /* 궁전 문 앞 */
  WALL3: 64.00,        /* 3단 성벽 → Z5 */
  ALLEY: 65.40,
  BR0: 31.6, BR1: 40.4,   /* 런던 브리지 폭 */
  GATE0: 31.0, GATE1: 41.0, /* 큰 계단(도시문) 폭 */
};

/* 구역 경계 재정의 */
LON_ZONES.length = 0;
LON_ZONES.push(
  { id: 'Z1', name: '템스 부두 · 조선소', en: 'THAMES QUAY', y0: 9.0, y1: 21.4 },
  { id: 'Z2', name: '상업가 · 보험가', en: 'MERCHANT ROW', y0: 21.4, y1: 33.6 },
  { id: 'Z3', name: '운하 · 세인트 폴 광장', en: "LONDON BRIDGE & ST PAUL'S", y0: 33.6, y1: 51.4 },
  { id: 'Z4', name: '화이트홀 왕실 테라스', en: 'WHITEHALL TERRACE', y0: 51.4, y1: 64.0, day: true },
  { id: 'Z5', name: '뒷골목 · 런던탑', en: 'BACK ALLEYS', y0: 64.0, y1: 72 }
);

/* ------------------------------------------------------------------ *
 * 2. 건물 · 문 (좌표 전면 재배치)
 * ------------------------------------------------------------------ */
LON_BLDS.length = 0;
LON_BLDS.push(
  /* ── Z1 템스 부두 — 하역 창고 거리 ── */
  { id: 'warehouse', name: '창고', cx: 7.6, by: 19.2, spr: 'b.warehouse', room: 'trade', tag: 'CARGO' },
  { id: 'shipyard', name: '조선소', cx: 18.4, by: 18.5, spr: 'b.shipyard', room: 'shipyard', tag: 'YARD' },
  { id: 'customs', name: '세관', cx: 26.4, by: 19.5, spr: 'b.l_customs', sheet: 'customs', tag: 'CUSTOMS' },
  { id: 'cranewh', name: '템스 창고', cx: 46.5, by: 18.9, spr: 'b.warehouse', filter: 'saturate(.74) brightness(.9) sepia(.16)', noDoor: true },
  /* ── Z2 상업·금융 ── */
  { id: 'market', name: '시장', cx: 7.8, by: 29.2, spr: 'b.l_market', room: 'trade', tag: 'MARKET' },
  { id: 'guild', name: '모험가 길드', cx: 17.0, by: 28.5, spr: 'b.l_guild', room: 'temple', tag: 'GUILD' },
  { id: 'invest', name: '은행 · 투자', cx: 25.4, by: 29.5, spr: 'b.l_bank', sheet: 'invest', tag: 'BANK' },
  { id: 'insurance', name: '왕실 보험 거래소', cx: 47.6, by: 28.7, spr: 'b.l_exchange', sheet: 'insurance', tag: 'EXCHANGE' },
  { id: 'exchange', name: '환전 · 상회', cx: 57.8, by: 29.3, spr: 'b.l_goldsmith', sheet: 'exchange', counterOnly: true, tag: 'GOLDSMITH' },
  /* ── Z3 세인트 폴 ── */
  { id: 'temple', name: '세인트 폴 대성당', cx: 13.5, by: 47.4, spr: 'b.l_cathedral', sc: .85, room: 'temple', tag: "ST PAUL'S" },
  { id: 'tavern', name: '닻과 청어', cx: 24.0, by: 48.4, spr: 'b.l_tavern', room: 'tavern', tag: 'TAVERN' },
  { id: 'inn', name: '여관 「황금 사슴」', cx: 52.0, by: 47.6, spr: 'b.l_inn', sheet: 'inn', tag: 'INN' },
  { id: 'crew', name: '선원 모집소', cx: 62.0, by: 48.2, spr: 'b.l_crew', sheet: 'crew', tag: 'CREW' },
  /* ── Z4 화이트홀 테라스 ── */
  { id: 'palace', name: '화이트홀 궁전', cx: 36.0, by: 61.2, spr: 'b.l_palace', sc: .72, room: 'throne', tag: 'WHITEHALL' },
  { id: 'office', name: '왕실 사략 심사소', cx: 64.5, by: 60.6, spr: 'b.l_admiralty', sheet: 'marque', tag: 'ADMIRALTY' },
  /* ── Z5 뒷골목 ── */
  { id: 'blackmarket', name: '암시장', cx: 12.0, by: 70.2, spr: 'b.l_inn2', sc: .85, filter: 'saturate(.45) brightness(.62)', sheet: 'blackmarket', tag: 'NIGHT MARKET' },
);

/* 아래 건물(채움) — 상호작용 없음 */
LON_FILL.length = 0;
LON_FILL.push(
  /* Z1 부두 뒤편/양옆 */
  { cx: 54.0, by: 19.4, spr: 'b.l_marina', f: 'saturate(.95) brightness(.95)', sc: 1 },
  { cx: 61.5, by: 18.4, spr: 'b.l_cottage', f: 'saturate(.85) brightness(.9)', sc: 1 },
  { cx: 68.5, by: 19.1, spr: 'b.l_wharf', f: 'saturate(.9) brightness(.93)', sc: 1 },
  { cx: 1.5, by: 17.9, spr: 'b.l_smith', f: 'saturate(.8) brightness(.86) sepia(.12)', sc: 1 },
  /* Z2 동쪽 끝 · 서쪽 골목 */
  { cx: 66.4, by: 28.3, spr: 'b.l_manor', f: 'saturate(.94) brightness(.96)', sc: 1 },
  /* Z3 성당 옆 · 동쪽 끝 */
  { cx: 6.0, by: 43.5, spr: 'b.l_cottage', f: 'saturate(.9) brightness(.94)', sc: 1 },
  { cx: 5.4, by: 51.0, spr: 'b.l_home', f: 'saturate(.88) brightness(.92)', sc: 1 },
  { cx: 69.6, by: 47.0, spr: 'b.l_herb', f: 'saturate(1.02) brightness(1.0)', sc: 1 },
  /* Z5 뒷골목 빈민가 */
  { cx: 3.4, by: 69.4, spr: 'b.l_cottage', f: 'saturate(.45) brightness(.6)', sc: .95 },
  { cx: 21.6, by: 70.0, spr: 'b.l_shop', f: 'saturate(.5) brightness(.62)', sc: .9 },
  { cx: 30.4, by: 69.2, spr: 'b.l_guild2', f: 'sepia(.55) saturate(.6) brightness(.64)', sc: .85 },
);

/* 부두 잔교 */
LON_PIERS.length = 0;
LON_PIERS.push(
  { x0: 29.5, x1: 31.9, y0: 4.8, y1: 9.8, hw: 0.9, hh: 1.7 },   /* 동쪽 잔교 — 내 배가 옆에 정박 */
  { x0: 52.4, x1: 55.1, y0: 5.4, y1: 9.8, hw: 0.7, hh: 1.4 }    /* 서쪽 잔교 — 거룻배 계류 */
);
/* 내 배 — 잔교 위가 아니라 잔교 옆 파란 물 위에 정박한다 */
LON_ST.ship.x = 11.40 * LT;      /* T자 잔교 왼쪽 물 위 */
LON_ST.ship.y = 3.35 * LT;      /* 물 위에 정박 (선체가 돌 부두 위로 내려오지 않게) */

/* ------------------------------------------------------------------ *
 * 3. NPC (좌표 재배치 · 대사 유지)
 * ------------------------------------------------------------------ */
const V2_NPC_POS = [
  [0, 33.6, 11.0],   /* 부두 노동자 톰 */
  [1, 29.9, 20.6],   /* 항만 관리인 그레고리 — 세관 벽에서 떼어 도로로 */
  [2, 6.3, 32.3],    /* 시장 상인 베스 */
  [3, 19.4, 30.4],   /* 길드 서기 마일즈 */
  [4, 34.6, 39.6],   /* 부두 소년 */
  [5, 40.6, 40.4],   /* 광장 행상 */
  [6, 31.6, 62.6],   /* 근위병 */
  [7, 40.4, 62.6],   /* 근위병 */
  [8, 33.0, 53.6],   /* 근위병 (계단 위) */
  [9, 39.4, 53.6],   /* 근위병 (계단 위) */
  [10, 17.6, 68.6],  /* 골목 거지 */
  [11, 45.0, 62.8],  /* 궁정 상인 로웰 */
  [12, 33.6, 47.8],  /* 광장 귀부인 */
];
for (const [i, x, y] of V2_NPC_POS) { LON_NPCS[i].x = x; LON_NPCS[i].y = y; }
LON_NPCS[5].filter = 'hue-rotate(-40deg) saturate(1.1)';


/* ------------------------------------------------------------------ *
 * 3b. 거리 군중 — 생활감용 NPC (대화 가능 · 이동 방해 없음)
 * ------------------------------------------------------------------ */
const V2_CROWD = [
  /* Z1 부두 */
  ['docker', 25.4, 11.4, null, '하역 인부', ['짐은 다 내렸습니다. 세관 서류만 남았어요.', '이 배, 흘수선이 꽤 깊던데요?']],
  ['official', 37.8, 11.2, 'saturate(.85)', '부두 서기', ['출항 신고는 저 창구에서 합니다.', '템스 물길은 오늘 잔잔합니다.']],
  ['carpenter', 12.6, 15.8, null, '수레꾼', ['비켜 주십시오, 짐이 무겁습니다.', '이 통은 조선소로 갑니다.']],
  ['docker', 30.6, 16.4, 'hue-rotate(-25deg)', '짐꾼', ['계단이 미끄럽습니다. 조심하세요.', '부두에서 도시로 오르는 길은 저 계단뿐입니다.']],
  ['merchant', 42.0, 17.2, 'hue-rotate(20deg) saturate(1.1)', '잡화 행상', ['밧줄, 타르, 못 — 뭐든 있습니다.', '배를 띄우려면 밧줄부터 사야죠.']],
  ['docker', 57.8, 16.2, 'saturate(.8) brightness(.95)', '부두 일꾼', ['크레인 소리가 하루 종일 납니다.', '서쪽 잔교는 오늘 붐비네요.']],
  ['merchant', 10.8, 20.7, 'hue-rotate(70deg) saturate(.9)', '장 삯꾼', ['이 노점 물건은 모두 방금 들어온 겁니다.', '값은 흥정하면 됩니다.']],
  ['docker', 15.6, 20.4, 'saturate(.9) brightness(1.02)', '항구 손님', ['런던은 처음인데, 길이 어렵군요.', '이정표가 있어 다행입니다.']],
  /* Z2 상업가 */
  ['merchant', 11.4, 32.4, 'hue-rotate(40deg)', '시장 손님', ['생선이 오늘은 싸네요.', '아침 시장은 이 골목이 끝입니다.']],
  ['merchant', 14.8, 32.2, 'saturate(1.06) brightness(1.04) saturate(1.05)', '천 장수', ['모직은 플랑드르에서 왔습니다.', '비단은 아직 비쌉니다.']],
  ['docker', 22.4, 32.4, null, '짐 나르는 사내', ['은행 앞에는 짐을 두지 마시오.', '오늘 환율이 나쁩니다.']],
  ['official', 27.8, 32.2, 'saturate(.75)', '거리 서기', ['보험 문서는 저 거래소에서 다룹니다.', '장부는 거짓말을 하지 않지요.']],
  ['carpenter', 43.0, 32.4, 'saturate(.35) brightness(.68)', '후드 쓴 사내', ['…', '이 골목에서 만난 건 잊으시오.']],
  ['merchant', 50.2, 32.2, 'saturate(1.06) brightness(1.04)', '향신료 상인', ['후추 한 봉지 어떻습니까.', '동방 배가 들어오면 값이 내립니다.']],
  ['docker', 55.4, 32.4, 'hue-rotate(-30deg) saturate(.9)', '행인', ['런던 브리지 너머는 광장입니다.', '다리 위에서 보는 운하가 좋습니다.']],
  ['carpenter', 60.8, 32.2, null, '목수', ['다리 난간이 또 상했더군요.', '저 운하에 빠지면 하루가 걸립니다.']],
  ['docker', 34.2, 33.0, 'saturate(.9)', '부두 노동자', ['운하 바지선은 이쪽으로 붙습니다.', '물이 얕으니 조심하시오.']],
  ['merchant', 44.2, 33.0, 'hue-rotate(-15deg)', '어물전 주인', ['아침에 잡은 청어입니다.', '광장 시장까지 들고 가야죠.']],
  /* Z3 광장 */
  ['merchant', 30.8, 41.2, null, '광장 시민', ['이 분수는 왕이 도안했다더군요.', '아이들이 물에 손을 담그곤 합니다.']],
  ['molly', 43.4, 41.0, 'saturate(1.04) brightness(1.02)', '시장 아낙', ['사과 한 바구니 사 가세요.', '성당 미사가 끝나면 더 붐빕니다.']],
  ['merchant', 44.0, 47.4, 'saturate(1.06) brightness(1.04)', '도자기 상인', ['깨지기 쉬우니 조심해서요.', '이탈리아 도기입니다.']],
  ['official', 30.4, 46.6, 'saturate(.85) brightness(1.05)', '구경꾼', ['연극단이 온다더니 아직이네요.', '광장은 늘 사람이 많습니다.']],
  ['official', 36.6, 38.6, null, '길 안내인', ['다리만 건너면 광장입니다. 성당은 서쪽입니다.', '알현실은 남쪽 성벽 위쪽입니다.']],
  ['carpenter', 18.4, 48.8, 'saturate(.9)', '성당 목수', ['성당 지붕 보수를 맡고 있습니다.', '돔은 아직도 공사 중입니다.']],
  ['merchant', 47.2, 49.4, 'hue-rotate(30deg)', '여관 하인', ['황금 사슴 여관입니다. 방은 아직 있습니다.', '말 사료도 팝니다.']],
  ['docker', 57.2, 49.6, null, '모집소 서기', ['선원 모집은 저 안에서 합니다.', '베테랑은 몸값이 다릅니다.']],
  /* Z4 왕실 테라스 */
  ['molly', 12.4, 62.8, 'saturate(1.02) brightness(1.02)', '정원사', ['이 화단은 왕비가 아낍니다.', '장미는 담장 안쪽이 잘 자랍니다.']],
  ['official', 26.0, 63.0, 'hue-rotate(-20deg)', '궁정 하인', ['알현은 해가 있을 때만입니다.', '복도에서는 말을 낮추시오.']],
  ['official', 62.0, 62.8, 'saturate(.8)', '심사소 서기', ['사략 면장 서류는 여기서 접수합니다.', '보증금 없이는 서류가 돌아갑니다.']],
  ['carpenter', 28.2, 63.5, 'saturate(.85)', '궁정 목수', ['융단이 젖지 않도록 조심하시오.', '계단 난간을 고치는 중입니다.']],
  /* Z5 뒷골목 */
  ['carpenter', 8.0, 67.2, 'saturate(.4) brightness(.7)', '골목 사내', ['밤이면 문이 열리지.', '낮에는 아무것도 없어.']],
  ['docker', 25.0, 68.0, 'saturate(.45) brightness(.7)', '부랑자', ['빵 한 조각 있나…', '탑 쪽은 순찰이 잦아.']],
  ['molly', 38.0, 67.2, 'saturate(.5) brightness(.68)', '노부인', ['이 골목에선 아무도 말을 안 해.', '성벽 아래로는 내려가지 마.']],
  ['merchant', 50.2, 67.4, 'saturate(.5) brightness(.7) hue-rotate(-20deg)', '암시장 상인', ['물건은 물건일 뿐이야.', '세관에 말하지 않으면 거래지.']],
  ['official', 50.4, 68.8, 'saturate(.45) brightness(.8)', '탑 경비병', ['런던탑 아래에서는 서성대지 마라.', '밤에는 문을 닫는다.']],
];
for (const [k, x, y, f, nm, lines] of V2_CROWD) {
  LON_NPCS.push({ k: k, x: x, y: y, name: nm, lines: lines, filter: f || undefined, crowd: 1 });
}

/* ------------------------------------------------------------------ *
 * 4. 소품 — 밀도 높은 배치 (좌표는 타일)
 * ------------------------------------------------------------------ */
LON_PROPS.length = 0;
LON_LAMPS.length = 0;

function vProp(k, x, y, o) {
  const p = lp(k, x, y, o);
  LON_PROPS.push(p);
  return p;
}
function vLamp(x, y) { vProp('lamp', x, y); LON_LAMPS.push([x, y]); }

/* ── Z1 템스 부두 — 짐은 창고·잔교 입구에만, 길 가운데는 비운다 ── */
/* 강변 산책로: 벤치가 강을 향해 놓인다 */
for (const x of [9.0, 22.0, 44.0, 58.0]) vProp('bench', x, 11.0, { solid: [92, 14] });
/* 가로수 */
for (const x of [15.0, 38.6, 52.0, 65.6]) vProp('tree', x, 11.3);
/* 가로등 — 강변 8기 + 큰길 4기 */
for (const x of [4.5, 13.0, 20.0, 26.0, 34.5, 43.5, 52.5, 62.0]) vLamp(x, 10.4);
for (const x of [16.4, 30.0, 42.6, 61.0]) vLamp(x, 21.0);
/* 잔교 옆 계선주 2기 (밧줄이 걸린다) */
for (const x of [33.4, 36.2]) vProp('bollard', x, 9.9, { solid: [20, 8] });
/* 하역 더미 — 창고·조선소·템스 창고 벽 앞 3곳만 */
vProp('crates', 11.6, 19.8); vProp('barrel', 12.9, 20.15);
vProp('barrel', 23.0, 20.0); vProp('crates', 24.2, 20.25);
vProp('crates', 41.8, 19.5); vProp('barrel', 43.0, 19.8);
/* 짐수레 2대 — 조선소 앞 하역, 창고 골목 */
vProp('cart', 34.4, 17.8, { solid: [84, 20] });
vProp('cart', 12.4, 17.6, { solid: [84, 20] });
/* 잔교 끝 통 하나 (막 내린 짐) */
vProp('barrel', 31.2, 6.0);
/* 부두 노점 2기 — 잔교 동쪽 · 동쪽 끝 */
vProp('stall2', 36.2, 20.8, { solid: [40, 12] });
vProp('stall', 57.6, 20.8, { solid: [36, 10] });
/* 그물 2장 — 조선소 앞 · 동쪽 끝 간판 옆 */
vProp('net', 9.8, 17.9); vProp('net', 66.6, 12.4);
vProp('signpost', 30.4, 20.2, { act: 'signpost' });
vProp('chest', 65.6, 10.6, { act: 'chest', id: 'c1' });

/* ── Z2 상업가 — 시장 노점은 시장 건물 앞에만 몰고, 큰길은 비운다 ── */
for (const x of [4.0, 7.6, 11.2]) vProp(x === 7.6 ? 'stall' : 'stall2', x, 30.9, { solid: [38, 11] });
vProp('cart', 13.9, 31.5, { solid: [84, 20] });
vProp('crates', 15.6, 32.2); vProp('barrel', 16.8, 32.4);
/* 길드 앞 화단·벤치 */
vProp('planter', 15.6, 30.2, { solid: [30, 10] }); vProp('planter', 18.4, 30.2, { solid: [30, 10] });
vProp('bench', 17.0, 31.7, { solid: [92, 14] });
/* 은행 앞 화분 2기 */
vProp('planter', 24.2, 30.4, { solid: [30, 10] }); vProp('planter', 27.0, 30.4, { solid: [30, 10] });
/* 큰길 가운데 쉼터 — 벤치 2 + 화분 + 가로수 */
vProp('bench', 33.2, 30.9, { solid: [92, 14] }); vProp('bench', 38.8, 30.9, { solid: [92, 14] });
vProp('planter', 36.0, 30.6, { solid: [30, 10] });
vProp('tree', 30.8, 26.8); vProp('tree', 41.2, 26.6);
/* 보험·환전 앞 */
vProp('stall', 44.6, 30.8, { solid: [36, 10] });
vProp('planter', 50.6, 30.4, { solid: [30, 10] });
vProp('stall2', 56.6, 30.9, { solid: [40, 12] });
vProp('crates', 59.2, 31.7); vProp('planter', 60.8, 30.4, { solid: [30, 10] });
/* 동쪽 끝 짐수레 · 통 */
vProp('cart', 64.2, 31.0, { solid: [84, 20] });
vProp('barrel', 66.8, 32.6);
/* 가로등 7기 */
for (const x of [4.6, 15.6, 28.6, 36.6, 44.6, 52.6, 68.6]) vLamp(x, 32.9);
vProp('signpost', 30.2, 32.2, { act: 'signpost' });
vProp('chest', 2.6, 30.6, { act: 'chest', id: 'c2' });

/* ── Z3 세인트 폴 원형 광장 ── */
{
  const cx = V2.PX, cy = V2.PY;
  /* 노점 4기 — 광장 둘레 사방 */
  [[-5.9, -1.9], [6.1, 0.6], [3.4, 5.0], [-4.6, 4.2]].forEach((s2, i) => {
    vProp(i % 2 ? 'stall2' : 'stall', cx + s2[0], cy + s2[1], { solid: [38, 11] });
  });
  /* 분수대를 바라보는 벤치 4기 */
  vProp('bench', cx - 6.6, cy + 1.2, { solid: [92, 14] });
  vProp('bench', cx + 6.6, cy + 1.2, { solid: [92, 14] });
  vProp('bench', cx - 3.2, cy - 6.4, { solid: [92, 14] });
  vProp('bench', cx + 3.4, cy - 6.2, { solid: [92, 14] });
  /* 광장 화분 2기 · 짐수레 1대 */
  vProp('planter', cx - 2.4, cy + 6.2, { solid: [30, 10] });
  vProp('planter', cx + 4.2, cy + 5.6, { solid: [30, 10] });
  vProp('cart', cx - 1.2, cy - 3.4, { solid: [84, 20] });
  /* 가로등 8기 · 가로수 6기 */
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + .39;
    vLamp(cx + Math.cos(a) * 7.55, cy + Math.sin(a) * 7.55);
  }
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU + .9;
    vProp('tree', cx + Math.cos(a) * 8.6, cy + Math.sin(a) * 8.6);
  }
  vProp('chest', 20.6, 39.4, { act: 'chest', id: 'c3' });
}
/* 성당 앞뜰 — 화분 2기 · 벤치 1기 · 가로수 2기 */
vProp('tree', 8.6, 49.9); vProp('tree', 18.2, 49.9);
vProp('planter', 11.6, 48.9, { solid: [30, 10] }); vProp('planter', 15.4, 48.9, { solid: [30, 10] });
vProp('bench', 13.5, 49.9, { solid: [92, 14] });
for (const x of [10.4, 16.6]) vLamp(x, 48.6);
/* 주점 앞 통·화분 / 여관 앞 화분 / 모집소 앞 짐 */
vProp('barrel', 20.8, 49.8); vProp('planter', 22.4, 49.6, { solid: [30, 10] });
vProp('crates', 26.8, 49.4);
vProp('planter', 50.0, 48.9, { solid: [30, 10] }); vProp('planter', 53.8, 48.9, { solid: [30, 10] });
vProp('crates', 57.4, 49.0); vProp('barrel', 65.0, 48.8);
for (const x of [27.4, 45.2, 56.4, 60.6, 66.6]) vLamp(x, 50.2);
/* 운하 남안 가로등 */
vProp('lamp', 28.6, 37.8); vProp('lamp', 43.4, 37.8);
LON_LAMPS.push([28.6, 37.8], [43.4, 37.8]);

/* ── Z4 화이트홀 테라스 ── */
vProp('bench', 24.0, 62.9, { solid: [92, 14] }); vProp('bench', 48.0, 62.9, { solid: [92, 14] });
vProp('cart', 31.4, 63.1, { solid: [84, 20] });
vProp('crates', 41.8, 63.2); vProp('barrel', 43.0, 63.5);
/* 정원 화단 안 가로수 (파르테르 격자에 맞춰) */
for (const x of [8.6, 20.0, 27.4, 46.0, 54.0]) vProp('tree', x, 55.4);
for (const x of [15.0, 21.4, 51.0, 57.6]) vProp('tree', x, 59.6);
for (const x of [10.0, 16.6, 23.2, 46.6, 53.2, 60.0]) vLamp(x, 62.4);
vProp('chest', 66.2, 61.7, { act: 'chest', id: 'c4' });

/* ── Z5 뒷골목 — 통은 골목 모서리 두 곳만 ── */
vProp('crates', 7.8, 66.3); vProp('barrel', 9.0, 66.6);
vProp('crates', 49.6, 68.4); vProp('barrel', 50.8, 68.7);
vProp('cart', 35.2, 67.5, { solid: [84, 20] });
vProp('barrel', 25.6, 68.2); vProp('barrel', 61.9, 68.6);
for (const x of [7.4, 16.0, 36.6, 42.0, 67.0]) vLamp(x, 66.2);
vProp('tree', 44.0, 64.7); vProp('tree', 61.9, 64.9);
vProp('chest', 32.4, 70.7, { act: 'chest', id: 'c5' });

/* ── 광장 한가운데 16비트 조각 분수대 ── */
vProp('fountain', V2.PX, V2.PY + 2.55);

/* ------------------------------------------------------------------ *
 * 4b. 야외 소품 스프라이트 — 절차 드로잉을 한 번 구워(오프스크린) y정렬 소품으로 쓴다.
 *     나무통만 수십 개 복제하지 않고, 종류마다 다른 가구로 길을 꾸민다.
 * ------------------------------------------------------------------ */
function vBakeProp(key, w, h, ax, ay, fn) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  fn(g, ax, ay);
  const im = new Image();
  im.src = c.toDataURL();
  IMG['p.' + key] = im;
  MET['p.' + key] = { w: w, h: h };
}

/* 짐수레 — 바퀴 두 개 + 판자 적재함 + 앞으로 뻗은 채 */
function vDrawCart(g, x, y) {
  g.save();
  g.fillStyle = 'rgba(0,0,0,.28)';
  g.beginPath(); g.ellipse(x, y, 50, 11, 0, 0, TAU); g.fill();
  /* 바퀴 */
  for (const wx of [x - 33, x + 33]) {
    g.fillStyle = '#2e1c0c'; g.beginPath(); g.arc(wx, y - 14, 15, 0, TAU); g.fill();
    g.fillStyle = '#6b4a2a'; g.beginPath(); g.arc(wx, y - 14, 11, 0, TAU); g.fill();
    g.fillStyle = '#3a2412';
    for (let i = 0; i < 4; i++) {
      g.save(); g.translate(wx, y - 14); g.rotate(i / 4 * Math.PI);
      g.fillRect(-11, -1.3, 22, 2.6); g.restore();
    }
    g.fillStyle = '#b08a58'; g.beginPath(); g.arc(wx, y - 14, 3, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,236,190,.20)'; g.beginPath(); g.arc(wx - 4, y - 19, 4, 0, TAU); g.fill();
  }
  /* 적재함 */
  g.fillStyle = '#2e1c0c'; g.fillRect(x - 43, y - 47, 86, 25);
  g.fillStyle = '#7d542b'; g.fillRect(x - 41, y - 45, 82, 21);
  g.fillStyle = '#6b4a2a'; g.fillRect(x - 41, y - 33, 82, 9);
  for (let i = 1; i < 4; i++) { g.fillStyle = 'rgba(46,28,12,.45)'; g.fillRect(x - 41, y - 45 + i * 5, 82, 1.4); }
  g.fillStyle = 'rgba(255,236,190,.16)'; g.fillRect(x - 41, y - 45, 82, 2);
  g.fillStyle = '#4a3016'; g.fillRect(x - 45, y - 51, 5, 29); g.fillRect(x + 40, y - 51, 5, 29);
  g.fillStyle = '#8a6238'; g.fillRect(x - 45, y - 51, 2, 29); g.fillRect(x + 40, y - 51, 2, 29);
  /* 실린 자루 */
  g.fillStyle = '#8a7448'; g.beginPath(); g.ellipse(x - 17, y - 50, 13, 8, 0, 0, TAU); g.fill();
  g.fillStyle = '#ab9563'; g.beginPath(); g.ellipse(x - 21, y - 52, 7, 4.5, 0, 0, TAU); g.fill();
  g.fillStyle = '#8a7448'; g.beginPath(); g.ellipse(x + 13, y - 51, 14, 9, 0, 0, TAU); g.fill();
  g.fillStyle = '#ab9563'; g.beginPath(); g.ellipse(x + 9, y - 53, 8, 5, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(60,40,18,.7)'; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(x - 4, y - 52); g.lineTo(x - 4, y - 46); g.stroke();
  /* 채 (앞으로 뻗은 손잡이) */
  g.fillStyle = '#4a3016'; g.fillRect(x - 19, y - 22, 5, 22); g.fillRect(x + 14, y - 22, 5, 22);
  g.fillStyle = '#8a6238'; g.fillRect(x - 19, y - 22, 2, 22); g.fillRect(x + 14, y - 22, 2, 22);
  g.restore();
}

/* 계선주 — 굵은 나무 말뚝에 밧줄 한 줄 */
function vDrawBollard(g, x, y) {
  g.save();
  g.fillStyle = 'rgba(0,0,0,.30)';
  g.beginPath(); g.ellipse(x, y, 11, 4.5, 0, 0, TAU); g.fill();
  g.fillStyle = '#2e1c0c'; g.fillRect(x - 6.5, y - 27, 13, 27);
  g.fillStyle = '#5b3a1c'; g.fillRect(x - 4.5, y - 25, 5, 24);
  g.fillStyle = 'rgba(255,228,180,.18)'; g.fillRect(x - 4.5, y - 25, 2, 24);
  g.fillStyle = '#241505'; g.fillRect(x - 7.5, y - 31, 15, 6);
  g.fillStyle = '#7d542b'; g.fillRect(x - 5.5, y - 30, 11, 3);
  g.strokeStyle = 'rgba(198,168,112,.8)'; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(x - 7, y - 19); g.quadraticCurveTo(x + 9, y - 15, x + 12, y - 2); g.stroke();
  g.restore();
}

(function vPropSprites() {
  vBakeProp('bench', 122, 56, 61, 51, (g, x, y) => lonBench(g, x, y, 1));
  vBakeProp('planter', 58, 64, 29, 60, (g, x, y) => lonPlanter(g, x, y));
  vBakeProp('cart', 118, 74, 59, 66, (g, x, y) => vDrawCart(g, x, y));
  vBakeProp('bollard', 34, 42, 17, 37, (g, x, y) => vDrawBollard(g, x, y));
})();

/* ------------------------------------------------------------------ *
 * 5. 그리기 헬퍼 (v2)
 * ------------------------------------------------------------------ */
const V2P = {
  sett: '#a89a83', settD: '#7d7263', settL: '#c2b49b',
  kerb: '#b3a68b', kerbD: '#6f6455', kerbL: '#d3c6aa',
  wall: '#8d8878', wallD: '#5d594d', wallL: '#b0ab99',
  moss: '#4b5c33', ink: 'rgba(52,40,22,',
};


/* 패턴 색 보정 캐시 — 원화 타일을 multiply/overlay로 한 번만 보정 */
const V2PAT = {};
function vPat(key, name, tint, amt, mode) {
  const ck = name;
  if (V2PAT[ck]) return V2PAT[ck];
  const im = IMG['t.' + key];
  if (!im || !im.naturalWidth) return PAT[key] || null;
  const S = im.naturalWidth;
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.drawImage(im, 0, 0, S, S);
  g.globalCompositeOperation = mode || 'multiply';
  g.globalAlpha = amt;
  g.fillStyle = tint; g.fillRect(0, 0, S, S);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const pat = ctx.createPattern(c, 'repeat');
  V2PAT[ck] = pat;
  return pat;
}

/* 패턴 채우기 — 같은 sc면 지도 전체에서 이음새 없이 이어진다 */
function vTile(g, key, x, y, w, h, sc, o) {
  o = o || {};
  const pat = V2PAT[key] || PAT[key];
  if (!pat) { g.fillStyle = o.fallback || '#8a7a5c'; g.fillRect(x, y, w, h); return; }
  sc = sc || 1;
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.scale(sc, sc);
  g.fillStyle = pat;
  g.fillRect(x / sc - 2, y / sc - 2, w / sc + 6, h / sc + 6);
  g.restore();
  if (o.tint) {
    g.save(); g.globalAlpha = o.alpha == null ? .2 : o.alpha;
    g.fillStyle = o.tint; g.fillRect(x, y, w, h); g.restore();
  }
}

/* 석조 연석 — 사각 석재를 한 칸씩 (둥근 선 없음) */
function vKerbH(g, x0, x1, y, hh, seed, lit) {
  hh = hh || 14;
  g.save();
  g.fillStyle = 'rgba(38,30,18,.34)'; g.fillRect(x0, y, x1 - x0, hh);
  let x = x0, i = 0;
  while (x < x1) {
    const w = 20 + (lh(i, seed | 0, 11) < .35 ? 10 : 0);
    const v = lh(i, 2, seed | 0);
    g.fillStyle = v < .3 ? V2P.kerbD : v < .72 ? V2P.kerb : V2P.kerbL;
    g.fillRect(x + 1, y + 1, Math.min(w, x1 - x) - 2, hh - 2);
    if (lit !== false) {
      g.fillStyle = 'rgba(255,248,228,.22)'; g.fillRect(x + 1, y + 1, Math.min(w, x1 - x) - 2, 2);
      g.fillStyle = 'rgba(40,30,16,.26)'; g.fillRect(x + 1, y + hh - 3, Math.min(w, x1 - x) - 2, 2);
    }
    x += w; i++;
  }
  g.restore();
}
function vKerbV(g, y0, y1, x, ww, seed) {
  ww = ww || 14;
  g.save();
  g.fillStyle = 'rgba(38,30,18,.34)'; g.fillRect(x, y0, ww, y1 - y0);
  let y = y0, i = 0;
  while (y < y1) {
    const h = 20 + (lh(i, seed | 0, 13) < .35 ? 10 : 0);
    const v = lh(i, 4, seed | 0);
    g.fillStyle = v < .3 ? V2P.kerbD : v < .72 ? V2P.kerb : V2P.kerbL;
    g.fillRect(x + 1, y + 1, ww - 2, Math.min(h, y1 - y) - 2);
    g.fillStyle = 'rgba(255,248,228,.18)'; g.fillRect(x + 1, y + 1, 2, Math.min(h, y1 - y) - 2);
    g.fillStyle = 'rgba(40,30,16,.24)'; g.fillRect(x + ww - 3, y + 1, 2, Math.min(h, y1 - y) - 2);
    y += h; i++;
  }
  g.restore();
}

/* 석조 옹벽(테라스) — 성벽 면 + 상단 갑석 + 아래 그늘 */
function vRetWall(g, x0, x1, y0, y1, o) {
  o = o || {};
  const h = y1 - y0;
  /* 아래(북쪽)로 드리우는 그늘 */
  const sh = g.createLinearGradient(0, y0 - 34, 0, y0 + 2);
  sh.addColorStop(0, 'rgba(20,14,6,0)');
  sh.addColorStop(1, 'rgba(20,14,6,.42)');
  g.fillStyle = sh; g.fillRect(x0, y0 - 34, x1 - x0, 36);
  /* 벽면 */
  lstone(g, x0, y0, x1 - x0, h, { base: '#948d78', light: '#b6ae97', dark: '#5f5a4a', line: '#3f3b2f' }, 58, Math.max(15, h * .48), o.seed || 3);
  /* 코스 이음 그늘 — 돌이 겹쳐 보이도록 */
  for (let yy = y0 + h * .48; yy < y1; yy += Math.max(15, h * .48)) {
    g.fillStyle = 'rgba(24,18,8,.22)'; g.fillRect(x0, yy - 1, x1 - x0, 2);
    g.fillStyle = 'rgba(255,250,232,.10)'; g.fillRect(x0, yy + 1, x1 - x0, 1.2);
  }
  vTile(g, 'stone16', x0, y0, x1 - x0, h, .34, { tint: '#6d6a5c', alpha: .18 });
  /* 이끼 · 물때 */
  for (let i = 0; i < (x1 - x0) / 22; i++) {
    const px = x0 + lh(i, 1, 5) * (x1 - x0), py = y0 + h * (0.55 + lh(i, 2, 5) * .4);
    g.fillStyle = 'rgba(70,92,48,' + (.10 + lh(i, 3, 5) * .16) + ')';
    g.beginPath(); g.ellipse(px, py, 10 + lh(i, 4, 5) * 16, 4 + lh(i, 5, 5) * 4, 0, 0, TAU); g.fill();
  }
  /* 갑석 (상단) */
  const capH = Math.max(10, h * .34);
  g.fillStyle = '#9c9483'; g.fillRect(x0, y0, x1 - x0, capH);
  for (let x = x0; x < x1; x += 44) {
    const v = lh(x | 0, 1, 7);
    g.fillStyle = v < .35 ? '#8b8474' : '#b2ab98';
    g.fillRect(x + 1, y0 + 1, 42, capH - 3);
    g.fillStyle = 'rgba(255,250,232,.26)'; g.fillRect(x + 1, y0 + 1, 42, 3);
  }
  g.fillStyle = 'rgba(0,0,0,.30)'; g.fillRect(x0, y0 + capH - 3, x1 - x0, 3);
  /* 버트레스 */
  for (let x = x0 + 60; x < x1 - 30; x += 210) {
    g.fillStyle = 'rgba(0,0,0,.26)'; g.fillRect(x + 16, y0, 18, h);
    g.fillStyle = '#9c9483'; g.fillRect(x - 2, y0 - 4, 20, h + 4);
    g.fillStyle = '#b8b19d'; g.fillRect(x - 2, y0 - 4, 20, 6);
    g.fillStyle = 'rgba(30,22,12,.30)'; g.fillRect(x + 14, y0, 4, h);
  }
  g.fillStyle = 'rgba(0,0,0,.40)'; g.fillRect(x0, y1 - 3, x1 - x0, 3);
}

/* 돌계단 — 아래(북)에서 위(남)로 오르는 계단 */
function vStairs(g, x0, x1, y0, y1, n, o) {
  o = o || {};
  const dep = (y1 - y0) / n;
  g.save();
  /* 계단 양옆 그늘 */
  g.fillStyle = 'rgba(24,18,8,.30)';
  g.fillRect(x0 - 8, y0, 8, y1 - y0);
  g.fillRect(x1, y0, 8, y1 - y0);
  for (let i = 0; i < n; i++) {
    const y = y0 + i * dep;
    const t = i / (n - 1);
    const inset = (1 - t) * 4;
    /* 디딤판 */
    const c = i % 2 ? '#c3b89e' : '#cfc4a9';
    g.fillStyle = c;
    g.fillRect(x0 + inset, y, (x1 - x0) - inset * 2, dep - 3);
    g.fillStyle = 'rgba(255,250,232,.30)';
    g.fillRect(x0 + inset, y, (x1 - x0) - inset * 2, 2.5);
    /* 챌면 (그늘) */
    g.fillStyle = 'rgba(52,42,24,.42)';
    g.fillRect(x0 + inset, y + dep - 4, (x1 - x0) - inset * 2, 4);
    /* 옆 조각 */
    g.fillStyle = 'rgba(90,80,62,.55)';
    g.fillRect(x0 + inset - 2, y, 2, dep);
    g.fillRect(x1 - inset, y, 2, dep);
  }
  /* 난간 (양옆) */
  for (const s of [0, 1]) {
    const bx = s ? x1 + 2 : x0 - 16;
    g.fillStyle = '#8b8474'; g.fillRect(bx, y0 - 2, 14, y1 - y0 + 4);
    g.fillStyle = '#b6ae9a'; g.fillRect(bx, y0 - 2, 14, 5);
    for (let y = y0 + 6; y < y1; y += 26) {
      g.fillStyle = '#a49c88'; g.fillRect(bx - 1, y, 16, 8);
      g.fillStyle = 'rgba(255,250,232,.22)'; g.fillRect(bx - 1, y, 16, 2);
    }
  }
  g.restore();
}

/* 대리석 난간 (테라스 가장자리) */
function vBalustrade(g, x0, x1, y, o) {
  o = o || {};
  const gaps = o.gaps || [];
  const segs = [];
  let cur = x0;
  for (const gp of gaps) { segs.push([cur, gp[0]]); cur = gp[1]; }
  segs.push([cur, x1]);
  for (const [a, b] of segs) {
    if (b - a < 16) continue;
    g.fillStyle = 'rgba(24,16,8,.30)'; g.fillRect(a + 4, y + 16, b - a - 8, 9);
    g.fillStyle = '#b6ae9a'; g.fillRect(a, y + 6, b - a, 8);   /* 하단 대들보 */
    g.fillStyle = 'rgba(60,50,32,.45)'; g.fillRect(a, y + 12, b - a, 3);
    for (let x = a + 4; x < b - 6; x += 17) {
      g.fillStyle = '#cdc4ae'; g.fillRect(x, y - 2, 8, 12);
      g.fillStyle = '#9c947f'; g.fillRect(x + 6, y - 2, 2, 12);
      g.fillStyle = '#e0d7bf'; g.fillRect(x, y - 2, 8, 2);
    }
    g.fillStyle = '#cfc6b0'; g.fillRect(a, y - 8, b - a, 8);   /* 상단 난간 */
    g.fillStyle = 'rgba(255,250,232,.30)'; g.fillRect(a, y - 8, b - a, 2);
    g.fillStyle = 'rgba(40,30,16,.35)'; g.fillRect(a, y - 1, b - a, 2);
    /* 기둥 */
    for (let x = a; x <= b - 12; x += 84) {
      g.fillStyle = '#c3baa4'; g.fillRect(x, y - 16, 13, 26);
      g.fillStyle = 'rgba(255,250,232,.28)'; g.fillRect(x, y - 16, 13, 3);
      g.fillStyle = 'rgba(40,30,16,.35)'; g.fillRect(x + 10, y - 16, 3, 26);
    }
  }
}

/* 옥상 연기 위치 */
function lonSmoke(t) {
  const cam = LON.cam;
  const spots = [[7.6 * LT, 13.6 * LT], [18.4 * LT, 13.4 * LT], [47 * LT, 14.0 * LT],
  [54 * LT, 14.6 * LT], [8 * LT, 23.4 * LT], [18 * LT, 23.2 * LT], [48 * LT, 23.4 * LT],
  [24 * LT, 42.6 * LT], [52 * LT, 42.4 * LT], [12 * LT, 66.6 * LT]];
  for (const s of spots) {
    const sx = s[0] - cam.x;
    if (sx < -80 || sx > CW + 80) continue;
    for (let i = 0; i < 5; i++) {
      const k = (t * .22 + i * .2) % 1;
      const y = s[1] - cam.y - 30 - k * 90;
      const x = sx + Math.sin(t * .8 + i * 1.7) * 12 + k * 14;
      ctx.save(); ctx.globalAlpha = (1 - k) * .2;
      ctx.fillStyle = '#cfd8e0';
      ctx.beginPath(); ctx.arc(x, y, 7 + k * 16, 0, TAU); ctx.fill(); ctx.restore();
    }
  }
}

/* ------------------------------------------------------------------ *
 * 6. 바닥 — 세트 포장 · 석판 · 연석
 * ------------------------------------------------------------------ */
function lonPaintGround(g) {
  const W = LON_W, H = LON_H;
  const wt = V2.RIVER * LT;

  /* ① 도시 전체 바탕 — 16비트 세트 포장 */
  if (!V2PAT.settWarm) {
    vPat('sett2', 'settWarm', '#c9a06a', .22, 'overlay');
    vPat('sett2', 'settWarm', '#b08a58', .10, 'multiply');
  }
  vTile(g, 'settWarm', 0, wt - 6, W, H + 340 - wt + 6, .55);

  /* ② 부두 산책로 — 넓은 석판 + 목재 데크 */
  vTile(g, 'flag16', 0, V2.WALK * LT, W, (12.6 - V2.WALK) * LT, .52, { tint: '#c9b795', alpha: .20 });
  vKerbH(g, 0, W, 12.6 * LT, 12, 31);
  /* 잔교 밑동 — 돌 바닥에 놓인 나무 문턱 한 단 */
  for (const pr of LON_PIERS) {
    const bx = pr.x0 * LT - 4, bw = (pr.x1 - pr.x0) * LT + 8;
    const by = (pr.y1 - 0.16) * LT;
    g.fillStyle = 'rgba(20,12,4,.34)'; g.fillRect(bx - 2, by + 8, bw + 4, 6);
    vTile(g, 'wood16', bx, by, bw, 0.16 * LT, .46, { tint: '#6b4a28', alpha: .30 });
    g.fillStyle = 'rgba(255,228,176,.14)'; g.fillRect(bx, by, bw, 2);
    g.fillStyle = 'rgba(24,14,6,.34)'; g.fillRect(bx, by + 0.16 * LT - 2, bw, 2);
  }
  /* ③ 부두 큰길 (Z1) — 건물 앞 보도 + 포장 차도 */
  vTile(g, 'flag16', 0, 18.9 * LT, W, 1.3 * LT, .55, { tint: '#d2c09c', alpha: .22 });
  vTile(g, 'settWarm', 0, 20.2 * LT, W, (V2.QLANE - 20.2) * LT, .55, { tint: '#7a6242', alpha: .16 });
  vKerbH(g, 0, W, 20.2 * LT - 2, 12, 41);
  vKerbH(g, 0, W, V2.QLANE * LT - 12, 12, 43);
  /* ④ 큰 계단 → 성문 광장 */
  vTile(g, 'flag16', V2.GATE0 * LT, V2.WALL1 * LT, (V2.GATE1 - V2.GATE0) * LT, 6.6 * LT, .55, { tint: '#d8c8a6', alpha: .16 });

  /* ⑤ Z2 상업가 — 큰길 + 골목 */
  vTile(g, 'flag16', 0, V2.WALL1 * LT, W, 1.5 * LT, .55, { tint: '#d2c09c', alpha: .16 });
  vTile(g, 'settWarm', 0, (V2.WALL1 + 1.5) * LT, W, (V2.CANN - V2.WALL1 - 1.5) * LT, .55, { tint: '#7a6242', alpha: .10 });
  vTile(g, 'flag16', 0, 28.3 * LT, W, .9 * LT, .55, { tint: '#d2c09c', alpha: .22 });
  vKerbH(g, 0, W, 28.3 * LT - 2, 12, 51);
  vKerbH(g, 0, W, V2.CANN * LT - 14, 12, 53);
  /* 시장 앞 진흙 · 지푸라기 */
  /* 진흙 얼룩 대신 마른 지푸라기만 흩어 둔다 */
  for (let i = 0; i < 200; i++) {
    const px = (2.0 + lh(i, 1, 34) * 68) * LT, py = (30.4 + lh(i, 2, 34) * 2.6) * LT;
    g.strokeStyle = 'rgba(232,208,142,.34)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(px, py); g.lineTo(px + 5, py - 3); g.stroke();
  }

  /* ⑥ 템스 강 안벽 (수면 위) */
  vTile(g, 'stone16', 0, wt - 26, W, 44, .40, { tint: '#8a95a2', alpha: .26 });
  lrect(g, 0, wt - 26, W, 3, 'rgba(255,244,214,.20)');
  lrect(g, 0, wt + 10, W, 7, 'rgba(0,0,0,.34)');
  for (let x = 0; x < W; x += 26) {
    g.fillStyle = 'rgba(28,20,10,.26)'; g.fillRect(x, wt - 20, 2, 30);
  }

  /* ⑦ 운하 (수면은 lonPaintWater에서) — 양안 석축 */
  vTile(g, 'stone16', 0, V2.CANN * LT - 8, W, 12, .40, { tint: '#8a95a2', alpha: .22 });
  vTile(g, 'stone16', 0, V2.CANS * LT - 4, W, 12, .40, { tint: '#8a95a2', alpha: .22 });
  vKerbH(g, 0, W, V2.CANN * LT - 10, 12, 61);
  vKerbH(g, 0, W, V2.CANS * LT - 2, 12, 63);

  /* ⑧ Z3 광장 — 대형 석판 + 원형 문양 */
  const plx = 0, ply = V2.PLZ * LT, plw = W, plh = (V2.WALL2 - V2.PLZ) * LT;
  vTile(g, 'settWarm', plx, ply, plw, plh, .55, { tint: '#8a7050', alpha: .10 });
  vTile(g, 'flag16', plx, ply, plw, plh, .46, { tint: '#cdbfa2', alpha: .10 });
  {
    const cx = V2.PX * LT, cy = V2.PY * LT, R = V2.PR * LT;
    g.save();
    g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
    vTile(g, 'flag16', cx - R, cy - R, R * 2, R * 2, .42, { tint: '#e2d4b4', alpha: .14 });
    /* 동심원 이음선 */
    for (const rr of [R * .34, R * .58, R * .80, R * .97]) {
      g.strokeStyle = 'rgba(92,78,54,.60)'; g.lineWidth = 3.4;
      g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke();
      g.strokeStyle = 'rgba(255,250,232,.20)'; g.lineWidth = 1.4;
      g.beginPath(); g.arc(cx, cy, rr - 2.4, 0, TAU); g.stroke();
    }
    /* 방사 이음선 */
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU;
      g.strokeStyle = 'rgba(92,78,54,.42)'; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * R * .34, cy + Math.sin(a) * R * .34);
      g.lineTo(cx + Math.cos(a) * R * .97, cy + Math.sin(a) * R * .97); g.stroke();
    }
    /* 중앙 메달리온 */
    g.beginPath(); g.arc(cx, cy, R * .34, 0, TAU);
    g.fillStyle = 'rgba(96,84,60,.16)'; g.fill();
    g.restore();
    /* 원 둘레 연석 */
    const NB = Math.round(TAU * (R + 6) / 11);
    for (let i = 0; i < NB; i++) {
      const a = i / NB * TAU;
      const px = cx + Math.cos(a) * (R + 6), py = cy + Math.sin(a) * (R + 6);
      const v = lh(i, 2, 9);
      g.fillStyle = v < .3 ? V2P.kerbD : v < .72 ? V2P.kerb : V2P.kerbL;
      g.save(); g.translate(px, py); g.rotate(a);
      g.fillRect(-6.6, -6.6, 13.4, 13.4); g.restore();
    }
    g.strokeStyle = 'rgba(40,30,16,.30)'; g.lineWidth = 4;
    g.beginPath(); g.arc(cx, cy, R + 13, 0, TAU); g.stroke();
  }
  /* 광장 앞뒤 큰길 */
  vTile(g, 'settWarm', 0, V2.CANE * LT, W, 1.4 * LT, .55, { tint: '#7a6242', alpha: .10 });

  /* ⑨ Z4 화이트홀 테라스 바닥 */
  vTile(g, 'flag16', 0, V2.TERR * LT, W, (V2.WALL3 - V2.TERR) * LT, .52, { tint: '#e2d2ae', alpha: .14 });
  vTile(g, 'flag16', 24.0 * LT, V2.PAL * LT, 24 * LT, (V2.WALL3 - V2.PAL) * LT, .48, { tint: '#f2e6c4', alpha: .26 });
  vKerbH(g, 0, W, V2.TERR * LT, 10, 71);
  vKerbH(g, 24.0 * LT, 48.0 * LT, V2.PAL * LT - 6, 10, 73);

  /* ⑩ Z5 뒷골목 — 젖은 조약돌 + 골목 가운데 흙길 */
  vTile(g, 'settWarm', 0, V2.ALLEY * LT, W, (LON_H - V2.ALLEY) * LT + 340, .55, { tint: '#3a2c1a', alpha: .44 });
  vTile(g, 'settWarm', 0, V2.ALLEY * LT, W, (LON_H - V2.ALLEY) * LT + 340, .55, { tint: '#120c05', alpha: .22 });
  /* 골목 중앙 흙길 — 조약돌 위에 얇게 깔린 흙 */
  vTile(g, 'settWarm', 3.0 * LT, 65.2 * LT, 66 * LT, 5.6 * LT, .42, { tint: '#6a5028', alpha: .30 });
  for (let i = 0; i < 220; i++) {
    const px = (3.0 + lh(i, 1, 55) * 66) * LT, py = (65.2 + lh(i, 2, 55) * 5.6) * LT;
    g.fillStyle = lh(i, 3, 55) < .55 ? 'rgba(84,64,34,.35)' : 'rgba(28,20,10,.30)';
    g.fillRect(px, py, 2.2, 1.6);
  }
  g.fillStyle = 'rgba(30,22,10,.26)';
  g.fillRect(3.0 * LT, 65.2 * LT, 66 * LT, 2);
  g.fillRect(3.0 * LT, 70.6 * LT, 66 * LT, 2);
  /* 통행 자국 — 길 가운데가 살짝 밝다 */
  const flow = g.createLinearGradient(0, 66.4 * LT, 0, 69.6 * LT);
  flow.addColorStop(0, 'rgba(255,236,196,0)');
  flow.addColorStop(.5, 'rgba(255,236,196,.07)');
  flow.addColorStop(1, 'rgba(255,236,196,0)');
  g.fillStyle = flow; g.fillRect(1.0 * LT, 66.4 * LT, 70 * LT, 3.2 * LT);

  /* ⑪ 하수도 격자 · 배수로 */
  for (const dv of [[14.6, 21.0], [33.8, 26.4], [44.6, 30.6], [56.2, 32.6], [26.2, 32.4], [62.0, 21.2], [30.0, 40.2], [44.0, 46.0]]) {
    const px = dv[0] * LT, py = dv[1] * LT;
    g.fillStyle = '#332b20'; g.fillRect(px - 13, py - 7, 26, 14);
    g.fillStyle = '#544c40'; for (let i = 0; i < 4; i++) g.fillRect(px - 10 + i * 7, py - 5, 3, 10);
  }

  /* ⑫ 건물 앞 계단 매트 */
  const apron = (r, by) => {
    const y = by * LT;
    vTile(g, 'flag16', r.x - 6, y + 2, r.w + 12, 15, .55, { tint: '#cbb992', alpha: .30 });
    g.fillStyle = 'rgba(40,30,18,.34)'; g.fillRect(r.x - 6, y + 16, r.w + 12, 3);
    g.fillStyle = 'rgba(255,250,232,.12)'; g.fillRect(r.x - 6, y + 2, r.w + 12, 2);
  };
  for (const b of LON_BLDS) apron(lonBldRect(b), b.by);
  for (const f of LON_FILL) apron(lonFillRect(f), f.by);

  /* ⑬ 왕실 융단 */
  const cx2 = 36.0 * LT;
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(cx2 - 2.2 * LT, (V2.PAL - .6) * LT, 4.4 * LT, 3.4 * LT);
  g.fillStyle = '#5c161c'; g.fillRect(cx2 - 2 * LT, (V2.PAL - .5) * LT, 4 * LT, 3.3 * LT);
  g.fillStyle = '#7d2026'; g.fillRect(cx2 - 1.85 * LT, (V2.PAL - .5) * LT, 3.7 * LT, 3.3 * LT);
  for (let y = (V2.PAL - .5) * LT; y < (V2.PAL + 2.8) * LT; y += 12) {
    g.fillStyle = 'rgba(232,200,120,.20)'; g.fillRect(cx2 - 1.7 * LT, y, 3.4 * LT, 3);
    g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(cx2 - 1.7 * LT, y + 3, 3.4 * LT, 2);
  }
  g.fillStyle = '#e0c072'; g.fillRect(cx2 - 2 * LT, (V2.PAL - .5) * LT, 3, 3.3 * LT);
  g.fillRect(cx2 + 2 * LT - 3, (V2.PAL - .5) * LT, 3, 3.3 * LT);

  /* ⑭ 얼룩 · 접지 그늘 */
  for (const b of LON_BLDS) {
    const r = lonBldRect(b);
    lshadow(g, r.x + 8, r.y + r.h + 5, r.w - 16, 20, .30);
  }
  for (const f of LON_FILL) {
    const r = lonFillRect(f);
    lshadow(g, r.x + 6, r.y + r.h + 4, r.w - 12, 17, .26);
  }
  for (let i = 0; i < 190; i++) {
    const px = lh(i, 1, 9) * W, py = wt + lh(i, 2, 9) * (H - wt);
    const rr = 40 + lh(i, 3, 9) * 130;
    const rg = g.createRadialGradient(px, py, 0, px, py, rr);
    rg.addColorStop(0, lh(i, 4, 9) < .5 ? 'rgba(20,14,8,.10)' : 'rgba(255,240,205,.05)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(px - rr, py - rr, rr * 2, rr * 2);
  }
}

/* ------------------------------------------------------------------ *
 * 7. 물 — 템스 강 · 운하
 * ------------------------------------------------------------------ */
function lonPaintWater(g) {
  const wl = V2.RIVER * LT;
  const wg = g.createLinearGradient(0, 0, 0, wl);
  wg.addColorStop(0, '#0c272b'); wg.addColorStop(.5, '#173a3d'); wg.addColorStop(1, '#081f23');
  g.fillStyle = wg; g.fillRect(0, 0, LON_W, wl);
  for (let i = 0; i < 620; i++) {
    const x = lh(i, 1, 5) * LON_W, y = 6 + lh(i, 2, 5) * (wl - 18);
    const w = 8 + lh(i, 3, 5) * 26;
    g.strokeStyle = lh(i, 4, 5) > .74 ? 'rgba(178,214,214,.26)' : 'rgba(110,160,164,.13)';
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * .5, y - 2.4, x + w, y); g.stroke();
  }
  /* 잔교 계류 고리 · 말뚝 */
  for (let x = 40; x < LON_W; x += 168) {
    g.fillStyle = '#2b2118'; g.fillRect(x, wl - 22, 14, 26);
    g.strokeStyle = '#7a6238'; g.lineWidth = 4;
    g.beginPath(); g.arc(x + 7, wl - 12, 7, 0, TAU); g.stroke();
  }
  for (const pr of LON_PIERS) lonPier(g, pr);
  lonBoat(g, 20.0 * LT, 2.6 * LT, 1);
  lonBoat(g, 47.0 * LT, 2.2 * LT, -1);

  /* ── 운하 ── */
  const cw0 = V2.CANW * LT, cw1 = V2.CANS * LT;
  const cg = g.createLinearGradient(0, cw0 - 8, 0, cw1 + 8);
  cg.addColorStop(0, '#04181b'); cg.addColorStop(.28, '#082a2c'); cg.addColorStop(.72, '#0b3234'); cg.addColorStop(1, '#041619');
  g.fillStyle = cg; g.fillRect(0, cw0 - 6, LON_W, (cw1 - cw0) + 12);
  /* 잔물결 */
  for (let i = 0; i < 420; i++) {
    const x = lh(i, 1, 15) * LON_W, y = cw0 - 2 + lh(i, 2, 15) * (cw1 - cw0 + 4);
    const w = 6 + lh(i, 3, 15) * 24;
    g.strokeStyle = lh(i, 4, 15) > .72 ? 'rgba(170,210,210,.26)' : 'rgba(96,150,152,.13)';
    g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * .5, y - 2, x + w, y); g.stroke();
  }
  /* 벽 그림자 (북안이 물에 드리우는 그늘) */
  const cs = g.createLinearGradient(0, cw0 - 4, 0, cw0 + 26);
  cs.addColorStop(0, 'rgba(4,16,24,.52)'); cs.addColorStop(1, 'rgba(4,16,24,0)');
  g.fillStyle = cs; g.fillRect(0, cw0 - 4, LON_W, 30);
  /* 남안 반사광 */
  const cr = g.createLinearGradient(0, cw1 - 22, 0, cw1);
  cr.addColorStop(0, 'rgba(190,220,230,0)'); cr.addColorStop(1, 'rgba(190,220,230,.20)');
  g.fillStyle = cr; g.fillRect(0, cw1 - 22, LON_W, 22);
  /* 양안 석축 (물속 안벽) */
  for (const [by, dir] of [[cw0 - 6, 1], [cw1 - 12, -1]]) {
    g.fillStyle = '#6d6a5c'; g.fillRect(0, by, LON_W, 18);
    for (let x = 0; x < LON_W; x += 30) {
      const v = lh(x | 0, 1, 17);
      g.fillStyle = v < .35 ? '#7c7869' : v < .72 ? '#8d8877' : '#a19b86';
      g.fillRect(x + 1, by + 1, 28, 16);
      g.fillStyle = 'rgba(255,250,232,.16)'; g.fillRect(x + 1, by + 1, 28, 2);
    }
    g.fillStyle = dir > 0 ? 'rgba(255,246,220,.24)' : 'rgba(20,14,6,.30)';
    g.fillRect(0, dir > 0 ? by : by + 16, LON_W, 2);
  }
  /* 물가 계단 2기 */
  for (const sx of [17.0, 62.0]) {
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? '#8f8776' : '#a49b88';
      g.fillRect(sx * LT - 26 + i * 3, cw0 + i * 9, 52 - i * 6, 9);
      g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(sx * LT - 26 + i * 3, cw0 + i * 9 + 7, 52 - i * 6, 2);
    }
  }
  /* 바지선 */
  lonBoat(g, 9.0 * LT, (V2.CANW + .55) * LT, 1);
  lonBoat(g, 55.0 * LT, (V2.CANW + .55) * LT, -1);
  /* 런던 브리지 */
  vBridge(g, V2.BR0 * LT, V2.BR1 * LT, V2.CANN * LT, V2.CANE * LT);
}

/* 아치 석조 런던 브리지 */
function vBridge(g, x0, x1, y0, y1) {
  const w = x1 - x0;
  /* 물속 아치 그림자 · 반사 */
  for (const side of [0, 1]) {
    for (let i = 0; i < 3; i++) {
      const yy = y0 + 34 + i * 48;
      const px = side ? x1 + 6 : x0 - 46;
      g.save();
      g.globalAlpha = .40 - i * .08;
      g.fillStyle = '#05141c';
      g.beginPath(); g.ellipse(px + 20, yy, 26, 15, 0, 0, TAU); g.fill();
      g.restore();
    }
  }
  /* 교대(양 끝) 넓은 받침 */
  g.fillStyle = '#8b8474';
  g.fillRect(x0 - 6, y0 - 10, w + 12, 12);
  g.fillRect(x0 - 6, y1 - 2, w + 12, 12);
  g.fillStyle = '#b0a994';
  g.fillRect(x0 - 6, y0 - 10, w + 12, 4);
  g.fillRect(x0 - 6, y1 + 6, w + 12, 4);
  /* 상판 */
  g.fillStyle = 'rgba(16,10,4,.36)'; g.fillRect(x0 - 2, y0 + 4, w + 4, y1 - y0);
  vTile(g, 'settWarm', x0, y0, w, y1 - y0, .70, { tint: '#8a7452', alpha: .12 });
  /* 중앙 배수로 */
  g.fillStyle = 'rgba(70,58,38,.28)'; g.fillRect(x0 + w / 2 - 5, y0, 10, y1 - y0);
  g.fillStyle = 'rgba(255,248,226,.12)'; g.fillRect(x0 + w / 2 - 7, y0, 2, y1 - y0);
  /* 난간 (동/서) — 난간주 + 상판 */
  for (const bx of [x0, x1 - 16]) {
    g.fillStyle = 'rgba(16,10,4,.40)'; g.fillRect(bx + 2, y0 - 10, 14, y1 - y0 + 20);
    g.fillStyle = '#a49c88'; g.fillRect(bx, y0 - 10, 16, y1 - y0 + 20);
    g.fillStyle = '#cdc4ae'; g.fillRect(bx, y0 - 10, 16, 6);
    g.fillStyle = 'rgba(40,30,16,.34)'; g.fillRect(bx + 13, y0 - 10, 3, y1 - y0 + 20);
    for (let y = y0 - 6; y < y1 + 8; y += 26) {
      g.fillStyle = '#d8cfb8'; g.fillRect(bx - 2, y, 20, 9);
      g.fillStyle = 'rgba(255,250,232,.30)'; g.fillRect(bx - 2, y, 20, 2);
      g.fillStyle = 'rgba(40,30,16,.30)'; g.fillRect(bx - 2, y + 7, 20, 2);
    }
    /* 난간 끝 기둥 */
    for (const yy of [y0 - 12, y1 - 4]) {
      g.fillStyle = '#bcb39d'; g.fillRect(bx - 3, yy, 22, 16);
      g.fillStyle = 'rgba(40,30,16,.35)'; g.fillRect(bx + 16, yy, 3, 16);
    }
  }
  /* 첨수교 (물길을 가르는 뾰족한 교각) */
  for (const side of [0, 1]) {
    for (const yy of [y0 + 22, y1 - 38]) {
      g.fillStyle = '#9a9280';
      g.beginPath();
      if (!side) { g.moveTo(x0 + 2, yy); g.lineTo(x0 - 18, yy + 14); g.lineTo(x0 + 2, yy + 28); }
      else { g.moveTo(x1 - 2, yy); g.lineTo(x1 + 18, yy + 14); g.lineTo(x1 - 2, yy + 28); }
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(40,30,16,.45)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = 'rgba(255,250,232,.20)';
      g.fillRect(!side ? x0 - 10 : x1, yy + 10, 10, 2);
    }
  }
}

/* ------------------------------------------------------------------ *
 * 8. 테라스 · 성벽 · 계단 (베이크에서 건물보다 먼저)
 * ------------------------------------------------------------------ */
function vTerraces(g) {
  /* 1단 성벽 — 부두 → 도시 */
  vRetWall(g, 0, V2.GATE0 * LT, V2.QLANE * LT, V2.WALL1 * LT, { seed: 3 });
  vRetWall(g, V2.GATE1 * LT, LON_W, V2.QLANE * LT, V2.WALL1 * LT, { seed: 4 });
  /* 성문 아치 (계단 위) */
  vStairs(g, V2.GATE0 * LT + 14, V2.GATE1 * LT - 14, V2.QLANE * LT + 4, V2.WALL1 * LT - 2, 6);
  g.save();
  for (const sx of [V2.GATE0 * LT - 22, V2.GATE1 * LT + 2]) {
    g.fillStyle = '#7f7869'; g.fillRect(sx, V2.QLANE * LT - 26, 20, (V2.WALL1 - V2.QLANE) * LT + 24);
    g.fillStyle = '#a29a86'; g.fillRect(sx, V2.QLANE * LT - 26, 20, 6);
    g.fillStyle = 'rgba(30,22,12,.32)'; g.fillRect(sx + 16, V2.QLANE * LT - 26, 4, (V2.WALL1 - V2.QLANE) * LT + 24);
    /* 성문 탑 */
    g.fillStyle = '#8c8577'; g.fillRect(sx - 4, V2.QLANE * LT - 44, 28, 24);
    g.fillStyle = '#b3ab97'; g.fillRect(sx - 4, V2.QLANE * LT - 44, 28, 5);
    g.fillStyle = '#5d594d'; g.fillRect(sx + 4, V2.QLANE * LT - 36, 12, 14);
  }
  g.restore();

  /* 2단 성벽 — 광장 → 왕실 테라스 */
  vRetWall(g, 0, V2.GATE0 * LT, V2.WALL2 * LT, V2.TERR * LT, { seed: 6 });
  vRetWall(g, V2.GATE1 * LT, LON_W, V2.WALL2 * LT, V2.TERR * LT, { seed: 7 });
  vStairs(g, V2.GATE0 * LT + 14, V2.GATE1 * LT - 14, V2.WALL2 * LT + 3, V2.TERR * LT - 1, 6);
  /* 계단 위 조각 기둥 */
  for (const sx of [V2.GATE0 * LT - 26, V2.GATE1 * LT + 6]) {
    g.fillStyle = '#a89f8a'; g.fillRect(sx, V2.WALL2 * LT - 30, 20, (V2.TERR - V2.WALL2) * LT + 28);
    g.fillStyle = '#c3baa4'; g.fillRect(sx, V2.WALL2 * LT - 30, 20, 6);
    g.fillStyle = 'rgba(30,22,12,.30)'; g.fillRect(sx + 16, V2.WALL2 * LT - 30, 4, (V2.TERR - V2.WALL2) * LT + 28);
  }
  /* 테라스 대리석 난간 (성벽 위) */
  vBalustrade(g, 1.0 * LT, 28.0 * LT, V2.TERR * LT + 4);
  vBalustrade(g, 44.0 * LT, LON_W - 16, V2.TERR * LT + 4);

  /* 3단 성벽 — 테라스 → 뒷골목 */
  vRetWall(g, 0, 45.0 * LT, V2.WALL3 * LT, V2.ALLEY * LT, { seed: 8 });
  vRetWall(g, 48.5 * LT, LON_W, V2.WALL3 * LT, V2.ALLEY * LT, { seed: 9 });
  vStairs(g, 45.0 * LT, 48.5 * LT, V2.WALL3 * LT + 2, V2.ALLEY * LT - 1, 4);

  /* 뒷골목 남쪽 성벽 · 런던탑 성벽 */
  vRetWall(g, 0, 52.0 * LT, 71.2 * LT, LON_H, { seed: 10 });
  vRetWall(g, 63.0 * LT, LON_W, 71.2 * LT, LON_H, { seed: 11 });
  /* 성벽 위 총안 */
  for (let x = 6; x < 52 * LT; x += 34) {
    g.fillStyle = '#8d8878'; g.fillRect(x, 71.2 * LT - 16, 20, 16);
    g.fillStyle = '#b0ab99'; g.fillRect(x, 71.2 * LT - 16, 20, 3);
  }
  for (let x = 63 * LT; x < LON_W; x += 34) {
    g.fillStyle = '#8d8878'; g.fillRect(x, 71.2 * LT - 16, 20, 16);
    g.fillStyle = '#b0ab99'; g.fillRect(x, 71.2 * LT - 16, 20, 3);
  }
}

/* ------------------------------------------------------------------ *
 * 9. 건물 페인팅
 * ------------------------------------------------------------------ */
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
        g.drawImage(c, it.r.x, it.r.y, it.r.w, it.r.h);
        LON.solid.push({ x: it.r.x + 6, y: it.r.y + 8, w: it.r.w - 12, h: it.r.h - 8 });
      }
      continue;
    }
    lonPaintSpriteBld(g, it.b, it.r);
    LON.solid.push({ x: it.r.x + 8, y: it.r.y + 10, w: it.r.w - 16, h: it.r.h - 10 });
  }
  /* 런던탑 */
  const tm = MET['b.l_tower'] || { w: 447, h: 400 };
  const tsc = .78, tw = tm.w * tsc, th = tm.h * tsc;
  const tr = LON.tower = { x: 57.6 * LT - tw / 2, y: 70.55 * LT - th, w: tw, h: th };
  const tc = lonSpr('b.l_tower', 'saturate(.16) brightness(.66) sepia(.34) contrast(.96)');
  if (tc) {
    /* 성벽 앞 접지 그늘 — 떠 보이지 않게 */
    g.save();
    g.globalAlpha = .40; g.fillStyle = '#000';
    g.beginPath(); g.ellipse(tr.x + tr.w / 2, tr.y + tr.h - 4, tr.w * .46, 20, 0, 0, TAU); g.fill();
    g.globalAlpha = .18;
    g.beginPath(); g.ellipse(tr.x + tr.w / 2, tr.y + tr.h + 8, tr.w * .52, 14, 0, 0, TAU); g.fill();
    g.restore();
    g.drawImage(tc, tr.x, tr.y, tr.w, tr.h);
  }
  LON.solid.push({ x: tr.x + 10, y: tr.y + 34, w: tr.w - 20, h: tr.h - 38 });

  /* 왕실 정원 */
  lonPaintGarden(g);
  /* 광장 장식 (분수대) */
  lonPaintDecor(g);
}


/* 잔교 — 좁은 판자 다리(양옆으로 물이 보인다) + 넓은 끝단(T자 머리) */
function vPierDeck(g, x, y, w, h, seed) {
  for (let yy = y, k = 0; yy < y + h; yy += 12, k++) {
    const v = lh(k, 3, seed);
    const col = v < .28 ? '#63401f' : v < .55 ? '#77502c' : v < .80 ? '#8a6038' : '#6d4726';
    g.fillStyle = col; g.fillRect(x, yy, w, 12);
    g.fillStyle = 'rgba(255,224,170,.18)'; g.fillRect(x, yy, w, 1.4);
    g.fillStyle = 'rgba(24,12,4,.40)'; g.fillRect(x, yy + 10.4, w, 1.6);
    if (v > .35) {
      g.fillStyle = 'rgba(52,32,14,.20)';
      g.fillRect(x + 8 + v * 22, yy + 4, Math.max(10, w - 26 - v * 18), 1.1);
    }
    for (const sx of [x + 7, x + w - 9]) {
      g.fillStyle = 'rgba(38,22,8,.60)'; g.fillRect(sx, yy + 5, 2.2, 2.2);
    }
  }
}

function lonPier(g, pr) {
  const x0 = pr.x0, x1 = pr.x1, y0 = pr.y0, y1 = pr.y1;
  const hw = pr.hw || 0, hh = pr.hh || 0;
  const px = x0 * LT, pw = (x1 - x0) * LT, py = y0 * LT, ph = (y1 - y0) * LT;
  const hpx = (x0 - hw) * LT, hpw = (pw + hw * 2 * LT), hph = hh * LT;
  g.save();
  /* 물 위 그늘 — 다리와 머리 모두 */
  g.globalAlpha = .24; g.fillStyle = '#04101c';
  g.fillRect(px + 8, py + 14, pw, ph);
  g.fillRect(hpx + 6, py + 12, hpw, hph);
  g.globalAlpha = .13;
  g.fillRect(px - 10, py + 26, pw + 20, ph - 10);
  g.fillRect(hpx - 10, py + 22, hpw + 20, hph);
  g.globalAlpha = 1;
  /* 물속 말뚝 */
  const pileRows = [];
  for (let yy = py + ph * .92; yy > py + 26; yy -= 42) pileRows.push(yy);
  for (const yy of pileRows) {
    for (const sx of [px - 9, px + pw - 1]) {
      g.fillStyle = '#241505'; g.fillRect(sx, yy, 10, 32);
      g.fillStyle = '#6a4a24'; g.fillRect(sx + 1, yy, 5, 32);
      g.fillStyle = 'rgba(150,214,240,.18)'; g.fillRect(sx, yy + 22, 10, 8);
    }
  }
  for (const yy of [py + 12, py + hph - 22]) {
    for (const sx of [hpx - 8, hpx + hpw - 2]) {
      g.fillStyle = '#241505'; g.fillRect(sx, yy, 10, 30);
      g.fillStyle = '#6a4a24'; g.fillRect(sx + 1, yy, 5, 30);
      g.fillStyle = 'rgba(150,214,240,.18)'; g.fillRect(sx, yy + 20, 10, 8);
    }
  }
  /* 데크 */
  vPierDeck(g, px, py + hph, pw, ph - hph, 21);
  vPierDeck(g, hpx, py, hpw, hph, 27);
  /* 가장자리 대들보 — 바깥 테두리만 */
  const beams = [
    [hpx - 3, py - 2, hpw + 6, 4],                 /* 머리 위쪽 */
    [hpx - 3, py - 2, 3, hph + 4],                 /* 머리 왼쪽 */
    [hpx + hpw, py - 2, 3, hph + 4],               /* 머리 오른쪽 */
    [hpx - 3, py + hph - 2, (px - hpx) + 5, 4],    /* 머리 아래 왼쪽 */
    [px + pw - 2, py + hph - 2, (hpx + hpw) - (px + pw) + 5, 4], /* 머리 아래 오른쪽 */
    [px - 3, py + hph - 2, 3, ph - hph + 4],       /* 다리 왼쪽 */
    [px + pw, py + hph - 2, 3, ph - hph + 4]       /* 다리 오른쪽 */
  ];
  g.fillStyle = '#3a2412';
  for (const b of beams) g.fillRect(b[0], b[1], b[2], b[3]);
  g.fillStyle = '#7d542b';
  for (const b of beams) g.fillRect(b[0], b[1], b[2] > b[3] ? b[2] : 1.6, b[2] > b[3] ? 1.6 : b[3]);
  /* 다리 위 말뚝 머리 */
  for (let yy = py + ph - 14; yy > py + hph + 8; yy -= 42) {
    for (const sx of [px - 7, px + pw + 1]) {
      g.fillStyle = '#2a1a0b'; g.beginPath(); g.arc(sx + 3.5, yy, 5, 0, TAU); g.fill();
      g.fillStyle = '#7d542b'; g.beginPath(); g.arc(sx + 3.5, yy - .8, 3.2, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,236,190,.28)'; g.beginPath(); g.arc(sx + 2, yy - 2, 1.3, 0, TAU); g.fill();
    }
  }
  /* 끝단 계선주 2기 */
  for (const sx of [hpx + 4, hpx + hpw - 12]) {
    g.fillStyle = '#241505'; g.fillRect(sx, py - 16, 8, 22);
    g.fillStyle = '#7d542b'; g.fillRect(sx + 1, py - 15, 3, 20);
    g.fillStyle = '#b08a58'; g.fillRect(sx - 1, py - 18, 10, 3);
  }
  /* 계선 고리 · 밧줄 */
  g.fillStyle = '#2b2118'; g.fillRect(hpx + hpw - 22, py + 12, 11, 5);
  g.strokeStyle = 'rgba(198,168,112,.8)'; g.lineWidth = 2.6;
  g.beginPath(); g.moveTo(hpx + 16, py + 20); g.quadraticCurveTo(hpx + 34, py + 40, hpx + 18, py + 62); g.stroke();
  /* 육지 접합부 그늘 */
  g.fillStyle = 'rgba(20,12,4,.34)'; g.fillRect(px - 5, py + ph - 4, pw + 10, 5);
  g.restore();
}

/* 깃발 — 성문 · 궁전 · 광장 */
function lonFlags(t) {
  const cam = LON.cam;
  const spots = [[30.0 * LT, 21.2 * LT], [42.0 * LT, 21.2 * LT], [30.0 * LT, 51.2 * LT],
  [42.0 * LT, 51.2 * LT], [29.0 * LT, 62.0 * LT], [43.0 * LT, 62.0 * LT], [29.6 * LT, 54.6 * LT], [42.4 * LT, 54.6 * LT]];
  for (const s of spots) {
    const sx = s[0] - cam.x, sy = s[1] - cam.y;
    if (sx < -60 || sx > CW + 60 || sy < -110 || sy > CH + 80) continue;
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

/* 왕실 화단 · 잔디 · 산책로 */
function vHedge(g, hx, hy, hw, hh) {
  g.fillStyle = 'rgba(12,20,8,.34)'; g.fillRect(hx + 3, hy + hh - 4, hw, 6);
  for (let y = hy; y < hy + hh; y += 7) {
    for (let x = hx; x < hx + hw; x += 7) {
      const v = lh(x | 0, y | 0, 3);
      g.fillStyle = v < .3 ? '#24401b' : v < .62 ? '#33531f' : v < .86 ? '#3f6327' : '#4b7030';
      g.fillRect(x, y, 6.4, 6.4);
    }
  }
  g.fillStyle = 'rgba(160,200,120,.16)'; g.fillRect(hx, hy, hw, 1.6);
  g.fillStyle = 'rgba(8,14,6,.22)'; g.fillRect(hx, hy + hh - 2, hw, 2);
}

function lonPaintGarden(g) {
  const beds = [
    { x: 2.2, y: 54.0, w: 24.2, h: 7.2 },
    { x: 44.4, y: 54.0, w: 14.4, h: 7.2 },
  ];
  /* 화단은 회양목 테두리로 막혀 있다 — 걸어 들어갈 수 없다 */
  for (const bd of beds) {
    LON.solid.push({ x: (bd.x - 0.35) * LT, y: (bd.y - 0.2) * LT, w: (bd.w + 0.7) * LT, h: (bd.h + 0.4) * LT });
  }
  for (const bd of beds) {
    const x0 = bd.x * LT, y0 = bd.y * LT, w = bd.w * LT, h = bd.h * LT;
    /* 잔디 — 16비트 잔디 타일 */
    vTile(g, 'lawn16', x0, y0, w, h, .52, { tint: '#6d9440', alpha: .30 });
    vTile(g, 'lawn16', x0, y0, w, h, 1.20, { tint: '#132608', alpha: .07 });
    /* 바깥 석조 테두리 */
    g.fillStyle = 'rgba(40,30,16,.34)'; g.fillRect(x0 - 6, y0 - 8, w + 12, h + 16);
    g.fillStyle = '#b3a68b'; g.fillRect(x0 - 6, y0 - 8, w + 12, 8);
    g.fillStyle = '#d3c6aa'; g.fillRect(x0 - 6, y0 - 8, w + 12, 2.4);
    g.fillStyle = '#9c9179'; g.fillRect(x0 - 6, y0 + h, w + 12, 8);
    for (let x = x0 - 6; x < x0 + w + 6; x += 26) {
      g.fillStyle = 'rgba(52,40,22,.22)'; g.fillRect(x, y0 - 8, 2, 8);
      g.fillRect(x, y0 + h, 2, 8);
    }
    /* 산책로 — 십자 */
    const path = (px, py, pw, ph) => {
      vTile(g, 'gravel16', px, py, pw, ph, .58, { tint: '#e0cfa6', alpha: .42 });
      g.fillStyle = 'rgba(96,80,52,.28)';
      g.fillRect(px, py, pw, 2); g.fillRect(px, py + ph - 2, pw, 2);
      g.fillRect(px, py, 2, ph); g.fillRect(px + pw - 2, py, 2, ph);
    };
    path(x0 + 14, y0 + h / 2 - 24, w - 28, 48);
    path(x0 + w / 2 - 24, y0 + 12, 48, h - 24);
    /* 파르테르 — 4타일 폭 셀 격자 */
    const cellW = 4.0 * LT;
    const cols = Math.max(2, Math.floor((w - 24) / cellW));
    const cw = (w - 24) / cols;
    const rows = 2, ch = (h - 24) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const qx = x0 + 12 + c * cw, qy = y0 + 12 + r * ch;
        const iw = cw - 16, ih = ch - 16;
        /* 셀 잔디 (짙게) */
        g.fillStyle = 'rgba(26,44,16,.34)'; g.fillRect(qx + 6, qy + 6, iw, ih);
        vTile(g, 'lawn16', qx + 6, qy + 6, iw, ih, .40, { tint: '#0e1e08', alpha: .22 });
        /* 셀 테두리 히지 */
        g.strokeStyle = 'rgba(64,96,40,.9)'; g.lineWidth = 6;
        g.strokeRect(qx + 6, qy + 6, iw, ih);
        g.strokeStyle = 'rgba(120,156,80,.35)'; g.lineWidth = 2;
        g.strokeRect(qx + 8, qy + 8, iw - 4, ih - 4);
        /* 매듭 문양 — 마름모 */
        g.strokeStyle = 'rgba(78,112,46,.92)'; g.lineWidth = 5;
        g.beginPath();
        g.moveTo(qx + 6 + iw / 2, qy + 12);
        g.lineTo(qx + 6 + iw - 6, qy + 6 + ih / 2);
        g.lineTo(qx + 6 + iw / 2, qy + 6 + ih - 6);
        g.lineTo(qx + 12, qy + 6 + ih / 2);
        g.closePath(); g.stroke();
        g.strokeStyle = 'rgba(140,178,96,.35)'; g.lineWidth = 1.6; g.stroke();
        /* 중앙 꽃 원 */
        g.fillStyle = 'rgba(30,52,20,.6)';
        g.beginPath(); g.ellipse(qx + 6 + iw / 2, qy + 6 + ih / 2, iw * .13, ih * .18, 0, 0, TAU); g.fill();
        const fc = ['#c9553f', '#e3b23c', '#d76a8a', '#efe6cc', '#8f6fc0'];
        for (let i = 0; i < 14; i++) {
          const aa = i / 14 * TAU;
          g.fillStyle = fc[i % 5];
          g.beginPath(); g.arc(qx + 6 + iw / 2 + Math.cos(aa) * iw * .10, qy + 6 + ih / 2 + Math.sin(aa) * ih * .13, 2.4, 0, TAU); g.fill();
        }
        for (let i = 0; i < 12; i++) {
          const t = i / 12, u = (t * 4) % 1, side = Math.floor(t * 4);
          let fx, fy;
          if (side === 0) { fx = qx + 6 + iw / 2 + (iw / 2 - 6) * u; fy = qy + 12 + (ih / 2 - 6) * u; }
          else if (side === 1) { fx = qx + 6 + iw - 6 - (iw / 2 - 6) * u; fy = qy + 6 + ih / 2 + (ih / 2 - 6) * u; }
          else if (side === 2) { fx = qx + 6 + iw / 2 - (iw / 2 - 6) * u; fy = qy + 6 + ih - 6 - (ih / 2 - 6) * u; }
          else { fx = qx + 12 + (iw / 2 - 6) * u; fy = qy + 6 + ih / 2 - (ih / 2 - 6) * u; }
          g.fillStyle = fc[(i + 2) % 5];
          g.beginPath(); g.arc(fx, fy, 2.2, 0, TAU); g.fill();
        }
      }
    }
    /* 회양목 테두리 — 사방 */
    vHedge(g, x0 + 10, y0 + 8, w - 20, 12);
    vHedge(g, x0 + 10, y0 + h - 20, w - 20, 12);
    vHedge(g, x0 + 10, y0 + 8, 12, h - 16);
    vHedge(g, x0 + w - 22, y0 + 8, 12, h - 16);
    /* 모서리 화분 */
    for (const [cx2, cy2] of [[x0 + 12, y0 + 12], [x0 + w - 14, y0 + 12], [x0 + 12, y0 + h - 12], [x0 + w - 14, y0 + h - 12]]) {
      lonPlanter(g, cx2, cy2);
    }
  }
  /* 궁전 앞 화분 */
  for (const px of [28.4, 43.6]) lonPlanter(g, px * LT, (V2.PAL - .2) * LT);
}

/* 부두 바닥 표식 — 밧줄 코일 · 짐 자국 (소품을 늘리지 않고 바닥에만 흔적) */
function vQuayDecals(g) {
  const L = (a) => a * LT;
  /* 짐을 내려놓은 자리 — 눌린 자국만 옅게 (소품을 늘리지 않는다) */
  for (const p of [[11.6, 19.4, 30], [23.4, 19.6, 26], [42.2, 19.1, 30], [36.0, 17.4, 34], [13.0, 17.4, 30]]) {
    g.save(); g.globalAlpha = .13; g.fillStyle = '#1b1206';
    g.beginPath(); g.ellipse(L(p[0]), L(p[1]), p[2], p[2] * .30, 0, 0, TAU); g.fill(); g.restore();
  }
}

/* 광장 분수대 — 16비트 생성 에셋 */
function lonPaintDecor(g) {
  vQuayDecals(g);
  /* 분수대 주변 바닥 광택 */
  const cx = V2.PX * LT, cy = V2.PY * LT;
  const rg = g.createRadialGradient(cx, cy, 10, cx, cy, 190);
  rg.addColorStop(0, 'rgba(255,248,232,.10)'); rg.addColorStop(1, 'rgba(255,248,232,0)');
  g.fillStyle = rg; g.fillRect(cx - 190, cy - 190, 380, 380);
}
/* (구) 분수대 절차 도형 — 스프라이트로 대체 */
function lonFountain() { }
/* (구) 성벽 절차 도형 — vRetWall로 대체 */
function lonCityWall() { }

/* ------------------------------------------------------------------ *
 * 10. 충돌 · 초기화
 * ------------------------------------------------------------------ */
const V2_WALLS = [
  /* [x0, y0, x1, y1, gapX0, gapX1] */
  [0, 21.40, 31.0, 22.90, -1, -1],
  [41.0, 21.40, 72, 22.90, -1, -1],
  [0, 51.40, 31.0, 52.90, -1, -1],
  [41.0, 51.40, 72, 52.90, -1, -1],
  [0, 64.00, 45.0, 65.40, -1, -1],
  [48.5, 64.00, 72, 65.40, -1, -1],
  [0, 71.20, 52.0, 72, -1, -1],
  [63.0, 71.20, 72, 72, -1, -1],
  [52.0, 71.20, 63.0, 72, -1, -1],
];

function lonInit() {
  if (LON.bake) return;
  LON.solid = [];
  for (const b of LON_BLDS) lonBldRect(b);
  for (const f of LON_FILL) { f._rect = null; lonFillRect(f); }
  const c = document.createElement('canvas');
  c.width = LON_W; c.height = LON_H + 340;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  lonPaintGround(g);
  lonPaintWater(g);
  vTerraces(g);
  lonPaintBuildings(g);
  /* 하단 여유분 */
  g.save(); g.beginPath(); g.rect(0, LON_H, LON_W, 340); g.clip();
  g.fillStyle = '#241a10'; g.fillRect(0, LON_H, LON_W, 340);
  g.restore();
  LON.bake = c;
  /* 소품 충돌 */
  for (const p of LON_PROPS) {
    if (!p.solid) continue;
    p._sol = { x: p.x - p.solid[0] / 2, y: p.y - p.solid[1] / 2, w: p.solid[0], h: p.solid[1] };
    LON.solid.push(p._sol);
  }
  /* 분수대 충돌 */
  LON.solid.push({ x: V2.PX * LT - 96, y: V2.PY * LT - 96, w: 192, h: 150, round: 1 });
}

function lonCanWalk(x, y, r) {
  if (x < 22 || x > LON_W - 22 || y > LON_H - 22) return false;
  /* 템스 수면 — 잔교 위만 */
  if (y < V2.WALK * LT) {
    let onPier = false;
    for (const pr of LON_PIERS) {
      const hw = pr.hw || 0, hh = pr.hh || 0;
      const inHead = hh > 0 && y > pr.y0 * LT + 16 && y < (pr.y0 + hh) * LT
        && x > (pr.x0 - hw) * LT + 10 && x < (pr.x1 + hw) * LT - 10;
      const inDeck = x > pr.x0 * LT + 10 && x < pr.x1 * LT - 10 && y > pr.y0 * LT + 24 && y < pr.y1 * LT;
      if (inHead || inDeck) { onPier = true; break; }
    }
    if (!onPier) return false;
  }
  /* 운하 — 다리 위만 */
  if (y > V2.CANW * LT - 12 && y < V2.CANS * LT + 12) {
    if (!(x > V2.BR0 * LT + 16 && x < V2.BR1 * LT - 16)) return false;
  }
  /* 테라스 옹벽 */
  for (const w of V2_WALLS) {
    if (y > w[1] * LT && y < w[3] * LT && x > w[0] * LT && x < w[2] * LT) return false;
  }
  for (const s of LON.solid) {
    if (s.round) {
      const cx = s.x + s.w / 2, cy = s.y + s.h / 2;
      if (Math.pow((x - cx) / (s.w / 2), 2) + Math.pow((y - cy) / (s.h / 2), 2) < 1) return false;
      continue;
    }
    if (x + r > s.x && x - r < s.x + s.w && y > s.y && y - r < s.y + s.h) return false;
  }
  return true;
}
