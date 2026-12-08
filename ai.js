/* =========================================================
   AI 엔진 (메인 프로세스에서만 실행 — API 키는 화면 쪽으로 절대 보내지 않음)
   - 대화(chat): OpenAI / Anthropic Claude / Groq(무료) / Google Gemini
   - 음성 인식(STT): OpenAI / Groq(무료) / Gemini
   - 음성 합성(TTS): Microsoft Edge 신경망(무료, 선생님이 읽을 글자만 보냄) → OpenAI → Gemini
   - 학습 사용: OpenAI·Claude·Groq·Gemini 유료 = 학습에 안 씀 / Gemini 무료 = Google 개선에 쓰일 수 있음(관리자 화면 경고)
   - 아이 사진·영상: 어디에도 보내지 않음 (카메라 분석은 이 컴퓨터 안에서만)
   ========================================================= */
const { app, safeStorage, net } = require('electron');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DEFAULT_MODELS = {
  openaiChat: 'gpt-4.1-mini',
  openaiStt: 'gpt-4o-mini-transcribe',
  openaiTts: 'gpt-4o-mini-tts',
  claudeChat: 'claude-haiku-5-5',
  groqChat: 'openai/gpt-oss-20b',
  groqStt: 'whisper-large-v3-turbo',
  geminiChat: 'gemini-3.5-flash',
  geminiTts: 'gemini-3.1-flash-tts-preview',
  openaiRealtime: 'gpt-realtime-mini',
  openaiRealtimeStt: 'gpt-4o-mini-transcribe'
};
const REALTIME_VOICES = { emma: 'marin', tom: 'cedar' };
const GEMINI_VOICES = { emma: 'Leda', tom: 'Puck', kid: 'Kore' };
const PROVIDERS = ['openai', 'anthropic', 'groq', 'gemini'];
const EDGE_VOICES = { emma: 'en-US-AvaNeural', tom: 'en-US-AndrewNeural', kid: 'en-US-AnaNeural' };
const OPENAI_VOICES = { emma: 'coral', tom: 'ash', kid: 'fable' };

let cfg = null;
const cfgFile = () => path.join(app.getPath('userData'), 'ai-config.json');
const cacheDir = () => path.join(app.getPath('userData'), 'tts-cache');

function enc(s) {
  if (!s) return '';
  if (safeStorage.isEncryptionAvailable()) return 'enc:' + safeStorage.encryptString(s).toString('base64');
  return 'b64:' + Buffer.from(s).toString('base64');
}
function dec(s) {
  if (!s) return '';
  try {
    if (s.startsWith('enc:')) return safeStorage.decryptString(Buffer.from(s.slice(4), 'base64'));
    if (s.startsWith('b64:')) return Buffer.from(s.slice(4), 'base64').toString();
  } catch (e) { return ''; }
  return '';
}

function load() {
  if (cfg) return cfg;
  cfg = { chatProvider: 'auto', sttProvider: 'auto', ttsProvider: 'auto', realtime: true, geminiTier: 'free', keys: {}, models: { ...DEFAULT_MODELS } };
  try {
    const raw = JSON.parse(fs.readFileSync(cfgFile(), 'utf8'));
    cfg = { ...cfg, ...raw, models: { ...DEFAULT_MODELS, ...(raw.models || {}) }, keys: raw.keys || {} };
  } catch (e) { /* 처음 실행 */ }
  return cfg;
}
function save() { fs.writeFileSync(cfgFile(), JSON.stringify(cfg, null, 1)); }
const key = (p) => dec(load().keys[p]);

/** 화면에 보여줄 설정 (키 자체는 숨기고 끝 4자리만) */
function publicConfig() {
  const c = load();
  const mask = (p) => { const k = key(p); return k ? '••••' + k.slice(-4) : ''; };
  return {
    chatProvider: c.chatProvider, sttProvider: c.sttProvider, ttsProvider: c.ttsProvider, models: c.models,
    keys: { openai: mask('openai'), anthropic: mask('anthropic'), groq: mask('groq'), gemini: mask('gemini') }, geminiTier: c.geminiTier,
    sttWho: pickStt(), chatWho: pickChat(),
    realtime: c.realtime !== false,
    chatReady: !!pickChat(), sttReady: !!pickStt(), realtimeReady: c.realtime !== false && c.sttProvider !== 'off' && !!key('openai')
  };
}
function setConfig(p) {
  const c = load();
  ['chatProvider', 'sttProvider', 'ttsProvider'].forEach((k) => { if (p[k]) c[k] = p[k]; });
  if (typeof p.realtime === 'boolean') c.realtime = p.realtime;
  if (p.geminiTier === 'free' || p.geminiTier === 'paid') c.geminiTier = p.geminiTier;
  if (p.models) c.models = { ...c.models, ...p.models };
  if (p.keys) Object.entries(p.keys).filter(([k]) => PROVIDERS.includes(k)).forEach(([k, v]) => {
    if (v === null) delete c.keys[k];
    else if (typeof v === 'string' && v.trim() && !v.startsWith('••••')) c.keys[k] = enc(v.trim());
  });
  save();
  return publicConfig();
}

