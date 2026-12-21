'use strict';
// =====================================================================
//  gear.js — 재질(티어)마다 모양이 다른 장비 그림 (v0.25.11)
//  나무·돌·철·은·금·미스릴·오리하르콘·용린·성광석·신성석이 색만 다른 게 아니라
//  생김새부터 달라요. 그림은 "채우는 색"만 그리면 검은 테두리는 자동으로 둘러요.
//  글자: m 재질 · M 재질 그림자 · w 하이라이트 · c 보석(등급 색) · z 재질 장식색
//        b 나무 · B 진한 나무 · f 깃털(흰색) · y 금장식 · W 반짝이(테두리 없음) · S 활시위(테두리 없음)
// =====================================================================
const GEAR_TRIM = ['#d8b878', '#4a4a52', '#3d4a5c', '#41a6f6', '#fff4c2', '#c8f7ff', '#ffd0f0', '#ffd86b', '#ffffff', '#ffd86b'];
const GEAR_NOOUT = 'WS';

function gGrid(w = 16, h = 16) { return Array.from({ length: h }, () => Array(w).fill('.')); }
function gP(g, x, y, c) { if (y >= 0 && y < g.length && x >= 0 && x < g[0].length) g[y][x] = c; }
function gAt(g, x, y) { return y >= 0 && y < g.length && x >= 0 && x < g[0].length ? g[y][x] : '.'; }
function gOutline(g) {
  const o = g.map(r => r.slice());
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) {
    if (g[y][x] !== '.') continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const c = gAt(g, x + dx, y + dy);
      if (c !== '.' && c !== 'k' && !GEAR_NOOUT.includes(c)) { o[y][x] = 'k'; break; }
    }
  }
  return o;
}
// 문자열 그림을 grid 위에 찍기 (x, y 위치)
function gStamp(g, rows, x = 0, y = 0) {
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.' && r[i] !== ' ') gP(g, x + i, y + j, r[i]); });
}
// 왼쪽 절반(8칸)만 그리면 오른쪽은 거울로 (오른쪽 끝은 그림자)
function gHalf(rows) {
  const g = gGrid();
  rows.forEach((r, y) => {
    for (let x = 0; x < 8; x++) {
      const c = r[x] || '.';
      if (c === '.') continue;
      gP(g, x, y, c);
      gP(g, 15 - x, y, c === 'w' ? 'm' : c);
    }
    // 오른쪽 가장자리 재질색은 그림자로
    for (let x = 15; x >= 8; x--) { if (g[y][x] === '.') continue; if (g[y][x] === 'm') g[y][x] = 'M'; break; }
  });
  return g;
}
const gRows = g => g.map(r => r.join(''));

// ---------- 대각선 칼날 (검 · 단검 · 창날) ----------
// 칼날은 (x0,y0)에서 오른쪽 위로 len칸. cells(t)는 그 줄에 가로로 찍을 [오프셋, 글자들]
function gBlade(g, x0, y0, len, cells) {
  for (let t = 0; t < len; t++) {
    const r = cells(t, len); if (!r) continue;
    const [o, cs] = r;
    for (let j = 0; j < cs.length; j++) if (cs[j] !== '.') gP(g, x0 + t + o + j, y0 - t, cs[j]);
  }
}
// 칼날과 수직인 손잡이 막이 (가운데 cx,cy에서 양쪽으로 n칸)
function gArm(g, cx, cy, n, ch) { for (let i = -n; i <= n; i++) gP(g, cx + i, cy + i, ch); }
// 손잡이 (막이에서 왼쪽 아래로)
function gGrip(g, cx, cy, n, chs) { for (let i = 1; i <= n; i++) gP(g, cx - i, cy + i, chs[(i - 1) % chs.length]); }

const W2 = ['w', 'm'], W3 = ['w', 'm', 'M'];
// 티어별 칼날 모양
function bladeCells(tier, len) {
  return (t) => {
    const tip = t === len - 1;
    switch (tier) {
      case 0: return [0, tip ? ['m'] : t % 3 === 1 ? ['M', 'm'] : ['m', 'M']];                                  // 목검: 결무늬, 뭉툭
      case 1: return [t % 2 ? 0 : -1, tip ? ['M'] : t % 2 ? ['m', 'M'] : ['m', 'm', 'M']];                        // 돌: 들쭉날쭉 두꺼움
      case 2: return [0, tip ? ['w'] : W2];                                                                        // 철: 기본
      case 3: return [0, tip ? ['w'] : t > len - 4 ? ['w'] : W2];                                                  // 은: 가늘고 길게
      case 4: return [-1, tip ? ['.', 'w'] : ['w', 'y', 'm', 'M']];                                              // 금: 넓은 칼 + 금빛 홈
      case 5: { const w = [1, 2, 2, 3, 3, 3, 2, 2, 1, 1][t] || 1; return [w === 3 ? -1 : 0, w === 1 ? ['w'] : w === 2 ? W2 : W3]; }   // 미스릴: 나뭇잎
      case 6: return [0, tip ? ['c'] : t % 3 === 2 ? ['w', 'c'] : W2];                                            // 오리하르콘: 수정 박힘
      case 7: return [0, tip ? ['m'] : t % 2 ? ['w', 'm', 'M'] : W2];                                            // 용린: 톱니
      case 8: return [0, tip ? ['w'] : t % 2 ? ['w', 'w'] : W2];                                                  // 성광: 빛나는 칼날
      default: return [-1, tip ? ['.', 'w'] : t === len - 2 ? ['.', 'w', 'm'] : ['w', 'w', 'm', 'M']];           // 신성: 넓고 하얀 대검
    }
  };
}
// 칼날 옆에 붙는 장식 (수정 가시, 반짝이)
function bladeExtras(g, tier, x0, y0, len) {
  if (tier === 6) for (const t of [2, 5]) { if (t >= len - 1) continue; const x = x0 + t, y = y0 - t; gP(g, x - 1, y - 1, 'c'); gP(g, x + 2, y + 1, 'z'); }
  if (tier === 8) for (const [x, y] of [[x0 + 2, y0 - 6], [x0 + 8, y0 - 2], [x0 + 5, y0 - 8], [x0 - 2, y0 - 3]]) gP(g, x, y, 'W');
}
// 손잡이 막이 모양
function guardDraw(g, tier, cx, cy, small) {
  const n = small ? 1 : 2;
  switch (tier) {
    case 0: gArm(g, cx, cy, 1, 'B'); break;
    case 1: gArm(g, cx, cy, 1, 'M'); gP(g, cx - 1, cy, 'M'); gP(g, cx, cy + 1, 'M'); break;
    case 2: gArm(g, cx, cy, n, 'z'); break;
    case 3: gArm(g, cx, cy, n, 'z'); gP(g, cx - n, cy - n - 1, 'z'); gP(g, cx + n + 1, cy + n, 'z'); break;          // 끝이 말린 막이
    case 4: gArm(g, cx, cy, n + 1, 'y'); gP(g, cx, cy, 'c'); gP(g, cx - n - 1, cy - n - 1, 'c'); gP(g, cx + n + 1, cy + n + 1, 'c'); break;
    case 5: gArm(g, cx, cy, n, 'z'); gP(g, cx - n, cy - n - 1, 'z'); gP(g, cx - n + 1, cy - n - 2, 'z'); gP(g, cx + n + 1, cy + n, 'z'); gP(g, cx + n + 2, cy + n - 1, 'z'); break;   // 초승달
    case 6: gArm(g, cx, cy, n, 'z'); gP(g, cx - n - 1, cy - n - 1, 'c'); gP(g, cx + n + 1, cy + n + 1, 'c'); gP(g, cx - n - 1, cy - n, 'c'); gP(g, cx + n, cy + n + 1, 'c'); break;
    case 7: gArm(g, cx, cy, n, 'y'); gP(g, cx, cy, 'c'); gP(g, cx - n - 1, cy - n + 1, 'y'); gP(g, cx - n, cy - n + 2, 'y'); gP(g, cx + n - 1, cy + n + 1, 'y'); gP(g, cx + n - 2, cy + n + 2, 'y'); break;   // 뿔 모양
    case 8: gArm(g, cx, cy, n, 'w'); gP(g, cx, cy, 'c'); gP(g, cx - 1, cy + 1, 'w'); gP(g, cx + 1, cy - 1, 'w'); gP(g, cx - n - 1, cy - n - 1, 'W'); gP(g, cx + n + 1, cy + n + 1, 'W'); break;   // 별
    default: {   // 신성: 날개
      gArm(g, cx, cy, n, 'y'); gP(g, cx, cy, 'c');
      const L = [cx - n, cy - n], R = [cx + n, cy + n];
      for (const [dx, dy] of [[-1, 0], [-1, -1], [0, -1], [-2, -1], [-1, -2], [-2, -2], [-3, -2]]) gP(g, L[0] + dx, L[1] + dy, 'f');
      for (const [dx, dy] of [[0, 1], [1, 1], [1, 0], [1, 2], [2, 1], [2, 2], [2, 3]]) gP(g, R[0] + dx, R[1] + dy, 'f');
    }
  }
}
function pommelDraw(g, tier, x, y) {
  const ch = ['B', 'M', 'c', 'c', 'c', 'z', 'c', 'y', 'c', 'y'][tier];
  gP(g, x, y, ch);
  if (tier === 7) { gP(g, x - 1, y + 1, 'M'); }
  if (tier === 9) { gP(g, x - 1, y, 'y'); gP(g, x, y + 1, 'y'); }
}
const GRIPS = [['z', 'B'], ['b', 'z'], ['b'], ['B', 'z'], ['B', 'y'], ['z', 'b'], ['B', 'c'], ['B', 'M'], ['B', 'w'], ['y', 'B']];

function gearSword(tier, dagger) {
  const g = gGrid();
  const L = dagger ? [4, 4, 5, 5, 5, 5, 5, 6, 6, 5][tier] : [8, 7, 9, 9, 8, 9, 9, 9, 9, 8][tier];
  const gx = dagger ? 6 : 4, gy = dagger ? 10 : 11;
  gBlade(g, gx + 1, gy - 1, L, bladeCells(tier, L));
  bladeExtras(g, tier, gx + 1, gy - 1, L);
  guardDraw(g, tier, gx, gy, dagger);
  gGrip(g, gx, gy, 2, GRIPS[tier]);
  pommelDraw(g, tier, gx - 3, gy + 3);
  return g;
}

// ---------- 창 ----------
function gearSpear(tier) {
  const g = gGrid();
  const shaft = tier <= 1 ? 'b' : tier >= 8 ? 'y' : tier >= 4 ? 'M' : 'b';
  for (let i = 0; i < 9; i++) gP(g, 1 + i, 14 - i, i % 4 === 3 && tier >= 4 ? 'z' : shaft);
  const hx = 10, hy = 5;
  if (tier === 0) { gBlade(g, hx, hy, 3, t => [0, t === 2 ? ['B'] : ['m', 'M']]); gP(g, hx - 1, hy + 1, 'z'); gP(g, hx - 2, hy + 2, 'z'); return g; }   // 깎은 나무창
  const len = [0, 4, 4, 5, 4, 5, 4, 5, 5, 4][tier];
  gBlade(g, hx, hy, len, tier === 1 ? (t => [0, t === len - 1 ? ['M'] : ['m', 'M', t === 1 ? 'M' : '.'].filter(c => c !== '.')]) : bladeCells(tier, len));
  bladeExtras(g, tier, hx, hy, len);
  // 이음새
  if (tier === 1) { gP(g, hx - 1, hy + 1, 'z'); gP(g, hx - 1, hy, 'z'); }
  else if (tier === 3) { gP(g, hx - 1, hy + 1, 'z'); gP(g, hx - 2, hy + 3, 'c'); gP(g, hx - 3, hy + 3, 'c'); }   // 술 장식
  else if (tier === 4) { gArm(g, hx - 1, hy + 1, 2, 'y'); gP(g, hx - 1, hy + 1, 'c'); }                          // 날개 달린 창날
  else if (tier === 5) { gP(g, hx - 1, hy + 1, 'z'); gP(g, hx - 2, hy, 'z'); gP(g, hx, hy + 2, 'z'); }
  else if (tier === 6) { gArm(g, hx - 1, hy + 1, 1, 'c'); gP(g, hx - 3, hy - 1, 'c'); gP(g, hx + 1, hy + 3, 'c'); }  // 삼지창 느낌
  else if (tier === 7) { gP(g, hx - 1, hy + 1, 'y'); gP(g, hx - 2, hy, 'm'); gP(g, hx - 3, hy, 'M'); gP(g, hx - 3, hy - 1, 'm'); }   // 갈고리
  else if (tier === 8) guardDraw(g, 8, hx - 1, hy + 1, true);
  else if (tier === 9) guardDraw(g, 9, hx - 1, hy + 1, true);
  else gP(g, hx - 1, hy + 1, 'c');
  return g;
}

