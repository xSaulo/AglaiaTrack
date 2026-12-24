import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// base debe coincidir con el nombre del repo para GitHub Pages
export default defineConfig({
  plugins: [vue()],
  base: '/AglaiaTrack/',
})
