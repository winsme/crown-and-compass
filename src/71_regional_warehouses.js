/* =========================================================================
   71 — 1.1.9 7대 권역 창고(보관 · 출고 · 보관비 · 전 창고 현황 · 증설) + 권역별 전용 창고지기 7인
        + 런던 「왕실 보험 거래소」 항차 1회 보험 + 환전·상회 / 플리머스 창고 문구 정리
   · 2026-12-27 (1.1.12) 7대 창고지기 인사 3종 · 소개 문구 한/영 통윤문
   · 7곳: 런던 · 리스본 · 베네치아 · 케이프타운 · 고아 · 부산포 · 아바나 (은행과 같은 7대 권역)
   · 창고: 항구마다 40칸(1회 유료 증설 +40칸 = 80칸 · 3,000 G) · 보관비 1칸당 30일 10 G
           (에디스 콜 탑승 시 8 G = −20%) · 보관비는 출고할 때 정산 · 금화가 부족해도 화물 압수 없음
           (부족분은 다음 출고 때, 부관 한마디 안내 — 자유 모드 #frvadv / 스토리 토스트)
   · 전 창고 현황: 7곳 어디에 무슨 화물을 몇 칸 묵어 뒀는지 한눈에 · 다른 항구에서 폭등(🔥)/호황(📈)이면 배지
   · 항구 지도 핀(📦 창고) → 실제 길(BFS) 자동 보행 → 문 앞 입장 → 창고지기 대화 → 창고 시트(3탭)
   · 런던 왕실 보험 거래소: 항차 1회 보험 — 보험료 = 배 화물 가치의 5%(에디스 콜 4%) · 최소 100 G
           해전 패배 · 난파 · 폭풍 피해 시 화물/수리 손실의 70% 자동 환급 · 다음 항구 무사 입항 시 자동 종료
           (스토리 2장 「청어와 사슬」 '서류 확인' 단서 토스트는 2장 진행 중 그대로 보존)
   · 저장 분리: S.wh(창고 7곳) · S.ins(보험) → 스토리(cac.m9save) · 자유(cac.freeSave) 각각의 s 안에 독립 기록
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* ---------------- 7대 권역 창고 · 창고지기 7인 ---------------- */
const WH_ORDER = ['london', 'lisbon', 'venice', 'capetown', 'goa', 'busanpo', 'havana'];
const WH_FIN = { cap: 40, capUp: 80, upCost: 3000, feeMonth: 10, feeMonthEdith: 8, period: 30,
  refund: 0.70, insRate: 0.05, insRateEdith: 0.04, insMin: 100 };

/* 실내 좌표 — 배경 720×960 · map dx0 dy215 · walk [44,480,676,860] · 문 [285,812,150,60] · 스폰 [360,845]
   top = 카운터 윗선(창고지기 발끝) · counterH = 카운터 띠 높이 · cratesL/R = 아래 양 모서리 짐 더미 */
const WH_GEOM = {
  london:   { top: 356, counterH: 118, cratesL: [24, 802, 128, 112], cratesR: [556, 798, 136, 116],
    flick: [[215, 170, 60, .22], [495, 175, 60, .22], [625, 225, 50, .20]] },
  lisbon:   { top: 368, counterH: 110, cratesL: [18, 780, 148, 126], cratesR: [552, 780, 140, 126],
    flick: [[255, 140, 54, .18], [505, 290, 48, .20], [45, 300, 44, .16], [665, 290, 44, .16]] },
  venice:   { top: 366, counterH: 114, cratesL: [14, 824, 136, 116], cratesR: [572, 844, 124, 96],
    flick: [[245, 215, 56, .22], [475, 220, 56, .22], [470, 270, 44, .18]] },
  capetown: { top: 368, counterH: 82, cratesL: [22, 788, 144, 122], cratesR: [552, 788, 138, 122],
    flick: [[470, 180, 56, .20], [400, 255, 46, .18], [140, 80, 50, .14], [360, 80, 50, .14], [575, 80, 50, .14]] },
  goa:      { top: 360, counterH: 102, cratesL: [32, 828, 158, 102], cratesR: [586, 842, 110, 88],
    flick: [[140, 110, 60, .22], [575, 105, 60, .22], [505, 290, 48, .20]] },
  busanpo:  { top: 365, counterH: 116, cratesL: [18, 782, 164, 142], cratesR: [546, 788, 150, 138],
    flick: [[615, 270, 56, .20], [520, 300, 44, .16]] },
  havana:   { top: 362, counterH: 114, cratesL: [22, 798, 164, 122], cratesR: [552, 798, 144, 122],
    flick: [[190, 135, 52, .20], [530, 135, 52, .20], [480, 225, 46, .18]] }
};

const WH_PORTS = {
  london: {
    id: 'london', city: { ko: '런던', en: 'London' }, reg: 'iberia', roomKey: 'wh_london', bg: 'room.wh_london',
    wh: { ko: '템스 항만 창고', en: 'Thames Quay Warehouse' },
    name: { ko: '톰 애벗', en: 'Tom Abbott' }, role: { ko: '템스 항구 창고지기', en: 'Thames quay warehouseman' },
    pt: 'wh_tom', dot: 'c.whdot_london', dotZ: 1.55,
    about: { ko: '템스 부두 서쪽 마당의 석조 창고. 왕립 은행이 돈을 다룬다면 이곳은 화물을 맡아 두는 곳이지요 — 배에 다 싣지 못한 짐은 여기 두고 천천히 정리하시지요.',
      en: 'A stone warehouse on the west yard of the Thames quay. If the Royal Bank handles money, this is where cargo rests — leave what your hold cannot take and settle it in your own time.' },
    greet: [
      ['어서 오십시오, 선장님. 템스 항만 창고입니다. 짐은 보관하고 장부는 정직하게 — 보관비는 1칸당 30일 10 G입니다.', 'Welcome, Captain — the Thames Quay Warehouse. Cargo rests here and the ledger stays honest: ten gold per slot for thirty days.'],
      ['배에 다 싣지 못한 짐은 여기 두었다가 다음 항차에 찾아가시지요. 40칸까지 맡아 둡니다.', 'Leave what your hold cannot take and collect it next voyage. I have forty slots for you.'],
      ['일곱 항구 창고가 모두 이 장부로 이어져 있습니다. 어느 항구에 무엇을 묻어 두었는지 「전 창고 현황」에서 한눈에 보시게요.', 'All seven port warehouses share this ledger — “All warehouses” shows at a glance what rests where.']
    ]
  },
  lisbon: {
    id: 'lisbon', city: { ko: '리스본', en: 'Lisbon' }, reg: 'iberia', roomKey: 'm8rr_iberia_wh', bg: 'room.wh_lisbon',
    wh: { ko: '리스본 상인 창고', en: 'Lisbon Merchants’ Warehouse' },
    name: { ko: '마누엘', en: 'Manuel' }, role: { ko: '이베리아 창고지기', en: 'Iberian warehouseman' },
    pt: 'wh_manuel', dot: 'c.whdot_lisbon', dotZ: 1.40,
    about: { ko: '아줄레주 타일 벽에 오크통과 소금 자루가 쌓인 창고입니다. 신대륙의 은과 향신료가 주인을 기다리는 동안 이곳에서 쉬어 가지요.',
      en: 'A warehouse of azulejo tiles, oak casks and salt sacks. Silver and spice from the New World rest here while they wait for a buyer.' },
    greet: [
      ['리스본 창고에 오신 것을 환영합니다. 통은 오크, 장부는 정확 — 보관비는 1칸당 30일 10 G입니다.', 'Welcome to the Lisbon warehouse. Oak for the casks, exactness for the ledger — ten gold per slot for thirty days.'],
      ['소금이든 향신료든 젖은 갑판에 두면 금세 상합니다. 여기 맡기면 마른 채로 기다리지요.', 'Salt or spice, left on a wet deck it spoils. Leave it here and it waits dry.'],
      ['일곱 항구가 한 장부를 씁니다. 리스본에 묻어 둔 짐이 다른 항구에서 폭등하면 「전 창고 현황」에 붉게 표시되지요.', 'Seven ports share one ledger. If cargo resting here spikes in another harbour, “All warehouses” flags it.']
    ]
  },
  venice: {
    id: 'venice', city: { ko: '베네치아', en: 'Venice' }, reg: 'med', roomKey: 'm8rr_med_wh', bg: 'room.wh_venice',
    wh: { ko: '산마르코 향신료 창고', en: 'San Marco Spice Warehouse' },
    name: { ko: '피아', en: 'Pia' }, role: { ko: '베네치아 향신료 창고지기', en: 'Venetian spice warehouseman' },
    pt: 'wh_pia', dot: 'c.whdot_venice', dotZ: 1.55,
    about: { ko: '아치 아래 향신료 자루와 유리병이 가지런한 창고. 베네치아의 상인들은 값이 오를 때까지 짐을 여기 묵혀 두고 기다리지요.',
      en: 'Spice sacks and glass flasks lined beneath pointed arches. Venetian merchants leave their goods here and wait for the price to rise.' },
    greet: [
      ['베네치아 창고입니다. 후추는 습기를, 유리병은 충격을 싫어하지요 — 그래서 둘 다 여기 있습니다.', 'The Venetian warehouse. Pepper hates damp and glass hates a knock — which is why they both live here.'],
      ['보관비는 1칸당 30일 10 G. 값을 기다리느라 묵혀 둔 짐이 아깝지 않을 값이지요.', 'Ten gold per slot for thirty days — a fair price for cargo you are holding out for.'],
      ['전 창고 현황을 보시면 다른 항구에서 폭등한 품목이 어디 묶여 있는지 바로 알 수 있어요.', 'Check “All warehouses”: you will see at once where goods that spiked elsewhere are resting.']
    ]
  },
  capetown: {
    id: 'capetown', city: { ko: '케이프타운', en: 'Cape Town' }, reg: 'africa', roomKey: 'm8rr_africa_wh', bg: 'room.wh_capetown',
    wh: { ko: '희망봉 하역 창고', en: 'Cape Wharf Warehouse' },
    name: { ko: '테보', en: 'Tebo' }, role: { ko: '희망봉 창고지기', en: 'Cape Town warehouseman' },
    pt: 'wh_tebo', dot: 'c.whdot_capetown', dotZ: 1.55,
    about: { ko: '붉은 사암 벽과 나무 상자가 어울리는 하역 창고입니다. 희망봉을 도는 배들이 가장 먼저 들르는 곳이지요.',
      en: 'A loading shed of red sandstone and timber crates. Every ship that rounds the Cape stops here first.' },
    greet: [
      ['어서 오게, 선장! 희망봉 하역 창고일세. 보관비는 1칸당 30일 10 G — 여긴 바람이 세니 짐은 안에 두는 게 낫지.', 'Welcome, Captain! Cape Wharf Warehouse. Ten gold a slot for thirty days — the wind here is fierce, so leave your cargo indoors.'],
      ['긴 항해 끝에 화물칸이 모자랄 땐 여기 맡겨 두고 가볍게 떠나게!', 'Short on hold space after a long haul? Leave it here with me and sail light!'],
      ['저 바다 건너 아바나와 고아가 같은 장부를 쓴다더군. 신기한 세상이야!', 'They say Havana and Goa across the water keep the same ledger. Strange days indeed!']
    ]
  },
  goa: {
    id: 'goa', city: { ko: '고아', en: 'Goa' }, reg: 'india_sea', roomKey: 'm8rr_india_sea_wh', bg: 'room.wh_goa',
    wh: { ko: '고아 향신료 자루 창고', en: 'Goa Spice Sack Warehouse' },
    name: { ko: '프리야', en: 'Priya' }, role: { ko: '고아 향신료 창고지기', en: 'Goa spice warehouseman' },
    pt: 'wh_priya', dot: 'c.whdot_goa', dotZ: 1.55,
    about: { ko: '붉은 라테라이트 아치 아래 후추와 정향 자루가 산처럼 쌓인 창고. 인도양의 향신료가 이곳에서 시세를 기다립니다.',
      en: 'Sacks of pepper and cloves heaped beneath red laterite arches. The Indian Ocean’s spice waits here for its price.' },
    greet: [
      ['고아 창고에 오신 것을 환영합니다. 향신료는 자루로 세고, 보관비는 1칸당 30일 10 G로 셉니다.', 'Welcome to the Goa warehouse. Spice is counted in sacks, and storage at ten gold a slot for thirty days.'],
      ['후추 자루가 넘치면 여기 내려 놓으세요. 비에 젖은 자루는 값을 잃습니다.', 'When the pepper sacks overflow, set them down here. A wet sack loses its price.'],
      ['전 창고 현황에 다른 항구의 폭등이 뜨면, 제가 먼저 「팔아 보시겠습니까?」 하고 묻는 셈이지요.', 'When “All warehouses” flags a spike in another harbour, think of it as me asking whether you mean to sell.']
    ]
  },
  busanpo: {
    id: 'busanpo', city: { ko: '부산포', en: 'Busanpo' }, reg: 'korea', roomKey: 'm8rr_korea_wh', bg: 'room.wh_busanpo',
    wh: { ko: '부산포 객주 창고', en: 'Busanpo Gaekju Storehouse' },
    name: { ko: '정순덕', en: 'Jeong Sunduk' }, role: { ko: '부산포 창고지기', en: 'Busanpo storekeeper' },
    pt: 'wh_sunduk', dot: 'c.whdot_busanpo', dotZ: 1.55,
    about: { ko: '대들보와 한지 창 아래 청자와 인삼, 베 자루가 놓인 조선 객주 창고. 장삿배의 짐이 다음 장이 열릴 때까지 이곳에서 잠을 잡지요.',
      en: 'A Joseon gaekju storehouse of timber beams, paper windows, celadon and ginseng. Merchant cargo sleeps here until the next market.' },
    greet: [
      ['어서 오시게. 부산포 객주 창고일세. 보관비는 1칸당 30일 10 G — 자루는 바닥에서 띄워 두었네.', 'Welcome. The Busanpo gaekju storehouse. Ten gold per slot for thirty days — I set every sack off the floor.'],
      ['짐이 배를 넘치면 여기 맡겨 두게. 청자든 인삼이든 내가 지켜 보겠네.', 'When the cargo overflows the ship, leave it here. Celadon or ginseng, I will keep a careful eye on it.'],
      ['일곱 바다가 한 장부를 쓴다니 기이한 세상일세. 다른 항구에 폭등이 뜨면 「전 창고 현황」을 살펴보게.', 'Seven seas sharing one ledger — a curious age. When a spike shows at another port, look to “All warehouses”.']
    ]
  },
  havana: {
    id: 'havana', city: { ko: '아바나', en: 'Havana' }, reg: 'caribbean', roomKey: 'm8rr_caribbean_wh', bg: 'room.wh_havana',
    wh: { ko: '아바나 은화 창고', en: 'Havana Silver Warehouse' },
    name: { ko: '페드로', en: 'Pedro' }, role: { ko: '카리브 창고지기', en: 'Caribbean warehouseman' },
    pt: 'wh_pedro', dot: 'c.whdot_havana', dotZ: 1.55,
    about: { ko: '사탕수수 자루와 은궤가 함께 놓인 카리브 목조 창고. 보물선단이 뜨기 전, 아바나의 짐은 모두 이곳에서 기다리지요.',
      en: 'A Caribbean timber warehouse of sugar sacks and silver chests. Before the treasure fleet sails, all Havana’s cargo waits here.' },
    greet: [
      ['아바나 창고에 오신 것을 환영합니다! 해가 뜨거우니 짐은 그늘에 두는 게 좋지요 — 보관비는 1칸당 30일 10 G입니다.', 'Welcome to the Havana warehouse! The sun is hot, so cargo belongs in the shade — ten gold per slot for thirty days.'],
      ['은궤든 설탕 자루든, 다 챙길 수 없으면 여기 맡겨 두세요. 열쇠는 제가 지킵니다.', 'Silver chests or sugar sacks — if you cannot carry it all, leave it with me. I keep the key.'],
      ['전 창고 현황을 보면 다른 항구의 폭등이 한눈에 들어옵니다. 이 더위에도 장부는 서늘하게 적지요.', '“All warehouses” shows every spike in other harbours at a glance. Even in this heat, the ledger stays cool.']
    ]
  }
};
function whSlTxt(n) { return LANG === 'en' ? (num(n) + ' slot' + (n === 1 ? '' : 's')) : (num(n) + '칸'); }
function whPortList() { return WH_ORDER.slice(); }
function whPortName(pid) { const B = WH_PORTS[pid]; return B ? B.wh.ko : pid; }

