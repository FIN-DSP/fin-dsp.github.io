---
title: "Mexico 1991 — FIN-DSP"
description: "The eclipse is coming. A new synth is coming to FIN-DSP, unlike anything else."
url: "/in-development/ufo-phenomena/mexico-1991/"
date: 2026-12-25
---

<section class="module" aria-label="Mexico 1991">
<div class="module-title" style="font-family:Tahoma,Verdana,sans-serif;font-size:12px;letter-spacing:.07em;">IN DEVELOPMENT: UFO PHENOMENA — MEXICO 1991</div>
<div class="module-body" style="padding:0;">
<figure style="margin:0;">
<picture><source media="(max-width: 800px)" srcset="/assets/hero/hero-51-eclipse-circle-800.jpg"><img src="/assets/hero/hero-51-eclipse-circle.jpg" srcset="/assets/hero/hero-51-eclipse-circle-800.jpg 800w, /assets/hero/hero-51-eclipse-circle.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="The eclipse is coming — FIN-DSP" width="1920" height="1080" style="display:block;width:100%;height:auto" /></picture>
</figure>
</div>
</section>
<section class="module" aria-label="Listen">
<div class="module-title">Listen — UFO Phenomena: Mexico City - 1991</div>
<div class="module-body">
<p><b>Demo sounds.</b> Listen.</p>
<style>
.mexico-player{position:relative;background:var(--surface);border:1px solid var(--border-soft);overflow:hidden;line-height:0;max-width:100%;box-sizing:border-box;isolation:isolate}
.mexico-player iframe{display:block;width:100%;height:450px;border:0;background:transparent}
.mexico-player .mxp-mask{position:absolute;display:none;pointer-events:none;z-index:2}
.mexico-player .mxp-art{left:12px;top:12px;width:144px;height:144px}
.mexico-player .mxp-list{left:12px;top:168px;width:20px;height:calc(100% - 218px)}
.mexico-player .mxp-foot{left:12px;bottom:15px;width:32px;height:32px}
@media(max-width:640px){.mexico-player iframe{height:380px}}
</style>
<script>
(function(){
  function parseColor(v){
    v=(v||'').trim();
    var m=v.match(/^#([0-9a-f]{3,8})$/i);
    if(m){var h=m[1];if(h.length===3)h=h.split('').map(function(c){return c+c;}).join('');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
    m=v.match(/rgba?\(\s*([0-9.]+)[, ]+([0-9.]+)[, ]+([0-9.]+)/i);
    return m?[+m[1],+m[2],+m[3]]:null;
  }
  function apply(){
    var frame=document.querySelector('.mexico-player iframe');
    if(!frame)return;
    var surface=getComputedStyle(document.documentElement).getPropertyValue('--surface');
    var rgb=parseColor(surface)||[16,20,28];
    var lum=(0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2])/255;
    var masks=document.querySelectorAll('.mexico-player .mxp-mask');
    if(lum<0.45){
      /* Dark theme: invert + screen so SoundCloud's white background
         becomes the exact selected theme surface and its black text
         becomes light and readable (multiply left black text on the
         dark surface, unreadable). The backdrop masks re-invert only
         the artwork / thumbnail areas, so thumbs stay black as
         authored while all text stays light. */
      frame.style.filter='invert(1) hue-rotate(180deg)';
      frame.style.mixBlendMode='screen';
      var b=Math.max(0.05,Math.min(0.6,lum/(1-lum)));
      masks.forEach(function(m){
        m.style.display='block';
        var f='invert(1) hue-rotate(180deg)';
        if(m.classList.contains('mxp-list'))f+=' brightness('+b.toFixed(3)+')';
        m.style.backdropFilter=f;
        m.style.webkitBackdropFilter=f;
      });
    }else{
      /* Light theme: multiply-blend so SoundCloud's white background
         becomes the exact selected theme surface, black text and
         black artwork/thumbnails stay black and readable. */
      frame.style.filter='none';
      frame.style.mixBlendMode='multiply';
      masks.forEach(function(m){m.style.display='none';});
    }
  }
  apply();
  document.addEventListener('DOMContentLoaded',apply);
  window.addEventListener('load',apply);
  var sel=document.getElementById('themeSelect');
  if(sel)sel.addEventListener('change',function(){requestAnimationFrame(apply);});
  new MutationObserver(function(){requestAnimationFrame(apply);})
    .observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','style','class']});
})();
</script>
<div class="mexico-player"><iframe width="100%" height="450" scrolling="no" frameborder="no" allow="autoplay" title="UFO Phenomena: Mexico City - 1991 on SoundCloud" loading="lazy" src="https://w.soundcloud.com/player/?url=https%3A//soundcloud.com/fin-dsp/sets/ufo-phenomena-mexico-city-1991&color=%2300b7eb&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false"></iframe><div class="mxp-mask mxp-art"></div><div class="mxp-mask mxp-list"></div><div class="mxp-mask mxp-foot"></div></div>
<p><a href="https://soundcloud.com/fin-dsp/sets/ufo-phenomena-mexico-city-1991" target="_blank" rel="noopener">UFO Phenomena: Mexico City - 1991 on SoundCloud →</a></p>
</div>
</section>
<section class="module" aria-label="The eclipse is coming">
<div class="module-title">The eclipse is coming</div>
<div class="module-body">
<p>A new synth is coming.</p>
<p>Unlike anything else.</p>
<p>That is all we are saying.</p>
<p><a href="/in-development/ufo-phenomena/">← UFO Phenomena</a> · <a href="/in-development/">In Development</a></p>
</div>
</section>
