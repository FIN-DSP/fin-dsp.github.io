#!/usr/bin/env python3
"""Fetch FIN-DSP syndication feeds and write data/syndication.json.

Reads data/feeds.yaml (area -> feeds with rss urls), fetches each feed,
extracts title + short excerpt + link + date + source, and writes
data/syndication.json grouped by area. Excerpt + link only: the excerpt is
the feed's own description/summary, stripped of HTML and capped at 200
words. Nothing here republishes full text.

IMAGES (Dec 6, 2026): every item gets an image attempt at fetch time.
Cleared images first — Wikimedia Commons public domain / CC0 only, with
a deterministic relevance score against the item title + area before
download (a failed candidate tries the next one, max 3; if none passes
the item stays a text card). NASA own-images are the fallback for
space topics only, same gate. Only when no cleared candidate passes do
we fall back to the feed entry's own image (never when the scorer
errored — then we do not know a cleared candidate would not have
passed), downloaded and stored in-repo — never hotlinked — with a
visible credit naming the source. Outcomes are recorded in data/syndication-image-log.json, so a
decided item is never re-searched on later runs; cap-skipped items ARE
logged, so they are retried on the next run instead of vanishing.

Images are stored in static/assets/syndication/<slug>/<file>.jpg
(max 600 px wide) and served from the site itself:
    /assets/syndication/<slug>/<file>.jpg

Run from the repo root: python3 scripts/fetch_feeds.py
Designed to run in GitHub Actions twice daily; also runnable by hand.
NOT stdlib-only: requests + PyYAML + Pillow (see the workflow file).

After writing data/syndication.json, this runs
scripts/generate_syndication_pages.py (best-effort, subprocess) so new
items get local article pages automatically; a generator failure is
logged and never breaks the fetch or changes its exit status.
"""
import hashlib
import html
import json
import os
import re
import subprocess
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

import requests
import yaml

try:
    from PIL import Image
    _PIL_OK = True
except Exception:  # noqa: BLE001 - Pillow missing in Actions until pip install
    Image = None
    _PIL_OK = False

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FEEDS_YAML = os.path.join(ROOT, "data", "feeds.yaml")
OUT_JSON = os.path.join(ROOT, "data", "syndication.json")
IMAGE_LOG_PATH = os.path.join(ROOT, "data", "syndication-image-log.json")
IMAGE_STORE_DIR = os.path.join(ROOT, "static", "assets", "syndication")

UA = {"User-Agent": "FIN-DSP feed fetcher (https://fin-dsp.github.io/)"}
IMG_UA = {"User-Agent": "FIN-DSP/1.0 (syndication image fetcher; contact info@ctp-energy.com)"}
COMMONS_API = "https://commons.wikimedia.org/w/api.php"
NASA_API = "https://images-api.nasa.gov/search"
PER_FEED = 5
MAX_WORDS = 200

# Image attempt budget per run (same as the Magazine hook). Cap-skipped
# items are logged, so the next run retries them.
IMAGE_CAP = 60
MAX_IMAGE_WIDTH = 600
MAX_ORIGINAL_BYTES = 12_000_000
MAX_PIXELS = 60_000_000
ACCEPTED_LICENSES = {"public domain", "cc0"}

STOPWORDS = {
    "a", "an", "the", "and", "or", "of", "to", "in", "on", "for", "with",
    "by", "at", "from", "is", "are", "was", "were", "be", "been", "it",
    "its", "this", "that", "these", "those", "as", "but", "not", "no",
    "new", "more", "how", "why", "what", "when", "could", "would", "can",
    "may", "might", "than", "then", "after", "before", "over", "under",
    "into", "about", "between", "says", "say", "said", "report", "study",
    "finds", "found", "shows", "show", "reveals", "first", "next", "just",
    "also", "here", "there", "their", "his", "her", "our", "your", "one",
    "two", "three", "per", "via", "using", "used", "use", "among",
    "el", "la", "los", "las", "de", "del", "en", "un", "una", "et", "le",
    "der", "die", "das",
    "scientists", "scientist", "discover", "discovers", "discovered",
    "discovery", "studies", "research", "researchers", "researcher",
    "reveal", "find", "reports", "making", "makes", "made", "comes",
    "coming", "goes", "going", "takes", "taking", "gets", "getting",
    "gives", "giving", "puts", "putting", "situation", "worse", "bad",
    "unprecedented", "danger", "awaiting", "soon", "tonight", "today",
    "tomorrow", "ahead", "around", "between", "within", "without",
    "across", "through", "during", "update", "news", "watch", "peak",
    "eyes", "great", "calendar", "see", "sees", "seen", "look", "looks",
    "looking", "way", "ways", "thing", "things", "part", "parts",
    "year", "years", "month", "months", "week", "weeks", "day", "days",
    "time", "times", "world",
    "will", "shall", "heres", "theres", "whats", "thats", "dont", "cant",
    "wont", "isnt", "arent", "doesnt", "didnt", "couldnt", "shouldnt",
    "wouldnt", "aint", "lets", "hows", "whens", "wheres", "whys",
    "fast", "powerful", "strong", "massive", "huge", "giant", "tiny",
    "little", "big", "small", "best", "top", "worst", "key", "main",
    "prime", "super", "ultra", "mega", "major", "extreme",
    "meet", "meets", "met", "miss", "mr", "mrs", "ms", "dr", "st",
    "ive", "youre", "theyre", "weve",
}

