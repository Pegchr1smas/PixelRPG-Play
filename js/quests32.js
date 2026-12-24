// ===================== NPC 퀘스트 · 오늘의 의뢰 (v0.49) =====================
// 진행도는 S.quest에 저장해요: cnt(누적 횟수), act(진행 중), done(끝낸 것), day(오늘의 의뢰)
const QT = { slime: '슬라임', bat: '박쥐·새', goblin: '고블린', skeleton: '해골', mushroom: '버섯', ghost: '유령·정령', golem: '골렘' };
const qGold = k => S => Math.round(monsterStats(Math.max(3, S.maxStage), false).gold * k);
// 목표: [무엇, 몇 번, 설명]. 'v:' 는 지금 상태, 'i:' 는 가져다줄 물건, 나머지는 퀘스트를 받은 뒤부터 센 횟수
const QUESTS = {
  shop: [
    { id: 's1', name: '첫 심부름', st: 3, goal: ['kill', 15, '몬스터 처치'], gold: 25, items: { potion: 3 }, say: '아휴, 길에 몬스터가 득실거려서 물건이 안 들어와요. 조금만 치워 줄래요?', end: '덕분에 수레가 무사히 왔어요! 이건 막 들어온 물약이에요.' },
    { id: 's2', name: '흩어진 짐짝', st: 8, goal: ['chest', 5, '상자 열기'], gold: 35, items: { protect: 1 }, say: '지난번 습격 때 짐짝을 여기저기 흘렸대요. 상자를 보면 열어 봐 줘요. 안에 든 건 가져도 돼요!', end: '어머, 정말 다 찾았어요? 역시 믿을 만하다니까.' },
    { id: 's3', name: '소문의 떠돌이', st: 14, goal: ['wander', 1, '떠돌이 상인에게 물건 사기'], gold: 60, items: { luck1: 2 }, say: '긴 길목에 저보다 싸게 파는 상인이 있다면서요? 흥, 가서 뭘 파는지 하나만 사 와 봐요.', end: '음... 품질은 괜찮네요. 저도 분발해야겠어요!' },
    { id: 's4', name: '큰손 손님', st: 28, goal: ['vault', 2, '보물방 들어가기'], gold: 120, items: { crystal: 4, luck1: 1 }, say: '금빛 문 너머에 금화가 산처럼 쌓여 있대요. 두 군데만 다녀와 줄래요? 가게를 넓힐 거예요!', end: '세상에, 진짜였네! 이제 당신은 평생 단골이에요.' } ],
  smith: [
    { id: 'm1', name: '불을 다시 지피자', st: 4, goal: ['enh', 4, '장비 강화하기'], gold: 30, items: { protect: 1 }, say: '화로가 식어 있으니 손이 근질거리는군. 뭐든 가져와 봐, 두드려 줄 테니!', end: '크하하! 역시 망치 소리가 나야 마을이지.' },
    { id: 'm2', name: '쇠는 두드려야', st: 12, goal: ['v:enh', 7, '장비 하나를 +7까지 강화'], gold: 60, items: { protect: 2 }, say: '날이 무딘 채로 싸우는 녀석이 제일 위험해. +7짜리를 하나 만들어 봐.', end: '좋은 날이야. 이 정도면 어디 가서 내 이름을 대도 돼.' },
    { id: 'm3', name: '돌보다 단단하게', st: 25, goal: ['golem', 12, '골렘 처치'], gold: 90, items: { crystal: 3 }, say: '골렘 껍질을 깨 본 무기만이 진짜 무기지. 가서 시험해 보고 와!', end: '이가 하나도 안 나갔군. 내가 두드렸으니 당연하지만!' },
    { id: 'm4', name: '별을 녹이는 불', st: 52, goal: ['i:shard', 10, '성광 조각 가져다주기'], gold: 160, items: { anvil: 1, crystal: 6 }, say: '평생 한 번은 별빛을 녹여 보고 싶었다. 성광 조각 열 개만 구해다 주겠나?', end: '...눈이 부시군. 고맙네. 대장장이로 태어나길 잘했어.' } ],
  enchant: [
    { id: 'e1', name: '빛을 잃은 돌', st: 26, goal: ['i:mana', 3, '마력석 가져다주기'], gold: 60, items: { fire: 2, ice: 2 }, say: '갇혀 있는 동안 제 돌들이 전부 빛을 잃었어요. 마력석 세 개만 구해 주실래요?', end: '반짝반짝해요! 답례로 제가 아끼던 돌을 드릴게요.' },
    { id: 'e2', name: '첫 번째 주문', st: 28, goal: ['ench', 2, '장비에 인챈트하기'], gold: 70, items: { mana: 3 }, say: '마법은 써 봐야 느는 거예요. 장비에 주문을 두 번만 새겨 볼까요?', end: '손끝이 찌릿했죠? 그게 마법이 마음을 여는 소리예요.' },
    { id: 'e3', name: '떠도는 목소리', st: 38, goal: ['ghost', 15, '유령·정령 처치'], gold: 110, items: { mana: 3, poison: 3 }, say: '밤마다 유령들이 제 탑을 두드려요. 조금만... 조용히 시켜 주세요.', end: '어젯밤엔 푹 잤어요. 정말 오랜만에요.' },
    { id: 'e4', name: '별을 담은 병', st: 56, goal: ['i:crystal', 10, '강화 결정 가져다주기'], gold: 180, items: { mana: 6, bolt: 4, awk2: 1 }, say: '결정 열 개를 모으면 별빛을 병에 담을 수 있대요. 저랑 같이 만들어 봐요!', end: '보세요, 별이 웃고 있어요! 이건 우리 둘만의 비밀이에요.' } ],
  trainer: [
    { id: 't1', name: '기본기 점검', st: 5, goal: ['dodge', 10, '구르기로 회피'], gold: 30, items: { atk1: 2 }, say: '화려한 기술? 다 필요 없다. 구르기 열 번! 몸이 기억할 때까지!', end: '발이 가벼워졌군. 기본이 전부다.' },
    { id: 't2', name: '큰 놈을 노려라', st: 13, goal: ['mini', 2, '미니보스 처치'], gold: 70, items: { def1: 2, atk1: 2 }, say: '덩치가 크면 겁부터 먹는 녀석이 많지. 미니보스 둘, 할 수 있겠나?', end: '좋아! 이제 덩치에 속지 않겠군.' },
    { id: 't3', name: '험한 길로', st: 22, goal: ['rough', 1, '험한 길 돌파'], gold: 110, items: { awk1: 1 }, say: '깬 곳을 다시 가면 붉은 포탈이 열릴 때가 있다. 편한 길 말고 그쪽으로 가 봐라!', end: '흉터가 늘었군. 훈장이라고 생각해라.' },
    { id: 't4', name: '스승을 넘어', st: 45, goal: ['boss', 6, '보스 처치'], gold: 170, items: { awk1: 2, atk2: 2 }, say: '더 가르칠 게 없다. 마지막 과제다. 보스 여섯을 쓰러뜨리고 돌아와라.', end: '이제 내가 배울 차례군. 자랑스럽다, 정말로.' } ],
  museum: [
    { id: 'u1', name: '먼지 쌓인 진열장', st: 6, goal: ['chest', 4, '상자 열기'], gold: 30, items: { potion: 3 }, say: '진열장이 텅 비었구려. 상자 속에 옛 물건이 있을지도 모르니 좀 열어 봐 주겠소?', end: '오오, 이 녹슨 못은 삼백 년 전 것이오! ...아마도.' },
    { id: 'u2', name: '수집가의 눈', st: 16, goal: ['v:gear', 20, '장비 도감 20칸 채우기'], gold: 80, items: { luck1: 2 }, say: '수집은 발로 하는 것이오. 도감을 스무 칸만 채워 보시구려.', end: '훌륭하오! 자네 눈빛이 나 젊을 때와 똑같소.' },
    { id: 'u3', name: '상자의 이빨', st: 20, goal: ['mimic', 1, '미믹 처치'], gold: 110, items: { crystal: 3, potion: 3 }, say: '상자인 척하는 괴물이 있다지? 꼭 한 번 보고 싶소... 이빨 하나만 부탁하오.', end: '이렇게 가지런할 수가! 특별 전시로 꾸미겠소.' },
    { id: 'u4', name: '마지막 전시품', st: 34, goal: ['sweep', 1, '보물방 싹쓸이'], gold: 170, items: { shard: 4, crystal: 4 }, say: '전설의 금고를 빈틈없이 털어 본 사람은 아무도 없다오. 자네가 처음이 되어 보겠소?', end: '이 이야기야말로 우리 박물관 최고의 전시품이오!' } ],
  paladin: [
    { id: 'p1', name: '함께 서는 법', st: 16, goal: ['clear', 6, '스테이지 클리어'], gold: 70, items: { def1: 2 }, say: '은혜를 갚으려면 등을 맡길 수 있어야 하오. 함께 몇 곳만 돌아봅시다.', end: '그대의 등은 언제나 내가 지키겠소.' },
    { id: 'p2', name: '잠들지 못한 병사', st: 20, goal: ['skeleton', 20, '해골 처치'], gold: 90, items: { def1: 2, potion: 5 }, say: '저 해골들 중엔 내 옛 전우도 있을 것이오. 편히 쉬게 해 주시오.', end: '...고맙소. 이제 그들도 고향 꿈을 꿀 것이오.' },
    { id: 'p3', name: '갈고닦은 방패', st: 32, goal: ['v:ally', 6, '성기사를 Lv.6까지 강화'], gold: 120, items: { crystal: 3 }, say: '나도 아직 부족하오. 더 단단해지고 싶소. 도와주겠소?', end: '이 방패라면 무엇이든 막아 보이겠소!' },
    { id: 'p4', name: '빛의 맹세', st: 50, goal: ['rough', 2, '험한 길 돌파'], gold: 180, items: { crystal: 6, def2: 2 }, say: '기사는 쉬운 길을 고르지 않소. 험한 길 두 곳, 나와 함께 가 주겠소?', end: '여기 맹세하오. 세상 끝까지 그대와 함께하겠소.' } ],
  arcane: [
    { id: 'a1', name: '밤의 재료', st: 32, goal: ['i:mana', 5, '마력석 가져다주기'], gold: 90, items: { spd1: 2 }, say: '...마력석. 다섯 개. 이유는 묻지 마.', end: '...고마워. 이건 답례. 별거 아냐.' },
    { id: 'a2', name: '조용한 밤', st: 40, goal: ['bat', 25, '박쥐·새 처치'], gold: 120, items: { spd2: 2 }, say: '날개 소리가 별 읽는 걸 방해해. ...조금 줄여 줘.', end: '별이 잘 들려. 너도 들어 볼래?' },
    { id: 'a3', name: '금빛 별자리', st: 48, goal: ['vault', 2, '보물방 들어가기'], gold: 160, items: { crystal: 5 }, say: '별자리가 금빛 문을 가리켜. 두 번. 네가 가야 한대.', end: '...정말 갔구나. 별이 웃었어. 나도, 조금.' },
    { id: 'a4', name: '이름을 부르는 별', st: 62, goal: ['boss', 8, '보스 처치'], gold: 220, items: { awk2: 1, crystal: 6 }, say: '마지막 부탁. 큰 어둠 여덟 개. 그러면 내 별 이름을 알려 줄게.', end: '내 별의 이름은... 네 이름이야. 처음부터 그랬어.' } ],
  tower: [
    { id: 'w1', name: '첫 번째 층', st: 11, goal: ['tower', 1, '차원의 탑 도전'], gold: 60, items: { potion: 5 }, say: '이 문 너머엔 끝없는 층이 있죠. 겁나지 않는다면 한 번 들어가 보시겠어요?', end: '돌아오셨군요! 문이 당신을 마음에 들어 하네요.' },
    { id: 'w2', name: '흔들리는 층계', st: 18, goal: ['v:tower', 6, '차원의 탑 6층 도달'], gold: 100, items: { crystal: 2, potion: 3 }, say: '여섯 번째 층에서 이상한 소리가 나요. 확인해 주실 분을 찾고 있었답니다.', end: '바람 소리였군요. ...그런데 탑 안에 왜 바람이 불까요?' },
    { id: 'w3', name: '문지기의 이름', st: 30, goal: ['v:tower', 11, '차원의 탑 11층 도달'], gold: 160, items: { awk1: 2 }, say: '열 번째 층의 마녀는 옛날에 제 친구였어요. 그 위까지 가 주실래요?', end: '그 아이가... 웃고 있었다고요? 다행이에요.' },
    { id: 'w4', name: '꼭대기의 풍경', st: 50, goal: ['v:tower', 20, '차원의 탑 20층 도달'], gold: 260, items: { awk2: 1, crystal: 8 }, say: '저는 꼭대기에 가 본 적이 없어요. 거기선 뭐가 보이는지 알려 주세요.', end: '모든 세상이 다 보인다고요? 언젠가 저도 데려가 주세요.' } ],
};
const Q_BOND = { shop: ['단골의 정', { gold: 5 }, '골드 획득 +5%'], smith: ['장인의 우정', { atk: 3 }, '공격력 +3%'], enchant: ['별빛 비밀', { atk: 2, hp: 1 }, '공격력 +2% · 체력 +1%'], trainer: ['스승의 인정', { atk: 2, hp: 2 }, '공격력 +2% · 체력 +2%'], museum: ['명예 관장', { gold: 3, hp: 2 }, '골드 +3% · 체력 +2%'], paladin: ['빛의 맹세', { hp: 4 }, '체력 +4%'], arcane: ['별의 이름', { atk: 3 }, '공격력 +3%'], tower: ['열린 문', { hp: 3 }, '체력 +3%'] };
const Q_BY = {}; for (const k in QUESTS) QUESTS[k].forEach((q, i) => { q.npc = k; q.i = i; Q_BY[q.id] = q; });
// 오늘의 의뢰 후보: [id, 무엇, 몇 번, 설명, 최소 스테이지, 묶음, 조건]
const DAILY_Q = [
  ['kill', 40, '몬스터 처치', 1, 'a'], ['clear', 6, '스테이지 클리어', 3, 'a'], ['slime', 12, '슬라임 처치', 3, 'a'], ['goblin', 12, '고블린 처치', 8, 'a'], ['skeleton', 12, '해골 처치', 14, 'a'], ['golem', 8, '골렘 처치', 40, 'a'], ['bat', 12, '박쥐·새 처치', 3, 'a'],
  ['boss', 2, '보스 처치', 6, 'b'], ['mini', 1, '미니보스 처치', 10, 'b'], ['dodge', 15, '구르기로 회피', 3, 'b'], ['skill', 20, '스킬 쓰기', 3, 'b'], ['enh', 5, '장비 강화하기', 4, 'b', s => s.smithFreed], ['synth', 3, '장비 합성하기', 5, 'b', s => s.smithFreed], ['tower', 1, '차원의 탑 도전', 12, 'b'],
  ['chest', 5, '상자 열기', 3, 'c'], ['wander', 1, '떠돌이 상인에게 물건 사기', 8, 'c'], ['rough', 1, '험한 길 돌파', 12, 'c'] ];