function pickChat() {
  const c = load();
  if (c.chatProvider !== 'auto') return key(c.chatProvider) ? c.chatProvider : null;
  return ['openai', 'anthropic', 'groq', 'gemini'].find((p) => key(p)) || null;
}
function pickStt() {
  const c = load();
  if (c.sttProvider === 'off') return null;
  if (c.sttProvider !== 'auto') return ['openai', 'groq', 'gemini'].includes(c.sttProvider) && key(c.sttProvider) ? c.sttProvider : null;
  return ['openai', 'groq', 'gemini'].find((p) => key(p)) || null;
}

// 학교·회사 PC처럼 보안 프로그램이나 프록시가 있는 곳에서도 되도록
// 크롬과 같은 네트워크(윈도우 인증서·프록시 설정 사용)로 먼저 보내고, 안 되면 Node fetch로 한 번 더
async function netFetch(url, opts = {}) {
  let o = { ...opts };
  if (typeof FormData !== 'undefined' && o.body instanceof FormData) {
    const packed = new Response(o.body);
    o = { ...o, body: Buffer.from(await packed.arrayBuffer()), headers: { ...(o.headers || {}), 'Content-Type': packed.headers.get('content-type') } };
  }
  const why = (e) => { const c = e && e.cause; return c ? ` (${c.code || c.message || c})` : ''; };
  if (net && typeof net.fetch === 'function') {
    try { return await net.fetch(url, o); }
    catch (e) {
      if (o.signal && o.signal.aborted) throw e;
      try { return await fetch(url, o); }
      catch (e2) { throw new Error(`연결 실패: ${String(e.message || e)}${why(e)} / ${String(e2.message || e2)}${why(e2)}`); }
    }
  }
  try { return await fetch(url, o); } catch (e) { if (o.signal && o.signal.aborted) throw e; throw new Error(`연결 실패: ${e.message}${why(e)}`); }
}

async function jfetch(url, opts, timeout = 45000) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), timeout);
  try {
    const r = await netFetch(url, { ...opts, signal: ac.signal });
    const text = await r.text();
    if (!r.ok) {
      let msg = text;
      try { const j = JSON.parse(text); msg = (j.error && (j.error.message || j.error)) || text; } catch (e) {}
      throw new Error(`${r.status} ${String(msg).slice(0, 300)}`);
    }
    return text ? JSON.parse(text) : {};
  } finally { clearTimeout(t); }
}

// ------------------------------- 대화 -------------------------------
const think = (model, max) => (/gemini-3/i.test(model) ? { thinkingConfig: { thinkingLevel: max > 1000 ? 'low' : 'minimal' } } : {});
// 무료 등급에서 잠깐 '요청이 많아요(429)'가 나면 몇 초 쉬었다가 한 번 더
// Groq 무료 등급은 대화 AI마다 1분 한도(토큰·횟수)가 따로 있어요.
// 한도에 걸리면 기다리지 않고 바로 다음 AI로 넘어가고, 걸린 AI는 알려 준 시간만큼 쉬게 해요.
const GROQ_CHAIN = ['openai/gpt-oss-20b', 'llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];
const groqCool = {};
const groqWaitMs = (msg) => { const m = /try again in (?:(\d+)h)?(?:(\d+)m)?([\d.]+)s/i.exec(msg); return m ? (((+m[1] || 0) * 3600) + ((+m[2] || 0) * 60) + (+m[3] || 0)) * 1000 + 300 : 20000; };
async function groqChat(first, sys, messages, max, json, tmo) {
  const chain = [first].concat(GROQ_CHAIN.filter((x) => x !== first));
  let last = null;
  for (const model of chain) {
    if (groqCool[model] && groqCool[model] > Date.now()) continue;
    const reason = /gpt-oss|qwen/i.test(model);
    // 요청 크기를 한도 안으로 (예전엔 최대 9,000토큰을 요청해서 8,000 한도에 바로 거절됐어요)
    const body = { model, messages: [{ role: 'system', content: sys }].concat(messages), max_completion_tokens: Math.min(reason ? 5000 : 3500, Math.max(Math.round(max * (reason ? 1.5 : 1.2)), reason ? 700 : 400)) };
    if (reason) body.reasoning_effort = 'low';
    if (json) body.response_format = { type: 'json_object' };
    try {
      const j = await jfetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key('groq') }, body: JSON.stringify(body) }, tmo);
      const out = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
      if (!out.trim()) throw new Error('Groq가 빈 답을 보냈어요');
      return out;
    } catch (e) {
      last = e;
      const m = String(e.message || e);
      if (/^(401|403)\b/.test(m)) throw e;
      if (/^(413|429)\b|rate.?limit|too large|tokens per|requests per/i.test(m)) {
        groqCool[model] = Date.now() + Math.min(groqWaitMs(m), /per day|\bRPD\b|\bTPD\b/i.test(m) ? 3600000 : 120000);
        continue;
      }
      if (/^(400|404|5\d\d)\b|빈 답|json/i.test(m)) continue; // 형식 오류·모델 문제 → 다음 AI
      throw e;
    }
  }
  throw last || new Error('429 Groq 사용량이 잠깐 다 찼어요');
}

