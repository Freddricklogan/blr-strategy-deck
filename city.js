/* A neighborhood that turns. Solid shapes stand for what is there now; the 160 see-through homes stand for the
   160 vacant sites the proposed plan would prepare. A sketch, not a map. Canvas 2D, no libraries. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, cv = $('city'); if (!cv) return;
  var ctx = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, SITES = 160;
  var yaw = .62, pitch = .56, spin = !calm, on = false, pick = 0, rise = 1, t0 = 0, last = 0, drag = null;

  /* ---- lay out blocks of lots ---- */
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var things = [], pads = [], lots = [], BX = 3, BZ = 5, N = 9, LW = 1, LD = 1.9, ST = 1.3, bw = N * LW, bd = LD * 2 + .5;
  for (var i = 0; i < BX; i++) for (var j = 0; j < BZ; j++) {
    var ox = (i - (BX - 1) / 2) * (bw + ST), oz = (j - (BZ - 1) / 2) * (bd + ST); pads.push([ox - bw / 2 - .2, oz - bd / 2 - .2, ox + bw / 2 + .2, oz + bd / 2 + .2]);
    for (var r = 0; r < 2; r++) for (var k = 0; k < N; k++) lots.push({ x: ox - bw / 2 + (k + .5) * LW, z: oz + (r ? 1 : -1) * (LD / 2 + .25), i: i, j: j, k: k, r: r, f: r });
  }
  /* shops face the middle street; apartment buildings stand on corners */
  lots.forEach(function (l) {
    if (l.j === 2 && l.r === 0 && l.k % 2 === 0) { l.kind = 2; }
    else if ((l.k === 0 || l.k === N - 1) && rnd() < .22) l.kind = 1;
  });
  var free = lots.filter(function (l) { return l.kind == null; });
  for (i = free.length - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); var q = free[i]; free[i] = free[j]; free[j] = q; }
  free.forEach(function (l, n) { l.kind = n < SITES ? 3 : 0; });
  free.slice(0, SITES).sort(function (a, b) { return (a.x + a.z * .6) - (b.x + b.z * .6); }).forEach(function (l, n) { l.order = n; });
  lots.forEach(function (l) {
    var s = l.kind === 1 ? [.92, 1.55, 2.3 + rnd() * 1.1, 0] : l.kind === 2 ? [1.1, 1.4, 1, 0] : [.76, 1.3, .8 + (l.kind === 3 ? 0 : rnd() * .2), .55];
    things.push({ x: l.x, z: l.z, w: s[0] / 2, d: s[1] / 2, h: s[2], g: s[3], kind: l.kind, order: l.order || 0 });
  });

  /* ---- draw ---- */
  var W, H, S, cy, sy, cp, sp;
  function size() { var b = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!b.width) return false; W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); return true; }
  function P(x, y, z) { var a = x * cy - z * sy, b = x * sy + z * cy; return [W / 2 + a * S, H * .56 + (b * sp - y * cp) * S]; }
  function poly(p, f, s) { ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.closePath(); if (f) { ctx.fillStyle = f; ctx.fill(); } if (s) { ctx.strokeStyle = s; ctx.stroke(); } }
  /* left wall, front wall, roof, for each kind; then the pale set used when something else is selected */
  var TONE = [['#c5cee6', '#e2e8f6', '#7d8bb8'], ['#13235a', '#24387c', '#46589b'], ['#b83c0a', '#e0560f', '#f4a04a']], PALE = ['#e9edf6', '#f3f5fb', '#dde3f0'];
  function solid(o, h, tone, edge) {
    var x0 = o.x - o.w, x1 = o.x + o.w, z0 = o.z - o.d, z1 = o.z + o.d, g = o.g * Math.min(1, h / o.h);
    var c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], nrm = [[0, -1], [1, 0], [0, 1], [-1, 0]], see = o.kind === 3;
    for (var pass = see ? 0 : 1; pass < 2; pass++) for (var i = 0; i < 4; i++) {
      var a = c[i], b = c[(i + 1) % 4], face = nrm[i][0] * sy + nrm[i][1] * cy; if ((face > 0) !== (pass === 1)) continue;
      var lit = nrm[i][0] * cy - nrm[i][1] * sy, p = [P(a[0], 0, a[1]), P(b[0], 0, b[1]), P(b[0], h, b[1])];
      if (g && i % 2 === 0) p.push(P(o.x, h + g, a[1])); p.push(P(a[0], h, a[1])); poly(p, lit > 0 ? tone[1] : tone[0], edge);
    }
    if (!g) return poly(c.map(function (v) { return P(v[0], h, v[1]); }), tone[2], edge);
    var L = [P(x0, h, z0), P(x0, h, z1), P(o.x, h + g, z1), P(o.x, h + g, z0)], R = [P(x1, h, z0), P(x1, h, z1), P(o.x, h + g, z1), P(o.x, h + g, z0)];
    var lf = -sy * sp * g + cp * o.w > 0, rf = sy * sp * g + cp * o.w > 0; /* roof slopes that face us */
    if (see || lf) poly(L, tone[2], edge); if (see || rf) poly(R, tone[3] || tone[2], edge);
  }
  function ease(k) { return k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(1 - k, 3); }
  function draw() {
    if (!W && !size()) return; cy = Math.cos(yaw); sy = Math.sin(yaw); cp = Math.cos(pitch); sp = Math.sin(pitch);
    var hw = BX * (bw + ST) / 2, hd = BZ * (bd + ST) / 2, rad = Math.hypot(hw, hd); S = Math.min(W / (rad * 1.98), H / (rad * 2 * sp + 3.4 * cp));
    ctx.clearRect(0, 0, W, H); ctx.lineJoin = 'round';
    pads.forEach(function (p) { poly([P(p[0], 0, p[1]), P(p[2], 0, p[1]), P(p[2], 0, p[3]), P(p[0], 0, p[3])], '#f1f4fa', '#e3e8f3'); });
    things.forEach(function (o) { o.q = o.x * sy + o.z * cy; }); things.sort(function (a, b) { return a.q - b.q; });
    var up = 0;
    things.forEach(function (o) {
      if (o.kind === 3) {
        var k = ease((rise * (SITES + 34) - o.order) / 34); if (rise * (SITES + 34) - o.order >= 17) up++;
        var strong = pick === 0 || pick === 4, a = strong ? 1 : .4;
        poly([P(o.x - o.w, 0, o.z - o.d), P(o.x + o.w, 0, o.z - o.d), P(o.x + o.w, 0, o.z + o.d), P(o.x - o.w, 0, o.z + o.d)], 'rgba(47,111,237,' + .1 * a + ')', 'rgba(47,111,237,' + .45 * a + ')');
        if (k > .01) { ctx.lineWidth = strong ? 1.1 : .7; solid(o, o.h * k, ['rgba(47,111,237,' + .15 * a + ')', 'rgba(47,111,237,' + .1 * a + ')', 'rgba(47,111,237,' + .26 * a + ')', 'rgba(47,111,237,' + .18 * a + ')'], 'rgba(31,95,224,' + .7 * a + ')'); }
      } else { ctx.lineWidth = .7; var hot = pick === 0 || pick === o.kind + 1; solid(o, o.h, hot ? (pick === 1 ? ['#13235a', '#3a4f94', '#0b173e'] : TONE[o.kind]) : PALE, hot ? 'rgba(11,23,62,.35)' : '#d3daea'); }
    });
    $('cyN').textContent = Math.min(SITES, up); cv.setAttribute('aria-valuenow', Math.round(((yaw * 57.2958) % 360 + 360) % 360));
  }
  function loop(t) {
    if (!on) return; var dt = Math.min(50, t - (last || t)); last = t;
    if (rise < 1) { t0 = t0 || t; rise = Math.min(1, (t - t0) / 3600); }
    if (spin && !drag) yaw += dt * .00016;
    draw(); if (spin || rise < 1 || drag) requestAnimationFrame(loop); else on = 'still';
  }
  function wake() { if (on === 'still' || !on) { on = true; last = 0; requestAnimationFrame(loop); } }
  document.addEventListener('slide', function (e) { if (e.detail === 'initiative') { W = 0; size(); if (!calm) { rise = 0; t0 = 0; } on = false; setTimeout(wake, calm ? 0 : 420); } else on = false; });
  addEventListener('resize', function () { W = 0; if (on) { size(); draw(); } });
  cv.addEventListener('pointerdown', function (e) { drag = [e.clientX, e.clientY, yaw, pitch]; try { cv.setPointerCapture(e.pointerId); } catch (x) {} wake(); });
  cv.addEventListener('pointermove', function (e) { if (!drag) return; yaw = drag[2] + (e.clientX - drag[0]) * .008; pitch = Math.max(.3, Math.min(1.15, drag[3] + (e.clientY - drag[1]) * .004)); });
  ['pointerup', 'pointercancel'].forEach(function (t) { cv.addEventListener(t, function () { drag = null; }); });
  cv.addEventListener('keydown', function (e) { var d = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); yaw += d * .2; if (on === true && spin) return; draw(); } });
  $('cyPlay').textContent = spin ? 'Pause' : 'Play';
  $('cyPlay').onclick = function () { spin = !spin; this.textContent = spin ? 'Pause' : 'Play'; if (spin) wake(); };
  window.BLR_picker('cyList', [
    ['The whole picture', 'A proposed 18-month planning initiative. Residents would help set the priorities through a Community Benefits Plan.'],
    ['Homes people live in now', 'Designed to lower household energy costs, and to make older homes safer and healthier.'],
    ['Apartment buildings', 'Groundwork to renew them, with rent protections to help current residents stay as the neighborhood improves.'],
    ['Local businesses', 'Groundwork to renew them, and to prepare residents for good local jobs.'],
    ['The 160 vacant sites', 'To be prepared for new single-family homes, to help families build wealth through homeownership.']
  ].map(function (a, i) { a.i = i; return a; }), function (a) { return a[0]; }, function (a) { pick = a.i; $('cyX').textContent = a[1]; if (on) draw(); });
  if (location.hash === '#initiative') document.dispatchEvent(new CustomEvent('slide', { detail: 'initiative' }));
  window.BLR_city = function (y, p) { yaw = y; pick = p || 0; rise = 1; spin = false; W = 0; size(); draw(); };
})();