# Relevance gate (Dec 6, 2026, ported from the Magazine's
# tools/fetch-images.py): words that turn up in almost any image title,
# description or category and say nothing about the subject. A match on
# one of these alone is NEVER relevance.
RELEVANCE_GENERIC_WORDS = STOPWORDS | {
    "star", "stars", "photo", "photos", "photograph", "photographs",
    "photography", "picture", "pictures", "image", "images",
    "display", "displays", "displayed", "bright", "brightness",
    "view", "views", "viewed", "day", "days", "show", "shows", "shown",
    "shot", "shots", "scene", "scenes", "sky", "night", "light",
    "lights", "lighting", "dark", "black", "white", "blue", "red",
    "green", "yellow", "orange", "purple", "pink", "brown", "gray",
    "grey", "color", "colour", "colors", "colours", "full", "close",
    "closeup", "detail", "details", "taken", "general",
    "illustration", "illustrations", "diagram", "diagrams",
    "map", "maps", "chart", "charts", "graph", "graphs",
    "file", "files", "uploaded", "upload", "created", "creator",
    "original", "version", "versions", "derivative", "featured",
    "public", "domain", "copyright", "license", "licensed",
    "space", "science", "nasa",
    "work", "works", "campaign", "competition", "self", "published",
    "category", "categories", "aerial", "future",
}
RELEVANCE_SHORT_DISTINCTIVE = {"ufo", "uap", "sun", "esa"}
RELEVANCE_SUBJECT_PHRASES = {"night sky", "dark sky", "full moon"}
MAX_RELEVANCE_TRIES = 3

NASA_CENTERS = {"JPL", "GSFC", "JSC", "KSC", "MSFC", "ARC", "GRC", "LaRC",
                "HQ", "AFRC", "SSC", "NACA"}
THIRD_PARTY_MARKERS = ("getty", "reuters", "associated press", "ap photo",
                       "shutterstock", "alamy", "spacex", "esa", "european space agency",
                       "roscosmos", "cnes", "jaxa", "blue origin", "boeing", "lockheed")
VEHICLE_WORDS = {"aircraft", "airplane", "plane", "jet", "fighter", "bomber",
                 "gloster", "helicopter", "car", "truck", "ship", "boat",
                 "tank", "train", "airliner", "warplane", "express",
                 "station", "railway", "railroad", "locomotive", "depot",
                 "transit", "subway", "metro", "bus", "tram", "ferry",
                 "yacht", "sailboat", "motorboat", "automobile"}


def stem(w):
    """Light stem so 'synths' matches 'synth', 'showers' -> 'shower'."""
    if len(w) > 3 and w.endswith("s") and not w.endswith("ss"):
        return w[:-1]
    return w


def slugify(title, link):
    """Title words + short hash of the item URL (mirrors the Magazine)."""
    base = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    base = re.sub(r"-+", "-", base)[:60].strip("-")
    if not base:
        base = "story"
    h = hashlib.md5(link.encode("utf-8")).hexdigest()[:8]
    return f"{base}-{h}"


def content_words(text):
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    words = re.findall(r"[a-z0-9][a-z0-9']*", text.lower())
    out = []
    for w in words:
        w = w.strip("'")
        if len(w) < 3 or w in STOPWORDS or w.isdigit():
            continue
        out.append(w)
    return out


def derive_queries(title):
    """Ordered search phrases from a title: core phrase first, then shorter."""
    words = content_words(title)
    words = list(dict.fromkeys(words))
    candidates = []
    if not words:
        return candidates

    def add(phrase):
        phrase = " ".join(phrase)
        if phrase and phrase not in candidates:
            candidates.append(phrase)

    add(words[:4])
    add(words[:3])
    add(words[:2])
    add(words[-2:])
    if len(words) > 2:
        add([words[0], words[-1]])
    for seg in re.split(r"[:\u2014\u2013]", title):
        seg_words = content_words(seg)
        if len(seg_words) >= 2:
            add(seg_words[:3])
            add(seg_words[:2])
    for i in range(len(words) - 1):
        add(words[i:i + 2])
    if words and len(words[0]) >= 5:
        add([words[0]])
    for w in words:
        if len(w) >= 7:
            add([w])
    return candidates[:12]


