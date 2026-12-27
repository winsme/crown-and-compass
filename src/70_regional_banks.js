/* =========================================================================
   70 — 1.1.8 7대 권역 은행 (대출 · 예금 · 에디스 콜 우대) + 권역별 전용 은행장 NPC 7인
   · 7곳: 런던(왕립 은행) · 리스본 · 베네치아 · 케이프타운 · 고아 · 부산포 · 아바나
   · 통합 계좌(S.bank 하나) — 어느 은행에서 빌리거나 맡겨도 7곳 어디서나 조회·입출금·상환.
     · 대출: 기본 한도 10,000 G → 발전도·제압 해역·명성에 따라 최대 50,000 G (에디스 탑승 시 +20%)
             이자 30일마다 4% 단리(에디스 탑승 시 3%) · 만기 90일 · 연체 시 추가 대출 제한 + 부관 경고 1회
             분할 상환(1,000 / 5,000) · 전액 상환
     · 예금: 30일마다 2% 자동 적립(자유 입출금 · +1,000 / +5,000 / +10,000 / 출금 / 전액 출금)
   · 에디스 콜(회계사, beatrice) 탑승 중: 대출 이자 −1%p(4%→3%) · 대출 한도 +20% 우대 배지 + 실제 계산
   · 은행 실내: 런던은 기존 26_rooms_v3.js 「bank」 룸 · 권역 6곳은 같은 고화질 bank 배경 +
     권역별 틴트 + 권역별 전용 도트(은행장 성별·복식에 맞춘 c.bankdot_* · innk_med · innk_iberia)
   · 항구 지도 핀(🏦 은행) → 실제 길(walk) 자동 보행 → 문 앞 입장 → 은행장 대화 → 은행 시트
   · 저장 분리: S.bank 를 스토리(cac.m9save)·자유(cac.freeSave) 각각의 s 안에 따로 저장
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

/* ---------------- 7대 권역 은행 · 은행장 7인 ---------------- */
const BANK_ORDER = ['london', 'lisbon', 'venice', 'capetown', 'goa', 'busanpo', 'havana'];
const BANK_FIN = { base: 10000, max: 50000, rate: 0.04, rateEdith: 0.03, term: 90, depRate: 0.02, period: 30, edithBonus: 0.2 };

