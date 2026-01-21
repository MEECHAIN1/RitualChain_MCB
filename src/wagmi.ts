import { http, fallback } from 'wagmi';
import { mainnet, bsc } from 'wagmi/chains';
import { defineChain } from 'viem';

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
