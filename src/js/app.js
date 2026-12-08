/* Hello Friends English v2 - 핵심: 화면 이동, 로그인, 홈, 수업 진행, 보상 */
(function () {
  'use strict';
  const { Voice, SFX } = window.HFAudio;
  const { Teacher, LOOKS, voiceOf } = window.HFTeacher;
  const { Buddy } = window.HFBuddy;
  const { ClassCtx, runStep, ABORT } = window.HFActivities;
  const S = window.HFStore;
  const SP = window.HFSpeech;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const LEVELS = HF.LEVELS;
  const STICKERS = ['🦄', '🐼', '🦁', '🐯', '🐨', '🐸', '🐙', '🦋', '🐬', '🦖', '🐳', '🦊', '🐰', '🐻', '🐧', '🐤', '🦉', '🐝', '🐞', '🐢', '🦒', '🦓', '🐘', '🦔', '🐿️', '🦩', '🦜', '🐠', '🦀', '🐌', '🌈', '⭐', '🌙', '☀️', '🌸', '🌻', '🍀', '🍄', '🍓', '🍉', '🍩', '🧁', '🍭', '🍦', '🎈', '🎁', '🚀', '🚂', '🚒', '🚁', '⚽', '🏀', '🎸', '🎨', '👑', '💎', '🏆', '🧸', '🪁', '🎠'];

  const APP = (window.APP = { $, $$, esc, renders: {}, STICKERS, current: null });
  const D = () => S.data();

  // ================= 화면 이동 =================
  const LEARNING = new Set(['class']);
  function go(name, arg) {
    if (APP.current === 'class' && name !== 'class') endClass();
    const u = S.user();
    if (!u && name !== 'login') name = 'login';
    if (u && u.role === 'admin' && !['admin', 'dash', 'login', 'wait'].includes(name)) name = 'admin';
    $$('.screen').forEach((s) => s.classList.remove('active'));
    $('#screen-' + name).classList.add('active');
    document.body.classList.toggle('in-class', name === 'class');
    document.body.classList.toggle('is-admin', !!(u && u.role === 'admin'));
    document.body.classList.toggle('logged-out', !u);
    APP.current = name;
    if (name !== 'class' && name !== 'done') setTimeout(() => APP.flushPopups && APP.flushPopups(), 300);
    refreshTop();
    if (APP.renders[name]) APP.renders[name](arg);
  }
  APP.go = go;
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-go]');
    if (g) { SFX.click(); go(g.dataset.go); }
  });

  function applySettings() {
    const d = D(); if (!d) return;
    if (!LOOKS[d.settings.teacher]) d.settings.teacher = 'emma';
    Voice.teacher = voiceOf(d.settings.teacher); // 목소리(emma/tom)
    const fs = d.settings.fontSize || 'big';
    document.body.classList.remove('fs-normal', 'fs-big', 'fs-xl'); document.body.classList.add('fs-' + fs);
    HF._tName = LOOKS[d.settings.teacher].name;   // 화면·대사에 나오는 이름
    Voice.userMul = +d.settings.speechMul || 1; Voice.fixedRate = d.settings.speechMode === 'fixed' ? (+d.settings.speechFixed || 0.8) : 0;
    Voice.setLevel(d.level);
    SFX.enabled = d.settings.sfx;
    if (window.HFSpeech) { window.HFSpeech.setMicSens(d.settings.micSens || 'high'); window.HFSpeech.setJudge(d.settings.judge || 'normal'); }
    document.body.classList.toggle('no-ko', !d.settings.koSub);
    document.body.classList.toggle('no-en', !d.settings.enSub);
  }
  APP.applySettings = applySettings;
  const totalStars = () => { const d = D(); return d ? Object.values(d.progress).reduce((a, p) => a + (p.stars || 0), 0) : 0; };
  function refreshTop() {
    const d = D(); const u = S.user();
    if (!d || !u) return;
    const lv = S.levelOf(d.xp);
    $('#stat-lv').textContent = 'Lv.' + lv;
    $('#stat-xp').style.width = Math.min(100, ((d.xp - S.xpFor(lv)) / (S.xpFor(lv + 1) - S.xpFor(lv))) * 100) + '%';
    $('#stat-coins').textContent = d.coins;
    $('#stat-streak').textContent = S.streak();
    $('#stat-stars').textContent = totalStars();
    $('#stat-who').textContent = '🙂 ' + u.name;
  }
  APP.refreshTop = refreshTop;
  S.onChange(() => { if (APP.current !== 'class') refreshTop(); });

  // ================= 보상 표시 =================
  let coinQueue = 0, coinT = 0;
  S.onReward((r) => {
    refreshTop();
    if (r.coins) {
      coinQueue += r.coins;
      clearTimeout(coinT);
      coinT = setTimeout(() => {
        const f = $('#coin-fly');
        f.textContent = `+${coinQueue} 🪙`; coinQueue = 0;
        f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
      }, 60);
    }
    if (r.levelUp) popup(`<div class="pop-big">🆙</div><h3>레벨 업! Lv.${r.levelUp}</h3><p>정말 대단해요! 계속 힘내요!</p>`);
    else if (r.label) toast(`🎉 ${esc(r.label)} +${r.coins}🪙`, 2500);
  });
  S.onBadge((b) => { SFX.fanfare(); popup(`<div class="pop-big">${b.emoji}</div><h3>새 배지: ${esc(b.name)}</h3><p>${esc(b.desc)}</p>`); });
  const popQ = [];
  const deferred = [];
  function popup(html) {
    if (APP.current === 'class') { deferred.push(html); return; } // 수업 중에는 끝난 뒤에 보여 줌
    popQ.push(html);
    if (popQ.length === 1) showPop();
  }
  APP.flushPopups = () => { const list = deferred.splice(0); list.forEach((h) => popup(h)); };
  function showPop() {
    if (!popQ.length) return;
    $('#pop-card').innerHTML = popQ[0] + '<div class="modal-btns"><button class="btn-main" id="pop-ok">좋아요!</button></div>';
    $('#pop').classList.add('show');
    SFX.sparkle();
    $('#pop-ok').onclick = () => { $('#pop').classList.remove('show'); popQ.shift(); setTimeout(showPop, 200); };
  }
  APP.popup = popup;
  APP.ask = (title, ph) => new Promise((res) => {
    $('#pop-card').innerHTML = `<h3>${esc(title)}</h3><input id="ask-in" type="text" placeholder="${esc(ph || '')}"><div class="modal-btns"><button class="btn-soft" id="ask-no">취소</button><button class="btn-main" id="ask-ok">확인</button></div>`;
    $('#pop').classList.add('show');
    const inp = $('#ask-in'); setTimeout(() => inp.focus(), 50);
    const close = (v) => { $('#pop').classList.remove('show'); res(v); };
    $('#ask-no').onclick = () => close(null);
    $('#ask-ok').onclick = () => close(inp.value.trim());
    inp.onkeydown = (e) => { if (e.key === 'Enter') close(inp.value.trim()); };
  });
  function toast(html, ms) {
    const t = $('#update-toast'); t.innerHTML = html; t.classList.add('show');
    clearTimeout(toast._t); if (ms) toast._t = setTimeout(() => t.classList.remove('show'), ms);
    return t;
  }
  APP.toast = toast;

  // ================= 사용 시간 =================
  setInterval(() => { if (S.user() && !S.isAdmin() && LEARNING.has(APP.current)) S.addMinutes(1); }, 60000);
  const limitReached = () => { const d = D(); const l = d ? +d.settings.limit : 0; return l > 0 && S.minutesToday() >= l; };

  // ================= 로그인 =================
  let loginTeacher = null;
  APP.renders.login = () => {
    if (!loginTeacher) loginTeacher = new Teacher($('#login-teacher'), 'emma');
    setTimeout(() => loginTeacher.pose('wave', 1700), 300);
    $('#login-buddies').innerHTML = HF.BUDDIES.slice(0, 4).map((b) => `<div class="lb">${window.HFBuddy.svg(b.id)}</div>`).join('');
    $('#login-id').value = S.lastUser || '';
    $('#login-pw').value = '';
    $('#login-err').textContent = '';
    setTimeout(() => ($('#login-id').value ? $('#login-pw') : $('#login-id')).focus(), 100);
  };
  $('#login-form').onsubmit = async (e) => {
    e.preventDefault();
    const u = await S.login($('#login-id').value, $('#login-pw').value);
    if (!u) { $('#login-err').textContent = '아이디 또는 비밀번호가 맞지 않아요.'; SFX.wrong(); return; }
    SFX.correct();
    if (u.role === 'admin') { S.view(null); return go('admin'); }
    S.view(null);
    applySettings();
    afterLogin();
  };
  function afterLogin() {
    const d = D();
    if (!d.settings.teacherChosen) return go('teacher');
    if (!d.settings.buddy) return go('buddy');
    go('home');
    if (!d.placement && !Object.keys(d.progress).length) {
      setTimeout(() => popup(`<div class="pop-big">📝</div><h3>레벨 테스트를 해 볼까요?</h3><p>3분이면 끝나요! 실력에 맞는 단계를 추천해 줘요.</p>
        <div class="modal-btns"><button class="btn-soft" id="pt-skip">나중에</button><button class="btn-main" id="pt-go">시작!</button></div>`), 600);
      setTimeout(() => {
        const g = $('#pt-go'); if (!g) return;
        $('#pop-ok').style.display = 'none';
        g.onclick = () => { $('#pop').classList.remove('show'); popQ.length = 0; APP.startPlacement(); };
        $('#pt-skip').onclick = () => { $('#pop').classList.remove('show'); popQ.length = 0; };
      }, 700);
    }
  }
  function logout() { endClass(); S.logout(); S.view(null); go('login'); }
  $('#stat-who').onclick = async () => { const ok = window.hf ? await window.hf.confirm('로그아웃할까요?') : confirm('로그아웃할까요?'); if (ok) logout(); };
  $('#btn-logout-admin').onclick = logout;

  // ================= 선생님 / 버디 고르기 =================
  APP.renders.teacher = () => {
    $$('.tp-card').forEach((c) => {
      const box = $('.tp-svg', c);
      if (!box.firstChild) { c._t = new Teacher(box, c.dataset.teacher); setTimeout(() => c._t.pose('wave', 1700), 500); }
      c.onclick = async () => {
        SFX.click();
        const d = D(); d.settings.teacher = c.dataset.teacher; d.settings.teacherChosen = true; S.save(); applySettings();
        $$('.tp-card').forEach((x) => (x.style.pointerEvents = 'none'));
        c._t.pose('cheer', 2500);
        await Voice.speak(HF.PHRASES.hello[1], { onLevel: (v) => c._t.setMouth(v) });
        $$('.tp-card').forEach((x) => (x.style.pointerEvents = ''));
        afterLogin();
      };
    });
  };
  APP.renders.buddy = () => {
    const d = D();
    const free = HF.BUDDIES.filter((b) => d.owned.buddies.includes(b.id));
    $('#buddy-pick').innerHTML = free.map((b) => `<button class="bp-card pop-in" data-b="${b.id}" style="--c:${b.color}"><div class="bp-svg">${window.HFBuddy.svg(b.id)}</div><b>${b.name}</b><small>${b.desc}</small></button>`).join('') +
      `<p class="bp-more">🎁 몽이, 삐뽀, 루나는 코인을 모아 상점에서 만날 수 있어요!</p>`;
    $$('.bp-card').forEach((c) => (c.onclick = () => { SFX.correct(); d.settings.buddy = c.dataset.b; S.save(); afterLogin(); }));
  };

  // ================= 홈 =================
  let homeTeacher = null, homeBuddy = null, homeTimer = null;
  function nextLesson() {
    const d = D();
    const lv = LEVELS[(d.level || 1) - 1] || LEVELS[0];
    const i = lv.lessons.findIndex((ls) => !(d.progress[ls.id] && d.progress[ls.id].done));
    if (i >= 0) return { lv, i };
    const nl = LEVELS[Math.min(LEVELS.length - 1, d.level)];
    return { lv: nl, i: Math.max(0, nl.lessons.findIndex((ls) => !(d.progress[ls.id] && d.progress[ls.id].done))) };
  }
  APP.nextLesson = nextLesson;
  function todayHTML() {
    const tp = S.todayPlan();
    const d = D();
    const goal = d.plan.goalMin || 0, min = S.minutesToday();
    if (!tp.length) return `<div class="tc-head">📅 오늘의 학습 <span class="tc-free">오늘은 쉬는 날! 자유롭게 놀아요 🎈</span></div>`;
    const doneN = tp.filter((t) => t.complete).length;
    return `<div class="tc-head">📅 오늘의 학습 <span>${doneN}/${tp.length} 완료 · ${min}${goal ? '/' + goal : ''}분</span></div>
      <div class="tc-bar"><i style="width:${(doneN / tp.length) * 100}%"></i></div>
      <div class="tc-list">${tp.map((t) => `<button class="tc-item ${t.complete ? 'done' : ''}" data-task="${t.type}"><span>${t.complete ? '✅' : t.info.emoji}</span>${t.info.name}<small>${t.done}/${t.n}${t.info.unit}</small></button>`).join('')}</div>
      ${doneN === tp.length ? '<div class="tc-done">🎉 오늘의 플랜 완료! 보너스 30🪙</div>' : ''}`;
  }
  APP.renders.home = () => {
    const d = D(); const u = S.user();
    applySettings();
    if (!homeTeacher) homeTeacher = new Teacher($('#home-teacher'), d.settings.teacher);
    else homeTeacher.setKey(d.settings.teacher);
    if (!homeBuddy) homeBuddy = new Buddy($('#home-buddy'), d.settings.buddy, d.equip);
    else homeBuddy.set(d.settings.buddy, d.equip);
    const s = S.streak();
    $('#hello-name').innerHTML = `안녕, ${esc(u.name)}! <small>Level ${d.level} · ${s ? '🔥 ' + s + '일 연속' : '오늘도 시작해 볼까요?'}</small>`;
    $('#today-card').innerHTML = todayHTML();
    $$('#today-card .tc-item').forEach((b) => (b.onclick = () => { SFX.click(); APP.startTask(b.dataset.task); }));
    const hellos = [`Hi, ${u.name}! 👋`, "Let's learn! 🎈", 'Ready? 😄', 'You can do it! ⭐'];
    let hi = 0;
    $('#home-speech').textContent = hellos[0];
    clearInterval(homeTimer);
    setTimeout(() => { homeTeacher.pose('wave', 1700); homeBuddy.cheer(); }, 400);
    homeTimer = setInterval(() => {
      if (APP.current !== 'home') return clearInterval(homeTimer);
      hi = (hi + 1) % hellos.length;
      const sp = $('#home-speech'); sp.textContent = hellos[hi]; sp.classList.remove('pop-in'); void sp.offsetWidth; sp.classList.add('pop-in');
      homeTeacher.pose(hi % 2 ? 'nod' : 'wave', 1700);
      if (hi % 2) homeBuddy.cheer();
    }, 5000);
    const { lv, i } = nextLesson();
    $('#continue-label').textContent = `${lv.age} · ${i + 1}. ${lv.lessons[i].title}`;
    $('#btn-continue').onclick = () => { SFX.click(); startLesson(lv.id, i); };
    const due = S.dueWords(50).length;
    $('#review-label').textContent = due ? `복습할 단어 ${due}개` : '오늘 복습 완료!';
    $('#btn-review').classList.toggle('badge-dot', due > 0);
    $('#btn-review').onclick = () => { SFX.click(); APP.startReview(); };
    $('#ai-label').textContent = SP.AI.chatReady ? '약한 부분을 AI가 골라 줘요' : 'AI 키가 필요해요';
    $('#btn-ai').onclick = () => { SFX.click(); APP.openAiLessons(); };
  };

  APP.startTask = (type) => {
    if (type === 'lesson') { const { lv, i } = nextLesson(); return startLesson(lv.id, i); }
    if (type === 'review') return APP.startReview();
    if (type === 'ai') return APP.openAiLessons();
    if (type === 'words') return APP.openList('words');
    if (type === 'reading') return APP.openList('reading');
    if (type === 'talk') return APP.openList('words'); // 프리토킹은 삭제됨
    if (type === 'show') return APP.startShow();
  };

  // ================= 수업 진행 (모든 학습 공통) =================
  let C = null, classTeacher = null, classBuddy = null, stream = null, clockT = null, session = null;

  function burst() {
    const el = $('#burst');
    const b = $('#board').getBoundingClientRect();
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('span');
      s.textContent = ['⭐', '✨', '🌟', '💖', '🎉'][i % 5];
      const a = (Math.PI * 2 * i) / 14;
      s.style.left = cx + 'px'; s.style.top = cy + 'px';
      s.style.setProperty('--x', Math.cos(a) * (140 + Math.random() * 120) + 'px');
      s.style.setProperty('--y', Math.sin(a) * (140 + Math.random() * 120) + 'px');
      el.appendChild(s); setTimeout(() => s.remove(), 1200);
    }
  }
  async function openMedia() {
    const s = D().settings;
    const pip = $('#pip');
    pip.classList.remove('has-cam');
    $('#pip-avatar').innerHTML = window.HFBuddy.svg(s.buddy || 'dino', D().equip);
    if (!s.camera && !s.mic) return null;
    try {
      const st = await navigator.mediaDevices.getUserMedia({
        video: s.camera ? { width: 320, height: 240, facingMode: 'user' } : false,
        audio: s.mic ? { echoCancellation: true, noiseSuppression: true, autoGainControl: true } : false
      });
      if (s.camera && st.getVideoTracks().length) { $('#cam').srcObject = st; pip.classList.add('has-cam'); }
      return st;
    } catch (e) {
      if (s.camera && s.mic) { try { return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e2) {} }
      return null;
    }
  }
  function setCaption(en, ko) { $('#cap-en').textContent = en || ''; $('#cap-ko').textContent = ko || ''; }
  let noticeT = 0;
  function notice(t) { const n = $('#class-notice'); n.textContent = t; n.classList.add('show'); clearTimeout(noticeT); noticeT = setTimeout(() => n.classList.remove('show'), 7000); }

  /**
   * @param {object} o {kind, title, emoji, intro, introKo, steps, lessonRef:{lv,idx,lesson}, ref, next:fn}
   */
  async function runSession(o) {
    if (C) endClass();
    if (limitReached()) return go('rest');
    session = Object.assign({ coins: 0 }, o);
    go('class');
    const d = D();
    Voice.userMul = +d.settings.speechMul || 1; Voice.fixedRate = d.settings.speechMode === 'fixed' ? (+d.settings.speechFixed || 0.8) : 0;
    Voice.setLevel(o.level || d.level); // 단계에 맞는 말하기 속도
    const look = LOOKS[d.settings.teacher || 'emma'];
    if (!classTeacher) classTeacher = new Teacher($('#class-teacher'), d.settings.teacher); else classTeacher.setKey(d.settings.teacher);
    if (!classBuddy) classBuddy = new Buddy($('#class-buddy'), d.settings.buddy, d.equip); else classBuddy.set(d.settings.buddy, d.equip);
    $('#call-name').textContent = `${look.name} 선생님 · ${o.title}`;
    $('#video-tag').textContent = `${look.name} 선생님 · ${look.from}`;
    $('#pip-name').textContent = S.user().name;
    $('#call-coins').textContent = '0';
    $('#btn-sub').classList.toggle('on', d.settings.koSub);
    $('#ai-badge').textContent = SP.AI.chatReady ? '🤖 AI 선생님 ON' : '';
    $('#board').innerHTML = '<div class="show pop-in"><div class="show-emoji">📞</div><div class="show-word">Connecting...</div></div>';
    setCaption('', '선생님과 연결하고 있어요…');
    const steps = o.steps;
    $('#call-progress').innerHTML = steps.map(() => '<i></i>').join('');
    const dots = $$('#call-progress i');
    const t0 = Date.now();
    clearInterval(clockT);
    clockT = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); $('#call-time').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }, 1000);

    stream = await openMedia();
    if (APP.current !== 'class') { stopMedia(); return; }
    const camOn = !!(stream && stream.getVideoTracks().length);
    const ctx = new ClassCtx({ board: $('#board'), teacher: classTeacher, buddy: classBuddy, caption: setCaption, pip: $('#pip'), burst, notice, cam: camOn ? $('#cam') : null }, Object.assign({ level: d.level }, d.settings, {
      hooks: {
        result: (w, ok) => { if (/\s/.test(String(w).trim()) && S.mistakeResult) S.mistakeResult(w, ok); S.wordResult(w, ok); },
        coin: (n) => { session.coins += n; $('#call-coins').textContent = session.coins; S.reward(n, n); },
        talkTurn: () => { D().talkTurns++; S.save(); }
      }
    }));
    ctx.mic = stream && stream.getAudioTracks().length && d.settings.mic ? new MediaStream(stream.getAudioTracks()) : null;
    C = ctx;
    Voice.preload([HF.PHRASES.hello[0], o.intro].concat(steps.slice(0, 3).map((s) => s.say)));
    try {
      await ctx.wait(600);
      $('#board').innerHTML = `<div class="show pop-in"><div class="show-emoji">${o.emoji || '📚'}</div><div class="show-word ${o.title.length > 14 ? 'long' : ''}">${esc(o.title)}</div></div>`;
      // 손 흔들기 감지 (컴퓨터 안에서만 계산)
      let waved = false, stopWatch = camOn ? SP.motionWatch($('#cam'), () => { waved = true; }) : null;
      if (!o.noHello) await ctx.say(HF.PHRASES.hello[Math.random() < 0.5 ? 0 : 1], { anim: 'wave', animMs: 1700, ko: '안녕! 수업을 시작해 볼까요?' });
      if (stopWatch && !o.noHello) { await ctx.wait(900); stopWatch(); stopWatch = null; if (waved) { classBuddy.cheer(); await ctx.say(HF.PHRASES.seeWave[0], { anim: 'cheer', ko: '손 흔드는 거 보여! 안녕, 친구야!' }); } }
      if (stopWatch) { stopWatch(); stopWatch = null; }
      if (o.intro) await ctx.say(o.intro, { ko: o.introKo, anim: 'nod' });
      for (let i = 0; i < steps.length; i++) {
        dots.forEach((x, j) => { x.classList.toggle('done', j < i); x.classList.toggle('now', j === i); });
        if (steps[i + 1]) Voice.preload([steps[i + 1].say]);
        const before = ctx.stats.wrong;
        await runStep(ctx, steps[i]);
        o.onStep && o.onStep(steps[i], ctx.stats.wrong === before);
      }
      dots.forEach((x) => x.classList.add('done'));
      if (!o.noBye) {
        $('#board').innerHTML = '<div class="show pop-in"><div class="show-emoji">👋</div><div class="show-word">Bye bye!</div></div>';
        waved = false; const stopBye = camOn ? SP.motionWatch($('#cam'), () => { waved = true; }) : null;
        await ctx.say(HF.PHRASES.bye[Math.floor(Math.random() * 2)], { anim: 'wave', animMs: 1700, ko: '오늘 정말 잘했어요! 다음에 또 만나요!' });
        if (stopBye) { await ctx.wait(1500); stopBye(); if (waved) { classBuddy.cheer(); await ctx.say(HF.PHRASES.byeWave[0], { anim: 'wave', ko: '안녕! 손 흔드는 거 봤어!' }); } }
      }
      finishSession(ctx);
    } catch (e) {
      if (e !== ABORT) { console.error(e); toast('⚠️ 문제가 생겼어요: ' + esc(e.message), 4000); go('home'); }
    }
  }
  APP.runSession = runSession;

  function stopMedia() { if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; $('#cam').srcObject = null; }
  function endClass() { if (C) C.destroy(); C = null; Voice.stop(); clearInterval(clockT); stopMedia(); }

  $('#btn-end').onclick = async () => {
    SFX.click();
    const ok = window.hf ? await window.hf.confirm('수업을 그만할까요?') : confirm('수업을 그만할까요?');
    if (ok) go(session && session.back ? session.back : 'home', session && session.backArg);
  };
  $('#btn-replay').onclick = () => { if (C && C.replayFn) { SFX.click(); C.replayFn().catch(() => {}); } };
  // 수업 중 선생님 바꾸기
  $('#btn-teacher').onclick = () => {
    SFX.click();
    const d = D();
    let ov = $('#tswitch');
    if (!ov) { ov = document.createElement('div'); ov.id = 'tswitch'; document.body.appendChild(ov); }
    ov.innerHTML = `<div class="ts-box pop-in"><h3>어느 선생님이랑 공부할까요?</h3><div class="ts-grid">${Object.keys(LOOKS).map((k) => `<button class="ts-card ${k === d.settings.teacher ? 'on' : ''}" data-k="${k}"><div class="ts-svg"></div><b>${LOOKS[k].name}</b></button>`).join('')}</div><button class="btn-soft ts-close">닫기</button></div>`;
    ov.classList.add('show');
    $$('.ts-card', ov).forEach((b) => { new Teacher($('.ts-svg', b), b.dataset.k); b.onclick = () => {
      SFX.click(); d.settings.teacher = b.dataset.k; d.settings.teacherChosen = true; S.save(); applySettings();
      const look = LOOKS[d.settings.teacher];
      if (classTeacher) { classTeacher.setKey(d.settings.teacher); classTeacher.pose('wave', 1800); }
      if (homeTeacher) homeTeacher.setKey(d.settings.teacher);
      $('#video-tag').textContent = `${look.name} 선생님 · ${look.from}`;
      if (session) $('#call-name').textContent = `${look.name} 선생님 · ${session.title}`;
      ov.classList.remove('show');
    }; });
    $('.ts-close', ov).onclick = () => ov.classList.remove('show');
  };
  $('#btn-sub').onclick = () => { const d = D(); d.settings.koSub = !d.settings.koSub; S.save(); applySettings(); $('#btn-sub').classList.toggle('on', d.settings.koSub); };

  // ================= 끝났을 때 =================
  function finishSession(ctx) {
    const d = D();
    const o = session;
    const mistakes = ctx.mistakes;
    const stars = mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1;
    const res = { stars: null, sticker: null, title: '🎉 수업 완료! 🎉', extra: [] };
    let bonus = 0, xp = 0;
    if (o.kind === 'lesson' || o.kind === 'ai') {
      res.stars = stars;
      if (o.kind === 'lesson') {
        const id = o.lessonRef.lesson.id;
        const p = d.progress[id] || { stars: 0, plays: 0 };
        p.stars = Math.max(p.stars || 0, stars); p.done = true; p.plays = (p.plays || 0) + 1; p.last = S.today();
        d.progress[id] = p;
      } else {
        const L = d.aiLessons.find((x) => x.id === o.ref); if (L) { L.done = true; L.stars = Math.max(L.stars || 0, stars); }
        S.logActivity('ai');
      }
      S.logActivity('lesson');
      const left = STICKERS.filter((s) => !d.stickers.includes(s));
      res.sticker = left.length ? left[Math.floor(Math.random() * left.length)] : null;
      if (res.sticker) d.stickers.push(res.sticker);
      d.history.push({ id: o.kind === 'lesson' ? o.lessonRef.lesson.id : o.ref, title: o.title, date: S.today(), stars, kind: o.kind });
      bonus = 10 + stars * 5; xp = 30;
    } else if (o.kind === 'review') { S.logActivity('review'); bonus = 10; xp = 20; res.title = '🔁 복습 완료!'; }
    else if (o.kind === 'words') { S.logActivity('words', o.wordCount || 0); bonus = 8; xp = 15; res.title = '🧠 단어 학습 완료!'; }
    else if (o.kind === 'speed') {
      const sp = ctx.stats.speed || { right: 0, total: 0, sec: 0 };
      S.logActivity('words', o.wordCount || 0); bonus = 6 + sp.right; xp = 15; res.title = '⚡ 스피드 모드 완료!';
      d.speedBest = d.speedBest || {};
      const old = d.speedBest[o.ref];
      const better = !old || sp.right > old.right || (sp.right === old.right && sp.sec < old.sec);
      if (better && sp.total) { d.speedBest[o.ref] = { right: sp.right, total: sp.total, sec: sp.sec }; }
      res.extra.push(`${sp.right}/${sp.total} 정답 · ${sp.sec}초${better && old ? ' · 🏆 새 기록!' : ''}`);
      res.stars = sp.right === sp.total ? 3 : sp.right >= sp.total * 0.7 ? 2 : 1;
    }
    else if (o.kind === 'sight') { S.logActivity('words', o.wordCount || 0); bonus = 8; xp = 15; res.title = '👀 사이트워드 완료!'; res.extra.push(`${ctx.stats.right}번 맞혔어요`); }
    else if (o.kind === 'reading' && ctx.stats.selfRead) {
      const sr = ctx.stats.selfRead;
      const r = d.reads[o.ref] || { best: 0, times: 0 };
      r.done = true; r.times++; r.self = (r.self || 0) + 1; if (sr.avg != null) r.best = Math.max(r.best, sr.avg); r.last = S.today(); d.reads[o.ref] = r;
      S.logActivity('reading'); bonus = 12; xp = 25; res.title = '📚 스스로 읽기 완료!';
      res.extra.push(sr.asked ? `모르는 단어 ${sr.asked}개를 눌러 봤어요 (복습에 넣었어요)` : '모르는 단어 없이 읽었어요!');
      if (sr.avg != null) res.extra.push(`확인받은 쪽 평균 ${Math.round(sr.avg * 100)}점`);
      res.stars = sr.asked <= 2 ? 3 : sr.asked <= 6 ? 2 : 1;
    }
    else if (o.kind === 'reading' && ctx.stats.listened) {
      const r = d.reads[o.ref] || { best: 0, times: 0 };
      r.done = true; r.times++; r.listened = (r.listened || 0) + 1; r.last = S.today(); d.reads[o.ref] = r;
      S.logActivity('reading'); bonus = 8; xp = 15; res.title = '🎧 이야기 듣기 완료!';
      res.extra.push('끝까지 잘 들었어요');
      res.stars = ctx.stats.wrong <= 1 ? 3 : 2;
    } else if (o.kind === 'reading') {
      const avg = ctx.stats.reads[0] || 0;
      const r = d.reads[o.ref] || { best: 0, times: 0 };
      r.done = true; r.times++; r.best = Math.max(r.best, avg); r.last = S.today(); d.reads[o.ref] = r;
      S.logActivity('reading'); bonus = 12; xp = 25; res.title = '📖 원서 읽기 완료!';
      res.extra.push(`읽기 점수 ${Math.round(avg * 100)}점`);
      res.stars = avg >= 0.85 ? 3 : avg >= 0.6 ? 2 : 1;
    } else if (o.kind === 'talk') { S.logActivity('talk'); bonus = 5; xp = 20; res.title = '💬 프리토킹 완료!'; res.extra.push(`${ctx.stats.talkTurns || 0}번 말했어요`); }
    else if (o.kind === 'placement') { bonus = 10; xp = 10; }
    else if (o.kind === 'show') { S.logActivity('talk'); bonus = 10; xp = 20; res.title = '📸 보여 주기 놀이 끝!'; res.extra.push(`${ctx.stats.right}개 성공`); }
    if (d.history.length > 400) d.history.shift();
    S.save();
    if (o.onFinish) o.onFinish(ctx, res);
    endClass();
    S.reward(bonus, xp, null);
    res.coins = o.coins + bonus;
    S.checkPlanBonus();
    S.checkBadges();
    go('done', res);
  }

  APP.renders.done = (r) => {
    if (!r) return;
    $('#done-title').textContent = r.title;
    $('#done-stars').innerHTML = r.stars ? [1, 2, 3].map((n) => `<span class="${r.stars >= n ? '' : 'off'}">⭐</span>`).join('') : '';
    $('#done-rewards').innerHTML = `<span class="rw">🪙 +${r.coins}</span>${r.extra.map((x) => `<span class="rw">${esc(x)}</span>`).join('')}`;
    $('#done-sticker-wrap').style.display = r.sticker ? '' : 'none';
    $('#done-sticker').textContent = r.sticker || '';
    SFX.fanfare(); setTimeout(() => SFX.sparkle(), 1000);
    const cf = $('#confetti'); cf.innerHTML = '';
    const cols = ['#ff6fa3', '#ffd23f', '#3fa9f5', '#3ecf6e', '#8b5cf6', '#ff8a3d'];
    for (let i = 0; i < 90; i++) {
      const c = document.createElement('i');
      c.style.left = Math.random() * 100 + '%'; c.style.background = cols[i % cols.length];
      c.style.animationDuration = 2.5 + Math.random() * 2.5 + 's'; c.style.animationDelay = Math.random() * 1.5 + 's';
      cf.appendChild(c);
    }
    const nx = session && session.next;
    $('#btn-next-lesson').style.display = nx ? '' : 'none';
    $('#btn-next-lesson').onclick = () => { SFX.click(); nx(); };
    $('#btn-done-home').onclick = () => { SFX.click(); go('home'); };
    if (r.sticker) Voice.speak(HF.PHRASES.sticker[0]);
    setTimeout(() => APP.flushPopups(), 1800);
  };

  // ================= 단계 수업 시작 =================
  function startLesson(lvId, idx) {
    const lv = LEVELS.find((l) => l.id === lvId);
    const lesson = lv.lessons[idx];
    runSession({
      kind: 'lesson', title: lesson.title, emoji: lesson.emoji, intro: lesson.intro, introKo: lesson.introKo, steps: lesson.steps,
      lessonRef: { lv, idx, lesson }, back: 'lessons', backArg: lv.id, level: LEVELS.indexOf(lv) + 1,
      next: idx + 1 < lv.lessons.length ? () => startLesson(lv.id, idx + 1) : null
    });
  }
  APP.startLesson = startLesson;

  // ================= 부모님 잠금 =================
  function gate() {
    return new Promise((resolve) => {
      const a = 11 + Math.floor(Math.random() * 8), b = 3 + Math.floor(Math.random() * 6);
      $('#gate-q').textContent = `${a} × ${b} = ?`;
      const inp = $('#gate-a'); inp.value = ''; inp.classList.remove('bad');
      $('#gate').classList.add('show');
      setTimeout(() => inp.focus(), 50);
      const close = (r) => { $('#gate').classList.remove('show'); resolve(r); };
      $('#gate-cancel').onclick = () => close(false);
      const ok = () => { if (+inp.value === a * b) close(true); else { inp.classList.remove('bad'); void inp.offsetWidth; inp.classList.add('bad'); inp.value = ''; } };
      $('#gate-ok').onclick = ok;
      inp.onkeydown = (e) => { if (e.key === 'Enter') ok(); if (e.key === 'Escape') close(false); };
    });
  }
  APP.gate = gate;
  $('#btn-parent').onclick = async () => { SFX.click(); if (await gate()) go('settings'); };

  // ================= 업데이트 알림 =================
  if (window.hf) {
    window.hf.onUpdate((u) => {
      if (u.state === 'available') toast(`🎁 <span>새 버전 <b>v${esc(u.version)}</b>이 나왔어요! 받는 중…</span>`, 6000);
      else if (u.state === 'downloading') toast(`⬇️ <span>업데이트 받는 중… <b>${u.percent}%</b></span>`);
      else if (u.state === 'ready') {
        const t = toast(`✨ <span>새 버전 <b>v${esc(u.version)}</b> 준비 완료!</span><button class="btn-main" id="u-now">지금 업데이트</button><button class="btn-soft" id="u-later">나중에</button>`);
        $('#u-now', t).onclick = () => window.hf.installUpdate();
        $('#u-later', t).onclick = () => t.classList.remove('show');
      }
    });
  }

  window.HFDebug = { startLesson, go, S, APP, runSession };

  // ================= 시작 =================
  APP.boot = async function () {
    await S.init();
    await Voice.init();
    try { await SP.AI.refresh(); } catch (e) {}
    go('login');
  };
  setTimeout(() => APP.boot(), 0);
})();
