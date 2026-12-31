---
title: "WaveTracker"
layout: "portal"
---
<div class="portal-head">
<span class="portal-logo"><img src="https://ctp-magazine.github.io/ctp-magazine-images/images/fin-dsp/tracker-logos/wavetracker.png" alt="WaveTracker logo" loading="eager" decoding="async"></span>
<span class="portal-name">WaveTracker</span>
<span class="portal-rank">RISING</span>
<span class="portal-tag">2024–present · free open-source wavetable tracker</span>
</div>
<p>WaveTracker is a free, open-source tracker for Windows built on wavetable synthesis and sampling. You draw your own waveforms, build instruments from them, import samples, and write patterns in a tracker modelled on FamiTracker — with a built-in oscilloscope and piano-roll visualiser showing the notes as they play.</p>
<h2>History</h2>
<p>WaveTracker started as a university project by Elias Ananiadis (@squiggythings) of Squiggly Games, and quickly grew into a full tracking application. It is built with the MonoGame and NAudio C# libraries, and its layout and instrument editing take after FamiTracker, combined with the sample playback of pxTone Collage. Version 1.0 arrived in September 2024, covered the same week by CDM, SonicState and SynthAnatomy. It is Windows-only for now; a Linux port by a contributor was nearing usability at last report, and the project is open source under the GPLv3.</p>
<h2>Versions</h2>
<ul>
<li><b>1.0 (Sep 2024)</b> — first full release: wave editor, instrument macros, sample import, MIDI input, WAV export.</li>
<li><b>Active development since</b> — the repository on GitHub (squiggythings/WaveTracker) has continued to receive commits through 2025.</li>
</ul>
<h2>Formats</h2>
<ul>
<li><b>.wtm</b> — WaveTracker native module format (patterns, instruments, waves and frames).</li>
<li><b>Wavetable instruments</b> — draw up to 100 custom waveforms in the wave editor.</li>
<li><b>Sample-based tracking</b> — import and edit samples alongside wavetable instruments.</li>
<li><b>Up to 100 instrument macros</b> controlling aspects of the sound; up to 24 channels.</li>
<li><b>Export:</b> renders songs to .wav. MIDI input for live note entry.</li>
</ul>
<h2>DAW workflow</h2>
<p>WaveTracker is a standalone Windows application, not a plugin — there is no VST or AU version. The DAW workflow is export-based: finish a pattern or song in WaveTracker, render it to WAV, and drop that audio into your DAW as a stem or loop. Because instruments are wavetables and samples rather than a hosted plugin, the WAV render is the finished sound — what you hear in WaveTracker is what lands in the DAW. MIDI input lets you play notes in live from a keyboard while composing.</p>
<h2>Tips</h2>
<ul>
<li><b>Draw first, track second.</b> A few minutes in the wave editor — a harsh square, a hollow pulse, a slowly morphing wave — gives you a personal instrument set before you write a single note.</li>
<li><b>Use macros for movement.</b> With up to 100 instrument macros, automate wave position, volume and effects per note instead of redrawing waves.</li>
<li><b>Watch the scope.</b> The built-in oscilloscope shows exactly what your waveform is doing — if a sound is muddy, look at the wave before reaching for an effect.</li>
<li><b>Needs .NET 8.0 to run.</b> The installer should prompt for it automatically; if it does not, install the runtime manually from Microsoft.</li>
</ul>
<h2>In the <strong>FIN-DSP</strong> library</h2>
<p>WaveTracker writes its own .wtm modules, which the FIN-DSP player does not play — the library holds the classic module formats instead. The closest listening is the library's chiptune-flavoured .mod and .xm tracks: <b>2,007 tracks</b> in total — .mod 840, .xm 753, .it 318, .med 40, .mptm 24, .s3m 19, .mmd 9, .dbm 3, .mtm 1. Open them in the <a href="/mod-player.html">Mod Player</a>, or browse the files in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo.</p>
<h2>News / RSS</h2>
<p>WaveTracker has no official blog or feed of its own. Follow it two ways:</p>
<ul>
<li><a href="https://github.com/squiggythings/WaveTracker/releases.atom" target="_blank" rel="noopener">WaveTracker releases on GitHub (Atom feed)</a> — new versions as they ship.</li>
<li><a href="https://cdm.link/tag/wavetables/feed/" target="_blank" rel="noopener">CDM wavetables feed (RSS)</a> — CDM covered the 1.0 launch and tracks wavetable tools.</li>
</ul>
<div class="portal-links">
<a href="/community/wavetracker/">WaveTracker portal</a>
<a href="https://wavetracker.org/" target="_blank" rel="noopener">Official site — wavetracker.org</a>
<a href="https://cdm.link/squiggy-wavetracker/" target="_blank" rel="noopener">News / download — CDM</a>
<a href="/trackers/">← Back to Trackers</a>
</div>
