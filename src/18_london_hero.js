/* =========================================================================
   18 — 런던 5구역 일체형 16비트 맵 (Z1 부두 · Z2 상업가 · Z3 대성당 광장 ·
        Z4 화이트홀 · Z5 뒷골목) — AI 생성 16비트 맵 1px=1px 실기 통합
   · 5장의 일체형 맵을 세로로 이어 붙여 하나의 도시로 만든다(절차 타일 0).
     Z1(부두) → [성문 대계단] → Z2(상업가) → [수로 · 런던 브리지] →
     Z3(대성당 광장) → [성벽 대계단] → Z4(화이트홀) → [성문] → Z5(뒷골목)
   · 문 · 계단 · 물 · 건물 충돌은 그림에 그려진 실제 위치를 실측해 넣었다.
   · 걷는 NPC · 접지 그림자 · 낮/밤 · 구역 퀵이동
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* ------------------------------------------------------------------ *
 * 1. 구역 아트 — 월드 좌표(px) = 구역 y + 아트 로컬 px
 *    sh = 실제로 깔리는 높이(아래 구역이 위를 덮는 구간은 잘라 쓴다)
 * ------------------------------------------------------------------ */
/* 2026-12-16 — 와이드 아트(1793×H = 좌 256 + 원본 1281 + 우 256) 통합.
   월드 좌표는 원본 1281px 기준 그대로 두고(문·충돌·스폰 좌표 100% 보존),
   왼쪽 확장부는 월드 x −256~0, 오른쪽 확장부는 1281~1537 에 놓인다.
   베이크 캔버스 = 아트 픽셀 좌표(0~1793) → 그릴 때 카메라에 ARTOFF 를 더해 읽는다. */
const ARTW = 1793;                /* 와이드 아트 전체 폭 */
const ARTOFF = 256;               /* 월드 x + ARTOFF = 아트 x */
const ARTX0 = -ARTOFF;            /* 월드 왼쪽 끝 */
const ARTX1 = ARTW - ARTOFF;      /* 월드 오른쪽 끝 (1537) */
const ARTZ = [
  { id: 'z1', key: 'bg.z1hero', y: 0, sh: 854, ox: 0 },     /* 0.00 ~ 17.79타일 */
  { id: 'z2', key: 'bg.z2hero', y: 854, sh: 700, ox: 0 },     /* 17.79 ~ 32.38 (아래 수로 구간은 Z3 이 덮는다) */
  { id: 'z3', key: 'bg.z3hero', y: 1554, sh: 854, ox: 0 },     /* 32.38 ~ 50.17 */
  { id: 'z4', key: 'bg.z4hero', y: 2408, sh: 961, ox: 0 },     /* 50.17 ~ 70.19 */
  { id: 'z5', key: 'bg.z5hero', y: 3369, sh: 854, ox: 0 }      /* 70.19 ~ 87.98 */
];

/* ------------------------------------------------------------------ *
 * 2. 구역별 실측 데이터 (아트 로컬 타일 = 48px)
 *    walk  : 걸을 수 있는 바닥
 *    block : 걷지 못하는 것(건물 발자국은 doors.foot 에서 자동 합산)
 *    doors : foot = 문이 달린 건물의 발자국(충돌·지도 핀)
 *    lamps : 밤에 불이 켜지는 등불 자리
 * ------------------------------------------------------------------ */
