---
title: "MilkyTracker"
layout: "portal"
---
<div class="portal-head">
<span class="portal-logo"><img src="https://ctp-magazine.github.io/ctp-magazine-images/images/fin-dsp/tracker-logos/milkytracker.png" alt="MilkyTracker logo" loading="eager" decoding="async"></span>
<span class="portal-name">MilkyTracker</span>
<span class="portal-rank">#3</span>
<span class="portal-tag">2005–present · FastTracker II, rebuilt for every platform</span>
</div>
<p>Open-source, multi-platform tracker compatible with FastTracker II modules — .xm and .mod with a built-in sample editor and synthesizer. The closest modern way to write XM files, and the most widely used classic-format tracker today.</p>
<h2>Talk MilkyTracker</h2>
<p>The FIN-DSP MilkyTracker forum is open in Community — 9 sections from News and Support to Community, Tracks &amp; Songs, Bug Reports and Feature Requests. <a href="/community/?group=milkytracker">Open the MilkyTracker forum</a> to read and join in; signing in with GitHub is all it takes.</p>
<h2>History</h2>
<p>MilkyTracker's core, MilkyPlay, has been in development since the mid-1990s, originally as a Digitrakker .MDL player. A decade later, Peter "pailes" Barth turned it into a full tracker, first for the Pocket PC — the goal was to bring tracking to handhelds — and then for every desktop and portable platform going. It was built from the start as a faithful FastTracker II clone: the interface, the keyboard commands and the XM format are essentially FT2's, with extras for chiptune waveforms and better sample handling, and special playback modes for improved Amiga ProTracker 2/3 compatibility.</p>
<p>It calls itself a second-generation tracker and means it: there are no plans to add modern features that would break compatibility with FastTracker. That discipline is why it is still the standard tool for writing XM files in the demoscene and the chiptune scene, and why it runs on everything from Windows and macOS to AmigaOS, Haiku and a Pocket PC.</p>
<h2>Versions</h2>
<ul>
<li><b>0.90.x</b> — 2005–2013. Early releases, Pocket PC first, then desktop.</li>
<li><b>1.0.0</b> — 2017.</li>
<li><b>1.01</b> — 2017.</li>
<li><b>1.02</b> — 2018.</li>
<li><b>1.03</b> — 2020.</li>
<li><b>1.04</b> — 2023.</li>
<li><b>1.05</b> — November 2024.</li>
<li><b>1.06</b> — 2025, current.</li>
</ul>
<h2>Formats</h2>
<ul>
<li><b>.xm, .mod</b> — reads and writes; the formats it exists to serve.</li>
<li><b>.xi</b> — FastTracker II instruments, loads and saves.</li>
<li><b>Imports:</b> a wide range of legacy module formats, replayed in an FT2 environment.</li>
<li><b>Renders:</b> .wav.</li>
</ul>
<h2>DAW workflow</h2>
<p>MilkyTracker is a tracker, not a DAW host — it has no VST support and no plugin hosting. The workflow is the classic one: compose the module in MilkyTracker, then render to WAV and finish it in a DAW, or open the .xm in OpenMPT or Renoise, both of which load XM natively and host plugins. It does support basic velocity-sensitive MIDI note input, so a keyboard can drive note entry while composing. Its ProTracker playback modes also make it the right tool for writing Amiga-compatible .mod files on a modern machine.</p>
<h2>Tips</h2>
<ul>
<li>Think in instruments, not samples: XM's step over MOD is the instrument — several samples mapped across the keyboard with volume and panning envelopes. Build real instruments and the format opens up.</li>
<li>Use the ProTracker playback modes when writing for the Amiga: they make a .mod sound the way it would on real ProTracker hardware instead of the way FT2 would play it.</li>
<li>Keep it FT2-faithful: MilkyTracker deliberately stays a second-generation tracker, so a module written in it plays the same in FastTracker II, OpenMPT and the FIN-DSP player.</li>
<li>Use the built-in sample editor and synthesizer: the synth generates chiptune waveforms in place, so you can build a sound without leaving the tracker.</li>
</ul>
<h2>In the FIN-DSP library</h2>
<p>MilkyTracker's two formats are the two biggest in the library: <b>753 .xm and 840 .mod modules</b> — 2,007 tracks in all, alongside 318 .it, 19 .s3m, 40 .med, 24 .mptm, 9 .mmd, 3 .dbm and 1 .mtm. Every .xm and .mod plays in the <a href="/mod-player.html">Mod Player</a>; the full collection lives in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo.</p>
<h2>News / RSS</h2>
<p>MilkyTracker's releases are published on GitHub: <a href="https://github.com/milkytracker/MilkyTracker/releases.atom" target="_blank" rel="noopener">MilkyTracker releases (Atom feed)</a> (verified live; latest v1.06). The official site is <a href="https://milkytracker.org/" target="_blank" rel="noopener">milkytracker.org</a>, with the manual at <a href="https://milkytracker.org/docs/manual/MilkyTracker.html" target="_blank" rel="noopener">milkytracker.org/docs/manual</a>. For tracker-scene news in general, the Mod Archive news page at <a href="https://modarchive.org/news.php" target="_blank" rel="noopener">modarchive.org/news.php</a> is the community hub — it is a web page, not an RSS feed; the Mod Archive publishes no feed.</p>
<div class="portal-links">
<a href="/community/?group=milkytracker">FIN-DSP MilkyTracker forum</a>
<a href="https://milkytracker.org/" target="_blank" rel="noopener">Official site — milkytracker.org</a>
<a href="https://github.com/milkytracker/MilkyTracker" target="_blank" rel="noopener">Source and releases on GitHub</a>
<a href="/trackers/">← Back to Trackers</a>
</div>
