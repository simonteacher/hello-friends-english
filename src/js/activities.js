/* 수업 활동: 말하기, 따라 말하기, 고르기, 따라 그리기, 풍선 터뜨리기, 노래, 소리 합치기, 동화, 대화 */
(function () {
  'use strict';
  const { Voice, SFX, Music, ac } = window.HFAudio;
  const ABORT = new Error('abort');
  const rnd = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const COLORS = { red: '#ff5a5f', blue: '#3d8bff', yellow: '#ffd23f', green: '#3ecf6e', orange: '#ff9f40', purple: '#a66bff', pink: '#ff7eb6' };
  const PASTEL = ['#ff8fab', '#7cc6ff', '#ffd166', '#8ce99a', '#b197fc', '#ffa94d'];

  // ---------------- 보드(공유 화면) 그리기 ----------------
  function sceneHTML(scene, emoji) {
    const pos = { in: 'scene-in', on: 'scene-on', under: 'scene-under' }[scene] || '';
    return `<div class="scene ${pos}"><span class="scene-pet">${emoji || '🐱'}</span><div class="scene-box"><i class="flap l"></i><i class="flap r"></i></div><div class="scene-shadow"></div></div>`;
  }
  function showHTML(show) {
    if (!show) return '';
    let h = '<div class="show pop-in">';
    if (show.scene) h += sceneHTML(show.scene, show.emoji);
    else if (show.emoji) h += `<div class="show-emoji">${show.emoji}</div>`;
    if (show.count) h += `<div class="show-count">${Array.from({ length: show.count.n }, () => `<span>${show.count.emoji}</span>`).join('')}</div>`;
    if (show.big) h += `<div class="show-big ${show.big.length > 4 ? 'long' : ''}">${esc(show.big)}</div>`;
    if (show.sub) h += `<div class="show-sub">${esc(show.sub)}</div>`;
    if (show.html) h += show.html;
    if (show.word) h += `<div class="show-word ${show.word.length > 14 ? 'long' : ''}">${esc(show.word)}</div>`;
    return h + '</div>';
  }

  // ---------------- 수업 컨텍스트 ----------------
  class ClassCtx {
    constructor(ui, opts) {
      this.ui = ui; // {board, teacher, caption(en,ko), pip, onReplay}
      this.opts = opts; // settings
      this.alive = true;
      this.mistakes = 0;
      this.replayFn = null;
      this.mic = null;
      this.hooks = Object.assign({ result() {}, coin() {} }, opts && opts.hooks);
      this.stats = { right: 0, wrong: 0, reads: [] };
    }
    check() { if (!this.alive) throw ABORT; }
    async wait(ms) { await new Promise((r) => setTimeout(r, ms)); this.check(); }
    async say(text, o = {}) {
      this.check();
      const T = this.ui.teacher;
      const shown = o.caption || HF.teacherText(text, Voice.teacher);
      this.ui.caption(o.kid ? `🧒 ${shown}` : shown, o.ko ? HF.teacherText(o.ko, Voice.teacher) : '');
      if (!o.kid && o.anim) T.pose(o.anim, o.animMs || 2200);
      if (o.kid) this.ui.pip.classList.add('speaking');
      await Voice.speak(text, {
        kid: o.kid,
        onLevel: (v) => (o.kid ? null : T.setMouth(v)),
        onProgress: o.onProgress
      });
      this.ui.pip.classList.remove('speaking');
      T.setMouth(0);
      this.check();
    }
    async praise(coin = 1) {
      SFX.correct();
      this.ui.teacher.pose('cheer', 1600);
      this.ui.buddy && this.ui.buddy.cheer();
      this.ui.burst && this.ui.burst();
      if (coin) this.hooks.coin(coin);
      await this.say(rnd(HF.PHRASES.praise));
    }
    setBoard(html) { this.ui.board.innerHTML = html; }
    destroy() {
      this.alive = false; Voice.stop();
      if (this._song) this._song.stop();
      if (this._rejectWait) this._rejectWait();
      if (this._abortListen) this._abortListen();
      if (this._rt) { try { this._rt.close(); } catch (e) {} this._rt = null; }
    }

    // 마이크로 아이 목소리 듣기 (+ AI 음성인식)
    async listen(maxMs = 5500, opt = {}) {
      const S = window.HFSpeech;
      const meter = this.ui.board.querySelector('.mic-meter i');
      const btn = this.ui.board.querySelector('.said-btn');
      const label = this.ui.board.querySelector('.mic-label');
      this.ui.pip.classList.add('listening');
      const stopRef = {}, cancelRef = {};
      this._abortListen = () => { cancelRef.cancel && cancelRef.cancel(); this._noMicDone && this._noMicDone('abort'); };
      let cap;
      if (!this.mic) {
        cap = await new Promise((res) => {
          this._noMicDone = (r) => res({ heard: false, wav: null, reason: r });
          if (btn) btn.onclick = () => { SFX.click(); res({ heard: false, wav: null, reason: 'button' }); };
          setTimeout(() => res({ heard: false, wav: null, reason: 'timeout' }), maxMs + 2500);
        });
      } else {
        if (btn) btn.onclick = () => { SFX.click(); stopRef.stop && stopRef.stop(); };
        cap = await S.capture(this.mic, {
          maxMs, stopRef, cancelRef, minVoiceMs: opt.short ? 120 : 260, silenceMs: opt.short ? 700 : 900,
          onLevel: (v, heard) => { if (meter) { meter.style.width = Math.round(v * 100) + '%'; meter.parentElement.classList.toggle('ok', heard); } }
        });
      }
      this.ui.pip.classList.remove('listening');
      this.check();
      let text = null;
      // 자동(기본)·정확하게: AI 음성인식으로 무슨 말을 했는지 확인 · 빠르게: 목소리 길이만 확인
      const mode = this.opts.sttCheck || 'auto';
      const useAI = S.AI.sttReady && (opt.ai || mode !== 'fast');
      const nWords = opt.hint ? String(opt.hint).trim().split(/\s+/).length : 0;
      if (cap.heard && !(cap.wav && useAI) && nWords) {
        // 음성인식 없이: 문장 길이만큼 말했는지 확인 (짧은 소리 한 번으로는 통과 안 돼요)
        const need = Math.max(opt.short ? 100 : 250, nWords * 330 * 0.4);
        if ((cap.voicedMs || 0) < need) return { r: 'short', text: null };
      }
      if (cap.heard && cap.wav && useAI) {
        if (label) label.textContent = '듣고 있어요…';
        this.ui.teacher.pose('think');
        // 한두 단어일 때만 '이 단어 연습 중'이라고 알려 줘요 (문장은 알려 주면 틀려도 맞게 적을 수 있어서)
        text = await S.transcribe(cap.wav, nWords && nWords <= 2 ? opt.hint : '');
        // 음성인식이 아무것도 못 적으면 '틀림'이 아니라 '알아듣지 못함'
        if (text !== null && !String(text).replace(/[^a-z0-9]/gi, '')) text = null;
        this.ui.teacher.pose('idle');
        this.check();
      }
      // 마이크가 있는데 아무 말 없이 '말했어요'만 누르면 칭찬하지 않아요 (마이크가 없을 때만 통과)
      if (!cap.heard && cap.reason === 'button' && this.mic) return { r: 'skip', text: null };
      return { r: cap.heard ? 'heard' : cap.reason, text };
    }
  }

  const MIC_UI = `<div class="mic-zone pop-in"><div class="mic-icon">🎤</div><div class="mic-label">따라 말해요!</div><div class="mic-meter"><i></i></div><button class="said-btn">말했어요 👍</button></div>`;
  function heardHTML(cmp, text) {
    return `<div class="heard pop-in"><div class="heard-words">${cmp.words.map((x) => `<span class="${x.ok ? 'ok' : 'miss'}">${esc(x.w)}</span>`).join(' ')}</div>
      <div class="heard-text">🎧 들린 말: “${esc(text || '…')}”</div><div class="heard-score">${'⭐'.repeat(Math.max(1, Math.round(cmp.score * 3)))}</div></div>`;
  }

  // ---------------- 활동별 실행 ----------------
  const A = {};

  A.say = async (C, st) => {
    C.setBoard(showHTML(st.show));
    C.replayFn = () => C.say(st.say, { ko: st.ko });
    await C.say(st.say, { ko: st.ko, anim: st.anim || 'nod', caption: st.caption });
    await C.wait(350);
  };

  A.repeat = async (C, st) => {
    const show = st.show || { big: st.target };
    C.setBoard(showHTML(show) + `<div class="mic-slot"></div>`);
    C.replayFn = () => C.say(st.say, { ko: st.ko });
    await C.say(st.say, { ko: st.ko, anim: 'nod', caption: st.target });
    const slot = () => C.ui.board.querySelector('.mic-slot');
    const isLetter = /^[A-Za-z]$/.test(st.target.trim());
    for (let attempt = 0; attempt < 2; attempt++) {
      await C.say(rnd(HF.PHRASES.yourTurn), { ko: st.ko, caption: `🎤 ${st.target}` });
      C.ui.teacher.pose('listen');
      slot().innerHTML = MIC_UI;
      SFX.listenStart();
      const r = await C.listen(st.target.length > 14 ? 7500 : 5500, { hint: st.target, short: !/\s/.test(st.target.trim()) });
      C.ui.teacher.pose('idle');
      if (r.text !== null && r.text !== undefined && !isLetter) {
        const cmp = window.HFSpeech.compare(st.target, r.text);
        slot().innerHTML = heardHTML(cmp, r.text);
        if (window.HFSpeech.passed(cmp)) { C.stats.right++; C.hooks.result(st.target, true); await C.praise(cmp.score === 1 ? 2 : 1); return; }
        if (attempt === 0) { SFX.wrong(); await C.say(HF.PHRASES.almost[0], { anim: 'nod' }); await C.say(st.say, { caption: st.target, ko: st.ko }); continue; }
        C.hooks.result(st.target, false);
        await C.say(rnd(HF.PHRASES.goodTry), { anim: 'nod' });
        return;
      }
      if (r.r === 'heard' || r.r === 'button') {
        slot().innerHTML = '<div class="mic-zone done pop-in">⭐ 잘했어요! ⭐</div>';
        C.stats.right++; C.hooks.result(st.target, true);
        await C.praise();
        return;
      }
      if (r.r === 'short') {
        slot().innerHTML = '<div class="mic-zone pop-in">🙂 끝까지 다 말해 봐요!</div>';
        SFX.wrong();
        if (attempt === 0) { await C.say(HF.PHRASES.sayAll[0], { anim: 'nod', ko: '처음부터 끝까지 다 말해 봐요!' }); await C.say(st.say, { caption: st.target, ko: st.ko }); continue; }
        C.hooks.result(st.target, false);
        break;
      }
      slot().innerHTML = '';
      if (attempt === 0) {
        await C.say(rnd(HF.PHRASES.together), { anim: 'nod' });
        await C.say(st.say, { caption: st.target, ko: st.ko });
      }
    }
    await C.say(rnd(HF.PHRASES.goodTry), { anim: 'nod' });
  };

  A.choose = async (C, st) => {
    if (st.test) return chooseTest(C, st);
    const opts = HF.shuffle(st.options.slice());
    const card = (o) => `<button class="opt pop-in" data-id="${esc(o.id)}">${o.scene ? sceneHTML(o.scene, o.emoji) : o.emoji ? `<span class="opt-emoji">${o.emoji}</span>` : ''}${o.big ? `<span class="opt-big ${o.big.length > 3 ? 'mid' : ''}">${esc(o.big)}</span>` : ''}${o.label ? `<span class="opt-label">${esc(o.label)}</span>` : ''}</button>`;
    const head = st.prompt === 'listen' ? '<div class="listen-icon">👂 잘 듣고 골라요!</div>' : '';
    C.setBoard(`${head}${st.show ? showHTML(Object.assign({}, st.show, { small: true })).replace('class="show', 'class="show small') : ''}<div class="opts n${opts.length}">${opts.map(card).join('')}</div>`);
    const ask = async () => {
      if (st.sayList) { for (const line of st.sayList) await C.say(line, { ko: st.ko, caption: st.caption || '👂 ...' }); return; }
      await C.say(st.say, { ko: st.ko, caption: st.prompt === 'listen' ? '👂 ...' : st.caption });
    };
    C.replayFn = ask;
    const buttons = [...C.ui.board.querySelectorAll('.opt')];
    buttons.forEach((b) => (b.disabled = true));
    await ask();
    buttons.forEach((b) => (b.disabled = false));
    await new Promise((resolve, reject) => {
      let busy = false, missed = false;
      buttons.forEach((b) => {
        b.onclick = async () => {
          if (busy || !C.alive) return;
          busy = true;
          try {
            if (b.dataset.id === String(st.answer)) {
              b.classList.add('correct');
              buttons.forEach((x) => x !== b && x.classList.add('fade'));
              if (st.prompt === 'listen') C.ui.caption(st.say, st.ko);
              C.hooks.result(st.word || st.answer, !missed);
              if (!missed) C.stats.right++;
              await C.praise(missed ? 0 : 1);
              resolve();
            } else {
              C.mistakes++; missed = true; C.stats.wrong++;
              C.ui.buddy && C.ui.buddy.sad();
              SFX.wrong();
              b.classList.add('wrong'); b.disabled = true;
              C.ui.teacher.pose('think', 1200);
              await C.say(rnd(HF.PHRASES.tryAgain));
              busy = false;
            }
          } catch (e) { reject(e); }
        };
      });
      C._rejectWait = () => reject(ABORT);
    });
    await C.wait(300);
  };

  const emoSize = (e) => { const n = window.Intl && Intl.Segmenter ? [...new Intl.Segmenter().segment(e)].length : [...e].length; return n >= 3 ? 'multi' : n === 2 ? 'two' : ''; };
  // ---------------- ⚡ 스피드 모드: 번개 카드 → 번개 퀴즈 ----------------
  // 카드가 나오면 아이가 먼저 읽고 → 선생님이 읽어 주고 → 바로 다음 카드
  const SPEED_GAP = { slow: 2600, mid: 1700, fast: 1000 };
  A.speed = async (C, st) => {
    const cards = st.cards, sight = st.kind === 'sight';
    let pace = C.opts.speedPace || 'mid', paused = false, skip = false;
    const sayW = (c) => Voice.speak(c.say || HF.cap(c.w) + '!', { onLevel: (v) => C.ui.teacher.setMouth(v) }).then(() => C.ui.teacher.setMouth(0)).catch(() => {});
    const head = (i, title) => `<div class="spd-head"><b>${title}</b><div class="seg spd-pace">${[['slow', '🐢'], ['mid', '🐇'], ['fast', '⚡']].map(([k, e]) => `<button data-k="${k}" class="${pace === k ? 'on' : ''}">${e}</button>`).join('')}</div><span class="spd-n">${i} / ${cards.length}</span></div>
      <div class="spd-bar"><i style="width:${(i / cards.length) * 100}%"></i></div>`;
    const wirePace = () => C.ui.board.querySelectorAll('.spd-pace button').forEach((b) => (b.onclick = () => {
      pace = b.dataset.k; SFX.click(); C.ui.board.querySelectorAll('.spd-pace button').forEach((x) => x.classList.toggle('on', x === b));
      const d = window.HFStore && window.HFStore.data(); if (d) { d.settings.speedPace = pace; window.HFStore.save(); }
    }));
    await C.say(HF.PHRASES.speedStart[0], { ko: '번개처럼 빠르게! 카드가 나오면 먼저 읽어 봐요!', anim: 'cheer' });
    // 1단계: 번개 카드
    for (let i = 0; i < cards.length; i++) {
      C.check();
      const c = cards[i];
      C.setBoard(`${head(i + 1, '⚡ 번개 카드')}
        <button class="spd-card pop-in ${sight ? 'sight' : ''}">${!sight && c.e ? `<span class="spd-e">${c.e}</span>` : ''}<span class="spd-w ${c.w.length > 7 ? 'long' : ''}">${esc(c.w)}</span><small class="spd-ko">${esc(c.ko || '')}</small></button>
        <div class="spd-ctl"><button class="btn-soft spd-pause">⏸ 멈춤</button><button class="btn-soft spd-next">다음 ⏭</button></div>`);
      wirePace();
      C.ui.caption('👀 ' + c.w, '');
      const card = C.ui.board.querySelector('.spd-card');
      card.onclick = () => { card.classList.add('flip'); sayW(c); };
      C.ui.board.querySelector('.spd-next').onclick = () => { skip = true; };
      const pBtn = C.ui.board.querySelector('.spd-pause');
      pBtn.onclick = () => { paused = !paused; pBtn.textContent = paused ? '▶ 계속' : '⏸ 멈춤'; };
      skip = false;
      // 아이가 읽을 시간 (멈춤 중이면 기다려요)
      const t0 = Date.now();
      while (!skip && (paused || Date.now() - t0 < SPEED_GAP[pace])) { await C.wait(100); }
      card.classList.add('flip');
      await sayW(c);
      C.hooks.seen && C.hooks.seen(c.w);
      await C.wait(skip ? 100 : 350);
    }
    // 2단계: 번개 퀴즈 (시간 재기)
    const qs = HF.shuffle(cards.slice()).slice(0, Math.min(8, cards.length));
    await C.say(HF.PHRASES.speedQuiz[0], { ko: '번개 퀴즈! 빨리 맞혀 봐요!', anim: 'nod' });
    let right = 0; const start = Date.now();
    for (let i = 0; i < qs.length; i++) {
      C.check();
      const q = qs[i];
      const others = HF.shuffle(cards.filter((x) => x.w !== q.w)).slice(0, 2);
      const opts = HF.shuffle([q].concat(others));
      C.setBoard(`${head(i + 1, '⚡ 번개 퀴즈').replace(`/ ${cards.length}`, `/ ${qs.length}`).replace(/width:[\d.]+%/, `width:${((i + 1) / qs.length) * 100}%`)}
        <div class="spd-q">${sight ? '👂 들리는 단어를 눌러요!' : `<span class="spd-w">${esc(q.w)}</span> <small>그림을 골라요</small>`}</div>
        <div class="spd-opts">${opts.map((o) => `<button class="spd-opt pop-in" data-w="${esc(o.w)}">${sight ? `<span class="spd-ow">${esc(o.w)}</span>` : `<span class="spd-oe">${o.e}</span>`}</button>`).join('')}</div>
        <div class="spd-timer">⏱ <b>0.0</b>초</div>`);
      wirePace();
      const tm = C.ui.board.querySelector('.spd-timer b');
      const tick = setInterval(() => { if (tm.isConnected) tm.textContent = ((Date.now() - start) / 1000).toFixed(1); }, 100);
      if (sight) sayW(q); else C.ui.caption(q.w, '');
      C.replayFn = () => sayW(q);
      let ok;
      try { ok = await new Promise((resolve, reject) => {
        C.ui.board.querySelectorAll('.spd-opt').forEach((b) => (b.onclick = () => {
          const good = b.dataset.w === q.w;
          C.ui.board.querySelectorAll('.spd-opt').forEach((x) => { x.disabled = true; if (x.dataset.w === q.w) x.classList.add('good'); });
          if (!good) b.classList.add('bad');
          resolve(good);
        }));
        C._rejectWait = () => reject(ABORT);
      }); } finally { clearInterval(tick); }
      if (ok) { right++; C.stats.right++; SFX.correct(); } else { C.stats.wrong++; SFX.wrong(); }
      C.hooks.result(q.w, ok);
      if (!sight && ok) sayW(q);
      await C.wait(ok ? 450 : 1100);
    }
    const sec = Math.round((Date.now() - start) / 100) / 10;
    C.stats.speed = { right, total: qs.length, sec };
    C.setBoard(`<div class="spd-end pop-in"><div class="spd-big">⚡</div><b>${right} / ${qs.length} 정답</b><span>⏱ ${sec}초</span></div>`);
    SFX.fanfare(); C.ui.teacher.pose('cheer', 1500); C.ui.buddy && C.ui.buddy.cheer();
    await C.say(right === qs.length ? HF.PHRASES.speedPerfect[0] : rnd(HF.PHRASES.goodTry), { anim: 'cheer' });
    await C.wait(400);
  };

  // ---------------- 게임: 이야기 순서 맞추기 ----------------
  A.order = async (C, st) => {
    const items = st.items.map((x, i) => Object.assign({ i }, x));
    let cards = HF.shuffle(items.slice());
    if (cards.every((x, k) => x.i === k)) cards = cards.slice(1).concat(cards[0]);
    C.setBoard(`<div class="game-head pop-in">🧩 ${esc(st.title || '이야기 순서 맞추기')} <small>처음 일어난 일부터 눌러요</small></div>
      <div class="order-slots">${items.map((x, k) => `<div class="oslot" data-k="${k}"><b>${k + 1}</b></div>`).join('')}</div>
      <div class="order-cards">${cards.map((x) => `<button class="ocard pop-in" data-i="${x.i}"><span class="oc-e ${emoSize(x.emoji)}">${x.emoji}</span>${st.showText ? `<small>${esc(x.text)}</small>` : ''}</button>`).join('')}</div>`);
    const say = () => C.say(st.say || HF.PHRASES.orderIt[0], { ko: '이야기 순서대로 그림을 눌러요!', anim: 'nod' });
    C.replayFn = say;
    const btns = [...C.ui.board.querySelectorAll('.ocard')];
    btns.forEach((b) => (b.disabled = true));
    await say();
    btns.forEach((b) => (b.disabled = false));
    let next = 0, miss = 0;
    await new Promise((resolve, reject) => {
      btns.forEach((b) => (b.onclick = async () => {
        if (!C.alive || b.disabled) return;
        const i = +b.dataset.i;
        if (i === next) {
          SFX.correct(); b.disabled = true; b.classList.add('placed');
          const slot = C.ui.board.querySelector(`.oslot[data-k="${next}"]`);
          slot.innerHTML = `<b>${next + 1}</b><span class="oc-e ${emoSize(items[i].emoji)}">${items[i].emoji}</span>`; slot.classList.add('filled');
          next++;
          Voice.speak(items[i].text).catch(() => {});
          if (next === items.length) resolve();
        } else {
          SFX.wrong(); miss++; C.mistakes++;
          b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
          if (miss === 3) { const hint = btns.find((x) => +x.dataset.i === next); hint && hint.classList.add('hint'); }
        }
      }));
      C._rejectWait = () => reject(ABORT);
    });
    await C.wait(1400);
    if (miss <= 1) C.stats.right++;
    await C.praise(miss ? 1 : 2);
  };

  // ---------------- 게임: 단어 카드로 문장 만들기 ----------------
  A.build = async (C, st) => {
    const words = st.sentence.replace(/[.!?,]/g, '').split(/\s+/).filter(Boolean);
    const end = (st.sentence.match(/[.!?]$/) || ['.'])[0];
    let tiles = HF.shuffle(words.map((w, i) => ({ w, i })));
    if (tiles.every((x, k) => x.i === k)) tiles = tiles.reverse();
    C.setBoard(`<div class="game-head pop-in">🧱 문장 만들기 <small>${esc(st.ko || '')}</small></div>
      ${st.emoji ? `<div class="build-pic pop-in">${st.emoji}</div>` : ''}
      <div class="build-line">${words.map((_, k) => `<span class="bslot" data-k="${k}"></span>`).join(' ')}<span class="bend">${end}</span></div>
      <div class="build-tiles">${tiles.map((t) => `<button class="btile pop-in" data-i="${t.i}">${esc(t.w)}</button>`).join('')}</div>`);
    const say = () => C.say(st.sentence, { ko: st.ko, caption: '👂 ...' });
    C.replayFn = say;
    const btns = [...C.ui.board.querySelectorAll('.btile')];
    btns.forEach((b) => (b.disabled = true));
    await C.say(HF.PHRASES.buildIt[0], { ko: '잘 듣고 단어를 순서대로 눌러 문장을 만들어요!', anim: 'nod' });
    await say();
    btns.forEach((b) => (b.disabled = false));
    let next = 0, miss = 0;
    const norm = (w) => w.toLowerCase();
    await new Promise((resolve, reject) => {
      btns.forEach((b) => (b.onclick = () => {
        if (!C.alive || b.disabled) return;
        const w = words[+b.dataset.i];
        if (norm(w) === norm(words[next])) {
          SFX.pop ? SFX.pop() : SFX.correct(); b.disabled = true; b.classList.add('used');
          const slot = C.ui.board.querySelector(`.bslot[data-k="${next}"]`); slot.textContent = words[next]; slot.classList.add('filled');
          next++;
          if (next === words.length) resolve();
        } else {
          SFX.wrong(); miss++; C.mistakes++;
          b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
          if (miss >= 3) { const h = btns.find((x) => !x.disabled && norm(words[+x.dataset.i]) === norm(words[next])); h && h.classList.add('hint'); }
        }
      }));
      C._rejectWait = () => reject(ABORT);
    });
    C.ui.board.querySelector('.build-line').classList.add('done');
    SFX.correct();
    await C.say(st.sentence, { ko: st.ko, caption: st.sentence });
    if (miss <= 1) C.stats.right++;
    await C.praise(miss ? 1 : 2);
  };

  // ---------------- 게임: 단어와 그림 짝 맞추기 ----------------
  A.match = async (C, st) => {
    const pairs = st.pairs.slice(0, 4);
    const left = HF.shuffle(pairs.map((p, i) => ({ i, p })));
    const right = HF.shuffle(pairs.map((p, i) => ({ i, p })));
    C.setBoard(`<div class="game-head pop-in">🃏 짝 맞추기 <small>단어를 누르고 → 맞는 그림을 눌러요</small></div>
      <div class="match-grid"><div class="mcol">${left.map((x) => `<button class="mcard mw pop-in" data-i="${x.i}">${esc(x.p.w)}</button>`).join('')}</div>
      <div class="mcol">${right.map((x) => `<button class="mcard me pop-in" data-i="${x.i}">${x.p.e}</button>`).join('')}</div></div>`);
    const say = () => C.say(HF.PHRASES.matchIt[0], { ko: '단어와 그림을 짝지어요!', anim: 'nod' });
    C.replayFn = say;
    await say();
    let pick = null, done = 0, miss = 0;
    await new Promise((resolve, reject) => {
      C.ui.board.querySelectorAll('.mw').forEach((b) => (b.onclick = () => {
        if (b.disabled) return;
        C.ui.board.querySelectorAll('.mw').forEach((x) => x.classList.remove('sel'));
        b.classList.add('sel'); pick = +b.dataset.i; SFX.click();
        const p = pairs[pick]; Voice.speak(p.say || HF.cap(p.w) + '!').catch(() => {});
      }));
      C.ui.board.querySelectorAll('.me').forEach((b) => (b.onclick = () => {
        if (b.disabled) return;
        if (pick === null) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return; }
        const w = C.ui.board.querySelector(`.mw[data-i="${pick}"]`);
        if (+b.dataset.i === pick) {
          SFX.correct(); [w, b].forEach((x) => { x.disabled = true; x.classList.add('matched'); x.classList.remove('sel'); });
          C.hooks.result(pairs[pick].w, true); pick = null; done++;
          if (done === pairs.length) resolve();
        } else {
          SFX.wrong(); miss++; C.mistakes++; C.hooks.result(pairs[pick].w, false);
          b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
        }
      }));
      C._rejectWait = () => reject(ABORT);
    });
    await C.wait(500);
    if (miss <= 1) C.stats.right++;
    await C.praise(miss ? 1 : 2);
  };

  // 레벨 테스트용: 글자 자막·그림 힌트·다시 고르기·정답 표시 없음
  async function chooseTest(C, st) {
    const opts = HF.shuffle(st.options.slice());
    const card = (o) => `<button class="opt pop-in" data-id="${esc(o.id)}">${o.scene ? sceneHTML(o.scene, o.emoji) : o.emoji ? `<span class="opt-emoji">${o.emoji}</span>` : ''}${o.big ? `<span class="opt-big ${o.big.length > 3 ? 'mid' : ''}">${esc(o.big)}</span>` : ''}${o.label ? `<span class="opt-label">${esc(o.label)}</span>` : ''}</button>`;
    C.setBoard(`<div class="listen-icon">👂 잘 듣고 골라요! <small class="test-n">${st.n ? st.n + ' / ' + st.total : ''}</small></div><div class="opts n${opts.length}">${opts.map(card).join('')}</div>`);
    const ask = () => C.say(st.say, { ko: '잘 듣고 골라요', caption: '👂 ...' });
    C.replayFn = ask;
    const buttons = [...C.ui.board.querySelectorAll('.opt')];
    buttons.forEach((b) => (b.disabled = true));
    await ask();
    buttons.forEach((b) => (b.disabled = false));
    await new Promise((resolve, reject) => {
      buttons.forEach((b) => (b.onclick = () => {
        if (!C.alive) return;
        buttons.forEach((x) => { x.disabled = true; if (x !== b) x.classList.add('fade'); });
        b.classList.add('chosen');
        SFX.click();
        if (b.dataset.id === String(st.answer)) C.stats.right++; else { C.stats.wrong++; C.mistakes++; }
        resolve();
      }));
      C._rejectWait = () => reject(ABORT);
    });
    await C.wait(500);
  }

  // ---------------- 사이트워드: 단어만 보고 먼저 읽기 ----------------
  A.flash = async (C, st) => {
    C.setBoard(`<div class="show pop-in"><div class="show-big sight-big ${st.word.length > 4 ? 'long' : ''}">${esc(st.word)}</div></div><div class="mic-slot"></div>`);
    const slot = () => C.ui.board.querySelector('.mic-slot');
    C.replayFn = () => C.say(HF.PHRASES.readThis[0], { ko: '이 단어를 읽어 볼까요?' });
    await C.say(HF.PHRASES.readThis[0], { ko: '이 단어를 읽어 볼까요?', anim: 'nod', caption: '👀 ?' });
    C.ui.teacher.pose('listen');
    slot().innerHTML = MIC_UI; SFX.listenStart();
    const r = await C.listen(5500, { hint: st.word, short: true });
    C.ui.teacher.pose('idle');
    let ok = r.r === 'heard' || r.r === 'button';
    if (r.text !== null && r.text !== undefined && st.word.length > 1) {
      const cmp = window.HFSpeech.compare(st.word, r.text);
      slot().innerHTML = heardHTML(cmp, r.text); ok = window.HFSpeech.passed(cmp);
    } else slot().innerHTML = ok ? '<div class="mic-zone done pop-in">⭐ 잘 읽었어요! ⭐</div>' : '';
    C.hooks.result(st.word, ok);
    if (ok) { C.stats.right++; await C.praise(1); await C.say(st.say, { caption: st.word, ko: st.ko }); }
    else { C.stats.wrong++; await C.say(rnd(HF.PHRASES.together), { anim: 'nod' }); await C.say(st.say, { caption: st.word, ko: st.ko }); }
    await C.wait(300);
  };

  A.trace = async (C, st) => {
    C.setBoard(`<div class="trace-wrap pop-in"><canvas class="trace-guide" width="420" height="420"></canvas><canvas class="trace-ink" width="420" height="420"></canvas><div class="trace-star">⭐</div></div>
      <div class="trace-btns"><button class="btn-soft clear">🧽 지우기</button><button class="btn-main finish" style="visibility:hidden">✔ 다 그렸어요!</button></div>`);
    const wrap = C.ui.board.querySelector('.trace-wrap');
    const g = wrap.querySelector('.trace-guide').getContext('2d');
    const ink = wrap.querySelector('.trace-ink');
    const k = ink.getContext('2d', { willReadFrequently: true });
    const W = 420;
    // 가이드 글자
    const fontSpec = '800 330px "Baloo 2", "Arial Rounded MT Bold", Arial, sans-serif';
    g.font = fontSpec; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#eef1fb'; g.fillText(st.letter, W / 2, W / 2 + 20);
    g.setLineDash([10, 12]); g.lineWidth = 4; g.strokeStyle = '#9aa7d9'; g.strokeText(st.letter, W / 2, W / 2 + 20);
    // 마스크 (채점용)
    const m = document.createElement('canvas'); m.width = m.height = W;
    const mc = m.getContext('2d'); mc.font = fontSpec; mc.textAlign = 'center'; mc.textBaseline = 'middle'; mc.fillText(st.letter, W / 2, W / 2 + 20);
    const md = mc.getImageData(0, 0, W, W).data;
    const pts = [];
    for (let y = 0; y < W; y += 7) for (let x = 0; x < W; x += 7) if (md[(y * W + x) * 4 + 3] > 128) pts.push((y * W + x) * 4 + 3);
    const coverage = () => { const d = k.getImageData(0, 0, W, W).data; let c = 0; pts.forEach((i) => { if (d[i] > 0) c++; }); return c / pts.length; };

    let drawing = false, hue = Math.random() * 360, lastP = null, finished = false, lastSpark = 0;
    const pos = (e) => { const r = ink.getBoundingClientRect(); return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (W / r.height) }; };
    k.lineCap = 'round'; k.lineJoin = 'round'; k.lineWidth = 38;
    const finishBtn = C.ui.board.querySelector('.finish');
    let resolveDone;
    const done = new Promise((r) => (resolveDone = r));
    const evaluate = () => {
      const cv = coverage();
      if (cv > 0.28) finishBtn.style.visibility = 'visible';
      if (cv > 0.62 && !finished) { finished = true; resolveDone(); }
    };
    ink.onpointerdown = (e) => { drawing = true; lastP = pos(e); ink.setPointerCapture(e.pointerId); };
    ink.onpointermove = (e) => {
      if (!drawing) return;
      const p = pos(e);
      hue = (hue + 2) % 360;
      k.strokeStyle = `hsl(${hue} 85% 62%)`;
      k.beginPath(); k.moveTo(lastP.x, lastP.y); k.lineTo(p.x, p.y); k.stroke();
      lastP = p;
      if (performance.now() - lastSpark > 450) { lastSpark = performance.now(); SFX.click(); }
    };
    ink.onpointerup = ink.onpointerleave = () => { if (drawing) { drawing = false; evaluate(); } };
    C.ui.board.querySelector('.clear').onclick = () => { k.clearRect(0, 0, W, W); finishBtn.style.visibility = 'hidden'; };
    finishBtn.onclick = () => { if (!finished) { finished = true; resolveDone(); } };
    C.replayFn = () => C.say(st.say, { ko: st.ko });
    C.ui.teacher.pose('point', 2400);
    await C.say(st.say, { ko: st.ko });
    await Promise.race([done, new Promise((_, rej) => (C._rejectWait = () => rej(ABORT)))]);
    C.check();
    wrap.classList.add('traced');
    SFX.sparkle();
    await C.say(HF.PHRASES.trace[0], { anim: 'cheer' });
    await C.wait(300);
  };

  A.balloon = async (C, st) => {
    const need = st.need || 4;
    C.setBoard(`<div class="balloon-head pop-in">🎈 <b>${st.colorMode ? `<span class="swatch" style="background:${COLORS[st.target]}"></span> ${esc(st.target)}` : esc(st.target)}</b> 풍선을 터뜨려요! <span class="balloon-count">0 / ${need}</span></div><div class="balloon-sky"></div>`);
    const sky = C.ui.board.querySelector('.balloon-sky');
    const counter = C.ui.board.querySelector('.balloon-count');
    let got = 0, spawnT = 0, ended = false, n = 0;
    let resolveDone;
    const done = new Promise((r) => (resolveDone = r));
    const spawn = () => {
      if (ended || !C.alive) return;
      n++;
      const isT = n % 2 === 1 || Math.random() < 0.3;
      const label = isT ? st.target : rnd(st.pool.filter((p) => p !== st.target));
      const b = document.createElement('button');
      b.className = 'balloon';
      const col = st.colorMode ? COLORS[label] : rnd(PASTEL);
      b.style.setProperty('--c', col);
      b.style.left = 6 + Math.random() * 74 + '%';
      b.style.animationDuration = 6 + Math.random() * 2.5 + 's';
      b.innerHTML = `<span>${st.colorMode ? '' : esc(label)}</span>`;
      b.onpointerdown = async () => {
        if (b.classList.contains('popped')) return;
        if (label === st.target) {
          b.classList.add('popped'); SFX.pop();
          got++; counter.textContent = `${got} / ${need}`;
          setTimeout(() => b.remove(), 400);
          C.hooks.coin(1, true);
          if (got >= need && !ended) { ended = true; resolveDone(); }
        } else {
          SFX.wrong(); C.mistakes += 0.5; b.classList.add('nope'); setTimeout(() => b.classList.remove('nope'), 500);
        }
      };
      b.addEventListener('animationend', () => b.remove());
      sky.appendChild(b);
      spawnT = setTimeout(spawn, 850 + Math.random() * 500);
    };
    C.replayFn = () => C.say(st.say, { ko: st.ko });
    const sayP = C.say(st.say, { ko: st.ko, anim: 'point' });
    spawn();
    await sayP;
    await Promise.race([done, new Promise((_, rej) => (C._rejectWait = () => { clearTimeout(spawnT); rej(ABORT); }))]);
    clearTimeout(spawnT);
    sky.querySelectorAll('.balloon').forEach((b) => b.classList.add('fly'));
    SFX.fanfare();
    C.ui.burst && C.ui.burst();
    await C.say(HF.PHRASES.balloonDone[0], { anim: 'cheer' });
    await C.wait(300);
  };

  A.song = async (C, st) => {
    const song = window.HF_SONGS[st.song];
    const lines = song.lines.map((l, li) => `<div class="lyric-line" data-l="${li}">${l.map((t, ti) => `<span data-t="${ti}">${esc(t[0].replace(/-$/, ''))}</span>${t[0].endsWith('-') ? '' : ' '}`).join('')}</div>`).join('');
    C.setBoard(`<div class="song pop-in"><div class="song-title">${song.emoji} ${esc(song.title)}</div><div class="notes-fly">🎵 🎶 🎵</div><div class="lyrics">${lines}</div><button class="btn-soft song-skip">⏭ 넘어가기</button></div>`);
    const lyricBox = C.ui.board.querySelector('.lyrics');
    await C.say(st.say, { ko: st.ko, anim: 'wave' });
    C.ui.teacher.pose('dance');
    C.ui.caption('🎵 ' + song.title, '가사를 보며 같이 불러요!');
    let prev = null;
    const player = Music.play(song, (li, ti) => {
      const line = lyricBox.querySelector(`[data-l="${li}"]`);
      if (!line) return;
      lyricBox.querySelectorAll('.lyric-line.on').forEach((x) => x !== line && x.classList.remove('on'));
      line.classList.add('on');
      const sp = line.querySelector(`[data-t="${ti}"]`);
      if (prev) prev.classList.remove('hit');
      sp.classList.add('hit', 'sung'); prev = sp;
      lyricBox.scrollTo({ top: line.offsetTop - lyricBox.clientHeight / 2 + line.clientHeight / 2, behavior: 'smooth' });
      C.ui.teacher.setMouth(0.55 + Math.random() * 0.3);
      setTimeout(() => C.ui.teacher.setMouth(0.1), 180);
    });
    C._song = player;
    C.replayFn = null;
    C.ui.board.querySelector('.song-skip').onclick = () => player.stop();
    await Promise.race([player.done, new Promise((_, rej) => (C._rejectWait = () => { player.stop(); rej(ABORT); }))]);
    C._song = null;
    C.ui.teacher.setMouth(0);
    C.ui.teacher.pose('cheer', 1500);
    SFX.fanfare();
    await C.wait(900);
  };

  A.blend = async (C, st) => {
    C.setBoard(`<div class="blend pop-in"><div class="tiles">${st.parts.map((p, i) => `<span class="tile" data-i="${i}">${esc(p)}</span>`).join('')}</div><div class="blend-result"><span class="blend-emoji">${st.emoji}</span><span class="blend-word">${esc(st.word)}</span></div></div>`);
    const tiles = [...C.ui.board.querySelectorAll('.tile')];
    const box = C.ui.board.querySelector('.blend');
    const run = () => C.say(st.say, {
      ko: st.ko, caption: `${st.parts.join(' - ')} → ${st.word}`,
      onProgress: (f) => {
        const n = st.parts.length;
        const idx = Math.floor((f / 0.72) * n);
        tiles.forEach((t, i) => t.classList.toggle('lit', i === idx));
        if (f > 0.74) { box.classList.add('merged'); tiles.forEach((t) => t.classList.remove('lit')); }
      }
    });
    C.replayFn = () => { box.classList.remove('merged'); return run(); };
    C.ui.teacher.pose('point', 2500);
    await run();
    box.classList.add('merged');
    SFX.sparkle();
    await C.wait(700);
  };

  A.story = async (C, st) => {
    await C.say(st.say, { ko: st.ko, anim: 'wave' });
    for (let i = 0; i < st.pages.length; i++) {
      const p = st.pages[i];
      const words = p.text.split(' ');
      C.setBoard(`<div class="book page-in"><div class="book-title">📖 ${esc(st.title)}</div><div class="book-pic">${p.emoji}</div><div class="book-text">${words.map((w) => `<span>${esc(w)}</span>`).join(' ')}</div><div class="book-page">${i + 1} / ${st.pages.length}</div></div>`);
      const spans = [...C.ui.board.querySelectorAll('.book-text span')];
      const lens = words.map((w) => w.length + 2);
      const total = lens.reduce((a, b) => a + b, 0);
      const read = () => C.say(p.text, {
        ko: p.ko,
        onProgress: (f) => {
          let acc = 0;
          const pos = f * total * 1.05;
          spans.forEach((s, j) => { s.classList.toggle('read', acc < pos); acc += lens[j]; });
        }
      });
      C.replayFn = read;
      await read();
      spans.forEach((s) => s.classList.add('read'));
      await C.wait(900);
    }
    C.setBoard(`<div class="book page-in"><div class="book-pic">🎉</div><div class="book-text end">The End</div></div>`);
    SFX.fanfare();
    C.ui.teacher.pose('cheer', 1500);
    await C.wait(1300);
  };

  A.talk = async (C, st) => {
    const opts = HF.shuffle(st.options.slice());
    C.setBoard(`${st.show ? showHTML(st.show).replace('class="show', 'class="show small') : ''}<div class="chat"><div class="bubble teacher-b pop-in">${esc(HF.teacherText(st.say, Voice.teacher))}</div></div><div class="talk-opts">${opts.map((o, i) => `<button class="bubble kid-b pop-in" data-i="${i}">🧒 ${esc(o.text)}</button>`).join('')}</div><div class="talk-hint">내 대답을 골라 눌러요!</div>`);
    const btns = [...C.ui.board.querySelectorAll('.kid-b')];
    btns.forEach((b) => (b.disabled = true));
    C.replayFn = () => C.say(st.say, { ko: st.ko });
    await C.say(st.say, { ko: st.ko, anim: 'nod' });
    btns.forEach((b) => (b.disabled = false));
    await new Promise((resolve, reject) => {
      let busy = false;
      C._rejectWait = () => reject(ABORT);
      btns.forEach((b) => {
        b.onclick = async () => {
          if (busy) return; busy = true;
          const o = opts[+b.dataset.i];
          try {
            if (o.ok) {
              SFX.click();
              b.classList.add('chosen');
              btns.forEach((x) => x !== b && x.classList.add('gone'));
              C.ui.board.querySelector('.talk-hint').textContent = '';
              C.stats.talkTurns = (C.stats.talkTurns || 0) + 1;
              C.hooks.talkTurn && C.hooks.talkTurn();
              await C.say(o.text, { kid: true });
              if (st.reply) {
                C.ui.board.querySelector('.chat').insertAdjacentHTML('beforeend', `<div class="bubble teacher-b pop-in">${esc(st.reply)}</div>`);
                SFX.correct();
                await C.say(st.reply, { anim: 'cheer' });
              } else await C.praise();
              resolve();
            } else {
              C.mistakes++;
              SFX.wrong(); b.classList.add('wrong'); b.disabled = true;
              C.ui.teacher.pose('think', 1200);
              await C.say(rnd(HF.PHRASES.tryAgain));
              busy = false;
            }
          } catch (e) { reject(e); }
        };
      });
    });
    await C.wait(400);
  };


  // ---------------- 원서 따라 읽기 ----------------
  // ---------------- 원서 읽기 ----------------
  // follow: 선생님이 읽고 → 아이가 따라 읽기 · listen: 선생님이 끝까지 쭉 읽어 주기
  // 두 방법 모두 단어를 누르면 그 단어를, 🔊를 누르면 문장을 다시 읽어 줘요
  A.readalong = async (C, st) => {
    const mode = st.mode || C.opts.readMode || 'follow';
    const n = st.pages.length;
    const pageHTML = (p, i) => {
      const words = p.text.split(' ');
      return `<div class="book page-in"><div class="book-title">📖 ${esc(st.title)} ${mode === 'listen' ? '<span class="book-mode">🎧 쭉 읽어주기</span>' : mode === 'self' ? '<span class="book-mode">📚 스스로 읽기</span>' : ''}</div><div class="book-pic">${p.emoji}</div>
        <div class="book-text">${words.map((w, j) => `<span data-j="${j}">${esc(w)}</span>`).join(' ')} <button class="book-say" title="문장 다시 듣기">🔊</button></div>
        ${p.ko ? `<div class="book-ko ${mode === 'self' && !selfKo ? 'hide-ko' : ''}">${esc(p.ko)}</div>` : ''}
        <div class="mic-slot read-slot"></div>
        <div class="book-nav">${mode === 'self'
          ? `<button class="btn-soft bn-prev" ${i === 0 ? 'disabled' : ''}>◀ 이전</button>${p.ko ? `<button class="btn-soft bn-ko">${selfKo ? '🙈 뜻 숨기기' : '🇰🇷 뜻 보기'}</button>` : ''}${C.mic ? '<button class="btn-soft bn-check">🎤 읽고 확인받기</button>' : ''}<button class="btn-soft bn-next">${i === n - 1 ? '다 읽었어요 ✔' : '다음 ▶'}</button>`
          : mode === 'listen'
          ? `<button class="btn-soft bn-prev" ${i === 0 ? 'disabled' : ''}>◀ 이전</button><button class="btn-soft bn-play">⏸ 멈춤</button><button class="btn-soft bn-next">다음 ▶</button>`
          : '<button class="btn-soft page-skip">다음 ▶</button>'}</div>
        <div class="book-page">${i + 1} / ${n}</div>
        <div class="book-tip">${mode === 'self' ? '👆 모르는 단어만 눌러 보세요 · 🔊 문장 전체 듣기' : '👆 모르는 단어를 누르면 다시 읽어 줘요'}</div></div>`;
    };
    let selfKo = false;
    // 한 쪽을 화면에 보여 주고, 읽기·누르기를 연결
    const showPage = (i) => {
      const p = st.pages[i];
      C.setBoard(pageHTML(p, i));
      const spans = [...C.ui.board.querySelectorAll('.book-text span')];
      const words = p.text.split(' ');
      const lens = words.map((w) => w.length + 2); const total = lens.reduce((a, b) => a + b, 0);
      const ctl = { busyMic: false, tapped: false };
      ctl.read = () => C.say(p.text, { ko: p.ko, onProgress: (f) => { let acc = 0; const pos = f * total * 1.05; spans.forEach((s, j) => { s.classList.toggle('read', acc < pos); acc += lens[j]; }); } });
      C.replayFn = ctl.read;
      spans.forEach((sp) => (sp.onclick = async () => {
        if (ctl.busyMic) return;
        const w = sp.textContent.replace(/[^A-Za-z0-9'’-]/g, '');
        if (!w) return;
        ctl.tapped = true; ctl.onTap && ctl.onTap(w);
        Voice.stop();
        spans.forEach((x) => x.classList.remove('tap')); sp.classList.add('tap', 'asked');
        C.ui.caption(w, '');
        await Voice.speak(w, { quick: true, onLevel: (v) => C.ui.teacher.setMouth(v) }).catch(() => {});
        C.ui.teacher.setMouth(0);
        setTimeout(() => sp.classList.remove('tap'), 600);
      }));
      C.ui.board.querySelector('.book-say').onclick = () => { if (ctl.busyMic) return; ctl.tapped = true; ctl.onTap && ctl.onTap(); Voice.stop(); SFX.click(); setTimeout(() => ctl.read().catch(() => {}), 60); };
      return { p, spans, ctl };
    };

    if (mode === 'self') {
      // 📚 스스로 읽기: 선생님은 먼저 읽지 않아요. 아이가 혼자 읽다가 모르는 단어만 눌러서 들어요.
      await C.say(HF.PHRASES.readSelf[0], { ko: '혼자 읽어 봐요. 모르는 단어는 눌러 보세요!', anim: 'wave' });
      const asked = new Map(); const best = new Array(n).fill(null);
      let i = 0;
      while (i < n) {
        C.check();
        const { p, spans, ctl } = showPage(i);
        C.replayFn = null; C.ui.caption('', '');
        ctl.onTap = (w) => { if (w) { const k = w.toLowerCase(); asked.set(k, (asked.get(k) || 0) + 1); } };
        const slot = C.ui.board.querySelector('.read-slot');
        const navBtns = () => [...C.ui.board.querySelectorAll('.book-nav button')];
        const doCheck = async () => {
          navBtns().forEach((b) => (b.disabled = true));
          spans.forEach((x) => x.classList.remove('ok', 'miss'));
          slot.innerHTML = MIC_UI.replace('따라 말해요!', '소리 내어 읽어요!');
          C.ui.teacher.pose('listen'); SFX.listenStart(); ctl.busyMic = true;
          const r = await C.listen(Math.min(12000, 4000 + p.text.length * 120), { hint: p.text });
          ctl.busyMic = false; C.ui.teacher.pose('idle'); slot.innerHTML = '';
          if (r.text != null) {
            const cmp = window.HFSpeech.compare(p.text, r.text);
            spans.forEach((x, j) => x.classList.add(cmp.words[j] && cmp.words[j].ok ? 'ok' : 'miss'));
            slot.innerHTML = `<div class="heard-text">🎧 “${esc(r.text)}” · ${Math.round(cmp.score * 100)}점</div>`;
            best[i] = Math.max(best[i] || 0, cmp.score);
            if (window.HFSpeech.passed(cmp, 'read')) await C.praise(cmp.score === 1 ? 2 : 1);
            else { SFX.wrong(); await C.say(HF.PHRASES.almost[0], { anim: 'nod', ko: '빨간 단어를 눌러서 들어 보고 다시 해 봐요!' }); }
          } else if (r.r === 'heard' || r.r === 'button') {
            spans.forEach((x) => x.classList.add('ok')); best[i] = Math.max(best[i] || 0, 1); await C.praise(1);
          } else if (r.r === 'short') {
            slot.innerHTML = '<div class="heard-text">🙂 문장을 끝까지 읽어 봐요!</div>';
          } else {
            slot.innerHTML = '<div class="heard-text">🙂 소리가 잘 안 들렸어요. 조금 더 크게 다시 해 봐요!</div>';
          }
          navBtns().forEach((b) => (b.disabled = b.classList.contains('bn-prev') && i === 0));
        };
        const action = await new Promise((resolve, reject) => {
          let done = false;
          const go = (a) => { if (done) return; done = true; Voice.stop(); resolve(a); };
          C._rejectWait = () => reject(ABORT);
          C.ui.board.querySelector('.bn-next').onclick = () => { if (ctl.busyMic) return; SFX.click(); go('next'); };
          C.ui.board.querySelector('.bn-prev').onclick = () => { if (ctl.busyMic) return; SFX.click(); go('prev'); };
          const ko = C.ui.board.querySelector('.bn-ko');
          if (ko) ko.onclick = () => { SFX.click(); selfKo = !selfKo; const el = C.ui.board.querySelector('.book-ko'); el && el.classList.toggle('hide-ko', !selfKo); ko.textContent = selfKo ? '🙈 뜻 숨기기' : '🇰🇷 뜻 보기'; };
          const ck = C.ui.board.querySelector('.bn-check');
          if (ck) ck.onclick = () => { if (ctl.busyMic) return; SFX.click(); Voice.stop(); doCheck().catch((e) => { if (e === ABORT) reject(e); }); };
        });
        i = action === 'prev' ? Math.max(0, i - 1) : i + 1;
      }
      // 눌러 본 단어 → 아는 단어 목록에 있으면 복습에 넣어요
      const words = [...asked.keys()];
      try { words.forEach((w) => { if (window.HFStore && window.HFStore.wordInfo(w)) { window.HFStore.addWord(w); window.HFStore.wordResult(w, false); } }); } catch (e) {}
      const checked = best.filter((x) => x !== null);
      C.stats.selfRead = { asked: words.length, checked: checked.length, avg: checked.length ? checked.reduce((a, b) => a + b, 0) / checked.length : null };
      C.setBoard(`<div class="book page-in"><div class="book-pic">🏆</div><div class="book-text end">The End</div>
        <div class="heard-text">📚 혼자 끝까지 읽었어요!${checked.length ? ` · 확인받은 쪽 ${checked.length}개 평균 ${Math.round(C.stats.selfRead.avg * 100)}점` : ''}</div>
        ${words.length ? `<div class="self-words"><b>눌러 본 단어 ${words.length}개</b> ${words.map((w) => `<button class="chip">${esc(w)}</button>`).join('')}</div>` : '<div class="heard-text">모르는 단어 없이 읽었어요! 👏</div>'}</div>`);
      C.ui.board.querySelectorAll('.self-words .chip').forEach((b) => (b.onclick = () => { SFX.click(); Voice.stop(); Voice.speak(b.textContent, { quick: true }).catch(() => {}); }));
      SFX.fanfare(); C.ui.teacher.pose('cheer', 1500); C.ui.buddy && C.ui.buddy.cheer();
      await C.say(HF.PHRASES.selfDone[0], { ko: '혼자서 책 한 권을 다 읽었어요!' });
      await C.wait(words.length ? 2500 : 600);
      return;
    }

    if (mode === 'listen') {
      await C.say(HF.PHRASES.readListen[0], { ko: '선생님이 끝까지 읽어 줄게요. 모르는 단어는 눌러 봐요!', anim: 'wave' });
      let i = 0, paused = false;
      while (i < n) {
        C.check();
        const { ctl } = showPage(i);
        const playBtn = C.ui.board.querySelector('.bn-play');
        const setPlay = () => { playBtn.textContent = paused ? '▶ 계속 읽기' : '⏸ 멈춤'; };
        setPlay();
        const action = await new Promise((resolve, reject) => {
          let done = false;
          const go = (a) => { if (done) return; done = true; Voice.stop(); resolve(a); };
          C._rejectWait = () => reject(ABORT);
          C.ui.board.querySelector('.bn-next').onclick = () => { SFX.click(); go('next'); };
          C.ui.board.querySelector('.bn-prev').onclick = () => { SFX.click(); go('prev'); };
          // 단어/문장을 누르면 자동 넘김을 잠깐 멈춰요
          ctl.onTap = () => { if (!paused) { paused = true; setPlay(); } };
          const auto = async () => {
            await ctl.read().catch(() => {});
            if (done || paused) return;
            C.ui.board.querySelectorAll('.book-text span').forEach((s) => s.classList.add('read'));
            setTimeout(() => { if (!paused) go('next'); }, 1100);
          };
          playBtn.onclick = () => { SFX.click(); paused = !paused; setPlay(); if (!paused) { Voice.stop(); setTimeout(auto, 80); } else Voice.stop(); };
          if (!paused) auto();
        });
        i = action === 'prev' ? Math.max(0, i - 1) : i + 1;
      }
      C.stats.listened = true;
      C.setBoard(`<div class="book page-in"><div class="book-pic">🏆</div><div class="book-text end">The End</div><div class="heard-text">🎧 끝까지 잘 들었어요!</div></div>`);
      SFX.fanfare(); C.ui.teacher.pose('cheer', 1500); C.ui.buddy && C.ui.buddy.cheer();
      await C.say(rnd(HF.PHRASES.goodReading));
      await C.wait(500);
      return;
    }

    await C.say(HF.PHRASES.readStart[0], { ko: '선생님이 먼저 읽고, 그다음에 따라 읽어요!', anim: 'wave' });
    const scores = [];
    for (let i = 0; i < n; i++) {
      const { p, spans, ctl } = showPage(i);
      let skip = false;
      C.ui.board.querySelector('.page-skip').onclick = () => { skip = true; SFX.click(); Voice.stop(); C._abortListen && C._abortListen(); };
      await ctl.read();
      spans.forEach((s) => s.classList.add('read'));
      let best = 0;
      for (let attempt = 0; attempt < 2 && !skip; attempt++) {
        spans.forEach((s) => s.classList.remove('read', 'ok', 'miss'));
        if (i === 0 && attempt === 0) await C.say(HF.PHRASES.readYou[0], { ko: '이제 따라 읽어 봐요!', caption: '🎤 ' + p.text });
        else C.ui.caption('🎤 ' + p.text, p.ko);
        C.ui.board.querySelector('.read-slot').innerHTML = MIC_UI.replace('따라 말해요!', '소리 내어 읽어요!');
        C.ui.teacher.pose('listen'); SFX.listenStart();
        ctl.busyMic = true;
        const r = await C.listen(Math.min(12000, 4000 + p.text.length * 120), { hint: p.text });
        ctl.busyMic = false;
        C.ui.teacher.pose('idle');
        C.ui.board.querySelector('.read-slot').innerHTML = '';
        if (skip) break;
        if (r.text != null) {
          const cmp = window.HFSpeech.compare(p.text, r.text);
          spans.forEach((s, j) => s.classList.add(cmp.words[j] && cmp.words[j].ok ? 'ok' : 'miss'));
          C.ui.board.querySelector('.read-slot').innerHTML = `<div class="heard-text">🎧 “${esc(r.text)}” · ${Math.round(cmp.score * 100)}점</div>`;
          best = Math.max(best, cmp.score);
          if (window.HFSpeech.passed(cmp, 'read')) { await C.praise(cmp.score === 1 ? 3 : 2); break; }
          if (attempt === 0) { SFX.wrong(); await C.say(HF.PHRASES.almost[0], { anim: 'nod' }); await ctl.read(); continue; }
          await C.say(rnd(HF.PHRASES.goodTry), { anim: 'nod' });
        } else if (r.r === 'heard' || r.r === 'button') {
          spans.forEach((s) => s.classList.add('ok'));
          best = 1; await C.praise(2); break;
        } else if (r.r === 'short') {
          C.ui.board.querySelector('.read-slot').innerHTML = '<div class="heard-text">🙂 문장을 끝까지 읽어 봐요!</div>';
          SFX.wrong();
          if (attempt === 0) { await C.say(HF.PHRASES.sayAll[0], { anim: 'nod', ko: '처음부터 끝까지 다 읽어 봐요!' }); await ctl.read(); }
        } else if (attempt === 0) {
          await C.say(rnd(HF.PHRASES.together), { anim: 'nod' }); await ctl.read();
        }
      }
      scores.push(best);
      await C.wait(400);
    }
    const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    C.stats.reads.push(avg);
    C.setBoard(`<div class="book page-in"><div class="book-pic">🏆</div><div class="book-text end">The End</div><div class="heard-text">읽기 점수 ${Math.round(avg * 100)}점</div></div>`);
    SFX.fanfare(); C.ui.teacher.pose('cheer', 1500); C.ui.buddy && C.ui.buddy.cheer();
    await C.say(rnd(HF.PHRASES.goodReading));
    await C.wait(600);
  };

  // ---------------- 프리토킹 (AI 원어민 선생님과 실시간 대화) ----------------
  // 엔진 3가지: ① 실시간 음성 AI(가장 빠름) ② 버튼 없는 연속 대화 ③ 연습 대화(키 없음)
  A.freetalk = async (C, st) => {
    const S = window.HFSpeech;
    const topic = st.topic;
    if (!S.AI.chatReady) {
      C.ui.notice && C.ui.notice('💡 관리자 메뉴에서 AI 키를 넣으면 무엇이든 자유롭게 대화할 수 있어요. 지금은 연습 대화로 진행해요.');
      await C.say(topic.opener, { anim: 'wave', ko: topic.title });
      for (const t of topic.turns) await A.talk(C, Object.assign({ type: 'talk', ko: '' }, t));
      return;
    }
    const vision = !!(C.opts.vision && C.opts.camera && C.ui.cam && C.ui.cam.srcObject);
    const ctx = Object.assign({ topic: topic.title + ' — ' + topic.opener, vision }, st.ctx);
    const useRealtime = S.AI.realtimeReady && !st._noRealtime && C.mic;
    const handsFree = C.opts.handsFree !== false && !!C.mic;
    const history = [];
    const listenRef = {};
    C.setBoard(`<div class="ft"><div class="ft-head">${topic.emoji} ${esc(topic.title)} <span class="ft-live">● ${useRealtime ? '실시간 음성 AI' : 'AI LIVE'}</span>${vision ? '<span class="ft-eye" title="카메라는 이 기기 안에서만 분석해요">👀 보는 중 · 🔒</span>' : ''}<span class="ft-state"></span></div>
      <div class="ft-chat"></div><div class="ft-chips"></div>
      <div class="ft-bar"><button class="ft-mic">🎤<span></span></button>${vision ? '<button class="btn-soft ft-show" title="카메라로 보여 주기">📷 보여 주기</button>' : ''}<input class="ft-input" placeholder="영어로 써도 돼요 (Enter)"/><button class="btn-soft ft-end">끝내기</button></div></div>`);
    const $b = (q) => C.ui.board.querySelector(q);
    const chat = $b('.ft-chat'), chips = $b('.ft-chips'), micBtn = $b('.ft-mic'), input = $b('.ft-input'), stateEl = $b('.ft-state');
    const setState = (t, cls) => { stateEl.textContent = t; stateEl.className = 'ft-state ' + (cls || ''); micBtn.querySelector('span').textContent = t; micBtn.dataset.state = cls || ''; };
    const add = (who, text, extra = '') => {
      chat.insertAdjacentHTML('beforeend', `<div class="bubble ${who === 'kid' ? 'kid-b me' : 'teacher-b'} pop-in">${who === 'kid' ? '🧒 ' : ''}${esc(text)}${extra}</div>`);
      chat.scrollTop = chat.scrollHeight;
      return chat.lastElementChild;
    };
    let lastChips = [];
    const setChips = (arr) => { if (arr && arr.length) lastChips = arr; chips.innerHTML = (arr || []).map((t) => `<button class="chip">${esc(t)}</button>`).join(''); };
    let practicing = false, holdAI = null;
    const lastKid = () => { const k = history.filter((h) => h.role === 'kid' && !/^\(|^📷/.test(h.text)).pop(); return k ? k.text : ''; };
    // ③ 바른 문장 따라 말하기: 선생님이 읽어 주고 → 아이가 따라 말하고 → 확인 → 코인
    const practice = async (card, fixed) => {
      if (practicing || ended) return; practicing = true;
      const btn = card.querySelector('.fix-say'); btn.disabled = true;
      listenRef.cancel && listenRef.cancel();
      try {
        holdAI && await holdAI(true);
        const slot = card.querySelector('.fix-slot');
        await C.say(HF.PHRASES.sayRight[0], { anim: 'nod', ko: '바른 문장으로 같이 말해 봐요!' });
        for (let attempt = 0; attempt < 2 && !ended; attempt++) {
          await C.say(fixed, { anim: 'nod', caption: fixed });
          slot.innerHTML = MIC_UI; SFX.listenStart(); C.ui.teacher.pose('listen');
          const r = await C.listen(fixed.length > 14 ? 7500 : 5500, { hint: fixed, ai: true });
          C.ui.teacher.pose('idle');
          let ok = r.r === 'heard' || r.r === 'button', score = ok ? 1 : 0;
          if (r.text) { const cmp = S.compare(fixed, r.text); score = cmp.score; ok = S.passed(cmp); slot.innerHTML = heardHTML(cmp, r.text); }
          else slot.innerHTML = '';
          if (ok) {
            window.HFStore && window.HFStore.mistakeResult(fixed, true);
            card.classList.add('done'); btn.textContent = '⭐ 바르게 말했어요!';
            SFX.correct(); C.ui.burst && C.ui.burst(); C.hooks.coin(3);
            await C.say(HF.PHRASES.goodFix[0], { anim: 'cheer', ko: '완벽해요! 바르게 말했어요!' });
            return;
          }
          if (attempt === 0) { SFX.wrong(); await C.say(HF.PHRASES.almost[0], { anim: 'nod' }); }
        }
        window.HFStore && window.HFStore.mistakeResult(fixed, false);
        btn.disabled = false; btn.textContent = '🎤 한 번 더';
        await C.say(rnd(HF.PHRASES.goodTry), { anim: 'nod' });
      } catch (e) { if (e === ABORT) throw e; console.error(e); }
      finally { holdAI && await holdAI(false); practicing = false; }
    };
    const showFix = (r) => {
      const said = lastKid();
      if (r.correction && said && S.diffWords(said, r.correction).some((x) => x.k !== 'same')) {
        // ① 틀린 단어 표시 + ② 한국어 한 줄 설명 + ④ 자주 틀리는 문장에 모으기
        chat.insertAdjacentHTML('beforeend', `<div class="fix fix2 pop-in"><div class="fix-t">✨ 이렇게 말하면 더 좋아요</div>
          <div class="fix-diff">${S.diffHTML(said, r.correction)}</div>
          <div class="fix-ok">👉 <b>${esc(r.correction)}</b></div>
          ${r.why ? `<div class="fix-why">💡 ${esc(r.why)}</div>` : ''}
          <div class="fix-slot"></div>
          <button class="fix-say">🎤 바른 문장 따라 말하기 <small>+3🪙</small></button></div>`);
        const card = chat.lastElementChild;
        card.querySelector('.fix-say').onclick = () => { SFX.click(); practice(card, r.correction).catch(() => {}); };
        chat.scrollTop = chat.scrollHeight;
        window.HFStore && window.HFStore.addMistake(said, r.correction, r.why);
      }
      (r.newWords || []).forEach((w) => window.HFStore && window.HFStore.addWord(w.w, { w: w.w, ko: w.ko, e: w.e, src: 'ai' }));
      if (r.suggestions && r.suggestions.length) setChips(r.suggestions);
    };
    // 카메라는 이 기기 안에서만 분석 → AI에게는 '컵, 빨강, 웃는 중' 같은 글자 메모만 전달
    const see = async () => { if (!vision) return ''; try { return (await window.HFVision.describe(C.ui.cam)).text; } catch (e) { return ''; } };
    let ended = false, turns = 0, finish;
    const done = new Promise((res, rej) => { finish = () => { if (!ended) { ended = true; res(); } }; C._rejectWait = () => rej(ABORT); });
    const kidTurnDone = () => {
      turns++; C.hooks.coin(2); C.hooks.talkTurn && C.hooks.talkTurn();
      C.ui.buddy && C.ui.buddy.cheer();
      if (turns >= (st.maxTurns || 15)) setTimeout(finish, 2500);
    };
    $b('.ft-end').onclick = () => { SFX.click(); finish(); };
    C.replayFn = () => { const last = history.filter((h) => h.role === 'teacher').pop(); return last ? C.say(last.text) : Promise.resolve(); };

    // ===== ① 실시간 음성 AI =====
    if (useRealtime) {
      let rt = null, live = null, lastSnap = 0, paused = false, tBuf = '';
      const T = C.ui.teacher;
      try {
        setState('연결하는 중…', 'wait');
        rt = new S.Realtime({
          instructions: S.persona(ctx) + `\nTopic: ${ctx.topic}. Start by greeting the child warmly and asking: "${topic.opener}". Speak slowly and clearly. Keep every reply short (1-2 sentences).`,
          voice: window.HFTeacher ? window.HFTeacher.voiceOf(C.opts.teacher) : C.opts.teacher,
          onLevel: (v) => T.setMouth(v),
          onSpeaking: (on) => { if (on) { T.pose('nod', 900); setState('선생님이 말하는 중', 'talk'); } else if (!paused) setState('그냥 말하면 돼요 🎙️', 'listen'); },
          onKidStart: () => {
            C.ui.pip.classList.add('listening'); setState('듣는 중…', 'rec');
            if (vision && Date.now() - lastSnap > 6000) { lastSnap = Date.now(); see().then((t) => { if (t) rt.sendNote(t, false); }); }
          },
          onKidStop: () => { C.ui.pip.classList.remove('listening'); setState('생각하는 중…', 'wait'); T.pose('think', 1500); },
          onKidText: (t) => {
            if (!t) return;
            add('kid', t); history.push({ role: 'kid', text: t }); kidTurnDone();
          },
          onTeacherDelta: (d) => {
            tBuf += d;
            if (!live) live = add('teacher', '');
            live.textContent = tBuf; chat.scrollTop = chat.scrollHeight;
            C.ui.caption(tBuf, '');
          },
          onTeacherText: (t) => {
            const text = t || tBuf; tBuf = '';
            if (live) live.textContent = text; else add('teacher', text);
            live = null;
            history.push({ role: 'teacher', text });
            C.ui.caption(text, '');
            if (history.some((h) => h.role === 'kid')) S.coach(history, ctx).then(showFix).catch(() => {});
          },
          onError: (e) => C.ui.notice && C.ui.notice('실시간 AI: ' + e.message)
        });
        await rt.connect(C.mic);
        C.check();
        C._rt = rt;
        holdAI = (on) => rt.hold(on);
        setChips(topic.turns[0].options.filter((o) => o.ok).map((o) => o.text));
        setState('그냥 말하면 돼요 🎙️', 'listen');
        rt.start('(The class starts now. Greet me and ask your first question.)');
        micBtn.onclick = () => { paused = !paused; rt.mute(paused); setState(paused ? '마이크 멈춤 (누르면 다시)' : '그냥 말하면 돼요 🎙️', paused ? 'pause' : 'listen'); SFX.click(); };
        chips.onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; SFX.click(); const t = b.textContent; add('kid', t); history.push({ role: 'kid', text: t }); setChips([]); kidTurnDone(); rt.sendText(t); };
        input.onkeydown = (e) => { if (e.key === 'Enter' && input.value.trim()) { const t = input.value.trim(); input.value = ''; add('kid', t); history.push({ role: 'kid', text: t }); kidTurnDone(); rt.sendText(t); } };
        if ($b('.ft-show')) $b('.ft-show').onclick = async () => { SFX.sparkle(); lastSnap = Date.now(); const t = await see(); if (!t) { C.ui.notice && C.ui.notice('선생님이 잘 못 봤어요. 물건을 카메라 가까이 보여 주세요!'); return; } add('kid', '📷 (카메라로 보여 줬어요)'); rt.sendNote(t, true); };
        await done;
      } catch (e) {
        if (e === ABORT) { rt && rt.close(); throw e; }
        rt && rt.close(); rt = null;
        C.ui.notice && C.ui.notice('실시간 연결이 안 돼서 일반 대화로 바꿀게요. (' + e.message + ')');
        chat.innerHTML = '';
        return A.freetalk(C, Object.assign({}, st, { _noRealtime: true }));
      } finally { if (rt) rt.close(); C._rt = null; T.setMouth(0); }
      C.stats.talkTurns = (C.stats.talkTurns || 0) + turns;
      T.pose('wave', 1600);
      await C.wait(1200);
      return;
    }

    // ===== ② 버튼 없는 연속 대화 (또는 눌러서 말하기) =====
    let busy = false, paused = !handsFree, aiFails = 0, offlineWhy = '', sttFails = 0, autoPaused = false;
    const teacherTurn = async (r) => {
      add('teacher', r.reply);
      history.push({ role: 'teacher', text: r.reply });
      showFix(r);
      await C.say(r.reply, { ko: r.ko, anim: 'nod' });
    };
    const askAI = async (withImage) => {
      C.ui.teacher.pose('think'); setState('생각하는 중…', 'wait');
      chat.insertAdjacentHTML('beforeend', '<div class="bubble teacher-b typing">• • •</div>'); chat.scrollTop = chat.scrollHeight;
      try {
        const r = await S.talkReply(history, Object.assign({}, ctx, { seeNote: withImage ? await see() : '' }));
        chat.querySelector('.typing') && chat.querySelector('.typing').remove();
        C.check();
        await teacherTurn(r);
      } catch (e) {
        chat.querySelector('.typing') && chat.querySelector('.typing').remove();
        if (e === ABORT) throw e;
        aiFails++;
        // 키가 틀렸거나 두 번 연속 안 되면 → 멈추지 않고 '연습 대화'로 이어서 진행
        if (/^(AUTH|NO_KEY)/.test(e.message) || aiFails >= 2) { offlineWhy = e.message; finish(); return; }
        C.ui.notice && C.ui.notice('AI 연결이 잠깐 안 돼요. 다시 말하거나 아래 문장을 눌러 주세요.');
        await C.say(HF.PHRASES.noHear[0], { anim: 'think' });
        setChips(lastChips);
        setState(handsFree ? '그냥 말하면 돼요 🎙️' : '눌러서 말하기', handsFree ? 'listen' : 'pause');
        return;
      }
      aiFails = 0;
    };
    const kidSays = async (text, spoken) => {
      if (busy || practicing || ended || !text) return; busy = true;
      try {
        listenRef.cancel && listenRef.cancel();
        add('kid', text); history.push({ role: 'kid', text }); setChips([]);
        kidTurnDone();
        if (!spoken) await C.say(text, { kid: true });
        await askAI(vision);
      } catch (e) { if (e !== ABORT) console.error(e); } finally {
        busy = false;
        // 조용해서 잠깐 쉬던 중이어도, 대화가 이어지면 다시 듣기 시작
        if (autoPaused && handsFree) { paused = false; autoPaused = false; }
      }
    };
    const listenOnce = async () => {
      setState('듣는 중… 말해 보세요 🎙️', 'rec'); C.ui.pip.classList.add('listening');
      const cap = await S.capture(C.mic, { maxMs: 15000, silenceMs: 1100, extendOnVoice: true, cancelRef: listenRef, stopRef: listenRef });
      C.ui.pip.classList.remove('listening');
      if (cap.reason === 'cancel' || ended) return null;
      if (!cap.heard) return '';
      if (!S.AI.sttReady) return null;
      setState('알아듣는 중…', 'wait');
      try {
        const t = await S.AI.call('stt', cap.wav);
        sttFails = 0;
        return (t || '').trim();
      } catch (e) {
        // 음성인식 오류는 '조용함'과 다르게 처리: 멈추지 않고 다시 들어요
        sttFails++;
        console.warn('stt', e.message);
        if (sttFails >= 3) {
          paused = true; autoPaused = true; sttFails = 0;
          C.ui.notice && C.ui.notice('음성인식이 잘 안 돼요. 아래 문장을 누르거나 글로 써 주세요. (마이크 버튼을 누르면 다시 들어요)');
          setChips(lastChips);
        } else {
          C.ui.notice && C.ui.notice('잘 못 알아들었어요. 한 번 더 말해 주세요!');
          await new Promise((r) => setTimeout(r, 1200));
        }
        return null;
      }
    };
    // 첫 인사
    history.push({ role: 'teacher', text: topic.opener });
    add('teacher', topic.opener);
    setChips(topic.turns[0].options.filter((o) => o.ok).map((o) => o.text));
    await C.say(topic.opener, { anim: 'wave', ko: topic.title });
    if (!S.AI.sttReady && C.mic) C.ui.notice && C.ui.notice('음성인식은 OpenAI·Groq(무료)·Gemini 키가 있고 관리자 설정에서 켜져 있어야 해요. 문장을 누르거나 글로 써 주세요.');

    chips.onclick = (e) => { const b = e.target.closest('.chip'); if (b) { SFX.click(); kidSays(b.textContent, false); } };
    input.onkeydown = (e) => { if (e.key === 'Enter' && input.value.trim()) { const t = input.value.trim(); input.value = ''; kidSays(t, false); } };
    if ($b('.ft-show')) $b('.ft-show').onclick = () => { if (busy) return; SFX.sparkle(); kidSays('(I am showing you something on the camera!)', true); };
    micBtn.onclick = () => {
      SFX.click();
      if (micBtn.dataset.state === 'rec') { listenRef.stop && listenRef.stop(); return; }
      paused = !paused; autoPaused = false; sttFails = 0;
      if (paused) { listenRef.cancel && listenRef.cancel(); setState(handsFree ? '멈춤 (누르면 다시 들어요)' : '눌러서 말하기', 'pause'); }
    };
    // 듣기 반복
    (async () => {
      let silentRounds = 0;
      while (!ended && C.alive) {
        if (paused || busy || practicing || !C.mic || !S.AI.sttReady) {
          if (!busy && !practicing && !ended) setState(!C.mic ? '마이크 없음' : !S.AI.sttReady ? '문장을 눌러요' : handsFree ? '멈춤 (누르면 다시 들어요)' : '눌러서 말하기', 'pause');
          await new Promise((r) => setTimeout(r, 250)); continue;
        }
        let text;
        try { text = await listenOnce(); } catch (e) { if (e === ABORT || !C.alive || ended) break; console.warn(e); await new Promise((r) => setTimeout(r, 800)); continue; }
        if (ended || !C.alive) break;
        if (text === null) continue;
        if (!text) {
          silentRounds++;
          if (silentRounds === 1) { try { await C.say(HF.PHRASES.listenAgain[0], { anim: 'nod' }); } catch (e) { break; } }
          else if (silentRounds >= 2) { paused = true; autoPaused = true; silentRounds = 0; setChips(lastChips); }
          continue;
        }
        silentRounds = 0;
        if (!handsFree) paused = true;
        await kidSays(text, true);
      }
    })();
    await done;
    listenRef.cancel && listenRef.cancel();
    C.check();
    C.stats.talkTurns = (C.stats.talkTurns || 0) + turns;
    if (offlineWhy) {
      // AI 없이 준비된 연습 대화로 이어 가기 (대답을 눌러서 골라요)
      C.ui.notice && C.ui.notice(/^AUTH/.test(offlineWhy) ? '⚠️ AI 키가 맞지 않아서 연습 대화로 이어서 할게요. (관리자 → AI 설정 → 연결 테스트로 확인해 주세요)' : '⚠️ AI 연결이 안 돼서 연습 대화로 이어서 할게요.');
      for (const t of topic.turns) await A.talk(C, Object.assign({ type: 'talk', ko: '' }, t));
    }
    await C.say(rnd(HF.PHRASES.bye), { anim: 'wave' });
  };

  // ---------------- 보여 주기 놀이 (카메라 → 이 기기 안에서만 판단, 인터넷 전송 없음) ----------------
  const WORD_KO = { red: '빨강', blue: '파랑', yellow: '노랑', green: '초록', orange: '주황', purple: '보라', happy: '행복한', hand: '손', 'teddy bear': '곰인형', ball: '공', book: '책', cup: '컵', bottle: '병', fruit: '과일', food: '음식', spoon: '숟가락', surprised: '놀란', scissors: '가위', clock: '시계', toothbrush: '칫솔' };
  A.showme = async (C, st) => {
    const V = window.HFVision;
    const item = st.item;
    const cam = C.ui.cam;
    C.setBoard(`<div class="showme pop-in"><div class="sm-prompt"><span>${item.emoji}</span><b>${esc(item.say)}</b></div>
      <div class="sm-cam"><video autoplay muted playsinline></video><canvas class="sm-boxes"></canvas><div class="sm-flash"></div></div>
      <div class="sm-status">👀 선생님 눈 준비 중…</div>
      <div class="sm-btns"><button class="btn-soft sm-skip">건너뛰기 ⏭</button></div><div class="sm-privacy">🔒 화면은 이 기기 안에서만 봐요 · 인터넷으로 보내지 않아요</div></div>`);
    const $b = (q) => C.ui.board.querySelector(q);
    const status = (t) => { const el = $b('.sm-status'); if (el) el.innerHTML = t; };
    C.replayFn = () => C.say(item.say, { ko: item.ko });
    if (!cam || !cam.srcObject) {
      await C.say(item.say, { ko: item.ko, anim: 'point' });
      status('📷 카메라가 꺼져 있어요 (부모님 설정에서 켤 수 있어요)'); await C.wait(2500); return;
    }
    $b('.sm-cam video').srcObject = cam.srcObject;
    const loading = V.load();
    await C.say(item.say, { ko: item.ko, anim: 'point' });
    if (!(await loading)) { status('⚠️ 이 컴퓨터에서 카메라 인식을 시작하지 못했어요.'); await C.wait(2500); return; }
    C.check();
    let skip = false, motion = false;
    $b('.sm-skip').onclick = () => { skip = true; SFX.click(); };
    const stopMotion = item.check.hand ? window.HFSpeech.motionWatch(cam, () => { motion = true; }) : null;
    const canvas = $b('.sm-boxes');
    const draw = (a) => {
      if (!canvas) return;
      const vw = cam.videoWidth, vh = cam.videoHeight;
      canvas.width = vw; canvas.height = vh;
      const g = canvas.getContext('2d');
      g.clearRect(0, 0, vw, vh);
      g.lineWidth = Math.max(3, vw / 120); g.font = `bold ${Math.round(vw / 22)}px sans-serif`;
      a.objects.forEach((o) => {
        const [x, y, w, h] = o.box; const mx = vw - x - w; // 거울 화면에 맞춤
        g.strokeStyle = '#ffd23f'; g.strokeRect(mx, y, w, h);
        const label = `${V.EMOJI[o.label] || ''} ${o.label}`;
        g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(mx, Math.max(0, y - vw / 18), g.measureText(label).width + 16, vw / 18);
        g.fillStyle = '#fff'; g.fillText(label, mx + 8, Math.max(vw / 24, y - 8));
      });
    };
    const t0 = Date.now();
    let misses = 0, hits = 0, ok = false, last = 0;
    while (!skip && Date.now() - t0 < 30000) {
      const t1 = performance.now();
      const a = await V.analyze(cam);
      C.check();
      const fast = performance.now() - t1 < 1500;
      draw(a);
      const seen = [];
      if (a.objects.length) seen.push(a.objects.map((o) => `${V.EMOJI[o.label] || ''}${V.KO[o.label] || o.label}`).join(', '));
      if (a.objectColor || a.color) seen.push(`색: ${V.COLOR_KO[a.objectColor || a.color] || ''}`);
      if (a.emotion === 'happy') seen.push('😊 웃는 얼굴'); else if (a.emotion === 'surprise') seen.push('😮 놀란 얼굴');
      status(`👀 선생님이 보는 것: ${seen.join(' · ') || '…'}`);
      const j = V.judge(a, item.check);
      if (item.check.hand && motion) j.ok = true;
      hits = j.ok ? hits + 1 : 0;
      if (hits >= (fast && !item.check.hand ? 2 : 1)) { ok = true; break; }
      if (Date.now() - t0 > 9000 * (misses + 1) && misses < 2 && Date.now() - last > 6000) {
        last = Date.now(); await C.say(HF.SHOW_MISS[misses], { anim: 'nod' }); misses++;
      }
      await C.wait(fast ? 120 : 0);
    }
    stopMotion && stopMotion();
    if (!ok) { await C.say(HF.PHRASES.showSkip[0], { anim: 'nod' }); return; }
    $b('.sm-flash') && $b('.sm-flash').classList.add('on');
    C.stats.right++;
    SFX.correct(); C.ui.teacher.pose('cheer', 1600); C.ui.buddy && C.ui.buddy.cheer(); C.ui.burst && C.ui.burst(); C.hooks.coin(3);
    status(`<b>✅ ${esc(item.word)}</b> — ${esc(WORD_KO[item.word] || '')}`);
    await C.say(item.yes, { ko: item.ko.replace('보여 줘!', '보여 줬어요!') });
    await C.say(HF.cap(item.word) + '!', { caption: item.word, ko: WORD_KO[item.word] || '' });
    if (window.HFStore) window.HFStore.addWord(item.word, { w: item.word, ko: WORD_KO[item.word] || '', e: item.emoji, src: 'ai' });
  };

  async function runStep(C, st) {
    const fn = A[st.type];
    if (!fn) return;
    C.replayFn = null;
    await fn(C, st);
  }

  window.HFActivities = { ClassCtx, runStep, ABORT, showHTML };
})();
