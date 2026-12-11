# projectM (vendored) — MOD Radio alternate visuals

projectM is the open-source MilkDrop visualizer, compiled to WebAssembly.
It is the ALTERNATE visualizer engine; butterchurn stays the default.

- `koel_projectm.js` + `koel_projectm.wasm` — `@koel-project/projectm-wasm`
  1.0.0 (npm), bundling projectM v4.1.8 with Koel's small C wrapper
  (`koel/projectm-wasm`, src/koel_projectm.cpp). Single-threaded build:
  the wasm uses NON-shared memory, so it runs on GitHub Pages with no
  COOP/COEP headers. LGPL-2.1 (see LICENSE).
- The wrapper API: `koel_projectm_init(canvas_selector, w, h)` creates a
  WebGL2 context on the canvas and a projectM instance; `load_preset`
  takes the `.milk` preset TEXT (not a path); `add_pcm` takes mono float
  samples; `render` draws a frame; `resize` / `destroy` manage lifecycle.
  The glue is a MODULARIZE factory: `KoelProjectM({locateFile})` returns
  a promise resolving to the Emscripten Module.

Why Koel, not the ford442/Project-M fork: the fork's published builds
(projectm.1ink.us `pm/builds.json`, v040 stable) are ALL pthread
(`-thread`) builds — the wasm uses shared memory
(`new WebAssembly.Memory({shared:true})`) and the fork's own site serves
COOP: same-origin + COEP: require-corp. GitHub Pages sends neither
header, so a threaded build cannot instantiate there. Koel's build has
no SharedArrayBuffer/Atomics at all (verified: memory section flag 0x01,
not shared), so it runs anywhere. The fork's richer API (dual-FBO
transitions, preset switch policies, perf HUD) is not available in the
Koel wrapper; if a threaded build is ever wanted, the site would have to
move off GitHub Pages to a host that sends COOP/COEP.

Presets: the `.milk` files live in FIN-DSP/fin-dsp-presets-milk (895
projectM Cream of the Crop presets from zz-plant/stims), fetched on
demand from raw.githubusercontent.com — NOT in this repo. The player
passes the preset text straight to `load_preset`; nothing is written
into the wasm VFS.
