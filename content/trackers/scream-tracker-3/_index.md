---
title: "Scream Tracker 3"
layout: "portal"
---
<div class="portal-head">
<span class="portal-name">Scream Tracker 3</span>
<span class="portal-rank">#10</span>
<span class="portal-tag">1990–1994 · the tracker that moved tracking from Amiga to PC</span>
</div>
<p class="portal-note">Scream Tracker 3 never had a logo — only its DOS title screen. The name above is set in Orbitron, the FIN-DSP house type, in place of a mark that never existed.</p>
<h2>History</h2>
<p>Scream Tracker 3 was written by Sami Tammilehto (PSI, Future Crew) and was the tracker that moved tracking from the Amiga to the PC. It introduced the .s3m format — 16 channels, a separate volume column, and AdLib FM instruments alongside samples — and its interface shaped everything that followed, including Impulse Tracker, which took its layout as a starting point. Scream Tracker 2 had already been circulating on the PC since 1990; version 3, released in 1994, was the mature form. The final release, 3.21, came in December 1994, and Tammilehto moved on — the format he created outlived the program by decades.</p>
<h2>Versions</h2>
<ul>
<li><b>2.2</b> — 1990. Scream Tracker 2 on the PC.</li>
<li><b>3.01 beta</b> — April 1994.</li>
<li><b>3.20</b> — December 1994.</li>
<li><b>3.21</b> — December 1994. Final release.</li>
</ul>
<h2>Formats</h2>
<ul>
<li><b>.s3m</b> — native. 16 channels, volume column, AdLib FM instruments.</li>
<li><b>.stm, .mod</b> — loads.</li>
</ul>
<h2>DAW workflow</h2>
<p>Scream Tracker 3 had no MIDI and no DAW integration — it was a DOS program from before either existed for trackers. The practical route today is to open .s3m files in OpenMPT or Schism Tracker, both of which read the format natively; from there, render to WAV or convert to .it and finish in a DAW. AdLib FM instruments in S3M files are a special case — few modern players reproduce them, so check the FM parts by ear after any conversion.</p>
<h2>Tips</h2>
<ul>
<li>Use the volume column: it was Scream Tracker's signature feature — volume changes without spending an effect slot — and it is what makes S3M patterns read so cleanly.</li>
<li>Mind the 16-channel limit: S3M gives you four times the Amiga's channels, but the discipline is the same — give each voice its own lane and let the mix breathe.</li>
<li>Watch the AdLib parts: FM instruments sound different on every OPL chip and emulator. If a module leans on them, listen to it in the FIN-DSP player (libopenmpt) before judging it.</li>
<li>Run the original in DOSBox if you want the authentic experience — the interface is the direct ancestor of Impulse Tracker's, and learning it teaches you both.</li>
</ul>
<h2>In the <strong>FIN-DSP</strong> library</h2>
<p>The library holds <b>19 .s3m modules</b> — a small but historically important slice of the collection — alongside 840 .mod, 753 .xm, 318 .it and 40 .med files, 2,007 tracks in all. Browse and play them in the <a href="/mod-player.html">Mod Player</a>; the full collection lives in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo.</p>
<h2>News / RSS</h2>
<p>Scream Tracker 3 has no live feed — development ended in December 1994 and there is no official site, no maintainer and no community clone with a release feed. The closest living news is the tracker scene generally: the Mod Archive news page at <a href="https://modarchive.org/news.php" target="_blank" rel="noopener">modarchive.org/news.php</a> (verified live) is the community hub — it is a web page, not an RSS feed; the Mod Archive publishes no feed. For working with S3M files today, see the <a href="/trackers/schism-tracker/">Schism Tracker</a> and <a href="/trackers/openmpt/">OpenMPT</a> portals.</p>
<div class="portal-links">
<a href="/trackers/">← Back to Trackers</a>
</div>
