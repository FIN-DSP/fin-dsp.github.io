---
image: "/assets/hero/hero-15-wave-distortion.jpg"
title: "Wave Distortion Synthesis"
date: 2026-12-15
---
<style>img{max-width:100%!important;height:auto!important;display:block}</style>
# Wave Distortion Synthesis

## Two sweeping wavetables that phase-distort one another — a FIN-DSP research and instrument-design paper

**Date:** December 15, 2026
**Status:** Public FIN-DSP research paper. Concept proposed by Resofactor, December 15, 2026; cite as FIN-DSP Research.
**Origin:** A synthesis method proposed by Resofactor on December 15, 2026.
**Companion paper:** *Tesseract Synthesis* (separate paper, same date).
The two methods share wavetable infrastructure and may ship in one
instrument, but each stands on its own; this paper specifies Wave
Distortion completely without requiring the other.

## Abstract

Phase distortion synthesis, as Casio built it in the CZ series and
developed as iPD in the VZ-1, warps the phase of a simple fixed
waveform and obtains a filter-like harmonic sweep from a single
oscillator at almost no computational cost. Its limitation is that
both halves of the equation are simple: the carrier is a sine or a
resonant wave, and the warp function is an analytic curve. Wave
Distortion Synthesis removes both limitations at once. The carrier
becomes a sweepable wavetable. The warp function becomes a second
sweepable wavetable. And the relationship becomes mutual: each table
phase-distorts the other, while each table's sweep position can also
be modulated by the other's instantaneous waveform. Phase distortion
is the X axis, horizontal; wavetable sweep is the Y axis, vertical;
cross-modulated respective to one another, the pair forms a four-axis
modulator before any envelope or LFO is connected. This paper defines
the mathematics, the four axes, feedback and sweep cross-modulation,
interpolation, anti-aliasing under phase warp, the parameter set, the
complete instrument around the oscillator, the user interface, preset
philosophy, research experiments, implementation and CPU budget, and
the test plan. The fundamental is anchored by construction: however
hard the tables warp one another, every pitched component remains a
harmonic of the played note, verified by measurement under the
pitch-consistency rule established by the FIN-DSP waveform pitch audit
of December 15, 2026 — every waveform in the same frequency domain.

---

## 1. Why this instrument

Most commercial synthesizer design is recombination: another subtractive
voice, another FM operator stack, another wavetable scanner with a
different filter bolted on. Wave Distortion is different in kind: an original
synthesis method, invented here, that does not exist in hardware.

The motivating observation is structural. A wavetable is already a
two-dimensional object: one axis is phase within a cycle, the other is
position through the table. Phase distortion uses only the first axis,
and uses it on a waveform too simple to have a second. A wavetable
scanner uses the second axis and leaves phase alone. Nobody puts the
two together in both directions at once: two wavetables, each reading
the other as its warp function, each sweeping while it warps. The
result is not a wavetable oscillator with an effect applied. It is a
coupled system whose timbre at any moment is a point in a
four-dimensional control space, and whose envelopes trace trajectories
through that space per note.

Three properties make the method worth building. First, **range**:
gentle warp depths give formant movement no filter quite imitates;
deep mutual warp approaches ring-modulation and FM territory while
staying harmonic and pitched. Second, **economy**: the inner loop is
four table reads and interpolation — cheaper than a good filter, let
alone an FM stack. Third, **identity**: a Wave Distortion patch is
recognisable by its motion. Static snapshots can resemble other
synthesis methods; the way the spectrum moves under a warp envelope
does not.

### 1.1 Design principles

Five principles govern everything below.

1. **The fundamental is sacred.** However wild the modulation, every
   pitched component is anchored to the played note. The December 15
   FIN-DSP pitch audit found waveforms up to an octave and more away from
   their nominal pitch; that class of error is designed out here by
   construction and verified by measurement.
2. **Motion is the sound.** Static settings should still be musical,
   but the instrument is designed around continuous, coupled motion:
   sweeping, warping and rotating.
3. **Bounded by construction.** Every modulation path has a defined
   maximum depth, every feedback path a defined stability margin, and
   every table a defined peak and RMS level. The instrument must not
   be able to produce NaNs, runaway gain or DC offset at any legal
   parameter combination.