_GENERIC_STEMS = set(stem(w) for w in RELEVANCE_GENERIC_WORDS)


def _distinctive_stems(text):
    return [stem(w) for w in content_words(text)
            if stem(w) not in _GENERIC_STEMS]


def _phrase_set(text):
    words = [stem(w) for w in content_words(text)]
    return {" ".join(words[i:i + 2]) for i in range(len(words) - 1)}


def relevance_score(article_title, topic, image_meta):
    """Score a candidate image against the ITEM (not the query).

    Deterministic text scoring only — no AI, no extra credits, no
    network calls. Pass rule: at least one shared distinctive word
    (length >= 4, or in RELEVANCE_SHORT_DISTINCTIVE) or one shared
    two-word phrase (both words distinctive, or in
    RELEVANCE_SUBJECT_PHRASES). Returns (score, detail).
    """
    meta = image_meta or {}
    article_text = " ".join([article_title or "", topic or ""])
    a_words = set(_distinctive_stems(article_text))
    a_phrases = _phrase_set(article_text)
    image_text = " ".join([(meta.get(k) or "") for k in
                           ("title", "description", "categories")])
    i_words = set(_distinctive_stems(image_text))
    i_phrases = _phrase_set(image_text)
    shared_words = sorted(
        w for w in a_words & i_words
        if len(w) >= 4 or w in RELEVANCE_SHORT_DISTINCTIVE)
    shared_phrases = sorted(
        p for p in a_phrases & i_phrases
        if p in RELEVANCE_SUBJECT_PHRASES
        or all(w not in _GENERIC_STEMS for w in p.split(" ")))
    score = len(shared_words) + 2 * len(shared_phrases)
    passed = bool(shared_words) or bool(shared_phrases)
    if passed:
        bits = shared_words + shared_phrases
        reason = "shared: " + ", ".join(bits)
    else:
        reason = "no shared distinctive word or phrase"
    return score, {"score": score, "shared_words": shared_words,
                   "shared_phrases": shared_phrases, "passed": passed,
                   "reason": reason}


def get_json(url):
    req = urllib.request.Request(url, headers=IMG_UA)
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.load(resp)


def commons_search(query):
    params = {
        "action": "query", "format": "json",
        "generator": "search", "gsrsearch": query,
        "gsrnamespace": 6, "gsrlimit": 12,
        "prop": "imageinfo",
        "iiprop": "url|extmetadata|size|mime",
        "iiurlwidth": MAX_IMAGE_WIDTH,
    }
    url = COMMONS_API + "?" + urllib.parse.urlencode(params)
    data = get_json(url)
    pages = (data.get("query") or {}).get("pages") or {}
    results = []
    for p in pages.values():
        ii = (p.get("imageinfo") or [{}])[0]
        em = ii.get("extmetadata") or {}
        lic = (em.get("LicenseShortName") or {}).get("value", "").strip()
        mime = ii.get("mime", "")
        results.append({
            "source": "commons",
            "title": p.get("title", ""),
            "page_url": "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(
                p.get("title", "").replace(" ", "_")),
            "url": ii.get("url", ""),
            "thumburl": ii.get("thumburl", ""),
            "width": ii.get("width", 0),
            "height": ii.get("height", 0),
            "size": ii.get("size", 0),
            "mime": mime,
            "license": lic,
            "artist": re.sub(r"<[^>]+>", "", (em.get("Artist") or {}).get("value", "")).strip(),
            "description": html.unescape(re.sub(
                r"<[^>]+>", " ",
                (em.get("ImageDescription") or {}).get("value", ""))).strip(),
            "categories": (em.get("Categories") or {}).get("value", ""),
        })
    return results


def is_public_domain(lic):
    return lic.lower().strip() in ACCEPTED_LICENSES or \
        lic.lower().strip().startswith("public domain")


def pick_commons(query, exclude=None):
    """Best Public-domain/CC0 jpeg/png for this query, or None.

    The file's TITLE must share (stemmed) words with the query — at
    least 2 for a 3+ word query, at least 1 for a shorter one. A query
    with no title-matching result returns None and the caller tries
    the next, shorter query.
    """
    qwords = set(stem(w) for w in content_words(query))
    if not qwords:
        return None
    need = len(qwords) if len(qwords) <= 2 else 2
    query_is_vehicle = bool(qwords & VEHICLE_WORDS)
    best = None
    best_score = None
    for r in commons_search(query):
        if exclude and r["title"] in exclude:
            continue
        if not is_public_domain(r["license"]):
            continue
        if r["mime"] not in ("image/jpeg", "image/png"):
            continue
        if r["width"] < 400:
            continue
        if not r["url"]:
            continue
        if r["width"] * max(r["height"], 1) > MAX_PIXELS:
            continue
        title_words = set(stem(w) for w in content_words(
            r["title"].replace("File:", "")))
        if not query_is_vehicle and title_words & VEHICLE_WORDS:
            continue
        overlap = len(qwords & title_words)
        if overlap < need:
            continue
        score = (overlap, r["width"], r.get("size", 0))
        if best is None or score > best_score:
            best, best_score = r, score
    return best


