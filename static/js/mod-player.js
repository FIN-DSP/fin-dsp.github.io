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
  var vizFullBtn = document.getElementById('modVizFull');
  var vizSearchEl = document.getElementById('modVizSearch');
  var vizSearchResultsEl = document.getElementById('modVizSearchResults');
  if (!statusEl || !treeEl) return; /* not the player page */

  var vuTimer = null;
  var timeMode = 'elapsed'; /* 'elapsed' | 'remaining' */
  var viz = null;
  var vizOn = false;
  var vizAttachedNode = null;
  var vizRaf = 0;
  var vizShuffle = false;
  var vizSkin = 'site';
  var vizSearchMatches = []; /* indices into E.viz.names() shown as results */
  var vizSearchActive = -1;  /* highlighted result, -1 = none */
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
      queueEl.appendChild(b);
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
    var name = E.viz.setIdx(idx, blend);
    if (!viz || !name) return;
    try {
      viz.loadPreset(window.BUTTERCHURN_PRESETS[name], blend == null ? 2 : blend);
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
    if (!viz) return;
    if (vizShuffle) {
      var n = vizRandomIdx(E.viz.getIdx());
      if (n !== -1) vizLoadPreset(n, 2);
    } else {
      vizLoadPreset(E.viz.getIdx() + 1, 2);
    }
  }
  function vizPrevPreset() { if (viz) vizLoadPreset(E.viz.getIdx() - 1, 2); }
  function vizRandomPreset() {
    if (!viz) return;
    var n = vizRandomIdx(E.viz.getIdx());
    if (n !== -1) vizLoadPreset(n, 2);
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
  function vizRenderLoop() {
    if (!vizOn || !viz) return;
    try { viz.render(); } catch (e) {}
    vizRaf = requestAnimationFrame(vizRenderLoop);
  }
  function vizEnable() {
    if (vizOn) return;
    E.wakeAudio(function (ok) {
      var ctx = E.getContext();
      if (!ok || !ctx) {
        if (vizPane) vizPane.hidden = false;
        if (vizPresetEl) vizPresetEl.textContent = 'Visuals need audio — press play first.';
        return;
      }
      if (vizPane) vizPane.hidden = false;
      if (vizBtn) vizBtn.classList.add('is-active');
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
        }
        vizOn = true;
        vizUpdateSearchPlaceholder();
        vizAttachAudio();
        vizRenderLoop();
      });
    });
  }
  function vizDisable() {
    vizOn = false;
    if (vizRaf) { cancelAnimationFrame(vizRaf); vizRaf = 0; }
    if (vizPane) vizPane.hidden = true;
    if (vizBtn) vizBtn.classList.remove('is-active');
  }
  function bindViz() {
    if (vizBtn) vizBtn.addEventListener('click', function () {
      if (vizOn) vizDisable(); else vizEnable();
    });
    if (vizNextBtn) vizNextBtn.addEventListener('click', vizNextPreset);
    if (vizPrevBtn) vizPrevBtn.addEventListener('click', vizPrevPreset);
    if (vizRandomBtn) vizRandomBtn.addEventListener('click', vizRandomPreset);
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
    try {
      if (vizShuffleEl && localStorage.getItem('fin-dsp-viz-shuffle') === '1') {
        vizShuffle = true; vizShuffleEl.checked = true;
      }
      var savedSkin = localStorage.getItem('fin-dsp-viz-skin');
      if (savedSkin && vizSkinEl) { vizSkinEl.value = savedSkin; vizApplySkin(savedSkin); }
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
      if (treeNoteEl) treeNoteEl.textContent = d.note;
    }));
    unsubs.push(E.on('track', function (t) {
      if (titleEl) titleEl.textContent = t.title || '(untitled module)';
      if (infoEl) infoEl.textContent = t.info || '';
      highlightCurrent();
      vizAttachAudio();
    }));
    unsubs.push(E.on('track-change', function () { highlightCurrent(); }));
    unsubs.push(E.on('status', function (d) { if (statusEl) statusEl.textContent = d.text; }));
    unsubs.push(E.on('duration', function () { renderQueue(); }));
    /* Follow preset changes made elsewhere (e.g. the header strip's
       forward arrow in Visualizer mode) so the pane and the strip
       never show different presets. */
    unsubs.push(E.on('preset', function (d) {
      if (!vizOn || !viz || !d || !d.name) return;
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
      if (treeNoteEl) treeNoteEl.textContent = E.getLibraryNote();
    } else {
      if (treeEl) treeEl.textContent = 'Loading library…';
    }
    E.loadLibrary();
    highlightCurrent();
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
