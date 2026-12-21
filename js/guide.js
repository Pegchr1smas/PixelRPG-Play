// =====================================================================
//  v0.29: 게임 가이드 (설명서)
//   · 위쪽 "가이드" 버튼 / 가방·NPC 창의 "?" 버튼 → 해당 항목으로 바로
//   · NPC를 처음 만나면 무엇을 하는 곳인지 작은 소개 카드
//   · 재료 사전: 모든 재료의 쓰임새와 얻는 곳 (가지고 있는 개수도)
// =====================================================================
const GUIDE_SECTIONS = [
  { id: 'start', title: '처음이라면', body: () => `
    <p>몬스터를 잡고 <b>장비</b>를 모아서 점점 강해지는 게임이에요. 스테이지마다 몬스터를 다 잡으면 오른쪽 끝 <b>포탈</b>이 열려요.</p>
    <ol>
      <li><b>사냥</b>: 몬스터를 잡으면 골드·경험치·장비·재료가 떨어져요. 가까이 가면 자동으로 주워요</li>
      <li><b>장착</b>: 가방(<b>I</b>)에서 더 좋은 장비를 끼세요. "최고 장비 장착" 버튼이 편해요</li>
      <li><b>마을</b>: 포탈 옆 마을에서 NPC 앞에 서서 <b>E</b>를 누르면 강화·상점 같은 기능이 열려요</li>
      <li><b>보스</b>: 5스테이지마다 보스! 물약(<b>Q</b>)을 챙기고, 공격 신호가 보이면 <b>회피(C)</b>로 피하세요</li>
    </ol>
    <p class="hint">막히면? 지난 스테이지에서 장비를 더 모으고 <b>강화</b>하세요. 같은 장비 3개는 <b>합성</b>하면 한 등급 위가 돼요.</p>` },
  { id: 'control', title: '조작', body: () => `
    <table class="g-tbl">
      <tr><td><b>←→ / A D</b></td><td>이동 · <b>Shift</b> 달리기 (모바일은 달리기 ON/OFF)</td></tr>
      <tr><td><b>↑ W Space</b></td><td>점프 · <b>↓ S</b> 발판 아래로</td></tr>
      <tr><td><b>J</b></td><td>공격</td></tr>
      <tr><td><b>C</b></td><td>회피 (잠깐 무적, 스태미나 사용)</td></tr>
      <tr><td><b>1~4 · 5</b></td><td>스킬 · 무기 전용 스킬</td></tr>
      <tr><td><b>6 / R</b></td><td>필살기 (성광석 이상 무기, 게이지가 차면)</td></tr>
      <tr><td><b>Q</b></td><td>물약 · <b>T</b> 자동 사냥 · <b>E</b> NPC · <b>I</b> 가방 · <b>F</b> 전체화면</td></tr>
    </table>
    <p class="hint">키는 설정에서 바꿀 수 있어요. 휴대폰·태블릿은 화면 버튼으로 조작해요.</p>` },
  { id: 'gear', title: '장비 · 등급 · 재질', body: () => `
    <p>장비는 <b>무기·투구·갑옷·장갑·신발·반지</b> 6부위예요. 세기는 <b>재질</b>(나무 → … → 신성)과 <b>등급</b>(일반 → 초월), <b>강화 단계</b>로 정해져요.</p>
    <p><b>재질</b> (높을수록 1.8배씩 강해요)</p>
    <div class="g-chips">${MATERIALS.map((m, i) => `<span class="g-chip" style="border-color:${i === INFINITE_TIER ? '#8a7dff' : m.M}">${i === INFINITE_TIER ? '<b class="inf-t">무한</b>' : i === AWAKEN_TIER ? `<b class="rb">${m.name}</b>` : m.name}</span>`).join('')}</div>
    <ul>
      <li>나무 1 · 돌 8 · 철 15 · 은 22 · 금 29 · 미스릴 36 · 오리하르콘 43 · 용린 52스테이지부터 떨어져요</li>
      <li><b class="rb">${MATERIALS[AWAKEN_TIER].name}</b>·<b style="color:#fff4c2">신성</b>·<b class="inf-t">무한</b>은 떨어지지 않아요. 대장장이 <b>각성</b> 탭에서 만들어요</li>
    </ul>
    <p><b>등급</b> (높을수록 기본 능력치와 부가 능력치 줄이 많아요)</p>
    <div class="g-chips">${RARITIES.map(r => `<span class="g-chip" style="color:${r.color};border-color:${r.color}">${r.name}</span>`).join('')}</div>
    <ul>
      <li><b>신화</b>는 전설 3개 합성이나 보스 드롭(아주 드물게)으로만 · <b>초월</b>은 ${TRANS_UNLOCK_STAGE}스테이지 보스를 잡으면 해금</li>
      <li><b>세트</b>: 같은 재질을 2·4·6개 끼면 보너스, 6세트는 재질마다 특수 효과 (정보 탭에서 확인)</li>
      <li>직업마다 쓰는 무기가 달라요 (검사 검 · 도적 단검 · 전사 도끼 · 창병 창 · 궁수 활 · 마법사 지팡이). 직업은 훈련 교관에서 바꿔요</li>
    </ul>` },
  { id: 'enhance', title: '강화', body: () => `
    <p>대장장이 → <b>강화</b> 탭. 골드를 내고 장비를 +1씩 올려요. 단계가 오를수록 확률이 낮아져요.</p>
    <table class="g-tbl">
      <tr><td><b>+1~15</b></td><td>골드만 · +8부터는 실패하면 1단계 하락 (<b>보호 주문서</b>가 1번 막아줌)</td></tr>
      <tr><td><b>+16~20</b></td><td>모든 장비 · + 강화 결정</td></tr>
      <tr><td><b>+21~25</b></td><td>${MATERIALS[AWAKEN_TIER].name}·신성 장비만 · + 성광 조각, 신성석</td></tr>
      <tr><td><b>+26~30</b></td><td>신의 장비만 · + ${ITEM_DEFS.secret.name} (성공할 때만 사라져요)</td></tr>
      <tr><td><b>+31~40</b></td><td><span class="inf-t">무한의 무기</span>만 · + 심연의 핵 (성공할 때만 사라져요)</td></tr>
    </table>
    <p class="hint">강화한 장비를 재료로 합성하면 결과물이 가장 높은 강화 단계의 절반을 물려받아요.</p>` },
  { id: 'smith', title: '대장장이 (합성 · 각성 · 제작)', body: () => `
    <ul>
      <li><b>합성</b>: 부위·종류·재질·등급이 같은 장비 3개 → 다음 등급 1개 (무료). <b>마법 모루</b>가 있으면 주울 때 자동 합성</li>
      <li><b>각성</b>: ${MATERIALS[MAX_DROP_TIER].name} 장비 + 성광 조각 → <b class="rb">${MATERIALS[AWAKEN_TIER].name}</b> 장비 (등급·강화 유지). 성광석 무기부터 <b>필살기</b>를 쓸 수 있어요</li>
      <li><b style="color:#fff4c2">신의 장비 제작</b>: ${MATERIALS[AWAKEN_TIER].name} 장비 + 신성석 + 성광 조각 + ${ITEM_DEFS.secret.name} → 신의 장비. 부위마다 고유 효과 (날개·헤일로 등)</li>
      <li><b class="inf-t">무한의 무기 제작</b> (최종): 신화·초월 신의 무기 +${INF_CRAFT_LVL} 이상 + ${INF_CRAFT_NEED.map(([k, n]) => `${ITEM_DEFS[k].name} ${n}`).join(' · ')} → 무한의 무기 (능력치 약 2.5배, +40까지)</li>
    </ul>` },
  { id: 'enchant', title: '마법부여사 (인챈트)', body: () => `
    <p>${RESCUE_STAGE}스테이지 근처 철창에 갇힌 마법부여사를 구하면 마을에 와요. 속성석을 써서 장비에 특수 효과를 붙여요 (1·2·3단계: 속성석 ${ENCHANT_STONES.join('·')}개).</p>
    <ul>${Object.values(ENCHANTS).map(e => `<li><b style="color:${e.color}">${e.name}</b> (${e.weapon ? '무기' : '방어구'}): ${e.desc(e.vals[0])} …</li>`).join('')}</ul>
    <p><b style="color:#b98aff">◈ 심연 각인</b>: 하드 모드에서 나오는 <b>심연석</b>으로 장비마다 최대 ${ENGRAVE_MAX}번까지 겹쳐 새겨요 (항상 성공 · 인챈트와 따로). 무기는 1번마다 공격력 +${ENGRAVE_ATK * 100}%, 방어구는 체력 +${ENGRAVE_HP * 100}% · 받는 피해 -${(ENGRAVE_DR * 100).toFixed(1)}%</p>` },
  { id: 'shop', title: '상인 · 젬', body: () => `
    <ul>
      <li><b>상점</b>: 물약, 보호 주문서, 가방 확장, 버프 물약 등을 골드로 사요</li>
      <li><b>💎 젬</b>: 출석·도전과제·보스 첫 클리어·랭크 보상으로 받아요. 젬 상점에서 편의 기능과 <b>코스튬 뽑기</b>에 써요 (확률은 화면에 표시돼요)</li>
      <li>필요 없는 장비는 가방에서 <b>판매</b>하거나 <b>일괄 판매</b>하세요. 잠금(🔒)한 장비는 안 팔려요</li>
    </ul>` },
  { id: 'trainer', title: '훈련 교관 (직업 · 스킬 각성)', body: () => `
    <ul>
      <li><b>클래스 변경</b>: 직업을 바꾸면 지금 가진 무기는 팔리고 새 직업의 나무 무기를 받아요 (방어구·레벨·골드는 그대로, ∞·무한 무기는 남아요). 스킬 각성은 초기화되고 쓴 각성석은 모두 돌려받아요</li>
      <li><b>직업 스킬</b>: 1~4번 스킬은 직업마다 달라요. ${CLASS_KEYS.map(k => `<b>${CLASSES[k].name}</b> ${SKILLS.map(sk => (CLASS_SKILLS[CLASSES[k].weapon] || {})[sk.key] ? CLASS_SKILLS[CLASSES[k].weapon][sk.key].name : sk.name).join('·')}`).join(' / ')}</li>
      <li><b>스킬 각성 시련</b>: 각성석 3개로 1차, 고급 각성석 3개로 2차 시련에 도전해요. 이기면 스킬이 강해져요. 지면 다시 도전할 수 있어요</li>
    </ul>` },
  { id: 'town', title: '마을 사람들', body: () => `
    <table class="g-tbl">${TOWN_SPOTS.map(s => `<tr><td><b>${s.name}</b></td><td>${GUIDE_NPC[s.key] ? GUIDE_NPC[s.key].short : s.label}</td></tr>`).join('')}</table>
    <p class="hint">허수아비가 있는 훈련장 안쪽에서만 마을에서 스킬을 쓸 수 있어요. 나머지 마을은 안전구역이에요.</p>` },
  { id: 'content', title: '도전 콘텐츠', body: () => `
    <ul>
      <li><b>하드 모드</b>: 지역 보스를 노말로 깬 지역에서 켤 수 있어요. 몬스터 체력 약 7배 · 골드·경험치·재료↑ · 보스 첫 클리어 젬. 하드 ${HARD_CORE_STAGE}스테이지부터 <b>심연의 핵</b></li>
      <li><b>무한의 지역</b>: 100스테이지 ${boss100Name()}을(를) 잡으면 열려요. 101층부터 쓰러질 때까지 올라가며 랭크 보상 · <b>무한의 정수</b></li>
      <li><b>차원의 탑</b> (차원술사): ${TOWER_OPEN}스테이지 이후 · 기본 장비로 ${TOWER_FLOORS}층까지, 층마다 증강 선택 · 차원 조각으로 교환 · 정복하면 <b>차원의 인장</b></li>
      <li><b>보스 러시</b>: 90스테이지 보스를 잡으면 스테이지 선택 창에 열려요. 본편 보스 20마리 연속 · 잡은 수만큼 보상</li>
      <li><b>도전과제</b> (도전 탭): 목표를 이루면 젬 보상</li>
      <li><b>도감</b> (박물관장): 재질별 장비를 모두 모으면 공격력 보너스</li>
    </ul>` },
  { id: 'multi', title: '멀티 · 결투 · 채팅', body: () => `
    <ul>
      <li><b>멀티</b> 버튼: 같은 방에 들어온 친구와 같은 스테이지에서 함께 사냥해요. 보스방은 2명이면 보스가 조금 세져요 (혼자보다는 빨라요)</li>
      <li><b>결투</b>: 멀티 창에서 친구에게 신청 · <b>실력전</b>(둘 다 기본 철 장비) / <b>장비전</b>(지금 능력치 그대로) · 90초</li>
      <li><b>채팅</b>: Enter (모바일은 💬) · 머리 위 말풍선으로 보여요</li>
    </ul>` },
  { id: 'mats', title: '재료 사전', body: () => {
    const groups = {};
    for (const k in ITEM_DEFS) { const d = ITEM_DEFS[k]; (groups[d.kind] = groups[d.kind] || []).push(k); }
    const order = ['재료', '소모품', '버프', '영구', '기념품'];
    const kinds = Object.keys(groups).sort((a, b) => (order.indexOf(a) + 1 || 9) - (order.indexOf(b) + 1 || 9));
    return `<p class="hint">가진 개수가 오른쪽에 보여요. 가방 → 소지품에서도 눌러서 설명을 볼 수 있어요.</p>` + kinds.map(kd => `<h4>${kd}</h4><div class="g-mats">${groups[kd].sort((a, b) => itemGrade(b) - itemGrade(a)).map(k => {
      const d = ITEM_DEFS[k];
      return `<div class="g-mat"><img src="${itemDefIconURL(k)}" alt=""><div><b style="color:${RARITIES[itemGrade(k)].color}">${d.name}</b><span>${d.desc}</span></div><em>${S && S.items ? S.items[k] || 0 : 0}</em></div>`;
    }).join('')}</div>`).join('');
  } },
];
// NPC 첫 만남 소개 카드
const GUIDE_NPC = {
  shop:    { short: '물약·주문서·가방 확장 · 젬 상점', card: '필요한 물건을 골드로 사요. <b>체력 물약</b>은 꼭 챙기고, 가방이 꽉 차면 <b>가방 확장</b>!', sec: 'shop' },
  smith:   { short: '강화 · 합성 · 각성 · 신의/무한 장비 제작', card: '<b>강화</b>로 장비를 세게, 같은 장비 3개는 <b>합성</b>! 위쪽 탭에서 합성·각성으로 바꿀 수 있어요.', sec: 'smith' },
  enchant: { short: '속성석으로 장비에 특수 효과', card: '속성석(화염·독·전기·얼음·마력석)으로 장비에 <b>인챈트</b>를 붙여요.', sec: 'enchant' },
  trainer: { short: '직업 바꾸기 · 스킬 각성 시련', card: '<b>직업</b>을 바꾸거나 각성석으로 <b>스킬 각성 시련</b>에 도전해요.', sec: 'trainer' },
  paladin: { short: '함께 싸우는 동료 강화', card: '구해 준 성기사가 <b>동료</b>로 같이 싸워요. 골드로 강화하면 더 세져요.', sec: 'town' },
  museum:  { short: '장비 도감 · 수집 보너스', card: '장비를 모으면 <b>도감</b>이 채워지고, 재질별로 다 모으면 공격력 보너스!', sec: 'content' },
  arcane:  { short: '패시브 스킬 배우기 · 장착', card: '<b>패시브 스킬</b>을 배우고 슬롯에 끼워서 항상 켜 둬요.', sec: 'town' },
  tower:   { short: '차원의 탑 (기본 장비 로그라이크)', card: '내 장비 없이 <b>기본 장비</b>로 올라가는 탑! 층마다 증강을 골라요. 보상은 차원 조각.', sec: 'content' },
};
const GUIDE_TAB = { bag: 'gear', synth: 'smith', enhance: 'enhance', awaken: 'smith', enchant: 'enchant', shop: 'shop', ach: 'content', stats: 'gear', log: 'start', dev: 'start' };
let guideSec = 'start', guideCardT = null;

