/* ---- room acts — 조선공 하킨·상인 웰스·출항 시트 ---- */
function shipyardActs() {
  setActs([
    { id: 'act', kind: 'act', label: '대화하기', icon: 'compass', fn: () => { if (ROOMST.shipyard.near) hakinTalk(); else toast(T('목수 하킨에게 가까이 가세요', 'Step closer to Hakin the shipwright')); } },
    { id: 'fix', kind: 'chip', label: '수리', icon: 'hammer', fn: () => hakinRepairSheet() },
    { id: 'mod', kind: 'chip', label: T('선박 개조', 'Ship refit'), icon: 'hammer', fn: () => openShipyardMod('mod') },
    { id: 'look', kind: 'chip', label: T('외형 커스텀', 'Exterior look'), icon: 'compass', fn: () => openShipyardMod('look') },
    { id: 'out', kind: 'chip', label: '나가기', icon: 'chest', brass: true, fn: () => fadeTo(() => SCENES.port.enter({ at: portDoor('shipyard') })) },
    { id: 'menu', kind: 'chip', label: '메뉴', icon: 'chest', fn: openMenu },
  ]);
}
function tradeActs() {
  setActs([
    { id: 'act', kind: 'act', label: '대화하기', icon: 'compass', fn: () => { if (ROOMST.trade.near) wellsTalk(); else toast(T('상인 웰스에게 가까이 가세요', 'Step closer to Wesley Wells')); } },
    { id: 'trade', kind: 'act', label: T('교역하기', 'Trade'), icon: 'coin', fn: () => openTradeSheet('london', 'buy') },
    { id: 'buy', kind: 'chip', label: T('보급', 'Supplies'), icon: 'meat', fn: () => wellsSupplySheet() },
    { id: 'out', kind: 'chip', label: T('나가기', 'Leave'), icon: 'chest', brass: true, fn: () => fadeTo(() => SCENES.port.enter({ at: portDoor('warehouse') })) },
    { id: 'menu', kind: 'chip', label: '메뉴', icon: 'chest', fn: openMenu },
  ]);
}