async function retry429(fn) {
  try { return await fn(); } catch (e) {
    if (!/^429\b/.test(String(e.message))) throw e;
    const sec = Math.min(8, Math.max(1, +((String(e.message).match(/(?:retry|try again) in ([\d.]+)s/i) || [])[1] || 3)));
    await new Promise((r) => setTimeout(r, sec * 1000));
    return fn();
  }
}

// 메시지는 글자만 보냅니다. (아이 사진·영상은 이 프로그램에서 절대 인터넷으로 보내지 않음)
const msgText = (c) => (typeof c === 'string' ? c : (c && c.text) || '');
/** @param {{system:string, messages:{role:'user'|'assistant',content:string}[], json?:boolean, maxTokens?:number}} req */
async function chatWith(p, req) {
  const m = load().models;
  const sys = req.system + (req.json ? '\nRespond with ONLY a valid JSON object. No markdown, no code fences.' : '');
  const max = req.maxTokens || 600;
  // 수업 만들기처럼 긴 응답은 무료 등급에서 1분 넘게 걸릴 수 있어요
  const tmo = max > 1000 ? 150000 : max >= 800 ? 90000 : 40000;
  let out = '';
  if (p === 'openai') {
    const body = { model: m.openaiChat, messages: [{ role: 'system', content: sys }, ...req.messages.map((m) => ({ role: m.role, content: msgText(m.content) }))], max_completion_tokens: max };
    if (req.json) body.response_format = { type: 'json_object' };
    const j = await jfetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key('openai') }, body: JSON.stringify(body)
    }, tmo);
    out = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content || '';
  } else if (p === 'groq') {
    // Groq: OpenAI와 같은 방식 (무료 등급, 학습에 안 씀) · 한도에 걸리면 다른 Groq AI로
    out = await groqChat(m.groqChat, sys, req.messages.map((x) => ({ role: x.role, content: msgText(x.content) })), max, req.json, tmo);
  } else if (p === 'gemini') {
    const body = {
      systemInstruction: { parts: [{ text: sys }] },
      contents: req.messages.map((x) => ({ role: x.role === 'assistant' ? 'model' : 'user', parts: [{ text: msgText(x.content) }] })),
      generationConfig: { maxOutputTokens: Math.max(max * 4, 2048), ...think(m.geminiChat, max), ...(req.json ? { responseMimeType: 'application/json' } : {}) }
    };
    const j = await retry429(() => jfetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m.geminiChat)}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key('gemini') }, body: JSON.stringify(body)
    }, tmo));
    const cand = (j.candidates || [])[0] || {};
    out = ((cand.content || { parts: [] }).parts || []).filter((x) => !x.thought).map((x) => x.text || '').join('');
    if (!out.trim()) throw new Error(`Gemini가 빈 답을 보냈어요 (${cand.finishReason || (j.promptFeedback && j.promptFeedback.blockReason) || 'EMPTY'})`);
  } else {
    const j = await jfetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': key('anthropic'), 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: m.claudeChat, system: sys, max_tokens: max, messages: req.messages.map((m) => ({ role: m.role, content: msgText(m.content) })) })
    }, tmo);
    out = (j.content || []).filter((x) => x.type === 'text').map((x) => x.text).join('');
  }
  if (req.json) return parseJson(out);
  return out.trim();
}

