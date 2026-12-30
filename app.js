/* Slides, arrows, overview, simple pickers and the notes window. No libraries. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var all = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); };
  var slides = all('.slide'), n = slides.length, cur = 0, body = document.body, canLink = true, chan = null;
  try { chan = new BroadcastChannel('blr-deck-2027'); } catch (e) {}

  /* ---- notes window ---- */
  if (/[?&]notes=1/.test(location.search)) {
    body.className = 'pres';
    var pn = document.createElement('div'); pn.className = 'pn'; body.appendChild(pn);
    var show = function (i) {
      var s = slides[i]; pn.innerHTML = '';
      var p = document.createElement('p'), h = document.createElement('h3'), u = document.createElement('ul');
      p.textContent = 'Slide ' + (i + 1) + ' of ' + n; h.textContent = s.querySelector('h1,h2').textContent;
      (window.BLR_NOTES[s.id] || []).forEach(function (t) { var l = document.createElement('li'); l.textContent = t; u.appendChild(l); });
      pn.append(p, h, u);
    };
    if (chan) { chan.onmessage = function (e) { if (e.data.at != null) show(e.data.at); }; chan.postMessage({ ask: 1 }); }
    document.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, PageDown: 1, ' ': 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (d && chan) chan.postMessage({ step: d }); });
    show(0); return;
  }

  /* ---- progress bar ---- */
  slides.forEach(function (s, i) {
    s.setAttribute('data-n', i + 1);
    var b = document.createElement('button'); b.setAttribute('aria-label', 'Slide ' + (i + 1) + ': ' + s.querySelector('h1,h2').textContent);
    if (i && s.dataset.s !== slides[i - 1].dataset.s) b.className = 'sec';
    b.addEventListener('click', function () { go(i); }); $('dots').appendChild(b);
    s.addEventListener('click', function () { if (body.classList.contains('over')) { overview(false); go(i); } });
  });
  var marks = all('#dots button');
  function go(i, quiet) {
    cur = Math.max(0, Math.min(n - 1, i));
    slides.forEach(function (s, k) { s.classList.toggle('on', k === cur); s.classList.toggle('before', k < cur); s.inert = k !== cur && !body.classList.contains('over'); });
    marks.forEach(function (b, k) { b.classList.toggle('now', k === cur); b.classList.toggle('done', k < cur); });
    $('counter').textContent = (cur + 1) + ' of ' + n; $('secName').textContent = slides[cur].dataset.s;
    $('prev').disabled = !cur; $('next').disabled = cur === n - 1;
    body.classList.toggle('on-dark', slides[cur].classList.contains('dark') && !body.classList.contains('over'));
    slides[cur].scrollTop = 0;
    /* some previews block address changes; the deck must keep working there */
    if (canLink && !quiet) { try { history.replaceState(null, '', '#' + slides[cur].id); } catch (e) { canLink = false; } }
    if (chan) chan.postMessage({ at: cur });
    document.dispatchEvent(new CustomEvent('slide', { detail: slides[cur].id }));
  }
  function overview(on) { body.classList.toggle('over', on); $('all').textContent = on ? 'Close' : 'All slides'; go(cur); if (on) slides[cur].scrollIntoView({ block: 'center' }); }
  $('prev').onclick = function () { go(cur - 1); }; $('next').onclick = function () { go(cur + 1); };
  all('[data-go]').forEach(function (b) { b.onclick = function () { go(cur + 1); }; });
  $('all').onclick = function () { overview(!body.classList.contains('over')); };
  function notes() { window.open(location.pathname + '?notes=1', 'blr-notes', 'width=560,height=720'); }
  if (/^(https?|file):$/.test(location.protocol)) $('notesBtn').onclick = notes; else $('notesBtn').hidden = true;
  if (chan) chan.onmessage = function (e) { if (e.data.ask) chan.postMessage({ at: cur }); if (e.data.step) go(cur + e.data.step); };

  /* left and right always change slides; charts use up and down */
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key, btn = e.target.closest && e.target.closest('button');
    if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !btn)) { e.preventDefault(); go(cur + 1); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); go(cur - 1); }
    else if (k === 'Home') go(0); else if (k === 'End') go(n - 1);
    else if (k === 'Escape') overview(false);
    else if (k === 'o' || k === 'O') overview(!body.classList.contains('over'));
    else if ((k === 'n' || k === 'N') && !$('notesBtn').hidden) notes();
  });
  /* swipe on phones, but not while dragging a chart */
  var sx = null, sy;
  $('deck').addEventListener('touchstart', function (e) { sx = e.target.closest('[role=slider],.scroll') ? null : e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  $('deck').addEventListener('touchend', function (e) { if (sx == null || body.classList.contains('over')) return; var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1)); });

  /* ---- pickers ---- */
  function picker(host, items, label, show) {
    host = $(host);
    items.forEach(function (it, i) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = label(it);
      b.onclick = function () { all('button', host).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); show(it); };
      host.appendChild(b); if (!i) b.click();
    });
  }
  window.BLR_picker = picker;
  picker('audList', [
    ['Donors and supporters', 'The Center is real, well run and worth starting with now.', 'LinkedIn, the Congressman\u2019s letter, and personal outreach by the Congressman and Paula', 'The mission, then why Englewood in three figures'],
    ['Englewood residents', 'This is for us, and it respects us.', 'Instagram, partner organizations, and time spent in person', 'Neighbors saying what they would build on their block'],
    ['Partners and agencies', 'The Center connects work already under way.', 'LinkedIn, Partner Spotlight and meetings', 'What a planning grant does, and does not, pay for'],
    ['Students, alumni, volunteers', 'There is a useful way to help.', 'LinkedIn, Illinois Tech newsletters and the Opportunity Board', 'Specific roles with a start date and a contact']
  ], function (a) { return a[0]; }, function (a) { $('audB').textContent = a[1]; $('audW').textContent = a[2]; $('audF').textContent = a[3]; });
  picker('roleList', [
    ['Congressman Rush', 'Founder', 'Sets the vision, mission and values. Approves anything in his name, image or voice.'],
    ['Paula Hamernick', 'Fundraising and communications strategy', 'Sets priorities and message with Fred. Clears anything about giving.'],
    ['Joel Hamernick', 'Interim director', 'Keeps programs, grants, partners and communications consistent. Assigns reviewers for posts outside the grant.'],
    ['Fred Logan', 'Communications lead, reports to Paula', 'Runs the plan and the calendar. Checks facts, sources, consent and tone. Directs Naj.'],
    ['Nasjé Adams (Naj)', 'Design and social media, reports to Fred', 'Designs, films, photographs and schedules approved posts. Reports what worked.'],
    ['Pete Miller', 'Website and digital systems', 'Runs the website, email, accounts and security.'],
    ['Vincent Barnes', 'CEP Strategies Consortium', 'Lead consultant for the DCEO grant. Leads program design, capital development, the Community Net-Zero Plan, and the Community Investment Fund; co-leads commercial development; and guides implementation across all grant activities, with the Center overseeing as grantee.'],
    ['Audrey Gayles', 'Office and executive support', 'Runs the Congressman\u2019s schedule and office, and confirms contact details.'],
    ['April Welch', 'Board Secretary', 'Confirms the board roster, biographies and consent. Connects us with Illinois Tech.'],
    ['Vanessa Taliferro', 'Grant writer', 'Writes grant proposals in the same approved language.']
  ], function (a) { return a[0]; }, function (a) { $('roleR').textContent = a[1]; $('roleX').textContent = a[2]; $('roleX').style.fontSize = a[2].length > 160 ? '1.3em' : ''; });
  var paths = [
    ['A routine post', 'Fred clears it', '29 posts', 'Jan 15. King Day weekend: where neighbors can serve.', 'Listings confirmed with the host, photographs we have rights to, figures from the approved list.', 'It waits. A cleared post from the reserve runs in its place.'],
    ['The Congressman\u2019s words or image', 'The Congressman', '24 posts', 'Jan 28. His first letter: why I came home to Englewood.', 'It sounds like him, it is accurate, and he is comfortable with the photograph.', 'It waits for him, however long that takes. Nothing goes out in his name without his yes.'],
    ['A fact about the grant', 'Vincent Barnes', '10 posts', 'Mar 11. What a planning grant does, and does not, pay for.', 'The approved status sentence and description, word for word. Grant facts only.', 'The grant line comes out, or the post waits.'],
    ['Housing, energy or health', 'Reviewer named by Joel', '24 posts', 'Jan 25. Buy a home, keep a home, pass it on: three kinds of homeowner.', 'The information is right, current and general, with a source.', 'These posts wait until Joel names a reviewer. The first is due January 25.'],
    ['Wills, taxes, credit or insurance', 'A qualified person', '14 posts', 'Feb 17. Credit, savings, debt: which to tackle first.', 'It is legally sound, and it never reads as advice for one person\u2019s situation.', 'These posts wait until someone qualified is found. The first is due February 17.'],
    ['A partner or a resident', 'The person or partner shown', '26 posts', 'Jan 22. Interview 1: what would you build on your block?', 'Signed consent, the right name and title, and a final look at the clip or quote.', 'It does not run. A person can say no at any point.'],
    ['Giving or donors', 'Paula Hamernick', '4 posts', 'Jan 19. Why an institution needs program funding and operating support.', 'One giving message, one giving link, and no donor named without permission.', 'It waits for Paula.']
  ];
  function dl(host, rows) { host.innerHTML = ''; rows.forEach(function (r) { var d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = r[0]; v.textContent = r[1]; d.append(t, v); host.appendChild(d); }); }
  window.BLR_dl = dl;
  picker('pathList', paths, function (a) { return a[0]; }, function (a) {
    $('pathSteps').innerHTML = '';
    [['Draft', 'Naj, 7 days before'], ['Check', 'Fred, 5 days before'], ['Clear', a[1] + ', 3 days before'], ['Record', 'Name and date, same day'], ['Post', 'Naj schedules it']].forEach(function (s, i) {
      var l = document.createElement('li'), b = document.createElement('b'), t = document.createElement('span'); b.textContent = s[0]; t.textContent = s[1]; if (i === 2) l.className = 'hot'; l.append(b, t); $('pathSteps').appendChild(l);
    });
    dl($('pathD'), [['Example from the calendar', a[3]], ['What they look for', a[4]], ['If it is not cleared in time', a[5]]]);
  });
  all('#pathList button').forEach(function (b, i) { var m = document.createElement('small'); m.textContent = paths[i][2]; b.appendChild(m); });
  all('#pillars button').forEach(function (b) { b.onclick = function () { all('#pillars button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }; });
  var dec = all('#decList button');
  dec.forEach(function (b) { b.onclick = function () { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); var k = dec.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; }).length; $('decCount').textContent = k + ' of ' + dec.length + ' agreed' + (k === dec.length ? '. Ready for January 11.' : ''); }; });

  var h = slides.map(function (s) { return s.id; }).indexOf(location.hash.slice(1));
  go(h > 0 ? h : 0, true);
})();