const HERO = {
  /* ══════════ Z1 · 템스 부두 ══════════ */
  z1: {
    walk: [
      [9.55, 3.85, 6.95, 9.70],        /* 부두 큰길 (물가 → 남쪽 성벽) */
      [0.00, 8.70, 9.65, 4.85],        /* 서쪽 마당 (창고·환전상회 앞) */
      [13.00, 0.85, 4.90, 3.20],       /* T자 잔교 — 입구 폭 확대(2026-12-16) */
      [9.90, 13.50, 3.65, 4.30],       /* 성문 계단 */
      [16.30, 8.00, 10.30, 5.55],      /* 동쪽 길 (조선소·세관 앞) — 오른쪽 끝까지 (2026-12-16) */
      [16.30, 12.55, 10.30, 1.00],     /* 세관 앞 앞바다 길 — 서쪽 부두와 이어진다 */
      [-4.40, 8.90, 4.50, 4.55],       /* 서쪽 마당 왼쪽 확장 — 붉은 벽돌 창고 서벽 앞 (2026-12-16 와이드) */
      [25.80, 12.48, 6.22, 1.10]       /* 항해용품점 앞 보도 — 0.73→1.10타일로 확보 (2026-12-16 #28770) */
    ],
    block: [
      [0.00, 4.15, 3.60, 4.65],        /* 붉은 벽돌 창고 */
      [3.55, 4.30, 0.85, 4.45],        /* 창고 옆 좁은 목조 건물 */
      [4.40, 4.30, 4.60, 4.35],        /* 목조 잡화상 (선원 모집소) */
      [16.35, 3.95, 7.45, 3.77],       /* 조선소 오픈 셰드 — 하단 8.15→7.72 (2026-12-16 #28636, 문 foot 과 동일) */
      [23.30, 10.55, 3.40, 2.05],      /* 동쪽 끝 목조 주택 (벽 위 보행 금지) — 앞 보도를 열어 확장부와 잇는다 (2026-12-16) */
      [0.00, 13.58, 9.90, 4.22],       /* 남쪽 성벽 왼쪽 */
      [13.70, 13.58, 13.00, 4.22],     /* 남쪽 성벽 오른쪽 — 성문 오른쪽 기둥까지 (2026-12-16) */
      [26.55, 13.88, 5.50, 3.92],      /* 오른쪽 확장 — 항해용품점 아래 부두 성벽 (2026-12-16) */
      [14.15, 7.85, 0.01, 0.01]        /* (손수레·캡스턴 충돌 제거 — 길 통행 우선) */
    ],
    doors: [
      { id: 'warehouse', name: '창고', en: 'WAREHOUSE', room: 'wh_london', tag: 'CARGO',
        foot: [0.00, 4.15, 3.60, 4.65], at: [1.45, 9.32] },
      { id: 'crew', name: '선원 모집소', en: 'CREW RECRUIT', sheet: 'crew', tag: 'CREW',
        foot: [4.40, 4.30, 4.60, 4.35], at: [6.05, 9.20] },
      { id: 'quayhall', name: '환전 · 상회', en: 'GOLDSMITH', room: 'exchange', tag: 'GOLDSMITH', counterOnly: true,
        /* 2026-12-16 (#28770): 하단 13.05→12.55 — 남쪽 성벽(13.58)과의 앞 보도를 1.03타일로 넓힘 */
        foot: [4.40, 10.30, 5.35, 2.25], at: [6.80, 13.35] },
      { id: 'shipyard', name: '조선소', en: 'SHIPYARD', room: 'shipyard', tag: 'YARD',
        /* 2026-12-16 (제보 #28636): 개방 선가 정면 앞(18.25)에서 입장 — 하단 8.15→7.72, 세관 지붕 상단 8.35→8.62 로
           이음매 돌바닥을 0.90타일 확보(걸을 수 있는 발끝 띠 8.07~8.62, 세관 지붕 한가운데는 경계선 아래로 차단) */
        foot: [16.35, 3.95, 7.45, 3.77], at: [18.25, 8.36], out: [18.25, 8.46] },
      { id: 'customs', name: '세관', en: 'CUSTOMS HOUSE', room: 'customs', tag: 'CUSTOMS',
        foot: [16.45, 8.62, 7.15, 3.73], at: [20.15, 12.95] },   /* 상단 8.62 = 아트 지붕 윗선 (2026-12-16 조선소 정면 통로 확보) */
      { id: 'chandlery', name: '항해용품점', en: 'SHIP CHANDLER', room: 'chandlery', tag: 'CHANDLER',
        foot: [27.70, 3.60, 4.50, 8.50], at: [29.25, 12.92] }
    ],
    lamps: [[9.75, 5.20], [19.95, 5.90], [12.70, 12.00]],
    spawn: [13.05, 6.40]
  },
  /* ══════════ Z2 · 상업가 (은행 · 거래소 · 시장 · 길드) ══════════ */
  z2: {
    walk: [
      [0.00, 7.40, 26.60, 6.05],       /* 상업가 큰길 — 왼쪽 끝 ~ 오른쪽 끝 (2026-12-16) */
      [9.20, 0.00, 2.45, 7.45],        /* 성문 왼쪽 대계단 (실측 9.6~11.6) */
      [12.55, 0.00, 3.25, 7.45],       /* 성문 오른쪽 큰길 — 상업가에서 곧장 올라간다 (2026-12-16) */
      [9.20, 13.20, 9.40, 1.55],       /* 수로 북안 (런던 브리지 진입) */
      [-5.20, 11.70, 5.25, 1.92],      /* 시장 광장 왼쪽 확장 — 회랑 서쪽 끝 (2026-12-16 와이드) */
      [25.85, 12.60, 6.17, 1.86],      /* 커피하우스 앞 보도 — 상업가 큰길과 겸치게 (2026-12-16) */
      [18.30, 13.10, 8.30, 1.35]       /* 상점가 앞 남쪽 길 — 광장 남안 ↔ 커피하우스 앞 (2026-12-16 개방) */
    ],
    block: [
      [0.00, 0.60, 5.10, 6.80],        /* 시장 회랑 (석조 아케이드) */
      [5.10, 2.00, 4.30, 6.90],        /* 목조 길드하우스 (별도 문) */
      [11.45, 0.00, 0.88, 7.35],       /* 계단 ↔ 큰길 사이 돌 난간 · 가로등 줄 (2026-12-16) */
      [16.45, 8.95, 2.10, 2.10],       /* 우물 */
      [24.45, 0.60, 2.25, 7.55],       /* 동쪽 끝 목조 주택 (벽 위 보행 금지) */
      [26.55, 14.46, 5.50, 3.30]       /* 오른쪽 확장 — 커피하우스 앞 난간·운하 (2026-12-16) */
    ],
    doors: [
      { id: 'market', name: '시장', en: 'MARKET', room: 'trade', tag: 'MARKET',
        foot: [0.00, 7.45, 3.40, 1.60], at: [1.70, 9.58] },
      { id: 'guild', name: '모험가 길드', en: 'ADVENTURERS GUILD', room: 'guild', tag: 'GUILD',
        foot: [5.10, 2.00, 4.30, 6.90], at: [8.05, 9.40] },
      { id: 'invest', name: '왕립 은행', en: 'ROYAL BANK', room: 'bank', tag: 'BANK',
        foot: [15.90, 1.60, 5.00, 5.85], at: [18.10, 7.95] },
      { id: 'insurance', name: '왕실 보험 거래소', en: 'ROYAL INSURANCE EXCHANGE', room: 'insurance', tag: 'EXCHANGE',
        foot: [21.30, 1.35, 3.15, 5.95], at: [22.25, 7.85] },
      { id: 'coffeehouse', name: '커피하우스', en: 'COFFEE HOUSE', room: 'coffeehouse', tag: 'COFFEE',
        foot: [27.30, 3.40, 4.30, 8.90], at: [28.31, 12.75] }
    ],
    lamps: [[11.80, 1.20], [8.90, 8.40], [21.00, 9.60]],
    spawn: [14.20, 10.90]
  },
  /* ══════════ Z3 · 운하 · 세인트 폴 광장 ══════════ */
  z3: {
    walk: [
      [0.35, 4.30, 26.25, 9.30],       /* 광장 — 왼쪽 끝 ~ 오른쪽 끝 (2026-12-16) */
      [14.42, -0.10, 2.20, 5.00],      /* 아치 돌다리 — 그림 속 다리 폭(14.6~16.5)에 맞춤 (2026-12-16) */
      [14.45, 13.55, 4.25, 4.30],      /* 화이트홀로 오르는 큰 계단 */
      [20.20, 13.20, 6.50, 0.55],      /* 여관 계단 앞 디딤돌 */
      [3.50, 6.60, 3.75, 2.55],        /* 성당 정면 돌계단 — 계단 전폭 · 나무문 바로 앞까지 (2026-12-16) */
      [-4.00, 8.30, 4.10, 5.15],       /* 성당 서쪽 담장 앞 광장 — 왼쪽 확장 (2026-12-16 와이드) */
      [27.85, 14.20, 4.17, 3.59]       /* 양복점 계단·앞 거리 — Z4 동쪽 마당과 이어지는 아래길 (2026-12-16) */
    ],
    block: [
      [0.00, 6.25, 3.25, 2.40],        /* 성당 왼쪽 화단 · 난간 */
      /* 성당 계단 좌·우 난간 — 그림 속 대각 난간을 따라 막는다 (2026-12-16) */
      [3.30, 7.45, 0.70, 0.55],        /* 왼쪽 난간 (위) */
      [3.65, 7.95, 0.70, 0.55],        /* 왼쪽 난간 (가운데) */
      [4.00, 8.45, 0.70, 0.60],        /* 왼쪽 난간 (아래 · 기둥) */
      [6.55, 6.55, 0.85, 0.55],        /* 오른쪽 난간 (위 · 구슬 기둥) */
      [6.85, 7.05, 0.85, 0.55],        /* 오른쪽 난간 (가운데) */
      [7.20, 7.55, 0.85, 0.60],        /* 오른쪽 난간 (아래) */
      [7.50, 8.10, 0.70, 0.70],        /* 오른쪽 난간 (아래 기둥) */
      [7.85, 5.50, 2.55, 3.05],        /* 성당 동쪽 장미 화단 */
      [0.00, 10.50, 8.60, 2.10],       /* 노점 천막 줄 (서쪽 덩이) — 오른쪽 끝을 줄여 성당 앞 통로를 넓힘 (2026-12-16) */
      [9.05, 13.10, 3.15, 1.20],       /* 노점 천막 (외짝) 하단 상판만 막음 — 분수대 남쪽 통로를 열어 둔다 (2026-12-16) */
      [0.00, 13.70, 14.45, 4.20],      /* 남쪽 성벽 왼쪽 */
      [18.70, 13.92, 8.05, 3.98],      /* 남쪽 성벽 오른쪽 */
      [25.95, 13.95, 1.95, 3.85],      /* 오른쪽 확장 — 양복점 왼쪽 수목·담장 (2026-12-16 수정: 앞 거리는 열었다) */
      [0.00, 0.20, 14.30, 3.65],       /* 운하 서쪽 물 — 다리 밖으로 못 들어가게 (2026-12-16) */
      [16.85, 0.20, 15.20, 3.65]       /* 운하 동쪽 물 — 다리 밖으로 못 들어가게 (2026-12-16) */
    ],
    doors: [
      { id: 'temple', name: '세인트 폴 대성당', en: "ST PAUL'S CATHEDRAL", room: 'temple', tag: "ST PAUL'S", enterAtTop: 1, signOff: 210,
        foot: [0.00, 0.00, 7.30, 6.95], at: [5.22, 7.50] },
      { id: 'tavern', name: '닻과 청어', en: 'THE ANCHOR & HERRING', room: 'tavern', tag: 'INN',
        foot: [22.45, 1.35, 4.25, 10.00], at: [21.90, 10.60] },
      { id: 'inn', name: '여관 「황금 사슴」', en: 'THE GOLDEN HART INN', room: 'inn', tag: 'INN',
        foot: [22.45, 11.35, 4.25, 1.60], at: [24.05, 13.45] },
      { id: 'tailor', name: '양복점', en: 'TAILOR', room: 'tailor', tag: 'TAILOR',
        foot: [27.80, 3.90, 4.60, 9.80], at: [29.02, 14.69] }
    ],
    /* 분수대 — 팔각형(초타원). 아트 바닥(꽃 테두리) 안쪽으로 충돌을 잡아 남쪽 통로를 넓힌다 (2026-12-16) */
    fountain: { x: 13.35, y: 9.30, rx: 2.15, ry: 1.55, n: 3.2 },
    lamps: [[13.95, 12.40], [9.20, 7.60], [19.10, 5.40], [22.30, 12.90]],
    spawn: [16.40, 12.20]
  },
  /* ══════════ Z4 · 화이트홀 왕실 테라스 ══════════ */
  z4: {
    walk: [
      [7.98, 7.60, 2.50, 3.95],        /* 궁전 정문 큰 계단 — 동쪽 정원 입구 (2026-12-16 폭 확장) */
      [10.60, 7.58, 3.62, 1.46],       /* 궁전 남벽 테라스 길 — 계단 ↔ 동쪽 안뜰 바로 연결 (2026-12-16 개방) */
      [14.20, 0.00, 12.40, 10.55],     /* 동쪽 큰 안뜰 — 궁전 오른편 위쪽 끝까지 */
      [8.60, 10.50, 18.00, 5.60],      /* 남쪽 정원 옆 길 */
      [18.70, 15.95, 2.15, 4.20],      /* 남문(아치) 통로 — 그림 속 아치 자리에 맞춤 */
      [0.30, 8.10, 10.30, 7.30],       /* 왕실 정원 자갈 산책로 — 화단·분수·난간은 block (2026-12-16) */
      /* 2026-12-16: 서쪽 궁전 앞은 아트상 벽 플린스 + 정원 북난간(y≈8.0)이라 걸을 바닥이 없다 —
         난간 위에 서는 자리([5.20,7.90,3.90,1.70])를 지웠다. 정문 접근은 큰 계단/동쪽 테라스로 한다. */
      [15.20, 7.90, 4.60, 1.70],       /* 궁전 남벽 테라스 — 계단↔동쪽 안뜰 (좌우 대칭·2026-12-16) */
      [-2.20, 8.10, 2.60, 7.20],       /* 정원 서북 테라스 — 왼쪽 확장 (2026-12-16 와이드) */
      [26.60, 0.00, 5.40, 16.20],      /* 동쪽 안뜰 확장 테라스 — 오른쪽 끝·Z3 양복점 거리 이음부 (2026-12-16) */
      [-5.20, 15.42, 31.80, 1.68]      /* 정원 아래길 — 남쪽 난간 바로 아래 가로 돌길 (왼쪽 끝 ~ 동쪽 마당, 2026-12-16 개방) */
    ],
    block: [
      [0.00, 0.00, 15.45, 7.45],       /* 화이트홀 궁전 본체 — 오른쪽 벽까지 */
      /* ── 정원 생울타리 화단 4곳 (아트 실측 · 2026-12-16) ── */
      [-1.55, 9.00, 4.18, 2.70],       /* 북서 화단 */
      [3.77, 8.85, 3.36, 2.85],        /* 북동 화단 */
      [2.85, 9.70, 0.70, 1.40],        /* 중앙 화단 항아리 */
      [-2.70, 12.56, 3.70, 1.10],      /* 남서 화단 (위) */
      [-2.70, 13.66, 3.90, 0.44],      /* 남서 화단 (사선 1) */
      [-2.70, 14.10, 4.40, 0.20],      /* 남서 화단 (사선 2) */
      [-2.70, 14.30, 4.80, 1.18],      /* 남서 화단 (아래) */
      [6.30, 12.50, 0.85, 1.05],       /* 남동 화단 (서쪽) */
      [7.15, 12.35, 3.00, 1.25],       /* 남동 화단 (북쪽) */
      [6.05, 13.55, 4.10, 0.30],       /* 남동 화단 (사선 1) */
      [5.65, 13.85, 4.50, 0.30],       /* 남동 화단 (사선 2) */
      [5.05, 14.15, 5.10, 0.30],       /* 남동 화단 (사선 3) */
      [4.25, 14.42, 5.90, 1.06],       /* 남동 화단 (아래) */
      /* ── 분수대 · 돌 난간 · 경계 벽 (2026-12-16) ── */
      [2.35, 12.28, 2.35, 1.14],       /* 정원 분수대 — 연못 전체 차단 */
      [-1.95, 7.90, 0.75, 1.45],       /* 정원 북서 기둥 */
      [-1.30, 7.80, 8.87, 1.08],       /* 정원 북쪽 돌 난간 — 위쪽 벽 플린스까지 막아 난간 위에 서는 자리 제거 (2026-12-16) */
      [7.52, 7.70, 0.56, 3.55],        /* 궁전 계단 왼쪽 난간 기둥 — 서쪽은 정원 북쪽 난간이 이어져 통로 없음 */
      [10.26, 8.45, 0.42, 2.75],       /* 궁전 계단 오른쪽 난간 기둥 — 아트 기둥 아래쪽(8.45~)만 막아 테라스 통로 1.0타일 확보 (2026-12-16) */
      [10.30, 11.25, 0.50, 1.50],      /* 정원 동쪽 난간 (위) */
      [10.20, 12.70, 0.45, 1.45],      /* 정원 동쪽 난간 (가운데) */
      [10.02, 14.10, 0.45, 1.25],      /* 정원 동쪽 난간 (아래) */
      [9.88, 15.05, 0.65, 1.32],       /* 정원 남동 모서리 기둥 */
      [-2.70, 9.25, 0.85, 2.85],       /* 정원 서쪽 계단벽 (위) */
      [-2.95, 12.10, 1.10, 0.46],      /* 정원 서쪽 계단벽 (아래) */
      [-5.25, 15.42, 7.95, 0.88],      /* 정원 남쪽 난간 (왼쪽 ~ 중앙 문) */
      [4.16, 15.42, 6.45, 0.88],       /* 정원 남쪽 난간 (중앙 문 ~ 동쪽) */
      [-5.25, 17.10, 23.60, 3.25],     /* 남쪽 벽돌 담장 왼쪽 — 담장 아래는 계속 차단 */
      [20.45, 17.10, 6.25, 3.25],      /* 남쪽 벽돌 담장 오른쪽 */
      /* ── 동쪽 안뜰 · 심사소 ── */
      [11.25, 9.30, 4.45, 4.80],       /* 왕실 사략 심사소 — 지붕·굴뚝 위 보행 금지 */
      [10.66, 8.45, 2.92, 1.05],       /* 심사소 북쪽 난간·화단 — 아트 난간 상단 8.45부터, 위쪽 테라스는 보행 (2026-12-16) */
      [13.58, 8.45, 0.40, 0.95],       /* 난간 동쪽 끝 기둥 — 아트 기둥(13.58~13.98) 아래쪽만 막음 (2026-12-16) */
      [12.90, 15.28, 3.30, 1.22],      /* 마차 — 아래 정원 아래길은 통행되게 높이 조정 (2026-12-16) */
      [29.90, 2.90, 2.15, 4.60],       /* 오른쪽 확장 — 가로수 화단 (북) */
      [28.70, 7.90, 1.20, 5.30],       /* 오른쪽 확장 — 가로수 화단 (남) */
      [29.15, 8.70, 1.80, 1.80],       /* 오른쪽 확장 — 성퇴(게이트) 누각 */
      [30.15, 0.60, 1.90, 15.60]       /* 오른쪽 확장 끝 — 돌 연석·나무 화단 위 보행 금지 (2026-12-16) */
    ],
    doors: [
      { id: 'palace', name: '화이트홀 궁전', en: 'WHITEHALL PALACE', room: 'throne', tag: 'WHITEHALL',
        foot: [0.00, 0.00, 15.45, 7.45], at: [9.08, 8.06], out: [9.08, 8.32] },
      { id: 'office', name: '왕실 사략 심사소', en: 'ROYAL MARQUE OFFICE', room: 'letter', dayOnly: true, tag: 'ADMIRALTY',
        foot: [11.25, 9.30, 4.45, 4.80], at: [13.35, 14.75] }
    ],
    /* 분수대는 block 사각형으로 차단 ([2.30,12.28,2.65,1.34]) — 초타원 항목 제거 (2026-12-16) */
    lamps: [[17.80, 1.60], [24.20, 12.80]],
    spawn: [17.60, 5.00]
  },
  /* ══════════ Z5 · 뒷골목 · 런던탑 ══════════ */
  z5: {
    walk: [
      [17.35, 0.00, 2.85, 4.45],       /* 골목 (북) — 화이트홀 남문에서 바로 이어진다 */
      [17.30, 4.30, 4.00, 5.55],       /* 골목 (남) — 동쪽 마당까지 */
      [9.40, 4.55, 7.20, 5.40],        /* 암시장 천막 앞 광장 */
      [9.50, 9.75, 3.65, 2.95],        /* 광장 → 아래 마당 */
      [2.20, 12.45, 11.30, 4.70],      /* 왼쪽 나무 부두·진흙 마당 — 서쪽 끝까지 */
      [13.30, 12.35, 2.65, 1.40],      /* 석축 윗길 (짐더미 옆) */
      [16.15, 12.80, 1.60, 2.00],      /* 돌계단 앞 디딤돌 */
      [16.90, 12.45, 1.60, 1.45],      /* 돌계단 (아래) */
      [17.60, 11.35, 1.70, 1.50],      /* 돌계단 (중간) */
      [18.30, 9.85, 1.45, 1.60],       /* 돌계단 (위) */
      [19.95, 9.55, 2.60, 1.70],       /* 동쪽 석조 부두 (안쪽) */
      [22.55, 9.55, 2.00, 2.00],       /* 동쪽 석조 부두 (가운데) */
      [24.55, 9.55, 2.10, 2.25],       /* 동쪽 석조 부두 (바깥) — 동쪽 끝까지 */
      [26.60, 9.30, 2.80, 2.55]        /* 오른쪽 확장 — 골목 끝 창고 앞 (2026-12-16 와이드) */
    ],
    block: [
      [0.00, 0.00, 2.20, 17.80],       /* 런던탑 서쪽 성벽 */
      [2.20, 0.00, 5.75, 12.40],       /* 성문 · 탑 벽 (마당 위쪽) */
      [10.20, 5.40, 5.05, 3.45],       /* 암시장 천막 더미 */
      [12.05, 11.55, 2.35, 1.05],      /* 부두 짐더미 */
      [13.50, 13.65, 2.60, 4.15],      /* 진흙·물 수로 (석축 아래) */
      [16.05, 14.70, 3.90, 3.10],      /* 물 수로 (디딤돌 아래) */
      [17.85, 11.85, 2.00, 5.95],      /* 돌계단 동쪽 석축 벽 · 물 */
      [19.80, 11.25, 2.75, 6.55],      /* 물웅덩이 (안쪽) */
      [22.50, 11.55, 2.05, 6.25],      /* 물웅덩이 (가운데) */
      [24.45, 11.80, 2.25, 6.00],      /* 물웅덩이 (바깥) — 거룻배가 떠 있는 곳 */
      [20.55, 12.20, 5.70, 2.40]       /* 거룻배 */
    ],
    doors: [],
    lamps: [[16.60, 4.10], [19.60, 8.40], [9.00, 10.60], [12.90, 10.10]],
    spawn: [18.30, 6.20]
  }
};

