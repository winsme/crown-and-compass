/* =========================================================================
   66 — 1.0.6 동아시아 밤 암시장 (부산포 · 나가사키 · 히라도)
   · 밤 21:00 ~ 새벽 03:00 에만 문이 열린다 (낮에는 잠김 안내 · 지도 핀도 닫힘 표시)
   · 전용 실내 3종(room.blackmkt_{city} 720×960) · 전용 주인 초상화 3종(120×160)
   · 암시장에서만 파는 희귀 품목 6종(도시별 2종) — 유럽 항구에서 되팔면 큰 마진
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* ---- 암시장 항구 정보 ---- */
const BM_CITIES = {
  busanpo: {
    region: 'korea', roomKey: 'm8rr_bm_busanpo', bgKey: 'blackmkt_busanpo',
    ko: '부산포 밀거래 창고', en: 'Busanpo Smugglers’ Warehouse',
    keeper: {
      id: 'bm_keeper_busanpo', ko: '밀상 송만복', en: 'Song Manbok the Smuggler', role: '밀거래 객주', roleEn: 'Smuggling broker',
      lines: [
        ['밤이 되어야 문을 여는 곳이지요. 조선의 인삼과 청자는 바다를 건너면 금값이 됩니다.', 'We only open after dark. Ginseng and celadon from Joseon are worth their weight in gold across the sea.'],
        ['관아에는 비밀이고, 당신에게는 기회입니다. 유럽 항구에서 되팔면 큰돈이 됩니다.', 'A secret to the magistrate, an opportunity for you. Resell in Europe for a fine profit.']
      ]
    },
    npc: { spr: 'c.kr_trade', x: 555, y: 386, z: 1.52, bob: 1 },
    talk: { at: [555, 452], head: [555, 286], r: 250 },
    spec: {
      walk: [[52, 350, 660, 806]], solid: [[28, 300, 165, 300], [432, 384, 256, 196], [40, 95, 640, 248]],
      door: [268, 806, 150, 40], spawn: [360, 756]
    }
  },
  nagasaki: {
    region: 'japan', roomKey: 'm8rr_bm_nagasaki', bgKey: 'blackmkt_nagasaki',
    ko: '데지마 난학 상점', en: 'Dejima Rangaku Shop',
    keeper: {
      id: 'bm_keeper_nagasaki', ko: '난학 상인 모리 시게토', en: 'Mori Shigeto, the Rangaku Merchant', role: '데지마 밀교역 상인', roleEn: 'Dejima clandestine trader',
      lines: [
        ['데지마의 창고 문은 밤에만 열립니다. 아리타의 비색과 에도의 옻칠 — 모두 금지된 물건이지요.', 'The Dejima stores open only at night. Arita blue-and-white and Edo lacquer — all forbidden goods.'],
        ['막부의 눈을 피해 모은 것이니, 유럽의 값은 말하지 않아도 아시겠지요.', 'Gathered away from the shogunate’s eyes — you know what Europe will pay.']
      ]
    },
    npc: { spr: 'c.jp_trade', x: 566, y: 430, z: 1.52, bob: 1 },
    talk: { at: [566, 492], head: [566, 330], r: 250 },
    spec: {
      walk: [[42, 352, 668, 780]], solid: [[470, 436, 236, 106], [40, 186, 640, 168]],
      door: [296, 780, 150, 40], spawn: [360, 734]
    }
  },
  hirado: {
    region: 'japan', roomKey: 'm8rr_bm_hirado', bgKey: 'blackmkt_hirado',
    ko: '왜관 뒷골목 밀수방', en: 'Hirado Back-Alley Smuggling Den',
    keeper: {
      id: 'bm_keeper_hirado', ko: '남만 밀수꾼 안드레', en: 'André, the Nanban Smuggler', role: '남만 밀수상', roleEn: 'Nanban smuggler',
      lines: [
        ['포르투갈풍 뒷골목 — 번주님도 눈감아 주는 곳이지요. 조총 부품과 은괴는 유럽에서 불티나게 팔립니다.', 'A Portuguese quarter the lord pretends not to see. Matchlock parts and silver ingots sell like fire in Europe.'],
        ['소리 내지 마시오. 밤과 낮이 바뀌는 문이니 시계를 잘 보시지요.', 'Keep your voice down. This door keeps night hours — watch your clock.']
      ]
    },
    npc: { spr: 'c.jp_trade', x: 452, y: 322, z: 1.52, bob: 1 },
    talk: { at: [452, 396], head: [452, 236], r: 250 },
    spec: {
      walk: [[40, 338, 660, 800]], solid: [[24, 195, 166, 276], [330, 204, 252, 132], [584, 156, 118, 266]],
      door: [470, 800, 140, 40], spawn: [540, 748]
    }
  }
};

