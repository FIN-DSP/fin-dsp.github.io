/* Latest Projects — reads projects.json at runtime, renders cards newest
   first, 40 at a time, with a name search over the loaded cards.
   Cards open the project inside FIN-DSP (project-view.js, shared
   with the wall): on Discovery the detail swaps in over the list
   (?project=owner/name, Back restores list, filters and scroll);
   from the homepage the card links to that Discovery deep link.
   Nothing kicks the reader to github.com. */
(function () {
  var PAGE = 40;
  var listEl = document.getElementById('projectList');
  var moreBtn = document.getElementById('projMore');
  var searchEl = document.getElementById('projSearch');
  var countEl = document.getElementById('statusProjectCount');
  var catMenu = document.getElementById('catMenu');
  var tagCloud = document.getElementById('tagCloud');
  var catLine = document.getElementById('projCatLine');
  var all = [];
  var shown = 0;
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
  function render() {
    var items = filtered();
    var slice = items.slice(0, shown);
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
    }
    slice.forEach(function (a) {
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
        iimg.onerror = function(){ ilink.style.display = 'none'; };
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
      listEl.appendChild(card);
    });
    moreBtn.style.display = items.length > shown ? '' : 'none';
  }
  moreBtn.addEventListener('click', function () { shown += PAGE; render(); });
  searchEl.addEventListener('input', function () { clearSearchTagHighlight(); shown = PAGE; render(); });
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
      shown = PAGE;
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
      shown = PAGE;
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
      shown = PAGE;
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
      shown = PAGE;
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
