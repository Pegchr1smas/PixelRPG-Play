// =====================================================================
//  data.js — 게임 데이터 & 밸런스 숫자 (픽셀 RPG v0.2)
//  "너무 어렵다/쉽다" 싶으면 이 파일의 숫자만 바꿔도 됩니다.
// =====================================================================

const VERSION = 'v0.52.1';

// ---------- 스테이지 ----------
const KILLS_PER_STAGE = 10;   // 스테이지마다 잡아야 하는 몬스터 수
// v0.20.1: 보스까지 깬 지역은 적 수를 늘려서 파밍할 수 있어요
const FARM_MULTS = [1, 2, 3];
const regionClearedFor = (stage, maxStage) => maxStage > (Math.floor((stage - 1) / 5) + 1) * 5;
const BOSS_EVERY = 5;         // 5스테이지마다 보스 (일반 몬스터를 다 잡으면 등장)

// ---------- 크리스마스 이벤트 (v0.39 · GitHub 출시 기념) ----------
// 12월 1~25일 자동 활성. 5스테이지 보스를 잡으면 마을 산타가 클래스 전용 선물 무기를 줘요.
function isXmasEvent() {
  const d = new Date();
  return d.getMonth() === 11 && d.getDate() <= 25;   // 12월 25일(크리스마스)까지
}
const XMAS_GIFTS = {
  sword:  { name: '산타의 성검',            tier: 5, rarity: 4, lvl: 12 },
  dagger: { name: '얼음사탕 단검',          tier: 5, rarity: 4, lvl: 12 },
  axe:    { name: '호랑가시 전투도끼',      tier: 5, rarity: 4, lvl: 12 },
  spear:  { name: '고드름 창',              tier: 5, rarity: 4, lvl: 12 },
  bow:    { name: '루돌프 뿔활',            tier: 5, rarity: 4, lvl: 12 },
  mage:   { name: '별빛 크리스마스 지팡이', tier: 5, rarity: 4, lvl: 12 },
};

// ---------- 쿠폰 코드 (v0.39) — 설정 창에서 입력 · 코드당 1회 ----------
// 새 코드는 여기 추가하면 돼요: 코드(소문자): { items:{키:개수}, gold:숫자, gems:숫자, desc:'보상 설명' }
const REDEEM_CODES = {
  kirby: { items: { luck3: 5 }, desc: '최고급 운 물약 5개' },
};

// ---------- 가방 ----------
const INV_START = 24;                          // 처음 가방 칸
const INV_STEP = 8;                            // 확장 1번에 늘어나는 칸
const BAG_COSTS = [300, 1200, 4000, 12000, 30000]; // 확장 가격 (24 → 64칸)

// ---------- 장비 부위 ----------
const SLOTS = [
  { key: 'weapon', name: '무기', noun: '검',   main: 'atk' },
  { key: 'helmet', name: '투구', noun: '투구', main: 'hp' },
  { key: 'armor',  name: '갑옷', noun: '갑옷', main: 'def' },
  { key: 'gloves', name: '장갑', noun: '장갑', main: 'crit' },
  { key: 'boots',  name: '신발', noun: '장화', main: 'spd' },
  { key: 'ring',   name: '반지', noun: '반지', main: 'critDmg' },
];

// ---------- 등급 ----------
// mult: 주 능력치 배율 / subs: 부가 옵션 수 / weight: 드롭 가중치 / cost: 강화·합성 비용 배율
const RARITIES = [
  { name: '일반', color: '#9aa3ad', mult: 1.0, subs: 0, weight: 640, cost: 1.0 },
  { name: '고급', color: '#5ad15a', mult: 1.3, subs: 1, weight: 250, cost: 1.5 },
  { name: '희귀', color: '#41a6f6', mult: 1.7, subs: 2, weight: 85,  cost: 2.2 },
  { name: '영웅', color: '#b25df0', mult: 2.3, subs: 3, weight: 22,  cost: 3.2 },
  { name: '전설', color: '#ff9f1c', mult: 3.2, subs: 4, weight: 3,   cost: 5.0 },
  // 신화: 일반 드롭 없음 (전설 3개 합성 또는 보스가 아주 낮은 확률로)
  { name: '신화', get color() { return rainbow(0); }, mult: 4.5, subs: 5, weight: 0, cost: 7.0, rainbow: true },
  // 초월 (v0.9): 처음엔 숨겨져 있다가 90스테이지 보스를 잡으면 해금
  { name: '초월', color: '#fff4c2', mult: 6.5, subs: 6, weight: 0, cost: 10.0, trans: true },
];
const MYTH = 5;
// v0.27.3: 개발자 전용 ∞ 인피니티 무기 (관리자 암호 우편으로만 받을 수 있어요) · 신성 초월 최고 옵션보다 30% 강해요
const INF_NAMES = { sword: '인피니티 소드', dagger: '인피니티 대거', axe: '인피니티 액스', spear: '인피니티 스피어', bow: '인피니티 보우', staff: '인피니티 스태프' };
const INF_MULT = 1.3;
const TRANS = 6;
const TRANS_UNLOCK_STAGE = 90;     // 이 스테이지 보스를 잡으면 초월 해금
const TRANS_BOSS_CHANCE = 0.002;   // 해금 후, 최종장 보스 장비 1개당 초월 확률
const MYTH_BOSS_CHANCE = 0.003; // 보스 장비 1개당 신화 확률

// ---------- 재질 티어 ----------
// 더 좋은 재질은 드롭(또는 상점 상자)으로만 얻어요. 합성은 등급만 올려요.
// 무지갯빛 색 (12단계로 천천히 바뀜)
function rainbow(shift, light = 65) { const h = ((Math.floor(performance.now() / 120) + shift) % 12) * 30; return `hsl(${h},95%,${light}%)`; }
const MATERIALS = [
  { name: '나무',       m: '#b5834e', M: '#6b4422' },
  { name: '돌',         m: '#a8a8b0', M: '#5a5a66' },
  { name: '철',         m: '#c0d0dc', M: '#6d84a0' },
  { name: '은',         m: '#eef2f8', M: '#9aa8c0' },
  { name: '금',         m: '#ffd86b', M: '#d0801f' },
  { name: '미스릴',     m: '#8ff0f7', M: '#3a9bd6' },
  { name: '오리하르콘', m: '#ff8adf', M: '#a03a8a' },
  { name: '용린',       m: '#ff6b6b', M: '#9b1d3a' },
  // 성광석: 대장장이 "각성"으로만 얻는 무지갯빛 신성 광물
  { name: '성광석', get m() { return rainbow(0, 78); }, get M() { return rainbow(3, 55); }, awaken: true },
  // 신성석 (v0.9): 대천사 장비. 대장장이 "신의 장비 제작"으로만 얻어요
  { name: '신성석', m: '#fffbea', M: '#e8b84a', divine: true },
  // 무한 (v0.28): 무기 전용 최종 등급. 대장장이 "무한의 무기 제작"으로만 얻어요
  { name: '무한', m: '#e9e4ff', M: '#4b3fa8', infinite: true },
];
const AWAKEN_TIER = 8;                   // 성광석
const DIVINE_TIER = 9;                   // 신성석
const MAX_TIER = MATERIALS.length - 1;
const INFINITE_TIER = 10;                // 무한 (무기 전용)
const MAX_DROP_TIER = 7;                 // 드롭은 용린까지
// 티어가 하나 오를 때마다 능력치 1.8배 (전설 나무 > 일반 돌)
const tierMult = t => Math.pow(1.8, t) * (t >= INFINITE_TIER ? 1.4 : 1);   // 무한: 신성의 약 2.5배
// 스테이지별 기본 드롭 재질 (이 스테이지부터 그 재질): 나무 1, 돌 8, 철 15, 은 22, 금 29, 미스릴 36, 오리하르콘 43, 용린 52
const TIER_STAGES = [1, 8, 15, 22, 29, 36, 43, 52];
const baseTierForStage = s => { let t = 0; TIER_STAGES.forEach((st, i) => { if (s >= st) t = i; }); return Math.min(MAX_DROP_TIER, t); };
// 한 단계 위 재질이 떨어질 확률 / 두 단계 위
const TIER_UP_1 = 0.08;
const TIER_UP_2 = 0.005;

// ---------- 능력치 ----------
const STATS = {
  atk:     { name: '공격력',      pct: false },
  hp:      { name: '체력',        pct: false },
  def:     { name: '방어력',      pct: false },
  crit:    { name: '치명타 확률', pct: true },
  critDmg: { name: '치명타 피해', pct: true },
  spd:     { name: '공격 속도',   pct: true },
  gold:    { name: '골드 획득',   pct: true },
  stam:    { name: '스태미나',    pct: false },
};
// 주 능력치 (티어 t 기준, 여기에 등급 배율과 강화 배율이 곱해져요)
const MAIN_BASE = {
  atk:     t => 6 * tierMult(t),
  hp:      t => 30 * tierMult(t),
  def:     t => 3 * tierMult(t),
  crit:    t => 2 + t * 1.5,
  critDmg: t => 10 + t * 8,
  spd:     t => 4 + t * 2.5,
};
// 부가 옵션 (최대값, 실제로는 50~100% 사이로 나와요)
const SUB_BASE = {
  atk:     t => 2.5 * tierMult(t),
  hp:      t => 12 * tierMult(t),
  def:     t => 1.2 * tierMult(t),
  crit:    t => 1 + t * 0.6,
  critDmg: t => 4 + t * 3,
  spd:     t => 1.5 + t * 1,
  gold:    t => 4 + t * 3,
  stam:    t => 8 + t * 4,      // 신발에만 붙어요
};

// ---------- 강화 ----------
const MAX_ENH = 40;                  // v0.20: +15 → +30 · v0.28: 무한의 무기만 +40
const ENHANCE_RATE = [100, 95, 90, 85, 80, 75, 65, 55, 45, 40, 35, 30, 25, 20, 15,
  14, 12, 10, 9, 8,                  // +16~20: 모든 장비 · 강화 결정
  10, 9, 8, 7, 6,                    // +21~25: 성광석·신성 장비만 · 성광 조각 + 신성석
  8, 7, 6, 5, 5,                     // +26~30: 신의 장비만 · + 태초의 숨결 (성공할 때만 사라져요)
  6, 5, 5, 4, 4, 3, 3, 3, 2, 2];     // +31~40: 무한의 무기만 · + 심연의 핵 (성공할 때만 사라져요)
const ENHANCE_DROP_FROM = 8; // 이 단계부터 실패 시 1단계 하락 (보호 주문서로 막을 수 있어요)
const enhMult = lvl => 1 + lvl * 0.12 + Math.max(0, lvl - 9) * 0.1 + Math.max(0, lvl - 15) * 0.1 + Math.max(0, lvl - 20) * 0.2 + Math.max(0, lvl - 25) * 0.4 + Math.max(0, lvl - 30) * 0.6;
// v0.20: +15 이후 강화 조건과 재료 (지금 단계 it.lvl → 다음 단계)
const ENH_CRYSTAL_STAGE = 30;
function enhReq(it) {
  const l = it.lvl;
  if (l < 15) return { need: [] };
  if (l < 20) return { need: [['crystal', l - 13]] };                                            // +16 2개 … +20 6개
  if (l < 25) return { minTier: AWAKEN_TIER, lockMsg: `+21부터는 ${MATERIALS[AWAKEN_TIER].name} 장비와 신의 장비만 강화할 수 있어요`,
    need: [['crystal', 6], ['shard', l - 17], ['divine', l < 23 ? 1 : 2]] };                    // 성광 조각 3~7, 신성석 1~2
  if (l < 30) return { minTier: DIVINE_TIER, lockMsg: '+26부터는 신의 장비만 강화할 수 있어요',
    need: [['crystal', 8], ['shard', 8], ['divine', 3]], succ: [['secret', 1]] };
  return { minTier: INFINITE_TIER, lockMsg: '+31부터는 무한의 무기만 강화할 수 있어요',
    need: [['crystal', 12], ['shard', 12], ['divine', 4]], succ: [['hardCore', l < 35 ? 1 : 2]] };
}
// v0.33: 무한 랭크별 강화 골드 절감 (최대 40%)
const enhDiscount = () => {
  if (typeof EN === 'undefined' || !S || !S.endless) return 1;
  const b = S.endless.best;
  if (b >= 251) return 0.6;    // 전설: 40% 할인
  if (b >= 201) return 0.65;   // 그랜드마스터: 35%
  if (b >= 171) return 0.7;    // 마스터: 30%
  if (b >= 151) return 0.78;   // 다이아몬드: 22%
  if (b >= 136) return 0.85;   // 플래티넘: 15%
  if (b >= 121) return 0.92;   // 골드: 8%
  return 1;
};
const enhCost = it => Math.floor(12 * Math.pow(1.9, it.tier) * Math.pow(it.lvl + 1, 1.5) * RARITIES[it.rarity].cost * enhDiscount());
// v0.33: 상위 장비 판매가 대폭 상향 (각성↑ 신성↑ 무한↑, 강화 반영↑)
const sellPrice = it => {
  let base = 5 * Math.pow(1.9, it.tier) * RARITIES[it.rarity].mult * (1 + it.lvl * 0.5);
  if (it.tier >= AWAKEN_TIER) base *= 3;    // 각성 이상 ×3
  if (it.tier >= DIVINE_TIER) base *= 4;    // 신성 이상 ×12 (누적)
  if (it.tier >= INFINITE_TIER) base *= 5;  // 무한 ×60 (누적)
  if (it.lvl >= 20) base *= 1 + (it.lvl - 20) * 0.15;  // 고강화 추가 보너스
  return Math.floor(base);
};
// 합성: 같은 부위·종류·재질·등급 3개 → 다음 등급 1개 (무료)
// 결과물은 재료 중 가장 높은 강화 단계의 절반을 물려받아요

// ---------- 몬스터 ----------
// 60스테이지까지는 빠르게, 그 뒤로는 천천히 강해져요
const stageScale = (s, rate, late) => (s <= 60 ? Math.pow(rate, s - 1) : Math.pow(rate, 59) * Math.pow(late, s - 60));
function monsterStats(stage, boss) {
  let hp = 30 * stageScale(stage, 1.14, 1.04);
  let atk = 5 * stageScale(stage, 1.12, 1.035);
  let def = 1 * stageScale(stage, 1.12, 1.035);
  // v0.20: 51~60 벽 완화 (용린 이후 새 재질이 없는 구간). 61~80에서 천천히 원래대로 돌아와서 81~ 밸런스는 그대로
  if (stage === 50 && boss) atk *= 0.78;   // v0.49.1: 근접 무기만 막히던 50스테이지 보스 완화
  if (stage > 50) {
    const k = Math.min(stage, 60) - 50, back = stage <= 60 ? 0 : Math.min(1, (stage - 60) / 20);
    hp *= Math.pow(Math.pow(1.09 / 1.14, k), 1 - back);
    atk *= Math.pow(Math.pow(1.085 / 1.12, k), 1 - back);
    def *= Math.pow(Math.pow(1.09 / 1.12, k), 1 - back);
  }
  let gold = 3 * stageScale(stage, 1.12, 1.06);
  // 최종장 (81~): 확 어려워져요
  if (stage > 80) { const k = stage - 80; hp *= 1.3 * Math.pow(1.035, k); atk *= 1.25 * Math.pow(1.025, k); def *= 1.2 * Math.pow(1.02, k); gold *= 1.3; }
  // 96~: 신화 신성 풀셋 +15로 아슬아슬하게
  if (stage > 95) { hp *= 1.6; atk *= 1.35; }
  // v0.22: 90 이후 일반 몬스터 강화 · 95/100 보스 강화
  if (stage > 90 && !boss) { hp *= 1.35; atk *= 1.15; }
  if (boss && stage >= 95) { hp *= stage >= 100 ? 1.6 : 1.4; atk *= stage >= 100 ? 1.2 : 1.15; }
  // v0.24: 무한의 지역(101~)은 한 층에 체력 약 4.5% · 공격 약 3.5%씩
  if (stage > 100) { const k = stage - 100; hp *= Math.pow(1.045 / 1.076, k); atk *= Math.pow(1.035 / 1.061, k); gold *= 2 + k * 0.08; }  // v0.33: 무한 골드 ×2 + 층당 8%
  if (boss) { hp *= 10; atk *= 1.4; def *= 1.5; gold *= 8; }
  return { hp, atk, def, gold };
}
// v0.26: 하드 모드 — 노말 보스를 깬 지역만 · 몬스터는 15스테이지 위 능력치
const HARD_SHIFT = 15;
const HARD_GOLD = 1.8, HARD_XP = 1.5, HARD_MAT = 2.0;   // v0.33: 하드 보상 대폭 상향 (기존 1.3/1.2/1.6)
const HARD_GEMS = 5;                                      // 하드 보스 첫 처치 보석
const hardOpen = (stage, maxStage) => stage >= 1 && stage <= 100 && maxStage > Math.ceil(stage / 5) * 5;
// v0.27.1: 멀티 보스방 인원 버프 — 2명이면 체력 1.6배 (둘이 치면 혼자보다 약 25% 빨리), 1명 늘 때마다 +0.5배 · 공격은 조금만
const partyBossHp = n => (n <= 1 ? 1 : 1.6 + 0.5 * (n - 2));
const partyBossAtk = n => Math.min(1.3, 1 + 0.08 * Math.max(0, n - 1));
const DROP_CHANCE = 0.22; // 일반 몬스터 장비 드롭 확률 (보스는 2개 확정)

// 몬스터 종류별 움직임 (bw/bh: 몸통 크기, cr: 그림 중심 줄, speed: 속도, hpM: 체력 배율)
const MON_TYPES = {
  slime:    { bw: 14, bh: 11, cr: 10.5, speed: 30, hpM: 1.0, fly: false },
  bat:      { bw: 14, bh: 10, cr: 8,    speed: 42, hpM: 0.8, fly: true },
  goblin:   { bw: 11, bh: 13, cr: 9.5,  speed: 44, hpM: 1.0, fly: false },
  skeleton: { bw: 10, bh: 15, cr: 8.5,  speed: 26, hpM: 1.3, fly: false },
  mushroom: { bw: 12, bh: 13, cr: 9.5,  speed: 22, hpM: 1.2, fly: false },
  ghost:    { bw: 12, bh: 11, cr: 7.5,  speed: 34, hpM: 0.9, fly: true, ghost: true },  // 떠다니다 순간이동
  golem:    { bw: 14, bh: 15, cr: 8.5,  speed: 16, hpM: 2.0, fly: false },             // 느리지만 단단함
  mimic:    { bw: 14, bh: 12, cr: 10,   speed: 40, hpM: 3.0, fly: false },             // 상자인 척하는 몬스터
};

// ---------- 스킬 (unlock: 이 스테이지에 도달하면 해금) ----------
const SKILLS = [
  { key: 'smash', name: '강타',      cd: 5,  unlock: 1,  hot: '1', desc: '넓게 베어 3배 피해 + 넉백' },
  { key: 'wave',  name: '검기',      cd: 7,  unlock: 6,  hot: '2', desc: '관통하는 검기를 날려 2.2배 피해' },
  { key: 'spin',  name: '회전베기',  cd: 12, unlock: 11, hot: '3', desc: '0.9초간 주변을 계속 벰' },
  { key: 'heal',  name: '치유의 빛', cd: 25, unlock: 16, hot: '4', desc: '체력 35% 회복 + 잠깐 무적' },
];

// ---------- 상점 가격 ----------
// v0.22: 물약값은 그 스테이지 몬스터 골드에 맞춰요 (후반에 지나치게 비싸지지 않게)
const potionPrice = maxStage => Math.max(20, Math.floor(monsterStats(Math.max(1, maxStage), false).gold * 5));
const POTION_MAX = 10;
// v0.15: 상자 가격은 지금 최고 스테이지에서 버는 골드에 맞춰요 (일반 몬스터 40마리분 / 300마리분), 살수록 +10%
const BOX_MOBS = 40, BOX2_MOBS = 200, BOX_RISE = 1.1, BOX_RISE_MAX = 7;   // v0.22: 최대 +95%까지만, 하루 지나면 원래대로
const boxPrice = (maxStage, premium, buys = 0) => Math.max(premium ? 800 : 80, Math.floor(monsterStats(maxStage, false).gold * (premium ? BOX2_MOBS : BOX_MOBS) * Math.pow(BOX_RISE, Math.min(buys, BOX_RISE_MAX))));
const protectPrice = tier => Math.floor(300 * Math.pow(1.9, tier));
const trainPrice = lvl => Math.floor(200 * Math.pow(1.6, lvl));
const TRAIN_BONUS = 0.05; // 훈련 1단계당 +5%

