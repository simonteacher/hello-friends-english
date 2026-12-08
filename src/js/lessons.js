/* =========================================================
   Hello Friends English - 커리큘럼 데이터
   - 수업을 추가/수정하려면 이 파일만 고치면 됩니다.
   - 문장(say, text)을 바꾸면 빌드 시 원어민 음성이 자동 생성됩니다.
   ========================================================= */
(function (root) {
  'use strict';

  // ---------- 공통 문장 (선생님) ----------
  const PHRASES = {
    hello: ["Hello, my friend! I'm {T}. Are you ready? Let's start!", 'Hi there! Welcome to class! I am so happy to see you!'],
    yourTurn: ['Your turn!', 'Now you say it!'],
    praise: ['Great job!', 'Wow, amazing!', 'Excellent!', 'You did it!', 'Super!', 'Fantastic!', 'Perfect!', 'Good job!', 'Awesome!'],
    tryAgain: ['Oops! Try again.', 'Hmm, not quite. Try again!'],
    together: ["Let's say it together!"],
    goodTry: ['Good try! Let\'s keep going.'],
    trace: ['Wonderful drawing!'],
    balloonDone: ['You popped them all! Hooray!'],
    songStart: ["Let's sing together!"],
    storyStart: ["Let's read a story! Listen carefully."],
    listen: ['Listen carefully.'],
    bye: ['Bye bye! See you next time!', 'You were awesome today! Bye bye!'],
    sticker: ['You got a new sticker!'],
    rest: ['Time to rest! See you tomorrow!'],
    review: ["Let's review what we learned! Practice makes perfect!"],
    wordStart: ["Let's learn some words! Look, listen, and say it with me."],
    findWord: ['Find this word!'],
    readStart: ["Let's read a book together! I read first, then you read."],
    readYou: ['Now you read it!'],
    speedStart: ['Speed time! Read each word before I say it!'],
    speedQuiz: ['Lightning quiz! Be quick!'],
    speedPerfect: ['Wow! Perfect and super fast!'],
    sayAll: ['Say all the words, from start to finish!'],
    readListen: ['Listen to the story. Tap any word you want to hear again!'],
    readSelf: ['Read it by yourself! Tap a word if you need help.'],
    selfDone: ['Wow, you read the whole book by yourself!'],
    goodReading: ['Great reading!', 'Wonderful! You read it so well!', 'Beautiful reading!'],
    almost: ['Almost! Listen once more.'],
    levelTest: ["Let's see how much English you know! Just do your best. It's okay to guess!"],
    levelDone: ['All done! You did a great job!'],
    planDone: ["You finished today's plan! You are a superstar!"],
    aiLesson: ['I made a special lesson just for you!'],
    thinking: ['Hmm, let me think.'],
    noHear: ["Sorry, I couldn't hear you. Can you say it again?"],
    seeWave: ['I can see you waving! Hi there, friend!'],
    byeWave: ['Bye bye! I saw your wave!'],
    showStart: ["Let's play show and tell! Find something and show it to the camera."],
    showReady: ['Ready? Three, two, one!'],
    showSkip: ["That's okay! Let's try the next one."],
    listenAgain: ["I'm listening. Tell me!"],
    storyGame: ["Great reading! Now let's play some story games!"],
    orderIt: ['What happened first? Put the pictures in order!'],
    buildIt: ['Listen and make the sentence!'],
    matchIt: ['Match the words and the pictures!'],
    gameStart: ["Let's play an English game!"],
    sightStart: ["Let's learn sight words! We see these words every day."],
    readThis: ['Can you read this word?'],
    testQ: ['Listen carefully and choose.'],
    sayRight: ["Let's say it the right way together!"],
    goodFix: ['Perfect! Now you said it the right way!'],
    fixReview: ["Let's practice the sentences you were learning!"]
  };

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  // 수업 데이터는 항상 같은 결과가 나오도록 고정 시드 난수 사용 (음성 파일과 문장이 꼭 맞도록)
  let seed = 20261206;
  const rand = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const shuffle = (a) => a.map((v) => [rand(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const shuffleLive = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const pickOthers = (all, keep, n) => shuffle(all.filter((x) => x !== keep)).slice(0, n);

  // ======================= LEVEL 1 : 3~4세 알파벳 =======================
  const ALPHA = {
    A: ['apple', '🍎', '사과'], B: ['bear', '🐻', '곰'], C: ['cat', '🐱', '고양이'], D: ['dog', '🐶', '강아지'],
    E: ['egg', '🥚', '달걀'], F: ['fish', '🐟', '물고기'], G: ['grapes', '🍇', '포도'], H: ['hat', '🎩', '모자'],
    I: ['ice cream', '🍦', '아이스크림'], J: ['juice', '🧃', '주스'], K: ['kite', '🪁', '연'], L: ['lion', '🦁', '사자'],
    M: ['monkey', '🐵', '원숭이'], N: ['nose', '👃', '코'], O: ['orange', '🍊', '오렌지'], P: ['pig', '🐷', '돼지'],
    Q: ['queen', '👸', '여왕'], R: ['rabbit', '🐰', '토끼'], S: ['sun', '☀️', '해'], T: ['tiger', '🐯', '호랑이'],
    U: ['umbrella', '☂️', '우산'], V: ['violin', '🎻', '바이올린'], W: ['whale', '🐳', '고래'], X: ['fox', '🦊', '여우'],
    Y: ['yo-yo', '🪀', '요요'], Z: ['zebra', '🦓', '얼룩말']
  };

  function letterSteps(U) {
    const [word, emoji, ko] = ALPHA[U];
    const forLine = U === 'X' ? `X is in ${word}! F, O, X. ${cap(word)}!` : `${U} is for ${word}!`;
    return [
      { type: 'say', say: `This is the letter ${U}!`, show: { big: `${U}${U.toLowerCase()}` }, ko: `이건 알파벳 ${U}예요! 큰 ${U}, 작은 ${U.toLowerCase()}`, anim: 'point' },
      { type: 'repeat', say: `${U}!`, target: U, show: { big: U }, ko: `"${U}" 따라 말해 봐요!` },
      { type: 'trace', letter: U, say: `Let's draw ${U}! Trace the letter with your finger.`, ko: `손가락으로 ${U}를 따라 그려요!` },
      { type: 'say', say: forLine, show: { emoji, word, sub: U }, ko: `${word} (${ko})`, anim: 'cheer' },
      { type: 'repeat', say: `${cap(word)}!`, target: word, show: { emoji, word }, mean: ko, ko: `"${word}" 따라 말해 봐요! (${ko})` }
    ];
  }

  function letterLesson(id, letters) {
    const steps = [];
    letters.forEach((U) => steps.push(...letterSteps(U)));
    const pool = letters.length >= 3 ? letters : letters.concat(['A', 'B', 'C']).slice(0, 4);
    shuffle(letters).slice(0, 2).forEach((U) => {
      steps.push({
        type: 'choose', say: `Where is the letter ${U}?`, ko: `${U}는 어디 있을까요?`, answer: U,
        options: [U].concat(pickOthers(pool, U, Math.min(2, pool.length - 1))).map((x) => ({ id: x, big: x }))
      });
    });
    const t = letters[0];
    steps.push({ type: 'balloon', say: `Pop the balloons with the letter ${t}!`, ko: `${t} 풍선을 터뜨려요!`, target: t, pool: pool, need: 4 });
    return {
      id, title: letters.join(' '), emoji: ALPHA[letters[0]][1],
      intro: `Today, let's learn ${letters.slice(0, -1).join(', ')}, and ${letters[letters.length - 1]}!`,
      introKo: `오늘은 ${letters.join(', ')}를 배워요!`, steps
    };
  }

  const level1 = {
    id: 'L1', name: '알파벳', age: 'Level 1', emoji: '🐣', color: '#ffb84d',
    desc: 'A부터 Z까지! 보고, 말하고, 그려요',
    lessons: [
      letterLesson('l1-1', ['A', 'B', 'C', 'D']),
      letterLesson('l1-2', ['E', 'F', 'G', 'H']),
      letterLesson('l1-3', ['I', 'J', 'K', 'L']),
      letterLesson('l1-4', ['M', 'N', 'O', 'P']),
      letterLesson('l1-5', ['Q', 'R', 'S', 'T']),
      letterLesson('l1-6', ['U', 'V', 'W']),
      letterLesson('l1-7', ['X', 'Y', 'Z']),
      {
        id: 'l1-8', title: 'ABC 노래', emoji: '🎵', intro: "Let's sing the ABC song! Are you ready?", introKo: 'ABC 노래를 불러요!',
        steps: [
          { type: 'song', song: 'abc', say: "Let's sing together!", ko: '같이 노래해요!' },
          { type: 'choose', say: 'Where is the letter M?', ko: 'M은 어디 있을까요?', answer: 'M', options: ['M', 'N', 'W'].map((x) => ({ id: x, big: x })) },
          { type: 'choose', say: 'Where is the letter Z?', ko: 'Z는 어디 있을까요?', answer: 'Z', options: ['S', 'Z', 'X'].map((x) => ({ id: x, big: x })) },
          { type: 'choose', say: 'A is for...?', ko: 'A로 시작하는 건?', answer: 'apple', options: [{ id: 'apple', emoji: '🍎', label: 'apple' }, { id: 'dog', emoji: '🐶', label: 'dog' }, { id: 'sun', emoji: '☀️', label: 'sun' }] },
          { type: 'balloon', say: 'Pop the balloons with the letter A!', ko: 'A 풍선을 터뜨려요!', target: 'A', pool: ['A', 'B', 'C', 'D', 'E'], need: 5 },
          { type: 'song', song: 'abc', say: "One more time! Let's sing!", ko: '한 번 더 불러요!' }
        ]
      }
    ]
  };

  // ======================= LEVEL 2 : 4~5세 노래·단어 =======================
  function wordLesson(o) {
    // o: {id,title,emoji,intro,introKo,words:[[word,emoji,ko,sentence?]], sentence:fn, question:fn, song, balloon}
    const steps = [];
    if (o.songFirst && o.song) steps.push({ type: 'song', song: o.song, say: "Let's sing together!", ko: '같이 노래해요!' });
    o.words.forEach(([w, e, ko, s]) => {
      steps.push({ type: 'say', say: s || o.sentence(w), show: { emoji: e, word: w }, ko: `${w} = ${ko}`, anim: 'point' });
      steps.push({ type: 'repeat', say: `${cap(w)}!`, target: w, show: { emoji: e, word: w }, mean: ko, ko: `"${w}" 따라 말해 봐요!` });
    });
    shuffle(o.words).slice(0, 3).forEach(([w, e, ko]) => {
      const others = pickOthers(o.words, o.words.find((x) => x[0] === w), 2);
      steps.push({
        type: 'choose', say: o.question(w), ko: `${ko}(${w})는 어느 거예요?`, answer: w,
        options: [[w, e]].concat(others).map((x) => ({ id: x[0], emoji: x[1], label: x[0] }))
      });
    });
    if (o.balloon) steps.push(o.balloon);
    if (!o.songFirst && o.song) steps.push({ type: 'song', song: o.song, say: "Let's sing together!", ko: '같이 노래해요!' });
    return { id: o.id, title: o.title, emoji: o.emoji, intro: o.intro, introKo: o.introKo, steps };
  }

  const article = (w) => (/^[aeiou]/.test(w) ? 'an' : 'a');

  const level2 = {
    id: 'L2', name: '노래하고 단어 배우기', age: 'Level 2', emoji: '🐥', color: '#ffd93b',
    desc: '신나는 노래와 생활 단어',
    lessons: [
      wordLesson({
        id: 'l2-1', title: 'Hello 인사', emoji: '👋', intro: "Let's learn how to say hello!", introKo: '인사하는 법을 배워요!', song: 'hello',
        words: [['hello', '👋', '안녕', 'Hello! Hello!'], ['goodbye', '🙋', '잘 가', 'Goodbye! See you!'], ['thank you', '🙏', '고마워', 'Thank you!'], ['sorry', '🥺', '미안해', 'I am sorry.'], ['good morning', '🌅', '좋은 아침', 'Good morning!']],
        question: (w) => (w === 'hello' ? 'Which one means hello?' : `Which one means ${w}?`)
      }),
      wordLesson({
        id: 'l2-2', title: 'Colors 색깔', emoji: '🌈', intro: "Let's learn colors! The world is so colorful!", introKo: '색깔을 배워요!',
        words: [['red', '🔴', '빨강'], ['blue', '🔵', '파랑'], ['yellow', '🟡', '노랑'], ['green', '🟢', '초록'], ['orange', '🟠', '주황'], ['purple', '🟣', '보라']],
        sentence: (w) => `This is ${w}! ${cap(w)}!`, question: (w) => `Which one is ${w}?`,
        balloon: { type: 'balloon', say: 'Pop the red balloons!', ko: '빨간 풍선을 터뜨려요!', target: 'red', pool: ['red', 'blue', 'yellow', 'green'], colorMode: true, need: 5 }
      }),
      wordLesson({
        id: 'l2-3', title: 'Animals 동물', emoji: '🐮', intro: "Let's meet animal friends on the farm!", introKo: '농장 동물 친구들을 만나요!', song: 'macdonald',
        words: [['cow', '🐮', '소', 'This is a cow. Moo, moo!'], ['duck', '🦆', '오리', 'This is a duck. Quack, quack!'], ['pig', '🐷', '돼지', 'This is a pig. Oink, oink!'], ['dog', '🐶', '강아지', 'This is a dog. Woof, woof!'], ['cat', '🐱', '고양이', 'This is a cat. Meow!'], ['sheep', '🐑', '양', 'This is a sheep. Baa, baa!']],
        question: (w) => `Where is the ${w}?`
      }),
      wordLesson({
        id: 'l2-4', title: 'Fruits 과일', emoji: '🍓', intro: "Yummy! Let's learn fruits!", introKo: '맛있는 과일을 배워요!',
        words: [['apple', '🍎', '사과'], ['banana', '🍌', '바나나'], ['grapes', '🍇', '포도', 'These are grapes!'], ['strawberry', '🍓', '딸기'], ['watermelon', '🍉', '수박'], ['peach', '🍑', '복숭아']],
        sentence: (w) => `This is ${article(w)} ${w}. Yummy!`, question: (w) => `Where is the ${w}?`,
        balloon: { type: 'balloon', say: 'Pop the banana balloons!', ko: '바나나 풍선을 터뜨려요!', target: '🍌', pool: ['🍌', '🍎', '🍇', '🍓'], need: 5 }
      }),
      (function () {
        const nums = [['one', '1'], ['two', '2'], ['three', '3'], ['four', '4'], ['five', '5'], ['six', '6'], ['seven', '7'], ['eight', '8'], ['nine', '9'], ['ten', '10']];
        const ko = ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
        const steps = [];
        nums.forEach(([w, d], i) => {
          steps.push({ type: 'say', say: `${cap(w)}!`, show: { big: d, count: { n: i + 1, emoji: '🍎' } }, ko: `${d} = ${w} (${ko[i]})` });
          if (i % 2 === 1) steps.push({ type: 'repeat', say: `${cap(nums[i - 1][0])}, ${w}!`, target: `${nums[i - 1][0]}, ${w}`, show: { big: `${nums[i - 1][1]} ${d}` }, ko: '따라 세어 봐요!' });
        });
        [[3, '🐥'], [5, '⭐'], [2, '🐶']].forEach(([n, e]) => {
          steps.push({
            type: 'choose', say: 'How many? Count with me!', ko: '몇 개일까요? 같이 세어 봐요!', answer: String(n), show: { count: { n, emoji: e } },
            options: shuffle([n, n + 1, n - 1]).map((x) => ({ id: String(x), big: String(x) }))
          });
        });
        steps.push({ type: 'balloon', say: 'Pop the number seven!', ko: '숫자 7 풍선을 터뜨려요!', target: '7', pool: ['7', '1', '4', '9'], need: 4 });
        return { id: 'l2-5', title: 'Numbers 숫자', emoji: '🔢', intro: "Let's count from one to ten!", introKo: '1부터 10까지 세어 봐요!', steps };
      })(),
      wordLesson({
        id: 'l2-6', title: 'My Body 몸', emoji: '🙆', intro: "Let's learn our body parts! Move with me!", introKo: '우리 몸을 배워요!', song: 'head',
        words: [['head', '🙂', '머리'], ['eyes', '👀', '눈', 'These are my eyes!'], ['ears', '👂', '귀', 'These are my ears!'], ['nose', '👃', '코'], ['mouth', '👄', '입'], ['hands', '🙌', '손', 'These are my hands!'], ['toes', '🦶', '발가락', 'These are my toes!']],
        sentence: (w) => `This is my ${w}!`, question: (w) => `Where are the ${w}?`.replace('are the head', 'is the head').replace('are the nose', 'is the nose').replace('are the mouth', 'is the mouth')
      }),
      wordLesson({
        id: 'l2-7', title: 'Sky 하늘', emoji: '⭐', intro: "Look up! Let's learn things in the sky!", introKo: '하늘에 있는 것들을 배워요!', song: 'twinkle',
        words: [['star', '⭐', '별'], ['moon', '🌙', '달'], ['sun', '☀️', '해'], ['cloud', '☁️', '구름'], ['rainbow', '🌈', '무지개'], ['bird', '🐦', '새']],
        sentence: (w) => `Look! It's ${article(w)} ${w}!`, question: (w) => `Where is the ${w}?`
      }),
      wordLesson({
        id: 'l2-8', title: 'Family 가족', emoji: '👨‍👩‍👧', intro: "Let's learn about family! I love my family!", introKo: '가족을 배워요!',
        words: [['mom', '👩', '엄마'], ['dad', '👨', '아빠'], ['baby', '👶', '아기'], ['grandma', '👵', '할머니'], ['grandpa', '👴', '할아버지'], ['brother', '👦', '형/오빠/남동생'], ['sister', '👧', '언니/누나/여동생']],
        sentence: (w) => `This is my ${w}. I love my ${w}!`, question: (w) => `Who is ${w}?`,
        balloon: { type: 'balloon', say: 'Pop the baby balloons!', ko: '아기 풍선을 터뜨려요!', target: '👶', pool: ['👶', '👩', '👨', '👵'], need: 5 }
      })
    ]
  };

  // ======================= LEVEL 3 : 5~6세 파닉스 =======================
  // 소리는 원어민 음성이 읽기 좋은 철자로 적었습니다.
  const SOUND = {
    A: ['ah', 'ant', '🐜'], B: ['buh', 'bus', '🚌'], C: ['kuh', 'cat', '🐱'], D: ['duh', 'dog', '🐶'], E: ['eh', 'egg', '🥚'], F: ['fff', 'fish', '🐟'],
    G: ['guh', 'goat', '🐐'], H: ['huh', 'hat', '🎩'], I: ['ih', 'insect', '🐛'], J: ['juh', 'jet', '✈️'], K: ['kuh', 'king', '🤴'], L: ['lll', 'lemon', '🍋'], M: ['mmm', 'moon', '🌙'],
    N: ['nnn', 'nut', '🥜'], O: ['aw', 'octopus', '🐙'], P: ['puh', 'pig', '🐷'], Q: ['kwuh', 'queen', '👸'], R: ['rrr', 'rabbit', '🐰'], S: ['sss', 'sun', '☀️'],
    T: ['tuh', 'tiger', '🐯'], U: ['uh', 'umbrella', '☂️'], V: ['vvv', 'van', '🚐'], W: ['wuh', 'web', '🕸️'], X: ['ks', 'box', '📦'], Y: ['yuh', 'yo-yo', '🪀'], Z: ['zzz', 'zebra', '🦓']
  };

  const SOUND_KO = { ant: '개미', bus: '버스', cat: '고양이', dog: '강아지', egg: '달걀', fish: '물고기', goat: '염소', hat: '모자', insect: '곤충', jet: '제트기', king: '왕', lemon: '레몬', moon: '달', nut: '땅콩', octopus: '문어', pig: '돼지', queen: '여왕', rabbit: '토끼', sun: '해', tiger: '호랑이', umbrella: '우산', van: '승합차', web: '거미줄', box: '상자', 'yo-yo': '요요', zebra: '얼룩말' };
  function soundLesson(id, letters) {
    const steps = [];
    letters.forEach((U) => {
      const [s, w, e] = SOUND[U];
      const line = U === 'X' ? `X says ${s}, ${s}. Box! B, O, X.` : `${U} says ${s}, ${s}, ${w}!`;
      steps.push({ type: 'say', say: line, show: { big: `${U}${U.toLowerCase()}`, sub: `/${s}/`, emoji: e, word: w }, ko: `${U}는 "${s}" 소리가 나요`, anim: 'point' });
      steps.push({ type: 'repeat', say: `${cap(w)}!`, target: w, show: { emoji: e, word: w }, mean: SOUND_KO[w], ko: `"${w}" 따라 말해 봐요!` });
    });
    shuffle(letters).slice(0, 3).forEach((U) => {
      const [, w, e] = SOUND[U];
      const others = pickOthers(letters, U, 2).map((x) => SOUND[x]);
      steps.push({
        type: 'choose', say: `Which word starts with ${U}?`, ko: `${U}로 시작하는 단어는?`, answer: w, show: { big: U },
        options: [[0, w, e]].concat(others).map((x) => ({ id: x[1], emoji: x[2], label: x[1] }))
      });
    });
    steps.push({ type: 'balloon', say: `Pop the letter ${letters[1]}!`, ko: `${letters[1]} 풍선을 터뜨려요!`, target: letters[1], pool: letters.slice(0, 4), need: 4 });
    return { id, title: `소리 ${letters[0]}~${letters[letters.length - 1]}`, emoji: SOUND[letters[0]][2], intro: "Every letter has a sound! Let's listen!", introKo: '알파벳은 저마다 소리가 있어요!', steps };
  }

  const VS = { a: 'ah', e: 'eh', i: 'ih', o: 'aw', u: 'uh' };
  const CS = { b: 'buh', c: 'kuh', d: 'duh', f: 'fff', g: 'guh', h: 'huh', j: 'juh', k: 'kuh', l: 'lll', m: 'mmm', n: 'nnn', p: 'puh', r: 'rrr', s: 'sss', t: 'tuh', v: 'vvv', w: 'wuh', x: 'ks', z: 'zzz' };
  const snd = (ch) => VS[ch] || CS[ch];

  function blendLesson(id, title, emoji, vowelText, words) {
    const steps = [{ type: 'say', say: vowelText, show: { big: title.split(' ')[0] }, ko: '오늘의 소리를 들어 봐요!', anim: 'point' }];
    words.forEach(([w, e, ko]) => {
      const parts = w.split('');
      steps.push({ type: 'blend', parts, say: `${parts.map(snd).join('... ')}... ${w}!`, word: w, emoji: e, ko: `소리를 합치면? ${w} (${ko})` });
      steps.push({ type: 'repeat', say: `${cap(w)}!`, target: w, show: { emoji: e, word: w }, mean: ko, ko: `"${w}" 따라 말해 봐요!` });
    });
    shuffle(words).slice(0, 3).forEach(([w, e]) => {
      const others = pickOthers(words, words.find((x) => x[0] === w), 2);
      steps.push({
        type: 'choose', say: `Find the word: ${w}.`, ko: `"${w}" 단어를 찾아요! (그림 말고 글자를 봐요)`, answer: w, show: { emoji: e },
        options: [[w]].concat(others).map((x) => ({ id: x[0], big: x[0] }))
      });
    });
    return { id, title, emoji, intro: "Let's blend sounds and read words!", introKo: '소리를 합쳐서 단어를 읽어요!', steps };
  }

  const level3 = {
    id: 'L3', name: '파닉스', age: 'Level 3', emoji: '🐤', color: '#7ed957',
    desc: '글자 소리를 알고 단어 읽기',
    lessons: [
      soundLesson('l3-1', ['A', 'B', 'C', 'D', 'E', 'F']),
      soundLesson('l3-2', ['G', 'H', 'I', 'J', 'K', 'L', 'M']),
      soundLesson('l3-3', ['N', 'O', 'P', 'Q', 'R', 'S']),
      soundLesson('l3-4', ['T', 'U', 'V', 'W', 'X', 'Y', 'Z']),
      blendLesson('l3-5', 'a 짧은 소리', '🐱', 'The letter A says ah, ah! Like in cat!', [['cat', '🐱', '고양이'], ['hat', '🎩', '모자'], ['bat', '🦇', '박쥐'], ['map', '🗺️', '지도'], ['van', '🚐', '승합차'], ['bag', '👜', '가방']]),
      blendLesson('l3-6', 'e 짧은 소리', '🐔', 'The letter E says eh, eh! Like in hen!', [['hen', '🐔', '암탉'], ['bed', '🛏️', '침대'], ['red', '🔴', '빨강'], ['pen', '🖊️', '펜'], ['ten', '🔟', '열'], ['net', '🥅', '그물']]),
      blendLesson('l3-7', 'i 짧은 소리', '🐷', 'The letter I says ih, ih! Like in pig!', [['pig', '🐷', '돼지'], ['six', '6️⃣', '여섯'], ['pin', '📌', '핀'], ['lip', '👄', '입술'], ['kid', '🧒', '아이'], ['wig', '💇', '가발']]),
      blendLesson('l3-8', 'o·u 짧은 소리', '🚌', 'O says aw, like in dog. U says uh, like in bus!', [['dog', '🐶', '강아지'], ['box', '📦', '상자'], ['fox', '🦊', '여우'], ['bus', '🚌', '버스'], ['sun', '☀️', '해'], ['cup', '🥤', '컵'], ['bug', '🐛', '벌레']])
    ]
  };

  // ======================= LEVEL 4 : 6~7세 짧은 문장 =======================
  function sentenceLesson(o) {
    // o.items: [sentence, emoji, ko, extraShow?]
    const steps = [];
    if (o.model) steps.push({ type: 'say', say: o.model, show: { big: o.pattern }, ko: o.modelKo, anim: 'point' });
    o.items.forEach(([s, e, ko, extra]) => {
      steps.push({ type: 'say', say: s, show: Object.assign({ emoji: e, word: s }, extra || {}), ko });
      steps.push({ type: 'repeat', say: s, target: s, show: Object.assign({ emoji: e }, extra || {}), mean: ko, ko: `따라 말해 봐요: ${ko}` });
    });
    shuffle(o.items).slice(0, 3).forEach(([s, e, ko, extra]) => {
      const others = pickOthers(o.items, o.items.find((x) => x[0] === s), 2);
      steps.push({
        type: 'choose', say: s, ko: '이 문장에 맞는 그림을 골라요!', answer: s, prompt: 'listen',
        options: [[s, e, ko, extra]].concat(others).map((x) => ({ id: x[0], emoji: x[1], scene: x[3] && x[3].scene }))
      });
    });
    (o.talk || []).forEach((t) => steps.push(Object.assign({ type: 'talk' }, t)));
    return { id: o.id, title: o.title, emoji: o.emoji, intro: o.intro, introKo: o.introKo, steps };
  }

  const level4 = {
    id: 'L4', name: '짧은 문장 말하기', age: 'Level 4', emoji: '🐦', color: '#4dc3ff',
    desc: '내 마음과 생각을 문장으로',
    lessons: [
      sentenceLesson({
        id: 'l4-1', title: 'How are you? 기분', emoji: '😊', intro: "How are you today? Let's talk about feelings!", introKo: '오늘 기분이 어때요?',
        model: "When someone says, how are you? You can say, I'm happy!", pattern: "I'm ___.", modelKo: '"기분이 어때?"라고 물으면 "I\'m ___"로 대답해요',
        items: [["I'm happy.", '😊', '나는 행복해요.'], ["I'm sad.", '😢', '나는 슬퍼요.'], ["I'm hungry.", '😋', '나는 배고파요.'], ["I'm sleepy.", '😴', '나는 졸려요.'], ["I'm angry.", '😠', '나는 화가 나요.']],
        talk: [
          { say: 'How are you today?', ko: '오늘 기분 어때요?', options: [{ text: "I'm happy!", ok: true }, { text: "I'm fine, thank you!", ok: true }, { text: "It's a banana.", ok: false }], reply: 'Great! I am happy too!' },
          { say: 'Are you hungry?', ko: '배고파요?', options: [{ text: 'Yes, I am!', ok: true }, { text: "No, I'm not.", ok: true }, { text: 'I am a dog.', ok: false }], reply: 'Okay! Thank you for telling me!' }
        ]
      }),
      sentenceLesson({
        id: 'l4-2', title: 'I like ~ 좋아해요', emoji: '🍕', intro: 'What do you like? Let\'s say I like!', introKo: '좋아하는 것을 말해 봐요!',
        model: 'I like pizza! I like ice cream! What do you like?', pattern: 'I like ___.', modelKo: '"I like ___" = 나는 ___를 좋아해요',
        items: [['I like pizza.', '🍕', '나는 피자를 좋아해요.'], ['I like ice cream.', '🍦', '나는 아이스크림을 좋아해요.'], ['I like dogs.', '🐶', '나는 강아지를 좋아해요.'], ['I like cars.', '🚗', '나는 자동차를 좋아해요.'], ['I like books.', '📚', '나는 책을 좋아해요.']],
        talk: [
          { say: 'What do you like?', ko: '무엇을 좋아해요?', options: [{ text: 'I like pizza!', ok: true }, { text: 'I like dogs!', ok: true }, { text: 'I like cars!', ok: true }], reply: 'Cool! Me too!' },
          { say: 'Do you like ice cream?', ko: '아이스크림 좋아해요?', options: [{ text: 'Yes, I do!', ok: true }, { text: "No, I don't.", ok: true }, { text: 'It is blue.', ok: false }], reply: 'I love ice cream! Yummy!' }
        ]
      }),
      sentenceLesson({
        id: 'l4-3', title: 'This is my ~', emoji: '🧸', intro: "Let's show our things! This is my teddy bear!", introKo: '내 물건을 소개해요!',
        model: 'This is my teddy bear. This is my bag.', pattern: 'This is my ___.', modelKo: '"This is my ___" = 이건 나의 ___예요',
        items: [['This is my teddy bear.', '🧸', '이건 내 곰인형이에요.'], ['This is my bag.', '🎒', '이건 내 가방이에요.'], ['This is my ball.', '⚽', '이건 내 공이에요.'], ['This is my book.', '📕', '이건 내 책이에요.'], ['This is my cup.', '🥤', '이건 내 컵이에요.']],
        talk: [{ say: 'What is this?', ko: '이건 뭐예요? (🧸)', show: { emoji: '🧸' }, options: [{ text: 'This is my teddy bear!', ok: true }, { text: 'This is my cup!', ok: false }, { text: 'I am sleepy.', ok: false }], reply: 'Wow, it is so cute!' }]
      }),
      sentenceLesson({
        id: 'l4-4', title: 'I can ~ 할 수 있어요', emoji: '🏃', intro: 'What can you do? I can jump!', introKo: '할 수 있는 것을 말해요!',
        model: 'I can jump! I can run! What can you do?', pattern: 'I can ___.', modelKo: '"I can ___" = 나는 ___ 할 수 있어요',
        items: [['I can run.', '🏃', '나는 달릴 수 있어요.'], ['I can swim.', '🏊', '나는 수영할 수 있어요.'], ['I can dance.', '💃', '나는 춤출 수 있어요.'], ['I can sing.', '🎤', '나는 노래할 수 있어요.'], ['I can ride a bike.', '🚲', '나는 자전거를 탈 수 있어요.']],
        talk: [{ say: 'Can you swim?', ko: '수영할 수 있어요?', options: [{ text: 'Yes, I can!', ok: true }, { text: "No, I can't.", ok: true }, { text: 'I like red.', ok: false }], reply: 'Great! Swimming is fun!' }]
      }),
      sentenceLesson({
        id: 'l4-5', title: 'in / on / under', emoji: '📦', intro: 'Where is the cat? Let\'s find out!', introKo: '고양이는 어디 있을까요?',
        model: 'In, on, under. Where is the cat?', pattern: 'in · on · under', modelKo: 'in = 안에, on = 위에, under = 아래에',
        items: [['The cat is in the box.', '🐱', '고양이가 상자 안에 있어요.', { scene: 'in' }], ['The cat is on the box.', '🐱', '고양이가 상자 위에 있어요.', { scene: 'on' }], ['The cat is under the box.', '🐱', '고양이가 상자 아래에 있어요.', { scene: 'under' }]],
        talk: [{ say: 'Where is the cat?', ko: '고양이는 어디 있어요?', show: { scene: 'on', emoji: '🐱' }, options: [{ text: 'It is on the box!', ok: true }, { text: 'It is in the box!', ok: false }, { text: 'It is under the box!', ok: false }], reply: 'Yes! The cat is on the box!' }]
      }),
      sentenceLesson({
        id: 'l4-6', title: 'Weather 날씨', emoji: '🌦️', intro: "How's the weather today? Let's look outside!", introKo: '오늘 날씨는 어때요?',
        model: "How's the weather? It's sunny!", pattern: "It's ___.", modelKo: '날씨는 "It\'s ___"로 말해요',
        items: [["It's sunny.", '☀️', '맑아요.'], ["It's rainy.", '🌧️', '비가 와요.'], ["It's snowy.", '❄️', '눈이 와요.'], ["It's windy.", '🌬️', '바람이 불어요.'], ["It's cloudy.", '☁️', '흐려요.']],
        talk: [{ say: "How's the weather today?", ko: '오늘 날씨 어때요? (☀️)', show: { emoji: '☀️' }, options: [{ text: "It's sunny!", ok: true }, { text: "It's snowy!", ok: false }, { text: "I'm a cat!", ok: false }], reply: "Yes! Let's play outside!" }]
      }),
      sentenceLesson({
        id: 'l4-7', title: 'What color? 색깔 문장', emoji: '🎨', intro: 'What color is it? Let\'s make sentences with colors!', introKo: '색깔로 문장을 만들어요!',
        model: 'The apple is red. The banana is yellow.', pattern: 'The ___ is ___.', modelKo: '"The ___ is (색깔)"',
        items: [['The apple is red.', '🍎', '사과는 빨개요.'], ['The banana is yellow.', '🍌', '바나나는 노래요.'], ['The frog is green.', '🐸', '개구리는 초록색이에요.'], ['The sky is blue.', '🌌', '하늘은 파래요.'], ['The grapes are purple.', '🍇', '포도는 보라색이에요.']],
        talk: [{ say: 'What color is the banana?', ko: '바나나는 무슨 색이에요?', show: { emoji: '🍌' }, options: [{ text: 'It is yellow!', ok: true }, { text: 'It is blue!', ok: false }, { text: 'It is a dog!', ok: false }], reply: 'Right! The banana is yellow!' }]
      })
    ]
  };

  // ======================= LEVEL 5 : 8~10세 읽기·대화 =======================
  function storyLesson(o) {
    const steps = [];
    o.vocab.forEach(([w, e, ko]) => {
      steps.push({ type: 'say', say: `${cap(w)}.`, show: { emoji: e, word: w }, ko: `오늘의 단어: ${w} = ${ko}` });
      steps.push({ type: 'repeat', say: `${cap(w)}!`, target: w, show: { emoji: e, word: w }, mean: ko, ko: `"${w}" 따라 말해 봐요!` });
    });
    steps.push({ type: 'story', title: o.title, say: "Let's read a story! Listen carefully.", pages: o.pages, ko: '이야기를 읽어요! 잘 들어 봐요.' });
    o.questions.forEach((q) => steps.push(Object.assign({ type: 'choose', ko: q.ko }, q)));
    o.retell.forEach(([s, ko]) => steps.push({ type: 'repeat', say: s, target: s, ko: `따라 읽어 봐요: ${ko}` }));
    return { id: o.id, title: o.title, emoji: o.emoji, intro: o.intro, introKo: o.introKo, steps };
  }

  function talkLesson(o) {
    const steps = [{ type: 'say', say: o.setup, show: { emoji: o.emoji, word: o.title }, ko: o.setupKo, anim: 'wave' }];
    o.turns.forEach((t) => steps.push(Object.assign({ type: 'talk' }, t)));
    o.practice.forEach(([s, ko]) => steps.push({ type: 'repeat', say: s, target: s, ko: `따라 말해 봐요: ${ko}` }));
    return { id: o.id, title: o.title, emoji: o.emoji, intro: o.intro, introKo: o.introKo, steps };
  }

  const level5 = {
    id: 'L5', name: '읽기와 대화', age: 'Level 5', emoji: '🦅', color: '#b47cff',
    desc: '영어 동화 읽기와 실전 대화',
    lessons: [
      storyLesson({
        id: 'l5-1', title: 'Max and the Red Ball', emoji: '🐕', intro: 'Today we will read a story about a dog named Max!', introKo: '강아지 맥스 이야기를 읽어요!',
        vocab: [['ball', '🔴', '공'], ['park', '🌳', '공원'], ['find', '🔍', '찾다']],
        pages: [
          { text: 'Max is a little brown dog.', emoji: '🐕', ko: '맥스는 작은 갈색 강아지예요.' },
          { text: 'Max has a red ball. He loves his ball.', emoji: '🐕🔴', ko: '맥스에게는 빨간 공이 있어요. 맥스는 공을 정말 좋아해요.' },
          { text: 'One day, Max goes to the park.', emoji: '🌳🐕', ko: '어느 날, 맥스는 공원에 가요.' },
          { text: 'Oh no! Where is the red ball?', emoji: '😟❓', ko: '이런! 빨간 공이 어디 있지?' },
          { text: 'Max looks under the tree. Max looks in the grass.', emoji: '🌳🔍', ko: '맥스는 나무 아래를 봐요. 풀 속도 봐요.' },
          { text: 'A girl says, here is your ball, Max!', emoji: '👧🔴', ko: '한 소녀가 말해요. "맥스, 여기 네 공이야!"' },
          { text: 'Max is so happy. Thank you, friend!', emoji: '🐕💖', ko: '맥스는 정말 행복해요. 고마워, 친구야!' }
        ],
        questions: [
          { say: 'What color is the ball?', answer: 'red', ko: '공은 무슨 색이에요?', options: [{ id: 'red', emoji: '🔴', label: 'red' }, { id: 'blue', emoji: '🔵', label: 'blue' }, { id: 'green', emoji: '🟢', label: 'green' }] },
          { say: 'Where does Max go?', answer: 'park', ko: '맥스는 어디에 가요?', options: [{ id: 'park', emoji: '🌳', label: 'the park' }, { id: 'school', emoji: '🏫', label: 'school' }, { id: 'beach', emoji: '🏖️', label: 'the beach' }] },
          { say: 'Who finds the ball?', answer: 'girl', ko: '누가 공을 찾아 줬어요?', options: [{ id: 'girl', emoji: '👧', label: 'a girl' }, { id: 'cat', emoji: '🐱', label: 'a cat' }, { id: 'dad', emoji: '👨', label: 'a dad' }] }
        ],
        retell: [['Max has a red ball.', '맥스에게는 빨간 공이 있어요.'], ['Max is so happy.', '맥스는 정말 행복해요.']]
      }),
      talkLesson({
        id: 'l5-2', title: 'Nice to meet you', emoji: '🤝', intro: "Let's make a new friend! Let's practice talking!", introKo: '새 친구를 사귀는 대화를 연습해요!',
        setup: "Let's pretend we are meeting for the first time!", setupKo: '처음 만난 친구처럼 이야기해 봐요!',
        turns: [
          { say: "Hi! I'm {T}. What's your name?", ko: '안녕! 나는 {T}야. 이름이 뭐야?', options: [{ text: 'My name is Mina.', ok: true }, { text: 'My name is Jun.', ok: true }, { text: "I'm a pizza.", ok: false }], reply: 'Nice to meet you!' },
          { say: 'How old are you?', ko: '몇 살이야?', options: [{ text: "I'm eight years old.", ok: true }, { text: "I'm nine years old.", ok: true }, { text: "It's sunny.", ok: false }], reply: 'Wow, you are so big!' },
          { say: 'What is your favorite food?', ko: '제일 좋아하는 음식이 뭐야?', options: [{ text: 'My favorite food is pizza.', ok: true }, { text: 'I like kimbap.', ok: true }, { text: 'I am blue.', ok: false }], reply: 'Yummy! I like that too!' },
          { say: 'Do you want to play with me?', ko: '나랑 같이 놀래?', options: [{ text: "Sure! Let's play!", ok: true }, { text: 'Yes, I do!', ok: true }, { text: 'Goodbye, cat.', ok: false }], reply: 'Yay! We are friends now!' }
        ],
        practice: [['Nice to meet you.', '만나서 반가워.'], ["What's your name?", '이름이 뭐야?'], ['How old are you?', '몇 살이야?']]
      }),
      storyLesson({
        id: 'l5-3', title: "Coco's Big Lunch", emoji: '🐈', intro: 'Today we will read about a hungry cat named Coco!', introKo: '배고픈 고양이 코코 이야기를 읽어요!',
        vocab: [['hungry', '😋', '배고픈'], ['fish', '🐟', '생선'], ['full', '😌', '배부른']],
        pages: [
          { text: 'Coco is a little white cat.', emoji: '🐈', ko: '코코는 작은 하얀 고양이예요.' },
          { text: 'Coco is very hungry.', emoji: '😿', ko: '코코는 아주 배가 고파요.' },
          { text: 'She eats one fish. Yum!', emoji: '🐟', ko: '코코는 생선 한 마리를 먹어요. 냠!' },
          { text: 'She drinks some milk. Yum, yum!', emoji: '🥛', ko: '우유도 조금 마셔요. 냠냠!' },
          { text: 'Then she eats two more fish!', emoji: '🐟🐟', ko: '그리고 생선 두 마리를 더 먹어요!' },
          { text: 'Now Coco is full. She is sleepy.', emoji: '😺💤', ko: '이제 코코는 배불러요. 졸려요.' },
          { text: 'Good night, Coco!', emoji: '🌙', ko: '잘 자, 코코!' }
        ],
        questions: [
          { say: 'What color is Coco?', answer: 'white', ko: '코코는 무슨 색이에요?', options: [{ id: 'white', emoji: '⚪', label: 'white' }, { id: 'black', emoji: '⚫', label: 'black' }, { id: 'orange', emoji: '🟠', label: 'orange' }] },
          { say: 'What does Coco drink?', answer: 'milk', ko: '코코는 무엇을 마셔요?', options: [{ id: 'milk', emoji: '🥛', label: 'milk' }, { id: 'juice', emoji: '🧃', label: 'juice' }, { id: 'water', emoji: '💧', label: 'water' }] },
          { say: 'How many fish does Coco eat?', answer: '3', ko: '코코는 생선을 모두 몇 마리 먹었어요?', options: [{ id: '1', big: '1' }, { id: '2', big: '2' }, { id: '3', big: '3' }] }
        ],
        retell: [['Coco is very hungry.', '코코는 아주 배고파요.'], ['Now Coco is full.', '이제 코코는 배불러요.']]
      }),
      talkLesson({
        id: 'l5-4', title: 'Ice Cream Shop', emoji: '🍦', intro: "Let's go to the ice cream shop and order!", introKo: '아이스크림 가게에서 주문해 봐요!',
        setup: "I am the ice cream shop owner. You are my customer. Let's go!", setupKo: '선생님은 가게 주인, 여러분은 손님이에요!',
        turns: [
          { say: 'Hello! Welcome to my ice cream shop!', ko: '안녕하세요! 아이스크림 가게에 오신 걸 환영해요!', options: [{ text: 'Hello!', ok: true }, { text: 'Hi! Nice shop!', ok: true }, { text: 'Good night!', ok: false }], reply: 'What flavor do you want?' },
          { say: 'We have chocolate, strawberry, and vanilla.', ko: '초코, 딸기, 바닐라가 있어요. 뭘 드릴까요?', options: [{ text: 'Chocolate, please.', ok: true }, { text: 'Strawberry, please.', ok: true }, { text: 'Vanilla, please.', ok: true }], reply: 'Good choice!' },
          { say: 'One scoop or two scoops?', ko: '한 스쿱? 두 스쿱?', options: [{ text: 'Two scoops, please!', ok: true }, { text: 'One scoop, please.', ok: true }, { text: 'I am a tiger.', ok: false }], reply: 'Here you are!' },
          { say: 'Here is your ice cream!', ko: '여기 아이스크림 나왔어요!', options: [{ text: 'Thank you!', ok: true }, { text: 'Thank you so much!', ok: true }, { text: "I'm sorry.", ok: false }], reply: 'You are welcome! Enjoy!' }
        ],
        practice: [['Chocolate, please.', '초콜릿 주세요.'], ['Two scoops, please.', '두 스쿱 주세요.'], ['Thank you so much!', '정말 고마워요!']]
      }),
      storyLesson({
        id: 'l5-5', title: 'A Day at the Beach', emoji: '🏖️', intro: "Let's read a story about a fun day at the beach!", introKo: '바닷가에서의 하루 이야기를 읽어요!',
        vocab: [['beach', '🏖️', '해변'], ['sandcastle', '🏰', '모래성'], ['wave', '🌊', '파도']],
        pages: [
          { text: 'It is a hot, sunny day.', emoji: '☀️', ko: '덥고 맑은 날이에요.' },
          { text: 'Lily and her dad go to the beach.', emoji: '👧👨🏖️', ko: '릴리와 아빠는 해변에 가요.' },
          { text: 'They build a big sandcastle.', emoji: '🏰', ko: '둘은 커다란 모래성을 만들어요.' },
          { text: 'Splash! A big wave comes.', emoji: '🌊', ko: '철썩! 큰 파도가 와요.' },
          { text: 'Oh no! The sandcastle is gone!', emoji: '😮', ko: '이런! 모래성이 사라졌어요!' },
          { text: 'Lily laughs. Let\'s build it again, Dad!', emoji: '😆', ko: '릴리는 웃어요. "아빠, 다시 만들어요!"' },
          { text: 'They build an even bigger one. What a great day!', emoji: '🏰✨', ko: '둘은 더 큰 모래성을 만들어요. 정말 멋진 날이에요!' }
        ],
        questions: [
          { say: 'Where do Lily and her dad go?', answer: 'beach', ko: '릴리와 아빠는 어디에 가요?', options: [{ id: 'beach', emoji: '🏖️', label: 'the beach' }, { id: 'zoo', emoji: '🦁', label: 'the zoo' }, { id: 'park', emoji: '🌳', label: 'the park' }] },
          { say: 'What breaks the sandcastle?', answer: 'wave', ko: '무엇이 모래성을 무너뜨렸나요?', options: [{ id: 'wave', emoji: '🌊', label: 'a wave' }, { id: 'dog', emoji: '🐶', label: 'a dog' }, { id: 'wind', emoji: '🌬️', label: 'the wind' }] },
          { say: 'How does Lily feel at the end?', answer: 'happy', ko: '마지막에 릴리의 기분은?', options: [{ id: 'happy', emoji: '😆', label: 'happy' }, { id: 'sad', emoji: '😢', label: 'sad' }, { id: 'angry', emoji: '😠', label: 'angry' }] }
        ],
        retell: [['They build a big sandcastle.', '둘은 커다란 모래성을 만들어요.'], ['What a great day!', '정말 멋진 날이에요!']]
      }),
      talkLesson({
        id: 'l5-6', title: 'My Weekend 주말 이야기', emoji: '🎡', intro: "Let's talk about the weekend!", introKo: '주말에 한 일을 이야기해요!',
        setup: 'Tell me about your weekend! We use words like played, went, and ate.', setupKo: '지난 일은 played, went, ate처럼 말해요!',
        turns: [
          { say: 'What did you do on the weekend?', ko: '주말에 뭐 했어?', options: [{ text: 'I went to the park.', ok: true }, { text: 'I played games.', ok: true }, { text: 'I am a banana.', ok: false }], reply: 'That sounds fun!' },
          { say: 'Who did you go with?', ko: '누구랑 갔어?', options: [{ text: 'I went with my family.', ok: true }, { text: 'I went with my friend.', ok: true }, { text: 'It was purple.', ok: false }], reply: 'How nice!' },
          { say: 'What did you eat?', ko: '뭘 먹었어?', options: [{ text: 'I ate pizza.', ok: true }, { text: 'I ate ice cream.', ok: true }, { text: 'I ate a car.', ok: false }], reply: 'Yummy! I am hungry now!' },
          { say: 'Did you have fun?', ko: '재미있었어?', options: [{ text: 'Yes, I had so much fun!', ok: true }, { text: 'Yes, it was great!', ok: true }, { text: 'No, I am a fish.', ok: false }], reply: 'I am so happy to hear that!' }
        ],
        practice: [['I went to the park.', '나는 공원에 갔어요.'], ['I ate pizza.', '나는 피자를 먹었어요.'], ['I had so much fun!', '정말 재미있었어요!']]
      })
    ]
  };

  // ---------- 10단계 구성 (나이 대신 실력 단계) ----------
  const L10 = [
    { name: '알파벳 ①', desc: 'A~P 글자 보고, 말하고, 그려요', emoji: '🐣', color: '#ffb84d', from: level1, idx: [0, 1, 2, 3] },
    { name: '알파벳 ②', desc: 'Q~Z 글자와 ABC 노래', emoji: '🐥', color: '#ffc94d', from: level1, idx: [4, 5, 6, 7] },
    { name: '첫 단어', desc: '인사·색깔·동물·과일', emoji: '🐤', color: '#ffd93b', from: level2, idx: [0, 1, 2, 3] },
    { name: '노래와 단어', desc: '숫자·몸·하늘·가족과 동요', emoji: '🐔', color: '#d4e157', from: level2, idx: [4, 5, 6, 7] },
    { name: '글자 소리', desc: 'A~Z 파닉스 소리', emoji: '🐸', color: '#7ed957', from: level3, idx: [0, 1, 2, 3] },
    { name: '소리 합쳐 읽기', desc: '짧은 모음으로 단어 읽기', emoji: '🐢', color: '#4cd4a0', from: level3, idx: [4, 5, 6, 7] },
    { name: '문장 말하기 ①', desc: '기분·좋아하는 것·할 수 있는 것', emoji: '🐦', color: '#4dc3ff', from: level4, idx: [0, 1, 2, 3] },
    { name: '문장 말하기 ②', desc: '위치·날씨·색깔 문장', emoji: '🐬', color: '#5b9dff', from: level4, idx: [4, 5, 6] },
    { name: '동화와 대화 ①', desc: '영어 동화 읽기와 첫 대화', emoji: '🦉', color: '#9b7cff', from: level5, idx: [0, 1, 2] },
    { name: '동화와 대화 ②', desc: '긴 동화와 실전 대화', emoji: '🦅', color: '#c47cff', from: level5, idx: [3, 4, 5] }
  ];
  const LEVELS = L10.map((x, i) => ({
    id: 'L' + (i + 1), name: x.name, age: 'Level ' + (i + 1), emoji: x.emoji, color: x.color, desc: x.desc,
    lessons: x.idx.map((k) => x.from.lessons[k])
  }));

  // ---------- 레벨별 단어장 (수업에서 자동으로 모음) ----------
  const WORDS = {};
  LEVELS.forEach((lv, i) => {
    const seen = new Set();
    WORDS[i + 1] = [];
    lv.lessons.forEach((ls) => ls.steps.forEach((st) => {
      if (st.type !== 'repeat' || !st.show || !st.show.emoji || seen.has(st.target)) return;
      if (/^[A-Z]$/.test(st.target)) return;
      seen.add(st.target);
      WORDS[i + 1].push({ w: st.target, e: st.show.emoji, ko: st.mean || '', say: st.say, lesson: ls.id });
    }));
  });

  // ---------- 음성 파일 ID (FNV-1a) ----------
  function hash(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  const TEACHERS = { emma: 'Emma', tom: 'Tom' };
  function lineId(voice, text) { return hash(voice + '|' + text); }
  function teacherText(text, teacherKey) { return text.replace(/\{T\}/g, (typeof HF !== 'undefined' && HF._tName) || TEACHERS[teacherKey] || 'Emma'); }

  function collectLines() {
    const tSet = new Set();
    const kSet = new Set();
    Object.values(PHRASES).forEach((arr) => arr.forEach((s) => tSet.add(s)));
    LEVELS.forEach((lv) => lv.lessons.forEach((ls) => {
      if (ls.intro) tSet.add(ls.intro);
      ls.steps.forEach((st) => {
        if (st.say) tSet.add(st.say);
        if (st.reply) tSet.add(st.reply);
        if (st.type === 'story') st.pages.forEach((p) => tSet.add(p.text));
        if (st.type === 'talk') st.options.filter((o) => o.ok).forEach((o) => kSet.add(o.text));
      });
    }));
    (HF._extraTeacher || []).forEach((t) => tSet.add(t));
    (HF._extraKid || []).forEach((t) => kSet.add(t));
    const out = [];
    tSet.forEach((t) => Object.keys(TEACHERS).forEach((v) => {
      const text = teacherText(t, v);
      out.push({ id: lineId(v, text), voice: v, text });
    }));
    kSet.forEach((t) => out.push({ id: lineId('kid', t), voice: 'kid', text: t }));
    const seen = new Set();
    return out.filter((l) => (seen.has(l.id) ? false : seen.add(l.id)));
  }

  const HF = { LEVELS, WORDS, PHRASES, TEACHERS, hash, lineId, teacherText, collectLines, shuffle: shuffleLive, cap, _extraTeacher: [], _extraKid: [] };
  if (typeof module !== 'undefined' && module.exports) module.exports = HF;
  else root.HF = HF;
})(typeof window !== 'undefined' ? window : globalThis);
