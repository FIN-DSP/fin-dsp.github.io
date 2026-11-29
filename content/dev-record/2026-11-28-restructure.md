---
title: "Restructure: three lanes, Syndication, Signal Flow, Dev Record"
date: 2026-11-28
summary: "Home is now a landing page; GitHub Discovery and Syndication are their own lanes; 95 feeds across 12 areas; Signal Flow and Dev Record launched."
---

- Legal page and site tagline updated for the news aggregator role: syndicated news carried as title + excerpt under 200 words + link back, every feed vetted, no re-hosted commercial images, takedown covers news items.
- Restructure: home is a small landing page (brand + Featured module). GitHub Discovery is its own page (/discovery.html) with categories as filters. Syndication is its own hub (/syndication.html) with 11 area pages and 81 feeds. Signal Flow blog launched.
- Visual area added: 14 feeds for VJ and live visuals. Syndication total is now 95 feeds across 12 areas.
- Feed list stored as YAML (data/feeds.yaml); fetched items stored as JSON (data/syndication.json). Fetch script at scripts/fetch_feeds.py. Twice-daily refresh runs through a GitHub Actions workflow (added through the GitHub web UI).
- Dev Record launched: the flat technical record of site development, one entry per significant day.
- Discovery runs twice daily.
