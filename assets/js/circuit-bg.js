/**
 * Animated VLSI circuit background (full-page <canvas id="circuit-bg">).
 *
 * - Procedurally places chip-like components on a routing grid: QFP packages, SRAM macros,
 *   logic gates (AND/NAND/OR/NOR/XOR/NOT), D flip-flops and MOSFETs.
 * - Routes Manhattan traces (45° chamfered corners) and parallel buses out of their pins.
 * - Animates glowing signal pulses along the traces; a pulse arriving at a component lights it
 *   up and propagates out through another pin, so signals visibly flow through the "circuit".
 * - A far layer adds a dim floorplan (partition outlines + standard-cell rows) for depth,
 *   with slight scroll parallax. Traces brighten around the mouse cursor.
 *
 * Performance: static layers are pre-rendered once per resize; each frame only composites them
 * and draws the pulses. Pauses when the tab is hidden; draws a single still frame when the
 * user prefers reduced motion.
 */
(function () {
  'use strict';

  var canvas = document.getElementById('circuit-bg');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduceMotion = !!(reduceQuery && reduceQuery.matches);

  var CELL = 26;          // routing pitch (CSS px)
  var PAR = 240;          // extra layer height used for scroll parallax
  var TAU = Math.PI * 2;
  var MONO = '600 9px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  // [position across the width, amount of circuit removed]
  var FADE = [[0, 0], [0.05, 0], [0.22, 0.55], [0.78, 0.55], [0.95, 0], [1, 0]];

  // Palettes for the two site themes (html[data-theme="dark" | "light"]).
  var THEMES = {
    dark: {
      col: {
        grid: 'rgba(130, 160, 255, 0.075)',
        block: 'rgba(120, 150, 255, 0.075)',
        blockLabel: 'rgba(150, 175, 230, 0.2)',
        cellRow: 'rgba(110, 140, 255, 0.05)',
        trace: 'rgba(96, 156, 255, 0.17)',
        traceAlt: 'rgba(160, 125, 255, 0.15)',
        via: 'rgba(125, 205, 255, 0.38)',
        viaFill: '#060d22',
        comp: 'rgba(135, 175, 255, 0.27)',
        compFill: 'rgba(9, 18, 42, 0.92)',
        pin: 'rgba(245, 201, 107, 0.36)',
        label: 'rgba(160, 185, 235, 0.32)'
      },
      pulse: [[34, 211, 238], [34, 211, 238], [56, 189, 248], [167, 139, 250], [245, 201, 107], [52, 211, 153]],
      bg: ['#040a1a', '#050b1c'],
      blobs: ['rgba(37, 99, 235, 0.17)', 'rgba(124, 58, 237, 0.13)', 'rgba(8, 145, 178, 0.11)'],
      glow: 'lighter',        // additive light on a dark board
      spot: 'rgba(34, 211, 238, 0.05)',
      spriteCore: 'rgba(255,255,255,1)'
    },
    light: {
      col: {
        grid: 'rgba(30, 58, 138, 0.1)',
        block: 'rgba(30, 64, 175, 0.13)',
        blockLabel: 'rgba(30, 58, 138, 0.3)',
        cellRow: 'rgba(37, 99, 235, 0.06)',
        trace: 'rgba(37, 99, 235, 0.2)',
        traceAlt: 'rgba(124, 58, 237, 0.17)',
        via: 'rgba(14, 116, 144, 0.5)',
        viaFill: '#f6f8fc',
        comp: 'rgba(30, 58, 138, 0.3)',
        compFill: 'rgba(240, 244, 251, 0.94)',   // background tone: parts read as outlines, not white blobs
        pin: 'rgba(180, 120, 30, 0.5)',
        label: 'rgba(30, 58, 138, 0.4)'
      },
      pulse: [[8, 145, 178], [8, 145, 178], [2, 132, 199], [124, 58, 237], [217, 119, 6], [5, 150, 105]],
      bg: ['#f6f8fc', '#edf1f9'],
      blobs: ['rgba(59, 130, 246, 0.1)', 'rgba(139, 92, 246, 0.08)', 'rgba(6, 182, 212, 0.08)'],
      glow: 'source-over',    // additive blending would vanish on white
      spot: 'rgba(14, 116, 144, 0.05)',
      spriteCore: null
    }
  };
  var themeName = 'dark', T = THEMES.dark, COL = T.col, PULSE_RGB = T.pulse;
  function readTheme() {
    themeName = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    T = THEMES[themeName]; COL = T.col; PULSE_RGB = T.pulse;
  }
  readTheme();
  var GATE_KINDS = ['and', 'nand', 'or', 'nor', 'xor', 'not', 'and', 'or'];
  var BLOCK_NAMES = ['CPU_CORE0', 'CPU_CORE1', 'DDR_PHY', 'PCIE_CTRL', 'SRAM_BANK', 'NOC_ROUTER',
    'GPU_SLICE', 'AES_ENGINE', 'USB3_PHY', 'DSP_CLUSTER', 'PLL_CLKGEN', 'GPIO_RING', 'NPU_TILE', 'L2_CACHE'];

  var W = 0, H = 0, GH = 0, dpr = 1, cols = 0, rows = 0;
  var occ = null;
  var farCanvas = document.createElement('canvas');
  var farCtx = farCanvas.getContext('2d');
  var nearCanvas = document.createElement('canvas');
  var nearCtx = nearCanvas.getContext('2d');
  var spotCanvas = document.createElement('canvas');
  var spotCtx = spotCanvas.getContext('2d');
  var SPOT_R = 190;
  var sprites = [];
  var traces = [], comps = [], vias = [], pulses = [], flashes = [];
  var scrollFrac = 0, farSeed = 1;
  var pointer = { x: -9999, y: -9999, active: false, lastSpawn: 0 };
  var running = false, rafId = 0, lastT = 0, acc = 0, lowPower = false;

  /* ---------------------------------------------------------------- helpers */
  function rand(a, b) { return a + Math.random() * (b - a); }
  function randInt(a, b) { return Math.floor(rand(a, b + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function chance(p) { return Math.random() < p; }
  function rgba(rgb, a) { return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a + ')'; }

  function inside(c, r) { return c >= 0 && r >= 0 && c < cols && r < rows; }
  function isFree(c, r) { return inside(c, r) && occ[r * cols + c] === 0; }
  function setOcc(c, r, v) { if (inside(c, r)) occ[r * cols + c] = v; }
  function rectFree(c, r, w, h, m) {
    if (c - m < 0 || r - m < 0 || c + w + m > cols || r + h + m > rows) return false;
    for (var y = r - m; y < r + h + m; y++) {
      for (var x = c - m; x < c + w + m; x++) if (occ[y * cols + x] !== 0) return false;
    }
    return true;
  }
  function roundRectPath(g, x, y, w, h, r) {
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  /* ---------------------------------------------------------------- components */
  function sizeFor(type) {
    switch (type) {
      case 'chip': var n = randInt(5, 7); return [n, n];
      case 'sram': return [randInt(7, 9), randInt(4, 5)];
      case 'dff': return [4, 4];
      case 'mos': return [3, 3];
      default: return [4, 3]; // gate
    }
  }

  // Columns are biased towards the outer edges so the reading area stays calmer.
  function biasedCol(w) {
    var span = cols - w - 4;
    if (span < 1) return 2;
    if (chance(0.74)) {
      var band = Math.max(1, Math.floor(span * 0.24));
      var off = Math.floor(Math.random() * band);
      return 2 + (chance(0.5) ? off : span - off);
    }
    return 2 + Math.floor(Math.random() * span);
  }

  function addPins(k) {
    var c = k.c, r = k.r, w = k.w, h = k.h, pins = [], i;
    function add(pc, pr, dx, dy, role, side) { pins.push({ c: pc, r: pr, dx: dx, dy: dy, role: role, side: side }); }
    switch (k.type) {
      case 'chip':
        for (i = 1; i < h - 1; i++) { add(c - 1, r + i, -1, 0, 'io', 'L'); add(c + w, r + i, 1, 0, 'io', 'R'); }
        for (i = 1; i < w - 1; i++) { add(c + i, r - 1, 0, -1, 'io', 'T'); add(c + i, r + h, 0, 1, 'io', 'B'); }
        break;
      case 'sram':
        for (i = 1; i < w - 1; i++) add(c + i, r + h, 0, 1, 'io', 'B');
        for (i = 1; i < h - 1; i++) add(c - 1, r + i, -1, 0, 'io', 'L');
        break;
      case 'dff':
        add(c - 1, r + 1, -1, 0, 'in', 'L'); add(c - 1, r + 2, -1, 0, 'clk', 'L');
        add(c + w, r + 1, 1, 0, 'out', 'R'); add(c + w, r + 2, 1, 0, 'out', 'R');
        break;
      case 'mos':
        add(c - 1, r + 1, -1, 0, 'in', 'L');
        add(c + 2, r - 1, 0, -1, 'out', 'T');
        add(c + 2, r + h, 0, 1, 'out', 'B');
        break;
      default: // gate
        if (k.kind === 'not') add(c - 1, r + 1, -1, 0, 'in', 'L');
        else { add(c - 1, r, -1, 0, 'in', 'L'); add(c - 1, r + 2, -1, 0, 'in', 'L'); }
        add(c + w, r + 1, 1, 0, 'out', 'R');
    }
    for (i = 0; i < pins.length; i++) {
      var p = pins[i];
      p.ax = (p.c + 0.5 - p.dx * 0.5) * CELL; // anchor on the component's bounding-box edge
      p.ay = (p.r + 0.5 - p.dy * 0.5) * CELL;
    }
    k.pins = pins;
  }

  function placeComponents() {
    var area = W * GH;
    var wanted = [
      ['chip', Math.max(1, Math.round(area / 560000))],
      ['sram', Math.round(area / 1300000)],
      ['dff', Math.round(area / 320000)],
      ['gate', Math.round(area / 105000)],
      ['mos', Math.round(area / 300000)]
    ];
    for (var t = 0; t < wanted.length; t++) {
      var type = wanted[t][0], count = wanted[t][1];
      for (var n = 0; n < count; n++) {
        var sz = sizeFor(type), placed = false;
        var margin = (type === 'chip' || type === 'sram') ? 2 : 1;
        for (var attempt = 0; attempt < 40 && !placed; attempt++) {
          var c = biasedCol(sz[0]);
          var r = 2 + Math.floor(Math.random() * Math.max(1, rows - sz[1] - 4));
          if (!rectFree(c, r, sz[0], sz[1], margin)) continue;
          var k = { type: type, c: c, r: r, w: sz[0], h: sz[1], glow: 0, rgb: pick(PULSE_RGB), traces: [] };
          if (type === 'gate') k.kind = pick(GATE_KINDS);
          if (type === 'chip') k.label = 'U' + randInt(1, 48);
          k.cx = (c + k.w / 2) * CELL; k.cy = (r + k.h / 2) * CELL;
          for (var y = r; y < r + k.h; y++) for (var x = c; x < c + k.w; x++) setOcc(x, y, 1);
          addPins(k);
          comps.push(k);
          placed = true;
        }
      }
    }
  }

  /* ---------------------------------------------------------------- routing */
  // Random Manhattan walk on free cells. Returns the list of cells (or null).
  function walk(c, r, dx, dy, maxLen) {
    if (!isFree(c, r)) return null;
    var cells = [[c, r]], straight = 1;
    setOcc(c, r, 2);
    for (var step = 1; step < maxLen; step++) {
      if (straight >= 2 && chance(0.17)) {
        var left = chance(0.5);
        var tdx = left ? dy : -dy, tdy = left ? -dx : dx;
        if (isFree(c + tdx, r + tdy) && isFree(c + 2 * tdx, r + 2 * tdy)) { dx = tdx; dy = tdy; straight = 0; }
      }
      if (!isFree(c + dx, r + dy)) {
        var opts = chance(0.5) ? [[dy, -dx], [-dy, dx]] : [[-dy, dx], [dy, -dx]], turned = false;
        if (straight >= 1) {
          for (var o = 0; o < 2; o++) {
            var ox = opts[o][0], oy = opts[o][1];
            if (isFree(c + ox, r + oy) && isFree(c + 2 * ox, r + 2 * oy)) { dx = ox; dy = oy; straight = 0; turned = true; break; }
          }
        }
        if (!turned) break;
      }
      c += dx; r += dy;
      setOcc(c, r, 2);
      cells.push([c, r]);
      straight++;
    }
    return cells;
  }

  // Convert grid cells into a pixel polyline with chamfered (45°) corners.
  // `lead` is an optional virtual cell before the first one (the component side) and `anchor` its edge point.
  function toPoints(cells, lead, anchor) {
    var seq = lead ? [lead].concat(cells) : cells;
    var ch = CELL * 0.4, pts = [];
    function ctr(cell) { return [(cell[0] + 0.5) * CELL, (cell[1] + 0.5) * CELL]; }
    pts.push(anchor ? [anchor[0], anchor[1]] : ctr(seq[0]));
    for (var i = 1; i < seq.length - 1; i++) {
      var a = seq[i - 1], b = seq[i], d = seq[i + 1];
      var d1x = b[0] - a[0], d1y = b[1] - a[1], d2x = d[0] - b[0], d2y = d[1] - b[1];
      if (d1x !== d2x || d1y !== d2y) {
        var p = ctr(b);
        pts.push([p[0] - d1x * ch, p[1] - d1y * ch]);
        pts.push([p[0] + d2x * ch, p[1] + d2y * ch]);
      }
    }
    pts.push(ctr(seq[seq.length - 1]));
    return pts;
  }

  function addTrace(pts, comp, alt) {
    var lens = [0], total = 0, minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (var i = 0; i < pts.length; i++) {
      if (i > 0) { total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(total); }
      minX = Math.min(minX, pts[i][0]); maxX = Math.max(maxX, pts[i][0]);
      minY = Math.min(minY, pts[i][1]); maxY = Math.max(maxY, pts[i][1]);
    }
    if (total < CELL * 2) return null;
    var tr = { pts: pts, lens: lens, total: total, comp: comp || null, alt: !!alt, box: [minX, minY, maxX, maxY] };
    traces.push(tr);
    vias.push(pts[pts.length - 1]);
    if (!comp) vias.push(pts[0]);
    if (comp) comp.traces.push(tr);
    return tr;
  }

  function routeFromPin(k, p, maxLen, alt) {
    var cells = walk(p.c, p.r, p.dx, p.dy, maxLen);
    if (!cells) return null;
    if (cells.length < 2) { setOcc(cells[0][0], cells[0][1], 0); return null; }
    return addTrace(toPoints(cells, [p.c - p.dx, p.r - p.dy], [p.ax, p.ay]), k, alt);
  }

  // Parallel bus out of k adjacent pins: straight, a staggered jog, then straight again.
  function routeBus(k, pinsOnSide) {
    var n = Math.min(pinsOnSide.length, randInt(3, 5));
    if (n < 2) return;
    var start = randInt(0, pinsOnSide.length - n);
    var group = pinsOnSide.slice(start, start + n);
    var d = [group[0].dx, group[0].dy];
    var a = [Math.abs(d[1]), Math.abs(d[0])];          // axis along which the pins are stacked
    var turnSign = chance(0.5) ? 1 : -1;               // jog towards +a or -a
    var t = [a[0] * turnSign, a[1] * turnSign];
    var L1 = randInt(1, 3), V = randInt(3, 8), L3 = randInt(4, 16);
    var maxOff = n - 1;
    var alt = chance(0.35);
    for (var i = 0; i < n; i++) {
      var p = group[i];
      var off = turnSign > 0 ? (n - 1 - i) : i;        // inner line turns first
      var segs = [[d, L1 + off], [t, V], [d, L3 + (maxOff - off)]];
      var cells = [], c = p.c, r = p.r, ok = true;
      if (!isFree(c, r)) continue;
      cells.push([c, r]);
      for (var s = 0; s < segs.length && ok; s++) {
        var dir = segs[s][0];
        for (var m = 0; m < segs[s][1]; m++) {
          var nc = c + dir[0], nr = r + dir[1];
          if (!isFree(nc, nr)) { ok = false; break; }
          c = nc; r = nr; cells.push([c, r]);
        }
      }
      if (cells.length < 3) continue;
      for (var q = 0; q < cells.length; q++) setOcc(cells[q][0], cells[q][1], 2);
      addTrace(toPoints(cells, [p.c - p.dx, p.r - p.dy], [p.ax, p.ay]), k, alt);
    }
  }

  function routeAll() {
    var i, j;
    for (i = 0; i < comps.length; i++) {
      var k = comps[i];
      if (k.type === 'chip' || k.type === 'sram') {
        var sides = {};
        k.pins.forEach(function (p) { (sides[p.side] = sides[p.side] || []).push(p); });
        var keys = Object.keys(sides);
        var busCount = k.type === 'sram' ? 1 : randInt(1, 2);
        for (j = 0; j < busCount && keys.length; j++) {
          var key = keys.splice(Math.floor(Math.random() * keys.length), 1)[0];
          routeBus(k, sides[key]);
        }
      }
    }
    for (i = 0; i < comps.length; i++) {
      var comp = comps[i];
      var prob = comp.type === 'chip' ? 0.5 : comp.type === 'sram' ? 0.45 : 0.92;
      for (j = 0; j < comp.pins.length; j++) {
        if (chance(prob)) routeFromPin(comp, comp.pins[j], randInt(4, 26), chance(0.25));
      }
    }
    // Free-standing traces fill the gaps between components.
    var free = Math.round((W * GH) / 40000);
    for (i = 0; i < free; i++) {
      for (var attempt = 0; attempt < 12; attempt++) {
        var c = Math.floor(Math.random() * cols), r = Math.floor(Math.random() * rows);
        if (!isFree(c, r)) continue;
        var dir = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
        var cells = walk(c, r, dir[0], dir[1], randInt(5, 30));
        if (!cells) continue;
        if (cells.length < 4) { cells.forEach(function (cl) { setOcc(cl[0], cl[1], 0); }); continue; }
        addTrace(toPoints(cells), null, chance(0.25));
        break;
      }
    }
  }

  /* ---------------------------------------------------------------- drawing: components */
  function drawChip(g, k, stroke, fill, lw, detail) {
    var x = k.c * CELL, y = k.r * CELL, w = k.w * CELL, h = k.h * CELL;
    var ins = CELL * 0.55, bx = x + ins, by = y + ins, bw = w - 2 * ins, bh = h - 2 * ins, t;
    if (detail) {
      g.fillStyle = COL.pin;
      for (t = 1; t <= k.h - 1 + 0.001; t += 0.5) {
        var py = y + t * CELL;
        g.fillRect(x + 1, py - 1.2, ins - 1, 2.4);
        g.fillRect(x + w - ins, py - 1.2, ins - 1, 2.4);
      }
      for (t = 1; t <= k.w - 1 + 0.001; t += 0.5) {
        var px = x + t * CELL;
        g.fillRect(px - 1.2, y + 1, 2.4, ins - 1);
        g.fillRect(px - 1.2, y + h - ins, 2.4, ins - 1);
      }
    }
    g.beginPath();
    roundRectPath(g, bx, by, bw, bh, 5);
    if (fill) { g.fillStyle = fill; g.fill(); }
    g.lineWidth = lw; g.strokeStyle = stroke; g.stroke();
    var d = Math.min(bw, bh) * 0.27;
    g.beginPath();
    roundRectPath(g, bx + d, by + d, bw - 2 * d, bh - 2 * d, 3);
    g.stroke();
    if (detail) {
      g.beginPath(); g.arc(bx + 7, by + 7, 1.8, 0, TAU); g.fillStyle = stroke; g.fill();
      g.font = MONO; g.fillStyle = COL.label; g.textAlign = 'right'; g.textBaseline = 'alphabetic';
      g.fillText(k.label, bx + bw - 6, by + bh - 6);
    }
  }

  function drawSram(g, k, stroke, fill, lw, detail) {
    var x = k.c * CELL, y = k.r * CELL, w = k.w * CELL, h = k.h * CELL;
    var ins = CELL * 0.45, bx = x + ins, by = y + ins, bw = w - 2 * ins, bh = h - 2 * ins;
    if (detail) {
      g.fillStyle = COL.pin;
      k.pins.forEach(function (p) {
        if (p.dy) g.fillRect(p.ax - 1.2, p.ay - ins, 2.4, ins);
        else g.fillRect(p.ax, p.ay - 1.2, ins, 2.4);
      });
    }
    g.beginPath(); g.rect(bx, by, bw, bh);
    if (fill) { g.fillStyle = fill; g.fill(); }
    g.lineWidth = lw; g.strokeStyle = stroke; g.stroke();
    var dx = bx + bw * 0.13, sy = by + bh * 0.76;
    g.beginPath(); g.moveTo(dx, by); g.lineTo(dx, sy); g.moveTo(bx, sy); g.lineTo(bx + bw, sy); g.stroke();
    if (detail) {
      g.save();
      g.globalAlpha = 0.45; g.lineWidth = 0.6; g.beginPath();
      for (var gx = dx + 7; gx < bx + bw - 3; gx += 7) { g.moveTo(gx, by + 4); g.lineTo(gx, sy - 4); }
      for (var gy = by + 7; gy < sy - 3; gy += 6) { g.moveTo(dx + 4, gy); g.lineTo(bx + bw - 4, gy); }
      g.stroke();
      g.restore();
      g.font = MONO; g.fillStyle = COL.label; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('SRAM', bx + 6, (sy + by + bh) / 2 + 0.5);
    }
  }

  function drawGate(g, k, stroke, fill, lw) {
    var x = k.c * CELL, y = k.r * CELL, w = k.w * CELL, h = k.h * CELL;
    var bx0 = x + CELL * 0.8, bx1 = x + w - CELL * 0.8, by0 = y + CELL * 0.22, by1 = y + h - CELL * 0.22, cy = y + h / 2;
    var bubble = (k.kind === 'nand' || k.kind === 'nor' || k.kind === 'not') ? 3.6 : 0;
    var ex = bx1 - bubble * 2, bh = by1 - by0, bw = ex - bx0;
    // leads
    g.lineWidth = lw; g.strokeStyle = stroke;
    g.beginPath();
    k.pins.forEach(function (p) {
      if (p.role === 'in') { g.moveTo(p.ax, p.ay); g.lineTo(bx0 + (k.kind === 'xor' ? -2 : 4), p.ay); }
      else { g.moveTo(bx1, cy); g.lineTo(p.ax, p.ay); }
    });
    g.stroke();
    // body
    g.beginPath();
    if (k.kind === 'and' || k.kind === 'nand') {
      var rr = bh / 2, fx = ex - rr;
      g.moveTo(bx0, by0); g.lineTo(fx, by0); g.arc(fx, cy, rr, -Math.PI / 2, Math.PI / 2); g.lineTo(bx0, by1); g.closePath();
    } else if (k.kind === 'not') {
      g.moveTo(bx0, by0 + 7); g.lineTo(ex, cy); g.lineTo(bx0, by1 - 7); g.closePath();
    } else {
      g.moveTo(bx0, by0);
      g.quadraticCurveTo(bx0 + bw * 0.58, by0, ex, cy);
      g.quadraticCurveTo(bx0 + bw * 0.58, by1, bx0, by1);
      g.quadraticCurveTo(bx0 + bw * 0.3, cy, bx0, by0);
      g.closePath();
    }
    if (fill) { g.fillStyle = fill; g.fill(); }
    g.stroke();
    if (k.kind === 'xor') {
      g.beginPath(); g.moveTo(bx0 - 6, by1); g.quadraticCurveTo(bx0 - 6 + bw * 0.3, cy, bx0 - 6, by0); g.stroke();
    }
    if (bubble) {
      g.beginPath(); g.arc(ex + bubble, cy, bubble, 0, TAU);
      if (fill) { g.fillStyle = fill; g.fill(); }
      g.stroke();
    }
  }

  function drawDff(g, k, stroke, fill, lw, detail) {
    var x = k.c * CELL, y = k.r * CELL, w = k.w * CELL, h = k.h * CELL;
    var bx = x + CELL * 0.8, by = y + CELL * 0.45, bw = w - CELL * 1.6, bh = h - CELL * 0.9;
    g.lineWidth = lw; g.strokeStyle = stroke;
    g.beginPath();
    k.pins.forEach(function (p) {
      if (p.dx < 0) { g.moveTo(p.ax, p.ay); g.lineTo(bx, p.ay); }
      else { g.moveTo(bx + bw, p.ay); g.lineTo(p.ax, p.ay); }
    });
    g.stroke();
    g.beginPath(); g.rect(bx, by, bw, bh);
    if (fill) { g.fillStyle = fill; g.fill(); }
    g.stroke();
    var clkY = y + 2.5 * CELL;
    g.beginPath(); g.moveTo(bx, clkY - 5); g.lineTo(bx + 7, clkY); g.lineTo(bx, clkY + 5); g.stroke();
    if (detail) {
      g.font = MONO; g.fillStyle = COL.label; g.textBaseline = 'middle';
      g.textAlign = 'left'; g.fillText('D', bx + 4, y + 1.5 * CELL);
      g.textAlign = 'right'; g.fillText('Q', bx + bw - 4, y + 1.5 * CELL); g.fillText('QN', bx + bw - 4, y + 2.5 * CELL);
    }
  }

  function drawMos(g, k, stroke, fill, lw) {
    var x = k.c * CELL, y = k.r * CELL;
    var gx = x + CELL * 1.05, chx = gx + 6, dx = x + 2.5 * CELL;
    var gy = y + 1.5 * CELL, dy = y + 0.8 * CELL, sy = y + 2.2 * CELL;
    g.lineWidth = lw; g.strokeStyle = stroke;
    g.beginPath();
    g.moveTo(x, gy); g.lineTo(gx, gy);                           // gate lead
    g.moveTo(gx, y + 0.68 * CELL); g.lineTo(gx, y + 2.32 * CELL);  // gate plate
    g.moveTo(chx, y + 0.6 * CELL); g.lineTo(chx, y + 1.06 * CELL); // channel (enhancement)
    g.moveTo(chx, y + 1.27 * CELL); g.lineTo(chx, y + 1.73 * CELL);
    g.moveTo(chx, y + 1.94 * CELL); g.lineTo(chx, y + 2.4 * CELL);
    g.moveTo(chx, dy); g.lineTo(dx, dy); g.lineTo(dx, y);          // drain
    g.moveTo(chx, sy); g.lineTo(dx, sy); g.lineTo(dx, y + 3 * CELL); // source
    g.moveTo(chx, gy); g.lineTo(dx, gy); g.lineTo(dx, sy);          // body tied to source
    g.stroke();
    g.beginPath(); g.moveTo(chx + 2, gy); g.lineTo(chx + 8, gy - 3.2); g.lineTo(chx + 8, gy + 3.2); g.closePath();
    g.fillStyle = stroke; g.fill();
  }

  function drawComp(g, k, stroke, fill, lw, detail) {
    switch (k.type) {
      case 'chip': drawChip(g, k, stroke, fill, lw, detail); break;
      case 'sram': drawSram(g, k, stroke, fill, lw, detail); break;
      case 'dff': drawDff(g, k, stroke, fill, lw, detail); break;
      case 'mos': drawMos(g, k, stroke, fill, lw, detail); break;
      default: drawGate(g, k, stroke, fill, lw, detail);
    }
  }

  /* ---------------------------------------------------------------- static layers */
  function glowBlob(g, x, y, r, color) {
    var gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function renderFar() {
    farCanvas.width = Math.round(W * dpr);
    farCanvas.height = Math.round(GH * dpr);
    var g = farCtx;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Seeded so a theme switch repaints the same floorplan instead of a new random one.
    var seed = farSeed;
    var rnd = function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    var rand = function (a, b) { return a + rnd() * (b - a); };
    var chance = function (p) { return rnd() < p; };
    var lg = g.createLinearGradient(0, 0, 0, GH);
    lg.addColorStop(0, T.bg[0]); lg.addColorStop(1, T.bg[1]);
    g.fillStyle = lg; g.fillRect(0, 0, W, GH);
    var big = Math.max(W, GH);
    glowBlob(g, W * 0.85, GH * 0.04, big * 0.55, T.blobs[0]);
    glowBlob(g, W * 0.04, GH * 0.5, big * 0.5, T.blobs[1]);
    glowBlob(g, W * 0.62, GH * 0.98, big * 0.45, T.blobs[2]);

    // dot grid (routing tracks)
    g.fillStyle = COL.grid;
    for (var y = 0; y <= GH; y += CELL) for (var x = 0; x <= W; x += CELL) g.fillRect(x - 0.6, y - 0.6, 1.2, 1.2);

    // floorplan partitions with standard-cell rows inside
    var names = BLOCK_NAMES.slice(), blocks = [], target = Math.max(3, Math.round((W * GH) / 420000));
    for (var b = 0, tries = 0; b < target && tries < 60; tries++) {
      var bw = Math.round(rand(0.16, 0.3) * W / CELL) * CELL, bh = Math.round(rand(0.14, 0.28) * GH / CELL) * CELL;
      var bx = Math.round(rand(0, W - bw) / CELL) * CELL, by = Math.round(rand(0, GH - bh) / CELL) * CELL;
      var overlap = blocks.some(function (o) { return bx < o[0] + o[2] + CELL && bx + bw + CELL > o[0] && by < o[1] + o[3] + CELL && by + bh + CELL > o[1]; });
      if (overlap) continue;
      blocks.push([bx, by, bw, bh]); b++;
      g.save();
      g.setLineDash([6, 6]); g.lineWidth = 1; g.strokeStyle = COL.block;
      g.strokeRect(bx + 0.5, by + 0.5, bw, bh);
      g.restore();
      g.font = MONO; g.fillStyle = COL.blockLabel; g.textAlign = 'left'; g.textBaseline = 'top';
      g.fillText(names.splice(Math.floor(rnd() * names.length), 1)[0] || 'BLOCK', bx + 8, by + 7);
      // standard-cell rows
      if (chance(0.75)) {
        g.fillStyle = COL.cellRow;
        var rowH = 9, rowsN = Math.floor((bh - 30) / (rowH + 4));
        for (var ri = 0; ri < rowsN; ri++) {
          var ry = by + 24 + ri * (rowH + 4), cx = bx + 8;
          while (cx < bx + bw - 14) {
            var cw = rand(4, 14);
            if (chance(0.82)) g.fillRect(cx, ry, cw, rowH);
            cx += cw + 1.5;
          }
        }
      }
    }
  }

  function strokePolyline(g, pts) {
    g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  }

  function renderNear() {
    nearCanvas.width = Math.round(W * dpr);
    nearCanvas.height = Math.round(GH * dpr);
    var g = nearCtx, i;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, GH);
    g.lineWidth = 1.3; g.lineJoin = 'miter'; g.lineCap = 'round';
    [false, true].forEach(function (alt) {
      g.beginPath();
      for (i = 0; i < traces.length; i++) if (traces[i].alt === alt) strokePolyline(g, traces[i].pts);
      g.strokeStyle = alt ? COL.traceAlt : COL.trace;
      g.stroke();
    });
    for (i = 0; i < vias.length; i++) {
      g.beginPath(); g.arc(vias[i][0], vias[i][1], 2.7, 0, TAU);
      g.fillStyle = COL.viaFill; g.fill();
      g.lineWidth = 1.1; g.strokeStyle = COL.via; g.stroke();
    }
    for (i = 0; i < comps.length; i++) drawComp(g, comps[i], COL.comp, COL.compFill, 1.1, true);

    // Calm the centre column (where text sits); keep the edges vivid.
    var fade = g.createLinearGradient(0, 0, W, 0);
    for (i = 0; i < FADE.length; i++) fade.addColorStop(FADE[i][0], 'rgba(0,0,0,' + FADE[i][1] + ')');
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = fade;
    g.fillRect(0, 0, W, GH);
    g.globalCompositeOperation = 'source-over';
  }

  // Fraction of the circuit removed at a horizontal position (0..1 of the width).
  function centreFade(fx) {
    for (var i = 1; i < FADE.length; i++) {
      if (fx <= FADE[i][0]) {
        var a = FADE[i - 1], b = FADE[i], t = (fx - a[0]) / ((b[0] - a[0]) || 1);
        return a[1] + (b[1] - a[1]) * t;
      }
    }
    return 0;
  }

  function makeSprites() {
    sprites = PULSE_RGB.map(function (rgb) {
      var s = document.createElement('canvas'), size = 64;
      s.width = s.height = size;
      var g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, T.spriteCore || rgba(rgb, 1));
      gr.addColorStop(0.12, rgba(rgb, 0.95));
      gr.addColorStop(0.38, rgba(rgb, T.spriteCore ? 0.32 : 0.4));
      gr.addColorStop(1, rgba(rgb, 0));
      g.fillStyle = gr; g.fillRect(0, 0, size, size);
      return s;
    });
  }

  /* ---------------------------------------------------------------- pulses */
  function pointAt(tr, u) {
    var pts = tr.pts, lens = tr.lens;
    if (u <= 0) return pts[0];
    if (u >= tr.total) return pts[pts.length - 1];
    var i = 1;
    while (lens[i] < u) i++;
    var t = (u - lens[i - 1]) / (lens[i] - lens[i - 1] || 1);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
  }

  function startPulse(p, tr, rev, delay) {
    p.tr = tr; p.rev = rev; p.s = 0; p.hit = false;
    p.len = rand(40, 95);
    p.speed = rand(75, 155);
    p.ci = Math.floor(Math.random() * PULSE_RGB.length);
    p.wait = delay || 0;
  }

  function randomTrace() {
    var a = pick(traces), b = pick(traces);
    return a.total >= b.total ? a : b;
  }

  function assign(p) {
    if (!traces.length) { p.wait = 1; return; }
    var tr = randomTrace();
    startPulse(p, tr, tr.comp ? chance(0.6) : chance(0.5), 0);
  }

  function idlePulse() {
    for (var i = 0; i < pulses.length; i++) if (!pulses[i].tr && pulses[i].wait > 0.15) return pulses[i];
    return null;
  }

  function initPulses() {
    var n = Math.round(Math.min(70, Math.max(16, (W * H) / 26000)));
    if (lowPower) n = Math.round(n * 0.7);
    pulses = []; flashes = [];
    for (var i = 0; i < n; i++) pulses.push({ tr: null, wait: rand(0, 2.5) });
  }

  function onArrive(p) {
    var tr = p.tr, end = p.rev ? tr.pts[0] : tr.pts[tr.pts.length - 1];
    if (p.rev && tr.comp) {
      var k = tr.comp;
      k.glow = 1; k.gci = p.ci;
      // propagate: the signal leaves through another pin of the same component
      if (k.traces.length > 1 && chance(0.7)) {
        var out = pick(k.traces);
        if (out !== tr) {
          var q = idlePulse();
          if (q) { startPulse(q, out, false, 0.08); q.ci = p.ci; }
        }
      }
    } else {
      flashes.push({ x: end[0], y: end[1], t: 0, ci: p.ci });
    }
  }

  function spawnNear(x, y) {
    var cand = [];
    for (var i = 0; i < traces.length && cand.length < 10; i++) {
      var b = traces[i].box;
      if (x > b[0] - 110 && x < b[2] + 110 && y > b[1] - 110 && y < b[3] + 110) cand.push(traces[i]);
    }
    if (!cand.length) return;
    var p = idlePulse();
    if (p) startPulse(p, pick(cand), chance(0.5), 0);
  }

  function update(dt) {
    var i, p;
    for (i = 0; i < pulses.length; i++) {
      p = pulses[i];
      if (!p.tr) { p.wait -= dt; if (p.wait <= 0) assign(p); continue; }
      if (p.wait > 0) { p.wait -= dt; continue; }
      p.s += p.speed * dt;
      if (!p.hit && p.s >= p.tr.total) { p.hit = true; onArrive(p); }
      if (p.s - p.len >= p.tr.total) { p.tr = null; p.wait = rand(0.2, 2.6); }
    }
    for (i = flashes.length - 1; i >= 0; i--) { flashes[i].t += dt; if (flashes[i].t > 0.75) flashes.splice(i, 1); }
    for (i = 0; i < comps.length; i++) if (comps[i].glow > 0) comps[i].glow = Math.max(0, comps[i].glow - dt * 1.1);
  }

  function drawPulse(g, p) {
    var tr = p.tr, head = Math.min(p.s, tr.total), tail = Math.max(0, p.s - p.len);
    if (head <= tail) return;
    var u0 = p.rev ? tr.total - head : tail, u1 = p.rev ? tr.total - tail : head;
    var hp = pointAt(tr, p.rev ? u0 : u1), tp = pointAt(tr, p.rev ? u1 : u0);
    var rgb = PULSE_RGB[p.ci];
    g.beginPath();
    var a = pointAt(tr, u0);
    g.moveTo(a[0], a[1]);
    for (var i = 1; i < tr.pts.length; i++) if (tr.lens[i] > u0 && tr.lens[i] < u1) g.lineTo(tr.pts[i][0], tr.pts[i][1]);
    var b = pointAt(tr, u1);
    g.lineTo(b[0], b[1]);
    var grad = g.createLinearGradient(tp[0], tp[1], hp[0] + 0.01, hp[1] + 0.01);
    grad.addColorStop(0, rgba(rgb, 0));
    grad.addColorStop(1, rgba(rgb, 0.95));
    g.strokeStyle = grad; g.lineWidth = 2; g.stroke();
    if (p.s <= tr.total + 4) {
      var r = 11;
      g.drawImage(sprites[p.ci], hp[0] - r, hp[1] - r, r * 2, r * 2);
    }
  }

  /* ---------------------------------------------------------------- frame */
  function draw(frozen) {
    var offNear = -scrollFrac * PAR, offFar = -scrollFrac * PAR * 0.45, i;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.drawImage(farCanvas, 0, offFar, W, GH);
    ctx.drawImage(nearCanvas, 0, offNear, W, GH);

    // cursor spotlight: re-draw the circuit brighter in a soft circle around the pointer
    if (pointer.active && !frozen) {
      var size = Math.round(SPOT_R * 2 * dpr);
      if (spotCanvas.width !== size) { spotCanvas.width = spotCanvas.height = size; }
      spotCtx.globalCompositeOperation = 'source-over';
      spotCtx.clearRect(0, 0, size, size);
      spotCtx.drawImage(nearCanvas, (pointer.x - SPOT_R) * dpr, (pointer.y - SPOT_R - offNear) * dpr, size, size, 0, 0, size, size);
      spotCtx.globalCompositeOperation = 'destination-in';
      var sg = spotCtx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      sg.addColorStop(0, 'rgba(0,0,0,1)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      spotCtx.fillStyle = sg; spotCtx.fillRect(0, 0, size, size);
      ctx.globalCompositeOperation = T.glow;
      ctx.drawImage(spotCanvas, pointer.x - SPOT_R, pointer.y - SPOT_R, SPOT_R * 2, SPOT_R * 2);
      ctx.globalAlpha = 0.5;
      ctx.drawImage(spotCanvas, pointer.x - SPOT_R, pointer.y - SPOT_R, SPOT_R * 2, SPOT_R * 2);
      ctx.globalAlpha = 1;
      glowBlob(ctx, pointer.x, pointer.y, SPOT_R * 1.1, T.spot);
    }

    ctx.save();
    ctx.translate(0, offNear);
    ctx.globalCompositeOperation = T.glow;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    for (i = 0; i < comps.length; i++) {
      var k = comps[i];
      if (k.glow <= 0.01) continue;
      var rgb = PULSE_RGB[k.gci || 0];
      drawComp(ctx, k, rgba(rgb, 0.85 * k.glow), null, 1.5, false);
      var R = Math.max(k.w, k.h) * CELL * 0.75;
      ctx.globalAlpha = 0.28 * k.glow;
      ctx.drawImage(sprites[k.gci || 0], k.cx - R, k.cy - R, R * 2, R * 2);
      ctx.globalAlpha = 1;
    }
    for (i = 0; i < pulses.length; i++) {
      var p = pulses[i];
      if (!p.tr || p.wait > 0) continue;
      var hx = pointAt(p.tr, p.rev ? p.tr.total - Math.min(p.s, p.tr.total) : Math.min(p.s, p.tr.total))[0];
      ctx.globalAlpha = 1 - 0.6 * centreFade(hx / W);
      drawPulse(ctx, p);
    }
    ctx.globalAlpha = 1;
    for (i = 0; i < flashes.length; i++) {
      var f = flashes[i], life = f.t / 0.75, frgb = PULSE_RGB[f.ci];
      ctx.globalAlpha = 1 - life;
      ctx.beginPath(); ctx.arc(f.x, f.y, 3 + life * 13, 0, TAU);
      ctx.lineWidth = 1.4; ctx.strokeStyle = rgba(frgb, 0.9); ctx.stroke();
      ctx.drawImage(sprites[f.ci], f.x - 12, f.y - 12, 24, 24);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawStill() {
    // One still frame for reduced-motion users: a few signals "frozen" mid-flight.
    scrollFrac = 0;
    for (var i = 0; i < pulses.length; i++) {
      if (!traces.length) break;
      var p = pulses[i];
      startPulse(p, randomTrace(), chance(0.5), 0);
      p.s = rand(p.len, p.tr.total);
    }
    draw(true);
  }

  function loop(t) {
    if (!running) return;
    rafId = requestAnimationFrame(loop);
    var dt = (t - lastT) / 1000;
    lastT = t;
    if (dt > 0.1) dt = 0.1;
    // ~30 fps on low-power devices. The small tolerance matters: two 60 Hz frames add up to
    // 33.3 ms, often a hair under 1/30 s, which would otherwise skip to every third frame (~20 fps).
    if (lowPower) { acc += dt; if (acc < 1 / 30 - 0.004) return; dt = acc; acc = 0; }
    update(dt);
    draw(false);
  }

  function start() {
    if (running || reduceMotion || document.hidden) return;
    running = true;
    lastT = performance.now();
    rafId = requestAnimationFrame(loop);
  }
  function stop() { running = false; cancelAnimationFrame(rafId); }

  /* ---------------------------------------------------------------- setup */
  function generate() {
    GH = H + PAR;
    cols = Math.ceil(W / CELL) + 1;
    rows = Math.ceil(GH / CELL) + 1;
    occ = new Uint8Array(cols * rows);
    traces = []; comps = []; vias = [];
    farSeed = (Math.random() * 4294967296) >>> 0;
    placeComponents();
    routeAll();
    renderFar();
    renderNear();
    initPulses();
  }

  function resize(force) {
    var w = canvas.clientWidth || window.innerWidth;
    var h = canvas.clientHeight || window.innerHeight;
    var nd = Math.min(window.devicePixelRatio || 1, w < 760 ? 1.5 : 2);
    var regen = force || w !== W || h > GH - PAR || nd !== dpr;
    W = w; H = h; dpr = nd;
    lowPower = W < 760 || (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    if (regen) generate();
    if (reduceMotion) drawStill(); else if (!running) draw(false);
  }

  function onScroll() {
    if (reduceMotion) return;
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollFrac = Math.min(1, Math.max(0, window.scrollY / max));
  }

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { resize(false); }, 180);
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch' || reduceMotion) return;
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true;
    var now = performance.now();
    if (now - pointer.lastSpawn > 240) {
      pointer.lastSpawn = now;
      spawnNear(pointer.x, pointer.y + scrollFrac * PAR);
    }
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', function () { pointer.active = false; });
  window.addEventListener('blur', function () { pointer.active = false; });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });

  if (reduceQuery) {
    var onMotionChange = function (e) {
      reduceMotion = e.matches;
      if (reduceMotion) { stop(); drawStill(); } else { onScroll(); start(); }
    };
    if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', onMotionChange);
    else if (reduceQuery.addListener) reduceQuery.addListener(onMotionChange);
  }

  // Repaint the same circuit in the other palette when the visitor switches theme (see main.js).
  window.addEventListener('sv-themechange', function () {
    readTheme();
    makeSprites();
    if (!W) return;
    renderFar();
    renderNear();
    if (reduceMotion) draw(true); else if (!running) draw(false);
  });

  makeSprites();
  resize(true);
  onScroll();
  start();
})();