// ---------- 지역 (5스테이지마다 바뀜) ----------
const REGIONS = [
  {
    name: '초원', amb: null, deco: 'cloud',
    sky: ['#5fcde4', '#8fe0f0', '#c8f0f8'], far: '#4aa84f', near: '#38b764',
    ground: '#6abe30', groundDark: '#3f8a2a', dirt: '#8f563b',
    mons: [
      { type: 'slime',    name: '초록 슬라임', ov: {} },
      { type: 'bat',      name: '박쥐',       ov: {} },
      { type: 'mushroom', name: '버섯돌이',   ov: {} },
    ],
    boss: { type: 'slime', name: '킹 슬라임', ov: { g: '#5ad15a' }, pattern: 'kingslime' },
  },
  {
    name: '깊은 숲', amb: 'leaf', deco: 'tree',
    sky: ['#2f6f5f', '#3f8f6f', '#6fbf8f'], far: '#1f4f3f', near: '#2a6a44',
    ground: '#3f8a2a', groundDark: '#255a20', dirt: '#4a3020',
    mons: [
      { type: 'mushroom', name: '독버섯',     ov: { r: '#8a4fa0', w: '#d0a0f0' } },
      { type: 'goblin',   name: '고블린',     ov: {} },
      { type: 'slime',    name: '숲 슬라임',  ov: { g: '#a7f070', G: '#38b764' } },
    ],
    boss: { type: 'goblin', name: '고블린 대장', ov: { b: '#b13e53', B: '#5d275d' }, pattern: 'goblinlord' },
  },
  {
    name: '어둠의 동굴', amb: null, deco: 'crystal',
    sky: ['#141622', '#1f2333', '#2b3047'], far: '#333c57', near: '#3f4a66',
    ground: '#566c86', groundDark: '#3a4a62', dirt: '#2b3047',
    mons: [
      { type: 'bat',      name: '동굴 박쥐',   ov: { p: '#566c86', P: '#333c57' } },
      { type: 'slime',    name: '푸른 슬라임', ov: { g: '#41a6f6', G: '#3b5dc9' } },
      { type: 'skeleton', name: '해골 병사',   ov: {} },
    ],
    boss: { type: 'skeleton', name: '해골 기사', ov: { r: '#73eff7', w: '#e0e0c8' }, pattern: 'skelknight' },
  },
  {
    name: '불타는 사막', amb: 'sand', deco: 'sun',
    sky: ['#ef7d57', '#f7a46b', '#ffcd75'], far: '#c56a3c', near: '#d98a4a',
    ground: '#e8c170', groundDark: '#c99a4c', dirt: '#9a6534',
    mons: [
      { type: 'slime',  name: '모래 슬라임', ov: { g: '#e8c170', G: '#c56a3c' } },
      { type: 'goblin', name: '사막 고블린', ov: { g: '#c2a060', b: '#ef7d57', B: '#9a4a2a' } },
      { type: 'bat',    name: '모래 박쥐',   ov: { p: '#c56a3c', P: '#7a3a1e' } },
    ],
    boss: { type: 'skeleton', name: '미라 왕', ov: { w: '#e8d8a8', r: '#ef7d57' }, pattern: 'mummy' },
  },
  {
    name: '안개 늪', amb: null, deco: 'swamp',
    sky: ['#3a4a3a', '#4f6050', '#6f8070'], far: '#2a3a30', near: '#34483a',
    ground: '#4f6a3f', groundDark: '#34482a', dirt: '#2a2a1f',
    mons: [
      { type: 'slime',    name: '늪 슬라임',   ov: { g: '#6f8f3f', G: '#3f5a2a' } },
      { type: 'goblin',   name: '늪지 고블린', ov: { g: '#6f8f5f', b: '#4a3a2a', B: '#2a2018' } },
      { type: 'mushroom', name: '썩은 버섯',   ov: { r: '#6f6f3a', w: '#a0a060' } },
    ],
    boss: { type: 'mushroom', name: '늪의 군주', ov: { r: '#3f5a2a', w: '#a7f070', s: '#c8d8a0' }, pattern: 'swamp' },
  },
  {
    name: '얼음 설원', weak: 'fire', resist: 'ice', amb: 'snow', deco: 'snow',
    sky: ['#3b5dc9', '#6b8fe0', '#a9c4f2'], far: '#c8d8f0', near: '#e4eefa',
    ground: '#f4f4f4', groundDark: '#b8cbe0', dirt: '#8aa0c0',
    mons: [
      { type: 'slime',    name: '얼음 슬라임', ov: { g: '#a9e6f7', G: '#41a6f6' } },
      { type: 'skeleton', name: '서리 해골',   ov: { w: '#c8f0ff', r: '#3b5dc9' } },
      { type: 'goblin',   name: '설인',        ov: { g: '#f4f4f4', b: '#94b0c2', B: '#566c86', r: '#41a6f6' } },
    ],
    boss: { type: 'goblin', name: '서리 거인', ov: { g: '#c8f0ff', b: '#3b5dc9', B: '#29366f', r: '#ef7d57' }, pattern: 'frost' },
  },
  {
    name: '화산 지대', weak: 'ice', resist: 'fire', amb: 'ember', deco: 'volcano',
    sky: ['#2a0f0f', '#5a1a14', '#a8321e'], far: '#3a1a14', near: '#4a2018',
    ground: '#5a3a30', groundDark: '#3a2018', dirt: '#2a1410',
    mons: [
      { type: 'slime',    name: '용암 슬라임', ov: { g: '#ef7d57', G: '#b13e53', w: '#ffcd75' } },
      { type: 'bat',      name: '불꽃 박쥐',   ov: { p: '#ef7d57', P: '#b13e53' } },
      { type: 'skeleton', name: '화염 해골',   ov: { w: '#ffb070', r: '#ffe14d' } },
    ],
    boss: { type: 'goblin', name: '화염 마수', ov: { g: '#b13e53', b: '#1a1c2c', B: '#5a1a14', r: '#ffe14d' }, pattern: 'fire' },
  },
  {
    name: '마왕성', weak: 'bolt', resist: 'poison', amb: 'spark', deco: 'moon',
    sky: ['#1a0f1f', '#3b1430', '#5d275d'], far: '#2a1530', near: '#3b1d3f',
    ground: '#4a3a52', groundDark: '#2f2236', dirt: '#1a1c2c',
    mons: [
      { type: 'slime',    name: '마계 슬라임', ov: { g: '#b13e53', G: '#5d275d' } },
      { type: 'bat',      name: '악마 박쥐',   ov: { p: '#b13e53', P: '#1a1c2c' } },
      { type: 'skeleton', name: '지옥 해골',   ov: { w: '#ff9f9f', r: '#ffcd75' } },
    ],
    boss: { type: 'goblin', name: '마왕', ov: { g: '#8a4fa0', b: '#1a1c2c', B: '#333c57', r: '#ff004d', y: '#ffcd75' }, pattern: 'demon' },
  },
  {
    name: '천공의 섬', weak: 'poison', resist: 'bolt', amb: 'feather', deco: 'cloud',
    sky: ['#7fd3ff', '#b0e4ff', '#e6f7ff'], far: '#dfefff', near: '#c8e8ff',
    ground: '#8fd16a', groundDark: '#4f9a4a', dirt: '#7a6a5a',
    mons: [
      { type: 'bat',   name: '하늘 박쥐',   ov: { p: '#f4f4f4', P: '#94b0c2' } },
      { type: 'ghost', name: '바람 정령',   ov: { w: '#e4f8ff', e: '#41a6f6' } },
      { type: 'golem', name: '구름 골렘',   ov: { g: '#f4f4f4', G: '#b8cbe0', r: '#41a6f6', y: '#ffe14d' } },
    ],
    boss: { type: 'bat', name: '폭풍의 그리폰', ov: { p: '#ffe14d', P: '#d0801f', w: '#ffffff' }, pattern: 'griffon' },
  },
  {
    name: '심해 신전', weak: 'bolt', resist: 'fire', amb: 'bubble', deco: 'crystal',
    sky: ['#0b2a4a', '#123e66', '#1d5a88'], far: '#0e3355', near: '#164a70',
    ground: '#3a7a8a', groundDark: '#24505c', dirt: '#122a3a',
    mons: [
      { type: 'slime',    name: '심해 슬라임', ov: { g: '#41a6f6', G: '#29366f' } },
      { type: 'skeleton', name: '익사한 해골', ov: { w: '#a9e6f7', r: '#73eff7' } },
      { type: 'golem',    name: '산호 골렘',   ov: { g: '#ff8a8a', G: '#b13e53', r: '#73eff7', y: '#ffe14d' } },
    ],
    boss: { type: 'mushroom', name: '심연의 크라켄', ov: { r: '#8a4fa0', w: '#d0a0f0', s: '#b25df0' }, pattern: 'kraken' },
  },
  {
    name: '차원의 틈', weak: 'ice', resist: 'poison', amb: 'spark', deco: 'moon',
    sky: ['#0a0614', '#1a0f2e', '#2e1a4a'], far: '#24123a', near: '#311a4e',
    ground: '#4a2a6a', groundDark: '#2e1a44', dirt: '#140a20',
    mons: [
      { type: 'ghost', name: '차원 유령', ov: { w: '#b25df0', e: '#73eff7' } },
      { type: 'bat',   name: '공허 박쥐', ov: { p: '#3b1d5a', P: '#1a0a2a' } },
      { type: 'golem', name: '균열 골렘', ov: { g: '#5d4a8a', G: '#2e2747', r: '#ff4dff', y: '#73eff7' } },
    ],
    boss: { type: 'skeleton', name: '시간의 파수꾼', ov: { w: '#73eff7', r: '#ffe14d' }, pattern: 'warden' },
  },
  {
    name: '혼돈의 왕좌', weak: null, resist: null, amb: 'ember', deco: 'volcano',
    sky: ['#1a0505', '#3a0a0a', '#6a1414'], far: '#2a0808', near: '#3a0e0e',
    ground: '#4a1a1a', groundDark: '#2a0a0a', dirt: '#140404',
    mons: [
      { type: 'golem',    name: '혼돈 골렘', ov: { g: '#6a1414', G: '#2a0808', r: '#ffe14d', y: '#ff4d4d' } },
      { type: 'ghost',    name: '혼돈 망령', ov: { w: '#ff8a8a', e: '#1a0505' } },
      { type: 'skeleton', name: '심연 기사', ov: { w: '#ff9f9f', r: '#ffcd75' } },
    ],
    boss: { type: 'goblin', name: '혼돈의 군주', ov: { g: '#2a0a0a', b: '#6a1414', B: '#1a0505', r: '#ffe14d', y: '#ff4dff' }, pattern: 'chaos' },
  },
  {
    name: '빛나는 버섯숲', weak: 'fire', resist: 'poison', amb: 'spore', deco: 'tree',
    sky: ['#0e2a2a', '#164040', '#1f5a50'], far: '#0e3030', near: '#174238',
    ground: '#2f6a4a', groundDark: '#1c4430', dirt: '#16261c',
    mons: [
      { type: 'mushroom', name: '발광 버섯',   ov: { r: '#73eff7', w: '#e4f8ff' } },
      { type: 'slime',    name: '포자 슬라임', ov: { g: '#a7f070', G: '#257179' } },
      { type: 'bat',      name: '반딧불 박쥐', ov: { p: '#2f6a4a', P: '#16261c', w: '#ffe14d' } },
    ],
    boss: { type: 'mushroom', name: '버섯 대왕', ov: { r: '#ff4dff', w: '#ffe14d', s: '#c8f0c8' }, pattern: 'mushking' },
  },
  {
    name: '태엽 유적', weak: 'bolt', resist: 'poison', amb: 'ember', deco: 'sun',
    sky: ['#3a2a1a', '#5a4024', '#8a6a3a'], far: '#4a3420', near: '#5a422a',
    ground: '#8a6a3a', groundDark: '#5a4024', dirt: '#2a1e12',
    mons: [
      { type: 'golem',    name: '태엽 골렘', ov: { g: '#d0a050', G: '#8a5a20', r: '#73eff7', y: '#ff6a1a' } },
      { type: 'skeleton', name: '기계 병사', ov: { w: '#c0d0dc', r: '#ff6a1a' } },
      { type: 'bat',      name: '날개 장치', ov: { p: '#d0a050', P: '#8a5a20' } },
    ],
    boss: { type: 'golem', name: '고대 거신', ov: { g: '#ffd86b', G: '#a06a20', r: '#ff4d4d', y: '#73eff7' }, pattern: 'titan' },
  },
  {
    name: '별빛 성역', weak: 'poison', resist: 'bolt', amb: 'snow', deco: 'moon',
    sky: ['#0a0f2e', '#141c4a', '#243070'], far: '#141c44', near: '#1c2656',
    ground: '#3a4a8a', groundDark: '#24305c', dirt: '#0e1430',
    mons: [
      { type: 'ghost', name: '별의 정령', ov: { w: '#ffe9a0', e: '#3b5dc9' } },
      { type: 'golem', name: '수정 골렘', ov: { g: '#a9c4f2', G: '#3b5dc9', r: '#ffe14d', y: '#ffffff' } },
      { type: 'slime', name: '별빛 슬라임', ov: { g: '#ffe14d', G: '#d0801f' } },
    ],
    boss: { type: 'skeleton', name: '별의 수호자', ov: { w: '#ffe9a0', r: '#73eff7' }, pattern: 'starlord' },
  },
  {
    name: '세계의 끝', weak: null, resist: null, amb: 'spark', deco: 'moon',
    sky: ['#050505', '#101010', '#202020'], far: '#181818', near: '#242424',
    ground: '#e8e8e8', groundDark: '#9a9a9a', dirt: '#3a3a3a',
    mons: [
      { type: 'ghost',    name: '공허의 그림자', ov: { w: '#2a2a2a', e: '#ffffff' } },
      { type: 'golem',    name: '종말 골렘',     ov: { g: '#f4f4f4', G: '#6a6a6a', r: '#e43b44', y: '#1a1c2c' } },
      { type: 'skeleton', name: '마지막 기사',   ov: { w: '#f4f4f4', r: '#e43b44' } },
    ],
    boss: { type: 'golem', name: '종말의 거신', ov: { g: '#1a1a1a', G: '#000000', r: '#ff004d', y: '#ffffff' }, pattern: 'apocalypse', gate: true },
  },
  // ===== 최종장 (v0.9): 81~100 =====
  {
    name: '빛의 회랑', weak: 'poison', resist: 'bolt', amb: 'feather', deco: 'cloud',
    sky: ['#2a1f4a', '#6a4a7a', '#d89a78'], far: '#4a3a6a', near: '#6a5080',
    ground: '#f0e0b0', groundDark: '#b8985a', dirt: '#4a3a2a',
    mons: [
      { type: 'ghost',    name: '빛의 정령',   ov: { w: '#fff4c2', e: '#e8b84a' } },
      { type: 'skeleton', name: '타락한 성기사', ov: { w: '#e8e0d0', r: '#ffd86b' } },
      { type: 'bat',      name: '성광 박쥐',   ov: { p: '#fff4c2', P: '#c89a3a' } },
    ],
    boss: { type: 'ghost', name: '타락 천사', ov: { w: '#ffffff', e: '#ff4d6d' }, pattern: 'seraph', divine: true },
  },
  {
    name: '신들의 정원', weak: 'fire', resist: 'poison', amb: 'spore', deco: 'tree',
    sky: ['#0f2a2a', '#1f5a4a', '#5aa880'], far: '#1a4a3a', near: '#246a4a',
    ground: '#7fe0a0', groundDark: '#2f8a5a', dirt: '#1a3a2a',
    mons: [
      { type: 'mushroom', name: '황금 버섯',   ov: { r: '#ffd86b', R: '#c88a20' } },
      { type: 'slime',    name: '성수 슬라임', ov: { g: '#bff7ff', G: '#4ab8d0' } },
      { type: 'golem',    name: '정원 수호상', ov: { g: '#e8f0e0', G: '#7a9a7a', r: '#7fe0a0', y: '#ffffff' } },
    ],
    boss: { type: 'golem', name: '정원의 거신상', ov: { g: '#fffbea', G: '#c8a050', r: '#7fe0a0', y: '#ffffff' }, pattern: 'guardian', divine: true },
  },
  {
    name: '천공 성채', weak: 'ice', resist: 'fire', amb: 'spark', deco: 'moon',
    sky: ['#0a1430', '#1f3a70', '#6a8ad0'], far: '#1a2a5a', near: '#24387a',
    ground: '#c8d8ff', groundDark: '#6a7ab8', dirt: '#1a2040',
    mons: [
      { type: 'goblin',   name: '천상 병사',   ov: { g: '#e8f0ff', G: '#6a7ab8' } },
      { type: 'skeleton', name: '천공 기사',   ov: { w: '#ffffff', r: '#73eff7' } },
      { type: 'bat',      name: '폭풍 날개',   ov: { p: '#a9c4f2', P: '#3b5dc9' } },
    ],
    boss: { type: 'skeleton', name: '천공 대장군', ov: { w: '#fff4c2', r: '#41a6f6' }, pattern: 'archon', divine: true },
  },
  {
    name: '신의 옥좌', weak: null, resist: null, amb: 'feather', deco: 'sun',
    sky: ['#1a0f05', '#5a3a10', '#c8902a'], far: '#3a2408', near: '#5a3a10',
    ground: '#fff4c2', groundDark: '#c89a3a', dirt: '#3a2408',
    mons: [
      { type: 'ghost', name: '심판의 사도',  ov: { w: '#fffbea', e: '#ff9f1c' } },
      { type: 'golem', name: '옥좌 수호자',  ov: { g: '#fff4c2', G: '#c89a3a', r: '#ffffff', y: '#ff9f1c' } },
      { type: 'skeleton', name: '천벌 기사', ov: { w: '#ffe9a0', r: '#ff4d4d' } },
    ],
    boss: { type: 'golem', name: '창조신의 그림자', ov: { g: '#ffffff', G: '#e8b84a', r: '#ff9f1c', y: '#1a1c2c' }, pattern: 'creator', final: true, divine: true },
  },
  // v0.25.1: 무한의 지역 전용 (101층~). 일반 지역 목록(도감·스테이지 선택)에는 안 들어가요
  {
    name: '무한의 지역', endless: true, weak: null, resist: null, amb: 'spark', deco: 'moon',
    sky: ['#05030f', '#140a33', '#2e1660'], far: '#0e0724', near: '#231147',
    ground: '#7a4be0', groundDark: '#3b1d6a', dirt: '#120a2a',
    mons: [
      { type: 'ghost',    name: '공허의 망령', ov: { w: '#c88aff', e: '#3ff0e0' } },
      { type: 'golem',    name: '차원 거상',   ov: { g: '#3b1d6a', G: '#1a0f3a', r: '#3ff0e0', y: '#ff4dff' } },
      { type: 'skeleton', name: '무한의 기사', ov: { w: '#c8c0ff', r: '#3ff0e0' } },
      { type: 'slime',    name: '별먹는 점액', ov: { g: '#6a3bc8', G: '#3b1d6a' } },
    ],
    boss: { type: 'golem', name: '무한의 문지기', ov: { g: '#3b1d6a' }, pattern: 'titan' },
  },
];
const BASE_REGIONS = 20;   // 일반 지역 수 (무한의 지역 제외)
const regionIndex = stage => Math.min(REGIONS.length - 1, Math.floor((stage - 1) / 5));


// =====================================================================
//  v0.3 추가
// =====================================================================

// ---------- 무기 종류 ----------
// mult: 피해 배율 / cd: 공격 간격(초) / range: 사거리 / knock: 밀치기 / dur: 모션 시간
const WEAPON_TYPES = {
  sword:  { name: '검',   mult: 1.0,  cd: 0.42, range: 30,  knock: 1.0, dur: 0.18, style: 'swing',  desc: '균형 잡힌 기본 무기' },
  dagger: { name: '단검', mult: 0.7,  cd: 0.24, range: 22,  knock: 0.5, dur: 0.12, style: 'swing',  desc: '사거리는 짧지만 아주 빠름' },
  axe:    { name: '도끼', mult: 1.55, cd: 0.72, range: 38,  knock: 1.8, dur: 0.26, style: 'swing',  desc: '느리지만 강하고 넓게 벰' },
  spear:  { name: '창',   mult: 1.1,  cd: 0.5,  range: 50,  knock: 1.2, dur: 0.2,  style: 'thrust', desc: '앞으로 길게 찌름' },
  bow:    { name: '활',   mult: 0.9,  cd: 0.55, range: 220, knock: 0.6, dur: 0.2,  style: 'shoot',  desc: '멀리서 화살을 쏨' },
  staff:  { name: '지팡이', mult: 0.85, cd: 0.62, range: 190, knock: 0.5, dur: 0.22, style: 'shoot', magic: true, desc: '마법 구슬을 쏴서 맞은 곳 주변까지 폭발' },
};
const WEAPON_KEYS = Object.keys(WEAPON_TYPES);
const UNARMED = { name: '맨손', mult: 0.6, cd: 0.4, range: 18, knock: 0.5, dur: 0.14, style: 'swing' };

// ---------- 무기 전용 스킬 (영웅 이상 무기, 5번 키) ----------
// 전설 무기는 피해 1.5배, 재사용 대기시간 20% 감소
const SPECIALS = {
  sword:  { name: '낙뢰',       cd: 10, desc: '주변 적 3마리에게 번개 (3배 피해)' },
  dagger: { name: '그림자 연타', cd: 8,  desc: '앞으로 순간이동하며 4번 연속 베기' },
  axe:    { name: '대지 가르기', cd: 9,  desc: '양옆으로 땅을 가르는 충격파 (3배 피해)' },
  spear:  { name: '돌진 관통',   cd: 9,  desc: '앞으로 돌진하며 꿰뚫기 (3.5배 피해)' },
  bow:    { name: '화살비',     cd: 10, desc: '앞쪽에 화살 14발을 쏟아부음' },
  staff:  { name: '유성 낙하',   cd: 10, desc: '가까운 적들 머리 위로 유성 3개 (각 3배, 주변 폭발)' },
};
const SPECIAL_MIN_RARITY = 3; // 영웅

// ---------- 맵 ----------
// v0.45: 층마다 길이가 달라요 (짧은 샛길 ~ 긴 원정길). 같은 층은 언제나 같은 길이
const MAP_SIZES = [{ name: '샛길', w: 860 }, { name: '오솔길', w: 1010 }, { name: '보통 길', w: 1180 }, { name: '큰길', w: 1420 }, { name: '원정길', w: 1720 }];
const mapSizeOf = stage => { if (stage < 3) return stage - 1; const o = [1, 3, 0, 2, 4, 1, 2, 0, 3], r = Math.floor((stage - 1) / 5); return o[(stage * 2 + r * 4) % 9]; };
const levelWidth = stage => MAP_SIZES[mapSizeOf(stage)].w + (stage * 37 % 9) * 12;
const PIT_DAMAGE = 0.15;    // 구덩이에 빠지면 최대 체력의 15%
const SPIKE_DAMAGE = 0.1;   // 가시에 찔리면 최대 체력의 10%
const CHEST_ITEM_CHANCE = 0.5;


// =====================================================================
//  v0.4 추가
// =====================================================================

