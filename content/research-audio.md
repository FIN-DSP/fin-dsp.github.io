---
title: "Audio Research"
description: "FIN-DSP Audio Research — synthesis methods, DSP, tracker formats, and published audio papers."
url: "/research/audio/"
---

<section class="module" aria-label="Audio Research hero">
<div class="module-title" style="font-family:Tahoma,Verdana,sans-serif;font-size:12px;letter-spacing:.07em;"><strong>FIN-DSP</strong> RESEARCH: AUDIO RESEARCH</div>
<div class="module-body" style="padding:0;">
<figure style="margin:0;">
<picture><source media="(max-width: 800px)" srcset="/assets/hero/hero-65-audio-research-800.jpg"><img src="/assets/hero/hero-65-audio-research.jpg" srcset="/assets/hero/hero-65-audio-research-800.jpg 800w, /assets/hero/hero-65-audio-research.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="FIN-DSP Audio Research: synthesis waveforms and spectrum" width="1920" height="1080" style="display:block;width:100%;height:auto" /></picture>
</figure>
</div>
</section>
<section class="module" id="research-audio" aria-label="Audio Research">
          <div class="module-title">Audio Research</div>
          <div class="module-body">
            <p><a href="/research/">Research</a> &gt; Audio Research</p>
            <p>FIN-DSP Audio Research is where the open audio research areas behind the site are collected: how synthesizers make sound, how digital signal processing shapes it, and how tracker and module formats store music.</p>
            <p>Published research notes and build writing live in <a href="/signal-flow/">Signal Flow</a>. The flat technical record of what changed on the site is in the <a href="/dev-record/">Dev Record</a>. Projects found in the wild are listed in <a href="/discovery.html">GitHub Discovery</a> and <a href="/active-projects.html">Active Projects</a>.</p>
            <h3 style="font-size:16px; margin:14px 0 6px;">Research Areas</h3>
            <ul>
              <li><strong>Synthesis methods</strong> — subtractive, FM, wavetable, phase distortion, physical modelling, and hybrid architectures</li>
              <li><strong>Filters and signal processing</strong> — filter topologies, resonance behaviour, saturation, and output-stage character</li>
              <li><strong>Envelopes and modulation</strong> — multi-stage envelopes, LFOs, modulation routing, and performance control</li>
              <li><strong>Samples and loops</strong> — waveform tuning, loop points, zero crossings, and clean sample playback</li>
              <li><strong>Tracker and module formats</strong> — MOD, XM, IT, S3M and the instruments inside them; see <a href="/trackers/">Trackers</a> and the <a href="/mod-player.html">Mod Player</a></li>
              <li><strong>Music technology</strong> — DAWs, plugin formats, Linux audio workflows, and new tools; see <a href="/ai-daw.html">AI DAW</a> and <a href="/syndication.html">Syndication</a></li>
            </ul>
            <h3 style="font-size:16px; margin:14px 0 6px;">Papers</h3>
            <p><strong><a href="/pluginval-testing/">pluginval: Testing the Codebase</a></strong> — what the Tracktion validator is, the ten strictness levels, what level 5 and level 10 establish, and the <strong>FIN-DSP</strong> proof pipeline it gates. Paper <strong>FIN-DSP</strong>-AR-2027-001, January 2, 2027, with full PDF.</p>
            <p><strong><a href="/expanded-dampen-chirp/">Expanded Dampen Chirp</a></strong> — from one cycle to a four-wave logic synthesis engine: density, fade and duty-arch measured, carrier banks, logic stack, cross-modulation, self-modulation, rolling layers. Eight audio examples, spectral QA passed, 15-page paper. <strong>FIN-DSP</strong>-AR-2027-002, January 2, 2027.</p>
            <p><img src="/assets/hero/hero-85-expanded-dampen-chirp-800.jpg" alt="Expanded Dampen Chirp hero" style="max-width:100%; height:auto;" loading="lazy"></p>
            <p><strong><a href="/chirping-filter/">Chirping Filter</a></strong> — cutoff and resonance driven by the Dampen Chirp inside the cycle: signed amount in octaves around a geometric-mean base, per wave, no inharmonic sidebands, stability and headroom measured. Two audio examples, spectral QA passed, 11-page paper. <strong>FIN-DSP</strong>-AR-2027-003, January 2, 2027.</p>
            <p><img src="/assets/hero/hero-86-chirping-filter-800.jpg" alt="Chirping Filter hero" style="max-width:100%; height:auto;" loading="lazy"></p>
            <p><strong><a href="/dampen-chirp-lfo/">Dampen Chirp LFO</a></strong> — eight LFOs, two per wave: waveform shapes on width, chirp-point destination, delay and fade, tempo sync to 16 bars, sub-audio to audio-rate transition measured. Seven audio examples, spectral QA passed, 13-page paper. <strong>FIN-DSP</strong>-AR-2027-004, January 2, 2027.</p>
            <p><img src="/assets/hero/hero-87-dampen-chirp-lfo-800.jpg" alt="Dampen Chirp LFO hero" style="max-width:100%; height:auto;" loading="lazy"></p>
            <p><strong><a href="/damped-chirp/">Damped Chirp</a></strong> — pulse-width modulated damped chirp inside one sine cycle: inverse inner wave, ten cycles inside, linear fade, exponential period, duty breathing narrow-wide-narrow. Same pitch, brightness sculpted inside every cycle. Measurements, spectra, demos and 23-page paper. Concept proposed by Resofactor, December 26, 2026.</p>
            <p><img src="/assets/hero/hero-62-damped-chirp-800.jpg" alt="Damped Chirp hero" style="max-width:100%; height:auto;" loading="lazy"></p>
            <p>New articles and papers are published in the public <a href="https://github.com/FIN-DSP/fin-dsp-research" target="_blank" rel="noopener">FIN-DSP Research repository</a>, with visuals, and linked here.</p>
            <p><strong><a href="https://github.com/FIN-DSP/fin-dsp-research/blob/main/papers/wave-distortion-synthesis-paper-dec15.md" target="_blank" rel="noopener">Wave Distortion Synthesis</a></strong> — two sweeping wavetables that phase-distort one another. Phase distortion is the X axis (horizontal), wavetable sweep is the Y axis (vertical), cross-modulated respective to one another: a four-axis modulator. Concept proposed by Resofactor, December 15, 2026.</p>
            <p><img src="/assets/research/wave-fig1-four-axes.png" alt="Wave Distortion Synthesis four axes diagram" style="max-width:100%; height:auto;" loading="lazy"></p>
            <h3 style="font-size:16px; margin:14px 0 6px;">Compared with other synthesis technologies</h3>
            <ul>
              <li><strong>Phase distortion</strong> (Casio CZ/VZ) warps the phase of a simple waveform — Wave Distortion makes both sides sweeping wavetables that warp each other.</li>
              <li><strong>Wavetable scanning</strong> (PPG/Waldorf) sweeps position through a table — Wave Distortion adds the phase-warp axis, cross-modulated.</li>
              <li><strong>Vector synthesis</strong> crossfades sources in two dimensions.</li>
              <li><strong>FM, subtractive, waveshaping</strong> are compared in detail inside each paper.</li>
            </ul>
            <p>Wave Distortion Synthesis is a FIN-DSP intellectual property concept, first published in FIN-DSP Research on December 15, 2026. Cite as: Resofactor, FIN-DSP Research, December 15, 2026, with the paper title.</p>
            <h3 style="font-size:16px; margin:14px 0 6px;">MARTIAN FM™ — FM Matrix Architecture, The Silent Operator</h3>
            <p>December 28, 2026. FIN-DSP-AR-2026-001. A 5x5 FM matrix, 25 routes, OP4 never intended to be an output.</p>
            <p><a href="/fm-matrix-architecture/">Read the MARTIAN FM paper</a></p>
            <h3 style="font-size:16px; margin:14px 0 6px;">Magic Square FM™ — Complete Series 3x3 to 10x10</h3>
            <p>December 28, 2026. The magic squares apply to FM: SATURNIAN 3x3, JOVIAN 4x4, MARTIAN 5x5, SOLAR 6x6, VENUSIAN 7x7, MERCURIAL 8x8, LUNAR 9x9, TERRESTRIAL 10x10. Each its own paper, PDF, citations and IP block.</p>
            <p><a href="/magic-square-fm/">Magic Square FM series index</a></p>
            <h3 style="font-size:16px; margin:14px 0 6px;">Related Video Research</h3>
            <p>The modulation and feedback thinking in these papers runs in the other direction too: <a href="/research/video/">Video Research</a> — video synthesis, slit-scan and feedback, solarization and posterization, colorizer and RGB processing, and live visuals.</p>
            <p>Research published here is public work. Anything not yet published stays unpublished until it is ready to be shown.</p>
          </div>
        </section>