/* 아트 로컬 타일 → 월드 px */
function zx(z, tx) { return tx * LT; }
function zy(z, ty) { return z.y + ty * LT; }
function zRect(z, a) { return { x: a[0] * LT + (z.ox || 0), y: z.y + a[1] * LT, w: a[2] * LT, h: a[3] * LT }; }

/* 양피지·황동 UI용 세리프 — 두꺼운 획·검은 외곽선 대신 얇은 그림자만 */
function textS(txt, x, y, size, color, align, weight) {
  ctx.save();
  ctx.font = Math.min(weight || 500, 520) + ' ' + size + 'px "Hahmlet","HudSerif","Noto Serif KR","Nanum Myeongjo",serif';
  ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,248,226,.40)';
  ctx.fillText(txt, x + .6, y + .9);
  ctx.fillStyle = color || '#3a2810';
  ctx.fillText(txt, x, y);
  ctx.restore();
}

/* 구역 찾기 (월드 y) */
function zoneAtY(y) {
  for (const z of ARTZ) if (y < z.y + z.sh) return z;
  return ARTZ[ARTZ.length - 1];
}
function zoneById(id) { for (const z of ARTZ) if (z.id === id) return z; return ARTZ[0]; }

/* 구역별 월드 사각형 미리 계산 */
for (const z of ARTZ) {
  const H = HERO[z.id];
  z.W = H.walk.map(a => zRect(z, a));
  z.B = H.block.map(a => zRect(z, a));
  z.fdot = H.fountain ? {
    x: H.fountain.x * LT + (z.ox || 0), y: z.y + H.fountain.y * LT,
    rx: H.fountain.rx * LT, ry: H.fountain.ry * LT, n: H.fountain.n || 2
  } : null;
  z.spawn = [H.spawn[0] * LT + (z.ox || 0), z.y + H.spawn[1] * LT];
  z.doors = H.doors.map(d => ({
    d: d,
    x: d.at[0] * LT + (z.ox || 0),
    y: z.y + d.at[1] * LT,
    foot: d.foot ? zRect(z, d.foot) : null
  }));
  H.doors.forEach((d, i) => { d._z = z; d._w = z.doors[i]; });
}

/* ------------------------------------------------------------------ *
 * 3. 좌표계 · 구역 띠
 * ------------------------------------------------------------------ */
LON_ZONES.length = 0;
LON_ZONES.push(
  { id: 'Z1', name: '템스 부두 · 조선소', en: 'THAMES QUAY', y0: 0.0, y1: 854 / 48 },
  { id: 'Z2', name: '상업가 · 보험가', en: 'MERCHANT ROW', y0: 854 / 48, y1: 1554 / 48 },
  { id: 'Z3', name: '운하 · 세인트 폴 광장', en: "LONDON BRIDGE & ST PAUL'S", y0: 1554 / 48, y1: 2408 / 48 },
  { id: 'Z4', name: '화이트홀 왕실 테라스', en: 'WHITEHALL TERRACE', short: '화이트홀', shortEn: 'WHITEHALL', y0: 2408 / 48, y1: 3369 / 48, day: true },
  { id: 'Z5', name: '뒷골목 · 런던탑', en: 'BACK ALLEYS', y0: 3369 / 48, y1: 4223 / 48 }
);

/* ------------------------------------------------------------------ *
 * 4. 건물 · 문 교체 — 그림 속 건물 자리에 문만 세운다
 * ------------------------------------------------------------------ */
LON_BLDS.length = 0;
LON_FILL.length = 0;
LON_PIERS.length = 0;
LON_PROPS.length = 0;
LON_LAMPS.length = 0;

for (const z of ARTZ) {
  for (const it of z.doors) {
    const d = it.d;
    const b = {
      id: d.id, name: d.name, en: d.en, hero: 1, spr: 'b.hero_none',
      cx: it.x / LT, by: it.y / LT,
      room: d.room, sheet: d.sheet, tag: d.tag, counterOnly: d.counterOnly,
      dayOnly: d.dayOnly, nightOnly: d.nightOnly, enterAtTop: d.enterAtTop, signOff: d.signOff,
      _door: { x: it.x, y: it.y },
      /* 문 밖 나오는 자리 — 지정한 문은 그 자리로 내보낸다(없으면 portDoor 나선 탐색) */
      _out: d.out ? { x: d.out[0] * LT + (z.ox || 0), y: z.y + d.out[1] * LT } : null,
      _rect: it.foot || { x: it.x - 60, y: it.y - 120, w: 120, h: 120 }
    };
    LON_BLDS.push(b);
  }
  for (const L of (HERO[z.id].lamps || [])) LON_LAMPS.push([L[0], z.y / LT + L[1]]);
}

/* 상호작용 소품 — 이정표 2기 + Z5 뒷골목 구석의 낡은 상자 1개(전 구역 유일) */
LON_PROPS.push({ k: 'signpost', x: 9.98 * LT, y: 6.90 * LT, act: 'signpost' });
LON_PROPS.push({ k: 'signpost', x: 16.15 * LT, y: 1554 + 12.2 * LT, act: 'signpost' });
LON_PROPS.push({ k: 'chest', x: 9.9 * LT + zoneById('z5').ox, y: 3369 + 15.2 * LT, act: 'chest', id: 'c5', solid: [54, 34] });

/* 내 배 — 동쪽 T자 잔교 바로 옆 물 위(용골과 돌 부두 사이에 푸른 물결이 보이도록 2026-12-16 상향) */
LON_ST.ship.x = 18.55 * LT;
LON_ST.ship.y = 1.95 * LT;
const SHIP_SC = 0.88;   /* 배 렌더 배율 — 용골과 돌 부두 사이에 푸른 물결이 보이도록 (2026-12-16) */

/* ------------------------------------------------------------------ *
 * 5. NPC — 그림 위 지면에만 세운다
 * ------------------------------------------------------------------ */
LON_NPCS.length = 0;
const heroNpc = (k, zid, tx, ty, name, lines, filter) => {
  const z = zoneById(zid);
  const n = { k: k, x: tx + (z.ox || 0) / LT, y: z.y / LT + ty, name: name, lines: lines };
  if (filter) n.filter = filter;
  LON_NPCS.push(n); return n;
};
/* Z1 부두 */
heroNpc('docker', 'z1', 13.90, 4.25, '부두 노동자 벤',
  ['선장님, 오늘 물결이 사납습니다. 템스 어귀는 안개가 짙어요.',
   '「붉은 갈고리」라 불리는 해적선이 요즘 서쪽 바다를 맴돈다더군요.']);
heroNpc('official', 'z1', 11.00, 11.80, '항만 관리인 그레고리',
  ['호크 선장. 빚 문서는 아직 관청 서랍에 있습니다.',
   '사략 허가를 받으러 왔다면, 왕실 심사관을 먼저 만나야 합니다.'], 'saturate(.85)');
heroNpc('merchant', 'z1', 15.60, 10.80, '잡화 행상',
  ['밧줄, 타르, 못 — 뭐든 있습니다.', '배를 띄우려면 밧줄부터 사야죠.'], 'hue-rotate(20deg) saturate(1.1)');
/* Z2 상업가 */
heroNpc('merchant', 'z2', 7.30, 12.30, '시장 상인 베스',
  ['모직물은 오늘 값이 좋습니다. 비단은 아직 비싸고요.', '런던 시장은 아침에 문을 엽니다. 해가 지면 값이 흐려져요.'], 'hue-rotate(-25deg)');
heroNpc('carpenter', 'z2', 12.10, 11.20, '길드 서기 마일즈',
  ['의뢰는 안에서 접수합니다. 해도도 길드에서 팝니다.', '대성당 쪽 계단을 올라가면 기도실이 있습니다.'], 'saturate(.9)');
heroNpc('official', 'z2', 19.40, 11.60, '거래소 서기',
  ['보험 증서는 여기서 확인합니다.', '호크의 다음 항차는 인수 거절이라던데요.'], 'saturate(.82) brightness(1.04)');
/* Z3 광장 */
heroNpc('merchant', 'z3', 4.20, 10.20, '광장 행상',
  ['사프란 한 줌 어떻습니까? 동방에서 막 들어왔습니다.', '성당 앞에서는 장사가 잘 돼요.'], 'hue-rotate(-40deg) saturate(1.1)');
heroNpc('molly', 'z3', 20.20, 10.40, '시장 아낙',
  ['사과 한 바구니 사 가세요.', '성당 미사가 끝나면 더 붐빕니다.'], 'saturate(1.04) brightness(1.02)');
heroNpc('carpenter', 'z3', 16.00, 6.20, '성당 목수',
  ['성당 지붕 보수를 맡고 있습니다.', '돔은 아직도 공사 중입니다.'], 'saturate(.9)');
heroNpc('official', 'z3', 19.30, 12.30, '길 안내인',
  ['다리만 건너면 광장입니다. 성당은 서쪽입니다.', '알현실은 남쪽 성당벽 위쪽입니다.'], 'saturate(.85) brightness(1.05)');
/* Z4 화이트홀 */
heroNpc('official', 'z4', 22.60, 4.30, '근위병',
  ['알현은 낮에만 열린다. 해가 지면 문을 닫는다.', '궁전 안에서는 창을 들지 마라.'], 'saturate(.8) hue-rotate(-18deg)');
heroNpc('official', 'z4', 17.60, 9.70, '근위병',
  ['여기는 화이트홀이다. 용건이 있으면 알현실로.'], 'saturate(.8) hue-rotate(-18deg)');
heroNpc('merchant', 'z4', 20.20, 6.20, '궁정 상인 로웰',
  ['이 뜰은 왕실 사람들만 걷는 곳이었지. 요즘은 좀 느슨해졌어.', '사략 면장이 나오면 스페인 상선을 노려볼 만하지.'], 'hue-rotate(-70deg) saturate(1.1)');
