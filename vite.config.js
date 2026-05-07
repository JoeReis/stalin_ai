import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// For GitHub Pages project sites (e.g. https://USER.github.io/REPO/),
// set BASE_PATH=/REPO/ in the environment. The included GitHub Action
// does this automatically using the repository name.
//
// For user/org pages (USER.github.io) or a custom domain, leave as '/'.
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || '/',
});
