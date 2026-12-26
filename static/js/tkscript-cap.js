/* TkScript centre-column cap (Resofactor, Dec 26, 2026:
   "fix content wrapper - do not pass columns").

   The article wrapper never runs past the bottom of the longest
   side column (left or right, whichever ends lower). The wrapper
   height is measured live against the beside columns and the
   article scrolls inside it; nothing is removed or hidden.
   Stacked (mobile) layout has no beside column, so the wrapper
   opens to its natural height there. */
(function () {
  var wrap = document.querySelector('.tk-content-wrap');
  var center = document.querySelector('.col-center');
  if (!wrap || !center) return;

  function capBottom() {
    var c = center.getBoundingClientRect();
    var cap = null;
    ['.col-left', '.col-right'].forEach(function (sel) {
      var col = document.querySelector(sel);
      if (!col) return;
      var r = col.getBoundingClientRect();
      var beside = r.right <= c.left + 10 || r.left >= c.right - 10;
      if (beside && (cap === null || r.bottom > cap)) cap = r.bottom;
    });
    return cap;
  }

  function fit() {
    var cap = capBottom();
    if (cap === null) {
      wrap.style.maxHeight = '';
      wrap.classList.remove('tk-capped');
      return;
    }
    var top = wrap.getBoundingClientRect().top;
    var h = Math.floor(cap - top);
    if (h < 200) h = 200;
    wrap.style.maxHeight = h + 'px';
    wrap.classList.add('tk-capped');
  }

  var timer = null;
  function schedule() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(fit, 150);
  }
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  setTimeout(fit, 600);
  setTimeout(fit, 1500);
  var mo = null;
  if (window.MutationObserver) {
    mo = new MutationObserver(schedule);
    mo.observe(document.documentElement,
      { attributes: true, attributeFilter: ['data-theme', 'data-width'] });
  }
  var ro = null;
  if (window.ResizeObserver) {
    ro = new ResizeObserver(schedule);
    ['.col-left', '.col-right'].forEach(function (sel) {
      var col = document.querySelector(sel);
      if (col) ro.observe(col);
    });
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(schedule);
  }
  Array.prototype.forEach.call(wrap.querySelectorAll('img'),
    function (img) {
      if (!img.complete) img.addEventListener('load', schedule);
    });
  if (window.__findspTeardowns) window.__findspTeardowns.push(function () {
    window.removeEventListener('resize', schedule);
    window.removeEventListener('load', schedule);
    if (timer) { clearTimeout(timer); timer = null; }
    if (mo) mo.disconnect();
    if (ro) ro.disconnect();
  });

  fit();
})();
