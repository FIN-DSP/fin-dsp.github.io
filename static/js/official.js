/* FIN-DSP Official: module search + grid/list view (Dec 19, 2026).
   External file + pjax RERUN entry: inline page scripts do not
   re-run after a pjax swap, which left search dead in-site. */
(function(){
var input=document.getElementById('offSearch'),grid=document.getElementById('offGrid'),
count=document.getElementById('offCount'),none=document.getElementById('offNone');
if(!input||!grid||input.dataset.offBound)return;
input.dataset.offBound='1';
var cards=[].slice.call(grid.querySelectorAll('.off-card'));
/* Cap: the grid/list NEVER extends below the right column's bottom,
   no matter how many products (Dec 19, 2026). On the 3-column
   desktop layout (>1080px, where .col-right sits beside the centre)
   max-height = right-column bottom - grid top - module bottom
   reserve, and the grid/list scrolls internally. At <=1080px the
   right column stacks below the centre, so no cap applies. */
var right=document.querySelector('.col-right');
function cap(){
if(!right||window.innerWidth<=1080){grid.classList.remove('off-capped');grid.style.maxHeight='';return;}
var reserve=13; /* module-body bottom padding 12 + border 1 */
if(none&&!none.hidden)reserve+=none.offsetHeight+10;
var avail=Math.floor(right.getBoundingClientRect().bottom-grid.getBoundingClientRect().top-reserve);
grid.style.maxHeight=Math.max(avail,120)+'px';
grid.classList.add('off-capped');
grid.setAttribute('tabindex','0');
grid.setAttribute('aria-label','FIN-DSP Official modules — scroll for more');
}
function norm(s){return (s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ');}
cards.forEach(function(c){c._hay=norm(c.textContent+' '+(c.getAttribute('href')||''));});
function run(){
var q=norm(input.value).trim(),terms=q?q.split(/\s+/):[],shown=0;
cards.forEach(function(c){
var ok=terms.every(function(t){return c._hay.indexOf(t)>-1;});
c.style.display=ok?'':'none';if(ok)shown++;
});
count.textContent=q?('Showing '+shown+' of '+cards.length+' modules'):'Showing all '+cards.length+' modules';
none.hidden=shown!==0;
cap();
try{var u=new URL(window.location.href);if(q)u.searchParams.set('q',input.value.trim());else u.searchParams.delete('q');history.replaceState(null,'',u);}catch(e){}
}
var btnGrid=document.getElementById('offViewGrid'),btnList=document.getElementById('offViewList');
function setView(v,save){
var list=v==='list';
grid.classList.toggle('off-list',list);
if(btnGrid)btnGrid.setAttribute('aria-pressed',list?'false':'true');
if(btnList)btnList.setAttribute('aria-pressed',list?'true':'false');
if(save){try{localStorage.setItem('findsp-official-view',list?'list':'grid');}catch(e){}
try{var u=new URL(window.location.href);if(list)u.searchParams.set('view','list');else u.searchParams.delete('view');history.replaceState(null,'',u);}catch(e){}}
cap();
}
if(btnGrid)btnGrid.addEventListener('click',function(){setView('grid',true);});
if(btnList)btnList.addEventListener('click',function(){setView('list',true);});
try{var v0=new URLSearchParams(window.location.search).get('view');
if(!v0)v0=localStorage.getItem('findsp-official-view');
if(v0==='list')setView('list',false);}catch(e){}
input.addEventListener('input',run);
input.addEventListener('search',run);
document.getElementById('offClear').addEventListener('click',function(e){e.preventDefault();input.value='';run();input.focus();});
try{var q0=new URLSearchParams(window.location.search).get('q');if(q0){input.value=q0;run();}}catch(e){}
cap();
window.addEventListener('resize',cap);
window.addEventListener('load',cap);
if(window.ResizeObserver&&right)new ResizeObserver(cap).observe(right);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(cap);
})();
