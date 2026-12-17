/* FIN-DSP pjax navigation — the music never stops.
   A normal page load destroys the Web Audio context, so moving
   between pages used to stop the MOD player. This layer intercepts
   internal link clicks, fetches the next page, and swaps only the
   content (.layout) in place: the header (masthead, strip, nav), the
   footer and every loaded script stay put, so the engine in
   mod-engine.js keeps playing through the navigation.
   Page scripts that belong to the new page are re-run (their tags are
   re-inserted in order); scripts that own persistent state — main.js,
   this file, and the engine — are never re-run. Scripts with timers
   or listeners on swapped DOM register a teardown in
   window.__findspTeardowns, which runs before every swap. */
(function () {
  if (window.__findspPjax) return;
  window.__findspPjax = true;
  window.__findspTeardowns = window.__findspTeardowns || [];

  /* Scripts that are re-run after a swap (page content scripts, in the
     order they appear in the fetched page). Everything else — the
     theme/width controls, the engine, this layer — persists and is
     never re-executed. */
  var RERUN = [
    'hero.js', 'sites-rotator.js', 'featured.js', 'ctp-music.js',
    'project-view.js', 'projects.js', 'home-projects.js', 'findsp-radio.js',
    'active-projects.js', 'freesound.js', 'music-search.js', 'fit-pager.js',
    'mod-player.js', 'jszip.min.js', 'winamp-skin.js',
    /* The community app boots from the swapped-in markup and reads
       the group from the path (/community/<id>/), so it must re-run
       after a swap or the forum comes in empty. Sign-in and config
       persist — only the app and its logo/icon helpers re-run.
       The wall is the same shape (boots from #wallApp in the swapped
       markup), so wall.js re-runs too — without it, clicking My Wall
       from another page swapped in a wall that never booted. */
    'group-logos.js', 'section-icons.js', 'community.js', 'wall.js'
  ];
  function baseName(src) {
    return (src || '').split('/').pop().split('?')[0];
  }
  function isRerun(src) { return RERUN.indexOf(baseName(src)) !== -1; }

  function runTeardowns() {
    var fns = window.__findspTeardowns.splice(0, window.__findspTeardowns.length);
    fns.forEach(function (fn) { try { fn(); } catch (e) {} });
  }

  function injectSequential(srcs, done) {
    var i = 0;
    function next() {
      if (i >= srcs.length) { if (done) done(); return; }
      var s = document.createElement('script');
      s.src = srcs[i++];
      s.async = false;
      s.onload = next;
      s.onerror = next;
      document.head.appendChild(s);
    }
    next();
  }

  /* The swappable content of a page: everything in .site-shell
     between the top nav and the footer. Most pages wrap that in
     .layout; a section that does not (the wall shipped .wall-page
     only, and clicking My Wall full-loaded and killed the player)
     still swaps cleanly by range. New sections get player-safe
     navigation for free as long as they render inside the shell. */
  function contentRange(root) {
    var shell = root.querySelector('.site-shell');
    if (!shell) return null;
    var kids = Array.prototype.slice.call(shell.children);
    var start = -1, end = kids.length;
    kids.forEach(function (el, i) {
      if (el.classList && (el.classList.contains('topnav') ||
          el.classList.contains('masthead'))) start = i;
      if (el.classList && el.classList.contains('site-foot') && end === kids.length) end = i;
    });
    if (start === -1) return null;
    return { shell: shell, nodes: kids.slice(start + 1, end) };
  }

  /* The HOME dropdown is ONLY part of the social network inside
     (wall, community, member — Dec 17, 2026); outside pages get a
     plain Home link. The header/nav persists across pjax swaps, so
     without this sync, arriving on the wall from an outside page
     kept the plain Home (dropdown "gone"), and leaving the inside
     kept the dropdown outside. Swap just the Home element when the
     fetched page's state differs; same state keeps the existing
     element and its listeners untouched. */
  function syncHomeNav(doc) {
    var curLinks = document.querySelector('.topnav .nav-links');
    var newLinks = doc.querySelector('.topnav .nav-links');
    if (!curLinks || !newLinks) return;
    var curDd = curLinks.querySelector('.mainmenu-dd');
    var newDd = newLinks.querySelector('.mainmenu-dd');
    if (!!curDd === !!newDd) return;
    var curHome = curDd || curLinks.querySelector('a[href="/"]');
    var newHome = newDd || newLinks.querySelector('a[href="/"]');
    if (!curHome || !newHome) return;
    var imported = document.importNode(newHome, true);
    curHome.replaceWith(imported);
    if (newDd) {
      /* An imported inline script does not execute — re-create it so
         the dropdown button binds (click toggle, outside-click and
         Escape close, exactly as on a full load). */
      var old = imported.querySelector('script');
      if (old) {
        var s = document.createElement('script');
        s.textContent = old.textContent;
        old.replaceWith(s);
      }
      /* Write Blog is founder-only and revealed by a header script
         that ran on the original full load — re-apply that reveal
         for the swapped-in menu. */
      try {
        var u = String(sessionStorage.getItem('founder-editor-unlocked') || '').toLowerCase();
        if (u === 'resofactor' || u === 'ctpix') {
          imported.querySelectorAll('.founder-only').forEach(function (n) {
            n.style.display = '';
            n.classList.remove('founder-only');
          });
        }
      } catch (e) {}
    }
  }

  var currentFetch = null;
  /* Pathname of the page currently rendered. A popstate that only
     changes the query on the same pathname (Discovery list <->
     project detail) belongs to the page, not to pjax: refetching
     would throw away its list state and scroll position. */
  var renderedPath = window.location.pathname;
  function navigate(url, push, replace) {
    var abs = new URL(url, window.location.href);
    if (currentFetch) { try { currentFetch.abort(); } catch (e) {} }
    var ctrl = new AbortController();
    currentFetch = ctrl;
    fetch(abs.href, { signal: ctrl.signal, credentials: 'same-origin' })
      .then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.text();
      })
      .then(function (html) {
        if (ctrl.signal.aborted) return;
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var newLayout = doc.querySelector('.layout');
        var oldLayout = document.querySelector('.layout');
        var newRange = null, oldRange = null;
        if (!newLayout || !oldLayout) {
          newRange = contentRange(doc);
          oldRange = contentRange(document);
          if (!newRange || !oldRange || !newRange.nodes.length) {
            /* Not a shell page at all — fall back to a full load.
               The engine persists track + position and resumes on
               the next tap, so even this does not lose the music. */
            window.location.href = abs.href;
            return;
          }
        }
        runTeardowns();
        if (newLayout && oldLayout) {
          oldLayout.replaceWith(document.importNode(newLayout, true));
        } else {
          var anchor = oldRange.shell.querySelector('.site-foot');
          oldRange.nodes.forEach(function (n) { n.remove(); });
          newRange.nodes.forEach(function (n) {
            oldRange.shell.insertBefore(document.importNode(n, true), anchor);
          });
        }
        if (doc.title) document.title = doc.title;
        syncHomeNav(doc);
        renderedPath = abs.pathname;
        if (replace) {
          try { history.replaceState({ pjax: true }, '', abs.href); } catch (e) {}
        } else if (push) {
          try { history.pushState({ pjax: true }, '', abs.href); } catch (e) {}
        }
        window.scrollTo(0, 0);
        /* mdBook docs: the sidebar toggle is a checkbox whose checked
           state is set by an inline script on a fresh load — which does
           not run on a pjax swap, so the imported checkbox defaults to
           unchecked and the TOC would come in hidden. Restore it
           (visible on wide screens, honouring the saved preference),
           and drop the sidebar classes when the new page has no sidebar. */
        var sbToggle = document.getElementById('sidebar-toggle-anchor');
        if (sbToggle) {
          var sbWant = true;
          try {
            var sbSaved = localStorage.getItem('mdbook-sidebar');
            if (sbSaved) sbWant = sbSaved === 'visible';
            else if (window.innerWidth < 1080) sbWant = false;
          } catch (e) { if (window.innerWidth < 1080) sbWant = false; }
          sbToggle.checked = sbWant;
          document.body.classList.toggle('sidebar-visible', sbWant);
          document.body.classList.toggle('sidebar-hidden', !sbWant);
        } else {
          document.body.classList.remove('sidebar-visible', 'sidebar-hidden');
        }
        var srcs = [];
        Array.prototype.forEach.call(doc.querySelectorAll('script[src]'), function (el) {
          var src = el.getAttribute('src');
          if (src && isRerun(src) && srcs.indexOf(src) === -1) srcs.push(src);
        });
        injectSequential(srcs);
      })
      .catch(function (err) {
        if (err && err.name === 'AbortError') return;
        /* A failed fetch must not strand the user — full load instead. */
        window.location.href = abs.href;
      });
  }

  function shouldPjax(a) {
    if (!a || !a.href) return false;
    if (a.target && a.target !== '_self') return false;
    if (a.hasAttribute('download')) return false;
    var url;
    try { url = new URL(a.href, window.location.href); } catch (e) { return false; }
    if (url.origin !== window.location.origin) return false;
    /* The mdBook Site Manual is its own app with its own chrome —
       full load there; the engine resumes the track on return. */
    if (url.pathname.indexOf('/docs/') === 0) return false;
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
    if (url.pathname === window.location.pathname && url.search === window.location.search) return false; /* same page (hash-only) */
    /* Only site pages: .html, / or a trailing-slash path. Anything else
       (a file, an asset) takes the normal full load. */
    var p = url.pathname;
    if (p === '/' || p.slice(-1) === '/' || p.slice(-5) === '.html') return true;
    return false;
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a || !shouldPjax(a)) return;
    e.preventDefault();
    navigate(a.href, true);
  });

  window.addEventListener('popstate', function () {
    if (window.location.pathname === renderedPath &&
        window.__findspQueryPop) {
      window.__findspQueryPop();
      return;
    }
    navigate(window.location.href, false);
  });

  /* Read-only handle for verification (headless checks, not UI). */
  window.__findspPjax = {
    navigate: navigate,
    teardowns: function () { return window.__findspTeardowns.length; }
  };
})();
