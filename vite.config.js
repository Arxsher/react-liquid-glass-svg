import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The site is served from arsher.is-a.dev/liquid-glass/ in production.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/liquid-glass/' : '/',
  plugins: [react()],
}))
