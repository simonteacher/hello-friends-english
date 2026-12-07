// src/books/*.txt → src/js/library-data.js (+ 검사)
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'src', 'books');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.txt')).sort();
const text = files.map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
fs.writeFileSync(path.join(__dirname, '..', 'src', 'js', 'library-data.js'),
  `/* 자동 생성: scripts/build-library.js (src/books/*.txt 를 고쳐 주세요) */\n(function (root) {\n  const T = ${JSON.stringify(text)};\n  if (typeof module !== 'undefined' && module.exports) module.exports = T; else root.HF_LIBRARY_TEXT = T;\n})(typeof window !== 'undefined' ? window : globalThis);\n`);
// 검사
const HF = require('../src/js/library.js');
const probs = [], count = {};
const ids = new Set();
HF.READERS.forEach((b) => {
  if (ids.has(b.id)) probs.push(`${b.id}: 아이디 중복`); ids.add(b.id);
  count[b.level] = (count[b.level] || 0) + 1;
  const L = b.level, p = b.pages;
  p.forEach((x, i) => { if (!x.text || !x.emoji || !x.ko) probs.push(`${b.id} p${i + 1}: 빈 칸`); if (/["`]/.test(x.text)) probs.push(`${b.id} p${i + 1}: 따옴표`); });
  const n = Math.min(L <= 2 ? 3 : 4, p.length); const idx = [];
  for (let k = 0; k < n; k++) idx.push(Math.round((k * (p.length - 1)) / (n - 1)));
  const pick = [...new Set(idx)].map((i) => p[i]);
  if (!(pick.length >= 3 && new Set(pick.map((x) => x.emoji)).size === pick.length)) probs.push(`${b.id}: 순서 게임 그림 겹침 (${pick.map((x) => x.emoji).join(' ')})`);
  if (L >= 3 && !p.some((x) => { const c = x.text.replace(/[.!?,]/g, '').split(/\s+/).length; return c >= 3 && c <= (L >= 7 ? 8 : 6) && !/[,']/.test(x.text); })) probs.push(`${b.id}: 문장 만들기용 문장 없음`);
  if (!(b.quiz || []).length) probs.push(`${b.id}: 퀴즈 없음`);
  (b.quiz || []).forEach((q, i) => { if (q.o.length < 2 || q.o.some((o) => !o[0] || !o[1]) || new Set(q.o.map((o) => o[1])).size !== q.o.length) probs.push(`${b.id} q${i + 1}: 보기 이상 ${JSON.stringify(q.o)}`); });
});
console.log('단계별 권수', JSON.stringify(count), '합계', HF.READERS.length);
if (probs.length) { console.log(probs.join('\n')); process.exitCode = 1; } else console.log('검사 통과');
