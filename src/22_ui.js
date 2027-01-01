/* ---- ui — 대화·시트·해도·메뉴·치트·게임 시작 ---- */
const dlgState = { typing: null, opts: [] };
function say(name, text, opts, role) {
  const d = $('#dlg');
  d.classList.remove('hidden');
  try { const stg = $('#stage'); if (stg) stg.classList.add('dlg-open'); } catch (e) { }
  /* 2026-12-24(8차) — 대화창이 열려 있으면 토스트를 화면 맨 위로 올려 선택지 버튼을 가리지 않게 한다 */
  /* 2026-12-24(9차) — 방 입장 안내 토스트(「… walk up to the keeper」)는 대화창이 열리면 즉시 숨기고, 남은 인라인 top 도 지운다 */
  try {
    if (typeof toastRoomHintDismiss === 'function') toastRoomHintDismiss();
    const tt = $('#toast'); if (tt && tt.classList.contains('show')) { tt.classList.add('overdlg'); tt.style.top = ''; }
  } catch (e) { }
  $('#dlgName').textContent = tr(name);
  $('#dlgRole').textContent = tr(role || '');
  $('#dlgRole').style.display = role ? 'block' : 'none';
  $('#dlgOpts').innerHTML = '';
  /* 2026-12-19 — 화자에게 개별 초상화가 있으면 왼쪽 금장 액자(06_portraits.js), 없으면 전체 폭 글자 */
  if (typeof ptSayApply === 'function') { try { ptSayApply(name, role); } catch (e) { } }
  typeText(tr(text), () => {
    renderOpts(opts || [{ label: '닫기', fn: closeDialog }]);
  });
}
function typeText(text, done) {
  const t = $('#dlgText');
  let i = 0;
  t.textContent = '';
  clearInterval(dlgState.typing);
  dlgState.typing = setInterval(() => {
    i += 2;
    t.innerHTML = (typeof brHtml === 'function') ? brHtml(text.slice(0, i)) : text.slice(0, i);
    if (i >= text.length) { clearInterval(dlgState.typing); if (done) done(); }
  }, 16);
}
function renderOpts(opts) {
  const box = $('#dlgOpts');
  box.innerHTML = '';
  opts.forEach((o, i) => {
    const b = document.createElement('div');
    b.className = 'opt';
    b.innerHTML = (o.icon ? '<img src="' + iconURI(o.icon) + '">' : '<span class="n">▸</span>') + '<span>' + tr(o.label) + '</span>';
    b.onclick = () => { if (dlgState.typing) { clearInterval(dlgState.typing); } o.fn(); };
    box.appendChild(b);
  });
  dlgState.opts = opts;
}
function closeDialog() {
  clearInterval(dlgState.typing);
  $('#dlg').classList.add('hidden');
  try { const tt = $('#toast'); if (tt) tt.classList.remove('overdlg'); } catch (e) { }
  try { const stg = $('#stage'); if (stg) stg.classList.remove('dlg-open'); } catch (e) { }
  if (S.mode === 'port') lonSetActs();
  if (S.mode === 'tavern') tavernSetActs();
  /* 플리머스·기타 실내 — 대화를 닫으면 원래 버튼 줄로 되돌린다 */
  try {
    if (typeof SCENES !== 'undefined' && SCENES[S.mode]) {
      if (S.mode === 'plymouth') plySetActs();
      else if (S.mode.indexOf('ply_') === 0 && typeof plyRoomActs === 'function') plyRoomActs(S.mode);
      else if (typeof ROOMV3 !== 'undefined' && ROOMV3[S.mode] && typeof roomV3Acts === 'function') roomV3Acts(S.mode);
      else if (typeof SHOPS !== 'undefined' && SHOPS[S.mode] && typeof shopActs === 'function') shopActs(S.mode);
      else if (S.mode === 'temple' && typeof templeActs === 'function') templeActs();
      else if (S.mode === 'throne' && typeof throneActs === 'function') throneActs();
      else if (S.mode === 'shipyard' && typeof shipyardActs === 'function') shipyardActs();
      else if (S.mode === 'trade' && typeof tradeActs === 'function') tradeActs();
    }
  } catch (e) { }
  /* M8 — 유럽 항구·항구 실내 */
  if (S.mode === 'm8port' && typeof m8SetActs === 'function') m8SetActs();
  else if (typeof S.mode === 'string' && S.mode.indexOf('m8r_') === 0 && typeof T !== 'undefined') {
    const key = S.mode, kind = key.slice(key.lastIndexOf('_') + 1);
    const nm = M8_ROOMNAME[kind] || M8_ROOMNAME.trade;
    setActs([
      { id: 'act', kind: 'act', label: T(nm.label_ko, nm.label_en), svg: SVG_TALK, fn: () => m8RoomTalk(key, kind) },
      { id: 'map', kind: 'chip', label: '지도', icon: 'chart', fn: openM8Map },
      { id: 'menu', kind: 'chip', label: '메뉴', icon: 'chest', fn: openMenu },
      { id: 'out', kind: 'chip', label: T('나가기', 'Leave'), icon: 'chest', brass: true, fn: () => { if (typeof indoorExitNow === 'function') indoorExitNow(); } }
    ]);
  }
}

/* ---------------- 모달 공통 ---------------- */
/* 2026-12-25 — 시트 버튼을 손가락 pointerup 으로 실행한 직후 브라우저가 뒤따라 보내는 합성 click 을 삼킨다.
   (그 click 은 시트가 이미 닫힌 뒤의 화면 — 예: 바로 밑에 드러난 「대화하기/출항하기」 메달리온 — 으로 가서
    시트를 곧바로 다시 여는 사고가 있었다.) */
let SHEET_PTR_SUPPRESS = 0;
/* 2027-01-01 — 시트 버튼을 pointerup 으로 실행했을 때 뒤따라오는 합성 click 은 시간이 아무리 늦어도
   (예: 버튼을 누른 뒤 새 시트를 그리는 동안 메인 스레드가 잠시 멈춰 click 이 몇 초 뒤에 도착) 한 번 삼킨다.
   다음 손가락(pointerdown)이 시작되면 보류 중인 억제는 해제되어, 정상적인 다음 탭을 막지 않는다. */