// ---------- 보스 공격 패턴 (보스마다 쓰는 기술 목록) ----------
const BOSS_PATTERNS = {
  kingslime:  { attacks: ['jumpslam', 'summon', 'jumpslam'], desc: '내려찍기 충격파, 새끼 슬라임 소환' },
  goblinlord: { attacks: ['dash', 'throw3'],                 desc: '돌진, 단검 3연속 투척' },
  skelknight: { attacks: ['throw3', 'dash', 'jumpslam'],     desc: '뼈 던지기, 방패 돌진, 내려찍기' },
  mummy:      { attacks: ['pillars', 'summon'],              desc: '발밑에서 솟는 모래 기둥, 해골 소환' },
  swamp:      { attacks: ['spores', 'cloud'],                desc: '따라오는 독 포자, 바닥 독 구름' },
  frost:      { attacks: ['icicles', 'jumpslam'],            desc: '하늘에서 떨어지는 고드름, 내려찍기' },
  fire:       { attacks: ['breath', 'meteor'],               desc: '불꽃 브레스, 운석 낙하' },
  demon:      { attacks: ['teleport', 'orbs', 'pillars', 'meteor'], desc: '순간이동 베기, 어둠 구슬, 어둠 기둥, 운석' },
  griffon:    { attacks: ['swoop', 'lightning', 'feathers'], desc: '급강하, 번개 낙하, 깃털 부채 공격', fly: true },
  kraken:     { attacks: ['tentacles', 'ink', 'orbs'],       desc: '바닥에서 솟는 촉수, 따라오는 먹물, 물방울 탄막' },
  warden:     { attacks: ['orbs', 'teleport', 'shards'],     desc: '시간 구슬, 순간이동 베기, 차원 파편 낙하' },
  chaos:      { attacks: ['jumpslam', 'pillars', 'meteor', 'orbs', 'teleport', 'breath', 'icicles', 'spores'], desc: '앞선 보스들의 기술을 섞어 씀' },
  mushking:   { attacks: ['spores', 'summon', 'jumpslam', 'cloud'],            desc: '포자 폭풍, 버섯 소환, 내려찍기, 독 구름' },
  titan:      { attacks: ['jumpslam', 'pillars', 'throw3', 'dash'],            desc: '지진 내려찍기, 톱니 기둥, 볼트 투척, 돌진' },
  starlord:   { attacks: ['orbs', 'meteor', 'teleport', 'shards', 'lightning'], desc: '별빛 탄막, 유성, 순간이동, 별 조각, 번개' },
  seraph:     { attacks: ['feathers', 'lightning', 'teleport', 'orbs', 'feathers'], desc: '깃털 탄막, 빛의 낙뢰, 순간이동 베기, 빛 구슬' },
  guardian:   { attacks: ['jumpslam', 'pillars', 'shards', 'summon', 'tentacles'], desc: '대지 내려찍기, 빛기둥, 파편 낙하, 수호상 소환, 덩굴' },
  archon:     { attacks: ['dash', 'throw3', 'lightning', 'meteor', 'teleport', 'icicles'], desc: '돌격, 창 투척, 번개, 유성, 순간이동, 얼음창' },
  creator:    { attacks: ['jumpslam', 'pillars', 'meteor', 'orbs', 'teleport', 'breath', 'icicles', 'lightning', 'shards', 'feathers', 'spores', 'tentacles'], desc: '모든 신의 권능을 쓰는 진짜 최종 보스' },
  creator2:   { attacks: ['meteor', 'lightning', 'orbs', 'shards', 'pillars', 'teleport', 'breath', 'feathers', 'jumpslam'], desc: '진정한 모습' },
  apocalypse: { attacks: ['jumpslam', 'pillars', 'meteor', 'orbs', 'teleport', 'breath', 'icicles', 'lightning', 'shards'], desc: '모든 보스의 기술 + 더 빠른 공격 (최종 보스)' },
};

// ---------- 개발자 모드 ----------
// ※ 게임 파일 안에 적혀 있어서 코드를 보면 누구나 알 수 있어요 (혼자 테스트용)
const DEV_PASSWORD = 'pixeldev';


// =====================================================================
//  v0.5 추가
// =====================================================================

// ---------- 소지품 (장비 가방과 따로, 종류별로 한 칸에 쌓임) ----------
// 새 상점 아이템이나 제작 재료를 추가할 때 여기에 한 줄만 넣으면 돼요.
const ITEM_DEFS = {
  potion:  { name: '체력 물약',     kind: '소모품', icon: 'potion', color: '#e43b44', desc: '체력 30% 회복 (Q키) · 12초마다 · 치유의 빛 무적 중에는 못 써요', max: 10 },
  protect: { name: '보호 주문서',   kind: '소모품', icon: 'scroll', color: '#41a6f6', desc: '+8 이상 강화 실패 시 하락을 1번 막아줌 (자동 사용)' },
  anvil:   { name: '마법 모루',     kind: '영구',   icon: 'anvil',  color: '#b25df0', desc: '같은 장비 3개가 모이면 주울 때 자동 합성 (합성 탭에서 설정)', max: 1 },
  shard:   { name: '성광 조각',     kind: '재료',   icon: 'shard',  color: '#ffffff', desc: '무지갯빛 신성 광물 조각. 대장장이 "각성"에 써요. 46스테이지부터 드롭', rainbow: true },
  fire:    { name: '화염석',       kind: '재료',   icon: 'gem',    color: '#ff6a1a', desc: '무기에 화염 인챈트. 26스테이지 이후 드롭' },
  poison:  { name: '독석',         kind: '재료',   icon: 'gem',    color: '#7fd34a', desc: '무기에 독 인챈트. 26스테이지 이후 드롭' },
  bolt:    { name: '전기석',       kind: '재료',   icon: 'gem',    color: '#ffe14d', desc: '무기에 전기 인챈트. 26스테이지 이후 드롭' },
  ice:     { name: '빙결석',       kind: '재료',   icon: 'gem',    color: '#73eff7', desc: '무기에 얼음 인챈트. 26스테이지 이후 드롭' },
  awk1:    { name: '각성석',       kind: '재료',   icon: 'gem',    color: '#73eff7', desc: '훈련 교관의 1차 스킬 각성 시련에 3개 필요. 10~50스테이지 보스가 가끔 떨어뜨려요' },
  awk2:    { name: '고급 각성석',  kind: '재료',   icon: 'shard',  color: '#ffd86b', desc: '2차 스킬 각성 시련에 3개 필요. 55스테이지 이후 보스가 드물게 떨어뜨려요' },
  awk3:    { name: '최고급 각성석', kind: '재료',   icon: 'gem',    color: '#e86bff', desc: '패시브 스킬 진화에 써요. 무한의 지역(130층~)과 무한의 수호자가 떨어뜨려요' },
  divine:  { name: '신성석',       kind: '재료',   icon: 'shard',  color: '#fff4c2', desc: '하얀 금빛 대천사의 광물. 신의 장비 제작에 써요. 81스테이지부터 아주 드물게 드롭' },
  secret:  { get name() { return secretKnown() ? '태초의 숨결' : '???'; }, kind: '재료', icon: 'gem', color: '#c8f7ff',
             get desc() { return secretKnown() ? '세상이 처음 생길 때의 숨결. 신의 장비 제작에 1개씩 필요해요. 아주 초반 땅에서만 드물게 발견돼요' : '정체를 알 수 없는 물질...'; } },
  abyss:      { name: '심연석',          kind: '재료', icon: 'gem',   color: '#7a3fc0', desc: '하드 모드에서 나오는 검보랏빛 돌 (보스는 3~6개). 마법부여사의 "심연 각인"에 써요' },
  hardCore:   { name: '심연의 핵',       kind: '재료', icon: 'gem',   color: '#d4204c', desc: '하드 모드 50스테이지 이후에서만 아주 드물게 나오는 붉은 핵. 무한의 무기 제작과 +31 이상 강화에 써요' },
  infEssence: { name: '무한의 정수',     kind: '재료', icon: 'shard', color: '#8a7dff', desc: '무한의 지역에서 가끔 나오는 보랏빛 정수 (보스가 더 잘 떨어뜨려요). 무한의 무기 제작에 써요' },
  dimSeal:    { name: '차원의 인장',     kind: '재료', icon: 'gem',   color: '#3ff0e0', desc: '차원의 탑 20층 정복 보상 (처음 3개, 그 뒤로 1개씩). 무한의 무기 제작에 써요' },
  godShard:   { name: '신의 형상 조각',  kind: '재료', icon: 'shard', color: '#ffb84d', get desc() { return `100스테이지 ${boss100Name()}이(가) 아주 낮은 확률로 남기는 조각 (하드에서 더 잘 나와요). 무한의 무기 제작에 써요`; } },
  crystal: { name: '강화 결정',     kind: '재료',   icon: 'gem',    color: '#ff9ff3', desc: '+16 이상 강화에 써요. 30스테이지 이후 보스가 떨어뜨리고, 40스테이지부터 몬스터도 가끔 떨어뜨려요' },
  atk1:    { name: '힘 물약',       kind: '버프',   icon: 'potion', color: '#ff9f1c', desc: '3분 동안 공격력 +15% (인벤토리에서 사용)' },
  atk2:    { name: '고급 힘 물약',  kind: '버프',   icon: 'potion', color: '#ff5a1a', desc: '3분 동안 공격력 +25%' },
  atk3:    { name: '최고급 힘 물약', kind: '버프',  icon: 'potion', color: '#ff2a5a', desc: '3분 동안 공격력 +40%' },
  def1:    { name: '방어 물약',     kind: '버프',   icon: 'potion', color: '#73eff7', desc: '3분 동안 받는 피해 -15% (인벤토리에서 사용)' },
  def2:    { name: '고급 방어 물약', kind: '버프',  icon: 'potion', color: '#41a6f6', desc: '3분 동안 받는 피해 -25%' },
  def3:    { name: '최고급 방어 물약', kind: '버프', icon: 'potion', color: '#3b5dc9', desc: '3분 동안 받는 피해 -35%' },
  luck1:   { name: '운 물약',       kind: '버프',   icon: 'potion', color: '#7fd34a', desc: '3분 동안 장비·재료 드롭 +15%, 높은 등급 +10% (강화·보스·골드에는 영향 없음)' },
  luck2:   { name: '고급 운 물약',  kind: '버프',   icon: 'potion', color: '#38e070', desc: '3분 동안 장비·재료 드롭 +25%, 높은 등급 +15%' },
  luck3:   { name: '최고급 운 물약', kind: '버프',  icon: 'potion', color: '#00ff9c', desc: '3분 동안 장비·재료 드롭 +40%, 높은 등급 +25%' },
  dummyToken: { name: '허수아비의 증표', kind: '기념품', icon: 'shard', color: '#d8b878', desc: '100억 번 맞아 준 허수아비가 남긴 지푸라기 한 줌. 아무 쓸모 없지만 자랑할 수는 있다.', max: 1 },
  spd1:    { name: '신속 물약',       kind: '버프', icon: 'potion', color: '#bff7ff', desc: '3분 동안 이동 속도 +10% (최대 160%까지)' },
  spd2:    { name: '고급 신속 물약',  kind: '버프', icon: 'potion', color: '#73eff7', desc: '3분 동안 이동 속도 +15%' },
  spd3:    { name: '최고급 신속 물약', kind: '버프', icon: 'potion', color: '#3ff0e0', desc: '3분 동안 이동 속도 +20%' },
  mana:    { name: '마력석',       kind: '재료',   icon: 'gem',    color: '#b25df0', desc: '방어구 인챈트(가시·재생·수호)에 써요. 26스테이지 이후 드롭' },
};

// v0.33: 소지품 판매 가격 (판매 불가능한 것은 없음)
const ITEM_SELL = {
  potion: 50, protect: 200, shard: 100, fire: 80, poison: 80, bolt: 80, ice: 80, mana: 80,
  crystal: 150, awk1: 300, awk2: 800, awk3: 4000, divine: 1500, abyss: 500, hardCore: 3000,
  infEssence: 2500, dimSeal: 4000, godShard: 8000, secret: 10000,
  atk1: 60, atk2: 150, atk3: 400, def1: 60, def2: 150, def3: 400,
  luck1: 60, luck2: 150, luck3: 400, spd1: 60, spd2: 150, spd3: 400,
  dummyToken: 0,  // 판매 불가
};
const itemSellPrice = k => ITEM_SELL[k] || 0;
// v0.22: 소모품·재료 등급 (장비 등급 색을 그대로 써요)
const ITEM_GRADE = { spd1: 0, spd2: 1, spd3: 2, potion: 0, atk1: 0, def1: 0, luck1: 0, protect: 1, fire: 1, poison: 1, bolt: 1, ice: 1, mana: 1, atk2: 1, def2: 1, luck2: 1,
  crystal: 2, awk1: 2, atk3: 2, def3: 2, luck3: 2, awk2: 3, shard: 3, anvil: 3, divine: 4, secret: 5, dummyToken: 4, abyss: 4, hardCore: 6, infEssence: 6, dimSeal: 6, godShard: 6, awk3: 6 };
const itemGrade = k => ITEM_GRADE[k] || 0;
const TOP_POTIONS = ['atk3', 'def3', 'luck3', 'spd3'];
// v0.25.5: 이동 속도 (신발 재질·강화 + 신속 물약) · 최대 160%
const MOVE_CAP = 1.6;
const bootsMove = it => (it ? Math.min(0.18, it.tier * 0.02) + (it.lvl || 0) * 0.005 : 0);
// ---------- 마법 모루 (자동 합성) ----------
const ANVIL_PRICE = 20000;

// ---------- 달리기 · 회피 · 스태미나 ----------
const STAMINA_MAX = 100;     // 레벨 1 기준 (레벨당 +1, 신발 옵션으로 더)
const STAMINA_REGEN = 35;    // 초당 회복
const STAMINA_DELAY = 0.6;   // 쓰고 나서 회복 시작까지
const RUN_COST = 22;         // 달리기 초당 소모
const RUN_MULT = 1.6;
const DODGE_COST = 30;
const DODGE_TIME = 0.32;
const DODGE_SPEED = 210;

// ---------- 각성 (용린 장비 + 성광 조각 → 성광석 장비) ----------
const AWAKEN_SHARDS = [3, 5, 7, 12, 18, 30, 45];   // v0.30: 약 60%로   // v0.22: 절반으로   // 등급별 필요 조각
const awakenGold = it => 10000 * (it.rarity + 1);   // v0.30: 절반
// v0.30: 후반 성광 조각 · 95스테이지부터 성광석 장비 드롭
const shardMul = () => (typeof EN !== 'undefined' && EN.on ? 3 : S.stage >= 95 ? 2 : 1);
const LATE_AWK_STAGE = 95, LATE_AWK_BOSS = 0.03, LATE_AWK_MOB = 0.0005;
// v0.36: 미니보스 (일반 사냥터 랜덤 출현) · 무한층 마일스톤 보스 · 보스러시 히든보스
const MINIBOSS_CHANCE = 0.12, MINIBOSS_HP = 5, MINIBOSS_ATK = 1.35, MINIBOSS_GOLD = 6;
const EN_MILESTONE = 50, EN_BOSS_HP = 2.2, EN_BOSS_ATK = 1.2;
const RUSH_HIDDEN = { type: 'golem', name: '태초의 공허', ov: { g: '#140a33', G: '#05030f', r: '#3ff0e0', y: '#ff4dff' }, pattern: 'apocalypse' };
// 스포일러 가리기: 91스테이지 전에는 100스테이지 보스 이름을 숨겨요
const boss100Name = () => (typeof S !== 'undefined' && S && (S.maxStage >= 91 || S.trueEnding) ? '창조신의 그림자' : '???');
const boss80Name = () => (typeof S !== 'undefined' && S && (S.maxStage >= 71 || S.ending) ? '종말의 거신' : '???');
const SHARD_STAGE = 46;
const SHARD_CHANCE = 0.015;

// ---------- 온보딩: 핵심 NPC 구출 스테이지 (v0.39) ----------
// 신규 캐릭터는 시작 마을에 상인만. 아래 NPC는 초반에 갇혀 있다가 구출하면 마을 등장 + 기능 해금.
const SMITH_STAGE = 2;     // 대장장이 (강화·합성·각성)
const TRAINER_STAGE = 4;   // 훈련 교관 (클래스 변경)
const MUSEUM_STAGE = 6;    // 박물관장 (도감)

// ---------- 마법부여사 구출 & 인챈트 ----------
const RESCUE_STAGE = 26;
const STONE_CHANCE = 0.07;   // 구출 후, 일반 몬스터가 속성석을 떨어뜨릴 확률
const ENCHANTS = {
  // 무기 (속성)
  fire:   { name: '화염', weapon: true,  stone: 'fire',   color: '#ff6a1a', vals: [0.15, 0.25, 0.35], desc: v => `3초간 화상 (초당 피해의 ${Math.round(v * 100)}%)` },
  poison: { name: '독',   weapon: true,  stone: 'poison', color: '#7fd34a', vals: [0.04, 0.06, 0.08], desc: v => `독 중첩 (최대 5중첩, 중첩당 초당 공격력의 ${Math.round(v * 100)}%)` },
  bolt:   { name: '전기', weapon: true,  stone: 'bolt',   color: '#ffe14d', vals: [0.2, 0.3, 0.4],    desc: v => `${Math.round(v * 100)}% 확률로 주변 적 2마리에게 번개 (피해의 50%)` },
  ice:    { name: '얼음', weapon: true,  stone: 'ice',    color: '#73eff7', vals: [0.3, 0.45, 0.6],   desc: v => `2초간 이동 속도 ${Math.round(v * 100)}% 감소 + 추가 피해 10%` },
  // 방어구 (투구·갑옷·장갑·장화·반지)
  thorns: { name: '가시', weapon: false, stone: 'mana', color: '#c0d0dc', vals: [0.3, 0.6, 1.0],  desc: v => `몸에 닿은 적에게 받은 피해의 ${Math.round(v * 100)}% 반사` },
  regen:  { name: '재생', weapon: false, stone: 'mana', color: '#5ad15a', vals: [0.005, 0.01, 0.015], desc: v => `초당 최대 체력의 ${(v * 100).toFixed(1)}% 회복` },
  guard:  { name: '수호', weapon: false, stone: 'mana', color: '#ffd86b', vals: [0.04, 0.08, 0.12], desc: v => `받는 피해 ${Math.round(v * 100)}% 감소` },
};
const ENCHANT_STONES = [3, 6, 10];                            // 1·2·3단계에 필요한 속성석
// v0.31: 심연 각인 (하드 재화 · 장비마다 최대 10번 · 인챈트와 따로)
const ENGRAVE_MAX = 10, ENGRAVE_ATK = 0.05, ENGRAVE_HP = 0.04, ENGRAVE_DR = 0.006;
const engraveCost = n => ({ abyss: 3 + n * 2, gold: 200000 * (n + 1) });
const ABYSS_CHANCE = 0.025;
const enchantGold = (it, lv) => Math.floor(150 * Math.pow(1.9, it.tier) * lv);
const ELEMENT_NAMES = { fire: '화염', poison: '독', bolt: '전기', ice: '얼음' };


// =====================================================================
//  v0.6 추가
// =====================================================================

// ---------- 클래스 (클래스 무기만 드롭) ----------
const CLASSES = {
  sword:  { name: '검사', weapon: 'sword',  bonus: { hp: 0.10 },             desc: '체력 +10%' },
  dagger: { name: '도적', weapon: 'dagger', bonus: { spd: 10, move: 0.10 },   desc: '공격 속도 +10%, 이동 속도 +10%' },
  axe:    { name: '전사', weapon: 'axe',    bonus: { atk: 0.10 },             desc: '공격력 +10%' },
  spear:  { name: '창병', weapon: 'spear',  bonus: { def: 0.15 },             desc: '방어력 +15%' },
  bow:    { name: '궁수', weapon: 'bow',    bonus: { crit: 5 },               desc: '치명타 확률 +5%' },
  mage:   { name: '마법사', weapon: 'staff', bonus: { atk: 0.05, crit: 3 },   desc: '공격력 +5%, 치명타 확률 +3% · 범위 마법' },
};
const CLASS_KEYS = Object.keys(CLASSES);

// ---------- 플레이어 레벨 (레벨마다 기본 체력 +6%) ----------
const LEVEL_MAX = 200;
const LEVEL_HP = 1.06;
const xpNeed = lv => Math.floor(69 * Math.pow(1.07, lv - 1));
const monsterXp = (stage, boss) => Math.round(5 * stageScale(stage, 1.085, 1.05) * (boss ? 15 : 1));

// ---------- 자동 사냥 (직접 할 때보다 약하고 느리게) ----------
const AUTO_DMG = 0.7;
// v0.20: 버프 물약 (같은 종류는 더 좋은 걸로 덮어써요, 차원의 탑에서는 효과 없음)
const BUFF_TIME = 180;
const BUFF_MAX = 10;
const BUFFS = {
  atk1: { type: 'atk', v: 0.15, stage: 1,  price: 4 },  atk2: { type: 'atk', v: 0.25, stage: 31, price: 10 }, atk3: { type: 'atk', v: 0.40, stage: 61, price: 25 },
  def1: { type: 'def', v: 0.15, stage: 1,  price: 4 },  def2: { type: 'def', v: 0.25, stage: 31, price: 10 }, def3: { type: 'def', v: 0.35, stage: 61, price: 25 },
  spd1: { type: 'spd', v: 0.10, stage: 1, price: 3 }, spd2: { type: 'spd', v: 0.15, stage: 31, price: 8 }, spd3: { type: 'spd', v: 0.20, stage: 61, price: 20 },
  luck1: { type: 'luck', v: 0.15, up: 0.10, stage: 1, price: 6 }, luck2: { type: 'luck', v: 0.25, up: 0.15, stage: 31, price: 15 }, luck3: { type: 'luck', v: 0.40, up: 0.25, stage: 61, price: 37 },
};
// v0.20: 자동 사냥 강화 (상점) · 화력 70% → 90%, 공격 간격 ×1.4 → ×1.1
const AUTO_UP_MAX = 10;
const autoUpPrice = lv => Math.floor(3000 * Math.pow(1.75, lv));
const autoDmg = () => Math.min(0.98, AUTO_DMG + 0.02 * ((S.autoUp && S.autoUp.dmg) || 0) + 0.05 * ((S.gemUp && S.gemUp.auto) || 0));
const autoAtkCd = () => AUTO_ATK_CD - 0.03 * ((S.autoUp && S.autoUp.spd) || 0);
const AUTO_ATK_CD = 1.4;
const AUTO_MOVE = 0.8;
const AUTO_POTION_AT = 0.3;

// ---------- 성광석 필살기 (성광석 무기 장착 시, 6번 키) ----------
const ULT_MAX = 100;
const ULT_PER_HIT = 2;      // 공격이 맞을 때마다 게이지
const ULT_PER_CRIT = 4;
const ULT_MULT = 10;        // 피해 배율 (신화 무기면 1.5배 더)
const ULT_NAMES = { sword: '성광참', dagger: '천광난무', axe: '신성 격진', spear: '성창 강림', bow: '빛의 화살비', staff: '성광 메테오' };
const DIVINE_ULT_NAMES = { sword: '심판의 성검', dagger: '찰나의 천벌', axe: '천지개벽', spear: '천상의 창우', bow: '대천사 강림', staff: '창세의 빛' };
// v0.31: 무한 무기 전용 초필살기
const INF_ULT_NAMES = { sword: '무한 붕괴참', dagger: '영겁의 찰나', axe: '차원 분쇄', spear: '무한 창궁', bow: '별을 꿰는 화살', staff: '빅뱅' };
const INF_ULT_DESC = '시간이 멈추고 ∞ 문양이 열려요 · 화면 전체를 12번 가른 뒤 공허가 터져요 (신성 필살기의 약 1.5배) · 맞은 적 기절 · 받는 피해 +30%';
const ULT_DESC = {
  sword: '거대한 초승달 베기 3연타', dagger: '적 사이를 순간이동하며 베기', axe: '뛰어올라 내려찍고 빛기둥이 솟구침',
  spear: '하늘에서 거대한 창이 쏟아짐', bow: '화면 가득 빛의 화살비',
};
const DIVINE_ULT_DESC = {
  sword: '하늘에서 거대한 빛의 검이 떨어져 십자 폭발 · 맞은 적 기절', dagger: '시간을 멈추고 수십 번 베기 · 모두 치명타',
  axe: '땅이 갈라지며 빛기둥이 연달아 · 적을 띄우고 받는 피해 +30%', spear: '빛의 창이 비처럼 꽂힘 · 꽂힌 적은 묶임',
  bow: '대천사가 나타나 화면을 가로지르는 빛줄기 · 사용 후 체력 30% 회복',
};

