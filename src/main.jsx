import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/App.jsx'

// After a new deploy, old route chunks (e.g. ShopPage-<hash>.js) no longer
// exist on the server. A tab left open from before the deploy fails to
// fetch them the first time it lazy-loads that route — Vite fires this
// event instead of throwing straight into the UI, so reload once to pick
// up the current build. The sessionStorage guard stops a reload loop if
// the fetch keeps failing for some other reason (e.g. no network).
window.addEventListener('vite:preloadError', () => {
  if (!sessionStorage.getItem('av-reloaded-after-preload-error')) {
    sessionStorage.setItem('av-reloaded-after-preload-error', '1')
    window.location.reload()
  }
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