// ---------- 상태 ----------
function qs() { const q = S.quest || (S.quest = {}); q.cnt = q.cnt || {}; q.act = q.act || {}; q.done = q.done || {}; return q; }
const Q_V = { enh: s => s.bestEnh, gear: s => { let n = 0; for (const k in (s.codex && s.codex.gear) || {}) if (s.codex.gear[k]) n++; return n; }, ally: s => (s.ally && s.ally.lv) || 1, tower: s => (s.tower && s.tower.best) || 0 };
function qProg([k, n], base) { const v = k.startsWith('v:') ? Q_V[k.slice(2)](S) : k.startsWith('i:') ? S.items[k.slice(2)] || 0 : (qs().cnt[k] || 0) - (base || 0); return clamp(Math.floor(v), 0, n); }
const qNow = q => qProg(q.goal, qs().act[q.id]), qReady = q => q.id in qs().act && qNow(q) >= q.goal[1];
const qNext = npc => (QUESTS[npc] || []).find(q => !qs().done[q.id]);
const qState = npc => { const q = qNext(npc); if (!q) return null; if (q.id in qs().act) return qReady(q) ? 'ready' : 'act'; return S.maxStage >= q.st && (!S.tut || S.tut.done) ? 'new' : null; };
const qHearts = npc => (QUESTS[npc] || []).filter(q => qs().done[q.id]).length;
function questBonus() { const b = { atk: 0, hp: 0, gold: 0 }; if (!S || !S.quest || !S.quest.done) return b; for (const k in Q_BOND) if (QUESTS[k].every(q => S.quest.done[q.id])) for (const s in Q_BOND[k][1]) b[s] += Q_BOND[k][1][s]; return b; }
const qReward = q => ({ gold: qGold(q.gold)(S), gems: 5 + q.i * 5, items: q.items });
function qGive(r) { S.gold += r.gold || 0; S.gems = (S.gems || 0) + (r.gems || 0); for (const k in r.items || {}) addItem(k, r.items[k]); }
let qTold = {};
function qEv(k, n = 1) {   // 여기저기서 일어난 일을 세요
  if (!S || !S.gold && S.gold !== 0) return; const c = qs().cnt; c[k] = (c[k] || 0) + n; qCheck();
}
function qKill(m) { for (const k of new Set(['kill', m.type, m.boss && 'boss', m.mini && 'mini', m.mimic && 'mimic'])) if (k) qEv(k); }
function qCheck() {   // 막 끝난 퀘스트 알림
  if (TR) return;   // 탑에서는 가방이 바뀌어 있어요. 나온 뒤에 알려 줘요
  for (const id in qs().act) { const q = Q_BY[id]; if (!q || !qReady(q)) { qTold[id] = 0; continue; } if (qTold[id]) continue; qTold[id] = 1; toast(`📜 「${q.name}」 완료! ${qNpcName(q.npc)}에게 돌아가세요`, '#8ae08a'); sfx.levelup(); uiDirty = true; }
  const D = qs().day; if (D) for (const d of D.list) if (!d.got && !d.told && qProg([d.k, d.n], d.base) >= d.n) { d.told = 1; toast(`📋 오늘의 의뢰 완료! ${d.t} · 의뢰 탭에서 보상을 받으세요`, '#ffd86b'); sfx.levelup(); uiDirty = true; }
}
let _qS = null;
function qTick() {   // 1초마다: 날짜 바뀜, 지금 상태로 세는 목표 확인
  if (!S || TR || scene === 'title') return; if (_qS !== S) { _qS = S; qTold = {}; for (const id in qs().act) if (Q_BY[id] && qReady(Q_BY[id])) qTold[id] = 1; } qDaily(); qCheck(); const D = qs().day, on = !!(D && D.list.some(d => !d.got && qProg([d.k, d.n], d.base) >= d.n)), b = document.querySelector('[data-tab=quest]'); if (b) b.classList.toggle('q-dot', on);
}
window.addEventListener('keydown', e => { if (!talkOpen()) return; e.stopPropagation(); if (e.code === 'Escape') { e.preventDefault(); $('q-modal').querySelector('[data-qclose]').click(); } else if ((e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') && !e.repeat && performance.now() - qAt > 350) { e.preventDefault(); const b = document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-q]') || $('q-body').querySelector('.big-btn'); if (b) b.click(); } }, true);
const qNpcName = k => (TOWN_SPOTS.find(s => s.key === k) || {}).name || k;
// ---------- 오늘의 의뢰 ----------
const qDayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const qDayReward = i => ({ gold: qGold(45 + i * 20)(S), gems: 5, items: [{ potion: 3 }, { protect: 1 }, S.maxStage >= 40 ? { crystal: 3 } : { luck1: 1 }][i] }), qDayAll = () => ({ gems: 15, items: S.maxStage >= 55 ? { awk2: 1 } : S.maxStage >= 10 ? { awk1: 1 } : { potion: 5 } });
function qDaily() {   // 날짜가 바뀌면 새로 뽑아요. 못 받은 보상은 대신 챙겨 줘요
  const Q = qs(), key = qDayKey(); if (Q.day && Q.day.key === key) { for (const d of Q.day.list) if ((d.k === 'vault' || d.k === 'sweep') && !d.got && qProg([d.k, d.n], d.base) < d.n) Object.assign(d, { k: 'chest', n: 5, t: '상자 열기', base: Q.cnt.chest || 0 }); return Q.day; } if (S.maxStage < 3) return null;
  if (Q.day) { let n = 0; Q.day.list.forEach((d, i) => { if (!d.got && qProg([d.k, d.n], d.base) >= d.n) { d.got = 1; qGive(qDayReward(i)); n++; } }); if (Q.day.list.every(d => d.got) && !Q.day.all) { qGive(qDayAll()); n++; } if (n) toast(`어제 못 받은 의뢰 보상 ${n}개를 챙겨 뒀어요`, '#ffd86b'); }
  let h = 7; for (const c of key + (S.name || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; const R = mulberry32(h), list = []; for (const g of ['a', 'b', 'c']) { const p = DAILY_Q.filter(d => d[4] === g && S.maxStage >= d[3] && (!d[5] || d[5](S))); const d = p[Math.floor(R() * p.length)]; list.push({ k: d[0], n: d[1], t: d[2], base: Q.cnt[d[0]] || 0 }); }
  Q.day = { key, list, all: 0 }; uiDirty = true; return Q.day;
}
function qClaimDay(i) { const D = qDaily(), d = D && D.list[i]; if (!d || d.got || qProg([d.k, d.n], d.base) < d.n) return; d.got = 1; const r = qDayReward(i); qGive(r); sfx.chest(); toast(`의뢰 보상: ${rewardText(r)}`, '#ffd86b'); if (D.list.every(x => x.got) && !D.all) { D.all = 1; const a = qDayAll(); qGive(a); sfx.fanfare(); toast(`오늘의 의뢰를 모두 끝냈어요! ${rewardText(a)}`, '#8ae08a'); } uiDirty = true; saveState(); renderQuests(); }
// ---------- 대화 창 ----------
let qTalk = null, qAt = 0, qType = 0; const qSkip = {};
const qFace = k => { const im = typeof NPC_IMAGES !== 'undefined' && NPC_IMAGES[k]; if (im && im.src) return `<img class="q-face big" src="${im.src}" alt="">`; const c = npcSpriteOf(TOWN_SPOTS.find(s => s.key === k)); return `<img class="q-face" src="${c.toDataURL()}" alt="">`; };
const heartsHTML = k => { const n = qHearts(k); return `<span class="q-hearts" aria-label="인연 ${n}/4">${[0, 1, 2, 3].map(i => `<i class="${i < n ? 'on' : ''}">♥</i>`).join('')}</span>`; };
function questTalk(key) {   // interact에서 불러요. 할 얘기가 있으면 true
  const st = qState(key); if (!(st === 'ready' || st === 'new' && !qSkip[key])) return false; qTalk = { key, q: qNext(key), st }; qAt = performance.now(); sfx.talk(); input.left = input.right = input.attack = false; renderTalk(); $('q-modal').classList.remove('hide'); document.body.classList.add('q-talk'); return true;
}
function renderTalk() {
  const { key, q, st } = qTalk, r = qReward(q), say = st === 'new' ? q.say : q.end, last = q.i === QUESTS[key].length - 1, B = Q_BOND[key];
  $('q-title').innerHTML = `${qNpcName(key)} ${heartsHTML(key)}`;
  $('q-body').innerHTML = `<div class="q-top">${qFace(key)}<div class="q-say"><p id="q-text"></p></div></div><div class="q-card ${st}"><b>📜 ${q.name}</b><span>${q.goal[2]} <em>${st === 'new' ? (q.goal[0].startsWith('v:') ? '' : `×${q.goal[1]}`) : `${qNow(q)} / ${q.goal[1]} ✓`}</em></span><small>보상 ${rewardText(r)}${last ? ` · <u>${B[0]}: ${B[2]} (영구)</u>` : ''}</small></div>
    <div class="btns">${st === 'new' ? '<button class="big-btn" data-q="ok">맡겨 주세요!</button><button class="ghost" data-q="later">나중에</button>' : `<button class="big-btn" data-q="claim">${q.goal[0].startsWith('i:') ? '건네주고 보상 받기' : '보상 받기'}</button>`}<button class="ghost" data-q="shop">${(TOWN_SPOTS.find(s => s.key === key) || {}).label || '볼일 보기'}</button></div>`;
  clearInterval(qType); let i = 0; const el = $('q-text'), full = `"${T_(say)}"`; if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = full; return; } qType = setInterval(() => { i += 2; if (!el.isConnected || i >= full.length) { clearInterval(qType); el.textContent = full; return; } el.textContent = full.slice(0, i); }, 28);
}
function closeTalk() { clearInterval(qType); $('q-modal').classList.add('hide'); document.body.classList.remove('q-talk'); canvas.focus(); }
const talkOpen = () => !$('q-modal').classList.contains('hide');
function qAct(a) {
  if (!qTalk) return; const { key, q } = qTalk, Q = qs();
  if (a === 'ok') { Q.act[q.id] = Q.cnt[q.goal[0]] || 0; Q.track = q.id; qTold[q.id] = 0; sfx.buy(); toast(`📜 「${q.name}」 시작! ${q.goal[2]}${q.goal[0].startsWith('v:') ? '' : ` ×${q.goal[1]}`}`, '#ffd86b'); closeTalk(); qCheck(); }
  else if (a === 'later') { qSkip[key] = 1; closeTalk(); }
  else if (a === 'claim') { if (!qReady(q)) return; if (q.goal[0].startsWith('i:')) S.items[q.goal[0].slice(2)] -= q.goal[1]; const r = qReward(q); delete Q.act[q.id]; Q.done[q.id] = Date.now(); if (Q.track === q.id) Q.track = Object.keys(Q.act)[0] || ''; qGive(r); const sp = TOWN_SPOTS.find(s => s.key === key), bond = !qNext(key); sfx.fanfare(); toast(`보상: ${rewardText(r)}`, '#ffe14d'); log(`퀘스트 완료: <b style="color:#ffe14d">${q.name}</b> · ${rewardText(r)}`, 'great'); for (let i = 0; i < 14; i++) parts.push({ x: sp.x + 16 + rand(-10, 10), y: GROUND - 40, vx: rand(-40, 40), vy: rand(-90, -30), g: 90, life: 1, max: 1, color: pick(['#ff7a9a', '#ffd84a', '#ffffff']), size: 2 }); if (bond) { recalc(); banner = { text: `인연 완성: ${Q_BOND[key][0]}`, sub: `${qNpcName(key)} · ${Q_BOND[key][2]} (영구)`, life: 3.4, max: 3.4, color: '#ff9ab8' }; flashT = 0.4; } closeTalk(); const st = qState(key); if (st === 'new') { bubble = { key, text: '참, 부탁이 하나 더 있는데...', life: 2.6 }; } }
  else if (a === 'shop') { if (qTalk.st === 'new') qSkip[key] = 1; closeTalk(); openSpot(TOWN_SPOTS.find(s => s.key === key)); }
  uiDirty = true; saveState();
}
$('q-modal').addEventListener('click', e => { if (performance.now() - qAt < 350) return; const b = e.target.closest('[data-q]'); if (b) { qAct(b.dataset.q); return; } if (e.target === $('q-modal') || e.target.closest('[data-qclose]')) { if (qTalk && qTalk.st === 'new') qSkip[qTalk.key] = 1; closeTalk(); return; } if (e.target.closest('.q-say')) { clearInterval(qType); const q = qTalk.q; $('q-text').textContent = `"${T_(qTalk.st === 'new' ? q.say : q.end)}"`; } });
// ---------- 의뢰 탭 ----------
function qWhere(k) { if (!QT[k]) return ''; const L = []; REGIONS.slice(0, BASE_REGIONS).forEach((r, i) => { if (i * 5 + 1 <= S.maxStage && r.mons.some(m => m.type === k)) L.push(`${r.name}(${i * 5 + 1}~${i * 5 + 5})`); }); return L.length ? `어디서: ${L.slice(-2).join(', ')}` : ''; }
function renderQuests() {
  const el = $('quest-list'); if (!el || !S) return; const D = qDaily(), Q = qs(), bar = (v, n) => `<div class="ach-bar"><i style="width:${v / n * 100}%"></i></div>`;
  let h = '<h4>📋 오늘의 의뢰</h4>'; if (!D) h += '<p class="hint">3스테이지에 가면 매일 의뢰 세 개를 받아요.</p>'; else { h += D.list.map((d, i) => { const v = qProg([d.k, d.n], d.base), ok = v >= d.n; return `<div class="ach q-row ${d.got ? 'done' : ok ? 'q-ok' : ''}"><b>${d.got ? '✓ ' : ''}${d.t}</b><small>${v} / ${d.n}</small>${bar(v, d.n)}<em>보상: ${rewardText(qDayReward(i))}</em>${ok && !d.got ? `<button class="small" data-qday="${i}">보상 받기</button>` : ''}</div>`; }).join('') + `<p class="hint">세 개를 모두 끝내면 ${rewardText(qDayAll())} 추가! ${D.all ? '<b>오늘은 다 했어요 ✓</b>' : '내일 0시에 새 의뢰가 와요.'}</p>`; }
  h += '<h4>📜 마을 사람들의 부탁</h4>'; for (const k in QUESTS) { const sp = townSpots().find(s => s.key === k), q = qNext(k), st = qState(k), B = Q_BOND[k]; if (!sp) { h += `<div class="ach q-row hidden"><b>??? ${heartsHTML(k)}</b><span>아직 마을에 없어요</span></div>`; continue; }
    if (!q) { h += `<div class="ach q-row done"><b>${sp.name} ${heartsHTML(k)}</b><span>${B[0]} · ${B[2]}</span></div>`; continue; } const v = st === 'act' || st === 'ready' ? qNow(q) : 0, on = q.id in Q.act;
    h += `<div class="ach q-row ${st === 'ready' ? 'q-ok' : ''}"><b>${sp.name} ${heartsHTML(k)}</b><span>${on ? `「${q.name}」 ${q.goal[2]}` : st === 'new' ? `새 부탁이 있어요: 「${q.name}」` : `다음 부탁: ${q.st}스테이지에 도달하면`}</span>${on ? `<small>${v} / ${q.goal[1]}</small>${bar(v, q.goal[1])}${qWhere(q.goal[0]) && st !== 'ready' ? `<span class="q-where">${qWhere(q.goal[0])}</span>` : ''}` : ''}<em>${st === 'ready' ? `마을의 ${sp.name}에게 가면 보상을 받아요` : on ? `보상: ${rewardText(qReward(q))}` : `네 번 도와주면: ${B[2]} (영구)`}</em>${on ? `<button class="small ghost" data-qtrack="${q.id}">${Q.track === q.id ? '✓ 화면에 표시 중' : '화면에 표시'}</button>` : ''}</div>`; }
  setHTML(el, h);
}
$('tab-quest').addEventListener('click', e => { const d = e.target.closest('[data-qday]'), t = e.target.closest('[data-qtrack]'); if (d) qClaimDay(+d.dataset.qday); else if (t) { const Q = qs(); Q.track = Q.track === t.dataset.qtrack ? '' : t.dataset.qtrack; renderQuests(); saveState(); } });
// 화면 위 한 줄: 따라가는 퀘스트
function questTrack() { const Q = qs(); let q = Q_BY[Q.track]; const rd = Object.keys(Q.act).map(i => Q_BY[i]).find(x => x && qReady(x)); if (scene === 'town' && rd) q = rd; if (!q || !(q.id in Q.act)) return null; return qReady(q) ? `「${q.name}」 완료! ${qNpcName(q.npc)}에게 가세요` : scene === 'boss' ? null : `${q.goal[2]} ${qNow(q)} / ${q.goal[1]}`; }
// ---------- 마을 표시 ----------
function drawQuestMarks() {
  if (scene !== 'town' || !S || RB) return; if (S.tut && !S.tut.done) return;
  for (const s of townSpots()) { if (bubble && bubble.key === s.key) continue; const st = s.key === 'board' ? (() => { const D = qs().day; return D && D.list.some(d => !d.got && qProg([d.k, d.n], d.base) >= d.n) ? 'ready' : null; })() : qState(s.key); if (!st) continue; const x = s.x + 16, y = GROUND - 62 - (Math.abs(heroCx() - x) < 24 ? 12 : 0) + Math.round(Math.sin(T * 4 + s.x) * 2), c = st === 'ready' ? ['#8aff9a', '#2ec86a'] : st === 'new' ? ['#fff0a0', '#ffc83a'] : ['#c8d0dc', '#8a96a8'];
    if (st === 'act') { for (let i = -1; i <= 1; i++) { _pxR('#1a1c2c', x + i * 4 - 2, y - 1, 4, 4); _pxR(c[0], x + i * 4 - 1, y, 2, 2); } continue; } if (!gfx.low) { ctx.globalAlpha = 0.2 + Math.sin(T * 4) * 0.07; cDisc(x, y - 4, 11, 11, c[1]); ctx.globalAlpha = 1; } _pxR('#1a1c2c', x - 3, y - 12, 6, 15);
    if (st === 'new') { _pxR(c[1], x - 2, y - 11, 4, 8); _pxR(c[0], x - 2, y - 11, 2, 8); _pxR(c[1], x - 2, y - 1, 4, 3); _pxR(c[0], x - 2, y - 1, 2, 3); } else { _pxR('#1a1c2c', x - 6, y - 12, 12, 10); for (const [a, b, w, h] of [[-5, -11, 10, 3], [2, -8, 3, 3], [-1, -6, 4, 3], [-1, -1, 3, 3], [-5, -8, 3, 2]]) _pxR(c[0], x + a, y + b, w, h); _pxR(c[1], x - 5, y - 9, 10, 1); } }
}
const boardSpr = () => evSpr('board', 44, 44, d => { for (const x of [5, 35]) mbx(d, x, 8, 4, 35, cloth5('#7a5230')); mbx(d, 2, 10, 40, 24, cloth5('#a8703a')); d.box(5, 13, 34, 18, '#6a4424'); bpo(d, [[0, 11], [22, 1], [44, 11]], cloth5('#c8543c')); for (const [x, y, w, h, c] of [[7, 14, 9, 11, '#fff4d8'], [18, 15, 10, 13, '#ffeab0'], [30, 14, 8, 10, '#e8f4ff']]) { d.box(x, y, w, h, c); for (let i = 3; i < h - 2; i += 2) d.box(x + 2, y + i, w - 4, 1, '#a89878'); d.box(x + (w >> 1), y, 2, 2, '#e43b44'); } });
function drawBoard(s) { ctx.drawImage(boardSpr(), s.x - 6, GROUND - 43); }