4. **CPU discipline.** An original digital instrument has no excuse
   for pegging a modern CPU. The per-sample inner loop is table reads,
   interpolation and a small number of multiply-adds. Transcendental
   functions are evaluated at control rate or baked into tables.
5. **Character is selectable, not accidental.** The output stage
   offers the shared FIN-DSP DAC voicings (8/10/12/14/16-bit
   conversion character, not bit reduction alone). Clean is available;
   clean is not the only sound.

### 1.2 Notation

Throughout this report:

- $f_0$ is the fundamental frequency of the played note, in Hz.
- $F_s$ is the sample rate; $n$ is the sample index.
- $p \in [0,1)$ is oscillator phase in cycles. Phase advances by
  $f_0/F_s$ per sample, wrapped modulo 1.
- $\operatorname{frac}(x) = x - \lfloor x \rfloor$ wraps any real
  number into $[0,1)$.
- A wavetable is a function $W(u, x)$ where $x \in [0,1)$ is phase
  within one cycle (the **X axis, horizontal**) and $u \in [0,1]$ is
  position through the table (the **Y axis, vertical**). This matches
  the axis convention agreed on December 15: X is phase distortion,
  Y is wavetable sweep.
- $\tilde{W}$ denotes a waveform normalised to zero mean and bounded
  peak, used as a modulation source.
- Angles $\theta_{ij}$ are rotation angles in the $ij$ plane of a
  four-dimensional space with coordinates $(x, y, z, w)$.

---

## 2. The Wave Distortion oscillator

### 2.1 From phase distortion to wave distortion

Classical phase distortion reads a fixed waveform at a warped phase:

$$ y[n] = \sin\bigl(2\pi\,\varphi(p[n])\bigr) $$

where $\varphi$ is a monotonic warp whose shape is swept by an
envelope. Casio's resonant waves add a decaying sine burst inside the
cycle. The power of the method is that warping phase redistributes
harmonic energy in a way the ear hears as a filter sweep, at almost
zero computational cost.

Wave Distortion generalises both halves of that equation:

- The fixed sine carrier becomes a **wavetable** $W_B(u_B, x)$, so the
  carrier itself has a sweepable harmonic structure.
- The fixed warp function becomes **another wavetable**
  $W_A(u_A, x)$, so the warp shape is also sweepable, and is a real
  waveform with its own harmonic content rather than an analytic curve.
- The relationship is **mutual**: table A warps table B while table B
  warps table A. Neither is simply carrier or modulator.

### 2.2 The four axes

Each wavetable contributes two axes of motion:

| Axis | Meaning | Typical modulators |
|------|---------|--------------------|
| $X_A$ | Phase warp applied to table A by table B | Depth $d_{BA}$, envelope, velocity |
| $Y_A$ | Sweep position $u_A$ through table A | Envelope, LFO, key tracking |
| $X_B$ | Phase warp applied to table B by table A | Depth $d_{AB}$, envelope, velocity |
| $Y_B$ | Sweep position $u_B$ through table B | Envelope, LFO, key tracking |

This is the four-axis modulator identified in the original discussion:
phase distortion on X, wavetable synthesis on Y, cross-modulated
respective to one another. A patch is therefore not a static waveform
choice but a trajectory in a four-dimensional control space, and the
envelopes and LFOs define that trajectory per note.

<img alt="Figure 1 — the four axes" src="/assets/research/wave-fig1-four-axes.png" style="max-width:100%;height:auto;display:block">

*Figure 1. The four axes. Each table sweeps on Y (vertical) while the other table warps its phase on X (horizontal). Neither table is only carrier or only modulator.*

### 2.3 Core equations

Let $p$ be the shared fundamental phase. Both tables are read at the
same nominal pitch; detune, if wanted, is an explicit parameter applied
to one table's phase increment, never an accident of table content.

The warped phases are:

$$ \varphi_A = \operatorname{frac}\Bigl(p + d_{BA}\cdot \tilde{W}_B(u_B,\, p)\Bigr) $$
$$ \varphi_B = \operatorname{frac}\Bigl(p + d_{AB}\cdot \tilde{W}_A(u_A,\, p)\Bigr) $$

and the oscillator output is a crossfade or sum of the two warped
reads:

$$ y = g_A\, W_A(u_A, \varphi_A) + g_B\, W_B(u_B, \varphi_B) $$

with $g_A, g_B$ set by a balance control, optionally modulated.

Three details matter.

