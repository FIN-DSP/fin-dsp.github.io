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

  /* Where the conversations live. One repo, one group per app. A group
   * is a set of sections, and each section is a category inside this
   * repo's conversations. That is the design decision — categories, not
   * one repo per app — so there is one place to look after, one
   * sign-in, and one list of groups.
   *
   * FIN-DSP/.github is the only FIN-DSP org repo with conversations
   * switched on today, so the build targets it and needs no repo change.
   * Long-term, a dedicated FIN-DSP/fin-dsp-community repo would be a
   * cleaner home; switching is a one-line change here (org + repo). */
  org: "FIN-DSP",
  repo: ".github",

  /* Where attached files live. OFFSITE ONLY — never in the site repo
   * (fin-dsp.github.io) and never in the discussions repo (.github):
   * "themes and attachments = space", so files go to a separate repo
   * per tracker, and the post carries only the link. A group uploads
   * to its own attachmentsRepo; anything FIN-DSP-level goes to
   * generalAttachmentsRepo. */
  generalAttachmentsRepo: "fin-dsp-attachments-general",

  /* Where sign-in lands: your own wall. */
  landing: "/wall/",

  /* The wall (phase 1). */
  wall: { enabled: true },

  /* Groups. One entry per app space. `category` is the group's
   * original single category — kept for reference, never deleted.
   * `sections` is what the group shows now: one entry per section,
   * each naming the exact discussion category in the repo. `name`
   * must match the category name exactly (the app looks it up by
   * name); `label` is the short name shown in the forum. */
  groups: [
    {
      id: "renoise",
      name: "Renoise",
      tagline: "2002–present · the top tracker in the industry today",
      portal: "/trackers/renoise/",
      /* Attached files for this group go ONLY to this offsite repo. */
      attachmentsRepo: "fin-dsp-attachments-renoise",
      /* Original single category, kept untouched (Dec 13, 2026). */
      category: "Renoise",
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
    }
    /* Next group — copy the block above and change id / name / tagline /
       portal / category. Example:
    ,{
      id: "milkytracker",
      name: "MilkyTracker",
      tagline: "The open-source FastTracker II clone — still going",
      portal: "/trackers/milkytracker/",
      category: "MilkyTracker"
    } */
  ]
};