heroNpc('molly', 'z4', 0.55, 12.30, '정원의 귀부인',
  ['이 분수는 왕이 직접 도안했다고 하더군요.', '런던의 봄은 짧아요. 오늘 같은 날은 드물죠.'], 'hue-rotate(30deg) saturate(.9)');
/* Z5 뒷골목 */
heroNpc('docker', 'z5', 20.90, 8.60, '골목 거지',
  ['밤에만 열리는 문이 저기 있지… 아는 사람만 아는 곳이야.', '런던탑 쪽 성벽은 밤에도 순찰이 돌아.'], 'saturate(.4) brightness(.86)');
heroNpc('merchant', 'z5', 14.80, 12.90, '밀수꾼 안내인',
  ['부두에 배 한 척 숨겨 뒀네. 조용히 하게.', '세관 눈을 피하려면 썰물을 기다려야 해.'], 'saturate(.55) brightness(.9) hue-rotate(-18deg)');
/* 새 상점가 거리 — 호외 소년 · 거리 악사 · 점쟁이 (런던 v4 신규 스프라이트, 2026-12-16) */
heroNpc('npc_newsboy', 'z2', 24.60, 13.20, '호외 소년',
  ['호외요! 호외! 커피하우스에 새 소문이 붙었어요!', '한 장에 은화 한 닢! 오늘 항구 소식 다 있어요!']);
/* 2026-12-16 (#28771): 27.95,13.40 은 항해용품점 앞 보도(폭 1.10타일) 한가운데라
   서쪽 세관 길에서 문(29.25)으로 지나갈 길이 NPC 몸통(반경 32px)에 막혔다.
   → 문 동쪽 1.35타일, 상점 벽에 붙여(30.60 · 12.55) 세워 보도 아래쪽 통로(13.22~13.88)를 비웠다. */
heroNpc('npc_musician', 'z1', 30.60, 12.55, '거리 악사',
  ['부두 노래 한 곡 듣고 가시죠.', '이 골목은 바람이 좋아 류트 소리가 잘 퍼집니다.']);
heroNpc('npc_fortune', 'z3', 31.05, 16.10, '점쟁이',
  ['사람의 길은 별에 적혀 있지. 다만 걸어야 보이지.', '양복점 주인은 손버릇이 좋아. 값은 세지만.']);

/* ------------------------------------------------------------------ *
 * 6. 걷는 NPC — 안전한 길만 왕복 (물 · 벽 · 천막 침범 0)
 * ------------------------------------------------------------------ */
const HERO_WALKERS = [];
function heroWalker(o) {
  const n = { k: o.k, wt: o.wt, x: o.pts[0][0], y: o.pts[0][1], name: o.name, lines: o.lines, walker: 1 };
  if (o.filter) n.filter = o.filter;
  LON_NPCS.push(n);
  const w = { npc: n, pts: o.pts, i: 1, sp: o.sp || 42, wait: 0, t: 0 };
  HERO_WALKERS.push(w);
  return w;
}
const wp = (zid, a) => { const z = zoneById(zid); return [a[0] + (z.ox || 0) / LT, z.y / LT + a[1]]; };
heroWalker({ k: 'docker', wt: 'sailor', name: '하역 인부', filter: 'saturate(.92) brightness(1.02)', sp: 40,
  pts: [wp('z1', [10.7, 5.30]), wp('z1', [10.7, 12.90]), wp('z1', [15.7, 12.90]), wp('z1', [15.7, 5.30])],
  lines: ['짐은 다 내렸습니다. 세관 서류만 남았어요.', '이 배, 흘수선이 꽤 깊던데요?'] });
heroWalker({ k: 'official', wt: 'gentleman', name: '부두 서기', filter: 'saturate(.82) brightness(1.04)', sp: 34,
  /* 성문 아래 큰길 — 시작 지점(13.05, 6.40) 반경 2타일을 비우고 아래쪽으로 자리를 옮김 (2026-12-16) */
  pts: [wp('z1', [12.90, 11.60]), wp('z1', [14.40, 11.60]), wp('z1', [14.40, 13.10]), wp('z1', [12.90, 13.10])],
  lines: ['출항 신고는 저 창구에서 합니다.', '템스 물길은 오늘 잔잔합니다.'] });
heroWalker({ k: 'merchant', wt: 'merchant', name: '시장 손님', filter: 'hue-rotate(40deg)', sp: 36,
  /* 평지 광장만 왕복 — 좌판·나무통·길드 계단을 침범하지 않게 (2026-12-16 수정) */
  pts: [wp('z2', [10.6, 12.35]), wp('z2', [15.5, 12.35]), wp('z2', [15.5, 8.80]), wp('z2', [10.6, 8.80])],
  lines: ['생선이 오늘은 싸네요.', '아침 시장은 이 골목이 끝입니다.'] });
heroWalker({ k: 'molly', wt: 'woman', name: '산책하는 아낙', filter: 'saturate(1.02)', sp: 30,
  pts: [wp('z3', [16.0, 5.40]), wp('z3', [16.0, 7.40]), wp('z3', [18.6, 7.40]), wp('z3', [18.6, 5.40])],
  lines: ['이 분수는 왕이 도안했다더군요.', '런던의 봄은 짧아요.'] });
heroWalker({ k: 'official', wt: 'guard', name: '성당 순찰병', filter: 'saturate(.8) hue-rotate(-18deg)', sp: 32,
  pts: [wp('z3', [15.6, 12.6]), wp('z3', [19.4, 12.6]), wp('z3', [19.4, 11.6]), wp('z3', [15.6, 11.6])],
  lines: ['해가 지면 이 길은 닫힌다. 서둘러라.', '성당 앞에서는 조용히 하시오.'] });
heroWalker({ k: 'carpenter', wt: 'sailor', name: '짐꾼', filter: 'saturate(.9)', sp: 38,
  /* 세관 지붕 위를 걷던 동선 → 왼쪽 부두 돌길(세관 앞 광장 안)로 옮김 (2026-12-16) */
  pts: [wp('z1', [11.2, 8.90]), wp('z1', [14.6, 8.90]), wp('z1', [14.6, 10.90]), wp('z1', [11.2, 10.90])],
  lines: ['비켜 주십시오, 짐이 무겁습니다.', '이 통은 세관으로 갑니다.'] });
heroWalker({ k: 'official', wt: 'gentleman', name: '궁정 하인', filter: 'saturate(.9) brightness(1.06)', sp: 34,
  pts: [wp('z4', [16.0, 5.20]), wp('z4', [16.0, 8.60]), wp('z4', [20.6, 8.60]), wp('z4', [20.6, 5.20])],
  lines: ['알현실은 저 안쪽입니다.', '이 뜰에서 말을 몰지 마시오.'] });
heroWalker({ k: 'merchant', wt: 'merchant', name: '부두 짐꾼', filter: 'saturate(.55) brightness(.88) hue-rotate(-14deg)', sp: 30,
  /* 돌계단 윗턱을 피해 골목 평지만 왕복 (2026-12-16 수정) */
  pts: [wp('z5', [20.30, 6.50]), wp('z5', [20.30, 8.70]), wp('z5', [18.40, 8.70]), wp('z5', [18.40, 6.50])],
  lines: ['썰물이면 배를 띄웁니다.', '이 골목에서 말을 아끼시오.'] });
/* 5종을 거리에 고루 — 여성 시민(시장)·왕실 근위병(화이트홀 순찰) 추가 (2026-12-16) */
heroWalker({ k: 'molly', wt: 'woman', name: '아낙네', filter: 'saturate(1.05) brightness(1.03)', sp: 28,
  /* 길드 계단·좌판·손수레 → 광장 남쪽 평지 돌길만 왕복 (2026-12-16 수정) */
  pts: [wp('z2', [9.40, 12.75]), wp('z2', [15.90, 12.75]), wp('z2', [15.90, 13.25]), wp('z2', [9.40, 13.25])],
  lines: ['오늘 값이 왜 이래요?', '성문 계단까지 걸어서 한나절이네요.'] });
heroWalker({ k: 'official', wt: 'guard', name: '왕실 근위병', filter: 'saturate(.92) brightness(1.02)', sp: 30,
  /* 가로등·화분 앞을 피해 동쪽 안뜰 넓은 바닥만 왕복 (2026-12-16 수정) */
  pts: [wp('z4', [18.40, 2.60]), wp('z4', [18.40, 6.60]), wp('z4', [24.80, 6.60]), wp('z4', [24.80, 2.60])],
  lines: ['멈춰라. 용건을 말하라.', '이 테라스에서 뛰지 마라.'] });

/* ------------------------------------------------------------------ *
 * 6b. 구석 살펴보기 — 문 없는 배경 명소 (2026-12-16)
 *     무거운 실내 없이 가까이 서면 짧은 현장 대사만 나온다.
 * ------------------------------------------------------------------ */
const LON_SPOTS = [];
function heroSpot(zid, tx, ty, name, lines) {
  const z = zoneById(zid);
  const s = { k: 'spot', z: zid, x: tx + (z.ox || 0) / LT, y: z.y / LT + ty, name: name, lines: lines };
  LON_SPOTS.push(s);
  return s;
}
heroSpot('z1', 25.45, 9.40, '구항구 하역장',
  ['크레인이 밤새 짐을 올렸습니다. 장부는 세관 서기에게 넘겼고요.',
   '이 하역장 지붕엔 비둘기 둥지가 스무 개는 됩니다.']);
heroSpot('z2', 25.20, 11.20, '동쪽 민가',
  ['골목 끝엔 늘 빨래가 걸려 있군요. 안개만 걷히면 금세 마릅니다.',
   '이 동네 아이들은 상인의 셈을 배우며 자랍니다.']);
heroSpot('z3', 1.75, 9.60, '성당 서쪽 담장',
  ['돌담에 손바닥만 한 이끼가 앉았습니다. 세월이 두껍게 쌓였군요.',
   '담 너머에서 성가 소리가 새어 나옵니다.']);
heroSpot('z4', 5.55, 13.05, '왕실 정원',
  ['분수 물소리가 성벽을 따라 퍼집니다. 왕이 직접 도안했다는 소문이 있죠.',
   '정원사는 해가 지기 전에 문을 잠급니다.']);
heroSpot('z5', 8.55, 13.10, '런던탑 초소',
  ['탑 벽 아래 초소엔 불이 꺼져 있습니다. 순찰은 밤에만 돕니다.',
   '성벽에 손을 대면 얼음장처럼 차갑습니다.']);

/* 걷는 NPC 갱신 */
function heroTick(dt) {
  lonZoomTick(dt);
  const p = LON.player;
  for (const w of HERO_WALKERS) {
    const n = w.npc;
    const px = n.x * LT, py = n.y * LT;
    const dP = Math.hypot(p.x - px, p.y - py);
    const talking = LON.near && LON.near.type === 'npc' && LON.near.n === n;
    const dlgOn = !(document.getElementById('dlg') || { classList: { contains: () => true } }).classList.contains('hidden');
    if (talking) n.face = faceToPlayer(px, py, p.x, p.y);
    /* 대화창이 열려 있을 때만 멈춰 선다 — 가까이 있다는 이유로 길을 막지 않게 (2026-12-16) */
    if (talking && dlgOn) { w.wait = Math.max(w.wait, .3); n.face = faceToPlayer(px, py, p.x, p.y); }
    if (w.wait > 0) { w.wait -= dt; w.t = 0; continue; }
    if (dP < 86 && n.pauseT > 0) { n.pauseT -= dt; n.face = faceToPlayer(px, py, p.x, p.y); continue; }
    const tgt = w.pts[w.i];
    const tx = tgt[0] * LT, ty = tgt[1] * LT;
    const dx = tx - px, dy = ty - py;
    const dist = Math.hypot(dx, dy);
    if (dist < 6) {
      w.i = (w.i + 1) % w.pts.length;
      w.wait = .4 + Math.random() * 1.4;
      if (Math.random() < .5) n.pauseT = 0.6 + Math.random() * 1.6;
      continue;
    }
    const step = Math.min(dist, w.sp * dt);
    let nx = px + dx / dist * step, ny = py + dy / dist * step;
    /* 주인공이 가까워지면 미리 비켜선다 — 뚫고 지나가지도, 길을 막지도 않게 (2026-12-16) */
    if (dP < 62) {
      const ux = -dy / dist, uy = dx / dist;
      const ss = Math.max(w.sp, 96) * dt;
      let bestS = 0, bestD = dP - .05;
      for (const s of [w.side || 1, -(w.side || 1)]) {
        const cx2 = px + ux * s * ss, cy2 = py + uy * s * ss;
        if (!lonCanWalk(cx2, cy2, 13)) continue;
        const dd = Math.hypot(p.x - cx2, p.y - cy2);
        if (dd > bestD) { bestD = dd; bestS = s; }
      }
      if (bestS) { nx = px + ux * bestS * ss; ny = py + uy * bestS * ss; w.side = bestS; }
      else if (dP < 34) { w.wait = .15; n.bob = 0; continue; }
    }
    let moved = false;
    if (lonCanWalk(nx, ny, 13)) { n.x = nx / LT; n.y = ny / LT; moved = true; }
    else if (lonCanWalk(nx, py, 13)) { n.x = nx / LT; moved = true; }
    else if (lonCanWalk(px, ny, 13)) { n.y = ny / LT; moved = true; }
    if (!moved) { w.i = (w.i + 1) % w.pts.length; w.wait = .5; }
    n.walkT = (n.walkT || 0) + dt * 9;
    if (Math.abs(dx) >= Math.abs(dy)) n.face = dx > 0 ? 'right' : 'left';
    else n.face = dy > 0 ? 'down' : 'up';
    if (moved) n.walkFr = Math.floor((n.walkT % TAU) / (TAU / 4)) % 4;
    n.bob = moved ? Math.abs(Math.sin(n.walkT)) * -1.7 : 0;
  }
}

