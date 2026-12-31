---
title: "Pro-54™ public release, FIN-DSP Official search live"
date: 2026-12-19
summary: "Pro-54 is out free under GPLv3 in two editions — 2D and Photo — with native plugin builds for Windows and Linux; FIN-DSP Official now has search across all 43 modules in development."
---

- **Pro-54 is public and free.** Released December 18 under GPLv3, Pro-54 is FIN-DSP's themed edition of the open-source Cmajor port of the Prophet-5 — the full source, verified against upstream, with FIN-DSP's own interface in place of the original panel artwork. It lives at [github.com/FIN-DSP/Pro-54](https://github.com/FIN-DSP/Pro-54), with its story on FIN-DSP at [fin-dsp.github.io/pro-54](https://fin-dsp.github.io/pro-54/). GPLv3 Cmajor port — not affiliated with Native Instruments or Sequential.

- **Two editions.** The 2D edition carries 68 skins drawn from the CTPVerse theme set; the Photo edition carries 70, adding the Porcelain Face skins, with photo-realistic keys and knobs. Both editions share the same full preset bank and the same engine. Skin and program selectors are themed to match the active skin.

- **Compiled, working, off the shelf.** December 19 brought native plugin builds of both editions for Windows and Linux, so nobody has to compile a synth just to play it. The Windows build is made with Microsoft's compiler and installs into the FIN-DSP folder in the system plugin directory, each edition in its own bundle. The panel opens at its default size, remembers the size from the last session, rescales by dragging the bottom-right corner, and carries SIZE options from 50% to 200% plus 80% of screen. Knob travel, the skin-matched dropdowns, and a PANIC button — all notes off, all sound off, sustain released, wheels reset — were finished the same day; the engine now answers host panic messages too.

- [FIN-DSP Official](https://fin-dsp.github.io/official/) now carries a search box at the top of the module grid. It filters all 43 modules in development as you type — by name, by type, or by HP. Multi-word searches work: "alpha eg" finds the one envelope, "delay 30hp" narrows to the 30HP delays, "reverb" shows Bloom Canyon, Shimmer, and Plate, and "20hp" shows every 20HP module.

- A live count line reports the result — "Showing all 43 modules", or how many of the 43 match — and a search with no matches says so, with a clear-search link back to the full grid. The query rides in the address, so a filtered view is shareable and bookmarkable: [fin-dsp.github.io/official/?q=reverb](https://fin-dsp.github.io/official/?q=reverb) opens Official already filtered to the reverbs.

- The search matches the site's existing Discovery and home search style, with a larger input for readability, and was verified on desktop and at mobile width before going live. FIN-DSP Official remains modules in development only, each with its own page; other FIN-DSP projects are listed there when they are releasing, not before.
