---
image: "/assets/hero/hero-17-xray.jpg"
title: "X-Ray Synthesis"
date: 2026-12-22
---
<style>img{max-width:100%!important;height:auto!important;display:block}</style>
<h2>A FIN-DSP research paper: geometric warping of the synthesis engine</h2>
<p><strong>Date:</strong> December 22, 2026 <strong>Status:</strong> Public FIN-DSP research paper. Concept proposed by Resofactor, December 22, 2026; cite as FIN-DSP Research.</p>
<p><strong>Scope:</strong> The synthesis method only. X-Ray Synthesis is defined here as a method that applies to every part of a synthesis engine — oscillator, filter, low-frequency oscillator, arpeggiator and reverb — and to other units built on the same engine architecture.</p>
<p>It is not tied to one panel, one product name, or one hardware layout.</p>
<h2>Abstract</h2>
<p>Most synthesis methods describe how a sound is generated. Subtractive synthesis filters a harmonically rich source.</p>
<p>Frequency modulation creates sidebands by varying one oscillator with another. Wavetable synthesis scans a stored table of single-cycle waveforms.</p>
<p>Phase distortion warps the phase of a waveform so its harmonic content sweeps as if filtered. Each method owns one stage of the instrument and leaves the rest of the engine behaving classically.</p>
<p>X-Ray Synthesis is different in kind. It does not add a new oscillator type and it does not replace the filter.</p>
<p>It defines three geometric operations — Thickness, Tilt and Absorption — and applies those same three operations to every stage of the engine. The wavetable is treated as a body with internal structure.</p>
<p>The scan through that body is treated as a cross-section, the way an X-ray image is a projection through a three-dimensional object onto a plane. Thickness integrates neighbouring cross-sections into one denser projection.</p>
<p>Tilt shears the cross-section plane diagonally, so different parts of the cycle are read from different depths. Absorption models energy loss in the medium, damping harmonic density the way tissue attenuates a beam.</p>
<p>Because the three operations are geometric rather than stage-specific, they transfer: the filter can be thickened, tilted and absorbed; so can the low-frequency oscillator&#x27;s phase, the arpeggiator&#x27;s step field, and the reverb&#x27;s reflection density. One method, applied everywhere, with one control language.</p>
<p>Every operation has a defined null condition. At null, the engine is the classic engine, sample for sample in intent: the ordinary wavetable scan, the ordinary filter slope, the ordinary sine LFO, the ordinary arpeggiator pattern, the ordinary reverb tail.</p>
<p>Moving a control away from null introduces a defined geometric deformation, and returning to null removes it completely. That reversibility is what keeps the method musical and repeatable in production: a warped sound is always one gesture away from its classic reference, and the amount of warp is a measurable parameter, not an accident of circuit behaviour.</p>
<p>Circuit bending bends circuits. X-Ray Synthesis warps the engine.</p>
<p><strong>Colour key for every figure in this paper.</strong> White is the original, unwarped reference at null. Cyan is a moderate warp setting.</p>
<p>Orange is the maximum warp setting. In waveform figures the horizontal axis is phase within the cycle and the vertical axis is amplitude.</p>
<p>In spectral figures the horizontal axis is frequency and the vertical axis is magnitude. Read every figure the same way: white is what the classic engine does, cyan is what a musical amount of warp does, orange is the extreme the parameter can reach.</p>
<h2>1. The method</h2>
<h3>1.1 The body and the cross-section</h3>
<p>A wavetable is usually described as a list of waveforms. X-Ray Synthesis describes it as a volume.</p>
<p>One axis is phase within a single cycle. A second axis is position through the table, from the first stored wave to the last.</p>
<p>A third quantity, the amplitude stored at each phase and position, gives the volume its density. An ordinary wavetable scan reads a one-dimensional line through that volume at a chosen position, advancing in phase.</p>
<p>A scan-position modulation moves that line through the volume over time.</p>
<p>The X-ray analogy is exact about the geometry and should not be pushed further than the geometry. An X-ray image is formed by projecting a volume onto a plane: structures at different depths contribute to the same point in the image, denser structures attenuate the beam more, and the angle of the projection changes what overlaps what.</p>
<p>X-Ray Synthesis performs the same three operations on the wavetable volume. Thickness projects several neighbouring slices into one output waveform.</p>
<p>Tilt rotates the slice plane so the projection is diagonal. Absorption attenuates contributions according to their harmonic density.</p>
<p>The output is still a single-cycle waveform at the played pitch; what changes is how much of the volume, at what angle, and with what losses, contributed to that cycle.</p>
<h3>1.2 Why geometry transfers between stages</h3>
<p>The reason the same three operations can warp an oscillator, a filter and a reverb is that each stage can be described as a field with the same abstract structure: a position axis, a value axis, and a density. The oscillator&#x27;s field is phase against amplitude, with table position as depth.</p>
<p>The filter&#x27;s field is frequency against gain, with cutoff as the slice depth. The LFO&#x27;s field is cycle phase against control value.</p>
<p>The arpeggiator&#x27;s field is step position against pitch and gate. The reverb&#x27;s field is time against reflection energy, with frequency-dependent decay as density.</p>
<p>In each field, integrating neighbouring slices, shearing the slice plane, and damping by density are well-defined operations. X-Ray Synthesis is the claim that these operations, shared across stages, produce a coherent instrument language: learn what Thickness does to a waveform and you already know what it does to a filter edge, a modulation cycle, a pattern and a tail.</p>
<h3>1.3 Null, reversibility and measurement</h3>
<p>Each warp parameter is bipolar in effect even when its control is unipolar: there is a null point at which the operation is the identity. Thickness at minimum reads one slice.</p>
<p>Tilt at centre reads a plane perpendicular to the phase axis. Absorption at minimum applies no additional damping.</p>
<p>This gives the method a measurement discipline. Any warped result can be compared against the classic path at null, at matched level, and the difference is attributable to the named operation and nothing else.</p>
<p>Gain staging follows the FIN-DSP standard of minus six decibel peak and minus twelve decibel RMS median, measured per preset, so that warp density does not become level chaos: a thicker sound is denser, not simply louder, and the comparison between white, cyan and orange in every figure is a comparison of shape, not of volume.</p>
<h2>2. Thickness: integrating the slice</h2>
<p>Thickness is the projection operation. Instead of reading one wavetable slice at the current scan position, the oscillator reads several neighbouring slices and sums them with weights.</p>
<p>At the minimum setting the weight kernel is a single tap: one slice, the classic scan, drawn white in the figure. At a moderate setting the kernel widens to roughly five slices with a raised-cosine weighting, strongest at the centre slice and falling toward the edges, drawn cyan.</p>
<p>At maximum the kernel spans roughly nine slices, drawn orange, and the output waveform is the weighted integral of a slab of the wavetable volume rather than a line through it.</p>
<img alt="Figure 1 — Thickness. White: a single wavetable slice, the classic scan. Cyan: f" src="/xray-synthesis/thickness.png">
<p><em>Figure 1 — Thickness. White: a single wavetable slice, the classic scan. Cyan: five neighbouring slices integrated with a raised-cosine kernel. Orange: nine slices integrated. Horizontal axis is phase, vertical axis is amplitude. Note that the fundamental period never changes; what changes is the harmonic weight inside the period.</em></p>
<h3>2.1 What the figure shows</h3>
<p>Read the three traces as three densities of the same body. The white trace is one cross-section: clean, with the harmonic structure of a single stored wave.</p>
<p>The cyan trace is visibly fuller: peaks broaden, zero crossings soften, and detail that existed in only one of the five slices survives at reduced weight while detail common to all five is reinforced. The orange trace is the densest and the smoothest, because nine slices disagree about fine detail and agree about the fundamental, so integration acts as a harmonic consensus filter.</p>
<p>This is the central behaviour of Thickness: it does not add harmonics the table does not contain, and it does not detune anything. It changes the balance between what is common across the slab and what is local to one slice.</p>
<p>The played pitch, the period and the phase of the fundamental are preserved by construction, which is why thick sounds remain pitched and playable across the keyboard instead of dissolving into chorus-like blur.</p>
<h3>2.2 Thickness as a performance control</h3>
<p>Because the kernel width is a continuous parameter, Thickness can be modulated. An envelope that opens Thickness on the attack and closes it through the decay gives a note a dense, complex onset that settles into a focused classic tone, the reverse of a filter sweep.</p>
<p>A slow LFO on Thickness makes the waveform breathe in density without moving in pitch or brightness in the filter sense. Velocity mapped to Thickness makes harder playing literally denser.</p>
<p>In each case the musical meaning is stable because the operation is stable: more Thickness always means more of the volume projected into the cycle.</p>
<h2>3. Tilt: shearing the plane</h2>
<p>Tilt is the diagonal operation. An ordinary scan reads every phase point from the same table position: the slice plane is perpendicular to the phase axis.</p>
<p>Tilt rotates that plane. Early phase points are read from one depth in the table and late phase points from another, so a single output cycle is assembled diagonally through the volume.</p>
<p>At centre there is no rotation and the read is classic, drawn white. At a moderate angle the cycle leans, drawn cyan.</p>
<p>At maximum angle the shear is severe, drawn orange, and the waveform&#x27;s harmonic phases are reorganised enough that the ear hears inharmonic emphasis even though every component remains a harmonic of the played note.</p>
<img alt="Figure 2 — Tilt. White: no shear, every phase point read from the same table dep" src="/xray-synthesis/tilt.png">
<p><em>Figure 2 — Tilt. White: no shear, every phase point read from the same table depth. Cyan: moderate diagonal shear. Orange: maximum shear. Horizontal axis is phase, vertical axis is amplitude. The zero crossings migrate as the plane rotates; that migration is the sound of Tilt.</em></p>
<h3>3.1 Shear, phase and inharmonic emphasis</h3>
<p>Tilt&#x27;s audible signature comes from phase relationships. A stored waveform&#x27;s harmonics have fixed phase relationships within each slice.</p>
<p>Reading diagonally mixes slices whose harmonics are at different relative phases, so some harmonics reinforce and others partially cancel, and the pattern of reinforcement moves as the tilt angle changes. The result resembles the hollow, reedy, formant-like emphasis of a resonant body whose resonances do not sit exactly on the harmonic series — but unlike a fixed formant filter, the emphasis is generated inside the oscillator cycle and tracks the played pitch exactly.</p>
<p>Positive and negative tilt shear in opposite directions, which are not mirror images in sound unless the table itself is symmetric; a table that evolves from mellow to bright will tilt toward brightness in one direction and toward mellowness in the other, giving the control a meaningful sign.</p>
<h3>3.2 Tilt under modulation</h3>
<p>Modulating Tilt at audio rate turns the shear into a waveshaping-like process with sidebands that remain locked to the harmonic series, because the deformation is applied to phase within the cycle rather than to frequency. Modulating it slowly produces a slow migration of emphasis across the spectrum, useful for pads that must move without obvious filter or amplitude motion.</p>
<p>Because Tilt and scan position are independent axes — one is the angle of the plane, the other is where the plane sits in the volume — the two can be modulated in opposition, holding the average table depth constant while the angle rocks, which produces movement with no net change in brightness.</p>
<h2>4. Absorption: damping in the medium</h2>
<p>Absorption is the loss operation. In the projection analogy, a beam passing through dense material loses energy, and higher-energy components are attenuated first.</p>
<p>In X-Ray Synthesis, Absorption applies a density-dependent damping to the harmonic content of the warped result: upper partials are reduced before lower ones, resonance peaks lose height before they lose position, and fine detail softens before the fundamental is touched. At minimum there is no added loss and the trace is white.</p>
<p>At moderate absorption the cyan trace keeps its shape with reduced edge. At maximum the orange trace is the same body heard through the densest medium: fundamental intact, upper structure heavily damped.</p>
<img alt="Figure 3 — Absorption. White: no added damping. Cyan: moderate harmonic damping," src="/xray-synthesis/absorption.png">
<p><em>Figure 3 — Absorption. White: no added damping. Cyan: moderate harmonic damping, upper partials reduced first. Orange: maximum absorption. Horizontal axis is phase, vertical axis is amplitude. Absorption is not a lowpass filter: it acts on harmonic density inside the cycle, before any filter stage.</em></p>
<h3>4.1 Absorption is not a filter</h3>
<p>The distinction matters and is worth stating precisely. A lowpass filter acts on the finished signal in the frequency domain, after the oscillator, with a cutoff and a slope.</p>
<p>Absorption acts inside the generation of the cycle, on the harmonic density of the waveform itself, and it interacts with Thickness and Tilt because it damps the integrated, sheared result rather than a classic waveform. A thick, tilted, absorbed sound cannot be reproduced by taking a classic oscillator and filtering it, because the integration and shear happened before the damping and their products are what got damped.</p>
<p>In practice Absorption is the control that makes extreme Thickness and Tilt settings usable: it removes the harshness that dense integration and severe shear can produce, without undoing the density or the diagonal emphasis that made the sound interesting.</p>
<h3>4.2 Absorption across the engine</h3>
<p>Absorption is also the operation that most clearly transfers. On the filter it collapses resonance Q and dulls the passband as if the beam were attenuated by tissue, distinct from moving the cutoff.</p>
<p>On the LFO it rounds the modulation cycle toward its mean. On the arpeggiator it softens gate edges and velocity contrast.</p>
<p>On the reverb it increases harmonic decay rate independently of size and decay time, so a large space can sound dark and close or bright and distant at the same measured decay. One word, one behaviour, five stages: energy loss in the medium.</p>
<h2>5. The oscillator section</h2>
<p>The oscillator is where the three operations are defined, and it carries six scan controls: Thickness, Tilt and Absorption for each of two wavetable oscillators. The controls are independent per oscillator, so one oscillator can be classic and focused while the second is a dense, sheared, absorbed slab, and the mix between them becomes a mix between a line and a projection.</p>
<p>Ring modulation and noise remain available as classic sources; warp applies to the wavetable oscillators, and the classic sources are deliberately left unwarped so the instrument always contains an unmodified reference path.</p>
<h3>5.1 Scan, warp and pitch consistency</h3>
<p>Scan position, Thickness, Tilt and Absorption are four independent axes over the same volume: where the plane sits, how thick the slab is, what angle the plane makes, and how much the medium absorbs. All four are modulation destinations.</p>
<p>The pitch-consistency rule holds across all of them: every pitched component of the output remains a harmonic of the played note, because every operation is applied within the cycle or across slices of the same period. There is no detune parameter hidden in the warp, no chorus rate, no random phase.</p>
<p>A warped oscillator is in tune by construction, which is what allows warp to be used at full depth on bass and lead sounds where detune-based thickening would fail.</p>
<h3>5.2 Anti-aliasing under warp</h3>
<p>Integration and shear change the harmonic content of the cycle, so band-limiting must be computed for the warped waveform, not the stored one. The engine evaluates the warped cycle&#x27;s harmonic energy and applies the same mip-style band-limiting discipline used for ordinary scanning, with the warp parameters included in the calculation.</p>
<p>In practice this means extreme settings at high pitches are progressively absorbed by the anti-aliasing stage as well as by the Absorption control, and the top octave of the keyboard sounds smoother rather than harsher. That behaviour is intentional and documented here so it is not mistaken for a fault: warp depth is pitch-aware.</p>
<h2>6. Filter warp: pre and post</h2>
<p>The filter stage receives the same three operations, in two positions: pre-filter warp shapes the signal entering the classic filter, and post-filter warp shapes what leaves it, with six controls in total. Thickness on the filter integrates neighbouring slices of the spectrum: parallel filter instances at log-spaced cutoff offsets around the centre cutoff, weighted and summed with the same kernel shape as oscillator Thickness.</p>
<p>A thin setting is the classic single slope with a focused resonance peak. A thick setting broadens the resonance peak into a ridge, smears phase around the cutoff, and produces a dense, chorus-like passband edge that no single filter slope can imitate.</p>
<img alt="Figure 4 — Filter warp. White: the classic single filter slope. Cyan: moderate T" src="/xray-synthesis/filter-warp.png">
<p><em>Figure 4 — Filter warp. White: the classic single filter slope. Cyan: moderate Thickness, Tilt and Absorption applied to the filter field. Orange: maximum warp, resonance broadened into a ridge and Q damped by Absorption. Horizontal axis is frequency, vertical axis is magnitude.</em></p>
<h3>6.1 Tilt and Absorption on the filter</h3>
<p>Tilt makes cutoff a diagonal function across the spectrum and across the cycle: low harmonics and high harmonics see different effective cutoffs, and the plane rotates with oscillator phase, producing asymmetric resonance and formant-like movement that no static filter type produces. Positive tilt opens the highs as phase advances while the lows close; negative tilt reverses the diagonal into hollow, reedy emphasis.</p>
<p>Absorption on the filter scales resonance Q and passband level down together and adds a one-pole damping stage whose coefficient tracks the control. Cutoff moves the slice; Absorption changes what the medium does to the beam.</p>
<p>Keeping those two ideas separate is the whole point of giving the filter its own warp section instead of more filter types.</p>
<h3>6.2 Why pre and post are different instruments</h3>
<p>Pre-filter warp changes what the classic filter is asked to filter, so the filter&#x27;s own resonance and slope still impose their character on an already-warped spectrum. Post-filter warp deforms the filtered result, so warp artefacts can appear above the cutoff that the filter would otherwise have removed.</p>
<p>Used together at low depth they produce a filter that feels larger than its slope; used separately they are distinct tools. Both positions share the null discipline: at null, pre and post warp are bypassed and the filter is exactly the classic filter, which is how a player can A/B the warp against the reference without changing patches.</p>
<h2>7. LFO warp</h2>
<p>A low-frequency oscillator is a field of cycle phase against control value, and it warps like any other field. Thickness integrates neighbouring cycles of the LFO waveform, which for a periodic LFO means integrating phase-shifted copies of itself: the result is a denser modulation cycle whose peaks broaden and whose zero crossings soften, approaching a raised, sustained shape at maximum.</p>
<p>Tilt shears the LFO cycle diagonally, making rise and fall asymmetric: the modulation spends more of its period on one side of its mean than the other, without changing its rate. Absorption damps the cycle toward its mean value, reducing depth in a frequency-dependent way that rounds corners before it reduces excursion.</p>
<img alt="Figure 5 — LFO warp. White: the classic sine cycle. Cyan: moderate warp, asymmet" src="/xray-synthesis/lfo-warp.png">
<p><em>Figure 5 — LFO warp. White: the classic sine cycle. Cyan: moderate warp, asymmetric rise and fall with softened crossings. Orange: maximum warp, a dense, sheared, absorbed modulation cycle. Horizontal axis is cycle phase, vertical axis is control value. Rate never changes; shape does.</em></p>
<h3>7.1 Musical consequences of a warped modulator</h3>
<p>A warped LFO changes every destination it touches at once, which makes it the most efficient warp in the engine: one warped modulator can make filter cutoff, scan position and amplitude all move with the same asymmetric, dense character, and the ear hears that shared character as a single gesture. Tilted LFOs are particularly useful for vibrato and tremolo that lean, spending longer at one extreme, the way a player&#x27;s hand does.</p>
<p>Absorbed LFOs solve the common problem of modulation that is correct in depth but harsh in shape, by rounding the cycle without reducing its measured excursion as much as a depth reduction would.</p>
<h2>8. Arpeggiator warp</h2>
<p>The arpeggiator&#x27;s field is step position against pitch, gate and velocity. Thickness integrates neighbouring steps: at moderate settings adjacent steps bleed into one another as overlapping gates and shared velocity weight, so a pattern sounds connected rather than sequenced; at maximum, several steps sound as a slab, approaching a chord with internal order.</p>
<p>Tilt shears the pattern diagonally, so pitch height, gate length and velocity are read from different step depths: the highest note may carry the gate of a later step and the velocity of an earlier one, producing patterns that feel played rather than programmed while remaining perfectly periodic. Absorption damps contrast: velocity differences soften, gate edges round, and the pattern settles toward an even, absorbed pulse.</p>
<h3>8.1 Warp parameters are pattern parameters</h3>
<p>Arpeggiator warp is exposed as pattern parameters rather than panel controls, because patterns are edited, stored and recalled as data. A stored pattern therefore carries its warp with it, and two patterns with identical notes can feel entirely different: one classic and mechanical, one thick and sheared.</p>
<p>Because warp is applied to the step field and not to the notes themselves, transposition, octave range and pattern direction continue to behave classically underneath the warp, and returning warp to null recovers the exact classic pattern. The arpeggiator is the clearest proof that X-Ray Synthesis is a method and not an oscillator feature: there is no waveform here at all, and the three operations still mean something precise.</p>
<h2>9. Reverb warp</h2>
<p>The reverb is an original FIN-DSP effect with twelve algorithms — Room, Hall, Chamber, Cathedral, Plate, Spring, Shimmer, Gated, Reverse, Ambience, Concert and Arena — and every algorithm carries the same three warp controls. Thickness integrates reflection slices: neighbouring reflection times are weighted and summed, increasing reflection density without increasing decay time, so a small room can be made dense without being made large.</p>
<p>Tilt shears the reflection field diagonally, reading early reflections from one depth and late reflections from another, which makes decay frequency-dependent in a directional way: the tail can darken as it lengthens or, tilted the other way, brighten as it decays, an effect no static damping control produces. Absorption increases harmonic decay rate as beam-energy loss in the medium, independently of size and decay time.</p>
<img alt="Figure 6 — Reverb warp, spectral view. White: the dry, unwarped spectrum. Cyan: " src="/xray-synthesis/reverb-spectral.png">
<p><em>Figure 6 — Reverb warp, spectral view. White: the dry, unwarped spectrum. Cyan: moderate warp, reflection density integrated and harmonic decay increased. Orange: maximum warp, dense sheared tail with heavy absorption. Horizontal axis is frequency, vertical axis is magnitude.</em></p>
<h3>9.1 Density, size and decay are separate axes</h3>
<p>Classic reverb design couples density, size and decay: bigger spaces are denser and decay longer. X-Ray warp separates them.</p>
<p>Thickness owns density, the algorithm and size parameter own geometry, decay time owns duration, Tilt owns the direction of spectral change through the tail, and Absorption owns harmonic loss. A dense, short, dark tail and a sparse, long, bright tail are both available, and both are stable settings rather than accidents of a particular algorithm.</p>
<p>At mix zero or warp null the reverb is bypassed and the classic effects path is untouched, preserving the null discipline at the end of the chain exactly as at the oscillator.</p>
<h2>10. Spectral analysis</h2>
<p>Spectral measurement is how the method&#x27;s claims are checked. For each operation, the warped output is measured against the classic path at null, at matched level, across the keyboard.</p>
<p>Thickness is verified by harmonic weight: energy moves from slice-local partials toward partials common across the slab, total energy is held by gain staging, and no inharmonic components appear. Tilt is verified by harmonic phase: magnitudes change moderately while phase relationships rotate, and the pattern of reinforcement moves predictably with tilt angle and sign.</p>
<p>Absorption is verified by harmonic decay slope: upper partials fall first, in order, with the fundamental last.</p>
<h3>10.1 What measurement cannot claim</h3>
<p>Measurement verifies the operations; it does not verify taste. Whether a maximum-warp sound is beautiful is a musical judgement that belongs to the player and the preset designer, and this paper makes no claim about it.</p>
<p>What the paper claims is narrower and stronger: the operations are defined, they are reversible to a classic null, they preserve pitch, they transfer between stages with stable meaning, and their effects are measurable in the spectrum. A method that can state its null condition and its measurement procedure can be built, tested and improved.</p>
<p>That is the standard X-Ray Synthesis sets for itself, and the standard by which future FIN-DSP research should be judged.</p>
<h2>11. Extended manual: using the method</h2>
<p>Start from null. Build the classic sound first — oscillator, filter, envelopes, modulation — until it is correct without warp.</p>
<p>Then add one operation at a time, in the order Thickness, Tilt, Absorption, because that is the order of increasing subtlety: density first, diagonal emphasis second, loss last to civilise the other two. If a sound becomes harsh, the answer is usually Absorption, not less Thickness.</p>
<p>If a sound becomes static, the answer is usually modulated Tilt, not more LFO depth. If a sound becomes thin when it should be large, the answer is Thickness at the stage that feels thin, which is not always the oscillator: a thick reverb tail or a thick filter ridge often solves what a thick oscillator only complicates.</p>
<h3>11.1 Modulation destinations and clamping</h3>
<p>Every warp parameter is a modulation destination: oscillator Thickness, Tilt and Absorption for both oscillators, pre and post filter warp, LFO warp, arpeggiator warp and reverb warp, thirty-five destinations in the full engine. Modulation is clamped at parameter limits so an envelope or LFO can push a warp to its extreme and hold it there without overshoot artefacts.</p>
<p>Because warp is reversible to null, modulation that returns to null returns the sound to its classic reference exactly, which makes warp modulation safe to use on sounds that must also work unwarped in the same arrangement.</p>
<h3>11.2 Applying the method to other units and parts</h3>
<p>X-Ray Synthesis is an engine method, so it applies to other units built on the same architecture and to every part of those units: a unit with one oscillator warps that oscillator; a unit with a different filter warps that filter; a unit with no arpeggiator simply has no arpeggiator field to warp. The control language does not change.</p>
<p>Thickness always integrates neighbouring slices, Tilt always shears the plane, Absorption always damps by density, and null always means classic. That consistency across units is deliberate: a player who learns the method once can use it everywhere FIN-DSP builds it, and a preset designer can move warp settings between units with predictable results.</p>
<h2>12. Legal and citation</h2>
<p>X-Ray Synthesis is a FIN-DSP intellectual property concept, first published in FIN-DSP Research on December 22, 2026. Cite as: Resofactor, FIN-DSP Research, December 22, 2026, &quot;X-Ray Synthesis&quot;.</p>
<p>Research published here is public work. Anything not yet published stays unpublished until it is ready to be shown.</p>
<p>No third-party samples, wavetables, firmware, factory sounds or circuit designs are used or described in this paper; the method is defined geometrically and implemented originally. Names of other synthesis methods are used descriptively for comparison only and imply no affiliation.</p>
<p><a href="/xray-synthesis/xray-synthesis-white-paper.pdf">Download the X-Ray Synthesis white paper (PDF)</a></p>