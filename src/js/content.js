/* =========================================================
   자유모드 콘텐츠: 단계별 원서(그림책), 프리토킹 주제, 레벨 테스트,
   버디 캐릭터, 상점 아이템, 배지
   ========================================================= */
(function (root) {
  'use strict';
  const HF = typeof module !== 'undefined' && module.exports ? require('./lessons.js') : root.HF;

  // ---------------- 단계별 원서 (직접 쓴 그림책) ----------------
  const READERS = [
    // Level 1
    { id: 'r1-1', level: 1, title: 'I See Colors', emoji: '🌈', pages: [
      { text: 'I see a red apple.', emoji: '🍎', ko: '빨간 사과가 보여요.' },
      { text: 'I see a yellow sun.', emoji: '☀️', ko: '노란 해가 보여요.' },
      { text: 'I see a green frog.', emoji: '🐸', ko: '초록 개구리가 보여요.' },
      { text: 'I see a blue fish.', emoji: '🐟', ko: '파란 물고기가 보여요.' },
      { text: 'I see a rainbow!', emoji: '🌈', ko: '무지개가 보여요!' }
    ] },
    { id: 'r1-2', level: 1, title: 'Hello, Animals!', emoji: '🐾', pages: [
      { text: 'Hello, cat!', emoji: '🐱', ko: '안녕, 고양이야!' },
      { text: 'Hello, dog!', emoji: '🐶', ko: '안녕, 강아지야!' },
      { text: 'Hello, bear!', emoji: '🐻', ko: '안녕, 곰아!' },
      { text: 'Hello, lion!', emoji: '🦁', ko: '안녕, 사자야!' },
      { text: 'Hello, friends!', emoji: '🐱🐶🐻🦁', ko: '안녕, 친구들!' }
    ] },
    // Level 2
    { id: 'r2-1', level: 2, title: 'On the Farm', emoji: '🚜', pages: [
      { text: 'This is a farm.', emoji: '🚜', ko: '여기는 농장이에요.' },
      { text: 'The cow says moo.', emoji: '🐮', ko: '소는 음매 해요.' },
      { text: 'The duck says quack.', emoji: '🦆', ko: '오리는 꽥꽥 해요.' },
      { text: 'The pig says oink.', emoji: '🐷', ko: '돼지는 꿀꿀 해요.' },
      { text: 'The sheep says baa.', emoji: '🐑', ko: '양은 매애 해요.' },
      { text: 'I love the farm!', emoji: '💖', ko: '나는 농장이 좋아요!' }
    ] },
    { id: 'r2-2', level: 2, title: 'Count with Me', emoji: '🔢', pages: [
      { text: 'One big sun.', emoji: '☀️', ko: '커다란 해 하나.' },
      { text: 'Two little birds.', emoji: '🐦🐦', ko: '작은 새 두 마리.' },
      { text: 'Three red apples.', emoji: '🍎🍎🍎', ko: '빨간 사과 세 개.' },
      { text: 'Four yellow ducks.', emoji: '🦆🦆🦆🦆', ko: '노란 오리 네 마리.' },
      { text: 'Five happy friends!', emoji: '😊😊😊😊😊', ko: '행복한 친구 다섯 명!' }
    ] },
    // Level 3
    { id: 'r3-1', level: 3, title: 'Sam and the Bus', emoji: '🚌', pages: [
      { text: 'Sam has a big red bus.', emoji: '👦🚌', ko: '샘에게는 커다란 빨간 버스가 있어요.' },
      { text: 'A cat gets on the bus.', emoji: '🐱', ko: '고양이가 버스에 타요.' },
      { text: 'A dog gets on the bus.', emoji: '🐶', ko: '강아지가 버스에 타요.' },
      { text: 'A pig gets on the bus.', emoji: '🐷', ko: '돼지가 버스에 타요.' },
      { text: 'The bus is full. Beep, beep!', emoji: '🚌💨', ko: '버스가 꽉 찼어요. 빵빵!' },
      { text: 'Sam and his pals have fun.', emoji: '🎉', ko: '샘과 친구들은 신나게 놀아요.' }
    ] },
    { id: 'r3-2', level: 3, title: 'Ten Red Hens', emoji: '🐔', pages: [
      { text: 'Ten red hens sit in a pen.', emoji: '🐔', ko: '빨간 암탉 열 마리가 우리 안에 앉아 있어요.' },
      { text: 'A fox is in the den.', emoji: '🦊', ko: '여우가 굴 속에 있어요.' },
      { text: 'The fox wants a hen.', emoji: '🦊🐔', ko: '여우는 암탉을 잡고 싶어요.' },
      { text: 'Get set, hens! Run, run, run!', emoji: '🏃', ko: '준비, 암탉들아! 달려, 달려!' },
      { text: 'The hens get in the shed. Yes!', emoji: '🏠', ko: '암탉들은 헛간에 쏙 들어가요. 성공!' }
    ] },
    // Level 4
    { id: 'r4-1', level: 4, title: 'I Can Help!', emoji: '🧹', pages: [
      { text: 'I can help my mom.', emoji: '👩', ko: '나는 엄마를 도울 수 있어요.' },
      { text: 'I can wash the dishes.', emoji: '🍽️', ko: '나는 설거지를 할 수 있어요.' },
      { text: 'I can feed my dog.', emoji: '🐶', ko: '나는 강아지 밥을 줄 수 있어요.' },
      { text: 'I can water the flowers.', emoji: '🌷', ko: '나는 꽃에 물을 줄 수 있어요.' },
      { text: 'My mom says, thank you!', emoji: '💖', ko: '엄마가 말해요. "고마워!"' },
      { text: 'I am a good helper.', emoji: '🌟', ko: '나는 착한 도우미예요.' }
    ] },
    { id: 'r4-2', level: 4, title: 'A Rainy Day', emoji: '🌧️', pages: [
      { text: 'It is rainy today.', emoji: '🌧️', ko: '오늘은 비가 와요.' },
      { text: 'I put on my boots.', emoji: '👢', ko: '나는 장화를 신어요.' },
      { text: 'I take my yellow umbrella.', emoji: '☂️', ko: '나는 노란 우산을 챙겨요.' },
      { text: 'I jump in the puddles. Splash!', emoji: '💦', ko: '물웅덩이에서 폴짝! 첨벙!' },
      { text: 'Now the sun is out.', emoji: '🌤️', ko: '이제 해가 떴어요.' },
      { text: 'Look! A rainbow!', emoji: '🌈', ko: '봐요! 무지개예요!' }
    ] },
    // Level 5
    { id: 'r5-1', level: 5, title: 'The Brave Little Ant', emoji: '🐜', pages: [
      { text: 'Annie was a very small ant.', emoji: '🐜', ko: '애니는 아주 작은 개미였어요.' },
      { text: 'One day, a leaf fell into the river with her friend on it.', emoji: '🍃🌊', ko: '어느 날, 친구가 탄 나뭇잎이 강물에 떨어졌어요.' },
      { text: 'Everyone said, we are too small to help.', emoji: '😟', ko: '모두가 말했어요. "우리는 너무 작아서 도울 수 없어."' },
      { text: 'But Annie had an idea.', emoji: '💡', ko: '하지만 애니에게 좋은 생각이 있었어요.' },
      { text: 'She asked all the ants to hold hands and make a bridge.', emoji: '🐜🐜🐜', ko: '애니는 모든 개미들에게 손을 잡고 다리를 만들자고 했어요.' },
      { text: 'Her friend walked across the ant bridge to safety.', emoji: '🌉', ko: '친구는 개미 다리를 건너 무사히 돌아왔어요.' },
      { text: 'Small friends can do big things together!', emoji: '💪', ko: '작은 친구들도 함께라면 큰일을 할 수 있어요!' }
    ] },
    { id: 'r5-2', level: 5, title: 'The Moon Who Wanted to Play', emoji: '🌙', pages: [
      { text: 'Every night, the Moon watched the children sleep.', emoji: '🌙', ko: '매일 밤, 달은 잠든 아이들을 바라보았어요.' },
      { text: 'I wish I could play in the daytime, the Moon said.', emoji: '😔', ko: '"나도 낮에 놀고 싶어." 달이 말했어요.' },
      { text: 'So one morning, the Moon stayed up late.', emoji: '🌅', ko: '그래서 어느 아침, 달은 늦게까지 깨어 있었어요.' },
      { text: 'She saw children laughing in the park.', emoji: '🛝', ko: '달은 공원에서 웃고 있는 아이들을 보았어요.' },
      { text: 'A little girl pointed up and waved. Hello, Moon!', emoji: '👧👋', ko: '한 꼬마가 하늘을 가리키며 손을 흔들었어요. "안녕, 달님!"' },
      { text: 'The Moon smiled. She did not need to play. Being seen was enough.', emoji: '🌝', ko: '달은 미소 지었어요. 놀지 않아도 괜찮았어요. 누군가 봐 주는 것만으로 충분했거든요.' }
    ] }
  ];

  // ---------------- 프리토킹 주제 ----------------
  const TOPICS = [
    { id: 't1-1', level: 1, title: '색깔 놀이', emoji: '🎨', opener: "Let's talk about colors! What color do you like?",
      turns: [
        { say: 'What color do you like?', options: [{ text: 'Red!', ok: true }, { text: 'Blue!', ok: true }, { text: 'Yellow!', ok: true }], reply: 'Wow, that is a pretty color!' },
        { say: 'What color is a banana?', show: { emoji: '🍌' }, options: [{ text: 'Yellow!', ok: true }, { text: 'Blue!', ok: false }, { text: 'Purple!', ok: false }], reply: 'Yes! A banana is yellow!' }
      ] },
    { id: 't1-2', level: 1, title: '동물 친구', emoji: '🐶', opener: "Let's talk about animals! Do you like dogs?",
      turns: [
        { say: 'Do you like dogs?', show: { emoji: '🐶' }, options: [{ text: 'Yes!', ok: true }, { text: 'No!', ok: true }], reply: 'Dogs say woof, woof!' },
        { say: 'What animal is this?', show: { emoji: '🐱' }, options: [{ text: 'A cat!', ok: true }, { text: 'A lion!', ok: false }], reply: 'Right! Meow!' }
      ] },
    { id: 't2-1', level: 2, title: '내가 좋아하는 것', emoji: '💖', opener: 'Tell me what you like! What is your favorite fruit?',
      turns: [
        { say: 'What is your favorite fruit?', options: [{ text: 'Apples!', ok: true }, { text: 'Bananas!', ok: true }, { text: 'Strawberries!', ok: true }], reply: 'Yummy! I like fruit too!' },
        { say: 'What is your favorite animal?', options: [{ text: 'Dogs!', ok: true }, { text: 'Cats!', ok: true }, { text: 'Lions!', ok: true }], reply: 'Cool! That is a great animal!' }
      ] },
    { id: 't2-2', level: 2, title: '우리 가족', emoji: '👨‍👩‍👧', opener: 'Tell me about your family! Who do you live with?',
      turns: [
        { say: 'Who do you live with?', options: [{ text: 'My mom and dad.', ok: true }, { text: 'My family.', ok: true }, { text: 'A banana.', ok: false }], reply: 'That sounds so nice!' },
        { say: 'Do you have a brother or sister?', options: [{ text: 'Yes, I do!', ok: true }, { text: "No, I don't.", ok: true }], reply: 'Thank you for telling me!' }
      ] },
    { id: 't3-1', level: 3, title: '오늘 하루', emoji: '📅', opener: 'How was your day today? Tell me!',
      turns: [
        { say: 'How are you today?', options: [{ text: "I'm happy!", ok: true }, { text: "I'm tired.", ok: true }, { text: "I'm hungry!", ok: true }], reply: 'Thank you for sharing!' },
        { say: 'What did you eat for lunch?', options: [{ text: 'I ate rice.', ok: true }, { text: 'I ate noodles.', ok: true }, { text: 'I ate a car.', ok: false }], reply: 'Yummy! Sounds good!' }
      ] },
    { id: 't3-2', level: 3, title: '놀이 시간', emoji: '⚽', opener: "Let's talk about playing! What do you like to play?",
      turns: [
        { say: 'What do you like to play?', options: [{ text: 'I like to play soccer.', ok: true }, { text: 'I like to play games.', ok: true }, { text: 'I like blocks.', ok: true }], reply: 'That sounds so fun!' },
        { say: 'Do you play with your friends?', options: [{ text: 'Yes, I do!', ok: true }, { text: 'Sometimes.', ok: true }], reply: 'Friends make playing more fun!' }
      ] },
    { id: 't4-1', level: 4, title: '학교와 유치원', emoji: '🏫', opener: "Let's talk about school! What do you do at school?",
      turns: [
        { say: 'What do you do at school?', options: [{ text: 'I read books.', ok: true }, { text: 'I play with friends.', ok: true }, { text: 'I sing songs.', ok: true }], reply: 'Wow, school is fun!' },
        { say: 'Who is your best friend?', options: [{ text: 'My best friend is Mina.', ok: true }, { text: 'My best friend is Jun.', ok: true }], reply: 'What a great friend!' }
      ] },
    { id: 't4-2', level: 4, title: '주말 계획', emoji: '🎡', opener: 'What do you want to do this weekend?',
      turns: [
        { say: 'What do you want to do this weekend?', options: [{ text: 'I want to go to the park.', ok: true }, { text: 'I want to watch a movie.', ok: true }, { text: 'I want to play games.', ok: true }], reply: 'That sounds like a great plan!' },
        { say: 'Who will you go with?', options: [{ text: 'With my family.', ok: true }, { text: 'With my friends.', ok: true }], reply: 'Have a wonderful weekend!' }
      ] },
    { id: 't5-1', level: 5, title: '꿈과 장래희망', emoji: '🚀', opener: 'What do you want to be when you grow up?',
      turns: [
        { say: 'What do you want to be when you grow up?', options: [{ text: 'I want to be a doctor.', ok: true }, { text: 'I want to be a scientist.', ok: true }, { text: 'I want to be a soccer player.', ok: true }], reply: 'That is a wonderful dream!' },
        { say: 'Why do you want to do that?', options: [{ text: 'Because I want to help people.', ok: true }, { text: 'Because it is fun!', ok: true }], reply: 'I believe you can do it!' }
      ] },
    { id: 't5-2', level: 5, title: '만약에 놀이', emoji: '🦸', opener: 'If you had a superpower, what would it be?',
      turns: [
        { say: 'If you had a superpower, what would it be?', options: [{ text: 'I would fly!', ok: true }, { text: 'I would be invisible!', ok: true }, { text: 'I would be super strong!', ok: true }], reply: 'Wow! That is so cool!' },
        { say: 'What would you do with it?', options: [{ text: 'I would help people.', ok: true }, { text: 'I would travel the world.', ok: true }], reply: 'You would be an amazing hero!' }
      ] }
  ];

  // ---------------- 레벨 테스트 ----------------
  const PLACEMENT = [
    { level: 1, type: 'choose', say: 'Where is the letter B?', answer: 'B', options: ['B', 'D', 'P'].map((x) => ({ id: x, big: x })) },
    { level: 1, type: 'choose', say: 'Where is the letter M?', answer: 'M', options: ['N', 'M', 'W'].map((x) => ({ id: x, big: x })) },
    { level: 2, type: 'choose', say: 'Where is the banana?', answer: 'banana', options: [{ id: 'banana', emoji: '🍌' }, { id: 'apple', emoji: '🍎' }, { id: 'grapes', emoji: '🍇' }] },
    { level: 2, type: 'choose', say: 'Which one is blue?', answer: 'blue', options: [{ id: 'red', emoji: '🔴' }, { id: 'blue', emoji: '🔵' }, { id: 'green', emoji: '🟢' }] },
    { level: 3, type: 'choose', say: 'Which word starts with S?', answer: 'sun', options: [{ id: 'sun', emoji: '☀️' }, { id: 'moon', emoji: '🌙' }, { id: 'cat', emoji: '🐱' }] },
    { level: 3, type: 'choose', say: 'Find the word: pig.', answer: 'pig', show: { emoji: '🐷' }, options: [{ id: 'pig', big: 'pig' }, { id: 'big', big: 'big' }, { id: 'dig', big: 'dig' }] },
    { level: 4, type: 'choose', say: "I'm sleepy.", prompt: 'listen', answer: 'sleepy', options: [{ id: 'happy', emoji: '😊' }, { id: 'sleepy', emoji: '😴' }, { id: 'angry', emoji: '😠' }] },
    { level: 4, type: 'choose', say: 'The cat is under the box.', prompt: 'listen', answer: 'under', options: [{ id: 'in', emoji: '🐱', scene: 'in' }, { id: 'on', emoji: '🐱', scene: 'on' }, { id: 'under', emoji: '🐱', scene: 'under' }] },
    { level: 5, type: 'choose', say: 'Tom went to the beach and built a sandcastle. Where did Tom go?', answer: 'beach', options: [{ id: 'zoo', emoji: '🦁', label: 'the zoo' }, { id: 'beach', emoji: '🏖️', label: 'the beach' }, { id: 'school', emoji: '🏫', label: 'school' }] },
    { level: 5, type: 'choose', say: 'Mina was hungry, so she ate a sandwich. Why did Mina eat?', answer: 'hungry', options: [{ id: 'hungry', emoji: '😋', label: 'She was hungry.' }, { id: 'sleepy', emoji: '😴', label: 'She was sleepy.' }, { id: 'cold', emoji: '🥶', label: 'She was cold.' }] }
  ];

  // ---------------- 버디 캐릭터 (이 앱 오리지널) ----------------
  const BUDDIES = [
    { id: 'dino', name: '디노', en: 'Dino', desc: '용감한 아기 공룡', color: '#6fd17a', price: 0 },
    { id: 'bunny', name: '보리', en: 'Bori', desc: '깡총깡총 토끼', color: '#ffd6e5', price: 0 },
    { id: 'kitty', name: '미유', en: 'Miyu', desc: '호기심 많은 고양이', color: '#ffb066', price: 0 },
    { id: 'bear', name: '몽이', en: 'Mongi', desc: '포근한 아기곰', color: '#c28b5c', price: 60 },
    { id: 'robot', name: '삐뽀', en: 'Beepo', desc: '똑똑한 꼬마 로봇', color: '#9ec9ff', price: 80 },
    { id: 'unicorn', name: '루나', en: 'Luna', desc: '반짝이는 유니콘', color: '#f4ecff', price: 120 }
  ];
  const ITEMS = [
    { id: 'crown', name: '왕관', emoji: '👑', price: 50 },
    { id: 'bow', name: '리본', emoji: '🎀', price: 20 },
    { id: 'tophat', name: '신사 모자', emoji: '🎩', price: 30 },
    { id: 'cap', name: '야구 모자', emoji: '🧢', price: 25 },
    { id: 'flower', name: '꽃 머리핀', emoji: '🌸', price: 15 },
    { id: 'glasses', name: '선글라스', emoji: '🕶️', price: 35, slot: 'face' },
    { id: 'grad', name: '졸업 모자', emoji: '🎓', price: 100 },
    { id: 'star', name: '별 지팡이', emoji: '🪄', price: 40, slot: 'hand' },
    { id: 'balloon', name: '풍선', emoji: '🎈', price: 10, slot: 'hand' },
    { id: 'cape', name: '히어로 망토', emoji: '🦸', price: 70, slot: 'back' },
    { id: 'rainbow', name: '무지개 배경', emoji: '🌈', price: 60, slot: 'bg' },
    { id: 'space', name: '우주 배경', emoji: '🌌', price: 80, slot: 'bg' },
    { id: 'sea', name: '바다 배경', emoji: '🌊', price: 60, slot: 'bg' }
  ];
  const BADGES = [
    { id: 'first', name: '첫 수업', emoji: '🎒', desc: '첫 수업 완료' },
    { id: 'lesson10', name: '열 번의 수업', emoji: '📚', desc: '수업 10개 완료' },
    { id: 'streak3', name: '3일 연속', emoji: '🔥', desc: '3일 연속 공부' },
    { id: 'streak7', name: '일주일 연속', emoji: '🏅', desc: '7일 연속 공부' },
    { id: 'words30', name: '단어 수집가', emoji: '🧠', desc: '단어 30개 익히기' },
    { id: 'words100', name: '단어 박사', emoji: '🎓', desc: '단어 100개 익히기' },
    { id: 'reader', name: '꼬마 독서왕', emoji: '📖', desc: '원서 5권 읽기' },
    { id: 'talker', name: '수다쟁이', emoji: '💬', desc: '프리토킹 20번 말하기' },
    { id: 'plan', name: '계획 달인', emoji: '✅', desc: '오늘의 플랜 완료' },
    { id: 'rich', name: '코인 부자', emoji: '💰', desc: '코인 300개 모으기' },
    { id: 'perfect', name: '만점왕', emoji: '🌟', desc: '별 3개 수업 10번' },
    { id: 'level5', name: '레벨 5 도전', emoji: '🦅', desc: 'Level 5 수업 완료' }
  ];

  // ---------------- 보여 주기 놀이 (카메라 → 이 기기 안에서만 판단) ----------------
  // check: color(색) / emotion(표정) / hand(손) / objects(물건 이름, 80가지 중)
  const C = (c) => ({ color: c });
  const O = (...o) => ({ objects: o });
  const SHOW = [
    { level: 1, say: 'Show me something red!', check: C('red'), emoji: '🔴', ko: '빨간 물건을 보여 줘!', yes: 'Yes! That is red! Great job!', word: 'red' },
    { level: 1, say: 'Show me something blue!', check: C('blue'), emoji: '🔵', ko: '파란 물건을 보여 줘!', yes: 'Yes! That is blue! Wonderful!', word: 'blue' },
    { level: 1, say: 'Show me something yellow!', check: C('yellow'), emoji: '🟡', ko: '노란 물건을 보여 줘!', yes: 'Yes! That is yellow! Super!', word: 'yellow' },
    { level: 1, say: 'Make a happy face for me!', check: { emotion: 'happy' }, emoji: '😊', ko: '웃는 얼굴을 보여 줘!', yes: 'What a big smile! I love it!', word: 'happy' },
    { level: 1, say: 'Show me your hand! Wave hello!', check: { hand: true }, emoji: '👋', ko: '손을 보여 주고 흔들어 봐!', yes: 'I see your hand! Hello, hello!', word: 'hand' },
    { level: 2, say: 'Show me something green!', check: C('green'), emoji: '🟢', ko: '초록색 물건을 보여 줘!', yes: 'Yes! That is green! Excellent!', word: 'green' },
    { level: 2, say: 'Show me something orange!', check: C('orange'), emoji: '🟠', ko: '주황색 물건을 보여 줘!', yes: 'Yes! That is orange! Amazing!', word: 'orange' },
    { level: 2, say: 'Show me a teddy bear or a doll!', check: O('teddy bear'), emoji: '🧸', ko: '곰인형이나 인형을 보여 줘!', yes: 'I see a teddy bear! So cute!', word: 'teddy bear' },
    { level: 2, say: 'Show me a ball!', check: O('sports ball'), emoji: '⚽', ko: '공을 보여 줘!', yes: 'I see a ball! Bounce, bounce!', word: 'ball' },
    { level: 2, say: 'Show me a book!', check: O('book'), emoji: '📚', ko: '책을 보여 줘!', yes: 'I see a book! I love books!', word: 'book' },
    { level: 3, say: 'Show me a cup!', check: O('cup', 'wine glass'), emoji: '☕', ko: '컵을 보여 줘!', yes: 'I see a cup! Good job!', word: 'cup' },
    { level: 3, say: 'Show me something purple!', check: C('purple'), emoji: '🟣', ko: '보라색 물건을 보여 줘!', yes: 'Yes! That is purple! Beautiful!', word: 'purple' },
    { level: 3, say: 'Show me a bottle!', check: O('bottle'), emoji: '🍼', ko: '병을 보여 줘!', yes: 'I see a bottle! Great!', word: 'bottle' },
    { level: 3, say: 'Show me a fruit!', check: O('banana', 'apple', 'orange'), emoji: '🍎', ko: '과일을 보여 줘!', yes: 'I see a fruit! Yummy!', word: 'fruit' },
    { level: 4, say: 'Show me something you can eat!', check: O('banana', 'apple', 'orange', 'sandwich', 'broccoli', 'carrot', 'hot dog', 'pizza', 'donut', 'cake'), emoji: '🍽️', ko: '먹을 수 있는 것을 보여 줘!', yes: 'Yummy! I can see food!', word: 'food' },
    { level: 4, say: 'Show me a spoon or a fork!', check: O('spoon', 'fork'), emoji: '🥄', ko: '숟가락이나 포크를 보여 줘!', yes: 'Yes! You eat with that!', word: 'spoon' },
    { level: 4, say: 'Show me a surprised face!', check: { emotion: 'surprise' }, emoji: '😮', ko: '깜짝 놀란 얼굴을 보여 줘!', yes: 'Wow! What a surprised face!', word: 'surprised' },
    { level: 4, say: 'Show me some scissors!', check: O('scissors'), emoji: '✂️', ko: '가위를 보여 줘! (조심!)', yes: 'I see scissors! Be careful!', word: 'scissors' },
    { level: 5, say: 'Show me something that tells time!', check: O('clock', 'cell phone'), emoji: '⏰', ko: '시간을 알려 주는 물건을 보여 줘!', yes: 'Yes! That tells us the time!', word: 'clock' },
    { level: 5, say: 'Show me something you use to brush your teeth!', check: O('toothbrush'), emoji: '🪥', ko: '이 닦을 때 쓰는 것을 보여 줘!', yes: 'A toothbrush! Brush, brush, brush!', word: 'toothbrush' },
    { level: 5, say: 'Show me something you can read!', check: O('book'), emoji: '📖', ko: '읽을 수 있는 것을 보여 줘!', yes: 'A book! Reading is so much fun!', word: 'book' },
    { level: 5, say: 'Show me something you drink from!', check: O('cup', 'bottle', 'wine glass'), emoji: '🥤', ko: '마실 때 쓰는 것을 보여 줘!', yes: 'Yes! We drink from that!', word: 'cup' }
  ];
  const SHOW_MISS = ["Hmm, I can't see it yet. Hold it close to the camera!", 'Almost! Try showing it to me again.'];

  // ---------- 10단계에 맞게 다시 배치 (책·주제·테스트는 쉬운 순서대로 1~10단계) ----------
  READERS.forEach((b, i) => { b.level = i + 1; });
  TOPICS.forEach((t, i) => { t.level = i + 1; });
  PLACEMENT.forEach((q, i) => { q.level = i + 1; });
  [1, 2, 3, 4, 5].forEach((old) => {
    const items = SHOW.filter((x) => x.level === old && !x._lv);
    const half = Math.ceil(items.length / 2);
    items.forEach((x, i) => { x.level = old * 2 - 1 + (i < half ? 0 : 1); x._lv = true; });
  });

  // ---------------- 사이트워드 (자주 보는 단어, Dolch 목록 기반 · 단계별 12개) ----------------
  const SIGHT = [{"level": 1, "name": "사이트워드 ①", "words": [{"w": "I", "ko": "나는", "s": "I am happy.", "sko": "나는 행복해요."}, {"w": "a", "ko": "하나의", "s": "I see a cat.", "sko": "고양이 한 마리가 보여요."}, {"w": "the", "ko": "그", "s": "Look at the sun.", "sko": "해를 봐요."}, {"w": "is", "ko": "~이다", "s": "It is red.", "sko": "그건 빨간색이에요."}, {"w": "it", "ko": "그것", "s": "I like it.", "sko": "나는 그게 좋아요."}, {"w": "in", "ko": "~안에", "s": "The cat is in the box.", "sko": "고양이가 상자 안에 있어요."}, {"w": "my", "ko": "나의", "s": "This is my dog.", "sko": "이건 내 강아지예요."}, {"w": "see", "ko": "보다", "s": "I see a bird.", "sko": "새가 보여요."}, {"w": "go", "ko": "가다", "s": "Let's go!", "sko": "가자!"}, {"w": "me", "ko": "나를", "s": "Look at me!", "sko": "나를 봐요!"}, {"w": "to", "ko": "~에게, ~로", "s": "I go to school.", "sko": "나는 학교에 가요."}, {"w": "up", "ko": "위로", "s": "Jump up!", "sko": "위로 점프!"}]}, {"level": 2, "name": "사이트워드 ②", "words": [{"w": "you", "ko": "너", "s": "I love you.", "sko": "사랑해요."}, {"w": "and", "ko": "그리고", "s": "Mom and Dad.", "sko": "엄마와 아빠."}, {"w": "we", "ko": "우리", "s": "We are friends.", "sko": "우리는 친구예요."}, {"w": "can", "ko": "할 수 있다", "s": "I can run.", "sko": "나는 달릴 수 있어요."}, {"w": "look", "ko": "보다", "s": "Look at this!", "sko": "이것 좀 봐요!"}, {"w": "big", "ko": "큰", "s": "It is a big bear.", "sko": "커다란 곰이에요."}, {"w": "red", "ko": "빨간", "s": "I have a red ball.", "sko": "나는 빨간 공이 있어요."}, {"w": "one", "ko": "하나", "s": "I have one apple.", "sko": "사과가 하나 있어요."}, {"w": "two", "ko": "둘", "s": "I see two cats.", "sko": "고양이 두 마리가 보여요."}, {"w": "play", "ko": "놀다", "s": "Let's play!", "sko": "같이 놀자!"}, {"w": "run", "ko": "달리다", "s": "I can run fast.", "sko": "나는 빨리 달릴 수 있어요."}, {"w": "here", "ko": "여기", "s": "Come here!", "sko": "여기로 와요!"}]}, {"level": 3, "name": "사이트워드 ③", "words": [{"w": "come", "ko": "오다", "s": "Come with me.", "sko": "나랑 같이 가요."}, {"w": "down", "ko": "아래로", "s": "Sit down, please.", "sko": "앉아 주세요."}, {"w": "find", "ko": "찾다", "s": "Can you find it?", "sko": "찾을 수 있어요?"}, {"w": "for", "ko": "~을 위해", "s": "This is for you.", "sko": "이건 너를 위한 거야."}, {"w": "help", "ko": "돕다", "s": "I can help you.", "sko": "내가 도와줄게요."}, {"w": "jump", "ko": "점프하다", "s": "I can jump high.", "sko": "나는 높이 뛸 수 있어요."}, {"w": "little", "ko": "작은", "s": "I see a little fish.", "sko": "작은 물고기가 보여요."}, {"w": "make", "ko": "만들다", "s": "Let's make a cake.", "sko": "케이크를 만들자."}, {"w": "not", "ko": "아니다", "s": "It is not a dog.", "sko": "그건 강아지가 아니에요."}, {"w": "said", "ko": "말했다", "s": "Mom said yes.", "sko": "엄마가 좋다고 했어요."}, {"w": "where", "ko": "어디", "s": "Where is my cat?", "sko": "내 고양이 어디 있지?"}, {"w": "funny", "ko": "웃긴", "s": "You are so funny!", "sko": "너 정말 웃기다!"}]}, {"level": 4, "name": "사이트워드 ④", "words": [{"w": "am", "ko": "~이다 (I와 함께)", "s": "I am five.", "sko": "나는 다섯 살이에요."}, {"w": "are", "ko": "~이다", "s": "You are my friend.", "sko": "너는 내 친구야."}, {"w": "at", "ko": "~에서", "s": "Look at the moon.", "sko": "달을 봐요."}, {"w": "he", "ko": "그 (남자)", "s": "He is my brother.", "sko": "그는 내 형이에요."}, {"w": "she", "ko": "그녀", "s": "She is my sister.", "sko": "그녀는 내 언니예요."}, {"w": "like", "ko": "좋아하다", "s": "I like ice cream.", "sko": "나는 아이스크림이 좋아요."}, {"w": "no", "ko": "아니요", "s": "No, thank you.", "sko": "아니요, 괜찮아요."}, {"w": "yes", "ko": "네", "s": "Yes, I can!", "sko": "네, 할 수 있어요!"}, {"w": "on", "ko": "~위에", "s": "The cup is on the table.", "sko": "컵이 탁자 위에 있어요."}, {"w": "this", "ko": "이것", "s": "This is my bag.", "sko": "이건 내 가방이에요."}, {"w": "that", "ko": "저것", "s": "What is that?", "sko": "저건 뭐예요?"}, {"w": "good", "ko": "좋은", "s": "Good job!", "sko": "잘했어요!"}]}, {"level": 5, "name": "사이트워드 ⑤", "words": [{"w": "all", "ko": "모두", "s": "We all clap.", "sko": "우리 모두 박수 쳐요."}, {"w": "be", "ko": "~이 되다", "s": "I want to be a doctor.", "sko": "나는 의사가 되고 싶어요."}, {"w": "do", "ko": "하다", "s": "What do you like?", "sko": "뭘 좋아해요?"}, {"w": "eat", "ko": "먹다", "s": "I eat rice.", "sko": "나는 밥을 먹어요."}, {"w": "get", "ko": "얻다, 가져오다", "s": "Get your hat.", "sko": "모자를 가져와요."}, {"w": "have", "ko": "가지다", "s": "I have a dog.", "sko": "나는 강아지가 있어요."}, {"w": "they", "ko": "그들", "s": "They are happy.", "sko": "그들은 행복해요."}, {"w": "was", "ko": "~이었다", "s": "It was fun!", "sko": "재미있었어요!"}, {"w": "went", "ko": "갔다", "s": "I went to the park.", "sko": "나는 공원에 갔어요."}, {"w": "what", "ko": "무엇", "s": "What is this?", "sko": "이건 뭐예요?"}, {"w": "with", "ko": "~와 함께", "s": "Play with me!", "sko": "나랑 놀아요!"}, {"w": "want", "ko": "원하다", "s": "I want milk.", "sko": "우유를 원해요."}]}, {"level": 6, "name": "사이트워드 ⑥", "words": [{"w": "who", "ko": "누구", "s": "Who is she?", "sko": "그녀는 누구예요?"}, {"w": "will", "ko": "~할 것이다", "s": "I will help.", "sko": "내가 도울게요."}, {"w": "saw", "ko": "봤다", "s": "I saw a rainbow.", "sko": "무지개를 봤어요."}, {"w": "say", "ko": "말하다", "s": "Say hello!", "sko": "안녕이라고 말해요!"}, {"w": "so", "ko": "정말, 그래서", "s": "I am so happy!", "sko": "정말 행복해요!"}, {"w": "soon", "ko": "곧", "s": "See you soon!", "sko": "곧 만나요!"}, {"w": "our", "ko": "우리의", "s": "This is our house.", "sko": "여기는 우리 집이에요."}, {"w": "out", "ko": "밖으로", "s": "Let's go out!", "sko": "밖에 나가자!"}, {"w": "please", "ko": "제발, 부디", "s": "Help me, please.", "sko": "도와주세요."}, {"w": "now", "ko": "지금", "s": "Do it now!", "sko": "지금 해요!"}, {"w": "new", "ko": "새로운", "s": "I have new shoes.", "sko": "새 신발이 있어요."}, {"w": "under", "ko": "~아래에", "s": "The ball is under the bed.", "sko": "공이 침대 밑에 있어요."}]}, {"level": 7, "name": "사이트워드 ⑦", "words": [{"w": "after", "ko": "~후에", "s": "I play after lunch.", "sko": "점심 먹고 놀아요."}, {"w": "again", "ko": "다시", "s": "Say it again!", "sko": "다시 말해 봐요!"}, {"w": "could", "ko": "~할 수 있었다", "s": "I could see the stars.", "sko": "별을 볼 수 있었어요."}, {"w": "from", "ko": "~로부터", "s": "This is from Grandma.", "sko": "할머니가 주신 거예요."}, {"w": "give", "ko": "주다", "s": "Give me the ball.", "sko": "공을 줘요."}, {"w": "had", "ko": "가졌다", "s": "I had a good day.", "sko": "좋은 하루였어요."}, {"w": "has", "ko": "가지다 (he/she)", "s": "She has a cat.", "sko": "그녀는 고양이가 있어요."}, {"w": "her", "ko": "그녀의", "s": "This is her doll.", "sko": "이건 그녀의 인형이에요."}, {"w": "his", "ko": "그의", "s": "That is his car.", "sko": "저건 그의 차예요."}, {"w": "how", "ko": "어떻게", "s": "How are you?", "sko": "잘 지내요?"}, {"w": "just", "ko": "그냥, 막", "s": "I just woke up.", "sko": "막 일어났어요."}, {"w": "know", "ko": "알다", "s": "I know the answer!", "sko": "나 답 알아요!"}]}, {"level": 8, "name": "사이트워드 ⑧", "words": [{"w": "of", "ko": "~의", "s": "I want a cup of milk.", "sko": "우유 한 잔 주세요."}, {"w": "old", "ko": "나이 든, 오래된", "s": "How old are you?", "sko": "몇 살이에요?"}, {"w": "once", "ko": "한 번, 옛날에", "s": "Once upon a time.", "sko": "옛날 옛날에."}, {"w": "open", "ko": "열다", "s": "Open the door.", "sko": "문을 열어요."}, {"w": "over", "ko": "~위로, 끝난", "s": "The bird flew over the tree.", "sko": "새가 나무 위로 날아갔어요."}, {"w": "some", "ko": "조금, 몇몇", "s": "I want some cookies.", "sko": "쿠키를 좀 먹고 싶어요."}, {"w": "take", "ko": "가져가다", "s": "Take my hand.", "sko": "내 손을 잡아요."}, {"w": "thank", "ko": "고마워하다", "s": "Thank you very much!", "sko": "정말 고마워요!"}, {"w": "them", "ko": "그들을", "s": "I like them.", "sko": "나는 그들이 좋아요."}, {"w": "then", "ko": "그다음에", "s": "Wash your hands, then eat.", "sko": "손 씻고 그다음에 먹어요."}, {"w": "were", "ko": "~이었다 (복수)", "s": "We were at home.", "sko": "우리는 집에 있었어요."}, {"w": "when", "ko": "언제", "s": "When is your birthday?", "sko": "생일이 언제예요?"}]}, {"level": 9, "name": "사이트워드 ⑨", "words": [{"w": "always", "ko": "항상", "s": "I always brush my teeth.", "sko": "나는 항상 이를 닦아요."}, {"w": "around", "ko": "주위에", "s": "Turn around!", "sko": "빙글 돌아요!"}, {"w": "because", "ko": "왜냐하면", "s": "I am happy because it is sunny.", "sko": "날씨가 맑아서 행복해요."}, {"w": "been", "ko": "~였던 (have와 함께)", "s": "I have been to Jeju.", "sko": "나는 제주도에 가 봤어요."}, {"w": "before", "ko": "~전에", "s": "Wash your hands before dinner.", "sko": "저녁 먹기 전에 손을 씻어요."}, {"w": "does", "ko": "하다 (he/she)", "s": "What does she like?", "sko": "그녀는 뭘 좋아해요?"}, {"w": "don't", "ko": "~하지 않다", "s": "I don't like bugs.", "sko": "나는 벌레가 싫어요."}, {"w": "many", "ko": "많은", "s": "I have many toys.", "sko": "나는 장난감이 많아요."}, {"w": "their", "ko": "그들의", "s": "That is their dog.", "sko": "저건 그들의 강아지예요."}, {"w": "very", "ko": "매우", "s": "It is very hot.", "sko": "정말 더워요."}, {"w": "would", "ko": "~하겠다", "s": "Would you like some juice?", "sko": "주스 마실래요?"}, {"w": "your", "ko": "너의", "s": "What is your name?", "sko": "이름이 뭐예요?"}]}, {"level": 10, "name": "사이트워드 ⑩", "words": [{"w": "about", "ko": "~에 대해", "s": "Tell me about your day.", "sko": "오늘 하루 이야기해 줘요."}, {"w": "better", "ko": "더 좋은", "s": "I feel better now.", "sko": "이제 기분이 나아졌어요."}, {"w": "bring", "ko": "가져오다", "s": "Bring your book.", "sko": "책을 가져와요."}, {"w": "never", "ko": "절대 ~않다", "s": "I never give up!", "sko": "나는 절대 포기하지 않아요!"}, {"w": "only", "ko": "오직", "s": "I have only one sister.", "sko": "나는 언니가 한 명뿐이에요."}, {"w": "today", "ko": "오늘", "s": "Today is Monday.", "sko": "오늘은 월요일이에요."}, {"w": "together", "ko": "함께", "s": "Let's sing together!", "sko": "같이 노래해요!"}, {"w": "try", "ko": "해 보다", "s": "Let's try again!", "sko": "다시 해 보자!"}, {"w": "laugh", "ko": "웃다", "s": "We laugh a lot.", "sko": "우리는 많이 웃어요."}, {"w": "myself", "ko": "나 자신", "s": "I can do it myself.", "sko": "나 혼자 할 수 있어요."}, {"w": "kind", "ko": "친절한", "s": "You are very kind.", "sko": "너는 정말 친절해."}, {"w": "first", "ko": "첫 번째", "s": "I am first!", "sko": "내가 일등이야!"}]}];

  // 단어만 따로 읽을 때의 소리: 관사 a는 글자 이름(에이)이 아니라 약하게 '어'
  const SIGHT_SAY = { a: 'Uh.' };
  SIGHT.forEach((L) => L.words.forEach((x) => { x.say = SIGHT_SAY[x.w] || HF.cap(x.w) + '!'; }));

  // 음성 생성 목록에 추가
  SIGHT.forEach((L) => L.words.forEach((x) => { HF._extraTeacher.push(x.s); HF._extraTeacher.push(x.say); }));
  SHOW.forEach((x) => { HF._extraTeacher.push(x.say); HF._extraTeacher.push(x.yes); HF._extraTeacher.push(HF.cap(x.word) + '!'); });
  SHOW_MISS.forEach((x) => HF._extraTeacher.push(x));
  READERS.forEach((b) => b.pages.forEach((p) => HF._extraTeacher.push(p.text)));
  TOPICS.forEach((t) => {
    HF._extraTeacher.push(t.opener);
    t.turns.forEach((x) => { HF._extraTeacher.push(x.say); if (x.reply) HF._extraTeacher.push(x.reply); x.options.filter((o) => o.ok).forEach((o) => HF._extraKid.push(o.text)); });
  });
  PLACEMENT.forEach((q) => HF._extraTeacher.push(q.say));
  Object.values(HF.WORDS).forEach((arr) => arr.forEach((w) => HF._extraTeacher.push(w.say)));

  Object.assign(HF, { READERS, TOPICS, PLACEMENT, BUDDIES, ITEMS, BADGES, SHOW, SHOW_MISS, SIGHT });
  if (typeof module !== 'undefined' && module.exports) module.exports = HF;
})(typeof window !== 'undefined' ? window : globalThis);
