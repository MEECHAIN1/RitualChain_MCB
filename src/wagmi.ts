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

// 1. ดึง RPC จาก ENV หรือใช้ค่า Default จาก Replit
const PRIMARY_RPC = import.meta.env.VITE_RPC_URL || "https://ritual-chain--praphaprawanta.replit.app";

// 2. กำหนด Chain (ใช้ ID 1337 ตามที่ Hardhat Node คุณตั้งค่าไว้)
export const ritualChain = defineChain({
  id: 1337, 
  name: 'RitualChain',
  nativeCurrency: { name: 'MeeChain', symbol: 'MCB', decimals: 18 },
  rpcUrls: {
    default: { http: [PRIMARY_RPC] },
    public: { http: [PRIMARY_RPC] },
  },
  testnet: true,
});

const projectId = '9676e9389f419c839d33b5c65b53e020';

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
  chains: [ritualChain, mainnet, bsc],
  transports: {
    [ritualChain.id]: fallback([
      http(PRIMARY_RPC),               // ลำดับ 1: Replit Proxy
      http("https://rpc.meechain.io"),   // ลำดับ 2: Public RPC
      http("http://0.0.0.0:8080"), 
      http("https://ritual-chain--praphaprawanta.replit.app"),   // ลำดับ 3: Local (กรณีรันเครื่องตัวเอง)
    ], { rank: true }), 
    [mainnet.id]: http(),
    [bsc.id]: http(),
  },
});

// 4. สร้าง Public Client สำหรับการดึงข้อมูลทั่วไป (ถ้าจำเป็นต้องใช้แยก)
export const publicClient = createPublicClient({
  chain: ritualChain,
  transport: http(PRIMARY_RPC),
  batch: {
    multicall: true, // เปิดใช้งาน Multicall เพื่อลดจำนวน Request
  },
});