// ---------- 도끼 (자루 + 티어별 도끼머리) ----------
const AXE_HEADS = [   // [그림, x, y] · 자루 끝은 (10,5)
  [['....mm..', '...mmmM.', '..zmMMM.', '..zMMM..', '...M....'], 7, 2],                                 // 0 나무: 투박한 쐐기 + 끈
  [['....mmm.', '...mmmMM', '..zmmmMM', '..zzMMM.', '...MMM..'], 7, 2],                                 // 1 돌: 묶은 돌덩이
  [['.....mm.', '....wmmM', '...Bwmmm', '...BwmmM', '....wmMM', '.....MM.'], 7, 1],                    // 2 철: 외날
  [['....wm..', '...Bwm..', '...Bwmm.', '....wmmM', '....wmmM', '.....mMM', '......M.'], 7, 1],        // 3 은: 수염 도끼
  [['.mm...mm', 'mwmmymmM', 'mwmmcmmM', 'mwmmymmM', '.mm...MM'], 6, 2],                                 // 4 금: 양날
  [['.....wm', '....wm.', '...wm..', '..ywm..', '...wm..', '....wm.', '.....wm'], 8, 1],               // 5 미스릴: 초승달
  [['...c..c.', '....cmc.', '..cwmmmc', '...wmmc.', '..cwmmmc', '....cMc.', '...c..c.'], 7, 1],        // 6 오리하르콘: 수정
  [['m......m', 'mm....mM', 'wmm.ymmM', 'wmmycmmM', 'wmm.ymmM', 'mm....MM', 'm......M'], 6, 1],        // 7 용린: 가시 양날
  [['.W..ww..', '...wwmm.', '..ywwmmm', '...wwmm.', '.W..mm.W'], 7, 2],                                 // 8 성광: 빛 도끼
  [['f......f', 'ff.mm.ff', 'fwmmymMf', 'fwmycmMf', 'fwmmymMf', 'ff.mm.Mf', 'f......f'], 6, 1],        // 9 신성: 날개 양날
];
function gearAxe(tier) {
  const g = gGrid();
  const shaft = tier >= 4 ? 'B' : 'b';
  for (let i = 0; i < 11; i++) gP(g, 1 + i, 14 - i, shaft);
  if (tier >= 8) gP(g, 1, 14, 'c');
  const [h, ox, oy] = AXE_HEADS[tier];
  gStamp(g, h, ox, oy);
  return g;
}

// ---------- 활 ----------
function gearBow(tier) {
  const g = gGrid();
  // 활대 (위아래 대칭 곡선)
  const top = [[5, 1], [6, 2], [7, 3], [8, 4], [8, 5], [9, 6]], mid = [9, 7];
  const limb = tier >= 4 ? 'm' : tier === 0 ? 'b' : 'm';
  for (const [x, y] of top) { gP(g, x, y, limb); gP(g, x, 14 - y, limb === 'm' ? 'M' : 'B'); }
  gP(g, mid[0], mid[1], 'c');
  gP(g, mid[0] + 1, mid[1], tier >= 4 ? 'y' : 'B');
  for (let y = 1; y <= 13; y++) gP(g, 4, y, 'S');   // 시위
  // 끝 장식
  const tips = {
    1: [[4, 0, 'M'], [4, 14, 'M'], [5, 0, 'M'], [5, 14, 'M']],
    2: [[4, 1, 'z'], [4, 13, 'z']],
    3: [[5, 0, 'w'], [5, 14, 'w'], [9, 5, 'w']],
    4: [[4, 0, 'y'], [3, 0, 'y'], [4, 14, 'y'], [3, 14, 'y']],
    5: [[6, 1, 'z'], [6, 0, 'z'], [6, 13, 'z'], [6, 14, 'z']],
    6: [[5, 0, 'c'], [6, 1, 'c'], [5, 14, 'c'], [6, 13, 'c'], [10, 4, 'c'], [10, 10, 'c']],
    7: [[4, 0, 'y'], [3, 1, 'y'], [4, 14, 'y'], [3, 13, 'y'], [9, 3, 'M'], [10, 4, 'M'], [9, 11, 'M'], [10, 10, 'M']],
    8: [[5, 0, 'w'], [5, 14, 'w'], [11, 7, 'W'], [7, 0, 'W'], [7, 14, 'W']],
    9: [[9, 2, 'f'], [10, 3, 'f'], [10, 2, 'f'], [11, 3, 'f'], [9, 12, 'f'], [10, 11, 'f'], [10, 12, 'f'], [11, 11, 'f'], [10, 4, 'f'], [10, 10, 'f']],
  }[tier] || [];
  for (const [x, y, c] of tips) gP(g, x, y, c);
  if (tier === 0) { gP(g, 8, 5, 'B'); gP(g, 8, 9, 'B'); }   // 나무 옹이
  if (tier === 2 || tier === 3) { gP(g, 9, 8, 'z'); gP(g, 9, 6, 'z'); }
  return g;
}

// ---------- 투구 (왼쪽 절반만 그려요) ----------
const HELM_HALF = [
  ['........', '........', '........', '........', '.....zzz', '....mmmm', '...mwmmm', '...mmmmm', '...MMMMM', '...z....', '...z....', '........'],                               // 0 가죽 모자
  ['........', '........', '........', '...MMMMM', '...mmmmm', '...mwmmm', '...mmmmm', '...mMMMM', '...mm...', '...mmMM.', '...MMMMM', '........'],                             // 1 돌 투구 (눈구멍)
  ['........', '........', '......mm', '....mmmm', '...mmwwm', '..mmwmmm', '..mwmmmm', '..mmmmmm', '..Mzzzzz', '..Mm....', '..MMm...', '...MM...'],                           // 2 철 투구
  ['.......c', '......cc', '......mm', '....mmmm', '...mwwmm', '..mmwmmm', '..mwmmmm', '..mmmmmz', '..MMMMMz', '..Mm....', '..MMm...', '...MM...'],                           // 3 은 투구 + 깃털 장식
  ['..y..y.y', '..yy.yyy', '..yyyyyy', '...mmmmm', '..mwwmmm', '..mwmmmm', '..mmmmmc', '..mmmmmm', '..yyyyyy', '..Mm....', '..MMm...', '...MM...'],                           // 4 금 왕관 투구
  ['z.......', 'zz......', '.zz...mm', '..zzmmmm', '...mwwmm', '..mmwmmm', '..mwmmmm', '..mmmmmc', '..MMMMMM', '...m....', '...Mm...', '........'],                         // 5 미스릴 요정 투구
  ['.......c', '...c..cc', '...cc.cm', '....mmmm', '...mwwmm', '..mmwmmm', '..mwmmmm', '..mmmmmc', '..zzzzzz', '..Mm....', '..MMm...', '...MM...'],                         // 6 오리하르콘 수정 가시
  ['m.......', 'mM......', '.mM...mm', '.mMmmmmm', '..mmwwmm', '..mmwmmm', '..mwmmmm', '..mmmmmy', '..MMMMMc', '..MmM...', '..MMm.M.', '...MM...'],                         // 7 용린 뿔 투구
  ['W..W...W', '.W..ww..', '....wwmm', '....mmmm', '...mwwmm', '..mmwmmm', '..mwmmmm', '..mmmmmc', '..wwwwww', '..Mm....', '..MMm...', '...MM...'],                         // 8 성광 빛살 투구
  ['....yyyy', '...y....', 'f.....mm', 'ff..mmmm', 'fff.wwmm', 'ffmmwmmm', '.fmwmmmm', '..mmmmmc', '..yyyyyy', '..Mm....', '..MMm...', '...MM...'],                       // 9 신성 날개 투구 + 헤일로
];
// ---------- 갑옷 ----------
const ARMOR_HALF = [
  ['........', '........', '..bb...b', '.bmmb.bm', '.bmmmmmm', '..bmmmmm', '...mmmmz', '...mmmmm', '...mmmmz', '...mmmmm', '...zzzzz', '...MMMMM'],                       // 0 가죽 조끼 + 끈
  ['........', '........', '.MMM...M', 'MmmmMMMm', 'Mmmmmmmm', 'MMmMmmmm', '...mmmMm', '...MMMMM', '...mmmmm', '...mmMmm', '...mmmmm', '...MMMMM'],                       // 1 돌 판갑
  ['........', '........', '..mmm...', '.mmwmmmm', '.mwmmmmm', '.mmmmmmm', '...mMmmc', '...mmmmm', '...mMmmm', '...mmmmm', '...mmmmm', '...MMMMM'],                       // 2 철 갑옷 + 리벳
  ['........', '........', '..mmm...', '.mwwmmmm', '.mwmMmMm', '.mmMmMmM', '...MmMmc', '...mMmMm', '...MmMmM', '...mMmMm', '...MmMmM', '...MMMMM'],                       // 3 은 사슬 갑옷
  ['........', '........', '..yyy...', '.ymwmyyy', '.ymmmmmm', '.yymmmmm', '...ymmmc', '...ymmmc', '...ymmmm', '...ymmmm', '...yyyyy', '...MMMMM'],                       // 4 금 장식 갑옷
  ['........', 'z.......', 'zz.mm...', '.zmwmmmm', '.mwmmmmm', '..mmmzmm', '...mmzmc', '...mmmzm', '...mmmmz', '...mmmmm', '...mmmmm', '...MMMMM'],                       // 5 미스릴 잎사귀 갑옷
  ['........', '.c......', '.cc.c...', '.cmwmmmm', '.mwmmmmm', '.mmmmmmm', '...mmmmc', '...mmmcc', '...mmmmc', '...mmmmm', '...zzzzz', '...MMMMM'],                       // 6 오리하르콘 수정 어깨
  ['........', 'M.......', 'mM.m....', 'mmmwmmmm', '.mwMmMmm', '.mmmMmMm', '...MmMmc', '...mMmMy', '...MmMmM', '...mMmMm', '...yyyyy', '...MMMMM'],                       // 7 용린 비늘 + 가시 어깨
  ['W.......', '...W....', '..www...', '.wmwmmmm', '.mwmmmmw', '.mmmmmww', '...mmmwc', '...mmmmw', '...mmmmm', '...mmmmm', '...wwwww', '...MMMMM'],                       // 8 성광 별 문양
  ['f.......', 'ff......', 'fff.....', 'fffyyyyy', '.ffmwmmm', '..fmmmmm', '...mmmmc', '...mmmmy', '...mmmmm', '...mmmmm', '...yyyyy', '...MMMMM'],                       // 9 신성 날개 갑옷
];
// ---------- 반지 ----------
const RING_HALF = [
  ['........', '........', '........', '........', '........', '....bbbb', '...b....', '..b.....', '..b.....', '..b.....', '...b....', '....zbzb'],                       // 0 노끈 나무 반지
  ['........', '........', '........', '........', '......MM', '....mmmM', '...m....', '..m.....', '..m.....', '..M.....', '...M....', '....MMMM'],                       // 1 돌 반지
  ['........', '........', '........', '.......c', '......mc', '....mmmm', '...m....', '..m.....', '..m.....', '..m.....', '...M....', '....MMMM'],                       // 2 철 반지
  ['........', '........', '........', '......cc', '.....wcc', '....mmmm', '...m....', '..m.....', '..m.....', '..m.....', '...M....', '....MMMM'],                       // 3 은 반지
  ['........', '........', '.....y.c', '......cc', '.....ycc', '....yyyy', '...y....', '..y.....', '..y.....', '..y.....', '...y....', '....yyyy'],                       // 4 금 반지 + 큰 보석
  ['........', '........', '........', '....z..c', '.....zcc', '....mmmm', '...m....', '..mz....', '..m.....', '..mz....', '...m....', '....mmmm'],                       // 5 미스릴 잎 반지
  ['........', '.....c..', '....cc.c', '...cccwc', '....cccc', '....mmmm', '...m....', '..m.....', '..m.....', '..m.....', '...M....', '....MMMM'],                       // 6 수정 반지
  ['........', '........', '........', '.......c', '....mmyc', '...mmyyy', '..m.....', '..mM....', '..m.....', '..mM....', '...m....', '....mMmM'],                       // 7 용 반지
  ['.......W', '....W...', '.......w', '......ww', '.....wcc', '....mmmm', '...m....', '..m.....', '..m.....', '..m.....', '...M....', '....MMMM'],                       // 8 별 반지
  ['....yyyy', '...y....', '.......c', 'ff....cc', '.ff..wcc', '..ffmmmm', '...m....', '..m.....', '..m.....', '..m.....', '...M....', '....MMMM'],                       // 9 날개 반지
];
// ---------- 장갑 (전체 그림) ----------
const GLOVES_ART = [
  ['', '', '....z.z.z', '...mzmzmzm', '...mmmmmmmm', '...mmmmmmmm..m', '...mmmmmmmmmm', '...mmmmmmmmm', '....mmmmmmM', '....zzzzzzz', '....MMMMMMM'],                         // 0 천 감은 손
  ['', '', '...MMMMMM', '..MmmmmmmM', '..MmmmmmmmM', '..MmmmmmmmMMM', '..MmmmmmmmmM', '..MMmmmmmmM', '...MmmmmmM', '...MMMMMMMM', '...MMMMMMMM'],                         // 1 돌 건틀릿
  ['', '', '......mwm', '....mmmwmmm', '...mmmmmmmm', '...mmmmmmmm.mm', '...mmmmmmmmmm', '...mmmmmmmmm', '....mmmmmmM', '....ccccccc', '....MMMMMMM'],                         // 2 철
  ['', '', '......w', '.....mwm', '....mmwmm', '....mmmmmm.mm', '....mmmmmmmm', '....mmmmmmm', '....mmmmmM', '....zzczzz', '....MMMMMM'],                                         // 3 은 (날씬)
  ['', '', '....y.y.y', '...mymymym', '...mmmmmmmm', '...yyyyyyyy.mm', '...mmmmmmmmmm', '...mmmmmmmmm', '....mmmmmmM', '...yyyycyyyy', '....MMMMMMM'],                       // 4 금 (손가락 장식)
  ['', '', '......mwm', '....mmmwmmm', '...mmmmmmmm', '...mmmmmmmm.mm', '...mmmmmmmmmm', '...mmmmmmmmm', '..z.mmmmmmM.z', '..zzzzczzzzz', '....MMMMMMM'],                       // 5 미스릴 (잎 손목)
  ['', '...c.c.c', '...cmcmcm', '....mmmwmmm', '...mmmmmmmm', '...mmmmmmmm.mm', '...mmmmmmmmmm', '...mmmmmmmmm', '....mmmmmmM', '....zzczzzz', '....MMMMMMM'],                    // 6 오리하르콘 (주먹 가시)
  ['', '...m.m.m.m', '...m.m.m.m', '...mmmmmmm', '...mMmMmMmm', '...mmmmmmmm.mm', '...MmMmMmMmm', '...mmmmmmmmm', '....MmMmMmM', '....yyycyyy', '....MMMMMMM'],                    // 7 용린 (발톱)
  ['', '', '......mwm', '....mmmwmmm', '...mmmmwmmm', '...mmmwwwmm.mm', '...mmmmwmmmmm', '...mmmmmmmmm', '..W.mmmmmmM', '....wwwcwww', '....MMMMMMM.W'],                       // 8 성광 (별)
  ['', '', '......mwm', '....mmmwmmm', '...mmmmmmmm', '...mmmmmmmm.mm', '...mmmmmmmmmm', '..f.mmmmmmmm', '.ff.mmmmmmM', 'fff.yyycyyy', '.ff.MMMMMMM'],                         // 9 신성 (깃털 손목)
];
// ---------- 신발 ----------
const BOOTS_ART = [
  ['', '', '', '', '', '....z...z', '....zmmmz', '....mmmmm', '....zmmmmmz', '...mmmmmmmmm', '...BBBBBBBBB'],                                                                   // 0 샌들
  ['', '', '', '....MMMMM', '....mmmmM', '....mmmmM', '....mmmmM', '...MmmmmmMMM', '...mmmmmmmmmM', '..MmmmmmmmmmmM', '..MMMMMMMMMMMM'],                                       // 1 돌 나막신
  ['', '', '', '....mmwm', '....mmwm', '....mmmm', '....mmmm', '....cccc', '....mmmmmm', '...mmmmmmmm', '...MMMMMMMM'],                                                         // 2 철
  ['', '', '....mmwm', '....mmwm', '....mmwm', '....mmmm', '....mmmm', '....zzzz', '....mmmmmm', '...mmmmmmmmm', '...MMMMMMMMM'],                                               // 3 은 (목이 긺)
  ['', '', '', '...yyyyyy', '....mmwm', '....mmmm', '....mmmm', '....ycyy', '....mmmmmm', '...mmmmmmmm', '...yyyyyyyy'],                                                       // 4 금 (버클)
  ['', '', '', '...zmmwmz', '....mmwm', '....mmmm', '....mmmm', '....zzzz', '....mmmmmmm.m', '...mmmmmmmmmm', '...MMMMMMMMM'],                                                 // 5 미스릴 (말린 코)
  ['', '', '', '....mmwm', '..c.mmwm', '..cmmmmm', '...cmmmm', '..ccczzz', '....mmmmmm', '...mmmmmmmmc', '...MMMMMMMMc'],                                                     // 6 오리하르콘 (뒤꿈치 수정)
  ['', '', '', '..m.mmwm', '..mmmmwm', '...mMmMm', '....mMmM', '....yyyy', '....mMmMmM', '...mmmmmmmmm.', '...MMMMMMMm.m'],                                                   // 7 용린 (발톱 코)
  ['', '', '', '....mmwm', '..W.mmwm', '....mmwm', '....mwww', '....wcww', '....mmmmmm', '...mmmmmmmm.W', '...MMMMMMMM'],                                                     // 8 성광 (별 발목)
  ['', '', 'f...', 'ff..mmwm', 'fff.mmwm', '.ffmmmmm', '..fmmmmm', '....yyyy', '....mmmmmm', '...mmmmmmmm', '...yyyyyyyy'],                                                   // 9 신성 (날개 신발)
];

