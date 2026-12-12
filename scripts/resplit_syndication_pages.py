#!/usr/bin/env python3
"""Re-split FIN-DSP syndication article bodies into readable paragraphs.

The fetcher (scripts/fetch_feeds.py clean_text, pre-fix) collapsed every
RSS description into a single string, and the generator wrapped it in one
giant <p>. This script repairs the existing pages in place: it takes the
single body <p> between the byline and the source line, cleans it (the
same cleanup as the fixed clean_text), splits it into sentences, groups
them into paragraphs, separates any promo/show-notes block, and rewrites
the body as one <p> per paragraph.

Front matter (including the teaser), the byline and the source line are
preserved exactly. Already-multi-paragraph or very short bodies are
left alone. Area index pages (no synd-byline) are skipped.

Usage:  python3 scripts/resplit_syndication_pages.py [--dry-run]
Stdlib only.
"""
import html
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "content" / "syndication"

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fetch_feeds import clean_text  # noqa: E402  (cleanup pass)

ABBREV = {
    "dr", "mr", "mrs", "ms", "st", "no", "fig", "vol", "pp", "vs",
    "etc", "eg", "ie", "approx", "inc", "ltd", "jr", "sr", "u.s",
    "u.k", "a.m", "p.m", "jan", "feb", "mar", "apr", "jun", "jul",
    "aug", "sep", "sept", "oct", "nov", "dec", "prof", "rev", "hon",
    "capt", "sgt", "lt", "col", "gen", "ave", "blvd", "rd",
}

PROMO_MARKERS = (
    "show notes", "join us on patreon", "patreon", "merch",
    "sign up for our weekly newsletter", "weekly newsletter",
    "follow us on social media", "follow us on", "our website",
    "sign up for", "support the show", "buy us a coffee",
    "subscribe to", "join our patreon",
)


def split_sentences(text):
    """Split into sentences, not splitting after abbreviations, initials,
    decimals, or inside URLs."""
    sents = []
    start = 0
    for m in re.finditer(r"[.!?\u2026]+(\s+)(?=[\"'\u201c\(\[]?[A-Z0-9])", text):
        end = m.start()
        # Word immediately before the sentence-ending punctuation.
        before = text[:end]
        wm = re.search(r"([A-Za-z][A-Za-z.]*)\s*$", before)
        word = wm.group(1).lower().rstrip(".") if wm else ""
        # Skip if abbreviation, single initial, or decimal number.
        if word in ABBREV or (len(word) == 1 and word.isalpha()):
            continue
        if re.search(r"\d\s*$", before):
            continue
        sents.append(text[start:end + len(m.group(0)) - len(m.group(1))].strip())
        start = m.end()
    tail = text[start:].strip()
    if tail:
        sents.append(tail)
    return [s for s in sents if s]


def group_paragraphs(sents, min_words=40, max_words=65, max_sents=3):
    """Group sentences into paragraphs of ~3 sentences / ~65 words.
    A 1-sentence final paragraph is fine (a concluding line); only
    merge it back when it is a tiny stub under 10 words."""
    paras, cur, cur_words = [], [], 0
    for s in sents:
        w = len(s.split())
        if cur and (len(cur) >= max_sents or cur_words + w > max_words):
            paras.append(" ".join(cur))
            cur, cur_words = [], 0
        cur.append(s)
        cur_words += w
    if cur:
        if len(paras) and len(cur) == 1 and len(cur[0].split()) < 10:
            paras[-1] = paras[-1] + " " + cur[0]
        else:
            paras.append(" ".join(cur))
    # If the whole text is short, keep it as one paragraph.
    if len(paras) > 1 and sum(len(p.split()) for p in paras) < min_words:
        return [" ".join(sents)]
    return paras


def split_promo(paras):
    """Split off a trailing promo/show-notes block into its own paragraph(s)."""
    for i, p in enumerate(paras):
        low = p.lower()
        if any(mk in low for mk in PROMO_MARKERS):
            # Find the first promo sentence inside this paragraph.
            sents = split_sentences(p)
            for j, s in enumerate(sents):
                if any(mk in s.lower() for mk in PROMO_MARKERS):
                    head = " ".join(sents[:j])
                    tail = " ".join(sents[j:])
                    out = paras[:i]
                    if head.strip():
                        out.append(head)
                    if tail.strip():
                        out.append(tail)
                    out.extend(paras[i + 1:])
                    return out
            return paras[:i] + [p] + paras[i + 1:]
    return paras


def resplit_body(body_html):
    """Return (new_body_html, n_paras) for one article body <p>."""
    text = html.unescape(body_html)
    text = clean_text(text)
    if not text:
        return None, 0
    sents = split_sentences(text)
    if len(sents) < 3:
        return None, 0
    paras = group_paragraphs(sents)
    paras = split_promo(paras)
    if len(paras) < 2:
        return None, 0
    out = "".join(f"<p>{html.escape(p)}</p>\n\n" for p in paras)
    return out.rstrip("\n"), len(paras)


def main():
    dry = "--dry-run" in sys.argv
    changed = 0
    left = 0
    skipped = 0
    for path in sorted(OUT_DIR.glob("*.md")):
        text = path.read_text(encoding="utf-8")
        if "synd-byline" not in text:
            skipped += 1
            continue
        # Body <p> is the plain <p>...</p> between byline and source line.
        m = re.search(
            r'(<p class="synd-byline">.*?</p>\n\n)'
            r'(<p>.*?</p>)'
            r'(\n\n<p class="synd-source">.*?</p>)',
            text, flags=re.S)
        if not m:
            left += 1
            continue
        inner = m.group(2)[3:-4]  # strip <p>...</p>
        new_body, n = resplit_body(inner)
        if new_body is None:
            left += 1
            continue
        new_text = text[:m.start(2)] + new_body + text[m.end(2):]
        if new_text == text:
            left += 1
            continue
        changed += 1
        if not dry:
            path.write_text(new_text, encoding="utf-8")
        if changed <= 5:
            print(f"{path.name}: 1 -> {n} paragraphs")
    print(f"changed: {changed}  left alone: {left}  skipped (area pages): {skipped}"
          + ("  (dry run)" if dry else ""))


if __name__ == "__main__":
    main()
