// ===================== 그래픽 팩 (v0.41) =====================
// 'new': 새 그래픽 · 'retro': v0.39까지 쓰던 옛날 그래픽 (이 기기에만 저장, 능력치에는 영향 없음)
let texPack = (() => { try { return localStorage.getItem('prpg-tex') === 'retro' ? 'retro' : 'new'; } catch (e) { return 'new'; } })();
const isRetro = () => texPack === 'retro';
function setTexPack(k) {
  texPack = k === 'retro' ? 'retro' : 'new';
  try { localStorage.setItem('prpg-tex', texPack); } catch (e) { /* 무시 */ }
  uiDirty = true;
}

// ---------- 레트로 배경 (옛날 그림 그대로) ----------
const _retroBg = new Map();
let _retroTownSky = null;
function retroBackground(ri, W, H, GROUND) {
  if (_retroBg.has(ri)) return _retroBg.get(ri);
  const reg = REGIONS[ri];
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const rnd = mulberry32(1234 + ri * 99);

  // 하늘 (3단 띠)
  const bands = [0, 45, 85, GROUND];
  for (let i = 0; i < 3; i++) { g.fillStyle = reg.sky[i]; g.fillRect(0, bands[i], W, bands[i + 1] - bands[i]); }

  // 장식
  if (reg.deco === 'sun') {
    g.fillStyle = '#fff1b5'; circle(g, 255, 40, 18);
    g.fillStyle = '#ffe08a'; circle(g, 255, 40, 14);
  } else if (reg.deco === 'moon') {
    for (let i = 0; i < 40; i++) { g.fillStyle = rnd() < 0.5 ? '#f4f4f4' : '#b8a0c8'; g.fillRect((rnd() * W) | 0, (rnd() * 90) | 0, 1, 1); }
    g.fillStyle = '#ffd0e0'; circle(g, 260, 34, 14);
    g.fillStyle = reg.sky[0]; circle(g, 266, 30, 12);
  } else if (reg.deco === 'cloud') {
    for (let i = 0; i < 5; i++) cloud(g, (rnd() * W) | 0, 10 + ((rnd() * 50) | 0), '#ffffff');
  } else if (reg.deco === 'snow') {
    for (let i = 0; i < 4; i++) cloud(g, (rnd() * W) | 0, 10 + ((rnd() * 40) | 0), '#dce8fa');
  }

  // 먼 언덕
  g.fillStyle = reg.far;
  for (let x = 0; x < W; x += 4) {
    const h = 55 + Math.sin(x * TAU2 + ri) * 14 + Math.sin(x * TAU5) * 7;
    g.fillRect(x, (GROUND - h) | 0, 4, Math.ceil(h));
  }
  if (reg.deco === 'crystal') {
    for (let i = 0; i < 8; i++) {
      const x = (rnd() * W) | 0, y = 60 + ((rnd() * 50) | 0);
      g.fillStyle = '#73eff7'; g.fillRect(x, y, 2, 6); g.fillRect(x - 1, y + 2, 4, 2);
      g.fillStyle = '#41a6f6'; g.fillRect(x + 1, y + 1, 1, 5);
    }
  }
  if (reg.deco === 'volcano') {
    // 화산
    g.fillStyle = '#2a0e0a';
    for (let y = 0; y < 70; y++) { const w = 20 + y * 1.4; g.fillRect((90 - w / 2) | 0, GROUND - 100 + y, w | 0, 1); }
    g.fillStyle = '#ff7a2a'; g.fillRect(80, GROUND - 100, 20, 3);
    g.fillStyle = '#ffcd75'; g.fillRect(84, GROUND - 101, 12, 2);
    g.fillStyle = '#e4482a';
    for (let y = 0; y < 40; y++) { g.fillRect(86 + Math.round(Math.sin(y * 0.3) * 2), GROUND - 97 + y, 2, 1); g.fillRect(93 + Math.round(Math.cos(y * 0.25) * 3) + (y >> 2), GROUND - 97 + y, 2, 1); }
  }
  // 가까운 언덕
  g.fillStyle = reg.near;
  for (let x = 0; x < W; x += 3) {
    const h = 24 + Math.sin(x * TAU3 + 2 + ri) * 8 + Math.sin(x * TAU9) * 3;
    g.fillRect(x, (GROUND - h) | 0, 3, Math.ceil(h));
  }
  if (reg.deco === 'tree') {
    for (let i = 0; i < 9; i++) pine(g, 10 + i * 36 + ((rnd() * 14) | 0), GROUND, 36 + ((rnd() * 26) | 0), i % 2 ? '#1f4f3f' : '#174030');
  }
  if (reg.deco === 'swamp') {
    for (let i = 0; i < 5; i++) deadTree(g, 20 + i * 66 + ((rnd() * 20) | 0), GROUND, 30 + ((rnd() * 20) | 0));
    g.fillStyle = 'rgba(200,220,200,0.18)';
    g.fillRect(0, GROUND - 30, W, 10); g.fillRect(0, GROUND - 14, W, 8);
  }
  // 땅
  g.fillStyle = reg.ground; g.fillRect(0, GROUND, W, 5);
  g.fillStyle = reg.groundDark; g.fillRect(0, GROUND + 5, W, 2);
  g.fillStyle = reg.dirt; g.fillRect(0, GROUND + 7, W, H - GROUND - 7);
  for (let i = 0; i < 80; i++) {
    g.fillStyle = rnd() < 0.5 ? reg.groundDark : reg.ground;
    g.fillRect((rnd() * W) | 0, GROUND + 9 + ((rnd() * (H - GROUND - 10)) | 0), 2, 1);
  }
  // 풀/돌
  for (let i = 0; i < 26; i++) {
    const x = (rnd() * W) | 0;
    g.fillStyle = reg.groundDark;
    g.fillRect(x, GROUND - 2, 1, 2); g.fillRect(x + 2, GROUND - 3, 1, 3);
  }
  _retroBg.set(ri, cv);
  return cv;

  function circle(g, cx, cy, r) {
    for (let y = -r; y <= r; y++) {
      const w = Math.floor(Math.sqrt(r * r - y * y));
      g.fillRect(cx - w, cy + y, w * 2, 1);
    }
  }
  function pine(g, x, base, h, col) {
    g.fillStyle = '#3a2a1a'; g.fillRect(x - 1, base - 8, 3, 8);
    g.fillStyle = col;
    for (let y = 0; y < h; y++) { const w = Math.max(1, ((y % 10) + y * 0.35) | 0); g.fillRect(x - (w >> 1), base - 8 - h + y, w, 1); }
  }
  function deadTree(g, x, base, h) {
    g.fillStyle = '#2a2a20';
    g.fillRect(x, base - h, 3, h);
    g.fillRect(x - 8, base - h + 6, 8, 2); g.fillRect(x - 8, base - h + 2, 2, 4);
    g.fillRect(x + 3, base - h + 12, 7, 2); g.fillRect(x + 8, base - h + 7, 2, 5);
  }
  function cloud(g, x, y, col) {
    g.fillStyle = col;
    g.fillRect(x, y + 4, 28, 6);
    g.fillRect(x + 5, y, 12, 6);
    g.fillRect(x + 14, y + 2, 9, 4);
  }
}
function retroTownSky(W, H, GROUND) {
  if (_retroTownSky) return _retroTownSky;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const sky = ['#ffb38a', '#ffd3a0', '#fff0c8'];
  [[0, 45], [45, 85], [85, GROUND]].forEach(([a, b], i) => { g.fillStyle = sky[i]; g.fillRect(0, a, W, b - a); });
  g.fillStyle = '#fff6d8';
  for (let y = -12; y <= 12; y++) { const w = Math.floor(Math.sqrt(144 - y * y)); g.fillRect(60 - w, 40 + y, w * 2, 1); }
  g.fillStyle = '#c89a7a';
  for (let x = 0; x < W; x += 4) { const h = 40 + Math.sin(x * 0.03) * 10; g.fillRect(x, (GROUND - h) | 0, 4, Math.ceil(h)); }
  _retroTownSky = cv; return cv;
}
function retroDrawBackground(ctx, ri, cam, W, H, GROUND) {
  const bg = retroBackground(ri, W, H, GROUND), o1 = -((cam * 0.4) % W), o2 = -(cam % W);
  for (const o of [o1, o1 + W]) ctx.drawImage(bg, 0, 0, W, GROUND, Math.round(o), 0, W, GROUND);
  for (const o of [o2, o2 + W]) ctx.drawImage(bg, 0, GROUND, W, H - GROUND, Math.round(o), GROUND, W, H - GROUND);
}
