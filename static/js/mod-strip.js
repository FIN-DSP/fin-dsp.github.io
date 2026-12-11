/* FIN-DSP MOD Non-Radio strip on pages without the player: shows the last
   now-playing track from sessionStorage and the saved visuals mode.
   Tap the title to open the player. On the player page itself
   mod-player.js owns the strip, so this script stays out of its way. */
(function () {
  var strip = document.getElementById('modStrip');
  if (!strip || document.getElementById('mod-player')) return;
  var titleEl = document.getElementById('modStripTitle');
  var modeEl = document.getElementById('modStripMode');
  var playBtn = document.getElementById('modStripPlay');
  var nextBtn = document.getElementById('modStripNext');
  var saved = null;
  try { saved = JSON.parse(sessionStorage.getItem('fin-dsp-now-playing') || 'null'); } catch (e) {}
  if (saved && saved.title && titleEl) {
    titleEl.textContent = 'FIN-DSP MOD Non-Radio — ' + saved.title + (saved.playing ? '' : ' · paused');
  }
  var mode = 'off';
  try { mode = localStorage.getItem('fin-dsp-strip-mode') || 'off'; } catch (e) {}
  strip.setAttribute('data-strip-mode', mode);
  if (modeEl) {
    modeEl.textContent = 'Visuals: ' + (mode === 'viz' ? 'Visualizer' : mode === 'analyzer' ? 'Analyzer' : 'Off');
  }
  if (playBtn) playBtn.style.display = 'none';
  if (nextBtn) nextBtn.style.display = 'none';
  strip.addEventListener('click', function () { window.location.href = '/mod-player.html'; });
})();
