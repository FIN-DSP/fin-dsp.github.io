/* FIN-DSP MOD Non-Radio engine — the persistent player for FIN-DSP.
   This is the part of the MOD player that must survive navigation:
   the audio engines, the library/queue, the transport state and the
   header strip (Off -> Visualizer -> Spectrum analyzer). It loads once
   per document and is NEVER re-run by the pjax layer, so the music
   keeps playing while you move between pages.
   The player window itself (library tree, playlist, LCD, VU, the big
   visualizer pane, the skin picker) lives in mod-player.js and re-binds
   to this engine whenever you land on the player page.
   Engine files (webaudio-mod-player, libopenmpt) load lazily on first
   play, so pages you never play from stay light. */
(function () {
  if (window.MOD_ENGINE) return; /* singleton — never create a second one */
  var MODS_BASE = 'https://raw.githubusercontent.com/FIN-DSP/fin-dsp-mods/main/mods/'; /* mods live in the repo itself, NOT GitHub Pages (Dec 11, 2026) */
  var TREE_API = 'https://api.github.com/repos/FIN-DSP/fin-dsp-mods/git/trees/main?recursive=1';
  var INDEX_URL = MODS_BASE + 'index.json';
  var CLASSIC_EXTS = ['mod', 's3m', 'xm'];
  var OPENMPT_EXTS = ['it', 'stm', '669', 'ult', 'far', 'mdl', 'dmf', 'dbm', 'amf', 'med', 'mmd', 'mtm', 'okt', 'mptm'];
  var CLASSIC_FILES = ['/assets/js/modplayer/utils.js', '/assets/js/modplayer/pt.js', '/assets/js/modplayer/st3.js', '/assets/js/modplayer/ft2.js', '/assets/js/modplayer/player.js'];
  var OPENMPT_FILE = '/js/openmpt-player.js'; /* file lives in static/js/, so Hugo serves it at /js/ — NOT /assets/js/ (Dec 11, 2026: the /assets/ path 404'd, so every .it/.mptm/.dbm track failed to load) */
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

  /* ---- state ---- */
  var mod = null;            /* Modplayer instance, created after its files load */
  var queue = [];            /* [{path, name, ext, title, artist}] */
  var libraryPaths = [];     /* repo-relative paths, for the UI tree */
  var libraryNote = '';
  var metaByPath = {};       /* path -> {title, artist, license} */
  var qi = -1;               /* index into queue of current track */
  var shuffle = false;
  var repeat = false;
  var engine = null;         /* 'classic' | 'openmpt' | null */
  var localMode = false;     /* a dropped local file is playing */
  var stopReason = '';       /* 'manual' suppresses radio auto-advance */
  var loadErrors = 0;
  var loadGen = 0; /* only the latest Next/Prev press takes effect */
  var currentPath = null;
  var volGain = null;        /* GainNode on the classic engine's output */
  var volWired = false;
  var volume = 0.8;
  var elapsedBase = 0;       /* seconds banked before the last pause */
  var playStartCtx = 0;      /* context.currentTime when play (re)started */
  var elapsedRunning = false;
  var durationByPath = {};   /* path -> seconds */
  var lastStatus = 'Ready.';
  var lastTrack = null;      /* {title, info, format, engine} */
  var classicState = 'idle'; /* idle | loading | ready | failed */
  var classicQueue = [];
  var openmptState = 'idle';
  var openmptQueue = [];

  /* ---- events (the player UI subscribes; the engine never touches UI) ---- */
  var listeners = {};
  function on(ev, cb) {
    (listeners[ev] = listeners[ev] || []).push(cb);
    return function off() {
      var a = listeners[ev];
      if (a) { var i = a.indexOf(cb); if (i !== -1) a.splice(i, 1); }
    };
  }
  function emit(ev, data) {
    var a = listeners[ev];
    if (a) a.slice().forEach(function (cb) { try { cb(data); } catch (e) {} });
  }
  function setStatus(t) {
    lastStatus = t;
    emit('status', { text: t });
  }

  function extOf(name) { return (name.split('.').pop() || '').toLowerCase(); }
  function isClassic(ext) { return CLASSIC_EXTS.indexOf(ext) !== -1; }
  function isOpenMPT(ext) { return OPENMPT_EXTS.indexOf(ext) !== -1; }
  function isPlayable(ext) { return isClassic(ext) || isOpenMPT(ext); }
  function fmtTime(s) {
    if (!isFinite(s) || s <= 0) return '—';
    var m = Math.floor(s / 60), ss = Math.floor(s % 60);
    return m + ':' + (ss < 10 ? '0' : '') + ss;
  }
  function cleanText(v) {
    return String(v || '').replace(/[\x00-\x1F\x7F]/g, '').replace(/\s+/g, ' ').trim();
  }
  function trackLabel(t) {
    return cleanText(t.title || t.name) + (t.artist ? ' — ' + cleanText(t.artist) : '');
  }

  /* ---- lazy engine-file loading (keeps non-player pages light) ---- */
  function injectScripts(files, done) {
    var i = 0;
    function next(ok) {
      if (!ok) { done(false); return; }
      if (i >= files.length) { done(true); return; }
      var s = document.createElement('script');
      s.src = files[i++];
      s.onload = function () { next(true); };
      s.onerror = function () { next(false); };
      document.head.appendChild(s);
    }
    next(true);
  }
  function ensureClassic(cb) {
    if (classicState === 'ready') { cb(true); return; }
    classicQueue.push(cb);
    if (classicState === 'loading') return;
    classicState = 'loading';
    if (window.Modplayer) { classicReady(); return; }
    injectScripts(CLASSIC_FILES, function (ok) {
      if (ok && window.Modplayer) classicReady();
      else {
        classicState = 'failed';
        var q = classicQueue; classicQueue = [];
        q.forEach(function (f) { f(false); });
      }
    });
  }
  function classicReady() {
    classicState = 'ready';
    if (!mod) {
      mod = new Modplayer();
      mod.setautostart(true);
      mod.onReady = onClassicReady;
      mod.onPlay = function () { setStatus('Playing.'); };
      mod.onStop = onClassicStop;
    }
    var q = classicQueue; classicQueue = [];
    q.forEach(function (f) { f(true); });
  }
  function ensureOpenMPT(cb) {
    if (openmptState === 'ready') { cb(true); return; }
    openmptQueue.push(cb);
    if (openmptState === 'loading') return;
    openmptState = 'loading';
    if (window.OpenMPT) { openmptReady(); return; }
    injectScripts([OPENMPT_FILE], function (ok) {
      if (ok && window.OpenMPT) openmptReady();
      else {
        openmptState = 'failed';
        var q = openmptQueue; openmptQueue = [];
        q.forEach(function (f) { f(false); });
      }
    });
  }
  function openmptReady() {
    openmptState = 'ready';
    if (window.OpenMPT && OpenMPT.onEnded) {
      OpenMPT.onEnded(function () {
        setStatus('Stopped.');
        if (!localMode && engine === 'openmpt') nextTrack();
      });
    }
    var q = openmptQueue; openmptQueue = [];
    q.forEach(function (f) { f(true); });
  }
  /* Auto-advance watchdog: if a libopenmpt track reaches its end but the
     WASM onEnded callback never fires (module with an internal loop, or a
     missed callback), advance anyway. Guards against double-advance by
     remembering the path it already moved on from. */
  var advWatchPath = '';
  setInterval(function () {
    try {
      if (!isPlaying() || repeat || localMode || engine !== 'openmpt') return;
      if (!window.OpenMPT || !OpenMPT.hasModule()) return;
      var pos = OpenMPT.position();
      var dur = OpenMPT.duration();
      if (!(dur > 0) || pos < dur - 0.5) return;
      if (currentPath && currentPath === advWatchPath) return;
      advWatchPath = currentPath || '';
      nextTrack();
    } catch (e) {}
  }, 1000);

  /* ---- audio graph ---- */
  function wakeAudio(cb) {
    /* Create/resume the Web Audio context inside the tap/click gesture.
       The classic engine builds its context lazily after the file fetch,
       so on phones it starts suspended and the track loads silently —
       the tap looks like it did nothing. Waking it here, in the gesture,
       makes the tap actually play. */
    ensureClassic(function (ok) {
      if (!ok || !mod) { if (cb) cb(false); return; }
      try {
        if (typeof mod.createContext === 'function' && !mod.context) mod.createContext();
        if (mod.context && mod.context.state === 'suspended') mod.context.resume();
      } catch (e) {}
      ensureVolume();
      /* One audio graph for both engines: hand the classic context to
         OpenMPT so the visualizer can tap either engine's output. */
      if (window.OpenMPT && OpenMPT.useAudioContext && mod.context) {
        try { OpenMPT.useAudioContext(mod.context); } catch (e) {}
      }
      stripMaybeStart();
      if (cb) cb(true);
    });
  }
  function ensureVolume() {
    if (volWired || !mod || !mod.context || !mod.lowpassNode) return;
    try {
      var g = mod.context.createGain();
      g.gain.value = volume;
      mod.lowpassNode.disconnect();
      mod.lowpassNode.connect(g);
      g.connect(mod.context.destination);
      volGain = g;
      volWired = true;
    } catch (e) {}
  }
  function setVolume(v) {
    volume = Math.max(0, Math.min(1, v));
    if (volGain) volGain.gain.value = volume;
    if (window.OpenMPT && OpenMPT.setVolume) {
      try { OpenMPT.setVolume(volume); } catch (e) {}
    }
    emit('volume', { volume: volume });
  }

  /* ---- time ---- */
  function classicElapsed() {
    if (!mod || !mod.context) return elapsedBase;
    return elapsedBase + (elapsedRunning ? Math.max(0, mod.context.currentTime - playStartCtx) : 0);
  }
  function trackLength() {
    if (engine === 'openmpt' && window.OpenMPT && OpenMPT.hasModule()) return OpenMPT.duration();
    return null;
  }
  function noteDuration(path, dur) {
    if (!dur || durationByPath[path] === dur) return;
    durationByPath[path] = dur;
    emit('duration', { path: path, duration: dur });
  }

  /* ---- classic-engine callbacks ---- */
  function onClassicReady() {
    stopReason = '';
    elapsedBase = 0;
    elapsedRunning = true;
    if (mod.context) playStartCtx = mod.context.currentTime;
    stripAttachAudio();
    var t = queue[qi] || null;
    lastTrack = {
      title: (cleanText(mod.title) || '(untitled module)') + (t && t.artist ? ' — ' + cleanText(t.artist) : ''),
      info: 'Format: ' + (mod.format || '—').toUpperCase()
        + ' · Channels: ' + (mod.channels || '—')
        + ' · Patterns: ' + (mod.patterns || '—')
        + ' · Length: ' + (mod.songlen || '—') + ' positions'
        + ' · Engine: webaudio-mod-player',
      format: mod.format, engine: 'classic'
    };
    emit('track', lastTrack);
    setStatus('Ready — playing.');
    loadErrors = 0;
    stripNowPlaying(true);
  }
  function onClassicStop() {
    setStatus('Stopped.');
    var natural = mod.endofsong ||
      (mod.player && mod.songlen && mod.player.position >= mod.songlen);
    var reason = stopReason;
    stopReason = '';
    if (natural && reason !== 'manual' && !localMode && engine === 'classic') {
      nextTrack();
    }
  }

  /* ---- shared classic-engine buffer loader (local + hosted) ---- */
  function parseClassic(buffer, ext, displayName) {
    var player = null;
    if (ext === 'mod') player = new Protracker();
    else if (ext === 's3m') player = new Screamtracker();
    else player = new Fasttracker();
    /* Parse first, into the throwaway player: if the file is bad, the
       track already playing is untouched and keeps going. */
    if (!player.parse(buffer)) {
      setStatus('Could not parse ' + displayName + ' — not a valid ' + ext.toUpperCase() + ' file.');
      return false;
    }
    /* Parse succeeded — only now stop the old track and swap the player in. */
    stopAll('manual');
    engine = 'classic';
    mod.format = ext;
    mod.player = player;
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
    ensureVolume();
    if (mod.autostart) mod.play();
    return true;
  }

  function loadLocal(file) {
    var ext = extOf(file.name);
    if (!isClassic(ext)) {
      setStatus('Local files use the built-in player — .mod, .s3m or .xm. For .it and other formats, use the hosted library below (libopenmpt).');
      return;
    }
    wakeAudio();
    ensureClassic(function (ok) {
      if (!ok) { setStatus('Could not load the classic engine.'); return; }
      localMode = true;
      currentPath = null;
      setStatus('Loading ' + file.name + '…');
      var reader = new FileReader();
      reader.onload = function () { parseClassic(new Uint8Array(reader.result), ext, file.name); };
      reader.onerror = function () { setStatus('Could not read ' + file.name + '.'); };
      reader.readAsArrayBuffer(file);
    });
  }

  /* ---- hosted radio ---- */
  function stopAll(reason) {
    stopReason = reason || '';
    if (engine === 'classic' && mod) {
      mod.stop();
    } else if (engine === 'openmpt' && window.OpenMPT) {
      OpenMPT.stop();
      setStatus('Stopped.');
    }
    engine = null;
  }

  function playIndex(i) {
    if (!queue.length) { setStatus('The library is empty.'); return; }
    wakeAudio();
    if (i < 0) i = queue.length - 1;
    if (i >= queue.length) i = 0;
    qi = i;
    var t = queue[qi];
    var gen = ++loadGen; /* only the latest Next/Prev press takes effect */
    localMode = false;
    currentPath = t.path;
    advWatchPath = '';
    emit('track-change', { index: qi, path: t.path });
    setStatus('Loading ' + t.name + '…');
    /* Fetch first, swap later: the current track keeps playing until the
       next one is loaded and parsed, so Next never silences the player
       while the next file is still on its way in. */
    fetch(MODS_BASE + t.path).then(function (resp) {
      if (gen !== loadGen) return;
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      return resp.arrayBuffer();
    }).then(function (buf) {
      if (gen !== loadGen) return;
      if (isClassic(t.ext)) {
        ensureClassic(function (ok) {
          if (gen !== loadGen) return;
          if (!ok) { setStatus('Could not load the classic engine.'); loadFailed(); return; }
          lastTrack = { title: trackLabel(t), info: 'Format: ' + t.ext.toUpperCase() + ' · Engine: webaudio-mod-player', format: t.ext, engine: 'classic' };
          emit('track', lastTrack);
          if (!parseClassic(new Uint8Array(buf), t.ext, t.name)) { loadFailed(); }
        });
      } else {
        ensureOpenMPT(function (ok) {
          if (gen !== loadGen) return;
          if (!ok) { setStatus('Could not load the libopenmpt engine.'); loadFailed(); return; }
          lastTrack = { title: trackLabel(t), info: 'Format: ' + t.ext.toUpperCase() + ' · Engine: libopenmpt (WASM)', format: t.ext, engine: 'openmpt' };
          emit('track', lastTrack);
          stopAll('manual');   // stop the old engine BEFORE loadBuffer creates the new module — otherwise stopAll inside onReady destroys the new modulePtr
          window.OpenMPT.loadBuffer(buf, function (info) {
            if (gen !== loadGen) return;
            engine = 'openmpt';
            stopReason = '';
            lastTrack = {
              title: (cleanText(info.title) || cleanText(t.title) || cleanText(t.name)) + (t.artist ? ' — ' + cleanText(t.artist) : ''),
              info: 'Format: ' + t.ext.toUpperCase() + ' · Duration: ' + fmtTime(info.duration) + ' · Engine: libopenmpt (WASM)',
              format: t.ext, engine: 'openmpt'
            };
            emit('track', lastTrack);
            /* Resume the shared context first — OpenMPT renders only
               while the context runs. If play() fails, say so instead
               of claiming "Ready — playing" while the track hangs. */
            var ctx = mod && mod.context;
            var startOpenMPT = function () {
              if (window.OpenMPT && OpenMPT.useAudioContext && ctx) {
                try { OpenMPT.useAudioContext(ctx); } catch (e) {}
              }
              var started = window.OpenMPT.play();
              if (!started) {
                setStatus('Could not start playback — tap Play to retry.');
                loadFailed();
                return;
              }
              setStatus('Ready — playing.');
              loadErrors = 0;
              noteDuration(t.path, info.duration);
              stripAttachAudio();
              stripNowPlaying(true);
            };
            if (ctx && ctx.state === 'suspended') {
              try { ctx.resume().then(startOpenMPT, startOpenMPT); } catch (e) { startOpenMPT(); }
            } else {
              startOpenMPT();
            }
          }, function (msg) {
            if (gen !== loadGen) return;
            setStatus(msg);
            loadFailed();
          });
        });
      }
    }).catch(function (err) {
      if (gen !== loadGen) return;
      setStatus('Could not load ' + t.name + ' (' + err.message + ').');
      loadFailed();
    });
  }

  function loadFailed() {
    loadErrors++;
    if (loadErrors < 3 && queue.length > 1) {
      setTimeout(function () { nextTrack(); }, 800);
    } else {
      setStatus(isPlaying() ? 'Could not load that track — still playing.' : 'Stopped — too many load errors.');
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
      if (mod && mod.player) mod.jump(delta > 0 ? 1 : -1);
    } else if (engine === 'openmpt' && window.OpenMPT && OpenMPT.hasModule()) {
      OpenMPT.seek(OpenMPT.position() + delta);
    }
  }

  /* ---- transport (what the Play / Pause / Stop buttons do) ---- */
  function play() {
    wakeAudio();
    if (engine === 'openmpt' && window.OpenMPT) {
      if (OpenMPT.isPaused()) { OpenMPT.pause(); setStatus('Playing.'); }
      else if (!OpenMPT.hasModule()) { playIndex(qi === -1 ? 0 : qi); }
    } else if (engine === 'classic' && mod) {
      if (mod.endofsong) elapsedBase = 0;
      if (mod.context) playStartCtx = mod.context.currentTime;
      elapsedRunning = true;
      mod.play();
    } else if (!localMode) {
      playIndex(qi === -1 ? 0 : qi);
    } else if (mod) {
      mod.play();
    }
    emit('state', getState());
  }
  function pause() {
    if (engine === 'openmpt' && window.OpenMPT) {
      OpenMPT.pause();
      setStatus(OpenMPT.isPaused() ? 'Paused.' : 'Playing.');
    } else if (mod && mod.player) {
      mod.pause();
      if (mod.player.paused) {
        if (mod.context && elapsedRunning) elapsedBase += mod.context.currentTime - playStartCtx;
        elapsedRunning = false;
        setStatus('Paused.');
      } else {
        if (mod.context) playStartCtx = mod.context.currentTime;
        elapsedRunning = true;
        setStatus('Playing.');
      }
    }
    stripNowPlaying(isPlaying());
    emit('state', getState());
  }
  function stop() {
    stopAll('manual');
    elapsedRunning = false;
    elapsedBase = 0;
    setStatus('Stopped.');
    stripNowPlaying(false);
    emit('state', getState());
  }

  /* ---- library (live from GitHub, index.json fallback) ---- */
  function buildQueueFromPaths(paths) {
    queue = [];
    paths.forEach(function (p) {
      var name = p.split('/').pop();
      var ext = extOf(name);
      if (!isPlayable(ext)) return;
      var m = metaByPath[p] || {};
      queue.push({ path: p, name: name, ext: ext, title: m.title || name, artist: m.artist || '' });
    });
    restoreQueuePosition();
  }
  /* Restore the queue position from the last session. The strip saves the
     now-playing track to sessionStorage; after a full load — a refresh,
     or a page that could not pjax — the engine starts fresh, so pointing
     qi at the track that was playing means one tap on Play resumes that
     track instead of starting over at the top. Only when nothing is
     queued yet (qi === -1). */
  function restoreQueuePosition() {
    if (qi !== -1 || !queue.length) return;
    var saved = null;
    try { saved = JSON.parse(sessionStorage.getItem('fin-dsp-now-playing') || 'null'); } catch (e) {}
    if (!saved || !saved.path) return;
    for (var i = 0; i < queue.length; i++) {
      if (queue[i].path === saved.path) { qi = i; currentPath = saved.path; return; }
    }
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
  var libraryState = 'idle';
  function loadLibrary() {
    if (libraryState === 'ready') { emit('library', { paths: libraryPaths, note: libraryNote, count: queue.length }); return; }
    if (libraryState === 'loading') return;
    libraryState = 'loading';
    loadIndexMeta().catch(function () {}).then(function () {
      return fetch(TREE_API).then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.json();
      }).then(function (data) {
        var paths = [];
        (data.tree || []).forEach(function (e) {
          if (e.type === 'blob' && e.path.indexOf('mods/') === 0) paths.push(e.path.slice(5));
        });
        paths = paths.filter(function (p) { return isPlayable(extOf(p.split('/').pop())); });
        if (!paths.length) throw new Error('empty tree');
        libraryPaths = paths;
        buildQueueFromPaths(paths);
        libraryNote = 'Library — live from the fin-dsp-mods repo (' + paths.length + ' modules).';
        libraryState = 'ready';
        emit('library', { paths: libraryPaths, note: libraryNote, count: queue.length });
      });
    }).catch(function () {
      loadIndexMeta().then(function (data) {
        var paths = (data.tracks || []).map(function (t) { return t.file; });
        libraryPaths = paths;
        buildQueueFromPaths(paths);
        libraryNote = 'Library — from index.json (GitHub API unreachable).';
        libraryState = 'ready';
        emit('library', { paths: libraryPaths, note: libraryNote, count: queue.length });
      }).catch(function () {
        var paths = STARTER.map(function (t) { return t.path; });
        STARTER.forEach(function (t) { metaByPath[t.path] = { title: t.title, artist: t.artist }; });
        libraryPaths = paths;
        buildQueueFromPaths(paths);
        libraryNote = 'Library — starter set only (GitHub API and index.json unreachable).';
        libraryState = 'ready';
        emit('library', { paths: libraryPaths, note: libraryNote, count: queue.length });
      });
    });
  }

  /* ---- state for the UI ---- */
  function isPlaying() {
    if (engine === 'classic' && mod) return !!mod.playing;
    if (engine === 'openmpt' && window.OpenMPT) return OpenMPT.hasModule() && !OpenMPT.isPaused();
    return false;
  }
  function getState() {
    var t = queue[qi] || null;
    var total = trackLength();
    var el = 0;
    if (engine === 'openmpt' && window.OpenMPT && OpenMPT.hasModule()) el = OpenMPT.position();
    else if (engine === 'classic') el = classicElapsed();
    return {
      playing: isPlaying(),
      engine: engine,
      track: t,
      trackLabel: t ? trackLabel(t) : (mod && mod.title ? cleanText(mod.title) : ''),
      lastTrack: lastTrack,
      status: lastStatus,
      qi: qi,
      queueLen: queue.length,
      volume: volume,
      shuffle: shuffle,
      repeat: repeat,
      localMode: localMode,
      currentPath: currentPath,
      elapsed: el,
      duration: total,
      durations: durationByPath
    };
  }
  function getVu() {
    if (engine === 'openmpt') {
      if (window.OpenMPT && OpenMPT.hasModule()) {
        return { kind: 'openmpt', position: OpenMPT.position(), duration: OpenMPT.duration() };
      }
      return { kind: 'openmpt', position: 0, duration: 0 };
    }
    if (!mod || !mod.playing) return { kind: 'classic', playing: false };
    return {
      kind: 'classic', playing: true,
      position: mod.position || 0, songlen: mod.songlen || 0,
      row: mod.row || 0, pattern: mod.currentpattern ? mod.currentpattern() : '—',
      channels: mod.channels || 0, chvu: mod.chvu || []
    };
  }
  function getAudioNode() {
    if (engine === 'openmpt') {
      return (window.OpenMPT && OpenMPT.getGainNode) ? OpenMPT.getGainNode() : null;
    }
    return volGain;
  }
  /* ---- module details for the UI (favorites / details pane) ---- */
  function getModuleDetails() {
    var t = queue[qi] || null;
    var d = {
      path: t ? t.path : (currentPath || ''),
      name: t ? t.name : '',
      title: t ? (t.title || t.name) : '',
      artist: t ? (t.artist || '') : '',
      format: t ? t.ext : '',
      engine: engine,
      license: t ? (t.license || '') : '',
      modarchive_url: t ? (t.modarchive_url || '') : ''
    };
    if (lastTrack) {
      d.engine = lastTrack.engine || d.engine;
      d.format = lastTrack.format || d.format;
    }
    if (engine === 'classic' && mod) {
      d.channels = mod.channels || null;
      d.patterns = mod.patterns || null;
      d.songlen = mod.songlen || null;
      d.title = cleanText(mod.title) || d.title;
      var names = [];
      if (mod.samplenames) {
        for (var i = 0; i < mod.samplenames.length; i++) {
          var s = cleanText(mod.samplenames[i]);
          if (s) names.push(s);
        }
      }
      d.instruments = names;
      d.instrumentLabel = (mod.format === 'xm' || mod.format === 'it') ? 'Instruments' : 'Samples';
    } else if (engine === 'openmpt' && window.OpenMPT && OpenMPT.getMetadata) {
      var m = OpenMPT.getMetadata();
      if (m) {
        d.channels = m.num_channels ? parseInt(m.num_channels, 10) : null;
        d.patterns = m.num_patterns ? parseInt(m.num_patterns, 10) : null;
        d.instrumentCount = m.num_instruments ? parseInt(m.num_instruments, 10) : null;
        d.sampleCount = m.num_samples ? parseInt(m.num_samples, 10) : null;
        d.type = m.type || null;
        d.duration = m.duration || null;
        d.title = cleanText(m.title) || d.title;
      }
    }
    return d;
  }
  function trackUrl(path) { return MODS_BASE + path; }
  function getContext() { return mod ? mod.context : null; }

  /* ---- visualization helpers (shared by the pane viz + the strip viz) ---- */
  var vizPresetIdx = -1;
  /* Big preset library (FIN-DSP/fin-dsp-presets repo, NOT the site repo):
     presets-index.json lists every preset name in sorted order; the preset
     at position i lives in shard floor(i / shardSize). Shards are fetched
     on demand from raw.githubusercontent.com and merged into
     window.BUTTERCHURN_PRESETS. The small vendored presets.js (14 presets)
     stays as the fallback when the library cannot be reached. */
  var PRESETS_BASE = 'https://raw.githubusercontent.com/FIN-DSP/fin-dsp-presets/main/';
  var vizIndex = null;        /* ordered preset names from the library */
  var vizIndexMap = null;     /* name -> shard file, e.g. 'shards/shard-015.json' */
  var vizIndexState = 'idle'; /* idle | loading | ready | failed */
  var vizIndexQueue = [];     /* callbacks waiting on the index */
  var vizShardsLoading = {};  /* shard file -> [callbacks] while fetching */
  var vizShardsLoaded = {};   /* shard file -> true once merged */
  function vizNames() {
    if (vizIndex && vizIndex.length) return vizIndex;
    if (window.BUTTERCHURN_PRESETS) return Object.keys(window.BUTTERCHURN_PRESETS);
    return [];
  }
  function vizLib() {
    if (!window.butterchurn) return null;
    if (window.butterchurn.createVisualizer) return window.butterchurn;
    return window.butterchurn.default || null;
  }
  function vizLoadIndex(cb) {
    if (vizIndexState === 'ready') { cb(true); return; }
    if (vizIndexState === 'failed') { cb(false); return; }
    vizIndexQueue.push(cb);
    if (vizIndexState === 'loading') return;
    vizIndexState = 'loading';
    fetch(PRESETS_BASE + 'presets-index.json').then(function (r) {
      if (!r.ok) throw new Error('index HTTP ' + r.status);
      return r.json();
    }).then(function (idx) {
      if (!idx || !Array.isArray(idx.names) || !idx.names.length || !idx.shardSize) throw new Error('bad index');
      vizIndex = idx.names;
      vizIndexMap = {};
      var shardSize = idx.shardSize;
      for (var i = 0; i < vizIndex.length; i++) {
        vizIndexMap[vizIndex[i]] = 'shards/shard-' + String(Math.floor(i / shardSize)).padStart(3, '0') + '.json';
      }
      vizIndexState = 'ready';
      var q = vizIndexQueue; vizIndexQueue = [];
      q.forEach(function (f) { try { f(true); } catch (e) {} });
    }).catch(function () {
      vizIndexState = 'failed';
      var q = vizIndexQueue; vizIndexQueue = [];
      q.forEach(function (f) { try { f(false); } catch (e) {} });
    });
  }
  function vizFetchShard(shardFile, cb) {
    if (vizShardsLoaded[shardFile]) { cb(true); return; }
    if (vizShardsLoading[shardFile]) { vizShardsLoading[shardFile].push(cb); return; }
    vizShardsLoading[shardFile] = [cb];
    fetch(PRESETS_BASE + shardFile).then(function (r) {
      if (!r.ok) throw new Error('shard HTTP ' + r.status);
      return r.json();
    }).then(function (data) {
      if (!window.BUTTERCHURN_PRESETS) window.BUTTERCHURN_PRESETS = {};
      for (var k in data) {
        if (!window.BUTTERCHURN_PRESETS[k]) window.BUTTERCHURN_PRESETS[k] = data[k];
      }
      vizShardsLoaded[shardFile] = true;
      var q = vizShardsLoading[shardFile]; delete vizShardsLoading[shardFile];
      q.forEach(function (f) { try { f(true); } catch (e) {} });
    }).catch(function () {
      var q = vizShardsLoading[shardFile]; delete vizShardsLoading[shardFile];
      q.forEach(function (f) { try { f(false); } catch (e) {} });
    });
  }
  function vizLoadScripts(cb) {
    /* Load the viz scripts, and the big preset index in parallel.
       The index is best effort (8s cap): the viz still starts from the
       small local presets.js if the library cannot be reached. */
    var done = false;
    function finish(ok) { if (!done) { done = true; cb(ok); } }
    var scriptsReady = !!(window.butterchurn && window.BUTTERCHURN_PRESETS);
    var indexReady = (vizIndexState === 'ready' || vizIndexState === 'failed');
    function maybeFinish() { if (scriptsReady && indexReady) finish(true); }
    if (!indexReady) {
      var indexTimer = setTimeout(function () { indexReady = true; maybeFinish(); }, 8000);
      vizLoadIndex(function () { clearTimeout(indexTimer); indexReady = true; maybeFinish(); });
    }
    if (scriptsReady) {
      maybeFinish();
      return;
    }
    var need = [];
    if (!window.butterchurn) need.push('/assets/js/butterchurn/butterchurn.min.js');
    if (!window.BUTTERCHURN_PRESETS) need.push('/assets/js/butterchurn/presets.js');
    if (!need.length) { scriptsReady = true; maybeFinish(); return; }
    var left = need.length, ok = true;
    need.forEach(function (src) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { if (--left === 0) { scriptsReady = true; maybeFinish(); } };
      s.onerror = function () { ok = false; if (--left === 0) { scriptsReady = true; maybeFinish(); } };
      document.head.appendChild(s);
    });
  }
  function vizSetPreset(idx, blend) {
    var names = vizNames();
    if (!names.length) return null;
    vizPresetIdx = ((idx % names.length) + names.length) % names.length;
    var name = names[vizPresetIdx];
    if (stripPresetEl) stripPresetEl.textContent = name;
    stripFavUpdateUI();
    var myIdx = vizPresetIdx;
    var preset = window.BUTTERCHURN_PRESETS ? window.BUTTERCHURN_PRESETS[name] : null;
    if (preset) {
      if (stripViz && stripMode === 'viz') {
        try { stripViz.loadPreset(preset, blend == null ? 2 : blend); } catch (e) {}
      }
      emit('preset', { idx: vizPresetIdx, name: name });
      return name;
    }
    /* Preset not loaded yet — it lives in a library shard. Fetch the shard,
       then apply it (and re-emit so the pane viz follows). */
    var shard = vizIndexMap ? vizIndexMap[name] : null;
    if (shard) {
      vizFetchShard(shard, function (ok) {
        if (!ok) return;
        if (vizPresetIdx !== myIdx) return; /* user moved on already */
        var p = window.BUTTERCHURN_PRESETS ? window.BUTTERCHURN_PRESETS[name] : null;
        if (!p) return;
        if (stripViz && stripMode === 'viz') {
          try { stripViz.loadPreset(p, blend == null ? 2 : blend); } catch (e) {}
        }
        emit('preset', { idx: vizPresetIdx, name: name });
      });
    }
    return name;
  }

  /* ---- header strip: Off -> Visualizer -> Spectrum analyzer ---- */
  var stripEl = document.getElementById('modStrip');
  var stripCanvas = document.getElementById('modStripCanvas');
  var stripAnCanvas = document.getElementById('modStripAnCanvas');
  var stripTitleEl = document.getElementById('modStripTitle');
  var stripModeEl = document.getElementById('modStripMode');
  var stripPlayBtn = document.getElementById('modStripPlay');
  var stripNextBtn = document.getElementById('modStripNext');
  var stripScaleBtn = document.getElementById('stripScaleToggle');
  var stripScaleBarBtn = document.getElementById('modStripScaleBtn');
  var stripVizPrevBtn = document.getElementById('modStripVizPrev');
  var stripVizRandomBtn = document.getElementById('modStripVizRandom');
  var stripVizNextBtn = document.getElementById('modStripVizNext');
  var stripPresetEl = document.getElementById('modStripPreset');
  var stripVizSearchBtn = document.getElementById('modStripVizSearch');
  var stripVizSearchInput = document.getElementById('modStripVizSearchInput');
  var stripVizFavBtn = document.getElementById('modStripVizFav');
  var stripVizFavsBtn = document.getElementById('modStripVizFavs');
  /* ---- preset favorites: a stored sequence (cue) of up to 20 presets.
     The old MilkDrop shuffle kept shifting the mood to presets he did not
     like, and there was no stored sequence. Favorites fix that: mark the
     presets you like, then FAVS runs through just those, in order. ---- */
  var stripFavKey = 'fin-dsp-viz-preset-favorites';
  var stripFavMax = 20;
  var stripFavList = [];
  var stripFavOnly = false;
  try {
    var rawFav = localStorage.getItem(stripFavKey);
    if (rawFav) { var parsed = JSON.parse(rawFav); if (Array.isArray(parsed)) stripFavList = parsed.slice(0, stripFavMax); }
    stripFavOnly = localStorage.getItem('fin-dsp-viz-preset-favsonly') === '1';
  } catch (e) {}
  function stripFavSave() {
    try { localStorage.setItem(stripFavKey, JSON.stringify(stripFavList)); } catch (e) {}
    try { localStorage.setItem('fin-dsp-viz-preset-favsonly', stripFavOnly ? '1' : '0'); } catch (e) {}
  }
  function stripFavHas(name) { return stripFavList.indexOf(name) !== -1; }
  function stripFavUpdateUI() {
    var names = vizNames();
    var cur = (vizPresetIdx >= 0 && vizPresetIdx < names.length) ? names[vizPresetIdx] : '';
    if (stripVizFavBtn) {
      stripVizFavBtn.textContent = cur && stripFavHas(cur) ? '★' : '☆';
      stripVizFavBtn.title = cur && stripFavHas(cur) ? 'Remove current preset from favorites' : 'Add current preset to favorites';
    }
    if (stripVizFavsBtn) {
      stripVizFavsBtn.textContent = stripFavList.length ? 'FAVS ' + stripFavList.length : 'FAVS';
      stripVizFavsBtn.classList.toggle('on', stripFavOnly);
      stripVizFavsBtn.title = stripFavOnly ? 'Favorites only — ON (tap to run all presets)' : 'Cycle favorites only (' + stripFavList.length + ' saved)';
    }
  }
  function stripFavToggle() {
    var names = vizNames();
    var cur = (vizPresetIdx >= 0 && vizPresetIdx < names.length) ? names[vizPresetIdx] : '';
    if (!cur) return;
    var i = stripFavList.indexOf(cur);
    if (i !== -1) stripFavList.splice(i, 1);
    else {
      stripFavList.push(cur);
      while (stripFavList.length > stripFavMax) stripFavList.shift();
    }
    stripFavSave();
    stripFavUpdateUI();
  }
  /* Next/previous favorite in the stored sequence (wraps). Returns the
     full-list index, or -1 when there are no favorites. */
  function stripFavStep(dir) {
    if (!stripFavList.length) return -1;
    var names = vizNames();
    var cur = (vizPresetIdx >= 0 && vizPresetIdx < names.length) ? names[vizPresetIdx] : '';
    var pos = stripFavList.indexOf(cur);
    var next;
    if (pos === -1) next = dir > 0 ? 0 : stripFavList.length - 1;
    else next = (pos + dir + stripFavList.length) % stripFavList.length;
    var idx = names.indexOf(stripFavList[next]);
    return idx === -1 ? -1 : idx;
  }
  function stripFavRandom() {
    if (!stripFavList.length) return -1;
    var names = vizNames();
    var cur = (vizPresetIdx >= 0 && vizPresetIdx < names.length) ? names[vizPresetIdx] : '';
    var pool = stripFavList.filter(function (n) { return n !== cur; });
    if (!pool.length) pool = stripFavList.slice();
    var name = pool[Math.floor(Math.random() * pool.length)];
    var idx = names.indexOf(name);
    return idx === -1 ? -1 : idx;
  }
  var stripMode = 'off'; /* 'off' | 'viz' | 'analyzer' — click cycles */
  var stripViz = null;
  var stripVizNode = null;
  var stripRaf = 0;
  var stripAnalyser = null;
  var stripAnNode = null;
  var stripAnData = null;
  var stripAnRaf = 0;
  var stripResizeT = null;
  try { stripMode = localStorage.getItem('fin-dsp-strip-mode') || 'off'; } catch (e) {}

  function stripModeLabel() {
    return stripMode === 'viz' ? 'Visualizer' : stripMode === 'analyzer' ? 'Analyzer' : 'Off';
  }
  function stripSizeCanvas() {
    if (!stripCanvas) return;
    var w = stripCanvas.clientWidth || 640;
    var h = stripCanvas.clientHeight || 96;
    if (stripCanvas.width !== w) stripCanvas.width = w;
    if (stripCanvas.height !== h) stripCanvas.height = h;
    if (stripAnCanvas) {
      var aw = stripAnCanvas.clientWidth || 640;
      var ah = stripAnCanvas.clientHeight || 96;
      if (stripAnCanvas.width !== aw) stripAnCanvas.width = aw;
      if (stripAnCanvas.height !== ah) stripAnCanvas.height = ah;
    }
  }
  /* ---- top player scale: Narrow / Half / Full. The width always spans
     the site (WIDTH setting); SCALE adjusts the VERTICAL only — height
     from width via aspect-ratio (CTPCEA-style). Narrow = quarter of 16:9
     height, Half = half of 16:9 height, Full = FULLSCREEN.
     The SCALE button sits left of WIDTH. ---- */
  var stripScale = 'half'; /* 'narrow' | 'half' | 'full' */
  var stripScaleOrder = ['narrow', 'half', 'full'];
  function stripScaleLabel() {
    return stripScale === 'narrow' ? 'Narrow' : stripScale === 'half' ? 'Half' : 'Full';
  }
  function stripEnterFullscreen() {
    if (!stripEl) return false;
    try {
      var req = stripEl.requestFullscreen ? stripEl.requestFullscreen() : null;
      if (req && req.catch) req.catch(function () { stripApplyScale('half'); });
      return true;
    } catch (e) { return false; }
  }
  function stripExitFullscreen() {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        var ex = document.exitFullscreen();
        if (ex && ex.catch) ex.catch(function () {});
      }
    } catch (e) {}
  }
  function stripApplyScale(value) {
    var v = value || 'half';
    if (v !== 'narrow' && v !== 'half' && v !== 'full') v = 'half';
    stripScale = v;
    if (stripEl) stripEl.setAttribute('data-strip-scale', v);
    if (stripScaleBtn) stripScaleBtn.textContent = 'SCALE: ' + stripScaleLabel();
    if (stripScaleBarBtn) stripScaleBarBtn.textContent = 'SCALE: ' + stripScaleLabel();
    try { localStorage.setItem('fin-dsp-strip-scale', v); } catch (e) {}
    /* Full = fullscreen; anything else leaves fullscreen. */
    if (v === 'full') {
      if (!document.fullscreenElement) {
        if (!stripEnterFullscreen()) stripApplyScale('half');
      }
    } else {
      if (document.fullscreenElement) stripExitFullscreen();
    }
    /* Let the canvas reflow to its new size, then resize the engine —
       twice, so a scale change never leaves a stretched or half-drawn
       frame behind (the glitch). */
    requestAnimationFrame(function () {
      stripResizeToScale();
      requestAnimationFrame(stripResizeToScale);
    });
  }
  /* If the user leaves fullscreen (Esc), advance the cycle to Narrow —
     the next mode after Full — instead of dropping back to Half. Dropping
     to Half made Narrow unreachable: Full hides the nav SCALE button, so
     Esc was the only way out, and it always landed back on Half. */
  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && stripScale === 'full') {
      stripScale = 'narrow';
      if (stripEl) stripEl.setAttribute('data-strip-scale', 'narrow');
      if (stripScaleBtn) stripScaleBtn.textContent = 'SCALE: Narrow';
      if (stripScaleBarBtn) stripScaleBarBtn.textContent = 'SCALE: Narrow';
      try { localStorage.setItem('fin-dsp-strip-scale', 'narrow'); } catch (e) {}
    }
    stripResizeToScale();
  });
  function stripResizeToScale() {
    if (stripMode === 'off') return;
    if (stripMode === 'viz') {
      if (!stripCanvas) return;
      var w = stripCanvas.clientWidth || 640;
      var h = stripCanvas.clientHeight || 96;
      if (stripViz && stripViz.setRendererSize) {
        try { stripViz.setRendererSize(w, h); } catch (e) {}
      } else {
        stripSizeCanvas();
      }
      return;
    }
    if (stripMode === 'analyzer') stripSizeCanvas();
  }
  function stripStopVisuals() {
    if (stripRaf) { cancelAnimationFrame(stripRaf); stripRaf = 0; }
    if (stripAnRaf) { cancelAnimationFrame(stripAnRaf); stripAnRaf = 0; }
    if (stripEl) stripEl.removeAttribute('data-strip-live');
  }
  function stripAttachAudio() {
    /* Keep the strip visuals on the live output when the engine changes. */
    if (stripMode === 'viz' && stripViz) {
      var node = getAudioNode();
      if (node && node !== stripVizNode) {
        try {
          if (stripVizNode) stripViz.disconnectAudio();
          stripViz.connectAudio(node);
          stripVizNode = node;
        } catch (e) {}
      }
    }
    if (stripMode === 'analyzer') stripAttachAnalyzer();
  }
  function stripRenderLoop() {
    if (!stripViz || stripMode !== 'viz') return;
    try { stripViz.render(); } catch (e) {}
    stripRaf = requestAnimationFrame(stripRenderLoop);
  }
  function stripStartViz() {
    if (!mod || !mod.context || !stripCanvas || stripRaf) return;
    stripSizeCanvas();
    vizLoadScripts(function (ok) {
      var lib = vizLib();
      if (!ok || !lib || !lib.createVisualizer) return;
      try {
        var w = stripCanvas.width, h = stripCanvas.height;
        if (!stripViz) {
          stripViz = lib.createVisualizer(mod.context, stripCanvas, { width: w, height: h, pixelRatio: 1 });
        }
        var names = vizNames();
        if (names.length) {
          var idx = vizPresetIdx >= 0 ? vizPresetIdx : Math.floor(Math.random() * names.length);
          /* Route through vizSetPreset, NOT a direct loadPreset: the random
             starting preset is usually a library shard that hasn't loaded
             yet, and loadPreset(undefined) corrupts butterchurn so every
             later preset change throws. vizSetPreset fetches the shard and
             applies it when it arrives. */
          vizSetPreset(idx, 0);
        }
        var node = getAudioNode();
        if (node && node !== stripVizNode) {
          if (stripVizNode) { try { stripViz.disconnectAudio(); } catch (e) {} }
          try { stripViz.connectAudio(node); } catch (e) {}
          stripVizNode = node;
        }
        if (stripEl) stripEl.setAttribute('data-strip-live', '1');
        stripRenderLoop();
      } catch (e) {}
    });
  }
  function stripAnalyzerLoop() {
    if (!stripAnalyser || stripMode !== 'analyzer' || !stripAnCanvas) return;
    var ctx = stripAnCanvas.getContext('2d');
    var w = stripAnCanvas.width, h = stripAnCanvas.height;
    stripAnalyser.getByteFrequencyData(stripAnData);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    var bars = 64;
    var step = Math.floor(stripAnData.length / bars);
    var bw = w / bars;
    for (var i = 0; i < bars; i++) {
      var v = stripAnData[i * step] / 255;
      var bh = Math.max(1, Math.round(v * (h - 4)));
      ctx.fillStyle = 'hsl(' + Math.round((i / bars) * 300) + ',100%,55%)';
      ctx.fillRect(Math.floor(i * bw) + 1, h - bh, Math.max(1, Math.floor(bw) - 2), bh);
    }
    stripAnRaf = requestAnimationFrame(stripAnalyzerLoop);
  }
  function stripAttachAnalyzer() {
    /* (Re)connect the spectrum analyser to the live output node and make
       sure its loop is running. The node changes when the engine changes
       (classic <-> openmpt) and when OpenMPT first creates its gain node
       on play() — without this the analyser stays on a stale/null node
       and shows a flat line / no display, and switching modes hangs. */
    if (stripMode !== 'analyzer' || !mod || !mod.context || !stripAnCanvas) return;
    try {
      if (!stripAnalyser) {
        stripAnalyser = mod.context.createAnalyser();
        stripAnalyser.fftSize = 256;
        stripAnalyser.smoothingTimeConstant = 0.8;
        stripAnData = new Uint8Array(stripAnalyser.frequencyBinCount);
      }
      var node = getAudioNode();
      if (node && node !== stripAnNode) {
        if (stripAnNode) { try { stripAnNode.disconnect(stripAnalyser); } catch (e) {} }
        try { node.connect(stripAnalyser); } catch (e) {}
        stripAnNode = node;
      }
      if (stripEl) stripEl.setAttribute('data-strip-live', '1');
      if (!stripAnRaf) stripAnalyzerLoop();
    } catch (e) {}
  }
  function stripStartAnalyzer() {
    if (!mod || !mod.context || !stripAnCanvas) return;
    stripSizeCanvas();
    stripAttachAnalyzer();
  }
  function stripSetMode(mode) {
    stripMode = mode;
    try { localStorage.setItem('fin-dsp-strip-mode', mode); } catch (e) {}
    if (stripEl) stripEl.setAttribute('data-strip-mode', mode);
    if (stripModeEl) stripModeEl.textContent = 'Visuals: ' + stripModeLabel();
    if (stripNextBtn) stripNextBtn.title = mode === 'viz' ? 'Next visualizer preset' : 'Next track';
    stripStopVisuals();
    if (mode === 'viz') stripStartViz();
    else if (mode === 'analyzer') stripStartAnalyzer();
  }
  function stripMaybeStart() {
    if (stripMode === 'off' || !mod || !mod.context) return;
    if (stripMode === 'viz') stripStartViz();
    else if (stripMode === 'analyzer') stripStartAnalyzer();
  }
  function stripNowPlaying(playing) {
    var t = queue[qi] || null;
    var title = t ? trackLabel(t) : (mod && mod.title ? cleanText(mod.title) : 'nothing playing yet.');
    saveNowPlaying(title, playing);
    if (stripTitleEl) stripTitleEl.textContent = 'FIN-DSP MOD Non-Radio — ' + title + (playing ? '' : ' · paused');
  }
  /* Persist track + position so an unavoidable full load (refresh,
     the Site Manual, sign-in return) resumes the music instead of
     losing it. Saved on every state change and again on pagehide
     with the live position. */
  function saveNowPlaying(title, playing) {
    try {
      sessionStorage.setItem('fin-dsp-now-playing', JSON.stringify({
        title: title, playing: !!playing, path: currentPath,
        elapsed: getState().elapsed || 0
      }));
    } catch (e) {}
  }
  window.addEventListener('pagehide', function () {
    if (currentPath) {
      var t = queue[qi] || null;
      saveNowPlaying(t ? trackLabel(t) : '', isPlaying());
    }
  });
  /* Strip wiring: click the strip cycles Off -> Visualizer -> Analyzer. */
  if (stripEl) stripEl.setAttribute('data-strip-mode', stripMode);
  if (stripModeEl) stripModeEl.textContent = 'Visuals: ' + stripModeLabel();
  if (stripNextBtn) stripNextBtn.title = stripMode === 'viz' ? 'Next visualizer preset' : 'Next track';
  if (stripEl) stripEl.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('button')) return;
    stripSetMode(stripMode === 'off' ? 'viz' : stripMode === 'viz' ? 'analyzer' : 'off');
  });
  if (stripPlayBtn) stripPlayBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (isPlaying()) pause(); else play();
  });
  /* The lower-bar forward arrow is ALWAYS next track — never the preset.
     (It used to advance the preset in Visualizer mode, which is why the
     player seemed to not go to the next mod file: in Viz mode there was
     no strip button for next track at all. The preset Next lives in the
     viz controls now.) */
  if (stripNextBtn) stripNextBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    nextTrack();
  });
  /* Next preset (Visualizer mode only) — the preset forward arrow. */
  if (stripVizNextBtn) stripVizNextBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (stripMode !== 'viz' || !stripViz) return;
    if (stripFavOnly) { var fi = stripFavStep(1); if (fi !== -1) vizSetPreset(fi); }
    else vizSetPreset(vizPresetIdx + 1);
  });
  /* Lower-bar preset controls (Visualizer mode only): previous preset and
     random preset. The forward arrow above already does next preset.
     Guard: only act when the strip visualizer is actually live, so a
     tap cannot set a preset name with no visual behind it. */
  if (stripVizPrevBtn) stripVizPrevBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (stripMode !== 'viz' || !stripViz) return;
    if (stripFavOnly) { var fi = stripFavStep(-1); if (fi !== -1) vizSetPreset(fi); }
    else vizSetPreset(vizPresetIdx - 1);
  });
  if (stripVizRandomBtn) stripVizRandomBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (stripMode !== 'viz' || !stripViz) return;
    if (stripFavOnly) { var fr = stripFavRandom(); if (fr !== -1) vizSetPreset(fr); return; }
    var names = vizNames();
    if (!names.length) return;
    /* Prefer a preset already loaded in memory so the switch is instant
       (no shard fetch, no half-loaded glitch). Fall back to any preset. */
    var loaded = window.BUTTERCHURN_PRESETS ? Object.keys(window.BUTTERCHURN_PRESETS) : [];
    var pool = loaded.length > 1 ? loaded : names;
    var name = pool[Math.floor(Math.random() * pool.length)];
    var n = names.indexOf(name);
    if (n === -1) n = vizPresetIdx;
    if (names.length > 1) {
      var guard = 0;
      while (n === vizPresetIdx && guard++ < 10) {
        name = pool[Math.floor(Math.random() * pool.length)];
        n = names.indexOf(name);
        if (n === -1) n = vizPresetIdx;
      }
    }
    vizSetPreset(n);
  });
  /* SEARCH: show a small search box in the lower bar; type to filter
     presets, Enter jumps to the best match, Esc closes it. */
  var stripSearchMatches = [];
  function stripSearchClose() {
    if (stripVizSearchInput) { stripVizSearchInput.hidden = true; stripVizSearchInput.value = ''; }
    if (stripPresetEl) {
      var names = vizNames();
      stripPresetEl.textContent = (vizPresetIdx >= 0 && vizPresetIdx < names.length) ? names[vizPresetIdx] : '';
    }
  }
  if (stripVizSearchBtn) stripVizSearchBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (stripMode !== 'viz') return;
    if (!stripVizSearchInput) return;
    if (stripVizSearchInput.hidden) {
      stripVizSearchInput.hidden = false;
      stripVizSearchInput.focus();
      stripVizSearchInput.select();
    } else {
      stripSearchClose();
    }
  });
  if (stripVizSearchInput) {
    stripVizSearchInput.addEventListener('click', function (e) { e.stopPropagation(); });
    stripVizSearchInput.addEventListener('input', function () {
      var q = stripVizSearchInput.value.trim().toLowerCase();
      var names = vizNames();
      if (!q) { stripSearchMatches = []; if (stripPresetEl) stripPresetEl.textContent = (vizPresetIdx >= 0 && vizPresetIdx < names.length) ? names[vizPresetIdx] : ''; return; }
      stripSearchMatches = names.filter(function (n) { return n.toLowerCase().indexOf(q) !== -1; });
      if (stripPresetEl) stripPresetEl.textContent = stripSearchMatches.length ? stripSearchMatches.length + ' match' + (stripSearchMatches.length === 1 ? '' : 'es') + ' — ' + stripSearchMatches[0] : 'No match';
    });
    stripVizSearchInput.addEventListener('keydown', function (e) {
      e.stopPropagation();
      if (e.key === 'Enter') {
        if (stripSearchMatches.length) {
          var names = vizNames();
          var idx = names.indexOf(stripSearchMatches[0]);
          if (idx !== -1) vizSetPreset(idx);
        }
        stripSearchClose();
      } else if (e.key === 'Escape') {
        stripSearchClose();
      }
    });
  }
  /* FAV: star the current preset into the favorites cue (max 20).
     FAVS: run through favorites only, in order — no mood-shifting. */
  if (stripVizFavBtn) stripVizFavBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (stripMode !== 'viz' || !stripViz) return;
    stripFavToggle();
  });
  if (stripVizFavsBtn) stripVizFavsBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (stripMode !== 'viz') return;
    if (!stripFavList.length) return;
    stripFavOnly = !stripFavOnly;
    stripFavSave();
    stripFavUpdateUI();
  });
  stripFavUpdateUI();
  /* SCALE button (left of WIDTH in the nav): cycles Narrow -> Half -> Full (fullscreen) -> Narrow. */
  function stripScaleCycle() {
    var i = stripScaleOrder.indexOf(stripScale);
    var next = stripScaleOrder[(i + 1) % stripScaleOrder.length];
    stripApplyScale(next);
  }
  if (stripScaleBtn) stripScaleBtn.addEventListener('click', stripScaleCycle);
  /* Same SCALE control in the lower bar — only visible in fullscreen,
     where the nav button is hidden, so Full can cycle on to Narrow. */
  if (stripScaleBarBtn) stripScaleBarBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    stripScaleCycle();
  });
  /* Restore the saved top player scale (default Half). Full is never
     restored on load — fullscreen needs a user gesture. */
  try {
    var savedScale = localStorage.getItem('fin-dsp-strip-scale');
    if (savedScale === 'narrow' || savedScale === 'half') stripApplyScale(savedScale);
    else stripApplyScale('half');
  } catch (e) {
    stripApplyScale('half');
  }
  window.addEventListener('resize', function () {
    if (stripMode === 'off') return;
    if (stripResizeT) clearTimeout(stripResizeT);
    stripResizeT = setTimeout(function () { stripSizeCanvas(); }, 250);
  });
  /* Show the last now-playing track on load (from the player page's
     session, or an earlier page in this tab). */
  (function stripRestoreLabel() {
    var saved = null;
    try { saved = JSON.parse(sessionStorage.getItem('fin-dsp-now-playing') || 'null'); } catch (e) {}
    if (saved && saved.title && stripTitleEl) {
      stripTitleEl.textContent = 'FIN-DSP MOD Non-Radio — ' + saved.title + (saved.playing ? '' : ' · paused');
    }
  })();

  /* Resume after a full load: if a track was playing when the page
     went away, the first tap or keypress anywhere brings it back
     (browsers will not start audio before a gesture). libopenmpt
     tracks seek back to the saved position; classic tracks restart
     — the classic engine jumps by pattern, not by second. Any
     deliberate transport press disarms this first. */
  (function armResume() {
    var saved = null;
    try { saved = JSON.parse(sessionStorage.getItem('fin-dsp-now-playing') || 'null'); } catch (e) {}
    if (!saved || !saved.playing || !saved.path) return;
    function resume() {
      document.removeEventListener('pointerdown', resume, true);
      document.removeEventListener('keydown', resume, true);
      if (isPlaying()) return;
      var tries = 0;
      (function attempt() {
        if (queue.length && qi !== -1 && queue[qi] && queue[qi].path === saved.path) {
          playIndex(qi);
          if (saved.elapsed > 2) {
            var seekTries = 0;
            (function seek() {
              if (engine === 'openmpt' && window.OpenMPT && OpenMPT.hasModule()) {
                try { OpenMPT.seek(saved.elapsed); } catch (e) {}
              } else if (++seekTries < 20) setTimeout(seek, 250);
            })();
          }
        } else if (++tries < 40) setTimeout(attempt, 250);
      })();
    }
    document.addEventListener('pointerdown', resume, true);
    document.addEventListener('keydown', resume, true);
  })();

  /* Load the library on every page, not just the player page — the strip
     Play button lives on every page and did nothing there because the
     queue was empty (loadLibrary was only called from mod-player.js).
     The fetch is small and cached; without it the strip cannot play. */
  loadLibrary();

  /* ---- public API ---- */
  window.MOD_ENGINE = {
    on: on,
    play: play,
    pause: pause,
    stop: stop,
    next: nextTrack,
    prev: prevTrack,
    seekBy: seekBy,
    playIndex: playIndex,
    loadLocal: loadLocal,
    loadLibrary: loadLibrary,
    wakeAudio: wakeAudio,
    setShuffle: function (b) { shuffle = !!b; },
    setRepeat: function (b) {
      repeat = !!b;
      if (mod) { try { mod.setrepeat(repeat); } catch (e) {} }
      if (window.OpenMPT) { try { OpenMPT.setRepeat(repeat); } catch (e) {} }
    },
    setVolume: setVolume,
    getState: getState,
    getVu: getVu,
    getModuleDetails: getModuleDetails,
    trackUrl: trackUrl,
    getQueue: function () { return queue.slice(); },
    getLibraryPaths: function () { return libraryPaths.slice(); },
    getLibraryNote: function () { return libraryNote; },
    isPlaying: isPlaying,
    getAudioNode: getAudioNode,
    getContext: getContext,
    viz: {
      loadScripts: vizLoadScripts,
      lib: vizLib,
      names: vizNames,
      getIdx: function () { return vizPresetIdx; },
      setIdx: vizSetPreset
    },
    strip: {
      setMode: stripSetMode,
      getMode: function () { return stripMode; }
    }
  };

  /* Read-only handles for verification (headless checks, not UI). */
  window.__modStrip = function () {
    return {
      mode: stripMode,
      live: stripEl ? stripEl.getAttribute('data-strip-live') : null,
      title: stripTitleEl ? stripTitleEl.textContent : '',
      audioCtx: function () { return mod ? mod.context : null; },
      analyser: function () { return stripAnalyser; }
    };
  };
  window.__modEngine = function () {
    return {
      engine: engine,
      qi: qi,
      queueLen: queue.length,
      playing: isPlaying(),
      classicState: classicState,
      openmptState: openmptState,
      libraryState: libraryState,
      hasContext: !!(mod && mod.context),
      ctxState: mod && mod.context ? mod.context.state : null
    };
  };
  window.__modRadioVolume = function () {
    return volGain ? volGain.gain.value : null;
  };
})();
