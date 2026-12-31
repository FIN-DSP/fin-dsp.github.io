---
image: "/assets/hero/hero-16-tesseract.jpg"
title: "Tesseract Synthesis"
date: 2026-12-15
draft: true
---
<style>img{max-width:100%!important;height:auto!important;display:block}</style>
# Tesseract Synthesis

## Oscillator, filter and modulator from the four-dimensional hypercube — a FIN-DSP research and instrument-design paper

**Date:** December 15, 2026
**Status:** Public FIN-DSP research paper. Concept proposed by Resofactor, December 15, 2026; cite as FIN-DSP Research.
**Origin:** A synthesis method proposed by Resofactor on December 15, 2026.
**Companion paper:** *Wave Distortion Synthesis* (separate paper, same
date). The two methods share wavetable infrastructure and may ship in
one instrument, but each stands on its own; this paper specifies
Tesseract Synthesis completely without requiring the other.

## Abstract

A tesseract — the four-dimensional hypercube — has 16 vertices, 32
edges, 24 square faces and 8 cubic cells, and it rotates in six
independent planes, not three. Tesseract Synthesis gives every element
of that geometry a signal-processing job. The **Tesseract oscillator**
is eight cell oscillators, one per cubic cell, controlled by sixteen
vertex nodes and connected by thirty-two edge crossfades and
twenty-four face modulation routes; their gains, stereo positions and
brightness are projections of one rotating structure, so energy moves
between sources without being created or destroyed. The **Tesseract
filter** keeps a four-dimensional state vector and rotates it between
low-pass, band-pass, high-pass and notch character, bounded and stable
by construction. The **Tesseract modulator** is the rotation itself:
six angular velocities whose non-commuting planes produce
quasi-periodic trajectories that evolve without ever exactly repeating.
One orientation state drives all three, so the instrument moves as a
single object — it sounds like one thing turning inside-out through
itself, because that is literally what the mathematics is doing. This
paper defines the geometry, the rotation mathematics, the oscillator,
filter and modulator designs, stability proofs-by-construction and
their acceptance tests, the complete instrument, the live tesseract
display, preset philosophy, research experiments, implementation and
CPU budget, and the test plan. Pitch is anchored throughout: rotation
changes gains, pan, brightness and filter character, never pitch, and
every pitched component is verified against the played note under the
pitch-consistency rule of the FIN-DSP waveform pitch audit of December 15, 2026.

---

## 1. Why this instrument

Most commercial synthesizer design is recombination: another subtractive
voice, another FM operator stack, another wavetable scanner with a
different filter bolted on. Tesseract Synthesis is different in kind: an original
synthesis method, invented here, that does not exist in hardware. The
question that started it was Resofactor's: if we have a tesseract
oscillator, how many oscillators is that per side? The answer this
paper gives — eight cell oscillators, sixteen vertex control nodes,
thirty-two edge crossfades, twenty-four face routes — is the design in
one line. Nothing in the geometry is decorative.

The motivating observation is that four-dimensional rotation has
exactly the properties synthesis keeps asking for and three dimensions
cannot supply. **Energy conservation:** rotation is orthogonal, so a
bank of gains derived from rotated coordinates redistributes power
among oscillators without changing the total — constant motion with no
pumping, swelling or dying away. **Uniform motion:** isoclinic double
rotation, two orthogonal planes turning at the same rate, moves every
point on a circle and leaves none fixed; the whole structure turns
inside-out through itself, the classic tesseract animation, and the
sound follows. **Non-repetition:** six planes that do not commute,
driven at incommensurate rates, trace trajectories that come
arbitrarily close to repeating but never exactly repeat — pads and
drones that evolve indefinitely without loops and without the obvious
period of a single LFO. And **coupling:** one orientation state can
drive oscillator gains, stereo position, filter character and
modulation outputs together, because they are all projections of the
same rotating object. Different mod sources and destinations can be
assigned to the inside and outside faces of the tesseract, to its
vertices, edges and cells — the assignment structure is the geometry
itself.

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

