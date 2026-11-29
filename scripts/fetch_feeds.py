#!/usr/bin/env python3
"""Fetch FIN-DSP syndication feeds and write data/syndication.json.

Reads data/feeds.yaml (area -> feeds with rss urls), fetches each feed,
extracts title + short excerpt + link + date + source, and writes
data/syndication.json grouped by area. Excerpt + link only: the excerpt is
the feed's own description/summary, stripped of HTML and capped at 200
words. Nothing here republishes full text.

Run from the repo root: python3 scripts/fetch_feeds.py
Designed to run in GitHub Actions twice daily; also runnable by hand.
"""
import html
import json
import os
import re
import sys
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

import requests
import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FEEDS_YAML = os.path.join(ROOT, "data", "feeds.yaml")
OUT_JSON = os.path.join(ROOT, "data", "syndication.json")

UA = {"User-Agent": "FIN-DSP feed fetcher (https://fin-dsp.github.io/)"}
PER_FEED = 5
MAX_WORDS = 200


def clean_text(s):
    if not s:
        return ""
    # strip HTML tags, unescape entities, collapse whitespace
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s)
    s = re.sub(r"\s+", " ", s).strip()
    words = s.split()
    if len(words) > MAX_WORDS:
        s = " ".join(words[:MAX_WORDS]) + " …"
    return s


def parse_date(s):
    if not s:
        return None
    s = s.strip()
    try:
        dt = parsedate_to_datetime(s)
        if dt is None:
            return None
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt
    except Exception:
        pass
    for fmt in ("%Y-%m-%dT%H:%M:%S%z", "%Y-%m-%dT%H:%M:%SZ",
                "%Y-%m-%dT%H:%M:%S", "%Y-%m-%d"):
        try:
            dt = datetime.strptime(s, fmt)
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            return dt
        except Exception:
            continue
    return None


def find_text(el, names):
    for n in names:
        child = el.find(n)
        if child is not None and child.text:
            return child.text.strip()
    return ""


def parse_feed(xml_bytes):
    """Return a list of items: {title, link, excerpt, date}."""
    try:
        root = ET.fromstring(xml_bytes)
    except ET.ParseError:
        return []
    items = []
    # RSS: channel/item ; Atom: entry (with namespace)
    ns = {"atom": "http://www.w3.org/2005/Atom"}
    for item in root.findall(".//item"):
        title = find_text(item, ["title"])
        link = find_text(item, ["link"])
        desc = find_text(item, ["description", "content:encoded"])
        date = find_text(item, ["pubDate", "dc:date"])
        if title and link:
            items.append({"title": title, "link": link,
                          "excerpt": clean_text(desc),
                          "date": date})
    if not items:
        for entry in root.findall(".//atom:entry", ns):
            title = find_text(entry, ["atom:title"])
            link_el = entry.find("atom:link", ns)
            link = ""
            if link_el is not None:
                link = link_el.get("href", "") or ""
                if not link:
                    link = find_text(entry, ["atom:link"])
            desc = find_text(entry, ["atom:summary", "atom:content"])
            date = find_text(entry, ["atom:published", "atom:updated"])
            if title and link:
                items.append({"title": title, "link": link,
                              "excerpt": clean_text(desc),
                              "date": date})
    return items


def main():
    with open(FEEDS_YAML) as f:
        feeds = yaml.safe_load(f)
    out = {}
    failures = []
    total_items = 0
    for area, meta in feeds.items():
        area_items = []
        for feed in meta.get("feeds", []):
            rss = feed["rss"]
            try:
                r = requests.get(rss, headers=UA, timeout=20)
                if r.status_code != 200:
                    failures.append((feed["name"], rss, "HTTP %s" % r.status_code))
                    continue
                items = parse_feed(r.content)
                for it in items[:PER_FEED]:
                    dt = parse_date(it["date"])
                    area_items.append({
                        "title": it["title"],
                        "link": it["link"],
                        "excerpt": it["excerpt"],
                        "date": dt.isoformat() if dt else it["date"],
                        "source": feed["name"],
                        "source_site": feed.get("site", ""),
                    })
            except Exception as e:
                failures.append((feed["name"], rss, str(e)))
        area_items.sort(key=lambda x: x["date"] or "", reverse=True)
        out[area] = {
            "title": meta["title"],
            "desc": meta["desc"],
            "feeds": [{"name": f["name"], "publisher": f.get("publisher", ""),
                       "site": f.get("site", ""), "rss": f["rss"]}
                      for f in meta.get("feeds", [])],
            "items": area_items,
        }
        total_items += len(area_items)
    with open(OUT_JSON, "w") as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
    print("areas: %d  feeds: %d  items: %d  failures: %d"
          % (len(out), sum(len(m.get("feeds", [])) for m in feeds.values()),
             total_items, len(failures)))
    for name, rss, why in failures:
        print("FAILED %s (%s): %s" % (name, rss, why))
    return 0


if __name__ == "__main__":
    sys.exit(main())
