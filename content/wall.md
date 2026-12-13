---
title: "Wall"
url: "/wall/"
type: "wall"
---

<style>
/* Wall (phase 1). Scoped under #wallApp with the wl- prefix so nothing
   here collides with the site's own layout/module classes. Colours come
   from the site theme variables, so the wall follows the theme picker. */
#wallApp { min-width: 0; }
.wl-grid { display: grid; grid-template-columns: 264px minmax(0, 1fr) 300px; gap: 14px; align-items: start; width: 100%; }
.wl-col { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.wl-card { background: var(--surface); border: 1px solid var(--border-soft); }
.wl-card-pad { padding: 14px 16px; }
.wl-card-pad h4 { margin: 0 0 10px; font-family: "Rajdhani", sans-serif; font-weight: 700; font-size: 14px; letter-spacing: 2px; text-transform: uppercase; color: var(--heading); }
.wl-wall-h { font-family: "Rajdhani", sans-serif; font-weight: 700; font-size: 24px; color: var(--heading); margin: 0 0 6px; letter-spacing: .5px; }
.wl-lede { color: var(--text-2); margin: 0; font-size: 14px; line-height: 1.55; }
.wl-note { font-size: 13px; color: var(--muted); line-height: 1.55; margin: 0 0 8px; }
.wl-note:last-child { margin-bottom: 0; }
.wl-empty { font-size: 14px; color: var(--muted); margin: 0 0 10px; padding: 0 16px 14px; line-height: 1.55; }
.wl-credit { font-size: 12px; color: var(--muted); margin: 12px 0 0; }
.wl-meta { font-size: 13px; color: var(--muted); margin: 4px 0 0; }
/* profile */
.wl-cover { height: 56px; background: var(--blue-wash); border-bottom: 1px solid var(--border-soft); }
.wl-profile-top { padding: 0 16px 14px; margin-top: -22px; }
.wl-av-lg { width: 52px; height: 52px; border-radius: 50%; border: 3px solid var(--surface); display: block; }
.wl-profile-top h2 { font-size: 18px; margin: 8px 0 1px; }
.wl-handle { font-family: "Share Tech Mono", monospace; font-size: 12px; color: var(--muted); }
.wl-bio { font-size: 13px; color: var(--text-2); line-height: 1.5; margin: 8px 0 0; }
.wl-gh-link { display: inline-block; margin-top: 10px; font-family: "Share Tech Mono", monospace; font-size: 11px; border: 1px solid var(--border-soft); padding: 6px 10px; border-radius: 999px; color: var(--muted); text-decoration: none; }
.wl-stats { display: grid; grid-template-columns: repeat(3, 1fr); border-top: 1px solid var(--border-soft); text-align: center; }
.wl-stats div { padding: 10px 2px; }
.wl-stats b { display: block; font-size: 15px; color: var(--heading); }
.wl-stats span { font-size: 10.5px; color: var(--muted); font-family: "Share Tech Mono", monospace; text-transform: uppercase; letter-spacing: .06em; }
/* groups */
.wl-groups { border-top: 1px solid var(--border-soft); }
.wl-group-row { display: block; padding: 11px 16px; border-top: 1px solid var(--border-faint); color: var(--text); font-weight: 700; font-size: 14px; text-decoration: none; }
.wl-group-row:first-child { border-top: 0; }
.wl-group-row:hover { background: var(--blue-wash); text-decoration: none; }
.wl-group-row small { display: block; font-weight: 400; color: var(--muted); font-size: 12px; margin-top: 1px; }
.wl-group-head { display: flex; align-items: center; gap: 8px; }
/* tabs */
.wl-tabs { display: flex; gap: 6px; padding: 0 16px 14px; flex-wrap: wrap; }
.wl-tab { border: 1px solid var(--border-soft); background: var(--surface); color: var(--text-2); border-radius: 999px; padding: 7px 14px; font-size: 13px; font-weight: 700; cursor: pointer; font-family: inherit; }
.wl-tab.active { background: var(--heading); color: var(--surface); border-color: var(--heading); }
/* composer */
.wl-composer .wl-input { display: block; width: 100%; box-sizing: border-box; background: var(--input-bg); color: var(--text); border: 1px solid var(--border-soft); padding: 8px 10px; font: inherit; font-size: 14px; margin: 0 0 10px; }
.wl-composer .wl-input:focus { outline: 2px solid var(--line); outline-offset: 0; }
/* group picker: custom dropdown — a native <select> cannot show images.
   Logo on the left, name as text right beside it, same row, open and
   closed. Colours come from the theme variables, like the inputs. */
.wl-composer .wl-grouppick { position: relative; margin: 0 0 10px; }
.wl-composer .wl-grouppick-btn { display: flex; align-items: center; gap: 8px; width: 100%; box-sizing: border-box; background: var(--input-bg); color: var(--text); border: 1px solid var(--border-soft); padding: 8px 10px; font: inherit; font-size: 14px; cursor: pointer; text-align: left; margin: 0; }
.wl-composer .wl-grouppick-btn:focus { outline: 2px solid var(--line); outline-offset: 0; }
.wl-composer .wl-grouppick-val { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1; }
.wl-composer .wl-grouppick-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wl-composer .wl-grouppick-caret { flex: none; color: var(--muted); }
.wl-composer .wl-grouppick-list { position: absolute; left: 0; right: 0; top: calc(100% + 2px); z-index: 5; background: var(--surface); border: 1px solid var(--border-soft); box-sizing: border-box; }
.wl-composer .wl-grouppick-opt { display: flex; align-items: center; gap: 8px; width: 100%; box-sizing: border-box; background: transparent; color: var(--text); border: 0; border-top: 1px solid var(--border-faint); padding: 8px 10px; font: inherit; font-size: 14px; cursor: pointer; text-align: left; }
.wl-composer .wl-grouppick-opt:first-child { border-top: 0; }
.wl-composer .wl-grouppick-opt:hover, .wl-composer .wl-grouppick-opt:focus { background: var(--blue-wash); outline: none; }
.wl-composer .wl-grouppick-opt[aria-selected="true"] { font-weight: 700; }
/* feed sections */
.wl-sec-h { font-family: "Rajdhani", sans-serif; font-weight: 700; font-size: 15px; letter-spacing: 2px; text-transform: uppercase; color: var(--heading); padding: 12px 16px 8px; margin: 0; }
.wl-act { padding: 10px 16px; border-top: 1px solid var(--border-faint); font-size: 14px; line-height: 1.5; display: flex; gap: 10px; justify-content: space-between; align-items: baseline; }
.wl-act:first-of-type { border-top: 0; }
.wl-act a { color: var(--text); font-weight: 600; overflow-wrap: anywhere; }
.wl-time { font-size: 12px; color: var(--muted); white-space: nowrap; flex: none; }
.wl-repo { padding: 12px 16px; border-top: 1px solid var(--border-faint); }
.wl-repo:first-of-type { border-top: 0; }
.wl-repo-name { font-weight: 700; font-size: 15px; overflow-wrap: anywhere; }
.wl-repo-desc { font-size: 13px; color: var(--text-2); line-height: 1.5; margin: 4px 0 0; }
.wl-conv { padding: 12px 16px; border-top: 1px solid var(--border-faint); }
.wl-conv:first-of-type { border-top: 0; }
.wl-conv-title { font-weight: 700; font-size: 15px; overflow-wrap: anywhere; }
.wl-feed-sec .btn { margin: 0 16px 14px; }
/* calendar */
.wl-cal-total { font-size: 13px; color: var(--text-2); margin: 0 0 10px; }
.wl-cal { display: flex; gap: 2px; overflow-x: auto; padding-bottom: 4px; }
.wl-cal-col { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
.wl-cal-day { display: block; height: 9px; background: var(--link); border-radius: 2px; }
.wl-prompt { max-width: 640px; }
.wl-prompt .btn { margin-top: 4px; }
#wallNotice p { background: var(--blue-wash); border: 1px solid var(--line); padding: 8px 12px; color: var(--text); margin: 0 0 12px; }
@media (max-width: 1020px) {
  .wl-grid { grid-template-columns: 240px minmax(0, 1fr); }
  .wl-right { display: none; }
}
@media (max-width: 700px) {
  .wl-grid { grid-template-columns: 1fr; }
  .wl-center { order: 1; }
  .wl-left { order: 2; }
  .wl-right { display: flex; order: 3; }
  .wl-wall-h { font-size: 20px; }
  .wl-act { flex-direction: column; gap: 2px; }
}
</style>

<div id="wallNotice" role="status"></div>
<div id="wallApp">
  <p>Loading your wall…</p>
</div>

<noscript><p><b>The wall needs JavaScript turned on.</b> Your wall is drawn from GitHub in your browser — nothing here works without it.</p></noscript>