def nasa_search(query):
    params = {"q": query, "media_type": "image", "page_size": 5}
    url = NASA_API + "?" + urllib.parse.urlencode(params)
    data = get_json(url)
    items = ((data.get("collection") or {}).get("items") or [])
    results = []
    for it in items:
        d = (it.get("data") or [{}])[0]
        links = it.get("links") or []
        href = links[0].get("href", "") if links else ""
        if not href:
            continue
        text = " ".join(str(d.get(k, "")) for k in
                        ("title", "description", "photographer", "center"))
        low = text.lower()
        if any(m in low for m in THIRD_PARTY_MARKERS):
            continue
        center = d.get("center", "")
        if center and center not in NASA_CENTERS:
            continue
        results.append({
            "source": "nasa",
            "title": d.get("title", ""),
            "description": d.get("description", ""),
            "categories": "",
            "page_url": "https://images.nasa.gov/details/" + (d.get("nasa_id", "") or ""),
            "url": href,
            "width": 0, "height": 0,
            "license": "Public domain",
            "artist": (d.get("photographer") or d.get("center") or "NASA").strip(),
        })
    return results


def clean_filename(commons_title):
    name = commons_title.replace("File:", "")
    name = re.sub(r"[^A-Za-z0-9._-]+", "-", name).strip("-")
    name = re.sub(r"-+", "-", name)
    name = re.sub(r"\.(jpeg|png|jpg)$", "", name, flags=re.I)
    return (name[:80] or "image") + ".jpg"


def download_and_store(url, slug, filename, thumburl=""):
    """Download, downscale to max 600 px wide, save as JPEG in-repo.

    Big originals (over ~12 MB) are fetched as the provider's thumbnail
    instead when one is given. Retries once on a truncated download.
    Raises only on a repeated failure; the caller treats that as no
    image, never a crash. Requires Pillow.
    """
    if not _PIL_OK:
        raise RuntimeError("Pillow not installed")
    raw = None
    last_err = None
    for attempt in range(2):
        try:
            req = urllib.request.Request(url, headers=IMG_UA, method="GET")
            with urllib.request.urlopen(req, timeout=60) as resp:
                size = resp.headers.get("Content-Length")
                if size and int(size) > MAX_ORIGINAL_BYTES and thumburl:
                    raise ValueError("original too large; use thumbnail")
                raw = resp.read()
            break
        except Exception as e:
            last_err = e
            if thumburl and "too large" in str(e):
                url, thumburl = thumburl, ""
                continue
            time.sleep(1)
    if raw is None:
        raise RuntimeError(f"download failed after retries: {last_err}")
    tmp = os.path.join("/tmp", f"findsp-syndication-{slug}.bin")
    with open(tmp, "wb") as f:
        f.write(raw)
    with Image.open(tmp) as im:
        if im.mode in ("RGBA", "LA", "P"):
            bg = Image.new("RGB", im.size, (255, 255, 255))
            if im.mode == "P":
                im = im.convert("RGBA")
            bg.paste(im, mask=im.split()[-1] if im.mode in ("RGBA", "LA") else None)
            im = bg
        elif im.mode != "RGB":
            im = im.convert("RGB")
        if im.width > MAX_IMAGE_WIDTH:
            im = im.resize((MAX_IMAGE_WIDTH,
                            int(im.height * MAX_IMAGE_WIDTH / im.width)),
                           Image.LANCZOS)
        dest_dir = os.path.join(IMAGE_STORE_DIR, slug)
        os.makedirs(dest_dir, exist_ok=True)
        dest = os.path.join(dest_dir, filename)
        im.save(dest, "JPEG", quality=85, optimize=True)
        width, height = im.size
    os.remove(tmp)
    rel = f"assets/syndication/{slug}/{filename}"
    return dest, rel, width, height, os.path.getsize(dest)


def credit_parts(result):
    """Structured credit: source name, licence, link to the source page."""
    if result["source"] == "nasa":
        who = result.get("artist", "").strip() or "NASA"
        return {"credit": who, "license": "Public domain",
                "source_url": result["page_url"],
                "source_label": "NASA Image Library"}
    if result["source"] == "feed":
        who = result.get("artist", "").strip() or result.get("source_label", "")
        return {"credit": who, "license": "Source image",
                "source_url": result["page_url"],
                "source_label": result.get("source_label", "") or who}
    artist = result.get("artist", "").strip()
    return {"credit": artist or "Wikimedia Commons contributor",
            "license": result["license"],
            "source_url": result["page_url"],
            "source_label": "Wikimedia Commons"}


