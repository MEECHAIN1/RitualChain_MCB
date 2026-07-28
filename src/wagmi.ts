import { createConfig, http, fallback } from 'wagmi';
import { ritualChain, mainnet } from 'wagmi/chains';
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

import { coinbaseWallet, injected, metaMask } from 'wagmi/connectors';

/**
 * 🔗 การตั้งค่า RPC และเครือข่าย Ritual
 */
const PRIMARY_RPC = 'https://rpc.meechain.run.place';
const LOCAL_RPC = "http://127.0.0.1:8545"; // Default Hardhat port
const PUBLIC_RPC = 'https://rpc.meechain.run.place';
const WALLET_CONNECT_PROJECT_ID ='b0d81328f8ab0541fdede7db9ff25cb1';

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
  fees: {
    defaultPriorityFee: BigInt(1000000000), // 1 gwei
  }
});


const projectId = (import.meta as any).env?.VITE_WALLETCONNECT_ID || 'b0d81328f8ab0541fdede7db9ff25cb1';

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


// Alias สำหรับ backward compatibility
export const ritualChain = MeeChain;

// 4. สร้าง Public Client
export const publicClient = createPublicClient({
  chain: MeeChain,
  transport: http(PRIMARY_RPC),

export const publicClient = createPublicClient({
  chain: ritualChain,
  transport: ritualTransport,

  batch: {
    multicall: true,
  },
});