/* ---------------- 상태 · 계산 ---------------- */
function whToday() {
  try { if (typeof bankToday === 'function') return bankToday(); } catch (e) { }
  return (S.year || 1588) * 360 + ((S.mon || 1) - 1) * 30 + (S.day || 1);
}
function whEdith() { try { return !!(S.crewAboard && S.crewAboard.beatrice); } catch (e) { return false; } }
function whRate() { return whEdith() ? WH_FIN.feeMonthEdith : WH_FIN.feeMonth; }
function whEnsure() {
  try {
    if (typeof S === 'undefined' || !S) return null;
    if (!S.wh || typeof S.wh !== 'object') S.wh = { p: {} };
    if (!S.wh.p || typeof S.wh.p !== 'object') S.wh.p = {};
    if (typeof S.wh.tx !== 'number') S.wh.tx = 0;
    return S.wh;
  } catch (e) { return null; }
}
function whPort(pid) {
  const w = whEnsure(); if (!w) return null;
  let P = w.p[pid];
  if (!P || typeof P !== 'object') P = w.p[pid] = {};
  if (!P.items || typeof P.items !== 'object') P.items = {};
  if (typeof P.cap !== 'number' || !isFinite(P.cap)) P.cap = WH_FIN.cap;
  if (!P.up) P.up = P.cap >= WH_FIN.capUp ? 1 : 0;
  if (typeof P.day !== 'number' || !isFinite(P.day)) P.day = whToday();
  if (typeof P.due !== 'number' || !isFinite(P.due)) P.due = 0;
  if (typeof P.paid !== 'number' || !isFinite(P.paid)) P.paid = 0;
  if (typeof P.tx !== 'number') P.tx = 0;
  return P;
}
function whSlots(pid) {
  const P = whPort(pid); if (!P) return 0;
  let n = 0;
  for (const gid in P.items) {
    const it = P.items[gid], g = (typeof TR_GOOD_BY_ID !== 'undefined') ? TR_GOOD_BY_ID[gid] : null;
    if (!it || !(it.qty > 0) || !g) continue;
    n += it.qty * g.vol;
  }
  return n;
}
function whCount(pid) {
  const P = whPort(pid); if (!P) return 0;
  let n = 0; for (const gid in P.items) n += (P.items[gid] && P.items[gid].qty) || 0;
  return n;
}
function whCap(pid) { const P = whPort(pid); return P ? P.cap : WH_FIN.cap; }
/* 경과일만큼 보관비 적립 — 그 시점에 창고에 있는 칸 수 × 요율(에디스 콜 탑승 시 8 G/칸·30일) */
function whAccrue(pid, today) {
  const P = whPort(pid); if (!P) return P;
  if (today == null) today = whToday();
  const d = today - P.day;
  if (d > 0) {
    const s = whSlots(pid);
    if (s > 0) P.due += d * s * whRate() / WH_FIN.period;
    P.day = today;
  }
  return P;
}
function whSync() {
  const w = whEnsure(); if (!w) return null;
  const today = whToday();
  for (const pid of WH_ORDER) whAccrue(pid, today);
  return w;
}
function whDueTxt(pid) { const P = whPort(pid); return P ? Math.round(P.due || 0) : 0; }
function whDueTotal() { let t = 0; for (const pid of WH_ORDER) t += Math.round(whPort(pid).due || 0); return t; }
function whUsedTotal() { let t = 0; for (const pid of WH_ORDER) t += whSlots(pid); return t; }
function whCapTotal() { let t = 0; for (const pid of WH_ORDER) t += whCap(pid); return t; }

/* 저장 — 자유(cac.freeSave) / 스토리(cac.m9save) 각각의 슬롯에만 */
function whMarkSave() { try { if (typeof window.m9AutoSave === 'function') window.m9AutoSave(); } catch (e) { } }

/* ---------------- 보관 · 출고 · 정산 · 증설 ---------------- */
function whStore(pid, gid, qty, silent) {
  whSync();
  const P = whPort(pid); const g = (typeof TR_GOOD_BY_ID !== 'undefined') ? TR_GOOD_BY_ID[gid] : null;
  const c = (S.cargo && S.cargo[gid]) ? S.cargo[gid] : null;
  if (!P || !g || !c || !(c.qty > 0)) return { ok: false, why: 'none' };
  const free = Math.max(0, P.cap - whSlots(pid));
  let n = (qty == null || qty < 0) ? c.qty : Math.floor(qty);
  n = Math.min(n, c.qty);
  if (Math.floor(free / g.vol) < n) n = Math.floor(free / g.vol);
  if (n <= 0) {
    toast(T('창고가 가득 찼습니다 — ' + P.cap + '칸 (안내 · 증설에서 증설 가능)', 'Warehouse full — ' + P.cap + ' slots (expand in Info)'), 2200);
    return { ok: false, why: 'full' };
  }
  const w = P.items[gid] || (P.items[gid] = { qty: 0, avg: 0 });
  w.avg = (w.avg * w.qty + c.avg * n) / (w.qty + n);
  w.qty += n;
  c.qty -= n;
  if (c.qty <= 0) delete S.cargo[gid];
  P.tx++; S.wh.tx++;
  if (!silent) {
    try { if (typeof sfx === 'function') sfx('click', .2); } catch (e) { }
    try { if (typeof syncHUD === 'function') syncHUD(); } catch (e) { }
    toast(T('📦 ' + trGoodName(g) + ' ×' + n + ' 맡겼습니다 — ' + whSlots(pid) + ' / ' + P.cap + '칸', '📦 Stored ' + trGoodName(g) + ' ×' + n + ' — ' + whSlots(pid) + ' / ' + P.cap + ' slots'), 1900);
  }
  whMarkSave();
  return { ok: true, qty: n };
}
function whSettle(pid, silent) {
  const P = whPort(pid); if (!P) return { ok: false };
  whAccrue(pid);
  const bill = Math.round(P.due || 0);
  if (bill <= 0) return { ok: true, bill: 0, paid: 0, left: 0 };
  const gold = Math.floor(S.gold || 0);
  const pay = Math.min(gold, bill);
  S.gold = Math.max(0, gold - pay);
  P.due = Math.max(0, P.due - pay);
  P.paid += pay;
  const left = Math.max(0, bill - pay);
  try { if (typeof sfx === 'function') sfx('coin', .2); } catch (e) { }
  try { if (typeof syncHUD === 'function') syncHUD(); } catch (e) { }
  if (left > 0 && !silent) whArrearsNotice(pid, bill, pay, left);
  return { ok: true, bill: bill, paid: pay, left: left };
}
/* 보관비 미납 — 물건 압수 없음 · 부관 한마디(자유 모드 #frvadv, 스토리 토스트) */
function whArrearsNotice(pid, bill, pay, left) {
  try {
    if (typeof freeOn === 'function' && freeOn() && typeof freeAdvisorMoment === 'function') {
      if (freeAdvisorMoment('whfee', { pid: pid, bill: bill, pay: pay, left: left })) return true;
    }
  } catch (e) { }
  try {
    toast(T('📦 보관비 ' + num(bill) + ' G 중 ' + num(pay) + ' G를 정산했습니다 — ' + num(left) + ' G는 남은 보관비로 이월합니다 (화물 압수 없음)', '📦 Paid ' + num(pay) + ' G of ' + num(bill) + ' G storage fee — ' + num(left) + ' G carried over (no cargo seized)'), 3000);
  } catch (e) { }
  return false;
}
function whTake(pid, gid, qty, silent) {
  whSync();
  const P = whPort(pid); const g = (typeof TR_GOOD_BY_ID !== 'undefined') ? TR_GOOD_BY_ID[gid] : null;
  const w = P ? P.items[gid] : null;
  if (!P || !g || !w || !(w.qty > 0)) return { ok: false, why: 'none' };
  let n = (qty == null || qty < 0) ? w.qty : Math.floor(qty);
  n = Math.min(n, w.qty);
  const free = Math.max(0, trCargoMax() - trCargoUsed());
  if (Math.floor(free / g.vol) < n) n = Math.floor(free / g.vol);
  if (n <= 0) {
    toast(T('화물칸이 부족합니다 — 배에 실을 자리가 없습니다', 'Not enough cargo space on your ship'), 2200);
    return { ok: false, why: 'cargo' };
  }
  const c = (S.cargo && S.cargo[gid]) ? S.cargo[gid] : (S.cargo[gid] = { qty: 0, avg: 0 });
  c.avg = (c.avg * c.qty + w.avg * n) / (c.qty + n);
  c.qty += n;
  w.qty -= n;
  if (w.qty <= 0) delete P.items[gid];
  P.tx++; S.wh.tx++;
  if (silent) { try { if (typeof syncHUD === 'function') syncHUD(); } catch (e) { } whMarkSave(); return { ok: true, qty: n, settled: null }; }
  const st = whSettle(pid);       /* 출고할 때 보관비 정산(부족분은 이월 + 부관 안내) */
  try { if (typeof syncHUD === 'function') syncHUD(); } catch (e) { }
  const feeTxt = (st && st.bill > 0) ? T(' · 보관비 ' + num(st.paid) + ' G 정산' + (st.left > 0 ? ' (' + num(st.left) + ' G 이월)' : ''), ' · storage fee ' + num(st.paid) + ' G settled' + (st.left > 0 ? ' (' + num(st.left) + ' G carried over)' : '')) : '';
  toast(T('📦 ' + trGoodName(g) + ' ×' + n + ' 배에 실었습니다 — 적재 ' + trCargoUsed() + ' / ' + trCargoMax() + '칸', '📦 Loaded ' + trGoodName(g) + ' ×' + n + ' — hold ' + trCargoUsed() + ' / ' + trCargoMax()) + feeTxt, 2600);
  whMarkSave();
  return { ok: true, qty: n, settled: st };
}
function whExpand(pid) {
  whSync();
  const P = whPort(pid); if (!P) return { ok: false };
  if (P.up || P.cap >= WH_FIN.capUp) { toast(T('이미 증설된 창고입니다 (80칸)', 'This warehouse is already expanded (80 slots)'), 1800); return { ok: false, why: 'max' }; }
  if (Math.floor(S.gold || 0) < WH_FIN.upCost) {
    toast(T('금화가 부족합니다 — 증설에 ' + num(WH_FIN.upCost) + ' G 필요', 'Not enough gold — ' + num(WH_FIN.upCost) + ' G needed to expand'), 2200);
    return { ok: false, why: 'gold' };
  }
  S.gold -= WH_FIN.upCost;
  P.cap = WH_FIN.capUp; P.up = 1;
  P.tx++; S.wh.tx++;
  try { if (typeof sfx === 'function') sfx('coin', .4); } catch (e) { }
  try { if (typeof syncHUD === 'function') syncHUD(); } catch (e) { }
  toast(T('📦 ' + WH_PORTS[pid].wh.ko + ' 증설 완료 — 40칸 → 80칸', '📦 ' + WH_PORTS[pid].wh.en + ' expanded — 40 → 80 slots'), 2400);
  whMarkSave();
  return { ok: true, cap: P.cap };
}

