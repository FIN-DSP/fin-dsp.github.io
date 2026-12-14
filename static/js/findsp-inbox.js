/* FIN-DSP Messages — envelope in masthead, E2E inbox panel.
 * Server holds ciphertext only; decryption happens here.
 * FIN-DSP via CTP Energy Software Group. */
(function(){"use strict";
var CFG=window.FIN_DSP_COMMUNITY_CONFIG||{}, AUTH=window.FIN_DSP_AUTH, CRYPTO=window.FIN_DSP_CRYPTO;
var API=CFG.msgWorker||"https://findsp-msg.ctpenergy.workers.dev";
var mount=document.getElementById("findspMsg"); if(!mount||!AUTH||!CRYPTO)return;
var state={open:false,unread:0,view:"inbox",thread:null,me:null};
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n;}
function api(path,opts){opts=opts||{};opts.headers=Object.assign({"Content-Type":"application/json",Authorization:"Bearer "+AUTH.getToken()},opts.headers||{});
  return fetch(API+path,opts).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.message||"Something went wrong.");return j;});});}
async function enroll(){var d=await CRYPTO.getDevice();
  await api("/keys/enroll",{method:"POST",body:JSON.stringify({device_id:d.deviceId,public_key:d.publicKeyB64,label:navigator.platform||"This device"})});
  return d;}
function renderBtn(){mount.innerHTML="";if(!AUTH.signedIn())return;
  var b=el("button","bell-btn","✉");b.title="Messages";b.setAttribute("aria-label","Messages");
  if(state.unread){var bd=el("span","bell-badge",String(state.unread));b.appendChild(bd);}
  b.onclick=function(){state.open=!state.open;render();if(state.open)showInbox();};
  mount.appendChild(b);}
function panel(){var p=mount.querySelector(".msg-panel");if(p)return p;
  p=el("div","bell-panel msg-panel");p.style.width="420px";mount.appendChild(p);return p;}
function render(){var old=mount.querySelector(".msg-panel");if(old)old.remove();renderBtn();if(state.open)panel();}
async function poll(){if(!AUTH.signedIn()||document.hidden)return;
  try{var u=await api("/unread");state.unread=u.total;renderBtn();}catch(e){}}
async function showInbox(){var p=panel();p.innerHTML="";
  var head=el("div","bell-head");head.appendChild(el("span","bell-title","Messages 🔒"));
  var nb=el("button","auth-signout","New");nb.onclick=showCompose;head.appendChild(nb);p.appendChild(head);
  p.appendChild(el("p","auth-note","End-to-end encrypted. Only you and the people in the thread can read them — not FIN-DSP, not the server. The server can see who you message and when, never what you say."));
  var list=el("div");list.appendChild(el("p","auth-note","Loading…"));p.appendChild(list);
  try{await enroll();var data=await api("/inbox?kind=all");list.innerHTML="";
    if(!data.threads.length)list.appendChild(el("p","auth-note","No messages yet. Find someone in Discover and say hello."));
    for(var i=0;i<data.threads.length;i++){(function(t){
      var row=el("button","msg-row");row.style.cssText="display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--border-soft);padding:10px 14px;color:var(--text);cursor:pointer;font:inherit";
      var who=t.others.map(function(o){return "@"+o.login;}).join(", ");
      row.appendChild(el("strong",null,(t.unread?"● ":"")+who+(t.kind==="mail"?" ✉":"")));
      var prev=el("div","auth-note","Encrypted message");row.appendChild(prev);
      if(t.last)CRYPTO.decryptPayload(t.last).then(function(pl){prev.textContent=(pl.subject?pl.subject+" — ":"")+(pl.body||"").slice(0,80);}).catch(function(){prev.textContent="🔒 Encrypted on another device";});
      row.onclick=function(){showThread(t.id,who);};list.appendChild(row);})(data.threads[i]);}
  }catch(e){list.innerHTML="";list.appendChild(el("p","auth-note",e.message));}}
