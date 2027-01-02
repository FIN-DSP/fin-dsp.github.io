---
title: "MARTIAN FM™ — FM Matrix Architecture, The Silent Operator"
description: "FIN-DSP Audio Research paper FIN-DSP-AR-2026-001: a 5x5 FM matrix, 25 routes, OP4 the silent operator that was never intended to be an output."
url: "/fm-matrix-architecture/"
---

<p><a href="/research/">Research</a> &gt; <a href="/research/audio/">Audio Research</a> &gt; FM Matrix Architecture</p>
<section class="module" aria-label="FM Matrix Architecture">
<div class="module-title" style="font-family:Tahoma,Verdana,sans-serif;font-size:12px;letter-spacing:.07em;"><strong>FIN-DSP</strong> RESEARCH PAPER: FM MATRIX ARCHITECTURE · FIN-DSP-AR-2026-001</div>
<div class="module-body">
<h2>MARTIAN FM™ — FM Matrix Architecture, The Silent Operator</h2>
<p>FIN-DSP Audio Research Paper FIN-DSP-AR-2026-001. December 28, 2026. Resofactor, Founder, FIN-DSP. Cite as: Resofactor, FIN-DSP-AR-2026-001, FM Matrix Architecture, FIN-DSP Audio Research, December 28, 2026.</p>
<p>A 5x5 frequency modulation matrix. Five sources, five destinations, 25 routes, every route with pitch, filter and amp envelopes. The fourth operator, OP4, was never intended to be an output. Its level sits at zero. It only modulates. The sound you hear is three oscillators through the filter. OP4 shapes them from inside.</p>
<figure style="margin:0;"><img src="/assets/research/fm-matrix/fm-matrix-5x5-panel.png" alt="FIN-DSP FM matrix 5x5 panel, sources OSC 1 OSC 2 OSC 3 FILTER OP4, destinations the same" style="display:block;width:100%;height:auto" loading="lazy" /></figure>
<p>Figure 1. The matrix as a panel. Sources down the side, destinations across the top. Purple diagonal is self-feedback.</p>
<p>Three oscillators is only three. OP4 is a fourth operator, a full oscillator of its own. The filter is the fifth destination because modulation into cutoff is a voice path too. That is how the architecture reaches five.</p>
<p>Every source modulates every destination, including itself. Self-modulation is feedback. OP4 into OSC 1 and OSC 1 back into OP4 are separate routes with separate envelopes. Complex PCM samples and chirp waveforms can act as modulator to a basic or complex carrier, and the reverse.</p>
<p>The original idea, in Resofactor's words: OP4 was just to be waveforms that go to oscillators one through three. Not an output, not a voice. A waveform source feeding OSC 1, OSC 2 and OSC 3.</p>
<p>The name is exact. MARTIAN FM is based on the 5x5 square, the magic square governed by the principles of Mars. Five by five, every row and column in balance. The matrix is that square, made audible: 25 routes, each one a cell, the whole grid summing to one voice.</p>
<p>OP4 default: TX8 W1, semi +12, level 00. Silent until routed. A modulator that is never heard directly is a pure shaping force: complexity without another voice competing in the mix.</p>
<p><b><a href="/assets/research/fm-matrix/FIN-DSP-FM-MATRIX-ARCHITECTURE.pdf">Download the research paper (PDF)</a></b></p>
<h3>Intellectual property and citations</h3>
<p>The 5x5 FM matrix with silent operator as documented here is a FIN-DSP intellectual property concept, first published in FIN-DSP Audio Research on December 28, 2026. [1] FIN-DSP Audio Research, <a href="/research/audio/">fin-dsp.github.io/research/audio/</a>. [2] <a href="/seed-fields/">FIN-DSP-VR-2026-001, Seed Fields</a>. [3] <a href="/in-development/frontier/">FIN-DSP Frontier PCM FM Exploration demos</a>, December 28, 2026.</p>
<p>All rights reserved. Published for research and demonstration. No licence is granted to copy, redistribute or build commercial products from this work without written permission from FIN-DSP / Resofactor. This is the science, and it is documented.</p>
</div>
</section>
