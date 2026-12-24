/* Latest Projects — reads projects.json at runtime, renders cards newest
   first, one page at a time, with a name search over the loaded cards.
   Discovery spans down to the end of the LONGEST side column
   (left or right, whichever ends lower) and the centre column
   must NEVER run past that bottom (Resofactor, Dec 17 + 24, 2026):
   each page is filled row by row until the next row would push
   the centre column below that bottom, measured live. Previous/Next
   walk the pages — the old "Show more" only ever grew the page
   further past the right column. Below the three-column
   breakpoint the columns stack, so a plain 12-per-page pager
   applies instead.
   Cards open the project inside FIN-DSP (project-view.js, shared
   with the wall): on Discovery the detail swaps in over the list
   (?project=owner/name, Back restores list, filters and scroll);
   from the homepage the card links to that Discovery deep link.
   Nothing kicks the reader to github.com. */
(function () {
  var MOBILE_PAGE = 12;
  var listEl = document.getElementById('projectList');
  var prevBtn = document.getElementById('projPrev');
  var nextBtn = document.getElementById('projNext');
  var pageEl = document.getElementById('projPage');
  var searchEl = document.getElementById('projSearch');
  var countEl = document.getElementById('statusProjectCount');
  var catMenu = document.getElementById('catMenu');
  var tagCloud = document.getElementById('tagCloud');
  var catLine = document.getElementById('projCatLine');
  var all = [];
  var startIdx = 0;
  var history = [];
  var onPage = 0;
  function resetPage() { startIdx = 0; history = []; }
  /* Active category filter ('' = all categories). Each project carries
     a `category`, so a category returns exactly its own projects. */
  var activeCategory = '';
  var activeOrigin = '';
  var listViewBtn = document.getElementById('projListView');
  var gridViewBtn = document.getElementById('projGridView');

  /* List / Grid view — the same toggle as the homepage: grid shows the
     project cards two across. Defaults to Grid, like the homepage. */
  function setView(grid) {
    if (listEl) listEl.classList.toggle('grid-view', grid);
    if (listViewBtn) listViewBtn.classList.toggle('is-active', !grid);
    if (gridViewBtn) gridViewBtn.classList.toggle('is-active', grid);
    if (all.length) render();
  }
  if (listViewBtn) listViewBtn.addEventListener('click', function () { setView(false); });
  if (gridViewBtn) gridViewBtn.addEventListener('click', function () { setView(true); });
  setView(true);

  function field(a, names) {
    for (var i = 0; i < names.length; i++) {
      if (a[names[i]]) return a[names[i]];
    }
    return '';
  }
  function filtered() {
    var items = all;
    if (activeCategory) {
      items = items.filter(function (a) {
        return field(a, ['category']) === activeCategory;
      });
    }
    if (activeOrigin) {
      items = items.filter(function (a) {
        return field(a, ['origin']) === activeOrigin;
      });
    }
    var q = (searchEl.value || '').toLowerCase().trim();
    if (q) {
      items = items.filter(function (a) {
        return String(field(a, ['name', 'title'])).toLowerCase().indexOf(q) > -1;
      });
    }
    return items;
  }
  /* Bottom of the longest side column sitting beside the centre
     column (left or right, whichever ends lower); null when the
     layout is stacked (mobile). At <=1080px the right column
     stacks full-width below, so only the left column counts;
     at <=720px both stack and there is no cap. */
  function capBottom() {
    var center = document.querySelector('.col-center');
    if (!center) return null;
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
    var center = document.querySelector('.col-center');
    if (!center || cap === null) return false;
    return center.getBoundingClientRect().bottom > cap + 1;
  }
  function render() {
    var items = filtered();
    if (startIdx >= items.length && items.length) {
      startIdx = history.length ? history[history.length - 1] : 0;
    }
    if (startIdx < 0) startIdx = 0;
    listEl.innerHTML = '';
    if (catLine) {
      var scope = activeOrigin ? ' (' + activeOrigin + ' only)' : '';
      catLine.textContent = activeCategory
        ? 'Showing ' + activeCategory + ' — ' + items.length + ' project' + (items.length === 1 ? '' : 's') + scope
        : 'Showing all categories — ' + items.length + ' projects' + scope;
    }
    if (!items.length) {
      var p = document.createElement('p');
      p.className = 'art-note';
      p.textContent = all.length
        ? (activeCategory ? 'No projects in ' + activeCategory + ' yet — check back soon.' : 'No projects match that search.')
        : 'No projects yet — check back soon.';
      listEl.appendChild(p);
      onPage = 0;
      updatePager(items.length);
      return;
    }
    function buildCard(a) {
      var url = field(a, ['url', 'link']);
      var full = field(a, ['repo', 'full_name', 'source']) ||
        (window.FIN_DSP_PROJECT
          ? window.FIN_DSP_PROJECT.fullFromUrl(url) : '');
      var href = full && window.FIN_DSP_PROJECT
        ? window.FIN_DSP_PROJECT.detailUrl(full) : url;
      var card = document.createElement('article');
      card.className = 'article-card';
      var meta = document.createElement('div');
      meta.className = 'a-meta';
      var src = field(a, ['source', 'repo']);
      var cat = field(a, ['category']);
      var origin = field(a, ['origin']);
      var date = field(a, ['date', 'published', 'pubDate', 'updated']);
      var dateTxt = '';
      if (date) {
        var d = new Date(date);
        dateTxt = isNaN(d.getTime()) ? String(date) : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
      }
      if (origin) {
        var badge = document.createElement('span');
        badge.className = 'proj-badge' + (origin === 'FIN-DSP' ? ' own' : '');
        badge.textContent = origin;
        meta.appendChild(badge);
        meta.appendChild(document.createTextNode('  '));
      }
      var metaTxt = document.createElement('span');
      if (cat) metaTxt.appendChild(document.createTextNode(cat + ' · '));
      if (src && href) {
        var srcLink = document.createElement('a');
        srcLink.href = href;
        if (full) srcLink.setAttribute('data-project', full);
        srcLink.textContent = src;
        metaTxt.appendChild(srcLink);
      } else if (src) {
        metaTxt.appendChild(document.createTextNode(src));
      }
      if (dateTxt) {
        metaTxt.appendChild(document.createTextNode(
          (cat || src ? ' · ' : '') + dateTxt));
      }
      meta.appendChild(metaTxt);
      card.appendChild(meta);
      /* Showcase image — only when the project carries one (its own
         screenshot, credited). Text-only otherwise. */
      var img = field(a, ['image']);
      if (img && href) {
        var ilink = document.createElement('a');
        ilink.className = 'a-thumb';
        ilink.href = href;
        if (full) ilink.setAttribute('data-project', full);
        var iimg = document.createElement('img');
        iimg.src = img; iimg.alt = field(a, ['name', 'title']) || '';
        iimg.loading = 'lazy';
        var icred = field(a, ['image_credit']);
        if (icred) iimg.title = 'Screenshot: ' + icred;
        /* A late-loading thumb grows the card after the page was
           fitted — re-fit (capped) so the centre still ends at,
           never past, the longest side column's bottom. */
        iimg.onload = function(){ scheduleImageFit(); };
        iimg.onerror = function(){
          ilink.style.display = 'none';
          /* A hidden thumb shrinks the card after the page was
             fitted — re-fit so the page still fills to the longest
             side column's bottom (capped, see scheduleImageFit). */
          scheduleImageFit();
        };
        ilink.appendChild(iimg);
        card.appendChild(ilink);
      }
      var h = document.createElement('h3');
      if (href) {
        var link = document.createElement('a');
        link.href = href;
        if (full) link.setAttribute('data-project', full);
        link.textContent = field(a, ['name', 'title']) || url;
        h.appendChild(link);
      } else {
        h.textContent = field(a, ['name', 'title']);
      }
      card.appendChild(h);
      var ex = field(a, ['description', 'excerpt', 'summary']);
      if (ex) {
        String(ex).split(/\n\n+/).forEach(function (para) {
          para = para.trim();
          if (!para) return;
          var p = document.createElement('p');
          p.textContent = para;
          card.appendChild(p);
        });
      }
      if (href) {
        var more = document.createElement('a');
        more.className = 'a-more';
        more.href = href;
        if (full) more.setAttribute('data-project', full);
        more.textContent = 'View the project';
        card.appendChild(more);
      }
      return card;
    }
    /* Fill the page row by row down to the end of the longest
       side column, stopping before the row that would run the
       centre column past that bottom. The pager below the list
       is always in the layout, so its height is already counted
       in the measurement. */
    var grid = listEl.classList.contains('grid-view');
    var perRow = grid && window.innerWidth > 700 ? 2 : 1;
    var cap = capBottom();
    var enforce = cap !== null;
    var max = enforce ? items.length - startIdx
                      : Math.min(MOBILE_PAGE, items.length - startIdx);
    var count = 0;
    while (count < max) {
      var row = [];
      var rowCount = Math.min(perRow, max - count);
      for (var r = 0; r < rowCount; r++) {
        var cardEl = buildCard(items[startIdx + count + r]);
        row.push(cardEl);
        listEl.appendChild(cardEl);
      }
      count += rowCount;
      if (enforce && pastCap(cap)) {
        if (count > rowCount) {
          row.forEach(function (el) { listEl.removeChild(el); });
          count -= rowCount;
        }
        break;
      }
    }
    onPage = count;
    updatePager(items.length);
  }
  function updatePager(total) {
    if (prevBtn) prevBtn.disabled = !history.length;
    if (nextBtn) nextBtn.disabled = !total || startIdx + onPage >= total;
    if (pageEl) {
      pageEl.textContent = total
        ? 'Page ' + (history.length + 1) + ' · ' +
          (startIdx + 1) + '–' + (startIdx + onPage) + ' of ' + total
        : '';
    }
  }
  function scrollToLatest() {
    var mod = document.getElementById('latest');
    if (mod && mod.scrollIntoView) mod.scrollIntoView({ block: 'start' });
  }
  if (prevBtn) prevBtn.addEventListener('click', function () {
    if (!history.length) return;
    startIdx = history.pop();
    render();
    scrollToLatest();
  });
  if (nextBtn) nextBtn.addEventListener('click', function () {
    var total = filtered().length;
    if (!onPage || startIdx + onPage >= total) return;
    history.push(startIdx);
    startIdx += onPage;
    render();
    scrollToLatest();
  });
  searchEl.addEventListener('input', function () { clearSearchTagHighlight(); resetPage(); render(); });
  /* Category filter — clicking a category shows only that category's
     projects (from the already-loaded projects.json; no new fetch). */
  function syncCatHighlight() {
    var menus = [catMenu, tagCloud];
    for (var m = 0; m < menus.length; m++) {
      if (!menus[m]) continue;
      var links = menus[m].querySelectorAll('a[data-category]');
      for (var i = 0; i < links.length; i++) {
        links[i].classList.toggle('is-active', (links[i].getAttribute('data-category') || '') === activeCategory);
      }
    }
  }
  function clearSearchTagHighlight() {
    if (!tagCloud) return;
    var links = tagCloud.querySelectorAll('a[data-search]');
    for (var i = 0; i < links.length; i++) {
      links[i].classList.remove('is-active');
    }
  }
  if (catMenu) {
    catMenu.addEventListener('click', function (ev) {
      var a = ev.target.closest ? ev.target.closest('a[data-category]') : null;
      if (!a) return;
      activeCategory = a.getAttribute('data-category') || '';
      syncCatHighlight();
      clearSearchTagHighlight();
      resetPage();
      render();
    });
  }
  /* Tags cloud — a category tag works exactly like the Categories menu; a
     keyword tag puts that word in the name search box and filters by it. */
  if (tagCloud) {
    tagCloud.addEventListener('click', function (ev) {
      var a = ev.target.closest ? ev.target.closest('a') : null;
      if (!a) return;
      if (a.hasAttribute('data-category')) {
        activeCategory = a.getAttribute('data-category') || '';
        syncCatHighlight();
        clearSearchTagHighlight();
      } else if (a.hasAttribute('data-search')) {
        activeCategory = '';
        searchEl.value = a.getAttribute('data-search') || '';
        syncCatHighlight();
        clearSearchTagHighlight();
        a.classList.add('is-active');
      } else {
        return;
      }
      resetPage();
      render();
    });
  }

  /* Origin filter — FIN-DSP's own projects vs community discoveries. */
  var originLine = document.getElementById('projOriginLine');
  if (originLine) {
    originLine.addEventListener('click', function (ev) {
      var a = ev.target.closest ? ev.target.closest('a[data-origin]') : null;
      if (!a) return;
      ev.preventDefault();
      activeOrigin = a.getAttribute('data-origin') || '';
      var links = originLine.querySelectorAll('a[data-origin]');
      for (var i = 0; i < links.length; i++) {
        links[i].classList.toggle('is-active', links[i] === a);
      }
      resetPage();
      render();
    });
  }


  /* ---------------- project detail, inside the wrapper ----------------
     Discovery only: the detail swaps in over the list module, the
     masthead/player/nav stay put, and Back (button or browser)
     restores the list with its filters and scroll position. The
     deep link is /discovery.html?project=owner/name. Detail data
     loads lazily on click — the list page stays light. */
  var PV = window.FIN_DSP_PROJECT;
  var isDiscovery = window.location.pathname === '/discovery.html';
  var latestMod = document.getElementById('latest');
  var detailBox = null;
  var detailState = null; /* { full, detail, forkCtx } */
  var listScrollY = 0;
  var listTitle = document.title;

  function projectParam() {
    var m = window.location.search.match(/[?&]project=([^&]+)/);
    if (!m) return '';
    var full = decodeURIComponent(m[1]);
    return /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(full) ? full : '';
  }
  function renderDetail() {
    if (!detailBox || !detailState) return;
    detailBox.textContent = '';
    var AUTH = window.FIN_DSP_AUTH;
    detailBox.appendChild(PV.render(detailState.detail, {
      backLabel: '← Back to Discovery',
      onBack: function () {
        if (detailState && detailState.pushed) {
          window.history.back();
        } else {
          try {
            window.history.replaceState({ pjax: true }, '',
              '/discovery.html');
          } catch (e) { /* ignore */ }
          closeDetail();
        }
      },
      forkActions: function (repoLike) {
        return PV.forkActions(detailState.forkCtx, repoLike, {
          rerender: renderDetail,
          onOpenFork: function (full) { openDetail(full, true); }
        });
      },
      onOpenProject: function (full) { openDetail(full, true); },
      wallLinks: !!(AUTH && AUTH.signedIn()),
      seedName: detailState.full
    }));
  }
  function openDetail(full, push) {
    if (!PV || !latestMod || !full) return;
    if (!detailState) listScrollY = window.scrollY || 0;
    if (!detailBox) {
      detailBox = document.createElement('div');
      detailBox.id = 'projectDetail';
      latestMod.parentNode.insertBefore(detailBox, latestMod);
    }
    detailState = {
      full: full, pushed: !!push,
      detail: { full: full, repo: null, failed: false },
      forkCtx: { confirm: null, forking: {}, forked: {}, forkError: {} }
    };
    latestMod.style.display = 'none';
    detailBox.style.display = '';
    document.title = full + ' · FIN-DSP Discovery';
    renderDetail();
    detailBox.scrollIntoView({ block: 'start' });
    if (push) {
      try {
        window.history.pushState({ pjax: true, project: full }, '',
          PV.detailUrl(full));
      } catch (e) { /* ignore */ }
    }
    PV.load(full).then(function (d) {
      if (!detailState || detailState.full !== full) return;
      detailState.detail = d;
      renderDetail();
    });
  }
  function closeDetail() {
    detailState = null;
    if (detailBox) detailBox.style.display = 'none';
    if (latestMod) latestMod.style.display = '';
    document.title = listTitle;
    window.scrollTo(0, listScrollY);
  }
  if (isDiscovery && PV && listEl) {
    listEl.addEventListener('click', function (ev) {
      if (ev.button !== 0 || ev.metaKey || ev.ctrlKey ||
          ev.shiftKey || ev.altKey) return;
      var a = ev.target.closest ? ev.target.closest('a[data-project]') : null;
      if (!a) return;
      ev.preventDefault();
      openDetail(a.getAttribute('data-project'), true);
    });
    /* Browser Back/Forward between list and detail is handled here,
       not by pjax — the list state never left the page. mod-pjax
       calls this instead of refetching when only the query changed. */
    window.__findspQueryPop = function () {
      var full = projectParam();
      if (full) {
        if (!detailState || detailState.full !== full) {
          openDetail(full, false);
          if (detailState) detailState.pushed = true;
        }
      } else if (detailState) {
        closeDetail();
      }
    };
    if (window.__findspTeardowns) {
      window.__findspTeardowns.push(function () {
        if (window.__findspQueryPop) delete window.__findspQueryPop;
      });
    }
    /* Sign-in state changes re-draw an open detail (Follow/Fork
       appear, owner links wake up). Registered once; always calls
       the current run's render. */
    window.__findspDiscoveryAuth = function () {
      if (detailState) renderDetail();
    };
    if (window.FIN_DSP_AUTH && !window.__findspDiscoveryAuthHook) {
      window.__findspDiscoveryAuthHook = true;
      window.FIN_DSP_AUTH.onAuthChange(function () {
        if (window.__findspDiscoveryAuth) window.__findspDiscoveryAuth();
      });
    }
    var deepFull = projectParam();
    if (deepFull) openDetail(deepFull, false);
  }

  /* Re-fit the page when anything that changes column heights
     lands: resize, late hero image/fonts (load), the radio
     station list and Featured card filling in, theme/width
     switches. Same start index — the page simply holds as many
     rows as fit under the new heights. */
  var fitTimer = null;
  var autoRefits = 0;
  function scheduleFit() {
    autoRefits = 0;
    if (!all.length || detailState) return;
    if (fitTimer) clearTimeout(fitTimer);
    fitTimer = setTimeout(render, 200);
  }
  /* Image-error re-fits are capped: a re-render recreates the
     broken images, which error again, and an uncapped loop
     would re-render forever on a page of dead image links. */
  function scheduleImageFit() {
    if (!all.length || detailState || autoRefits >= 3) return;
    autoRefits++;
    if (fitTimer) clearTimeout(fitTimer);
    fitTimer = setTimeout(render, 200);
  }
  window.addEventListener('resize', scheduleFit);
  window.addEventListener('load', scheduleFit);
  setTimeout(scheduleFit, 1200);
  var fitMo = null;
  if (window.MutationObserver) {
    fitMo = new MutationObserver(scheduleFit);
    fitMo.observe(document.documentElement,
      { attributes: true, attributeFilter: ['data-theme', 'data-width'] });
  }
  /* The side columns themselves grow after first paint (radio
     station list, Featured card, House Collection marquee, late
     images) — when either bottom moves, the page must re-fit or
     it stops short of the longest column / runs past it. */
  var fitRo = null;
  if (window.ResizeObserver) {
    fitRo = new ResizeObserver(scheduleFit);
    ['.col-left', '.col-right'].forEach(function (sel) {
      var col = document.querySelector(sel);
      if (col) fitRo.observe(col);
    });
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(scheduleFit);
  }
  if (window.__findspTeardowns) window.__findspTeardowns.push(function () {
    window.removeEventListener('resize', scheduleFit);
    window.removeEventListener('load', scheduleFit);
    if (fitTimer) { clearTimeout(fitTimer); fitTimer = null; }
    if (fitMo) fitMo.disconnect();
    if (fitRo) fitRo.disconnect();
  });

  fetch('projects.json')
    .then(function (r) { if (!r.ok) throw new Error('projects'); return r.json(); })
    .then(function (data) {
      var arr = Array.isArray(data) ? data : (data.projects || data.items || []);
      all = arr.slice().sort(function (a, b) {
        var da = new Date(field(a, ['date', 'published', 'pubDate', 'updated']) || 0).getTime() || 0;
        var db = new Date(field(b, ['date', 'published', 'pubDate', 'updated']) || 0).getTime() || 0;
        return db - da;
      });
      resetPage();
      if (countEl) countEl.textContent = all.length + ' projects in the current edition';
      if (listEl) render();
    })
    .catch(function () {
      if (listEl) {
        listEl.innerHTML = '';
        var p = document.createElement('p');
        p.className = 'art-note';
        p.textContent = 'The latest projects are loading — please refresh in a moment.';
        listEl.appendChild(p);
      }
      if (countEl) countEl.textContent = 'Loading…';
    });
})();
