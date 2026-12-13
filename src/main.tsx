import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

// Register the PWA service worker (injected by vite-plugin-pwa)
import { registerSW } from 'virtual:pwa-register'
import { applyTheme, getStoredTheme } from './lib/theme'

// Apply the saved theme before first paint — no flash of wrong colors.
applyTheme(getStoredTheme())

registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
