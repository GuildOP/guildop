import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider, BASE } from './app.jsx';
import Shell from './shell.jsx';
import './styles.css';

// A tab left open during an update asks for files that are gone: load the new version, once.
window.addEventListener('vite:preloadError', () => {
  if (Date.now() - Number(sessionStorage.getItem('reloaded') ?? 0) < 60_000) return;
  sessionStorage.setItem('reloaded', String(Date.now()));
  location.reload();
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={BASE || undefined}>
      <AppProvider>
        <Shell />
      </AppProvider>
    </BrowserRouter>
  </StrictMode>,
);