function shipStatusHTML() {
  const hp = Math.round(S.hull / S.hullMax * 100);
  const sp = Math.round((S.sailHp || 0) / (S.sailMax || 200) * 100);
  return '<p>' + T('선체 ', 'Hull ') + '<b class="gold">' + Math.round(S.hull) + ' / ' + S.hullMax + '</b> (' + hp + '%)</p>' +
    '<p>' + T('돛 ', 'Sails ') + '<b class="gold">' + Math.round(S.sailHp || 0) + ' / ' + (S.sailMax || 200) + '</b> (' + sp + '%)</p>' +
    '<p>' + T('예비 목재 ', 'Spare timber ') + '<b class="gold">' + (S.planks || 0) + ' / ' + (S.planksMax || 5) + '</b></p>' +
    '<p>' + T('금화 ', 'Gold ') + '<b class="gold">' + num(S.gold) + ' G</b></p>';
}
function hakinTalk() {
  say(T('늙은 목수 하킨', 'Hakin, the old shipwright'), T('선장, 이 배는 아직 쓸 만하네. 다만 목재는 물처럼 쓰면 안 되지. 해상에서 수리할 때 쓸 예비 목재도 챙겨 두게.', 'Captain, this ship still has life in her. Only do not spend timber like water — keep spare planks aboard for repairs at sea.'), [
    { label: T('예비 목재 보충 (150 G)', 'Restock spare timber (150 G)'), icon: 'chest', fn: hakinWood },
    { label: T('함선 상태 보기', 'Ship condition'), icon: 'chart', fn: () => openSheet(T('호크의 캐러벨 · 상태', 'The Hawk’s caravel · condition'), shipStatusHTML(), [['고맙습니다', () => { closeSheet(); hakinTalk(); }, 'primary']]) },
    { label: T('새 배 고르기 (5클래스)', 'Choose a ship (5 classes)'), icon: 'compass', fn: () => { openShipDock(); } },
    { label: T('함대 편성 · 매도', 'Fleet formation & sell ships'), icon: 'compass', fn: () => { closeDialog(); openFleetSheet(); } },
    { label: T('닫기', 'Close'), fn: closeDialog },
  ], T('조선공 · 하킨', 'Shipwright · Hakin'));
}
function hakinRepairSheet() {
  const full = S.hull >= S.hullMax && (S.sailHp || 0) >= (S.sailMax || 200);
  const cost = (typeof m6RepairCost === 'function') ? m6RepairCost(300) : 300;
  openSheet(T('조선소 · 선체 수리', 'Shipyard · Hull repair'),
    shipStatusHTML() + '<div class="sep"></div><p>' + T('선체와 돛을 <b class="gold">완전히</b> 수리합니다. 비용 <b class="gold">' + num(cost) + ' G</b> · 소요 4시간', 'Restores hull and sails <b class="gold">completely</b>. Cost <b class="gold">' + num(cost) + ' G</b> · 4 hours') + '</p>' +
    (cost < 300 ? '<p style="font-size:calc(var(--u)*16);color:#8ee39a">' + T('조선공·작위 우대 -' + (300 - cost) + ' G', 'Shipwright/rank discount −' + (300 - cost) + ' G') + '</p>' : ''),
    [[full ? T('이미 완전합니다', 'Already sound') : T('수리하기 (' + num(cost) + ' G)', 'Repair (' + num(cost) + ' G)'), () => {
      if (full) { toast(T('선체가 이미 온전합니다', 'The hull is already sound')); return; }
      if (S.gold < cost) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
      S.gold -= cost; S.hull = S.hullMax; S.sailHp = S.sailMax;
      advanceTime(240); syncHUD(); closeSheet(); toast(T('선체와 돛을 완전히 수리했습니다 — 선체 ' + Math.round(S.hull) + '/' + S.hullMax + ' (' + Math.round(S.hull / S.hullMax * 100) + '%)', 'Hull and sails fully repaired — hull ' + Math.round(S.hull) + '/' + S.hullMax + ' (' + Math.round(S.hull / S.hullMax * 100) + '%)'), 2400); hakinTalk();
    }, 'primary'], ['닫기', closeSheet, 'ghost']]);
}
function hakinWood() {
  const max = S.planksMax || 5;
  if ((S.planks || 0) >= max) { toast(T('예비 목재가 이미 가득합니다', 'Spare timber is already full')); return; }
  if (S.gold < 150) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
  S.gold -= 150; S.planks = max;
  syncHUD(); closeSheet();
  toast(T('예비 목재 ' + max + '개를 실었습니다', 'Loaded ' + max + ' spare planks'));
  say(T('늙은 목수 하킨', 'Hakin, the old shipwright'), T('목재는 다 실어 두었네. 해상에서 수리할 때 한 번에 하나씩 나갈 테니 아껴 쓰게.', 'Your timber is all stowed. At sea a repair takes one plank at a time, so spend them wisely.'), [
    { label: '고맙습니다', fn: () => { closeDialog(); hakinTalk(); } },
  ], T('조선공 · 하킨', 'Shipwright · Hakin'));
}
function wellsTalk() {
  trInit();
  say(T('상인 웨슬리 웰스', 'Wesley Wells, merchant'), T('런던 교역소에 온 걸 환영하네, 호크 선장. 식량과 물, 향신료까지 — 배에 실을 만한 건 다 있지.', 'Welcome to the London trade house, Captain Hawk. Food and water, spice — whatever a ship can carry, I have it.'), [
    { label: T('시세표 보기', 'Price board'), icon: 'chart', fn: () => { closeDialog(); openTradeSheet('london', 'prices'); } },
    { label: T('항구 투자 — 발전도 Lv.' + trLevel('london'), 'Port investment — Lv.' + trLevel('london')), icon: 'chest', fn: () => { closeDialog(); openTradeSheet('london', 'invest'); } },
    { label: T('🍗 1탭 가득 보급 (' + supplyFillCost() + ' G)', '🍗 One-tap resupply (' + supplyFillCost() + ' G)'), icon: 'meat', fn: () => { if (supplyFillAll()) wellsSupplySheet(); } },
    { label: T('식량 보급 +20 (' + supplyPrice(20, 0) + ' G)', 'Food +20 (' + supplyPrice(20, 0) + ' G)'), icon: 'meat', fn: () => wellsBuy('food', supplyPrice(20, 0), 20) },
    { label: T('물 보급 +20 (' + supplyPrice(0, 20) + ' G)', 'Water +20 (' + supplyPrice(0, 20) + ' G)'), icon: 'water', fn: () => wellsBuy('water', supplyPrice(0, 20), 20) },
    { label: T('닫기', 'Close'), fn: closeDialog },
  ], T('교역소 주인 · 웰스', 'Trade house owner · Wells'));
}
function wellsBuy(kind, cost, amt) {
  const cur = kind === 'food' ? S.food : S.water;
  const lim = kind === 'food' ? foodMax() : waterMax();
  if (cur >= lim) { toast(T('이미 가득합니다', 'Already full')); return; }
  if (S.gold < cost) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
  S.gold -= cost;
  if (kind === 'food') S.food = Math.min(lim, S.food + amt); else S.water = Math.min(lim, S.water + amt);
  syncHUD();
  toast(T((kind === 'food' ? '식량' : '물') + ' +' + amt + ' · ' + cost + ' G · 남은 ', (kind === 'food' ? 'Food' : 'Water') + ' +' + amt + ' · ' + cost + ' G · left ') + daysTxt(kind === 'food' ? foodDays() : waterDays()));
  wellsTalk();
}
function wellsPrices() {
  openTradeSheet('london', 'prices');
}
function wellsSupplySheet() {
  const fc = supplyFillCost();
  openSheet(T('교역소 · 보급', 'Trade house · Supplies'),
    '<p>' + T('식량', 'Food') + ' <b class="gold">' + ((typeof storeNum === 'function') ? storeNum(S.food) : Math.round(S.food || 0)) + ' / ' + Math.round(foodMax()) + ' · ' + daysTxt(foodDays()) + '</b></p>' +
    '<p>' + T('물', 'Water') + ' <b class="gold">' + ((typeof storeNum === 'function') ? storeNum(S.water) : Math.round(S.water || 0)) + ' / ' + Math.round(waterMax()) + ' · ' + daysTxt(waterDays()) + '</b></p><div class="sep"></div>' +
    '<p>' + T('1탭 가득 보급 — 식량·물을 한 번에 가득 채웁니다', 'One-tap resupply — fills food and water at once') + ' : <b class="gold">' + (fc ? fc + ' G' : T('이미 가득', 'full')) + '</b></p>' +
    '<p style="font-size:calc(var(--u)*16);color:#a99a76">' + T('식량 +20 : ' + supplyPrice(20, 0) + ' G · 물 +20 : ' + supplyPrice(0, 20) + ' G (조금씩 채우기)', 'Food +20: ' + supplyPrice(20, 0) + ' G · Water +20: ' + supplyPrice(0, 20) + ' G (partial)') + '</p>',
    [[fc ? T('🍗 1탭 가득 보급 (' + fc + ' G)', '🍗 One-tap resupply (' + fc + ' G)') : T('이미 가득', 'Already full'), () => { if (supplyFillAll()) wellsSupplySheet(); }, 'primary'],
     [T('식량 보급 (' + supplyPrice(20, 0) + ' G)', 'Food (' + supplyPrice(20, 0) + ' G)'), () => wellsBuy('food', supplyPrice(20, 0), 20), 'ghost'],
     [T('물 보급 (' + supplyPrice(0, 20) + ' G)', 'Water (' + supplyPrice(0, 20) + ' G)'), () => wellsBuy('water', supplyPrice(0, 20), 20), 'ghost'],
     [T('닫기', 'Close'), closeSheet, 'ghost']]);
}

