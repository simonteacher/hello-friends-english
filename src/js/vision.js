/* =========================================================
   선생님의 눈 (100% 이 컴퓨터 안에서만 동작)
   - 카메라 영상/사진은 절대 인터넷으로 보내지 않습니다.
   - 물건 인식(80가지), 웃는 얼굴, 손, 색깔을 이 컴퓨터에서 직접 계산해요.
   - 사용 라이브러리: Human (MIT) + 내장 모델 (assets/vision)
   ========================================================= */
(function () {
  'use strict';

  const KO = {
    person: '사람', 'teddy bear': '곰인형', book: '책', cup: '컵', 'wine glass': '유리잔', bottle: '병', 'sports ball': '공',
    banana: '바나나', apple: '사과', orange: '오렌지', sandwich: '샌드위치', broccoli: '브로콜리', carrot: '당근', 'hot dog': '핫도그',
    pizza: '피자', donut: '도넛', cake: '케이크', spoon: '숟가락', fork: '포크', knife: '칼', bowl: '그릇', scissors: '가위', clock: '시계',
    toothbrush: '칫솔', 'cell phone': '휴대폰', remote: '리모컨', backpack: '가방', handbag: '가방', umbrella: '우산', kite: '연',
    'teddy': '곰인형', laptop: '노트북', keyboard: '키보드', mouse: '마우스', vase: '꽃병', chair: '의자', 'potted plant': '화분',
    cat: '고양이', dog: '강아지', bird: '새', car: '자동차', 'hair drier': '드라이어', tie: '넥타이', frisbee: '원반', 'baseball glove': '야구 글러브',
    'tennis racket': '테니스 라켓', 'baseball bat': '야구 방망이', skateboard: '스케이트보드', bicycle: '자전거', truck: '트럭', bus: '버스', train: '기차', airplane: '비행기'
  };
  const EMOJI = {
    'teddy bear': '🧸', book: '📕', cup: '☕', 'wine glass': '🥛', bottle: '🍼', 'sports ball': '⚽', banana: '🍌', apple: '🍎', orange: '🍊',
    sandwich: '🥪', broccoli: '🥦', carrot: '🥕', 'hot dog': '🌭', pizza: '🍕', donut: '🍩', cake: '🍰', spoon: '🥄', fork: '🍴', bowl: '🥣',
    scissors: '✂️', clock: '⏰', toothbrush: '🪥', 'cell phone': '📱', remote: '📺', backpack: '🎒', handbag: '👜', umbrella: '☂️', kite: '🪁',
    laptop: '💻', keyboard: '⌨️', mouse: '🖱️', vase: '🏺', 'potted plant': '🪴', cat: '🐱', dog: '🐶', bird: '🐦', car: '🚗', frisbee: '🥏'
  };
  const COLOR_KO = { red: '빨강', orange: '주황', yellow: '노랑', green: '초록', blue: '파랑', purple: '보라', pink: '분홍' };

  let human = null, loading = null, failed = false;
  const withTimeout = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(what + ' timeout')), ms))]);
  function hasWebGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
  async function load() {
    if (human) return human;
    if (failed) return null;
    if (!loading) {
      loading = (async () => {
        try {
          const mod = await import('../../assets/vision/human.esm.js');
          const H = mod.Human || mod.default;
          const backend = window.HF_VISION_BACKEND || (hasWebGL() ? 'webgl' : 'cpu');
          const h = new H({
            modelBasePath: '../assets/vision/models/', backend, debug: false, async: true, warmup: 'none',
            cacheSensitivity: 0, filter: { enabled: false },
            face: { enabled: true, detector: { modelPath: 'blazeface.json', rotation: false, maxDetected: 1 }, mesh: { enabled: false }, iris: { enabled: false },
              emotion: { enabled: true, modelPath: 'emotion.json', minConfidence: 0.2 }, description: { enabled: false }, antispoof: { enabled: false }, liveness: { enabled: false }, attention: { enabled: false } },
            body: { enabled: false },
            hand: { enabled: true, maxDetected: 2, minConfidence: 0.5, detector: { modelPath: 'handtrack.json' }, skeleton: { enabled: false } },
            object: { enabled: true, modelPath: 'centernet.json', minConfidence: 0.3, maxDetected: 6 },
            gesture: { enabled: false }, segmentation: { enabled: false }
          });
          await withTimeout(h.load(), 40000, 'load');
          // 첫 계산 준비 (작은 그림으로 한 번 돌려 봄)
          const warm = document.createElement('canvas'); warm.width = 64; warm.height = 64;
          await withTimeout(h.detect(warm), 40000, 'warmup').catch(() => {});
          human = h;
          return h;
        } catch (e) { console.warn('vision load failed', e); failed = true; return null; }
      })();
    }
    return loading;
  }

  /** 가운데 부분(또는 주어진 상자)의 가장 많은 색 */
  function dominantColor(source, box) {
    const w = source.videoWidth || source.width, h = source.videoHeight || source.height;
    if (!w || !h) return null;
    const c = document.createElement('canvas'); c.width = 80; c.height = 60;
    const g = c.getContext('2d', { willReadFrequently: true });
    const [bx, by, bw, bh] = box || [w * 0.25, h * 0.2, w * 0.5, h * 0.6];
    g.drawImage(source, bx, by, bw, bh, 0, 0, 80, 60);
    const d = g.getImageData(0, 0, 80, 60).data;
    const count = { red: 0, orange: 0, yellow: 0, green: 0, blue: 0, purple: 0, pink: 0 };
    let total = 0;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255;
      const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), v = mx, s = mx ? (mx - mn) / mx : 0;
      total++;
      if (s < 0.38 || v < 0.22) continue;
      let hh = 0; const dd = mx - mn;
      if (mx === r) hh = ((gg - b) / dd) % 6; else if (mx === gg) hh = (b - r) / dd + 2; else hh = (r - gg) / dd + 4;
      hh = (hh * 60 + 360) % 360;
      const k = hh < 14 || hh >= 345 ? 'red' : hh < 38 ? 'orange' : hh < 68 ? 'yellow' : hh < 165 ? 'green' : hh < 255 ? 'blue' : hh < 295 ? 'purple' : 'pink';
      count[k]++;
    }
    const best = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
    return best && best[1] / total > 0.16 ? { color: best[0], ratio: best[1] / total, all: count } : { color: null, all: count };
  }

  /** 카메라 한 장면 분석 → {objects:[{label,score,box}], happy, surprise, emotion, hands, color} */
  async function analyze(video) {
    const out = { objects: [], emotion: null, hands: 0, color: null, ok: false };
    const vw = video && (video.videoWidth || video.width), vh = video && (video.videoHeight || video.height);
    if (!vw) return out;
    const c = dominantColor(video);
    out.color = c && c.color;
    const h = await load();
    if (!h) return out;
    try {
      // 작게 줄여서 계산 (빠르고 가벼움)
      const frame = document.createElement('canvas');
      frame.width = 416; frame.height = Math.round((vh / vw) * 416);
      frame.getContext('2d').drawImage(video, 0, 0, frame.width, frame.height);
      const scale = vw / 416;
      const r = await withTimeout(h.detect(frame), 15000, 'detect');
      out.objects = (r.object || []).filter((o) => !['person', 'dining table', 'chair', 'couch', 'bed', 'tv', 'refrigerator', 'oven', 'sink', 'toilet'].includes(o.label)).map((o) => ({ label: o.label, score: o.score, box: o.box.map((x) => x * scale) }));
      const f = (r.face || [])[0];
      if (f && f.emotion && f.emotion.length) out.emotion = f.emotion[0].emotion;
      out.hands = (r.hand || []).length;
      out.face = !!f;
      out.ok = true;
      // 가장 큰 물건의 색
      const big = out.objects.slice().sort((a, b) => b.box[2] * b.box[3] - a.box[2] * a.box[3])[0];
      if (big) { const bc = dominantColor(video, big.box); if (bc && bc.color) out.objectColor = bc.color; }
    } catch (e) { console.warn('detect', e); }
    return out;
  }

  /** AI 선생님에게 넘길 "글자 설명"만 만들기 (사진은 안 보냄) */
  async function describe(video) {
    const a = await analyze(video);
    const parts = [];
    if (a.objects.length) parts.push('objects: ' + [...new Set(a.objects.map((o) => o.label))].join(', '));
    if (a.objectColor) parts.push('main object color: ' + a.objectColor);
    else if (a.color) parts.push('main color in view: ' + a.color);
    if (a.emotion === 'happy') parts.push('the child is smiling');
    if (a.hands) parts.push('the child is showing a hand');
    return { text: parts.join('; '), a };
  }

  /** 보여 주기 미션 판정 */
  function judge(a, check) {
    if (check.color) {
      const hit = a.objectColor === check.color || a.color === check.color;
      return { ok: hit, seen: a.objectColor || a.color, kind: 'color' };
    }
    if (check.emotion) return { ok: a.emotion === check.emotion, seen: a.emotion, kind: 'emotion' };
    if (check.hand) return { ok: a.hands > 0, seen: a.hands ? 'hand' : null, kind: 'hand' };
    if (check.objects) {
      const hit = a.objects.find((o) => check.objects.includes(o.label));
      const other = a.objects[0];
      return { ok: !!hit, seen: hit ? hit.label : other ? other.label : null, kind: 'object', box: hit && hit.box };
    }
    return { ok: false };
  }

  window.HFVision = { load, analyze, describe, judge, dominantColor, KO, EMOJI, COLOR_KO, get ready() { return !!human; }, get failed() { return failed; } };
})();
