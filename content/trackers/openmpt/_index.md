---
title: "OpenMPT"
layout: "portal"
---
<div class="portal-head">
<span class="portal-logo"><img src="https://ctp-magazine.github.io/ctp-magazine-images/images/fin-dsp/tracker-logos/openmpt.png" alt="OpenMPT logo" loading="eager" decoding="async"></span>
<span class="portal-name">OpenMPT</span>
<span class="portal-rank">#2</span>
<span class="portal-tag">1997–present · the broadest traditional tracker — MOD, XM, IT, S3M and VST</span>
</div>
<p>Open-source tracker for Windows, descended from ModPlug Tracker. Edits .mod, .xm, .it, .s3m and its own .mptm natively — and its libopenmpt playback library is the engine that powers the FIN-DSP player itself.</p>
<h2>Talk OpenMPT</h2>
<p>The FIN-DSP OpenMPT forum is open in Community — 13 sections from Help and Questions and Technical Documents to General Chatter, Free Music Downloads, Development Corner and the French MPT-FR boards. <a href="/community/?group=openmpt">Open the OpenMPT forum</a> to read and join in; signing in with GitHub is all it takes.</p>
<h2>History</h2>
<p>OpenMPT began as MOD Plugin, a browser plug-in for playing module files, written by Olivier Lapicque. From it grew ModPlug Player and ModPlug Tracker, first released in September 1997 — one of the first trackers for Windows, letting musicians open FastTracker and Impulse Tracker modules in an ordinary window instead of rebooting into DOS. In December 1999 Lapicque sent the playback code to Kenton Varda for an XMMS plugin, and in 2001 that code was split off as libmodplug. With no time to continue, Lapicque released the whole ModPlug Tracker source under an open-source licence in January 2004, and a group of tracker musicians and programmers took it up as OpenMPT.</p>
<p>The project has been in continuous development since, relicensed from GPL to BSD in 2009 and going 64-bit in 2014. Its playback core, libopenmpt, is developed in the same repository and ships in players everywhere — FFmpeg includes a libopenmpt-based module decoder, and it is the engine the FIN-DSP player uses for .it and the rest of the extended formats.</p>
<h2>Versions</h2>
<ul>
<li><b>ModPlug Tracker 1.16</b> — 2001. Last version under Lapicque; 1.12 (2000) added VST support, stereo samples and a new resampling mode.</li>
<li><b>OpenMPT 1.17</b> — the community continuation; relicensed from GPL to BSD in May 2009.</li>
<li><b>1.18</b> — 2010.</li>
<li><b>1.20</b> — 2012.</li>
<li><b>1.23</b> — 2014. First 64-bit edition, able to use 64-bit VST plugins.</li>
<li><b>1.25</b> — 2015.</li>
<li><b>1.28</b> — 2018.</li>
<li><b>1.30</b> — 2021.</li>
<li><b>1.32</b> — 2025, current line (1.32.12.00, October 2026).</li>
</ul>
<h2>Formats</h2>
<ul>
<li><b>.mod, .xm, .it, .s3m, .mptm</b> — native editing. .mptm is OpenMPT's own extended format.</li>
<li><b>Loads:</b> .669, .stm, .ult, .far, .mdl, .dmf, .dbm, .amf, .med, .mtm, .okt and more — the broadest format support of any traditional tracker.</li>
<li><b>Renders:</b> WAV, and module export back to the classic formats.</li>
</ul>
<h2>DAW workflow</h2>
<p>OpenMPT hosts VST plugins directly in the tracker — instruments and effects on any channel — with ASIO output, a plugin bridge for mixing 32-bit and 64-bit plugins, and MIDI in and out. The practical workflow is to compose in the tracker with VST instruments, then render to WAV stems for mixing in a DAW, or keep the whole song in OpenMPT and render the master. Its .mptm format carries plugin and tuning data the classic formats cannot, and libopenmpt lets other software — including the FIN-DSP player — play OpenMPT modules faithfully.</p>
<h2>Tips</h2>
<ul>
<li>Use .mptm when you need plugins: the classic .it and .xm formats cannot store VST settings, so save as .mptm while composing and export to .it only when you need a classic-format file.</li>
<li>Learn the pattern shortcuts: OpenMPT's keyboard layout is close to Impulse Tracker and FastTracker, and the channel split and note-repeat commands make fast editing possible without touching the mouse.</li>
<li>Check playback in libopenmpt: the FIN-DSP player runs your modules through the same libopenmpt core OpenMPT uses, so a file that plays right there plays right in OpenMPT.</li>
<li>Use the tuning editor: OpenMPT supports custom tunings per instrument — useful for microtonal work that the classic formats cannot express.</li>
</ul>
<h2>In the FIN-DSP library</h2>
<p>OpenMPT reads more of the library than any other tracker on this page: <b>840 .mod, 753 .xm, 318 .it, 19 .s3m, 40 .med, 24 .mptm, 9 .mmd, 3 .dbm and 1 .mtm</b> — 2,007 tracks in all. Every one of those formats plays in the <a href="/mod-player.html">Mod Player</a> through libopenmpt, OpenMPT's own playback library; the full collection lives in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo.</p>
<h2>News / RSS</h2>
<p>OpenMPT's own site publishes no feed — openmpt.org/feed and /news both return 404. The live feed is the project's releases on GitHub: <a href="https://github.com/OpenMPT/openmpt/releases.atom" target="_blank" rel="noopener">OpenMPT releases (Atom feed)</a> (verified live; the same repository carries libopenmpt). The official site is <a href="https://openmpt.org/" target="_blank" rel="noopener">openmpt.org</a>. For tracker-scene news in general, the Mod Archive news page at <a href="https://modarchive.org/news.php" target="_blank" rel="noopener">modarchive.org/news.php</a> is the community hub — it is a web page, not an RSS feed; the Mod Archive publishes no feed.</p>
<div class="portal-links">
<a href="/community/?group=openmpt">FIN-DSP OpenMPT forum</a>
<a href="https://openmpt.org/" target="_blank" rel="noopener">Official site — openmpt.org</a>
<a href="https://github.com/OpenMPT/openmpt" target="_blank" rel="noopener">Source and releases on GitHub</a>
<a href="/trackers/">← Back to Trackers</a>
</div>