## 2. The Tesseract oscillator

### 2.1 The geometry

A tesseract is the four-dimensional analogue of a cube. Its elements:

- **16 vertices**, at $(\pm1, \pm1, \pm1, \pm1)$.
- **32 edges**, each joining vertices that differ in one coordinate.
- **24 square faces**, each spanning two coordinates.
- **8 cubic cells**, each fixing one coordinate at $\pm1$ — the
  four-dimensional equivalent of the six faces of a cube.

Resofactor's question — if we have a tesseract oscillator, how many
oscillators is that per side? — has a clean answer in this design:
**eight cell oscillators**, one per cubic cell, controlled by
**sixteen vertex nodes**, connected by **thirty-two edge crossfades**
and **twenty-four face modulation routes**. The cells are the sound
sources; the vertices are the control points; the edges and faces are
the coupling structure. Nothing in the geometry is decorative: every
element has a signal-processing job.

<img alt="Figure 1 — tesseract geometry" src="/assets/research/tess-fig1-geometry.png" style="max-width:100%;height:auto;display:block">

*Figure 1. The tesseract and its jobs: 16 vertices as control nodes, 32 edges as crossfades, 24 faces as modulation routes, and 8 cubic cells as the eight oscillators. Nothing in the geometry is decorative.*

### 2.2 Rotation in four dimensions

In three dimensions there are three rotation planes. In four
dimensions there are six: $xy$, $xz$, $xw$, $yz$, $yw$, $zw$. A
rotation in the $ij$ plane by angle $\theta$ mixes only coordinates
$i$ and $j$:

$$ \begin{pmatrix} x_i' \\ x_j' \end{pmatrix} =
\begin{pmatrix} \cos\theta & -\sin\theta \\
\sin\theta & \cos\theta \end{pmatrix}
\begin{pmatrix} x_i \\ x_j \end{pmatrix} $$

A general orientation is the product of the six plane rotations, in a
fixed documented order:

$$ R(\theta) = R_{zw} R_{yw} R_{yz} R_{xw} R_{xz} R_{xy} $$

$R$ is orthogonal: $R^{T}R = I$. Orthogonality is the key engineering
property. Rotating a vector preserves its length, so a bank of gains
derived from rotated coordinates can redistribute energy among
oscillators without changing total power. The instrument can be in
constant motion without pumping, swelling or dying away — unless the
player asks for that with an envelope.

Four-dimensional rotation also has a property with no three-dimensional
analogue: **isoclinic (double) rotation**, where two orthogonal planes
rotate at the same rate. Every point moves on a circle, no point is
left fixed, and the motion is perfectly uniform. Driven at audio-adjacent
or slow rates, isoclinic rotation is the tesseract's signature gesture:
the whole structure turns inside-out through itself — the classic
tesseract animation — and the sound follows.

<img alt="Figure 2 — isoclinic rotation sequence" src="/assets/research/tess-fig2-rotation-sequence.png" style="max-width:100%;height:auto;display:block">

*Figure 2. Isoclinic rotation: equal rotation in the xw and yz planes. Every point moves, no point is left fixed, and the inner cube becomes the outer cube — the structure turns inside-out through itself, and the sound follows.*

### 2.3 From geometry to sound

Each of the eight cells $c$ carries a wavetable oscillator reading
table $T_c$ at the shared fundamental phase $p$, with its own sweep
position and a small, deliberate detune offset $\delta_c$ in cents.
What rotation controls is how much of each cell is heard, where it
sits in the stereo field, and how it is filtered.

Let $v_c \in \mathbb{R}^4$ be the centre of cell $c$ (for example,
$(1,0,0,0)$ for the cell fixing $x=+1$). Under orientation $R$, the
cell centre moves to $R v_c$. The cell's gain is derived from its
rotated $w$ coordinate — its "depth" in the fourth dimension — through
a smooth window:

$$ g_c = \left(\frac{1 + (R v_c)_w}{2}\right)^{\gamma} $$

with $\gamma$ a focus parameter. At $\gamma = 0$ all cells sound
equally; at high $\gamma$ only the cell facing the listener in $w$
dominates, and rotation becomes a continuous crossfade through eight
timbres that passes through every blend on the way. Gains are then
normalised so that $\sum_c g_c^2 = 1$, preserving power exactly.

Stereo position comes from the rotated $x$ coordinate, and a per-cell
brightness offset (a one-pole low-pass coefficient, or a wavetable mip
bias) from the rotated $y$ coordinate. The $z$ coordinate is reserved
for the filter section (section 3), so oscillator and filter motion
are driven by the same rotating structure and stay musically coupled.

The sixteen vertices act as modulation nodes. Each vertex $k$ has a
user-set value $a_k$ (drawn on the panel as a 4×4 grid, the
two-dimensional projection of the hypercube). The value at any point
in the tesseract is the multilinear interpolation of the vertex
values. As the structure rotates, each cell centre samples this field,
so the player literally paints a timbral landscape inside the
hypercube and rotation flies the eight oscillators through it. Vertex
values can control sweep position, warp depth (if the cell oscillator
is a Wave Distortion pair), detune or level.

<img alt="Figure 3 — eight cell gains, power preserved" src="/assets/research/tess-fig3-cell-gains.png" style="max-width:100%;height:auto;display:block">

*Figure 3. Eight cell gains derived from the rotated w coordinate of each cell centre (focus gamma = 2), normalised so the sum of squared gains is exactly 1. Rotation redistributes energy among the cells without pumping, swelling or dying away.*

<img alt="Figure 4 — vertex painter" src="/assets/research/tess-fig4-vertex-painter.png" style="max-width:100%;height:auto;display:block">

*Figure 4. The vertex painter: sixteen vertex values as a 4x4 grid (left) and the same values on the rotating structure (right). Multilinear interpolation turns the painted values into a timbral landscape that rotation flies the eight oscillators through.*

### 2.4 The 4D wavetable option

A more radical variant treats the tesseract as a four-dimensional
wavetable: $W(x, y, z, w)$, where $x$ is phase and $(y, z, w)$ are
three sweep axes. A dense 4D table is impractical (even 64 points per
sweep axis with 2048-sample cycles is over half a billion samples), so
the table is stored in **low-rank tensor form**:

$$ W(x, y, z, w) \approx \sum_{r=1}^{R} A_r(x)\, B_r(y)\, C_r(z)\, D_r(w) $$

with rank $R$ between 8 and 32. Each term is a waveform $A_r$ scaled
by three one-dimensional sweep curves. Reading the table is $R$
waveform reads and $3R$ curve reads — cheap — and the approximation
error is controlled at table-build time by singular-value truncation,
with the residual measured and reported per table. Rotation then moves
the read point $(y, z, w)$ on a sphere through the table, which is a
genuinely four-dimensional scan: no combination of three independent
sweep knobs traces the same path.

This variant is specified as a research option, not a v1 commitment.
The eight-cell oscillator of section 2.3 is the v1 design because it
is understandable, preset-friendly and cheap. The low-rank table is
the upgrade path if the cell version proves the concept.

### 2.5 Pitch behaviour

All eight cell oscillators share the fundamental phase increment.
Detune offsets are explicit per-cell parameters in cents, defaulting
to a gentle symmetric spread (for example $\pm3$, $\pm6$ cents) that
can be set to zero for a phase-locked, single-oscillator sound.
Rotation changes gains, pan and brightness; it never changes pitch.
The played note is therefore always in tune regardless of orientation,
rotation rate or vertex painting — the pitch-consistency rule holds by
construction. A pitch audit identical to the FIN-DSP December 15 audit
(measure the fundamental of every preset at middle C, report cents
deviation) is part of the test plan.

