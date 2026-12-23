/* FIN-DSP House Collection: search + category/HP dropdowns + grid/list.
   Modules separated by category sections (Dec 22, 2026). */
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
function run(){
var q=norm(input.value).trim(),terms=q?q.split(/\s+/):[],shown=0;
cards.forEach(function(c){
var ok=terms.every(function(t){return c._hay.indexOf(t)>-1;});
if(cat&&cat.value&&c.getAttribute('data-cat')!==cat.value)ok=false;
if(hp&&hp.value&&c.getAttribute('data-hp')!==hp.value)ok=false;
c.style.display=ok?'':'none';if(ok)shown++;
});
sections.forEach(function(s){
var any=[].slice.call(s.querySelectorAll('.off-card')).some(function(c){return c.style.display!=='none';});
s.style.display=any?'':'none';
});
count.textContent=(q||(cat&&cat.value)||(hp&&hp.value))?('Showing '+shown+' of '+cards.length+' modules'):('Showing all '+cards.length+' modules');
none.hidden=shown!==0;
}
var btnGrid=document.getElementById('houseViewGrid'),btnList=document.getElementById('houseViewList');
function setView(v){
var list=v==='list';
grids.forEach(function(g){g.classList.toggle('off-list',list);});
if(btnGrid)btnGrid.setAttribute('aria-pressed',list?'false':'true');
if(btnList)btnList.setAttribute('aria-pressed',list?'true':'false');
}
if(btnGrid)btnGrid.addEventListener('click',function(){setView('grid');});
if(btnList)btnList.addEventListener('click',function(){setView('list');});
input.addEventListener('input',run);
if(cat)cat.addEventListener('change',run);
if(hp)hp.addEventListener('change',run);
document.getElementById('houseClear').addEventListener('click',function(e){
e.preventDefault();input.value='';if(cat)cat.value='';if(hp)hp.value='';run();input.focus();});
run();
})();
