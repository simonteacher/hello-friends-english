// 수업 데이터에서 선생님/아이가 말하는 모든 문장을 뽑아 assets/voices/lines.json 으로 저장
const fs = require('fs');
const path = require('path');
const HF = require('../src/js/library.js');

const lines = HF.collectLines();
const outDir = path.join(__dirname, '..', 'assets', 'voices');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'lines.json'), JSON.stringify(lines, null, 1));
console.log(`문장 ${lines.length}개 추출 완료 → assets/voices/lines.json`);