const BANK_PORTS = {
  london: {
    id: 'london', city: { ko: '런던', en: 'London' }, reg: 'iberia', roomKey: 'bank',
    bank: { ko: '왕립 은행', en: 'Royal Bank' },
    name: { ko: '아서 페리', en: 'Arthur Perry' },
    role: { ko: '왕립 은행 총재', en: 'Governor, Royal Bank' },
    pt: 'bank_arthur', dot: 'c.bank_clerk', dotZ: 2, tint: 'rgba(255,206,120,.20)',
    about: { ko: '템스 강가의 왕립 은행. 왕실의 인장과 런던 상인들의 신용을 함께 지키는, 일곱 항구 은행의 본점입니다.',
      en: 'The Royal Bank by the Thames — head office of the seven banks, keeping both the royal seal and the credit of London’s merchants.' },
    greet: [
      ['왕립 은행에 오신 걸 환영합니다. 돈은 바다보다 멀리 갑니다 — 장부만 바르다면.', 'Welcome to the Royal Bank. Money travels farther than the sea — if the ledger is kept straight.'],
      ['대출이든 예금이든, 이 장부는 일곱 항구가 함께 씁니다. 어디서 빌려도 어디서나 갚으면 되지요.', 'Loan or deposit, this ledger is shared by seven ports. Borrow here, repay at any of them.'],
      ['이자와 만기는 장부가 정직하게 적어 둡니다. 모험가의 배도 숫자 앞에서는 평등하지요.', 'Interest and term are written plainly in the ledger. Even an adventurer’s ship is equal before numbers.']
    ],
    overdue: ['…장부에 붉은 줄이 그어졌군요. 만기가 지났습니다. 연체 중에는 새 대출이 어렵지만, 상환은 어느 은행에서나 할 수 있습니다.', '…a red line has been drawn in the ledger. The loan is past its term. New borrowing must wait, but you can repay at any bank.']
  },
  lisbon: {
    id: 'lisbon', city: { ko: '리스본', en: 'Lisbon' }, reg: 'iberia', roomKey: 'm8rr_iberia_bank',
    bank: { ko: '이베리아 금화 은행', en: 'Iberian Gold House' },
    name: { ko: '이네스', en: 'Inês' },
    role: { ko: '이베리아 금화 은행장', en: 'Iberian gold banker' },
    pt: 'bank_ines', dot: 'c.innk_iberia', dotZ: 1.95, tint: 'rgba(255,150,96,.22)',
    about: { ko: '신대륙에서 흘러드는 금화와 은괴가 이 금고를 거쳐 유럽 전역으로 퍼집니다. 리스본 금화 상인들이 세운 은행이지요.',
      en: 'Gold and silver pouring in from the New World passes through this vault before it reaches all of Europe — a bank founded by Lisbon’s gold merchants.' },
    greet: [
      ['리스본의 금화는 무겁지요. 맡기면 이자가 붙고, 빌리면 약속이 붙습니다. 어느 쪽으로 오셨나요?', 'Lisbon’s gold is heavy. Leave it and it earns interest; borrow it and it carries a promise. Which brings you here?'],
      ['신대륙의 은화가 오늘도 부두에 닿았습니다. 장부는 일곱 항구가 함께 쓰니, 이 금고도 그중 하나일 뿐이지요.', 'New World silver touched the quay again today. The ledger is shared by seven ports — this vault is only one of them.'],
      ['금화를 세다 보면 사람이 보입니다. 약속을 지키는 상인에게는 이자도 너그럽게 붙여 드리지요.', 'Count gold long enough and you begin to see people. To a merchant who keeps their word, I am generous with interest.']
    ],
    overdue: ['만기가 지났군요. 금고의 문은 닫지 않겠지만, 연체 중에는 새 빚을 내어 드릴 수 없습니다. 갚는 것은 어느 항구에서나 되지요.', 'The term has passed. I will not shut the vault door, but I cannot lend more while it is overdue — and you may repay at any port.']
  },
  venice: {
    id: 'venice', city: { ko: '베네치아', en: 'Venice' }, reg: 'med', roomKey: 'm8rr_med_bank',
    bank: { ko: '산마르코 은행', en: 'Banco di San Marco' },
    name: { ko: '체칠리아', en: 'Cecilia' },
    role: { ko: '베네치아 금융가 은행장', en: 'Venetian financier' },
    pt: 'bank_cecilia', dot: 'c.innk_med', dotZ: 1.95, tint: 'rgba(96,214,180,.20)',
    about: { ko: '베네치아의 환어음과 해상 보험이 이 장부에서 오갑니다. 화폐의 무게보다 신용의 무게를 먼저 세는 은행이지요.',
      en: 'Venetian bills of exchange and marine insurance change hands on this ledger — a bank that weighs credit before coin.' },
    greet: [
      ['베네치아에서는 신용이 금화보다 오래갑니다. 장부 한 줄로 대양 건너 계약이 맺어지지요.', 'In Venice, credit outlasts gold. A single line in the ledger seals a contract across the ocean.'],
      ['물 위의 도시답게, 우리 은행도 어디든 이어져 있습니다. 일곱 항구 어디서든 같은 계좌를 보시게요.', 'Like the city on the water, our bank is joined everywhere. At any of the seven ports you see the same account.'],
      ['이자는 달력으로, 신용은 사람으로 갚는 법입니다. 서두르지 않으셔도 좋아요.', 'Interest is repaid by the calendar, credit by the person. There is no need to hurry.']
    ],
    overdue: ['만기가 지났어요. 저울은 기울었지만 무섭게 굴 필요는 없지요 — 연체 중에는 추가 대출만 막아 두겠습니다.', 'The term has passed, and the scales have tipped — no need for drama: only new borrowing is barred while it is overdue.']
  },
  capetown: {
    id: 'capetown', city: { ko: '케이프타운', en: 'Cape Town' }, reg: 'africa', roomKey: 'm8rr_africa_bank',
    bank: { ko: '희망봉 정산소', en: 'Cape Clearing House' },
    name: { ko: '남디', en: 'Nandi' },
    role: { ko: '희망봉 보험 정산관', en: 'Hope Cape insurance factor' },
    pt: 'bank_nandi', dot: 'c.bankdot_afr', dotZ: 1.5, tint: 'rgba(228,150,72,.22)',
    about: { ko: '희망봉을 도는 배들의 화물과 보험금을 셈하는 정산소입니다. 폭풍을 지난 배의 약속을 숫자로 바꿔 두지요.',
      en: 'A clearing house that tallies cargo and insurance payouts for ships rounding the Cape — turning a storm-tossed ship’s promise into numbers.' },
    greet: [
      ['폭풍을 이겨 낸 배의 보험금은 여기서 셈합니다. 빌리든 맡기든, 숫자는 정확하게 적어 둘게요.', 'The insurance of a ship that outlasted the storm is reckoned here. Borrow or deposit — I will write the figures exact.'],
      ['희망봉을 넘는 배는 준비가 철저해야 하지요. 장부도 마찬가지랍니다.', 'A ship rounding the Cape must be well prepared — and so must a ledger.'],
      ['정산서 한 장이면 바다 건너 상단도 믿고 거래를 맡깁니다. 신용은 이렇게 쌓이는 거예요.', 'One clean settlement sheet and guilds across the sea trust you with their trade. That is how credit is built.']
    ],
    overdue: ['만기가 지났어요. 폭풍 뒤에 오는 청구서처럼, 미루면 더 무거워집니다. 연체 중에는 새 대출은 멈춰 두겠습니다.', 'The term has passed. Like a bill after a storm, it only grows heavier if left unpaid. I must hold new loans while it is overdue.']
  },
  goa: {
    id: 'goa', city: { ko: '고아', en: 'Goa' }, reg: 'india_sea', roomKey: 'm8rr_india_sea_bank',
    bank: { ko: '고아 향신료 금고', en: 'Goa Spice Vault' },
    name: { ko: '라젠', en: 'Rajan' },
    role: { ko: '향신료 환전 금고지기', en: 'Spice exchange vault keeper' },
    pt: 'bank_rajan', dot: 'c.bankdot_ind', dotZ: 1.35, tint: 'rgba(255,178,84,.22)',
    about: { ko: '후추와 정향을 사고파는 상인들의 환전과 금고를 맡습니다. 인도양의 향신료 값이 이 저울에서 시작되지요.',
      en: 'Exchange and vault for the merchants who trade in pepper and clove — the price of Indian Ocean spice begins at these scales.' },
    greet: [
      ['향신료마다 값이 다르듯 이자에도 값이 있지요. 오늘의 저울은 공정합니다.', 'As every spice has its price, so does interest — today’s scales are fair.'],
      ['고아에 오는 배마다 금고를 열어 두었습니다. 빌리고 맡기는 일, 여기서 다 하시지요.', 'I keep the vault open for every ship that reaches Goa. Borrowing and keeping — it is all done here.'],
      ['후추 자루를 세는 손과 금화를 세는 손은 같은 손이지요. 틀리면 안 되니 두 번 세어 드립니다.', 'The hands that count pepper sacks are the same that count gold coins. Nothing may be off — so I count twice.']
    ],
    overdue: ['만기가 지났군요. 후추처럼, 빚도 오래 두면 매워집니다. 연체 중에는 추가 대출을 드릴 수 없습니다.', 'The term has passed. Like pepper, a debt grows hotter the longer it sits. No further loans while it is overdue.']
  },
  busanpo: {
    id: 'busanpo', city: { ko: '부산포', en: 'Busanpo' }, reg: 'korea', roomKey: 'm8rr_korea_bank',
    bank: { ko: '부산포 객주 환전소', en: 'Busanpo Gaekju Exchange' },
    name: { ko: '장만수', en: 'Jang Mansu' },
    role: { ko: '조선 객주 행수', en: 'Joseon merchant-house master' },
    pt: 'bank_mansu', dot: 'c.bankdot_kor', dotZ: 1.35, tint: 'rgba(110,170,230,.20)',
    about: { ko: '조선과 왜, 명의 화폐를 바꿔 주고 장삿배의 금고를 맡는 객주입니다. 큰 장은 신용에서 온다는 것이 행수의 말이지요.',
      en: 'A gaekju house that exchanges Joseon, Japanese and Ming coin and keeps the strongbox for merchant ships. “Great trade grows from trust,” says its master.' },
    greet: [
      ['어서 오시게. 왜관의 은화도 조선의 엽전도 여기서 바꾸고 맡기지요. 장부는 일곱 바다가 함께 쓴다 하니 기이한 일이야.', 'Welcome. Japanese silver and Joseon coin are both changed and kept here. They say seven seas share one ledger — a curious thing.'],
      ['장삿배는 신용으로 뜨지. 빌리고 갚는 데 거짓이 없어야 오래 장사하지.', 'A merchant ship floats on credit. Borrow and repay true, and trade will last long.'],
      ['조선의 엽전은 가벼워도, 그 무게를 세는 장부는 무겁지. 오늘 거래도 바르게 적어 두겠네.', 'Joseon coin is light, but the ledger that counts it is heavy. Today’s dealings will be entered straight.']
    ],
    overdue: ['만기가 지났구먼. 장부에 빚이 붉게 남았네. 연체 중에는 새 빚을 내어 줄 수 없지만, 갚는 것은 어느 항구에서나 되네.', 'The term has passed, and the debt stands in red in the ledger. I cannot lend more while it is overdue — but you may repay at any port.']
  },
  havana: {
    id: 'havana', city: { ko: '아바나', en: 'Havana' }, reg: 'caribbean', roomKey: 'm8rr_caribbean_bank',
    bank: { ko: '카리브 은화 은행', en: 'Caribbean Silver Bank' },
    name: { ko: '루시아', en: 'Lucía' },
    role: { ko: '카리브 식민지 은행장', en: 'Caribbean colonial banker' },
    pt: 'bank_lucia', dot: 'c.bankdot_cb', dotZ: 1.5, tint: 'rgba(90,224,214,.20)',
    about: { ko: '보물선단이 싣고 온 멕시코 은화가 이 금고에 잠시 머뭅니다. 아바나의 은화는 대서양 너머 시세까지 흔들지요.',
      en: 'Mexican silver carried by the treasure fleets rests a while in this vault — Havana’s silver moves prices across the Atlantic.' },
    greet: [
      ['아바나의 은화는 뜨겁지요. 금고에 잠시 맡겨 두면 이자가 식혀 줄 거예요.', 'Havana’s silver runs hot. Leave it in the vault a while and the interest will cool it.'],
      ['보물선단이 떠나기 전에 장부부터 맞춰 두세요. 어디서 빌려도 여기서 갚을 수 있답니다.', 'Settle the books before the treasure fleet sails. Borrow anywhere — and repay here, too.'],
      ['은괴 상자를 세는 일은 언제나 설레지요. 하지만 설레는 마음으로 장부를 쓰면 안 된답니다.', 'Counting silver chests never stops being thrilling. But one must never keep a ledger with a thrilling heart.']
    ],
    overdue: ['만기가 지났네요. 카리브의 태양처럼, 미룬 빚도 금세 뜨거워져요. 연체 중에는 새 대출은 멈추겠습니다.', 'The term has passed. Like the Caribbean sun, an unpaid debt heats up fast. No new loans while it is overdue.']
  }
};
function bankPortList() { return BANK_ORDER.slice(); }
function bankPortName(pid, en) { const B = BANK_PORTS[pid]; if (!B) return pid; return T(B.bank.ko, B.bank.en); }

