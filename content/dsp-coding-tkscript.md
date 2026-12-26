---
title: "TkScript — FIN-DSP DSP & Coding"
description: "TkScript (TKS) on FIN-DSP: the free open-source glue script language for C/C++ audio, graphics and UI frameworks — features, licence, platform matrix, downloads, examples, applications, tools, libraries, games and documentation."
url: "/dsp-coding/tkscript/"
image: "/assets/hero/hero-53-tkscript.jpg"
date: 2026-12-25
---

<div class="tk-content-wrap">
<section class="module" aria-label="TkScript">
<div class="module-title" style="font-family:Tahoma,Verdana,sans-serif;font-size:12px;letter-spacing:.07em;">DSP &amp; CODING: TKSCRIPT</div>
<div class="module-body" style="padding:0;">
<figure style="margin:0;">
<picture><source media="(max-width: 800px)" srcset="/assets/hero/hero-53-tkscript-800.jpg"><img src="/assets/hero/hero-53-tkscript.jpg" srcset="/assets/hero/hero-53-tkscript-800.jpg 800w, /assets/hero/hero-53-tkscript.jpg 1920w" sizes="(max-width: 800px) 100vw, 1920px" alt="TkScript — glue scripting for C / C++ audio — FIN-DSP" width="1920" height="1080" style="display:block;width:100%;height:auto" /></picture>
</figure>
</div>
</section>
<section class="module" aria-label="Introduction">
<div class="module-title">1. Introduction</div>
<div class="module-body">
<p><b>TkScript</b>, shortened to <b>TKS</b>, is a free and open-source scripting language built to glue together C and C++ frameworks. Its home ground is audio, graphics and user-interface applications, plus text-processing tools — exactly the territory FIN-DSP works in, which is why it gets a full page here.</p>
<p><b>Official site:</b> <a href="http://tkscript.org/" target="_blank" rel="noopener">tkscript.org</a> · <b>Source on GitHub:</b> <a href="https://github.com/bsp2/tks" target="_blank" rel="noopener">github.com/bsp2/tks</a></p>
<h3 style="font-size:16px; margin:14px 0 6px;">Language features</h3>
<ul>
<li>C-like syntax</li>
<li>Classes with multiple inheritance</li>
<li>Reflection and type introspection</li>
<li>Exception handling</li>
<li>Namespaces</li>
<li>Stream I/O, with serialization and de-serialization</li>
<li>RAII memory discipline — no garbage collector</li>
<li>True, native multithreading</li>
<li>Script modules and classes that load and unload dynamically</li>
<li>Self-contained application and library packages in “pak” files</li>
<li>Extension through native C/C++ plugin functions, classes and methods</li>
</ul>
<h3 style="font-size:16px; margin:14px 0 6px;">Written in TkScript</h3>
<ul>
<li>The <b>Synergy</b> MIDI sequencer and the <b>Eureka</b> DAW</li>
<li>Games (see section 9)</li>
<li>Text tools: <b>md</b>, a Markdown-to-HTML converter; <b>org</b>, an org-mode-style text processor, mind-map converter and project-plan scheduler/report generator; and <b>graph</b>, an ASCII-based SVG graph generator with OpenGL preview</li>
</ul>
<h3 style="font-size:16px; margin:14px 0 6px;">Add-on plugin bindings</h3>
<p>A set of add-on plugins and libraries ships alongside the language, binding OpenGL; window and event handling through SDL; mathematics (linear algebra); file I/O; zip archives; networking; low-latency audio through ASIO, PortAudio, OSS and ALSA; MIDI; and XML-described user interfaces through <code>tkui</code>.</p>
<h3 style="font-size:16px; margin:14px 0 6px;">Tested platforms</h3>
<ul>
<li>macOS 10 / 13 / 14 / 15 / 26 on arm64 and x86_64</li>
<li>Windows 2000 / XP / 7 / 8 / 10 / 11 on x86 and x64</li>
<li>Linux on x86, x64 and ARM — Debian, Ubuntu, Raspberry Pi OS, Yocto and similar</li>
</ul>
</div>
</section>
<section class="module" aria-label="Licence">
<div class="module-title">2. Licence</div>
<div class="module-body">
<p>TkScript itself is distributed under the <b>GNU General Public License, GPLv2</b>. The add-on plugins and libraries use the <b>GNU Lesser General Public License, LGPLv2</b>, or the <b>MIT / BSD</b> licences — check each plugin or library source for its exact terms.</p>
<p>Software you write in TkScript may carry any licence you choose, free and open-source or closed source.</p>
</div>
</section>
<section class="module" aria-label="Platform compatibility matrix">
<div class="module-title">3. Platform Compatibility Matrix</div>
<div class="module-body" style="overflow-x:auto;">
<table>
<thead><tr><th>Component</th><th>Windows</th><th>Linux</th><th>macOS</th></tr></thead>
<tbody>
<tr><td>tks</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>eqxmms</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkanalogrytm</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkbluetooth</td><td>Y</td><td>Y</td><td>—</td></tr>
<tr><td>tkchipmunk</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkclap</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkfileutils</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkfreeglut</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkfreetype2</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkfreeverb</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkgmp</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkmath</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkmidi</td><td>Y</td><td>—</td><td>—</td></tr>
<tr><td>tkmidi_alsa</td><td>—</td><td>Y</td><td>—</td></tr>
<tr><td>tkmidi_portmidi</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkmidipipe</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkminnie</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkoldmath</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkopengl</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkportaudio</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkportaudio_alsa</td><td>—</td><td>Y</td><td>—</td></tr>
<tr><td>tkportaudio_oss</td><td>—</td><td>Y</td><td>—</td></tr>
<tr><td>tkradiastools</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkreplay</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tksamplechain</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tksampleedit</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tksampler</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tksdl</td><td>Y</td><td>Y</td><td>—</td></tr>
<tr><td>tksdl12-compat</td><td>—</td><td>Y</td><td>Y</td></tr>
<tr><td>tksdl2</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tksdl3</td><td>—</td><td>Y</td><td>Y</td></tr>
<tr><td>tksdl_net</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tksidplay2</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tksmdi</td><td>Y</td><td>—</td><td>—</td></tr>
<tr><td>tkspeexdsp</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tksqlite</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tktriangulate</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkui</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>tkvst2</td><td>Y</td><td>—</td><td>—</td></tr>
<tr><td>tkvst2_stub</td><td>—</td><td>Y</td><td>Y</td></tr>
<tr><td>tkvst2_nogui</td><td>—</td><td>Y</td><td>Y</td></tr>
<tr><td>tkvst2_macos</td><td>—</td><td>—</td><td>Y</td></tr>
<tr><td>tkwii</td><td>Y</td><td>—</td><td>—</td></tr>
<tr><td>tkzip</td><td>Y</td><td>Y</td><td>Y</td></tr>
<tr><td>yingtest</td><td>Y</td><td>Y</td><td>Y</td></tr>
</tbody>
</table>
<p>Note the audio-relevant rows for FIN-DSP readers: <code>tkclap</code> (CLAP), <code>tkvst2</code> and its stub/nogui/macOS variants (VST2), <code>tkfreeverb</code>, <code>tkspeexdsp</code>, <code>tksampler</code>, <code>tksamplechain</code>, <code>tksampleedit</code>, the MIDI family, and <code>tkportaudio</code> run across the platforms shown.</p>
</div>
</section>
<section class="module" aria-label="Downloads">
<div class="module-title">4. Downloads</div>
<div class="module-body">
<p>All downloads live on the official site, <a href="http://tkscript.org/" target="_blank" rel="noopener">tkscript.org</a>, with the source also on <a href="https://github.com/bsp2/tks" target="_blank" rel="noopener">GitHub (bsp2/tks)</a> since September 20, 2025.</p>
<h3 style="font-size:16px; margin:14px 0 6px;">4.1 Precompiled binaries</h3>
<p>On macOS, the extracted files can optionally be copied to <code>/usr/local/</code>; install the core library dependencies with <code>brew install sdl3 libpng freetype portaudio</code>.</p>
<h3 style="font-size:16px; margin:14px 0 6px;">4.2 Source packages</h3>
<p>The current source packages are: tks-source; tks-build; yac and yingtest; tkanalogrytm; tkchipmunk (v7); tkclap; tkfreetype2; tkfileutils; tkmath, tkoldmath and tkgmp; tkminnie; tkopengl; tksdl (Windows, deprecated), tksdl12-compat (deprecated), tksdl2 (Windows, Linux, macOS) and tksdl3 (Linux, macOS); tksdl_net and tkbluetooth; tkmidi (Windows), tkmidi_alsa (Linux) and tkmidi_portmidi (macOS); tkmidipipe; tkportaudio and tkportaudio_alsa; tkradiastools; svg_loader and tktriangulate; tksampler, tksamplechain and tksampleedit; tksmdi; tksqlite; tkui; tkunit; tkvst2 (Windows), tkvst2 stub, tkvst2 nogui and tkvst2 macOS; and tkzip.</p>
<h3 style="font-size:16px; margin:14px 0 6px;">Building with the install helper</h3>
<pre style="overflow-x:auto;">wget http://tkscript.org/tks_install_helper.sh
chmod +x tks_install_helper.sh
./tks_install_helper.sh</pre>
<p>That downloads and builds the source packages. To install them:</p>
<pre style="overflow-x:auto;">sudo su
cd build
. ./setenv_linux.sh
m all_install</pre>
<p>Tested on macOS 13, 14, 15, 26 and 27, Debian GNU/Linux 13, and Windows 10 and 11.</p>
<h3 style="font-size:16px; margin:14px 0 6px;">Building manually</h3>
<ul>
<li>The first three packages — source, build and yac — are mandatory for a command-line <code>tks</code>; everything else is optional.</li>
<li>Edit the top-level makefile (<code>makefile.linux</code>, <code>makefile.macos</code> or <code>makefile.msvc</code>) to choose which extra plugins get built.</li>
<li>Edit and run the matching environment script — <code>setenv_linux.sh</code>, <code>setenv_macos_arm64.sh</code>, <code>setenv_macos_x86_64.sh</code> or <code>setenv_msvc.sh</code> — to set the target platform and include/library paths for cross compiling.</li>
<li>A shell function for make is recommended, for example <code>m(){ make -j20 -f makefile.msvc $* ; }</code>; the setenv scripts define one.</li>
</ul>
<h3 style="font-size:16px; margin:14px 0 6px;">Requirements</h3>
<ul>
<li><b>Windows:</b> MSYS2 plus the Microsoft Visual Studio compiler, such as the free Community Edition.</li>
<li><b>Linux:</b> GCC/G++, GNU make and GNU Bash. Recommended packages: <code>build-essential libsdl3-dev libsdl2-dev libsdl2-net-dev libpng-dev libfreetype-dev libgtk2.0-dev libzip-dev libgnutls28-dev libasound2-dev</code>; optional: <code>portaudio19-dev libportmidi-dev sox rubberband-cli</code>.</li>
<li><b>macOS:</b> Clang from the Xcode toolchain, make, zsh, and the Homebrew packages <code>sdl3 libpng freetype</code> (tested on arm64 and x86_64), optionally <code>portaudio portmidi</code> and <code>sdl12-compat sdl2_net meson libzip gnutls</code>.</li>
</ul>
<p>The plugin bindings use the <b>YaC</b> component object model interface and the <b>YInG</b> interface generator. Running <code>m yac</code> inside a plugin (or tks-source) directory rebuilds that module's bindings.</p>
<h3 style="font-size:16px; margin:14px 0 6px;">4.3 Other — emacs</h3>
<ul>
<li>The author's emacs configuration (<code>~/.emacs</code>)</li>
<li><code>iimage-mode</code> source for inline images in code, as <code>src_images.zip</code></li>
<li>A local emacs lisp extension archive, including <code>ob-tks.el</code> and <code>ob-tks-rs.el</code> for cellular (notebook) and literate programming in org-mode</li>
</ul>
</div>
</section>
<section class="module" aria-label="Examples and applications">
<div class="module-title">5. Examples · 6. Applications</div>
<div class="module-body">
<p><b>Examples:</b> the <code>tks-examples</code> package, downloadable from the official site.</p>
<p><b>Applications:</b></p>
<ul>
<li><b>Synergy MIDITracker</b> — music sequencer, 2009–2026</li>
<li><b>Eureka</b> — audio sampler and VST2 / STFX / CLAP plugin host, 2018–2026</li>
</ul>
</div>
</section>
<section class="module" aria-label="Tools">
<div class="module-title">7. Tools</div>
<div class="module-body">
<ul>
<li><b>dog</b> — API documentation generator, from 2009</li>
<li><b>md</b> — Markdown document generator, 2018–2024</li>
<li><b>org</b> — org-mode-like document processor, 2020</li>
<li><b>graph</b> — ASCII-to-SVG diagram and graph generator with OpenGL preview, 2024</li>
<li><b>minnie</b> — vector graphics API and size-optimized binary stream format, with SVG conversion, 2018–2026</li>
</ul>
<p>Each tool has its own documentation on the official site.</p>
</div>
</section>
<section class="module" aria-label="Libraries">
<div class="module-title">8. Libraries</div>
<div class="module-body">
<ul>
<li><b>debugtext</b> — OpenGL debug overlay, used by some older tksdl examples</li>
<li><b>libplot</b> — simple function plotter, windowed and PNG export; useful for org-mode notebooks</li>
<li><b>libplot-fs</b> — simple GLSL pixel-shader renderer, windowed and PNG export; useful for org-mode notebooks</li>
<li><b>librs</b> — Remote-Script library for executing scripts inside another process; used by the <code>ob-tks-rs.el</code> emacs extension and by the Synergy / Eureka sequencer and DAW</li>
<li><b>tkui</b> — user-interface toolkit on SDL/OpenGL with XML/SGML interface descriptions (<code>.xfm</code> XML forms). Core widgets include BezierEdit, Button, CheckBox, ColorBox, ColorButton, ComboBox, ComboField, Dial, FloatParam, GraphForm, HSVColorPicker, Label, LayerSwitch, PopupMenu, RadioButton, RepeatButton, ScrollPane, Scroller, Slider, Spacer, SplitPane, StatusBar, TabSwitch, TableView, TextEdit, TextField, TextView, TitledPanel, ViewPane, WindowDock, XMLForm and XYPad. Core dialogs: ChoiceDialog, InfoDialog, FloatParamDialog, KeyHelpDialog, StringDialog, TextEditDialog and TextInputDialog. Layouts: BorderLayout, FlowLayout and GridLayout.</li>
</ul>
</div>
</section>
<section class="module" aria-label="Games">
<div class="module-title">9. Games</div>
<div class="module-body">
<p>Older TkScript games, downloadable from the official site for amusement:</p>
<ul>
<li><b>retrovaders2</b> — Space Invaders-like game, 2001</li>
<li><b>loadmd2</b> — loader/viewer for Quake 2 models, 2002</li>
<li><b>equalize_it</b> — SID player with a collection of C64 tunes, 2003</li>
<li><b>gkraft</b> — 2D cave flyer, 2004</li>
<li><b>racer</b> — 3D racing game, 2008</li>
<li><b>jumpy</b> — 2D jump-and-run, 2010</li>
<li><b>tequila</b> — classic Amiga 500 demo effect ported to OpenGL, 2010</li>
</ul>
</div>
</section>
<section class="module" aria-label="Documentation">
<div class="module-title">10. Documentation</div>
<div class="module-body">
<ul>
<li><a href="http://tkscript.org/tks/ref.html" target="_blank" rel="noopener"><b>Language reference guide</b></a> — hands-on documentation for the language and its core API, with self-contained code examples</li>
<li><a href="http://tkscript.org/apidocs/prj_core.html" target="_blank" rel="noopener"><b>API reference</b></a> — the core project index: classes, functions, namespaces and every plugin project</li>
<li>Historical changelogs, 2002–2015, on the official site</li>
</ul>
<p>Two ideas from the reference guide are worth carrying into any DSP work: memory management is partly the script application's own responsibility because there is no garbage collector, and TkScript is a support language for compiler languages like C and C++, not a replacement — number-crunching, pixel-pushing inner loops belong in a native C++/YaC plugin, with the script gluing it together.</p>
<p>TkScript is an independent open-source project; FIN-DSP is not affiliated with it. This page covers the whole of <a href="http://tkscript.org/" target="_blank" rel="noopener">tkscript.org</a> — introduction, licence, platform matrix, downloads, examples, applications, tools, libraries, games and documentation — written in our own words, with downloads and docs at the official site.</p>
<p><a href="/dsp-coding/">← DSP &amp; Coding</a></p>
</div>
</section>
</div>
