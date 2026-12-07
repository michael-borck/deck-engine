/* deck-engine — a small, dependency-free HTML slide engine.

   Origin: adapted from Dylan Davis's AI-Foundations deck, with permission.
   See NOTICE.md. Extended with chapters, presenter, timer, print and a
   configurable landscape/portrait canvas.

   Keys: Right/Space/PageDown/Down next · Left/PageUp/Up back · Home/End
         1..N jump to a chapter · n presenter (cues) · N presenter (script)
         V switch cues/script · M notes · S next theme · L light/dark
         T timer · R reset timer · B or . blank · F fullscreen · H key list
   URL:  #12 opens slide 12 · ?print lays out every slide for PDF export
         ?theme=notebook&scheme=dark forces a theme and scheme

   Config (set window.DECK_CONFIG before loading this file):
     chapters:     [{ label, time, accent }]
     chapterNoun:  'SESSION'
     navNumbers:   true
     stage:        { orientation: 'landscape' | 'portrait',
                     width, height, sizes: { landscape: {width,height}, portrait: {...} } }
     presenter:    { name: 'deck-presenter' }
     theme:        'default' | 'notebook' | a custom name
     scheme:       'light' | 'dark' (default: the theme's own)
     themes:       the themes S cycles through (their stylesheets must be linked)

   A chapter may carry per-scheme accents: { accent, accents: { light: '#8A5A00' } }.
   Notes: aside.notes holds short cues, aside.notes-script a full script.
*/
(function () {
  'use strict';

  var PRESETS = {
    landscape: { width: 1280, height: 720 },
    portrait: { width: 720, height: 1280 }
  };

  var cfg = window.DECK_CONFIG || {};
  var legacy = window.DECK_CH || [];
  var chapters = (cfg.chapters && cfg.chapters.length ? cfg.chapters : legacy).map(function (c) {
    return {
      label: c.label || '',
      time: c.time || '',
      accent: c.accent || c.acc || '',
      accents: c.accents || {}
    };
  });
  if (!chapters.length) {
    chapters = [{ label: cfg.chapterNoun || 'DECK', time: '', accent: '', accents: {} }];
  }

  /* ---------- themes ----------
     Two independent choices: the theme (the look: default, notebook, ...) and
     the scheme (light or dark). Both are attributes on <html>; the stylesheets
     do the rest. S cycles themes, L switches light/dark. */
  var root = document.documentElement;
  var query = new URLSearchParams(location.search);
  var themes = (cfg.themes && cfg.themes.length ? cfg.themes : ['default']).slice();
  var theme = 'default';
  var scheme = 'dark';
  function setTheme(name, wanted) {
    if (name === 'light') { name = 'default'; wanted = wanted || 'light'; }
    theme = name || 'default';
    if (themes.indexOf(theme) < 0) themes.push(theme);
    root.dataset.theme = theme;
    root.removeAttribute('data-scheme');
    var own = getComputedStyle(root).getPropertyValue('--default-scheme').trim();
    scheme = wanted === 'light' || wanted === 'dark' ? wanted : (own === 'light' ? 'light' : 'dark');
    root.dataset.scheme = scheme;
  }
  setTheme(query.get('theme') || cfg.theme || root.dataset.theme, query.get('scheme') || cfg.scheme);

  /* Chapter accents are authored for one background. On the other they are
     darkened (light page) or lightened (dark page) until text clears 4.5:1,
     unless the chapter names its own: accents: { light: '#8A5A00' }. */
  function lum(rgb) {
    var a = rgb.map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }
  function readable(hex) {
    var m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex).trim());
    if (!m) return hex;
    var h = m[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var rgb = [0, 2, 4].map(function (k) { return parseInt(h.substr(k, 2), 16); });
    var guard = 0;
    if (scheme === 'light') {
      while (1.05 / (lum(rgb) + 0.05) < 4.5 && guard++ < 40) {
        rgb = rgb.map(function (v) { return Math.round(v * 0.93); });
      }
    } else {
      while (lum(rgb) < 0.23 && guard++ < 40) {
        rgb = rgb.map(function (v) { return Math.round(v + (255 - v) * 0.1); });
      }
    }
    return '#' + rgb.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join('');
  }
  function accentOf(c) {
    if (!c) return '';
    var own = c.accents || {};
    var pick = own[theme + '-' + scheme] || own[scheme];
    if (pick) return pick;
    return c.accent ? readable(c.accent) : '';
  }

  var noun = cfg.chapterNoun || 'SESSION';
  var navNumbers = cfg.navNumbers !== false;
  var stageCfg = cfg.stage || {};
  var defaultOrient = stageCfg.orientation === 'portrait' ? 'portrait' : 'landscape';
  var sizes = {
    landscape: { width: PRESETS.landscape.width, height: PRESETS.landscape.height },
    portrait: { width: PRESETS.portrait.width, height: PRESETS.portrait.height }
  };
  if (stageCfg.width && stageCfg.height) {
    sizes[defaultOrient] = { width: +stageCfg.width, height: +stageCfg.height };
  }
  if (stageCfg.sizes) {
    Object.keys(stageCfg.sizes).forEach(function (key) {
      var s = stageCfg.sizes[key];
      if (s && s.width && s.height) sizes[key] = { width: +s.width, height: +s.height };
    });
  }

  var $ = function (q, el) { return (el || document).querySelector(q); };
  var $$ = function (q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  };

  var stage = $('#stage');
  var slides = $$('.slide');
  if (!stage || !slides.length) return;

  var chOf = function (sl) { return +(sl.dataset.ch || 0); };
  var orientOf = function (sl) {
    return sl.dataset.orientation === 'portrait' || sl.dataset.orientation === 'landscape'
      ? sl.dataset.orientation
      : defaultOrient;
  };
  var sizeOf = function (sl) { return sizes[orientOf(sl)] || sizes[defaultOrient]; };
  slides.forEach(function (sl) {
    if (sl.dataset.orientation) sl.dataset.authoredOrientation = sl.dataset.orientation;
    else sl.dataset.orientation = defaultOrient;
  });
  var chStart = chapters.map(function (_, c) {
    return slides.findIndex(function (sl) { return chOf(sl) === c; });
  });

  function stepsOf(sl) {
    if (sl.dataset.steps !== undefined) return +sl.dataset.steps;
    var els = $$('[data-s]', sl);
    return els.length ? Math.max.apply(null, els.map(function (e) { return +e.dataset.s; })) : 0;
  }
  var minOf = function (sl) { return sl.dataset.mode === 'spot' ? 1 : 0; };
  var titleOf = function (sl) {
    if (sl.dataset.title) return sl.dataset.title;
    var t = $('.t', sl);
    return t ? t.textContent.trim() : '';
  };

  function apply(sl, step, all) {
    sl.dataset.cur = step;
    $$('[data-s]', sl).forEach(function (e) {
      var n = +e.dataset.s;
      if (sl.dataset.mode === 'spot') {
        e.classList.toggle('lit', all || n === step);
        e.classList.toggle('dimd', !all && n !== step);
      } else {
        e.classList.toggle('on', all || n <= step);
      }
    });
  }

  /* ---------- print mode ---------- */
  if (query.has('print')) {
    document.body.classList.add('print');
    var pageStyle = document.createElement('style');
    pageStyle.textContent =
      '@page land{size:' + sizes.landscape.width + 'px ' + sizes.landscape.height + 'px;margin:0}' +
      '@page port{size:' + sizes.portrait.width + 'px ' + sizes.portrait.height + 'px;margin:0}' +
      '@page{size:' + sizes[defaultOrient].width + 'px ' + sizes[defaultOrient].height + 'px;margin:0}';
    document.head.appendChild(pageStyle);
    slides.forEach(function (sl) {
      var c = chapters[chOf(sl)] || chapters[0];
      var size = sizeOf(sl);
      sl.dataset.orientation = orientOf(sl);
      sl.style.width = size.width + 'px';
      sl.style.height = size.height + 'px';
      sl.style.page = orientOf(sl) === 'portrait' ? 'port' : 'land';
      var pa = accentOf(c);
      if (pa) sl.style.setProperty('--acc', pa);
      else sl.style.removeProperty('--acc');
      var ps = sl.dataset.printStep;
      apply(sl, ps !== undefined ? +ps : stepsOf(sl), ps === undefined);
    });
    return;
  }

  /* ---------- chrome ---------- */
  var nav = $('#nav');
  chapters.forEach(function (c, n) {
    var d = document.createElement('div');
    d.className = 'nv';
    var num = navNumbers ? String(n + 1).padStart(2, '0') + ' ' : '';
    d.innerHTML = '<span class="bar"></span><span class="lb">' + esc(num + c.label) +
      (c.time ? '<span class="tm">' + esc(c.time) + '</span>' : '') + '</span>';
    nav.appendChild(d);
  });
  var nvs = $$('.nv', nav);
  $('#ct').textContent = slides.length;

  var i = 0;
  var s = 0;
  var h = parseInt(location.hash.slice(1), 10);
  if (h >= 1 && h <= slides.length) i = h - 1;
  s = minOf(slides[i]);

  /* ---------- notes drawer (M) ---------- */
  var drawer = document.createElement('div');
  drawer.id = 'notes-drawer';
  document.body.appendChild(drawer);
  var toast = document.createElement('div');
  toast.id = 'deck-toast';
  document.body.appendChild(toast);
  var toastT = null;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toast.classList.remove('on'); }, 6000);
  }
  /* Two kinds of notes. Cues are short prompts; the script is the full text.
     Each falls back to the other, so a deck with only one kind still works. */
  var anyScript = !!$('aside.notes-script');
  var anyNotes = anyScript || !!$('aside.notes');
  var notesMode = 'cues';
  function notesOf(sl) {
    var cues = $('aside.notes', sl);
    var script = $('aside.notes-script', sl);
    return notesMode === 'script' ? (script || cues) : (cues || script);
  }
  function updateDrawer() {
    if (!drawer.classList.contains('on')) return;
    var n = notesOf(slides[i]);
    drawer.innerHTML = '<div class="dh">' + (i + 1) + ' · ' + esc(titleOf(slides[i])) +
      (anyScript ? ' <span>' + (notesMode === 'script' ? 'SCRIPT' : 'CUES') + ' · V to switch</span>' : '') +
      ' <span>M to hide</span></div>' +
      (n ? n.innerHTML
        : anyNotes ? '<p>No notes for this slide.</p>'
        : '<p>This copy has no speaker notes. Open the source deck instead.</p>');
  }
  function toggleDrawer() {
    drawer.classList.toggle('on');
    updateDrawer();
  }

  /* ---------- fit and orientation ---------- */
  var curW = sizes[defaultOrient].width;
  var curH = sizes[defaultOrient].height;
  function fit() {
    var k = Math.min(innerWidth / curW, innerHeight / curH);
    stage.style.transform = 'scale(' + k + ')';
  }
  function setStage(sl) {
    var o = orientOf(sl);
    var size = sizes[o] || sizes[defaultOrient];
    curW = size.width;
    curH = size.height;
    stage.dataset.orientation = o;
    stage.style.width = curW + 'px';
    stage.style.height = curH + 'px';
    stage.style.setProperty('--sw', curW + 'px');
    stage.style.setProperty('--sh', curH + 'px');
    fit();
  }

  function render() {
    var sl = slides[i];
    var ci = chOf(sl);
    var c = chapters[ci] || chapters[0];
    var acc = accentOf(c);
    if (acc) root.style.setProperty('--acc', acc);
    else root.style.removeProperty('--acc');
    setStage(sl);
    slides.forEach(function (x, n) {
      x.classList.toggle('cur', n === i);
      x.setAttribute('aria-hidden', n === i ? 'false' : 'true');
    });
    nvs.forEach(function (n, x) {
      n.classList.toggle('cur', x === ci);
      n.classList.toggle('done', x < ci);
    });
    $('#cn').textContent = i + 1;
    apply(sl, s);
    history.replaceState(null, '', '#' + (i + 1));
    showTimer();
    updatePresenter();
    updateDrawer();
  }

  function go(dir) {
    var sl = slides[i];
    if (dir > 0) {
      if (s < stepsOf(sl)) s++;
      else if (i < slides.length - 1) { i++; s = minOf(slides[i]); }
    } else {
      if (s > minOf(sl)) s--;
      else if (i > 0) { i--; s = stepsOf(slides[i]); }
    }
    render();
  }
  function jump(n) {
    if (n >= 0 && n < slides.length) { i = n; s = minOf(slides[i]); render(); }
  }

  /* ---------- live orientation ---------- */
  function toggleSlideOrientation() {
    var sl = slides[i];
    var next = orientOf(sl) === 'portrait' ? 'landscape' : 'portrait';
    sl.dataset.orientation = next;
    render();
    say('This slide: ' + next + '. Press O to reset the deck.');
  }
  function toggleDeckOrientation() {
    defaultOrient = defaultOrient === 'portrait' ? 'landscape' : 'portrait';
    slides.forEach(function (sl) {
      sl.dataset.orientation = sl.dataset.authoredOrientation || defaultOrient;
    });
    render();
    say('Deck default: ' + defaultOrient + '. Press o to rotate one slide.');
  }

  /* ---------- theme (S), light/dark (L), key help (H) ---------- */
  function sayTheme() {
    say('Theme: ' + theme + ', ' + scheme + '.  S next theme · L light/dark');
  }
  function cycleTheme() {
    if (themes.length < 2) { say('This deck has one theme.'); return; }
    setTheme(themes[(themes.indexOf(theme) + 1) % themes.length]);
    render();
    sayTheme();
  }
  function toggleScheme() {
    setTheme(theme, scheme === 'light' ? 'dark' : 'light');
    render();
    sayTheme();
  }

  var KEYS = [
    ['→ Space', 'next'], ['←', 'back'], ['Home / End', 'first / last slide'],
    ['1–9', 'jump to a chapter'], ['S', 'next theme (style)'], ['L', 'light / dark'],
    ['n', 'presenter: cues'], ['Shift+N', 'presenter: full script'], ['V', 'switch cues / script'],
    ['M', 'notes on this screen'], ['T', 'start / pause timer'], ['R', 'reset timer'],
    ['B', 'blank the screen'], ['F', 'fullscreen'], ['o / O', 'rotate slide / deck'],
    ['H or ?', 'this list']
  ];
  var help = document.createElement('div');
  help.id = 'deck-help';
  help.innerHTML = '<div class="hh">Keys <span>H or Esc to close</span></div><dl>' +
    KEYS.map(function (k) { return '<dt>' + esc(k[0]) + '</dt><dd>' + esc(k[1]) + '</dd>'; }).join('') + '</dl>';
  document.body.appendChild(help);

  /* ---------- exercise timer ---------- */
  var tEl = $('#timer');
  var tm = { slide: -1, left: 0, run: false, last: 0 };
  var fmt = function (sec) {
    var a = Math.abs(Math.round(sec));
    var m = Math.floor(a / 60);
    var r = a % 60;
    return (sec < 0 ? '+' : '') + m + ':' + String(r).padStart(2, '0');
  };
  function showTimer() {
    var vis = tm.slide === i || tm.run;
    tEl.classList.toggle('show', vis);
    tEl.classList.toggle('paused', vis && !tm.run);
    tEl.classList.toggle('over', tm.left < 0);
    tEl.textContent = fmt(tm.left);
  }
  function toggleTimer() {
    var mins = +slides[i].dataset.min || 0;
    if (tm.slide !== i) {
      if (!mins) return;
      tm.slide = i;
      tm.left = mins * 60;
      tm.run = true;
      tm.last = Date.now();
    } else {
      tm.run = !tm.run;
      tm.last = Date.now();
    }
    showTimer();
  }
  function resetTimer() {
    tm.slide = -1;
    tm.left = 0;
    tm.run = false;
    showTimer();
  }
  setInterval(function () {
    if (tm.run) {
      var now = Date.now();
      tm.left -= (now - tm.last) / 1000;
      tm.last = now;
      showTimer();
    }
    tickPresenter();
  }, 250);

  /* ---------- presenter window ---------- */
  var pw = null;
  var t0 = Date.now();
  var notesSize = 19;
  var PRESENTER = '<!doctype html><html><head><meta charset="utf-8"><title>Presenter</title><style>' +
    'body{margin:0;background:#0A0C10;color:#ECE7DB;font:16px/1.5 system-ui,sans-serif;display:flex;flex-direction:column;height:100vh}' +
    'header{display:flex;gap:16px;align-items:center;flex-wrap:wrap;padding:14px 24px;border-bottom:1px solid rgba(236,231,219,.15);font-family:ui-monospace,monospace;font-size:13px;letter-spacing:.1em;color:rgba(236,231,219,.6)}' +
    'header b{color:color-mix(in srgb,var(--acc,#E8B54D) 62%,#fff);font-size:22px}' +
    '.seg{display:inline-flex;border:1px solid rgba(236,231,219,.28);border-radius:7px;overflow:hidden}' +
    '.seg button{border:none;border-radius:0;padding:4px 12px;font-size:12px;letter-spacing:.06em}' +
    '.seg button.on{background:color-mix(in srgb,var(--acc,#E8B54D) 62%,#fff);color:#0A0C10;font-weight:700}' +
    '.sz{display:inline-flex;gap:4px}' +
    '#ttl{font:600 26px/1.25 Georgia,serif;padding:18px 24px 4px}' +
    '#step{padding:0 24px;font-family:ui-monospace,monospace;font-size:12px;letter-spacing:.12em;color:rgba(236,231,219,.5)}' +
    '#notes{flex:1;overflow:auto;padding:12px 24px 24px;font-size:19px}' +
    '#notes ul,#notes ol{padding-left:22px}#notes li{margin:6px 0}#notes p{margin:8px 0}' +
    '#notes .none{color:rgba(236,231,219,.4)}' +
    '#notes .cue,#notes .cue-slide{display:inline-block;margin:8px 0 2px;padding:2px 9px;border-radius:5px;font-family:ui-monospace,monospace;font-size:12.5px;letter-spacing:.04em;font-weight:700}' +
    '#notes .cue{background:rgba(232,181,77,.2);border:1px solid rgba(232,181,77,.55);color:#F3CA73}' +
    '#notes .cue-slide{background:rgba(100,194,210,.18);border:1px solid rgba(100,194,210,.5);color:#8AD8E5}' +
    '#notes .pocket,#notes .cite-map{margin:12px 0;padding:10px 14px;border-radius:4px;font-size:.92em}' +
    '#notes .pocket{background:rgba(232,181,77,.10);border-left:3px solid #E8B54D}' +
    '#notes .cite-map{background:rgba(100,194,210,.10);border-left:3px solid #64C2D2}' +
    '#notes .cm-h{font-family:ui-monospace,monospace;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#64C2D2;margin-bottom:5px;font-weight:700}' +
    'footer{padding:12px 24px;border-top:1px solid rgba(236,231,219,.15);color:rgba(236,231,219,.6);font-size:15px;display:flex;justify-content:space-between;gap:16px}' +
    'footer .hint{font-family:ui-monospace,monospace;font-size:11.5px;color:rgba(236,231,219,.4)}' +
    '.grow{flex:1}#ex.over{color:#E5745A}button{background:none;border:1px solid rgba(236,231,219,.3);color:inherit;border-radius:6px;padding:2px 10px;cursor:pointer;font:inherit}' +
    '</style></head><body>' +
    '<header><span><b id="pn"></b> / <span id="pt"></span></span><span id="pch"></span>' +
    '<span class="seg" id="seg" role="group" aria-label="Notes view"><button id="m-cues" type="button">Cues (n)</button><button id="m-script" type="button">Script (N)</button></span>' +
    '<span class="sz"><button id="sz-d" type="button" title="Smaller text">A−</button><button id="sz-u" type="button" title="Larger text">A+</button></span>' +
    '<span class="grow"></span>' +
    '<span>ELAPSED <b id="el">0:00</b> <button id="rs" type="button">reset</button></span><span>EXERCISE <b id="ex">-</b></span><span>CLOCK <b id="ck"></b></span></header>' +
    '<div id="ttl"></div><div id="step"></div><div id="notes"></div>' +
    '<footer><span>NEXT &nbsp; <span id="nx"></span></span><span class="hint" id="hint"></span></footer></body></html>';

  function setNotesMode(mode, quiet) {
    notesMode = mode === 'script' ? 'script' : 'cues';
    updatePresenter(true);
    updateDrawer();
    if (!quiet && !(pw && !pw.closed) && !drawer.classList.contains('on')) {
      say('Notes: ' + notesMode + '. Press N for the presenter window or M to show them here.');
    }
  }
  function openPresenter(mode) {
    if (!anyNotes) {
      say('No speaker notes in this copy. Open the source deck instead.');
      return;
    }
    if (mode) notesMode = mode;
    if (pw && !pw.closed) {
      updatePresenter(true);
      updateDrawer();
      pw.focus();
      return;
    }
    var name = (cfg.presenter && cfg.presenter.name) || 'deck-presenter';
    pw = window.open('', name, 'width=1040,height=760');
    if (!pw) {
      say('The presenter window was blocked. Allow pop-ups for this page and press N again, or press M to show the notes here.');
      return;
    }
    pw.document.open();
    pw.document.write(PRESENTER);
    pw.document.close();
    pw.document.addEventListener('keydown', onKey);
    var byId = function (id) { return pw.document.getElementById(id); };
    byId('rs').onclick = function () { t0 = Date.now(); tickPresenter(); };
    byId('m-cues').onclick = function () { setNotesMode('cues', true); };
    byId('m-script').onclick = function () { setNotesMode('script', true); };
    byId('sz-d').onclick = function () { notesSize = Math.max(14, notesSize - 2); updatePresenter(false); };
    byId('sz-u').onclick = function () { notesSize = Math.min(30, notesSize + 2); updatePresenter(false); };
    if (!anyScript) byId('seg').style.display = 'none';
    byId('hint').textContent = anyScript ? 'n cues · Shift+N script · V switch' : '';
    t0 = Date.now();
    updatePresenter(true);
    updateDrawer();
  }
  function updatePresenter(resetScroll) {
    if (!pw || pw.closed) return;
    var d = pw.document;
    var sl = slides[i];
    var nx = slides[i + 1];
    var ci = chOf(sl);
    var c = chapters[ci] || chapters[0];
    if (c && c.accent) d.documentElement.style.setProperty('--acc', c.accent);
    else d.documentElement.style.removeProperty('--acc');
    d.getElementById('pn').textContent = i + 1;
    d.getElementById('pt').textContent = slides.length;
    d.getElementById('pch').textContent = noun + ' ' + String(ci + 1).padStart(2, '0') + ' · ' + c.label;
    d.getElementById('ttl').textContent = titleOf(sl);
    var st = stepsOf(sl);
    d.getElementById('step').textContent = st ? 'STEP ' + s + ' OF ' + st : '';
    d.getElementById('m-cues').classList.toggle('on', notesMode === 'cues');
    d.getElementById('m-script').classList.toggle('on', notesMode === 'script');
    var box = d.getElementById('notes');
    var n = notesOf(sl);
    box.style.fontSize = notesSize + 'px';
    box.innerHTML = n ? n.innerHTML : '<p class="none">No notes for this slide.</p>';
    if (resetScroll !== false) box.scrollTop = 0;
    d.getElementById('nx').textContent = nx ? titleOf(nx) : 'End of deck';
    tickPresenter();
  }
  function tickPresenter() {
    if (!pw || pw.closed) return;
    var d = pw.document;
    d.getElementById('el').textContent = fmt((Date.now() - t0) / 1000);
    d.getElementById('ck').textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    var ex = d.getElementById('ex');
    ex.textContent = tm.slide >= 0 ? fmt(tm.left) + (tm.run ? '' : ' ‖') : '-';
    ex.className = tm.left < 0 ? 'over' : '';
  }

  /* ---------- input ---------- */
  function onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    if (['ArrowRight', 'PageDown', ' ', 'ArrowDown'].indexOf(k) !== -1) { e.preventDefault(); go(1); }
    else if (['ArrowLeft', 'PageUp', 'ArrowUp'].indexOf(k) !== -1) { e.preventDefault(); go(-1); }
    else if (k === 'Home') { e.preventDefault(); jump(0); }
    else if (k === 'End') { e.preventDefault(); jump(slides.length - 1); }
    else if (/^[1-9]$/.test(k) && +k <= chapters.length) {
      var n = chStart[+k - 1];
      if (n >= 0) { e.preventDefault(); jump(n); }
    }
    else if (k === 'n') openPresenter('cues');
    else if (k === 'N') openPresenter(anyScript ? 'script' : 'cues');
    else if (k === 'v' || k === 'V') setNotesMode(notesMode === 'cues' ? 'script' : 'cues');
    else if (k === 'l' || k === 'L') toggleScheme();
    else if (k === 's' || k === 'S') cycleTheme();
    else if (k === 'h' || k === 'H' || k === '?') help.classList.toggle('on');
    else if (k === 'Escape') help.classList.remove('on');
    else if (k === 'm' || k === 'M') toggleDrawer();
    else if (k === 'o') toggleSlideOrientation();
    else if (k === 'O') toggleDeckOrientation();
    else if (k === 't' || k === 'T') toggleTimer();
    else if (k === 'r' || k === 'R') resetTimer();
    else if (k === 'b' || k === 'B' || k === '.') $('#blank').classList.toggle('on');
    else if (k === 'f' || k === 'F') {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen();
    }
  }
  addEventListener('keydown', onKey);

  var tx = null;
  addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    tx = null;
  });
  addEventListener('resize', fit);
  addEventListener('hashchange', function () {
    var n = parseInt(location.hash.slice(1), 10);
    if (n >= 1 && n <= slides.length) jump(n - 1);
  });

  fit();
  render();
})();
