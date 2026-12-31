/* Hero dissolve — true dissolve, as on the CTP-EOS site: the incoming slide
   is placed fully opaque UNDERNEATH the outgoing one, and the outgoing slide
   melts away on top of it over 2.8s. First slide first on every load, then a
   shuffled order (every slide once before any repeat), 11-second interval. */
(function(){
  var viewport = document.querySelector('.hero-viewport');
  if(!viewport) return;
  var slides = [].slice.call(viewport.querySelectorAll('.hero-slide'));
  if(slides.length < 2) return;
  var heroIdx = 0, timer = null; /* First slide first: the thirteen foundational entities open every visit; random queue after. */
  var heroQueue = [];
  var reduceMotion = false;
  try{ reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){}
  /* Mobile delivery: slides beyond the active one carry their image in
     data-src / data-srcset (and data-srcset on the <picture> <source>) so
     the browser fetches nothing for them on page load. Set the real
     attributes just before a slide is shown. */
  function loadSlide(slide){
    if(!slide || slide.dataset.slideLoaded) return;
    var pic=slide.querySelector('picture');
    var img=slide.querySelector('img');
    if(!img) return;
    if(pic){
      var srcEl=pic.querySelector('source[data-srcset]');
      if(srcEl){ srcEl.setAttribute('srcset',srcEl.getAttribute('data-srcset')); srcEl.removeAttribute('data-srcset'); }
    }
    if(img.hasAttribute('data-src')){ img.setAttribute('src',img.getAttribute('data-src')); img.removeAttribute('data-src'); }
    if(img.hasAttribute('data-srcset')){ img.setAttribute('srcset',img.getAttribute('data-srcset')); img.removeAttribute('data-srcset'); }
    slide.dataset.slideLoaded='1';
  }
  function showHero(idx){
    var prevSlide = slides[heroIdx];
    heroIdx = (idx + slides.length) % slides.length;
    var nextSlide = slides[heroIdx];
    loadSlide(nextSlide);
    slides.forEach(function(s){
      var link = s.querySelector('a');
      var vid = s.querySelector('video');
      if(vid && s !== nextSlide && !vid.paused){ vid.pause(); }
      if(s === nextSlide){
        s.classList.remove('is-leaving');
        s.classList.add('is-active');
        s.removeAttribute('aria-hidden');
        if(link){ link.removeAttribute('tabindex'); link.style.pointerEvents = 'auto'; }
      } else if(s === prevSlide){
        s.classList.remove('is-active');
        s.classList.add('is-leaving');
        s.setAttribute('aria-hidden','true');
        if(link){ link.setAttribute('tabindex','-1'); link.style.pointerEvents = 'none'; }
        /* Retire the leaving layer once its dissolve ends, so no stale
           slide can sit on top and steal clicks from the held slide. */
        setTimeout(function(){
          if(s.classList.contains('is-leaving') && !s.classList.contains('is-active')){
            s.classList.remove('is-leaving');
          }
        }, 2900);
      } else {
        s.classList.remove('is-active');
        s.classList.remove('is-leaving');
        s.setAttribute('aria-hidden','true');
        if(link){ link.setAttribute('tabindex','-1'); link.style.pointerEvents = 'none'; }
      }
    });
  }
  /* First-slide start: activate slide one (the thirteen foundational
     entities) immediately; the shuffled queue takes over from there. */
  showHero(heroIdx);
  function randomHero(){
    if(slides.length < 2) return heroIdx;
    /* Shuffled queue: every slide appears once in random order before the
       queue refills, so heroes do not repeat back-to-back or A-B-A. */
    while(heroQueue.length){
      var queued = heroQueue.shift();
      if(queued !== heroIdx) return queued;
    }
    for(var i=0;i<slides.length;i++){ if(i!==heroIdx) heroQueue.push(i); }
    for(var j=heroQueue.length-1;j>0;j--){
      var k = Math.floor(Math.random()*(j+1));
      var tmp = heroQueue[j]; heroQueue[j] = heroQueue[k]; heroQueue[k] = tmp;
    }
    return heroQueue.shift();
  }
  function nextHero(){
    var target = randomHero();
    var img = slides[target].querySelector('img');
    loadSlide(slides[target]);
    var done = false;
    function go(){ if(!done){ done=true; showHero(target); } }
    if(img && img.decode){
      var p = null;
      try{ p = img.decode(); }catch(e){}
      if(p && p.then){ p.then(go,go); setTimeout(go,600); } else { go(); }
    } else { go(); }
  }
  function stop(){ if(timer){ clearInterval(timer); timer=null; } }
  function start(){
    stop();
    if(reduceMotion || slides.length < 2) return;
    timer = setInterval(nextHero, 11000);
  }
  /* Side toggle arrows — linear prev/next (wraps), restarting the timer. */
  function goToHero(idx){
    var target = (idx + slides.length) % slides.length;
    var img = slides[target].querySelector('img');
    loadSlide(slides[target]);
    var done = false;
    function go(){ if(!done){ done=true; showHero(target); } }
    if(img && img.decode){
      var p = null;
      try{ p = img.decode(); }catch(e){}
      if(p && p.then){ p.then(go,go); setTimeout(go,600); } else { go(); }
    } else { go(); }
  }
  var heroPrev = document.getElementById('heroPrev');
  var heroNext = document.getElementById('heroNext');
  if(heroPrev){ heroPrev.addEventListener('click', function(){ goToHero(heroIdx - 1); start(); }); }
  if(heroNext){ heroNext.addEventListener('click', function(){ goToHero(heroIdx + 1); start(); }); }
  /* Commercial slide: playing it holds the rotator on that slide so it
     never rotates away mid-commercial; rotation resumes when it ends. */
  slides.forEach(function(s){
    var vid = s.querySelector('video');
    if(!vid) return;
    vid.addEventListener('play', stop);
    vid.addEventListener('ended', function(){ if(s.classList.contains('is-active')) start(); });
  });
  function onHeroVis(){ if(document.hidden){ stop(); } else { start(); } }
  document.addEventListener('visibilitychange', onHeroVis);
  /* pjax teardown: stop the dissolve timer and drop the listener, so a
     swap away does not leave a timer running on detached slides. */
  if(window.__findspTeardowns) window.__findspTeardowns.push(function(){ stop(); document.removeEventListener('visibilitychange', onHeroVis); });
  start();
})();

