import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative asset paths: the built site works under any GitHub Pages sub-path
  // (https://<user>.github.io/<repo>/) without knowing the repo name.
  base: './',
  plugins: [vue()],
})