### 2.6 Tesseract oscillator parameter set

- Cell tables $T_1 \dots T_8$ (or one table with per-cell sweep offsets)
- Rotation rates for the six planes (bipolar, −2 to +2 Hz for
  performance motion; audio-rate rotation is a separate experiment,
  section 5)
- Isoclinic lock switch (couples plane pairs at equal rates)
- Focus $\gamma$ (0–4)
- Vertex values $a_1 \dots a_{16}$ and their destination select
- Per-cell detune spread (global amount scaling the symmetric pattern)
- Stereo width derived from rotation (0–1)
- Orientation reset on note-on (on/off) and randomise-orientation amount

Orientation is integrated at control rate (every 32 samples) with
per-sample gain interpolation, so rotation is smooth without paying
for trigonometry per sample. The six sine/cosine pairs are computed
once per control block; the 4×4 matrix multiply is sixteen
multiply-adds per cell per block. This is negligible CPU.

---

## 3. The Tesseract filter and modulator

### 3.1 A filter whose state rotates

A conventional state-variable filter keeps two state variables and
offers low-pass, band-pass and high-pass outputs. The Tesseract filter
keeps **four** state variables, $s \in \mathbb{R}^4$, arranged as two
coupled state-variable sections, and inserts a four-dimensional
rotation into the state feedback path:

$$ s[n+1] = A(f_c, Q)\; R(\theta)\; s[n] + b\, x[n] $$
$$ y[n] = c^{T} s[n] $$

where $A$ is the (stable) state-transition matrix of the underlying
filter sections at cutoff $f_c$ and resonance $Q$, $R(\theta)$ is the
tesseract rotation, $b$ injects the input and $c$ selects the output
mix.

Because $R$ is orthogonal, it neither adds nor removes energy; it
redistributes the state among the four internal axes. Musically, that
means the filter's character rotates continuously between low-pass,
band-pass, high-pass, notch and phase-shifted variants, and the
resonant peak can be made to orbit rather than sit still. At zero
rotation the filter is a clean, conventional four-pole design with
selectable output mix. As rotation increases, the response develops
moving notches and asymmetric phase behaviour that no static filter
topology produces — a phaser-like motion generated inside the filter
state rather than by cascading all-pass sections.

### 3.2 Stability

Stability is the make-or-break property. The design rules are:

- The underlying sections are implemented as **topology-preserving
  transform (TPT/ZDF) state-variable filters**, which are stable for
  all cutoff and resonance settings in the legal parameter range and
  behave correctly under audio-rate cutoff modulation.
- Rotation is applied as a **bounded mixing** of state variables with
  a depth parameter $\rho \in [0, 1]$:
  $R_\rho = (1-\rho) I + \rho R$, re-normalised so its spectral norm
  never exceeds 1. At $\rho = 1$ the full rotation applies; the
  spectral-norm cap guarantees the rotation path cannot push poles
  outside the unit circle on its own.
- Resonance is capped below self-oscillation by default, with an
  explicit self-oscillation mode that adds a soft limiter in the
  feedback path (tanh with documented drive) so oscillation is
  bounded and pitched.
- A DC blocker and a one-pole subsonic guard sit at the filter
  output. Any preset, at any legal settings, must pass a ten-second
  full-scale noise test with bounded, finite output.

The acceptance test is a parameter-space sweep: cutoff, resonance,
rotation depth and rotation rate are swept over their full ranges in
combination while the filter processes noise and impulses; output must
remain finite and below a defined peak ceiling at every point.

<img alt="Figure 5 — tesseract filter rotation" src="/assets/research/tess-fig5-filter-rotation.png" style="max-width:100%;height:auto;display:block">

*Figure 5. The Tesseract filter. Left: schematic magnitude responses as the rotation angle changes — the resonant peak and notch orbit instead of sitting still. Right: four state variables with an orthogonal, depth-capped rotation in the feedback path, so character rotates without the rotation path adding energy.*