// v0.28 무한 등급: 신성 모양 + 무한 팔레트 + 뒤에 떠 있는 ∞ 문양
const INF_SIGIL = ['.WW.WW.', 'W..W..W', '.WW.WW.'];
function gearIconGrid(kind, tier) {
  if ((tier | 0) >= 10 && kind.startsWith('w_')) {
    const g = gearIconGrid(kind, 9);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 7; x++) if (INF_SIGIL[y][x] !== '.' && g[2 + y][2 + x] === '.') g[2 + y][2 + x] = 'W';
    return g;
  }
  tier = Math.max(0, Math.min(9, tier | 0));
  switch (kind) {
    case 'w_sword': return gearSword4(tier);
    case 'w_dagger': return gearDagger4(tier);
    case 'w_spear': return gearSpear4(tier);
    case 'w_axe': return gearAxe4(tier);
    case 'w_bow': return gearBow4(tier);
    case 'w_staff': return gearStaff4(tier);
    case 'helmet': { const g = gHalf(HELM_HALF[tier]); return shiftDown(g, 2); }
    case 'armor': { const g = gHalf(ARMOR_HALF[tier]); return shiftDown(g, 2); }
    case 'ring': { const g = gHalf(RING_HALF[tier]); return shiftDown(g, 2); }
    case 'gloves': { const g = gGrid(); gStamp(g, GLOVES_ART[tier], 0, 2); return g; }
    case 'boots': { const g = gGrid(); gStamp(g, BOOTS_ART[tier], 0, 2); return g; }
  }
  return null;
}
function shiftDown(g, n) { for (let i = 0; i < n; i++) { g.pop(); g.unshift(Array(16).fill('.')); } return g; }
const _gearRowCache = new Map();
function gearIconRows(kind, tier) {
  const key = kind + tier;
  if (!_gearRowCache.has(key)) { const g = gearIconGrid(kind, tier); _gearRowCache.set(key, g ? gRows(gOutline(g)) : null); }
  return _gearRowCache.get(key);
}
function infPal() {
  return { m: '#3b1d7a', M: '#1a0b3d', w: '#ff9ff3', c: rainbow(0), z: '#73eff7', f: '#e8d8ff', h: '#9a7cff', y: rainbow(3, 70), o: rainbow(6, 45), q: '#73eff7', W: '#ffffff', S: '#e8e6f0', B: '#1a0b3d', b: '#3b1d7a' };
}
// v0.34: 무한의 무기 강화 단계 (제작 +25 → +30 → +35 → +40, 5강마다 외형이 더 멋있어져요)
function infStage(lvl) { lvl = lvl | 0; return lvl >= 40 ? 3 : lvl >= 35 ? 2 : lvl >= 30 ? 1 : 0; }
function infPalStage(stage) {
  const p = infPal();
  // y·f = 칼날 색 (신성 모양 기반) · 단계마다 분홍 → 청록 → 새하얀 핵으로
  if (stage >= 1) { p.w = '#ffd1ff'; p.z = '#9b7cff'; p.h = '#b79cff'; p.y = '#ffb3f0'; p.f = '#f3e4ff'; }            // +30: 분홍빛이 짙어짐
  if (stage >= 2) { p.c = '#73eff7'; p.z = '#8affff'; p.m = '#4a2aa6'; p.M = '#241160'; p.o = '#73eff7'; p.y = '#9fe8ff'; p.f = '#dff4ff'; }  // +35: 청록 에너지
  if (stage >= 3) { p.w = '#ffffff'; p.c = '#fff4c2'; p.z = '#d8f7ff'; p.m = '#6a3dd6'; p.M = '#2a1570'; p.f = '#ffffff'; p.y = '#ffffff'; p.o = '#fff4c2'; }  // +40: 새하얀 핵
  return p;
}
const _infIconCache = new Map();
function infIconRows(kind, stage) {
  const key = kind + '|' + stage;
  if (!_infIconCache.has(key)) {
    const g = gearIconGrid(kind, 9);
    const stamp = (ox, oy) => { for (let y = 0; y < 3; y++) for (let x = 0; x < 7; x++) if (INF_SIGIL[y][x] !== '.' && g[oy + y] && g[oy + y][ox + x] === '.') g[oy + y][ox + x] = 'W'; };
    stamp(2, 2);                        // +25: 좌상단 ∞ (기본)
    if (stage >= 1) stamp(23, 2);       // +30: 우상단 ∞ 추가
    if (stage >= 2) stamp(2, 27);       // +35: 좌하단 ∞ 추가
    if (stage >= 3) stamp(23, 27);      // +40: 우하단 ∞ 추가 (사방 ∞ 후광)
    _infIconCache.set(key, gRows(gOutline(g)));
  }
  return _infIconCache.get(key);
}
function gearPal(tier, rarity) {
  const mat = MATERIALS[tier];
  if (tier >= 10) return { m: mat.m, M: mat.M, c: RARITIES[rarity].color, z: '#c9bcff', f: '#4a36b0', h: '#2a1d6e', q: '#ff4dd2', o: '#7d6bff', y: '#ece6ff', W: '#7ff7ff', S: '#e8e6f0', B: '#1a1240', b: '#2a1d6e', w: '#ffffff' };
  return { m: mat.m, M: mat.M, c: RARITIES[rarity].color, z: GEAR_TRIM[tier], f: '#fbfaf5', h: '#a9b8dc', q: '#41a6f6', o: '#c8902e', y: '#ffcd75', W: '#fff4c2', S: '#e8e6f0', B: '#5a3a1e', b: '#8b5a2b', w: tier === 9 ? '#ffffff' : '#f4f4f4' };
}

