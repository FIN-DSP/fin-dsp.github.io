---
title: "58 PERONA-MALIK — FIN-DSP Blend Mode"
description: "FIN-DSP Video Research blend mode 58 PERONA-MALIK: Anisotropic diffusion. Conductance g falls where the gradient is steep, so flat areas wash smooth and edges stay hard. Perona and Malik 1990."
url: "/video/seventyfive-blend-modes/perona-malik/"
---

<style>
.gw{width:100%;max-width:100%;min-width:0;box-sizing:border-box}
.gw *{box-sizing:border-box}
.gw-hero{position:relative;background:#000;width:100%}
.gw-hero img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover}
.gw-cap{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 2px}
.gw-cap .gw-label{font-family:Orbitron,sans-serif;font-weight:700;letter-spacing:.05em}
.gw-btn{background:var(--surface);color:var(--text);border:1px solid var(--border-soft);padding:6px 12px;cursor:pointer;font:inherit}
.gw-btn[aria-pressed="true"]{outline:2px solid var(--line)}
.gw-toggle{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
.gw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;width:100%}
.gw-card{display:block;text-decoration:none;color:var(--text);border:1px solid var(--border-soft);background:var(--surface);min-width:0}
.gw-card img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover}
.gw-card span{display:block;padding:7px 8px;font-family:Orbitron,sans-serif;font-size:12px;letter-spacing:.04em;overflow-wrap:anywhere}
.gw-list{display:none;flex-direction:column;gap:8px;width:100%}
.gw-row{display:flex;gap:12px;align-items:center;text-decoration:none;color:var(--text);border:1px solid var(--border-soft);background:var(--surface);padding:6px;min-width:0}
.gw-row img{width:128px;flex:none;height:auto;aspect-ratio:16/9;object-fit:cover;display:block}
.gw-row .gw-row-name{font-family:Orbitron,sans-serif;font-size:13px;letter-spacing:.04em}
.gw-row .gw-row-desc{font-size:13px;opacity:.85}
.gw[data-view="list"] .gw-grid{display:none}
.gw[data-view="list"] .gw-list{display:flex}
.gw-catalog{columns:2;column-gap:32px;margin:0;padding-left:22px}
.gw-catalog li{break-inside:avoid;margin:4px 0}
.gw-formula{font-family:"Share Tech Mono",monospace;font-size:16px;padding:10px 12px;border:1px solid var(--border-soft);overflow-wrap:anywhere}
@media(max-width:720px){.gw-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.gw-catalog{columns:1}.gw-row img{width:96px}}
</style>
<section class="module" aria-label="58 PERONA-MALIK">
<div class="module-title" style="font-family:Tahoma,Verdana,sans-serif;font-size:12px;letter-spacing:.07em;"><strong>FIN-DSP</strong> VIDEO RESEARCH: BLEND MODE 58 · PERONA-MALIK</div>
<div class="module-body">
<div class="gw">
<p><a href="/video/seventyfive-blend-modes/">← Graphics Wall: Seventy-Five Blend Modes</a></p>
<p><strong>FIN-DSP</strong> Video Research. Equation blend mode 58 of 75.</p>
<div class="gw-hero"><a href="https://fin-dsp.github.io/fin-dsp-video-research/fin-dsp-75-modes/fullscreen/58-perona-malik-1920x1080.jpg"><picture><source media="(max-width: 800px)" srcset="https://fin-dsp.github.io/fin-dsp-video-research/fin-dsp-75-modes/mobile/58-perona-malik-640.jpg"><img src="https://fin-dsp.github.io/fin-dsp-video-research/fin-dsp-75-modes/fullscreen/58-perona-malik-1920x1080.jpg" alt="58 PERONA-MALIK screen output" width="1920" height="1080"></picture></a>
<div class="gw-cap"><span class="gw-label">58 PERONA-MALIK</span><a href="https://fin-dsp.github.io/fin-dsp-video-research/fin-dsp-75-modes/fullscreen/58-perona-malik-1920x1080.jpg">Fullscreen 1920×1080</a></div></div>
<h3 style="font-size:16px; margin:14px 0 6px;">The Math</h3>
<p class="gw-formula">u_t = div(g(|∇u|)∇u)</p>
<p>Anisotropic diffusion. Conductance g falls where the gradient is steep, so flat areas wash smooth and edges stay hard. Perona and Malik 1990.</p>
<p>Two sources enter: A is the field being transformed, B is the control field. Depth sets the strength of the operation. Bias sets the balance point. Rate sets how fast the field evolves. Geometrical mirror, slit-scan, and phase dispersion sit downstream of the mode, so the screen output above is the mode seen through that fixed field.</p>
<p>Colour key. Red marks the high side of the field. Blue marks the low side. Green and yellow mark the crossing.</p>
<p><a href="/video/seventyfive-blend-modes/heat-diffusion/">← 57 HEAT DIFFUSION</a> · <a href="/video/seventyfive-blend-modes/">Graphics Wall</a> · <a href="/video/seventyfive-blend-modes/wave-equation/">59 WAVE EQUATION →</a></p>
<p>Copyright © 2026 Resofactor / <strong>FIN-DSP</strong>. All rights reserved. Asset watermarked FIN-DSP. No licence is granted to copy, redistribute, or build commercial products from this work without written permission.</p>
<p>Paper: FIN-DSP-VR-2026-003, <a href="https://fin-dsp.github.io/fin-dsp-video-research/{PAPER}">Seventy-Five Blend Modes (PDF)</a>.</p>
</div>
</div>
</section>