/* ------------------------------------------------------------------ *
 * 7. 보행 판정 — 그림 기준
 *    · 좌우 끝까지 막는 숨은 벽 없음 (아트 폭 1281px = 26.69타일)
 *    · 정지 NPC는 작은 원형 몸통 충돌 — 길을 막지 않고 미끄러져 비켜 간다
 * ------------------------------------------------------------------ */
const LON_X0 = ARTX0 + 8;          /* 왼쪽 끝 (월드 −248 = 확장부 시작) */
const LON_X1 = ARTX1 - 8;          /* 오른쪽 끝 (월드 1529) */
function zonesNear(y) {
  const out = [];
  for (const z of ARTZ) {
    if (y >= z.y - 30 && y <= z.y + z.sh + 30) out.push(z);
  }
  return out.length ? out : [zoneAtY(y)];
}
function lonCanWalk(x, y, r) {
  r = r || 17;
  if (x < LON_X0 || x > LON_X1) return false;
  if (y < 6 || y > LON_H - 6) return false;
  const zs = zonesNear(y);
  let ok = false;
  for (const z of zs) {
    for (const w of z.W) {
      if (x + r > w.x && x - r < w.x + w.w && y + r > w.y && y - r < w.y + w.h) { ok = true; break; }
    }
    if (!ok) {
      /* 발끝(중심)이 바닥 안에 있으면 통과 — 가장자리에서 걸리지 않게 */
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
    for (const it of z.doors) {
      const b = it.foot; if (!b) continue;
      if (x + r > b.x && x - r < b.x + b.w && y > b.y && y - r < b.y + b.h) return false;
    }
    if (z.fdot) {
      const f = z.fdot;
      const dx = Math.abs(x - f.x) / (f.rx + r), dy = Math.abs(y - f.y) / (f.ry + r);
      if (Math.pow(dx, f.n) + Math.pow(dy, f.n) < 1) return false;
    }
  }
  return true;
}

/* 걷는 NPC 몸통 — 정지 NPC와 걷는 NPC 모두 작은 원(반경 15px)으로 막는다 ──
     걷는 NPC도 주인공을 뚫고 지나가지 않고, 부딪히면 옆으로 미끄러져 지나간다. */
const NPC_R = 15;
/* 시민 보행 시트 5종 — 셀 안 알파 바운딩 높이(h: sailor 70 · merchant 71 · gentleman 70 · woman 70 · guard 69)를
   그대로 반영해, 화면에 그려지는 실제 키가 고정 NPC(52×76 → 알파 75px)와 정확히 같아지도록 종별 배율을 잡는다.
   (2026-12-16: 기존 1.27 일괄 배율은 88~90px — 고정 NPC보다 17~20% 컸다) */
const CS_BY_WT = { sailor: 75 / 70, merchant: 75 / 71, gentleman: 75 / 70, woman: 75 / 70, guard: 75 / 69 };
const CS = 75 / 70;              /* 기본값(호환용) */
/* 1.1.29 (#56, 2027-01-01) — 항구 밖 NPC 크기를 주인공과 1:1 로 통일.
   주인공은 48×72 알파 71px × PSCALE 1.27 ≈ 90px 로 그려지는데, 런던·플리머스 바깥 NPC 는
   52×76(알파 75px)=0.83배라 60개 m8 도시(1:1)와 실내(1.0)보다 17% 작았다. → ×1.2 로 90px 에 맞춘다.
   악사·점쟁이 스프라이트(알파 54px)는 원본이 더 작게 그려져 있어 추가 배율을 준다. 호외 소년(어린이)은 작은 키 유지. */
const LON_NPC_SC = 90 / 75;
const LON_NPC_KSC = { npc_musician: 1.32, npc_fortune: 1.32 };
function lonNpcSc(k) { return LON_NPC_SC * (LON_NPC_KSC[k] || 1); }
function csOf(n) { const v = CS_BY_WT[n.wt]; return (v || CS) * LON_NPC_SC; }
/* 보행 시트 side 행의 기본 방향 — 2026-12-17 시트 4컷을 확대해 직접 확인한 값.
     sailor·merchant : 오른쪽(→)을 봄      gentleman·woman·guard : 왼쪽(←)을 봄
   예전에는 일괄 flip = (f === 'left') 이라 gentleman·woman·guard 3종이
   오른쪽으로 걸을 때와 왼쪽으로 걸을 때 모두 반대로 보고 걸었다(빽스텝).
   기본 방향이 왼쪽인 종만 f === 'right' 일 때 뒤집는다. */
const SIDE_LEFT = { gentleman: 1, woman: 1, guard: 1 };
function sideFlip(wt, f) { return SIDE_LEFT[wt] ? (f === 'right') : (f === 'left'); }
/* 대화·정지 중 바라보는 방향 — 플레이어와 더 크게 벌어진 축을 본다.
   (예전엔 p.x < px 만 보고 늘 좌우만 쳐다봐서, 바로 위/아래에 선 상대에게 옆모습을 보였다) */
function faceToPlayer(nx, ny, px, py) {
  const dx = px - nx, dy = py - ny;
  if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? 'left' : 'right';
  return dy < 0 ? 'up' : 'down';
}
function drawCitizen(n, sx, sy, bobY) {
  const im = IMG['c.ws_' + n.wt];
  if (!im || !im.complete || !im.naturalWidth) return;
  const f = n.face;
  const row = f === 'up' ? 1 : (f === 'left' || f === 'right') ? 2 : 0;
  const fr = (n.walkFr || 0) % 4;
  const cs = csOf(n);
  const w = 48 * cs, h = 72 * cs;
  const flip = sideFlip(n.wt, f);
  ctx.save();
  if (flip) { ctx.translate(sx, 0); ctx.scale(-1, 1); }
  ctx.drawImage(im, fr * 48, row * 72, 48, 72, flip ? -w / 2 : sx - w / 2, sy - h + 2 + bobY, w, h);
  ctx.restore();
}
function m2h(n) {
  if (n.walker && n.wt) return 72 * csOf(n);
  const m = MET['c.' + n.k]; return (m ? m.h : 76) * lonNpcSc(n.k);
}
function lonNpcHit(x, y, rad) {
  rad = (rad == null ? 13 : rad) + NPC_R;
  for (const n of LON_NPCS) {
    if (n.ghost) continue;
    const nx = n.x * LT, ny = n.y * LT;
    if (Math.abs(x - nx) > rad + 2 || Math.abs(y - ny) > rad + 2) continue;
    if (Math.hypot(x - nx, y - ny) < rad) return n;
  }
  return null;
}
/* 플레이어 이동 — 지형 + NPC 몸통. 이미 겹쳤다면 빠져나올 수 있게 통과시킨다 */
function lonWalkP(x, y) {
  if (!lonCanWalk(x, y, 17)) return false;
  if (lonNpcHit(LON.player.x, LON.player.y)) return true;
  return !lonNpcHit(x, y);
}

/* ------------------------------------------------------------------ *
 * 8. 베이크 — 5구역 아트 합성 + 이음매 마감 + 좌우 가장자리
 * ------------------------------------------------------------------ */
function seamShadow(g, y, h, a, up) {
  /* 이음매 위/아래에 얇은 눌림 그늘 — 접지선을 부드럽게 */
  const g2 = g.createLinearGradient(0, up ? y - h : y, 0, up ? y : y + h);
  g2.addColorStop(0, 'rgba(6,5,3,' + (up ? 0 : a) + ')');
  g2.addColorStop(1, 'rgba(6,5,3,' + (up ? a : 0) + ')');
  g.fillStyle = g2; g.fillRect(0, up ? y - h : y, LON_W, h);
}

/* 성문 아래 계단 착지대 — 두 구역의 계단 폭을 이어 준다 */
function stairLanding(g, x0, x1, y, h, seed) {
  const w = x1 - x0;
  g.save();
  g.beginPath(); g.rect(x0 - 4, y, w + 8, h); g.clip();
  lstone(g, x0 - 4, y, w + 8, h, { base: '#a79c85', light: '#c3b89e', dark: '#847a63', line: '#5f5844' }, 40, 14, seed);
  /* 코스 그늘 */
  g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x0 - 4, y, w + 8, 3);
  g.restore();
}

/* Z2 → Z3 수로 — 북안 석축 코핑 + 계류 고리 */
function quayCoping(g, y, x0, x1, gate0, gate1) {
  const h = 16;
  g.save();
  /* 코핑 라인 */
  lstone(g, x0, y, x1 - x0, h, { base: '#9a917c', light: '#b6ac93', dark: '#77705c', line: '#544e3e' }, 46, 15, 71);
  g.fillStyle = 'rgba(255,250,230,.16)'; g.fillRect(x0, y, x1 - x0, 2);
  g.fillStyle = 'rgba(0,0,0,.30)'; g.fillRect(x0, y + h - 3, x1 - x0, 3);
  g.restore();
}

