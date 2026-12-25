import { defineConfig } from 'vite';
import offlineBuild from './offline-build.js';

export default defineConfig({
  plugins: [offlineBuild()],
});
