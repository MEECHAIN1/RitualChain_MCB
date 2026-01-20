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
      nodePolyfills({ globals: { Buffer: true, global: true, process: true } })
    ],
    server: {
      host: true,
      port: 5000,
      strictPort: true,
      allowedHosts: ['.replit.dev', '.replit.app'],
      watch: {
        ignored: [
          '**/node_modules/**',
          '**/.local/**',
          '**/.cache/**',
          '**/dist/**',
          '**/.pnpm/**'
        ],
      },
    },
    optimizeDeps: {
      esbuildOptions: {
        define: {
          global: 'globalThis'
        }
      },
      include: ['buffer', 'process', 'react', 'react-dom', 'wagmi', 'viem'],
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
        '@constants': path.resolve(__dirname, 'src/constants'),
        '@abi': path.resolve(__dirname, 'src/abi'),
        '@utils': path.resolve(__dirname, 'src/utils'),
        '@components': path.resolve(__dirname, 'src/components'),
      }
    },
    build: {
      sourcemap: false,           // ปิดเพื่อประหยัด RAM
      minify: 'esbuild',
      reportCompressedSize: false, // ลดภาระ CPU/RAM
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            if (id.includes('node_modules')) {
              if (
                id.includes('@safe-global') ||
                id.includes('@coinbase') ||
                id.includes('wallet-sdk')
              ) {
                return 'wallet-sdk';
              }
              return 'vendor';
            }
          }
        }
      }
    }
  };
});
