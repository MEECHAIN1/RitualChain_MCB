import { createPublicClient, http, defineChain } from 'viem';
import { fallback, http } from 'viem';


export const ritualChain = defineChain({
  id: 13390,
  name: "RitualChain",
  nativeCurrency: { name: "MeeChain Coin", symbol: "MCB", decimals: 18 },
  rpcUrls: { 
    default: { http: ['https://5617d570-5529-4af4-a094-326f4dc0a7a7-00-2l6ggkxwpanxa.pike.replit.dev:3002'] } 
  },
  testnet: true,
});

const PRIMARY_RPC = import.meta.env.VITERPCURL || "https://5617d570-5529-4af4-a094-326f4dc0a7a7-00-2l6ggkxwpanxa.pike.replit.dev:3002";

// ใน config...
export const client = createPublicClient({
  chain: ritualChain,
transports: {
  [ritualChain.id]: fallback([
    http("https://5617d570-5529-4af4-a094-326f4dc0a7a7-00-2l6ggkxwpanxa.pike.replit.dev:3002"),           // ตัวเลือกที่ 1 (เร็วสุด)
    http("https://meechain.drpc.org"),        // ตัวเลือกที่ 2 (สำรอง)
    http("http://127.0.0.1:8080"),  
    http("https://ritual-chain--praphaprawanta.replit.app"),
    // ตัวเลือกที่ 3 (Local)
  ], { rank: true }), // rank: true จะช่วยเช็คและเลือกตัวที่ตอบสนองดีที่สุดให้
},
  batch: {
    multicall: true, 
  }, 
});