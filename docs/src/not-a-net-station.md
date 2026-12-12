# Why FIN-DSP is not a net station

FIN-DSP is often mistaken for an internet radio station. It is not one — technically or in how it works. This page explains the difference plainly, because it is the reason the whole setup works the way it does.

## There is no station, no broadcast, no stream

A net station (internet radio) works like this: the station holds music files on its own server, plays them on a schedule, and sends one continuous audio stream out to everyone listening. The listener tunes in to the station's stream. The station is the broadcaster.

FIN-DSP does none of that:

- **FIN-DSP holds no music on its own server.** The site's own server (GitHub Pages) serves only the website — the pages, the player code, the text. It serves no audio files.
- **There is no schedule and no continuous stream.** Nothing is broadcast. There is no "now playing for everyone" — every listener is on their own track, at their own place in it.
- **There is no stream to tune in to.** You cannot point a radio app at FIN-DSP and hear it. There is no stream URL, because there is no stream.

## Where the files actually live

The tracker modules live in a **public GitHub repository**, [FIN-DSP/fin-dsp-mods](https://github.com/FIN-DSP/fin-dsp-mods) — the same place any open-source project keeps its files. That repo is public: anyone can browse it, see the files, and download them, with or without FIN-DSP.

When you press play, this is what happens, step by step:

1. The player asks GitHub for the library list (the repo's file tree), so it knows what tracks exist.
2. When a track is due, **your browser fetches that one file, on demand, directly from GitHub's file hosting** (`raw.githubusercontent.com`) — the same way your browser fetches any public file from the web.
3. The file arrives in your browser. The player decodes it **locally, in your browser, with Web Audio** — no server is involved in the sound at all.
4. When the track ends, the player fetches the next file the same way.

So the site is a **discovery and player front-end**. It finds the files and gives you a player for them. The files themselves come from the public repo, straight to your browser, one at a time, when you ask for them. FIN-DSP's server never touches the audio.

## Why this setup works

Because FIN-DSP is not hosting or broadcasting the music, it is not operating a station. It is a player that reads public files from a public repository — the same thing any browser does when it opens a public file. The tracks are tracker modules: small, community-made songs, most of them shared freely by their authors for decades in the tracker scene.

The arrangement with the artists is promotion and reciprocity, not commerce:

- **The tracks bring traffic to FIN-DSP**, and **FIN-DSP brings attention to the artists**. A tracker file from 20 years ago that almost nobody has heard gets played again, and the artist's name is shown with it. Both sides get something, and no money changes hands either way.
- **FIN-DSP makes no money from other people's music.** The tracks are not sold, not bundled into a paid product, and not used to sell anything. They are there to be heard.
- **If an artist wants their track removed, it is removed.** Email [findsp.audio@gmail.com](mailto:findsp.audio@gmail.com) and the track comes down — no argument, no delay. That removal system is the safety net: instead of pre-filtering or blocking tracks over worry, FIN-DSP publishes them and takes any down on request. If somebody complains, theirs comes off.

## In one sentence

FIN-DSP is not a station that streams music to you — it is a player in your browser that fetches public tracker files from a public GitHub repo, one at a time, and plays them locally.