// 키가 틀렸거나(401/403) 서버가 잠깐 안 될 때 → 다른 키로 자동으로 넘어가기
const NAMES_KO = { openai: 'OpenAI', anthropic: 'Claude', groq: 'Groq', gemini: 'Gemini' };
const badKey = {};
const isAuthErr = (e) => /^(401|403)\b|invalid.{0,20}key|api.?key not valid|authenticat|permission/i.test(String(e && e.message));
const isTempErr = (e) => /^(408|413|429|5\d\d)\b|연결 실패|빈 답|abort|failed to fetch|fetch failed|network|timed? ?out/i.test(String(e && e.message));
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

function parseJson(s) {
  const t = String(s).replace(/```(json)?/g, '').trim();
  try { return JSON.parse(t); } catch (e) {}
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e) {} }
  throw new Error('AI 응답을 이해하지 못했어요');
}

// ------------------------------- 음성 인식 -------------------------------
async function stt(wavBytes, hint) {
  const p = pickStt();
  if (!p) throw new Error('NO_KEY');
  const buf = Buffer.from(wavBytes);
  if (p === 'openai') {
    const fd = new FormData();
    fd.append('file', new Blob([buf], { type: 'audio/wav' }), 'speech.wav');
    fd.append('model', load().models.openaiStt);
    fd.append('language', 'en');
    fd.append('prompt', 'A young child is speaking simple English to a teacher.' + (hint ? ' The child is practicing: ' + String(hint).slice(0, 120) + '.' : ''));
    const j = await jfetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + key('openai') }, body: fd }, 20000);
    return (j.text || '').trim();
  }
  if (p === 'groq') {
    const fd = new FormData();
    fd.append('file', new Blob([buf], { type: 'audio/wav' }), 'speech.wav');
    fd.append('model', load().models.groqStt);
    fd.append('language', 'en');
    fd.append('response_format', 'json');
    fd.append('prompt', 'A young child is speaking simple English to a teacher.' + (hint ? ' The child is practicing: ' + String(hint).slice(0, 120) + '.' : ''));
    const j = await retry429(() => jfetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + key('groq') }, body: fd }, 20000));
    return (j.text || '').trim();
  }
  if (p === 'gemini') {
    const body = {
      contents: [{ role: 'user', parts: [
        { inlineData: { mimeType: 'audio/wav', data: buf.toString('base64') } },
        { text: 'Transcribe exactly what the child says in English. Output only the words. If there is no speech, output nothing.' + (hint ? ' The child was asked to say: ' + String(hint).slice(0, 120) + '. If what you hear sounds like that, spell it the same way.' : '') }
      ] }],
      generationConfig: { maxOutputTokens: 400, ...think(load().models.geminiChat, 100) }
    };
    const j = await retry429(() => jfetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(load().models.geminiChat)}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key('gemini') }, body: JSON.stringify(body)
    }, 20000));
    return ((((j.candidates || [])[0] || {}).content || { parts: [] }).parts || []).map((x) => x.text || '').join('').trim().replace(/^"|"$/g, '');
  }
  throw new Error('NO_KEY');
}

// ------------------------------- 음성 합성 -------------------------------
function wavFromPcm(pcm, rate = 24000) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

async function ttsEdge(text, voice) {
  const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
  const tts = new MsEdgeTTS();
  await tts.setMetadata(EDGE_VOICES[voice] || EDGE_VOICES.emma, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text, { rate: voice === 'kid' ? '-5%' : '-8%' });
  const chunks = [];
  await new Promise((res, rej) => {
    const to = setTimeout(() => rej(new Error('edge timeout')), 15000);
    audioStream.on('data', (d) => chunks.push(d));
    audioStream.on('end', () => { clearTimeout(to); res(); });
    audioStream.on('close', () => { clearTimeout(to); res(); });
    audioStream.on('error', (e) => { clearTimeout(to); rej(e); });
  });
  try { tts.close(); } catch (e) {}
  const out = Buffer.concat(chunks);
  if (out.length < 500) throw new Error('edge empty');
  return { mime: 'audio/mpeg', data: out };
}
async function ttsOpenAI(text, voice) {
  const r = await netFetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key('openai') },
    body: JSON.stringify({
      model: load().models.openaiTts, voice: OPENAI_VOICES[voice] || 'coral', input: text, response_format: 'mp3',
      instructions: voice === 'kid' ? 'Speak like a cheerful young child.' : 'Speak like a warm, cheerful native English teacher talking to a young child. Clear and a little slow.'
    })
  });
  if (!r.ok) throw new Error('openai tts ' + r.status);
  return { mime: 'audio/mpeg', data: Buffer.from(await r.arrayBuffer()) };
}
function wavFromPcm(pcm, rate = 24000) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}
async function ttsGemini(text, voice) {
  const j = await jfetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(load().models.geminiTts)}:generateContent`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key('gemini') },
    body: JSON.stringify({
      contents: [{ parts: [{ text: (voice === 'kid' ? 'Say cheerfully like a young child: ' : 'Say warmly and clearly like a friendly teacher: ') + text }] }],
      generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: GEMINI_VOICES[voice] || 'Leda' } } } }
    })
  });
  const part = ((((j.candidates || [])[0] || {}).content || { parts: [] }).parts || []).find((x) => x.inlineData);
  if (!part) throw new Error('gemini tts empty');
  return { mime: 'audio/wav', data: wavFromPcm(Buffer.from(part.inlineData.data, 'base64')) };
}

