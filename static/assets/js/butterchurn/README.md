# Butterchurn (vendored) — MOD Radio visuals

MilkDrop-style visualization for the FIN-DSP Mod Player, served from this
site. No CDN.

- `butterchurn.min.js` — butterchurn 2.6.7 (MIT), Jordan Berg.
  WebGL implementation of MilkDrop. UMD build, exposes `window.butterchurn`.
- `presets.js` — 14 presets picked from butterchurn-presets 2.4.7 (MIT),
  converted MilkDrop corpus. Exposes `window.BUTTERCHURN_PRESETS`.

Why butterchurn, not projectM: projectM ships no official prebuilt web
bundle — only source plus an Emscripten build guide. The only published
wasm build is Koel's app-specific wrapper (`@koel-project/projectm-wasm`)
with an undocumented API surface, needing PCM feeding and a separate preset
corpus. Butterchurn takes a Web Audio AnalyserNode directly and vendors as
plain JS files, the same pattern as the other engines on this page.

UMD note: the `butterchurn.min.js` UMD global is `{ default: Butterchurn }`
— `createVisualizer` is a static on the default export. In the browser use
`butterchurn.default.createVisualizer(...)` (mod-player.js resolves this
via its `vizLib()` helper); the bare `butterchurn.createVisualizer(...)`
form only works when the default export is imported directly.