/* 다른 항구에서 폭등/호황 — 보관 중인 교역품의 분류(cat) 상태를 7대 창고 항구에서 살핀다 */
function whBoomFor(gid, curPid) {
  try {
    const g = (typeof TR_GOOD_BY_ID !== 'undefined') ? TR_GOOD_BY_ID[gid] : null;
    if (!g || typeof trCatState !== 'function') return null;
    let boom = null;
    for (const op of WH_ORDER) {
      if (op === curPid) continue;
      let st = 'calm';
      try { st = trCatState(op, g.cat).st; } catch (e) { continue; }
      if (st === 'spike') return { st: 'spike', pid: op };
      if (st === 'boom' && !boom) boom = { st: 'boom', pid: op };
    }
    return boom;
  } catch (e) { return null; }
}

/* ---------------- 항차 1회 보험 (런던 왕실 보험 거래소) ---------------- */
function insEnsure() {
  try {
    if (typeof S === 'undefined' || !S) return null;
    if (!S.ins || typeof S.ins !== 'object') S.ins = { active: 0 };
    const I = S.ins;
    if (typeof I.active !== 'number') I.active = I.active ? 1 : 0;
    if (typeof I.prem !== 'number') I.prem = 0;
    if (typeof I.claims !== 'number') I.claims = 0;
    return I;
  } catch (e) { return null; }
}
function insActive() { try { return !!(S.ins && S.ins.active); } catch (e) { return false; } }
function insEdith() { return whEdith(); }
function insRate() { return insEdith() ? WH_FIN.insRateEdith : WH_FIN.insRate; }
function insCargoValue(portId) {
  let v = 0;
  try {
    if (typeof trInit === 'function') trInit();
    const pid = portId || 'london';
    for (const gid in (S.cargo || {})) {
      const c = S.cargo[gid]; if (!c || !(c.qty > 0)) continue;
      if (typeof trSellPrice === 'function') v += c.qty * trSellPrice(pid, gid);
      else v += c.qty * (c.avg || 0);
    }
  } catch (e) { }
  return Math.round(v);
}
function insPremium(portId) {
  const val = insCargoValue(portId || 'london');
  return Math.max(WH_FIN.insMin, Math.round(val * insRate()));
}
function insBuy(portId) {
  const I = insEnsure(); if (!I) return { ok: false };
  portId = portId || 'london';
  if (I.active) { toast(T('이미 항차 보험이 유효합니다 — 다음 항구 입항 전까지 그대로입니다', 'Your voyage insurance is already active until the next port'), 2200); return { ok: false, why: 'active' }; }
  const prem = insPremium(portId), val = insCargoValue(portId);
  if (Math.floor(S.gold || 0) < prem) {
    toast(T('금화가 부족합니다 — 보험료 ' + num(prem) + ' G 필요', 'Not enough gold — premium ' + num(prem) + ' G'), 2200);
    return { ok: false, why: 'gold' };
  }
  S.gold -= prem;
  S.ins = { active: 1, prem: prem, val: val, rate: insRate(), day: whToday(), port: portId, claims: 0 };
  try { if (typeof sfx === 'function') sfx('coin', .35); } catch (e) { }
  try { if (typeof syncHUD === 'function') syncHUD(); } catch (e) { }
  toast(T('🛡 왕실 항차 보험 가입 — 보험료 -' + num(prem) + ' G · 해전 패배·난파·폭풍 손실의 70% 자동 환급 · 다음 항구 무사 입항 시 종료',
    '🛡 Royal voyage insurance — premium −' + num(prem) + ' G · 70% refund on battle defeat, shipwreck or storm loss · ends on next safe landfall'), 3200);
  whMarkSave();
  return { ok: true, prem: prem, val: val };
}
function insEnd(silent) {
  const I = insEnsure(); if (!I) return false;
  if (!I.active) return false;
  I.active = 0;
  I.endedDay = whToday();
  if (!silent) whMarkSave();
  return true;
}
/* 손실의 70% 자동 환급 — 해전 패배 · 난파 · 폭풍 피해 */
function insClaim(loss, cause) {
  const I = insEnsure();
  if (!I || !I.active) return 0;
  loss = Math.round(loss || 0);
  if (loss <= 0) return 0;
  const payout = Math.round(loss * WH_FIN.refund);
  S.gold += payout; I.claims = (I.claims || 0) + payout;
  I.last = { cause: cause || '', loss: loss, payout: payout, day: whToday() };
  try { if (typeof goldWhy === 'function') goldWhy('왕실 보험금', 'royal insurance'); } catch (e) { }
  try { if (typeof syncHUD === 'function') syncHUD(); } catch (e) { }
  const cn = cause === 'battle' ? T('해전 패배', 'battle defeat') : cause === 'wreck' ? T('난파', 'shipwreck') : T('폭풍 피해', 'storm damage');
  const cen = cause === 'battle' ? 'battle defeat' : cause === 'wreck' ? 'shipwreck' : 'storm damage';
  const msg = T('🛡 왕실 보험금 +' + num(payout) + ' G — ' + cn + ' 손실 ' + num(loss) + ' G의 70% 자동 환급',
    '🛡 Royal insurance payout +' + num(payout) + ' G — 70% of the ' + num(loss) + ' G ' + cen + ' loss refunded');
  try { toast(msg, 3200); } catch (e) { }
  if (cause !== 'wreck') {
    try { if (typeof freeOn === 'function' && freeOn() && typeof freeAdvisorMoment === 'function') freeAdvisorMoment('insclaim', { amt: payout, cause: cause, loss: loss }); } catch (e) { }
  }
  whMarkSave();
  return payout;
}
/* 해전 패배 - 패배 직전 화물 스냅샷으로 유실 가치(매입가)를 계산 */
function insCargoSnap() {
  const o = {};
  try { for (const gid in (S.cargo || {})) { const c = S.cargo[gid]; if (c && c.qty > 0) o[gid] = { qty: c.qty, avg: c.avg || 0 }; } } catch (e) { }
  return o;
}
function insSnapLoss(snap) {
  let v = 0;
  try {
    for (const gid in (snap || {})) {
      const a = snap[gid], b = S.cargo && S.cargo[gid];
      const lost = Math.max(0, a.qty - ((b && b.qty) || 0));
      if (lost > 0) v += lost * (a.avg || 0);
    }
  } catch (e) { }
  return Math.round(v);
}

/* ---------------- 항구 지도 핀 (📦 창고) ---------------- */
function whIsRoomOf(b) { return !!(b && (b.room === 'wh_london' || b.room === 'warehouse' || b.id === 'warehouse')); }
function whCityNow() {
  try {
    const m = (typeof S !== 'undefined' && S && S.mode) || '';
    if (m.indexOf('wh_') === 0) { const pid = m.slice(3); if (WH_PORTS[pid]) return pid; }
    const mm = /^m8c_([a-z_]+)_(\d+)$/.exec(m);
    if (mm && WH_PORTS[mm[1]]) return mm[1];
  } catch (e) { }
  try { if (typeof M8C !== 'undefined' && M8C && M8C.id && WH_PORTS[M8C.id]) return M8C.id; } catch (e) { }
  return 'london';
}

/* ---------------- CSS (교역소 문법 통일 — 다크 네이비 행 카드 · 황동 · 최소 19u · 고아 줄바꿈 0) ---------------- */
function whInjectCSS() {
  if (typeof document === 'undefined' || document.getElementById('whcss')) return;
  try { if (typeof bankInjectCSS === 'function') bankInjectCSS(); } catch (e) { }
  const st = document.createElement('style'); st.id = 'whcss';
  st.textContent =
    /* 1.1.10 — 시트 제목 바 우측 우대 칩 (에디스 콜) */
    '.whchip{margin-left:auto;flex:0 0 auto;align-self:center;display:inline-block;padding:calc(var(--u)*2) calc(var(--u)*9);border-radius:calc(var(--u)*14);border:calc(var(--u)*1.2) solid #c9a24b;background:#2b1f0e;color:#f6d57a;font-size:calc(var(--u)*17);font-weight:700;line-height:1.3;white-space:nowrap;letter-spacing:0}' +
    /* 품목 이름 옆 배지(🔥 폭등 / 📈 호황) · 선택 수량 · 지금 여기 */
    '.whbdg{display:inline-block;margin-left:calc(var(--u)*5);padding:0 calc(var(--u)*5);border-radius:calc(var(--u)*4);font-size:calc(var(--u)*15.5);line-height:1.55;font-weight:800;white-space:nowrap;vertical-align:middle}' +
    '.whbdg.spike{color:#ffad82;background:rgba(74,32,19,.85);border:calc(var(--u)*1) solid #d46b3e}' +
    '.whbdg.boom{color:#8be7b0;background:rgba(23,54,38,.85);border:calc(var(--u)*1) solid #3fa36d}' +
    '.whsel{color:#ffe6ab;font-weight:700}' +
    '.whhere{font-style:normal;margin-left:calc(var(--u)*6);padding:0 calc(var(--u)*5);border-radius:calc(var(--u)*4);font-size:calc(var(--u)*15);font-weight:800;color:#3a1e04;background:linear-gradient(180deg,#f7d488,#d79a3c);white-space:nowrap;vertical-align:middle}' +
    /* 현황 탭 — 항구별 품목 줄 + 폭등/호황 배지 */
    '.whpgi{display:flex;flex-direction:column;gap:calc(var(--u)*3);margin-top:calc(var(--u)*5);padding-top:calc(var(--u)*5);border-top:calc(var(--u)*1) dashed rgba(201,163,83,.3)}' +
    '.whpgr{display:flex;flex-wrap:wrap;align-items:center;gap:calc(var(--u)*3) calc(var(--u)*5);font-size:calc(var(--u)*19);line-height:1.3;color:#e2d5b8;min-width:0}' +
    '.whpgr b{color:#ffe6ab;font-size:calc(var(--u)*20);white-space:nowrap}' +
    '.whpgr i{font-style:normal;color:#a99a76;font-size:calc(var(--u)*17.5);white-space:nowrap}' +
    '.whbadge2{display:inline-block;padding:calc(var(--u)*1) calc(var(--u)*6);border-radius:calc(var(--u)*4);font-size:calc(var(--u)*16);line-height:1.35;font-weight:800;white-space:nowrap}' +
    '.whbadge2.spike{color:#ffad82;background:rgba(74,32,19,.85);border:calc(var(--u)*1) solid #d46b3e}' +
    '.whbadge2.boom{color:#8be7b0;background:rgba(23,54,38,.85);border:calc(var(--u)*1) solid #3fa36d}' +
    /* 안내 탭 · 보험 시트 공용 규칙 카드 */
    '.whrules{border-radius:calc(var(--u)*8);border:calc(var(--u)*1.2) solid rgba(201,163,83,.36);background:linear-gradient(180deg,rgba(24,30,46,.86),rgba(10,14,24,.92));padding:calc(var(--u)*3) calc(var(--u)*10);margin-bottom:calc(var(--u)*8)}' +
    '.whkv{display:flex;justify-content:space-between;align-items:baseline;gap:calc(var(--u)*8);padding:calc(var(--u)*5) 0;border-bottom:calc(var(--u)*1) solid rgba(201,163,83,.18);font-size:calc(var(--u)*19);line-height:1.35}' +
    '.whkv:last-child{border-bottom:none}' +
    '.whkv span{color:#a7b4c9;flex:0 0 auto;white-space:nowrap}' +
    '.whkv span i{font-style:normal;font-size:calc(var(--u)*16.5);color:#8f8168}' +
    '.whkv b{color:#ffe6ab;font-weight:700;text-align:right;min-width:0;white-space:nowrap}' +
    '.whkv b.gold{color:#ffe39a}' +
    '.whkv b.warn{color:#ff9f7a}' +
    /* 이전 시트에서 쓰던 카드 클래스(환전 · 상회 · 플리머스 안내 시트 공용) */
    '.whcard{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*6) calc(var(--u)*12);padding:calc(var(--u)*9) calc(var(--u)*11);border-radius:calc(var(--u)*6);border:calc(var(--u)*1.2) solid rgba(201,163,83,.34);background:rgba(23,17,10,.6);margin-bottom:calc(var(--u)*6)}' +
    '.whk{min-width:0}.whk span{display:block;font-size:calc(var(--u)*20);line-height:1.2;color:#c3b491;white-space:nowrap}' +
    '.whk b{display:block;margin-top:calc(var(--u)*1);color:#ffe6ab;font-size:calc(var(--u)*25);line-height:1.2;white-space:nowrap}' +
    '.whk b.warn{color:#ff9f7a}' +
    '.whabout{font-size:calc(var(--u)*21);line-height:1.55;color:#e2d5b8}' +
    /* 보험 하단 버튼 — 보험료가 네 자리여도 한 줄에 들어가게 살짝 작게 */
    '.trfoot .tf3.insf .trb{font-size:calc(var(--u)*21)}';
  document.head.appendChild(st);
}

