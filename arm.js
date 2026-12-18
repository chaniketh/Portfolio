/* About page: a humanoid robot arm that opens part by part as you scroll.
   Shoulder = experience, upper arm = projects, elbow = focus, forearm = skills, fingers = skill groups. */
(function () {
  'use strict';
  var host = document.getElementById('axarm');
  if (!host) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, a, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var root = el('svg', { class: 'ax-svg', role: 'img',
    'aria-label': 'Technical drawing of a robotic arm; as you scroll, the camera zooms into each part, which opens to show its internals' }, host);
  var defsHost = root;
  var cam = el('g', { class: 'ax-cam' }, root);
  var svg = el('g', { class: 'ax-armg' }, cam);
  var defs = el('defs', {}, defsHost);
  var gr = el('linearGradient', { id: 'axShell', x1: 0, x2: 1, y1: 0, y2: 0 }, defs);
  el('stop', { offset: '0', class: 'ax-g0' }, gr); el('stop', { offset: '.45', class: 'ax-g1' }, gr); el('stop', { offset: '1', class: 'ax-g2' }, gr);
  var glow = el('filter', { id: 'axGlow', x: '-40%', y: '-40%', width: '180%', height: '180%' }, defs);
  el('feGaussianBlur', { stdDeviation: 3, result: 'b' }, glow);
  var fm = el('feMerge', {}, glow); el('feMergeNode', { in: 'b' }, fm); el('feMergeNode', { in: 'SourceGraphic' }, fm);

  var C = 160; // centre line
  var parts = {};
  function part(key, k, opts) {
    var g = el('g', { class: 'ax-part ' + k, 'data-part': key }, opts.parent || svg);
    var inner = el('g', { class: 'ax-in' }, g);
    var L = el('path', { d: opts.left, class: 'ax-shell' }, g);
    var R = el('path', { d: opts.right, class: 'ax-shell' }, g);
    (opts.seams || []).forEach(function (s) { el('path', { d: s, class: 'ax-seam' }, g); });
    var bolts = el('g', { class: 'ax-bolts' }, g);
    (opts.bolts || []).forEach(function (b) { el('circle', { cx: b[0], cy: b[1], r: 2.6, class: 'ax-bolt' }, bolts); });
    parts[key] = { g: g, inner: inner, L: L, R: R, bolts: bolts, d: opts.d, k: k, cx: opts.cx, cy: opts.cy, label: opts.label, sub: opts.sub, open: 0, target: 0 };
    return inner;
  }

  /* shoulder */
  var sh = part('shoulder', 'c1', {
    left: 'M160 18 A62 62 0 0 0 160 142 Z', right: 'M160 18 A62 62 0 0 1 160 142 Z', d: 26, cx: 160, cy: 80,
    seams: ['M118 80 H202'], bolts: [[160, 30], [160, 130], [116, 80], [204, 80]],
    label: '01 · SHOULDER', sub: 'Experience & education'
  });
  el('circle', { cx: C, cy: 80, r: 42, class: 'ax-line' }, sh);
  el('circle', { cx: C, cy: 80, r: 30, class: 'ax-line ax-dash' }, sh);
  el('circle', { cx: C, cy: 80, r: 13, class: 'ax-hub' }, sh);
  for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; el('circle', { cx: C + 36 * Math.cos(a), cy: 80 + 36 * Math.sin(a), r: 3, class: 'ax-hub' }, sh); }

  /* upper arm (bicep) */
  var up = part('bicep', 'c2', {
    left: 'M160 146 H124 C104 200 100 280 118 404 H160 Z', right: 'M160 146 H196 C214 210 214 300 202 404 H160 Z', d: 30, cx: 160, cy: 275,
    seams: ['M116 220 H204', 'M112 330 H206'], bolts: [[128, 160], [192, 160], [128, 392], [192, 392]],
    label: '02 · UPPER ARM', sub: 'Projects'
  });
  el('rect', { x: 142, y: 166, width: 36, height: 150, rx: 6, class: 'ax-line' }, up);
  el('rect', { x: 154, y: 316, width: 12, height: 70, rx: 3, class: 'ax-line' }, up);
  el('path', { d: 'M126 170 C118 240 122 320 132 396', class: 'ax-cable' }, up);
  el('path', { d: 'M194 170 C204 250 200 330 190 396', class: 'ax-cable' }, up);
  for (var y = 180; y < 310; y += 16) el('line', { x1: 146, y1: y, x2: 174, y2: y, class: 'ax-tick' }, up);

  /* lower group rotates a little about the elbow */
  var lower = el('g', { class: 'ax-lower' }, svg);

  var el1 = part('elbow', 'c3', {
    parent: lower, left: 'M160 394 A40 40 0 0 0 160 474 Z', right: 'M160 394 A40 40 0 0 1 160 474 Z', d: 20, cx: 160, cy: 434,
    bolts: [[160, 402], [160, 466]], label: '03 · ELBOW', sub: 'How I work'
  });
  el('circle', { cx: C, cy: 434, r: 26, class: 'ax-line ax-gear' }, el1);
  el('circle', { cx: C, cy: 434, r: 9, class: 'ax-hub' }, el1);

  var fa = part('forearm', 'c4', {
    parent: lower, left: 'M160 476 H118 L128 724 H160 Z', right: 'M160 476 H202 L192 724 H160 Z', d: 26, cx: 160, cy: 600,
    seams: ['M120 560 H200', 'M124 650 H196'], bolts: [[126, 488], [194, 488], [134, 712], [186, 712]],
    label: '04 · FOREARM', sub: 'Skills'
  });
  [140, 152, 168, 180].forEach(function (x, j) { el('line', { x1: x, y1: 486, x2: x + (j < 2 ? 4 : -4), y2: 716, class: 'ax-cable' }, fa); });
  el('rect', { x: 141, y: 580, width: 38, height: 44, rx: 3, class: 'ax-line' }, fa);
  el('rect', { x: 152, y: 592, width: 16, height: 20, rx: 2, class: 'ax-hub' }, fa);

  var wr = part('wrist', 'c4', {
    parent: lower, left: 'M160 726 A24 24 0 0 0 160 774 Z', right: 'M160 726 A24 24 0 0 1 160 774 Z', d: 10, cx: 160, cy: 750
  });
  el('circle', { cx: C, cy: 750, r: 12, class: 'ax-hub' }, wr);

  var hand = el('g', { class: 'ax-hand' }, lower);
  var palm = part('palm', 'c5', {
    parent: hand, left: 'M160 776 H118 Q112 776 112 784 L114 852 H160 Z', right: 'M160 776 H202 Q208 776 208 784 L206 852 H160 Z', d: 14, cx: 160, cy: 812,
    bolts: [[124, 790], [196, 790]]
  });
  [124, 148, 172, 196].forEach(function (x) { el('circle', { cx: x, cy: 840, r: 5, class: 'ax-line' }, palm); });

  /* fingers: index..little hang from the palm, thumb from its side */
  var fingerDefs = [
    { key: 'f0', k: 'c5', bx: 113, by: 800, ang: 38, lens: [30, 26], w: 18, label: '05 · THUMB' },
    { key: 'f1', k: 'c6', bx: 124, by: 854, ang: 6, lens: [34, 26, 20], w: 17, label: '06 · INDEX' },
    { key: 'f2', k: 'c7', bx: 148, by: 854, ang: 2, lens: [38, 28, 22], w: 17, label: '07 · MIDDLE' },
    { key: 'f3', k: 'c8', bx: 172, by: 854, ang: -2, lens: [35, 26, 20], w: 17, label: '08 · RING' },
    { key: 'f4', k: 'c9', bx: 196, by: 854, ang: -7, lens: [28, 22, 17], w: 15, label: '09 · LITTLE' }
  ];
  var fingers = fingerDefs.map(function (f) {
    var g = el('g', { class: 'ax-part ax-finger ' + f.k, 'data-part': f.key }, hand);
    var y = 0, w = f.w, segs = [];
    var inner = el('g', { class: 'ax-in' }, g);
    var shells = el('g', {}, g);
    f.lens.forEach(function (L, j) {
      var ww = w - j * 1.5, x0 = -ww / 2;
      el('line', { x1: 0, y1: y + 3, x2: 0, y2: y + L - 3, class: 'ax-cable' }, inner);
      var l = el('path', { d: 'M0 ' + y + ' H' + x0 + ' V' + (y + L - 4) + ' Q' + x0 + ' ' + (y + L) + ' ' + (x0 + 4) + ' ' + (y + L) + ' H0 Z', class: 'ax-shell' }, shells);
      var r = el('path', { d: 'M0 ' + y + ' H' + (-x0) + ' V' + (y + L - 4) + ' Q' + (-x0) + ' ' + (y + L) + ' ' + (-x0 - 4) + ' ' + (y + L) + ' H0 Z', class: 'ax-shell' }, shells);
      segs.push(l, r);
      el('circle', { cx: 0, cy: y, r: 3, class: 'ax-bolt' }, shells);
      y += L + 2;
    });
    return { f: f, g: g, segs: segs, open: 0, target: 0, spread: 0 };
  });


  /* groups per focus target, bounding boxes in arm coordinates */
  var handG = hand;
  var focus = {
    shoulder: { box: [96, 16, 128, 128], nodes: [parts.shoulder.g] },
    bicep:    { box: [98, 144, 120, 262], nodes: [parts.bicep.g] },
    elbow:    { box: [116, 390, 88, 88], nodes: [parts.elbow.g] },
    forearm:  { box: [114, 472, 92, 256], nodes: [parts.forearm.g] },
    hand:     { box: [62, 772, 176, 186], nodes: [handG, parts.wrist.g] }
  };
  var allNodes = [parts.shoulder.g, parts.bicep.g, parts.elbow.g, parts.forearm.g, parts.wrist.g, handG];
  var ARM = [70, 14, 180, 946]; // whole arm box
  function groupOf(key) { return /^f\d/.test(key) ? 'hand' : key; }

  var secs = Array.prototype.slice.call(document.querySelectorAll('.ax-sec[data-part]'));
  var intro = document.querySelector('.ax-intro');
  var W = 0, H = 0, horiz = true, wide = true;
  function size() {
    var r = host.getBoundingClientRect();
    W = r.width; H = r.height; wide = W > 760 && W > H; horiz = wide && W > H * 1.15;
    root.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('transform', horiz ? 'matrix(0,-1,1,0,0,320)' : '');
    document.documentElement.classList.toggle('ax-h', horiz);
  }
  function rbox(b) { return horiz ? [b[1], 320 - b[0] - b[2], b[3], b[2]] : b; }
  function camFor(b, cx, cy, mw, mh, cap) {
    var s = Math.min(mw / b[2], mh / b[3], cap || 99);
    return { s: s, x: cx - (b[0] + b[2] / 2) * s, y: cy - (b[1] + b[3] / 2) * s };
  }
  function overview() {
    var b = rbox(ARM);
    return horiz ? camFor(b, W / 2, H * 0.54, W * 0.9, H * 0.6) : camFor(b, W / 2, H * 0.52, W * 0.8, H * 0.86);
  }
  var PAD = { shoulder: 30, bicep: 34, elbow: 24, forearm: 30, hand: 10 };
  function focusCam(g) {
    var fb = focus[g].box, pd = PAD[g] || 0;
    var b = rbox([fb[0] - pd, fb[1], fb[2] + 2 * pd, fb[3]]);
    return wide ? camFor(b, W * 0.26, H * 0.54, W * 0.36, H * 0.62, 5) : camFor(b, W / 2, H * 0.26, W * 0.78, H * 0.34, 6);
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  var state = { key: null };
  function weights() {
    var best = null, bw = 0, gw = {};
    secs.forEach(function (s) {
      var r = s.getBoundingClientRect();
      var w = sm((H * 0.85 - r.top) / (H * 0.45)) * sm((r.bottom - H * 0.15) / (H * 0.45));
      var g = groupOf(s.getAttribute('data-part'));
      gw[g] = Math.max(gw[g] || 0, w);
      s.style.opacity = reduce ? 1 : (0.15 + 0.85 * w).toFixed(3);
      if (w > bw) { bw = w; best = s; }
    });
    return { best: best, bw: bw, gw: gw };
  }

  var cur = null;
  function frame() {
    var r = weights();
    var key = r.best && r.bw > 0.02 ? r.best.getAttribute('data-part') : null;
    if (key !== state.key) { state.key = key; setActive(key || 'none'); }
    var g = key ? groupOf(key) : null, w = key ? r.gw[g] : 0;
    var o = overview(), f = g ? focusCam(g) : o;
    var t = sm(w);
    var c = { s: lerp(o.s, f.s, t), x: lerp(o.x, f.x, t), y: lerp(o.y, f.y, t) };
    if (!cur || reduce) cur = c; else { var k = 0.22; cur = { s: lerp(cur.s, c.s, k), x: lerp(cur.x, c.x, k), y: lerp(cur.y, c.y, k) }; }
    cam.setAttribute('transform', 'translate(' + cur.x.toFixed(2) + ',' + cur.y.toFixed(2) + ') scale(' + cur.s.toFixed(4) + ')');
    var keep = g ? focus[g].nodes : [];
    allNodes.forEach(function (n) { n.style.opacity = keep.indexOf(n) >= 0 ? 1 : (1 - 0.94 * t).toFixed(3); });
    if (intro) intro.style.opacity = ((1 - sm(-host.parentNode.getBoundingClientRect().top / (H * 0.35))) * (1 - t)).toFixed(3);
    // open the active part in step with the zoom
    Object.keys(parts).forEach(function (k2) { parts[k2].target = parts[k2].targetBase * t; });
    fingers.forEach(function (q) { q.target = q.targetBase * t; q.spreadT = q.spreadBase * t; });
  }

  function setActive(key) {
    var isF = /^f\d/.test(key);
    Object.keys(parts).forEach(function (k) {
      var on = k === key || (k === 'palm' && isF) || (k === 'wrist' && isF);
      parts[k].targetBase = on && k !== 'palm' && k !== 'wrist' ? 1 : 0;
      parts[k].g.classList.toggle('on', on && k !== 'wrist');
    });
    fingers.forEach(function (q) {
      q.targetBase = q.f.key === key ? 1 : 0;
      q.spreadBase = isF ? 1 : 0;
      q.g.classList.toggle('on', q.f.key === key);
      q.g.style.opacity = isF && q.f.key !== key ? 0.55 : 1;
    });
  }

  var last = performance.now();
  function anim(now) {
    var dt = Math.min((now - last) / 1000, 0.05); last = now;
    var k = reduce ? 1 : 1 - Math.exp(-dt * 10);
    frame();
    Object.keys(parts).forEach(function (key) {
      var p = parts[key];
      p.open += ((p.target || 0) - p.open) * k;
      var d = p.d * p.open;
      p.L.setAttribute('transform', 'translate(' + (-d) + ',0)');
      p.R.setAttribute('transform', 'translate(' + d + ',0)');
      p.bolts.style.opacity = 1 - p.open;
      p.inner.style.opacity = 0.3 + 0.7 * p.open;
    });
    fingers.forEach(function (q) {
      q.open += ((q.target || 0) - q.open) * k;
      q.spread += ((q.spreadT || 0) - q.spread) * k;
      q.g.setAttribute('transform', 'translate(' + q.f.bx + ',' + q.f.by + ') rotate(' + (q.f.ang * (1 + 1.2 * q.spread)) + ')');
      q.segs.forEach(function (s, j) { s.setAttribute('transform', 'translate(' + ((j % 2 ? 1 : -1) * 6 * q.open) + ',0)'); });
    });
    requestAnimationFrame(anim);
  }
  setActive('none');
  size();
  window.addEventListener('resize', function () { size(); cur = null; });
  requestAnimationFrame(anim);
})();
