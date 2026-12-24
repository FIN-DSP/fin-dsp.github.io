---
title: "Secret Synth — FIN-DSP"
description: "Secret Synth. In development. Listen."
url: "/secret-synth/"
date: 2026-12-24
---

<section class="module" aria-label="Secret Synth">
<div class="module-title" style="font-family:Tahoma,Verdana,sans-serif;font-size:12px;letter-spacing:.07em;">SECRET SYNTH</div>
<div class="module-body">
<figure class="hero-asset" style="margin:0 0 14px;">
<picture><source media="(max-width: 800px)" srcset="/assets/hero/hero-27-secret-synth-800.jpg"><img src="/assets/hero/hero-27-secret-synth.jpg" srcset="/assets/hero/hero-27-secret-synth-800.jpg 800w, /assets/hero/hero-27-secret-synth.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="Secret Synth - in development, listen" width="1920" height="1080" style="display:block;width:100%;height:auto" /></picture>
</figure>

<p><b>Secret Synth.</b> In development. Listen.</p>
<style>
.secret-synth-player{position:relative;background:var(--surface);border:1px solid var(--border-soft);overflow:hidden;line-height:0;max-width:100%;box-sizing:border-box;isolation:isolate}
.secret-synth-player iframe{display:block;width:100%;height:450px;border:0;background:transparent}
.secret-synth-player .ssp-mask{position:absolute;display:none;pointer-events:none;z-index:2}
.secret-synth-player .ssp-art{left:12px;top:12px;width:144px;height:144px}
.secret-synth-player .ssp-list{left:12px;top:168px;width:20px;height:calc(100% - 218px)}
.secret-synth-player .ssp-foot{left:12px;bottom:15px;width:32px;height:32px}
@media(max-width:640px){.secret-synth-player iframe{height:380px}}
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
    var frame=document.querySelector('.secret-synth-player iframe');
    if(!frame)return;
    var surface=getComputedStyle(document.documentElement).getPropertyValue('--surface');
    var rgb=parseColor(surface)||[16,20,28];
    var lum=(0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2])/255;
    var masks=document.querySelectorAll('.secret-synth-player .ssp-mask');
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
        if(m.classList.contains('ssp-list'))f+=' brightness('+b.toFixed(3)+')';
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
<div class="secret-synth-player"><iframe width="100%" height="450" scrolling="no" frameborder="no" allow="autoplay" title="Secret Synth on SoundCloud" loading="lazy" src="https://w.soundcloud.com/player/?url=https%3A//soundcloud.com/fin-dsp/sets/secret-synth&color=%2300b7eb&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false"></iframe><div class="ssp-mask ssp-art"></div><div class="ssp-mask ssp-list"></div><div class="ssp-mask ssp-foot"></div></div>
<p><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener">Secret Synth on SoundCloud →</a></p>
</div>
</section>
<section class="module" aria-label="Secret Synth list">
<div class="module-title">Secret Synth</div>
<div class="module-body">
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px;">
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-01.jpg" alt="Secret Synth 01" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 01</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-02.jpg" alt="Secret Synth 02" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 02</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-03.jpg" alt="Secret Synth 03" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 03</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-04.jpg" alt="Secret Synth 04" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 04</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-05.jpg" alt="Secret Synth 05" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 05</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-06.jpg" alt="Secret Synth 06" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 06</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-07.jpg" alt="Secret Synth 07" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 07</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-08.jpg" alt="Secret Synth 08" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 08</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-09.jpg" alt="Secret Synth 09" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 09</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-10.jpg" alt="Secret Synth 10" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 10</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-11.jpg" alt="Secret Synth 11" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 11</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-12.jpg" alt="Secret Synth 12" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 12</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-13.jpg" alt="Secret Synth 13" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 13</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-14.jpg" alt="Secret Synth 14" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 14</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-15.jpg" alt="Secret Synth 15" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 15</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-16.jpg" alt="Secret Synth 16" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 16</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-17.jpg" alt="Secret Synth 17" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 17</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-18.jpg" alt="Secret Synth 18" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 18</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-19.jpg" alt="Secret Synth 19" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 19</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-20.jpg" alt="Secret Synth 20" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 20</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-21.jpg" alt="Secret Synth 21" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 21</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-22.jpg" alt="Secret Synth 22" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 22</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-23.jpg" alt="Secret Synth 23" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 23</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-24.jpg" alt="Secret Synth 24" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 24</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-25.jpg" alt="Secret Synth 25" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 25</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-26.jpg" alt="Secret Synth 26" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 26</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-27.jpg" alt="Secret Synth 27" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 27</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-28.jpg" alt="Secret Synth 28" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 28</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-29.jpg" alt="Secret Synth 29" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 29</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-30.jpg" alt="Secret Synth 30" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 30</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-31.jpg" alt="Secret Synth 31" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 31</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-32.jpg" alt="Secret Synth 32" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 32</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-33.jpg" alt="Secret Synth 33" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 33</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-34.jpg" alt="Secret Synth 34" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 34</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-35.jpg" alt="Secret Synth 35" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 35</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-36.jpg" alt="Secret Synth 36" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 36</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-37.jpg" alt="Secret Synth 37" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 37</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-38.jpg" alt="Secret Synth 38" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 38</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-39.jpg" alt="Secret Synth 39" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 39</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-40.jpg" alt="Secret Synth 40" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 40</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-41.jpg" alt="Secret Synth 41" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 41</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-42.jpg" alt="Secret Synth 42" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 42</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-43.jpg" alt="Secret Synth 43" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 43</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-44.jpg" alt="Secret Synth 44" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 44</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-45.jpg" alt="Secret Synth 45" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 45</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-46.jpg" alt="Secret Synth 46" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 46</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-47.jpg" alt="Secret Synth 47" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 47</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-48.jpg" alt="Secret Synth 48" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 48</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-49.jpg" alt="Secret Synth 49" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 49</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-50.jpg" alt="Secret Synth 50" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 50</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-51.jpg" alt="Secret Synth 51" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 51</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-52.jpg" alt="Secret Synth 52" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 52</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-53.jpg" alt="Secret Synth 53" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 53</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-54.jpg" alt="Secret Synth 54" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 54</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-55.jpg" alt="Secret Synth 55" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 55</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-56.jpg" alt="Secret Synth 56" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 56</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-57.jpg" alt="Secret Synth 57" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 57</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-58.jpg" alt="Secret Synth 58" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 58</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-59.jpg" alt="Secret Synth 59" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 59</figcaption></figure>
<figure style="margin:0;"><a href="https://soundcloud.com/fin-dsp/sets/secret-synth" target="_blank" rel="noopener"><img src="/assets/secret-synth/secret-synth-60.jpg" alt="Secret Synth 60" width="500" height="500" loading="lazy" style="display:block;width:100%;height:auto" /></a><figcaption style="padding:6px 2px;font-size:12px;">Secret Synth 60</figcaption></figure>
</div>
<p><a href="/in-development/">← In Development</a></p>
</div>
</section>
