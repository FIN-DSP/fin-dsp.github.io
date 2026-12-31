---
title: "Schism Tracker"
layout: "portal"
---
<div class="portal-head">
<span class="portal-logo"><img src="https://ctp-magazine.github.io/ctp-magazine-images/images/fin-dsp/tracker-logos/schism.png" alt="Schism Tracker logo" loading="eager" decoding="async"></span>
<span class="portal-name">Schism Tracker</span>
<span class="portal-rank">#5</span>
<span class="portal-tag">2003–present · Impulse Tracker, faithfully rebuilt for modern machines</span>
</div>
<p>A free, open-source reimplementation of Impulse Tracker. Same keyboard-centred workflow and look, running on Windows, macOS, Linux and more. Reads and writes .it and .s3m.</p>
<h2>History</h2>
<p>Schism Tracker began when Storlek started studying Impulse Tracker's design in 2002, noting subtle details of how it worked. Posts on the ModPlug forums about rewriting Impulse Tracker were met with ridicule — "it can't be done," they said. Version 0.031a arrived in July 2003, little more than a player with primitive editing; the first more-or-less usable version, 0.15a, came in December 2004. From 2005 through 2009 Mrs. Brisby did most of the development, adding MIDI support, mouse support and disk writing; Storlek took over again in 2009 and incrementally rewrote much of the code through 2015. In 2016 the project moved to GitHub under shared maintainership, and it has been developed there since — the latest build is 20261102, November 2026.</p>
<p>It was written by Storlek and Mrs. Brisby, with player code from ModPlug by Olivier Lapicque, and it is based on Impulse Tracker by Jeffrey Lim. It is the living continuation of Impulse Tracker: the same interface, the same keyboard, the same .it format — on machines Impulse Tracker itself never ran on.</p>
<h2>Versions</h2>
<ul>
<li><b>0.031a</b> — July 2003. First release; mostly a player.</li>
<li><b>0.1a</b> — 2004.</li>
<li><b>0.15a</b> — December 2004. First more-or-less usable version.</li>
<li><b>0.2a</b> — 2005.</li>
<li><b>0.5rc1</b> — 2006.</li>
<li><b>Dated builds</b> — 2009–2012.</li>
<li><b>20170910</b> — 2017.</li>
<li><b>20190805</b> — 2019.</li>
<li><b>20121201 / 20221201</b> — 2022.</li>
<li><b>20240909</b> — 2024.</li>
<li><b>20261102</b> — November 2026, current.</li>
</ul>
<h2>Formats</h2>
<ul>
<li><b>.it, .s3m</b> — saves modules in both formats.</li>
<li><b>.mod</b> — loads.</li>
<li><b>Samples:</b> ITS, S3I, AIFF, AU, WAV and RAW.</li>
<li><b>Instruments:</b> .iti.</li>
</ul>
<h2>DAW workflow</h2>
<p>Schism Tracker is a faithful Impulse Tracker rebuild, so it has no plugin hosting and no DAW integration of its own — it has MIDI support, and that is the bridge. Compose in .it, then render to WAV or open the module in OpenMPT, which reads .it natively and hosts VST plugins, and finish in a DAW from there. The .it files it writes also play in the FIN-DSP library through libopenmpt, so a song written in Schism Tracker can be heard in the browser with no conversion.</p>
<h2>Tips</h2>
<ul>
<li>Learn the keyboard: Schism Tracker is built to be driven almost entirely from the keyboard, like Impulse Tracker was — that is still the fastest way to use it.</li>
<li>Use new note actions deliberately: note cut, note off and note fade are what give IT instruments their expressive envelopes — they are the difference between an XM-style instrument and an IT one.</li>
<li>Save as .it, not .s3m, when you want the full instrument model: .it carries the envelopes, filters and note actions that .s3m cannot.</li>
<li>Test in the player: .it files play in the FIN-DSP library through libopenmpt, so a module written in Schism Tracker can be heard in the browser with no conversion.</li>
</ul>
<h2>In the <strong>FIN-DSP</strong> library</h2>
<p>Schism Tracker's formats are well represented: <b>318 .it, 19 .s3m and 840 .mod modules</b> — 2,007 tracks in all, alongside 753 .xm, 40 .med, 24 .mptm, 9 .mmd, 3 .dbm and 1 .mtm. Every .it plays in the <a href="/mod-player.html">Mod Player</a> through libopenmpt; the full collection lives in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo.</p>
<h2>News / RSS</h2>
<p>Schism Tracker's releases are published on GitHub: <a href="https://github.com/schismtracker/schismtracker/releases.atom" target="_blank" rel="noopener">Schism Tracker releases (Atom feed)</a> (verified live; latest build 20261102, November 2026). The official site is <a href="http://schismtracker.org/" target="_blank" rel="noopener">schismtracker.org</a>. For tracker-scene news in general, the Mod Archive news page at <a href="https://modarchive.org/news.php" target="_blank" rel="noopener">modarchive.org/news.php</a> is the community hub — it is a web page, not an RSS feed; the Mod Archive publishes no feed.</p>
<div class="portal-links">
<a href="http://schismtracker.org/" target="_blank" rel="noopener">Official site — schismtracker.org</a>
<a href="https://github.com/schismtracker/schismtracker" target="_blank" rel="noopener">Source and releases on GitHub</a>
<a href="/trackers/impulse-tracker/">Impulse Tracker — the original</a>
<a href="/trackers/">← Back to Trackers</a>
</div>