**The warp source is read at unwarped phase $p$.** This keeps the
system explicit — no algebraic loop — and means the warp waveform
completes exactly one cycle per fundamental period. The warp therefore
redistributes energy among harmonics of $f_0$ without introducing
inharmonic partials. Inharmonic behaviour is available deliberately,
through detune or through the feedback mode below, not by accident.

**Warp depth is measured in cycles.** $d = 0.25$ means the other
table can push this table's phase a quarter-cycle early or late.
Musically useful depths run from about 0.02 (a gentle formant shift)
to about 0.5 (extreme, metallic, approaching ring-modulation
territory). Depths beyond 0.5 mostly alias and fold; the parameter
range is capped there and the cap is part of the specification.

**The warp source is normalised.** $\tilde{W}$ has zero mean and peak
1, per frame, after DC removal. Without this, changing sweep position
would change warp depth as a side effect, and patches would not
translate between tables.

<img alt="Figure 2 — warp depth progression and spectra" src="/assets/research/wave-fig2-warp-progression.png" style="max-width:100%;height:auto;display:block">

*Figure 2. Warp depth progression, computed from the core equations. Top: table A read at the warped phase for depths d = 0, 0.05, 0.15 and 0.35 cycles (orange: the warp source). Bottom: harmonic spectra — warping redistributes harmonic energy, which the ear hears as a filter sweep.*

<img alt="Figure 3 — mutual warp signal flow" src="/assets/research/wave-fig3-signal-flow.png" style="max-width:100%;height:auto;display:block">

*Figure 3. Mutual warp signal flow. Warp sources are read at unwarped phase p, so the system is explicit and exactly periodic; the optional feedback mode of section 2.4 is the only path that breaks strict periodicity, and it is bounded by construction.*

### 2.4 Feedback mode

An optional feedback mode reads each warp source at its own warped
phase, using the previous sample's warped phase as the predictor:

$$ \varphi_A[n] = \operatorname{frac}\Bigl(p[n] + d_{BA}\cdot
\tilde{W}_B\bigl(u_B,\, \varphi_B[n-1]\bigr)\Bigr) $$

One sample of delay at audio rate is inaudible as delay but makes the
system a genuine coupled dynamical system: the two warps chase each
other, producing evolving, slightly chaotic timbres that never settle
into a perfectly periodic waveform. Because the warp is bounded by
$d \le 0.5$ cycles and the table read is bounded, the system cannot
diverge in amplitude; the worst case is a harsh but finite waveform.
Feedback depth is a separate control from warp depth, scaled 0 to 1,
and the default is off so that the basic instrument is exactly
periodic and predictable.

### 2.5 Sweep-position cross-modulation

The Y axes can also modulate each other. The sweep position of table A
can be offset by the instantaneous amplitude of table B, and vice
versa:

$$ u_A' = \operatorname{clamp}\bigl(u_A + c_{BA}\,\tilde{W}_B(u_B, p),\, 0,\, 1\bigr) $$

This is audio-rate wavetable-position modulation — the table position
vibrates within each cycle. Used gently ($|c| \le 0.1$) it thickens
the sound like a chorus made of harmonic structure rather than delay.
Used hard it produces formant-like resonances that track the note.
Because $u'$ is clamped and the table is band-limited per frame, this
path is bounded and stable. It is computed at audio rate but the
sweep envelopes themselves run at control rate; the audio-rate offset
is added per sample.

### 2.6 Interpolation

A wavetable read is a two-dimensional interpolation problem. The
specification is:

- **Phase (X): cubic Hermite interpolation** between four adjacent
  samples in the frame, using precomputed slopes. Linear interpolation
  dulls high harmonics and adds imaging; cubic is cheap (a handful of
  multiply-adds) and measurably cleaner.
- **Frame (Y): linear interpolation** between the two nearest frames.
  Frame-to-frame differences are small by construction (tables are
  authored or generated with smooth frame progression), so linear is
  sufficient and avoids overshoot.
- **Mip levels:** each frame exists at multiple band-limited mip
  levels, selected by $f_0$ and by warp slope (section 2.7). Adjacent
  mip levels are crossfaded over a few semitones to avoid audible
  steps.

Tables are stored as 2048-sample single cycles, 64 frames per table,
which matches common wavetable practice and keeps a table at
128k samples before mip levels — small enough to hold dozens of tables
in memory.

