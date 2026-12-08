/* =========================================================
   저장소: 계정(로그인), 학생별 학습 데이터, 보상, 단어 복습(SRS), 학습 플랜
   ========================================================= */
(function () {
  'use strict';
  const KEY = 'hello-friends-v2';
  const DAY = 86400000;
  const today = (d = new Date()) => d.toLocaleDateString('sv-SE');
  const clone = (o) => JSON.parse(JSON.stringify(o));

  let db = null;
  let uid = null;
  const listeners = [];

  function persist() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }

  // ---------------- 비밀번호 해시 (PBKDF2) ----------------
  async function hashPw(pw, saltHex) {
    const salt = saltHex ? new Uint8Array(saltHex.match(/../g).map((h) => parseInt(h, 16))) : crypto.getRandomValues(new Uint8Array(16));
    const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, km, 256);
    const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
    return { salt: hex(salt), hash: hex(bits) };
  }

  const DEFAULT_PLAN = {
    goalMin: 20,
    days: {
      0: [{ type: 'reading', n: 1 }],
      1: [{ type: 'lesson', n: 1 }, { type: 'words', n: 10 }, { type: 'review', n: 1 }],
      2: [{ type: 'lesson', n: 1 }, { type: 'reading', n: 1 }, { type: 'review', n: 1 }],
      3: [{ type: 'lesson', n: 1 }, { type: 'words', n: 10 }, { type: 'review', n: 1 }],
      4: [{ type: 'lesson', n: 1 }, { type: 'words', n: 10 }, { type: 'review', n: 1 }],
      5: [{ type: 'lesson', n: 1 }, { type: 'reading', n: 1 }, { type: 'review', n: 1 }],
      6: [{ type: 'reading', n: 1 }, { type: 'review', n: 1 }]
    }
  };
  const TASKS = {
    lesson: { name: '단계 수업', emoji: '🎓', unit: '개' },
    words: { name: '단어 학습', emoji: '🧠', unit: '단어' },
    reading: { name: '원서 따라 읽기', emoji: '📖', unit: '권' },
    review: { name: '복습', emoji: '🔁', unit: '회' },
    ai: { name: 'AI 맞춤 수업', emoji: '🤖', unit: '개' }
  };

  function defaultData(level) {
    return {
      settings: { teacher: 'emma', buddy: null, koSub: true, enSub: true, camera: true, mic: true, sfx: true, limit: 0, unlockAll: false, vision: true, handsFree: true, sttCheck: 'auto', fontSize: 'big' },
      level: level || 1, placement: null, lv10: true,
      progress: {}, stickers: [], coins: 0, xp: 0, badges: [],
      owned: { buddies: ['dino', 'bunny', 'kitty'], items: [] },
      equip: { hat: null, face: null, hand: null, back: null, bg: null },
      words: {}, reads: {}, talkTurns: 0,
      usage: {}, log: {}, history: [], plan: clone(DEFAULT_PLAN), planBonus: {},
      aiLessons: [], aiNote: null, mistakes: []
    };
  }

  async function init() {
    try { db = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { db = null; }
    if (!db || !db.users) db = { ver: 2, users: {}, data: {}, lastUser: '' };
    if (!db.users.admin) {
      db.users.admin = { id: 'admin', name: '관리자', role: 'admin', pw: await hashPw('admin1234'), created: Date.now() };
      persist();
    }
    // v1 데이터가 있으면 첫 학생 계정으로 옮기기
    try {
      const old = JSON.parse(localStorage.getItem('hello-friends-v1') || 'null');
      if (old && old.progress && Object.keys(db.users).length === 1) {
        await createUser({ id: 'kid1', pw: '1234', name: (old.settings && old.settings.childName) || '우리 아이', level: 1 });
        Object.assign(db.data.kid1, { progress: old.progress || {}, stickers: old.stickers || [], history: old.history || [] });
        if (old.settings) Object.assign(db.data.kid1.settings, { teacher: old.settings.teacher || 'emma' });
        localStorage.removeItem('hello-friends-v1');
        persist();
      }
    } catch (e) {}
  }

  // ---------------- 계정 ----------------
  async function login(id, pw) {
    const u = db.users[(id || '').trim().toLowerCase()];
    if (!u) return null;
    const h = await hashPw(pw, u.pw.salt);
    if (h.hash !== u.pw.hash) return null;
    uid = u.id; db.lastUser = u.id; persist();
    if (u.role !== 'admin') data();
    return u;
  }
  function logout() { uid = null; }
  async function createUser({ id, pw, name, level, role }) {
    id = (id || '').trim().toLowerCase();
    if (!/^[a-z0-9_]{2,16}$/.test(id)) throw new Error('아이디는 영문 소문자/숫자 2~16자로 만들어 주세요.');
    if (db.users[id]) throw new Error('이미 있는 아이디예요.');
    if (!pw || pw.length < 4) throw new Error('비밀번호는 4자 이상으로 해 주세요.');
    db.users[id] = { id, name: name || id, role: role || 'student', pw: await hashPw(pw), created: Date.now() };
    if ((role || 'student') === 'student') db.data[id] = defaultData(level);
    persist();
    return db.users[id];
  }
  async function setPassword(id, pw) {
    if (!db.users[id]) return;
    if (!pw || pw.length < 4) throw new Error('비밀번호는 4자 이상으로 해 주세요.');
    db.users[id].pw = await hashPw(pw); persist();
  }
  function deleteUser(id) { if (id === 'admin') return; delete db.users[id]; delete db.data[id]; persist(); }
  function students() { return Object.values(db.users).filter((u) => u.role !== 'admin'); }
  function user() { return uid ? db.users[uid] : null; }
  function isAdmin() { const u = user(); return !!(u && u.role === 'admin'); }

  /** 현재 학생(또는 관리자가 보고 있는 학생)의 데이터 */
  let viewing = null;
  function view(id) { viewing = id; }
  function data(id) {
    const k = id || viewing || uid;
    if (!k || !db.users[k] || db.users[k].role === 'admin') return null;
    if (!db.data[k]) db.data[k] = defaultData();
    const d = db.data[k];
    const def = defaultData();
    Object.keys(def).forEach((x) => { if (d[x] === undefined) d[x] = def[x]; });
    // 설정 객체를 새로 바꾸지 않고 빠진 값만 채워요 (바꾸면 설정 화면에서 두 번째로 바꾼 값이 저장되지 않았어요)
    if (!d.settings || typeof d.settings !== 'object') d.settings = def.settings;
    Object.keys(def.settings).forEach((x) => { if (d.settings[x] === undefined) d.settings[x] = def.settings[x]; });
    if (d.settings && d.settings.sttCheck === 'fast' && !d.settings.sttCheckSet) d.settings.sttCheck = 'auto'; // v2.5.0 기본값(빠르게) → 정확하게
    // v2.7.0 프리토킹 기능 삭제 → 저장된 학습 플랜에서 프리토킹을 단어 학습으로 바꿔요
    if (d.plan && d.plan.days) Object.keys(d.plan.days).forEach((k) => {
      const t = d.plan.days[k] || [];
      if (!t.some((x) => x.type === 'talk')) return;
      const rest = t.filter((x) => x.type !== 'talk');
      if (!rest.some((x) => x.type === 'words')) rest.push({ type: 'words', n: 10 });
      d.plan.days[k] = rest;
    });
    if (!d.lv10) { d.level = Math.min(10, Math.max(1, (d.level || 1) * 2 - 1)); d.lv10 = true; } // 5단계 → 10단계로 옮기기
    return d;
  }
  const save = () => { persist(); listeners.forEach((f) => f()); };
  const onChange = (f) => listeners.push(f);

  // ---------------- 사용 시간 · 활동 기록 ----------------
  function addMinutes(n = 1) { const d = data(); if (!d) return; const t = today(); d.usage[t] = (d.usage[t] || 0) + n; save(); }
  function minutesToday() { const d = data(); return d ? d.usage[today()] || 0 : 0; }
  function logActivity(type, n = 1) {
    const d = data(); if (!d) return;
    const t = today();
    d.log[t] = d.log[t] || {};
    d.log[t][type] = (d.log[t][type] || 0) + n;
    save();
  }
  function streak() {
    const d = data(); if (!d) return 0;
    const active = (k) => (d.usage[k] || 0) > 0 || Object.keys(d.log[k] || {}).length > 0;
    let n = 0; let day = new Date();
    if (!active(today(day))) day = new Date(Date.now() - DAY);
    while (active(today(day))) { n++; day = new Date(day.getTime() - DAY); }
    return n;
  }

  // ---------------- 보상 ----------------
  const levelOf = (xp) => Math.floor(Math.sqrt(xp / 25)) + 1;
  const xpFor = (lv) => (lv - 1) * (lv - 1) * 25;
  let rewardHandler = () => {};
  function reward(coins, xp, label) {
    const d = data(); if (!d) return;
    const before = levelOf(d.xp);
    d.coins += coins; d.xp += xp || 0;
    save();
    rewardHandler({ coins, xp, label, levelUp: levelOf(d.xp) > before ? levelOf(d.xp) : 0 });
    checkBadges();
  }
  function onReward(f) { rewardHandler = f; }
  let badgeHandler = () => {};
  function onBadge(f) { badgeHandler = f; }
  function checkBadges() {
    const d = data(); if (!d) return [];
    const done = Object.values(d.progress).filter((p) => p.done).length;
    const perfect = d.history.filter((h) => h.stars === 3).length;
    const learned = Object.values(d.words).filter((w) => w.box >= 2).length;
    const readN = Object.values(d.reads).filter((r) => r.done).length;
    const s = streak();
    const conds = {
      first: done >= 1, lesson10: done >= 10, streak3: s >= 3, streak7: s >= 7, words30: learned >= 30, words100: learned >= 100,
      reader: readN >= 5, talker: d.talkTurns >= 20, plan: Object.keys(d.planBonus).length >= 1, rich: d.coins >= 300, perfect: perfect >= 10,
      level5: HF.LEVELS[HF.LEVELS.length - 1].lessons.some((l) => d.progress[l.id] && d.progress[l.id].done)
    };
    const got = [];
    Object.entries(conds).forEach(([k, v]) => { if (v && !d.badges.includes(k)) { d.badges.push(k); got.push(k); } });
    if (got.length) { save(); got.forEach((b) => badgeHandler(HF.BADGES.find((x) => x.id === b))); }
    return got;
  }

  // ---------------- 단어 복습 (간격 반복) ----------------
  const GAPS = [0, 1, 2, 4, 7, 15, 30];
  const WORD_INDEX = {};
  Object.values(HF.WORDS).forEach((arr) => arr.forEach((w) => { WORD_INDEX[w.w.toLowerCase()] = w; }));
  function wordInfo(w) { return WORD_INDEX[String(w).toLowerCase()]; }
  function addWord(w, info) {
    const d = data(); if (!d) return;
    const k = String(w).toLowerCase();
    if (!d.words[k]) {
      const base = info || wordInfo(k) || { w, e: '📝', ko: '' };
      d.words[k] = { w: base.w || w, e: base.e || '📝', ko: base.ko || '', say: base.say || null, src: base.src || 'lesson', box: 0, due: Date.now(), seen: 0, right: 0, wrong: 0 };
    }
    return d.words[k];
  }
  function wordResult(w, ok) {
    const d = data(); if (!d) return;
    const info = wordInfo(w);
    if (!info && !d.words[String(w).toLowerCase()]) return;
    const x = addWord(w);
    x.seen++; x.last = Date.now();
    if (ok) { x.right++; x.box = Math.min(6, x.box + 1); x.due = Date.now() + GAPS[x.box] * DAY; }
    else { x.wrong++; x.box = Math.max(0, x.box - 2); x.due = Date.now() + 10 * 60000; }
    save();
  }
  function dueWords(max = 12) {
    const d = data(); if (!d) return [];
    const now = Date.now();
    return Object.values(d.words).filter((w) => w.due <= now).sort((a, b) => a.box - b.box || a.due - b.due).slice(0, max);
  }
  function weakWords(max = 8) {
    const d = data(); if (!d) return [];
    return Object.values(d.words).filter((w) => w.wrong > 0).sort((a, b) => (b.wrong - b.right) - (a.wrong - a.right)).slice(0, max);
  }

  // ---------------- 자주 틀리는 문장 모음 ----------------
  const keyOf = (t) => String(t).toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  function addMistake(said, fixed, why) {
    const d = data(); if (!d || !fixed || keyOf(said) === keyOf(fixed)) return null;
    d.mistakes = d.mistakes || [];
    let m = d.mistakes.find((x) => keyOf(x.fixed) === keyOf(fixed));
    if (m) { m.count++; m.said = said; m.why = why || m.why; m.box = 0; m.due = Date.now(); }
    else { m = { id: 'm' + Date.now().toString(36), said, fixed, why: why || '', count: 1, box: 0, due: Date.now(), right: 0, first: today() }; d.mistakes.push(m); }
    m.last = today();
    if (d.mistakes.length > 200) d.mistakes.sort((a, b) => b.count - a.count).splice(200);
    save();
    return m;
  }
  function mistakeResult(text, ok) {
    const d = data(); if (!d || !d.mistakes) return;
    const m = d.mistakes.find((x) => keyOf(x.fixed) === keyOf(text));
    if (!m) return;
    if (ok) { m.right++; m.box = Math.min(6, m.box + 1); m.due = Date.now() + GAPS[m.box] * DAY; }
    else { m.box = 0; m.due = Date.now() + 10 * 60000; }
    save();
  }
  function dueMistakes(max = 3) {
    const d = data(); if (!d || !d.mistakes) return [];
    return d.mistakes.filter((m) => m.due <= Date.now() && m.box < 4).sort((a, b) => b.count - a.count || a.box - b.box).slice(0, max);
  }
  function topMistakes(max = 6) {
    const d = data(); if (!d || !d.mistakes) return [];
    return d.mistakes.slice().sort((a, b) => b.count - a.count || (b.last > a.last ? 1 : -1)).slice(0, max);
  }

  // ---------------- 학습 플랜 ----------------
  function todayPlan(date = new Date()) {
    const d = data(); if (!d) return [];
    const tasks = d.plan.days[date.getDay()] || [];
    const log = d.log[today(date)] || {};
    return tasks.map((t) => ({ ...t, done: Math.min(t.n, log[t.type] || 0), complete: (log[t.type] || 0) >= t.n, info: TASKS[t.type] }));
  }
  function checkPlanBonus() {
    const d = data(); if (!d) return false;
    const tp = todayPlan();
    const t = today();
    if (tp.length && tp.every((x) => x.complete) && !d.planBonus[t]) {
      d.planBonus[t] = true; save();
      reward(30, 30, '오늘의 플랜 완료!');
      return true;
    }
    return false;
  }

  window.HFStore = {
    init, login, logout, createUser, setPassword, deleteUser, students, user, isAdmin, view, data, save, onChange,
    addMinutes, minutesToday, logActivity, streak, reward, onReward, onBadge, checkBadges, levelOf, xpFor,
    addWord, wordResult, wordInfo, dueWords, weakWords, todayPlan, addMistake, mistakeResult, dueMistakes, topMistakes, checkPlanBonus, TASKS, today,
    get lastUser() { return db && db.lastUser; }, users: () => db.users
  };
})();
