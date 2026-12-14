/* FIN-DSP Messages — LinkedIn-style two-pane message wall.
 * End-to-end encrypted: bodies, subjects, attachment names and file
 * contents are encrypted in the browser. Server holds ciphertext only.
 * FIN-DSP via CTP Energy Software Group. */
(function(){"use strict";
var CFG=window.FIN_DSP_COMMUNITY_CONFIG||{}, AUTH=window.FIN_DSP_AUTH, CRYPTO=window.FIN_DSP_CRYPTO;
var API=CFG.msgWorker||"https://findsp-msg.ctpenergy.workers.dev";
var mount=document.getElementById("findspMsg"); if(!mount||!AUTH||!CRYPTO)return;
var MAX_FILE=10*1024*1024, CHUNK=262144;
var state={open:false,unread:0,tab:"all",threads:[],hasMore:false,nextBefore:null,
  threadId:null,threadWho:"",participants:[],messages:[],msgHasMore:false,msgBefore:null,
  pending:[],drafts:{},search:"",archived:false,muted:false,subject:"",typing:[],online:false};
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n;}
function api(path,opts){opts=opts||{};opts.headers=Object.assign({"Content-Type":"application/json",Authorization:"Bearer "+AUTH.getToken()},opts.headers||{});
  return fetch(API+path,opts).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.message||"Something went wrong.");return j;});});}
async function enroll(){var d=await CRYPTO.getDevice();
  await api("/keys/enroll",{method:"POST",body:JSON.stringify({device_id:d.deviceId,public_key:d.publicKeyB64,label:navigator.platform||"This device"})});
  return d;}
function rel(ts){var s=(Date.now()-ts)/1000;if(s<60)return"now";if(s<3600)return Math.floor(s/60)+"m";
  if(s<86400)return Math.floor(s/3600)+"h";if(s<604800)return Math.floor(s/86400)+"d";
  return new Date(ts).toLocaleDateString(undefined,{month:"short",day:"numeric"});}
function dayLabel(ts){var d=new Date(ts),t=new Date(),y=new Date(Date.now()-86400000);
  if(d.toDateString()===t.toDateString())return"Today";
  if(d.toDateString()===y.toDateString())return"Yesterday";
  return d.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"});}
function fmtSize(n){if(n<1024)return n+" B";if(n<1048576)return (n/1024).toFixed(1)+" KB";
  return (n/1048576).toFixed(1)+" MB";}
function b64chunk(buf){var b=new Uint8Array(buf),s="",i;for(i=0;i<b.length;i+=32768)
  s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));return btoa(s);}
function unb64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}

