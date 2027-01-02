---
title: "Research"
description: "FIN-DSP Research — audio research and video research: synthesis, DSP, video synthesis, feedback, colour processing and live visuals."
url: "/research/"
aliases: ["/research.html"]
---

<figure class="hero" style="margin:0 0 14px;">
          <div class="hero-viewport">
            <figure class="hero-slide is-active">
              <a class="hero-link" href="/research/audio/">
                <picture><source media="(max-width: 800px)" srcset="/assets/hero/hero-65-audio-research-800.jpg"><img src="/assets/hero/hero-65-audio-research.jpg" srcset="/assets/hero/hero-65-audio-research-800.jpg 800w, /assets/hero/hero-65-audio-research.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="Audio Research — FIN-DSP Research" width="1920" height="1080" /></picture>
                <span class="hero-credit"><b>Audio Research</b> · <strong>FIN-DSP</strong> Research · synthesis · DSP · papers</span>
              </a>
            </figure>
            <figure class="hero-slide" aria-hidden="true">
              <a class="hero-link" href="/research/video/" tabindex="-1">
                <picture><source media="(max-width: 800px)" data-srcset="/assets/hero/hero-66-video-research-800.jpg"><img data-src="/assets/hero/hero-66-video-research.jpg" data-srcset="/assets/hero/hero-66-video-research-800.jpg 800w, /assets/hero/hero-66-video-research.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="Video Research — FIN-DSP Research" width="1920" height="1080" /></picture>
                <span class="hero-credit"><b>Video Research</b> · <strong>FIN-DSP</strong> Research · slit-scan · feedback · colour</span>
              </a>
            </figure>
            <figure class="hero-slide" aria-hidden="true">
              <a class="hero-link" href="/research/video/" tabindex="-1">
                <picture><source media="(max-width: 800px)" data-srcset="/assets/hero/hero-67-visual-synthesis-800.jpg"><img data-src="/assets/hero/hero-67-visual-synthesis.jpg" data-srcset="/assets/hero/hero-67-visual-synthesis-800.jpg 800w, /assets/hero/hero-67-visual-synthesis.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="FIN-DSP Visual Synthesis — Video Research" width="1920" height="1080" /></picture>
                <span class="hero-credit"><b>Visual Synthesis</b> · <strong>FIN-DSP</strong> Video Research · announcing</span>
              </a>
            </figure>
          </div>
        </figure>
