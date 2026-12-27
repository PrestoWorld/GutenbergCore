import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: __dirname,
  base: (process.env.EDITOR_BASE || '/assets/gutenberg/'),
  plugins: [react()],
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development'),
    global: 'globalThis',
  },
  resolve: {
    dedupe: [
      'react',
      'react-dom',
      '@wordpress/private-apis',
      '@wordpress/data',
      '@wordpress/element',
      '@wordpress/blocks',
      '@wordpress/block-editor',
      '@wordpress/block-library',
      '@wordpress/components',
      '@wordpress/i18n',
      '@wordpress/hooks',
    ],
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
    hmr: false,
    ws: false,
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react/jsx-runtime',
      'react-is',
      'mousetrap',
      'mousetrap/plugins/global-bind/mousetrap-global-bind.js',
      'deepmerge',
      'equivalent-key-map',
      'fast-deep-equal',
      'highlight-words-core',
      'moment',
      'moment-timezone',
      'remove-accents',
      'requestidlecallback',
      'rungen',
      'gettext-parser',
      'postcss-prefix-selector',
      'postcss-urlrebase',
      '@wordpress/private-apis',
      '@wordpress/compose',
      '@wordpress/components',
      '@wordpress/block-editor',
      '@wordpress/block-library',
      '@wordpress/blocks',
      '@wordpress/data',
      '@wordpress/dom-ready',
      '@wordpress/element',
      '@wordpress/format-library',
      '@wordpress/hooks',
      '@wordpress/i18n',
      '@wordpress/icons',
      '@wordpress/interface',
      '@wordpress/keyboard-shortcuts',
      '@wordpress/notices',
      '@wordpress/preferences',
      '@wordpress/rich-text',
      '@wordpress/upload-media',
    ],
  },
  build: {
    // Build straight into the Bookowl public assets so the Site Editor
    // can load the bundle from /assets/gutenberg/. Keep the legacy webpack
    // assets that share this folder (emptyOutDir: false).
    outDir: path.resolve(__dirname, '../../../../../../public/assets/gutenberg'),
    emptyOutDir: false,
  },
});
