/**
 * Which sounds Almagest offers, under its own labels. Never use an engine's manifest name here.
 *
 * The list comes from a spectral survey of every sound (tools/survey): does it play the notes
 * it claims? The survey judged most sounds at their default knobs. Sounds it called close went to
 * a listening test. The pads are knob settings of their own, and the survey judged them at exactly
 * those settings. The recorded instruments are real recordings, so they're judged by ear alone: both kept after listening on the phone.
 */
import { PLAITS_MODELS } from "../../vendor/parallax/src/data/plaits-models";
import type { EngineEntry } from "../core/core";

type Knobs = Record<string, number>;
export interface SoundPreset {
  name: string;
  /** The engine's own model index. */
  index: number;
  /** Every knob this sound depends on, so changing sound never leaves another's settings behind. */
  knobs: Knobs;
  /** A trim for one sound that sits louder than the rest of its engine. 1 when absent. */
  level?: number;
}

const MULTI_CODES = ["WT", "6OPC"];
/**
 * Passed the survey, then dropped by ear. Wave Terrain and Waveshaper sounded too like Wavetable and were the
 * two least clear on chords. Virtual Analog overlapped Classic + Filter, and Bank A was the FM left over
 * once Bank C was the one kept.
 *
 * Then the list was cut to seven, because several sounds felt like versions of each other and real
 * sound design happens on whatever MIDI out is driving. Dark Saw sat too near Soft Saw, Long Sweep too
 * near Slow Sweep, and Classic + Filter and Wide Saw too near the saw pads; Granular Formant went too.
 */
export const DROPPED_BY_EAR = [
  "Reed Piano", "Thumb Bass", "Growl Bass", "Wave Terrain", "Waveshaper", "Virtual Analog", "6-Op FM · Bank A",
  "Dark Saw", "Long Sweep", "Classic Waveshapes + Filter", "Wide Saw", "Granular Formant",
];

const MULTI_DEFAULTS: Knobs = { harmonics: 0.5, timbre: 0.5, morph: 0.5 };
const plaits = (code: string) => {
  const m = PLAITS_MODELS.find((x) => x.code === code);
  if (!m) throw new Error(`No sound with code ${code}`);
  return m;
};

export const MULTI: SoundPreset[] = MULTI_CODES.map((code) => ({ name: plaits(code).name, index: plaits(code).index, knobs: MULTI_DEFAULTS }));

/**
 * Pads, on Parallax's own wavetable synth: a slow attack, a long release and a low-pass filter. The
 * filter's cutoff is 20 Hz × 900^value, so 0.5 is about 600 Hz and 0.75 about 3 kHz. The sweep is Almagest's
 * own, a slow LFO on the cutoff (src/voices/engines.ts), off unless a sound sets its depth.
 */
const PAD_BASE: Knobs = {
  size: 6, mult: 1, warp: 0, mirror: 0, filterType: 0, resonance: 0.1, drive: 0, driveMode: 0, crush: 0,
  decay: 0.6, sustain: 0.85, gain: 0.5, sweepRate: 0.1, sweepDepth: 0,
};
export const PAD_SHAPE = { sine: 0, tri: 1, saw: 2, pulse: 4 };
export const PAD: SoundPreset[] = [
  { name: "Soft Saw", index: PAD_SHAPE.saw, knobs: { ...PAD_BASE, cutoff: 0.64, resonance: 0.08, attack: 0.35, release: 1.4 } },
  // Not quite pure: a touch of asymmetry and a soft clip on the peaks, so it isn't too clean.
  { name: "Warm Sine", index: PAD_SHAPE.sine, knobs: { ...PAD_BASE, warp: 0.06, drive: 0.025, cutoff: 0.75, attack: 0.25, release: 1.3 } },
  // A filter that keeps moving, as Bank C's does: about 8 s to open and close.
  { name: "Slow Sweep", index: PAD_SHAPE.saw, knobs: { ...PAD_BASE, cutoff: 0.56, resonance: 0.3, attack: 0.4, release: 1.6, sweepRate: 0.12, sweepDepth: 0.13, gain: 0.42 } },
];

/** `index` is the place in INSTRUMENTS (src/voices/recorded.ts). */
export const RECORDED: SoundPreset[] = [
  { name: "Grand Piano", index: 0, knobs: {}, level: 1.7 }, // set from tools/verify/drive_app.cjs, like the other trims
  { name: "Orchestral Strings", index: 1, knobs: {}, level: 1.6 }, // sat well under the other sounds in tools/verify/drive_app.cjs
];

const BY_ENGINE: Record<string, SoundPreset[]> = { multi: MULTI, pad: PAD, recorded: RECORDED };

/** In the order the Menu lists the sounds, as one list: the recordings, the pads, then the two others. */
export const CATALOG: EngineEntry[] = [
  { id: "recorded", label: "Recorded", models: RECORDED.map((m) => m.name) },
  { id: "pad", label: "Pad synth", models: PAD.map((m) => m.name) },
  { id: "multi", label: "Multi-model", models: MULTI.map((m) => m.name) },
];

/**
 * Where a sound saved under the longer list is now, by engine: its old position to its new one. A
 * sound that went lands on the nearest one kept.
 */
export const FROM_TWELVE: Record<string, number[]> = {
  pad: [0, 0, 1, 2, 2], // Soft Saw, Dark Saw, Warm Sine, Slow Sweep, Long Sweep
  multi: [0, 0, 0, 1, 0], // Classic + Filter, Wavetable, Granular Formant, 6-Op FM, Wide Saw
};

/** The bus level for a sound: its engine's level, times its own trim if it has one. */
export const engineLevel = (engine: string, position = 0) =>
  (engine === "pad" ? PAD_LEVEL : 1) * (BY_ENGINE[engine]?.[position]?.level ?? 1);
/** Set from the live levels in tools/verify/drive_app.cjs. */
const PAD_LEVEL = 0.55;

/** A sound's position in the list above, to the index the engine expects. */
export function engineModelIndex(engine: string, position: number): number {
  return BY_ENGINE[engine]?.[position]?.index ?? 0;
}

/** The knobs a sound needs, all of them, so a sound chosen after another doesn't inherit its settings. */
export function engineKnobs(engine: string, position: number): Knobs {
  return BY_ENGINE[engine]?.[position]?.knobs ?? {};
}