<section class="module" id="research" aria-label="Research">
          <div class="module-title">Research</div>
          <div class="module-body">
            <p>FIN-DSP Research runs in both directions now.</p>
            <p><strong>Audio Research</strong> covers how synthesizers make sound, how digital signal processing shapes it, and how tracker and module formats store music.</p>
            <p><strong>Video Research</strong> covers how video synthesizers make image, how feedback and slit-scan build tunnels and fields, and how colour is processed, keyed and performed live.</p>
            <p>Published research notes and build writing live in <a href="/signal-flow/">Signal Flow</a>. The flat technical record of what changed on the site is in the <a href="/dev-record/">Dev Record</a>.</p>
            <p>
              <button type="button" class="research-filter" data-filter="all" aria-pressed="true">All Research</button>
              <button type="button" class="research-filter" data-filter="audio" aria-pressed="false">Audio Research</button>
              <button type="button" class="research-filter" data-filter="video" aria-pressed="false">Video Research</button>
            </p>
            <label>Search research <input type="search" id="researchSearch" placeholder="Paper or topic" style="max-width:100%;"></label>
          </div>
        </section>
        <style>
          .research-groups { display:grid; grid-template-columns:1fr 1fr; gap:14px; align-items:start; }
          @media (max-width:700px) { .research-groups { grid-template-columns:1fr; } }
          .research-filter[aria-pressed="true"] { font-weight:700; }
        </style>
        <div class="research-groups">
        <section class="module research-card" data-group="audio" aria-label="Audio Research">
          <div class="module-title">Audio Research</div>
          <div class="module-body">
            <p>Synthesis methods, filters and signal processing, envelopes and modulation, samples and loops, tracker and module formats, and music technology.</p>
            <h3 style="font-size:16px; margin:14px 0 6px;">Papers</h3>
            <ul>
              <li><a href="/pluginval-testing/">pluginval: Testing the Codebase</a> — strictness levels 1-10 and the FIN-DSP proof pipeline (FIN-DSP-AR-2027-001)</li>
              <li><a href="/damped-chirp/">Damped Chirp</a> — pulse-width modulated damped chirp inside one sine cycle</li>
              <li><a href="https://github.com/FIN-DSP/fin-dsp-research/blob/main/papers/wave-distortion-synthesis-paper-dec15.md" target="_blank" rel="noopener">Wave Distortion Synthesis</a> — two sweeping wavetables that phase-distort one another</li>
            </ul>
            <p><strong><a href="/research/audio/">All Audio Research →</a></strong></p>
            <p>Related video research: <a href="/research/video/">feedback, slit-scan and colour processing</a> use the same modulation thinking, applied to image.</p>
          </div>
        </section>
        <section class="module research-card" data-group="video" aria-label="Video Research">
          <div class="module-title">Video Research</div>
          <div class="module-body">
            <p>Video synthesis, slit-scan and feedback, solarization and posterization, colorizer and RGB processing, and live visuals.</p>
            <h3 style="font-size:16px; margin:14px 0 6px;">Research Areas</h3>
            <ul>
              <li><strong>Video synthesis</strong> — oscillators, ramps and fields that generate image directly</li>
              <li><strong>Slit-scan and feedback</strong> — tunnels, howlaround flames and recursive geometry</li>
              <li><strong>Solarization and posterization</strong> — threshold, contour steps and tone reversal</li>
              <li><strong>Colorizer and RGB processing</strong> — per-channel colour, paintbrush regions and keying</li>
              <li><strong>Live visuals</strong> — performance systems, control voltage for image, and VJ hosts</li>
            </ul>
            <h3 style="font-size:16px; margin:14px 0 6px;">Papers</h3>
            <ul>
              <li><a href="/fin-dsp-101-what-is-slit-scan/"><strong>FIN-DSP</strong> 101: What Is Slit-Scan?</a> — time, cut into strips: the delay slope, Trumbull's Star Gate machine, the Doctor Who time tunnel (<strong>FIN-DSP</strong>-VR-2027-003)</li>
              <li><a href="/neutrino-modulations/">Neutrino Modulations</a> — five oscillator blend modes on the square-slit field (<strong>FIN-DSP</strong>-VR-2027-002)</li>
              <li><a href="/square-slit-transforms/">Square-Slit Transforms</a> — centred, mirrored, symmetrical (<strong>FIN-DSP</strong>-VR-2027-001)</li>
            </ul>
            <p><strong><a href="/research/video/">All Video Research →</a></strong></p>
            <p>Related audio research: <a href="/research/audio/">synthesis and modulation papers</a> — the same control signals, heard instead of seen.</p>
          </div>
        </section>
        </div>
        <section class="module" aria-label="Research record">
          <div class="module-body">
            <p>Research published here is public work. Anything not yet published stays unpublished until it is ready to be shown.</p>
          </div>
        </section>
        <script>
        (function(){
          var buttons=document.querySelectorAll('.research-filter');
          var cards=document.querySelectorAll('.research-card');
          var search=document.getElementById('researchSearch');
          var group='all';
          function apply(){
            var q=search&&search.value?search.value.toLowerCase():'';
            cards.forEach(function(card){
              var okGroup=(group==='all'||card.getAttribute('data-group')===group);
              var okText=(!q||card.textContent.toLowerCase().indexOf(q)>-1);
              card.style.display=(okGroup&&okText)?'':'none';
            });
          }
          buttons.forEach(function(btn){
            btn.addEventListener('click',function(){
              group=btn.getAttribute('data-filter');
              buttons.forEach(function(b){b.setAttribute('aria-pressed',b===btn?'true':'false');});
              apply();
            });
          });
          if(search){search.addEventListener('input',apply);}
        })();
        </script>
