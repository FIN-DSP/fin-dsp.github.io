---
title: "Impulse Tracker"
layout: "portal"
---
<div class="portal-head">
<span class="portal-name">Impulse Tracker</span>
<span class="portal-rank">#7</span>
<span class="portal-tag">1995–1999 · the final classic DOS tracker — 64 channels, IT format</span>
</div>
<p class="portal-note">Impulse Tracker never had a logo — only its DOS title screen. The name above is set in Orbitron, the FIN-DSP house type, in place of a mark that never existed.</p>
<h2>History</h2>
<p>Impulse Tracker was written by Jeffrey Lim and released on Christmas Day 1995. It was the last of the great DOS trackers, and the most advanced of them: 64 channels, resonant filters, new note actions (note cut, note off, note fade), compressed samples, and a sophisticated multisample instrument model with volume and panning envelopes. Its interface took cues from Scream Tracker 3, its instrument model from FastTracker II — and it pushed both further.</p>
<p>The .it format it introduced is still a standard today: OpenMPT, Schism Tracker, MilkyTracker and libopenmpt all read and write it, and it is the format the FIN-DSP player handles through its libopenmpt engine. Development stopped with version 2.14 in September 1997; a final patch, patch 5, followed in April 1999. Lim later released the source code, and the tracker lives on through Schism Tracker, a faithful open-source reimplementation.</p>
<h2>Versions</h2>
<ul>
<li><b>1.0</b> — December 1995. First release.</li>
<li><b>2.00</b> — June 1996. New instrument format.</li>
<li><b>2.03–2.06</b> — 1996. Mouse support, interpolation, volume and pan swing.</li>
<li><b>2.11–2.13</b> — 1997.</li>
<li><b>2.14</b> — September 1997. Final public release.</li>
<li><b>Patch 5</b> — April 1999. Final patch.</li>
</ul>
<h2>Formats</h2>
<ul>
<li><b>.it</b> — native. 64 channels, instruments with envelopes and filters, compressed samples.</li>
<li><b>.s3m</b> — loads and saves.</li>
<li><b>.mod, .xm</b> — loads.</li>
</ul>
<h2>DAW workflow</h2>
<p>Impulse Tracker is a DOS program with no MIDI and no DAW integration — it was written before that idea existed. The practical route today is Schism Tracker, which keeps the same keyboard-centred workflow on modern machines: compose in .it, then render to WAV or export the module and finish it in a DAW, or open the .it directly in OpenMPT, which reads the format natively and hosts VST plugins.</p>
<h2>Tips</h2>
<ul>
<li>Learn the keyboard: Impulse Tracker was built to be driven almost entirely from the keyboard, and that is still the fastest way to use it — in the original or in Schism Tracker.</li>
<li>Use new note actions deliberately: note cut, note off and note fade are what give IT instruments their expressive envelopes — they are the difference between an XM-style instrument and an IT one.</li>
<li>Keep samples small: IT's compressed samples were a breakthrough in 1995, but the format still rewards short, tight loops over long recordings.</li>
<li>Test in the player: .it files play in the FIN-DSP library through libopenmpt, so a module written in Schism Tracker can be heard in the browser with no conversion.</li>
</ul>
<h2>In the <strong>FIN-DSP</strong> library</h2>
<p>The library holds <b>318 .it modules</b> — the third-largest format in the collection — alongside 840 .mod, 753 .xm, 19 .s3m and 40 .med files, 2,007 tracks in all. Browse and play them in the <a href="/mod-player.html">Mod Player</a>; the full collection lives in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo.</p>
<h2>News / RSS</h2>
<p>Impulse Tracker itself has no live feed — development ended in 1999. The living continuation is Schism Tracker, whose releases are published at <a href="https://github.com/schismtracker/schismtracker/releases.atom" target="_blank" rel="noopener">github.com/schismtracker/schismtracker/releases.atom</a> (verified live; latest build 20261102, November 2026). For tracker-scene news in general, the Mod Archive news page at <a href="https://modarchive.org/news.php" target="_blank" rel="noopener">modarchive.org/news.php</a> is the community hub — it is a web page, not an RSS feed; the Mod Archive publishes no feed.</p>
<div class="portal-links">
<a href="http://schismtracker.org/" target="_blank" rel="noopener">Schism Tracker — the living continuation</a>
<a href="/trackers/">← Back to Trackers</a>
</div>
