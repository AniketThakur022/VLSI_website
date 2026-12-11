/**
 * Decorative effects:
 *  - Hero: isometric (CSS 3D) chip package on a PCB with fan-out traces and running signal
 *    pulses, plus an exploded stack of layout layers (DIFF / POLY / M1 / M2 / M3) above the die.
 *  - Waveform band: a scrolling digital timing diagram (clk / valid / ready / data / irq).
 *  - Marquee: duplicates items for a seamless loop.
 *  - Roadmap: scroll-driven progress line.
 */
(function () {
  'use strict';

  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function r1(n) { return Math.round(n * 10) / 10; }

  /* ================================================================ Hero chip */
  function buildChipScene(scene) {
    var C = 260;                // board centre (board is 520 × 520)
    var P0 = 160;               // package edge on the board (package spans 160-360)
    var N = 12, PITCH = 13;     // pins per side
    var SPREAD = 8;             // fan-out spread per pin
    var traces = [], pins = [], vias = [], i, k;

    // Rotate a point (defined for the TOP side) around the board centre by k × 90°.
    function rot(p, q) {
      var dx = p[0] - C, dy = p[1] - C;
      for (var n = 0; n < q; n++) { var t = dx; dx = -dy; dy = t; }
      return [r1(C + dx), r1(C + dy)];
    }

    for (k = 0; k < 4; k++) {
      for (i = 0; i < N; i++) {
        var c = i - (N - 1) / 2;
        var x = C + c * PITCH;
        var lift = 10 + Math.abs(c) * 1.4;
        var lat = c * SPREAD;
        var yEnd = rand(22, 98);
        var a = [x, P0 - 12];
        var b = [x, P0 - 12 - lift];
        var d = [x + lat, P0 - 12 - lift - Math.abs(lat)];
        var e = [x + lat, Math.min(d[1] - 8, yEnd)];
        var pts = [a, b, d, e].map(function (p) { return rot(p, k); });
        traces.push(pts);
        vias.push(pts[3]);
        // pad: rectangle on the board under the package edge
        var pad = [rot([x - 2.6, P0 - 13], k), rot([x + 2.6, P0 + 2], k)];
        pins.push(pad);
      }
    }

    function pathD(pts) {
      return 'M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L');
    }
    function pathLen(pts) {
      var L = 0;
      for (var j = 1; j < pts.length; j++) L += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
      return Math.round(L);
    }

    var svg = [];
    svg.push('<svg class="pcb-svg" viewBox="0 0 520 520" aria-hidden="true" focusable="false">');
    svg.push('<defs><pattern id="pcb-dots" width="13" height="13" patternUnits="userSpaceOnUse">' +
      '<circle cx="1.5" cy="1.5" r="1" fill="rgba(140,170,255,0.2)"/></pattern></defs>');
    svg.push('<rect class="pcb-grid" x="0" y="0" width="520" height="520"/>');

    // decorative outer ring traces
    svg.push('<path class="pcb-trace pcb-trace--alt" d="M70 140 L70 70 L140 70 M380 70 L450 70 L450 140 M450 380 L450 450 L380 450 M140 450 L70 450 L70 380"/>');

    for (i = 0; i < traces.length; i++) {
      svg.push('<path class="pcb-trace' + (i % 7 === 3 ? ' pcb-trace--alt' : '') + '" d="' + pathD(traces[i]) + '"/>');
    }
    // signal pulses on a subset of traces
    var colors = ['#22d3ee', '#22d3ee', '#38bdf8', '#a78bfa', '#fbbf24', '#5eead4'];
    var order = traces.map(function (_, j) { return j; }).sort(function () { return Math.random() - 0.5; });
    var pulseCount = reduceMotion ? 10 : 18;
    for (i = 0; i < pulseCount; i++) {
      var t = traces[order[i]], len = pathLen(t), dur = rand(1.6, 3.4);
      var style = '--len:' + len + ';--dash:18;--pgap:' + (len + 60) + ';--dur:' + dur.toFixed(2) + 's;--delay:' +
        (-rand(0, dur)).toFixed(2) + 's;--c:' + pick(colors);
      var rev = Math.random() < 0.45 ? ' is-reverse' : '';
      svg.push('<path class="pcb-pulse pcb-pulse--glow' + rev + '" style="' + style + '" d="' + pathD(t) + '"/>');
      svg.push('<path class="pcb-pulse' + rev + '" style="' + style + '" d="' + pathD(t) + '"/>');
    }
    for (i = 0; i < pins.length; i++) {
      var p0 = pins[i][0], p1 = pins[i][1];
      svg.push('<rect class="pcb-pin" x="' + Math.min(p0[0], p1[0]) + '" y="' + Math.min(p0[1], p1[1]) +
        '" width="' + r1(Math.abs(p1[0] - p0[0])) + '" height="' + r1(Math.abs(p1[1] - p0[1])) + '" rx="1"/>');
    }
    for (i = 0; i < vias.length; i++) {
      svg.push('<circle class="pcb-via" cx="' + vias[i][0] + '" cy="' + vias[i][1] + '" r="3.6"/>');
    }
    // SMD decoupling capacitors near the package corners
    [[408, 112, 0], [112, 408, 0], [408, 408, 1], [112, 112, 1]].forEach(function (s) {
      var gx = s[0], gy = s[1], vert = s[2];
      var w = vert ? 8 : 18, h = vert ? 18 : 8;
      svg.push('<g transform="translate(' + (gx - w / 2) + ' ' + (gy - h / 2) + ')">' +
        '<rect class="pcb-smd-body" width="' + w + '" height="' + h + '" rx="1.5"/>' +
        (vert
          ? '<rect class="pcb-smd-cap" width="8" height="4.5" rx="1"/><rect class="pcb-smd-cap" y="13.5" width="8" height="4.5" rx="1"/>'
          : '<rect class="pcb-smd-cap" width="4.5" height="8" rx="1"/><rect class="pcb-smd-cap" x="13.5" width="4.5" height="8" rx="1"/>') +
        '</g>');
    });
    [[46, 46], [474, 46], [46, 474], [474, 474]].forEach(function (h) {
      svg.push('<circle class="pcb-hole" cx="' + h[0] + '" cy="' + h[1] + '" r="9"/>');
    });
    svg.push('</svg>');

    // die activity cells
    var cells = '';
    for (i = 0; i < 64; i++) {
      cells += '<i' + (Math.random() < 0.22 ? ' class="v"' : '') + ' style="--d:' + (-rand(0, 6)).toFixed(2) +
        's;--t:' + rand(2.4, 5.2).toFixed(2) + 's"></i>';
    }

    var slabs = '';
    for (i = 0; i <= 18; i += 3) slabs += '<div class="pkg-slab" style="--z:' + i + '"></div>';

    var layers = [
      { cls: 'diff', label: 'DIFF', svg: '<rect x="10" y="12" width="90" height="28" rx="2" fill="currentColor" fill-opacity=".28" stroke="currentColor" stroke-opacity=".8"/><rect x="10" y="70" width="90" height="28" rx="2" fill="currentColor" fill-opacity=".28" stroke="currentColor" stroke-opacity=".8"/><rect x="48" y="46" width="14" height="18" rx="1.5" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-opacity=".6"/>' },
      { cls: 'poly', label: 'POLY', svg: '<path d="M20 6V104M33 6V104M46 6V104M64 6V104M77 6V104M90 6V104" stroke="currentColor" stroke-width="3" stroke-opacity=".85"/><path d="M33 55H64" stroke="currentColor" stroke-width="3" stroke-opacity=".6"/>' },
      { cls: 'm1', label: 'M1', svg: '<path d="M4 8H106M4 102H106" stroke="currentColor" stroke-width="6" stroke-opacity=".8"/><path d="M14 30H60M50 46H96M14 64H72M38 80H96" stroke="currentColor" stroke-width="3.5" stroke-opacity=".85"/>' },
      { cls: 'm2', label: 'M2', svg: '<path d="M16 4V60M30 30V106M48 4V78M66 20V106M84 4V66M98 40V106" stroke="currentColor" stroke-width="3.5" stroke-opacity=".85"/>' },
      { cls: 'm3', label: 'M3', svg: '<path d="M2 22H108M2 55H108M2 88H108" stroke="currentColor" stroke-width="8" stroke-opacity=".7"/><g fill="currentColor"><rect x="27" y="51" width="7" height="7"/><rect x="62" y="18" width="7" height="7"/><rect x="80" y="84" width="7" height="7"/></g>' }
    ];
    var layerHtml = layers.map(function (l, j) {
      return '<div class="layer layer--' + l.cls + '" style="--i:' + j + '">' +
        '<svg viewBox="0 0 110 110" fill="none" aria-hidden="true" focusable="false" style="color:var(--lc)">' + l.svg + '</svg>' +
        '<span class="layer-scan" style="--sd:' + (j * 0.6).toFixed(1) + 's"></span>' +
        '<span class="layer-label">' + l.label + '</span></div>';
    }).join('');
    var pillars = [[10, 10], [120, 10], [10, 120], [120, 120]].map(function (p) {
      return '<span class="pillar" style="left:' + p[0] + 'px;top:' + p[1] + 'px"></span>';
    }).join('');

    scene.innerHTML =
      '<div class="chip-glow"></div>' +
      '<div class="chip-stage"><div class="chip-float"><div class="chip-iso">' +
        '<div class="pcb">' + svg.join('') + '</div>' +
        '<div class="pkg"><div class="pkg-shadow"></div>' + slabs +
          '<div class="pkg-top"><span class="pkg-dot"></span><div class="die"><div class="die-cells">' + cells + '</div></div>' +
          '<span class="pkg-mark">SV&middot;01</span></div>' +
        '</div>' +
        '<div class="stack">' + layerHtml + pillars + '</div>' +
      '</div></div></div>';

    var stage = scene.querySelector('.chip-stage');
    var iso = scene.querySelector('.chip-iso');

    function fit() {
      var w = scene.clientWidth || 600;
      scene.style.setProperty('--s', Math.max(0.45, Math.min(1.05, w / 600)).toFixed(3));
    }
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(scene);
    else window.addEventListener('resize', fit);

    // Gentle tilt towards the pointer (desktop only)
    var hero = scene.closest('.hero') || scene;
    if (!reduceMotion && window.matchMedia && window.matchMedia('(hover: hover)').matches) {
      var raf = 0, nx = 0, ny = 0;
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        ny = ((e.clientY - r.top) / r.height) * 2 - 1;
        if (!raf) raf = requestAnimationFrame(function () {
          raf = 0;
          iso.style.setProperty('--rx', (58 - ny * 5).toFixed(2) + 'deg');
          iso.style.setProperty('--rz', (-45 + nx * 9).toFixed(2) + 'deg');
        });
      });
      hero.addEventListener('pointerleave', function () {
        iso.style.removeProperty('--rx');
        iso.style.removeProperty('--rz');
      });
    }
    void stage;
    requestAnimationFrame(function () { scene.classList.add('is-ready'); });
  }

  /* ================================================================ Waveform */
  function prng(seed) {
    return function () {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function buildWaveform(el) {
    var CW = 34, N = 40, COPIES = 3, ROW = 30, TOP = 9, AMP = 8;
    var total = N * COPIES, width = total * CW, height = TOP * 2 + ROW * 5;
    var rnd = prng(20261202);
    var valid = [], ready = [], irq = [], data = [], i;
    var v = 0;
    for (i = 0; i < N; i++) {
      if (rnd() < (v ? 0.25 : 0.45)) v = 1 - v;
      valid.push(v);
      ready.push(rnd() < 0.78 ? 1 : 0);
      irq.push(0);
    }
    irq[13] = 1; irq[31] = 1; irq[32] = 1;
    var cur = Math.floor(rnd() * 256);
    for (i = 0; i < N; i++) {
      data.push(cur);
      if (valid[i] && ready[i]) cur = Math.floor(rnd() * 256);
    }
    data[N - 1] = data[0]; // keep the loop seamless

    function mid(row) { return TOP + ROW * row + ROW / 2; }
    function bitPath(row, bits) {
      var m = mid(row), d = '', prev = null;
      for (var c = 0; c < total; c++) {
        var b = bits[c % N], x = c * CW, y = b ? m - AMP : m + AMP;
        if (prev === null) d += 'M0 ' + y;
        else if (b !== prev) d += ' L' + x + ' ' + (prev ? m - AMP : m + AMP) + ' L' + (x + 2) + ' ' + y;
        prev = b;
      }
      d += ' L' + width + ' ' + (prev ? m - AMP : m + AMP);
      return d;
    }
    function clkPath(row) {
      var m = mid(row), d = 'M0 ' + (m + AMP);
      for (var c = 0; c < total; c++) {
        var x = c * CW;
        d += ' L' + x + ' ' + (m + AMP) + ' L' + (x + 1.5) + ' ' + (m - AMP) +
          ' L' + (x + CW / 2) + ' ' + (m - AMP) + ' L' + (x + CW / 2 + 1.5) + ' ' + (m + AMP);
      }
      return d + ' L' + width + ' ' + (m + AMP);
    }
    function busShapes(row) {
      var m = mid(row), out = [], start = 0;
      for (var c = 1; c <= total; c++) {
        if (c === total || data[c % N] !== data[(c - 1) % N]) {
          var x0 = start * CW, x1 = c * CW, val = data[start % N];
          out.push('<path class="wf-bus wf-line" d="M' + x0 + ' ' + m + ' L' + (x0 + 4) + ' ' + (m - AMP) + ' L' + (x1 - 4) + ' ' + (m - AMP) +
            ' L' + x1 + ' ' + m + ' L' + (x1 - 4) + ' ' + (m + AMP) + ' L' + (x0 + 4) + ' ' + (m + AMP) + ' Z"/>');
          out.push('<text class="wf-text" x="' + ((x0 + x1) / 2) + '" y="' + (m + 3.5) + '" text-anchor="middle">' +
            ('0' + val.toString(16).toUpperCase()).slice(-2) + '</text>');
          start = c;
        }
      }
      return out.join('');
    }

    var grid = '';
    for (i = 0; i <= total; i++) grid += 'M' + (i * CW) + ' 0V' + height;

    var svg = '<svg width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '" aria-hidden="true" focusable="false">' +
      '<path class="wf-grid" d="' + grid + '"/>' +
      '<path class="wf-clk wf-line" d="' + clkPath(0) + '"/>' +
      '<path class="wf-sig wf-line" d="' + bitPath(1, valid) + '"/>' +
      '<path class="wf-sig2 wf-line" d="' + bitPath(2, ready) + '"/>' +
      busShapes(3) +
      '<path class="wf-sig wf-line" style="stroke:#f472b6" d="' + bitPath(4, irq) + '"/>' +
      '</svg>';

    el.innerHTML =
      '<div class="waveform-scroll" style="--wave-shift:-' + (N * CW) + 'px">' + svg + '</div>' +
      '<div class="waveform-labels"><span>clk</span><span>valid</span><span>ready</span><span>data[7:0]</span><span>irq</span></div>' +
      '<div class="waveform-cursor"><span>T1</span></div>';
    el.style.height = height + 'px';
    var scroll = el.querySelector('.waveform-scroll');
    scroll.style.setProperty('--wave-dur', (N * CW / 38).toFixed(1) + 's');
  }

  /* ================================================================ Marquee */
  function setupMarquee(m) {
    var track = m.querySelector('.marquee-track');
    if (!track || track.dataset.cloned) return;
    var items = Array.prototype.slice.call(track.children);
    items.forEach(function (it) {
      var clone = it.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
    track.dataset.cloned = '1';
    var w = track.scrollWidth / 2;
    track.style.setProperty('--marquee-dur', Math.max(25, w / 45).toFixed(1) + 's');
  }

  /* ================================================================ Roadmap progress */
  function setupRoadmap(rm) {
    var steps = Array.prototype.slice.call(rm.querySelectorAll('.roadmap-step'));
    var ticking = false;
    function update() {
      ticking = false;
      var r = rm.getBoundingClientRect(), vh = window.innerHeight;
      var focus = vh * 0.62;
      var p = (focus - r.top) / Math.max(1, r.height);
      p = Math.max(0, Math.min(1, p));
      rm.style.setProperty('--progress', p.toFixed(4));
      steps.forEach(function (s) {
        var node = s.querySelector('.roadmap-node');
        var nr = node.getBoundingClientRect();
        s.classList.toggle('is-active', nr.top + nr.height / 2 < focus);
      });
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ================================================================ init */
  function init() {
    var scene = document.querySelector('[data-chip-scene]');
    if (scene) buildChipScene(scene);
    Array.prototype.forEach.call(document.querySelectorAll('[data-waveform]'), buildWaveform);
    Array.prototype.forEach.call(document.querySelectorAll('[data-marquee]'), setupMarquee);
    Array.prototype.forEach.call(document.querySelectorAll('[data-roadmap]'), setupRoadmap);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
