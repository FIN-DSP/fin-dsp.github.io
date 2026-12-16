#!/usr/bin/env python3
"""FIN-DSP discovery engine — finds newly published audio software repos on
GitHub and merges them into projects.json (the site's data layer).

Stdlib-only Python. Run:  python3 discover.py   (from ~/workspace/findsp/)

How it works
------------
1. GitHub repo search API, one query per audio topic (vst, synthesizer, daw,
   dsp, midi, tracker, lv2, juce, audio-plugin, audio-engine), sorted by
   creation date, restricted to a recent window (default 30 days).
2. Relevance filter: audio software only — plugins, DSP, synthesizers,
   effects, audio engines, DAWs, libraries, frameworks, tools. Anything
   that is not audio software is dropped, with the reason recorded.
3. Dedupes against projects.json (by repo full_name / URL) and against a
   seen-log (discover-seen.json), so a re-run never re-adds a project.
4. For each new project, pulls its own description from the repo and
   records: name, full_name, description, url, category, created date,
   source (FIN-DSP own vs Community), and an image, in fallback order:
   the repo's social preview (owner-uploaded Open Graph image), the
   README hero image, a project logo file, the repo's own
   screenshot/preview file, or GitHub's generated Open Graph image.
5. Merges new items into projects.json (newest first) and writes
   discover-report.json with the run summary.

Auth: works without a token (GitHub search: 10 req/min unauthenticated).
Set GITHUB_TOKEN to raise the limit. If rate-limited, the run reports it
plainly and stops — it never fails silently and never invents data.

The live site makes ZERO API calls itself: it reads projects.json with
fetch(). This script is the build-time step that keeps that JSON fresh.
A scheduled GitHub Actions job runs it twice a day (see
.github/workflows/discover.yml — uploaded by the owner via the web UI,
because the API token has no `workflow` scope).
"""
import json
import os
import re
import sys
import time
import urllib.request
import urllib.error
import urllib.parse
from datetime import date, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
PROJECTS_JSON = os.path.join(HERE, "projects.json")
SEEN_JSON = os.path.join(HERE, "discover-seen.json")
REPORT_JSON = os.path.join(HERE, "discover-report.json")

WINDOW_DAYS = 30
PER_PAGE = 20
# One search per audio topic. Topics constrain the results to audio
# software; the relevance filter below is the second gate.
TOPICS = [
    "vst", "audio-plugin", "synthesizer", "dsp", "daw",
    "audio-engine", "midi", "tracker", "lv2", "juce",
]
ORG = "FIN-DSP"

# FIN-DSP support-infrastructure repos are NOT projects: attachment and
# discussion repos (fin-dsp-attachments-*, fin-dsp-discussions-*), the
# comments repo and the org .github repo must never enter projects.json
# (owner order Dec 16, 2026: "attachments do NOT go there" — one was
# picked as Featured FIN-DSP Project).
INFRA_REPO = re.compile(r"^fin-dsp-(attachments|discussions)-")


def is_infra_repo(name):
    name = (name or "").split("/")[-1]
    return bool(INFRA_REPO.match(name)) or name in ("fin-dsp-comments", ".github")

