/* HUFS Contents · 영어 학습 웹 프로토타입 (SwiftUI 0.12와 동일한 흐름) */
(() => {
'use strict';

/* ---------------- Content ---------------- */
const MODULE_TITLE = '경험을 이야기로 쓰기';
const SESSIONS = [['이야기의 순서 찾기', 4], ['관심사로 예문 바꾸기', 5], ['내 경험 쓰고 고치기', 6]];
const EVENTS = ['Finally, I arrived on campus.', 'First, I missed the bus.', 'Then, I decided to walk.'];
const SEQUENCE = [1, 2, 0];
const SAMPLE = 'I missed the bus. I walked to campus. I arrived before class.';
const ORIGINAL = 'First, I missed the bus.\nThen, I decided to walk.\nFinally, I found a quiet little café.';
const INTERESTS = [
  { id: 'media', tag: '#미디어', title: '미디어커뮤니케이션', objects: ['the interview', 'the video'] },
  { id: 'business', tag: '#IT비즈니스', title: 'IT 비즈니스', objects: ['the product demo', 'the team meeting'] },
  { id: 'campus', tag: '#외대캠퍼스', title: '외대 캠퍼스', objects: ['the campus tour', 'the study group'] },
];
const STEP_DONE = { overview: 0, order: 0, remix: 1, cloze: 1, compose: 2, coach: 2, report: 3 };
const XP_PER = 10;
const LESSON_PAGES = [
  { eyebrow: '01 · 개념', title: 'Narration이란?', paras: ['Narration은 일어난 일을 시간 순서에 따라 전하는 글쓰기 방식입니다. 여행이나 일상에서 겪은 일을 소재로 쓸 수 있습니다.', '누가, 언제, 어디에서 무엇을 했는지 설명하고, 사건이 어떻게 이어졌는지 순서대로 적습니다.'], example: 'I missed the bus, so I walked to campus.', note: '학습 목표: 경험을 시간 순서로 정리해 짧은 문단 쓰기' },
  { eyebrow: '02 · 글쓰기 전략', title: '시간 순서 표현', paras: ['시간 표현은 독자가 사건의 순서를 이해하도록 돕습니다.', 'First, then, after that, finally로 문장을 연결할 수 있습니다. 모든 문장에 반복하기보다 사건의 흐름이 바뀌는 곳에 사용합니다.'], example: ORIGINAL, note: '각 문장에서 사건의 순서를 나타내는 표현을 찾아보세요.' },
  { eyebrow: '03 · 예문', title: '하나의 문단으로 연결하기', paras: ['아래 문단에서 사건의 시작, 변화, 마무리를 찾아보세요. 마지막 문장에서는 사건의 결과나 느낀 점을 덧붙일 수 있습니다.'], example: 'Last Saturday, I took a different way home. At first, I felt a little lost. A few minutes later, I discovered a bookstore. I spent an hour there and left with a new favorite book.', note: '이야기의 전환점에 해당하는 문장은 무엇인가요?' },
];
const COURSES = [
  { code: 'W1', title: 'The Essence of Writing 1', sub: '영작문 · 5개 단원', units: ['Unit 1 Narration', 'Unit 2 Description', 'Unit 3 Process', 'Unit 4 Comparison', 'Unit 5 Opinion'] },
  { code: 'G', title: '실용영문법', sub: '문법 · 6개 단원', units: ['관사 a / the', '가산·불가산 명사', '형용사와 부사', '정중한 요청', '원인과 결과', '정의하기'] },
  { code: 'V', title: '영어 강의 영상', sub: '영상 · 2편', units: ['Narration 핵심 정리 (3분)', '형용사 순서 (2분)'] },
];

function remixCard(interest, variant) {
  const it = INTERESTS.find(i => i.id === interest);
  const object = it.objects[Math.abs(variant % 2)];
  return { interest, sentence: `First, I planned ${object}. Then, I shared my idea. Finally, we worked together.`,
    keyword: 'Then', meaning: '그다음에', grammar: '시간 순서 · 과거 시제', options: ['However', 'Then'], answer: 1 };
}

/* ---------------- State ---------------- */
const KEY = 'hufs-web-proto-v1';
const freshModule = (awarded = 0) => ({ step: 'overview', seconds: 0, order: [], orderChecked: false, firstOrder: null,
  example: null, variant: 0, choice: null, firstChoice: null, draft: '', original: null, reviewed: '', awarded });
const defaults = () => ({ signedIn: false, user: null, xp: 0, m: freshModule(), quiz: null, lessonPage: 0, readLesson: false,
  saved: [], settings: { notif: true, widget: true } });
let S;
try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = defaults(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

const correctOrder = () => JSON.stringify(S.m.order) === JSON.stringify(SEQUENCE);
const correctChoice = () => S.m.choice != null && S.m.example && S.m.choice === S.m.example.answer;
const firstScore = () => [S.m.firstOrder, S.m.firstChoice].filter(v => v === true).length;
const sentenceCount = t => t.split(/[.!?\n]/).filter(s => /[a-zA-Z]/.test(s)).length;
const level = xp => ({ lv: Math.floor(xp / 50) + 1, next: 50 - (xp % 50) });
function advance(next) {
  S.m.step = next;
  const done = STEP_DONE[next];
  if (done > S.m.awarded) { S.xp += (done - S.m.awarded) * XP_PER; S.m.awarded = done; toast(`+${XP_PER} XP · 세션 ${done} 완료`, '✓'); }
}
function feedbackFor(text) {
  const phrases = ['first', 'then', 'after that', 'finally', 'later', 'next', 'at first'];
  const found = phrases.filter(p => new RegExp('\\b' + p + '\\b', 'i').test(text));
  return { found, text: found.length ? `‘${found.join(', ')}’ 표현을 사용했어요. 마지막 문장에 그날의 결과나 느낀 점을 담았는지 확인해 보세요.`
    : '시간 순서 표현을 찾지 못했어요. 두 번째 사건이 첫 사건 뒤에 일어났다면 두 번째 문장을 ‘Then, …’으로 시작해 보세요.' };
}

/* ---------------- Utilities ---------------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const I = {
  x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  play: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
  arrow: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  chev: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg>',
  book: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V19c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z"/><path d="M12 6v13.5"/></svg>',
  check: '<svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7 12.5l3.2 3L17 9" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  retry: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v4.5h4.5"/></svg>',
  xc: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8.5 8.5l7 7m0-7l-7 7" stroke-linecap="round"/></svg>',
  speaker: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="wave" d="M15.5 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  spark: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8zM19 15l.9 2.6 2.6.9-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9z"/></svg>',
  doc: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M9 12h6M9 16h6"/></svg>',
  search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  trophy: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v3M8 21h8M9 17h6v4H9z"/></svg>',
  tabs: {
    home: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 2.5 11.2l1.3 1.5L5 11.7V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1v-8.3l1.2 1 1.3-1.5z"/></svg>',
    courses: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="5" width="4" height="15" rx="1"/><rect x="8.5" y="3" width="4" height="17" rx="1"/><path d="m14.5 5.6 3.8-1 3.6 14.5-3.8 1z"/></svg>',
    library: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>',
    my: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="10" r="3.3"/><path d="M5.8 18.6c1.4-2.2 3.6-3.4 6.2-3.4s4.8 1.2 6.2 3.4"/></svg>',
  },
};

let toastTimer;
function toast(msg, icon = '') {
  const t = $('#toast'); t.innerHTML = (icon ? `<span>${icon}</span>` : '') + esc(msg);
  t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}
function haptic() { if (navigator.vibrate) navigator.vibrate(8); }
function confetti() {
  const box = document.createElement('div'); box.className = 'confetti';
  const colors = ['#002D56', '#8D7150', '#C9AE8B', '#216E4A', '#7fa3c7'];
  for (let i = 0; i < 46; i++) {
    const c = document.createElement('i');
    c.style.left = Math.random() * 100 + '%'; c.style.background = colors[i % colors.length];
    c.style.animationDelay = Math.random() * .5 + 's'; c.style.animationDuration = 1.4 + Math.random() + 's';
    box.appendChild(c);
  }
  $('#screen').appendChild(box); setTimeout(() => box.remove(), 2800);
}
function speak(text, btn) {
  if (!('speechSynthesis' in window)) { toast('이 브라우저는 음성 재생을 지원하지 않아요'); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .9;
  btn && btn.classList.add('on');
  u.onend = u.onerror = () => btn && btn.classList.remove('on');
  speechSynthesis.speak(u);
}

/* ---------------- Navigation ---------------- */
const stackEl = $('#stack');
let stack = []; // {name, el}
let tab = 'home';

function mount(name, anim) {
  const el = document.createElement('section'); el.className = 'page'; el.dataset.name = name;
  el.innerHTML = Screens[name]();
  if (anim) el.classList.add(anim);
  el.addEventListener('animationend', () => el.classList.remove(anim), { once: true });
  stackEl.appendChild(el);
  Screens[name + 'Mounted'] && Screens[name + 'Mounted'](el);
  return el;
}
function push(name, modal = false) {
  haptic();
  const prev = stack[stack.length - 1];
  const el = mount(name, modal ? 'up-in' : 'push-in');
  if (prev && !modal) { prev.el.classList.add('push-out'); setTimeout(() => prev.el.classList.remove('push-out'), 450); }
  stack.push({ name, el, modal });
  onEnter(name);
}
function pop() {
  haptic();
  const top = stack.pop(); if (!top) return;
  onLeave(top.name);
  const prev = stack[stack.length - 1];
  if (prev) { refresh(prev); if (!top.modal) prev.el.classList.add('pop-in'); setTimeout(() => prev.el.classList.remove('pop-in'), 450); }
  top.el.classList.add(top.modal ? 'up-out' : 'pop-out');
  setTimeout(() => top.el.remove(), 420);
}
function resetTo(name) {
  stack.forEach(s => s.el.remove()); stack = [];
  const el = mount(name, 'fade-in'); stack.push({ name, el });
}
function refresh(entry = stack[stack.length - 1], stepAnim = false) {
  if (!entry) return;
  const sc = entry.el.querySelector('.scroll'); const y = sc ? sc.scrollTop : 0;
  entry.el.innerHTML = Screens[entry.name]();
  const nsc = entry.el.querySelector('.scroll');
  if (nsc) {
    if (stepAnim) { nsc.scrollTop = 0; nsc.querySelector('.content') && nsc.querySelector('.content').classList.add('content-step'); }
    else nsc.scrollTop = y;
  }
  Screens[entry.name + 'Mounted'] && Screens[entry.name + 'Mounted'](entry.el);
}

/* session timer */
let tick = null;
function onEnter(name) { if (name === 'module') startTimer(); }
function onLeave(name) { if (name === 'module') { stopTimer(); save(); } }
function startTimer() { stopTimer(); tick = setInterval(() => { if (!['overview', 'report'].includes(S.m.step) && !document.hidden) { S.m.seconds++; if (S.m.seconds % 5 === 0) save(); } }, 1000); }
function stopTimer() { clearInterval(tick); tick = null; }

/* ---------------- Sheets ---------------- */
const layer = $('#sheetLayer');
let sheetKind = null;
function openSheet(kind) {
  haptic(); sheetKind = kind;
  layer.innerHTML = `<div class="dim" data-act="closeSheet"></div>` + Sheets[kind]();
  requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('open')));
}
function refreshSheet() {
  const box = layer.querySelector('.sheet, .dialog'); if (!box) return;
  const y = box.scrollTop; const tmp = document.createElement('div'); tmp.innerHTML = Sheets[sheetKind]();
  box.innerHTML = tmp.firstElementChild.innerHTML; box.scrollTop = y;
}
function closeSheet() { layer.classList.remove('open'); sheetKind = null; setTimeout(() => { if (!sheetKind) layer.innerHTML = ''; }, 420); }

/* ---------------- Screens ---------------- */
const navbar = (title, left = '', right = '') => `<div class="navbar">${left ? `<div class="left">${left}</div>` : ''}<h2>${title}</h2>${right ? `<div class="right">${right}</div>` : ''}</div>`;
const closeBtn = (act = 'pop', label = '저장하고 닫기') => `<button class="circle-btn" data-act="${act}" aria-label="${label}">${I.x}</button>`;
const backBtn = `<button class="circle-btn" data-act="pop" aria-label="뒤로">${I.back}</button>`;
const logo = `<div class="logo"><b>HUFS</b><span>CONTENTS</span></div>`;
const tabbar = () => `<nav class="tabbar">${[['home', '학습'], ['courses', '강좌'], ['library', '보관함'], ['my', '마이']].map(([k, l]) =>
  `<button class="tab ${tab === k ? 'on' : ''}" data-act="tab" data-v="${k}">${I.tabs[k]}<span>${l}</span></button>`).join('')}</nav>`;

function moduleEntry() {
  const m = S.m, finished = m.step === 'report', done = STEP_DONE[m.step];
  const action = m.step === 'overview' ? '모듈 시작하기' : finished ? '학습 결과 보기' : `세션 ${done + 1} 이어하기`;
  return `<div class="card">
    <div class="eyebrow">영작문 모듈 &nbsp;·&nbsp; Narration</div>
    <div class="title2">${MODULE_TITLE}</div>
    ${m.step === 'overview' ? `<div class="sub" style="margin-bottom:18px">3개 세션 &nbsp;·&nbsp; 약 15분 &nbsp;·&nbsp; 읽기와 쓰기</div>`
      : `<div class="sub">${finished ? `3개 세션 완료 &nbsp;·&nbsp; ${m.awarded * XP_PER} XP` : `${done}/3 완료 &nbsp;·&nbsp; ${SESSIONS[done][0]}`}</div>
         <div class="progress" style="margin:14px 0 18px"><i style="width:${done / 3 * 100}%"></i></div>`}
    <button class="primary" data-act="openModule">${finished ? I.doc : I.play} ${action}</button>
  </div>`;
}

const Screens = {
  welcome: () => `<div class="page welcome" style="position:static;height:100%">
    <div class="hero">${logo}
      <h1>찾기 쉽고,<br>내 관심사에 맞춰<br>공부하는 영어</h1>
      <p>한국외대 HUFS Contents의 영어 강좌를<br>짧은 세션과 AI 피드백으로 이어서 학습해요.</p></div>
    <div class="bottom">
      <button class="primary" data-act="guest">체험 시작</button>
      <button class="primary ghost" data-act="toLogin">학교 계정 로그인</button>
      <p class="caption" style="text-align:center;margin-top:6px">프로토타입 · 실제 학교 서버에 연결하지 않습니다</p>
    </div></div>`,

  login: () => `<div class="scroll">${navbar('학교 계정 로그인', backBtn)}
    <p class="body" style="margin-top:10px">테스트 계정으로 모의 인증을 체험할 수 있어요.<br><span class="caption">실제 학교 계정은 입력하지 마세요.</span></p>
    <div style="display:flex;flex-direction:column;gap:12px">
      <div class="field-label">학번</div><input class="input" id="uid" inputmode="numeric" placeholder="202600001" autocomplete="off">
      <div class="field-label">비밀번호</div><input class="input" id="pw" type="password" placeholder="hufs-demo">
      <p class="caption" id="loginErr" style="color:var(--danger);min-height:18px"></p>
      <button class="primary" data-act="login">로그인</button>
      <button class="link" style="justify-content:center" data-act="fillDemo">테스트 계정 자동 입력</button>
    </div></div>`,

  main: () => {
    const body = { home: Tabs.home, courses: Tabs.courses, library: Tabs.library, my: Tabs.my }[tab]();
    return `<div class="scroll">${body}</div>${tabbar()}`;
  },

  module: () => {
    const m = S.m, step = m.step;
    const title = step === 'overview' ? '영작문 모듈' : step === 'report' ? '학습 결과' : `세션 ${STEP_DONE[step] + 1} / 3`;
    let head = '';
    if (step !== 'overview' && step !== 'report') {
      const [t, min] = SESSIONS[STEP_DONE[step]];
      head = `<div class="seg">${[0, 1, 2].map(n => `<i class="${n <= STEP_DONE[step] ? 'on' : ''}"></i>`).join('')}</div>
        <div class="title2">${t}</div><div class="sub" style="margin-bottom:20px">Narration &nbsp;·&nbsp; 약 ${min}분</div>`;
    }
    return `<div class="scroll">${navbar(title, closeBtn())}<div class="content">${head}${Steps[step]()}</div></div>
      <div class="actionbar">${Actions[step]()}</div>`;
  },

  lesson: () => {
    const p = LESSON_PAGES[S.lessonPage], n = S.lessonPage;
    return `<div class="scroll">${navbar('Unit 1 · Narration', backBtn, `<button class="text-btn" data-act="saveLesson">${S.saved.includes('narration') ? '저장됨' : '저장'}</button>`)}
      <div class="content">
      <div class="seg">${LESSON_PAGES.map((_, i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>
      <div class="eyebrow">${p.eyebrow}</div><div class="title2" style="margin-bottom:16px">${p.title}</div>
      ${p.paras.map(x => `<p class="body">${x}</p>`).join('')}
      <div class="card"><div class="row" style="margin-bottom:10px"><span class="caption">예문</span>
        <button class="speak" data-act="speak" data-text="${esc(p.example)}">${I.speaker} 듣기</button></div>
        <div class="serif" style="font-size:19px;line-height:1.6;white-space:pre-line">${esc(p.example)}</div></div>
      <p class="caption">${p.note}</p>
      <p class="caption" style="margin-top:22px">HUFS Contents · The Essence of Writing 1, Unit 1 재구성</p></div></div>
      <div class="actionbar" style="display:flex;gap:10px">
        <button class="primary ghost" style="flex:1" data-act="lessonPrev" ${n === 0 ? 'disabled' : ''}>이전</button>
        <button class="primary" style="flex:2" data-act="lessonNext">${n === LESSON_PAGES.length - 1 ? '읽기 완료' : '다음'}</button></div>`;
  },
};

const Tabs = {
  home: () => {
    const { lv, next } = level(S.xp);
    return `${logo}<div class="large-title">영어 학습</div>${moduleEntry()}
      <button class="row" style="width:100%;padding:6px 10px 18px" data-act="tab" data-v="my">
        <span><b style="font-size:17px">Lv. ${lv}</b> &nbsp;<span style="color:var(--sec)">${S.xp} XP</span></span>
        <span class="caption" style="display:flex;gap:6px;align-items:center;font-size:14px">다음 레벨까지 ${next} XP ${I.chev}</span></button>
      <button class="link" style="padding:8px 2px 18px" data-act="openLesson">${I.book} Narration 교재 바로 읽기</button>
      <div class="card">
        <div class="row" style="justify-content:flex-start;gap:10px;margin-bottom:12px"><span class="title2" style="font-size:19px">AI 복습</span><span class="chip">미리보기</span></div>
        <div style="font-size:17px;margin-bottom:8px">Narration · 1분 퀴즈</div>
        <div class="caption" style="font-size:14px;margin-bottom:12px">${S.m.firstOrder === false ? '지난 오답 ‘사건 순서’를 다시 확인해 보세요.' : '첫 영어 단원을 한 문제로 미리 확인해보세요.'}</div>
        <button class="link row" style="width:100%" data-act="quiz"><span>퀴즈 풀기</span>${I.arrow}</button></div>
      <div class="row" style="margin:8px 0 12px"><span class="title2" style="font-size:20px">영어 강좌</span><button class="link" data-act="tab" data-v="courses">전체 보기</button></div>
      <div class="card pad16">${COURSES.map(c => `<button class="list-row" data-act="tab" data-v="courses"><span class="thumb">${c.code}</span>
        <span style="flex:1"><b>${c.title}</b><div class="caption" style="margin-top:4px">${c.sub}</div></span>${I.chev}</button>`).join('')}</div>`;
  },
  courses: () => `<div class="large-title" style="margin-top:10px">강좌</div>
    <label class="search">${I.search}<input id="q" placeholder="강좌, 단원 검색" value="${esc(Tabs._q || '')}"></label>
    <div id="courseList">${Tabs.courseList()}</div>`,
  courseList: () => {
    const q = (Tabs._q || '').toLowerCase();
    const list = COURSES.map(c => ({ ...c, units: c.units.filter(u => !q || (c.title + u).toLowerCase().includes(q)) })).filter(c => c.units.length);
    if (!list.length) return `<div style="text-align:center;padding:60px 0;color:var(--sec)">‘${esc(Tabs._q)}’ 검색 결과가 없어요<br><span class="caption">강좌 이름이나 단원명으로 검색해 보세요.</span></div>`;
    return list.map(c => `<div class="card pad16"><div class="row" style="margin-bottom:6px"><b style="font-size:17px">${c.title}</b><span class="caption">${c.sub}</span></div>
      ${c.units.map((u, i) => `<button class="list-row" data-act="${c.code === 'W1' && i === 0 ? 'openLesson' : 'soon'}"><span class="thumb" style="width:40px;height:40px;font-size:13px">${String(i + 1).padStart(2, '0')}</span><span style="flex:1">${u}</span>${c.code === 'W1' && i === 0 && S.readLesson ? '<span class="chip" style="color:var(--success)">완료</span>' : ''}${I.chev}</button>`).join('')}</div>`).join('');
  },
  library: () => {
    const items = [];
    if (S.saved.includes('narration')) items.push(['W1', 'Unit 1 Narration', 'The Essence of Writing 1', 'openLesson']);
    if (S.m.example) items.push(['Aa', esc(S.m.example.sentence), `복습 문장 · ${S.m.example.keyword} ${S.m.example.meaning}`, 'widget']);
    if (S.m.step === 'report') items.push(['✎', '내가 쓴 글', esc(S.m.draft.slice(0, 40)) + '…', 'openModule']);
    return `<div class="large-title" style="margin-top:10px">보관함</div>
      ${items.length ? `<div class="card pad16">${items.map(([c, t, s, a]) => `<button class="list-row" data-act="${a}"><span class="thumb">${c}</span><span style="flex:1"><b class="${c === 'Aa' ? 'serif' : ''}">${t}</b><div class="caption" style="margin-top:4px">${s}</div></span>${I.chev}</button>`).join('')}</div>`
        : `<div style="text-align:center;padding:80px 20px;color:var(--sec)">${I.tabs.library.replace('<svg', '<svg width="44" height="44"')}<p style="margin-top:12px">아직 저장한 자료가 없어요</p><p class="caption">교재의 ‘저장’이나 모듈의 복습 문장이 여기에 모여요.</p></div>`}`;
  },
  my: () => {
    const { lv, next } = level(S.xp); const m = S.m;
    return `<div class="large-title" style="margin-top:10px">마이</div>
      <div class="card"><div class="row"><div><div class="title2" style="font-size:20px">${S.user ? S.user + ' 님' : '체험 사용자'}</div><div class="caption" style="margin-top:4px">${S.user ? '한국외국어대학교 · 모의 인증' : '로그인 없이 체험 중'}</div></div>
        <span class="thumb" style="border-radius:50%">${S.user ? 'H' : 'G'}</span></div>
        <div class="divider"></div><div class="row"><b>Lv. ${lv}</b><span class="caption">${S.xp} XP · 다음 레벨까지 ${next} XP</span></div>
        <div class="progress" style="margin-top:10px"><i style="width:${(S.xp % 50) / 50 * 100}%"></i></div></div>
      <div class="headline">나의 영어 학습</div>
      <div class="card pad16">
        <button class="list-row" data-act="openModule"><span class="thumb">W</span><span style="flex:1"><b>${MODULE_TITLE}</b><div class="caption" style="margin-top:4px">${STEP_DONE[m.step]}/3 세션 · 학습 ${String(Math.floor(m.seconds / 60)).padStart(2, '0')}:${String(m.seconds % 60).padStart(2, '0')}</div></span>${I.chev}</button>
        <button class="list-row" data-act="openLesson"><span class="thumb">W1</span><span style="flex:1"><b>Narration 교재</b><div class="caption" style="margin-top:4px">${S.readLesson ? '읽기 완료' : `${S.lessonPage + 1}/3 페이지`}</div></span>${I.chev}</button></div>
      <div class="headline">설정</div>
      <div class="card pad16">
        <div class="list-row"><span style="flex:1">학습 알림</span><button class="toggle ${S.settings.notif ? 'on' : ''}" data-act="toggle" data-v="notif" aria-label="학습 알림"></button></div>
        <div class="list-row"><span style="flex:1">위젯에 복습 문장 표시</span><button class="toggle ${S.settings.widget ? 'on' : ''}" data-act="toggle" data-v="widget" aria-label="위젯 표시"></button></div>
        <button class="list-row" data-act="logout"><span style="flex:1;color:var(--danger)">${S.user ? '로그아웃' : '체험 종료'}</span></button></div>
      <p class="caption" style="text-align:center">HUFS Contents 프로토타입 0.12 · Web</p>`;
  },
};

const Steps = {
  overview: () => `<div class="title2">${MODULE_TITLE}</div><div class="sub" style="margin-bottom:16px">읽기와 쓰기 &nbsp;·&nbsp; 약 15분</div>
    <p class="body">시간 순서를 나타내는 표현을 익히고, 캠퍼스에서 보낸 하루를 영어 3~4문장으로 완성해요.</p>
    <div class="card">${SESSIONS.map(([t, min], i) => `${i ? '<div class="divider"></div>' : ''}<div class="row" style="justify-content:flex-start;gap:14px">
      <b style="color:var(--navy);font-variant-numeric:tabular-nums">0${i + 1}</b><div><b style="font-size:17px">${t}</b><div class="sub" style="margin-top:4px">약 ${min}분 · ${['읽기', '읽기 · AI 리믹스', '쓰기 · AI 피드백'][i]}</div></div></div>`).join('')}</div>
    <p class="caption" style="font-size:14px;margin-bottom:12px">각 세션을 처음 마치면 10 XP를 받아요. 중간에 닫아도 이어서 학습할 수 있어요.</p>
    <p class="caption">HUFS Contents · The Essence of Writing 1, Unit 1 재구성<br>예문·문제·피드백 예시 제작에 생성형 AI를 활용했습니다.</p>`,

  order: () => {
    const m = S.m;
    return `<p class="body">First는 시작, Then은 그다음 사건, Finally는 마지막 사건을 알려줘요.</p>
      <div class="headline">일어난 순서대로 문장을 눌러 보세요.</div>
      ${EVENTS.map((e, i) => { const pos = m.order.indexOf(i);
        return `<button class="option ${pos >= 0 ? 'sel' : ''}" data-act="pick" data-v="${i}" ${m.orderChecked ? 'disabled' : ''}>
          <span class="num">${pos >= 0 ? pos + 1 : ''}</span><span class="txt">${e}</span></button>`; }).join('')}
      ${m.orderChecked ? result(correctOrder(), correctOrder() ? '버스를 놓치고, 걸어서 학교에 도착했어요.' : 'First로 시작해서 Then, Finally 순서로 이어 보세요.')
        + (!correctOrder() ? `<div class="hint">💡 힌트 · ‘First’가 들어간 문장이 가장 먼저 일어난 일이에요.</div>` : '')
        : `<p class="caption">다시 누르면 선택이 취소돼요.</p>`}`;
  },

  remix: () => {
    const c = S.m.example; const it = c && INTERESTS.find(i => i.id === c.interest);
    const sentence = c ? c.sentence.replace(/\b(First|Then|Finally)\b/g, '<mark>$1</mark>') : esc(ORIGINAL).replace(/\n/g, ' ');
    return `<p class="body">관심사를 고르고, 사건을 잇는 세 표현이 어떻게 쓰였는지 살펴보세요.</p>
      <div class="card pad16">
        <div class="row"><span class="caption" style="font-weight:600">문맥 리믹스 <span class="ai-badge" style="margin-left:4px">${I.spark} AI</span></span>
          <button class="link" style="font-size:13px" data-act="original">원문</button></div>
        <div class="tags">${INTERESTS.map(i => `<button class="tag ${c && c.interest === i.id ? 'on' : ''}" data-act="interest" data-v="${i.id}">${i.tag}</button>`).join('')}</div>
        <div class="remix-box" id="remixBox" data-act="remixTap">
          <div class="row"><span class="caption">${c ? it.tag : '원문 예문'}</span><span class="caption" id="remixState">${c ? '검수 예문' : '예문을 두 번 탭해 보세요'}</span></div>
          <div class="sent">${sentence}</div>
          ${c ? `<b>${c.keyword} · ${c.meaning}</b><div class="caption" style="margin-top:4px">${c.grammar}</div>` : ''}
        </div>
        ${c ? `<div class="row" style="margin-top:8px"><button class="speak" data-act="speak" data-text="${esc(c.sentence)}">${I.speaker} 예문 듣기</button>
          <button class="link" style="font-size:14px" data-act="widget">내 문장 위젯</button></div>
          <p class="caption">위젯에 저장됨 · 같은 문장으로 10초 복습</p>`
          : `<p class="caption" style="margin-top:12px">관심사를 선택하거나 예문을 두 번 탭해보세요.</p>`}
      </div>
      <div class="hint">AI 기능 · 학습자가 고른 관심사에 맞춰 같은 문법 표현(First · Then · Finally)을 유지한 새 예문을 만들어요. 시연에서는 교수자가 검수한 예문을 보여줍니다.</div>`;
  },

  cloze: () => {
    const m = S.m, c = m.example, ok = correctChoice();
    const sent = ok ? c.sentence.replace(/\bThen\b/, '<span class="blank">Then</span>') : c.sentence.replace(/\bThen\b/, '<span class="blank">&nbsp;</span>');
    return `<p class="body">방금 읽은 문장에서 ‘그다음에’를 뜻하는 표현은 무엇인가요?</p>
      <div class="card"><div class="cloze-sent">${sent}</div></div>
      ${c.options.map((o, i) => `<button class="choice ${m.choice === i ? (ok ? 'ok' : 'no') : ''}" data-act="answer" data-v="${i}" ${ok ? 'disabled' : ''}>
        <span>${o}</span>${m.choice === i ? (ok ? I.check : I.xc) : ''}</button>`).join('')}
      ${m.choice != null ? result(ok, ok ? 'Then은 앞의 사건과 다음 사건을 이어 줘요.' : 'However는 앞의 내용과 대조할 때 사용해요. 다른 답을 골라 보세요.') : ''}`;
  },

  compose: () => {
    const n = sentenceCount(S.m.draft);
    return `<p class="body">캠퍼스에서 겪은 일을 영어 3~4문장으로 적어 보세요. 사건 사이에 Then을 넣어 보세요.</p>
      <textarea class="editor" id="draft" placeholder="e.g. First, I ... Then, I ... Finally, I ..." aria-label="영어로 내 경험 쓰기" spellcheck="false">${esc(S.m.draft)}</textarea>
      <div class="counter"><span id="cnt" class="${n >= 3 && n <= 4 ? 'ok' : ''}">${n}문장 ${n >= 3 && n <= 4 ? '✓' : '/ 3~4문장'}</span><span>기기에 자동 저장</span></div>
      <div id="composeHelp">${composeHelp()}</div>`;
  },

  coach: () => {
    const m = S.m, fb = feedbackFor(m.reviewed);
    const shown = m.original && m.original !== m.reviewed
      ? esc(m.reviewed).replace(/\b(Then|First|Finally|After that|Next|Later)\b,?/g, '<ins>$&</ins>') : esc(m.reviewed);
    return `<div class="card"><div class="caption" style="font-weight:600;margin-bottom:10px">내가 쓴 글</div>
        <div class="serif diff" style="font-size:18px;line-height:1.6">${shown}</div></div>
      <div id="aiArea">
        <div class="ai-card"><div class="who"><span class="ai-ico">${I.spark}</span>AI 작문 피드백</div><p class="caption" style="margin:-4px 0 10px">시연용 · 시간 표현을 규칙으로 확인해요</p>
          <p style="line-height:1.6">${fb.text}</p>
          ${fb.found.length ? `<div class="found">${fb.found.map(f => `<span>✓ ${f}</span>`).join('')}</div>` : ''}</div>
        ${m.reviewed === SAMPLE ? `<button class="link" data-act="applyThen">${I.spark} 두 번째 문장에 Then 적용하기</button>` : ''}
        <button class="link" data-act="editAgain">직접 수정하기</button>
      </div>`;
  },

  report: () => {
    const m = S.m, fb = feedbackFor(m.draft), c = m.example;
    const t = `${String(Math.floor(m.seconds / 60)).padStart(2, '0')}:${String(m.seconds % 60).padStart(2, '0')}`;
    const passage = (l, x, extra = '') => `<div class="card"><div class="caption" style="font-weight:600;margin-bottom:10px">${l}</div><div class="serif ${extra}" style="font-size:18px;line-height:1.6">${x}</div></div>`;
    return `<div class="badge-big">${I.trophy}</div>
      <div class="title2" style="font-size:26px">세 세션을 모두 마쳤어요</div><div class="sub" style="margin-bottom:20px">${MODULE_TITLE}</div>
      <div class="card"><div class="lc"><span>완료한 세션</span><span>3 / 3</span></div>
        <div class="lc"><span>첫 시도 정답</span><span>${firstScore()} / 2</span></div>
        <div class="lc"><span>학습 시간</span><span>${t}</span></div><div class="divider"></div>
        <div class="lc accent"><span>모듈 누적 경험치</span><span>${m.awarded * XP_PER} XP</span></div></div>
      <div class="headline">세션별 결과</div>
      <div style="margin-bottom:18px">
        <div class="srow"><b>01</b>사건 순서 · ${m.firstOrder === true ? '첫 시도 정답' : '다시 풀어 정답'}</div>
        <div class="srow"><b>02</b>연결 표현 · ${m.firstChoice === true ? '첫 시도 정답' : '다시 풀어 정답'}</div>
        <div class="srow"><b>03</b>작문 · ${m.original === m.draft ? '초안 유지' : '수정 완료'}</div></div>
      ${m.original && m.original !== m.draft ? passage('초안', esc(m.original)) : ''}
      ${passage('최종본', esc(m.draft).replace(/\b(Then|First|Finally)\b,?/g, '<ins>$&</ins>'), 'diff')}
      <div class="ai-card"><div class="who"><span class="ai-ico">${I.spark}</span>AI 작문 피드백 · 시연</div><p style="line-height:1.6;font-size:15px">${fb.text}</p></div>
      ${c ? passage(`복습할 표현 · ${c.keyword} ${c.meaning}`, esc(c.sentence)) + `<button class="link" data-act="widget">내 문장 위젯에서 복습하기 ${I.arrow}</button>` : ''}
      <button class="link" data-act="restart">${I.retry} 모듈 다시 연습하기</button>`;
  },
};

function result(ok, text) {
  return `<div class="result ${ok ? 'ok' : 'no'}"><div class="lab">${ok ? I.check : I.retry} ${ok ? '정답이에요' : '한 번 더 생각해 볼까요?'}</div><p>${text}</p></div>`;
}
function composeHelp() {
  const n = sentenceCount(S.m.draft);
  if (!S.m.draft.trim()) return `<button class="link" data-act="sample">예시 초안 불러오기</button>`;
  if (n < 3 || n > 4) return `<p style="font-size:15px">마침표나 줄바꿈으로 영어 문장 3~4개를 구분해 주세요.</p>`;
  return '';
}

const Actions = {
  overview: () => `<button class="primary" data-act="go" data-v="order">세션 1 시작하기</button>`,
  order: () => !S.m.orderChecked ? `<button class="primary" data-act="checkOrder" ${S.m.order.length === 3 ? '' : 'disabled'}>순서 확인하기</button>`
    : correctOrder() ? `<button class="primary" data-act="advance" data-v="remix">세션 2로 이동</button>`
    : `<button class="primary" data-act="reorder">다시 배열하기</button>`,
  remix: () => `<button class="primary" data-act="go" data-v="cloze" ${S.m.example ? '' : 'disabled'}>빈칸 풀기</button>`,
  cloze: () => `<button class="primary" data-act="advance" data-v="compose" ${correctChoice() ? '' : 'disabled'}>세션 3으로 이동</button>`,
  compose: () => { const n = sentenceCount(S.m.draft); return `<button class="primary" id="fbBtn" data-act="review" ${n >= 3 && n <= 4 ? '' : 'disabled'}>${I.spark} AI 피드백 받기</button>`; },
  coach: () => `<button class="primary" data-act="advance" data-v="report">제출하고 결과 보기</button>`,
  report: () => `<button class="primary" data-act="goHome">학습 홈으로</button>`,
};

/* ---------------- Sheets ---------------- */
const Sheets = {
  quiz: () => {
    const q = S.quiz || {}; const opts = ['First', 'However', 'Because']; const ok = q.choice === 0;
    return `<div class="sheet"><div class="grabber"></div>
      <div class="row" style="margin-bottom:14px"><span class="title2" style="font-size:20px">AI 복습 · 1분 퀴즈</span><button class="circle-btn" data-act="closeSheet" style="width:36px;height:36px">${I.x}</button></div>
      <p class="caption" style="margin-bottom:12px">${S.m.firstOrder === false ? '지난 오답(사건 순서)에서 골랐어요' : '최근 학습 단원(Narration)에서 골랐어요'} · 미리보기</p>
      <div class="card"><div class="cloze-sent"><span class="blank">${ok ? 'First' : '&nbsp;'}</span>, I missed the bus. Then, I decided to walk.</div></div>
      <p class="body">빈칸에 들어갈 가장 알맞은 표현은?</p>
      ${opts.map((o, i) => `<button class="choice ${q.choice === i ? (ok ? 'ok' : 'no') : ''}" data-act="quizAnswer" data-v="${i}" ${ok ? 'disabled' : ''}><span>${o}</span>${q.choice === i ? (ok ? I.check : I.xc) : ''}</button>`).join('')}
      ${q.choice != null ? result(ok, ok ? 'First는 첫 번째 사건을 알려줘요. 다음 문장의 Then과 짝을 이룹니다.' : '이 문장은 이야기의 첫 사건이에요. 시작을 알리는 표현을 골라 보세요.') : ''}
      ${ok ? `<button class="primary" style="margin-top:12px" data-act="closeSheet">완료</button>` : ''}</div>`;
  },
  widget: () => {
    const c = S.m.example || remixCard('campus', 1); const w = S.widget || {}; const ok = w.choice === c.answer;
    const sent = c.sentence.replace(/\bThen\b/, `<span class="blank">${ok ? 'Then' : '&nbsp;'}</span>`);
    return `<div class="sheet"><div class="grabber"></div>
      <div class="row" style="margin-bottom:6px"><span class="title2" style="font-size:20px">내 문장 위젯</span><button class="circle-btn" data-act="closeSheet" style="width:36px;height:36px">${I.x}</button></div>
      <p class="caption" style="margin-bottom:16px">앱 안 미리보기 · 실제 iPhone 홈 화면에서는 위젯 편집으로 추가해요.</p>
      <div class="homescreen">
        <div class="widget"><div class="w-top"><span>HUFS · 10초 복습</span><span>${INTERESTS.find(i => i.id === c.interest).tag}</span></div>
          <div class="w-q">${sent}</div>
          <div class="w-opts">${c.options.map((o, i) => `<button class="${w.choice === i ? (ok ? 'ok' : 'no') : ''}" data-act="widgetAnswer" data-v="${i}">${o}</button>`).join('')}</div>
          ${w.choice != null ? `<p style="font-size:12px;margin-top:10px;color:${ok ? 'var(--success)' : 'var(--danger)'}">${ok ? '✓ 정답 · Then = 그다음에' : '다시 골라 보세요'}</p>` : ''}</div>
        <div class="apps">${'<i></i>'.repeat(8)}</div></div>
      <p class="caption">개인이 쓴 초안은 위젯에 보내지 않아요. 앱에서 읽은 리믹스 예문만 표시돼요.</p>
      ${ok ? `<button class="primary" style="margin-top:16px" data-act="widgetNext">다음 문제</button>` : ''}</div>`;
  },
  restart: () => `<div class="dialog"><h3>모듈을 다시 연습할까요?</h3><p>이전 결과와 글을 새 연습으로 교체합니다. 획득한 XP는 유지됩니다.</p>
    <div class="btns"><button data-act="closeSheet">취소</button><button class="danger" data-act="doRestart">다시 시작</button></div></div>`,
  logout: () => `<div class="dialog"><h3>${S.user ? '로그아웃할까요?' : '체험을 종료할까요?'}</h3><p>학습 기록은 이 기기에 남아 있어요.</p>
    <div class="btns"><button data-act="closeSheet">취소</button><button class="danger" data-act="doLogout">확인</button></div></div>`,
};

/* ---------------- Actions ---------------- */
let remixTapAt = 0, aiBusy = false;
function chooseInterest(id) {
  const m = S.m; m.variant++;
  const box = $('#remixBox'); if (box) { box.classList.add('loading'); box.insertAdjacentHTML('beforeend', '<div class="shimmer"></div>'); const st = $('#remixState'); if (st) st.innerHTML = `<span class="ai-badge">${I.spark} 예문 만드는 중</span>`; }
  aiBusy = true;
  setTimeout(() => { aiBusy = false; m.example = remixCard(id, m.variant); m.choice = null; save(); refresh(); }, 750);
}

const Act = {
  pop: () => pop(),
  guest: () => { S.signedIn = true; S.user = null; save(); resetTo('main'); toast('체험 모드로 시작했어요'); },
  toLogin: () => push('login'),
  fillDemo: () => { $('#uid').value = '202600001'; $('#pw').value = 'hufs-demo'; },
  login: () => {
    const u = $('#uid'), p = $('#pw');
    if (u.value.trim() === '202600001' && p.value === 'hufs-demo') { S.signedIn = true; S.user = u.value.trim(); save(); resetTo('main'); toast('로그인했어요', '✓'); }
    else { [u, p].forEach(x => { x.classList.remove('err'); void x.offsetWidth; x.classList.add('err'); }); $('#loginErr').textContent = '학번 또는 비밀번호가 맞지 않아요. 테스트 계정을 사용해 주세요.'; }
  },
  tab: v => { if (tab === v) { const sc = stack[0].el.querySelector('.scroll'); sc && sc.scrollTo({ top: 0, behavior: 'smooth' }); return; } haptic(); tab = v; refresh(stack[0], true); },
  openModule: () => { if (stack[stack.length - 1].name === 'module') return; push('module', true); },
  openLesson: () => push('lesson'),
  lessonPrev: () => { S.lessonPage = Math.max(0, S.lessonPage - 1); save(); refresh(undefined, true); },
  lessonNext: () => { if (S.lessonPage < LESSON_PAGES.length - 1) { S.lessonPage++; save(); refresh(undefined, true); } else { S.readLesson = true; save(); pop(); toast('Narration 교재를 다 읽었어요', '✓'); } },
  saveLesson: () => { const i = S.saved.indexOf('narration'); i >= 0 ? S.saved.splice(i, 1) : S.saved.push('narration'); save(); refresh(); toast(i >= 0 ? '보관함에서 뺐어요' : '보관함에 저장했어요'); },
  soon: () => toast('시연 범위 밖의 단원이에요 · Unit 1 Narration을 열어 보세요'),
  speak: (v, el) => speak(el.dataset.text, el),
  quiz: () => { S.quiz = {}; openSheet('quiz'); },
  quizAnswer: v => { S.quiz.choice = +v; haptic(); refreshSheet(); },
  widget: () => { S.widget = {}; openSheet('widget'); },
  widgetAnswer: v => { S.widget.choice = +v; haptic(); refreshSheet(); },
  widgetNext: () => { if (S.m.example) { S.m.example = remixCard(S.m.example.interest, S.m.variant + 1); } S.widget = {}; refreshSheet(); },
  closeSheet: () => closeSheet(),
  toggle: v => { S.settings[v] = !S.settings[v]; save(); refresh(); },
  logout: () => openSheet('logout'),
  doLogout: () => { closeSheet(); S.signedIn = false; S.user = null; save(); tab = 'home'; resetTo('welcome'); },
  /* module */
  go: v => { S.m.step = v; save(); refresh(undefined, true); },
  advance: v => { advance(v); save(); refresh(undefined, true); if (v === 'report') { confetti(); } },
  pick: v => { const i = +v, o = S.m.order, p = o.indexOf(i); p >= 0 ? o.splice(p, 1) : o.push(i); haptic(); refresh(); },
  checkOrder: () => { if (S.m.firstOrder == null) S.m.firstOrder = correctOrder(); S.m.orderChecked = true; save(); refresh(); },
  reorder: () => { S.m.order = []; S.m.orderChecked = false; refresh(); },
  interest: v => { if (!aiBusy) chooseInterest(v); },
  remixTap: (v, el, e) => {
    if (aiBusy || e.target.closest('button')) return;
    const now = Date.now();
    if (now - remixTapAt < 400) { const ids = INTERESTS.map(i => i.id); const cur = S.m.example ? ids.indexOf(S.m.example.interest) : -1; chooseInterest(ids[(cur + 1) % ids.length]); remixTapAt = 0; }
    else remixTapAt = now;
  },
  original: () => { S.m.example = null; save(); refresh(); },
  answer: v => { S.m.choice = +v; if (S.m.firstChoice == null) S.m.firstChoice = correctChoice(); haptic(); save(); refresh(); },
  sample: () => { S.m.draft = SAMPLE; save(); refresh(); },
  review: () => {
    if (S.m.original == null) S.m.original = S.m.draft;
    S.m.reviewed = S.m.draft; S.m.step = 'coach'; save(); refresh(undefined, true);
    const area = $('#aiArea'); if (!area) return; const html = area.innerHTML;
    area.innerHTML = `<div class="ai-card"><div class="who"><span class="ai-ico">${I.spark}</span>AI가 글을 읽고 있어요</div><div class="typing"><i></i><i></i><i></i></div></div>`;
    const btn = document.querySelector('.actionbar .primary'); btn && (btn.disabled = true);
    setTimeout(() => { area.innerHTML = html; area.firstElementChild.classList.add('content-step'); btn && (btn.disabled = false); }, 1100);
  },
  applyThen: () => { S.m.draft = SAMPLE.replace('I walked', 'Then, I walked'); S.m.reviewed = S.m.draft; save(); refresh(); toast('Then을 적용했어요', '✓'); },
  editAgain: () => { S.m.step = 'compose'; save(); refresh(undefined, true); },
  restart: () => openSheet('restart'),
  doRestart: () => { closeSheet(); S.m = freshModule(S.m.awarded); S.m.step = 'order'; save(); refresh(undefined, true); },
  goHome: () => { tab = 'home'; pop(); },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const fn = Act[el.dataset.act]; if (fn) fn(el.dataset.v, el, e);
});
document.addEventListener('input', e => {
  if (e.target.id === 'draft') {
    S.m.draft = e.target.value; save();
    const n = sentenceCount(S.m.draft), ok = n >= 3 && n <= 4;
    const cnt = $('#cnt'); cnt.textContent = `${n}문장 ${ok ? '✓' : '/ 3~4문장'}`; cnt.className = ok ? 'ok' : '';
    $('#composeHelp').innerHTML = composeHelp();
    const b = $('#fbBtn'); if (b) b.disabled = !ok;
  }
  if (e.target.id === 'q') { Tabs._q = e.target.value; $('#courseList').innerHTML = Tabs.courseList(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target.id === 'pw' || e.target.id === 'uid')) Act.login(); });
document.addEventListener('visibilitychange', save);
$('#resetAll').addEventListener('click', () => { localStorage.removeItem(KEY); location.reload(); });

/* clock */
const clock = () => { const d = new Date(); $('#clock').textContent = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`; };
clock(); setInterval(clock, 10000);

/* boot: deep-link ?step=report etc. for demos */
const qs = new URLSearchParams(location.search);
if (S.signedIn) { resetTo('main'); if (qs.get('module') != null) push('module', true); } else resetTo('welcome');
})();