// ---------- 지역별 배경음 (음계·빠르기·악기·드럼으로 곡을 만들어요) ----------
const REGION_MUSIC = [
  { bpm: 128, root: 60, scale: 'major',   wave: 'square',   drum: 'basic',  rest: 0.15, prog: [0, 5, 3, 4], seed: 11 },  // 초원
  { bpm: 112, root: 62, scale: 'dorian',  wave: 'triangle', drum: 'soft',   rest: 0.2,  prog: [0, 3, 6, 4], seed: 22 },  // 깊은 숲
  { bpm: 86,  root: 57, scale: 'minor',   wave: 'triangle', drum: 'sparse', rest: 0.4,  prog: [0, 5, 6, 4], seed: 33 },  // 어둠의 동굴
  { bpm: 116, root: 64, scale: 'harm',    wave: 'square',   drum: 'tribal', rest: 0.2,  prog: [0, 1, 0, 6], seed: 44 },  // 불타는 사막
  { bpm: 94,  root: 55, scale: 'phrygian',wave: 'triangle', drum: 'sparse', rest: 0.35, prog: [0, 1, 3, 0], seed: 55 },  // 안개 늪
  { bpm: 100, root: 67, scale: 'lydian',  wave: 'triangle', drum: 'soft',   rest: 0.3,  prog: [0, 4, 5, 3], seed: 66 },  // 얼음 설원
  { bpm: 150, root: 52, scale: 'minor',   wave: 'sawtooth', drum: 'heavy',  rest: 0.1,  prog: [0, 5, 6, 4], seed: 77 },  // 화산 지대
  { bpm: 132, root: 50, scale: 'harm',    wave: 'square',   drum: 'heavy',  rest: 0.15, prog: [0, 5, 1, 4], seed: 88 },  // 마왕성
  { bpm: 120, root: 65, scale: 'penta',   wave: 'triangle', drum: 'soft',   rest: 0.2,  prog: [0, 3, 4, 0], seed: 99 },  // 천공의 섬
  { bpm: 84,  root: 53, scale: 'dorian',  wave: 'triangle', drum: 'sparse', rest: 0.35, prog: [0, 6, 3, 4], seed: 111 }, // 심해 신전
  { bpm: 108, root: 61, scale: 'whole',   wave: 'square',   drum: 'sparse', rest: 0.25, prog: [0, 2, 4, 1], seed: 122 }, // 차원의 틈
  { bpm: 160, root: 52, scale: 'phrygian',wave: 'sawtooth', drum: 'heavy',  rest: 0.1,  prog: [0, 1, 0, 6], seed: 133 }, // 혼돈의 왕좌
  { bpm: 104, root: 58, scale: 'mpenta',  wave: 'triangle', drum: 'soft',   rest: 0.25, prog: [0, 3, 2, 4], seed: 144 }, // 빛나는 버섯숲
  { bpm: 140, root: 57, scale: 'dorian',  wave: 'square',   drum: 'mech',   rest: 0.15, prog: [0, 3, 0, 4], seed: 155 }, // 태엽 유적
  { bpm: 92,  root: 69, scale: 'lydian',  wave: 'triangle', drum: 'soft',   rest: 0.3,  prog: [0, 1, 4, 5], seed: 166 }, // 별빛 성역
  { bpm: 144, root: 49, scale: 'harm',    wave: 'sawtooth', drum: 'heavy',  rest: 0.12, prog: [0, 5, 1, 4], seed: 177 }, // 세계의 끝
  { bpm: 96,  root: 67, scale: 'lydian',  wave: 'triangle', drum: 'soft',   rest: 0.25, prog: [0, 4, 5, 1], seed: 188 }, // 빛의 회랑
  { bpm: 110, root: 64, scale: 'major',   wave: 'triangle', drum: 'soft',   rest: 0.2,  prog: [0, 3, 5, 4], seed: 199 }, // 신들의 정원
  { bpm: 148, root: 55, scale: 'dorian',  wave: 'square',   drum: 'heavy',  rest: 0.12, prog: [0, 6, 5, 4], seed: 211 }, // 천공 성채
  { bpm: 120, root: 60, scale: 'harm',    wave: 'sawtooth', drum: 'heavy',  rest: 0.1,  prog: [0, 5, 3, 4], seed: 222 }, // 신의 옥좌
  { bpm: 140, root: 57, scale: 'phrygian', wave: 'sawtooth', drum: 'mech',  rest: 0.12, prog: [0, 1, 5, 4], seed: 777 }, // 무한의 지역
];

// v0.25.5: 보스 전용 곡 (지역 순서). arp: 빠른 화음 / pad: 합창처럼 길게 / long: 더 긴 곡 / mod: 한 바퀴마다 키 올리기
const BOSS_MUSIC = [
  { bpm: 150, root: 64, scale: 'major',    wave: 'square',   drum: 'basic',  rest: 0.1,  prog: [0, 3, 4, 0], seed: 501 },                           // 킹 슬라임
  { bpm: 156, root: 62, scale: 'dorian',   wave: 'square',   drum: 'tribal', rest: 0.1,  prog: [0, 6, 3, 4], seed: 502 },                           // 고블린 대장
  { bpm: 140, root: 57, scale: 'harm',     wave: 'square',   drum: 'heavy',  rest: 0.1,  prog: [0, 5, 4, 4], seed: 503, arp: true },                // 해골 기사
  { bpm: 132, root: 62, scale: 'phrygian', wave: 'triangle', drum: 'tribal', rest: 0.12, prog: [0, 1, 0, 6], seed: 504, pad: true },                // 미라 왕
  { bpm: 116, root: 55, scale: 'minor',    wave: 'triangle', drum: 'heavy',  rest: 0.2,  prog: [0, 5, 6, 4], seed: 505, pad: true },                // 늪의 군주
  { bpm: 138, root: 64, scale: 'minor',    wave: 'triangle', drum: 'basic',  rest: 0.12, prog: [0, 5, 3, 6], seed: 506, arp: true },                // 서리 거인
  { bpm: 168, root: 57, scale: 'phrygian', wave: 'sawtooth', drum: 'heavy',  rest: 0.08, prog: [0, 1, 6, 4], seed: 507, arp: true },                // 화염 마수
  { bpm: 148, root: 53, scale: 'harm',     wave: 'sawtooth', drum: 'heavy',  rest: 0.08, prog: [0, 5, 3, 4], seed: 508, arp: true, pad: true, long: true, mod: 2 }, // 마왕 ★
  { bpm: 172, root: 64, scale: 'lydian',   wave: 'square',   drum: 'basic',  rest: 0.08, prog: [0, 1, 4, 3], seed: 509, arp: true },                // 폭풍의 그리폰
  { bpm: 112, root: 45, scale: 'minor',    wave: 'sawtooth', drum: 'heavy',  rest: 0.25, prog: [0, 5, 6, 3], seed: 510, pad: true },                // 심연의 크라켄
  { bpm: 144, root: 60, scale: 'whole',    wave: 'square',   drum: 'mech',   rest: 0.1,  prog: [0, 2, 4, 1], seed: 511, arp: true },                // 시간의 파수꾼
  { bpm: 160, root: 56, scale: 'phrygian', wave: 'sawtooth', drum: 'heavy',  rest: 0.06, prog: [0, 1, 5, 6], seed: 512, arp: true },                // 혼돈의 군주
  { bpm: 150, root: 65, scale: 'mpenta',   wave: 'square',   drum: 'tribal', rest: 0.1,  prog: [0, 3, 2, 4], seed: 513 },                           // 버섯 대왕
  { bpm: 122, root: 50, scale: 'dorian',   wave: 'triangle', drum: 'heavy',  rest: 0.15, prog: [0, 6, 5, 4], seed: 514, pad: true },                // 고대 거신
  { bpm: 140, root: 67, scale: 'lydian',   wave: 'triangle', drum: 'soft',   rest: 0.1,  prog: [0, 4, 5, 3], seed: 515, arp: true, pad: true },     // 별의 수호자
  { bpm: 152, root: 50, scale: 'harm',     wave: 'sawtooth', drum: 'heavy',  rest: 0.06, prog: [0, 5, 1, 4], seed: 516, arp: true, pad: true, long: true, mod: 2 }, // 종말의 거신 ★
  { bpm: 146, root: 58, scale: 'minor',    wave: 'sawtooth', drum: 'heavy',  rest: 0.08, prog: [0, 5, 6, 4], seed: 517, arp: true, pad: true, long: true, mod: 3 }, // 타락 천사 ★
  { bpm: 136, root: 65, scale: 'major',    wave: 'triangle', drum: 'soft',   rest: 0.1,  prog: [0, 5, 3, 4], seed: 518, arp: true },                // 정원의 거신상
  { bpm: 158, root: 62, scale: 'harm',     wave: 'square',   drum: 'heavy',  rest: 0.08, prog: [0, 4, 5, 4], seed: 519, arp: true },                // 천공 대장군
  { bpm: 132, root: 55, scale: 'harm',     wave: 'triangle', drum: 'heavy',  rest: 0.08, prog: [0, 5, 3, 4], seed: 520, arp: true, pad: true, long: true, mod: 2 }, // 창조신의 그림자 ★
];
const BOSS_MUSIC_P2 = { bpm: 176, root: 55, scale: 'phrygian', wave: 'sawtooth', drum: 'heavy', rest: 0.05, prog: [0, 1, 5, 6], seed: 666, arp: true, pad: true, long: true, mod: 1 };   // 창조신 2페이즈

// ---------- 세이브 ----------
const SAVE_SLOTS = 3;
const NAME_MAX = 8;


// =====================================================================
//  v0.9 추가: 신의 장비
// =====================================================================
const DIVINE_STAGE = 81;           // 신성석이 나오기 시작하는 스테이지
const DIVINE_CHANCE = 0.006;       // 일반 몬스터가 신성석을 떨어뜨릴 확률
const DIVINE_BOSS_CHANCE = 0.4;    // 보스가 신성석을 떨어뜨릴 확률
const DIVINE_ORE = it => (it.slot === 'weapon' ? 8 : 5);   // 제작에 필요한 신성석
const DIVINE_SHARDS = 30;
// v0.28 무한의 무기 제작: 신화·초월 신의 무기 +25 이상 + 아래 재료
const INF_CRAFT_NEED = [['hardCore', 10], ['infEssence', 5], ['dimSeal', 5], ['godShard', 1], ['divine', 15], ['secret', 3]];
const INF_CRAFT_RARITY = 5, INF_CRAFT_LVL = 25;
const infCraftGold = it => 3000000 * (it.rarity + 1);
const HARD_CORE_STAGE = 50, HARD_CORE_BOSS = 0.06, HARD_CORE_CHANCE = 0.0015;
const INF_ESS_CHANCE = 0.002, INF_ESS_BOSS = 0.08;
const GOD_SHARD_CHANCE = 0.03, GOD_SHARD_HARD = 0.08;
const DIM_SEAL_FIRST = 3, DIM_SEAL_AGAIN = 1;                                  // 제작에 필요한 성광 조각
const divineGold = it => 300000 * (it.rarity + 1);
const SECRET_STAGE_MAX = 5;        // 비밀의 물질은 1~5스테이지에서만
const SECRET_CHANCE = 0.001;       // 몬스터 1마리당 (직접 플레이)
const SECRET_AUTO_MULT = 0.6;      // 자동 사냥 중에는 확률이 낮아져요
const secretKnown = () => typeof S !== 'undefined' && !!S && !!S.secretSeen;
// 신의 장비 이름: "신의 검", "신의 갑옷" ...
const DIVINE_NOUNS = { helmet: '투구', armor: '갑옷', gloves: '장갑', boots: '신발', ring: '반지' };


// =====================================================================
//  v0.10 추가
// =====================================================================
const staminaMax = () => STAMINA_MAX + (S.lv - 1) + Math.round((typeof stats !== 'undefined' && stats && stats.stam) || 0);
const staminaRegen = () => STAMINA_REGEN * (1 + (S.lv - 1) * 0.005);
const FINAL_BOSS_HP = 1.4, FINAL_BOSS_ATK = 1.15;   // 100스테이지 최종 보스 추가 배율

// ---------- 외형 ----------
const HAIR_STYLES = ['기본', '뾰족 머리', '긴 머리', '포니테일', '앞머리'];
const HAIR_COLORS = ['#5a3a1e', '#1a1c2c', '#e8c070', '#b13e53', '#f4f4f4', '#41a6f6', '#7fd34a', '#b25df0'];
const SKIN_COLORS = ['#ffcd9e', '#ffe0c8', '#f2b48a', '#d08a5a', '#9a5a3a', '#6e3e2a', '#a8d89a', '#a8c4f0', '#d8b4ec', '#c8ccd8'];
const EYE_COLORS = ['#29366f', '#3a2a1a', '#257179', '#b13e53', '#5d275d', '#ffe14d'];
const CLOTH_COLORS = ['#c8a878', '#5a7ab8', '#b13e53', '#38b764', '#5d275d', '#333c57', '#ffcd75', '#f4f4f4'];
const LOOK_PARTS = [
  { k: 'sex', name: '성별', list: ['남성', '여성'] },
  { k: 'hs', name: '머리 모양', list: HAIR_STYLES },
  { k: 'hc', name: '머리 색', list: HAIR_COLORS, color: true },
  { k: 'sc', name: '피부색', list: SKIN_COLORS, color: true },
  { k: 'ec', name: '눈 색', list: EYE_COLORS, color: true },
  { k: 'cc', name: '옷 색', list: CLOTH_COLORS, color: true },
];
// v0.52: 색은 번호(목록)나 '#rrggbb'(직접 고른 색), -1은 자동
const defaultLook = () => ({ sex: 0, hs: 0, hc: 0, sc: 0, ec: 0, cc: 0, h2: -1, es: 0, eo: -1, eb: 0, mo: 0, fd: 0, gl: 0, bd: 0, er: 0, cp: 0, c2: -1, sl: 0, bt: 0, pc: -1, bc: -1, nk: 0, hh: 0, ha: 0, hg: 0 });

// ---------- 도전과제 ----------
// v: 지금 진행도, goal: 목표, hidden: 달성 전까지 ???, reward: 보상
const RARE_NAMES = ['일반', '고급', '희귀', '영웅', '전설', '신화', '초월'];
const ACHIEVEMENTS = [
  { id: 'dummy', cat: '기타', name: '허수아비 학살자', desc: '마을 허수아비(체력 100억)를 쓰러뜨렸다', goal: 1, v: s => (s.dummyKills ? 1 : 0), hidden: true, reward: { items: { dummyToken: 1 } } },
  { id: 'endless1', cat: '진행', name: '무한의 첫걸음', desc: '무한의 지역 브론즈 (101층)', goal: 1, v: s => (s.endless && s.endless.best >= 101 ? 1 : 0), reward: { gold: 1000000 } },
  { id: 'endless3', cat: '진행', name: '황금의 도전자', desc: '무한의 지역 골드 (121층)', goal: 1, v: s => (s.endless && s.endless.best >= 121 ? 1 : 0), reward: { items: { divine: 1 } } },
  { id: 'endless8', cat: '진행', name: '전설', desc: '무한의 지역 전설 (251층)', goal: 1, v: s => (s.endless && s.endless.best >= 251 ? 1 : 0), hidden: true, reward: { items: { secret: 3 } } },
  // 진행
  { id: 'st10',  cat: '진행', name: '첫걸음',        desc: '10스테이지 클리어',  goal: 10,  v: s => s.maxStage - 1, reward: { gold: 2000 } },
  { id: 'st20',  cat: '진행', name: '모험가',        desc: '20스테이지 클리어',  goal: 20,  v: s => s.maxStage - 1, reward: { gold: 15000 } },
  { id: 'st40',  cat: '진행', name: '베테랑',        desc: '40스테이지 클리어',  goal: 40,  v: s => s.maxStage - 1, reward: { gold: 200000, items: { protect: 3 } } },
  { id: 'st60',  cat: '진행', name: '영웅의 길',     desc: '60스테이지 클리어',  goal: 60,  v: s => s.maxStage - 1, reward: { gold: 2000000, items: { shard: 10 } } },
  { id: 'end',   cat: '진행', name: '세계의 끝',     desc: '80스테이지 지역 보스 처치', goal: 1, v: s => (s.ending ? 1 : 0), reward: { gold: 20000000, items: { shard: 30 } } },
  { id: 'st90',  cat: '진행', name: '신들의 정원',   desc: '90스테이지 클리어',  goal: 90,  v: s => s.maxStage - 1, reward: { items: { divine: 2 } } },
  { id: 'true',  cat: '진행', name: '신의 옥좌',     get desc() { return `100스테이지 ${boss100Name()} 처치`; }, goal: 1, v: s => (s.trueEnding ? 1 : 0), reward: { items: { divine: 5 } } },
  { id: 'st120', cat: '진행', name: '끝없는 길',     desc: '무한의 지역 120층 도달', goal: 120, v: s => Math.max(s.endless ? s.endless.best : 0, s.maxStage - 1), hidden: true, reward: { items: { divine: 5 } } },
  // 성장
  { id: 'lv10',  cat: '성장', name: '견습 용사',     desc: '레벨 10',  goal: 10,  v: s => s.lv, reward: { gold: 3000 } },
  { id: 'lv25',  cat: '성장', name: '숙련 용사',     desc: '레벨 25',  goal: 25,  v: s => s.lv, reward: { gold: 50000 } },
  { id: 'lv50',  cat: '성장', name: '정예 용사',     desc: '레벨 50',  goal: 50,  v: s => s.lv, reward: { gold: 1000000, items: { protect: 5 } } },
  { id: 'lv100', cat: '성장', name: '전설의 용사',   desc: '레벨 100 (최대)', goal: 100, v: s => s.lv, reward: { items: { divine: 3 } } },
  { id: 'enh10', cat: '성장', name: '대장장이의 친구', desc: '장비 +10 강화', goal: 10, v: s => s.bestEnh, reward: { items: { protect: 3 } } },
  { id: 'enh15', cat: '성장', name: '한계 돌파',     desc: '장비 +15 강화 (최대)', goal: 15, v: s => s.bestEnh, reward: { items: { protect: 10 } } },
  // 수집
  { id: 'r2',    cat: '수집', name: '반짝이는 것',   desc: '희귀 장비 얻기', goal: 2, v: s => s.stat.bestR, reward: { gold: 500 } },
  { id: 'r3',    cat: '수집', name: '영웅의 장비',   desc: '영웅 장비 얻기', goal: 3, v: s => s.stat.bestR, reward: { gold: 5000 } },
  { id: 'r4',    cat: '수집', name: '전설을 손에',   desc: '전설 장비 얻기', goal: 4, v: s => s.stat.bestR, reward: { gold: 50000 } },
  { id: 'r5',    cat: '수집', name: '무지개 너머',   desc: '신화 장비 얻기', goal: 5, v: s => s.stat.bestR, reward: { items: { shard: 10 } } },
  { id: 'r6',    cat: '수집', name: '초월자',        desc: '초월 장비 얻기', goal: 6, v: s => s.stat.bestR, hidden: true, reward: { items: { divine: 5 } } },
  { id: 'awk',   cat: '수집', name: '각성',          desc: '성광석 장비 만들기', goal: 8, v: s => s.stat.bestT, reward: { items: { shard: 10 } } },
  { id: 'god1',  cat: '수집', name: '신의 손길',     desc: '신의 장비 만들기', goal: 9, v: s => s.stat.bestT, hidden: true, reward: { items: { divine: 3 } } },
  { id: 'god5',  cat: '수집', name: '대천사',        desc: '신의 장비 5부위 동시 장착', goal: 5, v: s => ['weapon', 'helmet', 'armor', 'gloves', 'boots'].filter(k => s.eq[k] && s.eq[k].tier === 9).length, hidden: true, reward: { gold: 100000000 } },
  { id: 'secret', cat: '수집', name: '태초의 비밀',  desc: '비밀의 물질 발견', goal: 1, v: s => (s.secretSeen ? 1 : 0), hidden: true, reward: { gems: 50, items: { divine: 1 } } },
  { id: 'evo1',  cat: '성장', name: '각성의 시작',   desc: '스킬 하나 각성', goal: 1, v: s => Object.values(s.skillLv || {}).filter(x => x >= 1).length, reward: { items: { awk1: 1 } } },
  { id: 'evo8',  cat: '성장', name: '완전 각성',     desc: '모든 스킬 2차 각성', goal: 4, v: s => Object.values(s.skillLv || {}).filter(x => x >= 2).length, hidden: true, reward: { items: { divine: 3 } } },
  { id: 'mimic', cat: '전투', name: '속지 않아!',    desc: '미믹 처치', goal: 1, v: s => s.stat.mimic || 0, reward: { gold: 20000 } },
  { id: 'paladin', cat: '기타', name: '성기사의 맹세', desc: '마왕성에 갇힌 성기사 구출', goal: 1, v: s => (s.paladinFreed ? 1 : 0), reward: { gold: 500000 } },
  { id: 'tower10', cat: '기타', name: '탑 오르기',    desc: '차원의 탑 10층 도달', goal: 10, v: s => (s.tower ? s.tower.best : 0), reward: { items: { awk1: 1 } } },
  { id: 'tower20', cat: '기타', name: '차원 정복자',  desc: '차원의 탑 20층 정복', goal: 20, v: s => (s.tower ? s.tower.best : 0), hidden: true, reward: { items: { awk2: 1 } } },
  { id: 'syn50', cat: '수집', name: '합성 장인',     desc: '합성 50번', goal: 50, v: s => s.synths, reward: { items: { anvil: 1 } } },
  // 전투
  { id: 'k100',  cat: '전투', name: '사냥꾼',        desc: '몬스터 100마리 처치',   goal: 100,   v: s => s.kills, reward: { gold: 1000 } },
  { id: 'k1000', cat: '전투', name: '학살자',        desc: '몬스터 1000마리 처치',  goal: 1000,  v: s => s.kills, reward: { gold: 100000 } },
  { id: 'k10000', cat: '전투', name: '전장의 지배자', desc: '몬스터 10000마리 처치', goal: 10000, v: s => s.kills, reward: { items: { divine: 2 } } },
  { id: 'boss10', cat: '전투', name: '보스 사냥꾼',  desc: '보스 10마리 처치', goal: 10, v: s => s.stat.boss, reward: { gold: 30000 } },
  { id: 'boss50', cat: '전투', name: '보스 학살자',  desc: '보스 50마리 처치', goal: 50, v: s => s.stat.boss, reward: { items: { shard: 20 } } },
  { id: 'crit1000', cat: '전투', name: '급소 찌르기', desc: '치명타 1000번', goal: 1000, v: s => s.stat.crits, reward: { gold: 200000 } },
  { id: 'ult1',  cat: '전투', name: '빛의 힘',       desc: '필살기 처음 쓰기', goal: 1, v: s => s.stat.ults, reward: { items: { shard: 5 } } },
  { id: 'ult50', cat: '전투', name: '빛의 화신',     desc: '필살기 50번', goal: 50, v: s => s.stat.ults, reward: { items: { divine: 1 } } },
  { id: 'dodge', cat: '전투', name: '날렵한 몸놀림', desc: '회피 300번', goal: 300, v: s => s.stat.dodges, reward: { gold: 20000 } },
  // 기타
  { id: 'rich',  cat: '기타', name: '부자',          desc: '골드 100만 모으기', goal: 1000000, v: s => s.gold, reward: { items: { protect: 3 } } },
  { id: 'rich2', cat: '기타', name: '재벌',          desc: '골드 10억 모으기', goal: 1e9, v: s => s.gold, reward: { items: { divine: 1 } } },
  { id: 'pot',   cat: '기타', name: '물약 애호가',   desc: '물약 100번 마시기', goal: 100, v: s => s.stat.potions, reward: { items: { potion: 10 } } },
  { id: 'rescue', cat: '기타', name: '구출 작전',    desc: '마법부여사 구출', goal: 1, v: s => (s.enchanterFreed ? 1 : 0), reward: { items: { mana: 5 } } },
  { id: 'coop',  cat: '기타', name: '함께라면',      desc: '멀티에서 친구와 몬스터 처치', goal: 1, v: s => s.stat.coop, reward: { gold: 10000 } },
];
const ACH_CATS = ['진행', '성장', '수집', '전투', '기타'];

