# 🎹 Piano Chord Learner

A React + TypeScript web application that helps you learn chord theory and visualize piano keys. Select a note and chord type to see which keys to press and hear the sound.

## Features

- **Interactive Piano Keyboard**: Two-octave keyboard (C3 to B4) with clickable keys
- **Real Sound Output**: Uses Web Audio API to play individual notes and complete chords
- **Chord Library**: 28+ chord types including major, minor, dominant, diminished, augmented, and altered chords
- **Chord Filtering**: Filter chords by category to find the type you're looking for
- **Visual Feedback**: Keys light up to show which notes are part of the selected chord
- **Chord Info**: Displays the notes that make up each chord

## What You Can Do

1. **Select a Root Note**: Choose from C to B, including sharps and flats
2. **Browse Chords**: See all available chord types for your selected note
3. **Filter by Category**: Narrow down chords by category:
   - Show all
   - Major
   - Minor
   - Dominant
   - Diminished
   - Augmented
   - Altered
   - Misc

4. **Click Piano Keys**: Play individual notes on the keyboard
5. **Play Full Chords**: Click "Play Chord" to hear the complete chord

## Supported Chords

For each root note, the app includes:

**Major**: C, Cmaj7, C6, C6/9, C9, Cmaj9, C11, Cmaj11, C13, Cmaj13, Cadd

**Minor**: Cm, Cm7, Cm6, Cm9, Cm11, Cm13

**Dominant**: C7, C7-5, C7+5

**Diminished**: Cdim, Cdim7, Cm7b5

**Augmented**: Caug, Caug7

**Altered**: CmM7

**Misc**: Csus, C5

## Setup & Installation

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Open in browser**:
   - The app will be available at `http://localhost:5174` (or the port shown in the terminal)
   - Open this URL in your web browser

### Building for Production

```bash
npm run build
```

The optimized build will be in the `dist/` directory.

## Project Structure

```
src/
├── App.tsx                    # Main application component
├── App.css                    # Main app styles
├── types.ts                   # TypeScript type definitions
├── components/
│   ├── Piano.tsx              # Interactive keyboard component
│   ├── NoteSelector.tsx       # Note selection buttons
│   ├── ChordList.tsx          # Chord selection display
│   ├── ChordFilter.tsx        # Category filter buttons
│   └── PlayChordButton.tsx    # Play chord button & info
├── hooks/
│   └── useAudioSynthesis.ts   # WebAudio synthesis hook
├── utils/
│   └── noteUtils.ts           # Note frequency & manipulation utilities
├── data/
│   └── chords.ts              # Chord definitions with intervals
└── styles/
    ├── Piano.css              # Keyboard styles
    ├── NoteSelector.css       # Note selector styles
    ├── ChordFilter.css        # Filter button styles
    ├── ChordList.css          # Chord list styles
    └── PlayChordButton.css    # Play button styles
```

## How It Works

### Audio Synthesis

The app uses the [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) to:
- Calculate note frequencies based on the equal temperament tuning system
- Generate sine wave oscillators for each note in a chord
- Apply a simple ADSR envelope (Attack, Decay, Sustain, Release)

### Chord Theory

Chords are defined as intervals (in semitones) from a root note:
- **Major (C)**: Root (0) + Major Third (4 semitones) + Perfect Fifth (7 semitones) = [0, 4, 7]
- **Minor (Cm)**: Root (0) + Minor Third (3 semitones) + Perfect Fifth (7 semitones) = [0, 3, 7]
- **Dominant 7 (C7)**: Major + Minor 7th = [0, 4, 7, 10]

## Browser Compatibility

- Chrome/Chromium 14+
- Firefox 25+
- Safari 6+
- Edge 12+

The app requires Web Audio API support.

## Tips for Learning

1. Start with **Major** and **Minor** chords - they're the foundation
2. Use the **Piano** to listen to how different chord extensions sound
3. Pay attention to how **semitone intervals** create different chord qualities
4. Try **dominant 7** and **9** chords to hear how extensions change the character
5. Experiment with **Altered** chords to understand tension and resolution

## Future Enhancements

Potential features for future updates:
- MIDI input support
- Keyboard shortcuts for note/key selection
- Chord progressions and song patterns
- Note name display on keyboard
- Different voicings (inversions) of the same chord
- Chord progression "playalong" mode
- Dark mode theme
- Save/load favorite chords

## Technologies Used

- **React 18** - UI framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Ultra-fast build tool
- **Web Audio API** - Sound synthesis
- **CSS3** - Styling and layout

## License

MIT

---

**Enjoy learning chords! 🎵**

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
