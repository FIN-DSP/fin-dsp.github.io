/* FIN-DSP section icons — one square glyph per forum section concept.
 *
 * Every section card on a group page carries two square chips before
 * the section name: the app's logo (static/js/group-logos.js — whose
 * category it is) and one of these concept icons (what the section is
 * about). Similar categories that carry over from app to app — Bug
 * Reports, Feature Requests, the archives, Help/Support, Songs, and
 * so on — use the SAME glyph in every app; only the app logo changes.
 *
 * Inline SVG, drawn as simple original glyphs: no icon font, no image
 * files, no extra requests (mobile load speed matters). One style
 * across all of them — 24x24 grid, same stroke weight, round caps —
 * in a chip the same size and background as the group logo chips
 * (28px square, dark #0d1117). The glyph colour is a fixed near-white
 * because the chip is dark in every theme: theme accent variables are
 * picked for the page background and some of them (a pure blue, a dark
 * navy) would vanish on the dark chip in light themes.
 *
 * Keyed by section concept, derived from the section label (the part
 * after " — " in the category name). An unmapped section falls back
 * to keyword rules, then a neutral compass — never a blank chip. */
(function () {
  "use strict";

  /* Glyph bodies on a 24x24 grid. Stroke style is set on the <svg>;
     filled dots/sparkles opt out with fill="currentColor" stroke="none". */
  var GLYPHS = {
    /* News — a newspaper. */
    news: '<rect x="3.5" y="5" width="13" height="14" rx="1.5"/>' +
      '<path d="M16.5 9.5h2a2 2 0 0 1 2 2V18a1.5 1.5 0 0 1-1.5 1.5h-2.5"/>' +
      '<rect x="6.5" y="8" width="4" height="4"/>' +
      '<path d="M13 8.5h1.5M13 11.5h1.5M6.5 15h8M6.5 17.5h8"/>',
    /* Help / Support — a lifebuoy. */
    help: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/>' +
      '<path d="M6 6l3.5 3.5M14.5 14.5L18 18M18 6l-3.5 3.5M9.5 14.5L6 18"/>',
    /* Community — people. */
    people: '<circle cx="9" cy="8.5" r="3.5"/>' +
      '<path d="M3.5 19.5c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5"/>' +
      '<circle cx="17" cy="9.5" r="2.8"/>' +
      '<path d="M16.4 15.2c2.2.3 3.7 1.7 4.2 4.3"/>',
    /* General discussion / chatter — a round chat bubble. */
    chat: '<path d="M21 11.5a8.5 8.5 0 0 1-12.7 7.4L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z"/>' +
      '<circle cx="8.5" cy="11.5" r="1.15" fill="currentColor" stroke="none"/>' +
      '<circle cx="12" cy="11.5" r="1.15" fill="currentColor" stroke="none"/>' +
      '<circle cx="15.5" cy="11.5" r="1.15" fill="currentColor" stroke="none"/>',
    /* Songs / Tracks — a pair of eighth notes. */
    music: '<path d="M9 18V6l10-2v11"/>' +
      '<circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/>',
    /* Free music downloads — notes with a down arrow. */
    download: '<path d="M8 16.5V5.5L15.5 4v10.5"/>' +
      '<circle cx="5.8" cy="16.5" r="2.2"/><circle cx="13.3" cy="14.5" r="2.2"/>' +
      '<path d="M19.5 12.5v6M17 16l2.5 2.5L22 16"/>',
    /* Bug Reports — a bug. */
    bug: '<ellipse cx="12" cy="13.5" rx="5" ry="6"/>' +
      '<path d="M9.6 8.2a2.9 2.9 0 0 1 4.8 0"/>' +
      '<path d="M10.2 5.6L8.2 3.4M13.8 5.6l2-2.2"/>' +
      '<path d="M12 8v11.5"/>' +
      '<path d="M7.3 11L4 9.4M7 14.8H3.6M7.6 18.3L4.6 20"/>' +
      '<path d="M16.7 11L20 9.4M17 14.8h3.4M16.4 18.3l3 1.7"/>',
    /* Archives — a storage box. */
    archive: '<rect x="3.5" y="4.5" width="17" height="4.5" rx="1"/>' +
      '<path d="M5.5 9v9.5A1.5 1.5 0 0 0 7 20h10a1.5 1.5 0 0 0 1.5-1.5V9"/>' +
      '<path d="M10 13h4"/>',
    /* Feature Requests / Ideas — a lightbulb. */
    bulb: '<path d="M12 3a6 6 0 0 1 3.5 10.9c-.7.5-1 1-1 2.1h-5c0-1.1-.3-1.6-1-2.1A6 6 0 0 1 12 3z"/>' +
      '<path d="M9.5 18.5h5M10.5 21h3"/>',
    /* Tips & Tricks — sparkles. */
    spark: '<path d="M10.5 3l1.9 5.6L18 10.5l-5.6 1.9L10.5 18l-1.9-5.6L3 10.5l5.6-1.9z" fill="currentColor" stroke="none"/>' +
      '<path d="M18.5 14.5l.95 2.8 2.8.95-2.8.95-.95 2.8-.95-2.8-2.8-.95 2.8-.95z" fill="currentColor" stroke="none"/>',
    /* Themes — a painter's palette. */
    palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2-1 2-2.1 0-.8.7-1.4 1.5-1.4H17a4 4 0 0 0 4-4c0-5-4-9.5-9-9.5z"/>' +
      '<circle cx="7.5" cy="10.5" r="1.15" fill="currentColor" stroke="none"/>' +
      '<circle cx="11" cy="7.3" r="1.15" fill="currentColor" stroke="none"/>' +
      '<circle cx="15.3" cy="9.3" r="1.15" fill="currentColor" stroke="none"/>',
    /* Tools — a wrench. */
    wrench: '<path d="M14.8 6.2a4.3 4.3 0 0 1 5.7-4.1L17.9 4.7l1.4 2.4 2.6-.6a4.3 4.3 0 0 1-5.6 4.7L8.2 19.3a2.05 2.05 0 0 1-2.9 0l-1.6-1.6a2.05 2.05 0 0 1 0-2.9z"/>',
    /* Tool Development / Development Corner — code brackets. */
    code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15"/>',
    /* Beginners Questions — a sprout. */
    sprout: '<path d="M12 21v-7.5"/>' +
      '<path d="M12 13.5c0-3.6-2.6-5.7-6.8-5.7 0 4.2 2.1 6.8 6.8 5.7z"/>' +
      '<path d="M12 11.5c0-3.6 2.6-5.7 6.8-5.7 0 4.2-2.1 6.8-6.8 5.7z"/>' +
      '<path d="M5 21h14"/>',
    /* Beginners Lua API Sandbox — a flask. */
    flask: '<path d="M10 3h4M10.5 3v5.2L5.8 17a2 2 0 0 0 1.8 3h8.8a2 2 0 0 0 1.8-3L13.5 8.2V3"/>' +
      '<path d="M8.2 14h7.6"/>' +
      '<circle cx="11" cy="17" r="0.9" fill="currentColor" stroke="none"/>' +
      '<circle cx="14" cy="17.8" r="0.7" fill="currentColor" stroke="none"/>',
    /* XML Fileformats & Tools — a file with brackets. */
    filecode: '<path d="M7.5 3H14l4 4v13a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V4.5A1.5 1.5 0 0 1 7.5 3z"/>' +
      '<path d="M14 3v4h4"/>' +
      '<path d="M10.2 12.2L8.2 14.7l2 2.5M13.8 12.2l2 2.5-2 2.5"/>',
    /* Competitions & Collaborations / Compos — a trophy. */
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/>' +
      '<path d="M7 5.5H4.6a2.5 2.5 0 0 0 2.7 4.9M17 5.5h2.4a2.5 2.5 0 0 1-2.7 4.9"/>' +
      '<path d="M12 14v2.8M9.8 16.8h4.4l.8 3.7H9zM7.5 20.5h9"/>',
    /* Off-Topic — a coffee cup. */
    coffee: '<path d="M5 10h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/>' +
      '<path d="M16 11h1.4a2.8 2.8 0 0 1 0 5.6H16"/>' +
      '<path d="M8.5 3.2c0 1.3-1 1.7-1 3M12.5 3.2c0 1.3-1 1.7-1 3"/>',
    /* Other Trackers — a grid of apps. */
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/>' +
      '<rect x="13" y="4" width="7" height="7" rx="1.5"/>' +
      '<rect x="4" y="13" width="7" height="7" rx="1.5"/>' +
      '<rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    /* Site Feedback — a comment bubble with lines. */
    comment: '<path d="M4 4h16v11H9.5L4 19.5z"/>' +
      '<path d="M7.5 8h9M7.5 11.5h6"/>',
    /* Technical Documents — a document. */
    document: '<path d="M7.5 3H14l4 4v13a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V4.5A1.5 1.5 0 0 1 7.5 3z"/>' +
      '<path d="M14 3v4h4"/>' +
      '<path d="M8.8 12.5h6.4M8.8 16h6.4M8.8 9h2.7"/>',
    /* French sections — a globe. */
    globe: '<circle cx="12" cy="12" r="8.5"/>' +
      '<path d="M3.5 12h17"/>' +
      '<path d="M12 3.5c2.3 2.3 3.5 5.2 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.2-3.5-8.5s1.2-6.2 3.5-8.5z"/>',
    /* MilkyPlay — a play button. */
    play: '<circle cx="12" cy="12" r="8.5"/>' +
      '<path d="M10 8.4l6.2 3.6L10 15.6z" fill="currentColor" stroke="none"/>',
    /* Neutral fallback — a compass. */
    compass: '<circle cx="12" cy="12" r="8.5"/>' +
      '<path d="M15.5 8.5l-2 5-5 2 2-5z"/>'
  };

  /* Exact section labels (lowercase) -> concept. Every section in the
     three groups is listed; shared concepts map to the same glyph in
     every app. */
  var BY_LABEL = {
    "news": "news",
    "support": "help",
    "help, support & bugs": "help",
    "help and questions": "help",
    "community": "people",
    "general discussion": "chat",
    "general chatter": "chat",
    "songs": "music",
    "tracks & songs": "music",
    "free music downloads": "download",
    "bug reports": "bug",
    "bug report archive": "archive",
    "feature request archive": "archive",
    "feature requests": "bulb",
    "ideas & suggestions": "bulb",
    "tips & tricks": "spark",
    "themes": "palette",
    "tools": "wrench",
    "tool development": "code",
    "development corner": "code",
    "beginners questions - renoise": "sprout",
    "beginners questions - redux": "sprout",
    "beginners lua api sandbox": "flask",
    "xml fileformats & tools": "filecode",
    "competitions & collaborations": "trophy",
    "compos": "trophy",
    "off-topic": "coffee",
    "other trackers": "grid",
    "site feedback": "comment",
    "technical documents": "document",
    "mpt-fr": "globe",
    "forum général (fr)": "globe",
    "openmpt (fr)": "globe",
    "milkyplay": "play",
    "milky tracker dev": "code",
    "general": "chat",
    "modules": "grid",
    "techniques and tricks": "spark",
    "bugs": "bug"
  };

  /* Keyword fallbacks for a future section that is not in the table
     above, most specific first so e.g. an archive of bug reports
     reads as an archive, not a bug. */
  var KEYWORDS = [
    ["archive", "archive"],
    ["sandbox", "flask"],
    ["xml", "filecode"],
    ["fileformat", "filecode"],
    ["download", "download"],
    ["bug", "bug"],
    ["news", "news"],
    ["announcement", "news"],
    ["theme", "palette"],
    ["beginner", "sprout"],
    ["develop", "code"],
    ["scripting", "code"],
    ["api", "code"],
    ["code", "code"],
    ["tool", "wrench"],
    ["idea", "bulb"],
    ["feature", "bulb"],
    ["suggestion", "bulb"],
    ["tip", "spark"],
    ["trick", "spark"],
    ["competition", "trophy"],
    ["compo", "trophy"],
    ["collab", "trophy"],
    ["feedback", "comment"],
    ["document", "document"],
    ["manual", "document"],
    ["tutorial", "document"],
    ["song", "music"],
    ["track", "music"],
    ["music", "music"],
    ["community", "people"],
    ["member", "people"],
    ["help", "help"],
    ["support", "help"],
    ["question", "help"],
    ["off-topic", "coffee"],
    ["off topic", "coffee"],
    ["play", "play"],
    ["general", "chat"],
    ["chat", "chat"],
    ["discussion", "chat"]
  ];

  function labelOf(section) {
    if (!section) return "";
    if (typeof section === "string") return section;
    if (section.label) return section.label;
    var name = section.name || "";
    var cut = name.indexOf(" — ");
    return cut > -1 ? name.slice(cut + 3) : name;
  }

  function conceptFor(section) {
    var label = labelOf(section).trim().toLowerCase();
    if (BY_LABEL[label]) return BY_LABEL[label];
    for (var i = 0; i < KEYWORDS.length; i++) {
      if (label.indexOf(KEYWORDS[i][0]) > -1) return KEYWORDS[i][1];
    }
    return "compass";
  }

  /* A square concept chip: same 28px dark tile as the group logo
     chips, glyph centred inside. Decorative — the section name sits
     right beside it — so it is hidden from assistive tech. */
  function iconChip(section) {
    var concept = conceptFor(section);
    var chip = document.createElement("span");
    chip.className = "sec-icon";
    chip.setAttribute("aria-hidden", "true");
    chip.style.cssText = "display:inline-flex;align-items:center;justify-content:center;flex:none;width:28px;height:28px;padding:2px;background:#0d1117;border:1px solid rgba(255,255,255,.18);border-radius:4px;box-sizing:border-box;color:#E8E8E8;";
    chip.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" ' +
      'stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      GLYPHS[concept] + "</svg>";
    return chip;
  }

  window.FIN_DSP_SECTION_ICONS = { chip: iconChip, concept: conceptFor };
})();
