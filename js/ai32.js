// ===================== 몬스터 행동 · 보스 고유 기술 (v0.43) =====================
// 모든 기술은 먼저 예고(번쩍임·바닥 표시)가 나오고, 점프·구르기·위치로 피할 수 있어요.
const mcxOf = m => m.x + m.w / 2, mcyOf = m => m.y + m.h / 2;
const toHero = m => Math.sign(tgtCx() - mcxOf(m)) || 1;
const aimAng = m => Math.atan2(tgtY() + 14 - mcyOf(m), tgtCx() - mcxOf(m));
const shotAt = (m, kind, ang, sp, o = {}) => eShoot(m, Object.assign({ kind, x: mcxOf(m), y: mcyOf(m), vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 3 }, o));
// 던져서 목표에 떨어지는 포물선
const lobAt = (m, kind, tx, o = {}) => { const t = o.time || 0.95, g = 460, y0 = m.y + 4, dy = GROUND - 6 - y0; eShoot(m, Object.assign({ kind, x: mcxOf(m), y: y0, vx: clamp((tx - mcxOf(m)) / t, -230, 230), vy: dy / t - g * t / 2, g, life: 3, w: 9, h: 9 }, o)); };
const boomAt = (m, x, y, r, kind = 'boom', mult = 0.8, warn = 0) => hazard(m, { kind, x: x - r, y: y - r, w: r * 2, h: r * 2, warn, active: 0.22, mult });
const slowPull = (dir, v, dt) => { if (!hero.dead && !hero.roll) hero.x = clamp(hero.x + dir * v * dt, level.wall || 0, level.w - (level.wall || 0) - hero.w); };