// =====================================================================
//  손에 든 무기 · 캐릭터가 입은 투구/갑옷 (게임 화면용 작은 그림)
// =====================================================================
function gPad(g) { const w = g[0].length; return [Array(w + 2).fill('.')].concat(g.map(r => ['.'].concat(r, ['.'])), [Array(w + 2).fill('.')]); }
// 세로 칼날 (위가 끝)
function heldBladeGrid(tier, dagger) {
  const len = dagger ? [3, 3, 3, 4, 3, 4, 3, 4, 4, 4][tier] : [6, 6, 7, 8, 7, 7, 7, 8, 8, 7][tier];
  const W = 7, cx = 3, g = gGrid(W, len + 4);
  for (let t = 0; t < len; t++) {
    const tip = t === 0;
    let cs, o = 0;
    switch (tier) {
      case 0: cs = tip ? ['M'] : ['m']; break;
      case 1: cs = tip ? ['M'] : ['m', 'M']; o = t % 2 ? 0 : -1; break;
      case 4: cs = tip ? ['y'] : ['m', 'y', 'M']; o = tip ? 0 : -1; break;
      case 5: { const w = [1, 1, 3, 3, 3, 1, 1, 1][t] || 1; cs = w === 3 ? ['w', 'm', 'M'] : [tip ? 'w' : 'm']; o = w === 3 ? -1 : 0; break; }
      case 9: cs = tip ? ['w'] : ['w', 'm', 'M']; o = tip ? 0 : -1; break;
      default: cs = [tip ? 'w' : tier === 3 || tier === 8 ? 'w' : 'm'];
    }
    cs.forEach((c, j) => gP(g, cx + o + j, t, c));
    if (tier === 6 && (t === 2 || t === 4)) gP(g, t === 2 ? cx - 1 : cx + 1, t, 'c');
    if (tier === 7 && t % 2 && !tip) gP(g, cx + 1, t, 'M');
    if (tier === 3 && !tip) gP(g, cx + 1, t, 'M');
  }
  if (tier === 8) { gP(g, cx - 2, 1, 'W'); gP(g, cx + 2, 3, 'W'); }
  const gy = len;
  const G = (xs, c) => xs.forEach(x => gP(g, cx + x, gy, c));
  switch (tier) {
    case 0: G([-1, 0, 1], 'B'); break;
    case 1: G([-1, 0, 1], 'M'); break;
    case 2: G([-1, 0, 1], 'y'); break;
    case 3: G([-2, -1, 0, 1, 2], 'z'); gP(g, cx - 2, gy - 1, 'z'); gP(g, cx + 2, gy - 1, 'z'); break;
    case 4: G([-2, -1, 1, 2], 'y'); G([0], 'c'); break;
    case 5: G([-1, 0, 1], 'z'); gP(g, cx - 2, gy - 1, 'z'); gP(g, cx + 2, gy - 1, 'z'); break;
    case 6: G([-1, 0, 1], 'z'); G([-2, 2], 'c'); break;
    case 7: G([-2, -1, 1, 2], 'y'); G([0], 'c'); gP(g, cx - 2, gy + 1, 'y'); gP(g, cx + 2, gy + 1, 'y'); break;
    case 8: G([-1, 1], 'w'); G([0], 'c'); gP(g, cx - 2, gy - 1, 'W'); gP(g, cx + 2, gy - 1, 'W'); break;
    default: G([-1, 1], 'y'); G([0], 'c'); for (const s of [-1, 1]) { gP(g, cx + 2 * s, gy, 'f'); gP(g, cx + 2 * s, gy - 1, 'f'); gP(g, cx + 3 * s, gy - 1, 'f'); gP(g, cx + 3 * s, gy - 2, 'f'); }
  }
  const grip = dagger ? 1 : 2;
  for (let i = 1; i <= grip; i++) gP(g, cx, gy + i, GRIPS[tier][(i - 1) % GRIPS[tier].length]);
  gP(g, cx, gy + grip + 1, ['B', 'M', 'c', 'c', 'c', 'z', 'c', 'y', 'c', 'y'][tier]);
  return { g, px: cx + 1 + 0.5, py: gy + 1 + 1.5 };
}
function heldSpearGrid(tier) {
  const W = 7, cx = 3, g = gGrid(W, 20);
  let y = 0;
  if (tier === 0) { gP(g, cx, 0, 'M'); gP(g, cx, 1, 'm'); gP(g, cx, 2, 'z'); y = 3; }
  else {
    const h = tier === 3 || tier === 7 ? 4 : 3;
    for (let t = 0; t < h; t++) {
      const wide = t === 1 && [1, 4, 5, 9].includes(tier);
      if (wide) { gP(g, cx - 1, t, 'm'); gP(g, cx, t, 'm'); gP(g, cx + 1, t, 'M'); } else gP(g, cx, t, t === 0 ? 'w' : 'm');
    }
    y = h;
    const C = { 1: [[0, 'z']], 2: [[0, 'c']], 3: [[0, 'z'], [-1, 'c']], 4: [[-1, 'y'], [0, 'c'], [1, 'y']], 5: [[-1, 'z'], [0, 'z'], [1, 'z']], 6: [[-1, 'c'], [0, 'z'], [1, 'c']],
      7: [[-1, 'y'], [0, 'c'], [1, 'y']], 8: [[-1, 'W'], [0, 'c'], [1, 'W']], 9: [[-1, 'f'], [0, 'c'], [1, 'f']] }[tier];
    for (const [dx, c] of C) gP(g, cx + dx, y, c);
    if (tier === 6) { gP(g, cx - 1, y - 1, 'c'); gP(g, cx + 1, y - 1, 'c'); }
    if (tier === 7) gP(g, cx - 1, 1, 'M');
    if (tier === 9) { gP(g, cx - 2, y - 1, 'f'); gP(g, cx + 2, y - 1, 'f'); }
    if (tier === 3) gP(g, cx - 1, y + 1, 'c');
    y++;
  }
  const shaft = tier <= 1 ? 'b' : tier >= 8 ? 'y' : tier >= 4 ? 'M' : 'b';
  for (let i = 0; i < 14; i++) gP(g, cx, y + i, shaft);
  return { g, px: cx + 1 + 0.5, py: 1 + y + 10 };
}
const HELD_AXE_HEADS = [
  [['mm', 'mM', 'M.'], 1], [['mmm', 'zzz', 'MMM'], 1], [['wmm', 'wmM', 'wMM'], 1], [['wm.', 'wmm', 'wmM', '.MM'], 1], [['mm.mm', 'mmcmM', 'mm.MM'], -2],
  [['.wm', 'wm.', '.wm'], 1], [['c.c', 'mmc', 'wmc', 'c.c'], 1], [['m...m', 'mmymM', 'm...M'], -2], [['Ww.', 'wwm', '.wmW'], 1], [['f...f', 'fmymf', 'f...f'], -2],
];
function heldAxeGrid(tier) {
  const W = 8, cx = 2, g = gGrid(W, 11);
  const shaft = tier >= 4 ? 'B' : 'b';
  for (let y = 0; y < 11; y++) gP(g, cx, y, shaft);
  const [h, ox] = HELD_AXE_HEADS[tier];
  gStamp(g, h, cx + ox, 0);
  if (tier >= 8) gP(g, cx, 10, 'c');
  return { g, px: cx + 1 + 0.5, py: 1 + 7.5 };
}
function heldBowGrid(tier) {
  const g = gGrid(6, 11);
  const limb = [[1, 0], [2, 1], [3, 2], [3, 3], [3, 4], [3, 5], [3, 6], [3, 7], [3, 8], [2, 9], [1, 10]];
  for (const [x, y] of limb) gP(g, x, y, y === 5 ? (tier >= 4 ? 'y' : 'B') : y < 5 ? 'm' : 'M');
  for (let y = 0; y <= 10; y++) gP(g, 0, y, 'S');
  const D = {
    0: [[3, 3, 'B']], 1: [[1, 0, 'M'], [1, 10, 'M'], [2, 0, 'M'], [2, 10, 'M']], 2: [[4, 5, 'z']], 3: [[2, 0, 'w'], [2, 10, 'w']],
    4: [[0, 0, 'y'], [0, 10, 'y'], [4, 5, 'c']], 5: [[2, 0, 'z'], [2, 10, 'z'], [4, 4, 'z'], [4, 6, 'z']], 6: [[2, 0, 'c'], [2, 10, 'c'], [4, 3, 'c'], [4, 7, 'c']],
    7: [[1, 0, 'y'], [0, 1, 'y'], [1, 10, 'y'], [0, 9, 'y'], [4, 2, 'M'], [4, 8, 'M']], 8: [[2, 0, 'w'], [2, 10, 'w'], [5, 5, 'W']],
    9: [[4, 2, 'f'], [4, 3, 'f'], [5, 2, 'f'], [4, 7, 'f'], [4, 8, 'f'], [5, 8, 'f'], [4, 5, 'c']],
  }[tier] || [];
  for (const [x, y, c] of D) gP(g, x, y, c);
  return { g, px: 4 + 0.5, py: 6.5 };
}
const _heldCache = new Map();
function gearHeld(type, tier) {
  tier = Math.max(0, Math.min(10, tier | 0));
  const key = type + tier;
  if (tier === 10) { if (!_heldCache.has(key)) _heldCache.set(key, gearHeld(type, 9)); return _heldCache.get(key); }
  if (!_heldCache.has(key)) {
    const r = type === 'sword' ? heldSword3(tier) : type === 'dagger' ? heldBladeGrid(tier, true) : type === 'spear' ? heldSpearGrid(tier) : type === 'axe' ? heldAxeGrid(tier) : type === 'bow' ? heldBowGrid(tier) : type === 'staff' ? heldStaffGrid(tier) : null;
    _heldCache.set(key, r ? { rows: gRows(gOutline(gPad(r.g))), px: r.px, py: r.py } : null);
  }
  return _heldCache.get(key);
}

// ---------- 캐릭터가 쓴 투구 (16×16 위 0~6줄) ----------
const HERO_HELMET_T = [
  ['................', '.....kkkkkk.....', '....kmmmmmmk....', '....kmwmmmmk....', '....kzzzzzzk....', '................', '................'],
  ['....kkkkkkkk....', '....kMMMMMMk....', '....kmmmmmmk....', '....kmwmmmmk....', '....kMMMMMMk....', '....kM....Mk....', '................'],
  null,   // 철: 기본 그림
  ['......kcck......', '.....kkkkkk.....', '....kmwmmmmk....', '....kmmmmmmk....', '....kMMMcMMk....', '.....M....M.....', '................'],
  ['....y.y..y.y....', '....kyyyyyyk....', '....kmmcmmmk....', '....kmwmmmmk....', '....kyyyyyyk....', '.....M....M.....', '................'],
  ['................', '..z..kkkkkk..z..', '..zzkmmmmmmkzz..', '...zkmwmmmmkz...', '....kMMMcMMk....', '.....M....M.....', '................'],
  ['......c..c......', '.....kckkck.....', '....kmmmmmmk....', '....kmwmmmmk....', '....kzzzczzk....', '.....M....M.....', '................'],
  ['..m..........m..', '...M.kkkkkk.M...', '...MkmmmmmmkM...', '....kmwmmmmk....', '....kMMMcMMk....', '.....M....M.....', '................'],
  ['...W.W.WW.W.W...', '.....kkkkkk.....', '....kmwwmmmk....', '....kmwmmmmk....', '....kwwwcwwk....', '.....M....M.....', '................'],
  ['......yyyy......', '.f...kkkkkk...f.', 'ff..kmmmmmmk..ff', 'fff.kmwmmmmk.fff', '.ff.kyyycyyk.ff.', '.....M....M.....', '................'],
];
// ---------- 캐릭터가 입은 갑옷 (줄 번호 → 그림) ----------
const HERO_ARMOR_T = [
  { 9: '....kmmmmmmk....', 10: '....kmmzzmmk....', 11: '....kmmzzmmk....', 12: '.....kzzzzk.....' },
  { 9: '..kMMmmmmmmMMk..', 10: '..kMmmmmmmmmMk..', 11: '...kmkmMmmkmk...', 12: '.....kMMMMk.....', 13: '....kMMMMMMk....' },
  null,
  { 9: '...kmmmmmmmmk...', 10: '...kmMmMmMmMk...', 11: '...kmkMmcmkmk...', 12: '.....kMmMmk.....', 13: '....kMMMMMMk....' },
  { 9: '...kyyyyyyyyk...', 10: '...kymmmwmmyk...', 11: '...kykmmcmkyk...', 12: '.....kyyyyk.....', 13: '....kMMMMMMk....' },
  { 8: '..z..........z..', 9: '..zkmmmmmmmmkz..', 10: '...kmMmmwmmMk...', 11: '...kmkmzcmkmk...', 12: '.....kMMMMk.....', 13: '....kMMMMMMk....' },
  { 8: '..c..........c..', 9: '..ckmmmmmmmmkc..', 10: '...kmcmmwmmck...', 11: '...kmkmmcmkmk...', 12: '.....kzzzzk.....', 13: '....kMMMMMMk....' },
  { 8: '..M..........M..', 9: '..mkmmmmmmmmkm..', 10: '...kmMmMmMmMk...', 11: '...kmkMmcMkmk...', 12: '.....kyyyyk.....', 13: '....kMMMMMMk....' },
  { 8: '..W..........W..', 9: '...kwwwwwwwwk...', 10: '...kmMmwwmmMk...', 11: '...kmkwwcwkmk...', 12: '.....kwwwwk.....', 13: '....kMMMMMMk....' },
  { 8: '..f..........f..', 9: '.ffkmmmmmmmmkff.', 10: 'ff.kmMmmwmmMk.ff', 11: 'f..kmkmmcmkmk..f', 12: '.....kyyyyk.....', 13: '....kMMMMMMk....' },
];
function heroHelmetRows(tier) { return HERO_HELMET_T[tier] || null; }
function heroArmorRows(tier) {
  const m = HERO_ARMOR_T[tier]; if (!m) return null;
  return Array.from({ length: 16 }, (_, i) => m[i] || '................');
}