addEventListener('pointerdown', () => { SHEET_PTR_SUPPRESS = 0; }, true);
addEventListener('click', e => {
  if (!SHEET_PTR_SUPPRESS) return;
  const fresh = (performance.now() - SHEET_PTR_SUPPRESS) < 8000;
  SHEET_PTR_SUPPRESS = 0;
  if (fresh) { e.preventDefault(); e.stopPropagation(); try { e.stopImmediatePropagation(); } catch (er) { } }
}, true);
function openSheet(title, html, buttons) {
  /* 1.1.29 (#29) — 닫기는 우상단 × 하나로 통일한다. 아래 버튼 줄은 주요 행동에만 쓴다 */
  buttons = (buttons || []).filter(bt => {
    const lb = String(bt[0] == null ? '' : bt[0]).trim();
    const isCloseFn = (bt[1] === closeSheet || bt[1] === closeDialog);
    if (isCloseFn && /^(?:🚪\s*)?(닫기|Close|아직은 아니다|Not yet)$/.test(lb)) return false;
    return true;
  });
  const m = $('#modal'), b = $('#modalBody');
  /* 1.0.8 — 새 시트를 열 때 이전 시트의 전용 클래스가 남지 않게(여백·테마 통일) */
  b.classList.remove('shmod'); b.classList.remove('trsheet'); b.classList.remove('up-sheet'); b.classList.remove('up-en'); b.classList.remove('m7parch');
  b.innerHTML = '<h3>' + tr(title) + '</h3><div class="sep"></div>' + html + '<div id="mbtns" style="margin-top:calc(var(--u)*14)"></div>';
  const bb = b.querySelector('#mbtns');
  for (const [label, fn, cls] of buttons) {
    const el = document.createElement('button');
    el.className = 'btn ' + (cls || '');
    el.type = 'button';
    el.textContent = tr(label);
    /* 2026-12-25 — 안드로이드 WebView·인앱 브라우저에서 합성 click 이 씹히는 경우(pointerdown preventDefault 등)에도
       시트 버튼이 반드시 동작하도록 pointerdown→pointerup 이 같은 버튼 안에서 끝나면 바로 실행한다.
       정상 click 과의 중복 발동은 요소별 400ms 가드로 막는다. */
    let _down = false, _last = 0;
    const _run = () => {
      const now = performance.now();
      if (now - _last < 400) return;
      _last = now;
      fn();
    };
    el.onclick = _run;
    el.addEventListener('pointerdown', () => { _down = true; }, { passive: true });
    el.addEventListener('pointercancel', () => { _down = false; }, { passive: true });
    el.addEventListener('pointerup', e => {
      if (!_down) return;
      _down = false;
      if (e.pointerType === 'mouse') return;                 /* 마우스는 click 이 정상으로 온다 */
      const r = el.getBoundingClientRect();
      if (e.clientX < r.left - 1 || e.clientX > r.right + 1 || e.clientY < r.top - 1 || e.clientY > r.bottom + 1) return;
      SHEET_PTR_SUPPRESS = performance.now();
      _run();
    }, { passive: true });
    bb.appendChild(el);
  }
  m.classList.remove('hidden');
  try { b.scrollTop = 0; } catch (e) { }   /* 1.0.8 — 새 시트는 항상 맨 위부터(이전 시트의 스크롤 위치가 남지 않게 · display:none 해제 뒤에 설정해야 반영) */
  window.__reopenSheet = null;
  try {
    const stg = $('#stage'); if (stg) stg.classList.add('sheetopen');
    if (typeof toastRoomHintDismiss === 'function') toastRoomHintDismiss();   /* 9차 — 방 입장 안내 토스트는 시트가 열리면 즉시 숨긴다 */
    const tt = $('#toast'); if (tt && tt.classList.contains('show')) { tt.classList.add('overmodal'); tt.style.top = ''; try { if (typeof toastPlaceOverModal === 'function') toastPlaceOverModal(tt); } catch (e2) { } try { requestAnimationFrame(() => { try { if (typeof toastPlaceOverModal === 'function') toastPlaceOverModal(tt); } catch (e3) { } }); } catch (e2) { } }   /* 2026-12-24(8차) — 바다 배너 정렬이 남긴 인라인 top 을 지워 오버레이 규칙이 먹게 · 1.1.10 시트 하단 바 위로 */
  } catch (e) { }
  /* 2026-12-24(5차) — 시트 내용이 화면보다 길면 아래쪽이 '잘린' 것처럼 보이지 않게 흐림 처리로 더 있음을 알린다 */
  try { sheetScrollCue(b); } catch (e) { }
}
function sheetScrollCue(b) {
  /* 1.1.11 — 하단 페이드 띠(.more::after) 제거에 따라 스크롤 안내 클래스 토글도 없앤다(함수 호출 호환만 유지) */
  try { if (b) b.classList.remove('more'); } catch (e) { }
}
function closeSheet() { $('#modal').classList.add('hidden'); const b = $('#modalBody'); if (b) { b.classList.remove('m7parch'); b.classList.remove('shmod'); b.classList.remove('trsheet'); b.classList.remove('more'); b.classList.remove('up-sheet'); b.classList.remove('up-en'); } try { const stg = $('#stage'); if (stg) stg.classList.remove('sheetopen'); const tt = $('#toast'); if (tt) { tt.classList.remove('overmodal'); if (tt.classList.contains('show')) { tt.style.top = ''; try { if (typeof seaBannerLayout === 'function') seaBannerLayout(); } catch (e2) { } } } } catch (e) { } }

