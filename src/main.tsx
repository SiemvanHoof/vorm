import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/montserrat'
import '@fontsource-variable/inter'
import './index.css'
import App from './App'
import { PhotoProvider } from './state/photos'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PhotoProvider>
      <App />
    </PhotoProvider>
  </StrictMode>,
)
