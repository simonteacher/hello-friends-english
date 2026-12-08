/* 버디 캐릭터 (이 앱만의 오리지널 캐릭터, SVG) + 꾸미기 아이템 */
(function () {
  'use strict';

  function face(eye = '#2b2540') {
    return `<g class="b-eyes"><ellipse cx="80" cy="96" rx="7" ry="9" fill="${eye}"/><ellipse cx="120" cy="96" rx="7" ry="9" fill="${eye}"/>
      <circle cx="82" cy="93" r="2.6" fill="#fff"/><circle cx="122" cy="93" r="2.6" fill="#fff"/></g>
      <ellipse cx="66" cy="112" rx="9" ry="5.5" fill="#ff8fab" opacity=".55"/><ellipse cx="134" cy="112" rx="9" ry="5.5" fill="#ff8fab" opacity=".55"/>
      <path class="b-mouth" d="M90 114 Q100 124 110 114" stroke="#2b2540" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  }
  function body(c, belly) {
    return `<ellipse cx="100" cy="176" rx="50" ry="40" fill="${c}"/><ellipse cx="100" cy="182" rx="30" ry="26" fill="${belly}"/>
      <ellipse class="b-armL" cx="54" cy="170" rx="11" ry="17" fill="${c}"/><ellipse class="b-armR" cx="146" cy="170" rx="11" ry="17" fill="${c}"/>
      <ellipse cx="78" cy="212" rx="16" ry="9" fill="${c}"/><ellipse cx="122" cy="212" rx="16" ry="9" fill="${c}"/>`;
  }

  const DRAW = {
    dino: () => `
      <path d="M148 186 Q186 190 192 168 Q178 182 150 172Z" fill="#5cc068"/>
      ${body('#6fd17a', '#d7f7c8')}
      <g fill="#ffd166"><path d="M70 50 L80 28 L90 48Z"/><path d="M90 44 L100 20 L110 44Z"/><path d="M110 48 L120 28 L130 50Z"/></g>
      <circle cx="100" cy="98" r="56" fill="#6fd17a"/>
      <ellipse cx="100" cy="118" rx="30" ry="18" fill="#a6e8a1"/>
      <circle cx="92" cy="116" r="2.2" fill="#3e8c48"/><circle cx="108" cy="116" r="2.2" fill="#3e8c48"/>
      ${face()}`,
    bunny: () => `
      ${body('#fff3f7', '#ffd6e5')}
      <g class="b-ears"><ellipse cx="76" cy="34" rx="14" ry="38" fill="#fff3f7"/><ellipse cx="76" cy="36" rx="7" ry="28" fill="#ffb3cc"/>
      <ellipse cx="124" cy="34" rx="14" ry="38" fill="#fff3f7"/><ellipse cx="124" cy="36" rx="7" ry="28" fill="#ffb3cc"/></g>
      <circle cx="100" cy="98" r="54" fill="#fff3f7"/>
      <ellipse cx="100" cy="108" rx="5" ry="4" fill="#ff8fab"/>
      ${face()}`,
    kitty: () => `
      <path d="M146 196 Q190 200 180 150" stroke="#ff9a4a" stroke-width="12" fill="none" stroke-linecap="round"/>
      ${body('#ffb066', '#ffe6c7')}
      <path d="M52 70 L58 28 L90 52Z" fill="#ffb066"/><path d="M148 70 L142 28 L110 52Z" fill="#ffb066"/>
      <path d="M60 62 L63 40 L80 54Z" fill="#ffd6e5"/><path d="M140 62 L137 40 L120 54Z" fill="#ffd6e5"/>
      <circle cx="100" cy="98" r="54" fill="#ffb066"/>
      <path d="M88 50 L92 64 M100 46 L100 62 M112 50 L108 64" stroke="#ff8a2a" stroke-width="5" stroke-linecap="round"/>
      <path d="M98 108 l2 3 l2 -3z" fill="#ff6f91"/>
      <g stroke="#a86a3a" stroke-width="2" stroke-linecap="round"><path d="M56 108 L76 110 M56 118 L76 116 M144 108 L124 110 M144 118 L124 116"/></g>
      ${face()}`,
    bear: () => `
      ${body('#c28b5c', '#f0d3b4')}
      <circle cx="58" cy="54" r="18" fill="#c28b5c"/><circle cx="58" cy="54" r="9" fill="#f0d3b4"/>
      <circle cx="142" cy="54" r="18" fill="#c28b5c"/><circle cx="142" cy="54" r="9" fill="#f0d3b4"/>
      <circle cx="100" cy="98" r="54" fill="#c28b5c"/>
      <ellipse cx="100" cy="116" rx="22" ry="16" fill="#f0d3b4"/><ellipse cx="100" cy="108" rx="7" ry="5" fill="#5a3a22"/>
      ${face()}`,
    robot: () => `
      <rect x="56" y="140" width="88" height="70" rx="20" fill="#9ec9ff"/><rect x="76" y="156" width="48" height="30" rx="8" fill="#e6f1ff"/>
      <circle cx="90" cy="171" r="5" fill="#ff6b6b"/><circle cx="110" cy="171" r="5" fill="#ffd43b"/>
      <rect class="b-armL" x="38" y="150" width="18" height="40" rx="9" fill="#7fb2f0"/><rect class="b-armR" x="144" y="150" width="18" height="40" rx="9" fill="#7fb2f0"/>
      <rect x="66" y="206" width="24" height="12" rx="6" fill="#7fb2f0"/><rect x="110" y="206" width="24" height="12" rx="6" fill="#7fb2f0"/>
      <line x1="100" y1="44" x2="100" y2="22" stroke="#7fb2f0" stroke-width="5"/><circle class="b-antenna" cx="100" cy="18" r="8" fill="#ff6b6b"/>
      <rect x="46" y="44" width="108" height="100" rx="30" fill="#9ec9ff"/>
      <rect x="60" y="62" width="80" height="64" rx="18" fill="#26304d"/>
      <g class="b-eyes"><rect x="74" y="82" width="14" height="18" rx="7" fill="#6ff0ff"/><rect x="112" y="82" width="14" height="18" rx="7" fill="#6ff0ff"/></g>
      <path class="b-mouth" d="M88 110 Q100 118 112 110" stroke="#6ff0ff" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="44" cy="94" r="7" fill="#7fb2f0"/><circle cx="156" cy="94" r="7" fill="#7fb2f0"/>`,
    unicorn: () => `
      ${body('#f8f3ff', '#ffe6f5')}
      <g><path d="M56 70 Q36 110 52 150" stroke="#ff8fab" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M62 64 Q46 104 62 144" stroke="#ffd166" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M70 58 Q58 96 72 132" stroke="#7cc6ff" stroke-width="9" fill="none" stroke-linecap="round"/></g>
      <path d="M66 58 L70 30 L88 50Z" fill="#f8f3ff"/><path d="M134 58 L130 30 L112 50Z" fill="#f8f3ff"/>
      <circle cx="100" cy="98" r="54" fill="#f8f3ff"/>
      <path d="M92 48 L100 6 L108 48Z" fill="#ffd166"/><path d="M94 38 L106 34 M96 26 L104 23" stroke="#e8a93a" stroke-width="2.5"/>
      <path d="M70 52 Q90 40 110 50" stroke="#b197fc" stroke-width="9" fill="none" stroke-linecap="round"/>
      ${face('#5b3fa6')}`
  };

  const BG = {
    rainbow: `<rect width="200" height="230" fill="#e9f7ff"/><g fill="none" stroke-width="12" opacity=".8"><path d="M-10 230 A110 110 0 0 1 210 230" stroke="#ff8fab"/><path d="M2 230 A98 98 0 0 1 198 230" stroke="#ffd166"/><path d="M14 230 A86 86 0 0 1 186 230" stroke="#8ce99a"/><path d="M26 230 A74 74 0 0 1 174 230" stroke="#7cc6ff"/></g>`,
    space: `<rect width="200" height="230" fill="#24205a"/><g fill="#fff"><circle cx="20" cy="30" r="2"/><circle cx="170" cy="20" r="2.5"/><circle cx="150" cy="80" r="1.5"/><circle cx="30" cy="120" r="1.8"/><circle cx="180" cy="150" r="2"/></g><circle cx="168" cy="50" r="14" fill="#ffd166"/>`,
    sea: `<rect width="200" height="230" fill="#bfe9ff"/><path d="M0 190 Q25 175 50 190 T100 190 T150 190 T200 190 V230 H0Z" fill="#5fb8f0"/><text x="16" y="60" font-size="20">🐠</text><text x="160" y="110" font-size="18">🫧</text>`
  };

  function svg(id, equip = {}, opts = {}) {
    const items = HF.ITEMS;
    const it = (slot) => { const x = items.find((i) => i.id === equip[slot]); return x; };
    const hat = it('hat'), facei = it('face'), hand = it('hand'), back = it('back'), bg = it('bg');
    const hatY = id === 'unicorn' ? 30 : id === 'bunny' ? 44 : id === 'robot' ? 40 : 48;
    return `<svg viewBox="0 0 200 230" class="buddy-svg buddy-${id}" xmlns="http://www.w3.org/2000/svg">
      ${bg ? BG[bg.id] || '' : opts.bg === false ? '' : ''}
      <ellipse cx="100" cy="222" rx="56" ry="7" fill="rgba(0,0,0,.08)"/>
      <g class="b-all">
        ${back ? '<path d="M60 150 Q40 210 70 220 L130 220 Q160 210 140 150Z" fill="#ff5a5f"/>' : ''}
        ${(DRAW[id] || DRAW.dino)()}
        ${facei ? `<text x="100" y="106" text-anchor="middle" font-size="46">${facei.emoji}</text>` : ''}
        ${hat ? `<text x="100" y="${hatY}" text-anchor="middle" font-size="50">${hat.hat || hat.emoji}</text>` : ''}
        ${hand ? `<text x="160" y="188" text-anchor="middle" font-size="40" class="b-hand">${hand.emoji}</text>` : ''}
      </g>
    </svg>`;
  }

  class Buddy {
    constructor(el, id, equip) { this.el = el; this.set(id, equip); }
    set(id, equip) {
      this.id = id || 'dino'; this.equip = equip || {};
      this.el.innerHTML = svg(this.id, this.equip);
      this.root = this.el.querySelector('svg');
      clearInterval(this._b);
      this._b = setInterval(() => { if (!this.root) return; this.root.classList.add('blink'); setTimeout(() => this.root && this.root.classList.remove('blink'), 150); }, 3200 + Math.random() * 1500);
    }
    cheer() { if (!this.root) return; this.root.classList.remove('cheer'); void this.root.getBoundingClientRect(); this.root.classList.add('cheer'); setTimeout(() => this.root && this.root.classList.remove('cheer'), 1500); }
    sad() { if (!this.root) return; this.root.classList.add('sad'); setTimeout(() => this.root && this.root.classList.remove('sad'), 1200); }
  }

  window.HFBuddy = { Buddy, svg };
})();
