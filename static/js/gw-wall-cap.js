/* Graphics Wall centre-column cap + pagination (Resofactor,
   Dec 30, 2026: cap and paginate both Fifty and Seventy-Five
   blend-mode walls).

   Same rule as Trackers / House Collection: centre content
   NEVER goes below the longest side column (left or right,
   whichever navigation column ends lower). Wall items are
   paged: items are revealed one by one and the page stops
   BEFORE the item that would push the centre column past
   that bottom, measured live, pager included. Grid and list
   views page together (same slice in both), and the catalog
   list below the wall pages with the same slice so the
   centre column can actually stay inside the cap. Stacked
   (mobile) layout has no side-by-side bottom, so a plain
   10-per-page pager applies. Nothing is removed — hidden
   items are simply on another page. */
(function () {
  var wall = document.getElementById('gwWall');
  var center = document.querySelector('.col-center');
  if (!wall || !center) return;
  var cards = Array.prototype.slice.call(
    wall.querySelectorAll('.gw-grid .gw-card'));
  var rows = Array.prototype.slice.call(
    wall.querySelectorAll('.gw-list .gw-row'));
  var catalog = Array.prototype.slice.call(
    wall.querySelectorAll('.gw-catalog li'));
  var total = cards.length;
  if (!total) return;

  var style = document.createElement('style');
  style.textContent =
    '.gw-pager{display:flex;gap:10px;align-items:center;' +
    'justify-content:center;flex-wrap:wrap;margin:14px 0 4px;' +
    'font-family:Orbitron,sans-serif;font-weight:700;' +
    'font-size:13px;letter-spacing:.05em;color:var(--muted)}' +
    '.gw-pager button{font-family:inherit;font-weight:700;' +
    'font-size:13px;letter-spacing:.05em;padding:8px 16px;' +
    'min-height:44px;cursor:pointer;background:var(--surface);' +
    'color:var(--text);border:1px solid var(--border-soft)}' +
    '.gw-pager button:disabled{opacity:.4;cursor:default}';
  document.head.appendChild(style);

  /* Pager directly under the wall (after grid/list), so its
     height counts against the cap. */
  var pager = document.createElement('nav');
  pager.className = 'gw-pager';
  pager.setAttribute('aria-label', 'Graphics wall pages');
  pager.innerHTML = '<button type="button" class="gw-prev">' +
    '&lsaquo; Prev</button><span class="gw-page" ' +
    'aria-live="polite"></span>' +
    '<button type="button" class="gw-next">Next &rsaquo;</button>';
  var listEl = wall.querySelector('.gw-list');
  if (listEl && listEl.parentNode) {
    listEl.parentNode.insertBefore(pager, listEl.nextSibling);
  } else {
    wall.appendChild(pager);
  }
  var prevBtn = pager.querySelector('.gw-prev');
  var nextBtn = pager.querySelector('.gw-next');
  var pageEl = pager.querySelector('.gw-page');

  var MOBILE_PAGE = 10;
  var start = 0;
  var history = [];
  var onPage = 0;

  function showSlice(s, n) {
    for (var i = 0; i < total; i++) {
      var show = i >= s && i < s + n;
      cards[i].style.display = show ? '' : 'none';
      if (rows[i]) rows[i].style.display = show ? '' : 'none';
      if (catalog[i]) catalog[i].style.display = show ? '' : 'none';
    }
  }

  /* Bottom of the longest side column sitting beside the
     centre column; null when stacked (mobile). */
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

  function render() {
    if (start >= total) {
      start = history.length ? history[history.length - 1] : 0;
    }
    if (start < 0) start = 0;
    var cap = capBottom();
    var count = 0;
    if (cap === null) {
      count = Math.min(MOBILE_PAGE, total - start);
      showSlice(start, count);
    } else {
      showSlice(start, 0);
      while (start + count < total) {
        count++;
        showSlice(start, count);
        if (center.getBoundingClientRect().bottom > cap + 1) {
          if (count > 1) {
            count--;
            showSlice(start, count);
          }
          break;
        }
      }
    }
    onPage = count;
    prevBtn.disabled = !history.length;
    nextBtn.disabled = start + count >= total;
    pageEl.textContent = 'Page ' + (history.length + 1) +
      ' · modes ' + (start + 1) + '–' + (start + count) +
      ' of ' + total;
    pager.style.display =
      (!history.length && start + count >= total) ? 'none' : '';
  }

  function scrollToWall() {
    var h = wall.querySelector('h3');
    var target = h || wall;
    if (target.scrollIntoView) {
      target.scrollIntoView({ block: 'start' });
    }
  }
  prevBtn.addEventListener('click', function () {
    if (!history.length) return;
    start = history.pop();
    render();
    scrollToWall();
  });
  nextBtn.addEventListener('click', function () {
    if (start + onPage >= total) return;
    history.push(start);
    start += onPage;
    render();
    scrollToWall();
  });

  /* Grid/list toggle changes item heights — re-fit the page. */
  ['gwGridBtn', 'gwListBtn'].forEach(function (id) {
    var b = document.getElementById(id);
    if (b) b.addEventListener('click', function () {
      setTimeout(render, 0);
    });
  });

  /* Re-fit when anything that changes column heights lands:
     resize, late images/fonts, theme/width switches, sidebar
     resize (radio list, featured card filling in). */
  var timer = null;
  function schedule() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(render, 200);
  }
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  setTimeout(render, 1200);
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
  Array.prototype.forEach.call(center.querySelectorAll('img'),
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

  render();
})();
