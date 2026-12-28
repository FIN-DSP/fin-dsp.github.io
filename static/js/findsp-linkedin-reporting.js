(function(){
var root=document.getElementById('findsp-linkedin-reporting');
if(!root) return;
var loaded={};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function awaiting(panel,title,msg){
panel.innerHTML='<div class="mlr-lazy"><b>'+esc(title)+'</b> &mdash; awaiting authorization.<br>'+esc(msg||'')+'</div>';
}
function stat(label,value,sub){
return '<div><div class="mlr-label">'+esc(label)+'</div><div class="mlr-value">'+esc(value)+'</div><div class="mlr-sub">'+esc(sub)+'</div></div>';
}
function renderRows(panel,title,rows){
if(!rows||!rows.length){awaiting(panel,title,'No data yet.');return;}
var keys=Object.keys(rows[0]);
var html='<div class="mlr-card"><h3>'+esc(title)+'</h3><table class="mlr-rows"><thead><tr>';
keys.forEach(function(k){html+='<th>'+esc(k)+'</th>';});
html+='</tr></thead><tbody>';
rows.forEach(function(r){html+='<tr>';keys.forEach(function(k){html+='<td>'+esc(r[k])+'</td>';});html+='</tr>';});
panel.innerHTML=html+'</tbody></table></div>';
}
function num(n){return Number(n||0).toLocaleString('en-US');}

var chartSeq=0,chartData={};
function chartSVG(labels,series,mode,logScale){
var W=720,H=230,padL=44,padR=24,padT=22,padB=36,cw=W-padL-padR,ch=H-padT-padB;
var svg='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+mode+' chart">';
for(var g=0;g<=4;g++){var gy=padT+ch*g/4;svg+='<line x1="'+padL+'" y1="'+gy+'" x2="'+(W-padR)+'" y2="'+gy+'" stroke="var(--border-soft)"/>';}
function frac(v,max){return logScale?(Math.log10(Math.max(v,1))-1)/(Math.log10(max)-1||1):(v||0)/max;}
if(mode==='bars'){
var sr=series[0],max=Math.max.apply(null,sr.values.concat([1])),step=cw/labels.length,bw=Math.min(54,step*0.6);
sr.values.forEach(function(v,i){var bh=ch*frac(v,max),x=padL+step*i+(step-bw)/2,y=padT+ch-bh;
svg+='<rect x="'+x+'" y="'+y+'" width="'+bw+'" height="'+bh+'" rx="4" fill="'+sr.color+'"><title>'+esc(labels[i])+' · '+num(v)+'</title></rect><text x="'+(x+bw/2)+'" y="'+(y-6)+'" text-anchor="middle" font-size="12" font-weight="700" fill="var(--heading)">'+num(v)+'</text>';});
}else{
series.forEach(function(sr){
var max=Math.max.apply(null,sr.values.concat([1])),pts=[];
sr.values.forEach(function(v,i){var x=labels.length>1?padL+cw*i/(labels.length-1):padL+cw/2;var y=padT+ch-ch*frac(v,max);pts.push(x+','+y);});
svg+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="'+sr.color+'" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>';
pts.forEach(function(pt,i){var a=pt.split(',');svg+='<circle cx="'+a[0]+'" cy="'+a[1]+'" r="5" fill="var(--surface)" stroke="'+sr.color+'" stroke-width="4"><title>'+esc(labels[i])+' · '+num(sr.values[i])+'</title></circle><text x="'+a[0]+'" y="'+(Number(a[1])-11)+'" text-anchor="middle" font-size="12" font-weight="700" fill="var(--heading)">'+num(sr.values[i])+'</text>';});
});
}
labels.forEach(function(l,i){var x=mode==='bars'?padL+cw*(i+0.5)/labels.length:(labels.length>1?padL+cw*i/(labels.length-1):padL+cw/2);svg+='<text x="'+x+'" y="'+(H-12)+'" text-anchor="middle" font-size="11.5" fill="var(--muted)">'+esc(l)+'</text>';});
return svg+'</svg>';
}
function chart(title,labels,series,opts){
opts=opts||{};var mode=opts.mode||'lines';
var id='mlr-chart-'+(++chartSeq);chartData[id]={labels:labels,series:series,logScale:!!opts.logScale};
var legend=series.map(function(sr){return '<span><i class="mlr-swatch" style="background:'+sr.color+'"></i>'+esc(sr.name)+'</span>';}).join('');
var toggle=opts.toggle?'<div class="mlr-mode" role="group" aria-label="Chart display"><button type="button" data-mode="bars" aria-pressed="'+(mode==='bars')+'">Bars</button><button type="button" data-mode="lines" aria-pressed="'+(mode==='lines')+'">Lines</button></div>':'';
return '<div class="mlr-card mlr-chart" id="'+id+'"><div class="mlr-chart-head"><h3>'+esc(title)+'</h3>'+toggle+'</div><div class="mlr-chart-body">'+chartSVG(labels,series,mode,opts.logScale)+'</div><div class="mlr-legend">'+legend+'</div></div>';
}
root.addEventListener('click',function(e){
var btn=e.target.closest?e.target.closest('.mlr-mode button'):null;if(!btn)return;
var card=btn.closest('.mlr-chart'),d=chartData[card.id];if(!d)return;
card.querySelectorAll('.mlr-mode button').forEach(function(b){b.setAttribute('aria-pressed',b===btn?'true':'false');});
card.querySelector('.mlr-chart-body').innerHTML=chartSVG(d.labels,d.series,btn.getAttribute('data-mode'),d.logScale);
});
if(window.__mlrOverview){
document.getElementById('mlr-overview-chart').innerHTML=chart('Reach & engagement — lifetime totals, LinkedIn API',window.__mlrOverview.labels,[{name:'Count (log scale) — separate lifetime totals, not a time series',color:'var(--link)',values:window.__mlrOverview.values}],{mode:'bars',logScale:true,toggle:true});
}
function postsChart(posts){
if(!posts||!posts.length) return '';
var chrono=posts.slice().reverse();
return '<div style="margin-bottom:14px">'+chart('Recent posts over time — impressions & engagement',
chrono.map(function(p){return String(p.date).slice(5);}),
[{name:'Impressions per post',color:'var(--link)',values:chrono.map(function(p){return p.impressions||0;})},
{name:'Engagement % (own scale, lines view)',color:'var(--blue-mid)',values:chrono.map(function(p){return p.engagement_pct||0;})}],
{mode:'lines',toggle:true})+'</div>';
}
function renderPosts(panel,d){
var L=d.lifetime||{};
var html='<div class="mlr-grid" style="margin-bottom:14px"><div class="mlr-card"><h3>Lifetime <span>&mdash; '+(d.total_posts||0)+' posts</span></h3><div class="mlr-stats">'+
stat('Impressions',num(L.impressions),num(L.unique_impressions)+' unique')+
stat('Clicks',num(L.clicks),'Engagement '+(L.engagement_pct||0)+'%')+
stat('Reactions',num(L.reactions),'Lifetime')+
stat('Shares',num(L.shares),'Lifetime')+
stat('Comments',num(L.comments),'Lifetime')+
stat('Mentions',num(L.comment_mentions)+' · '+num(L.share_mentions),'In comments · In shares')+
'</div></div><div class="mlr-card"><h3>Recent posts</h3><p class="mlr-note">Latest '+(d.posts||[]).length+' posts with per-post impressions, clicks and engagement. Updated '+esc(d.updated)+'.</p></div></div>';
html+=postsChart(d.posts||[]);html+='<div class="mlr-card"><table class="mlr-rows"><thead><tr><th>Date</th><th>Post</th><th>Impr.</th><th>Unique</th><th>Clicks</th><th>React.</th><th>Comments</th><th>Shares</th><th>Engage</th></tr></thead><tbody>';
(d.posts||[]).forEach(function(p){
html+='<tr><td class="mlr-num">'+esc(p.date)+'</td><td><a href="'+esc(p.url)+'" target="_blank" rel="noopener">'+esc(p.title)+'</a></td><td>'+num(p.impressions)+'</td><td>'+num(p.unique_impressions)+'</td><td>'+num(p.clicks)+'</td><td>'+num(p.reactions)+'</td><td>'+num(p.comments)+'</td><td>'+num(p.shares)+'</td><td>'+esc(p.engagement_pct)+'%</td></tr>';
});
panel.innerHTML=html+'</tbody></table></div>';
}
function renderFollowers(panel,d){
var hist=(d.history||[]).filter(function(h){return h&&h.date&&h.followers!=null;});
var growth=hist.length>=2?chart('Followers over time',hist.map(function(h){return String(h.date).slice(5);}),
[{name:'Followers',color:'var(--link)',values:hist.map(function(h){return h.followers||0;})}],
{mode:'lines',toggle:true}):'';
panel.innerHTML='<div class="mlr-grid"><div class="mlr-card"><h3>Followers</h3><div class="mlr-stats">'+
stat('Total followers',num(d.followers_total),'Updated '+d.updated)+
stat('Organic',num(d.organic),'Paid '+num(d.paid))+
stat('Page views',num(d.page_views),'Lifetime')+
stat('Desktop · Mobile',num(d.page_views_desktop)+' · '+num(d.page_views_mobile),'Page views split')+
'</div></div>'+growth+
chart('Page views & follower split — lifetime totals',['Mobile views','Desktop views','Organic','Paid'],[{name:'Count — separate totals, not a time series',color:'var(--link)',values:[d.page_views_mobile||0,d.page_views_desktop||0,d.organic||0,d.paid||0]}],{mode:'bars'})+
'</div>'+(d.page_views_by_section?'<div style="margin-top:14px">'+hbars('Page views by section',d.page_views_by_section.map(function(x){return {name:x.name+' ('+num(x.desktop)+' desktop · '+num(x.mobile)+' mobile)',views:x.views};}),'name','views')+'</div>':'')+
'<p class="mlr-note">Real API split, updated '+esc(d.updated)+'. Follower growth line uses dated daily API snapshots and builds from here.</p>';
}
function renderDemographics(panel,d){
var html='<p class="mlr-note" style="margin:0 0 12px"><b>'+num(d.followers_total)+' followers</b> total. Every group the LinkedIn API returns is listed, with organic / paid split.</p><div class="mlr-grid">';
Object.keys(d.breakdowns||{}).forEach(function(cat){
var rows=d.breakdowns[cat]||[]; var max=rows.length?rows[0].followers:1;
html+='<div class="mlr-card"><h3>'+esc(cat)+' <span>— followers by group</span></h3>';
rows.forEach(function(r){
var pct=Math.max(2,Math.round(100*(r.followers||0)/max));
html+='<div class="mlr-hbar"><span class="mlr-hname">'+esc(r.name)+'</span><span class="mlr-hcount">'+num(r.followers)+' <span style="font-weight:400;color:var(--muted)">('+num(r.organic)+' org · '+num(r.paid)+' paid)</span></span><span class="mlr-htrack"><span class="mlr-hfill" style="display:block;width:'+pct+'%"></span></span></div>';
});
html+='</div>';
});
Object.keys(d.visitor_breakdowns||{}).forEach(function(cat){
var rows=d.visitor_breakdowns[cat]||[]; if(!rows.length) return;
var max=rows[0].views||1;
html+='<div class="mlr-card"><h3>'+esc(cat)+' <span>— page views</span></h3>';
rows.forEach(function(r){
var pct=Math.max(2,Math.round(100*(r.views||0)/max));
html+='<div class="mlr-hbar"><span class="mlr-hname">'+esc(r.name)+'</span><span class="mlr-hcount">'+num(r.views)+' <span style="font-weight:400;color:var(--muted)">('+num(r.desktop)+' desktop · '+num(r.mobile)+' mobile)</span></span><span class="mlr-htrack"><span class="mlr-hfill" style="display:block;width:'+pct+'%"></span></span></div>';
});
html+='</div>';
});
panel.innerHTML=html+'</div><p class="mlr-note">Follower and page-visitor breakdowns from LinkedIn, updated '+esc(d.updated)+'. Counts are followers in each group; groups overlap, so they do not sum to the follower total.</p>';
}
function hbars(title,rows,nameKey,valKey){
if(!rows||!rows.length) return '';
var max=Math.max.apply(null,rows.map(function(r){return r[valKey]||0;}).concat([1]));
var html='<div class="mlr-card"><h3>'+esc(title)+'</h3>';
rows.forEach(function(r){
var pct=Math.max(2,Math.round(100*(r[valKey]||0)/max));
html+='<div class="mlr-hbar"><span class="mlr-hname">'+esc(r[nameKey])+'</span><span class="mlr-hcount">'+num(r[valKey])+'</span><span class="mlr-htrack"><span class="mlr-hfill" style="display:block;width:'+pct+'%"></span></span></div>';
});
return html+'</div>';
}
function renderSite(panel,d){
if(d.status!=='ok'){
panel.innerHTML='<div class="mlr-card mlr-site"><h3>Site performance <span>Google Analytics 4</span></h3><p class="mlr-note" style="margin-top:0">Site analytics switched on '+(esc(d.since||'2026-12-19'))+' and is now collecting. Visitor, session, pageview, source and device numbers appear here from the daily Google Analytics pull &mdash; real GA data only, no placeholder figures. See the <a href="/privacy/">privacy policy</a> for what is collected and how to opt out.</p></div>';
return;
}
var t=d.totals||{},daily=d.daily||[];
var html='<div class="mlr-card mlr-site" style="margin-bottom:14px"><h3>Site performance <span>Google Analytics 4 &mdash; '+esc(d.range||'')+'</span></h3><div class="mlr-site-stats">'+
stat('Visitors',num(t.visitors),'Active users')+
stat('Sessions',num(t.sessions),'Visits')+
stat('Pageviews',num(t.pageviews),'Pages viewed')+
stat('Updated',d.updated,'Daily GA pull')+
'</div></div>';
var dev=hbars('Devices — visitors',d.devices,'device','activeUsers');
if(dev){html+='<div style="margin-bottom:14px">'+dev+'</div>';}
var rt=d.realtime||[];
if(rt.length){
html+='<div style="margin-bottom:14px">'+chart('Active now — last 30 minutes',
rt.map(function(x){return '-'+x.minutesAgo+'m';}),
[{name:'Active users',color:'var(--link)',values:rt.map(function(x){return x.activeUsers||0;})},
{name:'Pageviews',color:'var(--heading)',values:rt.map(function(x){return x.screenPageViews||0;})}],
{mode:'bars',toggle:true})+'</div>';
}
if(daily.length){
html+='<div style="margin-bottom:14px">'+chart('Site traffic over time — visitors, sessions, pageviews',
daily.map(function(x){return String(x.date).slice(5);}),
[{name:'Visitors',color:'var(--link)',values:daily.map(function(x){return x.activeUsers||0;})},
{name:'Sessions',color:'var(--blue-mid)',values:daily.map(function(x){return x.sessions||0;})},
{name:'Pageviews',color:'var(--heading)',values:daily.map(function(x){return x.screenPageViews||0;})}],
{mode:'lines',toggle:true})+'</div>';
}
var sm=d.summary||{};
if(Object.keys(sm).length){
function pct(v){return (Math.round((v||0)*1000)/10)+'%';}
function dur(v){v=Math.round(v||0);return Math.floor(v/60)+'m '+(v%60)+'s';}
html+='<div class="mlr-card mlr-site" style="margin-bottom:14px"><h3>All site metrics <span>Google Analytics 4 &mdash; '+esc(d.range||'')+'</span></h3><div class="mlr-site-stats">'+
stat('Total users',num(sm.totalUsers),'All users')+
stat('New users',num(sm.newUsers),'First visit')+
stat('Active users',num(sm.activeUsers),'Engaged or returning')+
stat('Engaged sessions',num(sm.engagedSessions),'10s+, conversion, or 2+ views')+
stat('Engagement rate',pct(sm.engagementRate),'Engaged / all sessions')+
stat('Avg session',dur(sm.averageSessionDuration),'Average duration')+
stat('Bounce rate',pct(sm.bounceRate),'Not engaged')+
stat('Events',num(sm.eventCount),'All events')+
stat('Key events',num(sm.keyEvents),'Conversions')+
stat('Pages / session',(Math.round((sm.screenPageViewsPerSession||0)*100)/100),'Pageviews per session')+
stat('Sessions / user',(Math.round((sm.sessionsPerUser||0)*100)/100),'Sessions per active user')+
'</div></div>';
}
html+='<div class="mlr-grid">'+hbars('Sources — sessions',d.sources,'source','sessions')+
hbars('Top pages — pageviews',d.top_pages,'page','screenPageViews')+
hbars('Channels — sessions',d.channels,'channel','sessions')+
hbars('Landing pages — sessions',d.landing_pages,'page','sessions')+
hbars('Countries — sessions',d.countries,'country','sessions')+
hbars('Cities — sessions',d.cities,'city','sessions')+
hbars('Browsers — sessions',d.browsers,'browser','sessions')+
hbars('Operating systems — sessions',d.systems,'system','sessions')+
hbars('Events — count',d.events,'event','eventCount')+'</div>';
if(!daily.length&&!rt.length){html+='<p class="mlr-note">Analytics switched on 2026-12-19; Google is still processing the first data. Charts populate from the daily pull as figures land.</p>';}
html+='<p class="mlr-note">Google Analytics 4, updated '+esc(d.updated)+'. Real GA data only. See the <a href="/privacy/">privacy policy</a> for what is collected and how to opt out.</p>';
panel.innerHTML=html;
}
function load(tab){
var name=tab.getAttribute('data-p'),src=tab.getAttribute('data-src');
if(!src||loaded[name]) return;
loaded[name]=true;
var panel=document.getElementById('mlr-p-'+name);
panel.innerHTML='<div class="mlr-lazy">Loading&hellip;</div>';
fetch(src,{headers:{'Accept':'application/json'}}).then(function(r){
if(!r.ok) throw new Error(r.status);
return r.json();
}).then(function(d){
if(d.status==='awaiting_authorization'){awaiting(panel,tab.textContent.replace('loads on open','').trim(),d.message);return;}
if(name==='posts'){renderPosts(panel,d);return;}
if(name==='followers'){renderFollowers(panel,d);return;}
if(name==='demographics'){renderDemographics(panel,d);return;}
if(name==='site'){renderSite(panel,d);return;}
renderRows(panel,name,d.rows||[]);
}).catch(function(){
loaded[name]=false;
panel.innerHTML='<div class="mlr-lazy"><b>Couldn&rsquo;t load.</b><br>Try opening this view again.</div>';
});
}
root.querySelectorAll('.mlr-tab').forEach(function(tab){
tab.addEventListener('click',function(){
root.querySelectorAll('.mlr-tab').forEach(function(x){x.setAttribute('aria-selected','false');});
tab.setAttribute('aria-selected','true');
root.querySelectorAll('.mlr-panel').forEach(function(p){p.classList.remove('on');});
document.getElementById('mlr-p-'+tab.getAttribute('data-p')).classList.add('on');
var lz=tab.querySelector('.mlr-lz'); if(lz) lz.remove();
load(tab);
});
});
})();
