/* Featured FIN-DSP Project — rolls daily, not static.
   Picks one project from projects.json deterministically by the date,
   so the featured project is stable all day and changes tomorrow.
   Also fills the Portal Status Projects count wherever it appears, so
   the count is live on every page (projects.js only runs on the home
   and discovery pages). Falls back to the baked-in card if the fetch
   fails. */
(function () {
  var box = document.getElementById('featured');
  var countEl = document.getElementById('statusProjectCount');
  if (!box && !countEl) return;
  fetch('/projects.json')
    .then(function (r) { if (!r.ok) throw new Error('projects'); return r.json(); })
    .then(function (data) {
      var arr = Array.isArray(data) ? data : (data.projects || data.items || []);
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
      var text = p.description || p.excerpt || '';
      /* Keep the sidebar card short — one or two lines, not a paragraph. */
      if (text.length > 160) text = text.slice(0, 157).replace(/\s+\S*$/, '') + '…';
      var cat = p.category || '';
      var repo = p.repo || p.full_name || p.source || '';
      titleLink.textContent = name;
      titleLink.href = url;
      desc.textContent = text;
      if (spec) {
        var parts = [];
        if (cat) parts.push('<b>Type:</b> ' + cat);
        if (repo) parts.push('<b>Source:</b> ' + repo);
        spec.innerHTML = parts.join('<br />');
      }
      btn.href = url;
    })
    .catch(function () {});
})();
