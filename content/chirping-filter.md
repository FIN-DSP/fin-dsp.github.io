---
title: "Chirping Filter — Cutoff and Resonance Driven by the Dampen Chirp Inside the Cycle"
description: "FIN-DSP Audio Research FIN-DSP-AR-2027-003: chirping filter cutoff and resonance input driven by the Dampen Chirp inside the cycle. Measurements, audio examples, 11-page paper."
url: "/chirping-filter/"
image: "/assets/hero/hero-86-chirping-filter.jpg"
---

<p><a href="/research/">Research</a> &gt; <a href="/research/audio/">Audio Research</a> &gt; Chirping Filter</p>
<section class="module" aria-label="Chirping Filter research paper">
<div class="module-title" style="font-family:Tahoma,Verdana,sans-serif;font-size:12px;letter-spacing:.07em;"><strong>FIN-DSP</strong> RESEARCH PAPER: CHIRPING FILTER — <strong>FIN-DSP</strong>-AR-2027-003</div>
<div class="module-body" style="padding:0;">
<figure style="margin:0;"><picture><source media="(max-width: 800px)" srcset="/assets/hero/hero-86-chirping-filter-800.jpg"><img src="/assets/hero/hero-86-chirping-filter.jpg" srcset="/assets/hero/hero-86-chirping-filter-400.jpg 400w, /assets/hero/hero-86-chirping-filter-800.jpg 800w, /assets/hero/hero-86-chirping-filter.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="FIN-DSP Chirping Filter hero" width="1920" height="1080" style="display:block;width:100%;height:auto" /></picture></figure>
</div>
</section>
<section class="module" aria-label="Abstract">
<div class="module-title">Abstract</div>
<div class="module-body">
<p>A filter sweep usually comes from an envelope or an LFO: slow, external, indifferent to the waveform passing through it. This paper gives the filter a different input. The Dampen Chirp itself, the inverse inner wave that starts at ten times the carrier rate and falls exponentially to the carrier rate inside every cycle, drives filter cutoff and resonance. The filter opens where the chirp is dense and closes where it relaxes, every period, locked to pitch.</p>
<p>Cutoff amount and resonance amount are signed controls, minus 3 to plus 3 octaves of span across the cycle, per wave, on top of each wave&#x27;s rolling base cutoff and Q. Positive cutoff amount brightens and widens against a static filter at the same geometric mean: centroid up 14.6 percent and 99 percent bandwidth up 2.25 times at depth 3. Negative amount darkens and fattens, fundamental share rising to 42.0 percent. Chirping resonance thins more than it brightens, fundamental share collapsing 12.2 to 6.5 percent. In phase and anti-phase combinations are two distinct timbres from the same amounts.</p>
<p>Because the modulation is synchronous with the carrier, it creates no inharmonic sidebands. Harmonic energy stays 99.99 to 100.00 percent. This is not an LFO filter sweep. It is a per-cycle waveshape change, retriggered every period, measured across base cutoff, direction, control source, pitch, density, per-wave assignment and high-Q stability, with two spectral-QA-passed audio examples.</p>
<p>Colour key throughout: cyan is the carrier, orange is the chirp, white is the pulse-width result and the original law, green is cutoff trajectory, magenta is resonance and cross-modulation contrast. In sweep figures white is null, cyan moderate, orange maximum.</p>
</div>
</section>
<section class="module" aria-label="1. Where this paper sits">
<div class="module-title">1. Where this paper sits</div>
<div class="module-body">
<p><strong>FIN-DSP</strong>-AR-2027-002, Expanded Dampen Chirp, generalised the law: density, fade and duty-arch depth measured, carrier freed to a 4,737-entry table, four waves in two logic groups, cross-modulation, self-modulation, rolling per-wave pitch, filter and envelopes. The filter in that account was a destination. This paper makes the chirp the filter&#x27;s input.</p>
<p>The original law, December 26, 2026: one carrier cycle, inverse inner wave packed inside, frequency falling exponentially from density times carrier rate to carrier rate, amplitude fading linearly, pulse width breathing narrow, wide, narrow. The inner wave&#x27;s instantaneous frequency ratio is known at every point in the cycle. That known trajectory is a control signal waiting to be used. This paper uses it.</p>
<p>Three papers, three accounts. Expanded Dampen Chirp is the engine. Chirping Filter is the filter input. The LFO paper, <strong>FIN-DSP</strong>-AR-2027-004, is slow modulation: eight LFOs, destinations, delay and fade, tempo sync. The distinction matters. LFO modulation is asynchronous and creates sidebands. Chirp modulation is synchronous and creates none. Same filter, two different physics.</p>
</div>
</section>
<section class="module" aria-label="2. The control signal">
<div class="module-title">2. The control signal</div>
<div class="module-body">
<p>Let frac be position inside the carrier cycle, 0 to 1, and density D the inner wave&#x27;s starting ratio, default 10. Instantaneous ratio r(frac) = D exp(-ln D x frac). The default control source, CHIRP FREQ, is s(frac) = ln r / ln D = 1 - frac. It is 1 at the cycle start, where the inner wave runs at D times carrier rate, and 0 at the end, where it arrives at carrier rate. A straight ramp down, derived from an exponential frequency law, exact at every sample.</p>
<p>Two further sources are specified. CHIRP ENV follows the fade envelope, s = 1 - fade x frac. CHIRP PHASE follows normalised inner phase, concave, spending longer near the top. Measured honestly: CHIRP ENV at fade 1 is identical to CHIRP FREQ, s = 1 - frac both ways, and the paper states that identity rather than hiding it behind a selector. ENV at fade 0.5 measured brighter mainly because its mean s is 0.75, shifting mean cutoff up half an octave. PHASE measured darker because its mean sits below 0.5. Production therefore mean-centres every source to 0.5 before amount, so the selector chooses shape only. Centred-source rows are still owed and listed as a gap.</p>
<p>Assignment is per wave. Wave 1 to Wave 4 each use their own chirp phase, from their own pitch, and their own filter instance. The chirp term adds in the log domain on top of the rolling per-wave base cutoff and Q, so rolling mode and chirping input compose: slow rolling underneath, per-cycle chirp on top. A group macro scales both waves of a group.</p>
</div>
</section>
<section class="module" aria-label="3. Cutoff and resonance laws">
<div class="module-title">3. Cutoff and resonance laws</div>
<div class="module-body">
<p>Cutoff law: log2 f_cut = log2 f_base + CUT_AMT (s - 0.5). CUT_AMT is the total span in octaves across the cycle, signed, minus 3 to plus 3. Positive falls through the cycle: bright attack, dark tail, following the damped chirp&#x27;s own energy, which sits early. Negative rises: dark attack, opening late. Base cutoff f_base is the geometric mean, so a static filter at f_base is the exact same-mean comparison. Every brightening figure in this paper is against that fair static reference, not against a darker straw man.</p>
<p>Resonance law: log2 Q = log2 Q_base + RES_AMT (s - 0.5). RES_AMT is total Q span in octaves of Q, signed, minus 3 to plus 3. Q_base is the geometric mean Q. Positive resonance amount peaks early in the cycle where the chirp is dense. Negative peaks late, against the cutoff fall if cutoff amount is positive. That phase relationship turns out to be a timbre control in its own right.</p>
<p>The measurement filter is a two-pole TPT state-variable lowpass, coefficients updated every oversampled sample, state never reset. Smoothing is a one-pole on log cutoff and log Q targets, time constant the lesser of 0.12 ms and 3 percent of carrier period, rounding the control reset at the cycle boundary instead of stepping coefficients. Effective span after smoothing is 0.88, 1.75 and 2.63 octaves for nominal 1, 2 and 3, geometric mean preserved. Clamps before smoothing: cutoff 40 Hz to the lesser of 18 kHz and 0.45 internal rate, Q 0.5 to 12. This is a measurement model, not the production TRUE D50 or MODEL modes, and the paper never calls it one.</p>
</div>
</section>
<section class="module" aria-label="4. Chirping cutoff measured">
<div class="module-title">4. Chirping cutoff measured</div>
<div class="module-body">
<p>Core sweep: base cutoff 1,200 Hz, Q 1 static, input the pulse-width result at density 10, 220 Hz. The static filter darkens the source centroid from 1,707 to 861 Hz. Chirping at the same geometric mean brightens it back: 937 Hz at depth 1, up 8.8 percent against static; 970 Hz at depth 2, up 12.7 percent; 987 Hz at depth 3, up 14.6 percent. Centroid gains diminish with depth. Bandwidth does not: 99 percent bandwidth 1,760 Hz static to 3,960 Hz at depth 3, 2.25 times wider. Fundamental share falls 26.5 to about 22 percent. Odd/even balance flips from odd-leaning to even-leaning by depth 2.</p>
<figure style="margin:0;"><img src="/assets/research/chirping-filter/fig7-chirping-filter.png" alt="Figure 1. Top: smoothed cutoff and resonance trajectories inside one carrier cycle against" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Figure 1. Top: smoothed cutoff and resonance trajectories inside one carrier cycle against the ideal law. Horizontal axis: cycle position. Vertical axes: cutoff Hz and Q, log scale. Bottom: harmonic stem spectra, static against depth 2, depth 3 and resonance depth 3. Horizontal axis: harmonic frequency. Vertical axis: amplitude dB. Colour key in legend.</p>
<p>Direction is decisive. Inverted depth minus 2 gives centroid 627 Hz, 27 percent darker than static and 35 percent darker than plus 2, with fundamental share 40.9 percent. The source energy sits early in the cycle. Opening the filter late lets little through. Positive amount is the musical default. Negative is a fundamental-heavy darkening mode, not a mirror image. The full signed axis, minus 3 to plus 3, is strongly asymmetric: positive saturates, 937, 970, 987 Hz; negative keeps darkening, 747, 627, 560 Hz, fundamental rising to 42.0 percent. One signed control covers brighten-and-widen one way, darken-and-fatten the other.</p>
<p>Base cutoff decides how much the chirp matters. At base 600 Hz, depth 2 lifts centroid 391 to 675 Hz, up 72 percent. At 300 Hz, up 30 percent, with DC energy jumping to 38.5 percent, blocked in production. At 4,800 Hz the lift is only 4.9 percent. Chirping cutoff is a low and mid base tool. Above the source centroid it becomes a subtle waveshape control. Preset guidance follows the table: park the base where the static filter bites, then let the chirp open it every cycle.</p>
</div>
</section>
<section class="module" aria-label="5. Chirping resonance measured">
<div class="module-title">5. Chirping resonance measured</div>
<div class="module-body">
<p>Resonance sweep: cutoff static 1,200 Hz, base Q 2, resonance depth 0 to 3. Chirping resonance at the same geometric-mean Q brightens less than chirping cutoff but thins more. Centroid rises 1,031 to 1,099 Hz at depth 3, up 6.6 percent. Fundamental share collapses 12.2 to 6.5 percent. DC energy falls 4.4 to 2.5 percent. Crest rises 7.30 to 7.87 dB and RMS falls at the same peak. Bandwidth does not move, 1,760 Hz throughout: resonance chirp redistributes energy inside the band rather than widening it.</p>
<p>Effective Q span after smoothing is 0.75 to 4.64 at nominal depth 3 against an ideal 0.71 to 5.66, geometric mean 2.002, preserved. The smoothing cost is measured and stated, not hidden in the nominal control value.</p>
<p>Combined amounts split by phase. In phase, cutoff plus 2 and resonance plus 2, is the brightest filtered case in the core set, centroid 1,191 Hz, fundamental 11.0 percent. Anti-phase, cutoff plus 2 and resonance minus 2, is darker at 1,051 Hz but much fuller: fundamental 18.7 percent, RMS -9.33 against -10.76 dBFS in phase. Same amounts, opposite resonance phase, two distinct timbres. Both are legitimate presets. Neither dominates.</p>
</div>
</section>
<section class="module" aria-label="6. Pitch, density and per-wave assignment">
<div class="module-title">6. Pitch, density and per-wave assignment</div>
<div class="module-body">
<p>Pitch sweep at fixed base 1,200 Hz: depth 2 lifts centroid 8.3 percent at 110 Hz, 12.7 percent at 220 Hz, 72.9 percent at 440 Hz, 782 to 1,352 Hz, and 29.5 percent at 880 Hz. The effect grows as pitch rises toward the base. Static rows at 440 and 880 Hz are fundamental-dominated, 58.9 and 75.9 percent; chirping restores harmonic content the static filter removed. What matters is the ratio base over carrier, provided smoothing time tracks the period as specified. Key-tracking laws are inferred from that ratio invariance, not separately measured, and the paper says so.</p>
<p>Density and chirping cutoff reinforce each other. Chirp gain grows with density: centroid up 10.9 percent at density 4, 12.7 percent at density 10, 79.5 percent at density 24, 629 to 1,129 Hz. High density puts more energy early in the cycle, exactly where positive chirp opens the filter. Density 24 crest also jumps 5.93 to 8.17 dB. Watch headroom there; the intelligent output stage handles it, but preset gain staging must account for it.</p>
<p>Per-wave assignment is a real arrangement control, not a macro duplicate. Two octave waves, own phase and filter each: both chirping plus 2 is brightest, centroid 1,397 against 1,265 Hz both static. Chirping only the low wave is slightly darker than both static, because the static high wave dominates the top. Opposed amounts, low plus 2 and high minus 2, drop centroid to 1,011 Hz with the fullest fundamental of the chirped cases, 11.2 percent. Four-wave production assignment is specified from this two-wave measurement, not measured at full size.</p>
</div>
</section>
<section class="module" aria-label="7. Stability and headroom">
<div class="module-title">7. Stability and headroom</div>
<div class="module-body">
<p>High-Q stability was measured to the clamp. Base Q 4, 8 and 12, resonance depth 0 and 2, cutoff static. No instability anywhere. Every row finite. At base Q 8 with resonance depth 2, the Q target peaks at 16 and the 12 clamp engages on 20.8 percent of oversampled samples. At base Q 12 depth 2 it engages on 50.0 percent. The clamp is doing real work and must stay in production, before smoothing, exactly as specified.</p>
<p>Raw peak before normalisation reaches 4.62 times full scale at base Q 12 static. Resonance chirp raises raw peak further at base Q 4, 2.89 to 3.54. Production needs Q-tracked gain compensation ahead of the -3.0 dBFS intelligent-output ceiling, roughly 13 dB at the top of the Q range, or the limiter does all of it and the timbre pays. That is a production requirement measured here, not a suggestion.</p>
<p>Zipper protection is structural: continuous filter state, coefficients smoothed in the log domain, control reset rounded over 0.12 ms at 220 Hz. Maximum sample delta in the audio examples is 0.149 and 0.097, far below the 0.60 click threshold. The filter itself slew-limits the output. Host-rate implementation still needs its own aliasing and zipper measurement, including smoothing behaviour when the internal rate is not oversampled.</p>
</div>
</section>
<section class="module" aria-label="8. Audio examples and spectral QA">
<div class="module-title">8. Audio examples and spectral QA</div>
<div class="module-body">
<p>Two audio examples accompany this paper. Chirping filter cutoff: alternating notes, amount steps 0, 1, 2, 3 octaves every two notes, base 1,200 Hz, Q 1. Chirping resonance: same notes, resonance depth steps 0 to 3, cutoff static, base Q 2. Each track carries its own unique thumbnail with the chirp visual identifier, and each is downloadable from the article as well as streaming.</p>
<p>Both pass spectral QA measured from the written WAV: peak exactly -3.00 dBFS, zero clipped samples, DC offset 1.4e-05 and 7.7e-06, zero click spikes, longest sub -60 dB run 3.5 and 3.8 ms. Centroids 611 and 805 Hz. The resonance example is quiet by design, RMS -13.60 dBFS, crest 10.60 dB: static cutoff with chirping Q thins the fundamental, exactly as section 5 measures. Numerical QA is not an ear verdict; ear check on the compiled unit remains owed.</p>
</div>
</section>
<section class="module" aria-label="9. Production mapping">
<div class="module-title">9. Production mapping</div>
<div class="module-body">
<p>Controls: CUT_AMT and RES_AMT per wave, signed, clickable dynamic points, group macro scaling both waves. Source selector CHIRP FREQ, CHIRP ENV, CHIRP PHASE, mean-centred before amount. Base cutoff and Q come from the rolling per-wave filter layer and its envelopes and LFOs; the chirp term adds in the log domain. Slow modulation and per-cycle modulation compose without fighting, because they operate at different rates on the same log parameters.</p>
<p>Filter modes: TRUE D50 approximates the classic TVF character, quantized cutoff, resonance as added sine, PCM partials unfiltered. MODEL is a proper modelled resonant low-pass any wave passes through. Everything measured here is the TPT state-variable model. Production modes may differ, especially resonance behaviour near the clamp. Chirp modulation of TRUE D50 and MODEL is owed measurement, stated plainly, not claimed from the model.</p>
<p>Preset guidance from the tables. Bright articulated bass: base 600 Hz, cutoff amount plus 2, resonance amount plus 1. Full dark fundamental: cutoff amount minus 2, resonance amount 0. Bright thin lead: in-phase plus 2, plus 2. Full bright pad layer: anti-phase plus 2, minus 2, waves opposed. High density plus chirping cutoff for maximum early-cycle energy, gain staged for the crest jump.</p>
</div>
</section>
<section class="module" aria-label="10. Limits and gaps">
<div class="module-title">10. Limits and gaps</div>
<div class="module-body">
<p>Model filter, not production TRUE D50 or MODEL. Mean-centred ENV and PHASE source rows still owed. Rolling base interaction, chirp term on a moving rolling cutoff, and group-macro scaling are specified, not measured. Slow EG and LFO interaction under the per-cycle chirp belongs partly to the LFO paper and is cross-referenced there, not duplicated.</p>
<p>One carrier family measured, pulse-width result with sine carrier in the demos. Other carriers and table banks under chirping filter are unmeasured. Pitch sweep holds base fixed; key-tracking inferred. Per-wave model is two octave waves. Real-time rate proof owed. No ear check was possible in the measurement environment.</p>
<p>None of those gaps weaken what is measured: same-mean static comparisons, signed amount asymmetry, phase-split combinations, density reinforcement, clamp accounting and headroom requirement are all tabled numbers, reproducible from the scripts in the <strong>FIN-DSP</strong> research repository.</p>
</div>
</section>
<section class="module" aria-label="11. Historical record and citations">
<div class="module-title">11. Historical record and citations</div>
<div class="module-body">
<p>Filter cutoff modulation by envelope and LFO is the classic record. Audio-rate filter modulation exists in modular practice. What is claimed here is specific: the Dampen Chirp inner-wave trajectory, derived from its exponential frequency law, as a synchronous per-cycle cutoff and resonance input, signed in octaves around a geometric-mean base, per wave, composing with rolling base parameters, measured against same-mean static references. No historical record of that specific combination was found in the December 26, 2026 lookup. That is a lookup result, not a legal novelty opinion.</p>
<p>Citations: [1] Resofactor, <a href="/damped-chirp/">Damped Chirp, <strong>FIN-DSP</strong> Research</a>, December 26, 2026. [2] Resofactor, <strong>FIN-DSP</strong>-AR-2027-002, <a href="/expanded-dampen-chirp/">Expanded Dampen Chirp, <strong>FIN-DSP</strong> Audio Research</a>, January 2, 2027. [3] Resofactor, <strong>FIN-DSP</strong>-AR-2027-004, <a href="/dampen-chirp-lfo/">Dampen Chirp LFO, <strong>FIN-DSP</strong> Audio Research</a>, January 2, 2027. [4] Zavalishin, <a href="https://www.dsprelated.com/showabstract/3910.php" target="_blank" rel="noopener">The Art of VA Filter Design</a>, TPT state-variable filter. [5] <strong>FIN-DSP</strong> Audio Research index, <a href="/research/audio/">fin-dsp.github.io/research/audio/</a>.</p>
</div>
</section>
<section class="module" aria-label="12. Conclusion">
<div class="module-title">12. Conclusion</div>
<div class="module-body">
<p>The chirp was already a control signal. Its frequency trajectory is known exactly at every point in the cycle, it resets every period, and its energy sits where its frequency is highest. Feeding that trajectory into cutoff and resonance gives a filter that breathes with the waveform instead of sweeping across it: brighter and wider one way, darker and fatter the other, phase-split combinations between, no inharmonic sidebands, stable to the clamp, headroom accounted.</p>
<p>Chirping Filter synthesis as described in this paper is <strong>FIN-DSP</strong> and Resofactor intellectual property, first published January 2, 2027. Cite as: Resofactor, <strong>FIN-DSP</strong>-AR-2027-003, Chirping Filter, <strong>FIN-DSP</strong> Audio Research, January 2, 2027.</p>
<p>Resofactor, Founder, <strong>FIN-DSP</strong>. <a href="/">fin-dsp.github.io</a></p>
</div>
</section>
<section class="module" aria-label="Audio examples">
<div class="module-title">Audio Examples — Spectral QA Passed</div>
<div class="module-body">
<p>Every example peak -3.00 dBFS, zero clipped samples, DC offset below 0.001, zero click spikes. Each example has its own unique thumbnail with the chirp visual identifier: cyan carrier, orange inverse chirp inside one cycle. SoundCloud streaming follows on the <strong>FIN-DSP</strong> SoundCloud; downloadable WAVs are here.</p>
<figure style="margin:0;"><img src="/assets/research/chirping-filter/09-dampen-chirp-chirping-filter-cutoff-thumbnail.jpg" alt="09 Dampen Chirp Chirping Filter Cutoff unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<div class="findsp-sc-player"><iframe width="100%" height="450" scrolling="no" frameborder="no" allow="autoplay" title="09 Dampen Chirp Chirping Filter Cutoff on SoundCloud" loading="lazy" src="https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Ffin-dsp%2F09-dampen-chirp-chirping-filter-cutoff&color=%2300a8ff&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false"></iframe><div class="findsp-sc-mask findsp-sc-art"></div><div class="findsp-sc-mask findsp-sc-list"></div><div class="findsp-sc-mask findsp-sc-foot"></div></div>
<p>09 Dampen Chirp Chirping Filter Cutoff — <a href="https://soundcloud.com/fin-dsp/09-dampen-chirp-chirping-filter-cutoff" target="_blank" rel="noopener">SoundCloud</a> · <a href="/assets/research/chirping-filter/09-dampen-chirp-chirping-filter-cutoff.wav">download WAV</a></p>
<figure style="margin:0;"><img src="/assets/research/chirping-filter/10-dampen-chirp-chirping-resonance-thumbnail.jpg" alt="10 Dampen Chirp Chirping Resonance unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<div class="findsp-sc-player"><iframe width="100%" height="450" scrolling="no" frameborder="no" allow="autoplay" title="10 Dampen Chirp Chirping Resonance on SoundCloud" loading="lazy" src="https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Ffin-dsp%2F10-dampen-chirp-chirping-resonance&color=%2300a8ff&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false"></iframe><div class="findsp-sc-mask findsp-sc-art"></div><div class="findsp-sc-mask findsp-sc-list"></div><div class="findsp-sc-mask findsp-sc-foot"></div></div>
<p>10 Dampen Chirp Chirping Resonance — <a href="https://soundcloud.com/fin-dsp/10-dampen-chirp-chirping-resonance" target="_blank" rel="noopener">SoundCloud</a> · <a href="/assets/research/chirping-filter/10-dampen-chirp-chirping-resonance.wav">download WAV</a></p>
</div>
</section>
<section class="module" aria-label="Paper download and intellectual property">
<div class="module-title">Paper Download, Intellectual Property, Cite As</div>
<div class="module-body">
<p><b><a href="/assets/research/chirping-filter/FIN-DSP-AR-2027-003-chirping-filter.pdf">Download the research paper (PDF, 11 pages)</a></b></p>
<p>Cite as: Resofactor, <strong>FIN-DSP</strong>-AR-2027-003, <a href="/chirping-filter/">Chirping Filter, <strong>FIN-DSP</strong> Audio Research</a>, January 2, 2027.</p>
<p>Intellectual property: the synthesis methods described in this paper are <strong>FIN-DSP</strong> and Resofactor intellectual property. All rights reserved. Third-party names are nominative only, for identification and research. No copied code, firmware, samples, ROM waveforms, factory presets, panel artwork or manual text.</p>
<p>Companion papers: <a href="/damped-chirp/">Damped Chirp</a> (December 26, 2026), <a href="/expanded-dampen-chirp/">Expanded Dampen Chirp</a>, <a href="/chirping-filter/">Chirping Filter</a>, <a href="/dampen-chirp-lfo/">Dampen Chirp LFO</a>.</p>
<p>Resofactor, Founder, <strong>FIN-DSP</strong>.</p>
</div>
</section>
