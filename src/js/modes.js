/* 학습 모드: 단계 수업, 자유 학습(단어·원서·AI 수업), 복습, 레벨 테스트, 설정 */
(function () {
  'use strict';
  const { $, $$, esc, renders } = window.APP;
  const APP = window.APP;
  const S = window.HFStore;
  const SP = window.HFSpeech;
  const { Voice, SFX } = window.HFAudio;
  const LEVELS = HF.LEVELS;
  const D = () => S.data();
  const shuffle = HF.shuffle;
  const lvName = (n) => `${LEVELS[n - 1].emoji} Level ${n}`;

  // ================= 단계 =================
  renders.levels = () => {
    const d = D();
    $('#levels').innerHTML = LEVELS.map((lv, i) => {
      const done = lv.lessons.filter((l) => d.progress[l.id] && d.progress[l.id].done).length;
      return `<button class="level-card pop-in ${i + 1 === d.level ? 'rec' : ''}" data-lv="${lv.id}" data-n="${i + 1}" style="--c:${lv.color}">
        <span class="lv-emoji">${lv.emoji}</span><span class="lv-age">Level ${i + 1}</span><span class="lv-name">${lv.name}</span>
        <span class="lv-desc">${lv.desc}</span><div class="lv-bar"><i style="width:${(done / lv.lessons.length) * 100}%"></i></div>
        <span class="lv-prog">${done} / ${lv.lessons.length} 수업</span></button>`;
    }).join('');
    $$('.level-card').forEach((b) => (b.onclick = () => { SFX.click(); APP.go('lessons', b.dataset.lv); }));
    $('#btn-placement').onclick = () => { SFX.click(); APP.startPlacement(); };
  };
  renders.lessons = (lvId) => {
    const d = D();
    const lv = LEVELS.find((l) => l.id === lvId) || LEVELS[d.level - 1];
    $('#lessons-title').innerHTML = `${lv.emoji} ${lv.age} · ${lv.name}`;
    let nextMarked = false;
    $('#lessons').innerHTML = lv.lessons.map((ls, i) => {
      const p = d.progress[ls.id] || {};
      const open = d.settings.unlockAll || i === 0 || (d.progress[lv.lessons[i - 1].id] || {}).done;
      const isNext = open && !p.done && !nextMarked; if (isNext) nextMarked = true;
      const stars = [1, 2, 3].map((n) => `<span class="${(p.stars || 0) >= n ? '' : 'off'}">⭐</span>`).join('');
      return `<button class="lesson pop-in ${isNext ? 'next' : ''}" style="--c:${lv.color};animation-delay:${i * 0.04}s" data-i="${i}" ${open ? '' : 'disabled'}>
        <span class="ls-num">${i + 1}</span><span class="ls-emoji">${ls.emoji}</span><span class="ls-title">${esc(ls.title)}</span><span class="ls-stars">${stars}</span></button>`;
    }).join('');
    $$('.lesson').forEach((b) => (b.onclick = () => { SFX.click(); APP.startLesson(lv.id, +b.dataset.i); }));
  };

  // ================= 자유 학습 =================
  let freeLevel = null;
  function levelSeg(el, cur, onPick) {
    el.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button data-n="${n}" class="${n === cur ? 'on' : ''}">Lv.${n}</button>`).join('');
    $$('button', el).forEach((b) => (b.onclick = () => { SFX.click(); onPick(+b.dataset.n); }));
  }
  renders.free = () => {
    const d = D();
    freeLevel = freeLevel || d.level;
    levelSeg($('#free-level'), freeLevel, (n) => { freeLevel = n; renders.free(); });
    const due = S.dueWords(99).length;
    const known = Object.values(d.words).filter((w) => w.box >= 2).length;
    const tiles = [
      { k: 'words', e: '🧠', t: '단어 학습', s: `Level ${freeLevel} 단어 ${HF.WORDS[freeLevel].length}개 · 익힌 단어 ${known}개`, c: 't-green' },
      { k: 'sight', e: '👀', t: '사이트워드', s: `Level ${freeLevel} · ${HF.SIGHT[freeLevel - 1].words.length}개 · 보자마자 읽는 단어`, c: 't-red' },
      { k: 'reading', e: '📖', t: '원서 따라 읽기', s: `Level ${freeLevel} 그림책 ${HF.READERS.filter((r) => r.level === freeLevel).length}권 · 발음 점수`, c: 't-orange' },
      { k: 'ai', e: '🤖', t: 'AI 맞춤 수업', s: SP.AI.chatReady ? '내 약점과 관심사로 수업을 만들어요' : 'AI 키가 필요해요', c: 't-purple' },
      { k: 'review', e: '🔁', t: '복습', s: due ? `오늘 복습할 단어 ${due}개` : '틀렸던 단어를 다시 연습해요', c: 't-teal' },
      { k: 'show', e: '📸', t: '보여 주기 놀이', s: '물건을 카메라에 보여 주면 선생님이 알아봐요 (AI 키 없이도 OK)', c: 't-yellow' },
      { k: 'song', e: '🎵', t: '노래방', s: '신나는 영어 동요 따라 부르기', c: 't-pink' }
    ];
    $('#free-grid').innerHTML = tiles.map((x) => `<button class="mtile big ${x.c} pop-in" data-k="${x.k}"><span>${x.e}</span><b>${x.t}</b><small>${x.s}</small></button>`).join('');
    $$('#free-grid .mtile').forEach((b) => (b.onclick = () => {
      SFX.click();
      const k = b.dataset.k;
      if (k === 'review') return APP.startReview();
      if (k === 'ai') return APP.openAiLessons();
      if (k === 'show') return APP.startShow(freeLevel);
      APP.openList(k, freeLevel);
    }));
  };

  // ================= 목록 (프리토킹 주제 / 원서 / 단어 / 노래 / AI 수업) =================
  let listKind = 'words', listLevel = null;
  APP.openList = (kind, level) => { if (kind === 'talk') kind = 'words'; listKind = kind; listLevel = level || listLevel || D().level; APP.go('list'); };
  renders.list = () => {
    const d = D();
    const seg = $('#list-level');
    seg.style.display = listKind === 'ai' || listKind === 'song' ? 'none' : '';
    levelSeg(seg, listLevel, (n) => { listLevel = n; renders.list(); });
    const box = $('#list-items');
    if (listKind === 'talk') {
      $('#list-title').textContent = '💬 프리토킹 주제';
      box.innerHTML = HF.TOPICS.filter((t) => t.level === listLevel).map((t) => `<button class="li-card pop-in" data-id="${t.id}"><span class="li-ico">${t.emoji}</span><b>${esc(t.title)}</b><small>${esc(t.opener)}</small></button>`).join('') +
        `<div class="li-note">${SP.AI.chatReady ? '🤖 AI 선생님이 아이 말에 맞춰 실시간으로 대답해요. 마이크로 말하거나, 문장을 누르거나, 글로 써도 돼요.' : '💡 관리자 메뉴 → AI 설정에서 API 키를 넣으면 정해진 대화가 아닌 진짜 자유 대화를 할 수 있어요.'}</div>`;
      $$('.li-card', box).forEach((b) => (b.onclick = () => { SFX.click(); startTalk(HF.TOPICS.find((t) => t.id === b.dataset.id)); }));
    } else if (listKind === 'reading') {
      $('#list-title').textContent = '📖 원서 따라 읽기';
      const books = HF.READERS.filter((r) => r.level === listLevel);
      const rm = d.settings.readMode || 'follow';
      box.innerHTML = `<div class="read-mode"><b>읽기 방법</b><div class="seg" id="read-mode"><button data-v="follow" class="${rm === 'follow' ? 'on' : ''}">🎤 따라 읽기</button><button data-v="listen" class="${rm === 'listen' ? 'on' : ''}">🎧 쭉 읽어주기</button><button data-v="self" class="${rm === 'self' ? 'on' : ''}">📚 스스로 읽기</button></div><small>${rm === 'listen' ? '선생님이 끝까지 읽어 줘요. 모르는 단어는 눌러서 다시 들어요.' : rm === 'self' ? '혼자 읽다가 모르는 단어만 눌러서 들어요. 원하면 🎤로 확인받아요.' : '선생님이 한 쪽씩 읽으면 따라 읽어요.'}</small><span class="read-count">읽은 책 ${books.filter((b) => d.reads[b.id]).length} / ${books.length}</span></div>` + books.map((b) => { const r = d.reads[b.id]; return `<button class="li-card book-card pop-in" data-id="${b.id}"><span class="li-ico">${b.emoji}</span><b>${esc(b.title)}</b>${b.genre ? `<span class="genre">${esc(b.genre)}</span>` : ''}<small>${b.pages.length}쪽 · 퀴즈·게임 ${r ? `· 최고 ${Math.round(r.best * 100)}점 ${r.best >= 0.85 ? '🏆' : ''}` : '· 아직 안 읽었어요'}</small></button>`; }).join('') +
        `<div class="li-note">👆 책 속 단어를 누르면 그 단어를, 🔊를 누르면 문장을 다시 읽어 줘요. 다 읽으면 🎲 이야기 퀴즈, 순서 맞추기, 문장 만들기 게임을 해요. ${SP.AI.sttReady && d.settings.sttCheck === 'ai' ? '🎯 AI가 단어마다 발음을 확인해서 초록/빨강으로 알려 줘요.' : ''}</div>`;
      $$('#read-mode button', box).forEach((b) => (b.onclick = () => { SFX.click(); d.settings.readMode = b.dataset.v; S.save(); renders.list(); }));
      $$('.li-card', box).forEach((b) => (b.onclick = () => { SFX.click(); startReading(HF.READERS.find((x) => x.id === b.dataset.id)); }));
    } else if (listKind === 'words') {
      $('#list-title').textContent = '🧠 단어 학습';
      const words = HF.WORDS[listLevel];
      const st = (w) => { const x = d.words[w.w.toLowerCase()]; return !x ? 'new' : x.box >= 2 ? 'known' : 'learning'; };
      const nNew = words.filter((w) => st(w) === 'new').length;
      const aiWords = Object.values(d.words).filter((w) => w.src === 'ai');
      box.innerHTML = `<div class="word-actions">
          <button class="big-btn mid" id="w-new"><span class="bb-ico">✨</span><b>새 단어 배우기 (${Math.min(8, nNew) || 8}개)</b></button>
          <button class="big-btn mid levels" id="w-all"><span class="bb-ico">🔀</span><b>섞어서 연습</b></button>
          <button class="big-btn mid speed" id="w-speed"><span class="bb-ico">⚡</span><b>스피드 모드 (${Math.min(12, words.length)}개)${(d.speedBest || {})['words-' + listLevel] ? `<small class="spd-best">🏆 ${d.speedBest['words-' + listLevel].right}/${d.speedBest['words-' + listLevel].total} · ${d.speedBest['words-' + listLevel].sec}초</small>` : ''}</b></button>
          ${aiWords.length ? `<button class="big-btn mid alt" id="w-ai"><span class="bb-ico">🤖</span><b>대화에서 배운 단어 (${aiWords.length})</b></button>` : ''}
        </div>
        <div class="word-legend"><span class="wl new">처음</span><span class="wl learning">배우는 중</span><span class="wl known">익혔어요</span></div>
        <div class="word-grid">${words.map((w) => `<div class="wcard ${st(w)}"><span>${w.e}</span><b>${esc(w.w)}</b><small>${esc(w.ko)}</small></div>`).join('')}</div>`;
      $('#w-new').onclick = () => { const pick = words.filter((w) => st(w) === 'new').slice(0, 8); startWords(pick.length >= 3 ? pick : shuffle(words).slice(0, 8), listLevel); };
      $('#w-all').onclick = () => startWords(shuffle(words).slice(0, 8), listLevel);
      $('#w-speed').onclick = () => { SFX.click(); startSpeed('words', listLevel, shuffle(words.slice()).slice(0, 12).map((w) => ({ w: w.w, e: w.e, ko: w.ko, say: w.say }))); };
      if ($('#w-ai')) $('#w-ai').onclick = () => startWords(shuffle(aiWords).slice(0, 8), listLevel);
    } else if (listKind === 'sight') {
      const L = HF.SIGHT[listLevel - 1];
      $('#list-title').textContent = '👀 사이트워드 · Level ' + L.level;
      const st = (x) => { const w = d.words[x.w.toLowerCase()]; return !w ? 'new' : w.box >= 2 ? 'known' : 'learning'; };
      const nNew = L.words.filter((x) => st(x) === 'new').length;
      const nKnown = L.words.filter((x) => st(x) === 'known').length;
      box.innerHTML = `<div class="word-actions sight-actions">
          <button class="big-btn mid" id="sw-new"><span class="bb-ico">✨</span><b>${nNew ? `새 사이트워드 배우기 (${Math.min(4, nNew)}개)` : '다시 배우기 (4개)'}</b></button>
          <button class="big-btn mid levels" id="sw-quiz"><span class="bb-ico">👀</span><b>보자마자 읽기 (6개)</b></button>
          <button class="big-btn mid speed" id="sw-speed"><span class="bb-ico">⚡</span><b>스피드 모드 (${L.words.length}개)${(d.speedBest || {})['sight-' + listLevel] ? `<small class="spd-best">🏆 ${d.speedBest['sight-' + listLevel].right}/${d.speedBest['sight-' + listLevel].total} · ${d.speedBest['sight-' + listLevel].sec}초</small>` : ''}</b></button>
        </div>
        <div class="word-legend"><span class="wl new">처음</span><span class="wl learning">배우는 중</span><span class="wl known">익혔어요</span><span class="sw-count">익힌 단어 ${nKnown} / ${L.words.length}</span></div>
        <div class="word-grid sight-grid">${L.words.map((x) => `<button class="wcard sw ${st(x)}" data-w="${esc(x.w)}"><b>${esc(x.w)}</b><small>${esc(x.ko)}</small></button>`).join('')}</div>
        <div class="li-note">👀 사이트워드는 그림으로 나타내기 어려운 자주 쓰는 단어(the, is, said…)예요. 소리 내서 풀어 읽기보다 <b>보자마자 읽는 것</b>이 목표예요. 단어를 누르면 선생님이 읽어 줘요.</div>`;
      $$('.sw', box).forEach((b) => (b.onclick = () => { const x = L.words.find((y) => y.w === b.dataset.w); Voice.speak(x.say).then(() => Voice.speak(x.s)); }));
      $('#sw-new').onclick = () => { SFX.click(); const fresh = L.words.filter((x) => st(x) === 'new'); startSight(L, (fresh.length ? fresh : shuffle(L.words.filter((x) => st(x) !== 'known').concat(L.words))).slice(0, 4), true); };
      $('#sw-speed').onclick = () => { SFX.click(); L.words.forEach((x) => S.addWord(x.w, { w: x.w, ko: x.ko, e: '👀', say: x.say, src: 'sight' })); startSpeed('sight', listLevel, shuffle(L.words.slice()).map((x) => ({ w: x.w, ko: x.ko, say: x.say }))); };
      $('#sw-quiz').onclick = () => { SFX.click(); const seen = L.words.filter((x) => st(x) !== 'new'); startSight(L, shuffle(seen.length >= 3 ? seen : L.words).slice(0, 6), false); };
    } else if (listKind === 'song') {
      $('#list-title').textContent = '🎵 노래방';
      box.innerHTML = Object.entries(window.HF_SONGS).map(([k, s]) => `<button class="li-card pop-in" data-id="${k}"><span class="li-ico">${s.emoji}</span><b>${esc(s.title)}</b><small>가사를 보며 따라 불러요</small></button>`).join('');
      $$('.li-card', box).forEach((b) => (b.onclick = () => {
        SFX.click(); const s = window.HF_SONGS[b.dataset.id];
        APP.runSession({ kind: 'song', title: s.title, emoji: s.emoji, noHello: true, noBye: true, back: 'list', steps: [{ type: 'song', song: b.dataset.id, say: "Let's sing together!", ko: '같이 노래해요!' }] });
      }));
    } else if (listKind === 'ai') {
      renderAiList(box);
    }
  };

  // ================= 프리토킹 =================
  function startTalk(topic) {
    const d = D();
    if (d.settings.vision && d.settings.camera && window.HFVision) window.HFVision.load();
    APP.runSession({
      kind: 'talk', title: '프리토킹 · ' + topic.title, emoji: topic.emoji, noHello: true, noBye: true, back: 'list', level: topic.level,
      steps: [{ type: 'freetalk', topic, maxTurns: 12, ctx: { level: topic.level, teacher: d.settings.teacher, name: S.user().name } }]
    });
  }

  // ================= 원서 읽기 =================
  // 이야기가 끝나면: 이야기 퀴즈 → 순서 맞추기 → (3단계부터) 문장 만들기
  function storyGames(book) {
    const L = book.level || 1, pages = book.pages;
    const steps = [{ type: 'say', say: HF.PHRASES.storyGame[0], ko: '잘 읽었어요! 이제 이야기 퀴즈와 게임을 해요!', show: { emoji: '🎲' } }];
    (book.quiz || []).forEach((q) => steps.push({
      type: 'choose', say: q.q, ko: '📖 ' + q.ko, answer: q.o[q.a][1],
      options: q.o.map(([e, l]) => ({ id: l, emoji: e, label: l }))
    }));
    // 순서 맞추기: 그림이 서로 다른 쪽을 고르게 골라요
    const n = Math.min(L <= 2 ? 3 : 4, pages.length);
    const idx = [];
    for (let k = 0; k < n; k++) idx.push(Math.round((k * (pages.length - 1)) / (n - 1)));
    const pick = [...new Set(idx)].map((i) => pages[i]);
    if (pick.length >= 3 && new Set(pick.map((p) => p.emoji)).size === pick.length) {
      steps.push({ type: 'order', items: pick.map((p) => ({ emoji: p.emoji, text: p.text })), showText: L >= 5 });
    }
    // 문장 만들기: 3~7 단어짜리 쪽 하나
    if (L >= 3) {
      const cand = pages.filter((p) => { const n = p.text.replace(/[.!?,]/g, '').split(/\s+/).length; return n >= 3 && n <= (L >= 7 ? 8 : 6) && !/[,']/.test(p.text); });
      const p = cand[Math.floor(Math.random() * cand.length)];
      if (p) steps.push({ type: 'build', sentence: p.text, ko: p.ko, emoji: p.emoji });
    }
    return steps;
  }
  APP.storyGames = storyGames;

  function startReading(book) {
    APP.runSession({
      kind: 'reading', ref: book.id, title: book.title, emoji: book.emoji, noHello: true, back: 'list', level: book.level,
      steps: [{ type: 'readalong', title: book.title, pages: book.pages }].concat(storyGames(book)),
      next: (() => { const same = HF.READERS.filter((r) => r.level === book.level); const i = same.indexOf(book); return same[i + 1] ? () => startReading(same[i + 1]) : null; })()
    });
  }

  // ================= 단어 학습 =================
  function wordSteps(words, opts = {}) {
    const steps = [];
    words.forEach((w) => {
      S.addWord(w.w, w);
      const say = w.say || HF.cap(w.w) + '!';
      if (opts.sentences && opts.sentences[w.w]) {
        const x = opts.sentences[w.w];
        steps.push({ type: 'say', say: x.s, ko: x.ko, show: { emoji: w.e, word: w.w } });
        steps.push({ type: 'repeat', say: x.s, target: x.s, ko: `따라 말해 봐요: ${x.ko}`, show: { emoji: w.e } });
      } else {
        steps.push({ type: 'repeat', say, target: w.w, show: { emoji: w.e, word: w.w }, mean: w.ko, ko: `${w.w} = ${w.ko}` });
      }
    });
    const quiz = shuffle(words).slice(0, Math.min(5, words.length));
    quiz.forEach((w) => {
      const others = shuffle(words.filter((x) => x.w !== w.w)).slice(0, 2);
      if (others.length < 2) return;
      steps.push({
        type: 'choose', sayList: [HF.PHRASES.findWord[0], w.say || HF.cap(w.w) + '!'], say: w.say, caption: '👂 잘 듣고 그림을 골라요', ko: '듣고 맞는 그림을 골라요!',
        answer: w.w, word: w.w, options: [w].concat(others).map((x) => ({ id: x.w, emoji: x.e }))
      });
    });
    return steps;
  }
  // 자주 틀린 문장 → 틀린 곳 보여 주고, 바른 문장 따라 말하기
  function mistakeSteps(list) {
    if (!list.length) return [];
    const steps = [{ type: 'say', say: HF.PHRASES.fixReview[0], ko: '전에 고쳐 본 문장을 다시 연습해요!', show: { emoji: '✏️' } }];
    list.forEach((m) => steps.push({ type: 'repeat', say: m.fixed, target: m.fixed, mistake: true, ko: m.why ? '💡 ' + m.why : '바른 문장으로 말해 봐요', show: { html: `<div class="fix fix2 big"><div class="fix-diff">${SP.diffHTML(m.said, m.fixed)}</div></div>` } }));
    return steps;
  }
  // ================= 사이트워드 =================
  function sightSteps(L, picks, learn) {
    const steps = [];
    const mark = (x) => `<div class="sight-sent pop-in">${esc(x.s).replace(new RegExp(`\\b(${x.w.replace(/'/g, "'")})\\b`, 'i'), '<mark>$1</mark>')}</div>`;
    picks.forEach((x) => { const rec = S.addWord(x.w, { w: x.w, ko: x.ko, e: '👀', say: x.say, src: 'sight' }); if (rec && rec.src === 'sight') rec.say = x.say; });
    if (learn) picks.forEach((x) => {
      const say = x.say;
      steps.push({ type: 'say', say, caption: x.w, ko: `${x.w} = ${x.ko}`, show: { big: x.w, sub: x.ko } });
      steps.push({ type: 'say', say: x.s, ko: x.sko, show: { big: x.w, html: mark(x) } });
      steps.push({ type: 'repeat', say, target: x.w, show: { big: x.w }, ko: `따라 말해요: ${x.w}` });
    });
    shuffle(picks).forEach((x) => {
      const others = shuffle(L.words.filter((y) => y.w !== x.w)).slice(0, 2);
      steps.push({ type: 'choose', sayList: [HF.PHRASES.findWord[0], x.say], caption: '👂 잘 듣고 단어를 찾아요', ko: '들리는 단어를 찾아요!', answer: x.w, word: x.w, options: [x].concat(others).map((y) => ({ id: y.w, big: y.w })) });
    });
    shuffle(picks).forEach((x) => steps.push({ type: 'flash', word: x.w, say: x.say, ko: x.ko }));
    return steps;
  }
  function startSight(L, picks, learn) {
    APP.runSession({
      kind: 'sight', wordCount: picks.length, title: `사이트워드 · Level ${L.level}`, emoji: '👀', noHello: true, back: 'list', level: L.level,
      intro: HF.PHRASES.sightStart[0], introKo: '매일 보는 단어를 보자마자 읽어 봐요!', steps: sightSteps(L, picks, learn)
    });
  }
  APP.startSight = (level, learn = true) => { const L = HF.SIGHT[level - 1]; startSight(L, L.words.slice(0, learn ? 4 : 6), learn); };

  // ⚡ 스피드 모드
  function startSpeed(kind, level, cards) {
    const key = kind + '-' + level, best = (D().speedBest || {})[key];
    APP.runSession({
      kind: 'speed', ref: key, wordCount: cards.length, title: `⚡ ${kind === 'sight' ? '사이트워드' : '단어'} 스피드 · Level ${level}`, emoji: '⚡', noHello: true, back: 'list', level,
      intro: best ? `Your best is ${best.right} in ${best.sec} seconds. Let's go!` : HF.PHRASES.speedStart[0], introKo: best ? `최고 기록: ${best.right}개 · ${best.sec}초` : '빠르게 읽어 봐요!',
      steps: [{ type: 'speed', kind, cards }]
    });
  }
  APP.startSpeed = startSpeed;

  function startWords(words, level) {
    APP.runSession({
      kind: 'words', wordCount: words.length, title: `단어 학습 · Level ${level}`, emoji: '🧠', noHello: true, back: 'list', level,
      intro: HF.PHRASES.wordStart[0], introKo: '보고, 듣고, 따라 말해요!', steps: wordSteps(words)
    });
  }

  // ================= 복습 (간격 반복 + AI 예문) =================
  APP.startReview = async () => {
    const d = D();
    let words = S.dueWords(8);
    if (words.length < 4) words = words.concat(S.weakWords(8).filter((w) => !words.includes(w))).slice(0, 8);
    if (words.length < 4) words = words.concat(Object.values(d.words).sort((a, b) => (b.last || 0) - (a.last || 0)).filter((w) => !words.includes(w))).slice(0, 8);
    const mistakes = S.dueMistakes(3);
    if (words.length < 3 && !mistakes.length) {
      APP.popup('<div class="pop-big">🌱</div><h3>아직 복습할 단어가 없어요</h3><p>수업이나 단어 학습을 하면 틀린 단어와 배운 단어가 여기 모여요. 정해진 날짜에 다시 나와서 오래 기억하게 도와줘요!</p>');
      return;
    }
    let sentences = null;
    if (SP.AI.chatReady && words.length) {
      APP.go('wait'); $('#wait-title').textContent = '선생님이 복습 문장을 만들고 있어요…';
      try {
        const items = await SP.reviewSentences(words.slice(0, 6), { level: d.level, teacher: d.settings.teacher, name: S.user().name });
        sentences = {}; items.forEach((x) => { sentences[x.w] = x; });
      } catch (e) { APP.toast('AI 연결이 안 돼서 기본 복습으로 진행해요.', 3000); }
    }
    APP.runSession({
      kind: 'review', title: '복습 시간', emoji: '🔁', back: 'home', noHello: true,
      intro: HF.PHRASES.review[0], introKo: '배운 것을 다시 연습해요!', steps: mistakeSteps(mistakes).concat(words.length ? wordSteps(words, { sentences }) : [])
    });
  };

  // ================= AI 맞춤 수업 =================
  APP.openAiLessons = () => { listKind = 'ai'; APP.go('list'); };
  const AI_CATS = [
    { k: 'words', e: '📚', t: '단어', s: '주제 단어 6개 + 짝 맞추기' },
    { k: 'sight', e: '👀', t: '사이트워드', s: '이 단계 사이트워드 + 미니 이야기' },
    { k: 'story', e: '📖', t: '스토리', s: '새 이야기책 + 퀴즈·게임' },
    { k: 'game', e: '🎮', t: '영어 게임', s: '짝 맞추기·풍선·다른 것 찾기·O/X' },
    { k: 'phonics', e: '🔤', t: '파닉스', s: '소리 하나 + 소리 합쳐 읽기' },
    { k: 'sentence', e: '🧱', t: '문장 만들기', s: '문장 패턴 + 단어 카드 놀이' },
    { k: 'mix', e: '🎲', t: '골고루 섞어서', s: '약한 단어 중심 종합 수업' }
  ];
  const GENRES = ['아무거나', '모험', '동물', '웃긴 이야기', '판타지', '가족·친구', '과학·지식', '명작 동화 스타일'];
  let aiCat = 'story';
  function renderAiList(box) {
    const d = D();
    $('#list-title').textContent = '🤖 AI 맞춤 수업';
    const cat = AI_CATS.find((c) => c.k === aiCat) || AI_CATS[0];
    box.innerHTML = `<div class="ai-make" style="display:block">
        <b>1. 무엇을 공부할까요?</b>
        <div class="ai-cats">${AI_CATS.map((c) => `<button class="ai-cat ${c.k === aiCat ? 'on' : ''}" data-k="${c.k}"><span class="ac-e">${c.e}</span><b>${c.t}</b><small>${c.s}</small></button>`).join('')}</div>
        <b>2. 주제와 레벨</b>
        <div class="ai-opts">
          <label>주제 / 좋아하는 것 <input id="ai-interest" placeholder="예: 공룡, 축구, 공주, 우주, 바다" value="${esc(d.settings.interests || '')}"></label>
          <label>레벨 <select id="ai-level">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<option ${n === d.level ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          ${aiCat === 'story' ? `<label>이야기 종류 <select id="ai-genre">${GENRES.map((g) => `<option>${g}</option>`).join('')}</select></label>` : ''}
        </div>
        <button class="big-btn" id="ai-go" style="margin-top:12px" ${SP.AI.chatReady ? '' : 'disabled'}><span class="bb-ico">${cat.e}</span><b>${cat.t} 수업 만들기</b></button>
      </div>
      ${SP.AI.chatReady ? '' : '<div class="li-note">💡 관리자 계정 → AI 설정에서 API 키를 넣어 주세요. Groq는 무료예요!</div>'}
      <h3 class="sub-h">내가 받은 AI 수업</h3>
      <div class="card-list">${d.aiLessons.length ? d.aiLessons.slice().reverse().map((L) => { const c = AI_CATS.find((x) => x.k === (L.cat || 'mix')); return `<button class="li-card pop-in" data-id="${L.id}"><span class="li-ico">${L.emoji}</span><b>${esc(L.title)}</b><small>${c ? `<span class="cat-tag">${c.e} ${c.t}</span> ` : ''}${esc(L.titleKo || '')} · Lv.${L.level} ${L.done ? '· ' + '⭐'.repeat(L.stars || 1) : '· 새 수업!'}</small></button>`; }).join('') : '<p class="empty">아직 없어요. 위에서 만들어 보세요!</p>'}</div>`;
    $$('.ai-cat', box).forEach((b) => (b.onclick = () => { SFX.click(); d.settings.interests = $('#ai-interest').value.trim(); aiCat = b.dataset.k; renderAiList(box); }));
    $$('.li-card', box).forEach((b) => (b.onclick = () => { SFX.click(); playAi(d.aiLessons.find((x) => x.id === b.dataset.id)); }));
    $('#ai-go').onclick = async () => {
      SFX.click();
      d.settings.interests = $('#ai-interest').value.trim(); S.save();
      const level = +$('#ai-level').value;
      const genre = $('#ai-genre') && $('#ai-genre').value !== '아무거나' ? $('#ai-genre').value : '';
      const topic = d.settings.interests || ['animals', 'food', 'toys', 'the park', 'the sea', 'dinosaurs'][Math.floor(Math.random() * 6)];
      APP.go('wait'); $('#wait-title').textContent = `선생님이 ${cat.t} 수업을 만들고 있어요…`;
      try {
        const ctx = { cat: aiCat, level, topic, genre, teacher: d.settings.teacher, name: S.user().name, words: S.weakWords(6), interests: d.settings.interests };
        if (aiCat === 'sight') ctx.sight = pickSight(level).map((x) => x.w);
        const raw = await SP.makeCatLesson(ctx);
        const L = raw.steps ? Object.assign(raw, { cat: 'mix' }) : buildAiLesson(raw);
        d.aiLessons.push(L); if (d.aiLessons.length > 30) d.aiLessons.shift(); S.save();
        playAi(L);
      } catch (e) {
        console.error(e);
        APP.go('list');
        const m = String(e.message || '');
        const why = m === 'NO_KEY' ? 'AI 키가 설정되지 않았어요.'
          : /AUTH|401|403/.test(m) ? 'AI 키가 맞지 않아요. 관리자 → AI 설정 → 연결 테스트로 확인해 주세요.'
          : /429|exhausted|quota|rate/i.test(m) ? '무료 사용량을 잠깐 다 썼어요. 1~2분 뒤에 다시 눌러 주세요.'
          : /abort|timed? ?out|연결 실패|fetch/i.test(m) ? 'AI가 너무 오래 걸리거나 인터넷 연결이 불안정해요. 잠시 후 다시 눌러 주세요.'
          : /이해하지 못|JSON|빈 답|짧아요/.test(m) ? 'AI가 수업을 이상하게 만들었어요. 한 번 더 눌러 주세요.' : m;
        APP.popup(`<div class="pop-big">😥</div><h3>수업을 만들지 못했어요</h3><p>${esc(why)}</p><p style="font-size:11px;color:#aaa">${esc(m.slice(0, 160))}</p>`);
      }
    };
  }
  function pickSight(level) {
    const d = D(), L = HF.SIGHT[level - 1];
    const st = (x) => { const w = d.words[x.w.toLowerCase()]; return !w ? 0 : w.box >= 2 ? 2 : 1; };
    return shuffle(L.words.slice()).sort((a, b) => st(a) - st(b)).slice(0, 4);
  }
  const YNO = [{ id: 'Yes', emoji: '⭕', label: 'Yes' }, { id: 'No', emoji: '❌', label: 'No' }];
  function buildAiLesson(r) {
    const lv = r.level;
    let steps = [], intro = r.intro, introKo = r.introKo;
    const matchStep = (ws) => (ws.length >= 3 ? [{ type: 'match', pairs: shuffle(ws.slice()).slice(0, 4).map((w) => ({ w: w.w, e: w.e, say: HF.cap(w.w) + '!' })) }] : []);
    switch (r.cat) {
      case 'words': {
        const sentences = {}; r.words.forEach((w) => { if (w.s) sentences[w.w] = { s: w.s, ko: w.sko }; });
        steps = wordSteps(r.words.map((w) => ({ w: w.w, ko: w.ko, e: w.e, src: 'ai' })), { sentences }).concat(matchStep(r.words));
        break;
      }
      case 'sight': {
        const L = HF.SIGHT[lv - 1];
        const picks = pickSightFrom(L, r.sentences);
        steps = sightSteps(L, picks, true);
        if (r.story && r.story.length >= 2) {
          steps.push({ type: 'say', say: HF.PHRASES.readStart[0], ko: '이 단어들이 나오는 짧은 이야기를 읽어요!', show: { emoji: '📖' } });
          steps.push({ type: 'readalong', title: r.title, pages: r.story });
          const b = r.story.find((p) => { const n = p.text.split(/\s+/).length; return n >= 3 && n <= 7 && !/[,']/.test(p.text); });
          if (b) steps.push({ type: 'build', sentence: b.text, ko: b.ko, emoji: b.emoji });
        }
        intro = HF.PHRASES.sightStart[0]; introKo = '매일 보는 단어를 연습해요!';
        break;
      }
      case 'story': {
        const book = { id: 'ai-book', level: lv, title: r.title, emoji: r.emoji, pages: r.pages, quiz: r.quiz };
        steps = [{ type: 'readalong', title: r.title, pages: r.pages }].concat(storyGames(book));
        intro = `I wrote a new story just for you! It is called ${r.title}.`; introKo = '너를 위해 새 이야기를 썼어요!';
        break;
      }
      case 'talk': {
        r.words.forEach((w) => { S.addWord(w.w, { w: w.w, ko: w.ko, e: w.e, src: 'ai' }); steps.push({ type: 'repeat', say: HF.cap(w.w) + '!', target: w.w, show: { emoji: w.e, word: w.w }, mean: w.ko, ko: `${w.w} = ${w.ko}` }); });
        const d = D();
        const topic = { id: 'ai-topic', level: lv, title: r.titleKo || r.title, emoji: r.emoji, opener: r.opener, turns: r.turns.length ? r.turns : [{ say: r.opener, options: [{ text: 'Yes!', ok: true }, { text: 'I like it!', ok: true }], reply: 'Great!' }] };
        steps.push({ type: 'freetalk', topic, maxTurns: 10, ctx: { level: lv, teacher: d.settings.teacher, name: S.user().name } });
        intro = "Let's learn some words first, then we will talk!"; introKo = '먼저 단어를 배우고, 그다음에 이야기해요!';
        break;
      }
      case 'game': {
        const ws = r.words;
        ws.forEach((w) => S.addWord(w.w, { w: w.w, ko: w.ko, e: w.e, src: 'ai' }));
        steps.push({ type: 'say', say: HF.PHRASES.gameStart[0], ko: '영어 게임을 해요!', show: { emoji: '🎮' } });
        steps = steps.concat(matchStep(ws));
        shuffle(ws.slice()).slice(0, 2).forEach((w) => {
          const others = shuffle(ws.filter((x) => x.w !== w.w)).slice(0, 2);
          steps.push({ type: 'choose', sayList: [HF.PHRASES.findWord[0], HF.cap(w.w) + '!'], caption: '👂 잘 듣고 그림을 골라요', ko: '듣고 맞는 그림을 골라요!', answer: w.w, word: w.w, options: [w].concat(others).map((x) => ({ id: x.w, emoji: x.e })) });
        });
        const pool = shuffle(ws.slice()).slice(0, 4).map((w) => w.w);
        steps.push({ type: 'balloon', say: `Pop the ${pool[0]} balloons!`, ko: `${pool[0]} 풍선을 터뜨려요!`, target: pool[0], pool, need: 4 });
        r.odd.forEach((x) => { if (!x.o[x.a]) return; steps.push({ type: 'choose', say: 'Which one is different?', ko: '하나만 다른 것은?', answer: x.o[x.a][1], options: x.o.map(([e, l]) => ({ id: l, emoji: e, label: l })) }); if (x.why) steps.push({ type: 'say', say: x.why, ko: '', show: { emoji: x.o[x.a][0] } }); });
        r.tf.forEach((x) => steps.push({ type: 'choose', say: x.s, ko: '맞으면 Yes, 틀리면 No!', show: { emoji: x.e }, answer: x.a ? 'Yes' : 'No', options: YNO }));
        intro = HF.PHRASES.gameStart[0]; introKo = '영어 게임을 해요!';
        break;
      }
      case 'phonics': {
        steps.push({ type: 'say', say: r.soundSay, ko: `오늘의 소리: ${r.sound}`, show: { big: r.sound } });
        r.words.forEach((w) => {
          S.addWord(w.w, { w: w.w, ko: w.ko, e: w.e, src: 'ai' });
          steps.push({ type: 'blend', parts: w.parts, say: w.say, word: w.w, emoji: w.e, ko: `소리를 합치면? ${w.w} (${w.ko})` });
          steps.push({ type: 'repeat', say: HF.cap(w.w) + '!', target: w.w, show: { emoji: w.e, word: w.w }, mean: w.ko, ko: `"${w.w}" 따라 말해 봐요!` });
        });
        steps = steps.concat(matchStep(r.words));
        intro = "Every letter has a sound! Let's listen!"; introKo = '소리를 듣고 합쳐서 읽어 봐요!';
        break;
      }
      case 'sentence': {
        steps.push({ type: 'say', say: `Today's pattern is: ${r.pattern.replace(/_+/g, 'blank')}`, ko: r.patternKo, show: { word: r.pattern, emoji: '🧱' } });
        r.sentences.forEach((x) => steps.push({ type: 'repeat', say: x.s, target: x.s, show: { emoji: x.e, word: x.s }, ko: x.ko }));
        shuffle(r.sentences.slice()).slice(0, 3).forEach((x) => steps.push({ type: 'build', sentence: x.s, ko: x.ko, emoji: x.e }));
        intro = "Let's make sentences together!"; introKo = '문장을 만들어 봐요!';
        break;
      }
    }
    return {
      id: 'ai-' + Date.now().toString(36), ai: true, cat: r.cat, level: lv, title: r.title, titleKo: r.titleKo, emoji: r.emoji,
      intro: intro || 'I made a special lesson just for you!', introKo: introKo || '너만을 위한 수업을 만들었어요!', steps
    };
  }
  function pickSightFrom(L, sentences) {
    const picks = [];
    (sentences || []).forEach((x) => {
      const base = L.words.find((y) => y.w.toLowerCase() === String(x.w).toLowerCase());
      if (base && !picks.includes(base) && new RegExp(`\\b${base.w}\\b`, 'i').test(x.s)) picks.push(Object.assign({}, base, { s: x.s, sko: x.sko || base.sko }));
    });
    return picks.length ? picks.slice(0, 5) : pickSight(L.level);
  }
  function playAi(L) {
    const talk = L.cat === 'talk';
    APP.runSession({ kind: 'ai', ref: L.id, title: L.title, emoji: L.emoji, intro: L.intro, introKo: L.introKo, steps: L.steps, back: 'list', level: L.level, noBye: talk });
  }

  // ================= 보여 주기 놀이 =================
  APP.startShow = (level) => {
    const d = D();
    level = level || d.level;
    if (!d.settings.camera) { APP.popup('<div class="pop-big">📷</div><h3>카메라가 꺼져 있어요</h3><p>부모님 설정(🔒)에서 카메라를 켜 주세요.</p>'); return; }
    if (!d.settings.vision) { APP.popup('<div class="pop-big">👀</div><h3>“선생님이 카메라로 보기”가 꺼져 있어요</h3><p>부모님 설정(🔒)에서 켜 주세요.</p>'); return; }
    const pool = HF.SHOW.filter((x) => x.level === level);
    const items = shuffle(pool.length >= 3 ? pool : HF.SHOW.filter((x) => x.level <= level)).slice(0, 4);
    if (window.HFVision) window.HFVision.load();
    APP.runSession({
      kind: 'show', title: '보여 주기 놀이', emoji: '📸', noHello: true, back: 'free', level,
      intro: HF.PHRASES.showStart[0], introKo: '물건을 찾아서 카메라에 보여 줘요!',
      steps: items.map((item) => ({ type: 'showme', item, say: item.say }))
    });
  };

  // ================= 레벨 테스트 =================
  APP.startPlacement = () => {
    const score = {};
    APP.runSession({
      kind: 'placement', title: '레벨 테스트', emoji: '📝', noHello: true, noBye: true, back: 'home', level: 4,
      intro: HF.PHRASES.levelTest[0], introKo: '영어 실력을 알아봐요! 몰라도 괜찮아요.',
      steps: HF.PLACEMENT.map((q, i, all) => { const x = Object.assign({}, q, { test: true, n: i + 1, total: all.length, ko: '잘 듣고 골라요' }); delete x.show; return x; }),
      onStep: (st, firstTry) => { if (st.level && firstTry) score[st.level] = (score[st.level] || 0) + 1; },
      onFinish: () => {
        let rec = 1;
        for (let L = 1; L <= LEVELS.length; L++) { if (score[L] >= 1) rec = L + 1; else break; }
        rec = Math.min(LEVELS.length, rec);
        const d = D(); d.level = rec; d.placement = { date: S.today(), score, level: rec }; S.save();
        setTimeout(() => APP.popup(`<div class="pop-big">${LEVELS[rec - 1].emoji}</div><h3>추천 단계: Level ${rec}</h3><p>${LEVELS[rec - 1].name} 단계부터 시작해요! 단계는 언제든 바꿀 수 있어요.</p>`), 900);
      }
    });
  };

  // ================= 설정 (부모님) =================
  renders.settings = () => {
    const d = D(); const s = d.settings;
    const sw = (k) => `<button class="switch ${s[k] ? 'on' : ''}" data-sw="${k}"></button>`;
    $('#settings').innerHTML = `
      <div class="p-card"><h3>⚙️ 수업 설정</h3>
        <div class="p-row"><span>현재 단계</span><select id="s-level">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<option value="${n}" ${n === d.level ? 'selected' : ''}>${lvName(n)} ${LEVELS[n - 1].name}</option>`).join('')}</select></div>
        <div class="p-row speed-row"><span>🐢 원어민 선생님 말 속도<small>원어민 보통 속도를 100%로 봤을 때 · 지금 <b id="spd-now">${Math.round(Voice.setLevel(d.level) * 92)}%</b></small></span>
          <div class="seg" id="s-spmode"><button data-v="auto" class="${s.speechMode !== 'fixed' ? 'on' : ''}">단계에 맞게 자동</button><button data-v="fixed" class="${s.speechMode === 'fixed' ? 'on' : ''}">부모님이 직접 정하기</button></div></div>
        ${s.speechMode === 'fixed'
          ? `<div class="p-row speed-fixed"><input type="range" id="s-spfix" min="50" max="115" step="5" value="${Math.round((+s.speechFixed || 0.8) * 92 / 5) * 5}"><b id="s-spval">${Math.round((+s.speechFixed || 0.8) * 92 / 5) * 5}%</b><button class="btn-soft" id="s-sptest">🔊 들어 보기</button>
             <small class="sp-help">50% 아주 천천히 · 70% 천천히 · 85% 조금 천천히 · 100% 원어민 보통 · 115% 조금 빠르게<br>모든 단계와 모든 활동(수업·원서·단어·프리토킹 음성)에 똑같이 적용돼요</small></div>`
          : `<div class="p-row speed-fixed"><span><small>단계가 올라갈수록 조금씩 빨라져요 (Level 1: ${Math.round(0.7 * (+s.speechMul || 1) * 92)}% → Level 10: ${Math.round(0.97 * (+s.speechMul || 1) * 92)}%)</small></span><select id="s-speed">${[[0.85, '전체적으로 아주 천천히'], [0.92, '전체적으로 더 천천히'], [1, '기본 (추천)'], [1.1, '전체적으로 조금 빠르게']].map(([v, t]) => `<option value="${v}" ${(+s.speechMul || 1) === v ? 'selected' : ''}>${t}</option>`).join('')}</select><button class="btn-soft" id="s-sptest">🔊 들어 보기</button></div>`}
        <div class="p-row"><span>선생님</span><select id="s-teacher">${Object.entries(window.HFTeacher.LOOKS).map(([k, L]) => `<option value="${k}" ${s.teacher === k ? 'selected' : ''}>${L.name} · ${L.from}</option>`).join('')}</select></div>
        <div class="p-row"><span>🎤 따라 말하기 확인 방식<small>정확하게: AI가 무슨 말을 했는지 듣고 맞았는지 확인해요<br>빠르게: 기다림 없이 넘어가지만, 문장 길이만 보고 단어는 확인하지 못해요${SP.AI.cfg && SP.AI.cfg.sttWho === 'gemini' ? '<br><b style="color:#e8590c">💡 지금은 Gemini로 들어서 1~3초 걸려요. 무료 Groq 키를 넣으면 0.5초 안에 확인해요.</b>' : ''}</small></span><select id="s-check">${[['auto', '🎯 정확하게 (추천)'], ['fast', '⚡ 빠르게 (단어 확인 안 함)']].map(([v, t]) => `<option value="${v}" ${((s.sttCheck === 'ai' ? 'auto' : s.sttCheck) || 'auto') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <div class="p-row"><span>🎙️ 마이크 감도<small>멀리서 말해도 알아듣게 하려면 '높게'나 '아주 높게' · 시끄러운 곳이면 '보통'</small></span><select id="s-micsens">${[['normal', '보통'], ['high', '높게 (추천)'], ['max', '아주 높게']].map(([v, t]) => `<option value="${v}" ${(s.micSens || 'high') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <div class="p-row"><span>🎯 발음 판정 기준<small>보통: r/l, b/v, p/f 같은 헷갈리기 쉬운 소리는 봐주고, 핵심 단어를 빼먹으면 다시 해요<br>너그럽게: 처음 시작하는 아이 · 엄격하게: 예전 기준</small></span><select id="s-judge">${[['easy', '너그럽게'], ['normal', '보통 (추천)'], ['strict', '엄격하게']].map(([v, t]) => `<option value="${v}" ${(s.judge || 'normal') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <div class="p-row"><span>🔠 글씨 크기<small>자막·책·문제·버튼 글씨</small></span><select id="s-font">${[['normal', '보통'], ['big', '크게 (추천)'], ['xl', '아주 크게']].map(([v, t]) => `<option value="${v}" ${(s.fontSize || 'big') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <div class="p-row"><span>영어 자막</span>${sw('enSub')}</div>
        <div class="p-row"><span>한국어 자막<small>익숙해지면 꺼 주세요</small></span>${sw('koSub')}</div>
        <div class="p-row"><span>내 얼굴 화면 (카메라)<small>저장·전송하지 않아요</small></span>${sw('camera')}</div>
        <div class="p-row"><span>마이크 (말하기 인식)<small>'정확하게' 확인일 때만 AI 음성인식으로 보내요</small></span>${sw('mic')}</div>
        <div class="p-row"><span>효과음</span>${sw('sfx')}</div>
        <div class="p-row"><span>👀 선생님이 카메라로 보기<small>카메라 화면은 이 기기 안에서만 분석해요 · 사진은 어디에도 보내지 않아요</small></span>${sw('vision')}</div>
        <div class="p-row"><span>🎙️ 버튼 없이 대화하기<small>끄면 마이크 버튼을 눌러서 말해요</small></span>${sw('handsFree')}</div>
      </div>
      <div class="p-card"><h3>⏰ 시간 · 잠금</h3>
        <div class="p-row"><span>하루 학습 시간 제한</span><select id="s-limit">${[0, 10, 15, 20, 30, 45, 60, 90].map((m) => `<option value="${m}" ${+s.limit === m ? 'selected' : ''}>${m ? m + '분' : '제한 없음'}</option>`).join('')}</select></div>
        <div class="p-row"><span>모든 수업 열기</span>${sw('unlockAll')}</div>
        <div class="p-row"><span>레벨 테스트 다시 하기</span><button class="btn-soft" id="s-placement">시작</button></div>
        <div class="p-row"><span>버디 친구 바꾸기</span><button class="btn-soft" data-go="shop">상점으로</button></div>
        <div class="p-row"><span>학습 플랜 · 기록</span><button class="btn-soft" data-go="dash">대시보드</button></div>
      </div>`;
    $$('[data-sw]').forEach((b) => (b.onclick = () => { const k = b.dataset.sw; s[k] = !s[k]; b.classList.toggle('on', s[k]); S.save(); APP.applySettings(); SFX.click(); }));
    $('#s-teacher').onchange = (e) => { s.teacher = e.target.value; s.teacherChosen = true; S.save(); APP.applySettings(); APP.renders.home && 0; };
    $('#s-font').onchange = (e) => { s.fontSize = e.target.value; S.save(); APP.applySettings(); };
    $('#s-micsens').onchange = (e) => { s.micSens = e.target.value; S.save(); APP.applySettings(); };
    $('#s-judge').onchange = (e) => { s.judge = e.target.value; S.save(); APP.applySettings(); };
    $('#s-check').onchange = (e) => { s.sttCheck = e.target.value; s.sttCheckSet = true; S.save(); renders.settings(); };
    $('#s-limit').onchange = (e) => { s.limit = +e.target.value; S.save(); };
    const spTest = () => { Voice.stop(); APP.applySettings(); Voice.speak('Hello! I like apples. Do you like apples too?'); };
    $$('#s-spmode button').forEach((b) => (b.onclick = () => { SFX.click(); s.speechMode = b.dataset.v; if (s.speechMode === 'fixed' && !s.speechFixed) s.speechFixed = Math.round(Voice.setLevel(d.level) * 100) / 100; S.save(); APP.applySettings(); renders.settings(); }));
    if ($('#s-speed')) $('#s-speed').onchange = (e) => { s.speechMul = +e.target.value; S.save(); APP.applySettings(); renders.settings(); spTest(); };
    if ($('#s-spfix')) {
      $('#s-spfix').oninput = (e) => { const v = +e.target.value; $('#s-spval').textContent = v + '%'; $('#spd-now').textContent = v + '%'; };
      $('#s-spfix').onchange = (e) => { s.speechFixed = Math.round((+e.target.value / 92) * 100) / 100; S.save(); spTest(); };
    }
    $('#s-sptest').onclick = spTest;
    $('#s-level').onchange = (e) => { d.level = +e.target.value; S.save(); APP.applySettings(); renders.settings(); };
    $('#s-placement').onclick = () => APP.startPlacement();
  };
})();
