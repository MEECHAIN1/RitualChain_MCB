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
      host: true,        // หรือใช้ '0.0.0.0' เพื่อให้ Replit เชื่อมต่อได้
      port: 4173,        // พอร์ตที่ Replit คาดหวัง
      strictPort: true,  // ป้องกัน Vite สลับไปพอร์ตอื่นถ้า 4173 ไม่ว่าง
      allowedHosts: ['.replit.app', '.replit.dev']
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
      'process.env.VITE_NFT_ADDRESS': JSON.stringify(env.VITE_NFT_ADDRESS),
      'process.env.VITE_MCB_TOKEN_ADDRESS': JSON.stringify(env.VITE_MCB_TOKEN_ADDRESS),
      'process.env.VITE_NEONOVAPORTAL_ADDRESS': JSON.stringify(env.VITE_NEONOVAPORTAL_ADDRESS),
      'process.env.VITE_MEEBOTMINING_ADDRESS': JSON.stringify(env.VITE_MEEBOTMINING_ADDRESS),
      'process.env.VITE_REPL_ID': JSON.stringify(env.VITE_REPL_ID),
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