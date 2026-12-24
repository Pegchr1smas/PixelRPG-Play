// 언어 바꾸기 (v0.51). 게임 코드는 한국어 그대로 두고, 화면에 나올 때 영어로 바꿔요. 번역은 js/en.js
var LANG = (() => { let l = null; try { l = localStorage.getItem('prpg-lang'); } catch (e) { /* 무시 */ } return l === 'ko' || l === 'en' ? l : /^ko/i.test(navigator.language || 'ko') ? 'ko' : 'en'; })();
var T_ = s => s;   // T_(한국어) → 지금 언어. 한국어면 그대로
document.documentElement.lang = LANG;
if (LANG === 'en') document.write('<script src="js/en.js"><\/script>');
function setLang(l) { try { localStorage.setItem('prpg-lang', l); } catch (e) { /* 무시 */ } if (typeof saveState === 'function') saveState(); location.reload(); }
function startEnglish(D) {   // D: [한국어, 영어, 한국어, 영어, ...]
  const H = /[가-힣]/, M = new Map(), P = [], esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), norm = s => s.replace(/\s+/g, ' ');
  const pieces = [];
  for (let i = 0; i < D.length; i += 2) {
    const k = norm(D[i]), v = D[i + 1]; if (k.startsWith('· ') && v.startsWith('· ')) D.push(k.slice(2), v.slice(2));
    if (!/\{\d\}/.test(k)) { M.set(k, v); continue; }
    const parts = k.split(/\{\d\}/); let n = 0;
    const w = (parts.join('').match(/[가-힣]/g) || []).length, any = w > 1 ? '(.*?)' : '([^가-힣]*?)';   // 한 글자짜리 틀은 숫자에만
    P.push({ re: new RegExp('^' + k.split(/(\{\d\})/).map(x => (/^\{\d\}$/.test(x) ? any : esc(x))).join('').replace(/ (\([^()]*\*\?\))$/, ' ?$1') + '$'), v, w: parts.join('').length, lit: parts.reduce((a, b) => (b.length > a.length ? b : a), '') });
    const vp = v.split(/\{\d\}/), ord = (v.match(/\{\d\}/g) || []).every(x => x === `{${n++}}`);
    if (ord && vp.length === parts.length) parts.forEach((x, j) => pieces.push([x.trim(), vp[j].trim()]));   // 값 자리에 태그가 들어가 글이 나뉘는 경우
  }
  for (const [k, v] of pieces) if (H.test(k) && k.length > 1 && !M.has(k)) M.set(k, v);
  P.sort((a, b) => b.w - a.w);
  const words = [...M.keys()].filter(k => (k.length > 1 || '검활창철은금돌독힘운'.includes(k)) && k.length < 22 && M.get(k)).sort((a, b) => b.length - a.length);
  const W = new RegExp('(?<![가-힣])(?:' + words.map(esc).join('|') + ')(?![가-힣])', 'g');
  let C = new Map();
  const core = (s, d) => {
    if (!H.test(s)) return s; const e = M.get(s); if (e !== undefined) return e;
    const pat = (a, b) => { for (const p of P) { if (p.w < a || p.w >= b || p.lit && !s.includes(p.lit.trim())) continue; const m = p.re.exec(s); if (m) return p.v.replace(/\{(\d)\}/g, (_, n) => tr(m[+n + 1] || '', d + 1)); } return null; };
    const pre = /^([^가-힣A-Za-z0-9(「"'+\-·]+\s)(.+)$/.exec(s); let r;
    if (d < 5 && (r = pat(7, 999)) !== null) return r;
    if (d < 5 && pre) return pre[1] + tr(pre[2], d + 1);
    const co = /^([^:·]+): (.+)$/.exec(s); if (d < 5 && co) return tr(co[1], d + 1) + ': ' + tr(co[2], d + 1);
    if (d < 5) for (const sep of [' · ', ' | ', ', ', ': ', ' → ']) if (s.includes(sep)) return s.split(sep).map(x => tr(x, d + 1)).join(sep);
    if (d < 5 && (r = pat(0, 7)) !== null) return r;
    return s.replace(W, x => M.get(x));
  };
  const tr = (s, d = 0) => { const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s); return m[1] + core(norm(m[2]), d) + m[3]; };
  T_ = s => { if (typeof s !== 'string' || !H.test(s)) return s; let r = C.get(s); if (r === undefined) { r = s.includes('\n') ? s.split('\n').map(x => tr(x)).join('\n') : tr(s); if (C.size > 4000) C = new Map(); C.set(s, r); } return r; };
  // 캔버스 글자
  for (const k of ['fillText', 'strokeText', 'measureText']) { const f = CanvasRenderingContext2D.prototype[k]; CanvasRenderingContext2D.prototype[k] = function (s, ...a) { return f.call(this, T_(s), ...a); }; }
  for (const k of ['alert', 'confirm', 'prompt']) { const f = window[k].bind(window); window[k] = (s, ...a) => f(T_(s), ...a); }
  // 화면 글자: 새로 생기거나 바뀐 글만 골라서 바꿔요
  const AT = ['title', 'placeholder', 'aria-label', 'alt'];
  const done = new WeakMap();   // 이미 바꾼 글은 다시 안 건드려요
  const attrs = el => { for (const a of AT) { const v = el.getAttribute(a); if (v && H.test(v)) { const t = T_(v); if (t !== v) el.setAttribute(a, t); } } };
  const node = n => {
    if (n.nodeType === 3) { const p = n.parentNode; if (H.test(n.nodeValue) && p && p.nodeName !== 'SCRIPT' && p.nodeName !== 'STYLE' && p.nodeName !== 'TEXTAREA' && !(p.closest && p.closest('[data-ko]'))) { if (done.get(n) === n.nodeValue) return; const o = n.nodeValue; let t = T_(o); const A = n.previousSibling, B = n.nextSibling;   // 한국어 조사는 앞말에 붙지만 영어는 띄어 써요
      if (A && A.nodeType === 1 && /^\S/.test(o) && /^[A-Za-z(+&]/.test(t)) t = ' ' + t; if (B && B.nodeType === 1 && B.nodeName !== 'BR' && /\S$/.test(o) && /[A-Za-z,)]$/.test(t) && /[가-힣]$/.test(o)) t += ' '; done.set(n, t); if (t !== n.nodeValue) n.nodeValue = t; } return; }
    if (n.nodeType !== 1 && n.nodeType !== 9 && n.nodeType !== 11) return; if (n.nodeType === 1) attrs(n);
    for (let c = n.firstChild; c; c = c.nextSibling) node(c);
  };
  node(document);
  new MutationObserver(L => { for (const m of L) { if (m.type === 'childList') m.addedNodes.forEach(node); else if (m.type === 'characterData') node(m.target); else attrs(m.target); } }).observe(document, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: AT });
}
// 언어 버튼 (첫 화면)
document.addEventListener('DOMContentLoaded', () => {
  const b = document.createElement('button'); b.id = 'btn-lang'; b.className = 'ghost small t-cl'; b.dataset.ko = '1'; b.textContent = LANG === 'en' ? '🌐 한국어' : '🌐 English'; b.onclick = () => setLang(LANG === 'en' ? 'ko' : 'en');
  const c = document.getElementById('btn-changelog'); if (c) c.after(b);
});