function heroBake(g) {
  for (const z of ARTZ) {
    const im = IMG[z.key];
    if (!im || !im.complete || !im.naturalWidth) continue;
    g.save();
    g.imageSmoothingEnabled = false;
    const dh = Math.min(z.sh, im.naturalHeight);
    /* 와이드 아트 — 베이크 캔버스는 아트 픽셀 좌표(0~1793). 월드 x −256~0 이 왼쪽 확장부다 */
    g.drawImage(im, 0, 0, im.naturalWidth, dh, 0, z.y, ARTW, dh);
    g.restore();
  }
  /* ── Z4 궁전 남벽 테라스 — 아트에 원래 있는 코블 포장을 그대로 쓴다.
     (2026-12-16 수정: 예전에는 여기에 동쪽 안뜰 바닥을 떠다 붙였는데, ARTOFF 누락으로
      왼쪽 테라스(x 5.25~8.88)의 정원 난간을 덮어 버리는 잘못된 조각이었다 — 제거) ── */
  /* ── 남단 여백 — 마지막 구역 아트 끝단을 반전해 이어 붙이고 어둡게 마감 ── */
  {
    const z = ARTZ[ARTZ.length - 1], im = IMG[z.key];
    if (im && im.complete && im.naturalWidth) {
      const hStrip = 180, pad = 420;
      g.save();
      g.translate(0, z.y + z.sh + hStrip);
      g.scale(1, -1);
      g.drawImage(im, 0, im.naturalHeight - hStrip, ARTW, hStrip, 0, 0, ARTW, hStrip);
      g.restore();
      const fg = g.createLinearGradient(0, z.y + z.sh, 0, z.y + z.sh + hStrip + 60);
      fg.addColorStop(0, 'rgba(6,5,4,0)'); fg.addColorStop(.55, 'rgba(6,5,4,.72)'); fg.addColorStop(1, 'rgba(6,5,4,1)');
      g.fillStyle = fg; g.fillRect(0, z.y + z.sh, LON_W, hStrip + 60);
      g.fillStyle = '#0a0806'; g.fillRect(0, z.y + z.sh + hStrip + 60, LON_W, pad);
    }
  }
  /* ── 이음매 마감 ── */
  /* Z1 성벽 → Z2 성문 계단 */
  seamShadow(g, 854, 26, .30, true);
  /* Z2 → Z3 수로 북안 */
  seamShadow(g, 1554, 22, .26, false);
  /* Z3 성벽 → Z4 안뜰 */
  seamShadow(g, 2408, 22, .28, true);
  {
    const sg = g.createLinearGradient(0, 2408, 0, 2408 + 40);
    sg.addColorStop(0, 'rgba(6,5,3,.46)'); sg.addColorStop(1, 'rgba(6,5,3,0)');
    g.fillStyle = sg; g.fillRect(0, 2408, LON_W, 40);
  }
  /* Z4 성문 → Z5 골목 */
  {
    const sg = g.createLinearGradient(0, 3369 - 34, 0, 3369);
    sg.addColorStop(0, 'rgba(6,5,3,0)'); sg.addColorStop(1, 'rgba(6,5,3,.52)');
    g.fillStyle = sg; g.fillRect(0, 3369 - 34, LON_W, 34);
    const sg2 = g.createLinearGradient(0, 3369, 0, 3369 + 26);
    sg2.addColorStop(0, 'rgba(6,5,3,.40)'); sg2.addColorStop(1, 'rgba(6,5,3,0)');
    g.fillStyle = sg2; g.fillRect(0, 3369, LON_W, 26);
  }

  /* ── 좌우 가장자리 — 어두운 접지 그늘로 그림 잘린 선을 감춘다 ── */
  const edge = (x0, x1, rev) => {
    const eg = g.createLinearGradient(x0, 0, x1, 0);
    eg.addColorStop(0, 'rgba(8,6,4,' + (rev ? .18 : 0) + ')');
    eg.addColorStop(1, 'rgba(8,6,4,' + (rev ? 0 : .18) + ')');
    g.fillStyle = eg; g.fillRect(x0, 0, x1 - x0, LON_H);
  };
  edge(0, 30, false);
  edge(LON_W - 30, LON_W, true);
  /* 남단 여유분 (반전 연장 아래쪽) */
  g.fillStyle = '#0a0806'; g.fillRect(0, LON_H + 300, LON_W, 420);
}

/* ------------------------------------------------------------------ *
 * 9. 초기화
 * ------------------------------------------------------------------ */
function lonSig() {
  return (typeof imgSig === 'function') ? imgSig(ARTZ.map(z => z.key)) : '';
}
function lonInit(force) {
  if (LON.bake && !force) return;
  LON.solid = [];
  const c = document.createElement('canvas');
  c.width = LON_W; c.height = LON_H + 520;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#151009'; g.fillRect(0, 0, LON_W, LON_H + 520);
  heroBake(g);
  LON.bake = c;
  LON.bakeSig = lonSig();
  for (const p of LON_PROPS) {
    if (!p.solid) continue;
    p._sol = { x: p.x - p.solid[0] / 2, y: p.y - p.solid[1] / 2, w: p.solid[0], h: p.solid[1] };
    LON.solid.push(p._sol);
  }
}

/* ------------------------------------------------------------------ *
 * 10. 그리기 — 걷는 NPC · 접지 그림자 · 간판 · 구역 버튼
 * ------------------------------------------------------------------ */
function heroContactShadow(x, y, rx, ry, a) {
  ctx.save();
  ctx.fillStyle = '#0b0906';
  ctx.globalAlpha = (a == null ? .36 : a) * 1.05;
  ctx.beginPath(); ctx.ellipse(x + 2.5, y + 1.5, rx * 1.22, ry * .95, 0, 0, TAU); ctx.fill();
  ctx.globalAlpha = (a == null ? .36 : a) * .55;
  ctx.beginPath(); ctx.ellipse(x + 8, y + 3.4, rx * 1.42, ry * .74, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function shadowEllipse(x, y, rx, ry, a) { heroContactShadow(x, y, rx, ry, a); }

function drawPlayer(x, y, dir, bob, moving, walkT) {
  const d = (dir === 'left' || dir === 'right') ? 'side' : dir;
  /* 정지 = 새 시트 p0 그대로(보행 p0와 동일 그림) → 멈출 때·걸을 때 외형 100% 동일 */
  let key = heroIdleKey(d);
  if (moving) {
    const fr = Math.floor((walkT % TAU) / (TAU / 4)) % 4;
    key = heroWalkKey(d, fr);
  }
  const squash = 1;
  const w = 48 * PSCALE * squash, h = 72 * PSCALE / squash;
  heroContactShadow(x, y - 2, 15 * PSCALE * (2 - squash), 4.5 * PSCALE, moving ? .42 : .36);
  drawImg(key, x - w / 2, y - h + 2 + bob, w, h, dir === 'left');
}

function lonDraw() {
  const cam = LON.cam, t = performance.now() / 1000, ph = phaseNow();
  lonViewCalc();
  /* 배경 — 도시가 화면보다 좁아지는 축소 상태에서도 빈 화면이 없게 */
  ctx.fillStyle = '#12313a'; ctx.fillRect(0, 0, CW, CH);
  ctx.save();
  ctx.translate(VM.ox, VM.oy);
  ctx.scale(VM.z, VM.z);
  /* 구역 아트가 늦게 도착해도 검게 남지 않게 — 그리기 직전 확인 후 다시 굽는다 */
  if (LON.bakeSig !== lonSig()) { try { lonInit(true); } catch (e) { } }
  ctx.drawImage(LON.bake, cam.x + ARTOFF, cam.y, VM.w, VM.h, 0, 0, VM.w, VM.h);
  lonSmoke(t);
  const items = [];
  for (const p of LON_PROPS) {
    const m = MET['p.' + p.k]; if (!m) continue;
    if (p.x + 90 < cam.x || p.x - 90 > cam.x + VM.w || p.y + 140 < cam.y || p.y - 140 > cam.y + VM.h) continue;
    items.push({
      y: p.y, f: () => {
        ctx.save(); ctx.globalAlpha = .3; ctx.fillStyle = '#000';
        ctx.beginPath(); ctx.ellipse(p.x - cam.x, p.y - 2, m.w * .3, 5, 0, 0, TAU); ctx.fill(); ctx.restore();
        drawImg('p.' + p.k, p.x - m.w / 2 - cam.x, p.y - m.h - cam.y);
      }
    });
  }
  for (const n of LON_NPCS) {
    const nx = n.x * LT, ny = n.y * LT;
    if (nx < cam.x - 120 || nx > cam.x + VM.w + 120 || ny < cam.y - 160 || ny > cam.y + VM.h + 160) continue;
    items.push({
      y: ny, f: () => {
        const walker = n.walker;
        const bobY = walker ? (n.bob || 0) : Math.sin(t * 1.6 + nx) * 1.2;
        shadowEllipse(nx - cam.x, ny - cam.y, 15, 5, .35);
        if (walker && n.wt) {
          /* 시민 보행 시트 5종 — 4열×3행(정면/뒷면/측면) 12프레임 (2026-12-16) */
          drawCitizen(n, nx - cam.x, ny - cam.y, bobY);
        } else {
          const spr = n.filter ? lonSpr('c.' + n.k, n.filter) : IMG['c.' + n.k];
          if (spr && spr.width) {
            const m = MET['c.' + n.k] || { w: 52, h: 76 };
            let flip;
            if (walker && n.face) flip = n.face === 'left';
            else flip = LON.player.x < nx;
            const _ks = lonNpcSc(n.k), _dw = m.w * _ks, _dh = m.h * _ks;
            ctx.save();
            if (flip) { ctx.translate(nx - cam.x, 0); ctx.scale(-1, 1); }
            ctx.drawImage(spr, flip ? -_dw / 2 : nx - cam.x - _dw / 2, ny - _dh - cam.y + bobY, _dw, _dh);
            ctx.restore();
          }
        }
        if (LON.near && LON.near.type === 'npc' && LON.near.n === n) bubble(nx - cam.x, ny - cam.y - m2h(n) - 18 + bobY);
      }
    });
  }
  items.push({
    y: LON_ST.ship.y + 90, f: () => {
      const m = MET['s.player'];
      const sw = m.w * SHIP_SC, sh = m.h * SHIP_SC;
      const sx = LON_ST.ship.x - cam.x, sy = LON_ST.ship.y - cam.y;
      /* 2026-12-19 — 부두에 정박한 내 배도 8방향 3/4 16비트 스프라이트(SE) · 외형 커스텀 반영 */
      const pc = shipClassNow();
      if (typeof ship8Draw === 'function' && typeof ship8IsReady === 'function' && ship8IsReady(pc, 'SE')) {
        const look = (typeof shipLookNow === 'function') ? shipLookNow() : null;
        ctx.save(); ctx.globalAlpha = .13;
        ctx.translate(sx, sy + 12); ctx.scale(1, -0.30);
        ship8Body(ctx, pc, 'SE', 0, 0, { scale: 1, look: look });
        ctx.restore();
        ship8Draw(ctx, pc, sx, sy, Math.PI / 4, { dir: 'SE', scale: 1, look: look, wake: false, spray: false, shadowA: 0.42, bob: 0 });
        if (LON.near && LON.near.type === 'ship') bubble(sx, sy - ship8Frame(pc, 'SE').h - 6);
        return;
      }
      /* M4 외형 커스텀 — 런던 부두에 정박한 내 배에도 도색·돛 문양·선수상·깃발 반영 */
      const shipIm = (typeof shipLookCanvas === 'function' && typeof shipLookNow === 'function')
        ? (shipLookCanvas('player', shipLookNow()) || IMG['s.player']) : IMG['s.player'];
      ctx.save(); ctx.globalAlpha = .26; ctx.fillStyle = '#04101c';
      ctx.beginPath(); ctx.ellipse(sx, sy + sh * .40, sw * .34, 13, 0, 0, TAU); ctx.fill(); ctx.restore();
      ctx.save(); ctx.globalAlpha = .13;
      ctx.translate(sx, sy + sh * .46); ctx.scale(1, -0.30);
      ctx.drawImage(shipIm, -sw / 2, -sh * .58, sw, sh);
      ctx.restore();
      ctx.drawImage(shipIm, sx - sw / 2, sy - sh * .58, sw, sh);
      if (LON.near && LON.near.type === 'ship') bubble(sx, sy - sh * .58 - 26);
    }
  });
  items.push({ y: LON_PIERHEAD.y + 2, f: () => {
    const sx = LON_PIERHEAD.x - cam.x, sy = LON_PIERHEAD.y - cam.y;
    const near = LON.near && LON.near.type === 'ship' && dist(LON.player.x, LON.player.y, LON_PIERHEAD.x, LON_PIERHEAD.y + 40) < 150;
    const sw = Math.sin(t * 2) * 1.2;
    ctx.save();
    ctx.fillStyle = '#3a2a17'; ctx.fillRect(sx - 3, sy - 34, 6, 36);           /* 기둥 */
    ctx.fillStyle = '#8a6632';
    ctx.beginPath(); ctx.roundRect(sx - 56 + sw * .3, sy - 96, 112, 62, 7); ctx.fill();
    ctx.strokeStyle = near ? '#ffe6ab' : '#e8c878'; ctx.lineWidth = near ? 3.5 : 2.5; ctx.stroke();
    textC(T('▲ 출항', '▲ Sail'), sx + sw * .3, sy - 78, 24, '#fff1c8', 'center', 900);
    textC(T('배 타기', 'Board ship'), sx + sw * .3, sy - 52, 18, '#f0dcae', 'center', 800);
    ctx.restore();
    if (near) bubble(sx, sy - 112);
  } });
  const p = LON.player;
  items.push({ y: p.y, f: () => drawPlayer(p.x - cam.x, p.y - cam.y, p.dir, p.bob, p.mv, p.walkT) });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.f();
  /* 구석 명소 — 황동 핀 하나 (가까이 서면 살펴보기) */
  for (const s of LON_SPOTS) {
    const sx = s.x * LT - cam.x, sy = s.y * LT - cam.y;
    if (sx < -40 || sx > VM.w + 40 || sy < -40 || sy > VM.h + 40) continue;
    const near = LON.near && LON.near.type === 'spot' && LON.near.sp === s;
    ctx.save();
    ctx.globalAlpha = near ? .95 : .42 + Math.sin(t * 2.2 + s.x) * .16;
    ctx.fillStyle = '#f0d79a'; ctx.strokeStyle = 'rgba(64,44,12,.92)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(sx, sy - 7, 5.5, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx, sy - 1.5); ctx.lineTo(sx, sy + 5); ctx.stroke();
    ctx.restore();
    if (near) bubble(sx, sy - 26);
  }
  for (const q of LON.parts) {
    ctx.save(); ctx.globalAlpha = (1 - q.t / q.life) * .3;
    ctx.fillStyle = '#d8caa8'; ctx.fillRect(q.x - cam.x, q.y - cam.y - 4, 4, 4); ctx.restore();
  }
  lonLamps(t, ph);
  lonDoorGlow(ph);
  lonSigns();
  for (const b of LON_BLDS) {
    if (b.noDoor) continue;
    if (LON.near && LON.near.type === 'door' && LON.near.b === b) bubble(b._door.x - cam.x, b._door.y - cam.y - 14);
  }
  if (LON.banner) lonBanner(LON.banner);
  ctx.restore();
  /* ── 여기부터 화면 좌표(확대/축소 영향 없음) ── */
  lonHomeChip();
  lonZoneStrip();
  drawPhaseTint(ph, (p.x - cam.x) * VM.z + VM.ox, (p.y - cam.y) * VM.z + VM.oy);
  const vg = ctx.createRadialGradient(CW / 2, CH * .40, CH * .30, CW / 2, CH * .45, CH * .78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.42)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, CW, CH);
}

/* 밤 — 문가에서 새어 나오는 등불 */
function lonDoorGlow(ph) {
  if (ph === '낮') return;
  const cam = LON.cam, a = ph === '밤' ? 1 : .5;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const b of LON_BLDS) {
    const sx = b._door.x - cam.x, sy = b._door.y - cam.y - 18;
    if (sx < -90 || sx > CW + 90 || sy < -90 || sy > CH + 90) continue;
    const rg = ctx.createRadialGradient(sx, sy, 2, sx, sy, 68);
    rg.addColorStop(0, 'rgba(255,198,110,' + (.30 * a) + ')');
    rg.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = rg; ctx.fillRect(sx - 68, sy - 68, 136, 136);
  }
  ctx.restore();
}

