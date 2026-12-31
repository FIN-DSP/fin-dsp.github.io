---
title: "Furnace"
layout: "portal"
---
<div class="portal-head">
<span class="portal-logo"><img src="https://ctp-magazine.github.io/ctp-magazine-images/images/fin-dsp/tracker-logos/furnace.png" alt="Furnace logo" loading="eager" decoding="async"></span>
<span class="portal-name">Furnace</span>
<span class="portal-rank">#6</span>
<span class="portal-tag">2021–present · one tracker, dozens of sound chips</span>
</div>
<p>Open-source multi-system chiptune tracker. Emulates a long list of sound chips — NES, Game Boy, arcade FM, Sega, PC Engine and more — with VGM export and DefleMask compatibility. The most actively developed tracker project today.</p>
<h2>History</h2>
<p>Furnace was started by tildearrow; the repository was created in May 2021, and the first numbered release, 0.5, followed in 2022. It set out to be the biggest multi-system chiptune tracker ever made: instead of one sound chip, it emulates dozens — Yamaha FM, NES, Game Boy, Sega, PC Engine, Commodore 64, AY chips, the Commander X16 VERA and more — and lets you mix and match them in a single song, with over 200 ready-made presets from computers, consoles and arcade boards, or your own presets with up to 32 chips and 128 channels.</p>
<p>It is also the bridge from the older chiptune world: it loads and saves DefleMask .dmf modules (all versions, beta 1 to 1.2.0) and .dmp instruments and .dmw wavetables, built clean-room from guesswork and listening tests, and it doubles as a module downgrader for moving songs between DefleMask versions. Development is fast and public — the 0.6 line has been the current one since 2023, and developer builds ship constantly alongside stable releases.</p>
<h2>Versions</h2>
<ul>
<li><b>0.5</b> — 2022. First numbered release.</li>
<li><b>0.6</b> — 2023–present, current line.</li>
<li><b>0.6.8.3</b> — June 2025. Latest stable release.</li>
<li><b>Developer builds</b> — ship continuously (dev260 and later); the releases feed carries both stable and dev builds.</li>
</ul>
<h2>Formats</h2>
<ul>
<li><b>.fur</b> — native. A whole song: chips, patterns, instruments and wavetables.</li>
<li><b>.dmf</b> — DefleMask modules, loads and saves (all versions, beta 1 to 1.2.0); also .dmp instruments and .dmw wavetables.</li>
<li><b>Exports:</b> VGM, ZSM for Commander X16, TIunA for Atari 2600, SAP type R for POKEY, and audio — whole song, per chip or per channel.</li>
</ul>
<h2>DAW workflow</h2>
<p>Furnace is a chiptune tracker, not a DAW host — there is no VST or plugin version. The DAW workflow is export-based: compose with real chip emulation in Furnace, then export to VGM for hardware and emulators, or render to WAV — whole song, per chip or per channel — and drop those stems into a DAW for mixing, mastering or layering with other instruments. Because the sound comes from accurate emulation cores (Nuked, MAME, SameBoy, Mednafen PCE, reSID and others), what you hear in Furnace is what the hardware would play.</p>
<h2>Tips</h2>
<ul>
<li>Start from a preset: over 200 ready-made system presets — NES, Game Boy, Genesis, C64 — give you a working chip setup in one click. Build your own only when you know what sound you want.</li>
<li>Mix chips in one song: a YM2151 bass next to a Game Boy lead is the point of Furnace. Keep the channel counts in mind — up to 32 chips, 128 channels total.</li>
<li>Save as .fur, not .dmf, when you want the full song: the DefleMask format cannot carry everything Furnace can do, and a C64 song saved as .dmf will sound worse.</li>
<li>Use the per-channel export: rendering each channel to its own WAV lets you mix and process chiptune parts in a DAW like any other stem.</li>
</ul>
<h2>In the <strong>FIN-DSP</strong> library</h2>
<p>Furnace's own .fur format is not in the library, and the FIN-DSP player does not play it — the library holds the classic module formats, and the closest listening is its chiptune-flavoured tracks: <b>840 .mod and 753 .xm modules</b>, 2,007 tracks in all, alongside 318 .it, 19 .s3m, 40 .med, 24 .mptm, 9 .mmd, 3 .dbm and 1 .mtm. Hear them in the <a href="/mod-player.html">Mod Player</a>; the full collection lives in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo.</p>
<h2>News / RSS</h2>
<p>Furnace's releases are published on GitHub: <a href="https://github.com/tildearrow/furnace/releases.atom" target="_blank" rel="noopener">Furnace releases (Atom feed)</a> (verified live; carries both stable releases and developer builds). The project lives at <a href="https://github.com/tildearrow/furnace" target="_blank" rel="noopener">github.com/tildearrow/furnace</a> — there is no separate official site. For tracker-scene news in general, the Mod Archive news page at <a href="https://modarchive.org/news.php" target="_blank" rel="noopener">modarchive.org/news.php</a> is the community hub — it is a web page, not an RSS feed; the Mod Archive publishes no feed.</p>
<div class="portal-links">
<a href="/community/furnace/">Furnace portal</a>
<a href="https://github.com/tildearrow/furnace" target="_blank" rel="noopener">Official repo — github.com/tildearrow/furnace</a>
<a href="/trackers/">← Back to Trackers</a>
</div>
