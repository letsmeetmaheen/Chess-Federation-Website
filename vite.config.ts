import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: /^(@?[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)?)@[0-9.]+$/,
        replacement: '$1',
      },
    ],
  },
});