def find_image_for_item(title, link, topic, slug, feed_image_url="",
                        feed_source="", feed_source_url=""):
    """Cleared image first, feed image only as a credited fallback.

    Search -> relevance gate -> download -> store. Every candidate is
    scored by relevance_score against the ITEM title + area before
    download. A failed candidate tries the next one (max
    MAX_RELEVANCE_TRIES total). Only when no cleared candidate passes
    do we try the feed entry's own image — downloaded and stored
    in-repo, never hotlinked, credited to the source. A scorer error
    never fails the fetch: it is treated as no match and logged.
    Returns a log entry dict (status ok / no_match / download_failed).
    """
    queries = derive_queries(title)
    tried = []
    result = None
    used_query = None
    relevance = None
    rejected = []
    excluded = set()
    tries = 0
    scorer_errored = False

    def check(candidate, query):
        """Score one candidate. Returns (passed, detail)."""
        nonlocal tries, scorer_errored
        try:
            score, detail = relevance_score(title, topic, candidate)
        except Exception as e:  # noqa: BLE001 - scorer is best-effort
            print(f"  relevance check failed ({e}); treating as no match")
            scorer_errored = True
            detail = {"score": None, "shared_words": [],
                      "shared_phrases": [], "passed": False,
                      "reason": "scorer_error"}
            rejected.append({"title": candidate.get("title", ""),
                             "score": None, "reason": "scorer_error",
                             "query": query})
            excluded.add(candidate.get("title", ""))
            tries += 1
            return False, detail
        if detail["passed"]:
            return True, detail
        rejected.append({"title": candidate.get("title", ""),
                         "score": score, "reason": detail["reason"],
                         "query": query})
        excluded.add(candidate.get("title", ""))
        tries += 1
        print(f"  rejected weak match (score {score}): "
              f"{candidate.get('title', '')[:70]}")
        return False, detail

    for q in queries:
        tried.append(q)
        while tries < MAX_RELEVANCE_TRIES:
            try:
                result = pick_commons(q, exclude=excluded)
            except Exception as e:
                print(f"  Commons query {q!r} failed: {e}")
                result = None
            if not result:
                break
            ok, detail = check(result, q)
            if ok:
                used_query = q
                relevance = detail
                break
            result = None
            if tries >= MAX_RELEVANCE_TRIES:
                break
            time.sleep(0.6)
        if result:
            break
        if tries >= MAX_RELEVANCE_TRIES:
            break
        time.sleep(0.6)
    # NASA fallback: space topics only, Commons empty. Same relevance gate.
    if not result and topic and "space" in topic.lower() \
            and tries < MAX_RELEVANCE_TRIES:
        for q in queries[:2]:
            tried.append("nasa:" + q)
            try:
                nasa = nasa_search(q)
            except Exception as e:
                print(f"  NASA query {q!r} failed: {e}")
                nasa = []
            qwords = set(content_words(q))
            nasa = [n for n in nasa
                    if qwords & set(content_words(n["title"]))]
            for n in nasa:
                if tries >= MAX_RELEVANCE_TRIES:
                    break
                ok, detail = check(n, "nasa:" + q)
                if ok:
                    result = n
                    used_query = "nasa:" + q
                    relevance = detail
                    break
            if result or tries >= MAX_RELEVANCE_TRIES:
                break
            time.sleep(0.6)
    if result:
        filename = clean_filename(result["title"]) if result["source"] == "commons" \
            else re.sub(r"[^A-Za-z0-9._-]+", "-", result["title"].lower())[:60].strip("-") + ".jpg"
        parts = credit_parts(result)
        entry = {
            "slug": slug, "title": title, "status": "ok",
            "source": result["source"], "query": used_query,
            "relevance": relevance,
            "file": f"assets/syndication/{slug}/{filename}",
            "image": f"/assets/syndication/{slug}/{filename}",
            "commons_url": result["page_url"],
            "license": result["license"],
            "credit": f"{parts['credit']} — {parts['license']}",
            "credit_parts": parts,
            "date_checked": time.strftime("%Y-%m-%d"),
        }
        try:
            dest, rel, w, h, nbytes = download_and_store(
                result["url"], slug, filename,
                thumburl=result.get("thumburl", ""))
        except Exception as e:
            print(f"  download failed ({e}); trying feed fallback")
            result = None
        else:
            entry.update({"width": w, "height": h, "bytes": nbytes,
                          "local_path": dest})
            return entry
    # Feed-image fallback (his call, Dec 6, 2026): only when no cleared
    # image attached AND the cleared search genuinely failed — never
    # when the scorer errored (then we do not know a cleared candidate
    # would not have passed). The feed's own image, downloaded and
    # stored in-repo — never hotlinked — and credited to the source.
    if feed_image_url and not scorer_errored:
        feed_result = {
            "source": "feed",
            "title": f"{feed_source} image for: {title}",
            "description": title,
            "categories": "",
            "page_url": feed_source_url or link,
            "url": feed_image_url,
            "artist": feed_source,
            "source_label": feed_source,
            "license": "Source image",
        }
        fname = os.path.basename(
            urllib.parse.urlparse(feed_image_url).path) or "feed-image"
        fname = re.sub(r"[^A-Za-z0-9._-]+", "-", fname).strip("-")
        fname = re.sub(r"\.(jpeg|png|jpg|webp|gif)$", "", fname, flags=re.I)
        fname = (fname[:60] or "feed-image") + ".jpg"
        parts = credit_parts(feed_result)
        entry = {
            "slug": slug, "title": title, "status": "ok",
            "source": "feed", "fallback": True,
            "query": None, "relevance": None,
            "file": f"assets/syndication/{slug}/{fname}",
            "image": f"/assets/syndication/{slug}/{fname}",
            "commons_url": feed_image_url,
            "license": "Source image",
            "credit": f"{parts['credit']} — {parts['license']}",
            "credit_parts": parts,
            "date_checked": time.strftime("%Y-%m-%d"),
        }
        try:
            dest, rel, w, h, nbytes = download_and_store(
                feed_image_url, slug, fname)
        except Exception as e:
            print(f"  feed-image download failed ({e}); leaving item imageless")
            return {"slug": slug, "title": title, "status": "download_failed",
                    "queries_tried": tried,
                    "date_checked": time.strftime("%Y-%m-%d")}
        entry.update({"width": w, "height": h, "bytes": nbytes,
                      "local_path": dest})
        return entry
    entry = {"slug": slug, "title": title, "status": "no_match",
             "queries_tried": tried,
             "date_checked": time.strftime("%Y-%m-%d")}
    if rejected:
        if any(r.get("reason") == "scorer_error" for r in rejected):
            entry["no_match_reason"] = "scorer_error"
        else:
            entry["no_match_reason"] = "weak_match"
        entry["rejected"] = rejected
    return entry