/* ---- 암시장 전용 희귀 품목 (일반 교역소 취급 금지) ---- */
const BM_GOODS = [
  { id: 'bm_ginseng', ko: '고려 인삼 밀수품', en: 'Smuggled Goryeo Ginseng', city: 'busanpo', cat: 'luxury', vol: 1, buy: 210, eu: 560,
    dKo: '금지된 약초. 산삼을 발효해 말린 것으로, 유럽의 귀족들이 비싼 값을 칩니다. 유럽 항구에서 고가 매입.',
    dEn: 'A banned root — cured wild ginseng that European nobles pay dearly for. Europe buys high.' },
  { id: 'bm_celadon', ko: '조선 청자 비품', en: 'Joseon Celadon Seconds', city: 'busanpo', cat: 'luxury', vol: 2, buy: 190, eu: 500,
    dKo: '관요에서 빠진 청자 그릇 한 짝. 조선에서는 비품이지만 유럽 살롱에서는 보물입니다. 유럽 항구에서 고가 매입.',
    dEn: 'A celadon vessel that missed the royal kiln. Seconds in Joseon, a treasure in European salons. Europe buys high.' },
  { id: 'bm_arita', ko: '아리타 비색 도자기', en: 'Arita Blue-and-White Porcelain', city: 'nagasaki', cat: 'luxury', vol: 2, buy: 230, eu: 600,
    dKo: '막부가 수출을 금한 아리타 도자기. 푸른 산수 무늬가 유럽 왕실의 사랑을 받습니다. 유럽 항구에서 고가 매입.',
    dEn: 'Arita porcelain whose export the shogunate forbade. Its cobalt landscapes are adored by European courts. Europe buys high.' },
  { id: 'bm_lacquer', ko: '에도 옻칠 세공품', en: 'Edo Lacquerware', city: 'nagasaki', cat: 'luxury', vol: 1, buy: 265, eu: 690,
    dKo: '칠을 거듭한 작은 약장. 흑칠에 금 가루를 뿌린 세공이 유럽에서 귀하게 취급됩니다. 유럽 항구에서 고가 매입.',
    dEn: 'A small medicine cabinet layered in lacquer, black dusted with gold. Prized across Europe. Europe buys high.' },
  { id: 'bm_matchlock', ko: '남만 조총 부품', en: 'Nanban Matchlock Parts', city: 'hirado', cat: 'luxury', vol: 2, buy: 240, eu: 630,
    dKo: '화승총의 개머리판과 용수철 부품 한 묶음. 밀반출 금지 품목이라 유럽에서도 귀합니다. 유럽 항구에서 고가 매입.',
    dEn: 'A bundle of matchlock stocks and springs — banned from export and prized even in Europe. Europe buys high.' },
  { id: 'bm_silver', ko: '밀수 은괴', en: 'Smuggled Silver Ingots', city: 'hirado', cat: 'luxury', vol: 3, buy: 305, eu: 790,
    dKo: '석은(石銀)이라 불리는 순도 높은 은덩이. 유럽 항구에 내놓으면 값이 크게 오릅니다. 유럽 항구에서 고가 매입.',
    dEn: 'High-grade silver cakes the Japanese call stone silver. They fetch a steep price in Europe. Europe buys high.' }
];
const BM_GOOD_BY_ID = {};
for (const g of BM_GOODS) BM_GOOD_BY_ID[g.id] = g;