/* ---------------- 상태 · 계산 ---------------- */
function bankEnsure() {
  try {
    if (typeof S === 'undefined' || !S) return null;
    if (!S.bank || typeof S.bank !== 'object') S.bank = {};
    const b = S.bank;
    if (!b.loan || typeof b.loan !== 'object') b.loan = {};
    const L = b.loan;
    if (typeof L.principal !== 'number' || !isFinite(L.principal)) L.principal = 0;
    if (typeof L.accrued !== 'number' || !isFinite(L.accrued)) L.accrued = 0;
    if (!L.startDay) L.startDay = 0;
    if (!L.dueDay) L.dueDay = 0;
    if (typeof L.periods !== 'number') L.periods = 0;
    if (!L.overdueWarned) L.overdueWarned = 0;
    if (!b.dep || typeof b.dep !== 'object') b.dep = { bal: 0, lastDay: 0 };
    if (typeof b.dep.bal !== 'number' || !isFinite(b.dep.bal)) b.dep.bal = 0;
    if (!b.dep.lastDay) b.dep.lastDay = 0;
    if (typeof b.tx !== 'number') b.tx = 0;
    return b;
  } catch (e) { return null; }
}
function bankToday() {
  try { if (typeof trDayOrd === 'function') return trDayOrd(); } catch (e) { }
  return (S.year || 1588) * 360 + ((S.mon || 1) - 1) * 30 + (S.day || 1);
}
function bankOrdTxt(ord) {
  const d0 = Math.max(0, (ord | 0) - 1), y = Math.floor(d0 / 360), rem = d0 - y * 360;
  return y + '.' + String(Math.floor(rem / 30) + 1).padStart(2, '0') + '.' + String(rem % 30 + 1).padStart(2, '0');
}
function bankEdith() { try { return !!(S.crewAboard && S.crewAboard.beatrice); } catch (e) { return false; } }
function bankRate() { return bankEdith() ? BANK_FIN.rateEdith : BANK_FIN.rate; }
function bankDevLevel() {
  let mx = 1;
  try { if (typeof trLevel === 'function' && S.invest) for (const k in S.invest) mx = Math.max(mx, trLevel(k)); } catch (e) { }
  return Math.max(1, Math.min(5, mx));
}
function bankSeasCount() { try { return (typeof freeConqueredCount === 'function') ? freeConqueredCount() : 0; } catch (e) { return 0; } }
function bankFame() { return Math.max(0, Math.round(S.fame || 0)); }
/* 한도 = 기본 10,000 + 발전도(최고 Lv.) + 제압 해역 + 명성 → 최대 50,000 G · 에디스 콜 탑승 시 +20% */
function bankLimitParts() {
  const dev = bankDevLevel();
  const devB = (dev - 1) * 2000;                                   /* Lv2 +2,000 … Lv5 +8,000 */
  const seas = Math.min(5, bankSeasCount());
  const seaB = seas * 3500;                                        /* 제압 해역 1곳 +3,500 … 5곳 +17,500 */
  const fame = bankFame();
  const fameB = Math.min(14500, Math.floor(fame / 10) * 500);       /* 명성 10당 +500 … 최대 +14,500 */
  const base = Math.max(BANK_FIN.base, Math.min(BANK_FIN.max, BANK_FIN.base + devB + seaB + fameB));
  const edith = bankEdith();
  const limit = edith ? Math.round(base * (1 + BANK_FIN.edithBonus)) : base;
  return { dev: dev, devB: devB, seas: seas, seaB: seaB, fame: fame, fameB: fameB, base: base, edith: edith, limit: limit };
}
function bankLoanTotal(L) { return Math.max(0, Math.round((L.principal || 0) + (L.accrued || 0))); }
function bankOverdue(L, today) { return !!(L && L.principal > 0 && today > L.dueDay); }

/* 시간 경과 반영 — 예금 30일마다 2% 자동 적립 · 대출 30일마다 단리 이자 · 만기 연체 경고(1회) */
function bankSync() {
  const b = bankEnsure(); if (!b) return null;
  const today = bankToday();
  const D = b.dep;
  if (D.bal > 0) {
    if (!D.lastDay) D.lastDay = today;
    const per = Math.floor((today - D.lastDay) / BANK_FIN.period);
    if (per > 0) {
      const before = D.bal;
      D.bal = Math.round(D.bal * Math.pow(1 + BANK_FIN.depRate, per));
      D.lastDay += per * BANK_FIN.period;
      b.lastDepInt = { day: today, amt: D.bal - before, per: per };
    }
  } else { D.lastDay = today; }
  const L = b.loan;
  if (L.principal > 0) {
    if (!L.startDay) L.startDay = today;
    if (!L.dueDay) L.dueDay = L.startDay + BANK_FIN.term;
    const per = Math.floor((today - L.startDay) / BANK_FIN.period);
    if (per > L.periods) {
      const n = per - L.periods;
      const add = Math.round(L.principal * bankRate()) * n;
      L.accrued += add; L.periods = per;
      b.lastLoanInt = { day: today, amt: add, per: n };
    }
    if (today > L.dueDay && !L.overdueWarned) { L.overdueWarned = 1; try { bankOverdueWarn(); } catch (e) { } }
  }
  return b;
}
/* 만기 연체 경고 — 부관(참모) 한마디 1회 (자유 모드: 루트 부관 카드 #frvadv · 그 밖: 에디스 콜 탑승 시 대화창, 아니면 안내) */
function bankOverdueWarn() {
  try {
    if (typeof freeOn === 'function' && freeOn() && typeof freeAdvisorMoment === 'function') {
      if (freeAdvisorMoment('bankdue')) return true;
    }
  } catch (e) { }
  try {
    if (S && S.crewAboard && S.crewAboard.beatrice && typeof say === 'function') {
      say('에디스 콜', T('선장님, 대출 만기가 지났습니다. 장부에 붉은 줄이 그어졌어요. 당장 독촉하지는 않지만, 연체 중에는 새 대출이 막힙니다 — 어느 은행에서나 갚을 수 있으니 틈날 때 장부를 정리하시죠.',
        'Captain, the loan has passed its term — there is a red line in the ledger now. No one will hound you today, but new borrowing is barred while it is overdue. You can repay at any bank, so settle the books when you can.'),
        [{ label: T('알겠다', 'Understood'), fn: closeDialog }], T('회계사 · 부관', 'Accountant · Officer'));
      return true;
    }
  } catch (e) { }
  try { toast(T('⚠ 대출 만기 연체 — 추가 대출이 제한됩니다. 상환은 어느 은행에서나 가능합니다.', '⚠ Loan overdue — new borrowing is blocked. You can repay at any bank.'), 3200); } catch (e) { }
  return false;
}