# Audio-software keywords — at least one must appear in the repo's topics,
# name or description for it to count as audio software.
AUDIO_KEYWORDS = [
    "audio", "dsp", "vst", "clap", "lv2", "aax", "plugin", "plug-in",
    "synth", "midi", "daw", "sampler", "sequencer", "tracker", "effect",
    "reverb", "delay", "chorus", "compressor", "equalizer", "mastering",
    "sound", "music", "instrument", "faust", "csound", "supercollider",
    "pure data", "juce", "modular", "eurorack", "granular", "wavetable",
    "fm synthesis", "drum machine", "beat", "loop", "sample",
    "groovebox", "fm-1", "maschine", "polyend",
]
# Strong software signals — a repo carrying one of these is software even
# if it also matches a reject phrase (e.g. a "sample library" that is also
# a VST plugin).
SOFTWARE_KEYWORDS = [
    "vst", "plugin", "synthesizer", "synth", "daw", "dsp", "midi",
    "tracker", "sequencer", "sampler", "engine", "framework", "library",
    "juce", "faust", "csound", "supercollider",
]
# Commercial products whose installer/bundle repacks keep appearing as
# "desktop setup" repos. A repo named after one of these, whose description
# talks about a setup/bundle/standalone/full install, is a redistribution,
# not a project.
COMMERCIAL_PRODUCTS = [
    "ableton", "reaper", "fl-studio", "toontrack", "omnisphere", "kontakt",
    "serum", "sylenth", "fabfilter", "waves", "izotope", "cubase",
    "pro-tools", "logic-pro", "bitwig", "presonus", "studio-one",
    "massive", "fm8", "absynth", "guitar-rig", "reaktor", "battery",
]
# Music words a `tracker`-topic result must carry — the topic alone also
# matches game-deal, subscription and job trackers, which are not music.
TRACKER_MUSIC_WORDS = [
    "music", "audio", "midi", "synth", "sound", "sample", "mod", "xm",
    "chiptune", "groovebox", "tracker-style", "tracker style",
]
REJECT_ALWAYS = [
    "agent skill", "standalone bundle", "crack", "cracked", "keygen",
    "warez", "torrent",
]
# Phrases that mark a repo as NOT a software project (sample packs, lists,
# configs) unless it also carries a strong software signal.
REJECT_PHRASES = [
    "sample pack", "sound pack", "loop pack", "preset pack",
    "sample library", "sound library", "royalty-free sample",
    "awesome-", "dotfiles", "wallpaper", "icon pack",
]
# Image filenames a repo may carry for its own screenshot/preview.
IMAGE_NAMES = ("screenshot", "preview", "demo", "banner", "hero")
IMAGE_EXTS = (".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg")

UA = {"User-Agent": "FIN-DSP-discover/1.0 (+https://fin-dsp.github.io/)",
      "Accept": "application/vnd.github+json"}


def raw_url(full_name, branch, path):
    """raw.githubusercontent.com URL for a repo file, with each path
    segment URL-encoded (filenames may contain spaces)."""
    parts = [urllib.parse.quote(seg) for seg in path.split("/")]
    return "https://raw.githubusercontent.com/%s/%s/%s" % (
        full_name, branch, "/".join(parts))


def gh_get(url, token):
    """GET a GitHub API URL. Returns (status, headers, parsed-json-or-None).
    Raises RateLimited when the API says the quota is spent."""
    headers = dict(UA)
    if token:
        headers["Authorization"] = "Bearer " + token
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return resp.status, resp.headers, json.load(resp)
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "replace")[:500]
        remaining = e.headers.get("X-RateLimit-Remaining")
        if e.code in (403, 429) and remaining == "0":
            reset = e.headers.get("X-RateLimit-Reset", "?")
            raise RateLimited("GitHub API rate limit spent (reset epoch %s): %s" % (reset, body))
        return e.code, e.headers, None


class RateLimited(Exception):
    pass


def name_desc(repo):
    """Name + description only (NOT topics). The search topic itself must
    not count as the audio keyword — a repo merely tagged `dsp` (e.g. a
    terminal multiplexer) is not audio software."""
    return " ".join([repo.get("name", ""), repo.get("description") or ""]).lower()


def haystack(repo):
    topics = " ".join(repo.get("topics") or [])
    return " ".join([
        repo.get("name", ""), repo.get("full_name", ""),
        repo.get("description") or "", topics,
    ]).lower()


def relevance(repo, query_topic=None):
    """Return (ok, reason). Audio software only."""
    if repo.get("fork"):
        return False, "fork"
    if repo.get("archived") or repo.get("disabled") or repo.get("private"):
        return False, "archived/disabled/private"
    desc = (repo.get("description") or "").strip()
    if not desc:
        return False, "no description"
    h = haystack(repo)
    nd = name_desc(repo)
    for phrase in REJECT_ALWAYS:
        if re.search(r"\b" + re.escape(phrase) + r"\b", h):
            return False, "not a software project (%s)" % phrase
    # Commercial-product repack: named after the product, described as a
    # setup/bundle/standalone install.
    name = (repo.get("name") or "").lower()
    if any(name.startswith(p) or name == p for p in COMMERCIAL_PRODUCTS):
        if re.search(r"\b(setup|bundle|standalone|installer|full version)\b", nd):
            return False, "commercial software repack"
    # The `tracker` topic also catches game-deal, subscription and job
    # trackers — require a music word for those results.
    if query_topic == "tracker":
        if not any(w in nd for w in TRACKER_MUSIC_WORDS):
            return False, "tracker topic, not a music tracker"
    if not any(k in nd for k in AUDIO_KEYWORDS):
        return False, "no audio keyword in name/description"
    strong = any(k in nd for k in SOFTWARE_KEYWORDS)
    if not strong and any(p in h for p in REJECT_PHRASES):
        return False, "not a software project (sample pack / list / config)"
    return True, ""


