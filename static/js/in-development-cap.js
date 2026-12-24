/* In Development list/grid + centre-column cap (Resofactor,
   Dec 24, 2026: "this page - need list/grid view like other
   pages/cap max - fix").

   Same rule as Trackers / House Collection: centre content
   NEVER goes below the longest side column (left or right,
   whichever ends lower). The entries (House Collection,
   NTH AGE, Secret Synth, X-Ray, in that order) get a
   LIST/GRID toggle like the other pages, and are paged:
   items are revealed one by one and the page stops BEFORE
   the item that would push the centre column past that
   bottom, measured live. The pager itself counts against
   the cap. The cap applies in both list and grid modes.
   Stacked (mobile) layout has no side-by-side bottom, so
   a plain 2-per-page pager applies (entries are large).
   Nothing is removed — hidden items are on another page. */
(function () {
  var center = document.querySelector('.col-center');
  if (!center) return;
  var items = Array.prototype.slice.call(
    center.querySelectorAll('section.module.indev-item'));
  if (!items.length) return;

  var style = document.createElement('style');
  style.textContent =
    '.indev-viewbar{display:flex;gap:6px;align-items:center;margin:0 0 10px}' +
    '.indev-viewbar .indev-vlabel{font-family:Rajdhani,sans-serif;font-weight:700;' +
    'font-size:12px;letter-spacing:2px;text-transform:uppercase;color:var(--muted)}' +
    '.indev-viewbar button{font-family:Rajdhani,sans-serif;font-weight:700;font-size:12px;' +
    'letter-spacing:1px;padding:3px 12px;cursor:pointer;background:var(--surface);' +
    'color:var(--heading);border:1px solid var(--border-soft)}' +
    '.indev-viewbar button[aria-pressed="true"]{background:var(--blue-wash);' +
    'border-color:var(--line)}' +
    '.indev-list.indev-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;' +
    'align-items:start}' +
    '.indev-list.indev-grid>.indev-item{margin:0;min-width:0}' +
    '@media (max-width:640px){.indev-list.indev-grid{grid-template-columns:1fr}}' +
    '.indev-pager{display:flex;gap:10px;align-items:center;justify-content:center;' +
    'margin:12px 0 4px;font-family:Rajdhani,sans-serif;font-weight:700;' +
    'font-size:13px;letter-spacing:1px;color:var(--muted)}' +
    '.indev-pager button{font-family:inherit;font-weight:700;font-size:13px;' +
    'letter-spacing:1px;padding:4px 14px;cursor:pointer;background:var(--surface);' +
    'color:var(--heading);border:1px solid var(--border-soft)}' +
    '.indev-pager button:disabled{opacity:.4;cursor:default}';
  document.head.appendChild(style);

  /* Wrap the entries so GRID can lay them out in 2 columns;
     LIST keeps the normal stacked modules. Order unchanged. */
  var list = document.createElement('div');
  list.className = 'indev-list';
  items[0].parentNode.insertBefore(list, items[0]);
  items.forEach(function (el) { list.appendChild(el); });

  /* LIST / GRID toggle above the entries. */
  var viewbar = document.createElement('div');
  viewbar.className = 'indev-viewbar';
  viewbar.innerHTML = '<span class="indev-vlabel">View</span>' +
    '<button type="button" data-view="list">LIST</button>' +
    '<button type="button" data-view="grid">GRID</button>';
  list.parentNode.insertBefore(viewbar, list);
  var viewBtns = viewbar.querySelectorAll('button');
  function setView(v) {
    list.classList.toggle('indev-grid', v === 'grid');
    Array.prototype.forEach.call(viewBtns, function (b) {
      b.setAttribute('aria-pressed',
        b.getAttribute('data-view') === v ? 'true' : 'false');
    });
    try { localStorage.setItem('findsp-indev-view', v); } catch (e) {}
  }
  var savedView = 'list';
  try {
    if (localStorage.getItem('findsp-indev-view') === 'grid') {
      savedView = 'grid';
    }
  } catch (e) {}
  setView(savedView);

  /* Pager at the end of the centre column. */
  var pager = document.createElement('div');
  pager.className = 'indev-pager';
  pager.innerHTML = '<button type="button" class="indev-prev">' +
    '&lsaquo; Prev</button><span class="indev-page"></span>' +
    '<button type="button" class="indev-next">Next &rsaquo;</button>';
  center.appendChild(pager);
  var prevBtn = pager.querySelector('.indev-prev');
  var nextBtn = pager.querySelector('.indev-next');
  var pageEl = pager.querySelector('.indev-page');

  var MOBILE_PAGE = 2;
  var start = 0;
  var history = [];
  var onPage = 0;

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
  function pastCap(cap) {
    return center.getBoundingClientRect().bottom > cap + 1;
  }

  function render() {
    if (start >= items.length) {
      start = history.length ? history[history.length - 1] : 0;
    }
    if (start < 0) start = 0;
    items.forEach(function (el) { el.style.display = 'none'; });
    var cap = capBottom();
    var count = 0;
    if (cap === null) {
      count = Math.min(MOBILE_PAGE, items.length - start);
      for (var i = 0; i < count; i++) items[start + i].style.display = '';
    } else {
      while (start + count < items.length) {
        items[start + count].style.display = '';
        count++;
        if (pastCap(cap)) {
          if (count > 1) {
            items[start + count - 1].style.display = 'none';
            count--;
          }
          break;
        }
      }
    }
    onPage = count;
    prevBtn.disabled = !history.length;
    nextBtn.disabled = start + count >= items.length;
    pageEl.textContent = 'Page ' + (history.length + 1) +
      ' · projects ' + (start + 1) + '–' + (start + count) +
      ' of ' + items.length;
    pager.style.display =
      (!history.length && start + count >= items.length) ? 'none' : '';
  }
  function scrollToList() {
    if (viewbar.scrollIntoView) {
      viewbar.scrollIntoView({ block: 'start' });
    }
  }
  prevBtn.addEventListener('click', function () {
    if (!history.length) return;
    start = history.pop();
    render();
    scrollToList();
  });
  nextBtn.addEventListener('click', function () {
    if (start + onPage >= items.length) return;
    history.push(start);
    start += onPage;
    render();
    scrollToList();
  });
  Array.prototype.forEach.call(viewBtns, function (b) {
    b.addEventListener('click', function () {
      setView(b.getAttribute('data-view'));
      render();
    });
  });

  var timer = null;
  function schedule() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { render(); }, 200);
  }
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  setTimeout(function () { render(); }, 1200);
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
  /* Hero images landing change centre height. */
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
