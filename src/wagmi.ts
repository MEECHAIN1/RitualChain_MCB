import { createConfig, http, fallback } from 'wagmi';
import { mainnet, bsc } from 'wagmi/chains';
import { defineChain, createPublicClient } from 'viem';
import { connectorsForWallets } from '@rainbow-me/rainbowkit';
import {
  metaMaskWallet,
  trustWallet,
  walletConnectWallet,
  coinbaseWallet,
  okxWallet,
  bitgetWallet,
  gateWallet,
  phantomWallet,
  rainbowWallet,
  ledgerWallet,
} from '@rainbow-me/rainbowkit/wallets';

// 1. ดึง RPC จาก ENV หรือใช้ค่า Default
const PRIMARY_RPC = (import.meta as any).env?.VITERPCURL || "https://rpc.meechain.run.place";

// 2. กำหนด Chain (ใช้ ID 13390 ตาม RitualChain)
export const MeeChain = defineChain({
  id: 13390, 
  name: 'MeeChain Network',
  nativeCurrency: { name: 'MeeChain', symbol: 'MCB', decimals: 18 },
  rpcUrls: {
    default: { http: [PRIMARY_RPC] },
    public: { http: [PRIMARY_RPC] },
  },
  testnet: true,
  fees: {
    defaultPriorityFee: BigInt(1000000000), // 1 gwei
  }
});

const projectId = (import.meta as any).env?.VITE_WALLETCONNECT_ID || 'c57ca95b47569778a828d19178114f4db188b89b763c899ba0be274e97267d96';

const connectors = connectorsForWallets(
  [
    {
      groupName: 'Recommended',
      wallets: [
        metaMaskWallet,
        trustWallet,
        walletConnectWallet,
        coinbaseWallet,
        okxWallet,
      ],
    },
    {
      groupName: 'Others',
      wallets: [
        bitgetWallet,
        gateWallet,
        phantomWallet,
        rainbowWallet,
        ledgerWallet,
      ],
    },
  ],
  {
    appName: 'MeeChain',
    projectId,
  }
);

// 3. ตั้งค่า Wagmi Config
export const config = createConfig({
  connectors,
  chains: [MeeChain, mainnet, bsc],
  transports: {
    [MeeChain.id]: fallback([
      http(PRIMARY_RPC),
      http("https://rpc.meechain.run.place"),
    ], { rank: true }), 
    [mainnet.id]: http(),
    [bsc.id]: http(),
  },
});

// Alias สำหรับ backward compatibility
export const ritualChain = MeeChain;

// 4. สร้าง Public Client
export const publicClient = createPublicClient({
  chain: MeeChain,
  transport: http(PRIMARY_RPC),
  batch: {
    multicall: true,
  },
});