// ---------- 일반 몬스터 기술 ----------
// cd: 쉬는 시간, r: 이 거리 안이면 사용, tele: 예고 시간, go: 시작, up: 진행 중 (true를 주면 계속)
const AB = {
  leap:   { cd: 3.4, r: 110, tele: 0.55, go(m, a) { m.vy = -270; m.onGround = false; a.vx = clamp((tgtCx() - mcxOf(m)) / 0.75, -150, 150); a.t = 1.2; }, up(m, a) { if (m.onGround && a.t < 1.1) { burst(mcxOf(m), m.y + m.h, 8, '#d8c8a8'); return false; } a.v = a.vx; return true; } },
  charge: { cd: 4, r: 130, tele: 0.6, go(m, a) { m.dash = 0.55; m.dashDir = toHero(m); sfx.hurt(); a.t = 0.55; }, up(m, a) { a.v = m.dashDir * 165; return true; }, end(m) { m.dash = 0; m.stun = Math.max(m.stun, 0.5); } },
  dash:   { cd: 4, r: 150, tele: 0.5, go(m, a) { m.dash = 0.32; m.dashDir = toHero(m); a.t = 0.32; sfx.swing(); slashes.push({ x: mcxOf(m) + m.dashDir * 30, y: mcyOf(m), ang: 0, life: 0.22, max: 0.22, len: 90, color: a.o.c || '#ff5a6a' }); }, up(m, a) { a.v = m.dashDir * 280; return true; }, end(m) { m.dash = 0; m.stun = Math.max(m.stun, 0.45); } },
  swoop:  { cd: 3.8, r: 140, tele: 0.5, go(m, a) { a.t = 1.0; a.ang = aimAng(m); a.y0 = m.y; m.dash = 0.4; m.dashDir = toHero(m); sfx.swing(); }, up(m, a, dt) { if (a.t > 0.5) { a.v = Math.cos(a.ang) * 210; m.y = Math.min(GROUND - m.h - 2, m.y + Math.sin(a.ang) * 210 * dt); } else { a.v = Math.cos(a.ang) * 60; m.y -= 95 * dt; } return true; }, end(m) { m.dash = 0; } },
  shoot:  { cd: 3.2, r: 170, tele: 0.5, go(m, a) { const o = a.o, n = o.n || 1, b = aimAng(m); for (let i = 0; i < n; i++) shotAt(m, o.k, b + (i - (n - 1) / 2) * (o.sp || 0.28), o.v || 150, { mult: o.mult || 0.6, homing: o.home, w: o.w || 7, h: o.w || 7, life: o.life || 2.6 }); (o.snd || sfx.swing)(); a.t = 0.2; } },
  burst:  { cd: 4, r: 170, tele: 0.45, go(m, a) { a.t = 0.62; a.n = 0; a.g = 0; }, up(m, a, dt) { a.g -= dt; if (a.g <= 0 && a.n < 3) { a.n++; a.g = 0.18; shotAt(m, a.o.k, aimAng(m), 190, { mult: 0.45, w: 6, h: 6 }); sfx.bow(); } a.v = 0; return true; } },
  lob:    { cd: 3.8, r: 160, tele: 0.45, go(m, a) { const o = a.o; for (let i = 0; i < (o.n || 1); i++) lobAt(m, o.k, tgtCx() + (i ? rand(-46, 46) : 0), { mult: o.mult || 0.6, puddle: o.puddle, boom: o.boom }); sfx.swing(); a.t = 0.2; } },
  drop:   { cd: 2.8, r: 60, tele: 0.3, go(m, a) { eShoot(m, { kind: a.o.k, x: mcxOf(m), y: m.y + m.h, vx: 0, vy: 30, g: 300, life: 3, w: 9, h: 9, mult: 0.6, boom: a.o.boom, puddle: a.o.puddle }); a.t = 0.1; } },
  puff:   { cd: 4, r: 60, tele: 0.6, go(m, a) { hazard(m, { kind: a.o.k || 'poison', x: mcxOf(m) - 34, w: 68, h: 24, warn: 0.15, active: 1.3, mult: 0.35 }); a.t = 0.4; sfx.skill(); } },
  spikes: { cd: 4.2, r: 90, tele: 0.55, go(m, a) { for (const an of [-2.4, -1.57, -0.74]) shotAt(m, a.o.k, an, 190, { g: 300, mult: 0.5 }); a.t = 0.3; sfx.magic && sfx.magic(); } },
  guard:  { cd: 5, r: 110, tele: 0, go(m, a) { m.guard = 1.7; a.t = 1.7; }, up(m, a) { m.face = toHero(m); a.v = m.face * 14; return true; }, end(m, a) { m.guard = 0; if (a.o.then) { m.abNext = a.o.then; m.abT = 0; } } },
  burrow: { cd: 5.5, r: 150, tele: 0.45, go(m, a) { m.burrow = 1.1; a.t = 1.1; burst(mcxOf(m), GROUND - 2, 12, '#d8b070'); }, up(m, a, dt) { m.burrow = a.t; const b = m.bounds || [0, level.w], t = clamp(tgtCx() - m.w / 2, b[0], b[1] - m.w); a.v = clamp((t - m.x) * 5, -130, 130); if (Math.random() < 0.5) parts.push({ x: mcxOf(m) + rand(-8, 8), y: m.y + m.h - 1, vx: rand(-20, 20), vy: rand(-50, -20), g: 160, life: 0.4, max: 0.4, color: '#d8b070', size: 2 }); return true; }, end(m) { m.burrow = 0; hazard(m, { kind: 'spike', x: mcxOf(m) - 15, w: 30, h: 26, y: m.y + m.h - 26, warn: 0.45, active: 0.25, mult: 0.8 }); m.stun = 0.6; } },
  gust:   { cd: 5, r: 130, tele: 0.5, go(m, a) { a.t = 1.1; a.d = toHero(m); sfx.swing(); }, up(m, a, dt) { a.v = 0; const dx = (tgtCx() - mcxOf(m)) * a.d; if (dx > 0 && dx < 140 && Math.abs(tgtY() - m.y) < 60) slowPull(a.d, 95, dt); for (let i = 0; i < 2; i++) parts.push({ x: mcxOf(m) + a.d * rand(5, 60), y: mcyOf(m) + rand(-16, 18), vx: a.d * rand(150, 240), vy: 0, g: 0, life: 0.35, max: 0.35, color: a.o.c || '#e4fbff', size: 1 }); return true; } },
  lash:   { cd: 4, r: 100, tele: 0, go(m, a) { const d = toHero(m); m.face = d; hazard(m, { kind: a.o.k || 'tongue', x: d > 0 ? mcxOf(m) : mcxOf(m) - 88, y: m.y + m.h - 18, w: 88, h: 11, warn: 0.6, active: 0.2, mult: 0.7, dir: d, pull: a.o.pull ? -d : 0 }); a.t = 0.85; }, up(m, a) { a.v = 0; return true; } },
  heal:   { cd: 5, r: 200, tele: 0.6, go(m, a) { let n = 0; for (const o of world.mons) if (!o.dead && !o.boss && !o.dummy && Math.abs(mcxOf(o) - mcxOf(m)) < 95 && o.hp < o.maxHp) { const v = o.maxHp * 0.14; o.hp = Math.min(o.maxHp, o.hp + v); o.healGlow = 0.6; n++; floaters.push({ x: mcxOf(o), y: o.y - 6, text: '+' + fmt(v), color: '#8aff6a', size: 8, life: 0.7, max: 0.7 }); } if (n) sfx.heal(); a.t = 0.3; } },
  slide:  { cd: 4.2, r: 130, tele: 0.55, go(m, a) { a.t = 1.1; a.d = toHero(m); m.dash = 0.9; m.dashDir = a.d; }, up(m, a, dt) { a.v = a.d * 175 * Math.max(0.15, a.t / 1.1); if (Math.random() < 0.6) parts.push({ x: mcxOf(m) - a.d * 10, y: m.y + m.h - 1, vx: 0, vy: rand(-30, -8), g: 60, life: 0.4, max: 0.4, color: '#e4fbff', size: 1 }); return true; }, end(m) { m.dash = 0; } },
  roll:   { cd: 4.4, r: 170, tele: 0.55, go(m, a) { const d = toHero(m); eShoot(m, { kind: a.o.k, x: mcxOf(m) + d * 14, y: m.y + m.h - 8, vx: d * 125, vy: 0, life: 2.2, w: 14, h: 14, mult: 0.7, ground: true }); a.t = 0.3; sfx.swing(); } },
  trail:  { cd: 1.5, r: 200, tele: 0, go(m, a) { if (m.onGround) hazard(m, { kind: 'fire', x: mcxOf(m) - 12, y: m.y + m.h - 12, w: 24, h: 12, warn: 0.4, active: 1.1, mult: 0.35 }); a.t = 0.05; } },
  boomer: { cd: 4.4, r: 150, tele: 0.5, go(m, a) { const d = toHero(m); eShoot(m, { kind: 'scythe', x: mcxOf(m), y: mcyOf(m), vx: d * 210, vy: 0, life: 1.9, w: 15, h: 15, mult: 0.65, ret: -d * 215, pierce: true }); a.t = 0.4; sfx.swing(); } },
  bolt:   { cd: 4.4, r: 170, tele: 0.3, go(m, a) { const n = a.o.n || 1; for (let i = 0; i < n; i++) hazard(m, { kind: a.o.k || 'bolt', x: tgtCx() - 7 + (i - (n - 1) / 2) * 44, w: 14, h: GROUND, y: 0, warn: 0.75 + i * 0.12, active: 0.2, mult: 0.75 }); a.t = 0.6; }, up(m, a) { a.v = 0; return true; } },
  beam:   { cd: 5, r: 170, tele: 0, go(m, a) { const d = toHero(m); m.face = d; if (m.ty.fly) hazard(m, { kind: 'ray', col: a.o.c, ox: mcxOf(m), oy: mcyOf(m), x: mcxOf(m), y: mcyOf(m), w: 1, h: 1, ang: aimAng(m), len: 175, th: 4, warn: 0.85, active: 0.35, mult: 0.8 }); else hazard(m, { kind: 'beam', col: a.o.c, x: d > 0 ? mcxOf(m) + 6 : mcxOf(m) - 156, y: mcyOf(m) - 4 + (a.o.dy || 0), w: 150, h: 9, warn: 0.85, active: 0.35, mult: 0.8, dir: d }); m.tele = 0.8; a.t = 1.2; }, up(m, a, dt) { a.v = 0; a.hold = true; return true; } },
  slam:   { cd: 4.8, r: 95, tele: 0.65, go(m, a) { for (const d of a.o.one ? [toHero(m)] : [-1, 1]) eShoot(m, { kind: 'shock', x: mcxOf(m) + d * 10, y: m.y + m.h - 5, w: 12, h: 10, vx: d * 140, life: 0.85, mult: 0.75, ground: true }); shake = Math.max(shake, 0.22); sfx.hit(); burst(mcxOf(m), m.y + m.h, 10, '#c8b098'); if (a.o.bolt) hazard(m, { kind: 'bolt', x: tgtCx() - 7, w: 14, h: GROUND, y: 0, warn: 0.7, active: 0.2, mult: 0.7 }); a.t = 0.5; }, up(m, a) { a.v = 0; return true; } },
  ring:   { cd: 5, r: 130, tele: 0.65, go(m, a) { const n = a.o.n || 6, o = aimAng(m); for (let i = 0; i < n; i++) shotAt(m, a.o.k, o + i / n * 6.283, 95, { mult: 0.5, life: 2 }); sfx.magic && sfx.magic(); a.t = 0.3; } },
  mine:   { cd: 5, r: 150, tele: 0.35, go(m, a) { if (world.hazards.filter(z => z.kind === 'mine').length < 4) hazard(m, { kind: 'mine', col: a.o.c, x: clamp(tgtCx() + rand(-30, 30), 20, level.w - 40) - 17, w: 34, h: 26, warn: 1.25, active: 0.22, mult: 0.8 }); a.t = 0.3; } },
  steam:  { cd: 4.6, r: 80, tele: 0, go(m, a) { const d = toHero(m); m.face = d; hazard(m, { kind: a.o.k || 'steam', x: d > 0 ? m.x + m.w : m.x - 62, y: m.y + 2, w: 62, h: m.h - 2, warn: 0.65, active: 0.55, mult: 0.55, dir: d }); a.t = 1.2; }, up(m, a) { a.v = 0; return true; } },
  starf:  { cd: 5, r: 170, tele: 0.4, go(m, a) { for (let i = 0; i < 3; i++) hazard(m, { kind: 'star', x: tgtCx() - 8 + (i - 1) * 46, w: 16, h: GROUND, y: 0, warn: 0.75 + i * 0.16, active: 0.26, mult: 0.65 }); a.t = 0.3; } },
  ambush: { cd: 5, r: 170, tele: 0, go(m, a) { a.t = 1.5; a.ph = 0; }, up(m, a, dt) { a.v = 0; m.fade = a.t > 0.75 ? Math.max(0.12, (a.t - 0.75) / 0.75) : Math.min(1, m.fade + dt * 3); if (a.ph === 0 && a.t < 0.75) { a.ph = 1; m.x = clamp(tgtCx() - tgtFace() * 34 - m.w / 2, 0, level.w - m.w); m.y = tgtY() + hero.h - m.h; m.face = toHero(m); hazard(m, { kind: 'claw', x: mcxOf(m) + (m.face > 0 ? 0 : -44), y: m.y - 2, w: 44, h: m.h + 2, warn: 0.5, active: 0.18, mult: 0.85, dir: m.face }); } return true; }, end(m) { m.fade = null; } },
  vine:   { cd: 4.6, r: 170, tele: 0.3, go(m, a) { for (let i = 0; i < 2; i++) hazard(m, { kind: 'vine', x: tgtCx() - 10 + i * (toHero(m) * 34), w: 20, h: 46, warn: 0.75 + i * 0.25, active: 0.35, mult: 0.7 }); a.t = 0.5; }, up(m, a) { a.v = 0; return true; } },
  pull:   { cd: 5.5, r: 130, tele: 0.5, go(m, a) { a.t = 1.4; }, up(m, a, dt) { a.v = 0; a.hold = true; const dx = mcxOf(m) - tgtCx(); if (Math.abs(dx) < 140) slowPull(Math.sign(dx), 72, dt); for (let i = 0; i < 2; i++) { const an = rand(0, 6.28), r = rand(40, 80); parts.push({ x: mcxOf(m) + Math.cos(an) * r, y: mcyOf(m) + Math.sin(an) * r * 0.6, vx: -Math.cos(an) * r * 2.4, vy: -Math.sin(an) * r * 1.4, g: 0, life: 0.4, max: 0.4, color: pick(['#ff6ae6', '#ffe28a', '#ffffff']), size: 1 }); } return true; }, end(m) { boomAt(m, mcxOf(m), mcyOf(m), 30, 'boom', 0.7, 0.25); } },
};
const MOB_AI = {
  '초록 슬라임': [], '박쥐': ['swoop'], '버섯돌이': ['puff', { k: 'spore' }],
  '독버섯': ['lob', { k: 'spore', puddle: 'poison' }], '고블린': ['charge'], '숲 슬라임': ['', { split: 2 }],
  '동굴 박쥐': ['swoop'], '푸른 슬라임': ['spikes', { k: 'crystal' }], '해골 병사': ['guard', { then: 'dash', c: '#e8f4ff' }],
  '모래 슬라임': ['burrow'], '사막 고블린': ['lob', { k: 'rock' }], '모래 박쥐': ['gust', { c: '#ffe0a0' }],
  '늪 슬라임': ['lash', { k: 'tongue', pull: 1 }], '늪지 고블린': ['heal'], '썩은 버섯': ['', { boom: 'poison' }],
  '얼음 슬라임': ['slide'], '서리 해골': ['shoot', { k: 'icearrow', v: 215 }], '설인': ['roll', { k: 'snow' }],
  '용암 슬라임': ['trail'], '불꽃 박쥐': ['drop', { k: 'fball', puddle: 'fire' }], '화염 해골': ['charge', { boom: 'boom' }],
  '마계 슬라임': ['leap'], '악마 박쥐': ['shoot', { k: 'fball', n: 3, v: 140 }], '지옥 해골': ['boomer'],
  '하늘 박쥐': ['swoop'], '바람 정령': ['gust'], '구름 골렘': ['bolt'],
  '심해 슬라임': ['shoot', { k: 'bubble', v: 60, home: true, life: 3.6, w: 9 }], '익사한 해골': ['lash', { k: 'anchor', pull: 1 }], '산호 골렘': ['guard', { then: 'charge' }],
  '차원 유령': ['ring', { k: 'torb', n: 5 }], '공허 박쥐': ['beam', { c: '#d05af0' }], '균열 골렘': ['shoot', { k: 'riftrock', n: 2, v: 70, home: true, life: 3.4, w: 9 }],
  '혼돈 골렘': ['slam'], '혼돈 망령': ['ring', { k: 'orb', n: 6 }], '심연 기사': ['dash', { c: '#ff4d6a' }],
  '발광 버섯': ['mine', { c: '#7ff0ff' }], '포자 슬라임': ['', { split: 2, boom: 'poison' }], '반딧불 박쥐': ['swoop'],
  '태엽 골렘': ['steam'], '기계 병사': ['burst', { k: 'bullet' }], '날개 장치': ['drop', { k: 'bomb', boom: 22 }],
  '별의 정령': ['starf'], '수정 골렘': ['beam', { c: '#8ab4ff', dy: 4 }], '별빛 슬라임': ['leap'],
  '공허의 그림자': ['ambush'], '종말 골렘': ['slam'], '마지막 기사': ['guard', { then: 'dash', c: '#ffffff' }],
  '빛의 정령': ['ring', { k: 'light', n: 6 }], '타락한 성기사': ['heal', { also: 'guard' }], '성광 박쥐': ['shoot', { k: 'feather', n: 3, v: 165 }],
  '황금 버섯': ['mine', { c: '#ffe14d' }], '성수 슬라임': ['heal'], '정원 수호상': ['vine'],
  '천상 병사': ['shoot', { k: 'spear', v: 240, w: 9, mult: 0.75 }], '천공 기사': ['dash', { c: '#7ff7ff' }], '폭풍 날개': ['bolt', { n: 2 }],
  '심판의 사도': ['beam', { c: '#ffd23f' }], '옥좌 수호자': ['charge'], '천벌 기사': ['slam', { bolt: 1 }],
  '공허의 망령': ['ambush'], '차원 거상': ['slam', { bolt: 1 }], '무한의 기사': ['dash', { c: '#a08cff' }], '별먹는 점액': ['pull'], '미믹': ['leap'],
};
const AB_NAMES = { swoop: '급강하', puff: '포자 뿜기', lob: '포물선 투척', charge: '돌진', spikes: '수정 가시 발사', guard: '방패 막기', burrow: '땅속 습격', gust: '밀어내는 바람', lash: '길게 후려치기', heal: '주변 몬스터 치유', slide: '얼음 미끄러지기', shoot: '원거리 공격', roll: '눈덩이 굴리기', trail: '불길 남기기', drop: '폭격', leap: '덮치기', boomer: '돌아오는 낫', bolt: '낙뢰', ring: '사방 탄막', beam: '광선', slam: '땅 울리기', dash: '돌진 베기', mine: '폭발 덫', steam: '증기 분사', burst: '3연발', starf: '별 떨구기', ambush: '숨었다 뒤에서 기습', vine: '덩굴 솟구치기', pull: '빨아들이기' };
function mobTrait(name) { const d = MOB_AI[name]; if (!d) return ''; const o = d[1] || {}, t = []; if (d[0]) t.push(AB_NAMES[d[0]]); if (o.also) t.push(AB_NAMES[o.also]); if (o.split) t.push('죽으면 분열'); if (o.boom) t.push('죽으면 폭발'); return t.join(' · ') || '통통 뛰어다님'; }
const mobAiOn = m => !m.boss && !m.dummy && !m.mirror && !TR && !world.trial && !world.rush && scene === 'field';
// updateMonsters가 매 프레임 불러요. 기술 중이면 속도를, 아니면 원래 속도를 돌려줘요
function monAbility(m, dt, vx, dx, aggro) {
  if (m.healGlow > 0) m.healGlow -= dt;
  if (!mobAiOn(m)) return vx;
  const def = MOB_AI[m.dn]; if (!def || (!def[0] && !m.ab)) return vx; const o = def[1] || {};
  if (m.abT == null) m.abT = rand(0.8, 2.2);
  let a = m.ab;
  if (!a) {
    m.abT -= dt; const k = m.abNext || (o.also && m.abN % 2 ? o.also : def[0]), A = AB[k];
    if (m.abT > 0 || !A || m.stun > 0 || hero.dead) return vx;
    if (!aiT && level.pits.some(([p, q]) => heroCx() > p - 16 && heroCx() < q + 10)) return vx;   // 구덩이를 건너는 중에는 봐줘요
    const dist = Math.abs(dx), dy = Math.abs(tgtY() + hero.h - (m.y + m.h)); if (dist > A.r || dy > (m.ty.fly ? 130 : 60) || (!m.ty.fly && !m.onGround)) return vx;
    if (k === 'heal' && !world.mons.some(q => !q.dead && q !== m && q.hp < q.maxHp && Math.abs(mcxOf(q) - mcxOf(m)) < 95)) { m.abT = 0.8; if (o.also) m.abN = 1; return vx; }
    if (world.mons.filter(q => q.ab && !q.dead).length >= 3) { m.abT = 0.35; return vx; }   // 한꺼번에 3마리까지만
    m.abNext = null; m.abN = (m.abN || 0) + 1; a = m.ab = { k, o, tele: A.tele, t: 0, on: false }; if (A.tele) { m.tele = A.tele; m.face = toHero(m); }
  }
  const A = AB[a.k];
  if (!a.on) { a.tele -= dt; m.tele = Math.max(0, a.tele); if (a.tele > 0) return m.ty.fly ? vx * 0.2 : 0; a.on = true; m.tele = 0; A.go(m, a); return A.up ? (a.v || 0) : vx; }
  a.t -= dt; if (m.tele > 0) m.tele = Math.max(0, m.tele - dt); if (m.dash > 0) m.dash -= dt;
  const go = A.up ? A.up(m, a, dt) !== false : true;
  if (a.t <= 0 || !go) { if (A.end) A.end(m, a); m.ab = null; m.abT = Math.min(m.abT, 0) + A.cd * rand(1.15, 1.75) * (S.stage < 6 ? 1.4 : 1); if (m.abNext) m.abT = 0.05; m.dash = 0; return 0; }
  return A.up ? a.v || 0 : vx;
}
function mobGuarded(m, knockDir) { return m.guard > 0 && !m.dead && -m.face === knockDir; }
function mobOnDeath(m) {
  if (!mobAiOn(m) || m.minion || m.mimic) return; const o = (MOB_AI[m.dn] || [])[1]; if (!o) return; const cx = mcxOf(m), cy = mcyOf(m);
  if (o.boom) { if (o.boom === 'poison') hazard(m, { kind: 'poison', x: cx - 30, w: 60, h: 24, y: m.y + m.h - 24, warn: 0.55, active: 1.6, mult: 0.35 }); else if (typeof o.boom === 'string') boomAt(m, cx, cy, 30, 'boom', 0.8, 0.65); }
  if (o.split) { const def = REGIONS[regionIndex(S.stage)].mons.find(q => q.name === m.dn); if (def) for (let i = 0; i < o.split; i++) { const q = spawnMonster(def, { x: cx + (i ? 10 : -10), plat: null }, false); q.minion = true; q.scale = 1.3; q.w = q.ty.bw * 1.3; q.h = q.ty.bh * 1.3; q.hp = q.maxHp *= 0.28; q.atk *= 0.6; q.gold *= 0.5; q.x = cx - q.w / 2 + (i ? 8 : -8); q.y = m.y; q.vy = -170; q.kx = i ? 90 : -90; q.onGround = false; q.homeX = q.x; } }
}
// ---------- 투사체가 특별하게 움직이기 ----------
function eprojStep(p, dt) {
  p.age = (p.age || 0) + dt;
  if (p.ret && p.age > 0.8) p.vx += Math.sign(p.ret) * 520 * dt, Math.abs(p.vx) > Math.abs(p.ret) && Math.sign(p.vx) === Math.sign(p.ret) && (p.vx = p.ret);
  if (p.bounceX) { const lo = (level.wall || 0) + 8, hi = level.w - (level.wall || 0) - 8; if ((p.x < lo && p.vx < 0) || (p.x > hi && p.vx > 0)) { p.vx *= -1; p.bounceX--; shake = Math.max(shake, 0.1); if (!p.bounceX) p.life = Math.min(p.life, 1.6); } }
  if (p.hop && p.y > GROUND - 9) { p.y = GROUND - 9; p.vy = -p.hop; }
  if (p.fuse != null) { p.fuse -= dt; if (p.y > GROUND - 6) { p.y = GROUND - 6; p.vy *= -0.45; p.vx *= 0.6; } if (p.fuse <= 0) { p.gone = true; eprojLand(p); } }
}
function eprojLand(p) {   // 바닥에 닿았을 때 웅덩이·폭발
  const mk = (kind, r, h, act, mu) => world.hazards.push({ kind, x: p.x - r, y: Math.min(GROUND, p.y + 8) - h, w: r * 2, h, warn: 0.05, active: act, t: 0, dmg: p.dmg * mu, pow: p.pow * mu });
  if (p.boom) { world.hazards.push({ kind: 'boom', x: p.x - p.boom, y: p.y - p.boom, w: p.boom * 2, h: p.boom * 2, warn: 0.02, active: 0.2, t: 0, dmg: p.dmg, pow: p.pow }); shake = Math.max(shake, 0.15); sfx.hit(); }
  if (p.puddle) mk(p.puddle, p.puddleR || 17, 12, 1.2, 0.6);
}
const rayHit = (z, b) => { const an = z.ang || 0, dx = Math.cos(an), dy = Math.sin(an), cx = b.x + b.w / 2, cy = b.y + b.h / 2, t = (cx - z.ox) * dx + (cy - z.oy) * dy; return t > 6 && t < z.len && Math.abs((cx - z.ox) * dy - (cy - z.oy) * dx) < z.th + 5; };
function hazardStep(z, dt) { if (z.vx && z.t >= z.warn) z.x += z.vx * dt; if (z.spinV && z.t >= z.warn) z.ang += z.spinV * dt; }
const hazardHits = (z, b) => (z.len ? rayHit(z, b) : overlap(b, z));

