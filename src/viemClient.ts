import { createPublicClient, http, defineChain } from 'viem';
import { fallback, http } from 'viem';


export const ritualChain = defineChain({
  id: 31337,
  name: "RitualChain",
  nativeCurrency: { name: "MeeChain Coin", symbol: "MCB", decimals: 18 },
  rpcUrls: { 
    default: { http: ["https://ritual-chain--praphaprawanta.replit.app"] } 
  },
  testnet: true,
});

const PRIMARY_RPC = import.meta.env.VITERPCURL || "https://ritual-chain--praphaprawanta.replit.app";

// ใน config...
export const client = createPublicClient({
  chain: ritualChain,
transports: {
  [ritualChain.id]: fallback([
    http("https://rpc.meechain.io"),           // ตัวเลือกที่ 1 (เร็วสุด)
    http("https://meechain.drpc.org"),        // ตัวเลือกที่ 2 (สำรอง)
    http("http://127.0.0.0:8080"),  
    http("https://ritual-chain--praphaprawanta.replit.app"),
    // ตัวเลือกที่ 3 (Local)
  ], { rank: true }), // rank: true จะช่วยเช็คและเลือกตัวที่ตอบสนองดีที่สุดให้
},
  batch: {
    multicall: true, 
  }, 
});