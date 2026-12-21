// =====================================================================
//  v0.23: 세트의 힘
//   · 같은 재질 장비를 2 / 4 / 6개 끼면 세트 보너스 (등급·강화와 상관없이 재질만)
//   · 6세트는 재질별 특수 패시브 (슬롯을 차지하지 않아요)
//   · 신의 장비는 부위마다 고유 효과 (세트와 따로, 한 부위만 껴도)
//  밸런스: 6세트 특수 패시브 피해는 한 마리 기준 기본 공격 +7~12% 정도
// =====================================================================
const SET_SLOTS = ['weapon', 'helmet', 'armor', 'gloves', 'boots', 'ring'];
const SET_SPECIAL = [
  { name: '자연의 숨결', desc: '1초마다 체력 0.5% 회복' },
  { name: '바위 피부',   desc: '받는 피해 -6%' },
  { name: '가시 갑옷',   desc: '맞으면 때린 적에게 공격력의 60%' },
  { name: '은빛 섬광',   desc: '치명타가 터지면 12% 확률로 섬광 추가타 (60%)' },
  { name: '황금비',      desc: '골드 +15%' },
  { name: '바람 걸음',   desc: '이동 속도 +10% · 스태미나 회복 +20%' },
  { name: '공명 타격',   desc: '공격 8번마다 주변 충격파 (120%)' },
  { name: '용의 숨결',   desc: '공격할 때 8% 확률로 앞쪽 화염 브레스 (100%)' },
  { name: '무지개 참격', desc: '공격 10번마다 관통하는 무지개 참격 (120%) · 무지개 오라' },
  { name: '신의 심판',   desc: '15초마다 하늘에서 빛기둥 (주변 적에게 400%) · 금빛 오라' },
];
// 2세트 / 4세트 능력치
function setTierBonus(t, n) {
  const b = { atk: 0, hp: 0, critDmg: 0, dr: 0 };
  if (t === DIVINE_TIER) { if (n >= 2) b.atk += 0.06; if (n >= 4) b.dr += 0.08; if (n >= 6) b.atk += 0.12; }
  else if (t === AWAKEN_TIER) { if (n >= 2) b.atk += 0.05; if (n >= 4) b.critDmg += 15; if (n >= 6) b.atk += 0.10; }
  else { if (n >= 2) b.atk += 0.03; if (n >= 4) b.hp += 0.05; if (n >= 6) { b.atk += 0.08; b.hp += 0.08; } }
  return b;
}
function setInfo(eq = S.eq) {
  const cnt = {};
  for (const k of SET_SLOTS) { const it = eq[k]; if (it) { const tt = Math.min(it.tier, DIVINE_TIER); cnt[tt] = (cnt[tt] || 0) + 1; } }   // 무한의 무기는 신성 세트로 쳐요
  let tier = -1, n = 0;
  for (const t in cnt) if (cnt[t] > n || (cnt[t] === n && +t > tier)) { tier = +t; n = cnt[t]; }
  return { tier, n };
}
let SET_SP_OFF = false;   // 시험용
const setSpecial = () => { if (TR || !S || SET_SP_OFF) return -1; const s = setInfo(); return s.n >= 6 ? s.tier : -1; };
const infWeaponOn = () => !TR && S && S.eq.weapon && S.eq.weapon.tier >= INFINITE_TIER;
const divineOn = slot => !TR && S && S.eq[slot] && S.eq[slot].tier >= DIVINE_TIER;
// calcStats 에서 불러요
function setStatMods(st, eq) {
  const s = setInfo(eq);
  if (s.n >= 2) {
    const b = setTierBonus(s.tier, s.n);
    st.atk *= 1 + b.atk; st.hp *= 1 + b.hp; st.critDmg += b.critDmg; st.setDR = b.dr;
    if (s.n >= 6 && s.tier === 4) st.gold += 15;
    if (s.n >= 6 && s.tier === 5) st.move *= 1.1;
  }
  // v0.31: 심연 각인
  let engA = 0;
  for (const k of SET_SLOTS) { const it = eq[k]; if (!it || !it.eng) continue; if (k === 'weapon') st.atk *= 1 + it.eng * ENGRAVE_ATK; else engA += it.eng; }
  st.hp *= 1 + engA * ENGRAVE_HP; st.engDR = engA * ENGRAVE_DR;
  // 신의 장갑: 공격 속도 +10
  if (eq.gloves && eq.gloves.tier >= DIVINE_TIER) st.spd += 10;
}
// 받는 피해 배율 (damageHero)
function setHurtMul() {
  let m = 1;
  if (stats.setDR) m *= 1 - stats.setDR;
  if (stats.engDR) m *= 1 - stats.engDR;
  if (setSpecial() === 1) m *= 0.94;
  return m;
}
// 스태미나 회복 배율
function setStamMul() { return (setSpecial() === 5 ? 1.2 : 1) * (divineOn('boots') ? 1.4 : 1); }
// 스킬 쿨타임 배율 (신의 반지)
function setCdMul() { return divineOn('ring') ? 0.85 : 1; }
// 필살기 게이지 배율 (신의 무기)
function setUltMul() { return divineOn('weapon') ? 1.3 : 1; }