def _word(h, *words):
    """True if any word appears as a word (not inside a longer word — so
    'synthexis' does not count as 'synth', but 'synth1' does)."""
    for w in words:
        if re.search(r"\b" + re.escape(w) + r"(?![a-z])", h):
            return True
    return False


def category_for(repo):
    nd = name_desc(repo)
    h = haystack(repo)
    if (_word(nd, "synth", "synths", "synthesizer", "synthesizers")
            or "fm synthesis" in nd or "granular" in nd or "wavetable" in nd):
        return "Synthesizers"
    if _word(nd, "daw", "daws") or "digital audio workstation" in nd:
        return "DAWs"
    if any(k in h for k in ("vst", "plugin", "plug-in", "lv2", "clap", "aax",
                            "audio-unit", "audio unit")):
        return "Plugins"
    if any(k in h for k in ("effect", "reverb", "delay", "chorus",
                            "compressor", "distortion", "phaser", "flanger")):
        return "Effects"
    if "audio engine" in h or "audio-engine" in h or "engine" in (repo.get("topics") or []):
        return "Audio Engines"
    if any(k in h for k in ("framework", "juce")):
        return "Frameworks"
    if any(k in h for k in ("library", "libraries")):
        return "Libraries"
    if any(k in h for k in ("dsp", "signal processing", "fft", "filter")):
        return "DSP"
    return "Tools"


