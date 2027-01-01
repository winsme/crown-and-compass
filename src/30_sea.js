/* ---- sea — 대양·육지·안개·A* 자동항해·해도 ---- */
/* =========================================================================
   대양 항해 (실제 유럽·지중해 지형 · 안개 지도 · 자동항해)
   2026-12-17 — 4800×4800 확장 + data/sea_geo.json 실제 해안선(폴리곤) 이식.
   육지 그림과 충돌 마스크는 29c_sea_land.js 가 같은 캔버스에서 만든다(1px 일치).
   ========================================================================= */
const SEA = {
  W: (typeof SEAGEO !== 'undefined' && SEAGEO.W) || 15000,
  H: (typeof SEAGEO !== 'undefined' && SEAGEO.H) || 15225,
  cell: 60,
  ship: { x: 15040, y: 1690, a: -Math.PI / 2, v: 0, sail: 0.72 },
  start: { x: 15040, y: 1690 },
  lastPort: 'london', departPort: 'london',
  ports: [],
  pirates: [
    { x: 16000, y: 2400, a: 0, alive: true, name: '해적선 「붉은 갈고리」' },
    { x: 14300, y: 2600, a: 0, alive: true, name: '해적 슬루프 「검은 이빨」' }
  ],
  auto: false, mul: 1, discovered: 0, target: null, launch: 0,
  immune: 0, stuckT: 0, blockT: 0, escDir: 1, escT: 0, escA: 0,
  trail: [], fog: null, fogCtx: null, fogScale: 0.12,
  cam: { x: 0, y: 0 },
  near: null, encounter: 0,
  nearRuin: false,
  nearWonder: null,          /* 1.1.13 — 세계 유적 수색 구역 상륙 조사 대상 id (해안 상륙 반경 안) */
  bump: 0,
  shallow: null, shallowScale: 1 / 3.2, layersBuilt: false, speedK: 1.55,
  wx: null, floats: null, floatT: 0, nearFloat: null, dolphins: [], dolT: 2, gulls: null
};

/* ---------------- 항구 26 — 이름·부두 이름·등급·스프라이트 ----------------
   tier: big(거점 290~320) · mid(중소 240~260) · supply(보급 190~210)
   region: north(북해·발트) · iberia · med · ottoman · atlantic
   lbl: 해도/화면 이름표 방향                                     */
/* 2026-12-20 — 4부(세계 일주 360°): 동서 양끝(x<0 ↔ x>=W)이 이어진 바다 — 거리·좌표 보정 도우미 */
function seaWx(x) { const W = SEA.W || 1; if (x < 0) x += W; else if (x >= W) x -= W; return x; }
/* 2026-12-23(4차) — 입항·자동항해 도착 판정 반경을 한 곳에서 정의(거리 표기·안내 문구와 같은 값) */
const SEA_DOCK_RADIUS = 260;   /* 정박지까지 이 거리(px) 안 → 입항 가능 (260/6 ≈ 43해리) */
/* 1.1.20 — 자동항해 도착 판정 반경. 예전에는 입항 가능 반경(260px≈90km)과 같아서 항구 그림이 화면 밖에
   있을 만큼 멀리서 멈췄다(「자동항해가 끝까지 안 간다」). 이제 정박지 코앞(46px)까지 들어가 정박한다. */
const SEA_ARRIVE_RADIUS = 46;
const SEA_TOWN_RADIUS = 250;   /* 항구 마을 중심까지 */
function seaDist(ax, ay, bx, by) {
  let dx = bx - ax; const W = SEA.W || 1;
  if (dx > W / 2) dx -= W; else if (dx < -W / 2) dx += W;
  return Math.hypot(dx, by - ay);
}
const SEA_PORT_META = {
  london:     ['런던', 'London', '템스 어귀', 'Mouth of the Thames', 'big', 'north', 120, 'left', true],
  plymouth:   ['플리머스', 'Plymouth', '왕실 해군 부두', 'Royal Navy quay', 'mid', 'north', 94, 'left', true],
  bristol:    ['브리스틀', 'Bristol', '에이번 강어귀', 'Avon mouth', 'mid', 'north', 94, 'up'],
  dover:      ['도버', 'Dover', '백악 절벽 아래', 'Below the chalk', 'mid', 'north', 94, 'right'],
  amsterdam:  ['암스테르담', 'Amsterdam', '에이 강 부두', 'Amstel quays', 'big', 'north', 120, 'right'],
  hamburg:    ['함부르크', 'Hamburg', '엘베 강 부두', 'Elbe quays', 'big', 'north', 120, 'down'],
  lubeck:     ['뤼베크', 'Lübeck', '발트 해 어귀', 'Baltic mouth', 'mid', 'north', 94, 'up'],
  bergen:     ['베르겐', 'Bergen', '브뤼겐 목조 부두', 'Bryggen wharf', 'mid', 'north', 94, 'left'],
  lisbon:     ['리스본', 'Lisbon', '타구스 강어귀', 'Tagus estuary', 'big', 'iberia', 120, 'left'],
  seville:    ['세비야', 'Seville', '과달키비르 하구', 'Guadalquivir mouth', 'big', 'iberia', 120, 'left'],
  barcelona:  ['바르셀로나', 'Barcelona', '카탈루냐 해안', 'Catalan coast', 'big', 'iberia', 120, 'right'],
  marseille:  ['마르세유', 'Marseille', '사자 만', 'Gulf of Lions', 'big', 'med', 120, 'left'],
  genoa:      ['제노바', 'Genoa', '리구리아 해', 'Ligurian sea', 'big', 'med', 120, 'right'],
  naples:     ['나폴리', 'Naples', '나폴리 만', 'Bay of Naples', 'big', 'med', 120, 'right'],
  venice:     ['베네치아', 'Venice', '아드리아 해', 'Adriatic', 'big', 'med', 120, 'up'],
  dubrovnik:  ['두브로브니크', 'Dubrovnik', '라구사 성벽', 'Ragusan walls', 'mid', 'med', 94, 'right'],
  istanbul:   ['이스탄불', 'Istanbul', '금각만', 'Golden Horn', 'big', 'ottoman', 120, 'left'],
  alexandria: ['알렉산드리아', 'Alexandria', '나일 하구', 'Nile mouth', 'big', 'ottoman', 120, 'right'],
  tunis:      ['튀니스', 'Tunis', '라굴레트 부두', 'La Goulette quay', 'mid', 'ottoman', 94, 'down'],
  famagusta:  ['파마구스타', 'Famagusta', '키프로스 동해안', 'Cyprus east coast', 'mid', 'med', 94, 'right'],
  madeira:    ['마데이라', 'Madeira', '대서양 섬', 'Atlantic isle', 'supply', 'atlantic', 75, 'left'],
  canaries:   ['카나리아', 'Canaries', '카나리아 해류', 'Canary current', 'supply', 'atlantic', 75, 'left'],
  azores:     ['아조레스', 'Azores', '대서양 중부', 'Mid-Atlantic', 'supply', 'atlantic', 75, 'left'],
  cape_verde: ['카보베르데', 'Cape Verde', '적도 앞바다', 'Before the line', 'supply', 'atlantic', 75, 'up'],
  unknown:    ['미지의 항구', 'Unknown harbour', '지도에 없는 곳', 'Not on the chart', 'mid', 'atlantic', 132, 'left'],
  cove:       ['해적 은신처', 'Pirate cove', '붉은 갈고리', 'Red Hook', 'mid', 'atlantic', 142, 'left'],
  /* ── 2부 신규 9항구 (2026-12-18) ── */
  kaffa:          ['카파', 'Kaffa', '흑해 성벽 항구', 'Black Sea walled port', 'mid', 'africa', 94, 'right'],
  elmina:         ['엘미나', 'Elmina', '황금해안 성채', 'Gold Coast castle', 'big', 'africa', 120, 'left'],
  capetown:       ['케이프타운', 'Cape Town', '테이블만 부두', 'Table Bay', 'big', 'africa', 120, 'left'],
  cape_anchorage: ['희망봉 정박지', 'Cape Anchorage', '희망봉 앞바다', 'Off the Cape', 'supply', 'africa', 75, 'right'],
  sofala:         ['소팔라', 'Sofala', '모잠비크 금항', 'Mozambique gold coast', 'mid', 'africa', 94, 'right'],
  mombasa:        ['몸바사', 'Mombasa', '스와힐리 산호항', 'Swahili coral port', 'mid', 'africa', 94, 'right'],
  zanzibar:       ['잔지바르', 'Zanzibar', '향료의 섬', 'Isle of cloves', 'mid', 'africa', 94, 'right'],
  st_helena:      ['세인트헬레나', 'St Helena', '남대서양 화산섬', 'South Atlantic isle', 'supply', 'atlantic', 75, 'left'],
  noronha:        ['페르난두 지 노로냐', 'Fernando de Noronha', '적도 대서양', 'Equatorial Atlantic', 'supply', 'atlantic', 75, 'right'],
  /* ── 3부 신규 18항구 (2026-12-20) — 인도·동남아 9 + 동아시아 9 ── */
  goa:        ['고아', 'Goa', '포르투갈령 인도 거점', 'Portuguese India', 'big', 'india_sea', 120, 'left'],
  malacca:    ['말라카', 'Malacca', '말라카 해협 관문', 'Strait of Malacca', 'big', 'india_sea', 120, 'right'],
  cochin:     ['코친', 'Cochin', '케랄라 향신료 항', 'Kerala spice coast', 'mid', 'india_sea', 94, 'left'],
  calicut:    ['캘리컷', 'Calicut', '말라바르 후추 항', 'Malabar pepper road', 'mid', 'india_sea', 94, 'left'],
  colombo:    ['콜롬보', 'Colombo', '실론 계피 항', 'Ceylon cinnamon isle', 'mid', 'india_sea', 94, 'left'],
  aceh:       ['아체', 'Aceh', '수마트라 북단 술탄국', 'Sultanate of Aceh', 'mid', 'india_sea', 94, 'up'],
  makassar:   ['마카사르', 'Makassar', '술라웨시 부기스 항', 'Bugis port of Sulawesi', 'mid', 'india_sea', 94, 'right'],
  mauritius:  ['모리셔스', 'Mauritius', '인도양 남부 화산섬', 'Volcanic isle of the Indian Ocean', 'supply', 'india_sea', 75, 'right'],
  maldives:   ['몰디브', 'Maldives', '산호초 환초', 'Coral atoll', 'supply', 'india_sea', 75, 'left'],
  andaman:    ['안다만', 'Andaman', '인도양 동부 정글섬', 'Andaman jungle isle', 'supply', 'india_sea', 75, 'left'],
  busanpo:    ['부산포', 'Busanpo', '조선 남해 왜관', 'Joseon southern wenkan', 'big', 'east_asia', 120, 'right'],
  macau:      ['마카오', 'Macao', '명·포르투갈 중계항', 'Ming-Portuguese entrepôt', 'big', 'east_asia', 120, 'right'],
  nagasaki:   ['나가사키', 'Nagasaki', '규슈 언덕 항구', 'Kyushu hill port', 'big', 'east_asia', 120, 'right'],
  quanzhou:   ['천주', 'Quanzhou', '명 복건성 항', 'Fujian port of Ming', 'mid', 'east_asia', 94, 'right'],
  hirado:     ['히라도', 'Hirado', '히라도 섬 정항', 'Hirado island port', 'mid', 'east_asia', 94, 'right'],
  hanoi:      ['하노이', 'Hanoi', '대월 홍하 삼각주', 'Red River delta of Dai Viet', 'mid', 'east_asia', 94, 'right'],
  manila:     ['마닐라', 'Manila', '스페인 마닐라 성시', 'Spanish walled Manila', 'mid', 'east_asia', 94, 'left'],
  guam:       ['괌', 'Guam', '태평양 서부 보급항', 'Western Pacific supply isle', 'supply', 'east_asia', 75, 'left'],
  /* ── 4부 신규 10항구 + 남극 빙하 정박지 (2026-12-20) ── */
  boston:      ['보스턴', 'Boston', '뉴잉글랜드 청교도 항', 'New England Puritan port', 'big', 'north_america', 120, 'right'],
  havana:      ['아바나', 'Havana', '보물선단의 기항지', 'Treasure fleet haven', 'big', 'caribbean', 120, 'up'],
  roanoke:     ['로어노크', 'Roanoke', '사운드 해안 개척지', 'Sound colony', 'mid', 'north_america', 94, 'right'],
  newhaven:    ['뉴헤이븐', 'Newhaven', '뉴잉글랜드 회중 항', 'Puritan meeting haven', 'mid', 'north_america', 94, 'left'],
  st_johns:    ['세인트존스', 'St. Johns', '뉴펀들랜드 대구 어장', 'Newfoundland cod grounds', 'mid', 'north_america', 94, 'right'],
  jamestown:   ['제임스타운', 'Jamestown', '버지니아 담배 식민지', 'Virginia tobacco colony', 'mid', 'north_america', 94, 'left'],
  greenland_s: ['그린란드 남단', 'Greenland S.', '북극항로 보급항', 'Arctic route supply', 'supply', 'north_america', 75, 'left'],
  veracruz:    ['베라크루즈', 'Veracruz', '멕시코 은 수출항', 'Mexican silver port', 'mid', 'caribbean', 94, 'right'],
  cartagena:   ['카르타헤나', 'Cartagena', '스페인 은의 보고', 'Spanish silver vault', 'mid', 'caribbean', 94, 'down'],
  portobelo:   ['포르토벨로', 'Portobelo', '파나마 지협 보물항', 'Panama treasure port', 'mid', 'caribbean', 94, 'left'],
  antarctica:  ['남방의 끝(펭귄 곶)', 'Penguin Cape (Antarctica)', '남극 빙하 탐험 정박지', 'Antarctic glacier anchorage', 'supply', 'antarctica', 75, 'up']
};
/* 항구 마을 스프라이트 픽셀 비율(가로:세로) — 2026-12-17 새로 만든 22종 실측값 */
const SEA_PORT_AR = {
  london: 0.859, lisbon: 0.719, venice: 0.892, istanbul: 0.804, seville: 0.811, amsterdam: 0.812,
  genoa: 0.790, alexandria: 0.879, hamburg: 0.885, marseille: 0.817, naples: 0.756, barcelona: 0.775,
  plymouth: 0.870, dover: 1.028, bristol: 0.768, lubeck: 0.772, bergen: 0.890, dubrovnik: 0.796,
  tunis: 0.833, famagusta: 0.849, madeira: 0.848, canaries: 0.808, azores: 0.795, cape_verde: 0.828,
  unknown: 0.930, cove: 0.876,
  kaffa: 0.612, elmina: 0.649, capetown: 0.794, cape_anchorage: 0.795, sofala: 0.536,
  mombasa: 0.657, zanzibar: 0.761, st_helena: 0.853, noronha: 0.735,
  /* 2026-12-20 — 3부 신규 18항구 실측 AR */
  goa: 0.820, malacca: 0.616, busanpo: 0.689, macau: 0.757, nagasaki: 0.752,
  cochin: 0.633, calicut: 0.881, colombo: 0.699, aceh: 0.758, makassar: 0.685,
  quanzhou: 0.903, hirado: 0.736, hanoi: 0.656, manila: 0.701,
  mauritius: 0.676, maldives: 0.619, andaman: 0.782, guam: 0.646,
  /* 2026-12-20 — 4부 10항구 + 남극 실측 AR */
  boston: 0.666, havana: 0.650, roanoke: 0.622, newhaven: 0.615, st_johns: 0.767,
  jamestown: 0.823, veracruz: 0.763, cartagena: 0.745, portobelo: 0.659, greenland_s: 0.797,
  antarctica: 0.782,
};(function seaPorts() {
  const G = (typeof SEAGEO !== 'undefined' && SEAGEO) ? SEAGEO : null;
  if (!G) return;
  for (const id in SEA_PORT_META) {
    /* 2026-12-19 — '미지의 항구(unknown)'는 스토리상 입항할 수 없는 곳(전용 항구 맵 없음).
       바다 항구 목록에 넣지 않아 가까이 가도 입항 버튼·닻 마커·자동항해·지도 표시가 잡히지 않게 한다. */
    if (id === 'unknown') continue;
    const m = SEA_PORT_META[id], gp = G.ports[id];
    if (!gp) continue;
    const sp = (id === 'unknown') ? 'sea_islet' : (id === 'cove') ? 'sea_cove' : ('port_' + id);
    SEA.ports.push({
      id: id, name: m[0], en: m[1], sub: m[2], subEn: m[3], tier: m[4], region: m[5],
      sw: m[6], sh: Math.round(m[6] * (SEA_PORT_AR[id] || 0.86)), lbl: m[7], home: !!m[8],
      x: gp.p[0], y: gp.p[1], dx: gp.d[0], dy: gp.d[1],
      seen: !!m[8], m8: 1, spr: sp, ax: .55, ay: .74
    });
  }
  /* 처음부터 보이는 항구: 런던·플리머스(본거지) — 시작 항구는 실제 출발지인 플리머스 */
  const pp = SEA.ports.find(p => p.id === 'plymouth') || SEA.ports.find(p => p.id === 'london');
  if (pp) { SEA.ship.x = pp.dx + 40; SEA.ship.y = pp.dy + 90; SEA.start.x = SEA.ship.x; SEA.start.y = SEA.ship.y; }
})();

/* =========================================================================
   16비트 대양 — 승인 시안(sea_playable_1to1)의 물 타일을 추출해 미러 반복(심리스)
   + 연안 에메랄드 수심 그라데이션 + 물보라 크레스트 + 바람결 띠 + 동적 날씨
   ========================================================================= */
function hashW(x, y, s) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
/* 96px 물 타일 → 심리스 패턴
   2026-12-17: 옛 2×2 미러 합성은 타일의 좌/우 밝기 차(약 9단)가 대칭으로 겹쳐
   192px마다 넓은 세로 띠(옅은 이음매)로 보였다.
   → ① 저주파(열·행 평균) 성분을 걷어내고 ② 반 칸 이동본과 테두리를 크로스페이드한다. */
function _oceanFlatten(d, S0, noFade) {
  const cm = new Float32Array(S0), rm = new Float32Array(S0);
  for (let y = 0; y < S0; y++) {
    const row = y * S0;
    for (let x = 0; x < S0; x++) {
      const o = (row + x) * 4;
      const v = (d[o] + d[o + 1] + d[o + 2]) / 3;
      cm[x] += v / S0; rm[y] += v / S0;
    }
  }
  const smooth = (a) => {
    const N = a.length, out = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let s = 0;
      for (let k = -12; k <= 12; k++) s += a[(i + k + N * 6) % N];
      out[i] = s / 25;
    }
    return out;
  };
  const cs = smooth(cm), rs = smooth(rm);
  let cmv = 0, rmv = 0;
  for (let i = 0; i < S0; i++) { cmv += cs[i] / S0; rmv += rs[i] / S0; }
  for (let y = 0; y < S0; y++) {
    const row = y * S0;
    const dy = (rs[y] - rmv);
    for (let x = 0; x < S0; x++) {
      const o = (row + x) * 4;
      const dv = dy + (cs[x] - cmv);
      d[o] = Math.max(0, Math.min(255, d[o] - dv));
      d[o + 1] = Math.max(0, Math.min(255, d[o + 1] - dv));
      d[o + 2] = Math.max(0, Math.min(255, d[o + 2] - dv));
    }
  }
  if (noFade) return;
  /* ② 반 칸 이동 크로스페이드 — 테두리에서 이동본 100%, 안쪽은 원본 100% */
  const src = new Uint8ClampedArray(d);
  const F = Math.max(6, Math.round(S0 * 0.18));
  for (let y = 0; y < S0; y++) {
    const row = y * S0;
    const dyv = Math.min(y, S0 - 1 - y);
    for (let x = 0; x < S0; x++) {
      const dv = Math.min(dyv, x, S0 - 1 - x);
      if (dv >= F) continue;
      let t = 1 - dv / F; t = t * t * (3 - 2 * t);
      const o = (row + x) * 4;
      const o2 = ((((y + S0 / 2) | 0) % S0) * S0 + (((x + S0 / 2) | 0) % S0)) * 4;
      d[o] = src[o] * (1 - t) + src[o2] * t;
      d[o + 1] = src[o + 1] * (1 - t) + src[o2 + 1] * t;
      d[o + 2] = src[o + 2] * (1 - t) + src[o2 + 2] * t;
    }
  }
}
function oceanSeamlessPat(key) {
  const im = IMG['bg.' + key];
  if (!im || !im.complete || !im.naturalWidth) return null;
  const S0 = im.naturalWidth;
  const c0 = document.createElement('canvas'); c0.width = c0.height = S0;
  const g0 = c0.getContext('2d', { willReadFrequently: true });
  g0.imageSmoothingEnabled = false;
  g0.drawImage(im, 0, 0);
  try {
    const id = g0.getImageData(0, 0, S0, S0);
    _oceanFlatten(id.data, S0, true);
    g0.putImageData(id, 0, 0);
  } catch (e) { }
  /* 저주파를 걷어낸 타일을 2×2 미러로 이어 붙인다 — 미러는 이음매가 정확히 0 */
  const c = document.createElement('canvas'); c.width = c.height = S0 * 2;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(c0, 0, 0);
  g.save(); g.translate(S0 * 2, 0); g.scale(-1, 1); g.drawImage(c0, 0, 0); g.restore();
  g.save(); g.translate(0, S0 * 2); g.scale(1, -1); g.drawImage(c0, 0, 0); g.restore();
  g.save(); g.translate(S0 * 2, S0 * 2); g.scale(-1, -1); g.drawImage(c0, 0, 0); g.restore();
  OCEAN.psz = S0 * 2;
  return ctx.createPattern(c, 'repeat');
}
function oceanMirrorPat(key) { return oceanSeamlessPat(key); }
const OCEAN = { pat: {}, ready: false, fogTex: null, psz: 96 };
function oceanInit() {
  if (OCEAN.ready) return;
  OCEAN.pat.deep = oceanMirrorPat('ocean_tile_deep');
  OCEAN.pat.mid = oceanMirrorPat('ocean_tile_mid');
  OCEAN.pat.shal = oceanMirrorPat('ocean_tile_shal');
  /* 큰 물빛 얼룩(깊이 변화) — 480px 반복 패턴, 0.8 패럴랙스 */
  const b = document.createElement('canvas'); b.width = b.height = 480;
  const g = b.getContext('2d'); const rr = mulberry(4242);
  /* 2026-12-17: 얼룩을 9번(±480) 겹쳐 그려 타일 경계에서 잘리던 세로·가로 이음매를 없앤다 */
  for (let i = 0; i < 30; i++) {
    const x = rr() * 480, y = rr() * 480, rad = 70 + rr() * 130;
    const teal = rr() < .52;
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const px2 = x + ox * 480, py2 = y + oy * 480;
      if (px2 + rad < 0 || px2 - rad > 480 || py2 + rad < 0 || py2 - rad > 480) continue;
      const rg = g.createRadialGradient(px2, py2, 0, px2, py2, rad);
      rg.addColorStop(0, teal ? 'rgba(40,132,146,.17)' : 'rgba(2,12,30,.22)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(px2, py2, rad, 0, TAU); g.fill();
    }
  }
  OCEAN.pat.blotch = ctx.createPattern(b, 'repeat');
  /* 해무 결 텍스처 */
  const f = document.createElement('canvas'); f.width = f.height = 512;
  const fg = f.getContext('2d'); const r2 = mulberry(9191);
  for (let i = 0; i < 46; i++) {
    const x = r2() * 512, y = r2() * 512, rad = 40 + r2() * 100;
    const a0 = 'rgba(214,228,238,' + (.16 + r2() * .12) + ')';
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const px2 = x + ox * 512, py2 = y + oy * 512;
      if (px2 + rad < 0 || px2 - rad > 512 || py2 + rad < 0 || py2 - rad > 512) continue;
      const rg = fg.createRadialGradient(px2, py2, 0, px2, py2, rad);
      rg.addColorStop(0, a0);
      rg.addColorStop(1, 'rgba(214,228,238,0)');
      fg.fillStyle = rg; fg.beginPath(); fg.arc(px2, py2, rad, 0, TAU); fg.fill();
    }
  }
  OCEAN.fogTex = f;
  OCEAN.ready = true;
}
/* 연안 수심 그라데이션 — 2026-12-17 대양 확대(15000)로 마스크 방식 폐기.
   drawCoastFoam 이 해안선을 따라 에메랄드 여울 띠를 직접 그린다(메모리 0). */
function seaBuildShallow() { return; }
function seaBuildShallowOld() {
  if (SEA.shallow) return;
  const s = SEA.shallowScale, w = Math.ceil(SEA.W * s), h = Math.ceil(SEA.H * s);
  const occ = new Uint8Array(w * h);
  for (let gy = 0; gy < h; gy++) {
    const wy = Math.min(SEA.H - 1, Math.floor(gy / s) + 1);
    for (let gx = 0; gx < w; gx++) {
      const wx = Math.min(SEA.W - 1, Math.floor(gx / s) + 1);
      if (seaIsLand(wx, wy)) occ[gy * w + gx] = 1;
    }
  }
  /* 2패스 챔퍼 거리 변환 (셀 단위, 대각 √2≈1.414) */
  const D = new Float32Array(w * h);
  const BIG = 1e6;
  for (let i = 0; i < w * h; i++) D[i] = occ[i] ? 0 : BIG;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!D[i]) continue;
    let d = D[i];
    if (x > 0) d = Math.min(d, D[i - 1] + 1);
    if (y > 0) {
      d = Math.min(d, D[i - w] + 1);
      if (x > 0) d = Math.min(d, D[i - w - 1] + 1.414);
      if (x < w - 1) d = Math.min(d, D[i - w + 1] + 1.414);
    }
    D[i] = d;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; if (!D[i]) continue;
    let d = D[i];
    if (x < w - 1) d = Math.min(d, D[i + 1] + 1);
    if (y < h - 1) {
      d = Math.min(d, D[i + w] + 1);
      if (x < w - 1) d = Math.min(d, D[i + w + 1] + 1.414);
      if (x > 0) d = Math.min(d, D[i + w - 1] + 1.414);
    }
    D[i] = d;
  }
  const cvS = document.createElement('canvas'); cvS.width = w; cvS.height = h;
  const g = cvS.getContext('2d');
  const img = g.createImageData(w, h); const px = img.data;
  const cellPx = 1 / s;                       /* 셀 하나 = 3px */
  for (let i = 0; i < w * h; i++) {
    if (occ[i]) continue;
    const dp = D[i] * cellPx;                  /* 육지까지 거리(px) */
    if (dp > 250) continue;
    let r, gg, b, a;
    if (dp < 13) { r = 148; gg = 224; b = 214; a = 0.42 * (1 - dp / 13) + 0.18; }
    else {
      const t = clamp((dp - 13) / 237, 0, 1);
      /* 여울(에메랄드 청록) → 중간 물빛 → 투명 */
      r = lerp(36, 8, t); gg = lerp(158, 96, t); b = lerp(146, 128, t);
      a = Math.pow(1 - t, 1.5) * 0.50;
    }
    const o = i * 4;
    px[o] = r; px[o + 1] = gg; px[o + 2] = b; px[o + 3] = Math.round(a * 255);
  }
  g.putImageData(img, 0, 0);
  SEA.shallow = cvS;
  SEA.layersBuilt = true;
}
function drawSeaStreaks(cx, cy, t, al) {
  const wa = S.wind.a, dx = Math.cos(wa), dy = Math.sin(wa);
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 13; i++) {
    const L = 130 + hashW(i, 1, 77) * 230;
    const sp = 26 + hashW(i, 2, 77) * 34;
    const ww = CW + 460, wh = CH + 460;
    const px = ((hashW(i, 3, 77) * ww - cx * 0.9 + dx * sp * t) % ww + ww) % ww - 230;
    const py = ((hashW(i, 4, 77) * wh - cy * 0.9 + dy * sp * t) % wh + wh) % wh - 230;
    const a = (.045 + hashW(i, 5, 77) * .065) * al;
    ctx.strokeStyle = 'rgba(188,232,246,' + a.toFixed(3) + ')'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let k = 0; k <= 6; k++) {
      const s = k / 6;
      const x = px + dx * L * (s - .5) + dy * Math.sin(s * 5 + t * .7 + i) * 3;
      const y = py + dy * L * (s - .5) - dx * Math.sin(s * 5 + t * .7 + i) * 3;
      if (!k) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}
/* 시안에서 추출한 물보라 크레스트 — 월드 해시 자리마다 살아 움직인다 */
function drawSeaCrests(cx, cy, t, al, dens, waveAmp) {
  const atlas = IMG['bg.sea_crests'];
  if (!atlas || !atlas.complete || !atlas.naturalWidth) return;
  const cell = 132;
  const x0 = Math.floor(cx / cell), y0 = Math.floor(cy / cell);
  const nx = Math.ceil(CW / cell) + 2, ny = Math.ceil(CH / cell) + 2;
  const amp = waveAmp == null ? 1 : waveAmp;
  for (let gy = 0; gy < ny; gy++) for (let gx = 0; gx < nx; gx++) {
    const wx = x0 + gx, wy = y0 + gy;
    const h = hashW(wx, wy, 11);
    if (h > .62 * dens) continue;
    const idx = Math.floor(hashW(wx, wy, 12) * 6) % 6;
    const dr = Math.sin(t * .45 + h * 19) * 7;
    const px = wx * cell - cx + hashW(wx, wy, 13) * cell + dr;
    const py = wy * cell - cy + hashW(wx, wy, 14) * cell + Math.sin(t * 1.1 + h * 9) * (1.4 * amp);
    const breath = .5 + .5 * Math.sin(t * .9 + h * 23);
    const sc = (0.9 + hashW(wx, wy, 15) * .45) * (1 + (amp - 1) * .35);
    const a = (.20 + .58 * breath) * al;
    const w = 48 * sc, hh = 20 * sc;
    ctx.globalAlpha = a;
    ctx.drawImage(atlas, idx * 48, 0, 48, 20, px - w / 2, py - hh / 2, w, hh);
  }
  ctx.globalAlpha = 1;
}
/* cam: 스크롤 기준점 · t: 시간 · opt: 날씨/밀도 */
function drawOcean(cam, t, opt) {
  const o = opt || {};
  const al = o.alpha == null ? 1 : o.alpha;
  oceanInit();
  const cx = Math.floor(cam.x || 0), cy = Math.floor(cam.y || 0);
  const wx = o.weather || (SEA.wx || { fog: 0, rain: 0 });
  const squall = wx.rain || 0, fog = wx.fog || 0;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const W = CW, H = CH;
  /* 1) 심해 타일 */
  if (OCEAN.pat.deep) {
    ctx.save(); ctx.translate(-(cx % OCEAN.psz), -(cy % OCEAN.psz));
    ctx.fillStyle = OCEAN.pat.deep; ctx.fillRect(0, 0, W + OCEAN.psz, H + OCEAN.psz); ctx.restore();
  } else { ctx.fillStyle = '#04305a'; ctx.fillRect(0, 0, W, H); }
  /* 2) 중간 물빛 타일 (반투명 겹침으로 깊이 변화) */
  if (OCEAN.pat.mid) {
    ctx.globalAlpha = (.58 + .10 * Math.sin(t * .11)) * al;
    ctx.save(); ctx.translate(-(cx % OCEAN.psz), -(cy % OCEAN.psz));
    ctx.fillStyle = OCEAN.pat.mid; ctx.fillRect(0, 0, W + OCEAN.psz, H + OCEAN.psz); ctx.restore();
  }
  /* 3) 큰 물빛 얼룩 — 0.8 패럴랙스 */
  if (OCEAN.pat.blotch) {
    ctx.globalAlpha = .9 * al;
    const bx = ((cx * .8) % 480), by = ((cy * .8) % 480);
    ctx.save(); ctx.translate(-bx, -by); ctx.fillStyle = OCEAN.pat.blotch; ctx.fillRect(0, 0, W + 480, H + 480); ctx.restore();
  }
  ctx.globalAlpha = 1;
  /* 4) 연안 에메랄드 여울 — drawCoastFoam 이 해안선 띠로 그린다 */
  /* 4.5) 해역 3색 — 북해(청회색) · 대서양(네이비) · 지중해(코발트·터키옥)
     경계는 29c 가 미리 크게 흐려 둔 마스크로만 칠한다(직선 칼자국 없음) */
  const seaReg = seaRegionAt(cx + W / 2, cy + H / 2);
  if (typeof LAND !== 'undefined' && LAND.seas) {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    if (LAND.seas.north) {
      const sw2 = Math.round(W * SEA.medS), sh2 = Math.round(H * SEA.medS);
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = .85;
      ctx.drawImage(LAND.seas.north, Math.round(cx * SEA.medS), Math.round(cy * SEA.medS), sw2, sh2, 0, 0, W, H);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = .22;
      ctx.drawImage(LAND.seas.north, Math.round(cx * SEA.medS), Math.round(cy * SEA.medS), sw2, sh2, 0, 0, W, H);
    }
    if (LAND.seas.med) {
      const sw2 = Math.round(W * SEA.medS), sh2 = Math.round(H * SEA.medS);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = .62;
      ctx.drawImage(LAND.seas.med, Math.round(cx * SEA.medS), Math.round(cy * SEA.medS), sw2, sh2, 0, 0, W, H);
    }
    ctx.restore();
    /* 지중해 햇살 글린트 */
    if (seaReg.med > .25) {
      const gs = Math.floor(t * 2.4);
      ctx.save();
      ctx.globalAlpha = 1;
      for (let i = 0; i < 46; i++) {
        const rx = (Math.sin((i + gs) * 12.9898) * 43758.5453) % 1;
        const ry = (Math.sin((i + gs) * 78.233) * 24634.6345) % 1;
        const gx2 = ((rx < 0 ? rx + 1 : rx) * W), gy2 = ((ry < 0 ? ry + 1 : ry) * H);
        const kk = seaReg.med;
        if (kk < .25) continue;
        const gw = 4 + ((i * 7 + gs) % 3) * 5;
        ctx.globalAlpha = .8 * kk * (.3 + .7 * Math.abs(Math.sin(t * 3 + i * 1.7)));
        ctx.fillStyle = '#eafcff';
        ctx.fillRect(gx2, gy2, gw, 2);
      }
      ctx.restore();
    }
  }
  /* 5) 날씨에 따른 색조 — 스콜은 어둡게, 해무는 뿌옇게 */
  if (squall > .01) { ctx.fillStyle = 'rgba(6,14,28,' + (.30 * squall).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
  if (fog > .01) { ctx.fillStyle = 'rgba(168,194,206,' + (.16 * fog).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
  /* 6) 바람결 · 해류 띠 — 대서양은 긴 너울, 북해는 짧고 잦은 물결 */
  drawSeaStreaks(cx, cy, t, al * (1 + squall * .6));
  /* 7) 물보라 크레스트 — 북해·영불 해협은 잦은 흰 거품 */
  const dens = (seaReg.north > .35 ? 1.9 : (seaReg.med > .35 ? 1.05 : 1)) + squall * 0.85;
  drawSeaCrests(cx, cy, t, al, dens, 1 + squall * 1.8);
  ctx.restore();
}
/* =========================================================================
   육지 · 항구 — 16비트 픽셀아트 스프라이트 (알파 마스크 = 1px 일치 충돌)
   ========================================================================= */
const SEALAND = { mask: null, mw: 0, mh: 0, ready: false, list: null };
function mulberry(seed) {
  let a = (seed || 1) >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* 육지 캔버스는 29c_sea_land.js 가 만든다 — 그림과 충돌이 같은 캔버스에서 나온다 */
function seaLandBuild() {
  if (typeof landBuild === 'function') landBuild();
  if (typeof LAND !== 'undefined' && LAND.bits) { SEALAND.ready = true; SEALAND.mask = LAND.bits; SEALAND.mw = LAND.mw; SEALAND.mh = LAND.mh; SEALAND.stride = LAND.stride; }
  if (typeof seaTintBuild === 'function') seaTintBuild();
  if (typeof LAND !== 'undefined' && LAND.seaS) SEA.medS = LAND.seaS;
  return SEALAND;
}
/* 2026-12-24(7차) — 준설 항로(SEA_LANES): 지형상 선체 폭(42px)보다 좁아 드나들 수 없는 해협 목(지브롤터 서쪽 입구,
   스페인 남단과 북아프리카 사이 폭 25~50px)을 선체가 지나갈 수 있게 열어 둔 가상 수로.
   충돌 판정에서만 그 구간의 땅을 물로 본다(지도 그림은 그대로). 이 항로가 없어 대서양↔지중해 사이 자동항해가 모두 막혔다. */
const SEA_LANES = [
  { id: 'gibraltar', hw: 46, x0: 18640, y0: 9390, x1: 19080, y1: 9580,
    pts: [[18700, 9524], [18790, 9464], [18860, 9454], [18940, 9460], [19020, 9468]] },
  /* 1.1.20 — 덴마크 해협(외레순드): 100px 격자·선폭 판정보다 좁아 발트해(뤼베크)까지 자동항해가
     닿지 못하던 물길을 준설 항로로 열어 둔다(지브롤터와 같은 방식). 그림은 그대로. */
  { id: 'oresund', hw: 50, x0: 22090, y0: 4240, x1: 22280, y1: 4560,
    pts: [[22160, 4250], [22165, 4320], [22195, 4380], [22175, 4440], [22155, 4490], [22150, 4550]] }
];
function seaInLane(x, y) {
  for (let i = 0; i < SEA_LANES.length; i++) {
    const L = SEA_LANES[i];
    if (x < L.x0 || x > L.x1 || y < L.y0 || y > L.y1) continue;
    const P = L.pts, hw2 = L.hw * L.hw;
    for (let j = 0; j + 1 < P.length; j++) {
      const ax = P[j][0], ay = P[j][1], bx = P[j + 1][0], by = P[j + 1][1];
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
      let t = ((x - ax) * dx + (y - ay) * dy) / L2; t = t < 0 ? 0 : (t > 1 ? 1 : t);
      const qx = ax + dx * t, qy = ay + dy * t;
      if ((x - qx) * (x - qx) + (y - qy) * (y - qy) <= hw2) return true;
    }
  }
  return false;
}
/* 화면에 보이는 땅 = 충돌 (같은 캔버스의 알파로 만든 비트마스크) */
function seaIsLand(x, y) {
  const A = seaLandBuild();
  if (!A.ready || !A.mask) return false;
  const ls = (typeof LAND !== 'undefined' && LAND.s) ? LAND.s : 1;
  if (SEA.W) { if (x < 0) x += SEA.W; else if (x >= SEA.W) x -= SEA.W; }   /* 4부 세계 일주: 동서 이어짐 */
  if (SEA_LANES.length && seaInLane(x, y)) return false;                   /* 준설 항로 — 선체가 지나갈 수 있는 물 */
  const xi = Math.floor(x * ls), yi = Math.floor(y * ls);
  if (xi < 0 || yi < 0 || xi >= A.mw || yi >= A.mh) return true;
  const p = yi * (A.stride || ((A.mw + 7) >> 3)) + (xi >> 3);
  return (A.mask[p] & (1 << (xi & 7))) !== 0;
}
/* 배 몸통(원)이 땅에 닿는가 — 8방 링 + 중심, 3점 이상이면 막힘 */
function shipBlockedAt(x, y, r) {
  const rad = r || 34;
  if (seaIsLand(x, y)) return true;
  let landN = 0;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU;
    if (seaIsLand(x + Math.cos(a) * rad, y + Math.sin(a) * rad)) landN++;
  }
  return landN >= 3;
}
/* 실제 선체(길이 112 · 폭 44) 다각형 충돌 — 좁은 해협은 지나가고 섬은 절대 못 뚫는다 */
const HULL_HL = 50, HULL_HW = 21;
function seaHullBlocked(x, y, ang) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  if (seaIsLand(x, y)) return true;
  /* 선수·중앙·선미를 따라 양현 3점씩 */
  for (const t of [1, 0.55, 0.05, -0.45, -0.95]) {
    const bx = x + ca * HULL_HL * t, by = y + sa * HULL_HL * t;
    const w = HULL_HW * (t > 0.9 ? .45 : (t < -0.9 ? .55 : 1));
    if (seaIsLand(bx, by)) return true;
    if (seaIsLand(bx - sa * w, by + ca * w)) return true;
    if (seaIsLand(bx + sa * w, by - ca * w)) return true;
  }
  return false;
}
/* 앞쪽 뱃길 여유 — 진행 방향으로 막히는 거리(px). max 까지 트여 있으면 max */
function seaClearance(x, y, ang, max) {
  const mx = max || 190;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  for (let d = 26; d <= mx; d += 18) {
    if (shipBlockedAt(x + ca * d, y + sa * d, 26)) return d;
  }
  return mx;
}

/* ── 항구 정박지: 항구 마을에서 '뱃길이 통하는' 가장 가까운 바다 좌표 ── */
const NAVR = { ready: false, arr: null };
function navReach() {
  if (NAVR.ready) return NAVR.arr;
  navBuild();
  const W = NAV.gw, N = W * NAV.gh, arr = new Uint8Array(N);
  /* 출발점 = 런던 정박지 (바다만 이어져 있으면 모든 정박지가 같은 컴포넌트) */
  const lp = SEA.ports.find(p => p.id === 'london');
  seaLandBuild();
  let sx = clamp(Math.floor(SEA.start.x / NAV.cell), 0, NAV.gw - 1);
  let sy = clamp(Math.floor(SEA.start.y / NAV.cell), 0, NAV.gh - 1);
  if (!navFree(sx, sy)) { const a = navNearest(sx, sy); if (a) { sx = a[0]; sy = a[1]; } }
  const q = [sy * W + sx]; arr[q[0]] = 1;
  while (q.length) {
    const c = q.pop(), cx = c % W, cy = (c / W) | 0;
    for (let k = 0; k < 8; k++) {
      const dx = [1, -1, 0, 0, 1, 1, -1, -1][k], dy = [0, 0, 1, -1, 1, -1, 1, -1][k];
      let nx = cx + dx, ny = cy + dy;
      if (nx < 0) nx += W; else if (nx >= W) nx -= W;     /* 4부 — 좌우 이음 */
      if (!navFree(nx, ny)) continue;
      /* A* 와 같은 모서리 규칙 — 1칸짜리 대각 통로를‘통하는 길’로 오인하지 않는다 */
      if (dx && dy && !navDiagOK(cx, cy, dx, dy)) continue;
      if (!navStepOK(cx, cy, dx, dy)) continue;   /* 2026-12-24(7차) — 실제 선체가 지나는 칸 사이만 이어진 것으로 본다 */
      const ni = ny * W + nx;
      if (arr[ni]) continue;
      arr[ni] = 1; q.push(ni);
    }
  }
  NAVR.ready = true; NAVR.arr = arr;
  return arr;
}
/* 항구 정박지 — data 의 정박지(수동 지정)를 우선 쓰고, 막혀 있으면 가까운 열린 바다로 밀어둔다 */
function seaDockPoint(p) {
  if (p.dxFix) return p;
  seaLandBuild();
  const reach = navReach();
  const ok = (x, y, r) => {
    if (x < 60 || y < 60 || x > SEA.W - 60 || y > SEA.H - 60) return false;
    if (shipBlockedAt(x, y, r)) return false;
    const gx = Math.floor(x / NAV.cell), gy = Math.floor(y / NAV.cell);
    if (gx < 1 || gy < 1 || gx >= NAV.gw - 1 || gy >= NAV.gh - 1) return false;
    if (reach && !reach[gy * NAV.gw + gx]) return false;
    /* 어떤 뱃머리 방향으로도 선체가 들이밀 수 있는 자리여야 '입항 정박지'로 인정한다 */
    for (let k = 0; k < 6; k++) if (seaHullBlocked(x, y, k / 6 * TAU)) return false;
    return true;
  };
  /* 1) 수동 정박지가 열린 바다면 그대로 */
  if (p.dx != null && p.dy != null && ok(p.dx, p.dy, 44)) { p.dxFix = 1; return p; }
  /* 2) 정박지 주변을 넓혀가며 가장 가까운 열린 바다 */
  let best = null;
  const ox = (p.dx != null ? p.dx : p.x), oy = (p.dy != null ? p.dy : p.y + 120);
  for (let st = 0; st <= 620 && !best; st += 12) {
    const n = st === 0 ? 1 : 36;
    for (let i = 0; i < n; i++) {
      const a = n === 1 ? 0 : i / n * TAU + 0.4;
      const x = ox + Math.cos(a) * st, y = oy + Math.sin(a) * st;
      if (!ok(x, y, 44)) continue;
      best = { x: x, y: y }; break;
    }
  }
  if (!best) {
    for (let st = 0; st <= 900 && !best; st += 18) {
      const n = st === 0 ? 1 : 40;
      for (let i = 0; i < n; i++) {
        const a = n === 1 ? 0 : i / n * TAU;
        const x = p.x + Math.cos(a) * st, y = p.y + Math.sin(a) * st;
        if (!ok(x, y, 40)) continue;
        best = { x: x, y: y }; break;
      }
    }
  }
  if (!best) best = { x: p.x, y: p.y + 200 };
  p.dx = Math.round(best.x); p.dy = Math.round(best.y); p.dxFix = 1;
  return p;
}
/* 선체가 땅에 걸렸을 때 — 어떤 방향으로도 들이밀 수 있는 가장 가까운 물로 */
function seaUnstickHull(o) {
  for (let st = 10; st <= 200; st += 10) {
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU;
      const nx = o.x + Math.cos(a) * st, ny = o.y + Math.sin(a) * st;
      if (nx < 40 || ny < 40 || nx > SEA.W - 40 || ny > SEA.H - 40) continue;
      if (seaHullBlocked(nx, ny, o.a)) continue;
      if (shipBlockedAt(nx, ny, 40)) continue;
      o.x = nx; o.y = ny; if (o.v != null) o.v *= .5;
      return true;
    }
  }
  return false;
}
/* 배가 땅에 박혔을 때 가장 가까운 바다로 즉시 빼낸다 */
function seaUnstick(o, r) {
  const rad = r || 64;
  if (!shipBlockedAt(o.x, o.y, rad)) return false;
  for (let st = 14; st <= 160; st += 12) {
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU;
      const nx = o.x + Math.cos(a) * st, ny = o.y + Math.sin(a) * st;
      if (nx < 40 || ny < 40 || nx > SEA.W - 40 || ny > SEA.H - 40) continue;
      if (!shipBlockedAt(nx, ny, rad)) { o.x = nx; o.y = ny; if (o.v != null) o.v *= .5; return true; }
    }
  }
  return false;
}
/* 2026-12-24(7차) — 수동 조타 끼임 해제 보조: 지금 자리 주변에서 '가장 열린 물' 쪽으로 선체 중심을 조금 밀어낸다.
   (후진·측면 이동 포함 — 좁은 물길 끝에서 뱃머리가 막혀 0.0~0.6kn 로 굳는 것을 막는다) */
function seaOpenScore(x, y) {
  let m = 1e9;
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; const c = seaClearance(x, y, a, 110); if (c < m) m = c; }
  return m;
}
function seaEscapeStep(sh, wantA, maxMove) {
  const c0 = seaOpenScore(sh.x, sh.y);
  let best = null, bestS = 3.0;   /* 이만큼도 안 나아지면 안 움직인다 */
  for (const r of [10, 20, 34, 50, 70]) {
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * TAU;
      const x = seaWx(sh.x + Math.cos(a) * r), y = sh.y + Math.sin(a) * r;
      if (y < 44 || y > SEA.H - 44) continue;
      if (seaHullBlocked(x, y, sh.a)) continue;
      if (shipBlockedAt(x, y, 30)) continue;
      const s = seaOpenScore(x, y) - c0 - r * 0.5 + Math.cos(a - wantA) * 16;
      if (s > bestS) { bestS = s; best = { x: x, y: y }; }
    }
    if (best) break;
  }
  if (!best) return false;
  let dx = best.x - sh.x; if (dx > SEA.W / 2) dx -= SEA.W; else if (dx < -SEA.W / 2) dx += SEA.W;
  const dy = best.y - sh.y, d = Math.hypot(dx, dy) || 1;
  const mv = Math.min(d, maxMove);
  sh.x = seaWx(sh.x + dx / d * mv); sh.y += dy / d * mv;
  return true;
}
/* 2026-12-24(7차) — 자동항해 무진전 복구점: 지금 자리에서 뚫린 방향으로 140~520px 떨어진 '열린 바다'(주변 72px 트임) 가운데
   목표에 가까워지는 점을 고른다. 끼임 탈출 방향을 이 점으로 잡고, 거기서 다시 A* 로 경로를 잡는다. */
function seaOpenRecovery(tg, wantA) {
  const sh = SEA.ship;
  const dT = tg ? seaDist(sh.x, sh.y, tg.dx, tg.dy) : 0;
  let best = null, bestS = -1e9;
  for (let r = 140; r <= 520 && !best; r += 60) {
    for (let k = 0; k < 24; k++) {
      const a = k / 24 * TAU, x = seaWx(sh.x + Math.cos(a) * r), y = sh.y + Math.sin(a) * r;
      if (x < 80 || x > SEA.W - 80 || y < 80 || y > SEA.H - 80) continue;
      if (shipBlockedAt(x, y, 72) || seaHullBlocked(x, y, a)) continue;
      const run = navOpenRun(sh.x, sh.y, a, r);
      if (run < r - 40) continue;
      let sc = seaOpenScore(x, y) * 0.5 - r * 0.25;
      if (tg && dT > 1) sc += (dT - seaDist(x, y, tg.dx, tg.dy)) * 0.35;
      if (wantA != null) sc += Math.cos(a - wantA) * 30;
      if (sc > bestS) { bestS = sc; best = { x: x, y: y, a: a }; }
    }
  }
  return best;
}
/* 항구 경비 수역 — 이 안에서는 해적이 붙지 않는다 */
function seaSafeZone(x, y) {
  for (const p of SEA.ports) if (seaDist(x, y, p.x, p.y) < 300) return p;
  return null;
}
/* 해적을 항구 수역 밖으로 밀어낸다 */
function seaPushPirateOutOfSafe(p) {
  const q = seaSafeZone(p.x, p.y);
  if (!q) return;
  let a = Math.atan2(p.y - q.y, p.x - q.x);
  if (!isFinite(a)) a = Math.PI;
  for (let k = 0; k < 12; k++) {
    const ang = a + k * .52;
    const nx = q.x + Math.cos(ang) * 420, ny = q.y + Math.sin(ang) * 420;
    if (nx < 60 || ny < 60 || nx > SEA.W - 60 || ny > SEA.H - 60) continue;
    if (shipBlockedAt(nx, ny, 48)) continue;
    p.x = nx; p.y = ny; return;
  }
}
/* 육지에 박혔을 때 바다 쪽으로 밀어내기 */
function seaPushOut(o, r) {
  const rad = r || 64;
  if (!shipBlockedAt(o.x, o.y, rad)) return false;
  for (let step = 10; step <= 420; step += 10) {
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU;
      const nx = o.x + Math.cos(a) * step, ny = o.y + Math.sin(a) * step;
      if (!shipBlockedAt(nx, ny, rad)) {
        o.x += Math.cos(a) * 5; o.y += Math.sin(a) * 5;
        if (o.v != null) o.v *= .4;
        return true;
      }
    }
  }
  return false;
}
function seaInitFog() {
  const w = Math.ceil(SEA.W * SEA.fogScale), h = Math.ceil(SEA.H * SEA.fogScale);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(10,20,36,0.62)'; g.fillRect(0, 0, w, h);
  // 안개 결
  g.globalAlpha = .5;
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * w, y = Math.random() * h, r = rnd(8, 34);
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, 'rgba(36,56,86,.42)'); rg.addColorStop(1, 'rgba(36,56,86,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  SEA.fog = c; SEA.fogCtx = g;
}
function seaReveal(x, y, r, strong, silent) {
  const g = SEA.fogCtx; if (!g) return;
  const s = SEA.fogScale;
  g.save();
  g.globalCompositeOperation = 'destination-out';
  const rg = g.createRadialGradient(x * s, y * s, 0, x * s, y * s, r * s);
  rg.addColorStop(0, 'rgba(0,0,0,1)');
  rg.addColorStop(.62, 'rgba(0,0,0,' + (strong ? .95 : .8) + ')');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg;
  g.beginPath(); g.arc(x * s, y * s, r * s, 0, TAU); g.fill();
  g.restore();
  // 발견 판정
  /* 2026-12-25(11차) — silent: 출항 직후 첫 탐색 반경은 '이미 알고 있던 주변 항구'를 조용히 열기만 한다.
     (시작 항구 플리머스에서 출항하자마자 '새 항구 발견! 브리스틀 · +50 G'가 뜨던 것 제거 — 실제로 항해해 가까이 갈 때만 발견 보상) */
  for (const p of SEA.ports) {
    if (!p.seen && seaDist(x, y, p.x, p.y) < r * 0.92) {
      p.seen = true; SEA.discovered++;
      if (silent) continue;
      S.gold += 50; try { if (typeof goldWhy === 'function') goldWhy('새 항구 발견', 'new harbour'); } catch (e) { } syncHUD();
      toast(T('새 항구 발견! ' + p.name + ' · +50 G', 'New harbour discovered! ' + (p.en || p.name) + ' · +50 G'));
    }
  }
}
function seaRevealAll() {
  const g = SEA.fogCtx; if (!g) return;
  g.clearRect(0, 0, SEA.fog.width, SEA.fog.height);
  for (const p of SEA.ports) if (!p.seen) { p.seen = true; SEA.discovered++; }
  for (const p of SEA.pirates) p.seen = true;
}

function drawShipSprite(key, x, y, w, h, flip, tilt) {
  ctx.save();
  ctx.translate(x, y);
  if (tilt) ctx.rotate(tilt);
  if (flip) ctx.scale(-1, 1);
  const b = Math.sin(performance.now() / 900) * 0.02;
  ctx.rotate(b);
  /* M4 — 내 배(s.player)는 외형 커스텀 합성 스프라이트로 (해전에서도 반영) */
  let im = IMG[key];
  if (key === 's.player' && typeof shipLookCanvas === 'function' && typeof shipLookNow === 'function') {
    const lk = shipLookCanvas('player', shipLookNow()); if (lk) im = lk;
  }
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
}
/* M5 — 대양 위 클래스 함선(왕실 순찰대 · 호송 상선 · 해적)을 방향에 맞춰 비율대로 그린다
   2026-12-19 — 5클래스 8방향 3/4 16비트 스프라이트(회전 없이 8방향 중 하나 · 1× 정수 · 그림자·항적·물보라 포함) */
function drawSeaClassShipAt(key, look, px, py, a, len) {
  const c = SHIP_BY_KEY[key]; if (!c) return;
  const ang = (a == null ? -Math.PI / 2 : a);
  if (typeof ship8Draw === 'function' && ship8Draw(ctx, c.key, px, py, ang, {
    scale: 1, look: look || { paint: 'orig', sail: 'none', figure: 'none', flag: 'hawk' },
    wakeA: 0.78 + 0.12 * Math.sin(performance.now() / 320 + px * 0.01), bob: 0
  })) return;
  const im = IMG['s.' + c.key]; if (!im || !im.complete || !im.naturalWidth) return;
  const src = (typeof shipLookCanvas === 'function' ? shipLookCanvas(key, look) : null) || im;
  const sc = (len || 124) / c.px[1];
  const w = c.px[0] * sc, h = c.px[1] * sc;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(ang + Math.PI / 2 + Math.sin(performance.now() / 900) * 0.02);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, -w * c.pivot[0], -h * c.pivot[1], w, h);
  ctx.restore();
}
/* 8방향 스프라이트의 꼭대기 높이 — 이름표를 배 위에 띄운다 */
function seaShipLabelY(cls, a, py) {
  if (typeof ship8Frame === 'function' && typeof ship8DirFromAngle === 'function') {
    const dir = ship8DirFromAngle(a);
    const f = ship8Frame(cls, dir);
    if (f && typeof ship8IsReady === 'function' && ship8IsReady(cls, dir)) return py - f.h - 4;
  }
  return py - 72;
}
function drawSeaSparkle(cam, t, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha == null ? .5 : alpha;
  for (let i = 0; i < 120; i++) {
    const seedX = (i * 431) % 2400, seedY = (i * 769) % 2400;
    const x = ((seedX - cam.x * .85 + Math.sin(t * .3 + i) * 14) % (CW + 260) + CW + 260) % (CW + 260) - 130;
    const y = ((seedY - cam.y * .85) % (CH + 260) + CH + 260) % (CH + 260) - 130;
    const w = 14 + (i % 5) * 9;
    const ph = Math.sin(t * .9 + i * 1.7);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(226,244,255,.75)' : 'rgba(168,214,240,.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w * .5, y - 4 - ph * 2, x + w, y);
    ctx.stroke();
    if (i % 4 === 0) {
      ctx.beginPath();
      ctx.moveTo(x + w * .2, y + 5);
      ctx.quadraticCurveTo(x + w * .55, y + 2, x + w * .8, y + 5);
      ctx.stroke();
    }
  }
  ctx.restore();
}
function wakeTrail(x, y, a, w, alpha) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(a);
  const L = w || 90;
  // 선미 거품
  for (let i = 0; i < 7; i++) {
    const k = i / 7;
    const px = -16 - k * L * 1.6;
    const rr = (9 - k * 5) * (1 + Math.sin(performance.now() / 260 + i) * .12);
    ctx.globalAlpha = (1 - k) * .55 * alpha;
    ctx.fillStyle = 'rgba(232,246,255,1)';
    ctx.beginPath(); ctx.ellipse(px, 0, rr * 1.5, rr, 0, 0, TAU); ctx.fill();
  }
  // V자 파도
  ctx.globalAlpha = .5 * alpha;
  ctx.strokeStyle = 'rgba(226,244,255,.9)'; ctx.lineWidth = 3;
  for (const sg of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-10, sg * 8);
    ctx.quadraticCurveTo(-L, sg * 22, -L * 1.9, sg * 34);
    ctx.stroke();
  }
  ctx.restore();
}
/* 2026-12-19 — 8방향 선박용 16비트 거품 점선 항적 (옛 blob wakeTrail 대체) */
function wakeTrailDots(x, y, a, alpha, sz) {
  if (alpha <= 0.02) return;
  const px = -Math.sin(a), py = Math.cos(a);
  const s = sz || 1;
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const k = i / 4;
    const off = (i - 2) * (2.2 + k * 3.6) * s + Math.sin(x * 0.07 + i * 1.9) * 1.6 * s;
    const jx = Math.sin(x * 0.031 + y * 0.023 + i * 2.1) * 1.2;
    const dx = x + px * off + Math.cos(a) * jx, dy = y + py * off + Math.sin(a) * jx;
    ctx.globalAlpha = Math.min(1, alpha * (i % 2 ? 0.55 : 0.8));
    ctx.fillStyle = 'rgba(232,247,253,1)';
    ctx.fillRect(Math.round(dx), Math.round(dy), i === 2 ? 2 : 1, 1);
    if (i === 1 || i === 3) ctx.fillRect(Math.round(dx) + 1, Math.round(dy) + 1, 1, 1);
  }
  ctx.restore();
}

/* =========================================================================
   동적 날씨 — 맑음 · 해무 · 비/스콜(폭풍)
   ========================================================================= */
const SEA_WX_NAMES = { clear: { ko: '맑음', en: 'Clear' }, fog: { ko: '해무', en: 'Sea fog' }, squall: { ko: '스콜', en: 'Squall' } };
function seaWeatherName(mode) {
  const m = mode || (SEA.wx && SEA.wx.cur) || 'clear';
  const n = SEA_WX_NAMES[m] || SEA_WX_NAMES.clear;
  return LANG === 'en' ? n.en : n.ko;
}
/* 2026-12-26 (1.0.3) — 가벼운 바람 손맛
   · 풍향(S.wind.a): 바다 항해 중 45~90초마다 새 목표 풍향(SEA.wx.windTargetA)을 잡고 천천히 돈다.
     스콜은 변동 폭이 크고 짧게, 맑음·해무는 완만하게. 처음(seaWeatherInit)은 기존 -0.7(북동풍) 근처에서 시작.
   · 돛 효율: 순풍 1.16 · 측풍 0.515 · 역풍 0.30(바닥 — 3.5kn 안팎). 기존 순풍/역풍 끝값은 그대로 두고 측풍을 중간값으로.
   · 풍속 보정(seaWindSpeedMul): 6.2kn=1.0 · 스콜(약 12kn) 순풍 ▲ 최대 1.20 · 해무(약 5kn) ▼ 약 0.93.
     역풍은 풍속 보정 뒤에도 0.30 바닥 아래로 내려가지 않는다. */
const SEA_WIND_BASE = 6.2, SEA_WIND_A0 = -0.7, SEA_WIND_FLOOR = 0.30;
function seaWindCos() {
  const wa = (S.wind && isFinite(S.wind.a)) ? S.wind.a : SEA_WIND_A0;
  const sa = (SEA.ship && isFinite(SEA.ship.a)) ? SEA.ship.a : 0;
  return clamp(Math.cos(sa - wa), -1, 1);
}
function seaWindKind() {
  const c = seaWindCos();
  return c >= 0.45 ? 'tail' : (c <= -0.45 ? 'head' : 'beam');   /* ±63° 안쪽이면 순풍·역풍, 그 사이는 측풍 */
}
function seaWindLabel(kind) {
  const k = kind || seaWindKind();
  return k === 'tail' ? T('순풍', 'tail') : (k === 'head' ? T('역풍', 'head') : T('측풍', 'beam'));
}
function seaWindEff(c) {
  /* 돛 효율 곡선 — c=1 순풍 1.16 · c=0 측풍 0.515 · c=-1 역풍 0.30(바닥). 호출부에서 regWindFactor(바글라 역풍 무시)를 먼저 적용한다 */
  const cc = (c == null) ? seaWindCos() : c;
  return SEA_WIND_FLOOR + 0.86 * Math.pow((1 + cc) / 2, 2);
}
function seaWindSpeedMul(c) {
  const s = (S.wind && isFinite(S.wind.s)) ? S.wind.s : SEA_WIND_BASE;
  const d = (s - SEA_WIND_BASE) / SEA_WIND_BASE;     /* 해무 5kn → -0.19 · 스콜 12kn → +0.94 */
  let m;
  if (d > 0) m = 1 + Math.min(0.20, d * 0.21 * Math.max(0, c));   /* 강풍: 순풍 기운이 있을 때만 더 밀어 준다(최대 +20%) */
  else m = 1 + Math.max(-0.10, d * 0.36);                          /* 미풍·해무: 소폭 완만(5kn → 0.93) */
  return clamp(m, 0.90, 1.20);
}
function seaWindNextTarget() {
  /* 새 목표 풍향 — 스콜은 폭 63~137°·45~65초, 맑음·해무는 34~86°·60~90초 */
  if (!SEA.wx) SEA.wx = { cur: 'clear', t: 50, fog: 0, rain: 0, flash: 0 };
  const wx = SEA.wx;
  const squall = wx.cur === 'squall';
  const cur = isFinite(wx.windTargetA) ? wx.windTargetA : (isFinite(S.wind.a) ? S.wind.a : SEA_WIND_A0);
  const span = squall ? (1.1 + Math.random() * 1.3) : (0.6 + Math.random() * 0.9);
  const sign = Math.random() < 0.5 ? -1 : 1;
  wx.windTargetA = cur + sign * span;
  wx.windT = squall ? (45 + Math.random() * 20) : (60 + Math.random() * 30);
  /* 큰 풍향 변화만 90초에 한 번 짧게 알린다 */
  if (span >= 1.047 && (wx.windToastT || 0) <= 0 && S.mode === 'sea') {
    wx.windToastT = 90;
    const wn = windNameShort() + ' ' + S.wind.s.toFixed(1) + T('노트', ' kn');
    toast(T('풍향이 바뀝니다 — ' + wn, 'The wind shifts — ' + wn), 2200);
  }
}
function seaWeatherSet(mode, hold, quiet) {
  if (!SEA.wx) SEA.wx = { cur: 'clear', t: 50, fog: 0, rain: 0, flash: 0 };
  if (!SEA_WX_NAMES[mode]) return;
  const wx = SEA.wx;
  wx.cur = mode;
  wx.t = hold == null ? 42 + Math.random() * 26 : hold;
  /* 2026-12-21 — 스콜(폭풍우) 조우 시 묵직한 충격 36ms */
  if (!quiet && mode === 'squall') { try { if (typeof haptic === 'function') haptic(36); } catch (e) { } }
  if (!quiet && (S.mode === 'sea' || S.mode === 'battle')) {
    toast((mode === 'fog' ? T('해무가 끼어듭니다 — 앞이 흐려집니다', 'Sea fog rolls in — visibility drops') :
      mode === 'squall' ? T('스콜이 몰아칩니다 — 파도와 바람이 거세집니다', 'A squall strikes — high waves and strong wind') :
        T('날씨가 개었습니다 — 맑은 바다', 'The sky clears — calm sea')), 2400);
  }
}
function seaWeatherInit() {
  if (SEA.wx) return;
  const a0 = (S.wind && isFinite(S.wind.a)) ? S.wind.a : SEA_WIND_A0;   /* 첫 항해는 기존 -0.7(북동풍) 근처에서 시작 */
  SEA.wx = { cur: 'clear', t: 46 + Math.random() * 18, fog: 0, rain: 0, flash: 0, windTargetA: a0, windT: 45 + Math.random() * 20, windToastT: 0 };
  S.wind.s = 6.2;
}
function seaWeatherTick(dt) {
  seaWeatherInit();
  const wx = SEA.wx;
  wx.t -= dt;
  if (wx.t <= 0) {
    const r = Math.random();
    let next = wx.cur === 'clear' ? (r < .5 ? 'fog' : 'squall') : (wx.cur === 'fog' ? (r < .55 ? 'clear' : 'squall') : (r < .6 ? 'clear' : 'fog'));
    seaWeatherSet(next);
  }
  const tf = wx.cur === 'fog' ? 1 : 0, tr = wx.cur === 'squall' ? 1 : 0;
  wx.fog += (tf - wx.fog) * Math.min(1, dt / 1.2);
  wx.rain += (tr - wx.rain) * Math.min(1, dt / 1.2);
  wx.flash = Math.max(0, wx.flash - dt * 2.4);
  if (wx.cur === 'squall' && Math.random() < dt * 0.20) wx.flash = 1;
  const wtarget = 6.2 + (wx.cur === 'squall' ? 5.8 : 0) + (wx.cur === 'fog' ? -1.2 : 0);
  S.wind.s += (wtarget - S.wind.s) * Math.min(1, dt * 0.5);
  /* 1.0.3 — 동적 풍향: 45~90초마다 새 목표를 잡고 천천히 돈다(스콜은 조금 빠르게) */
  if (!S.wind || !isFinite(S.wind.a)) { S.wind = S.wind || {}; S.wind.a = SEA_WIND_A0; }
  if (!isFinite(wx.windTargetA)) wx.windTargetA = S.wind.a;
  if (!isFinite(wx.windT)) wx.windT = 45 + Math.random() * 20;
  wx.windT -= dt;
  if (wx.windT <= 0) seaWindNextTarget();
  if (wx.windToastT > 0) wx.windToastT = Math.max(0, wx.windToastT - dt);
  const dAw = relAngle(wx.windTargetA, S.wind.a);
  if (Math.abs(dAw) > 0.004) {
    const rate = (wx.cur === 'squall' ? 0.17 : 0.13) * dt;   /* ≈ 7~10°/초 — 90° 회전에 10초 안팎 */
    S.wind.a += clamp(dAw, -rate, rate);
    if (!isFinite(S.wind.a)) S.wind.a = SEA_WIND_A0;
  }
}
/* 날씨 화면 효과 — 해무(뿌연 안개) · 비/스콜(빗줄기·번개·어둡기) */
function drawSeaWeather(wx, cam, t) {
  const fog = wx.fog || 0, rain = wx.rain || 0;
  if (fog > 0.01) {
    /* 해무 결 — 가볍게 떠다니는 우윳빛 안개 */
    const tex = OCEAN.fogTex;
    if (tex) {
      ctx.save();
      const pat = ctx.createPattern(tex, 'repeat');
      ctx.globalAlpha = .85 * fog;
      ctx.fillStyle = pat;
      ctx.translate(-((cam.x * .55 + t * 14) % 512), -((cam.y * .55 + t * 6) % 512));
      ctx.fillRect(0, 0, CW + 512, CH + 512);
      ctx.restore();
    }
    const g = ctx.createLinearGradient(0, 0, 0, CH);
    g.addColorStop(0, 'rgba(196,214,222,' + (.34 * fog).toFixed(3) + ')');
    g.addColorStop(.5, 'rgba(206,222,228,' + (.24 * fog).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(184,204,214,' + (.32 * fog).toFixed(3) + ')');
    ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
  }
  if (rain > 0.01) {
    /* 어둡기 */
    ctx.fillStyle = 'rgba(8,16,32,' + (.26 * rain).toFixed(3) + ')'; ctx.fillRect(0, 0, CW, CH);
    /* 빗줄기 — 바람 방향으로 기운다 */
    const wa = S.wind.a, slant = Math.cos(wa) * 0.45;
    ctx.save(); ctx.lineCap = 'round';
    const sp = 1050;
    for (let i = 0; i < 150; i++) {
      const hx = hashW(i, 1, 501), hy = hashW(i, 2, 501);
      const len = 16 + hashW(i, 3, 501) * 20;
      const y = ((hy * (CH + 120) + t * sp) % (CH + 120)) - 60;
      const x = ((hx * (CW + 160) + y * slant) % (CW + 160) + (CW + 160)) % (CW + 160) - 80;
      const a = (.18 + hashW(i, 4, 501) * .26) * rain;
      ctx.strokeStyle = 'rgba(206,228,244,' + a.toFixed(3) + ')';
      ctx.lineWidth = 1.4 + hashW(i, 5, 501) * 1.2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + slant * len, y + len); ctx.stroke();
    }
    ctx.restore();
    /* 물보라 안개 */
    ctx.fillStyle = 'rgba(150,178,196,' + (.10 * rain).toFixed(3) + ')'; ctx.fillRect(0, 0, CW, CH);
    /* 번개 번쩍임 */
    if (wx.flash > 0.01) {
      ctx.fillStyle = 'rgba(226,238,255,' + (.30 * wx.flash * rain).toFixed(3) + ')';
      ctx.fillRect(0, 0, CW, CH);
    }
  }
}
/* =========================================================================
   바다 생물 · 표류물
   ========================================================================= */
const SEA_FLOAT_MAX = 12;
function seaFloatSpot(rand) {
  for (let k = 0; k < 80; k++) {
    const x = 140 + rand() * (SEA.W - 280), y = 140 + rand() * (SEA.H - 280);
    if (shipBlockedAt(x, y, 46)) continue;
    let tooClose = false;
    for (const p of SEA.ports) if (seaDist(x, y, p.x, p.y) < 280) { tooClose = true; break; }
    if (tooClose) continue;
    for (const q of (SEA.floats || [])) if (q.alive && seaDist(x, y, q.x, q.y) < 220) { tooClose = true; break; }
    if (tooClose) continue;
    return { x: x, y: y };
  }
  return null;
}
function seaInitFloats() {
  if (SEA.floats) return;
  SEA.floats = [];
  const rand = mulberry(7331);
  for (let i = 0; i < SEA_FLOAT_MAX; i++) {
    const s = seaFloatSpot(rand); if (!s) break;
    SEA.floats.push({ x: s.x, y: s.y, kind: (i % 3 === 0) ? 'barrel' : 'crate', ph: i * 1.3, alive: true });
  }
  SEA.floatT = 30;
}
function seaSalvage(f) {
  if (!f || !f.alive) { SEA.nearFloat = null; SEA.actKey = null; try { seaSetActs(); } catch (e) { } try { toast(T('표류물이 이미 사라졌습니다', 'The flotsam has already drifted away'), 1700); } catch (e) { } return; }
  f.alive = false;
  SEA.nearFloat = null;
  const r = Math.random();
  let msg = '';
  if (f.kind === 'crate') {
    if (r < .42) { const g = rndi(70, 170); S.gold += g; try { if (typeof goldWhy === 'function') goldWhy('표류물', 'salvage'); } catch (e) { } msg = T('표류 상자에서 금화 ' + g + ' G를 건졌습니다', 'Fished ' + g + ' G in gold from a drifting crate'); }
    else if (r < .72) { const a = rndi(10, 18); S.food = Math.min(foodMax(), S.food + a); msg = T('표류 상자에서 식량 +' + a + '을 건졌습니다', 'Fished +' + a + ' food from a drifting crate'); }
    else if (r < .90) { const a = rndi(10, 18); S.water = Math.min(waterMax(), S.water + a); msg = T('표류 상자에서 물 +' + a + '을 건졌습니다', 'Fished +' + a + ' water from a drifting crate'); }
    else if (r < .96) { S.planks = Math.min(S.planksMax || 5, (S.planks || 0) + 1); msg = T('표류 상자에서 쓸 만한 예비 목재 +1을 건졌습니다', 'Fished a usable spare plank (+1) from a drifting crate'); }
    else if (typeof m6AddRelic === 'function') { m6AddRelic(); msg = T('표류 상자에서 정체를 알 수 없는 유물을 건졌습니다', 'An unidentified relic came up in the crate'); }
  } else {
    if (r < .45) { const a = rndi(12, 20); S.water = Math.min(waterMax(), S.water + a); msg = T('표류 술통에서 물 +' + a + '을 건졌습니다', 'Scooped +' + a + ' water from a drifting barrel'); }
    else if (r < .78) { const a = rndi(8, 16); S.food = Math.min(foodMax(), S.food + a); msg = T('표류 술통에서 식량 +' + a + '을 건졌습니다', 'Scooped +' + a + ' food from a drifting barrel'); }
    else { const g = rndi(40, 95); S.gold += g; try { if (typeof goldWhy === 'function') goldWhy('표류물', 'salvage'); } catch (e) { } msg = T('표류 술통에서 금화 ' + g + ' G를 건졌습니다', 'Scooped ' + g + ' G in gold from a drifting barrel'); }
  }
  syncHUD();
  toast(msg, 2600);
  if (typeof sfx === 'function') sfx('coin', .25);
  SEA.floatT = 22 + Math.random() * 10;
}
function seaTickCreatures(dt, sh) {
  /* 표류물 재생 */
  if (SEA.floats) {
    SEA.floatT -= dt;
    if (SEA.floatT <= 0) {
      SEA.floats = SEA.floats.filter(f => f.alive);
      if (SEA.floats.length < SEA_FLOAT_MAX) {
        const s = seaFloatSpot(Math.random);
        if (s) SEA.floats.push({ x: s.x, y: s.y, kind: Math.random() < .3 ? 'barrel' : 'crate', ph: Math.random() * 6, alive: true });
      }
      SEA.floatT = 18 + Math.random() * 14;
    }
  }
  /* 돌고래 점프 — 배가 움직일 때 가끔 옆에서 뛰어오른다 */
  SEA.dolT -= dt;
  if (SEA.dolT <= 0 && sh.v > 28 && SEA.dolphins.length < 3) {
    const side = Math.random() < .5 ? 1 : -1;
    const ang = sh.a + Math.PI / 2 * side + rnd(-.5, .5);
    const rx = sh.x + Math.cos(ang) * rnd(70, 120), ry = sh.y + Math.sin(ang) * rnd(70, 120);
    if (!shipBlockedAt(rx, ry, 30)) {
      const dir = sh.a + rnd(-.5, .5);
      SEA.dolphins.push({ x: rx, y: ry, a: dir, t: 0, dur: rnd(1.0, 1.35), dist: rnd(46, 70), amp: rnd(16, 24), flip: Math.random() < .5 });
    }
    SEA.dolT = rnd(2.6, 5.5);
  }
  for (const d of SEA.dolphins) d.t += dt;
  SEA.dolphins = SEA.dolphins.filter(d => d.t < d.dur);
}
/* 시야 안 초록/표류물·돌고래 판정 */
function seaNearFloat(sh) {
  let best = null, bd = 84;
  if (SEA.floats) for (const f of SEA.floats) {
    if (!f.alive) continue;
    const d = seaDist(sh.x, sh.y, f.x, f.y);
    if (d < bd) { bd = d; best = f; }
  }
  return best;
}
/* 시간대 바다 색감 · 반사 */
function drawSeaPhase(ph, sx, sy, t) {
  if (ph === '낮') {
    ctx.save(); ctx.globalAlpha = .04; ctx.fillStyle = '#ffe9a8'; ctx.fillRect(0, 0, CW, CH); ctx.restore();
    /* 햇빛 반짝임 — 화면 위쪽 잔물결 */
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const h = hashW(i, 7, 901);
      const x = ((h * CW + t * 10 * (i % 2 ? 1 : -1)) % CW + CW) % CW;
      const y = (hashW(i, 8, 901) * CH * .55 + Math.sin(t * 1.7 + i) * 4) % CH;
      const tw = Math.max(0, Math.sin(t * 2.2 + i * 2.1));
      if (tw < .35) continue;
      ctx.fillStyle = 'rgba(255,244,196,' + (.42 * tw).toFixed(3) + ')';
      ctx.fillRect(x, y, 7 + (i % 3) * 3, 2);
    }
    ctx.restore();
    return;
  }
  if (ph === '노을') {
    ctx.save();
    const g = ctx.createLinearGradient(0, 0, 0, CH);
    g.addColorStop(0, 'rgba(255,140,60,.28)'); g.addColorStop(.5, 'rgba(222,92,70,.17)'); g.addColorStop(1, 'rgba(70,28,70,.32)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
    /* 수면 반사 띠 — 주황빛 물결 */
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) {
      const h = hashW(i, 3, 902);
      const y = CH * .12 + h * CH * .66 + Math.sin(t * .9 + i) * 2;
      const cxr = CW * .5 + Math.sin(t * .35 + i * .7) * (26 + h * 30);
      const w = 16 + hashW(i, 4, 902) * 46;
      const tw = .5 + .5 * Math.sin(t * 2.1 + i * 1.9);
      ctx.fillStyle = 'rgba(255,196,120,' + (.30 * tw * (1 - h * .5)).toFixed(3) + ')';
      ctx.fillRect(cxr - w / 2, y, w, 3);
    }
    ctx.restore();
    return;
  }
  /* 밤 */
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, CH);
  g.addColorStop(0, 'rgba(8,16,46,.60)'); g.addColorStop(.62, 'rgba(10,20,54,.56)'); g.addColorStop(1, 'rgba(6,10,30,.72)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
  /* 달빛 반사 — 은빛 물결 */
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) {
    const h = hashW(i, 5, 903);
    const y = CH * .08 + h * CH * .70 + Math.sin(t * .8 + i) * 2;
    const cxm = CW * .46 + Math.sin(t * .3 + i * .6) * (18 + h * 24);
    const w = 12 + hashW(i, 6, 903) * 40;
    const tw = .5 + .5 * Math.sin(t * 1.8 + i * 1.7);
    ctx.fillStyle = 'rgba(196,220,255,' + (.22 * tw * (1 - h * .4)).toFixed(3) + ')';
    ctx.fillRect(cxm - w / 2, y, w, 2);
  }
  if (sx != null) {
    const rg = ctx.createRadialGradient(sx, sy - 20, 10, sx, sy - 20, 190);
    rg.addColorStop(0, 'rgba(255,196,96,.30)'); rg.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = rg; ctx.fillRect(sx - 200, sy - 220, 400, 400);
  }
  ctx.restore();
}

/* ---------------- 육지 연출 — 해안 거품선 ----------------
   2026-12-18 — 폴리곤 스트로크 폐기.
   옛 구현은 SEAGEO 육지 폴리곤을 34/18/8px 굵기로 그대로 따라 그려서, 단순화(DP)된
   꼭짓점이 만드는 '뾰족한 하늘색/흰색 직선'이 물 위에 남았다(사용자 스샷 1000025642·644).
   지금은 육지 비트마스크(그림 픽셀 = 충돌 비트)에서 거리장을 뽑아 256px 월드 타일로 굽는다.
   → 거품·여울 띠가 실제 16비트 해안선 픽셀을 정확히 따라간다. */
const FOAM_T = 256;              /* 월드 타일 한 변 */
const FOAM_CELL = 2;             /* 셀 = 2 월드 px (타일당 128×128) */
const FOAM_MAXD = 24;            /* 셀 단위 거리 상한 (48 월드 px) */
const FOAM_CACHE = { n: {}, order: [], max: 40 };
function _foamTile(tx, ty) {
  const key = tx + ',' + ty;
  const hit = FOAM_CACHE.n[key];
  if (hit) return hit;
  const A = landBuild();
  if (!A.bits) return null;
  const N = FOAM_T / FOAM_CELL;                     /* 128 */
  const x0 = tx * FOAM_T, y0 = ty * FOAM_T;
  const d = new Float32Array(N * N);
  const big = FOAM_MAXD + 1;
  for (let j = 0; j < N; j++) {
    const wy = y0 + j * FOAM_CELL + 1;
    for (let i = 0; i < N; i++) {
      const wx = x0 + i * FOAM_CELL + 1;
      d[j * N + i] = (typeof landAt === 'function' && landAt(wx, wy)) ? 0 : big;
    }
  }
  /* 2패스 챔퍼 거리 변환 */
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i; let v = d[k];
    if (v === 0) continue;
    if (i > 0) v = Math.min(v, d[k - 1] + 1);
    if (j > 0) v = Math.min(v, d[k - N] + 1);
    if (i > 0 && j > 0) v = Math.min(v, d[k - N - 1] + 1.41);
    if (i < N - 1 && j > 0) v = Math.min(v, d[k - N + 1] + 1.41);
    d[k] = v;
  }
  for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--) {
    const k = j * N + i; let v = d[k];
    if (v === 0) continue;
    if (i < N - 1) v = Math.min(v, d[k + 1] + 1);
    if (j < N - 1) v = Math.min(v, d[k + N] + 1);
    if (i < N - 1 && j < N - 1) v = Math.min(v, d[k + N + 1] + 1.41);
    if (i > 0 && j < N - 1) v = Math.min(v, d[k + N - 1] + 1.41);
    d[k] = v;
  }
  const cv = document.createElement('canvas');
  cv.width = N; cv.height = N;
  const g = cv.getContext('2d');
  const img = g.createImageData(N, N);
  const px = img.data;
  for (let k = 0; k < N * N; k++) {
    const v = d[k];
    if (v <= 0 || v > FOAM_MAXD) continue;
    let r, gg, b, a;
    if (v <= 1.6) { r = 244; gg = 252; b = 255; a = .52; }                 /* 젖은 백사장·거품 */
    else if (v <= 4) { const t2 = (v - 1.6) / 2.4; r = 236; gg = 248; b = 252; a = .40 * (1 - t2) + .10; }
    else { /* 여울 — 청록 → 옅은 청록 */
      const t2 = Math.min(1, (v - 4) / (FOAM_MAXD - 4));
      r = 46 + 30 * t2; gg = 186 - 60 * t2; b = 176 - 30 * t2;
      a = .17 * Math.pow(1 - t2, 1.4);
    }
    const o = k * 4;
    px[o] = r; px[o + 1] = gg; px[o + 2] = b; px[o + 3] = Math.round(a * 255);
  }
  g.putImageData(img, 0, 0);
  FOAM_CACHE.n[key] = cv;
  FOAM_CACHE.order.push(key);
  while (FOAM_CACHE.order.length > FOAM_CACHE.max) delete FOAM_CACHE.n[FOAM_CACHE.order.shift()];
  return cv;
}
function drawCoastFoam(cam, t) {
  if (typeof landBuild !== 'function') return;
  const cx = cam.x, cy = cam.y;
  const t0x = Math.floor(cx / FOAM_T) - 1, t1x = Math.floor((cx + CW) / FOAM_T) + 1;
  const t0y = Math.floor(cy / FOAM_T) - 1, t1y = Math.floor((cy + CH) / FOAM_T) + 1;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (let ty = t0y; ty <= t1y; ty++) for (let tx = t0x; tx <= t1x; tx++) {
    const cv = _foamTile(tx, ty);
    if (!cv) continue;
    ctx.drawImage(cv, Math.round(tx * FOAM_T - cx), Math.round(ty * FOAM_T - cy), FOAM_T, FOAM_T);
  }
  ctx.restore();
}
function drawSeaPortSprite(p, cam, t) {
  const im = IMG['l.' + p.spr];
  const w = p.sw, h = p.sh || Math.round(p.sw * .86);
  const lx = p.x - w * (p.ax == null ? .55 : p.ax), ly = p.y - h * (p.ay == null ? .74 : p.ay);
  const x = lx - cam.x, y = ly - cam.y;
  if (x > CW + 60 || x + w < -60 || y > CH + 60 || y + h < -60) return;
  if (!im || !im.complete || !im.naturalWidth) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  /* 물그림자 */
  ctx.globalAlpha = .28;
  ctx.fillStyle = '#04101c';
  ctx.beginPath();
  ctx.ellipse(x + w * .52, y + h * .80, w * .42, h * .12, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.drawImage(im, x, y, w, h);
  ctx.restore();
}

SCENES.sea = {
  enter(opt) {
    const keep = !!(opt && opt.keep);
    S.mode = 'sea';
    if (!SEA.fog) { seaInitFog(); }
    $('#title').classList.add('hidden');
    uiMode('sea');
    SEA.auto = false;
    /* 1.1.15 — 새 출항이면 동적 경유 상태·시도 기록 초기화(해전 뒤 keep 재개는 유지) */
    if (!keep) { SEA.via = null; SEA._viaTried = null; SEA._viaSearchMs = 0; SEA._viaNextMs = 0; }
    SEA.warnLock = null; SEA.slowT = 0; SEA.escT = 0;
    /* 1.1.22 — 해전(승리·나포·도주) 뒤 바다로 돌아오면 짧은 재조우 쿨타임(12초): 자동항해가 연속 전투에 끊기지 않게 */
    if (keep) SEA.pirateCalmUntil = performance.now() + 12000;
    SEA.near = null; SEA.nearFloat = null; SEA.nearRuin = false; SEA.nearWonder = null;
    SEA.stuckT = 0; SEA.blockT = 0; SEA.escT = 0; SEA.lastX = SEA.ship.x; SEA.lastY = SEA.ship.y;
    TOUCH.on = false;
    seaLandBuild();
    seaBuildShallow();
    oceanInit();
    if (!keep) {
      const pid = (opt && opt.depart) || SEA.lastPort || 'london';
      const port = SEA.ports.find(p => p.id === pid) || SEA.ports[0];
      seaDockPoint(port);
      SEA.lastPort = port.id; SEA.departPort = port.id;
      SEA.ship.x = port.dx; SEA.ship.y = port.dy; SEA.ship.a = -Math.PI / 2; SEA.ship.v = 0; SEA.ship.sail = .72;
      /* 2026-12-24(6차) — 출항 좌표를 항구 정박지가 아닌 지정 해상 지점으로 (2부 시작: 리스본 남서 앞바다) */
      if (opt && opt.at) { SEA.ship.x = opt.at[0]; SEA.ship.y = opt.at[1]; if (opt.a != null) SEA.ship.a = opt.a; SEA.ship.v = 0; SEA.ship.sail = .72; }
    }
    SEA.lastX = SEA.ship.x; SEA.lastY = SEA.ship.y;
    seaWeatherInit(); seaInitFloats();
    seaPushOut(SEA.ship, 64);
    for (const p of SEA.pirates) { seaPushOut(p, 42); seaPushPirateOutOfSafe(p); }
    if (typeof m5OnSeaEnter === 'function') m5OnSeaEnter();
    seaReveal(SEA.ship.x, SEA.ship.y, 620, true, true);   /* 출항 첫 탐색 — 보상·토스트 없이 조용히(11차) */
    seaCam();
    /* 첫 진입 끊김 방지 — 페이드가 걷히기 전에 주변 육지 타일을 미리 굽는다 */
    if (typeof landPrefetch === 'function') { try { landPrefetch(SEA.ship.x, SEA.ship.y, 6); } catch (e) { } }
    SEA.actKey = null;
    seaSetActs();
    syncHUD();
    updateAutoBanner();
    if (keep && SEA._resumeTarget) { try { seaBattleResumeAuto(); } catch (e) { } }
    if (typeof bgmFor === 'function') bgmFor('sea');
    if (!SEA.hinted) { SEA.hinted = true; toast(T('화면을 누르면 그쪽으로 항해합니다 · 자동항해도 켜 보세요', 'Tap the screen to sail that way · try auto-sail too'), 2800); }
  },
  tick(dt) {
    const sh = SEA.ship;
    /* 2026-12-19 — 화면을 살짝 눌러도(TOUCH.on) 자동항해가 풀려 목적지 시트를 닫거나 배속을 누를 때마다
       수동 조타로 떨어지던 문제. 조타륜·D패드·키보드 조타 입력(IN.*)에서만 수동으로 돌아간다. */
    if (SEA.auto && (IN.left || IN.right || IN.up || IN.down)) seaAutoOff(T('수동 조타로 복귀', 'Back to manual steering'));
    /* 2027-01-01 — 배속(×2/×3/×4)은 자동항해 중에만 적용되고 수동 조타에서는 1로 돌아가던 것을 고친다.
       (칩에는 ×3 이라고 표시되는데 수동 항해·출항 직후에는 속도가 ×1 로 풀려 보였다) */
    const mul = SEA.mul || 1;
    const step = dt * mul;
    SEA.tNow = (SEA.tNow || 0) + step;   /* 11차 — 게임 틱 시간(해안 회피 유지 시간 등에 사용) */
    advanceTime(step * 4);
    seaWeatherTick(dt);
    seaTickCreatures(dt, sh);
    // 선체가 육지에 걸쳐 있으면 먼저 바다로 빼낸다 (끼임 방지)
    if (seaHullBlocked(sh.x, sh.y, sh.a)) {
      if (!seaUnstickHull(sh) && shipBlockedAt(sh.x, sh.y, 40)) seaUnstick(sh, 44);
    }
    // 조타 — 누른 '화면 방향'으로 뱃머리를 돌리며 전진 (묵직한 선회)
    const ix = (IN.right ? 1 : 0) - (IN.left ? 1 : 0);
    const iy = (IN.down ? 1 : 0) - (IN.up ? 1 : 0);
    let wantA = null;
    if (ix || iy) wantA = Math.atan2(iy, ix);
    else if (TOUCH.on && !SEA.auto) {
      /* 자동항해 중에는 화면 탭을 조타로 읽지 않는다(목적지 시트·배속 버튼 탭 포함) */
      if (dist(sh.x, sh.y, TOUCH.wx, TOUCH.wy) < 74) TOUCH.on = false;
      else wantA = Math.atan2(TOUCH.wy - sh.y, TOUCH.wx - sh.x);
    }
    if (wantA != null) {
      sh.a += clamp(relAngle(wantA, sh.a), -2.2 * step, 2.2 * step);
      sh.sail = Math.min(1, sh.sail + 0.55 * step);
    }
    // 자동항해 — A* 항로를 따라 장애물을 돌아간다
    if (SEA.auto) {
      let tg = SEA.target;
      /* 2026-12-24(8차) — 목적지 객체가 아니거나 정박지 좌표가 없으면 자동 목적지 선택으로 되돌린다 */
      if (tg && (typeof tg !== 'object' || !isFinite(tg.dx) || !isFinite(tg.dy))) { SEA.target = null; tg = null; }
      if (!tg) {
        let bd = 1e9;
        for (const p of SEA.ports) {
          if (p.seen) continue;
          const d = seaDist(sh.x, sh.y, p.x, p.y);
          if (d < bd) { bd = d; tg = p; }
        }
        /* 미탐험 항구가 없으면 — 지금 붙어 있는 항구를 뺀 가장 가까운 발견 항구 */
        if (!tg) {
          bd = 1e9;
          for (const p of SEA.ports) {
            if (!p.seen || p.id === SEA.lastPort) continue;
            const d = seaDist(sh.x, sh.y, p.x, p.y);
            if (d < bd) { bd = d; tg = p; }
          }
        }
        SEA.target = tg;                       // 자동 선택도 목적지로 확정
        if (tg) updateAutoBanner();
      }
      if (tg) {
        seaDockPoint(tg);
        /* 1.1.15 — 자동항해 동적 경유: 목적지로 가는 동안 남은 항로 일수와 남은 보급 일수를 다시 재어,
           모자라면 그 순간 닿을 수 있는 보급항으로 방향을 틀고(seaViaTick) 닿으면 자동 보급 뒤 다시 목적지로 이어 간다 */
        try { const _vnt = seaViaTick(tg); if (_vnt) tg = _vnt; } catch (e) { }
        if (SEA.escT > 0) {
          // 막힘 탈출 중 — 잠깐 항로를 무시하고 뚫린 방향으로 빠져나간다
          SEA.escT -= step;
          sh.a += clamp(relAngle(SEA.escA, sh.a), -3.0 * step, 3.0 * step);
          sh.sail = Math.min(1, sh.sail + .8 * step);
        } else {
        const wp = navNextWaypoint(tg);
        if (NAV.noPath) { NAV.noPath = false; seaAutoOff(T('⛵ 이 앞의 항로를 찾지 못했습니다 — 가까운 바다로 조타해 주세요', '⛵ No route from here — steer out to open water')); }
        let want = Math.atan2(wp.y - sh.y, wp.x - sh.x);
        /* 앞이 막혔으면(섬·육지) 열린 쪽으로 먼저 크게 꺾어 돌아간다 — 고정 ±0.7 대신 여러 각도를 재어 가장 트인 쪽 */
        const cFwd = seaClearance(sh.x, sh.y, want, 150);
        if (cFwd < 78) {
          /* 2026-12-25(11차) — 해안 회피 각도에 히스테리시스를 둔다: 매 틱 좌우로 다시 고르면 곶 앞에서
             배가 좌우로 비비며 제자리(0~3kn)에 머문다(플리머스→브리스톨 실측). 고른 우회 방향을
             1.4초 동안 유지(여전히 트여 있고 앞 방향과 크게 다르지 않을 때만)해 한쪽으로 확실히 돌아간다. */
          const _nowA = SEA.tNow || 0;
          const _pvA = SEA.avoidA, _pvT = SEA.avoidT || 0;
          let bw = want;
          if (_pvA != null && _nowA - _pvT < 600 && Math.cos(relAngle(_pvA, want)) > 0.15 && seaClearance(sh.x, sh.y, _pvA, 170) >= 78) {
            bw = _pvA;
          } else {
            let bc = cFwd - 12;
            for (const off of [.45, -.45, .9, -.9, 1.35, -1.35, 1.8, -1.8, 2.3, -2.3]) {
              const c = seaClearance(sh.x, sh.y, want + off, 170);
              if (c - Math.abs(off) * 10 > bc) { bc = c - Math.abs(off) * 10; bw = want + off; }
            }
            SEA.avoidA = bw; SEA.avoidT = _nowA;
          }
          want = bw;
        } else if (SEA.avoidA != null && Math.cos(relAngle(SEA.avoidA, want)) > 0.35) { SEA.avoidA = null; }
        sh.a += clamp(relAngle(want, sh.a), -2.6 * step, 2.6 * step);
        /* 2026-12-23 — 급회전 중에만 감속: 해안 모서리에서 선회 반경이 밖으로 밀리지 않게 */
        SEA.turnSlow = (Math.abs(relAngle(want, sh.a)) > 0.9) ? 1 : 0;
        if (sh.v < 40) { SEA.slowT = (SEA.slowT || 0) + step; } else SEA.slowT = 0;
        }
        /* 2026-12-23 — 도착 판정: 목표 정박지 170px 안이면서 ‘다른 항구보다 목표가 더 가까울 때’만.
           런던↔도버 정박지가 204px 밖에 안 돼서 170px 만 보면 영국 앞바다에서 ‘도버 도착’하며
           실제 입항 버튼은 더 가까운 런던으로 잡히던 문제 */
        let _otherMin = 1e9;
        for (const _p of SEA.ports) { if (_p.id === tg.id || !_p.seen) continue; try { seaDockPoint(_p); } catch (e) { } _otherMin = Math.min(_otherMin, seaDist(sh.x, sh.y, _p.dx, _p.dy)); }
        if (seaDist(sh.x, sh.y, tg.dx, tg.dy) < SEA_ARRIVE_RADIUS && (seaDist(sh.x, sh.y, tg.dx, tg.dy) <= _otherMin + 6 || (SEA.target && SEA.target.id === tg.id))) {
          SEA.why = 'arrived:' + tg.id;
          SEA.arrivedId = tg.id; SEA.arrivedT = performance.now();
          SEA.auto = false; SEA.target = null; NAV.path = null; SEA.escT = 0; SEA.slowT = 0; SEA.progT = 0; SEA.progD0 = null;
          /* 2026-12-23(4차) — 도착한 뒤에도 가까운 옆 항구(도버 등)가 입항지로 바뀌지 않게 도착 항구를 고정 */
          SEA.dockLock = (tg.id !== 'serpent') ? tg.id : null;
          SEA.ship.v = 0; SEA.ship.sail = .3;
          /* 1.1.29 (#9) — 도착 스냅: 정박지가 물이면 정확히 그 자리에 세운다 */
          try { if (tg.id !== 'serpent' && isFinite(tg.dx) && isFinite(tg.dy) && !shipBlockedAt(tg.dx, tg.dy, 20) && !seaHullBlocked(seaWx(tg.dx), tg.dy, SEA.ship.a)) { SEA.ship.x = seaWx(tg.dx); SEA.ship.y = tg.dy; } } catch (e) { }
          if (tg.id !== 'serpent') {
            const dD = seaDist(sh.x, sh.y, tg.dx, tg.dy), dT = seaDist(sh.x, sh.y, tg.x, tg.y);
            if (dD < SEA_DOCK_RADIUS || dT < SEA_TOWN_RADIUS) { SEA.near = tg; SEA.actKey = null; }
          }
          seaSetActs(); updateAutoBanner();
          /* 1.1.15 — 동적 경유지에 닿았으면 시트로 멈추지 않고 바로 보급 → 최종 목적지로 계속 항해 */
          let _viaHit = false;
          try { _viaHit = seaViaAutoArrive(tg); } catch (e) { _viaHit = false; }
          /* 1.1.15 — (수동 경유) 경유 보급항에 닿으면 시트로 보급 안내 — 이 경로(정박지 안에서 틱 시작)에서도 열리게 */
          if (!_viaHit && tg.id !== 'serpent') {
            try { if (SEA.via && !SEA.via.auto && SEA.via.port && SEA.via.port.id === tg.id) { seaViaArrive(); _viaHit = true; } } catch (e) { }
          }
          if (!_viaHit) toast(tg.id === 'serpent'
            ? T('뱀의 계단 도착 — 유적에 상륙할 수 있습니다', 'Arrived at the Serpent’s Stair — you may land')
            : T(tg.name + ' 도착 — ⚓ 입항을 누르세요', (tg.en || tg.name) + ' reached — ⚓ tap Enter port'), 2600);
        }
      }
      sh.sail = Math.min(1, sh.sail + .5 * step);
    }
    // 바람 — 순풍/역풍 차이를 크게 (2026-12-21 — 바글라: 역풍 페널티 무시 regWindFactor)
    /* 2026-12-26 (1.0.3) — 가벼운 바람 손맛: 순풍 1.16 · 측풍 0.515 · 역풍 0.30(바닥) 곡선 + 풍속 보정(6.2kn=1.0 · 스콜 순풍 ≤1.20 · 해무 0.93).
       역풍 바닥(0.30, 약 3.5kn)은 풍속 보정 뒤에도 SEA_WIND_FLOOR 로 막는다. */
    const wfc = seaWindCos();
    const wf0 = seaWindEff(wfc);
    const wfR = (typeof regWindFactor === 'function') ? regWindFactor(wf0) : wf0;
    const wf = Math.max(SEA_WIND_FLOOR, wfR * seaWindSpeedMul(wfc));
    /* 2026-12-20 — 0 상태(식량·물 0)면 항해 속도 ×0.6 (-40%) 는 seaTargetV 안에서 */
    let targetV = seaTargetV(sh, wf);
    if (SEA.auto && SEA.turnSlow) targetV = Math.min(targetV, 78);   /* 급선회 중 감속 */
    /* 1.1.29 (#9) — 정박지 220px 안에서는 속도를 줄여 들어간다. 고속으로 지나쳐 원을 그리며 도는 것 방지 */
    try {
      const _t9 = SEA.target;
      if (SEA.auto && _t9 && _t9.id !== 'serpent' && isFinite(_t9.dx) && isFinite(_t9.dy)) {
        const _dk = seaDist(sh.x, sh.y, _t9.dx, _t9.dy);
        if (_dk < 220) targetV = Math.min(targetV, Math.max(40, _dk * 1.5));
      }
    } catch (e) { }
    /* 2026-12-23 — 조타 입력·자동항해·터치 항해가 없으면 배는 속도를 줄여 멈춘다.
       (도착 직후에도 계속 미끄러져 London 앞에서 Dover 로 밀려 들어가던 문제 방지) */
    const _idle = !(ix || iy) && !SEA.auto && !(TOUCH.on && !SEA.auto);
    if (_idle) targetV = 0;
    sh.v += (targetV - sh.v) * Math.min(1, step * 1.6);
    // 이동 — 8px 씩 나눠 '선체 다각형' 충돌을 매 스텝 검사한다(빠른 속도로도 육지를 뚫지 못한다)
    const supX0 = sh.x, supY0 = sh.y;
    {
      const tot = Math.hypot(Math.cos(sh.a) * sh.v * step, Math.sin(sh.a) * sh.v * step);
      const nSub = Math.max(1, Math.ceil(tot / 8));
      const sx = (Math.cos(sh.a) * sh.v * step) / nSub, sy = (Math.sin(sh.a) * sh.v * step) / nSub;
      let movedAny = false;
      const steering = (wantA != null) || SEA.auto;
      for (let i = 0; i < nSub; i++) {
        if (!seaHullBlocked(sh.x + sx, sh.y + sy, sh.a)) { sh.x = seaWx(sh.x + sx); sh.y += sy; movedAny = true; continue; }
        /* 막혔다 — 선체를 비스듬히 밀어 넣어 해안선을 따라 미끄러진다 */
        let slid = false;
        const sp = Math.hypot(sx, sy);
        /* 2026-12-24(7차) — 접선 슬라이딩 간격 보장: 막혀서 속도가 0에 가까워져도 최소 간격으로 해안을 따라 미끄러진다.
           (예전엔 sp≈0 이라 '이동했음'만 되고 실제로는 제자리 → 0.0~0.6kn 로 굳었다) */
        const spS = steering ? Math.max(sp, 2.4) : sp;
        /* 2026-12-24(7차) — 막힌 뱃머리를 '가장 트인 방향'(옆걸음·후진 포함)으로 골라 미끄러진다.
           예전에는 앞에서부터 처음 뚫린 +0.35 를 골라 좁은 물길 끝에서 남쪽 벽을 향해 좌우로만 비볐다. */
        let bo = null, bs = -1e9;
        for (const off of [.35, -.35, .7, -.7, 1.05, -1.05, 1.4, -1.4, 1.75, -1.75, 2.1, -2.1, 2.6, -2.6]) {
          const ax = Math.cos(sh.a + off) * spS, ay = Math.sin(sh.a + off) * spS;
          if (seaHullBlocked(sh.x + ax, sh.y + ay, sh.a + off * .5)) continue;
          const run = seaClearance(sh.x, sh.y, sh.a + off, 150);
          /* 플레이어가 누른 방향(wantA)에 가까운 미끄러짐을 우선 — 반대쪽(후진)은 다른 길이 없을 때만 */
          const sc = run - Math.abs(off) * 14 + (wantA != null ? Math.cos(sh.a + off - wantA) * 55 : 0);
          if (sc > bs) { bs = sc; bo = off; }
        }
        if (bo != null && bs > -20) {
          const ax = Math.cos(sh.a + bo) * spS, ay = Math.sin(sh.a + bo) * spS;
          sh.x = seaWx(sh.x + ax); sh.y += ay; sh.a += bo * .08; slid = true; movedAny = true;
        }
        if (!slid) break;
      }
      if (!movedAny) {
        let nudged = false;
        if (wantA != null) {
          /* 2026-12-24(7차) — 수동 조타 탈출 보조: 0.35초 넘게 막혀 있으면 주변에서 가장 열린 물 쪽으로 선체 중심을 밀어낸다
             (후진·옆걸음 포함). 역풍·보급 0 이라도 좁은 물길 끝에서 빠져나올 수 있게. */
          SEA.mStuckT = (SEA.mStuckT || 0) + step;
          if (SEA.mStuckT > 0.35) {
            if (seaEscapeStep(sh, wantA, 36 * step)) nudged = true;
            sh.v = Math.max(sh.v, 26);
          }
        } else SEA.mStuckT = 0;
        if (!nudged) {
          seaPushOut(sh, 46); seaUnstick(sh, 46); sh.v *= .72;
          NAV.path = null;
          if (SEA.auto) { SEA.stuckT = 1.2; }
        }
      } else {
        SEA.mStuckT = 0;
        if (!seaHullBlocked(sh.x + Math.cos(sh.a) * 12, sh.y + Math.sin(sh.a) * 12, sh.a)) {
          /* 뚫린 길이면 속도 유지 */
        } else sh.v *= .97;
      }
      /* 2026-12-24(7차) — 수동 조타 제자리 걸음 감지: 0.55초씩 14px 도 못 나아가면(해안에 막혀 좌우로만 비비는 중)
         가장 열린 물 쪽으로 선체를 밀어낸다. 막혔을 때만 도는 보조라 평소 조타에는 끼어들지 않는다. */
      if (wantA != null) {
        if (SEA.mProgX == null) { SEA.mProgX = sh.x; SEA.mProgY = sh.y; SEA.mProgT = 0; }
        SEA.mProgT += step;
        if (SEA.mProgT > 0.55) {
          const dmvM = Math.hypot(sh.x - SEA.mProgX, sh.y - SEA.mProgY);
          if (dmvM < 14) {
            seaEscapeStep(sh, wantA, 42 * SEA.mProgT);
            sh.v = Math.max(sh.v, 26);
          }
          SEA.mProgX = sh.x; SEA.mProgY = sh.y; SEA.mProgT = 0;
        }
      } else { SEA.mProgX = null; SEA.mProgT = 0; }
      if (SEA.auto) SEA.blockT = (SEA.blockT || 0) + step;
    }
    /* 2026-12-20 — 식량·물 실시간 소모(항해한 거리만큼) + 0 상태 긴급 생존 이벤트 타이머 */
    seaSupplyDrain(Math.hypot(sh.x - supX0, sh.y - supY0));
    seaStarveTick(dt);
    // 자동항해 막힘 탈출 (2026-12-23) — 속도가 40px/s 아래로 처지거나 거의 못 나아가면:
    //   ① 끼인 칸을 잠시 막아 A* 가 다른 항로를 찾게 하고 ② 실제로 뚫린 뱃머리 방향으로 빠져나간 뒤 재탐색
    if (SEA.auto) {
      const dmv = Math.hypot(sh.x - (SEA.lastX == null ? sh.x : SEA.lastX), sh.y - (SEA.lastY == null ? sh.y : SEA.lastY));
      SEA.lastX = sh.x; SEA.lastY = sh.y;
      /* 2026-12-23 — 진행도(목표 정박지 거리)로 끼임 판정: 속도 47~77kn 으로 제자리 진동하면
         이동량만 보는 예전 stuckT 는 계속 0으로 되돌아가 영원히 못 빠져나왔다. */
      const tgP = SEA.target;
      let ddP = 1e9;
      /* 2026-12-24(6차) — 진행도는 '목표 정박지까지 직선거리'가 아니라 '다음 웨이포인트까지 + 남은 항로 길이'.
         곶을 돌아 멀어지는 정상 항로에서도 직선거리가 늘면 끼임으로 오인해 탈출·경로 폐기를 반복하던 문제. */
      if (tgP) { try { seaDockPoint(tgP); const wpp = navNextWaypoint(tgP); ddP = Math.hypot(wpp.x - sh.x, wpp.y - sh.y) + ((NAV.path && NAV.path.length) ? Math.max(0, NAV.path.length - 1 - NAV.pi) * NAV.cell : 0); } catch (e) { } }
      if (!tgP || SEA.progD0 == null || ddP < SEA.progD0 - 16 || ddP < 250) { SEA.progD0 = ddP; SEA.progT = 0; }
      else SEA.progT = (SEA.progT || 0) + step;
      if (dmv < step * 20) SEA.stuckT = (SEA.stuckT || 0) + step; else SEA.stuckT = 0;
      /* 0.0kn 꼼짝 없음 / 6초간 나아가지 못하며 느릴 때 → 탈출 (후진 포함) */
      if ((SEA.stuckT > 0.8 || (SEA.progT > 6 && sh.v < 44) || SEA.progT > 16) && SEA.escT <= 0) {
        const tg = SEA.target;
        let wantA = sh.a;
        try { if (tg) { seaDockPoint(tg); wantA = Math.atan2(tg.dy - sh.y, tg.dx - sh.x); } } catch (e) { }
        /* 끼인 칸만 짧게 막는다 — 3×3 으로 막으면 좁은 해협(콘월 앞바다·브리스틀 입구)의 유일한 수로가 통째로 막혀
           A* 가 대륙을 한 바퀴 도는 되돌이 무리를 만들었다 */
        /* 막힌 곳(뱃머리 앞의 육지 칸)을 잠시 막아 A* 가 다른 칸을 고르게 한다 — 배가 있는 칸은 막지 않는다 */
        navBlockCell(sh.x + Math.cos(sh.a) * NAV.cell * 0.9, sh.y + Math.sin(sh.a) * NAV.cell * 0.9, 9000, 0);
        /* 2026-12-24(7차) — 같은 자리에서 탈출을 되풀이하면(15초 안):
           2번째부터는 '열린 바다 복구점'(목표 쪽이면서 주변 72px 트인 물)으로 방향을 잡고,
           3번째에는 항로 위 가장 가까운 안전 해역으로 선체를 옮긴다(무한 끼임 방지). */
        const _nowE = performance.now();
        if (_nowE - (SEA.escWinAt || 0) > 15000) { SEA.escWinAt = _nowE; SEA.escWinN = 0; }
        SEA.escWinN = (SEA.escWinN || 0) + 1;
        let rec = null;
        if (SEA.escWinN >= 2) { try { rec = seaOpenRecovery(SEA.target, wantA); } catch (e3) { } }
        if (SEA.escWinN >= 3) {
          SEA.escWinN = 0; SEA.escWinAt = _nowE;
          let pt = null;
          try {
            const pp = navPlanTo(SEA.target, sh.x, sh.y);
            for (const q of pp) {
              if (Math.hypot(q.x - sh.x, q.y - sh.y) > 480) break;
              if (!shipBlockedAt(q.x, q.y, 52) && !seaHullBlocked(q.x, q.y, 0) && seaOpenScore(q.x, q.y) >= 66) pt = q;
            }
          } catch (e2) { }
          if (!pt && rec) pt = rec;
          if (pt) {
            sh.x = seaWx(pt.x); sh.y = pt.y; sh.v = 0; SEA.escT = 0; SEA.escWinAt = _nowE;
            NAV.path = null; NAV.pi = 0; SEA.stuckT = 0; SEA.progT = 0; SEA.progD0 = null; SEA.slowT = 0;
            SEA.escWinSkip = 1;
          }
        }
        if (SEA.escWinSkip) { SEA.escWinSkip = 0; }
        else {
        let esc = navEscapeDir(wantA);
        if (rec) esc = Math.atan2(rec.y - sh.y, rec.x - sh.x);   /* 열린 바다 복구점 쪽으로 */
        /* 앞이 막혔으면 먼저 뒤로 물러난다(자동 후진) — 뒤쪽이 트여 있으면 그 쪽으로 선회 */
        const backA = sh.a + Math.PI;
        const backRun = navOpenRun(sh.x, sh.y, backA, 200);
        const fwdRun = navOpenRun(sh.x, sh.y, wantA, 200);
        if (fwdRun < 70 && backRun >= 90) {
          /* 뒤쪽에서 좌우로 살짝 꺾어 가장 뚫린 후진 방향 */
          let best = backA, bestR = backRun;
          for (const off of [.4, -.4, .8, -.8]) { const r2 = navOpenRun(sh.x, sh.y, backA + off, 200); if (r2 > bestR + 20) { bestR = r2; best = backA + off; } }
          esc = best;
        }
        if (esc == null) {
          /* 어떤 방향도 뚫려 있지 않으면 가까운 선체-안전 물로 조용히 옮긴다 */
          const ox = sh.x, oy = sh.y;
          if (seaHullBlocked(ox, oy, sh.a) || shipBlockedAt(ox, oy, 46)) seaUnstickHull(sh);
          if (Math.hypot(sh.x - ox, sh.y - oy) < 2) seaUnstick(sh, 46);
          esc = wantA;
        }
        SEA.escA = esc; SEA.escT = 1.5;
        sh.v = Math.max(sh.v, 60);
        SEA.stuckT = 0; SEA.slowT = 0; SEA.progT = 0; SEA.progD0 = null; NAV.path = null; NAV.pi = 0;
        /* 탈출 안내 — 5초에 한 번만 */
        if (performance.now() - (SEA.guideAt || 0) > 5000) {
          SEA.guideAt = performance.now();
          toast(T('⛵ 해안에 걸렸습니다 — 후진하며 해안을 벗어나는 중 (조타륜을 밀면 수동 조타)', '⛵ Caught on the shore — backing off and steering clear (push the helm to take over)'), 2600);
        }
        }
      } else if (SEA.slowT > 2.2 && SEA.escT <= 0 && !SEA.near) {
        /* 속도만 낮은 채 미끄러지는 끼임도 같은 복구 */
        const tg = SEA.target;
        let wantA = sh.a;
        try { if (tg) { seaDockPoint(tg); wantA = Math.atan2(tg.dy - sh.y, tg.dx - sh.x); } } catch (e) { }
        navBlockCell(sh.x + Math.cos(sh.a) * NAV.cell * 0.9, sh.y + Math.sin(sh.a) * NAV.cell * 0.9, 7000, 0);
        const esc2 = navEscapeDir(wantA);
        if (esc2 != null) { SEA.escA = esc2; SEA.escT = 1.2; sh.v = Math.max(sh.v, 54); }
        SEA.slowT = 0; SEA.progT = 0; SEA.progD0 = null; NAV.path = null; NAV.pi = 0;
      }
    } else { SEA.stuckT = 0; SEA.blockT = 0; SEA.escT = 0; SEA.slowT = 0; SEA.progT = 0; SEA.progD0 = null; SEA.turnSlow = 0; }
    sh.x = seaWx(sh.x);                                  /* 4부 — 좌우 이음(끝에서 반대쪽으로) */
    sh.y = clamp(sh.y, 40, SEA.H - 40);
    if (SEA.launch > 0) SEA.launch = Math.max(0, SEA.launch - dt);
    seaReveal(sh.x, sh.y, 470, false);
    seaCam();
    // 항적 — 1.0.3: 순풍을 잘 타면 더 크고 촘촘하게, 역풍 정면이면 옅고 드물게
    const _wtrailK = (function () { const k = seaWindKind(); return k === 'tail' ? 1.22 : (k === 'head' ? 0.74 : 1); })();
    if (Math.random() < dt * 18 * _wtrailK && sh.v > 24) {
      SEA.trail.push({ x: sh.x, y: sh.y, a: sh.a, t: 0, life: 1.9, s: clamp(sh.v / (170 * (SEA.speedK || 1)), .45, 1.25) * _wtrailK });
    }
    for (const q of SEA.trail) q.t += dt;
    SEA.trail = SEA.trail.filter(q => q.t < q.life);
    // 해적 접근 — 항구 경비 수역·출항/도주 보호 중에는 붙지 않는다
    const nowMs = performance.now();
    const safeHere = nowMs < (SEA.immune || 0) || !!seaSafeZone(sh.x, sh.y);
    /* 1.1.22 — 해전 직후 재조우 쿨타임 동안에는 해적이 접근·교전하지 않는다 */
    const calmHere = nowMs < (SEA.pirateCalmUntil || 0);
    for (const p of SEA.pirates) {
      if (!p.alive) continue;
      if (nowMs < (p.cool || 0)) continue;
      const d = seaDist(sh.x, sh.y, p.x, p.y);
      let pdx = sh.x - p.x; if (pdx > SEA.W / 2) pdx -= SEA.W; else if (pdx < -SEA.W / 2) pdx += SEA.W;
      p.a = Math.atan2(sh.y - p.y, pdx);
      seaPushPirateOutOfSafe(p);
      if (safeHere || calmHere) continue;
      /* 2026-12-23 — 1부 초반은 해적 접근 반경·속도를 낮춰 항해가 덜 끊기게 (완만한 곡선) */
      const _mb = (typeof M9 !== 'undefined' && M9 && M9.started) ? (M9.beat | 0) : 99;
      const aggroR = _mb < 10 ? 130 : (_mb < 28 ? 190 : 300);
      if (d < aggroR) {
        const pspd = _mb < 28 ? 30 : 46;
        const pvx = Math.cos(p.a) * pspd * dt, pvy = Math.sin(p.a) * pspd * dt;
        if (!shipBlockedAt(p.x + pvx, p.y + pvy, 42)) { p.x += pvx; p.y += pvy; }
        else if (!shipBlockedAt(p.x + pvx, p.y, 42)) p.x += pvx;
        else if (!shipBlockedAt(p.x, p.y + pvy, 42)) p.y += pvy;
        else { p.a += 1.7 * dt; seaPushOut(p, 42); }
      }
      /* 2026-12-26 (1.0.7) — 시트(자동항해 목적지 선택·해도 등)를 읽는 중에는 해전이 끼어들지 않는다 */
      const _sheetOpen = !!document.querySelector('.modal:not(.hidden)');
      if (!_sheetOpen && d < 110 && nowMs >= (p.cool || 0)) { SEA.why = 'pirate-battle'; seaBattleKeepAuto(); SEA.auto = false; NAV.path = null; startBattle(p); return; }
    }
    /* M5 — 호송 상선(공격 시 악명 상승) */
    if (typeof m5OnSeaTick === 'function' && m5OnSeaTick(dt)) return;
    // 항구 도착 — 정박지(바다) 기준
    SEA.near = null;
    let nearDock = 1e9, nearTownD = 1e9;
    for (const p of SEA.ports) {
      if (!p.seen) continue;
      seaDockPoint(p);
      /* 2026-12-18 — 정박지 170px 만 보던 탓에 해안에 바투 붙어도 버튼이 죽어 있었다(튀니스 앞바다 1000025642).
         정박지 210px 또는 항구 마을 250px 안이면 입항으로 잡는다. */
      const dDock = seaDist(sh.x, sh.y, p.dx, p.dy);
      const dt2 = seaDist(sh.x, sh.y, p.x, p.y);
      /* 2026-12-23 — 입항 가능 범위 확대(정박지 210→260px): 목적지 앞에서 0.0kn 으로 멈춰도 입항이 막히지 않게 */
      if (dDock >= SEA_DOCK_RADIUS && dt2 >= SEA_TOWN_RADIUS) continue;
      /* 2026-12-23 — 정박지까지의 거리를 우선한다. 마을 거리로 고르면 London 정박지(208px)에 멈춰 있어도
         옆 Dover 마을(202px)이 더 가깝다는 이유로 Dover 로 입항해 버리던 문제(1-7→1-8 런던 도착 불가). */
      if (dDock < nearDock || (dDock === nearDock && dt2 < nearTownD)) { nearDock = dDock; nearTownD = dt2; SEA.near = p; }
    }
    /* 2026-12-23(4차) — 자동항해 목적지가 입항 반경 안에 있으면, 옆 항구(런던↔도버 등)가 더 가깝다는 이유로
       다른 항구가 입항지로 잡히지 않게 목적지를 우선한다.
       1.1.20 — 자동항해 중에는 '지나가는' 다른 항구가 입항 대상으로 잡히지 않는다(목적지 항구만).
       브리스틀행 자동항해가 플리머스 앞을 지날 때 '입항'을 누르면 플리머스로 들어가던 문제의 원인. */
    if (SEA.auto && SEA.target && SEA.target.id !== 'serpent') {
      if (SEA.near && SEA.near.id !== SEA.target.id) { SEA.near = null; SEA.actKey = null; }
      const _tg = SEA.target; try { seaDockPoint(_tg); } catch (e) { }
      if (SEA.near !== _tg && seaDist(sh.x, sh.y, _tg.dx, _tg.dy) < SEA_DOCK_RADIUS) SEA.near = _tg;
    }
    /* 2026-12-23(4차) — 자동항해로 도착한 항구는 배가 그 반경을 벗어나기 전까지 입항지로 고정(런던 도착 후 도버 입항 방지) */
    if (SEA.dockLock) {
      const _lp = SEA.ports.find(x => x.id === SEA.dockLock);
      if (_lp) { try { seaDockPoint(_lp); } catch (e) { } const _dl = seaDist(sh.x, sh.y, _lp.dx, _lp.dy); if (_dl < SEA_DOCK_RADIUS + 40) SEA.near = _lp; else SEA.dockLock = null; }
      else SEA.dockLock = null;
    }
    /* 2026-12-24(5차) — 도착 표시(남은 거리 0)는 도착 반경을 벗어나면 푼다 */
    if (SEA.arrivedId) {
      let _ad = 1e9;
      if (SEA.arrivedId === 'serpent' && typeof M7_RUIN !== 'undefined' && M7_RUIN.dx != null) _ad = seaDist(sh.x, sh.y, M7_RUIN.dx, M7_RUIN.dy);
      else { const _ap = SEA.ports.find(x => x.id === SEA.arrivedId); if (_ap) { try { seaDockPoint(_ap); } catch (e) { } _ad = seaDist(sh.x, sh.y, _ap.dx, _ap.dy); } }
      if (_ad > SEA_DOCK_RADIUS + 60) SEA.arrivedId = null;
    }
    /* 표류물 — 배가 가까이 붙으면 ‘건져 올리기’
       항구 정박지보다 표류물이 더 가까우면 그쪽을 먼저 잡는다(표류물 위에서 '입항'이 뜨지 않게) */
    SEA.nearFloat = seaNearFloat(sh);
    if (SEA.nearFloat && SEA.near) {
      const df = seaDist(sh.x, sh.y, SEA.nearFloat.x, SEA.nearFloat.y);
      const dp = seaDist(sh.x, sh.y, SEA.near.dx, SEA.near.dy);
      if (df < 46 || df < dp - 4) SEA.near = null;
    }
    /* M7 — 유적 「뱀의 계단」: 가까이 항해하면 발견되고, 정박지에 붙으면 상륙 */
    if (typeof m7RuinDock === 'function') {
      const RU = m7RuinDock();
      if (!RU.seen && seaDist(sh.x, sh.y, RU.x, RU.y) < 620) {
        RU.seen = true;
        try { seaReveal(RU.x, RU.y, 900, true); } catch (e) { }
        toast(T('암초 너머에서 무너진 석조 계단이 드러났다 — 유적 「뱀의 계단」', 'Past the reef a collapsed stone stair appears — the ruin called the Serpent’s Stair'), 3400);
        SEA.actKey = null;
      }
      /* 2026-12-24(5차) — 상륙 반경을 입항·도착 판정과 같은 SEA_DOCK_RADIUS 로 통일(43.3 해리) */
      SEA.nearRuin = !!(RU.seen && RU.dx != null && seaDist(sh.x, sh.y, RU.dx, RU.dy) < SEA_DOCK_RADIUS);
      /* 표류물이 유적 정박지보다 가까우면 ‘건져 올리기’가 먼저 */
      if (SEA.nearFloat && SEA.nearRuin) {
        const df2 = seaDist(sh.x, sh.y, SEA.nearFloat.x, SEA.nearFloat.y);
        const dR2 = seaDist(sh.x, sh.y, RU.dx, RU.dy);
        if (df2 <= dR2) SEA.nearRuin = false;
      }
      /* 유적 정박지가 항구 정박지보다 가까우면 유적 상륙을 먼저 잡는다 */
      if (SEA.nearRuin && SEA.near) {
        const dR = seaDist(sh.x, sh.y, RU.dx, RU.dy), dP = seaDist(sh.x, sh.y, SEA.near.dx, SEA.near.dy);
        if (dR < dP + 80) SEA.near = null;
      }
    }
    /* 1.1.13 — 세계 유적 B안: 소문 들은 해역의 상륙 반경 안(해안 가까이)이면 «🧭 상륙 조사» */
    try { if (typeof wonderSeaTick === 'function') wonderSeaTick(sh); else SEA.nearWonder = null; } catch (e) { SEA.nearWonder = null; }
    if (SEA.nearWonder && SEA.near) {
      /* 항구 정박지가 더 가까우면 입항이 먼저 (상륙 지점은 정박지에서 500px 넘게 떨어져 있어 평소엔 겹치지 않는다) */
      const w0 = (typeof WONDERS !== 'undefined') ? WONDERS[SEA.nearWonder] : null;
      if (w0 && w0.sea) {
        const dW = seaDist(sh.x, sh.y, w0.sea.x, w0.sea.y), dP = seaDist(sh.x, sh.y, SEA.near.dx, SEA.near.dy);
        if (dW > dP + 40) SEA.nearWonder = null;
      }
    }
    const actKey = (SEA.near ? SEA.near.id : '-') + '|' + (SEA.nearFloat ? 'f' : '-') + '|' + (SEA.nearRuin ? 'r' : '-') + '|' + (SEA.nearWonder || '-');
    if (SEA.actKey !== actKey) {
      SEA.actKey = actKey;
      if (SEA.near) { setActLabel('act', T('입항', 'Enter port')); setActDisabled('act', false); }
      else if (SEA.nearWonder) { setActLabel('act', T('🧭 상륙 조사', 'Land here')); setActDisabled('act', false); }
      else if (SEA.nearRuin) { setActLabel('act', T('유적 상륙', 'Land at the ruin')); setActDisabled('act', false); }
      else if (SEA.nearFloat) { setActLabel('act', T('건져 올리기', 'Salvage')); setActDisabled('act', false); }
      else { setActLabel('act', T('탐색', 'Look around')); setActDisabled('act', false); }
    }
    if (SEA.near && SEA.auto && (!SEA.target || SEA.near.id === SEA.target.id)) {
      /* 목적지 항구 정박지 260px 안에 들면 자동항해 종료 (마을 거리만으로 일찍 서지 않는다) */
      let dDk = 0;
      try { dDk = seaDist(sh.x, sh.y, SEA.near.dx, SEA.near.dy); } catch (e) { }
      if (!SEA.target || dDk < SEA_ARRIVE_RADIUS) {
        const wasTg = SEA.target ? SEA.target.id : '';
        SEA.why = 'port-near'; SEA.arrivedId = SEA.near.id; SEA.arrivedT = performance.now();
        SEA.auto = false; NAV.path = null; SEA.dockLock = SEA.near.id; seaSetActs(); updateAutoBanner(); SEA.progT = 0; SEA.progD0 = null;
        /* 1.1.29 (#9) — 도착 스냅(정박지가 물이면 그 자리에 정확히) */
        try { if (SEA.near.id !== 'serpent' && isFinite(SEA.near.dx) && isFinite(SEA.near.dy) && !shipBlockedAt(SEA.near.dx, SEA.near.dy, 20) && !seaHullBlocked(seaWx(SEA.near.dx), SEA.near.dy, SEA.ship.a)) { SEA.ship.x = seaWx(SEA.near.dx); SEA.ship.y = SEA.near.dy; } SEA.ship.v = 0; SEA.ship.sail = .3; } catch (e) { }
        /* 1.1.15 — 동적 경유지면 시트 없이 자동 보급·계속 항해(seaViaAutoArrive)가 먼저. 수동 경유만 시트(seaViaArrive) */
        let _viaHit2 = false;
        try { if (SEA.via && SEA.via.auto && SEA.via.port && SEA.via.port.id === SEA.near.id) _viaHit2 = seaViaAutoArrive(SEA.near); } catch (e) { }
        if (!_viaHit2) {
          if (wasTg) toast(T(SEA.near.name + ' 도착 — ⚓ 입항을 누르세요', (SEA.near.en || SEA.near.name) + ' reached — ⚓ tap Enter port'), 2600);
          /* 1.0.6 — (수동) 경유 보급항에 닿으면 보급 → 최종 목적지로 계속 출항 안내 시트 */
          try { if (SEA.via && !SEA.via.auto && SEA.via.port && SEA.via.port.id === SEA.near.id) seaViaArrive(); } catch (e) { }
        }
      }
    }
  },
  draw() {
    const t = performance.now() / 1000, cam = SEA.cam, sh = SEA.ship;
    const wx = SEA.wx || { fog: 0, rain: 0, flash: 0 };
    const ph = phaseNow();
    /* 바다 — 16비트 시안 물 타일 + 여울 + 크레스트 + 바람결 */
    ctx.fillStyle = '#04223c'; ctx.fillRect(0, 0, CW, CH);
    drawOcean(cam, t, { alpha: 1, weather: wx });
    /* 항적 — 물 위에 먼저 (육지가 위를 덮는다) · 8방향 선박은 16비트 거품 점선 */
    for (const q of SEA.trail) {
      const a = 1 - q.t / q.life;
      const sz = q.s || 1;
      wakeTrailDots(q.x - cam.x, q.y - cam.y, q.a, Math.pow(a, 1.35) * .85 * sz, sz);
    }
    /* 돌고래 — 배 옆에서 포물선으로 뛰어오른다 */
    for (const d of SEA.dolphins) {
      const k = clamp(d.t / d.dur, 0, 1);
      const bx = d.x + Math.cos(d.a) * d.dist * (k - .5) - cam.x;
      const by = d.y + Math.sin(d.a) * d.dist * (k - .5) - cam.y;
      const hh = Math.sin(Math.PI * k) * d.amp;
      const im = IMG['c.sea_dolphin'];
      /* 입수·출수 물보라 */
      if (k < .18 || k > .82) {
        ctx.save(); ctx.globalAlpha = .55;
        ctx.strokeStyle = 'rgba(226,246,252,.9)'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(bx, by, 16 + (k < .18 ? k / .18 : (1 - k) / .18) * 12, 5, 0, 0, TAU); ctx.stroke();
        ctx.restore();
      }
      if (im && im.complete && im.naturalWidth) {
        ctx.save();
        ctx.translate(bx, by - hh);
        ctx.rotate(d.a);
        if (Math.cos(d.a) < 0) ctx.scale(1, -1);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(im, d.flip ? 44 : 0, 0, 44, 24, -22, -13, 44, 24);
        ctx.restore();
      }
    }
    /* 표류물 — 나무상자 · 술통 */
    if (SEA.floats) for (const f of SEA.floats) {
      if (!f.alive) continue;
      const fx = f.x - cam.x, fy = f.y - cam.y;
      if (fx < -60 || fx > CW + 60 || fy < -60 || fy > CH + 60) continue;
      const bob = Math.sin(t * 1.8 + f.ph) * 2.2;
      const im = IMG['c.' + (f.kind === 'barrel' ? 'sea_barrel' : 'sea_crate')];
      ctx.save();
      ctx.globalAlpha = .5; ctx.fillStyle = '#dff2f8';
      ctx.beginPath(); ctx.ellipse(fx, fy + 9, 22, 6, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = .35; ctx.strokeStyle = 'rgba(236,250,255,.95)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(fx, fy + 9, 26 + Math.sin(t * 2 + f.ph) * 2, 7, 0, 0, TAU); ctx.stroke();
      ctx.restore();
      if (im && im.complete && im.naturalWidth) {
        const w = im.naturalWidth, h = im.naturalHeight;
        ctx.save(); ctx.translate(fx, fy + bob - 2); ctx.rotate(Math.sin(t * 1.4 + f.ph) * .06);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(im, -w / 2, -h + 6, w, h);
        ctx.restore();
      }
      if (SEA.nearFloat === f) {
        ctx.save(); ctx.strokeStyle = 'rgba(255,226,150,' + (.6 + .3 * Math.sin(t * 5)).toFixed(3) + ')'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(fx, fy, 32 + Math.sin(t * 4) * 2.5, 0, TAU); ctx.stroke(); ctx.restore();
      }
    }
    /* 육지 — 29c 가 구운 16비트 육지 캔버스(1/2 해상)를 2배로 그린다 */
    ctx.imageSmoothingEnabled = false;
    {
      if (typeof landBuild === 'function') landBuild();
      if (typeof drawLandTiles === 'function') drawLandTiles(cam);
      drawCoastFoam(cam, t);
      /* 항구 마을 — 권역별·규모별 개별 스프라이트 */
      for (const p of SEA.ports) drawSeaPortSprite(p, cam, t);
    }
    /* 항구 — 등불 · 이름표(겹치면 뒤 항구는 생략) · 정박지 표식 · 갈매기 */
    {
      const near = SEA.ports.filter(p => p.seen)
        .map(p => ({ p: p, d: seaDist(SEA.ship.x, SEA.ship.y, p.x, p.y) }))
        .filter(o => o.p.x - cam.x > -400 && o.p.x - cam.x < CW + 400 && o.p.y - cam.y > -400 && o.p.y - cam.y < CH + 400)
        .sort((a, b) => a.d - b.d);
      const boxes = [];
      const _lab = []; try { SEA._lblBoxes = _lab; } catch (e) { }
      /* 2026-12-25(11차) — 이름표가 상단 HUD·나침반·미니맵 밑에 깔려 가리는 문제: 그 자리는 비워 두고 다른 방향을 고른다 */
      const hudBoxes = [[0, 0, CW, 200], [0, 198, 200, 200], [556, 198, 164, 190]];
      /* 1.2 수정 — 자유 항해 목표 배지(#m9goal.sea, 패왕의 길·루트 목표)도 HUD 상자로 쳐서 항구 이름표가 그 밑에 깔리지 않게 한다 */
      try {
        const gb = document.getElementById('m9goal');
        if (gb && !gb.classList.contains('hidden') && gb.classList.contains('sea')) {
          const stEl = document.getElementById('stage');
          const sr = stEl ? stEl.getBoundingClientRect() : null;
          if (sr && sr.width > 0) {
            const uu = sr.width / CW, r = gb.getBoundingClientRect();
            const gw = Math.ceil(r.width / uu) + 10, gh = Math.ceil(r.height / uu) + 10;
            if (gw > 20 && gh > 10) hudBoxes.push([Math.floor((r.left - sr.left) / uu) - 5, Math.floor((r.top - sr.top) / uu) - 5, gw, gh]);
          }
        }
      } catch (e) { }
      for (const o of near) {
        const p = o.p;
        const px = p.x - cam.x, py = p.y - cam.y;
        const gl = .5 + Math.sin(t * 1.5 + p.x) * .3;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const lg = ctx.createRadialGradient(px + 20, py - 40, 3, px + 20, py - 40, 130);
        lg.addColorStop(0, 'rgba(255,226,150,' + (gl * .32) + ')'); lg.addColorStop(1, 'rgba(255,190,90,0)');
        ctx.fillStyle = lg; ctx.fillRect(px - 130, py - 190, 300, 300);
        ctx.restore();
        /* 이름표 — 항구별 방향 + 겹침 회피 */
        const pn = T(p.name, p.en || p.name);
        const bw = Math.max(96, 22 + pn.length * 19), bh = 30;
        const dirs = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
        const pref = dirs[p.lbl] || [0, -1];
        const order = [pref, [0, -1], [1, 0], [-1, 0], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]];
        let bx = null, by = null;
        for (const d of order) {
          const ax = px + d[0] * (p.sw * .34 + 12), ay = py + d[1] * 26;
          const tx = d[0] > 0 ? ax : (d[0] < 0 ? ax - bw : ax - bw / 2);
          const ty = d[1] > 0 ? ay : (d[1] < 0 ? ay - bh : ay - bh / 2);
          if (tx < 4 || tx + bw > CW - 4 || ty < 4 || ty + bh > CH - 4) continue;
          let hit = false;
          for (const b of hudBoxes) if (!(tx + bw < b[0] || b[0] + b[2] < tx || ty + bh < b[1] || b[1] + b[3] < ty)) { hit = true; break; }
          if (!hit) for (const b of boxes) if (!(tx + bw < b[0] || b[0] + b[2] < tx || ty + bh < b[1] || b[1] + b[3] < ty)) { hit = true; break; }
          if (hit) continue;
          bx = tx; by = ty; break;
        }
        if (bx != null) {
          boxes.push([bx, by, bw, bh]);
          try { _lab.push({ id: p.id, x: Math.round(bx), y: Math.round(by), w: Math.round(bw), h: Math.round(bh) }); } catch (e) { }
          panelRect(bx, by, bw, bh);
          if (p.home) {
            ctx.save(); ctx.globalAlpha = .95;
            textC('⚓', bx + 12, by + bh / 2, 16, '#ffd980', 'center', 900);
            ctx.restore();
          }
          textC(pn, bx + bw / 2 + (p.home ? 6 : 0), by + bh / 2, 18, '#ffe6ab', 'center', 800);
        }
        /* 정박지 표식 — 입항 대상 항구(SEA.near)를 우선, 없으면 가장 가까운 항구만
           1.1.21 — 정박지가 항구 마을에서 멀리(브리스틀 해협 입구 등)라도 표식이 엉뚱한 옆 항구(플리머스)에 뜨지 않게 */
        if (o.p === ((SEA.near && near.some(function (q) { return q.p === SEA.near; })) ? SEA.near : (near[0] ? near[0].p : null))) {
          const dpx = p.dx - cam.x, dpy = p.dy - cam.y;
          const nearDock = seaDist(SEA.ship.x, SEA.ship.y, p.dx, p.dy) < 210;
          ctx.save();
          ctx.globalAlpha = nearDock ? .95 : .45;
          ctx.strokeStyle = nearDock ? '#ffe6ab' : '#c9a353';
          ctx.lineWidth = 2.5; ctx.setLineDash([7, 7]);
          ctx.beginPath(); ctx.arc(dpx, dpy, 54, 0, TAU); ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha = nearDock ? 1 : .7;
          textC('⚓', dpx, dpy + 8, 24, nearDock ? '#ffe6ab' : '#e2c48a', 'center', 900);
          ctx.restore();
        }
      }
      /* 갈매기 — 가까운 항구 위를 선회한다 */
      const gim = IMG['c.sea_gull'];
      if (gim && gim.complete && gim.naturalWidth) {
        for (const o of near.slice(0, 4)) {
          const p = o.p, px = p.x - cam.x, py = p.y - cam.y;
          for (let i = 0; i < 3; i++) {
            const an = t * (.28 + i * .07) + i * 2.1 + p.x * .01;
            const rr = 88 + i * 40;
            const gx = px + Math.cos(an) * rr, gy = py - 76 - i * 24 + Math.sin(t * 1.3 + i) * 9;
            const fr = Math.floor(t * 6 + i) % 2;
            ctx.save();
            ctx.translate(gx, gy);
            if (Math.sin(an) > 0) ctx.scale(-1, 1);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(gim, fr * 28, 0, 28, 18, -14, -9, 28, 18);
            ctx.restore();
          }
        }
      }
    }
    /* 탐험 안개 (배보다 아래 레이어 — 배는 항상 맨 위) */
    ctx.save();
    ctx.globalAlpha = 1;
    /* 안개는 화면에 보이는 부분만 그린다(전체 확대는 매 프레임 비싸다) */
    {
      const fs = SEA.fogScale || 0.12;
      const sw = Math.ceil(CW * fs) + 2, sh = Math.ceil(CH * fs) + 2;
      ctx.drawImage(SEA.fog, Math.floor(cam.x * fs), Math.floor(cam.y * fs), sw, sh, 0, 0, CW, CH);
    }
    ctx.restore();
    for (const p of SEA.pirates) {
      if (!p.alive) continue;
      const px = p.x - cam.x, py = p.y - cam.y;
      if (px < -260 || px > CW + 260 || py < -260 || py > CH + 260) continue;
      // 안개에 가려진 해적은 실루엣만
      const seenByFog = seaCellSeen(p.x, p.y);
      ctx.save();
      if (!seenByFog) ctx.globalAlpha = .18;
      /* 왕실 순찰대 · 해적 · 현상수배 해적은 클래스별 8방향 3/4 스프라이트로 그린다 */
      let pcls = 'bark', plook = null;
      if (p.kind === 'patrol' && typeof drawSeaClassShipAt === 'function') {
        pcls = 'frigate'; plook = { paint: 'white', sail: 'crown', figure: 'lion', flag: 'navy' };
        drawSeaClassShipAt(pcls, plook, px, py, p.a, 128);
      } else {
        let pdef = null;
        if (p.wantedId && typeof m5WantedById === 'function') { const w = m5WantedById(p.wantedId); if (w) pdef = { capClass: w.capClass, look: w.look }; }
        if (!pdef && typeof BAT_ENEMY_TYPES !== 'undefined' && BAT_ENEMY_TYPES[p.kind]) pdef = BAT_ENEMY_TYPES[p.kind];
        if (pdef && typeof drawSeaClassShipAt === 'function') {
          pcls = pdef.capClass || 'bark'; plook = pdef.look || { paint: 'black', sail: 'flame', figure: 'none', flag: 'royal' };
          drawSeaClassShipAt(pcls, plook, px, py, p.a, 128);
        } else drawShipSprite('s.enemy', px, py, 118, 100, Math.cos(p.a) < 0);
      }
      ctx.restore();
      if (seenByFog) {
        let lbl = T('☠ 해적선', '☠ Pirate ship'), lcol = '#ff9d7a';
        if (p.kind === 'patrol') { lbl = T('⚓ 왕실 순찰대', '⚓ Royal patrol'); lcol = '#ffe6ab'; }
        else if (p.wantedId && typeof m5WantedById === 'function') {
          const w = m5WantedById(p.wantedId);
          if (w) lbl = T('☠ 현상수배 「' + w.ko + '」', '☠ Wanted “' + w.en + '”');
        }
        else if (p.reg && p.name) {
          lbl = T('☠ ' + p.name, '☠ ' + (p.nameEn || p.name));
        }
        textC(lbl, px, seaShipLabelY(pcls, p.a, py), 18, lcol, 'center', 800);
      }
    }
    /* M5 — 호송 상선 */
    if (SEA.convoys) for (const c of SEA.convoys) {
      if (!c.alive) continue;
      const px = c.x - cam.x, py = c.y - cam.y;
      if (px < -260 || px > CW + 260 || py < -260 || py > CH + 260) continue;
      const seenByFog = seaCellSeen(c.x, c.y);
      ctx.save();
      if (!seenByFog) ctx.globalAlpha = .18;
      /* 1.1.22 — 화물 등급별 상선 외형·이름 (일반 상선 · 향신료선 · 비단선 · 은괴 보물선) */
      const ccls = c.cls || 'galleon';
      const clook = c.look || { paint: 'ochre', sail: 'anchor', figure: 'none', flag: 'merchant' };
      if (typeof drawSeaClassShipAt === 'function') {
        drawSeaClassShipAt(ccls, clook, px, py, c.a, 128);
      } else drawShipSprite('s.enemy', px, py, 118, 100, Math.cos(c.a) < 0);
      ctx.restore();
      if (seenByFog) {
        const _cn = (typeof LANG !== 'undefined' && LANG === 'en') ? (c.nameEn || c.name || 'Merchant convoy') : (c.name || c.nameEn || '호송 상선');
        /* 1.1.22 — 긴 영문 이름(예: Silver treasure ship “Manila Silver”)도 화면 밖으로 넘치지 않게 자동 축소 */
        const _fs = _cn.length >= 26 ? 13 : (_cn.length >= 20 ? 15 : 17);
        textC('⛵ ' + _cn, px, seaShipLabelY(ccls, c.a, py), _fs, c.labelCol || '#ffe6ab', 'center', 800);
      }
    }
    /* 내 배 — 2026-12-19: 선택한 5클래스 8방향 3/4 16비트 스프라이트(회전 없이 1× 정수 · 수면 그림자·선미 항적·뱃머리 물보라) */
    if (typeof fleetDrawSea === 'function') fleetDrawSea(cam, sh, t);
    const sx = sh.x - cam.x, sy = sh.y - cam.y;
    const cls = shipClassNow();
    /* 2026-12-26(1.0.5) — 자동항해 중 바다 위 점선 항로 (배 → 다음 웨이포인트 → 목적지 정박지) */
    drawSeaRouteLine(cam, t);
    const spdK = clamp((sh.v || 0) / 90, 0, 1);
    /* 1.0.3 — 순풍을 잘 탈 때는 항적·물보라를 살짝 키우고, 역풍 정면에서는 차분하게 */
    const wKind = seaWindKind();
    const wAk = wKind === 'tail' ? 1.08 : (wKind === 'head' ? 0.72 : 1);
    const wakeA = (0.42 + 0.5 * spdK) * wAk + (wKind === 'tail' ? 0.06 : 0) + 0.05 * Math.sin(t * 3.2);
    if (!(typeof ship8Draw === 'function' && ship8Draw(ctx, cls, sx, sy, sh.a, {
      scale: 1, look: (typeof shipLookNow === 'function' ? shipLookNow() : null),
      wakeA: clamp(wakeA, 0, 0.98), bob: Math.round(Math.sin(t * 1.7) * 0.8), phase: 0.4,
      sprayN: wKind === 'tail' ? 6 : (wKind === 'head' ? 2 : 4),
      sprayA: wKind === 'tail' ? 1.15 : (wKind === 'head' ? 0.6 : 1),
      sprayS: wKind === 'tail' ? 1.25 : (wKind === 'head' ? 0.8 : 1)
    }))) {
      const csz = shipClassSize(cls, SEA_SHIP_LEN);
      ctx.save();
      ctx.globalAlpha = .30; ctx.fillStyle = '#04101c';
      ctx.beginPath(); ctx.ellipse(sx, sy + csz.h * .30, csz.w * .58 + 9, 13, 0, 0, TAU); ctx.fill();
      ctx.restore();
      drawClassShip(cls, sx, sy, sh.a, { len: SEA_SHIP_LEN });
    }
    // 출항 연출 — 선미 거품이 퍼진다
    if (SEA.launch > 0) {
      const k = 1 - SEA.launch / 1.8;
      ctx.save(); ctx.globalAlpha = (1 - k) * .7;
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = 'rgba(235,250,255,.85)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(sx, sy + 26, 26 + k * (80 + i * 30), 10 + k * (22 + i * 8), 0, 0, TAU); ctx.stroke();
      }
      textC(T('닻을 올림', 'Weighing anchor'), sx, sy - 96 - k * 20, 22, 'rgba(255,233,184,' + (1 - k) + ')', 'center', 800);
      ctx.restore();
    }
    /* 시간대 바다 색감 · 반사 → 날씨 화면 효과 */
    drawSeaPhase(ph, sx, sy, t);
    drawSeaWeather(wx, cam, t);
    /* 상단 HUD 갱신 (DOM) */
    drawSeaCompass();
    drawSeaMini();
    // 하단 비네트
    const vg = ctx.createLinearGradient(0, CH - 420, 0, CH);
    vg.addColorStop(0, 'rgba(2,6,12,0)'); vg.addColorStop(1, 'rgba(2,6,12,.65)');
    ctx.fillStyle = vg; ctx.fillRect(0, CH - 420, CW, 420);
  }
};
/* 2026-12-26(1.0.5) — 자동항해 항로 점선: 남은 웨이포인트를 은은한 황동/크림 점선으로 잇는다 */
function drawSeaRouteLine(cam, t) {
  try {
    if (!SEA.auto || !SEA.target || !NAV.path || !NAV.path.length) return;
    const sh = SEA.ship;
    const pts = [{ x: sh.x, y: sh.y }];
    for (let i = NAV.pi; i < NAV.path.length; i++) pts.push(NAV.path[i]);
    const tg = SEA.target;
    try { seaDockPoint(tg); if (isFinite(tg.dx) && isFinite(tg.dy)) pts.push({ x: tg.dx, y: tg.dy }); } catch (e) { }
    ctx.save();
    ctx.lineCap = 'round';
    ctx.setLineDash([3, 11]);
    ctx.lineDashOffset = -((t * 30) % 14);
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = 'rgba(255,226,156,.74)';
    ctx.shadowColor = 'rgba(255,208,110,.5)'; ctx.shadowBlur = 7;
    let px = pts[0].x, py = pts[0].y;
    for (let i = 1; i < pts.length; i++) {
      let qx = pts[i].x; const qy = pts[i].y;
      const dx = qx - px;
      if (dx > SEA.W / 2) qx -= SEA.W; else if (dx < -SEA.W / 2) qx += SEA.W;
      ctx.beginPath();
      ctx.moveTo(px - cam.x, py - cam.y);
      ctx.lineTo(qx - cam.x, qy - cam.y);
      ctx.stroke();
      px = qx; py = qy;
    }
    ctx.setLineDash([]);
    const ex = px - cam.x, ey = py - cam.y;
    const pr = 9 + Math.sin(t * 4) * 2;
    ctx.strokeStyle = 'rgba(255,236,180,.9)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(ex, ey, pr, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex - pr - 5, ey); ctx.lineTo(ex + pr + 5, ey);
    ctx.moveTo(ex, ey - pr - 5); ctx.lineTo(ex, ey + pr + 5); ctx.stroke();
    ctx.restore();
  } catch (e) { }
}
/* =========================================================================
   자동항해 항로 — 격자 A* (육지 알파마스크 기반, 배 반경 여유 포함)
   ========================================================================= */
const NAV = { cell: 100, gw: 0, gh: 0, blocked: null, ready: false, path: null, pi: 0, tg: null, built: 0,
  dyn: null, dynT: null, escCnt: 0, escAt: 0 };
function navBuild() {
  if (NAV.ready) return;
  const cs = NAV.cell;
  /* 4부 — x축은 두루마리처럼 이어진다: 칸 수 = W/cs (중복 칸 없음) */
  const gw = Math.max(2, Math.ceil(SEA.W / cs)), gh = Math.ceil(SEA.H / cs) + 1;
  const blocked = new Uint8Array(gw * gh);
  seaLandBuild();
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    const cx = gx * cs + cs / 2, cy = gy * cs + cs / 2;
    /* 40px 여유 — 좁은 해협(알보란 120px·오트란토 80px)도 뱃길로 인정한다 */
    blocked[gy * gw + gx] = shipBlockedAt(cx, cy, 40) ? 1 : 0;
  }
  /* 2026-12-19 — 2부: 튀르크 해협은 격자(100px)보다 좁아 막힌다 — 해협 물길 중심선 46px 안의 칸은 뱃길로 연다 */
  if (typeof seaStraitWorld === 'function') {
    for (const line of seaStraitWorld()) {
      for (let i = 0; i + 1 < line.length; i++) {
        const a = line[i], b = line[i + 1];
        const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
        const gx0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - 95) / cs)), gx1 = Math.min(gw - 1, Math.ceil((Math.max(a[0], b[0]) + 95) / cs));
        const gy0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - 95) / cs)), gy1 = Math.min(gh - 1, Math.ceil((Math.max(a[1], b[1]) + 95) / cs));
        for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) {
          const cx = gx * cs + cs / 2, cy = gy * cs + cs / 2;
          let t = ((cx - a[0]) * dx + (cy - a[1]) * dy) / L2;
          t = t < 0 ? 0 : (t > 1 ? 1 : t);
          const qx = a[0] + dx * t, qy = a[1] + dy * t;
          if ((cx - qx) * (cx - qx) + (cy - qy) * (cy - qy) <= 80 * 80) blocked[gy * gw + gx] = 0;
        }
      }
    }
  }
  NAV.gw = gw; NAV.gh = gh; NAV.blocked = blocked; NAV.ready = true;
  NAV.dyn = new Uint8Array(gw * gh); NAV.dynT = new Float32Array(gw * gh);
  /* 2026-12-23 — 항구 정박지 좁은 수로 잇기: 100px 격자에서 정박지 주변 칸이 막혀 A*가 대륙을 한 바퀴
     돌던 문제(런던↔도버가 영국 서해안으로 우회). 정박지에서 가까운 열린 격자 칸까지 '실제 선체가 지나는'
     미세 수로(25px)를 BFS로 찾아 그 수로의 격자 칸을 연다. */
  try {
    const seenP = {};
    for (const p of (SEA.ports || [])) {
      if (!p || p.id === 'cove' || seenP[p.id]) continue; seenP[p.id] = 1;
      const px0 = (p.dx != null) ? p.dx : p.x, py0 = (p.dy != null) ? p.dy : (p.y + 80);
      navCarveApproach(px0, py0, blocked, gw, gh, cs);
    }
    if (typeof M7_RUIN !== 'undefined' && M7_RUIN.dx != null) navCarveApproach(M7_RUIN.dx, M7_RUIN.dy, blocked, gw, gh, cs);
  } catch (e) { }
  /* 2026-12-24(7차) — 6차에서 넣었던 거대한 봉쇄 사각형(NAV_SEALS [187,87,198,96])을 없앴다.
     그 사각형은 리스본 동쪽 석호만이 아니라 이베리아 남해안과 지브롤터 해협 전체(칸 187~198 × 87~96)를
     막아, 대서양↔지중해 사이 A* 경로가 전부 null 이 되어 배가 해안으로 직진·왕복했다
     (4-8 세비야 출항 후 알렉산드리아·바르셀로나·튀니스행 거리 증가의 원인).
     A* 는 이제 이웃 칸 사이를 '실제 선체가 지나갈 수 있는지'(navStepOK) 검사하므로, "격자로만 이어진 거짓 뱃길"은
     애초에 길로 잡히지 않는다. */
  /* 해안 근처 칸 표시(열린 바다 선호) — 이웃 8칸 중 하나라도 막힌 칸이면 rough */
  NAV.rough = new Uint8Array(gw * gh);
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    if (blocked[gy * gw + gx]) continue;
    let r = 0;
    for (let dy = -2; dy <= 2 && !r; dy++) for (let dx = -2; dx <= 2; dx++) {
      const ny = gy + dy; if (ny < 0 || ny >= gh) continue;
      const nx = ((gx + dx) % gw + gw) % gw;
      if (blocked[ny * gw + nx]) { r = 1; break; }
    }
    NAV.rough[gy * gw + gx] = r;
  }
  NAV.edge = new Int8Array(gw * gh * 8);   /* 이웃 칸 통과 판정 캐시: 0 미검사 · 1 통과 · -1 막힘 */
}
const NAV_EDGE_R = 25;   /* A* 이웃 칸 사이 통과 검사 반지름 — 선체 반폭 21 + 여유 */
/* 이웃 칸(cx,cy)→(cx+dx,cy+dy) 사이를 실제 선체 폭의 원(반지름 NAV_EDGE_R)이 지나갈 수 있는가.
   격자 칸 중심만 보면 좁은 땅벽·거짓 수로(세비야 하구 동쪽 30px 틈 등)를 길로 잡아 배가 목에서 끼었다. */
function navStepOK(cx, cy, dx, dy) {
  const W = NAV.gw, cs = NAV.cell;
  if (cy < 0 || cy >= NAV.gh) return false;
  const gx = ((cx % W) + W) % W, gy = cy;
  const k = dx > 0 ? (dy > 0 ? 1 : (dy < 0 ? 2 : 0)) : (dx < 0 ? (dy > 0 ? 3 : (dy < 0 ? 4 : 5)) : (dy > 0 ? 6 : 7));
  const bi = (gy * W + gx) * 8 + k;
  const v = NAV.edge[bi];
  if (v) return v > 0;
  /* 2027-01-01 — 성능: 두 칸 모두 해안 근처(NAV.rough)가 아니면 넓은 열린 바다 한가운데라
     선체 검사 없이 통과로 기록한다(첫 도달 격자·A* 수 초 멈춤 원인 제거). */
  if (NAV.rough && !NAV.rough[gy * W + gx]) {
    const ny0 = gy + dy; if (ny0 >= 0 && ny0 < NAV.gh) {
      const nx0 = ((gx + dx) % W + W) % W;
      if (!NAV.rough[ny0 * W + nx0]) { NAV.edge[bi] = 1; return true; }
    }
  }
  const x1 = gx * cs + cs / 2, y1 = gy * cs + cs / 2;
  const x2 = (gx + dx) * cs + cs / 2, y2 = (gy + dy) * cs + cs / 2;
  const n = (dx && dy) ? 6 : 4;
  let ok = true;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    if (shipBlockedAt(seaWx(x1 + (x2 - x1) * t), y1 + (y2 - y1) * t, NAV_EDGE_R)) { ok = false; break; }
  }
  NAV.edge[bi] = ok ? 1 : -1;
  return ok;
}
/* 정박지 → 열린 격자 칸까지의 미세 수로를 격자에 연다 (실제 shipBlockedAt 로 검증된 물만) */
function navCarveApproach(px, py, blocked, gw, gh, cs) {
  const fstep = 25;
  const inFree = (i, j) => {
    const gx = ((Math.floor((i * fstep) / cs) % gw) + gw) % gw, gy = Math.floor((j * fstep) / cs);
    if (gy < 0 || gy >= gh) return false;
    return !blocked[gy * gw + gx];
  };
  const kx = (i, j) => i + ',' + j;
  const sI = Math.round(px / fstep), sJ = Math.round(py / fstep);
  const prev = new Map(); prev.set(kx(sI, sJ), null);
  const q = [[sI, sJ]]; let head = 0, found = null;
  while (head < q.length && prev.size < 30000) {
    const cur = q[head++]; const i = cur[0], j = cur[1];
    const cx = i * fstep, cy = j * fstep;
    const dc = Math.hypot(cx - px, cy - py);
    if (dc > 950) continue;
    if (dc > cs * 0.85 && inFree(i, j)) { found = cur; break; }
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const ni = i + d[0], nj = j + d[1], k = kx(ni, nj);
      if (prev.has(k)) continue;
      const x = ni * fstep, y = nj * fstep;
      if (y < 34 || y > SEA.H - 34) continue;
      if (shipBlockedAt(x, y, 28)) continue;
      if (d[0] && d[1] && (shipBlockedAt((i + d[0]) * fstep, j * fstep, 28) || shipBlockedAt(i * fstep, (j + d[1]) * fstep, 28))) continue;
      prev.set(k, cur); q.push([ni, nj]);
    }
  }
  if (!found) return;
  const openCell = (gx, gy) => {
    if (gy < 0 || gy >= gh) return;
    gx = ((gx % gw) + gw) % gw;
    const cx = gx * cs + cs / 2, cy = gy * cs + cs / 2;
    /* 칸 중심이 실제 물이고 선체가 어느 정도 들어갈 수 있을 때만 연다 (육지 칸을 열지 않음) */
    if (cy > 20 && cy < SEA.H - 20 && !shipBlockedAt(cx, cy, 30)) blocked[gy * gw + gx] = 0;
  };
  let cur = found, guard = 0;
  while (cur && guard++ < 4000) {
    const gx = Math.floor((cur[0] * fstep) / cs), gy = Math.floor((cur[1] * fstep) / cs);
    openCell(gx, gy); openCell(gx + 1, gy); openCell(gx - 1, gy); openCell(gx, gy + 1); openCell(gx, gy - 1);
    cur = prev.get(kx(cur[0], cur[1]));
  }
  /* 정박지 바로 주변(반경 1칸)도 열어 둔다 */
  const dgx = Math.floor(px / cs), dgy = Math.floor(py / cs);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) openCell(dgx + dx, dgy + dy);
}
function navFree(gx, gy) {
  if (gy < 0 || gy >= NAV.gh) return false;
  const gw = NAV.gw; gx = ((gx % gw) + gw) % gw;          /* 4부 — 경도 방향 두루마리 이음 */
  const i = gy * gw + gx;
  if (NAV.dyn && NAV.dyn[i]) {                             /* 2026-12-23 — 자동항해가 끼었던 칸은 잠시 막아 우회로를 찾는다 */
    if (performance.now() < NAV.dynT[i]) return false;
    NAV.dyn[i] = 0;
  }
  return !NAV.blocked[i];
}
/* 자동항해 복구 — 끼인 자리(주변)를 잠시 막아 다른 항로를 찾게 하고, 빠져나갈 뱃머리 방향을 고른다 */
function navBlockCell(x, y, ms, rad) {
  if (!NAV.dyn) return;
  const cs = NAV.cell, cx = Math.floor(x / cs), cy = Math.floor(y / cs);
  const R = (rad == null) ? 1 : Math.max(0, rad | 0);   /* 2026-12-23 — rad 0 이면 그 칸만 */
  const until = performance.now() + (ms || 12000);
  /* 2026-12-24(6차) — 배가 지금 있는 칸과 목표 정박지 칸은 막지 않는다. 배 칸을 막으면 다음 A* 가
     출발 칸을 찾지 못해(path null) 직선 조타로 돌아가 해안에 다시 박히는 무한 루프가 됐다. */
  const shgx = SEA.ship ? ((Math.floor(SEA.ship.x / cs) % NAV.gw + NAV.gw) % NAV.gw) : -1, shgy = SEA.ship ? Math.floor(SEA.ship.y / cs) : -1;
  const tgp = SEA.target;
  const tggx = tgp && tgp.dx != null ? ((Math.floor(tgp.dx / cs) % NAV.gw + NAV.gw) % NAV.gw) : -1, tggy = tgp && tgp.dy != null ? Math.floor(tgp.dy / cs) : -1;
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const gy = cy + dy; if (gy < 0 || gy >= NAV.gh) continue;
    const gx = ((cx + dx) % NAV.gw + NAV.gw) % NAV.gw;
    if (gy === shgy && gx === shgx) continue;
    if (gy === tggy && gx === tggx) continue;
    const i = gy * NAV.gw + gx; NAV.dyn[i] = 1; NAV.dynT[i] = until;
  }
}
function navOpenRun(x, y, a, max) {
  /* a 방향으로 선체(그 뱃머리)가 얼마나 나아갈 수 있는가 — 30px 간격으로 실제 선체 판정 */
  let d = 0;
  for (; d <= max; d += 30) {
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    if (shipBlockedAt(px, py, 44) || seaHullBlocked(px, py, a)) break;
  }
  return d;
}
function navEscapeDir(wantA) {
  /* 20방향 중'실제로 뚫린' 방향을 고른다. 뱃길이 가장 긴 쪽 + 목표 방향에 가까운 쪽 가점 */
  let bestA = null, bestS = -1;
  for (let k = 0; k < 20; k++) {
    const a = k / 20 * TAU;
    const run = navOpenRun(SEA.ship.x, SEA.ship.y, a, 240);
    if (run < 60) continue;
    let da = Math.abs(((a - wantA + Math.PI * 3) % TAU) - Math.PI);
    const score = run - da * 26;
    if (score > bestS) { bestS = score; bestA = a; }
  }
  return bestA;
}
/**
 * 대각 이동 허용 판정 — 2026-12-23
 * 예전에는 두 직각 칸이 모두 자유일 때만 대각을 허용해서, 100px 격자에서 한 칸 폭으로 비스듬히 꿰는
 * 해협(템스 어귀 ↔ 도버 해협, 런던·도버 사이 수로)이 통째로 끊겼다(자동항해가 영국을 한 바퀴 돌았다).
 * 직각 칸이 막혀 있어도 두 칸 중심의 중간점이 실제로 열린 바다면 대각을 허용한다.
 */
function navDiagOK(cx, cy, dx, dy) {
  if (navFree(cx + dx, cy) && navFree(cx, cy + dy)) return true;
  const cs = NAV.cell;
  const mx = seaWx((cx + dx / 2 + .5) * cs), my = (cy + dy / 2 + .5) * cs;
  if (my < 20 || my > SEA.H - 20) return false;
  return !shipBlockedAt(mx, my, 32);
}
function navNearest(gx, gy) {
  if (navFree(gx, gy)) return [((gx % NAV.gw) + NAV.gw) % NAV.gw, gy];
  for (let r = 1; r <= 14; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      if (navFree(gx + dx, gy + dy)) return [(((gx + dx) % NAV.gw) + NAV.gw) % NAV.gw, gy + dy];
    }
  }
  return null;
}
function navFind(sx, sy, tx, ty) {
  navBuild();
  const cs = NAV.cell;
  const a = navNearest(clamp(Math.floor(sx / cs), 0, NAV.gw - 1), clamp(Math.floor(sy / cs), 0, NAV.gh - 1));
  const b = navNearest(clamp(Math.floor(tx / cs), 0, NAV.gw - 1), clamp(Math.floor(ty / cs), 0, NAV.gh - 1));
  if (!a || !b) return null;
  const W = NAV.gw, N = W * NAV.gh;
  const gS = new Float32Array(N).fill(1e9);
  const from = new Int32Array(N).fill(-1);
  const open = [];                 /* 2진 힙 (f, idx) — 중복 삽입 후 낡은 항목은 건너뛴다 */
  const inOpen = new Uint8Array(N);
  const done = new Uint8Array(N);
  const fS = new Float32Array(N);
  const goal = b[1] * W + b[0];
  const hf = (i) => {
    const x = i % W, y = (i / W) | 0;
    let dx = Math.abs(x - b[0]); if (dx > W / 2) dx = W - dx;   /* 4부 — 좌우 이음 거리 */
    const dy = Math.abs(y - b[1]);
    return (dx > dy ? dx + .4142 * dy : dy + .4142 * dx);
  };
  const push = (i) => {
    open.push(i);
    let k = open.length - 1;
    while (k > 0) {
      const p = (k - 1) >> 1;
      if (fS[open[p]] <= fS[open[k]]) break;
      const t = open[p]; open[p] = open[k]; open[k] = t; k = p;
    }
    inOpen[i] = 1;
  };
  const pop = () => {
    const top = open[0], last = open.pop();
    if (open.length) {
      open[0] = last;
      let k = 0;
      for (; ;) {
        const l = k * 2 + 1, r = l + 1;
        let m = k;
        if (l < open.length && fS[open[l]] < fS[open[m]]) m = l;
        if (r < open.length && fS[open[r]] < fS[open[m]]) m = r;
        if (m === k) break;
        const t = open[m]; open[m] = open[k]; open[k] = t; k = m;
      }
    }
    inOpen[top] = 0;
    return top;
  };
  const s0 = a[1] * W + a[0];
  gS[s0] = 0; fS[s0] = hf(s0); push(s0);
  let guard = 0, found = false;
  const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];
  while (open.length && guard++ < 900000) {
    const cur = pop();
    if (done[cur]) continue;
    done[cur] = 1;
    if (cur === goal) { found = true; break; }
    const cx = cur % W, cy = (cur / W) | 0;
    for (let k = 0; k < 8; k++) {
      const dx = DX[k], dy = DY[k];
      let nx = cx + dx; const ny = cy + dy;
      if (nx < 0) nx += W; else if (nx >= W) nx -= W;          /* 4부 — 좌우 이음 */
      if (!navFree(nx, ny)) continue;
      if (dx && dy && !navDiagOK(cx, cy, dx, dy)) continue;
      if (!navStepOK(cx, cy, dx, dy)) continue;   /* 2026-12-24(7차) — 선체가 지나갈 수 있는 칸 사이만 */
      const ni = ny * W + nx;
      /* 2026-12-24(7차) — 해안 근처 칸은 비용을 올려 '열린 바다'(상비센트곶·케이프 바깥)로 항로를 잡는다 */
      const cost = gS[cur] + (dx && dy ? 1.4142 : 1) * (NAV.rough[ni] ? 1.9 : 1);
      if (cost < gS[ni]) {
        gS[ni] = cost; from[ni] = cur; fS[ni] = cost + hf(ni);
        push(ni);
      }
    }
  }
  /* 2026-12-26(1.0.5) — 목적지 칸이 막혀 있어도(좁은 포구·항구 정박지 가장자리) 직선으로 육지에 박지 않고,
     도달 가능한 칸 중 목적지에 가장 가까운 칸까지의 '근접 항로'를 돌려준다. */
  if (!found) {
    if (goal === s0) { found = true; }
    else {
      let best = -1, bh = 1e9;
      for (let i = 0; i < N; i++) { if (done[i] && fS[i] < 1e8) { const h = hf(i); if (h < bh) { bh = h; best = i; } } }
      if (best < 0) return null;
      NAV.partial = true;
      const pts0 = []; let c0 = best; let g3 = 0;
      while (c0 >= 0 && c0 !== s0 && g3++ < 20000) { pts0.push({ x: (c0 % W) * cs + cs / 2, y: ((c0 / W) | 0) * cs + cs / 2 }); c0 = from[c0]; }
      pts0.reverse();
      return navSmooth(pts0);
    }
  }
  /* 경로 복원 + 셀 중심 좌표 */
  const pts = [];
  let c = goal;
  let guard2 = 0;
  while (c >= 0 && c !== s0 && guard2++ < 20000) { pts.push({ x: (c % W) * cs + cs / 2, y: ((c / W) | 0) * cs + cs / 2 }); c = from[c]; }
  pts.reverse();
  return navSmooth(pts);
}
/* 시야 직선 단축(string pulling): 웨이포인트 사이가 트여 있으면 중간 격자점을 건너뛴다 → 지그재그·잦은 선회 제거 */
function navSegClear(ax, ay, bx, by, rad) {
  const d = Math.hypot(bx - ax, by - ay);
  if (d < 2) return true;
  const n = Math.max(1, Math.ceil(d / 26));
  const r = rad || 34;
  for (let k = 1; k <= n; k++) {
    const t = k / n;
    let x = ax + (bx - ax) * t; const y = ay + (by - ay) * t;
    x = seaWx(x);
    if (y < 24 || y > SEA.H - 24) return false;
    if (shipBlockedAt(x, y, r)) return false;
  }
  return true;
}
function navSmooth(pts) {
  if (!pts || pts.length < 3) return pts || [];
  /* 좌우 이음(지도 한 바퀴) 을 지나는 항로는 건너뛰지 않는다 — 조각그리드가 아닌 점만 단축 */
  for (let i = 1; i < pts.length; i++) if (Math.abs(pts[i].x - pts[i - 1].x) > 400) return pts;
  const out = [pts[0]];
  let i = 0, guard = 0;
  while (i < pts.length - 1 && guard++ < 2000) {
    let j = Math.min(pts.length - 1, i + 26);
    while (j > i + 1 && !navSegClear(pts[i].x, pts[i].y, pts[j].x, pts[j].y, 34)) j--;
    out.push(pts[j]);
    i = j;
  }
  return out;
}
/* 2026-12-24(7차) — 항구별 출항 웨이포인트: 정박지에서 열린 바다 쪽으로 나가는 순서(마지막 점이 '강어귀 밖').
   자동항해는 출항 때 이 순서를 그대로 통과하고, 그 항구로 입항할 때는 역순으로 따라 정박지로 들어간다.
   (세비야 = 과달키비르 하구: 정박지 → 하구 안 → 하구 밖. 지브롤터 해협은 준설 항로(SEA_LANES)를 지난다) */
const SEA_DEPART = {
  seville: [[18700, 9280], [18720, 9370], [18780, 9432], [18840, 9456]],
  /* 1.1.22 — 브리스톨 진입 웨이포인트: 남쪽(런던·도버·플리머스)에서 오면 코른월 끝(Land's End)을
     안전하게 돌아 브리스톨 해협으로 들어온다. (안쪽→바깥 순서 · 1.1.21 정박지 19113,5452)
     각 점 여유 ≥80px, 모든 구간 shipBlockedAt(30)·seaHullBlocked 0 검증. */
  bristol: [[19050, 5450], [18920, 5530], [18810, 5660], [18740, 5800], [18680, 5940]]
};
function navPlanTo(tg, sx, sy) {
  const out = [];
  if (!tg || typeof tg !== 'object') return out;
  try { if (!isFinite(tg.dx) || !isFinite(tg.dy)) seaDockPoint(tg); } catch (e) { }
  if (!isFinite(tg.dx) || !isFinite(tg.dy)) return out;
  let cx = sx, cy = sy;
  /* 1) 출항 웨이포인트 — 방금 출항한 항구(정박지 근처)이거나 출항 순서 위에 있으면 남은 순서를 먼저 */
  for (const id in SEA_DEPART) {
    if (tg && tg.id === id) continue;
    const p = SEA.ports.find(q => q.id === id); if (!p) continue;
    try { seaDockPoint(p); } catch (e) { }
    const ch = SEA_DEPART[id];
    let k = -1;
    if (Math.hypot(p.dx - sx, p.dy - sy) < 160) k = 0;
    else for (let i = 0; i < ch.length; i++) if (Math.hypot(ch[i][0] - sx, ch[i][1] - sy) < 95) k = i + 1;
    if (k >= 0 && k < ch.length) {
      for (let i = k; i < ch.length; i++) out.push({ x: ch[i][0], y: ch[i][1] });
      cx = out[out.length - 1].x; cy = out[out.length - 1].y;
      break;
    }
  }
  /* 2) 목적지 진입 웨이포인트(출항 순서의 역순) — A* 는 그 바깥 끝까지 가고, 거기서부터 순서대로 들어간다 */
  const ent = (tg && tg.id && SEA_DEPART[tg.id]) ? SEA_DEPART[tg.id] : null;
  const nearDock = Math.hypot(tg.dx - sx, tg.dy - sy) < 240;
  let gx = tg.dx, gy = tg.dy, approach = null;
  if (ent && ent.length && !nearDock) { approach = ent.slice().reverse(); gx = approach[0][0]; gy = approach[0][1]; }
  if (Math.hypot(gx - cx, gy - cy) > 70) {
    const cells = navFind(cx, cy, gx, gy);
    if (cells && cells.length) for (const c of cells) out.push(c);
    else { NAV.noPath = true; return out; }     /* 1.0.5 — 경로 없음: 직선으로 육지에 박지 않는다 */
  }
  if (approach) for (let i = 1; i < approach.length; i++) out.push({ x: approach[i][0], y: approach[i][1] });
  out.push({ x: tg.dx, y: tg.dy });
  return out;
}
function navNextWaypoint(tg) {
  const sh = SEA.ship;
  if (!tg || typeof tg !== 'object') return { x: sh.x, y: sh.y };
  try { if (!isFinite(tg.dx) || !isFinite(tg.dy)) seaDockPoint(tg); } catch (e) { }
  if (!isFinite(tg.dx) || !isFinite(tg.dy)) return { x: sh.x, y: sh.y };
  const now = performance.now();
  seaDockPoint(tg);
  /* 2026-12-26(1.0.5) — 6초마다 강제 재탐색하던 것 제거(경로가 튀고 감속하던 원인).
     경로가 없거나 목적지가 바뀌었을 때만 새로 계획한다. */
  if (!NAV.path || NAV.tg !== tg || !NAV.path.length) {
    NAV.partial = false;
    NAV.path = navPlanTo(tg, sh.x, sh.y);
    NAV.pi = 0; NAV.tg = tg; NAV.built = now;
  }
  if (!NAV.path || !NAV.path.length) return { x: tg.dx, y: tg.dy };
  /* 4부 — 이음 너머의 웨이포인트는 배 쪽으로 x±W 해서 가까운 쪽 좌표로 준다 */
  const nearX = (wx) => { let d = wx - sh.x; if (d > SEA.W / 2) return wx - SEA.W; if (d < -SEA.W / 2) return wx + SEA.W; return wx; };
  while (NAV.pi < NAV.path.length - 1 && Math.hypot(nearX(NAV.path[NAV.pi].x) - sh.x, NAV.path[NAV.pi].y - sh.y) < 70) NAV.pi++;
  const wp = NAV.path[NAV.pi];
  if (!wp || !isFinite(wp.x) || !isFinite(wp.y)) return { x: tg.dx, y: tg.dy };
  return { x: nearX(wp.x), y: wp.y };
}
function seaAutoOff(msg) {
  if (!SEA.auto) return;
  SEA.why = msg || 'manual';
  SEA.auto = false; NAV.path = null; SEA.dockLock = null;
  SEA.via = null; SEA._viaTried = null;           /* 1.1.15 — 수동 조타로 돌아가면 동적 경유 해제 */
  seaSetActs(); updateAutoBanner();
  if (msg) toast(msg);
}
function seaCellSeen(x, y) {
  const s = SEA.fogScale;
  const cx = Math.floor(x * s), cy = Math.floor(y * s);
  if (cx < 0 || cy < 0 || cx >= SEA.fog.width || cy >= SEA.fog.height) return false;
  const d = SEA.fogCtx.getImageData(cx, cy, 1, 1).data;
  return d[3] < 110;
}
function seaCam() {
  // 정수 카메라 → 그려진 땅과 1px 알파마스크가 정확히 겹친다
  /* 2026-12-25(10차) — 항해 중 배가 화면에서 사라지던 카메라 수정.
     예전에는 카메라를 0..W-CW · 0..H-CH 로 자르고 배를 화면 한가운데(CH/2)에 두어서,
     지도 북쪽·남쪽 끝과 동서 이음(x≈0 / W)에서 배가 상단 해도 HUD(0~461u)나 하단 조타륜(CH-404u~) 밑으로
     기어 들어가 보이지 않았다. 이제 「보이는 창」(위 470u ~ 아래 CH-404u, 좌우 40u) 안에 배를 두도록
     카메라를 지도 밖으로도 조금 넘겨 잡는다(넘친 곳은 바다로 그려진다). */
  const sh = SEA.ship;
  const TOP_SAFE = 470, BOT_SAFE = 404, SIDE_SAFE = 40;
  const midY = (TOP_SAFE + (CH - BOT_SAFE)) / 2;
  const cx = sh.x - CW / 2, cy = sh.y - midY;
  SEA.cam.x = Math.round(clamp(cx, SIDE_SAFE - CW / 2, SEA.W - SIDE_SAFE - CW / 2));
  SEA.cam.y = Math.round(clamp(cy, 40 - TOP_SAFE, SEA.H - 40 - (CH - BOT_SAFE)));
}
function drawSeaCompass() {
  const c = document.getElementById('seacompass'); if (!c) return;
  const g = c.getContext('2d'), W = c.width, H = c.height, cx = W / 2, cy = H / 2, R = 66;
  g.clearRect(0, 0, W, H);
  const rg = g.createRadialGradient(cx, cy - 12, 5, cx, cy, R);
  rg.addColorStop(0, '#1d2c4c'); rg.addColorStop(.75, '#0b1526'); rg.addColorStop(1, '#060c18');
  g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fillStyle = rg; g.fill();
  g.lineWidth = 4; g.strokeStyle = '#c9a353'; g.stroke();
  g.lineWidth = 1.5; g.strokeStyle = 'rgba(201,163,83,.55)';
  g.beginPath(); g.arc(cx, cy, R - 8, 0, TAU); g.stroke();
  // 눈금
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * TAU, L = i % 6 === 0 ? 9 : 4;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * (R - 9), cy + Math.sin(a) * (R - 9));
    g.lineTo(cx + Math.cos(a) * (R - 9 - L), cy + Math.sin(a) * (R - 9 - L));
    g.strokeStyle = 'rgba(201,163,83,.65)'; g.stroke();
  }
  // 방위
  g.font = '500 13px "Hahmlet","Noto Serif KR",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#e8c878';
  g.fillText('N', cx, cy - R + 14); g.fillText('S', cx, cy + R - 14);
  g.fillText('W', cx - R + 12, cy); g.fillText('E', cx + R - 12, cy);
  // 바람 화살 (파랑)
  const wa = S.wind.a;
  g.save(); g.translate(cx, cy); g.rotate(wa);
  g.strokeStyle = '#7cc6ff'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-R + 20, 0); g.lineTo(R - 22, 0); g.stroke();
  g.beginPath(); g.moveTo(R - 22, 0); g.lineTo(R - 34, -6); g.lineTo(R - 34, 6); g.closePath();
  g.fillStyle = '#7cc6ff'; g.fill();
  g.restore();
  // 선수 방향 (금색 침)
  g.save(); g.translate(cx, cy); g.rotate(SEA.ship.a + Math.PI / 2);
  g.beginPath();
  g.moveTo(0, -R + 18); g.lineTo(7, 6); g.lineTo(0, 0); g.lineTo(-7, 6); g.closePath();
  g.fillStyle = '#ffd980'; g.fill();
  g.beginPath();
  g.moveTo(0, R - 18); g.lineTo(6, -2); g.lineTo(-6, -2); g.closePath();
  g.fillStyle = '#c8b48a'; g.fill();
  g.restore();
  g.beginPath(); g.arc(cx, cy, 4, 0, TAU); g.fillStyle = '#ffe6ab'; g.fill();
  const sw = document.getElementById('seawind');
  if (sw) {
    const kn = (((SEA.ship && isFinite(SEA.ship.v)) ? SEA.ship.v : 0) / (26 * ((isFinite(SEA.speedK) && SEA.speedK) ? SEA.speedK : 1))).toFixed(1);
    const wxn = (typeof seaWeatherName === 'function' && SEA.wx) ? seaWeatherName() : '';
    /* 2026-12-23 — 나침반 프레임 테두리 겹침 수정: 세 줄로 나눈다
       1줄: 풍향·풍속 / 2줄: 속도·역풍 / 3줄: 날씨 — 긴 날씨 문구(Sea fog·Heavy storm 등)도 박스 안쪽에 들어온다 */
    /* 2026-12-24(8차) — NaNkn 방지: 속도·풍속·방향 중 하나라도 수가 아니면 0.0kn / 기본값으로 표시하고
       조타 방향이 NaN 이면 즉시 선체 각도를 유지한다(바다가 NaN 이 되면 배가 영영 못 움직인다) */
    if (!isFinite(SEA.ship.a)) SEA.ship.a = 0;
    if (!isFinite(SEA.ship.v)) SEA.ship.v = 0;
    if (!S.wind || !isFinite(S.wind.s)) { S.wind = S.wind || {}; S.wind.s = 0; if (!isFinite(S.wind.a)) S.wind.a = 0; }
    /* 2026-12-26 (1.0.3) — 2줄에 순풍/측풍/역풍을 붙이고 색으로 구분: 순풍 #7ef2c4 · 측풍 #9fd4ff · 역풍 #ffb27a */
    const wk = (typeof seaWindKind === 'function') ? seaWindKind() : 'beam';
    const l1 = windNameShort() + ' ' + S.wind.s.toFixed(1);
    const l2 = kn + T('노트', 'kn') + ' · ' + ((typeof seaWindLabel === 'function') ? seaWindLabel(wk) : T('측풍', 'beam'));
    const lines = [l1, l2]; if (wxn) lines.push(wxn);
    sw.textContent = lines.join('\n');
    sw.style.color = wk === 'tail' ? '#7ef2c4' : (wk === 'head' ? '#ffb27a' : '#9fd4ff');
    sw.style.whiteSpace = 'pre-line';
    sw.style.textAlign = 'center';
    sw.style.lineHeight = '1.24';
    sw.style.width = '100%';
    sw.style.margin = 'calc(var(--u)*9) auto calc(var(--u)*5)';
    sw.style.fontSize = 'calc(var(--u)*12.5)';
  }
}
function drawSeaMini() {
  /* 2026-12-23 — 미니맵이 어둡게 비어 보이던 것: 바다(밝은 청록)·육지(뚜렷한 초록/모래)·항구(금빛 점)·
     현재 위치(흰 배 + 금빛 고리)·목표(주황 고리)가 한눈에 보이도록 다시 그린다. 안개는 옅게(0.22). */
  const c = document.getElementById('seamini'); if (!c) return;
  const g = c.getContext('2d'), W = c.width, H = c.height;
  g.clearRect(0, 0, W, H);
  const sc = Math.min(W / SEA.W, H / SEA.H) * .99;
  const ox = (W - SEA.W * sc) / 2, oy = (H - SEA.H * sc) / 2;
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1a5f8f'); bg.addColorStop(.5, '#134c78'); bg.addColorStop(1, '#0f3f65');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  /* 육지 — landMini 색을 그대로, 해안선이 드러나도록 살짝 밝게 */
  g.imageSmoothingEnabled = true;
  {
    const ov = (typeof landMini === 'function') ? landMini() : null;
    if (ov) {
      g.save(); g.globalAlpha = 1; g.drawImage(ov, ox, oy, SEA.W * sc, SEA.H * sc);
      g.globalAlpha = .35; g.globalCompositeOperation = 'lighter'; g.drawImage(ov, ox, oy, SEA.W * sc, SEA.H * sc);
      g.restore();
    }
  }
  /* 안개(탐험 상태) — 아주 옅게만 */
  if (SEA.fog) { g.save(); g.globalAlpha = .22; g.drawImage(SEA.fog, ox, oy, SEA.W * sc, SEA.H * sc); g.restore(); }
  /* 발견 항구 — 금빛 점 (큰 항구는 조금 크게) */
  for (const p of SEA.ports) {
    if (!p.seen) continue;
    const tx = ox + p.x * sc, ty = oy + p.y * sc;
    const r = (p.tier === 'big' || p.home) ? 3.1 : 2.2;
    g.beginPath(); g.arc(tx, ty, r + 1, 0, TAU); g.fillStyle = 'rgba(20,12,4,.85)'; g.fill();
    g.beginPath(); g.arc(tx, ty, r, 0, TAU); g.fillStyle = p.home ? '#fff0b8' : '#ffd166'; g.fill();
  }
  /* 1.1.13 — 세계 유적 수색 구역(흐릿한 원·?) · 발견(초록 점)을 항해 미니맵에도 표시 */
  try {
    if (typeof wonderMiniMarks === 'function') {
      for (const mk of wonderMiniMarks()) {
        const mx = ox + mk.x * sc, my = oy + mk.y * sc;
        if (mk.stage === 'found') {
          g.beginPath(); g.arc(mx, my, 3, 0, TAU); g.fillStyle = '#8ef0b4'; g.fill();
          g.strokeStyle = 'rgba(20,60,30,.9)'; g.lineWidth = 1; g.stroke();
        } else {
          const rr = Math.max(5.5, Math.min(22, mk.r * sc));
          g.save();
          g.beginPath(); g.arc(mx, my, rr, 0, TAU); g.fillStyle = 'rgba(255,224,140,.22)'; g.fill();
          g.setLineDash([3, 2]); g.lineWidth = 1.4; g.strokeStyle = 'rgba(255,230,160,.95)'; g.stroke(); g.setLineDash([]);
          g.fillStyle = '#ffe6ab'; g.font = '800 8px "Hahmlet",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText('?', mx, my + .5);
          g.restore();
        }
      }
    }
  } catch (e) { }
  /* 목표 표시 — 주황 고리 */
  if (SEA.target && SEA.target.seen) {
    const tx = ox + SEA.target.x * sc, ty = oy + SEA.target.y * sc;
    g.strokeStyle = '#ff9d3c'; g.lineWidth = 2;
    g.beginPath(); g.arc(tx, ty, 5.5 + Math.sin(performance.now() / 260) * 1.4, 0, TAU); g.stroke();
  }
  /* 내 배 — 흰 선체 + 금빛 고리 (어디에 있든 즉시 눈에 띄게) */
  const px = ox + SEA.ship.x * sc, py = oy + SEA.ship.y * sc;
  g.save();
  g.strokeStyle = 'rgba(255,240,170,.95)'; g.lineWidth = 1.6;
  g.beginPath(); g.arc(px, py, 6.4, 0, TAU); g.stroke();
  g.translate(px, py); g.rotate(SEA.ship.a + Math.PI / 2);
  g.fillStyle = 'rgba(10,20,34,.9)';
  g.beginPath(); g.moveTo(0, -8.6); g.lineTo(5.6, 6.8); g.lineTo(0, 3.4); g.lineTo(-5.6, 6.8); g.closePath(); g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.moveTo(0, -6.6); g.lineTo(4.2, 5.2); g.lineTo(0, 2.6); g.lineTo(-4.2, 5.2); g.closePath(); g.fill();
  g.restore();
  /* 테두리 */
  g.strokeStyle = 'rgba(226,190,116,.9)'; g.lineWidth = 1.6; g.strokeRect(.8, .8, W - 1.6, H - 1.6);
}
function windName() {
  const a = ((S.wind.a % TAU) + TAU) % TAU;
  const names = ['동', '남동', '남', '남서', '서', '북서', '북', '북동'];
  const namesEn = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
  const i = Math.round(a / (Math.PI / 4)) % 8;
  return T(names[i] + '풍 ' + S.wind.s.toFixed(1) + '노트', namesEn[i] + ' wind ' + S.wind.s.toFixed(1) + ' kn');
}
/* M8 칙령 — 처음 유럽 항구에 닿으면 5척 함대가 열린다 */
function m8OnArriveFleet(pid) {
  if (typeof S === 'undefined' || !S) return;
  if (S.fleetM8) return;
  S.fleetM8 = 1;
  try { if (typeof fleetInit === 'function') fleetInit(); } catch (e) { }
  toast(T('M8 칙령 — 함대를 5척(기함 + 호위 4척)까지 편성할 수 있습니다', 'M8 decree — fleets may now sail five ships (flagship + four escorts)'), 3400);
  if (typeof fleetDrawHSync === 'function') { try { fleetDrawHSync(); } catch (e) { } }
}
function seaEnterPort(p) {
  if (!p) return;
  if (typeof m6OnArrive === 'function') { try { m6OnArrive(p.id); } catch (e) { } }
  /* M5 — 해적 은신처 : 항차 결산 없이 은신처 장부를 연다 */
  if (p.id === 'cove') {
    p.seen = true;
    if (typeof openCoveSheet === 'function') openCoveSheet();
    else toast(T('해적 은신처 — 아직 열리지 않았습니다', 'Pirate cove — not yet open'));
    return;
  }
  /* M3 — 항차 결산(식량·물·수리비)은 이전 출항항 → 도착항이 다를 때만 */
  const from = SEA.departPort || SEA.lastPort;
  let _vs = null;
  if (typeof voyageSettle === 'function' && from && from !== p.id) _vs = voyageSettle(from, p.id, true);
  /* 2026-12-25(11차) — 입항 수리비 차감을 항구에 들어간 뒤 토스트로 반드시 알린다.
     (예전에는 voyageSettle 의 토스트가 fadeTo→toastClear 와 uiMode 모드 변경에 지워져 보이지 않았다) */
  const _vsToast = () => {
    if (!_vs) return;
    try {
      if (_vs.repair > 0) toast(T('⚓ 입항 정산 — 수리비 -' + _vs.repair + ' G (' + trPortName(_vs.from) + '→' + trPortName(_vs.to) + ' ' + _vs.dist + ' 해리)', '⚓ Port settlement — repair −' + _vs.repair + ' G (' + trPortName(_vs.from) + '→' + trPortName(_vs.to) + ' ' + _vs.dist + ' nm)'), 3000);
      else toast(T('⚓ 입항 정산 — 수리비 없음', '⚓ Port settlement — no repair due'), 2200);
    } catch (e) { }
  };
  SEA.departPort = p.id;
  p.seen = true;
  try { if (window.m9AutoSave) window.m9AutoSave(); } catch (e) { }
  if (typeof m5CrewRestore === 'function') m5CrewRestore();
  /* 2026-12-18 — 튀니스·파마구스타도 1×2 스크롤 맵(M8CITY_DATA)으로 입항한다. 옛 부두 장부 시트는 맵이 없을 때만 */
  if ((p.id === 'tunis' || p.id === 'famagusta') && !(typeof M8CITY_DATA !== 'undefined' && M8CITY_DATA[p.id])) { openIslePortSheet(p); setTimeout(_vsToast, 450); return; }
  if (p.id === 'plymouth') { fadeTo(() => { SCENES.plymouth.enter(); setTimeout(_vsToast, 450); }); return; }
  if (p.id === 'london') { fadeTo(() => { SCENES.port.enter(); setTimeout(_vsToast, 450); }); return; }
  /* 리스본 = 2×2 도시(m8city) — 옛 M3 정지 섬 화면(SCENES.lisbon)으로 보내지 않는다 */
  if (typeof M8CITY_DATA !== 'undefined' && M8CITY_DATA[p.id] && typeof SCENES.m8port !== 'undefined') {
    m8OnArriveFleet(p.id);
    fadeTo(() => { SCENES.m8port.enter({ port: p.id }); setTimeout(_vsToast, 450); });
    return;
  }
  /* M8 — 유럽 19항구 */
  if (typeof M8P !== 'undefined' && M8P[p.id]) {
    m8OnArriveFleet(p.id);
    fadeTo(() => { SCENES.m8port.enter({ port: p.id }); setTimeout(_vsToast, 450); });
    return;
  }
  toast(T(p.name + ' — 아직 입항할 수 없는 항구입니다', p.name + ' — this harbour cannot be entered yet'));
}
/* ---------------- 보급항 시트 — 튀니스 · 파마구스타 ----------------
   전용 항내 아트가 없는 두 항구는 바다 위에서 바로 부두 장부를 연다(입항·보급·교역). */
function openIslePortSheet(p) {
  /* 2026-12-17 M9 — 지역 const M8 이 같은 이름의 전역 const 를 가려 TDZ 예외가 났다(튀니스·파마구스타 입항).
     이 값은 쓰이지 않으므로 선언을 지운다. */
  const cost = 30;
  const pmax = (typeof foodMax === 'function') ? foodMax() : 100;
  const wmax = (typeof waterMax === 'function') ? waterMax() : 100;
  let h = '<div class="trnote">' + T(p.name + ' · ' + p.sub + ' — 부두에 배를 대었습니다.',
    p.en + ' · ' + p.subEn + ' — your ship is made fast at the quay.') + '</div>';
  h += '<div class="trcard">' +
    '<div class="trkv"><span>' + T('식량', 'Food') + '</span><b>' + ((typeof storeNum === 'function') ? storeNum(S.food) : Math.round(S.food || 0)) + ' / ' + Math.round(pmax) + ' · ' + daysTxt(foodDays()) + '</b></div>' +
    '<div class="trkv"><span>' + T('물', 'Water') + '</span><b>' + ((typeof storeNum === 'function') ? storeNum(S.water) : Math.round(S.water || 0)) + ' / ' + Math.round(wmax) + ' · ' + daysTxt(waterDays()) + '</b></div>' +
    '<div class="trkv"><span>' + T('금화', 'Gold') + '</span><b>' + num(S.gold) + ' G</b></div></div>';
  h += '<div class="trnote">' + T('1탭 가득 보급 ' + cost + ' G — 식량과 물을 가득 채우고 선원을 쉬게 합니다.',
    'One-tap resupply ' + cost + ' G — fills stores and water, and rests the crew.') + '</div>';
  openSheet(T(p.name + ' · ' + T('부두', 'Quay'), p.en + ' · Quay'), h, [
    [T('🍗 1탭 가득 보급 (' + cost + ' G)', '🍗 One-tap resupply (' + cost + ' G)'), () => {
      if (S.gold < cost) { toast(T('금화가 모자랍니다', 'Not enough gold')); return; }
      S.gold -= cost;
      S.food = pmax; S.water = wmax;
      if (typeof m5CrewRestore === 'function') m5CrewRestore();
      syncHUD(); closeSheet();
      toast(T('보급을 마쳤습니다 — 식량과 물이 가득 찼습니다', 'Resupplied — stores and water are full'), 2200);
    }, 'primary'],
    [T('교역소', 'Trade house'), () => { closeSheet(); openTradeSheet(p.id, 'buy'); }, 'ghost'],
    [T('출항', 'Set sail'), closeSheet, 'ghost']
  ]);
  if (typeof bgmFor === 'function') bgmFor('m8port');
  if (!S.flags['isle_' + p.id]) { S.flags['isle_' + p.id] = 1; }
}
function seaReturnPort() {
  try { SEA._resumeTarget = null; SEA.via = null; SEA._viaTried = null; } catch (e) { }   /* 1.1.14 — 귀항·패배 귀환은 자동항해 목적지 폐기 */
  if (typeof m5CrewRestore === 'function') m5CrewRestore();
  if (SEA.lastPort === 'plymouth') SCENES.plymouth.enter();
  else if (typeof M8CITY_DATA !== 'undefined' && M8CITY_DATA[SEA.lastPort]) SCENES.m8port.enter({ port: SEA.lastPort });
  else if (typeof M8P !== 'undefined' && M8P[SEA.lastPort]) SCENES.m8port.enter({ port: SEA.lastPort });
  else SCENES.port.enter();
}
function seaNearInfo() {
  /* 가장 가까운 '발견한' 항구와 정박지까지 거리 — 입항 실패 안내용 */
  const sh = SEA.ship; let best = null, bd = 1e18;
  for (const p of SEA.ports) {
    if (!p.seen || p.id === 'cove') continue;
    seaDockPoint(p);
    const d = seaDist(sh.x, sh.y, p.dx, p.dy);
    if (d < bd) { bd = d; best = p; }
  }
  return best ? { p: best, d: bd } : null;
}
function seaDoAct() {
  if (SEA.near) {
    const p = SEA.near;
    SEA.dockLock = null;
    SEA.lastPort = p.id;
    /* 2026-12-21 — 항구 입항(닻 내리기): 가볍고 기분 좋은 [12,18,12] */
    try { if (typeof haptic === 'function') haptic([12, 18, 12]); } catch (e) { }
    seaEnterPort(p);
  } else if (SEA.nearWonder && typeof wonderSeaLand === 'function') {
    /* 1.1.13 — 🧭 상륙 조사 → 유적 맵 진입 */
    try { if (typeof haptic === 'function') haptic([12, 18, 12]); } catch (e) { }
    wonderSeaLand(SEA.nearWonder);
  } else if (SEA.nearRuin && typeof m7FromSea === 'function') {
    m7FromSea();
  } else if (SEA.nearFloat) {
    /* 1.1.29 (#48) — 표류물이 이미 사라졌는데 라벨만 남아 있으면 무반응으로 보였다: 반드시 반응을 준다 */
    const f0 = SEA.nearFloat;
    if (f0 && f0.alive) seaSalvage(f0);
    else { SEA.nearFloat = null; SEA.actKey = null; seaSetActs(); toast(T('표류물이 이미 사라졌습니다 — 주변을 다시 살펴보세요', 'The flotsam has already drifted away — look around again'), 1900); }
  } else {
    /* 2026-12-23 — 항구에서 멀 때 눌러도 아무 반응 없던 것: 현재 거리와 필요 거리를 분명히 알려 준다 */
    const ni = seaNearInfo();
    if (ni) {
      const cur = seaNmBetween(sh.x, sh.y, ni.p.dx != null ? ni.p.dx : ni.p.x, ni.p.dy != null ? ni.p.dy : ni.p.y);
      const need = (SEA_DOCK_RADIUS / 6);   /* 입항 반경 SEA_DOCK_RADIUS px 를 같은 6px/해리 로 환산 */
      const nm = T(ni.p.name, ni.p.en || ni.p.name);
      toast(T('입항할 수 없습니다 — 가장 가까운 ' + nm + ' 정박지까지 ' + cur.toFixed(1) + ' 해리 (입항은 ' + need.toFixed(1) + ' 해리 안). 그곳으로 자동항해를 켜 보세요.',
        'Too far to enter port — the nearest anchorage, ' + nm + ', is ' + cur.toFixed(1) + ' nm away (must be within ' + need.toFixed(1) + ' nm). Try auto-sail to ' + nm + '.'), 3200);
      try { if (SEA.auto) updateAutoBanner(); } catch (e) { }
    } else {
      toast(T('주변에 입항할 수 있는 항구가 없습니다 — 해도를 열어 발견한 항구를 확인하세요', 'No reachable harbour nearby — open the chart to check discovered ports'), 2800);
    }
  }
  try { if (typeof updateAutoBanner === 'function') updateAutoBanner(); } catch (e) { }
}
function seaSetActs() {
  setActs([
    /* 1.1.29 (#48) — 기본 라벨은 「탐색」. 예전에는 아무것도 가까이 없을 때도 「건져 올리기」가 떠서 눌러도 무반응처럼 보였다 */
    { id: 'act', kind: 'act', label: SEA.near ? T('입항', 'Enter port') : (SEA.nearWonder ? T('🧭 상륙 조사', 'Land here') : (SEA.nearRuin ? T('유적 상륙', 'Land') : (SEA.nearFloat ? T('건져 올리기', 'Salvage') : T('탐색', 'Look around')))), icon: 'chest', fn: seaDoAct },
    { id: 'auto', kind: 'act', label: SEA.auto ? T('자동항해 중', 'Auto-sailing') : T('자동항해', 'Auto-sail'), icon: 'compass', on: SEA.auto, brass: true, fn: () => {
        if (SEA.auto) {
          SEA.auto = false; SEA.target = null; NAV.path = null; SEA.via = null; SEA._viaTried = null;
          seaSetActs(); updateAutoBanner();
          toast(T('수동 조타', 'Manual helm'));
        } else {
          openAutoSailSheet();        /* 목적지를 먼저 고른다 */
        }
      } },
    /* 2026-12-19 — 배속(×1/×2/×3) 칩: 옆의 지도·수배서와 같은 양피지(chart) 아이콘을 쓰면 헷갈려 불꽃(fire) 아이콘으로 구분 */
    { id: 'mul', kind: 'chip', label: T('배속', 'Speed') + ' ×' + SEA.mul, icon: 'fire', fn: () => {
        SEA.mul = SEA.mul === 1 ? 2 : SEA.mul === 2 ? 3 : SEA.mul === 3 ? 4 : 1; seaSetActs();
      } },
    { id: 'map', kind: 'chip', label: '지도', icon: 'chart', fn: openSeaMap },
    { id: 'bounty', kind: 'chip', label: T('수배서', 'Wanted'), icon: 'chart', fn: () => { if (typeof openBountyBoard === 'function') openBountyBoard(); } },
  ]);
}
/* ---------------- 자동항해 목적지 선택 시트 ----------------
   발견한 항구(seen)만, 지금 인접한 항구는 제외. 미발견 항구·미탐험 탐색 항목은 넣지 않는다. */
function seaDistLeague(x, y) {
  return seaNmRounded(SEA.ship.x, SEA.ship.y, x, y);
}
/* 2026-12-23 — 항로 기반 거리·예상 일수 단일 계산 (자동항해 시트·세계 해도 목록이 같은 값을 쓴다)
   거리(해리) = A* 실제 항로 길이 ÷ 6px · 예상 일수 = 항로 길이 ÷ SUPPLY_DAY_PX */
const SEA_TRIP_CACHE = {};
function seaNmTxt(n) { return n + T(' 해리', ' nm'); }   /* 2026-12-23 — 단위 통일: KO 해리 / EN nm */
/* 2026-12-24(5차) — 거리 계산 기준 통일:
   · 출발점 = 지금 있는 자리 — 바다면 내 배, 항구·실내면 그 항구의 정박지(seaOrigin).
   · 거리 = 출발점에서 목적지 정박지까지의 직선거리 ÷ 6px = 해리 (seaStraightPx).
   퀘스트 배지·자동항해 시트·세계 해도·보급 경고·교역 항차가 모두 이 한 값을 쓴다.
   (예전에는 A* 해로 길이÷6 이라 43.3 해리(도착 반경)에서도 72·48·51·59 해리로 남아 보였다) */
function seaOrigin() {
  try {
    const m = (typeof S !== 'undefined' && S) ? (S.mode || '') : '';
    if (m && m !== 'sea' && m !== 'battle' && m !== 'title') {
      const pid = (typeof m9PortId === 'function') ? m9PortId() : '';
      const p = SEA.ports.find(q => q.id === pid);
      if (p) { seaDockPoint(p); return { x: p.dx, y: p.dy }; }
    }
    /* 2026-12-25(10차) — 바다에서도 항구 정박 반경 안(출항 직후·입항 직전)이면 그 항구 정박지를 출발점으로 쓴다:
       같은 항구를 두고 293 ↔ 295 해리처럼 거리가 배의 미세한 위치에 따라 흔들리던 것 방지 */
    if (m === 'sea' && SEA.near) { seaDockPoint(SEA.near); if (SEA.near.dx != null && isFinite(SEA.near.dx)) return { x: SEA.near.dx, y: SEA.near.dy }; }
  } catch (e) { }
  return SEA.ship;
}
function seaStraightPx(ax, ay, bx, by) {
  let dx = bx - ax;
  if (dx > SEA.W / 2) dx -= SEA.W; else if (dx < -SEA.W / 2) dx += SEA.W;
  return Math.hypot(dx, by - ay);
}
/* 2026-12-24(7차) — 거리 계산 단일 함수: 6px = 1해리. 목표 배지·자동항해 시트·세계 해도·입항 안내·보급 경고·교역 항차가 모두 이 둘만 쓴다. */
function seaNmBetween(ax, ay, bx, by) { return seaStraightPx(ax, ay, bx, by) / 6; }
function seaNmRounded(ax, ay, bx, by) { return Math.max(0, Math.round(seaNmBetween(ax, ay, bx, by))); }
/* 2026-12-24(8차) — 자동항해·세계 해도 예상 소요 시간: 예전에는 px ÷ 72,000(게임 달력 '하루')을 최소 0.1일로 잘라
   가까운 항구가 전부 「약 0.1일」로 같아 보였다(노광민 님 실기기 스크린샷). 실제 항해 속도(px/실초)로 걸리는 게임 시계
   시간을 계산한다. 바다에서는 1초에 게임 4분이 흐르므로(advanceTime(step*4)) 게임 시간 = px ÷ 평균속도 × 4분. */
function seaNominalV() {
  /* 자동항해는 돛을 끝까지 올리고(sh.sail→1) 항로마다 순풍(1.16)·역풍(0.30)을 오가므로 평균 풍효율 ≈ 0.57 */
  try {
    let v = (48 + 148 * 0.57) * (SEA.speedK || 1);
    if (typeof shipSpeedFactor === 'function') v *= (shipSpeedFactor() || 1);
    if (typeof fleetSpeedMult === 'function') v *= (fleetSpeedMult() || 1);
    if (!(v > 0)) v = 200;
    return v;
  } catch (e) { return 200; }
}
/* 평균 항해 속도(노트) — 나침반 HUD 의 kn 과 같은 환산: kn = px/s ÷ (26 × speedK) */
function seaNominalKn() {
  try {
    const k = 26 * ((isFinite(SEA.speedK) && SEA.speedK) ? SEA.speedK : 1);
    const kn = seaNominalV() / k;
    return (isFinite(kn) && kn > 0.5) ? kn : 5.1;
  } catch (e) { return 5.1; }
}
function seaTripEstimate(p) {
  seaDockPoint(p);
  const o = seaOrigin();
  /* 1.1.29 (#8) — 거리·속도·시간 단일 계산: 시트·세계 해도·목표 배지·보급(seaRouteDays)·경유 판정이 모두 이 함수 하나만 쓴다.
     · 거리 = 출발점(항구면 정박지, 바다면 배)에서 목적지 정박지까지 '자동항해가 실제로 지나는 A* 해로' 길이 ÷ 6px = 해리
     · 속도 = HUD 나침반과 같은 환산의 평균 항해 노트(seaNominalKn — 실제 자동항해 평균 속도와 같다)
     · 예상 시간(시간) = 거리 ÷ 속도 · 예상 일수 = 시간 ÷ 24 (= seaRoutePx ÷ supplyDayPx 와 같은 값)
     (예전에는 직선거리 ÷ 속도를 써서 브리스틀→런던 190해리·1일13시간인데 실제 항로는 450해리·3일16시간이었고,
      배너는 배 위치에서 잰 다른 값을 보여 주었다) */
  const key = p.id + '|' + Math.round(o.x / 12) + ',' + Math.round(o.y / 12) + '|' + ((typeof shipClassNow === 'function') ? shipClassNow() : 'caravel') + '|' + ((S && S.fleetShips) ? S.fleetShips.length : 0);
  if (SEA_TRIP_CACHE[key]) return SEA_TRIP_CACHE[key];
  let px = 0;
  try { px = _seaPathPx(o.x, o.y, p); } catch (e) { px = 0; }
  if (!(px > 0)) px = seaStraightPx(o.x, o.y, p.dx != null ? p.dx : p.x, p.dy != null ? p.dy : p.y);
  const nm = px / 6;
  const kn = seaNominalKn();
  const hours = Math.max(0.05, nm / kn);
  const days = hours / 24;
  const out = { px: Math.round(px), leagues: Math.max(0, Math.round(nm)), days: days, hours: hours, kn: kn, route: true };
  SEA_TRIP_CACHE[key] = out;
  return out;
}
/* 예상 소요 시간 표기 — 1시간 미만은 분, 24시간 미만은 시간, 그 이상은 '약 N일 M시간' */
function seaTripEtaTxt(e) {
  const h = (e && e.hours) || 0;
  if (h < 0.95) {
    let m = Math.max(1, Math.round(h * 60));
    if (m >= 10) m = Math.round(m / 5) * 5;
    if (m >= 60) return T('약 1시간', '~1 h');
    return T('약 ' + m + '분', '~' + m + ' min');
  }
  if (h < 24) return T('약 ' + Math.round(h) + '시간', '~' + Math.round(h) + ' h');
  const d = Math.floor(h / 24), rh = Math.round(h - d * 24);
  if (rh >= 24) return T('약 ' + (d + 1) + '일', '~' + (d + 1) + ' d');
  if (rh < 1) return T('약 ' + d + '일', '~' + d + ' d');
  return T('약 ' + d + '일 ' + rh + '시간', '~' + d + ' d ' + rh + ' h');
}
function seaLegLeagues(pa, pb) {
  /* 항구 → 항구 직선거리(정박지↔정박지) ÷ 6 = 해리 — 교역 항차·해도·자동항해 공용 단일 계산 */
  if (!pa || !pb) return 0;
  seaDockPoint(pa); seaDockPoint(pb);
  const key = 'leg|' + pa.id + '|' + pb.id + '|' + Math.round(pa.dx) + ',' + Math.round(pa.dy) + '|' + Math.round(pb.dx) + ',' + Math.round(pb.dy);
  if (SEA_TRIP_CACHE[key]) return SEA_TRIP_CACHE[key].leagues;
  /* 1.1.29 (#8) — 항구 사이 거리도 같은 A* 해로 길이로 잰다 */
  let pxs = 0; try { pxs = _seaPathPx(pa.dx, pa.dy, pb); } catch (e) { pxs = 0; }
  if (!(pxs > 0)) pxs = seaStraightPx(pa.dx, pa.dy, pb.dx, pb.dy);
  const out = { leagues: Math.max(1, Math.round(pxs / 6)) };
  SEA_TRIP_CACHE[key] = out;
  return out.leagues;
}
/* =========================================================================
   2026-12-24(9차) — 출발 전 「채우고 출항」 1탭 보급
   · 자동항해 목적지를 고를 때: 예상 소요 일수 × 하루 소모량 + 안전 여유분을 계산해
     식량·물이 모자라면 출발 확인 시트를 띄우고, 부족분과 필요 골드(항구 보급 단가 기준)를 보여 준다.
   · 「채우고 출항」 1탭: 골드 차감 → 식량·물 충전 → 곧바로 자동항해 출발(바다면 그 자리, 항구면 출항+자동항해).
   · 안전 여유분: 최소 +1.0일, 도착 뒤에도 보급 경고선(최대량의 20%) 위로 남도록 (예: 캐러벨 6/일 → 3.5일).
   ========================================================================= */
/* 2026-12-25(12차) — 항구 보급 단가(사용자 승인): 식량 3 G · 물 2 G / 1칸 (옛 5 G·4 G 의 절반). 28_ships.js 의
   SUPPLY_FOOD_PRICE/SUPPLY_WATER_PRICE 와 같은 상수 · supplyFillCost 와 같은 계산(supplyPrice)을 쓴다. */
const SEA_RESTOCK_FOOD_G = SUPPLY_FOOD_PRICE, SEA_RESTOCK_WATER_G = SUPPLY_WATER_PRICE;
function seaRestockPrice(f, w) {
  f = Math.max(0, f); w = Math.max(0, w);
  if (f + w < 1) return 0;
  const _hm = (typeof hostessSupplyMul === 'function') ? hostessSupplyMul() : 1;   /* 1.1.29 (#57) — 단골 접객원 항구 보급 5% 할인 */
  return Math.round((f * SEA_RESTOCK_FOOD_G + w * SEA_RESTOCK_WATER_G) * _hm);
}
function seaTripSupplyNeed(tg) {
  const e = seaTripEstimate(tg);
  const fm = (typeof foodMax === 'function') ? foodMax() : 100;
  const wm = (typeof waterMax === 'function') ? waterMax() : 100;
  const fpd = (typeof foodPerDay === 'function') ? foodPerDay() : 6;
  const wpd = (typeof waterPerDay === 'function') ? waterPerDay() : 6;
  const tripDays = Math.max(0.05, e.days || 0.05);
  const marginF = Math.max(1.0, (fm * 0.2 + Math.max(1, fpd * 0.1)) / fpd);
  const marginW = Math.max(1.0, (wm * 0.2 + Math.max(1, wpd * 0.1)) / wpd);
  /* 1.1.29 (#12) — 보급 안내 단일 기준: '필요 식량 136 / 현재 24 / 부족 112'.
     · 필요량 = (예상 항해 일수 + 여유) × 하루 소모  — 적재 한도로 자르지 않는다(부족분이 한눈에 보이도록)
     · 출항 전 예상 소모 = 예상 항해 일수 × 하루 소모, 도착 예상 잔량 = 현재 + 실을 수 있는 양 − 예상 소모 (시트를 연 순간의 확정값) */
  const useF = tripDays * fpd, useW = tripDays * wpd;
  const needF = Math.ceil((tripDays + marginF) * fpd);
  const needW = Math.ceil((tripDays + marginW) * wpd);
  const curF = S.food || 0, curW = S.water || 0;
  const shortF = Math.max(0, needF - curF), shortW = Math.max(0, needW - curW);
  const roomF = Math.max(0, fm - curF), roomW = Math.max(0, wm - curW);
  const buyF = Math.min(shortF, Math.ceil(roomF - 0.001) > 0 ? roomF : 0);
  const buyW = Math.min(shortW, Math.ceil(roomW - 0.001) > 0 ? roomW : 0);
  const arrF = Math.max(0, curF + buyF - useF), arrW = Math.max(0, curW + buyW - useW);
  const overF = Math.max(0, Math.ceil(shortF - roomF - 0.001)), overW = Math.max(0, Math.ceil(shortW - roomW - 0.001));
  return { est: e, tripDays: tripDays, fm: fm, wm: wm, fpd: fpd, wpd: wpd, marginF: marginF, marginW: marginW,
    useF: useF, useW: useW, needF: needF, needW: needW, curF: curF, curW: curW, shortF: shortF, shortW: shortW,
    buyF: Math.floor(buyF), buyW: Math.floor(buyW), arrF: arrF, arrW: arrW, overF: overF, overW: overW,
    cost: seaRestockPrice(Math.floor(buyF), Math.floor(buyW)), short: (shortF + shortW) > 0.001 };
}
/* 보유 골드로 살 수 있는 만큼 — 남은 일수가 적은 쪽부터 목표치까지 채운다 */
function seaAffordableFill(need, gold) {
  let g = Math.floor(gold || 0), buyF = 0, buyW = 0;
  const fDays = need.curF / Math.max(0.01, need.fpd), wDays = need.curW / Math.max(0.01, need.wpd);
  const order = fDays <= wDays ? ['f', 'w'] : ['w', 'f'];
  for (const k of order) {
    const want = k === 'f' ? need.buyF : need.buyW, price = k === 'f' ? SEA_RESTOCK_FOOD_G : SEA_RESTOCK_WATER_G;
    const can = Math.min(want, Math.floor(g / price));
    g -= can * price;
    if (k === 'f') buyF = can; else buyW = can;
  }
  return { buyF: buyF, buyW: buyW, cost: seaRestockPrice(buyF, buyW) };
}
function seaDepartPortId() {
  const m = S.mode || '';
  if (m === 'plymouth' || m.indexOf('ply_') === 0) return 'plymouth';
  try { if ((m === 'm8port' || m === 'm8city' || m.indexOf('m8r_') === 0 || m.indexOf('m8c_') === 0) && typeof m9PortId === 'function') { const id = m9PortId(); if (id) return id; } } catch (e) { }
  if (m === 'lisbon') return 'lisbon';
  try { if (typeof DEPART_PORT !== 'undefined' && DEPART_PORT) return DEPART_PORT; } catch (e) { }
  return 'london';
}
/* 항구에서 목적지를 골랐을 때 — 출항하자마자 그 항구로 자동항해 */
function seaDepartTo(tg) {
  const from = seaDepartPortId();
  toast(T('닻을 올립니다 — 밧줄이 감기는 소리…', 'Weighing anchor — the creak of the cable…'), 1400);
  setTimeout(() => {
    try {
      fadeTo(() => {
        SCENES.sea.enter({ depart: from });
        SEA.launch = 1.8; SEA.ship.v = 90; SEA.ship.a = -Math.PI / 2;
        SEA.immune = performance.now() + 5000;
        for (const p of SEA.pirates) { p.cool = Math.max(p.cool || 0, SEA.immune); if (typeof seaPushPirateOutOfSafe === 'function') seaPushPirateOutOfSafe(p); }
        if (tg) { try { setAutoSail(tg); } catch (e) { } }
        /* 9차 — 항구에서 「채우고 출항」으로 나온 경우, 출항 직후 보급 결과 토스트를 한 번 더 보여 준다 */
        try { if (window.__seaRestockToast) { const m = window.__seaRestockToast; window.__seaRestockToast = null; toast(m, 2800); } } catch (e) { }
      });
    } catch (e) { }
  }, 800);
}
function seaAutoSailGo(tg, quiet) {
  if (!tg) return;
  const nm = tg.en || tg.name || tg.ko || '';
  if (S.mode === 'sea') {
    try { closeSheet(); } catch (e) { }
    setAutoSail(tg);
    try { seaSetActs(); updateAutoBanner(); } catch (e) { }
    if (!quiet) toast(T('🧭 자동항해 — ' + (tg.name || tg.ko) + ' 방향으로 키를 잡습니다', '🧭 Auto-sail — course set for ' + nm), 2400);
  } else {
    try { closeSheet(); } catch (e) { }
    seaDepartTo(tg);
  }
}
/* 자동항해 목적지 선택의 공통 관문 — 보급이 모자라면 「채우고 출항」 출발 확인 시트를 띄운다 */
function seaAutoSailAsk(tg) {
  if (!tg) return;
  let need = null;
  try { need = seaTripSupplyNeed(tg); } catch (e) { need = null; }
  if (!need || !need.short) { seaAutoSailGo(tg); return; }
  seaShowDepartCheck(tg, need);
}
function seaShowDepartCheck(tg, need) {
  if (!tg) return;
  if (!need) need = seaTripSupplyNeed(tg);
  const nm = T(tg.name || tg.ko || '미지항', tg.en || tg.name || tg.ko || 'Unknown port');
  const gold = Math.floor(S.gold || 0);
  const cost = need.cost;
  const canPay = gold >= cost;
  const aff = canPay ? null : seaAffordableFill(need, gold);
  const canPartial = !canPay && aff && (aff.buyF + aff.buyW) > 0;
  const row = (k, v, col) => '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:calc(var(--u)*8);padding:calc(var(--u)*4) 0;border-bottom:calc(var(--u)*1) solid rgba(201,163,83,.18)">' +
    '<span style="color:#b9a97f;font-size:calc(var(--u)*17);white-space:nowrap">' + k + '</span>' +
    '<span style="font-weight:800;color:' + (col || '#ffe6ab') + ';font-size:calc(var(--u)*18);text-align:right">' + v + '</span></div>';
  /* 1.1.29 (#12·#13) — 보급 안내를 한 기준으로: 필요 / 현재 / 부족 + 출항 전 예상 소모 · 도착 예상 잔량(확정값).
     개발자 용어(A* 항로·안전 여유 계산식)는 플레이어 문구로 바꾼다. */
  const tripTxt = need.est.leagues + T(' 해리 · ', ' nm · ') + seaTripEtaTxt(need.est) + T(' (평균 ' + need.est.kn.toFixed(1) + '노트)', ' (avg ' + need.est.kn.toFixed(1) + ' kn)');
  const routeD = need.tripDays;                                  /* 예상 항해 일수 — 거리·속도에서 나온 같은 값 */
  const leftD = seaSupplyLeftDays();
  const directOK = need.overF <= 0 && need.overW <= 0 && need.arrF >= need.fpd * 0.5 && need.arrW >= need.wpd * 0.5;
  let via = null; try { via = directOK ? null : seaViaFor(tg); } catch (e) { via = null; }
  const vnm = via ? T(via.via.name || via.via.ko || '', via.via.en || via.via.name || '') : '';
  const vem = via ? (via.via.en || via.via.name || '') : '';
  const n0 = (v) => ((typeof storeNum === 'function') ? storeNum(v) : Math.round(v));
  const f0 = Math.round(need.curF), w0 = Math.round(need.curW);
  const needLine = (label, needV, curV, shortV, unit) => row(label, T('필요 ' + needV + ' / 현재 ' + curV + ' / 부족 ' + shortV, 'need ' + needV + ' / have ' + curV + ' / short ' + shortV), shortV > 0 ? '#ffb07a' : '#8ee39a');
  let html =
    '<div style="font-size:calc(var(--u)*16);color:#d8c8a4;line-height:1.45;margin-bottom:calc(var(--u)*6)">' +
      T('「' + nm + '」까지 ' + need.est.leagues + ' 해리 — 식량·물이 예상 항해에 모자랍니다.', need.est.leagues + ' nm to ' + nm + ' — you do not have enough stores for the voyage.') + '</div>' +
    row(T('예상 항해', 'Estimated voyage'), tripTxt) +
    needLine(T('식량', 'Food'), need.needF, f0, Math.ceil(need.shortF), '') +
    needLine(T('물', 'Water'), need.needW, w0, Math.ceil(need.shortW), '') +
    row(T('출항 전 예상 소모', 'Expected use at sea'), T('식량 ' + Math.round(need.useF) + ' · 물 ' + Math.round(need.useW), 'food ' + Math.round(need.useF) + ' · water ' + Math.round(need.useW)), '#ffe6ab') +
    row(T('보급 후 도착 예상 잔량', 'Expected on arrival'), T('식량 ' + Math.round(need.curF + need.buyF - need.useF) + ' · 물 ' + Math.round(need.curW + need.buyW - need.useW), 'food ' + Math.round(need.curF + need.buyF - need.useF) + ' · water ' + Math.round(need.curW + need.buyW - need.useW)), (need.curF + need.buyF - need.useF) >= 0 ? '#ffe6ab' : '#ff9d7a') +
    row(T('채울 수 있는 양', 'Can load now'), T('식량 +' + need.buyF + ' · 물 +' + need.buyW, 'food +' + need.buyF + ' · water +' + need.buyW), '#ffd980') +
    row(T('보급 비용', 'Resupply cost'), num(cost) + ' G ' + T('(식량 3 G · 물 2 G / 1칸)', '(food 3 G · water 2 G each)'), '#ffe6ab') +
    row(T('보유 금화', 'Gold on hand'), num(gold) + ' G', canPay ? '#8ee39a' : '#ff9d7a') +
    ((need.overF > 0 || need.overW > 0)
      ? '<div style="font-size:calc(var(--u)*15.5);color:#ff9d7a;font-weight:700;line-height:1.45;margin-top:calc(var(--u)*5)">⚠ ' + T('이 배의 최대 적재(식량 ' + Math.round(need.fm) + ' · 물 ' + Math.round(need.wm) + ')보다 필요량이 많습니다 — 가득 채워도 모자라니 경유 보급이 필요합니다.', 'The voyage needs more than this ship can carry (food ' + Math.round(need.fm) + ' · water ' + Math.round(need.wm) + ') — a via port is needed.') + '</div>'
      : '') +
    (directOK ? '' : (via
      ? '<div style="font-size:calc(var(--u)*15.5);color:#ffe6ab;line-height:1.45;margin-top:calc(var(--u)*5)">🔁 ' + (via.days2 > Math.max(1, Math.min(need.fm / Math.max(0.01, need.fpd), need.wm / Math.max(0.01, need.wpd)) - 1.5)
          ? T('우선 보급: <b>' + vnm + '</b> — 지금 남은 물자로 닿습니다(항해 ' + via.days1.toFixed(1) + '일). 거기서 가득 채운 뒤 「' + nm + '」를 향해 출항하고, 항해 중 모자라면 그때 다시 보급항을 찾습니다.', 'First: <b>' + vnm + '</b> — reachable on what you carry (' + via.days1.toFixed(1) + ' d). Fill up there and sail on for ' + nm + '; if stores run short again, another supply port is sought.')
          : T('경유 보급항: <b>' + vnm + '</b> — 지금 남은 물자로 닿습니다(항해 ' + via.days1.toFixed(1) + '일). 그곳에서 가득 채우면 「' + nm + '」까지 한 번에 닿습니다.', 'Via port: <b>' + vnm + '</b> — reachable on what you carry (' + via.days1.toFixed(1) + ' d). Filled up there, she reaches ' + nm + ' in one run.')) + '</div>'
      : '<div style="font-size:calc(var(--u)*15.5);color:#ff9d7a;font-weight:700;line-height:1.45;margin-top:calc(var(--u)*5)">⛔ ' + T('현재 남은 물자로 닿을 수 있는 보급항이 없습니다 — 그대로 출항하면 고갈 위험이 큽니다.', 'No supply port is reachable on the stores you have now — sailing on risks running dry.') + '</div>')) +
    '<div style="font-size:calc(var(--u)*14.5);color:#a99a76;line-height:1.4;margin-top:calc(var(--u)*5)">' +
      T('도착한 뒤에도 먹을 것이 남도록 식량 ' + need.marginF.toFixed(1) + '일 · 물 ' + need.marginW.toFixed(1) + '일 분을 더 얹어 계산했습니다. 「채우고 출항」을 누르면 필요한 양을 채우고 곧바로 자동항해를 시작합니다.',
        'The figures add ' + need.marginF.toFixed(1) + ' days of food and ' + need.marginW.toFixed(1) + ' days of water so you still have some on arrival. “Restock & Sail” fills to that and sets sail at once.') + '</div>';
  if (!canPay) {
    html += canPartial
      ? '<div style="color:#ffb07a;font-weight:700;font-size:calc(var(--u)*16);line-height:1.4;margin-top:calc(var(--u)*6)">⚠ ' + T('금화가 부족합니다 — ' + num(cost) + ' G 필요, 보유 ' + num(gold) + ' G. 가능한 만큼(식량 +' + aff.buyF + ' · 물 +' + aff.buyW + ')만 채우고 출항합니다.',
          'Not enough gold — ' + num(cost) + ' G needed, ' + num(gold) + ' G on hand. Only food +' + aff.buyF + ' · water +' + aff.buyW + ' can be bought; restock that much and sail.') + '</div>'
      : '<div style="color:#ff9d7a;font-weight:700;font-size:calc(var(--u)*16);line-height:1.4;margin-top:calc(var(--u)*6)">⚠ ' + T('금화가 부족해 보급할 수 없습니다 — ' + num(cost) + ' G 필요 (보유 ' + num(gold) + ' G).',
          'Not enough gold to resupply — ' + num(cost) + ' G needed (' + num(gold) + ' G on hand).') + '</div>';
  }
  const btns = [];
  /* 2026-12-25(10차) — 시트에 보여 준 금액(need 스냅샷)으로 그대로 결제한다(배가 조금 움직여 재계산되며 140→145 G 로 바뀌던 것) */
  const _needShown = Object.assign({}, need);
  if (canPay) btns.push([T('🍗 채우고 출항 (' + num(cost) + ' G)', '🍗 Restock & Sail (' + num(cost) + ' G)'), () => seaRestockAndSail(tg, _needShown), 'primary']);
  else if (canPartial) btns.push([T('🍗 가능한 만큼 채우고 출항 (' + num(aff.cost) + ' G)', '🍗 Restock what you can & Sail (' + num(aff.cost) + ' G)'), () => seaRestockAndSail(tg, Object.assign({}, need, { buyF: aff.buyF, buyW: aff.buyW, cost: aff.cost })), 'primary']);
  if (!directOK && via) btns.push([T('🔁 ' + vnm + ' 경유하기 (보급 후 계속)', '🔁 Via ' + vem + ' (resupply, then on)'), () => { try { closeSheet(); } catch (e) { } seaSetVia(tg, via.via); }, (canPay || canPartial) ? 'ghost' : 'primary']);
  btns.push([T('그대로 출항', 'Sail as we are'), () => seaAutoSailGo(tg), (canPay || canPartial) ? 'ghost' : 'primary']);
  btns.push([T('닫기', 'Close'), closeSheet, 'ghost']);
  openSheet(T('출발 전 보급 확인', 'Stores before sailing'), html, btns);
}
function seaRestockAndSail(tg, needShown) {
  let need = needShown || null; if (!need) { try { need = seaTripSupplyNeed(tg); } catch (e) { need = null; } }
  if (!need) { seaAutoSailGo(tg); return false; }
  let buyF = need.buyF, buyW = need.buyW, cost = need.cost;
  const gold = Math.floor(S.gold || 0);
  if (gold < cost) { const aff = seaAffordableFill(need, gold); buyF = aff.buyF; buyW = aff.buyW; cost = aff.cost; }
  if (buyF + buyW <= 0 || cost <= 0) { toast(T('금화가 부족해 보급할 수 없습니다', 'Not enough gold to resupply')); return false; }
  if (S.gold < cost) { toast(T('금화가 부족해 보급할 수 없습니다', 'Not enough gold to resupply')); return false; }
  S.gold -= cost;
  S.food = Math.min(need.fm, Math.max(S.food || 0, (S.food || 0) + buyF));
  S.water = Math.min(need.wm, Math.max(S.water || 0, (S.water || 0) + buyW));
  try { if (typeof goldWhy === 'function') goldWhy('보급', 'resupply'); } catch (e) { }
  try { syncHUD(); } catch (e) { }
  SEA.lastRestock = { gold: cost, food: buyF, water: buyW, target: tg && (tg.id || tg.ko), goldLeft: S.gold };
  try { closeSheet(); } catch (e) { }
  seaAutoSailGo(tg, true);
  const nm = T(tg.name || tg.ko || '미지항', tg.en || tg.name || tg.ko || 'Unknown port');
  const rmsg = T('🍗 채우고 출항 — −' + num(cost) + ' G · 식량 +' + buyF + ' · 물 +' + buyW + ' · 🧭 ' + nm + ' 방향 자동항해 (' + daysTxt(foodDays()) + ' / ' + daysTxt(waterDays()) + ')',
    '🍗 Restocked & sailing — −' + num(cost) + ' G · food +' + buyF + ' · water +' + buyW + ' · 🧭 course set for ' + nm + ' (' + daysTxt(foodDays()) + ' / ' + daysTxt(waterDays()) + ')');
  if (S.mode === 'sea') toast(rmsg, 2800);
  else { try { window.__seaRestockToast = rmsg; } catch (e) { } }
  return true;
}
/* =========================================================================
   1.0.8 — 자동항해 목적지 시트 개편
   · 최상단 고정: 🎯 현재 퀘스트 목표 항구 카드 (1탭 출항 · 거리/소요일 · 식량·물 OK/부족)
   · 해역 필터 칩 1줄 가로 스크롤: 전체 / 유럽 / 지중해 / 아프리카 / 인도 / 동아시아 / 아메리카 / 보급
   · 항구 카드는 한 줄 컴팩트: 항구명 · 거리/소요일 · 식량·물 OK/부족 · 🌙 암시장 / 특산 / 보급 / 현재 위치 배지
   ========================================================================= */
const AS_REGIONS = [
  { id: 'all', ko: '전체', en: 'All' },
  { id: 'europe', ko: '유럽', en: 'Europe', regs: ['north', 'iberia'] },
  { id: 'med', ko: '지중해', en: 'Med', regs: ['med', 'ottoman'], extra: ['kaffa'] },
  { id: 'africa', ko: '아프리카', en: 'Africa', regs: ['africa', 'atlantic'], skip: ['kaffa'] },
  { id: 'india', ko: '인도', en: 'India', regs: ['india_sea'] },
  { id: 'east_asia', ko: '동아시아', en: 'East Asia', regs: ['east_asia'] },
  { id: 'america', ko: '아메리카', en: 'Americas', regs: ['north_america', 'caribbean'] },
  { id: 'supply', ko: '보급', en: 'Supply', supply: true }
];
let AS_REGION = 'all';
function asPortInRegion(p, rid) {
  if (rid === 'all') return true;
  const R = AS_REGIONS.find(r => r.id === rid); if (!R) return false;
  if (R.supply) return p.tier === 'supply';
  const hit = !!(R.regs && R.regs.indexOf(p.region) >= 0 && !(R.skip && R.skip.indexOf(p.id) >= 0));
  return hit || !!(R.extra && R.extra.indexOf(p.id) >= 0);
}
function asPortTags(p, here) {
  let h = '';
  if (p.id !== here) {
    try { if (typeof BM_CITIES !== 'undefined' && BM_CITIES[p.id]) h += '<span class="as-tag bm">' + T('🌙 암시장', '🌙 Black market') + '</span>'; } catch (e) { }
  }
  if (p.tier === 'supply') h += '<span class="as-tag sup">' + T('⚓ 보급항', '⚓ Supply port') + '</span>';
  if (p.id !== here) {
    try {
      const tp = (typeof TR_PORTS !== 'undefined' && TR_PORTS[p.id]);
      if (tp && tp.spec && tp.spec.length) {
        const gs = tp.spec.slice(0, 2).map(id => { const g = trGood(id); return g ? (LANG === 'en' ? g.en : g.ko) : ''; }).filter(Boolean);
        if (gs.length) h += '<span class="as-tag sp">' + T('특산 ', 'Local ') + gs.join('·') + '</span>';
      }
    } catch (e) { }
  }
  if (here && p.id === here) h += '<span class="as-tag here">' + T('📍 현재 위치', '📍 You are here') + '</span>';
  if (SEA.auto && SEA.target && SEA.target.id === p.id) h += '<span class="as-tag sail">' + T('🧭 자동항해 중', '🧭 Now sailing') + '</span>';
  return h;
}
function asSupplyBadge(tg) {
  let short = false;
  try { short = !!seaTripSupplyNeed(tg).short; } catch (e) { }
  return short ? '<span class="as-badge low">' + T('식량·물 부족', 'Stores low') + '</span>'
               : '<span class="as-badge ok">' + T('식량·물 OK', 'Stores OK') + '</span>';
}
function asCompactCard(p, here, defer) {
  const isHere = !!(here && p.id === here);
  const sailing = !!(SEA.auto && SEA.target && SEA.target.id === p.id);
  /* 2027-01-01 — 성능: 62항구 해로 A*(항구마다 10~30ms, 폰에선 더 느림)를 시트 여는 순간 전부 돌면
     몇 초 멈춰 터치가 먹힌 것처럼 보인다. defer 면 거리·보급 배지를 빈칸으로 먼저 그리고,
     asFillCardsAsync() 가 시트가 뜬 뒤 조금씩 채운다. */
  if (defer) {
    return '<button type="button" class="as-card' + (isHere ? ' here' : '') + (sailing ? ' sail' : '') + '" data-asp="' + p.id + '">' +
      '<span class="as-cl"><span class="as-c1"><span class="as-nm">' + T(p.name, p.en || p.name) + '</span>' +
      '<span class="as-sub">' + T(p.sub || '', p.subEn || p.sub || '') + '</span></span>' +
      '<span class="as-tags">' + asPortTags(p, here) + '</span></span>' +
      '<span class="as-cr"><span class="as-dist">' + (isHere ? T('지금 있는 자리', 'You are here') : '…') + '</span><span class="as-badge ph" data-asbadge="1"></span></span></button>';
  }
  const e = seaTripEstimate(p);
  return '<button type="button" class="as-card' + (isHere ? ' here' : '') + (sailing ? ' sail' : '') + '" data-asp="' + p.id + '">' +
    '<span class="as-cl"><span class="as-c1"><span class="as-nm">' + T(p.name, p.en || p.name) + '</span>' +
    '<span class="as-sub">' + T(p.sub || '', p.subEn || p.sub || '') + '</span></span>' +
    '<span class="as-tags">' + asPortTags(p, here) + '</span></span>' +
    '<span class="as-cr"><span class="as-dist">' + (isHere ? T('지금 있는 자리', 'You are here') : (seaNmTxt(e.leagues) + ' · ' + seaTripEtaTxt(e))) + '</span>' + asSupplyBadge(p) + '</span></button>';
}
function asQuestCard(questP, defer) {
  const sailing = !!(SEA.auto && SEA.target && SEA.target.id === questP.id);
  if (defer) {
    return '<button type="button" class="as-quest" data-asp="' + questP.id + '">' +
      '<span class="asq-top"><span class="asq-k">🎯 ' + T('현재 퀘스트 목표 항구', 'Current quest target port') + '</span>' +
      '<span class="as-tag q" style="flex:0 0 auto">' + T('🏷 퀘스트', '🏷 Quest') + '</span>' +
      '<span class="asq-go">' + (sailing ? T('🧭 자동항해 중', '🧭 Sailing') : T('1탭 출항 ▶', 'Sail in 1 tap ▶')) + '</span></span>' +
      '<span class="asq-mid"><span class="asq-nl"><span class="asq-nm">' + T(questP.name, questP.en || questP.name) + '</span>' +
      '<span class="asq-sub">' + T(questP.sub || '', questP.subEn || questP.sub || '') + '</span></span>' +
      '<span class="asq-dist">…</span></span>' +
      '<span class="asq-bot"><span class="as-badge ph" data-asbadge="1"></span>' +
      '<span class="asq-note"></span>' +
      '</span></button>';
  }
  const e = seaTripEstimate(questP);
  const short = (() => { try { return !!seaTripSupplyNeed(questP).short; } catch (e2) { return false; } })();
  return '<button type="button" class="as-quest" data-asp="' + questP.id + '">' +
    '<span class="asq-top"><span class="asq-k">🎯 ' + T('현재 퀘스트 목표 항구', 'Current quest target port') + '</span>' +
    '<span class="as-tag q" style="flex:0 0 auto">' + T('🏷 퀘스트', '🏷 Quest') + '</span>' +
    '<span class="asq-go">' + (sailing ? T('🧭 자동항해 중', '🧭 Sailing') : T('1탭 출항 ▶', 'Sail in 1 tap ▶')) + '</span></span>' +
    '<span class="asq-mid"><span class="asq-nl"><span class="asq-nm">' + T(questP.name, questP.en || questP.name) + '</span>' +
    '<span class="asq-sub">' + T(questP.sub || '', questP.subEn || questP.sub || '') + '</span></span>' +
    '<span class="asq-dist">' + seaNmTxt(e.leagues) + ' · ' + seaTripEtaTxt(e) + '</span></span>' +
    '<span class="asq-bot">' + asSupplyBadge(questP) +
    '<span class="asq-note">' + (short ? T('누르면 「채우고 출항」 확인', 'Tap to restock & sail') : T('눌러서 바로 출항합니다', 'Tap to set sail at once')) + '</span>' +
    '</span></button>';
}
/* 목적지 카드 한 장의 거리·보급 배지를 계산해 채운다 */
function asFillCard(card) {
  try {
    const id = card.getAttribute('data-asp'); if (!id) return;
    const tg = (id === 'serpent' && typeof M7_RUIN !== 'undefined') ? M7_RUIN : SEA.ports.find(q => q.id === id);
    if (!tg) return;
    const here = card.classList.contains('here');
    const e = seaTripEstimate(tg);
    const dEl = card.querySelector('.as-dist, .asq-dist');
    if (dEl && !here) dEl.textContent = seaNmTxt(e.leagues) + ' · ' + seaTripEtaTxt(e);
    const bEl = card.querySelector('[data-asbadge]');
    let short = false; try { short = !!seaTripSupplyNeed(tg).short; } catch (e2) { }
    if (bEl) {
      const sp = document.createElement('span');
      sp.className = 'as-badge ' + (short ? 'low' : 'ok');
      sp.textContent = short ? T('식량·물 부족', 'Stores low') : T('식량·물 OK', 'Stores OK');
      bEl.replaceWith(sp);
    }
    const nEl = card.querySelector('.asq-note');
    if (nEl) nEl.textContent = short ? T('누르면 「채우고 출항」 확인', 'Tap to restock & sail') : T('눌러서 바로 출항합니다', 'Tap to set sail at once');
  } catch (e) { }
}
/* 카드들을 한 프레임에 몇 장씩만 계산해 채운다(시트는 이미 떠 있으므로 바로 터치 가능) */
function asFillCardsAsync(mb) {
  if (!mb) return;
  const cards = Array.from(mb.querySelectorAll('[data-asp]'));
  let i = 0;
  const step = () => {
    const t0 = performance.now();
    while (i < cards.length) {
      if (!cards[i].isConnected) return;               /* 시트가 다른 내용으로 바뀌었으면 중단 */
      asFillCard(cards[i++]);
      if (performance.now() - t0 > 7) break;
    }
    if (i < cards.length) setTimeout(step, 0);
  };
  setTimeout(step, 0);
}
function openAutoSailSheet() {
  /* 2026-12-23(4차) — 해전 중에는 자동항해 창을 열 수 없다 */
  if (S.mode === 'battle' || S.mode === 'title') { toast(T('해전 중에는 자동항해를 열 수 없습니다', 'No auto-sail during a battle'), 2000); return; }
  try { if (typeof m7SyncSeen === 'function') m7SyncSeen(); } catch (e) { }
  if (!AS_REGIONS.some(r => r.id === AS_REGION)) AS_REGION = 'all';
  const here = (S.mode === 'sea') ? (SEA.near ? SEA.near.id : null) : (((typeof m9PortId === 'function') ? m9PortId() : '') || null);
  /* 퀘스트 목표 항구 — 발견 여부와 상관없이 최상단 고정 카드 (1탭 출항) */
  let questP = null;
  try {
    const q = (typeof m9QuestTarget === 'function') ? m9QuestTarget() : null;
    if (q && (q.kind === 'city' || q.kind === 'room') && q.city !== here) questP = SEA.ports.find(x => x.id === q.city) || null;
  } catch (e) { }
  const ruinOn = (typeof M7_RUIN !== 'undefined' && M7_RUIN.seen);
  /* 목록: 발견한 항구 + 현재 위치 항구(있으면) — 퀘스트 카드와 같은 항구는 목록에서 뺀다 */
  const pool = SEA.ports.filter(p => p.seen && (!questP || p.id !== questP.id));
  const cntOf = rid => pool.filter(p => asPortInRegion(p, rid)).length;
  let h = '';
  if (questP) h += asQuestCard(questP, true);
  /* 해역 필터 칩 — 1줄 가로 스크롤 (줄바꿈 금지) */
  h += '<div class="as-chips" id="asChips">';
  for (const R of AS_REGIONS) {
    h += '<button type="button" class="as-chip' + (AS_REGION === R.id ? ' on' : '') + '" data-asreg="' + R.id + '">' + T(R.ko, R.en) + ' <i>' + cntOf(R.id) + '</i></button>';
  }
  h += '</div>';
  h += '<div class="as-head-note">' +
    T('발견한 항구를 누르면 자동항해가 시작됩니다 · 식량·물이 모자라면 「채우고 출항」을 먼저 확인합니다.',
      'Tap a discovered harbour to set sail · if stores are short you will see the “Restock & Sail” check first.') +
    (S.mode !== 'sea' ? T(' 지금은 항구 — 고르면 출항과 함께 그 항구로 자동항해합니다.', ' In port — pick a harbour and sail out straight to her.') : '') +
    '</div>';
  /* 필터된 항구 — 현재 위치 → 자동항해 중 → 가까운 순 (정렬은 비용 없는 직선거리 기준) */
  let rows = pool.filter(p => asPortInRegion(p, AS_REGION));
  /* 정렬용 기준점 — seaOrigin()/seaDockPoint() 는 처음 부를 때 육지·도달 격자 계산으로 몇 초가 걸리므로
     여기서는 좌표만 바로 읽는다(실제 거리·일수는 카드가 뜬 뒤 asFillCardsAsync 가 채운다). */
  let _ox = SEA.ship.x, _oy = SEA.ship.y;
  if (S.mode !== 'sea') {
    const _hp = SEA.ports.find(q => q.id === (here || SEA.lastPort || 'london'));
    if (_hp) { _ox = _hp.dx != null ? _hp.dx : _hp.x; _oy = _hp.dy != null ? _hp.dy : _hp.y; }
  }
  const dOf = p => seaDist(_ox, _oy, p.dx != null ? p.dx : p.x, p.dy != null ? p.dy : p.y + 120);
  rows.sort((a, b) => {
    if (a.id === here) return -1; if (b.id === here) return 1;
    const aS = (SEA.auto && SEA.target && SEA.target.id === a.id) ? 0 : 1, bS = (SEA.auto && SEA.target && SEA.target.id === b.id) ? 0 : 1;
    if (aS !== bS) return aS - bS;
    return dOf(a) - dOf(b);
  });
  let cards = rows.map(p => asCompactCard(p, here, true)).join('');
  if (ruinOn && (AS_REGION === 'all' || AS_REGION === 'med')) {
    const sailing = SEA.auto && SEA.target === M7_RUIN;
    cards += '<button type="button" class="as-card' + (sailing ? ' sail' : '') + '" data-asp="serpent">' +
      '<span class="as-cl"><span class="as-c1"><span class="as-nm">' + T(M7_RUIN.ko, M7_RUIN.en) + '</span>' +
      '<span class="as-sub">' + T(M7_RUIN.subKo + ' · 유적', M7_RUIN.subEn + ' · ruin') + '</span></span>' +
      '<span class="as-tags"><span class="as-tag">' + T('🏛 유적', '🏛 Ruin') + '</span>' + (sailing ? '<span class="as-tag sail">' + T('🧭 자동항해 중', '🧭 Now sailing') + '</span>' : '') + '</span></span>' +
      '<span class="as-cr"><span class="as-dist">…</span><span class="as-badge ph" data-asbadge="1"></span></span></button>';
  }
  const body = cards ? '<div class="as-list">' + cards + '</div>'
    : '<div class="as-empty">' + T('이 해역에는 발견한 항구가 없습니다. 다른 해역을 골라 보세요.', 'No discovered harbours in this water. Pick another region.') + '</div>';
  openSheet(T('자동항해 · 목적지', 'Auto-sail · Destination'), h + body,
    [[T('닫기', 'Close'), closeSheet, 'ghost']]);
  const mb = document.querySelector('#modalBody');
  if (mb) {
    mb.classList.add('up-sheet');
    const bar = mb.querySelector('#asChips'), on = bar && bar.querySelector('.as-chip.on');
    if (bar && on) { try { bar.scrollLeft = Math.max(0, on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2); } catch (e) { } }
    mb.querySelectorAll('[data-asreg]').forEach(b => {
      b.onclick = () => { AS_REGION = b.getAttribute('data-asreg'); openAutoSailSheet(); };
    });
    mb.querySelectorAll('[data-asp]').forEach(el => {
      el.onclick = () => {
        const id = el.getAttribute('data-asp');
        const tg = (id === 'serpent' && typeof M7_RUIN !== 'undefined') ? M7_RUIN : SEA.ports.find(p => p.id === id);
        if (!tg) return;
        if (id === here) { toast(T('지금 이 항구에 있습니다 — 다른 목적지를 고르세요', 'You are already at this harbour — pick another destination'), 1800); return; }
        if (!tg.seen) { tg.seen = true; }   /* 퀘스트 목적지로 골랐으면 항구를 연다(입항·도착 판정이 발견 항구만 보므로) */
        seaAutoSailAsk(tg);                 /* 9차 — 보급이 모자라면 출발 확인 시트(「채우고 출항」)를 거친다 */
      };
    });
    asFillCardsAsync(mb);
  }
}
let CHART = { sel: null, cv: null, region: 'all', lastLabels: [], lastDots: 0, lastOverlaps: 0, lastRegionRects: [], lastButtons: [], lastWonders: [], lastFlags: [] };
/* 2026-12-20 최종 시안 — 세계 해도: 위쪽 깨끗한 지도(전체=점+8권역 이름 / 권역 확대=내 배+권역 항구 점·이름)
   + 권역 칩 1탭 전환 + 아래쪽 2열 큰 항구 버튼 1탭 자동항해 출발 */
const CHART_REGIONS = [
  { id: 'all', ko: '전체', en: 'All' },
  { id: 'europe', ko: '유럽', en: 'Europe', regs: ['north', 'iberia'] },
  { id: 'med', ko: '지중해', en: 'Med', regs: ['med', 'ottoman'], extra: ['kaffa'] },
  { id: 'africa', ko: '아프리카', en: 'Africa', regs: ['africa', 'atlantic'], skip: ['kaffa'] },
  { id: 'india', ko: '인도', en: 'India', regs: ['india_sea'] },
  { id: 'east_asia', ko: '동아시아', en: 'East Asia', regs: ['east_asia'] },
  { id: 'north_america', ko: '북미', en: 'N. America', regs: ['north_america'] },
  { id: 'caribbean', ko: '카리브', en: 'Caribbean', regs: ['caribbean'] },
  { id: 'polar', ko: '극지', en: 'Polar', ids: ['antarctica'] }
];
function chartRegionPorts(rid) {
  if (rid === 'all') return SEA.ports.slice();
  const R = CHART_REGIONS.find(r => r.id === rid); if (!R) return [];
  if (R.ids) return SEA.ports.filter(p => R.ids.indexOf(p.id) >= 0);
  return SEA.ports.filter(p => (R.regs.indexOf(p.region) >= 0 && !(R.skip && R.skip.indexOf(p.id) >= 0)) || (R.extra && R.extra.indexOf(p.id) >= 0));
}
function chartRegionOfPort(port) {
  const p = typeof port === 'string' ? SEA.ports.find(x => x.id === port) : port; if (!p) return 'all';
  for (const R of CHART_REGIONS) { if (R.id === 'all') continue; if (chartRegionPorts(R.id).some(q => q.id === p.id)) return R.id; }
  return 'all';
}
function chartShipRegion() {
  let best = null, bd = 1e18;
  const you = (typeof chartYouPos === 'function') ? chartYouPos() : SEA.ship;   /* 1.1.29 (#21) — 항구·실내면 지금 있는 항구 좌표로 권역을 정한다 */
  for (const p of SEA.ports) { if (p.id === 'cove') continue; const d = seaDist(p.x, p.y, you.x, you.y); if (d < bd) { bd = d; best = p; } }
  return best ? chartRegionOfPort(best) : 'all';
}
/* 2026-12-22 — 세계 해도 "현재 위치" 마커: 항구/실내에 있으면 지금 있는 항구의 좌표에 찍는다 (바다에서는 배 위치) */
function chartYouPos() {
  try {
    const m = (typeof S !== 'undefined' && S) ? (S.mode || '') : '';
    if (m === 'port' || m === 'plymouth' || m === 'm8city' || m === 'm8port' || m === 'lisbon' || (typeof isIndoorMode === 'function' && isIndoorMode())) {
      const pid = (typeof m9PortId === 'function') ? m9PortId() : '';
      const p = SEA.ports.find(q => q.id === pid);
      if (p) { try { seaDockPoint(p); } catch (e) { } return { x: p.dx != null ? p.dx : p.x, y: p.dy != null ? p.dy : p.y, a: -Math.PI / 2 }; }
    }
  } catch (e) { }
  return SEA.ship;
}
function openSeaMap() {
  openSheet(T('세계 해도 · 크라운 & 컴퍼스', 'World Chart · Crown & Compass'), '<div id="seaMapHost"></div>',
    [['닫기', closeSheet, 'ghost']]);
  mountWorldChart(document.getElementById('seaMapHost'));
}
function chartView() {
  const c = CHART.cv, W = c.width, H = c.height;
  const sc0 = Math.min((W - 28) / SEA.W, (H - 28) / SEA.H);
  const ox0 = (W - SEA.W * sc0) / 2, oy0 = (H - SEA.H * sc0) / 2;
  const V = { W: W, H: H, sc0: sc0, ox0: ox0, oy0: oy0, mw: SEA.W * sc0, mh: SEA.H * sc0, k: 1, cx: W / 2, cy: H / 2, all: true, rid: CHART.region,
    X: (wx) => ox0 + wx * sc0, Y: (wy) => oy0 + wy * sc0 };
  if (CHART.region === 'all') return V;
  const ports = chartRegionPorts(CHART.region);
  let fx0 = 1e9, fy0 = 1e9, fx1 = -1e9, fy1 = -1e9;
  for (const p of ports) {
    const fx = ox0 + p.x * sc0, fy = oy0 + p.y * sc0;
    fx0 = Math.min(fx0, fx); fx1 = Math.max(fx1, fx); fy0 = Math.min(fy0, fy); fy1 = Math.max(fy1, fy);
  }
  if (!isFinite(fx0)) return V;
  const bw = Math.max(14, fx1 - fx0), bh = Math.max(14, fy1 - fy0);
  let k = Math.min((W - 112) / bw, (H - 70) / bh);
  k = Math.max(1, Math.min(k, 9));
  V.all = false; V.k = k; V.cx = (fx0 + fx1) / 2; V.cy = (fy0 + fy1) / 2; V.ports = ports;
  /* 화면이 지도 바깥으로 크게 벗어나지 않게 */
  const halfW = W / (2 * k), halfH = H / (2 * k);
  const mx0 = ox0, mx1 = ox0 + V.mw, my0 = oy0, my1 = oy0 + V.mh;
  V.cx = (V.mw <= 2 * halfW) ? (mx0 + mx1) / 2 : Math.min(mx1 - halfW, Math.max(mx0 + halfW, V.cx));
  V.cy = (V.mh <= 2 * halfH) ? (my0 + my1) / 2 : Math.min(my1 - halfH, Math.max(my0 + halfH, V.cy));
  V.X = (wx) => ((ox0 + wx * sc0) - V.cx) * V.k + W / 2;
  V.Y = (wy) => ((oy0 + wy * sc0) - V.cy) * V.k + H / 2;
  return V;
}
function chartChipsHTML() {
  const _cs = 'padding:calc(var(--u)*4) calc(var(--u)*9);border-radius:calc(var(--u)*13);border:calc(var(--u)*1.2) solid rgba(201,163,83,.6);font-family:Hahmlet,serif;font-weight:700;font-size:calc(var(--u)*14);cursor:pointer;white-space:nowrap';
  let h = '';
  for (const R of CHART_REGIONS) {
    const on = CHART.region === R.id;
    h += '<button type="button" data-chreg="' + R.id + '" style="' + _cs + ';background:' + (on ? '#c9a353' : 'rgba(20,18,12,.55)') + ';color:' + (on ? '#1a1206' : '#ffe6ab') + ';border-color:' + (on ? '#f0d48a' : 'rgba(201,163,83,.6)') + '">' + T(R.ko, R.en) + '</button>';
  }
  return h;
}
function chartChipsSync() {
  const bar = document.getElementById('chartChips'); if (!bar) return;
  bar.querySelectorAll('[data-chreg]').forEach(b => {
    const on = b.getAttribute('data-chreg') === CHART.region;
    b.style.background = on ? '#c9a353' : 'rgba(20,18,12,.55)';
    b.style.color = on ? '#1a1206' : '#ffe6ab';
    b.style.borderColor = on ? '#f0d48a' : 'rgba(201,163,83,.6)';
  });
}
function mountWorldChart(host) {
  const _chH = Math.max(420, Math.round(640 * SEA.H / SEA.W) + 212);
  host.innerHTML = '<div id="chartChips" style="display:flex;flex-wrap:wrap;gap:calc(var(--u)*5);margin-bottom:calc(var(--u)*7)">' + chartChipsHTML() + '</div>' +
    '<div style="position:relative"><canvas id="chartcv" width="700" height="' + _chH + '" style="width:100%;height:auto;display:block;cursor:pointer"></canvas></div>' +
    '<div id="chartInfo" style="margin-top:calc(var(--u)*8)"></div>';
  if (!SEA.fog) seaInitFog();
  CHART.cv = document.getElementById('chartcv');
  CHART.region = (SEA.ship && SEA.ports.length) ? chartShipRegion() : 'all';
  if (!CHART_REGIONS.some(r => r.id === CHART.region)) CHART.region = 'all';
  CHART.sel = (SEA.target && SEA.target.id) ? SEA.target.id : null;
  host.querySelectorAll('[data-chreg]').forEach(b => { b.onclick = () => chartSetRegion(b.getAttribute('data-chreg')); });
  const cv = CHART.cv;
  const cpos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * cv.width, y: (e.clientY - r.top) / r.height * cv.height }; };
  cv.addEventListener('click', e => { chartMapTap(cpos(e)); });
  drawChart();
  chartChipsSync();
  chartPortsList();
}
function chartSetRegion(rid) {
  if (!CHART_REGIONS.some(r => r.id === rid)) return;
  CHART.region = rid; CHART.sel = null;
  chartChipsSync(); drawChart(); chartPortsList();
}
function chartPortsList() {
  const box = document.getElementById('chartInfo'); if (!box) return;
  try { if (typeof m7SyncSeen === 'function') m7SyncSeen(); } catch (e) { }
  const rid = CHART.region;
  const R = CHART_REGIONS.find(r => r.id === rid) || CHART_REGIONS[0];
  const ports = chartRegionPorts(rid).filter(p => p.seen);
  /* 1.1.29 (#20) — 미발견 퀘스트 목적지 항구는 목록 맨 위에 '퀘스트' 배지와 함께 고정한다 */
  let qp = null;
  try {
    const q = (typeof m9QuestTarget === 'function') ? m9QuestTarget() : null;
    if (q && (q.kind === 'city' || q.kind === 'room') && q.city) qp = SEA.ports.find(x => x.id === q.city) || null;
  } catch (e) { qp = null; }
  if (qp) { const _qi = ports.indexOf(qp); if (_qi >= 0) ports.splice(_qi, 1); }
  const ruinSeen = (typeof M7_RUIN !== 'undefined' && M7_RUIN.seen && (rid === 'all' || rid === 'med'));
  const pr = (p) => (p.home ? 0 : (p.tier === 'big' ? 1 : (p.tier === 'mid' ? 2 : 3)));
  const you = (typeof chartYouPos === 'function') ? chartYouPos() : SEA.ship;
  ports.sort((a, b) => { const d = pr(a) - pr(b); if (d) return d; return seaDist(a.x, a.y, you.x, you.y) - seaDist(b.x, b.y, you.x, you.y); });
  let html = '<div style="font-size:calc(var(--u)*13.5);color:#a99a76;margin-bottom:calc(var(--u)*5)">' +
    T((R.id === 'all' ? '전체' : R.ko + ' 권역') + ' · 발견한 항구 ' + ports.length + '곳 — 아래 항구 버튼을 누르면 자동항해로 출발 (파란 표식 = 지금 있는 자리)',
      (R.id === 'all' ? 'All' : R.en) + ' · ' + ports.length + ' discovered harbours — tap a port button below to sail there (blue marker = where you are)') + '</div>';
  /* 1.1.13 — 소문 들은 세계 유적의 🧭 수색 구역 안내 줄 (자동항해 목록에는 넣지 않는다) */
  try { if (typeof wonderChartZoneNote === 'function') html += wonderChartZoneNote(rid); } catch (e) { }
  if (!ports.length && !ruinSeen && !qp) {
    box.innerHTML = html + '<div style="font-size:calc(var(--u)*15);color:#8d7f5e;padding:calc(var(--u)*8) 0">' + T('이 권역에는 아직 발견한 항구가 없습니다. 다른 권역을 골라 보세요.', 'No discovered harbours in this region yet. Pick another region.') + '</div>';
    CHART.lastButtons = [];
    return;
  }
  html += '<div id="chartPortGrid" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:calc(var(--u)*6)">';
  if (qp) {
    const _qe = seaTripEstimate(qp);
    html += '<button type="button" data-chartport="' + qp.id + '" style="grid-column:1/-1;display:flex;align-items:center;gap:calc(var(--u)*6);width:100%;min-height:calc(var(--u)*56);padding:calc(var(--u)*8) calc(var(--u)*10);border-radius:calc(var(--u)*9);border:calc(var(--u)*1.8) solid #ffe08a;background:linear-gradient(180deg,#5a3d14,#2a1c08);color:#fff0c8;font-family:Hahmlet,serif;font-weight:800;font-size:calc(var(--u)*17);text-align:left;cursor:pointer;box-sizing:border-box">' +
      '<i style="flex:0 0 auto;font-style:normal;font-size:calc(var(--u)*15)">🎯</i>' +
      '<span style="flex:0 0 auto;font-size:calc(var(--u)*12.5);font-weight:800;padding:calc(var(--u)*1.5) calc(var(--u)*7);border-radius:calc(var(--u)*999);background:#ffe08a;color:#2a1a06">' + T('퀘스트', 'QUEST') + '</span>' +
      '<span style="flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + T(qp.name, qp.en || qp.name) + '</span>' +
      '<span style="flex:0 0 auto;font-size:calc(var(--u)*13);color:#ffdf9c;white-space:nowrap">· ' + _qe.leagues + T(' 해리 · ', ' nm · ') + seaTripEtaTxt(_qe) + '</span></button>';
  }
  for (const p of ports) {
    /* 2026-12-23 — 항구(또는 어느 화면)에서 열어도 항로 기반 단일 계산(seaTripEstimate)을 써서
       세계해도 예상 일수 = 자동항해 예상 일수 · 거리도 같은 값으로 보여 준다 */
    const _te = seaTripEstimate(p);
    const etastr = seaTripEtaTxt(_te);
    const big = (p.tier === 'big' || p.home), sup = (p.tier === 'supply');
    const on = (CHART.sel === p.id) || (SEA.auto && SEA.target && SEA.target.id === p.id);
    const bc = on ? '#ffd980' : (big ? 'rgba(232,200,120,.85)' : 'rgba(96,112,148,.72)');
    const bg = on ? 'linear-gradient(180deg,#5a3d14,#2a1c08)' : 'linear-gradient(180deg,#2c2415,#14110b)';
    html += '<button type="button" data-chartport="' + p.id + '" style="display:flex;align-items:center;gap:calc(var(--u)*5);width:100%;min-height:calc(var(--u)*56);padding:calc(var(--u)*8) calc(var(--u)*9);border-radius:calc(var(--u)*9);border:calc(var(--u)*1.5) solid ' + bc + ';background:' + bg + ';color:#ffe8b6;font-family:Hahmlet,serif;font-weight:700;font-size:calc(var(--u)*16.5);text-align:left;cursor:pointer;box-sizing:border-box">' +
      '<i style="flex:0 0 auto;font-style:normal;font-size:calc(var(--u)*14);color:' + (sup ? '#9fd4ff' : '#ffd980') + '">' + (sup ? '⚓' : (big ? '◆' : '•')) + '</i>' +
      '<span style="flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + T(p.name, p.en || p.name) + '</span>' +
      '<span style="flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;font-size:calc(var(--u)*13);color:#cdb98c;white-space:nowrap">' + T('· ' + _te.leagues + ' 해리 · ', '· ' + _te.leagues + ' nm · ') + etastr + '</span></button>';
  }
  if (ruinSeen) {
    /* 2026-12-23 — 뱀의 계단을 세계해도 목록에도 넣는다 (4-3 목적지가 목록에서 사라지던 것) */
    const _re = seaTripEstimate({ id: 'serpent', dx: M7_RUIN.x, dy: M7_RUIN.y, x: M7_RUIN.x, y: M7_RUIN.y });
    const rOn = (CHART.sel === 'serpent') || (SEA.auto && SEA.target === M7_RUIN);
    html += '<button type="button" data-chartruin="serpent" style="display:flex;align-items:center;gap:calc(var(--u)*5);width:100%;min-height:calc(var(--u)*56);padding:calc(var(--u)*8) calc(var(--u)*9);border-radius:calc(var(--u)*9);border:calc(var(--u)*1.5) solid ' + (rOn ? '#ffd980' : 'rgba(226,192,126,.82)') + ';background:' + (rOn ? 'linear-gradient(180deg,#5a3d14,#2a1c08)' : 'linear-gradient(180deg,#2c2415,#14110b)') + ';color:#ffe8b6;font-family:Hahmlet,serif;font-weight:700;font-size:calc(var(--u)*16.5);text-align:left;cursor:pointer;box-sizing:border-box">' +
      '<i style="flex:0 0 auto;font-style:normal;font-size:calc(var(--u)*14);color:#ffd980">🏛</i>' +
      '<span style="flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + T(M7_RUIN.ko, M7_RUIN.en) + '</span>' +
      '<span style="flex:0 0 auto;font-size:calc(var(--u)*13);color:#cdb98c;white-space:nowrap">' + T('· ' + _re.leagues + ' 해리 · ', '· ' + _re.leagues + ' nm · ') + seaTripEtaTxt(_re) + '</span></button>';
  }
  html += '</div>';
  box.innerHTML = html;
  CHART.lastButtons = ports.map(p => p.id).concat(ruinSeen ? ['serpent'] : []);
  /* 1.1.29 (#34) — 자동항해 진입점 단일화: 세계 해도의 항구 선택도 자동항해 시트·바다 「자동항해」와 같은 관문(seaAutoSailAsk)을 탄다.
     항구·실내에서 눌러도 「채우고 출항」 확인을 거쳐 곧장 출항·자동항해한다(예전엔 바다에서만 된다는 안내만 떴다) */
  box.querySelectorAll('[data-chartruin]').forEach(b => {
    b.onclick = () => {
      if (typeof M7_RUIN === 'undefined') return;
      CHART.sel = 'serpent';
      if (S.mode === 'sea') { seaAutoSailAsk(M7_RUIN); drawChart(); chartPortsList(); closeSheet(); }
      else { closeSheet(); setTimeout(() => { try { seaAutoSailAsk(M7_RUIN); } catch (e) { } }, 160); }
    };
  });
  box.querySelectorAll('[data-chartport]').forEach(b => {
    b.onclick = () => {
      const p = SEA.ports.find(x => x.id === b.getAttribute('data-chartport')); if (!p) return;
      const _here = (S.mode === 'sea') ? (SEA.near ? SEA.near.id : null) : (((typeof m9PortId === 'function') ? m9PortId() : '') || null);
      if (_here && p.id === _here) { toast(T('지금 이 항구에 있습니다 — 다른 목적지를 고르세요', 'You are already at this harbour — pick another destination'), 1800); return; }
      CHART.sel = p.id;
      if (!p.seen) p.seen = true;
      if (S.mode === 'sea') { seaAutoSailAsk(p); drawChart(); chartPortsList(); closeSheet(); }
      else { closeSheet(); setTimeout(() => { try { seaAutoSailAsk(p); } catch (e) { } }, 160); }
    };
  });
}
function chartMapTap(q) {
  const V = chartView(), x = q.x, y = q.y;
  /* 1.1.13 — 세계 유적 B안: 발견한 유적의 🏛 핀 또는 흐릿한 수색 구역(?)을 누르면 유적 정보 시트
     (실제로 그려진 위치 CHART.lastWonders 기준 — 🏛 핀은 이름표를 피해 놓을 수 있다) */
  try {
    if (typeof wonderChartPins === 'function' && typeof freeOn === 'function' && freeOn()) {
      for (const wp of (CHART.lastWonders || [])) {
        const hit = (wp.stage === 'found') ? (Math.hypot(wp.x - x, wp.y - 4 - y) < 26) : (Math.hypot(wp.x - x, wp.y - y) <= wp.zr + 6);
        if (hit) {
          CHART.sel = 'wonder:' + wp.id;
          try { drawChart(); } catch (e) { }
          closeSheet();
          setTimeout(() => { try { wonderOpenSheet(wp.id, { port: WONDERS[wp.id].port }); } catch (e) { } }, 150);
          return;
        }
      }
    }
  } catch (e) { }
  if (V.all) {
    /* 전체 보기: 권역 이름표 → 그 권역 확대 / 항구 점 → 그 항구가 속한 권역 확대 */
    for (const r of CHART.lastRegionRects) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) { chartSetRegion(r.id); return; }
    }
    let best = null, bd = 14;
    for (const p of SEA.ports) {
      const d = Math.hypot(V.X(p.x) - x, V.Y(p.y) - y);
      if (d < bd) { bd = d; best = p; }
    }
    if (best) { const rid = chartRegionOfPort(best); CHART.region = rid; CHART.sel = best.seen ? best.id : null; chartChipsSync(); drawChart(); chartPortsList(); return; }
    return;
  }
  /* 권역 확대: 항구 점을 누르면 선택 강조 (아래 2열 버튼의 그 항구가 강조됨) */
  let best = null, bd = 22;
  if (typeof M7_RUIN !== 'undefined' && M7_RUIN.seen && Math.hypot(V.X(M7_RUIN.x) - x, V.Y(M7_RUIN.y) - y) < 26) {
    CHART.sel = 'serpent'; drawChart(); chartPortsList(); return;
  }
  for (const p of (V.ports || [])) {
    const d = Math.hypot(V.X(p.x) - x, V.Y(p.y) - y);
    if (d < bd) { bd = d; best = p; }
  }
  if (best && best.seen) {
    CHART.sel = best.id; drawChart(); chartPortsList();
    try { const b = document.querySelector('#chartPortGrid [data-chartport="' + best.id + '"]'); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest' }); } catch (e) { }
  }
}
function chartDrawDot(g, x, y, p, isSel, rscale) {
  rscale = rscale || 1;
  if (!p.seen) {
    g.beginPath(); g.arc(x, y, 2.1 * rscale, 0, TAU); g.fillStyle = isSel ? '#8d1f14' : 'rgba(120,106,84,.6)'; g.fill();
    if (isSel) { g.strokeStyle = 'rgba(190,60,40,.9)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 7 * rscale, 0, TAU); g.stroke(); }
    return;
  }
  const big = (p.tier === 'big' || p.home), sup = (p.tier === 'supply');
  const r = (big ? 3.5 : (sup ? 2.3 : 2.4)) * rscale;
  g.beginPath(); g.arc(x, y, r + 1.3 * rscale, 0, TAU); g.fillStyle = 'rgba(244,232,204,.88)'; g.fill();
  g.beginPath(); g.arc(x, y, r, 0, TAU);
  g.fillStyle = isSel ? '#8d1f14' : (big ? '#c9932a' : (sup ? '#4a7db0' : '#1d3358')); g.fill();
  if (big) { g.strokeStyle = 'rgba(70,44,12,.75)'; g.lineWidth = 0.8; g.stroke(); }
  if (isSel) { g.strokeStyle = 'rgba(190,60,40,.9)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 8.5 * rscale, 0, TAU); g.stroke(); }
}
/* 1.1.18 — 자유 항해: 내 깃발(●) 항구 금빛 깃발 핀 · 흔들리는 항구 붉은 경고 핀 (세계 해도) */
function chartFlagPin(g, x, y, kind, k) {
  const sc = (k && k > 1.4) ? 1.3 : 1.0;
  const warn = kind === 'warn';
  const px = Math.round(x) + 3, base = Math.round(y) - 2;
  const h = 20 * sc, w = 14 * sc;
  g.save();
  g.lineCap = 'round';
  /* 밝은 테두리 후광 — 양피지 위에서도 깃발이 또렷하게 */
  g.strokeStyle = warn ? 'rgba(255,240,224,.92)' : 'rgba(255,250,232,.92)';
  g.lineWidth = 5.2 * sc;
  g.beginPath(); g.moveTo(px, base); g.lineTo(px, base - h); g.stroke();
  g.strokeStyle = warn ? '#5a120a' : '#4a3208'; g.lineWidth = 2.4 * sc;
  g.beginPath(); g.moveTo(px, base); g.lineTo(px, base - h); g.stroke();
  g.beginPath();
  g.moveTo(px + 1, base - h); g.lineTo(px + 1 + w, base - h + w * 0.44); g.lineTo(px + 1, base - h + w * 0.88); g.closePath();
  g.fillStyle = warn ? '#e5492f' : '#e9b83e'; g.fill();
  g.strokeStyle = warn ? '#5a120a' : '#4a3208'; g.lineWidth = 1.8 * sc; g.stroke();
  if (warn) {
    g.fillStyle = '#fff3df';
    g.font = '900 ' + Math.max(9, Math.round(11 * sc)) + 'px "Hahmlet","Noto Serif KR",serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('!', px + 5.6 * sc, base - h + w * 0.45);
  }
  g.restore();
}
function chartDrawFlags(g, V) {
  try {
    CHART.lastFlags = [];
    if (typeof freeOn !== 'function' || !freeOn() || typeof freePortStatus !== 'function') return;
    for (const p of SEA.ports) {
      const st = freePortStatus(p.id);
      if (st !== 'own' && st !== 'warn') continue;
      const x = V.X(p.x), y = V.Y(p.y);
      if (x < -14 || x > V.W + 14 || y < -14 || y > V.H + 14) continue;
      chartFlagPin(g, x, y, st, V.k);
      CHART.lastFlags.push({ id: p.id, kind: st, x: Math.round(x), y: Math.round(y) });
    }
  } catch (e) { }
}
function chartQuestGoalPos() {
  try {
    if (typeof M9 === 'undefined' || !M9 || !M9.started) return null;
    const q = (typeof m9QuestTarget === 'function') ? m9QuestTarget() : null;
    if (q && (q.kind === 'city' || q.kind === 'room')) {
      const p = SEA.ports.find(x => x.id === q.city);
      if (p && p.seen) { seaDockPoint(p); return { x: p.dx, y: p.dy, id: p.id }; }
    }
    const sc = (typeof m9Scene === 'function') ? (m9Scene(M9.beat) || {}) : {};
    if (/^ruin[123]$/.test(String(sc.at || '')) && typeof M7_RUIN !== 'undefined' && M7_RUIN.seen) {
      try { if (typeof m7RuinDock === 'function') m7RuinDock(); } catch (e) { }
      return { x: M7_RUIN.dx != null ? M7_RUIN.dx : M7_RUIN.x, y: M7_RUIN.dy != null ? M7_RUIN.dy : M7_RUIN.y, id: 'serpent' };
    }
  } catch (e) { }
  return null;
}
function drawChart() {
  const c = CHART.cv; if (!c) return;
  const g = c.getContext('2d');
  const V = chartView(), W = V.W, H = V.H, k = V.k;
  g.clearRect(0, 0, W, H);
  // ── 양피지 바탕
  const pg = g.createLinearGradient(0, 0, W, H);
  pg.addColorStop(0, '#efe2c6'); pg.addColorStop(.45, '#e7d7b4'); pg.addColorStop(1, '#dcc79f');
  g.fillStyle = pg; g.fillRect(0, 0, W, H);
  const rr = mulberry(9182);
  for (let i = 0; i < 2200; i++) {
    const x = rr() * W, y = rr() * H;
    g.fillStyle = rr() < .5 ? 'rgba(120,92,52,.05)' : 'rgba(255,250,232,.16)';
    g.fillRect(x, y, 1.6, 1.6);
  }
  // ── 지도 그리기 (전체=여백 있는 전체 지도 / 권역=화면 가득 확대)
  let mx0, my0, mx1, my1;
  if (V.all) { mx0 = V.ox0; my0 = V.oy0; mx1 = V.ox0 + V.mw; my1 = V.oy0 + V.mh; }
  else { mx0 = 0; my0 = 0; mx1 = W; my1 = H; }
  g.save();
  g.beginPath(); g.rect(mx0, my0, mx1 - mx0, my1 - my0); g.clip();
  g.save();
  g.translate(W / 2, H / 2); g.scale(k, k); g.translate(-V.cx, -V.cy);
  // 위경도 격자
  g.strokeStyle = 'rgba(96,72,40,.14)'; g.lineWidth = Math.max(0.5, 1 / k);
  for (let i = 1; i < 12; i++) { const x = V.ox0 + V.mw * i / 12; g.beginPath(); g.moveTo(x, V.oy0); g.lineTo(x, V.oy0 + V.mh); g.stroke(); }
  for (let i = 1; i < 14; i++) { const y = V.oy0 + V.mh * i / 14; g.beginPath(); g.moveTo(V.ox0, y); g.lineTo(V.ox0 + V.mw, y); g.stroke(); }
  // 지도 경계 클립
  g.beginPath(); g.rect(V.ox0, V.oy0, V.mw, V.mh); g.clip();
  g.imageSmoothingEnabled = true;
  const ovc = (typeof landChart === 'function') ? landChart() : null;
  if (ovc) {
    g.save(); g.globalAlpha = .30; g.drawImage(ovc, V.ox0, V.oy0, V.mw, V.mh); g.restore();
    g.save(); g.globalAlpha = .78; g.globalCompositeOperation = 'multiply'; g.drawImage(ovc, V.ox0, V.oy0, V.mw, V.mh); g.restore();
    g.save();
    g.strokeStyle = 'rgba(96,74,40,.75)'; g.lineWidth = Math.max(0.6, 1.15 / k);
    for (const L2 of (SEAGEO.land || [])) {
      g.beginPath();
      for (let i = 0; i < L2.pts.length; i++) {
        const px2 = V.ox0 + L2.pts[i][0] * V.sc0, py2 = V.oy0 + L2.pts[i][1] * V.sc0;
        if (i === 0) g.moveTo(px2, py2); else g.lineTo(px2, py2);
      }
      g.closePath(); g.stroke();
      for (const ho of (L2.holes || [])) {
        g.beginPath();
        for (let i = 0; i < ho.length; i++) {
          const px2 = V.ox0 + ho[i][0] * V.sc0, py2 = V.oy0 + ho[i][1] * V.sc0;
          if (i === 0) g.moveTo(px2, py2); else g.lineTo(px2, py2);
        }
        g.closePath(); g.stroke();
      }
    }
    g.restore();
  }
  if (typeof LAND !== 'undefined' && LAND.seas) {
    g.save(); g.globalAlpha = .30; g.globalCompositeOperation = 'multiply';
    for (const kk of ['north', 'med']) { if (LAND.seas[kk]) g.drawImage(LAND.seas[kk], V.ox0, V.oy0, V.mw, V.mh); }
    g.restore();
  }
  try { g.save(); g.globalAlpha = .14; g.drawImage(SEA.fog, V.ox0, V.oy0, V.mw, V.mh); g.restore(); } catch (e) { }
  g.restore();  /* end transform */
  g.restore();  /* end clip */
  if (V.all) {
    g.save(); g.strokeStyle = 'rgba(138,106,44,.9)'; g.lineWidth = 2.4; g.strokeRect(mx0, my0, mx1 - mx0, my1 - my0); g.restore();
  }
  // ── 항로 (점선) — 내 배 → 선택/목적 항구
  const sailFrom = (typeof chartYouPos === 'function') ? chartYouPos() : SEA.ship;
  const dest = CHART.sel ? SEA.ports.find(p => p.id === CHART.sel) : (SEA.target || null);
  if (dest) {
    const sx = V.X(sailFrom.x), sy = V.Y(sailFrom.y), dx2 = V.X(dest.x), dy2 = V.Y(dest.y);
    g.save(); g.setLineDash([8, 7]); g.strokeStyle = 'rgba(150,44,32,.75)'; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(sx, sy);
    g.quadraticCurveTo((sx + dx2) / 2, (sy + dy2) / 2 - 18 * k, dx2, dy2);
    g.stroke(); g.setLineDash([]); g.restore();
  }
  /* 1.1.21 — 거상의 길: 완성한 대양 교역축을 황금 항로선으로(이름표·점 아래 레이어) */
  CHART.lastAxes = [];
  try { if (typeof freeChartGoldenAxes === 'function') freeChartGoldenAxes(g, V); } catch (e) { }
  CHART.lastLabels = []; CHART.lastRegionRects = []; CHART.lastDots = 0; CHART.lastWonders = []; CHART.lastZoneLabel = null;
  /* 1.1.13 — 수색 구역 원(점선·반투명)은 항구 이름표 아래에 깔고, ? 와 「🧭 수색 구역」 표는 이름표를 피해 위에 올린다 */
  let _wzPins = [];
  try {
    if (typeof wonderChartPins === 'function') {
      _wzPins = wonderChartPins(V, W, H);
      for (const wp of _wzPins) {
        if (wp.stage !== 'zone') continue;
        const zx = wp.x, zy = wp.y, zr = wp.zr;
        if (zx < -zr || zx > W + zr || zy < -zr || zy > H + zr) continue;
        g.save();
        g.beginPath(); g.arc(zx, zy, zr, 0, TAU); g.fillStyle = 'rgba(120,86,30,.13)'; g.fill();
        g.setLineDash([6, 5]); g.lineWidth = 2.2; g.strokeStyle = 'rgba(106,74,26,.8)';
        g.beginPath(); g.arc(zx, zy, zr, 0, TAU); g.stroke(); g.setLineDash([]);
        g.restore();
      }
    }
  } catch (e) { _wzPins = []; }
  if (V.all) {
    /* 전체 보기 — 62개 항구 깔끔한 점 + 8권역 이름표 (항구 이름표 없음) */
    for (const p of SEA.ports) {
      const x = V.X(p.x), y = V.Y(p.y);
      if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue;
      CHART.lastDots++;
      chartDrawDot(g, x, y, p, CHART.sel === p.id, 1);
    }
    // 권역 이름표 — 권역 항구 무게중심에 겹치지 않게 배치
    const placedR = [];
    for (const R of CHART_REGIONS) {
      if (R.id === 'all') continue;
      const ps = chartRegionPorts(R.id); if (!ps.length) continue;
      let ax = 0, ay = 0; for (const p of ps) { ax += V.X(p.x); ay += V.Y(p.y); }
      ax /= ps.length; ay /= ps.length;
      const nm = T(R.ko, R.en);
      g.font = '700 14.5px "Hahmlet","Noto Serif KR",serif';
      const tw2 = Math.ceil(g.measureText(nm).width) + 14, th2 = 22;
      const tries = [[0, 0], [0, -20], [0, 20], [-30, 0], [30, 0], [0, -36], [0, 36], [-48, -14], [48, -14], [-30, 22], [30, 22]];
      let bx = null, by = null;
      for (const t2 of tries) {
        const tx = ax - tw2 / 2 + t2[0], ty = ay - th2 / 2 + t2[1];
        if (tx < mx0 + 4 || tx + tw2 > mx1 - 4 || ty < my0 + 4 || ty + th2 > my1 - 4) continue;
        let hit = false;
        for (const b of placedR) if (!(tx + tw2 < b.x - 2 || b.x + b.w + 2 < tx || ty + th2 < b.y - 2 || b.y + b.h + 2 < ty)) { hit = true; break; }
        if (hit) continue;
        bx = tx; by = ty; break;
      }
      if (bx == null) continue;
      placedR.push({ id: R.id, x: bx, y: by, w: tw2, h: th2 });
      CHART.lastRegionRects.push({ id: R.id, x: bx, y: by, w: tw2, h: th2 });
      const isSelR = CHART.region === R.id;
      g.fillStyle = 'rgba(246,235,208,.93)'; g.fillRect(bx, by, tw2, th2);
      g.strokeStyle = 'rgba(140,108,54,.8)'; g.lineWidth = 1; g.strokeRect(bx + .5, by + .5, tw2 - 1, th2 - 1);
      g.fillStyle = '#3f3116'; g.textAlign = 'center';
      g.font = '700 14.5px "Hahmlet","Noto Serif KR",serif';
      g.fillText(nm, bx + tw2 / 2, by + 16);
    }
  } else {
    /* 권역 확대 — 이 권역 항구: 큰 점 + 이름표(겹침 0) · 다른 권역 항구: 흐린 작은 점 */
    const mine = (V.ports || []);
    const ids = new Set(mine.map(p => p.id));
    for (const p of SEA.ports) {
      if (ids.has(p.id)) continue;
      const x = V.X(p.x), y = V.Y(p.y);
      if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue;
      g.beginPath(); g.arc(x, y, 2.0, 0, TAU); g.fillStyle = 'rgba(110,96,74,.42)'; g.fill();
    }
    const dots = [];
    for (const p of mine) {
      const x = V.X(p.x), y = V.Y(p.y);
      if (x < -14 || x > W + 14 || y < -14 || y > H + 14) continue;
      CHART.lastDots++;
      dots.push({ p: p, x: x, y: y });
      chartDrawDot(g, x, y, p, CHART.sel === p.id, 1.25);
    }
    /* 이름표 — 이름만 큼직하게 (16.5px) · 겹침 0 그리디 */
    const placed = [];
    const hitAny = (tx, ty, tw, th) => {
      for (const b of placed) if (!(tx + tw < b[0] || b[0] + b[2] < tx || ty + th < b[1] || b[1] + b[3] < ty)) return true;
      return false;
    };
    const list = dots.filter(o => o.p.seen).sort((a, b) => (a.p.id === CHART.sel ? -1 : 0) - (b.p.id === CHART.sel ? -1 : 0) || (a.p.tier === 'big' ? 0 : 1) - (b.p.tier === 'big' ? 0 : 1));
    const dirsMap = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
    const baseOrder = [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]];
    for (const o of list) {
      const p = o.p, x = o.x, y = o.y;
      const nm = T(p.name, p.en || p.name);
      const fMain = 16.5;
      g.font = '700 ' + fMain + 'px "Hahmlet","Noto Serif KR",serif';
      const tw2 = Math.ceil(g.measureText(nm).width) + 9, th2 = Math.ceil(fMain + 5);
      const pref = dirsMap[p.lbl] || [1, 0];
      const ord = [pref].concat(baseOrder.filter(d => d[0] !== pref[0] || d[1] !== pref[1]));
      let bx = null, by = null;
      for (const rr2 of [15, 30, 48, 68]) {
        for (const d of ord) {
          let tx, ty;
          if (d[0] !== 0 && d[1] !== 0) { const r2 = rr2 * 0.72; tx = d[0] > 0 ? x + r2 : x - r2 - tw2; ty = d[1] > 0 ? y + r2 : y - r2 - th2; }
          else if (d[0] > 0) { tx = x + rr2; ty = y - th2 / 2; }
          else if (d[0] < 0) { tx = x - rr2 - tw2; ty = y - th2 / 2; }
          else if (d[1] < 0) { tx = x - tw2 / 2; ty = y - rr2 - th2; }
          else { tx = x - tw2 / 2; ty = y + rr2; }
          if (tx < 20 || tx + tw2 > W - 20 || ty < 20 || ty + th2 > H - 26) continue;
          if (hitAny(tx, ty, tw2, th2)) continue;
          bx = tx; by = ty; break;
        }
        if (bx != null) break;
      }
      if (bx == null) continue;
      placed.push([bx, by, tw2, th2]);
      CHART.lastLabels.push({ id: p.id, name: nm, x: bx, y: by, w: tw2, h: th2 });
      const isSel = p.id === CHART.sel;
      g.fillStyle = isSel ? 'rgba(250,230,210,.97)' : 'rgba(246,235,208,.94)';
      g.fillRect(bx, by, tw2, th2);
      g.strokeStyle = isSel ? 'rgba(150,44,32,.92)' : 'rgba(140,108,54,.8)'; g.lineWidth = isSel ? 1.6 : 0.9;
      g.strokeRect(bx + .5, by + .5, tw2 - 1, th2 - 1);
      g.fillStyle = isSel ? '#7a1c12' : '#3f3116'; g.textAlign = 'center';
      g.font = '700 ' + fMain + 'px "Hahmlet","Noto Serif KR",serif';
      g.fillText(nm, bx + tw2 / 2, by + fMain);
    }
  }
  /* 2026-12-24(5차) — 퀘스트 목표(🎯)를 세계 해도에 표시: 목표 항구(정박지) 또는 유적 */
  try {
    const _gq = (typeof chartQuestGoalPos === 'function') ? chartQuestGoalPos() : null;
    if (_gq) {
      const gx = V.X(_gq.x), gy = V.Y(_gq.y);
      if (gx > mx0 + 8 && gx < mx1 - 8 && gy > my0 + 8 && gy < my1 - 8) {
        g.save();
        g.font = '700 19px "Hahmlet","Noto Serif KR","Apple Color Emoji","Segoe UI Emoji",sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        g.lineWidth = 3; g.strokeStyle = 'rgba(255,248,220,.95)'; g.strokeText('🎯', gx, gy - 9);
        g.fillStyle = '#8a1c12'; g.fillText('🎯', gx, gy - 9);
        g.restore();
        CHART.lastGoal = { id: _gq.id, x: Math.round(gx), y: Math.round(gy) };
      }
    } else CHART.lastGoal = null;
  } catch (e) { }
  /* 겹침 자체 검사 (이름표·권역 라벨) */
  let ov = 0;
  for (let i = 0; i < CHART.lastLabels.length; i++) for (let j = i + 1; j < CHART.lastLabels.length; j++) {
    const a = CHART.lastLabels[i], b = CHART.lastLabels[j];
    if (!(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y)) ov++;
  }
  for (let i = 0; i < CHART.lastRegionRects.length; i++) for (let j = i + 1; j < CHART.lastRegionRects.length; j++) {
    const a = CHART.lastRegionRects[i], b = CHART.lastRegionRects[j];
    if (!(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y)) ov++;
  }
  CHART.lastOverlaps = ov;
  /* M7 — 유적 뱀의 계단 표식 (전체/권역 모두) */
  if (typeof M7_RUIN !== 'undefined' && M7_RUIN.seen) {
    const x = V.X(M7_RUIN.x), y = V.Y(M7_RUIN.y);
    if (x > 16 && x < W - 16 && y > 16 && y < H - 26) {
      const isSel = CHART.sel === 'serpent';
      g.save(); g.translate(x, y);
      g.strokeStyle = isSel ? '#8d1f14' : '#3f3418'; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(-7, 8); g.lineTo(-7, -1); g.quadraticCurveTo(0, -9, 7, -1); g.lineTo(7, 8); g.stroke();
      g.beginPath(); g.moveTo(-4, 2); g.lineTo(4, 2); g.moveTo(-4, 5); g.lineTo(4, 5); g.stroke();
      g.restore();
    }
  }
  /* 1.1.13 — 자유 항해 5대 세계 유적: 소문 들은 유적은 흐릿한 수색 구역(?, 🧭 수색 구역), 발견한 유적은 🏛 핀 */
  try {
    const _obst = [].concat(CHART.lastLabels || [], CHART.lastRegionRects || []);
    const _hit = (bx, by, bw, bh) => {
      for (const o of _obst) { if (!(bx + bw <= o.x || o.x + o.w <= bx || by + bh <= o.y || o.y + o.h <= by)) return true; }
      return false;
    };
    const _placedZ = [];
    for (const wp of _wzPins) {
      let _wx = wp.x, _wy = wp.y;
      if (wp.stage === 'found') {
        if (wp.x < 20 || wp.x > W - 20 || wp.y < 20 || wp.y > H - 30) continue;
        /* 🏛 핀은 항구 이름표와 겹치면 옆/위/아래로 비켜 그린다 (탭 판정도 그 자리 기준).
           많이 비켰으면 상륙 지점과 점선으로 이어 준다 */
        const candsF = [[0, 0], [0, -22], [0, 22], [-22, 0], [22, 0], [-20, -20], [20, -20], [-20, 20], [20, 20], [0, -34], [0, 34], [-34, 0], [34, 0], [-32, -24], [32, 24], [44, 0], [-44, 0], [0, 44], [0, -44], [58, 0], [-58, 0], [0, 58], [0, -58], [44, -30], [-44, -30], [44, 30], [-44, 30]];
        for (const c of candsF) {
          const tx = wp.x + c[0], ty = wp.y + c[1];
          if (tx < 20 || tx > W - 20 || ty < 20 || ty > H - 30) continue;
          if (_hit(tx - 14, ty - 14, 28, 28)) continue;
          let clash = false;
          for (const b of _placedZ) if (!(tx - 14 + 28 <= b[0] || b[0] + b[2] <= tx - 14 || ty - 14 + 28 <= b[1] || b[1] + b[3] <= ty - 14)) { clash = true; break; }
          if (clash) continue;
          _wx = tx; _wy = ty; break;
        }
        _placedZ.push([_wx - 14, _wy - 14, 28, 28]);
        g.save();
        if (Math.hypot(_wx - wp.x, _wy - wp.y) > 24) {
          g.setLineDash([3, 3]); g.lineWidth = 1.6; g.strokeStyle = 'rgba(44,122,72,.85)';
          g.beginPath(); g.moveTo(wp.x, wp.y); g.lineTo(_wx, _wy); g.stroke(); g.setLineDash([]);
          g.beginPath(); g.arc(wp.x, wp.y, 2.6, 0, TAU); g.fillStyle = '#2c7a48'; g.fill();
        }
        g.font = '700 20px "Hahmlet","Noto Serif KR","Apple Color Emoji","Segoe UI Emoji",sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        g.globalAlpha = 1;
        g.lineWidth = 3.4; g.strokeStyle = 'rgba(140,245,180,.95)';
        g.strokeText('🏛', _wx, _wy + 4);
        g.fillStyle = '#1f6a3a';
        g.fillText('🏛', _wx, _wy + 4);
        g.lineWidth = 2.2; g.strokeStyle = '#2c7a48'; g.beginPath(); g.arc(_wx, _wy - 4, 13, 0, TAU); g.stroke();
        g.restore();
      } else {
        const zx = wp.x, zy = wp.y, zr = wp.zr;
        if (zx < -zr || zx > W + zr || zy < -zr || zy > H + zr) continue;
        const qs = Math.max(17, Math.min(26, zr * 0.72));
        const qw = qs * 0.62, qh = qs * 0.86;
        let qx = zx, qy = zy;
        const cands = [[0, 0], [0, -zr * 0.6], [0, zr * 0.6], [zr * 0.6, 0], [-zr * 0.6, 0], [zr * 0.45, -zr * 0.45], [-zr * 0.45, -zr * 0.45], [zr * 0.45, zr * 0.45], [-zr * 0.45, zr * 0.45], [0, -zr * 0.8], [0, zr * 0.8], [zr * 0.8, 0], [-zr * 0.8, 0]];
        for (const c of cands) {
          const tx = zx + c[0], ty = zy + c[1];
          if (tx - qw < 18 || tx + qw > W - 18 || ty - qh < 18 || ty + qh > H - 18) continue;
          if (_hit(tx - qw / 2, ty - qh / 2, qw, qh)) continue;
          qx = tx; qy = ty; break;
        }
        g.save();
        g.font = '800 ' + qs + 'px "Hahmlet","Noto Serif KR",serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = 4; g.strokeStyle = 'rgba(250,240,214,.95)'; g.strokeText('?', qx, qy + 1);
        g.fillStyle = '#7a5a22'; g.fillText('?', qx, qy + 1);
        if (zr >= 20) {
          const lb = '🧭 ' + T('수색 구역', 'Search zone');
          g.font = '700 12.5px "Hahmlet","Noto Serif KR","Apple Color Emoji","Segoe UI Emoji",sans-serif';
          const tw = Math.ceil(g.measureText(lb).width) + 14, th = 20;
          const candsL = [[zx - tw / 2, zy + zr + 3], [zx - tw / 2, zy - zr - 3 - th], [zx + zr + 3, zy - th / 2], [zx - zr - 3 - tw, zy - th / 2], [zx - tw / 2, zy + zr + 25], [zx - tw / 2, zy - zr - 27 - th], [zx + zr * 0.5, zy + zr * 0.72], [zx - tw - zr * 0.5, zy + zr * 0.72], [zx + zr * 0.5, zy - zr * 0.72 - th], [zx - tw - zr * 0.5, zy - zr * 0.72 - th]];
          let lx = null, ly = null;
          for (const c of candsL) {
            const tx = Math.round(Math.min(W - tw - 18, Math.max(18, c[0]))), ty = Math.round(Math.min(H - th - 18, Math.max(18, c[1])));
            let hit = _hit(tx, ty, tw, th);
            if (!hit) for (const b of _placedZ) if (!(tx + tw <= b[0] || b[0] + b[2] <= tx || ty + th <= b[1] || b[1] + b[3] <= ty)) { hit = true; break; }
            if (hit) continue;
            lx = tx; ly = ty; break;
          }
          if (lx == null) { lx = Math.round(Math.min(W - tw - 18, Math.max(18, zx - tw / 2))); ly = Math.round(Math.min(H - th - 18, Math.max(18, zy + zr + 3))); }
          _placedZ.push([lx, ly, tw, th]);
          g.fillStyle = 'rgba(246,235,208,.94)'; g.fillRect(lx, ly, tw, th);
          g.strokeStyle = 'rgba(120,86,30,.85)'; g.lineWidth = 1; g.strokeRect(lx + .5, ly + .5, tw - 1, th - 1);
          g.fillStyle = '#5a3f16'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.font = '700 12.5px "Hahmlet","Noto Serif KR","Apple Color Emoji","Segoe UI Emoji",sans-serif';
          g.fillText(lb, lx + tw / 2, ly + th / 2 + .5);
          CHART.lastZoneLabel = { id: wp.id, x: lx, y: ly, w: tw, h: th };
        }
        g.restore();
      }
      CHART.lastWonders.push({ id: wp.id, stage: wp.stage, x: Math.round(_wx), y: Math.round(_wy), zr: Math.round(wp.zr), clue: wp.clue, found: wp.found });
    }
  } catch (e) { }
  /* 1.1.18 — 자유 항해 내 깃발(금빛) · 흔들리는 항구(붉은 경고) 핀 */
  chartDrawFlags(g, V);
  /* 내 배 */
  {
    const yp = (typeof chartYouPos === 'function') ? chartYouPos() : sailFrom;
    const x = V.X(yp.x), y = V.Y(yp.y);
    if (x > -20 && x < W + 20 && y > -20 && y < H + 20) {
      g.save();
      g.strokeStyle = 'rgba(30,60,110,.9)'; g.lineWidth = 2.2;
      g.beginPath(); g.arc(x, y, 11, 0, TAU); g.stroke();
      g.save(); g.translate(x, y); g.rotate(sailFrom.a + Math.PI / 2);
      g.fillStyle = '#1e3c6e';
      g.beginPath(); g.moveTo(0, -10); g.lineTo(5.5, 3); g.lineTo(0, 1); g.lineTo(-5.5, 3); g.closePath(); g.fill();
      g.restore(); g.restore();
    }
  }
  if (V.all) {
    // 나침반 장미 (오른쪽 위 여백)
    {
      const cx = W - 58, cy = 46, R = 34;
      g.save(); g.translate(cx, cy);
      g.strokeStyle = 'rgba(74,54,26,.7)'; g.lineWidth = 1.4;
      g.beginPath(); g.arc(0, 0, R * .78, 0, TAU); g.stroke();
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * TAU, long = i % 4 === 0;
        g.beginPath(); g.moveTo(Math.cos(a) * R * .8, Math.sin(a) * R * .8);
        g.lineTo(Math.cos(a + .16) * R * .34, Math.sin(a + .16) * R * .34);
        g.lineTo(Math.cos(a - .16) * R * .34, Math.sin(a - .16) * R * .34);
        g.closePath();
        g.fillStyle = long ? 'rgba(60,44,20,.85)' : 'rgba(150,124,78,.38)'; g.fill();
      }
      g.fillStyle = '#3a2a12'; g.font = '700 12px "Hahmlet","Noto Serif KR",serif'; g.textAlign = 'center';
      g.fillText('N', 0, -R * .86);
      g.restore();
    }
    // 제목 카르투슈
    {
      const bw = 286, bh = 52, bx = 16, by = H - 68;
      g.save();
      g.fillStyle = 'rgba(240,228,200,.94)'; g.strokeStyle = '#8a6a2c'; g.lineWidth = 2;
      g.beginPath(); g.roundRect(bx, by, bw, bh, 6); g.fill(); g.stroke();
      g.fillStyle = '#3a2a12'; g.textAlign = 'left';
      g.font = '700 17px "Hahmlet","Noto Serif KR",serif';
      g.fillText('CROWN & COMPASS', bx + 14, by + 23);
      g.font = '600 12px "Hahmlet","Noto Serif KR",serif'; g.fillStyle = '#6b5027';
      g.fillText(T('세계 해도 · 권역을 누르면 그 해역이 크게 열립니다 · ' + dateStr(), 'World chart · tap a region to open that sea · ' + dateStr()), bx + 14, by + 39);
      g.restore();
    }
    // 범례
    {
      const _freeLegend = (typeof freeOn === 'function' && freeOn());
      const bw = 236, bh = _freeLegend ? 80 : 52, bx = W - bw - 16, by = H - 16 - bh;
      g.save();
      g.fillStyle = 'rgba(242,232,206,.94)'; g.strokeStyle = '#8a6a2c'; g.lineWidth = 1.6;
      g.beginPath(); g.roundRect(bx, by, bw, bh, 5); g.fill(); g.stroke();
      g.textAlign = 'left'; g.font = '600 11.5px "Hahmlet","Noto Serif KR",serif'; g.fillStyle = '#5a4423';
      g.fillText('◆ ' + T('대도시', 'Major') + '   • ' + T('중소항', 'Mid') + '   ⚓ ' + T('보급항', 'Supply'), bx + 10, by + 20);
      g.fillText('● ' + T('안개 너머', 'Fog') + '   ' + T('권역 이름을 누르면 확대', 'Tap a region name to zoom'), bx + 10, by + 37);
      if (_freeLegend) {
        g.fillStyle = '#5a4423'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
        g.font = '600 11.5px "Hahmlet","Noto Serif KR",serif';
        chartFlagPin(g, bx + 12, by + 71, 'own', 1);
        g.fillText(T('내 깃발', 'Your flag'), bx + 34, by + 69);
        chartFlagPin(g, bx + 120, by + 71, 'warn', 1);
        g.fillText(T('방어 필요', 'Defend'), bx + 142, by + 69);
      }
      g.restore();
    }
  }
  // ── 금장 이중 테두리
  g.save();
  g.strokeStyle = 'rgba(138,106,44,.9)'; g.lineWidth = 4;
  g.strokeRect(8, 8, W - 16, H - 16);
  g.strokeStyle = 'rgba(60,44,20,.55)'; g.lineWidth = 1.2;
  g.strokeRect(16, 16, W - 32, H - 32);
  for (const c2 of [[8, 8], [W - 8, 8], [8, H - 8], [W - 8, H - 8]]) {
    g.save(); g.translate(c2[0], c2[1]);
    g.fillStyle = '#8a6a2c'; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill();
    g.fillStyle = '#f3e6c6'; g.beginPath(); g.arc(0, 0, 4.4, 0, TAU); g.fill();
    g.restore();
  }
  g.restore();
}
window.chartQA = {
  state: () => { const V = chartView(); return { region: CHART.region, sel: CHART.sel, labels: CHART.lastLabels.slice(), overlaps: CHART.lastOverlaps,
      dots: CHART.lastDots, regions: CHART.lastRegionRects.slice(), buttons: CHART.lastButtons.slice(), wonders: (CHART.lastWonders || []).slice(), flags: (CHART.lastFlags || []).slice(), axes: (CHART.lastAxes || []).slice(), k: V.k, all: V.all,
      shipRegion: chartShipRegion(), total: SEA.ports.length, ship: { x: SEA.ship.x, y: SEA.ship.y }, you: (typeof chartYouPos === 'function') ? { x: chartYouPos().x, y: chartYouPos().y } : null }; },
  setRegion: (id) => chartSetRegion(id), regionOf: (id) => chartRegionOfPort(id), regionPorts: (id) => chartRegionPorts(id).map(p => p.id)
};

/* 2026-12-27(1.1.14) — 해전에 끼어들기 전 자동항해 목적지를 기억해 두었다가, 해전이 끝나 바다로 돌아오면 그대로 이어 간다.
   (사용자 지시: 「해전 끝나고 자동항해 풀리게 하지마」「아니 가던거 가야지」) */
function seaBattleKeepAuto() {
  try {
    if (SEA.auto && SEA.target) {
      const id = (typeof SEA.target === 'string') ? SEA.target
        : (SEA.target.id || ((typeof M7_RUIN !== 'undefined' && SEA.target === M7_RUIN) ? 'serpent' : ''));
      if (id) SEA._resumeTarget = id;
    }
  } catch (e) { }
}
function seaBattleResumeAuto() {
  try {
    const rid = SEA._resumeTarget; if (!rid) return false;
    SEA._resumeTarget = null;
    let tg = null;
    if (rid === 'serpent') { if (typeof M7_RUIN !== 'undefined' && M7_RUIN && M7_RUIN.seen) tg = M7_RUIN; }
    else tg = (SEA.ports || []).find(q => q.id === rid && q.id !== 'cove') || null;
    if (!tg || S.mode !== 'sea') return false;
    setAutoSail(tg);
    try { if (typeof toastClear === 'function') toastClear(); } catch (e) { }   /* setAutoSail 의 기본 토스트 대신 「이어갑니다」 한 줄만 */
    try { seaSetActs(); updateAutoBanner(); } catch (e) { }
    const nm = T(tg.name || tg.ko || rid, tg.en || tg.name || rid);
    toast(T('자동항해를 이어갑니다: ' + nm, 'Resuming auto-sail to ' + nm), 2400);
    return true;
  } catch (e) { return false; }
}
function setAutoSail(port) {
  /* 2026-12-24(8차) — 항구 id 문자열·잘못된 목적지가 들어와도 항구 객체로 바꾼다.
     (문자열이 그대로 SEA.target 이 되면 tg.dx/dy 가 없어 방향이 NaN → 나침반 NaNkn·조타 정지) */
  if (typeof port === 'string' && port) {
    const _pid = port;
    port = (_pid === 'serpent' && typeof M7_RUIN !== 'undefined') ? M7_RUIN : (SEA.ports.find(q => q.id === _pid) || null);
  }
  if (port && typeof port === 'object') { try { seaDockPoint(port); } catch (e) { } }
  if (port && !(isFinite(port.dx) && isFinite(port.dy))) port = null;
  if (port && S.mode === 'battle') { toast(T('해전 중에는 자동항해를 켤 수 없습니다', 'No auto-sail during a battle'), 2000); return; }
  SEA.dockLock = null;
  SEA.arrivedId = null;
  SEA.target = port || null;
  /* 1.1.15 — 다른 목적지를 고르면 동적 경유 상태·시도 기록을 해제. 같은 경유지로 이어 가는 재개(해전 뒤 등)는 유지 */
  if (port) {
    if (SEA.via && (!SEA.via.port || SEA.via.port.id !== port.id)) SEA.via = null;
    if (!(SEA.via && SEA.via.auto && SEA.via.port && SEA.via.port.id === port.id)) SEA._viaTried = null;
  }
  NAV.path = null;
  /* 1.1.29 (#12) — 다른 목적지를 새로 고르면 경유 계획(_viaPlan)을 새로 잡는다 */
  try { if (port && SEA._viaPlan && port.id !== SEA._viaPlan.finalId && !(SEA.via && SEA.via.auto && SEA.via.port && SEA.via.port.id === port.id)) SEA._viaPlan = null; } catch (e) { }
  if (port) {
    SEA.auto = true;
    TOUCH.on = false;   /* 목적지를 고른 그 탭이 곧바로 수동 조타로 읽히지 않게 */
    /* 2026-12-24(6차) — 배가 격자에서 뱃길이 아닌 좁은 하구·석호 안에 있으면 가까운 열린 뱃길로 옮겨 준다 */
    try {
      if (S.mode === 'sea' && typeof NAV !== 'undefined') {
        navBuild();
        const cs = NAV.cell, shx = SEA.ship.x, shy = SEA.ship.y;
        if (!navFree(Math.floor(shx / cs), Math.floor(shy / cs))) {
          let best = null;
          for (let r = 50; r <= 700 && !best; r += 50) {
            for (let k = 0; k < 20; k++) {
              const a = k / 20 * TAU, x = shx + Math.cos(a) * r, y = shy + Math.sin(a) * r;
              if (x < 60 || y < 60 || x > SEA.W - 60 || y > SEA.H - 60) continue;
              if (!navFree(Math.floor(x / cs), Math.floor(y / cs))) continue;
              if (shipBlockedAt(x, y, 46) || seaHullBlocked(x, y, SEA.ship.a)) continue;
              best = { x: x, y: y }; break;
            }
          }
          if (best) { SEA.ship.x = seaWx(best.x); SEA.ship.y = best.y; SEA.ship.v = 0; NAV.path = null; }
        }
      }
    } catch (e) { }
    if (S.mode === 'sea') toast(T('🧭 자동항해 — ' + (port.name || port.ko || '유적') + ' 방향으로 키를 잡습니다', '🧭 Auto-sail — course set for ' + (port.en || port.name || 'the ruin')));
  } else {
    SEA.auto = false;
  }
  if (S.mode === 'sea') { seaSetActs(); updateAutoBanner(); }
}
function updateAutoBanner() {
  const el = document.getElementById('autobanner'); if (!el) return;
  if (S.mode === 'sea' && SEA.auto) {
    const tg = SEA.target;
    const v = SEA.via;
    const pn = (p) => p ? T(p.name || p.ko || '미지항', p.en || p.name || p.ko || 'Unknown port') : T('미지항', 'Unknown port');
    /* 1.1.15 — 얇은 1줄 칩. 동적 경유 중이면 「🧭 자동항해 → 모리셔스 (경유) · 최종 함부르크」 */
    if (v && v.auto && v.port && v.final && tg && tg.id === v.port.id) {
      el.innerHTML = '<span class="k">' + T('🧭 자동항해 → ' + pn(v.port) + ' (경유) · 최종 ' + pn(v.final), '🧭 Auto-sail → ' + pn(v.port) + ' (via) → ' + pn(v.final)) + '</span>';
    } else {
      el.innerHTML = '<span class="k">' + T('🧭 자동항해 → ' + pn(tg), '🧭 Auto-sail → ' + pn(tg)) + '</span>';
    }
    el.classList.add('show');
    /* 1.1.15 — 항구 이름이 길면(영문 등) 칩 폭(나침반·미니맵 사이)에 맞게 글씨를 살짝 줄인다(최소 10u) */
    try {
      el.style.fontSize = '';
      if (typeof seaBannerLayout === 'function') seaBannerLayout();
      let _fs = 12;
      while (_fs > 9.5 && el.scrollWidth > el.clientWidth) { _fs -= 0.5; el.style.fontSize = 'calc(var(--u)*' + _fs + ')'; }
      if (typeof seaBannerLayout === 'function') seaBannerLayout();
    } catch (e) { }
    return;
  } else el.classList.remove('show');
  try { if (typeof seaBannerLayout === 'function') seaBannerLayout(); } catch (e) { }
}

/* =========================================================================
   2026-12-20 — 식량·물 실시간 소모 · 20% 경고 + 원터치 보급항 · 0 상태
   노광민 님 합의 사양: 입항 정산 대신 항해 중 실시간 소모 / 남은 일수 표시 /
   20% 이하 경고 배너 + 가장 가까운 보급항 원터치 자동항해 / 1탭 가득 보급 /
   0 시 속도 -40% · 전투력 -30% · 긴급 생존 이벤트
   (2026-12-20 09:00 지시 — 선상 낚시·빗물 채수 버튼은 뺐다. 하단 칩은 배속·수배서만.)
   ========================================================================= */
/* 2026-12-24(6차) — 보급 '하루'를 게임 달력의 하루와 맞춤. 바다 시간은 1초에 4게임분(배속 ×4면 16분) 흐르고
   배는 평균 200px/s 안팎으로 나가므로 게임 하루 = 360×200 ≈ 72,000px. 예전 2,800px/일은 달력보다 ~25배 빨리
   보급이 빠져 가득 채운 90/90이 게임 하루나 이틀 만에 바닥났다(노광민 님 실기기 보고). */
/* 2026-12-25(11차) — 보급 '하루' = 항해 예상 시간 24시간(평균 노트×24h)의 거리 = 6px × kn × 24 ≈ 734px.
   (6차의 72,000px/일은 게임 달력 기준이라 2700해리 장거리 항해에도 식량이 2칸밖에 줄지 않아
    '장거리 항해 후 보급이 줄지 않는다'는 지적을 받았다. 이제 자동항해 예상 시간·HUD 남은 일수('식량 100=16.7일')와 같은 하루를 쓴다.)
   2026-12-25(12차) — 이 하루(거리) 계산은 그대로 두고, 하루 소모량만 0.6배(foodPerDay/waterPerDay, 28_ships SUPPLY_USE_SCALE). */
const SUPPLY_DAY_PX = 72000;   /* (옛 값 — 호환용. 실제 소모는 supplyDayPx() 를 쓴다) */
function supplyDayPx() {
  try { const v = 6 * seaNominalKn() * 24; return (isFinite(v) && v > 240) ? v : 734; } catch (e) { return 734; }
}
const SUPPLY_STARVE_SPEED = 0.6;    /* 0 상태 최종 항해 속도 -40% */
const SUPPLY_STARVE_BATTLE = 0.7;   /* 0 상태 최종 전투력 -30% */
/* 1.1.29 (#12) — 식량·물이 바닥나도 즉시 막지 않는다: 선원 사기 하락을 단계로 나눠 완만하게 깎고,
   유예(60시간) 안에 보급하면 회복된다. 1단계(막 바닥) -10% → 2단계(12시간) -20% → 3단계(30시간) -30% → 4단계(48시간) -40%. */
function seaStarveStage() {
  try {
    if (!(typeof storesEmpty === 'function' && storesEmpty())) return 0;
    let usedH = 0;
    try { if (typeof seaGraceInfo === 'function') { const gi = seaGraceInfo(); usedH = Math.max(0, (gi && gi.usedH) || 0); } } catch (e) { }
    return usedH >= 48 ? 4 : (usedH >= 30 ? 3 : (usedH >= 12 ? 2 : 1));
  } catch (e) { return 0; }
}
function seaStarveSpeedMul() { return [1, 0.9, 0.8, 0.7, SUPPLY_STARVE_SPEED][seaStarveStage()] || 1; }
function seaStarveBattleMul() { return [1, 0.92, 0.85, 0.78, SUPPLY_STARVE_BATTLE][seaStarveStage()] || 1; }
function seaTargetV(sh, wf) {
  const starve = (typeof seaStarveSpeedMul === 'function') ? seaStarveSpeedMul() : ((typeof storesEmpty === 'function' && storesEmpty()) ? SUPPLY_STARVE_SPEED : 1);
  /* 2026-12-24(6차) — 역풍·스콜에서도 속도가 0에 붙지 않게: 정역풍(wf≈-0.8)도 최소 0.30의 돛 효율을 낸다(역풍 3.5kn 안팎) */
  return sh.sail * (48 + 148 * Math.max(0.30, wf)) * (SEA.speedK || 1)
    * (typeof shipSpeedFactor === 'function' ? shipSpeedFactor() : 1)
    * (typeof fleetSpeedMult === 'function' ? fleetSpeedMult() : 1) * starve;
}
function seaSupplyDrain(moved) {
  if (!(moved > 0)) return;
  /* 2026-12-23 — 속도 0(정체·좌초·자동항해 멈춤) 상태에서는 보급이 새지 않는다 */
  if (SEA.auto && (SEA.ship.v || 0) < 10) return;
  if (moved < 0.02) return;
  const dayFrac = moved / supplyDayPx();
  const fm = (typeof foodMax === 'function') ? foodMax() : 100;
  const wm = (typeof waterMax === 'function') ? waterMax() : 100;
  const fpd = (typeof foodPerDay === 'function') ? foodPerDay() : 6;
  const wpd = (typeof waterPerDay === 'function') ? waterPerDay() : 6;
  const f0 = S.food, w0 = S.water;
  S.food = Math.max(0, S.food - dayFrac * fpd);
  S.water = Math.max(0, S.water - dayFrac * wpd);
  SEA.supplyDays = (SEA.supplyDays || 0) + dayFrac;
  SEA.sailedPx = (SEA.sailedPx || 0) + moved;
  /* 20% 아래로 처음 내려가면 한 번 알려 준다 */
  if (f0 > fm * 0.2 + 0.001 && S.food <= fm * 0.2 + 0.001) toast(T('⚠️ 식량이 20% 아래입니다 — 가까운 보급항으로 보급하세요', '⚠️ Food is below 20% — resupply at a nearby port'), 2600);
  if (w0 > wm * 0.2 + 0.001 && S.water <= wm * 0.2 + 0.001) toast(T('⚠️ 물이 20% 아래입니다 — 가까운 보급항으로 보급하세요', '⚠️ Water is below 20% — resupply at a nearby port'), 2600);
  if ((f0 > 0 && S.food <= 0) || (w0 > 0 && S.water <= 0)) {
    toast(T('🚨 식량·물이 바닥났습니다 — 항해 속도 -40% · 전투력 -30% · 가까운 항구로 대피하세요', '🚨 Out of stores — speed −40% · battle power −30% · flee to the nearest port'), 3200);
  }
}
/* 표류 방지 안전장치 — 0 상태가 이어지면 확률적으로 긴급 생존 이벤트 */
function seaStarveEvent() {
  const fm = (typeof foodMax === 'function') ? foodMax() : 100;
  const wm = (typeof waterMax === 'function') ? waterMax() : 100;
  const r = Math.random();
  SEA.starveEvents = (SEA.starveEvents || 0) + 1;
  if (r < 0.45) {
    /* 표류 물자 인양 — 더 바닥난 쪽을 채운다 */
    const wantWater = (S.water / wm) <= (S.food / fm);
    if (wantWater) {
      const a = Math.max(3, Math.round(wm * (0.12 + Math.random() * 0.06)));
      S.water = Math.min(wm, S.water + a);
      toast(T('🌊 긴급 생존 — 표류한 물통을 건졌습니다 · 물 +' + a, '🌊 Emergency — a drifting water cask · water +' + a), 3200);
    } else {
      const a = Math.max(3, Math.round(fm * (0.12 + Math.random() * 0.06)));
      S.food = Math.min(fm, S.food + a);
      toast(T('📦 긴급 생존 — 표류한 식량 상자를 건졌습니다 · 식량 +' + a, '📦 Emergency — a drifting food crate · food +' + a), 3200);
    }
  } else if (r < 0.80) {
    /* 구조선 조우 — 지나가던 상선이 식량과 물을 나눠 준다 */
    const a = Math.max(3, Math.round(fm * 0.08)), b = Math.max(3, Math.round(wm * 0.08));
    S.food = Math.min(fm, S.food + a);
    S.water = Math.min(wm, S.water + b);
    toast(T('⛵ 긴급 생존 — 구조선이 다가와 식량 +' + a + ' · 물 +' + b + '을 나눠 줍니다', '⛵ Emergency — a passing ship shares food +' + a + ' · water +' + b), 3400);
  } else {
    /* 청어 떼 — 선원들이 그물로 한 끼를 마련한다 */
    const a = Math.max(3, Math.round(fm * 0.10));
    S.food = Math.min(fm, S.food + a);
    toast(T('🐟 긴급 생존 — 수면 아래 청어 떼가 지나갑니다 · 선원들이 한 끼를 마련했습니다 (식량 +' + a + ')', '🐟 Emergency — a shoal of herring passes under the keel · the crew lands a meal (food +' + a + ')'), 3400);
  }
  try { syncHUD(); } catch (e) { }
  return true;
}
function seaStarveTick(dt) {
  if (!(typeof storesEmpty === 'function' && storesEmpty())) { SEA.starveT = 0; SEA.starveNext = 0; return; }
  SEA.starveT = (SEA.starveT || 0) + dt;
  if (!SEA.starveNext) SEA.starveNext = 7 + Math.random() * 5;
  if (SEA.starveT >= SEA.starveNext) {
    SEA.starveT = 0; SEA.starveNext = 12 + Math.random() * 8;
    seaStarveEvent();
  }
}
/* 가장 가까운 보급 가능 항구 (보급항·중소항·대도시 — 해적 은신처 제외) */
function nearestSupplyPortRaw() {
  const sh = SEA.ship; let best = null, bd = 1e9;
  for (const p of SEA.ports) {
    if (p.id === 'cove' || !p.seen) continue;
    if (SEA.near && SEA.near.id === p.id) continue;
    try { seaDockPoint(p); } catch (e) { }
    const d = seaStraightPx(sh.x, sh.y, p.dx != null ? p.dx : p.x, p.dy != null ? p.dy : p.y);
    if (d < bd) { bd = d; best = p; }
  }
  if (!best) for (const p of SEA.ports) {
    if (p.id === 'cove') continue;
    try { seaDockPoint(p); } catch (e) { }
    const d = seaStraightPx(sh.x, sh.y, p.dx != null ? p.dx : p.x, p.dy != null ? p.dy : p.y);
    if (d < bd) { bd = d; best = p; }
  }
  if (!best) return null;
  return { p: best, d: bd };
}
function nearestSupplyPort() {
  /* 2026-12-23 — 대피 목적지 고정(lock): 발동 순간 가장 가까운 항구를 한 번 정하면,
     보급이 회복되거나 그 항구에 닿기 전에는 배가 움직여도 목적지가 Bristol↔Plymouth↔Bergen 으로 바뀌지 않는다 */
  /* 2026-12-24(6차) — 어느 항구든 입항 가능 거리(SEA.near)에 들면 대피 고정을 푼다.
     (바르셀로나에 닿았는데도 '마르세유 대피' 배너가 남아 393해리로 튀던 문제) */
  if (SEA.near && SEA.warnLock && SEA.near.id !== SEA.warnLock.id) SEA.warnLock = null;
  if (SEA.warnLock && SEA.warnLock.id) {
    const p = SEA.ports.find(q => q.id === SEA.warnLock.id);
    if (p && !(SEA.near && SEA.near.id === p.id)) { try { seaDockPoint(p); } catch (e) { } return { p: p, d: seaStraightPx(SEA.ship.x, SEA.ship.y, p.dx != null ? p.dx : p.x, p.dy != null ? p.dy : p.y), locked: true, why: SEA.warnLock.why }; }
    SEA.warnLock = null;
  }
  return nearestSupplyPortRaw();
}
/* 받침 판별 조사 — '런던'+으로 / '도버'+로 (ㄹ 받침은 '로') */
function roJosa(name) {
  const t = String(name || '').trim();
  const ch = t.slice(-1);
  if (!ch) return '로';
  const c = ch.charCodeAt(0);
  if (c < 0xAC00 || c > 0xD7A3) return '로';
  const fin = (c - 0xAC00) % 28;
  return (fin === 0 || fin === 8) ? '로' : '으로';
}
/* =========================================================================
   1.1.15 — 자동항해 동적 경유 보급 (사용자 지시: 「가다가 중간에 다시 보급항 찾아야지」)
   · 출발 때 정해 둔 경유지(SEA.via 수동)에 묶이지 않는다. 목적지로 가는 동안
     계속 「남은 항로 일수(seaRouteDays) vs 남은 보급 일수(seaSupplyLeftDays)」를 다시 재서,
     모자라면 그 순간 seaViaFor 로 닿을 수 있는 가장 좋은 보급항을 새로 찾아 방향을 튼다.
   · 경유지에 닿으면 시트 없이 필요량을 자동 보급(금화가 모자라면 살 수 있는 만큼)하고
     곧바로 최종 목적지로 자동항해를 다시 건다(멀티홉 — 보급 뒤에도 모자라면 다음 경유지).
   · 닿을 수 있는 보급항이 하나도 없을 때만 경고 칩(⛔)이 뜬다.
   ========================================================================= */
const SEA_VIA_MARGIN = 0.15;   /* 자동항해 동적 경유 판정 여유(일) — 부동소수점 경계로 멈칫하지 않게 */
function seaSupplyPortName(p) { return (LANG === 'en') ? (p.en || p.name || '') : (p.name || p.ko || ''); }
/* 최종 목적지 tg — 지금 닿는 보급항 중 (지금→경유→목적지) 총 항로 일수가 가장 짧은 곳.
   triedIds(이미 들른 경유지)·excludeId(지금 붙어 있는 항구)는 제외한다. */
/* 1.1.29 (#11·#12) — 경유지 선택 단일 규칙:
   ① 보급만하면 최종 목적지까지 한 번에 닿는 항구(남은 일수 ≤ 만재 − 1.5일) 중 총 항해 일수가 가장 짧은 곳
   ② 그런 곳이 없으면 목적지까지 남은 항로가 가장 짧은 곳(최대한 전진하는 경유지)
   ③ 들어렀다 가면 오히려 목적지에서 멀어지는 항구(남은 항로 ≥ 지금 직행)는 쓰지 않는다.
   이전에는 가까운 항구만 골라 골드·보급을 여러 번 쓰며 왕복하는 일이 되풀이됐다(고아→마카오). */
function seaViaPick(tg, cands, dDirect, planMax) {
  if (!tg || !cands || !cands.length) return null;
  let fullDays = 16;
  try {
    const fm = (typeof foodMax === 'function') ? foodMax() : 100, wm = (typeof waterMax === 'function') ? waterMax() : 100;
    const fpd = (typeof foodPerDay === 'function') ? foodPerDay() : 6, wpd = (typeof waterPerDay === 'function') ? waterPerDay() : 6;
    fullDays = Math.min(fm / Math.max(0.01, fpd), wm / Math.max(0.01, wpd));
  } catch (e) { }
  const okDays = Math.max(1, fullDays - 1.5);
  let best = null, bs = 1e9, far = null, fs = 1e9, any = null, as = 1e9;
  for (const c of cands) {
    if (!c || !c.p || (tg.id && c.p.id === tg.id)) continue;
    const leg2 = seaLegDays(c.p, tg);
    const tot = c.days + leg2;
    const cand = { via: c.p, days1: c.days, days2: leg2, total: tot };
    if (tot < as) { as = tot; any = cand; }
    if (dDirect > 0 && leg2 >= dDirect) continue;
    if (planMax && tot > planMax) continue;
    if (leg2 <= okDays && tot < bs) { bs = tot; best = cand; }
    if (leg2 < fs) { fs = leg2; far = cand; }
  }
  return best || far || any;
}
function seaViaForEx(tg, triedIds, excludeId) {
  if (!tg) return null;
  const tried = triedIds || [];
  const cands = seaReachSupplyPorts(excludeId).filter(c => c.p.id !== tg.id && c.p.id !== excludeId && tried.indexOf(c.p.id) < 0);
  if (!cands.length) return null;
  let dDirect = 0; try { dDirect = seaRouteDays(tg); } catch (e) { dDirect = 0; }
  let planMax = 0;
  try { if (SEA._viaPlan && SEA._viaPlan.finalId === tg.id) planMax = SEA._viaPlan.total * 1.35; } catch (e) { }
  return seaViaPick(tg, cands, dDirect, planMax);
}
function seaViaLogAdd(o) {
  try { SEA.viaLog = SEA.viaLog || []; SEA.viaLog.push(o); if (SEA.viaLog.length > 60) SEA.viaLog.shift(); } catch (e) { }
}
/* 동적 경유 시작/전환 — SEA.via(자동) 로 기억하고 자동항해 목적지를 경유항으로 바꾼다 */
function seaViaAutoRedirect(final, viaObj, tried, days1) {
  if (!final || !viaObj) return null;
  const nmP = seaSupplyPortName(viaObj), nmT = seaSupplyPortName(final);
  const prev = (SEA.via && SEA.via.auto && SEA.via.port) ? SEA.via.port.id : null;
  SEA.via = { final: final, port: viaObj, setAt: seaGameMin(), auto: true, tried: (tried || []).slice() };
  SEA._viaTried = { finalId: final.id, ids: SEA.via.tried };
  setAutoSail(viaObj);
  try { if (typeof toastClear === 'function') toastClear(); } catch (e) { }
  try { seaSetActs(); updateAutoBanner(); } catch (e) { }
  toast(T('🔁 보급이 모자라 ' + nmP + roJosa(nmP) + ' 방향을 틉니다 — 보급 후 ' + nmT + roJosa(nmT) + ' 계속 항해',
    '🔁 Low stores — diverting to ' + nmP + ' · resupply, then on to ' + nmT), 3000);
  seaViaLogAdd({ t: Math.round(performance.now()), ev: 'redirect', from: prev, via: viaObj.id, viaDays: days1 != null ? +days1.toFixed(2) : null,
    final: final.id, gold: Math.floor(S.gold || 0), leftDays: +seaSupplyLeftDays().toFixed(2) });
  return viaObj;
}
/* 자동항해 중 매 틱 호출 — 모자라면 경유항으로 방향을 틀고, 바뀐 목적지 객체를 돌려준다 */
function seaViaTick(tg) {
  if (!SEA.auto || !tg || !tg.id || tg.id === 'serpent' || tg.id === 'cove') return null;
  if (SEA.near) return null;                         /* 항구 입항 범위 안이면 도착 처리가 우선 */
  const v = SEA.via;
  if (v && !v.auto) return null;                     /* 수동 경유(출발 시트 「경유하기」)는 기존 그대로 */
  const headingVia = !!(v && v.auto && v.port && v.final && tg.id === v.port.id);
  const final = headingVia ? v.final : tg;
  if (!final || !final.id || final.id === 'serpent') return null;
  const nowMs = performance.now();
  if (SEA._viaNextMs && nowMs < SEA._viaNextMs) return null;
  SEA._viaNextMs = nowMs + 250;
  const left = seaSupplyLeftDays();
  if (headingVia) {
    /* 경유지로 가는 중 — 그곳에 아직 닿을 수 있으면 그대로 간다. 못 닿게 되었으면 다른 경유지를 다시 찾는다 */
    let dVia = 0; try { dVia = seaRouteDays(tg); } catch (e) { dVia = 0; }
    if (dVia <= left + 1e-6) return null;
  }
  let dFinal = 0; try { dFinal = seaRouteDays(final); } catch (e) { return null; }
  if (dFinal <= left + SEA_VIA_MARGIN) return null;   /* 남은 보급으로 닿는다 — 경유 불필요 */
  /* 경유지 탐색은 비싸다(항구마다 A* 한 번) — 실패 뒤에는 잠깐 쉰다 */
  if (!headingVia && SEA._viaSearchMs && nowMs - SEA._viaSearchMs < 1500) return null;
  SEA._viaSearchMs = nowMs;
  const tried = (SEA._viaTried && SEA._viaTried.finalId === final.id) ? SEA._viaTried.ids : [];
  /* 1.1.29 (#12) — 처음 안내한 항로(목적지까지 예상 일수)를 기억해 두고 경유지 선택의 상한으로 쓴다 */
  try {
    if (!SEA._viaPlan || SEA._viaPlan.finalId !== final.id) {
      if (!headingVia && (!SEA.via || !SEA.via.auto)) SEA._viaPlan = { finalId: final.id, total: seaRouteDays(final) };
    }
  } catch (e) { }
  const via = seaViaForEx(final, tried, SEA.dockLock || null);
  if (!via) { seaViaLogAdd({ t: Math.round(nowMs), ev: 'none', final: final.id, leftDays: +left.toFixed(2), dFinal: +dFinal.toFixed(2), tried: tried.slice() }); return null; }
  seaViaAutoRedirect(final, via.via, tried, via.days1);
  return via.via;
}
/* 동적 경유지 도착 — 시트 없이 자동 보급(가능한 만큼) → 최종 목적지로 자동항해 재개. 처리했으면 true */
function seaViaAutoArrive(tg) {
  const v = SEA.via;
  if (!v || !v.auto || !v.port || !v.final || !tg || v.port.id !== tg.id) return false;
  const final = v.final, port = v.port;
  const tried = (v.tried || []).concat([port.id]);
  SEA.via = null;
  let need = null; try { need = seaTripSupplyNeed(final); } catch (e) { need = null; }
  let buyF = 0, buyW = 0, cost = 0;
  if (need) {
    const gold = Math.floor(S.gold || 0);
    if (gold >= need.cost) { buyF = need.buyF; buyW = need.buyW; cost = need.cost; }
    else { const aff = seaAffordableFill(need, gold); buyF = aff.buyF; buyW = aff.buyW; cost = aff.cost; }
    if (gold < cost) { buyF = 0; buyW = 0; cost = 0; }
    if (buyF + buyW > 0 && cost > 0) {
      S.gold -= cost;
      S.food = Math.min(need.fm, Math.max(S.food || 0, (S.food || 0) + buyF));
      S.water = Math.min(need.wm, Math.max(S.water || 0, (S.water || 0) + buyW));
      try { if (typeof goldWhy === 'function') goldWhy('보급', 'resupply'); } catch (e) { }
    } else { buyF = 0; buyW = 0; cost = 0; }
  }
  SEA.lastRestock = { gold: cost, food: buyF, water: buyW, target: final.id, goldLeft: S.gold, via: port.id, auto: true };
  try { syncHUD(); } catch (e) { }
  /* 곧바로 최종 목적지로 계속 항해 (setAutoSail 의 기본 토스트 대신 한 줄 요약) */
  setAutoSail(final);
  SEA._viaTried = { finalId: final.id, ids: tried };
  SEA._viaSearchMs = 0; SEA._viaNextMs = 0;
  try { if (typeof toastClear === 'function') toastClear(); } catch (e) { }
  try { seaSetActs(); updateAutoBanner(); } catch (e) { }
  const nmP = seaSupplyPortName(port), nmT = seaSupplyPortName(final);
  if (buyF + buyW > 0) toast(T('🍗 ' + nmP + ' 보급 완료 · ' + nmT + roJosa(nmT) + ' 계속 항해', '🍗 Resupplied at ' + nmP + ' · sailing on to ' + nmT), 3000);
  else toast(T('⚠️ ' + nmP + ' — 금화가 모자라 보급 없이 ' + nmT + roJosa(nmT) + ' 계속 항해', '⚠️ ' + nmP + ' — not enough gold; sailing on to ' + nmT), 2800);
  seaViaLogAdd({ t: Math.round(performance.now()), ev: 'arrive', via: port.id, final: final.id, buyF: buyF, buyW: buyW, cost: cost, gold: Math.floor(S.gold || 0),
    food: Math.round(S.food || 0), water: Math.round(S.water || 0), leftDays: +seaSupplyLeftDays().toFixed(2), tried: tried.slice() });
  return true;
}
/* 2026-12-24(7차) — 바다 화면 배너 세로 정렬 → 1.1.15 개편:
   자동항해 칩·보급 경고 칩·토스트를 나침반(#seaLeft)과 미니맵(#seaRight) 사이의 상단 중앙 빈 띠에
   얇게 세로로 쌓는다. 배는 「보이는 창」(470u ~ CH-404u) 한가운데에 그려지므로 이 띠(≈206~460u)는
   배·조타륜·하단 칩·나침반·미니맵 어느 것도 가리지 않는다. */
function seaBannerLayout() {
  try {
    if (typeof S === 'undefined' || !S || S.mode !== 'sea') return;
    if (document.querySelector('.modal:not(.hidden)')) return;    /* 시트가 열려 있으면 토스트는 .overmodal 규칙(맨 위)에 맡긴다 */
    const st = document.getElementById('stage'); if (!st) return;
    const sr = st.getBoundingClientRect();
    const u = parseFloat(getComputedStyle(st).getPropertyValue('--u')) || 0.545;
    const vis = (el) => !!el && getComputedStyle(el).display !== 'none' && !el.classList.contains('hidden');
    let x0 = 204, x1 = 534, y0 = 210;
    try {
      const le = document.getElementById('seaLeft'), ri = document.getElementById('seaRight');
      if (le && vis(le)) { const r = le.getBoundingClientRect(); const v = Math.ceil((r.right - sr.left) / u) + 3; if (v > 80 && v < 420) x0 = v; }
      if (ri && vis(ri)) { const r = ri.getBoundingClientRect(); const v = Math.floor((r.left - sr.left) / u) - 3; if (v > 260 && v < 700) x1 = v; }
      const shd = document.getElementById('seahud'); if (shd && vis(shd)) { const v = Math.ceil((shd.getBoundingClientRect().top - sr.top) / u); if (v > 100 && v < 320) y0 = v + 4; }
    } catch (e) { }
    const maxW = Math.max(180, x1 - x0);
    const cx = Math.round((x0 + x1) / 2);
    let floor = y0 + 245;
    try {
      const gb = document.getElementById('m9goal');
      if (gb && !gb.classList.contains('hidden') && gb.classList.contains('sea')) {
        const v = (gb.getBoundingClientRect().top - sr.top) / u;
        if (v > y0 + 60) floor = Math.min(floor, v - 3);
      }
    } catch (e) { }
    const toastEl = document.getElementById('toast');
    const els = ['autobanner', 'nightbanner', 'seaWarn', 'toast'].map(id => document.getElementById(id));
    let y = y0;
    for (const el of els) {
      if (!el) continue;
      const isToast = el === toastEl;
      if (isToast) { if (!el.classList.contains('show')) { el.style.maxWidth = ''; continue; } }
      else if (!vis(el)) { el.style.maxWidth = ''; continue; }
      el.style.left = 'calc(var(--u)*' + cx + ')';
      el.style.top = 'calc(var(--u)*' + Math.round(y) + ')';
      el.style.maxWidth = 'calc(var(--u)*' + maxW + ')';
      el.classList.remove('seatight');
      const h = Math.ceil((el.offsetHeight || 0) / u);
      y += h + 5;
    }
    /* 칩 스택이 목표 배지(#m9goal.sea) 위 띠를 넘으면 토스트부터 한 단계 더 줄인다 */
    if (toastEl && toastEl.classList.contains('show')) {
      if (y - 5 > floor) { toastEl.style.fontSize = 'calc(var(--u)*13.5)'; toastEl.style.padding = 'calc(var(--u)*3) calc(var(--u)*10)'; }
      else { toastEl.style.fontSize = ''; toastEl.style.padding = ''; }
    }
  } catch (e) { }
}

/* 지중해·북해 물빛은 29c_sea_land.js 의 해역 마스크(seaRegionAt)로 칠한다.
   보로노이(항구 최근접) 방식은 바다 한가운데 직선 경계가 생겨 폐기했다. */

/* ---- 2026-12-18: 대양 육지 텍스처(04d·04e) 온디맨드 — 바다에 들어가기 전 로드·디코딩 보장 ----
   두 파일은 이제 초기 defer 목록에 없다. 항구에 머무는 동안 미리 받아 두고(40_battle.js),
   아직 준비되지 않은 채 바다로 나갈 때는 검은 페이드를 유지한 채 다 받은 뒤 원래 enter 를 실행한다. */
(function () {
  const _seaEnter = SCENES.sea.enter;
  SCENES.sea.enter = function (o) {
    let ok = true;
    try { ok = (typeof seaTexReady === 'function') ? seaTexReady() : true; } catch (e) { ok = true; }
    if (ok || typeof ensureSeaTexLoaded !== 'function') return _seaEnter.call(this, o);
    const self = this, args = arguments;
    let hold = false;
    try { if (typeof FADE !== 'undefined' && FADE.dir === -1) { FADE.dir = 0; FADE.a = 1; hold = true; } } catch (e) { }
    try { toast(T('대양 지도를 펼치는 중…', 'Unfolding the ocean chart…'), 1600); } catch (e) { }
    const go = () => {
      try { _seaEnter.apply(self, args); } catch (e) { }
      finally { if (hold) { try { FADE.a = 0.999; FADE.dir = -1; } catch (e) { } } }
    };
    ensureSeaTexLoaded().then(go, go);
  };
})();

/* =========================================================================
   2026-12-26(1.0.6) — 식량·물 생존 시스템 (경고 → 도달 가능한 대체 보급항 → 경유 보급 → 유예 → 게임오버)
   · 사전 경고: 남은 식량·물(짧은 쪽) ≤ 3일, 또는 목적지까지 A* 바다 항로 소요 일수 > 남은 일수
   · 대체 보급항: 실제 A* 항로 소요 일수 ≤ 남은 식량·물 일수 를 만족하는 가까운 발견 항구만 안내
     (하나도 없으면 「현재 남은 물자로 닿을 수 있는 보급항 없음」이라고 정직하게 표시)
   · 멀티홉: 목표가 남은 물자보다 멀면 [보급항 경유하기] — 경유항 도착 → 원탭 보급 → 계속 출항
   · 고갈: 즉사 아님 — 게임 내 60시간(2.5일) 유예(위험 배지에 남은 유예 시간) → 유예 끝까지 못 채우면 난파 게임오버
   ========================================================================= */
const SEA_WARN_DAYS = 3;
const SEA_GRACE_HOURS = 60;

function seaGameMin() { return ((S.year * 360 + (S.mon - 1) * 30 + S.day) * 1440) + (S.min || 0); }
function _seaPathPx(sx, sy, tg) {
  let px = 0, ok = false;
  try {
    if (!isFinite(tg.dx) || !isFinite(tg.dy)) seaDockPoint(tg);
    const path = navPlanTo(tg, sx, sy);
    if (path && path.length) {
      let cx = sx, cy = sy;
      for (const w of path) {
        let dx = w.x - cx; if (dx > SEA.W / 2) dx -= SEA.W; if (dx < -SEA.W / 2) dx += SEA.W;
        px += Math.hypot(dx, w.y - cy); cx = w.x; cy = w.y;
      }
      ok = px > 0;
    }
  } catch (e) { ok = false; }
  if (!ok) px = seaStraightPx(sx, sy, tg.dx != null ? tg.dx : tg.x, tg.dy != null ? tg.dy : tg.y);
  return px;
}
function seaRoutePx(tg, fromX, fromY) {
  if (!tg) return 0;
  try { if (!isFinite(tg.dx) || !isFinite(tg.dy)) seaDockPoint(tg); } catch (e) { }
  const fx = (fromX != null) ? fromX : SEA.ship.x, fy = (fromY != null) ? fromY : SEA.ship.y;
  const key = (tg.id || (Math.round(tg.x) + ',' + Math.round(tg.y))) + '|' + Math.round(fx / 24) + ',' + Math.round(fy / 24);
  SEA.rtCache = SEA.rtCache || {};
  if (SEA.rtCache[key] != null) return SEA.rtCache[key];
  const px = _seaPathPx(fx, fy, tg);
  if (Object.keys(SEA.rtCache).length > 600) SEA.rtCache = {};
  SEA.rtCache[key] = px;
  return px;
}
function seaRouteDays(tg, fromX, fromY) { return seaRoutePx(tg, fromX, fromY) / supplyDayPx(); }
function seaLegDays(a, b) {
  if (!a || !b) return 0;
  try { seaDockPoint(a); seaDockPoint(b); } catch (e) { }
  return _seaPathPx(a.dx, a.dy, b) / supplyDayPx();
}
function seaSupplyLeftDays() { return Math.min(foodDays(), waterDays()); }
function seaCanReachNow(tg, left) {
  if (!tg) return false;
  left = (left != null) ? left : seaSupplyLeftDays();
  return seaRouteDays(tg) <= left + 1e-6;
}
/* 지금 남은 식량·물로 항로 기준 닿을 수 있는 보급 가능 항구 (발견된 항구 · 해적 은신처 제외) */
function seaReachSupplyPorts(excludeId) {
  const left = seaSupplyLeftDays();
  const hereId = (SEA.near && SEA.near.id) || excludeId || null;
  const out = [];
  for (const p of SEA.ports) {
    if (p.id === 'cove' || !p.seen || p.id === hereId) continue;
    const px = seaRoutePx(p), days = px / supplyDayPx();
    if (days <= left + 1e-6) out.push({ p: p, days: days, px: px });
  }
  out.sort((a, b) => a.days - b.days || a.px - b.px);
  return out;
}
/* 최종 목적지 tg — 지금 닿는 보급항 중 (지금→경유→목적지) 총 항로 일수가 가장 짧은 경유지 */
function seaViaFor(tg) {
  if (!tg) return null;
  const cands = seaReachSupplyPorts();
  if (!cands.length) return null;
  let dDirect = 0; try { dDirect = seaRouteDays(tg); } catch (e) { dDirect = 0; }
  return seaViaPick(tg, cands, dDirect, 0);
}
/* 경유 보급 — 지금 닿는 보급항으로 자동항해, 도착하면 최종 목적지로 이어서 출항 */
function seaSetVia(finalTg, viaPort) {
  if (!finalTg || !viaPort) return false;
  SEA.via = { final: finalTg, port: viaPort, setAt: seaGameMin() };
  seaAutoSailGo(viaPort);
  try { toast(T('🔁 경유 보급 — ' + (viaPort.name || '') + ' 로 먼저 향합니다. 닿으면 보급하고 「' + (finalTg.name || finalTg.ko || '') + '」로 계속 출항합니다.', '🔁 Via port — heading for ' + (viaPort.en || viaPort.name) + ' first. Resupply there, then sail on to ' + (finalTg.en || finalTg.name || '') + '.'), 3200); } catch (e) { }
  return true;
}
function seaViaArrive() {
  const v = SEA.via; if (!v || !v.final) return;
  SEA.via = null;
  const p = v.port, tg = v.final;
  const nmP = (LANG === 'en') ? (p.en || p.name) : p.name;
  const nmT = (LANG === 'en') ? (tg.en || tg.name || '') : (tg.name || tg.ko || '');
  let need = null; try { need = seaTripSupplyNeed(tg); } catch (e) { }
  const buyN = need ? (need.buyF + need.buyW) : 0;
  const cost = need ? need.cost : 0;
  const gold = Math.floor(S.gold || 0);
  let html = '<div style="font-size:calc(var(--u)*16.5);color:#e6d6b0;line-height:1.5">' +
    T('🔁 <b>' + nmP + '</b> 에 닿았습니다 — 경유 보급항입니다.<br>여기서 보급하고 <b>' + nmT + '</b> 로 계속 출항하세요.', '🔁 You have reached <b>' + nmP + '</b> — your via port.<br>Resupply here, then sail on to <b>' + nmT + '</b>.') + '</div>';
  html += '<div class="trcard" style="margin-top:calc(var(--u)*8)">' +
    '<div class="trkv"><span>' + T('식량', 'Food') + '</span><b>' + Math.round(S.food || 0) + ' / ' + Math.round(need ? need.fm : foodMax()) + ' · ' + daysTxt(foodDays()) + '</b></div>' +
    '<div class="trkv"><span>' + T('물', 'Water') + '</span><b>' + Math.round(S.water || 0) + ' / ' + Math.round(need ? need.wm : waterMax()) + ' · ' + daysTxt(waterDays()) + '</b></div>' +
    (need ? '<div class="trkv"><span>' + T('「' + nmT + '」까지 필요', 'Needed for ' + nmT) + '</span><b>' + T('식량 +' + need.buyF + ' · 물 +' + need.buyW + ' (' + num(cost) + ' G)', 'food +' + need.buyF + ' · water +' + need.buyW + ' (' + num(cost) + ' G)') + '</b></div>' : '') +
    '</div>';
  const btns = [];
  if (need && buyN > 0) btns.push([T('🍗 채우고 계속 출항 (' + num(cost) + ' G)', '🍗 Restock & sail on (' + num(cost) + ' G)'), () => { seaRestockAndSail(tg, need); }, gold >= cost ? 'primary' : 'ghost']);
  btns.push([T('그대로 「' + nmT + '」로 계속', 'Sail on to ' + nmT + ' as we are'), () => { try { closeSheet(); } catch (e) { } seaAutoSailAsk(tg); }, (need && buyN > 0 && gold >= cost) ? 'ghost' : 'primary']);
  btns.push([T('여기서 멈추기 (입항)', 'Stop here (enter port)'), () => { try { closeSheet(); } catch (e) { } try { seaEnterPort(p); } catch (e) { } }, 'ghost']);
  openSheet(T('🔁 경유 보급항 도착 · ' + nmP, '🔁 Via port reached · ' + nmP), html, btns);
}
/* ---- 고갈 유예 → 게임오버 ---- */
function seaGraceInfo() {
  const f0 = (S.food || 0) <= 0.001, w0 = (S.water || 0) <= 0.001;
  const crit = f0 || w0;
  let leftH = SEA_GRACE_HOURS, usedH = 0;
  if (crit && SEA.grace) {
    usedH = Math.max(0, (seaGameMin() - SEA.grace.min0) / 60);
    leftH = Math.max(0, SEA_GRACE_HOURS - usedH);
  }
  return { crit: crit, f0: f0, w0: w0, leftH: leftH, usedH: usedH };
}
function seaStarveTick(dt) {
  if (SEA.over) return;
  const gi = seaGraceInfo();
  if (!gi.crit) { SEA.grace = null; SEA.starveT = 0; SEA.starveNext = 0; SEA._starveStage = 0; return; }
  if (!SEA.grace) {
    SEA.grace = { min0: seaGameMin() };
    const who = (gi.f0 && gi.w0) ? T('식량·물', 'Food & water') : (gi.f0 ? T('식량', 'Food') : T('물', 'Water'));
    toast(T('🚨 ' + who + '이 바닥났습니다 — 선원 사기가 돈하고 빌을 깎입니다. 유예 ' + Math.round(SEA_GRACE_HOURS / 24 * 10) / 10 + '일 안에 보급하지 못하면 난파합니다. 닿을 수 있는 보급항으로!',
      '🚨 ' + who + ' has run out — the crew’s morale and speed slip. You have ' + (Math.round(SEA_GRACE_HOURS / 24 * 10) / 10) + ' days to resupply or she founders. Make for any reachable port!'), 3800);
    SEA._starveStage = 1;
  }
  /* 1.1.29 (#12) — 단계가 올라갈 때 한 번씩 알린다 */
  const _stg = seaStarveStage();
  if (_stg > (SEA._starveStage || 1)) {
    SEA._starveStage = _stg;
    toast(T('😠 선원들 사기가 더 떨어졌습니다 — 항해 속도 ' + Math.round((1 - seaStarveSpeedMul()) * 100) + '% · 전투력 ' + Math.round((1 - seaStarveBattleMul()) * 100) + '% 감소',
      '😠 The crew’s morale falls further — speed −' + Math.round((1 - seaStarveSpeedMul()) * 100) + '% · fighting −' + Math.round((1 - seaStarveBattleMul()) * 100) + '%'), 3000);
  } else if (!SEA.grace) { /* noop */ }
  const g2 = seaGraceInfo();
  if (g2.leftH <= 0) { seaShipwreck(); }
}
function seaShipwreck() {
  if (SEA.over) return;
  SEA.over = 1;
  try { SEA.auto = false; NAV.path = null; if (typeof updateAutoBanner === 'function') updateAutoBanner(); if (typeof seaSetActs === 'function') seaSetActs(); } catch (e) { }
  const pid = SEA.departPort || SEA.lastPort || 'london';
  const p = SEA.ports.find(q => q.id === pid);
  const nmP = p ? ((LANG === 'en') ? (p.en || p.name) : p.name) : '런던';
  const gi = seaGraceInfo();
  const who = (gi.f0 && gi.w0) ? T('식량과 물', 'food and water') : (gi.f0 ? T('식량', 'food') : T('물', 'water'));
  let el = document.getElementById('seaOver');
  if (!el) { el = document.createElement('div'); el.id = 'seaOver'; document.getElementById('stage').appendChild(el); }
  el.innerHTML =
    '<div class="so-in">' +
      '<div class="so-ttl">🌊 ' + T('난파 · 조난', 'Shipwreck') + '</div>' +
      '<div class="so-sub">' + T(who + '이 바닥난 채 유예 ' + Math.round(SEA_GRACE_HOURS / 24 * 10) / 10 + '일을 버텼지만, 끝내 보급항에 닿지 못하고 배가 난파했습니다.', 'With ' + who + ' gone the crew lasted ' + (Math.round(SEA_GRACE_HOURS / 24 * 10) / 10) + ' days, but no port was reached and she went down.') + '</div>' +
      '<div class="so-kv"><span>' + T('날짜', 'Date') + '</span><b>' + S.year + '.' + String(S.mon).padStart(2, '0') + '.' + String(S.day).padStart(2, '0') + '</b></div>' +
      '<div class="so-kv"><span>' + T('금화', 'Gold') + '</span><b>' + num(Math.floor(S.gold || 0)) + ' G</b></div>' +
      '<div class="so-kv"><span>' + T('최근 항구', 'Last port') + '</span><b>' + nmP + '</b></div>' +
      '<button type="button" id="seaOverRetry" class="so-btn">⚓ ' + T('최근 항구에서 다시 시작', 'Restart at the last port') + '</button>' +
      '<button type="button" id="seaOverTitle" class="so-btn ghost">' + T('타이틀로', 'To title') + '</button>' +
    '</div>';
  el.classList.remove('hidden');
  const b1 = document.getElementById('seaOverRetry');
  if (b1) b1.onclick = () => seaShipwreckRestart();
  const b2 = document.getElementById('seaOverTitle');
  if (b2) b2.onclick = () => seaShipwreckTitle();
}
function seaShipwreckClear() {
  SEA.over = 0; SEA.grace = null; SEA.starveT = 0; SEA.starveNext = 0; SEA.via = null; SEA._viaTried = null; SEA.rtCache = {};
  const el = document.getElementById('seaOver'); if (el) el.classList.add('hidden');
}
function seaShipwreckRestart() {
  seaShipwreckClear();
  S.food = foodMax(); S.water = waterMax();
  try { if (typeof m5CrewRestore === 'function') m5CrewRestore(); } catch (e) { }
  try { if (typeof syncHUD === 'function') syncHUD(); } catch (e) { }
  const pid = SEA.departPort || SEA.lastPort || 'london';
  const p = SEA.ports.find(q => q.id === pid) || SEA.ports.find(q => q.id === 'london');
  SEA.lastPort = p ? p.id : 'london'; SEA.departPort = SEA.lastPort;
  /* seaEnterPort 가 스스로 fadeTo 로 씬을 바꾼다(중첩 fadeTo 는 콜백이 지워지므로 직접 호출) */
  try {
    if (p) seaEnterPort(p);
    else if (typeof seaReturnPort === 'function') seaReturnPort();
  } catch (e) { }
  try { toast(T('⚓ 최근 항구에서 다시 시작합니다 — 식량·물을 가득 채웠습니다', '⚓ Restarting at your last port — stores and water refilled'), 2800); } catch (e) { }
}
function seaShipwreckTitle() {
  seaShipwreckClear();
  fadeTo(() => {
    try { if (typeof closeSheet === 'function') closeSheet(); } catch (e) { }
    try { if (typeof bootTitle === 'function') bootTitle(); } catch (e) { }
    try { if (typeof uiMode === 'function') uiMode('title'); } catch (e) { }
  });
}
/* 경고 배지용: 지금 닿을 수 있는 가장 가까운(항로 기준) 보급항 — 없으면 null */
function seaReachWarnPort() {
  const list = seaReachSupplyPorts();
  if (!list.length) return null;
  const first = list[0];
  return { p: first.p, days: first.days, px: first.px, list: list };
}
function seaWarnSailReach() {
  const r = seaReachWarnPort(); if (!r) { toast(T('지금 남은 물자로 닿을 수 있는 보급항이 없습니다', 'No supply port is reachable on your current stores'), 2400); return null; }
  setAutoSail(r.p);
  try { closeSheet(); } catch (e) { }
  const left = (typeof foodDays === 'function') ? (daysTxt(foodDays()) + ' · ' + daysTxt(waterDays())) : '';
  toast(T('🧭 ' + r.p.name + ' 방향으로 자동항해 — 항로 ' + r.days.toFixed(1) + '일 · 남은 ' + left, '🧭 Auto-sail for ' + (r.p.en || r.p.name) + ' — ' + r.days.toFixed(1) + ' d by sea · left ' + left), 2600);
  return r.p;
}
/* 보급 경고 칩 — 1.1.15: 얇은 1줄 칩(나침반·미니맵 사이 상단 중앙). ① 고갈(crit — 유예 시간) ② 20%·3일 이하(low)
   ③ 자동항해 목적지에 못 닿는데 경유항도 없을 때(⛔). 자동항해 중 보급이 모자라면 동적 경유(seaViaTick)가
   알아서 보급항으로 향하므로 그때는 띄우지 않는다. 버튼 [⚓ 항구] = 지금 닿을 수 있는 가장 가까운(항로 기준) 보급항으로 자동항해. */
function seaSupplyUI() {
  const w = document.getElementById('seaWarn'); if (!w) return;
  if (S.mode !== 'sea' || SEA.over) { w.classList.remove('show', 'crit'); return; }
  const fm = (typeof foodMax === 'function') ? foodMax() : 100;
  const wm = (typeof waterMax === 'function') ? waterMax() : 100;
  if (SEA.near) { if (w.classList.contains('show')) w.classList.remove('show', 'crit'); return; }
  const gi = seaGraceInfo();
  const crit = gi.crit;
  const fD = foodDays(), wD = waterDays(), minD = Math.min(fD, wD);
  const fl = S.food <= fm * 0.2 + 0.001 || fD <= SEA_WARN_DAYS, wl = S.water <= wm * 0.2 + 0.001 || wD <= SEA_WARN_DAYS;
  let autoShort = false, viaActive = false;
  try {
    if (SEA.auto && SEA.target && SEA.target.id && SEA.target.id !== 'serpent') {
      viaActive = !!(SEA.via && SEA.via.auto);
      if (!viaActive) autoShort = seaRouteDays(SEA.target) > minD + 1e-6;
    }
  } catch (e) { }
  if (!crit && !fl && !wl && !autoShort) { if (w.classList.contains('show')) w.classList.remove('show', 'crit'); return; }
  const np = seaReachWarnPort();
  const txt = document.getElementById('seaWarnTxt'), btn = document.getElementById('seaWarnBtn');
  const pname = seaSupplyPortName;
  let txtHtml = '', btnTxt = '';
  if (crit) {
    const who = (gi.f0 && gi.w0) ? T('식량·물', 'Food & water') : (gi.f0 ? T('식량', 'Food') : T('물', 'Water'));
    const lh = gi.leftH, dh = Math.floor(lh), mh = Math.round((lh - dh) * 60);
    const lhTxt = (dh >= 24) ? T(Math.floor(dh / 24) + '일 ' + (dh % 24) + '시간', Math.floor(dh / 24) + 'd ' + (dh % 24) + 'h') : T(dh + '시간 ' + mh + '분', dh + 'h ' + mh + 'm');
    txtHtml = T('🚨 ' + who + ' 바닥! 유예 ' + lhTxt, '🚨 ' + who + ' gone! ' + lhTxt + ' left');
    btnTxt = np ? T('🚨 ' + pname(np.p), '🚨 ' + pname(np.p)) : '';
  } else if (np) {
    txtHtml = T('⚠️ 보급 부족 · ' + pname(np.p) + ' ' + np.days.toFixed(1) + '일', '⚠️ Low · ' + pname(np.p) + ' ' + np.days.toFixed(1) + ' d');
    btnTxt = T('⚓ ' + pname(np.p), '⚓ ' + pname(np.p));
  } else {
    txtHtml = T('⛔ 닿을 수 있는 보급항 없음 · 남은 ' + minD.toFixed(1) + '일', '⛔ No supply port reachable · ' + minD.toFixed(1) + ' d left');
    btnTxt = '';
  }
  if (txt) txt.innerHTML = '<b>' + txtHtml + '</b>';
  if (btn) {
    if (np && btnTxt) {
      btn.textContent = btnTxt;
      btn.onclick = (e) => { if (e) e.stopPropagation(); seaWarnSailReach(); };
      btn.classList.remove('hidden');
    } else {
      btn.textContent = ''; btn.onclick = null; btn.classList.add('hidden');
    }
  }
  w.classList.add('show'); w.classList.toggle('crit', crit);
  try { seaBannerLayout(); } catch (e) { }
}