// ---------- 업데이트 내역 ----------
// v0.19: 엔딩 크레딧 ({이름}은 플레이어 캐릭터 이름으로 바뀌어요)
const CREDITS = [
  ['픽셀 RPG', ['빛을 모으는 모험']],
  ['기획 · 제작', ['개발자']],
  ['플레이 테스트', ['친구들', '동생']],
  ['개발 도움', ['Claude']],
  ['주인공', ['{이름}']],
  ['그리고', ['끝까지 함께해 준 당신']],
  ['', ['THANK YOU FOR PLAYING']],
];
const CHANGELOG = [
  { v: 'v0.52.1', items: [
    '🌐 영어판을 1~100스테이지와 모든 모드에서 직접 돌려 보며 잘못된 번역을 고쳤어요 ("Divine 옥좌 100" 같은 것들)',
    '🐛 소지품에서 다 쓴 버프 물약이 "보유 undefined개"로 보이던 버그를 고쳤어요',
  ], en: ['🌐 Fixed many wrong or half-translated texts after playing through stages 1-100 and every mode in English.', '🐛 Fixed used-up buff potions showing "undefined" in the inventory.'] },
  { v: 'v0.52', items: [
    '🎨 <b>외형 꾸미기</b>가 훨씬 자세해졌어요! 머리 모양 16가지, 눈·눈썹·입·안경·수염·귀·얼굴 장식, 윗옷 무늬·소매·아래옷·목 장식까지',
    '🌈 색을 마음대로 고를 수 있어요. 머리끝 색이나 양쪽 눈 색을 다르게 할 수도 있어요',
    '👕 <b>장비 숨기기</b>: 투구·갑옷·장갑을 안 보이게 해서 내가 고른 옷을 입고 싸울 수 있어요 (능력치는 그대로)',
    '🎲 랜덤 버튼과 코디 저장 3칸. 설정 → 외형 바꾸기에서 언제든 바꿔요',
  ], en: ['🎨 Much deeper <b>character customization</b>: 16 hairstyles, eyes, brows, mouths, glasses, beards, ears, face details, tops, sleeves, bottoms and neckwear.', '🌈 Pick any color you like, add colored hair tips or give each eye its own color.', '👕 <b>Hide gear</b> to fight in your own outfit. Stats stay the same.', '🎲 Randomize, and save up to 3 looks. Settings → Change look.'] },
  { v: 'v0.51', items: [
    '🌐 <b>영어 버전</b>이 생겼어요! 첫 화면의 🌐 버튼이나 설정에서 언제든 바꿀 수 있어요',
  ], en: ['🌐 The game is now available in <b>English</b>! Switch languages from the title screen or in Settings.', 'Older update notes are only in Korean.'] },
  { v: 'v0.50', items: [
    '🖥️ <b>PC용 실행 파일</b>이 생겼어요. 설치 없이 더블클릭으로 켜고, 인터넷이 없어도 할 수 있어요',
    'PC 버전은 세이브를 파일로도 남겨요. 웹에서 하던 캐릭터는 설정의 <b>세이브 코드 보기</b>로 옮길 수 있어요',
  ] },
  { v: 'v0.49.2', items: [
    '🐛 자동 사냥이 갇힌 마을 사람을 그냥 지나치던 문제를 고쳤어요. 이제 몬스터를 다 잡으면 먼저 구하러 가요',
    '🐛 마법부여사와 성기사를 한 번 놓치면 그 스테이지로 다시 가야만 했어요. 이제 구할 때까지 다음 스테이지에도 나와요',
    '🐛 멀티: 친구가 보물방·험한 길·보스 러시에 있을 때 같은 스테이지 사람과 몬스터가 섞일 수 있던 문제를 고쳤어요',
  ] },
  { v: 'v0.49.1', items: [
    '💰 <b>보물방이 귀해졌어요</b>: 한 번 들어가면 8스테이지를 더 깨야 다시 나와요. 오래 못 만나면 꼭 나오고, 보물방 퀘스트 중엔 더 잘 나와요. 떠돌이 상인도 조금 드물어졌어요',
    '🐛 차원의 탑 도중에 타이틀로 나가 다른 캐릭터를 고르면 장비와 스테이지가 섞이던 버그를 고쳤어요',
    '🐛 각성 시련 도중에 게임이 꺼지면 각성석이 사라지던 버그를 고쳤어요 (다시 들어오면 돌려받아요)',
    '💾 5분마다 예비 저장을 만들어요. 저장이 깨져도 캐릭터를 되살릴 수 있어요',
    '50스테이지 보스의 공격력을 낮췄어요. 가까이서 싸우는 무기만 유독 힘들었어요',
    '보스에게 쓰러지면 지금 뭘 키우면 좋을지 알려 줘요',
  ] },
  { v: 'v0.49', items: [
    '📜 <b>마을 사람들의 부탁 (퀘스트 32개)</b>: 머리 위에 노란 느낌표가 뜨면 말을 걸어 보세요. 상인·대장장이·마법부여사·훈련 교관·박물관장·성기사·비전술사·차원술사가 저마다 이야기를 들려줘요',
    '💗 한 사람을 네 번 도와주면 <b>인연 완성</b>! 공격력·체력·골드가 영구히 올라요',
    '📋 <b>오늘의 의뢰</b>: 매일 새 의뢰 세 개. 마을 게시판이나 가방의 의뢰 탭에서 보고, 보상은 어디서든 받을 수 있어요. 셋 다 끝내면 보너스!',
    '진행 중인 퀘스트는 화면 위에 한 줄로 보여요 (의뢰 탭에서 끌 수 있어요)',
  ] },
  { v: 'v0.48', items: [
    '🛒 <b>떠돌이 상인</b>: 긴 맵을 걷다 보면 만날 수 있어요. 마을보다 30~40% 싸게 팔고, 따뜻한 차는 공짜 (체력 40% 회복)',
    '💰 <b>보물방</b>: 맵 어딘가에 숨은 금빛 문으로 들어가 24초 동안 금화와 상자를 챙겨요. 싹쓸이하면 보너스! 미믹은 조심하세요',
    '🔥 <b>갈림길</b>: 스테이지를 깨면 가끔 붉은 포탈이 하나 더 열려요. 적은 강하지만 골드와 장비가 두 배, 돌파하면 희귀 이상 장비도 나와요 (6스테이지부터)',
    '🗺️ 오른쪽 위 지도에 상인(보라)과 보물방(하늘색) 위치가 보여요 · 앞에 서서 E키나 대화 버튼을 누르세요',
  ] },
  { v: 'v0.47', items: [
    '🔨 <b>동료를 구하고 마을에 돌아오면 건물이 고쳐지는 장면</b>이 나와요. 마을 사람들이 망치를 들고 뚝딱뚝딱! (아무 키나 화면을 누르면 넘어가요)',
    '🌀 차원술사가 오면 봉인이 풀리면서 차원의 문이 열려요',
    '👑 <b>보스마다 등장하는 모습이 달라요</b>: 하늘에서 떨어지고, 땅에서 솟고, 얼음을 깨고, 차원문으로 나와요. 이름과 별명도 소개해요 (처음 만날 때는 조금 길게)',
    '💥 <b>쓰러지는 모습도 보스마다 달라요</b>: 산산조각, 재가 되어 타오르기, 모래로 무너지기, 빛으로 흩어지기… 킹 슬라임은 새끼 슬라임으로 갈라져요',
  ] },
  { v: 'v0.46', items: [
    '🕹️ <b>휴대폰 조작이 편해졌어요</b>: 화면 왼쪽을 누르고 밀면 움직이는 스틱. 끝까지 밀면 달리고, 아래로 밀면 발판에서 내려가요 (설정에서 예전 ◀ ▶ 버튼으로 바꿀 수 있어요)',
    '📱 <b>세로로 들고도 할 수 있어요</b>: 위에는 게임, 아래에는 버튼. 가로로 돌리면 더 크게 보여요',
    '작은 휴대폰에서 버튼끼리 겹치던 문제 해결 · 자주 안 쓰는 버튼은 ⋯ 안으로 · 가방에서 장착 버튼이 늘 보여요',
    '🔍 컴퓨터에서 브라우저를 확대·축소해도 스킬 줄이 잘리지 않고 버튼 크기가 화면에 맞춰져요',
    '🛡️ <b>각성 시련의 수호자 12명을 전부 새로 그렸어요</b>: 검투사, 여우 가면 무사, 낫을 든 망령, 숲의 정령…',
    '🏅 무한의 지역 <b>랭크 문장 8종</b>을 새로 그렸어요. 이름 옆과 스테이지 선택 화면에 보여요 · 증강 등급 메달 추가',
  ] },
  { v: 'v0.45', items: [
    '👑 <b>보스를 전부 새로 그렸어요</b>: 보스마다 갑옷·무기·날개까지 촘촘하게. 공격하기 전엔 무기를 치켜들고, 화나면 모습이 변해요 (차원의 탑·보스 러시 보스 포함)',
    '⚔️ <b>단검·도끼·창·활·지팡이도 새 그림</b>: 재질 11종마다 모양이 다르고, 좋은 재질은 빛나고 불타요',
    '💎 <b>마력석·각성석·물약 등 재료와 상점 아이콘</b>을 전부 새로 그렸어요',
    '✨ 떨어진 아이템 빛기둥이 새로워졌어요. 등급이 높을수록 높고 화려해요',
    '🏚️ <b>구출 전 마을은 폐허예요</b>: 동료를 구할 때마다 건물이 고쳐지고 마을 사람이 돌아와요. 차원의 문도 차원술사가 올 때까지 봉인돼 있어요',
    '🗺️ 스테이지마다 맵 길이가 달라요 (짧은 샛길 ~ 긴 원정길)',
    '땅 위 장식이 서로 겹쳐 놓이던 버그를 고쳤어요',
  ] },
  { v: 'v0.44', items: [
    '🌋 <b>지역 21곳의 맵을 전부 새로 만들었어요</b>: 숲은 큰 나무를 오르고, 사막은 모래 늪에 빠지고, 설원은 미끄럽고, 심해는 물속처럼 떠다녀요. 배경 풍경도 지역마다 달라요',
    '<b>환경 이벤트</b>: 화산이 진짜로 폭발하고, 동굴은 무너지고, 눈보라·모래 폭풍·별똥별·뇌우가 찾아와요. 열매나 별처럼 주우면 좋은 것도 있어요',
    '새 장치: 승강기, 상승 기류, 순간이동 발판(↓), 깜빡이는 발판, 흔들리는 칼날, 줄다리. <b>상자 자리는 들어갈 때마다 바뀌어요</b>',
    '🎵 <b>배경음악을 전부 새로 썼어요</b>: 지역마다 다른 곡, 보스는 그 지역 멜로디의 격한 변주, 최종 보스는 마지막 결투용 긴 곡. 설정에서 옛날 음악으로 바꿀 수 있어요',
    '🛠️ <b>화면을 새로 디자인했어요</b>: 게임 화면이 커지고 스킬에 그림이 생겼어요. 휴대폰은 화면을 꽉 채우고 공격 버튼 둘레에 스킬이 모여요',
    '인챈트가 눈에 보여요: 불타는 칼날, 서리 결정, 전류, 독. 걸린 몬스터도 불타고 얼어붙어요. 마을 하늘은 맑고 파랗게',
  ] },
  { v: 'v0.43', items: [
    '👾 <b>일반 몬스터 64종이 전부 다른 모습이 됐어요</b>: 개구리 슬라임, 잠수부 해골, 게 골렘, 사자 수호자… 색만 바꾼 몬스터는 이제 없어요',
    '몬스터마다 <b>자기 기술</b>이 생겼어요: 땅속 습격, 방패 막기(뒤에서 때리세요), 혀로 끌어당기기, 동료 치유, 분열, 폭발 등. 머리 위에 느낌표가 뜨면 조심! 때리면 끊을 수 있어요',
    '🔥 <b>보스마다 고유 기술이 생겼어요</b>: 튕기는 눈덩이, 독이 차오르는 바닥, 회전하는 시곗바늘, 닫히는 벽, 별자리 광선 등. 초록 화살표가 뜨는 곳이 안전해요',
    '🗺️ <b>스테이지를 새로 그렸어요</b>: 상자·점프대·발판·가시·포탈·보스방, 지역마다 다른 장식',
    '도감에서 만난 몬스터에 마우스를 올리면 어떤 기술을 쓰는지 볼 수 있어요. 옛날 그림은 설정의 레트로 그래픽 팩에 그대로 있어요 (기술은 똑같이 나와요)',
  ] },
  { v: 'v0.42.1', items: [
    '♾️ <b>무한 무기 초필살기 연출을 새로 만들었어요</b>: 세상이 우주로 바뀌고, 무기 군단이 공간을 베고, 블랙홀을 뚫고 거대한 무기가 떨어져요 (위력은 그대로)',
    '무한 무기는 평타 궤적이 세 겹이 되고, 추가 낙뢰 대신 별빛을 두른 내 무기가 하늘에서 떨어져요',
    '마을 <b>허수아비</b>도 새 그림이 됐어요. 맞으면 휘청거려요',
  ] },
  { v: 'v0.42', items: [
    '🛡️ <b>갑옷 10세트를 새로 그렸어요</b>: 캐릭터가 더 촘촘한 도트가 됐어요. 투구·갑옷·장갑·신발을 섞어 입어도 부위마다 그대로 보여요 (가방 아이콘도 새로)',
    '망토는 휘날리고 날개는 펄럭여요. 걷는 동작이 부드러워지고 머리 모양·성별도 새 그림이에요',
    '⚔️ <b>검에서 진짜 이펙트가 나와요</b>: 용의 불꽃, 오리하르콘 번개, 수정과 별이 도는 효과 등',
    '✨ <b>스킬·필살기 이펙트를 전부 새로 만들었어요</b> (여섯 직업 모두 · 위력은 그대로)',
    '🏘️ <b>마을을 새로 지었어요</b>: 건물마다 모양이 다르고, 굴뚝 연기·화로 불꽃·가로등 불빛이 움직여요. NPC도 새 모습이에요',
    '옛날 그래픽은 설정 → 그래픽 팩 → <b>레트로</b>에서 그대로 볼 수 있어요',
  ] },
  { v: 'v0.41', items: [
    '⚔️ <b>검 11자루를 전부 새로 그렸어요</b>: 덩굴 목검부터 용의 이빨검, 대천사의 검, 우주를 가둔 검까지 재질마다 모양이 달라요 (손에 든 모습·가방·바닥 아이템 모두)',
    '무한의 검은 +30 · +35 · +40에서 색이 바뀌어요',
    '🎨 <b>그래픽 팩</b>: 옛날 느낌이 그리우면 설정에서 <b>레트로</b>로 바꿀 수 있어요 (검·배경, 언제든 전환)',
    '자동 사냥이 발판 사이에서 멈출 수 있던 문제를 고쳤어요',
  ] },
  { v: 'v0.40', items: [
    '🎨 <b>배경을 새로 그렸어요</b>: 부드러운 하늘, 흘러가는 구름, 층층이 움직이는 언덕, 풀과 돌이 있는 땅 (모든 지역)',
    '🤖 <b>자동 사냥이 똑똑해졌어요</b>: 계단·점프대·높은 발판 위 몬스터까지 스스로 올라가서 잡아요. 한곳에서 멈추던 문제를 고쳤어요',
    '🔥 <b>도전 의지</b>: 같은 보스에게 질 때마다 공격력 +8%, 받는 피해 -6% (최대 5단계, 노말 보스)',
    '몬스터가 3마리 이하로 남았는데 안 보이면 <b>방향을 화살표로</b> 알려줘요',
    '높은 발판 위 박쥐가 화면 밖에 떠서 잡을 수 없던 문제를 고쳤어요',
    '점프로 올라갈 수 없던 긴 2층 발판을 올라갈 수 있는 높이로 낮췄어요',
    '쓰러졌을 때 글자가 겹쳐 보이던 문제, 보스 체력 숫자가 버튼에 가리던 문제를 고쳤어요',
    '폰: 타이틀과 캐릭터 만들기에서 조작 버튼이 화면을 가리지 않아요. 키보드 안내 대신 버튼 이름으로 알려줘요',
  ] },
  { v: 'v0.39.1', items: [
    '⭐ <b>평가하기</b> 추가: 5스테이지 보스를 잡고 마을에 오면 한 번 물어봐요. 설정 창에서 언제든 다시 남길 수 있어요',
    '인스타그램·카카오톡 앱 안에서 열면 크롬·사파리로 여는 방법을 안내해요 (세이브가 따로 저장되기 때문이에요)',
    '튜토리얼 안내 글자가 겹쳐 보이던 문제를 고쳤어요',
  ] },
  { v: 'v0.39', items: [
    '🎄 <b>크리스마스 이벤트</b> (12월 25일까지!): 5스테이지 보스를 잡으면 마을에 나타난 <b>산타</b>가 클래스 전용 크리스마스 무기를 선물해요! 캐릭터당 1개 · 그 시기엔 싹 밀어버리는 위력이에요 · 마을엔 눈이 내려요 ⛄',
    'GitHub 출시 기념 — 친구들과 함께 즐겨요! 🎁',
    '🎁 <b>쿠폰 코드</b> 추가: 설정 창(⚙)에서 이벤트·광고 코드를 입력하면 보상을 받아요 (코드당 1회) — 곧 공개될 코드를 기대해주세요!',
    '쉬운 시작 (온보딩 1): 처음엔 기능이 너무 많아 어렵다는 의견을 반영했어요. 새 캐릭터는 시작 마을에 <b>상인</b>만 있어요',
    '핵심 NPC는 초반 스테이지에 갇혀 있어요 — 구출하면 마을로 와서 그 기능이 열려요: 대장장이(강화·합성·각성) 2스테이지 · 훈련 교관(클래스 변경) 4스테이지 · 박물관장(도감) 6스테이지',
    '대장장이를 구출하기 전에는 강화·합성·각성 탭이 숨겨져, 한 번에 하나씩 익힐 수 있어요 (놓쳐도 다음 스테이지에 다시 갇혀 나와요)',
    '이미 플레이 중인 세이브는 모든 NPC가 그대로 열려 있어요 (영향 없음)',
    '쉬운 시작 (온보딩 2): 화면 아래에 <b>다음 목표</b>가 한 줄로 떠서, 뭘 해야 할지 바로 알 수 있어요 (온보딩이 끝나면 사라져요)',
    '대장장이를 구출한 뒤 <b>첫 강화는 무료 + 반드시 성공</b> — 강화가 뭔지 직접 해보며 익힐 수 있어요',
    '처음 장비를 주우면 <b>인벤토리 안내</b>가 떠요 — 가방에서 장비 <b>장착</b>, 필요 없는 건 <b>일괄 판매</b>하는 법을 알려줘요',
    '물약이 회복인 걸 바로 알 수 있게 — <b>Q 버튼 이름을 "회복 물약"</b>으로 바꿨어요 · 체력이 낮아지면 "Q로 회복하세요" 안내도 처음 1회 떠요',
    '캐릭터 외형에 <b>성별</b> 추가 — 캐릭터 만들기·외형 변경에서 남성/여성을 고를 수 있어요 (여성은 치마 차림 · 멀티에서도 그대로 보여요)',
    '<b>상인</b>이 미소녀로! 전용 그림의 상인 캐릭터가 마을을 지켜요 (NPC별 성별·전용 그림 지원)',
    '세이브 안전장치: 세이브는 이 브라우저에만 저장돼요. 타이틀 화면에 안내와 함께 캐릭터별 <b>💾 백업</b> 버튼을 눈에 띄게 — 코드를 복사해두면 업데이트·기기 변경에도 복구할 수 있어요',
  ] },
  { v: 'v0.38.5', items: [
    '3차 각성 "극의" 대개편 — 2차와 확실히 다르게! 스킬 칸마다 공허(보랏빛) 고유 효과가 추가돼요:',
    '· 1번(강타류): 시전 후 하늘에서 공허 기둥 3개가 내리꽂혀요 (추가 광역 피해·기절)',
    '· 2번(검기/투사체류): 지나간 자리에 공허 균열 장판이 남아 2.4초간 지속 피해',
    '· 3번(회전/연사류): 강력한 흡입으로 보스까지 끌어당기고 공허 오라를 둘러요',
    '· 4번(치유류): 공허 노바로 치유와 동시에 주변 적을 날려버려요',
    '시전할 때 보랏빛 공허 파동 연출 + 스킬 버튼도 3차 전용 보랏빛으로 표시',
  ] },
  { v: 'v0.38.3', items: [
    '치명 버그 수정: 무한의 수호자(무한 50층 보스)·보스러시 히든 보스가 공격을 시작하면 게임이 멈추던 문제 (잘못된 보스 패턴) 해결',
    '보스러시 히든 보스 등장 때 캐릭터·보스가 공중에서 떨어지던 문제 수정',
    '3차 각성 조건 수정: "일반 130스테이지"(도달 불가)가 아니라 "무한의 지역 130층 도달 + 레벨 200"으로 바로잡음',
    '마법사 구체(유도) 때문에 상자가 안 열리던 문제 수정: 활·지팡이도 옆 상자를 공격으로 열 수 있고, 유도 구체는 상자에 막히지 않아요',
    '개발자 모드: 보낸 우편 회수 + 실수로 뿌린 ∞ 개발자 무기를 받은 사람 세이브에서도 회수 (제작한 무한 무기는 보존)',
  ] },
  { v: 'v0.38', items: [
    '서버 세이브 백업: 서버로 접속해 플레이하면 세이브가 이름 기준으로 서버에도 자동 백업돼요 · 다른 기기·주소에서 접속해도 시작 화면 "☁ 서버 백업 불러오기"에서 이름으로 세이브를 되찾을 수 있어요 (세이브가 사라지는 문제 해결)',
    '3차 각성 추가: 1·2차처럼 각성 시련으로 진화하는 마지막 단계 · "최고급 각성석 3개 + 신의 형상 조각 + 태초의 숨결"과 입장료가 필요하고, 레벨 200·최고 130스테이지 클리어가 조건 · 모든 직업 4스킬에 3차 각성 추가 (뇌신 강타, 무극 검기, 대륙 붕괴, 천룡 투창, 종말의 뇌우 등)',
    '레벨 제한 100 → 200으로 상향',
  ] },
  { v: 'v0.37', items: [
    '패시브 스킬 진화: Lv.5 패시브를 "최고급 각성석"으로 진화시켜요 — 소파동→파동, 출혈→대출혈, 연쇄 번개→폭풍 연쇄, 분신 베기→그림자 군단 등 이름·수치·이펙트가 강해져요 (비전술사에서)',
    '초월·무한 등급 무기 고유 스킬: 초월 등급 무기를 끼면 공격할 때 확률로 "낙뢰"가, 무한 무기는 더 강력한 "공허 낙뢰"가 적을 내리쳐요 (여러 명 타격·기절)',
    '"최고급 각성석" 추가: 무한의 지역 130층부터 몹·보스가, 무한의 수호자가 떨어뜨려요 · 패시브 진화에 써요 (개발자 모드 "무한·최종 재료"에도 포함)',
  ] },
  { v: 'v0.36', items: [
    '무한의 지역 50층마다 "무한의 수호자" 등장 (150·200·250층...) — 호위 몹과 함께 나오는 강력한 보스 · 처치 시 신성석·심연의 핵·무한의 정수·결정·젬 등 보상이 쏟아져요',
    '일반 사냥터에 가끔 "미니보스" 출현 — 덩치 크고 튼튼한 강화 몹(오렌지 아우라) · 처치하면 골드·고등급 장비·재료 듬뿍',
    '보스 러시 비밀 스테이지: 진엔딩(100층 신 처치)을 본 뒤 보스 20마리를 완주하면 히든 보스 "태초의 공허"가 등장 — 정복 시 태초의 숨결·신의 형상 조각·심연의 핵·젬 대량 보상 (완주 보상은 먼저 지급돼서 히든보스에 져도 완주는 인정)',
  ] },
  { v: 'v0.35', items: [
    '개발자 모드 "골드·소모품"에 재료 지급 버튼 정리: 기본 재료 / 상위 재료 / 무한·최종 재료 / 전체 재료 +50 — 새로 추가된 재료(심연석·심연의 핵·무한의 정수·차원의 인장·신의 형상 조각·태초의 숨결·결정·스탯 재료)까지 전부 받을 수 있어요',
    '멀티: 상대의 무기 이펙트가 보여요 — 등급·강화 글로우, 인챈트 입자, 무한 무기 위성 아우라, 모든 무기의 공격 궤적',
    '멀티: 상대가 스킬을 쓰면 스킬 이름·확산 링·색 입자가 보여요',
  ] },
  { v: 'v0.34', items: [
    '무한의 무기 외형 진화: +25 → +30 → +35 → +40, 5강마다 ∞ 문양이 늘고 색이 점점 화려해져요 (분홍 → 청록 에너지 → 새하얀 핵)',
    '무한의 무기를 끼면 전투 중 영웅 주위를 도는 위성 오브 + 아우라 링 · 강화 단계가 높을수록 오브가 많아지고 꼬리 입자가 생겨요',
    '신의 장비 제작 연출: 금빛 섬광과 함께 장비가 빛나며 등장',
    '무한의 무기 제작 연출: 신의 무기가 떨리다 "콰아앙!" 충격파와 함께 무한의 무기로 — 중요한 순간을 웅장하게',
  ] },
  { v: 'v0.33', items: [
    '보스 러시 체력 수정: 각 보스가 원래 스테이지 체력 기준으로 (킹슬라임은 5스테이지급, 마왕은 40스테이지급) · 뒤로 갈수록 강화 배수 증가',
    '보스 러시 단계별 보상: 보스 하나 잡을 때마다 골드·결정·조각 · 5마리마다 신성석+각성석 · 10마리부터 고급각성석도',
    '보스 러시 완주 보상 대폭 상향: 고급각성석 2·신성석 +5·태초의 숨결 1·젬 50 (첫 클리어 젬 150·심연의 핵 3·태초의 숨결 +1)',
    '상위 등급 장비 판매가 대폭 상향 (각성 ×3, 신성 ×12, 무한 ×60)',
    '하드 모드 보상 상향: 골드 ×1.8, 경험치 ×1.5, 재료 ×2.0',
    '무한의 지역 보상 대폭 상향: 골드 ×2+층당 8% · 높은 층에서 신성석·심연의 핵·결정 보너스 드롭 · 30층+ 각성 등급 장비 드롭',
    '무한의 지역 클리어 시 다음 티어까지 남은 층수 표시',
    '무한 모드 티어별 강화 골드 절감 (골드 8%~전설 40% 할인)',
    '젬 상점: 각성석 35젬·하루 3개, 고급각성석 80젬·하루 2개로 조정',
    '소지품 판매: 아이템 상세 창에서 재료를 골드로 판매 가능',
    '각성탭 재료 표시 가로 레이아웃으로 개선',
  ] },
  { v: 'v0.32', items: ['스테이지 다시하기: 싸우는 중 아래 "↻ 다시하기" 버튼으로 지금 스테이지를 처음부터 (보스방이면 보스부터 바로)', '쓰러지면 바로 마을로 가지 않고 "보스 다시 도전 / 다시하기" (Enter) 또는 "마을로"를 골라요 · 보스방에서 쓰러지면 필드를 다시 깰 필요 없이 보스부터 · 자동 사냥 중에는 예전처럼 마을에서 쉬었다가 다시 출발', '보스 러시 해금 90스테이지로 하향 (90스테이지 보스를 잡으면 열려요)'] },
  { v: 'v0.31', items: ['직업마다 다른 스킬: 1~4번 스킬의 이름·효과·그림·각성이 직업마다 달라요 (도적 암습·비수 투척·칼날 폭풍·연막 / 전사 대지 강타·도끼 던지기·광폭 회전·전투 함성 / 창병 일섬 찌르기·투창·창 회오리·방진 / 궁수 넉백 사격·관통 화살·연사·응급 처치 / 마법사 화염 폭발·얼음 창·번개 폭풍·마나 보호막 · 검사는 그대로)', '클래스를 바꾸면 스킬 각성이 초기화되고, 각성에 쓴 각성석·고급 각성석을 모두 돌려받아요 (변경 창에서 미리 보여요)', '마법사: 신의·무한 지팡이는 기본 공격이 적을 따라가는 유도탄 3발', '무한 무기 전용 초필살기: 시간이 멈추고 ∞ 문양이 열린 뒤 화면을 12번 가르고 공허가 터져요 (신성 필살기의 약 1.5배 · 기절 · 받는 피해 +30%) · 무한의 검 "무한 붕괴참", 지팡이 "빅뱅" 등', '무한 무기 + 신의 갑옷·투구: 날개가 더 크고 보랏빛으로, 헤일로는 빙글 도는 ∞ · 비행 스태미나 소모 감소 · 헤일로 부활 체력 70% + 주변 폭발', '하드 모드 재화 "심연석" (일반 몬스터 2.5%, 보스 3~6개) + 마법부여사 "심연 각인": 장비마다 최대 10번 · 무기 공격력 +5%씩, 방어구 체력 +4%·받는 피해 -0.6%씩 · 인챈트와 따로 겹쳐요', '보스 러시 (스테이지 선택 창에): 본편 보스 20마리 연속 · 모두 100스테이지 이상으로 강해져요 · 잡은 수만큼 강화 결정·성광 조각·신성석 · 완주하면 고급 각성석·신성석·젬 (첫 완주 젬 150 + 심연의 핵 2)'] },
  { v: 'v0.30', items: ['버그 수정: 태초의 숨결을 처음 주우면 2개가 되던 문제 (도전과제 보상이 태초의 숨결이었어요 → 젬 50 + 신성석 1로 바뀜)', '버그 수정: 같은 스테이지에 들어가면 상자 위치·종류가 매번 똑같던 문제 → 상자가 나올지와 종류가 매번 랜덤', '버그 수정: 도전과제 "끝없는 길"을 깰 수 없던 문제 → 무한의 지역 120층 도달로 판정', '버그 수정: 개발자 모드에서 무한 등급 방어구가 만들어지던 문제 (무한은 무기만)', '스포일러 가리기: 91스테이지 전에는 100스테이지 보스 이름이 도전과제·재료 설명·가이드·업데이트 내역에서 ???로 보여요 · 80스테이지 "최종 보스" 표기 수정 · 젬 상점 패시브 슬롯은 비전술사를 만난 뒤에 보여요', '각성석 대폭 상향: 각성석 10스테이지 이후 모든 보스 25% (예전 10~50스테이지 10%) · 고급 각성석 55스테이지 이후 보스 15% (예전 5%) · 일반 몬스터도 아주 가끔 · 하드·무한의 지역 2배 · 젬 상점에서 하루 각성석 2개, 고급 각성석 1개 구매 가능', '성광 조각: 95스테이지부터 2배 (보스 3~5개), 무한의 지역 3배 (보스 4~6개)', '95스테이지부터 성광석 장비가 그대로 떨어져요 (보스 3%, 일반 몬스터 아주 드물게)', '각성 비용 절감: 성광 조각 약 60%, 골드 절반', '무한 허수아비: 무한의 무기를 끼면 허수아비 체력이 10조 (1000배)'] },
  { v: 'v0.29', items: ['게임 가이드 (설명서): 위쪽 "가이드" 버튼 · 처음이라면 / 조작 / 장비·등급·재질 / 강화 / 대장장이 / 인챈트 / 상인·젬 / 훈련 교관 / 마을 사람들 / 도전 콘텐츠 / 멀티 / 재료 사전', '가방·NPC·교관 창에 "?" 버튼: 지금 보고 있는 기능의 설명으로 바로 가요', 'NPC를 처음 만나면 무엇을 하는 곳인지 소개 카드가 떠요 ("자세히 보기"로 가이드 열기)', '재료 사전: 모든 재료·소모품의 쓰임새와 얻는 곳, 지금 가진 개수까지 한눈에'] },
  { v: 'v0.28', items: ['새 최종 등급 <b>무한</b> (무기 전용): 신성보다 능력치 약 2.5배 · 대장장이 각성 탭의 "무한의 무기 제작"으로만 만들어요', '제작 조건: 신화·초월 등급 신의 무기 +25 이상 + 심연의 핵 10 · 무한의 정수 5 · 차원의 인장 5 · 신의 형상 조각 1 · 신성석 15 · 태초의 숨결 3 · 골드 (등급과 강화 단계는 그대로)', '새 재료 4종: 심연의 핵 (하드 50스테이지 이후 · 보스 6%) · 무한의 정수 (무한의 지역 · 보스 8%) · 차원의 인장 (차원의 탑 정복: 처음 3개, 그 뒤 1개씩) · 신의 형상 조각 (창조신의 그림자 3%, 하드 8%)', '강화 +40 확장: +31~40은 무한의 무기만 · 강화 결정·성광 조각·신성석 + 심연의 핵 (성공할 때만 사라져요) · 신의 장비는 +30까지', '무한의 무기 그림: 보랏빛 공허 칼날 + 은빛 장식 + 뒤에 떠 있는 ∞ 문양 · 신성 세트·신의 무기 효과는 그대로 이어져요', '버그 수정: 클래스 체인지에서 마법사로 바꿀 때 지팡이가 안 나오던 문제 · 클래스 체인지 때 ∞ 무기·무한의 무기는 팔리지 않고 가방에 남아요'] },
  { v: 'v0.27.3', items: ['개발자 전용 ∞ 인피니티 무기: 관리자 암호 우편으로만 받을 수 있어요 (개발자 탭 → 우편 → "∞ 인피니티 무기로 보내기") · 직업마다 인피니티 소드/대거/액스/스피어/보우/스태프 · 신성 초월 최고 옵션보다 30% 강함 · 우주색 칼날과 무지개 장식 · 자동으로 잠금'] },
  { v: 'v0.27.2', items: ['멀티 채팅: 멀티 방에 있으면 Enter(모바일은 화면 오른쪽 위 💬)로 말할 수 있어요 · 머리 위 말풍선과 화면 왼쪽 아래 채팅 줄로 보여요 · 멀티 창에 최근 대화 30줄 · 40자까지, 1초에 한 번'] },
  { v: 'v0.27.1', items: ['멀티 보스방 인원 버프: 같은 보스방에 2명이면 보스 체력 1.6배·공격 +8% (둘이 치면 혼자보다 약 25% 빨리 잡혀요), 1명 늘 때마다 체력 +0.5배 · 공격은 최대 +30% · 보스 이름 옆에 "파티 N명" 표시 · 중간에 들어오거나 나가도 남은 체력 비율은 그대로'] },
  { v: 'v0.27', items: ['새 직업 마법사 (지팡이): 마법 구슬을 쏘면 맞은 곳 주변까지 폭발 · 성광석 이상은 폭발이 커져요 · 공격력 +5%, 치명타 +3%', '마법사 전용 스킬 "유성 낙하" (가까운 적 머리 위로 유성 3개, 전설 이상 5개) · 필살기 "성광 메테오" / 신성 "창세의 빛"', '검 디자인 확정: 양쪽 대각선 칼끝 · 정리된 손잡이 · 신성석은 대각선으로 젖힌 금장식', '단검·도끼·창·활도 32칸으로 새로 그렸어요: 재질이 오를수록 커지고 화려해지고 (도끼는 금부터 양날, 창은 날개 이음새), 신성석은 하얀·금빛 + 파란 보석 + 금장식'] },
  { v: 'v0.26.3', items: ['검 디자인 다시 그리기 (스케치 2장 + 대천사 검 그림 참고): 길고 넓은 칼날 · U자 받침 막이 + 옆으로/아래로 길게 뻗은 가시 · 화살촉 손잡이 끝', '신성석 = 대천사의 검: 금 테두리·금 문양·파란 보석의 하얀 칼날, 금빛 뼈대의 날개 한 쌍, 금 격자 손잡이, 왕관 손잡이 끝', '검 아이콘을 32칸으로 더 세밀하게'] },
  { v: 'v0.26.2', items: ['검 디자인 전면 교체 (스케치 기반): 넓은 칼날 + 안쪽 테두리 · 비스듬한 칼끝 · 네모 보석 막이 · 뒤로 휘어 감기는 양쪽 막이 · 뾰족한 손잡이 끝', '재질이 오를수록 칼날이 넓고 길어지고 막이가 화려해져요 · 신성석은 천사 날개가 칼날을 감싸는 대천사의 검', '가방 아이콘은 더 세밀하게(24칸), 손에 든 검도 같은 디자인'] },
  { v: 'v0.26.1', items: ['실력전: 차원의 탑처럼 둘 다 같은 기본 장비(철 세트 +0)를 받고 싸워요 · 겉모습도 기본 장비로 보여요 · 끝나면 내 장비로 돌아와요', '결투 중에는 가방을 열 수 없어요'] },
  { v: 'v0.26', items: ['하드 모드: 노말로 지역 보스를 깬 곳은 마을 출발 줄의 "하드" 버튼으로 도전할 수 있어요 · 몬스터가 15스테이지 위만큼 강하고(붉은 기운), 골드·경험치·장비 등급·재료·각성석 확률이 올라가요 · 하드 보스 첫 처치마다 💎 5', '결투장(PvP): 멀티 방에서 둘 다 마을에 있을 때 이름 옆 버튼으로 신청해요', '실력전: 같은 능력치로 싸워요 (치명 10%·공속·이속 같게 · 스킬 전부 해금 · 각성·전용 스킬·필살기·물약 없음)', '장비전: 내 장비·능력치 그대로 · 전투력 차이만큼 피해가 커지거나 작아져요 (최대 4배)', '90초 안에 상대 체력을 0으로 · 시간이 다 되면 남은 체력이 많은 쪽 승리 · 회피(구르기)로 피할 수 있어요 · 기권 버튼 · 실력전/장비전 전적은 멀티 창에'] },
  { v: 'v0.25.15', items: ['각성 시련에서 지면 각성석이 모자라 다시 도전할 수 없던 문제: 이제 실패해도 각성석은 전부 돌려받고 입장료만 사라져요'] },
  { v: 'v0.25.14', items: ['개발자: 우편에 장비를 첨부할 수 있어요 (부위·무기 종류·재질·등급·강화·개수, 최대 5종류) · 무기 종류를 비워 두면 받는 사람 클래스 무기로 와요', '우편 받기 전에 가방 자리를 확인해요'] },
  { v: 'v0.25.13', items: ['패드·휴대폰: 가방 창이 브라우저 아래 막대에 가려 "강화하기" 버튼이 안 보이던 문제 수정 · 강화·합성·각성의 큰 버튼은 화면 아래에 붙어 있어요'] },
  { v: 'v0.25.12', items: ['모바일: 달리기 버튼을 누를 때마다 켜기/끄기로 바꿨어요 (켜져 있으면 노랗게 "달리기 ON")'] },
  { v: 'v0.25.11', items: ['장비 그림을 재질마다 다르게 새로 그렸어요: 나무·돌·철·은·금·미스릴·오리하르콘·용린·성광석·신성석이 색만 다른 게 아니라 모양부터 달라요 (가방 아이콘, 손에 든 무기, 캐릭터가 쓴 투구·갑옷 모두)', '예: 나무는 목검·가죽 모자, 금은 왕관 투구·양날 도끼, 용린은 뿔 투구·톱니 칼, 신성석은 날개 달린 장비', '마을은 이제 안전구역이에요 · 허수아비 앞 "훈련장" 팻말 안에서만 공격할 수 있고, 그 안에서는 스킬·전용 스킬·필살기도 써져요', '서버: 친구에게 보낼 진짜 와이파이 주소만 표시하고, 친구 기기가 들어오면 서버 창에 알려 줘요'] },
  { v: 'v0.25.10', items: ['게임 속 글자가 흐려 보일 수 있던 문제 수정: 픽셀 글꼴이 다 받아진 뒤에만 글자를 저장해 둬요'] },
  { v: 'v0.25.9', items: ['게임 화면이 안 뜨는 기기에서는 10초 뒤 원인과 해결 방법이 화면에 나와요 (카카오톡 같은 앱 안 브라우저면 다른 브라우저로 여는 법 안내)', '옛날 아이폰·안드로이드 브라우저에서 화면 덮개가 안 덮이던 부분 보완'] },
  { v: 'v0.25.8', items: ['모바일 최적화: 화면 글자를 한 번만 그려 두고 재사용해서 가벼워졌어요', '몬스터를 잡을 때마다 가방 화면 전체를 다시 그리던 것을 고쳤어요 · 가방이 닫혀 있으면 열 때 한 번만, 열려 있으면 보고 있는 탭만 다시 그려요', '닫힌 가방 속 반짝이는 장비 애니메이션이 계속 돌던 것을 멈췄어요 (장비 많은 후반에 특히 빨라져요)', '설정 → 그래픽: 저사양 모드(효과 입자·애니메이션 줄이기)와 30프레임(배터리 절약) 추가 · 폰이 많이 느리면 저사양 모드가 자동으로 한 번 켜져요', '아래 줄 버튼이 바뀐 게 있을 때만 다시 만들어져서, 누르는 도중 버튼이 바뀌어 안 눌리던 일이 줄어요', '자동 저장은 한가한 순간에 해요'] },
  { v: 'v0.25.7', items: ['연 상자는 뚜껑이 뒤로 젖혀지고 속이 비어 보이며, 흐려지고 초록 체크가 떠요', '모바일: 스킬 버튼(강타·검기·회전·치유·전용·물약·필살)을 오른쪽 공격·점프 위로 옮겼어요 · 쿨타임 숫자와 잠금 표시 · 아래 줄은 자동·스테이지 버튼만 남아서 넓어졌어요'] },
  { v: 'v0.25.6', items: ['모바일: 왼쪽 방향키를 십자 배치로 (위 ▲ 점프, 아래 ◀ ▼ ▶) · 오른쪽 점프는 그대로', '모바일: 오른쪽 버튼에 가방 버튼 추가 (위쪽 메뉴가 안 보여도 열 수 있어요)', '모바일: 화면 버튼 기본 크기를 키웠어요 (설정 → 화면 버튼에 "아주 크게" 추가)'] },
  { v: 'v0.25.5', items: ['「보스의 노래」', '본편 보스 20마리 전용 곡 (빠른 화음·합창 층 추가) · 보스방 등장음 · 분노하면 곡이 빨라지고 격해져요 · 처치하면 승리 팡파르', '마왕 · 종말의 거신 · 타락 천사 · 창조신의 그림자는 더 길고 한 바퀴마다 키가 올라가는 특별 곡 · 창조신의 그림자 2페이즈는 곡이 끊겼다가 완전히 다른 곡으로', '이동 속도: 신발 재질(최대 +18%)과 강화(단계당 +0.5%)로 빨라져요 · 신속 물약 3단계(+10/15/20%) · 최대 160%', '설정 → 이동 속도: 원하는 속도로 고정 (자동 사냥은 항상 최대) · 정보 탭에 이동 속도 표시'] },
  { v: 'v0.25.1', items: ['무한의 지역 전용 스테이지: 보랏빛 우주 배경 · 전용 몬스터 4종(공허의 망령 · 차원 거상 · 무한의 기사 · 별먹는 점액) · 전용 음악', '버그 수정: 무한의 지역에 들어가면 "신의 옥좌 106"으로 나오던 문제 (이제 "무한의 지역 106층")', '체력 숫자를 체력 막대 안으로 옮겨서 왼쪽 위가 깔끔해졌어요'] },
  { v: 'v0.25', items: ['「상점의 보석」', '💎 젬: 도전과제(5) · 7일 출석(20) · 도감 달성(10~50) · 무한 랭크 첫 달성(10~80) · 차원의 탑 최고 기록(층당 2) · 지금까지 한 것은 소급해서 받아요', '젬 상점 (상인 창 아래): 패시브 슬롯 +1 · 자동 사냥 효율 +5%×3 · 가방 +10칸×5 · 하루 부스트(24시간 골드·경험치 +20%)', '코스튬 상자: 모자 8 · 오라 7 · 타격 효과 4 (능력치 없음) · 확률 공개 (일반 70% · 희귀 25% · 전설 5%) · 중복은 조각 → 원하는 코스튬으로 교환 · 박물관 코스튬 도감', '무한 랭크 칭호: 이름 앞에 랭크 뱃지와 [랭크] (화면 왼쪽 위 · 마을에서 머리 위 · 멀티 · 타이틀) · 설정에서 숨기기', '실제 결제와는 연결되어 있지 않아요'] },
  { v: 'v0.24.2', items: ['가방(인벤토리) 위쪽의 설정 버튼을 뺐어요 (설정은 화면 위 설정 버튼이나 Esc)'] },
  { v: 'v0.24.1', items: ['전체화면에서 위쪽 버튼(멀티·가방·전체화면·설정)이 가끔 안 눌리던 문제: 맥에서 화면 맨 위에 마우스를 대면 내려오는 메뉴 막대와 겹치지 않게 버튼을 조금 아래로 옮겼어요'] },
  { v: 'v0.24', items: ['「무한의 지역」', '100스테이지를 깨면 스테이지 선택 창에서 "무한의 지역 도전" · 101층부터 쓰러지거나 마을로 갈 때까지 올라가요 · 도달한 층이 최고 기록', '랭크 8단계: 브론즈 101 · 실버 111 · 골드 121 · 플래티넘 136 · 다이아몬드 151 · 마스터 171 · 그랜드마스터 201 · 전설 251 (처음 달성하면 보상)', '101층부터는 한 층마다 몬스터 체력 약 4.5% · 공격 약 3.5%씩 · 보스방 없음', '일반 스테이지는 100까지 · 예전 무한 모드(101~) 기록은 무한의 지역 기록으로 옮겨져요', '마을 허수아비: 훈련 교관 옆 · 체력 100억 · 때리면 DPS·최고·총 피해 표시 (패시브·세트 효과도 발동) · 10초 안 때리면 회복', '???'] },
  { v: 'v0.23.1', items: ['터치 모드: 화면 버튼(이동·점프·공격)이 아래 버튼 줄(스킬·자동·적 ×N·마을)을 가려서 안 눌리던 문제 수정 (화면 비율·전체화면에 맞춰 자리를 다시 잡아요)', '터치 버튼 사이 빈 곳은 더 이상 아래 버튼을 막지 않아요'] },
  { v: 'v0.23', items: ['「세트의 힘」', '같은 재질 장비 2·4·6개 세트 보너스 (등급·강화와 상관없이 재질만) · 장비창에 세트 진행과 효과 표시', '6세트 특수 패시브 10종: 자연의 숨결 · 바위 피부 · 가시 갑옷 · 은빛 섬광 · 황금비 · 바람 걸음 · 공명 타격 · 용의 숨결 · 무지개 참격 · 신의 심판 (패시브 슬롯을 차지하지 않아요)', '신의 장비 부위별 효과: 헤일로 투구 1회 부활 · 날개 갑옷 공중에서 점프 꾹 누르면 비행 · 신발 스태미나 회복 +40% · 장갑 공격 속도 +10 · 반지 스킬 쿨타임 -15% · 무기 필살기 게이지 +30%', '성광석 이상 활은 화살 3발 동시 발사 (한 발 40%)', '차원의 탑에서는 세트 효과가 꺼져요'] },
  { v: 'v0.22', items: ['「상인의 보물창고」', '버그 수정: 각성 시련 탈출 포탈이 스테이지 포탈과 겹치던 문제 (이제 바로 마을로) · 궁수가 마을에서 쏜 화살이 멈춰 남던 문제 · 가방 위쪽 줄(설정·닫기)이 스크롤해도 고정', '밸런스: 패시브 가격 고정 · 장비 상자 가격 최대 +95% & 하루 지나면 원래대로 · 물약 가격을 몬스터 골드 기준으로 (후반에 덜 비싸요) · 성광 각성 조각 절반 · 95·100 보스 강화 · 90 이후 일반 몬스터 강화, 구덩이가 거의 없고 떨어진 몬스터는 다시 올라와요', 'HP / ST / EXP 글자와 경험치 %', '설정 → 타격감: 강도(끔·약함·보통·강함) · 치명타 연출 자동 완화 · CRITICAL 글자/번쩍임/효과음 · 피해 숫자 크기', '소모품·재료도 등급 색 (일반~신화)과 등급순 정렬 · 최고급 물약은 반짝여요', '운 물약 3단계 (3분 · 드롭과 재료 +15/25/40%, 높은 등급 +10/15/25%)', '버프 물약(힘·방어·운)이 보스(8%)와 상자에서 가끔 나와요', '자동 판매: 희귀 추가 · 재질 기준 (예: 용린 이하 전부) · 신화·초월 남기기 · 상점에서도 설정'] },
  { v: 'v0.21.4', items: ['버그 수정: 보스방에서 DPS가 안 보이던 문제'] },
  { v: 'v0.21.3', items: ['설정에 DPS 표시 켜기/끄기: 최근 5초 동안 초당 피해와 이번 스테이지 최고 DPS (패시브·출혈·화상 피해 포함, 성기사는 빼고)'] },
  { v: 'v0.21.2', items: ['버그 수정: 마을에서 공격하면 소파동 검기가 멈춘 채로 남던 문제 (마을에서는 패시브가 발동하지 않아요)'] },
  { v: 'v0.21.1', items: ['비전술사는 30스테이지 보스(서리 거인)를 깨면 나와요 (예전 10스테이지)', '패시브 열림: 31 소파동·황금 손·출혈·얼음 파편·연쇄 번개 / 36 화염 폭발·반격 / 46 흡혈 / 61 분신 베기 / 81 처형', '이미 만든 패시브는 그대로 유지돼요'] },
  { v: 'v0.21', items: ['패시브 스킬: 마을 비전술사(11스테이지부터)에게 재료를 주고 만들어서 슬롯에 끼워요 (2칸 → 41스테이지 3칸 → 81스테이지 4칸)', '10종: 소파동 · 황금 손 · 출혈 · 얼음 파편 · 연쇄 번개 · 화염 폭발 · 반격 · 흡혈 · 분신 베기 · 처형 (각각 Lv.5까지 강화)', '밸런스: 단일 대상 피해 패시브는 Lv.5에서 기본 공격 +12~18% 정도, 4칸을 다 채워도 +50% 안팎 · 차원의 탑에서는 꺼져요', '마을이 조금 더 넓어졌어요 (비전술사 천막)'] },
  { v: 'v0.20.2', items: ['긴급 수정: 업데이트 후 기존 캐릭터가 "빈 슬롯"으로 보이던 문제 (데이터는 그대로 남아 있었어요)'] },
  { v: 'v0.20.1', items: ['파밍 모드: 보스까지 깬 지역은 적 수를 ×2 · ×3으로 늘릴 수 있어요 (자동 사냥 옆 "적 ×1" 버튼, 설정에서도). 태초의 숨결과 재료를 모을 때 좋아요', '몬스터 하나하나의 강함과 드롭 확률은 그대로예요'] },
  { v: 'v0.20', items: ['장비 강화 최대 +30: +16~20은 강화 결정 · +21~25는 성광석/신의 장비만 (성광 조각 + 신성석) · +26~30은 신의 장비만 (태초의 숨결은 성공할 때만 사라져요) · 단계가 높을수록 능력치가 크게 올라요', '버프 물약: 힘(공격력 +15/25/40%) · 방어(받는 피해 -15/25/35%) 3분 · 상점에서 사서 인벤토리에서 사용 · 고급은 31, 최고급은 61스테이지부터', '자동 사냥 강화 (상점): 화력 70% → 90% · 공속 ×1.4 → ×1.1 · 설정에서 물약 마실 체력 기준과 버프 물약 자동 사용', '51~60스테이지 난이도 완화 (81스테이지 이후는 그대로)', '마을이 2배로 넓어졌어요 · NPC 간격 넓히고 역할별로 배치', '박물관: 몬스터 도감(지역별) · 장비 도감(재질 세트) · 완성 보상과 영구 능력치 · 25/50/75/100% 달성 보상'] },
  { v: 'v0.19', items: ['스토리 추가: 새 캐릭터 시작 장면 · 40스테이지 마왕 · 80스테이지 세계의 끝 · 100스테이지 엔딩 (언제든 건너뛰기, 설정에서 다시 보기)', '엔딩 크레딧: 20개 지역과 보스가 지나가는 크레딧 + 모험 기록 (플레이 시간 · 처치 수 · 최고 데미지 · 쓰러진 횟수)', '성기사 밸런스: 공격 배율 하향 (Lv.30 117%), 치명타 없음, 도발은 일반 몬스터에게만 · 마을 성기사에게서 같이 다니기 켜기/끄기', '성기사가 하늘을 날던 버그 수정 (이제 걸어 다니고 점프해요, 못 따라오면 순간이동)', '물약 너프: 체력 30% 회복 · 쿨타임 12초 · 치유의 빛 무적 중에는 못 써요'] },
  { v: 'v0.18', items: ['본편 보스 20마리 전용 그림: 일반 몬스터를 키운 모습 대신 보스마다 고유한 외형 (킹 슬라임 · 마왕 · 크라켄 · 창조신의 그림자 등)', '보스가 숨 쉬듯 움직이고, 공격 직전에는 떨리며 하얗게 빛나요 (피할 타이밍 신호)', '분노하면 눈이 붉게 변하고 붉은 기운이 번져요', '창조신의 그림자 2페이즈: 빛과 어둠이 붉게 물들고 주위를 빛 조각이 돌아요', '보스 피격 판정 크기는 그대로'] },
  { v: 'v0.17', items: ['보스 패턴 공정하게: 낙하 공격 사이 피할 틈 보장, 앞 공격이 끝나야 다음 낙하 공격, 분노해도 구슬 개수는 그대로(속도만), 보스 공격 피격 판정을 조금 작게', '7일 출석 보상 (빠져도 이어서)', '우편함: 로컬 서버 접속자에게 개발자가 아이템·골드 보내기 (관리자 암호 필요)', '물약 쿨타임 8초 (물약 버튼에 남은 시간 표시)'] },
  { v: 'v0.16', items: ['차원의 탑 밸런스: 프리즘 증강 3%부터(20층 약 7%) · 증강 효과 하향 · 같은 능력치 증강은 3번까지 · 층 클리어 회복 10%', '차원 조각 보상 축소 (층마다 3개 + 정복 30개) · 교환소에서 성광 조각 제외 · 각성석·고급 각성석 가격 인상과 하루 교환 한도', '치명 폭발 증강이 실제로 터지도록 수정', '차원의 탑 전용 보스 4종 (차원의 문지기 · 공허의 마녀 · 틈새의 사냥꾼 · 차원의 주인) · 탑에서 본편 보스와 최종장 지역이 나오지 않게'] },
  { v: 'v0.15', items: ['장비 상자 밸런스: 가격을 진행도(버는 골드)에 맞춤 · 살수록 +10% (새 최고 스테이지를 깨면 원래대로) · 등급은 사냥과 같은 확률', '설정에서 조작 키 바꾸기 (동작마다 키 3개까지, 겹치면 서로 교환, 기본값 되돌리기) · 키 안내와 튜토리얼에도 반영', '터치 모드 왼손잡이 버튼 배치', '차원의 탑 장비 성장: 5·10·15층 보스를 깨면 장비 진화 (나무 → 철 → 미스릴 → 용린) · 갈림길 상인에서 장비 강화'] },
  { v: 'v0.14.1', items: ['버그 수정: 차원의 탑 안에서 본편 가방이 열려 장비를 낄 수 있던 문제 (탑에서는 가방이 닫혀 있고, 나오면 그대로 돌아와요)'] },
  { v: 'v0.14', items: ['마왕성(36스테이지)에 갇힌 성기사 구출 → 필드에서 같이 싸우는 동료 · 마을에서 동료 강화', '차원의 탑 (차원술사, 10스테이지부터): 기본 장비로 시작하는 20층 로그라이크 · 층마다 증강 3개 중 1개', '증강 등급 실버·골드·프리즘 · 같은 종류 3개면 시너지 · 5층마다 보스 · 휴식/상점/저주 이벤트', '차원 조각으로 각성석·성광 조각·차원 전용 머리 색 교환', '도전과제 추가 (성기사 구출, 탑 10층·20층)', '버그 수정: 몬스터를 맵 양 끝 밖으로 떨어뜨릴 수 있던 문제'] },
  { v: 'v0.13', items: ['방치형 자동 사냥: 쓰러져도 꺼지지 않고 3초 뒤 다시 출발 · 같은 곳에서 2번 쓰러지면 한 단계 낮춰서 계속', '자동 사냥이 보스방까지 들어가서 싸워요', '자동 사냥 중 물약 자동 구매 (설정) · 자동 사냥 기록 (처치·골드·장비·쓰러짐)', '모바일 지원: 가로 화면, 화면 버튼, NPC 탭해서 대화, 홈 화면에 추가', '처음 시작할 때 조작 방식 선택 (키보드 / 터치) · 설정에서 변경'] },
  { v: 'v0.12.1', items: ['튜토리얼 상자가 화면 크기에 맞춰 커지고 작아지도록 (작은 화면에서 처치 수와 겹치던 문제 수정)'] },
  { v: 'v0.12', items: ['스킬 각성 시련 (훈련 교관) · 각성석/고급 각성석으로 입장, 수호자를 쓰러뜨리면 스킬 진화', '스킬 진화: 파쇄 강타→천붕격, 폭풍 검기→천공 검기, 회오리 베기→신풍 난무, 성스러운 빛→생명의 성역', '상자 종류: 나무·철·황금·보석·물약 상자, 그리고 미믹!', '설정: 데미지 숫자 표시 (줄여서 1.8만 / 전부 18,000) · 큰 데미지 연출', '지형 다양화: 공중 섬, 움직이는 발판, 무너지는 발판, 점프대, 2층 길 (지역마다 특색)', '신의 장비를 가지면 NPC가 감탄해요', '튜토리얼 상자가 HUD와 겹치지 않게'] },
  { v: 'v0.11', items: ['튜토리얼 (새 캐릭터로 시작하면 자동 · 설정에서 다시 보기) · 처음 해 볼 때 뜨는 도움말', 'NPC 말풍선 글씨를 또렷하게', '가시 함정을 크고 눈에 띄게 (빨간 끝 · 가까이 가면 경고 깜빡임)'] },
  { v: 'v0.10', items: ['도전과제 (서랍의 "도전" 탭) · 달성하면 보상', '업데이트 내역 화면', '캐릭터 외형 꾸미기 (머리 모양·머리 색·피부·눈·옷 색)', '필살기가 클래스마다 다른 연출로 · 신의 무기는 변신 궁극기', '최종장 96~100 난이도 상승 · 최종 보스 2페이즈', '레벨이 오르면 스태미나 최대치·회복 증가 · 신발에 스태미나 옵션', '스테이지 선택 창 (마을의 스테이지 숫자를 눌러요)', '마을 NPC 말풍선 수다 · 가끔 비밀의 힌트', '멀티 화면 표시 개선'] },
  { v: 'v0.9', items: ['최종장 81~100스테이지 (빛의 회랑·신들의 정원·천공 성채·신의 옥좌)', '신성석 · 신의 장비 (대천사 외형, 날개·헤일로)', '비밀의 물질', '초월 등급 (90스테이지 보스 처치 후 해금)'] },
  { v: 'v0.8', items: ['로컬 게임 서버 (start-server) · 같은 와이파이 친구와 멀티', 'v0.8.1: 멀티에서 친구 화면에 몬스터가 안 보이던 문제 수정'] },
  { v: 'v0.7', items: ['실시간 협동 사냥 (멀티)'] },
  { v: 'v0.6', items: ['클래스 5종 (검사·도적·전사·창병·궁수)', '레벨 시스템 (최대 100)', '자동 사냥', '타격감 · 치명타 연출', '성광석 필살기', '지역별 배경음 · 일괄 판매', '스테이지 80까지 확장 · 드롭률 조정'] },
  { v: 'v0.5', items: ['세이브 슬롯 3개 · 캐릭터 이름 · 세이브 코드', '큰 게임 화면 · 서랍 패널', '보스방 · 달리기 · 회피 · 스태미나', '신화 등급 · 성광석 각성 · 마법부여사 인챈트', '마법 모루 (자동 합성) · 소지품 가방'] },
  { v: 'v0.4', items: ['최고 장비 한 번에 장착', '개발자 모드', '등급 정리 · 합성은 등급만 올림 (무료)', '보스마다 다른 공격 패턴'] },
  { v: 'v0.3', items: ['무기 종류 추가 (검·단검·도끼·창·활)', '무기 공격 모션 · 지형 (구덩이·발판·가시)', '좋은 장비의 아우라 · 전용 스킬', '부위별 장비 외형', '설정 창 · 확률표'] },
  { v: 'v0.2', items: ['직접 조작하는 플레이 · 드롭이 화면에 보임', '재질 티어 · 합성', '상점 · 가방 확장 · 효과음 · 배경음 · 지역 배경'] },
  { v: 'v0.1', items: ['첫 버전'] },
];

