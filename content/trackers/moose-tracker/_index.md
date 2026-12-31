---
title: "Moose Tracker"
layout: "portal"
---
<div class="portal-head">
<span class="portal-logo"><img src="https://ctp-magazine.github.io/ctp-magazine-images/images/fin-dsp/tracker-logos/moose-tracker.svg" alt="Moose Tracker logo" loading="eager" decoding="async"></span>
<span class="portal-name">Moose Tracker</span>
<span class="portal-rank">RISING · AI</span>
<span class="portal-tag">2026–present · the AI-driven tracker — your AI writes, Moose plays</span>
</div>
<p>Moose Tracker is a free music tracker and full synthesizer that runs in your browser — no install, no sign-in. It pairs a pattern editor and piano roll with analog and FM synthesis, filters, envelopes and a sampler, starting from 147 presets. Its other half is an MCP server: your AI assistant (Claude, ChatGPT, Grok) writes songs as notes, and Moose Tracker plays them, measures the mix, and hands back finished audio and a project you can open and edit.</p>
<h2>History</h2>
<p>Moose Tracker started as a small desktop tracker for chiptune-style songs and grew into a full web app. The MCP server is what makes it different from every other tracker here: instead of an AI music model generating audio, the assistant writes a song as text in MTL (Moose Tracker's compact song format), Moose Tracker checks the song, plays it on its own synth and sampled instruments, and returns audio files or a link that opens the song in the browser editor. Nothing on the server writes or composes music — the assistant writes every note, and the same notes always sound the same. The MCP server was at version 1.8.12 at last check (December 2026).</p>
<h2>Versions</h2>
<ul>
<li><b>Current (2026)</b> — browser-based web app, no sign-in, no install; free to use with fair-use limits on the MCP server.</li>
<li><b>MCP server 1.8.12 (Dec 2026)</b> — ten tools at <code>https://mcp.moosetracker.app/mcp</code> (also installable locally with <code>npx moosetracker-mcp</code>).</li>
</ul>
<h2>Formats</h2>
<ul>
<li><b>.mtk projects</b> — Moose Tracker's native project file; songs can also be written as MTL text (a complete song can be under half a kilobyte of text).</li>
<li><b>Imports:</b> MIDI, .mod, .xm, .s3m, .it — plus sheet music (MusicXML, compressed .mxl, ABC notation, and PDFs carrying a score as attached MusicXML or MIDI). A photo of printed sheet music can be read by optical music recognition.</li>
<li><b>Exports:</b> WAV (16-bit 44.1 kHz or 24-bit 48 kHz), Ogg Vorbis, Opus, stems per role, named cues, seamless loops, adaptive game-music kits, MIDI — and sheet music as MusicXML, PDF or SVG.</li>
</ul>
<h2>DAW workflow</h2>
<p>Moose Tracker lives in the browser, so the DAW workflow is file-based — and it is unusually complete. Render a song to WAV, Ogg or Opus, export stems per role for mixing, or send it out as MIDI and as MOD, XM, S3M or IT tracker modules to open in another tracker or DAW. The MCP side adds a game-audio workflow: adaptive game-music kits with setup notes for Godot 4, Unity, FMOD Studio and Wwise, and a sound-effects tool producing up to 16 effects per call. Share links are short, encrypted, and deleted after 90 days; rendered files are deleted after about two hours.</p>
<h2>Tips</h2>
<ul>
<li><b>Let the AI draft, then edit the notes yourself.</b> Every song comes back as a normal Moose Tracker project — open it in the browser editor and change any note; the AI draft is a starting point, not a finished record.</li>
<li><b>Ask for stems, not just a mix.</b> Stems per role let you remix, replace or mute parts in a DAW instead of being stuck with a flat render.</li>
<li><b>Use MTL for quick edits.</b> A song as text is cheap to send and easy to patch — add, replace or remove lines without re-uploading a project file.</li>
<li><b>Import a classic module to learn the synth.</b> Bring in a .mod or .xm you know and re-voice it with Moose Tracker's presets to hear what the engines do.</li>
</ul>
<h2>In the <strong>FIN-DSP</strong> library</h2>
<p>Moose Tracker imports the library's four biggest classic formats — .mod, .xm, .s3m and .it — so the FIN-DSP library plugs straight into it: <b>2,007 tracks</b> in total — .mod 840, .xm 753, .it 318, .med 40, .mptm 24, .s3m 19, .mmd 9, .dbm 3, .mtm 1. Import a library track into the browser editor, or send it through the MCP converter to MTL and let your AI assistant rework it. Open the tracks first in the <a href="/mod-player.html">Mod Player</a>, or browse the files in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo.</p>
<h2>News / RSS</h2>
<p>Moose Tracker publishes no RSS or Atom feed — the official site has no feed, and no release feed was found. Follow it here instead:</p>
<ul>
<li><a href="https://moosetracker.app/mcp" target="_blank" rel="noopener">Moose Tracker MCP</a> — the AI setup page, with the server address and client guides.</li>
<li><a href="https://moosetracker.app/mcp-reference" target="_blank" rel="noopener">Moose Tracker MCP reference</a> — every tool, format and limit, kept current by the project.</li>
<li><a href="https://www.producthunt.com/products/moose-tracker" target="_blank" rel="noopener">Moose Tracker on Product Hunt</a> — community listing and launch discussion. (No feed; check the page.)</li>
</ul>
<div class="portal-links">
<a href="/community/moosetracker/">Moose Tracker portal</a>
<a href="https://moosetracker.app/" target="_blank" rel="noopener">Official site — moosetracker.app</a>
<a href="/trackers/">← Back to Trackers</a>
</div>
