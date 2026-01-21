import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from "vite-tsconfig-paths";
import { nodePolyfills } from 'vite-plugin-node-polyfills';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  
  return {
    plugins: [
      react(),
      tsconfigPaths(),
      nodePolyfills({
        globals: { Buffer: true, global: true, process: true }
      }),
    ],
    server: {
      host: true,
      port: 5000,
      strictPort: true,
      allowedHosts: [
        '5617d570-5529-4af4-a094-326f4dc0a7a7-00-2l6ggkxwpanxa.pike.replit.dev',
        '.replit.dev', 
        '.replit.app'
      ],
      watch: {
        ignored: [
          '**/node_modules/**',
          '**/.local/**',
          '**/.cache/**',
          '**/dist/**',
          '**/.pnpm/**'
        ]
      },
    },
preview: {
    host: '0.0.0.0',
    port: 4173,
    strictPort: true,
    allowedHosts: ['.replit.dev', '.replit.app']
  },
    optimizeDeps: {
      esbuildOptions: {
        define: {
          global: 'globalThis'
        }
      },
      include: ['buffer', 'process', 'react', 'react-dom', 'wagmi', 'viem']
    },
    define: {
      'process.env': env,
      'global': 'globalThis'
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src')
      }
    },
    build: {
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            if (id.includes('node_modules')) {
              if (id.includes('@reown') || id.includes('@rainbow-me') || id.includes('wagmi')) {
                return 'wallet-vendor';
              }
              return 'vendor';
            }
          }
        }
      }
    }
  }; // ปิด Return Object
});