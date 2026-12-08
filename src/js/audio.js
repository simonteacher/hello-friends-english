/* 소리 엔진: 원어민 음성 재생(입모양 연동), 효과음, 노래 연주 */
(function () {
  'use strict';
  let ctx = null;
  function ac() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // =================== 원어민 음성 ===================
  const Voice = {
    manifest: new Set(),
    teacher: 'emma',
    dynamic: true,
    _dyn: new Map(),
    rate: 1,
    current: null,
    async init() {
      try {
        const r = await fetch('../assets/voices/manifest.json');
        if (r.ok) this.manifest = new Set(await r.json());
      } catch (e) { /* 음성 파일이 없으면 시스템 음성 사용 */ }
      if ('speechSynthesis' in window) speechSynthesis.getVoices();
    },
    hasNative() { return this.manifest.size > 0; },
    stop() {
      if (this.current) { try { this.current.stop(); } catch (e) {} this.current = null; }
      if ('speechSynthesis' in window) speechSynthesis.cancel();
    },
    /**
     * @param {string} text  말할 문장 ({T} = 선생님 이름)
     * @param {object} o  { kid:boolean, onLevel(v), onProgress(f) }
     */
    speak(text, o = {}) {
      this.stop();
      const vkey = o.kid ? 'kid' : this.teacher;
      const full = o.kid ? text : HF.teacherText(text, this.teacher);
      const id = HF.lineId(vkey, full);
      o._text = full;
      if (this.manifest.has(id)) return this._playFile(`../assets/voices/${id}.mp3`, o);
      // 단어 하나 누르기처럼 빨리 들려줘야 할 때: 태블릿은 기기 음성으로 바로
      if (o.quick && window.hf && window.hf.web) return this._tts(full, o);
      if (window.hf && window.hf.ai && this.dynamic) return this._playDyn(full, vkey, o);
      return this._tts(full, o);
    },
    _cache: new Map(),
    // 단계별 말하기 속도 (음 높이는 그대로, 빠르기만 바꿈). 미리 만든 음성은 이미 8% 느리게 녹음돼 있어요.
    SPEEDS: [0.7, 0.73, 0.76, 0.79, 0.82, 0.85, 0.88, 0.91, 0.94, 0.97],
    userMul: 1,
    fixedRate: 0,
    setLevel(level) {
      const i = Math.max(1, Math.min(this.SPEEDS.length, level || 1)) - 1;
      this.level = i + 1;
      // 부모님이 '직접 정하기'로 고정했으면 그 속도, 아니면 단계에 맞게
      this.rate = this.fixedRate ? this.fixedRate : Math.round(this.SPEEDS[i] * (this.userMul || 1) * 100) / 100;
      return this.rate;
    },
    /** 입모양용 소리 크기 기록 (20ms 간격) */
    _envelope(buffer) {
      const d = buffer.getChannelData(0), step = Math.max(1, Math.floor(buffer.sampleRate * 0.02)), env = [];
      for (let i = 0; i < d.length; i += step) {
        let s2 = 0; const n = Math.min(step, d.length - i);
        for (let j = 0; j < n; j += 4) s2 += d[i + j] * d[i + j];
        env.push(Math.min(1, Math.sqrt(s2 / Math.max(1, n / 4)) * 5.5));
      }
      return env;
    },
    async _clipFromBytes(ab, url) {
      const buffer = await ac().decodeAudioData(ab.slice(0));
      return { buffer, env: this._envelope(buffer), url, dur: buffer.duration };
    },
    async _load(src) {
      if (this._cache.has(src)) return this._cache.get(src);
      const p = (async () => { const r = await fetch(src); return this._clipFromBytes(await r.arrayBuffer(), src); })();
      if (this._cache.size > 60) this._cache.delete(this._cache.keys().next().value);
      this._cache.set(src, p);
      p.catch(() => this._cache.delete(src));
      return p;
    },
    preload(texts, kid) {
      texts.forEach((t) => {
        if (!t) return;
        const vkey = kid ? 'kid' : this.teacher;
        const full = kid ? t : HF.teacherText(t, this.teacher);
        const id = HF.lineId(vkey, full);
        if (this.manifest.has(id)) this._load(`../assets/voices/${id}.mp3`).catch(() => {});
        else if (window.hf && window.hf.ai && this.dynamic) this._getDyn(full, vkey);
      });
    },
    /** 미리 만든 음성이 없는 문장 → 원어민 신경망 음성을 실시간으로 받아옴 */
    _getDyn(text, vkey) {
      const k = vkey + '|' + text;
      if (!this._dyn.has(k)) {
        const p = window.hf.ai.tts(text, vkey).then(async (r) => {
          if (!r.ok || !r.data) return null;
          const bytes = r.data.data;
          const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
          const url = URL.createObjectURL(new Blob([ab], { type: r.data.mime || 'audio/mpeg' }));
          return this._clipFromBytes(ab, url);
        }).catch(() => null);
        if (this._dyn.size > 80) this._dyn.delete(this._dyn.keys().next().value);
        this._dyn.set(k, p);
      }
      return this._dyn.get(k);
    },
    _playDyn(text, vkey, o) {
      let cancelled = false;
      this.current = { stop: () => { cancelled = true; } };
      return this._getDyn(text, vkey).then((clip) => {
        if (cancelled) return;
        if (!clip) { this._dyn.delete(vkey + '|' + text); return this._tts(text, o); }
        return this._playClip(clip, o);
      });
    },
    _playFile(src, o) {
      let cancelled = false;
      this.current = { stop: () => { cancelled = true; } };
      return this._load(src).then((clip) => (cancelled ? null : this._playClip(clip, o))).catch(() => (cancelled ? null : this._tts(o._text, o)));
    },
    /** 공용 플레이어 하나로 재생 (아이패드에서도 소리가 나도록) */
    player() {
      if (!this.el) { this.el = new Audio(); this.el.preload = 'auto'; this.el.setAttribute('playsinline', ''); }
      return this.el;
    },
    _playClip(clip, o) {
      return new Promise((resolve) => {
        const el = this.player();
        let raf = 0, done = false, node = null;
        const rate = this.rate || 1;
        const finish = () => {
          if (done) return; done = true;
          cancelAnimationFrame(raf);
          el.onended = el.onerror = null;
          o.onLevel && o.onLevel(0);
          o.onProgress && o.onProgress(1);
          try { node && node.stop(); } catch (e) {}
          resolve();
        };
        const tick = (getT) => {
          const t = getT();
          o.onLevel && o.onLevel(clip.env[Math.floor(t / 0.02)] || 0);
          o.onProgress && o.onProgress(Math.min(1, t / clip.dur));
          raf = requestAnimationFrame(() => tick(getT));
        };
        this.current = { stop: () => { try { el.pause(); } catch (e) {} finish(); } };
        // 대신 재생: 플레이어가 막히면 Web Audio로 (빠르기만 조금 다를 수 있음)
        const viaWebAudio = () => {
          const a = ac();
          node = a.createBufferSource(); node.buffer = clip.buffer; node.playbackRate.value = rate;
          node.connect(a.destination);
          const t0 = a.currentTime;
          node.onended = finish;
          node.start();
          raf = requestAnimationFrame(() => tick(() => (a.currentTime - t0) * rate));
          this.current = { stop: () => finish() };
        };
        try {
          el.onended = finish;
          el.onerror = () => { if (!done) { el.onerror = null; viaWebAudio(); } };
          el.src = clip.url;
          el.preservesPitch = true; el.mozPreservesPitch = true; el.webkitPreservesPitch = true;
          el.defaultPlaybackRate = rate; el.playbackRate = rate;
          const p = el.play();
          raf = requestAnimationFrame(() => tick(() => el.currentTime));
          if (p && p.catch) p.catch(() => { if (!done) { cancelAnimationFrame(raf); el.onended = el.onerror = null; viaWebAudio(); } });
        } catch (e) { viaWebAudio(); }
      });
    },
    _pickVoice(kid) {
      const vs = speechSynthesis.getVoices().filter((v) => /^en(-|_)US/i.test(v.lang) || /^en/i.test(v.lang));
      const female = /(aria|jenny|ava|zira|samantha|karen|moira|tessa|nicky|serena|female|natural|google us english)/i;
      const male = /(guy|andrew|david|mark|aaron|fred|daniel|alex|tom|male)/i;
      const want = kid || this.teacher === 'emma' ? female : male;
      return vs.find((v) => want.test(v.name) && /natural|online/i.test(v.name)) || vs.find((v) => want.test(v.name)) || vs.find((v) => /en-US/i.test(v.lang)) || vs[0];
    },
    _tts(text, o) {
      return new Promise((resolve) => {
        if (!('speechSynthesis' in window)) { setTimeout(resolve, 600 + text.length * 50); return; }
        const u = new SpeechSynthesisUtterance(text);
        const v = this._pickVoice(o.kid);
        if (v) u.voice = v;
        u.lang = 'en-US';
        u.rate = 0.88 * this.rate;
        u.pitch = o.kid ? 1.5 : this.teacher === 'emma' ? 1.15 : 0.95;
        let t = 0, timer = null, done = false;
        const finish = () => {
          if (done) return; done = true;
          clearInterval(timer); o.onLevel && o.onLevel(0); o.onProgress && o.onProgress(1); resolve();
        };
        u.onstart = () => {
          timer = setInterval(() => { t += 0.11; o.onLevel && o.onLevel(0.35 + 0.35 * Math.abs(Math.sin(t * 7)) * Math.random()); }, 70);
        };
        u.onboundary = (e) => { o.onProgress && o.onProgress(e.charIndex / text.length); };
        u.onend = finish; u.onerror = finish;
        this.current = { stop: () => { speechSynthesis.cancel(); finish(); } };
        speechSynthesis.speak(u);
        // 안전장치: 음성 엔진이 응답하지 않을 때
        setTimeout(finish, 2500 + text.length * 140);
      });
    }
  };

  // =================== 효과음 ===================
  function tone(freq, start, dur, type = 'sine', vol = 0.25, out) {
    const a = ac();
    const o = a.createOscillator(); const g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(out || a.destination);
    o.start(start); o.stop(start + dur + 0.05);
    return o;
  }
  function noise(start, dur, vol = 0.08, hp = 6000) {
    const a = ac();
    const b = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = a.createBufferSource(); s.buffer = b;
    const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
    const g = a.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(start);
  }
  const SFX = {
    enabled: true,
    correct() { if (!this.enabled) return; const t = ac().currentTime; tone(880, t, 0.15, 'triangle', 0.25); tone(1318, t + 0.1, 0.3, 'triangle', 0.25); },
    wrong() { if (!this.enabled) return; const a = ac(); const t = a.currentTime; const o = tone(300, t, 0.35, 'sine', 0.25); o.frequency.exponentialRampToValueAtTime(160, t + 0.3); },
    pop() { if (!this.enabled) return; const t = ac().currentTime; noise(t, 0.12, 0.3, 1200); const o = tone(600, t, 0.1, 'square', 0.08); o.frequency.exponentialRampToValueAtTime(1400, t + 0.08); },
    click() { if (!this.enabled) return; tone(660, ac().currentTime, 0.06, 'triangle', 0.12); },
    sparkle() { if (!this.enabled) return; const t = ac().currentTime; [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, t + i * 0.06, 0.25, 'sine', 0.1)); },
    fanfare() {
      if (!this.enabled) return; const t = ac().currentTime;
      [[523, 0], [659, 0.12], [784, 0.24], [1046, 0.4]].forEach(([f, d]) => { tone(f, t + d, 0.5, 'triangle', 0.2); tone(f / 2, t + d, 0.5, 'sine', 0.12); });
      noise(t + 0.4, 0.4, 0.05);
    },
    listenStart() { if (!this.enabled) return; const t = ac().currentTime; tone(988, t, 0.08, 'sine', 0.15); tone(1318, t + 0.08, 0.12, 'sine', 0.15); }
  };

  // =================== 노래 연주 ===================
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function freq(n) { const m = /^([A-G])(#?)(\d)$/.exec(n); const midi = 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] ? 1 : 0); return 440 * Math.pow(2, (midi - 69) / 12); }

  function xylo(f, t, dur, out) {
    tone(f, t, Math.min(1.2, dur + 0.4), 'sine', 0.22, out);
    tone(f * 4, t, 0.18, 'sine', 0.05, out);
    tone(f * 2, t, 0.4, 'triangle', 0.05, out);
  }

  const Music = {
    /** 노래 재생. onToken(lineIdx, tokIdx) 가사 하이라이트용. 반환: {stop(), done:Promise} */
    play(song, onToken) {
      const a = ac();
      const out = a.createGain(); out.gain.value = 0.9; out.connect(a.destination);
      const spb = 60 / song.bpm;
      let t = a.currentTime + 0.6;
      const t0 = t;
      const timers = [];
      // 4박 카운트인 (똑딱)
      for (let i = 0; i < 2; i++) tone(1200, a.currentTime + 0.05 + i * spb * 0.5, 0.05, 'square', 0.05, out);
      let beat = 0;
      song.lines.forEach((line, li) => {
        line.forEach((tok, ti) => {
          const [, n, b] = tok;
          const f = freq(n);
          xylo(f, t, b * spb, out);
          timers.push(setTimeout(() => onToken && onToken(li, ti), (t - a.currentTime) * 1000));
          t += b * spb;
        });
      });
      // 반주: 박마다 베이스와 하이햇
      const total = t - t0;
      const bassNotes = ['C3', 'G2', 'A2', 'F2'];
      for (let bt = 0; bt * spb < total; bt++) {
        const at = t0 + bt * spb;
        if (bt % 2 === 0) tone(freq(bassNotes[Math.floor(bt / 4) % bassNotes.length]), at, spb * 1.6, 'triangle', 0.13, out);
        noise(at + spb / 2, 0.05, 0.025);
        beat++;
      }
      let stopped = false;
      let resolveDone;
      const done = new Promise((r) => (resolveDone = r));
      timers.push(setTimeout(() => resolveDone(), (t - a.currentTime) * 1000 + 600));
      return {
        done,
        stop() {
          if (stopped) return; stopped = true;
          timers.forEach(clearTimeout);
          out.gain.setTargetAtTime(0, a.currentTime, 0.05);
          setTimeout(() => out.disconnect(), 400);
          resolveDone();
        }
      };
    }
  };

  window.HFAudio = { Voice, SFX, Music, ac };
})();
