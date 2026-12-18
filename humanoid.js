/* Home: an original humanoid drawn as a 3D blueprint in black and white.
   Scrolling assembles it, explodes it, zooms into each system and puts it back together.
   No libraries: a small wireframe renderer on a 2D canvas. */
(function () {
  'use strict';
  var stage = document.getElementById('hmstage'), bg = false;
  if (!stage && document.body.getAttribute('data-page') === 'about') return; // the About page has its own arm
  if (!stage) { // other pages: a faint, slowly turning blueprint behind the content
    bg = true;
    stage = document.createElement('div'); stage.className = 'hm-bg'; stage.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(stage, document.body.firstChild);
  }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv = document.createElement('canvas');
  cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', 'Blueprint of an original humanoid robot that comes apart into its systems as you scroll');
  stage.appendChild(cv);
  var ctx = cv.getContext('2d');
  function ink(a) { // white lines on the dark theme, near-black on the bright theme
    var light = document.documentElement.getAttribute('data-theme') === 'light';
    return light ? 'rgba(20,20,26,' + a + ')' : 'rgba(255,255,255,' + a + ')';
  }

  /* ---------- geometry ---------- */
  var parts = [];
  function P(group, label, ex) { var p = { g: group, label: label || '', ex: ex || [0, 0, 0], s: [], c: [0, 0, 0] }; parts.push(p); return p; }
  function seg(p, a, b) { p.s.push(a[0], a[1], a[2], b[0], b[1], b[2]); }
  function poly(p, pts, closed) { for (var i = 0; i < pts.length - 1; i++) seg(p, pts[i], pts[i + 1]); if (closed) seg(p, pts[pts.length - 1], pts[0]); }
  function ax(axis, c, u, v, w) {
    if (axis === 'z') return [c[0] + u, c[1] + v, c[2] + w];
    if (axis === 'x') return [c[0] + w, c[1] + v, c[2] + u];
    return [c[0] + u, c[1] + w, c[2] + v];
  }
  function rrect(w, h, r, n) {
    var pts = [], cs = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90], [-w / 2 + r, -h / 2 + r, 180], [w / 2 - r, -h / 2 + r, 270]];
    cs.forEach(function (q) { for (var i = 0; i <= n; i++) { var a = (q[2] + 90 * i / n) * Math.PI / 180; pts.push([q[0] + r * Math.cos(a), q[1] + r * Math.sin(a)]); } });
    return pts;
  }
  function ring(p, c, r, axis, n) {
    var pts = []; n = n || 18;
    for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; pts.push(ax(axis, [0, 0, 0], r * Math.cos(a), r * Math.sin(a), 0)); }
    poly(p, pts.map(function (q) { return [q[0] + c[0], q[1] + c[1], q[2] + c[2]]; }), true);
  }
  function rbox(p, c, w, h, d, r, axis, opt) {
    axis = axis || 'z'; opt = opt || {};
    var o = rrect(w, h, Math.min(r, w / 2 - 0.01, h / 2 - 0.01), 4);
    [-d / 2, d / 2].forEach(function (z) { poly(p, o.map(function (q) { return ax(axis, c, q[0], q[1], z); }), true); });
    [0, 5, 10, 15].forEach(function (i) { seg(p, ax(axis, c, o[i][0], o[i][1], -d / 2), ax(axis, c, o[i][0], o[i][1], d / 2)); });
    if (opt.inset) {
      var k = opt.inset, o2 = rrect(w - k * 2, h - k * 2, Math.max(1, r - k), 3);
      poly(p, o2.map(function (q) { return ax(axis, c, q[0], q[1], d / 2 + 0.01); }), true);
    }
    if (opt.mid) poly(p, o.map(function (q) { return ax(axis, c, q[0], q[1], 0); }), true);
    if (opt.bolts) opt.bolts.forEach(function (b) { ring(p, ax(axis, c, b[0], b[1], d / 2 + 0.01), 0.9, axis, 6); });
    p.c = c;
  }
  function cyl(p, c, r, len, axis, opt) {
    opt = opt || {};
    var a0 = ax(axis, c, 0, 0, -len / 2), a1 = ax(axis, c, 0, 0, len / 2);
    ring(p, a0, r, axis, 22); ring(p, a1, r, axis, 22);
    if (opt.hub) { ring(p, a1, r * 0.45, axis, 14); ring(p, a0, r * 0.45, axis, 14); }
    if (opt.mid) ring(p, c, r * 1.04, axis, 22);
    for (var i = 0; i < 6; i++) { var a = i / 6 * Math.PI * 2; seg(p, ax(axis, c, r * Math.cos(a), r * Math.sin(a), -len / 2), ax(axis, c, r * Math.cos(a), r * Math.sin(a), len / 2)); }
    if (opt.bolts) for (var j = 0; j < opt.bolts; j++) { var b = j / opt.bolts * Math.PI * 2; ring(p, ax(axis, c, r * 0.72 * Math.cos(b), r * 0.72 * Math.sin(b), len / 2 + 0.01), 0.7, axis, 6); }
    if (!p.c[0] && !p.c[1] && !p.c[2]) p.c = c;
  }
  function cable(p, pts) {
    var out = [];
    for (var i = 0; i < pts.length - 1; i++) for (var t = 0; t < 1; t += 0.125) {
      var a = pts[i], b = pts[i + 1];
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * 1.5, a[2] + (b[2] - a[2]) * t]);
    }
    out.push(pts[pts.length - 1]); poly(p, out, false);
  }

  /* head: perception */
  var h;
  h = P('head', 'Neck actuator', [0, 18, 0]); cyl(h, [0, 151, 0], 5, 10, 'y', { mid: 1 });
  h = P('head', 'Head shell', [0, 30, 0]); rbox(h, [0, 168, 0], 38, 22, 26, 8, 'z', { inset: 2.2, mid: 1 });
  h = P('head', 'Depth camera', [0, 30, 26]); rbox(h, [0, 168, 13.6], 30, 7, 2.4, 3, 'z');
  [-10, 0, 10].forEach(function (x) { ring(h, [x, 168, 14.9], x ? 2.2 : 1.4, 'z', 16); });
  h = P('head', 'LiDAR', [0, 58, 0]); cyl(h, [0, 183, 0], 7.5, 5, 'y', { hub: 1, mid: 1 });
  h = P('head', 'IMU board', [22, 30, 0]); rbox(h, [0, 168, -4], 12, 8, 1.2, 1, 'z');
  /* torso: compute and learning */
  var t;
  t = P('torso', 'Chest shell', [0, 0, 34]); rbox(t, [0, 124, 0], 46, 40, 24, 10, 'z', { inset: 3, bolts: [[-18, 14], [18, 14], [-18, -14], [18, -14]] });
  t = P('torso', 'Compute module', [0, 6, 64]); rbox(t, [0, 126, 2], 24, 18, 4, 2, 'z', { inset: 1.5 }); for (var i = -8; i <= 8; i += 4) seg(t, [i, 118, 4.1], [i, 134, 4.1]);
  t = P('torso', 'Battery pack', [0, 0, -40]); rbox(t, [0, 120, -15], 28, 28, 8, 3, 'z', { inset: 2, mid: 1 });
  t = P('torso', 'Spine', [0, 0, -24]); cyl(t, [0, 108, -10], 3, 56, 'y'); for (var k = 84; k <= 132; k += 8) ring(t, [0, k, -10], 4.2, 'y', 12);
  t = P('torso', 'Abdomen', [0, -12, 14]); rbox(t, [0, 98, 0], 34, 14, 20, 6, 'z', { inset: 2 });
  t = P('torso', 'Pelvis', [0, -22, 0]); rbox(t, [0, 84, 0], 40, 12, 22, 5, 'z', { mid: 1 });
  t = P('torso', 'Harness', [0, 0, -30]); cable(t, [[0, 132, -10], [14, 138, -8], [27, 139, -2]]); cable(t, [[0, 132, -10], [-14, 138, -8], [-27, 139, -2]]); cable(t, [[0, 90, -10], [8, 82, -6], [11, 76, -2]]);
  /* arms: hardware and manipulation */
  function arm(sx, side) {
    var g = side > 0 ? 'arm' : 'armL', w = side > 0 ? 'wrist' : 'armL', a;
    a = P(g, 'Shoulder actuator', [side * 30, 6, 0]); cyl(a, [sx, 139, 0], 8, 10, 'x', { hub: 1, bolts: 6 });
    a = P(g, 'Upper arm', [side * 44, 0, 0]); rbox(a, [sx + side * 2, 119, 0], 12, 28, 13, 5, 'z', { inset: 1.6 });
    a = P(g, 'Elbow servo', [side * 52, -8, 0]); cyl(a, [sx + side * 2, 101, 0], 6, 15, 'x', { hub: 1, bolts: 4 });
    a = P(g, 'Forearm', [side * 58, -18, 0]); rbox(a, [sx + side * 2, 85, 0], 10, 26, 11, 4, 'z', { inset: 1.4 }); seg(a, [sx + side * 2 - 2, 74, 5.6], [sx + side * 2 - 2, 96, 5.6]);
    a = P(w, 'Wearable band', [side * 64, -30, 8]); cyl(a, [sx + side * 2, 70, 0], 6.8, 5, 'y', { mid: 1 }); rbox(a, [sx + side * 2, 70, 7], 7, 5, 2, 1.2, 'z');
    a = P(w, 'Palm', [side * 64, -40, 0]); rbox(a, [sx + side * 2, 61, 0], 11, 10, 6, 2.4, 'z', { inset: 1 });
    a = P(w, 'Fingers', [side * 64, -52, 0]);
    [-3.6, 0, 3.6].forEach(function (o) { rbox(a, [sx + side * 2 + o, 51.5, 0], 2.6, 8, 3, 1.1, 'z'); rbox(a, [sx + side * 2 + o, 45, 0.6], 2.3, 5, 2.6, 1, 'z'); });
    a.c = [sx + side * 2, 48, 0];
  }
  arm(26, 1); arm(-26, -1);
  /* legs: locomotion */
  function leg(sx, side) {
    var g = side > 0 ? 'leg' : 'legL', l;
    l = P(g, 'Hip actuator', [side * 18, -30, 0]); cyl(l, [sx, 76, 0], 7, 12, 'x', { hub: 1, bolts: 6 });
    l = P(g, 'Thigh', [side * 22, -40, 0]); rbox(l, [sx, 58, 0], 14, 28, 14, 6, 'z', { inset: 1.8 });
    l = P(g, 'Knee servo', [side * 26, -50, 0]); cyl(l, [sx, 41, 0], 6, 16, 'x', { hub: 1, bolts: 4 });
    l = P(g, 'Shin', [side * 28, -60, 0]); rbox(l, [sx, 25, 0], 11, 26, 11, 4.5, 'z', { inset: 1.5 });
    l = P(g, 'Linear actuator', [side * 28, -60, -20]); cyl(l, [sx, 30, -8], 2.2, 16, 'y'); cyl(l, [sx, 18, -8], 1.2, 10, 'y');
    l = P(g, 'Ankle', [side * 30, -70, 0]); cyl(l, [sx, 9, 0], 4, 12, 'x');
    l = P(g, 'Foot', [side * 30, -78, 10]); rbox(l, [sx, 2.5, 3], 14, 5, 26, 2, 'z', { mid: 1 }); seg(l, [sx - 7, 0, 14], [sx + 7, 0, 14]);
  }
  leg(11, 1); leg(-11, -1);
  parts.forEach(function (p) { p.s = new Float32Array(p.s); });
  var GROUPS = { head: ['head'], torso: ['torso'], arm: ['arm', 'wrist'], wrist: ['wrist'], leg: ['leg'] };

  /* ---------- scroll keyframes, one per panel ---------- */
  var KF = {
    intro:   { ex: 0, fe: 0, z: 1.0, tgt: [0, 96, 0], yaw: -28, pitch: 8, f: null },
    explode: { ex: 1, fe: 0, z: 0.62, tgt: [0, 96, 0], yaw: 34, pitch: 12, f: null },
    head:    { ex: 0.35, fe: 1, z: 2.5, tgt: [0, 176, 8], yaw: -32, pitch: 10, f: 'head' },
    torso:   { ex: 0.35, fe: 1, z: 1.75, tgt: [0, 118, 10], yaw: 38, pitch: 6, f: 'torso' },
    arm:     { ex: 0.35, fe: 1, z: 1.55, tgt: [70, 100, 0], yaw: -48, pitch: 6, f: 'arm' },
    wrist:   { ex: 0.35, fe: 1, z: 2.9, tgt: [92, 48, 6], yaw: -28, pitch: 10, f: 'wrist' },
    leg:     { ex: 0.35, fe: 1, z: 1.45, tgt: [30, 20, 0], yaw: 40, pitch: 4, f: 'leg' },
    outro:   { ex: 0, fe: 0, z: 1.0, tgt: [0, 96, 0], yaw: 22, pitch: 8, f: null }
  };
  var blocks = Array.prototype.slice.call(document.querySelectorAll('.hm-block'));
  var keys = blocks.map(function (b) { return b.getAttribute('data-k'); });

  /* ---------- render ---------- */
  var W = 0, H = 0, dpr = 1, wide = true;
  function size() {
    var r = stage.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height; wide = W > 760 && W > H;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  }
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mix(A, B, t) {
    var o = {}; ['ex', 'fe', 'z', 'yaw', 'pitch'].forEach(function (k) { o[k] = lerp(A[k], B[k], t); });
    o.tgt = [0, 1, 2].map(function (i) { return lerp(A.tgt[i], B.tgt[i], t); });
    o.f = t < 0.5 ? A.f : B.f;
    o.fa = A.f && B.f ? 1 : A.f ? 1 - t : B.f ? t : 0;
    return o;
  }
  function state() {
    if (bg) { var s0 = mix(KF.intro, KF.intro, 0); s0.yaw = -28 + window.scrollY * 0.04; return { s: s0, pos: 0 }; }
    var mid = H * 0.5, pos = 0;
    for (var i = 0; i < blocks.length; i++) {
      var r = blocks[i].getBoundingClientRect(), c = r.top + r.height / 2;
      if (c <= mid) pos = i + Math.min(1, (mid - c) / r.height);
    }
    pos = Math.max(0, Math.min(blocks.length - 1, pos));
    var i0 = Math.floor(pos), i1 = Math.min(blocks.length - 1, i0 + 1), t = sm((pos - i0 - 0.25) / 0.5);
    return { s: mix(KF[keys[i0]], KF[keys[i1]], t), pos: pos };
  }
  var cur = null, t0 = performance.now();
  function draw(now) {
    var st = state(), S = st.s;
    if (!cur || reduce) cur = S;
    else { var k = 0.14; cur = mix(cur, S, k); cur.f = S.f; cur.fa = lerp(cur.fa, S.fa, k); }
    var idle = reduce ? 0 : bg ? ((now - t0) / 1000) * 4 : Math.sin((now - t0) / 4200) * 6;
    var yaw = (cur.yaw + idle) * Math.PI / 180, pitch = cur.pitch * Math.PI / 180;
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    var cx = bg ? W * (wide ? 0.8 : 0.62) : wide ? W * 0.3 : W * 0.5, cyy = bg ? H * 0.54 : wide ? H * 0.53 : H * 0.36;
    var F = 520;
    var focusSet = cur.f ? GROUPS[cur.f] : null;
    var base = bg ? H * 0.82 / 200 : Math.min((wide ? W * 0.5 : W * 0.9) / 150, (wide ? H * 0.86 : H * 0.6) / 200);
    var unit = base * cur.z, tg = cur.tgt;
    if (cur.f && cur.fa > 0) {
      var fs = GROUPS[cur.f], mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
      parts.forEach(function (p) {
        if (fs.indexOf(p.g) < 0) return;
        var e2 = cur.ex + cur.fe * 0.55 * cur.fa;
        for (var q = 0; q < p.s.length; q += 3) for (var d = 0; d < 3; d++) { var v = p.s[q + d] + p.ex[d] * e2; if (v < mn[d]) mn[d] = v; if (v > mx[d]) mx[d] = v; }
      });
      var ctr = [0, 1, 2].map(function (d) { return (mn[d] + mx[d]) / 2; });
      var sz = Math.max(mx[0] - mn[0], mx[1] - mn[1], (mx[2] - mn[2]) * 0.8, 20);
      var fu = Math.min(wide ? W * 0.4 : W * 0.8, wide ? H * 0.66 : H * 0.42) / sz;
      unit = unit + (fu - unit) * cur.fa;
      tg = [0, 1, 2].map(function (d) { return cur.tgt[d] + (ctr[d] - cur.tgt[d]) * cur.fa; });
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    var labels = [];
    for (var pi = 0; pi < parts.length; pi++) {
      var p = parts[pi], inF = focusSet && focusSet.indexOf(p.g) >= 0;
      var e = cur.ex + (inF ? cur.fe * 0.55 * cur.fa : 0);
      var ox = p.ex[0] * e, oy = p.ex[1] * e, oz = p.ex[2] * e;
      var alpha = focusSet ? (inF ? 1 : 1 - 0.9 * cur.fa) : 0.82;
      ctx.strokeStyle = ink(inF ? 0.95 : alpha * 0.82);
      ctx.lineWidth = inF ? 1.3 : 1;
      ctx.beginPath();
      var s = p.s;
      for (var j = 0; j < s.length; j += 3) {
        var x = s[j] + ox - tg[0], y = s[j + 1] + oy - tg[1], z = s[j + 2] + oz - tg[2];
        var x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
        var y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
        var w = F / (F - z2), X = cx + x1 * unit * w, Y = cyy - y2 * unit * w;
        if ((j / 3) % 2 === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
      }
      ctx.stroke();
      if (inF && cur.fa > 0.6 && p.label) {
        var c = p.c, X0 = c[0] + ox - tg[0], Y0 = c[1] + oy - tg[1], Z0 = c[2] + oz - tg[2];
        var xa = X0 * cy + Z0 * sy, za = -X0 * sy + Z0 * cy, ya = Y0 * cp - za * sp, zb = Y0 * sp + za * cp, ww = F / (F - zb);
        labels.push([cx + xa * unit * ww, cyy - ya * unit * ww, p.label, (cur.fa - 0.6) / 0.4]);
      }
    }
    ctx.font = '500 11px ui-monospace,Menlo,monospace';
    labels.sort(function (a, b) { return a[1] - b[1]; });
    var lastY = -99;
    labels.forEach(function (L) {
      var ty = Math.max(L[1] - 4, lastY + 18); lastY = ty;
      var right = L[0] < cx, tx = right ? L[0] - 80 : L[0] + 80;
      tx = Math.max(130, Math.min((wide ? W * 0.52 : W) - 130, tx));
      ctx.globalAlpha = Math.min(1, L[3]);
      ctx.strokeStyle = ink(0.6); ctx.fillStyle = ink(0.92); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(L[0], L[1], 2.2, 0, 6.29); ctx.moveTo(L[0], L[1]); ctx.lineTo(tx, ty); ctx.lineTo(tx + (right ? -6 : 6), ty); ctx.stroke();
      ctx.textAlign = right ? 'right' : 'left'; ctx.fillText(L[2].toUpperCase(), tx + (right ? -10 : 10), ty + 4);
      ctx.globalAlpha = 1;
    });
    blocks.forEach(function (b, i) { var pn = b.querySelector('.hm-panel'); if (pn) pn.style.opacity = reduce ? 1 : Math.max(0, 1 - Math.abs(st.pos - i) * 1.8).toFixed(3); });
    if (!reduce) requestAnimationFrame(draw);
  }
  size();
  window.addEventListener('resize', function () { size(); if (reduce) draw(performance.now()); });
  if (reduce) window.addEventListener('scroll', function () { draw(performance.now()); }, { passive: true });
  requestAnimationFrame(draw);
})();
