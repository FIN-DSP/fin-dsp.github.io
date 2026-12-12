#!/usr/bin/env python3
"""Generate local article pages for FIN-DSP syndication items.

Reads data/syndication.json (391 items across 12 areas) and writes one
Hugo page per unique story to content/syndication/<slug>.md, so the area
cards can link titles to OUR article page (the golden article format)
instead of straight out to the source.

Slug scheme — identical to the CTP Magazine (tools/fetch-feeds.py
slugify, and static/js/articles.js): title words, first 60 chars, plus
the first 8 hex of the md5 of the RAW article link. The area template
(layouts/syndication/area.html) derives the same slug in Hugo, so the
two must never drift apart: change one, change the other.

The fetcher (scripts/fetch_feeds.py) runs this script automatically at
the end of a successful fetch (best-effort, via subprocess), so new
items get pages without a manual step. A manual re-run still works the
same way (it only writes missing/changed files, and never deletes).

Usage:
  python3 scripts/generate_syndication_pages.py
"""
import hashlib
import html
import json
import re
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def slugify(title, link):
    """Stable, readable slug: title words + short hash of the article URL.
    The hash uses the raw link, matching the Magazine's on-disk slugs."""
    base = re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')
    base = re.sub(r'-+', '-', base)[:60].strip('-')
    if not base:
        base = 'story'
    h = hashlib.md5(link.encode('utf-8')).hexdigest()[:8]
    return f'{base}-{h}'


def yq(value):
    """YAML double-quoted scalar (JSON quoting is valid YAML)."""
    return json.dumps(value, ensure_ascii=False)


def area_label(area_key):
    """Human area name from the area page's own front matter title."""
    page = ROOT / 'content' / 'syndication' / f'{area_key}.md'
    m = re.search(r'^title:\s*"([^"]+)"', page.read_text(), re.M)
    return m.group(1) if m else area_key


def byline_date(iso):
    try:
        return datetime.fromisoformat(iso).strftime('%B %-d, %Y')
    except ValueError:
        return iso[:10]


def render_page(item, area_key, label):
    title = item['title']
    link = item['link']
    source = item['source']
    site = item.get('source_site') or link
    excerpt = item.get('excerpt') or ''
    fm = [
        '---',
        f'title: {yq(title)}',
        f'date: {yq(item.get("date") or "")}',
        f'publisher: {yq(source)}',
        f'area: {yq(area_key)}',
        'class: "EXCERPT + LINK"',
        f'original_url: {yq(link)}',
        f'site: {yq(site)}',
        # Teaser is the listing preview: single line, paragraphs joined.
        f'teaser: {yq(" ".join(excerpt.split()))}',
        'draft: false',
    ]
    # Image fields, when the fetcher has attached one (none yet — the
    # image log is empty and the workflow has not run).
    if item.get('image'):
        fm.append(f'image: {yq(item["image"])}')
        fm.append(f'image_credit: {yq(item.get("image_credit") or "")}')
        fm.append(f'image_license: {yq(item.get("image_license") or "")}')
        fm.append(f'image_source_url: {yq(item.get("image_source_url") or "")}')
        fm.append(f'image_source_label: {yq(item.get("image_source_label") or "")}')
    fm.append('---')
    # Body: one <p> per paragraph of the excerpt (the fetcher preserves
    # the XML's paragraph breaks as "\n\n"). A legacy single-string
    # excerpt with no breaks renders as one <p>, as before.
    paras = [p for p in excerpt.split('\n\n') if p.strip()]
    if not paras and excerpt.strip():
        paras = [excerpt.strip()]
    body_paras = ''.join(f'<p>{html.escape(p)}</p>\n\n' for p in paras)
    body = (
        f'<p class="synd-byline">From <a href="{html.escape(site)}">'
        f'{html.escape(source)}</a> &middot; {byline_date(item.get("date") or "")}'
        f' &middot; via {html.escape(label)}</p>\n\n'
        + body_paras +
        f'<p class="synd-source">Originally published by '
        f'<a href="{html.escape(site)}">{html.escape(source)}</a>. '
        f'Read the full story at <a href="{html.escape(link)}">'
        f'{html.escape(source)}</a>.</p>\n'
    )
    return '\n'.join(fm) + '\n\n' + body


def main():
    data = json.loads((ROOT / 'data' / 'syndication.json').read_text())
    out_dir = ROOT / 'content' / 'syndication'
    out_dir.mkdir(parents=True, exist_ok=True)

    written = 0
    unchanged = 0
    seen = {}
    items_total = 0
    for area_key, area in sorted(data.items()):
        label = area_label(area_key)
        for item in area.get('items', []):
            items_total += 1
            slug = slugify(item['title'], item['link'])
            if slug in seen and seen[slug] != item['link']:
                print(f'COLLISION: {slug} for two different links', file=sys.stderr)
                sys.exit(1)
            seen[slug] = item['link']
            path = out_dir / f'{slug}.md'
            content = render_page(item, area_key, label)
            if path.exists() and path.read_text() == content:
                unchanged += 1
                continue
            path.write_text(content)
            written += 1

    print(f'items: {items_total}  unique pages: {len(seen)}  '
          f'written: {written}  unchanged: {unchanged}')


if __name__ == '__main__':
    main()
