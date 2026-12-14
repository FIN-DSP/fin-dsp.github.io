---
title: "GitHub sign-in, per-app portals, social wall, Discovery in-wrapper, library at 2,143 tracks"
date: 2026-12-13
summary: "Sign-in live and landing on My Wall; per-app forums and portals, social wall, Project Forks and Degrees view, Discovery in-wrapper at 351 projects, library at 2,143 tracks."
---

- Sign-in fixed end to end: GitHub auth-code flow with PKCE, token exchange through a Cloudflare Worker. Sign in sits top-right on every page and lands on My Wall. No new account, no new password.
- Community hub live at /community/. Each app has its own space, structured per app: Renoise at /community/renoise/ with 16 sections, OpenMPT at /community/openmpt/ with 13, MilkyTracker at /community/milkytracker/ with 9. GitHub caps a repo at 25 discussion categories, so each app has its own discussions repo and its own attachments repo, outside the main site repo.
- Forum sections mirror each app's own community boards. Renoise adds a Themes section for uploading themes.
- Comments included for some of the audio software: per-app comment and discussion sections live in the Renoise, OpenMPT, MilkyTracker, SunVox, Furnace and WaveTracker portals, public-readable signed out, sign-in to post.
- Composer on the wall and in the forums: square logo then app name group picker, section picker shows only the picked app's sections, file attachments upload to the app's offsite attachments repo and the post carries the link. A new post lands visibly in its forum section.
- Section cards labeled with the app logo and a square icon for what the category is about. Similar categories use the same icon across apps.
- My Wall live: profile, My Groups, composer, conversations merged across the app repos, activity, work, contributions calendar.
- Contrast fixes: primary buttons and masthead sign-in controls readable in all 72 themes.
- Library: 106 modules pulled in; 2,113 tracks total.
- Wall expansion underway: notifications bell, track posts with inline player, feed filters, group unread badges, developers to discover, trending topics, releases in the feed, profile stats, Featured FIN-DSP Project at the top of the wall.
- Evening: wall became a social layer — post to your own wall, following feed, likes, inline comments, share, @mentions with autocomplete, image and track posts.
- Portal UI shipped: each app portal merges around its forum with its own look below the site masthead; Featured FIN-DSP Project top-right; outside-site sidebars do not carry into portals.
- Portal hero assets: Renoise preview artwork restored; OpenMPT and MilkyTracker heroes from real screenshots; 216 theme-matched variants across 72 themes, cover-crop only. SVG pattern-grid artwork preserved on record.
- Member gate: forums public-readable signed out, sign-in to post; wall and profiles gated behind sign-in. Legal page gained a trademark disclaimer.
- Player persistence site-wide: navigation no longer kills the masthead mod player, including My Wall.
- SunVox, Furnace and WaveTracker portals live, each with its own discussions and attachments repos and sections matched to their community boards. MilkyTracker gained a Milky Tracker Dev section.
- Project Forks dashboard inside the wall; Following/Followers Straight | Degrees toggle with CTPENN-styled nodal view, zoom/pan/reset, nodes open profiles inside the site.
- Follow reachable from profiles, feed, comments, releases, Discover, people lists, project owners and contributors; two-step unfollow.
- Discovery built into the site wrapper: project detail, README, commits, contributors and downloadable releases without leaving FIN-DSP. Discovery at 351 projects; GitHub card images given a dark treatment in every theme.
- Sign-in bug fixed: masthead button handler passed the click event as the return destination; storage fallback chain added.
- Library at 2,143 tracks after 30 verified classics pulled in.
- Open-source community code synced to FIN-DSP/fin-dsp-community and ctp-eos/fin-dsp-community: generic portal code only, no site navigation, headers or identifiers.
- Structure decision: only conventional computer trackers in tracker groups; compositional environments (Psycle, Buzz, BespokeSynth, SunVox) and hardware trackers get their own sections.
- Comments on the audio software pages: giscus comment sections added under every tracker summary page and every tracker portal, backed by GitHub Discussions in FIN-DSP/fin-dsp-comments, lazy-loaded, with a scheduled moderation sweep for rude or spam comments.
