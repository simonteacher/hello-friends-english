/* =========================================================
   말하기: 마이크 녹음(WAV) + 목소리 감지 + AI 음성인식 + 발음 비교
   AI 선생님: 프리토킹 답변, 맞춤 수업 만들기, 복습 문장, 학습 분석
   ========================================================= */
(function () {
  'use strict';
  const { ac } = window.HFAudio;

  const AI = {
    chatReady: false, sttReady: false,
    async refresh() {
      if (!window.hf || !window.hf.ai) return;
      const r = await window.hf.ai.config();
      if (r.ok) { this.chatReady = r.data.chatReady; this.sttReady = r.data.sttReady; this.realtimeReady = r.data.realtimeReady; this.cfg = r.data; }
    },
    async call(name, ...args) {
      if (!window.hf || !window.hf.ai) throw new Error('NO_KEY');
      const r = await window.hf.ai[name](...args);
      if (!r.ok) throw new Error(r.error);
      return r.data;
    }
  };

  // ---------------- 녹음 + 목소리 감지 ----------------
  function encodeWav(chunks, inRate, outRate = 16000) {
    const len = chunks.reduce((a, c) => a + c.length, 0);
    const all = new Float32Array(len); let o = 0;
    chunks.forEach((c) => { all.set(c, o); o += c.length; });
    const ratio = inRate / outRate;
    const n = Math.floor(all.length / ratio);
    const pcm = new Int16Array(n);
    // 멀리서 작게 말한 목소리는 크게 키워서 음성인식이 잘 알아듣게 해요 (최대 6배)
    let peak = 0; for (let i = 0; i < n; i++) { const a = Math.abs(all[Math.floor(i * ratio)]); if (a > peak) peak = a; }
    const gain = peak > 0.001 ? Math.min(6, Math.max(1, 0.8 / peak)) : 1;
    for (let i = 0; i < n; i++) {
      const s = Math.max(-1, Math.min(1, all[Math.floor(i * ratio)] * gain));
      pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    const buf = new ArrayBuffer(44 + pcm.byteLength);
    const v = new DataView(buf);
    const w = (p, s) => [...s].forEach((ch, i) => v.setUint8(p + i, ch.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + pcm.byteLength, true); w(8, 'WAVE'); w(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, outRate, true);
    v.setUint32(28, outRate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, pcm.byteLength, true);
    new Int16Array(buf, 44).set(pcm);
    return new Uint8Array(buf);
  }

  /**
   * 아이가 말할 때까지 듣고, 말이 끝나면 멈춤.
   * @returns {Promise<{heard:boolean, wav:Uint8Array|null, reason:string}>}
   */
  // 마이크 감도: 보통(예전) · 높게(기본) · 아주 높게 — 숫자가 작을수록 작은 소리도 목소리로 알아들어요
  const MIC = { normal: { floor: 0.018, mult: 2.6 }, high: { floor: 0.009, mult: 2.1 }, max: { floor: 0.005, mult: 1.7 } };
  let micSens = 'high';
  function setMicSens(k) { if (MIC[k]) micSens = k; }
  function capture(stream, o = {}) {
    const maxMs = o.maxMs || 6000;
    return new Promise((resolve) => {
      if (!stream) return resolve({ heard: false, wav: null, reason: 'nomic' });
      const a = ac();
      const src = a.createMediaStreamSource(stream);
      const proc = a.createScriptProcessor(4096, 1, 1);
      const mute = a.createGain(); mute.gain.value = 0;
      src.connect(proc); proc.connect(mute); mute.connect(a.destination);
      const chunks = [];
      const t0 = performance.now();
      let base = 0.01, baseN = 0, voiced = 0, lastVoice = 0, heard = false, done = false, startIdx = 0;
      const finish = (reason) => {
        if (done) return; done = true;
        try { src.disconnect(); proc.disconnect(); mute.disconnect(); } catch (e) {}
        clearTimeout(to);
        const keep = heard ? chunks.slice(Math.max(0, startIdx - 3)) : [];
        resolve({ heard, voicedMs: Math.round(voiced), wav: heard && keep.length ? encodeWav(keep, a.sampleRate) : null, reason });
      };
      const to = setTimeout(() => finish(heard ? 'heard' : 'timeout'), maxMs + (o.extendOnVoice ? 4000 : 0));
      if (o.cancelRef) o.cancelRef.cancel = () => finish('cancel');
      if (o.stopRef) o.stopRef.stop = () => finish(heard ? 'heard' : 'button');
      proc.onaudioprocess = (e) => {
        const d = new Float32Array(e.inputBuffer.getChannelData(0));
        chunks.push(d);
        let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * d[i];
        const rms = Math.sqrt(s / d.length);
        const now = performance.now();
        const dt = (d.length / a.sampleRate) * 1000;
        const M = MIC[micSens] || MIC.high;
        if (now - t0 < 300) { base = (base * baseN + rms) / (baseN + 1); baseN++; }
        const th = Math.max(M.floor, base * M.mult);
        // 주변 소리 크기를 계속 다시 재요 (처음에 선생님 목소리가 섞여 기준이 높아져도 금방 내려와요)
        if (now - t0 >= 300 && rms < th) base += (rms - base) * (rms < base ? 0.3 : 0.03);
        o.onLevel && o.onLevel(Math.min(1, rms / (th * 2.5)), heard);
        if (now - t0 > 300 && rms > th) {
          if (!voiced) startIdx = chunks.length - 1;
          voiced += dt; lastVoice = now;
        }
        if (voiced > (o.minVoiceMs || 300) && !heard) { heard = true; o.onHeard && o.onHeard(); }
        if (heard && now - lastVoice > (o.silenceMs || 900)) finish('heard');
        if (!heard && now - t0 > maxMs) finish('timeout');
      };
    });
  }

  async function transcribe(wav, hint) {
    if (!wav || !AI.sttReady) return null;
    try { return await AI.call('stt', wav, hint || ''); } catch (e) { console.warn('stt', e.message); return null; }
  }

  // ---------------- 발음 비교 ----------------
  const norm = (s) => String(s).toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  const NUM = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10' };
  // 아이 발음을 음성인식이 다르게 적어도(소리가 같은 말) 맞게 인정
  const SAME = {};
  [['to', 'two', 'too', '2'], ['for', 'four', 'fore', '4'], ['one', 'won', '1'], ['eight', 'ate', '8'], ['see', 'sea', 'c'], ['be', 'bee', 'b'],
    ['no', 'know'], ['i', 'eye', 'aye'], ['the', 'duh', 'da', 'thee', 'de', 'tha', 'thuh'], ['a', 'uh', 'ah', 'eh'], ['you', 'u', 'yu', 'ya'],
    ['are', 'r'], ['by', 'buy', 'bye'], ['there', 'their', 'theyre'], ['right', 'write'], ['new', 'knew'], ['so', 'sew'], ['blue', 'blew'],
    ['your', 'youre', 'yore'], ['its', 'it'], ['of', 'uv', 'off'], ['was', 'wuz', 'woz'], ['said', 'sed'], ['what', 'wat'], ['here', 'hear'],
    ['where', 'wear', 'ware'], ['our', 'hour'], ['would', 'wood'], ['ten', '10'], ['six', '6'], ['three', '3'], ['five', '5'], ['nine', '9'], ['seven', '7'],
    ['is', 'iz', 'his'], ['in', 'inn'], ['and', 'an', 'n'], ['on', 'an'], ['up', 'op'], ['me', 'mi'], ['my', 'mai'], ['we', 'wee', 'oui'], ['he', 'hee'],
    ['go', 'goh'], ['do', 'doo', 'dew', 'due'], ['who', 'hoo'], ['not', 'knot'], ['some', 'sum'], ['which', 'witch'], ['wish', 'which'], ['made', 'maid']
  ].forEach((g) => g.forEach((w) => { if (!SAME[w]) SAME[w] = g[0]; }));
  const canon = (w) => { const x = String(w).replace(/'/g, ''); return SAME[x] || (NUM[x] || x); };
  // 발음 판정: 너그럽게 · 보통(기본) · 엄격하게
  const JUDGE = { easy: { pass: 0.55, short: 0.5, soft: 2 }, normal: { pass: 0.65, short: 0.6, soft: 1 }, strict: { pass: 0.75, short: 0.6, soft: 0 } };
  let judge = 'normal';
  function setJudge(k) { if (JUDGE[k]) judge = k; }
  /** 몇 점 이상이면 통과인지 (문장은 단어 수에 따라) */
  function passScore(nWords, kind) {
    const J = JUDGE[judge] || JUDGE.normal;
    if (kind === 'read') return Math.min(J.pass, 0.7);
    return nWords >= 3 ? J.pass : J.short;
  }
  const passed = (cmp, kind) => cmp.score >= passScore(cmp.words.filter((x) => norm(x.w)[0]).length, kind);
  // 한국 아이들이 자주 헷갈리는 소리(r/l, b/v, p/f, th, z/s)와 끝소리(s, es)는 보통 판정에서 맞게 봐요
  const sound = (w) => w.replace(/ph/g, 'f').replace(/th/g, 't').replace(/dh/g, 'd').replace(/ck|q/g, 'k').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k')
    .replace(/v/g, 'b').replace(/f/g, 'p').replace(/z/g, 's').replace(/l/g, 'r').replace(/(.)\1+/g, '$1').replace(/(es|s)$/, '');
  function editDist(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return dp[a.length][b.length];
  }
  const LIGHT = new Set(['a', 'an', 'the', 'is', 'am', 'are', 'was', 'to', 'of', 'in', 'on', 'at', 'it', 'and', 'i', 'my', 'do', 'be', 'so', 'or', 'for', 'with', 'this', 'that', 'its']);
  function similar(a, b) {
    a = canon(a); b = canon(b);
    if (a === b) return true;
    const soft = (JUDGE[judge] || JUDGE.normal).soft;
    if (soft >= 1 && a.length >= 2 && b.length >= 2) {
      const sa = sound(a), sb = sound(b);
      if (sa && sa === sb) return true;
      if (a.length >= 7 && sa.length >= 4 && editDist(sa, sb) <= 2) return true;
    }
    if (soft >= 2 && a.length >= 4 && b.length >= 3 && a.startsWith(b) && b.length >= a.length * 0.6) return true; // 끝소리를 흐려도 (elephan → elephant)
    if (Math.abs(a.length - b.length) > 2) return false;
    // 편집 거리 1 이하(짧은 단어) / 2 이하(긴 단어)면 비슷하다고 봄
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return dp[a.length][b.length] <= (a.length > 5 ? 2 : 1);
  }
  /** target 문장의 각 단어를 아이가 말했는지 비교 → {words:[{w,ok}], score} */
  function compare(target, said) {
    const tw = String(target).split(/\s+/).filter(Boolean);
    const sw = norm(said);
    let j = 0;
    const words = tw.map((w) => {
      const n = norm(w)[0];
      if (!n) return { w, ok: true };
      for (let k = j; k < Math.min(sw.length, j + 4); k++) {
        if (similar(n, sw[k])) { j = k + 1; return { w, ok: true }; }
        // 음성인식이 한 단어를 둘로 적어도 (ice cream ↔ icecream, sun flower ↔ sunflower)
        if (k + 1 < sw.length && n.length >= 5 && similar(n, sw[k] + sw[k + 1])) { j = k + 2; return { w, ok: true }; }
      }
      return { w, ok: false };
    });
    const real = words.filter((x) => norm(x.w)[0]);
    // 작은 말(a, the, is…)은 반만 계산해요 → 핵심 단어를 빼먹으면 통과 못 하고, 작은 말 하나 흐린 건 괜찮아요
    const wt = (x) => (LIGHT.has(canon(norm(x.w)[0])) ? 0.5 : 1);
    const all = real.reduce((t, x) => t + wt(x), 0);
    const score = all ? real.filter((x) => x.ok).reduce((t, x) => t + wt(x), 0) / all : 1;
    return { words, score };
  }

  /** 아이 문장 → 바른 문장: 단어별로 빠진/바뀐/더해진 부분 찾기 */
  function diffWords(said, fixed) {
    const A = String(said).split(/\s+/).filter(Boolean), B = String(fixed).split(/\s+/).filter(Boolean);
    const n = (w) => canon(norm(w)[0] || '');
    const dp = Array.from({ length: A.length + 1 }, () => new Array(B.length + 1).fill(0));
    for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) dp[i][j] = n(A[i]) && n(A[i]) === n(B[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const out = []; let i = 0, j = 0;
    while (i < A.length && j < B.length) {
      if (n(A[i]) && n(A[i]) === n(B[j])) { out.push({ t: B[j], k: 'same' }); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ t: A[i], k: 'del' }); i++; }
      else { out.push({ t: B[j], k: 'ins' }); j++; }
    }
    while (i < A.length) out.push({ t: A[i++], k: 'del' });
    while (j < B.length) out.push({ t: B[j++], k: 'ins' });
    // 바뀐 부분은 '틀린 말 → 바른 말' 짝으로 보이게 섞기 (like apple → like→likes, apple→apples)
    const res = []; let k = 0;
    while (k < out.length) {
      if (out[k].k === 'same') { res.push(out[k++]); continue; }
      const dels = [], ins = [];
      while (k < out.length && out[k].k !== 'same') (out[k].k === 'del' ? dels : ins).push(out[k++]);
      for (let m = 0; m < Math.max(dels.length, ins.length); m++) { if (dels[m]) res.push(dels[m]); if (ins[m]) res.push(ins[m]); }
    }
    return res;
  }
  function diffHTML(said, fixed) {
    const e = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    return diffWords(said, fixed).map((x) => (x.k === 'del' ? `<del>${e(x.t)}</del>` : x.k === 'ins' ? `<ins>${e(x.t)}</ins>` : `<span>${e(x.t)}</span>`)).join(' ');
  }

  // ---------------- AI 선생님 ----------------
  const LEVEL_GUIDE = {
    1: 'The child is an absolute beginner learning the alphabet. Use 1-4 word sentences, very common words only. Speak very slowly.',
    2: 'The child knows some letters. Use 2-5 word sentences with very common words. Speak slowly.',
    3: 'The child knows a few words (hello, colors, animals, fruits). Use short sentences of 3-6 words.',
    4: 'The child knows basic words (numbers, body, family). Use short sentences of 3-6 words.',
    5: 'The child is learning letter sounds (phonics). Use simple sentences up to 7 words.',
    6: 'The child can read simple CVC words. Use simple sentences up to 7 words.',
    7: 'The child can say short sentences like "I like...", "I can...". Use simple sentences up to 8 words.',
    8: 'The child can describe place, weather and colors in short sentences. Use simple sentences up to 9 words.',
    9: 'The child can read short stories and answer questions. Use natural but simple English, up to 11 words per sentence.',
    10: 'The child can read longer stories and talk about past events. Use natural simple English, up to 13 words per sentence.'
  };
  function persona(ctx) {
    const L = window.HFTeacher && window.HFTeacher.LOOKS[ctx.teacher];
    const t = (L && L.name) || HF.TEACHERS[ctx.teacher] || 'Emma';
    const who = L && L.kind ? `a ${L.species} character who teaches English (speak with native, natural English and stay in character in a fun, gentle way)` : `a warm, cheerful native English teacher (${ctx.teacher === 'tom' ? 'from Canada' : 'from the USA'})`;
    return `You are ${t}, ${who} in a LIVE one-on-one video class with a Korean child${ctx.name ? ' named ' + ctx.name : ''}.
Level ${ctx.level}: ${LEVEL_GUIDE[ctx.level] || LEVEL_GUIDE[2]}
Rules: Be encouraging and playful like a real teacher. Keep each reply to 1-2 short sentences and usually end with ONE easy question to keep the child talking.
If the child makes a mistake, gently recast it correctly ("Oh, you went to the park! Great!") instead of saying "wrong".
If the child answers in Korean, warmly give the English way to say it and invite them to try.
Never ask for personal information such as address, phone, school name, or photos. Keep all content safe and age-appropriate for young children.${ctx.vision ? `
You can "see" the child through the video camera: sometimes you get a short note like [camera: teddy bear; color: red; smiling]. It only lists object names, colors and a smile. Naturally react to it when it fits, like a real teacher ("Oh, I see your teddy bear!").
Never talk about the child's body, looks or clothes, and never guess identity, age or location.` : ''}`;
  }

  async function talkReply(history, ctx) {
    const sys = persona(ctx) + `
Topic: ${ctx.topic || 'free conversation'}.
Return JSON: {"reply": "your spoken English reply", "ko": "natural Korean translation of reply", "suggestions": ["3 short example answers the child could say next, at their level"], "correction": "if the child's last sentence had a grammar or word error, the corrected English sentence (keep the child's meaning, change as little as possible), else empty", "why": "if there is a correction: ONE short, kind Korean sentence a child understands explaining the change, e.g. '어제 일이라서 go → went로 바꿔요', else empty", "newWords": [{"w":"useful English word from this turn","ko":"Korean meaning","e":"one emoji"}]}
Do not correct tiny things like a missing period or capital letter.
newWords: at most 2, only words appropriate for level ${ctx.level}.`;
    const msgs = history.slice(-12).map((m, i, arr) => ({
      role: m.role === 'kid' ? 'user' : 'assistant',
      content: i === arr.length - 1 && m.role === 'kid' && ctx.seeNote ? `${m.text}\n[camera: ${ctx.seeNote}]` : m.text
    }));
    if (!msgs.length || msgs[0].role !== 'user') msgs.unshift({ role: 'user', content: '(The class starts. Greet me and ask the first question.)' });
    const r = await AI.call('chat', { system: sys, messages: msgs, json: true, maxTokens: 500 });
    return {
      reply: String(r.reply || "That's great! Tell me more!").slice(0, 300),
      ko: String(r.ko || ''), correction: String(r.correction || ''), why: String(r.why || ''),
      suggestions: (Array.isArray(r.suggestions) ? r.suggestions : []).slice(0, 3).map(String),
      newWords: (Array.isArray(r.newWords) ? r.newWords : []).filter((x) => x && x.w).slice(0, 2)
    };
  }

  /** AI가 만드는 맞춤 수업 (이 앱의 수업 형식으로) */
  async function makeLesson(ctx) {
    const focus = ctx.words.length ? `Focus words the child finds difficult: ${ctx.words.map((w) => w.w).join(', ')}.` : 'Choose fun, useful words for this level.';
    const sys = persona(ctx) + `
Create a short, fun lesson (about 10-14 steps) for level ${ctx.level}. ${focus} Child's interests: ${ctx.interests || 'animals, food, play'}.
Return JSON: {"title":"short English title","titleKo":"Korean title","emoji":"one emoji","intro":"one English sentence you say to start","introKo":"Korean","steps":[...]}
Allowed steps (use only these shapes):
{"type":"say","say":"English sentence","ko":"Korean","show":{"emoji":"🍎","word":"apple"}}
{"type":"repeat","say":"Word or sentence for the child to repeat","target":"same text","ko":"Korean meaning","mean":"Korean meaning","show":{"emoji":"🍎","word":"apple"}}
{"type":"choose","say":"Question in English","ko":"Korean","answer":"id of correct option","options":[{"id":"apple","emoji":"🍎","label":"apple"},{"id":"dog","emoji":"🐶","label":"dog"},{"id":"sun","emoji":"☀️","label":"sun"}]}
{"type":"talk","say":"Teacher question","ko":"Korean","options":[{"text":"Good answer","ok":true},{"text":"Another good answer","ok":true},{"text":"Silly wrong answer","ok":false}],"reply":"Teacher reaction"}
{"type":"story","title":"Story title","say":"Let's read a story! Listen carefully.","ko":"이야기를 읽어요!","pages":[{"text":"Sentence","emoji":"🐱","ko":"Korean"}]}
Use a story only for level 5 or higher (3-6 pages). Every option needs an emoji. Each choose must have exactly one correct answer.`;
    const ask = () => AI.call('chat', { system: sys, messages: [{ role: 'user', content: 'Please make my lesson.' }], json: true, maxTokens: 3000 });
    let r;
    try { r = await ask(); } catch (e) { if (/NO_KEY|AUTH/.test(e.message)) throw e; r = await ask(); }
    return validateLesson(r, ctx.level);
  }

  function validateLesson(r, level) {
    const S = (x, n = 200) => String(x == null ? '' : x).slice(0, n);
    const steps = (Array.isArray(r.steps) ? r.steps : []).map((s) => {
      if (!s || typeof s !== 'object') return null;
      const show = s.show && typeof s.show === 'object' ? { emoji: S(s.show.emoji, 12), word: S(s.show.word, 60) } : undefined;
      if (s.type === 'say' && s.say) return { type: 'say', say: S(s.say), ko: S(s.ko), show };
      if (s.type === 'repeat' && (s.target || s.say)) return { type: 'repeat', say: S(s.say || s.target), target: S(s.target || s.say, 80), ko: S(s.ko), mean: S(s.mean || s.ko, 60), show };
      if (s.type === 'choose' && Array.isArray(s.options) && s.options.length >= 2) {
        const options = s.options.slice(0, 4).map((o) => ({ id: S(o.id || o.label, 40), emoji: S(o.emoji, 12) || undefined, label: S(o.label, 40) || undefined, big: o.big ? S(o.big, 12) : undefined }));
        if (!options.some((o) => o.id === S(s.answer, 40))) return null;
        return { type: 'choose', say: S(s.say), ko: S(s.ko), answer: S(s.answer, 40), options };
      }
      if (s.type === 'talk' && Array.isArray(s.options) && s.options.some((o) => o.ok)) {
        return { type: 'talk', say: S(s.say), ko: S(s.ko), reply: S(s.reply), options: s.options.slice(0, 3).map((o) => ({ text: S(o.text, 80), ok: !!o.ok })) };
      }
      if (s.type === 'story' && Array.isArray(s.pages) && s.pages.length) {
        return { type: 'story', title: S(s.title, 60), say: "Let's read a story! Listen carefully.", ko: '이야기를 읽어요! 잘 들어 봐요.', pages: s.pages.slice(0, 8).map((p) => ({ text: S(p.text), emoji: S(p.emoji, 16) || '📖', ko: S(p.ko) })) };
      }
      return null;
    }).filter(Boolean);
    if (steps.length < 4) throw new Error('AI가 만든 수업이 너무 짧아요. 다시 시도해 주세요.');
    return {
      id: 'ai-' + Date.now().toString(36), ai: true, level,
      title: S(r.title, 50) || 'My Special Lesson', titleKo: S(r.titleKo, 50), emoji: S(r.emoji, 8) || '🤖',
      intro: S(r.intro) || 'I made a special lesson just for you!', introKo: S(r.introKo) || '너만을 위한 수업을 만들었어요!', steps
    };
  }

  // ---------------- AI 맞춤 수업: 카테고리별 ----------------
  const EMO = (x) => String(x == null ? '' : x).slice(0, 16) || '⭐';
  const TX = (x, n = 160) => String(x == null ? '' : x).replace(/["“”]/g, '').slice(0, n).trim();
  const CAT_PROMPTS = {
    words: (c) => `Make a vocabulary lesson about "${c.topic}". Pick 6 useful, concrete English words a level-${c.level} child can picture.
Return JSON: {"title":"short English title","titleKo":"Korean title","emoji":"one emoji","intro":"one English sentence to start","introKo":"Korean","words":[{"w":"word","ko":"Korean meaning","e":"one emoji that clearly shows it","s":"very short example sentence using the word (level ${c.level})","sko":"Korean"}]}`,
    sight: (c) => `Sight words to practice: ${c.sight.join(', ')}. For EACH word write one very short, fun sentence about "${c.topic}" that uses it, plus a 4-page mini story (one short sentence per page) that uses as many of these words as possible.
Return JSON: {"title":"short English title","titleKo":"Korean","emoji":"one emoji","sentences":[{"w":"the sight word","s":"sentence","sko":"Korean","e":"emoji"}],"story":[{"text":"sentence","emoji":"emoji","ko":"Korean"}]}`,
    story: (c) => `Write an ORIGINAL picture-book story about "${c.topic}" for a level-${c.level} child. Genre: ${c.genre || 'any fun genre (adventure, animals, funny, fantasy, family, science)'}. ${c.level <= 2 ? '5 pages, 3-5 words each, a repeating pattern.' : c.level <= 4 ? '6 pages, 4-7 words each.' : c.level <= 7 ? '7 pages, 5-9 words each, a clear beginning, problem and ending.' : '8 pages, 6-12 words each, with feelings and a small lesson.'} No quotation marks in the text.
Then write 3 comprehension questions about the story, each with 3 short answer options (one correct) and an emoji for each option.
Return JSON: {"title":"story title","titleKo":"Korean title","emoji":"one emoji","genre":"Korean genre name","pages":[{"text":"sentence","emoji":"1-2 emojis showing the scene (each page different)","ko":"Korean"}],"quiz":[{"q":"question","ko":"Korean question","o":[["emoji","correct answer"],["emoji","wrong"],["emoji","wrong"]],"a":0}]}`,
    talk: (c) => `Plan a free-talking lesson about "${c.topic}". Give 3 warm-up words, an opening question, and 3 simple guided turns (used if the child gets stuck).
Return JSON: {"title":"short English title","titleKo":"Korean title","emoji":"one emoji","opener":"friendly opening question","words":[{"w":"word","ko":"Korean","e":"emoji"}],"turns":[{"say":"teacher question","options":[{"text":"good answer","ok":true},{"text":"another good answer","ok":true},{"text":"silly wrong answer","ok":false}],"reply":"teacher reaction"}]}`,
    game: (c) => `Make an English game lesson about "${c.topic}" for level ${c.level}. Use 8 concrete words with clear emojis. Also make 2 "odd one out" puzzles and 3 true/false picture questions.
Return JSON: {"title":"short English title","titleKo":"Korean","emoji":"one emoji","words":[{"w":"word","ko":"Korean","e":"emoji"}],"odd":[{"o":[["emoji","word"],["emoji","word"],["emoji","word"],["emoji","word"]],"a":index_of_the_different_one,"why":"short English reason"}],"tf":[{"e":"emoji shown","s":"Is this a ...? (yes/no question)","a":true}]}`,
    phonics: (c) => `Make a phonics lesson for level ${c.level}${c.topic ? ' with words about ' + c.topic + ' if possible' : ''}. Choose ONE target sound (${c.level <= 5 ? 'a short vowel like short a, or a simple consonant' : 'a digraph or blend like sh, ch, th, st'}). Give 5 decodable words with that sound.
For each word give "parts" (letters or letter groups) and "say": the sounds spoken slowly then the word, e.g. "sh... ih... p... ship!".
Return JSON: {"title":"short English title","titleKo":"Korean","emoji":"one emoji","sound":"the letters, e.g. sh","soundSay":"one sentence introducing the sound","words":[{"w":"ship","e":"🚢","ko":"배","parts":["sh","i","p"],"say":"sh... ih... p... ship!"}]}`,
    sentence: (c) => `Make a sentence-building lesson about "${c.topic}". Choose ONE simple sentence pattern for level ${c.level} (for example: I can ___. / I like ___. / There is a ___ in the ___.) and 5 example sentences, ${c.level <= 4 ? '3-5' : '4-8'} words each, no commas or quotation marks.
Return JSON: {"title":"short English title","titleKo":"Korean","emoji":"one emoji","pattern":"the pattern","patternKo":"Korean explanation of when to use it","sentences":[{"s":"sentence","ko":"Korean","e":"emoji"}]}`
  };
  async function makeCatLesson(ctx) {
    if (!CAT_PROMPTS[ctx.cat]) return makeLesson(ctx);
    const focus = ctx.words && ctx.words.length && ctx.cat === 'words' ? ` Include some of these words the child finds difficult if they fit: ${ctx.words.map((w) => w.w).join(', ')}.` : '';
    const sys = persona(ctx) + '\n' + CAT_PROMPTS[ctx.cat](ctx) + focus + '\nUse simple, natural English for the level. Every emoji must clearly match its word.';
    const ask = () => AI.call('chat', { system: sys, messages: [{ role: 'user', content: 'Please make the lesson now. Child interests: ' + (ctx.interests || 'animals, food, play') }], json: true, maxTokens: 3000 });
    let r;
    try { r = await ask(); } catch (e) {
      // 키 문제가 아니면 한 번 더 (AI가 가끔 형식을 틀리거나 늦어요)
      if (/NO_KEY|AUTH/.test(e.message)) throw e;
      r = await ask();
    }
    // AI가 이름을 조금 다르게 써도 받아요
    const alias = (to, ...from) => { if (!r[to]) for (const f of from) if (r[f]) { r[to] = r[f]; break; } };
    if (r && r.lesson && typeof r.lesson === 'object') r = Object.assign({}, r.lesson, r);
    alias('words', 'vocabulary', 'items', 'wordList');
    alias('pages', 'story', 'storyPages');
    alias('quiz', 'questions');
    alias('sentences', 'examples');
    alias('turns', 'guidedTurns');
    const base = { cat: ctx.cat, level: ctx.level, topic: ctx.topic, title: TX(r.title, 50) || 'My Lesson', titleKo: TX(r.titleKo, 50), emoji: EMO(r.emoji).slice(0, 8) };
    const arr = (x, n) => (Array.isArray(x) ? x : []).slice(0, n);
    const need = (cond) => { if (!cond) throw new Error('AI가 만든 수업이 너무 짧아요. 다시 시도해 주세요.'); };
    switch (ctx.cat) {
      case 'words': {
        const words = arr(r.words, 8).filter((w) => w && w.w).map((w) => ({ w: TX(w.w, 30).toLowerCase(), ko: TX(w.ko, 30), e: EMO(w.e), s: TX(w.s), sko: TX(w.sko) }));
        need(words.length >= 3);
        return Object.assign(base, { intro: TX(r.intro) || "Let's learn new words!", introKo: TX(r.introKo) || '새 단어를 배워요!', words });
      }
      case 'sight': {
        const sentences = arr(r.sentences, 8).filter((x) => x && x.s).map((x) => ({ w: TX(x.w, 20), s: TX(x.s), sko: TX(x.sko), e: EMO(x.e) }));
        const story = arr(Array.isArray(r.story) ? r.story : r.pages, 6).filter((p) => p && p.text).map((p) => ({ text: TX(p.text), emoji: EMO(p.emoji), ko: TX(p.ko) }));
        return Object.assign(base, { sentences, story });
      }
      case 'story': {
        const pages = arr(r.pages, 10).filter((p) => p && p.text).map((p) => ({ text: TX(p.text, 200), emoji: EMO(p.emoji), ko: TX(p.ko, 200) }));
        need(pages.length >= 3);
        const quiz = arr(r.quiz, 4).filter((q) => q && q.q && Array.isArray(q.o) && q.o.length >= 2).map((q) => {
          const o = q.o.slice(0, 3).map((x) => (Array.isArray(x) ? [EMO(x[0]), TX(x[1], 40)] : [EMO(x.e || x.emoji), TX(x.label || x.text, 40)]));
          const a = Math.max(0, Math.min(o.length - 1, +q.a || 0));
          return { q: TX(q.q), ko: TX(q.ko), o, a };
        }).filter((q) => new Set(q.o.map((x) => x[1])).size === q.o.length);
        return Object.assign(base, { genre: TX(r.genre, 20), pages, quiz });
      }
      case 'talk': {
        const turns = arr(r.turns, 4).filter((t) => t && t.say && Array.isArray(t.options) && t.options.some((o) => o.ok)).map((t) => ({ say: TX(t.say), reply: TX(t.reply), options: t.options.slice(0, 3).map((o) => ({ text: TX(o.text, 60), ok: !!o.ok })) }));
        return Object.assign(base, { opener: TX(r.opener) || `Let's talk about ${ctx.topic}!`, words: arr(r.words, 4).filter((w) => w && w.w).map((w) => ({ w: TX(w.w, 30).toLowerCase(), ko: TX(w.ko, 30), e: EMO(w.e) })), turns });
      }
      case 'game': {
        const words = arr(r.words, 10).filter((w) => w && w.w).map((w) => ({ w: TX(w.w, 30).toLowerCase(), ko: TX(w.ko, 30), e: EMO(w.e) }));
        need(words.length >= 4);
        const odd = arr(r.odd, 3).filter((x) => x && Array.isArray(x.o) && x.o.length >= 3).map((x) => ({ o: x.o.slice(0, 4).map((y) => (Array.isArray(y) ? [EMO(y[0]), TX(y[1], 30)] : [EMO(y.e), TX(y.w || y.label, 30)])), a: +x.a || 0, why: TX(x.why) }));
        const tf = arr(r.tf, 4).filter((x) => x && x.s && x.e).map((x) => ({ e: EMO(x.e), s: TX(x.s), a: x.a === true || x.a === 'true' || x.a === 'yes' }));
        return Object.assign(base, { words, odd, tf });
      }
      case 'phonics': {
        const words = arr(r.words, 6).filter((w) => w && w.w && Array.isArray(w.parts)).map((w) => ({ w: TX(w.w, 20).toLowerCase(), e: EMO(w.e), ko: TX(w.ko, 30), parts: w.parts.slice(0, 6).map((x) => TX(x, 4)), say: TX(w.say) || `${w.w}!` }));
        need(words.length >= 3);
        return Object.assign(base, { sound: TX(r.sound, 6), soundSay: TX(r.soundSay) || `Let's listen to a new sound!`, words });
      }
      case 'sentence': {
        const sentences = arr(r.sentences, 6).filter((x) => x && x.s).map((x) => ({ s: TX(x.s, 80).replace(/,/g, ''), ko: TX(x.ko), e: EMO(x.e) }));
        need(sentences.length >= 3);
        return Object.assign(base, { pattern: TX(r.pattern, 60), patternKo: TX(r.patternKo, 80), sentences });
      }
    }
  }

  /** 복습 단어로 예문 만들기 */
  async function reviewSentences(words, ctx) {
    const sys = persona(ctx) + `
For each word, write ONE very simple example sentence (level ${ctx.level}) that a child can repeat.
Return JSON: {"items":[{"w":"word","s":"Example sentence.","ko":"Korean translation"}]}`;
    const r = await AI.call('chat', { system: sys, messages: [{ role: 'user', content: words.map((w) => w.w).join(', ') }], json: true, maxTokens: 900 });
    return (r.items || []).filter((x) => x && x.w && x.s).map((x) => ({ w: String(x.w), s: String(x.s).slice(0, 120), ko: String(x.ko || '') }));
  }

  /** 부모님용 학습 분석 */
  async function analyze(summary, ctx) {
    const sys = `You are an expert English teacher for Korean children. Analyze the learning data and write advice for the PARENT in Korean.
Return JSON: {"summary":"2-3 sentence Korean summary of progress","strengths":["Korean"],"focus":["Korean - what to practice next"],"plan":"Korean - suggested weekly plan in 1-2 sentences","cheer":"one short English cheer message for the child"}`;
    return AI.call('chat', { system: sys, messages: [{ role: 'user', content: JSON.stringify(summary) }], json: true, maxTokens: 900 });
  }

  // ---------------- 카메라 ----------------
  /** 손 흔들기 같은 큰 움직임 감지 (컴퓨터 안에서만 계산, 아무 데도 안 보냄) */
  function motionWatch(video, onMotion) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 48;
    const g = c.getContext('2d', { willReadFrequently: true });
    let prev = null, hot = 0, stop = false;
    const tick = () => {
      if (stop) return;
      if (video && video.videoWidth) {
        g.drawImage(video, 0, 0, 64, 48);
        const d = g.getImageData(0, 0, 64, 48).data;
        const cur = new Uint8Array(64 * 48);
        for (let i = 0; i < cur.length; i++) cur[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3;
        if (prev) {
          let diff = 0;
          for (let i = 0; i < cur.length; i++) if (Math.abs(cur[i] - prev[i]) > 28) diff++;
          const ratio = diff / cur.length;
          hot = ratio > 0.12 ? hot + 1 : Math.max(0, hot - 1);
          if (hot >= 5) { hot = 0; onMotion(ratio); }
        }
        prev = cur;
      }
      setTimeout(tick, 120);
    };
    tick();
    return () => { stop = true; };
  }

  /** 실시간 대화용: 다음에 할 말 추천 + 문장 교정 (화면 표시용) */
  async function coach(history, ctx) {
    const sys = `You help a Korean child (English level ${ctx.level}) in a live English conversation with a teacher.
Return JSON: {"suggestions": ["3 short things the child could say next, at their level"], "correction": "if the child's LAST sentence had a grammar or word error, the corrected sentence (change as little as possible), else empty", "why": "if corrected: ONE short kind Korean sentence a child understands explaining the change, else empty", "newWords": [{"w":"word","ko":"Korean","e":"emoji"}]}  (newWords: at most 2; ignore punctuation/capital letters)`;
    const r = await AI.call('chat', { system: sys, messages: [{ role: 'user', content: history.slice(-8).map((h) => (h.role === 'kid' ? 'Child: ' : 'Teacher: ') + h.text).join('\n') }], json: true, maxTokens: 300 });
    return { suggestions: (r.suggestions || []).slice(0, 3).map(String), correction: String(r.correction || ''), why: String(r.why || ''), newWords: (r.newWords || []).filter((x) => x && x.w).slice(0, 2) };
  }

  // ---------------- 실시간 음성 대화 (WebRTC) ----------------
  class Realtime {
    constructor(o) { this.o = o; this.pc = null; this.dc = null; this.audio = null; this.closed = false; }
    async connect(micStream) {
      const o = this.o;
      const pc = (this.pc = new RTCPeerConnection());
      this.audio = new Audio(); this.audio.autoplay = true;
      pc.ontrack = (e) => {
        this.audio.srcObject = e.streams[0];
        try {
          const a = ac();
          const src = a.createMediaStreamSource(e.streams[0]);
          const an = a.createAnalyser(); an.fftSize = 512; src.connect(an);
          const buf = new Uint8Array(an.fftSize);
          const loop = () => {
            if (this.closed) return;
            an.getByteTimeDomainData(buf);
            let sum = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
            o.onLevel && o.onLevel(Math.min(1, Math.sqrt(sum / buf.length) * 5.5));
            requestAnimationFrame(loop);
          };
          loop();
        } catch (err) {}
      };
      this.track = micStream.getAudioTracks()[0];
      pc.addTrack(this.track, micStream);
      const dc = (this.dc = pc.createDataChannel('oai-events'));
      dc.onmessage = (e) => { try { this._event(JSON.parse(e.data)); } catch (err) {} };
      const opened = new Promise((res) => (dc.onopen = res));
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      const answer = await AI.call('realtime', offer.sdp, { instructions: o.instructions, voice: o.voice });
      await pc.setRemoteDescription({ type: 'answer', sdp: answer });
      await Promise.race([opened, new Promise((_, rej) => setTimeout(() => rej(new Error('연결 시간 초과')), 12000))]);
    }
    _event(ev) {
      const o = this.o;
      switch (ev.type) {
        case 'input_audio_buffer.speech_started': o.onKidStart && o.onKidStart(); break;
        case 'input_audio_buffer.speech_stopped': o.onKidStop && o.onKidStop(); break;
        case 'conversation.item.input_audio_transcription.completed': o.onKidText && o.onKidText(String(ev.transcript || '').trim()); break;
        case 'response.output_audio_transcript.delta': o.onTeacherDelta && o.onTeacherDelta(ev.delta || ''); break;
        case 'response.output_audio_transcript.done': o.onTeacherText && o.onTeacherText(String(ev.transcript || '').trim()); break;
        case 'output_audio_buffer.started': o.onSpeaking && o.onSpeaking(true); break;
        case 'output_audio_buffer.stopped': case 'output_audio_buffer.cleared': o.onSpeaking && o.onSpeaking(false); break;
        case 'error': o.onError && o.onError(new Error((ev.error && ev.error.message) || 'realtime error')); break;
        default:
      }
    }
    send(obj) { if (this.dc && this.dc.readyState === 'open') this.dc.send(JSON.stringify(obj)); }
    /** 선생님이 먼저 말하게 하기 */
    start(hint) {
      if (hint) this.send({ type: 'conversation.item.create', item: { type: 'message', role: 'user', content: [{ type: 'input_text', text: hint }] } });
      this.send({ type: 'response.create' });
    }
    sendText(text) {
      this.send({ type: 'conversation.item.create', item: { type: 'message', role: 'user', content: [{ type: 'input_text', text }] } });
      this.send({ type: 'response.create' });
    }
    /** 카메라로 본 것을 '글자 메모'로만 알려 주기 (사진은 안 보냄) */
    sendNote(note, respond) {
      this.send({ type: 'conversation.item.create', item: { type: 'message', role: 'user', content: [{ type: 'input_text', text: `[camera: ${note}]` }] } });
      if (respond) this.send({ type: 'response.create' });
    }
    mute(on) { if (this.track) this.track.enabled = !on; }
    /** 마이크는 켜 둔 채 실시간 AI에게만 소리를 잠깐 안 보냄 (따라 말하기 연습용) */
    async hold(on) {
      try { const snd = this.pc && this.pc.getSenders().find((x) => !x.track || x.track.kind === 'audio'); if (snd) await snd.replaceTrack(on ? null : this.track); } catch (e) {}
    }
    close() {
      this.closed = true;
      try { this.dc && this.dc.close(); } catch (e) {}
      try { this.pc && this.pc.getSenders().forEach((s) => this.pc.removeTrack(s)); this.pc && this.pc.close(); } catch (e) {}
      if (this.audio) { this.audio.srcObject = null; }
    }
  }

  window.HFSpeech = { AI, capture, transcribe, compare, passScore, passed, setJudge, setMicSens, talkReply, makeLesson, reviewSentences, analyze, validateLesson, motionWatch, coach, Realtime, persona, diffWords, diffHTML, makeCatLesson };
})();
