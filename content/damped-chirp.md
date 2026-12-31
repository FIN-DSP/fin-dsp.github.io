---
title: "Damped Chirp™ — Pulse-Width Modulated Damped Chirp Synthesis"
description: "FIN-DSP research: an inverse damped chirp inside one sine cycle, pulse-width modulated. Law, equations, measurements, spectra, demos and 23-page paper."
url: "/damped-chirp/"
---

<p><a href="/research/">Research</a> &gt; <a href="/research/audio/">Audio Research</a> &gt; Damped Chirp</p>
<section class="module" aria-label="Damped Chirp research paper">
<div class="module-title" style="font-family:Tahoma,Verdana,sans-serif;font-size:12px;letter-spacing:.07em;"><strong>FIN-DSP</strong> RESEARCH PAPER: DAMPED CHIRP</div>
<div class="module-body" style="padding:0;">
<figure style="margin:0;">
<picture><source media="(max-width: 800px)" srcset="/assets/hero/hero-62-damped-chirp-800.jpg"><img src="/assets/hero/hero-62-damped-chirp.jpg" srcset="/assets/hero/hero-62-damped-chirp-800.jpg 800w, /assets/hero/hero-62-damped-chirp.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="FIN-DSP Damped Chirp: cyan sine, orange damped chirp, pulse width strip" width="1920" height="1080" style="display:block;width:100%;height:auto" /></picture>
</figure>
</div>
</section>
<section class="module" aria-label="Abstract">
<div class="module-title">Damped Chirp™ — Pulse-Width Modulated Damped Chirp Synthesis</div>
<div class="module-body">
<p>One sine cycle. Inside it, an inverse-phase wave that begins with ten cycles packed into the carrier period, fades linearly as the cycle runs, and stretches its own period exponentially until it arrives back at the carrier's own rate.</p>
<p>That inner wave is an exponential down-chirp with a linear amplitude envelope: a damped chirp. Then its pulse width is made to breathe, narrow at the beginning of the cycle, wide at the centre, narrow at the end.</p>
<p>The result is a synthesis voice at exactly the carrier pitch whose brightness is sculpted inside every single cycle. This report defines the law, distinguishes it from FM and phase modulation, measures it, and specifies the instrument.</p>
<p>Colour key throughout: cyan is the sine carrier. Orange is the damped chirp. White is the PWM result. Green is sine plus PWM mix. Magenta is FM contrast.</p>
<p><b><a href="/assets/research/FIN-DSP-Damped-Chirp-Research-Paper.pdf">Download the research paper (PDF, 23 pages)</a></b></p>
<p><audio controls preload="none" src="/assets/research/damped-chirp/damped-chirp-pwm-demo.wav" style="width:100%"></audio><br>PWM damped chirp demo, fixed 220 Hz, duty sweeping.</p>
<p><audio controls preload="none" src="/assets/research/damped-chirp/damped-chirp-alone-demo.wav" style="width:100%"></audio><br>Damped chirp alone, steady.</p>
<p><audio controls preload="none" src="/assets/research/damped-chirp/damped-chirp-fm-contrast-demo.wav" style="width:100%"></audio><br>FM contrast demo, index rising. Contrast only, not the law.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/sine-orange-linear-fade-exp-period.jpg" alt="Cyan sine with orange damped chirp inside" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Cyan: one sine cycle. Orange: inverse damped chirp, linear fade, exponential period. Horizontal axis: position in cycle. Vertical axis: amplitude.</p>
</div>
</section>
<section class="module" aria-label="One single cycle">
<div class="module-title">1. One single cycle</div>
<div class="module-body">
<p>The construction began with a drawing exercise on December 26, 2026: one single cycle of sine, origin to origin.</p>
<p>Peak at the quarter. Centre crossing at the half. Trough at three quarters. Back to origin.</p>
<p>Everything in this report lives inside that one cycle and repeats with it. The carrier pitch never changes. What changes is the interior of the cycle.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/single-cycle-sine.jpg" alt="One single cycle sine wave" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Horizontal axis: 0 origin, quarter peak, half centre, three-quarter trough, 1 origin. Vertical axis: amplitude. Cyan is the carrier.</p>
</div>
</section>
<section class="module" aria-label="Centre line and inverse phase">
<div class="module-title">2. The centre line, 3. Inverse phase inside</div>
<div class="module-body">
<p>An orange line across the centre points, origin, centre, origin, marks where the inner wave must agree with the carrier. Those anchors keep pitch locked while the interior moves. Centre to origin is half a cycle.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/single-cycle-sine-orange-centre.jpg" alt="Orange line across centre points" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Orange: centre line through origin, centre, origin. Cyan: sine above and below.</p>
<p>The second wave runs in inverse phase. Where the sine rises, the orange wave falls. Its trough sits inside the sine's peak. Inverse phase is polarity inversion, 180 degrees, shaped and faded so it carves instead of cancelling.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/sine-inverse-phase.jpg" alt="Sine plus inverse phase sine" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Cyan sine, orange inverse-phase sine. Horizontal axis: one cycle. Vertical axis: amplitude.</p>
</div>
</section>
<section class="module" aria-label="Ten cycles inside">
<div class="module-title">4. Ten cycles inside, not pushed out</div>
<div class="module-body">
<p>The orange wave is multiplied to ten cycles inside the one carrier cycle. Not stretched outward. Packed inward. Ten to one is the first control: DENSITY.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/sine-inverse-orange-10-cycles-inside.jpg" alt="Ten orange cycles inside one sine cycle" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Orange inverse wave, ten cycles inside one cyan carrier cycle.</p>
<p>A first attempt pushed the orange period outward, ten times longer. That was rejected and is kept labelled, because the correction is part of the record.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/sine-inverse-period-x10.jpg" alt="Rejected orange period times ten pushed out" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Rejected branch: orange period times ten, pushed out. Not the law.</p>
</div>
</section>
<section class="module" aria-label="Mathematics">
<div class="module-title">5. Linear fade, exponential period — 6. The mathematics</div>
<div class="module-body">
<p>Amplitude fades linearly from the left of the cycle to the right: full at the origin, zero at the end.</p>
<p>Period increases exponentially. Inner frequency falls exponentially from ten times the carrier rate down to the carrier rate itself. A frequency-sweeping wave is a chirp; a decaying chirp is a damped chirp. Here damping resets every cycle.</p>
<p>Let frac be position inside the carrier cycle, 0 to 1. Inner phase in cycles is 10(1 - exp(-ln10 x frac)) / ln10. Instantaneous frequency ratio is 10 exp(-ln10 x frac): ten at the origin, one at the end.</p>
<p>Amplitude envelope is (1 - frac). Orange sine form is -(1-frac) sin(2pi x inner phase). Total inner cycles per carrier cycle: about 3.91.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/fig-duty.png" alt="Duty, envelope and frequency against cycle position" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Horizontal axis: position inside carrier cycle, frac 0 to 1. Curves: duty cycle arch, linear amplitude envelope, exponential instantaneous frequency fall. Colour key in legend.</p>
</div>
</section>
<section class="module" aria-label="Pulse width">
<div class="module-title">7. Pulse width, not phase modulation</div>
<div class="module-body">
<p>The decisive step: change the pulse width of the orange wave. Duty follows the sine's own arch: 10 percent at the origin, 90 percent at the centre, 10 percent at the end.</p>
<p>This is pulse-width modulation, PWM, applied to a damped chirp. It is not FM. It is not phase modulation. Carrier phase is never touched.</p>
<p>Width is timbre. Narrow pulses are hollow and reedy. Wide pulses are fat and buzzy. Sweeping inside one cycle sweeps harmonic balance at the cycle rate.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/orange-pulse-width-draw.jpg" alt="Orange pulse width changing" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Top cyan carrier. Middle orange pulse width changing. Bottom white result. Horizontal axis: cycles. Vertical axis: amplitude.</p>
</div>
</section>
<section class="module" aria-label="Not FM">
<div class="module-title">8. Why it is not FM</div>
<div class="module-body">
<p>In the FM contrast version, the orange wave modulates carrier phase with a rising index, same pitch, one-to-one ratio. That is genuine FM synthesis, technically phase modulation.</p>
<p>The PWM version redistributes brightness inside each cycle, repeating identically. FM sidebands grow with index. PWM harmonics breathe with duty. Measurements separate them.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/orange-fm-draw.jpg" alt="FM contrast carrier modulator result" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>FM contrast only: cyan carrier, orange modulator, white FM result, index rising left to right. Not the Damped Chirp law.</p>
</div>
</section>
<section class="module" aria-label="Measurements">
<div class="module-title">9. Waveforms, spectrum and harmonics measured</div>
<div class="module-body">
<p>Measured at 220 Hz, four seconds steady, peak normalised to -3.5 dBFS, eight-times oversampled generation so PWM edges do not alias into the figures.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/fig-waveforms-compare.png" alt="Waveforms compared" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Four voices over two cycles. Cyan sine, orange chirp, white PWM, magenta FM. Horizontal axis: cycles. Vertical axis: amplitude.</p>
<p>Plain sine: centroid 220 Hz, harmonic energy 100 percent. Damped chirp alone: centroid 1,320 Hz, harmonic energy 99.8 percent, bandwidth 2,860 Hz. PWM damped chirp: centroid 1,572 Hz, harmonic energy 92.1 percent, bandwidth 12,540 Hz. Sine plus PWM mix: centroid 1,001 Hz, harmonic energy 95.4 percent. FM contrast at index 3: centroid 1,268 Hz, harmonic energy 84.1 percent, zero-crossing rate 2,920 per second.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/fig-spectrum.png" alt="Spectrum overlay all variants" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>FFT magnitude overlay. Horizontal axis: frequency in Hz. Vertical axis: magnitude in dB. Colour key in legend: cyan sine, orange chirp, white PWM, green mix, magenta FM.</p>
<p>Odd/even harmonic balance excluding fundamental: chirp 51.4/48.6, PWM 59.8/40.2 with 1.7 dB odd emphasis, the pulse-width signature. FM stays near even while spreading energy off-harmonic.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/fig-harmonics.png" alt="Harmonic amplitudes PWM FM sine" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Horizontal axis: harmonic number. Vertical axis: amplitude in dB. White PWM, magenta FM, cyan sine.</p>
<p>Crest factor: sine 3.01 dB, chirp 7.57 dB, PWM 5.66 dB, mix 5.71 dB, FM 4.12 dB. RMS at equal peak: sine -6.51 dBFS, chirp -11.07, PWM -9.16, mix -9.21, FM -7.62.</p>
</div>
</section>
<section class="module" aria-label="Instrument">
<div class="module-title">10. Sound, instrument specification, applications</div>
<div class="module-body">
<p>At fixed pitch the PWM damped chirp is a reed with a moving throat. Dense faded attack inside every cycle, exponential relaxation into the carrier, duty arch opening tone at the centre.</p>
<p>Controls: DENSITY, inner cycles at origin, default 10. FADE, linear envelope depth. STRETCH, exponential period strength. WIDTH, duty arch depth. MIX, carrier to orange.</p>
<p>FIN-DSP standard around it: CORE, FIELD, SCAN, MIX; eight summing EG/LFO destinations; intelligent output stage, ceiling -3.5 dBFS, never peaks.</p>
<p>Applications: bass that articulates without pitch movement, pads with cycle-rate interior motion, leads whose brightness follows duty rather than cutoff, a structured modulator for logic gates and recursive lanes.</p>
<p>Compiled plugin and host proof are owed and are not claimed here. Ear verdict is Resofactor's.</p>
</div>
</section>
<section class="module" aria-label="Rejected seed and conclusion">
<div class="module-title">11. Rejected seed kept — conclusion and legal</div>
<div class="module-body">
<p>The first cosine and inverse drawing was wrong and was rejected. It is kept labelled, because the record shows how the law was found: centre line, inverse inside, ten inside not pushed out, fade and stretch, width not phase.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/cosine-inverse-cycle.jpg" alt="Rejected cosine inverse seed" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Rejected seed: cosine cycle and inverse. Preserved, labelled, not the law.</p>
<p>A damped chirp inside a sine cycle, pulse-width modulated, is a small law with a large timbral range. It was found by drawing one cycle and asking what lives inside it. FIN-DSP will build it.</p>
<p><b><a href="/assets/research/FIN-DSP-Damped-Chirp-Research-Paper.pdf">Download the full paper (PDF, 23 pages)</a></b></p>
<p>Legal: Damped Chirp synthesis as described is FIN-DSP / Resofactor intellectual property, first published December 26, 2026. Cite as: Resofactor, FIN-DSP Research, December 26, 2026, Damped Chirp.</p>
<p>— Resofactor, FIN-DSP</p>
</div>
</section>
<section class="module" aria-label="Historical record adjacent images citations">
<div class="module-title">12. Historical record, adjacent lookup images, citations and source notes</div>
<div class="module-body">
<p>The term damped chirp already existed in signal analysis. Neri, Depalle and Badeau, DAFx 2021, define a damped chirp as a sinusoidal oscillation with linear frequency modulation and exponential amplitude modulation, and estimate mixtures of them in noise [1].</p>
<p>That is adjacent, not the same law. Their sweep is linear in frequency and their damping is exponential. Ours is exponential in period, linear in fade, inverse inside one sine cycle, ten cycles inside, and pulse-width modulated, resetting every cycle.</p>
<p>Chirps, linear and exponential sweeps, are standard signal vocabulary [2]. Damped oscillation is standard physics [3]. Pulse-width modulation and duty cycle are standard electronics and synthesis [4], established as a musical control on instruments such as the Prophet-5 from 1978, including Poly-Mod routing to pulse width [5]. FM synthesis is Chowning, 1973 [6], cited as contrast only.</p>
<p><b>No historical record was found in the December 26, 2026 lookup of this specific combination:</b> inverse damped chirp inside a single sine cycle, ten cycles inside, linear fade, exponential period, duty arch narrow-wide-narrow, same pitch. Components are old. The combination and its measured specification are FIN-DSP, December 26, 2026. Absence of a found record is a lookup result, not a legal novelty opinion.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/adj-chirp-function.jpg" alt="Adjacent lookup image chirp function" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Adjacent lookup image: chirp function, frequency rising over time. Horizontal axis: time. Vertical axis: amplitude. Source: CSuChin, <a href="https://commons.wikimedia.org/wiki/File:Chirp_Function.jpg">Wikimedia Commons File:Chirp_Function.jpg</a>, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/adj-damped-oscillation.jpg" alt="Adjacent lookup image damped harmonic oscillation" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Adjacent lookup image: damped harmonic oscillation, envelope decaying. Source: Yohai.bs, <a href="https://commons.wikimedia.org/wiki/File:Damping.jpg">Wikimedia Commons File:Damping.jpg</a>, public domain.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/adj-pwm-intersective.png" alt="Adjacent lookup image intersective pulse width modulation" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Adjacent lookup image: intersective PWM. Top: source signals against time. Bottom: PWM signal, duty following the source. Source: Cyril BUTTAY, <a href="https://commons.wikimedia.org/wiki/File:Pwm.png">Wikimedia Commons File:Pwm.png</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/adj-frequency-modulation.png" alt="Adjacent lookup image frequency modulation schematic" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Adjacent lookup image: frequency modulation schematic, contrast family only. Source: Orion 8, <a href="https://commons.wikimedia.org/wiki/File:Frequency_modulation.png">Wikimedia Commons File:Frequency_modulation.png</a>, public domain.</p>
<figure style="margin:0;"><img src="/assets/research/damped-chirp/adj-phase-modulation.png" alt="Adjacent lookup image phase modulation example" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Adjacent lookup image: phase modulation example, carrier and signal above, output below, contrast only. Source: Splashtalk, <a href="https://commons.wikimedia.org/wiki/File:Phase_Modulation.png">Wikimedia Commons File:Phase_Modulation.png</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.</p>
<p>Prophet-5 PWM history is linked, not embedded, because a clearly licensed photograph was not verified in this lookup: <a href="https://en.wikipedia.org/wiki/Prophet-5">Prophet-5</a>. No copyrighted image is reproduced without a verified licence. Lookup images above are context only, resized for layout, and do not show the Damped Chirp law.</p>
<p><b>Citations</b></p>
<p>[1] Julian Neri, Philippe Depalle, Roland Badeau, Damped Chirp Mixture Estimation via Nonlinear Bayesian Regression, DAFx 2021, pp. 65-72. DOI <a href="https://doi.org/10.23919/DAFx51585.2021.9768262">10.23919/DAFx51585.2021.9768262</a>. <a href="https://dafx2020.mdw.ac.at/Proceedings/papers/DAFx20in21_paper_30.pdf">Paper PDF</a>.</p>
<p>[2] Chirp, linear and exponential sweeps: <a href="https://en.wikipedia.org/wiki/Chirp">en.wikipedia.org/wiki/Chirp</a>. [3] Oscillation, damped oscillations: <a href="https://en.wikipedia.org/wiki/Oscillation">en.wikipedia.org/wiki/Oscillation</a>.</p>
<p>[4] Pulse-width modulation, duty cycle: <a href="https://en.wikipedia.org/wiki/Pulse-width_modulation">en.wikipedia.org/wiki/Pulse-width_modulation</a>. [5] Prophet-5: <a href="https://en.wikipedia.org/wiki/Prophet-5">en.wikipedia.org/wiki/Prophet-5</a>.</p>
<p>[6] John M. Chowning, The Synthesis of Complex Audio Spectra by Means of Frequency Modulation, Journal of the Audio Engineering Society 21(7), 526-534, 1973. <a href="https://ccrma.stanford.edu/papers/synthesis-of-complex-audio-spectra-means-of-frequency-modulation">CCRMA record</a>.</p>
<p><b>Source notes:</b> all other graphics, waveforms, measurements and demos on this page are FIN-DSP originals. Adjacent lookup images are third-party Wikimedia Commons images under the licences stated in each caption.</p>
</div>
</section>
