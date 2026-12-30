/* How it looks: where each logo goes, and example posts. Drawn in SVG. */
(function () {
  var NS = 'http://www.w3.org/2000/svg', $ = function (id) { return document.getElementById(id); };
  var NAVY = '#0b173e', AMBER = '#f2a02b', RED = '#ff5a2b', BLUE = '#2f7bff', RULE = '#d9dfee', TINT = '#e6ebf7', INK2 = '#465072';
  function el(t, a, p, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; if (p) p.appendChild(e); return e; }
  function R(g, x, y, w, h, f, o) { var a = { x: x, y: y, width: w, height: h, fill: f }; for (var k in o) a[k] = o[k]; return el('rect', a, g); }
  function T(g, x, y, s, z, w, f, o) { var a = { x: x, y: y, 'font-size': z, 'font-weight': w || 400, style: 'fill:' + (f || NAVY) }; for (var k in o) a[k] = o[k]; return el('text', a, g, s); }
  function lines(g, x, y, arr, z, w, f, lh) { arr.forEach(function (s, i) { T(g, x, y + i * (lh || z * 1.12), s, z, w, f); }); }
  function mark(g, x, y, d) { el('use', { href: '#lgMark', x: x, y: y, width: d, height: d }, g); }
  function word(g, x, y, w, f) { var s = el('g', { style: 'color:' + (f || NAVY) }, g); el('use', { href: '#lgWord', x: x, y: y, width: w, height: w * .1305 }, s); }
  function bars(g, x, y, ws, h, f) { ws.forEach(function (w, i) { R(g, x, y + i * h * 2.1, w, h, f || RULE); }); }
  function svg(host, w, h, label) { host.innerHTML = ''; return el('svg', { viewBox: '0 0 ' + w + ' ' + h, role: 'img', 'aria-label': label }, host); }
  function clip(s, id, shape) { var c = el('clipPath', { id: id }, el('defs', {}, s)); shape(c); }
  function photo(s, x, y, w, h, id, src, tint, pos) { clip(s, id, function (c) { el('rect', { x: x, y: y, width: w, height: h }, c); }); var g = el('g', { 'clip-path': 'url(#' + id + ')' }, s); R(g, x, y, w, h, NAVY); el('image', { href: src, x: x, y: y, width: w, height: h, preserveAspectRatio: (pos || 'xMidYMid') + ' slice', opacity: .5, style: 'filter:grayscale(1) contrast(1.25) brightness(.8)' }, g); R(g, x, y, w, h, tint || BLUE, { opacity: .38 }); return g; }

  /* BLR as three windows onto photographs. h is the letter height; the three together are 2.53 h wide */
  var LT = { B: 842, L: 667, R: 910 }, TINT3 = ['#4aa6f2', '#ff6233', '#e89a35'], uid = 0;
  function letter(g, ch, x, y, h, src, tint, pos, live) {
    var k = h / 993, w = LT[ch] * k, id = 'lt' + (uid++) + 'x', c = el('clipPath', { id: id }, el('defs', {}, g)); el('path', { d: $('lt' + ch).getAttribute('d'), transform: 'translate(' + x + ' ' + y + ') scale(' + k + ')' }, c);
    var o = el('g', { 'clip-path': 'url(#' + id + ')', style: 'isolation:isolate' }, g); R(o, x, y, w, h, NAVY);
    var im = el('image', { href: src, x: x, y: y, width: w * 1.12, height: h * 1.06, preserveAspectRatio: pos + ' slice', style: 'filter:grayscale(1) contrast(1.2) brightness(1.2)' }, o); if (live) { im.setAttribute('class', 'pan ' + live); im.style.transformBox = 'fill-box'; }
    R(o, x, y, w, h, tint, { style: 'mix-blend-mode:multiply' }); return w;
  }
  var SHOTS = [['img/st_martin.jpg', 'xMidYMid'], ['img/cta_61st_2013.jpg', 'xMidYMid'], ['img/antioch_church.jpg', 'xMaxYMid']];
  function letters(g, x, y, h, shots, live) { ['B', 'L', 'R'].forEach(function (ch, i) { var p = (shots || SHOTS)[i]; x += letter(g, ch, x, y, h, p[0], TINT3[i], p[1], live && ['a', 'b', 'c'][i]) + h * .09; }); }
  letters(svg($('hero'), 2516, 1000, 'BLR, the letters filled with photographs of Englewood'), 0, 3, 993, null, true);

  /* ---- where each logo goes ---- */
  var P = [
    ['Profile picture', 'Mark', 'The mark alone, everywhere we have an account. It stays readable at the size of a fingertip.', function (s) {
      R(s, 0, 0, 900, 430, '#f3f5fb'); clip(s, 'pp', function (c) { el('circle', { cx: 230, cy: 215, r: 150 }, c); });
      el('circle', { cx: 230, cy: 215, r: 156, fill: AMBER }, s); mark(s, 80, 65, 300);
      mark(s, 500, 105, 92); T(s, 612, 145, 'BLR Center', 26, 700); T(s, 612, 176, 'for Flourishing Communities', 18, 400, INK2);
      mark(s, 500, 245, 44); T(s, 560, 274, 'BLR Center liked your comment', 18, 400, INK2); mark(s, 500, 315, 24); T(s, 560, 333, 'Still clear when it is tiny', 18, 400, INK2);
    }],
    ['Instagram post', 'Mark', 'The mark in the top left corner, the same size every time. The picture and the words do the work.', function (s) {
      R(s, 0, 0, 900, 430, '#f3f5fb');
      photo(s, 45, 35, 288, 360, 'ig1', 'img/st_martin.jpg'); mark(s, 63, 52, 44); lines(s, 63, 300, ['Afford to stay.'], 34, 800, '#fff'); T(s, 63, 334, 'Rooted in Englewood', 17, 400, '#fff');
      R(s, 353, 35, 288, 360, NAVY); mark(s, 371, 52, 44); T(s, 371, 220, '32', 110, 800, AMBER); lines(s, 371, 262, ['of every 100 homes', 'in Englewood are', 'owned by the people', 'who live there'], 23, 600, '#fff', 30);
      R(s, 661, 35, 194, 360, RED); mark(s, 679, 52, 44); lines(s, 679, 290, ['What would', 'you build?'], 22, 800, NAVY, 27);
    }],
    ['Three posts in a row', 'Photo BLR', 'One letter per post, published together. On our profile the three spell BLR. Good for launches and month openers.', function (s) {
      R(s, 0, 0, 900, 430, '#fff', { stroke: RULE, 'stroke-width': 2 }); mark(s, 40, 22, 74); T(s, 134, 54, 'BLR Center', 24, 700); T(s, 134, 82, 'Rooted in Englewood', 17, 400, INK2);
      [0, 1, 2].forEach(function (i) { R(s, 40 + i * 275, 116, 270, 270, NAVY); }); var w = [842, 667, 910], sh = [['img/st_martin.jpg', 'xMidYMid'], ['img/earle_school_2025.jpg', 'xMidYMid'], ['img/englewood_pano_2012.jpg', 'xMaxYMid']];
      ['B', 'L', 'R'].forEach(function (ch, i) { letter(s, ch, 40 + i * 275 + (270 - w[i] * 206 / 993) / 2, 148, 206, sh[i][0], TINT3[i], sh[i][1]); }); R(s, 40, 391, 820, 40, '#f3f5fb');
    }],
    ['Website home page', 'Photo BLR', 'BLR in the header and the photo letters filling the screen, as on blrcenter.org today.', function (s) {
      R(s, 0, 0, 900, 430, '#dfe4f1', { rx: 10 }); R(s, 14, 10, 250, 44, '#fff', { rx: 8 }); mark(s, 26, 20, 24); T(s, 60, 38, 'The BLR Center', 17); R(s, 0, 52, 900, 378, NAVY);
      word(s, 34, 72, 190, '#fff'); ['Who We Are', 'Our Work', 'Get Involved', 'Donate'].forEach(function (t, i) { T(s, 470 + [0, 112, 206, 326][i], 92, t, 17, 500, '#fff'); });
      letters(s, 111, 134, 268);
    }],
    ['LinkedIn page', 'Both', 'The mark is the page picture. BLR sits on the banner, because the name has to be read at a glance.', function (s) {
      R(s, 0, 0, 900, 430, '#fff', { stroke: RULE, 'stroke-width': 2 }); photo(s, 0, 0, 900, 190, 'li1', 'img/cta_61st_2013.jpg'); word(s, 520, 76, 330, '#fff');
      R(s, 40, 110, 150, 150, '#fff'); R(s, 46, 116, 138, 138, NAVY); mark(s, 55, 125, 120);
      T(s, 40, 306, 'BLR Center for Flourishing Communities', 28, 700); T(s, 40, 338, 'Rooted in Englewood. Chicago, Illinois', 19, 400, INK2); R(s, 40, 362, 120, 40, BLUE, { rx: 20 }); T(s, 100, 388, 'Follow', 18, 600, '#fff', { 'text-anchor': 'middle' });
    }],
    ['The Congressman\u2019s letter', 'BLR', 'BLR at the top, his name at the end. It reads like a letter, so it carries one logo and no graphics.', function (s) {
      R(s, 0, 0, 900, 430, '#f3f5fb'); R(s, 200, 26, 500, 404, '#fff', { stroke: RULE, 'stroke-width': 2 }); word(s, 240, 62, 200); T(s, 660, 82, 'January 28, 2027', 16, 400, INK2, { 'text-anchor': 'end' }); R(s, 240, 106, 420, 3, NAVY);
      T(s, 240, 160, 'Why I came home to Englewood', 26, 800); bars(s, 240, 190, [420, 404, 416, 390, 250], 9); bars(s, 240, 306, [410, 420, 180], 9); T(s, 240, 396, 'Congressman Bobby L. Rush', 18, 600);
    }],
    ['Event backdrop', 'Photo BLR', 'Behind a speaker or a photo line. The letters are tall enough that a person can stand in front of them, with the mark beside them.', function (s) {
      R(s, 0, 0, 900, 430, '#e9ecf4'); R(s, 0, 366, 900, 64, '#d5dbe9'); R(s, 70, 24, 760, 344, NAVY); letters(s, 110, 66, 212); mark(s, 690, 78, 104); T(s, 742, 216, 'Rooted in', 20, 600, '#fff', { 'text-anchor': 'middle' }); T(s, 742, 242, 'Englewood', 20, 600, '#fff', { 'text-anchor': 'middle' }); T(s, 110, 330, 'Afford to move in. Afford to stay. Pass it down.', 18.5, 700, '#fff');
      R(s, 590, 262, 74, 144, '#7d8bb8', { rx: 5 }); R(s, 580, 252, 94, 16, '#46589b', { rx: 4 }); el('circle', { cx: 627, cy: 178, r: 24, fill: '#c3cbe0' }, s); el('path', { d: 'M582,252c0,-40 18,-48 45,-48s45,8 45,48z', fill: '#c3cbe0' }, s);
    }],
    ['Event sign', 'Both', 'The mark is large enough to find across a room. BLR beneath it says whose event this is.', function (s) {
      R(s, 0, 0, 900, 430, '#f3f5fb'); R(s, 120, 20, 300, 400, NAVY); mark(s, 195, 54, 150); word(s, 160, 232, 220, '#fff'); R(s, 160, 282, 220, 4, AMBER); lines(s, 160, 326, ['Welcome,', 'neighbors'], 38, 800, '#fff', 42);
      R(s, 520, 120, 270, 170, '#fff', { stroke: NAVY, 'stroke-width': 3, rx: 10 }); R(s, 520, 120, 270, 52, NAVY, { rx: 10 }); mark(s, 534, 126, 40); word(s, 588, 137, 140, '#fff'); T(s, 655, 226, 'Your name', 30, 800, NAVY, { 'text-anchor': 'middle' }); T(s, 655, 258, 'Block or organization', 17, 400, INK2, { 'text-anchor': 'middle' }); T(s, 655, 326, 'Name badge', 17, 400, INK2, { 'text-anchor': 'middle' });
    }],
    ['One-page handout', 'Both', 'The mark and BLR together at the top, side by side. Contact details at the foot.', function (s) {
      R(s, 0, 0, 900, 430, '#f3f5fb'); R(s, 270, 14, 360, 416, '#fff', { stroke: RULE, 'stroke-width': 2 }); R(s, 270, 14, 360, 66, NAVY); mark(s, 288, 24, 46); word(s, 348, 36, 168, '#fff');
      lines(s, 292, 122, ['Afford to move in.', 'Afford to stay. Pass it down.'], 21, 800, NAVY, 25); bars(s, 292, 166, [316, 300, 230], 7); photo(s, 292, 220, 150, 96, 'ho', 'img/earle_school_2025.jpg');
      T(s, 460, 262, '54%', 46, 800); lines(s, 460, 286, ['of households spend 30%', 'or more on housing'], 12, 400, INK2, 16); bars(s, 292, 336, [316, 290], 7); R(s, 292, 384, 316, 2, NAVY); T(s, 292, 408, 'blrcenter.org', 15, 600);
    }],
    ['Partner feature', 'BLR', 'BLR beside the partner\u2019s own logo, at equal height. The partner approves how theirs is used.', function (s) {
      R(s, 0, 0, 900, 430, '#f3f5fb'); R(s, 180, 30, 540, 370, '#fff', { stroke: RULE, 'stroke-width': 2 }); photo(s, 180, 30, 540, 190, 'pf', 'img/antioch_church.jpg', RED); T(s, 208, 196, 'Partner Spotlight', 26, 800, '#fff');
      lines(s, 208, 262, ['[Partner name] and what they', 'do for Englewood, in one line'], 24, 700, NAVY, 30); word(s, 208, 340, 210); R(s, 446, 326, 2, 54, GREY()); R(s, 474, 330, 180, 46, '#fff', { stroke: INK2, 'stroke-width': 2, 'stroke-dasharray': '7 6' }); T(s, 564, 359, 'Partner logo', 17, 400, INK2, { 'text-anchor': 'middle' });
    }]
  ];
  function GREY() { return '#c3cbe0'; }
  window.BLR_picker('logoList', P, function (a) { return a[0]; }, function (a) { a[3](svg($('logoArt'), 900, 430, a[0] + ', sketch')); $('logoX').textContent = a[2]; });
  Array.prototype.forEach.call($('logoList').children, function (b, i) { var m = document.createElement('small'); m.textContent = P[i][1]; b.appendChild(m); });

  $('logoList').children[2].click(); /* open on the photograph letters */

  /* ---- example posts ---- */
  function frame(s, li) { li = li === 1; R(s, 0, 0, 600, 640, '#fff', { stroke: RULE, 'stroke-width': 2 }); mark(s, 18, 14, 48); T(s, 78, 36, li ? 'BLR Center for Flourishing Communities' : 'BLR Center', 18, 700); T(s, 78, 58, li ? 'LinkedIn' : 'Instagram', 15, 400, INK2); }
  function Y(v) { return v + 78; }
  var X = [
    ['Jan 11', 'Welcome', 0, ['This is the BLR Center for Flourishing Communities.', '\u201cThe BLR Center exists to build healthy, resilient communities that flourish through strategic initiatives in home ownership, economic empowerment, social equity, and personal transformation, seeded by the enduring legacy of Congressman Bobby Rush.\u201d', 'We are starting in Englewood. What should people know about your block?'], 'Both, because it is our introduction', 'The Congressman. The mission is his, word for word', 'The BLR Center mark above the BLR Center name, white on navy.', function (s) {
      R(s, 0, Y(0), 600, 562, NAVY); mark(s, 180, Y(76), 240); word(s, 100, Y(366), 400, '#fff'); T(s, 300, Y(470), 'Rooted in Englewood', 26, 600, AMBER, { 'text-anchor': 'middle' });
    }],
    ['Jan 12', 'Three figures', 1, ['Why start in Englewood? Three figures.', 'The population is down 24% since 2010. 54 of every 100 households spend 30% or more of their income on housing. 47 of every 100 homes were built before 1940.', 'Our work starts with what those mean for the people who live here: affording a home, keeping it, and passing it on.', 'Source: CMAP, June 2026.'], 'BLR, for a professional audience', 'Fred. All three figures are on the approved list', 'Three figures about Englewood: down 24%, 54 of 100, and 47 of 100.', function (s) {
      R(s, 0, Y(0), 600, 562, NAVY); word(s, 40, Y(40), 220, '#fff');
      [['\u221224%', 'population since 2010'], ['54 in 100', 'households spend 30% or more', 'of their income on housing'], ['47 in 100', 'homes were built before 1940']].forEach(function (f, i) { var y = Y(110 + i * 146); R(s, 40, y, 520, 3, i ? '#33406b' : AMBER); T(s, 40, y + 70, f[0], 64, 800, AMBER); T(s, 40, y + 104, f[1] + (f[2] ? ' ' : ''), 22, 600, '#fff'); if (f[2]) T(s, 40, y + 130, f[2], 22, 600, '#fff'); });
    }],
    ['Jan 15', 'Opportunity', 0, ['King Day weekend: where neighbors can serve.', '[Event name]. [Day, date and time]. [Place and street address].', '[One sentence on what volunteers will do.] All ages welcome [if the host confirms].', 'Details at blrcenter.org.'], 'Mark, in the corner', 'Fred, after the host confirms the listing', 'An Englewood street with the words King Day weekend: where neighbors can serve.', function (s) {
      photo(s, 0, Y(0), 600, 562, 'x3', 'img/englewood_pano_2012.jpg', AMBER, 'xMinYMid'); R(s, 0, Y(300), 600, 262, NAVY, { opacity: .86 }); mark(s, 32, Y(30), 72); lines(s, 36, Y(368), ['King Day weekend:', 'where neighbors', 'can serve'], 50, 800, '#fff', 54); T(s, 36, Y(526), '[Day, time and place]', 24, 600, AMBER);
    }],
    ['Jan 18', 'King Day', 2, ['[The Congressman\u2019s King Day message, in his own words.]', 'On this date in 1993, Fresh Air aired an interview with him as a new member of Congress. Listen: [link]'], 'Photo BLR, with the mark below', 'The Congressman, every word', 'The letters BLR filled with photographs of Englewood, above the words King Day, January 18, 2027.', function (s) {
      R(s, 0, Y(0), 600, 562, NAVY); letters(s, 40, Y(56), 205); T(s, 40, Y(352), 'King Day', 76, 800, '#fff'); T(s, 40, Y(398), 'Monday, January 18, 2027', 26, 600, AMBER); mark(s, 40, Y(446), 72); T(s, 130, Y(491), 'Rooted in Englewood', 23, 600, '#fff');
    }],
    ['Jan 22', 'Interview', 0, ['[First name] has lived in Englewood for [number] years. We asked what they would build on their block.', '\u201c[Their answer, in their own words.]\u201d', 'What would you build on yours?'], 'Mark, in the corner', 'The person shown, in writing, after seeing the final version', 'Portrait of [first name] on their block.', function (s) {
      R(s, 0, Y(0), 600, 562, TINT); el('circle', { cx: 300, cy: Y(150), r: 62, fill: GREY() }, s); el('path', { d: 'M180,' + Y(330) + 'c0,-86 60,-106 120,-106s120,20 120,106z', fill: GREY() }, s); T(s, 300, Y(312), 'Portrait, with signed release', 20, 600, NAVY, { 'text-anchor': 'middle' });
      R(s, 0, Y(330), 600, 232, RED); mark(s, 32, Y(30), 72); lines(s, 36, Y(404), ['What would you build', 'on your block?'], 47, 800, NAVY, 52); T(s, 36, Y(516), '[First name], Englewood', 24, 600);
    }],
    ['Jan 28', 'First letter', 1, ['The first letter from Congressman Rush: \u201cWhy I came home to Englewood.\u201d', '[Two sentences from the letter, chosen by him.]', 'Read it here: [link]'], 'BLR, as on the letter itself', 'The Congressman, every word', 'The title of the first letter on a white page with the BLR Center name.', function (s) {
      R(s, 0, Y(0), 600, 562, '#f3f5fb'); R(s, 50, Y(44), 500, 518, '#fff', { stroke: RULE, 'stroke-width': 2 }); word(s, 90, Y(88), 230); R(s, 90, Y(140), 420, 4, NAVY); lines(s, 90, Y(214), ['Why I came', 'home to', 'Englewood'], 62, 800, NAVY, 64); T(s, 90, Y(406), 'A letter from Congressman Bobby L. Rush', 21, 600, INK2); bars(s, 90, Y(442), [420, 400, 412, 260], 10);
    }],
    ['Jan 29', 'In pictures', 0, ['January in pictures.', '[What is happening in the first photograph, and where.] [The second.] [The third.]', 'Black History Month begins Monday. [One line on what is coming.]'], 'Photo BLR. Each letter holds one photograph from the month', 'Fred, with a signed release from anyone who can be recognized', 'The letters B, L and R, each filled with a photograph from January.', function (s) {
      R(s, 0, Y(0), 600, 562, '#fff'); letters(s, 36, Y(130), 209, [['img/earle_school_2025.jpg', 'xMidYMid'], ['img/st_martin.jpg', 'xMidYMid'], ['img/cta_61st_2013.jpg', 'xMidYMid']]); T(s, 36, Y(92), 'January in pictures', 44, 800); ['[Place]', '[Place]', '[Place]'].forEach(function (t, i) { T(s, [36, 232, 391][i], Y(372), t, 20, 600, INK2); }); R(s, 36, Y(410), 528, 4, NAVY); mark(s, 36, Y(444), 72); T(s, 126, Y(476), 'Next: Black History Month', 24, 700); T(s, 126, Y(504), 'Starts Monday, February 1', 19, 400, INK2);
    }],
    ['Mar 11', 'Net-Zero', 1, ['Net-Zero Englewood is a proposed 18-month planning initiative that uses energy investment to build a stronger Englewood for the people who live there. The grant would pay for planning, not construction.', 'Where it stands: The Center\u2019s Englewood Net-Zero proposal passed the State\u2019s merit review, and a $1,000,000 planning grant is pending a final agreement with DCEO.'], 'Both, because it speaks for the institution', 'Vincent, for grant facts. Status is checked again that week', 'A drawing of homes, an apartment building, a shop and two empty lots.', function (s) {
      R(s, 0, Y(0), 600, 562, '#fff'); mark(s, 32, Y(28), 66); word(s, 116, Y(48), 200); lines(s, 36, Y(168), ['What a planning grant', 'does, and does not, pay for'], 40, 800, NAVY, 46);
      var b = $('block').querySelector('svg').cloneNode(true); b.querySelectorAll('text').forEach(function (t) { t.remove(); }); b.querySelectorAll('g').forEach(function (g) { g.removeAttribute('role'); g.removeAttribute('tabindex'); var r = g.querySelectorAll('rect'); r[r.length - 1].remove(); }); b.removeAttribute('role'); b.setAttribute('viewBox', '0 100 900 262'); b.setAttribute('x', 36); b.setAttribute('y', Y(250)); b.setAttribute('width', 528); b.setAttribute('height', 154); s.appendChild(b);
      R(s, 36, Y(438), 254, 88, NAVY); T(s, 56, Y(474), 'Would pay for', 18, 400, '#ccd6f2'); T(s, 56, Y(506), 'Planning', 28, 800, '#fff'); R(s, 310, Y(438), 254, 88, '#fff', { stroke: NAVY, 'stroke-width': 3, 'stroke-dasharray': '9 7' }); T(s, 330, Y(474), 'Would not pay for', 18, 400, INK2); T(s, 330, Y(506), 'Construction', 28, 800);
    }]
  ];
  window.BLR_picker('exTabs', X, function (a) { return a[1]; }, function (a) {
    var s = svg($('exArt'), 600, 640, a[6]); frame(s, a[2]); a[7](s); R(s, 1, 1, 598, 638, 'none', { stroke: RULE, 'stroke-width': 2 });
    $('exCap').innerHTML = ''; a[3].forEach(function (t) { var p = document.createElement('p'); p.textContent = t; $('exCap').appendChild(p); });
    window.BLR_dl($('exD'), [['When and where', a[0] + ', ' + ['Instagram', 'LinkedIn', 'Instagram and LinkedIn'][a[2]]], ['Logo', a[4]], ['Cleared by', a[5]], ['Image description', a[6]]]);
  });
})();
