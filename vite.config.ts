import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';
import path from 'node:path';

export default defineConfig(({ mode }) => ({
  // 生产构建部署到 GitHub Pages 子路径（仓库名）；本地开发仍用根路径，不影响 localhost:5173
  base: mode === 'production' ? process.env.PAGES_BASE || '/-/' : '/',
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  plugins: [react(), tsconfigPaths()],
  server: { port: 5173, host: true },
}));