/* 간판 — 문 위, 가까울 때만 */
function lonSigns() {
  const cam = LON.cam;
  for (const b of LON_BLDS) {
    const sx = b._door.x - cam.x;
    if (sx < -170 || sx > CW + 170) continue;
    const sy = b._door.y - 74 - (b.signOff || 0) - cam.y;
    if (sy < -50 || sy > CH + 50) continue;
    const near = LON.near && LON.near.type === 'door' && LON.near.b === b;
    const d = Math.hypot(LON.player.x - b._door.x, LON.player.y - b._door.y);
    if (!near && d > 170) continue;
    const fs = 19;
    const nm = bName(b);
    const w = Math.max(112, nm.length * (LANG === 'en' ? 12 : 20) + 26);
    const hh = 32;
    const lx = clamp(sx - w / 2, 8, CW - w - 8);
    ctx.save();
    const g = ctx.createLinearGradient(0, sy, 0, sy + hh);
    g.addColorStop(0, near ? '#4a3218' : '#33240f'); g.addColorStop(1, '#150e04');
    ctx.fillStyle = g; ctx.globalAlpha = .90;
    ctx.beginPath(); ctx.roundRect(lx, sy, w, hh, 5); ctx.fill();
    ctx.strokeStyle = near ? '#ffe08a' : '#b8913f'; ctx.lineWidth = near ? 2.6 : 2; ctx.stroke();
    /* 리본 꼬리 */
    ctx.fillStyle = '#1b1206';
    ctx.beginPath(); ctx.moveTo(lx + 14, sy + hh); ctx.lineTo(lx + 22, sy + hh + 7); ctx.lineTo(lx + 30, sy + hh); ctx.fill();
    ctx.restore();
    textC(nm, lx + w / 2, sy + hh / 2, fs, near ? '#fff0c8' : '#ffdf9d', 'center', 800);
  }
}

/* ------------------------------------------------------------------ *
 * 10b. 확대/축소 — 1.0 = 1:1 플레이 시점 · 0.35 = 도시 전체 한눈에 (2026-12-16)
 *      · 두 손가락 핀치 / 오른쪽 🔍 버튼 / 드래그 자유 시점과 함께 움직인다
 *      · ◎ 내 위치·방향키를 누르면 zoom 1.0 · pan 0 으로 부드럽게 복귀
 * ------------------------------------------------------------------ */
LON.zoom = 1; LON.zoomT = 1;
LON.zoomMin = 0.22; LON.zoomMax = 1.6;
/* 화면에 담기는 월드 창 — 그리기 컬링이 이 값을 쓴다 */
const VM = { w: CW, h: CH, z: 1, ox: 0, oy: 0 };

/* 도시 전체가 한 화면에 들어오는 배율 — 상단 HUD·하단 조타륜 사이 띠에 맞춘다 */
function lonFitZoom() {
  const band = Math.max(320, CH - 215 - 286);
  return clamp(Math.min(CW / LON_W, band / LON_H) * 0.985, LON.zoomMin, 1);
}
function lonZoomTo(z) { LON.zoomT = clamp(z, LON.zoomMin, LON.zoomMax); }
function lonZoomToggle() {
  const fit = lonFitZoom();
  if (LON.zoomT > fit + 0.06) { lonZoomTo(fit); LON.pan.x = 0; LON.pan.y = 0; toast('런던 전경 — 손가락으로 끌어 둘러보세요', 1700); }
  else { lonZoomTo(1); LON.pan.x = 0; LON.pan.y = 0; toast('1:1 플레이 시점', 1200); }
  lonCamUpdate();
}
/* 부드러운 배율 이동 */
function lonZoomTick(dt) {
  const d = LON.zoomT - LON.zoom;
  if (Math.abs(d) < 0.0015) { LON.zoom = LON.zoomT; return; }
  LON.zoom += d * Math.min(1, dt * 9.5);
  lonCamUpdate();
}
/* 화면 오프셋 — 도시가 화면보다 좁아지면 가운데로 */
function lonViewCalc() {
  const Z = LON.zoom || 1;
  VM.z = Z; VM.w = CW / Z; VM.h = CH / Z;
  VM.ox = Math.max(0, (CW - LON_W * Z) / 2);
  VM.oy = 0;
}

/* ------------------------------------------------------------------ *
 * 11. 구역 퀵이동 버튼 (오른쪽) — 오크 · 황동 · 양피지
 * ------------------------------------------------------------------ */
const ZBTN = { list: [], hit: [], zoomHit: null };
function lonZoneStrip() {
  /* 2026-12-23 — Z1~Z5 개발 코드 대신 실제 구역명(2줄까지) */
  const x = CW - 94, y0 = 208, w = 78, h = 66, gap = 10;
  ZBTN.hit.length = 0;
  /* 1.1.29 (#39) — 구역 버튼은 지도(항구 지도 시트) 안으로 합쳤다. 항구 화면에는 전체/1:1 퀵버튼만 남긴다 */
  for (let i = 0; i < 0; i++) {
    const z = LON_ZONES[i], y = y0 + i * (h + gap);
    const on = LON.zone === z;
    const hov = ZBTN.hover === i;
    ctx.save();
    /* 그림자 */
    ctx.fillStyle = 'rgba(0,0,0,.45)';
    ctx.beginPath(); ctx.roundRect(x + 3, y + 4, w, h, 8); ctx.fill();
    /* 오크 판 + 황동 테 */
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, on ? '#6d5228' : '#4a3a22');
    g.addColorStop(.5, on ? '#3e2c14' : '#2a2013');
    g.addColorStop(1, '#150f07');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
    ctx.strokeStyle = on ? '#ffe08a' : (hov ? '#e2c07a' : 'rgba(201,168,106,.85)');
    ctx.lineWidth = on ? 3 : 2;
    ctx.stroke();
    /* 모서리 리벳 */
    ctx.fillStyle = 'rgba(255,238,196,.75)';
    for (const [bx, by] of [[x + 7, y + 7], [x + w - 7, y + 7], [x + 7, y + h - 7], [x + w - 7, y + h - 7]]) {
      ctx.beginPath(); ctx.arc(bx, by, 2.2, 0, TAU); ctx.fill();
    }
    /* 양피지 라벨 */
    ctx.fillStyle = on ? 'rgba(244,230,198,.96)' : 'rgba(228,210,172,.90)';
    ctx.beginPath(); ctx.roundRect(x + 7, y + h / 2 - 16, w - 14, 32, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(120,92,48,.7)'; ctx.lineWidth = 1.4; ctx.stroke();
    /* 밧줄 걸이 */
    ctx.strokeStyle = 'rgba(196,168,112,.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 8, y - 4); ctx.quadraticCurveTo(x + w / 2, y - 12, x + w - 8, y - 4); ctx.stroke();
    ctx.restore();
    zoneStripLabel(z, x + w / 2, y + h / 2, w - 14, on);
    if (on) textC(T('현재', 'HERE'), x + w / 2, y + h - 10, 10.5, '#ffd98a', 'center', 800);
    ZBTN.hit.push({ x: x, y: y, w: w, h: h, zone: z });
  }
  /* 🔍 전체 / 1:1 — 도시 전체를 한눈에 보는 토글 */
  {
    const y = y0;
    const fit = LON.zoom < lonFitZoom() + 0.06;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.45)';
    ctx.beginPath(); ctx.roundRect(x + 3, y + 4, w, h, 8); ctx.fill();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, fit ? '#6d5228' : '#4a3a22');
    g.addColorStop(.5, fit ? '#3e2c14' : '#2a2013');
    g.addColorStop(1, '#150f07');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
    ctx.strokeStyle = fit ? '#ffe08a' : 'rgba(201,168,106,.85)';
    ctx.lineWidth = fit ? 3 : 2; ctx.stroke();
    /* 돋보기 */
    const cx = x + w / 2, cy = y + 24;
    ctx.strokeStyle = fit ? '#fff0c8' : '#e8cf9a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx - 3, cy - 3, 9, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 4.5, cy + 4.5); ctx.lineTo(cx + 12, cy + 12); ctx.stroke();
    ctx.restore();
    textC(fit ? T('전체', 'Full') : '1:1', x + w / 2, y + h - 16, 17, fit ? '#ffd98a' : '#e8cf9a', 'center', 600);
    ZBTN.zoomHit = { x: x, y: y, w: w, h: h };
  }
  ZBTN.list = LON_ZONES;
}

/* 퀵이동 */
function lonJumpTo(zid) {
  const z = zoneById(zid.toLowerCase());
  if (!z) return;
  if ((zid === 'Z4' || zid === 'z4') && !lonZ4Open()) {
    toast('근위병이 길을 막습니다 — 「오늘 알현은 끝났다. 해가 뜨면 다시 오라.」', 3000);
    return;
  }
  const p = LON.player;
  LON.zoom = 1; LON.zoomT = 1;
  p.x = z.spawn[0]; p.y = z.spawn[1]; p.dir = 'down'; p.bob = 0; p.walkT = 0;
  LON.zone = lonZoneAt(p.y);
  LON.banner = { z: LON.zone, t: 0 };
  lonCamUpdate();
}

/* 캔버스 터치/클릭 — 구역 버튼 · 확대 토글 */
function lonZoneHit(lx, ly) {
  for (const b of ZBTN.hit) {
    if (lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h) return b.zone;
  }
  return null;
}
function lonZoomHit(lx, ly) {
  const b = ZBTN.zoomHit;
  return !!b && lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h;
}
cv.addEventListener('pointerdown', e => {
  if (S.mode !== 'port') return;
  const q = cvToLogical(e);
  if (lonZoomHit(q.x, q.y)) { e.preventDefault(); lonZoomToggle(); return; }
  const z = lonZoneHit(q.x, q.y);
  if (z) { e.preventDefault(); lonJumpTo(z.id); }
}, { passive: false });

