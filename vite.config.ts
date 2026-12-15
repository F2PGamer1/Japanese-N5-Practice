import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages project-site base path.
  base: '/Japanese-N5-Practice/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2022'
  }
});