let edgeBroken = 0;
async function tts(text, voice) {
  const c = load();
  const id = crypto.createHash('sha1').update(voice + '|' + text).digest('hex').slice(0, 20);
  fs.mkdirSync(cacheDir(), { recursive: true });
  for (const ext of ['mp3', 'wav']) {
    const f = path.join(cacheDir(), `${id}.${ext}`);
    if (fs.existsSync(f)) return { mime: ext === 'mp3' ? 'audio/mpeg' : 'audio/wav', data: fs.readFileSync(f) };
  }
  let order = ['edge', 'openai', 'gemini'];
  if (c.ttsProvider === 'openai') order = ['openai', 'edge', 'gemini'];
  if (c.ttsProvider === 'gemini') order = ['gemini', 'edge', 'openai'];
  if (c.ttsProvider === 'system') return null;
  for (const p of order) {
    try {
      if (p === 'edge' && Date.now() - edgeBroken < 10 * 60 * 1000) continue;
      if (p !== 'edge' && !key(p)) continue;
      const r = p === 'edge' ? await ttsEdge(text, voice) : p === 'openai' ? await ttsOpenAI(text, voice) : await ttsGemini(text, voice);
      fs.writeFileSync(path.join(cacheDir(), `${id}.${r.mime === 'audio/mpeg' ? 'mp3' : 'wav'}`), r.data);
      return r;
    } catch (e) {
      if (p === 'edge') edgeBroken = Date.now();
    }
  }
  return null; // 화면 쪽에서 컴퓨터 기본 음성 사용
}

// ------------------------------- 실시간 음성 대화 (OpenAI Realtime, WebRTC) -------------------------------
/** 화면 쪽에서 만든 WebRTC offer(SDP)를 받아 OpenAI에 보내고 answer(SDP)를 돌려줌. API 키는 여기서만 사용 */
async function realtimeCall(sdp, opts = {}) {
  if (!key('openai')) throw new Error('NO_KEY');
  const m = load().models;
  const session = {
    type: 'realtime',
    model: m.openaiRealtime,
    instructions: String(opts.instructions || '').slice(0, 6000),
    output_modalities: ['audio'],
    audio: {
      input: {
        transcription: { model: m.openaiRealtimeStt, language: 'en' },
        turn_detection: { type: 'server_vad', silence_duration_ms: 800, prefix_padding_ms: 300, create_response: true, interrupt_response: true },
        noise_reduction: { type: 'near_field' }
      },
      output: { voice: REALTIME_VOICES[opts.voice] || 'marin' }
    }
  };
  const fd = new FormData();
  fd.set('sdp', sdp);
  fd.set('session', JSON.stringify(session));
  const r = await netFetch('https://api.openai.com/v1/realtime/calls', { method: 'POST', headers: { Authorization: 'Bearer ' + key('openai') }, body: fd });
  const text = await r.text();
  if (!r.ok) {
    let msg = text; try { const j = JSON.parse(text); msg = (j.error && j.error.message) || text; } catch (e) {}
    throw new Error(`${r.status} ${String(msg).slice(0, 300)}`);
  }
  return text;
}

async function test() {
  const r = { chat: null, stt: pickStt() ? 'ready' : 'none', tts: null, keys: await testKeys() };
  try { r.chat = await chat({ system: 'You are a test.', messages: [{ role: 'user', content: 'Say "Hello friend!" only.' }], maxTokens: 30 }); }
  catch (e) { r.chat = 'ERROR: ' + e.message; }
  try { const t = await tts('Hello! Nice to meet you!', 'emma'); r.tts = t ? `OK (${t.mime}, ${Math.round(t.data.length / 1024)}KB)` : 'system voice'; }
  catch (e) { r.tts = 'ERROR: ' + e.message; }
  return r;
}

module.exports = { publicConfig, setConfig, chat, stt, tts, test, realtimeCall };
