import { defineConfig } from 'vite';

export default defineConfig({
  esbuild: {
    jsx: 'transform',
    jsxFactory: 'React.createElement',
    jsxFragment: 'React.Fragment',
    jsxDev: false
  },
  server: {
    host: '127.0.0.1',
    port: 5500,
    strictPort: false
  },
  preview: {
    host: '127.0.0.1',
    port: 5500,
    strictPort: false
  }
});
