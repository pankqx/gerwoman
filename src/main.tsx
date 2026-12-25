import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { App } from './app/App'
import { applyTheme, watchTheme } from './lib/theme'
import './styles/index.css'

applyTheme()
watchTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      {/* BASE_URL is '/' normally and '/gerwoman/' on GitHub Pages (see vite.config.ts). */}
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
        <App />
      </BrowserRouter>
    </MotionConfig>
  </StrictMode>,
)
