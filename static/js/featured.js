/* Featured FIN-DSP Project — rolls daily, not static.
   Picks one project from projects.json deterministically by the date,
   so the featured project is stable all day and changes tomorrow.
   Also fills the Portal Status Projects count wherever it appears, so
   the count is live on every page (projects.js only runs on the home
   and discovery pages). Falls back to the baked-in card if the fetch
   fails. */
(function () {
  /* The sidebar "Featured FIN-DSP Project" block — its inner .featured
     div is the only one on the page. Do NOT use getElementById('featured'):
     the homepage also has a #featured carousel section that comes first
     in the DOM, so getElementById returns the carousel (which has no
     .f-text) and the sidebar card never updates. */
  var feat = document.querySelector('.featured');
  var box = feat ? feat.closest('section') : null;
  var countEl = document.getElementById('statusProjectCount');
  if (!box && !countEl) return;
  fetch('/projects.json')
    .then(function (r) { if (!r.ok) throw new Error('projects'); return r.json(); })
    .then(function (data) {
      var arr = Array.isArray(data) ? data : (data.projects || data.items || []);
      /* Support-infrastructure repos are never projects (owner order
         Dec 16, 2026) — attachments/discussions/comments/.github out. */
      arr = arr.filter(function (p) {
        var n = (p.name || (p.repo || '').split('/').pop() || '');
        return !/^fin-dsp-(attachments|discussions)-/.test(n) &&
          n !== 'fin-dsp-comments' && n !== '.github';
      });
            if (!arr.length) return;
      if (countEl) countEl.textContent = arr.length + ' projects in the current edition';
      if (!box) return;
      var titleLink = box.querySelector('.f-text h3 a');
      var desc = box.querySelector('.f-text p');
      var spec = box.querySelector('.f-text .spec');
      var btn = box.querySelector('.f-text .btn');
      if (!titleLink || !desc || !btn) return;
      /* Day-based pick: days since epoch, mod count — stable all day,
         rolls to a new project tomorrow, cycles through the catalog. */
      var days = Math.floor(Date.now() / 86400000);
      var p = arr[days % arr.length];
      var name = p.title || p.name || '';
      var url = p.url || '';
      if (!name || !url) return;
      /* Inside our wrapper: the card opens the project on
         Discovery, never github.com. */
      var full = p.repo || p.full_name || p.source || '';
      var href = full ? '/discovery.html?project=' + full : url;
      var text = p.description || p.excerpt || '';
      /* Keep the sidebar card short — one or two lines, not a paragraph. */
      if (text.length > 160) text = text.slice(0, 157).replace(/\s+\S*$/, '') + '…';
      var cat = p.category || '';
      var repo = p.repo || p.full_name || p.source || '';
      titleLink.textContent = name;
      titleLink.href = href;
      titleLink.removeAttribute('target');
      desc.textContent = text;
      if (spec) {
        var parts = [];
        if (cat) parts.push('<b>Type:</b> ' + cat);
        if (repo) parts.push('<b>Source:</b> ' + repo);
        spec.innerHTML = parts.join('<br />');
      }
      btn.href = href;
      btn.removeAttribute('target');
      btn.textContent = 'View project';
      /* Project image — same pull as the Discovery/homepage cards
         (social preview / README hero / logo fallback, in p.image).
         Full-width banner above the text, sized to the sidebar column
         (see .f-thumb in main.css); hidden if it fails to load. */
      var thumb = feat.querySelector('.f-thumb');
      var img = p.image || '';
      if (img) {
        if (!thumb) {
          thumb = document.createElement('a');
          thumb.className = 'f-thumb';
          var im = document.createElement('img');
          im.loading = 'lazy';
          im.alt = '';
          thumb.appendChild(im);
          feat.insertBefore(thumb, feat.querySelector('.f-text'));
        }
        thumb.href = href;
        thumb.removeAttribute('target');
        var imEl = thumb.querySelector('img');
        imEl.onerror = function () { thumb.style.display = 'none'; };
        thumb.style.display = '';
        imEl.src = img;
        imEl.alt = name;
        if (p.image_credit) thumb.title = p.image_credit;
      } else if (thumb) {
        thumb.remove();
      }
    })
    .catch(function () {});
})();
