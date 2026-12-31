---
title: "Signal Flow: MOD Non-Radio™, 535 tracks, projectM, and the strip finished"
date: 2026-12-11
summary: "The player is now FIN-DSP MOD Non-Radio, the library passed 500 tracks with two new collections, projectM joined Butterchurn as a second visualizer, the strip controls are finished, and attribution and removal requests are in place."
---

The morning's player is now the afternoon's player, and the name changed to match what it is. "MOD Radio" became "FIN-DSP MOD Non-Radio" — it is a tracker player, not a radio stream, and the label now says so everywhere. The sidebar FIN-DSP Radio, the laut.fm stations, keeps its name because that one really is radio.

The library grew all day. It started at 76 tracks and ended at 535, from 58 artists. The public-domain listing on Mod Archive ran out at page 23, so the batches pivoted to the CC-BY listing, and then two collections arrived from Resofactor's own archives: DJ Nick, 122 tracks from the nineties Amiga scene, and Neuro Dancer, 87 tracks of goa and psytrance. Neither archive carries a formal licence for the music, so both stay up on his call, with the removal system as the safety net — any rights-holder objection and that track comes out.

projectM joined as a second visualizer engine in the player pane. Butterchurn is still the default and still drives the strip; projectM is the alternate, with 895 Milk presets, and the toggle remembers the choice. Presets now auto-advance on MilkDrop timing — 16 seconds plus a random extra up to 10 — and the strip got its full control set: Prev, Random, Next, a search that filters all 15,033 preset names inline, and favorites — star up to 20 presets into a cue and cycle just those.

The hang is fixed. Three bugs were behind it: the analyzer never reconnected to the live audio node, OpenMPT suspended its own AudioContext, and a failed play reported success. All three are fixed, and an auto-advance watchdog catches tracks whose end event never fires.

SCALE is finished: Narrow, Half, Full — vertical only, Full is fullscreen, Half is the default, and Narrow is reachable again after Esc from fullscreen. The main forward arrow is always the next track now; preset stepping has its own button.

Attribution is in the track details — a License row and a Source link to Mod Archive — and every track carries a removal request link to findsp.audio@gmail.com. The Trackers page counts the library live: 535 tracks, 58 artists.