### 3.3 Filter parameter set

- Cutoff (20 Hz–18 kHz, exponential, key-trackable)
- Resonance (0 to self-oscillation)
- Output mix: low-pass / band-pass / high-pass / notch blend
  (two knobs: mode position and mode spread)
- Rotation depth $\rho$ (0–1)
- Rotation rates: shared with the oscillator modulator or independent
  (link switch)
- Drive (input saturation, tanh, 0–24 dB)
- Filter type alternative: the shared FIN-DSP filter library
  (ladder, diode, state-variable, comb) remains selectable, because
  DSP allows more than the one filter a hardware original was stuck
  with — the point Resofactor made about the classic analogue hardware applies here
  too. The Tesseract filter is the signature default, not a prison.

### 3.4 The six-plane modulator

The modulator is the rotation itself. Six angular velocities
$\omega_{xy}, \omega_{xz}, \omega_{xw}, \omega_{yz}, \omega_{yw},
\omega_{zw}$ integrate to six angles. Because the planes do not
commute — rotating in $xy$ then $xw$ differs from $xw$ then $xy$ —
the resulting trajectory is rich even at constant rates, and with
incommensurate rates it is quasi-periodic: it comes arbitrarily close
to repeating but never exactly repeats. Pads and drones therefore
evolve indefinitely without loops, and without the obvious period of
a single LFO.

Modulation outputs are taken from the rotated coordinates of chosen
probe points. A probe at $(1,0,0,0)$ yields four signals
$(x(t), y(t), z(t), w(t))$, each in $[-1, 1]$, mutually phase-related
in ways no bank of independent LFOs reproduces. These four signals,
plus the eight cell gains, are available as modulation sources for
sweep position, warp depth, cutoff, resonance, pan and amplitude.

Rates run from 0.001 Hz (one revolution per thousand seconds, for
ambient evolution) to 20 Hz (vibrato/tremolo territory), with tempo
sync divisions. Envelope control of rotation rate — spin up on attack,
settle during sustain — is a first-class routing, because a tesseract
that accelerates into the note and then slowly turns is an immediately
musical gesture.

### 3.5 One structure, three jobs

The oscillator, filter and modulator share one orientation state by
default. When the tesseract turns, cell gains, stereo positions,
filter character and modulation outputs all move together, because
they are all projections of the same rotating object. This coupling
is the instrument's identity: it sounds like one thing moving, not
like eight oscillators, a filter and four LFOs coincidentally
modulating at similar rates. A link switch can decouple filter
rotation from oscillator rotation for players who want independent
motion, at the cost of that unity.

---

<img alt="Figure 6 — six-plane modulator and shared orientation" src="/assets/research/tess-fig6-modulator.png" style="max-width:100%;height:auto;display:block">

*Figure 6. The six-plane modulator. Top: a probe point's four coordinates under six incommensurate plane rates — quasi-periodic motion that comes arbitrarily close to repeating but never exactly repeats. Bottom: one shared orientation state drives oscillator, filter and modulator together.*

## 4. The complete instrument

### 4.1 Voice architecture

One voice contains:

1. **Oscillator section:** one Tesseract oscillator (eight cells),
   optionally paired with a conventional or Wave Distortion oscillator
   from the companion paper in a combined instrument. This paper does
   not depend on that pairing.
2. **Mixer:** cell levels are set by rotation, not by hand; the mixer
   adds a noise source (white/pink, for breath and attack transients)
   and a sub-oscillator locked one octave below the fundamental.
3. **Filter section:** Tesseract filter by default, shared FIN-DSP
   filter library alternatives (ladder, diode, state-variable, comb)
   selectable per patch — DSP allows more than the one filter a
   hardware original was stuck with.
4. **Amplifier:** envelope-controlled, with velocity sensitivity and
   a soft saturation stage before the output.
