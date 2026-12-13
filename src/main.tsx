import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <ErrorBoundary sectionTitle="Cronologia Biblica">
      <App />
    </ErrorBoundary>
  );
}

if (import.meta.env.PROD) {
  try {
    registerSW({ immediate: true });
  } catch {
    // Ignore Service Worker registration errors in restricted contexts
  }
} else if (typeof navigator !== 'undefined') {
  try {
    if ('serviceWorker' in navigator) {
      void navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => {
          for (const registration of registrations) {
            const scriptUrl =
              registration.active?.scriptURL ||
              registration.waiting?.scriptURL ||
              registration.installing?.scriptURL ||
              '';
            if (scriptUrl.includes('dev-sw.js')) {
              void registration.unregister();
            }
          }
        })
        .catch(() => {});
    }
  } catch {
    // Ignore restricted Service Worker access in sandboxed iframes
  }
}
