---
title: "AI DAW"
description: "Free digital audio workstations turning up in the current wave of AI-built music tools — checked against each project's own site, with direct download links."
url: "/ai-daw.html"
---

<section class="module" aria-label="AI DAW">
  <div class="module-title">AI DAW</div>
  <div class="module-body">
<figure class="hero-asset" style="margin:0 0 14px;">
<picture><source media="(max-width: 800px)" srcset="/assets/hero/hero-36-ai-daw-800.jpg"><img src="/assets/hero/hero-36-ai-daw.jpg" srcset="/assets/hero/hero-36-ai-daw-800.jpg 800w, /assets/hero/hero-36-ai-daw.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="FIN-DSP AI DAW - free DAWs, AI-built music tools, checked, direct downloads" width="1920" height="1080" style="display:block;width:100%;height:auto" /></picture>
</figure>


> Checked against each project's own site on **10 December 2026**. Links are the ones found on each site's own pages (or its GitHub releases) on that date — pre-release version numbers will move.

## Intro

A round-up of free digital audio workstations that are turning up in the
current wave of AI-built music tools. Every entry below was checked against
its own site: what it says it is, what platforms it runs on, whether it is
actually free, and where the download really lives. Two things the original
post got wrong are worth saying up front. First, "AI made" is mostly the
post's framing, not the projects' claim — most of these are ordinary
open-source DAWs built by people, some with AI-assisted development, some
with on-device AI features (stem separation, audio-to-MIDI, agent control).
Second, nearly all of them are alpha, beta or pre-release software: free,
but unfinished, with project formats that may still change. One entry on
the list is not a free DAW at all and has been left out — see the excluded
list at the end.

---

## The DAWs