5. **Modulation:** the six-plane rotational modulator, two multi-stage
   envelopes (including envelope control of rotation rate — spin up on
   attack, settle during sustain), two conventional LFOs for players
   who want a plain vibrato without geometry, velocity, aftertouch,
   mod wheel, pitch bend and key tracking, through a visible fixed
   matrix. Probe-point outputs and cell gains are modulation sources.
6. **Effects:** chorus, delay and reverb from the shared FIN-DSP
   effects code, kept deliberately simple so the synthesis method,
   not the effects, is the sound.
7. **Output stage:** selectable DAC voicing (8/10/12/14/16-bit
   conversion character: noise floor, low-level quantisation
   behaviour, reconstruction filtering and analogue colouration — not
   bit reduction alone), plus clean bypass.

Polyphony is 16 voices with voice stealing that fades stolen voices
over approximately 3 ms — the FIN-DSP pop-fix rule: no hard cuts
mid-waveform, ever. Unison stacks up to 4 voices, each with its own
orientation offset, with detune spread. A mono/legato mode with
portamento serves bass and lead work; orientation reset on note-on is
a per-patch choice, because a bass that starts from the same
orientation every note and a pad that never resets are both musical.

### 4.2 Wavetables and cell assignment

Cell oscillators read wavetables under the FIN-DSP sample policy:
CC0/public domain only, because Resofactor does not want to cite
anyone, plus modelled tables generated in code. User import passes the
audit pipeline before use: DC removal per frame; peak and RMS
normalisation per frame with original levels reported; fundamental
measurement per frame, with frames off the table root corrected by
resampling or rejected with a clear message — pitch consistency
verified, never assumed from a filename; loop-point zero-crossing
check and click repair; mip-level generation with per-frame harmonic
metadata; spline waveform display in the established FIN-DSP format
(12 columns, filename label top-left in each cell, green spline trace
on dark navy, thin blue grid).

Cell assignment is a preset-level design decision with three useful
patterns. **One table, eight offsets:** the same table in every cell
with per-cell sweep offsets, so rotation scans one timbral family.
**Eight tables, one family:** related tables (for example eight
formant variants) so rotation crossfades through a designed sequence.
**Opposed pairs:** cells opposite in $w$ carry contrasting tables, so
isoclinic rotation alternates between two sound worlds through every
blend between them. The vertex field (section 2.3) then paints
variation across whichever pattern is loaded.

### 4.3 User interface

The panel must make four-dimensional motion legible to a player with
astigmatism on a laptop screen in a cafe. That sentence is a design
constraint, not a joke: labels are large, contrast is high, and
nothing essential is conveyed by colour alone. JUCE's vector graphics
are more than sufficient to display a rotating tesseract live: the
wireframe is sixteen vertices and thirty-two edges under a 4D → 3D →
2D perspective projection, drawn at display rate, not per audio
sample.

- **Tesseract display:** the live wireframe projection, eight cells
  shaded by current gain, inside and outside faces distinguishable.
  This is the instrument's centrepiece and identity. It can be frozen
  or hidden for CPU saving; freezing the display never freezes the
  sound.
- **Vertex painter:** the 16 vertex values as a 4×4 grid, labelled by
  coordinates, click-and-drag to paint the timbral landscape the
  oscillators fly through.
- **Rotation controls:** six rate knobs grouped as three plane pairs,
  with isoclinic lock switches. Rates display in Hz and in
  seconds-per-revolution, because both are musically meaningful.
- **Mod assignment by geometry:** sources and destinations assignable
  per face, edge, vertex and cell — inside faces and outside faces
  separately — presented as the geometry, not as a text matrix.
- **Fonts:** Orbitron embedded (Regular/Bold/Black); system-font
  fallback breaks metrics, as the FIN-DSP LCD work proved on December 15.
  All numeric readouts use fixed equal character slots because
  Orbitron digits are proportional.
