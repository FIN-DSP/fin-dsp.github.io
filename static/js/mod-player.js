/* Mod Player window — the UI layer for FIN-DSP MOD Radio.
   All playback lives in the persistent engine (mod-engine.js), which
   survives navigation so the music never stops. This file only renders
   the window (library tree, playlist, LCD, VU, the big visualizer
   pane, the skin picker) and binds it to the engine.
   It is re-runnable: the pjax layer re-executes it whenever you land
   on the player page, and it re-binds to the fresh DOM and the
   already-running engine. A teardown (VU timer + engine subscriptions)
   is registered so a swap away leaves nothing running. */
(function () {
  if (!window.MOD_ENGINE) return;
  var E = window.MOD_ENGINE;

  /* Defensive: if a previous UI instance was not torn down (a swap
     that skipped the registry), tear it down now. Idempotent. */
  if (window.__modPlayerTeardown) {
    try { window.__modPlayerTeardown(); } catch (e) {}
    window.__modPlayerTeardown = null;
  }

  var statusEl = document.getElementById('modStatus');
  var titleEl = document.getElementById('modTitle');
  var infoEl = document.getElementById('modInfo');
  var posEl = document.getElementById('modPos');
  var vuEl = document.getElementById('modVu');
  var dropZone = document.getElementById('dropZone');
  var fileInput = document.getElementById('modFile');
  var treeEl = document.getElementById('modTree');
  var treeNoteEl = document.getElementById('modTreeNote');
  var queueEl = document.getElementById('modQueue');
  var timeEl = document.getElementById('modTime');
  var titleWrapEl = document.getElementById('modTitleWrap');
  var volEl = document.getElementById('modVol');
  var vizBtn = document.getElementById('modVizBtn');
  var vizPane = document.getElementById('modVizPane');
  var vizCanvas = document.getElementById('modVizCanvas');
  var vizPresetEl = document.getElementById('modVizPreset');
  var vizNextBtn = document.getElementById('modVizNext');
  var vizPrevBtn = document.getElementById('modVizPrev');
  var vizRandomBtn = document.getElementById('modVizRandom');
  var vizShuffleEl = document.getElementById('modVizShuffle');
  var vizSkinEl = document.getElementById('modVizSkin');
  var vizScaleEl = document.getElementById('modVizScale');
  var vizFullBtn = document.getElementById('modVizFull');
  var vizSearchEl = document.getElementById('modVizSearch');
  var vizSearchResultsEl = document.getElementById('modVizSearchResults');
  var vizEngineEl = document.getElementById('modVizEngine');
  var pmCanvas = document.getElementById('modPmCanvas');
  var favBtn = document.getElementById('modFavBtn');
  var downloadBtn = document.getElementById('modDownload');
  var shareBtn = document.getElementById('modShare');
  var favListEl = document.getElementById('modFavList');
  var favCountEl = document.getElementById('modFavCount');
  var detailsEl = document.getElementById('modDetails');
  if (!statusEl || !treeEl) return; /* not the player page */

  var vuTimer = null;
  var timeMode = 'elapsed'; /* 'elapsed' | 'remaining' */
  var viz = null;
  var vizOn = false;
  var vizAttachedNode = null;
  var vizRaf = 0;
  var vizShuffle = false;
  var vizAutoTimer = 0; /* auto-shuffle timer: advances the preset while playing */
  var VIZ_AUTO_BASE_MS = 16000; /* MilkDrop 2 default: 16s per preset */
  var VIZ_AUTO_JITTER_MS = 10000; /* plus a random extra of up to 10s, drawn once per preset */
  var vizSkin = 'site';
  var vizSearchMatches = []; /* indices into E.viz.names() shown as results */
  var vizSearchActive = -1;  /* highlighted result, -1 = none */
  /* projectM (alternate visualizer engine, Koel's single-threaded wasm).
     The .milk preset list lives in FIN-DSP/fin-dsp-presets-milk (NOT the
     site repo); the engine js+wasm are vendored under
     static/assets/js/projectm/. Butterchurn stays the default. */
  var MILK_BASE = 'https://raw.githubusercontent.com/FIN-DSP/fin-dsp-presets-milk/main/';
  var PM_JS = '/assets/js/projectm/koel_projectm.js';
  var PM_WASM_DIR = '/assets/js/projectm/';
  var pmEngine = 'butterchurn'; /* 'butterchurn' | 'projectm' — remembered */
  var pmModule = null;          /* Koel Emscripten Module (window-persisted) */
  var pmInitFn = null;          /* cwrap'd koel_projectm_init (ccall is NOT exported) */
  var pmLoadPresetFn = null;    /* cwrap'd koel_projectm_load_preset */
  var pmResizeFn = null;        /* cwrap'd koel_projectm_resize */
  var pmDestroyFn = null;       /* cwrap'd koel_projectm_destroy */
  var pmModuleState = 'idle';   /* idle | loading | ready | failed */
  var pmModuleQueue = [];
  var pmNames = [];             /* [{name, file}] from milk-index.json */
  var pmIdx = -1;
  var pmIndexState = 'idle';    /* idle | loading | ready | failed */
  var pmIndexQueue = [];
  var pmPresetCache = {};       /* file -> .milk text */
  var pmRaf = 0;
  var pmAnalyser = null;        /* AnalyserNode feeding PCM to projectM */
  var pmAnData = null;          /* Float32Array time-domain samples */
  var pmAnNode = null;          /* audio node connected to pmAnalyser */
  var pmPcmBuf = 0;             /* wasm heap buffer for PCM */
  var pmPcmBufLen = 0;
  var pmInited = false;         /* projectM instance + GL context live */
  var deepLinked = false;    /* ?track= deep link plays once, on library load */
  var FAV_KEY = 'fin-dsp-favorites';
  var favs = [];
  try { favs = JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); if (!Array.isArray(favs)) favs = []; } catch (e) { favs = []; }
  var unsubs = [];
  var tornDown = false;

  function fmtTime(s) {
    if (!isFinite(s) || s <= 0) return '—';
    var m = Math.floor(s / 60), ss = Math.floor(s % 60);
    return m + ':' + (ss < 10 ? '0' : '') + ss;
  }
  function fmtClock(s) {
    if (!isFinite(s) || s < 0) return '—';
    var m = Math.floor(s / 60), ss = Math.floor(s % 60);
    return m + ':' + (ss < 10 ? '0' : '') + ss;
  }
  function cleanText(v) {
    return String(v || '').replace(/[\x00-\x1F\x7F]/g, '').replace(/\s+/g, ' ').trim();
  }
  function trackLabel(t) {
    return cleanText(t.title || t.name) + (t.artist ? ' — ' + cleanText(t.artist) : '');
  }
  function extOf(name) { return (name.split('.').pop() || '').toLowerCase(); }

  /* ---- LCD / VU (polls the engine every 250ms) ---- */
  function updateLcdTime() {
    if (!timeEl) return;
    var st = E.getState();
    var total = st.duration;
    var el = st.elapsed || 0;
    if (timeMode === 'remaining' && total) {
      timeEl.textContent = '-' + fmtClock(Math.max(0, total - el)) + ' / ' + fmtClock(total);
    } else if (timeMode === 'remaining') {
      var vu = E.getVu();
      timeEl.textContent = 'Pos ' + (vu.position || 0) + '/' + (vu.songlen || 0);
    } else if (total) {
      timeEl.textContent = fmtClock(el) + ' / ' + fmtClock(total);
    } else {
      timeEl.textContent = fmtClock(el);
    }
  }
  function updateMarquee() {
    if (!titleWrapEl || !titleEl) return;
    var need = titleEl.scrollWidth > titleWrapEl.clientWidth + 1;
    titleWrapEl.classList.toggle('scrolling', need);
  }
  function startVu() {
    if (vuTimer) return;
    vuTimer = setInterval(function () {
      updateLcdTime();
      updateMarquee();
      var vu = E.getVu();
      if (vu.kind === 'openmpt') {
        if (posEl) posEl.textContent = 'Position: ' + fmtTime(vu.position) + ' / ' + fmtTime(vu.duration);
        return;
      }
      if (!vu.playing) return;
      if (posEl) {
        posEl.textContent = 'Position: ' + (vu.position || 0) + '/' + (vu.songlen || 0)
          + ' · Row: ' + (vu.row || 0) + ' · Pattern: ' + (vu.pattern || '—');
      }
      if (vuEl && vu.chvu && vu.channels) {
        var bars = '';
        for (var c = 0; c < vu.channels; c++) {
          var v = Math.min(1, Math.max(0, vu.chvu[c] || 0));
          bars += '<span class="mp-vu-bar" style="flex:1; height:' + Math.max(2, Math.round(v * 26)) + 'px; display:block;"></span>';
        }
        vuEl.innerHTML = bars;
      }
    }, 250);
  }
  function stopVu() { if (vuTimer) { clearInterval(vuTimer); vuTimer = null; } }

  /* ---- library tree + queue (rendered from the engine) ---- */
  function treeFromPaths(paths) {
    var root = { name: '', children: {}, files: [] };
    paths.forEach(function (p) {
      var parts = p.split('/');
      var node = root;
      for (var i = 0; i < parts.length - 1; i++) {
        if (!node.children[parts[i]]) node.children[parts[i]] = { name: parts[i], children: {}, files: [] };
        node = node.children[parts[i]];
      }
      node.files.push(parts[parts.length - 1]);
    });
    return root;
  }
  function renderFolder(node, prefix) {
    var ul = document.createElement('ul');
    ul.className = 'mod-tree-list';
    Object.keys(node.children).sort().forEach(function (name) {
      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mod-folder';
      btn.textContent = '▸ ' + name + '/';
      var sub = null;
      btn.addEventListener('click', function () {
        if (!sub) {
          sub = renderFolder(node.children[name], prefix + name + '/');
          sub.style.display = 'none';
          li.appendChild(sub);
        }
        var open = sub.style.display !== 'none';
        sub.style.display = open ? 'none' : '';
        btn.textContent = (open ? '▸ ' : '▾ ') + name + '/';
      });
      li.appendChild(btn);
      ul.appendChild(li);
    });
    var queue = E.getQueue();
    node.files.sort().forEach(function (name) {
      var li = document.createElement('li');
      var ext = extOf(name);
      var full = prefix + name;
      var playable = queue.some(function (t) { return t.path === full; });
      if (playable) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'mod-file';
        b.setAttribute('data-path', full);
        b.textContent = name;
        b.addEventListener('click', function () {
          var idx = -1;
          for (var i = 0; i < queue.length; i++) { if (queue[i].path === full) { idx = i; break; } }
          if (idx !== -1) E.playIndex(idx);
        });
        li.appendChild(b);
      } else {
        var s = document.createElement('span');
        s.className = 'mod-dim';
        s.textContent = name;
        li.appendChild(s);
      }
      ul.appendChild(li);
    });
    return ul;
  }
  function renderTree(paths) {
    if (!treeEl) return;
    treeEl.innerHTML = '';
    treeEl.appendChild(renderFolder(treeFromPaths(paths), ''));
  }
  function renderQueue() {
    if (!queueEl) return;
    var queue = E.getQueue();
    var st = E.getState();
    queueEl.innerHTML = '';
    queue.forEach(function (t, i) {
      var row = document.createElement('div');
      row.className = 'mod-queue-row';
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mod-queue-item';
      b.setAttribute('data-path', t.path);
      var num = document.createElement('span');
      num.className = 'qnum';
      num.textContent = (i + 1) + '.';
      var nm = document.createElement('span');
      nm.className = 'qname';
      nm.textContent = trackLabel(t);
      var fm = document.createElement('span');
      fm.className = 'g';
      var dur = st.durations[t.path];
      fm.textContent = ' — .' + t.ext + (dur ? ' · ' + fmtTime(dur) : '');
      b.appendChild(num);
      b.appendChild(nm);
      b.appendChild(fm);
      b.addEventListener('click', function () { E.playIndex(i); });
      var star = document.createElement('button');
      star.type = 'button';
      star.className = 'mod-queue-star' + (favHas(t.path) ? ' is-fav' : '');
      star.textContent = favHas(t.path) ? '★' : '☆';
      star.title = favHas(t.path) ? 'Remove from favorites' : 'Add to favorites';
      star.addEventListener('click', function (e) { e.stopPropagation(); favToggle(t.path); });
      row.appendChild(b);
      row.appendChild(star);
      queueEl.appendChild(row);
    });
    highlightCurrent();
  }
  function highlightCurrent() {
    var cur = E.getState().currentPath;
    var els = document.querySelectorAll('[data-path]');
    for (var i = 0; i < els.length; i++) {
      els[i].classList.toggle('is-active', els[i].getAttribute('data-path') === cur);
    }
  }

  /* ---- favorites (localStorage, keyed by track path) ---- */
  function favHas(path) { return favs.indexOf(path) !== -1; }
  function favSave() { try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (e) {} }
  function favToggle(path) {
    var i = favs.indexOf(path);
    if (i === -1) favs.push(path); else favs.splice(i, 1);
    favSave();
    renderFavList();
    updateFavBtn();
    renderQueue(); /* refresh the queue stars */
  }
  function updateFavBtn() {
    if (!favBtn) return;
    var cur = E.getState().currentPath;
    var isFav = cur ? favHas(cur) : false;
    favBtn.textContent = isFav ? '★ Favorite' : '☆ Favorite';
    favBtn.classList.toggle('is-active', isFav);
    favBtn.title = isFav ? 'Remove from favorites' : 'Add to favorites';
  }
  function renderFavList() {
    if (!favListEl) return;
    var queue = E.getQueue();
    var items = [];
    if (queue.length) {
      /* Drop favorites whose track left the library. */
      var kept = favs.filter(function (p) { return queue.some(function (t) { return t.path === p; }); });
      if (kept.length !== favs.length) { favs = kept; favSave(); }
    }
    favs.forEach(function (p) {
      for (var i = 0; i < queue.length; i++) {
        if (queue[i].path === p) { items.push({ t: queue[i], i: i }); break; }
      }
    });
    favListEl.innerHTML = '';
    if (favCountEl) favCountEl.textContent = items.length ? items.length + ' track' + (items.length === 1 ? '' : 's') : 'No favorites yet';
    if (!items.length) {
      var hint = document.createElement('div');
      hint.className = 'mp-fav-hint';
      hint.textContent = 'Star tracks in the playlist (or the Favorite button above) to keep them here.';
      favListEl.appendChild(hint);
      return;
    }
    items.forEach(function (it) {
      var row = document.createElement('div');
      row.className = 'mod-queue-row';
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mod-queue-item';
      b.setAttribute('data-path', it.t.path);
      var num = document.createElement('span');
      num.className = 'qnum';
      num.textContent = '★';
      var nm = document.createElement('span');
      nm.className = 'qname';
      nm.textContent = trackLabel(it.t);
      var fm = document.createElement('span');
      fm.className = 'g';
      fm.textContent = ' — .' + it.t.ext;
      b.appendChild(num);
      b.appendChild(nm);
      b.appendChild(fm);
      b.addEventListener('click', function () { E.playIndex(it.i); });
      var star = document.createElement('button');
      star.type = 'button';
      star.className = 'mod-queue-star is-fav';
      star.textContent = '★';
      star.title = 'Remove from favorites';
      star.addEventListener('click', function (e) { e.stopPropagation(); favToggle(it.t.path); });
      row.appendChild(b);
      row.appendChild(star);
      favListEl.appendChild(row);
    });
    highlightCurrent();
  }

  /* ---- download + share (deep link) for the track now playing ---- */
  function downloadCurrent() {
    var st = E.getState();
    var t = st.track;
    if (!t || !t.path) { if (statusEl) statusEl.textContent = 'Nothing to download — no track loaded.'; return; }
    if (statusEl) statusEl.textContent = 'Downloading ' + t.name + '…';
    fetch(E.trackUrl(t.path)).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.blob();
    }).then(function (blob) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = t.name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      if (statusEl) statusEl.textContent = 'Downloaded ' + t.name + '.';
    }).catch(function () {
      if (statusEl) statusEl.textContent = 'Download failed — the file could not be fetched.';
    });
  }
  function shareCurrent() {
    var st = E.getState();
    var t = st.track;
    if (!t || !t.path) { if (statusEl) statusEl.textContent = 'Nothing to share — no track loaded.'; return; }
    var url = location.origin + location.pathname + '?track=' + encodeURIComponent(t.path);
    function done() { if (statusEl) statusEl.textContent = 'Link copied — it opens the player on ' + t.name + '.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () { fallbackCopy(url); done(); });
    } else { fallbackCopy(url); done(); }
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  }
  /* ?track=<path> opens the player on that track — plays once, when
     the library has loaded (the queue is async). */
  function handleDeepLink() {
    if (deepLinked) return;
    var q = null;
    try { q = new URLSearchParams(location.search).get('track'); } catch (e) {}
    if (!q) { deepLinked = true; return; }
    var queue = E.getQueue();
    for (var i = 0; i < queue.length; i++) {
      if (queue[i].path === q) { deepLinked = true; E.playIndex(i); return; }
    }
  }

  /* ---- module details pane ---- */
  function renderDetails() {
    if (!detailsEl) return;
    var d = E.getModuleDetails ? E.getModuleDetails() : null;
    detailsEl.innerHTML = '';
    function row(k, v) {
      if (v == null || v === '') return;
      var dt = document.createElement('dt');
      dt.textContent = k;
      var dd = document.createElement('dd');
      dd.textContent = String(v);
      detailsEl.appendChild(dt);
      detailsEl.appendChild(dd);
    }
    if (!d || !d.path) {
      row('Track', 'No module loaded.');
      return;
    }
    row('Track', d.title + (d.artist ? ' — ' + d.artist : ''));
    row('File', d.name + ' (.' + (d.format || '').toUpperCase() + ')');
    row('Engine', d.engine === 'classic' ? 'webaudio-mod-player (built-in)' : 'libopenmpt (WASM)');
    if (d.type) row('Type', d.type);
    if (d.channels) row('Channels', d.channels);
    if (d.patterns) row('Patterns', d.patterns);
    if (d.songlen) row('Length', d.songlen + ' positions');
    if (d.duration) row('Duration', fmtTime(d.duration));
    if (Array.isArray(d.instruments) && d.instruments.length) {
      row(d.instrumentLabel || 'Instruments', d.instruments.length + ': ' + d.instruments.slice(0, 12).join(', ') + (d.instruments.length > 12 ? ', …' : ''));
    } else if (d.instrumentCount != null) {
      row('Instruments', d.instrumentCount);
    }
    if (d.sampleCount != null) row('Samples', d.sampleCount);
    /* Removal request: pre-filled email to the site contact, track included. */
    (function () {
      var dt = document.createElement('dt');
      dt.textContent = 'Removal';
      var dd = document.createElement('dd');
      var a = document.createElement('a');
      var subj = 'Removal request: ' + d.title + (d.artist ? ' — ' + d.artist : '') + ' (' + d.name + ')';
      var body = 'Track: ' + d.title + (d.artist ? ' — ' + d.artist : '') + '\n'
        + 'File: ' + d.path + '\n'
        + 'Library: https://github.com/FIN-DSP/fin-dsp-mods/tree/main/mods\n\n'
        + 'Reason for removal:\n';
      a.href = 'mailto:findsp.audio@gmail.com?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
      a.textContent = 'Request removal of this track';
      dd.appendChild(a);
      detailsEl.appendChild(dt);
      detailsEl.appendChild(dd);
    })();
  }

  /* ---- transport wiring (thin wrappers over the engine) ---- */
  function bindTransport() {
    var playBtn = document.getElementById('modPlay');
    var pauseBtn = document.getElementById('modPause');
    var stopBtn = document.getElementById('modStop');
    if (playBtn) playBtn.addEventListener('click', function () { E.play(); });
    if (pauseBtn) pauseBtn.addEventListener('click', function () { E.pause(); });
    if (stopBtn) stopBtn.addEventListener('click', function () { E.stop(); });
    var prevBtn = document.getElementById('modPrev');
    var nextBtn = document.getElementById('modNext');
    if (prevBtn) prevBtn.addEventListener('click', function () { E.prev(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { E.next(); });
    var backBtn = document.getElementById('modBack');
    var fwdBtn = document.getElementById('modFwd');
    if (backBtn) backBtn.addEventListener('click', function () { E.seekBy(-10); });
    if (fwdBtn) fwdBtn.addEventListener('click', function () { E.seekBy(10); });
    var shEl = document.getElementById('modShuffle');
    var repEl = document.getElementById('modRepeat');
    if (shEl) {
      shEl.checked = !!E.getState().shuffle;
      shEl.addEventListener('change', function (e) { E.setShuffle(e.target.checked); });
    }
    if (repEl) {
      repEl.checked = !!E.getState().repeat;
      repEl.addEventListener('change', function (e) { E.setRepeat(e.target.checked); });
    }
    /* Track actions: favorite / download / share the track now playing. */
    if (favBtn) favBtn.addEventListener('click', function () {
      var cur = E.getState().currentPath;
      if (cur) favToggle(cur);
    });
    if (downloadBtn) downloadBtn.addEventListener('click', downloadCurrent);
    if (shareBtn) shareBtn.addEventListener('click', shareCurrent);
    if (volEl) {
      volEl.value = Math.round(E.getState().volume * 100);
      volEl.addEventListener('input', function () { E.setVolume(volEl.value / 100); });
    }
    if (timeEl) timeEl.addEventListener('click', function () {
      timeMode = timeMode === 'elapsed' ? 'remaining' : 'elapsed';
      updateLcdTime();
    });
  }

  /* ---- visualization pane (butterchurn, MilkDrop-style, vendored) ---- */
  function vizAttachAudio() {
    if (!viz || !vizOn) return;
    var node = E.getAudioNode();
    if (!node || node === vizAttachedNode) return;
    try {
      if (vizAttachedNode) viz.disconnectAudio(vizAttachedNode);
      viz.connectAudio(node);
      vizAttachedNode = node;
    } catch (e) {}
  }
  function vizLoadPreset(idx, blend) {
    if (pmEngine === 'projectm') { pmLoadPreset(idx); return; }
    var name = E.viz.setIdx(idx, blend);
    if (!viz || !name) return;
    var preset = window.BUTTERCHURN_PRESETS ? window.BUTTERCHURN_PRESETS[name] : null;
    if (!preset) {
      /* Preset lives in a library shard that hasn't loaded yet — do NOT
         call loadPreset(undefined): it sets this.preset = undefined and
         corrupts butterchurn so every later loadPreset throws. The engine
         emits 'preset' when the shard arrives and the listener applies it. */
      if (vizPresetEl) vizPresetEl.textContent = name + ' — loading…';
      return;
    }
    try {
      viz.loadPreset(preset, blend == null ? 2 : blend);
      if (vizPresetEl) vizPresetEl.textContent = name;
    } catch (e) {}
  }
  function vizRandomIdx(except) {
    var names = E.viz.names();
    if (!names.length) return -1;
    if (names.length === 1) return 0;
    var n;
    do { n = Math.floor(Math.random() * names.length); } while (n === except);
    return n;
  }
  function vizNextPreset() {
    if (pmEngine === 'projectm') { pmNextPreset(); return; }
    if (!viz) return;
    if (vizShuffle) {
      var n = vizRandomIdx(E.viz.getIdx());
      if (n !== -1) vizLoadPreset(n, 2);
    } else {
      vizLoadPreset(E.viz.getIdx() + 1, 2);
    }
  }
  function vizPrevPreset() {
    if (pmEngine === 'projectm') { pmPrevPreset(); return; }
    if (viz) vizLoadPreset(E.viz.getIdx() - 1, 2);
  }
  function vizRandomPreset() {
    if (pmEngine === 'projectm') { pmRandomPreset(); return; }
    if (!viz) return;
    var n = vizRandomIdx(E.viz.getIdx());
    if (n !== -1) vizLoadPreset(n, 2);
  }
  /* ---- preset auto-shuffle: advance the preset on a timer while the
     visualizer is on and music is playing (MilkDrop-style). Respects
     the Shuffle toggle via vizNextPreset (random when on, sequential
     when off). Manual Next/Prev/Random reset the countdown. ---- */
  function vizAutoStop() {
    if (vizAutoTimer) { clearTimeout(vizAutoTimer); vizAutoTimer = 0; }
  }
  function vizAutoSchedule() {
    vizAutoStop();
    if (!vizOn) return;
    /* MilkDrop 2 default: 16s plus a random extra of up to 10s, drawn once per preset. */
    var ms = VIZ_AUTO_BASE_MS + Math.floor(Math.random() * (VIZ_AUTO_JITTER_MS + 1));
    vizAutoTimer = setTimeout(vizAutoTick, ms);
  }
  function vizAutoTick() {
    vizAutoTimer = 0;
    if (vizOn && E.isPlaying()) vizNextPreset();
    vizAutoSchedule();
  }
  /* ---- preset search: substring filter over the full library ---- */
  function vizSearchClose() {
    if (vizSearchResultsEl) vizSearchResultsEl.hidden = true;
    vizSearchMatches = [];
    vizSearchActive = -1;
  }
  function vizUpdateSearchPlaceholder() {
    if (!vizSearchEl) return;
    var n = E.viz.names().length;
    vizSearchEl.placeholder = n > 0 ? 'Search ' + n.toLocaleString() + ' presets…' : 'Search presets…';
  }
  function vizSearchUpdate() {
    if (!vizSearchEl || !vizSearchResultsEl) return;
    var q = (vizSearchEl.value || '').trim().toLowerCase();
    vizSearchResultsEl.innerHTML = '';
    if (!q) { vizSearchClose(); return; }
    var names = E.viz.names();
    var all = [];
    for (var i = 0; i < names.length; i++) {
      if (names[i].toLowerCase().indexOf(q) !== -1) all.push(i);
    }
    vizSearchMatches = all.slice(0, 30);
    vizSearchActive = -1;
    var count = document.createElement('div');
    count.className = 'mp-vizcount';
    count.textContent = all.length
      ? all.length.toLocaleString() + ' match' + (all.length === 1 ? '' : 'es') + (all.length > 30 ? ' — showing first 30' : '')
      : 'No presets match "' + q + '".';
    vizSearchResultsEl.appendChild(count);
    for (var k = 0; k < vizSearchMatches.length; k++) {
      (function (idx) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = names[idx];
        b.addEventListener('click', function () {
          vizLoadPreset(idx, 2);
          if (vizSearchEl) vizSearchEl.value = names[idx];
          vizSearchClose();
        });
        vizSearchResultsEl.appendChild(b);
      })(vizSearchMatches[k]);
    }
    vizSearchResultsEl.hidden = false;
  }
  function vizSearchHighlight() {
    if (!vizSearchResultsEl) return;
    var btns = vizSearchResultsEl.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('is-active', i === vizSearchActive);
    if (vizSearchActive >= 0 && btns[vizSearchActive]) {
      try { btns[vizSearchActive].scrollIntoView({ block: 'nearest' }); } catch (e) {}
    }
  }
  function vizSearchPick(idx) {
    if (idx == null) return;
    vizLoadPreset(idx, 2);
    if (vizSearchEl) vizSearchEl.value = E.viz.names()[idx];
    vizSearchClose();
  }
  function vizApplySkin(name) {
    vizSkin = name || 'site';
    if (vizPane) vizPane.setAttribute('data-vizskin', vizSkin);
    try { localStorage.setItem('fin-dsp-viz-skin', vizSkin); } catch (e) {}
  }
  /* ---- visualizer scale: Narrow / Half / Full (full = 16:9, full width).
     Sets the pane's data-vizscale (CSS sizes the pane); then resizes the
     running engine to the new width so it stays crisp. ---- */
  function vizApplyScale(value) {
    var v = value || (vizScaleEl ? vizScaleEl.value : 'full') || 'full';
    if (v !== 'narrow' && v !== 'half' && v !== 'full') v = 'full';
    if (vizPane) vizPane.setAttribute('data-vizscale', v);
    if (vizScaleEl) vizScaleEl.value = v;
    try { localStorage.setItem('fin-dsp-viz-scale', v); } catch (e) {}
    /* Let the pane reflow to its new width, then resize the engine. */
    requestAnimationFrame(function () { vizResizeToPane(); });
  }
  function vizResizeToPane() {
    if (!vizOn) return;
    if (pmEngine === 'projectm') {
      if (!pmCanvas || !pmInited || !pmResizeFn) return;
      var w = pmCanvas.clientWidth || 640;
      var h = Math.round(w * 9 / 16);
      pmCanvas.width = w; pmCanvas.height = h;
      try { pmResizeFn(w, h); } catch (e) {}
      return;
    }
    if (!viz || !vizCanvas) return;
    var w2 = vizCanvas.clientWidth || 640;
    var h2 = Math.round(w2 * 9 / 16);
    try { if (viz.setRendererSize) viz.setRendererSize(w2, h2); } catch (e) {}
  }
  /* ---- projectM (alternate visualizer, Koel's single-threaded wasm) ----
     Koel's build is NOT threaded (no SharedArrayBuffer), so it runs on
     GitHub Pages with no COOP/COEP headers — unlike the ford442 fork's
     threaded builds, which need cross-origin isolation. The wrapper API
     (koel/projectm-wasm, projectM v4.1.8): init(selector, w, h) creates a
     WebGL2 context on the canvas; load_preset takes the .milk TEXT;
     add_pcm takes mono float samples; render draws a frame. */
  function pmLoadModule(cb) {
    if (window.__finDspPmModule) { pmModule = window.__finDspPmModule; cb(true); return; }
    if (pmModule) { cb(true); return; }
    if (pmModuleState === 'ready') { cb(true); return; }
    if (pmModuleState === 'failed') { cb(false); return; }
    pmModuleQueue.push(cb);
    if (pmModuleState === 'loading') return;
    pmModuleState = 'loading';
    function pmModuleFail() {
      pmModuleState = 'failed';
      var q = pmModuleQueue; pmModuleQueue = [];
      q.forEach(function (f) { try { f(false); } catch (e) {} });
    }
    function pmStartModule() {
      if (!window.KoelProjectM) { pmModuleFail(); return; }
      try {
        var p = window.KoelProjectM({
          locateFile: function (path) { return PM_WASM_DIR + path; }
        });
        p.then(function (mod) {
          pmModule = mod;
          window.__finDspPmModule = mod; /* wasm runtime survives pjax */
          /* cwrap IS exported; ccall is NOT — wrap once here. */
          pmInitFn = mod.cwrap('koel_projectm_init', 'number', ['string', 'number', 'number']);
          pmLoadPresetFn = mod.cwrap('koel_projectm_load_preset', null, ['string']);
          pmResizeFn = mod.cwrap('koel_projectm_resize', null, ['number', 'number']);
          pmDestroyFn = mod.cwrap('koel_projectm_destroy', null, []);
          pmModuleState = 'ready';
          var q = pmModuleQueue; pmModuleQueue = [];
          q.forEach(function (f) { try { f(true); } catch (e) {} });
        }, function () { pmModuleFail(); });
      } catch (e) { pmModuleFail(); }
    }
    if (!window.KoelProjectM) {
      var s = document.createElement('script');
      s.src = PM_JS;
      s.onload = pmStartModule;
      s.onerror = pmModuleFail;
      document.head.appendChild(s);
    } else {
      pmStartModule();
    }
  }
  function pmLoadIndex(cb) {
    if (pmIndexState === 'ready') { cb(true); return; }
    if (pmIndexState === 'failed') { cb(false); return; }
    pmIndexQueue.push(cb);
    if (pmIndexState === 'loading') return;
    pmIndexState = 'loading';
    fetch(MILK_BASE + 'milk-index.json').then(function (r) {
      if (!r.ok) throw new Error('milk index HTTP ' + r.status);
      return r.json();
    }).then(function (idx) {
      if (!idx || !Array.isArray(idx.presets) || !idx.presets.length) throw new Error('bad milk index');
      pmNames = idx.presets;
      pmIndexState = 'ready';
      var q = pmIndexQueue; pmIndexQueue = [];
      q.forEach(function (f) { try { f(true); } catch (e) {} });
    }).catch(function () {
      pmIndexState = 'failed';
      var q = pmIndexQueue; pmIndexQueue = [];
      q.forEach(function (f) { try { f(false); } catch (e) {} });
    });
  }
  function pmVizError(msg) {
    if (vizPresetEl) vizPresetEl.textContent = msg;
    if (vizBtn) vizBtn.classList.remove('is-active');
  }
  function pmAttachAudio() {
    if (!pmInited) return;
    var ctx = E.getContext();
    var node = E.getAudioNode();
    if (!ctx || !node) return;
    if (!pmAnalyser) {
      pmAnalyser = ctx.createAnalyser();
      pmAnalyser.fftSize = 2048;
      pmAnData = new Float32Array(pmAnalyser.fftSize);
    }
    if (node === pmAnNode) return;
    try {
      if (pmAnNode) pmAnNode.disconnect(pmAnalyser);
      node.connect(pmAnalyser);
      pmAnNode = node;
    } catch (e) {}
  }
  function pmLoadPreset(idx) {
    if (!pmNames.length || !pmModule || !pmInited) return;
    pmIdx = ((idx % pmNames.length) + pmNames.length) % pmNames.length;
    var p = pmNames[pmIdx];
    var myIdx = pmIdx;
    if (vizPresetEl) vizPresetEl.textContent = p.name;
    var cached = pmPresetCache[p.file];
    if (cached) {
      try { if (pmLoadPresetFn) pmLoadPresetFn(cached); } catch (e) {}
      return;
    }
    fetch(MILK_BASE + 'milk/' + p.file).then(function (r) {
      if (!r.ok) throw new Error('milk HTTP ' + r.status);
      return r.text();
    }).then(function (text) {
      pmPresetCache[p.file] = text;
      if (pmIdx !== myIdx) return; /* user moved on already */
      try { if (pmLoadPresetFn) pmLoadPresetFn(text); } catch (e) {}
    }).catch(function () {
      if (pmIdx === myIdx && vizPresetEl) vizPresetEl.textContent = p.name + ' — could not load';
    });
  }
  function pmRandomIdx(except) {
    if (!pmNames.length) return -1;
    if (pmNames.length === 1) return 0;
    var n;
    do { n = Math.floor(Math.random() * pmNames.length); } while (n === except);
    return n;
  }
  function pmNextPreset() {
    if (!pmInited) return;
    if (vizShuffle) {
      var n = pmRandomIdx(pmIdx);
      if (n !== -1) pmLoadPreset(n);
    } else {
      pmLoadPreset(pmIdx + 1);
    }
  }
  function pmPrevPreset() { if (pmInited) pmLoadPreset(pmIdx - 1); }
  function pmRandomPreset() {
    if (!pmInited) return;
    var n = pmRandomIdx(pmIdx);
    if (n !== -1) pmLoadPreset(n);
  }
  function pmRenderLoop() {
    if (!vizOn || pmEngine !== 'projectm' || !pmInited || !pmModule) return;
    try {
      if (pmAnalyser && pmAnData) {
        pmAnalyser.getFloatTimeDomainData(pmAnData);
        if (!pmPcmBuf || pmPcmBufLen < pmAnData.length) {
          if (pmPcmBuf) { try { pmModule._free(pmPcmBuf); } catch (e) {} }
          pmPcmBuf = pmModule._malloc(pmAnData.length * 4);
          pmPcmBufLen = pmAnData.length;
        }
        pmModule.HEAPF32.set(pmAnData, pmPcmBuf >> 2);
        pmModule._koel_projectm_add_pcm(pmPcmBuf, pmAnData.length);
      }
      pmModule._koel_projectm_render();
    } catch (e) {}
    pmRaf = requestAnimationFrame(pmRenderLoop);
  }
  function pmStart() {
    if (!pmModule || !pmNames.length || !pmCanvas) return;
    try {
      var w = (pmCanvas.clientWidth) || 640;
      var h = Math.round(w * 9 / 16) || 360;
      pmCanvas.width = w;
      pmCanvas.height = h;
      if (!pmInited) {
        var rc = pmInitFn ? pmInitFn('#modPmCanvas', w, h) : -1;
        if (rc !== 0) { pmVizError('projectM could not start WebGL on this canvas.'); return; }
        pmInited = true;
      } else {
        try { if (pmResizeFn) pmResizeFn(w, h); } catch (e) {}
      }
      vizOn = true;
      vizAutoSchedule();
      pmAttachAudio();
      var startIdx = pmIdx >= 0 ? pmIdx : Math.floor(Math.random() * pmNames.length);
      pmLoadPreset(startIdx);
      pmRenderLoop();
    } catch (e) {
      pmVizError('projectM could not start in this browser.');
    }
  }
  function pmEnable() {
    E.wakeAudio(function (ok) {
      var ctx = E.getContext();
      if (!ok || !ctx) {
        if (vizPane) vizPane.hidden = false;
        if (vizPresetEl) vizPresetEl.textContent = 'Visuals need audio — press play first.';
        return;
      }
      if (vizPane) vizPane.hidden = false;
      if (vizBtn) vizBtn.classList.add('is-active');
      if (vizCanvas) vizCanvas.hidden = true;
      if (pmCanvas) pmCanvas.hidden = false;
      pmUpdateSearchState();
      var modOk = false, idxOk = false, done = false;
      function maybeStart() {
        if (done || !modOk || !idxOk) return;
        done = true;
        pmStart();
      }
      pmLoadModule(function (ok) { modOk = ok; if (!ok) pmVizError('projectM could not load in this browser.'); maybeStart(); });
      pmLoadIndex(function (ok) { idxOk = ok; if (!ok) pmVizError('The projectM preset list could not load.'); maybeStart(); });
    });
  }
  function pmDestroy() {
    if (pmRaf) { cancelAnimationFrame(pmRaf); pmRaf = 0; }
    if (pmInited && pmModule) {
      try { if (pmDestroyFn) pmDestroyFn(); } catch (e) {}
      pmInited = false;
    }
    if (pmPcmBuf && pmModule) {
      try { pmModule._free(pmPcmBuf); } catch (e) {}
      pmPcmBuf = 0;
      pmPcmBufLen = 0;
    }
  }
  function pmSetEngine(name) {
    if (name !== 'butterchurn' && name !== 'projectm') return;
    if (name === pmEngine) return;
    pmEngine = name;
    try { localStorage.setItem('fin-dsp-viz-engine', name); } catch (e) {}
    if (vizEngineEl) vizEngineEl.value = name;
    pmUpdateSearchState();
    if (!vizOn) return; /* just records the preference */
    /* Switch live: stop the current engine, start the other. */
    if (vizRaf) { cancelAnimationFrame(vizRaf); vizRaf = 0; }
    pmDestroy();
    if (name === 'projectm') {
      if (vizCanvas) vizCanvas.hidden = true;
      if (pmCanvas) pmCanvas.hidden = false;
      pmEnable();
    } else {
      if (pmCanvas) pmCanvas.hidden = true;
      if (vizCanvas) vizCanvas.hidden = false;
      vizStartButterchurn();
    }
  }
  function pmUpdateSearchState() {
    if (!vizSearchEl) return;
    var isPm = pmEngine === 'projectm';
    vizSearchEl.disabled = isPm;
    if (isPm) {
      vizSearchEl.placeholder = 'Search is Butterchurn-only';
      vizSearchClose();
    } else {
      vizUpdateSearchPlaceholder();
    }
  }
  function vizRenderLoop() {
    if (!vizOn || !viz) return;
    try { viz.render(); } catch (e) {}
    vizRaf = requestAnimationFrame(vizRenderLoop);
  }
  function vizEnable() {
    if (vizOn) return;
    if (pmEngine === 'projectm') { pmEnable(); return; }
    vizStartButterchurn();
  }
  function vizStartButterchurn() {
    E.wakeAudio(function (ok) {
      var ctx = E.getContext();
      if (!ok || !ctx) {
        if (vizPane) vizPane.hidden = false;
        if (vizPresetEl) vizPresetEl.textContent = 'Visuals need audio — press play first.';
        return;
      }
      if (vizPane) vizPane.hidden = false;
      if (vizBtn) vizBtn.classList.add('is-active');
      if (pmCanvas) pmCanvas.hidden = true;
      if (vizCanvas) vizCanvas.hidden = false;
      E.viz.loadScripts(function (ok2) {
        var lib = E.viz.lib();
        if (!ok2 || !lib || !lib.createVisualizer) {
          if (vizPresetEl) vizPresetEl.textContent = 'Visuals could not load in this browser.';
          if (vizBtn) vizBtn.classList.remove('is-active');
          return;
        }
        if (!viz) {
          try {
            var w = (vizCanvas && vizCanvas.clientWidth) || 640;
            var h = Math.round(w * 9 / 16) || 360;
            vizCanvas.width = w;
            vizCanvas.height = h;
            viz = lib.createVisualizer(ctx, vizCanvas, { width: w, height: h, pixelRatio: 1 });
            /* Reopen on the preset already showing (e.g. set from the
               header strip), or a random one the first time. */
            var startIdx = E.viz.getIdx() >= 0 ? E.viz.getIdx() : Math.floor(Math.random() * Math.max(1, E.viz.names().length));
            vizLoadPreset(startIdx, 0);
          } catch (e) {
            if (vizPresetEl) vizPresetEl.textContent = 'WebGL visuals are not available in this browser.';
            if (vizBtn) vizBtn.classList.remove('is-active');
            viz = null;
            return;
          }
        } else {
          /* Reopen on the butterchurn preset already showing (e.g. after
             switching back from projectM), so the name line matches the
             canvas instead of keeping the projectM preset name. */
          vizLoadPreset(E.viz.getIdx(), 0);
        }
        vizOn = true;
        vizAutoSchedule();
        vizUpdateSearchPlaceholder();
        vizAttachAudio();
        vizRenderLoop();
      });
    });
  }
  function vizDisable() {
    vizOn = false;
    vizAutoStop();
    if (vizRaf) { cancelAnimationFrame(vizRaf); vizRaf = 0; }
    pmDestroy();
    if (vizPane) vizPane.hidden = true;
    if (vizBtn) vizBtn.classList.remove('is-active');
  }
  function bindViz() {
    if (vizBtn) vizBtn.addEventListener('click', function () {
      if (vizOn) vizDisable(); else vizEnable();
    });
    if (vizNextBtn) vizNextBtn.addEventListener('click', function () { vizNextPreset(); vizAutoSchedule(); });
    if (vizPrevBtn) vizPrevBtn.addEventListener('click', function () { vizPrevPreset(); vizAutoSchedule(); });
    if (vizRandomBtn) vizRandomBtn.addEventListener('click', function () { vizRandomPreset(); vizAutoSchedule(); });
    if (vizEngineEl) vizEngineEl.addEventListener('change', function (e) { pmSetEngine(e.target.value); });
    if (vizSearchEl) {
      vizSearchEl.addEventListener('input', vizSearchUpdate);
      vizSearchEl.addEventListener('focus', function () { vizUpdateSearchPlaceholder(); if (vizSearchEl.value) vizSearchUpdate(); });
      vizSearchEl.addEventListener('blur', function () { setTimeout(vizSearchClose, 150); });
      vizSearchEl.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { vizSearchClose(); vizSearchEl.blur(); return; }
        if (!vizSearchResultsEl || vizSearchResultsEl.hidden) return;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (vizSearchMatches.length) {
            vizSearchActive = Math.min(vizSearchActive + 1, vizSearchMatches.length - 1);
            vizSearchHighlight();
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (vizSearchMatches.length) {
            vizSearchActive = Math.max(vizSearchActive - 1, 0);
            vizSearchHighlight();
          }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          var idx = vizSearchActive >= 0 ? vizSearchMatches[vizSearchActive] : vizSearchMatches[0];
          vizSearchPick(idx);
        }
      });
    }
    if (vizShuffleEl) vizShuffleEl.addEventListener('change', function (e) {
      vizShuffle = e.target.checked;
      try { localStorage.setItem('fin-dsp-viz-shuffle', vizShuffle ? '1' : '0'); } catch (e2) {}
    });
    if (vizSkinEl) vizSkinEl.addEventListener('change', function (e) { vizApplySkin(e.target.value); });
    if (vizScaleEl) vizScaleEl.addEventListener('change', function (e) { vizApplyScale(e.target.value); });
    try {
      if (vizShuffleEl && localStorage.getItem('fin-dsp-viz-shuffle') === '1') {
        vizShuffle = true; vizShuffleEl.checked = true;
      }
      var savedSkin = localStorage.getItem('fin-dsp-viz-skin');
      if (savedSkin && vizSkinEl) { vizSkinEl.value = savedSkin; vizApplySkin(savedSkin); }
      var savedScale = localStorage.getItem('fin-dsp-viz-scale');
      if (savedScale) vizApplyScale(savedScale);
      var savedEngine = localStorage.getItem('fin-dsp-viz-engine');
      if (savedEngine === 'projectm' || savedEngine === 'butterchurn') pmEngine = savedEngine;
      if (vizEngineEl) vizEngineEl.value = pmEngine;
      pmUpdateSearchState();
    } catch (e) {}
    if (vizFullBtn) vizFullBtn.addEventListener('click', function () {
      if (!vizPane) return;
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      if (vizPane.requestFullscreen) vizPane.requestFullscreen();
    });
  }

  /* ---- local files ---- */
  function bindLocalFiles() {
    if (dropZone) {
      dropZone.addEventListener('dragover', function (e) { e.preventDefault(); dropZone.style.borderColor = 'var(--link-hover)'; });
      dropZone.addEventListener('dragleave', function () { dropZone.style.borderColor = ''; });
      dropZone.addEventListener('drop', function (e) {
        e.preventDefault();
        dropZone.style.borderColor = '';
        var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) E.loadLocal(f);
      });
    }
    if (fileInput) fileInput.addEventListener('change', function () {
      if (fileInput.files && fileInput.files[0]) E.loadLocal(fileInput.files[0]);
    });
  }

  /* ---- engine events -> this window ---- */
  function subscribe() {
    unsubs.push(E.on('library', function (d) {
      renderTree(d.paths);
      renderQueue();
      renderFavList();
      handleDeepLink();
      if (treeNoteEl) treeNoteEl.textContent = d.note;
    }));
    unsubs.push(E.on('track', function (t) {
      if (titleEl) titleEl.textContent = t.title || '(untitled module)';
      if (infoEl) infoEl.textContent = t.info || '';
      highlightCurrent();
      updateFavBtn();
      renderDetails();
      vizAttachAudio();
      pmAttachAudio();
    }));
    unsubs.push(E.on('track-change', function () { highlightCurrent(); }));
    unsubs.push(E.on('status', function (d) { if (statusEl) statusEl.textContent = d.text; }));
    unsubs.push(E.on('duration', function () { renderQueue(); }));
    /* Follow preset changes made elsewhere (e.g. the header strip's
       forward arrow in Visualizer mode) so the pane and the strip
       never show different presets. */
    unsubs.push(E.on('preset', function (d) {
      if (!vizOn || !viz || !d || !d.name) return;
      if (pmEngine === 'projectm') return; /* projectM has its own presets */
      if (vizPresetEl && vizPresetEl.textContent === d.name) return; /* already showing it */
      try {
        viz.loadPreset(window.BUTTERCHURN_PRESETS[d.name], 2);
        if (vizPresetEl) vizPresetEl.textContent = d.name;
      } catch (e) {}
    }));
  }

  /* ---- init (runs on full load and on every pjax arrival) ---- */
  function init() {
    subscribe();
    bindTransport();
    bindViz();
    vizUpdateSearchPlaceholder();
    bindLocalFiles();
    /* Restore the window from the engine's current state (a track may
       already be playing from another page). */
    var st = E.getState();
    if (st.lastTrack) {
      if (titleEl) titleEl.textContent = st.lastTrack.title || '(untitled module)';
      if (infoEl) infoEl.textContent = st.lastTrack.info || '';
    }
    if (statusEl) statusEl.textContent = st.status || 'Ready.';
    if (E.getLibraryPaths().length) {
      renderTree(E.getLibraryPaths());
      renderQueue();
      renderFavList();
      handleDeepLink();
      if (treeNoteEl) treeNoteEl.textContent = E.getLibraryNote();
    } else {
      if (treeEl) treeEl.textContent = 'Loading library…';
      renderFavList();
    }
    E.loadLibrary();
    highlightCurrent();
    updateFavBtn();
    renderDetails();
    startVu();
    updateLcdTime();
  }

  function teardown() {
    if (tornDown) return;
    tornDown = true;
    stopVu();
    vizDisable();
    unsubs.forEach(function (off) { try { off(); } catch (e) {} });
    unsubs = [];
  }
  window.__modPlayerTeardown = teardown;
  if (window.__findspTeardowns) window.__findspTeardowns.push(teardown);

  init();

  /* Read-only handle for verification (headless checks, not UI). */
  window.__modPlayerUI = function () {
    return {
      queueLen: E.getQueue().length,
      currentPath: E.getState().currentPath,
      playing: E.isPlaying(),
      vizOn: vizOn,
      treeRows: treeEl ? treeEl.querySelectorAll('button').length : 0,
      queueRows: queueEl ? queueEl.querySelectorAll('button').length : 0
    };
  };
})();
