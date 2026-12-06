import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Store backend (login, checkout, orders) — same-origin in dev so the session cookie works.
      '/api': {
        target: 'https://ivanascrapper.lootmarket.store',
        changeOrigin: true,
        secure: true,
        // Drop any Domain= on Set-Cookie so the browser stores the cookie for localhost.
        cookieDomainRewrite: '',
      },
    },
  },
})
