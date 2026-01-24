import { createConfig, http, fallback } from 'wagmi';
import { mainnet, bsc } from 'wagmi/chains';
import { defineChain, createPublicClient } from 'viem';
import { coinbaseWallet, injected, metaMask, walletConnect } from 'wagmi/connectors';

/**
 * 🔗 การตั้งค่า RPC และเครือข่าย Ritual
 */
const PRIMARY_RPC = "https://ritual-chain--praphaprawanta.replit.app";
const LOCAL_RPC = "http://127.0.0.1:8545"; // Default Hardhat port
const PUBLIC_RPC = "https://rpc.meechain.io";
const WALLET_CONNECT_PROJECT_ID = '3fcc6b4468bd93359a0d2913f019d185';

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
    walletConnect({ projectId: WALLET_CONNECT_PROJECT_ID }),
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
