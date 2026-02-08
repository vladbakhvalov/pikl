/** Default duration when playing a single note (seconds) */
export const DEFAULT_NOTE_DURATION = 0.5;

/** Peak gain for a single note's attack phase */
export const NOTE_ATTACK_GAIN = 0.3;

/** Time to reach peak gain for a single note (seconds) */
export const NOTE_ATTACK_TIME = 0.02;

/** Sustain gain level before release */
export const NOTE_SUSTAIN_GAIN = 0.2;

/** Time before end of note to begin release (seconds) */
export const NOTE_RELEASE_TIME = 0.1;

/** Default duration when playing a chord (seconds) */
export const DEFAULT_CHORD_DURATION = 1.0;

/** Peak gain for each note in a chord's attack phase */
export const CHORD_ATTACK_GAIN = 0.25;

/** Time to reach peak gain for chord notes (seconds) */
export const CHORD_ATTACK_TIME = 0.05;

/** Sustain gain level for chord notes */
export const CHORD_SUSTAIN_GAIN = 0.2;

/** Time before end of chord to begin release (seconds) */
export const CHORD_RELEASE_TIME = 0.1;

/** Oscillator waveform type */
export const OSCILLATOR_TYPE: OscillatorType = 'sine';
