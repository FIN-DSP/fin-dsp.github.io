# Mod Player

The Mod Player is FIN-DSP MOD Non-Radio: play tracker modules in your browser. It plays the hosted library from the [fin-dsp-mods](https://github.com/FIN-DSP/fin-dsp-mods) repo — 2,007 tracks by 113 artists — or you can drop in your own module files. Playback is pure Web Audio, no emulation.

## The player window

The player is styled like a classic Winamp / QMMP window: a dark media-player frame, a green LCD display with a scrolling title, time, and volume, and a numbered playlist. The player window keeps its own dark panel colors in every site theme.

- **Transport** — play / pause, previous / next track, and a volume slider. Back / Forward seek within the playing track — one pattern position on the built-in engine, 10 seconds on libopenmpt. Click the time readout to toggle elapsed / remaining.
- **Repeat** — loops the current track. Radio auto-advance pauses while Repeat is on.
- **Playlist** — the library is browsable by artist, with a parent/child tree. Search the library by name, or shuffle it.
- **Favorites** — star a track to keep it in your favorites, then play favorites only.
- **Visuals** — the Visual button drives butterchurn presets behind the music, with Next / Previous / Random / Shuffle and a search box. A skins picker changes the player window's look.

## How a track plays

Pick a track below and it plays — nothing to load first, just like Winamp: click a name in the library, or hit Play and the first track starts.

Under the hood, playing a track has four steps:

1. **Fetch.** The player fetches that one module file from the public [fin-dsp-mods](https://github.com/FIN-DSP/fin-dsp-mods) repo, on demand, via `raw.githubusercontent.com`. Only the track you asked for is downloaded — nothing else is preloaded. See [Why FIN-DSP is not a net station](not-a-net-station.md) for why it works this way.
2. **Parse.** The file is parsed in your browser. If it is not a valid module, the track already playing is untouched and keeps going — a bad file never silences the player.
3. **Play.** The parsed module is played by one of two engines, both running in Web Audio in your browser:
   - **Built-in engine** (webaudio-mod-player) for `.MOD`, `.S3M`, and `.XM` files.
   - **libopenmpt** (WASM) for `.IT` and the rest — `.STM`, `.669`, `.ULT`, `.FAR`, `.MDL`, `.DMF`, `.DBM`, `.AMF`, `.MED`, `.MMD`, `.MTM`, `.OKT`, `.MPTM`.
4. **Next.** When a track ends, the player advances to the next one on its own. If a track fails to load, it tries the next one (up to three failures, then it stops and says so).

The library itself is live from GitHub: the player reads the repo's file tree, so new tracks added to the repo appear in the player. A small index file carries the track titles and artists; if GitHub's API cannot be reached, the player falls back to that index, and if even that fails, to a 12-track public-domain starter set.

## Playback, favorites, search

- **Playback** — the transport is Play / Pause, Previous / Next, volume, and seek (see above). The LCD shows the scrolling title, the time, and the volume. The VU meter shows the level. A track that is playing keeps playing when you leave the page — the top player bar carries it across the site (see [The top player bar](top-player.md)).
- **Favorites** — star a track (the star button on the player) to save it. Your favorites are kept in your browser. Play favorites only to hear just the tracks you starred, in order.
- **Search** — search the library by name from the search box on the player page. The library is a tree by artist: open an artist to see their tracks. The search filters by track name.
- **Download and share** — download the track file you are hearing, or share a link to it.

## Skins and presets

- **Skins** — the player window's look comes from a skins picker. Skins are Winamp / QMMP `.wsz` files, read live from the [fin-dsp-skins](https://github.com/FIN-DSP/fin-dsp-skins) repo — pick one and the player wears its colors. Or load a `.wsz` from your own computer. The player keeps its own transport and engines and just wears the skin's colors; the skin is separate from the site theme, so changing the site theme does not change the player, and changing the skin does not change the site.
- **Visual presets** — the Visual button opens MilkDrop-style visuals driven by the playing track, with Next / Previous / Random / Shuffle and a search box. The preset library is 15,033 butterchurn presets from the [fin-dsp-presets](https://github.com/FIN-DSP/fin-dsp-presets) repo. The visualizer can run on butterchurn or projectM. See [The visuals](visuals.md) for the full picture, including favorites for presets.

## The top player bar

A slim player bar sits at the top of every page on the site, under the masthead. It shows what is playing now and has play / pause and next-track buttons, so the music keeps playing as you move between pages — it never reloads across page navigations, including Home and the Site Manual. See [The top player bar](top-player.md).

## Drop your own modules

You can also play your own tracker files: drop a .MOD, .S3M, .XM, or .IT file onto the player and it plays in your browser. Nothing is uploaded — the file stays on your machine.

![Mod Player visual pane](images/mod-player.png)