### 1. Atomik Rack — Windows / macOS / Linux
Rack-based DAW in Rust, free and open source (GPL-3.0); v0.5.0-rc.10 pre-release, 9 Dec 2026.
**Download (Windows installer):** [https://github.com/atomikfactory/atomik-rack/releases/download/v0.5.0-rc.10/atomik-rack-v0.5.0-rc.10-windows-x86_64-setup.exe](https://github.com/atomikfactory/atomik-rack/releases/download/v0.5.0-rc.10/atomik-rack-v0.5.0-rc.10-windows-x86_64-setup.exe)
Also: macOS universal .dmg, Linux AppImage / .deb / .tar.gz on the same release page: [https://github.com/atomikfactory/atomik-rack/releases](https://github.com/atomikfactory/atomik-rack/releases)
**AI on the site:** none claimed as such; "Audio to Notes" (audio-to-MIDI) is mentioned.
⚠️ Pre-1.0 — formats and APIs will change.

### 2. Cantus — Windows / macOS / Linux
Free, open-source DAW, beta 22. "The whole DAW is free. Nothing sits behind a paywall. No account, no telemetry." 12 instruments, 43 effects, CLAP / VST3 / ARA 2.
**Download (Windows installer):** [https://github.com/luis314159/cantus-daw/releases/latest/download/Cantus-windows-x64-setup.exe](https://github.com/luis314159/cantus-daw/releases/latest/download/Cantus-windows-x64-setup.exe)
Also: Linux AppImage, macOS universal .dmg: [https://github.com/luis314159/cantus-daw/releases](https://github.com/luis314159/cantus-daw/releases)
**AI on the site:** an agent interface over MCP — "each change one undo step only."

### 3. Device — Windows / macOS / Linux
"Free for good," open-source (AGPL-3.0) single-window DAW, 44 built-in instruments/effects, AU / VST3 / CLAP. Version 0.5, pre-alpha — project format may change.
**Download (Windows installer):** [https://github.com/devicedaw/device/releases/latest/download/Device-windows-x64-setup.exe](https://github.com/devicedaw/device/releases/latest/download/Device-windows-x64-setup.exe)
Also: macOS universal .dmg, Linux x86_64 / ARM64 .tar.gz: [https://github.com/devicedaw/device/releases/latest](https://github.com/devicedaw/device/releases/latest)
**AI on the site:** none claimed.

### 4. Echoes Pro Studio — Windows / macOS / Linux
Alpha, free and open source (GPL-3.0). "A full music studio for Linux, Windows and Mac that opens your Logic Pro and GarageBand projects, plays them, and saves them back." Session players, Alchemist synth, VST3 / CLAP / LV2.
**Download (Linux AppImage, v0.1.9-alpha):** [https://github.com/bramble-apps/echoes-pro-studio/releases/download/v0.1.9-alpha/Echoes-Pro-Studio-x86_64.AppImage](https://github.com/bramble-apps/echoes-pro-studio/releases/download/v0.1.9-alpha/Echoes-Pro-Studio-x86_64.AppImage)
Also: Windows .zip, macOS Apple Silicon .zip: [https://github.com/bramble-apps/echoes-pro-studio/releases](https://github.com/bramble-apps/echoes-pro-studio/releases)
**AI on the site:** none claimed; session players follow the chord track.

### 5. FutureBoard Studio — Windows / macOS / Linux
Native DAW in Rust/GPUI, beta. "The Community Edition includes the full workstation," MIT licence, source public. Windows (WASAPI, ASIO Pro), macOS universal, Linux AppImage / AUR.
**Download:** [https://futureboard.studio/download](https://futureboard.studio/download) — download page only; no direct installer link was found on the page, and the site talks about an early-access waitlist ("Reserve your spot"). ⚠️ **Waitlist / early access — no confirmed direct download.**
**AI on the site:** none claimed.

### 6. Gridline — Windows / macOS / Linux (plus FreeBSD, NetBSD, OpenBSD)
"A free, open source music workstation built around the grid." Channel rack, step sequencer, piano roll, playlist and mixer, written from scratch in C++17. GPL-3.0, v0.7.9, 6 Dec 2026.
**Download (Windows installer):** [https://github.com/lolitemaultes/Gridline/releases/download/v0.7.9/Gridline-0.7.9-windows-x64-setup.exe](https://github.com/lolitemaultes/Gridline/releases/download/v0.7.9/Gridline-0.7.9-windows-x64-setup.exe)
Also: macOS universal .dmg/.pkg, Linux AppImage/.deb/.rpm/.tar.gz, BSD builds: [https://github.com/lolitemaultes/Gridline/releases](https://github.com/lolitemaultes/Gridline/releases)
⚠️ The homepage (lolitemaultes.com/gridline/) was firewall-blocked for the browser fetch, so this entry is verified from the project's GitHub repo and releases instead of the site text.
**AI on the site:** none claimed (not verified from site text — see flag above).

### 7. Lemon Studio — Windows / macOS / Linux
"Free and open-source music production," GPL. Instrument rack, piano roll, arranger, mixer, 30 built-in plugins (also VST3/CLAP in other DAWs), CLAP/VST3/VST2 hosting, opens FL Studio 10+ projects.
**Download (Windows installer, nightly 2026.12.8.1):** [https://github.com/ItsAlphaNeon/Lemon-Studio/releases/download/nightly-2026.12.8.1/LemonStudioNightly.msi](https://github.com/ItsAlphaNeon/Lemon-Studio/releases/download/nightly-2026.12.8.1/LemonStudioNightly.msi)
Also: Linux AppImage, macOS .dmg: [https://github.com/ItsAlphaNeon/Lemon-Studio/releases](https://github.com/ItsAlphaNeon/Lemon-Studio/releases)
⚠️ Nightly builds only — no stable release found.
**AI on the site:** none claimed.

### 8. LiVi Wave — Windows / macOS / Linux / FreeBSD / Web
Pure-Rust DAW, open source (MIT or Apache-2.0), pre-alpha, v0.14.0. Edit/Mix windows, MIDI, video, surround to 9.1.6, CLAP/VST3/AU.
**Download (Windows installer):** [https://github.com/sarayunova/liviwave/releases/download/v0.14.0-liviwave.1/liviwave-0.14.0-windows-x64.msi](https://github.com/sarayunova/liviwave/releases/download/v0.14.0-liviwave.1/liviwave-0.14.0-windows-x64.msi)
Also: Windows portable .zip on the same release page: [https://github.com/sarayunova/liviwave/releases](https://github.com/sarayunova/liviwave/releases)
⚠️ The latest release carries Windows builds only — no macOS, Linux or Web build was attached, despite the project listing those platforms.
**AI on the site:** an MCP server / command-line / JSON control channel — "Give Claude a DAW" (`liviwave-cli mcp`).

### 9. LYNX SHARE — Windows / macOS / Linux
Free and open source (AGPL-3.0), beta v0.1.34-beta. Three layouts in one (FL Studio-style, Ableton-style clip launch, simple/BandLab-style); opens .flp, Ableton Live 11/12 .als, FL Studio Mobile, DAWproject, GarageBand and BandLab projects; 206 built-in instruments/effects; online sessions. No account or subscription; donations optional and never unlock anything.
**Download:** [https://github.com/Ka1-S/LYNX-SHARE/releases/latest](https://github.com/Ka1-S/LYNX-SHARE/releases/latest) — releases page; the site's own download page is JavaScript-driven and no direct installer file URL could be confirmed from the fetched page. ⚠️ **Releases page only, no direct installer link confirmed.**
**AI on the site:** none claimed (donations "pay for the AI tools used in development").

### 10. MAGDA — Windows / macOS / Linux
"Multi Agent Digital Audio," v1 Beta, free and open source. Session / Arrangement / Mixer, piano roll with Chord Engine, on-device stems and audio-to-MIDI (Demucs/Spleeter), mixing agent, instruments, effects/racks.
**Download (Windows installer, v1.0.0-beta.3):** [https://github.com/Conceptual-Machines/magda-core/releases/download/v1.0.0-beta.3/MAGDA-1.0.0-beta.3-Windows-x86_64-Setup.exe](https://github.com/Conceptual-Machines/magda-core/releases/download/v1.0.0-beta.3/MAGDA-1.0.0-beta.3-Windows-x86_64-Setup.exe)
Also: macOS arm64/x86_64 .dmg, Linux AppImage: [https://github.com/Conceptual-Machines/magda-core/releases](https://github.com/Conceptual-Machines/magda-core/releases)
⚠️ The site's own download section shows no download button — the installers live on GitHub. Note the page also promotes a separate paid product, Rhythmica drum machine (launch offer $34.99, was $69.99); that is not MAGDA.
**AI on the site:** yes — AI agents that read the session and act through a built-in DSL, sound-design agents, an MCP endpoint, "ask the mixing agent what's wrong," prompt-to-pattern, AI-ranked media search (bring your own API key or run fully local).

### 11. Maolan — Windows / macOS / Linux / FreeBSD
Free, open-source DAW in Rust (BSD-2-Clause). "Forever free, no licensing fees." Multi-track audio/MIDI, piano roll, mixer/routing, CLAP/VST3/LV2/AU, export WAV/MP3/OGG/FLAC.
**Download:** [https://github.com/maolan/maolan/releases](https://github.com/maolan/maolan/releases) — releases page; the site's download page points at GitHub releases and also offers build-from-source (`git clone [https://github.com/maolan/maolan`,](https://github.com/maolan/maolan`,) `cargo run --release`). ⚠️ **Releases page only, no direct installer file URL confirmed.**
**AI on the site:** maolan-generate — a separate generation crate/CLI for HeartMuLa text-to-audio (prompt- or lyrics-driven), integrated into the GUI.

### 12. Marbble — Windows / macOS / Linux
Open-source DAW in Rust, MIT, v0.1.0-alpha.19, modelled on the Logic Pro workflow. Six synth models, sampler, 17 effects, VST3/CLAP, mixer with delay compensation. "Developed on Linux, with early builds for Windows and macOS."
**Download (Windows installer):** [https://github.com/JackMechem/marbble/releases/download/v0.1.0-alpha.19/Marbble_0.1.0-alpha.19_x64-setup.exe](https://github.com/JackMechem/marbble/releases/download/v0.1.0-alpha.19/Marbble_0.1.0-alpha.19_x64-setup.exe)
Also: macOS arm64/x86_64 .dmg, Linux AppImage/.deb: [https://github.com/JackMechem/marbble/releases](https://github.com/JackMechem/marbble/releases)
**AI on the site:** none claimed.

### 13. ML Studio — Windows / macOS / Linux
Music production by Michael Lane. Pattern sequencer / Channel Rack / Playlist / Piano Roll, take comping, three mixers, ML Master Assistant, ML Chop, local stem separation, CLAP/VST3/VST2, FLP/FST import. Signed automatic updates.
**Download (Windows installer):** [https://michaellanemusic.de/ml-studio/downloads/2026120902/ML-Studio-Windows-Setup-1.0.exe](https://michaellanemusic.de/ml-studio/downloads/2026120902/ML-Studio-Windows-Setup-1.0.exe)
Also: macOS arm64/x86_64 .dmg, Linux .tar.gz, source archives on the same page.
⚠️ **Free status unclear — no price or "free" claim was found anywhere on the page.** Do not present it as free until that is confirmed.
**AI on the site:** "ML Master Assistant" (mastering EQ, dynamic EQ, multiband, stereo imaging, maximizer); a "Mix Assistant" is also mentioned.

### 14. MorningDAW — Windows / macOS / Linux
v1.8.81. "Free for everyone… No trial, no time limit," commercial use allowed, royalty-free sounds. "The full DAW described on this page is in the version you download."
**Download:** [https://edu.morningdewmedia.com/product/morningdaw](https://edu.morningdewmedia.com/product/morningdaw) — product page only. ⚠️ **No direct download link: the download requires a free Morningdew account** ("Press Get MorningDAW free and it's added to your free Morningdew account… Download it from My Profile → Downloads"). Paid optional add-ons exist (Analog Mixer Pack, Logo Removal, Video Watermark removal), and videos made with the free version carry a small MorningDAW logo.
**AI on the site:** the site explicitly says **"Is MorningDAW 'vibe coded' or made by AI? No"** — built by two developers; AI-assisted/agentic tools are used to find bugs and explore features, not to hand-write the product. Its one AI feature is the optional Assistant, which runs on your own Claude Code account and only when used.

### 15. Nota — Windows / macOS / Linux
Free, open-source DAW, v0.62.3, released 9 Dec 2026. "No license keys, no tiers. The whole thing is on GitHub." 50 devices, on-device stem separation (Meta Demucs, local), audio-to-MIDI (Spotify basic-pitch, melody + harmony with chords), phone remote, project version tree, one-click free plug-in installs, VST3/AU.
**Download (Windows installer):** [https://github.com/nota-daw/nota/releases/download/v0.62.3/Nota-Setup-0.62.3-x64.exe](https://github.com/nota-daw/nota/releases/download/v0.62.3/Nota-Setup-0.62.3-x64.exe)
Also: macOS arm64 .dmg, Linux x86_64/aarch64 AppImage: [https://github.com/nota-daw/nota/releases](https://github.com/nota-daw/nota/releases)
**AI on the site:** "Nota speaks MCP, so an AI assistant can read and control nearly every device"; sample search by tempo/key, find-similar.

### 16. OMNi — Windows / Linux (no macOS)
"Free DAW for Windows & Linux | No Trial, No Account," "No account No trial No price," "FREE FOREVER." 13 synthesizers, 18 effects, sampler, mixer, dual-deck Live Set mode, 64-bit float, sandboxed VST3/CLAP/LV2/VST2 hosting, PipeWire/JACK/ALSA, ASIO/WASAPI.
**Download:** [https://omnidaw.com/#download](https://omnidaw.com/#download) — download section of the homepage; the "Download for Linux / Download for Windows" buttons are JavaScript-driven and no direct installer file URL could be resolved from the page. ⚠️ **Download page only, no direct installer link confirmed.**
⚠️ The post claimed Windows/Mac — the site says Windows and Linux only, no macOS.
**AI on the site:** AI stem separation (GPU HTDemucs), audio-to-MIDI (Basic Pitch ONNX), AI Denoiser effect. A separate paid plugin is promoted on the page (TOMiC drum synth, €15) — not the DAW itself.

### 17. OpenDaw — Windows / macOS / Linux
Free, open-source DAW (GPL-3.0), v0.1.31. Qt 6 UI, Tracktion Engine, MIDI piano roll, VST3, 8 built-in effects, 12 themes, live looper.
**Download (Windows installer):** [https://github.com/glenwrhodes/OpenDaw/releases/download/v0.1.31/OpenDaw-v0.1.31-setup.exe](https://github.com/glenwrhodes/OpenDaw/releases/download/v0.1.31/OpenDaw-v0.1.31-setup.exe)
Also: macOS .dmg, Linux AppImage, Windows portable .zip: [https://github.com/glenwrhodes/OpenDaw/releases](https://github.com/glenwrhodes/OpenDaw/releases)
**AI on the site:** an AI assistant powered by Claude — "Your Studio Co-Engineer" (session setup, bulk editing, sound design by description, MIDI composition); also "AI Piano Hand Split."

### 18. Pro Wave — Windows / macOS / Linux
Open-source DAW in Rust (GPL), alpha, v0.3.3. Logic Pro-style arranging, recording, editing, mixing and bouncing, CLAP/VST3/AU/LADSPA, Logic .logicx import, Flex Time/Pitch, Smart Tempo.
**Download (Linux .tar.gz):** [https://github.com/fabox-os/Pro-Wave/releases/download/v0.3.3/prowave-linux-x86_64.tar.gz](https://github.com/fabox-os/Pro-Wave/releases/download/v0.3.3/prowave-linux-x86_64.tar.gz)
Also: macOS universal .zip, Windows .zip, Linux AppImage/.deb/.rpm/Flatpak: [https://github.com/fabox-os/Pro-Wave/releases](https://github.com/fabox-os/Pro-Wave/releases)
**AI on the site:** none claimed.

### 19. Pulse — macOS only (Windows experimental, no Linux)
Independent DAW in Rust (GPL-3.0), early public release, v0.1.143, 10 Dec 2026. "Free and open source." macOS 13.4+ Apple Silicon is the supported platform; Windows 10/11 x64 is experimental (build it or use a CI artifact); Linux is not supported. Own audio engine, VST3/CLAP, session/arrangement, audio-to-MIDI, stems, mixing tools, all offline, no accounts.
**Download (macOS):** [https://github.com/davidfdzmorilla/pulse/releases/download/v0.1.143/Pulse-0.1.143.zip](https://github.com/davidfdzmorilla/pulse/releases/download/v0.1.143/Pulse-0.1.143.zip)
⚠️ The post claimed Windows/Mac — Linux is not supported, and no Windows build is published on the releases page.
**AI on the site:** on-device ONNX models — audio-to-MIDI (pYIN/Basic Pitch), stem separation (HTDemucs, 174 MB model downloaded once), lyrics transcription (Whisper small, 251 MB), drum AI, tempo (Beat This!), Generate beat / Hum to song / Accompany (bass lines, arpeggios, melodies that follow chords), mixing/mastering assistant.

### 20. Remiqora — Windows / macOS / Linux
"Local AI music generator with stems and a DAW," free, open source (MIT), v0.7.1 pre-release. Three engines (YuE2 whole songs with vocals, ACE-Step, Stable Audio 3), local LLM writes lyrics/style tags, AI arranger, notes editor, library, album covers, multitrack editor with stems/effects, export MP3/FLAC or Reaper/DAWproject.
**Download (Windows installer):** [https://github.com/inikolax/remiqora/releases/download/v0.7.1/Remiqora-Setup-0.7.1.exe](https://github.com/inikolax/remiqora/releases/download/v0.7.1/Remiqora-Setup-0.7.1.exe)
Also: macOS Apple Silicon .dmg: [https://github.com/inikolax/remiqora/releases](https://github.com/inikolax/remiqora/releases)
⚠️ **This is primarily an AI song generator, not a conventional DAW.** Install is ~18 GB for ACE-Step + editor, models optional. Linux is via community scripts — no direct Linux installer link was found. YuE2 weights are CC BY-NC 4.0 (non-commercial only); ACE-Step is MIT; Stable Audio 3 is under the Stability AI Community License (commercial free under $1M annual revenue).
**AI on the site:** the whole product — local song generation, lyrics, arrangement.

### 21. Sandyne — Windows / macOS / Linux
"Make music on your computer. Free." "Not a trial, not a stripped-down edition. No account, no subscription, no locked features, no ads." v2.6/2.7. 15 instruments, 42 effects, clip launcher, recording/mixing, stem separation, audio-to-MIDI, pitch editor, VST3/CLAP/LV2/AU, web interface, MCP for AI assistants.
**Download (Windows):** [https://api.sandyne.com/v1/download/latest/windows](https://api.sandyne.com/v1/download/latest/windows)
Also: [https://api.sandyne.com/v1/download/latest/macos](https://api.sandyne.com/v1/download/latest/macos) and [https://api.sandyne.com/v1/download/latest/linux](https://api.sandyne.com/v1/download/latest/linux)
**AI on the site:** MCP for AI assistants; stem separation and audio-to-MIDI on the box.

### 22. SoundCraft — Windows / macOS / Linux / Web
"Professional audio recording and mixing, rebuilt in pure Rust," by ArtCraft. "macOS · Windows · Linux · Web · Free and open source." Edit/Mix windows, multitrack audio/MIDI, 10 inserts/sends per track, surround to 9.1.6, video sync, CLAP plugins, score notation, audio-to-MIDI. Download via the ArtCraft Launcher (recommended) or standalone installers.
**Download (Windows installer, v0.21.0):** [https://github.com/storytold/soundcraft/releases/download/v0.21.0/soundcraft-0.21.0-windows-x64.msi](https://github.com/storytold/soundcraft/releases/download/v0.21.0/soundcraft-0.21.0-windows-x64.msi)
Also: macOS universal .dmg, Linux AppImage/.deb/.rpm/Flatpak/.tar.gz, Windows portable .zip: [https://github.com/storytold/soundcraft/releases](https://github.com/storytold/soundcraft/releases)
**AI on the site:** none claimed on the page (ArtCraft Studio is the separate AI image/video app).

### 23. Suhina — Windows / macOS / Linux
Free, open-source DAW (GPL-3.0-or-later), pre-alpha, nightly builds. "A free music workstation for Windows, macOS and Linux. Explore samples by sound, build songs with clips and a timeline, and invite an AI agent into your project." Clip launcher + arrangement, piano roll, automation, time-stretch, sample map (samples grouped by how they sound), CLAP/VST3/VST2, opens .als/.flp.
**Download (Windows, nightly):** [https://github.com/suhina-daw/suhina-daw/releases/download/nightly/suhina-nightly-windows-x86_64.zip](https://github.com/suhina-daw/suhina-daw/releases/download/nightly/suhina-nightly-windows-x86_64.zip)
Also: macOS universal .tar.gz, Linux x86_64 .tar.gz: [https://github.com/suhina-daw/suhina-daw/releases/tag/nightly](https://github.com/suhina-daw/suhina-daw/releases/tag/nightly)
⚠️ Nightly builds only — pre-alpha.
**AI on the site:** agent access via MCP — "Your AI agent can inspect and edit the project open in Suhina," off until enabled, requires an external MCP-capable agent.

### 24. Synkopa — Windows / macOS / Linux
Open-source DAW (AGPL-3.0) "with an FL Studio workflow. Patterns, Channel Rack, piano roll, vocal tuning, and a CLI that AI agents can drive." v0.9.53, 10 Dec 2026.
**Download (Windows installer):** [https://github.com/miskibin/synkopa/releases/download/v0.9.53/Synkopa_0.9.53_x64-setup.exe](https://github.com/miskibin/synkopa/releases/download/v0.9.53/Synkopa_0.9.53_x64-setup.exe)
Also: macOS aarch64 .dmg, Linux AppImage/.deb/.rpm: [https://github.com/miskibin/synkopa/releases](https://github.com/miskibin/synkopa/releases)
⚠️ The homepage (miskibin.github.io/synkopa/) returned no readable text in the fetch, so this entry is verified from the project's GitHub repo and releases instead of the site text.
**AI on the site:** a CLI that AI agents can drive.

### 25. Transit — Windows / macOS / Linux
"Record, edit and mix music," free, alpha, "changes every week." Low-latency mode, count-in pickups, hardware inserts, sampler, Macro Oscillator, mixer, ASIO/WASAPI/JACK, CLAP/VST3, DAWproject import/export, export WAV/AIFF/FLAC/Opus.
**Download:** [https://github.com/transit-audio/transit/releases/latest](https://github.com/transit-audio/transit/releases/latest) — releases page; the site's download buttons point at GitHub releases and no direct installer file URL could be confirmed from the fetched page. ⚠️ **Releases page only, no direct installer link confirmed.**
**AI on the site:** none claimed.

### 26. Vibez — Windows / macOS / Linux
Free and open-source DAW (GPL-3.0-or-later), alpha v0.6.8, released 21 Nov 2026. "Perform. Arrange. Mix." 16-pad grid, Sections, clip launcher, full console mixer, VST3/CLAP. "Linux leads development. macOS and Windows build and pass CI on every change, but receive less hands-on testing."
**Download (Windows installer):** [https://github.com/alexanderwanyoike/vibez/releases/download/v0.6.8/vibez-v0.6.8-windows-x86_64-setup.exe](https://github.com/alexanderwanyoike/vibez/releases/download/v0.6.8/vibez-v0.6.8-windows-x86_64-setup.exe)
Also: Linux AppImage/.deb/.tar.gz, macOS arm64/x86_64 .dmg (not notarised), Windows .zip: [https://github.com/alexanderwanyoike/vibez/releases](https://github.com/alexanderwanyoike/vibez/releases)
**AI on the site:** none claimed.

---

## Could not verify / excluded

- **SoundDesk (Mac only, per the post) — EXCLUDED.** The site at sounddesk.io returned no usable text, and the SoundDesk product itself is not what the post claims: it is a **paid ($49.99, 15-day trial) virtual audio mixer for macOS by LoudLAB**, not a free full-featured DAW. It turns a Mac into a multi-channel mixing console for streaming/broadcast, with plugin hosting and MIDI routing. Not free, not a conventional DAW — left out of the list.
- **Gridline — verified via GitHub, not via its homepage.** The homepage was firewall-blocked for the browser fetch; the repo and v0.7.9 releases confirm it is real, free and open source. Included above with that flag.
- **Synkopa — verified via GitHub, not via its homepage.** The homepage returned no readable text; the repo (306 stars, AGPL-3.0, v0.9.53 on 10 Dec 2026) confirms it. Included above with that flag.
- **ML Studio — free status not confirmed.** Included above with a flag; do not present it as free until the site states a price.
- **MorningDAW — free, but account-gated.** Included above; there is no direct download link, only the product page and a free-account download.
- **FutureBoard Studio — early-access waitlist.** Included above; no direct installer link could be confirmed.

---

## Verification table

| DAW | Site status | Free claim held up? | Download link found? |
|---|---|---|---|
| Atomik Rack | Live | Yes | Yes — direct installer |
| Cantus | Live | Yes | Yes — direct installer |
| Device | Live | Yes | Yes — direct installer |
| Echoes Pro Studio | Live | Yes | Yes — direct installer |
| FutureBoard Studio | Live | Yes (Community Edition full) | Page only — waitlist, no installer confirmed |
| Gridline | Homepage blocked; verified via GitHub | Yes | Yes — direct installer |
| Lemon Studio | Live | Yes | Yes — direct installer (nightly) |
| LiVi Wave | Live (GitHub) | Yes | Yes — direct installer (Windows only on latest release) |
| LYNX SHARE | Live | Yes | Releases page only |
| MAGDA | Live | Yes | Yes — direct installer (via GitHub) |
| Maolan | Live | Yes | Releases page only |
| Marbble | Live | Yes | Yes — direct installer |
| ML Studio | Live | **Unclear — no price stated** | Yes — direct installer |
| MorningDAW | Live | Yes, with paid add-ons + video watermark | No — account-gated |
| Nota | Live | Yes | Yes — direct installer |
| OMNi | Live | Yes | Download page only (JS buttons) |
| OpenDaw | Live (GitHub) | Yes | Yes — direct installer |
| Pro Wave | Live | Yes | Yes — direct installer |
| Pulse | Live (GitHub) | Yes | Yes — direct installer (macOS only) |
| Remiqora | Live | Yes, with licence caveats (YuE2 non-commercial) | Yes — direct installer (Win/Mac) |
| Sandyne | Live | Yes | Yes — direct download endpoints |
| SoundCraft | Live | Yes | Yes — direct installer |
| SoundDesk | No usable text on site | **No — paid $49.99, 15-day trial; not a free DAW** | No — excluded |
| Suhina | Live | Yes | Yes — direct installer (nightly) |
| Synkopa | No readable text on homepage; verified via GitHub | Yes | Yes — direct installer |
| Transit | Live | Yes | Releases page only |
| Vibez | Live | Yes | Yes — direct installer |

**Counts:** 26 of 27 verified live (24 from their own site text, 2 via GitHub — Gridline and Synkopa). 1 excluded (SoundDesk — paid mixer, not a free DAW). Direct installer/download links found for 20; a download or releases page link (no direct file confirmed) for 5 more; no direct download for 1 (MorningDAW — free account required). Free claim held up for 25 of the 26 verified (two of those with caveats: MorningDAW's paid add-ons and video watermark, Remiqora's non-commercial YuE2 weights); unclear for 1 (ML Studio); the post's platform claims were wrong in 3 cases (OMNi has no macOS, Pulse has no Linux and no published Windows build, LiVi Wave's latest release ships Windows only).

*Sources: each project's own site and GitHub releases, checked 10 December 2026. Version numbers and release links will move — re-check before publishing.*

  </div>
</section>
