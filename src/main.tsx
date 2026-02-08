import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ErrorBoundary } from './shared/components/ErrorBoundary'
import { AudioEngineProvider } from './features/audio/AudioEngineProvider'

const root = document.getElementById('root');
if (!root) {
  throw new Error('Root element not found. Ensure index.html contains <div id="root">.');
}

createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>
      <AudioEngineProvider>
        <App />
      </AudioEngineProvider>
    </ErrorBoundary>
  </StrictMode>,
)