### 2.7 Anti-aliasing under phase warp

Phase warping steepens parts of the waveform. The local slope of the
warped phase is:

$$ \frac{d\varphi}{dp} = 1 + d\cdot \tilde{W}'(u, p) $$

where $\tilde{W}'$ is the derivative of the warp waveform. Where the
slope exceeds 1, harmonics are stretched upward in frequency and can
cross Nyquist. The defence is threefold:

1. **Mip selection accounts for warp.** The effective highest
   significant harmonic is scaled by $\max|d\varphi/dp|$, estimated
   per frame at table-build time and stored as metadata. The mip
   level is chosen for $f_0 \cdot \max|d\varphi/dp|$, not just $f_0$.
2. **Oversampling.** The oscillator section runs at 2× oversampling
   by default, 4× in a high-quality mode, with a half-band FIR
   decimation filter. Warp depths above 0.25 automatically suggest
   the higher rate in the UI.
3. **Depth-dependent softening.** At extreme depth and high pitch,
   warp depth is gently reduced by a key-tracking curve so that the
   top octave stays musical instead of folding into noise. This is a
   voicing decision, exposed as a parameter ("warp key follow"),
   defaulting to a mild curve.

The acceptance test is a swept sine-note measurement: alias products
must sit at least 60 dB below the fundamental across the keyboard at
maximum warp depth in 4× mode, and at least 48 dB in 2× mode.

<img alt="Figure 4 — anti-aliasing under phase warp" src="/assets/research/wave-fig5-antialiasing.png" style="max-width:100%;height:auto;display:block">

*Figure 4. Anti-aliasing under phase warp. Left: local phase slope grows with warp depth, so the table is read locally faster than f0. Right: harmonic energy pushed upward by deeper warp. Mip level therefore follows f0 multiplied by warp slope, not f0 alone.*

### 2.8 Wave Distortion parameter set

Per oscillator (two per voice in the full instrument, section 4):

- Table A select, Table B select
- Sweep position A, sweep position B (0–1, modulatable)
- Warp depth A→B, warp depth B→A (0–0.5 cycles, modulatable)
- Sweep cross-modulation A→B, B→A (−0.25 to +0.25)
- Feedback amount (0–1)
- Balance A/B, detune B (−100 to +100 cents, plus coarse octave)
- Warp key follow amount
- Oversampling mode (global, not per patch, to avoid zipper noise)

Modulation sources: two envelopes (assignable to sweep and warp
independently), two LFOs, velocity, key tracking, mod wheel,
aftertouch. The modulation matrix is a fixed, readable set of routings
with depth knobs — not a free-form matrix that hides the instrument's
logic. Every routing that exists is visible on the panel.

---

## 3. Sound design: trajectories, not snapshots

Because a patch is a trajectory in four-dimensional control space, the
useful way to think about programming Wave Distortion is by gesture.

**The filter-sweep gesture.** Hold both sweep positions still. Envelope
one warp depth from 0.3 down to 0.03 over the note. The ear hears a
resonant low-pass closing, but the harmonic that survives longest is
chosen by the warp table's shape, not by a cutoff frequency, so the
sweep can emphasise a formant that stays put while the note changes —
the behaviour that makes phase distortion sound vocal. Key-tracking
the warp depth keeps the formant absolute; not tracking it makes the
formant follow the keyboard. Both are one routing apart.

**The crossfade that is not a crossfade.** Sweep table A slowly while
table B warps it at fixed depth. The timbre morphs, but the warp means
the intermediate states are not blends of the endpoints: harmonics
appear and disappear non-monotonically as the warp source's own
spectrum changes with its sweep. This is the sound wavetable scanning
alone cannot make, and it is the default pad gesture of the instrument.

**Mutual escalation.** Envelope both warp depths upward together, with
feedback amount rising late in the note. The sound starts as a clean
pitched wave, acquires metallic sidebands that remain locked to the
harmonic series, and ends in a slightly chaotic, never-quite-periodic
texture. Because amplitude is bounded by construction, the escalation
can be pushed to the parameter limits without gain staging fear; the
worst case is harsh, never explosive.

**Audio-rate sweep thickening.** Sweep cross-modulation at gentle depth
vibrates each table's position within the cycle. The result thickens
like a chorus, but the detune is in harmonic structure rather than in
delay time, so there is no comb filtering and no pitch wobble. At
harder depth it produces tracking formants. This routing is the one
most likely to be underestimated on the panel, so it gets its own
knobs, not a matrix entry.

