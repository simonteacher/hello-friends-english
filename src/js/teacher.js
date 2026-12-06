/* 원어민 캐릭터 선생님 (SVG 애니메이션) */
(function () {
  'use strict';

  const LOOKS = {
    emma: {
      name: 'Emma', from: '미국 🇺🇸', skin: '#ffe0c9', skinShade: '#f5c3a5', hair: '#f4c25a', hairShade: '#dca33c',
      shirt: '#ff7fa8', shirtShade: '#e9628d', eye: '#3b7fd1', lip: '#e8577b', style: 'long', wall: '#fff1d6', accent: '#ffd0de'
    },
    tom: {
      name: 'Tom', from: '캐나다 🇨🇦', skin: '#f9d6bd', skinShade: '#eab89a', hair: '#c4622d', hairShade: '#9e4a1f',
      shirt: '#4da8ff', shirtShade: '#3389e0', eye: '#3f9a5a', lip: '#d65a5a', style: 'short', wall: '#e6f4ff', accent: '#cfe8ff'
    }
  };

  function svg(k) {
    const c = LOOKS[k];
    const longBack = c.style === 'long'
      ? `<path d="M118 160 C110 90 150 70 200 70 C255 70 292 95 284 165 C296 230 300 290 288 318 L112 318 C100 290 104 230 118 160Z" fill="${c.hair}"/>
         <path d="M120 230 C112 270 110 300 116 318 L140 318 C130 290 128 260 132 230Z" fill="${c.hairShade}" opacity=".5"/>`
      : '';
    const hairFront = c.style === 'long'
      ? `<path d="M124 150 C122 98 160 76 202 78 C250 80 282 104 278 152 C262 128 240 116 214 112 C230 124 236 136 236 136 C214 120 180 112 150 126 C138 132 128 140 124 150Z" fill="${c.hair}"/>
         <path d="M150 126 C180 112 214 120 236 136" stroke="${c.hairShade}" stroke-width="3" fill="none" opacity=".6"/>
         <circle cx="122" cy="196" r="5" fill="#ffd34d"/><circle cx="278" cy="196" r="5" fill="#ffd34d"/>`
      : `<path d="M122 158 C112 96 158 70 204 72 C254 74 290 100 280 160 C276 138 266 124 252 116 C246 128 230 126 214 116 C200 128 170 128 150 116 C136 124 126 138 122 158Z" fill="${c.hair}"/>
         <path d="M150 116 C170 128 200 128 214 116 C230 126 246 128 252 116" stroke="${c.hairShade}" stroke-width="3" fill="none" opacity=".7"/>`;
    const freckles = k === 'tom'
      ? `<g fill="${c.hairShade}" opacity=".45"><circle cx="160" cy="200" r="2"/><circle cx="168" cy="206" r="2"/><circle cx="154" cy="207" r="2"/><circle cx="240" cy="200" r="2"/><circle cx="232" cy="206" r="2"/><circle cx="246" cy="207" r="2"/></g>`
      : '';
    const lashes = k === 'emma'
      ? `<path d="M156 168 l-6 -6 M162 165 l-3 -7 M238 168 l6 -6 M232 165 l3 -7" stroke="#333" stroke-width="2.5" stroke-linecap="round"/>`
      : '';
    return `
<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" class="teacher-svg">
  <!-- 교실 배경 -->
  <rect width="400" height="400" fill="${c.wall}"/>
  <rect y="300" width="400" height="100" fill="${c.accent}" opacity=".5"/>
  <g class="bg-window">
    <rect x="22" y="34" width="110" height="96" rx="10" fill="#fff" />
    <rect x="30" y="42" width="94" height="80" rx="6" fill="#9fd8ff"/>
    <g class="cloud"><ellipse cx="62" cy="80" rx="18" ry="10" fill="#fff"/><ellipse cx="76" cy="74" rx="14" ry="11" fill="#fff"/></g>
    <circle cx="106" cy="58" r="9" fill="#ffd84d"/>
    <rect x="76" y="42" width="3" height="80" fill="#fff"/><rect x="30" y="80" width="94" height="3" fill="#fff"/>
  </g>
  <g class="bg-board">
    <rect x="282" y="36" width="100" height="70" rx="8" fill="#5a9e6b" stroke="#c28b52" stroke-width="6"/>
    <text x="332" y="80" text-anchor="middle" font-size="26" font-weight="800" fill="#fff" font-family="Baloo 2, sans-serif">ABC</text>
  </g>
  <g class="bg-shelf">
    <rect x="300" y="226" width="86" height="8" rx="3" fill="#c28b52"/>
    <rect x="306" y="196" width="12" height="30" fill="#ff6b6b"/><rect x="320" y="190" width="12" height="36" fill="#4dabf7"/><rect x="334" y="200" width="12" height="26" fill="#ffd43b"/>
    <path d="M362 226 c-6 -18 4 -30 10 -36 c4 10 6 24 -2 36z" fill="#69db7c"/><rect x="356" y="214" width="22" height="12" rx="3" fill="#e8590c"/>
  </g>
  <g class="bg-stars"><text x="40" y="200" font-size="22">⭐</text><text x="16" y="250" font-size="16">✨</text></g>

  <!-- 선생님 -->
  <g id="t-all">
    <g id="t-body">
      ${longBack}
      <!-- 몸통 -->
      <path d="M110 400 C110 320 140 292 200 292 C260 292 290 320 290 400Z" fill="${c.shirt}"/>
      <path d="M176 292 L200 322 L224 292Z" fill="#fff"/>
      <rect x="186" y="262" width="28" height="36" rx="10" fill="${c.skinShade}"/>
      <path d="M182 294 L200 322 L218 294" stroke="${c.shirtShade}" stroke-width="5" fill="none" stroke-linejoin="round"/>
      <g transform="translate(236 340)"><circle r="13" fill="#ffd43b"/><path d="M0 -7 L2 -2 L7 -2 L3 1 L5 6 L0 3 L-5 6 L-3 1 L-7 -2 L-2 -2Z" fill="#fff"/></g>
      <!-- 머리 -->
      <g id="t-head">
        <ellipse cx="122" cy="188" rx="14" ry="20" fill="${c.skin}"/>
        <ellipse cx="278" cy="188" rx="14" ry="20" fill="${c.skin}"/>
        <ellipse cx="200" cy="180" rx="80" ry="88" fill="${c.skin}"/>
        ${hairFront}
        <g id="t-brows">
          <path d="M150 146 Q168 136 184 146" stroke="${c.hairShade}" stroke-width="6" fill="none" stroke-linecap="round"/>
          <path d="M216 146 Q232 136 250 146" stroke="${c.hairShade}" stroke-width="6" fill="none" stroke-linecap="round"/>
        </g>
        <g id="t-eyes">
          <g class="eye"><ellipse cx="167" cy="176" rx="15" ry="17" fill="#fff"/><circle class="iris" cx="168" cy="178" r="10" fill="${c.eye}"/><circle class="iris" cx="168" cy="178" r="5" fill="#1f2a44"/><circle cx="172" cy="173" r="3.5" fill="#fff"/></g>
          <g class="eye"><ellipse cx="233" cy="176" rx="15" ry="17" fill="#fff"/><circle class="iris" cx="232" cy="178" r="10" fill="${c.eye}"/><circle class="iris" cx="232" cy="178" r="5" fill="#1f2a44"/><circle cx="236" cy="173" r="3.5" fill="#fff"/></g>
          ${lashes}
        </g>
        <ellipse cx="148" cy="210" rx="14" ry="8" fill="#ff8fab" opacity=".45"/>
        <ellipse cx="252" cy="210" rx="14" ry="8" fill="#ff8fab" opacity=".45"/>
        ${freckles}
        <path d="M200 186 Q206 202 196 206" stroke="${c.skinShade}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <g id="t-mouth">
          <path class="m-closed" d="M178 226 Q200 244 222 226" stroke="${c.lip}" stroke-width="6" fill="none" stroke-linecap="round"/>
          <g class="m-open">
            <ellipse class="m-hole" cx="200" cy="232" rx="20" ry="12" fill="#7a1f35"/>
            <ellipse class="m-tongue" cx="200" cy="240" rx="11" ry="6" fill="#ff7b8f"/>
            <path class="m-teeth" d="M184 224 Q200 220 216 224 L214 228 Q200 225 186 228Z" fill="#fff"/>
          </g>
        </g>
      </g>
      <!-- 왼팔 -->
      <g id="t-armL">
        <path d="M134 312 C118 330 112 360 116 400" stroke="${c.shirt}" stroke-width="30" stroke-linecap="round" fill="none"/>
        <circle cx="116" cy="398" r="14" fill="${c.skin}"/>
      </g>
      <!-- 오른팔 -->
      <g id="t-armR">
        <path d="M266 312 C282 330 288 360 284 400" stroke="${c.shirt}" stroke-width="30" stroke-linecap="round" fill="none"/>
        <g class="hand"><circle cx="284" cy="398" r="14" fill="${c.skin}"/></g>
      </g>
    </g>
  </g>
</svg>`;
  }

  class Teacher {
    constructor(el, key) {
      this.el = el;
      this.setKey(key);
      this._blink();
    }
    setKey(key) {
      this.key = LOOKS[key] ? key : 'emma';
      this.look = LOOKS[this.key];
      this.el.innerHTML = svg(this.key);
      this.root = this.el.querySelector('svg');
      this.mouthOpen = this.root.querySelector('.m-open');
      this.mouthClosed = this.root.querySelector('.m-closed');
      this.hole = this.root.querySelector('.m-hole');
      this.tongue = this.root.querySelector('.m-tongue');
      this.setMouth(0);
    }
    setMouth(v) {
      const lv = Math.max(0, Math.min(1, v));
      if (lv < 0.06) {
        this.mouthOpen.style.display = 'none';
        this.mouthClosed.style.display = '';
        this.root.classList.remove('talking');
      } else {
        this.mouthOpen.style.display = '';
        this.mouthClosed.style.display = 'none';
        this.hole.setAttribute('ry', (5 + lv * 15).toFixed(1));
        this.hole.setAttribute('rx', (17 + lv * 5).toFixed(1));
        this.tongue.setAttribute('cy', (234 + lv * 10).toFixed(1));
        this.root.classList.add('talking');
      }
    }
    /** wave | cheer | point | dance | think | nod | idle */
    pose(name, ms) {
      const cls = ['pose-wave', 'pose-cheer', 'pose-point', 'pose-dance', 'pose-think', 'pose-nod', 'pose-listen'];
      this.root.classList.remove(...cls);
      clearTimeout(this._poseT);
      if (name && name !== 'idle') {
        void this.root.getBoundingClientRect();
        this.root.classList.add('pose-' + name);
        if (ms) this._poseT = setTimeout(() => this.root.classList.remove('pose-' + name), ms);
      }
    }
    _blink() {
      const go = () => {
        if (this.root) {
          this.root.classList.add('blink');
          setTimeout(() => this.root && this.root.classList.remove('blink'), 140);
        }
        this._blinkT = setTimeout(go, 2200 + Math.random() * 3000);
      };
      this._blinkT = setTimeout(go, 1500);
    }
  }

  window.HFTeacher = { Teacher, LOOKS };
})();