var css=document.createElement("style");css.textContent=
"#findspMsg .msg-panel{width:min(780px,96vw);height:min(660px,84vh);display:flex;flex-direction:column;background:var(--surface);color:var(--text);text-shadow:none}"+
"#findspMsg .msg-panel input::placeholder,#findspMsg .msg-panel textarea::placeholder{color:var(--muted);opacity:1}"+
"#findspMsg .msg-del{background:none;border:0;color:var(--muted);font:inherit;font-size:11px;cursor:pointer;padding:2px 4px;text-decoration:underline}"+
"#findspMsg .msg-typing{font-size:12px;color:var(--muted);padding:4px 14px;font-style:italic}"+
"#findspMsg .msg-head{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--border-soft)}"+
"#findspMsg .msg-head .sp{flex:1}"+
"#findspMsg .msg-x{background:none;border:0;color:var(--muted);font-size:18px;cursor:pointer;line-height:1}"+
"#findspMsg .msg-body{flex:1;display:flex;min-height:0}"+
"#findspMsg .msg-list{width:300px;flex:none;border-right:1px solid var(--border-soft);display:flex;flex-direction:column;min-height:0}"+
"#findspMsg .msg-tabs{display:flex;gap:4px;padding:8px 10px 0;flex-wrap:wrap}"+
"#findspMsg .msg-tab{background:none;border:1px solid var(--border-soft);border-radius:999px;color:var(--text-2);padding:3px 10px;font:inherit;font-size:12px;cursor:pointer}"+
"#findspMsg .msg-tab.on{background:var(--btn-bg);color:var(--btn-text);font-weight:700}"+
"#findspMsg .msg-search{margin:8px 10px;padding:7px 10px;font:inherit;font-size:13px;background:var(--input-bg);color:var(--text);border:1px solid var(--border-soft);border-radius:4px}"+
"#findspMsg .msg-rows{flex:1;overflow-y:auto;min-height:0}"+
"#findspMsg .msg-row{display:flex;gap:10px;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--border-faint);padding:10px 12px;color:var(--text);cursor:pointer;font:inherit;box-sizing:border-box}"+
"#findspMsg .msg-row:hover,#findspMsg .msg-row.on{background:var(--input-bg)}"+
"#findspMsg .msg-av{width:40px;height:40px;border-radius:50%;flex:none;object-fit:cover;border:1px solid var(--border-soft)}"+
"#findspMsg .msg-row-main{flex:1;min-width:0}"+
"#findspMsg .msg-row-top{display:flex;justify-content:space-between;gap:8px}"+
"#findspMsg .msg-who{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
"#findspMsg .msg-time{font-size:11px;color:var(--muted);flex:none}"+
"#findspMsg .msg-prev{font-size:12.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}"+
"#findspMsg .msg-row.unread .msg-who,#findspMsg .msg-row.unread .msg-prev{font-weight:700;color:var(--text)}"+
"#findspMsg .msg-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#d92d20;margin-right:5px}"+
"#findspMsg .msg-note{font-size:12px;color:var(--muted);padding:10px 14px;margin:0;line-height:1.5}"+
"#findspMsg .msg-conv{flex:1;display:flex;flex-direction:column;min-width:0;min-height:0}"+
"#findspMsg .msg-conv-head{display:flex;align-items:center;gap:10px;padding:8px 14px;border-bottom:1px solid var(--border-soft)}"+
"#findspMsg .msg-conv-head .msg-av{width:34px;height:34px}"+
"#findspMsg .msg-conv-title{font-weight:700;font-size:14px;overflow-wrap:anywhere}"+
"#findspMsg .msg-conv-sub{font-size:11.5px;color:var(--muted)}"+
"#findspMsg .msg-menu{position:relative}"+
"#findspMsg .msg-menu-box{position:absolute;right:0;top:calc(100% + 4px);z-index:5;background:var(--surface);border:1px solid var(--border-soft);box-shadow:0 8px 30px rgba(0,0,0,.45);min-width:170px;padding:4px 0}"+
"#findspMsg .msg-menu-box button{display:block;width:100%;text-align:left;background:none;border:0;color:var(--text);font:inherit;font-size:13px;padding:8px 14px;cursor:pointer}"+
"#findspMsg .msg-menu-box button:hover{background:var(--input-bg)}"+
"#findspMsg .msg-history{flex:1;overflow-y:auto;padding:12px 14px;min-height:0}"+
"#findspMsg .msg-day{text-align:center;font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:1px;margin:14px 0 8px}"+
"#findspMsg .msg-line{display:flex;gap:8px;margin:0 0 10px;align-items:flex-end}"+
"#findspMsg .msg-line.me{flex-direction:row-reverse}"+
"#findspMsg .msg-line .msg-av{width:28px;height:28px}"+
"#findspMsg .msg-bubble{max-width:78%;background:var(--surface);color:var(--text);border:1px solid var(--border-faint);border-radius:12px;padding:8px 12px;overflow-wrap:anywhere}"+
"#findspMsg .msg-line.me .msg-bubble{background:var(--btn-bg);color:var(--btn-text)}"+
"#findspMsg .msg-meta{font-size:11px;color:var(--muted);margin-bottom:3px}"+
"#findspMsg .msg-line.me .msg-meta{color:inherit;opacity:.75}"+
"#findspMsg .msg-text{font-size:13.5px;line-height:1.5;white-space:pre-wrap}"+
"#findspMsg .msg-subj{font-weight:700;font-size:13.5px;margin-bottom:4px}"+
"#findspMsg .msg-att{display:flex;align-items:center;gap:8px;margin-top:8px;border:1px solid var(--border-soft);border-radius:8px;padding:7px 10px;font-size:12.5px;background:var(--surface);color:var(--text)}"+
"#findspMsg .msg-att button{background:none;border:0;color:var(--link);font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;padding:0}"+
"#findspMsg .msg-att img{max-width:100%;max-height:240px;display:block;border-radius:8px;margin-top:8px}"+
"#findspMsg .msg-composer{border-top:1px solid var(--border-soft);padding:10px 14px}"+
"#findspMsg .msg-pending{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}"+
"#findspMsg .msg-chip{display:inline-flex;gap:6px;align-items:center;border:1px solid var(--border-soft);border-radius:999px;padding:3px 10px;font-size:12px}"+
"#findspMsg .msg-chip button{background:none;border:0;color:var(--muted);cursor:pointer;font:inherit;padding:0}"+
"#findspMsg .msg-input-row{display:flex;gap:8px;align-items:flex-end}"+
"#findspMsg .msg-ta{flex:1;font:inherit;font-size:13.5px;min-height:38px;max-height:110px;resize:vertical;background:var(--input-bg);color:var(--text);border:1px solid var(--border-soft);border-radius:8px;padding:8px 10px;box-sizing:border-box}"+
"#findspMsg .msg-attach-btn{background:none;border:1px solid var(--border-soft);border-radius:50%;width:38px;height:38px;flex:none;cursor:pointer;font-size:16px;color:var(--text)}"+
"#findspMsg .msg-send{background:var(--btn-bg);color:var(--btn-text);border:1px solid var(--border-soft);border-radius:999px;padding:9px 18px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;flex:none}"+
"#findspMsg .msg-send:disabled{opacity:.5;cursor:default}"+
"#findspMsg .msg-empty{flex:1;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;color:var(--muted);font-size:13.5px;line-height:1.6}"+
"#findspMsg .msg-back{display:none;background:none;border:0;color:var(--link);font:inherit;font-size:13px;font-weight:700;cursor:pointer;padding:0}"+
"#findspMsg .msg-loadmore{display:block;margin:10px auto;background:none;border:1px solid var(--border-soft);border-radius:999px;color:var(--text-2);font:inherit;font-size:12px;padding:5px 14px;cursor:pointer}"+
"#findspMsg .msg-compose{padding:14px;overflow-y:auto}"+
"#findspMsg .msg-field{width:100%;font:inherit;font-size:13.5px;margin-bottom:8px;padding:8px 10px;box-sizing:border-box;background:var(--input-bg);color:var(--text);border:1px solid var(--border-soft);border-radius:6px}"+
"#findspMsg .msg-people{border:1px solid var(--border-soft);margin:-4px 0 8px}"+
"#findspMsg .msg-people button{display:flex;gap:8px;align-items:center;width:100%;background:none;border:0;color:var(--text);font:inherit;font-size:13px;padding:7px 10px;cursor:pointer;text-align:left}"+
"#findspMsg .msg-people button:hover{background:var(--input-bg)}"+
"#findspMsg .msg-people .msg-av{width:24px;height:24px}"+
"#findspMsg .msg-panel{position:fixed;right:16px;bottom:66px;top:auto;z-index:90;width:min(780px,calc(100vw - 32px));height:min(660px,calc(100vh - 96px));box-shadow:0 12px 40px rgba(0,0,0,.5)}"+
"#findspImDock{position:fixed;right:16px;bottom:16px;z-index:91;display:inline-flex;align-items:center;gap:8px;background:var(--btn-bg);color:var(--btn-text);border:1px solid var(--border-soft);border-radius:999px;padding:11px 18px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;box-shadow:0 8px 30px rgba(0,0,0,.45)}"+
"#findspImDock:hover{filter:brightness(1.08)}"+
"#findspImDock .bell-badge{position:static}"+
"#findspImDock[hidden]{display:none}"+
"@media (max-width:640px){#findspMsg .msg-panel{right:8px;bottom:62px;width:calc(100vw - 16px);height:min(660px,calc(100vh - 82px))}#findspImDock{right:8px;bottom:8px;padding:10px 14px}#findspMsg .msg-head{flex-wrap:wrap}#findspMsg .msg-list{width:100%;border-right:0}"+
"#findspMsg .msg-conv{display:none}#findspMsg .msg-panel.show-conv .msg-list{display:none}"+
"#findspMsg .msg-panel.show-conv .msg-conv{display:flex}#findspMsg .msg-back{display:inline}}";
document.head.appendChild(css);

