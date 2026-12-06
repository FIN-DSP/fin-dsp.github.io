# Cafe web-UI steps — FIN-DSP syndication workflow

The syndication image hook (scripts/fetch_feeds.py, pushed Dec 6, 2026)
does nothing in production until this workflow file exists on GitHub.
The API token 404s on workflow paths, so this is a web-UI job.

## Add the workflow file

1. Open https://github.com/FIN-DSP/fin-dsp.github.io in the browser.
2. Click **Add file → Create new file**.
3. Filename: `.github/workflows/fetch-feeds.yml`
4. Paste the ENTIRE contents of the local file
   `.github/workflows/fetch-feeds.yml` in this repo (same directory as
   this doc). Do not retype it — copy/paste the whole file.
5. Click **Commit changes** (commit directly to `main`).
6. Go to the **Actions** tab → **Fetch syndication feeds** → **Run
   workflow** → **Run workflow**, to force the first run immediately
   instead of waiting for 00:00/12:00 UTC.

## What the first run does

- Fetches all 95 feeds in `data/feeds.yaml` (12 areas).
- Attempts images for items with no logged decision, up to 60
  attempts per run (IMAGE_CAP in scripts/fetch_feeds.py). Cap-skipped
  items are logged and retried on the next run, so full coverage of
  the ~391 existing items takes several runs — that is by design.
- Commits `data/syndication.json`, `data/syndication-image-log.json`
  and `static/assets/syndication/` back to main, then dispatches the
  Hugo deploy workflow.

## Verify after the first run

- Actions log ends with an `images: attempted … attached …` line.
- `data/syndication.json` on main carries `image` fields on items.
- Area pages (e.g. https://fin-dsp.github.io/syndication/publications.html)
  show 140×105 thumbnails with a visible credit line under them.
- Items with no image render exactly as before (text card, no empty box).

## If the run fails

- `ModuleNotFoundError: requests / yaml / PIL` → the `pip install
  requests pyyaml Pillow` step is missing or did not run. It is
  required: fetch_feeds.py is NOT stdlib-only.
- Image attempts all `failed` → same cause (Pillow missing makes the
  downloader raise; items stay text cards, the fetch itself still
  succeeds).
- No commit / no deploy → check the commit step's git-add line
  stages all three paths: `data/syndication.json
  data/syndication-image-log.json static/assets/syndication/`.
