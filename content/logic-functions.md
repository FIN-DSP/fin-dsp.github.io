---
title: "Logic Functions in a Synthesizer — FIN-DSP Research Paper"
description: "FIN-DSP research: AND, OR, XOR, XNOR, NAND and NOR gates between two pulse oscillators as a synthesis method. Truth tables, spectra, architecture and demo."
url: "/logic-functions/"
---

<section class="module" aria-label="Logic Functions research paper">
<div class="module-title" style="font-family:Tahoma,Verdana,sans-serif;font-size:12px;letter-spacing:.07em;"><strong>FIN-DSP</strong> RESEARCH PAPER: LOGIC FUNCTIONS IN A SYNTHESIZER</div>
<div class="module-body" style="padding:0;">
<figure style="margin:0;">
<picture><source media="(max-width: 800px)" srcset="/assets/hero/hero-16-logic-800.jpg"><img src="/assets/hero/hero-16-logic.jpg" srcset="/assets/hero/hero-16-logic-800.jpg 800w, /assets/hero/hero-16-logic.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="FIN-DSP logic functions: pulse waveforms and XOR output" width="1920" height="1080" style="display:block;width:100%;height:auto" /></picture>
</figure>
</div>
</section>
<section class="module" aria-label="Abstract">
<div class="module-title">Abstract</div>
<div class="module-body">
<p>Two pulse oscillators already contain a logic computer. Take the sign of each pulse — high or low — and every Boolean gate becomes a waveform generator: <b>AND, OR, XOR, XNOR, NAND and NOR</b>.</p>
<p>This FIN-DSP research paper documents adding a <b>LOGIC MODE</b> to a FIN-DSP synthesizer: what each gate sounds like, truth tables, harmonic spectra, architecture, interface, and demo audio.</p>
<p><b><a href="/assets/research/FIN-DSP-Logic-Functions-Research-Paper.pdf">Download the research paper (PDF)</a></b> · <a href="/assets/research/logic-functions-demo.mp3">Listen to the logic demo (MP3)</a></p>
</div>
</section>
<section class="module" aria-label="What each gate sounds like">
<div class="module-title">What each gate sounds like</div>
<div class="module-body">
<p><b>AND</b> — narrow bursts only when both pulses are high. Thin, nasal, reedy, hollow.</p>
<p><b>OR</b> — wide pulse, high most of the time. Fat, buzzy, aggressive.</p>
<p><b>XOR</b> — metallic ring-mod clang, inharmonic sidebands, bell and robot tones. The wild one.</p>
<p><b>XNOR / NAND / NOR</b> — polarity inversions. Alone they match XOR/AND/OR timbre; mixed with dry oscillators they cancel and reinforce differently — thinner, phasey, scooped. Honest engineering, not padding.</p>
<figure style="margin:0;"><img src="/assets/research/fig1-waveforms.png" alt="Logic waveforms" style="display:block;width:100%;height:auto" /></figure>
<figure style="margin:0;"><img src="/assets/research/fig2-spectra.png" alt="Logic harmonic spectra" style="display:block;width:100%;height:auto" /></figure>
</div>
</section>
<section class="module" aria-label="Architecture">
<div class="module-title">Architecture</div>
<div class="module-body">
<p>LOGIC MODE lives on the OSC page: RING / AND / OR / XOR / XNOR / NAND / NOR. The ring-mix knob becomes LOGIC MIX. Signal path: OSC1 pulse + OSC2 pulse → LOGIC → filter → VCA. OSC2 interval is the main performance control.</p>
<figure style="margin:0;"><img src="/assets/research/fig3-architecture.png" alt="Logic mode architecture" style="display:block;width:100%;height:auto" /></figure>
<figure style="margin:0;"><img src="/assets/research/fig4-lcd.png" alt="Logic mode LCD mock" style="display:block;width:100%;height:auto" /></figure>
<p>Six gates, one knob, almost no CPU, a whole metallic, reedy and fat family a subtractive synth does not otherwise have. Logic functions belong in the oscillator section of a modern synthesizer — FIN-DSP is adding them.</p>
<p>— Resofactor, FIN-DSP</p>
</div>
</section>