function openGuide(sec) {
  if (sec && GUIDE_SECTIONS.some(s => s.id === sec)) guideSec = sec;
  renderGuide();
  $('guide-modal').classList.remove('hide');
}
function closeGuide() { $('guide-modal').classList.add('hide'); if (typeof canvas !== 'undefined') canvas.focus(); }
function renderGuide() {
  const sec = GUIDE_SECTIONS.find(s => s.id === guideSec) || GUIDE_SECTIONS[0];
  $('guide-nav').innerHTML = GUIDE_SECTIONS.map(s => `<button class="small ${s.id === sec.id ? 'on' : 'ghost'}" data-gsec="${s.id}">${s.title}</button>`).join('');
  $('guide-body').innerHTML = `<h3>${sec.title}</h3>` + sec.body();
  $('guide-body').scrollTop = 0;
}
// NPC를 처음 만나면 소개 카드 (한 번만)
function guideFirstVisit(key) {
  if (!S || !GUIDE_NPC[key]) return;
  S.guideSeen = S.guideSeen || {};
  if (S.guideSeen[key]) return;
  S.guideSeen[key] = 1;
  const n = GUIDE_NPC[key], spot = TOWN_SPOTS.find(s => s.key === key);
  const el = $('guide-card');
  el.innerHTML = `<b>${spot ? spot.name : ''} 처음 만났어요!</b><span>${n.card}</span><div><button class="small" data-gsec="${n.sec}">자세히 보기</button><button class="ghost small" data-gclose="1">닫기</button></div>`;
  el.classList.remove('hide');
  clearTimeout(guideCardT);
  guideCardT = setTimeout(() => el.classList.add('hide'), 12000);
  saveState();
}

