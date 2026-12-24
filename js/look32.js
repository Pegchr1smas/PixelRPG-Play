// ===================== 외형 꾸미기 (v0.52) =====================
// 머리·얼굴·옷을 부위별로 그리고, 고르는 창을 만들어요. 저장은 S.look (js/data.js의 defaultLook)
const LOOK_TABS = [
  { k: 'hair', name: '머리', parts: [
    { k: 'hs', name: '머리 모양', list: ['기본', '뾰족 머리', '긴 머리', '포니테일', '앞머리', '단발', '양갈래', '똥머리', '곱슬머리', '짧은 머리', '옆으로 넘긴 머리', '땋은 머리', '모히칸', '민머리', '긴 웨이브', '더듬이 머리'] },
    { k: 'hc', name: '머리 색', color: () => HAIR_COLORS, lock: i => i >= 8 && !(typeof S !== 'undefined' && S && S.tower && S.tower.cos && S.tower.cos[i]) },
    { k: 'h2', name: '머리끝 색', color: () => ['#ff7ab0', '#7fe0ff', '#ffe14d', '#b25df0', '#f4f4f4', '#e43b44'], auto: '없음' } ] },
  { k: 'face', name: '얼굴', parts: [
    { k: 'es', name: '눈 모양', list: ['기본', '반짝이는 눈', '졸린 눈', '날카로운 눈', '웃는 눈', '큰 눈', '점눈', '윙크'] },
    { k: 'ec', name: '눈 색', color: () => EYE_COLORS }, { k: 'eo', name: '오른쪽 눈 색', color: () => EYE_COLORS, auto: '똑같이' },
    { k: 'eb', name: '눈썹', list: ['없음', '보통', '굵은 눈썹', '화난 눈썹', '걱정 눈썹'] },
    { k: 'mo', name: '입', list: ['기본', '미소', '활짝', '무표정', '송곳니', '고양이 입', '시무룩', '깜짝'] },
    { k: 'fd', name: '얼굴 장식', list: ['없음', '발그레', '주근깨', '흉터', '반창고', '눈물점', '페이스페인트', '별 스티커'] },
    { k: 'gl', name: '안경', list: ['없음', '둥근 안경', '뿔테 안경', '선글라스', '안대', '외알 안경'] },
    { k: 'bd', name: '수염', list: ['없음', '콧수염', '짧은 수염', '염소수염', '긴 수염'] },
    { k: 'er', name: '귀', list: ['없음', '사람 귀', '엘프 귀', '귀걸이'] }, { k: 'sc', name: '피부색', color: () => SKIN_COLORS } ] },
  { k: 'cloth', name: '옷', parts: [
    { k: 'sex', name: '성별', list: ['남성', '여성'], body: 1 },
    { k: 'cp', name: '윗옷', list: ['무지', '줄무늬', '단추 셔츠', '멜빵', '후드티', '별 무늬', '하트 무늬', '조끼'], body: 1 }, { k: 'sl', name: '소매', list: ['반팔', '긴팔', '민소매'], body: 1 },
    { k: 'cc', name: '옷 색', color: () => CLOTH_COLORS }, { k: 'c2', name: '포인트 색', color: () => CLOTH_COLORS, auto: '자동' },
    { k: 'bt', name: '아래옷', list: ['자동', '바지', '반바지', '치마'], body: 1 }, { k: 'pc', name: '아래옷 색', color: () => CLOTH_COLORS, auto: '자동' }, { k: 'bc', name: '신발 색', color: () => CLOTH_COLORS, auto: '자동' },
    { k: 'nk', name: '목 장식', list: ['없음', '스카프', '넥타이', '목걸이', '리본'], body: 1 } ] },
  { k: 'show', name: '장비 숨기기', parts: [
    { k: 'hh', name: '투구', list: ['보이기', '숨기기'], text: 1 }, { k: 'ha', name: '갑옷·망토', list: ['보이기', '숨기기'], text: 1 }, { k: 'hg', name: '장갑·신발', list: ['보이기', '숨기기'], text: 1 } ] },
];
const LOOK_ALL = LOOK_TABS.flatMap(t => t.parts), LOOK_NET = ['hs', 'hc', 'sc', 'ec', 'cc', 'sex', 'h2', 'es', 'eo', 'eb', 'mo', 'fd', 'gl', 'bd', 'er', 'cp', 'c2', 'sl', 'bt', 'pc', 'bc', 'nk', 'hh', 'ha', 'hg'];
function cleanLook(o) {   // 이상한 값은 기본값으로 (친구가 보낸 값도 여기를 거쳐요)
  const d = defaultLook(); if (!o) return d;
  for (const p of LOOK_ALL) { const v = o[p.k]; if (p.color) { if (isHex(v)) d[p.k] = v.toLowerCase(); else if (Number.isInteger(v) && v >= (p.auto ? -1 : 0) && v < p.color().length) d[p.k] = v; } else if (Number.isInteger(v) && v >= 0 && v < p.list.length) d[p.k] = v; }
  return d;
}
const lookToNet = L => LOOK_NET.map(k => L[k] == null ? defaultLook()[k] : L[k]);
const _netLook = new Map();
function lookFromNet(a) { const key = a.slice(0, LOOK_NET.length).join(); let L = _netLook.get(key); if (!L) { if (_netLook.size > 60) _netLook.clear(); const o = {}; LOOK_NET.forEach((k, i) => { o[k] = a[i]; }); L = cleanLook(o); _netLook.set(key, L); } return L; }
function visEq(eq, L) { const r = Object.assign({}, eq); if (L.hh) r.helmet = null; if (L.ha) r.armor = null; if (L.hg) r.gloves = r.boots = null; return r; }
const pickCol = (v, arr, auto) => (isHex(v) ? v : v == null || v < 0 ? auto : arr[Math.min(arr.length - 1, v | 0)]);
// ---------- 머리 ----------
const BANGS = { 0: [1, 2, 1, 0], 4: [2, 3, 3, 2, 1], 5: [2], 6: [2, 1, 1, 2], 7: [1, 1, 0], 8: [2, 1, 2, 1], 11: [1, 2, 2, 1], 14: [2, 2, 1, 1] };
function hdHead(d, L, noHair, female) {
  const hs = L.hs | 0, bald = hs === 13, moh = hs === 12, buzz = hs === 9, sk = L.skin, sk2 = lit(sk, -0.16), sk3 = lit(sk, -0.38), dy = d.bob || 0;
  const H = cloth5(L.hair), E = L.hair2 ? cloth5(L.hair2) : H, S5 = { w: lit(sk, 0.25), l: lit(sk, 0.1), m: sk, M: sk2 }, Z = buzz ? cloth5(mixHex(L.hair, sk, 0.35)) : bald || moh ? S5 : H, at = (x, y, c) => d.at(x, y + dy, c);
  HEAD_HW.forEach((w, j) => { for (let x = -w; x < w; x++) at(x, j, x < -2 && j > 0 && j < 5 ? (j === 2 && x > -7 ? Z.w : Z.l) : x < 5 ? Z.m : Z.M); });
  for (let j = 7; j < 16; j++) { const w = HEAD_HW[j]; for (let x = j < 13 ? -5 : -w + 1; x < (j < 14 ? w - 1 : w); x++) at(x, j, (j === 7 && !bald && !moh) || x === w - 2 || j === 15 ? sk2 : sk); }
  hdFace(at, L, sk, sk2, sk3, H, female);
  if (noHair || bald) { hdGlasses(at, L); return; }
  if (moh) { for (let x = -3; x < 3; x++) { const top = [-3, -5, -6, -6, -5, -3][x + 3]; for (let j = top; j < 7; j++) at(x, j, j < top + 2 ? E[x < 0 ? 'l' : 'm'] : x < -1 ? H.l : x < 2 ? H.m : H.M); } hdBrow(at, L, H); hdGlasses(at, L); return; }
  // 앞머리
  if (!buzz) { const B = BANGS[hs] || BANGS[0]; for (let x = -7; x < 7; x++) { const n = hs === 10 ? Math.max(0, Math.round((4 - x) / 2.6)) : B[(x + 40 + (hs === 4 ? 0 : 0)) % B.length]; for (let j = 0; j < Math.min(n, 4); j++) at(x, 7 + j, L.hair2 && j === n - 1 && n > 1 ? E.m : x < 3 ? H.m : H.M); } }
  if (hs === 1) [[-7, -2], [-6, -1], [-3, -3], [-2, -2], [-4, -1], [1, -4], [0, -2], [2, -2], [1, -1], [5, -2], [4, -1], [6, -1], [-3, -1], [0, -1], [-8, 1], [8, 1], [9, 0]].forEach(([x, y]) => { for (let j = y; j < 1; j++) at(x, j, L.hair2 && j === y ? E.m : x < 1 ? H.l : H.m); });
  if (hs === 7) { for (const [y, w] of [[-6, 2], [-5, 3], [-4, 4], [-3, 4], [-2, 3], [-1, 3]]) for (let x = -w; x < w; x++) at(x - 1, y, x < -1 ? H.l : x < 2 ? H.m : H.M); for (let x = -3; x < 3; x++) at(x - 1, -1, L.hair2 || '#ff7a9a'); }
  if (hs === 8) for (const [x, y] of [[-8, 1], [-5, -1], [-1, -2], [3, -1], [7, 1], [-9, 5], [8, 5], [-9, 9], [8, 9], [-8, 12], [7, 12]]) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (a || b || 1) { if (Math.abs(x + a) < 6 && y + b > 6) continue; at(x + a, y + b, a + b < -1 ? H.w : a + b < 1 ? H.l : (L.hair2 && y > 8 ? E.m : H.M)); }
  if (hs === 15) for (const [x, y] of [[0, -1], [0, -2], [1, -3], [2, -4], [3, -4], [4, -3], [4, -2]]) { at(x, y, x > 2 ? E.m : H.l); at(x + 1, y, x > 2 ? E.M : H.m); }
  if (hs === 5) for (let j = 6; j < 16; j++) { const e = j > 12 ? E : H; for (const x of [-9, -8, -7, -6]) at(x, j, x === -9 ? e.l : x === -6 ? e.M : e.m); for (const x of [6, 7, 8]) at(x, j, x === 6 ? e.m : e.M); }
  else if (hs === 10) for (let j = 5; j < 12; j++) { at(-8, j, H.l); at(-7, j, H.m); at(-6, j, H.m); }
  else if (female && ![2, 7, 8, 9, 14].includes(hs)) for (let j = 11; j < 17; j++) { const e = j > 14 ? E : H; at(-8, j, e.m); at(-7, j, e.l); at(-6, j, e.m); at(7, j, e.M); at(6, j, e.m); }
  if (hs === 11) for (let j = 12; j < 25; j++) { const k = (j - 12) % 3, w = k === 2 ? 1 : 2, e = j > 20 ? E : H; for (let x = -w; x < w; x++) at(-8 + x, j, x < 0 ? e.l : k === 1 ? e.M : e.m); if (j === 23) { at(-9, j, '#ff5a7a'); at(-8, j, '#ff5a7a'); at(-7, j, '#ff5a7a'); } }
  hdBrow(at, L, H); hdGlasses(at, L);
}
function hdBackHair(d, L) {   // 등 뒤로 내려오는 머리 (투구를 써도 보여요)
  const H = cloth5(L.hair), E = L.hair2 ? cloth5(L.hair2) : H, dy = d.bob || 0;
  if (L.hs === 2) for (let y = 6; y < 23; y++) { const w = y < 17 ? 10 : 10 - Math.floor((y - 16) / 3), e = y > 17 ? E : H; for (let x = -w; x < w; x++) if (Math.abs(x + 0.5) > 5) d.at(x, y + dy, (x + 20) % 4 === 0 ? e.M : x < 0 ? e.m : e.M); }
  if (L.hs === 14) for (let y = 5; y < 26; y++) { const w = 10 + Math.round(Math.sin(y * 0.9) * 1.2) - (y > 22 ? y - 22 : 0), e = y > 18 ? E : H; for (let x = -w; x < w; x++) if (Math.abs(x + 0.5) > 5 || y > 18) d.at(x, y + dy, (x + y + 40) % 5 === 0 ? e.l : x < 0 ? e.m : e.M); }
  if (L.hs === 3) { const p = [[-9, 3], [-11, 4], [-12, 6], [-13, 8], [-13, 10], [-13, 12], [-12, 14], [-12, 16], [-11, 18]]; p.forEach(([x, y], i) => { const r = i > 6 ? 1 : 2, e = i > 5 ? E : H; for (let a = -r; a <= r; a++) for (let b = -1; b <= 1; b++) d.at(x + a, y + b + dy, a < 0 ? e.l : a > 0 ? e.M : e.m); }); d.box(-9, 4 + dy, 2, 2, '#ff5a7a'); }
  if (L.hs === 6) for (const s of [-1, 1]) { [[9, 4], [11, 5], [12, 7], [13, 9], [13, 11], [13, 13], [12, 15], [12, 17], [11, 19]].forEach(([x, y], i) => { const r = i > 6 ? 1 : 2, e = i > 5 ? E : H; for (let a = -r; a <= r; a++) for (let b = -1; b <= 1; b++) d.at(s * x + a - (s > 0 ? 1 : 0), y + b + dy, a < 0 ? e.l : a > 0 ? e.M : e.m); }); d.box(s < 0 ? -10 : 8, 4 + dy, 2, 2, '#ff5a7a'); }
}
// ---------- 얼굴 ----------
function hdFace(at, L, sk, sk2, sk3, H, female) {
  const es = L.es | 0, mo = L.mo | 0, fd = L.fd | 0, bd = L.bd | 0;
  if (L.er) for (const s of [-1, 1]) { const X = (k, y, c) => at(s < 0 ? -8 - k : 7 + k, y, c); if (L.er === 2) { for (const [k, y] of [[0, 9], [0, 10], [0, 11], [0, 12], [1, 8], [1, 9], [1, 10], [1, 11], [2, 7], [2, 8], [2, 9], [3, 6], [3, 7]]) X(k, y, k === 1 && y === 10 ? sk3 : s > 0 ? sk2 : sk); } else { for (let y = 9; y < 13; y++) { X(0, y, s > 0 ? sk2 : sk); if (y < 12) X(1, y, y === 10 ? sk3 : s > 0 ? sk2 : sk); } if (L.er === 3) { X(1, 12, '#ffd23f'); X(1, 13, '#ffd23f'); X(0, 13, '#f0a01e'); } } }
  [-2, 3].forEach((ex, i) => {
    const col = i && L.eye2 ? L.eye2 : L.eye, eD = lit(col, -0.55), eL = lit(col, 0.35), shut = es === 4 || es === 7 && i;
    if (shut) { at(ex - 1, 11, HD_INK); at(ex, 10, HD_INK); at(ex + 1, 10, HD_INK); at(ex + 2, 11, HD_INK); return; }
    if (es === 6) { for (const y of [10, 11]) { at(ex, y, eD); at(ex + 1, y, eD); } return; }
    if (es === 2) { at(ex - 1, 10, HD_INK); for (const x of [ex, ex + 1]) { at(x, 10, HD_INK); at(x, 11, eD); at(x, 12, col); } at(ex + 2, 10, HD_INK); return; }
    if (es === 3) { for (const x of [ex, ex + 1]) { at(x, 10, eD); at(x, 11, eD); at(x, 12, col); } at(i ? ex + 2 : ex - 1, 9, HD_INK); at(ex, i ? 10 : 9, HD_INK); at(ex + 1, i ? 9 : 10, HD_INK); at(i ? ex : ex + 1, 11, '#ffffff'); return; }
    const top = es === 5 ? 8 : 9; for (let j = top; j < 13; j++) { at(ex, j, eD); at(ex + 1, j, eD); if (es === 5) at(ex + (i ? 2 : -1), j, j === top ? eD : '#ffffff'); }
    at(ex, top, '#ffffff'); at(ex + 1, 11, col); at(ex, 12, col); at(ex + 1, 12, eL); if (es === 1) { at(ex, top + 1, '#ffffff'); at(ex + 1, 12, '#ffffff'); at(ex + 1, 10, eL); }
    if (female) at(ex + (ex < 0 ? -1 : 2), 9, eD);
  });
  if (fd === 1) for (const x of [-5, -4, -3, 5, 6]) at(x, 13, '#ff8a8a'); at(-4, 12, '#ff9f8f'); at(6, 12, '#ff9f8f'); if (female) at(-5, 12, '#ffb8a8');
  if (fd === 2) for (const [x, y] of [[-4, 12], [-3, 13], [-5, 13], [5, 13], [6, 12], [4, 12]]) at(x, y, sk3);
  if (fd === 3) for (const [x, y] of [[-4, 8], [-3, 9], [-3, 10], [-3, 11], [-4, 12], [-4, 13]]) at(x, y, '#c8605a');
  if (fd === 4) { for (let x = 4; x < 7; x++) for (const y of [12, 13]) at(x, y, '#f4dcb0'); at(5, 12, '#d8a870'); at(5, 13, '#d8a870'); }
  if (fd === 5) at(5, 13, '#3a2a2a');
  if (fd === 6) for (const x of [-5, -4, -3]) { at(x, 12, '#e43b44'); at(x, 14, '#e43b44'); }
  if (fd === 6) for (const x of [5, 6]) { at(x, 12, '#e43b44'); at(x, 14, '#e43b44'); }
  if (fd === 7) for (const [x, y] of [[-4, 12], [-5, 13], [-4, 13], [-3, 13], [-4, 14]]) at(x, y, '#ffe14d');
  // 수염 (입보다 먼저)
  if (bd === 2 || bd === 4) { for (let x = -5; x < 7; x++) for (let y = 13; y < 16; y++) if (y > 13 || x < -2 || x > 4) at(x, y, x < 1 ? H.m : H.M); if (bd === 4) for (let y = 16; y < 22; y++) { const w = 5 - Math.floor((y - 15) / 1.5); for (let x = -w; x < w; x++) at(x + 1, y, (x + y) % 3 === 0 ? H.l : x < 0 ? H.m : H.M); } }
  if (bd === 3) for (const [x, y] of [[0, 15], [1, 15], [2, 15], [0, 16], [1, 16], [2, 16], [1, 17]]) at(x, y, x < 2 ? H.m : H.M);
  // 입
  const ink = bd === 2 || bd === 4 ? '#5a2028' : sk3, M = { 0: [[1, 13]], 1: [[0, 13], [3, 13], [1, 14], [2, 14]], 3: [[0, 14], [1, 14], [2, 14]], 6: [[1, 13], [2, 13], [0, 14], [3, 14]], 5: [[-1, 13], [0, 14], [1, 13], [2, 14], [3, 13]] }[mo];
  if (M) for (const [x, y] of M) at(x, y, mo ? lit(ink, -0.25) : ink);
  if (mo === 2) { for (let x = 0; x < 4; x++) at(x, 13, '#7a1a2a'); at(1, 14, '#ff8a8a'); at(2, 14, '#ff8a8a'); }
  if (mo === 4) { for (let x = 0; x < 4; x++) at(x, 13, '#7a1a2a'); at(3, 14, '#ffffff'); }
  if (mo === 7) for (const x of [1, 2]) for (const y of [13, 14]) at(x, y, '#7a1a2a');
  if (bd === 1) for (const [x, y] of [[-1, 13], [0, 12], [1, 12], [2, 12], [3, 12], [4, 13], [0, 13], [3, 13]]) at(x, y, x < 2 ? H.m : H.M);
}
function hdBrow(at, L, H) { const b = L.eb | 0; if (!b) return; const c = lit(L.hair, -0.5); for (const [ex, s] of [[-2, -1], [3, 1]]) { if (b === 2) for (let x = -1; x < 3; x++) { at(ex + x, 7, c); if (x > -1 && x < 2) at(ex + x, 8, c); } else for (let x = -1; x < 3; x++) { const u = s < 0 ? x : 1 - x; at(ex + x, b === 3 ? (u > 0 ? 8 : 7) : b === 4 ? (u > 0 ? 7 : 8) : 7, c); } } }
function hdGlasses(at, L) {
  const g = L.gl | 0; if (!g) return; const K = '#2a2438', ring = (x, y, w, h, c, f) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const e = !i || !j || i === w - 1 || j === h - 1; if (e ? !(g !== 2 && (!i || i === w - 1) && (!j || j === h - 1)) : f) at(x + i, y + j, e ? c : f); } };
  if (g === 1 || g === 2) { const c = g === 1 ? '#d8a030' : K; ring(-4, 8, 5, 6, c); ring(2, 8, 5, 6, c); at(1, 10, c); at(-5, 10, c); }
  if (g === 3) { ring(-4, 9, 5, 4, K, '#3a3458'); ring(2, 9, 5, 4, K, '#3a3458'); at(1, 9, K); at(-5, 9, K); at(-3, 10, '#8a9ad8'); at(3, 10, '#8a9ad8'); }
  if (g === 4) { for (let x = 1; x < 7; x++) for (let y = 9; y < 13; y++) if (!((x === 1 || x === 6) && y === 12)) at(x, y, K); for (let x = -7; x < 2; x++) at(x, 8 - (x > -3 ? 0 : 1) + (x > -1 ? 1 : 0), K); at(3, 10, '#4a4468'); }
  if (g === 5) { ring(2, 8, 5, 6, '#ffd23f'); for (let y = 13; y < 17; y++) at(6 + (y % 2), y, '#f0a01e'); }
}
// ---------- 몸 ----------
const _hdCache = new Map();
function heroHD(eq, frame, look) {
  const Lk = look || defaultLook(), fr = frame === true ? 1 : (frame | 0) & 3;
  const t = k => (eq && eq[k] ? Math.min(ARMOR_ART.length - 1, eq[k].tier | 0) : -1);
  const T4 = [t('helmet'), t('armor'), t('gloves'), t('boots')];
  const key = T4.join(',') + '#' + fr + '#' + LOOK_NET.map(k => Lk[k]).join();
  if (_hdCache.has(key)) return _hdCache.get(key);
  if (_hdCache.size > 500) _hdCache.clear();
  const p0 = lookPalette(Lk), female = !!Lk.sex, L = { hair: p0.h, hair2: pickCol(Lk.h2, LOOK_ALL.find(p => p.k === 'h2').color(), null), skin: p0.s, eye: p0.e, eye2: pickCol(Lk.eo, EYE_COLORS, null), hs: Lk.hs | 0, es: Lk.es, eb: Lk.eb, mo: Lk.mo, fd: Lk.fd, gl: Lk.gl, bd: Lk.bd, er: Lk.er };
  const bt = Lk.bt || (female ? 3 : 1), C = cloth5(p0.t), lum = parseInt(p0.t.slice(1, 3), 16) * 0.3 + parseInt(p0.t.slice(3, 5), 16) * 0.6 + parseInt(p0.t.slice(5, 7), 16) * 0.1, C2 = cloth5(pickCol(Lk.c2, CLOTH_COLORS, lum > 130 ? '#b13e53' : '#ffcd75')), P = cloth5(pickCol(Lk.pc, CLOTH_COLORS, bt === 3 ? p0.t : '#5a4a3a')), B = cloth5(pickCol(Lk.bc, CLOTH_COLORS, '#5a3a26')), skinP = { w: L.skin, l: L.skin, m: L.skin, M: lit(L.skin, -0.16), D: lit(L.skin, -0.16) };
  const d = new Dots(), up = fr % 2 ? 1 : 0; d.bob = up ? -1 : 0;
  const foot = (x, y) => (y >= 24 && up ? ((fr === 1) === (x < 0) ? -1 : 0) : y < 24 ? d.bob : 0);   // 걷기: 한쪽 발을 들고, 몸이 살짝 들썩
  const art = (i, k) => { const a = i >= 0 && ARMOR_ART[i][k]; if (a) for (const [x, y, c] of artPixels(a)) { const rx = x - HD_X, ry = y - HD_Y; d.at(rx, ry + (k === 'helmet' || k === 'over' ? d.bob : foot(rx, ry)), c); } };
  hdBackHair(d, L);
  // 맨몸 + 옷
  for (const s of [-1, 1]) for (let j = 0; j < 6; j++) { const pal = j < 2 ? (bt === 1 || bt === 2 && !j ? P : skinP) : B; const r = j < 2 ? '.lmM' : ['wlmM', 'lmmM', 'lmMM', 'MMDD'][j - 2]; for (let i = 0; i < 4; i++) if (r[i] !== '.') { const x = s < 0 ? -5 + i : 4 - i; d.at(x, 24 + j + foot(x, 24), pal[s < 0 ? r[i] : HD_SH[r[i]]] || pal[r[i]]); } }
  for (let j = 24; j < 30; j++) { d.at(-1, j, HD_INK); d.at(0, j, HD_INK); }
  d.half(16 + d.bob, HD_BODY.chest, C, HD_SH);
  if (bt !== 3 && Lk.pc != null && Lk.pc !== -1) for (let x = -5; x < 6; x++) d.at(x, 23 + d.bob, x < 0 ? P.m : P.M);
  const cp = Lk.cp | 0, y0 = 16 + d.bob, px = (x, y, c) => d.at(x, y0 + y, c);   // 윗옷 무늬
  if (cp === 1) for (const y of [2, 4]) for (let x = -5; x < 6; x++) px(x, y, x < 0 ? C2.l : C2.m);
  if (cp === 2) { for (let y = 1; y < 6; y++) px(0, y, C.M); for (const y of [2, 4]) px(-1, y, C2.w); for (const x of [-3, -2, 1, 2]) px(x, 1, C.w); }
  if (cp === 3) { for (const x of [-4, 3]) for (let y = 0; y < 6; y++) { px(x, y, C2.l); px(x + 1, y, C2.m); } for (let x = -3; x < 4; x++) for (let y = 4; y < 6; y++) px(x, y, C2.m); }
  if (cp === 4) { for (let x = -5; x < 6; x++) px(x, 1, C2.m); for (const x of [-2, 1]) for (let y = 2; y < 4; y++) px(x, y, C2.w); for (let x = -3; x < 4; x++) px(x, 5, C.D); }
  if (cp === 5) for (const [x, y] of [[-1, 1], [0, 1], [-3, 2], [-2, 2], [-1, 2], [0, 2], [1, 2], [2, 2], [-2, 3], [-1, 3], [0, 3], [1, 3], [-2, 4], [1, 4]]) px(x, y, C2.l);
  if (cp === 6) for (const [x, y] of [[-3, 2], [-2, 2], [1, 2], [2, 2], [-3, 3], [-2, 3], [-1, 3], [0, 3], [1, 3], [2, 3], [-2, 4], [-1, 4], [0, 4], [1, 4], [-1, 5], [0, 5]]) px(x, y, C2.l);
  if (cp === 7) for (const s of [-1, 1]) for (let i = 2; i < 6; i++) for (let y = 0; y < 6; y++) if (i > 2 || y > 2) px(s < 0 ? -i : i - 0, y, s < 0 ? C2.l : C2.M);
  const slv = [4, 6, 1][Lk.sl | 0];
  for (const s of [-1, 1]) for (let j = 0; j < 8; j++) for (let i = 0; i < 3; i++) { const c = 'lmM'[i], x = s < 0 ? -10 + i : 9 - i, V = cp === 7 && C || C; d.at(x, 17 + j + d.bob, j < slv ? (cp === 1 && (j === 1 || j === 3 || j === 5) ? C2 : V)[s < 0 ? c : HD_SH[c]] : i === 2 ? lit(L.skin, -0.16) : L.skin); }
  for (let j = 0; j < 8; j++) { d.at(-7, 17 + j + d.bob, HD_INK); d.at(6, 17 + j + d.bob, HD_INK); }
  art(T4[1], 'armor'); art(T4[3], 'boots'); art(T4[2], 'gloves');
  if (bt === 3) {   // 치마 (갑옷을 입으면 갑옷 색으로)
    const pl = T4[1] >= 0 ? ARMOR_PAL[T4[1]] : null, S5 = pl ? { l: pl[1], m: pl[2], M: pl[3], D: pl[4], t: pl[6] } : { l: P.l, m: P.m, M: P.M, D: P.D, t: P.w };
    [6, 7, 8, 9].forEach((w, j) => { for (let x = -w; x < w; x++) d.at(x, 22 + j + d.bob, j === 3 ? S5.t : (x + 20) % 4 === 0 ? S5.D : x < -2 ? S5.l : x < 3 ? S5.m : S5.M); });
  }
  for (let x = -5; x < 5; x++) d.at(x, 16 + d.bob, HD_INK);
  const nk = Lk.nk | 0, N = cloth5(pickCol(Lk.c2, CLOTH_COLORS, '#e43b44'));
  if (nk === 1) { for (let x = -7; x < 7; x++) for (const y of [0, 1]) px(x, y, x < -2 ? N.l : x < 3 ? N.m : N.M); for (let y = 2; y < 7; y++) for (let x = -6; x < -3; x++) px(x, y, y === 6 ? N.w : x < -4 ? N.l : N.m); }
  if (nk === 2) { for (const [x, y] of [[-1, 1], [0, 1], [-1, 2], [0, 2], [-1, 3], [0, 3], [-2, 4], [-1, 4], [0, 4], [1, 4], [-1, 5], [0, 5]]) px(x, y, x < 0 ? N.l : N.m); }
  if (nk === 3) { for (const [x, y] of [[-4, 1], [-3, 2], [-2, 3], [1, 3], [2, 2], [3, 1]]) px(x, y, '#ffd23f'); px(-1, 4, N.l); px(0, 4, N.m); px(-1, 3, '#ffffff'); px(0, 3, N.l); }
  if (nk === 4) for (const [x, y] of [[-4, 1], [-3, 1], [-4, 2], [-3, 2], [-2, 2], [-4, 3], [-3, 3], [1, 2], [2, 1], [3, 1], [2, 2], [3, 2], [2, 3], [3, 3], [-1, 2], [0, 2]]) px(x, y, x === -1 || x === 0 ? N.w : x < 0 ? N.l : N.m);
  hdHead(d, L, false, female);
  art(T4[0], 'helmet'); art(T4[1], 'over');
  d.outline();
  const cv = d.canvas(); cv.hd32 = true; _hdCache.set(key, cv); return cv;
}
// ---------- 꾸미기 창 ----------
let lkTab = 'hair', lkGear = false; const LK_SAVE = 'prpg-looks';
const lkSaves = () => { try { const a = JSON.parse(localStorage.getItem(LK_SAVE) || '[]'); return [0, 1, 2].map(i => (a && a[i] ? cleanLook(a[i]) : null)); } catch (e) { return [null, null, null]; } };
const lkBlit = (cv, spr, sx, sy, s) => { const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(spr, sx, sy, s, s, 0, 0, cv.width, cv.height); };
function mountLook(el, look, change) {
  if (!el) return; const inGame = !!change; Object.assign(look, cleanLook(look));
  const tabs = LOOK_TABS.filter(t => t.k !== 'show' || inGame); if (!tabs.some(t => t.k === lkTab)) lkTab = 'hair';
  const draw = () => {
    const tab = tabs.find(t => t.k === lkTab), sv = lkSaves();
    const row = p => { const v = look[p.k]; if (!p.color) return `<div class="lk-row"><h5>${p.name}</h5><div class="lk-opts">${p.list.map((n, i) => `<button class="lk-opt ${v === i ? 'sel' : ''} ${p.text ? 'txt' : ''}" data-p="${p.k}" data-v="${i}" aria-pressed="${v === i}">${p.text ? '' : `<canvas width="${p.body ? 22 : p.k === 'hs' ? 32 : 24}" height="${p.body ? 22 : p.k === 'hs' ? 32 : 24}"></canvas>`}<span>${n}</span></button>`).join('')}</div></div>`;
      const cs = p.color(); return `<div class="lk-row"><h5>${p.name}</h5><div class="lk-cols">${p.auto ? `<button class="lk-auto ${v === -1 ? 'sel' : ''}" data-p="${p.k}" data-v="-1">${p.auto}</button>` : ''}${cs.map((c, i) => (p.lock && p.lock(i) ? '' : `<button class="lk-sw ${v === i ? 'sel' : ''}" data-p="${p.k}" data-v="${i}" style="background:${c}" aria-label="${p.name} ${i + 1}"></button>`)).join('')}<label class="lk-pick ${isHex(v) ? 'sel' : ''}" title="직접 고르기"><input type="color" data-p="${p.k}" value="${isHex(v) ? v : v >= 0 ? cs[v] : cs[0]}"><i style="${isHex(v) ? `background:${v}` : ''}"></i></label></div></div>`; };
    const old = el.querySelector('.lk-parts'), top = old && old.dataset.lkt === lkTab ? old.scrollTop : 0;
    el.innerHTML = `<div class="lk"><div class="lk-side"><canvas class="lk-prev" width="40" height="40"></canvas><div class="lk-acts"><button class="small" data-a="rand">🎲 랜덤</button><button class="small ghost" data-a="reset">처음으로</button>${inGame ? `<button class="small ghost ${lkGear ? 'farm-on' : ''}" data-a="gear">장비 입고 보기</button>` : ''}</div>
      <div class="lk-saves">${sv.map((s, i) => `<div class="lk-save"><button data-load="${i}" ${s ? '' : 'disabled'} aria-label="코디 ${i + 1} 입기"><canvas width="28" height="28"></canvas></button><button class="small ghost" data-save="${i}">저장</button></div>`).join('')}</div></div>
      <div class="lk-main"><div class="lk-tabs">${tabs.map(t => `<button class="${t.k === lkTab ? 'sel' : ''}" data-tab-lk="${t.k}">${t.name}</button>`).join('')}</div><div class="lk-parts" data-lkt="${lkTab}">${lkTab === 'show' ? '<p class="hint">숨겨도 능력치는 그대로예요. 갑옷을 숨기면 내가 고른 옷이 보여요.</p>' : lkTab === 'cloth' && inGame && !look.ha && S.eq.armor ? '<p class="hint">지금은 갑옷에 가려져요. <b>장비 숨기기</b>에서 갑옷을 숨기면 옷이 보여요.</p>' : ''}${isRetro() ? '<p class="hint">레트로 그래픽에서는 색과 기본 머리 모양만 보여요.</p>' : ''}${tab.parts.map(row).join('')}</div></div></div>`;
    el.querySelectorAll('.lk-opt canvas').forEach(c => { const b = c.parentNode, p = LOOK_ALL.find(q => q.k === b.dataset.p); lkBlit(c, heroHD({}, 0, Object.assign({}, look, { [p.k]: +b.dataset.v })), p.body ? 19 : p.k === 'hs' ? 14 : 18, p.body ? 24 : p.k === 'hs' ? 2 : 14, p.body ? 22 : p.k === 'hs' ? 32 : 24); });
    el.querySelectorAll('[data-load] canvas').forEach((c, i) => { if (sv[i]) lkBlit(c, heroHD({}, 0, sv[i]), 12, 3, 38); });
    el.querySelector('.lk-parts').scrollTop = top; prev();
  };
  let f = 0; const prev = () => { const c = el.querySelector('.lk-prev'); if (!c) return false; const s = heroSprite(inGame && lkGear ? S.eq : {}, f, look); if (s.hd32) lkBlit(c, s, 10, 3, 40); else lkBlit(c, s, 0, 0, 16); return true; };
  clearInterval(mountLook.t); mountLook.t = setInterval(() => { if (!el.isConnected || el.closest('.hide')) { clearInterval(mountLook.t); return; } f = (f + 1) % 4; prev(); }, 180);
  const set = o => { Object.assign(look, o); if (change) change(); draw(); };
  el.onclick = e => {
    const q = s => e.target.closest(s); let b;
    if ((b = q('[data-tab-lk]'))) { lkTab = b.dataset.tabLk; draw(); } else if ((b = q('button[data-p]'))) set({ [b.dataset.p]: +b.dataset.v });
    else if ((b = q('[data-save]'))) { const a = lkSaves(); a[+b.dataset.save] = cleanLook(look); try { localStorage.setItem(LK_SAVE, JSON.stringify(a)); } catch (x) { /* 무시 */ } toast(`코디 ${+b.dataset.save + 1}에 저장했어요`, '#8ae08a'); draw(); }
    else if ((b = q('[data-load]'))) { const s = lkSaves()[+b.dataset.load]; if (s) set(s); }
    else if ((b = q('[data-a]'))) { if (b.dataset.a === 'gear') { lkGear = !lkGear; draw(); } else if (b.dataset.a === 'reset') set(Object.assign(defaultLook(), { sex: look.sex })); else set(randomLook(look)); }
  };
  el.oninput = e => { if (e.target.type === 'color') { look[e.target.dataset.p] = e.target.value; const i = e.target.nextElementSibling; if (i) i.style.background = e.target.value; prev(); } };
  el.onchange = e => { if (e.target.type === 'color') set({ [e.target.dataset.p]: e.target.value }); };
  draw();
}
function randomLook(L) {
  const R = Math.random, o = {}, ri = n => Math.floor(R() * n);
  for (const p of LOOK_ALL) { if (['hh', 'ha', 'hg'].includes(p.k)) { o[p.k] = L[p.k]; continue; } if (p.color) { const n = p.color().length; let i; do i = ri(p.k === 'sc' ? 6 : n); while (p.lock && p.lock(i)); o[p.k] = p.auto && R() < 0.6 ? -1 : i; } else o[p.k] = ['fd', 'gl', 'bd', 'er', 'nk'].includes(p.k) && R() < 0.65 ? 0 : ri(p.list.length); }
  if (o.sex && R() < 0.9) o.bd = 0; if (o.hs === 13 && R() < 0.7) o.hs = ri(12); return o;
}
function openLook() { $('look-modal').classList.remove('hide'); mountLook($('look-body'), S.look, () => { uiDirty = true; saveState(); }); }
