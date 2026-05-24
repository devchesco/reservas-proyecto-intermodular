/*
 * Configuracion de Vite para el frontend.
 * Vite es la herramienta que arranca el servidor de desarrollo y compila la app
 * React con tiempos de recarga muy rapidos.
 */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})
