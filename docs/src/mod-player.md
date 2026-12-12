# Mod Player

The Mod Player is FIN-DSP MOD Non-Radio: play tracker modules in your browser. It plays the hosted library from the [fin-dsp-mods](https://github.com/FIN-DSP/fin-dsp-mods) repo, or you can drop in your own module files — .MOD, .S3M, .XM, .IT, and more. Playback is pure Web Audio, no emulation.

## The player window

The player is styled like a classic Winamp / QMMP window: a dark media-player frame, a green LCD display with a scrolling title, time, and volume, and a numbered playlist. The player window keeps its own dark panel colors in every site theme.

- **Transport** — play / pause, previous / next track, and a volume slider.
- **Playlist** — the library is browsable by artist, with a parent/child tree. Search the library by name, or shuffle it.
- **Favorites** — star a track to keep it in your favorites, then play favorites only.
- **Visuals** — the Visual button drives butterchurn presets behind the music, with Next / Previous / Random / Shuffle and a search box. A skins picker changes the player window's look.

## The top player bar

A slim player bar sits at the top of every page on the site, under the masthead. It shows what is playing now and has play / pause and next-track buttons, so the music keeps playing as you move between pages — it never reloads across page navigations. See [The top player bar](top-player.md).

## Drop your own modules

You can also play your own tracker files: drop a .MOD, .S3M, .XM, or .IT file onto the player and it plays in your browser. Nothing is uploaded — the file stays on your machine.
