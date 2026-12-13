---
title: "Wall"
url: "/wall/"
type: "wall"
noindex: true
---

<style>
/* Wall (phase 1). Scoped under #wallApp with the wl- prefix so nothing
   here collides with the site's own layout/module classes. Colours come
   from the site theme variables, so the wall follows the theme picker. */
#wallApp { min-width: 0; }
.wl-grid { display: grid; grid-template-columns: 264px minmax(0, 1fr) 300px; gap: 14px; align-items: start; width: 100%; }
.wl-col { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
/* Rails scroll in view like the portal columns: sticky under the masthead,
   own vertical scroll, centre feed scrolls with the page. */
@media (min-width: 701px) {
  .wl-left, .wl-right { position: sticky; top: 14px; max-height: calc(100vh - 28px);
    overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--line) transparent;
    padding-bottom: 4px; }
  .wl-left::-webkit-scrollbar, .wl-right::-webkit-scrollbar { width: 6px; }
  .wl-left::-webkit-scrollbar-thumb, .wl-right::-webkit-scrollbar-thumb { background: var(--line); }
  .wl-left::-webkit-scrollbar-track, .wl-right::-webkit-scrollbar-track { background: transparent; }
}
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
.wl-stats-4 { grid-template-columns: repeat(4, 1fr); }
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
.wl-group-badge { margin-left: auto; flex: none; min-width: 20px; height: 20px; padding: 0 6px; box-sizing: border-box; border-radius: 999px; background: #d92d20; color: #ffffff; font-size: 11.5px; font-weight: 700; line-height: 20px; text-align: center; }
/* featured project (top of the right rail) */
.wl-featured-thumb { display: block; margin: 0 0 12px; }
.wl-featured-thumb img { display: block; width: 100%; height: 150px; object-fit: cover; }
.wl-featured-name { font-size: 19px; margin: 2px 0 2px; overflow-wrap: anywhere; }
.wl-featured-desc { font-size: 14px; color: var(--text-2); line-height: 1.55; margin: 8px 0 0; }
.wl-featured-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
/* feed posts */
.wl-feed { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.wl-post { padding: 12px 16px; border-top: 1px solid var(--border-faint); }
.wl-post:first-of-type { border-top: 0; }
.wl-post-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 6px; }
.wl-av { width: 28px; height: 28px; border-radius: 50%; display: block; flex: none; }
.wl-post-who { display: inline-flex; align-items: baseline; gap: 8px; min-width: 0; }
.wl-post-author { font-weight: 700; font-size: 13.5px; }
.wl-post-group { margin-left: auto; text-decoration: none; color: var(--text); font-weight: 700; font-size: 13px; }
.wl-post-group:hover { text-decoration: none; }
.wl-post-title { font-size: 15.5px; margin: 0; line-height: 1.4; overflow-wrap: anywhere; }
.wl-kind { font-family: "Share Tech Mono", monospace; font-size: 10.5px; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); border: 1px solid var(--border-soft); border-radius: 999px; padding: 2px 8px; }
/* track card: play button, filename, format — plays inline */
.wl-track { display: flex; align-items: center; gap: 12px; margin-top: 10px; padding: 10px 12px; background: var(--blue-wash); border: 1px solid var(--border-soft); }
.wl-track-play { flex: none; width: 40px; height: 40px; border-radius: 50%; border: 1px solid var(--border-soft); background: var(--surface); color: var(--heading); font-size: 15px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; padding: 0; }
.wl-track-play:hover { border-color: var(--line); }
.wl-track-play.playing { background: var(--heading); color: var(--surface); border-color: var(--heading); }
.wl-track-main { min-width: 0; }
.wl-track-name { display: block; font-weight: 700; font-size: 14px; overflow-wrap: anywhere; }
.wl-track-meta { display: block; font-size: 12px; color: var(--muted); margin-top: 1px; }
/* discover + trending */
.wl-person { display: flex; align-items: center; gap: 10px; padding: 10px 16px; border-top: 1px solid var(--border-faint); }
.wl-person:first-of-type { border-top: 0; }
.wl-person-main { flex: 1; min-width: 0; }
.wl-person-name { font-weight: 700; font-size: 14px; overflow-wrap: anywhere; }
.wl-follow { flex: none; }
.wl-follow.following { opacity: .65; }
.wl-follow.confirming { opacity: 1; border-color: #d92d20; color: #d92d20; }
.wl-follow-sm { font-size: 12px; padding: 3px 10px; }
.wl-post-head .wl-follow { margin-left: auto; }
.wl-post-head .wl-post-group + .wl-follow { margin-left: 0; }
.wl-proj-contributor-wrap { display: inline-flex; align-items: center; gap: 7px; }
.wl-repo-btn, .wl-title-btn, .wl-act-btn { background: none; border: 0; padding: 0; font: inherit; color: var(--link); cursor: pointer; text-align: left; overflow-wrap: anywhere; }
.wl-repo-btn:hover, .wl-title-btn:hover, .wl-act-btn:hover { text-decoration: underline; }
.wl-act-btn { color: var(--text); font-weight: 600; font-size: 14px; }
.wl-title-btn { font-weight: 700; }
.wl-featured-thumb-btn { display: block; width: 100%; margin: 0 0 12px; padding: 0; border: 0; background: none; cursor: pointer; }
.wl-featured-thumb-btn img { display: block; width: 100%; height: 150px; object-fit: cover; }
.wl-follow-hint { padding: 12px 16px; border-top: 1px solid var(--border-faint); }
.wl-trend { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; width: 100%; box-sizing: border-box; background: transparent; border: 0; border-top: 1px solid var(--border-faint); padding: 10px 16px; font: inherit; color: var(--text); cursor: pointer; text-align: left; }
.wl-trend:first-of-type { border-top: 0; }
.wl-trend:hover { background: var(--blue-wash); }
.wl-trend-tag { font-weight: 700; font-size: 14.5px; overflow-wrap: anywhere; }
.wl-trend-count { font-size: 12px; color: var(--muted); white-space: nowrap; flex: none; }
.wl-tag-banner { margin: 0; padding: 10px 16px; background: var(--blue-wash); border-top: 1px solid var(--border-faint); font-size: 13.5px; color: var(--text); }
.wl-tag-clear { background: none; border: 0; padding: 0; font: inherit; font-size: 13px; font-weight: 700; color: var(--link); cursor: pointer; }
.wl-tag-clear:hover { text-decoration: underline; }
.wl-feed-note { padding: 10px 16px 14px; margin: 0; }
.wl-attach-row { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
/* tabs */
.wl-tabs { display: flex; gap: 6px; padding: 0 16px 14px; flex-wrap: wrap; }
.wl-tab { border: 1px solid var(--border-soft); background: var(--surface); color: var(--text-2); border-radius: 999px; padding: 7px 14px; font-size: 13px; font-weight: 700; cursor: pointer; font-family: inherit; }
.wl-tab.active { background: var(--heading); color: var(--surface); border-color: var(--heading); }
/* composer */
.wl-composer .wl-card-pad { display: flex; flex-direction: column; }
.wl-composer h4 { order: 0; }
.wl-composer-note { order: 1; }
.wl-mode-row { order: 2; display: flex; gap: 6px; flex-wrap: wrap; margin: 0 0 10px; }
/* Wall mode: body first, title optional below it, group pickers hidden.
   Group mode: pickers, then title, then body — exactly as before. */
.wl-mode-wall .wl-body-wrap { order: 3; }
.wl-mode-wall .wl-f-title { order: 4; }
.wl-mode-wall .wl-grouppick, .wl-mode-wall .wl-f-secsel { display: none; }
.wl-mode-group .wl-grouppick { order: 3; }
.wl-mode-group .wl-f-secsel { order: 4; }
.wl-mode-group .wl-f-title { order: 5; }
.wl-mode-group .wl-body-wrap { order: 6; }
.wl-attach-row { order: 7; }
.wl-attach-note { order: 8; }
.wl-attach-note:empty { display: none; }
.wl-post-row { order: 9; display: flex; gap: 8px; flex-wrap: wrap; }
.wl-body-wrap { position: relative; }
.wl-body-wrap .wl-input { margin-bottom: 10px; }
/* @mention autocomplete under the composer / reply box */
.wl-mention-list { position: absolute; left: 0; top: calc(100% - 8px); z-index: 6; min-width: 200px; max-width: 100%; background: var(--surface); border: 1px solid var(--border-soft); box-sizing: border-box; }
.wl-mention-opt { display: block; width: 100%; box-sizing: border-box; background: transparent; border: 0; border-top: 1px solid var(--border-faint); padding: 8px 10px; font: inherit; font-size: 14px; font-weight: 700; color: var(--text); cursor: pointer; text-align: left; }
.wl-mention-opt:first-child { border-top: 0; }
.wl-mention-opt:hover, .wl-mention-opt.active { background: var(--blue-wash); }
/* social post cards: body excerpt, image, Like / Comments / Share */
.wl-post-body { font-size: 14.5px; color: var(--text-2); line-height: 1.55; margin: 6px 0 0; overflow-wrap: anywhere; }
.wl-post-img { display: block; margin-top: 10px; }
.wl-post-img img { display: block; width: 100%; height: 220px; object-fit: cover; border: 1px solid var(--border-soft); box-sizing: border-box; }
.wl-actions { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--border-faint); }
.wl-action-btn { border: 1px solid var(--border-soft); background: var(--surface); color: var(--text-2); border-radius: 999px; padding: 6px 14px; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; }
.wl-action-btn:hover { background: var(--blue-wash); }
.wl-action-btn:disabled { opacity: .6; cursor: default; }
.wl-like-btn.liked { color: var(--link); border-color: var(--link); background: var(--blue-wash); }
/* inline comments */
.wl-thread { margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--border-faint); }
.wl-comment { display: flex; gap: 10px; padding: 8px 0; border-top: 1px solid var(--border-faint); }
.wl-comment:first-child { border-top: 0; padding-top: 2px; }
.wl-av-sm { width: 24px; height: 24px; }
.wl-comment-main { flex: 1; min-width: 0; }
.wl-comment-head { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.wl-comment-body { font-size: 14px; color: var(--text-2); line-height: 1.5; margin: 3px 0 0; overflow-wrap: anywhere; white-space: pre-wrap; }
.wl-reply-row { display: flex; gap: 8px; align-items: flex-start; margin-top: 10px; }
.wl-reply-wrap { position: relative; flex: 1; min-width: 0; }
.wl-reply-body { display: block; width: 100%; box-sizing: border-box; background: var(--input-bg); color: var(--text); border: 1px solid var(--border-soft); padding: 8px 10px; font: inherit; font-size: 14px; margin: 0; resize: vertical; }
.wl-reply-body:focus { outline: 2px solid var(--line); outline-offset: 0; }
.wl-reply-btn { flex: none; }
/* profile follow + clickable stats + people lists */
.wl-profile-follow { margin-top: 12px; }
.wl-profile-hint { padding: 10px 0 0; border-top: 0; }
.wl-stat-btn { background: transparent; border: 0; font: inherit; color: inherit; cursor: pointer; padding: 10px 2px; text-align: center; }
.wl-stat-btn:hover b, .wl-stat-btn:hover span { color: var(--link); }
.wl-people-back { margin: 0; padding: 4px 16px 10px; }
/* Project Fork wall: summary, filters, square Fork/Original chips */
.wl-proj-summary { margin: 0; padding: 0 16px 12px; font-size: 13.5px; color: var(--text-2); }
.wl-proj-filters { padding-bottom: 6px; }
.wl-proj-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.wl-proj-badge { flex: none; font-family: "Share Tech Mono", monospace; font-size: 10.5px; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); border: 1px solid var(--border-soft); border-radius: 0; padding: 2px 8px; }
.wl-proj-badge.is-fork { color: var(--link); border-color: var(--link); background: var(--blue-wash); }
.wl-proj-from { margin-top: 4px; overflow-wrap: anywhere; }
.wl-proj-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
.wl-proj-confirm-q { font-size: 13.5px; color: var(--text-2); }
.wl-proj-forked { font-size: 13.5px; color: var(--text-2); }
.wl-proj-error { color: var(--link); }
/* In-wall project view: card opens here, never github.com */
.wl-proj { cursor: pointer; }
.wl-proj:hover { background: var(--blue-wash); }
.wl-proj-open { background: none; border: 0; padding: 0; font: inherit; color: var(--link); cursor: pointer; text-align: left; }
.wl-proj-open:hover { text-decoration: underline; }
.wl-proj-parent { overflow-wrap: anywhere; }
.wl-proj-detail-head { border-top: 0; cursor: default; }
.wl-proj-detail-head:hover { background: transparent; }
.wl-proj-detail-name { font-weight: 700; font-size: 19px; color: var(--heading); overflow-wrap: anywhere; }
.wl-proj-meta-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px 14px; margin-top: 14px; }
.wl-proj-meta-item { min-width: 0; }
.wl-proj-meta-label { display: block; font-family: "Share Tech Mono", monospace; font-size: 10.5px; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); }
.wl-proj-meta-value { display: block; font-size: 14px; font-weight: 700; color: var(--text); margin-top: 2px; overflow-wrap: anywhere; }
.wl-proj-topics { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.wl-proj-topic { font-family: "Share Tech Mono", monospace; font-size: 11.5px; color: var(--link); border: 1px solid var(--border-soft); background: var(--blue-wash); border-radius: 999px; padding: 2px 10px; overflow-wrap: anywhere; }
.wl-proj-detail-actions { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-top: 14px; }
.wl-proj-detail-actions .wl-proj-actions { margin-top: 0; }
.wl-proj-gh-link { font-size: 12.5px; color: var(--muted); }
.wl-proj-block { padding: 14px 16px; border-top: 1px solid var(--border-faint); min-width: 0; }
.wl-proj-block-h { margin: 0 0 10px; font-family: "Rajdhani", sans-serif; font-weight: 700; font-size: 14px; letter-spacing: 2px; text-transform: uppercase; color: var(--heading); }
.wl-readme { font-size: 14.5px; color: var(--text-2); line-height: 1.6; overflow-wrap: anywhere; min-width: 0; }
.wl-readme h1, .wl-readme h2, .wl-readme h3, .wl-readme h4, .wl-readme h5, .wl-readme h6 { color: var(--heading); line-height: 1.3; margin: 18px 0 8px; }
.wl-readme h1 { font-size: 22px; } .wl-readme h2 { font-size: 19px; } .wl-readme h3 { font-size: 16.5px; }
.wl-readme p, .wl-readme ul, .wl-readme ol, .wl-readme blockquote { margin: 0 0 10px; }
.wl-readme img { max-width: 100%; height: auto; }
.wl-readme pre { overflow-x: auto; background: var(--blue-wash); border: 1px solid var(--border-soft); padding: 10px 12px; font-size: 12.5px; line-height: 1.5; }
.wl-readme code { font-family: "Share Tech Mono", monospace; font-size: .92em; overflow-wrap: anywhere; }
.wl-readme pre code { overflow-wrap: normal; }
.wl-readme table { display: block; overflow-x: auto; border-collapse: collapse; margin: 0 0 10px; }
.wl-readme th, .wl-readme td { border: 1px solid var(--border-soft); padding: 6px 10px; text-align: left; }
.wl-readme blockquote { border-left: 3px solid var(--line); padding-left: 12px; color: var(--muted); }
.wl-readme hr { border: 0; border-top: 1px solid var(--border-soft); margin: 16px 0; }
.wl-readme-plain { white-space: pre-wrap; overflow-wrap: anywhere; font-family: "Share Tech Mono", monospace; font-size: 12.5px; line-height: 1.55; color: var(--text-2); max-height: 480px; overflow-y: auto; margin: 0; }
.wl-proj-commit { padding: 8px 0; border-top: 1px solid var(--border-faint); }
.wl-proj-commit:first-of-type { border-top: 0; padding-top: 0; }
.wl-proj-commit-msg { display: block; font-size: 14px; font-weight: 600; color: var(--text); overflow-wrap: anywhere; }
.wl-proj-commit-meta { display: block; }
.wl-proj-release { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 8px 0; border-top: 1px solid var(--border-faint); }
.wl-proj-release:first-of-type { border-top: 0; padding-top: 0; }
.wl-proj-release-name { font-weight: 700; font-size: 14.5px; overflow-wrap: anywhere; }
.wl-proj-contributors { display: flex; flex-wrap: wrap; gap: 8px 14px; }
.wl-proj-contributor { display: inline-flex; align-items: center; gap: 7px; font-size: 13.5px; font-weight: 700; text-decoration: none; }
.wl-proj-contributor:hover { text-decoration: underline; }
/* People lists: Straight | Degrees toggle + CTPENN-styled nodal view.
   Degree colours are the CTPENN ring colours, theme variables where
   the theme defines them, CTPENN defaults otherwise. */
.wl-people-toggle { padding-bottom: 10px; }
.wl-deg-wrap { padding: 0 16px 14px; }
.wl-deg-stage { position: relative; overflow: hidden; border: 1px solid var(--border-soft); background: var(--surface); }
.wl-deg-stage:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }
.wl-deg-svg { display: block; width: 100%; height: auto; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.wl-deg-stage.wl-deg-grabbing .wl-deg-svg { cursor: grabbing; }
.wl-deg-controls { position: absolute; top: 8px; right: 8px; z-index: 2; display: flex; align-items: center; gap: 4px; padding: 4px; background: var(--surface); border: 1px solid var(--border-soft); }
.wl-deg-zoom-readout { min-width: 46px; text-align: center; font-family: "Share Tech Mono", monospace; font-size: 12.5px; color: var(--muted); }
.wl-deg-reset-btn:disabled { opacity: .45; cursor: default; }
.wl-deg-guide { fill: none; stroke: var(--border-soft); stroke-width: 1; stroke-dasharray: 3 5; }
.wl-deg-ring-label { font-family: "Share Tech Mono", monospace; font-size: 10.5px; letter-spacing: .14em; text-transform: uppercase; fill: var(--muted); }
.wl-deg-edge { stroke: var(--line); stroke-width: 1.2; opacity: .55; }
.wl-deg-edge-2 { opacity: .35; }
.wl-deg-node a { cursor: pointer; outline: none; }
.wl-deg-node a:focus-visible .wl-deg-disc { stroke: var(--link); stroke-width: 4; }
.wl-deg-disc { stroke-width: 2.5; }
.wl-deg-you .wl-deg-disc { fill: var(--blue-wash); stroke: var(--link); }
.wl-deg-d1 .wl-deg-disc { fill: var(--degree-1-bg, #1b3a17); stroke: var(--degree-1, #4ADE80); }
.wl-deg-d2 .wl-deg-disc { fill: var(--degree-2-bg, #3a2605); stroke: var(--degree-2, #F5B544); }
.wl-deg-following-ring { fill: none; stroke: var(--heading); stroke-width: 2; opacity: .85; }
.wl-deg-label { font-family: "Rajdhani", sans-serif; font-weight: 700; font-size: 12.5px; fill: var(--text); }
.wl-deg-you .wl-deg-label { font-size: 14px; fill: var(--heading); }
.wl-deg-d2 .wl-deg-label { font-size: 11.5px; fill: var(--text-2); }
.wl-deg-legend { display: flex; flex-wrap: wrap; gap: 8px 16px; margin: 10px 0 0; font-size: 12.5px; color: var(--muted); }
.wl-deg-key { display: inline-flex; align-items: center; gap: 6px; }
.wl-deg-dot { width: 11px; height: 11px; border-radius: 50%; border: 2px solid; box-sizing: border-box; flex: none; }
.wl-deg-key-you { background: var(--blue-wash); border-color: var(--link); }
.wl-deg-key-d1 { background: var(--degree-1-bg, #1b3a17); border-color: var(--degree-1, #4ADE80); }
.wl-deg-key-d2 { background: var(--degree-2-bg, #3a2605); border-color: var(--degree-2, #F5B544); }
.wl-deg-note { margin-top: 8px; }
.wl-deg-zoom-btn { min-width: 36px; }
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
/* The gate: signed-out wall is a sign-in screen, nothing else. */
.wl-gate { max-width: 560px; margin: 28px auto; }
.wl-gate .wl-card-pad { padding: 28px; }
.wl-gate-kick { font-family: "Share Tech Mono", monospace; font-size: 11px; letter-spacing: .22em; text-transform: uppercase; color: var(--heading); margin: 0 0 8px; }
.wl-gate .wl-lede { margin: 0 0 10px; }
.wl-gate .btn { margin-top: 10px; }
.wl-gate-out { margin-top: 16px; }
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
