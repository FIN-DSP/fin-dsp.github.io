---
title: "Dampen Chirp LFO — Eight LFOs, Width and Chirp-Point Destinations, Delay, Fade and Tempo Sync"
description: "FIN-DSP Audio Research FIN-DSP-AR-2027-004: eight LFOs, width and chirp-point destinations, delay fade, tempo sync to 16 bars, audio-rate transition. Audio examples, 13-page paper."
url: "/dampen-chirp-lfo/"
image: "/assets/hero/hero-87-dampen-chirp-lfo.jpg"
---

<p><a href="/research/">Research</a> &gt; <a href="/research/audio/">Audio Research</a> &gt; Dampen Chirp LFO</p>
<section class="module" aria-label="Dampen Chirp LFO research paper">
<div class="module-title" style="font-family:Tahoma,Verdana,sans-serif;font-size:12px;letter-spacing:.07em;"><strong>FIN-DSP</strong> RESEARCH PAPER: DAMPEN CHIRP LFO — <strong>FIN-DSP</strong>-AR-2027-004</div>
<div class="module-body" style="padding:0;">
<figure style="margin:0;"><picture><source media="(max-width: 800px)" srcset="/assets/hero/hero-87-dampen-chirp-lfo-800.jpg"><img src="/assets/hero/hero-87-dampen-chirp-lfo.jpg" srcset="/assets/hero/hero-87-dampen-chirp-lfo-400.jpg 400w, /assets/hero/hero-87-dampen-chirp-lfo-800.jpg 800w, /assets/hero/hero-87-dampen-chirp-lfo.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="FIN-DSP Dampen Chirp LFO hero" width="1920" height="1080" style="display:block;width:100%;height:auto" /></picture></figure>
</div>
</section>
<section class="module" aria-label="Abstract">
<div class="module-title">Abstract</div>
<div class="module-body">
<p>Slow modulation is where a synthesis engine becomes an instrument that moves. This paper measures the Dampen Chirp LFO system complete: eight LFOs, two per Wave 1 to Wave 4, six waveforms, destinations including pulse width and the chirp point itself, delay and fade modes, tempo sync from 16 bars to 1/64, and the transition where an LFO stops being a wobble and becomes part of the oscillator.</p>
<p>Shape is a dwell-time control. Square and trapezoid give the widest centroid motion on width, 187 Hz short-time range, because they sit at the duty extremes. Triangle and saw move least. Chirp-point is the strongest timbral destination measured, 597 Hz centroid range, 3.5 times width, because density is the law&#x27;s main brightness control and the LFO sweeps it. At audio rate the physics changes: at 220 Hz LFO against 220 Hz carrier every sideband lands on a harmonic, harmonic energy 99.99 percent. Past roughly 20 Hz you are designing a spectrum, not a movement.</p>
<p>Seven audio examples, spectral QA passed, each with a unique chirp-identifier thumbnail. Colour key: white original and null, cyan moderate, orange maximum; carrier cyan, chirp orange, result white, mix green, FM and cross-modulation magenta.</p>
</div>
</section>
<section class="module" aria-label="1. Where this paper sits">
<div class="module-title">1. Where this paper sits</div>
<div class="module-body">
<p><strong>FIN-DSP</strong>-AR-2027-002, Expanded Dampen Chirp, is the engine: density, fade, duty arch, carrier banks, four-wave logic, cross-modulation, rolling layers. <strong>FIN-DSP</strong>-AR-2027-003, Chirping Filter, is synchronous modulation: the chirp trajectory driving cutoff and resonance inside every cycle, no inharmonic sidebands. This paper is asynchronous modulation: LFOs running at their own rate against the carrier, creating sidebands at harmonic plus and minus multiples of LFO rate. Sideband share is the modulation measured, not distortion.</p>
<p>The architecture follows the JV-class panel specification carried into the Dampen Chirp design December 26, 2026: eight LFOs, two per Tone, here two per Wave 1 to Wave 4. Waveforms triangle, sine, saw, square, random sample-hold, trapezoid. Rate in Hz plus tempo sync. Delay, fade in, fade out, fade in-out. Offset, retrigger, free-run. Bipolar depths to pitch, filter, amp and pan, assignable to clickable points: chirp point, width, cross-modulation depth, logic amount and threshold, exciter, oscillator level. LFO on width while the source carrier remains audible underneath, throughout every measurement.</p>
<p>Null reference: 0.4 sine carrier plus 0.6 pulse-width result at density 10, centroid 1,049 Hz, harmonic energy 100.00 percent, fundamental 54.0 percent, short-time centroid range zero. Every motion figure below is against that still point, and the null reproduces the expanded paper&#x27;s carrier-sine row exactly, as it must.</p>
</div>
</section>
<section class="module" aria-label="2. Waveform shapes on width">
<div class="module-title">2. Waveform shapes on width</div>
<div class="module-body">
<p>Six shapes on pulse width at 2 Hz, duty offset plus and minus 0.25 clipped 0.02 to 0.98, control smoothed 3 ms against square and random steps. Square and trapezoid give the widest centroid motion, short-time range 187 Hz each, modulation depth about 19 percent, because they dwell at the duty extremes. Sine is next, 173 Hz. Triangle and saw move least, 124 and 113 Hz, because they pass through every intermediate duty at constant speed and dwell nowhere.</p>
<figure style="margin:0;"><img src="/assets/research/dampen-chirp-lfo/fig1-lfo-waveforms-width.png" alt="Figure 1. Six LFO waveforms and short-time centroid range on width by shape. Horizontal ax" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Figure 1. Six LFO waveforms and short-time centroid range on width by shape. Horizontal axes: LFO cycles and shape. Vertical axes: control value and Hz. Colour key in legend.</p>
<p>Random sample-hold sits between, 134 Hz, and is the only shape whose long-term centroid stays closest to null, 987 against 1,049 Hz: random duty offsets average out. Square and trapezoid pull mean centroid down hardest, 883 and 923 Hz, because wide duty is darker and they live there half the time. Sideband share runs 13.0 to 28.0 percent of AC power at 2 Hz, roughly a fifth of the power in sideband skirts around the harmonics.</p>
<p>Fundamental share barely moves, 49.8 to 53.2 percent against null 54.0 percent. Width LFO recolours the voice. It does not take the pitch away. That is the kept source carrier doing its job, the design rule from the original specification: LFO on width, keep source.</p>
</div>
</section>
<section class="module" aria-label="3. Rate: sub-audio to audio-rate">
<div class="module-title">3. Rate: sub-audio to audio-rate</div>
<div class="module-body">
<p>Sine on width, rate sweep 0.1 to 220 Hz. Three regimes, measured. Sub-audio wobble, 0.1 to 6 Hz: short-time centroid range 180, 177 and 132 Hz, sideband share steady at 22.5 percent, whole-file centroid rate-independent. The same modulation, just faster. Transition at 20 Hz: short-time range collapses to 24 Hz, the ear stops tracking movement, sidebands spread to plus and minus 20 Hz skirts.</p>
<figure style="margin:0;"><img src="/assets/research/dampen-chirp-lfo/fig2-lfo-rate-sweep.png" alt="Figure 2. Rate-sweep spectra and harmonic percent, centroid, short-time range against rate" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Figure 2. Rate-sweep spectra and harmonic percent, centroid, short-time range against rate, sub-audio to audio-rate. Horizontal axis: LFO rate Hz, log. Vertical axes as labelled. Colour key in legend.</p>
<p>Audio-rate synthesis at 110 and 220 Hz: the LFO is now a modulator, not a wobble. At 110 Hz, half the carrier, sidebands land on the half-harmonic grid, harmonic energy 91.7 percent, centroid rises to 985 Hz. At 220 Hz, LFO equal to carrier, one to one, every sideband lands exactly on a harmonic: harmonic energy 99.99 percent, non-harmonic 0.01 percent, fundamental share jumps to 59.0 percent, bandwidth widens to 12,980 Hz. The slow pulse has become part of the oscillator.</p>
<p>That is the specification&#x27;s modulate-into-audio-range requirement, measured. Panel consequence: rate control needs fine resolution below 20 Hz where movement lives, and ratio-aware behaviour above it, where LFO rate against pitch designs the spectrum. Tempo sync at high BPM crosses into this regime whether the player thinks of it that way or not.</p>
</div>
</section>
<section class="module" aria-label="4. Destinations compared">
<div class="module-title">4. Destinations compared</div>
<div class="module-body">
<p>Six destinations, sine 2 Hz, stated musical depths, not perceptually matched; the ranking holds at those depths and the paper says so. Chirp-point is strongest: density swept 7.07 to 14.14, short-time centroid range 597 Hz, modulation depth 56.2 percent, 3.5 times width, sideband share 33.0 percent, the largest measured. Density is the law&#x27;s main brightness control. An LFO on density is an LFO on the engine itself.</p>
<figure style="margin:0;"><img src="/assets/research/dampen-chirp-lfo/fig3-lfo-destinations.png" alt="Figure 3. Destination comparison: short-time centroid range against RMS range. Horizontal " style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Figure 3. Destination comparison: short-time centroid range against RMS range. Horizontal axis: centroid range Hz. Vertical axis: RMS range dB. Pan and filter notes on figure.</p>
<p>Filter is second, 289 Hz range, read against its own static reference: the 1.6 kHz one-pole model darkens the voice to centroid 540 Hz before any LFO, so filter LFO is motion inside a darker voice, bandwidth narrow at 4,180 Hz against null 11,220 Hz. Width, 173 Hz, is the moderate pitch-safe recolouring. Pitch at plus and minus 50 cents moves centroid least, 55 Hz, and harmonic energy collapses to 5.0 percent, not distortion: vibrato smears every harmonic into a sideband cluster while the sound stays periodic in character.</p>
<p>Amp moves level only: short-time RMS range 6.83 dB, centroid range zero. Pan moves neither centroid nor mono level; in stereo the left/right ratio sweeps minus 13.2 to plus 13.2 dB. Assignable clickable points not separately measured: cross-modulation depth, logic amount and threshold, exciter amount, oscillator level. Oscillator level behaves as amp per voice. The rest inherit their host parameters, measured in the expanded paper.</p>
</div>
</section>
<section class="module" aria-label="5. Delay and fade">
<div class="module-title">5. Delay and fade</div>
<div class="module-body">
<p>Delay 0.30 s, fade 1.20 s, width destination, 4 s note. Fade mode is an arrangement decision with a measured size. Fade-in delivers mean squared gain 0.725 of full modulation energy and ends at full motion, last-second centroid range 171 Hz, the unfaded value. Fade-out delivers 0.175 and ends still, last-second range zero, the null floor. In-out delivers 0.200, a single swell of motion peaking at 1.50 s and gone by 2.70 s.</p>
<figure style="margin:0;"><img src="/assets/research/dampen-chirp-lfo/fig4-lfo-delay-fade.png" alt="Figure 4. Delay and fade gain curves, in, out, in-out. Horizontal axis: seconds. Vertical " style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Figure 4. Delay and fade gain curves, in, out, in-out. Horizontal axis: seconds. Vertical axis: fade gain and effective LFO output.</p>
<p>Half-depth arrives at 0.90 s in all three modes, delay plus half the fade. First-second ranges confirm the delay holds modulation off the attack: fade-in and in-out start near-still at 80 Hz, fade-out starts moving at 140 Hz. Preset consequence: fade-in for pads that bloom, fade-out for attacks that settle, in-out for one gesture per note.</p>
<p>Offset, retrigger and free-run change only LFO phase at note-on. They change no steady figure, which is why they are panel behaviour, not a measurement row. Keyfollow rate likewise: panel behaviour, specified, not measured here.</p>
</div>
</section>
<section class="module" aria-label="6. Tempo sync">
<div class="module-title">6. Tempo sync</div>
<div class="module-body">
<p>MIDI-syncable divisions including dotted, triplet and multi-bar to 16 bars. At 120 BPM in 4/4 the set spans 0.03125 to 32 Hz, three orders of magnitude: 16 bars is a 32 s cycle, 8 bars 16 s, 1 bar 2 s, half note 1 Hz, quarter 2 Hz, eighth 4 Hz, eighth triplet 6 Hz, sixteenth 8 Hz, thirty-second 16 Hz, sixty-fourth 32 Hz. The full table with dotted and triplet periods is in the measurements and figure 5.</p>
<figure style="margin:0;"><img src="/assets/research/dampen-chirp-lfo/fig5-lfo-tempo-divisions.png" alt="Figure 5. Tempo-sync divisions at 120 BPM, straight, dotted, triplet, multi-bar to 16 bars" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Figure 5. Tempo-sync divisions at 120 BPM, straight, dotted, triplet, multi-bar to 16 bars. Horizontal axis: division. Vertical axis: rate Hz, log.</p>
<p>The multi-bar end is the point. A 16-bar LFO is slower than any free-running panel rate needs to be, locked to the measure grid so the swell lands on the same bar every pass. Dotted divisions sit 1.5 times longer than straight, triplets two-thirds, so dotted and triplet LFOs phase against straight ones at fixed musical ratios instead of drifting. Eight LFOs at different divisions is a polyrhythmic modulation system, not eight copies of one wobble.</p>
<p>Rates scale linearly with BPM. At the fast end, 1/64 at 120 BPM is already 32 Hz, into the transition regime of section 3. Tempo sync at high BPM is an audio-rate modulation source. BPM-sync interval per measure, interval changing at the start of each measure locked to tempo, is the same clock driving a sequenced parameter instead of an LFO phase.</p>
</div>
</section>
<section class="module" aria-label="7. Random against trapezoid">
<div class="module-title">7. Random against trapezoid</div>
<div class="module-body">
<p>Sixty seconds of control signal at 2 Hz. Trapezoid spends 55.2 percent of its time beyond plus and minus 0.9, standard deviation 0.817, the largest of any non-square shape, and never jumps: maximum step 0.016. Full-depth, predictable, click-free by construction. Random sample-hold spends only 10.8 percent beyond 0.9, standard deviation 0.584, matching uniform theory, but steps up to 1.86 in one sample, the largest discontinuity after square. That is why the 3 ms control smoothing is in the model.</p>
<p>On width that shows up as random&#x27;s smaller motion at equal peak depth: random depth is usually partial depth. Random on width reads as stepped recolouring. Trapezoid reads as held extremes with clean travel between. Square and sine are the references: square standard deviation 1.000, 100 percent at extremes; sine 0.707, 28.4 percent beyond 0.9.</p>
<p>Production note: random statistics are one seeded run; distribution figures match uniform theory, individual step sequences differ per run. Per-voice random seeds must differ across Wave 1 to Wave 4 or the four waves step together and the stack collapses to one gesture.</p>
</div>
</section>
<section class="module" aria-label="8. Eight LFOs rolling">
<div class="module-title">8. Eight LFOs rolling</div>
<div class="module-body">
<p>Two LFOs per wave, four waves, is the full system. The rolling-stack audio example staggers four waves in, two LFOs each: width plus filter, chirp-point plus amp, width plus pan, pitch plus filter, rates 0.05 to 0.23 Hz, stereo. No single LFO dominates. The stack moves as weather, not as a chorus preset.</p>
<figure style="margin:0;"><img src="/assets/research/dampen-chirp-lfo/fig6-lfo-architecture.png" alt="Figure 6. Eight-LFO routing, two per Wave 1 to Wave 4, destinations and clickable points, " style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Figure 6. Eight-LFO routing, two per Wave 1 to Wave 4, destinations and clickable points, intelligent output -3.0 dBFS.</p>
<p>Interaction with the other papers is composition, not competition. Chirping filter input runs per cycle, synchronous. LFOs run per second, asynchronous, on base cutoff, Q, width, density and level underneath it. Rolling per-wave pitch, filter and envelope layers from the expanded paper carry the slow arrangement. Three rates of motion: cycle, LFO, rolling. Each measured in its own paper, each composing in the log and level domains without fighting.</p>
<p>Depth discipline: bipolar depths, clickable dynamic points, per-wave assignment, group macro. Intelligent output ceiling -3.0 dBFS across the stack. Amp and oscillator-level LFOs at depth must be gain-staged against the ceiling; crest figures in the measurements state the cost at the depths used.</p>
</div>
</section>
<section class="module" aria-label="9. Audio examples and spectral QA">
<div class="module-title">9. Audio examples and spectral QA</div>
<div class="module-body">
<p>Seven audio examples: waveform tour on width; rate ramp 0.5 to 220 Hz into audio range; destinations tour in stereo; delay and fade modes; tempo-sync divisions at 120 BPM; random against trapezoid; eight-LFO rolling stack in stereo. Each track carries its own unique thumbnail with the chirp visual identifier, streaming and downloadable from the article.</p>
<p>All seven pass spectral QA from the written WAVs: peak -3.00 dBFS, zero clipped samples, DC offset below 0.001, zero click spikes, no sub -60 dB run over 500 ms. Demos use the production soft-comparator edge, so demo brightness sits slightly below measured steady-state figures; measurements keep the original law. Numerical QA is not an ear verdict. Ear check on the compiled unit remains owed.</p>
</div>
</section>
<section class="module" aria-label="10. Production mapping and limits">
<div class="module-title">10. Production mapping and limits</div>
<div class="module-body">
<p>Panel: eight LFOs, two per wave, waveform selector, rate Hz and tempo-sync division, delay, fade time and mode, offset, retrigger and free-run, bipolar depth per destination, assignable clickable points. Control smoothing 3 ms on stepped shapes. Random per-voice seeds. Rate resolution fine below 20 Hz, ratio behaviour above.</p>
<p>Limits stated plainly. One pitch, 220 Hz, one base voice, sine carrier. PCM carriers, other Classic13 shapes, high pitch where audio-rate sidebands collide with Nyquist: inferred, not measured. Destination depths musical, not perceptually matched. Filter destination is a one-pole MODEL stand-in; TRUE D50 TVF under LFO unmeasured. Chirp-point modelled as density modulation; cross-modulation, logic, exciter and oscillator-level destinations in the architecture, not separately measured. MIDI clock jitter, keyfollow, phase behaviour: panel and clock behaviour, not measured. Aliasing figures are for the oversampled render; real-time implementation needs its own proof, especially at audio-rate depths.</p>
</div>
</section>
<section class="module" aria-label="11. Historical record and citations">
<div class="module-title">11. Historical record and citations</div>
<div class="module-body">
<p>LFO waveforms, delay, fade, tempo sync and random sample-hold are the classic record, JV-class panel practice included. Trapezoid LFO and width modulation have precedents. What is claimed here is specific: eight LFOs, two per Dampen Chirp wave, width modulation with the source carrier kept audible, chirp-point density as a measured LFO destination, tempo divisions to 16 bars with dotted and triplet ratios, and the measured sub-audio to audio-rate transition against the chirp voice, sideband accounting included. No historical record of that specific combination was found in the December 26, 2026 lookup. Lookup result, not a legal novelty opinion.</p>
<p>Citations: [1] Resofactor, <a href="/damped-chirp/">Damped Chirp, <strong>FIN-DSP</strong> Research</a>, December 26, 2026. [2] Resofactor, <strong>FIN-DSP</strong>-AR-2027-002, <a href="/expanded-dampen-chirp/">Expanded Dampen Chirp, <strong>FIN-DSP</strong> Audio Research</a>, January 2, 2027. [3] Resofactor, <strong>FIN-DSP</strong>-AR-2027-003, <a href="/chirping-filter/">Chirping Filter, <strong>FIN-DSP</strong> Audio Research</a>, January 2, 2027. [4] <strong>FIN-DSP</strong> Audio Research index, <a href="/research/audio/">fin-dsp.github.io/research/audio/</a>.</p>
</div>
</section>
<section class="module" aria-label="12. Conclusion">
<div class="module-title">12. Conclusion</div>
<div class="module-body">
<p>The LFO system measured here does three jobs. It recolours, width and filter and chirp-point moving timbre at musical rates with the pitch held by the kept carrier. It arranges, delay and fade and 16-bar tempo divisions placing motion on the grid. And at audio rate it synthesises, sidebands landing on the harmonic grid until the LFO is part of the oscillator. Shape is dwell time, destination is strength, rate is regime. All three are now numbers, not adjectives.</p>
<p>Dampen Chirp LFO system as described in this paper is <strong>FIN-DSP</strong> and Resofactor intellectual property, first published January 2, 2027. Cite as: Resofactor, <strong>FIN-DSP</strong>-AR-2027-004, Dampen Chirp LFO, <strong>FIN-DSP</strong> Audio Research, January 2, 2027.</p>
<p>Resofactor, Founder, <strong>FIN-DSP</strong>. <a href="/">fin-dsp.github.io</a></p>
</div>
</section>
<section class="module" aria-label="Audio examples">
<div class="module-title">Audio Examples — Spectral QA Passed</div>
<div class="module-body">
<p>Every example peak -3.00 dBFS, zero clipped samples, DC offset below 0.001, zero click spikes. Each example has its own unique thumbnail with the chirp visual identifier: cyan carrier, orange inverse chirp inside one cycle. SoundCloud streaming follows on the <strong>FIN-DSP</strong> SoundCloud; downloadable WAVs are here.</p>
<figure style="margin:0;"><img src="/assets/research/dampen-chirp-lfo/01-lfo-waveform-tour-on-width-thumbnail.jpg" alt="01 Lfo Waveform Tour On Width unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<div class="findsp-sc-player"><iframe width="100%" height="450" scrolling="no" frameborder="no" allow="autoplay" title="01 Lfo Waveform Tour On Width on SoundCloud" loading="lazy" src="https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Ffin-dsp%2F01-lfo-waveform-tour-on-width&color=%2300a8ff&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false"></iframe><div class="findsp-sc-mask findsp-sc-art"></div><div class="findsp-sc-mask findsp-sc-list"></div><div class="findsp-sc-mask findsp-sc-foot"></div></div>
<p>01 Lfo Waveform Tour On Width — <a href="https://soundcloud.com/fin-dsp/01-lfo-waveform-tour-on-width" target="_blank" rel="noopener">SoundCloud</a> · <a href="/assets/research/dampen-chirp-lfo/01-lfo-waveform-tour-on-width.wav">download WAV</a></p>
<figure style="margin:0;"><img src="/assets/research/dampen-chirp-lfo/02-lfo-rate-ramp-into-audio-range-thumbnail.jpg" alt="02 Lfo Rate Ramp Into Audio Range unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<div class="findsp-sc-player"><iframe width="100%" height="450" scrolling="no" frameborder="no" allow="autoplay" title="02 Lfo Rate Ramp Into Audio Range on SoundCloud" loading="lazy" src="https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Ffin-dsp%2F02-lfo-rate-ramp-into-audio-range&color=%2300a8ff&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false"></iframe><div class="findsp-sc-mask findsp-sc-art"></div><div class="findsp-sc-mask findsp-sc-list"></div><div class="findsp-sc-mask findsp-sc-foot"></div></div>
<p>02 Lfo Rate Ramp Into Audio Range — <a href="https://soundcloud.com/fin-dsp/02-lfo-rate-ramp-into-audio-range" target="_blank" rel="noopener">SoundCloud</a> · <a href="/assets/research/dampen-chirp-lfo/02-lfo-rate-ramp-into-audio-range.wav">download WAV</a></p>
<figure style="margin:0;"><img src="/assets/research/dampen-chirp-lfo/03-lfo-destinations-tour-thumbnail.jpg" alt="03 Lfo Destinations Tour unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<div class="findsp-sc-player"><iframe width="100%" height="450" scrolling="no" frameborder="no" allow="autoplay" title="03 Lfo Destinations Tour on SoundCloud" loading="lazy" src="https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Ffin-dsp%2F03-lfo-destinations-tour&color=%2300a8ff&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false"></iframe><div class="findsp-sc-mask findsp-sc-art"></div><div class="findsp-sc-mask findsp-sc-list"></div><div class="findsp-sc-mask findsp-sc-foot"></div></div>
<p>03 Lfo Destinations Tour — <a href="https://soundcloud.com/fin-dsp/03-lfo-destinations-tour" target="_blank" rel="noopener">SoundCloud</a> · <a href="/assets/research/dampen-chirp-lfo/03-lfo-destinations-tour.wav">download WAV</a></p>
<figure style="margin:0;"><img src="/assets/research/dampen-chirp-lfo/04-lfo-delay-and-fade-modes-thumbnail.jpg" alt="04 Lfo Delay And Fade Modes unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<div class="findsp-sc-player"><iframe width="100%" height="450" scrolling="no" frameborder="no" allow="autoplay" title="04 Lfo Delay And Fade Modes on SoundCloud" loading="lazy" src="https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Ffin-dsp%2F04-lfo-delay-and-fade-modes&color=%2300a8ff&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false"></iframe><div class="findsp-sc-mask findsp-sc-art"></div><div class="findsp-sc-mask findsp-sc-list"></div><div class="findsp-sc-mask findsp-sc-foot"></div></div>
<p>04 Lfo Delay And Fade Modes — <a href="https://soundcloud.com/fin-dsp/04-lfo-delay-and-fade-modes" target="_blank" rel="noopener">SoundCloud</a> · <a href="/assets/research/dampen-chirp-lfo/04-lfo-delay-and-fade-modes.wav">download WAV</a></p>
<figure style="margin:0;"><img src="/assets/research/dampen-chirp-lfo/05-lfo-tempo-sync-divisions-120bpm-thumbnail.jpg" alt="05 Lfo Tempo Sync Divisions 120Bpm unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<div class="findsp-sc-player"><iframe width="100%" height="450" scrolling="no" frameborder="no" allow="autoplay" title="05 Lfo Tempo Sync Divisions 120Bpm on SoundCloud" loading="lazy" src="https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Ffin-dsp%2F05-lfo-tempo-sync-divisions-120bpm&color=%2300a8ff&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false"></iframe><div class="findsp-sc-mask findsp-sc-art"></div><div class="findsp-sc-mask findsp-sc-list"></div><div class="findsp-sc-mask findsp-sc-foot"></div></div>
<p>05 Lfo Tempo Sync Divisions 120Bpm — <a href="https://soundcloud.com/fin-dsp/05-lfo-tempo-sync-divisions-120bpm" target="_blank" rel="noopener">SoundCloud</a> · <a href="/assets/research/dampen-chirp-lfo/05-lfo-tempo-sync-divisions-120bpm.wav">download WAV</a></p>
<figure style="margin:0;"><img src="/assets/research/dampen-chirp-lfo/06-lfo-random-sample-hold-vs-trapezoid-thumbnail.jpg" alt="06 Lfo Random Sample Hold Vs Trapezoid unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<div class="findsp-sc-player"><iframe width="100%" height="450" scrolling="no" frameborder="no" allow="autoplay" title="06 Lfo Random Sample Hold Vs Trapezoid on SoundCloud" loading="lazy" src="https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Ffin-dsp%2F06-lfo-random-sample-hold-vs-trapezoid&color=%2300a8ff&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false"></iframe><div class="findsp-sc-mask findsp-sc-art"></div><div class="findsp-sc-mask findsp-sc-list"></div><div class="findsp-sc-mask findsp-sc-foot"></div></div>
<p>06 Lfo Random Sample Hold Vs Trapezoid — <a href="https://soundcloud.com/fin-dsp/06-lfo-random-sample-hold-vs-trapezoid" target="_blank" rel="noopener">SoundCloud</a> · <a href="/assets/research/dampen-chirp-lfo/06-lfo-random-sample-hold-vs-trapezoid.wav">download WAV</a></p>
<figure style="margin:0;"><img src="/assets/research/dampen-chirp-lfo/07-eight-lfo-rolling-stack-thumbnail.jpg" alt="07 Eight Lfo Rolling Stack unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<div class="findsp-sc-player"><iframe width="100%" height="450" scrolling="no" frameborder="no" allow="autoplay" title="07 Eight Lfo Rolling Stack on SoundCloud" loading="lazy" src="https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Ffin-dsp%2F07-eight-lfo-rolling-stack&color=%2300a8ff&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false"></iframe><div class="findsp-sc-mask findsp-sc-art"></div><div class="findsp-sc-mask findsp-sc-list"></div><div class="findsp-sc-mask findsp-sc-foot"></div></div>
<p>07 Eight Lfo Rolling Stack — <a href="https://soundcloud.com/fin-dsp/07-eight-lfo-rolling-stack" target="_blank" rel="noopener">SoundCloud</a> · <a href="/assets/research/dampen-chirp-lfo/07-eight-lfo-rolling-stack.wav">download WAV</a></p>
</div>
</section>
<section class="module" aria-label="Paper download and intellectual property">
<div class="module-title">Paper Download, Intellectual Property, Cite As</div>
<div class="module-body">
<p><b><a href="/assets/research/dampen-chirp-lfo/FIN-DSP-AR-2027-004-dampen-chirp-lfo.pdf">Download the research paper (PDF, 13 pages)</a></b></p>
<p>Cite as: Resofactor, <strong>FIN-DSP</strong>-AR-2027-004, <a href="/dampen-chirp-lfo/">Dampen Chirp LFO, <strong>FIN-DSP</strong> Audio Research</a>, January 2, 2027.</p>
<p>Intellectual property: the synthesis methods described in this paper are <strong>FIN-DSP</strong> and Resofactor intellectual property. All rights reserved. Third-party names are nominative only, for identification and research. No copied code, firmware, samples, ROM waveforms, factory presets, panel artwork or manual text.</p>
<p>Companion papers: <a href="/damped-chirp/">Damped Chirp</a> (December 26, 2026), <a href="/expanded-dampen-chirp/">Expanded Dampen Chirp</a>, <a href="/chirping-filter/">Chirping Filter</a>, <a href="/dampen-chirp-lfo/">Dampen Chirp LFO</a>.</p>
<p>Resofactor, Founder, <strong>FIN-DSP</strong>.</p>
</div>
</section>
