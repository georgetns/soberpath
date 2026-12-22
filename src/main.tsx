import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

// Register the PWA service worker (injected by vite-plugin-pwa)
import { registerSW } from 'virtual:pwa-register'
import { applyTheme, getStoredTheme } from './lib/theme'
import { captureInstallPrompt } from './lib/install'

// Apply the saved theme before first paint — no flash of wrong colors.
applyTheme(getStoredTheme())
// Android/Chrome: capture the native install prompt for the Profile button
captureInstallPrompt()

registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