/* ---------------- 거래: 빌리기 · 갚기 · 맡기기 · 찾기 ---------------- */
function bankMarkSave() { try { if (typeof freeOn === 'function' && freeOn() && typeof freeSave === 'function') freeSave(); } catch (e) { } }
function bankBorrow(amt, portId) {
  const b = bankSync(); if (!b) return { ok: false };
  const L = b.loan, today = bankToday(), P = bankLimitParts();
  if (bankOverdue(L, today)) {
    toast(T('만기 연체 중에는 새 대출을 받을 수 없습니다 — 상환하면 다시 이용할 수 있습니다', 'Overdue loans: new borrowing is blocked — repay to borrow again'), 2400);
    return { ok: false, why: 'overdue' };
  }
  const rem = Math.max(0, P.limit - L.principal);
  if (rem <= 0) { toast(T('대출 한도를 모두 사용했습니다', 'Your credit limit is fully used'), 2000); return { ok: false, why: 'limit' }; }
  let n = (amt == null || amt < 0) ? rem : Math.floor(amt);
  n = Math.min(n, rem);
  if (n <= 0) { toast(T('빌릴 수 있는 금액이 없습니다', 'Nothing left to borrow'), 1800); return { ok: false, why: 'zero' }; }
  if (L.principal === 0) { L.startDay = today; L.dueDay = today + BANK_FIN.term; L.periods = 0; L.accrued = 0; L.overdueWarned = 0; }
  L.principal += n; S.gold += n; b.tx++;
  try { if (typeof sfx === 'function') sfx('coin', .2); } catch (e) { }
  try { syncHUD(); } catch (e) { }
  toast(T('🏦 ' + num(n) + ' G를 빌렸습니다 — 대출 원금 ' + num(L.principal) + ' G · 만기 ' + bankOrdTxt(L.dueDay),
    '🏦 Borrowed ' + num(n) + ' G — principal ' + num(L.principal) + ' G · due ' + bankOrdTxt(L.dueDay)), 2400);
  bankMarkSave();
  return { ok: true, amt: n };
}
function bankRepay(amt, portId) {
  const b = bankSync(); if (!b) return { ok: false };
  const L = b.loan, today = bankToday();
  const total = bankLoanTotal(L);
  if (L.principal <= 0 && L.accrued <= 0) { toast(T('갚을 대출이 없습니다', 'No loan to repay'), 1600); return { ok: false, why: 'none' }; }
  const gold = Math.floor(S.gold || 0);
  let n = (amt == null || amt < 0) ? total : Math.floor(amt);
  n = Math.min(n, total, gold);
  if (n <= 0) { toast(T('금화가 부족합니다', 'Not enough gold'), 1800); return { ok: false, why: 'gold' }; }
  const payInt = Math.min(L.accrued, n); L.accrued -= payInt;
  const payPrin = n - payInt; L.principal -= payPrin;
  S.gold = Math.max(0, S.gold - n);
  if (L.principal <= 0) { L.principal = 0; L.accrued = 0; L.startDay = 0; L.dueDay = 0; L.periods = 0; L.overdueWarned = 0; }
  b.tx++;
  try { if (typeof sfx === 'function') sfx('coin', .2); } catch (e) { }
  try { syncHUD(); } catch (e) { }
  toast(L.principal <= 0
    ? T('✔ 대출을 모두 갚았습니다 — ' + num(n) + ' G', '✔ Loan fully repaid — ' + num(n) + ' G')
    : T('🏦 ' + num(n) + ' G를 상환했습니다 — 남은 원금 ' + num(L.principal) + ' G', '🏦 Repaid ' + num(n) + ' G — principal left ' + num(L.principal) + ' G'), 2400);
  bankMarkSave();
  return { ok: true, amt: n, cleared: L.principal <= 0 };
}
function bankDeposit(amt, portId) {
  const b = bankSync(); if (!b) return { ok: false };
  const D = b.dep, today = bankToday();
  let n = Math.floor(amt || 0); if (n <= 0) return { ok: false };
  if (Math.floor(S.gold || 0) < n) { toast(T('금화가 부족합니다', 'Not enough gold'), 1800); return { ok: false, why: 'gold' }; }
  if (D.bal <= 0) D.lastDay = today;
  S.gold = Math.max(0, S.gold - n); D.bal += n; b.tx++;
  try { if (typeof sfx === 'function') sfx('coin', .18); } catch (e) { }
  try { syncHUD(); } catch (e) { }
  toast(T('🏦 ' + num(n) + ' G를 맡겼습니다 — 예금 잔액 ' + num(D.bal) + ' G', '🏦 Deposited ' + num(n) + ' G — balance ' + num(D.bal) + ' G'), 2200);
  bankMarkSave();
  return { ok: true, amt: n };
}
function bankWithdraw(amt, portId) {
  const b = bankSync(); if (!b) return { ok: false };
  const D = b.dep, today = bankToday();
  if (D.bal <= 0) { toast(T('찾을 예금이 없습니다', 'No deposit to withdraw'), 1600); return { ok: false, why: 'none' }; }
  let n = (amt == null || amt < 0) ? D.bal : Math.floor(amt);
  n = Math.min(n, D.bal);
  if (n <= 0) { toast(T('출금할 금액이 없습니다', 'Nothing to withdraw'), 1600); return { ok: false, why: 'zero' }; }
  D.bal -= n; S.gold += n;
  if (D.bal <= 0) { D.bal = 0; D.lastDay = today; }
  b.tx++;
  try { if (typeof sfx === 'function') sfx('coin', .18); } catch (e) { }
  try { syncHUD(); } catch (e) { }
  toast(T('🏦 ' + num(n) + ' G를 찾았습니다 — 예금 잔액 ' + num(D.bal) + ' G', '🏦 Withdrew ' + num(n) + ' G — balance ' + num(D.bal) + ' G'), 2200);
  bankMarkSave();
  return { ok: true, amt: n };
}

