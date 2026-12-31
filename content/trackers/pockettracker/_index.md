---
title: "PocketTracker"
layout: "portal"
---
<div class="portal-head">
<span class="portal-logo"><img src="https://ctp-magazine.github.io/ctp-magazine-images/images/fin-dsp/tracker-logos/pockettracker.png" alt="PocketTracker logo" loading="eager" decoding="async"></span>
<span class="portal-name">PocketTracker</span>
<span class="portal-rank">RISING</span>
<span class="portal-tag">2025–present · free open-source tracker for small screens</span>
</div>
<p>PocketTracker is a free, open-source music tracker for small screens — a retro gaming handheld, a smartphone, or your desktop. It carries on the spirit of LSDJ and LittleGPTracker (LGPT): songs built from chains, phrases and instruments, on eight stereo tracks. One codebase and one 640×480 interface serve Android, Linux handhelds, Linux desktop and Windows, with the same sound and the same project files everywhere.</p>
<h2>History</h2>
<p>PocketTracker is built by conanizer as a portable C++17 project — one audio engine across Android, Linux handhelds, Linux desktop and Windows. It is developed with AI assistance, which the README states openly. It runs on gaming handhelds with physical buttons (a PortMaster port for aarch64 firmwares such as ArkOS, muOS, JELOS, Knulli and ROCKNIX; an OnionOS port for the Miyoo Mini and Mini Plus; a NextUI pak for the TrimUI Brick, Brick Pro and Smart Pro), on phones with an on-screen control layout, and on desktop. It is GPL-3.0-or-later, available on F-Droid, and still in public beta with frequent releases.</p>
<h2>Versions</h2>
<ul>
<li><b>0.9.9.3 (21 Nov 2026)</b> — MACRO instrument type with 47 Mutable Instruments Braids models.</li>
<li><b>0.9.9.4 (25 Nov 2026)</b> — bug-fix release; built-in themes, reverbs, delays, scales and grooves moved inside the app.</li>
<li><b>0.9.9.5 (9 Dec 2026)</b> — current public beta at last check: new FM instrument (6, 4 and 2 operator modes, 467 built-in patches), NextUI pak for TrimUI Brick / Brick Pro / Smart Pro, theme randomizer, reworked EQ.</li>
</ul>
<h2>Formats</h2>
<ul>
<li><b>Tracker patterns</b> — songs, chains, phrases and instruments; eight stereo tracks; per-step effects, envelopes and modulation.</li>
<li><b>Five instrument types:</b> sampler, SoundFont player, FM synth, MACRO synth (Braids models), external MIDI.</li>
<li><b>Sampler:</b> loads WAV, MP3, FLAC, OGG, Opus and M4A; sample editor with trimming, slicing, repitching and time stretch; can sample from video (extract audio from screen recordings).</li>
<li><b>Samples:</b> SF2/SF3 SoundFonts; FM patches read from DX7, TX81Z, OPM, OPN and OPL files.</li>
<li><b>Exports:</b> WAV mixes or separate track stems.</li>
</ul>
<h2>DAW workflow</h2>
<p>PocketTracker is a standalone tracker for handhelds and phones, not a plugin — the DAW workflow is export-based. Finish a song on the handheld, export it as a WAV mix or as separate track stems, and mix or arrange those stems in your desktop DAW. The FM instrument reads classic DX7, TX81Z, OPM, OPN and OPL patch files, so patches from the FM world travel with the song (the song keeps its own copy of the patch). External MIDI instruments let a PocketTracker pattern drive hardware synths, and the same project files open on desktop, so a song started on a handheld continues on a computer.</p>
<h2>Tips</h2>
<ul>
<li><b>Learn the button layout before a session.</b> PocketTracker is made for gaming handhelds with physical buttons — the on-screen layout exists for phones, but muscle memory on the handheld is the fast path.</li>
<li><b>Use the FM instrument's factory patches.</b> 467 built-in patches across the 6, 4 and 2 operator modes give you a full FM palette without programming an operator.</li>
<li><b>Sample from video.</b> Pull audio out of a screen recording to grab a sound you heard — the sampler's slicing and time stretch do the rest.</li>
<li><b>Export stems, not just the mix.</b> Eight stereo tracks export separately, so the desktop mix can fix a balance the handheld speakers hid.</li>
</ul>
<h2>In the <strong>FIN-DSP</strong> library</h2>
<p>PocketTracker does not import classic module files, so the FIN-DSP library is listening and study material: <b>2,007 tracks</b> — .mod 840, .xm 753, .it 318, .med 40, .mptm 24, .s3m 19, .mmd 9, .dbm 3, .mtm 1. The library's .mod tracks are the closest relatives — four-channel songs in the LSDJ lineage PocketTracker carries on. Open them in the <a href="/mod-player.html">Mod Player</a>, or browse the files in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo.</p>
<h2>News / RSS</h2>
<p>PocketTracker has no blog or feed of its own. The releases feed is the news source:</p>
<ul>
<li><a href="https://github.com/conanizer/pockettracker/releases.atom" target="_blank" rel="noopener">PocketTracker releases on GitHub (Atom feed)</a> — every version with full release notes, including 0.9.9.5 (9 Dec 2026).</li>
<li><a href="https://conanizer.github.io/pockettracker/" target="_blank" rel="noopener">PocketTracker homepage</a> — project page (no feed).</li>
</ul>
<div class="portal-links">
<a href="/community/pockettracker/">PocketTracker portal</a>
<a href="https://github.com/conanizer/pockettracker" target="_blank" rel="noopener">Official site — PocketTracker on GitHub</a>
<a href="https://f-droid.org/packages/com.conanizer.pockettracker/" target="_blank" rel="noopener">PocketTracker on F-Droid</a>
<a href="/trackers/">← Back to Trackers</a>
</div>
