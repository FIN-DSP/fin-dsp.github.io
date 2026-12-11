/* Mod Player + MOD Radio — tracker module playback on FIN-DSP.
   Engine 1 (built-in): webaudio-mod-player by Noora Halme et al., MIT —
   plays .MOD, .S3M and .XM via Web Audio.
   Engine 2 (added): libopenmpt (WASM), via js/openmpt-player.js —
   plays .IT, .STM, .669, .ULT, .FAR, .MDL, .DMF, .DBM, .AMF, .MED,
   .MMD, .MTM, .OKT, .MPTM and the classic formats too.
   Hosted library lives in the FIN-DSP/fin-dsp-mods repo
   (https://fin-dsp.github.io/fin-dsp-mods/mods/) — the player reads the
   repo tree live from GitHub, so modules added to the repo show up
   without a page rebuild. Local files still play from your computer;
   nothing is uploaded. */
(function () {
  var MODS_BASE = 'https://fin-dsp.github.io/fin-dsp-mods/mods/';
  var TREE_API = 'https://api.github.com/repos/FIN-DSP/fin-dsp-mods/git/trees/main?recursive=1';
  var INDEX_URL = MODS_BASE + 'index.json';
  var CLASSIC_EXTS = ['mod', 's3m', 'xm'];
  var OPENMPT_EXTS = ['it', 'stm', '669', 'ult', 'far', 'mdl', 'dmf', 'dbm', 'amf', 'med', 'mmd', 'mtm', 'okt', 'mptm'];
  /* Last-resort fallback if both the tree API and index.json are
     unreachable — the 12-track Public Domain starter set. */
  var STARTER = [
    { path: '8bit_castle.mod', title: '8-bit Castle', artist: 'JAM' },
    { path: 'absolu.mod', title: 'absolute xtc', artist: 'm0d' },
    { path: 'allsort.mod', title: 'allsorts!', artist: 'm0d' },
    { path: 'a_winter_kiss.xm', title: 'A Winter Kiss', artist: 'Drozerix' },
    { path: 'aeolus.xm', title: 'AEOLUS', artist: 'JAM' },
    { path: '4_rndd!.xm', title: '4_RNDD!', artist: 'Drozerix' },
    { path: 'beyond_-_applefeelings.s3m', title: 'Apple feelings', artist: 'Beyond' },
    { path: 'tr-simpsons.s3m', title: 'The Simpsons theme', artist: 'SoDa7' },
    { path: 'tr-solarwar.s3m', title: 'SolarWars - IntroTune', artist: 'SoDa7' },
    { path: '2100_a_tale.it', title: '2100: A tale', artist: 'Beyond' },
    { path: 'atari_echo.it', title: 'atari_echo', artist: 'NEPTUNIUM237' },
    { path: '82730-dawn.it', title: 'Dawn', artist: 'Beyond' }
  ];

  var mod = new Modplayer();
  mod.setautostart(true);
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
  var vuTimer = null;

  /* ---- radio state ---- */
  var queue = [];          /* [{path, name, ext, title, artist}] */
  var metaByPath = {};     /* path -> {title, artist, license} */
  var qi = -1;             /* index into queue of current track */
  var shuffle = false;
  var engine = null;       /* 'classic' | 'openmpt' | null */
  var localMode = false;   /* a dropped local file is playing */
  var stopReason = '';     /* 'manual' suppresses radio auto-advance */
  var loadErrors = 0;
  var currentPath = null;

  function setStatus(t) { statusEl.textContent = t; }
  function extOf(name) { return (name.split('.').pop() || '').toLowerCase(); }
  function isClassic(ext) { return CLASSIC_EXTS.indexOf(ext) !== -1; }
  function isOpenMPT(ext) { return OPENMPT_EXTS.indexOf(ext) !== -1; }
  function isPlayable(ext) { return isClassic(ext) || isOpenMPT(ext); }
  function fmtTime(s) {
    if (!isFinite(s) || s <= 0) return '—';
    var m = Math.floor(s / 60), ss = Math.floor(s % 60);
    return m + ':' + (ss < 10 ? '0' : '') + ss;
  }
  function trackLabel(t) {
    return (t.title || t.name) + (t.artist ? ' — ' + t.artist : '');
  }

  function wakeAudio() {
    /* Create/resume the Web Audio context inside the tap/click gesture.
       The classic engine builds its context lazily after the file fetch,
       so on phones it starts suspended and the track loads silently —
       the tap looks like it did nothing. Waking it here, in the gesture,
       makes the tap actually play. OpenMPT resumes its own context in
       getCtx() when it plays. */
    try {
      if (typeof mod.createContext === 'function' && !mod.context) mod.createContext();
      if (mod.context && mod.context.state === 'suspended') mod.context.resume();
    } catch (e) {}
  }

  /* ---- classic-engine callbacks ---- */
  mod.onReady = function () {
    /* A track has loaded and is starting: clear the 'manual' latch left
       by playIndex's stopAll('manual'), so a later natural end of THIS
       track can auto-advance. (Without this, the latch stayed set for
       the whole track and blocked every auto-advance.) */
    stopReason = '';
    var t = queue[qi] || null;
    titleEl.textContent = (mod.title || '(untitled module)') + (t && t.artist ? ' — ' + t.artist : '');
    infoEl.textContent = 'Format: ' + (mod.format || '—').toUpperCase()
      + ' · Channels: ' + (mod.channels || '—')
      + ' · Patterns: ' + (mod.patterns || '—')
      + ' · Length: ' + (mod.songlen || '—') + ' positions'
      + ' · Engine: webaudio-mod-player';
    setStatus('Ready — playing.');
    loadErrors = 0;
    startVu();
  };
  mod.onPlay = function () { setStatus('Playing.'); startVu(); };
  mod.onStop = function () {
    setStatus('Stopped.');
    stopVu();
    /* Natural end: the engine sets endofsong. Forced end: a forward
       jump past the last position also stops the track (player.position
       reaches songlen) — that counts as the track ending too. A manual
       Stop mid-song has position < songlen, so it never advances. */
    var natural = mod.endofsong ||
      (mod.player && mod.songlen && mod.player.position >= mod.songlen);
    var reason = stopReason;
    stopReason = '';
    if (natural && reason !== 'manual' && !localMode && engine === 'classic') {
      nextTrack();
    }
  };

  function startVu() {
    if (vuTimer) return;
    vuTimer = setInterval(function () {
      if (engine === 'openmpt') {
        if (window.OpenMPT && OpenMPT.hasModule()) {
          posEl.textContent = 'Position: ' + fmtTime(OpenMPT.position()) + ' / ' + fmtTime(OpenMPT.duration());
        }
        return;
      }
      if (!mod.playing) return;
      var txt = 'Position: ' + (mod.position || 0) + '/' + (mod.songlen || 0)
        + ' · Row: ' + (mod.row || 0)
        + ' · Pattern: ' + (mod.currentpattern ? mod.currentpattern() : '—');
      posEl.textContent = txt;
      if (mod.chvu && mod.channels) {
        var bars = '';
        for (var c = 0; c < mod.channels; c++) {
          var v = Math.min(1, Math.max(0, mod.chvu[c] || 0));
          bars += '<span style="flex:1; background:var(--line); height:' + Math.max(2, Math.round(v * 26)) + 'px; display:block;"></span>';
        }
        vuEl.innerHTML = bars;
      }
    }, 250);
  }
  function stopVu() { if (vuTimer) { clearInterval(vuTimer); vuTimer = null; } }

  /* ---- shared classic-engine buffer loader (local + hosted) ---- */
  function parseClassic(buffer, ext, displayName) {
    var player = null;
    if (ext === 'mod') player = new Protracker();
    else if (ext === 's3m') player = new Screamtracker();
    else player = new Fasttracker();
    mod.format = ext;
    mod.player = player;
    if (!player.parse(buffer)) {
      setStatus('Could not parse ' + displayName + ' — not a valid ' + ext.toUpperCase() + ' file.');
      return false;
    }
    mod.title = player.title;
    mod.signature = player.signature;
    mod.songlen = player.songlen;
    mod.channels = player.channels;
    mod.patterns = player.patterns;
    mod.filter = player.filter;
    if (mod.context) mod.setfilter(mod.filter);
    mod.mixval = player.mixval;
    mod.samplenames = new Array(32);
    for (var i = 0; i < 32; i++) mod.samplenames[i] = '';
    if (mod.format === 'xm' || mod.format === 'it') {
      for (var j = 0; j < player.instrument.length; j++) mod.samplenames[j] = player.instrument[j].name;
    } else {
      for (var k = 0; k < player.sample.length; k++) mod.samplenames[k] = player.sample[k].name;
    }
    mod.state = 'ready.';
    mod.loading = false;
    mod.onReady();
    if (mod.context && mod.context.state === 'suspended') mod.context.resume();
    if (mod.autostart) mod.play();
    return true;
  }

  function loadLocal(file) {
    wakeAudio();
    var ext = extOf(file.name);
    if (!isClassic(ext)) {
      setStatus('Local files use the built-in player — .mod, .s3m or .xm. For .it and other formats, use the hosted library below (libopenmpt).');
      return;
    }
    stopAll('manual');
    localMode = true;
    engine = 'classic';
    currentPath = null;
    setStatus('Loading ' + file.name + '…');
    var reader = new FileReader();
    reader.onload = function () {
      parseClassic(new Uint8Array(reader.result), ext, file.name);
    };
    reader.onerror = function () { setStatus('Could not read ' + file.name + '.'); };
    reader.readAsArrayBuffer(file);
  }

  /* ---- hosted radio ---- */
  function stopAll(reason) {
    stopReason = reason || '';
    if (engine === 'classic') {
      mod.stop();
    } else if (engine === 'openmpt' && window.OpenMPT) {
      OpenMPT.stop();
      setStatus('Stopped.');
      stopVu();
    }
    engine = null;
    vuEl.innerHTML = '';
  }

  function playIndex(i) {
    if (!queue.length) { setStatus('The library is empty.'); return; }
    wakeAudio();
    if (i < 0) i = queue.length - 1;
    if (i >= queue.length) i = 0;
    qi = i;
    var t = queue[qi];
    localMode = false;
    stopAll('manual');
    currentPath = t.path;
    highlightCurrent();
    setStatus('Loading ' + t.name + '…');
    fetch(MODS_BASE + t.path).then(function (resp) {
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      return resp.arrayBuffer();
    }).then(function (buf) {
      if (isClassic(t.ext)) {
        engine = 'classic';
        titleEl.textContent = trackLabel(t);
        infoEl.textContent = 'Format: ' + t.ext.toUpperCase() + ' · Engine: webaudio-mod-player';
        if (!parseClassic(new Uint8Array(buf), t.ext, t.name)) { loadFailed(); }
      } else {
        engine = 'openmpt';
        titleEl.textContent = trackLabel(t);
        infoEl.textContent = 'Format: ' + t.ext.toUpperCase() + ' · Engine: libopenmpt (WASM)';
        window.OpenMPT.loadBuffer(buf, function (info) {
          stopReason = ''; /* track loaded and starting — see onReady */
          titleEl.textContent = (info.title || t.title || t.name) + (t.artist ? ' — ' + t.artist : '');
          infoEl.textContent = 'Format: ' + t.ext.toUpperCase()
            + ' · Duration: ' + fmtTime(info.duration)
            + ' · Engine: libopenmpt (WASM)';
          setStatus('Ready — playing.');
          loadErrors = 0;
          startVu();
          window.OpenMPT.play();
        }, function (msg) {
          setStatus(msg);
          loadFailed();
        });
      }
    }).catch(function (err) {
      setStatus('Could not load ' + t.name + ' (' + err.message + ').');
      loadFailed();
    });
  }

  function loadFailed() {
    loadErrors++;
    if (loadErrors < 3 && queue.length > 1) {
      setTimeout(function () { nextTrack(); }, 800);
    } else {
      setStatus('Stopped — too many load errors.');
    }
  }

  function nextTrack() {
    if (!queue.length) return;
    if (shuffle && queue.length > 1) {
      var n;
      do { n = Math.floor(Math.random() * queue.length); } while (n === qi);
      playIndex(n);
    } else {
      playIndex(qi + 1);
    }
  }

  function prevTrack() {
    if (!queue.length) return;
    playIndex(qi - 1);
  }

  function seekBy(delta) {
    if (engine === 'classic') {
      if (mod.player) mod.jump(delta > 0 ? 1 : -1);
    } else if (engine === 'openmpt' && window.OpenMPT && OpenMPT.hasModule()) {
      OpenMPT.seek(OpenMPT.position() + delta);
    }
  }

  if (window.OpenMPT) {
    OpenMPT.onEnded(function () {
      setStatus('Stopped.');
      stopVu();
      if (!localMode && engine === 'openmpt') nextTrack();
    });
  }

  /* ---- library tree (live from GitHub, index.json fallback) ---- */
  function buildQueueFromPaths(paths) {
    queue = [];
    metaByPath = {};
    paths.forEach(function (p) {
      var name = p.split('/').pop();
      var ext = extOf(name);
      if (!isPlayable(ext)) return;
      var m = metaByPath[p] || {};
      queue.push({ path: p, name: name, ext: ext, title: m.title || name, artist: m.artist || '' });
    });
    renderQueue();
  }

  function loadIndexMeta() {
    return fetch(INDEX_URL).then(function (resp) {
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      return resp.json();
    }).then(function (data) {
      (data.tracks || []).forEach(function (t) {
        metaByPath[t.file] = { title: t.title, artist: t.artist, license: t.license };
      });
      return data;
    });
  }

  function loadLibrary() {
    if (!treeEl) return;
    treeEl.textContent = 'Loading library…';
    loadIndexMeta().catch(function () { /* meta is nice-to-have */ }).then(function () {
      return fetch(TREE_API).then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.json();
      }).then(function (data) {
        var paths = [];
        (data.tree || []).forEach(function (e) {
          if (e.type === 'blob' && e.path.indexOf('mods/') === 0) paths.push(e.path.slice(5));
        });
        /* Playable modules only — README.md, index.json and any other
           non-module files in the repo never appear in the list. */
        paths = paths.filter(function (p) { return isPlayable(extOf(p.split('/').pop())); });
        if (!paths.length) throw new Error('empty tree');
        renderTree(paths);
        buildQueueFromPaths(paths);
        treeNoteEl.textContent = 'Library — live from the fin-dsp-mods repo (' + paths.length + ' modules).';
      });
    }).catch(function () {
      /* API unreachable — fall back to index.json, then the starter list. */
      loadIndexMeta().then(function (data) {
        var paths = (data.tracks || []).map(function (t) { return t.file; });
        renderTree(paths);
        buildQueueFromPaths(paths);
        treeNoteEl.textContent = 'Library — from index.json (GitHub API unreachable).';
      }).catch(function () {
        var paths = STARTER.map(function (t) { return t.path; });
        STARTER.forEach(function (t) { metaByPath[t.path] = { title: t.title, artist: t.artist }; });
        renderTree(paths);
        buildQueueFromPaths(paths);
        treeNoteEl.textContent = 'Library — starter set only (GitHub API and index.json unreachable).';
      });
    });
  }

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

  function renderTree(paths) {
    if (!treeEl) return;
    treeEl.innerHTML = '';
    var root = treeFromPaths(paths);
    /* Prefix '' (not 'mods/'): queue paths are repo-relative
       ('8bit_castle.mod', 'classics/track.xm'), so the tree row's
       data-path must match exactly or the click lookup misses and
       tapping a file name does nothing — at any folder depth. */
    treeEl.appendChild(renderFolder(root, ''));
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
    node.files.sort().forEach(function (name) {
      var li = document.createElement('li');
      var ext = extOf(name);
      var full = prefix + name;
      if (isPlayable(ext)) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'mod-file';
        b.setAttribute('data-path', full);
        b.textContent = name;
        b.addEventListener('click', function () {
          var idx = -1;
          for (var i = 0; i < queue.length; i++) { if (queue[i].path === full) { idx = i; break; } }
          if (idx !== -1) playIndex(idx);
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

  function renderQueue() {
    if (!queueEl) return;
    queueEl.innerHTML = '';
    queue.forEach(function (t, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mod-queue-item';
      b.setAttribute('data-path', t.path);
      var nm = document.createElement('span');
      nm.textContent = trackLabel(t);
      var fm = document.createElement('span');
      fm.className = 'g';
      fm.textContent = ' — .' + t.ext;
      b.appendChild(nm);
      b.appendChild(fm);
      b.addEventListener('click', function () { playIndex(i); });
      queueEl.appendChild(b);
    });
    highlightCurrent();
  }

  function highlightCurrent() {
    var els = document.querySelectorAll('[data-path]');
    for (var i = 0; i < els.length; i++) {
      els[i].classList.toggle('is-active', els[i].getAttribute('data-path') === currentPath);
    }
  }

  /* ---- transport wiring ---- */
  document.getElementById('modPlay').addEventListener('click', function () {
    wakeAudio();
    if (engine === 'openmpt' && window.OpenMPT) {
      if (OpenMPT.isPaused()) { OpenMPT.pause(); setStatus('Playing.'); }
      else if (!OpenMPT.hasModule()) { playIndex(qi === -1 ? 0 : qi); }
    } else if (engine === 'classic') {
      mod.play();
    } else if (!localMode) {
      playIndex(qi === -1 ? 0 : qi);
    } else {
      mod.play();
    }
  });
  document.getElementById('modPause').addEventListener('click', function () {
    if (engine === 'openmpt' && window.OpenMPT) {
      OpenMPT.pause();
      setStatus(OpenMPT.isPaused() ? 'Paused.' : 'Playing.');
    } else if (mod.player) {
      mod.pause();
      setStatus('Paused.');
    }
  });
  document.getElementById('modStop').addEventListener('click', function () {
    stopAll('manual');
    setStatus('Stopped.');
  });
  document.getElementById('modPrev').addEventListener('click', function () { prevTrack(); });
  document.getElementById('modNext').addEventListener('click', function () { nextTrack(); });
  document.getElementById('modBack').addEventListener('click', function () { seekBy(-10); });
  document.getElementById('modFwd').addEventListener('click', function () { seekBy(10); });
  document.getElementById('modShuffle').addEventListener('change', function (e) { shuffle = e.target.checked; });
  document.getElementById('modRepeat').addEventListener('change', function (e) {
    mod.setrepeat(e.target.checked);
    if (window.OpenMPT) OpenMPT.setRepeat(e.target.checked);
  });

  /* ---- local files (unchanged behaviour) ---- */
  dropZone.addEventListener('dragover', function (e) { e.preventDefault(); dropZone.style.borderColor = 'var(--link-hover)'; });
  dropZone.addEventListener('dragleave', function () { dropZone.style.borderColor = ''; });
  dropZone.addEventListener('drop', function (e) {
    e.preventDefault();
    dropZone.style.borderColor = '';
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) loadLocal(f);
  });
  fileInput.addEventListener('change', function () {
    if (fileInput.files && fileInput.files[0]) loadLocal(fileInput.files[0]);
  });

  loadLibrary();
})();