/* ---------------- 은행 시트 (대출 / 예금 / 안내 · 투자) ---------------- */
function bankInjectCSS() {
  if (typeof document === 'undefined' || document.getElementById('bankcss')) return;
  const st = document.createElement('style'); st.id = 'bankcss';
  st.textContent =
    '.bkhead{display:flex;gap:calc(var(--u)*12);align-items:center;margin-bottom:calc(var(--u)*6)}' +
    '.bkpt{flex:0 0 auto;width:calc(var(--u)*64);height:calc(var(--u)*85);border-radius:calc(var(--u)*6);border:calc(var(--u)*1.6) solid #c9a24b;background:#101929;overflow:hidden;box-shadow:0 calc(var(--u)*2) calc(var(--u)*8) rgba(0,0,0,.5)}' +
    '.bkpt canvas{display:block;width:100%;height:100%;image-rendering:pixelated}' +
    '.bkhd{flex:1;min-width:0;display:flex;flex-direction:column;gap:calc(var(--u)*2)}' +
    '.bkbn{font-size:calc(var(--u)*27);font-weight:800;color:#ffe08a;line-height:1.25}' +
    '.bknm{font-size:calc(var(--u)*20);color:#e2d5b8;line-height:1.3}' +
    '.bksub{font-size:calc(var(--u)*19);color:#a99a76;line-height:1.3}' +
    '.bkbadge{margin:calc(var(--u)*2) 0 calc(var(--u)*8);padding:calc(var(--u)*7) calc(var(--u)*10);border-radius:calc(var(--u)*6);border:calc(var(--u)*1.3) solid #ffd978;' +
    'background:linear-gradient(180deg,rgba(120,84,44,.78),rgba(46,32,18,.88));color:#ffe9b8;font-size:calc(var(--u)*20);line-height:1.35;font-weight:700}' +
    '.bktabs{display:flex;gap:calc(var(--u)*4);margin-bottom:calc(var(--u)*8)}' +
    '.bktabs .trtab{font-size:calc(var(--u)*24)}' +
    '.bkcard{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*6) calc(var(--u)*12);padding:calc(var(--u)*9) calc(var(--u)*11);border-radius:calc(var(--u)*6);' +
    'border:calc(var(--u)*1.2) solid rgba(201,163,83,.34);background:rgba(23,17,10,.6);margin-bottom:calc(var(--u)*6)}' +
    '.bkk{min-width:0}.bkk span{display:block;font-size:calc(var(--u)*20);line-height:1.2;color:#c3b491;white-space:nowrap}' +
    '.bkk b{display:block;margin-top:calc(var(--u)*1);color:#ffe6ab;font-size:calc(var(--u)*25);line-height:1.2;white-space:nowrap}' +
    '.bkline{font-size:calc(var(--u)*19);color:#a99a76;line-height:1.45;margin:calc(var(--u)*2) 0 calc(var(--u)*4)}' +
    '.bkline i{font-style:normal;white-space:nowrap}' +
    '.bkparts{display:flex;flex-wrap:wrap;gap:calc(var(--u)*2) calc(var(--u)*10);margin:calc(var(--u)*2) 0 calc(var(--u)*4);font-size:calc(var(--u)*19);line-height:1.4;color:#a99a76}' +
    '.bkparts span{white-space:nowrap;padding:calc(var(--u)*1) calc(var(--u)*6);border-radius:calc(var(--u)*4);border:calc(var(--u)*1) solid rgba(201,163,83,.26);background:rgba(20,15,9,.45)}' +
    '.bkparts span:first-child{color:#c9b78e;border-color:transparent;background:transparent;padding-left:0}'
    +
    '.bkstatus{display:flex;flex-wrap:wrap;column-gap:calc(var(--u)*6);row-gap:calc(var(--u)*1);font-size:calc(var(--u)*20);color:#ffe0a2;line-height:1.4;margin:calc(var(--u)*4) 0 calc(var(--u)*2);font-weight:700}' +
    '.bkstatus i{font-style:normal;white-space:nowrap}' +
    '.bkstatus i+i::before{content:"· ";color:#a9925e}' +
    '.bkstatus.warn{color:#ff9f7a}' +
    '.bkwarn{margin:calc(var(--u)*4) 0;padding:calc(var(--u)*7) calc(var(--u)*10);border-radius:calc(var(--u)*6);border:calc(var(--u)*1.2) solid rgba(232,104,92,.8);' +
    'background:rgba(90,24,18,.55);color:#ffd2c4;font-size:calc(var(--u)*20);line-height:1.4;font-weight:700}' +
    '.bkbtns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:calc(var(--u)*6);margin:calc(var(--u)*4) 0 calc(var(--u)*4)}' +
    '.bkbtns.c2{grid-template-columns:repeat(2,minmax(0,1fr))}.bkbtns.c1{grid-template-columns:minmax(0,1fr)}' +
    '.bkbtn{margin:0;height:calc(var(--u)*48);padding:0 calc(var(--u)*4);border-radius:calc(var(--u)*7);border:calc(var(--u)*1.3) solid rgba(226,192,126,.78);' +
    'background:linear-gradient(180deg,rgba(120,84,44,.95),rgba(46,32,18,.96) 60%,rgba(20,14,10,.96));color:#ffe7bb;font-family:inherit;font-weight:700;' +
    'font-size:calc(var(--u)*21);line-height:1;white-space:nowrap;cursor:pointer}' +
    '.bkbtn:active{background:linear-gradient(180deg,rgba(168,124,60,.96),rgba(70,50,26,.96))}' +
    '.bkbtn.go{border-color:#ffd98a;background:linear-gradient(180deg,#8d6a2c,#5d4418 60%,#2a1d08);color:#fff3cd}' +
    '.bkbtn.dis{opacity:.42;filter:grayscale(.5)}' +
    '.bkbtn.wide{width:100%;height:calc(var(--u)*52);font-size:calc(var(--u)*22)}' +
    '.bkcities{display:flex;flex-wrap:wrap;gap:calc(var(--u)*5);margin:calc(var(--u)*5) 0}' +
    '.bkchip{padding:calc(var(--u)*4) calc(var(--u)*8);border-radius:calc(var(--u)*12);border:calc(var(--u)*1.2) solid rgba(201,163,83,.45);color:#c3b491;font-size:calc(var(--u)*19);line-height:1.2;white-space:nowrap}' +
    '.bkchip.on{border-color:#ffe08a;color:#1a1206;background:#e9cd93;font-weight:800}' +
    '.bkperk{padding:calc(var(--u)*7) calc(var(--u)*10);border-radius:calc(var(--u)*6);border:calc(var(--u)*1.2) solid rgba(201,163,83,.45);background:rgba(23,17,10,.6);color:#e2d5b8;font-size:calc(var(--u)*20);line-height:1.45}' +
    '.bkperk.on{border-color:#ffd978;color:#ffe9b8}' +
    '.bkabout{font-size:calc(var(--u)*21);line-height:1.55;color:#e2d5b8}' +
    /* 항구 지도 핀 — 6개 권역 도시(.m8cp.bank) · 런던(.mppin.bankpin) */
    '.m8cp.bank{width:calc(var(--u)*34);height:calc(var(--u)*34);font-size:calc(var(--u)*19);background:linear-gradient(180deg,#f7dd8a,#c9963a);border-color:#fff6d8;' +
    'box-shadow:0 0 calc(var(--u)*9) rgba(255,214,120,.7),0 calc(var(--u)*2) calc(var(--u)*6) rgba(0,0,0,.5);z-index:4}' +
    '.mppin.bankpin{width:calc(var(--u)*34);height:calc(var(--u)*34);font-size:calc(var(--u)*19);background:linear-gradient(180deg,#f7dd8a,#c9963a);border-color:#fff6d8;' +
    'box-shadow:0 0 calc(var(--u)*9) rgba(255,214,120,.7),0 calc(var(--u)*2) calc(var(--u)*6) rgba(0,0,0,.5);z-index:4}' +
    '.mplegnum.bkno{font-size:calc(var(--u)*17)}';
  document.head.appendChild(st);
}