// ---------- 마을 NPC 수다 ----------
const NPC_TALK = {
  shop:    ['물약은 넉넉히!', '오늘도 장사가 잘 되네~', '가방이 꽉 찼다면 확장해 봐요', '좋은 물건 들어왔어요!'],
  smith:   ['쇠는 뜨거울 때 두드려야지', '+8부터는 조심해야 해', '같은 장비 3개면 합성이지!', '망치 소리가 좋구먼'],
  enchant: ['구해 줘서 정말 고마웠어요', '속성석이 더 필요하면 가져와요', '얼음은 적을 느리게 해요', '불꽃은 오래 타올라요'],
  trainer: ['자세가 흐트러졌다!', '회피는 C키다', '클래스를 바꾸면 처음부터다', '오늘도 훈련이다!'],
};
const NPC_CHATS = [
  [['shop', '요즘 대장간 바쁘죠?'], ['smith', '용사 덕분에 쉴 틈이 없어']],
  [['trainer', '물약 좀 싸게 안 되나?'], ['shop', '정가입니다~']],
  [['smith', '그 용사, 꽤 하던데'], ['trainer', '내가 가르쳤으니까!']],
];
// 비밀의 물질 힌트 (81스테이지 이후, 단계별로 분명해져요)
const SECRET_HINTS = [
  [['smith', '신의 장비엔 이 세상 것이 아닌 게 필요하다던데...'], ['shop', '세상이 처음 생긴 곳엔 오래된 숨결이 남아 있대'], ['enchant', '어딘가 아주 오래된 기운이 느껴져요...']],
  [['trainer', '처음 걷던 들판을 다시 걸어 보게'], ['enchant', '아주 초반 땅의 몬스터들 사이에 묘한 기운이...'], ['smith', '초심으로 돌아가면 답이 있을지도']],
  [['shop', '1~5스테이지 몬스터가 뭔가 품고 있다는 소문이'], ['trainer', '직접 싸워야 잘 보인다더군. 자동은 덜 보이고'], ['enchant', '첫 땅의 몬스터를 아주 많이 잡아 보세요']],
];
const SECRET_FOUND_TALK = [['smith', '그걸 정말 찾았구나!'], ['shop', '태초의 숨결... 처음 봐요!'], ['enchant', '이제 신의 장비를 만들 수 있겠네요'], ['trainer', '초심을 잊지 않았군!']];


