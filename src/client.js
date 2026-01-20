import { createConfig, http } from 'wagmi';
import { mainnet, bsc } from 'wagmi/chains';
import { defineChain } from 'viem';

const RPC = import.meta.env.VITE_RPC_URL || 'https://ritual-chain--praphaprawanta.replit.app';

export const ritualChain = defineChain({
  id: 1337,
  name: 'RitualChain',
  nativeCurrency: { name: 'MeeChain', symbol: 'MCB', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://ritual-chain--praphaprawanta.replit.app'] },
    public: { http: ['https://ritual-chain--praphaprawanta.replit.app'] },
  },
  testnet: true,
});

export const wagmiClient = createConfig({
  chains: [ritualChain, mainnet, bsc],
  transports: {
    [rituaChain.id]: http("https://5617d570-5529-4af4-a094-326f4dc0a7a7-00-2l6ggkxwpanxa.pike.replit.dev"),
    [mainnet.id]: http(),
    [bsc.id]: http(),
  },
});
