import { defineConfig } from 'vite'; import react from '@vitejs/plugin-react';
// base relativa: funciona en https://usuario.github.io/repo/ sin conocer el nombre del repo
export default defineConfig({ plugins: [react()], base: './' });
