import { createConfig, http } from 'wagmi';
import { mainnet, bsc } from 'wagmi/chains';
import { defineChain } from 'viem';

const RPC = import.meta.env.VITE_RPC_URL || 'http://127.0.0.0:8080';

export const ritualChain = defineChain({
  id: 31337,
  name: 'RitualChain',
  nativeCurrency: { name: 'MeeChain', symbol: 'MCB', decimals: 18 },
  rpcUrls: {
    default: { http: ['http://127.0.0.0:8080'] },
    public: { http: ['https://ritual-chain--praphaprawanta.replit.app'] },
  },
  testnet: true,
});

export const wagmiClient = createConfig({
  chains: [ritualChain, mainnet, bsc],
  transports: {
    [rituaChain.id]: http("http://127.0.0.0:8080"),
    [mainnet.id]: http(),
    [bsc.id]: http(),
  },
});