// =====================================================================
//  v0.26.2: 검 (24×24, 사용자 스케치 기반)
//  넓은 칼날 + 안쪽 밝은 테두리 · 비스듬히 잘린 칼끝 · 네모 보석 막이
//  · 막이는 왼쪽(옆으로)과 아래쪽(아래로)이 칼날을 축으로 대칭 · 뾰족한 손잡이 끝
//  티어가 오를수록 칼날이 넓고 길어지고 막이가 화려해져요. 신성석은 대천사의 날개 검
// =====================================================================
const SW_L = [8, 9, 10, 10, 11, 11, 11, 12, 12, 12];   // 칼날 길이
const SW_W = [3, 4, 4, 5, 5, 6, 6, 6, 6, 7];            // 칼날 폭 (가로 칸)
// 막이 왼쪽 절반 ('+' = 보석 칸 가운데). 아래쪽은 칼날 축으로 뒤집어서 그려요
const SW_GUARD = [
  ['B.+'],
  ['MM.+', 'M...'],
  ['zzz.+', '.zz..'],
  ['z.....', 'zzzz.+', '.zzz..'],
  ['yy......', '.yy.....', '..yyyy.+', '...yyy..', '....y...'],
  ['.zz......', 'z..z.....', 'z...zzz.+', '.z..zzz..', '..z......'],
  ['c.c......', '.ccz.....', '..czzzz.+', '...czzz..', '....c....'],
  ['M........', 'mm..M....', '.mmyyM...', '..myyyy.+', '...myyy..', '....mM...', '.....M...'],
  ['W........', '.ww......', '..wwy....', '...yyyy.+', '..wyyy...', '.W..w....'],
  ['..f......', '.fh......', '.fhf.f...', 'fhff.fh..', 'fhfhffhf.', 'ffhffhffh', '.fffffffy', '..ffffyy.', '....yyy.+'],
];
function swordBladeRow(tier, t, L, bw) {
  const tipCut = L - t;          // 1 = 맨 끝 줄
  let w = bw;
  if (tier === 5) w = t < 2 ? bw - 2 : t > L - 4 ? bw - 1 : bw;   // 미스릴: 잎 모양
  if (tipCut <= 2) w = Math.max(1, w - (3 - tipCut) * 2);         // 비스듬히 잘린 칼끝
  const row = [];
  for (let j = 0; j < w; j++) {
    let c;
    if (tier === 0) c = j === w - 1 ? 'M' : t % 3 === 1 && j === 1 ? 'M' : 'm';
    else if (tier === 1) c = j === w - 1 ? 'M' : (t * 3 + j) % 5 === 0 ? 'M' : 'm';
    else {
      c = j === 0 ? 'm' : j === 1 ? 'w' : j === w - 1 ? 'M' : 'm';            // 바깥 테두리 · 안쪽 밝은 선 · 그림자
      if (w >= 5 && j === w - 2) c = 'M';
      if (w >= 5 && j === 2 && t < L - 2 && t > 0) c = tier === 4 || tier === 9 ? 'y' : tier === 8 ? 'w' : tier === 7 ? 'M' : tier === 6 ? 'c' : 'z';   // 가운데 홈
    }
    row.push(c);
  }
  if (tier === 1 && t % 3 === 0 && tipCut > 2) row.push('M');      // 돌: 들쭉날쭉
  if (tier === 7 && t % 2 === 0 && tipCut > 2) row.push('m');      // 용린: 톱니
  return row;
}
function gearSword24(tier) {
  const g = gGrid(24, 24), P = (x, y, c) => gP(g, x, y, c);
  const L = SW_L[tier], bw = SW_W[tier], gx = 8, gy = 14;
  // 칼날
  for (let t = -1; t < L; t++) {
    const y = gy - 2 - t, ax = gx + 2 + t, row = swordBladeRow(tier, Math.max(0, t), L, bw);
    const x0 = ax - Math.floor(bw / 2) + Math.max(0, bw - row.length);   // 칼끝은 오른쪽에 붙여서 비스듬히
    row.forEach((c, j) => P(x0 + j, y, c));
  }
  if (tier === 6) for (const t of [3, 6, 9]) { const y = gy - 2 - t, ax = gx + 2 + t; P(ax - 4, y - 1, 'c'); P(ax + 4, y + 1, 'c'); }
  // 손잡이 · 손잡이 끝
  const grip = GRIPS[tier], hl = 3;
  for (let i = 0; i < hl; i++) { P(gx - 2 - i, gy + 2 + i, grip[i % grip.length]); P(gx - 1 - i, gy + 2 + i, grip[(i + 1) % grip.length]); }
  const px = gx - 2 - hl, py = gy + 2 + hl, pc = ['B', 'M', 'z', 'z', 'y', 'z', 'c', 'y', 'w', 'y'][tier];
  P(px, py, pc); P(px + 1, py, pc);
  if (tier >= 2) { P(px - 1, py, pc); P(px, py + 1, pc); }
  if (tier >= 4) { P(px - 2, py - 1, pc); P(px + 1, py + 2, pc); P(px - 1, py + 1, 'c'); }
  if (tier >= 7) { P(px - 3, py - 1, pc); P(px + 1, py + 3, pc); }
  // 막이 (왼쪽 + 칼날 축으로 뒤집은 아래쪽)
  const st = SW_GUARD[tier];
  let rx = 0, ry = 0;
  st.forEach((r, y) => { const i = r.indexOf('+'); if (i >= 0) { rx = i; ry = y; } });
  st.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = r[x]; if (c === '.' || c === '+') continue; const dx = x - rx, dy = y - ry; P(gx + dx, gy + dy, c); P(gx - dy, gy - dx, c); } });
  const box = tier === 0 ? 'B' : tier === 1 ? 'M' : tier >= 4 && tier !== 6 ? 'y' : 'z';
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) P(gx + dx, gy + dy, box);
  P(gx, gy, tier <= 1 ? box : 'c');
  // 반짝이
  if (tier === 8) for (const [x, y] of [[13, 3], [21, 7], [10, 6], [19, 1], [16, 11]]) P(x, y, 'W');
  if (tier === 9) for (const [x, y] of [[13, 2], [22, 6], [10, 5], [19, 0], [17, 10], [2, 2], [11, 22]]) P(x, y, 'W');
  return g;
}

// v0.26.2: 손에 든 검 (세로) — 아이콘과 같은 디자인
function heldSword2(tier) {
  const W = 9, cx = 4;
  const len = [6, 6, 7, 7, 8, 8, 8, 8, 9, 9][tier], bw = [1, 2, 2, 2, 3, 3, 3, 3, 3, 3][tier];
  const g = gGrid(W, len + 6), P = (x, y, c) => gP(g, x, y, c);
  for (let t = 0; t < len; t++) {
    const tip = t === 0, w = tip ? Math.max(1, bw - 1) : bw;
    const x0 = cx - (bw >= 3 ? 1 : 0) + (bw - w);   // 칼끝은 비스듬히
    const cells = w === 1 ? [tier === 0 ? 'm' : 'w'] : w === 2 ? ['w', 'M'] : ['w', tier === 4 || tier === 9 ? 'y' : tier === 8 ? 'w' : 'm', 'M'];
    cells.forEach((c, j) => P(x0 + j, t, c));
    if (tier === 6 && (t === 2 || t === 5)) { P(cx - 2, t, 'c'); P(cx + 2, t + 1, 'c'); }
    if (tier === 7 && t % 2 === 1) P(cx + 2, t, 'm');
  }
  if (tier === 8) { P(cx - 3, 1, 'W'); P(cx + 3, 3, 'W'); P(cx - 3, 5, 'W'); }
  const gy = len, box = tier === 0 ? 'B' : tier === 1 ? 'M' : tier >= 4 && tier !== 6 ? 'y' : 'z';
  // 네모 막이
  for (let dx = -1; dx <= 1; dx++) P(cx + dx, gy, box);
  if (tier >= 2) P(cx, gy, 'c');
  // 양쪽 막이: 옆으로 뻗었다가 손 쪽(아래)으로 휘어요
  const arm = tier <= 1 ? box : tier >= 4 ? 'y' : 'z';
  const reach = [0, 1, 1, 2, 2, 2, 2, 3, 3, 0][tier], drop = [0, 0, 1, 1, 2, 2, 2, 2, 2, 0][tier];
  for (const s of [-1, 1]) {
    for (let i = 1; i <= reach; i++) P(cx + s * (1 + i), gy, arm);
    for (let j = 1; j <= drop; j++) P(cx + s * (1 + reach), gy + j, arm);
    if (tier === 7) P(cx + s * (2 + reach), gy - 1, 'M');
    if (tier === 6) P(cx + s * (1 + reach), gy - 1, 'c');
    if (tier === 8) P(cx + s * (2 + reach), gy - 1, 'W');
    if (tier === 9) { // 날개: 칼날 옆으로 솟아요
      for (const [dx, dy, c] of [[2, 0, 'f'], [3, 0, 'f'], [2, -1, 'f'], [3, -1, 'h'], [4, -1, 'f'], [3, -2, 'f'], [4, -2, 'f'], [4, -3, 'h'], [4, -4, 'f'], [3, -3, 'f']]) P(cx + s * dx, gy + dy, c);
      P(cx + s * 1, gy, 'y');
    }
  }
  // 손잡이 · 끝 장식
  const grip = GRIPS[tier];
  for (let i = 1; i <= 2; i++) P(cx, gy + i, grip[(i - 1) % grip.length]);
  const pc = ['B', 'M', 'z', 'z', 'y', 'z', 'c', 'y', 'w', 'y'][tier];
  P(cx, gy + 3, pc);
  if (tier >= 4) { P(cx - 1, gy + 3, pc); P(cx + 1, gy + 3, pc); P(cx, gy + 4, 'c'); }
  return { g, px: cx + 1 + 0.5, py: gy + 1 + 1.5 };
}

