# The top player bar

A slim player bar sits at the top of every page on the site, under the masthead. It is the FIN-DSP MOD Non-Radio player in miniature — and it is persistent: the music keeps playing as you move between pages, including Home and the Site Manual. The bar never reloads across page navigations, so a track carries across the whole site.

## What you see

- **The green dot** — lights up green while music is playing (and while a visual is live). When nothing is playing, the dot is grey.
- **The title** — the track now playing, as "FIN-DSP MOD Non-Radio — *title*". When nothing is playing yet, it reads "FIN-DSP MOD Non-Radio — nothing playing yet." If you load a page while a track is paused, the title shows the last track with "· paused".
- **Play / pause (▶)** — starts or pauses the current track. It works from any page: the player loads its library on every page, so the strip Play button plays even before you have visited the Mod Player page. Pressing it the first time starts the first track in the library.
- **Next track (⏭)** — skips to the next track in the queue.

## Visuals: Off, Visualizer, Analyzer

Click the bar itself (anywhere except a button) to cycle the visuals: **Off → Visualizer → Analyzer → Off**. The mode is remembered — it is saved in your browser, so the bar comes back in the same mode on your next visit. The label on the right of the bar reads "Visuals: Off", "Visuals: Visualizer", or "Visuals: Analyzer".

- **Off** — no visual, just the bar. The music still plays.
- **Visualizer** — the bar grows a canvas above it and plays MilkDrop-style visuals behind the music. See [The visuals](visuals.md).
- **Analyzer** — the bar grows a canvas showing the spectrum analyzer: 64 coloured bars moving with the music. See [The visuals](visuals.md).

## Visuals controls (Visualizer mode only)

When the Visualizer is on, a set of preset controls appears on the bar:

- **⏮ / ⏭** — previous / next visual preset.
- **RND** — jump to a random preset.
- **Preset name** — the name of the preset now showing.
- **SEARCH** — opens a search box to find a preset by name.
- **☆** — add the current preset to your favorites.
- **FAVS** — cycle favorites only: when on, the preset buttons step through just your saved favorite presets, in order, instead of the whole library.

On narrow screens (phones) the preset name and the "Visuals:" label are hidden so Play and Next always fit — the green dot still shows the visualizer is live.

## SCALE

**SCALE** changes the height of the top player visual: **Narrow** (a thin strip), **Half** (taller), or **Full** (fullscreen). There are two SCALE buttons that do the same thing: one in the navigation bar (Narrow or Half), and one on the player bar itself, which only appears in fullscreen (so you can step back down from Full to Narrow). In fullscreen the bar and its canvas fill the screen.

## Where the full player lives

The full player is on the [Mod Player](mod-player.md) page: the library tree, the playlist, favorites, the big visualizer pane, and the skins picker. The top bar is the same player, shrunk to one line — play, pause, and next work from anywhere, and the track you started on the Mod Player page keeps playing while you read the rest of the site.

![Persistent player visuals](images/visual-player.png)