/* ---- 밤 판정: 21:00 ~ 다음날 03:00 ---- */
function bmIsNight() {
  try { const h = ((S.min || 0) / 60) % 24; return h >= 21 || h < 3; } catch (e) { return false; }
}
function bmNightTxt() {
  const h = ((S.min || 0) / 60) % 24;
  const hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
  return ('0' + hh).slice(-2) + ':' + ('0' + mm).slice(-2);
}
function bmIsBmKind(kind) { return kind === 'bm' || kind === 'blackmarket'; }
function bmCitiesFor(cid) { return BM_GOODS.filter(g => g.city === cid); }

/* ---- 교역 시스템 편입 (TR_GOODS 등록 · 매입 목록에서 제외 · 유럽 매도 고가) ---- */
(function bmTradeIntegrate() {
  if (typeof TR_GOODS === 'undefined' || typeof TR_GOOD_BY_ID === 'undefined') return;
  if (typeof TR_CATS !== 'undefined') TR_CATS.luxury = { ko: '암시장 호화품', en: 'Black-market luxury' };
  for (const g of BM_GOODS) {
    if (TR_GOOD_BY_ID[g.id]) continue;
    g.bm = 1; g.base = g.buy; g.vola = 'H';
    TR_GOODS.push(g); TR_GOOD_BY_ID[g.id] = g;
  }
})();

/* 유럽 고가 매입 지역 */
const BM_EU_REGIONS = ['west_eu', 'iberia', 'north_eu', 'med', 'ottoman'];

/* trSellPrice 를 감싼다 — 암시장 물품은 유럽에서 고가, 동아시아에서는 헐값 */
(function bmSellPriceWrap() {
  if (typeof trSellPrice !== 'function') return;
  const _trSellPrice = trSellPrice;
  trSellPrice = function (pid, gid, svOv) {
    const g = BM_GOOD_BY_ID[gid];
    if (g) {
      const p = (typeof TR_PORTS !== 'undefined' && TR_PORTS[pid]) ? TR_PORTS[pid] : null;
      const reg = p ? p.region : '';
      const fee = (typeof trFeeSell === 'function') ? trFeeSell(pid) : 0.05;
      if (BM_EU_REGIONS.indexOf(reg) >= 0) return Math.max(1, Math.round(g.eu * (1 - fee)));
      return Math.max(1, Math.round(g.buy * 0.55));
    }
    return _trSellPrice(pid, gid, svOv);
  };
})();

/* 일반 교역소 매입 목록·시세표·추천에서 암시장 물품 제외 */
(function bmExcludeFromNormalTrade() {
  if (typeof trBuyRows === 'function') {
    const _trBuyRows = trBuyRows;
    trBuyRows = function (pid) {
      const r = _trBuyRows(pid);
      const list = (r.list || []).filter(x => !x.g.bm);
      const cnt = { all: list.filter(x => x.un).length, spec: list.filter(x => x.un && (x.isSpec || x.p4rec)).length, profit: list.filter(x => x.gain).length };
      return { list: list, cnt: cnt };
    };
  }
  /* 시세표의 분류별 표본(goods.slice(0,3))에 bm 이 끼지 않도록 cat 을 맞춘다: luxury 는 TR_CAT_KEYS 에 없어 표본에 안 들어간다 */
})();

