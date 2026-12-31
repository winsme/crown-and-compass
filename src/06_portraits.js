/* =========================================================================
   06 — 16비트 개별 초상화 94인 표시 런타임 (2026-12-19)
   · 데이터: 05_portraits.js (PORTRAIT_META · PORTRAIT_ALIAS · PORTRAIT_ALIAS_FULL)
   · 이미지: assets/img/portraits/<id>.webp (120×160 네이티브 · 무손실) — 외부 웹은 assetBaseURL() 기준
   · 평소 대화창(#dlg · say) 과 스토리 대화창(#m9cBox · 50_m9_story) 왼쪽 금장 액자에 도트 초상화.
   · 컷씬(scene.cut)은 대화창 뒤에 대형 반신(#m9cBust) + 넓은 레터박스 + 장 제목.
   · 도트 선명도: 캔버스 내부는 언제나 120×160 네이티브 격자. 화면 표시는 기기 픽셀 정수배(k)
     만 쓰도록 --pk(= k / devicePixelRatio CSS px per native px)를 계산해 CSS 에 넘긴다.
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

const PT = {
  imgs: {},        // id → Image
  dlgId: null,     // #dlg 에 떠 있는 초상화 id
  storyId: null,   // #m9cBox 금장 액자 초상화 id
  bustId: null,    // 컷씬 대형 반신 id
  cut: false,      // 현재 스토리 씬이 컷씬인가
  pk: 1, k: 1,     // CSS px per native px · device px per native px
  warmed: false
};

/* ---------------- 이름 해석 ---------------- */
function ptNorm(s) {
  try {
    let x = String(s == null ? '' : s).normalize('NFD');
    x = x.replace(/[\u0300-\u036f]/g, '');
    x = x.normalize('NFC').toLowerCase();
    return x.replace(/[\s'’`"·.\-–—_,()[\]{}:;!?]/g, '');
  } catch (e) { return String(s == null ? '' : s).trim().toLowerCase(); }
}
function ptHeroId() {
  try { return (typeof M9 !== 'undefined' && M9 && M9.hero === 'evelyn') ? 'evelyn_hawk' : 'edward_hawk'; } catch (e) { return 'edward_hawk'; }
}
function ptLookup(name) {
  const k = ptNorm(name);
  if (!k) return null;
  const A = window.PORTRAIT_ALIAS || {};
  if (Object.prototype.hasOwnProperty.call(A, k)) return A[k];
  /* 도시명 접두·수식이 붙은 온전한 이름(「제노바 교역상 마르코」·「Marco the Factor of Genoa」)만 부분 일치 */
  const F = window.PORTRAIT_ALIAS_FULL || {};
  let best = null, bl = 0;
  for (const a in F) {
    if (a.length > bl && k.indexOf(a) >= 0) { best = F[a]; bl = a.length; }
  }
  if (best) return best;
  /* 1.1.29 (#46) — 「리스본 로드리고」·「카파 케말」처럼 도시·직함 접두가 붙은 이름도
     이름 끝(로드리고·케말)으로 같은 초상을 찾도록 끝맞춤(가장 긴 별칭 우선) */
  let bs = null, bsl = 0;
  for (const a in A) {
    if (a.length >= 3 && a.length > bsl && k.length > a.length && k.slice(-a.length) === a) { bs = A[a]; bsl = a.length; }
  }
  return bs;
}
function ptResolve(name, role) {
  const raw = String(name == null ? '' : name).trim();
  if (!raw) return null;
  if (raw === '{hero}') return ptHeroId();
  let id = ptLookup(raw);
  if (id) return id;
  /* 직함만으로 불리는 문맥 한정 화자 — Plymouth 주점 「주모」·조선소 「조선공」 */
  const n = ptNorm(raw), rn = ptNorm(role || '');
  let mode = '';
  try { mode = String((typeof S !== 'undefined' && S && S.mode) || ''); } catch (e) { }
  let port = '';
  try { port = (typeof m9PortId === 'function') ? String(m9PortId() || '') : ''; } catch (e) { }
  if (n === '주모' || n === 'tavernkeeper' || n === 'thekeeper') {
    const ply = /소금과그물|saltnet|salt&net/.test(rn) || mode === 'ply_tavern' || port === 'plymouth';
    if (ply) return 'greta';
    if (/닻과청어|anchorherring/.test(rn) || mode === 'tavern') return 'molly_fairwyn';
    return null;
  }
  if (n === '조선공' || n === 'mastershipwright' || n === 'shipwright') {
    if (mode === 'ply_shipyard' || mode === 'plymouth' || mode.indexOf('ply_') === 0 || port === 'plymouth') return 'tom_aske';
    return null;
  }
  return null;
}
function ptMeta(id) { return (window.PORTRAIT_META || {})[id] || null; }

/* ---------------- 이미지 로딩 ---------------- */
function ptUrl(id) {
  const B = (typeof assetBaseURL === 'function') ? assetBaseURL() : '';
  return B + 'assets/img/portraits/' + id + '.webp';
}
function ptImg(id) {
  if (!id) return null;
  let im = PT.imgs[id];
  if (!im) {
    im = new Image();
    im.decoding = 'async';
    im.onload = () => ptRepaint(id);
    im.onerror = () => { PT.imgFail = PT.imgFail || {}; PT.imgFail[id] = 1; };
    im.src = ptUrl(id);
    PT.imgs[id] = im;
  }
  return im;
}
function ptRepaint(id) {
  if (PT.dlgId === id) ptPaint(document.getElementById('dlgPortrait'), id);
  if (PT.storyId === id) ptPaint(document.getElementById('m9cPt'), id);
  if (PT.bustId === id) { ptBustSize(); ptBustPlace(); ptBustPaint(); }
}
/* 모든 초상화를 조용히 미리 받아 둔다(타이틀 뒤 유휴 — 대화 열 때 바로 뜨게). */
function ptWarmAll() {
  if (PT.warmed) return; PT.warmed = true;
  const ids = Object.keys(window.PORTRAIT_META || {});
  let i = 0;
  const next = () => {
    if (i >= ids.length) return;
    ptImg(ids[i++]);
    setTimeout(next, 90);
  };
  setTimeout(next, 3000);
}

/* ---------------- 도트 배경 + 초상화 캔버스(120×160) ---------------- */
const PT_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function ptPaint(cv, id) {
  if (!cv) return;
  const g = cv.getContext('2d'); const W = 120, H = 160;
  const meta = ptMeta(id) || {};
  const t = meta.t || [42, 78, 128];
  const base = [12, 18, 30];
  const im = g.createImageData(W, H), d = im.data;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = (x - 60) / 58, dy = (y - 62) / 66;
      let v = 1 - Math.sqrt(dx * dx + dy * dy); if (v < 0) v = 0;
      v = Math.pow(v, 1.25);
      const th = PT_BAYER[(y & 3) * 4 + (x & 3)] / 16;
      let lv = Math.floor(v * 5 + th); if (lv > 5) lv = 5; if (lv < 0) lv = 0; lv /= 5;
      const o = (y * W + x) * 4;
      d[o] = Math.round(base[0] + lv * (t[0] - base[0]));
      d[o + 1] = Math.round(base[1] + lv * (t[1] - base[1]));
      d[o + 2] = Math.round(base[2] + lv * (t[2] - base[2]));
      d[o + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  const img = PT.imgs[id];
  if (img && img.complete && img.naturalWidth) {
    g.imageSmoothingEnabled = false;
    try { g.drawImage(img, 0, 0, W, H); } catch (e) { }
  }
}

/* ---------------- 정수 배율 (--pk) ---------------- */
function ptStageW() {
  const st = document.getElementById('stage');
  return (st && st.clientWidth) ? st.clientWidth : (window.innerWidth || 390);
}
function ptScale() {
  const st = document.getElementById('stage');
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const sw = ptStageW();
  const target = Math.max(84, Math.min(160, sw * 0.305));         /* 390 CSS 폭에서 ≈119 → k=2(dpr2) / k=3(dpr2.75) */
  let k = Math.max(1, Math.round(target * dpr / 120));
  const kmax = Math.max(1, Math.floor(sw * 0.40 * dpr / 120));    /* 액자가 화면 폭 40% 를 넘지 않게 */
  if (k > kmax) k = kmax;
  const pk = k / dpr;
  PT.k = k; PT.pk = pk;
  /* --pk 는 단위 없는 수(네이티브 1px 당 CSS px 배율) — CSS 에서 calc(var(--pk) * 134px) 처럼 쓴다 */
  if (st) { try { st.style.setProperty('--pk', String(pk)); } catch (e) { } }
  return pk;
}
function ptBustScale() {
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const sw = ptStageW();
  const target = sw * 0.77;                                      /* 390 CSS 폭에서 ≈300 → dpr2 k=5 (300×400 CSS) */
  let k = Math.max(1, Math.round(target * dpr / 120));
  const kmax = Math.max(1, Math.floor(sw * 0.82 * dpr / 120));
  if (k > kmax) k = kmax;
  return k / dpr;
}

/* ---------------- 평소 대화창(#dlg · say) ---------------- */
function ptSayApply(name, role) {
  try {
    const d = document.getElementById('dlg'); if (!d) return;
    const id = ptResolve(name, role);
    PT.dlgId = id || null;
    d.classList.toggle('haspt', !!id);
    const fr = document.getElementById('dlgFrame');
    if (fr) fr.classList.toggle('hidden', !id);
    if (id) {
      ptScale();
      ptImg(id);
      ptPaint(document.getElementById('dlgPortrait'), id);
    }
  } catch (e) { }
}

/* ---------------- 스토리 대화창·컷씬 (#m9c) ---------------- */
const PT_PART = {
  1: { ko: '1부 · 유리 뒤의 바다', en: 'Part One · The Sea Behind Glass' },
  2: { ko: '2부 · 같은 바다, 다른 거울', en: 'Part Two · The Same Sea, Other Mirrors' },
  3: { ko: '3부 · 은과 화약의 동쪽', en: 'Part Three · Silver and Powder in the East' },
  4: { ko: '4부 · 닻의 계절', en: 'Part Four · The Season of the Anchor' }
};
const PT_CH = {
  2: { ko: 'Ch2 · 청어와 사슬', en: 'Ch2 · Herring and Chain' },
  3: { ko: 'Ch3 · 반쪽 약관', en: 'Ch3 · The Half Clause' },
  4: { ko: 'Ch4 · 봉쇄', en: 'Ch4 · The Blockade' },
  5: { ko: 'Ch5 · 유실', en: 'Ch5 · Lost at the Cape' },
  6: { ko: 'Ch6 · 닻의 이름', en: 'Ch6 · The Anchor’s Name' },
  7: { ko: 'Ch7 · 밀수선', en: 'Ch7 · The Smuggler' },
  8: { ko: 'Ch8 · 거울의 방', en: 'Ch8 · The Mirror Room' },
  9: { ko: 'Ch9 · 청산', en: 'Ch9 · The Clearing' },
  10: { ko: 'Ch10 · 일곱 번째 증언', en: 'Ch10 · The Seventh Testimony' },
  11: { ko: 'Ch11 · 닻의 계절', en: 'Ch11 · The Season of the Anchor' },
  12: { ko: 'Ch12 · 크라운 & 컴퍼스', en: 'Ch12 · Crown & Compass' },
  13: { ko: '후일담 · 모두의 바다', en: 'Afterword · The Common Sea' }
};
function ptCutBanner(sc) {
  const el = document.getElementById('m9cCutTitle'); if (!el) return;
  const a = el.querySelector('.a'), b = el.querySelector('.b');
  if (!sc) { if (a) a.textContent = ''; if (b) b.textContent = ''; return; }
  const part = (sc.part === 4) ? 4 : ((sc.part === 3) ? 3 : (sc.part === 2 ? 2 : 1));
  let ch = PT_CH[sc.ch] || null;
  if (part === 1 && sc.ch >= 4) ch = { ko: '후일담 · 뱀의 계단', en: 'Afterword · The Serpent’s Stair' };
  if (part === 2 && sc.ch >= 7) ch = { ko: '후일담 · 같은 바다', en: 'Afterword · The Same Sea' };
  if (part === 3 && sc.ch >= 11) ch = { ko: '후일담 · 일곱 번째 증언', en: 'Afterword · The Seventh Testimony' };
  if (part === 4 && sc.ch >= 13) ch = { ko: '후일담 · 모두의 바다', en: 'Afterword · The Common Sea' };
  /* 1.1.29 (#43) — 장 제목 중복 표시 수정: 「4부 · 닻의 계절」 아래에 「Ch11 · 닻의 계절」이 겹쳐 나오던 것.
     내부 번호(Ch11)를 숨기고, 장 이름이 부 제목과 같으면 장 번호만 보여 준다 (예: 4부 · 닻의 계절 / 1장 · 크라운 & 컴퍼스) */
  const isEn = (typeof LANG !== 'undefined' && LANG === 'en');
  const partTxt = isEn ? PT_PART[part].en : PT_PART[part].ko;
  if (a) a.textContent = partTxt;
  let bTxt = '';
  try {
    const full = (typeof m9ChapterTitle === 'function' && sc.ch != null) ? m9ChapterTitle(part, sc.ch) : '';
    if (full) {
      const ix = full.indexOf(' · ');
      const head = ix >= 0 ? full.slice(0, ix) : full;
      const nm = ix >= 0 ? full.slice(ix + 3) : '';
      const h2 = head.replace(/^\d+부\s*/, '').trim();
      const psub = partTxt.indexOf(' · ') >= 0 ? partTxt.slice(partTxt.indexOf(' · ') + 3) : '';
      bTxt = (nm && nm !== psub) ? (h2 ? h2 + ' · ' + nm : nm) : h2;
    } else if (ch) {
      bTxt = (isEn ? ch.en : ch.ko).replace(/^Ch\s*\d+\s*[·:：-]?\s*/i, '');
    }
  } catch (e) { bTxt = ch ? ((isEn ? ch.en : ch.ko).replace(/^Ch\s*\d+\s*[·:：-]?\s*/i, '')) : ''; }
  if (b) b.textContent = bTxt;
}
/* 2026-12-26(1.0.5) — 컷씬 반신: 액자 없는 거대 반신 → 대화창과 같은 금장 액자(도트 정수배)로 통일 */
function ptBustSize() {
  const fr = document.getElementById('m9cBustFrame'); if (!fr) return;
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const sw = ptStageW();
  const target = sw * 0.50;                                  /* 390 CSS 폭 → 약 195 CSS */
  let k = Math.max(1, Math.round(target * dpr / 120));
  const kmax = Math.max(1, Math.floor(sw * 0.60 * dpr / 120));
  if (k > kmax) k = kmax;
  const pk = k / dpr;
  fr.style.setProperty('--pk', String(pk));
  fr.style.width = (134 * pk) + 'px';
  fr.style.height = (174 * pk) + 'px';
}
/* 반신을 대화창 뒤에 세운다 — 대화 상자 윗변보다 살짝 아래까지 잠기게(box 뒤에 서 있는 느낌) */
function ptBustPlace() {
  try {
    const wrap = document.getElementById('m9cBustWrap'), box = document.getElementById('m9cBox'), stage = document.getElementById('stage');
    if (!wrap || !box || !stage || wrap.classList.contains('hidden')) return;
    const br = box.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    if (!br.height) return;
    if (PT.cut) {
      /* 2026-12-26(1.0.6) — 승인 시안: 컷씬 반신 액자는 화면 중앙(위에서 40%)에 균형 배치, 대화창은 그림 하단 안쪽 */
      const fr = document.getElementById('m9cBustFrame');
      const fh = fr ? fr.offsetHeight : 0;
      wrap.style.bottom = Math.max(0, Math.round(sr.height * 0.605 - fh / 2)) + 'px';
      return;
    }
    const boxTop = br.top - sr.top;
    const overlap = Math.min(Math.round(sr.height * 0.07), Math.round(br.height * 0.30));
    const bottom = Math.max(0, Math.round(sr.height - boxTop - overlap));
    wrap.style.bottom = bottom + 'px';
  } catch (e) { }
}
function ptBustPaint() {
  try {
    const cv = document.getElementById('m9cBustCv');
    if (cv && PT.bustId) ptPaint(cv, PT.bustId);
  } catch (e) { }
}
function ptBustSet(id) {
  const wrap = document.getElementById('m9cBustWrap');
  if (!wrap) return;
  PT.bustId = id;
  ptImg(id);
  wrap.classList.remove('hidden');
  ptBustSize();
  ptBustPaint();
  ptBustPlace();
  requestAnimationFrame(() => { try { ptBustPlace(); ptBustPaint(); } catch (e) { } });
}
function ptBustHide() {
  PT.bustId = null;
  const wrap = document.getElementById('m9cBustWrap');
  if (wrap) wrap.classList.add('hidden');
}
function ptCutOn(on) {
  PT.cut = !!on;
  const m9c = document.getElementById('m9c');
  if (m9c) m9c.classList.toggle('cut', !!on);
  /* 2026-12-26(1.0.6) — 항구 도시 안 나레이션: 그림(하단 976u)과 대사창 사이 빈 남색 띠를 없애도록 대사창을 그림 하단 안쪽으로 올린다 */
  try { if (m9c) m9c.classList.toggle('citylift', !on && typeof S !== 'undefined' && S && S.mode === 'm8city'); } catch (e) { }
  const sh = document.getElementById('m9cCutShade');
  if (sh) sh.classList.toggle('hidden', !on);
  const tl = document.getElementById('m9cCutTitle');
  if (tl) tl.classList.toggle('hidden', !on);
  if (!on) ptBustHide();
}
/* 씬 시작 — m9Open() 에서 호출 */
function ptStoryOpen(sc) {
  try {
    ptScale();
    const box = document.getElementById('m9cBox'), fr = document.getElementById('m9cFrame');
    PT.storyId = null;
    if (box) { box.classList.remove('haspt', 'cut', 'noimg'); }
    if (fr) fr.classList.add('hidden');
    ptBustHide();
    /* 2026-12-26 (1.0.7) — 이벤트 CG 씬(sc.cg)은 반신 컷 레이아웃 대신 CG 배경 위 대화창 */
    if (sc && sc.cut && !sc.cg) { ptCutOn(true); if (box) box.classList.add('cut'); ptCutBanner(sc); }
    else ptCutOn(false);
    const nx = document.getElementById('m9cNx'); /* noop — 레이아웃 기준 유지 */
    void nx;
  } catch (e) { }
}
/* 씬 종료 — m9Close() 에서 호출 */
function ptStoryClose() {
  try {
    ptCutOn(false);
    const box = document.getElementById('m9cBox'), fr = document.getElementById('m9cFrame');
    PT.storyId = null;
    if (box) box.classList.remove('haspt', 'cut', 'noimg');
    if (fr) fr.classList.add('hidden');
    ptBustHide();
  } catch (e) { }
}
/* 스텝 종류별 갱신 — m9Step() 에서 호출 (kind: 's' | 'n' | 'c' | 'card') */
function ptStoryStep(kind, st) {
  try {
    const box = document.getElementById('m9cBox'), fr = document.getElementById('m9cFrame');
    if (!box) return;
    const sc = (typeof M9 !== 'undefined' && M9) ? M9.cur : null;
    const cut = !!(sc && sc.cut && !sc.cg);
    if (cut) {
      box.classList.add('cut'); box.classList.remove('haspt', 'noimg');
      if (fr) fr.classList.add('hidden');
      PT.storyId = null;
      ptCutOn(true);
      ptCutBanner(sc);
      if (kind === 's' && st) {
        const en = (typeof LANG !== 'undefined' && LANG === 'en');
        const nm = en ? (st.we || st.w) : st.w;
        const rl = en ? (st.re || st.r) : st.r;
        const id = ptResolve(nm, rl);
        if (id) ptBustSet(id);
      } else if (kind === 'card') {
        ptBustHide();
      }
      /* 내레이션·선택지에서는 직전 화자의 반신을 그대로 둔다 */
      requestAnimationFrame(() => { try { ptBustPlace(); } catch (e) { } });
      return;
    }
    /* 평소 스토리 대화 — 왼쪽 금장 액자 */
    box.classList.remove('cut');
    ptCutOn(false);
    let id = null;
    if (kind === 's' && st) {
      const en = (typeof LANG !== 'undefined' && LANG === 'en');
      const nm = en ? (st.we || st.w) : st.w;
      const rl = en ? (st.re || st.r) : st.r;
      id = ptResolve(nm, rl);
    }
    PT.storyId = id || null;
    if (id) {
      box.classList.add('haspt'); box.classList.remove('noimg');
      if (fr) fr.classList.remove('hidden');
      ptScale();
      ptImg(id);
      ptPaint(document.getElementById('m9cPt'), id);
    } else {
      box.classList.remove('haspt'); box.classList.add('noimg');
      if (fr) fr.classList.add('hidden');
    }
  } catch (e) { }
}
/* 카드(ti · ch) 표시 — m9ShowCard 에서 호출 */
function ptStoryCard() {
  try {
    if (PT.cut) ptBustHide();
  } catch (e) { }
}

/* ---------------- 창 크기 변화 ---------------- */
(function ptBind() {
  const onResize = () => {
    try {
      ptScale();
      if (PT.bustId) { ptBustSize(); ptBustPlace(); }
    } catch (e) { }
  };
  window.addEventListener('resize', () => setTimeout(onResize, 60));
  window.addEventListener('orientationchange', () => setTimeout(onResize, 240));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onResize);
  else onResize();
  try { ptWarmAll(); } catch (e) { }
})();
