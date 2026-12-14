/* Active Projects — FIN-DSP's own projects from projects.json
   (origin === 'FIN-DSP'), rendered as showcase cards, plus every
   FIN-DSP group/portal from community-config.js, grouped by type
   under Composition / DAWs / Trackers delineators (owner order,
   Dec 14, 2026 — same grouping as My Groups on the wall). */
(function () {
  var listEl = document.getElementById('activeList');
  var groupEl = document.getElementById('groupList');
  var listViewBtn = document.getElementById('activeListView');
  var gridViewBtn = document.getElementById('activeGridView');
  function setView(grid) {
    if (listEl) listEl.classList.toggle('grid-view', grid);
    if (groupEl) groupEl.classList.toggle('grid-view', grid);
    if (listViewBtn) listViewBtn.classList.toggle('is-active', !grid);
    if (gridViewBtn) gridViewBtn.classList.toggle('is-active', grid);
  }
  if (listViewBtn) listViewBtn.addEventListener('click', function () { setView(false); });
  if (gridViewBtn) gridViewBtn.addEventListener('click', function () { setView(true); });
  setView(true);

  /* Groups & Portals — rendered straight from the community config
     (already loaded on every page), so a new group appears here the
     moment it is added there. Square logo chip where the group has
     one (group-logos.js); text-only otherwise, never a broken icon.
     Each card opens the group's portal at /community/<id>/. */
  (function renderGroups() {
    if (!groupEl) return;
    var cfg = window.FIN_DSP_COMMUNITY_CONFIG || {};
    var groups = cfg.groups || [];
    var families = cfg.families || [];
    var familyOrder = ['composition', 'daws', 'trackers'];
    var byId = {};
    families.forEach(function (f) { byId[f.id] = f; });
    var order = familyOrder.filter(function (id) { return byId[id]; });
    families.forEach(function (f) { if (order.indexOf(f.id) === -1) order.push(f.id); });
    groupEl.innerHTML = '';
    if (!groups.length) {
      var p0 = document.createElement('p');
      p0.className = 'art-note';
      p0.textContent = 'No groups listed yet — check back soon.';
      groupEl.appendChild(p0);
      return;
    }
    order.forEach(function (fid) {
      var fam = byId[fid];
      var members = groups.filter(function (g) { return g.family === fid; });
      if (!members.length) return;
      var head = document.createElement('div');
      head.className = 'group-family-head';
      var label = document.createElement('span');
      label.textContent = fam.label || fid;
      head.appendChild(label);
      var count = document.createElement('span');
      count.className = 'group-family-count';
      count.textContent = members.length;
      head.appendChild(count);
      groupEl.appendChild(head);
      if (fam.desc) {
        var desc = document.createElement('p');
        desc.className = 'group-family-desc';
        desc.textContent = fam.desc;
        groupEl.appendChild(desc);
      }
      var cards = document.createElement('div');
      cards.className = 'group-family-cards';
      members.forEach(function (g) {
        var href = '/community/' + g.id + '/';
        var card = document.createElement('article');
        card.className = 'article-card group-card';
        var meta = document.createElement('div');
        meta.className = 'a-meta';
        var n = (g.sections || []).length;
        meta.textContent = (fam.label || fid) + (n ? ' · ' + n + ' sections' : '');
        card.appendChild(meta);
        var h = document.createElement('h3');
        if (window.FIN_DSP_GROUP_LOGOS) {
          var chip = window.FIN_DSP_GROUP_LOGOS.chip(g.id, g.name);
          if (chip) h.appendChild(chip);
        }
        var link = document.createElement('a');
        link.href = href;
        link.textContent = g.name || g.id;
        h.appendChild(link);
        card.appendChild(h);
        if (g.tagline) {
          var p = document.createElement('p');
          p.textContent = g.tagline;
          card.appendChild(p);
        }
        var more = document.createElement('a');
        more.className = 'a-more';
        more.href = href;
        more.textContent = 'Open portal →';
        card.appendChild(more);
        cards.appendChild(card);
      });
      groupEl.appendChild(cards);
    });
  })();
  fetch('projects.json')
    .then(function (r) { if (!r.ok) throw new Error('projects'); return r.json(); })
    .then(function (data) {
      var arr = Array.isArray(data) ? data : (data.projects || []);
      var own = arr.filter(function (a) { return (a.origin || '') === 'FIN-DSP'; });
      listEl.innerHTML = '';
      if (!own.length) {
        var p = document.createElement('p');
        p.className = 'art-note';
        p.textContent = 'No active projects listed yet — check back soon.';
        listEl.appendChild(p);
        return;
      }
      own.forEach(function (a) {
        var url = a.url || '';
        var card = document.createElement('article');
        card.className = 'article-card';
        var meta = document.createElement('div');
        meta.className = 'a-meta';
        meta.textContent = [a.category, a.repo].filter(Boolean).join(' · ');
        card.appendChild(meta);
        /* Showcase image — only when the project carries one (social
           preview, README hero, logo, or own screenshot, credited).
           Text-only otherwise; a broken image hides itself. */
        var img = a.image || '';
        if (img && url) {
          var ilink = document.createElement('a');
          ilink.className = 'a-thumb';
          ilink.href = url; ilink.target = '_blank'; ilink.rel = 'noopener';
          var iimg = document.createElement('img');
          iimg.src = img; iimg.alt = a.name || a.title || '';
          iimg.loading = 'lazy';
          if (a.image_credit) iimg.title = 'Image: ' + a.image_credit;
          iimg.onerror = function(){ ilink.style.display = 'none'; };
          ilink.appendChild(iimg);
          card.appendChild(ilink);
        }
        var h = document.createElement('h3');
        if (url) {
          var link = document.createElement('a');
          link.href = url; link.target = '_blank'; link.rel = 'noopener';
          link.textContent = a.name || a.title || url;
          h.appendChild(link);
        } else {
          h.textContent = a.name || a.title || '';
        }
        card.appendChild(h);
        var ex = a.description || a.excerpt || '';
        if (ex) {
          var p2 = document.createElement('p');
          p2.textContent = ex;
          card.appendChild(p2);
        }
        if (url) {
          var more = document.createElement('a');
          more.className = 'a-more';
          more.href = url; more.target = '_blank'; more.rel = 'noopener';
          more.textContent = 'View on GitHub';
          card.appendChild(more);
        }
        listEl.appendChild(card);
      });
    })
    .catch(function () {
      listEl.innerHTML = '';
      var p = document.createElement('p');
      p.className = 'art-note';
      p.textContent = 'The active projects are loading — please refresh in a moment.';
      listEl.appendChild(p);
    });
})();