/* ---- 실내(ROOMS) 등록 ---- */
function bmBuildRooms() {
  if (typeof ROOMS === 'undefined' || typeof M8RR_SPEC === 'undefined') return;
  for (const cid in BM_CITIES) {
    const c = BM_CITIES[cid];
    const key = c.roomKey;
    if (ROOMS[key]) continue;
    const sp = c.spec;
    ROOMS[key] = {
      name: '',
      bg: 'room.' + c.bgKey,
      map: { sx: 0, sy: 0, sc: 1, dx: 0, dy: 215 },
      bgRect: [0, 0, 720, 960],
      walk: sp.walk, solid: sp.solid,
      door: sp.door, spawn: sp.spawn,
      npcs: [{ spr: c.npc.spr, x: c.npc.x, y: c.npc.y, z: c.npc.z, bob: c.npc.bob }],
      talks: [{ id: 'main', at: c.talk.at, head: c.talk.head, label_ko: '암시장', label_en: 'Black market' }],
      talkR: c.talk.r,
      keeper: c.keeper,
      kind: 'bm', region: c.region, bmCity: cid
    };
  }
}
try { bmBuildRooms(); } catch (e) { }

/* m8cRoomSrc 확장 — kind 'bm' 이면 도시별 암시장 룸 */
(function bmRoomSrcWrap() {
  if (typeof m8cRoomSrc !== 'function') return;
  const _m8cRoomSrc = m8cRoomSrc;
  m8cRoomSrc = function (dd) {
    const kind = dd.kind === 'landmark' ? dd.room : dd.kind;
    if (bmIsBmKind(kind) && typeof M8C !== 'undefined' && BM_CITIES[M8C.id]) return BM_CITIES[M8C.id].roomKey;
    return _m8cRoomSrc(dd);
  };
})();

/* 도시 문 이름표 — M8_ROOMNAME['bm'] */
(function bmRoomName() {
  if (typeof M8_ROOMNAME !== 'undefined') {
    M8_ROOMNAME.bm = { ko: '암시장', en: 'Black market', npc_ko: '암시장 주인', npc_en: 'Black-market broker', label_ko: '암시장', label_en: 'Black market' };
  }
})();

/* ---- m8cEnterDoor 확장: 밤이 아니면 암시장 문은 닫힘 ---- */
(function bmDoorGate() {
  if (typeof m8cEnterDoor !== 'function') return;
  const _m8cEnterDoor = m8cEnterDoor;
  m8cEnterDoor = function (dd) {
    try {
      const kind = dd && dd.kind === 'landmark' ? dd.room : (dd && dd.kind);
      if (bmIsBmKind(kind)) {
        if (!bmIsNight()) {
          try { toast(T('🌙 암시장은 밤 21:00 ~ 새벽 03:00 에만 문을 엽니다 — 지금 ' + bmNightTxt(), '🌙 The black market opens only 21:00 – 03:00 — now ' + bmNightTxt()), 2800); } catch (e) { }
          return;
        }
        if (typeof M8C !== 'undefined') M8C.lastDoor = dd;
      }
    } catch (e) { }
    return _m8cEnterDoor(dd);
  };
})();

/* ---- m8RoomTalk 확장: 암시장 주인 대화 → 암시장 상점 ---- */
(function bmKeeperTalk() {
  if (typeof m8RoomTalk !== 'function') return;
  const _m8RoomTalk = m8RoomTalk;
  m8RoomTalk = function (key, kind) {
    if (!bmIsBmKind(kind)) return _m8RoomTalk(key, kind);
    const st = ROOMST[key], R = (typeof ROOMS !== 'undefined') ? ROOMS[key] : null;
    if (!st.nearTalk) { toast(T('안내인에게 가까이 가세요', 'Walk closer to the keeper')); return; }
    const kp = (R && R.keeper) ? R.keeper : { ko: '암시장 주인', en: 'Broker', role: '암시장 주인', roleEn: 'Broker', lines: [['밤에만 여는 곳이지요.', 'We only open at night.']] };
    const L = (kp.lines && kp.lines.length) ? kp.lines : [['밤에만 여는 곳이지요.', 'We only open at night.']];
    const i = (st._t || 0) % L.length; st._t = (st._t || 0) + 1;
    const ln = L[i];
    const nm = T(kp.ko, kp.en), rl = T(kp.role, kp.roleEn), body = T(ln[0], ln[1]);
    const cid = (R && R.bmCity) || (typeof M8C !== 'undefined' ? M8C.id : '');
    if (!bmIsNight()) {
      say(nm, T('이 시간에는 문을 닫습니다. 밤 21:00 ~ 새벽 03:00 에 다시 오세요.', 'We are closed at this hour. Come back between 21:00 and 03:00.'), [{ label: T('닫기', 'Close'), fn: closeDialog }], rl);
      return;
    }
    say(nm, body, [
      { label: T('📦 암시장 물건 보기', '📦 Browse black-market wares'), icon: 'coin', fn: () => { closeDialog(); openBmSheet(cid); } },
      { label: T('닫기', 'Close'), fn: closeDialog }
    ], rl);
  };
})();