function openMap() {
  const rows = [
    ['런던', '발견 · 왕실 특허 심사 · 보험 거래소'],
    ['리스본', '안개 너머 · 소문으로만 들음'],
    ['미지의 항구', '안개 너머 · 좌표 미확인'],
  ];
  openSheet('바다 지도', '<p style="color:#8d7f5e;font-size:calc(var(--u)*16)">발견한 항구만 표시됩니다.</p><div class="sep"></div>' +
    rows.map(r => '<p><b class="gold">' + r[0] + '</b><br><span style="font-size:calc(var(--u)*16);color:#a99a76">' + r[1] + '</span></p>').join(''),
    [['닫기', closeSheet, 'ghost']]);
}
function openMenu() {
  const cls = (typeof shipClassName === 'function') ? shipClassName(shipClassNow()) : '캐러벨';
  trInit();
  /* 2026-12-25(11차) — 메뉴의 선원 수를 실제 값으로(하드코딩 '선원 6명 · 장교 1명'이 전투 CREW 40/40 과 달랐다) */
  const crewMax = (typeof m5CrewMax === 'function') ? m5CrewMax() : 40;
  const crewNow = (S.crew == null) ? crewMax : Math.max(0, Math.min(crewMax, Math.round(S.crew)));
  const _freeOn = (typeof S !== 'undefined' && S && S.gameMode === 'free');
  /* 1.1.19 — 마틴 홀은 1-8 「템스의 첫 이익」에서 합류한다. 그 전에는 메뉴에 이름을 내보내지 않는다 */
  const _martinOn = (typeof m9MartinAboard === 'function') ? m9MartinAboard()
    : !!((typeof M9 !== 'undefined' && M9 && M9.flags && M9.flags.martin) || (typeof S !== 'undefined' && S && S.flags && S.flags.m9_martin));
  let crewLine = _martinOn
    ? T('선원 ' + crewNow + '명 / ' + crewMax + '명 · 장교 1명(마틴 홀)', 'Crew ' + crewNow + ' / ' + crewMax + ' · officer 1 (Martin Hall)')
    : T('선원 ' + crewNow + '명 / ' + crewMax + '명 · 장교 없음', 'Crew ' + crewNow + ' / ' + crewMax + ' · no officers');
  /* 1.1.6 — 자유 항해: 루트 부관 등 실제 탑승 장교를 메뉴에 표시 (스토리 문구는 그대로) */
  if (_freeOn) {
    const _offs = [];
    try {
      for (const _id in (S.crewAboard || {})) {
        if (!S.crewAboard[_id]) continue;
        const _c = (typeof M6_COMP_BY_ID !== 'undefined') ? M6_COMP_BY_ID[_id] : null;
        if (_c) _offs.push(T(_c.name + '(' + _c.role + ')', _c.en + ' (' + _c.roleEn + ')'));
      }
    } catch (e) { }
    crewLine = T('선원 ' + crewNow + '명 / ' + crewMax + '명 · 장교 ' + (_offs.length ? _offs.length + '명 — ' + _offs.join(', ') : '없음'),
      'Crew ' + crewNow + ' / ' + crewMax + ' · ' + (_offs.length ? 'officer' + (_offs.length > 1 ? 's ' : ' ') + _offs.length + ' — ' + _offs.join(', ') : 'no officers'));
  }
  const used = trCargoUsed(), cmax = trCargoMax(), cnt = trCargoCount();
  const avg = trAvgBuyAll();
  let cargoLine = '<p>' + T('화물', 'Cargo') + ' <b class="gold">' + used + ' / ' + cmax + T('칸', ' load') + '</b>' +
    (cnt ? ' · ' + T('평균 매입가 ', 'Average buy price ') + '<b class="gold">' + Math.round(avg) + ' G</b>' : '') + '</p>';
  if (cnt) {
    const bs = trBestSell();
    const exp = bs.exp;
    cargoLine += '<p style="margin-top:calc(var(--u)*2)">' + T('예상 순익', 'Estimated profit') + ' <b style="color:' + (exp >= 0 ? '#8ee39a' : '#ff9d7a') + '">' +
      (exp >= 0 ? '+' : '') + num(exp) + ' G</b> <span style="font-size:calc(var(--u)*14);color:#8d7f5e">(' + trPortName(bs.pid) + ' ' + T('시세 기준', 'prices') + ')</span></p>';
  }
  const heroNm = (typeof m9HeroName === 'function') ? m9HeroName() : T('에드워드 호크', 'Edward Hawk');
  const goalTxt = _freeOn ? ((typeof freeGoalLine === 'function') ? freeGoalLine() : '')
    : ((typeof M9 !== 'undefined' && M9 && M9.started && typeof m9GoalLine === 'function') ? m9GoalLine() : '');
  const hereInn = (typeof canSleepHere === 'function') && canSleepHere();
  const menuNight = isNightNow() ? (hereInn
    ? '<div class="innNight">🌙 ' + T('지금은 밤입니다 (' + clockStr() + ') — 여관 안입니다. 여관의 잠자리에서 아침까지 잘 수 있습니다.', 'It is night (' + clockStr() + ') — you are at the inn; you can sleep until morning here.') + '</div>'
    : '<div class="innNight">🌙 ' + T('지금은 밤입니다 (' + clockStr() + ') — 잠은 여관에서만 잘 수 있습니다. 여관을 찾아가세요.', 'It is night (' + clockStr() + ') — you can only sleep at an inn. Find the inn to rest.') + '</div>') : '';
  const collectLine = (_freeOn || typeof p4CollectionSummaryLine !== 'function') ? '' : '<div class="m9collectline">' + p4CollectionSummaryLine() + '</div>';

  /* 1.1.29 (#40) — 메뉴(선장의 기록)를 4그룹으로: 배 · 화물 · 목표 · 설정·저장.
     🛠 = 시설(조선소·교역소 등)에서 정비하는 일 · ● = 어디서든 되는 일 */
  const grp = (id, icon, title, body) => '<div class="mnu-grp" data-grp="' + id + '"><div class="mnu-gh"><span>' + icon + ' ' + title + '</span></div>' + body + '</div>';
  const facTag = '<i class="mnu-tag fac">🛠 ' + T('시설', 'Facility') + '</i>';
  const anyTag = '<i class="mnu-tag any">● ' + T('어디서든', 'Anywhere') + '</i>';
  const btn = (act, label, fn, cls, tag) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn mnu-btn ' + (cls || ''); b.setAttribute('data-mact', act);
    b.innerHTML = '<span class="lb">' + label + '</span>' + (tag || '');
    b.onclick = fn;
    return b;
  };
  const m = $('#modal'), mb = $('#modalBody');
  const html =
    '<div class="mnu-note">' + T('🛠 시설(조선소·교역소·여관)에서 하는 일 · ● 어디서든 되는 일', '🛠 Done at a facility (shipyard · trade house · inn) · ● Anywhere') + '</div>' +
    grp('goal', '🎯', T('목표', 'Goal'),
      (goalTxt ? '<div class="m9menugoal"><b>' + T('현재 할 일', 'Now') + '</b><span>' + goalTxt + '</span></div>' : '') +
      collectLine + menuNight + '<div class="mnu-btns" data-g="goal"></div>') +
    grp('ship', '⛵', T('배', 'Ship'),
      '<p>' + T('선박 ', 'Vessel: ') + '<b class="gold">' + cls + '</b>' + (LANG === 'en' ? '' : ' (호크 가문)') + ' · ' + T('화물칸 ', 'hold ') + trCargoMax() + ' · ' + crewLine + '</p>' +
      '<p style="font-size:calc(var(--u)*15.5);color:#b9a97f">' + T('선체 ', 'Hull ') + Math.round(S.hull || 0) + ' / ' + (S.hullMax || 0) + ' · ' + T('예비 목재 ', 'Timber ') + (S.planks || 0) + ' / ' + (S.planksMax || 5) + ' · ' + T('풍향 ', 'Wind ') + windName() + '</p>' +
      '<div class="mnu-btns" data-g="ship"></div>') +
    grp('cargo', '📦', T('화물', 'Cargo'), cargoLine + '<div class="mnu-btns" data-g="cargo"></div>') +
    grp('sys', '⚙', T('설정·저장', 'Settings & save'),
      '<p style="font-size:calc(var(--u)*16);color:#a99a76">' + T('악명 ', 'Notoriety ') + Math.round(S.notoriety || 0) + ' / 100 · ' + T('명성 ', 'Fame ') + num(S.fame || 0) + ' · ' +
      T('내 현상금 ', 'Bounty ') + num(typeof m5OwnBounty === 'function' ? m5OwnBounty() : 0) + ' G</p>' +
      '<div class="mnu-btns" data-g="sys"></div>');
  openSheet(T('선장의 기록', 'Captain’s record'), html, []);
  try { mb.classList.add('mnu-sheet'); } catch (e) { }
  const put = (g, el) => { const box = mb.querySelector('.mnu-btns[data-g="' + g + '"]'); if (box) box.appendChild(el); };
  /* 목표 */
  put('goal', btn('journal', _freeOn ? '🏴 ' + T('해역 패권 열기', 'Open sea dominance') : '📜 ' + T('항해 일지 열기', 'Open ship’s log'), () => {
    closeSheet();
    setTimeout(() => { try { if (_freeOn && typeof freeOpenRivalsSheet === 'function') freeOpenRivalsSheet(); else m9Journal(); } catch (e) { } }, 160);
  }, 'primary', anyTag));
  /* 배 */
  if (isNightNow()) put('ship', btn('dock', '⛵ ' + T('선박 5클래스 · 구매·교체', 'Ship classes · buy & board'), () => { openShipDock(); }, 'ghost', facTag));
  else put('ship', btn('dock', '⛵ ' + T('선박 5클래스 · 구매·교체', 'Ship classes · buy & board'), () => { openShipDock(); }, 'ghost', facTag));
  put('ship', btn('fleet', '⚓ ' + T('함대 편성 · 매도 — 최대 ' + fleetMax() + '척', 'Fleet formation & sell — up to ' + fleetMax()), () => { openFleetSheet(); }, 'ghost', anyTag));
  put('ship', btn('mod', '🛠 ' + T('선박 개조 · 5슬롯', 'Ship refit · 5 slots'), () => { openShipyardMod('mod'); }, 'ghost', facTag));
  put('ship', btn('look', '🎨 ' + T('외형 커스텀', 'Exterior look'), () => { openShipyardMod('look'); }, 'ghost', facTag));
  put('ship', btn('bounty', '📜 ' + T('현상수배 수배서', 'Wanted posters'), () => { openBountyBoard(); }, 'ghost', anyTag));
  /* 화물 */
  put('cargo', btn('ledger', '📦 ' + T('화물 장부 보기', 'Cargo ledger'), () => { openCargoSheet(); }, 'ghost', anyTag));
  if (typeof wonderMenuItems === 'function') { try { let wi = 0; for (const it of wonderMenuItems()) put('cargo', btn('wonder' + (wi++), it[0], it[1], it[2] || 'ghost', anyTag)); } catch (e) { } }
  /* 설정·저장 */
  put('sys', btn('settings', '⚙ ' + T('설정 · 저장', 'Settings & save'), () => { closeSheet(); setTimeout(() => { try { (typeof m9Settings === 'function' ? m9Settings : (typeof upM9Settings === 'function' ? upM9Settings : null)) && (m9Settings || upM9Settings)(); } catch (e) { } }, 180); }, 'primary', anyTag));
  put('sys', btn('title', '🏠 ' + T('타이틀로', 'To title'), () => {
    openSheet(T('타이틀로', 'To title'), '<p>' + T('지금 항해를 저장하고 타이틀로 돌아갑니다.', 'Saves the voyage and returns to the title.') + '</p>', [
      [T('저장하고 타이틀로', 'Save & to title'), () => {
        try { if (S.gameMode === 'free' && typeof freeSave === 'function') freeSave(); else if (typeof m9Save === 'function') m9Save(); } catch (e) { }
        closeSheet(); setTimeout(() => { try { location.reload(); } catch (e) { } }, 120);
      }, 'primary'],
      [T('취소', 'Cancel'), () => { closeSheet(); setTimeout(openMenu, 120); }, 'ghost']]);
  }, 'ghost', anyTag));
  try { window.__reopenSheet = openMenu; } catch (e) { }
}
/* 2026-12-26(1.0.5 · 사용자 지시) — 모든 모달 시트(#modal)에 스크롤과 무관하게 항상 보이는 우상단 황동 × 닫기 버튼 */
(function sheetCloseX() {
  const m = document.getElementById('modal');
  if (!m) return;
  /* 1.1.10 — 시트 자체의 항상 보이는 하단 닫기(.trfoot · shmod #mbtns)가 있으면 우상단 X 는 띄우지 않는다
     (교역소·창고·은행·보험 = 하단 닫기 하나로 통일 · 폰 상태바 배지와 겹치던 X 제거) */
  /* 1.1.29 (#29) — 닫기는 우상단 × 하나로 통일: 시트 자체의 하단 닫기 버튼(.trfoot 의 data-*close)을 걷어 내고,
     남는 버튼이 없으면 합계 바(.trfoot)도 감춘다. × 는 모든 시트에 항상 보인다 */
  const stripClose = () => {
    try {
      const body = document.getElementById('modalBody'); if (!body) return;
      body.querySelectorAll('.trfoot [data-tclose],.trfoot [data-shyclose],.trfoot [data-bkclose],.trfoot [data-whclose],.trfoot [data-ins-close],.trfoot [data-tclosebtn]').forEach(el => el.remove());
      body.querySelectorAll('.trfoot').forEach(f => {
        const tf3 = f.querySelector('.tf3');
        if (tf3 && !tf3.children.length) {
          const gap = f.previousElementSibling;
          if (gap && gap.classList && gap.classList.contains('trfootgap')) gap.remove();
          f.remove();
        }
      });
      const mbs = body.querySelector('#mbtns'); if (mbs && !mbs.children.length) mbs.style.display = 'none';
    } catch (e) { }
  };
  const put = () => {
    try {
      if (m.classList.contains('hidden')) { const old = m.querySelector(':scope > .shx'); if (old) old.remove(); return; }
      stripClose();
      let b = m.querySelector(':scope > .shx');
      if (!b) {
        b = document.createElement('button');
        b.type = 'button'; b.className = 'shx'; b.setAttribute('aria-label', '닫기');
        b.textContent = '×';
        let last = 0;
        const run = ev => {
          if (ev) ev.stopPropagation();
          const now = performance.now(); if (now - last < 350) return; last = now;
          try { closeSheet(); } catch (e) { try { m.classList.add('hidden'); } catch (e2) { } }
        };
        b.addEventListener('click', run);
        b.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') run(e); }, { passive: true });
        m.appendChild(b);
      }
      b.setAttribute('aria-label', T('닫기', 'Close'));
    } catch (e) { }
  };
  try { new MutationObserver(put).observe(m, { attributes: true, attributeFilter: ['class'] }); } catch (e) { }
  try { const body = document.getElementById('modalBody'); if (body) new MutationObserver(() => { if (!m.classList.contains('hidden')) put(); }).observe(body, { childList: true }); } catch (e) { }
  put();
})();
/* 2026-12-24(6차) — 시트가 열린 채 언어를 바꾸면 그 시트를 새 언어로 다시 연다 */
function modalRefreshLang() {
  const m = $('#modal'); if (!m || m.classList.contains('hidden')) return;
  const f = window.__reopenSheet;
  if (typeof f !== 'function') return;
  try { closeSheet(); f(); } catch (e) { }
}

