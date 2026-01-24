import { createConfig, http, fallback } from 'wagmi';
import { mainnet, bsc } from 'wagmi/chains';
import { defineChain, createPublicClient } from 'viem';

/**
 * 🔗 การตั้งค่า RPC และเครือข่าย Ritual
 * แก้ไขจาก 127.0.0.0 เป็น 127.0.0.1 (Localhost ที่ถูกต้อง)
 */
const PRIMARY_RPC = import.meta.env.VITE_RPC_URL || "https://ritual-chain--praphaprawanta.replit.app";
const LOCAL_RPC = "http://127.0.0.1:8080"; // แก้ไข IP เป็น 127.0.0.1
const PUBLIC_RPC = "https://rpc.meechain.io";

/**
 * 🛠️ นิยามเครือข่าย RitualChain (Chain ID: 31337)
 * ตรงตามการตั้งค่าใน Hardhat Node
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

/**
 * 🚀 ระบบ Fallback Transport
 * จะทำการตรวจสอบความเร็ว (Rank) และสลับ Node ให้อัตโนมัติหากตัวใดตัวหนึ่งล่ม
 */
const ritualTransport = fallback([
  http(PRIMARY_RPC), // อันดับ 1: Replit Proxy
  http(LOCAL_RPC),   // อันดับ 2: Local Node (Port 8080)
  http(PUBLIC_RPC),  // อันดับ 3: Public RPC
], { rank: true });

/**
 * 📦 Wagmi Config
 * สำหรับใช้งานกับ Hooks เช่น useAccount, useContractWrite
 */
export const config = createConfig({
  chains: [ritualChain, mainnet, bsc],
  transports: {
    [ritualChain.id]: ritualTransport,
    [mainnet.id]: http(),
    [bsc.id]: http(),
  },
});

/**
 * 🔍 Viem Public Client
 * สำหรับการดึงข้อมูลจาก Blockchain โดยตรง (เช่น getBlockNumber, readContract)
 */
export const publicClient = createPublicClient({
  chain: ritualChain,
  transport: ritualTransport,
  batch: {
    multicall: true, // เปิดใช้งาน Multicall เพื่อลดจำนวน Network Request
  },
});