/* =========================================================================
   1.1.10 — 창고 시트: 교역소(29_trade.js)와 같은 문법
   · 제목 1줄(📦 런던 창고 · 맡기기) · 탭 4개(맡기기 · 찾기 · 현황 · 안내) · 숫자 요약 1줄(금화 · 창고 · 배 · 보관비)
   · 품목 줄(다크 네이비 카드) 탭 → [최저] [−] [직접 숫자 입력] [+] [MAX] 펼침 → 하단 고정 바 실시간(선택 N종 · M개 · 배 X→Y / 창고 A→B)
   · [초기화] [맡기기 확정 / 찾기 확정] [닫기]
   ========================================================================= */
const WH_CART = { pid: null, tab: null, sel: {}, open: null };
let _whLastTab = null;
function whCartClear() { WH_CART.sel = {}; WH_CART.open = null; }
function whCartKinds() { let n = 0; for (const k in WH_CART.sel) if (WH_CART.sel[k] > 0) n++; return n; }
function whCartQty() { let n = 0; for (const k in WH_CART.sel) n += (WH_CART.sel[k] || 0); return n; }
function whCartSlots() { let s = 0; for (const k in WH_CART.sel) { const q = WH_CART.sel[k] || 0; const g = TR_GOOD_BY_ID[k]; if (q > 0 && g) s += q * g.vol; } return s; }
function whCartOtherSlots(exceptGid) { let s = 0; for (const k in WH_CART.sel) { if (k === exceptGid) continue; const q = WH_CART.sel[k] || 0; const g = TR_GOOD_BY_ID[k]; if (q > 0 && g) s += q * g.vol; } return s; }
/* 실제 가능한 최대 수량 — 보유 수량 · 남은 창고/배 칸(다른 품목 선택분 빼고) */
function whCartMax(pid, tab, gid) {
  whSync();
  const P = whPort(pid); const g = TR_GOOD_BY_ID[gid]; if (!P || !g) return 0;
  if (tab === 'take') {
    const it = P.items[gid]; if (!it || !(it.qty > 0)) return 0;
    const free = Math.max(0, trCargoMax() - trCargoUsed() - whCartOtherSlots(gid));
    return Math.max(0, Math.min(it.qty, Math.floor(free / g.vol)));
  }
  const c = (S.cargo && S.cargo[gid]) ? S.cargo[gid] : null; if (!c || !(c.qty > 0)) return 0;
  const free = Math.max(0, (P.cap - whSlots(pid)) - whCartOtherSlots(gid));
  return Math.max(0, Math.min(c.qty, Math.floor(free / g.vol)));
}
function whCartSet(pid, tab, gid, want) {
  want = Math.floor(want || 0);
  const max = whCartMax(pid, tab, gid);
  if (max <= 0) { delete WH_CART.sel[gid]; return 0; }
  want = Math.max(0, Math.min(want, max));
  if (want > 0) WH_CART.sel[gid] = want; else delete WH_CART.sel[gid];
  return want;
}
/* 최저(1) · − · + · MAX */
function whCartStep(pid, tab, gid, mode) {
  const cur = WH_CART.sel[gid] || 0, max = whCartMax(pid, tab, gid);
  let want = cur;
  if (mode === 'min') want = Math.min(1, max);
  else if (mode === 'max') want = max;
  else want = cur + (parseInt(mode, 10) || 0);
  return whCartSet(pid, tab, gid, want);
}
/* 화면 갱신 — 선택 수량 · 행 표시 · 하단 바만 다시 쓴다(스크롤 유지) */
function whCartPaint(portId, tab) {
  const body = document.getElementById('modalBody'); if (!body) return null;
  const P = whPort(portId); if (!P) return null;
  const sel = WH_CART.sel;
  /* 다른 품목 선택이 커져 잔여 칸이 줄면 넘는 선택은 자동으로 줄인다 */
  for (const k of Object.keys(sel)) {
    const mx = whCartMax(portId, tab, k);
    if (sel[k] > mx) { if (mx > 0) sel[k] = mx; else delete sel[k]; }
  }
  body.querySelectorAll('[data-whrow]').forEach(el => {
    const gid = el.getAttribute('data-whrow'); const q = sel[gid] || 0;
    const max = whCartMax(portId, tab, gid);
    el.classList.toggle('sel', q > 0);
    const inp = el.querySelector('[data-whin]');
    if (inp && document.activeElement !== inp) inp.value = q > 0 ? String(q) : '';
    el.querySelectorAll('[data-whsel]').forEach(s => { s.textContent = q > 0 ? T(' · 선택 ' + q + '개', ' · picked ' + q) : ''; });
    el.querySelectorAll('[data-whst]').forEach(b => {
      const m = b.getAttribute('data-whst'); let dis = false;
      if (m === 'min' || m === 'max') dis = max < 1;
      else if (m === '-1') dis = q <= 0;
      else if (m === '1') dis = q >= max;
      b.classList.toggle('dis', dis);
    });
  });
  const kinds = whCartKinds(), qty = whCartQty(), slots = whCartSlots();
  const kEl = document.getElementById('whfKinds'), qEl = document.getElementById('whfQty');
  if (kEl) kEl.textContent = kinds; if (qEl) qEl.textContent = qty;
  const used = whSlots(portId), cap = P.cap, usedShip = trCargoUsed(), maxShip = trCargoMax();
  const take = (tab === 'take');
  const afterWh = take ? used - slots : used + slots;
  const afterShip = take ? usedShip + slots : usedShip - slots;
  const fEl = document.getElementById('whfFee');
  if (fEl) fEl.innerHTML = take
    ? T('정산 <b class="gold">' + num(Math.round(P.due || 0)) + ' G</b>', 'Fee <b class="gold">' + num(Math.round(P.due || 0)) + ' G</b>')
    : T('보관비 <b class="gold">+' + num(Math.round(slots * whRate())) + ' G</b>', 'Fee <b class="gold">+' + num(Math.round(slots * whRate())) + ' G</b>');
  const cEl = document.getElementById('whfCargo');
  if (cEl) {
    const whTxt = T('창고', 'Store') + ' <b class="' + ((take ? afterWh < used : afterWh > used) ? 'gold' : '') + '">' + used + ' → ' + afterWh + '</b> / ' + cap;
    const shTxt = T('배', 'Ship') + ' <b class="' + ((take ? afterShip > usedShip : afterShip < usedShip) ? 'gold' : '') + '">' + usedShip + ' → ' + afterShip + '</b> / ' + maxShip;
    cEl.innerHTML = take ? (whTxt + ' · ' + shTxt) : (shTxt + ' · ' + whTxt);
  }
  const cf = document.getElementById('whfConfirm');
  if (cf) {
    const dis = qty <= 0;
    cf.classList.toggle('dis', dis); cf.disabled = !!dis;
    cf.textContent = take ? T('찾기 확정', 'Load now') : T('맡기기 확정', 'Store now');
  }
  return { kinds: kinds, qty: qty, slots: slots, afterWh: afterWh, afterShip: afterShip };
}
/* 확정 — 담아 둔 수량을 한 번에 맡기기/찾기 */
function whCartCommit(portId, tab) {
  const st = whCartPaint(portId, tab);
  if (!st || st.qty <= 0) { toast(T('수량을 먼저 고르세요', 'Pick a quantity first')); return { ok: false }; }
  const take = (tab === 'take');
  let done = 0, kinds = 0;
  for (const gid of Object.keys(WH_CART.sel)) {
    const q = WH_CART.sel[gid] || 0; if (q <= 0) continue;
    const r = take ? whTake(portId, gid, q, true) : whStore(portId, gid, q, true);
    if (r && r.ok && r.qty > 0) { done += r.qty; kinds++; }
  }
  let feeTxt = '';
  if (take && done > 0) {
    const s = whSettle(portId);   /* 출고할 때 보관비 정산(부족분은 이월 + 부관 안내) */
    if (s && s.bill > 0) feeTxt = T(' · 보관비 ' + num(s.paid) + ' G 정산' + (s.left > 0 ? ' (' + num(s.left) + ' G 이월)' : ''), ' · storage fee ' + num(s.paid) + ' G settled' + (s.left > 0 ? ' (' + num(s.left) + ' G carried over)' : ''));
  }
  whCartClear();
  try { if (typeof syncHUD === 'function') syncHUD(); } catch (e) { }
  if (done > 0) {
    if (take) toast(T('📦 ' + kinds + '종 ' + done + '개 배에 실었습니다 — 적재 ' + trCargoUsed() + ' / ' + trCargoMax() + '칸', '📦 Loaded ' + kinds + ' kinds, ' + done + ' units — hold ' + trCargoUsed() + ' / ' + trCargoMax()) + feeTxt, 2600);
    else toast(T('📦 ' + kinds + '종 ' + done + '개 맡겼습니다 — ' + whSlots(portId) + ' / ' + whPort(portId).cap + '칸', '📦 Stored ' + kinds + ' kinds, ' + done + ' units — ' + whSlots(portId) + ' / ' + whPort(portId).cap + ' slots'), 2200);
    try { if (typeof sfx === 'function') sfx('coin', .25); } catch (e) { }
    try { if (take && typeof haptic === 'function') haptic([10, 16, 10]); } catch (e) { }
  } else {
    toast(take ? T('실을 화물이 없습니다', 'Nothing could be loaded') : T('맡길 화물이 없습니다', 'Nothing could be stored'));
  }
  whMarkSave();
  return { ok: done > 0, qty: done, kinds: kinds };
}
function whSumlineHTML(portId, tab) {
  const P = whPort(portId); if (!P) return '';
  const gold = Math.floor(S.gold || 0);
  if (tab === 'all') {
    return '<div class="trsumline whsum"><span>' + T('금화', 'Gold') + ' <b class="gold">' + num(gold) + ' G</b></span>' +
      '<span>' + T('전 창고', 'Total') + ' <b>' + whUsedTotal() + '/' + whCapTotal() + '</b></span>' +
      '<span>' + T('보관비', 'Fee') + ' <b>' + num(whDueTotal()) + ' G</b></span></div>';
  }
  return '<div class="trsumline whsum"><span>' + T('금화', 'Gold') + ' <b class="gold">' + num(gold) + ' G</b></span>' +
    '<span>' + T('창고', 'Store') + ' <b>' + whSlots(portId) + '/' + P.cap + '</b></span>' +
    '<span>' + T('배', 'Ship') + ' <b>' + trCargoUsed() + '/' + trCargoMax() + '</b></span>' +
    '<span>' + T('보관비', 'Fee') + ' <b>' + num(Math.round(P.due || 0)) + ' G</b></span></div>';
}
/* 수량 바 — [최저] [−] [직접 숫자 입력] [+] [MAX] (한 줄) */
function whStepperHTML(gid, q, max) {
  return '<div class="whstp">' +
    '<button type="button" class="wstb' + (max < 1 ? ' dis' : '') + '" data-whst="min" data-whg="' + gid + '">' + T('최저', 'Min') + '</button>' +
    '<button type="button" class="wstb pm' + (q <= 0 ? ' dis' : '') + '" data-whst="-1" data-whg="' + gid + '">−</button>' +
    '<input type="number" inputmode="numeric" min="1" step="1" pattern="[0-9]*" class="wstin" data-whin="' + gid + '" value="' + (q > 0 ? q : '') + '" placeholder="' + T('수량', 'Qty') + '" aria-label="' + T('수량', 'Qty') + '">' +
    '<button type="button" class="wstb pm' + (q >= max ? ' dis' : '') + '" data-whst="1" data-whg="' + gid + '">+</button>' +
    '<button type="button" class="wstb max' + (max < 1 ? ' dis' : '') + '" data-whst="max" data-whg="' + gid + '">MAX</button>' +
    '</div>';
}
/* 품목 줄 — 교역소 .trc 문법: 이름 + 배지 / 오른쪽 N칸 · 30일 X G / 아래 보유·평균가 */
function whRowHTML(portId, tab, gid) {
  const g = TR_GOOD_BY_ID[gid]; if (!g) return '';
  const P = whPort(portId); if (!P) return '';
  const open = (WH_CART.open === gid);
  const q = WH_CART.sel[gid] || 0;
  const max = whCartMax(portId, tab, gid);
  const bm = whBoomFor(gid, portId);
  const badge = bm ? '<span class="whbdg ' + bm.st + '">' + (bm.st === 'spike' ? '🔥 ' + T('폭등', 'Spike') : '📈 ' + T('호황', 'Boom')) + '</span>' : '';
  const price = whSlTxt(g.vol) + ' · ' + T('30일 ', '30d ') + num(Math.round(g.vol * whRate())) + ' G';
  const bmTxt = bm ? T(WH_PORTS[bm.pid].city.ko + ' ' + (bm.st === 'spike' ? '폭등' : '호황'), WH_PORTS[bm.pid].city.en + (bm.st === 'spike' ? ' spike' : ' boom')) : '';
  let subL;
  if (tab === 'take') {
    const it = P.items[gid] || { qty: 0, avg: 0 };
    subL = T('창고 ' + it.qty + '개 · 평균 ' + Math.round(it.avg || 0) + ' G', 'Stored ' + it.qty + ' · avg ' + Math.round(it.avg || 0) + ' G');
  } else {
    const c = (S.cargo && S.cargo[gid]) || { qty: 0, avg: 0 };
    subL = T('배 보유 ' + c.qty + '개 · 평균 ' + Math.round(c.avg || 0) + ' G', 'Aboard ' + c.qty + ' · avg ' + Math.round(c.avg || 0) + ' G');
  }
  let h = '<div class="trc' + (q > 0 ? ' sel' : '') + (open ? ' open' : '') + '" data-whrow="' + gid + '">' +
    '<div class="trch" data-whopen="' + gid + '">' +
      '<div class="trl1"><span class="trcn">' + trGoodName(g) + '</span>' + badge + '<span class="trcp">' + price + '</span></div>' +
      '<div class="trl2"><span class="trcs">' + subL + '<b class="whsel" data-whsel="' + gid + '">' + (q > 0 ? T(' · 선택 ' + q + '개', ' · picked ' + q) : '') + '</b></span>' + (bmTxt ? '<span class="trcb">' + bmTxt + '</span>' : '') + '</div>' +
    '</div>';
  if (open) {
    h += '<div class="trcd">' + whStepperHTML(gid, q, max) +
      (max < 1 ? '<div class="trnote" style="margin:calc(var(--u)*4) 0 0">' + (tab === 'take' ? T('배의 화물칸이 부족합니다', 'Not enough room in your hold') : T('창고가 가득 찼습니다', 'The warehouse is full')) + '</div>' : '') +
      '</div>';
  }
  return h + '</div>';
}
function whFootHTML(portId, tab) {
  const P = whPort(portId);
  const used = whSlots(portId), cap = P.cap, usedShip = trCargoUsed(), maxShip = trCargoMax();
  const take = (tab === 'take');
  const feeHtml = take
    ? T('정산 <b class="gold">' + num(Math.round(P.due || 0)) + ' G</b>', 'Fee <b class="gold">' + num(Math.round(P.due || 0)) + ' G</b>')
    : T('보관비 <b class="gold">+0 G</b>', 'Fee <b class="gold">+0 G</b>');
  const shipTxt = T('배', 'Ship') + ' ' + usedShip + ' → ' + usedShip + ' / ' + maxShip;
  const whTxt = T('창고', 'Store') + ' ' + used + ' → ' + used + ' / ' + cap;
  return '<div class="trfootgap" style="height:calc(var(--u)*16)"></div><div class="trfoot" id="whFoot">' +
    '<div class="tf1"><span>' + T('선택', 'Picked') + ' <b id="whfKinds">0</b>' + T('종', '') + ' · <b id="whfQty">0</b>' + T('개', '') + '</span>' +
      '<span id="whfFee">' + feeHtml + '</span></div>' +
    '<div class="tf2" id="whfCargo">' + (take ? (whTxt + ' · ' + shipTxt) : (shipTxt + ' · ' + whTxt)) + '</div>' +
    '<div class="tf3">' +
      '<button class="trb" data-whreset="1">' + T('초기화', 'Clear') + '</button>' +
      '<button class="trb go" id="whfConfirm" data-whconfirm="1">' + (take ? T('찾기 확정', 'Load now') : T('맡기기 확정', 'Store now')) + '</button>' +
      '<button class="trb" data-whclose="1">' + T('닫기', 'Close') + '</button>' +
    '</div></div>';
}
function whOpenSheet(portId, tab) {
  const B = WH_PORTS[portId] || WH_PORTS.london;
  portId = B.id;
  whInjectCSS();
  whSync();
  const P = whPort(portId); if (!P) return;
  tab = (tab === 'take' || tab === 'all' || tab === 'info') ? tab : 'store';
  if (WH_CART.pid !== portId || WH_CART.tab !== tab) { WH_CART.sel = {}; WH_CART.open = null; }
  WH_CART.pid = portId; WH_CART.tab = tab;
  const edith = whEdith(), rate = whRate(), gold = Math.floor(S.gold || 0);
  const used = whSlots(portId), cap = P.cap;
  const tabBtn = (id, lab) => '<button type="button" class="trtab' + (tab === id ? ' on' : '') + '" data-whtab="' + id + '">' + lab + '</button>';
  let h = '<div style="display:flex;gap:calc(var(--u)*4);margin-bottom:calc(var(--u)*8)">' +
    tabBtn('store', T('맡기기', 'Store')) + tabBtn('take', T('찾기', 'Load')) + tabBtn('all', T('현황', 'All')) + tabBtn('info', T('안내', 'Info')) + '</div>';
  h += whSumlineHTML(portId, tab);

  if (tab === 'store' || tab === 'take') {
    const isTake = (tab === 'take');
    h += '<div class="trhint one">' + (isTake
      ? T('보관비 출고 정산 · 품목을 누르면 수량 직접 입력', 'Fees settle on load-out · tap an item to type qty')
      : T('보관비 ' + rate + ' G/칸·30일 (출고 정산) · 품목 탭 후 수량 입력', 'Storage ' + rate + ' G/slot·30d (on load-out) · tap to type qty')) + '</div>';
    const ids = isTake
      ? Object.keys(P.items).filter(gid => P.items[gid] && P.items[gid].qty > 0 && TR_GOOD_BY_ID[gid])
      : Object.keys(S.cargo || {}).filter(gid => S.cargo[gid] && S.cargo[gid].qty > 0 && TR_GOOD_BY_ID[gid]);
    if (!isTake && cap - used <= 0) h += '<div class="trnote" style="color:#ff9f7a;margin-top:0">' + T('창고가 가득 찼습니다 — 「안내」에서 80칸으로 늘릴 수 있습니다.', 'The warehouse is full — expand to 80 slots in “Info”.') + '</div>';
    if (isTake && trCargoMax() - trCargoUsed() <= 0) h += '<div class="trnote" style="color:#ff9f7a;margin-top:0">' + T('배의 화물칸이 가득 찼습니다.', 'Your hold is full.') + '</div>';
    if (!ids.length) h += '<p class="trnote">' + (isTake ? T('이 창고는 비어 있습니다.', 'This warehouse is empty.') : T('배에 실을 화물이 없습니다.', 'Nothing aboard to store.')) + '</p>';
    else h += '<div class="trlist2">' + ids.map(gid => whRowHTML(portId, tab, gid)).join('') + '</div>';
    h += whFootHTML(portId, tab);
  } else if (tab === 'all') {
    h += '<div class="trhint one">' + T('다른 항구에서 폭등·호황이면 배지로 알려 드립니다', 'Flagged when another port spikes or booms') + '</div>';
    h += '<div class="trlist2">';
    for (const pid of WH_ORDER) {
      const Q = whPort(pid), pp = WH_PORTS[pid];
      const ids = Object.keys(Q.items).filter(gid => Q.items[gid] && Q.items[gid].qty > 0 && TR_GOOD_BY_ID[gid]);
      const cu = whSlots(pid), cd = Math.round(Q.due || 0);
      const here = (pid === portId);
      h += '<div class="trc' + (here ? ' sel' : '') + '">' +
        '<div class="trl1"><span class="trcn">' + T(pp.city.ko, pp.city.en) + (here ? '<i class="whhere">' + T('지금 여기', 'Here') + '</i>' : '') + '</span><span class="trcp">' + cu + '/' + Q.cap + '</span></div>' +
        '<div class="trl2"><span class="trcs">' + T(pp.wh.ko, pp.wh.en) + (cd > 0 ? ' · ' + num(cd) + ' G' : '') + '</span><span class="trcb' + (ids.length ? '' : ' dim') + '">' + (ids.length ? T(ids.length + '종', ids.length + ' kind' + (ids.length > 1 ? 's' : '')) : T('비어 있음', 'Empty')) + '</span></div>';
      if (ids.length) {
        h += '<div class="whpgi">';
        for (const gid of ids) {
          const it = Q.items[gid], g = TR_GOOD_BY_ID[gid];
          const bm = whBoomFor(gid, pid);
          h += '<div class="whpgr"><b>' + trGoodName(g) + ' ×' + num(it.qty) + '</b><i>' + whSlTxt(it.qty * g.vol) + '</i>' +
            (bm ? '<span class="whbadge2 ' + bm.st + '">' + (bm.st === 'spike' ? T('🔥 폭등', '🔥 Spike') : T('📈 호황', '📈 Boom')) + ' · ' + T(WH_PORTS[bm.pid].city.ko, WH_PORTS[bm.pid].city.en) + '</span>' : '') + '</div>';
        }
        h += '</div>';
      }
      h += '</div>';
    }
    h += '</div>';
    h += '<div class="trfootgap" style="height:calc(var(--u)*16)"></div><div class="trfoot"><div class="tf3"><button class="trb" data-whclose="1">' + T('닫기', 'Close') + '</button></div></div>';
  } else {
    const up = (P.up || cap >= WH_FIN.capUp);
    h += '<div class="whrules">' +
      '<div class="whkv"><span>' + T('보관비', 'Storage') + '</span><b class="gold">' + T(rate + ' G / 칸 · 30일', rate + ' G / slot · 30d') + '</b></div>' +
      '<div class="whkv"><span>' + T('정산', 'Settlement') + '</span><b>' + T('출고할 때 정산 · 미납 이월', 'Paid on load-out · arrears carry over') + '</b></div>' +
      '<div class="whkv"><span>' + T('에디스 콜 우대', 'Edith Cole perk') + '</span><b class="' + (edith ? 'gold' : '') + '">' + (edith ? T('적용 중 · 8 G/칸', 'Active · 8 G/slot') : T('탑승 시 8 G/칸 (−20%)', 'Aboard: 8 G/slot (−20%)')) + '</b></div>' +
      '<div class="whkv"><span>' + T('창고 증설', 'Expansion') + '</span><b class="' + (up ? 'gold' : '') + '">' + (up ? T('증설 완료 · 80칸', 'Expanded · 80 slots') : T('40칸 → 80칸 · ' + num(WH_FIN.upCost) + ' G', '40 → 80 slots · ' + num(WH_FIN.upCost) + ' G')) + '</b></div></div>';
    if (!up) {
      const can = gold >= WH_FIN.upCost;
      h += '<button type="button" class="bkbtn wide go' + (can ? '' : ' dis') + '" data-wh-up="1">' + T('증설 +40칸 (' + num(WH_FIN.upCost) + ' G)', 'Expand +40 slots (' + num(WH_FIN.upCost) + ' G)') + '</button>';
      if (!can) h += '<div class="trnote" style="color:#ff9f7a;margin-top:calc(var(--u)*4)">' + T('금화가 ' + num(WH_FIN.upCost - gold) + ' G 부족합니다.', 'Short by ' + num(WH_FIN.upCost - gold) + ' G.') + '</div>';
    }
    h += '<div class="trsec">' + T('7대 권역 창고', 'Seven regional warehouses') + '</div>';
    h += '<div class="bkcities">' + WH_ORDER.map(id => '<span class="bkchip' + (id === portId ? ' on' : '') + '">' + T(WH_PORTS[id].city.ko, WH_PORTS[id].city.en) + '</span>').join('') + '</div>';
    h += '<div class="trfootgap" style="height:calc(var(--u)*16)"></div><div class="trfoot"><div class="tf3"><button class="trb" data-whclose="1">' + T('닫기', 'Close') + '</button></div></div>';
  }

  const tabTitle = { store: T('맡기기', 'Store'), take: T('찾기', 'Load'), all: T('현황', 'All'), info: T('안내', 'Info') }[tab];
  /* 영문 제목은 한 줄에 들어가게 탭 이름 생략(탭은 탭 줄에서 강조) — 국문은 「런던 창고 · 맡기기」 그대로 */
  const title = T('📦 ' + B.city.ko + ' 창고 · ' + tabTitle, '📦 Warehouse');   /* 영문은 우대 칩과 함께 한 줄에 들어가는 짧은 제목 */
  const mb0 = (typeof document !== 'undefined') ? document.getElementById('modalBody') : null;
  const keep = (mb0 && !document.getElementById('modal').classList.contains('hidden') && _whLastTab === tab) ? mb0.scrollTop : 0;
  _whLastTab = tab;
  openSheet(title, h, []);
  const mb = document.getElementById('modalBody');
  if (mb) { mb.classList.add('trsheet'); mb.scrollTop = keep; }
  /* 에디스 콜 우대 — 작은 칩 1개 */
  if (edith && mb) {
    const h3 = mb.querySelector('h3');
    if (h3) { const sp = document.createElement('span'); sp.className = 'whchip'; sp.textContent = T('에디스 −20%', 'Edith −20%'); h3.appendChild(sp); }
  }
  /* 탭 */
  document.querySelectorAll('#modalBody [data-whtab]').forEach(el => {
    el.onclick = () => { whOpenSheet(portId, el.getAttribute('data-whtab')); };
  });
  /* 품목 줄 펼침/접기 (스크롤 유지) */
  document.querySelectorAll('#modalBody [data-whopen]').forEach(el => {
    el.onclick = () => {
      const gid = el.getAttribute('data-whopen');
      const m2 = document.getElementById('modalBody'); const sc = m2 ? m2.scrollTop : 0;
      WH_CART.open = (WH_CART.open === gid) ? null : gid;
      whOpenSheet(portId, tab);
      requestAnimationFrame(() => { const m3 = document.getElementById('modalBody'); if (m3) m3.scrollTop = sc; });
    };
  });
  /* 최저 · − · + · MAX */
  document.querySelectorAll('#modalBody [data-whst]').forEach(el => {
    el.onclick = (ev) => {
      if (ev) ev.stopPropagation();
      if (el.classList.contains('dis')) return;
      whCartStep(portId, tab, el.getAttribute('data-whg'), el.getAttribute('data-whst'));
      whCartPaint(portId, tab);
      try { if (typeof sfx === 'function') sfx('click', .12); } catch (e) { }
    };
  });
  /* 직접 숫자 입력 */
  document.querySelectorAll('#modalBody [data-whin]').forEach(el => {
    const gid = el.getAttribute('data-whin');
    el.addEventListener('input', () => {
      const max = whCartMax(portId, tab, gid);
      let v = parseInt(el.value, 10); if (!isFinite(v) || v < 0) v = 0;
      if (v > max) { v = max; el.value = String(max); }
      whCartSet(portId, tab, gid, v);
      whCartPaint(portId, tab);
    });
    el.addEventListener('blur', () => { const q = WH_CART.sel[gid] || 0; el.value = q > 0 ? String(q) : ''; whCartPaint(portId, tab); });
    el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } });
  });
  /* 초기화 · 확정 · 닫기 */
  const rs = document.querySelector('#modalBody [data-whreset]');
  if (rs) rs.onclick = () => { WH_CART.sel = {}; whOpenSheet(portId, tab); toast(T('선택을 지웠습니다', 'Selection cleared'), 1200); };
  const cf = document.querySelector('#modalBody [data-whconfirm]');
  if (cf) cf.onclick = () => { if (cf.classList.contains('dis') || cf.disabled) return; whCartCommit(portId, tab); WH_CART.open = null; whOpenSheet(portId, tab); };
  document.querySelectorAll('#modalBody [data-whclose]').forEach(el => { el.onclick = () => closeSheet(); });
  document.querySelectorAll('#modalBody [data-wh-up]').forEach(el => {
    el.onclick = () => { if (el.classList.contains('dis')) return; whExpand(portId); whOpenSheet(portId, tab); };
  });
  if (tab === 'store' || tab === 'take') whCartPaint(portId, tab);
  if (keep) requestAnimationFrame(() => { const m4 = document.getElementById('modalBody'); if (m4) m4.scrollTop = keep; });
  try { window.__reopenSheet = () => whOpenSheet(portId, tab); } catch (e) { }
}

