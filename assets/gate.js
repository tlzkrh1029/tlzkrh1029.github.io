/* KLYP gate: the main page in front of the hall (styles in assets/gate.css).
 *
 * The page opens on the gate: the KLYP Partners logo on a dark wall. Pressing
 * the logo opens a field; typing WORKS (or 재간, the same keys on a Korean
 * keyboard) lets the visitor into the hall. Every successful entry plays the
 * next of six entrances, 03 → 22 → 18 → 19 → 27 → 28 and round again; this
 * browser remembers which comes next (localStorage "klyp-entry"), and a first
 * visit starts at 03. In the hall the logo at the top left does nothing; the
 * lock at the top right is the only way back to the gate (scene 16).
 *
 * The inline script in <head> puts the gate up before the first paint, so the
 * hall never flashes. Without JavaScript the gate never appears and the hall
 * is open. With reduced motion the gate and the hall simply swap.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var gate = document.getElementById('gate');
  if (!gate) return;
  var hall = document.getElementById('hall');
  var wall = document.getElementById('wall');
  var wallFx = document.getElementById('wall-fx');
  var logo = document.getElementById('gate-logo');
  var field = document.getElementById('gate-field');
  var input = document.getElementById('gate-code');
  var lockBtn = document.getElementById('to-gate');
  var markY = gate.querySelector('.mark-y');
  var slots = Array.prototype.slice.call(gate.querySelectorAll('.slots .s'));
  var chars = slots.map(function (s) { return s.querySelector('.ch'); });
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var CODE = 'WORKS';
  var SEQ = [3, 22, 18, 19, 27, 28];                      // the entrances, in order
  var DUR = { 3: 4300, 22: 3800, 18: 2800, 19: 3200, 27: 2900, 28: 4200 };
  var BACK = 3200;                                         // scene 16, back to the gate
  var STORE = 'klyp-entry';
  var LOGO_W = 417.6;                                      // logo width the dust was drawn for
  // Dust for scene 16: left %, top % (inside the logo), the drift it gathers from
  // (px at LOGO_W), delay (s), size (px), gold.
  var DUST = [
    [86.04,20.73,113.1,-169.8,0.24,2.4,0], [65.43,33.12,64.7,-248,0.04,2.1,0], [20.76,9.83,-79.3,-262,0.11,3,1], [92.98,4.49,128.1,-188.4,0.33,4.6,0], [23.05,68.16,-54.8,-187.4,0.46,3,1], [8.66,3.85,-145,-290.4,0.04,2,1],
    [35.43,65.6,-41.6,-178.3,0.15,4,0], [68,35.68,-2.9,-209.6,0.04,2.7,0], [64.57,64.53,67.7,-99.1,0.07,2.8,0], [34.22,69.87,-64.2,-59.6,0.35,3.4,0], [95.99,30.34,210.9,-266.3,0.22,4,0], [37.22,34.4,-50.1,-158.6,0.47,4.3,0],
    [33.64,55.98,-50.9,-125.9,0.18,2.9,0], [15.82,43.8,-117.8,-180.2,0.4,3.3,1], [9.74,1.71,-124.2,-153.3,0.38,4.3,1], [7.66,51.28,-148.9,-161.6,0.27,3.4,1], [17.25,14.53,-97.6,-263.4,0.03,3.3,1], [8.73,50.85,-181,-75.3,0.37,4.3,1],
    [71.37,19.23,53.9,-125.7,0.37,3.6,0], [19.18,45.73,-98,-218.2,0.26,3.9,1], [17.04,43.16,-98.2,-261.9,0.34,3.2,1], [61.63,23.08,57.6,-233.9,0.46,2.9,0], [86.83,33.12,139.8,-251,0.4,4.1,0], [88.19,70.09,183.9,-164,0.26,3.8,0],
    [84.54,10.9,101.3,-191,0.07,3.9,0], [6.16,15.81,-172,-134.6,0.1,3,1], [37.8,0.85,29.7,-130.8,0.15,2.1,0], [89.41,35.9,147.2,-112.8,0.03,3.1,0], [85.4,69.44,147.1,-43.9,0.05,2.3,0], [35.58,1.5,-61.1,-261.7,0.3,2.4,0],
    [88.12,40.17,48.8,-106.3,0.38,2.7,0], [86.04,52.78,135.2,-152.6,0.13,4.3,0], [84.18,14.74,98.2,-211.8,0.48,3.2,0], [56.55,19.87,-40.7,-285.7,0.4,2.9,0], [6.94,11.32,-112.4,-161.3,0.5,3.6,1], [33.43,52.35,-93.1,-151.7,0.19,4,0],
    [90.26,67.09,134.6,-70.9,0.08,2.7,0], [13.46,39.53,-33.1,-175.8,0.32,4.6,1], [66,36.11,38.3,-106.8,0.39,1.8,0], [20.54,64.53,-54,-207,0.04,2.6,1], [5.08,1.92,-184.6,-213.7,0.23,4.5,1], [69.58,99.57,97.2,-61.2,0.39,3,0],
    [3.08,65.38,-210.2,-206.8,0.1,3.3,1], [93.2,8.12,73.4,-276.7,0.16,2.7,0], [2.08,68.16,-107.3,-131.7,0.36,2.8,1], [60.99,79.49,-14.6,-103.5,0.23,4.5,0], [85.11,50,132.9,-62.5,0.19,3.8,0], [64.57,50.43,37.9,-151.1,0.01,4.6,0],
    [75.38,3.21,46,-239.4,0.15,2.9,0], [16.54,54.27,-113.9,-122.3,0.2,3.7,1], [64.78,54.49,-4.8,-200.9,0.16,4.4,0], [35.36,35.68,-13,-143.5,0.41,2.1,0], [36.72,21.58,-73.7,-229.6,0.35,2.3,0], [9.38,30.13,-57.2,-202.4,0.05,2.4,1],
    [66,51.5,-14.5,-139.6,0.04,4.4,0], [46.17,78.21,-8,-155.6,0.38,4.1,0], [4.58,30.34,-128,-166,0.01,2.9,1], [89.05,4.49,175,-272.5,0.33,3.5,0], [82.68,1.92,33.2,-186.1,0.33,2.1,0], [93.92,14.74,104.6,-260,0.41,3.5,0],
    [6.87,68.8,-50.7,-218,0.27,2.8,1], [16.89,48.72,-129.1,-204.2,0.49,3.2,1], [54.04,8.33,52.5,-149.4,0.47,3.6,0], [69.65,27.99,-10.8,-135.3,0.29,3.8,0], [5.3,19.44,-49.5,-168.9,0.23,2.1,1], [33.14,29.7,-103.5,-265.2,0.27,3.4,0],
    [50.68,58.97,-26.4,-231.1,0.5,4.1,0], [32.78,9.4,-93.5,-273.6,0.14,4.3,0], [56.84,14.1,23.1,-269.2,0.09,3.3,0], [50.25,50.64,-55.7,-95.2,0.49,4.4,0], [57.19,9.4,-2.1,-243,0.37,2.9,0], [73.94,8.97,103.1,-112.5,0.1,3.1,0],
    [5.44,48.08,-97.7,-176.2,0.09,3.3,1], [4.15,23.72,-89.4,-158,0.32,1.9,1], [9.38,46.79,-162.1,-255.7,0.3,3.1,1], [20.54,51.28,-56.5,-196.3,0.38,3.9,1], [21.76,56.41,-13.3,-220,0.43,2.9,1], [82.32,69.87,87.7,-217.2,0.26,3.3,0],
    [75.38,92.09,111.1,-73.6,0.03,3.8,0], [82.03,27.99,136.8,-205.9,0.38,2.7,0], [20.69,59.4,-133.3,-73.6,0.22,3.2,1], [83.97,54.27,27.5,-193.9,0.26,2.5,0], [73.73,0.43,40,-166.7,0.03,4.4,0], [4.01,58.76,-142.6,-222.8,0.21,4.1,1],
    [6.44,56.41,-59.4,-165.7,0.45,2.1,1], [82.46,13.25,58.2,-211.6,0.48,1.8,0], [71.94,10.04,21.7,-172.9,0.03,4.3,0], [59.2,29.27,17.4,-156.2,0.29,1.9,0], [36.08,51.71,24.7,-119.5,0.25,4.4,0], [72.23,13.89,75.7,-144.6,0.15,4.4,0],
    [90.55,3.21,101.1,-283.7,0.18,3.1,0], [38.08,14.1,22.4,-302.2,0.1,3.6,0], [3.29,3.85,-47,-125.4,0.05,3.8,1], [33.29,1.28,10.8,-292.4,0.36,2.2,0], [15.32,54.49,-51.2,-143.6,0.04,2.4,1], [85.33,13.25,103.5,-143.4,0.09,2.5,0],
    [36.72,78.42,-4,-100.4,0.33,4.3,0], [63.99,2.35,6.4,-177.4,0.46,3.7,0], [60.56,90.17,39.5,-29.8,0.49,3,0], [29.92,94.44,-49.6,-15.7,0.3,2.6,0], [93.56,23.72,127.9,-109,0.14,3.9,0], [79.53,66.88,35.3,-149.4,0.09,4.3,0],
    [85.97,93.59,72.6,-100,0.38,2.9,0], [35.08,14.32,-51.6,-138.8,0.28,3.6,0], [12.88,28.21,-67.1,-242.8,0.26,3.2,1], [61.78,59.4,60.9,-152.8,0.48,2.3,0], [58.98,68.59,-11.8,-159.3,0.12,3,0], [50.32,54.91,35.4,-212.3,0.12,3.2,0],
    [80.82,67.09,72.6,-139.3,0.02,3.5,0], [98.64,10.26,156.1,-282.3,0.09,2.2,0], [84.97,6.62,56.7,-199,0.22,2.5,0], [14.17,35.68,-165.8,-258.6,0.28,3.3,1], [62.49,56.2,8.3,-81.8,0.16,1.9,0], [54.69,1.28,25,-223.6,0.13,3.4,0],
    [75.09,86.54,83.1,-50.5,0.13,2.2,0], [83.46,65.38,139.5,-198.9,0.03,2.9,0], [85.68,37.18,49.1,-269.5,0.02,3.2,0], [37.8,30.56,20.2,-112.2,0.23,3.9,0], [23.41,89.1,-75.8,-191.1,0.07,2.9,1], [59.41,14.53,11.6,-117.9,0.02,4.6,0],
    [91.41,5.34,157.6,-159.6,0.13,3.3,0], [97.64,32.69,94.6,-267.3,0.18,2.7,0], [83.46,19.87,132.5,-104.1,0.2,3.6,0], [17.47,83.33,-74.7,-158.9,0.43,3.5,1], [34.72,27.99,-56,-165,0.42,2.9,0], [65,43.8,13.3,-136.9,0.09,3.3,0],
    [73.94,5.34,10.6,-156.5,0.23,2.7,0], [14.39,28.21,-29.6,-222,0.43,2.4,1], [36.72,30.13,-82.7,-222.1,0.18,2.6,0], [83.25,92.52,16.3,-61.4,0.2,4.4,0], [94.49,8.33,107.1,-182.2,0.08,4.4,0], [6.59,42.09,-68.8,-214.2,0.45,1.9,1],
    [57.12,5.77,2.1,-129.7,0.44,2.7,0], [58.27,5.34,28.3,-124.6,0.2,2.5,0], [32.78,46.79,-70.8,-182.9,0.02,2.7,0], [35.72,4.91,-29.7,-141.3,0.35,2.5,0], [7.59,38.89,-109.5,-102.8,0.1,2.6,1], [66.71,65.6,39.2,-118.6,0.43,2.4,0],
    [38.37,69.87,-44,-79.3,0.02,1.9,0], [61.49,39.74,40.8,-234.1,0.49,2.6,0], [77.81,89.1,132.1,-56.3,0.34,3.7,0], [39.8,66.67,8.4,-86.9,0.32,2.1,0], [92.77,30.34,92.1,-95.6,0.19,2.7,0], [35.08,20.73,-65.1,-126.8,0.2,3.1,0],
    [36.44,54.91,-6.4,-102.1,0.05,2.8,0], [95.71,21.37,69.8,-210.9,0.35,3.3,0], [5.73,68.59,-190.1,-116,0.18,2,1], [62.28,2.78,-23.9,-215.8,0.29,3.1,0], [14.96,24.15,-108.5,-95.7,0.17,4.3,1], [99.14,17.52,105.7,-232.6,0.09,3.1,0]
  ];

  var ph = 'rest';
  var val = '';
  var busy = false;
  var timers = [];
  var vi = readIndex();

  function readIndex() {
    var i = 0;
    try { i = parseInt(localStorage.getItem(STORE), 10) || 0; } catch (e) { /* storage unavailable */ }
    return i >= 0 && i < SEQ.length ? i : 0;
  }
  function saveIndex(i) {
    try { localStorage.setItem(STORE, String(i)); } catch (e) { /* storage unavailable */ }
  }
  function tag(n) { return 'gv' + (n < 10 ? '0' : '') + n; }
  function later(fn, ms) { timers.push(window.setTimeout(fn, ms)); }

  /* ---- phases: rest, open, wrong, pass, hall, back ---- */
  function show(next) {
    ph = next;
    var cls = root.classList;
    ['g-rest', 'g-open', 'g-wrong', 'g-pass', 'g-back'].forEach(function (c) { cls.remove(c); });
    SEQ.forEach(function (n) { cls.remove(tag(n)); });
    var inHall = next === 'hall';
    cls.toggle('gate-open', !inHall);
    if (!inHall) cls.add('g-' + next);
    if (!inHall && next !== 'back') cls.add(tag(SEQ[vi]));
    hall.inert = !inHall;
    if (inHall) hall.removeAttribute('aria-hidden'); else hall.setAttribute('aria-hidden', 'true');
    gate.setAttribute('aria-hidden', inHall ? 'true' : 'false');
    logo.setAttribute('aria-expanded', next === 'open' || next === 'wrong' ? 'true' : 'false');
  }

  /* ---- the field ---- */
  // Letters as typed on a QWERTY keyboard, so a Korean keyboard's 재간 reads as WORKS.
  var LEAD = 'rRseEfaqQtTdwWczxvg';
  var VOWEL = ['k', 'o', 'i', 'O', 'j', 'p', 'u', 'P', 'h', 'hk', 'ho', 'hl', 'y', 'n', 'nj', 'np', 'nl', 'b', 'm', 'ml', 'l'];
  var TAIL = ['', 'r', 'R', 'rt', 's', 'sw', 'sg', 'e', 'f', 'fr', 'fa', 'fq', 'ft', 'fx', 'fv', 'fg', 'a', 'q', 'qt', 't', 'T', 'd', 'w', 'c', 'z', 'x', 'v', 'g'];
  var JAMO = { 'ㄱ': 'r', 'ㄲ': 'R', 'ㄳ': 'rt', 'ㄴ': 's', 'ㄵ': 'sw', 'ㄶ': 'sg', 'ㄷ': 'e', 'ㄸ': 'E', 'ㄹ': 'f', 'ㄺ': 'fr', 'ㄻ': 'fa',
    'ㄼ': 'fq', 'ㄽ': 'ft', 'ㄾ': 'fx', 'ㄿ': 'fv', 'ㅀ': 'fg', 'ㅁ': 'a', 'ㅂ': 'q', 'ㅃ': 'Q', 'ㅄ': 'qt', 'ㅅ': 't', 'ㅆ': 'T', 'ㅇ': 'd',
    'ㅈ': 'w', 'ㅉ': 'W', 'ㅊ': 'c', 'ㅋ': 'z', 'ㅌ': 'x', 'ㅍ': 'v', 'ㅎ': 'g', 'ㅏ': 'k', 'ㅐ': 'o', 'ㅑ': 'i', 'ㅒ': 'O', 'ㅓ': 'j',
    'ㅔ': 'p', 'ㅕ': 'u', 'ㅖ': 'P', 'ㅗ': 'h', 'ㅘ': 'hk', 'ㅙ': 'ho', 'ㅚ': 'hl', 'ㅛ': 'y', 'ㅜ': 'n', 'ㅝ': 'nj', 'ㅞ': 'np',
    'ㅟ': 'nl', 'ㅠ': 'b', 'ㅡ': 'm', 'ㅢ': 'ml', 'ㅣ': 'l' };
  function keys(s) {
    var out = '';
    for (var j = 0; j < s.length; j++) {
      var ch = s.charAt(j);
      var c = s.charCodeAt(j);
      if (c >= 0xAC00 && c <= 0xD7A3) {
        var i = c - 0xAC00;
        out += LEAD.charAt(Math.floor(i / 588)) + VOWEL[Math.floor((i % 588) / 28)] + TAIL[i % 28];
      } else if (JAMO[ch]) out += JAMO[ch];
      else out += ch;
    }
    return out.toUpperCase().replace(/[^A-Z]/g, '');
  }

  function paint() {
    for (var i = 0; i < slots.length; i++) {
      chars[i].textContent = val.charAt(i);
      slots[i].classList.toggle('on', i < val.length);
      slots[i].classList.toggle('cur', i === val.length);
    }
  }
  function clearField() { input.value = ''; val = ''; paint(); }

  function openField() {
    clearField();
    input.focus({ preventScroll: true });
    show('open');
  }
  function closeField() {
    clearField();
    input.blur();
    show('rest');
  }

  logo.addEventListener('click', function () {
    if (ph === 'rest') openField();
    else if (ph === 'open' && !busy) {
      if (keys(input.value)) input.focus({ preventScroll: true });
      else closeField();
    }
  });
  input.addEventListener('input', function () {
    if (ph !== 'open' || busy) return;
    val = keys(input.value).slice(0, CODE.length);
    paint();
    if (val.length === CODE.length) check();
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!busy) closeField();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (!busy && ph === 'open') check();
    }
  });
  function check() {
    if (keys(input.value).slice(0, CODE.length) === CODE) enter(); else wrong();
  }

  function wrong() {
    busy = true;
    later(function () { show('wrong'); }, 260);
    later(function () {
      clearField();
      busy = false;
      show('open');
      input.focus({ preventScroll: true });
    }, 900);
  }

  /* ---- measuring: where the logo, the field and the frames are ---- */
  function px(x) { return x.toFixed(2) + 'px'; }
  function measureGate() {
    var V = gate.getBoundingClientRect();
    var L = markY.getBoundingClientRect();
    var s = gate.style;
    s.setProperty('--cy', px(L.top - V.top + L.height / 2));
    s.setProperty('--lx0', px(L.left - V.left));
    s.setProperty('--ly0', px(L.top - V.top));
    s.setProperty('--lw', px(L.width));
    s.setProperty('--lh', px(L.height));
    s.setProperty('--dk', (L.width / LOGO_W).toFixed(4));
  }

  // The frames in the order the entrances light them: left to right on a wide
  // screen, top to bottom on a tall one. Lamps (03), points (22) and outlines
  // (28) are laid over the wall at each frame.
  function prepareWall() {
    var W = wall.getBoundingClientRect();
    var F = field.getBoundingClientRect();
    var fcx = F.left + F.width / 2;
    var fcy = F.top + F.height / 2;
    var tall = window.innerHeight > window.innerWidth;
    var frames = Array.prototype.slice.call(wall.querySelectorAll('.hang')).map(function (el) {
      var r = el.getBoundingClientRect();
      return { el: el, x: r.left - W.left, y: r.top - W.top, w: r.width, h: r.height };
    });
    frames.sort(function (a, b) { return tall ? (a.y + a.h / 2) - (b.y + b.h / 2) : (a.x + a.w / 2) - (b.x + b.w / 2); });
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'outl');
    svg.setAttribute('viewBox', '0 0 ' + W.width.toFixed(1) + ' ' + W.height.toFixed(1));
    svg.setAttribute('preserveAspectRatio', 'none');
    var bits = document.createDocumentFragment();
    frames.forEach(function (f, i) {
      f.el.style.setProperty('--i', i);
      var lp = document.createElement('span');
      lp.className = 'lp';
      lp.style.cssText = 'left:' + px(f.x - 0.18 * f.w) + ';top:' + px(f.y - 0.42 * f.h) + ';width:' + px(f.w * 1.36) +
        ';height:' + px(f.h * 1.2) + ';--i:' + i;
      var pt = document.createElement('span');
      var cx = f.x + f.w / 2;
      var cy = f.y + f.h / 2;
      pt.className = 'lpt';
      pt.style.cssText = 'left:' + px(cx) + ';top:' + px(cy) + ';--ox:' + px(fcx - W.left - cx) + ';--oy:' + px(fcy - W.top - cy) + ';--i:' + i;
      var rect = document.createElementNS(NS, 'rect');
      rect.setAttribute('class', 'ol');
      rect.setAttribute('x', f.x.toFixed(2));
      rect.setAttribute('y', f.y.toFixed(2));
      rect.setAttribute('width', f.w.toFixed(2));
      rect.setAttribute('height', f.h.toFixed(2));
      rect.setAttribute('pathLength', '100');
      rect.style.setProperty('--i', i);
      svg.appendChild(rect);
      bits.appendChild(lp);
      bits.appendChild(pt);
    });
    bits.appendChild(svg);
    wallFx.textContent = '';
    wallFx.appendChild(bits);
  }

  /* ---- in and out ---- */
  function enter() {
    busy = true;
    if (reduceMotion) { arrive(); return; }
    window.scrollTo(0, 0);
    measureGate();
    prepareWall();
    later(function () { input.blur(); show('pass'); }, 300);
    later(arrive, 450 + DUR[SEQ[vi]]);
  }

  function arrive() {
    input.blur();
    clearField();
    busy = false;
    vi = (vi + 1) % SEQ.length;
    saveIndex(vi);
    show('hall');
    wallFx.textContent = '';
    document.dispatchEvent(new CustomEvent('gate:entered'));
  }

  function leave() {
    if (ph !== 'hall') return;
    window.scrollTo(0, 0);
    root.classList.remove('gate-first');
    if (reduceMotion) { show('rest'); logo.focus({ preventScroll: true }); return; }
    show('back');
    measureGate();
    later(function () {
      show('rest');
      logo.focus({ preventScroll: true });
    }, BACK);
  }
  lockBtn.addEventListener('click', leave);

  /* ---- the dust for scene 16 ---- */
  (function () {
    var box = gate.querySelector('.dust');
    var bits = document.createDocumentFragment();
    DUST.forEach(function (d) {
      var i = document.createElement('i');
      if (d[6]) i.className = 'g';
      i.style.cssText = 'left:' + d[0] + '%;top:' + d[1] + '%;--dx:' + d[2] + 'px;--dy:' + d[3] + 'px;--d:' + d[4] + 's;--s:' + d[5] + 'px';
      bits.appendChild(i);
    });
    box.appendChild(bits);
  })();

  show(root.classList.contains('gate-open') ? 'rest' : 'hall');
})();
