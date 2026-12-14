/* FIN-DSP group logos — one icon per group, keyed by group id.
 *
 * The composer pickers (wall + community) show the logo beside the
 * group name: square logo on the left, name as text right beside it
 * in the same row. A group with no entry here renders text-only —
 * never break the picker for a future group.
 *
 * Logos live in the media repo (CTP-Magazine/ctp-magazine-images),
 * the same files the tracker pages use. Renoise's file is a wide
 * wordmark (360x111), not square: the chip grows to fit it
 * undistorted (object-fit: contain), exactly like the tracker
 * pages' .portal-logo does — never stretched, never cropped.
 *
 * The chip is dark (#0d1117, like .portal-logo) so the logos read on
 * light themes too — the Renoise wordmark is white text. */
(function () {
  "use strict";

  var BASE = "https://ctp-magazine.github.io/ctp-magazine-images/images/fin-dsp/tracker-logos/";
  /* Composition + DAW groups (Dec 14, 2026): square 256x256 logos in
   * their own media-repo pool, same chip rendering as the trackers. */
  var GROUP = "https://ctp-magazine.github.io/ctp-magazine-images/images/fin-dsp/group-logos/";

  var LOGOS = {
    renoise: BASE + "renoise-square.png",
    openmpt: BASE + "openmpt.png",
    milkytracker: BASE + "milkytracker.png",
    sunvox: BASE + "sunvox-square.png",
    furnace: BASE + "furnace.png",
    wavetracker: BASE + "wavetracker.png",
    trackerpro: BASE + "tracker-pro.svg",
    precyne: BASE + "precyne.png",
    wisetracker: BASE + "wisetracker.svg",
    moosetracker: BASE + "moose-tracker.svg",
    pockettracker: BASE + "pockettracker.png",
    plynth: BASE + "plynth.svg",
    bambootracker: BASE + "bambootracker.png",
    fasttrackerii: BASE + "fasttracker2.png",
    protracker: BASE + "protracker.png",
    psycle: GROUP + "psycle.png",
    buzz: GROUP + "buzz.png",
    bespokesynth: GROUP + "bespokesynth.png",
    vcvrack: GROUP + "vcvrack.png",
    ableton: GROUP + "ableton.png",
    ardour: GROUP + "ardour.png",
    bitwig: GROUP + "bitwig.png",
    cubase: GROUP + "cubase.png",
    flstudio: GROUP + "flstudio.png",
    logic: GROUP + "logic.png",
    protools: GROUP + "protools.png",
    reason: GROUP + "reason.png",
    reaper: GROUP + "reaper.png",
    studioone: GROUP + "studioone.png",
    tracktion: GROUP + "tracktion.png"
  };

  function logoURL(id) { return LOGOS[id] || null; }

  /* A logo chip: dark rounded tile with the group's icon inside.
   * Square logos sit in a 28px square; the wide Renoise wordmark
   * widens the tile instead of being squeezed. Returns null when the
   * group has no logo, so the caller renders text-only. A failed
   * image removes its chip rather than showing a broken icon. */
  function logoChip(id, name) {
    var url = logoURL(id);
    if (!url) return null;
    var chip = document.createElement("span");
    chip.className = "grp-logo";
    chip.style.cssText = "display:inline-flex;align-items:center;justify-content:center;flex:none;height:28px;min-width:28px;max-width:88px;padding:2px;background:#0d1117;border:1px solid rgba(255,255,255,.18);border-radius:4px;box-sizing:border-box;";
    var img = document.createElement("img");
    img.src = url;
    img.alt = (name || id) + " logo";
    img.style.cssText = "display:block;height:22px;width:auto;max-width:80px;object-fit:contain;";
    img.addEventListener("error", function () {
      if (chip.parentNode) chip.parentNode.removeChild(chip);
    });
    chip.appendChild(img);
    return chip;
  }

  window.FIN_DSP_GROUP_LOGOS = { url: logoURL, chip: logoChip };
})();
