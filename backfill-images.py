#!/usr/bin/env python3
"""Backfill images for existing FIN-DSP projects that have none.

Uses discover.py's find_project_image chain (social preview -> README hero
-> project logo -> own screenshot -> generated Open Graph image) over every
entry in projects.json with an empty image field, and writes the results
back to projects.json and static/projects.json (the live site serves the
static copy).

Auth: GitHub API calls go through the registered custom.github credential
via the dynamic_credentials surrogate (same mechanism as push_files.py),
so the run has the 5000/hr authenticated limit and GraphQL works. This
script is for local backfill runs only — the twice-daily Actions workflow
runs discover.py, which uses GITHUB_TOKEN instead.

Usage: python3 backfill-images.py [--limit N] [--only FULL_NAME,...]
"""
import json
import os
import sys
import time
import urllib.request
import urllib.error

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response
import discover

HERE = os.path.dirname(os.path.abspath(__file__))
PROJECTS_JSON = os.path.join(HERE, "projects.json")
STATIC_JSON = os.path.join(HERE, "static", "projects.json")


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):
        raise RuntimeError("redirect refused")


def surrogate_get(url, token):
    """discover.gh_get replacement: same return shape, authed via surrogate."""
    headers = dict(discover.UA)
    req = urllib.request.Request(url, headers=headers)
    add_surrogate_to_request(req, "custom.github", allowed_hosts=["api.github.com"])
    try:
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=30) as resp:
            return resp.status, resp.headers, json.load(resp)
    except RuntimeError as e:
        # NoRedirect raised: the repo was renamed/transferred and GitHub
        # 302s to the new location. Treat as "not fetchable here" — the
        # caller skips the project instead of dying on one bad repo.
        if "redirect refused" in str(e):
            return 302, {}, None
        raise
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "replace")[:300]
        remaining = e.headers.get("X-RateLimit-Remaining")
        if e.code in (403, 429) and remaining == "0":
            raise discover.RateLimited("rate limit spent: %s" % body)
        return e.code, e.headers, None


def surrogate_graphql(query, token):
    """discover.gh_graphql replacement: authed via surrogate."""
    body = json.dumps({"query": query}).encode("utf-8")
    req = urllib.request.Request(
        "https://api.github.com/graphql", data=body, method="POST")
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("Content-Type", "application/json")
    req.add_header("User-Agent", discover.UA["User-Agent"])
    add_surrogate_to_request(req, "custom.github", allowed_hosts=["api.github.com"])
    try:
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=30) as resp:
            return read_json_response(resp)
    except urllib.error.HTTPError as e:
        remaining = e.headers.get("X-RateLimit-Remaining")
        if e.code in (403, 429) and remaining == "0":
            raise discover.RateLimited("rate limit spent")
        return None
    except Exception:
        return None


def default_branch(full_name):
    status, _h, repo = surrogate_get(
        "https://api.github.com/repos/%s" % full_name, "surrogate")
    if status == 200 and isinstance(repo, dict):
        return repo.get("default_branch") or "main"
    return None  # renamed, deleted, or otherwise unfetchable — skip it


def main():
    limit = None
    only = None
    args = sys.argv[1:]
    i = 0
    while i < len(args):
        if args[i] == "--limit" and i + 1 < len(args):
            limit = int(args[i + 1])
            i += 2
        elif args[i] == "--only" and i + 1 < len(args):
            only = set(args[i + 1].split(","))
            i += 2
        else:
            i += 1

    # Patch discover.py's API layer to use the surrogate.
    discover.gh_get = surrogate_get
    discover.gh_graphql = surrogate_graphql

    projects = discover.load_json(PROJECTS_JSON, [])
    todo = [p for p in projects if not p.get("image")]
    if only:
        todo = [p for p in todo if p.get("full_name") in only]
    if limit:
        todo = todo[:limit]
    print("backfill: %d projects without images (of %d total)"
          % (len(todo), len(projects)))

    filled = 0
    still_empty = []
    try:
        for n, p in enumerate(todo, 1):
            full = p.get("full_name") or p.get("repo") or ""
            if not full:
                continue
            branch = default_branch(full)
            if not branch:
                still_empty.append(full)
                print("  [%d/%d] %s -> (repo unfetchable, skipped)" % (n, len(todo), full))
                continue
            try:
                img, credit = discover.find_project_image(full, branch, "surrogate")
            except discover.RateLimited as e:
                print("RATE-LIMITED at %d/%d: %s — saving progress"
                      % (n, len(todo), e))
                break
            except Exception as e:
                still_empty.append(full)
                print("  [%d/%d] %s -> (error, skipped: %s)" % (n, len(todo), full, e))
                continue
            if img:
                p["image"] = img
                p["image_credit"] = credit
                filled += 1
                print("  [%d/%d] %s -> %s" % (n, len(todo), full, credit))
            else:
                still_empty.append(full)
                print("  [%d/%d] %s -> (none)" % (n, len(todo), full))
            time.sleep(0.2)
    finally:
        with open(PROJECTS_JSON, "w") as f:
            json.dump(projects, f, indent=2)
        with open(STATIC_JSON, "w") as f:
            json.dump(projects, f, indent=2)
    print("filled %d, still without image: %d" % (filled, len(still_empty)))
    if still_empty:
        print("still empty: " + ", ".join(still_empty[:20]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
