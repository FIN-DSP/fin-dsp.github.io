/* Light .wsz reader for FIN-DSP MOD Non-Radio.
   Winamp 2 (.wsz) / QMMP skins are zips of bitmaps + config. This reads
   one and dresses our player in the skin's colors and main-window
   bitmap — the player itself stays ours: same transport, playlist,
   library and engines.
   Skins are picked from the FIN-DSP/fin-dsp-skins repo (skins/ folder,
   read live from the GitHub tree, index.json fallback) or loaded from
   a file on your computer. Needs JSZip (vendored). */
(function () {
  var SKINS_REPO = 'FIN-DSP/fin-dsp-skins';
  var TREE_API = 'https://api.github.com/repos/' + SKINS_REPO + '/git/trees/main?recursive=1';
  var RAW_BASE = 'https://raw.githubusercontent.com/' + SKINS_REPO + '/main/skins/';
  var INDEX_URL = RAW_BASE + 'index.json';
  var LS_KEY = 'fin-dsp-wsz-skin';
  var section = document.getElementById('mod-player');
  var pickEl = document.getElementById('modSkinPick');
  var fileEl = document.getElementById('modSkinFile');
  var resetBtn = document.getElementById('modSkinReset');
  var nameEl = document.getElementById('modSkinName');
  var previewEl = document.getElementById('modSkinPreview');
  var windowEl = document.querySelector('.mp-window');
  if (!section || !pickEl) return;

  function setName(t) { if (nameEl) nameEl.textContent = t; }
  function rgb(c) { return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; }
  function shade(c, f) {
    return [Math.round(c[0] * f), Math.round(c[1] * f), Math.round(c[2] * f)];
  }

  /* ---- minimal BMP decoder (8-bit paletted + 24-bit, uncompressed) ---- */
  function decodeBMP(buf) {
    var v = new DataView(buf);
    if (v.getUint8(0) !== 0x42 || v.getUint8(1) !== 0x4D) throw new Error('not a BMP');
    var dataOff = v.getUint32(10, true);
    var headerSize = v.getUint32(14, true);
    var width = v.getInt32(18, true);
    var height = v.getInt32(22, true);
    var bpp = v.getUint16(28, true);
    var compression = v.getUint32(30, true);
    if (compression !== 0) throw new Error('compressed BMP not supported');
    if (bpp !== 8 && bpp !== 24) throw new Error('only 8-bit and 24-bit BMPs supported');
    var topDown = height < 0;
    var h = Math.abs(height);
    var palette = null;
    if (bpp === 8) {
      var count = v.getUint32(46, true) || 256;
      palette = [];
      var pOff = 14 + headerSize;
      for (var i = 0; i < count; i++) {
        palette.push([v.getUint8(pOff + i * 4 + 2), v.getUint8(pOff + i * 4 + 1), v.getUint8(pOff + i * 4)]);
      }
    }
    var stride = Math.floor((bpp * width + 31) / 32) * 4;
    var canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = h;
    var ctx = canvas.getContext('2d');
    var img = ctx.createImageData(width, h);
    var bytes = new Uint8Array(buf);
    for (var y = 0; y < h; y++) {
      var srcY = topDown ? y : (h - 1 - y);
      var row = dataOff + srcY * stride;
      for (var x = 0; x < width; x++) {
        var o = (y * width + x) * 4;
        if (bpp === 24) {
          var px = row + x * 3;
          img.data[o] = bytes[px + 2];
          img.data[o + 1] = bytes[px + 1];
          img.data[o + 2] = bytes[px];
        } else {
          var c = palette[bytes[row + x]] || [0, 0, 0];
          img.data[o] = c[0];
          img.data[o + 1] = c[1];
          img.data[o + 2] = c[2];
        }
        img.data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return {
      canvas: canvas,
      width: width, height: h,
      pixel: function (x, y) {
        x = Math.max(0, Math.min(width - 1, x));
        y = Math.max(0, Math.min(h - 1, y));
        var d = ctx.getImageData(x, y, 1, 1).data;
        return [d[0], d[1], d[2]];
      }
    };
  }

  function parseViscolor(text) {
    var out = [];
    (text || '').split(/\r?\n/).forEach(function (line) {
      var m = line.trim().match(/^(\d{1,3}),(\d{1,3}),(\d{1,3})$/);
      if (m) out.push([+m[1], +m[2], +m[3]]);
    });
    return out;
  }
  function parsePledit(text) {
    var out = {};
    (text || '').split(/\r?\n/).forEach(function (line) {
      var m = line.match(/^\s*([^=]+)=(.+?)\s*$/);
      if (m) out[m[1].trim()] = m[2].trim();
    });
    return out;
  }

  function applySkin(skin) {
    /* skin: {name, titleBg, titleText, lcdBg, lcdText, lcdDim, vuLo,
       vuHi, ctrlBg, accent, plText, plCur, plSelBg, preview} — colors
       are CSS strings; preview is a data URL of main.bmp. */
    var s = section.style;
    s.setProperty('--skin-title-bg', skin.titleBg);
    s.setProperty('--skin-title-text', skin.titleText);
    s.setProperty('--skin-lcd-bg', skin.lcdBg);
    s.setProperty('--skin-lcd-text', skin.lcdText);
    s.setProperty('--skin-lcd-dim', skin.lcdDim);
    s.setProperty('--skin-vu-lo', skin.vuLo);
    s.setProperty('--skin-vu-hi', skin.vuHi);
    s.setProperty('--skin-ctrl-bg', skin.ctrlBg);
    s.setProperty('--skin-accent', skin.accent);
    s.setProperty('--skin-pl-text', skin.plText);
    s.setProperty('--skin-pl-cur', skin.plCur);
    s.setProperty('--skin-pl-selbg', skin.plSelBg);
    section.classList.add('mp-skinned');
    setName(skin.name);
    if (skin.preview && previewEl) {
      previewEl.src = skin.preview;
      previewEl.hidden = false;
    }
    try { localStorage.setItem(LS_KEY, JSON.stringify(skin)); } catch (e) {}
  }

  function resetSkin() {
    section.classList.remove('mp-skinned');
    ['--skin-title-bg', '--skin-title-text', '--skin-lcd-bg', '--skin-lcd-text',
     '--skin-lcd-dim', '--skin-vu-lo', '--skin-vu-hi', '--skin-ctrl-bg',
     '--skin-accent', '--skin-pl-text', '--skin-pl-cur', '--skin-pl-selbg']
      .forEach(function (k) { section.style.removeProperty(k); });
    setName('Default player skin');
    if (previewEl) { previewEl.hidden = true; previewEl.removeAttribute('src'); }
    if (pickEl) pickEl.value = '';
    try { localStorage.removeItem(LS_KEY); } catch (e) {}
  }

  function skinFromZip(buf, name) {
    if (!window.JSZip) return Promise.reject(new Error('JSZip did not load — skin reading is unavailable.'));
    return window.JSZip.loadAsync(buf).then(function (zip) {
      var files = Object.keys(zip.files);
      function find(re) {
        for (var i = 0; i < files.length; i++) {
          if (re.test(files[i])) return zip.files[files[i]];
        }
        return null;
      }
      var mainFile = find(/main\.bmp$/i);
      var visFile = find(/viscolor\.txt$/i);
      var plFile = find(/pledit\.txt$/i);
      if (!mainFile && !visFile) throw new Error('Not a Winamp skin — no main.bmp or viscolor.txt inside.');
      return Promise.all([
        mainFile ? mainFile.async('arraybuffer') : Promise.resolve(null),
        visFile ? visFile.async('string') : Promise.resolve(''),
        plFile ? plFile.async('string') : Promise.resolve('')
      ]).then(function (parts) {
        var vis = parseViscolor(parts[1]);
        var pl = parsePledit(parts[2]);
        var bmp = null;
        if (parts[0]) {
          try { bmp = decodeBMP(parts[0]); } catch (e) { bmp = null; }
        }
        var green = [125, 255, 155];
        var titleBg = bmp ? rgb(bmp.pixel(5, 5)) : '#23262d';
        var lcdBg = bmp ? rgb(bmp.pixel(250, 30)) : '#000000';
        var ctrlBg = bmp ? rgb(bmp.pixel(5, 100)) : '#101116';
        var lcdText = vis[16] ? rgb(vis[16]) : (vis[0] ? rgb(vis[0]) : rgb(green));
        var vuLo = vis[0] ? rgb(vis[0]) : rgb(green);
        var vuHi = vis[12] ? rgb(vis[12]) : 'rgb(255,0,0)';
        var accent = vis[16] ? rgb(vis[16]) : rgb(green);
        return {
          name: name || 'Winamp skin',
          titleBg: titleBg,
          titleText: vis[17] ? rgb(vis[17]) : '#e8ecf1',
          lcdBg: lcdBg,
          lcdText: lcdText,
          lcdDim: vis[3] ? rgb(vis[3]) : rgb(shade(vis[16] || green, 0.6)),
          vuLo: vuLo,
          vuHi: vuHi,
          ctrlBg: ctrlBg,
          accent: accent,
          plText: pl.Normal || '#c6ccd6',
          plCur: pl.Current || '#8cff9e',
          plSelBg: pl.SelectedBG || '#12351c',
          preview: bmp ? bmp.canvas.toDataURL('image/png') : ''
        };
      });
    });
  }

  function loadSkinFromUrl(url, name) {
    setName('Loading ' + name + '…');
    return fetch(url).then(function (resp) {
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      return resp.arrayBuffer();
    }).then(function (buf) { return skinFromZip(buf, name); })
      .then(applySkin)
      .catch(function (err) {
        setName('Could not load ' + name + ' (' + err.message + ').');
      });
  }

  function loadSkinFromFile(f) {
    setName('Loading ' + f.name + '…');
    var reader = new FileReader();
    reader.onload = function () {
      skinFromZip(reader.result, prettyName(f.name)).then(applySkin).catch(function (err) {
        setName('Could not load ' + f.name + ' (' + err.message + ').');
      });
    };
    reader.onerror = function () { setName('Could not read ' + f.name + '.'); };
    reader.readAsArrayBuffer(f);
  }

  /* ---- repo picker: live tree, index.json fallback ---- */
  function prettyName(file) {
    return file.replace(/^skins\//, '').replace(/\.wsz$/i, '').replace(/\.zip$/i, '')
      .replace(/[_-]+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }
  function fillPicker(list) {
    if (!pickEl) return;
    pickEl.querySelectorAll('option[data-repo]').forEach(function (o) { o.remove(); });
    list.forEach(function (s) {
      var o = document.createElement('option');
      o.setAttribute('data-repo', '1');
      o.value = s.url;
      o.textContent = s.name;
      pickEl.appendChild(o);
    });
    /* Reselect the remembered skin if it is in the list. */
    try {
      var saved = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
      if (saved && saved.name) {
        for (var i = 0; i < pickEl.options.length; i++) {
          if (pickEl.options[i].textContent === saved.name) { pickEl.value = pickEl.options[i].value; break; }
        }
      }
    } catch (e) {}
  }
  function listRepoSkins() {
    fetch(TREE_API).then(function (resp) {
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      return resp.json();
    }).then(function (data) {
      var files = [];
      (data.tree || []).forEach(function (e) {
        if (e.type === 'blob' && /^skins\/[^/]+\.(wsz|zip)$/i.test(e.path)) files.push(e.path);
      });
      if (!files.length) throw new Error('no skins in tree');
      return fetch(INDEX_URL).then(function (r) { return r.ok ? r.json() : { skins: [] }; })
        .catch(function () { return { skins: [] }; })
        .then(function (idx) {
          var names = {};
          (idx.skins || []).forEach(function (s) { names[s.file] = s.name; });
          return files.map(function (p) {
            var f = p.slice(6);
            return { url: RAW_BASE + f, name: names[f] || prettyName(f) };
          });
        });
    }).catch(function () {
      /* Tree API unreachable — index.json alone still lists the skins. */
      return fetch(INDEX_URL).then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.json();
      }).then(function (idx) {
        return (idx.skins || []).map(function (s) {
          return { url: RAW_BASE + s.file, name: s.name || prettyName(s.file) };
        });
      });
    }).then(fillPicker).catch(function () { /* picker stays default-only; file load still works */ });
  }

  /* ---- wiring ---- */
  if (pickEl) pickEl.addEventListener('change', function () {
    var opt = pickEl.options[pickEl.selectedIndex];
    if (!opt || !opt.value) { resetSkin(); return; }
    loadSkinFromUrl(opt.value, opt.textContent);
  });
  if (fileEl) fileEl.addEventListener('change', function () {
    var f = fileEl.files && fileEl.files[0];
    if (!f) return;
    loadSkinFromFile(f);
    fileEl.value = '';
  });
  if (resetBtn) resetBtn.addEventListener('click', resetSkin);
  if (windowEl) {
    windowEl.addEventListener('dragover', function (e) { e.preventDefault(); });
    windowEl.addEventListener('drop', function (e) {
      e.preventDefault();
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f && /\.(wsz|zip)$/i.test(f.name)) loadSkinFromFile(f);
    });
  }

  /* Restore the remembered skin, then list the repo. */
  try {
    var saved = localStorage.getItem(LS_KEY);
    if (saved) applySkin(JSON.parse(saved));
  } catch (e) {}
  listRepoSkins();

  /* Read-only handle for verification (headless checks, not UI). */
  window.__modSkinState = function () {
    return {
      skinned: section.classList.contains('mp-skinned'),
      name: nameEl ? nameEl.textContent : '',
      options: pickEl ? pickEl.options.length : 0,
      optionNames: pickEl ? Array.prototype.map.call(pickEl.options, function (o) { return o.textContent; }) : [],
      vars: {
        titleBg: section.style.getPropertyValue('--skin-title-bg'),
        lcdText: section.style.getPropertyValue('--skin-lcd-text')
      }
    };
  };
})();