// =====================================================================
//  v0.26.3: 검 다시 그리기 (32×32) — 사용자 스케치 2장 + 대천사 검 그림 참고
//  · 칼날: 길고 넓게, 안쪽 밝은 선 · 칼끝은 비스듬히 잘림 (신성석은 날카로운 끝)
//  · 막이: 가운데 U자 받침 + 한쪽은 옆으로, 한쪽은 아래로 길게 뻗은 가는 가시 (손잡이 쪽으로 젖혀짐)
//  · 손잡이 끝: 화살촉 모양
//  · 신성석: 금 테두리·금 문양 하얀 칼날, 뒤로 젖힌 금빛 날개, 파란 보석, 금 격자 손잡이, 왕관 손잡이 끝
// =====================================================================
const SW3_L = [10, 11, 12, 13, 14, 14, 15, 15, 16, 16];
const SW3_W = [3, 4, 5, 5, 6, 6, 7, 7, 7, 7];
const SW3_SPIKE = [1, 3, 4, 5, 5, 6, 6, 7, 7, 0];
function sword3BladeRow(tier, t, L, bw) {
  const left = L - t;    // 1 = 맨 끝 줄
  let w = bw, align = 'right';
  if (tier === 9) { if (left <= 5) { w = Math.max(1, Math.ceil(bw * left / 6)); align = 'mid'; } }   // 날카로운 끝
  else if (left <= 3) w = Math.max(1, bw - (4 - left) * 2 + 1);                                     // 비스듬히 잘린 끝
  if (tier === 5 && t < 2) w = bw - 2;                                                                // 미스릴: 잎 모양 밑동
  const row = [];
  for (let j = 0; j < w; j++) {
    let c;
    if (tier === 9) {
      c = j === 0 || j === w - 1 ? 'y' : 'f';
      if (w >= 5 && j === Math.floor(w / 2)) c = t % 3 === 1 ? 'q' : 'y';     // 가운데 금 문양 + 파란 점
      else if (w >= 5 && (j === 1 || j === w - 2) && t % 4 === 2) c = 'y';     // 문양 가지
      else if (w >= 5 && j === w - 2) c = 'h';
    } else if (tier === 0) c = j === w - 1 ? 'M' : t % 3 === 1 && j === 1 ? 'M' : 'm';
    else if (tier === 1) c = j === w - 1 ? 'M' : (t * 3 + j) % 5 === 0 ? 'M' : 'm';
    else {
      c = j === 0 ? 'm' : j === 1 ? 'w' : j >= w - 2 ? 'M' : 'm';
      if (w >= 5 && j === Math.floor(w / 2) && t > 0 && left > 3) c = tier === 4 ? 'y' : tier === 8 ? 'w' : tier === 7 ? 'M' : tier === 6 ? 'c' : 'z';
    }
    row.push(c);
  }
  if (tier === 1 && t % 3 === 0 && left > 3) row.push('M');
  if (tier === 7 && t % 2 === 0 && left > 3) row.push('m');
  return { row, off: align === 'mid' ? Math.floor((bw - w) / 2) : bw - w };
}
function gearSword32(tier) {
  const N = 32, g = gGrid(N, N), P = (x, y, c) => gP(g, x, y, c);
  const L = SW3_L[tier], bw = SW3_W[tier], gx = 11, gy = 20;
  // 칼날
  for (let t = -1; t < L; t++) {
    const y = gy - 2 - t, ax = gx + 2 + t, { row, off } = sword3BladeRow(tier, Math.max(0, t), L, bw);
    const x0 = ax - Math.floor(bw / 2) + off;
    row.forEach((c, j) => P(x0 + j, y, c));
  }
  if (tier === 6) for (const t of [4, 8, 12]) { const y = gy - 2 - t, ax = gx + 2 + t; P(ax - 5, y - 1, 'c'); P(ax - 6, y - 2, 'c'); P(ax + 4, y + 1, 'c'); }
  // 손잡이 (2칸 굵기)
  const hl = 3, grip = tier === 9 ? ['f', 'y'] : GRIPS[tier];
  for (let i = 0; i < hl; i++) { P(gx - 2 - i, gy + 2 + i, grip[i % grip.length]); P(gx - 1 - i, gy + 2 + i, grip[(i + 1) % grip.length]); }
  // 손잡이 끝: 화살촉
  const ex = gx - 2 - hl, ey = gy + 2 + hl, pc = ['B', 'M', 'z', 'z', 'y', 'z', 'c', 'y', 'w', 'y'][tier];
  if (tier === 0) { P(ex, ey, pc); P(ex + 1, ey, pc); }
  else {
    const n = tier >= 4 ? 3 : 2;
    for (let i = 0; i <= n; i++) { P(ex - 1, ey - 1 + i, pc); P(ex - 1 + i, ey + n - 1 + (tier >= 4 ? 0 : 0), pc); }   // 두 갈래 미늘
    P(ex, ey, pc); P(ex, ey + 1, pc); P(ex + 1, ey + 1, pc);
    if (tier >= 4) { P(ex - 1, ey + n, pc); P(ex, ey + n - 1, tier === 9 ? 'q' : 'c'); }
    if (tier === 9) for (const [dx, dy] of [[-2, -2], [-3, 0], [-2, 3], [0, 4], [2, 5], [3, 3]]) P(ex + dx, ey + dy, 'y');   // 왕관 가시
  }
  // 막이: U자 받침 + 가시 (왼쪽 = 옆으로, 아래쪽은 칼날 축으로 뒤집기)
  const box = tier === 0 ? 'B' : tier === 1 ? 'M' : tier >= 4 && tier !== 6 ? 'y' : 'z';
  const half = [];   // [dx, dy, 색] (왼쪽 절반)
  const sp = SW3_SPIKE[tier];
  if (tier < 9) {
    const arm = tier <= 1 ? box : tier >= 4 ? 'y' : 'z';
    half.push([-2, -1, box], [-2, -2, box]);                                   // U자 받침 (칼날 밑을 감싸요)
    for (let i = 0; i < sp; i++) {
      half.push([-3 - i, 0, arm]);                                            // 가시 (끝으로 갈수록 가늘게)
      if (i < Math.ceil(sp * 0.5)) half.push([-3 - i, 1, arm]);
    }
    if (tier >= 3) half.push([-3, -1, arm], [-3, -2, arm], [-4, -3, arm]);      // 밑동의 작은 갈고리 (스케치의 ㄱ)
    if (tier >= 5) half.push([-3 - sp, -1, arm]);                             // 가시 끝이 살짝 위로
    if (tier === 6) half.push([-5, -1, 'c'], [-3 - sp, -2, 'c']);
    if (tier === 7) half.push([-5, 2, 'M'], [-7, 2, 'M'], [-3 - sp, -2, 'M']);   // 용 가시
    if (tier === 8) half.push([-3 - sp - 1, -2, 'W'], [-6, -2, 'W']);
  } else {
    // 대천사의 날개: 금빛 뼈대가 대각선으로 뻗고, 깃털은 손잡이 쪽으로 늘어져요 (반대쪽은 칼날 축으로 뒤집어서)
    const WING = [
      'yy.........',
      'fyy........',
      'ffyy.......',
      'fhfyy......',
      '.ffhyy.....',
      'fhffhyy....',
      '.ffhffyy...',
      'fffhffhyy..',
      '.fhfffffyy.',
      '...fhfff.y+',
    ];
    WING.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = r[x]; if (c !== '.' && c !== '+') half.push([x - 10, y - 9, c]); } });
    half.push([-2, -1, 'y'], [-2, -2, 'y']);
  }
  for (const [dx, dy, c] of half) { P(gx + dx, gy + dy, c); P(gx - dy, gy - dx, c); }
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) P(gx + dx, gy + dy, box);
  if (tier >= 2) { P(gx, gy, tier === 9 ? 'q' : 'c'); if (tier >= 4) { P(gx - 1, gy, tier === 9 ? 'q' : 'c'); P(gx, gy + 1, tier === 9 ? 'q' : 'c'); } }
  if (tier === 9) { P(gx - 1, gy - 1, 'w'); }
  // 반짝이
  if (tier === 8) for (const [x, y] of [[17, 4], [27, 9], [13, 9], [25, 1], [22, 15], [4, 14]]) P(x, y, 'W');
  if (tier === 9) for (const [x, y] of [[16, 3], [29, 9], [12, 8], [24, 0], [22, 16], [3, 8], [14, 30], [30, 3]]) P(x, y, 'W');
  return g;
}
// 손에 든 검 (세로)
function heldSword3(tier) {
  const W = 13, cx = 6;
  const len = [7, 7, 8, 8, 9, 9, 10, 10, 10, 11][tier], bw = [1, 2, 2, 2, 3, 3, 3, 3, 3, 3][tier];
  const g = gGrid(W, len + 7), P = (x, y, c) => gP(g, x, y, c);
  for (let t = 0; t < len; t++) {
    let w = bw, off = 0;
    if (t === 0 && bw >= 2) { w = 1; off = bw >= 3 ? 1 : 0; }   // 칼끝은 가운데로 뾰족하게
    const x0 = cx - (bw >= 3 ? 1 : 0) + off;
    let cells;
    if (tier === 9) cells = w === 1 ? ['f'] : ['y', t % 3 === 1 ? 'q' : 'f', 'y'];
    else cells = w === 1 ? [tier === 0 ? 'm' : 'w'] : w === 2 ? ['w', 'M'] : ['w', tier === 4 ? 'y' : tier === 8 ? 'w' : 'm', 'M'];
    cells.forEach((c, j) => P(x0 + j, t, c));
    if (tier === 6 && (t === 2 || t === 5)) { P(cx - 2, t, 'c'); P(cx + 2, t + 1, 'c'); }
    if (tier === 7 && t % 2 === 1) P(cx + 2, t, 'm');
  }
  if (tier === 8) { P(cx - 3, 1, 'W'); P(cx + 3, 3, 'W'); P(cx - 3, 6, 'W'); }
  if (tier === 9) { P(cx - 3, 2, 'W'); P(cx + 3, 0, 'W'); P(cx + 3, 6, 'W'); }
  const gy = len, box = tier === 0 ? 'B' : tier === 1 ? 'M' : tier >= 4 && tier !== 6 ? 'y' : 'z';
  for (let dx = -1; dx <= 1; dx++) P(cx + dx, gy, box);
  if (tier >= 2) P(cx, gy, tier === 9 ? 'q' : 'c');
  const arm = tier <= 1 ? box : tier >= 4 ? 'y' : 'z';
  const reach = [0, 1, 2, 2, 3, 3, 3, 4, 4, 0][tier];
  for (const s of [-1, 1]) {
    if (tier >= 2) P(cx + s * 2, gy - 1, box);                                   // U자 받침
    for (let i = 1; i <= reach; i++) P(cx + s * (1 + i), gy + Math.floor((i - 1) / 2), arm);   // 아래로 젖혀진 가시
    if (tier === 6) P(cx + s * (1 + reach), gy - 1, 'c');
    if (tier === 7) P(cx + s * (2 + reach), gy + 2, 'M');
    if (tier === 8) P(cx + s * (2 + reach), gy - 1, 'W');
    if (tier === 9) for (const [dx, dy, c] of [[2, 0, 'y'], [3, 1, 'y'], [4, 1, 'y'], [5, 2, 'f'], [2, -1, 'y'], [3, -1, 'y'], [4, 0, 'y'], [5, 0, 'f']]) P(cx + s * dx, gy + dy, c);   // 대각선으로 젖힌 금장식
  }
  const grip = tier === 9 ? ['f', 'y'] : GRIPS[tier];
  for (let i = 1; i <= 2; i++) P(cx, gy + i, grip[(i - 1) % grip.length]);
  const pc = ['B', 'M', 'z', 'z', 'y', 'z', 'c', 'y', 'w', 'y'][tier];
  P(cx, gy + 3, pc);
  if (tier >= 2) { P(cx - 1, gy + 4, pc); P(cx + 1, gy + 4, pc); P(cx, gy + 4, tier === 9 ? 'q' : pc); P(cx, gy + 5, pc); }   // 화살촉
  if (tier === 9) { P(cx - 2, gy + 3, 'y'); P(cx + 2, gy + 3, 'y'); }
  return { g, px: cx + 1 + 0.5, py: gy + 1 + 1.5 };
}

