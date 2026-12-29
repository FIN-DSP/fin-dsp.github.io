/* FIN-DSP Video Wall (Dec 29, 2026): search + grid/list + in-place
   YouTube playback (lite thumbnail, iframe only on tap — mobile fast).
   STRICT COLUMN CAP (Resofactor): content must NEVER scroll past the
   lower side columns — the wall paginates, each page showing only as
   many whole cards as fit with the centre column bottom at or above
   the lowest beside side-column bottom (pager included). Stacked
   (mobile) layout has no beside column, so a fixed page size caps it. */
(function(){
var input=document.getElementById('vidSearch'),
grid=document.getElementById('vidGrid'),
count=document.getElementById('vidCount'),
none=document.getElementById('vidNone');
if(!input||!grid||input.dataset.vidBound)return;
input.dataset.vidBound='1';
var cards=[].slice.call(grid.querySelectorAll('.vid-card'));
function norm(s){return (s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ');}
cards.forEach(function(c){c._hay=norm(c.textContent+' '+(c.getAttribute('data-search')||''));});

/* In-place playback: one player at a time, thumbnail restored. */
var playing=null;
function stopPlaying(){
  if(!playing)return;
  var f=playing.querySelector('iframe');
  if(f)f.remove();
  var b=playing.querySelector('.vid-play');
  if(b)b.hidden=false;
  playing=null;
}
grid.addEventListener('click',function(e){
  var btn=e.target.closest?e.target.closest('.vid-play'):null;
  if(!btn)return;
  var card=btn.closest('.vid-card'),id=btn.getAttribute('data-id');
  if(!card||!id)return;
  stopPlaying();
  var frame=document.createElement('iframe');
  frame.className='vid-frame';
  frame.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0';
  frame.title=btn.getAttribute('aria-label')||'FIN-DSP video';
  frame.setAttribute('allow','accelerometer; autoplay; encrypted-media; picture-in-picture');
  frame.setAttribute('allowfullscreen','');
  btn.hidden=true;
  card.insertBefore(frame,card.firstChild);
  playing=card;
});

var pager=document.createElement('div');
pager.className='vid-pager';
pager.style.cssText='display:flex;gap:12px;align-items:center;justify-content:center;margin:14px 0 4px;flex-wrap:wrap;';
var prevBtn=document.createElement('button');
prevBtn.type='button';prevBtn.textContent='‹ Prev';
prevBtn.setAttribute('aria-label','Previous page of videos');
prevBtn.style.cssText='font-size:16px;min-height:44px;padding:0 18px;cursor:pointer;';
var pageEl=document.createElement('span');
pageEl.setAttribute('aria-live','polite');
pageEl.style.cssText='font-size:16px;';
var nextBtn=document.createElement('button');
nextBtn.type='button';nextBtn.textContent='Next ›';
nextBtn.setAttribute('aria-label','Next page of videos');
nextBtn.style.cssText='font-size:16px;min-height:44px;padding:0 18px;cursor:pointer;';
pager.appendChild(prevBtn);pager.appendChild(pageEl);pager.appendChild(nextBtn);
if(none&&none.parentNode)none.parentNode.insertBefore(pager,none);

var filtered=cards.slice();
var page=1,pageSize=6;
function sideBottom(){
  var center=document.querySelector('.col-center');
  if(!center)return 0;
  var cRect=center.getBoundingClientRect(),lowest=0;
  ['left','right'].forEach(function(cls){
    var el=document.querySelector('.col-'+cls);
    if(!el)return;
    var r=el.getBoundingClientRect();
    var beside=cls==='left'?cRect.left>r.left+10:r.left>cRect.left+10;
    if(beside&&r.bottom>lowest)lowest=r.bottom;
  });
  return lowest;
}
function centerBottom(){
  var center=document.querySelector('.col-center');
  return center?center.getBoundingClientRect().bottom:0;
}
function showSlice(start,n){
  var inPage={};
  filtered.slice(start,start+n).forEach(function(c){inPage[cards.indexOf(c)]=1;});
  cards.forEach(function(c,i){
    var show=!!inPage[i];
    if(!show&&playing===c)stopPlaying();
    c.style.display=show?'':'none';
  });
}
function fitSize(start){
  var stop=sideBottom();
  if(!stop)return 4; /* stacked/mobile: fixed cap */
  var max=filtered.length-start;
  if(max<=0)return 0;
  var n=Math.min(pageSize,max);
  showSlice(start,n);
  while(n>1&&centerBottom()>stop){n--;showSlice(start,n);}
  while(n<max){
    showSlice(start,n+1);
    if(centerBottom()>stop){showSlice(start,n);break;}
    n++;
  }
  return n;
}
function render(){
  var total=filtered.length;
  if(!total){
    showSlice(0,0);
    pager.style.display='none';
    none.hidden=false;
    return;
  }
  none.hidden=true;
  pager.style.display='flex';
  var start=0,size=0,p=1;
  while(true){
    size=fitSize(start);
    if(p>=page||start+size>=total)break;
    start+=size;p++;
  }
  page=p;pageSize=size||pageSize;
  var pages=p,s2=start+size;
  while(s2<total){var sz=fitSize(s2);if(sz<=0)break;s2+=sz;pages++;}
  showSlice(start,size);
  pageEl.textContent='Page '+page+' of '+pages+
    ' · videos '+(start+1)+'–'+(start+size)+' of '+total;
  prevBtn.disabled=page<=1;
  nextBtn.disabled=page>=pages;
  prevBtn.style.opacity=prevBtn.disabled?'.45':'';
  nextBtn.style.opacity=nextBtn.disabled?'.45':'';
}
function run(){
  var q=norm(input.value).trim(),terms=q?q.split(/\s+/):[];
  filtered=cards.filter(function(c){
    return terms.every(function(t){return c._hay.indexOf(t)>-1;});
  });
  page=1;
  count.textContent=q?('Showing '+filtered.length+' of '+cards.length+' videos'):
    ('Showing all '+cards.length+' videos');
  render();
}
prevBtn.addEventListener('click',function(){if(page>1){page--;render();}});
nextBtn.addEventListener('click',function(){page++;render();});
var btnGrid=document.getElementById('vidViewGrid'),
btnList=document.getElementById('vidViewList');
function setView(v){
  var list=v==='list';
  grid.classList.toggle('vid-list',list);
  if(btnGrid)btnGrid.setAttribute('aria-pressed',list?'false':'true');
  if(btnList)btnList.setAttribute('aria-pressed',list?'true':'false');
  page=1;render();
}
if(btnGrid)btnGrid.addEventListener('click',function(){setView('grid');});
if(btnList)btnList.addEventListener('click',function(){setView('list');});
input.addEventListener('input',run);
var clear=document.getElementById('vidClear');
if(clear)clear.addEventListener('click',function(e){
  e.preventDefault();input.value='';run();input.focus();});
var fitTimer=null;
function scheduleFit(){
  if(fitTimer)clearTimeout(fitTimer);
  fitTimer=setTimeout(render,200);
}
window.addEventListener('resize',scheduleFit);
window.addEventListener('load',scheduleFit);
setTimeout(scheduleFit,1200);
var fitMo=null;
if(window.MutationObserver){
  fitMo=new MutationObserver(scheduleFit);
  fitMo.observe(document.documentElement,
    {attributes:true,attributeFilter:['data-theme','data-width']});
}
var fitRo=null;
if(window.ResizeObserver){
  fitRo=new ResizeObserver(scheduleFit);
  ['left','right'].forEach(function(cls){
    var el=document.querySelector('.col-'+cls);
    if(el)fitRo.observe(el);
  });
}
document.addEventListener('load',scheduleFit,true);
if(window.__findspTeardowns)window.__findspTeardowns.push(function(){
  window.removeEventListener('resize',scheduleFit);
  window.removeEventListener('load',scheduleFit);
  if(fitTimer){clearTimeout(fitTimer);fitTimer=null;}
  if(fitMo)fitMo.disconnect();
  if(fitRo)fitRo.disconnect();
  document.removeEventListener('load',scheduleFit,true);
  stopPlaying();
});
run();
})();