// =====================================================================
//  v0.12 추가
// =====================================================================
// ---------- 스킬 각성 ----------
const SKILL_EVO = {
  smash: [{ name: '파쇄 강타',   desc: '5배 피해 + 앞쪽 적 기절' },              { name: '천붕격',     desc: '6배 피해 + 양옆으로 충격파 (4배) + 기절' },     { name: '뇌신 강타',   desc: '8배 피해 + 넓은 광역 기절 + 양옆 거대 충격파 (6배)' }],
  wave:  [{ name: '폭풍 검기',   desc: '검기 3갈래 (각 2.6배, 관통)' },          { name: '천공 검기',  desc: '화면 끝까지 날아가는 거대한 검기 (7배)' },      { name: '무극 검기',   desc: '화면을 가르는 초대형 검기 (10배) + 양옆 검기 2개 (각 4배)' }],
  spin:  [{ name: '회오리 베기', desc: '1.6초간 회전 + 적을 끌어당김' },         { name: '신풍 난무',  desc: '회전 후 앞으로 회오리를 날려 여러 번 타격' },   { name: '천라 난무',   desc: '2.2초 회전 (더 넓고 강하게) + 끝나면 양옆 충격파' }],
  heal:  [{ name: '성스러운 빛', desc: '체력 45% 회복 + 보호막 (최대 체력 20%)' }, { name: '생명의 성역', desc: '체력 50% 회복 + 5초 회복 장판 + 2초 무적 + 보호막 30%' }, { name: '창생의 빛', desc: '체력 60% 회복 + 7초 회복 장판 + 2.5초 무적 + 보호막 40%' }],
};
// v0.31: 직업마다 다른 스킬 (1·2·3·4번 칸은 같고, 이름·효과·각성이 직업마다 달라요)
const CLASS_SKILLS = {
  dagger: {
    smash: { name: '암습',       desc: '가까운 적 뒤로 순간이동해 3배 찌르기',          evo: [{ name: '그림자 암살', desc: '순간이동 + 5배 · 반드시 치명타' }, { name: '사신의 낫', desc: '순간이동 + 6배 치명타 · 0.3초 뒤 한 번 더 (3배)' }, { name: '사신 강림', desc: '순간이동 + 8배 치명타 · 넓은 범위 · 0.3초 뒤 한 번 더' }] },
    wave:  { name: '비수 투척',   desc: '단검 3개를 부채꼴로 던짐 (각 1.2배)',            evo: [{ name: '칼날 부채', desc: '관통하는 단검 5개 (각 1.5배)' }, { name: '천비수', desc: '관통하는 단검 9개 (각 2배)' }, { name: '만천비수', desc: '관통하는 단검 13개 (각 2.5배)' }] },
    spin:  { name: '칼날 폭풍',   desc: '1초간 주변을 빠르게 벰',                       evo: [{ name: '검은 폭풍', desc: '1.6초간 더 빠르게 · 적을 끌어당김' }, { name: '그림자 난무', desc: '2초간 칼날 폭풍 + 끝나면 단검 8개 사방 발사' }, { name: '천마 난무', desc: '2.6초 폭풍 + 끝나면 단검 12개 사방 발사 (각 2배)' }] },
    heal:  { name: '연막',       desc: '체력 25% 회복 · 2초 무적 · 3초 이동 속도 +30%',   evo: [{ name: '짙은 연막', desc: '체력 35% · 2.5초 무적 · 4초 신속' }, { name: '그림자 숨기', desc: '체력 45% · 3초 무적 · 5초 신속 + 보호막 20%' }, { name: '완전 은신', desc: '체력 55% · 3.5초 무적 · 6초 신속 + 보호막 30%' }] },
  },
  axe: {
    smash: { name: '대지 강타',   desc: '3배 내려찍기 + 양옆 충격파 (1.5배)',             evo: [{ name: '대지 분쇄', desc: '5배 + 충격파 2.5배 + 기절' }, { name: '산맥 붕괴', desc: '6배 + 거대 충격파 4배 + 기절' }, { name: '대륙 붕괴', desc: '8배 + 초대형 충격파 5.5배 + 기절' }] },
    wave:  { name: '도끼 던지기', desc: '돌아오는 도끼 (관통 2.2배, 갈 때·올 때)',         evo: [{ name: '쌍도끼 투척', desc: '도끼 2개 (각 2.8배)' }, { name: '폭풍 도끼', desc: '거대한 도끼 3개 (각 3.5배)' }, { name: '파멸의 도끼', desc: '거대한 도끼 4개 (각 4.3배)' }] },
    spin:  { name: '광폭 회전',   desc: '0.9초간 넓게 휘두름',                          evo: [{ name: '광전사의 춤', desc: '1.6초 · 더 넓게 · 적을 끌어당김' }, { name: '대회전격', desc: '2.2초 · 끝나면 양옆 충격파' }, { name: '파괴의 선풍', desc: '2.8초 초광역 회전 + 끝나면 거대 충격파 (4.5배)' }] },
    heal:  { name: '전투 함성',   desc: '체력 30% 회복 · 6초 공격력 +20%',               evo: [{ name: '분노의 함성', desc: '체력 40% · 6초 공격력 +30%' }, { name: '전쟁의 신', desc: '체력 45% · 8초 공격력 +40% · 1.5초 무적' }, { name: '불멸의 군신', desc: '체력 55% · 8초 공격력 +50% · 2초 무적' }] },
  },
  spear: {
    smash: { name: '일섬 찌르기', desc: '앞쪽 일직선으로 길게 3배 찌르기',                evo: [{ name: '관통 일섬', desc: '더 길게 5배 · 맞은 적 기절' }, { name: '천뢰 일섬', desc: '화면 끝까지 6배 · 기절' }, { name: '파천 일섬', desc: '화면 끝까지 8배 · 광역 기절' }] },
    wave:  { name: '투창',       desc: '관통하는 창 던지기 (2.4배)',                     evo: [{ name: '쌍투창', desc: '창 2개 (각 3배)' }, { name: '용창 투척', desc: '거대한 창 (8배)' }, { name: '천룡 투창', desc: '거대한 창 (11배) + 양옆 창 2개 (각 4배)' }] },
    spin:  { name: '창 회오리',   desc: '0.9초간 창을 돌려 주변 공격',                   evo: [{ name: '용오름', desc: '1.6초 · 적을 끌어당김' }, { name: '천룡 회선', desc: '회전 후 앞으로 회오리' }, { name: '쌍룡 회선', desc: '2.2초 회전 + 끝나면 거대한 창 발사' }] },
    heal:  { name: '방진',       desc: '체력 30% 회복 + 보호막 15%',                    evo: [{ name: '철벽 방진', desc: '체력 40% + 보호막 25% · 1.5초 무적' }, { name: '불굴의 방진', desc: '체력 50% + 보호막 35% · 회복 장판' }, { name: '천하 방진', desc: '체력 60% + 보호막 45% · 2초 무적 · 회복 장판' }] },
  },
  bow: {
    smash: { name: '넉백 사격',   desc: '강하게 밀어내는 큰 화살 (3배)',                  evo: [{ name: '삼연 강궁', desc: '큰 화살 3발 (각 5배)' }, { name: '폭풍 강궁', desc: '큰 화살 5발 (각 6배) + 기절' }, { name: '천공 강궁', desc: '큰 화살 7발 (각 8배, 관통) + 기절' }] },
    wave:  { name: '관통 화살',   desc: '끝까지 꿰뚫는 화살 (2.2배)',                    evo: [{ name: '삼중 관통', desc: '관통 화살 3갈래 (각 2.6배)' }, { name: '별꿰기', desc: '화면 끝까지 거대한 화살 (7배)' }, { name: '유성 관통', desc: '초대형 화살 (9배) + 양옆 관통 화살 2개 (각 3.5배)' }] },
    spin:  { name: '연사',       desc: '0.9초간 화살을 빠르게 연달아 쏨',                 evo: [{ name: '속사', desc: '1.6초간 더 빠르게 · 관통' }, { name: '화살 폭풍', desc: '2초간 위아래 3갈래 관통 연사' }, { name: '폭풍 연사', desc: '2.6초간 매우 빠른 관통 연사' }] },
    heal:  { name: '응급 처치',   desc: '체력 35% 회복 · 3초 이동 속도 +30%',             evo: [{ name: '숲의 치유', desc: '체력 45% · 보호막 15% · 4초 신속' }, { name: '정령의 축복', desc: '체력 50% · 보호막 25% · 회복 장판 · 5초 신속' }, { name: '세계수의 가호', desc: '체력 60% · 보호막 35% · 회복 장판 · 6초 신속' }] },
  },
  staff: {
    smash: { name: '화염 폭발',   desc: '앞쪽에 불꽃 폭발 (3배, 범위)',                   evo: [{ name: '업화', desc: '더 큰 폭발 5배 + 기절' }, { name: '초신성', desc: '거대 폭발 6배 + 기절 + 화상' }, { name: '천공의 붕괴', desc: '초거대 폭발 8배 + 기절 + 화상' }] },
    wave:  { name: '얼음 창',     desc: '관통하는 얼음 창 (2.2배) · 맞으면 느려짐',         evo: [{ name: '서리 창', desc: '얼음 창 3갈래 (각 2.6배)' }, { name: '빙하 창', desc: '거대한 얼음 창 (7배) · 크게 느려짐' }, { name: '절대영도', desc: '초대형 얼음 창 (9배) + 양옆 얼음 창 2개 · 크게 느려짐' }] },
    spin:  { name: '번개 폭풍',   desc: '0.9초간 주변 적에게 번개가 연달아',               evo: [{ name: '천둥 폭풍', desc: '1.6초 · 번개 더 자주' }, { name: '뇌신 강림', desc: '2초 · 번개가 2마리씩 + 더 강하게' }, { name: '종말의 뇌우', desc: '2.6초 · 번개가 3마리씩 + 매우 강하게' }] },
    heal:  { name: '마나 보호막', desc: '체력 25% 회복 + 보호막 30%',                    evo: [{ name: '비전 보호막', desc: '체력 35% + 보호막 45% · 1.5초 무적' }, { name: '시간의 장막', desc: '체력 45% + 보호막 60% · 2초 무적' }, { name: '영원의 장막', desc: '체력 55% + 보호막 70% · 2초 무적' }] },
  },
};
const classSkill = (key) => { const k = typeof S !== 'undefined' && S && CLASSES[S.cls] ? CLASSES[S.cls].weapon : 'sword'; return CLASS_SKILLS[k] ? CLASS_SKILLS[k][key] : null; };
const TRIAL = {
  1: { stone: 'awk1', need: 3, stage: 30, lv: 40, tStage: 30 },
  2: { stone: 'awk2', need: 3, stage: 70, lv: 80, tStage: 70 },
  3: { stone: 'awk3', need: 3, enfloor: 130, lv: 200, tStage: 150, items: { godShard: 1, secret: 2 } },   // v0.38: 3차 각성 — 무한의 지역 130층 + 레벨 200, 추가 재화도 소모
};
const TRIAL_TIME = 90;            // 제한 시간 (초)
const TRIAL_GOLD = lv => (lv === 1 ? 50000 : lv === 2 ? 5000000 : 30000000);   // 시련 입장료
const AWK1_CHANCE = 0.25, AWK2_CHANCE = 0.15;           // v0.30: 0.10/0.05 → 0.25/0.15
const AWK1_MOB = 0.002, AWK2_MOB = 0.001;           // 보스가 각성석을 떨어뜨릴 확률
const TRIAL_GUARD = {
  smash: [{ type: 'skeleton', name: '강타의 수호자', ov: { w: '#c0d0dc', r: '#ffe14d' }, pattern: 'skelknight' },
          { type: 'golem', name: '천붕의 수호자', ov: { g: '#ffd86b', G: '#a06a20', r: '#ff4d4d', y: '#ffffff' }, pattern: 'titan' },
          { type: 'golem', name: '파멸의 수호자', ov: { g: '#b25df0', G: '#3b1d7a', r: '#ff4dff', y: '#ffffff' }, pattern: 'titan' }],
  wave:  [{ type: 'ghost', name: '검기의 수호자', ov: { w: '#bff7ff', e: '#3b5dc9' }, pattern: 'warden' },
          { type: 'ghost', name: '천공의 수호자', ov: { w: '#ffffff', e: '#41a6f6' }, pattern: 'starlord' },
          { type: 'ghost', name: '심연의 수호자', ov: { w: '#d8c0ff', e: '#5d275d' }, pattern: 'starlord' }],
  spin:  [{ type: 'goblin', name: '회오리의 수호자', ov: { g: '#7fd34a', b: '#257179', B: '#1a3a3a' }, pattern: 'demon' },
          { type: 'skeleton', name: '신풍의 수호자', ov: { w: '#e8f0ff', r: '#73eff7' }, pattern: 'archon' },
          { type: 'skeleton', name: '폭풍의 군주', ov: { w: '#c9bcff', r: '#b25df0' }, pattern: 'archon' }],
  heal:  [{ type: 'mushroom', name: '빛의 수호자', ov: { r: '#ffe14d', w: '#ffffff' }, pattern: 'mummy' },
          { type: 'ghost', name: '생명의 수호자', ov: { w: '#fff4c2', e: '#38b764' }, pattern: 'seraph' },
          { type: 'ghost', name: '창조의 수호자', ov: { w: '#ffffff', e: '#b25df0' }, pattern: 'seraph' }],
};

