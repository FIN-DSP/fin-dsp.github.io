---
title: "SunVox"
layout: "portal"
---
<div class="portal-head">
<span class="portal-logo"><img src="https://ctp-magazine.github.io/ctp-magazine-images/images/fin-dsp/tracker-logos/sunvox.jpg" alt="SunVox logo" loading="eager" decoding="async"></span>
<span class="portal-name">SunVox</span>
<span class="portal-rank">#4</span>
<span class="portal-tag">2008–present · modular synth + tracker, on almost anything</span>
</div>
<p>A small, fast modular synthesizer with a pattern-based tracker sequencer. Wire synth and effect modules into a graph and sequence them in tracker patterns. Runs on Windows, macOS, Linux, iOS, Android and more.</p>
<h2>History</h2>
<p>SunVox is the work of one person: Alexander Zolotov, known as NightRadio, a Russian developer and musician from the demoscene. The first public release came on April 5, 2008, built around the SunVox Engine — a software modular synthesizer with a tracker sequencer — and he has kept updating it almost entirely on his own ever since. The engine was free software under the BSD licence before version 1.4; the studio itself is proprietary, free on desktop and a small paid download on iOS and Android.</p>
<p>It occupies a space of its own: not a plugin host like Renoise or OpenMPT, and not a classic module tracker either, but a self-contained environment where the instruments are synth modules you wire together yourself. It stays tiny — around 3 MB — and runs on an unusually wide range of systems, from Raspberry Pi boards to phones, which is why it turns up everywhere from chiptune to live performance.</p>
<h2>Versions</h2>
<ul>
<li><b>1.0</b> — April 2008. Initial release.</li>
<li><b>1.5</b> — 2010.</li>
<li><b>1.7</b> — 2012.</li>
<li><b>1.9.4</b> — 2018.</li>
<li><b>1.9.6</b> — 2020.</li>
<li><b>2.0</b> — 2022.</li>
<li><b>2.1</b> — 2023.</li>
<li><b>2.1.2</b> — October 2024.</li>
<li><b>2.1.4</b> — 2025, current.</li>
</ul>
<h2>Formats</h2>
<ul>
<li><b>.sunvox</b> — native. A whole project: module graph, patterns, samples and automation.</li>
<li><b>Imports:</b> .xm and .mod modules, plus samples in the usual formats.</li>
<li><b>Exports:</b> WAV audio and MIDI.</li>
<li><b>Instruments:</b> synth and effect modules — generators, samplers, filters, delays, FFT and pitch shifters — wired into a graph, up to 32 tracks per pattern.</li>
</ul>
<h2>DAW workflow</h2>
<p>SunVox is a self-contained environment, not a plugin — there is no VST or AU version of the studio itself. The DAW workflow is export-based: build a song in SunVox, render it to WAV, and drop that audio into your DAW as a stem or loop. On iOS it ships as an AUv3, so it can run inside Logic or Live on an iPad as an instrument. MIDI in and out lets a keyboard drive it live, and the MetaModule lets one SunVox project live inside another as a single module, so complex songs stay organised.</p>
<h2>Tips</h2>
<ul>
<li>Think in modules, not tracks: the graph is the instrument. Wire a generator into a filter into a delay, and the pattern only has to trigger notes — the sound comes from the wiring.</li>
<li>Use the MetaModule: nest a whole SunVox project inside another as one module. It keeps big songs manageable and lets you reuse instruments across projects.</li>
<li>Automate with MultiCtl and LFO modules: SunVox tracker commands are 16-bit rather than the usual 8-bit, giving finer control over module parameters than a classic tracker.</li>
<li>Start on desktop, finish on the phone: the same project file opens on Windows, macOS, Linux, iOS and Android, so a sketch made on the desktop can be finished on the train.</li>
</ul>
<h2>In the <strong>FIN-DSP</strong> library</h2>
<p>SunVox's own .sunvox format is not in the library, and the FIN-DSP player does not play it — but SunVox imports the library's two biggest formats, so it can open <b>753 .xm and 840 .mod modules</b> from the collection: 2,007 tracks in all, alongside 318 .it, 19 .s3m, 40 .med, 24 .mptm, 9 .mmd, 3 .dbm and 1 .mtm. Hear them first in the <a href="/mod-player.html">Mod Player</a>; the full collection lives in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo.</p>
<h2>News / RSS</h2>
<p>SunVox publishes no feed — warmplace.ru carries no RSS, and no SunVox feed could be verified. Release news and downloads live on the official page at <a href="https://warmplace.ru/soft/sunvox/" target="_blank" rel="noopener">warmplace.ru/soft/sunvox</a> (2.1.4 is current). For tracker-scene news in general, the Mod Archive news page at <a href="https://modarchive.org/news.php" target="_blank" rel="noopener">modarchive.org/news.php</a> is the community hub — it is a web page, not an RSS feed; the Mod Archive publishes no feed.</p>
<div class="portal-links">
<a href="/community/sunvox/">SunVox portal</a>
<a href="https://warmplace.ru/soft/sunvox/" target="_blank" rel="noopener">Official site — warmplace.ru/soft/sunvox</a>
<a href="/trackers/">← Back to Trackers</a>
</div>
