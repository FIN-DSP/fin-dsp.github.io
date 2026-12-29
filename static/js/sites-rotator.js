/* ---------- CTPVerse Sites random rotator (bottom of left column) ---------- */
(function () {
  var sites = [
    { name: 'CTPVerse', url: 'https://ctpverse.github.io/', img: '/assets/sites/ctpverse-org-avatar.jpg',mob:'/assets/sites/ctpverse-org-avatar-mobile.jpg' },
    { name: 'CTP-EOS', url: 'https://ctp-eos.github.io/', img: '/assets/sites/ctp-eos-triangle-logo.jpg',mob:'/assets/sites/ctp-eos-triangle-logo-mobile.jpg' },
    { name: 'CTP Magazine', url: 'https://ctp-magazine.github.io/', img: '/assets/sites/ctp-magazine-1254x1254.png',mob:'/assets/sites/ctp-magazine-1254x1254-mobile.jpg' },
    { name: 'CTP Music', url: 'https://ctp-music.github.io/', img: '/assets/sites/ctp-music-org-avatar.jpg',mob:'/assets/sites/ctp-music-org-avatar-mobile.jpg' },
    { name: 'CTP Space Systems', url: 'https://ctp-space-systems.github.io/', img: '/assets/sites/ctp-space-systems-banner-plain.jpg',mob:'/assets/sites/ctp-space-systems-banner-plain-360.jpg' },
    { name: 'CTP Space Systems', url: 'https://ctp-space-systems.github.io/', img: '/assets/sites/ctp-space-systems-banner-logo-above.jpg',mob:'/assets/sites/ctp-space-systems-banner-logo-above-360.jpg' },
    { name: 'CTP Space Systems', url: 'https://ctp-space-systems.github.io/', img: '/assets/sites/ctp-space-systems-banner-logo-below.jpg',mob:'/assets/sites/ctp-space-systems-banner-logo-below-360.jpg' },
    { name: 'CTP-PSY', url: 'https://ctp-psy.github.io/', img: '/assets/sites/ctp-psy-org-avatar.jpg',mob:'/assets/sites/ctp-psy-org-avatar-mobile.jpg' },
    { name: 'CTPETEAMS', url: 'https://ctpeteams.github.io/', img: '/assets/sites/ctpeteams-logo-400.jpg',mob:'/assets/sites/ctpeteams-logo-400-mobile.jpg' },
    { name: 'CTPIDM', url: 'https://ctpidm.github.io/', img: '/assets/sites/ctpidm-org-avatar.jpg',mob:'/assets/sites/ctpidm-org-avatar-mobile.jpg' },
    { name: 'CTPENN', url: 'https://ctpenn.github.io/', img: '/assets/sites/ctpenn-org-avatar.jpg',mob:'/assets/sites/ctpenn-org-avatar-mobile.jpg' },
    { name: 'Club CTP', url: 'https://club-ctp.github.io/', img: '/assets/sites/club-ctp-logo.png',mob:'/assets/sites/club-ctp-logo-mobile.jpg' },
    { name: 'CTP Energy', url: 'https://ctp-energy.github.io/', img: '/assets/sites/ctp-energy-logo.jpg',mob:'/assets/sites/ctp-energy-logo-mobile.jpg' },
    { name: 'Follow FIN-DSP on SoundCloud', url: 'https://soundcloud.com/fin-dsp', img: '/assets/sites/follow-fin-dsp-soundcloud.jpg',mob:'/assets/sites/follow-fin-dsp-soundcloud-mobile.jpg' },
    {name:'Follow FIN-DSP on YouTube',href:'https://www.youtube.com/@FIN-DSP',img:'/assets/sites/follow-fin-dsp-youtube.jpg',mob:'/assets/sites/follow-fin-dsp-youtube-mobile.jpg'}
  ];
  var link = document.getElementById('ctpverse-sites-rotator-link');
  var img = document.getElementById('ctpverse-sites-rotator-img');
  if (!link || !img) return;
  var idx = 0;
  var mq=window.matchMedia?window.matchMedia('(max-width: 767px)'):null;
  function isMobile(){ return !!(mq&&mq.matches); }
  var timer = null;
  function show(i) {
    idx = i;
    var s = sites[i];
    img.src = isMobile()&&s.mob?s.mob:s.img;
    img.alt = s.name;
    link.href = s.url;
    link.title = s.name;
    link.setAttribute('aria-label', s.name);
  }
  function randomNext() {
    if (sites.length < 2) return;
    var n = idx;
    while (n === idx) { n = Math.floor(Math.random() * sites.length); }
    show(n);
  }
  function start() {
    if (timer) return;
    timer = setInterval(randomNext, 5000);
  }
  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }
  function onSitesVis() {
    if (document.hidden) { stop(); } else { start(); }
  }
  document.addEventListener('visibilitychange', onSitesVis);
  function onSitesMq() { show(idx); }
  show(0);
  if(mq&&mq.addEventListener){ mq.addEventListener('change', onSitesMq); }
  else if(mq&&mq.addListener){ mq.addListener(onSitesMq); }
  /* pjax teardown: stop the rotator timer and drop the listeners, so a
     swap away does not leave a timer fetching images for a detached
     sidebar. */
  if(window.__findspTeardowns) window.__findspTeardowns.push(function(){
    stop();
    document.removeEventListener('visibilitychange', onSitesVis);
    if(mq&&mq.removeEventListener){ mq.removeEventListener('change', onSitesMq); }
    else if(mq&&mq.removeListener){ mq.removeListener(onSitesMq); }
  });
  start();
})();
