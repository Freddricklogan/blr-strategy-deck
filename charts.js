/* Three small charts, drawn in SVG without libraries. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(t, a, p, txt) {
    var e = document.createElementNS(NS, t);
    for (var k in a) e.setAttribute(k, a[k]);
    if (txt != null) e.textContent = txt;
    if (p) p.appendChild(e);
    return e;
  }
  function $(id) { return document.getElementById(id); }
  var E = '#d98200', C = '#5b93ff', LINE = 'rgba(255,255,255,.18)', GROUND = '#0b173e';

  /* pointer position in the drawing's own units */
  function at(svg, ev) {
    var r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal, k = Math.min(r.width / v.width, r.height / v.height);
    return [(ev.clientX - r.left - (r.width - v.width * k) / 2) / k, (ev.clientY - r.top - (r.height - v.height * k) / 2) / k];
  }
  function draggable(svg, move) {
    var on = false;
    svg.addEventListener('pointerdown', function (e) { on = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} move(at(svg, e)); });
    svg.addEventListener('pointermove', function (e) { if (on) move(at(svg, e)); });
    ['pointerup', 'pointercancel'].forEach(function (t) { svg.addEventListener(t, function () { on = false; }); });
  }
  function keys(node, step) {
    node.addEventListener('keydown', function (e) {
      var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); step(d); }
      if (e.key === 'Home') { e.preventDefault(); step(-1e4); }
      if (e.key === 'End') { e.preventDefault(); step(1e4); }
    });
  }

  /* ---- population, 2000 = 100 ---- */
  (function () {
    var host = $('popChart'); if (!host) return;
    var pts = [
      { y: 2000, e: 0, c: 0, n: 'Our starting point.' },
      { y: 2010, e: -23.8, c: -6.9, n: 'Englewood lost residents more than three times as fast as the city.' },
      { y: 2024, e: -42.3, c: -6.4, n: 'The city has steadied. Englewood, at about 23,200 people, has not.' }
    ];
    var W = 760, H = 380, L = 64, R = 40, T = 24, B = 44, cur = 2;
    function X(y) { return L + (y - 2000) / 24 * (W - L - R); }
    function Y(v) { return T + (-v) / 50 * (H - T - B); }
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'slider', tabindex: 0, 'aria-label': 'Year', 'aria-valuemin': 2000, 'aria-valuemax': 2024 }, host);
    [0, -10, -20, -30, -40, -50].forEach(function (v) {
      el('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: LINE, 'stroke-width': 1 }, svg);
      el('text', { x: L - 12, y: Y(v) + 5, 'text-anchor': 'end', 'font-size': 15 }, svg, v ? '\u2212' + (-v) + '%' : '0%');
    });
    pts.forEach(function (p) { el('text', { x: X(p.y), y: H - 12, 'text-anchor': 'middle', 'font-size': 16 }, svg, p.y); });
    var hair = el('line', { y1: T, y2: H - B, stroke: '#fff', 'stroke-width': 1.5, 'stroke-dasharray': '3 5' }, svg);
    [['c', C], ['e', E]].forEach(function (s) {
      el('polyline', { points: pts.map(function (p) { return X(p.y) + ',' + Y(p[s[0]]); }).join(' '), fill: 'none', stroke: s[1], 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
      pts.forEach(function (p) { p['d' + s[0]] = el('circle', { cx: X(p.y), cy: Y(p[s[0]]), r: 6, fill: s[1], stroke: GROUND, 'stroke-width': 2 }, svg); });
    });
    el('text', { x: X(2016), y: Y(-6.6) - 14, 'font-size': 17, 'font-weight': 600, style: 'fill:#fff' }, svg, 'Chicago');
    el('text', { x: X(2016), y: Y(-31.7) - 16, 'font-size': 17, 'font-weight': 600, style: 'fill:#fff' }, svg, 'Englewood');
    function pct(v) { return v ? '\u2212' + Math.round(-v) + '%' : '0%'; }
    function set(i) {
      cur = Math.max(0, Math.min(pts.length - 1, i));
      var p = pts[cur];
      hair.setAttribute('x1', X(p.y)); hair.setAttribute('x2', X(p.y));
      pts.forEach(function (q, k) { q.de.setAttribute('r', k === cur ? 11 : 6); q.dc.setAttribute('r', k === cur ? 11 : 6); });
      $('popYear').textContent = p.y; $('popE').textContent = pct(p.e); $('popC').textContent = pct(p.c); $('popNote').textContent = p.n;
      svg.setAttribute('aria-valuenow', p.y);
      svg.setAttribute('aria-valuetext', p.y + ': Englewood ' + pct(p.e) + ', Chicago ' + pct(p.c) + ' compared with 2000');
    }
    draggable(svg, function (q) { var b = 0; pts.forEach(function (p, k) { if (Math.abs(X(p.y) - q[0]) < Math.abs(X(pts[b].y) - q[0])) b = k; }); set(b); });
    keys(svg, function (d) { set(cur + d); });
    set(2);
  })();

  /* ---- 100 homes ---- */
  (function () {
    var tabs = $('homeTabs'); if (!tabs) return;
    var Q = [
      { t: 'Housing costs', e: 54, c: 39, x: 'households spend 30% or more of their income on housing.' },
      { t: 'Owners', e: 32, c: 46, x: 'occupied homes are lived in by their owner.' },
      { t: 'Empty homes', e: 25, c: 9, x: 'homes stand empty.' },
      { t: 'Older homes', e: 47, c: 39, x: 'homes were built before 1940.', n: ' Older homes cost more to heat and are more likely to contain lead paint.' }
    ];
    function make(host, color) {
      var svg = el('svg', { viewBox: '0 0 300 324', preserveAspectRatio: 'xMinYMid meet', role: 'img' }, host), dots = [];
      for (var i = 0; i < 100; i++) dots.push(el('circle', { r: 11, cx: 15 + (i % 10) * 30, cy: 15 + Math.floor(i / 10) * 30 }, svg));
      return function (n, label) {
        svg.setAttribute('aria-label', label);
        var rows = Math.ceil(n / 10);
        dots.forEach(function (d, i) {
          var on = i < n, k = on ? i : i - n;
          /* highlighted homes gather at the top; the rest make way and fill in from the bottom up */
          var x = on ? k % 10 : 9 - ((99 - i) % 10), y = on ? Math.floor(k / 10) : 9 - Math.floor((99 - i) / 10);
          d.setAttribute('cx', 15 + (on ? x : 9 - ((99 - i) % 10)) * 30);
          d.setAttribute('cy', 15 + y * 30 + (on ? 0 : 24));
          d.setAttribute('fill', on ? color : '#8a97c4');
          d.setAttribute('opacity', on ? 1 : .32);
        });
        return rows;
      };
    }
    var dE = make($('dotsE'), E), dC = make($('dotsC'), C);
    function show(i) {
      var q = Q[i];
      Array.prototype.forEach.call(tabs.children, function (b, k) { b.setAttribute('aria-selected', String(k === i)); b.setAttribute('aria-pressed', String(k === i)); });
      dE(q.e, q.e + ' of 100 in Englewood'); dC(q.c, q.c + ' of 100 in Chicago');
      $('hE').textContent = q.e; $('hC').textContent = q.c;
      $('homeText').textContent = 'In Englewood, ' + q.e + ' of every 100 ' + q.x + ' In Chicago as a whole, it is ' + q.c + '.' + (q.n || '');
    }
    Q.forEach(function (q, i) {
      var b = document.createElement('button'); b.className = 'tab'; b.type = 'button'; b.textContent = q.t;
      b.addEventListener('click', function () { show(i); }); tabs.appendChild(b);
    });
    show(0);
  })();

  /* ---- six-month ring ---- */
  (function () {
    var host = $('clock'), P = window.BLR_POSTS; if (!host || !P) return;
    var DAY = 864e5, t0 = Date.UTC(2027, 0, 1), days = 181;
    var M = [['January', 'Who we are', 0, 31], ['February', 'Homes and legacy', 31, 28], ['March', 'Lower bills, local jobs', 59, 31], ['April', 'Fair housing and money', 90, 30], ['May', 'Pass it down', 120, 31], ['June', 'Owning a home', 151, 30]];
    var S = 600, O = S / 2, cur = 10;
    function ang(d) { return (d + .5) / days * 2 * Math.PI * (350 / 360) - Math.PI / 2 + Math.PI / 36; }
    function xy(d, r) { var a = ang(d); return [O + r * Math.cos(a), O + r * Math.sin(a)]; }
    function arc(a, b, r) { var p = xy(a - .5, r), q = xy(b - .5, r); return 'M' + p + 'A' + r + ',' + r + ' 0 0 1 ' + q; }
    var svg = el('svg', { viewBox: '0 0 ' + S + ' ' + S, role: 'slider', tabindex: 0, 'aria-label': 'Week', 'aria-valuemin': 1, 'aria-valuemax': 26 }, host);
    M.forEach(function (m, k) {
      m.band = el('path', { d: arc(m[2] + .8, m[2] + m[3] - .8, 278), fill: 'none', stroke: 'rgba(255,255,255,.22)', 'stroke-width': 26 }, svg);
      var id = 'mth' + k, low = k > 1 && k < 4, a = m[2] + .8, b = m[2] + m[3] - .8, p, q, r = low ? 283 : 273;
      if (low) { p = xy(b, r); q = xy(a, r); } else { p = xy(a, r); q = xy(b, r); }
      el('path', { id: id, d: 'M' + p + 'A' + r + ',' + r + ' 0 0 ' + (low ? 0 : 1) + ' ' + q, fill: 'none' }, svg);
      m.label = el('text', { 'font-size': 16, 'font-weight': 700, style: 'fill:#fff' }, svg);
      var tp = el('textPath', { href: '#' + id, startOffset: '50%', 'text-anchor': 'middle' }, m.label, m[0]);
      tp.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', '#' + id);
    });
    [[236, 'I'], [204, 'L']].forEach(function (r) { el('circle', { cx: O, cy: O, r: r[0], fill: 'none', stroke: LINE, 'stroke-width': 1 }, svg); });
    var wedge = el('path', { fill: 'rgba(255,192,98,.2)' }, svg);
    var hand = el('line', { x1: O, y1: O, stroke: '#ffc062', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
    var dots = P.map(function (p) {
      var d = Math.round((Date.parse(p[0] + 'T00:00:00Z') - t0) / DAY), letter = p[2] === "Congressman's letter", list = [];
      if (p[1] !== 1) { var a = xy(d, 236); list.push(el('circle', { cx: a[0], cy: a[1], r: 5, fill: E }, svg)); }
      if (p[1] !== 0) { var b = xy(d, 204); if (letter) el('circle', { cx: b[0], cy: b[1], r: 11, fill: 'none', stroke: '#fff', 'stroke-width': 2 }, svg); list.push(el('circle', { cx: b[0], cy: b[1], r: letter ? 7 : 5, fill: C }, svg)); }
      return { d: d, p: p, dots: list };
    });
    el('circle', { cx: O, cy: O, r: 104, fill: GROUND, stroke: LINE }, svg);
    var c1 = el('text', { x: O, y: O - 26, 'text-anchor': 'middle', 'font-size': 19 }, svg, 'Week of');
    var c2 = el('text', { x: O, y: O + 14, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, style: 'fill:#fff' }, svg);
    var c3 = el('text', { x: O, y: O + 44, 'text-anchor': 'middle', 'font-size': 18 }, svg);
    var knob = el('circle', { r: 13, fill: '#ffc062', stroke: GROUND, 'stroke-width': 3 }, svg);
    function lab(d) { var x = new Date(t0 + d * DAY); return M[x.getUTCMonth()][0].slice(0, 3) + ' ' + x.getUTCDate(); }
    /* weeks run Monday to Sunday; Jan 1, 2027 is a Friday */
    function wk(d) { return Math.floor((d + 4) / 7); }
    var last = wk(days - 1), w = -1;
    function set(n) {
      n = Math.max(0, Math.min(last, n)); if (n === w) return; w = n;
      var a = Math.max(0, n * 7 - 4), b = Math.min(days - 1, n * 7 + 2), mid = (a + b) / 2, k = 0;
      while (k < 5 && Math.min(a + 3, b) >= M[k + 1][2]) k++;
      var p1 = xy(a - .5, 252), p2 = xy(b + .5, 252);
      wedge.setAttribute('d', 'M' + O + ',' + O + 'L' + p1 + 'A252,252 0 0 1 ' + p2 + 'Z');
      var h = xy(mid, 160); hand.setAttribute('x2', h[0]); hand.setAttribute('y2', h[1]); knob.setAttribute('cx', h[0]); knob.setAttribute('cy', h[1]);
      M.forEach(function (m, j) { m.band.setAttribute('stroke', j === k ? '#d98200' : 'rgba(255,255,255,.16)'); });
      var ul = $('ckList'); ul.innerHTML = ''; var cnt = 0;
      dots.forEach(function (o) {
        var on = o.d >= a && o.d <= b;
        o.dots.forEach(function (c) { c.setAttribute('opacity', on ? 1 : .55); });
        if (!on) return; cnt++;
        var li = document.createElement('li'), i = document.createElement('i'), s = document.createElement('span'), t = document.createElement('div');
        i.className = 'sw' + (o.p[1] === 1 ? ' c' : ''); s.textContent = lab(o.d); t.textContent = o.p[3]; li.append(i, s, t); ul.appendChild(li);
      });
      if (!cnt) { var li = document.createElement('li'); li.style.display = 'block'; li.textContent = 'Set-up week: accounts secured and the first two weeks of posts cleared.'; ul.appendChild(li); }
      c1.textContent = n ? 'Week of' : 'From'; c2.textContent = lab(a); c3.textContent = cnt + (cnt === 1 ? ' post' : ' posts');
      $('ckMonth').textContent = M[k][0]; $('ckTheme').textContent = M[k][1];
      svg.setAttribute('aria-valuenow', n + 1); svg.setAttribute('aria-valuetext', 'Week of ' + lab(a) + ', ' + M[k][1] + ', ' + cnt + ' posts');
    }
    draggable(svg, function (q) {
      var a = Math.atan2(q[1] - O, q[0] - O) + Math.PI / 2 - Math.PI / 36; while (a < -Math.PI / 36) a += 2 * Math.PI;
      set(wk(Math.max(0, Math.min(days - 1, Math.floor(a / (2 * Math.PI) * 360 / 350 * days)))));
    });
    keys(svg, function (d) { set(w + d); });
    set(2);
  })();
})();
