import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

async function clearOfflineCaches() {
  if ('serviceWorker' in navigator) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations()
      await Promise.all(registrations.map((registration) => registration.unregister()))
    } catch {
      // A blocked service worker API should not stop the game.
    }
  }
  if ('caches' in window) {
    try {
      const keys = await caches.keys()
      await Promise.all(keys.filter((key) => key.startsWith('wujuh-aldawla-')).map((key) => caches.delete(key)))
    } catch {
      // Cache cleanup is best-effort.
    }
  }
}

void clearOfflineCaches()
