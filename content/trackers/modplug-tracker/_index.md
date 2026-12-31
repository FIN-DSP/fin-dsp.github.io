---
title: "ModPlug Tracker"
layout: "portal"
---
<div class="portal-head">
<span class="portal-name">ModPlug Tracker</span>
<span class="portal-rank">#11</span>
<span class="portal-tag">1997–2004 · the bridge from DOS to Windows — and the root of OpenMPT</span>
</div>
<p class="portal-note">ModPlug Tracker never had a logo — only its Windows window and toolbar. The name above is set in Orbitron, the FIN-DSP house type, in place of a mark that never existed.</p>
<h2>History</h2>
<p>ModPlug Tracker was written by Olivier Lapicque. It began with ModPlugin, a mid-1990s browser plugin that let web pages play module files; from it came ModPlug Player, and then ModPlug Tracker, the first major Windows tracker. Where the DOS trackers demanded a reboot into DOS, ModPlug opened the same .mod, .xm, .it and .s3m files inside an ordinary window, with a toolbar, context menus and a side tree for dragging samples between songs.</p>
<p>Version 1.12 added VST plugin support, stereo samples and MP3 export; 1.16 added ASIO output in 2001. In January 2004 Lapicque released the tracker's source code under an open-source licence, and the community continued it — first as the experimental "Wild" branch (2.00, February 2004, with enhanced VST support and 255 channels), then as OpenMPT, which is still actively developed today. ModPlug's playback code had a second life in libmodplug, the library that for years let Linux players and GStreamer play modules — and its direct descendant, libopenmpt, is the engine that powers the FIN-DSP player itself.</p>
<h2>Versions</h2>
<ul>
<li><b>Alpha 5</b> — January 1998. First public tracker release.</li>
<li><b>1.09</b> — 2000.</li>
<li><b>1.16</b> — 2001. ASIO output, XM stereo samples.</li>
<li><b>"Wild" 2.00</b> — 2004. Experimental branch: enhanced VST support, 255 channels.</li>
</ul>
<p>Open source followed in January 2004; the line continues as OpenMPT — see the <a href="/trackers/openmpt/">OpenMPT portal</a>.</p>
<h2>Formats</h2>
<ul>
<li><b>.mod, .xm, .it, .s3m</b> — all edited natively, the first tracker to treat the four classic formats as equals.</li>
</ul>
<h2>DAW workflow</h2>
<p>ModPlug Tracker was the first tracker to behave like a DAW citizen: VST plugin hosting (from 1.12, enhanced in the Wild branch), ASIO output, MIDI in and out, and a native Windows interface that sat alongside other audio software instead of replacing the machine. That is the workflow its heir OpenMPT still offers today — VST hosting, ASIO, a plugin bridge and MIDI — so the practical route is OpenMPT: open the same modules, host the same plugins, render to WAV, FLAC or MP3.</p>
<h2>Tips</h2>
<ul>
<li>Use the file tree: ModPlug's side panel for dragging samples and instruments between songs was new in 1998 and is still the fastest way to build a sound library across modules.</li>
<li>Pick the format for the audience: IT for sharing (it holds the most information), MOD or XM only when the target demands them — and re-open and listen to a finished MOD, because the file cannot store which playback quirks it needs.</li>
<li>Keep plugin use modest in old modules: VST hosting in the Wild branch was experimental, and heavy plugin chains in a 2004-era module may not reproduce in modern OpenMPT.</li>
<li>For playback fidelity, OpenMPT's compatibility settings let you emulate the playback quirks of ProTracker, FastTracker 2, Scream Tracker 3 and Impulse Tracker on request.</li>
</ul>
<h2>In the <strong>FIN-DSP</strong> library</h2>
<p>ModPlug Tracker wrote all four classic formats, and the library holds all of them: <b>840 .mod, 753 .xm, 318 .it and 19 .s3m</b> modules, plus 24 .mptm files — the descendant format of its heir OpenMPT — out of 2,007 tracks in all. Browse and play them in the <a href="/mod-player.html">Mod Player</a>; the full collection lives in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo.</p>
<h2>News / RSS</h2>
<p>ModPlug Tracker itself has no live feed — development ended in 2004 and the code went open source. The living continuation is OpenMPT, whose site is <a href="https://openmpt.org/" target="_blank" rel="noopener">openmpt.org</a> (verified live). OpenMPT publishes no RSS feed that could be verified — its news is on its front page — so for tracker-scene news in general, the Mod Archive news page at <a href="https://modarchive.org/news.php" target="_blank" rel="noopener">modarchive.org/news.php</a> is the community hub — it is a web page, not an RSS feed; the Mod Archive publishes no feed.</p>
<div class="portal-links">
<a href="https://openmpt.org/" target="_blank" rel="noopener">OpenMPT — the living continuation</a>
<a href="/trackers/">← Back to Trackers</a>
</div>
