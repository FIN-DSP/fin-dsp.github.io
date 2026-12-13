---
title: "Community"
url: "/community/"
---

<style>
.comm-h { font-family: "Orbitron", sans-serif; font-weight: 700; font-size: 16px; letter-spacing: 2px; text-transform: uppercase; color: var(--heading); border-bottom: 1px solid var(--line); padding-bottom: 4px; margin: 18px 0 10px; }
.comm-h:first-child { margin-top: 0; }
.comm-lede { color: var(--text-2); margin: 0 0 12px; }
.comm-group { border: 1px solid var(--border-soft); background: var(--surface); margin: 0 0 10px; padding: 12px; }
.comm-group-name { font-family: "Orbitron", sans-serif; font-weight: 700; font-size: 17px; letter-spacing: 1px; color: var(--heading); margin: 0 0 4px; }
/* Logo on the left, name right beside it, same row — group cards and
   the composer heading. */
.comm-group-head { display: flex; align-items: center; gap: 10px; margin: 0 0 4px; }
.comm-group-head .comm-group-name { margin: 0; flex: 1; min-width: 0; }
.comm-new-head { display: flex; align-items: center; gap: 10px; margin: 18px 0 10px; }
.comm-new-head .comm-h { margin: 0; flex: 1; min-width: 0; }
.comm-group-tag { font-size: 13px; color: var(--muted); margin: 0 0 8px; }
.comm-group-links { font-size: 13px; margin: 0 0 8px; }
.comm-status { font-size: 13px; color: var(--text-2); margin: 0 0 8px; }
.comm-signin p { color: var(--text-2); margin: 0 0 10px; }
.comm-me { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; color: var(--text-2); }
.comm-me .btn { margin-top: 0; }
.comm-avatar { width: 28px; height: 28px; border-radius: 50%; border: 1px solid var(--border-soft); }
.comm-code { border: 1px solid var(--border-soft); background: var(--surface); padding: 12px; margin: 0 0 10px; }
.comm-code-label { font-family: "Share Tech Mono", monospace; font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 1px; margin: 0 0 4px; }
.comm-code-value { font-family: "Share Tech Mono", monospace; font-size: 26px; font-weight: 700; letter-spacing: 3px; color: var(--heading); margin: 0 0 10px; }
.comm-code p { color: var(--text-2); margin: 0 0 10px; }
.comm-wait { font-size: 13px; color: var(--muted); }
.comm-list { list-style: none; margin: 0 0 12px; padding: 0; }
.comm-item { border-bottom: 1px solid var(--border-faint); padding: 10px 0; }
.comm-item > a { font-weight: 700; font-size: 15px; }
.comm-meta { font-size: 13px; color: var(--muted); margin: 4px 0 0; }
.comm-body { color: var(--text-2); overflow-wrap: anywhere; }
.comm-body p { margin: 0 0 10px; }
.comm-body img { max-width: 100%; height: auto; }
.comm-body pre { background: var(--blue-wash); border: 1px solid var(--border-soft); padding: 10px; overflow-x: auto; font-size: 13px; }
.comm-body code { font-size: 13px; }
.comm-body blockquote { border-left: 3px solid var(--line); margin: 0 0 10px; padding-left: 12px; color: var(--muted); }
.comm-reply { border-top: 1px solid var(--border-soft); padding: 10px 0; }
.comm-replybox, .comm-new { margin-top: 16px; }
.comm-replybox label, .comm-new label { display: block; font-weight: 700; font-size: 14px; color: var(--heading); margin: 0 0 6px; }
.comm-textarea, .comm-input { display: block; width: 100%; box-sizing: border-box; background: var(--input-bg); color: var(--text); border: 1px solid var(--border-soft); padding: 8px 10px; font: inherit; font-size: 14px; margin: 0 0 10px; }
.comm-textarea:focus, .comm-input:focus { outline: 2px solid var(--line); outline-offset: 0; }
.comm-note { font-size: 13px; color: var(--muted); }
.comm-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin: 0 0 12px; }
.comm-tab { background: var(--surface); color: var(--text-2); border: 1px solid var(--border-soft); padding: 6px 12px; font: inherit; font-size: 13px; cursor: pointer; }
.comm-tab.active { background: var(--blue-wash); color: var(--heading); border-color: var(--line); font-weight: 700; }
.comm-section { border: 1px solid var(--border-soft); background: var(--surface); margin: 0 0 10px; padding: 12px; }
.comm-section-name { font-family: "Orbitron", sans-serif; font-weight: 700; font-size: 15px; letter-spacing: 1px; color: var(--heading); margin: 0 0 4px; }
.comm-section-desc { font-size: 13px; color: var(--text-2); margin: 0 0 8px; }
.comm-section-meta { font-size: 13px; color: var(--muted); margin: 0 0 8px; }
#commNotice p { background: var(--blue-wash); border: 1px solid var(--line); padding: 8px 12px; color: var(--text); margin: 0 0 12px; }
@media (max-width: 640px) { .comm-code-value { font-size: 20px; letter-spacing: 2px; } }
</style>

<section class="module" aria-label="Community">
<div class="module-title">Community</div>
<div class="module-body">

<p>Talk trackers with the people who use them. Each app has its own space here — open one to see what's being talked about, ask for help, or show something off. No GitHub maze: you read and post right here on FIN-DSP.</p>

<p>Signing in is the one place GitHub shows up. It connects your GitHub account so you can join in — FIN-DSP never sees your password, GitHub handles the sign-in, and signing out here signs you out.</p>

<noscript><p><b>Community needs JavaScript turned on.</b> The conversations live on GitHub and this page loads them in your browser — nothing here works without it.</p></noscript>

<div id="communityApp">
  <div id="commNotice" role="status"></div>
  <div id="commAuth"><p>Loading…</p></div>
  <div id="commView"></div>
</div>

</div>
</section>
