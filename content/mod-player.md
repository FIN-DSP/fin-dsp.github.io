---
title: "Mod Player"
description: "FIN-DSP Mod Player and FIN-DSP MOD Non-Radio — play tracker modules in your browser: the hosted library from the fin-dsp-mods repo, or drop your own .MOD, .S3M, .XM, .IT and more. Pure Web Audio, no emulation."
url: "/mod-player.html"
---

<section class="module" id="mod-player" aria-label="Mod player">
          <div class="module-title">Mod Player</div>
          <div class="module-body">
            <style>
              /* FIN-DSP MOD Non-Radio — Winamp / QMMP style player skin.
                 An homage in style only: dark media-player chrome, green
                 LCD display, beveled transport. No Winamp artwork or logo.
                 The player window keeps its own dark panel colors in every
                 site theme; text and links elsewhere use theme variables. */
              .mp-window{background:#17181d;border:1px solid #000;box-shadow:0 0 0 1px #3a3d44,0 4px 14px rgba(0,0,0,.45);border-radius:4px;overflow:hidden;margin-bottom:12px;}
              .mp-titlebar{display:flex;align-items:center;gap:8px;background:linear-gradient(#3a3f4a,#23262d);color:#e8ecf1;font-weight:700;font-size:13px;letter-spacing:.08em;padding:6px 10px;text-transform:uppercase;}
              .mp-titlebar .mp-dot{width:9px;height:9px;border-radius:50%;background:#39d353;box-shadow:0 0 6px #39d353;flex:none;}
              .mp-titlebar .mp-ver{margin-left:auto;font-weight:400;color:#9aa3b2;letter-spacing:0;font-size:11px;text-transform:none;}
              .mp-display{padding:10px;background:#101116;}
              .mp-lcd{background:#070a07;border:1px solid #000;box-shadow:inset 0 0 0 1px #23262b;border-radius:3px;padding:8px 10px;color:#7dff9b;font-family:ui-monospace,Menlo,Consolas,monospace;}
              .mp-lcd-title{overflow:hidden;white-space:nowrap;font-size:17px;font-weight:700;color:#8cff9e;}
              .mp-lcd-title span{display:inline-block;white-space:nowrap;}
              .mp-lcd-title.scrolling span{animation:mp-scroll 12s linear infinite;}
              @keyframes mp-scroll{0%,12%{transform:translateX(0)}88%,100%{transform:translateX(-100%)}}
              @media (prefers-reduced-motion:reduce){.mp-lcd-title.scrolling span{animation:none}}
              .mp-lcd-row2{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5fd97e;margin-top:4px;}
              #modTime{cursor:pointer;color:#ffb000;font-weight:700;font-size:14px;white-space:nowrap;}
              .mp-lcd-row3{font-size:11px;color:#4da95e;margin-top:2px;overflow-wrap:anywhere;}
              .mp-vu{display:flex;gap:2px;align-items:flex-end;height:26px;margin:8px 0 0;}
              .mp-vu-bar{background:linear-gradient(#7dff9b,#1fae4e);border-radius:1px 1px 0 0;}
              .mp-controls{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:10px;background:#1b1d22;border-top:1px solid #000;}
              .mp-btn{background:linear-gradient(#3c414d,#262932);border:1px solid #000;box-shadow:0 1px 0 #4a505e inset,0 1px 2px rgba(0,0,0,.6);color:#e8ecf1;border-radius:3px;padding:7px 10px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap;}
              .mp-btn:hover{background:linear-gradient(#4a505e,#2e323c);}
              .mp-btn:active{box-shadow:0 1px 3px rgba(0,0,0,.7) inset;transform:translateY(1px);}
              .mp-btn.is-active{background:linear-gradient(#2f6b3a,#1d4d27);color:#b9ffcb;}
              .mp-vol{display:flex;align-items:center;gap:6px;color:#c6ccd6;font-size:11px;font-weight:700;letter-spacing:.05em;margin-left:4px;}
              .mp-vol input[type=range]{width:90px;accent-color:#39d353;}
              .mp-toggle{color:#c6ccd6;font-size:12px;display:flex;align-items:center;gap:4px;cursor:pointer;}
              .mp-toggle input{accent-color:#39d353;}
              .mp-vizpane{background:#101116;border:1px solid #000;box-shadow:0 0 0 1px #3a3d44;border-radius:4px;overflow:hidden;margin-bottom:12px;}
              .mp-vizpane canvas{display:block;width:100%;height:auto;background:#000;}
              /* The author display:block above beats the UA [hidden] rule,
                 so a hidden canvas needs this to actually disappear. */
              .mp-vizpane canvas[hidden]{display:none;}
              .mp-vizengine{color:#c6ccd6;font-size:12px;display:flex;align-items:center;gap:4px;}
              .mp-vizengine select{background:#262932;color:#e8ecf1;border:1px solid #000;border-radius:3px;padding:4px 6px;font:inherit;font-size:12px;}
              .mp-vizbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:6px 10px;background:#1b1d22;color:#c6ccd6;font-size:12px;}
              #modVizPreset{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;color:#8cff9e;min-width:0;}
              /* Narrow screens: the preset name gets its own row instead
                 of being squeezed to a sliver between the buttons. */
              @media (max-width:600px){#modVizPreset{flex:1 1 100%;}}
              /* Preset search — filters the full library (15,033 names) by
                 substring; results open as a full-width row in the viz bar. */
              .mp-vizsearch{color:#c6ccd6;font-size:12px;display:flex;align-items:center;gap:4px;}
              .mp-vizsearch input{background:#262932;color:#e8ecf1;border:1px solid #000;border-radius:3px;padding:4px 6px;font:inherit;font-size:12px;width:170px;}
              .mp-vizsearch input::placeholder{color:#9aa3b2;}
              .mp-vizsearch input:disabled{opacity:.55;cursor:not-allowed;}
              .mp-vizresults{flex:1 1 100%;background:#101116;border:1px solid #000;border-radius:3px;max-height:220px;overflow-y:auto;}
              .mp-vizresults .mp-vizcount{padding:6px 8px;color:#9aa3b2;font-size:11px;border-bottom:1px solid #23262b;}
              .mp-vizresults button{display:block;width:100%;text-align:left;background:none;border:none;border-bottom:1px solid #23262b;padding:6px 8px;color:#c6ccd6;cursor:pointer;font:inherit;font-size:12px;}
              .mp-vizresults button:hover,.mp-vizresults button.is-active{background:#1e2b22;color:#8cff9e;}
              /* Visualizer skins — picked in the viz bar, independent of
                 the site theme. "Site theme" is the default look above. */
              .mp-vizskin{color:#c6ccd6;font-size:12px;display:flex;align-items:center;gap:4px;cursor:pointer;}
              .mp-vizskin select{background:#262932;color:#e8ecf1;border:1px solid #000;border-radius:3px;padding:4px 6px;font:inherit;font-size:12px;cursor:pointer;}
              #modVizPane[data-vizskin="classic"]{box-shadow:0 0 0 1px #1fae4e;}
              #modVizPane[data-vizskin="classic"] .mp-vizbar{background:#0a0f0a;}
              #modVizPane[data-vizskin="classic"] #modVizPreset{color:#7dff9b;}
              #modVizPane[data-vizskin="amber"]{box-shadow:0 0 0 1px #b97f10;}
              #modVizPane[data-vizskin="amber"] .mp-vizbar{background:#171006;}
              #modVizPane[data-vizskin="amber"] #modVizPreset{color:#ffb000;}
              #modVizPane[data-vizskin="ice"]{box-shadow:0 0 0 1px #2b6f8f;}
              #modVizPane[data-vizskin="ice"] .mp-vizbar{background:#0a1418;}
              #modVizPane[data-vizskin="ice"] #modVizPreset{color:#7dcfff;}
              .mp-skinbar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 10px;background:#141519;border-top:1px solid #000;color:#c6ccd6;font-size:12px;}
              .mp-skin-label{font-weight:700;letter-spacing:.05em;}
              .mp-skinbar select{background:#262932;color:#e8ecf1;border:1px solid #000;border-radius:3px;padding:4px 6px;font:inherit;font-size:12px;cursor:pointer;max-width:220px;}
              #modSkinName{color:#9aa3b2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:220px;}
              #modSkinPreview{width:96px;height:auto;border:1px solid #000;image-rendering:pixelated;}
              /* Winamp skin — CSS vars set by winamp-skin.js on #mod-player. */
              #mod-player.mp-skinned .mp-titlebar{background:var(--skin-title-bg);color:var(--skin-title-text);}
              #mod-player.mp-skinned .mp-lcd{background:var(--skin-lcd-bg);color:var(--skin-lcd-text);}
              #mod-player.mp-skinned .mp-lcd-title{color:var(--skin-lcd-text);}
              #mod-player.mp-skinned .mp-lcd-row2{color:var(--skin-lcd-dim);}
              #mod-player.mp-skinned .mp-lcd-row3{color:var(--skin-lcd-dim);}
              #mod-player.mp-skinned .mp-vu-bar{background:linear-gradient(var(--skin-vu-lo),var(--skin-vu-hi));}
              #mod-player.mp-skinned .mp-controls{background:var(--skin-ctrl-bg);}
              #mod-player.mp-skinned .mp-btn.is-active{background:var(--skin-accent);}
              #mod-player.mp-skinned .mod-file,#mod-player.mp-skinned .mod-queue-item{color:var(--skin-pl-text);}
              #mod-player.mp-skinned .mod-file.is-active,#mod-player.mp-skinned .mod-queue-item.is-active{background:var(--skin-pl-selbg);color:var(--skin-pl-cur);}
              .mp-playlist{background:#17181d;border:1px solid #000;box-shadow:0 0 0 1px #3a3d44;border-radius:4px;overflow:hidden;margin-bottom:12px;}
              .mp-pl-titlebar{display:flex;gap:10px;background:linear-gradient(#3a3f4a,#23262d);color:#e8ecf1;font-weight:700;font-size:12px;letter-spacing:.06em;text-transform:uppercase;padding:6px 10px;}
              .mp-pl-titlebar>span:first-child{flex:none;}
              .mp-pl-titlebar .mp-pl-count{font-weight:400;color:#9aa3b2;text-transform:none;letter-spacing:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}
              #modTree,#modQueue{max-height:320px;overflow-y:auto;background:#101116;}
              #modTree ul.mod-tree-list{list-style:none;margin:0;padding-left:18px;}
              #modTree>ul.mod-tree-list{padding-left:0;}
              .mod-folder,.mod-file,.mod-queue-item{display:flex;width:100%;text-align:left;background:none;border:none;border-bottom:1px solid #23262b;padding:7px 8px;color:#c6ccd6;cursor:pointer;font:inherit;font-size:14px;gap:6px;align-items:baseline;}
              .mod-folder{color:#e8ecf1;font-weight:700;}
              .mod-file:hover,.mod-queue-item:hover,.mod-folder:hover{background:#1e2b22;}
              .mod-file.is-active,.mod-queue-item.is-active{background:#12351c;color:#8cff9e;font-weight:700;}
              .mod-dim{color:#666;display:block;padding:6px 8px;}
              .mod-queue-item .qnum{color:#ffb000;flex:none;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;}
              .mod-queue-item .qname{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}
              .mod-queue-item .g{color:#777;flex:none;font-size:12px;}
              /* Playlist rows wrap the play button + a favorite star. */
              .mod-queue-row{display:flex;align-items:stretch;}
              .mod-queue-row .mod-queue-item{flex:1;min-width:0;}
              .mod-queue-star{background:none;border:none;border-bottom:1px solid #23262b;color:#5a6270;cursor:pointer;padding:0 8px;font-size:14px;flex:none;}
              .mod-queue-star.is-fav{color:#ffd700;}
              .mod-queue-star:hover{color:#8cff9e;}
              .mp-fav-hint{padding:8px 10px;color:#9aa3b2;font-size:12px;}
              /* Module details pane. */
              .mp-details{margin:0 0 12px;padding:8px 10px;background:#101116;border:1px solid #000;border-radius:3px;font-size:13px;}
              .mp-details dt{color:#9aa3b2;font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin-top:6px;}
              .mp-details dt:first-child{margin-top:0;}
              .mp-details dd{margin:2px 0 0;color:#c6ccd6;overflow-wrap:anywhere;}
              .mp-about{margin-top:4px;}
              .mp-about summary{cursor:pointer;color:var(--link);font-size:14px;}
            </style>
            <figure class="hero-asset" style="margin:0 0 14px;">
<picture><source media="(max-width: 800px)" srcset="/assets/hero/hero-34-mod-player-800.jpg"><img src="/assets/hero/hero-34-mod-player.jpg" srcset="/assets/hero/hero-34-mod-player-800.jpg 800w, /assets/hero/hero-34-mod-player.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="FIN-DSP MOD Player - MOD Non-Radio, tracker modules in your browser, send your mods and music" width="1920" height="1080" style="display:block;width:100%;height:auto" /></picture>
</figure>
<div class="mp-window">
              <div class="mp-titlebar"><span class="mp-dot"></span><span>FIN-DSP MOD Non-Radio</span><span class="mp-ver">FIN-DSP MOD Non-Radio · Web Audio</span></div>
              <div class="mp-display">
                <div class="mp-lcd">
                  <div class="mp-lcd-title" id="modTitleWrap"><span id="modTitle">—</span></div>
                  <div class="mp-lcd-row2"><span id="modStatus">No module loaded.</span><span id="modTime" title="Click to toggle elapsed / remaining">0:00</span></div>
                  <div class="mp-lcd-row3"><span id="modInfo">Format: — · Channels: — · Patterns: — · Length: —</span></div>
                  <div class="mp-lcd-row3"><span id="modPos">Position: — · Row: —</span></div>
                </div>
                <div class="mp-vu" id="modVu"></div>
              </div>
              <div class="mp-controls">
                <button type="button" class="mp-btn" id="modPrev" title="Previous track">⏮ Prev</button>
                <button type="button" class="mp-btn" id="modBack" title="Back — one pattern position on the built-in engine, 10 seconds on libopenmpt">⏪ Back</button>
                <button type="button" class="mp-btn" id="modPlay">▶ Play</button>
                <button type="button" class="mp-btn" id="modPause">⏸ Pause</button>
                <button type="button" class="mp-btn" id="modStop">⏹ Stop</button>
                <button type="button" class="mp-btn" id="modFwd" title="Forward — one pattern position on the built-in engine, 10 seconds on libopenmpt">Fwd ⏩</button>
                <button type="button" class="mp-btn" id="modNext" title="Next track">Next ⏭</button>
                <button type="button" class="mp-btn" id="modVizBtn" title="Toggle MilkDrop-style visuals">✦ Visual</button>
                <label class="mp-vol">VOL <input type="range" id="modVol" min="0" max="100" value="80" aria-label="Volume"></label>
                <label class="mp-toggle"><input type="checkbox" id="modShuffle"> Shuffle</label>
                <label class="mp-toggle"><input type="checkbox" id="modRepeat"> Repeat</label>
                <button type="button" class="mp-btn" id="modFavBtn" title="Favorite the track now playing">☆ Favorite</button>
                <button type="button" class="mp-btn" id="modDownload" title="Download the track now playing">⭳ Download</button>
                <button type="button" class="mp-btn" id="modShare" title="Copy a link that opens the player on this track">🔗 Share</button>
              </div>
              <div class="mp-skinbar"><span class="mp-skin-label">Winamp skin</span><select id="modSkinPick" aria-label="Pick a Winamp skin from the skins repo"><option value="">Default player skin</option></select><label class="mp-btn" for="modSkinFile" title="Load a .wsz / .zip skin from your computer">Load .wsz</label><input type="file" id="modSkinFile" accept=".wsz,.zip" style="display:none"><button type="button" class="mp-btn" id="modSkinReset" title="Back to the default player skin">Default</button><span id="modSkinName">Default player skin</span><img id="modSkinPreview" alt="" hidden></div>
            </div>
            <div class="mp-vizpane" id="modVizPane" data-vizskin="site" hidden>
              <canvas id="modVizCanvas" width="640" height="360"></canvas>
              <canvas id="modPmCanvas" width="640" height="360" hidden></canvas>
              <div class="mp-vizbar"><span id="modVizPreset">Visuals off.</span><label class="mp-vizengine">Visualizer <select id="modVizEngine" aria-label="Visualizer engine"><option value="butterchurn">Butterchurn</option><option value="projectm">projectM</option></select></label><button type="button" class="mp-btn" id="modVizPrev" title="Previous visual preset">⏮ Prev preset</button><button type="button" class="mp-btn" id="modVizNext" title="Next visual preset">Next preset ⏭</button><button type="button" class="mp-btn" id="modVizRandom" title="Jump to a random visual preset">⚄ Random</button><label class="mp-vizsearch">Search <input type="search" id="modVizSearch" placeholder="Search presets…" aria-label="Search visual presets" autocomplete="off"></label><label class="mp-toggle"><input type="checkbox" id="modVizShuffle"> Shuffle presets</label><label class="mp-vizskin">Skin <select id="modVizSkin" aria-label="Visualizer skin"><option value="site">Site theme</option><option value="classic">Winamp Classic</option><option value="amber">Amber</option><option value="ice">Ice</option></select></label><button type="button" class="mp-btn" id="modVizFull" title="Fullscreen visuals">⛶ Fullscreen</button><div class="mp-vizresults" id="modVizSearchResults" hidden></div></div>
            </div>
            <div class="mp-playlist">
              <div class="mp-pl-titlebar"><span>FIN-DSP MOD Non-Radio — hosted library</span><span class="mp-pl-count" id="modTreeNote">Loading library…</span></div>
              <p class="art-note" style="padding:8px 10px 0;">The library lives in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo and plays like a radio station: pick a track and it auto-advances to the next one, shuffled if you like. The file list below is read live from the repo, so modules added to the repo show up here without a page rebuild. Starter set: 12 Public Domain modules from Mod Archive, composers credited. Click any track — it starts playing.</p>
              <div id="modTree"></div>
              <div class="mp-pl-titlebar"><span>★ Favorites</span><span class="mp-pl-count" id="modFavCount">No favorites yet</span></div>
              <div id="modFavList"></div>
              <div class="mp-pl-titlebar"><span>Playlist</span><span class="mp-pl-count">Click a track to play it</span></div>
              <div id="modQueue"></div>
            </div>
            <h3 style="margin:16px 0 6px;">Module details</h3>
            <dl class="mp-details" id="modDetails"><dt>Track</dt><dd>No module loaded.</dd></dl>
            <h3 style="margin:16px 0 6px;">Play a file from your computer</h3>
            <div id="dropZone" style="border:2px dashed var(--line); padding:22px 14px; text-align:center; margin:10px 0;">
              <p style="margin:0 0 8px;"><b>Drop a .mod, .s3m or .xm file here</b></p>
              <p class="art-note" style="margin:0 0 10px;">or</p>
              <label class="btn" for="modFile" style="margin-top:0; cursor:pointer;">Choose a file</label>
              <input type="file" id="modFile" accept=".mod,.s3m,.xm,.MOD,.S3M,.XM" style="display:none;" />
            </div>
            <p class="art-note">Local files play on the built-in engine (.mod, .s3m, .xm only). For .it and the other formats, use the hosted library above.</p>
            <details class="mp-about">
              <summary>About this player</summary>
              <p class="art-note">Pick a track below and it plays — nothing to load first, just like Winamp: click a name in the library, or hit Play and the first track starts. Back / Forward seek within the playing track — one pattern position on the built-in engine, 10 seconds on libopenmpt. Repeat loops the current track (radio auto-advance pauses while Repeat is on). Click the time readout to toggle elapsed / remaining. The ✦ Visual button opens MilkDrop-style visuals driven by the playing track — it is also the on/off toggle. Prev / Next step through presets, Random jumps to one, Shuffle presets picks them at random like Winamp, and the Skin picker dresses the visualizer separately from the site theme. Winamp skins: pick one from the FIN-DSP/fin-dsp-skins repo in the Winamp skin picker, or load a .wsz from your computer — the player keeps its own transport and engines and just wears the skin's colors. QMMP skins are the same .wsz format. A FIN-DSP MOD Non-Radio strip sits between the masthead and the nav on every page: click it to cycle Off → Visualizer → Spectrum analyzer. It shows what's playing even after you navigate away; tap the title to come back to the player. The music keeps playing while you move between pages — the player never reloads, so a track carries across the whole site, and the strip's Play and Next buttons work from any page.</p>
              <p class="art-note">Two engines: the built-in player handles .MOD, .S3M and .XM; libopenmpt (WASM, vendored on this site) handles .IT, .STM, .669, .ULT, .FAR, .MDL, .DMF, .DBM, .AMF, .MED, .MTM, .OKT and .MPTM. Nothing is uploaded: local files play locally in your browser.</p>
              <p class="art-note">Player code: webaudio-mod-player by Noora Halme et al., MIT licence — <a href="https://github.com/electronoora/webaudio-mod-player" target="_blank" rel="noopener">electronoora/webaudio-mod-player</a>, vendored here under assets/js/modplayer/. libopenmpt (WASM) vendored here under assets/js/openmpt/ from the <a href="https://github.com/demozoo/cowbell" target="_blank" rel="noopener">Cowbell project</a> (MIT); libopenmpt itself is BSD licensed. Visuals: butterchurn 2.6.7 (MIT) with 14 presets from butterchurn-presets 2.4.7, vendored under assets/js/butterchurn/. No CDN — all engines load from this site. Renoise .xrns files are not tracker modules a browser can play (zipped XML + samples, a modern DAW format) and are not supported.</p>
            </details>
          </div>
        </section>

<section class="module" id="mod-player-tech" aria-label="How the FIN-DSP MOD Player works">
  <div class="module-title">How the FIN-DSP MOD Player Works</div>
  <div class="module-body">
    <p>A tracker module is not a recording. It is the song itself — patterns, notes, effects and samples packed into one small file — and the FIN-DSP MOD Player performs it live in your browser, the way a tracker would. Nothing is streamed as audio and nothing is emulated hardware: the module is decoded and mixed in real time with the Web Audio API, so what you hear is the pattern data playing, row by row, channel by channel.</p>
    <p><b>Two engines, one player.</b> The built-in engine handles .MOD, .S3M and .XM directly, including files you drop onto the page from your own computer. For .IT and the wider family — .STM, .669, .ULT, .FAR, .MDL, .DMF, .DBM, .AMF, .MED, .MTM, .OKT and .MPTM — the player switches to libopenmpt, the OpenMPT playback library compiled to WebAssembly (WASM) and vendored on this site. Both engines load from fin-dsp.github.io itself — no CDN, no third-party player, no upload: a file you drop in never leaves your machine.</p>
    <p><b>The library is live.</b> The hosted FIN-DSP MOD Non-Radio library lives in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo, and the playlist above is read from that repo when the page loads. Modules added to the repo appear in the player without the page being rebuilt. Pick a track and it plays like a radio station — auto-advancing to the next module, shuffled if you want, with favorites, share links and download for the track now playing.</p>
    <p><b>It keeps playing across the site.</b> A FIN-DSP MOD Non-Radio strip sits between the masthead and the nav on every page. Start a module here, move to another page, and the music carries on — the player never reloads. The strip cycles Off, Visualizer and Spectrum analyzer, and its Play and Next controls work from anywhere on the site.</p>
    <p><b>Visuals and skins.</b> The Visual button opens MilkDrop-style visuals driven by the playing track (Butterchurn, with projectM as the alternate engine), with preset search, shuffle and fullscreen. The player also wears classic Winamp / QMMP .wsz skins — pick one from the FIN-DSP skins repo or load your own — while keeping its own transport and engines underneath.</p>
    <p>Player code: webaudio-mod-player (MIT) and libopenmpt (BSD, via the Cowbell project, MIT), vendored on this site. Renoise .xrns files are a modern DAW format, not tracker modules a browser can play, and are not supported.</p>
    <h3 style="margin:16px 0 6px;">Send your mods / music</h3>
    <p>Want your module in the FIN-DSP MOD Non-Radio library? Send it in. Email your .MOD, .S3M, .XM, .IT or other tracker module to <a href="mailto:findsp.audio@gmail.com?subject=FIN-DSP%20MOD%20Player%20-%20module%20submission">findsp.audio@gmail.com</a> with the track title, your artist name exactly as you want it credited, and a line confirming it is your own work (or that you have permission) and that FIN-DSP may host and stream it in the player. Accepted modules are added to the hosted library with composer credit, and show up in the playlist above for everyone.</p>
    <p>Only send music you have the rights to share. If a module in the library is yours and you want it credited differently or removed, email the same address and it will be sorted.</p>
  </div>
</section>
