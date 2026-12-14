/* FIN-DSP Community — configuration.
 *
 * Everything deployment-specific lives in this one file. The app code in
 * community.js never hard-codes an org, a repo, a login, or a group: point
 * this file at another project and the same layer runs there.
 *
 * Milestone 1 (Dec 12, 2026): Renoise only. Other trackers stay held until
 * the Renoise example is approved. To open another app later, append one
 * entry to `groups` below — no code changes.
 */

window.FIN_DSP_COMMUNITY_CONFIG = {
  /* GitHub sign-in. Auth-code + PKCE through a small Cloudflare
   * Worker that does the code-to-token exchange — the browser-only
   * device flow cannot run from a page (GitHub's login endpoints
   * send no CORS headers and 404 the preflight, verified Dec 13,
   * 2026). The Client ID is a public identifier, not a secret: it
   * appears in the login flow by design. The client secret lives in
   * the Worker's environment only. There is NO client secret in this
   * repo and none must ever be stored here. */
  clientId: "Ov23liJC5W0GEkGXOZtd",

  /* The Worker endpoint that swaps the sign-in code for a token. */
  authWorker: "https://findsp-auth.ctpenergy.workers.dev/exchange",

  /* E2E messaging Worker (ciphertext only, D1-backed). */
  msgWorker: "https://findsp-msg.ctpenergy.workers.dev",

  /* Where the conversations live. One discussions repo per app, each
   * outside the main pages: GitHub caps a repo at 25 discussion
   * categories, so one shared repo cannot hold every app's sections.
   * A group is a set of sections, and each section is a category
   * inside that group's own discussions repo (discussionsRepo below).
   * One sign-in still covers every group. */
  org: "FIN-DSP",

  /* Where attached files live. OFFSITE ONLY — never in the site repo
   * (fin-dsp.github.io) and never in a discussions repo:
   * "themes and attachments = space", so files go to a separate repo
   * per tracker, and the post carries only the link. A group uploads
   * to its own attachmentsRepo; anything FIN-DSP-level goes to
   * generalAttachmentsRepo. */
  generalAttachmentsRepo: "fin-dsp-attachments-general",

  /* Where sign-in lands: your own wall. */
  landing: "/wall/",

  /* Portal hero artwork: one master per app, graded to every site
     theme (216 variants), served from the media repo — never the
     site repo. File name is <group id>-<theme>.webp; the portal
     swaps the variant when the theme switches. */
  portalHeroBase: "https://ctp-magazine.github.io/ctp-magazine-images/images/fin-dsp/portal-heroes/",

  /* The wall. Personal wall posts live as discussions in their own
   * repo (fin-dsp-discussions-wall), in the category named below —
   * looked up by exact name at runtime, never by a hard-coded ID.
   * Attachments on wall posts go to generalAttachmentsRepo above. */
  wall: {
    enabled: true,
    discussionsRepo: "fin-dsp-discussions-wall",
    category: "Wall"
  },

  /* Groups. One entry per app space. `discussionsRepo` is the
   * group's own discussions repo (one per tracker — see above).
   * `sections` is what the group shows: one entry per section, each
   * naming the exact discussion category in that repo. `name` must
   * match the category name exactly (the app looks it up by name);
   * `label` is the short name shown in the forum. The group's clean
   * site link is /community/<id>/ — one-word lowercase ids. */
  /* Group families — kept separate everywhere groups are listed:
   * Trackers (conventional computer trackers, tier order),
   * Composition (compositional environments — Psycle, Buzz,
   * BespokeSynth, VCV Rack, SunVox), DAWs (alphabetical). */
  families: [
    { id: "trackers", label: "Trackers", kick: "Tracker Portals", desc: "Conventional computer trackers, in tier order — patterns, samples and modules." },
    { id: "composition", label: "Composition", kick: "Composition Portals", desc: "Compositional environments — modular machines you wire together to compose." },
    { id: "daws", label: "DAWs", kick: "DAW Portals", desc: "Digital audio workstations, alphabetical — recording, production and mixing." }
  ],

  groups: [
    {
      id: "renoise",
      name: "Renoise",
      family: "trackers",
      tagline: "2002–present · the top tracker in the industry today",
      portal: "/trackers/renoise/",
      /* Attached files for this group go ONLY to this offsite repo. */
      attachmentsRepo: "fin-dsp-attachments-renoise",
      /* This group's conversations live in its own discussions repo. */
      discussionsRepo: "fin-dsp-discussions-renoise",
      sections: [
        { name: "Renoise — General Discussion", label: "General Discussion", desc: "Announcements, updates and general talk that doesn't fit anywhere else." },
        { name: "Renoise — Help, Support & Bugs", label: "Help, Support & Bugs", desc: "Problems, questions and bug reports for Renoise. Check the manual and tutorials first." },
        { name: "Renoise — Beginners Questions - Renoise", label: "Beginners Questions - Renoise", desc: "Beginner questions about Renoise." },
        { name: "Renoise — Beginners Questions - Redux", label: "Beginners Questions - Redux", desc: "Beginner questions about Redux." },
        { name: "Renoise — Ideas & suggestions", label: "Ideas & suggestions", desc: "Brainstorming, ideas and feature suggestions for Renoise." },
        { name: "Renoise — Tips & Tricks", label: "Tips & Tricks", desc: "Share your Renoise composing tips and tricks." },
        { name: "Renoise — Songs", label: "Songs", desc: "Announce and discuss songs or albums made with Renoise." },
        { name: "Renoise — Competitions & Collaborations", label: "Competitions & Collaborations", desc: "Competitions and collaborations around songs made with Renoise." },
        { name: "Renoise — Tools", label: "Tools", desc: "Announce and discuss Renoise scripting tools." },
        { name: "Renoise — Tool Development", label: "Tool Development", desc: "Technical Q&A for the Renoise Lua scripting API." },
        { name: "Renoise — Beginners Lua API Sandbox", label: "Beginners Lua API Sandbox", desc: "Beginner practice space for the Renoise Lua scripting API." },
        { name: "Renoise — XML Fileformats & Tools", label: "XML Fileformats & Tools", desc: "Renoise XML file formats and tools." },
        { name: "Renoise — Themes", label: "Themes", desc: "Upload Renoise themes — theme files only." },
        { name: "Renoise — Off-Topic", label: "Off-Topic", desc: "Talk about anything not related to Renoise, with other Renoise users." },
        { name: "Other Trackers", label: "Other Trackers", desc: "Talk about other interesting trackers and related music apps." },
        { name: "Site Feedback", label: "Site Feedback", desc: "Talk about this forum — how it's organised, how it works, and how to make it better." }
      ]
    },
    {
      id: "openmpt",
      name: "OpenMPT",
      family: "trackers",
      tagline: "1997–present · the broadest traditional tracker — MOD, XM, IT, S3M and VST",
      portal: "/trackers/openmpt/",
      /* Attached files for this group go ONLY to this offsite repo. */
      attachmentsRepo: "fin-dsp-attachments-openmpt",
      discussionsRepo: "fin-dsp-discussions-openmpt",
      sections: [
        { name: "OpenMPT — Help and Questions", label: "Help and Questions", desc: "Ask here if you need help with OpenMPT, plugins, etc." },
        { name: "OpenMPT — Technical Documents", label: "Technical Documents", desc: "Questions and tutorials worth keeping. Reply-only — post in the help forum and a moderator moves the good ones here." },
        { name: "OpenMPT — Development Corner", label: "Development Corner", desc: "For questions about the OpenMPT / libopenmpt source code and general development related discussion." },
        { name: "OpenMPT — General Chatter", label: "General Chatter", desc: "For general topics and off-topic talk." },
        { name: "OpenMPT — Compos", label: "Compos", desc: "OpenMPT music competitions." },
        { name: "OpenMPT — Free Music Downloads", label: "Free Music Downloads", desc: "Post links to your music here so people can find it easily — include genre, file type and file size." },
        { name: "OpenMPT — MPT-FR", label: "MPT-FR", desc: "The French sub-community, previously an independent website called MPT-FR." },
        { name: "OpenMPT — Forum général (FR)", label: "Forum général (FR)", desc: "General discussion in French." },
        { name: "OpenMPT — OpenMPT (FR)", label: "OpenMPT (FR)", desc: "OpenMPT discussion in French." },
        { name: "OpenMPT — Bug Reports", label: "Bug Reports", desc: "Bug reports — new bugs go to the OpenMPT issue tracker; discuss them here first." },
        { name: "OpenMPT — Bug Report Archive", label: "Bug Report Archive", desc: "Archived bug reports." },
        { name: "OpenMPT — Feature Requests", label: "Feature Requests", desc: "Feature requests — new ones go to the OpenMPT issue tracker; discuss them here first." },
        { name: "OpenMPT — Feature Request Archive", label: "Feature Request Archive", desc: "Archived feature requests." }
      ]
    },
    {
      id: "milkytracker",
      name: "MilkyTracker",
      family: "trackers",
      tagline: "2005–present · FastTracker II, rebuilt for every platform",
      portal: "/trackers/milkytracker/",
      /* Attached files for this group go ONLY to this offsite repo. */
      attachmentsRepo: "fin-dsp-attachments-milkytracker",
      discussionsRepo: "fin-dsp-discussions-milkytracker",
      sections: [
        { name: "MilkyTracker — News", label: "News", desc: "News about MilkyTracker." },
        { name: "MilkyTracker — Support", label: "Support", desc: "Support forum for MilkyTracker." },
        { name: "MilkyTracker — Community", label: "Community", desc: "Anything else you might want to discuss with the MilkyTracker community." },
        { name: "MilkyTracker — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "MilkyTracker — Bug Reports", label: "Bug Reports", desc: "If you found something odd in MilkyTracker please post detailed description here." },
        { name: "MilkyTracker — Bug Report Archive", label: "Bug Report Archive", desc: "Archived bug reports." },
        { name: "MilkyTracker — Feature Requests", label: "Feature Requests", desc: "Please post your MilkyTracker feature requests here." },
        { name: "MilkyTracker — Feature Request Archive", label: "Feature Request Archive", desc: "Archived feature requests." },
        { name: "MilkyTracker — MilkyPlay", label: "MilkyPlay", desc: "Talk about the MilkyPlay MOD player application — bugs and comments welcome." },
        { name: "Milky Tracker Dev", label: "Milky Tracker Dev", desc: "Extending MilkyTracker — per-channel DSP, Csound integration, new features, development." }
      ]
    },
    {
      id: "sunvox",
      name: "SunVox",
      family: "composition",
      tagline: "2008–present · modular synth + tracker, on almost anything",
      portal: "/trackers/sunvox/",
      /* Attached files for this group go ONLY to this offsite repo. */
      attachmentsRepo: "fin-dsp-attachments-sunvox",
      discussionsRepo: "fin-dsp-discussions-sunvox",
      /* No graded hero asset yet — the theme-colored pattern grid
         fills the hero band for now (see heroArt in community.js). */
      heroArt: "grid",
      /* Sections match SunVox's own forum at warmplace.ru. */
      sections: [
        { name: "SunVox — General", label: "General", desc: "General SunVox talk — news, questions and everything that doesn't fit anywhere else." },
        { name: "SunVox — Modules", label: "Modules", desc: "Share and discuss SunVox modules, metamodules and project files." },
        { name: "SunVox — Feature Requests", label: "Feature Requests", desc: "Ideas and feature requests for SunVox." },
        { name: "SunVox — Techniques and Tricks", label: "Techniques and Tricks", desc: "Composing techniques, routing tricks and sound-design tips for SunVox." },
        { name: "SunVox — Bugs", label: "Bugs", desc: "Bug reports for SunVox — what happened, on which device, and how to make it happen again." }
      ]
    },
    /* Tier order: Renoise (T1) · OpenMPT, MilkyTracker, SunVox,
       Schism Tracker (T2) · Furnace, WaveTracker (T3). Schism
       Tracker's slot is reserved between SunVox and Furnace —
       insert its group there when built, so the portals list
       always matches the tiers. */
    {
      id: "furnace",
      name: "Furnace",
      family: "trackers",
      tagline: "2021–present · one tracker, dozens of sound chips",
      portal: "/trackers/furnace/",
      /* Attached files for this group go ONLY to this offsite repo. */
      attachmentsRepo: "fin-dsp-attachments-furnace",
      discussionsRepo: "fin-dsp-discussions-furnace",
      /* No graded hero asset yet — the theme-colored pattern grid
         fills the hero band for now (see heroArt in community.js). */
      heroArt: "grid",
      /* Furnace has no forum of its own — standard section set. */
      sections: [
        { name: "Furnace — News", label: "News", desc: "News about Furnace — releases, developer builds and chip support." },
        { name: "Furnace — Support", label: "Support", desc: "Support forum for Furnace — setup, chips, instruments and exports." },
        { name: "Furnace — Community", label: "Community", desc: "Anything else you might want to discuss with the Furnace community." },
        { name: "Furnace — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your chiptunes? Post about your creations here." },
        { name: "Furnace — Bug Reports", label: "Bug Reports", desc: "If you found something odd in Furnace please post a detailed description here." },
        { name: "Furnace — Feature Requests", label: "Feature Requests", desc: "Please post your Furnace feature requests here — new chips, formats and workflow ideas." }
      ]
    },
    {
      id: "wavetracker",
      name: "WaveTracker",
      family: "trackers",
      tagline: "2024–present · free open-source wavetable tracker",
      portal: "/trackers/wavetracker/",
      /* Attached files for this group go ONLY to this offsite repo. */
      attachmentsRepo: "fin-dsp-attachments-wavetracker",
      discussionsRepo: "fin-dsp-discussions-wavetracker",
      /* No graded hero asset yet — the theme-colored pattern grid
         fills the hero band for now (see heroArt in community.js). */
      heroArt: "grid",
      /* WaveTracker has no forum of its own — standard section set. */
      sections: [
        { name: "WaveTracker — News", label: "News", desc: "News about WaveTracker — releases and development updates." },
        { name: "WaveTracker — Support", label: "Support", desc: "Support forum for WaveTracker — setup, instruments, waves and exports." },
        { name: "WaveTracker — Community", label: "Community", desc: "Anything else you might want to discuss with the WaveTracker community." },
        { name: "WaveTracker — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "WaveTracker — Bug Reports", label: "Bug Reports", desc: "If you found something odd in WaveTracker please post a detailed description here." },
        { name: "WaveTracker — Feature Requests", label: "Feature Requests", desc: "Please post your WaveTracker feature requests here." }
      ]
    },
    {
      id: "trackerpro",
      name: "Tracker Pro",
      family: "trackers",
      tagline: "2026–present · Dubspot's touch-first tracker for iPhone, iPad and Mac",
      portal: "/trackers/tracker-pro/",
      attachmentsRepo: "fin-dsp-attachments-trackerpro",
      discussionsRepo: "fin-dsp-discussions-trackerpro",
      heroArt: "grid",
      sections: [
        { name: "Tracker Pro — News", label: "News", desc: "News about Tracker Pro — releases and development updates." },
        { name: "Tracker Pro — Support", label: "Support", desc: "Support forum for Tracker Pro — setup, workflow and exports." },
        { name: "Tracker Pro — Community", label: "Community", desc: "Anything else you might want to discuss with the Tracker Pro community." },
        { name: "Tracker Pro — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "Tracker Pro — Bug Reports", label: "Bug Reports", desc: "If you found something odd in Tracker Pro please post a detailed description here." },
        { name: "Tracker Pro — Feature Requests", label: "Feature Requests", desc: "Please post your Tracker Pro feature requests here." }
      ]
    },
    {
      id: "precyne",
      name: "Precyne",
      family: "trackers",
      tagline: "2026–present · a tracker DAW with timeline and clips",
      portal: "/trackers/precyne/",
      attachmentsRepo: "fin-dsp-attachments-precyne",
      discussionsRepo: "fin-dsp-discussions-precyne",
      heroArt: "grid",
      sections: [
        { name: "Precyne — News", label: "News", desc: "News about Precyne — releases and development updates." },
        { name: "Precyne — Support", label: "Support", desc: "Support forum for Precyne — setup, workflow and exports." },
        { name: "Precyne — Community", label: "Community", desc: "Anything else you might want to discuss with the Precyne community." },
        { name: "Precyne — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "Precyne — Bug Reports", label: "Bug Reports", desc: "If you found something odd in Precyne please post a detailed description here." },
        { name: "Precyne — Feature Requests", label: "Feature Requests", desc: "Please post your Precyne feature requests here." }
      ]
    },
    {
      id: "wisetracker",
      name: "WiseTracker",
      family: "trackers",
      tagline: "2026–present · free tracker built with AI — runs as a VST3 inside any DAW",
      portal: "/trackers/wisetracker/",
      attachmentsRepo: "fin-dsp-attachments-wisetracker",
      discussionsRepo: "fin-dsp-discussions-wisetracker",
      heroArt: "grid",
      sections: [
        { name: "WiseTracker — News", label: "News", desc: "News about WiseTracker — releases and development updates." },
        { name: "WiseTracker — Support", label: "Support", desc: "Support forum for WiseTracker — setup, workflow and exports." },
        { name: "WiseTracker — Community", label: "Community", desc: "Anything else you might want to discuss with the WiseTracker community." },
        { name: "WiseTracker — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "WiseTracker — Bug Reports", label: "Bug Reports", desc: "If you found something odd in WiseTracker please post a detailed description here." },
        { name: "WiseTracker — Feature Requests", label: "Feature Requests", desc: "Please post your WiseTracker feature requests here." }
      ]
    },
    {
      id: "moosetracker",
      name: "Moose Tracker",
      family: "trackers",
      tagline: "2026–present · the AI-driven tracker — your AI writes, Moose plays",
      portal: "/trackers/moose-tracker/",
      attachmentsRepo: "fin-dsp-attachments-moosetracker",
      discussionsRepo: "fin-dsp-discussions-moosetracker",
      heroArt: "grid",
      sections: [
        { name: "Moose Tracker — News", label: "News", desc: "News about Moose Tracker — releases and development updates." },
        { name: "Moose Tracker — Support", label: "Support", desc: "Support forum for Moose Tracker — setup, workflow and exports." },
        { name: "Moose Tracker — Community", label: "Community", desc: "Anything else you might want to discuss with the Moose Tracker community." },
        { name: "Moose Tracker — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "Moose Tracker — Bug Reports", label: "Bug Reports", desc: "If you found something odd in Moose Tracker please post a detailed description here." },
        { name: "Moose Tracker — Feature Requests", label: "Feature Requests", desc: "Please post your Moose Tracker feature requests here." }
      ]
    },
    {
      id: "pockettracker",
      name: "PocketTracker",
      family: "trackers",
      tagline: "2025–present · free open-source tracker for small screens",
      portal: "/trackers/pockettracker/",
      attachmentsRepo: "fin-dsp-attachments-pockettracker",
      discussionsRepo: "fin-dsp-discussions-pockettracker",
      heroArt: "grid",
      sections: [
        { name: "PocketTracker — News", label: "News", desc: "News about PocketTracker — releases and development updates." },
        { name: "PocketTracker — Support", label: "Support", desc: "Support forum for PocketTracker — setup, workflow and exports." },
        { name: "PocketTracker — Community", label: "Community", desc: "Anything else you might want to discuss with the PocketTracker community." },
        { name: "PocketTracker — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "PocketTracker — Bug Reports", label: "Bug Reports", desc: "If you found something odd in PocketTracker please post a detailed description here." },
        { name: "PocketTracker — Feature Requests", label: "Feature Requests", desc: "Please post your PocketTracker feature requests here." }
      ]
    },
    {
      id: "plynth",
      name: "plynth",
      family: "trackers",
      tagline: "2026–present · a gamepad-controlled tracker for Steam Deck",
      portal: "/trackers/plynth/",
      attachmentsRepo: "fin-dsp-attachments-plynth",
      discussionsRepo: "fin-dsp-discussions-plynth",
      heroArt: "grid",
      sections: [
        { name: "plynth — News", label: "News", desc: "News about plynth — releases and development updates." },
        { name: "plynth — Support", label: "Support", desc: "Support forum for plynth — setup, workflow and exports." },
        { name: "plynth — Community", label: "Community", desc: "Anything else you might want to discuss with the plynth community." },
        { name: "plynth — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "plynth — Bug Reports", label: "Bug Reports", desc: "If you found something odd in plynth please post a detailed description here." },
        { name: "plynth — Feature Requests", label: "Feature Requests", desc: "Please post your plynth feature requests here." }
      ]
    },
    {
      id: "bambootracker",
      name: "BambooTracker",
      family: "trackers",
      tagline: "FM tracking for the Yamaha YM2608",
      portal: "/trackers/bambootracker/",
      attachmentsRepo: "fin-dsp-attachments-bambootracker",
      discussionsRepo: "fin-dsp-discussions-bambootracker",
      heroArt: "grid",
      sections: [
        { name: "BambooTracker — News", label: "News", desc: "News about BambooTracker — releases and development updates." },
        { name: "BambooTracker — Support", label: "Support", desc: "Support forum for BambooTracker — setup, workflow and exports." },
        { name: "BambooTracker — Community", label: "Community", desc: "Anything else you might want to discuss with the BambooTracker community." },
        { name: "BambooTracker — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "BambooTracker — Bug Reports", label: "Bug Reports", desc: "If you found something odd in BambooTracker please post a detailed description here." },
        { name: "BambooTracker — Feature Requests", label: "Feature Requests", desc: "Please post your BambooTracker feature requests here." }
      ]
    },
    {
      id: "fasttrackerii",
      name: "FastTracker II",
      family: "trackers",
      tagline: "1993–1998 · the undisputed king of DOS — 32 channels, XM format",
      portal: "/trackers/fasttracker-ii/",
      attachmentsRepo: "fin-dsp-attachments-fasttrackerii",
      discussionsRepo: "fin-dsp-discussions-fasttrackerii",
      heroArt: "grid",
      sections: [
        { name: "FastTracker II — News", label: "News", desc: "News about FastTracker II — releases and development updates." },
        { name: "FastTracker II — Support", label: "Support", desc: "Support forum for FastTracker II — setup, workflow and exports." },
        { name: "FastTracker II — Community", label: "Community", desc: "Anything else you might want to discuss with the FastTracker II community." },
        { name: "FastTracker II — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "FastTracker II — Bug Reports", label: "Bug Reports", desc: "If you found something odd in FastTracker II please post a detailed description here." },
        { name: "FastTracker II — Feature Requests", label: "Feature Requests", desc: "Please post your FastTracker II feature requests here." }
      ]
    },
    {
      id: "protracker",
      name: "ProTracker",
      family: "trackers",
      tagline: "1990–1998 · the Amiga standard — the MOD format, fixed and finished",
      portal: "/trackers/protracker/",
      attachmentsRepo: "fin-dsp-attachments-protracker",
      discussionsRepo: "fin-dsp-discussions-protracker",
      heroArt: "grid",
      sections: [
        { name: "ProTracker — News", label: "News", desc: "News about ProTracker — releases and development updates." },
        { name: "ProTracker — Support", label: "Support", desc: "Support forum for ProTracker — setup, workflow and exports." },
        { name: "ProTracker — Community", label: "Community", desc: "Anything else you might want to discuss with the ProTracker community." },
        { name: "ProTracker — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "ProTracker — Bug Reports", label: "Bug Reports", desc: "If you found something odd in ProTracker please post a detailed description here." },
        { name: "ProTracker — Feature Requests", label: "Feature Requests", desc: "Please post your ProTracker feature requests here." }
      ]
    },
    {
      id: "psycle",
      name: "Psycle",
      family: "composition",
      tagline: "modular composition environment — machines, patterns and plugins",
      attachmentsRepo: "fin-dsp-attachments-psycle",
      discussionsRepo: "fin-dsp-discussions-psycle",
      heroArt: "grid",
      sections: [
        { name: "Psycle — News", label: "News", desc: "News about Psycle — releases and development updates." },
        { name: "Psycle — Support", label: "Support", desc: "Support forum for Psycle — setup, workflow and exports." },
        { name: "Psycle — Community", label: "Community", desc: "Anything else you might want to discuss with the Psycle community." },
        { name: "Psycle — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "Psycle — Bug Reports", label: "Bug Reports", desc: "If you found something odd in Psycle please post a detailed description here." },
        { name: "Psycle — Feature Requests", label: "Feature Requests", desc: "Please post your Psycle feature requests here." }
      ]
    },
    {
      id: "buzz",
      name: "Jeskola Buzz",
      family: "composition",
      tagline: "modular composition environment — machines wired into songs",
      attachmentsRepo: "fin-dsp-attachments-buzz",
      discussionsRepo: "fin-dsp-discussions-buzz",
      heroArt: "grid",
      sections: [
        { name: "Jeskola Buzz — News", label: "News", desc: "News about Jeskola Buzz — releases and development updates." },
        { name: "Jeskola Buzz — Support", label: "Support", desc: "Support forum for Jeskola Buzz — setup, workflow and exports." },
        { name: "Jeskola Buzz — Community", label: "Community", desc: "Anything else you might want to discuss with the Jeskola Buzz community." },
        { name: "Jeskola Buzz — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "Jeskola Buzz — Bug Reports", label: "Bug Reports", desc: "If you found something odd in Jeskola Buzz please post a detailed description here." },
        { name: "Jeskola Buzz — Feature Requests", label: "Feature Requests", desc: "Please post your Jeskola Buzz feature requests here." }
      ]
    },
    {
      id: "bespokesynth",
      name: "BespokeSynth",
      family: "composition",
      tagline: "modular composition environment — build your own instrument",
      attachmentsRepo: "fin-dsp-attachments-bespokesynth",
      discussionsRepo: "fin-dsp-discussions-bespokesynth",
      heroArt: "grid",
      sections: [
        { name: "BespokeSynth — News", label: "News", desc: "News about BespokeSynth — releases and development updates." },
        { name: "BespokeSynth — Support", label: "Support", desc: "Support forum for BespokeSynth — setup, workflow and exports." },
        { name: "BespokeSynth — Community", label: "Community", desc: "Anything else you might want to discuss with the BespokeSynth community." },
        { name: "BespokeSynth — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "BespokeSynth — Bug Reports", label: "Bug Reports", desc: "If you found something odd in BespokeSynth please post a detailed description here." },
        { name: "BespokeSynth — Feature Requests", label: "Feature Requests", desc: "Please post your BespokeSynth feature requests here." }
      ]
    },
    {
      id: "vcvrack",
      name: "VCV Rack",
      family: "composition",
      tagline: "modular composition environment — virtual Eurorack, patch anything",
      attachmentsRepo: "fin-dsp-attachments-vcvrack",
      discussionsRepo: "fin-dsp-discussions-vcvrack",
      heroArt: "grid",
      sections: [
        { name: "VCV Rack — News", label: "News", desc: "News about VCV Rack — releases and development updates." },
        { name: "VCV Rack — Support", label: "Support", desc: "Support forum for VCV Rack — setup, workflow and exports." },
        { name: "VCV Rack — Community", label: "Community", desc: "Anything else you might want to discuss with the VCV Rack community." },
        { name: "VCV Rack — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "VCV Rack — Bug Reports", label: "Bug Reports", desc: "If you found something odd in VCV Rack please post a detailed description here." },
        { name: "VCV Rack — Feature Requests", label: "Feature Requests", desc: "Please post your VCV Rack feature requests here." }
      ]
    },
    {
      id: "ableton",
      name: "Ableton Live",
      family: "daws",
      tagline: "DAW · session and arrangement, the live-performance standard",
      attachmentsRepo: "fin-dsp-attachments-ableton",
      discussionsRepo: "fin-dsp-discussions-ableton",
      heroArt: "grid",
      sections: [
        { name: "Ableton Live — News", label: "News", desc: "News about Ableton Live — releases and development updates." },
        { name: "Ableton Live — Support", label: "Support", desc: "Support forum for Ableton Live — setup, workflow and exports." },
        { name: "Ableton Live — Community", label: "Community", desc: "Anything else you might want to discuss with the Ableton Live community." },
        { name: "Ableton Live — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "Ableton Live — Bug Reports", label: "Bug Reports", desc: "If you found something odd in Ableton Live please post a detailed description here." },
        { name: "Ableton Live — Feature Requests", label: "Feature Requests", desc: "Please post your Ableton Live feature requests here." }
      ]
    },
    {
      id: "ardour",
      name: "Ardour",
      family: "daws",
      tagline: "DAW · free open-source recording and mixing",
      attachmentsRepo: "fin-dsp-attachments-ardour",
      discussionsRepo: "fin-dsp-discussions-ardour",
      heroArt: "grid",
      sections: [
        { name: "Ardour — News", label: "News", desc: "News about Ardour — releases and development updates." },
        { name: "Ardour — Support", label: "Support", desc: "Support forum for Ardour — setup, workflow and exports." },
        { name: "Ardour — Community", label: "Community", desc: "Anything else you might want to discuss with the Ardour community." },
        { name: "Ardour — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "Ardour — Bug Reports", label: "Bug Reports", desc: "If you found something odd in Ardour please post a detailed description here." },
        { name: "Ardour — Feature Requests", label: "Feature Requests", desc: "Please post your Ardour feature requests here." }
      ]
    },
    {
      id: "bitwig",
      name: "Bitwig Studio",
      family: "daws",
      tagline: "DAW · modular DAW with the Grid",
      attachmentsRepo: "fin-dsp-attachments-bitwig",
      discussionsRepo: "fin-dsp-discussions-bitwig",
      heroArt: "grid",
      sections: [
        { name: "Bitwig Studio — News", label: "News", desc: "News about Bitwig Studio — releases and development updates." },
        { name: "Bitwig Studio — Support", label: "Support", desc: "Support forum for Bitwig Studio — setup, workflow and exports." },
        { name: "Bitwig Studio — Community", label: "Community", desc: "Anything else you might want to discuss with the Bitwig Studio community." },
        { name: "Bitwig Studio — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "Bitwig Studio — Bug Reports", label: "Bug Reports", desc: "If you found something odd in Bitwig Studio please post a detailed description here." },
        { name: "Bitwig Studio — Feature Requests", label: "Feature Requests", desc: "Please post your Bitwig Studio feature requests here." }
      ]
    },
    {
      id: "cubase",
      name: "Cubase",
      family: "daws",
      tagline: "DAW · Steinberg's recording and production standard",
      attachmentsRepo: "fin-dsp-attachments-cubase",
      discussionsRepo: "fin-dsp-discussions-cubase",
      heroArt: "grid",
      sections: [
        { name: "Cubase — News", label: "News", desc: "News about Cubase — releases and development updates." },
        { name: "Cubase — Support", label: "Support", desc: "Support forum for Cubase — setup, workflow and exports." },
        { name: "Cubase — Community", label: "Community", desc: "Anything else you might want to discuss with the Cubase community." },
        { name: "Cubase — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "Cubase — Bug Reports", label: "Bug Reports", desc: "If you found something odd in Cubase please post a detailed description here." },
        { name: "Cubase — Feature Requests", label: "Feature Requests", desc: "Please post your Cubase feature requests here." }
      ]
    },
    {
      id: "flstudio",
      name: "FL Studio",
      family: "daws",
      tagline: "DAW · pattern-based production, piano roll first",
      attachmentsRepo: "fin-dsp-attachments-flstudio",
      discussionsRepo: "fin-dsp-discussions-flstudio",
      heroArt: "grid",
      sections: [
        { name: "FL Studio — News", label: "News", desc: "News about FL Studio — releases and development updates." },
        { name: "FL Studio — Support", label: "Support", desc: "Support forum for FL Studio — setup, workflow and exports." },
        { name: "FL Studio — Community", label: "Community", desc: "Anything else you might want to discuss with the FL Studio community." },
        { name: "FL Studio — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "FL Studio — Bug Reports", label: "Bug Reports", desc: "If you found something odd in FL Studio please post a detailed description here." },
        { name: "FL Studio — Feature Requests", label: "Feature Requests", desc: "Please post your FL Studio feature requests here." }
      ]
    },
    {
      id: "logic",
      name: "Logic Pro",
      family: "daws",
      tagline: "DAW · Apple's recording and production suite",
      attachmentsRepo: "fin-dsp-attachments-logic",
      discussionsRepo: "fin-dsp-discussions-logic",
      heroArt: "grid",
      sections: [
        { name: "Logic Pro — News", label: "News", desc: "News about Logic Pro — releases and development updates." },
        { name: "Logic Pro — Support", label: "Support", desc: "Support forum for Logic Pro — setup, workflow and exports." },
        { name: "Logic Pro — Community", label: "Community", desc: "Anything else you might want to discuss with the Logic Pro community." },
        { name: "Logic Pro — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "Logic Pro — Bug Reports", label: "Bug Reports", desc: "If you found something odd in Logic Pro please post a detailed description here." },
        { name: "Logic Pro — Feature Requests", label: "Feature Requests", desc: "Please post your Logic Pro feature requests here." }
      ]
    },
    {
      id: "protools",
      name: "Pro Tools",
      family: "daws",
      tagline: "DAW · the studio recording and mixing standard",
      attachmentsRepo: "fin-dsp-attachments-protools",
      discussionsRepo: "fin-dsp-discussions-protools",
      heroArt: "grid",
      sections: [
        { name: "Pro Tools — News", label: "News", desc: "News about Pro Tools — releases and development updates." },
        { name: "Pro Tools — Support", label: "Support", desc: "Support forum for Pro Tools — setup, workflow and exports." },
        { name: "Pro Tools — Community", label: "Community", desc: "Anything else you might want to discuss with the Pro Tools community." },
        { name: "Pro Tools — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "Pro Tools — Bug Reports", label: "Bug Reports", desc: "If you found something odd in Pro Tools please post a detailed description here." },
        { name: "Pro Tools — Feature Requests", label: "Feature Requests", desc: "Please post your Pro Tools feature requests here." }
      ]
    },
    {
      id: "reason",
      name: "Reason",
      family: "daws",
      tagline: "DAW · the rack — synths, samplers and effects you patch",
      attachmentsRepo: "fin-dsp-attachments-reason",
      discussionsRepo: "fin-dsp-discussions-reason",
      heroArt: "grid",
      sections: [
        { name: "Reason — News", label: "News", desc: "News about Reason — releases and development updates." },
        { name: "Reason — Support", label: "Support", desc: "Support forum for Reason — setup, workflow and exports." },
        { name: "Reason — Community", label: "Community", desc: "Anything else you might want to discuss with the Reason community." },
        { name: "Reason — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "Reason — Bug Reports", label: "Bug Reports", desc: "If you found something odd in Reason please post a detailed description here." },
        { name: "Reason — Feature Requests", label: "Feature Requests", desc: "Please post your Reason feature requests here." }
      ]
    },
    {
      id: "reaper",
      name: "REAPER",
      family: "daws",
      tagline: "DAW · fast, deep, endlessly customisable",
      attachmentsRepo: "fin-dsp-attachments-reaper",
      discussionsRepo: "fin-dsp-discussions-reaper",
      heroArt: "grid",
      sections: [
        { name: "REAPER — News", label: "News", desc: "News about REAPER — releases and development updates." },
        { name: "REAPER — Support", label: "Support", desc: "Support forum for REAPER — setup, workflow and exports." },
        { name: "REAPER — Community", label: "Community", desc: "Anything else you might want to discuss with the REAPER community." },
        { name: "REAPER — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "REAPER — Bug Reports", label: "Bug Reports", desc: "If you found something odd in REAPER please post a detailed description here." },
        { name: "REAPER — Feature Requests", label: "Feature Requests", desc: "Please post your REAPER feature requests here." }
      ]
    },
    {
      id: "studioone",
      name: "Studio One",
      family: "daws",
      tagline: "DAW · PreSonus recording, production and mastering",
      attachmentsRepo: "fin-dsp-attachments-studioone",
      discussionsRepo: "fin-dsp-discussions-studioone",
      heroArt: "grid",
      sections: [
        { name: "Studio One — News", label: "News", desc: "News about Studio One — releases and development updates." },
        { name: "Studio One — Support", label: "Support", desc: "Support forum for Studio One — setup, workflow and exports." },
        { name: "Studio One — Community", label: "Community", desc: "Anything else you might want to discuss with the Studio One community." },
        { name: "Studio One — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "Studio One — Bug Reports", label: "Bug Reports", desc: "If you found something odd in Studio One please post a detailed description here." },
        { name: "Studio One — Feature Requests", label: "Feature Requests", desc: "Please post your Studio One feature requests here." }
      ]
    },
    {
      id: "tracktion",
      name: "Tracktion Waveform Free",
      family: "daws",
      tagline: "DAW · free full-featured recording and production",
      attachmentsRepo: "fin-dsp-attachments-tracktion",
      discussionsRepo: "fin-dsp-discussions-tracktion",
      heroArt: "grid",
      sections: [
        { name: "Tracktion Waveform Free — News", label: "News", desc: "News about Tracktion Waveform Free — releases and development updates." },
        { name: "Tracktion Waveform Free — Support", label: "Support", desc: "Support forum for Tracktion Waveform Free — setup, workflow and exports." },
        { name: "Tracktion Waveform Free — Community", label: "Community", desc: "Anything else you might want to discuss with the Tracktion Waveform Free community." },
        { name: "Tracktion Waveform Free — Tracks & Songs", label: "Tracks & Songs", desc: "Want to share your songs? Post about your creations here." },
        { name: "Tracktion Waveform Free — Bug Reports", label: "Bug Reports", desc: "If you found something odd in Tracktion Waveform Free please post a detailed description here." },
        { name: "Tracktion Waveform Free — Feature Requests", label: "Feature Requests", desc: "Please post your Tracktion Waveform Free feature requests here." }
      ]
    }
    /* Next group — copy one of the blocks above and change id / name /
       tagline / portal / attachmentsRepo / discussionsRepo / sections,
       and add its clean link page (content/community-<id>.md). Keep trackers in tier order, DAWs alphabetical;
       every group carries its family (trackers/composition/daws). */
  ]
};
