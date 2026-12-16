import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Ścieżki względne: ta sama paczka działa pod 21vsn.github.io/planer-posilkow/,
  // pod inną nazwą repo i lokalnie w `npm run preview`.
  base: './',
  plugins: [react()],
})
