import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/Understanding-Is-All-You-Need/' : '/',
  plugins: [react(), tailwindcss()],
}));
