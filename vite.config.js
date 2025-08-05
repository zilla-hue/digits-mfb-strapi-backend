import { defineConfig } from 'vite';

export default defineConfig({
  css: {
    postcss: {
      plugins: [], // Explicitly set an empty array for PostCSS plugins
    },
  },
});