/* ---------------- 1.1.29 (#35) 항구 화면 고정 「보급·수리」 시트 ----------------
   식량·물·선체 상태를 한곳에서 보고 바로 채운다. 항구 화면 하단 버튼(교역소 옆)과 출항 시트의 부족 안내에서 연결된다. */
function openSupplyRepairSheet() {
  trInit();
  const fc = supplyFillCost();
  const hp = Math.round(S.hull / S.hullMax * 100);
  const sp = Math.round((S.sailHp || 0) / (S.sailMax || 200) * 100);
  const rc = (typeof m6RepairCost === 'function') ? m6RepairCost(300) : 300;
  const needRepair = S.hull < S.hullMax - 0.5 || (S.sailHp || 0) < (S.sailMax || 200) - 0.5;
  const fLow = S.food <= foodMax() * 0.2 + 0.001, wLow = S.water <= waterMax() * 0.2 + 0.001;
  const line = (k, v, col) => '<div style="display:flex;justify-content:space-between;align-items:baseline;padding:calc(var(--u)*6) 0;border-bottom:calc(var(--u)*1) solid rgba(201,163,83,.18)">' +
    '<span style="color:#b9a97f;font-size:calc(var(--u)*18)">' + k + '</span><span style="font-weight:800;color:' + (col || '#ffe6ab') + ';font-size:calc(var(--u)*20)">' + v + '</span></div>';
  const html =
    line(T('식량', 'Food'), ((typeof storeNum === 'function') ? storeNum(S.food) : Math.round(S.food || 0)) + ' / ' + Math.round(foodMax()) + ' · ' + T('남은 ', '') + daysTxt(foodDays()), fLow ? '#ff9d7a' : '#8ee39a') +
    line(T('물', 'Water'), ((typeof storeNum === 'function') ? storeNum(S.water) : Math.round(S.water || 0)) + ' / ' + Math.round(waterMax()) + ' · ' + T('남은 ', '') + daysTxt(waterDays()), wLow ? '#ff9d7a' : '#8ee39a') +
    line(T('선체·돛', 'Hull · sails'), T('선체 ' + hp + '% · 돛 ' + sp + '%', 'hull ' + hp + '% · sails ' + sp + '%'), (hp < 50 || sp < 50) ? '#ff9d7a' : '#8ee39a') +
    line(T('예비 목재', 'Spare timber'), (S.planks || 0) + ' / ' + (S.planksMax || 5), (S.planks || 0) <= 0 ? '#ff9d7a' : '#ffe6ab') +
    ((fLow || wLow) ? '<p style="color:#ff9d7a;font-weight:700;font-size:calc(var(--u)*17);margin-top:calc(var(--u)*6)">⚠ ' + T('식량·물이 20% 아래입니다 — 먼 바다로 나가기 전에 채우세요.', 'Food or water below 20% — fill up before heading out.') + '</p>' : '') +
    '<p style="font-size:calc(var(--u)*16);color:#8d7f5e;margin-top:calc(var(--u)*6)">' + T('보급은 어느 항구에서나, 수리는 이 화면에서 바로 됩니다.', 'Supplies any harbour · repair right here.') + '</p>';
  openSheet(T('보급 · 수리', 'Supplies & repair'), html, [
    [fc ? T('🍗 1탭 가득 보급 (' + num(fc) + ' G)', '🍗 One-tap resupply (' + num(fc) + ' G)') : T('🍗 식량·물 가득', '🍗 Stores full'), () => { if (fc) { if (supplyFillAll()) openSupplyRepairSheet(); } else toast(T('식량과 물이 이미 가득 찼습니다', 'Stores and water are already full')); }, 'primary'],
    [needRepair ? T('🔧 선체·돛 수리 (' + num(rc) + ' G)', '🔧 Repair hull & sails (' + num(rc) + ' G)') : T('🔧 수리 필요 없음', '🔧 Nothing to repair'), () => {
      if (!needRepair) { toast(T('선체와 돛이 이미 온전합니다', 'Hull and sails are already sound')); return; }
      if (S.gold < rc) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
      S.gold -= rc; S.hull = S.hullMax; S.sailHp = S.sailMax || 200;
      advanceTime(240); syncHUD();
      toast(T('선체와 돛을 완전히 수리했습니다 — 선체 ' + Math.round(S.hull) + '/' + S.hullMax + ' (' + Math.round(S.hull / S.hullMax * 100) + '%)', 'Hull and sails fully repaired — hull ' + Math.round(S.hull) + '/' + S.hullMax + ' (' + Math.round(S.hull / S.hullMax * 100) + '%)'), 2400);
      openSupplyRepairSheet();
    }, 'ghost'],
    [T('⛵ 출항 준비', '⛵ Departure'), () => { closeSheet(); setTimeout(openDepart, 140); }, 'ghost']
  ]);
  try { window.__reopenSheet = openSupplyRepairSheet; } catch (e) { }
}
/* ---------------- 출항 ---------------- */
let DEPART_PORT = 'london';
function openDepart() {
  DEPART_PORT = (S.mode === 'plymouth') ? 'plymouth' : (function () {
    /* const 로 선언된 M8/M8C 는 초기화 전 typeof 검사도 TDZ 예외가 난다 — try 로 감싼다 */
    try { if (S.mode === 'm8port' && M8 && M8.id) return M8.id; } catch (e) { }
    try { if (S.mode === 'm8city' && M8C && M8C.id) return M8C.id; } catch (e) { }
    /* 2026-12-18 — 런던 항구(S.mode 'port')에서 출항하면 리스본 앞바다로 순간이동하던 버그.
       M3 정지 섬 화면('lisbon')만 리스본으로 보고, 런던은 런던에서 출항한다. */
    if (S.mode === 'lisbon') return 'lisbon';
    return 'london';
  })();
  const hp = Math.round(S.hull / S.hullMax * 100);
  const wind = windName();
  const line = (k, v, col) => '<div style="display:flex;justify-content:space-between;align-items:baseline;padding:calc(var(--u)*6) 0;border-bottom:calc(var(--u)*1) solid rgba(201,163,83,.18)">' +
    '<span style="color:#b9a97f;font-size:calc(var(--u)*18)">' + k + '</span><span style="font-weight:800;color:' + (col || '#ffe6ab') + ';font-size:calc(var(--u)*20)">' + v + '</span></div>';
  trInit();
  const used = trCargoUsed(), cmax = trCargoMax();
  const bs = trCargoCount() ? trBestSell() : null;
  const fc = supplyFillCost();
  const fLow = S.food <= foodMax() * 0.2 + 0.001, wLow = S.water <= waterMax() * 0.2 + 0.001;
  const rc = (typeof m6RepairCost === 'function') ? m6RepairCost(300) : 300;
  const needRepair = S.hull < S.hullMax - 0.5 || (S.sailHp || 0) < (S.sailMax || 200) - 0.5;
  const html =
    line(T('식량', 'Food'), ((typeof storeNum === 'function') ? storeNum(S.food) : Math.round(S.food || 0)) + ' / ' + Math.round(foodMax()) + ' · ' + T('남은 ', '') + daysTxt(foodDays()), fLow ? '#ff9d7a' : '#8ee39a') +
    line(T('물', 'Water'), ((typeof storeNum === 'function') ? storeNum(S.water) : Math.round(S.water || 0)) + ' / ' + Math.round(waterMax()) + ' · ' + T('남은 ', '') + daysTxt(waterDays()), wLow ? '#ff9d7a' : '#8ee39a') +
    /* 2026-12-23 — 보급·수리 비용을 출항 전에 미리 보여 준다 */
    line(T('가득 보급 비용', 'Full resupply cost'), fc ? num(fc) + ' G' : T('필요 없음', 'None needed'), fc ? '#ffe6ab' : '#8ee39a') +
    line(T('정비 예상 (선체·돛)', 'Est. refit (hull & sails)'), needRepair ? num(rc) + ' G' : T('정상', 'Sound'), needRepair ? '#ffe6ab' : '#8ee39a') +
    line(T('선체', 'Hull'), hp + '%', hp < 50 ? '#ff9d7a' : '#8ee39a') +
    line(T('예비 목재', 'Spare timber'), (S.planks || 0) + ' / ' + (S.planksMax || 5), (S.planks || 0) <= 0 ? '#ff9d7a' : '#ffe6ab') +
    line(T('적재', 'Cargo'), used + ' / ' + cmax + T('칸', ' load') + (bs ? ' · ' + T('예상 순익 ', 'Estimated profit ') + (bs.exp >= 0 ? '+' : '') + num(bs.exp) + ' G (' + trPortName(bs.pid) + ')' : '')) +
    line(T('풍향', 'Wind'), wind) +
    (fLow || wLow ? '<div class="sep"></div><p style="color:#ff9d7a;font-weight:700;font-size:calc(var(--u)*17)">⚠ ' + T((fLow ? '식량' : '') + (fLow && wLow ? '·' : '') + (wLow ? '물' : '') + '이 20% 아래입니다 — 먼 바다로 나가기 전에 보급을 채우세요.', (fLow ? 'Food' : '') + (fLow && wLow ? ' and ' : '') + (wLow ? 'water' : '') + ' below 20% — resupply before heading out.') + '</p>' +
      '<button type="button" class="trb" data-open-supply="1" style="width:100%;height:calc(var(--u)*50);font-size:calc(var(--u)*20);font-weight:800;margin-top:calc(var(--u)*5)">🛠 ' + T('보급·수리 열기', 'Open supply & repair') + '</button>' : '') +
    '<div class="sep"></div><p style="font-size:calc(var(--u)*16);color:#8d7f5e">' +
    /* 2026-12-24(6차) — 예비 목재가 5/5 인데도 '예비 목재가 없습니다'가 뜨던 문구 분리 */
    ((S.planks || 0) <= 0 ? T('예비 목재가 없습니다. 조선소에서 예비 목재를 채우고 떠나는 편이 좋습니다.', 'No spare timber. Restock at the shipyard before heading out.')
      : (hp < 50 ? T('선체가 절반 아래로 약해졌습니다. 조선소에서 정비하거나 항해 중 예비 목재(수리)로 버티세요.', 'Hull is below half. Refit at the shipyard, or hold together with spare timber (Repair) at sea.')
        : T('조수가 밀려오는 시간입니다. 닻을 올리면 곧바로 돛이 바람을 받습니다. 식량과 물은 항해한 거리(하루 = 24시간 항해 거리, 지도 예상 시간과 같은 하루)와 날이 바뀔 때마다 줄어듭니다 — 20% 아래로 떨어지면 바다 위에 경고가 뜹니다.', 'The tide is with you. Food and water are used up by distance sailed (one day = a day\'s sailing, the same days as the voyage estimate) and each day that passes — a warning appears at sea below 20%.'))) + '</p>';
  openSheet(T('출항 준비 · 닻을 올리기 전', 'Departure — before weighing anchor'), html,
    [['⚓ 닻을 올리고 출항', departNow, 'primary'],
     /* 2026-12-24(9차) — 목적지를 고르면 예상 항해에 모자란 식량·물을 「채우고 출항」 1탭으로 채워 곧바로 자동항해 */
     [T('🧭 자동항해 · 목적지 고르기', '🧭 Auto-sail · Pick a destination'), () => { closeSheet(); if (typeof openAutoSailSheet === 'function') openAutoSailSheet(); }, 'ghost'],
     [fc ? T('🍗 1탭 가득 보급 (' + fc + ' G)', '🍗 One-tap resupply (' + fc + ' G)') : T('🍗 식량·물 가득', '🍗 Stores full'), () => { if (fc) { if (supplyFillAll()) openDepart(); } else toast(T('식량과 물이 이미 가득 찼습니다', 'Stores and water are already full')); }, 'ghost'],
     /* 2026-12-24(6차) — 예전에는 항구 화면으로 돌아가기만 해 정비 시트가 열리지 않았다(도시 항구는 m8port 로 잘못 진입).
        이제 이 자리에서 조선소 정비 시트(수리·예비 목재·개조)를 바로 연다 — 금화 차감·선체 회복이 실제로 적용된다. */
     [T('조선소에서 정비하기', 'Refit at the shipyard'), () => { closeSheet(); if (typeof m8ShipyardSheet === 'function') { m8ShipyardSheet(); return; } try { (DEPART_PORT === 'plymouth' ? SCENES.ply_shipyard : SCENES.shipyard).enter(); } catch (e) { } }, 'ghost'],
     ['아직은 아니다', closeSheet, 'ghost']]);
  /* 1.1.29 (#35) — 부족 안내에서 보급·수리로 바로 연결 */
  const _sb = document.querySelector('#modalBody [data-open-supply]');
  if (_sb) _sb.onclick = () => { closeSheet(); setTimeout(() => { try { openSupplyRepairSheet(); } catch (e) { } }, 140); };
}
function departNow() {
  closeSheet();
  const from = DEPART_PORT || 'london';
  toast(T('닻을 올립니다 — 밧줄이 감기는 소리…', 'Weighing anchor — the creak of the cable…'), 1500);
  setTimeout(() => {
    fadeTo(() => {
      SCENES.sea.enter({ depart: from });
      SEA.launch = 1.8;
      SEA.ship.v = 90;
      SEA.ship.a = -Math.PI / 2;
      SEA.immune = performance.now() + 5000;      // 출항 직후 5초 보호
      for (const p of SEA.pirates) { p.cool = Math.max(p.cool || 0, SEA.immune); seaPushPirateOutOfSafe(p); }
      toast(T('돛을 펼칩니다 — ' + windName(), 'Unfurling the sails — ' + windName()), 2400);
    });
  }, 1000);
}

/* ---------------- 대화 ---------------- */