/* Featured banner rotator — swipe (slide) */
(function(){
  var track = document.getElementById('featTrack');
  if(!track) return;
  var slides = [].slice.call(track.querySelectorAll('.feat-slide'));
  if(slides.length < 2) return;
  var dotsWrap = document.getElementById('featDots');
  var prevBtn = document.getElementById('featPrev');
  var nextBtn = document.getElementById('featNext');
  var idx = 0, timer = null;
  var reduceMotion = false;
  try{ reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){}
  var dots = slides.map(function(_, i){
    var b = document.createElement('button');
    b.className = 'feat-dot' + (i === 0 ? ' is-active' : '');
    b.setAttribute('aria-label', 'Featured ' + (i + 1));
    b.addEventListener('click', function(){ go(i); restart(); });
    dotsWrap.appendChild(b);
    return b;
  });
  /* Mobile load: slide backgrounds are gated behind .bg-on in CSS, so the
     browser downloads no banner until its slide is shown. Load the current
     slide's background plus the next one's, so the next slide is painted
     before it slides in (6s interval gives it time on slow data). */
  function loadBg(i){
    var s = slides[(i + slides.length) % slides.length];
    if(s) s.classList.add('bg-on');
  }
  loadBg(0); loadBg(1);
  function go(i){
    idx = (i + slides.length) % slides.length;
    loadBg(idx); loadBg(idx + 1);
    track.style.transform = 'translateX(-' + (idx * 100) + '%)';
    dots.forEach(function(d, j){ d.classList.toggle('is-active', j === idx); });
  }
  function next(){ go(idx + 1); }
  function prev(){ go(idx - 1); }
  function stop(){ if(timer){ clearInterval(timer); timer = null; } }
  function start(){
    stop();
    if(reduceMotion) return;
    timer = setInterval(next, 6000);
  }
  function restart(){ start(); }
  if(prevBtn){ prevBtn.addEventListener('click', function(){ prev(); restart(); }); }
  if(nextBtn){ nextBtn.addEventListener('click', function(){ next(); restart(); }); }
  function onFeatVis(){ if(document.hidden){ stop(); } else { start(); } }
  document.addEventListener('visibilitychange', onFeatVis);
  /* pjax teardown: stop the banner timer and drop the listener. */
  if(window.__findspTeardowns) window.__findspTeardowns.push(function(){ stop(); document.removeEventListener('visibilitychange', onFeatVis); });
  start();
})();