// ---------- 상자 ----------
// hits: 이만큼 때려야 열려요 (1이면 닿기만 해도)
const CHEST_KINDS = {
  wood:   { name: '나무 상자', hits: 1, body: '#8b5a2b', lid: '#b5834e', trim: '#ffd86b' },
  iron:   { name: '철 상자',   hits: 3, body: '#5a6a7a', lid: '#9aa8c0', trim: '#e8e6f0' },
  gold:   { name: '황금 상자', hits: 5, body: '#c88a20', lid: '#ffd86b', trim: '#ffffff', glow: '#ffe14d' },
  gem:    { name: '보석 상자', hits: 1, body: '#5d275d', lid: '#b25df0', trim: '#73eff7', glow: '#d8a0ff' },
  potion: { name: '물약 상자', hits: 1, body: '#8a2a34', lid: '#e43b44', trim: '#ffffff' },
  mimic:  { name: '나무 상자', hits: 1, body: '#8b5a2b', lid: '#b5834e', trim: '#ffd86b', mimic: true },
};
function rollChestKind(rng, stage) {
  const r = rng();
  if (stage >= 5 && r < 0.04) return 'mimic';
  if (r < 0.12) return 'gold';
  if (r < 0.22) return 'gem';
  if (r < 0.34) return 'potion';
  if (r < 0.56) return 'iron';
  return 'wood';
}

// ---------- NPC 감탄 (신의 장비) ----------
const DIVINE_ADMIRE = {
  weapon: ['smith', w => `그 빛... ${w}잖아! 내 평생 처음 봐`],
  armor:  ['shop', () => '그 날개, 진짜 대천사 갑옷이에요?!'],
  helmet: ['enchant', () => '머리 위 헤일로가 눈부셔요...'],
  gloves: ['trainer', () => '그 장갑이라면... 이제 내가 가르칠 게 없구나'],
  boots:  ['shop', () => '발걸음마다 빛이 나네요!'],
};
const DIVINE_FULL_TALK = [['trainer', '대천사님이 오셨다!'], ['shop', '눈이 부셔서 장사를 못 하겠어요!'], ['smith', '신의 장비 다섯 벌이라니... 전설이 됐구먼'], ['enchant', '세상에... 진짜 대천사 같아요']];
const TRANS_TALK = [['enchant', '초월의 기운... 세상에 이런 게 있었다니'], ['smith', '초월이라고? 망치가 떨리는군']];


// =====================================================================
//  v0.14 추가
// =====================================================================
// ---------- 성기사 동료 ----------
const ALLY_STAGE = 36;                 // 마왕성 입구에 갇혀 있어요
const ALLY_MAX = 30;
const allyMult = lv => 0.3 + 0.03 * (lv - 1);          // v0.19 하향: Lv.30 약 117% (예전 214%)          // 내 공격력의 몇 배로 때리는지
const allyCost = lv => Math.floor(8000 * Math.pow(1.32, lv - 1));
const ALLY_TAUNT = 3, ALLY_TAUNT_CD = 10;

// ---------- 차원의 탑 ----------
const TOWER_OPEN = 10;                 // 최고 10스테이지부터 입장 가능
const TOWER_FLOORS = 20;
const TOWER_LV = 10;                   // 탑에서는 모두 레벨 10 기준 체력
const towerHpM = f => 1 + 0.24 * (f - 1);
const towerAtkM = f => 1 + 0.15 * (f - 1);
const towerShards = f => f * 3 + (f >= TOWER_FLOORS ? 30 : 0);   // 도달한 층에 따른 차원 조각
// 증강: tier 0 실버 · 1 골드 · 2 프리즘, cat 공격/방어/이동/특수
const AUGS = [
  { id: 'atk',    tier: 0, cat: '공격', name: '날카로운 칼날',   desc: '공격력 +15%', stack: true },
  { id: 'crit',   tier: 0, cat: '공격', name: '급소 노리기',     desc: '치명타 확률 +8%', stack: true },
  { id: 'critd',  tier: 0, cat: '공격', name: '치명적인 일격',   desc: '치명타 피해 +25%', stack: true },
  { id: 'aspd',   tier: 0, cat: '공격', name: '빠른 손놀림',     desc: '공격 속도 +10%', stack: true },
  { id: 'hp',     tier: 0, cat: '방어', name: '단단한 몸',       desc: '최대 체력 +20% (바로 회복)', stack: true },
  { id: 'def',    tier: 0, cat: '방어', name: '두꺼운 가죽',     desc: '방어력 +25%', stack: true },
  { id: 'move',   tier: 0, cat: '이동', name: '가벼운 발',       desc: '이동 속도 +10%', stack: true },
  { id: 'heal',   tier: 0, cat: '방어', name: '응급 처치',       desc: '체력 30% 회복 (즉시)', stack: true, instant: true },
  { id: 'chain',  tier: 1, cat: '공격', name: '연쇄 번개',       desc: '공격 시 25% 확률로 옆 적에게 번개 (40%)' },
  { id: 'third',  tier: 1, cat: '공격', name: '삼연격',          desc: '3번째 공격마다 피해 1.6배' },
  { id: 'boom',   tier: 1, cat: '공격', name: '치명 폭발',       desc: '치명타가 터지면서 주변에 피해 (40%)' },
  { id: 'vamp',   tier: 1, cat: '방어', name: '흡혈',            desc: '처치할 때마다 체력 3% 회복' },
  { id: 'guard',  tier: 1, cat: '방어', name: '반응 보호막',     desc: '맞으면 최대 체력 8% 보호막 (7초마다)' },
  { id: 'regen',  tier: 1, cat: '방어', name: '재생',            desc: '초당 체력 0.8% 회복' },
  { id: 'djump',  tier: 1, cat: '이동', name: '2단 점프',        desc: '공중에서 한 번 더 점프' },
  { id: 'dwave',  tier: 1, cat: '이동', name: '회피 충격파',     desc: '회피하면 양옆으로 충격파 (100%)' },
  { id: 'corpse', tier: 1, cat: '특수', name: '시체 폭발',       desc: '처치한 적이 터지며 주변에 피해 (50%)' },
  { id: 'swave',  tier: 1, cat: '특수', name: '검기 발사',       desc: '공격할 때마다 작은 검기 (25%)' },
  { id: 'coin',   tier: 1, cat: '특수', name: '차원 자석',       desc: '탑 코인 +50%', stack: true },
  { id: 'berserk', tier: 2, cat: '공격', name: '광전사',         desc: '체력 40% 이하일 때 피해 1.5배' },
  { id: 'ambush', tier: 2, cat: '공격', name: '기습',            desc: '적에게 처음 주는 피해 2배' },
  { id: 'grow',   tier: 2, cat: '특수', name: '성장하는 힘',     desc: '이후 층을 깰 때마다 공격력 +4%' },
  { id: 'atk2',   tier: 2, cat: '공격', name: '프리즘 칼날',     desc: '공격력 +35%', stack: true },
  { id: 'phoenix', tier: 2, cat: '방어', name: '불사조',         desc: '한 번 쓰러질 때 체력 30%로 부활' },
];
const AUG_TIERS = [{ name: '실버', color: '#c0d0dc' }, { name: '골드', color: '#ffd86b' }, { name: '프리즘', color: '#ff9ff3' }];
const AUG_SYNERGY = { 공격: '공격 시너지: 피해 +12%', 방어: '방어 시너지: 최대 체력 +15%', 이동: '이동 시너지: 회피 스태미나 절반', 특수: '특수 시너지: 탑 코인 +50%' };
const TOWER_EVENTS = [3, 8, 13, 18];   // 이 층을 깨면 휴식 · 상점 · 저주 중 하나를 골라요
// 차원 조각 교환
// day: 하루에 바꿀 수 있는 횟수, need: 최고 스테이지 조건
const TOWER_SHOP = [
  { key: 'awk1',  name: '각성석',       n: 1, cost: 100, day: 2 },
  { key: 'awk2',  name: '고급 각성석',  n: 1, cost: 300, day: 1, need: 56 },
  { key: 'protect', name: '파괴 방지권', n: 1, cost: 30, day: 3 },
  { key: 'hc8',   name: '머리 색: 차원 청록', look: 8, cost: 150 },
  { key: 'hc9',   name: '머리 색: 차원 분홍', look: 9, cost: 150 },
];
HAIR_COLORS.push('#3ff0e0', '#ff4dff');      // 8, 9: 차원의 탑 교환 전용


// =====================================================================
//  v0.15 추가
// =====================================================================
// ---------- 조작 키 ----------
const KEY_ACTIONS = [
  { k: 'left', name: '왼쪽 이동' }, { k: 'right', name: '오른쪽 이동' }, { k: 'jump', name: '점프' }, { k: 'down', name: '발판 아래로' },
  { k: 'attack', name: '공격' }, { k: 'run', name: '달리기' }, { k: 'dodge', name: '회피' },
  { k: 'sk1', name: '스킬 1' }, { k: 'sk2', name: '스킬 2' }, { k: 'sk3', name: '스킬 3' }, { k: 'sk4', name: '스킬 4' },
  { k: 'special', name: '전용 스킬' }, { k: 'ult', name: '필살기' }, { k: 'potion', name: '물약' }, { k: 'talk', name: '대화 (NPC)' },
  { k: 'auto', name: '자동 사냥' }, { k: 'bag', name: '가방' }, { k: 'full', name: '전체 화면' },
];
const DEFAULT_KEYS = {
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], jump: ['Space', 'ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
  attack: ['KeyJ', 'KeyZ'], run: ['ShiftLeft', 'ShiftRight'], dodge: ['KeyC'],
  sk1: ['Digit1'], sk2: ['Digit2'], sk3: ['Digit3'], sk4: ['Digit4'], special: ['Digit5', 'KeyO'], ult: ['Digit6', 'KeyR'],
  potion: ['KeyQ'], talk: ['KeyE'], auto: ['KeyT'], bag: ['KeyI', 'Tab'], full: ['KeyF'],
};
const KEY_SLOTS = 3;
const keyLabel = code => {
  if (!code) return '';
  const m = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Space', ShiftLeft: 'Shift', ShiftRight: '오른 Shift', ControlLeft: 'Ctrl', ControlRight: '오른 Ctrl', AltLeft: 'Alt', AltRight: '오른 Alt', Enter: 'Enter', Tab: 'Tab', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\' };
  if (m[code]) return m[code];
  if (/^Key[A-Z]$/.test(code)) return code.slice(3);
  if (/^Digit\d$/.test(code)) return code.slice(5);
  if (/^Numpad/.test(code)) return '숫자패드 ' + code.slice(6);
  return code;
};

// ---------- 차원의 탑 장비 성장 ----------
const TOWER_GEAR = { 5: 2, 10: 5, 15: 7 };        // 이 층 보스를 깨면 이 재질로 진화 (철 · 미스릴 · 용린)
const TOWER_GEAR_BONUS = 0.3;                    // 진화 한 번마다 공격력·체력·방어력 +30%
const TOWER_ENH_MAX = 5;
const towerEnhCost = (lv, floor) => 40 + lv * 25 + floor * 2;

// v0.16: 탑 밸런스
const AUG_STACK_MAX = 3;          // 같은 능력치 증강은 3번까지
const prismChance = f => 0.03 + f * 0.002;
const GOLD_AUG_CHANCE = 0.25;
const TOWER_FLOOR_HEAL = 0.10;

// 차원의 탑 전용 보스 (본편 보스는 탑에 안 나와요)
const TOWER_BOSSES = {
  5:  { type: 'golem',    name: '차원의 문지기', ov: { g: '#5d5d8a', G: '#29366f', r: '#3ff0e0', y: '#ffffff' }, pattern: 'skelknight' },
  10: { type: 'ghost',    name: '공허의 마녀',   ov: { w: '#b25df0', e: '#3ff0e0' }, pattern: 'warden' },
  15: { type: 'goblin',   name: '틈새의 사냥꾼', ov: { g: '#3b5dc9', b: '#29366f', B: '#1a1c2c' }, pattern: 'demon' },
  20: { type: 'skeleton', name: '차원의 주인',   ov: { w: '#3ff0e0', r: '#ff4dff' }, pattern: 'starlord' },
};
const towerRegion = f => Math.round((f - 1) * 15 / (TOWER_FLOORS - 1));   // 1~80스테이지 지역만 (최종장 스포일러 없이)

const POTION_CD = 12;              // v0.19: 12초 (예전 8초)
const POTION_HEAL = 0.3;           // v0.19: 체력 30% (예전 50%)
//               // v0.17: 물약 쿨타임 (초)
