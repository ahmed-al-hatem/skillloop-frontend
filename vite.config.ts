import { rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'exclude-disabled-mock-worker',
      apply: 'build',
      async writeBundle({ dir }) {
        if (dir && loadEnv(mode, process.cwd()).VITE_USE_MOCKS !== 'true') {
          await rm(resolve(dir, 'mockServiceWorker.js'), { force: true });
        }
      },
    },
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // The libraries every page needs, in their own chunk: its hash only changes when a
            // library is upgraded, so browsers keep it across deploys. Without this they land in a
            // shared chunk with app code (named after whichever module came first, e.g. FactIcon).
            {
              name: 'vendor',
              test: /node_modules[\\/](react-router|@tanstack[\\/](query-core|react-query)|axios|react-hook-form|@hookform|tailwind-merge|clsx)[\\/]/,
            },
          ],
        },
      },
    },
  },
}));