/* ------------------------------------------------------------------ *
 * 11b. 자유 시점 — 캔버스를 끌면 도시 전체를 둘러본다 (2026-12-16)
 *      방향키(조타륜)를 누르거나 '내 위치' 칩을 누르면 에드워드 곁으로 복귀
 * ------------------------------------------------------------------ */
LON.pan = LON.pan || { x: 0, y: 0 };
const PAN = { on: false, x: 0, y: 0, moved: 0 };
const HOME = { x: 0, y: 0, w: 106, h: 34 };

function lonPanClamp() {
  const p = LON.player, VIEW_TOP = 215, VIEW_H = CH - VIEW_TOP - 286;
  const Z = LON.zoom || 1;
  const vw = CW / Z, vh = CH / Z;
  const xa = (typeof ARTX0 === 'number' ? ARTX0 : 0), xb = (typeof ARTX1 === 'number' ? ARTX1 : LON_W);
  const mx = Math.max(0, (xb - xa) - vw);
  const bx = mx > 0 ? clamp(p.x - vw / 2 - xa, 0, mx) : mx / 2;
  const by = p.y - (VIEW_TOP + VIEW_H * 0.56) / Z;
  LON.pan.x = clamp(LON.pan.x / Z, -bx, mx - bx) * Z;
  LON.pan.y = clamp(LON.pan.y / Z, -230 - by, (LON_H + 340 - vh) - by) * Z;
}
function lonPanHome(msg) {
  LON.pan.x = 0; LON.pan.y = 0;
  lonZoomTo(1);
  LON.zoom = 1;
  lonCamUpdate();
  if (msg) toast(msg, 1400);
}
function lonHomeHit(lx, ly) {
  if (!LON.pan || (!LON.pan.x && !LON.pan.y && Math.abs((LON.zoom || 1) - 1) < 0.02)) return false;
  return lx >= HOME.x && lx <= HOME.x + HOME.w && ly >= HOME.y && ly <= HOME.y + HOME.h;
}
function lonHomeChip() {
  if (!LON.pan || (!LON.pan.x && !LON.pan.y && Math.abs((LON.zoom || 1) - 1) < 0.02)) return;
  const w = HOME.w, h = HOME.h, x = CW - 14 - w, y = 592;
  HOME.x = x; HOME.y = y;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.42)';
  ctx.beginPath(); ctx.roundRect(x + 3, y + 4, w, h, 7); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#f7ecd0'); g.addColorStop(.6, '#e6d3aa'); g.addColorStop(1, '#cfb083');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,40,.95)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.restore();
  textS(T('◎ 내 위치', '◎ My spot'), x + w / 2, y + h / 2 + 1, 16, '#3a2810', 'center', 600);
}

/* 1.1.29 (#2) — 런던 거리(길)를 탭하면 그 자리까지 걸어간다. */
const LON_TAP = { on: false, x: 0, y: 0, moved: 0 };
function lonTapWalk(lx, ly) {
  if (S.mode !== 'port') return false;
  try { if (document.querySelector('.modal:not(.hidden)') || document.querySelector('#dlg:not(.hidden)')) return false; } catch (e) { }
  if (ly < 215 || ly > CH - 286) return false;             /* 상단 HUD·하단 조작부 무시 */
  if (typeof lonZoomHit === 'function' && lonZoomHit(lx, ly)) return false;
  if (typeof lonZoneHit === 'function' && lonZoneHit(lx, ly)) return false;
  if (typeof lonHomeHit === 'function' && lonHomeHit(lx, ly)) return false;
  const Z = LON.zoom || 1;
  lonViewCalc();
  const wx = LON.cam.x + (lx - VM.ox) / Z, wy = LON.cam.y + ly / Z;
  if (wx < LON_X0 || wx > LON_X1 || wy < 6 || wy > LON_H - 6) return false;
  let t = null;
  if (lonCanWalk(wx, wy, 17)) t = [wx, wy];
  else {
    /* 살짝 빗나간 탭은 26px 안의 가장 가까운 길 자리로. 길이 아니면(건물·물) 무시 */
    let bd = 1e9;
    for (let r = 5; r <= 26; r += 4) {
      for (let a = 0; a < 16; a++) {
        const th = a * Math.PI / 8, x = wx + Math.cos(th) * r, y = wy + Math.sin(th) * r;
        if (!lonCanWalk(x, y, 17)) continue;
        const dd = Math.hypot(x - wx, y - wy);
        if (dd < bd) { bd = dd; t = [x, y]; }
      }
      if (t) break;
    }
  }
  if (!t) return false;
  return lonGoTo(t[0], t[1], '', null);
}
cv.addEventListener('pointerdown', e => {
  if (S.mode !== 'port') return;
  const q = cvToLogical(e);
  if (lonZoomHit(q.x, q.y)) { LON_TAP.on = false; return; }
  if (lonZoneHit(q.x, q.y)) { LON_TAP.on = false; return; }
  if (lonHomeHit(q.x, q.y)) { LON_TAP.on = false; lonPanHome('에드워드 곁으로 돌아왔습니다'); return; }
  if (PINC.n === 1) { LON_TAP.on = false; PINC.id2 = e.pointerId; PINC.d0 = pincDist(); PINC.z0 = LON.zoom; PINC.cx = (PINC.x1 + q.x) / 2; PINC.cy = (PINC.y1 + q.y) / 2; PAN.on = false; return; }
  LON_TAP.on = true; LON_TAP.x = q.x; LON_TAP.y = q.y; LON_TAP.moved = 0;
  PAN.on = true; PAN.x = q.x; PAN.y = q.y; PAN.moved = 0;
  PINC.n = 1; PINC.x1 = q.x; PINC.y1 = q.y; PINC.id1 = e.pointerId;
}, { passive: true });
cv.addEventListener('pointermove', e => {
  if (S.mode !== 'port') return;
  const q = cvToLogical(e);
  /* 두 손가락 핀치 — 벌리면 확대, 오므리면 축소 (손가락 중심 고정) */
  if (PINC.n === 2) {
    if (e.pointerId === PINC.id1) { PINC.x1 = q.x; PINC.y1 = q.y; }
    else if (e.pointerId === PINC.id2) { PINC.x2 = q.x; PINC.y2 = q.y; }
    else return;
    const d = pincDist();
    if (PINC.d0 > 12 && d > 12) {
      const nz = clamp(PINC.z0 * d / PINC.d0, LON.zoomMin, LON.zoomMax);
      /* 핀치 전 중심 아래의 월드 점이 그대로 있도록 팬 보정 */
      const wx0 = LON.cam.x + (PINC.cx - VM.ox) / LON.zoom;
      const wy0 = LON.cam.y + PINC.cy / LON.zoom;
      LON.zoom = nz; LON.zoomT = nz;
      lonCamUpdate();
      const wx1 = LON.cam.x + (PINC.cx - VM.ox) / Math.max(.05, nz);
      const wy1 = LON.cam.y + PINC.cy / Math.max(.05, nz);
      LON.pan.x += (wx0 - wx1) * nz; LON.pan.y += (wy0 - wy1) * nz;
      lonPanClamp(); lonCamUpdate();
    }
    return;
  }
  if (!PAN.on) return;
  if (PAN.id != null && e.pointerId !== PAN.id) return;
  const dx = q.x - PAN.x, dy = q.y - PAN.y;
  PAN.x = q.x; PAN.y = q.y; PAN.id = e.pointerId;
  if (LON_TAP.on) LON_TAP.moved += Math.abs(dx) + Math.abs(dy);
  PAN.moved += Math.abs(dx) + Math.abs(dy);
  if (PAN.moved < 10) return;
  LON.pan.x -= dx; LON.pan.y -= dy;
  lonPanClamp(); lonCamUpdate();
}, { passive: true });
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) {
  cv.addEventListener(ev, e => {
    const wasTap = (ev === 'pointerup' && LON_TAP.on && LON_TAP.moved < 12 && PINC.n <= 1);
    if (ev !== 'pointerleave') LON_TAP.on = false;
    PAN.on = false; PAN.id = null;
    if (PINC.n === 2 && e && (e.pointerId === PINC.id1 || e.pointerId === PINC.id2)) { PINC.n = 0; PINC.d0 = 0; }
    else if (PINC.n === 1) { PINC.n = 0; }
    /* 1.1.29 (#2) — 드래그·핀치가 아닌 '탭'이면 그 자리로 걸어간다 */
    if (wasTap && S.mode === 'port' && e) { try { lonTapWalk(LON_TAP.x, LON_TAP.y); } catch (er) { } }
  }, { passive: true });
}

/* 핀치 상태 — 손가락 두 개 거리로 배율을 정한다 */
const PINC = { n: 0, id1: null, id2: null, x1: 0, y1: 0, x2: 0, y2: 0, d0: 0, z0: 1, cx: 0, cy: 0 };
function pincDist() {
  return Math.hypot(PINC.x2 - PINC.x1, PINC.y2 - PINC.y1);
}

/* ------------------------------------------------------------------ *
 * 12. 프레임 훅
 * ------------------------------------------------------------------ */
(function heroHooks() {
  const t0 = SCENES.port.tick;
  SCENES.port.tick = function (dt) { t0.call(this, dt); heroTick(dt); };
})();

/* 연기 · 깃발 — 그림 속 굴뚝 자리에만 */
function lonSmoke(t) {
  const cam = LON.cam;
  const P = [];
  const z1 = zoneById('z1'), z2 = zoneById('z2'), z3 = zoneById('z3'), z4 = zoneById('z4'), z5 = zoneById('z5');
  P.push([1.6 * 48, z1.y + 4.6 * 48], [21.0 * 48, z1.y + 4.5 * 48], [17.6 * 48, z1.y + 9.0 * 48]);
  P.push([6.4 * 48, z2.y + 2.0 * 48], [24.2 * 48, z2.y + 1.6 * 48]);
  P.push([2.6 * 48, z3.y + 1.2 * 48], [23.0 * 48, z3.y + 2.0 * 48]);
  P.push([3.4 * 48, z4.y + 0.6 * 48], [9.9 * 48, z4.y + 10.9 * 48], [12.1 * 48, z4.y + 0.5 * 48]);
  P.push([11.4 * 48, z5.y + 1.2 * 48], [21.0 * 48, z5.y + 0.8 * 48]);
  for (const s of P) {
    const sx = s[0] - cam.x, sy = s[1] - cam.y;
    if (sx < -80 || sx > CW + 80 || sy < -120 || sy > CH + 80) continue;
    for (let i = 0; i < 4; i++) {
      const k = (t * .22 + i * .22) % 1;
      const y = sy - 22 - k * 82;
      const x = sx + Math.sin(t * .8 + i * 1.7) * 11 + k * 13;
      ctx.save(); ctx.globalAlpha = (1 - k) * .17;
      ctx.fillStyle = '#cfd8e0';
      ctx.beginPath(); ctx.arc(x, y, 6 + k * 14, 0, TAU); ctx.fill(); ctx.restore();
    }
  }
}
function lonFlags(t) {
  const cam = LON.cam;
  const z4 = zoneById('z4'), z3 = zoneById('z3');
  const spots = [
    [8.20 * LT, z4.y + 5.6 * LT], [10.10 * LT, z4.y + 5.6 * LT],   /* 궁전 깃발대 */
    [16.20 * LT, z3.y + 13.2 * LT]
  ];
  for (const s of spots) {
    const sx = s[0] - cam.x, sy = s[1] - cam.y;
    if (sx < -60 || sx > CW + 60 || sy < -110 || sy > CH + 80) continue;
    ctx.save();
    ctx.strokeStyle = '#6b5426'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - 86); ctx.stroke();
    const w = 38, h = 24;
    const wave = Math.sin(t * 2.4 + s[0]) * 5;
    ctx.fillStyle = '#7d1f24';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 84);
    ctx.quadraticCurveTo(sx + w * .5, sy - 84 + wave, sx + w, sy - 78 + wave * .4);
    ctx.lineTo(sx + w, sy - 78 + h + wave * .4);
    ctx.quadraticCurveTo(sx + w * .5, sy - 78 + h + wave, sx, sy - 84 + h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8c878';
    ctx.fillRect(sx + w * .38, sy - 72 + wave * .5, 7, 7);
    ctx.restore();
  }
}
