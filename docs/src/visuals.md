# The visuals

FIN-DSP has two visuals, both driven by the track that is playing. They live in the top player bar (see [The top player bar](top-player.md)) and in the big visualizer pane on the [Mod Player](mod-player.md) page. Click the top bar to cycle **Off → Visualizer → Analyzer**.

## Walkthrough

1. **Start a track.** Press play (▶) in the top player bar. The visuals are driven by the track that is playing, so nothing moves until music is playing.
2. **Turn the visuals on.** Click the top player bar (not a button) to cycle **Off → Visualizer → Analyzer → Off**. The green label at the right of the bar tells you which mode you are in — in the screenshot below it reads **Visuals: Visualizer**, and the MilkDrop preset fills the strip above the bar. The preset name sits in the middle of the bar, with ⏮ / RND / ⏭, SEARCH, ☆ and FAVS beside it.

![The top player bar in Visualizer mode: a MilkDrop preset above the bar, preset controls and the Visuals: Visualizer label in the bar](images/visuals-top-visualizer.png)

3. **Change the picture.** ⏮ and ⏭ step to the previous/next preset, **RND** jumps to a random one, **SEARCH** finds a preset by name, **☆** saves the current preset as a favorite, and **FAVS** steps through favorites only.
4. **Click the bar again for the Analyzer.** The preset is replaced by the 64 spectrum bars, and the label reads **Visuals: Analyzer**. Low notes are on the left, high notes on the right.

![The top player bar in Analyzer mode: 64 coloured spectrum bars above the bar, Visuals: Analyzer label at the right](images/visuals-analyzer.png)

5. **Click once more to turn the visuals off** and get the slim bar back. Your choice is remembered on your next visit.
6. **For the big picture, open the Mod Player page** (MOD PLAYER in the top menu). The same preset plays in the large visualizer pane there:

![The Mod Player page: the visualizer pane with a MilkDrop preset, preset controls underneath](images/visuals-mod-player.png)

7. **Use the controls under the pane** to pick the engine (Butterchurn or projectM), step presets with **Prev preset / Next preset / Random**, search the 15,033-preset library by name, turn on **Shuffle presets**, change the skin and scale, or go **Fullscreen**:

![Mod Player preset controls: engine picker, Prev preset, Next preset, Random, preset search, Shuffle, Skin, Scale and Fullscreen](images/visuals-preset-controls.png)

## Visualizer — MilkDrop-style presets

The Visualizer plays animated MilkDrop-style visuals behind the music, using the butterchurn engine. The picture reacts to the sound: it is driven by the audio itself, not a canned animation.

- **The preset library is huge: 15,033 presets.** They live in the [fin-dsp-presets](https://github.com/FIN-DSP/fin-dsp-presets) repo, in an index plus shards of 500. The player fetches a shard only when it needs a preset from it, so the library stays light until you actually browse it. A small set of 14 presets is built in as a fallback if the repo cannot be reached.
- **Next / Previous / Random** — step through presets, or jump to a random one. On the top bar these are the ⏮, ⏭, and RND buttons; on the Mod Player page they are Prev, Next, and Random.
- **Shuffle** — on the Mod Player page, Shuffle picks presets at random like Winamp does, instead of stepping through in order.
- **Search** — find a preset by name. On the top bar, SEARCH opens a search box; on the Mod Player page there is a preset search box with results you can pick from.
- **Favorites** — press ☆ (top bar) or the star on the player page to save the preset you are looking at. You can save up to 20 favorite presets, kept as a list in order in your browser. **FAVS** switches to favorites-only: the preset buttons then step through just your saved presets, in that order, instead of the whole library. Press FAVS again to go back to all presets.
- **Two engines** — the visualizer can run on butterchurn (the default) or projectM, switchable on the Mod Player page. Both play the same preset library.
- **Auto-advance** — presets change on their own after a while (the player schedules the next one), so the picture keeps moving even if you never touch a button.

The top bar and the Mod Player page share the same preset: if you pick a preset on one, the other shows it too.

## Analyzer — the spectrum bars

The Analyzer is the other visual: a row of **64 coloured spectrum bars** across the top bar canvas, rising and falling with the music. Low notes are on the left, high notes on the right; the bars are coloured across the rainbow from left to right.

It is a real spectrum analyzer, not a decoration: the player taps the live audio output with a Web Audio `AnalyserNode` (FFT size 256, smoothing 0.8) and reads the frequency energy 60 times a second. The bars show how much energy is in each frequency band of the track that is actually playing right now.

The analyzer reconnects itself whenever the playback engine changes (the player uses two engines — see [Mod Player](mod-player.md) — and the audio node moves when it switches), so it never gets stuck on a flat line.

## Which visual to use

- **Visualizer** if you want the full animated picture — the MilkDrop presets are the showpiece.
- **Analyzer** if you want to *see* the music — the bars show the frequency content of the track, which is useful when you are listening critically or comparing mixes.
- **Off** if you just want the music and a slim bar.

The choice is yours and it is remembered: the mode is saved in your browser and restored on your next visit.
