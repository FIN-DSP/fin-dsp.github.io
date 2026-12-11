---
title: "Trackers"
---

Trackers is everything on FIN-DSP about tracker music: the modules, the player, the library, the skins and the visuals. Tracker modules are songs stored as patterns and samples — .mod, .s3m, .xm, .it and the rest of the family — and they play in your browser with no upload and no streaming server.

<section class="module" aria-label="Mod Player">
  <div class="module-title">Mod Player</div>
  <div class="module-body">
    <p><a href="/mod-player.html">FIN-DSP MOD Radio</a> is the tracker player. Winamp-style transport, green LCD, numbered library and queue, MilkDrop visuals, and loadable Winamp skins. Pick a track and it auto-advances to the next one, shuffled if you like. The music keeps playing while you move between pages — the player never reloads — and the strip on every page shows what is playing.</p>
    <p><a href="/mod-player.html">Open the Mod Player</a></p>
  </div>
</section>

<section class="module" aria-label="Hosted library">
  <div class="module-title">Hosted Library</div>
  <div class="module-body">
    <p>The library lives in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo, in <code>mods/</code> organised by artist. It holds 76 modules from 23 artists — 12 public-domain starters plus a first batch of 64, all public domain and verified on Mod Archive. The player reads the repo live, so modules added to the repo show up here without a page rebuild.</p>
    <p><a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">Browse the library repo</a></p>
  </div>
</section>

<section class="module" aria-label="Formats and engines">
  <div class="module-title">Formats and Engines</div>
  <div class="module-body">
    <p>Two engines, no CDN. The built-in player handles .mod, .s3m and .xm. libopenmpt (WASM, vendored on this site) handles .it, .stm, .669, .ult, .far, .mdl, .dmf, .dbm, .amf, .med, .mtm, .okt and .mptm. Archives (.zip, .lha, .rar) and Renoise .xrns files do not play. Nothing is uploaded: files render in your browser.</p>
  </div>
</section>

<section class="module" aria-label="Skins">
  <div class="module-title">Skins</div>
  <div class="module-body">
    <p>The player wears Winamp 2.x .wsz skins — the same format QMMP uses. Skins live in the <a href="https://github.com/FIN-DSP/fin-dsp-skins" target="_blank" rel="noopener">FIN-DSP/fin-dsp-skins</a> repo, and you can also load a .wsz from your computer or drag one onto the player. The first skin in the repo is FIN-DSP Classic, drawn for the site.</p>
    <p><a href="https://github.com/FIN-DSP/fin-dsp-skins" target="_blank" rel="noopener">Browse the skins repo</a></p>
  </div>
</section>

<section class="module" aria-label="Visuals">
  <div class="module-title">Visuals</div>
  <div class="module-body">
    <p>Visuals come from butterchurn, a JavaScript MilkDrop implementation. The Visual button opens them — it is also the on/off toggle. Prev and Next step through presets, Random jumps to one, Shuffle presets picks them at random the way Winamp did, and the Skin picker dresses the visualizer separately from the site theme.</p>
  </div>
</section>