// ---------- 보스 고유 기술 ----------
const bRoom = m => { const w = level.wall || 0; return level.w <= W + 4 ? [w, level.w - w] : [Math.max(m.bounds[0], cam), Math.min(m.bounds[1], cam + W)]; };
const RG = m => (m.enraged ? 1 : 0);
Object.assign(BOSS_ATTACKS, {
  // 킹 슬라임
  triplehop: { start(m, a) { a.n = 0; a.t = 9; a.air = true; a.pause = 0.25; }, update(m, a, dt) { if (!a.air) return 0; if (a.pause > 0) { a.pause -= dt; m.tele = a.pause; if (a.pause <= 0) { m.vy = -235; m.onGround = false; a.vx = clamp((tgtCx() - bossCx(m)) / 0.66, -150, 150); } return 0; } if (!m.onGround) return a.vx; shake = 0.25; sfx.hit(); for (const d of [-1, 1]) eShoot(m, { kind: 'shock', x: bossCx(m), y: GROUND - 10, w: 12, h: 10, vx: d * 140, life: 0.55, mult: 0.7 }); if (++a.n >= 3 + RG(m)) { a.air = false; a.t = 0.5; return 0; } a.pause = 0.28; return 0; } },
  slimerain: { start(m, a) { a.t = 2.6; a.n = 0; a.g = 0; m.tele = 0.5; }, update(m, a, dt) { m.tele = Math.max(0, m.tele - dt); a.g -= dt; if (a.g <= 0 && a.n < 8) { a.g = 0.22; const [l, r] = bRoom(m), x = a.n % 2 ? tgtCx() + rand(-14, 14) : rand(l + 14, r - 14); a.n++; hazard(m, { kind: 'mark', x: x - 10, w: 20, h: 2, y: GROUND - 2, warn: 0.75, active: 0.01, mult: 0 }); eShoot(m, { kind: 'glob', x, y: -52, vx: 0, vy: 90, g: 250, life: 3, w: 12, h: 12, mult: 0.7, puddle: 'goo' }); } return 0; } },
  // 고블린 대장
  bombs: { start(m, a) { a.t = 1.7; for (let i = 0; i < 3 + RG(m); i++) lobAt(m, 'bomb', tgtCx() + (i - 1) * 52, { fuse: 1.25 + i * 0.22, boom: 27, time: 0.8, mult: 0.9 }); sfx.swing(); } },
  stampede: { start(m, a) { a.t = 3; a.n = 0; a.g = 0.2; const [l, r] = bRoom(m); a.d = Math.random() < 0.5 ? 1 : -1; a.s = a.d > 0 ? l : r; hazard(m, { kind: 'arrow', x: a.d > 0 ? l : r - 60, w: 60, h: 18, y: GROUND - 20, warn: 0.9, active: 0.01, mult: 0, dir: a.d }); sfx.boss(); }, update(m, a, dt) { a.g -= dt; if (a.t < 2.2 && a.g <= 0 && a.n < 3 + RG(m)) { a.n++; a.g = 0.62; eShoot(m, { kind: 'rider', x: a.s, y: GROUND - 9, vx: a.d * 185, vy: 0, life: 2.4, w: 18, h: 16, mult: 0.85, ground: true }); } return 0; } },
  // 해골 기사
  bonemarch: { start(m, a) { a.t = 2.3; const [l, r] = bRoom(m), d = toHero(m); for (let i = 0; i < 15; i++) { const x = bossCx(m) + d * (18 + i * 18); if (x < l + 4 || x > r - 4) break; hazard(m, { kind: 'bone2', x: x - 9, w: 18, h: 27, warn: 0.65 + i * 0.075, active: 0.22, mult: 0.85 }); } m.tele = 0.5; } },
  shieldbash: { start(m, a) { m.guard = 1.4; a.t = 2.1; a.ph = 0; }, update(m, a, dt) { m.guard -= dt; if (a.ph === 0) { m.face = toHero(m); if (m.guard <= 0) { a.ph = 1; m.tele = 0.35; } return m.face * 28; } if (a.ph === 1) { m.tele -= dt; if (m.tele <= 0) { a.ph = 2; m.dash = 0.5; m.dashDir = toHero(m); sfx.hurt(); } return 0; } if (m.dash > 0) { m.dash -= dt; return m.dashDir * 265; } return 0; } },
  // 미라 왕
  bandage: { start(m, a) { const [l, r] = bRoom(m), d = toHero(m); m.face = d; a.f = d; const x = d > 0 ? bossCx(m) : l; hazard(m, { kind: 'bandage', x, w: d > 0 ? r - x : bossCx(m) - l, y: GROUND - 25, h: 13, warn: 0.8, active: 0.3, mult: 0.8, dir: d, pull: -d }); a.t = 1.5; m.tele = 0.8; }, update(m, a, dt) { m.tele = Math.max(0, m.tele - dt); m.face = a.f; return 0; } },
  sandstorm: { start(m, a) { a.t = 3.4; a.d = -toHero(m) * -1; a.g = 0.6; m.tele = 0.6; }, update(m, a, dt) { m.tele = Math.max(0, m.tele - dt); slowPull(a.d, 42, dt); a.g -= dt; const [l, r] = bRoom(m); for (let i = 0; i < 3; i++) parts.push({ x: a.d > 0 ? l : r, y: rand(20, GROUND), vx: a.d * rand(260, 380), vy: 0, g: 0, life: 1, max: 1, color: pick(['#e8c878', '#c89a4c']), size: 1 }); if (a.g <= 0 && a.t > 0.6) { a.g = 0.75; a.k = !a.k; eShoot(m, { kind: 'skullsand', x: a.d > 0 ? l + 4 : r - 4, y: GROUND - (a.k ? 11 : 40), vx: a.d * 170, vy: 0, life: 2.4, w: 13, h: 13, mult: 0.7 }); } return 0; } },
  // 늪의 군주: 안전한 연잎 두 곳만 남기고 바닥이 독으로
  flood: { start(m, a) { a.t = 3; const [l, r] = bRoom(m), s1 = clamp(tgtCx() + pick([-52, 52]), l + 34, r - 34), s2 = clamp(s1 + (s1 < (l + r) / 2 ? 120 : -120), l + 34, r - 34), safe = [s1, s2].sort((p, q) => p - q); let x = l; for (const s of safe) { if (s - 25 > x) hazard(m, { kind: 'flood', x, w: s - 25 - x, h: 20, warn: 1.35, active: 1.1, mult: 0.7 }); hazard(m, { kind: 'lily', x: s - 25, w: 50, h: 3, warn: 2.4, active: 0.01, mult: 0 }); x = s + 25; } if (x < r) hazard(m, { kind: 'flood', x, w: r - x, h: 20, warn: 1.35, active: 1.1, mult: 0.7 }); sfx.skill(); } },
  gasbubbles: { start(m, a) { a.t = 2; const [l, r] = bRoom(m); for (let i = 0; i < 7; i++) eShoot(m, { kind: 'bubble', x: l + 20 + (r - l - 40) * i / 6, y: GROUND + 6, vx: 0, vy: -46, life: 3, w: 11, h: 11, mult: 0.6, hold: i % 2 ? 0.7 : 0.05 }); } },
  // 서리 거인
  iceroll: { start(m, a) { a.t = 1.9; const d = toHero(m); m.tele = 0.6; a.d = d; a.f = false; }, update(m, a, dt) { m.tele = Math.max(0, m.tele - dt); if (!a.f && a.t < 1.3) { a.f = true; eShoot(m, { kind: 'snow', big: true, x: bossCx(m) + a.d * 24, y: GROUND - 11, vx: a.d * 165, vy: 0, life: 4.4, w: 21, h: 21, mult: 0.95, ground: true, bounceX: 1 + RG(m) }); sfx.hit(); } return 0; } },
  frostwave: { start(m, a) { a.t = 2; const [l, r] = bRoom(m); m.tele = 0.5; for (const d of [-1, 1]) for (let i = 0; i < 9; i++) { const x = bossCx(m) + d * (24 + i * 20); if (x > l && x < r) hazard(m, { kind: 'icespike', x: x - 9, w: 18, h: 26, warn: 0.6 + i * 0.1, active: 0.24, mult: 0.85 }); } } },
  // 화염 마수
  firemarch: { start(m, a) { a.t = 2.3; const [l, r] = bRoom(m), d = toHero(m); m.tele = 0.5; for (let k = 0; k < 1 + RG(m); k++) for (let i = 0; i < 12; i++) { const x = bossCx(m) + d * (22 + i * 22); if (x > l && x < r) hazard(m, { kind: 'pillarfire', x: x - 10, w: 20, h: 30, warn: 0.65 + i * 0.1 + k * 0.85, active: 0.24, mult: 0.8 }); } } },
  fountain: { start(m, a) { a.t = 2.2; a.n = 0; a.g = 0.4; m.tele = 0.4; }, update(m, a, dt) { m.tele = Math.max(0, m.tele - dt); a.g -= dt; if (a.g <= 0 && a.n < 9) { a.g = 0.13; const [l, r] = bRoom(m); lobAt(m, 'fball', a.n % 3 === 2 ? tgtCx() : rand(l + 16, r - 16), { time: 1.15, mult: 0.65, puddle: 'fire', puddleR: 13 }); a.n++; } return 0; } },
  // 마왕
  scythes: { start(m, a) { a.t = 2.2; for (const [i, y] of [[0, GROUND - 12], [1, GROUND - 46]]) for (const d of RG(m) ? [-1, 1] : [toHero(m)]) eShoot(m, { kind: 'scythe', x: bossCx(m), y, vx: d * 235, vy: 0, life: 2.3, w: 18, h: 18, mult: 0.8, ret: -d * 240, hold: 0.45 + i * 0.5, pierce: true }); sfx.swing(); } },
  darkhands: { start(m, a) { a.t = 2.5; a.n = 0; a.g = 0; }, update(m, a, dt) { a.g -= dt; if (a.g <= 0 && a.n < 4 + RG(m)) { a.g = 0.42; a.n++; hazard(m, { kind: 'hand', x: tgtCx() - 13, w: 26, h: 48, warn: 0.62, active: 0.3, mult: 0.9 }); } return 0; } },
  // 그리폰
  twisters: { start(m, a) { a.t = 1.4; const [l, r] = bRoom(m); for (const [x, d] of [[l + 12, 1], [r - 12, -1]]) eShoot(m, { kind: 'twister', x, y: GROUND - 15, vx: d * 88, vy: 0, life: 3.9, w: 18, h: 30, mult: 0.75, ground: true, hold: d > 0 ? 0.6 : 1.4, pierce: true }); sfx.swing(); } },
  gale: { start(m, a) { a.t = 2.6; a.d = Math.sign(bossCx(m) - tgtCx()) * -1 || 1; a.n = 0; a.g = 0.4; m.tele = 0.4; }, update(m, a, dt) { m.tele = Math.max(0, m.tele - dt); slowPull(a.d, 55, dt); a.g -= dt; const [l, r] = bRoom(m); for (let i = 0; i < 2; i++) parts.push({ x: a.d > 0 ? l : r, y: rand(10, GROUND), vx: a.d * rand(300, 420), vy: 0, g: 0, life: 0.9, max: 0.9, color: '#e4fbff', size: 1 }); if (a.g <= 0 && a.n < 4) { a.g = 0.52; const gap = a.n % 2; a.n++; for (let i = 0; i < 4; i++) if ((i < 2) === !!gap) eShoot(m, { kind: 'feather', x: a.d > 0 ? l + 4 : r - 4, y: GROUND - 10 - i * 15, vx: a.d * 205, vy: 0, life: 2, mult: 0.65 }); } return 0; } },
  // 크라켄
  whirl: { start(m, a) { a.t = 3.1; const [l, r] = bRoom(m); a.x = (l + r) / 2; hazard(m, { kind: 'whirl', x: a.x - 30, w: 60, h: 22, warn: 0.8, active: 2.1, mult: 0.55 }); for (const d of [-1, 1]) hazard(m, { kind: 'tentacle', x: a.x + d * 118 - 10, w: 20, h: 60, warn: 1.7, active: 0.45, mult: 0.9 }); }, update(m, a, dt) { if (a.t < 2.4) slowPull(Math.sign(a.x - tgtCx()), 50, dt); return 0; } },
  tidal: { start(m, a) { a.t = 2.6; const [l, r] = bRoom(m), d = Math.random() < 0.5 ? 1 : -1; for (let i = 0; i < 2 + RG(m); i++) { const q = i % 2 ? -d : d; eShoot(m, { kind: 'tide', x: q > 0 ? l + 6 : r - 6, y: GROUND - 11, vx: q * 165, vy: 0, life: 3.2, w: 18, h: 21, mult: 0.8, ground: true, hold: 0.7 + i * 0.95, pierce: true, dir: q }); } sfx.skill(); } },
  // 시간의 파수꾼
  clockhands: { start(m, a) { a.t = 4.3; const [l, r] = bRoom(m), ox = (l + r) / 2, oy = GROUND - 74, s = Math.random() < 0.5 ? 1 : -1; for (const [ang, len] of [[-1.57, 190], [1.57 - s * 1.57, 120]]) hazard(m, { kind: 'hand2', ox, oy, x: ox, y: oy, w: 1, h: 1, ang, len, th: 4, spinV: s * (1.75 + RG(m) * 0.35), warn: 0.9, active: 3.2, mult: 0.7 }); hazard(m, { kind: 'clock', x: ox - 34, y: oy - 34, w: 68, h: 68, warn: 4.1, active: 0.01, mult: 0 }); } },
  timestop: { start(m, a) { a.t = 2.4; const n = 9 + RG(m) * 3, hx = tgtCx(), hy = tgtY() + 10; for (let i = 0; i < n; i++) { const an = Math.PI + (i + 0.5) / n * Math.PI; eShoot(m, { kind: 'torb', x: hx + Math.cos(an) * 105, y: Math.max(16, hy + Math.sin(an) * 92), vx: 0, vy: 0, life: 4, hold: 0.8 + i * 0.13, aim: 175, mult: 0.6 }); } sfx.portal(); } },
  // 혼돈의 군주·종말: 다른 보스의 고유 기술을 무작위로
  roulette: { start(m, a) { const pool = m.pattern === 'chaos' ? ['bombs', 'bonemarch', 'flood', 'firemarch', 'scythes', 'twisters', 'tidal', 'timestop'] : ['clockhands', 'gears', 'constellation', 'whirl', 'crush', 'darkhands', 'haloring', 'fountain']; a.sub = pick(pool.filter(k => k !== m.lastSub)); m.lastSub = a.sub; banner = { text: '???', sub: m.pattern === 'chaos' ? '혼돈이 다른 힘을 훔쳐 왔어요' : '세계의 기억이 되살아나요', life: 0.9, max: 0.9, color: '#ff6ae6' }; BOSS_ATTACKS[a.sub].start(m, a); }, update(m, a, dt) { const u = BOSS_ATTACKS[a.sub].update; return u ? u(m, a, dt) : 0; } },
  // 버섯 대왕
  minefield: { start(m, a) { a.t = 2.6; const [l, r] = bRoom(m), n = 7, d = Math.random() < 0.5; for (let i = 0; i < n; i++) { const x = l + 22 + (r - l - 44) * i / (n - 1), k = d ? i : n - 1 - i; hazard(m, { kind: 'mine', col: i % 2 ? '#ff6ae6' : '#7ff0ff', x: x - 19, w: 38, h: 30, warn: 0.9 + k * 0.17, active: 0.2, mult: 0.85 }); } sfx.skill(); } },
  // 고대 거신
  gears: { start(m, a) { a.t = 2; m.tele = 0.5; const d = toHero(m); for (let i = 0; i < 2; i++) eShoot(m, { kind: 'gear', x: bossCx(m), y: GROUND - 10, vx: d * (i ? 95 : 155), vy: i ? -205 : 0, g: i ? 520 : 0, life: 4.6, w: 17, h: 17, mult: 0.8, bounceX: 2, ground: !i, hop: i ? 215 : 0, hold: 0.45, pierce: true }); } },
  sweepbeam: { start(m, a) { a.t = 2.7; const [l, r] = bRoom(m), low = Math.random() < 0.5; for (let i = 0; i < 2 + RG(m); i++) { const lo = (i % 2 === 0) === low; hazard(m, { kind: 'beam', col: '#ff5a3a', x: l, w: r - l, y: lo ? GROUND - 15 : GROUND - 62, h: lo ? 13 : 30, warn: 0.95 + i * 0.75, active: 0.26, mult: 0.9, dir: 1 }); } m.tele = 0.6; sfx.special(); }, update(m, a, dt) { m.tele = Math.max(0, m.tele - dt); return 0; } },
  // 별의 수호자: 별을 이은 선이 광선이 돼요
  constellation: { start(m, a) { a.t = 2.6; const [l, r] = bRoom(m), n = 5 + RG(m), P = []; for (let i = 0; i < n; i++) P.push([l + 16 + (r - l - 32) * i / (n - 1), i % 2 ? GROUND - 8 : GROUND - rand(74, 104)]); for (let i = 0; i < n - 1; i++) { const [x1, y1] = P[i], [x2, y2] = P[i + 1]; hazard(m, { kind: 'starline', ox: x1, oy: y1, x: x1, y: y1, w: 1, h: 1, ang: Math.atan2(y2 - y1, x2 - x1), len: Math.hypot(x2 - x1, y2 - y1), th: 4, warn: 0.75 + i * 0.16, active: 0.3, mult: 0.85 }); } sfx.magic && sfx.magic(); } },
  starshower: { start(m, a) { a.t = 2.4; a.n = 0; a.g = 0.3; a.d = Math.random() < 0.5 ? 1 : -1; }, update(m, a, dt) { a.g -= dt; if (a.g <= 0 && a.n < 9) { a.g = 0.19; a.n++; const [l, r] = bRoom(m); eShoot(m, { kind: 'starp', x: rand(l, r) - a.d * 60, y: -8, vx: a.d * 95, vy: 175, life: 2, w: 9, h: 9, mult: 0.6 }); } return 0; } },
  // 종말의 거신: 양쪽 벽이 닫혀요. 빛나는 틈이 안전
  crush: { start(m, a) { a.t = 2.5; const [l, r] = bRoom(m), s = clamp(tgtCx() + pick([-1, 1]) * rand(35, 75), l + 34, r - 34), g = 30; hazard(m, { kind: 'crush', x: l, w: Math.max(1, s - g - l), y: 0, h: GROUND, warn: 1.35, active: 0.32, mult: 1.1, dir: 1 }); hazard(m, { kind: 'crush', x: s + g, w: Math.max(1, r - s - g), y: 0, h: GROUND, warn: 1.35, active: 0.32, mult: 1.1, dir: -1 }); hazard(m, { kind: 'safe', x: s - g, w: g * 2, h: 3, warn: 1.6, active: 0.01, mult: 0 }); sfx.boss(); } },
  // 타락 천사
  haloring: { start(m, a) { a.t = 2.2; a.n = 0; a.g = 0.3; m.tele = 0.3; }, update(m, a, dt) { m.tele = Math.max(0, m.tele - dt); a.g -= dt; if (a.g <= 0 && a.n < 2 + RG(m)) { a.g = 0.62; const gap = aimAng(m) + pick([-0.35, 0.35]) * (a.n ? 1 : 0); a.n++; for (let i = 0; i < 20; i++) { const an = i / 20 * 6.283; let df = Math.abs(((an - gap + Math.PI * 3) % 6.283) - Math.PI); if (df < 0.42) continue; shotAt(m, 'light', an, 112, { mult: 0.65, life: 2.6 }); } sfx.magic && sfx.magic(); } return 0; } },
  lightcross: { start(m, a) { a.t = 2.6; const [l, r] = bRoom(m); for (let s = 0; s < 2 + RG(m); s++) for (let x = l + (s % 2 ? 40 : 0); x < r - 6; x += 80) hazard(m, { kind: 'lightcol', x, w: Math.min(40, r - x), y: 0, h: GROUND, warn: 0.95 + s * 0.75, active: 0.24, mult: 0.85 }); } },
  // 정원의 거신상
  vinegrid: { start(m, a) { a.t = 2.7; const [l, r] = bRoom(m), n = 8, w = (r - l) / n; for (let s = 0; s < 2 + RG(m); s++) for (let i = 0; i < n; i++) if (Math.floor(i / 2) % 2 === s % 2) hazard(m, { kind: 'vine', x: l + i * w + 2, w: w - 4, h: 62, warn: 0.95 + s * 0.8, active: 0.3, mult: 0.85 }); } },
  petals: { start(m, a) { a.t = 2.3; a.n = 0; a.g = 0.3; a.an = Math.random() * 6; m.tele = 0.3; }, update(m, a, dt) { m.tele = Math.max(0, m.tele - dt); a.g -= dt; while (a.g <= 0 && a.n < 30) { a.g += 0.055; a.n++; a.an += 0.52; for (const q of [0, Math.PI]) shotAt(m, 'petal', a.an + q, 92, { mult: 0.5, life: 2.6, w: 6, h: 6 }); } return 0; } },
  // 천공 대장군
  tripledash: { start(m, a) { a.n = 0; a.t = 9; m.tele = 0.55; a.air = true; }, update(m, a, dt) { if (!a.air) return 0; if (m.dash > 0) { m.dash -= dt; return m.dashDir * 300; } if (a.n >= 3 + RG(m)) { a.air = false; a.t = 0.4; return 0; } m.tele -= dt; m.face = toHero(m); if (m.tele <= 0) { a.n++; m.dash = 0.34; m.dashDir = toHero(m); m.tele = 0.42; sfx.swing(); slashes.push({ x: bossCx(m) + m.dashDir * 50, y: m.y + m.h / 2, ang: 0, life: 0.25, max: 0.25, len: 130, color: '#7ff7ff' }); } return 0; } },
  spearrain: { start(m, a) { a.t = 2.4; const [l, r] = bRoom(m), n = 9, sk = randi(1, n - 3); for (let i = 0; i < n; i++) if (i !== sk && i !== sk + 1) hazard(m, { kind: 'spearfall', x: l + (r - l) * (i + 0.5) / n - 9, w: 18, h: GROUND, y: 0, warn: 0.85 + (i % 3) * 0.14, active: 0.26, mult: 0.9 }); } },
  // 창조신의 그림자: 빛기둥 하나만 안전
  judge: { start(m, a) { a.t = 3; const [l, r] = bRoom(m), s = clamp(tgtCx() + pick([-1, 1]) * rand(45, 95), l + 30, r - 30), g = 26; hazard(m, { kind: 'judge', x: l, w: s - g - l, y: 0, h: GROUND, warn: 1.6, active: 0.4, mult: 1.15 }); hazard(m, { kind: 'judge', x: s + g, w: r - s - g, y: 0, h: GROUND, warn: 1.6, active: 0.4, mult: 1.15 }); hazard(m, { kind: 'safe', x: s - g, w: g * 2, h: 3, warn: 1.9, active: 0.01, mult: 0 }); sfx.ult(); } },
  creation: { start(m, a) { a.t = 3; const [l, r] = bRoom(m), n = 6, w = (r - l) / n; for (let s = 0; s < 3; s++) for (let i = 0; i < n; i++) if (i % 2 === s % 2) hazard(m, { kind: ['pillarfire', 'icespike', 'lightcol'][s], x: l + i * w + 3, w: w - 6, h: s === 2 ? GROUND : 44, y: s === 2 ? 0 : GROUND - 44, warn: 0.95 + s * 0.72, active: 0.26, mult: 0.85 }); } },
});
const setPat = (k, attacks, desc) => { if (BOSS_PATTERNS[k]) Object.assign(BOSS_PATTERNS[k], { attacks, desc }); };
setPat('kingslime', ['triplehop', 'slimerain', 'summon', 'jumpslam'], '세 번 연속 점프, 하늘에서 내리는 점액, 새끼 소환');
setPat('goblinlord', ['bombs', 'stampede', 'dash', 'bombs'], '튀는 폭탄, 옆에서 달려오는 기병대, 돌진');
setPat('skelknight', ['bonemarch', 'shieldbash', 'throw3', 'bonemarch'], '행진하는 뼈 가시, 방패로 막다가 돌진 (뒤를 노리세요)');
setPat('mummy', ['bandage', 'sandstorm', 'pillars', 'summon'], '붕대 채찍 (점프!), 밀려나는 모래 폭풍, 모래 기둥');
setPat('swamp', ['flood', 'gasbubbles', 'spores', 'flood'], '바닥이 독으로 차요 (연잎 위로!), 떠오르는 독 방울');
setPat('frost', ['iceroll', 'frostwave', 'icicles', 'iceroll'], '벽에 튕기는 눈덩이, 퍼지는 얼음 가시, 고드름');
setPat('fire', ['firemarch', 'fountain', 'breath'], '걸어오는 불기둥, 사방으로 튀는 불덩이, 브레스');
setPat('demon', ['scythes', 'darkhands', 'teleport', 'orbs'], '돌아오는 낫 두 자루, 따라오는 어둠의 손, 순간이동 베기');
setPat('griffon', ['twisters', 'gale', 'swoop', 'lightning'], '양쪽에서 오는 회오리, 깃털 돌풍, 급강하');
setPat('kraken', ['whirl', 'tidal', 'tentacles', 'whirl'], '빨아들이는 소용돌이, 덮치는 파도 (점프!), 촉수');
setPat('warden', ['clockhands', 'timestop', 'teleport', 'shards'], '회전하는 시곗바늘, 멈췄다 날아오는 구슬, 순간이동');
setPat('chaos', ['roulette', 'roulette', 'jumpslam', 'meteor'], '다른 보스의 고유 기술을 훔쳐 써요');
setPat('mushking', ['minefield', 'triplehop', 'summon', 'cloud'], '줄줄이 터지는 포자 덫, 연속 점프, 버섯 소환');
setPat('titan', ['gears', 'sweepbeam', 'jumpslam', 'gears'], '벽에 튕기는 톱니, 위아래 광선 (낮으면 점프!), 지진');
setPat('starlord', ['constellation', 'starshower', 'teleport', 'orbs'], '별자리 광선, 비스듬한 별똥별, 순간이동');
setPat('apocalypse', ['crush', 'roulette', 'roulette', 'jumpslam', 'meteor'], '닫히는 벽 (빛나는 틈으로!), 모든 보스의 고유 기술');
setPat('seraph', ['haloring', 'lightcross', 'feathers', 'teleport'], '틈이 있는 빛의 고리, 번갈아 떨어지는 빛기둥, 깃털');
setPat('guardian', ['vinegrid', 'petals', 'summon', 'jumpslam'], '번갈아 솟는 덩굴, 나선 꽃잎 탄막, 수호상 소환');
setPat('archon', ['tripledash', 'spearrain', 'lightning', 'icicles'], '연속 돌진 베기, 빈틈이 하나뿐인 창의 비, 번개');
setPat('creator', ['judge', 'creation', 'haloring', 'constellation', 'vinegrid', 'teleport', 'meteor'], '심판의 빛 (빛기둥 안으로!), 불·얼음·빛의 창조');
setPat('creator2', ['judge', 'creation', 'clockhands', 'crush', 'petals', 'spearrain', 'teleport'], '진정한 모습');
// 방패·예고 표시 (두 그래픽 모두)
function drawMobMarks(m) {
  if (m.dead) return; const cx = m.x + m.w / 2;
  if (m.guard > 0) { const x = cx + m.face * (m.w * 0.5 + 5), h = m.h * 0.8; ctx.globalAlpha = 0.55 + 0.25 * Math.sin(T * 14); for (let j = 0; j < h; j++) { const u = j / h, o = Math.sin(u * 3.14) * 5 * m.face; ctx.fillStyle = j % 6 ? '#8ac8ff' : '#ffffff'; ctx.fillRect(Math.round(x + o), Math.round(m.y + m.h * 0.12 + j), 3, 1); } ctx.globalAlpha = 1; }
  if (!m.boss && m.ab && !m.ab.on && m.tele > 0) { const y = Math.round(m.y - 20); ctx.fillStyle = '#1a1c2c'; ctx.fillRect(Math.round(cx) - 2, y - 1, 5, 11); ctx.fillStyle = '#ff5a4a'; ctx.fillRect(Math.round(cx) - 1, y, 3, 6); ctx.fillRect(Math.round(cx) - 1, y + 7, 3, 2); }
}
