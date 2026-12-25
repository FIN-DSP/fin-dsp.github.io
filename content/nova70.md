---
title: "Nova70 — FIN-DSP Featured Story"
description: "Nova70 featured on FIN-DSP: a free hardware-level PCM 70 emulation by Hillside Studio, VST3, AU, AAX and CLAP for macOS, VST3 and CLAP for Windows."
url: "/nova70/"
---

<section class="module" aria-label="Nova70">
<div class="module-title" style="font-family:Tahoma,Verdana,sans-serif;font-size:12px;letter-spacing:.07em;">FEATURED STORY: NOVA70</div>
<div class="module-body" style="padding:0;">
<figure style="margin:0;">
<picture><source media="(max-width: 800px)" srcset="/assets/hero/hero-48-nova70-800.jpg"><img src="/assets/hero/hero-48-nova70.jpg" srcset="/assets/hero/hero-48-nova70-800.jpg 800w, /assets/hero/hero-48-nova70.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="Nova70 — free PCM 70 emulation plugin by Hillside Studio" width="1920" height="1080" style="display:block;width:100%;height:auto" /></picture>
</figure>
</div>
</section>
<section class="module" aria-label="About Nova70">
<div class="module-title">A PCM 70 rebuilt from the hardware up, free</div>
<div class="module-body">
<p><b>Nova70</b> is Hillside Studio's free recreation of the Lexicon PCM 70 digital effects processor. When the studio's own 1985 unit, running firmware V2.0, began to fail, they rebuilt it in software from the firmware, the schematics and bench measurements — not an effect in the spirit of the original, but their specific machine, ageing and quirks included. Every quirk sits behind a switch, so an idealised version is available too.</p>
<p><b>Download:</b> <a href="https://hillsidestudio.io/software/nova70/" target="_blank" rel="noopener">Nova70 at Hillside Studio</a></p>
</div>
</section>
<section class="module" aria-label="Inside Nova70">
<div class="module-title">How deep it goes</div>
<div class="module-body">
<p><b>Digital side</b> — the twin Z80 processors, the signal processor running 128 microinstructions per sample in 18-bit arithmetic, and the memory are modelled on one timeline derived from the 13.000 MHz crystal, closely enough that the original V2.0 firmware boots on the model unmodified. That firmware run is a lab reference only; the shipped plugin contains no ROMs.</p>
<p><b>Analog side</b> — input stages, the 9-pole low-pass filter, the 16-bit converters, output filter, shelf and VCAs, and the dry path were measured on the hardware. The plugin runs a native engine checked against that reference call by call and sample by sample.</p>
<p><b>Measured closeness</b> — a −54.9 dB null against the studio's unit on program 1.2 across 1–4 kHz, against −52.2 dB for the unit compared with a second recording of itself. Level stays within 0.5 dB from 100 Hz to 14 kHz on four programs, phase within 10 µs up to 13 kHz, with no mismatches across roughly 2.4 million handler, modulation and detector calls. The honest limits: modulation depends on processor cycle timing, so even the hardware does not repeat bit for bit, and MIDI is not emulated.</p>
<p><b>Light on CPU</b> — about 4% of one core per instance at 48 kHz on an Apple silicon MacBook, roughly 25 instances per core at equal cost per program, 0.88 MB of memory each and no allocations on the audio thread.</p>
<p><b>Kept details, all switchable</b> — a crystal running 15.99 ppm slow, response 8 dB down at 14 kHz where the spec allowed 1 dB, input leaking through at full wet about 33 dB below the first echo, the right channel 8 µs late, plus converter noise and warm-up drift.</p>
<p><b>Programs and editing</b> — all 43 V2.0 factory programs and the 42 V3 programs, 50 registers and user presets. An FX Editor lists every parameter of the running program, Go mode puts eight automatable quick knobs on it, and there is MIX LOCK, a 100% WET key and resizing from 60% to 250%.</p>
<p><b>Platforms</b> — VST3, AU, CLAP and AAX on macOS 11 or later, Apple silicon and Intel; VST3 and CLAP on Windows 10/11 x64. Free, including commercial work.</p>
</div>
</section>
<section class="module" aria-label="Get Nova70">
<div class="module-title">Get Nova70</div>
<div class="module-body">
<p>Nova70 is free. Download it from Hillside Studio, and send the developer feedback and bug reports — questions are welcome.</p>
<p><a href="https://hillsidestudio.io/software/nova70/" target="_blank" rel="noopener"><b>Download Nova70 →</b></a> · <a href="https://facebook.com/groups/freevstplugins/permalink/3747303038758086/" target="_blank" rel="noopener">Announced in the Free VST Plugins Facebook group</a></p>
<p>PCM 70 is a trademark of its owner. Nova70 is an independent Hillside Studio project, not affiliated with or endorsed by that owner, and FIN-DSP is not affiliated with Hillside Studio. This story is written in our own words, with the panel image from the official Nova70 page.</p>
</div>
</section>