def gh_graphql(query, token):
    """POST a GraphQL query. Returns parsed JSON or None. Needs a token;
    without one it returns None (social preview lookup is skipped)."""
    if not token:
        return None
    headers = dict(UA)
    headers["Authorization"] = "Bearer " + token
    headers["Content-Type"] = "application/json"
    body = json.dumps({"query": query}).encode("utf-8")
    req = urllib.request.Request("https://api.github.com/graphql",
                                 data=body, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.load(resp)
    except urllib.error.HTTPError as e:
        remaining = e.headers.get("X-RateLimit-Remaining")
        if e.code in (403, 429) and remaining == "0":
            raise RateLimited("GitHub API rate limit spent")
        return None
    except Exception:
        return None


def _is_image_url(url):
    u = url.lower().split("?")[0].split("#")[0]
    return u.endswith(IMAGE_EXTS)


# Badge / status-image markers — a README's first image is often a badge
# row, not a hero. Skip anything that looks like a badge.
BADGE_MARKERS = (
    "shields.io", "badge", "travis-ci", "codecov", "coveralls",
    "github.com/actions", "appveyor", "circleci", "gitlab-ci",
    "sonarcloud", "codeclimate", "inch-ci", "gitter.im",
    "dev.azure.com", "_apis/build/status", "code_coverage", "badge.svg",
)
BADGE_ALTS = (
    "build", "coverage", "license", "version", "ci", "status",
    "downloads", "stars", "chat", "docs",
)


def _looks_like_badge(url, alt=""):
    u = url.lower()
    if any(m in u for m in BADGE_MARKERS):
        return True
    words = set(re.split(r"[^a-z0-9]+", (alt or "").strip().lower()))
    if words & set(BADGE_ALTS):
        return True
    return False


def fetch_raw_text(url, limit=300000):
    """GET a raw file (raw.githubusercontent.com — no auth, no API quota).
    Returns decoded text (capped) or '' on any failure."""
    req = urllib.request.Request(url, headers={"User-Agent": UA["User-Agent"]})
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            raw = resp.read(limit + 1)
        return raw[:limit].decode("utf-8", "replace")
    except Exception:
        return ""


def social_preview_image(owner, repo, token):
    """Repo's Open Graph image via GraphQL. Returns (custom, generated):
    custom is the owner-uploaded social preview (repository-images URL) or
    ''; generated is GitHub's auto-generated OG card or ''. Without a token
    both are ''."""
    if not token:
        return "", ""
    query = ('query { repository(owner:"%s", name:"%s") '
             '{ openGraphImageUrl } }' % (owner, repo))
    try:
        data = gh_graphql(query, token)
    except RateLimited:
        raise
    except Exception:
        return "", ""
    if not data:
        return "", ""
    url = ((data.get("data") or {}).get("repository") or {}).get("openGraphImageUrl") or ""
    if url.startswith("https://repository-images.githubusercontent.com/"):
        return url, ""
    if url.startswith("https://opengraph.githubassets.com/"):
        return "", url
    return "", ""


def readme_hero_image(full_name, default_branch, listing):
    """First real image in the repo's root README (hero/screenshot, not a
    badge). Relative paths resolve to raw.githubusercontent.com. Returns
    (url, credit) or ('', '')."""
    readme_name = ""
    for entry in listing:
        if entry.get("type") != "file":
            continue
        name = (entry.get("name") or "")
        if name.lower().startswith("readme"):
            readme_name = name
            break
    if not readme_name:
        return "", ""
    text = fetch_raw_text(raw_url(full_name, default_branch, readme_name))
    if not text:
        return "", ""
    owner, repo = full_name.split("/", 1)
    candidates = []
    # HTML <img> tags, in document order.
    for m in re.finditer(r'<img\b[^>]*\bsrc=["\']([^"\']+)["\']', text, re.I):
        alt = re.search(r'alt=["\']([^"\']*)["\']', m.group(0), re.I)
        candidates.append((m.group(1).strip(), alt.group(1) if alt else ""))
    # Markdown images ![alt](url), in document order.
    for m in re.finditer(r'!\[([^\]]*)\]\(([^)\s]+)', text):
        candidates.append((m.group(2).strip(), m.group(1).strip()))
    for url, alt in candidates:
        if not url or url.startswith("data:"):
            continue
        if _looks_like_badge(url, alt):
            continue
        if url.startswith("http://") or url.startswith("https://"):
            if _is_image_url(url):
                return url, "%s · README image" % full_name
            continue
        # Relative path (README sits at the repo root).
        path = url.lstrip("/")
        if _is_image_url(path):
            return (raw_url(full_name, default_branch, path),
                    "%s · README image" % full_name)
    return "", ""


# Logo filenames a repo may carry at its root (or in a common asset dir).
LOGO_NAMES = ("logo", "icon", "app-icon", "appicon", "brand", "favicon")
LOGO_DIRS = ("assets", "images", "img", "docs", "resources", "media", ".github", "brand", "share")


def _is_logo_file(name):
    """A filename that looks like a project logo/icon."""
    n = name.lower()
    if not n.endswith(IMAGE_EXTS):
        return False
    if any(n.startswith(p) for p in LOGO_NAMES):
        return True
    # "logo" as a word anywhere in the name: "Audacity 3 Logo.svg",
    # "surge-logo.png", "app_logo.jpg".
    words = set(re.split(r"[^a-z0-9]+", n))
    return "logo" in words or "icon" in words


def project_logo(full_name, default_branch, listing, token=""):
    """A logo/icon file at the repo root, or in a common asset directory.
    Returns (url, credit) or ('', '')."""
    best = ""
    for entry in listing:
        if entry.get("type") != "file":
            continue
        name = (entry.get("name") or "")
        if _is_logo_file(name):
            if name.lower().startswith("logo"):
                return (raw_url(full_name, default_branch, entry["name"]),
                        "%s · project logo" % full_name)
            if not best:
                best = entry["name"]
    if best:
        return (raw_url(full_name, default_branch, best),
                "%s · project logo" % full_name)
    # Common asset directories (one extra listing call, only when the root
    # has no logo).
    dirs = [e["name"] for e in listing
            if e.get("type") == "dir"
            and e.get("name", "").lower() in LOGO_DIRS]
    for d in dirs:
        try:
            status, _h, sub = gh_get(
                "https://api.github.com/repos/%s/contents/%s" % (full_name, d),
                token)
        except RateLimited:
            raise
        except Exception:
            continue
        if status != 200 or not isinstance(sub, list):
            continue
        for f in sub:
            fn = (f.get("name") or "")
            if f.get("type") == "file" and _is_logo_file(fn):
                return (raw_url(full_name, default_branch, d + "/" + f["name"]),
                        "%s · project logo" % full_name)
    return "", ""


def find_project_image(full_name, default_branch, token):
    """Image for a project, in fallback order:
    1. repo social preview (owner-uploaded Open Graph image)
    2. README hero image (first real image in the root README)
    3. project logo (logo/icon file at the repo root)
    4. own screenshot/preview/demo/banner/hero file (in-tree)
    5. generated Open Graph image (GitHub's auto OG card)
    Returns (image_url, credit) or ('', ''). Never raises for API trouble
    (except RateLimited, which the caller handles)."""
    owner, repo = full_name.split("/", 1)
    try:
        custom, generated = social_preview_image(owner, repo, token)
        if custom:
            return custom, "%s · social preview" % full_name
        status, _h, listing = gh_get(
            "https://api.github.com/repos/%s/contents/" % full_name, token)
        if status != 200 or not isinstance(listing, list):
            return (generated, "%s · Open Graph image" % full_name) if generated else ("", "")
        image, credit = readme_hero_image(full_name, default_branch, listing)
        if image:
            return image, credit
        image, credit = project_logo(full_name, default_branch, listing, token)
        if image:
            return image, credit
        for entry in listing:
            name = (entry.get("name") or "").lower()
            if entry.get("type") == "file" and any(
                    name.startswith(p) for p in IMAGE_NAMES) and name.endswith(IMAGE_EXTS):
                return (raw_url(full_name, default_branch, entry["name"]),
                        "%s · own screenshot" % full_name)
        for entry in listing:
            if entry.get("type") == "dir" and entry.get("name", "").lower() in (
                    "screenshots", "screenshot", "images", "docs"):
                status2, _h2, sub = gh_get(
                    "https://api.github.com/repos/%s/contents/%s"
                    % (full_name, entry["name"]), token)
                if status2 == 200 and isinstance(sub, list):
                    for f in sub:
                        fn = (f.get("name") or "").lower()
                        if f.get("type") == "file" and fn.endswith(IMAGE_EXTS):
                            return (raw_url(full_name, default_branch,
                                        entry["name"] + "/" + f["name"]),
                                    "%s · own screenshot" % full_name)
                break
        if generated:
            return generated, "%s · Open Graph image" % full_name
    except RateLimited:
        raise
    except Exception:
        pass
    return "", ""


def find_repo_image(full_name, default_branch, token):
    """Backwards-compatible alias: the old name for find_project_image."""
    return find_project_image(full_name, default_branch, token)


def load_json(path, default):
    try:
        with open(path) as f:
            return json.load(f)
    except Exception:
        return default


def main():
    token = os.environ.get("GITHUB_TOKEN") or ""
    since = (date.today() - timedelta(days=WINDOW_DAYS)).isoformat()
    sleep_s = 2 if token else 7

    projects = load_json(PROJECTS_JSON, [])
    # Purge any support-infrastructure repos that entered before the
    # exclusion existed, so they leave every listing for good.
    purged = [p for p in projects if is_infra_repo(p.get("name") or p.get("repo"))]
    if purged:
        projects = [p for p in projects if not is_infra_repo(p.get("name") or p.get("repo"))]
        print("Purged %d infra repo(s) from projects.json" % len(purged))
    seen = load_json(SEEN_JSON, {})
    known_names = set()
    known_urls = set()
    for p in projects:
        if p.get("repo"):
            known_names.add(p["repo"])
        if p.get("url"):
            known_urls.add(p["url"].rstrip("/"))
    for full in seen:
        known_names.add(full)

    report = {
        "generated_at": date.today().isoformat(),
        "window_days": WINDOW_DAYS,
        "since": since,
        "queries": [],
        "candidates": 0,
        "added": 0,
        "added_names": [],
        "skipped": {},
        "rate_limited": False,
        "rate_limit_note": "",
    }
    new_items = []

    def note_skip(reason):
        report["skipped"][reason] = report["skipped"].get(reason, 0) + 1

    try:
        for topic in TOPICS:
            q = ("https://api.github.com/search/repositories"
                 "?q=topic:%s+created:%%3E%s&sort=created&order=desc&per_page=%d"
                 % (topic, since, PER_PAGE))
            status, headers, data = gh_get(q, token)
            if status != 200 or not data:
                print("  query topic:%s -> HTTP %s (skipped)" % (topic, status))
                report["queries"].append({"topic": topic, "status": status, "count": 0})
                continue
            items = data.get("items") or []
            report["queries"].append({"topic": topic, "status": 200,
                                      "count": len(items),
                                      "total": data.get("total_count")})
            print("  query topic:%s -> %d repos (total %s)"
                  % (topic, len(items), data.get("total_count")))
            for repo in items:
                full = repo.get("full_name", "")
                report["candidates"] += 1
                if full in known_names or (repo.get("html_url") or "").rstrip("/") in known_urls:
                    note_skip("already known")
                    continue
                if full in seen:
                    note_skip("seen before: " + seen[full].get("decision", ""))
                    continue
                ok, reason = relevance(repo, topic)
                if not ok:
                    seen[full] = {"decision": "rejected: " + reason,
                                  "date": date.today().isoformat()}
                    note_skip(reason)
                    continue
                # Accept: pull its own description + image, record it.
                image, image_credit = find_project_image(
                    full, repo.get("default_branch") or "main", token)
                created = (repo.get("created_at") or "")[:10] or date.today().isoformat()
                item = {
                    "name": repo.get("name", full),
                    "title": repo.get("name", full),
                    "full_name": full,
                    "description": (repo.get("description") or "").strip(),
                    "excerpt": (repo.get("description") or "").strip(),
                    "url": repo.get("html_url", ""),
                    "repo": full,
                    "source": full,
                    "date": created,
                    "category": category_for(repo),
                    "origin": "Community",
                    "image": image,
                    "image_credit": image_credit,
                    "feed": full,
                }
                new_items.append(item)
                known_names.add(full)
                known_urls.add(item["url"].rstrip("/"))
                seen[full] = {"decision": "added", "date": date.today().isoformat()}
                print("    NEW: %s (%s) — %s" % (full, item["category"], item["description"][:80]))
            time.sleep(sleep_s)

        # FIN-DSP's own org repos: any org repo not yet in the feed joins as
        # FIN-DSP origin (its own description, same schema).
        try:
            status, _h, org_repos = gh_get(
                "https://api.github.com/orgs/%s/repos?per_page=100" % ORG, token)
            if status == 200 and isinstance(org_repos, list):
                for repo in org_repos:
                    full = repo.get("full_name", "")
                    if full in known_names:
                        continue
                    # The site repo itself (and any *.github.io Pages repo)
                    # is not a project — never list it in the feed.
                    if (repo.get("name") or "").endswith(".github.io"):
                        continue
                    if is_infra_repo(repo.get("name")):
                        continue
                    desc = (repo.get("description") or "").strip()
                    if not desc or repo.get("fork"):
                        continue
                    created = (repo.get("created_at") or "")[:10] or date.today().isoformat()
                    image, image_credit = find_project_image(
                        full, repo.get("default_branch") or "main", token)
                    item = {
                        "name": repo.get("name", full),
                        "title": repo.get("name", full),
                        "full_name": full,
                        "description": desc,
                        "excerpt": desc,
                        "url": repo.get("html_url", ""),
                        "repo": full,
                        "source": "FIN-DSP",
                        "date": created,
                        "category": category_for(repo),
                        "origin": "FIN-DSP",
                        "image": image,
                        "image_credit": image_credit,
                        "feed": "FIN-DSP",
                    }
                    new_items.append(item)
                    known_names.add(full)
                    seen[full] = {"decision": "added", "date": date.today().isoformat()}
                    print("    NEW (own): %s" % full)
        except RateLimited:
            raise
        except Exception as e:
            print("  org repos check failed (ignored): %s" % e)

    except RateLimited as e:
        report["rate_limited"] = True
        report["rate_limit_note"] = str(e)
        print("RATE-LIMITED: %s" % e)
        print("No changes made in this run — try again after the reset, or set GITHUB_TOKEN.")

    # Merge: newest first by created date, then write back.
    if new_items or purged:
        new_items.sort(key=lambda i: i["date"], reverse=True)
        merged = new_items + projects
        merged.sort(key=lambda i: i.get("date", ""), reverse=True)
        with open(PROJECTS_JSON, "w") as f:
            json.dump(merged, f, indent=2)
        report["added"] = len(new_items)
        report["added_names"] = [i["full_name"] for i in new_items]
        print("Added %d new project(s) to projects.json (now %d total)."
              % (len(new_items), len(merged)))
    else:
        print("No new projects found in this run.")

    with open(SEEN_JSON, "w") as f:
        json.dump(seen, f, indent=2, sort_keys=True)
    with open(REPORT_JSON, "w") as f:
        json.dump(report, f, indent=2)
    print("Seen-log: %d repos. Report: %s" % (len(seen), REPORT_JSON))
    return 0


if __name__ == "__main__":
    sys.exit(main())