function bankOpenSheet(portId, tab) {
  const B = BANK_PORTS[portId] || BANK_PORTS.london;
  bankInjectCSS();
  const b = bankSync(); if (!b) return;
  tab = tab || 'loan';
  const today = bankToday(), L = b.loan, D = b.dep, P = bankLimitParts();
  const total = bankLoanTotal(L), overdue = bankOverdue(L, today), rate = bankRate(), gold = Math.floor(S.gold || 0);
  const kv = (k, v, cls) => '<div class="bkk"><span>' + k + '</span><b' + (cls ? ' class="' + cls + '"' : '') + '>' + v + '</b></div>';
  const tabBtn = (id, lab) => '<button type="button" class="trtab' + (tab === id ? ' on' : '') + '" data-bktab="' + id + '">' + lab + '</button>';

  let h = '<div class="bkhead">' +
    '<div class="bkpt"><canvas id="bkptcv" width="120" height="160"></canvas></div>' +
    '<div class="bkhd"><b class="bkbn">' + T(B.bank.ko, B.bank.en) + '</b>' +
    '<span class="bknm">' + T(B.name.ko + ' · ' + B.role.ko, B.name.en + ' · ' + B.role.en) + '</span>' +
    '<span class="bksub">' + T('통합 계좌 · 7대 권역 은행', 'Shared account · seven regional banks') + '</span></div></div>';
  if (P.edith) h += '<div class="bkbadge">' + T('🪙 에디스 콜 우대 적용 중', '🪙 Edith Cole perk active') + '<br>' + T('대출 이자 4%→3% · 대출 한도 +20%', 'Loan interest 4%→3% · credit limit +20%') + '</div>';
  h += '<div class="bktabs">' + tabBtn('loan', T('대출', 'Loans')) + tabBtn('deposit', T('예금', 'Deposit')) + tabBtn('info', T('안내 · 투자', 'Info · Invest')) + '</div>';

  if (tab === 'loan') {
    h += '<div class="bkcard">' +
      kv(T('갚을 잔액', 'Total owed'), num(total) + ' G', overdue ? 'warn' : '') +
      kv(T('대출 한도', 'Credit limit'), num(P.limit) + ' G') +
      kv(T('빌린 원금', 'Principal'), num(L.principal) + ' G') +
      kv(T('누적 이자', 'Interest due'), num(L.accrued) + ' G') + '</div>';
    h += '<div class="trbar"><i style="width:' + Math.min(100, Math.round(L.principal / Math.max(1, P.limit) * 100)) + '%"></i></div>';
    h += '<div class="bkline">' + (P.edith
      ? '<i>' + T('대출 이자 3% / 30일 · 단리 · 만기 90일', 'Loan interest 3% / 30 days · simple · 90-day term') + '</i> <i>' + T('(에디스 콜 우대 · 기본 4%)', '(Edith Cole perk · base 4%)') + '</i>'
      : '<i>' + T('대출 이자 4% / 30일 · 단리 · 만기 90일', 'Loan interest 4% / 30 days · simple · 90-day term') + '</i>') + '</div>';
    if (L.principal > 0) {
      const nextD = Math.max(0, L.startDay + (L.periods + 1) * BANK_FIN.period - today);
      const dueD = L.dueDay - today;
      h += '<div class="bkstatus' + (overdue ? ' warn' : '') + '"><i>' +
        T('다음 이자 D-' + nextD + ' (+' + num(Math.round(L.principal * rate)) + ' G)', 'Next interest D-' + nextD + ' (+' + num(Math.round(L.principal * rate)) + ' G)') + '</i><i>' +
        (dueD >= 0 ? T('만기 D-' + dueD, 'Due D-' + dueD) : T('만기 ' + (-dueD) + '일 연체', 'Overdue ' + (-dueD) + 'd')) + ' (' + bankOrdTxt(L.dueDay) + ')</i></div>';
    }
    if (overdue) h += '<div class="bkwarn">⚠ ' + T('만기 ' + (today - L.dueDay) + '일 연체 — 추가 대출이 제한됩니다. 상환하면 다시 이용할 수 있습니다.', 'Overdue by ' + (today - L.dueDay) + ' days — new borrowing is blocked. Repay to borrow again.') + '</div>';
    if (L.principal > 0) {
      h += '<div class="trsec">' + T('상환', 'Repay') + '</div>';
      const can1 = gold >= Math.min(1000, total), can5 = gold >= Math.min(5000, total), canAll = gold >= total;
      h += '<div class="bkbtns c2">' +
        '<button type="button" class="bkbtn' + (can1 ? '' : ' dis') + '" data-bk-act="repay" data-bk-amt="1000">' + T('1,000 G 상환', 'Repay 1,000 G') + '</button>' +
        '<button type="button" class="bkbtn' + (can5 ? '' : ' dis') + '" data-bk-act="repay" data-bk-amt="5000">' + T('5,000 G 상환', 'Repay 5,000 G') + '</button></div>' +
        '<div class="bkbtns c1"><button type="button" class="bkbtn wide go' + (canAll ? '' : ' dis') + '" data-bk-act="repay" data-bk-amt="all">' +
        T('전액 상환 (' + num(total) + ' G)', 'Repay in full (' + num(total) + ' G)') + '</button></div>';
      if (!canAll) h += '<div class="bkline">' + T('금화가 ' + num(total - gold) + ' G 부족합니다.', 'Short by ' + num(total - gold) + ' G.') + '</div>';
    }
    if (!overdue) {
      const rem = Math.max(0, P.limit - L.principal);
      h += '<div class="trsec">' + T(L.principal > 0 ? '추가 대출' : '대출 받기', L.principal > 0 ? 'Borrow more' : 'Take a loan') + '</div>';
      if (rem <= 0) {
        h += '<div class="trnote" style="margin-top:0">' + T('대출 한도를 모두 사용했습니다.', 'You have used your full credit limit.') + '</div>';
      } else {
        h += '<div class="bkbtns c3">' + [1000, 3000, 5000].map(a =>
          '<button type="button" class="bkbtn' + (a > rem ? ' dis' : '') + '" data-bk-act="borrow" data-bk-amt="' + a + '">' + num(a) + ' G</button>').join('') + '</div>' +
          '<div class="bkbtns c1"><button type="button" class="bkbtn wide" data-bk-act="borrow" data-bk-amt="all">' +
          T('남은 한도 전액 빌리기 (' + num(rem) + ' G)', 'Borrow up to limit (' + num(rem) + ' G)') + '</button></div>';
      }
    }
    h += '<div class="bkparts">' +
      '<span>' + T('한도 구성', 'Limit') + '</span>' +
      '<span>' + T('기본', 'Base') + ' 10,000</span>' +
      '<span>' + T('발전도 Lv.', 'Dev Lv.') + P.dev + ' +' + num(P.devB) + '</span>' +
      '<span>' + T('제압 해역 ', 'Seas ') + P.seas + ' +' + num(P.seaB) + '</span>' +
      '<span>' + T('명성 ', 'Fame ') + P.fame + ' +' + num(P.fameB) + '</span>' +
      (P.edith ? '<span>' + T('에디스 +20%', 'Edith +20%') + '</span>' : '') + '</div>';
  } else if (tab === 'deposit') {
    const nextIn = D.bal > 0 ? Math.max(0, D.lastDay + BANK_FIN.period - today) : BANK_FIN.period;
    h += '<div class="bkcard">' +
      kv(T('예금 잔액', 'Deposit balance'), num(D.bal) + ' G') +
      kv(T('보유 금화', 'Gold in hand'), num(gold) + ' G') +
      kv(T('이자율', 'Interest'), T('2% / 30일', '2% / 30d')) +
      kv(T('다음 이자', 'Next interest'), D.bal > 0 ? 'D-' + nextIn + ' (+' + num(Math.round(D.bal * BANK_FIN.depRate)) + ' G)' : '—') + '</div>';
    h += '<div class="trsec">' + T('예금 넣기', 'Deposit') + '</div><div class="bkbtns c3">' +
      [1000, 5000, 10000].map(a => '<button type="button" class="bkbtn' + (gold < a ? ' dis' : '') + '" data-bk-act="dep" data-bk-amt="' + a + '">+' + num(a) + ' G</button>').join('') + '</div>';
    h += '<div class="trsec">' + T('예금 찾기', 'Withdraw') + '</div><div class="bkbtns c3">' +
      [1000, 5000].map(a => '<button type="button" class="bkbtn' + (D.bal < a ? ' dis' : '') + '" data-bk-act="wd" data-bk-amt="' + a + '">−' + num(a) + ' G</button>').join('') +
      '<button type="button" class="bkbtn' + (D.bal <= 0 ? ' dis' : '') + '" data-bk-act="wd" data-bk-amt="all">' + T('전액 출금', 'Withdraw all') + '</button></div>';
    h += '<div class="trnote">' + T('자유 입출금 · 30일마다 2% 이자가 자동으로 붙습니다 · 일곱 항구 어디서나 같은 계좌입니다.', 'Deposit and withdraw freely · 2% interest is added automatically every 30 days · the same account at all seven ports.') + '</div>';
  } else {
    h += '<div class="bkabout">' + T(B.about.ko, B.about.en) + '</div>';
    h += '<div class="trsec">' + T('통합 계좌', 'Shared account') + '</div>';
    h += '<div class="trnote" style="margin-top:0">' + T('어느 은행에서 빌리거나 맡겨도 일곱 항구가 같은 계좌를 씁니다 — 조회·입출금·상환 모두 어디서나.', 'Borrow or deposit at any of them — all seven banks share one account for viewing, deposits, withdrawals and repayments.') + '</div>';
    h += '<div class="bkcities">' + BANK_ORDER.map(id => '<span class="bkchip' + (id === portId ? ' on' : '') + '">' + T(BANK_PORTS[id].bank.ko, BANK_PORTS[id].bank.en) + '</span>').join('') + '</div>';
    h += '<div class="trsec">' + T('에디스 콜 우대', 'Edith Cole perk') + '</div>';
    h += '<div class="bkperk' + (P.edith ? ' on' : '') + '">' + (P.edith
      ? '✓ ' + T('적용 중 — 대출 이자 4%→3% · 대출 한도 +20%', 'Active — loan interest 4%→3% · credit limit +20%')
      : T('회계사 에디스 콜을 탑승시키면 대출 이자 −1%p (4%→3%) · 대출 한도 +20%.', 'Sail with accountant Edith Cole aboard: loan interest −1%p (4%→3%) · credit limit +20%.')) + '</div>';
    h += '<div class="trsec">' + T('현재 항구 투자', 'Port investment') + '</div>';
    h += '<button type="button" class="bkbtn wide" data-bk-invest="' + portId + '">' +
      T('현재 항구 투자 (발전도 Lv.' + trLevel(portId) + ')', 'Invest in this port (development Lv.' + trLevel(portId) + ')') + '</button>';
    h += '<div class="trnote">' + T('항구 발전도가 오르면 대출 한도도 함께 늘어납니다.', 'As the port develops, your credit limit grows with it.') + '</div>';
  }

  const mb0 = (typeof document !== 'undefined') ? document.getElementById('modalBody') : null;
  const keep = (mb0 && !document.getElementById('modal').classList.contains('hidden')) ? mb0.scrollTop : 0;
  openSheet(T('🏦 ' + B.city.ko + ' 은행', '🏦 ' + B.city.en + ' — Bank'), h, [[T('닫기', 'Close'), closeSheet, 'ghost']]);
  const mb = document.getElementById('modalBody');
  if (mb) { mb.classList.add('shmod'); mb.scrollTop = keep; }
  try { if (mb) sheetScrollCue(mb); } catch (e) { }
  /* 초상화 */
  const cv = document.getElementById('bkptcv');
  if (cv) {
    try {
      ptImg(B.pt); ptPaint(cv, B.pt);
      const im = PT.imgs[B.pt];
      if (im && !im.complete) im.addEventListener('load', () => { try { ptPaint(cv, B.pt); } catch (e) { } }, { once: true });
    } catch (e) { }
  }
  /* 탭 · 버튼 */
  document.querySelectorAll('#modalBody [data-bktab]').forEach(el => {
    el.onclick = () => bankOpenSheet(portId, el.getAttribute('data-bktab'));
  });
  document.querySelectorAll('#modalBody [data-bk-act]').forEach(el => {
    el.onclick = () => {
      if (el.classList.contains('dis')) return;
      const act = el.getAttribute('data-bk-act'), a = el.getAttribute('data-bk-amt');
      const n = (a === 'all') ? -1 : parseInt(a, 10);
      if (act === 'borrow') bankBorrow(n, portId);
      else if (act === 'repay') bankRepay(n, portId);
      else if (act === 'dep') bankDeposit(n, portId);
      else if (act === 'wd') bankWithdraw(n, portId);
      bankOpenSheet(portId, tab);
    };
  });
  document.querySelectorAll('#modalBody [data-bk-invest]').forEach(el => {
    el.onclick = () => { const pid = el.getAttribute('data-bk-invest'); closeSheet(); openTradeSheet(pid, 'invest'); };
  });
  try { window.__reopenSheet = () => bankOpenSheet(portId, tab); } catch (e) { }
}