let setAtkN = 0, judgeT = 0, regenAcc = 0, haloUsed = false;
function setHit(o, mult, dir, knock = 0.6) { if (!o || o.dead) return; passiveHitting = true; damageMon(o, mult, dir, knock, false); passiveHitting = false; }
// 공격할 때 (attack)
function setOnAttack() {
  if ((!inCombat() && !dummyNear()) || TR) return;
  const sp = setSpecial();
  if (sp < 0) return;
  setAtkN++;
  const cx = heroCx(), cy = hero.y + 14, f = hero.face;
  if (sp === 6 && setAtkN % 8 === 0) {
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; parts.push({ x: cx, y: cy, vx: Math.cos(a) * 120, vy: Math.sin(a) * 70, g: 0, life: 0.3, max: 0.3, color: '#ff8adf', size: 2 }); }
    for (const o of world.mons) if (!o.dead && Math.abs(o.x + o.w / 2 - cx) < 56 && Math.abs(o.y + o.h / 2 - cy) < 50) setHit(o, 1.2, Math.sign(o.x + o.w / 2 - cx) || 1, 1);
  }
  if (sp === 7 && Math.random() < 0.08) {
    for (let i = 0; i < 22; i++) parts.push({ x: cx + f * 10, y: cy + rand(-6, 6), vx: f * rand(90, 200), vy: rand(-40, 40), g: 0, life: 0.4, max: 0.4, color: pick(['#ff6b6b', '#ff9f1c', '#ffe14d']), size: 2 });
    for (const o of world.mons) { const dx = (o.x + o.w / 2 - cx) * f; if (!o.dead && dx > -6 && dx < 80 && Math.abs(o.y + o.h / 2 - cy) < 34) setHit(o, 1.0, f, 0.5); }
  }
  if (sp === 8 && setAtkN % 10 === 0) {
    world.projs.push({ kind: 'wave', x: f > 0 ? hero.x + hero.w : hero.x - 16, y: hero.y - 2, w: 16, h: 32, vx: f * 260, vy: 0, dist: 0, max: 220, mult: 1.2, pierce: true, knock: 1, hit: new Set(), face: f, passive: true, rainbow: true });
  }
}
// 치명타가 터졌을 때 (은 세트)
function setOnCrit(m) {
  if (setSpecial() !== 3 || passiveHitting || allyHitting || Math.random() >= 0.12) return;
  sparks.push({ x: m.x + m.w / 2, y: m.y + m.h / 2, life: 0.18, max: 0.18, size: 16, color: '#eef2f8' });
  setHit(m, 0.6, Math.sign(m.x - hero.x) || 1, 0.3);
}
// 맞았을 때 (철 세트 가시)
function setOnHurtBy(m) {
  if (setSpecial() !== 2 || !m || m.dead) return;
  setHit(m, 0.6, Math.sign(m.x - hero.x) || 1, 0.4);
  floaters.push({ x: m.x + m.w / 2, y: m.y - 12, text: '가시!', color: '#c0d0dc', size: 8, life: 0.5, max: 0.5 });
}
// 쓰러질 때 (헤일로 투구: 스테이지마다 1번 부활)
function setTryRevive() {
  if (!divineOn('helmet') || haloUsed || !inCombat()) return false;
  haloUsed = true;
  const inf = infWeaponOn();   // v0.31: 무한의 무기를 들면 더 강하게
  hero.hp = stats.hp * (inf ? 0.7 : 0.4); hero.inv = inf ? 3.5 : 2.5; flashT = 1; sfx.awaken && sfx.awaken();
  if (inf) { for (const o of world.mons) if (!o.dead && Math.abs(o.x + o.w / 2 - heroCx()) < 120) setHit(o, 6, Math.sign(o.x + o.w / 2 - heroCx()) || 1, 2); shake = 0.6; }
  banner = inf ? { text: '무한의 가호', sub: '끝없는 빛이 다시 일으켜 세웠어요 · 주변 적에게 폭발', life: 2, max: 2, color: '#c9bcff' } : { text: '헤일로의 가호', sub: '신의 투구가 한 번 더 일으켜 세웠어요', life: 2, max: 2, color: '#fff4c2' };
  for (let i = 0; i < 30; i++) parts.push({ x: heroCx() + rand(-12, 12), y: hero.y + rand(-10, 28), vx: 0, vy: rand(-80, -30), g: 0, life: 0.8, max: 0.8, color: pick(['#fff4c2', '#ffd86b', '#ffffff']), size: 2 });
  return true;
}
// 매 프레임
function updateSets(dt) {
  if (TR || (!inCombat() && !townDummy()) || hero.dead) return;
  const sp = setSpecial();
  if (sp === 0 && hero.hp < stats.hp) { hero.hp = Math.min(stats.hp, hero.hp + stats.hp * 0.005 * dt); }
  if (sp === 9) {
    judgeT -= dt;
    if (judgeT <= 0) {
      const tg = world.mons.filter(o => !o.dead && Math.abs(o.x - hero.x) < 200).sort((a, b) => (b.boss ? 1 : 0) - (a.boss ? 1 : 0) || Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0];
      if (tg) {
        judgeT = 15;
        const px = tg.x + tg.w / 2;
        world.pillars = (world.pillars || []).concat([{ x: px, t: 0.6 }]);
        flashT = Math.max(flashT, 0.3); shake = Math.max(shake, 0.3 * fxMul());
        for (const o of world.mons) if (!o.dead && Math.abs(o.x + o.w / 2 - px) < 60) setHit(o, 4.0, Math.sign(o.x + o.w / 2 - px) || 1, 1.5);
      } else judgeT = 1;
    }
  }
  if (world.pillars) { for (const p of world.pillars) p.t -= dt; world.pillars = world.pillars.filter(p => p.t > 0); }
  // 신의 갑옷: 공중에서 점프를 누르고 있으면 스태미나로 날기
  if (divineOn('armor') && input.jumpHeld && !hero.onGround && hero.vy > -40 && hero.st > 1) {
    const inf = infWeaponOn();
    hero.vy = Math.min(hero.vy, inf ? -95 : -70);
    hero.st = Math.max(0, hero.st - (inf ? 18 : 32) * dt); hero.stT = STAMINA_DELAY;
    if (Math.random() < (inf ? 0.9 : 0.5)) parts.push({ x: heroCx() + rand(-10, 10), y: hero.y + 14, vx: rand(-20, 20), vy: rand(20, 50), g: 0, life: 0.4, max: 0.4, color: inf ? pick(['#c9bcff', '#7ff7ff', '#ff9ff3']) : pick(['#fff4c2', '#ffffff']), size: 2 });
  }
}
function drawSets() {
  if (TR || scene === 'title') return;
  if (world.pillars) for (const p of world.pillars) {
    const a = Math.min(1, p.t / 0.6);
    ctx.globalAlpha = a; ctx.fillStyle = '#fff4c2'; ctx.fillRect(Math.round(p.x - 14), 0, 28, GROUND);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(p.x - 6), 0, 12, GROUND); ctx.globalAlpha = 1;
  }
  const sp = setSpecial();
  if ((sp === 8 || sp === 9) && Math.random() < 0.35 && !hero.dead) {
    const col = sp === 8 ? rainbow(Math.floor(Math.random() * 8), 70) : pick(['#fff4c2', '#ffd86b']);
    parts.push({ x: heroCx() + rand(-12, 12), y: hero.y + rand(0, 28), vx: 0, vy: rand(-24, -8), g: 0, life: 0.6, max: 0.6, color: col, size: 1 });
  }
}
// 정보 줄 (장비창 아래)
function setSummaryHTML() {
  const s = setInfo();
  const div = SLOTS.filter(x => S.eq[x.key] && S.eq[x.key].tier >= DIVINE_TIER).map(x => ({ helmet: '헤일로 투구: 1회 부활', armor: '날개 갑옷: 공중에서 점프 꾹 → 비행', boots: '신발: 스태미나 회복 +40%', gloves: '장갑: 공격 속도 +10', ring: '반지: 스킬 쿨타임 -15%', weapon: '무기: 필살기 게이지 +30%' }[x.key]));
  let h = '';
  if (s.n >= 2) {
    const b = setTierBonus(s.tier, s.n), parts2 = [];
    if (b.atk) parts2.push(`공격 +${Math.round(b.atk * 100)}%`); if (b.hp) parts2.push(`체력 +${Math.round(b.hp * 100)}%`); if (b.critDmg) parts2.push(`치명타 피해 +${b.critDmg}%`); if (b.dr) parts2.push(`받는 피해 -${Math.round(b.dr * 100)}%`);
    h += `<div class="set-sum"><b style="color:${MATERIALS[s.tier].m}">${MATERIALS[s.tier].name} 세트 ${s.n}/6</b> · ${parts2.join(' · ')}${s.n >= 6 ? `<br><span class="set-sp">★ ${SET_SPECIAL[s.tier].name}: ${SET_SPECIAL[s.tier].desc}</span>` : `<br><small>6세트: ${SET_SPECIAL[s.tier].name} (${SET_SPECIAL[s.tier].desc})</small>`}</div>`;
  } else h += `<div class="set-sum"><small>같은 재질 장비를 2·4·6개 끼면 세트 보너스 (6세트는 특수 패시브)</small></div>`;
  if (div.length) h += `<div class="set-sum divine"><b>신의 장비 효과</b><br>${div.join('<br>')}</div>`;
  return h;
}
