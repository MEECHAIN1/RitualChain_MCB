import { createConfig, http, fallback } from 'wagmi';
import { mainnet, bsc } from 'wagmi/chains';
import { defineChain, createPublicClient } from 'viem';
import { coinbaseWallet, injected, metaMask, walletConnect } from 'wagmi/connectors';

/**
 * 🔗 การตั้งค่า RPC และเครือข่าย Ritual
 */
const PRIMARY_RPC = "https://ritual-chain--praphaprawanta.replit.app";
const LOCAL_RPC = "http://127.0.0.1:8080"; // Default Hardhat port
const PUBLIC_RPC = "https://ritual-chain--praphaprawanta.replit.app";
const WALLET_CONNECT_PROJECT_ID = 'c57ca95b47569778a828d19178114f4db188b89b763c899ba0be274e97267d96';

/**
 * 🛠️ นิยามเครือข่าย RitualChain (Chain ID: 31337)
 */
export const ritualChain = defineChain({
  id: 31337,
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
  chains: [ritualChain, mainnet, bsc],
  connectors: [
    injected(),
    metaMask(),
    coinbaseWallet({ appName: 'MeeChain' }),
    walletConnect({ projectId: "c57ca95b47569778a828d19178114f4db188b89b763c899ba0be274e97267d96" }),
  ],
  transports: {
    [ritualChain.id]: ritualTransport,
    [mainnet.id]: http(),
    [bsc.id]: http(),
  },
});

export const publicClient = createPublicClient({
  chain: ritualChain,
  transport: ritualTransport,
  batch: {
    multicall: true,
  },
});
