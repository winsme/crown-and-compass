/* ---- blackjack · dice — M6 여관 테이블 (베팅 → 승부 → 정산) ---- */
/* =========================================================================
   ① 블랙잭: 판돈 50/100/250/500 G → 두 장 배분 → 히트/스탠드/더블
      딜러는 17에서 스탠드 · 블랙잭 2.5배 · 하루 3판
   ② 항해사 주사위: 상대와 3주사위 승부 — 트리플·스트레이트·페어, 두 번 굴려 킵
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

const BJ_SUITS = ['♠', '♥', '♦', '♣'], BJ_RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const BJ_STAKES = [50, 100, 250, 500];
const BJS = { phase: 'bet', bet: 100, deck: [], you: [], dealer: [], hidden: true, doubled: false, busy: false, msg: '', result: null, net: 0 };
const DCS = { phase: 'bet', bet: 100, you: [0, 0, 0], deal: [0, 0, 0], hold: [false, false, false], rolls: 0, busy: false, msg: '', result: null, net: 0, yh: null, dh: null };

/* ---------------- 공통 렌더 ---------------- */
function tavBodyRefresh() {
  const b = document.querySelector('#modalBody .m6body');
  if (!b) { tavOpen(TAVX.tab); return; }
  b.innerHTML = (TAVX.tab === 'bj' ? bjBodyHTML() : TAVX.tab === 'dice' ? diceBodyHTML() :
    TAVX.tab === 'rumor' ? tavRumorHTML() : tavCrewHTML());
  bjWire(); diceWire(); tavWireOthers();
}
function bjNewDeck() {
  const d = [];
  for (const su of BJ_SUITS) for (const r of BJ_RANKS) d.push({ r, s: su });
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
/* 덱이 비면 새로 섞는다 — 빈 덱에서 pop 하면 undefined 카드가 섞여 판이 깨진다 */
function bjDraw() {
  if (!BJS.deck || BJS.deck.length === 0) BJS.deck = bjNewDeck();
  return BJS.deck.pop();
}
function bjVal(cards) {
  let total = 0, aces = 0;
  for (const c of (cards || [])) {
    if (!c || !c.r) continue;
    if (c.r === 'A') { total += 11; aces++; }
    else if ('JQK'.includes(c.r)) total += 10;
    else total += parseInt(c.r, 10);
  }
  while (total > 21 && aces > 0) { total -= 10; aces--; }
  return total;
}
function bjCardHTML(c, faceDown, cls) {
  if (faceDown) return '<div class="bjcard back ' + (cls || '') + '"><span>⚓</span></div>';
  const red = c.s === '♥' || c.s === '♦';
  return '<div class="bjcard' + (red ? ' red' : '') + ' ' + (cls || '') + '"><b>' + c.r + '</b><i>' + c.s + '</i><span class="big">' + c.s + '</span></div>';
}

/* ---------------- 블랙잭 ---------------- */
function bjBodyHTML() {
  const cx = tavCtx();
  const left = tavPlaysLeft('bj');
  const youV = bjVal(BJS.you);
  const dShown = BJS.hidden ? BJS.dealer.slice(0, 1) : BJS.dealer;
  const dV = BJS.hidden ? bjVal(BJS.dealer.slice(0, 1)) : bjVal(BJS.dealer);

  let h = '<div class="m6host">' + m6Portrait(cx.where === 'plymouth' ? 'npc_tavern_keeper' : 'ws_sailor') +
    '<div class="m6hostmain"><div class="m6nm">' + T(cx.where === 'plymouth' ? '주모' : '톰 배럿', cx.where === 'plymouth' ? 'The keeper' : 'Tom Barrett') +
    '<span class="m6tag">' + T('딜러', 'Dealer') + '</span></div>' +
    '<div class="m6st">' + T('하루 3판 · 남은 판 ', 'Three hands a day · left ') + '<b>' + left + '</b></div></div>' +
    '<div class="m6pot">' + T('건 돈', 'Staked') + '<b>' + num(BJS.bet) + ' G</b></div></div>';

  if (BJS.phase === 'bet') {
    h += '<div class="m6note">' + T('판돈을 고르고 카드를 받습니다. A는 1 또는 11, 21을 넘으면 버스트. 블랙잭은 2.5배.',
      'Choose a stake and take cards. Aces count 1 or 11; over 21 busts; blackjack pays 2.5×.') + '</div>';
    h += '<div class="m6stakes">' + BJ_STAKES.map(v =>
      '<button class="m6stake' + (v === BJS.bet ? ' on' : '') + '" data-stake="' + v + '"' + (S.gold < v ? ' disabled' : '') + '>' + num(v) + ' G</button>').join('') + '</div>';
    h += '<div class="m6dealt"><div class="m6cardrow">' +
      '<div class="bjcard back xl"><span>⚓</span></div><div class="bjcard back xl"><span>⚓</span></div>' +
      '<div class="bjcard back xl"><span>⚓</span></div><div class="bjcard back xl"><span>⚓</span></div>' +
      '</div></div>';
    h += '<div class="m6msg">' + (left ? T('카드 받기를 누르면 ' + num(BJS.bet) + ' G가 걸립니다.', 'Deal stakes ' + num(BJS.bet) + ' G.') :
      T('오늘은 셋 판을 다 쳤습니다. 몰리가 웃으며 카드를 접습니다.', 'Three hands played today. The dealer folds the cards.')) + '</div>';
    h += '<div class="m6qbtns"><button class="m6go on' + (left && S.gold >= BJS.bet ? '' : ' dis') + '" data-bj="deal">' +
      T('카드 받기 (' + num(BJS.bet) + ' G)', 'Deal (' + num(BJS.bet) + ' G)') + '</button></div>';
    return h;
  }

  h += '<div class="m6table">' +
    '<div class="m6trow"><div class="m6tname">' + T('상대 패', 'Dealer') + '</div>' +
      '<div class="m6cardrow">' + BJS.dealer.map((c, i) => bjCardHTML(c, BJS.hidden && i === 1, 'xl')).join('') + '</div>' +
      '<div class="m6tval">' + (BJS.hidden ? dV + ' + ?' : dV) + '</div></div>' +
    '<div class="m6tsep"></div>' +
    '<div class="m6trow"><div class="m6tname">' + T('내 패', 'You') + '</div>' +
      '<div class="m6cardrow">' + BJS.you.map(c => bjCardHTML(c, false, 'xl')).join('') + '</div>' +
      '<div class="m6tval you">' + youV + '</div></div>' +
    '</div>';
  h += '<div class="m6msg' + (BJS.phase === 'done' ? ' done' : '') + '">' + (BJS.phase === 'done' ? bjResultText() : BJS.msg) + '</div>';
  h += '<div class="m6econ"><span>' + T('건 돈 ', 'Stake ') + '<b>' + num(BJS.bet) + ' G</b>' + (BJS.doubled ? T(' · 더블', ' · doubled') : '') + '</span>' +
    '<span>' + T('지갑 ', 'Purse ') + '<b>' + num(S.gold) + ' G</b></span></div>';
  if (BJS.phase === 'play') {
    h += '<div class="m6qbtns">' +
      '<button class="m6go on" data-bj="hit">' + T('히트', 'Hit') + '</button>' +
      '<button class="m6go" data-bj="stand">' + T('스탠드', 'Stand') + '</button>' +
      (BJS.you.length === 2 && S.gold >= BJS.bet ? '<button class="m6go" data-bj="double">' + T('더블', 'Double') + '</button>' : '') +
      '</div>';
  } else if (BJS.phase === 'done') {
    h += '<div class="m6qbtns">' +
      (tavPlaysLeft('bj') ? '<button class="m6go on" data-bj="again">' + T('다시 내기', 'Another hand') + '</button>' : '') +
      '<button class="m6go" data-bj="bet">' + T('판돈 고르기', 'Change stake') + '</button>' +
      '</div>';
  }
  return h;
}
function bjWire() {
  const q = sel => document.querySelectorAll('#modalBody ' + sel);
  q('[data-stake]').forEach(el => el.onclick = () => { BJS.bet = parseInt(el.dataset.stake, 10) || 100; tavBodyRefresh(); });
  q('[data-bj]').forEach(el => el.onclick = () => {
    const a = el.dataset.bj;
    if (a === 'deal') bjDeal();
    else if (a === 'hit') bjHit();
    else if (a === 'stand') bjStand();
    else if (a === 'double') bjDouble();
    else if (a === 'again') { BJS.phase = 'bet'; tavBodyRefresh(); }
    else if (a === 'bet') { BJS.phase = 'bet'; tavBodyRefresh(); }
  });
}
function bjDeal() {
  if (BJS.phase !== 'bet') return;
  if (!tavPlaysLeft('bj')) { toast(T('오늘은 셋 판을 다 쳤습니다', 'Three hands played today')); return; }
  if (S.gold < BJS.bet) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
  S.gold -= BJS.bet; syncHUD();
  tavUsePlay('bj');
  BJS.deck = bjNewDeck(); BJS.you = [bjDraw(), bjDraw()];
  BJS.dealer = [bjDraw(), bjDraw()];
  BJS.hidden = true; BJS.doubled = false; BJS.busy = false; BJS.result = null; BJS.net = 0; BJS.resKind = null; BJS.pv = null; BJS.dv = null;
  BJS.phase = 'play';
  BJS.msg = T('카드를 나눴습니다. 한 장 더 받으시겠습니까?', 'Cards dealt. Another card?');
  tavBodyRefresh();
  if (bjVal(BJS.you) === 21) setTimeout(() => bjDealerPlay(true), 560);
}
function bjHit() {
  if (BJS.phase !== 'play' || BJS.busy) return;
  BJS.you.push(bjDraw());
  const v = bjVal(BJS.you);
  BJS.msg = v > 21 ? T('버스트! 21을 넘었습니다.', 'Bust — over 21.') : (v === 21 ? T('21! 좋습니다.', 'Twenty-one!') : T('한 장 더 받았습니다. (' + v + ')', 'Took a card. (' + v + ')'));
  tavBodyRefresh();
  if (v >= 21) setTimeout(() => bjDealerPlay(false), 460);
}
function bjDouble() {
  if (BJS.phase !== 'play' || BJS.busy || BJS.you.length !== 2) return;
  if (S.gold < BJS.bet) { toast(T('더블에 필요한 금화가 부족합니다', 'Not enough gold to double')); return; }
  S.gold -= BJS.bet; BJS.bet *= 2; BJS.doubled = true; syncHUD();
  BJS.you.push(bjDraw());
  const v = bjVal(BJS.you);
  BJS.msg = v > 21 ? T('더블! …버스트입니다.', 'Doubled — and bust.') : T('더블! 한 장만 받고 멈춥니다. (' + v + ')', 'Doubled! One card and stand. (' + v + ')');
  tavBodyRefresh();
  setTimeout(() => bjDealerPlay(false), 500);
}
function bjStand() {
  if (BJS.phase !== 'play' || BJS.busy) return;
  BJS.msg = T('스탠드 — 딜러가 카드를 엽니다.', 'Stand — the dealer turns her card.');
  bjDealerPlay(false);
}
function bjDealerPlay(playerBJ) {
  if (BJS.phase === 'done') return;
  BJS.busy = true; BJS.hidden = false; BJS.phase = 'deal';
  tavBodyRefresh();
  const step = () => {
    const dv = bjVal(BJS.dealer), pv = bjVal(BJS.you);
    if (dv < 17 && pv <= 21) {
      BJS.dealer.push(bjDraw());
      BJS.msg = T('딜러가 한 장 더 받습니다. (' + bjVal(BJS.dealer) + ')', 'The dealer draws. (' + bjVal(BJS.dealer) + ')');
      tavBodyRefresh();
      setTimeout(step, 540);
    } else bjSettle(playerBJ);
  };
  setTimeout(step, 560);
}
function bjResultText() {
  const pv = BJS.pv != null ? BJS.pv : bjVal(BJS.you), dv = BJS.dv != null ? BJS.dv : bjVal(BJS.dealer);
  const k = BJS.resKind;
  let txt = '';
  if (k === 'bust') txt = T('버스트 — 내가 졌습니다.', 'Bust — you lose.');
  else if (k === 'blackjack') txt = T('블랙잭! 2.5배를 받습니다.', 'Blackjack! Paid 2.5×.');
  else if (k === 'dealerbust') txt = T('딜러 버스트 — 내가 이겼습니다.', 'Dealer busts — you win.');
  else if (k === 'win') txt = T('내가 이겼습니다. (' + pv + ' 대 ' + dv + ')', 'You win. (' + pv + ' to ' + dv + ')');
  else if (k === 'push') txt = T('무승부 — 판돈을 돌려받습니다.', 'Push — stake returned.');
  else txt = T('딜러가 이겼습니다. (' + dv + ' 대 ' + pv + ')', 'Dealer wins. (' + dv + ' to ' + pv + ')');
  const net = BJS.net || 0;
  return txt + ' ' + (net > 0 ? T('(+' + num(net) + ' G)', '(+' + num(net) + ' G)') : net === 0 ? T('(본전)', '(even)') : T('(' + num(net) + ' G)', '(' + num(net) + ' G)'));
}
function bjSettle(playerBJ) {
  const pv = bjVal(BJS.you), dv = bjVal(BJS.dealer);
  const pBlack = playerBJ && pv === 21 && BJS.you.length === 2;
  let out = 0, kind = 'lose';
  if (pv > 21) { kind = 'bust'; out = 0; }
  else if (pBlack && !(dv === 21 && BJS.dealer.length === 2)) { kind = 'blackjack'; out = Math.round(BJS.bet * 2.5); }
  else if (dv > 21) { kind = 'dealerbust'; out = BJS.bet * 2; }
  else if (pv > dv) { kind = 'win'; out = BJS.bet * 2; }
  else if (pv === dv) { kind = 'push'; out = BJS.bet; }
  if (out) { S.gold += out; try { if (typeof goldWhy === 'function') goldWhy('주사위·블랙잭 상금', 'gambling winnings'); } catch (e) { } syncHUD(); }
  BJS.net = out - BJS.bet;
  BJS.pv = pv; BJS.dv = dv; BJS.resKind = kind;
  BJS.msg = bjResultText();
  BJS.phase = 'done'; BJS.busy = false;
  if (BJS.net > 0) S.molly = (S.molly || 0) + 1;
  try { sfx(BJS.net > 0 ? 'coin' : 'click', .4); } catch (e) { }
  tavBodyRefresh();
}

/* ---------------- 항해사 주사위 ---------------- */
function diceFaceHTML(v, big, held) {
  const map = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const on = new Set(map[v] || []);
  let cells = '';
  for (let i = 0; i < 9; i++) cells += '<i' + (on.has(i) ? '' : ' class="off"') + '></i>';
  const blank = !v ? '<em class="q">?</em>' : '';
  return '<div class="die' + (big ? ' xl' : '') + (held ? ' held' : '') + (v ? '' : ' blank') + '">' + cells + blank + (held ? '<div class="tag">★</div>' : '') + '</div>';
}
function diceHand(d) {
  const c = {}; d.forEach(v => c[v] = (c[v] || 0) + 1);
  const vals = Object.values(c).sort((a, b) => b - a);
  const sum = d.reduce((a, b) => a + b, 0);
  const u = [...new Set(d)].sort((a, b) => a - b);
  if (vals[0] === 3) return { rank: 3, name: T('트리플', 'Three of a kind'), en: 'Three of a kind', mul: 3.2, sum };
  if (u.length === 3 && u[1] === u[0] + 1 && u[2] === u[1] + 1) return { rank: 2, name: T('스트레이트', 'Straight'), en: 'Straight', mul: 1.4, sum };
  if (vals[0] === 2) return { rank: 1, name: T('페어', 'Pair'), en: 'Pair', mul: 0.5, sum };
  return { rank: 0, name: T('노 콤비', 'No combo'), en: 'No combo', mul: 0, sum };
}
function diceBodyHTML() {
  const cx = tavCtx();
  const left = tavPlaysLeft('dice');
  const yh = DCS.yh || (DCS.you.every(v => v > 0) ? diceHand(DCS.you) : null);
  const dh = DCS.dh;
  let h = '<div class="m6host">' + m6Portrait('ws_sailor') +
    '<div class="m6hostmain"><div class="m6nm">' + T('톰 배럿', 'Tom Barrett') + '<span class="m6tag">' + T('항해사 · 상대', 'Sailor · opponent') + '</span></div>' +
    '<div class="m6st">' + T('하루 3판 · 남은 판 ', 'Three rounds a day · left ') + '<b>' + left + '</b></div></div>' +
    '<div class="m6pot">' + T('건 돈', 'Staked') + '<b>' + num(DCS.bet) + ' G</b></div></div>';

  h += '<div class="m6note">' + T('주사위 세 개로 겨룹니다. 트리플 > 스트레이트 > 페어 > 합. 두 번 굴리고 킵한 주사위는 남습니다.',
    'Three dice each: three of a kind > straight > pair > high sum. Two rolls, and kept dice stay.') + '</div>';

  if (DCS.phase === 'bet') {
    h += '<div class="m6stakes">' + BJ_STAKES.map(v =>
      '<button class="m6stake' + (v === DCS.bet ? ' on' : '') + '" data-dstake="' + v + '"' + (S.gold < v ? ' disabled' : '') + '>' + num(v) + ' G</button>').join('') + '</div>';
  }
  h += '<div class="m6dicetable">' +
    '<div class="m6drow"><div class="m6tname">' + T('상대', 'Dealer') + '</div><div class="m6dice">' +
      DCS.deal.map(v => diceFaceHTML(v, true, false)).join('') + '</div>' +
      '<div class="m6dhand">' + (dh ? dh.name + '<b>' + dh.sum + '</b>' : '—') + '</div></div>' +
    '<div class="m6drow"><div class="m6tname">' + T('나', 'You') + '</div><div class="m6dice" id="m6diceYou">' +
      DCS.you.map((v, i) => diceFaceHTML(v, true, DCS.hold[i])).join('') + '</div>' +
      '<div class="m6dhand you">' + (yh ? yh.name + '<b>' + yh.sum + '</b>' : '—') + '</div></div>' +
    '</div>';
  h += '<div class="m6msg' + (DCS.phase === 'done' ? ' done' : '') + '">' + (DCS.phase === 'done' ? diceResultText() :
    (DCS.msg || T('주사위를 굴려 시작하세요. 첫 굴림 뒤 킵할 주사위를 눌러 고정합니다.', 'Roll to begin — tap dice to keep them.'))) + '</div>';
  h += '<div class="m6econ"><span>' + T('건 돈 ', 'Stake ') + '<b>' + num(DCS.bet) + ' G</b></span><span>' + T('지갑 ', 'Purse ') + '<b>' + num(S.gold) + ' G</b></span></div>';
  if (DCS.phase === 'bet') {
    h += '<div class="m6qbtns"><button class="m6go on' + (left && S.gold >= DCS.bet ? '' : ' dis') + '" data-dice="roll">' +
      T('굴리기 (' + num(DCS.bet) + ' G)', 'Roll (' + num(DCS.bet) + ' G)') + '</button></div>';
  } else if (DCS.phase === 'roll1') {
    h += '<div class="m6qbtns"><button class="m6go on" data-dice="roll2">' + T('다시 굴리기', 'Roll again') + '</button>' +
      '<button class="m6go" data-dice="settle">' + T('이대로 승부', 'Settle now') + '</button></div>';
  } else if (DCS.phase === 'roll2') {
    h += '<div class="m6qbtns"><button class="m6go on" data-dice="deal">' + T('상대와 승부', 'Show down') + '</button></div>';
  } else if (DCS.phase === 'done') {
    h += '<div class="m6qbtns">' + (left ? '<button class="m6go on" data-dice="again">' + T('한 판 더', 'Another round') + '</button>' : '') +
      '<button class="m6go" data-dice="bet">' + T('판돈 고르기', 'Change stake') + '</button></div>';
  }
  return h;
}
function diceWire() {
  const q = sel => document.querySelectorAll('#modalBody ' + sel);
  q('[data-dstake]').forEach(el => el.onclick = () => { DCS.bet = parseInt(el.dataset.dstake, 10) || 100; tavBodyRefresh(); });
  q('#m6diceYou .die').forEach((el, i) => el.onclick = () => {
    if (DCS.busy || (DCS.phase !== 'roll1' && DCS.phase !== 'roll2')) return;
    DCS.hold[i] = !DCS.hold[i];
    tavBodyRefresh();
  });
  q('[data-dice]').forEach(el => el.onclick = () => {
    const a = el.dataset.dice;
    if (a === 'roll') diceStart();
    else if (a === 'roll2') diceRoll2();
    else if (a === 'settle') diceShowdown();
    else if (a === 'deal') diceShowdown();
    else if (a === 'again') { DCS.phase = 'bet'; DCS.you = [0, 0, 0]; DCS.deal = [0, 0, 0]; DCS.hold = [false, false, false]; DCS.msg = ''; DCS.yh = null; DCS.dh = null; tavBodyRefresh(); }
    else if (a === 'bet') { DCS.phase = 'bet'; DCS.you = [0, 0, 0]; DCS.deal = [0, 0, 0]; DCS.hold = [false, false, false]; DCS.msg = ''; DCS.yh = null; DCS.dh = null; tavBodyRefresh(); }
  });
}
function diceAnimate(target, done) {
  let n = 0;
  const iv = setInterval(() => {
    n++;
    for (let i = 0; i < 3; i++) {
      if (target === 'you' && DCS.hold[i] && DCS.rolls > 1) continue;
      const v = rndi(1, 6);
      if (target === 'you') DCS.you[i] = v; else DCS.deal[i] = v;
    }
    const host = document.querySelector(target === 'you' ? '#m6diceYou' : '.m6drow:first-child .m6dice');
    if (host) {
      host.innerHTML = (target === 'you' ? DCS.you : DCS.deal).map((v, i) =>
        diceFaceHTML(v, true, target === 'you' && DCS.hold[i])).join('');
    }
    if (n >= 8) { clearInterval(iv); done(); }
  }, 70);
}
function diceStart() {
  if (DCS.phase !== 'bet') return;
  if (!tavPlaysLeft('dice')) { toast(T('오늘은 셋 판을 다 굴렸습니다', 'Three rounds rolled today')); return; }
  if (S.gold < DCS.bet) { toast(T('금화가 부족합니다', 'Not enough gold')); return; }
  S.gold -= DCS.bet; syncHUD(); tavUsePlay('dice');
  DCS.rolls = 1; DCS.busy = true; DCS.hold = [false, false, false]; DCS.yh = null; DCS.dh = null; DCS.result = null;
  DCS.msg = T('굴리는 중…', 'Rolling…');
  tavBodyRefresh();
  diceAnimate('you', () => {
    DCS.busy = false; DCS.phase = 'roll1';
    DCS.yh = diceHand(DCS.you);
    DCS.msg = T('« ' + DCS.yh.name + ' » — 킵할 주사위를 고르고 다시 굴리거나, 이대로 승부하세요.',
      '“' + DCS.yh.en + '” — keep dice and roll again, or settle now.');
    tavBodyRefresh();
  });
}
function diceRoll2() {
  if (DCS.phase !== 'roll1') return;
  DCS.rolls = 2; DCS.busy = true;
  DCS.msg = T('두 번째 굴림…', 'Second roll…');
  tavBodyRefresh();
  diceAnimate('you', () => {
    DCS.busy = false; DCS.phase = 'roll2';
    DCS.yh = diceHand(DCS.you);
    DCS.msg = T('« ' + DCS.yh.name + ' » — 상대와 승부하세요.', '“' + DCS.yh.en + '” — show down.');
    tavBodyRefresh();
  });
}
function diceShowdown() {
  if (DCS.busy || (DCS.phase !== 'roll1' && DCS.phase !== 'roll2')) return;
  DCS.busy = true;
  DCS.msg = T('톰이 주사위를 굴립니다…', 'Tom rolls…');
  tavBodyRefresh();
  diceAnimate('deal', () => {
    DCS.yh = diceHand(DCS.you); DCS.dh = diceHand(DCS.deal);
    const y = DCS.yh, d = DCS.dh;
    let out = 0;
    const win = y.rank > d.rank || (y.rank === d.rank && y.sum > d.sum);
    const tie = y.rank === d.rank && y.sum === d.sum;
    if (win) out = Math.round(DCS.bet * (2 + y.mul));
    else if (tie) out = DCS.bet;
    DCS.net = out - DCS.bet;
    if (out) { S.gold += out; try { if (typeof goldWhy === 'function') goldWhy('주사위·블랙잭 상금', 'gambling winnings'); } catch (e) { } syncHUD(); }
    if (win) S.molly = (S.molly || 0) + 1;
    DCS.resKind = win ? 'win' : tie ? 'tie' : 'lose';
    DCS.msg = diceResultText();
    DCS.phase = 'done'; DCS.busy = false;
    if (win) try { sfx('coin', .4); } catch (e) { }
    tavBodyRefresh();
  });
}

function diceResultText() {
  const y = diceHand(DCS.you), d = diceHand(DCS.deal);
  const k = DCS.resKind;
  let txt = '';
  if (k === 'win') txt = T('« ' + y.name + ' » 로 이겼습니다.', 'Won with “' + y.en + '”.');
  else if (k === 'tie') txt = T('같은 패 — 판돈을 돌려받습니다.', 'Same hand — stake returned.');
  else txt = T('« ' + d.name + ' » 에 졌습니다.', 'Lost to “' + d.en + '”.');
  const net = DCS.net || 0;
  return txt + ' ' + (net > 0 ? T('(+' + num(net) + ' G)', '(+' + num(net) + ' G)') : net === 0 ? T('(본전)', '(even)') : T('(' + num(net) + ' G)', '(' + num(net) + ' G)'));
}
/* 기존 호출부 호환 — 대화에서 바로 테이블로 */
function openBlackjack() { TAVX.tab = 'bj'; tavOpen('bj', 'talk'); }
function openDice() { TAVX.tab = 'dice'; tavOpen('dice', 'talk'); }