_BOILERPLATE_SENT = re.compile(
    r"(?i)\b(the post|this post|this article)\b[^.!?]*"
    r"\b(appeared first on|first appeared on)\b[^.!?]*[.!?]")


def clean_text(s):
    """Strip HTML but PRESERVE paragraph breaks and clean up the text:
    block closers (</p>, </div>, </li>, headings, blockquote) and <br>
    become paragraph separators before tags are removed; spacing before
    punctuation, WordPress boilerplate trailers, broken URL tokens,
    curly quotes and stray encoding artefacts are fixed. Returns
    paragraphs joined by "\\n\\n", truncated to MAX_WORDS."""
    if not s:
        return ""
    s = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", s, flags=re.S | re.I)
    s = re.sub(r"</(p|div|li|h[1-6]|blockquote|tr|section|article)>",
               "\n\n", s, flags=re.I)
    s = re.sub(r"<br\s*/?>", "\n\n", s, flags=re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s)
    paras = []
    for para in s.split("\n\n"):
        p = para.replace("\ufffd", "").replace("&amp;", "&")
        p = re.sub(r"\s+", " ", p).strip()
        if not p:
            continue
        # Drop broken URL tokens (must run before space-before-punct,
        # which would glue the fragments back together).
        toks = p.split(" ")
        kept = []
        skip_next = False
        for i, t in enumerate(toks):
            if skip_next:
                skip_next = False
                continue
            if re.match(r"https?://\S*[:]$", t):
                if i + 1 < len(toks) and toks[i + 1].startswith("."):
                    skip_next = True
                continue
            kept.append(t)
        p = " ".join(kept)
        p = re.sub(r"\s+([.,;:!?])", r"\1", p)
        p = _BOILERPLATE_SENT.sub("", p)
        p = (p.replace("\u2018", "'").replace("\u2019", "'")
               .replace("\u201c", '"').replace("\u201d", '"'))
        p = re.sub(r"\.{4,}", "...", p)
        p = re.sub(r"\s+", " ", p).strip()
        if p:
            paras.append(p)
    # Truncate to MAX_WORDS across paragraphs, keeping the structure.
    out_paras = []
    words = 0
    truncated = False
    for p in paras:
        pw = p.split()
        room = MAX_WORDS - words
        if room <= 0:
            truncated = True
            break
        if len(pw) > room:
            out_paras.append(" ".join(pw[:room]))
            words += room
            truncated = True
            break
        out_paras.append(p)
        words += len(pw)
    text = "\n\n".join(out_paras)
    if truncated:
        text = text.rstrip(" .,;:") + " …"
    return text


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


