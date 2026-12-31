---
title: "plynth"
layout: "portal"
---
<div class="portal-head">
<span class="portal-logo"><img src="https://ctp-magazine.github.io/ctp-magazine-images/images/fin-dsp/tracker-logos/plynth.svg" alt="plynth logo" loading="eager" decoding="async"></span>
<span class="portal-name">plynth</span>
<span class="portal-rank">RISING</span>
<span class="portal-tag">2026–present · a gamepad-controlled tracker for Steam Deck</span>
</div>
<p>plynth — always lowercase, said like "plinth" — is a music tracker for the Steam Deck, controlled entirely with its gamepad. Sixteen tracks, 24 synth engines, a sampler, dozens of effects and full MIDI in and out, in the handheld tracker lineage of LSDJ, the Dirtywave M8 and the Polyend Tracker. Every screen and every edit works from the gamepad; nothing needs the touchscreen or a mouse.</p>
<h2>History</h2>
<p>plynth was developed by Dustin Engstrom (Plynth LLC, a one-person company) through pre-release builds from June to November 2026, and launched 1.0.0 on 30 November 2026 on itch.io for $24.99, with a free demo. It also runs on x86_64 Linux PCs, and came to Steam on 14 December 2026. It does not run on ARM handhelds. It is built with Godot and Rust, with synthesis powered by Mutable Instruments Plaits.</p>
<h2>Versions</h2>
<ul>
<li><b>Pre-release builds (Jun–Nov 2026)</b> — public testing builds ahead of launch.</li>
<li><b>1.0.0 (30 Nov 2026)</b> — first full release: 24 synth engines, Serum-compatible wavetables, WAV sampler, live performance mode, MIDI out, external clock sync, MIDI Learn.</li>
</ul>
<h2>Formats</h2>
<ul>
<li><b>Tracker patterns</b> — 16-track sequencer, 255 patterns and 255 song rows, three FX lanes per row and 20+ commands.</li>
<li><b>Serum-compatible wavetables</b> — load wavetables in Serum format alongside the built-in engines.</li>
<li><b>24 synth engines</b> built on the open-source Plaits voice: virtual analog, FM and six-operator FM, wavetable, waveshaper, phase distortion, string, percussion, additive, chord, speech, granular, swarm, chiptune and more.</li>
<li><b>WAV sampler</b> — records from the Deck's microphone; a pack of public-domain drum hits and melodic one-shots comes installed.</li>
<li><b>Three insert effects per instrument, three LFOs, and a 16-step table under every note.</b></li>
</ul>
<h2>DAW workflow</h2>
<p>plynth is a standalone tracker on the Deck and Linux, not a plugin — the DAW workflow runs over MIDI. Docked, plynth sequences hardware synths and drum machines over MIDI Out, follows an external MIDI clock, and maps a controller's knobs with MIDI Learn; a USB or Bluetooth keyboard works too. A live performance mode launches patterns while the song plays, with performance effects on the face buttons (filter sweep, beat repeat, tape stop, reverb wash, steered with the stick). Songs live in plynth projects — there is no verified audio-stem export, so capture a performance over MIDI or record the Deck's audio output to bring it into a DAW.</p>
<h2>Tips</h2>
<ul>
<li><b>Use the L2 / R2 hints.</b> Help and the shoulder-button hints show the controls for whatever screen you are on — the gamepad layout is the manual.</li>
<li><b>Try the demo song first.</b> The free demo ships every engine, effect and the sampler with a bundled demo song to pull apart — learn the layout from a working song before writing one.</li>
<li><b>Tables under every note.</b> The 16-step table is where a plain note becomes a riff — pitch slides, retriggers and parameter moves per step.</li>
<li><b>Perform, don't just sequence.</b> The PERFORM tab's live effects are built for playing the song, not just playing it back — launch patterns live and ride the face buttons.</li>
</ul>
<h2>In the <strong>FIN-DSP</strong> library</h2>
<p>plynth does not import classic module files, so the FIN-DSP library is listening material for the handheld lineage it belongs to: <b>2,007 tracks</b> — .mod 840, .xm 753, .it 318, .med 40, .mptm 24, .s3m 19, .mmd 9, .dbm 3, .mtm 1. The chiptune-flavoured .mod and .xm tracks are the sound world plynth's Plaits chiptune engine speaks. Open them in the <a href="/mod-player.html">Mod Player</a>, or browse the files in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo.</p>
<h2>News / RSS</h2>
<p>plynth.fm has no feed of its own. The tag feed below carries its news:</p>
<ul>
<li><a href="https://www.synthtopia.com/content/tag/plynth/feed/" target="_blank" rel="noopener">Synthtopia — plynth tag feed (RSS)</a> — Synthtopia covered the 1.0 launch on 30 Nov 2026.</li>
<li><a href="https://plynth.fm/changelog/" target="_blank" rel="noopener">plynth changelog</a> — what changed in each version, on the official site (no feed).</li>
</ul>
<div class="portal-links">
<a href="/community/plynth/">plynth portal</a>
<a href="https://plynth.fm/" target="_blank" rel="noopener">Official site — plynth.fm</a>
<a href="https://www.synthtopia.com/content/2026/11/30/plynth-steam-deck-music-tracker/" target="_blank" rel="noopener">News — Synthtopia</a>
<a href="/trackers/">← Back to Trackers</a>
</div>
