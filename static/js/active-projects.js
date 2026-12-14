/* Active Projects — FIN-DSP's own active code projects from
   projects.json (origin === 'FIN-DSP'), rendered as showcase
   cards. Discussion groups/portals do not belong here (owner
   order, Dec 14, 2026). */
(function () {
  var listEl = document.getElementById('activeList');
  var listViewBtn = document.getElementById('activeListView');
  var gridViewBtn = document.getElementById('activeGridView');
  function setView(grid) {
    if (listEl) listEl.classList.toggle('grid-view', grid);
    if (listViewBtn) listViewBtn.classList.toggle('is-active', !grid);
    if (gridViewBtn) gridViewBtn.classList.toggle('is-active', grid);
  }
  if (listViewBtn) listViewBtn.addEventListener('click', function () { setView(false); });
  if (gridViewBtn) gridViewBtn.addEventListener('click', function () { setView(true); });
  setView(true);

  fetch('projects.json')
    .then(function (r) { if (!r.ok) throw new Error('projects'); return r.json(); })
    .then(function (data) {
      var arr = Array.isArray(data) ? data : (data.projects || []);
      /* Active code projects only: FIN-DSP's own repos, minus the
         support infrastructure — discussion/attachment/comment
         repos and the org .github repo are not code projects. */
      var own = arr.filter(function (a) {
        if ((a.origin || '') !== 'FIN-DSP') return false;
        var name = (a.name || a.repo || '').split('/').pop();
        return name !== '.github' &&
          !/^fin-dsp-(discussions|attachments)-/.test(name) &&
          name !== 'fin-dsp-comments';
      });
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