// v0.27: 검 v4 (32×32) — 양쪽 대각선 칼끝 · 정리된 손잡이 · 신성석은 대각선으로 젖힌 금장식
const SW4_L = [10, 11, 12, 13, 14, 14, 15, 15, 16, 16];
const SW4_W = [3, 4, 5, 5, 5, 6, 6, 6, 6, 6];
const SW4_SPIKE = [1, 3, 4, 5, 5, 6, 6, 7, 7, 7];
function sword4Row(tier, t, L, bw) {
  const left = L - t;   // 1 = 맨 끝
  const tipN = Math.ceil(bw / 2) + 1;             // 양쪽에서 깎이는 줄 수
  let w = bw;
  if (left <= tipN) w = Math.max(1, bw - 2 * (tipN - left + 1) + (bw % 2 ? 0 : 1));
  if (tier === 5 && t < 2) w = bw - 2;
  const row = [];
  for (let j = 0; j < w; j++) {
    let c;
    if (tier === 9) { c = j === 0 || j === w - 1 ? 'y' : 'f'; if (w >= 4 && j === Math.floor(w / 2)) c = t % 3 === 1 ? 'q' : 'y'; else if (w >= 5 && j === w - 2) c = 'h'; if (w <= 2) c = 'f'; }
    else if (tier === 0) c = j === w - 1 ? 'M' : t % 3 === 1 && j === 1 ? 'M' : 'm';
    else if (tier === 1) c = j === w - 1 ? 'M' : (t * 3 + j) % 5 === 0 ? 'M' : 'm';
    else {
      c = j === 0 ? 'm' : j === 1 ? 'w' : j >= w - 2 ? 'M' : 'm';
      if (w >= 5 && j === Math.floor(w / 2) && t > 0) c = tier === 4 ? 'y' : tier === 8 ? 'w' : tier === 7 ? 'M' : tier === 6 ? 'c' : 'z';
      if (w <= 2) c = j === 0 ? 'w' : 'm';
    }
    row.push(c);
  }
  if (tier === 7 && t % 2 === 0 && left > tipN) row.push('m');      // 용린 톱니
  return { row, off: Math.floor((bw - w) / 2) };
}
function gearSword4(tier) {
  const N = 32, g = gGrid(N, N), P = (x, y, c) => gP(g, x, y, c);
  const L = SW4_L[tier], bw = SW4_W[tier], gx = 11, gy = 20;
  for (let t = -1; t < L; t++) {
    const y = gy - 2 - t, ax = gx + 2 + t, { row, off } = sword4Row(tier, Math.max(0, t), L, bw);
    const x0 = ax - Math.floor(bw / 2) + off;
    row.forEach((c, j) => P(x0 + j, y, c));
  }
  if (tier === 6) for (const t of [4, 8]) { const y = gy - 2 - t, ax = gx + 2 + t; P(ax - 4, y - 1, 'c'); P(ax + 4, y + 1, 'c'); }
  // 손잡이 (1칸 굵기 + 감은 끈)
  const hl = 4, grip = tier === 9 ? ['f', 'y'] : GRIPS[tier];
  for (let i = 0; i < hl; i++) { P(gx - 2 - i, gy + 2 + i, grip[i % grip.length]); P(gx - 1 - i, gy + 2 + i, grip[(i + 1) % grip.length]); }
  // 손잡이 끝: 작은 화살촉 (손잡이와 한 칸 띄움 없이 깔끔하게)
  const ex = gx - 2 - hl, ey = gy + 2 + hl, pc = ['B', 'M', 'z', 'z', 'y', 'z', 'c', 'y', 'w', 'y'][tier];
  P(ex, ey, pc); P(ex + 1, ey, pc);
  if (tier >= 2) { P(ex - 1, ey + 1, pc); P(ex - 1, ey, pc); P(ex, ey + 1, pc); }
  if (tier >= 4) { P(ex - 1, ey - 1, pc); P(ex + 1, ey + 1, pc); P(ex - 2, ey + 2, tier === 9 ? 'q' : pc); }
  // 막이: 보석 칸 + 가는 가시 (가시와 손잡이 사이는 띄워요)
  const box = tier === 0 ? 'B' : tier === 1 ? 'M' : tier >= 4 && tier !== 6 ? 'y' : 'z';
  const arm = tier <= 1 ? box : tier >= 4 ? 'y' : 'z';
  const sp = SW4_SPIKE[tier], half = [];
  if (tier < 9) {
    // 가시: 밑동은 굵고(칼날 쪽으로 한 줄 더) 끝으로 갈수록 가늘게 · 손잡이와는 떨어져 있어요
    for (let i = 0; i < sp; i++) half.push([-2 - i, 0, i === sp - 1 && tier >= 4 ? 'w' : arm]);
    for (let i = 0; i < Math.ceil(sp / 2); i++) half.push([-2 - i, -1, tier >= 4 ? 'o' : arm]);
    if (tier >= 2) half.push([-2, -2, box]);                                 // U자 받침
    if (tier >= 4) half.push([-3, -2, 'y'], [-4, -3, 'y']);                  // 금: 밑동 갈고리
    if (tier >= 5) half.push([-2 - sp, 1, arm]);                             // 끝이 손잡이 쪽으로 살짝 젖혀짐
    if (tier === 5) half.push([-5, -3, 'z'], [-6, -4, 'z']);                 // 미스릴: 덩굴
    if (tier === 6) half.push([-5, -2, 'c'], [-6, -3, 'c'], [-3, -3, 'c']);  // 오리하르콘: 수정
    if (tier === 7) half.push([-5, -2, 'M'], [-6, -3, 'm'], [-7, -2, 'M'], [-8, -3, 'm']);   // 용린: 두 번째 가시
    if (tier === 8) half.push([-5, -2, 'w'], [-6, -3, 'w'], [-7, -4, 'W'], [-3 - sp, -1, 'W']);
  } else {
    // 신성: 금 칼날 2갈래가 손잡이 쪽으로 비스듬히(대각선) 젖혀져요 · 가늘고 날카롭게
    const blade = (bx, by, n, thick) => {
      for (let i = 0; i <= n; i++) {
        const x = bx - i, y = by + Math.floor(i / 3);
        half.push([x, y, i >= n - 1 ? 'f' : 'y']);
        if (i < thick) half.push([x, y - 1, 'y']);
      }
    };
    blade(-2, 0, 9, 3);     // 큰 날
    blade(-3, -3, 5, 1);    // 위 날
    half.push([-2, -1, 'y'], [-2, -2, 'y']);
  }
  for (const [dx, dy, c] of half) { P(gx + dx, gy + dy, c); P(gx - dy, gy - dx, c); }
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) P(gx + dx, gy + dy, box);
  if (tier >= 2) P(gx, gy, tier === 9 ? 'q' : 'c');
  if (tier === 8) for (const [x, y] of [[17, 4], [27, 9], [13, 9], [25, 1], [22, 15]]) P(x, y, 'W');
  if (tier === 9) for (const [x, y] of [[16, 3], [29, 9], [12, 7], [24, 0], [22, 15], [30, 3]]) P(x, y, 'W');
  return g;
}


// =====================================================================
//  v0.27: 다른 무기도 32칸으로 리메이크 (단검 · 도끼 · 창 · 활 · 지팡이)
//  공통: 티어가 오를수록 크고 화려하게 · 신성석은 하얀·금빛 + 파란 보석 + 뒤로 젖힌 금장식
// =====================================================================
const G32 = () => gGrid(32, 32);
// 대각선(오른쪽 위) 자루
function g32Shaft(g, x0, y0, n, chars, thick = true) {
  for (let i = 0; i < n; i++) { const c = chars[i % chars.length]; gP(g, x0 + i, y0 - i, c); if (thick) gP(g, x0 + i + 1, y0 - i, c === 'y' ? 'y' : c === 'f' ? 'h' : c); }
}
// 기울어진 좌표: a = 자루와 수직(오른쪽 아래 +), b = 자루 방향(오른쪽 위 +)
const g32ab = (x, y, hx, hy) => [(x - hx) + (y - hy), (x - hx) - (y - hy)];
// 신성 금장식: 기준점에서 손잡이 쪽으로 비스듬히 젖힌 금 칼날 (반대편은 자루 축으로 뒤집어요)
function g32Ornament(g, hx, hy, scale = 1) {
  const pts = [];
  const blade = (bx, by, n, thick) => { for (let i = 0; i <= n; i++) { const x = bx - i, y = by + Math.floor(i / 3); pts.push([x, y, i >= n - 1 ? 'f' : 'y']); if (i < thick) pts.push([x, y - 1, 'y']); } };
  blade(-2, 0, Math.round(7 * scale), 3); blade(-3, -3, Math.round(4 * scale), 1);
  for (const [dx, dy, c] of pts) { gP(g, hx + dx, hy + dy, c); gP(g, hx - dy, hy - dx, c); }
}

// ---------- 단검: 짧고 넓은 칼날 · 앞으로 휘는 막이 ----------
function gearDagger4(tier) {
  const g = G32(), P = (x, y, c) => gP(g, x, y, c);
  const L = [6, 7, 7, 8, 8, 9, 9, 9, 10, 10][tier], bw = [3, 3, 4, 4, 4, 5, 5, 5, 5, 5][tier], gx = 14, gy = 18;
  for (let t = -1; t < L; t++) {
    const { row, off } = sword4Row(tier, Math.max(0, t), L, bw);
    const y = gy - 2 - t, x0 = gx + 2 + t - Math.floor(bw / 2) + off;
    row.forEach((c, j) => P(x0 + j, y, c));
  }
  const hl = 5, grip = tier === 9 ? ['f', 'y'] : GRIPS[tier];
  for (let i = 0; i < hl; i++) { P(gx - 2 - i, gy + 2 + i, grip[i % grip.length]); P(gx - 1 - i, gy + 2 + i, grip[(i + 1) % grip.length]); }
  const ex = gx - 2 - hl, ey = gy + 2 + hl, pc = ['B', 'M', 'z', 'z', 'y', 'z', 'c', 'y', 'w', 'y'][tier];
  P(ex, ey, pc); P(ex + 1, ey, pc); if (tier >= 3) { P(ex - 1, ey + 1, pc); P(ex, ey + 1, tier >= 4 ? (tier === 9 ? 'q' : 'c') : pc); }
  const box = tier === 0 ? 'B' : tier === 1 ? 'M' : tier >= 4 && tier !== 6 ? 'y' : 'z', arm = tier <= 1 ? box : tier >= 4 ? 'y' : 'z';
  const half = [];
  if (tier < 9) {
    const sp = [1, 2, 3, 3, 4, 4, 4, 5, 5][tier];
    for (let i = 0; i < sp; i++) half.push([-2 - i, -Math.floor(i / 2), arm]);        // 앞(칼끝 쪽)으로 휘는 막이
    if (tier >= 3) half.push([-2 - sp, -Math.floor(sp / 2) - 1, tier >= 4 ? 'w' : arm]);
    if (tier === 6) half.push([-3, -2, 'c']);
    if (tier === 7) half.push([-3, 1, 'M'], [-4, 1, 'M']);
    if (tier === 8) half.push([-4, -3, 'W']);
  }
  for (const [dx, dy, c] of half) { P(gx + dx, gy + dy, c); P(gx - dy, gy - dx, c); }
  if (tier === 9) g32Ornament(g, gx, gy, 0.8);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) P(gx + dx, gy + dy, box);
  if (tier >= 2) P(gx, gy, tier === 9 ? 'q' : 'c');
  if (tier === 8) for (const [x, y] of [[18, 5], [26, 9], [14, 9]]) P(x, y, 'W');
  if (tier === 9) for (const [x, y] of [[19, 4], [27, 8], [14, 8], [24, 2]]) P(x, y, 'W');
  return g;
}

// ---------- 도끼: 부채꼴 도끼날 (금부터 양날) ----------
function gearAxe4(tier) {
  const g = G32(), P = (x, y, c) => gP(g, x, y, c);
  const hx = 19, hy = 12;
  const sh = tier === 9 ? ['f', 'f', 'y'] : tier >= 4 ? ['B', 'B', 'B', 'y'] : tier === 1 ? ['b', 'B'] : ['b'];
  g32Shaft(g, 3, 28, 19, sh);
  const A = [11, 12, 14, 15, 15, 16, 16, 17, 18, 19][tier], C = [10, 11, 14, 16, 16, 14, 16, 20, 18, 22][tier];
  const dbl = [4, 7, 9].includes(tier), sides = dbl ? [1, -1] : [1];
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const [a, b] = g32ab(x, y, hx, hy);
    for (const s of sides) {
      const ap = a * s, edge = A - (b * b) / C;
      if (ap < 2 || ap > edge || Math.abs(b) > 2 + (ap - 2) * (tier === 5 ? 1.5 : tier <= 1 ? 0.7 : 1.0)) continue;
      if (tier === 5 && ap < edge - 4) continue;   // 미스릴: 초승달
      let c;
      if (edge - ap < 2.2) c = tier === 9 ? 'y' : tier === 8 ? 'w' : 'w';
      else if (ap < 4) c = tier === 9 ? 'y' : tier >= 4 ? 'y' : tier === 1 ? 'z' : 'M';
      else c = tier === 9 ? (b < 0 ? 'h' : 'f') : b < 0 ? 'M' : 'm';
      if (tier === 0 && (x + y) % 3 === 0 && c === 'm') c = 'M';
      if (tier === 7 && edge - ap < 2.2 && (((b % 6) + 6) % 6 < 3)) c = 'M';   // 용린: 톱날
      P(x, y, c);
    }
  }
  // 위쪽 창끝 (미스릴부터)
  if (tier >= 5) for (let i = 2; i <= 4; i++) P(hx + i, hy - i, i === 4 ? 'w' : tier === 9 ? 'f' : 'm');
  if (tier === 6) for (const [dx, dy] of [[8, 6], [6, 8], [9, 3], [3, 9]]) P(hx + dx, hy + dy, 'c');
  if (tier === 7) for (const [dx, dy] of [[-9, -3], [-3, -9], [9, 3], [3, 9]]) P(hx + dx, hy + dy, 'M');
  if (tier === 9) g32Ornament(g, hx - 2, hy + 2, 0.7);
  // 자루 고리 · 보석
  P(hx, hy, tier === 9 ? 'q' : tier >= 2 ? 'c' : 'B');
  if (tier >= 4) { P(hx - 1, hy + 1, 'y'); P(hx + 1, hy - 1, 'y'); }
  if (tier >= 3) { P(3, 28, tier === 9 ? 'y' : 'z'); P(2, 29, tier >= 4 ? 'y' : 'z'); }
  if (tier === 8) for (const [x, y] of [[26, 4], [12, 6], [28, 14]]) P(x, y, 'W');
  if (tier === 9) for (const [x, y] of [[27, 3], [11, 5], [29, 15], [22, 0]]) P(x, y, 'W');
  return g;
}