async function showThread(id,who){var p=panel();p.innerHTML="";
  var head=el("div","bell-head");var back=el("button","auth-signout","← Inbox");back.onclick=showInbox;
  head.appendChild(back);head.appendChild(el("span","bell-title",who+" 🔒"));p.appendChild(head);
  var box=el("div");box.style.cssText="max-height:50vh;overflow:auto;padding:10px 14px";p.appendChild(box);
  var ta=el("textarea");ta.placeholder="Write a message…";ta.style.cssText="width:calc(100% - 28px);margin:0 14px;min-height:56px;font:inherit";
  var send=el("button","auth-cancel","Send");send.style.margin="8px 14px 14px";p.appendChild(ta);p.appendChild(send);
  var data;try{data=await api("/thread/"+id);}catch(e){box.appendChild(el("p","auth-note",e.message));return;}
  poll();
  for(var i=0;i<data.messages.length;i++){(function(m){
    var card=el("div");card.style.cssText="margin:0 0 10px;overflow-wrap:anywhere";
    card.appendChild(el("strong",null,"@"+m.sender_login+" "));
    card.appendChild(el("span","auth-note",new Date(m.created_at).toLocaleString()));
    var body=el("div",null,m.deleted?"Message removed":"🔒 …");card.appendChild(body);box.appendChild(card);
    if(!m.deleted)CRYPTO.decryptPayload(m).then(function(pl){body.textContent=(pl.subject?pl.subject+"\n":"")+(pl.body||"");})
      .catch(function(){body.textContent="🔒 Encrypted on another device. Enroll this device or restore your key backup to read new messages.";});
  })(data.messages[i]);}
  box.scrollTop=box.scrollHeight;
  send.onclick=async function(){var text=ta.value.trim();if(!text)return;send.disabled=true;
    try{var devices=[];for(var j=0;j<data.participants.length;j++){
        var k=await api("/keys/"+data.participants[j].login);devices=devices.concat(k.devices);}
      var enc=await CRYPTO.encryptPayload({body:text},devices);
      var d=await CRYPTO.getDevice();
      await api("/send",{method:"POST",body:JSON.stringify({thread_id:id,ciphertext:enc.ciphertext,iv:enc.iv,keys:enc.keys,sender_device_id:d.deviceId})});
      showThread(id,who);
    }catch(e){alert(e.message);send.disabled=false;}};}
function showCompose(){var p=panel();p.innerHTML="";
  var head=el("div","bell-head");var back=el("button","auth-signout","← Inbox");back.onclick=showInbox;
  head.appendChild(back);head.appendChild(el("span","bell-title","New message"));p.appendChild(head);
  var wrap=el("div");wrap.style.padding="10px 14px";
  var to=el("input");to.placeholder="Username";to.style.cssText="width:100%;font:inherit;margin-bottom:8px";
  var subj=el("input");subj.placeholder="Subject (mail, optional)";subj.style.cssText="width:100%;font:inherit;margin-bottom:8px";
  var ta=el("textarea");ta.placeholder="Write…";ta.style.cssText="width:100%;min-height:80px;font:inherit";
  var send=el("button","auth-cancel","Send encrypted");send.style.marginTop="8px";
  wrap.appendChild(to);wrap.appendChild(subj);wrap.appendChild(ta);wrap.appendChild(send);p.appendChild(wrap);
  send.onclick=async function(){var login=to.value.trim().replace(/^@/,"");if(!login||!ta.value.trim())return;send.disabled=true;
    try{await enroll();var me=AUTH.getUser();
      var theirs=await api("/keys/"+login);
      if(!theirs.devices.length)throw new Error("@"+login+" hasn't set up encrypted messages yet.");
      var mine=await api("/keys/"+me.login);
      var enc=await CRYPTO.encryptPayload({subject:subj.value.trim()||undefined,body:ta.value.trim()},theirs.devices.concat(mine.devices));
      var d=await CRYPTO.getDevice();
      var r=await api("/send",{method:"POST",body:JSON.stringify({to:[login],kind:subj.value.trim()?"mail":"message",ciphertext:enc.ciphertext,iv:enc.iv,keys:enc.keys,sender_device_id:d.deviceId})});
      showThread(r.thread_id,"@"+login);
    }catch(e){alert(e.message);send.disabled=false;}};}
AUTH.onAuthChange(function(){render();poll();});
render();poll();setInterval(poll,120000);
window.FIN_DSP_MSG={open:function(){state.open=true;render();showInbox();},composeTo:function(login){state.open=true;render();showCompose();}};
})();
