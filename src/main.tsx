import { StrictMode } from 'react'
import './i18n'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// After a new deployment an open tab may request page files that no longer exist: reload once.
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('sla-chunk-reload'))
  if (Date.now() - last < 10_000) return
  sessionStorage.setItem('sla-chunk-reload', String(Date.now()))
  event.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