- **Dropdowns** stay native readable size, never rescaled with the
  editor. The editor rescales as one image, aspect-locked.
- **Sliders and graphics sync** exactly, live on drag, preset recall
  and host automation.
- **No panel lane is given to two knobs.** Space is filled by
  enlarging controls and displays, per standing rule.
- **Graphics are shown to Resofactor and verified before any push.**
  Every version is kept; nothing is overwritten.

### 4.4 Presets

The factory bank is original modelled presets, organised by behaviour:

- **Slow Rotation:** pads and drones turning at hundredths of a hertz.
- **Inside-Out:** isoclinic rotation at musical rates; the signature
  gesture.
- **Vertex Fields:** patches built around painted vertex landscapes.
- **Filter Orbit:** static cells, rotating filter character.
- **Quasi-Periodic:** incommensurate plane rates; evolution without
  loops, for ambient work.
- **Bass/Lead/Keys/Pluck:** conventional roles, orientation reset on,
  proving the instrument earns its place in a track.

Every preset is auditioned, measured for fundamental accuracy, checked
for pops and clicks at note-on, note-off, voice steal and preset
change, and labelled honestly. No dead presets. Zero pop tolerance is
standing policy.

## 5. Research experiments

Three experiments are specified but deliberately kept out of v1, so
that v1 ships:

1. **Audio-rate rotation.** Rotation rates in the audio range turn
   cell-gain modulation into a form of amplitude modulation with
   sidebands at $f_0 \pm k f_{rot}$. This could be a new timbral
   family or an aliasing disaster; it needs its own oversampling and
   measurement study.
2. **Low-rank 4D wavetable** (section 2.4). Needs table-authoring
   tools and listening tests against the eight-cell design.
3. **Coupled tesseracts.** Two tesseracts whose orientations influence
   each other (a rotation in one torques the other). This is the
   four-dimensional analogue of oscillator sync and cross-modulation,
   and the mathematics — coupled orthogonal flows on SO(4) — is
   well-defined, but the musical value is unproven.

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

- Tesseract oscillator: 8 cell reads with interpolated gains:
  roughly 80 multiply-adds.
- Tesseract filter: two TPT sections plus a 4×4 state mix:
  roughly 40 multiply-adds.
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
2. Rotational modulator and orientation state, with the live
   wireframe display prototype.
3. Tesseract oscillator (eight cells, vertex field) with pitch and
   power-preservation measurement tests.
4. Tesseract filter with stability sweep tests.
5. Voice architecture, modulation matrix, effects, output stage.
6. Panel graphics — mockup, Resofactor verification, then build to
   the mockup exactly.

Graphics
are never pushed before verification. Engine work is never described
as finished until it has been heard on the Tecra in Renoise.

## 7. Test plan

- **Pitch audit:** every preset and every table frame measured at
  middle C; pitched content within 60 cents of nominal, most exact;
  outliers reported by name, as in the FIN-DSP pitch audit.
- **Alias measurement:** swept notes at maximum rotation rate and
  focus; alias products at least 60 dB below the fundamental.
- **Stability sweep:** filter parameter-space sweep per section 3.2;
  rotation soak test at maximum depth and rate for ten minutes of noise
  and musical input.
- **Pop/click audit:** note-on, note-off, voice steal, preset change,
  all-notes-off; zero discontinuities above the established threshold.
- **CPU benchmark:** per section 6.2, on Linux here and on the Tecra.
- **Preset audit:** every preset rendered, finite, non-silent,
  labelled honestly.
- **Graphics verification:** screenshots at full size and cropped,
  checked against Resofactor's layout orders before pushing.

## 8. Risks and open questions

1. **Product name.** "Tesseract" is a method name. The instrument needs a product name and a trademark check
   before any public use. Nothing about this project is public until
   Resofactor says so; unpublished work stays unpublished.