/* 은행장 대화 → [🏦 은행 업무 보기] → 은행 시트 */
function bankDialog(portId) {
  const B = BANK_PORTS[portId] || BANK_PORTS.london;
  const b = bankSync(); if (!b) return;
  const today = bankToday(), over = bankOverdue(b.loan, today);
  let gi = (B._gi || 0); B._gi = gi + 1;
  const g = over ? B.overdue : B.greet[gi % B.greet.length];
  const nm = T(B.name.ko, B.name.en);
  const rl = T(B.role.ko.indexOf(B.bank.ko) >= 0 ? B.role.ko : (B.role.ko + ' · ' + B.bank.ko), B.role.en.indexOf(B.bank.en) >= 0 ? B.role.en : (B.role.en + ' · ' + B.bank.en));
  say(nm, T(g[0], g[1]), [
    { label: T('🏦 은행 업무 보기', '🏦 Bank services'), icon: 'coin', fn: () => { closeDialog(); bankOpenSheet(portId, 'loan'); } },
    { label: T('닫기', 'Close'), fn: closeDialog }
  ], rl);
}

/* ---------------- 권역 은행 실내 (m8rr_<region>_bank) ---------------- */
function bankRoomsInit() {
  if (typeof ROOMS === 'undefined') return;
  const base = (typeof ROOMV3 !== 'undefined' && ROOMV3.bank) ? ROOMV3.bank : null;
  if (!base) return;
  for (const pid of BANK_ORDER) {
    const B = BANK_PORTS[pid];
    if (!B || pid === 'london' || B.roomKey === 'bank') continue;
    const key = B.roomKey;
    if (ROOMS[key]) continue;
    ROOMS[key] = {
      name: '', bg: 'room.bank', map: { sx: 0, sy: 0, sc: 1, dx: 0, dy: 215 }, bgRect: [0, 0, 720, 960],
      walk: base.walk, solid: base.solid, door: base.door, spawn: base.spawn,
      npcs: [{ spr: B.dot, x: 330, y: 248, z: B.dotZ, bob: true }],
      talks: [{ id: 'main', at: [330, 468], head: [330, 148], label_ko: '은행 업무', label_en: 'Banking' }],
      flick: base.flick, talkR: 230, keeper: null, kind: 'bank', region: B.reg
    };
  }
  if (typeof M8_ROOMNAME !== 'undefined' && !M8_ROOMNAME.bank) {
    M8_ROOMNAME.bank = { ko: '은행', en: 'Bank', npc_ko: '은행장', npc_en: 'Bank president', label_ko: '은행 업무', label_en: 'Banking' };
  }
}
bankRoomsInit();

