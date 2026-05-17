import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',          // Electron 加载本地文件需要相对路径
  server: { port: 5173 },
  build: { outDir: 'dist' },
})