/* Bottom-right IM dock (Facebook/LinkedIn style): always there
   while signed in, unread badge on it, opens the same encrypted
   message wall as the masthead envelope and the wall Inbox
   module. The panel itself docks bottom-right above it. */
var dock=document.getElementById("findspImDock");
if(!dock){dock=el("button");dock.id="findspImDock";dock.type="button";
  dock.title="Messages — end-to-end encrypted";
  dock.setAttribute("aria-label","Messages");
  dock.onclick=function(){state.open=!state.open;render();};
  document.body.appendChild(dock);}
function renderDock(){
  dock.hidden=!AUTH.signedIn();
  dock.textContent="";
  dock.appendChild(document.createTextNode("💬 Messaging"));
  if(state.unread)dock.appendChild(el("span","bell-badge",state.unread>99?"99+":String(state.unread)));
  dock.setAttribute("aria-expanded",state.open?"true":"false");}
function renderBtn(){var panel=mount.querySelector(".msg-panel");
  mount.innerHTML="";renderDock();if(!AUTH.signedIn())return;
  var b=el("button","bell-btn","✉");b.title="Messages";b.setAttribute("aria-label","Messages");
  if(state.unread){var bd=el("span","bell-badge",state.unread>99?"99+":String(state.unread));b.appendChild(bd);}
  b.onclick=function(){state.open=!state.open;render();};
  mount.appendChild(b);if(state.open&&panel)mount.appendChild(panel);}