def _local_name(tag):
    """Tag name without namespace ({...} or media: prefix)."""
    if "}" in tag:
        tag = tag.rsplit("}", 1)[-1]
    if ":" in tag:
        tag = tag.rsplit(":", 1)[-1]
    return tag


def _is_image_url(url):
    if not url or not url.startswith("http"):
        return False
    return bool(re.search(r"\.(jpe?g|png|webp|gif)(\?|#|$)", url, re.I))


def _entry_image(el):
    """The feed entry's own image, if any: enclosure / media:content /
    media:thumbnail first, else the first <img> in the entry content.

    ElementTree stores namespaced tags as {uri}local, and unregistered
    prefixes (content:encoded) are invisible to find() — so this walks
    the element tree matching local names instead.
    """
    for child in el.iter():
        name = _local_name(child.tag)
        if name == "enclosure":
            url = (child.get("url") or "").strip()
            typ = (child.get("type") or "")
            if url.startswith("http") and (typ.startswith("image/")
                                           or _is_image_url(url)):
                return url
        if name == "content":
            url = (child.get("url") or "").strip()
            medium = (child.get("medium") or "")
            typ = (child.get("type") or "")
            if url.startswith("http") and (medium == "image"
                                           or typ.startswith("image/")
                                           or _is_image_url(url)):
                return url
        if name == "thumbnail":
            url = (child.get("url") or "").strip()
            if url.startswith("http"):
                return url
    # First <img> in the entry body: serialise the description /
    # content elements and scan the HTML for a src. CDATA bodies come
    # back escaped (&lt;img ...), so unescape before matching.
    for child in el.iter():
        if _local_name(child.tag) in ("description", "encoded", "content",
                                      "summary"):
            raw = html.unescape(ET.tostring(child, encoding="unicode"))
            m = re.search(r'<img[^>]+src=["\'](https?://[^"\'>\s]+)["\']',
                          raw, re.I)
            if m:
                return html.unescape(m.group(1))
    return ""


def parse_feed(xml_bytes):
    """Return a list of items: {title, link, excerpt, date, feed_image}."""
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
                          "date": date,
                          "feed_image": _entry_image(item)})
    if not items:
        for entry in root.findall(".//atom:entry", ns):
            # NOTE: find() with a prefixed name and no namespace map
            # silently returns None (same trap as content:encoded above),
            # so the Atom branch looks names up with ns explicitly.
            title = ""
            t_el = entry.find("atom:title", ns)
            if t_el is not None and t_el.text:
                title = t_el.text.strip()
            link_el = entry.find("atom:link", ns)
            link = ""
            if link_el is not None:
                link = link_el.get("href", "") or ""
            desc = ""
            for tag in ("atom:summary", "atom:content"):
                d_el = entry.find(tag, ns)
                if d_el is not None and d_el.text:
                    desc = d_el.text.strip()
                    break
            date = ""
            for tag in ("atom:published", "atom:updated"):
                d_el = entry.find(tag, ns)
                if d_el is not None and d_el.text:
                    date = d_el.text.strip()
                    break
            if title and link:
                items.append({"title": title, "link": link,
                              "excerpt": clean_text(desc),
                              "date": date,
                              "feed_image": _entry_image(entry)})
    return items


def load_image_log():
    if os.path.exists(IMAGE_LOG_PATH):
        try:
            with open(IMAGE_LOG_PATH) as f:
                return json.load(f)
        except Exception:
            return {}
    return {}


def save_image_log(log):
    with open(IMAGE_LOG_PATH, "w") as f:
        json.dump(log, f, indent=1, ensure_ascii=False)
        f.write("\n")


