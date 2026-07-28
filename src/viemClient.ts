import { createPublicClient, http, defineChain, fallback } from 'viem';

const PRIMARY_RPC = (import.meta as any).env?.VITERPCURL || "https://rpc.meechain.run.place";

export const MeeChain = defineChain({
  id: 13390,
  name: "MeeChain",
  nativeCurrency: { name: "MeeChain", symbol: "MCB", decimals: 18 },
  rpcUrls: { 
    default: { http: [PRIMARY_RPC] },
    public: { http: [PRIMARY_RPC] },
  },
  testnet: true,
});

export const client = createPublicClient({
  chain: MeeChain,
  transport: fallback([
    http(PRIMARY_RPC),
    http("https://rpc.meechain.run.place"),
  ], { rank: true }),
});
