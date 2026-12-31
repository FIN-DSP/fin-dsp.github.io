---
title: "BambooTracker"
layout: "portal"
---
<div class="portal-head">
<span class="portal-logo"><img src="https://ctp-magazine.github.io/ctp-magazine-images/images/fin-dsp/tracker-logos/bambootracker.png" alt="BambooTracker logo" loading="eager" decoding="async"></span>
<span class="portal-name">BambooTracker</span>
<span class="portal-rank">RISING</span>
<span class="portal-tag">FM tracking for the Yamaha YM2608</span>
</div>
<p>BambooTracker is a cross-platform tracker for one specific sound chip: the Yamaha YM2608 (OPNA), the FM and SSG sound hardware of NEC's PC-8801 and PC-9801 computers. A full FM instrument editor sits alongside the tracker, and songs export to the formats those machines and their emulators play. It is the chip tracker for the OPNA sound — six channels of four-operator FM, three SSG channels, and ADPCM drums.</p>
<h2>History</h2>
<p>BambooTracker is developed by Rerrah (rerrahkr) as an open-source C++/Qt project, GPL-2-or-later, with builds for Windows, macOS and Linux, and packages in Debian, Ubuntu, Arch (AUR), FreeBSD and Nix. The earliest version in its changelog is 0.1.4 (January 2019); the project is still maintained, with commits continuing through 2026 and the latest release in March 2025.</p>
<h2>Versions</h2>
<ul>
<li><b>0.1.4 (1 Jan 2019)</b> — earliest version in the project changelog.</li>
<li><b>0.1.6 (16 Mar 2019)</b></li>
<li><b>0.5.0 (1 Aug 2021)</b></li>
<li><b>0.6.0 (22 Jan 2023)</b> — ymfm emulation added.</li>
<li><b>0.6.3 (2 Sep 2023)</b></li>
<li><b>0.6.4 (24 Sep 2024)</b></li>
<li><b>0.6.5 (8 Mar 2025)</b> — current release at last check; FM Towns .pmb import, VGM export for YM2610B, paste across pattern boundaries.</li>
</ul>
<h2>Formats</h2>
<ul>
<li><b>.btm</b> — BambooTracker native module format.</li>
<li><b>.btb</b> — BambooTracker instrument files (FM and SSG instruments, including demo banks).</li>
<li><b>Yamaha YM2608 (OPNA)</b> — the chip itself: 6 FM channels, 3 SSG channels, ADPCM.</li>
<li><b>Imports:</b> FM Towns .pmb files.</li>
<li><b>Exports:</b> VGM (including YM2610B VGM export), for the machines and emulators that play the OPNA sound.</li>
</ul>
<h2>DAW workflow</h2>
<p>BambooTracker is a standalone chip tracker, not a plugin — the DAW workflow is export-based. Write the song against the emulated YM2608, export VGM for emulators and hardware players, and render the audio to bring it into a DAW as a stem — the FM sound is the instrument, and the render is the finished audio. The .btm format is BambooTracker's own, so keep the module file as the master: it holds the patterns, the FM instrument definitions and the chip settings, and it re-opens exactly as written.</p>
<h2>Tips</h2>
<ul>
<li><b>Learn the FM editor before the patterns.</b> The YM2608's sound lives in the operators — a good FM patch carries the song, and BambooTracker's demo instruments (including the Rerrah and Takeshi Abo banks) show how the patches are built.</li>
<li><b>Use the SSG channels for glue.</b> The three square-wave SSG channels and noise are the rhythm and bass bed under the FM leads — the classic PC-98 balance.</li>
<li><b>Export VGM to check the real sound.</b> VGM played on an emulator or hardware is the ground truth for how the song sounds on the chip, not just in the editor.</li>
<li><b>macOS users:</b> if the app bundle will not start, the project notes you may need to run <code>chmod +x BambooTracker.app/<wbr>Contents/<wbr>MacOS/<wbr>BambooTracker</code> — a fix is planned for the next release.</li>
</ul>
<h2>In the <strong>FIN-DSP</strong> library</h2>
<p>BambooTracker writes .btm modules for the YM2608, a format the FIN-DSP player does not play — the library holds the classic module formats instead. The listening connection is the FM tradition: <b>2,007 tracks</b> in total — .mod 840, .xm 753, .it 318, .med 40, .mptm 24, .s3m 19, .mmd 9, .dbm 3, .mtm 1. The library's .xm and .it tracks with FM-style leads are the closest ear-training for OPNA writing. Open them in the <a href="/mod-player.html">Mod Player</a>, or browse the files in the <a href="https://github.com/FIN-DSP/fin-dsp-mods" target="_blank" rel="noopener">FIN-DSP/fin-dsp-mods</a> repo.</p>
<h2>News / RSS</h2>
<p>BambooTracker has no blog or feed of its own. The releases feed is the news source:</p>
<ul>
<li><a href="https://github.com/BambooTracker/BambooTracker/releases.atom" target="_blank" rel="noopener">BambooTracker releases on GitHub (Atom feed)</a> — every release, including 0.6.5 (8 Mar 2025).</li>
</ul>
<div class="portal-links">
<a href="/community/bambootracker/">BambooTracker portal</a>
<a href="https://github.com/BambooTracker/BambooTracker" target="_blank" rel="noopener">Official site — BambooTracker on GitHub</a>
<a href="/trackers/">← Back to Trackers</a>
</div>
