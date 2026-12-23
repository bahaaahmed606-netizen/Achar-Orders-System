import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// إعداد Vite لتشغيل وبناء تطبيق React
export default defineConfig({
  plugins: [react()]
});