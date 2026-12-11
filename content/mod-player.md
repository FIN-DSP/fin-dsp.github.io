---
title: "Mod Player"
description: "FIN-DSP Mod Player and MOD Radio — play tracker modules in your browser: the hosted library from the fin-dsp-mods repo, or drop your own .MOD, .S3M, .XM, .IT and more. Pure Web Audio, no emulation."
url: "/mod-player.html"
---

<section class="module" id="mod-player" aria-label="Mod player">
          <div class="module-title">Mod Player</div>
          <div class="module-body">
            <p>Pick a track below and it plays — nothing to load first, just like Winamp: click a name in the library, or hit Play and the first track starts. Two engines: the built-in player handles .MOD, .S3M and .XM; libopenmpt (WASM, vendored on this site) handles .IT, .STM, .669, .ULT, .FAR, .MDL, .DMF, .DBM, .AMF, .MED, .MTM, .OKT and .MPTM. You can also drop your own file at the bottom of the page — local files play locally in your browser, nothing is uploaded.</p>
            <style>
              #modTree ul.mod-tree-list{list-style:none;margin:4px 0;padding-left:18px;}
              #modTree>ul.mod-tree-list{padding-left:0;}
              #modTree,#modQueue{max-height:320px;overflow-y:auto;border:1px solid var(--border-soft);}
              .mod-folder,.mod-file,.mod-queue-item{display:block;width:100%;text-align:left;background:none;border:none;border-bottom:1px solid var(--border-soft);padding:6px 4px;color:var(--link);cursor:pointer;font:inherit;}
              .mod-folder{color:var(--text);font-weight:700;}
              .mod-file:hover,.mod-queue-item:hover,.mod-folder:hover{background:var(--blue-wash);}
              .mod-file.is-active,.mod-queue-item.is-active{background:var(--blue-wash);font-weight:700;}
              .mod-dim{color:var(--muted);display:block;padding:6px 4px;}
              .mod-queue-item .g{color:var(--muted);}
            </style>
            <p class="art-note" id="modStatus">No module loaded.</p>
            <p><b id="modTitle">—</b></p>
            <p class="art-note" id="modInfo">Format: — · Channels: — · Patterns: — · Length: —</p>
            <p class="art-note" id="modPos">Position: — · Row: —</p>
            <div id="modVu" style="display:flex; gap:2px; align-items:flex-end; height:26px; margin:8px 0;"></div>
            <div>
              <button type="button" class="btn" id="modPrev" title="Previous track">⏮ Prev</button>
              <button type="button" class="btn" id="modBack" title="Back — one pattern position on the built-in engine, 10 seconds on libopenmpt">⏪ Back</button>
              <button type="button" class="btn" id="modPlay">Play</button>
              <button type="button" class="btn" id="modPause">Pause</button>
              <button type="button" class="btn" id="modFwd" title="Forward — one pattern position on the built-in engine, 10 seconds on libopenmpt">Fwd ⏩</button>
              <button type="button" class="btn" id="modNext" title="Next track">Next ⏭</button>
              <button type="button" class="btn" id="modStop">Stop</button>
              <label style="margin-left:10px; font-size:14px;"><input type="checkbox" id="modShuffle" /> Shuffle</label>
              <label style="margin-left:10px; font-size:14px;"><input type="checkbox" id="modRepeat" /> Repeat</label>
            </div>
            <p class="art-note" style="margin-top:12px;">Back / Forward seek within the playing track — one pattern position on the built-in engine, 10 seconds on libopenmpt. Repeat loops the current track (radio auto-advance pauses while Repeat is on).</p>
            <h3 style="margin:16px 0 6px;">MOD Radio — hosted library</h3>
            <p class="art-note">The library lives in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo and plays like a radio station: pick a track and it auto-advances to the next one, shuffled if you like. The file list below is read live from the repo, so modules added to the repo show up here without a page rebuild. Starter set: 12 Public Domain modules from Mod Archive, composers credited. Click any track — it starts playing.</p>
            <p class="art-note" id="modTreeNote">Loading library…</p>
            <div id="modTree"></div>
            <h3 style="margin:16px 0 6px;">Playlist</h3>
            <div id="modQueue"></div>
            <h3 style="margin:16px 0 6px;">Play a file from your computer</h3>
            <div id="dropZone" style="border:2px dashed var(--line); padding:22px 14px; text-align:center; margin:10px 0;">
              <p style="margin:0 0 8px;"><b>Drop a .mod, .s3m or .xm file here</b></p>
              <p class="art-note" style="margin:0 0 10px;">or</p>
              <label class="btn" for="modFile" style="margin-top:0; cursor:pointer;">Choose a file</label>
              <input type="file" id="modFile" accept=".mod,.s3m,.xm,.MOD,.S3M,.XM" style="display:none;" />
            </div>
            <p class="art-note">Local files play on the built-in engine (.mod, .s3m, .xm only). For .it and the other formats, use the hosted library above.</p>
            <p class="art-note" style="margin-top:12px;">Player code: webaudio-mod-player by Noora Halme et al., MIT licence — <a href="https://github.com/electronoora/webaudio-mod-player" target="_blank" rel="noopener">electronoora/webaudio-mod-player</a>, vendored here under assets/js/modplayer/. libopenmpt (WASM) vendored here under assets/js/openmpt/ from the <a href="https://github.com/demozoo/cowbell" target="_blank" rel="noopener">Cowbell project</a> (MIT); libopenmpt itself is BSD licensed. No CDN — both engines load from this site. Renoise .xrns files are not tracker modules a browser can play (zipped XML + samples, a modern DAW format) and are not supported.</p>
          </div>
        </section>
