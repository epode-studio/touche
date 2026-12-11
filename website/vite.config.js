import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// base is the GitHub project-pages path (https://epode-studio.github.io/touche/).
export default defineConfig({ plugins: [react()], base: '/touche/' });
