/* Charts, drawn in SVG without libraries. Drag, point or select; Up and Down move a focused chart. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function $(id) { return document.getElementById(id); }
  function el(t, a, p, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; if (p) p.appendChild(e); return e; }
  var E = '#d9480f', C = '#2f6fed', IG = '#c77700', LI = '#4c4fa3', RULE = '#d9dfee', INK = '#0b173e', AMBER = '#f2a02b', GREY = '#c3cbe0';
  var MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], ML = ['January', 'February', 'March', 'April', 'May', 'June'], DAY = 864e5;
  function utc(m, d) { return Date.UTC(2027, m - 1, d); }
  function lab(t) { var x = new Date(t); return MN[x.getUTCMonth()] + ' ' + x.getUTCDate(); }
  function long(t) { var x = new Date(t); return ML[x.getUTCMonth()] + ' ' + x.getUTCDate(); }
  /* pointer position in the drawing's own units */
  function at(svg, ev) { var r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal, k = Math.min(r.width / v.width, r.height / v.height); return [(ev.clientX - r.left - (r.width - v.width * k) / 2) / k, (ev.clientY - r.top - (r.height - v.height * k) / 2) / k]; }
  function slider(svg, label, min, max, move, step) {
    svg.setAttribute('role', 'slider'); svg.setAttribute('tabindex', 0); svg.setAttribute('aria-label', label); svg.setAttribute('aria-valuemin', min); svg.setAttribute('aria-valuemax', max); svg.classList.add('drag');
    var on = false;
    svg.addEventListener('pointerdown', function (e) { on = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} move(at(svg, e)); });
    svg.addEventListener('pointermove', function (e) { if (on) move(at(svg, e)); });
    ['pointerup', 'pointercancel'].forEach(function (t) { svg.addEventListener(t, function () { on = false; }); });
    svg.addEventListener('keydown', function (e) { var d = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); step(d); } });
  }
  function say(svg, now, text) { svg.setAttribute('aria-valuenow', now); svg.setAttribute('aria-valuetext', text); }
  function pick(g, label, fn) { g.setAttribute('role', 'button'); g.setAttribute('tabindex', 0); g.setAttribute('aria-label', label); g.style.cursor = 'pointer'; g.addEventListener('click', fn); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); fn(); } }); }
  var tip = $('tip');
  function hover(node, text) {
    node.addEventListener('pointerenter', function (e) { tip.textContent = text; tip.classList.add('on'); place(e); });
    node.addEventListener('pointermove', place); node.addEventListener('pointerleave', function () { tip.classList.remove('on'); });
    function place(e) { var w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.min(innerWidth - w - 10, e.clientX + 16) + 'px'; tip.style.top = (e.clientY + 20 + h > innerHeight ? e.clientY - h - 14 : e.clientY + 20) + 'px'; }
  }
  document.addEventListener('slide', function () { tip.classList.remove('on'); });

  /* ---- a drawn block, used in an example post ---- */
  (function () {
    var host = $('block'), svg = el('svg', { viewBox: '0 0 900 420', role: 'group', 'aria-label': 'A block in Englewood' }, host);
    el('rect', { x: 0, y: 352, width: 900, height: 5, fill: INK }, svg);
    function house(g, x, dash) {
      var a = { fill: dash ? '#fff' : '#e6ebf7', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }; if (dash) a['stroke-dasharray'] = '9 8';
      a.d = 'M' + x + ',352V246L' + (x + 48) + ',200L' + (x + 96) + ',246V352Z'; el('path', a, g).setAttribute('class', 'body0');
      if (!dash) { el('rect', { x: x + 18, y: 262, width: 22, height: 26, fill: AMBER }, g); el('rect', { x: x + 56, y: 262, width: 22, height: 26, fill: AMBER }, g); el('rect', { x: x + 37, y: 304, width: 22, height: 48, fill: INK }, g); }
      else { el('path', { d: 'M' + (x + 48) + ',272v36m-18,-18h36', stroke: INK, 'stroke-width': 4, 'stroke-linecap': 'round' }, g); }
    }
    function part(name, title, text, cx, draw) {
      var g = el('g', {}, svg); el('rect', { x: cx[0], y: 90, width: cx[1] - cx[0], height: 318, fill: 'transparent' }, g); draw(g);
      var t = el('text', { x: (cx[0] + cx[1]) / 2, y: 392, 'text-anchor': 'middle', 'font-size': 19 }, g, name), u = el('rect', { x: cx[0] + 10, y: 404, width: cx[1] - cx[0] - 20, height: 5, fill: AMBER, opacity: 0 }, g);
    }
    part('Homes', 'Homes people live in now', 'Lower household energy costs, and older homes that are safer and healthier.', [0, 235], function (g) { house(g, 14); house(g, 124); });
    part('Apartments', 'Apartment buildings', 'Renewed buildings, with rent protections to help current residents stay as the neighborhood improves.', [245, 425], function (g) {
      el('rect', { x: 262, y: 116, width: 146, height: 236, fill: '#e6ebf7', stroke: INK, 'stroke-width': 3 }, g);
      for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) if (!(r === 3 && c === 1)) el('rect', { x: 280 + c * 42, y: 138 + r * 52, width: 26, height: 30, fill: (r + c) % 3 ? AMBER : '#fff', stroke: INK, 'stroke-width': 1.5 }, g);
      el('rect', { x: 320, y: 300, width: 30, height: 52, fill: INK }, g);
    });
    part('Businesses', 'Local businesses', 'Groundwork to renew businesses, and to prepare residents for good local jobs.', [435, 625], function (g) {
      el('rect', { x: 450, y: 216, width: 160, height: 136, fill: '#e6ebf7', stroke: INK, 'stroke-width': 3 }, g);
      for (var i = 0; i < 5; i++) el('path', { d: 'M' + (446 + i * 33.6) + ',240h33.6v22a16.8,14 0 0 1 -33.6,0z', fill: i % 2 ? '#fff' : E, stroke: INK, 'stroke-width': 2 }, g);
      el('rect', { x: 466, y: 290, width: 70, height: 40, fill: AMBER, stroke: INK, 'stroke-width': 1.5 }, g); el('rect', { x: 558, y: 290, width: 34, height: 62, fill: INK }, g);
    });
    part('160 vacant sites', 'Sites now vacant', 'Preparation of 160 sites, now vacant, for new single-family homes that help families build wealth through homeownership.', [635, 895], function (g) { house(g, 660, 1); house(g, 776, 1); });
    
  })();

  /* ---- population, 2000 = 0 ---- */
  (function () {
    var pts = [{ y: 2000, e: 0, c: 0, n: 'Our starting point.' }, { y: 2010, e: -23.8, c: -6.9, n: 'Englewood lost residents more than three times as fast as the city.' }, { y: 2024, e: -42.3, c: -6.4, n: 'The city has steadied. Englewood, at about 23,200 people, has not.' }];
    var W = 860, H = 420, L = 66, R = 120, T = 20, B = 44, cur = 2;
    function X(y) { return L + (y - 2000) / 24 * (W - L - R); } function Y(v) { return T + (-v) / 50 * (H - T - B); }
    function pct(v) { return v ? '\u2212' + Math.round(-v) + '%' : '0%'; }
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H }, $('popChart'));
    [0, -10, -20, -30, -40, -50].forEach(function (v) { el('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: v ? RULE : '#8f9abb', 'stroke-width': 1.5 }, svg); el('text', { x: L - 12, y: Y(v) + 6, 'text-anchor': 'end', 'font-size': 17 }, svg, v ? '\u2212' + (-v) + '%' : '0%'); });
    el('polygon', { points: pts.map(function (p) { return X(p.y) + ',' + Y(p.c); }).concat(pts.slice().reverse().map(function (p) { return X(p.y) + ',' + Y(p.e); })).join(' '), fill: E, opacity: .09 }, svg);
    var hair = el('line', { y1: T, y2: H - B, stroke: INK, 'stroke-width': 1.5 }, svg);
    pts.forEach(function (p) { p.t = el('text', { x: X(p.y), y: H - 12, 'text-anchor': 'middle', 'font-size': 18 }, svg, p.y); });
    [['c', C, 'Chicago'], ['e', E, 'Englewood']].forEach(function (s) {
      el('polyline', { points: pts.map(function (p) { return X(p.y) + ',' + Y(p[s[0]]); }).join(' '), fill: 'none', stroke: s[1], 'stroke-width': 4, 'stroke-linejoin': 'round' }, svg);
      pts.forEach(function (p) { p['d' + s[0]] = el('circle', { cx: X(p.y), cy: Y(p[s[0]]), fill: s[1], stroke: '#fff', 'stroke-width': 3 }, svg); });
      el('text', { x: W - R + 20, y: Y(pts[2][s[0]]) + 6, 'font-size': 18, 'font-weight': 600, 'class': 't' }, svg, s[2]);
    });
    function set(i) {
      cur = Math.max(0, Math.min(2, i)); var p = pts[cur]; hair.setAttribute('x1', X(p.y)); hair.setAttribute('x2', X(p.y));
      pts.forEach(function (q, k) { q.de.setAttribute('r', k === cur ? 11 : 7); q.dc.setAttribute('r', k === cur ? 11 : 7); q.t.setAttribute('font-weight', k === cur ? 700 : 400); });
      $('popYear').textContent = p.y; $('popE').textContent = pct(p.e); $('popC').textContent = pct(p.c); $('popNote').textContent = p.n; say(svg, p.y, p.y + ': Englewood ' + pct(p.e) + ', Chicago ' + pct(p.c) + ' compared with 2000');
    }
    /* plays once when the slide opens: the lines draw from 2000 to 2024 */
    var cp = el('clipPath', { id: 'popClip' }, el('defs', {}, svg)), cr = el('rect', { x: 0, y: 0, width: W, height: H }, cp), run = 0, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    svg.querySelectorAll('polyline,polygon,circle').forEach(function (e) { e.setAttribute('clip-path', 'url(#popClip)'); });
    function play() {
      if (calm) return set(2); var id = ++run, t0 = null; set(0);
      requestAnimationFrame(function step(t) { if (id !== run) { cr.setAttribute('width', W); return; } t0 = t0 || t; var k = Math.min(1, (t - t0) / 2600), y = 2000 + 24 * k; cr.setAttribute('width', k < 1 ? X(y) + 12 : W); var at = y >= 2024 ? 2 : y >= 2010 ? 1 : 0; if (at !== cur) set(at); if (k < 1) requestAnimationFrame(step); });
    }
    $('popPlay').onclick = play; var seen = false; document.addEventListener('slide', function (e) { if (e.detail === 'people') { if (!seen) { seen = true; play(); } } else run++; });
    slider(svg, 'Year', 2000, 2024, function (q) { run++; cr.setAttribute('width', W); var b = 0; pts.forEach(function (p, k) { if (Math.abs(X(p.y) - q[0]) < Math.abs(X(pts[b].y) - q[0])) b = k; }); set(b); }, function (d) { set(cur + d); });
    set(2);
  })();

  /* ---- 100 people, homes or households ---- */
  (function () {
    var Q = [
      { t: 'Owners', e: 32, c: 46, x: 'occupied homes are lived in by their owner.' },
      { t: 'Housing costs', e: 54, c: 39, x: 'households spend 30% or more of their income on housing.' },
      { t: 'Out of work', e: 23, c: 8, x: 'people in the labor force are unemployed.' },
      { t: 'Empty homes', e: 25, c: 9, x: 'homes stand empty.' },
      { t: 'Older homes', e: 47, c: 39, x: 'homes were built before 1940.', n: ' Older homes are more likely to contain lead paint.' }
    ];
    function make(host, color) {
      var svg = el('svg', { viewBox: '0 0 300 326', preserveAspectRatio: 'xMinYMid meet', role: 'img' }, host), dots = [];
      for (var i = 0; i < 100; i++) dots.push(el('circle', { r: 11.5 }, svg));
      return function (n, label) {
        svg.setAttribute('aria-label', label);
        dots.forEach(function (d, i) {
          var on = i < n, j = 99 - i; /* counted dots gather at the top; the rest make way below a small gap */
          d.setAttribute('cx', 15 + (on ? i % 10 : 9 - j % 10) * 30); d.setAttribute('cy', 15 + (on ? Math.floor(i / 10) : 9 - Math.floor(j / 10)) * 30 + (on ? 0 : 26)); d.setAttribute('fill', on ? color : RULE);
        });
      };
    }
    var dE = make($('dotsE'), E), dC = make($('dotsC'), C);
    window.BLR_picker('homeTabs', Q, function (q) { return q.t; }, function (q) {
      dE(q.e, q.e + ' of 100 in Englewood'); dC(q.c, q.c + ' of 100 in Chicago'); $('hE').textContent = q.e; $('hC').textContent = q.c;
      $('homeText').textContent = 'In Englewood, ' + q.e + ' of every 100 ' + q.x + ' In Chicago as a whole, it is ' + q.c + '.' + (q.n || '');
    });
  })();

  /* ---- energy as a share of income ---- */
  (function () {
    var INC = 31397, W = 1240, H = 230, L = 20, R = 20, MAX = 25, cur = 15.7, bar = 96;
    function X(v) { return L + v / MAX * (W - L - R); }
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H }, $('strip')); $('strip').classList.add('scroll');
    el('rect', { x: X(0), y: bar, width: X(MAX) - X(0), height: 46, fill: '#e6ebf7' }, svg);
    var fill = el('rect', { x: X(0), y: bar, height: 46, fill: E }, svg);
    for (var v = 0; v <= MAX; v += 5) el('text', { x: X(v), y: bar + 74, 'font-size': 18, 'text-anchor': v === 0 ? 'start' : v === MAX ? 'end' : 'middle' }, svg, v + '%');
    el('text', { x: X(MAX), y: bar + 108, 'font-size': 18, 'text-anchor': 'end' }, svg, 'Share of household income spent on home energy');
    [[2.2, 'Typical household', 'half spend more'], [6, 'High', 'above 6%'], [10, 'Severe', 'above 10%'], [15.7, 'Low-income households', 'one in four spends more'], [18.6, 'Low-income renters', 'one in four spends more']].forEach(function (m, i) {
      var up = i === 4 || i === 0 || i === 3, x = X(m[0]), left = i === 3, a = { x: left ? x - 8 : x + 8, 'text-anchor': left ? 'end' : 'start' };
      el('line', { x1: x, x2: x, y1: up ? 4 : 46, y2: bar + 46, stroke: INK, 'stroke-width': 2 }, svg);
      el('text', { x: a.x, 'text-anchor': a['text-anchor'], y: up ? 18 : 60, 'font-size': 18, 'font-weight': 600, 'class': 't' }, svg, m[1]); el('text', { x: a.x, 'text-anchor': a['text-anchor'], y: up ? 40 : 82, 'font-size': 17 }, svg, m[2]);
    });
    var knob = el('circle', { cy: bar + 23, r: 19, fill: '#fff', stroke: INK, 'stroke-width': 4 }, svg);
    function word(v) {
      if (v === 2.2) return 'Half of all Chicago-area households spend more than this.';
      if (v === 15.7) return 'One in four low-income households in the Chicago area spends more than this.';
      if (v === 18.6) return 'One in four low-income renters in the Chicago area spends more than this.';
      return v < 2.2 ? 'Less than the typical Chicago-area household spends.' : v <= 6 ? 'More than the typical Chicago-area household, but below the high-burden line.' : v <= 10 ? 'Counted as a high energy burden.' : 'Counted as a severe energy burden.';
    }
    function set(v) {
      cur = Math.max(1, Math.min(MAX, Math.round(v * 10) / 10)); [2.2, 6, 10, 15.7, 18.6].forEach(function (s) { if (Math.abs(cur - s) < .35) cur = s; });
      fill.setAttribute('width', X(cur) - X(0)); knob.setAttribute('cx', X(cur));
      var t = cur + '% of an income of $31,397 is about $' + (Math.round(cur * INC / 1200 / 10) * 10) + ' a month. ' + word(cur); $('stripRead').textContent = t; say(svg, cur, t);
    }
    slider(svg, 'Share of income spent on energy', 1, MAX, function (q) { set((q[0] - L) / (W - L - R) * MAX); }, function (d) { set(cur + d); });
    set(15.7);
  })();

  /* ---- channel plan with a date line ---- */
  (function () {
    var W = 1240, L = 235, R = 20, t0 = utc(1, 4), t1 = utc(6, 30), row = 46, T = 46, cur;
    var rows = [['Instagram', utc(1, 11), IG, 0, 'Instagram, three posts a week'], ['LinkedIn', utc(1, 11), LI, 0, 'LinkedIn, two posts a week'], ['Congressman\u2019s letter', utc(1, 28), INK, 2, 'the monthly letter'], ['YouTube, TikTok', utc(3, 1), '#8f9abb', 1, 'YouTube and TikTok clips, if the February review supports them'], ['Facebook, X, Vimeo', utc(4, 1), '#8f9abb', 3, '']];
    var H = T + rows.length * row + 14;
    function X(t) { return L + (t - t0) / (t1 - t0) * (W - L - R); }
    $('gantt').classList.add('scroll'); var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H }, $('gantt')), defs = el('defs', {}, svg), p = el('pattern', { id: 'hatch', width: 10, height: 10, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    el('rect', { width: 10, height: 10, fill: '#fff' }, p); el('rect', { width: 5, height: 10, fill: '#8f9abb' }, p);
    for (var m = 1; m < 7; m++) { var x = X(Math.max(t0, utc(m, 1))); el('line', { x1: x, x2: x, y1: 30, y2: H, stroke: RULE, 'stroke-width': 1.5 }, svg); el('text', { x: x + 6, y: 22, 'font-size': 17 }, svg, ML[m - 1]); }
    var info = [
      [['Who it is for', 'Englewood residents first, then partners and students.'], ['What runs', 'Monday: Legacy to Future or BLR Explains. Wednesday: BLR Explains. Friday: Community Voices, On the Ground or Opportunity Board.'], ['Who makes it', 'Naj designs, films and schedules. Fred checks. Graphics, short video, and Stories at events.'], ['What we watch', 'Saves, shares and comments, and sign-ups from Englewood.']],
      [['Who it is for', 'Donors, partners, public agencies and alumni.'], ['What runs', 'Tuesday: BLR Explains or Legacy to Future. Thursday: Partner Spotlight, or the letter on the last Thursday.'], ['Who makes it', 'Fred drafts, Naj designs. Charts, short articles and partner features.'], ['What we watch', 'Inquiries, and meetings that began with something we posted.']],
      [['Who it is for', 'Supporters and neighbors who want to hear from him directly.'], ['What runs', 'One letter a month, 600 to 900 words, on the last Thursday. Six by the end of June.'], ['Who makes it', 'Fred, with a co-writer Joel assigns, from a recorded conversation. The Congressman approves every word.'], ['What we watch', 'Subscribers and replies. We still need to choose Substack or an email newsletter.']],
      [['Who it is for', 'People who would rather watch than read.'], ['What runs', 'Short clips from the monthly recording session and Community Voices, all with captions.'], ['Who makes it', 'Naj edits from video already recorded, so it adds reach without new filming.'], ['What has to be true', 'On February 10, five posts a week is holding steady and approvals are on time.']],
      [['Who it is for', 'To be decided on April 1.'], ['The questions', 'Are the people we want there? Do we have the hours? Can we get access?'], ['Who decides', 'Paula and Fred, with Pete on access and security.'], ['Until then', 'We reserve the names for the Center and post nothing.']]
    ], pickd = 0, labels = [];
    function detail(i) { pickd = i; labels.forEach(function (l, k) { l.setAttribute('font-weight', k === i ? 700 : 400); l.previousSibling.setAttribute('opacity', k === i ? 1 : 0); l.parentNode.setAttribute('aria-pressed', k === i); }); var r = rows[i]; $('chT').textContent = r[0] + (i === 4 ? ': decided April 1' : cur >= r[1] ? (i === 3 ? ': possible, if the review supports it' : ': running on ' + long(cur)) : i === 3 ? ': March 1 at the earliest' : ': starts ' + long(r[1])); window.BLR_dl($('chD'), info[i]); }
    rows.forEach(function (r, i) {
      var y = T + i * row, lg = el('g', {}, svg); el('rect', { x: 0, y: y + 1, width: L - 12, height: 36, fill: 'transparent' }, lg); el('rect', { x: 0, y: y + 33, width: L - 26, height: 4, fill: AMBER }, lg); labels.push(el('text', { x: 0, y: y + 25, 'font-size': 19, 'class': 't' }, lg, r[0]));
      pick(lg, r[0], function () { detail(i); }); lg.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      if (r[3] === 2) [[1, 28], [2, 25], [3, 25], [4, 29], [5, 27], [6, 24]].forEach(function (d) { el('circle', { cx: X(utc(d[0], d[1])), cy: y + 18, r: 10, fill: INK }, svg); });
      else if (r[3] === 3) { el('circle', { cx: X(r[1]), cy: y + 18, r: 10, fill: '#fff', stroke: INK, 'stroke-width': 3 }, svg); el('text', { x: X(r[1]) + 20, y: y + 24, 'font-size': 17 }, svg, 'Decision on April 1'); }
      else el('rect', { x: X(r[1]), y: y + 4, width: X(t1) - X(r[1]), height: 28, rx: 3, fill: r[3] ? 'url(#hatch)' : r[2], stroke: r[3] ? '#8f9abb' : 'none', 'stroke-width': 2 }, svg);
    });
    var line = el('line', { y1: 30, y2: H, stroke: AMBER, 'stroke-width': 4 }, svg), flag = el('rect', { y: 0, width: 82, height: 30, rx: 3, fill: AMBER }, svg), ft = el('text', { y: 21, 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle', 'class': 't' }, svg);
    function set(t) {
      cur = Math.max(t0, Math.min(t1, t)); cur = t0 + Math.round((cur - t0) / DAY) * DAY; var x = X(cur), fx = Math.max(L, Math.min(W - 82, x - 41));
      line.setAttribute('x1', x); line.setAttribute('x2', x); flag.setAttribute('x', fx); ft.setAttribute('x', fx + 41); ft.textContent = lab(cur);
      var on = rows.filter(function (r) { return r[4] && r[1] <= cur; }).map(function (r) { return r[4]; }), s = long(cur) + ': ';
      s += on.length ? (on.length > 1 ? on.slice(0, -1).join('; ') + '; and ' + on[on.length - 1] : on[0]) + '.' : 'nothing is posted yet. Accounts are secured and the first posts are revised and cleared.';
      detail(pickd); say(svg, Math.round((cur - t0) / DAY), s);
    }
    slider(svg, 'Date', 0, 177, function (q) { set(t0 + (q[0] - L) / (W - L - R) * (t1 - t0)); }, function (d) { set(cur + d * 7 * DAY); });
    set(utc(1, 11));
  })();

  /* ---- six-month ring ---- */
  (function () {
    var P = window.BLR_POSTS, t0 = utc(1, 1), days = 181, S = 600, O = 300;
    var M = [['January', 'Who we are', 0, 31], ['February', 'Homes and legacy', 31, 28], ['March', 'Lower bills, local jobs', 59, 31], ['April', 'Fair housing and money', 90, 30], ['May', 'Pass it down', 120, 31], ['June', 'Owning a home', 151, 30]];
    var ABOUT = ['Introduce the Center and why it starts in Englewood. King Day is January 18, website essentials January 19, the first letter January 28.', 'Black History Month, through housing and institutions. The 30-day review is February 10, the letter February 25.', 'Energy savings as economic development, with Women\u2019s History Month. Clips could start March 1. The letter is March 25.', 'Fair Housing Month and Financial Literacy Month. More channels are decided April 1. The letter is April 29.', 'Inheritance, repairs and lead safety, for families who want to keep a home. The letter is May 27.', 'National Homeownership Month and Juneteenth. The last letter is June 24, the six-month report June 30.'];
    function ang(d) { return (d + .5) / days * 2 * Math.PI * (350 / 360) - Math.PI / 2 + Math.PI / 36; }
    function xy(d, r) { var a = ang(d); return [O + r * Math.cos(a), O + r * Math.sin(a)]; }
    var svg = el('svg', { viewBox: '0 0 600 600' }, $('clock'));
    M.forEach(function (m, k) {
      var a = m[2] + .3, b = m[2] + m[3] - 1.3, p = xy(a, 278), q = xy(b, 278);
      m.band = el('path', { d: 'M' + p + 'A278,278 0 0 1 ' + q, fill: 'none', 'stroke-width': 30 }, svg);
      var low = k > 1 && k < 4, r = low ? 284 : 272; p = xy(low ? b : a, r); q = xy(low ? a : b, r);
      el('path', { id: 'mth' + k, d: 'M' + p + 'A' + r + ',' + r + ' 0 0 ' + (low ? 0 : 1) + ' ' + q, fill: 'none' }, svg);
      m.label = el('text', { 'font-size': 18, 'font-weight': 700 }, svg); el('textPath', { href: '#mth' + k, startOffset: '50%', 'text-anchor': 'middle' }, m.label, m[0]);
    });
    [236, 204].forEach(function (r) { el('circle', { cx: O, cy: O, r: r, fill: 'none', stroke: RULE, 'stroke-width': 1.5 }, svg); });
    var wedge = el('path', { fill: AMBER, opacity: .2 }, svg), hand = el('line', { x1: O, y1: O, stroke: INK, 'stroke-width': 4 }, svg);
    var dots = P.map(function (p) {
      var d = Math.round((Date.parse(p[0] + 'T00:00:00Z') - t0) / DAY), letter = p[2] === 6, list = [];
      if (p[1] !== 1) { var a = xy(d, 236); list.push(el('circle', { cx: a[0], cy: a[1], r: 6, fill: IG }, svg)); }
      if (p[1] !== 0) { var b = xy(d, 204); if (letter) el('circle', { cx: b[0], cy: b[1], r: 12, fill: 'none', stroke: INK, 'stroke-width': 2.5 }, svg); list.push(el('circle', { cx: b[0], cy: b[1], r: letter ? 7 : 6, fill: LI }, svg)); }
      return { d: d, p: p, dots: list };
    });
    el('circle', { cx: O, cy: O, r: 112, fill: '#fff', stroke: RULE, 'stroke-width': 1.5 }, svg);
    var c1 = el('text', { x: O, y: O - 30, 'text-anchor': 'middle', 'font-size': 20 }, svg), c2 = el('text', { x: O, y: O + 14, 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 800, 'class': 't' }, svg), c3 = el('text', { x: O, y: O + 46, 'text-anchor': 'middle', 'font-size': 20 }, svg);
    var knob = el('circle', { r: 15, fill: AMBER, stroke: INK, 'stroke-width': 4 }, svg);
    /* weeks run Monday to Sunday; Jan 1, 2027 is a Friday. The ring starts with the revision week of Jan 4 */
    function wk(d) { return Math.floor((d + 4) / 7); }
    var last = wk(days - 1), w = -1;
    function set(n) {
      n = Math.max(1, Math.min(last, n)); if (n === w) return; w = n;
      var a = n * 7 - 4, b = Math.min(days - 1, n * 7 + 2), k = 0; while (k < 5 && Math.min(a + 3, b) >= M[k + 1][2]) k++;
      wedge.setAttribute('d', 'M' + O + ',' + O + 'L' + xy(a - .5, 256) + 'A256,256 0 0 1 ' + xy(b + .5, 256) + 'Z');
      var h = xy((a + b) / 2, 160); hand.setAttribute('x2', h[0]); hand.setAttribute('y2', h[1]); knob.setAttribute('cx', h[0]); knob.setAttribute('cy', h[1]);
      M.forEach(function (m, j) { m.band.setAttribute('stroke', j === k ? INK : '#e6ebf7'); m.label.setAttribute('style', 'fill:' + (j === k ? '#fff' : '#465072')); });
      var ul = $('ckList'), cnt = 0; ul.innerHTML = '';
      function li(cls, date, text, sub) { var l = document.createElement('li'), i = document.createElement('i'), s = document.createElement('span'), t = document.createElement('div'); i.className = cls; s.textContent = date; t.textContent = text; if (sub) { var m = document.createElement('small'); m.textContent = sub; t.appendChild(m); } l.append(i, s, t); ul.appendChild(l); }
      dots.forEach(function (o) { var on = o.d >= a && o.d <= b; o.dots.forEach(function (c) { c.setAttribute('opacity', on ? 1 : .5); }); if (on) { cnt++; li('sw ' + (o.p[1] === 1 ? 'li' : 'ig'), lab(t0 + o.d * DAY), o.p[3] + (o.p[1] === 2 ? ' (both channels)' : ''), window.BLR_SERIES[o.p[2]] + '. First check: ' + window.BLR_REVIEW[o.p[4]]); } });
      if (n === 1) [['Jan 4', 'Working session', 'Approvals, reviewers, accounts and the launch date'], ['Jan 5', 'Accounts opened and secured', 'Owned by the Center, two administrators each'], ['Jan 6', 'First recording with the Congressman, if his schedule allows', 'It supplies his first letter and four to six clips'], ['Jan 8', 'Final revisions done', 'The first two weeks of posts are cleared and held ready']].forEach(function (r) { li('', r[0], r[1], r[2]); });
      var at0 = t0 + a * DAY; c1.textContent = 'Week of'; c2.textContent = lab(at0); c3.textContent = n === 1 ? 'Final revisions' : cnt + (cnt === 1 ? ' post' : ' posts');
      $('ckMonth').textContent = n === 1 ? 'Before we launch' : M[k][0] + ': ' + M[k][1].charAt(0).toLowerCase() + M[k][1].slice(1); $('ckAbout').textContent = n === 1 ? 'Nothing is posted this week. It is kept for revisions.' : ABOUT[k]; say(svg, n, 'Week of ' + lab(at0) + ', ' + M[k][1] + ', ' + cnt + ' posts');
    }
    slider(svg, 'Week', 1, last, function (q) { var a = Math.atan2(q[1] - O, q[0] - O) + Math.PI / 2 - Math.PI / 36; while (a < -Math.PI / 36) a += 2 * Math.PI; set(wk(Math.max(0, Math.min(days - 1, Math.floor(a / (2 * Math.PI) * 360 / 350 * days))))); }, function (d) { set(w + d); });
    set(2);
  })();

  /* ---- 127 posts, regrouped ---- */
  (function () {
    var P = window.BLR_POSTS, SR = window.BLR_SERIES, RV = window.BLR_REVIEW, W = 1240, LW = 390, step = 21.5, per = 30;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' 400' }, $('groups')), lg = el('g', {}, svg);
    $('groups').classList.add('scroll');
    var dots = P.map(function (p) { var c = el('circle', { r: 8.6, cx: 0, cy: 0, fill: p[1] === 1 ? LI : IG, stroke: p[1] === 2 ? LI : '#fff', 'stroke-width': p[1] === 2 ? 4 : 0 }, svg); hover(c, lab(Date.parse(p[0] + 'T00:00:00Z')) + '. ' + p[3] + '. First check: ' + RV[p[4]] + '.'); return c; });
    var G = [
      ['Who checks it first', '48 of 127 posts need a fact check from outside communications', function (p) { return p[4]; }, RV],
      ['Series', 'Plain-language explainers carry the plan', function (p) { return p[2]; }, SR],
      ['Month', 'The pace stays level, about five posts a week', function (p) { return +p[0].slice(5, 7) - 1; }, ML]
    ];
    window.BLR_picker('grpTabs', G, function (g) { return g[0]; }, function (g) {
      var by = g[3].map(function (n, i) { return { n: n, i: i, d: [] }; }); P.forEach(function (p, k) { by[g[2](p)].d.push(k); });
      by = by.filter(function (b) { return b.d.length; }); if (g[0] !== 'Month') by.sort(function (a, b) { return b.d.length - a.d.length; });
      var H = 400, gap = H / by.length; lg.innerHTML = ''; $('grpTitle').textContent = g[1];
      by.forEach(function (b, r) {
        var rows = Math.ceil(b.d.length / per), y = r * gap + gap / 2; b.d.sort(function (x, z) { return (P[x][1] === 1) - (P[z][1] === 1); });
        el('text', { x: 0, y: y + 7, 'font-size': 20, 'class': 't' }, lg, b.n); el('text', { x: LW - 26, y: y + 7, 'font-size': 20, 'font-weight': 700, 'text-anchor': 'end', 'class': 't' }, lg, b.d.length);
        if (r) el('line', { x1: 0, x2: W, y1: r * gap, y2: r * gap, stroke: RULE, 'stroke-width': 1.5 }, lg);
        b.d.forEach(function (k, j) { dots[k].setAttribute('cx', LW + 10 + (j % per) * 27.5); dots[k].setAttribute('cy', y + (Math.floor(j / per) - (rows - 1) / 2) * step); });
      });
    });
  })();

  /* ---- home page sketch ---- */
  (function () {
    var svg = el('svg', { viewBox: '0 0 800 500', role: 'img', 'aria-label': 'Sketch of the home page' }, $('site')), Z = [];
    function r(g, x, y, w, h, f, o) { var a = { x: x, y: y, width: w, height: h, fill: f, rx: 3 }; for (var k in o) a[k] = o[k]; return el('rect', a, g); }
    r(svg, 2, 2, 796, 496, '#fff', { stroke: INK, 'stroke-width': 3, rx: 8 }); el('line', { x1: 2, x2: 798, y1: 40, y2: 40, stroke: INK, 'stroke-width': 3 }, svg);
    [22, 42, 62].forEach(function (x) { el('circle', { cx: x, cy: 21, r: 5, fill: GREY }, svg); }); el('text', { x: 90, y: 27, 'font-size': 16 }, svg, 'blrcenter.org');
    function zone(draw, box) { var g = el('g', { 'class': 'z' }, svg); draw(g); Z.push([g, r(svg, box[0], box[1], box[2], box[3], 'none', { stroke: AMBER, 'stroke-width': 6, rx: 6 })]); }
    zone(function (g) { r(g, 24, 62, 752, 176, INK); el('text', { x: 50, y: 118, 'font-size': 30, 'font-weight': 800, style: 'fill:#fff' }, g, 'Afford to move in. Afford to stay.'); el('text', { x: 50, y: 154, 'font-size': 30, 'font-weight': 800, style: 'fill:#fff' }, g, 'Pass it down.'); el('text', { x: 50, y: 206, 'font-size': 18, style: 'fill:#ccd6f2' }, g, 'What the Center is, in one sentence'); }, [15, 53, 770, 194]);
    zone(function (g) { ['Latest news', 'Our board', 'Contact'].forEach(function (t, i) { var x = 24 + i * 256; r(g, x, 264, 240, 96, '#e6ebf7'); el('text', { x: x, y: 388, 'font-size': 18, 'font-weight': 600, 'class': 't' }, g, t); }); }, [15, 255, 770, 146]);
    zone(function (g) { ['Support the work', 'Join the list', 'Get in touch'].forEach(function (t, i) { var x = 24 + i * 256; r(g, x, 424, 240, 50, i ? '#fff' : AMBER, { stroke: INK, 'stroke-width': 2.5 }); el('text', { x: x + 120, y: 455, 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle', 'class': 't' }, g, t); }); }, [15, 412, 770, 74]);
    window.BLR_picker('siteList', [['Explain us in a minute', 'The mission in one line on the home page, then the origin story and the approved program description.', 'Fred, Naj, Pete'], ['Show that we are current', 'Correct contact details, an up-to-date board page, and recent news.', 'April, Audrey, Pete'], ['Make the next step easy', 'Give, sign up or get in touch, tested on a phone from start to finish.', 'Paula, Pete']].map(function (a, i) { a.i = i; return a; }), function (a) { return a[0]; }, function (a) {
      Z.forEach(function (z, k) { z[0].setAttribute('opacity', k === a.i ? 1 : .3); z[1].setAttribute('opacity', k === a.i ? 1 : 0); }); $('siteX').textContent = a[1]; $('siteW').textContent = a[2];
    });
  })();

  /* ---- timelines with leader lines ---- */
  function timeline(host, a, b, ticks, items, show, start) {
    host.classList.add('scroll'); var W = 1240, H = 190, L = 16, R = 16, y = 40, svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'group', 'aria-label': 'Timeline' }, host), n = items.length, cw = (W - 2 * L) / n, all = [];
    function X(v) { return L + (v - a) / (b - a) * (W - L - R); }
    el('line', { x1: X(a), x2: X(b), y1: y, y2: y, stroke: INK, 'stroke-width': 4 }, svg);
    ticks.forEach(function (t) { el('line', { x1: X(t[0]), x2: X(t[0]), y1: y - 9, y2: y, stroke: INK, 'stroke-width': 2 }, svg); el('text', { x: X(t[0]) + 4, y: y - 16, 'font-size': 16 }, svg, t[1]); });
    items.forEach(function (it, i) {
      var g = el('g', {}, svg), cx = L + cw * (i + .5), x = X(it.v);
      el('rect', { x: cx - cw / 2, y: 108, width: cw, height: 82, fill: 'transparent' }, g);
      var ld = el('path', { d: 'M' + x + ',' + y + 'V62L' + cx + ',100V112', fill: 'none' }, g), c = el('circle', { cx: x, cy: y }, g);
      if (it.to) el('line', { x1: x, x2: X(it.to), y1: y, y2: y, stroke: AMBER, 'stroke-width': 12 }, g).parentNode.insertBefore(c, null);
      var t1 = el('text', { x: cx, y: 136, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, 'class': 't' }, g, it.k), t2 = el('text', { x: cx, y: 162, 'text-anchor': 'middle', 'font-size': 17 }, g, it.s), u = el('rect', { x: cx - cw / 2 + 10, y: 178, width: cw - 20, height: 5, fill: AMBER }, g);
      function on() { all.forEach(function (o) { var k = o.g === g; o.u.setAttribute('opacity', k ? 1 : 0); o.ld.setAttribute('stroke', k ? INK : GREY); o.ld.setAttribute('stroke-width', k ? 3 : 1.5); o.c.setAttribute('r', k ? 11 : 7); o.c.setAttribute('fill', k ? AMBER : '#fff'); o.c.setAttribute('stroke', INK); o.c.setAttribute('stroke-width', 3); o.g.setAttribute('aria-pressed', k); }); show(it); }
      pick(g, it.k + ', ' + it.s, on); all.push({ g: g, ld: ld, c: c, u: u, on: on });
    });
    all[start || 0].on();
  }
  timeline($('recLine'), 1980, 2027, [[1980, '1980'], [1990, '1990'], [2000, '2000'], [2010, '2010'], [2020, '2020']], [
    { v: 1983, to: 1993, k: '1983 to 1993', s: 'City Council', t: 'Alderman of the 2nd Ward', x: 'Housing and neighborhood work, in the words of the public record.' },
    { v: 1993, k: '1993', s: 'Fresh Air', t: 'A radio interview as a new member of Congress', x: 'It aired January 18, the date King Day falls on in 2027.', u: 'https://freshairarchive.org/segments/former-black-panther-brings-his-civil-rights-agenda-congress', l: 'Listen' },
    { v: 1999, k: '1999', s: 'Congressional Record', t: 'Bills he cosponsored on lead, insurance and housing', x: 'Lead poisoning prevention, insurance redlining and affordable housing, all in one year.', u: 'https://www.govinfo.gov/content/pkg/CRI-1999/html/CRI-1999-RUSH-BOBBY-L-A44AE4.htm', l: 'See the index' },
    { v: 2019, k: '2019', s: 'Op-ed', t: 'Energy efficiency and jobs', x: 'Written with Pat Stanton. It could have been written for this work.', u: 'https://e4thefuture.org/op-ed-energy-efficiency-can-help-americas-economy-work-for-all/', l: 'Read it' }
  ], function (i) { $('recT').textContent = i.t; var p = $('recX'); p.textContent = i.x + ' '; if (i.u) { var a = document.createElement('a'); a.href = i.u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = i.l; p.appendChild(a); } }, 1);
  timeline($('planLine'), utc(1, 1), utc(7, 1), MN.map(function (m, i) { return [utc(i + 1, 1), ML[i]]; }), [
    { v: utc(1, 4), to: utc(1, 8), k: 'Jan 4 to 8', s: 'Final revisions', t: 'Decide on Monday, revise all week', x: 'Decisions at the working session. Accounts secured. The first two weeks of posts revised and cleared. Nothing goes out.' },
    { v: utc(1, 11), k: 'Jan 11', s: 'First posts', t: 'Instagram and LinkedIn begin', x: 'The first post is the mission, on the official mark. King Day follows on January 18.' },
    { v: utc(1, 19), k: 'Jan 19', s: 'Website', t: 'Website essentials are done', x: 'Mission line, contact details, board page and giving link, all tested on a phone.' },
    { v: utc(1, 28), k: 'Jan 28', s: 'First letter', t: 'The Congressman\u2019s first letter', x: 'One letter a month after that, on the last Thursday, in his voice and approved by him.' },
    { v: utc(2, 10), k: 'Feb 10', s: '30-day review', t: 'Look at real numbers before adding anything', x: 'Set the first targets, and decide on YouTube and TikTok.' },
    { v: utc(4, 1), k: 'Apr 1', s: 'More channels', t: 'Decide on Facebook, X and Vimeo', x: 'Based on audience, hours available and access.' },
    { v: utc(6, 30), k: 'Jun 30', s: 'Six-month report', t: 'What six months taught us', x: 'What reached people, what brought support, and what the Congressman wants next.' }
  ], function (i) { $('planT').textContent = i.t; $('planX').textContent = i.x; }, 0);
})();
