---
title: "OctaMED"
layout: "portal"
---
<div class="portal-head">
<span class="portal-name">OctaMED</span>
<span class="portal-rank">#13</span>
<span class="portal-tag">1991– · eight channels and MIDI on the Amiga</span>
</div>
<p class="portal-note">OctaMED never had a logo — only its Amiga screen. The name above is set in Orbitron, the FIN-DSP house type, in place of a mark that never existed.</p>
<h2>History</h2>
<p>OctaMED was written by Teijo Kinnunen. It began as MED — Music EDitor — whose first version, 1.12, was released in the autumn of 1989. MED 2.00 followed on 8 April 1990 with MIDI support as its main improvement. On 2 April 1991 the first version under the OctaMED name appeared: it could replay eight independent channels on the Amiga's four-channel sound chip, by software-mixing two channels through each hardware channel — the trick the name refers to. It was also the first commercial version of the software.</p>
<p>OctaMED's distinguishing feature was native MIDI support for external instruments via the Amiga's serial port, which let musicians sequence outboard studio equipment alongside internal sounds — the Amiga tracker that reached furthest toward a studio tool, used for stand-alone works rather than game or demo music. Kinnunen developed it on the Amiga until 1996; his last version, OctaMED Soundstudio, supported MIDI files, ARexx scripting, 16-bit and stereo samples, hard disk recording and up to 64 channels. A Windows port followed under other programmers and was later renamed MED Soundstudio. In February 2015 A-EON Technology acquired the rights, and in January 2024 active development of the Amiga source resumed under AmigaKit, with OctaMED 8 shipping for the A600GS and A1200NG — the oldest tracker in this list that is still being developed.</p>
<h2>Versions</h2>
<ul>
<li><b>MED 1.12</b> — Autumn 1989. First release, as MED (Music EDitor).</li>
<li><b>MED 2.00</b> — 8 April 1990. MIDI support.</li>
<li><b>OctaMED 1.00</b> — 2 April 1991. First version under the OctaMED name; 8 channels.</li>
<li><b>OctaMED Soundstudio</b> — 1996. Kinnunen's last Amiga version; up to 64 channels, MIDI files, ARexx, 16-bit and stereo samples, hard disk recording.</li>
<li><b>MED Soundstudio</b> — Windows port under later programmers; several releases under that name.</li>
<li><b>OctaMED 8</b> — 2024. Development resumed by AmigaKit for A-EON; ships for the A600GS and A1200NG.</li>
</ul>
<p>Later 1990s version numbers between OctaMED 1.00 and Soundstudio are not pinned here — the surviving records disagree on them, and the dates above are the ones that can be verified.</p>
<h2>Formats</h2>
<ul>
<li><b>.med</b> — native. Blocks and sections of arbitrary length rather than a simple pattern list, with a wider range of effects than the MOD format.</li>
<li><b>.mod</b> — loads and saves.</li>
</ul>
<h2>DAW workflow</h2>
<p>MIDI was OctaMED's reason for being: native MIDI output to external instruments through the Amiga's serial port, and MIDI file support in Soundstudio. It was the tracker a studio musician reached for, sequencing outboard gear alongside Amiga samples. On a modern machine there is no direct DAW bridge — the route is MED Soundstudio on Windows for the format itself, or the FIN-DSP player, which plays .med files through libopenmpt; render to WAV and finish in a DAW.</p>
<h2>Tips</h2>
<ul>
<li>Think in blocks, not patterns: MED's block-and-section structure allows arbitrary-length sections where a MOD has a fixed pattern list. Use that freedom for through-composed pieces rather than looped patterns.</li>
<li>Use MIDI for what the Amiga cannot do: the classic OctaMED setup drove outboard synths for pads and leads while the Amiga handled drums and samples — the hybrid is the point.</li>
<li>Expect heavy CPU use: MED's replay routine took roughly 40% of the Amiga's CPU, against under 3% for the fast MOD replayers. That is why it was a studio tool, not a game-music tool — and why its sound is denser than a MOD's.</li>
<li>Check the format on load: .med files from different eras of the program can behave differently in modern players; listen to the whole song after loading, not just the first pattern.</li>
</ul>
<h2>In the <strong>FIN-DSP</strong> library</h2>
<p>The library holds <b>40 .med modules</b> — OctaMED's native format — alongside 840 .mod, 753 .xm, 318 .it and 19 .s3m files, 2,007 tracks in all. Browse and play them in the <a href="/mod-player.html">Mod Player</a>; the full collection lives in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo.</p>
<h2>News / RSS</h2>
<p>OctaMED has no live feed that could be verified — there is no official OctaMED news feed, and no verified RSS feed was found for A-EON or AmigaKit's OctaMED work. The tracker is, however, still in active development as of 2024 (OctaMED 8 for the A600GS and A1200NG). For tracker-scene news in general, the Mod Archive news page at <a href="https://modarchive.org/news.php" target="_blank" rel="noopener">modarchive.org/news.php</a> (verified live) is the community hub — it is a web page, not an RSS feed; the Mod Archive publishes no feed.</p>
<div class="portal-links">
<a href="/trackers/">← Back to Trackers</a>
</div>