/* ---------------- 치트 ---------------- */
/* 금화 칸 2번 연속 터치(더블탭/더블클릭) → 치트 입력창 */
function bindCheatTap(el) {
  if (!el) return;
  let last = 0;
  const hit = e => {
    const now = Date.now();
    if (now - last < 420) { last = 0; if (e && e.preventDefault) e.preventDefault(); openCheat(); }
    else last = now;
  };
  el.addEventListener('pointerdown', e => { e.stopPropagation(); hit(e); }, { passive: false });
  el.addEventListener('dblclick', e => { e.preventDefault(); e.stopPropagation(); openCheat(); });
}
bindCheatTap(document.getElementById('goldHit'));
bindCheatTap(document.getElementById('seaDateBox'));

function cheatModalLang() {
  try {
    const box = document.querySelector('#cheat .sheet'); if (!box) return;
    const h3 = box.querySelector('h3');
    if (h3) { const last = h3.lastChild; if (last && last.nodeType === 3) last.nodeValue = T('치트 콘솔', 'Cheat console'); }
    const ps = box.querySelectorAll('p');
    if (ps[0]) ps[0].textContent = T('암호를 입력하세요. 한글·영문 모두 됩니다.', 'Enter a code. Korean or English both work.');
    const inp = $('#cheatInput'); if (inp) inp.setAttribute('placeholder', T('예: 쇼미더머니', 'e.g. show me the money'));
    const rb = $('#cheatRun'), rc = $('#cheatClose');
    if (rb) rb.textContent = T('실행', 'Run');
    if (rc) rc.textContent = T('닫기', 'Close');
    if (ps[1]) ps[1].innerHTML = T('사용 가능: 쇼미더머니 · 지도열기 · 무적 · 즉시건조<br>(show me the money · black sheep wall · power overwhelming · operation cwal)<br>1부 · 2부 · 3부 · 4부 (part 1 ~ part 4) → 그 부로 즉시 이동<br>항구명 입력 → 즉시 입항: 런던 · 플리머스 · 리스본<br>M5: 해전 (해전 브리그 · 해전 상선 · 해전 두목) · 현상범 · 악명 · 해적은신처<br>M6: 주점게임 · 주점 주사위 · 길드 · 성당 · 알현실 · 유물<br>M7: 유적 (1층) · 유적2층 · 유적3층 · 뱀의계단',
      'Available: show me the money · black sheep wall · power overwhelming · operation cwal<br>part 1 · part 2 · part 3 · part 4 → jump straight to that part<br>Port name → enter at once: London · Plymouth · Lisbon<br>M5: battle (battle brig · battle merchant · battle boss) · wanted · notoriety · pirate cove<br>M6: tavern · dice · guild · temple · audience · relic<br>M7: ruin (floor 1) · ruin floor 2 · ruin floor 3 · serpent');
  } catch (e) { }
}
function openCheat() {
  try { cheatModalLang(); } catch (e) { }
  $('#cheat').classList.remove('hidden');
  $('#cheatLog').textContent = '';
  setTimeout(() => $('#cheatInput').focus(), 60);
}
function closeCheat() { $('#cheat').classList.add('hidden'); $('#cheatInput').value = ''; }
$('#cheatClose').onclick = closeCheat;
$('#cheatRun').onclick = () => runCheat($('#cheatInput').value);
$('#cheatInput').addEventListener('keydown', e => { if (e.key === 'Enter') { runCheat(e.target.value); } });
/* ---- 치트 항구 즉시 이동 (2026-12-17 — 자동항해 없이 곧장 도시 안으로) ---- */
const CHEAT_PORTS = [];
const CHEAT_ALIAS = {
  london: ['런던', 'london', '템스'], plymouth: ['플리머스', 'plymouth'], bristol: ['브리스틀', 'bristol'],
  dover: ['도버', 'dover'], amsterdam: ['암스테르담', 'amsterdam'], hamburg: ['함부르크', 'hamburg'],
  lubeck: ['뤼베크', '루벡', 'lubeck', 'lübeck'], bergen: ['베르겐', 'bergen'],
  lisbon: ['리스본', 'lisbon', '리스보아'], seville: ['세비야', 'seville', 'sevilla'],
  barcelona: ['바르셀로나', 'barcelona'], marseille: ['마르세유', 'marseille', '마르세이유'],
  genoa: ['제노바', 'genoa', 'genova'], naples: ['나폴리', 'naples', 'napoli'],
  venice: ['베네치아', 'venice', 'venezia', '베니스'], dubrovnik: ['두브로브니크', 'dubrovnik', '라구사'],
  istanbul: ['이스탄불', 'istanbul', '콘스탄티노플'], alexandria: ['알렉산드리아', 'alexandria'],
  tunis: ['튀니스', 'tunis', '튀니지'], famagusta: ['파마구스타', 'famagusta', '키프로스'],
  madeira: ['마데이라', 'madeira'], canaries: ['카나리아', 'canaries'],
  azores: ['아조레스', 'azores'], cape_verde: ['카보베르데', 'capeverde', '카보베르데제도'],
  unknown: ['미지의항구', '미지', 'unknown'], cove: ['해적은신처', '은신처', 'cove']
};
for (const id in CHEAT_ALIAS) CHEAT_PORTS.push({ id: id, alt: CHEAT_ALIAS[id] });
function cheatNorm(raw) {
  return (raw || '').trim().toLowerCase()
    .replace(/[\s"'`·_\-\.]/g, '')
    .replace(/^(항구|항로|이동|입항하기|입항|go|tp|goto)/, '');
}
/* 2026-12-21 — 치트 항구 조회: 2·3·4부 포함 SEA.ports 전체 62개 항구의 한글명(p.name)·영문명(p.en)·id를 모두 정규화 매칭.
   기존 CHEAT_ALIAS(1부 24항구 + 별칭)에 없던 「부산포」·「마카오」·「고아」·「엘미나」·「남극」·「보스턴」·「아바나」도 즉시 입항. */
const CHEAT_PORT_EXTRA = {
  busanpo: ['부산', '부산포', 'busan', 'busanpo'], macau: ['마카오', '마카우', 'macau', 'macao'],
  nagasaki: ['나가사키', 'nagasaki', '규슈'], hirado: ['히라도', 'hirado'], quanzhou: ['천주', 'quanzhou'],
  hanoi: ['하노이', '하노이항', 'hanoi'], manila: ['마닐라', 'manila'], guam: ['괌', 'guam'],
  goa: ['고아', 'goa'], cochin: ['코친', 'cochin'], calicut: ['캘리컷', 'calicut'], colombo: ['콜롬보', 'colombo'],
  aceh: ['아체', 'aceh'], malacca: ['말라카', 'malacca', '말라까'], makassar: ['마카사르', 'makassar'],
  mauritius: ['모리셔스', 'mauritius'], maldives: ['몰디브', 'maldives'], andaman: ['안다만', 'andaman'],
  elmina: ['엘미나', 'elmina'], capetown: ['케이프타운', 'capetown', 'captown', '케이프'], kaffa: ['카파', 'kaffa'],
  sofala: ['소팔라', 'sofala'], mombasa: ['몸바사', 'mombasa'], zanzibar: ['잔지바르', 'zanzibar'],
  st_helena: ['세인트헬레나', 'sthelena', '세인트헬레나섬'], noronha: ['노로냐', '페르난두지노로냐', 'noronha', 'fernandodenoronha'],
  cape_anchorage: ['희망봉정박지', '희망봉', 'capeanchorage'],
  boston: ['보스턴', 'boston'], havana: ['아바나', 'havana', '하바나'], roanoke: ['로어노크', 'roanoke'],
  newhaven: ['뉴헤이븐', 'newhaven'], st_johns: ['세인트존스', 'stjohns'], jamestown: ['제임스타운', 'jamestown'],
  greenland_s: ['그린란드', '그린란드남단', 'greenland', 'greenlands'],
  veracruz: ['베라크루즈', 'veracruz'], cartagena: ['카르타헤나', 'cartagena'], portobelo: ['포르토벨로', 'portobelo'],
  antarctica: ['남극', '남방의끝', '펭귄곶', '펭귄', '남극펭귄곶', 'antarctica', 'penguin', 'penguincape']
};
function cheatPortLookup(raw) {
  const c = cheatNorm(raw);
  if (!c) return null;
  const norm = s => String(s == null ? '' : s).toLowerCase().replace(/[\s"'`·_\-\.()\[\]]/g, '');
  const cc = norm(c);
  if (!cc) return null;
  for (const p of CHEAT_PORTS) for (const a of p.alt) {
    const na = norm(a);
    if (cc === na || (na.length > 2 && cc.indexOf(na) === 0)) return p.id;
  }
  const all = (SEA.ports || []);
  /* 1) 정확 일치 — id · 한글명 · 영문명 · 추가 별칭 */
  for (const p of all) {
    const names = [p.id, p.name, p.en].concat(CHEAT_PORT_EXTRA[p.id] || []).map(norm);
    if (names.some(n => n && cc === n)) return p.id;
  }
  /* 2) 앞부분·부분 일치 — 「부산포 입항」·「남극 펭귄 곶」 같은 긴 입력도 허용 */
  let best = null, bl = 0;
  for (const p of all) {
    const names = [p.id, p.name, p.en].concat(CHEAT_PORT_EXTRA[p.id] || []).map(norm);
    for (const n of names) {
      if (!n || n.length < 2) continue;
      if (cc.indexOf(n) === 0 && n.length > bl) { best = p.id; bl = n.length; }
      else if (n.indexOf(cc) === 0 && cc.length >= 2 && cc.length > bl) { best = p.id; bl = cc.length; }
    }
  }
  return best;
}
function cheatPortName(id) {
  const p = (SEA.ports || []).find(x => x.id === id);
  if (!p) return id;
  return (LANG === 'en') ? (p.en || p.name) : p.name;
}
/* 대양의 내 배를 그 항구 정박지로 옮기고, 곧바로 도시 안(항내)으로 입항한다 */
function cheatEnterPort(id) {
  const p = SEA.ports.find(x => x.id === id);
  if (!p) return false;
  p.seen = true;
  SEA.lastPort = id; SEA.departPort = id;
  SEA.auto = false; SEA.target = null;
  if (typeof NAV !== 'undefined') NAV.path = null;
  try {
    seaLandBuild(); seaDockPoint(p);
    SEA.ship.x = p.dx; SEA.ship.y = p.dy; SEA.ship.a = -Math.PI / 2;
    SEA.ship.v = 0; SEA.ship.sail = .72;
    if (SEA.fog) seaReveal(p.dx, p.dy, 900, true);
  } catch (e) { }
  closeCheat();
  fadeTo(() => {
    if (id === 'london') { SCENES.port.enter(); return; }
    if (id === 'plymouth') { SCENES.plymouth.enter(); return; }
    /* 2026-12-17: 리스본도 다른 거점처럼 2×2 도시(SCENES.m8city)로 바로 들어간다 */
    if (typeof M8CITY_DATA !== 'undefined' && M8CITY_DATA[id] && typeof SCENES.m8port !== 'undefined') {
      SCENES.m8port.enter({ port: id }); return;
    }
    if (id === 'cove') {
      SCENES.sea.enter({ depart: id });
      SEA.launch = 0; SEA.ship.v = 0;
      if (typeof openCoveSheet === 'function') setTimeout(() => { if (S.mode === 'sea') openCoveSheet(); }, 80);
      return;
    }
    if (id === 'tunis' || id === 'famagusta') {
      /* 2026-12-18 — 예전엔 sea.enter 전에 80ms 로 시트를 열어, 장면 진입이 시트를 닫아버렸다.
         장면이 선 뒤(페이드 완료 뒤) 부두 장부를 연다. */
      SCENES.sea.enter({ depart: id });
      SEA.launch = 0; SEA.ship.v = 0;
      const openQuay = () => {
        if (S.mode !== 'sea') { setTimeout(openQuay, 120); return; }
        seaEnterPort(p);
      };
      setTimeout(openQuay, 420);
      return;
    }
    if (typeof SCENES.m8port !== 'undefined') { SCENES.m8port.enter({ port: id }); return; }
    SCENES.sea.enter({ depart: id });
  });
  return true;
}

function runCheat(raw) {
  const code = (raw || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const out = $('#cheatLog');
  const ok = m => { out.style.color = '#8ee39a'; out.textContent = m; };
  const no = m => { out.style.color = '#ff9d7a'; out.textContent = m; };
  /* 2026-12-26 1.0.9 — 치트: 1부 · 2부 · 3부 · 4부 즉시 이동 (part 1 · part1 · 1부 …) */
  {
    let _pc = 0;
    const _m1 = code.match(/^(?:제\s*)?([1-4])\s*부(?:\s*(?:로|으로|부터|시작|이동|가기|점프|go|jump|start))?$/);
    const _m2 = _m1 ? null : code.match(/^part\s*([1-4])(?:\s*(?:start|go|jump))?$/);
    if (_m1) _pc = parseInt(_m1[1], 10); else if (_m2) _pc = parseInt(_m2[1], 10);
    if (_pc >= 1 && _pc <= 4) {
      closeCheat();
      try { closeSheet(); } catch (e) { }
      const goPart = () => {
        try { if (_pc === 1) m9NewGame(); else m9StartPartFresh(_pc); } catch (e) { }
        /* 시작 연출(이전 부 fx 재생)이 끝난 뒤에 이동 토스트를 띄운다 */
        try { toast(T('치트 · ' + _pc + '부로 이동', 'Cheat · Jumped to Part ' + _pc), 2200); } catch (e) { }
      };
      try { fadeTo(goPart); } catch (e) { goPart(); }
      return;
    }
  }
  /* 항구 즉시 이동 — 항구 한글/영문명 또는 id */
  const pid = (typeof cheatPortLookup === 'function') ? cheatPortLookup(raw) : null;
  if (pid) {
    const nm = cheatPortName(pid);
    ok(nm + (LANG === 'en' ? ' — entering the harbour at once.' : ' — 즉시 입항합니다.'));
    toast((LANG === 'en' ? 'Cheat · enter ' : '치트 · ') + nm + (LANG === 'en' ? '' : ' 즉시 입항'), 1600);
    cheatEnterPort(pid);
    return;
  }
  /* ---- 배 · 바다 — 즉시 배를 타고 앞바다로 (2026-12-18 지시) ---- */
  if (/^(배|바다|배타기|출항|ship|sea|sail)$/.test(code)) {
    closeCheat();
    const from = (typeof m9PortId === 'function' && m9PortId()) || 'plymouth';
    toast(T('치트 · 배를 타고 앞바다로 나갑니다', 'Cheat · setting sail'), 1700);
    fadeTo(() => SCENES.sea.enter({ depart: from }));
    return;
  }
  /* ---- M5 치트: 해전 테스트 · 현상수배 · 악명 ---- */
  if (/^(해전|전투|battle|bat)(\s|$)/.test(code)) {
    const sub = code.replace(/^(해전|전투|battle|bat)\s*/, '');
    let kind = 'sloop';
    if (/두목|boss/.test(sub)) kind = 'boss';
    else if (/갤리온|galleon/.test(sub)) kind = 'galleon';
    else if (/상선|merchant/.test(sub)) kind = 'merchant';
    else if (/순찰|patrol/.test(sub)) kind = 'patrol';
    else if (/브리그|brig/.test(sub)) kind = 'brig';
    closeCheat();
    const label = (BAT_ENEMY_TYPES[kind] || BAT_ENEMY_TYPES.sloop);
    toast(T('치트 · 해전 테스트 — ' + label.ko, 'Cheat · battle test — ' + label.en), 1600);
    fadeTo(() => SCENES.battle.enter({ testKind: kind }));
    return;
  }
  if (/^(현상범|현상금|수배서|수배|wanted)(\s|$)/.test(code)) {
    const sub = code.replace(/^(현상범|현상금|수배서|수배|wanted)\s*/, '');
    closeCheat();
    if (sub) {
      const w = (typeof m5WantedLookup === 'function') ? m5WantedLookup(sub) : null;
      if (w) {
        toast(T('치트 · 수배 해적 「' + w.ko + '」와 교전', 'Cheat · engaging wanted “' + w.en + '”'), 1600);
        fadeTo(() => SCENES.battle.enter({ testWanted: w.id }));
        return;
      }
    }
    openBountyBoard();
    return;
  }
  if (/^(악명|notoriety)(\s|$)/.test(code)) {
    const sub = code.replace(/^(악명|notoriety)\s*/, '');
    if (sub && /^\d+$/.test(sub)) S.notoriety = clamp(parseInt(sub, 10), 0, 100);
    else S.notoriety = clamp((S.notoriety || 0) + 25, 0, 100);
    if (typeof m5SyncPatrols === 'function') m5SyncPatrols();
    syncHUD();
    const np = (typeof m5SyncPatrols === 'function') ? m5SyncPatrols() : 0;
    ok((LANG === 'en' ? 'Notoriety ' : '악명 ') + S.notoriety + (LANG === 'en' ? ' — royal patrols: ' + np : ' — 왕실 순찰대 ' + np + '척 추격'));
    toast((LANG === 'en' ? 'Cheat · notoriety ' : '치트 · 악명 ') + S.notoriety, 1600);
    return;
  }
  if (/^(함대|fleet)(\s|$)/.test(code)) {
    const sub = code.replace(/^(함대|fleet)\s*/, '');
    closeCheat();
    if (/^(해제|비우|해산|clear|off|0)$/.test(sub)) {
      S.fleetShips = []; fleetSave();
      ok((LANG === 'en' ? 'Fleet cleared' : '함대를 비웠습니다'));
      toast(LANG === 'en' ? 'Fleet cleared' : '함대 해제', 1600);
      syncHUD(); return;
    }
    if (!S.shipOwned) S.shipOwned = {};
    const pool = ['frigate', 'galleon', 'bark', 'ship_of_line'];
    let added = 0;
    for (const k of pool) {
      if (fleetFree() <= 0) break;
      S.shipOwned[k] = true;
      if (fleetAdd(k, 'escort').ok) added++;
    }
    shipM4Save();
    ok((LANG === 'en' ? 'Fleet ' : '함대 ') + fleetSize() + ' / ' + fleetMax() + (LANG === 'en' ? ' ships' : '척') + (added ? ' (+' + added + ')' : ''));
    toast((LANG === 'en' ? 'Cheat · fleet ' : '치트 · 함대 ') + fleetSize() + (LANG === 'en' ? ' ships' : '척'), 1800);
    return;
  }
  /* ---- M6 치트: 주점 테이블 · 길드 · 성당 · 알현실 · 유물 ---- */
  if (/^(주점게임|주점|테이블|블랙잭|주사위|tavern|blackjack|dice)(\s|$)/.test(code)) {
    const sub = code.replace(/^(주점게임|주점|테이블|블랙잭|주사위|tavern|blackjack|dice)\s*/, '');
    closeCheat();
    TAVX.where = (typeof TAVX !== 'undefined') ? TAVX.where : 'london';
    TAVX.from = 'room';
    toast(T('치트 · 주점 테이블', 'Cheat · tavern table'), 1400);
    if (/주사위|dice/.test(sub + code)) tavOpen('dice', 'room');
    else tavOpen('bj', 'room');
    return;
  }
  if (/^(길드|guild)(\s|$)/.test(code)) {
    closeCheat();
    toast(T('치트 · 모험가 길드', 'Cheat · adventurers’ guild'), 1400);
    m6GuildOpen('crew');
    return;
  }
  if (/^(성당|대성당|temple|cathedral)(\s|$)/.test(code)) {
    closeCheat();
    toast(T('치트 · 세인트 폴 대성당', 'Cheat · St Paul’s Cathedral'), 1400);
    templeAltar();
    return;
  }
  if (/^(알현실|알현|여왕|왕실|audience|throne|queen)(\s|$)/.test(code)) {
    closeCheat();
    toast(T('치트 · 화이트홀 알현실', 'Cheat · Whitehall presence chamber'), 1400);
    openAudience();
    return;
  }
  if (/^(유물|relic)(\s|$)/.test(code)) {
    const sub = code.replace(/^(유물|relic)\s*/, '');
    closeCheat();
    if (/^(감정|appraise)/.test(sub)) {
      for (const r of S.relics) if (!r.appraised) r.appraised = true;
      ok(T('모든 유물을 감정했습니다', 'All relics appraised'));
    } else {
      m6AddRelic();
      ok(T('미감정 유물 +1 — 대성당에서 감정하세요', 'Unidentified relic +1 — appraise at the cathedral'));
    }
    toast(T('치트 · 유물', 'Cheat · relic'), 1400);
    return;
  }
  /* ---- M7 치트: 유적 「뱀의 계단」 즉시 진입 ---- */
  if (/^(유적|뱀|뱀의계단|뱀의 계단|ruin|serpent)/.test(code)) {
    const sub = code.replace(/^(유적|뱀의계단|뱀의 계단|뱀|ruin|serpent)\s*/, '');
    const f = /3/.test(sub + code) ? 3 : /2/.test(sub + code) ? 2 : 1;
    closeCheat();
    toast(T('치트 · 유적 지하 ' + f + '층', 'Cheat · the ruin, B' + f), 1600);
    try { m7Ensure(); M7_RUIN.seen = true; } catch (e) { }
    fadeTo(() => m7Enter(f));
    return;
  }
  if (code === '쇼미더머니' || code === 'show me the money') {
    S.gold += 10000; try { if (typeof goldWhy === 'function') goldWhy('치트', 'cheat'); } catch (e) { } S.cheat.money = true; syncHUD(); ok(T('금화 +10,000 G — 지갑이 무거워졌습니다. (현재 ' + num(S.gold) + ' G)', 'Gold +10,000 G — your purse grows heavy. (now ' + num(S.gold) + ' G)')); toast(T('+10,000 G · 현재 ' + num(S.gold) + ' G', '+10,000 G · now ' + num(S.gold) + ' G'));
  } else if (code === '지도열기' || code === 'black sheep wall') {
    S.cheat.map = true; if (SCENES.sea && SCENES.sea.revealAll) SCENES.sea.revealAll();
    ok(T('안개가 걷혔습니다. 모든 해역이 지도에 드러납니다.', 'The fog lifts. Every sea is laid bare on the chart.')); toast(T('지도 열기', 'Reveal chart'));
  } else if (code === '무적' || code === 'power overwhelming') {
    S.cheat.inv = true; ok(T('선체가 빛납니다. 어떤 포탄도 뚫지 못합니다.', 'Your hull shines. No shot can pierce it.')); toast(T('무적 활성', 'Invincible on'));
  } else if (code === '즉시건조' || code === 'operation cwal') {
    S.cheat.build = true;
    if (SCENES.battle && SCENES.battle.repairAll) SCENES.battle.repairAll();
    ok(T('즉시 건조 — 선체·돛·선원이 완전히 회복됩니다.', 'Instant build — hull, sails and crew fully restored.')); toast(T('즉시 건조', 'Instant build'));
  } else if (!code) { no(T('암호를 입력하세요.', 'Enter a code.')); }
  else { no(T('알 수 없는 암호입니다. (' + raw + ')', 'Unknown code. (' + raw + ')')); }
}

/* ---------------- 게임 시작 ---------------- */
function startGame() {
  $('#title').classList.add('hidden');
  /* 2026-12-21 — 나머지 모듈(동적 로드)이 아직 실리는 중이면 다 실린 뒤에 런던으로(이미 다 왔으면 즉시) */
  const go = () => fadeTo(() => SCENES.port.enter());
  if (typeof window.__whenScriptsReady === 'function') window.__whenScriptsReady(go); else go();
}
