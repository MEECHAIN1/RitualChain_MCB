import { createConfig, http, fallback } from 'wagmi';
import { ritualChain, mainnet } from 'wagmi/chains';
import { defineChain, createPublicClient } from 'viem';
import { coinbaseWallet, injected, metaMask } from 'wagmi/connectors';

/**
 * 🔗 การตั้งค่า RPC และเครือข่าย Ritual
 */
const PRIMARY_RPC = 'https://5617d570-5529-4af4-a094-326f4dc0a7a7-00-2l6ggkxwpanxa.pike.replit.dev:3002';
const LOCAL_RPC = "http://127.0.0.1:8080"; // Default Hardhat port
const PUBLIC_RPC = 'https://ritual-chain--praphaprawanta.replit.app';
const WALLET_CONNECT_PROJECT_ID ='c57ca95b47569778a828d19178114f4db188b89b763c899ba0be274e97267d96';

/**
 * 🛠️ นิยามเครือข่าย RitualChain (Chain ID: 31337)
 */
export const ritualChain = defineChain({
  id: 13390,
  name: 'RitualChain',
  nativeCurrency: { 
    name: 'MeeChain', 
    symbol: 'MCB', 
    decimals: 18 
  },
  rpcUrls: {
    default: { http: [PRIMARY_RPC] },
    public: { http: [PRIMARY_RPC] },
  },
  testnet: true,
});

const ritualTransport = fallback([
  http(PRIMARY_RPC),
  http(LOCAL_RPC),
  http(PUBLIC_RPC),
], { rank: true });

/**
 * 📦 Wagmi Config
 */
export const config = createConfig({
  chains: [ritualChain],
  connectors: [
    injected(),
    metaMask(),
    coinbaseWallet({ appName: 'MeeChain' }),
  ],
  transports: {
    [ritualChain.id]: ritualTransport,
    [mainnet.id]: http(),
  },
});

export const publicClient = createPublicClient({
  chain: ritualChain,
  transport: ritualTransport,
  batch: {
    multicall: true,
  },
});