**Bass discipline.** For bass and lead roles, one warp direction is
switched off, sweep positions are parked, and warp depth is driven by
velocity and a short envelope. The instrument then behaves like a
phase-distortion monosynth with a very large waveform library — which
is to say, it earns its place in a track on conventional terms before
it shows off.

<img alt="Figure 5 — a patch as a four-axis trajectory" src="/assets/research/wave-fig4-trajectory.png" style="max-width:100%;height:auto;display:block">

*Figure 5. A patch is a trajectory, not a snapshot. Left: sweep positions u_A and u_B tracing a path over one note. Right: all four axes — two sweeps and two warp depths — as envelope gestures in time.*

## 4. The complete instrument

### 4.1 Voice architecture

One voice contains:

1. **Oscillator section:** two Wave Distortion oscillators, each a
   cross-warping table pair, detunable against one another. (The
   companion Tesseract oscillator can occupy one slot in a combined
   instrument; this paper does not depend on it.)
2. **Mixer:** oscillator levels, a noise source (white/pink, for
   breath and attack transients), and a sub-oscillator locked one
   octave below the fundamental for weight.
3. **Filter section:** the shared FIN-DSP filter library — ladder,
   diode, state-variable, comb, and the Tesseract filter of the
   companion paper — selectable per patch. DSP allows more than the
   one filter a hardware original was stuck with, the point Resofactor
   made about the classic analogue hardware; Wave Distortion is not stuck with any.
4. **Amplifier:** envelope-controlled, with velocity sensitivity and
   a soft saturation stage before the output.
5. **Modulation:** two multi-stage envelopes, two LFOs, velocity,
   aftertouch, mod wheel, pitch bend and key tracking, routed through
   a visible fixed matrix. Every routing that exists is on the panel.
6. **Effects:** chorus, delay and reverb from the shared FIN-DSP
   effects code, kept deliberately simple so the synthesis method,
   not the effects, is the sound.
7. **Output stage:** selectable DAC voicing (8/10/12/14/16-bit
   conversion character: noise floor, low-level quantisation
   behaviour, reconstruction filtering and analogue colouration — not
   bit reduction alone), plus clean bypass. Clean is available; clean
   is not the only sound.

Polyphony is 16 voices with voice stealing that fades stolen voices
over approximately 3 ms — the FIN-DSP pop-fix rule: no hard cuts
mid-waveform, ever. Unison stacks up to 4 voices with detune spread.
A mono/legato mode with portamento serves bass and lead work.

<img alt="Figure 6 — voice architecture" src="/assets/research/wave-fig6-voice-architecture.png" style="max-width:100%;height:auto;display:block">

*Figure 6. Voice architecture: two cross-warping Wave Distortion oscillators, noise and sub, selectable filter library, amplifier, effects and selectable DAC voicing. Sixteen voices; stolen voices fade over approximately 3 ms.*

### 4.2 Wavetables

The instrument ships with modelled tables generated in code and from
cleared sources under the FIN-DSP sample policy: CC0/public domain
only, because Resofactor does not want to cite anyone. User wavetable
import accepts WAV files (2048-sample frames, or auto-sliced), and
every imported table passes the audit pipeline before it can be used:

- DC removal per frame.
- Peak and RMS normalisation per frame, with the original levels
  reported to the user. Warp-source normalisation (section 2.3)
  depends on this being exact.
- Fundamental measurement per frame; frames whose fundamental is not
  the table root are flagged, and the table is either corrected by
  resampling or rejected with a clear message. Pitch consistency is
  verified, never assumed from a filename — the FIN-DSP December 15
  audit found waveforms up to an octave and more from nominal pitch,
  and that class of error is designed out here.
- Loop-point zero-crossing check and click repair (equal-power
  crossfade baked into the loop head), per the FIN-DSP waveform repair.
- Mip-level generation with per-frame harmonic metadata, including
  the warp-slope factor of section 2.7.
- Spline waveform display in the established FIN-DSP format: 12
  columns, filename label top-left in each cell, green spline trace
  on dark navy, thin blue grid — so loop points and frame structure
  are visible before a table is trusted.