// ---------- 창: 나뭇잎 창날 · 날개 달린 이음새 ----------
function gearSpear4(tier) {
  const g = G32(), P = (x, y, c) => gP(g, x, y, c);
  const sh = tier === 9 ? ['f', 'f', 'y'] : tier >= 4 ? ['M', 'M', 'M', 'y'] : ['b'];
  g32Shaft(g, 2, 29, 20, sh, false);
  const hx = 21, hy = 10;
  if (tier === 0) { for (let i = 0; i < 4; i++) P(hx + i, hy - i, i === 3 ? 'M' : 'm'); P(hx - 1, hy + 1, 'z'); P(hx - 2, hy + 2, 'z'); return g; }
  const Lb = [0, 8, 9, 12, 10, 11, 10, 12, 13, 13][tier], H = [0, 3.6, 3.2, 2.8, 3.8, 3.8, 3.4, 3.6, 3.8, 4.2][tier];
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const [a, b] = g32ab(x, y, hx, hy);
    if (b < 0 || b > Lb * 2) continue;
    const u = b / (Lb * 2), prof = H * 2 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), tier === 3 ? 1.4 : 0.8) * (1 - u * 0.35);
    if (Math.abs(a) > prof) continue;
    let c = Math.abs(a) < 0.8 ? (tier === 9 ? 'y' : 'w') : a < 0 ? (tier === 9 ? 'f' : 'm') : (tier === 9 ? 'h' : 'M');
    if (tier === 7 && Math.abs(a) > prof - 1.2 && (b % 4 < 2)) c = 'M';
    if (tier === 6 && Math.abs(a) > prof - 1.2) c = 'c';
    P(x, y, c);
  }
  // 이음새 (자루와 창날 사이)
  const col = tier === 9 ? 'y' : tier >= 4 ? 'y' : 'z';
  P(hx - 1, hy + 1, col); P(hx, hy, col); P(hx - 2, hy + 2, col);
  if (tier === 3) { P(hx - 3, hy + 4, 'c'); P(hx - 4, hy + 4, 'c'); P(hx - 3, hy + 5, 'c'); }      // 술
  const wings = { 4: 3, 6: 3, 7: 4, 8: 3 }[tier];
  if (wings) for (let i = 1; i <= wings; i++) { const c = tier === 6 ? 'c' : tier === 7 ? 'M' : tier === 8 ? 'w' : 'y'; P(hx - 1 - i, hy + 1 - i + (i > 2 ? 1 : 0), c); P(hx - 1 + i - (i > 2 ? 1 : 0), hy + 1 + i, c); }
  if (tier === 7) { P(hx - 6, hy - 1, 'm'); P(hx + 1, hy + 6, 'm'); }
  if (tier === 9) g32Ornament(g, hx - 1, hy + 1, 0.75);
  P(hx - 1, hy + 1, tier === 9 ? 'q' : tier >= 2 ? 'c' : col);
  if (tier === 8) for (const [x, y] of [[29, 2], [24, 9], [30, 9], [18, 3]]) P(x, y, 'W');
  if (tier === 9) for (const [x, y] of [[30, 1], [24, 8], [31, 8], [17, 2]]) P(x, y, 'W');
  return g;
}

// ---------- 활: 곡선 활대 · 끝 장식 · 손잡이 보석 ----------
function gearBow4(tier) {
  const g = G32(), P = (x, y, c) => gP(g, x, y, c);
  const top = 2, bot = 29, sx = 8, D = [7, 8, 9, 9, 10, 10, 10, 11, 11, 12][tier], mid = (top + bot) / 2;
  for (let y = top; y <= bot; y++) P(sx, y, 'S');   // 시위
  let prev = null;
  for (let y = top; y <= bot; y++) {
    const u = (y - mid) / (mid - top), x = sx + 1 + Math.round(D * (1 - u * u) * (tier === 7 || tier === 3 ? 1 - 0.15 * Math.abs(Math.sin(u * Math.PI)) : 1));
    const body = tier === 9 ? 'f' : tier === 0 ? 'b' : 'm', shade = tier === 9 ? 'y' : tier === 0 ? 'B' : 'M';
    P(x, y, body); P(x + 1, y, shade);
    if (Math.abs(u) < 0.55 && tier >= 2) P(x + 2, y, shade);
    if (prev !== null && Math.abs(prev - x) > 1) for (let k = Math.min(prev, x); k <= Math.max(prev, x); k++) P(k, y, body);
    prev = x;
  }
  // 손잡이
  const gxp = sx + 1 + D;
  for (let y = Math.round(mid) - 2; y <= Math.round(mid) + 2; y++) { P(gxp, y, tier >= 4 ? 'y' : 'B'); P(gxp + 1, y, tier >= 4 ? 'o' : 'B'); }
  if (tier >= 2) P(gxp, Math.round(mid), tier === 9 ? 'q' : 'c');
  // 끝 장식 (위아래 대칭)
  const tipX = sx + 1;
  const deco = {
    1: [[0, -1, 'M'], [1, -1, 'M']], 2: [[-1, 0, 'z']], 3: [[-1, -1, 'w'], [-2, 0, 'w']],
    4: [[-1, -1, 'y'], [-2, -1, 'y'], [0, -2, 'y']], 5: [[-1, -1, 'z'], [-2, -2, 'z'], [1, 1, 'z']],
    6: [[-1, -1, 'c'], [-1, -2, 'c'], [1, -1, 'c']], 7: [[-1, -1, 'y'], [-2, -1, 'y'], [-3, 0, 'y'], [1, 0, 'M'], [2, 1, 'M']],
    8: [[-1, -1, 'w'], [0, -2, 'W'], [-2, 1, 'W']],
    9: [[1, -1, 'y'], [2, -1, 'y'], [3, 0, 'y'], [4, 0, 'f'], [2, 0, 'y'], [-1, -1, 'y'], [-1, -2, 'f']],
  }[tier] || [];
  for (const [dx, dy, c] of deco) { P(tipX + dx, top + dy, c); P(tipX + dx, bot - dy, c); }
  // 신성: 손잡이에서 뒤로(오른쪽) 젖힌 금장식
  if (tier === 9) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { P(gxp + 2 + i, Math.round(mid) + s * (2 + Math.floor(i / 2)), i >= 4 ? 'f' : 'y'); if (i < 2) P(gxp + 2 + i, Math.round(mid) + s * (1 + Math.floor(i / 2)), 'y'); }
  if (tier === 8) for (const [x, y] of [[3, 6], [4, 24], [24, 15], [20, 5]]) P(x, y, 'W');
  if (tier === 9) for (const [x, y] of [[3, 5], [3, 26], [29, 12], [22, 4], [22, 27]]) P(x, y, 'W');
  return g;
}

// ---------- 지팡이 (마법사): 자루 끝에 보주 ----------
function gearStaff4(tier) {
  const g = G32(), P = (x, y, c) => gP(g, x, y, c);
  const sh = tier === 9 ? ['f', 'f', 'y'] : tier >= 4 ? ['B', 'B', 'y'] : tier === 1 ? ['b', 'B'] : ['b'];
  g32Shaft(g, 3, 28, 18, sh);
  const hx = 23, hy = 8;
  if (tier === 0) {   // 마디진 나무 막대 · 끝이 말림
    for (const [x, y, c] of [[21, 10, 'b'], [22, 9, 'b'], [23, 8, 'b'], [24, 8, 'B'], [25, 9, 'b'], [25, 10, 'B'], [24, 11, 'b'], [14, 17, 'B'], [9, 22, 'B']]) P(x, y, c);
    return g;
  }
  const r = [0, 2.2, 1.6, 2.0, 2.4, 2.4, 2.2, 2.6, 2.8, 3.2][tier];
  const orb = tier === 1 ? 'M' : tier === 9 ? 'q' : 'c';
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const d = Math.hypot(x - hx, y - hy);
    if (d <= r) P(x, y, tier === 1 ? ((x + y) % 3 ? 'm' : 'M') : d < r * 0.45 && x <= hx && y <= hy ? 'W' : orb);
  }
  // 보주를 감싸는 갈퀴
  const ring = tier === 9 ? 'y' : tier >= 4 ? 'y' : tier === 7 ? 'M' : 'z';
  if (tier === 1) { P(hx - 2, hy + 2, 'z'); P(hx - 3, hy + 3, 'z'); }
  if (tier >= 2) { P(hx - 2, hy + 2, ring); P(hx - 3, hy + 3, ring); }
  const prongs = { 2: 0, 3: 2, 4: 3, 5: 3, 6: 3, 7: 4, 8: 4, 9: 4 }[tier] || 0;
  const R = r + 1.2;
  for (let k = 0; k < prongs; k++) {
    const ang = -Math.PI * 0.25 + (k - (prongs - 1) / 2) * (Math.PI * 0.55 / Math.max(1, prongs - 1)) * 1.6;
    for (let s = 0; s <= 2; s++) {
      const rr = R + s * 0.9 - (s === 2 ? 0 : 0);
      const x = Math.round(hx + Math.cos(ang + Math.PI) * (s === 0 ? R : 0) + Math.cos(ang) * (s ? rr - R : 0)), y = Math.round(hy + Math.sin(ang + Math.PI) * (s === 0 ? R : 0) + Math.sin(ang) * (s ? rr - R : 0));
      if (s === 0) P(x, y, ring);
    }
    // 갈퀴 끝은 바깥으로
    const ex = Math.round(hx + Math.cos(ang) * (R + 1)), ey = Math.round(hy + Math.sin(ang) * (R + 1));
    P(ex, ey, tier === 8 ? 'w' : ring);
    const ex2 = Math.round(hx + Math.cos(ang) * (R + 2)), ey2 = Math.round(hy + Math.sin(ang) * (R + 2));
    if (tier >= 5) P(ex2, ey2, tier === 6 ? 'c' : tier === 9 ? 'f' : ring);
  }
  if (tier === 5) for (const [dx, dy] of [[-4, 1], [-5, 3], [1, 4], [3, 5]]) P(hx + dx, hy + dy, 'z');                 // 덩굴 잎
  if (tier === 6) for (const [dx, dy] of [[-4, -2], [2, 4], [-5, 0], [0, 5]]) P(hx + dx, hy + dy, 'c');
  if (tier === 7) for (const [dx, dy] of [[-4, 3], [-3, 4], [-5, 4], [-4, 5]]) P(hx + dx, hy + dy, 'M');               // 용 발톱
  if (tier === 9) g32Ornament(g, hx - 4, hy + 4, 0.75);
  if (tier === 8) for (const [x, y] of [[28, 3], [17, 4], [29, 12], [20, 1]]) P(x, y, 'W');
  if (tier === 9) for (const [x, y] of [[29, 2], [16, 3], [30, 13], [21, 0], [27, 15]]) P(x, y, 'W');
  return g;
}
// 손에 든 지팡이 (세로)
function heldStaffGrid(tier) {
  const W = 9, cx = 4, g = gGrid(W, 18), P = (x, y, c) => gP(g, x, y, c);
  const shaft = tier === 9 ? 'f' : tier >= 4 ? 'B' : 'b';
  for (let y = 4; y < 18; y++) P(cx, y, (y % 5 === 0 && tier >= 4) ? 'y' : shaft);
  if (tier === 0) { P(cx, 3, 'b'); P(cx + 1, 2, 'b'); P(cx, 1, 'B'); P(cx - 1, 2, 'b'); return { g, px: cx + 1 + 0.5, py: 1 + 12.5 }; }
  const orb = tier === 1 ? 'M' : tier === 9 ? 'q' : 'c', big = tier >= 4;
  // 보주
  P(cx, 2, orb); P(cx - 1, 2, orb); P(cx + 1, 2, orb); P(cx, 1, orb); P(cx, 3, orb);
  if (big) { P(cx - 1, 1, orb); P(cx + 1, 1, orb); P(cx - 1, 3, orb); P(cx + 1, 3, orb); }
  P(cx - (big ? 1 : 0), 1, 'W');
  // 갈퀴
  const ring = tier === 9 || tier >= 4 ? 'y' : tier === 7 ? 'M' : 'z';
  if (tier >= 2) { P(cx - 2, 3, ring); P(cx + 2, 3, ring); P(cx, 4, ring); }
  if (tier >= 3) { P(cx - 2, 2, ring); P(cx + 2, 2, ring); }
  if (big) { P(cx - 2, 1, ring); P(cx + 2, 1, ring); P(cx - 2, 0, tier === 6 ? 'c' : ring); P(cx + 2, 0, tier === 6 ? 'c' : ring); }
  if (tier === 7) { P(cx - 3, 1, 'M'); P(cx + 3, 1, 'M'); }
  if (tier === 8) { P(cx - 3, 0, 'W'); P(cx + 3, 2, 'W'); }
  if (tier === 9) for (const s of [-1, 1]) for (const [dx, dy, c] of [[2, 4, 'y'], [3, 5, 'y'], [3, 4, 'y'], [4, 6, 'f'], [3, 2, 'W']]) P(cx + s * dx, dy, c);
  return { g, px: cx + 1 + 0.5, py: 1 + 12.5 };
}
