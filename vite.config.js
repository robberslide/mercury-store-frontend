import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuración del servidor de desarrollo y del build de producción.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, open: true }
});
