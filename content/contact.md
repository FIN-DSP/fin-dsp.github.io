---
title: "Contact FIN-DSP"
description: "Contact FIN-DSP — audio software, synthesizers, modular systems and preset demos. General info, press, product support, sponsors, or a message to the founder."
url: "/contact.html"
---

<section class="module" aria-label="Contact FIN-DSP hero">
<div class="module-title" style="font-family:Tahoma,Verdana,sans-serif;font-size:12px;letter-spacing:.07em;">CONTACT <strong>FIN-DSP</strong></div>
<div class="module-body" style="padding:0;">
<figure style="margin:0;">
<picture><source media="(max-width: 800px)" srcset="/assets/hero/hero-49-contact-800.jpg"><img src="/assets/hero/hero-49-contact.jpg" srcset="/assets/hero/hero-49-contact-800.jpg 800w, /assets/hero/hero-49-contact.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="Contact FIN-DSP — audio software, general info, press, support, sponsors" width="1920" height="1080" style="display:block;width:100%;height:auto" /></picture>
</figure>
</div>
</section>
<section class="module" aria-label="Contact FIN-DSP">
<div class="module-title">Contact <strong>FIN-DSP</strong></div>
<div class="module-body">
<h2>Send a message</h2>
<p>Choose who the message goes to. It is delivered to that person only — addresses are not published, which keeps the bots out.</p>
<form id="contact-form" novalidate>
<label class="cf-label" for="cf-recipient">Send to</label>
<select class="cf-input" id="cf-recipient" name="recipient" required>
<optgroup label="Staff">
<option value="resofactor">Resofactor — Founder</option>
</optgroup>
<option value="info">General Info</option>
<option value="media">Press / Media</option>
<option value="support">Product Support</option>
<option value="sponsors">Sponsors</option>
<option value="privacy">Privacy</option>
</select>
<label class="cf-label" for="cf-name">Your name</label>
<input class="cf-input" id="cf-name" name="name" type="text" autocomplete="name" maxlength="120" required />
<label class="cf-label" for="cf-email">Your email</label>
<input class="cf-input" id="cf-email" name="email" type="email" autocomplete="email" maxlength="200" required />
<label class="cf-label" for="cf-subject">Subject</label>
<input class="cf-input" id="cf-subject" name="subject" type="text" maxlength="200" required />
<label class="cf-label" for="cf-message">Message</label>
<textarea class="cf-input" id="cf-message" name="message" rows="8" maxlength="8000" required></textarea>
<div class="cf-hp" aria-hidden="true"><label>Website<input id="cf-website" name="website" type="text" tabindex="-1" autocomplete="off" /></label></div>
<button class="btn cf-submit" type="submit">Send message</button>
<p class="cf-status" id="cf-status" role="status" aria-live="polite"></p>
</form>
<p class="cf-note">Your message and email address go to the person you select, so they can reply. Nothing is published. Press enquiries: <a href="/press-room/">Press Room</a> · <a href="/about.html">About FIN-DSP</a></p>
<style>
#contact-form{display:flex;flex-direction:column;gap:6px;max-width:640px}
.cf-label{font-weight:700;color:var(--heading);font-size:16px;margin-top:10px}
.cf-input{background:var(--input-bg);color:var(--text);border:1px solid var(--border-soft);font:inherit;font-size:17px;padding:10px 12px;width:100%;box-sizing:border-box;border-radius:0}
.cf-input:focus{outline:2px solid var(--link);outline-offset:1px;background:var(--input-focus)}
.cf-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.cf-submit{align-self:flex-start;margin-top:14px;padding:12px 26px;font-size:16px;font-weight:700;cursor:pointer}
.cf-submit[disabled]{opacity:.55;cursor:wait}
.cf-status{font-size:16px;font-weight:700;min-height:1.4em;margin:10px 0 0}
.cf-note{margin-top:18px}
</style>
<script>
(function(){
  var started=Date.now();
  var form=document.getElementById('contact-form');
  var status=document.getElementById('cf-status');
  try{
    var to=new URLSearchParams(window.location.search).get('to');
    var allowed={resofactor:1,info:1,media:1,support:1,sponsors:1,privacy:1};
    var sel=document.getElementById('cf-recipient');
    if(to&&allowed[to]&&sel.querySelector('option[value="'+to+'"]')){sel.value=to;}
  }catch(e){}
  form.addEventListener('submit',function(ev){
    ev.preventDefault();
    var btn=form.querySelector('.cf-submit');
    var payload={
      recipient:document.getElementById('cf-recipient').value,
      name:document.getElementById('cf-name').value.trim(),
      email:document.getElementById('cf-email').value.trim(),
      subject:document.getElementById('cf-subject').value.trim(),
      message:document.getElementById('cf-message').value.trim(),
      website:document.getElementById('cf-website').value,
      turnstileToken:'',
      started:started
    };
    if(!payload.name||!payload.subject||!payload.message||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(payload.email)){
      status.textContent='Please complete every field with a valid email address.';
      return;
    }
    btn.disabled=true;status.textContent='Sending…';
    fetch('https://findsp-contact.ctpenergy.workers.dev/',{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)
    }).then(function(r){return r.json().then(function(j){return{status:r.status,j:j}})})
    .then(function(out){
      btn.disabled=false;
      if(out.j&&out.j.ok){status.textContent='Message sent. Thank you.';form.reset();started=Date.now();}
      else if(out.j&&out.j.error==='not_configured'){status.textContent='Form sending is not live yet — please email findsp.audio@gmail.com meanwhile.';}
      else if(out.j&&out.j.error==='turnstile'){status.textContent='Bot check did not pass. Please try again.';}
      else if(out.j&&out.j.error==='rate_limited'){status.textContent='Too many messages from this connection. Please wait and try again.';}
      else{status.textContent='Message could not be sent. Please email findsp.audio@gmail.com.';}
    }).catch(function(){
      btn.disabled=false;
      status.textContent='Message could not be sent. Please email findsp.audio@gmail.com.';
    });
  });
})();
</script>
</div>
</section>
