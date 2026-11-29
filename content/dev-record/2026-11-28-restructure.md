---
title: "Restructure: three lanes, Syndication, Signal Flow, Dev Record"
date: 2026-11-28
summary: "Home changed to landing page; GitHub Discovery and Syndication moved to own pages; 95 feeds across 12 areas; Signal Flow and Dev Record added."
---

- Legal page updated. Site tagline updated.
- Syndication rule: title + excerpt under 200 words + link back. Images not re-hosted. Takedown covers news items.
- Home changed to landing page (brand + Featured module). GitHub Discovery moved to /discovery.html, categories as filters. Syndication moved to /syndication.html with 11 area pages, 81 feeds. Signal Flow blog added.
- Visual area added: 14 feeds. Syndication total: 95 feeds, 12 areas.
- Feed list: YAML (data/feeds.yaml). Fetched items: JSON (data/syndication.json). Fetch script: scripts/fetch_feeds.py. Twice-daily refresh via GitHub Actions workflow (added through GitHub web UI).
- Dev Record added.
- Discovery runs twice daily.
