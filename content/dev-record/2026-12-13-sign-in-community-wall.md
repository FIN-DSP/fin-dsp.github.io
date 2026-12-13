---
title: "GitHub sign-in, per-app community forums, My Wall, library at 2,113 tracks"
date: 2026-12-13
summary: "Sign-in works end to end and lands on My Wall; Renoise, OpenMPT and MilkyTracker each have their own forum page, discussions repo and attachments repo; library grew to 2,113 tracks."
---

- Sign-in fixed end to end: GitHub auth-code flow with PKCE, token exchange through a Cloudflare Worker. Sign in sits top-right on every page and lands on My Wall. No new account, no new password.
- Community hub live at /community/. Each app has its own space, structured per app: Renoise at /community/renoise/ with 16 sections, OpenMPT at /community/openmpt/ with 13, MilkyTracker at /community/milkytracker/ with 9. GitHub caps a repo at 25 discussion categories, so each app has its own discussions repo and its own attachments repo, outside the main site repo.
- Forum sections mirror each app's own community boards. Renoise adds a Themes section for uploading themes.
- Composer on the wall and in the forums: square logo then app name group picker, section picker shows only the picked app's sections, file attachments upload to the app's offsite attachments repo and the post carries the link. A new post lands visibly in its forum section.
- Section cards labeled with the app logo and a square icon for what the category is about. Similar categories use the same icon across apps.
- My Wall live: profile, My Groups, composer, conversations merged across the app repos, activity, work, contributions calendar.
- Contrast fixes: primary buttons and masthead sign-in controls readable in all 72 themes.
- Library: 106 modules pulled in; 2,113 tracks total.
- Wall expansion underway: notifications bell, track posts with inline player, feed filters, group unread badges, developers to discover, trending topics, releases in the feed, profile stats, Featured FIN-DSP Project at the top of the wall.
