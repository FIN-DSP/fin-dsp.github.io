---
title: "mTrak — FIN-DSP Featured Story"
description: "mTrak on FIN-DSP: a lightweight cross-platform terminal MIDI tracker modelled on FastTracker II. Version 0.11.0 adds Lua MIDI-effect plugins, MIDI learn, track names and patterns up to 1000 hex rows."
url: "/mtrak/"
---

<section class="module" aria-label="mTrak">
<div class="module-title" style="font-family:Tahoma,Verdana,sans-serif;font-size:12px;letter-spacing:.07em;">FEATURED STORY: MTRAK</div>
<div class="module-body" style="padding:0;">
<figure style="margin:0;">
<picture><source media="(max-width: 800px)" srcset="/assets/hero/hero-71-mtrak-800.jpg"><img src="/assets/hero/hero-71-mtrak.jpg" srcset="/assets/hero/hero-71-mtrak-800.jpg 800w, /assets/hero/hero-71-mtrak.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="mTrak" width="1920" height="1080" style="display:block;width:100%;height:auto" /></picture>
</figure>
</div>
</section>

<section class="module" aria-label="mTrak screenshot">
<div class="module-title">mTrak screenshot</div>
<div class="module-body" style="padding:0;">
<figure style="margin:0;">
<picture><source media="(max-width: 800px)" srcset="/assets/screenshots/mtrak-screenshot-800.jpg"><img src="/assets/screenshots/mtrak-screenshot.jpg" srcset="/assets/screenshots/mtrak-screenshot-800.jpg 800w, /assets/screenshots/mtrak-screenshot.jpg 1280w" sizes="(max-width: 800px) 100vw, 1280px" alt="mTrak software screenshot: the FastTracker II-style pattern editor running in the terminal, with notes across eight tracks" width="1280" height="720" style="display:block;width:100%;max-width:100%;height:auto" /></picture>
<figcaption style="padding:8px 12px;">mTrak running in the terminal: the FastTracker II-style pattern editor with a song playing across eight tracks. Screenshot: the mTrak project.</figcaption>
</figure>
</div>
</section>

<section class="module" aria-label="About mTrak">
<div class="module-title">A FastTracker II pattern editor in the terminal</div>
<div class="module-body">
<p><b>mTrak</b> is a lightweight MIDI tracker for the terminal, modelled on FastTracker II: the same pattern editor layout, piano keyboard mapping and navigation keys. Instead of playing samples it sends MIDI, so it can drive any hardware or software synth.</p>
<p>It runs entirely from the keyboard on Windows, macOS and Linux, and it is open source under the MIT licence. Version 0.11.0 is the current release.</p>
<p><b>Download:</b> <a href="https://github.com/TheExiledCat/mTrak/releases/tag/v0.11.0" target="_blank" rel="noopener">mTrak v0.11.0 on GitHub</a> · free and open source</p>
</div>
</section>
<section class="module" aria-label="Inside mTrak">
<div class="module-title">What's inside</div>
<div class="module-body">
<p><b>MIDI out</b> — all 16 channels, one instrument each, with its own patch, transpose and bend range. Pattern commands cover CCs, slides, pitch bends, chords, retrigs, delays and song flow, in FT2 syntax where FT2 has one.</p>
<p><b>Live MIDI effects</b> — arpeggiator, chords, echo and an LFO on every instrument. New in 0.11.0: write your own effects in Lua and drop them in the plugins folder. They load at startup beside the built-in effects, with settings that can follow CCs.</p>
<p><b>MIDI learn</b> — new in 0.11.0. In an effect's CC mapping dialog, press L and move a knob or fader on your controller. The setting follows that CC.</p>
<p><b>Track names and longer patterns</b> — name the track under the cursor and every pattern shares the names. Patterns now run up to 1000 hex rows, up from 100, doubled or halved from the keyboard.</p>
<p><b>Recording and export</b> — live recording, MIDI input and clock sync, a metronome, and MIDI file export for taking a song into a DAW. Rebindable keys, themes, and an ASCII mode for any terminal.</p>
</div>
</section>

<section class="module" aria-label="Get mTrak">
<div class="module-title">Get mTrak</div>
<div class="module-body">
<p>Download mTrak for your platform from the releases page, or build it from source. Pick a MIDI output, and the whole tracker is on the keyboard from there.</p>
<p><a href="https://github.com/TheExiledCat/mTrak/releases/tag/v0.11.0" target="_blank" rel="noopener"><b>Get mTrak v0.11.0 →</b></a> · <a href="https://github.com/TheExiledCat/mTrak" target="_blank" rel="noopener">Source on GitHub</a> · <a href="/trackers/">More trackers on FIN-DSP</a></p>
<p>mTrak is an independent open-source project. FIN-DSP is not affiliated with the project.</p>
</div>
</section>