function render(){var panel=mount.querySelector(".msg-panel");if(panel)panel.remove();
  renderBtn();if(state.open)buildPanel();}
async function poll(){if(!AUTH.signedIn()||document.hidden)return;
  try{var u=await api("/unread");state.unread=u.total;renderBtn();}catch(e){}}

function buildPanel(){
  var p=el("div","bell-panel msg-panel"+(state.threadId||state.composing?" show-conv":""));
  var head=el("div","msg-head");
  head.appendChild(el("span","bell-title","Messaging 🔒"));
  head.appendChild(el("span","sp"));
  var mark=el("button","bell-markall","Mark all read");
  mark.onclick=function(){api("/read",{method:"POST",body:JSON.stringify({all:true})}).then(function(){poll();loadInbox(true);});};
  var nb=el("button","msg-send","New message");nb.onclick=function(){state.composing=true;state.threadId=null;state.pending=[];render();};
  var x=el("button","msg-x","×");x.onclick=function(){state.open=false;render();};
  head.appendChild(mark);head.appendChild(nb);head.appendChild(x);p.appendChild(head);
  var body=el("div","msg-body");p.appendChild(body);
  body.appendChild(listPane());
  body.appendChild(state.composing?composePane():convPane());
  mount.appendChild(p);
  loadInbox(true);
  if(state.threadId&&!state.composing)loadThread(state.threadId,false);
}
function listPane(){
  var pane=el("div","msg-list");
  var tabs=el("div","msg-tabs");
  [["all","All"],["message","Messages"],["mail","Mail"],["archived","Archived"]].forEach(function(t){
    var b=el("button","msg-tab"+(state.tab===t[0]?" on":""),t[1]);
    b.onclick=function(){state.tab=t[0];render();};tabs.appendChild(b);});
  pane.appendChild(tabs);
  var search=el("input","msg-search");search.placeholder="Search conversations";
  search.value=state.search;
  search.oninput=function(){state.search=search.value;drawRows();};
  pane.appendChild(search);
  var rows=el("div","msg-rows");rows.id="msgRows";pane.appendChild(rows);
  pane.appendChild(el("p","msg-note","🔒 End-to-end encrypted — bodies, subjects and attachments. Only you and the people in the thread can read them. The server sees who and when, never what."));
  drawRowsInto(rows);
  return pane;
}
function drawRows(){var r=document.getElementById("msgRows");if(r)drawRowsInto(r);}
function drawRowsInto(rows){
  rows.innerHTML="";
  var q=state.search.trim().toLowerCase(),shown=0;
  state.threads.forEach(function(t){
    var who=t.others.map(function(o){return"@"+o.login;}).join(", ");
    var hay=(who+" "+(t.preview||"")).toLowerCase();
    if(q&&hay.indexOf(q)<0)return;shown++;
    var row=el("button","msg-row"+(t.unread?" unread":"")+(t.id===state.threadId?" on":""));
    var av=el("img","msg-av");av.alt="";av.src=(t.others[0]&&t.others[0].avatar_url)||"";
    row.appendChild(av);
    var main=el("div","msg-row-main");
    var top=el("div","msg-row-top");
    var whoEl=el("span","msg-who");
    if(t.unread)whoEl.appendChild(el("span","msg-dot"));
    whoEl.appendChild(document.createTextNode(who+(t.kind==="mail"?" ✉":"")));
    top.appendChild(whoEl);top.appendChild(el("span","msg-time",rel(t.last_message_at)));
    main.appendChild(top);
    main.appendChild(el("div","msg-prev",t.preview||"🔒 Encrypted message"));
    row.appendChild(main);
    row.onclick=function(){state.composing=false;openThread(t.id,who);};
    rows.appendChild(row);
  });
  if(!shown)rows.appendChild(el("p","msg-note",state.threads.length?"No conversations match.":"No messages yet. Start one with New message."));
  if(state.hasMore&&!q){var more=el("button","msg-loadmore","Load older conversations");
    more.onclick=function(){loadInbox(false);};rows.appendChild(more);}
}
async function loadInbox(reset){
  try{await enroll();
    var kind=state.tab==="archived"?"all":state.tab;
    var url="/inbox?kind="+kind+(state.tab==="archived"?"&archived=1":"")+
      (!reset&&state.nextBefore?"&before="+state.nextBefore:"");
    var data=await api(url);
    state.threads=reset?data.threads:state.threads.concat(data.threads);
    state.hasMore=data.has_more;state.nextBefore=data.next_before;
    drawRows();
    state.threads.forEach(function(t){
      if(t.preview||!t.last)return;
      CRYPTO.decryptPayload(t.last).then(function(pl){
        var att=pl.attachments&&pl.attachments.length?"📎 "+pl.attachments[0].name+" ":"";
        t.preview=(pl.subject?pl.subject+" — ":"")+att+(pl.body||"").slice(0,90)||"📎 Attachment";
        drawRows();
      }).catch(function(){t.preview="🔒 Encrypted on another device";drawRows();});
    });
  }catch(e){var r=document.getElementById("msgRows");
    if(r){r.innerHTML="";r.appendChild(el("p","msg-note",e.message));}}
}
function convPane(){
  var pane=el("div","msg-conv");pane.id="msgConv";
  if(!state.threadId){
    pane.appendChild(el("div","msg-empty","Pick a conversation on the left, or start a new message.\nYour full history with each person lives here — encrypted, attachments included."));
    return pane;
  }
  var head=el("div","msg-conv-head");
  var back=el("button","msg-back","← Back");
  back.onclick=function(){state.threadId=null;render();};
  head.appendChild(back);
  var other=state.participants.filter(function(u){return u.login!==(AUTH.getUser()||{}).login;})[0];
  if(other){var av=el("img","msg-av");av.alt="";av.src=other.avatar_url||"";head.appendChild(av);}
  var titles=el("div");titles.style.flex="1";titles.style.minWidth="0";
  titles.appendChild(el("div","msg-conv-title",state.threadWho));
  titles.appendChild(el("div","msg-conv-sub",(state.subject?state.subject+" · ":"")+
    (state.typing.length?state.typing.map(function(u){return "@"+u;}).join(", ")+" typing…":
     (state.online?"● Online now · ":"")+"🔒 End-to-end encrypted")));
  head.appendChild(titles);
  head.appendChild(menuBox());
  pane.appendChild(head);
  var hist=el("div","msg-history");hist.id="msgHistory";pane.appendChild(hist);
  pane.appendChild(composer(function(text,pending){return sendReply(text,pending);}));
  drawHistory(hist);
  return pane;
}
function menuBox(){
  var wrap=el("div","msg-menu");
  var btn=el("button","msg-attach-btn","⋯");btn.title="Conversation options";
  wrap.appendChild(btn);
  btn.onclick=function(){
    var old=wrap.querySelector(".msg-menu-box");if(old){old.remove();return;}
    var box=el("div","msg-menu-box");
    function item(label,fn){var b=el("button",null,label);b.onclick=function(){box.remove();fn();};box.appendChild(b);}
    item(state.archived?"Unarchive":"Archive",function(){
      api("/archive",{method:"POST",body:JSON.stringify({thread_id:state.threadId,archived:!state.archived})})
        .then(function(){state.threadId=null;render();});});
    item("Delete conversation for me",function(){
      if(confirm("Delete this conversation for you? It stays for everyone else, and comes back if they write again."))
        api("/thread/delete",{method:"POST",body:JSON.stringify({thread_id:state.threadId})})
          .then(function(){state.threadId=null;render();});});
    item(state.muted?"Unmute":"Mute",function(){
      api("/archive",{method:"POST",body:JSON.stringify({thread_id:state.threadId,muted:!state.muted})})
        .then(function(){state.muted=!state.muted;});});
    var other=state.participants.filter(function(u){return u.login!==(AUTH.getUser()||{}).login;})[0];
    if(other){
      item("Block @"+other.login,function(){
        if(confirm("Block @"+other.login+"? They won't be able to message you."))
          api("/block",{method:"POST",body:JSON.stringify({login:other.login,blocked:true})})
            .then(function(){state.threadId=null;render();});});
      item("Report @"+other.login,function(){
        var reason=prompt("Report @"+other.login+" — what happened? (Only this note is shared, not your messages.)");
        if(reason!=null)api("/report",{method:"POST",body:JSON.stringify({login:other.login,thread_id:state.threadId,reason:reason})})
          .then(function(){alert("Reported. Thank you.");});});
    }
    wrap.appendChild(box);
  };
  return wrap;
}
function refreshConv(){var old=document.getElementById("msgConv");
  if(old)old.replaceWith(convPane());}
