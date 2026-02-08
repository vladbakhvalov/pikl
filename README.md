# 🎹 Piano Chord Learner (pikl)

An interactive web application for learning chord theory and visualising piano keys. Select a root note and chord type to see highlighted keys on a two‑octave keyboard, hear real‑time audio synthesis, and organise your favourite chords into reusable lists.

Built with **React 19**, **TypeScript 5.9**, **Vite 7**, and the **Web Audio API**.

---

## Features

### Core

| Feature | Description |
|---------|-------------|
| **Interactive Piano** | Two-octave keyboard (C3–B4) with clickable white and black keys. Click any key to hear the note. |
| **Chord Visualisation** | Selecting a chord highlights the matching keys on the piano in real time. |
| **Audio Synthesis** | Web Audio API oscillators with ADSR envelope produce sine‑wave tones — no audio files needed. |
| **35 Chord Types** | Major, minor, dominant, diminished, augmented, altered, and miscellaneous chords for every root note. |
| **Category Filter** | Filter the chord list by category (Major, Minor, Dominant, Diminished, Augmented, Altered, Misc) or show all. |
| **Play Full Chords** | A dedicated button plays every note in the selected chord simultaneously. |

### Chord Lists

| Feature | Description |
|---------|-------------|
| **Create & Name** | Create named chord lists and add chords with a single click. |
| **Edit** | Remove individual chords, drag‑and‑drop to reorder, rename at any time. |
| **Save / Dirty Tracking** | Changes are tracked; save to persist to `localStorage`. |
| **Browse Saved Lists** | Card‑based browser shows all saved lists with chord tag previews. |
| **Delete with Confirmation** | Removing a saved list requires confirmation via a popover dialog. |
| **Export / Import** | Export a single list or all lists as JSON. Import from a JSON file with format validation and ID deduplication. |

### Quality & Accessibility

| Feature | Description |
|---------|-------------|
| **ARIA Labels** | Piano keys, note buttons, filter buttons, chord list, and popovers all carry proper ARIA attributes. |
| **Focus Management** | Popovers auto‑focus the first interactive element; focus trap prevents tabbing out. |
| **Keyboard Navigation** | Escape closes popovers; Enter/Escape work on inline inputs. |
| **Error Boundary** | Root‑level error boundary with a "Try Again" button and optional render‑prop fallback. |
| **Responsive Layout** | Two‑panel design adapts to different viewport sizes. |

---

## Supported Chords

All chords are defined relative to a C root and transposed dynamically:

| Category | Chords |
|----------|--------|
| **Major** (11) | C, Cmaj7, C6, C6/9, C9, Cmaj9, C11, Cmaj11, C13, Cmaj13, Cadd |
| **Minor** (6) | Cm, Cm7, Cm6, Cm9, Cm11, Cm13 |
| **Dominant** (3) | C7, C7‑5, C7+5 |
| **Diminished** (3) | Cdim, Cdim7, Cm7b5 |
| **Augmented** (2) | Caug, Caug7 |
| **Altered** (1) | CmM7 |
| **Misc** (2) | Csus, C5 |

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** (bundled with Node)

### Install & Run

```bash
# Clone the repository
# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Type‑check with `tsc` then build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Lint with ESLint (flat config) |
| `npm test` | Run tests in watch mode (Vitest) |
| `npm run test:run` | Run the full test suite once |

### Production Build

```bash
npm run build
```

Outputs to `dist/`. Lazy‑loaded chunks for `ChordListBar` and `SavedListsBrowser` are split automatically.

---

## Testing

The project has **317 tests** across **27 test files**, all using **Vitest** + **jsdom** + **React Testing Library**.

```bash
# Run once
npm run test:run

# Watch mode
npm test
```

### Test Organisation

| Category | Files | Examples |
|----------|-------|---------|
| **Component** (10) | App, Piano, ChordList, ChordFilter, NoteSelector, PlayChordButton, ChordListBar, SavedListsBrowser, Popover, ErrorBoundary | Rendering, user interaction, prop callbacks |
| **Hook** (6) | useAudioSynthesis, useActiveList, useChordLists, useChordListStorage, useChordSelection, useClickOutside | State transitions, side effects |
| **Unit / Logic** (4) | chords, noteUtils, getChordDisplayName, constants | Chord definitions, frequency math, display names |
| **Integration** (2) | AudioEngine, storage | WebAudio mocks, localStorage persistence |
| **Cross‑cutting** (4) | accessibility, architecture, performance, errorHandling | ARIA compliance, React.memo, React.lazy, barrel exports |
| **Regression** (1) | quickFixes | Inline style removal, CSS tokens, hooks barrel |

---

## Architecture

### Design Principles

- **Feature‑based modules** — each domain (audio, chords, chord‑lists, piano) is self‑contained with its own types, components, hooks, constants, styles, and barrel exports.
- **Named barrel exports** — no `export *`; every barrel explicitly lists its public API.
- **Repository pattern** — `ChordListRepository` interface decouples storage from business logic, making hooks fully testable without `localStorage`.
- **Shared AudioEngine context** — `AudioEngineProvider` at the root gives every component the same `AudioEngine` instance. `useAudioSynthesis` falls back to a local engine outside the provider (e.g. in tests).
- **Performance** — heavy components wrapped in `React.memo`; conditional panels lazy‑loaded with `React.lazy` + `Suspense`; stable callbacks via `useCallback` and `useRef`.
- **CSS design tokens** — ~50 custom properties on `:root` covering colours, radii, spacing, shadows, and transitions.
- **Strict TypeScript** — `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, target ES2022.

### How Audio Works

The `AudioEngine` class uses the Web Audio API to:

1. Calculate note frequencies using equal‑temperament tuning (f = 440 × 2^((n − 57) / 12) where n is the MIDI note number).
2. Create `OscillatorNode` + `GainNode` pairs for each note.
3. Apply an ADSR‑like gain envelope (fast attack → sustain → release).
4. Cancel all active oscillators on `stopAll()` before starting a new chord.
5. Gracefully handle browser autoplay policies (catches `NotAllowedError` silently).


## Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.2 | UI framework |
| TypeScript | 5.9 | Static typing |
| Vite | 7.3 | Dev server & bundler |
| Vitest | 4.0 | Test runner |
| React Testing Library | 16.3 | Component testing |
| ESLint | 9.39 | Linting |
| Web Audio API | — | Sound synthesis |
| CSS Custom Properties | — | Design token system |

---

## License

[MIT](LICENSE)
