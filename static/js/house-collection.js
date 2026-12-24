/* FIN-DSP House Collection: search + category/HP dropdowns + grid/list.
   Modules separated by category sections (Dec 22, 2026).
   STRICT COLUMN CAP (Resofactor, Dec 24, 2026): content items must
   NEVER go below the longest side column — left or right, whichever
   module column ends lower. The catalog therefore paginates: each
   page shows only as many whole cards as fit with the centre column
   bottom at or above the lowest beside side-column bottom (pager
   included in the measurement), Prev/Next steps through the rest.
   Page size is recomputed on resize, theme/width change, sidebar
   resize, image load, view change and filter change. Stacked
   (mobile) layout has no beside column, so a fixed page size caps
   the list there too. */
(function(){
var input=document.getElementById('houseSearch'),
cat=document.getElementById('houseCat'),hp=document.getElementById('houseHp'),
count=document.getElementById('houseCount'),none=document.getElementById('houseNone');
if(!input||input.dataset.houseBound)return;
input.dataset.houseBound='1';
var grids=[].slice.call(document.querySelectorAll('.house-grid'));
var sections=[].slice.call(document.querySelectorAll('.house-cat'));
var cards=[].slice.call(document.querySelectorAll('.house-grid .off-card'));
function norm(s){return (s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ');}
cards.forEach(function(c){c._hay=norm(c.textContent+' '+(c.getAttribute('href')||''));});

/* Pager, built once, sits after the last category section inside the
   module body so its height counts against the cap. */
var pager=document.createElement('div');
pager.className='house-pager';
pager.style.cssText='display:flex;gap:12px;align-items:center;justify-content:center;margin:14px 0 4px;flex-wrap:wrap;';
var prevBtn=document.createElement('button');
prevBtn.type='button';prevBtn.textContent='‹ Prev';
prevBtn.setAttribute('aria-label','Previous page of modules');
prevBtn.style.cssText='font-size:16px;min-height:44px;padding:0 18px;cursor:pointer;';
var pageEl=document.createElement('span');
pageEl.setAttribute('aria-live','polite');
pageEl.style.cssText='font-size:16px;';
var nextBtn=document.createElement('button');
nextBtn.type='button';nextBtn.textContent='Next ›';
nextBtn.setAttribute('aria-label','Next page of modules');
nextBtn.style.cssText='font-size:16px;min-height:44px;padding:0 18px;cursor:pointer;';
pager.appendChild(prevBtn);pager.appendChild(pageEl);pager.appendChild(nextBtn);
if(none&&none.parentNode)none.parentNode.insertBefore(pager,none);
else if(sections.length&&sections[sections.length-1].parentNode)
  sections[sections.length-1].parentNode.appendChild(pager);

var filtered=cards.slice();
var page=1,pageSize=12;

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
/* Show filtered[start..start+n) only; hide every other card and any
   category section left empty. */
function showSlice(start,n){
  var inPage={};
  filtered.slice(start,start+n).forEach(function(c){inPage[cards.indexOf(c)]=1;});
  cards.forEach(function(c,i){c.style.display=inPage[i]?'':'none';});
  sections.forEach(function(s){
    var any=[].slice.call(s.querySelectorAll('.off-card')).some(function(c){return c.style.display!=='none';});
    s.style.display=any?'':'none';
  });
}
/* Largest n (from this page's start) whose centre bottom stays at or
   above the lowest beside side-column bottom. Measured live, card by
   card, so category headings and list/grid heights count exactly.
   Never returns less than 1 when items exist. */
function fitSize(start){
  var stop=sideBottom();
  if(!stop)return 12; /* stacked layout: fixed cap */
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
  /* Page starts depend on the fitted size; walk from page 1 so a
     resize that shrinks pages can never strand the current page
     past the end or past the cap. Sizes can differ per page
     (category headings), so each page is fitted at its own start. */
  var start=0,size=0,p=1;
  while(true){
    size=fitSize(start);
    if(p>=page||start+size>=total)break;
    start+=size;p++;
  }
  page=p;pageSize=size||pageSize;
  var pages=p;
  var s2=start+size;
  while(s2<total){var sz=fitSize(s2);if(sz<=0)break;s2+=sz;pages++;}
  /* Re-show the current page (the page-count walk moved the slice). */
  showSlice(start,size);
  pageEl.textContent='Page '+page+' of '+pages+
    ' · modules '+(start+1)+'–'+(start+size)+' of '+total;
  prevBtn.disabled=page<=1;
  nextBtn.disabled=page>=pages;
  prevBtn.style.opacity=prevBtn.disabled?'.45':'';
  nextBtn.style.opacity=nextBtn.disabled?'.45':'';
}
function run(){
  var q=norm(input.value).trim(),terms=q?q.split(/\s+/):[];
  filtered=cards.filter(function(c){
    var ok=terms.every(function(t){return c._hay.indexOf(t)>-1;});
    if(cat&&cat.value&&c.getAttribute('data-cat')!==cat.value)ok=false;
    if(hp&&hp.value&&c.getAttribute('data-hp')!==hp.value)ok=false;
    return ok;
  });
  page=1;
  count.textContent=(q||(cat&&cat.value)||(hp&&hp.value))?
    ('Showing '+filtered.length+' of '+cards.length+' modules'):
    ('Showing all '+cards.length+' modules');
  render();
}
prevBtn.addEventListener('click',function(){if(page>1){page--;render();}});
nextBtn.addEventListener('click',function(){page++;render();});
var btnGrid=document.getElementById('houseViewGrid'),btnList=document.getElementById('houseViewList');
function setView(v){
  var list=v==='list';
  grids.forEach(function(g){g.classList.toggle('off-list',list);});
  if(btnGrid)btnGrid.setAttribute('aria-pressed',list?'false':'true');
  if(btnList)btnList.setAttribute('aria-pressed',list?'true':'false');
  page=1;render();
}
if(btnGrid)btnGrid.addEventListener('click',function(){setView('grid');});
if(btnList)btnList.addEventListener('click',function(){setView('list');});
input.addEventListener('input',run);
if(cat)cat.addEventListener('change',run);
if(hp)hp.addEventListener('change',run);
document.getElementById('houseClear').addEventListener('click',function(e){
  e.preventDefault();input.value='';if(cat)cat.value='';if(hp)hp.value='';run();input.focus();});
/* Refit when anything that changes column heights changes. */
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
document.addEventListener('error',scheduleFit,true);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(scheduleFit);
if(window.__findspTeardowns)window.__findspTeardowns.push(function(){
  window.removeEventListener('resize',scheduleFit);
  window.removeEventListener('load',scheduleFit);
  if(fitTimer){clearTimeout(fitTimer);fitTimer=null;}
  if(fitMo)fitMo.disconnect();
  if(fitRo)fitRo.disconnect();
  document.removeEventListener('load',scheduleFit,true);
  document.removeEventListener('error',scheduleFit,true);
});
run();
})();
