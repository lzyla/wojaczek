import { guideTitle, institution, language } from './services/guide/settings';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { DataProvider } from './services/data/DataProvider';
import App from './App.tsx';
import './index.css';

document.documentElement.lang = language;
document.title = guideTitle;
if (institution) {
  const manifest = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
  if (manifest && import.meta.env.VITE_GUIDE_MANIFEST) manifest.href = import.meta.env.VITE_GUIDE_MANIFEST;
  else manifest?.remove();
  document.querySelectorAll<HTMLLinkElement>('link[rel="icon"], link[rel="apple-touch-icon"]').forEach(link => {
    if (import.meta.env.VITE_GUIDE_ICON) link.href = import.meta.env.VITE_GUIDE_ICON;
    else link.remove();
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DataProvider>
      <App />
    </DataProvider>
  </StrictMode>,
);