2. **Is eight cells enough?** Sixteen vertex oscillators would be
   richer and still cheap. The cell design is v1; the vertex design
   is the documented alternative if eight feels coarse.
3. **Filter rotation depth.** Full rotation may be more useful as a
   special effect than a default. Default $\rho$ is a voicing
   decision for the ear, not the spreadsheet.
4. **Table library.** How many tables ship, and from which cleared
   sources, follows the CC0-only policy and Resofactor's sourcing
   calls.

## 9. Summary

Tesseract Synthesis takes the four-dimensional hypercube — 16
vertices, 32 edges, 24 faces, 8 cubic cells, six rotation planes —
and gives every element a job. Eight cell oscillators, one per side,
whose gains, pan and brightness are projections of one rotating
structure, with sixteen vertex nodes painting the landscape they fly
through. A filter whose four-dimensional state rotates between
low-pass, band-pass, high-pass and notch character, stable by
construction. A six-plane modulator whose quasi-periodic trajectories
evolve without looping. One orientation state drives all three, so the
instrument moves as a single object turning inside-out through itself.
The mathematics is bounded, the pitch is anchored and verified, the
CPU cost is modest, and the sound — if the prototypes confirm the
theory — is something no existing instrument makes. It is
mathematically possible; that is the point of building it.

---

*FIN-DSP Research paper, December 15, 2026. No part of
this paper is for public release, Dev Record, LinkedIn or site copy
without Resofactor's explicit order.*

---

## Appendix A: Parameter summary

### Tesseract oscillator and modulator

| Parameter | Range | Default | Modulatable |
|---|---|---|---|
| Cell tables ×8 | library | — | no |
| Plane rates ×6 | −2…+2 Hz | 0.03–0.11 Hz | env, wheel |
| Isoclinic lock | on/off ×3 pairs | off | no |
| Focus γ | 0–4 | 1.5 | env, LFO |
| Vertex values ×16 | −1…+1 | 0 | no |
| Vertex destination | sweep/warp/detune/level | sweep | no |
| Detune spread | 0–25 cents | 6 | env |
| Stereo width | 0–1 | 0.7 | LFO |
| Orientation reset | on/off | on | no |

### Tesseract filter

| Parameter | Range | Default | Modulatable |
|---|---|---|---|
| Cutoff | 20 Hz–18 kHz | 4 kHz | env, LFO, key, probe |
| Resonance | 0–self-osc | 0.3 | env, probe |
| Mode position | LP–BP–HP–notch | LP | probe, LFO |
| Mode spread | 0–1 | 0.2 | env |
| Rotation depth ρ | 0–1 | 0.35 | env, wheel |
| Rotation link | linked/independent | linked | no |
| Drive | 0–24 dB | 0 | vel |

## Appendix B: Glossary

- **Tesseract:** the four-dimensional hypercube; 16 vertices, 32
  edges, 24 square faces, 8 cubic cells.
- **Cell oscillator:** one of the eight sound sources, one per cubic
  cell — the answer to "how many oscillators per side."
- **Vertex node:** one of sixteen control points whose values define a
  multilinear field inside the hypercube.
- **Isoclinic rotation:** double rotation in two orthogonal planes at
  equal rates; every point moves, none is fixed.
- **Probe point:** a fixed point in the tesseract whose rotated
  coordinates are used as modulation signals.
- **Focus ($\gamma$):** how strongly cell gain concentrates on the
  cell facing the listener in the fourth dimension.
- **Rotation depth ($\rho$):** how fully the filter state is rotated,
  spectral-norm capped so stability is guaranteed.
- **Mip level:** a band-limited copy of a wavetable frame, selected
  by pitch to prevent aliasing.
- **TPT/ZDF filter:** topology-preserving transform filter, stable
  under audio-rate modulation, used for the Tesseract filter core.

<p><a href="/tesseract-synthesis/tesseract-synthesis-paper.pdf">Download the Tesseract Synthesis paper (PDF)</a></p>
