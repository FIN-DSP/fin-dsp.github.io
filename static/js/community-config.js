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
  /* GitHub sign-in. Dec 13, 2026: the device flow below cannot run
   * from a browser page — GitHub's login endpoints send no CORS
   * headers and answer 404 to the preflight, so the request never
   * reaches GitHub. Sign-in stays wired to startLogin (which now says
   * so plainly) until the project owner decides on the small
   * server-side token-exchange piece. The Client ID is a public
   * identifier, not a secret: it appears in the login flow by design.
   * There is NO client secret in this repo and none must ever be
   * stored here. */
  clientId: "Ov23liJC5W0GEkGXOZtd",

  /* Where the conversations live. One repo, one group per app: each group
   * is a category inside this repo's conversations. That is the design
   * decision — categories, not one repo per app — so there is one place
   * to look after, one sign-in, and one list of groups.
   *
   * FIN-DSP/.github is the only FIN-DSP org repo with conversations
   * switched on today, so the build targets it and needs no repo change.
   * Long-term, a dedicated FIN-DSP/fin-dsp-community repo would be a
   * cleaner home; switching is a one-line change here (org + repo). */
  org: "FIN-DSP",
  repo: ".github",

  /* Where sign-in lands: your own wall. */
  landing: "/wall/",

  /* The wall (phase 1). */
  wall: { enabled: true },

  /* Groups. One entry per app space. */
  groups: [
    {
      id: "renoise",
      name: "Renoise",
      tagline: "2002–present · the top tracker in the industry today",
      portal: "/trackers/renoise/",
      /* Category name inside the repo's conversations. The app looks the
       * category up by this name when the page loads. If it does not
       * exist yet, the group shows as "not open yet" — the category is
       * created in the repo's conversation settings, never from this UI. */
      category: "Renoise"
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