def _attach_image(item, area_title, stats, results, log):
    """Best-effort image attach for one syndication item.

    Reuses a logged decision (ok + file on disk, or no_match /
    download_failed) so an item is never re-searched. Otherwise
    attempts, bounded by IMAGE_CAP; cap-skips ARE logged so the next
    run retries them. Never raises — every failure path records and
    returns, so an image failure can never fail the fetch itself.
    """
    slug = item["slug"]
    prev = log.get(slug)
    if prev and prev.get("status") == "ok":
        local = os.path.join(ROOT, "static", prev.get("file", ""))
        parts = prev.get("credit_parts") or {}
        if prev.get("file") and prev.get("image") and os.path.exists(local):
            item.update({"image": prev["image"],
                         "image_credit": prev.get("credit", ""),
                         "image_source": prev.get("source", ""),
                         "image_source_url": parts.get("source_url", ""),
                         "image_source_label": parts.get("source_label", "")})
            stats["reused"] += 1
            results.append({"slug": slug, "status": "reused",
                            "source": prev.get("source", "")})
            return
    if prev and prev.get("status") in ("no_match", "download_failed"):
        stats["skipped_known"] += 1
        results.append({"slug": slug, "status": "skipped_known",
                        "reason": prev.get("no_match_reason", prev["status"])})
        return
    if stats["attempts"] >= IMAGE_CAP:
        stats["skipped_by_cap"] += 1
        entry = {"slug": slug, "title": item["title"],
                 "status": "skipped_by_cap",
                 "date_checked": time.strftime("%Y-%m-%d")}
        log[slug] = entry
        results.append({"slug": slug, "status": "skipped_by_cap"})
        return
    stats["attempts"] += 1
    try:
        entry = find_image_for_item(
            item["title"], item["link"], area_title, slug,
            feed_image_url=item.get("feed_image", ""),
            feed_source=item.get("source", ""),
            feed_source_url=item.get("link", ""))
    except Exception as exc:  # noqa: BLE001 - image hook is best-effort
        stats["failed"] += 1
        results.append({"slug": slug, "status": "failed",
                        "error": str(exc)[:160]})
        return
    status = entry.get("status")
    if status == "ok":
        item.update({"image": entry["image"],
                     "image_credit": entry["credit"],
                     "image_source": entry.get("source", ""),
                     "image_source_url": entry["credit_parts"]["source_url"],
                     "image_source_label": entry["credit_parts"]["source_label"]})
        stats["attached"] += 1
        if entry.get("source") == "feed":
            stats["fallback"] += 1
        elif entry.get("source") == "nasa":
            stats["nasa"] += 1
    elif status == "no_match":
        stats["no_match"] += 1
        if entry.get("no_match_reason") == "weak_match":
            stats["rejected_weak_match"] += 1
    else:  # download_failed or anything else
        stats["failed"] += 1
    log[slug] = entry
    res = {"slug": slug, "status": status,
           "source": entry.get("source", "")}
    if entry.get("no_match_reason"):
        res["reason"] = entry["no_match_reason"]
    if entry.get("relevance"):
        res["relevance"] = entry["relevance"]
    results.append(res)


def _generate_article_pages():
    """Run the syndication page generator so new items get local pages.

    Best-effort: a generator failure is logged and never breaks the
    fetch or changes its exit status. Subprocess, not in-process — the
    generator calls sys.exit(1) on a slug collision, which would kill
    the fetcher if imported. Runs after syndication.json is written,
    so new pages also carry any image the fetcher just attached.
    """
    script = os.path.join(ROOT, "scripts", "generate_syndication_pages.py")
    try:
        proc = subprocess.run(
            [sys.executable, script],
            capture_output=True, text=True, timeout=300)
    except Exception as e:  # noqa: BLE001 - generator is best-effort
        print(f"page generation skipped ({e})")
        return
    out = (proc.stdout or "").strip()
    err = (proc.stderr or "").strip()
    if out:
        print("page generation: " + out.replace("\n", " | "))
    if proc.returncode != 0:
        print(f"page generation FAILED (exit {proc.returncode})"
              + (f": {err}" if err else ""))
    elif err:
        print("page generation warnings: " + err.replace("\n", " | "))


def main():
    with open(FEEDS_YAML) as f:
        feeds = yaml.safe_load(f)
    os.makedirs(IMAGE_STORE_DIR, exist_ok=True)
    image_log = load_image_log()
    image_stats = {"attempts": 0, "attached": 0, "reused": 0,
                   "fallback": 0, "nasa": 0, "no_match": 0, "failed": 0,
                   "skipped_by_cap": 0, "skipped_known": 0,
                   "rejected_weak_match": 0}
    image_results = []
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
                        "slug": slugify(it["title"], it["link"]),
                        "feed_image": it.get("feed_image", ""),
                    })
            except Exception as e:
                failures.append((feed["name"], rss, str(e)))
        area_items.sort(key=lambda x: x["date"] or "", reverse=True)
        for item in area_items:
            _attach_image(item, meta["title"], image_stats,
                          image_results, image_log)
            item.pop("feed_image", None)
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
    save_image_log(image_log)
    print("areas: %d  feeds: %d  items: %d  failures: %d"
          % (len(out), sum(len(m.get("feeds", [])) for m in feeds.values()),
             total_items, len(failures)))
    for name, rss, why in failures:
        print("FAILED %s (%s): %s" % (name, rss, why))
    print("images: attempted %d  attached %d (commons/nasa %d, feed fallback %d)"
          "  reused %d  no_match %d (weak %d)  failed %d  skipped_by_cap %d"
          "  skipped_known %d"
          % (image_stats["attempts"], image_stats["attached"],
             image_stats["attached"] - image_stats["fallback"],
             image_stats["fallback"], image_stats["reused"],
             image_stats["no_match"], image_stats["rejected_weak_match"],
             image_stats["failed"], image_stats["skipped_by_cap"],
             image_stats["skipped_known"]))
    _generate_article_pages()
    return 0


if __name__ == "__main__":
    sys.exit(main())
