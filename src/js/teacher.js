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
    },
    // ---- 캐릭터 선생님 (이 앱만의 오리지널 캐릭터) ----
    pipi: { name: 'Pipi', from: '남극 🐧', kind: 'penguin', voice: 'emma', desc: '노래를 좋아하는 아기 펭귄', species: 'little penguin', wall: '#e7f6ff', accent: '#bfe6ff' },
    rexy: { name: 'Rexy', from: '공룡 섬 🦖', kind: 'dino', voice: 'tom', desc: '힘이 세고 장난꾸러기 공룡', species: 'friendly baby dinosaur', wall: '#fff3e0', accent: '#ffe0b2' },
    lulu: { name: 'Lulu', from: '별나라 ✨', kind: 'fairy', voice: 'emma', desc: '마법 별봉을 든 별 요정', species: 'magical star fairy', wall: '#f6edff', accent: '#e6d4ff' },
    bolt: { name: 'Bolt', from: '로봇 마을 🤖', kind: 'robot', voice: 'tom', desc: '척척박사 꼬마 로봇', species: 'clever little robot', wall: '#eaf3f6', accent: '#cfe3ea' },
    momo: { name: 'Momo', from: '당근 숲 🥕', kind: 'bunny', voice: 'emma', desc: '깡충깡충 다정한 토끼', species: 'gentle bunny', wall: '#f1fbea', accent: '#d8f2c6' }
  };
  const voiceOf = (k) => (LOOKS[k] && LOOKS[k].voice) || (k === 'tom' ? 'tom' : 'emma');

  function bgSvg(c) {
    return `  <!-- 교실 배경 -->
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
  <g class="bg-stars"><text x="40" y="200" font-size="22">⭐</text><text x="16" y="250" font-size="16">✨</text></g>`;
  }

  // 공통: 말하는 입 (setMouth가 .m-hole / .m-tongue 크기를 바꿔요)
  const MOUTH = (closed, hole = '#7a1f35', tongue = '#ff7b8f', extra = '') => `<g id="t-mouth">${closed}<g class="m-open">
      <ellipse class="m-hole" cx="200" cy="232" rx="20" ry="12" fill="${hole}"/><ellipse class="m-tongue" cx="200" cy="240" rx="11" ry="6" fill="${tongue}"/>${extra}</g></g>`;
  const EYES = (lx, rx, y, iris = '#2a2340', big = 1) => `<g id="t-eyes">
      <g class="eye"><ellipse cx="${lx}" cy="${y}" rx="${14 * big}" ry="${16 * big}" fill="#fff"/><circle cx="${lx + 1}" cy="${y + 2}" r="${10 * big}" fill="${iris}"/><circle cx="${lx + 5}" cy="${y - 3}" r="${3.5 * big}" fill="#fff"/></g>
      <g class="eye"><ellipse cx="${rx}" cy="${y}" rx="${14 * big}" ry="${16 * big}" fill="#fff"/><circle cx="${rx - 1}" cy="${y + 2}" r="${10 * big}" fill="${iris}"/><circle cx="${rx + 3}" cy="${y - 3}" r="${3.5 * big}" fill="#fff"/></g></g>`;
  const CHEEKS = '<ellipse cx="146" cy="214" rx="14" ry="8" fill="#ff8fab" opacity=".5"/><ellipse cx="254" cy="214" rx="14" ry="8" fill="#ff8fab" opacity=".5"/>';
  const wrapSvg = (c, inner) => `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" class="teacher-svg">${bgSvg(c)}<g id="t-all"><g id="t-body">${inner}</g></g></svg>`;

  function charSvg(k) {
    const c = LOOKS[k];
    if (c.kind === 'penguin') {
      const B = '#5aaee8', BS = '#3f8fcc';
      return wrapSvg(c, `
        <ellipse cx="200" cy="360" rx="98" ry="84" fill="${B}"/><ellipse cx="200" cy="368" rx="64" ry="66" fill="#fff"/>
        <ellipse cx="168" cy="396" rx="22" ry="9" fill="#ffa43a"/><ellipse cx="232" cy="396" rx="22" ry="9" fill="#ffa43a"/>
        <g id="t-head">
          <circle cx="200" cy="188" r="94" fill="${B}"/>
          <ellipse cx="200" cy="202" rx="70" ry="64" fill="#fff"/>
          <path d="M200 100 L168 82 L170 116Z M200 100 L232 82 L230 116Z" fill="#ffd43b"/><circle cx="200" cy="100" r="9" fill="#ffc107"/>
          <g id="t-brows"><path d="M152 150 Q166 142 180 150" stroke="${BS}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M220 150 Q234 142 248 150" stroke="${BS}" stroke-width="5" fill="none" stroke-linecap="round"/></g>
          ${EYES(170, 230, 184)}${CHEEKS}
          ${MOUTH('<path class="m-closed" d="M184 214 Q200 206 216 214 Q200 234 184 214Z" fill="#ffa43a"/>', '#c25a12', '#ff8a8a', '<path d="M182 220 Q200 208 218 220 L214 224 Q200 216 186 224Z" fill="#ffa43a"/>')}
        </g>
        <g id="t-armL"><path d="M136 300 C104 318 94 356 104 384 C122 366 138 344 150 320Z" fill="${BS}"/></g>
        <g id="t-armR"><g class="hand"><path d="M264 300 C296 318 306 356 296 384 C278 366 262 344 250 320Z" fill="${BS}"/></g></g>
        <path d="M150 300 Q200 322 250 300 L246 314 Q200 336 154 314Z" fill="#ff7fa8"/>`);
    }
    if (c.kind === 'dino') {
      const B = '#ff9f43', BS = '#e8812a', SP = '#2ec4b6';
      return wrapSvg(c, `
        <path d="M280 360 C330 350 360 320 372 300 C364 340 330 380 280 392Z" fill="${B}"/>
        <ellipse cx="200" cy="364" rx="96" ry="80" fill="${B}"/><ellipse cx="200" cy="372" rx="60" ry="60" fill="#ffe6a8"/>
        <circle cx="150" cy="340" r="7" fill="${SP}" opacity=".8"/><circle cx="252" cy="330" r="9" fill="${SP}" opacity=".8"/><circle cx="262" cy="362" r="6" fill="${SP}" opacity=".8"/>
        <g id="t-head">
          <path d="M150 104 L164 78 L178 102Z M182 96 L200 66 L218 96Z M222 102 L236 78 L250 104Z" fill="${SP}"/>
          <ellipse cx="200" cy="186" rx="96" ry="84" fill="${B}"/>
          <ellipse cx="200" cy="222" rx="74" ry="44" fill="#ffc078"/>
          <circle cx="182" cy="206" r="4" fill="${BS}"/><circle cx="218" cy="206" r="4" fill="${BS}"/>
          <g id="t-brows"><path d="M146 140 Q164 130 182 140" stroke="${BS}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M218 140 Q236 130 254 140" stroke="${BS}" stroke-width="6" fill="none" stroke-linecap="round"/></g>
          ${EYES(166, 234, 166, '#5b3a1e')}${CHEEKS}
          ${MOUTH('<path class="m-closed" d="M172 232 Q200 252 228 232" stroke="#a24d10" stroke-width="6" fill="none" stroke-linecap="round"/>', '#7a2410', '#ff7b8f', '<path d="M186 224 l6 8 l6 -8Z M204 224 l6 8 l6 -8Z" fill="#fff"/>')}
        </g>
        <g id="t-armL"><path d="M136 312 C120 326 112 344 116 358" stroke="${B}" stroke-width="26" stroke-linecap="round" fill="none"/><circle cx="116" cy="360" r="13" fill="${BS}"/></g>
        <g id="t-armR"><path d="M264 312 C280 326 288 344 284 358" stroke="${B}" stroke-width="26" stroke-linecap="round" fill="none"/><g class="hand"><circle cx="284" cy="360" r="13" fill="${BS}"/></g></g>`);
    }
    if (c.kind === 'fairy') {
      const H = '#b388ff', HS = '#9467e6', D = '#ffb3d9', DS = '#ff8cc6', SK = '#ffe3d1';
      return wrapSvg(c, `
        <ellipse cx="112" cy="300" rx="62" ry="40" fill="#bdf3ff" opacity=".75" transform="rotate(-25 112 300)"/><ellipse cx="288" cy="300" rx="62" ry="40" fill="#bdf3ff" opacity=".75" transform="rotate(25 288 300)"/>
        <path d="M200 160 C120 160 98 230 106 318 L294 318 C302 230 280 160 200 160Z" fill="${H}"/>
        <path d="M120 400 C124 330 150 296 200 296 C250 296 276 330 280 400Z" fill="${D}"/>
        <text x="182" y="370" font-size="26">✨</text>
        <rect x="186" y="262" width="28" height="38" rx="10" fill="#f6c9b0"/>
        <g id="t-head">
          <ellipse cx="200" cy="184" rx="78" ry="84" fill="${SK}"/>
          <path d="M122 170 C120 104 162 82 202 82 C246 82 284 106 278 170 C258 140 232 128 200 130 C170 128 142 140 122 170Z" fill="${H}"/>
          <path d="M200 52 l9 20 l22 2 l-17 14 l6 21 l-20 -12 l-20 12 l6 -21 l-17 -14 l22 -2Z" fill="#ffd43b" stroke="#f2b700" stroke-width="2"/>
          <g id="t-brows"><path d="M152 150 Q168 142 184 150" stroke="${HS}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M216 150 Q232 142 248 150" stroke="${HS}" stroke-width="5" fill="none" stroke-linecap="round"/></g>
          ${EYES(167, 233, 180, '#7c4dff', 1.08)}
          <path d="M152 166 l-6 -6 M158 163 l-3 -7 M248 166 l6 -6 M242 163 l3 -7" stroke="#333" stroke-width="2.5" stroke-linecap="round"/>
          ${CHEEKS}
          ${MOUTH('<path class="m-closed" d="M182 228 Q200 242 218 228" stroke="#e05a8a" stroke-width="5" fill="none" stroke-linecap="round"/>')}
        </g>
        <g id="t-armL"><path d="M134 312 C118 330 112 360 116 400" stroke="${D}" stroke-width="26" stroke-linecap="round" fill="none"/><circle cx="116" cy="398" r="13" fill="${SK}"/></g>
        <g id="t-armR"><path d="M266 312 C282 330 288 360 284 400" stroke="${D}" stroke-width="26" stroke-linecap="round" fill="none"/>
          <g class="hand"><rect x="281" y="330" width="5" height="70" rx="2" fill="#c49bff" transform="rotate(-12 284 398)"/><text x="270" y="338" font-size="30">⭐</text><circle cx="284" cy="398" r="13" fill="${SK}"/></g></g>`);
    }
    if (c.kind === 'robot') {
      const M = '#cfd8e3', MS = '#a9b7c6', L = '#4ff0ff';
      return wrapSvg(c, `
        <rect x="118" y="300" width="164" height="110" rx="34" fill="${M}"/>
        <rect x="160" y="324" width="80" height="52" rx="12" fill="#1f2a44"/><circle cx="182" cy="350" r="8" fill="#ff6b6b"/><circle cx="204" cy="350" r="8" fill="#ffd43b"/><circle cx="226" cy="350" r="8" fill="#69db7c"/>
        <rect x="186" y="262" width="28" height="40" rx="8" fill="${MS}"/>
        <g id="t-head">
          <line x1="200" y1="92" x2="200" y2="62" stroke="${MS}" stroke-width="6"/><circle cx="200" cy="58" r="11" fill="#ff6b6b"/>
          <rect x="106" y="92" width="188" height="172" rx="46" fill="${M}"/>
          <circle cx="104" cy="178" r="16" fill="${MS}"/><circle cx="296" cy="178" r="16" fill="${MS}"/>
          <rect x="130" y="122" width="140" height="118" rx="30" fill="#1f2a44"/>
          <g id="t-brows"><rect x="150" y="142" width="34" height="5" rx="2" fill="${L}" opacity=".7"/><rect x="216" y="142" width="34" height="5" rx="2" fill="${L}" opacity=".7"/></g>
          <g id="t-eyes"><g class="eye"><rect x="152" y="158" width="30" height="30" rx="10" fill="${L}"/></g><g class="eye"><rect x="218" y="158" width="30" height="30" rx="10" fill="${L}"/></g></g>
          <ellipse cx="150" cy="210" rx="10" ry="6" fill="#ff8fab" opacity=".6"/><ellipse cx="250" cy="210" rx="10" ry="6" fill="#ff8fab" opacity=".6"/>
          ${MOUTH('<path class="m-closed" d="M178 220 Q200 234 222 220" stroke="' + L + '" stroke-width="5" fill="none" stroke-linecap="round"/>', L, 'none')}
        </g>
        <g id="t-armL"><path d="M134 312 C118 330 112 360 116 392" stroke="${MS}" stroke-width="18" stroke-linecap="round" fill="none"/><circle cx="116" cy="394" r="14" fill="none" stroke="${MS}" stroke-width="7"/></g>
        <g id="t-armR"><path d="M266 312 C282 330 288 360 284 392" stroke="${MS}" stroke-width="18" stroke-linecap="round" fill="none"/><g class="hand"><circle cx="284" cy="394" r="14" fill="none" stroke="${MS}" stroke-width="7"/></g></g>`);
    }
    // bunny
    const W = '#fff8ef', WS = '#f0e2cf', O = '#63d2a6', OS = '#46b88b';
    return wrapSvg(c, `
      <path d="M112 400 C112 324 142 294 200 294 C258 294 288 324 288 400Z" fill="${W}"/>
      <path d="M140 400 L140 336 L260 336 L260 400Z" fill="${O}"/><rect x="150" y="306" width="14" height="40" fill="${O}"/><rect x="236" y="306" width="14" height="40" fill="${O}"/>
      <circle cx="157" cy="340" r="6" fill="#ffd43b"/><circle cx="243" cy="340" r="6" fill="#ffd43b"/><text x="186" y="378" font-size="24">🥕</text>
      <g id="t-head">
        <ellipse cx="162" cy="74" rx="24" ry="66" fill="${W}" transform="rotate(-10 162 74)"/><ellipse cx="162" cy="78" rx="12" ry="48" fill="#ffc2d4" transform="rotate(-10 162 78)"/>
        <ellipse cx="238" cy="74" rx="24" ry="66" fill="${W}" transform="rotate(10 238 74)"/><ellipse cx="238" cy="78" rx="12" ry="48" fill="#ffc2d4" transform="rotate(10 238 78)"/>
        <ellipse cx="200" cy="188" rx="88" ry="82" fill="${W}"/>
        <ellipse cx="200" cy="216" rx="40" ry="28" fill="#fff"/>
        <path d="M192 200 L208 200 L200 210Z" fill="#ff8fab"/>
        <path d="M150 210 h-26 M150 218 h-24 M250 210 h26 M250 218 h24" stroke="${WS}" stroke-width="3" stroke-linecap="round"/>
        <g id="t-brows"><path d="M150 148 Q166 140 182 148" stroke="${WS}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M218 148 Q234 140 250 148" stroke="${WS}" stroke-width="5" fill="none" stroke-linecap="round"/></g>
        ${EYES(166, 234, 176, '#4a2c1a')}${CHEEKS}
        ${MOUTH('<path class="m-closed" d="M186 222 Q193 230 200 222 Q207 230 214 222" stroke="#d0607e" stroke-width="4" fill="none" stroke-linecap="round"/>', '#8a2b45', '#ff9fb0', '<rect x="193" y="222" width="14" height="8" rx="2" fill="#fff"/>')}
      </g>
      <g id="t-armL"><path d="M134 312 C118 330 112 360 116 392" stroke="${W}" stroke-width="28" stroke-linecap="round" fill="none"/><circle cx="116" cy="394" r="14" fill="${WS}"/></g>
      <g id="t-armR"><path d="M266 312 C282 330 288 360 284 392" stroke="${W}" stroke-width="28" stroke-linecap="round" fill="none"/><g class="hand"><circle cx="284" cy="394" r="14" fill="${WS}"/></g></g>`);
  }

  function svg(k) {
    const c = LOOKS[k];
    if (c.kind) return charSvg(k);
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
${bgSvg(c)}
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

  window.HFTeacher = { Teacher, LOOKS, voiceOf };
})();
