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
    { id: 'talker', name: '수다쟁이', emoji: '💬', desc: '선생님 질문에 20번 대답하기' },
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
  // ---------------- 스토리북 추가 (단계마다 4권 · 여러 장르) ----------------
  // 쪽: [영어, 그림, 한국어] · 퀴즈: { q, ko, o: [[그림, 보기], ...], a: 정답 번호 }
  const YN = [['⭕', 'Yes'], ['❌', 'No']];
  const B = (id, level, genre, title, emoji, pages, quiz) => ({ id, level, genre, title, emoji, pages: pages.map(([text, e, ko]) => ({ text, emoji: e, ko })), quiz });
  const MORE_BOOKS = [
    // Level 1
    B('b1-2', 1, '몸 · 지식책', 'My Face', '😊', [
      ['I have two eyes.', '👀', '나는 눈이 두 개 있어요.'], ['I have one nose.', '👃', '나는 코가 하나 있어요.'], ['I have one mouth.', '👄', '나는 입이 하나 있어요.'],
      ['I have two ears.', '👂', '나는 귀가 두 개 있어요.'], ['I have a happy face!', '😊', '나는 웃는 얼굴이에요!']
    ], [
      { q: 'What do we see with?', ko: '무엇으로 볼까요?', o: [['👀', 'eyes'], ['👂', 'ears'], ['👃', 'nose']], a: 0 },
      { q: 'How many ears do you have?', ko: '귀는 몇 개일까요?', o: [['2️⃣', 'two'], ['1️⃣', 'one'], ['5️⃣', 'five']], a: 0 }
    ]),
    B('b1-3', 1, '음식 · 패턴책', 'Yum, Yum!', '😋', [
      ['I like apples. Yum!', '🍎', '나는 사과가 좋아요. 냠!'], ['I like bananas. Yum!', '🍌', '나는 바나나가 좋아요. 냠!'], ['I like grapes. Yum!', '🍇', '나는 포도가 좋아요. 냠!'],
      ['I do not like bugs. Yuck!', '🐛', '벌레는 싫어요. 우웩!'], ['I like cake. Yum, yum!', '🍰', '나는 케이크가 좋아요. 냠냠!']
    ], [
      { q: 'What does the child not like?', ko: '아이가 싫어하는 것은?', o: [['🐛', 'bugs'], ['🍎', 'apples'], ['🍰', 'cake']], a: 0 },
      { q: 'Which fruit is in the story?', ko: '이야기에 나온 과일은?', o: [['🍌', 'banana'], ['🍉', 'watermelon'], ['🍓', 'strawberry']], a: 0 }
    ]),
    B('b1-4', 1, '숨바꼭질 · 놀이책', 'Where Is Kitty?', '🐱', [
      ['Where is Kitty?', '🐱❓', '키티는 어디 있을까?'], ['Is she in the box? No!', '📦', '상자 안에 있나? 아니!'], ['Is she on the bed? No!', '🛏️', '침대 위에 있나? 아니!'],
      ['Is she in the car? No!', '🚗', '자동차 안에 있나? 아니!'], ['She is in the basket! Peekaboo!', '🧺🐱', '바구니 안에 있었네! 까꿍!']
    ], [
      { q: 'Where is Kitty?', ko: '키티는 어디 있었나요?', o: [['🧺', 'basket'], ['📦', 'box'], ['🛏️', 'bed']], a: 0 },
      { q: 'Who is hiding?', ko: '누가 숨었나요?', o: [['🐱', 'cat'], ['🐶', 'dog'], ['🐟', 'fish']], a: 0 }
    ]),
    // Level 2
    B('b2-2', 2, '하루 · 일상', 'Good Morning!', '🌞', [
      ['I wake up.', '🛏️', '나는 일어나요.'], ['I wash my face.', '🧼', '나는 세수해요.'], ['I eat breakfast.', '🥣', '나는 아침을 먹어요.'],
      ['I brush my teeth.', '🪥', '나는 이를 닦아요.'], ['I put on my shoes.', '👟', '나는 신발을 신어요.'], ['I go to school!', '🏫', '나는 학교에 가요!']
    ], [
      { q: 'What does the child put on?', ko: '아이가 신은 것은?', o: [['👟', 'shoes'], ['🎩', 'hat'], ['🧤', 'gloves']], a: 0 },
      { q: 'Where does the child go?', ko: '아이는 어디에 가나요?', o: [['🏫', 'school'], ['🦁', 'zoo'], ['🏖️', 'beach']], a: 0 },
      { q: 'What does the child brush?', ko: '무엇을 닦나요?', o: [['🦷', 'teeth'], ['🐶', 'dog'], ['🚗', 'car']], a: 0 }
    ]),
    B('b2-3', 2, '반대말 · 지식책', 'Big and Small', '🐘', [
      ['The elephant is big.', '🐘', '코끼리는 커요.'], ['The mouse is small.', '🐭', '생쥐는 작아요.'], ['The giraffe is tall.', '🦒', '기린은 키가 커요.'],
      ['The snail is slow.', '🐌', '달팽이는 느려요.'], ['The cheetah is fast.', '🐆', '치타는 빨라요.'], ['And I am just right!', '🧒', '그리고 나는 딱 좋아요!']
    ], [
      { q: 'Which animal is slow?', ko: '느린 동물은?', o: [['🐌', 'snail'], ['🐆', 'cheetah'], ['🐎', 'horse']], a: 0 },
      { q: 'Is the mouse big?', ko: '생쥐는 큰가요?', o: YN, a: 1 },
      { q: 'Which animal is tall?', ko: '키가 큰 동물은?', o: [['🦒', 'giraffe'], ['🐭', 'mouse'], ['🐌', 'snail']], a: 0 }
    ]),
    B('b2-4', 2, '동물 · 웃긴 이야기', 'Splash!', '💦', [
      ['Duck jumps in the pond. Splash!', '🦆💦', '오리가 연못에 뛰어들어요. 첨벙!'], ['Frog jumps in. Splash!', '🐸💦', '개구리도 뛰어들어요. 첨벙!'], ['Dog jumps in. Splash!', '🐶💦', '강아지도 뛰어들어요. 첨벙!'],
      ['Cat says, no, thank you!', '🐱', '고양이는 말해요. 난 괜찮아!'], ['The cat stays dry and warm.', '☀️🐱', '고양이는 보송보송 따뜻해요.']
    ], [
      { q: 'Who does not jump in?', ko: '뛰어들지 않은 동물은?', o: [['🐱', 'cat'], ['🦆', 'duck'], ['🐸', 'frog']], a: 0 },
      { q: 'What sound does the water make?', ko: '물에서 나는 소리는?', o: [['💦', 'Splash!'], ['🐮', 'Moo!'], ['🚗', 'Beep!']], a: 0 }
    ]),
    // Level 3
    B('b3-2', 3, '식물 · 지식책', 'The Little Seed', '🌱', [
      ['I am a little seed.', '🌰', '나는 작은 씨앗이에요.'], ['I sleep in the dirt.', '🟫', '나는 흙 속에서 잠을 자요.'], ['The rain gives me water.', '🌧️', '비가 물을 줘요.'],
      ['The sun gives me light.', '☀️', '해가 빛을 줘요.'], ['I grow and grow.', '🌱', '나는 쑥쑥 자라요.'], ['Now I am a big flower!', '🌻', '이제 나는 커다란 꽃이에요!']
    ], [
      { q: 'What gives the seed water?', ko: '씨앗에게 물을 주는 것은?', o: [['🌧️', 'rain'], ['☀️', 'sun'], ['🌬️', 'wind']], a: 0 },
      { q: 'What does the seed become?', ko: '씨앗은 무엇이 되었나요?', o: [['🌻', 'flower'], ['🚗', 'car'], ['🐟', 'fish']], a: 0 },
      { q: 'Where does the seed sleep?', ko: '씨앗은 어디서 자나요?', o: [['🟫', 'dirt'], ['🛏️', 'bed'], ['📦', 'box']], a: 0 }
    ]),
    B('b3-3', 3, '가족 · 일상', 'My Teddy Bear', '🧸', [
      ['I have a teddy bear.', '🧸', '나는 곰 인형이 있어요.'], ['His name is Bobo.', '🧸💬', '이름은 보보예요.'], ['Bobo eats with me.', '🍽️', '보보는 나랑 밥을 먹어요.'],
      ['Bobo plays with me.', '⚽', '보보는 나랑 놀아요.'], ['Bobo takes a bath with me.', '🛁', '보보는 나랑 목욕해요.'], ['Bobo sleeps with me. Good night!', '🌙', '보보는 나랑 자요. 잘 자!']
    ], [
      { q: 'What is the bear\'s name?', ko: '곰 인형 이름은?', o: [['🧸', 'Bobo'], ['🐰', 'Kiki'], ['🐵', 'Momo']], a: 0 },
      { q: 'What does Bobo do at night?', ko: '보보는 밤에 무엇을 하나요?', o: [['🌙', 'sleep'], ['🏊', 'swim'], ['🏃', 'run']], a: 0 }
    ]),
    B('b3-4', 3, '괴물 · 웃긴 이야기', 'The Hungry Monster', '👾', [
      ['A monster is very hungry.', '👾', '괴물이 아주 배고파요.'], ['He eats a red apple.', '🍎', '빨간 사과를 먹어요.'], ['He eats a big pizza.', '🍕', '커다란 피자를 먹어요.'],
      ['He eats ten cookies.', '🍪', '쿠키 열 개를 먹어요.'], ['He eats a sock! Yuck!', '🧦', '양말을 먹어요! 우웩!'], ['I want my mom\'s soup!', '🍲', '엄마가 만든 수프 먹고 싶어!']
    ], [
      { q: 'What does the monster eat first?', ko: '괴물이 처음 먹은 것은?', o: [['🍎', 'apple'], ['🍕', 'pizza'], ['🧦', 'sock']], a: 0 },
      { q: 'How many cookies does he eat?', ko: '쿠키를 몇 개 먹었나요?', o: [['🔟', 'ten'], ['2️⃣', 'two'], ['5️⃣', 'five']], a: 0 },
      { q: 'What does he want at the end?', ko: '마지막에 먹고 싶은 것은?', o: [['🍲', 'soup'], ['🧦', 'sock'], ['🍰', 'cake']], a: 0 }
    ]),
    // Level 4
    B('b4-2', 4, '명작 동화', 'The Gingerbread Man', '🍪', [
      ['An old woman makes a gingerbread man.', '👵🍪', '할머니가 생강빵 아이를 만들어요.'], ['He jumps up and runs away!', '🏃', '생강빵 아이가 벌떡 일어나 도망가요!'], ['Run, run, as fast as you can!', '💨', '달려라, 달려, 최대한 빨리!'],
      ['A cow runs after him.', '🐮', '소가 쫓아가요.'], ['A horse runs after him.', '🐴', '말이 쫓아가요.'], ['A fox says, hop on my back.', '🦊', '여우가 말해요. 내 등에 타.'], ['Snap! The fox eats him up.', '😮', '덥석! 여우가 먹어 버렸어요.']
    ], [
      { q: 'Who makes the gingerbread man?', ko: '누가 만들었나요?', o: [['👵', 'old woman'], ['🦊', 'fox'], ['🐮', 'cow']], a: 0 },
      { q: 'Who eats the gingerbread man?', ko: '누가 먹었나요?', o: [['🦊', 'fox'], ['🐴', 'horse'], ['🐮', 'cow']], a: 0 },
      { q: 'What does the gingerbread man do?', ko: '생강빵 아이는 무엇을 하나요?', o: [['🏃', 'runs'], ['😴', 'sleeps'], ['🏊', 'swims']], a: 0 }
    ]),
    B('b4-3', 4, '모양 · 지식책', 'Shapes Everywhere', '🔺', [
      ['The sun is a circle.', '☀️', '해는 동그라미예요.'], ['The door is a rectangle.', '🚪', '문은 직사각형이에요.'], ['A pizza slice is a triangle.', '🍕', '피자 한 조각은 세모예요.'],
      ['The window is a square.', '🪟', '창문은 네모예요.'], ['The star is a star!', '⭐', '별은 별 모양이에요!'], ['Look! Shapes are everywhere!', '👀', '봐요! 모양은 어디에나 있어요!']
    ], [
      { q: 'What shape is the sun?', ko: '해는 무슨 모양?', o: [['⚪', 'circle'], ['🔺', 'triangle'], ['🟥', 'square']], a: 0 },
      { q: 'What shape is a pizza slice?', ko: '피자 한 조각은 무슨 모양?', o: [['🔺', 'triangle'], ['⚪', 'circle'], ['⭐', 'star']], a: 0 }
    ]),
    B('b4-4', 4, '가족 · 자연', 'Grandpa\'s Garden', '👴', [
      ['Grandpa has a garden.', '👴🌻', '할아버지는 정원이 있어요.'], ['We pick red tomatoes.', '🍅', '빨간 토마토를 따요.'], ['We pick orange carrots.', '🥕', '주황 당근을 뽑아요.'],
      ['We water the flowers.', '💐', '꽃에 물을 줘요.'], ['A bee says buzz, buzz.', '🐝', '벌이 윙윙 해요.'], ['We make a big salad!', '🥗', '커다란 샐러드를 만들어요!']
    ], [
      { q: 'Who has a garden?', ko: '정원이 있는 사람은?', o: [['👴', 'grandpa'], ['👶', 'baby'], ['👮', 'police officer']], a: 0 },
      { q: 'What says buzz?', ko: '윙윙 하는 것은?', o: [['🐝', 'bee'], ['🐶', 'dog'], ['🐮', 'cow']], a: 0 },
      { q: 'What do they make?', ko: '무엇을 만들었나요?', o: [['🥗', 'salad'], ['🍰', 'cake'], ['🍕', 'pizza']], a: 0 }
    ]),
    // Level 5
    B('b5-2', 5, '라임 · 말놀이', 'Pig in a Wig', '🐷', [
      ['A pig has a wig.', '🐷💇', '돼지가 가발을 썼어요.'], ['The pig can dig.', '⛏️', '돼지는 땅을 팔 수 있어요.'], ['The pig is big.', '🐖', '돼지는 커요.'],
      ['The pig can do a jig!', '💃', '돼지는 춤도 출 수 있어요!'], ['A pig in a wig is fun to see!', '🎉', '가발 쓴 돼지는 정말 재밌어요!']
    ], [
      { q: 'What does the pig have?', ko: '돼지가 가진 것은?', o: [['💇', 'wig'], ['🎩', 'hat'], ['👜', 'bag']], a: 0 },
      { q: 'Can the pig dig?', ko: '돼지는 땅을 팔 수 있나요?', o: YN, a: 0 }
    ]),
    B('b5-3', 5, '라임 · 모험', 'The Cat and the Rat', '🐀', [
      ['A cat sat on a mat.', '🐱', '고양이가 매트 위에 앉았어요.'], ['A rat ran by.', '🐀', '쥐가 지나갔어요.'], ['The cat ran and ran.', '🏃', '고양이가 달리고 또 달렸어요.'],
      ['The rat hid in a hat.', '🎩', '쥐는 모자 속에 숨었어요.'], ['The cat sat down and had a nap.', '😴', '고양이는 앉아서 낮잠을 잤어요.'], ['The rat had fun!', '🐭🎉', '쥐는 신났어요!']
    ], [
      { q: 'Where did the rat hide?', ko: '쥐는 어디에 숨었나요?', o: [['🎩', 'hat'], ['🧺', 'basket'], ['📦', 'box']], a: 0 },
      { q: 'What did the cat do at the end?', ko: '고양이는 마지막에 무엇을 했나요?', o: [['😴', 'nap'], ['🍽️', 'eat'], ['🏊', 'swim']], a: 0 }
    ]),
    B('b5-4', 5, '곤충 · 지식책', 'Bugs, Bugs, Bugs!', '🐞', [
      ['A bug can be big.', '🪲', '벌레는 클 수도 있어요.'], ['A bug can be small.', '🐜', '벌레는 작을 수도 있어요.'], ['An ant can dig.', '🐜', '개미는 땅을 팔 수 있어요.'],
      ['A bee can buzz.', '🐝', '벌은 윙윙 소리를 내요.'], ['A ladybug is red with black spots.', '🐞', '무당벌레는 빨간색에 검은 점이 있어요.'], ['Bugs, bugs, bugs! I like bugs!', '🐛', '벌레, 벌레, 벌레! 나는 벌레가 좋아요!']
    ], [
      { q: 'Which bug can buzz?', ko: '윙윙 소리를 내는 곤충은?', o: [['🐝', 'bee'], ['🐜', 'ant'], ['🐞', 'ladybug']], a: 0 },
      { q: 'What color is the ladybug?', ko: '무당벌레는 무슨 색?', o: [['🔴', 'red'], ['🔵', 'blue'], ['🟢', 'green']], a: 0 }
    ]),
    // Level 6
    B('b6-2', 6, '명작 동화', 'The Three Little Pigs', '🐷', [
      ['Three little pigs make three houses.', '🐷🐷🐷', '아기 돼지 삼 형제가 집 세 채를 지어요.'], ['One house is made of straw.', '🌾', '한 집은 지푸라기로 지었어요.'], ['One house is made of sticks.', '🪵', '한 집은 나뭇가지로 지었어요.'],
      ['One house is made of bricks.', '🧱', '한 집은 벽돌로 지었어요.'], ['The wolf huffs and puffs.', '🐺💨', '늑대가 후욱 후욱 불어요.'], ['The straw and stick houses fall down!', '💥', '지푸라기 집과 나뭇가지 집이 무너져요!'],
      ['But the brick house is strong. The pigs are safe!', '🏠😊', '하지만 벽돌집은 튼튼해요. 돼지들은 안전해요!']
    ], [
      { q: 'Who huffs and puffs?', ko: '후욱 후욱 분 동물은?', o: [['🐺', 'wolf'], ['🐷', 'pig'], ['🐮', 'cow']], a: 0 },
      { q: 'Which house is strong?', ko: '튼튼한 집은?', o: [['🧱', 'bricks'], ['🌾', 'straw'], ['🪵', 'sticks']], a: 0 },
      { q: 'How many little pigs are there?', ko: '아기 돼지는 몇 마리?', o: [['3️⃣', 'three'], ['2️⃣', 'two'], ['🔟', 'ten']], a: 0 }
    ]),
    B('b6-3', 6, '여름 · 일상', 'Fun at the Beach', '🏖️', [
      ['We go to the beach.', '🏖️', '우리는 바닷가에 가요.'], ['I dig in the sand.', '🏝️', '나는 모래를 파요.'], ['Dad swims in the sea.', '🏊', '아빠는 바다에서 수영해요.'],
      ['Mom reads a book.', '📖', '엄마는 책을 읽어요.'], ['A crab runs fast!', '🦀', '게가 빨리 달려요!'], ['We make a big sandcastle.', '🏰', '우리는 커다란 모래성을 만들어요.'], ['What a fun day!', '☀️', '정말 신나는 하루예요!']
    ], [
      { q: 'Who swims in the sea?', ko: '바다에서 수영한 사람은?', o: [['👨', 'Dad'], ['👩', 'Mom'], ['👶', 'baby']], a: 0 },
      { q: 'What do they make?', ko: '무엇을 만들었나요?', o: [['🏰', 'sandcastle'], ['⛄', 'snowman'], ['🎂', 'cake']], a: 0 },
      { q: 'What runs fast?', ko: '빨리 달린 것은?', o: [['🦀', 'crab'], ['🐢', 'turtle'], ['🐌', 'snail']], a: 0 }
    ]),
    B('b6-4', 6, '자라는 동물 · 지식책', 'A Frog\'s Life', '🐸', [
      ['A frog lays eggs in the pond.', '🥚', '개구리가 연못에 알을 낳아요.'], ['The eggs hatch into tadpoles.', '🫧', '알에서 올챙이가 나와요.'], ['Tadpoles swim with their tails.', '〰️', '올챙이는 꼬리로 헤엄쳐요.'],
      ['Then the tadpoles grow legs.', '🦵', '그다음 올챙이에게 다리가 생겨요.'], ['Their tails get small.', '🤏', '꼬리가 작아져요.'], ['Now they are frogs! Ribbit!', '🐸', '이제 개구리가 됐어요! 개굴!']
    ], [
      { q: 'What comes first?', ko: '가장 먼저 있는 것은?', o: [['🥚', 'eggs'], ['🐸', 'frog'], ['🦵', 'legs']], a: 0 },
      { q: 'What does a frog say?', ko: '개구리는 어떻게 울까요?', o: [['🐸', 'Ribbit!'], ['🐮', 'Moo!'], ['🐶', 'Woof!']], a: 0 },
      { q: 'Do tadpoles have tails?', ko: '올챙이는 꼬리가 있나요?', o: YN, a: 0 }
    ]),
    // Level 7
    B('b7-2', 7, '이솝 우화', 'The Lion and the Mouse', '🦁', [
      ['A big lion is sleeping.', '🦁😴', '커다란 사자가 자고 있어요.'], ['A little mouse runs on him.', '🐭', '작은 생쥐가 사자 위를 뛰어다녀요.'], ['The lion wakes up. He is angry!', '😠', '사자가 깨어나요. 화가 났어요!'],
      ['Please let me go. I can help you one day.', '🙏', '제발 보내 주세요. 언젠가 도와드릴게요.'], ['The lion laughs and lets him go.', '😆', '사자는 웃으며 보내 줘요.'], ['Later, the lion is caught in a net.', '🕸️', '나중에 사자가 그물에 걸려요.'],
      ['The mouse bites the net. The lion is free!', '🐭✂️', '생쥐가 그물을 갉아요. 사자가 풀려나요!'], ['Little friends can be great friends.', '💛', '작은 친구도 훌륭한 친구가 될 수 있어요.']
    ], [
      { q: 'Who is caught in a net?', ko: '그물에 걸린 동물은?', o: [['🦁', 'lion'], ['🐭', 'mouse'], ['🐦', 'bird']], a: 0 },
      { q: 'How does the mouse help?', ko: '생쥐는 어떻게 도왔나요?', o: [['✂️', 'bites the net'], ['🎵', 'sings a song'], ['🏃', 'runs away']], a: 0 },
      { q: 'Is the mouse big?', ko: '생쥐는 큰가요?', o: YN, a: 1 }
    ]),
    B('b7-3', 7, '판타지', 'My Pet Dragon', '🐉', [
      ['I have a pet dragon.', '🐉', '나는 애완 용이 있어요.'], ['He is green and very kind.', '💚', '용은 초록색이고 아주 착해요.'], ['He can fly over our house.', '🏠', '우리 집 위로 날 수 있어요.'],
      ['He can make fire for our campfire.', '🔥', '캠프파이어 불도 피워 줘요.'], ['But he can\'t fit in my bed!', '🛏️😂', '하지만 내 침대에는 들어가지 못해요!'], ['So he sleeps in the yard.', '🌙', '그래서 마당에서 자요.'], ['Good night, my dragon!', '💤', '잘 자, 나의 용!']
    ], [
      { q: 'What color is the dragon?', ko: '용은 무슨 색?', o: [['💚', 'green'], ['❤️', 'red'], ['💙', 'blue']], a: 0 },
      { q: 'Where does the dragon sleep?', ko: '용은 어디서 자나요?', o: [['🌳', 'yard'], ['🛏️', 'bed'], ['🚗', 'car']], a: 0 },
      { q: 'Can the dragon fly?', ko: '용은 날 수 있나요?', o: YN, a: 0 }
    ]),
    B('b7-4', 7, '계절 · 지식책', 'Four Seasons', '🍂', [
      ['In spring, flowers grow.', '🌸', '봄에는 꽃이 자라요.'], ['In summer, it is hot. We swim.', '☀️🏊', '여름에는 더워요. 우리는 수영해요.'], ['In fall, leaves turn red and yellow.', '🍂', '가을에는 나뭇잎이 빨갛고 노래져요.'],
      ['In winter, it is cold. We make a snowman.', '⛄', '겨울에는 추워요. 눈사람을 만들어요.'], ['Which season do you like?', '🤔', '어느 계절이 좋아요?']
    ], [
      { q: 'When do we make a snowman?', ko: '눈사람은 언제 만들까요?', o: [['⛄', 'winter'], ['☀️', 'summer'], ['🌸', 'spring']], a: 0 },
      { q: 'What color are the leaves in fall?', ko: '가을 나뭇잎 색은?', o: [['🍂', 'red and yellow'], ['💙', 'blue'], ['⚫', 'black']], a: 0 }
    ]),
    // Level 8
    B('b8-2', 8, '이솝 우화', 'The Tortoise and the Hare', '🐢', [
      ['Hare is very fast.', '🐇', '토끼는 아주 빨라요.'], ['Tortoise is very slow.', '🐢', '거북이는 아주 느려요.'], ['Let\'s have a race, says Hare.', '🏁', '토끼가 말해요. 우리 경주하자.'],
      ['Hare runs far ahead.', '💨', '토끼는 저 멀리 앞서가요.'], ['I am so fast. I can take a nap, says Hare.', '😴', '난 엄청 빠르니까 낮잠 자도 돼, 하고 토끼가 말해요.'], ['Tortoise walks and walks. He never stops.', '🐢', '거북이는 걷고 또 걸어요. 절대 멈추지 않아요.'],
      ['Tortoise wins the race!', '🏆', '거북이가 경주에서 이겨요!'], ['Slow and steady wins the race.', '💡', '느려도 꾸준하면 이겨요.']
    ], [
      { q: 'Who wins the race?', ko: '경주에서 누가 이겼나요?', o: [['🐢', 'Tortoise'], ['🐇', 'Hare'], ['🦊', 'Fox']], a: 0 },
      { q: 'What does Hare do in the race?', ko: '토끼는 경주 중에 무엇을 했나요?', o: [['😴', 'takes a nap'], ['🏊', 'swims'], ['🍽️', 'eats lunch']], a: 0 },
      { q: 'Is Tortoise fast?', ko: '거북이는 빠른가요?', o: YN, a: 1 }
    ]),
    B('b8-3', 8, '나들이 · 동물', 'A Trip to the Zoo', '🦓', [
      ['Today we go to the zoo.', '🚌', '오늘 우리는 동물원에 가요.'], ['The monkeys swing in the trees.', '🐒', '원숭이들이 나무에서 그네를 타요.'], ['The penguins walk in a line.', '🐧', '펭귄들이 줄지어 걸어요.'],
      ['The tiger has orange and black stripes.', '🐅', '호랑이는 주황색과 검은색 줄무늬가 있어요.'], ['We feed the goats.', '🐐', '우리는 염소에게 먹이를 줘요.'], ['My favorite is the giraffe because it is so tall!', '🦒', '내가 제일 좋아하는 건 기린이에요. 키가 정말 크거든요!'], ['I want to come back soon!', '😊', '빨리 또 오고 싶어요!']
    ], [
      { q: 'Which animal swings in the trees?', ko: '나무에서 그네 타는 동물은?', o: [['🐒', 'monkey'], ['🐧', 'penguin'], ['🐐', 'goat']], a: 0 },
      { q: 'What do they feed?', ko: '누구에게 먹이를 줬나요?', o: [['🐐', 'goats'], ['🐅', 'tiger'], ['🦒', 'giraffe']], a: 0 },
      { q: 'Why is the giraffe the favorite?', ko: '기린을 좋아하는 이유는?', o: [['📏', 'it is tall'], ['🎨', 'it is blue'], ['🎤', 'it sings']], a: 0 }
    ]),
    B('b8-4', 8, '감정 · 가족', 'Where Is Teddy?', '🧸', [
      ['Mia can\'t find her teddy.', '😢', '미아가 곰 인형을 못 찾아요.'], ['She looks under the bed. Not there.', '🛏️', '침대 밑을 봐요. 없어요.'], ['She looks in the toy box. Not there.', '📦', '장난감 상자를 봐요. 없어요.'],
      ['She asks her brother, did you see Teddy?', '👦', '오빠에게 물어봐요. 테디 봤어?'], ['Yes! He is in the washing machine!', '🫧', '응! 세탁기 안에 있어!'], ['Teddy is all clean now.', '🧼', '테디는 이제 깨끗해요.'], ['Mia hugs Teddy. I missed you!', '🤗', '미아가 테디를 안아요. 보고 싶었어!']
    ], [
      { q: 'Where was Teddy?', ko: '테디는 어디 있었나요?', o: [['🫧', 'washing machine'], ['🛏️', 'under the bed'], ['📦', 'toy box']], a: 0 },
      { q: 'How did Mia feel at first?', ko: '처음에 미아의 기분은?', o: [['😢', 'sad'], ['😆', 'happy'], ['😴', 'sleepy']], a: 0 },
      { q: 'Who saw Teddy?', ko: '테디를 본 사람은?', o: [['👦', 'her brother'], ['👵', 'grandma'], ['🐶', 'the dog']], a: 0 }
    ]),
    // Level 9
    B('b9-2', 9, '이솝 우화', 'The Boy Who Cried Wolf', '🐺', [
      ['A boy watches the sheep on a hill.', '👦🐑', '한 소년이 언덕에서 양을 돌봐요.'], ['He is bored, so he shouts, wolf, wolf!', '📣', '심심해서 소리쳐요. 늑대다, 늑대!'], ['The villagers run up the hill, but there is no wolf.', '🏃', '마을 사람들이 언덕으로 뛰어오지만 늑대는 없어요.'],
      ['The boy laughs. Then he does it again.', '😆', '소년은 웃어요. 그리고 또 그래요.'], ['Then a real wolf comes!', '🐺', '그러다 진짜 늑대가 나타나요!'], ['He shouts, wolf, wolf! But nobody comes.', '😨', '늑대다, 늑대! 외쳐도 아무도 오지 않아요.'], ['The boy learns to always tell the truth.', '💡', '소년은 항상 진실을 말해야 한다는 걸 배워요.']
    ], [
      { q: 'What does the boy watch?', ko: '소년이 돌보는 동물은?', o: [['🐑', 'sheep'], ['🐄', 'cows'], ['🐔', 'chickens']], a: 0 },
      { q: 'Was there a wolf the first time?', ko: '처음에 늑대가 있었나요?', o: YN, a: 1 },
      { q: 'What does the boy learn?', ko: '소년이 배운 것은?', o: [['💡', 'tell the truth'], ['🏃', 'run fast'], ['🍽️', 'eat more']], a: 0 }
    ]),
    B('b9-3', 9, '우주 · 모험', 'Lily\'s Space Trip', '🚀', [
      ['Lily puts on her space suit.', '👩‍🚀', '릴리가 우주복을 입어요.'], ['Her rocket goes up, up, up!', '🚀', '로켓이 위로, 위로, 위로 올라가요!'], ['She sees the Earth. It is blue and green.', '🌍', '지구가 보여요. 파랗고 초록색이에요.'],
      ['She lands on the Moon. It is gray and quiet.', '🌕', '달에 내려요. 회색이고 조용해요.'], ['She jumps very high on the Moon!', '🦘', '달에서 아주 높이 뛰어요!'], ['She looks at the stars and waves goodbye.', '✨', '별을 바라보며 손을 흔들어요.'], ['Then she flies home for dinner.', '🍝', '그리고 저녁 먹으러 집으로 날아가요.']
    ], [
      { q: 'What color is the Earth?', ko: '지구는 무슨 색?', o: [['🌍', 'blue and green'], ['🔴', 'red'], ['🟣', 'purple']], a: 0 },
      { q: 'Where does Lily land?', ko: '릴리가 내린 곳은?', o: [['🌕', 'the Moon'], ['☀️', 'the Sun'], ['🏝️', 'an island']], a: 0 },
      { q: 'Why does she go home?', ko: '왜 집에 가나요?', o: [['🍝', 'for dinner'], ['🛁', 'for a bath'], ['📺', 'to watch TV']], a: 0 }
    ]),
    B('b9-4', 9, '우정 · 학교', 'The New Girl', '👧', [
      ['A new girl comes to our class.', '👧', '새 친구가 우리 반에 와요.'], ['Her name is Hana. She looks shy.', '😳', '이름은 하나예요. 부끄러워 보여요.'], ['At lunch, she sits alone.', '🍱', '점심시간에 혼자 앉아 있어요.'],
      ['I say, hi! Do you want to sit with us?', '🙋', '나는 말해요. 안녕! 우리랑 같이 앉을래?'], ['Hana smiles. Yes, thank you!', '😊', '하나가 웃어요. 응, 고마워!'], ['We play tag after lunch.', '🏃‍♀️', '점심 먹고 술래잡기를 해요.'], ['Now Hana is my good friend.', '👭', '이제 하나는 내 좋은 친구예요.']
    ], [
      { q: 'What is the new girl\'s name?', ko: '새 친구 이름은?', o: [['👧', 'Hana'], ['👩', 'Mia'], ['👱‍♀️', 'Lily']], a: 0 },
      { q: 'How does Hana feel at first?', ko: '처음에 하나의 기분은?', o: [['😳', 'shy'], ['😠', 'angry'], ['😴', 'sleepy']], a: 0 },
      { q: 'What do they play?', ko: '무슨 놀이를 했나요?', o: [['🏃‍♀️', 'tag'], ['⚽', 'soccer'], ['♟️', 'chess']], a: 0 }
    ]),
    // Level 10
    B('b10-2', 10, '이솝 우화', 'The Ant and the Grasshopper', '🦗', [
      ['In summer, Ant works hard all day.', '🐜', '여름에 개미는 하루 종일 열심히 일해요.'], ['She carries food to her home.', '🌾', '집으로 먹이를 날라요.'], ['Grasshopper sings and plays.', '🦗🎻', '베짱이는 노래하고 놀아요.'],
      ['Why do you work so hard? Come and play!', '🎶', '왜 그렇게 열심히 일해? 와서 놀자!'], ['Winter is coming. I need food, says Ant.', '❄️', '겨울이 오고 있어. 먹이가 필요해, 하고 개미가 말해요.'], ['When winter comes, Grasshopper is cold and hungry.', '🥶', '겨울이 오자 베짱이는 춥고 배고파요.'],
      ['Ant shares her food with him.', '🍞', '개미는 베짱이와 먹이를 나눠요.'], ['Next summer, I will work too! says Grasshopper.', '💪', '내년 여름엔 나도 일할게! 하고 베짱이가 말해요.']
    ], [
      { q: 'Who works hard in summer?', ko: '여름에 열심히 일한 것은?', o: [['🐜', 'Ant'], ['🦗', 'Grasshopper'], ['🐦', 'Bird']], a: 0 },
      { q: 'How is Grasshopper in winter?', ko: '겨울에 베짱이는 어땠나요?', o: [['🥶', 'cold and hungry'], ['😆', 'happy'], ['😴', 'sleepy']], a: 0 },
      { q: 'What does Ant do in winter?', ko: '겨울에 개미는 무엇을 했나요?', o: [['🍞', 'shares food'], ['🎻', 'plays music'], ['🏊', 'goes swimming']], a: 0 }
    ]),
    B('b10-3', 10, '로봇 · 웃긴 이야기', 'Robot Rex Makes Pancakes', '🤖', [
      ['Rex is a little robot.', '🤖', '렉스는 작은 로봇이에요.'], ['He can clean, cook, and sing.', '🧹🍳🎤', '청소도, 요리도, 노래도 할 수 있어요.'], ['One morning, Rex makes pancakes.', '🥞', '어느 날 아침, 렉스가 팬케이크를 만들어요.'],
      ['Oops! He puts in salt, not sugar!', '🧂', '앗! 설탕 대신 소금을 넣었어요!'], ['These pancakes taste funny! says Dad.', '😝', '팬케이크 맛이 이상해! 하고 아빠가 말해요.'], ['Rex feels sad, but Mom says, everyone makes mistakes.', '💛', '렉스는 속상하지만 엄마가 말해요. 누구나 실수해.'],
      ['The next day, Rex makes perfect pancakes!', '🥞✨', '다음 날 렉스는 완벽한 팬케이크를 만들어요!'], ['Everyone cheers, yay, Rex!', '🎉', '모두 환호해요. 렉스 최고!']
    ], [
      { q: 'What does Rex make?', ko: '렉스가 만든 것은?', o: [['🥞', 'pancakes'], ['🍕', 'pizza'], ['🍜', 'noodles']], a: 0 },
      { q: 'What is Rex\'s mistake?', ko: '렉스의 실수는?', o: [['🧂', 'salt, not sugar'], ['🔥', 'burns them'], ['💧', 'too much water']], a: 0 },
      { q: 'What does Mom say?', ko: '엄마는 뭐라고 말했나요?', o: [['💛', 'Everyone makes mistakes.'], ['😠', 'Go away!'], ['😴', 'Go to bed.']], a: 0 }
    ]),
    B('b10-4', 10, '몸 · 지식책', 'Why Do We Sleep?', '😴', [
      ['Every night, we go to sleep.', '🌙', '매일 밤 우리는 잠을 자요.'], ['Sleep helps our body grow.', '📏', '잠은 몸이 자라도록 도와줘요.'], ['Sleep helps our brain remember new things.', '🧠', '잠은 뇌가 새로운 것을 기억하도록 도와줘요.'],
      ['When we sleep, we dream.', '💭', '잠을 자면 꿈을 꿔요.'], ['Animals sleep too. Bats sleep upside down!', '🦇', '동물도 잠을 자요. 박쥐는 거꾸로 매달려 자요!'], ['Some fish sleep with their eyes open!', '🐟👀', '어떤 물고기는 눈을 뜨고 자요!'], ['So go to bed early and grow strong!', '💪', '그러니 일찍 자고 튼튼하게 자라요!']
    ], [
      { q: 'What helps our brain remember?', ko: '뇌가 기억하도록 돕는 것은?', o: [['😴', 'sleep'], ['🍬', 'candy'], ['📺', 'TV']], a: 0 },
      { q: 'Which animal sleeps upside down?', ko: '거꾸로 자는 동물은?', o: [['🦇', 'bat'], ['🐟', 'fish'], ['🐶', 'dog']], a: 0 },
      { q: 'Do some fish sleep with their eyes open?', ko: '눈을 뜨고 자는 물고기가 있나요?', o: YN, a: 0 }
    ])
  ];
  // 원래 있던 책에도 퀴즈 · 장르
  const OLD_QUIZ = {
    'r1-1': ['색깔 · 패턴책', [{ q: 'What color is the frog?', ko: '개구리는 무슨 색?', o: [['🟢', 'green'], ['🔴', 'red'], ['🔵', 'blue']], a: 0 }, { q: 'What is yellow?', ko: '노란 것은?', o: [['☀️', 'sun'], ['🐟', 'fish'], ['🐸', 'frog']], a: 0 }]],
    'r1-2': ['동물 · 패턴책', [{ q: 'Which animal is in the story?', ko: '이야기에 나온 동물은?', o: [['🦁', 'lion'], ['🐧', 'penguin'], ['🐍', 'snake']], a: 0 }, { q: 'What do we say to the animals?', ko: '동물들에게 뭐라고 인사했나요?', o: [['👋', 'Hello!'], ['😴', 'Good night!'], ['🙏', 'Sorry!']], a: 0 }]],
    'r2-1': ['동물 · 소리', [{ q: 'What does the cow say?', ko: '소는 어떻게 울까요?', o: [['🐮', 'Moo!'], ['🦆', 'Quack!'], ['🐷', 'Oink!']], a: 0 }, { q: 'Who says quack?', ko: '꽥꽥 하는 동물은?', o: [['🦆', 'duck'], ['🐑', 'sheep'], ['🐷', 'pig']], a: 0 }]],
    'r2-2': ['숫자 · 세기', [{ q: 'How many apples?', ko: '사과는 몇 개?', o: [['3️⃣', 'three'], ['1️⃣', 'one'], ['5️⃣', 'five']], a: 0 }, { q: 'What color are the ducks?', ko: '오리는 무슨 색?', o: [['🟡', 'yellow'], ['🔴', 'red'], ['🟣', 'purple']], a: 0 }]],
    'r3-1': ['파닉스 · 모험', [{ q: 'What color is the bus?', ko: '버스는 무슨 색?', o: [['🔴', 'red'], ['🟢', 'green'], ['🔵', 'blue']], a: 0 }, { q: 'Who gets on the bus?', ko: '버스에 탄 동물은?', o: [['🐷', 'pig'], ['🐘', 'elephant'], ['🐟', 'fish']], a: 0 }]],
    'r3-2': ['파닉스 · 모험', [{ q: 'Who wants a hen?', ko: '닭을 노리는 동물은?', o: [['🦊', 'fox'], ['🐶', 'dog'], ['🐱', 'cat']], a: 0 }, { q: 'Where do the hens go?', ko: '닭들은 어디로 갔나요?', o: [['🏠', 'shed'], ['🌊', 'river'], ['🚌', 'bus']], a: 0 }]],
    'r4-1': ['가족 · 일상', [{ q: 'Who does the child help?', ko: '아이가 도와드린 사람은?', o: [['👩', 'Mom'], ['👮', 'police officer'], ['👨‍🍳', 'chef']], a: 0 }, { q: 'What does the child feed?', ko: '아이가 먹이를 준 것은?', o: [['🐶', 'dog'], ['🐟', 'fish'], ['🐦', 'bird']], a: 0 }]],
    'r4-2': ['날씨 · 일상', [{ q: 'What color is the umbrella?', ko: '우산은 무슨 색?', o: [['🟡', 'yellow'], ['🔴', 'red'], ['🔵', 'blue']], a: 0 }, { q: 'What comes at the end?', ko: '마지막에 나타난 것은?', o: [['🌈', 'rainbow'], ['⛄', 'snowman'], ['🌙', 'moon']], a: 0 }]],
    'r5-1': ['용기 · 동화', [{ q: 'How do the ants help?', ko: '개미들은 어떻게 도왔나요?', o: [['🌉', 'make a bridge'], ['🚤', 'take a boat'], ['🦅', 'call a bird']], a: 0 }, { q: 'Is Annie big?', ko: '애니는 큰가요?', o: YN, a: 1 }]],
    'r5-2': ['마음 · 동화', [{ q: 'Who wants to play?', ko: '놀고 싶었던 것은?', o: [['🌙', 'the Moon'], ['☀️', 'the Sun'], ['⭐', 'a star']], a: 0 }, { q: 'Who waves to the Moon?', ko: '달에게 손을 흔든 사람은?', o: [['👧', 'a little girl'], ['👴', 'an old man'], ['🐶', 'a dog']], a: 0 }]]
  };
  READERS.forEach((b) => { const x = OLD_QUIZ[b.id]; if (x) { b.genre = x[0]; b.quiz = x[1]; } });
  READERS.push(...MORE_BOOKS);
  READERS.sort((a, b) => a.level - b.level);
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
  READERS.forEach((b) => (b.quiz || []).forEach((q) => HF._extraTeacher.push(q.q)));
  TOPICS.forEach((t) => {
    HF._extraTeacher.push(t.opener);
    t.turns.forEach((x) => { HF._extraTeacher.push(x.say); if (x.reply) HF._extraTeacher.push(x.reply); x.options.filter((o) => o.ok).forEach((o) => HF._extraKid.push(o.text)); });
  });
  PLACEMENT.forEach((q) => HF._extraTeacher.push(q.say));
  Object.values(HF.WORDS).forEach((arr) => arr.forEach((w) => HF._extraTeacher.push(w.say)));

  Object.assign(HF, { READERS, TOPICS, PLACEMENT, BUDDIES, ITEMS, BADGES, SHOW, SHOW_MISS, SIGHT });
  if (typeof module !== 'undefined' && module.exports) module.exports = HF;
})(typeof window !== 'undefined' ? window : globalThis);
