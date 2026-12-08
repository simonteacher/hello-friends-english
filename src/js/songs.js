/* 노래 데이터: 저작권이 끝난 전래 동요 + 직접 만든 노래
   각 줄: [가사 조각, 음, 박자] (음: C4, D4 ... / 박자: 1 = 4분음표) */
(function (root) {
  'use strict';
  const S = {};

  S.abc = {
    title: 'The ABC Song', emoji: '🔤', bpm: 100,
    lines: [
      [['A', 'C4', 1], ['B', 'C4', 1], ['C', 'G4', 1], ['D', 'G4', 1], ['E', 'A4', 1], ['F', 'A4', 1], ['G', 'G4', 2]],
      [['H', 'F4', 1], ['I', 'F4', 1], ['J', 'E4', 1], ['K', 'E4', 1], ['L', 'D4', 0.5], ['M', 'D4', 0.5], ['N', 'D4', 0.5], ['O', 'D4', 0.5], ['P', 'C4', 2]],
      [['Q', 'G4', 1], ['R', 'G4', 1], ['S', 'F4', 2], ['T', 'E4', 1], ['U', 'E4', 1], ['V', 'D4', 2]],
      [['W', 'G4', 2], ['X', 'F4', 2], ['Y', 'E4', 1], ['and', 'E4', 1], ['Z', 'D4', 2]],
      [['Now', 'C4', 1], ['I', 'C4', 1], ['know', 'G4', 1], ['my', 'G4', 1], ['A', 'A4', 1], ['B', 'A4', 1], ['Cs,', 'G4', 2]],
      [['Next', 'F4', 1], ['time', 'F4', 1], ["won't", 'E4', 1], ['you', 'E4', 1], ['sing', 'D4', 1], ['with', 'D4', 1], ['me?', 'C4', 2]]
    ]
  };

  S.twinkle = {
    title: 'Twinkle, Twinkle, Little Star', emoji: '⭐', bpm: 96,
    lines: [
      [['Twin-', 'C4', 1], ['kle', 'C4', 1], ['twin-', 'G4', 1], ['kle', 'G4', 1], ['lit-', 'A4', 1], ['tle', 'A4', 1], ['star,', 'G4', 2]],
      [['How', 'F4', 1], ['I', 'F4', 1], ['won-', 'E4', 1], ['der', 'E4', 1], ['what', 'D4', 1], ['you', 'D4', 1], ['are.', 'C4', 2]],
      [['Up', 'G4', 1], ['a-', 'G4', 1], ['bove', 'F4', 1], ['the', 'F4', 1], ['world', 'E4', 1], ['so', 'E4', 1], ['high,', 'D4', 2]],
      [['Like', 'G4', 1], ['a', 'G4', 1], ['dia-', 'F4', 1], ['mond', 'F4', 1], ['in', 'E4', 1], ['the', 'E4', 1], ['sky.', 'D4', 2]],
      [['Twin-', 'C4', 1], ['kle', 'C4', 1], ['twin-', 'G4', 1], ['kle', 'G4', 1], ['lit-', 'A4', 1], ['tle', 'A4', 1], ['star,', 'G4', 2]],
      [['How', 'F4', 1], ['I', 'F4', 1], ['won-', 'E4', 1], ['der', 'E4', 1], ['what', 'D4', 1], ['you', 'D4', 1], ['are.', 'C4', 2]]
    ]
  };

  function macVerse(animal, s1, s2) {
    return [
      [['Old', 'G4', 1], ['Mac-', 'G4', 1], ['Don-', 'G4', 1], ['ald', 'D4', 1], ['had', 'E4', 1], ['a', 'E4', 1], ['farm,', 'D4', 2]],
      [['E', 'B4', 1], ['I', 'B4', 1], ['E', 'A4', 1], ['I', 'A4', 1], ['O!', 'G4', 3]],
      [['And', 'D4', 1], ['on', 'G4', 1], ['his', 'G4', 1], ['farm', 'G4', 1], ['he', 'D4', 1], ['had', 'E4', 1], ['a', 'E4', 1], [animal + ',', 'D4', 2]],
      [['E', 'B4', 1], ['I', 'B4', 1], ['E', 'A4', 1], ['I', 'A4', 1], ['O!', 'G4', 3]],
      [['With', 'D4', 0.5], ['a', 'D4', 0.5], [s1, 'G4', 1], [s1, 'G4', 1], ['here,', 'G4', 1], ['and', 'D4', 0.5], ['a', 'D4', 0.5], [s1, 'G4', 1], [s1, 'G4', 1], ['there,', 'G4', 1]],
      [['Here', 'G4', 0.5], ['a', 'G4', 0.5], [s2 + ',', 'G4', 1], ['there', 'G4', 0.5], ['a', 'G4', 0.5], [s2 + ',', 'G4', 1], ['ev-', 'G4', 0.5], ['ery-', 'G4', 0.5], ['where', 'G4', 0.5], ['a', 'G4', 0.5], [s1, 'G4', 1], [s1, 'G4', 1]],
      [['Old', 'G4', 1], ['Mac-', 'G4', 1], ['Don-', 'G4', 1], ['ald', 'D4', 1], ['had', 'E4', 1], ['a', 'E4', 1], ['farm,', 'D4', 2]],
      [['E', 'B4', 1], ['I', 'B4', 1], ['E', 'A4', 1], ['I', 'A4', 1], ['O!', 'G4', 3]]
    ];
  }
  S.macdonald = {
    title: 'Old MacDonald Had a Farm', emoji: '🐮', bpm: 118,
    verses: [{ emoji: '🐮' }, { emoji: '🦆' }, { emoji: '🐷' }],
    lines: [].concat(macVerse('cow', 'moo', 'moo'), macVerse('duck', 'quack', 'quack'), macVerse('pig', 'oink', 'oink'))
  };

  // Head, Shoulders, Knees and Toes (전래, "There Is a Tavern in the Town" 선율)
  S.head = {
    title: 'Head, Shoulders, Knees and Toes', emoji: '🙆', bpm: 112,
    lines: [
      [['Head,', 'G4', 1], ['shoul-', 'A4', 0.5], ['ders,', 'G4', 0.5], ['knees', 'F4', 1], ['and', 'E4', 0.5], ['toes,', 'F4', 1.5]],
      [['knees', 'G4', 1], ['and', 'D4', 1], ['toes!', 'G4', 2]],
      [['Head,', 'G4', 1], ['shoul-', 'A4', 0.5], ['ders,', 'G4', 0.5], ['knees', 'F4', 1], ['and', 'E4', 0.5], ['toes,', 'F4', 1.5]],
      [['knees', 'G4', 1], ['and', 'D4', 1], ['toes!', 'C4', 2]],
      [['And', 'C4', 0.5], ['eyes', 'E4', 1], ['and', 'E4', 0.5], ['ears', 'G4', 1], ['and', 'G4', 0.5], ['mouth', 'A4', 1], ['and', 'G4', 0.5], ['nose!', 'C5', 2]],
      [['Head,', 'G4', 1], ['shoul-', 'A4', 0.5], ['ders,', 'G4', 0.5], ['knees', 'F4', 1], ['and', 'E4', 0.5], ['toes,', 'D4', 1.5]],
      [['knees', 'G4', 1], ['and', 'D4', 1], ['toes!', 'C4', 2]]
    ]
  };

  // Hello Friends 인사 노래 (이 앱을 위해 새로 만든 노래)
  S.hello = {
    title: 'Hello, Hello! (Hello Friends Song)', emoji: '👋', bpm: 108,
    lines: [
      [['Hel-', 'C4', 1], ['lo,', 'E4', 1], ['hel-', 'G4', 1], ['lo,', 'E4', 1], ['how', 'F4', 1], ['are', 'A4', 1], ['you?', 'G4', 2]],
      [["I'm", 'E4', 1], ['fine,', 'G4', 1], ["I'm", 'E4', 1], ['fine,', 'G4', 1], ['thank', 'F4', 1], ['you', 'D4', 1], ['too!', 'C4', 2]],
      [['Good', 'C4', 1], ['mor-', 'E4', 1], ['ning,', 'G4', 2], ['good', 'A4', 1], ['mor-', 'G4', 1], ['ning,', 'E4', 2]],
      [['wave', 'F4', 1], ['your', 'F4', 1], ['hands', 'E4', 1], ['and', 'E4', 1], ['say', 'D4', 1], ['hel-', 'G4', 1], ['lo!', 'C5', 2]],
      [['Good-', 'G4', 1], ['bye,', 'E4', 1], ['good-', 'G4', 1], ['bye,', 'E4', 1], ['see', 'F4', 1], ['you', 'D4', 1], ['soon!', 'C4', 2]]
    ]
  };

  const HF_SONGS = S;
  if (typeof module !== 'undefined' && module.exports) module.exports = HF_SONGS;
  else root.HF_SONGS = HF_SONGS;
})(typeof window !== 'undefined' ? window : globalThis);