(function initGuide() {
  // 위쪽 "가이드" 버튼 · 서랍/NPC/교관 창의 "?" 버튼
  const set = $('btn-settings');
  const gb = document.createElement('button');
  gb.id = 'btn-guide'; gb.className = 'ghost small'; gb.textContent = '가이드'; gb.title = '게임 설명서';
  set.parentNode.insertBefore(gb, set);
  gb.addEventListener('click', () => openGuide());
  const q = (parent, id, pick) => {
    if (!parent) return;
    const b = document.createElement('button');
    b.id = id; b.className = 'ghost small g-q'; b.textContent = '?'; b.title = '설명 보기';
    const last = parent.lastElementChild;
    if (last.tagName === 'DIV') last.insertBefore(b, last.firstChild); else parent.insertBefore(b, last);
    b.addEventListener('click', e => { e.stopPropagation(); openGuide(pick()); });
  };
  q(document.querySelector('#drawer .drawer-head'), 'btn-guide-tab', () => { const a = document.querySelector('.tab-btn.active'); return GUIDE_TAB[a ? a.dataset.tab : 'bag']; });
  q(document.querySelector('#npc-modal .modal-head'), 'btn-guide-npc', () => { const k = $('npc-modal').dataset.key; return GUIDE_NPC[k] ? GUIDE_NPC[k].sec : 'town'; });
  q(document.querySelector('#class-modal .modal-head'), 'btn-guide-class', () => 'trainer');
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-gsec]');
    if (s) { $('guide-card').classList.add('hide'); openGuide(s.dataset.gsec); return; }
    if (e.target.closest('[data-gclose]')) $('guide-card').classList.add('hide');
  });
  $('btn-close-guide').addEventListener('click', closeGuide);
  $('guide-modal').addEventListener('click', e => { if (e.target.id === 'guide-modal') closeGuide(); });
})();