/* 창고지기 대화 → [📦 창고 업무 보기] → 창고 시트 */
function whDialog(portId) {
  const B = WH_PORTS[portId] || WH_PORTS.london;
  whSync();
  let gi = (B._gi || 0); B._gi = gi + 1;
  const g = B.greet[gi % B.greet.length];
  const nm = T(B.name.ko, B.name.en);
  const rl = T(B.role.ko + ' · ' + B.wh.ko, B.role.en + ' · ' + B.wh.en);
  const P = whPort(portId);
  const due = P ? Math.round(P.due || 0) : 0;
  const extra = due > 0 ? (' ' + T('…장부에 보관비 ' + num(due) + ' G가 쌓여 있습니다. 출고하실 때 정산하시지요.', '…the ledger shows ' + num(due) + ' G of storage fee. We will settle it when you load out.')) : '';
  say(nm, T(g[0], g[1]) + extra, [
    { label: T('📦 창고 업무 보기', '📦 Warehouse services'), icon: 'coin', fn: () => { closeDialog(); whOpenSheet(portId, 'store'); } },
    { label: T('닫기', 'Close'), fn: closeDialog }
  ], rl);
}

/* ---------------- 창고 실내 7곳 ---------------- */
function whRoomDef(pid) {
  const B = WH_PORTS[pid], G = WH_GEOM[pid];
  return {
    name: T(B.city.ko + ' · ' + B.wh.ko, B.city.en + ' · ' + B.wh.en), bg: B.bg, bgRect: [0, 0, 720, 960], map: { sx: 0, sy: 0, sc: 1, dx: 0, dy: 215 },
    walk: [[44, 480, 676, 860]],
    solid: [[0, G.top, 720, G.counterH], [0, 0, 26, 960], [694, 0, 26, 960], G.cratesL.slice(), G.cratesR.slice()],
    door: [285, 812, 150, 60], spawn: [360, 845],
    npcs: [{ spr: B.dot, x: 360, y: G.top, z: B.dotZ, bob: true }],
    talks: [{ id: 'wh', at: [360, 560], head: [360, G.top - 104], label: '창고 업무', label_ko: '창고 업무', label_en: 'Warehouse' }],
    flick: G.flick, talkR: 250, kind: 'wh', port: pid
  };
}
const WH_TALK_EN = { '창고 업무': 'Warehouse', '대화하기': 'Talk' };

