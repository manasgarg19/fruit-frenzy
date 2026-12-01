import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { audio } from './audio/AudioEngine';
import './styles/global.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

// Audio waits for the first tap or key press before making any sound.
audio.install();

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
