/* 대시보드(학습 플랜·통계·AI 분석), 상점(버디·꾸미기·배지·스티커), 관리자 */
(function () {
  'use strict';
  const { $, $$, esc, renders } = window.APP;
  const APP = window.APP;
  const S = window.HFStore;
  const SP = window.HFSpeech;
  const { SFX } = window.HFAudio;
  const LEVELS = HF.LEVELS;
  const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
  const dayKey = (offset) => S.today(new Date(Date.now() - offset * 86400000));

  // ================= 대시보드 =================
  let editPlan = false;
  function mistakesHTML(d) {
    const list = (d.mistakes || []).slice().sort((a, b) => b.count - a.count || (b.last > a.last ? 1 : -1)).slice(0, 6);
    if (!list.length) return '<p class="empty">아직 없어요. 프리토킹에서 선생님이 고쳐 준 문장이 여기 모여요.</p>';
    return `<div class="mistakes">${list.map((m) => `<div class="mk ${m.box >= 4 ? 'got' : ''}">
      <div class="mk-diff">${SP.diffHTML(m.said, m.fixed)}</div>
      ${m.why ? `<small class="mk-why">💡 ${esc(m.why)}</small>` : ''}
      <span class="mk-n">${m.box >= 4 ? '✅ 익혔어요' : `✗${m.count} · ✓${m.right || 0}`}</span></div>`).join('')}</div>`;
  }
  renders.dash = (studentId) => {
    const admin = S.isAdmin();
    if (admin && studentId) S.view(studentId);
    const d = S.data();
    if (!d) { APP.go(admin ? 'admin' : 'home'); return; }
    const uid = admin ? Object.keys(S.users()).find((k) => S.data(k) === d) : S.user().id;
    const u = S.users()[uid];
    $('#dash-title').innerHTML = `📊 ${esc(u.name)}의 대시보드`;
    $('#dash-back').onclick = () => { SFX.click(); if (admin) { S.view(null); APP.go('admin'); } else APP.go('home'); };

    const lv = S.levelOf(d.xp);
    const minutes7 = [...Array(7)].map((_, i) => ({ k: dayKey(6 - i), m: d.usage[dayKey(6 - i)] || 0 }));
    const week = minutes7.reduce((a, x) => a + x.m, 0);
    const maxM = Math.max(10, ...minutes7.map((x) => x.m), d.plan.goalMin || 0);
    const words = Object.values(d.words);
    const known = words.filter((w) => w.box >= 2).length;
    const due = S.dueWords(999).length;
    const lessonsDone = Object.values(d.progress).filter((p) => p.done).length;
    const reads = Object.values(d.reads).filter((r) => r.done).length;
    const tp = S.todayPlan();
    const cal = [...Array(35)].map((_, i) => { const k = dayKey(34 - i); const m = d.usage[k] || 0; const act = Object.values(d.log[k] || {}).reduce((a, b) => a + b, 0); return { k, v: m || act ? Math.min(4, 1 + Math.floor((m + act * 3) / 8)) : 0, m }; });

    const planEditor = () => {
      const types = Object.keys(S.TASKS);
      return `<div class="plan-edit"><div class="pe-row pe-head"><span></span>${DAYS.map((x) => `<b>${x}</b>`).join('')}</div>
        ${types.map((t) => `<div class="pe-row"><span>${S.TASKS[t].emoji} ${S.TASKS[t].name}</span>${DAYS.map((_, di) => {
          const cur = (d.plan.days[di] || []).find((x) => x.type === t);
          return `<input type="number" min="0" max="30" data-t="${t}" data-d="${di}" value="${cur ? cur.n : ''}" placeholder="-">`;
        }).join('')}</div>`).join('')}
        <div class="pe-foot"><label>하루 목표 시간 <input type="number" id="pe-goal" min="0" max="180" value="${d.plan.goalMin || 0}">분</label>
        <button class="btn-soft" id="pe-preset">추천 플랜 넣기</button><button class="btn-main" id="pe-save">저장</button></div></div>`;
    };
    const planView = () => `<div class="plan-week">${DAYS.map((x, di) => {
      const tasks = d.plan.days[di] || [];
      const isToday = di === new Date().getDay();
      return `<div class="pw-day ${isToday ? 'today' : ''}"><b>${x}</b>${tasks.length ? tasks.map((t) => `<span>${S.TASKS[t.type].emoji} ${t.n}</span>`).join('') : '<span class="rest">쉬는 날</span>'}</div>`;
    }).join('')}</div>`;

    $('#dash-actions').innerHTML = `<button class="btn-soft" id="dash-ai">🤖 AI 학습 분석</button>`;
    $('#dash').innerHTML = `
      <div class="d-card d-profile">
        <div class="d-buddy">${window.HFBuddy.svg(d.settings.buddy || 'dino', d.equip)}</div>
        <div><h3>${esc(u.name)} <small>${LEVELS[d.level - 1].emoji} Level ${d.level} ${LEVELS[d.level - 1].name}</small></h3>
        <div class="d-xp">Lv.${lv} <span class="xpbar big"><i style="width:${Math.min(100, ((d.xp - S.xpFor(lv)) / (S.xpFor(lv + 1) - S.xpFor(lv))) * 100)}%"></i></span> ${d.xp} XP</div>
        <div class="d-chips"><span>🪙 ${d.coins}</span><span>🔥 ${S.streak()}일 연속</span><span>🏅 배지 ${d.badges.length}</span><span>🧸 스티커 ${d.stickers.length}</span></div></div>
      </div>
      <div class="d-card d-kpis">
        <div class="kpi"><b>${S.minutesToday()}<small>/${d.plan.goalMin || '-'}분</small></b><span>오늘 학습</span></div>
        <div class="kpi"><b>${week}분</b><span>이번 주</span></div>
        <div class="kpi"><b>${lessonsDone}</b><span>완료한 수업</span></div>
        <div class="kpi"><b>${known}<small>/${words.length}</small></b><span>익힌 단어</span></div>
        <div class="kpi"><b>${reads}</b><span>읽은 원서</span></div>
        <div class="kpi"><b>${d.talkTurns}</b><span>영어로 말한 횟수</span></div>
      </div>
      <div class="d-card d-today"><h3>📅 오늘의 학습 플랜</h3>
        ${tp.length ? tp.map((t) => `<div class="pt ${t.complete ? 'done' : ''}"><span>${t.complete ? '✅' : t.info.emoji}</span><b>${t.info.name}</b><div class="bar"><i style="width:${(t.done / t.n) * 100}%"></i></div><small>${t.done}/${t.n}${t.info.unit}</small></div>`).join('') : '<p class="empty">오늘은 쉬는 날이에요 🎈</p>'}
        ${due ? `<div class="pt-due">🔁 오늘 복습할 단어 ${due}개가 기다려요</div>` : ''}
      </div>
      <div class="d-card d-chart"><h3>⏱️ 최근 7일 학습 시간</h3>
        <div class="bars">${minutes7.map((x) => `<div class="bcol"><div class="b" style="height:${(x.m / maxM) * 100}%"><em>${x.m || ''}</em></div><span>${DAYS[new Date(x.k).getDay()]}</span></div>`).join('')}
        ${d.plan.goalMin ? `<div class="goal-line" style="bottom:calc(${(d.plan.goalMin / maxM) * 100}% * .82 + 24px)"><span>목표 ${d.plan.goalMin}분</span></div>` : ''}</div>
      </div>
      <div class="d-card d-cal"><h3>🗓️ 최근 5주 출석</h3><div class="cal">${cal.map((c) => `<i class="h${c.v}" title="${c.k} · ${c.m}분"></i>`).join('')}</div>
        <div class="cal-legend">적게 <i class="h0"></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i> 많이</div></div>
      <div class="d-card wide"><h3>🗓️ 주간 학습 플랜 <button class="btn-soft small" id="plan-toggle">${editPlan ? '닫기' : '✏️ 플랜 짜기'}</button></h3>${editPlan ? planEditor() : planView()}</div>
      <div class="d-card"><h3>📈 단계별 진도</h3>${LEVELS.map((L, i) => { const n = L.lessons.filter((l) => d.progress[l.id] && d.progress[l.id].done).length; const st = L.lessons.reduce((a, l) => a + ((d.progress[l.id] || {}).stars || 0), 0); return `<div class="prog-line"><span>${L.emoji} Level ${i + 1} ${L.name}</span><div class="bar"><i style="width:${(n / L.lessons.length) * 100}%;background:${L.color}"></i></div><span>${n}/${L.lessons.length} ⭐${st}</span></div>`; }).join('')}</div>
      <div class="d-card"><h3>🧠 단어장</h3>
        <div class="kpis small"><div class="kpi"><b>${known}</b><span>익힘</span></div><div class="kpi"><b>${words.length - known}</b><span>배우는 중</span></div><div class="kpi"><b>${due}</b><span>복습 대기</span></div></div>
        <div class="weak">${S.weakWords(8).map((w) => `<span>${w.e} ${esc(w.w)} <small>✗${w.wrong}</small></span>`).join('') || '<small>자주 틀리는 단어가 없어요 👍</small>'}</div></div>
      <div class="d-card"><h3>✏️ 자주 틀린 문장 <small class="muted">프리토킹에서 모아요 · 복습에 다시 나와요</small></h3>${mistakesHTML(d)}</div>
      <div class="d-card" id="ai-note-card"><h3>🤖 AI 선생님의 분석</h3>${aiNoteHTML(d)}</div>
      <div class="d-card"><h3>🕘 최근 학습</h3>${d.history.slice(-7).reverse().map((h) => `<div class="p-row"><span>${esc(h.title || h.id)}</span><span>${'⭐'.repeat(h.stars || 0)} <small>${h.date}</small></span></div>`).join('') || '<p class="empty">아직 기록이 없어요.</p>'}</div>`;

    $('#plan-toggle').onclick = async () => {
      if (!editPlan && !admin && !(await APP.gate())) return;
      editPlan = !editPlan; renders.dash();
    };
    if (editPlan) {
      $('#pe-save').onclick = () => {
        const days = {}; for (let i = 0; i < 7; i++) days[i] = [];
        $$('.plan-edit input[data-t]').forEach((inp) => { const n = +inp.value; if (n > 0) days[+inp.dataset.d].push({ type: inp.dataset.t, n }); });
        d.plan.days = days; d.plan.goalMin = +$('#pe-goal').value || 0; S.save();
        editPlan = false; SFX.correct(); APP.toast('✅ 학습 플랜을 저장했어요', 2000); renders.dash();
      };
      $('#pe-preset').onclick = () => {
        const L = d.level;
        const p = { 0: [], 6: [{ type: 'reading', n: 1 }, { type: 'talk', n: 1 }] };
        for (let i = 1; i <= 5; i++) p[i] = [{ type: 'lesson', n: 1 }, { type: 'words', n: L <= 2 ? 6 : 10 }, { type: 'review', n: 1 }].concat(i % 2 ? [{ type: L >= 3 ? 'reading' : 'talk', n: 1 }] : [{ type: 'talk', n: 1 }]);
        $$('.plan-edit input[data-t]').forEach((inp) => { const x = (p[+inp.dataset.d] || []).find((t) => t.type === inp.dataset.t); inp.value = x ? x.n : ''; });
        $('#pe-goal').value = L <= 2 ? 15 : L <= 4 ? 20 : 30;
      };
    }
    $('#dash-ai').onclick = async () => {
      if (!SP.AI.chatReady) { APP.popup('<div class="pop-big">🔑</div><h3>AI 키가 필요해요</h3><p>관리자 계정 → AI 설정에서 API 키를 넣으면 학습 기록을 분석해 드려요.</p>'); return; }
      $('#ai-note-card').innerHTML = '<h3>🤖 AI 선생님의 분석</h3><p class="empty">분석하고 있어요… ⏳</p>';
      try {
        const summary = {
          level: d.level, minutesLast7Days: minutes7, lessonsDone, stars: d.history.slice(-20).map((h) => ({ t: h.title, s: h.stars })),
          wordsKnown: known, wordsLearning: words.length - known, weakWords: S.weakWords(10).map((w) => w.w), frequentMistakes: (d.mistakes || []).slice().sort((a, b) => b.count - a.count).slice(0, 6).map((m) => ({ said: m.said, correct: m.fixed, times: m.count })), readingScores: Object.entries(d.reads).map(([k, r]) => ({ book: k, best: Math.round(r.best * 100) })),
          talkTurns: d.talkTurns, plan: d.plan, streak: S.streak()
        };
        const r = await SP.analyze(summary, { level: d.level });
        d.aiNote = Object.assign({ date: S.today() }, r); S.save();
      } catch (e) { d.aiNote = { date: S.today(), summary: '분석에 실패했어요: ' + e.message }; }
      $('#ai-note-card').innerHTML = '<h3>🤖 AI 선생님의 분석</h3>' + aiNoteHTML(d);
    };
  };
  function aiNoteHTML(d) {
    const n = d.aiNote;
    if (!n) return '<p class="empty">위의 “AI 학습 분석” 버튼을 누르면 학습 기록을 보고 칭찬할 점, 연습할 점, 추천 플랜을 알려 드려요.</p>';
    const li = (a) => (Array.isArray(a) ? a : a ? [a] : []).map((x) => `<li>${esc(x)}</li>`).join('');
    return `<div class="ai-note"><small>${n.date}</small><p>${esc(n.summary || '')}</p>
      ${n.strengths ? `<b>👍 잘하고 있어요</b><ul>${li(n.strengths)}</ul>` : ''}${n.focus ? `<b>🎯 더 연습해요</b><ul>${li(n.focus)}</ul>` : ''}
      ${n.plan ? `<b>🗓️ 추천 플랜</b><p>${esc(n.plan)}</p>` : ''}${n.cheer ? `<p class="cheer">💬 “${esc(n.cheer)}”</p>` : ''}</div>`;
  }

  // ================= 상점 · 내 캐릭터 =================
  let shopTab = 'buddy';
  renders.shop = () => {
    const d = S.data();
    const tabs = [['buddy', '🐾 친구'], ['items', '🎀 꾸미기'], ['badges', '🏅 배지'], ['stickers', '🧸 스티커']];
    $('#shop-tabs').innerHTML = tabs.map(([k, t]) => `<button data-k="${k}" class="${k === shopTab ? 'on' : ''}">${t}</button>`).join('');
    $$('#shop-tabs button').forEach((b) => (b.onclick = () => { SFX.click(); shopTab = b.dataset.k; renders.shop(); }));
    const preview = `<div class="shop-preview"><div class="sp-stage">${window.HFBuddy.svg(d.settings.buddy || 'dino', d.equip)}</div><div class="sp-coins">🪙 ${d.coins}</div>
      <button class="btn-soft small" id="unequip">모두 벗기</button></div>`;
    let body = '';
    if (shopTab === 'buddy') {
      body = `<div class="shop-grid">${HF.BUDDIES.map((b) => {
        const own = d.owned.buddies.includes(b.id); const on = d.settings.buddy === b.id;
        return `<button class="shop-item ${on ? 'on' : ''}" data-buddy="${b.id}" style="--c:${b.color}"><div class="si-svg">${window.HFBuddy.svg(b.id)}</div><b>${b.name}</b><small>${b.desc}</small>
          <span class="si-price">${on ? '함께하는 중 💖' : own ? '선택하기' : '🪙 ' + b.price}</span></button>`;
      }).join('')}</div>`;
    } else if (shopTab === 'items') {
      body = `<div class="shop-grid items">${HF.ITEMS.map((it) => {
        const own = d.owned.items.includes(it.id); const slot = it.slot || 'hat'; const on = d.equip[slot] === it.id;
        return `<button class="shop-item ${on ? 'on' : ''}" data-item="${it.id}"><div class="si-emoji">${it.emoji}</div><b>${it.name}</b><span class="si-price">${on ? '착용 중 ✔' : own ? '착용하기' : '🪙 ' + it.price}</span></button>`;
      }).join('')}</div>`;
    } else if (shopTab === 'badges') {
      body = `<div class="badge-grid">${HF.BADGES.map((b) => `<div class="badge ${d.badges.includes(b.id) ? 'have' : ''}"><span>${b.emoji}</span><b>${b.name}</b><small>${b.desc}</small></div>`).join('')}</div>`;
    } else {
      body = `<div class="sticker-book">${APP.STICKERS.map((s) => (d.stickers.includes(s) ? `<div class="stk have">${s}</div>` : '<div class="stk">?</div>')).join('')}</div>`;
    }
    $('#shop').innerHTML = preview + `<div class="shop-body">${body}</div>`;
    $('#unequip').onclick = () => { Object.keys(d.equip).forEach((k) => (d.equip[k] = null)); S.save(); renders.shop(); };
    $$('[data-buddy]').forEach((b) => (b.onclick = () => {
      const x = HF.BUDDIES.find((y) => y.id === b.dataset.buddy);
      if (!d.owned.buddies.includes(x.id)) {
        if (d.coins < x.price) { SFX.wrong(); APP.toast(`🪙 코인이 ${x.price - d.coins}개 더 필요해요!`, 2000); return; }
        d.coins -= x.price; d.owned.buddies.push(x.id); SFX.fanfare(); APP.toast(`🎉 ${x.name}와(과) 친구가 되었어요!`, 2500);
      } else SFX.click();
      d.settings.buddy = x.id; S.save(); renders.shop();
    }));
    $$('[data-item]').forEach((b) => (b.onclick = () => {
      const it = HF.ITEMS.find((y) => y.id === b.dataset.item);
      const slot = it.slot || 'hat';
      if (!d.owned.items.includes(it.id)) {
        if (d.coins < it.price) { SFX.wrong(); APP.toast(`🪙 코인이 ${it.price - d.coins}개 더 필요해요!`, 2000); return; }
        d.coins -= it.price; d.owned.items.push(it.id); SFX.sparkle();
      } else SFX.click();
      d.equip[slot] = d.equip[slot] === it.id ? null : it.id;
      S.save(); renders.shop();
    }));
  };

  // ================= 관리자 =================
  let adminTab = 'users';
  renders.admin = () => {
    S.view(null);
    const tabs = [['users', '👨‍👩‍👧 학생 관리'], ['ai', '🤖 AI 설정'], ['app', '🔄 앱 · 데이터']];
    $('#admin-tabs').innerHTML = tabs.map(([k, t]) => `<button data-k="${k}" class="${k === adminTab ? 'on' : ''}">${t}</button>`).join('');
    $$('#admin-tabs button').forEach((b) => (b.onclick = () => { SFX.click(); adminTab = b.dataset.k; renders.admin(); }));
    if (adminTab === 'users') adminUsers();
    else if (adminTab === 'ai') adminAI();
    else adminApp();
  };

  function adminUsers() {
    const list = S.students();
    $('#admin').innerHTML = `
      <div class="p-card wide"><h3>학생 목록</h3>
        ${list.length ? `<table class="utable"><tr><th>아이디</th><th>이름</th><th>단계</th><th>오늘</th><th>코인</th><th>연속</th><th></th></tr>
        ${list.map((u) => { const d = S.data(u.id); S.view(u.id); const st = S.streak(); const today = S.minutesToday(); S.view(null); return `<tr>
          <td><b>${esc(u.id)}</b></td><td>${esc(u.name)}</td>
          <td><select data-level="${u.id}">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<option ${n === d.level ? 'selected' : ''}>${n}</option>`).join('')}</select></td>
          <td>${today}분</td><td>🪙 ${d.coins}</td><td>🔥 ${st}</td>
          <td class="ua"><button class="btn-main small" data-dash="${u.id}">📊 대시보드</button><button class="btn-soft small" data-pw="${u.id}">🔑 비번</button><button class="btn-soft small danger" data-del="${u.id}">삭제</button></td></tr>`; }).join('')}</table>` : '<p class="empty">아직 학생이 없어요. 아래에서 만들어 주세요.</p>'}
      </div>
      <div class="p-card"><h3>➕ 학생 계정 만들기</h3>
        <div class="p-row"><span>아이디<small>영문 소문자·숫자</small></span><input type="text" id="nu-id" placeholder="예: jiho"></div>
        <div class="p-row"><span>이름</span><input type="text" id="nu-name" placeholder="예: Jiho / 지호"></div>
        <div class="p-row"><span>비밀번호<small>4자 이상</small></span><input type="text" id="nu-pw" placeholder="예: 1234"></div>
        <div class="p-row"><span>시작 단계<small>모르면 1 → 첫 로그인 때 레벨 테스트</small></span><select id="nu-level">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<option>${n}</option>`).join('')}</select></div>
        <div class="login-err" id="nu-err"></div>
        <button class="btn-main" id="nu-go">만들기</button>
      </div>
      <div class="p-card"><h3>🔐 관리자 비밀번호 바꾸기</h3>
        <p class="empty">처음 비밀번호는 <b>admin1234</b> 예요. 아이가 들어오지 못하게 꼭 바꿔 주세요.</p>
        <div class="p-row"><span>새 비밀번호</span><input type="password" id="ap-new"></div>
        <button class="btn-main" id="ap-go">변경</button>
      </div>`;
    $$('[data-level]').forEach((s) => (s.onchange = () => { S.data(s.dataset.level).level = +s.value; S.save(); APP.toast('단계를 바꿨어요', 1500); }));
    $$('[data-dash]').forEach((b) => (b.onclick = () => { SFX.click(); APP.go('dash', b.dataset.dash); }));
    $$('[data-pw]').forEach((b) => (b.onclick = async () => {
      const pw = await APP.ask(`🔑 ${b.dataset.pw}의 새 비밀번호`, '4자 이상');
      if (!pw) return;
      try { await S.setPassword(b.dataset.pw, pw); APP.toast('비밀번호를 바꿨어요', 2000); } catch (e) { APP.toast('⚠️ ' + esc(e.message), 2500); }
    }));
    $$('[data-del]').forEach((b) => (b.onclick = async () => {
      const ok = window.hf ? await window.hf.confirm(`${b.dataset.del} 계정과 모든 학습 기록을 지울까요?`) : confirm('삭제할까요?');
      if (ok) { S.deleteUser(b.dataset.del); adminUsers(); }
    }));
    $('#nu-go').onclick = async () => {
      try {
        await S.createUser({ id: $('#nu-id').value, name: $('#nu-name').value.trim(), pw: $('#nu-pw').value, level: +$('#nu-level').value });
        SFX.correct(); APP.toast('🎉 학생 계정을 만들었어요!', 2000); adminUsers();
      } catch (e) { $('#nu-err').textContent = e.message; SFX.wrong(); }
    };
    $('#ap-go').onclick = async () => { try { await S.setPassword('admin', $('#ap-new').value); APP.toast('관리자 비밀번호를 바꿨어요', 2000); $('#ap-new').value = ''; } catch (e) { APP.toast('⚠️ ' + esc(e.message), 2500); } };
  }

  async function adminAI() {
    $('#admin').innerHTML = '<p class="empty">불러오는 중…</p>';
    let c = null;
    if (window.hf && window.hf.ai) { const r = await window.hf.ai.config(); if (r.ok) c = r.data; }
    if (!c) { $('#admin').innerHTML = '<div class="p-card wide"><p>AI 설정을 불러오지 못했어요.</p></div>'; return; }
    const opt = (sel, v, label) => `<option value="${v}" ${sel === v ? 'selected' : ''}>${label}</option>`;
    const NAMES = { openai: 'OpenAI', anthropic: 'Claude', groq: 'Groq', gemini: 'Gemini' };
    const LINKS = { groq: 'https://console.groq.com/keys', openai: 'https://platform.openai.com/api-keys', anthropic: 'https://console.anthropic.com/settings/keys', gemini: 'https://aistudio.google.com/apikey' };
    const getKey = (k) => `<a class="keylink" href="${LINKS[k]}" target="_blank" rel="noopener">🔗 키 받기</a>`;
    const geminiFreeOn = !!c.keys.gemini && c.geminiTier !== 'paid' && (c.chatWho === 'gemini' || c.sttWho === 'gemini' || c.ttsProvider === 'gemini');
    $('#admin').innerHTML = `
      ${geminiFreeOn ? `<div class="p-card wide warn-card"><h3>⚠️ 지금 Gemini <u>무료</u> 키로 아이 대화${c.sttWho === 'gemini' ? '·목소리' : ''}를 보내고 있어요</h3>
        <p>무료 Gemini는 보낸 내용을 Google이 서비스 개선에 쓰고, 사람 검토자가 볼 수 있어요. 학습에 안 쓰이게 하려면 <b>Groq(무료)</b>나 <b>OpenAI·Claude</b>를 쓰거나, Google 계정에 결제를 등록한 뒤 아래에서 "유료"로 바꿔 주세요.</p></div>` : ''}
      <div class="p-card wide ai-status"><h3>상태</h3>
        <span class="pill ${c.chatReady ? 'ok' : ''}">💬 AI 대화 ${c.chatReady ? '사용 중: ' + NAMES[c.chatWho] : '키 없음'}</span>
        <span class="pill ${c.sttReady ? 'ok' : ''}">🎧 음성인식 ${c.sttReady ? '사용 중: ' + NAMES[c.sttWho] : c.sttProvider === 'off' ? '꺼짐 (목소리 안 보냄)' : 'OpenAI·Groq·Gemini 키 필요'}</span>
        <span class="pill ${c.realtimeReady ? 'ok' : ''}">⚡ 실시간 음성 ${c.realtimeReady ? '켜짐' : c.realtime ? 'OpenAI 키 필요' : '꺼짐'}</span>
        <span class="pill ok">🗣️ ${c.web ? '수업 문장: 미리 만든 원어민 음성 · AI 대답: OpenAI/Gemini 음성 또는 기기 음성' : '원어민 음성 (무료 Edge 음성 → API 음성 → 컴퓨터 음성 순서)'}</span>
        <span class="pill ok">📷 카메라: 이 기기 안에서만 분석 (전송 없음)</span>
      </div>
      <div class="p-card"><h3>🔑 API 키</h3>
        <p class="empty">${c.web ? '키는 <b>이 패드에만</b> 저장되고 아이 화면에는 보이지 않아요. 관리자 비밀번호를 꼭 바꿔 주세요. (컴퓨터 프로그램보다는 보관이 덜 안전해요)' : '키는 이 컴퓨터에 암호화되어 저장되고, 아이 화면에는 절대 보이지 않아요.'} 하나만 넣어도 돼요.</p>
        <div class="p-row"><span>🆓 Groq <b class="tag free">무료 · 학습 안 함</b> ${getKey('groq')}<small>대화 + 음성인식 (카드 없이 가입)</small></span><input type="password" id="k-groq" placeholder="${c.keys.groq || 'gsk_...'}"></div>
        <div class="p-row"><span>OpenAI <b class="tag">유료 · 학습 안 함</b> ${getKey('openai')}<small>대화 + 음성인식 + 실시간 음성 (가장 좋음)</small></span><input type="password" id="k-openai" placeholder="${c.keys.openai || 'sk-...'}"></div>
        <div class="p-row"><span>Anthropic Claude <b class="tag">유료 · 학습 안 함</b> ${getKey('anthropic')}<small>대화만</small></span><input type="password" id="k-anthropic" placeholder="${c.keys.anthropic || 'sk-ant-...'}"></div>
        <div class="p-row"><span>Google Gemini <b class="tag ${c.geminiTier === 'paid' ? '' : 'warn'}">${c.geminiTier === 'paid' ? '유료 · 학습 안 함' : '무료 · 학습에 쓰일 수 있음'}</b> ${getKey('gemini')}<small>대화 + 음성인식 + 음성</small></span><input type="password" id="k-gemini" placeholder="${c.keys.gemini || 'AIza...'}"></div>
        <div class="p-row"><span>Gemini 계정 종류<small>Google Cloud에 결제를 등록했으면 "유료"</small></span><select id="p-gtier">${opt(c.geminiTier, 'free', '무료 (경고 표시)')}${opt(c.geminiTier, 'paid', '유료 (결제 등록함)')}</select></div>
        <div class="p-row"><small>키 지우기</small><span>${['groq', 'openai', 'anthropic', 'gemini'].map((k) => `<button class="btn-soft small" data-clear="${k}">${NAMES[k]}</button>`).join('')}</span></div>
      </div>
      <div class="p-card"><h3>⚙️ 사용할 AI</h3>
        <div class="p-row"><span>대화 AI<small>자동: OpenAI → Claude → Groq → Gemini 순서</small></span><select id="p-chat">${opt(c.chatProvider, 'auto', '자동')}${['openai', 'anthropic', 'groq', 'gemini'].map((k) => opt(c.chatProvider, k, NAMES[k])).join('')}</select></div>
        <div class="p-row"><span>아이 목소리 음성인식<small>끄면 목소리를 어디에도 보내지 않아요 (실시간 대화도 꺼짐)</small></span><select id="p-stt">${opt(c.sttProvider, 'auto', '자동 (OpenAI → Groq → Gemini)')}${['openai', 'groq', 'gemini'].map((k) => opt(c.sttProvider, k, NAMES[k])).join('')}${opt(c.sttProvider, 'off', '끄기')}</select></div>
        <div class="p-row"><span>⚡ 실시간 음성 대화<small>OpenAI 키 필요 · 대답이 1초 안팎으로 빨라요 (요금은 더 나와요)</small></span><button class="switch ${c.realtime ? 'on' : ''}" id="p-rt"></button></div>
        <div class="p-row"><span>선생님 목소리<small>새 문장(AI 대답)을 읽는 목소리</small></span><select id="p-tts">${c.web ? `${opt(c.ttsProvider, 'auto', 'OpenAI → Gemini → 기기 음성')}${opt(c.ttsProvider, 'gemini', 'Gemini 우선')}${opt(c.ttsProvider, 'system', '기기 기본 음성만')}` : `${opt(c.ttsProvider, 'auto', 'Edge 원어민 (무료)')}${opt(c.ttsProvider, 'openai', 'OpenAI')}${opt(c.ttsProvider, 'gemini', 'Gemini')}${opt(c.ttsProvider, 'system', '컴퓨터 기본 음성')}`}</select></div>
        <details><summary>모델 이름 (고급)</summary>
          ${Object.entries(c.models).map(([k, v]) => `<div class="p-row"><span>${k}</span><input type="text" data-model="${k}" value="${esc(v)}"></div>`).join('')}
          <p class="empty">AI 회사가 모델 이름을 바꾸면 여기서 고쳐 주세요.</p></details>
        <div class="modal-btns"><button class="btn-soft" id="ai-test">🔌 연결 테스트</button><button class="btn-main" id="ai-save">저장</button></div>
        <pre class="ai-result" id="ai-result"></pre>
      </div>
      <div class="p-card wide"><h3>📖 API 키 받는 곳 <small class="empty">(누르면 브라우저에서 열려요)</small></h3>
        <div class="key-links">
          <a href="${LINKS.groq}" target="_blank" rel="noopener" class="kl free"><b>🆓 Groq 키 받기</b><small>무료 · 카드 없이 Google 계정으로 가입 → Create API Key</small></a>
          <a href="${LINKS.openai}" target="_blank" rel="noopener" class="kl"><b>OpenAI 키 받기</b><small>유료 · 가입 → Create new secret key · Billing에서 충전</small></a>
          <a href="${LINKS.anthropic}" target="_blank" rel="noopener" class="kl"><b>Claude 키 받기</b><small>유료 · 가입 → Create Key · Billing에서 충전</small></a>
          <a href="${LINKS.gemini}" target="_blank" rel="noopener" class="kl warn"><b>Gemini 키 받기</b><small>무료는 학습에 쓰일 수 있어요 · Create API key</small></a>
        </div>
        <p class="empty">유료 서비스는 사용한 만큼 요금이 나와요. 각 사이트에서 월 사용 한도를 정해 두시는 걸 추천해요. 무료 등급은 하루·분당 사용량 제한이 있어서, 많이 쓰면 잠깐 기다려야 할 수 있어요.</p></div>
      <div class="p-card wide privacy-card"><h3>🔒 우리 아이 개인정보</h3>
        <div class="pv-row ok"><b>📷 사진·영상</b><span>어디에도 보내지 않아요. 물건·색깔·웃는 얼굴 인식은 <b>이 기기 안에서만</b> 계산해요. AI 선생님에게는 “컵, 빨강, 웃는 중” 같은 <b>글자 메모</b>만 전달돼요.</span></div>
        <div class="pv-row ok"><b>✅ 학습에 안 씀</b><span><b>Groq(무료)</b>, <b>OpenAI</b>, <b>Claude</b>, <b>Gemini 유료</b>는 보낸 대화·목소리를 기본적으로 AI 학습에 쓰지 않아요.</span></div>
        <div class="pv-row ${c.keys.gemini && c.geminiTier !== 'paid' ? 'bad' : ''}"><b>⚠️ Gemini 무료</b><span>보낸 대화·목소리를 Google이 서비스 개선에 쓰고 사람 검토자가 볼 수 있어요. 또 Gemini 약관(유료 포함)에는 18세 미만 대상 앱에 쓰지 말라는 조항이 있어요. 사용 여부는 보호자께서 판단해 주세요.</span></div>
        <div class="pv-row"><b>🎤 목소리 끄기</b><span>위의 “아이 목소리 음성인식”을 <b>끄기</b>로 하면 목소리는 어디에도 나가지 않아요 (말하기 대신 문장 누르기·글쓰기로 대화).</span></div>
        <div class="pv-row"><b>💬 개인정보</b><span>선생님에게 아이 이름 외의 개인정보(주소·학교·전화번호)는 묻지 않도록 지시돼 있어요.</span></div>
      </div>`;
    $('#p-rt').onclick = () => $('#p-rt').classList.toggle('on');
    // 키 칸에 주소(URL)나 다른 글자가 같이 붙여 넣어지는 실수 막기
    const KEY_FORM = { groq: /^gsk_[A-Za-z0-9]{20,}$/, openai: /^sk-[A-Za-z0-9_-]{20,}$/, anthropic: /^sk-ant-[A-Za-z0-9_-]{20,}$/, gemini: /^(AIza[A-Za-z0-9_-]{30,}|AQ\.[A-Za-z0-9_.-]{20,})$/ };
    const KEY_START = { groq: 'gsk_', openai: 'sk-', anthropic: 'sk-ant-', gemini: 'AIza 또는 AQ.' };
    const KEY_NAME = { groq: 'Groq', openai: 'OpenAI', anthropic: 'Claude', gemini: 'Gemini' };
    const cleanKey = (v) => {
      let t = String(v || '').trim().replace(/^["'`]|["'`]$/g, '');
      const m = t.match(/[?&]key=([A-Za-z0-9_.-]+)/); if (m) t = m[1];
      return t.replace(/\s+/g, '');
    };
    const checkKeys = () => {
      for (const k of Object.keys(KEY_FORM)) {
        const el = $('#k-' + k); const v = cleanKey(el.value);
        if (!v || v.startsWith('••••')) continue;
        el.value = v;
        if (!KEY_FORM[k].test(v)) { el.focus(); APP.toast(`⚠️ ${KEY_NAME[k]} 키 모양이 아니에요. ${KEY_START[k]}로 시작하는 키만 복사해 넣어 주세요 (주소나 다른 글자 X)`, 5000); return false; }
      }
      return true;
    };
    const collect = () => ({
      realtime: $('#p-rt').classList.contains('on'),
      chatProvider: $('#p-chat').value, sttProvider: $('#p-stt').value, ttsProvider: $('#p-tts').value,
      geminiTier: $('#p-gtier').value,
      keys: { openai: $('#k-openai').value, anthropic: $('#k-anthropic').value, groq: $('#k-groq').value, gemini: $('#k-gemini').value },
      models: Object.fromEntries($$('[data-model]').map((i) => [i.dataset.model, i.value.trim()]))
    });
    $('#ai-save').onclick = async () => {
      if (!checkKeys()) return;
      const r = await window.hf.ai.setConfig(collect());
      if (r.ok) { await SP.AI.refresh(); SFX.correct(); APP.toast('✅ AI 설정을 저장했어요', 2000); adminAI(); } else APP.toast('⚠️ ' + esc(r.error), 3000);
    };
    $$('[data-clear]').forEach((b) => (b.onclick = async () => { await window.hf.ai.setConfig({ keys: { [b.dataset.clear]: null } }); await SP.AI.refresh(); adminAI(); }));
    $('#ai-test').onclick = async () => {
      if (!checkKeys()) return;
      await window.hf.ai.setConfig(collect()); await SP.AI.refresh();
      $('#ai-result').textContent = '테스트 중…';
      const r = await window.hf.ai.test();
      const KN = { groq: 'Groq', openai: 'OpenAI', anthropic: 'Claude', gemini: 'Gemini' };
      const keys = r.ok && r.data.keys ? Object.entries(r.data.keys).map(([k, v]) => `${v === 'OK' ? '✅' : '❌'} ${KN[k]} 키: ${v === 'OK' ? '정상' : v}`).join('\n') : '';
      $('#ai-result').textContent = r.ok ? `${keys || '넣은 대화 키가 없어요'}\n\n대화 결과: ${r.data.chat}\n음성인식: ${r.data.stt === 'ready' ? '준비됨' : '키 없음'}\n음성: ${r.data.tts}` : r.error;
      if (r.ok && r.data.keys && Object.values(r.data.keys).some((v) => v !== 'OK')) $('#ai-result').insertAdjacentText('beforeend', '\n\n💡 ❌ 표시된 키는 지우거나(아래 "키 지우기") 새로 받아서 넣어 주세요.');
    };
  }

  async function adminApp() {
    let version = 'dev';
    try { if (window.hf) version = await window.hf.version(); } catch (e) {}
    const Voice = window.HFAudio.Voice;
    $('#admin').innerHTML = `
      <div class="p-card"><h3>🔄 앱 정보 · 업데이트</h3>
        <div class="p-row"><span>현재 버전</span><b>v${esc(version)}</b></div>
        <div class="p-row"><span>미리 만든 원어민 음성</span><b>${Voice.hasNative() ? '✅ ' + Voice.manifest.size + '개' : '⚠️ 없음 (실시간 음성 사용)'}</b></div>
        <div class="p-row"><span>업데이트 확인</span><button class="btn-main" id="p-update">지금 확인</button></div>
        <div class="p-row"><small id="p-update-msg">새 버전이 나오면 자동으로 알려 드려요.</small></div>
      </div>
      <div class="p-card"><h3>💾 데이터 백업</h3>
        <p class="empty">계정·학습 기록 전체를 파일로 저장하거나 불러와요. (AI 키는 포함되지 않아요)</p>
        <div class="modal-btns"><button class="btn-soft" id="bk-save">📥 백업 파일 저장</button><label class="btn-soft">📤 불러오기<input type="file" id="bk-load" accept=".json" hidden></label></div>
      </div>`;
    $('#p-update').onclick = async () => {
      const m = $('#p-update-msg');
      if (!window.hf) return (m.textContent = '개발 모드에서는 확인하지 않아요.');
      m.textContent = '확인 중…';
      const r = await window.hf.checkUpdate();
      m.textContent = r.state === 'dev' ? '설치된 앱에서만 확인할 수 있어요.' : r.state === 'error' ? '인터넷 연결을 확인해 주세요.' : r.version && r.version !== version ? `새 버전 v${r.version}을 받는 중이에요!` : '최신 버전이에요 👍';
    };
    $('#bk-save').onclick = () => {
      const blob = new Blob([localStorage.getItem('hello-friends-v2') || '{}'], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `hello-friends-backup-${S.today()}.json`; a.click();
    };
    $('#bk-load').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const j = JSON.parse(await f.text());
        if (!j.users || !j.users.admin) throw new Error('올바른 백업 파일이 아니에요.');
        const ok = window.hf ? await window.hf.confirm('지금 데이터를 백업 파일로 바꿀까요?') : confirm('바꿀까요?');
        if (!ok) return;
        localStorage.setItem('hello-friends-v2', JSON.stringify(j)); location.reload();
      } catch (err) { APP.toast('⚠️ ' + esc(err.message), 3000); }
    };
  }
})();
