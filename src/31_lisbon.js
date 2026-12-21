/* =========================================================================
   31 — 리스본 항구 (M3 교역 거점 · 타구스 강어귀)
   · 대양의 16비트 항구 타운 스프라이트(l.sea_port) + 바다 타일을 그대로 쓴 항구 전경
   · 35종 교역품 매입/매도 · 시세표 · 항구 투자(발전도)를 한 화면에서 연다
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

function lisbonSetActs() {
  setActs([
    { id: 'act', kind: 'act', label: T('교역하기', 'Trade'), icon: 'compass', fn: () => openTradeSheet('lisbon', 'buy') },
    { id: 'map', kind: 'chip', label: T('지도', 'Map'), icon: 'chart', fn: () => openSeaMap() },
    { id: 'menu', kind: 'chip', label: T('메뉴', 'Menu'), icon: 'chest', fn: openMenu },
    { id: 'prices', kind: 'chip', label: T('시세표', 'Prices'), icon: 'chart', fn: () => openTradeSheet('lisbon', 'prices') },
    { id: 'invest', kind: 'chip', label: T('항구 투자', 'Invest'), icon: 'coin', fn: () => openTradeSheet('lisbon', 'invest') },
    { id: 'sail', kind: 'chip', label: T('출항하기', 'Set sail'), icon: 'compass', fn: openDepart }
  ]);
}

function lisbonDraw() {
  if (typeof oceanInit === 'function') { try { oceanInit(); } catch (e) { } }
  const t = performance.now() / 1000;
  ctx.save();
  if (typeof OCEAN !== 'undefined' && OCEAN.pat && OCEAN.pat.deep) {
    ctx.fillStyle = OCEAN.pat.deep; ctx.fillRect(0, 0, CW, CH);
  } else {
    ctx.fillStyle = '#0a2440'; ctx.fillRect(0, 0, CW, CH);
  }
  ctx.restore();
  /* 위·아래 어둠 — HUD 와 하단 조작판이 자연스럽게 얹히도록 */
  let g = ctx.createLinearGradient(0, 0, 0, 230);
  g.addColorStop(0, 'rgba(3,8,16,.82)'); g.addColorStop(1, 'rgba(3,8,16,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, CW, 230);
  g = ctx.createLinearGradient(0, 980, 0, CH);
  g.addColorStop(0, 'rgba(3,8,16,0)'); g.addColorStop(1, 'rgba(3,8,16,.88)');
  ctx.fillStyle = g; ctx.fillRect(0, 980, CW, CH - 980);

  /* 항구 타운 — 16비트 스프라이트를 화면 폭에 맞춰 크게 (물결에 맞춰 아주 살짝 뜬다) */
  const im = IMG['l.sea_port'];
  let by = 236, bh = 0;
  if (im && im.complete && im.naturalWidth) {
    const w = 668, h = w * im.naturalHeight / im.naturalWidth;
    const x = (CW - w) / 2;
    by = 232 + Math.sin(t * 0.55) * 2.2; bh = h;
    /* 물 위 그림자 */
    ctx.save(); ctx.globalAlpha = .32; ctx.fillStyle = '#020912';
    ctx.beginPath(); ctx.ellipse(CW / 2, by + h * 0.94, w * 0.42, 24, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.save(); ctx.imageSmoothingEnabled = false;
    ctx.drawImage(im, x, by, w, h);
    ctx.restore();
    /* 해안 여울 물결 — 항구 아래쪽에 옅은 물보라 띠 */
    const bl = ctx.createLinearGradient(0, by + h * 0.80, 0, by + h * 1.02);
    bl.addColorStop(0, 'rgba(120,200,220,0)'); bl.addColorStop(.55, 'rgba(120,200,220,.10)'); bl.addColorStop(1, 'rgba(120,200,220,0)');
    ctx.fillStyle = bl; ctx.fillRect(x + w * 0.06, by + h * 0.78, w * 0.88, h * 0.26);
  }
  /* 갈매기 — 항구 위를 돈다 */
  const gim = IMG['c.sea_gull'];
  if (gim && gim.complete && gim.naturalWidth) {
    for (let i = 0; i < 3; i++) {
      const an = t * (.30 + i * .06) + i * 2.1;
      const gx = CW * 0.5 + Math.cos(an) * (210 + i * 46);
      const gy = by + 80 + Math.sin(t * 1.2 + i) * 12 + i * 24;
      const fr = Math.floor(t * 6 + i) % 2;
      ctx.save(); ctx.translate(gx, gy); if (Math.sin(an) > 0) ctx.scale(-1, 1);
      ctx.imageSmoothingEnabled = false; ctx.drawImage(gim, fr * 28, 0, 28, 18, -14, -9, 28, 18); ctx.restore();
    }
  }
  /* 안내 패널 — 항구 이름 · 특산 · 발전도 · 하단 버튼 안내 */
  const lv = trLevel('lisbon');
  const py = 858, ph = 250;
  panelRect(40, py, 640, ph);
  textC(T('리스본 항구', 'Port of Lisbon'), 66, py + 44, 34, '#ffe6ab', 'left', 800);
  textC(T('LISBOA · 타구스 강어귀', 'LISBOA · Tagus estuary'), 640, py + 46, 17, '#b9a97f', 'right', 500);
  textC(T('특산  소금 · 설탕   ｜   수요  목재 · 밀', 'Local  salt · sugar   |   Wanted  timber · wheat'), 66, py + 96, 18, '#dbcdad', 'left', 500);
  textC(T('발전도  Lv.' + lv + ' 「' + trLevelName(lv) + '」', 'Development  Lv.' + lv + ' “' + trLevelName(lv) + '”'), 66, py + 134, 19, '#ffd980', 'left', 600);
  const hot = trHotCat('lisbon');
  if (hot) {
    const cs = trCatState('lisbon', hot), si = trStateInfo(cs.st);
    textC(T('오늘 장세  ' + trCatName(hot) + ' ' + trStateLabel(cs.st), 'Today  ' + trCatName(hot) + ' ' + trStateLabel(cs.st)),
      640, py + 134, 18, si.color, 'right', 600);
  }
  textC(T('아래 「교역하기」로 매입 · 매도 · 시세 · 투자', 'Tap “Trade” below for buy · sell · prices · invest'), CW / 2, py + 196, 18, '#c3b492', 'center', 500);
}

SCENES.lisbon = {
  enter(opts) {
    trInit();
    S.mode = 'lisbon';
    $('#title').classList.add('hidden');
    uiMode('port');
    $('#hud').classList.remove('slim');
    $('#autobanner').classList.remove('show');
    syncHUD();
    closeDialog();
    lisbonSetActs();
    if (typeof bgmFor === 'function') bgmFor('port');
    if (!S.flags.lisbon) {
      S.flags.lisbon = 1;
      toast(T('리스본 — 타구스 강어귀. 교역소가 열려 있습니다', 'Lisbon — the Tagus estuary. The trade house is open'), 2400);
    }
  },
  tick(dt) { advanceTime(dt * 1.6); },
  draw() { lisbonDraw(); }
};
