/* =========================================================
   패드(아이패드·안드로이드 탭)용 연결 장치
   - Windows 프로그램(Electron)에서는 아무 일도 하지 않아요.
   - 웹앱에서는 Electron이 하던 일(AI 호출, 업데이트 확인, 확인창)을 브라우저에서 대신 해요.
   - 아이 사진은 여기서도 절대 보내지 않아요. (보내는 코드 자체가 없음)
   ========================================================= */
(function () {
  'use strict';

  // ---------- iPad/안드로이드: 첫 터치에서 소리 켜기 (브라우저 정책) ----------
  let unlocked = false;
  function unlockAudio() {
    if (unlocked) return; unlocked = true;
    try {
      if (window.HFAudio) { const a = window.HFAudio.ac(); const b = a.createBuffer(1, 1, 22050); const s = a.createBufferSource(); s.buffer = b; s.connect(a.destination); s.start(0); }
      if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }
      // 선생님 목소리용 공용 플레이어를 첫 터치 때 깨워 둠 (아이패드 정책)
      if (window.HFAudio && window.HFAudio.Voice) {
        const el = window.HFAudio.Voice.player();
        el.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
        const p = el.play(); if (p && p.catch) p.catch(() => {});
      }
    } catch (e) {}
  }
  ['pointerdown', 'touchend', 'keydown'].forEach((ev) => window.addEventListener(ev, unlockAudio, { capture: true, passive: true }));

  if (window.hf) return; // Windows 프로그램이면 여기서 끝

  const IS_WEB = /^https?:/.test(location.protocol);
  window.HF_WEB = true;

  // ---------- AI 설정 (이 기기에만 저장) ----------
  const CFG_KEY = 'hello-friends-ai';
  const DEFAULT_MODELS = {
    openaiChat: 'gpt-4.1-mini', openaiStt: 'gpt-4o-mini-transcribe', openaiTts: 'gpt-4o-mini-tts',
    claudeChat: 'claude-haiku-5-5', openaiRealtime: 'gpt-realtime-mini', openaiRealtimeStt: 'gpt-4o-mini-transcribe',
    groqChat: 'openai/gpt-oss-20b', groqStt: 'whisper-large-v3-turbo', geminiChat: 'gemini-3.5-flash', geminiTts: 'gemini-3.1-flash-tts-preview'
  };
  const GEMINI_VOICES = { emma: 'Leda', tom: 'Puck', kid: 'Kore' };
  const PROVIDERS = ['openai', 'anthropic', 'groq', 'gemini'];
  const OPENAI_VOICES = { emma: 'coral', tom: 'ash', kid: 'fable' };
  const REALTIME_VOICES = { emma: 'marin', tom: 'cedar' };
  // 키를 그대로 두지 않도록 간단히 섞어서 저장 (완벽한 암호화는 아니에요)
  const salt = (() => { let s = localStorage.getItem('hf-salt'); if (!s) { s = Array.from(crypto.getRandomValues(new Uint8Array(16))).map((x) => x.toString(16).padStart(2, '0')).join(''); localStorage.setItem('hf-salt', s); } return s; })();
  const mix = (str) => Array.from(str).map((ch, i) => String.fromCharCode(ch.charCodeAt(0) ^ salt.charCodeAt(i % salt.length))).join('');
  const enc = (s) => (s ? 'x:' + btoa(unescape(encodeURIComponent(mix(s)))) : '');
  const dec = (s) => { try { return s && s.startsWith('x:') ? mix(decodeURIComponent(escape(atob(s.slice(2))))) : ''; } catch (e) { return ''; } };

  function load() {
    let c = {};
    try { c = JSON.parse(localStorage.getItem(CFG_KEY) || '{}'); } catch (e) {}
    return Object.assign({ chatProvider: 'auto', sttProvider: 'auto', ttsProvider: 'auto', realtime: true, geminiTier: 'free', keys: {} }, c, { models: Object.assign({}, DEFAULT_MODELS, c.models || {}) });
  }
  function save(c) { localStorage.setItem(CFG_KEY, JSON.stringify(c)); }
  const key = (p) => dec(load().keys[p]);
  function pickChat() { const c = load(); if (c.chatProvider !== 'auto') return key(c.chatProvider) ? c.chatProvider : null; return ['openai', 'anthropic', 'groq', 'gemini'].find((p) => key(p)) || null; }
  function pickStt() {
    const c = load(); if (c.sttProvider === 'off') return null;
    if (c.sttProvider !== 'auto') return ['openai', 'groq', 'gemini'].includes(c.sttProvider) && key(c.sttProvider) ? c.sttProvider : null;
    return ['openai', 'groq', 'gemini'].find((p) => key(p)) || null;
  }
  function publicConfig() {
    const c = load();
    const mask = (p) => { const k = key(p); return k ? '••••' + k.slice(-4) : ''; };
    return {
      chatProvider: c.chatProvider, sttProvider: c.sttProvider, ttsProvider: c.ttsProvider, models: c.models, realtime: c.realtime !== false,
      keys: { openai: mask('openai'), anthropic: mask('anthropic'), groq: mask('groq'), gemini: mask('gemini') }, geminiTier: c.geminiTier,
      sttWho: pickStt(), chatWho: pickChat(),
      chatReady: !!pickChat(), sttReady: !!pickStt(), realtimeReady: c.realtime !== false && c.sttProvider !== 'off' && !!key('openai'), web: true
    };
  }
  function setConfig(p) {
    const c = load();
    ['chatProvider', 'sttProvider', 'ttsProvider'].forEach((k) => { if (p[k]) c[k] = p[k]; });
    if (typeof p.realtime === 'boolean') c.realtime = p.realtime;
    if (p.geminiTier === 'free' || p.geminiTier === 'paid') c.geminiTier = p.geminiTier;
    if (p.models) c.models = Object.assign({}, c.models, p.models);
    if (p.keys) Object.entries(p.keys).filter(([k]) => PROVIDERS.includes(k)).forEach(([k, v]) => {
      if (v === null) delete c.keys[k];
      else if (typeof v === 'string' && v.trim() && !v.startsWith('••••')) c.keys[k] = enc(v.trim());
    });
    save(c);
    return publicConfig();
  }

  async function jfetch(url, opts, timeout = 45000) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), timeout);
    try {
      const r = await fetch(url, Object.assign({}, opts, { signal: ctl.signal }));
      const text = await r.text();
      if (!r.ok) { let msg = text; try { const j = JSON.parse(text); msg = (j.error && (j.error.message || j.error)) || text; } catch (e) {} throw new Error(`${r.status} ${String(msg).slice(0, 300)}`); }
      return text ? JSON.parse(text) : {};
    } finally { clearTimeout(t); }
  }
  function parseJson(s) {
    const t = String(s).replace(/```(json)?/g, '').trim();
    try { return JSON.parse(t); } catch (e) {}
    const a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e) {} }
    throw new Error('AI 응답을 이해하지 못했어요');
  }
  const msgText = (c) => (typeof c === 'string' ? c : (c && c.text) || '');
  const think = (model, max) => (/gemini-3/i.test(model) ? { thinkingConfig: { thinkingLevel: max > 1000 ? 'low' : 'minimal' } } : {});
  // 무료 등급에서 잠깐 '요청이 많아요(429)'가 나면 몇 초 쉬었다가 한 번 더
  async function retry429(fn) {
    try { return await fn(); } catch (e) {
      if (!/^429\b/.test(String(e.message))) throw e;
      const sec = Math.min(8, Math.max(2, +((String(e.message).match(/retry in ([\d.]+)s/i) || [])[1] || 3)));
      await new Promise((r) => setTimeout(r, sec * 1000));
      return fn();
    }
  }


  async function chatWith(p, req) {
    const m = load().models;
    const sys = req.system + (req.json ? '\nRespond with ONLY a valid JSON object. No markdown, no code fences.' : '');
    const max = req.maxTokens || 600;
    const tmo = max > 1000 ? 150000 : max >= 800 ? 90000 : 40000;
    const msgs = req.messages.map((x) => ({ role: x.role, content: msgText(x.content) }));
    let out = '';
    if (p === 'openai') {
      const body = { model: m.openaiChat, messages: [{ role: 'system', content: sys }].concat(msgs), max_completion_tokens: max };
      if (req.json) body.response_format = { type: 'json_object' };
      const j = await jfetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key('openai') }, body: JSON.stringify(body) }, tmo);
      out = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
    } else if (p === 'groq') {
      const body = { model: m.groqChat, messages: [{ role: 'system', content: sys }].concat(msgs), max_completion_tokens: Math.max(max * 3, 1500) };
      if (/gpt-oss|qwen/i.test(m.groqChat)) body.reasoning_effort = 'low';
      if (req.json) body.response_format = { type: 'json_object' };
      const j = await jfetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key('groq') }, body: JSON.stringify(body) }, tmo);
      out = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
    } else if (p === 'gemini') {
      const body = {
        systemInstruction: { parts: [{ text: sys }] },
        contents: msgs.map((x) => ({ role: x.role === 'assistant' ? 'model' : 'user', parts: [{ text: x.content }] })),
        generationConfig: Object.assign({ maxOutputTokens: Math.max(max * 4, 2048) }, think(m.geminiChat, max), req.json ? { responseMimeType: 'application/json' } : {})
      };
      const j = await retry429(() => jfetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m.geminiChat)}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key('gemini') }, body: JSON.stringify(body) }, tmo));
      const cand = (j.candidates || [])[0] || {};
      out = ((cand.content || { parts: [] }).parts || []).filter((x) => !x.thought).map((x) => x.text || '').join('');
      if (!out.trim()) throw new Error(`Gemini가 빈 답을 보냈어요 (${cand.finishReason || (j.promptFeedback && j.promptFeedback.blockReason) || 'EMPTY'})`);
    } else {
      const j = await jfetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': key('anthropic'), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify({ model: m.claudeChat, system: sys, max_tokens: max, messages: msgs })
      }, tmo);
      out = (j.content || []).filter((x) => x.type === 'text').map((x) => x.text).join('');
    }
    return req.json ? parseJson(out) : out.trim();
  }

  // 키가 틀렸거나(401/403) 서버가 잠깐 안 될 때 → 다른 키로 자동으로 넘어가기
  const NAMES_KO = { openai: 'OpenAI', anthropic: 'Claude', groq: 'Groq', gemini: 'Gemini' };
  const badKey = {};
  const isAuthErr = (e) => /^(401|403)\b|invalid.{0,20}key|api.?key not valid|authenticat|permission/i.test(String(e && e.message));
  const isTempErr = (e) => /^(408|429|5\d\d)\b|abort|failed to fetch|fetch failed|network|timed? ?out/i.test(String(e && e.message));
  function chatCandidates() {
    const c = load();
    if (c.chatProvider !== 'auto') return key(c.chatProvider) ? [c.chatProvider] : [];
    return ['openai', 'anthropic', 'groq', 'gemini'].filter((p) => key(p));
  }
  async function chat(req) {
    const list = chatCandidates();
    if (!list.length) throw new Error('NO_KEY');
    const fresh = list.filter((p) => !(badKey[p] && Date.now() - badKey[p] < 10 * 60000));
    let last;
    for (const p of (fresh.length ? fresh : list)) {
      try { const r = await chatWith(p, req); delete badKey[p]; return r; }
      catch (e) {
        last = e;
        if (isAuthErr(e)) { badKey[p] = Date.now(); last = new Error(`AUTH ${NAMES_KO[p]} 키가 맞지 않아요 (${String(e.message).slice(0, 60)})`); continue; }
        if (isTempErr(e)) continue;
        throw e;
      }
    }
    throw last;
  }
  async function testKeys() {
    const out = {};
    for (const p of ['groq', 'openai', 'anthropic', 'gemini']) {
      if (!key(p)) continue;
      try { await chatWith(p, { system: 'You are a test.', messages: [{ role: 'user', content: 'Say "Hi" only.' }], maxTokens: 20 }); out[p] = 'OK'; delete badKey[p]; }
      catch (e) { out[p] = (isAuthErr(e) ? '키가 틀렸거나 만료됐어요 · ' : '') + String(e.message).slice(0, 80); }
    }
    return out;
  }

  const b64 = (bytes) => { let bin = ''; const u = new Uint8Array(bytes); for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(bin); };
  async function stt(wavBytes, hint) {
    const who = pickStt();
    if (!who) throw new Error('NO_KEY');
    if (who === 'groq') {
      const fd = new FormData();
      fd.append('file', new Blob([wavBytes], { type: 'audio/wav' }), 'speech.wav');
      fd.append('model', load().models.groqStt); fd.append('language', 'en'); fd.append('response_format', 'json');
      fd.append('prompt', 'A young child is speaking simple English to a teacher.' + (hint ? ' The child is practicing: ' + String(hint).slice(0, 120) + '.' : ''));
      const j = await retry429(() => jfetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + key('groq') }, body: fd }, 20000));
      return (j.text || '').trim();
    }
    if (who === 'gemini') {
      const body = { contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'audio/wav', data: b64(wavBytes) } }, { text: 'Transcribe exactly what the child says in English. Output only the words. If there is no speech, output nothing.' + (hint ? ' The child was asked to say: ' + String(hint).slice(0, 120) + '. If what you hear sounds like that, spell it the same way.' : '') }] }], generationConfig: Object.assign({ maxOutputTokens: 400 }, think(load().models.geminiChat, 100)) };
      const j = await retry429(() => jfetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(load().models.geminiChat)}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key('gemini') }, body: JSON.stringify(body) }, 20000));
      return ((((j.candidates || [])[0] || {}).content || { parts: [] }).parts || []).map((x) => x.text || '').join('').trim();
    }
    const fd = new FormData();
    fd.append('file', new Blob([wavBytes], { type: 'audio/wav' }), 'speech.wav');
    fd.append('model', load().models.openaiStt);
    fd.append('language', 'en');
    fd.append('prompt', 'A young child is speaking simple English to a teacher.' + (hint ? ' The child is practicing: ' + String(hint).slice(0, 120) + '.' : ''));
    const j = await jfetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + key('openai') }, body: fd }, 20000);
    return (j.text || '').trim();
  }

  // 패드에서는 무료 Edge 음성을 쓸 수 없어서: OpenAI 음성(키가 있을 때) → 없으면 기기 기본 음성
  function wavFromPcm(pcm, rate = 24000) {
    const buf = new ArrayBuffer(44 + pcm.length); const v = new DataView(buf);
    const w = (o, str) => { for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + pcm.length, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, pcm.length, true);
    new Uint8Array(buf, 44).set(pcm); return new Uint8Array(buf);
  }
  async function ttsGemini(text, voice) {
    const j = await jfetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(load().models.geminiTts)}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key('gemini') },
      body: JSON.stringify({ contents: [{ parts: [{ text: (voice === 'kid' ? 'Say cheerfully like a young child: ' : 'Say warmly and clearly like a friendly teacher: ') + text }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: GEMINI_VOICES[voice] || 'Leda' } } } } })
    });
    const part = ((((j.candidates || [])[0] || {}).content || { parts: [] }).parts || []).find((x) => x.inlineData);
    if (!part) return null;
    const raw = atob(part.inlineData.data); const pcm = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) pcm[i] = raw.charCodeAt(i);
    return { mime: 'audio/wav', data: wavFromPcm(pcm) };
  }
  async function tts(text, voice) {
    const c = load();
    if (c.ttsProvider === 'system') return null;
    if ((c.ttsProvider === 'gemini' || !key('openai')) && key('gemini')) { try { return await ttsGemini(text, voice); } catch (e) { if (!key('openai')) return null; } }
    if (!key('openai')) return null;
    const r = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key('openai') },
      body: JSON.stringify({ model: c.models.openaiTts, voice: OPENAI_VOICES[voice] || 'coral', input: text, response_format: 'mp3',
        instructions: voice === 'kid' ? 'Speak like a cheerful young child.' : 'Speak like a warm, cheerful native English teacher talking to a young child. Clear and a little slow.' })
    });
    if (!r.ok) return null;
    return { mime: 'audio/mpeg', data: new Uint8Array(await r.arrayBuffer()) };
  }

  async function realtimeCall(sdp, opts = {}) {
    if (!key('openai')) throw new Error('NO_KEY');
    const m = load().models;
    const session = {
      type: 'realtime', model: m.openaiRealtime, instructions: String(opts.instructions || '').slice(0, 6000), output_modalities: ['audio'],
      audio: {
        input: { transcription: { model: m.openaiRealtimeStt, language: 'en' }, turn_detection: { type: 'server_vad', silence_duration_ms: 800, prefix_padding_ms: 300, create_response: true, interrupt_response: true }, noise_reduction: { type: 'near_field' } },
        output: { voice: REALTIME_VOICES[opts.voice] || 'marin' }
      }
    };
    const fd = new FormData();
    fd.set('sdp', sdp);
    fd.set('session', JSON.stringify(session));
    const r = await fetch('https://api.openai.com/v1/realtime/calls', { method: 'POST', headers: { Authorization: 'Bearer ' + key('openai') }, body: fd });
    const text = await r.text();
    if (!r.ok) throw new Error(`${r.status} ${text.slice(0, 300)}`);
    return text;
  }

  async function test() {
    const r = { chat: null, stt: pickStt() ? 'ready' : 'none', tts: null, keys: await testKeys() };
    try { r.chat = await chat({ system: 'You are a test.', messages: [{ role: 'user', content: 'Say "Hello friend!" only.' }], maxTokens: 30 }); } catch (e) { r.chat = 'ERROR: ' + e.message; }
    try { const t = await tts('Hello! Nice to meet you!', 'emma'); r.tts = t ? `OK (${t.mime}, ${Math.round(t.data.length / 1024)}KB)` : '기기 기본 음성 사용'; } catch (e) { r.tts = 'ERROR: ' + e.message; }
    return r;
  }

  const wrap = (fn) => async (...a) => { try { return { ok: true, data: await fn(...a) }; } catch (e) { return { ok: false, error: String((e && e.message) || e) }; } };

  // ---------- 업데이트 (서비스 워커) ----------
  let updateCb = () => {}, waitingSW = null, currentVersion = 'web';
  fetch('../version.json', { cache: 'no-store' }).then((r) => r.json()).then((j) => { currentVersion = j.version; }).catch(() => {});
  if (IS_WEB && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('../sw.js', { scope: '../' }).then((reg) => {
      const track = (w) => {
        if (!w) return;
        w.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller) {
            waitingSW = w;
            fetch('../version.json', { cache: 'no-store' }).then((r) => r.json()).then((j) => updateCb({ state: 'ready', version: j.version })).catch(() => updateCb({ state: 'ready', version: '새' }));
          }
        });
      };
      if (reg.waiting && navigator.serviceWorker.controller) { waitingSW = reg.waiting; updateCb({ state: 'ready', version: '새' }); }
      reg.addEventListener('updatefound', () => track(reg.installing));
      setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch((e) => console.warn('sw', e));
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloading) { reloading = true; location.reload(); } });
  }

  window.hf = {
    web: true,
    version: async () => currentVersion,
    checkUpdate: async () => {
      try {
        const j = await (await fetch('../version.json', { cache: 'no-store' })).json();
        if (navigator.serviceWorker) { const reg = await navigator.serviceWorker.getRegistration(); if (reg) reg.update(); }
        return { state: 'checked', version: j.version };
      } catch (e) { return { state: 'error', message: e.message }; }
    },
    installUpdate: async () => { if (waitingSW) waitingSW.postMessage('skipWaiting'); else location.reload(); },
    confirm: async (msg) => window.confirm(msg),
    onUpdate: (cb) => { updateCb = cb; },
    ai: {
      config: wrap(() => publicConfig()), setConfig: wrap((p) => setConfig(p)), chat: wrap(chat), stt: wrap(stt),
      tts: wrap(tts), test: wrap(test), realtime: wrap(realtimeCall)
    }
  };
})();