function openThread(id,who){
  if(state.threadId)state.drafts[state.threadId]=state.draftText||"";
  state.threadId=id;state.threadWho=who;state.messages=[];state.subject="";
  state.pending=[];state.draftText=state.drafts[id]||"";
  render();
}
async function loadThread(id,older){
  try{
    var data=await api("/thread/"+id+(older&&state.msgBefore?"?before="+state.msgBefore:""));
    state.participants=data.participants;state.archived=data.archived;state.muted=data.muted;
    state.typing=data.typing||[];
    var meLogin=(AUTH.getUser()||{}).login;
    state.online=data.participants.some(function(u){return u.login!==meLogin&&u.last_seen&&Date.now()-u.last_seen<120000;});
    state.msgHasMore=data.has_more;state.msgBefore=data.next_before;
    var msgs=older?data.messages.concat(state.messages):data.messages;
    state.messages=msgs;
    await Promise.all(msgs.map(async function(m){
      if(m.payload||m.deleted)return;
      try{m.payload=await CRYPTO.decryptPayload(m);}catch(e){m.payload=null;m.locked=true;}
    }));
    var first=msgs.filter(function(m){return m.payload&&m.payload.subject;})[0];
    if(first)state.subject=first.payload.subject;
    if(state.threadId===id){refreshConv();drawRows();poll();
      var hist=document.getElementById("msgHistory");
      if(hist&&!older)hist.scrollTop=hist.scrollHeight;}
  }catch(e){var hist=document.getElementById("msgHistory");
    if(hist)hist.appendChild(el("p","msg-note",e.message));}
}
function drawHistory(hist){
  hist=hist||document.getElementById("msgHistory");if(!hist)return;
  hist.innerHTML="";
  if(state.msgHasMore){var more=el("button","msg-loadmore","Load older messages");
    more.onclick=function(){var h=hist.scrollHeight;loadThread(state.threadId,true).then(function(){
      var nh=document.getElementById("msgHistory");if(nh)nh.scrollTop=nh.scrollHeight-h;});};
    hist.appendChild(more);}
  var me=(AUTH.getUser()||{}).login,lastDay="";
  state.messages.forEach(function(m){
    var day=dayLabel(m.created_at);
    if(day!==lastDay){hist.appendChild(el("div","msg-day",day));lastDay=day;}
    var mine=m.sender_login===me;
    var line=el("div","msg-line"+(mine?" me":""));
    var av=el("img","msg-av");av.alt="";av.src=m.sender_avatar||"";line.appendChild(av);
    var bubble=el("div","msg-bubble");
    bubble.appendChild(el("div","msg-meta",(mine?"You":"@"+m.sender_login)+" · "+
      new Date(m.created_at).toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"})));
    if(m.deleted)bubble.appendChild(el("div","msg-text","Message removed"));
    else if(m.locked)bubble.appendChild(el("div","msg-text","🔒 Encrypted on another device. Enroll this device or restore your key backup to read it."));
    else if(m.payload){
      if(m.payload.subject)bubble.appendChild(el("div","msg-subj",m.payload.subject));
      if(m.payload.body)bubble.appendChild(el("div","msg-text",m.payload.body));
      (m.payload.attachments||[]).forEach(function(a){bubble.appendChild(attachmentEl(a));});
    }else bubble.appendChild(el("div","msg-text","🔒 …"));
    if(!m.deleted){
      var delRow=el("div");
      var delMe=el("button","msg-del","Delete for me");
      delMe.onclick=function(){
        if(confirm("Delete this message for you? Everyone else keeps it."))
          api("/message/delete",{method:"POST",body:JSON.stringify({message_id:m.id,scope:"me"})})
            .then(function(){loadThread(state.threadId,false);loadInbox(true);})
            .catch(function(e){alert(e.message);});};
      delRow.appendChild(delMe);
      if(mine){
        var delAll=el("button","msg-del","Delete for everyone");
        delAll.onclick=function(){
          if(confirm("Delete this message for everyone? This removes it from the conversation for all participants."))
            api("/message/delete",{method:"POST",body:JSON.stringify({message_id:m.id,scope:"everyone"})})
              .then(function(){loadThread(state.threadId,false);loadInbox(true);})
              .catch(function(e){alert(e.message);});};
        delRow.appendChild(delAll);
      }
      bubble.appendChild(delRow);
    }
    line.appendChild(bubble);hist.appendChild(line);
  });
  if(!state.messages.length)hist.appendChild(el("p","msg-note","Loading history…"));
}
function attachmentEl(a){
  var wrap=el("div");
  var row=el("div","msg-att");
  row.appendChild(el("span",null,"📎"));
  var name=el("span",null,a.name+" ("+fmtSize(a.size)+")");
  name.style.flex="1";name.style.overflowWrap="anywhere";row.appendChild(name);
  var btn=el("button",null,"Download");row.appendChild(btn);
  wrap.appendChild(row);
  async function fetchPlain(){
    var first=await api("/attachments/"+a.id+"/chunk/0");
    var parts=[unb64(first.data)];
    for(var i=1;i<first.chunk_count;i++){
      var c=await api("/attachments/"+a.id+"/chunk/"+i);parts.push(unb64(c.data));}
    var total=parts.reduce(function(n,p){return n+p.length;},0);
    var ct=new Uint8Array(total),off=0;
    parts.forEach(function(p){ct.set(p,off);off+=p.length;});
    return CRYPTO.decryptFile(ct.buffer,a.key,a.iv);
  }
  btn.onclick=async function(){btn.disabled=true;btn.textContent="Decrypting…";
    try{var plain=await fetchPlain();
      var url=URL.createObjectURL(new Blob([plain],{type:a.type||"application/octet-stream"}));
      var link=document.createElement("a");link.href=url;link.download=a.name;link.click();
      setTimeout(function(){URL.revokeObjectURL(url);},4000);
      btn.textContent="Download";
    }catch(e){btn.textContent="Failed — retry";}
    btn.disabled=false;};
  if(a.type&&a.type.indexOf("image/")===0&&a.size<=MAX_FILE){
    fetchPlain().then(function(plain){
      var img=el("img");img.alt=a.name;
      img.src=URL.createObjectURL(new Blob([plain],{type:a.type}));
      wrap.appendChild(img);
    }).catch(function(){});
  }
  return wrap;
}
function composer(onSend){
  var wrap=el("div","msg-composer");
  var pendingBox=el("div","msg-pending");wrap.appendChild(pendingBox);
  var row=el("div","msg-input-row");
  var file=el("input");file.type="file";file.multiple=true;file.style.display="none";
  var attach=el("button","msg-attach-btn","📎");attach.title="Attach files or documents (encrypted, up to 10 MB each)";
  attach.onclick=function(){file.click();};
  var ta=el("textarea","msg-ta");ta.placeholder="Write a message…  (Enter to send)";
  ta.value=state.draftText||"";
  var lastTyping=0;
  ta.oninput=function(){state.draftText=ta.value;
    if(state.threadId&&Date.now()-lastTyping>3000){lastTyping=Date.now();
      api("/typing",{method:"POST",body:JSON.stringify({thread_id:state.threadId})}).catch(function(){});}};
  var send=el("button","msg-send","Send");
  row.appendChild(attach);row.appendChild(ta);row.appendChild(send);row.appendChild(file);
  wrap.appendChild(row);
  function drawPending(){
    pendingBox.innerHTML="";
    state.pending.forEach(function(f,i){
      var chip=el("span","msg-chip","📎 "+f.name+" ("+fmtSize(f.size)+")"+(f.progress?" "+f.progress:""));
      var rm=el("button",null,"×");rm.onclick=function(){state.pending.splice(i,1);drawPending();};
      chip.appendChild(rm);pendingBox.appendChild(chip);});
  }
  function addFiles(list){
    Array.prototype.forEach.call(list,function(f){
      if(state.pending.length>=5){alert("Up to 5 attachments per message.");return;}
      if(f.size>MAX_FILE){alert(f.name+" is over 10 MB.");return;}
      state.pending.push(f);});
    drawPending();
  }
  file.onchange=function(){addFiles(file.files);file.value="";};
  ta.addEventListener("paste",function(e){
    if(e.clipboardData&&e.clipboardData.files.length){e.preventDefault();addFiles(e.clipboardData.files);}});
  wrap.addEventListener("dragover",function(e){e.preventDefault();});
  wrap.addEventListener("drop",function(e){e.preventDefault();
    if(e.dataTransfer)addFiles(e.dataTransfer.files);});
  async function doSend(){
    var text=ta.value.trim();
    if(!text&&!state.pending.length)return;
    send.disabled=true;send.textContent="Encrypting…";
    try{await onSend(text,state.pending.slice(),function(f,pct){f.progress=pct;drawPending();});
      state.pending=[];state.draftText="";ta.value="";
    }catch(e){alert(e.message);}
    send.disabled=false;send.textContent="Send";
  }
  send.onclick=doSend;
  ta.addEventListener("keydown",function(e){
    if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();doSend();}});
  drawPending();
  return wrap;
}
async function uploadAttachments(files,progress){
  var refs=[];
  for(var i=0;i<files.length;i++){
    var f=files[i];
    var enc=await CRYPTO.encryptFile(await f.arrayBuffer());
    var ct=new Uint8Array(enc.ciphertext);
    var chunks=Math.max(1,Math.ceil(ct.length/CHUNK));
    var created=await api("/attachments",{method:"POST",body:JSON.stringify({size:f.size,chunks:chunks})});
    for(var c=0;c<chunks;c++){
      await api("/attachments/"+created.attachment_id+"/chunk",{method:"POST",
        body:JSON.stringify({index:c,data:b64chunk(ct.subarray(c*CHUNK,(c+1)*CHUNK).buffer)})});
      if(progress)progress(f,Math.round((c+1)/chunks*100)+"%");
    }
    refs.push({id:created.attachment_id,name:f.name,type:f.type||"application/octet-stream",
      size:f.size,key:enc.keyB64,iv:enc.ivB64});
  }
  return refs;
}
async function devicesFor(logins){
  var devices=[],seen={};
  for(var i=0;i<logins.length;i++){
    var k=await api("/keys/"+logins[i]);
    k.devices.forEach(function(d){if(!seen[d.device_id]){seen[d.device_id]=1;devices.push(d);}});
  }
  return devices;
}
async function sendReply(text,files,progress){
  var refs=await uploadAttachments(files,progress);
  var logins=state.participants.map(function(u){return u.login;});
  var devices=await devicesFor(logins);
  var enc=await CRYPTO.encryptPayload({body:text,attachments:refs.length?refs:undefined},devices);
  var d=await CRYPTO.getDevice();
  await api("/send",{method:"POST",body:JSON.stringify({thread_id:state.threadId,
    ciphertext:enc.ciphertext,iv:enc.iv,keys:enc.keys,sender_device_id:d.deviceId,
    attachment_ids:refs.map(function(r){return r.id;})})});
  await loadThread(state.threadId,false);loadInbox(true);
}
function composePane(){
  var pane=el("div","msg-conv");
  var head=el("div","msg-conv-head");
  var back=el("button","msg-back","← Back");
  back.onclick=function(){state.composing=false;render();};
  head.appendChild(back);
  head.appendChild(el("div","msg-conv-title","New message"));
  pane.appendChild(head);
  var wrap=el("div","msg-compose");
  var to=el("input","msg-field");to.placeholder="Username (no @ needed)";
  var people=el("div","msg-people");people.style.display="none";
  var subj=el("input","msg-field");subj.placeholder="Subject (mail, optional)";
  wrap.appendChild(to);wrap.appendChild(people);wrap.appendChild(subj);
  var comp=composer(async function(text,files,progress){
    var login=to.value.trim().replace(/^@/,"");
    if(!login)throw new Error("Pick who this goes to.");
    await enroll();
    var theirs=await api("/keys/"+login);
    if(!theirs.devices.length)throw new Error("@"+login+" hasn't set up encrypted messages yet. They need to open Messaging once first.");
    var refs=await uploadAttachments(files,progress);
    var me=AUTH.getUser();
    var devices=await devicesFor([login,me.login]);
    var enc=await CRYPTO.encryptPayload({subject:subj.value.trim()||undefined,body:text,
      attachments:refs.length?refs:undefined},devices);
    var d=await CRYPTO.getDevice();
    var r=await api("/send",{method:"POST",body:JSON.stringify({to:[login],
      kind:subj.value.trim()?"mail":"message",ciphertext:enc.ciphertext,iv:enc.iv,
      keys:enc.keys,sender_device_id:d.deviceId,
      attachment_ids:refs.map(function(x){return x.id;})})});
    state.composing=false;openThread(r.thread_id,"@"+login);loadInbox(true);
  });
  wrap.appendChild(comp);
  wrap.appendChild(el("p","msg-note","📎 Attach files or documents up to 10 MB each — encrypted on your device before upload. The server never sees the file, its name, or its contents."));
  pane.appendChild(wrap);
  var timer=null;
  to.addEventListener("input",function(){
    clearTimeout(timer);
    var q=to.value.trim().replace(/^@/,"");
    if(q.length<2){people.style.display="none";return;}
    timer=setTimeout(async function(){
      try{var data=await api("/people?q="+encodeURIComponent(q));
        people.innerHTML="";
        data.people.forEach(function(person){
          var b=el("button");
          var av=el("img","msg-av");av.alt="";av.src=person.avatar_url||"";b.appendChild(av);
          b.appendChild(el("span",null,"@"+person.login+(person.devices?"":" — hasn't set up messages yet")));
          b.onclick=function(){to.value=person.login;people.style.display="none";};
          people.appendChild(b);});
        people.style.display=data.people.length?"block":"none";
      }catch(e){}
    },250);
  });
  return pane;
}
AUTH.onAuthChange(function(){render();poll();});
render();poll();setInterval(poll,120000);
/* Chat/IM: while the message wall is open it stays live — new
   messages, typing and presence refresh every few seconds without
   closing the panel. Skips a tick while you are mid-typing in the
   reply box so the composer is never rebuilt under your fingers;
   drafts survive regardless. */
setInterval(function(){
  if(!state.open||document.hidden||!AUTH.signedIn())return;
  var ta=mount.querySelector(".msg-ta");
  loadInbox(true);
  if(state.threadId&&!state.composing&&document.activeElement!==ta)
    loadThread(state.threadId,false);
},4000);
window.FIN_DSP_MSG={unread:function(){return state.unread||0;},open:function(){state.open=true;render();},
  composeTo:function(login){state.open=true;state.composing=true;render();
    setTimeout(function(){var f=mount.querySelector(".msg-field");if(f&&login)f.value=login;},50);}};
})();