function whRoomActs() {
  setActs([
    { id: 'act', kind: 'act', label: '대화하기', icon: 'compass', fn: () => whRoomTalkLon() },
    { id: 'map', kind: 'chip', label: '지도', icon: 'chart', fn: () => openPortMap('port') },
    { id: 'menu', kind: 'chip', label: '메뉴', icon: 'chest', fn: () => openMenu },
    { id: 'out', kind: 'chip', label: T('나가기', 'Leave'), icon: 'chest', brass: true, fn: () => { if (typeof indoorExitNow === 'function') indoorExitNow(); else try { ROOMS['wh_london'].exit(); } catch (e) { } } }
  ]);
}
function whRoomTalkLon() {
  const st = ROOMST['wh_london'];
  if (!st || !st.nearTalk) { toast(T('창고지기에게 가까이 가세요', 'Step closer to the warehouse keeper')); return; }
  whDialog('london');
}

function whRoomsInit() {
  if (typeof ROOMS === 'undefined') return;
  /* 런던 — 독립 실내 (SCENES.wh_london) */
  if (!ROOMS['wh_london']) {
    const R = whRoomDef('london');
    R.exit = () => { try { SCENES.port.enter({ at: portDoor(ROOMRET['wh_london'] || 'warehouse') }); } catch (e) { } };
    ROOMS['wh_london'] = R;
    ROOMST['wh_london'] = { x: R.spawn[0], y: R.spawn[1], dir: 'up', ph: 0, mv: false, near: false, nearTalk: null };
  }
  if (typeof SCENES !== 'undefined' && !SCENES['wh_london']) {
    SCENES['wh_london'] = {
      enter(opts) {
        S.mode = 'wh_london';
        roomEnter('wh_london', opts && opts.ret);
        uiMode('tavern');
        $('#hud').classList.remove('slim');
        $('#autobanner').classList.remove('show');
        closeDialog();
        whRoomActs();
        if (typeof bgmFor === 'function') bgmFor('wh_london');
        if (!S.flags['wh_room_london']) {
          S.flags['wh_room_london'] = 1;
          toastRoomHint(T('템스 항만 창고 — 창고지기에게 다가가 대화하기', 'Thames Quay Warehouse — walk up to the keeper to talk'), 2200);
        }
      },
      tick(dt) {
        roomTick('wh_london', dt);
        const st = ROOMST['wh_london'];
        const rawLbl = st.nearTalk ? (st.nearTalk.label || '대화하기') : '대화하기';
        const lbl = T(rawLbl, WH_TALK_EN[rawLbl] || rawLbl);
        if (SCENES['wh_london']._lbl !== lbl) { SCENES['wh_london']._lbl = lbl; setActLabel('act', lbl); }
      },
      draw() { roomDraw('wh_london', performance.now() / 1000); }
    };
  }
  /* 6개 권역 도시 — m8rr_<region>_wh (도시 문 kind 'wh' → m8c_<city>_<n> 로 복제) */
  for (const pid of WH_ORDER) {
    if (pid === 'london') continue;
    const B = WH_PORTS[pid], key = B.roomKey;
    if (ROOMS[key]) continue;
    ROOMS[key] = whRoomDef(pid);
  }
  if (typeof M8_ROOMNAME !== 'undefined' && !M8_ROOMNAME.wh) {
    M8_ROOMNAME.wh = { ko: '창고', en: 'Warehouse', npc_ko: '창고지기', npc_en: 'Warehouse keeper', label_ko: '창고 업무', label_en: 'Warehouse' };
  }
}

/* 권역 도시 창고 안내인 대화 → 창고지기 대화 (m8RoomTalk 'wh' 갈래) */
(function whHookM8() {
  if (typeof m8RoomTalk === 'function') {
    const _orig = m8RoomTalk;
    m8RoomTalk = function (key, kind) {
      if (kind === 'wh') {
        const st = (typeof ROOMST !== 'undefined') ? ROOMST[key] : null;
        if (st && !st.nearTalk) { toast(T('창고지기에게 가까이 가세요', 'Step closer to the warehouse keeper')); return; }
        whDialog(whCityNow());
        return;
      }
      return _orig.apply(this, arguments);
    };
  }
})();

