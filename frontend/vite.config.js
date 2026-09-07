import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5175,
    open: false,
    allowedHosts: ['tecnianova.site', 'www.tecnianova.site'],
  },
  preview: {
    allowedHosts: ['tecnianova.site', 'www.tecnianova.site'],
  },
});
