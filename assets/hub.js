/* Works · the hall and the words it answers to.
 *
 * The page opens on the KLYP gate (assets/gate.js); once the visitor is in,
 * the hall is the wall of works and the wall texts below it. Typing a work's
 * word (RRG) or number (05) anywhere in the hall finds the work: on the wall
 * while the wall is in view, otherwise in the wall texts. The lock at the top
 * right of the wall is the only way back to the gate. An address such as
 * #rrg or #05 still opens on the gate; once inside, the hall finds that work,
 * and #texts goes to the wall texts.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var wall = document.getElementById('wall');
  var data = JSON.parse(document.getElementById('works-data').textContent);
  var works = data.works;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- words ---- */
  // A word is read without case, spaces, hyphens or underscores: 365_SMA, 365sma and
  // "365 sma" are the same answer.
  function plain(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function read(word) {
    var w = plain(word);
    var i;
    if (/^\d{1,2}$/.test(w)) {
      var n = parseInt(w, 10);
      for (i = 0; i < works.length; i++) if (works[i].no === n) return works[i];
    }
    for (i = 0; i < works.length; i++) {
      if (plain(works[i].code) === w || plain(works[i].id) === w) return works[i];
    }
    return null;
  }

  function gateOpen() { return root.classList.contains('gate-open'); }

  /* ---- finding a work ---- */
  var found = null;
  var foundTimer = 0;
  function locate(work) {
    var frame = document.getElementById('hang-' + work.id);
    var text = document.getElementById('text-' + work.id);
    var onWall = frame && wall.getBoundingClientRect().bottom > window.innerHeight * 0.5;
    var el = onWall ? frame : text;
    if (!el) return;
    if (!onWall) el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    if (found) found.classList.remove('is-found');
    window.clearTimeout(foundTimer);
    found = el;
    el.classList.add('is-found');
    foundTimer = window.setTimeout(function () { el.classList.remove('is-found'); found = null; }, 2600);
    var link = onWall ? el : el.querySelector('.open');
    if (link) link.focus({ preventScroll: true });
  }

  var buffer = '';
  var timer = 0;
  document.addEventListener('keydown', function (e) {
    if (gateOpen()) return;
    if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (!/^[a-z0-9_-]$/i.test(e.key)) return;
    buffer = (buffer + e.key.toUpperCase()).slice(-16);
    window.clearTimeout(timer);
    timer = window.setTimeout(function () {
      var work = read(buffer);
      buffer = '';
      if (work) locate(work);
    }, 650);
  });

  /* ---- addresses ---- */
  function followHash() {
    var h = location.hash.slice(1);
    if (!h) return;
    if (h.toLowerCase() === 'texts') {
      document.getElementById('texts').scrollIntoView({ behavior: 'auto', block: 'start' });
      return;
    }
    var work = read(h);
    if (work) window.setTimeout(function () { locate(work); }, 80);
  }
  window.addEventListener('hashchange', function () { if (!gateOpen()) followHash(); });
  document.addEventListener('gate:entered', followHash);
  if (!gateOpen()) followHash();
})();
