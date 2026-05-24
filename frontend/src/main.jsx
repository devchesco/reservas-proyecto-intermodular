/*
 * Archivo de entrada del frontend en React.
 * Monta la aplicacion en el DOM y actua como punto de arranque de la interfaz.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
