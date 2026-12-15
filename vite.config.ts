import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const isAndroid = env.APP_TARGET === 'android';
  return {
    // Relative asset paths are required inside the Capacitor Android WebView.
    // GitHub Pages continues to use its project-site base path.
    base: isAndroid ? './' : '/Japanese-N5-Practice/',
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      sourcemap: false,
      target: 'es2022'
    }
  };
});
