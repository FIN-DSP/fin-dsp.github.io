/* Trackers centre-column cap (Resofactor, Dec 24, 2026:
   "trackers - also do not go/content below left/right menu
   modules - fix list/grid limit").

   Same rule as House Collection: centre content NEVER goes
   below the longest side column (left or right, whichever
   ends lower). Tracker entries (and the modules under the
   list) are paged: items are revealed one by one and the
   page stops BEFORE the item that would push the centre
   column past that bottom, measured live. The pager itself
   counts against the cap. LIST/GRID toggle for the tracker
   list; the cap applies in both modes. Opening an entry
   re-fits the page around it. Stacked (mobile) layout has
   no side-by-side bottom, so a plain 8-per-page pager
   applies. Nothing is removed — hidden items are simply
   on another page. */
(function () {
  var acc = document.querySelector('.trk-acc');
  var center = document.querySelector('.col-center');
  if (!acc || !center) return;

  var style = document.createElement('style');
  style.textContent =
    '.trk-viewbar{display:flex;gap:6px;align-items:center;margin:0 0 10px}' +
    '.trk-viewbar .trk-vlabel{font-family:Rajdhani,sans-serif;font-weight:700;' +
    'font-size:12px;letter-spacing:2px;text-transform:uppercase;color:var(--muted)}' +
    '.trk-viewbar button{font-family:Rajdhani,sans-serif;font-weight:700;font-size:12px;' +
    'letter-spacing:1px;padding:3px 12px;cursor:pointer;background:var(--surface);' +
    'color:var(--heading);border:1px solid var(--border-soft)}' +
    '.trk-viewbar button[aria-pressed="true"]{background:var(--blue-wash);' +
    'border-color:var(--line)}' +
    '.trk-acc.trk-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;' +
    'align-items:start}' +
    '.trk-acc.trk-grid>p,.trk-acc.trk-grid>.trk-group{grid-column:1/-1}' +
    '.trk-acc.trk-grid>.trk{margin:0;min-width:0}' +
    '@media (max-width:640px){.trk-acc.trk-grid{grid-template-columns:1fr}}' +
    '.trk-pager{display:flex;gap:10px;align-items:center;justify-content:center;' +
    'margin:12px 0 4px;font-family:Rajdhani,sans-serif;font-weight:700;' +
    'font-size:13px;letter-spacing:1px;color:var(--muted)}' +
    '.trk-pager button{font-family:inherit;font-weight:700;font-size:13px;' +
    'letter-spacing:1px;padding:4px 14px;cursor:pointer;background:var(--surface);' +
    'color:var(--heading);border:1px solid var(--border-soft)}' +
    '.trk-pager button:disabled{opacity:.4;cursor:default}';
  document.head.appendChild(style);

  /* Items in page order: group headers + tracker entries in
     the accordion, then the centre modules under the list. */
  var items = [];
  Array.prototype.forEach.call(acc.children, function (el) {
    if (el.classList.contains('trk') ||
        el.classList.contains('trk-group')) items.push(el);
  });
  var accModule = acc.closest ? acc.closest('.module') : null;
  Array.prototype.forEach.call(
    center.querySelectorAll('section.module'), function (el) {
      if (el !== accModule &&
          !(accModule && accModule.contains(el)) &&
          accModule &&
          (accModule.compareDocumentPosition(el) &
           Node.DOCUMENT_POSITION_FOLLOWING)) items.push(el);
    });
  if (!items.length) return;
  var entryCount = items.filter(function (el) {
    return el.classList.contains('trk');
  }).length;

  /* LIST / GRID toggle above the list. */
  var viewbar = document.createElement('div');
  viewbar.className = 'trk-viewbar';
  viewbar.innerHTML = '<span class="trk-vlabel">View</span>' +
    '<button type="button" data-view="list">LIST</button>' +
    '<button type="button" data-view="grid">GRID</button>';
  acc.parentNode.insertBefore(viewbar, acc);
  var viewBtns = viewbar.querySelectorAll('button');
  function setView(v) {
    acc.classList.toggle('trk-grid', v === 'grid');
    Array.prototype.forEach.call(viewBtns, function (b) {
      b.setAttribute('aria-pressed',
        b.getAttribute('data-view') === v ? 'true' : 'false');
    });
    try { localStorage.setItem('findsp-trackers-view', v); } catch (e) {}
  }
  var savedView = 'list';
  try {
    if (localStorage.getItem('findsp-trackers-view') === 'grid') {
      savedView = 'grid';
    }
  } catch (e) {}
  setView(savedView);

  /* Pager at the end of the centre column. */
  var pager = document.createElement('div');
  pager.className = 'trk-pager';
  pager.innerHTML = '<button type="button" class="trk-prev">' +
    '&lsaquo; Prev</button><span class="trk-page"></span>' +
    '<button type="button" class="trk-next">Next &rsaquo;</button>';
  center.appendChild(pager);
  var prevBtn = pager.querySelector('.trk-prev');
  var nextBtn = pager.querySelector('.trk-next');
  var pageEl = pager.querySelector('.trk-page');

  var MOBILE_PAGE = 8;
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
  function isGroup(el) { return el.classList.contains('trk-group'); }

  function render(keepThrough) {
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
        if (pastCap(cap) && start + count - 1 > (keepThrough || -1)) {
          if (count > 1) {
            items[start + count - 1].style.display = 'none';
            count--;
          }
          break;
        }
      }
      /* A group header never sits alone at the page bottom. */
      while (count > 1 && isGroup(items[start + count - 1]) &&
             start + count < items.length) {
        items[start + count - 1].style.display = 'none';
        count--;
      }
    }
    onPage = count;
    var shownEntries = 0, firstEntry = 0;
    items.forEach(function (el, idx) {
      if (!el.classList.contains('trk')) return;
      if (idx < start) firstEntry++;
      else if (idx < start + count) shownEntries++;
    });
    prevBtn.disabled = !history.length;
    nextBtn.disabled = start + count >= items.length;
    pageEl.textContent = 'Page ' + (history.length + 1) +
      (shownEntries
        ? ' · trackers ' + (firstEntry + 1) + '–' +
          (firstEntry + shownEntries) + ' of ' + entryCount
        : ' · more');
    pager.style.display =
      (!history.length && start + count >= items.length) ? 'none' : '';
  }
  function scrollToList() {
    if (accModule && accModule.scrollIntoView) {
      accModule.scrollIntoView({ block: 'start' });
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
  /* Opening/closing an entry changes centre height — re-fit,
     keeping the opened entry on the page. */
  items.forEach(function (el, idx) {
    if (el.tagName === 'DETAILS') {
      el.addEventListener('toggle', function () {
        render(el.open ? idx : -1);
      });
    }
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
  /* Hero / logo images landing change centre height. */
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