/* ---------------- 런던 「왕실 보험」 항차 1회 보험 시트 (1.1.10 — 교역소 문법 통일) ---------------- */
function insHasCh2() {
  try {
    if (typeof M9 === 'undefined' || !M9 || !M9.started) return false;
    if (typeof freeOn === 'function' && freeOn()) return false;
    const sc = (typeof m9Scene === 'function') ? m9Scene(M9.beat) : null;
    return !!(sc && sc.ch === 2);
  } catch (e) { return false; }
}
/* 해지 — 보험료 환불 없음 · 다음 항구 입항 자동 종료는 그대로 */
function insCancel() {
  const I = insEnsure(); if (!I) return { ok: false };
  if (!I.active) { toast(T('유효한 항차 보험이 없습니다', 'No active voyage insurance'), 1600); return { ok: false, why: 'none' }; }
  I.active = 0; I.endedDay = whToday();
  try { if (typeof sfx === 'function') sfx('click', .2); } catch (e) { }
  toast(T('🛡 항차 보험을 해지했습니다 — 보험료는 환불되지 않습니다', '🛡 Voyage insurance cancelled — the premium is not refunded'), 2200);
  whMarkSave();
  return { ok: true };
}
function insOpenSheet() {
  whInjectCSS();
  try { if (typeof trInit === 'function') trInit(); } catch (e) { }
  const I = insEnsure() || { active: 0 };
  const edith = insEdith(), rate = insRate(), gold = Math.floor(S.gold || 0);
  const val = insCargoValue('london'), prem = insPremium('london');
  const active = !!I.active;
  const shownPrem = active ? (I.prem || prem) : prem;
  let h = '<div class="trsumline"><span>' + T('금화', 'Gold') + ' <b class="gold">' + num(gold) + ' G</b></span>' +
    '<span>' + T('화물 가치', 'Cargo') + ' <b>' + num(val) + ' G</b></span>' +
    '<span>' + T('보험료', 'Premium') + ' <b>' + num(shownPrem) + ' G</b></span></div>';
  h += '<div class="whrules">' +
    '<div class="whkv"><span>' + T('보장 범위', 'Cover') + '</span><b>' + T('해전 패배 · 난파 · 폭풍', 'Battle · wreck · storm') + '</b></div>' +
    '<div class="whkv"><span>' + T('손실 환급률', 'Refund') + '</span><b class="gold">' + T('70% 자동 환급', '70% auto refund') + '</b></div>' +
    '<div class="whkv"><span>' + T('유효 기간', 'Valid until') + '</span><b>' + T('다음 항구 입항 시 종료', 'Next port of call') + '</b></div>' +
    '<div class="whkv"><span>' + T('현재 상태', 'Status') + '</span><b class="' + (active ? 'gold' : '') + '">' +
      (active ? '🛡 ' + T('유효 · ' + (WH_PORTS[I.port || 'london'] ? WH_PORTS[I.port || 'london'].city.ko : '런던'), 'Active · ' + (WH_PORTS[I.port || 'london'] ? WH_PORTS[I.port || 'london'].city.en : 'London')) + ' · ' + num(I.prem || 0) + ' G' : T('미가입', 'Not insured')) + '</b></div>' +
    ((active && (I.claims || 0) > 0) ? '<div class="whkv"><span>' + T('지금까지 환급', 'Refunded') + '</span><b class="gold">' + num(I.claims) + ' G</b></div>' : '') +
    '</div>';
  h += '<div class="trhint one">' + (active
    ? T('해전 패배 · 난파 · 폭풍 손실의 70%를 자동 환급합니다', '70% of battle, wreck or storm losses is refunded automatically')
    : T('출항 전 배 화물 가치의 ' + Math.round(rate * 100) + '% (최소 100 G) · 입항 시 자동 해지', Math.round(rate * 100) + '% of cargo value (min 100 G) · ends at port')) + '</div>';
  if (insHasCh2()) {
    h += '<div class="trsec">' + T('2장 「청어와 사슬」 · 거래소의 서류', 'Chapter 2 · Papers at the Exchange') + '</div>';
    h += '<button type="button" class="bkbtn wide" data-ins-paper="1">' + T('📜 서류 확인', '📜 Check the papers') + '</button>';
  }
  /* 하단 고정 바 — [가입/해지] [닫기] */
  let top = '', btn = '';
  if (active) {
    top = '<div class="tf1"><span>' + T('보험 유효', 'Policy active') + '</span><span>' + T('환급률 <b class="gold">70%</b>', 'Refund <b class="gold">70%</b>') + '</span></div>';
    btn = '<button class="trb go" data-ins-cancel="1">' + T('보험 해지', 'Cancel policy') + '</button>';
  } else {
    const can = gold >= prem;
    top = '<div class="tf1"><span>' + T('결제 예정', 'To pay') + '</span><span><b class="gold">' + num(prem) + ' G</b> <i>(' + T('가입 후 ', 'after ') + num(Math.max(0, gold - prem)) + ' G)</i></span></div>' +
      (can ? '' : '<div class="tf2 bad" style="color:#ff9f7a">' + T('금화가 ' + num(prem - gold) + ' G 부족합니다', 'Short by ' + num(prem - gold) + ' G') + '</div>');
    btn = '<button class="trb go' + (can ? '' : ' dis') + '" data-ins-buy="1">' + T('항차 보험 가입 (' + num(prem) + ' G)', 'Insure (' + num(prem) + ' G)') + '</button>';
  }
  h += '<div class="trfootgap" style="height:calc(var(--u)*16)"></div><div class="trfoot">' + top + '<div class="tf3 insf">' + btn +
    '<button class="trb" data-ins-close="1">' + T('닫기', 'Close') + '</button></div></div>';
  openSheet(T('🛡 왕실 보험', '🛡 Royal Insurance'), h, []);
  const mb = document.getElementById('modalBody');
  if (mb) mb.classList.add('trsheet');
  if (edith && mb) {
    const h3 = mb.querySelector('h3');
    if (h3) { const sp = document.createElement('span'); sp.className = 'whchip'; sp.textContent = T('에디스 4%', 'Edith 4%'); h3.appendChild(sp); }
  }
  document.querySelectorAll('#modalBody [data-ins-buy]').forEach(el => {
    el.onclick = () => { if (el.classList.contains('dis')) return; insBuy('london'); insOpenSheet(); };
  });
  document.querySelectorAll('#modalBody [data-ins-cancel]').forEach(el => {
    el.onclick = () => { insCancel(); insOpenSheet(); };
  });
  document.querySelectorAll('#modalBody [data-ins-paper]').forEach(el => {
    el.onclick = () => { closeSheet(); try { toast(T('단서를 얻었습니다 — 보험 장부의 각주', 'Clue gained — a footnote in the insurance ledger')); } catch (e) { } };
  });
  document.querySelectorAll('#modalBody [data-ins-close]').forEach(el => { el.onclick = () => closeSheet(); });
  try { window.__reopenSheet = () => insOpenSheet(); } catch (e) { }
}

/* ---------------- 환전 · 상회 (금화 시세 · 은행 바로가기로 차별화) · 플리머스 창고 안내 ---------------- */
function exOpenSheet() {
  try { if (typeof trInit === 'function') trInit(); } catch (e) { }
  const si = (typeof trBuyPrice === 'function') ? trBuyPrice('london', 'silver_ingot') : 0;
  const gd = (typeof trBuyPrice === 'function') ? trBuyPrice('london', 'gold_dust') : 0;
  const h = '<div class="whabout">' + T('금은 세공인이 저울을 듭니다. 금화와 귀금속 시세는 이곳에서, 예금·대출은 왕립 은행(7대 권역 은행)에서 맡습니다.', 'The goldsmith lifts his scales. Coin and bullion prices belong here; deposits and loans belong to the Royal Bank — the seven regional banks.') + '</div>' +
    '<div class="bkcard" style="margin-top:calc(var(--u)*8)">' +
    '<div class="whk"><span>' + T('은괴 현재 런던 매입가', 'Silver ingot, London buy price') + '</span><b>' + num(si) + ' G</b></div>' +
    '<div class="whk"><span>' + T('금가루 현재 런던 매입가', 'Gold dust, London buy price') + '</span><b>' + num(gd) + ' G</b></div></div>' +
    '<div class="trnote">' + T('7대 권역 은행 — 런던·리스본·베네치아·케이프타운·고아·부산포·아바나가 통합 계좌 하나를 씁니다. 예금 이자 2% / 30일 · 대출 한도 최대 50,000 G.', 'Seven regional banks — London, Lisbon, Venice, Cape Town, Goa, Busanpo and Havana share one account. Deposit 2% / 30 days · loans up to 50,000 G.') + '</div>' +
    '<button type="button" class="bkbtn wide go" data-ex-bank="1" style="margin-top:calc(var(--u)*6)">' + T('🏦 왕립 은행 업무 보기 (7대 권역 은행)', '🏦 Royal Bank services (seven regional banks)') + '</button>';
  openSheet(T('환전 · 상회 — 금화 시세', 'Goldsmith & Exchange — Coin prices'), h, [[T('닫기', 'Close'), closeSheet, 'ghost']]);
  const mb = document.getElementById('modalBody');
  if (mb) mb.classList.add('shmod');
  try { if (mb) sheetScrollCue(mb); } catch (e) { }
  document.querySelectorAll('#modalBody [data-ex-bank]').forEach(el => {
    el.onclick = () => { closeSheet(); try { bankOpenSheet('london', 'loan'); } catch (e) { } };
  });
  try { window.__reopenSheet = () => exOpenSheet(); } catch (e) { }
}
function plyWhSheet(which) {
  let title, body;
  if (which === 'ply_weigh') {
    try { if (typeof trInit === 'function') trInit(); } catch (e) { }
    title = T('계량소 — 플리머스 시세', 'Weigh House — Plymouth prices');
    body = '<div class="whabout">' + T('짐의 무게를 달아 시세를 매기는 계량소입니다. 화물을 사고팔려면 「교역소 · 시장」으로 가십시오.', 'The weigh house where cargo is weighed and priced. To buy or sell, visit the Trade House · Market.') + '</div>' +
      '<button type="button" class="bkbtn wide go" data-ply-prices="1" style="margin-top:calc(var(--u)*8)">' + T('📊 플리머스 시세표 보기', '📊 Plymouth price board') + '</button>';
  } else if (which === 'ply_timber') {
    title = T('조선 자재 창고', 'Naval Stores');
    body = '<div class="whabout">' + T('호크 조선소에 대는 목재·타르·돛천을 쌓아 두는 창고입니다. 선체 정비와 개조는 옆 「호크 조선소」에서 맡습니다.', 'A store of timber, tar and sailcloth for the Hawk shipyard. Repairs and refits are handled at the Hawk Shipyard next door.') + '</div>' +
      '<div class="trnote">' + T('화물 보관은 7대 권역 창고(런던·리스본·베네치아·케이프타운·고아·부산포·아바나)에서만 합니다 — 가장 가까운 창고는 런던 항구의 「📦 창고」입니다.', 'Cargo storage is available only at the seven regional warehouses (London, Lisbon, Venice, Cape Town, Goa, Busanpo, Havana) — the nearest is the 📦 Warehouse at London.') + '</div>';
  } else {
    title = T('호크 창고 — 하역장', 'Hawk Warehouse — Loading bay');
    body = '<div class="whabout">' + T('호크 가문의 하역·출하 창고입니다. 짐을 내리고 싣는 일만 하며, 매매와 계량은 옆 「교역소 · 시장」과 「계량소」에서 합니다.', 'The Hawk family’s loading and dispatch shed. Cargo is unloaded here; trade and weighing are handled at the Trade House · Market and the Weigh House next door.') + '</div>' +
      '<div class="trnote">' + T('화물 보관은 7대 권역 창고(런던·리스본·베네치아·케이프타운·고아·부산포·아바나)에서만 합니다 — 가장 가까운 창고는 런던 항구의 「📦 창고」입니다.', 'Cargo storage is available only at the seven regional warehouses (London, Lisbon, Venice, Cape Town, Goa, Busanpo, Havana) — the nearest is the 📦 Warehouse at London.') + '</div>';
  }
  openSheet(title, body, [[T('닫기', 'Close'), closeSheet, 'ghost']]);
  const mb = document.getElementById('modalBody');
  if (mb) mb.classList.add('shmod');
  document.querySelectorAll('#modalBody [data-ply-prices]').forEach(el => {
    el.onclick = () => { closeSheet(); try { openTradeSheet('plymouth', 'prices'); } catch (e) { } };
  });
}

