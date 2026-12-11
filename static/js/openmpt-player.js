/* FIN-DSP OpenMPT player — libopenmpt (WASM) decoder for the tracker
   formats the built-in webaudio-mod-player cannot play: .it, .stm, .669,
   .ult, .far, .mdl, .dmf, .dbm, .amf, .med, .mmd, .mtm, .okt, .mptm.
   libopenmpt.js/.wasm vendored from the Cowbell project (MIT licence);
   libopenmpt itself is BSD licensed. No CDN — the WASM loads from this
   site. Exposes a small window.OpenMPT API used by mod-player.js. */
(function () {
  var LIB_URL = '/assets/js/openmpt/libopenmpt.js';
  var libState = 'idle'; /* idle | loading | ready | failed */
  var libQueue = [];
  var ctx = null;
  var node = null;
  var modulePtr = 0;
  var leftPtr = 0;
  var rightPtr = 0;
  var maxFrames = 4096;
  var paused = false;
  var playing = false;
  var repeat = false;
  var gainNode = null;   /* real output gain — the volume slider drives this */
  var volume = 0.8;
  var sharedCtx = null;  /* the classic engine's AudioContext, when shared */
  var durationSec = 0;
  var onEndedCb = null;
  var onErrorCb = null;

  function ensureLib(cb) {
    if (libState === 'ready') { cb(true); return; }
    libQueue.push(cb);
    if (libState === 'loading') return;
    libState = 'loading';
    if (window.libopenmpt && window.libopenmpt._openmpt_module_create_from_memory) {
      libReady();
      return;
    }
    window.libopenmpt = {
      onRuntimeInitialized: function () { libReady(); }
    };
    var s = document.createElement('script');
    s.src = LIB_URL;
    s.onerror = function () {
      libState = 'failed';
      var q = libQueue; libQueue = [];
      for (var i = 0; i < q.length; i++) q[i](false);
    };
    document.head.appendChild(s);
  }

  function libReady() {
    libState = 'ready';
    var q = libQueue; libQueue = [];
    for (var i = 0; i < q.length; i++) q[i](true);
  }

  function metaValue(ptr, key) {
    var kb = libopenmpt._malloc(key.length + 1);
    writeAsciiToMemory(key, kb);
    var v = '';
    try { v = UTF8ToString(libopenmpt._openmpt_module_get_metadata(ptr, kb)); } catch (e) { v = ''; }
    libopenmpt._free(kb);
    return v;
  }

  function cleanup() {
    if (node) {
      try { node.disconnect(); } catch (e) {}
      node = null;
    }
    if (modulePtr) { try { libopenmpt._openmpt_module_destroy(modulePtr); } catch (e) {} modulePtr = 0; }
    if (leftPtr) { libopenmpt._free(leftPtr); leftPtr = 0; }
    if (rightPtr) { libopenmpt._free(rightPtr); rightPtr = 0; }
    playing = false;
    paused = false;
  }

  function getCtx() {
    /* Prefer the shared (classic) context when it is set. If we already
       created our own context but nothing is playing yet (no node),
       switch to the shared one — otherwise wakeAudio resumes the classic
       context while we sit on a separate suspended one and the track
       hangs with no audio. Once a node exists (playing) do not switch. */
    if (sharedCtx && (!ctx || (!node && ctx !== sharedCtx))) {
      ctx = sharedCtx;
    }
    if (!ctx) {
      /* Both engines on one AudioContext when the classic engine has
         already created one — that is what lets a single visualizer tap
         either engine. Falls back to a fresh context if not shared yet. */
      if (sharedCtx) ctx = sharedCtx;
      else if (typeof AudioContext !== 'undefined') ctx = new AudioContext();
      else ctx = new webkitAudioContext();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  var api = {
    /* Load a module from an ArrayBuffer. onReady(info) gets
       {title, type, duration}; onError(msg) on failure. */
    loadBuffer: function (buffer, onReady, onError) {
      ensureLib(function (ok) {
        if (!ok) { if (onError) onError('Could not load the libopenmpt engine.'); if (onErrorCb) onErrorCb('engine load failed'); return; }
        try {
          cleanup();
          var bytes = new Int8Array(buffer);
          var ptr = libopenmpt._malloc(bytes.byteLength);
          libopenmpt.HEAPU8.set(bytes, ptr);
          modulePtr = libopenmpt._openmpt_module_create_from_memory(ptr, bytes.byteLength, 0, 0, 0);
          libopenmpt._free(ptr);
          if (!modulePtr) { if (onError) onError('libopenmpt could not read this module.'); if (onErrorCb) onErrorCb('unreadable module'); return; }
          libopenmpt._openmpt_module_set_repeat_count(modulePtr, repeat ? -1 : 0);
          leftPtr = libopenmpt._malloc(4 * maxFrames);
          rightPtr = libopenmpt._malloc(4 * maxFrames);
          durationSec = libopenmpt._openmpt_module_get_duration_seconds(modulePtr);
          var info = {
            title: metaValue(modulePtr, 'title'),
            type: metaValue(modulePtr, 'type'),
            duration: durationSec
          };
          if (onReady) onReady(info);
        } catch (e) {
          if (onError) onError('libopenmpt error: ' + e);
        }
      });
    },

    play: function () {
      if (!modulePtr) return false;
      var c = getCtx();
      if (!c) return false;
      if (node) { paused = false; return true; }
      var proc = c.createScriptProcessor(2048, 0, 2);
      proc.paused = false;
      proc.onaudioprocess = function (e) {
        var outL = e.outputBuffer.getChannelData(0);
        var outR = e.outputBuffer.getChannelData(1);
        var framesToRender = outL.length;
        if (!modulePtr) {
          for (var i = 0; i < framesToRender; i++) { outL[i] = 0; outR[i] = 0; }
          return;
        }
        if (proc.paused) {
          for (var j = 0; j < framesToRender; j++) { outL[j] = 0; outR[j] = 0; }
          return;
        }
        var rendered = 0;
        var ended = false;
        while (framesToRender > 0) {
          var chunk = Math.min(framesToRender, maxFrames);
          var got = libopenmpt._openmpt_module_read_float_stereo(modulePtr, c.sampleRate, chunk, leftPtr, rightPtr);
          if (got === 0) { ended = true; break; }
          var rawL = libopenmpt.HEAPF32.subarray(leftPtr / 4, leftPtr / 4 + got);
          var rawR = libopenmpt.HEAPF32.subarray(rightPtr / 4, rightPtr / 4 + got);
          for (var k = 0; k < got; k++) { outL[rendered + k] = rawL[k]; outR[rendered + k] = rawR[k]; }
          for (var m = got; m < chunk; m++) { outL[rendered + m] = 0; outR[rendered + m] = 0; }
          framesToRender -= chunk;
          rendered += chunk;
        }
        if (ended) {
          var cb = onEndedCb;
          api.stop();
          if (cb) cb();
        }
      };
      node = proc;
      if (!gainNode) {
        gainNode = c.createGain();
        gainNode.gain.value = volume;
        gainNode.connect(c.destination);
      }
      proc.connect(gainNode);
      playing = true;
      paused = false;
      return true;
    },

    pause: function () {
      if (node) { paused = !paused; node.paused = paused; }
      return paused;
    },

    stop: function () {
      cleanup();
    },

    seek: function (seconds) {
      if (!modulePtr) return;
      if (seconds < 0) seconds = 0;
      if (durationSec && seconds > durationSec) seconds = durationSec;
      try { libopenmpt._openmpt_module_set_position_seconds(modulePtr, seconds); } catch (e) {}
    },

    position: function () {
      if (!modulePtr) return 0;
      try { return libopenmpt._openmpt_module_get_position_seconds(modulePtr); } catch (e) { return 0; }
    },

    duration: function () { return durationSec; },

    /* Metadata for the current module (details pane). Returns null
       when no module is loaded. */
    getMetadata: function () {
      if (!modulePtr) return null;
      return {
        title: metaValue(modulePtr, 'title'),
        type: metaValue(modulePtr, 'type'),
        num_channels: metaValue(modulePtr, 'num_channels'),
        num_patterns: metaValue(modulePtr, 'num_patterns'),
        num_instruments: metaValue(modulePtr, 'num_instruments'),
        num_samples: metaValue(modulePtr, 'num_samples'),
        duration: durationSec
      };
    },

    setRepeat: function (rep) {
      repeat = !!rep;
      if (modulePtr) {
        try { libopenmpt._openmpt_module_set_repeat_count(modulePtr, repeat ? -1 : 0); } catch (e) {}
      }
    },

    /* Use the classic engine's AudioContext instead of a fresh one.
       Call before the first play (mod-player.js does this in wakeAudio),
       so both engines — and the visualizer — share one audio graph. */
    useAudioContext: function (c) {
      sharedCtx = c || null;
      if (sharedCtx && sharedCtx.state === 'suspended') sharedCtx.resume();
    },

    /* Real output volume 0..1. Stored if the gain node does not exist
       yet; applied when play() first creates it. */
    setVolume: function (v) {
      volume = Math.max(0, Math.min(1, v));
      if (gainNode) gainNode.gain.value = volume;
    },

    /* Output node for the visualizer tap (butterchurn connectAudio). */
    getGainNode: function () { return gainNode; },

    isPlaying: function () { return playing && !paused; },
    isPaused: function () { return paused; },
    hasModule: function () { return !!modulePtr; },

    onEnded: function (cb) { onEndedCb = cb; },
    onError: function (cb) { onErrorCb = cb; }
  };

  window.OpenMPT = api;
})();
