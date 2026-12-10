import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import {apiPlugin} from './vite-api-plugin';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', 'AI_GATEWAY_API_KEY');
  if (env.AI_GATEWAY_API_KEY) process.env.AI_GATEWAY_API_KEY ??= env.AI_GATEWAY_API_KEY;
  return {
    envPrefix: ['VITE_GUIDE_', 'VITE_API_URL', 'VITE_TRAIL_ANALYTICS', 'VITE_GOOGLE_MAPS_EMBED_KEY'],
    plugins: [react(), tailwindcss(), apiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
// build config added for Railway
