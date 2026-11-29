/* Latest Projects (homepage) — reads projects.json at runtime, renders the
   40 newest as compact news items, Space Systems style: date line, title,
   one short line of description. */
(function () {
  var COUNT = 40;
  var listEl = document.getElementById('homeProjectList');
  if (!listEl) return;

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

  fetch('projects.json')
    .then(function (r) { if (!r.ok) throw new Error('projects'); return r.json(); })
    .then(function (data) {
      var arr = Array.isArray(data) ? data : (data.projects || data.items || []);
      arr = arr.slice().sort(function (a, b) {
        var da = new Date(field(a, ['date', 'published', 'pubDate', 'updated']) || 0).getTime() || 0;
        var db = new Date(field(b, ['date', 'published', 'pubDate', 'updated']) || 0).getTime() || 0;
        return db - da;
      }).slice(0, COUNT);
      listEl.innerHTML = '';
      if (!arr.length) {
        var p = document.createElement('p');
        p.className = 'art-note';
        p.textContent = 'No projects yet — check back soon.';
        listEl.appendChild(p);
        return;
      }
      arr.forEach(function (a) {
        var url = field(a, ['url', 'link']);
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
        var h = document.createElement('h3');
        var name = field(a, ['name', 'title']) || url || 'Project';
        if (url) {
          var link = document.createElement('a');
          link.href = url; link.target = '_blank'; link.rel = 'noopener';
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
    })
    .catch(function () {
      listEl.innerHTML = '';
      var p = document.createElement('p');
      p.className = 'art-note';
      p.textContent = 'The latest projects are loading — please refresh in a moment.';
      listEl.appendChild(p);
    });
})();