/* ---------------- 시간 · 보험 · 폭풍 훅 ---------------- */
/* 4초 주기 — 날이 바뀌면 보관비·다음 항구 도착 등이 저절로 반영 */
try {
  setInterval(function () {
    try {
      if (typeof S === 'undefined' || !S || !S.wh) return;
      if (typeof document !== 'undefined' && document.getElementById('modal') && !document.getElementById('modal').classList.contains('hidden')) return;
      whSync();
    } catch (e) { }
  }, 4000);
} catch (e) { }

/* 해전 패배 — 수리비 + 유실 화물 가치의 70% 환급 */
(function whHookDefeat() {
  if (typeof batDefeat !== 'function') return;
  const _orig = batDefeat;
  let lastDef = null;
  batDefeat = function () {
    let snap = null;
    try { snap = insCargoSnap(); } catch (e) { }
    const r = _orig.apply(this, arguments);
    try {
      if (typeof BAT !== 'undefined' && BAT && BAT.result === 'defeat' && BAT.lastDefeat && BAT.lastDefeat !== lastDef && snap) {
        lastDef = BAT.lastDefeat;
        if (insActive()) {
          const fee = BAT.lastDefeat.fee || 0;
          const lostVal = insSnapLoss(snap);
          if (fee + lostVal > 0) insClaim(fee + lostVal, 'battle');
        }
      }
    } catch (e) { }
    return r;
  };
})();

/* 난파 — 화물 30% 유실(압수와 같은 규칙) + 보험 70% 환급 · 다시 시작할 때 안내 토스트 */
(function whHookWreck() {
  if (typeof seaShipwreck !== 'function') return;
  const _orig = seaShipwreck;
  seaShipwreck = function () {
    const wasOver = (typeof SEA !== 'undefined' && SEA.over);
    const r = _orig.apply(this, arguments);
    try {
      if (!wasOver && typeof SEA !== 'undefined' && SEA.over) {
        let lostVal = 0, lostUnits = 0;
        for (const gid of Object.keys(S.cargo || {})) {
          const c = S.cargo[gid]; if (!c || !(c.qty > 0)) continue;
          const nq = Math.floor(c.qty * 0.7);
          lostUnits += c.qty - nq; lostVal += (c.qty - nq) * (c.avg || 0);
          if (nq <= 0) delete S.cargo[gid]; else c.qty = nq;
        }
        lostVal = Math.round(lostVal);
        const payout = insActive() ? insClaim(lostVal, 'wreck') : 0;
        try { if (typeof syncHUD === 'function') syncHUD(); } catch (e) { }
        const box = (typeof document !== 'undefined') ? document.querySelector('#seaOver .so-in') : null;
        if (box) {
          const div = document.createElement('div');
          div.className = 'so-kv';
          div.innerHTML = '<span>' + T('화물 유실 (30%)', 'Cargo lost (30%)') + '</span><b>' + (lostUnits > 0 ? '-' + lostUnits + T('개', ' units') + ' · ' + num(lostVal) + ' G' : T('없음', 'none')) + '</b>';
          const btn = box.querySelector('#seaOverRetry');
          box.insertBefore(div, btn || null);
          if (payout > 0) {
            const d2 = document.createElement('div');
            d2.className = 'so-kv';
            d2.innerHTML = '<span>🛡 ' + T('왕실 보험금 환급 (70%)', 'Royal insurance refund (70%)') + '</span><b>+' + num(payout) + ' G</b>';
            box.insertBefore(d2, btn || null);
            window.__whWreckMsg = T('🛡 왕실 보험금 +' + num(payout) + ' G가 환급되었습니다 — 난파 화물 손실의 70%', '🛡 Royal insurance paid +' + num(payout) + ' G — 70% of the shipwreck cargo loss');
          }
        }
        whMarkSave();
      }
    } catch (e) { }
    return r;
  };
  if (typeof seaShipwreckRestart === 'function') {
    const _rr = seaShipwreckRestart;
    seaShipwreckRestart = function () {
      const r = _rr.apply(this, arguments);
      try {
        if (window.__whWreckMsg) { const m = window.__whWreckMsg; window.__whWreckMsg = null; setTimeout(() => { try { toast(m, 3200); } catch (e) { } }, 900); }
      } catch (e) { }
      return r;
    };
  }
})();

/* 입항 — 다음 항구에 무사히 닿으면 항차 보험 자동 종료 */
(function whHookDock() {
  if (typeof seaEnterPort !== 'function') return;
  const _orig = seaEnterPort;
  seaEnterPort = function (p) {
    let ended = false;
    try { ended = insActive() ? insEnd(true) : false; } catch (e) { }
    const r = _orig.apply(this, arguments);
    if (ended) {
      try { setTimeout(() => { try { toast(T('🛡 항차 보험 종료 — 무사 입항했습니다', '🛡 Voyage insurance ended — safely docked'), 2400); } catch (e) { } }, 1500); } catch (e) { }
      try { whMarkSave(); } catch (e) { }
    }
    return r;
  };
})();

/* 폭풍(스콜) 피해 — 항해 중 스콜을 만나면 한 번, 선체·돛이 상하고 화물이 쓸려 나갈 수 있다
   (출항 축복 −25% 적용 · 보험이 있으면 수리·화물 손실의 70% 환급) */
let _whSq = { on: false, t0: 0, done: false };
function whStormStrike() {
  try {
    if (typeof S === 'undefined' || !S) return 0;
    const mul = (typeof m6BlessStormMul === 'function') ? m6BlessStormMul() : 1;
    const hullMax = S.hullMax || 520, sailMax = S.sailMax || 200;
    const hd = Math.max(1, Math.round(hullMax * 0.045 * mul));
    const sd = Math.max(1, Math.round(sailMax * 0.06 * mul));
    S.hull = Math.max(1, Math.round((S.hull == null ? hullMax : S.hull) - hd));
    S.sailHp = Math.max(0, Math.round((S.sailHp == null ? sailMax : S.sailHp) - sd));
    let cargoVal = 0, lostN = 0, lostName = '';
    const gids = Object.keys(S.cargo || {}).filter(gid => S.cargo[gid] && S.cargo[gid].qty > 0 && TR_GOOD_BY_ID[gid]);
    if (gids.length && Math.random() < 0.45) {
      const gid = gids[Math.floor(Math.random() * gids.length)];
      const c = S.cargo[gid], g = TR_GOOD_BY_ID[gid];
      lostN = Math.min(c.qty, 1 + (Math.random() < 0.35 ? 1 : 0));
      cargoVal = Math.round(lostN * (c.avg || 0));
      lostName = trGoodName(g);
      c.qty -= lostN;
      if (c.qty <= 0) delete S.cargo[gid];
    }
    const rep = Math.round(hd * 1.5 + sd * 1.0);
    const loss = rep + cargoVal;
    try { if (typeof syncHUD === 'function') syncHUD(); } catch (e) { }
    toast(T('⛈ 스콜이 돛대를 할퀴었습니다 — 선체 -' + hd + ' · 돛 -' + sd + (lostN > 0 ? ' · 화물 ' + lostName + ' ×' + lostN + ' 유실' : ''), '⛈ A squall rakes the masts — hull −' + hd + ' · sail −' + sd + (lostN > 0 ? ' · ' + lostN + ' ' + lostName + ' washed overboard' : '')), 3000);
    if (insActive()) insClaim(loss, 'storm');
    S.lastStorm = { day: whToday(), hd: hd, sd: sd, lostN: lostN, loss: loss };
    whMarkSave();
    return loss;
  } catch (e) { return 0; }
}
try {
  setInterval(function () {
    try {
      if (typeof S === 'undefined' || !S || S.mode !== 'sea' || typeof SEA === 'undefined' || !SEA.wx) { _whSq.on = false; _whSq.done = false; return; }
      if (SEA.over) { _whSq.on = false; return; }
      const sq = SEA.wx.cur === 'squall';
      if (!sq) { _whSq.on = false; _whSq.done = false; return; }
      if (!_whSq.on) { _whSq.on = true; _whSq.t0 = Date.now(); _whSq.done = false; return; }
      if (!_whSq.done && Date.now() - _whSq.t0 >= 6000) {
        _whSq.done = true;
        if (Math.random() < 0.55) whStormStrike();
      }
    } catch (e) { }
  }, 1000);
} catch (e) { }

/* ---------------- 훅: lonSheet 갈래 (보험·환전·플리머스 창고 안내) ---------------- */
(function whHookLonSheet() {
  if (typeof lonSheet !== 'function') return;
  const _orig = lonSheet;
  lonSheet = function (id) {
    if (id === 'insurance') { insOpenSheet(); return; }
    if (id === 'exchange') { exOpenSheet(); return; }
    if (id === 'ply_hawkhall' || id === 'ply_timber' || id === 'ply_weigh') { plyWhSheet(id); return; }
    return _orig.apply(this, arguments);
  };
})();

whRoomsInit();
try { whInjectCSS(); } catch (e) { }

/* ---------------- 검증용 창구 ---------------- */
window.whQA = {
  ports() { return WH_ORDER.map(id => ({ id: id, wh: WH_PORTS[id].wh.ko, name: WH_PORTS[id].name.ko, role: WH_PORTS[id].role.ko, pt: WH_PORTS[id].pt, dot: WH_PORTS[id].dot, roomKey: WH_PORTS[id].roomKey, bg: WH_PORTS[id].bg })); },
  state() {
    whSync();
    const w = whEnsure(); if (!w) return null;
    const p = {};
    for (const pid of WH_ORDER) { const P = whPort(pid); p[pid] = { slots: whSlots(pid), cap: P.cap, up: P.up, due: Math.round(P.due || 0), items: JSON.parse(JSON.stringify(P.items)) }; }
    const I = insEnsure() || { active: 0 };
    return { today: whToday(), ports: p, total: whUsedTotal(), cap: whCapTotal(), dueTotal: whDueTotal(), gold: Math.floor(S.gold || 0), rate: whRate(), edith: whEdith(),
      ins: { active: !!I.active, prem: I.prem || 0, val: I.val || 0, port: I.port || null, claims: I.claims || 0, last: I.last || null } };
  },
  sync() { return window.whQA.state(); },
  store(pid, gid, n) { return whStore(pid, gid, n == null ? -1 : n); },
  take(pid, gid, n) { return whTake(pid, gid, n == null ? -1 : n); },
  expand(pid) { return whExpand(pid); },
  open(portId, tab) { whOpenSheet(portId || whCityNow(), tab || 'store'); },
  dialog(portId) { whDialog(portId || whCityNow()); },
  boom(gid, pid) { return whBoomFor(gid, pid); },
  force(pid, cat, st, days) { if (typeof trForceState === 'function') return trForceState(pid, cat, st, days); return null; },
  advance(days) { /* 테스트용: 날짜를 n일 앞으로 */ const d = Math.max(0, Math.floor(days || 0)); for (let i = 0; i < d; i++) { S.day++; if (S.day > 30) { S.day = 1; S.mon++; if (S.mon > 12) { S.mon = 1; S.year++; } } } try { if (S.mkt) S.mkt.day = whToday(); } catch (e) { } whSync(); return whToday(); },
  premium(portId) { return insPremium(portId || 'london'); },
  cargoValue(portId) { return insCargoValue(portId || 'london'); },
  insBuy(portId) { return insBuy(portId || 'london'); },
  insClaim(loss, cause) { return insClaim(loss, cause || 'storm'); },
  insEnd() { return insEnd(); },
  insCancel() { return insCancel(); },
  insOpen() { insOpenSheet(); },
  cart(portId, tab) { return { pid: WH_CART.pid, tab: WH_CART.tab, sel: JSON.parse(JSON.stringify(WH_CART.sel)), open: WH_CART.open, kinds: whCartKinds(), qty: whCartQty(), slots: whCartSlots() }; },
  cartSet(portId, tab, gid, n) { return whCartSet(portId, tab, gid, n); },
  cartStep(portId, tab, gid, m) { return whCartStep(portId, tab, gid, m); },
  cartMax(portId, tab, gid) { return whCartMax(portId, tab, gid); },
  cartCommit(portId, tab) { return whCartCommit(portId, tab); },
  storm() { return whStormStrike(); },
  reset() { S.wh = null; S.ins = null; whEnsure(); insEnsure(); return window.whQA.state(); }
};

console.log('[warehouse] 7대 권역 창고 로드 — ' + WH_ORDER.map(id => WH_PORTS[id].wh.ko).join(' · '));
