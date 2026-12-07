/* =========================================================
   원서 도서관: src/books/levelNN.txt 를 읽어 단계별 원서를 더해요
   (scripts/build-library.js 가 txt → library-data.js 로 바꿔요)
   ========================================================= */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const HF = node ? require('./content.js') : root.HF;
  const DATA = node ? require('./library-data.js') : root.HF_LIBRARY_TEXT || '';

  // 형식
  // # 아이디|단계|장르|제목|그림
  // 영어 문장|그림|한국어
  // ? 질문 | 한국어 질문 | 그림 정답 | 그림 보기 | 그림 보기   (첫 보기가 정답)
  function parse(text) {
    const books = [];
    let cur = null;
    String(text).split(/\r?\n/).forEach((raw) => {
      const line = raw.trim();
      if (!line) return;
      if (line.startsWith('#')) {
        const [id, level, genre, title, emoji] = line.slice(1).split('|').map((x) => x.trim());
        cur = { id, level: +level, genre, title, emoji, pages: [], quiz: [] };
        books.push(cur);
      } else if (line.startsWith('?') && cur) {
        const [q, ko, ...opts] = line.slice(1).split('|').map((x) => x.trim());
        const o = opts.filter(Boolean).map((x) => { const i = x.indexOf(' '); return [x.slice(0, i), x.slice(i + 1).trim()]; });
        cur.quiz.push({ q, ko, o, a: 0 });
      } else if (cur) {
        const [text, emoji, ko] = line.split('|').map((x) => x.trim());
        cur.pages.push({ text, emoji, ko });
      }
    });
    return books.filter((b) => b.id && b.pages.length);
  }

  const have = new Set(HF.READERS.map((b) => b.id));
  const books = parse(DATA).filter((b) => !have.has(b.id));
  HF.READERS.push(...books);
  HF.READERS.sort((a, b) => a.level - b.level);
  books.forEach((b) => {
    b.pages.forEach((p) => HF._extraTeacher.push(p.text));
    b.quiz.forEach((q) => HF._extraTeacher.push(q.q));
  });
  HF.parseLibrary = parse;

  if (node) module.exports = HF;
})(typeof window !== 'undefined' ? window : globalThis);