Table pairs are a preset-level concept: a patch stores both tables,
both sweep positions and both warp depths, so the *pairing* — which
waveform warps which — is part of the sound design, and the library
ships curated pairings alongside individual tables.

### 4.3 User interface

The panel must make four-axis motion legible to a player with
astigmatism on a laptop screen in a cafe. That sentence is a design
constraint, not a joke: labels are large, contrast is high, and
nothing essential is conveyed by colour alone.

- **Two table displays**, one per table, showing the current frame
  waveform, the sweep position through the table, and — critically —
  the *warped* waveform actually being read, so the player sees what
  the warp is doing rather than guessing from a depth knob.
- **Four-axis readout:** warp depths and sweep positions as four
  large numeric readouts with fixed equal character slots, because
  Orbitron digits are proportional and uneven spacing reads as a
  fault. Fonts are embedded Orbitron (Regular/Bold/Black); system
  font fallback breaks metrics, as the FIN-DSP LCD work proved on
  December 15.
- **Warp controls grouped by direction:** A→B and B→A each get depth,
  sweep cross-modulation and envelope amount together, so the mutual
  structure of the method is visible in the layout.
- **Dropdowns** stay native readable size and are never rescaled with
  the editor. The editor rescales as one image, aspect-locked.
- **Sliders and graphics sync** exactly, live on drag, preset recall
  and host automation.
- **No panel lane is given to two knobs.** Space is filled by
  enlarging controls and displays, per standing rule.
- **Graphics are shown to Resofactor and verified before any push.**
  Every version is kept; nothing is overwritten.

### 4.4 Presets

The factory bank is original modelled presets, organised by gesture
(section 3) rather than by imitation of other instruments:

- **Formant Sweeps:** the filter-sweep gesture, vocal and brass-like.
- **Warp Studies:** from gentle formant shift to extreme metallic
  cross-warp.
- **Four-Axis:** patches where sweep and warp envelopes trace explicit
  four-dimensional trajectories.
- **Escalations:** mutual warp plus feedback, clean to chaotic.
- **Bass/Lead/Keys/Pluck:** conventional roles proving the instrument
  earns its place in a track, not only in a demo.

Every preset is auditioned, measured for fundamental accuracy, checked
for pops and clicks at note-on, note-off, voice steal and preset
change, and labelled honestly. No dead presets, no preset that sounds
nothing like its name. Zero pop tolerance is standing policy.

## 5. Research experiments

Three experiments are specified but deliberately kept out of v1, so
that v1 ships:

1. **Three-table ring.** Tables A, B and C warp one another in a
   cycle. Six axes, richer chaos, harder aliasing control. Needs its
   own measurement study before it is a feature.
2. **Audio-rate sweep modulation at full depth.** Section 2.5 at
   depths beyond the v1 cap is effectively a new modulation synthesis
   method; it needs oversampling and alias measurement of its own.
3. **Warp-source phase offset.** Reading the warp source at a phase
   offset from the carrier breaks the harmonic lock deliberately and
   continuously, from pitched to inharmonic. Musically promising,
   but it spends the method's chief virtue — anchored pitch — so it
   is an experiment, not a default.

Each experiment gets a branch, a measurement report and a listening
test before any of it touches the main instrument.

## 6. Implementation plan

### 6.1 Technology