/* 권역 은행 실내 틴트 — 같은 bank 배경을 권역 색으로 살짝 물들인다 */
function bankRoomTint(pid) {
  try {
    const B = BANK_PORTS[pid]; if (!B || !B.tint) return;
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = B.tint;
    ctx.fillRect(0, 0, CW, CH);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = B.tint;
    ctx.globalAlpha = .22;
    ctx.fillRect(0, 0, CW, CH);
    ctx.restore();
  } catch (e) { }
}

/* 지금 서 있는 권역 도시 id (m8city · m8c_* 실내) */
function bankCityNow() {
  try {
    if (typeof M8C !== 'undefined' && M8C && M8C.id && BANK_PORTS[M8C.id]) return M8C.id;
  } catch (e) { }
  return 'london';
}

/* 권역 은행 실내 안내인 대화 → 은행장 대화 (m8RoomTalk 'bank' 갈래) */
(function bankHookM8() {
  if (typeof m8RoomTalk === 'function') {
    const _orig = m8RoomTalk;
    m8RoomTalk = function (key, kind) {
      if (kind === 'bank') {
        const st = (typeof ROOMST !== 'undefined') ? ROOMST[key] : null;
        if (st && !st.nearTalk) { toast(T('은행장에게 가까이 가세요', 'Step closer to the bank president')); return; }
        bankDialog(bankCityNow());
        return;
      }
      return _orig.apply(this, arguments);
    };
  }
  if (typeof m8MakeRoom === 'function') {
    const _mk = m8MakeRoom;
    m8MakeRoom = function (key, srcKey, kind) {
      const R = _mk.apply(this, arguments);
      if (kind === 'bank' && R && typeof SCENES !== 'undefined' && SCENES[key] && !SCENES[key]._bankTint) {
        SCENES[key]._bankTint = 1;
        const d0 = SCENES[key].draw;
        const pid = bankCityNow();
        SCENES[key].draw = function () { d0.call(SCENES[key]); bankRoomTint(pid); };
      }
      return R;
    };
  }
})();

/* 시간이 흐르면 이자·만기가 저절로 반영되게 — 필요할 때만(대출·예금이 있을 때) 4초마다 확인 */
try {
  setInterval(function () {
    try {
      if (typeof S === 'undefined' || !S || !S.bank) return;
      if ((S.bank.loan && S.bank.loan.principal > 0) || (S.bank.dep && S.bank.dep.bal > 0)) bankSync();
    } catch (e) { }
  }, 4000);
} catch (e) { }

/* ---------------- 검증용 창구 ---------------- */
window.bankQA = {
  ports() { return BANK_ORDER.map(id => ({ id: id, bank: BANK_PORTS[id].bank.ko, name: BANK_PORTS[id].name.ko, role: BANK_PORTS[id].role.ko, pt: BANK_PORTS[id].pt, dot: BANK_PORTS[id].dot, roomKey: BANK_PORTS[id].roomKey })); },
  state() {
    const b = bankEnsure(); if (!b) return null;
    bankSync();
    const P = bankLimitParts(), today = bankToday();
    return { today: today, date: bankOrdTxt(today), loan: JSON.parse(JSON.stringify(b.loan)), dep: JSON.parse(JSON.stringify(b.dep)),
      total: bankLoanTotal(b.loan), overdue: bankOverdue(b.loan, today), limit: P.limit, base: P.base, parts: P, rate: bankRate(), edith: bankEdith(), gold: Math.floor(S.gold || 0) };
  },
  sync() { bankSync(); return window.bankQA.state(); },
  borrow(n) { return bankBorrow(n == null ? -1 : n, bankCityNow()); },
  repay(n) { return bankRepay(n == null ? -1 : n, bankCityNow()); },
  deposit(n) { return bankDeposit(n, bankCityNow()); },
  withdraw(n) { return bankWithdraw(n == null ? -1 : n, bankCityNow()); },
  open(portId, tab) { bankOpenSheet(portId || bankCityNow(), tab || 'loan'); },
  dialog(portId) { bankDialog(portId || bankCityNow()); },
  advance(days) { /* 테스트용: 날짜를 n일 앞으로 */ const d = Math.max(0, Math.floor(days || 0)); for (let i = 0; i < d; i++) { S.day++; if (S.day > 30) { S.day = 1; S.mon++; if (S.mon > 12) { S.mon = 1; S.year++; } } } try { if (S.mkt) S.mkt.day = trDayOrd(); } catch (e) { } return bankToday(); },
  limits(cfg) { /* 테스트용: 발전도·제압 해역·명성 바꿔 한도 계산 확인 */ if (cfg.dev != null) { S.invest = S.invest || {}; S.invest.london = cfg.dev; } if (cfg.seas != null) { S.free = S.free || { pts: {}, out: {}, tradeAcc: {}, cgSeen: {}, endings: {}, titles: [], rv: {} }; const ids = ['europe', 'med', 'afro_ind', 'east_asia', 'americas']; for (let i = 0; i < ids.length; i++) S.free.out[ids[i]] = (i < cfg.seas) ? 1 : 0; } if (cfg.fame != null) S.fame = cfg.fame; if (cfg.edith != null) { S.crewAboard = S.crewAboard || {}; S.crewAboard.beatrice = !!cfg.edith; } return bankLimitParts(); },
  reset() { S.bank = null; bankEnsure(); return window.bankQA.state(); }
};

try { bankInjectCSS(); } catch (e) { }
console.log('[bank] 7대 권역 은행 로드 — ' + BANK_ORDER.map(id => BANK_PORTS[id].bank.ko).join(' · '));
