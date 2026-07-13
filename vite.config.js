import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Build each standalone HTML document as a Vite entry point. This keeps the
// existing .html navigation URLs working in the deployed site.
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        home: resolve(__dirname, 'index.html'),
        gallery: resolve(__dirname, 'gallery.html'),
        product: resolve(__dirname, 'product.html'),
        admin: resolve(__dirname, 'admin.html'),
        // These are loaded as classic scripts by the existing pages. Declaring
        // them as entries ensures Vite copies them into dist as well.
        products: resolve(__dirname, 'products.js'),
        main: resolve(__dirname, 'main.js'),
        tracker: resolve(__dirname, 'tracker.js'),
        'supabase-config': resolve(__dirname, 'supabase-config.js'),
        'core-store': resolve(__dirname, 'core-store.js'),
      },
      output: {
        entryFileNames: '[name].js',
      },
    },
  },
});