JUCE, C++, VST3 for Windows and Linux, following the established
FIN-DSP project structure: CMake build, auto-copy of the `.vst3`
bundle to `C:\Program Files\Common Files\VST3\FIN-DSP\<product>\` on
Windows, close Renoise before rebuilding, pluginval strictness 5 as
the validation bar.
until Resofactor chooses a demo limit.

### 6.2 CPU budget

Per voice, per sample, the inner loop is approximately:

- Wave Distortion oscillator: 4 table reads (2 warp sources, 2 warped
  carriers), each cubic-in-phase and linear-in-frame: roughly 60
  multiply-adds; two oscillators per voice, roughly 120.
- Filter section: two TPT sections, roughly 40 multiply-adds.
- Envelopes, LFOs, rotation integration: control rate, amortised to
  near zero.

At 16 voices and 48 kHz with 2× oversampling on the oscillator
section, this is comfortably inside a few percent of one modern core.
The benchmark protocol matches FIN-DSP practice: idle, one note,
four notes, full polyphony, worst-case preset, reported as percent of
one core, with sound RMS verified identical before and after any
optimisation.

### 6.3 Build order

1. Wavetable engine: import, audit pipeline, mip generation,
   interpolation, spline display.
2. Wave Distortion oscillator with measurement tests (aliasing,
   pitch, warp-depth calibration).
3. Voice architecture, modulation matrix, effects, output stage.
4. Panel graphics — mockup, Resofactor verification, then build to
   the mockup exactly.

Graphics
are never pushed before verification. Engine work is never described
as finished until it has been heard on the Tecra in Renoise.

## 7. Test plan

- **Pitch audit:** every preset and every table frame measured at
  middle C; pitched content within 60 cents of nominal, most exact;
  outliers reported by name, as in the FIN-DSP pitch audit.
- **Alias measurement:** swept notes at maximum warp depth and maximum
  sweep cross-modulation; alias floor targets per section 2.7.
- **Stability sweep:** filter parameter-space sweep over cutoff,
  resonance and drive; feedback mode soak test at maximum depth for ten minutes of noise
  and musical input.
- **Pop/click audit:** note-on, note-off, voice steal, preset change,
  all-notes-off; zero discontinuities above the established threshold.
- **CPU benchmark:** per section 6.2, on Linux here and on the Tecra.
- **Preset audit:** every preset rendered, finite, non-silent,
  labelled honestly.
- **Graphics verification:** screenshots at full size and cropped,
  checked against Resofactor's layout orders before pushing.

## 8. Risks and open questions

1. **Product name.** "Wave Distortion" is a method name. The instrument needs a product name and a trademark check
   before any public use. Nothing about this project is public until
   Resofactor says so; unpublished work stays unpublished.
2. **Warp depth calibration.** The 0.5-cycle cap and the key-follow
   curve are starting points for listening tests, not truths.
3. **Table library.** How many tables ship, and from which cleared
   sources, follows the CC0-only policy and Resofactor's sourcing
   calls.

## 9. Summary

Wave Distortion Synthesis takes phase distortion's best idea — warp
the phase, hear a filter sweep — and removes its two limitations at
once. The carrier is a sweepable wavetable. The warp function is
another sweepable wavetable. Each phase-distorts the other, and each
can modulate the other's sweep position: phase on the X axis,
horizontal; sweep on the Y axis, vertical; cross-modulated respective
to one another in a four-axis modulator. The mathematics is bounded,
the pitch is anchored to the played note by construction and verified
by measurement, the CPU cost is a handful of table reads, and the
motion — the way the spectrum moves under mutual warp — is something
no existing instrument makes. That is the point of building what we
don't own, and, this time, what nobody owns yet.

---

*FIN-DSP Research paper, December 15, 2026. No part of
this paper is for public release, Dev Record, LinkedIn or site copy
without Resofactor's explicit order.*

---

## Appendix A: Parameter summary

### Wave Distortion oscillator (per oscillator, two per voice)

| Parameter | Range | Default | Modulatable |
|---|---|---|---|
| Table A / Table B | library | — | no |
| Sweep A / Sweep B | 0–1 | 0.25 / 0.75 | env, LFO, vel, key |
| Warp A→B / B→A | 0–0.5 cycles | 0.08 | env, LFO, vel |
| Sweep cross-mod | −0.25…+0.25 | 0 | env |
| Feedback | 0–1 | 0 | env, LFO |
| Balance | −1…+1 | 0 | LFO |
| Detune B | −100…+100 cents | 0 | no |
| Warp key follow | 0–1 | 0.3 | no |

## Appendix B: Glossary

- **Phase distortion:** reading a waveform at a warped phase so that
  harmonic energy redistributes as if filtered.
- **Wave Distortion:** the method of this paper — two wavetables
  phase-warping and sweep-modulating one another on four axes.
- **Warp depth:** how far, in cycles of phase, one table can push the
  other's read position early or late. Capped at 0.5 cycles.
- **Sweep cross-modulation:** audio-rate modulation of one table's
  sweep position by the other's instantaneous waveform.
- **Feedback mode:** reading each warp source at its own previous
  warped phase, making the pair a coupled dynamical system.
- **Mip level:** a band-limited copy of a wavetable frame, selected
  by pitch and warp slope to prevent aliasing.

<p><a href="/wave-distortion-synthesis/wave-distortion-synthesis-paper.pdf">Download the Wave Distortion Synthesis paper (PDF)</a></p>
