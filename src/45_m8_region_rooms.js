/* =========================================================================
   45 — M8 권역별 실내 룸 (m8rr_{region}_{kind})
   · 배경: 생성한 24룸 (ASSETS.room.{region}_{kind}, 720×960) — 런던 실내 재활용 해소
   · 보행: 중앙 개방 바닥 + 하단 입구, 안내인은 카운터 앞 '바닥'에 위치 (가구 위 금지)
   © 2026 흑풍동자(wins1983). All rights reserved.
   ========================================================================= */
'use strict';

function m8rrBuild() {
  if (typeof ROOMS === 'undefined' || typeof ASSETS === 'undefined' || !ASSETS.room) return false;
  const KIND_META = {
    trade: { ko: '교역소', en: 'Trade house' },
    inn: { ko: '여관', en: 'Inn' },
    ship: { ko: '조선소', en: 'Shipyard' },
    guild: { ko: '상회', en: 'Guild hall' },
    temple: { ko: '성전', en: 'Basilica' },
    throne: { ko: '알현실', en: 'Presence chamber' }
  };
  const NPC_SPR = {
    med: 'ws_merchant', ottoman: 'ws_guard', iberia: 'ws_sailor', north: 'ws_gentleman'
  };
  const REGIONS = ['med', 'ottoman', 'iberia', 'north'];
  for (const reg of REGIONS) {
    for (const kind in KIND_META) {
      const key = 'm8rr_' + reg + '_' + kind;
      const asset = ASSETS.room[reg + '_' + kind];
      if (!asset || ROOMS[key]) continue;
      ROOMS[key] = {
        name: '',
        bg: 'room.' + reg + '_' + kind,
        /* 좌표계: 배경 아트 픽셀(720×960) — 화면 y+215 로 매핑 */
        map: { sx: 0, sy: 0, sc: 1, dx: 0, dy: 215 },
        bgRect: [0, 0, 720, 960],
        /* 개방 바닥: 후면 가구선(≈y470) 아래 전폭 — 통로 폭 96px+ */
        walk: [[92, 565, 628, 892]],
        solid: [],
        door: [340, 892, 380, 930],
        spawn: [360, 848],
        /* 안내인: y 560 — 바닥 위(가구/카운터 아님), 문 동선과 어긋나지 않게 중앙 */
        npcs: [{ spr: 'c.npr_' + reg, x: 360, y: 556, z: 1.5, bob: 1 }],
        talks: [],
        kind: kind, region: reg
      };
    }
  }
  return true;
}
window.m8rrBuild = m8rrBuild;
m8rrBuild();
