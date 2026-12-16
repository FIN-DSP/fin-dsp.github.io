/* Latest Projects (homepage) — reads projects.json at runtime, renders the
   newest as compact news items, Space Systems style: date line, title,
   one short line of description. Pagination with a name search, and the
   page size is not fixed: it fills the vertical space below the list,
   so the projects fill the site and the count scales dynamically
   with the viewport. */
(function () {
  var PAGE = 10;
  var PAGE_MIN = 4, PAGE_MAX = 60;
  var listEl = document.getElementById('homeProjectList');
  if (!listEl) return;
  var prevBtn = document.getElementById('homeProjPrev');
  var nextBtn = document.getElementById('homeProjNext');
  var pageEl = document.getElementById('homeProjPage');
  var searchEl = document.getElementById('homeProjSearch');
  var listViewBtn = document.getElementById('homeProjListView');
  var gridViewBtn = document.getElementById('homeProjGridView');
  var all = [];
  var page = 1;

  /* List / Grid view — grid shows the projects two across as cards. */
  function setView(grid) {
    if (listEl) listEl.classList.toggle('grid-view', grid);
    if (listViewBtn) listViewBtn.classList.toggle('is-active', !grid);
    if (gridViewBtn) gridViewBtn.classList.toggle('is-active', grid);
    scheduleFit();
  }
  /* Auto page size — the list fills the gap in the center column.
     The bottom of the RIGHT column is the stop point: the list
     grows until the center column reaches it, and never pushes
     below it. Measure the tallest rendered item, work out how
     many whole rows fit in the gap (rounded DOWN, so it never
     overshoots), and grow PAGE by that many rows (clamped).
     Recomputed on resize and on view change. It only ever
     grows — it never shrinks the list back down. */
  function colH(cls) {
    var el = document.querySelector('.col-' + cls);
    return el ? el.offsetHeight : 0;
  }
  function itemsPerRow() {
    var kids = listEl.children;
    if (!kids || kids.length < 2) return 1;
    return kids[0].offsetTop === kids[1].offsetTop ? 2 : 1;
  }
  function maxItemH() {
    var kids = listEl.children;
    var m = 0;
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].offsetHeight > m) m = kids[i].offsetHeight;
    }
    return m;
  }
  /* Row pitch: the vertical space one row actually occupies,
     margins and grid gaps included — measured from the tops of
     two items in successive rows, so the fill math never
     under-counts and pushes the list past the stop point. */
  function rowPitch() {
    var kids = listEl.children;
    if (!kids || !kids.length) return 0;
    var top0 = kids[0].offsetTop;
    for (var i = 1; i < kids.length; i++) {
      if (kids[i].offsetTop > top0) return kids[i].offsetTop - top0;
    }
    return maxItemH();
  }
  function computePageSize() {
    var kids = listEl.children;
    if (!kids || !kids.length) return PAGE;
    var h = rowPitch();
    if (!h) return PAGE;
    var perRow = itemsPerRow();
    var stopH = colH('right');
    var deficit = stopH - colH('center');
    if (deficit <= 0) return PAGE;
    var rows = Math.floor(deficit / h);
    if (rows <= 0) return PAGE;
    var size = PAGE + rows * perRow;
    if (size < PAGE_MIN) size = PAGE_MIN;
    if (size > PAGE_MAX) size = PAGE_MAX;
    return size;
  }
  var fitTimer = null;
  function fitAndRender() {
    for (var i = 0; i < 3; i++) {
      var size = computePageSize();
      if (size === PAGE) break;
      PAGE = size;
      render();
    }
  }
  function scheduleFit() {
    if (fitTimer) clearTimeout(fitTimer);
    fitTimer = setTimeout(fitAndRender, 200);
  }
  window.addEventListener('resize', scheduleFit);
  /* pjax teardown: drop the window resize listener and any pending
     fit, so a swap away does not re-render a detached project list. */
  if (window.__findspTeardowns) window.__findspTeardowns.push(function () {
    window.removeEventListener('resize', scheduleFit);
    if (fitTimer) { clearTimeout(fitTimer); fitTimer = null; }
  });
  if (listViewBtn) listViewBtn.addEventListener('click', function () { setView(false); });
  if (gridViewBtn) gridViewBtn.addEventListener('click', function () { setView(true); });
  setView(true);

  function field(a, names) {
    for (var i = 0; i < names.length; i++) {
      if (a[names[i]]) return a[names[i]];
    }
    return '';
  }
  function oneLine(s, max) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    if (s.length > max) s = s.slice(0, max).replace(/\s+\S*$/, '') + '…';
    return s;
  }
  function filtered() {
    var items = all;
    var q = searchEl ? (searchEl.value || '').toLowerCase().trim() : '';
    if (q) {
      items = items.filter(function (a) {
        return String(field(a, ['name', 'title'])).toLowerCase().indexOf(q) > -1;
      });
    }
    return items;
  }
  function render() {
    var items = filtered();
    var pages = Math.max(1, Math.ceil(items.length / PAGE));
    if (page > pages) page = pages;
    if (page < 1) page = 1;
    var start = (page - 1) * PAGE;
    var slice = items.slice(start, start + PAGE);
    listEl.innerHTML = '';
    if (!items.length) {
      var p = document.createElement('p');
      p.className = 'art-note';
      p.textContent = all.length ? 'No projects match that search.' : 'No projects yet — check back soon.';
      listEl.appendChild(p);
    }
    slice.forEach(function (a) {
      var url = field(a, ['url', 'link']);
      /* Inside our wrapper: cards open the project on Discovery. */
      var full = field(a, ['repo', 'full_name', 'source']) ||
        (window.FIN_DSP_PROJECT
          ? window.FIN_DSP_PROJECT.fullFromUrl(url) : '');
      var href = full && window.FIN_DSP_PROJECT
        ? window.FIN_DSP_PROJECT.detailUrl(full) : url;
      var item = document.createElement('article');
      item.className = 'news-item';
      var cat = field(a, ['category']);
      var date = field(a, ['date', 'published', 'pubDate', 'updated']);
      var dateTxt = '';
      if (date) {
        var d = new Date(date);
        dateTxt = isNaN(d.getTime()) ? String(date) : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
      }
      var dateline = [dateTxt, cat].filter(Boolean).join(' · ');
      if (dateline) {
        var dl = document.createElement('div');
        dl.className = 'date';
        dl.textContent = dateline;
        item.appendChild(dl);
      }
      /* Showcase image — same as Discovery: the project's stored image
         (social preview / README hero / logo), linked to the project.
         Text-only when the project carries no image. */
      var img = field(a, ['image']);
      if (img && href) {
        var ilink = document.createElement('a');
        ilink.className = 'a-thumb';
        ilink.href = href;
        var iimg = document.createElement('img');
        iimg.src = img; iimg.alt = field(a, ['name', 'title']) || '';
        iimg.loading = 'lazy';
        var icred = field(a, ['image_credit']);
        if (icred) iimg.title = 'Screenshot: ' + icred;
        iimg.onerror = function(){ ilink.style.display = 'none'; };
        ilink.appendChild(iimg);
        item.appendChild(ilink);
      }
      var h = document.createElement('h3');
      var name = field(a, ['name', 'title']) || url || 'Project';
      if (href) {
        var link = document.createElement('a');
        link.href = href;
        link.textContent = name;
        h.appendChild(link);
      } else {
        h.textContent = name;
      }
      item.appendChild(h);
      var ex = oneLine(field(a, ['description', 'excerpt', 'summary']), 180);
      if (ex) {
        var para = document.createElement('p');
        para.textContent = ex;
        item.appendChild(para);
      }
      listEl.appendChild(item);
    });
    if (prevBtn && nextBtn && pageEl) {
      var showPager = items.length > PAGE;
      prevBtn.style.display = showPager ? '' : 'none';
      nextBtn.style.display = showPager ? '' : 'none';
      pageEl.style.display = showPager ? '' : 'none';
      prevBtn.disabled = page <= 1;
      nextBtn.disabled = page >= pages;
      pageEl.textContent = 'Page ' + page + ' of ' + pages;
    }
  }
  function goToPage(n) {
    page = n;
    render();
    var mod = document.getElementById('latest');
    if (mod && mod.scrollIntoView) mod.scrollIntoView({ block: 'start' });
  }
  if (prevBtn) prevBtn.addEventListener('click', function () { if (page > 1) goToPage(page - 1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { goToPage(page + 1); });
  if (searchEl) searchEl.addEventListener('input', function () { page = 1; render(); });

  fetch('projects.json')
    .then(function (r) { if (!r.ok) throw new Error('projects'); return r.json(); })
    .then(function (data) {
      var arr = Array.isArray(data) ? data : (data.projects || data.items || []);
      /* Infra repos are not projects — never listed. */
      arr = arr.filter(function (p) {
        var n = (p.name || (p.repo || '').split('/').pop() || '');
        return !/^fin-dsp-(attachments|discussions)-/.test(n) &&
          n !== 'fin-dsp-comments' && n !== '.github';
      });
            all = arr.slice().sort(function (a, b) {
        var da = new Date(field(a, ['date', 'published', 'pubDate', 'updated']) || 0).getTime() || 0;
        var db = new Date(field(b, ['date', 'published', 'pubDate', 'updated']) || 0).getTime() || 0;
        return db - da;
      });
      page = 1;
      render();
      if (window.requestAnimationFrame) {
        window.requestAnimationFrame(function () { fitAndRender(); });
      } else {
        fitAndRender();
      }
    })
    .catch(function () {
      listEl.innerHTML = '';
      var p = document.createElement('p');
      p.className = 'art-note';
      p.textContent = 'The latest projects are loading — please refresh in a moment.';
      listEl.appendChild(p);
    });
})();