/* ---- 암시장 상점 시트 ---- */
function bmCargoFree() {
  try { return Math.max(0, trCargoMax() - trCargoUsed()); } catch (e) { return 0; }
}
function bmBuy(cid, gid, qty) {
  const g = BM_GOOD_BY_ID[gid]; if (!g) return false;
  qty = Math.max(1, Math.floor(qty || 1));
  const price = g.buy;
  const gold = Math.floor(S.gold || 0);
  let can = Math.min(qty, Math.floor(gold / price), Math.floor(bmCargoFree() / g.vol));
  if (can <= 0) {
    toast(gold < price ? T('금화가 모자랍니다', 'Not enough gold') : T('화물칸이 부족합니다', 'Not enough hold space'), 1900);
    return false;
  }
  const cost = can * price;
  S.gold -= cost;
  if (!S.cargo) S.cargo = {};
  const c = S.cargo[gid] || (S.cargo[gid] = { qty: 0, avg: 0 });
  c.avg = Math.round(((c.avg * c.qty) + cost) / (c.qty + can));
  c.qty += can;
  try { if (typeof goldWhy === 'function') goldWhy('암시장 매입', 'black market'); } catch (e) { }
  try { syncHUD(); } catch (e) { }
  toast(T('📦 암시장 매입 — ' + T(g.ko, g.en) + ' ×' + can + ' · −' + num(cost) + ' G', '📦 Black-market purchase — ' + g.en + ' ×' + can + ' · −' + num(cost) + ' G'), 2200);
  openBmSheet(cid);
  return true;
}
function bmSellHint(g) {
  /* 유럽 최고 매입가 안내 */
  let best = 0, bnc = null;
  try {
    for (const pid of TR_PORT_IDS) {
      const p = TR_PORTS[pid]; if (!p || BM_EU_REGIONS.indexOf(p.region) < 0) continue;
      const pr = trSellPrice(pid, g.id);
      if (pr > best) { best = pr; bnc = p; }
    }
  } catch (e) { }
  return { best: best, port: bnc };
}
function openBmSheet(cid) {
  if (!BM_CITIES[cid]) return;
  const c = BM_CITIES[cid];
  const list = bmCitiesFor(cid);
  const gold = Math.floor(S.gold || 0);
  const free = bmCargoFree();
  let h = '<div class="trnote" style="line-height:1.5">' +
    T('🌙 <b>' + c.ko + '</b> — 밤에만 문을 여는 암시장입니다. 여기서만 구할 수 있는 물건을 유럽 항구에서 되팔면 큰 마진이 남습니다.', '🌙 <b>' + c.en + '</b> — a black market that opens only at night. The wares here are found nowhere else; resell them in Europe for a handsome margin.') +
    '</div>' +
    '<div class="trcard">' +
      '<div class="trkv"><span>' + T('보유 금화', 'Gold on hand') + '</span><b>' + num(gold) + ' G</b></div>' +
      '<div class="trkv"><span>' + T('남은 화물칸', 'Hold space left') + '</span><b>' + free + T('칸', '') + '</b></div>' +
      '<div class="trkv"><span>' + T('지금 시각', 'Time now') + '</span><b>' + bmNightTxt() + ' · ' + T('영업 중', 'Open') + '</b></div>' +
    '</div>';
  for (const g of list) {
    const own = (S.cargo && S.cargo[g.id]) ? S.cargo[g.id].qty : 0;
    const hint = bmSellHint(g);
    h += '<div class="trc" style="padding:calc(var(--u)*9) 0">' +
      '<div class="trl1"><span class="trcn">' + T(g.ko, g.en) + '</span>' + (own > 0 ? '<span class="trtag" style="color:#8ee39a">' + T('보유 ×' + own, 'held ×' + own) + '</span>' : '') + '<span class="trcp">' + num(g.buy) + ' G</span></div>' +
      '<div class="trl2"><span class="trcs" style="line-height:1.45;white-space:normal">' + T(g.dKo, g.dEn) + (hint.best ? ' <b style="color:#ffe08a">' + T('유럽 매입 최고 ' + num(hint.best) + ' G', 'Europe pays up to ' + num(hint.best) + ' G') + '</b>' : '') + '</span></div>' +
      '<div style="display:flex;gap:calc(var(--u)*6);margin-top:calc(var(--u)*5)">' +
        '<button type="button" class="btn primary" data-bm="' + g.id + '" data-q="1" style="flex:1;margin:0;height:calc(var(--u)*40);font-size:calc(var(--u)*17)">' + T('1개 매입', 'Buy 1') + '</button>' +
        '<button type="button" class="btn ghost" data-bm="' + g.id + '" data-q="5" style="flex:1;margin:0;height:calc(var(--u)*40);font-size:calc(var(--u)*17)">' + T('5개', 'Buy 5') + '</button>' +
        '<button type="button" class="btn ghost" data-bm="' + g.id + '" data-q="max" style="flex:1;margin:0;height:calc(var(--u)*40);font-size:calc(var(--u)*17)">' + T('최대', 'Max') + '</button>' +
      '</div>' +
    '</div>';
  }
  h += '<div class="trnote" style="line-height:1.45">' + T('· 암시장 물품은 일반 교역소 매입 목록에 없습니다. 보유 중인 물건은 유럽 항구(런던·플리머스·리스본·암스테르담·베네치아 등)의 교역소 「매도」에서 정식 시세로 되팔 수 있습니다.', '· Black-market goods never appear on ordinary trade lists. Sell them at a European port’s trade house (“Sell”) for the full price.') + '</div>';
  openSheet(T('🌙 암시장 · ' + c.ko, '🌙 Black market · ' + c.en), h, [
    [T('닫기', 'Close'), closeSheet, 'ghost']
  ]);
  document.querySelectorAll('#modalBody [data-bm]').forEach(b => {
    b.onclick = () => {
      const gid = b.getAttribute('data-bm'), q = b.getAttribute('data-q');
      let n = 1;
      if (q === 'max') {
        const g = BM_GOOD_BY_ID[gid];
        n = Math.max(1, Math.min(Math.floor(Math.floor(S.gold || 0) / g.buy), Math.floor(bmCargoFree() / g.vol)));
      } else n = parseInt(q, 10) || 1;
      bmBuy(cid, gid, n);
    };
  });
}

/* ---- 도시 지도 핀: 암시장 문은 낮에 「닫힘」 표시 ---- */
(function bmMapPinHook() {
  if (typeof openM8CityMap !== 'function') return;
  const _open = openM8CityMap;
  openM8CityMap = function () {
    const r = _open.apply(this, arguments);
    try {
      setTimeout(() => {
        const d = (typeof M8C !== 'undefined') ? M8C.d : null; if (!d) return;
        const closed = !bmIsNight();
        (d.doors || []).forEach((dd, i) => {
          if (!bmIsBmKind(dd.kind)) return;
          const el = document.querySelectorAll('.m8cmap .m8cp:not(.sp):not(.me):not(.dock)')[i];
          if (!el) return;
          if (closed) { el.classList.add('dis'); el.setAttribute('title', T('암시장 — 밤 21:00~03:00 에만 열림', 'Black market — open 21:00–03:00 only')); }
          else el.setAttribute('title', T('암시장 — 영업 중', 'Black market — open'));
        });
      }, 120);
    } catch (e) { }
    return r;
  };
})();
