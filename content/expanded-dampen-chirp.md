---
title: "Expanded Dampen Chirp — From One Cycle to a Four-Wave Logic Synthesis Engine"
description: "FIN-DSP Audio Research FIN-DSP-AR-2027-002: expanded Dampen Chirp, density fade arch, four-wave logic, cross-modulation, measurements, audio examples, 15-page paper."
url: "/expanded-dampen-chirp/"
image: "/assets/hero/hero-85-expanded-dampen-chirp.jpg"
---

<p><a href="/research/">Research</a> &gt; <a href="/research/audio/">Audio Research</a> &gt; Expanded Dampen Chirp</p>
<section class="module" aria-label="Expanded Dampen Chirp research paper">
<div class="module-title" style="font-family:Tahoma,Verdana,sans-serif;font-size:12px;letter-spacing:.07em;"><strong>FIN-DSP</strong> RESEARCH PAPER: EXPANDED DAMPEN CHIRP — <strong>FIN-DSP</strong>-AR-2027-002</div>
<div class="module-body" style="padding:0;">
<figure style="margin:0;"><picture><source media="(max-width: 800px)" srcset="/assets/hero/hero-85-expanded-dampen-chirp-800.jpg"><img src="/assets/hero/hero-85-expanded-dampen-chirp.jpg" srcset="/assets/hero/hero-85-expanded-dampen-chirp-400.jpg 400w, /assets/hero/hero-85-expanded-dampen-chirp-800.jpg 800w, /assets/hero/hero-85-expanded-dampen-chirp.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="FIN-DSP Expanded Dampen Chirp hero" width="1920" height="1080" style="display:block;width:100%;height:auto" /></picture></figure>
</div>
</section>
<section class="module" aria-label="Abstract">
<div class="module-title">Abstract</div>
<div class="module-body">
<p>The first <strong>FIN-DSP</strong> chirp paper, Damped Chirp, published December 26, 2026, defined one law inside one sine cycle: an inverse-phase inner wave that starts at ten times the carrier rate, falls exponentially back to the carrier rate, fades linearly, and breathes in pulse width from narrow to wide to narrow. Pitch never moves. Brightness is sculpted inside every cycle.</p>
<p>This second paper expands that law in every direction it has grown since. Density, fade depth and duty-arch depth are generalised and measured. The carrier is freed from sine: a 4,737-entry oscillator table, frequency-domain normalised so every entry tracks the same pitch. One wave becomes four, in two groups, combined through all sixteen binary logic functions plus comparator, ring modulator and sum. The pairs cross-modulate each other and themselves, three or four stages deep. Each wave rolls with its own pitch, filter and envelopes. And the chirp itself becomes a modulation input, driving filter cutoff and resonance inside the cycle.</p>
<p>Every claim in this paper is measured. Sweeps at 220 Hz, peak-normalised to the <strong>FIN-DSP</strong> intelligent-output ceiling of -3.0 dBFS, generated 8x oversampled so pulse-width edges do not alias into the figures. Ten audio examples accompany the article, each spectrally QA-checked: peak, RMS, DC offset, clipped samples, click/pop spikes, dropouts, centroid and band energy. All ten pass.</p>
<p>Colour key throughout: cyan is the carrier. Orange is the chirp. White is the pulse-width result and the original law. Green is the mix. Magenta is FM and cross-modulation contrast. In sweep figures, white is the original or null setting, cyan is moderate, orange is maximum.</p>
</div>
</section>
<section class="module" aria-label="1. What the first paper established">
<div class="module-title">1. What the first paper established</div>
<div class="module-body">
<p>Damped Chirp, December 26, 2026, began with a drawing: one single cycle of sine, origin to origin, peak at the quarter, centre crossing at the half, trough at three quarters. Inside it, an orange wave in inverse phase, multiplied to ten cycles inside the one carrier cycle, not pushed out. Its amplitude fades linearly left to right. Its period increases exponentially, so its frequency falls exponentially from ten times the carrier rate to the carrier rate itself. Then its pulse width is modulated: duty 10 percent at the origin, 90 percent at the centre, 10 percent at the end.</p>
<p>That combination was measured against plain sine, chirp alone and an FM contrast at 220 Hz. The pulse-width result carried a spectral centroid of 1,571.8 Hz against the sine&#x27;s 220 Hz, 92.10 percent harmonic energy, and a 99 percent bandwidth of 12,540 Hz, at exactly the carrier pitch. The paper distinguished the law from FM and phase modulation: carrier phase is never touched; the modulated quantity is the width of the inner pulse.</p>
<p>The name used for the instrument line is Dampen Chirp. The first paper&#x27;s title used Damped Chirp, the signal-analysis term. Both names refer to the same law. This paper uses Dampen Chirp, the <strong>FIN-DSP</strong> name, and cites the first paper under its published title.</p>
<p>What the first paper did not do: vary the constants, free the carrier, combine waves, or feed the chirp back into the filter. That is the expansion measured here.</p>
</div>
</section>
<section class="module" aria-label="2. The generalised law">
<div class="module-title">2. The generalised law</div>
<div class="module-body">
<p>Let frac be position inside the carrier cycle, 0 to 1. Density D is the inner wave&#x27;s starting frequency ratio. Instantaneous ratio r(frac) = D exp(-ln D x frac), falling from D times the carrier rate to 1 times, every cycle. Inner phase in cycles is D(1 - exp(-ln D x frac)) / ln D, completing (D-1)/ln D inner cycles per carrier cycle. At the original D = 10 that is 3.91 inner cycles, exactly as the first paper measured.</p>
<p>Fade depth scales the linear envelope: envelope = 1 - fade x frac. Fade 1 is the original, full at the origin and zero at the end. Fade 0 removes the damping and the inner wave runs at constant amplitude.</p>
<p>Duty-arch depth scales the pulse-width arch: duty = (0.5 - 0.4 arch) + 0.8 arch sin(pi frac). Arch 1 is the original 10 to 90 to 10 percent. Arch 0 is constant 50 percent duty, a plain pulse train following the chirp phase.</p>
<p>The pulse-width result is envelope times a soft comparator on the chirp phase against the duty threshold, edges softened over 0.015 chirp cycles in the measurement law. The carrier composite mixes 0.4 carrier shape plus 0.6 pulse-width result, the original weights. Three controls, density, fade and arch, plus mix. Everything else in this paper is architecture built around those three.</p>
</div>
</section>
<section class="module" aria-label="3. Density: the brightness control">
<div class="module-title">3. Density: the brightness control</div>
<div class="module-body">
<p>Density was swept at 2, 4, 6, 10, 16 and 24, fade and arch at the original 1. Centroid, DC excluded, rises monotonically from 634 Hz at density 2 to 3,271 Hz at density 24, a factor of 5.2. The 99 percent bandwidth widens from 3,520 Hz to 20,240 Hz. At density 24 and 220 Hz the band already reaches 20,240 Hz, close to the 24 kHz Nyquist limit, so high density at high pitch will need the band-limit cap, not more density.</p>
<figure style="margin:0;"><img src="/assets/research/expanded-dampen-chirp/fig1-density-sweep-curves.png" alt="Figure 1. Density sweep. Horizontal axis: density D, log2 scale. Left vertical axis: centr" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Figure 1. Density sweep. Horizontal axis: density D, log2 scale. Left vertical axis: centroid AC in Hz and fundamental share scaled x40. Right vertical axis: 99 percent bandwidth in Hz. White centroid, cyan fundamental, orange bandwidth. Original law D=10 marked.</p>
<figure style="margin:0;"><img src="/assets/research/expanded-dampen-chirp/fig3-spectrum-density-overlay.png" alt="Figure 2. Harmonic spectrum overlay by density. Horizontal axis: harmonic frequency in Hz." style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Figure 2. Harmonic spectrum overlay by density. Horizontal axis: harmonic frequency in Hz. Vertical axis: amplitude in dB. White original density 10, cyan moderate density, orange maximum density; colour key in legend.</p>
<p>Fundamental share peaks at density 6, 24.9 percent of total power, and falls either side: 15.8 percent at density 2, 20.4 percent at the original 10, 17.2 percent at 24. Crest factor rises with density, 4.74 dB to 6.60 dB. Higher density concentrates energy into shorter, brighter bursts at the start of each cycle.</p>
<p>Density 2 is a special case worth stating plainly. Raw harmonic energy reads only 29.0 percent because 71.0 percent of total power is DC: the slow inner wave spends most of the cycle on one side of the duty threshold. Excluding the DC bin, harmonic energy is 100.00 percent. The audible part is fully harmonic; the DC is blocked in production and in every audio example here.</p>
<p>Density 10 reproduces the first paper exactly: centroid 1,571.8 Hz raw, harmonic energy 92.10 percent, bandwidth 12,540 Hz, odd/even 59.8/40.2. The expansion is built on the same law, verified, not a new approximation of it.</p>
</div>
</section>
<section class="module" aria-label="4. Fade and arch: body and fundamental">
<div class="module-title">4. Fade and arch: body and fundamental</div>
<div class="module-body">
<p>Fade depth was swept 0 to 1 at density 10. Deeper fade is brighter and thinner. Centroid rises 1,180 to 1,707 Hz while fundamental share falls 42.3 to 20.4 percent and crest rises 1.59 to 5.66 dB. Fade 0 is the fullest, most organ-like setting, RMS -4.59 dBFS at the same -3.0 peak. The original fade 1 trades that body for the damped, decaying character the law is named for.</p>
<figure style="margin:0;"><img src="/assets/research/expanded-dampen-chirp/fig2-fade-arch-curves.png" alt="Figure 3. Fade depth and duty-arch depth. Horizontal axes: depth 0 to 1. Vertical axes: ce" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Figure 3. Fade depth and duty-arch depth. Horizontal axes: depth 0 to 1. Vertical axes: centroid AC, fundamental share and DC share as labelled. White original, cyan moderate, orange maximum.</p>
<p>Duty-arch depth works opposite to intuition, and it is the most important single finding in this paper. At arch 0, constant 50 percent duty, the fundamental almost vanishes: 0.06 percent of power. The sound is at its brightest, centroid 1,903 Hz, and its cleanest, DC only 0.29 percent. Deepening the arch to the original 10-90-10 restores the fundamental to 20.4 percent, pulls the centroid down to 1,707 Hz, and adds DC at 7.9 percent.</p>
<p>The arch is what puts the carrier pitch back into the result. Without it, the chirp is a bright, pitch-weak texture. With it, duty follows the sine&#x27;s own arch and the cycle reads as a pitched voice with a moving throat. Density sets brightness. Fade sets body. Arch sets pitch strength. Three controls, three separate jobs, measured separately.</p>
</div>
</section>
<section class="module" aria-label="5. Carrier independence: the 4,737-entry table">
<div class="module-title">5. Carrier independence: the 4,737-entry table</div>
<div class="module-body">
<p>The first paper&#x27;s carrier was sine. The expansion frees it. Wave 1 to Wave 4 each select any entry from a 4,737-entry oscillator table: Classic 13 clean-room formula shapes, Basic 10, 128 vector-style clean-room approximations with no ROM, 100 PCM cycles, 4,358 free single-cycle wavetable entries, and 128 General MIDI slots held empty until a licence-verified set lands. The empty slots are stated, not hidden: 4,609 entries carry waves today.</p>
<figure style="margin:0;"><img src="/assets/research/expanded-dampen-chirp/fig4-carrier-harmonics.png" alt="Figure 4. Harmonic amplitudes by carrier shape at fixed chirp settings. Horizontal axis: h" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Figure 4. Harmonic amplitudes by carrier shape at fixed chirp settings. Horizontal axis: harmonic number. Vertical axis: amplitude in dB. Colour key in legend; cyan carrier family, orange maximum, white original sine mix.</p>
<p>Every entry is frequency-domain normalised: one cycle, 2,048 samples, fundamental equals harmonic 1, DC removed, peak 0.9. Playback phase increment is f0/sr for every bank, so all four waves track identical pitch whatever is selected. Source sample rate and cycle length no longer affect pitch. A band-limit cap, maximum harmonic sr/(2 f0), applies in the table FFT domain per pitch.</p>
<p>Carrier choice was measured at fixed chirp settings, eight shapes. Centroid moves across 964 to 1,415 Hz. Pulse is the brightest carrier at 1,415 Hz but the least efficient, crest 8.37 dB. Semicircle is darkest and fullest, fundamental 59.2 percent. Square barely brightens the mix over sine, 1,051 against 1,049 Hz, because the pulse-width result already supplies the odd-harmonic energy; square mainly raises fundamental share. The chirp law rides any carrier. The carrier colours it; it does not define it.</p>
</div>
</section>
<section class="module" aria-label="6. Four waves, two groups, logic synthesis">
<div class="module-title">6. Four waves, two groups, logic synthesis</div>
<div class="module-body">
<p>The instrument expansion runs four waves as two pairs. Group 1 is Wave 1 and Wave 2. Group 2 is Wave 3 and Wave 4. A/B mode runs one pair or both. Octave offset is available per pair. Each wave keeps its own gate against its pair partner, asymmetric: Wave 1 can run AND against Wave 2 while Wave 2 runs XOR against Wave 1, then the two results mix. Each group output takes its own gate again before the final sum. Three logic levels: wave against wave, group out, final sum.</p>
<figure style="margin:0;"><img src="/assets/research/expanded-dampen-chirp/fig5-logic-comparison.png" alt="Figure 5. Logic comparison. Horizontal axis: logic function. Vertical axes: centroid AC in" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Figure 5. Logic comparison. Horizontal axis: logic function. Vertical axes: centroid AC in Hz and DC energy percent as labelled. White sum/null, cyan moderate, orange maximum.</p>
<p>The logic stack is complete: all sixteen binary functions, FALSE through TRUE, plus comparator A greater than B, A less than B, A equals B within a threshold window, ring modulator A times B, plain sum, and selectable stack order. Function choice, amount, threshold and order are modulation destinations. The sixteen live in an LCD menu list, not printed as a panel strip.</p>
<p>Measured under a sign/magnitude model, complement pairs differ only in sign, exactly: XOR and XNOR, AND and NAND, OR and NOR have identical spectra and opposite DC. They are one timbre each, not two, under any sign/magnitude realisation. XOR is the brightest logic result, centroid 2,312 Hz. OR and NOR are DC-dominated raw, 89.4 percent of power, and need amount-limiting plus DC-blocking before they are usable voices. Comparator A greater than B is the only near-DC-free function, DC 0.01 percent, and keeps a real fundamental at 23.6 percent.</p>
</div>
</section>
<section class="module" aria-label="7. Cross-modulation and self-modulation">
<div class="module-title">7. Cross-modulation and self-modulation</div>
<div class="module-body">
<p>Wave 1 and Wave 2 cross-modulate each other. Wave 3 and Wave 4 cross-modulate each other. No cross-group cross-modulation; groups meet only at output gates and sum. Each group&#x27;s crosswave can then modulate itself, three or four stages selectable per group, feedback depth and damping under stability limiting, smooth interpolation, no zero-cross hit. Depth, direction, ratio, stages and damping are all dynamic modulation points.</p>
<p>Cross-mod depth was measured on an octave pair, depth 0 to 3 radians. Bandwidth widens far faster than centroid brightens: 99 percent bandwidth 220 to 17,380 Hz while centroid reaches only 1,914 Hz, and fundamental share collapses 50.0 to 15.3 percent. Energy goes into a wide sideband field plus growing DC, 47.5 percent at depth 3, which production blocks.</p>
<p>Self-modulation stage count is a timbre selector, not a brightness knob. One stage collapses the fundamental to 8.8 percent. Stages two to four re-brighten and widen, bandwidth near 19,800 Hz, fundamental share swinging 64.3 to 26.9 to 17.9 percent stage to stage. The modulator is AC-coupled between stages; without that, its DC offset dominates and stage count mostly measures DC. That failure was measured first, and it is why the model centres the modulator.</p>
</div>
</section>
<section class="module" aria-label="8. Rolling mode, envelopes, LFOs, filter modes">
<div class="module-title">8. Rolling mode, envelopes, LFOs, filter modes</div>
<div class="module-body">
<p>Rolling mode gives each wave its own pitch, filter and envelopes, rolling through one another, not locked together. Per wave: independent pitch offset and roll, independent filter type, cutoff, resonance and opening rate, independent envelopes with offset and delay. Per group, the same layer again over its pair. Roll rate, direction and depth are modulatable, with tempo-sync option. Every point is a clickable dynamic assignment point.</p>
<figure style="margin:0;"><img src="/assets/research/expanded-dampen-chirp/fig6-architecture-diagram.png" alt="Figure 6. Expanded architecture. Oscillator table to Wave 1-4, two logic groups, rolling p" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Figure 6. Expanded architecture. Oscillator table to Wave 1-4, two logic groups, rolling per-wave pitch/filter/envelopes, intelligent output ceiling -3.0 dBFS. Colour key at foot of figure.</p>
<p>Envelopes are time/level format, not plain ADSR: pitch, filter and amp per wave, twelve envelopes total, times T1 to T4 and levels L0 to L4, velocity and keyfollow sensitivity. Eight LFOs, two per wave, each with waveform, rate, delay, fade, offset, and independent bipolar depths to pitch, filter, amp and pan, plus assignment to chirp point, cross-mod depth, logic amount and exciter.</p>
<p>Two filter modes run per wave. TRUE D50 mode approximates the classic TVF character: six-segment cycle, cutoff as flat-section length, resonance as added sine, quantized cutoff, PCM partials unfiltered. MODEL mode is a proper modelled resonant low-pass that any wave passes through. The names are nominative, for identification; the implementation is original <strong>FIN-DSP</strong> work, clean-room. Filter-mode measurement is still owed and is stated as a gap below, not claimed.</p>
</div>
</section>
<section class="module" aria-label="9. Audio examples and spectral QA">
<div class="module-title">9. Audio examples and spectral QA</div>
<div class="module-body">
<p>Eight audio examples accompany this paper on the article page. Density sweep 2 to 24 across six ascending notes. Duty-arch sweep 0 to 1 to 0 over an arpeggio. Fade-depth sweep 0 to 1 descending. Carrier bank tour, eight carriers one second each. Logic SUM to XOR to RING to comparator. Four-wave rolling with staggered entry. Cross-mod depth ramp 0 to 3 radians. Self-modulation stages 0 to 4. Two further examples, chirping filter cutoff and chirping resonance, belong to the companion filter paper, <strong>FIN-DSP</strong>-AR-2027-003.</p>
<p>Every example was measured from the written WAV file, not the render buffer. Pass thresholds: peak -3.0 dBFS plus or minus 0.15 dB, zero clipped samples, DC offset under 0.001 full-scale, zero isolated click spikes, longest sub -60 dB run under 500 ms. All eight pass. Peaks sit exactly at -3.00 dBFS. DC offsets are at or below 7.0e-05. No clipped samples in any file. No click spikes.</p>
<p>The first render pass failed the click test on six examples, maximum sample delta up to 0.851 with the original sharp edge and no slew. It was fixed at source, softer production edge width plus slew smoothing per the no-zero-cross-hit rule, then re-rendered and re-measured. Clean examples are never deleted. Cracked or popping examples are fixed at source and renewed. That is the <strong>FIN-DSP</strong> demo standard, applied here and reported, not assumed.</p>
<p>Numerical QA is not an ear verdict. No ear check was possible in the measurement environment. The examples are verified clean, levelled and spectrally as described. Final ear verdict on the compiled unit remains owed, stated plainly.</p>
</div>
</section>
<section class="module" aria-label="10. Implementation law">
<div class="module-title">10. Implementation law</div>
<div class="module-body">
<p>Generation for measurement is 8x oversampled, 384 kHz, anti-alias FIR decimated to 48 kHz. That suppresses pulse-width edge aliasing in the figures. It is not a claim that a naive non-oversampled 48 kHz real-time implementation would be alias-free. A production build needs its own oversampling and band-limit proof, per pitch, with the table harmonic cap sr/(2 f0) applied in the FFT domain.</p>
<p>Interpolation is smooth throughout: soft comparator instead of a hard pulse switch, raised-cosine equal-power crossfades, slew smoothing on top, phase continuous. No click or hit at the zero crossing. The production edge width is 0.035 chirp cycles against the measurement law&#x27;s 0.015, so demo brightness sits slightly below the measured steady-state figures. The difference is stated so the numbers and the audio are never confused.</p>
<p>Output is the <strong>FIN-DSP</strong> intelligent output stage: automatic headroom, compressor and brickwall limiter, ceiling -3.0 dBFS, user sets no attack, ratio or threshold, output never peaks or clips the DAW. Gain staging targets -6 dB peak and -12 dB RMS median across presets, measured per preset. DC is blocked in production; the raw law&#x27;s DC, measured and reported in every table here, never reaches the output.</p>
<p>Controls are clickable dynamic points: every modulation point on the panel is an assignment point. Density, fade, arch, mix, chirp point, logic function and amount, comparator threshold, cross-mod depth and direction, self-modulation stages and damping, exciter amount, oscillator levels. Velocity moves the chirp point: soft hit late and narrow, hard hit early and wide.</p>
</div>
</section>
<section class="module" aria-label="11. Applications, limits and gaps">
<div class="module-title">11. Applications, limits and gaps</div>
<div class="module-body">
<p>Bass that articulates without pitch movement, density low and arch deep. Pads with interior motion at cycle rate, fade shallow and waves rolling. Leads whose brightness follows the duty arch rather than filter cutoff. Logic voices where XOR disagreement and comparator selection carve two waves into a third that neither contains alone. A modulator source for wavefolding and gates. The expansion is one engine with many doors, not many engines.</p>
<p>Limits, plainly. Measurements are one pitch, 220 Hz. Density and bandwidth behaviour at high pitch, where density 16 to 24 collide with Nyquist, is inferred, not measured. Carrier sweep covers eight of thirteen Classic shapes and no PCM banks. Logic, cross-mod and self-modulation are measurement models of the specification; the production blend and stack law is not yet fixed, so those numbers bound the behaviour, they do not certify a shipped unit.</p>
<p>The 128 General MIDI slots are empty until a licence-verified set lands. The free wavetable bank licence must be re-verified at embed. Vector-style entries are clean-room spectral approximations, no ROM, no samples copied. Filter modes TRUE D50 and MODEL are specified and diagrammed; filter-mode measurement is owed. Compiled build, plugin validation at strictness 5 and 10, host test and ear verdict are owed. Prototypes are not releases, and this paper does not call them releases.</p>
</div>
</section>
<section class="module" aria-label="12. Historical record and citations">
<div class="module-title">12. Historical record and citations</div>
<div class="module-body">
<p>The term damped chirp already existed in signal analysis. Neri, Depalle and Badeau, DAFx 2021, define it as linear frequency modulation with exponential amplitude modulation. That is adjacent, not the same law. Ours is exponential period, linear fade, inverse inside one carrier cycle, density-packed inside, pulse-width modulated, resetting every cycle, now generalised in density, fade and arch and expanded to four waves with logic synthesis. No historical record was found in the December 26, 2026 lookup of this specific combination. That is a lookup result, not a legal novelty opinion.</p>
<p>Adjacent record: chirp signals and frequency sweeping; damped oscillation; pulse-width modulation and duty cycle, with Prophet-5 PWM history from 1978; FM synthesis, Chowning 1973, the contrast this law is distinguished from; Boolean logic functions and ring modulation as audio processes; time/level envelope and LFO panel formats of the JV generation, studied for architecture and function, implemented clean-room.</p>
<p>Citations: [1] Resofactor, Damped Chirp, <strong>FIN-DSP</strong> Research, December 26, 2026, fin-dsp.github.io/damped-chirp/. [2] Neri, Depalle and Badeau, DAFx 2021, DOI 10.23919/DAFx51585.2021.9768262. [3] Chowning, J. Audio Eng. Soc. 21(7), 526-534, 1973. [4] <strong>FIN-DSP</strong> Audio Research index, fin-dsp.github.io/research/audio/. [5] Companion papers <strong>FIN-DSP</strong>-AR-2027-003, Chirping Filter, and <strong>FIN-DSP</strong>-AR-2027-004, LFO, <strong>FIN-DSP</strong> Audio Research, January 2, 2027.</p>
</div>
</section>
<section class="module" aria-label="13. Conclusion">
<div class="module-title">13. Conclusion</div>
<div class="module-body">
<p>One cycle contained a law. The law contained three controls with three separate jobs: density for brightness, fade for body, arch for pitch strength. Freeing the carrier, quadrupling the wave, and combining waves through the complete logic stack turned a single-voice discovery into a synthesis engine, measured at every step, with audio examples that pass spectral QA or get fixed at source until they do.</p>
<p>Expanded Dampen Chirp synthesis as described in this paper is <strong>FIN-DSP</strong> and Resofactor intellectual property. The original law was first published December 26, 2026. This expansion is first published January 2, 2027. Cite as: Resofactor, <strong>FIN-DSP</strong>-AR-2027-002, Expanded Dampen Chirp, <strong>FIN-DSP</strong> Audio Research, January 2, 2027.</p>
<p>Resofactor, Founder, <strong>FIN-DSP</strong>. fin-dsp.github.io</p>
</div>
</section>
<section class="module" aria-label="Audio examples">
<div class="module-title">Audio Examples — Spectral QA Passed</div>
<div class="module-body">
<p>Every example peak -3.00 dBFS, zero clipped samples, DC offset below 0.001, zero click spikes. Each example has its own unique thumbnail with the chirp visual identifier: cyan carrier, orange inverse chirp inside one cycle. SoundCloud streaming follows on the <strong>FIN-DSP</strong> SoundCloud; downloadable WAVs are here.</p>
<figure style="margin:0;"><img src="/assets/research/expanded-dampen-chirp/01-dampen-chirp-density-sweep-2-to-24-thumbnail.jpg" alt="01 Dampen Chirp Density Sweep 2 To 24 unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<p><audio controls preload="none" src="/assets/research/expanded-dampen-chirp/01-dampen-chirp-density-sweep-2-to-24.wav" style="width:100%"></audio><br>01 Dampen Chirp Density Sweep 2 To 24 — <a href="/assets/research/expanded-dampen-chirp/01-dampen-chirp-density-sweep-2-to-24.wav">download WAV</a></p>
<figure style="margin:0;"><img src="/assets/research/expanded-dampen-chirp/02-dampen-chirp-duty-arch-sweep-thumbnail.jpg" alt="02 Dampen Chirp Duty Arch Sweep unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<p><audio controls preload="none" src="/assets/research/expanded-dampen-chirp/02-dampen-chirp-duty-arch-sweep.wav" style="width:100%"></audio><br>02 Dampen Chirp Duty Arch Sweep — <a href="/assets/research/expanded-dampen-chirp/02-dampen-chirp-duty-arch-sweep.wav">download WAV</a></p>
<figure style="margin:0;"><img src="/assets/research/expanded-dampen-chirp/03-dampen-chirp-fade-depth-sweep-thumbnail.jpg" alt="03 Dampen Chirp Fade Depth Sweep unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<p><audio controls preload="none" src="/assets/research/expanded-dampen-chirp/03-dampen-chirp-fade-depth-sweep.wav" style="width:100%"></audio><br>03 Dampen Chirp Fade Depth Sweep — <a href="/assets/research/expanded-dampen-chirp/03-dampen-chirp-fade-depth-sweep.wav">download WAV</a></p>
<figure style="margin:0;"><img src="/assets/research/expanded-dampen-chirp/04-dampen-chirp-carrier-bank-tour-thumbnail.jpg" alt="04 Dampen Chirp Carrier Bank Tour unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<p><audio controls preload="none" src="/assets/research/expanded-dampen-chirp/04-dampen-chirp-carrier-bank-tour.wav" style="width:100%"></audio><br>04 Dampen Chirp Carrier Bank Tour — <a href="/assets/research/expanded-dampen-chirp/04-dampen-chirp-carrier-bank-tour.wav">download WAV</a></p>
<figure style="margin:0;"><img src="/assets/research/expanded-dampen-chirp/05-dampen-chirp-logic-sum-xor-ring-comp-thumbnail.jpg" alt="05 Dampen Chirp Logic Sum Xor Ring Comp unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<p><audio controls preload="none" src="/assets/research/expanded-dampen-chirp/05-dampen-chirp-logic-sum-xor-ring-comp.wav" style="width:100%"></audio><br>05 Dampen Chirp Logic Sum Xor Ring Comp — <a href="/assets/research/expanded-dampen-chirp/05-dampen-chirp-logic-sum-xor-ring-comp.wav">download WAV</a></p>
<figure style="margin:0;"><img src="/assets/research/expanded-dampen-chirp/06-dampen-chirp-four-wave-rolling-thumbnail.jpg" alt="06 Dampen Chirp Four Wave Rolling unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<p><audio controls preload="none" src="/assets/research/expanded-dampen-chirp/06-dampen-chirp-four-wave-rolling.wav" style="width:100%"></audio><br>06 Dampen Chirp Four Wave Rolling — <a href="/assets/research/expanded-dampen-chirp/06-dampen-chirp-four-wave-rolling.wav">download WAV</a></p>
<figure style="margin:0;"><img src="/assets/research/expanded-dampen-chirp/07-dampen-chirp-cross-mod-depth-ramp-thumbnail.jpg" alt="07 Dampen Chirp Cross Mod Depth Ramp unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<p><audio controls preload="none" src="/assets/research/expanded-dampen-chirp/07-dampen-chirp-cross-mod-depth-ramp.wav" style="width:100%"></audio><br>07 Dampen Chirp Cross Mod Depth Ramp — <a href="/assets/research/expanded-dampen-chirp/07-dampen-chirp-cross-mod-depth-ramp.wav">download WAV</a></p>
<figure style="margin:0;"><img src="/assets/research/expanded-dampen-chirp/08-dampen-chirp-self-xmod-stages-0-to-4-thumbnail.jpg" alt="08 Dampen Chirp Self Xmod Stages 0 To 4 unique thumbnail with chirp identifier" style="display:block;width:100%;max-width:480px;height:auto" loading="lazy" /></figure>
<p><audio controls preload="none" src="/assets/research/expanded-dampen-chirp/08-dampen-chirp-self-xmod-stages-0-to-4.wav" style="width:100%"></audio><br>08 Dampen Chirp Self Xmod Stages 0 To 4 — <a href="/assets/research/expanded-dampen-chirp/08-dampen-chirp-self-xmod-stages-0-to-4.wav">download WAV</a></p>
</div>
</section>
<section class="module" aria-label="Paper download and intellectual property">
<div class="module-title">Paper Download, Intellectual Property, Cite As</div>
<div class="module-body">
<p><b><a href="/assets/research/expanded-dampen-chirp/FIN-DSP-AR-2027-002-expanded-dampen-chirp.pdf">Download the research paper (PDF, 15 pages)</a></b></p>
<p>Cite as: Resofactor, <strong>FIN-DSP</strong>-AR-2027-002, Expanded Dampen Chirp, <strong>FIN-DSP</strong> Audio Research, January 2, 2027.</p>
<p>Intellectual property: the synthesis methods described in this paper are <strong>FIN-DSP</strong> and Resofactor intellectual property. All rights reserved. Third-party names are nominative only, for identification and research. No copied code, firmware, samples, ROM waveforms, factory presets, panel artwork or manual text.</p>
<p>Companion papers: <a href="/damped-chirp/">Damped Chirp</a> (December 26, 2026), <a href="/expanded-dampen-chirp/">Expanded Dampen Chirp</a>, <a href="/chirping-filter/">Chirping Filter</a>, <a href="/dampen-chirp-lfo/">Dampen Chirp LFO</a>.</p>
<p>Resofactor, Founder, <strong>FIN-DSP</strong>.</p>
</div>
</section>
