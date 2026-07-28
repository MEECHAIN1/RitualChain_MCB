import { createConfig, http } from 'wagmi';
import { mainnet, bsc } from 'wagmi/chains';
import { defineChain } from 'viem';


const RPC = import.meta.env.VITERPCURL || 'https://rpc.meechain.run.place';

export const MeeChain = defineChain({
  id: 13390,
  name: 'MeeChain Network',
  nativeCurrency: { name: 'MeeChain', symbol: 'MCB', decimals: 18 },
  rpcUrls: {
    default: { http: [RPC] },
    public: { http: [RPC] },

  },
  testnet: true,
});

export const wagmiClient = createConfig({
  chains: [MeeChain, mainnet, bsc],
  transports: {
    [MeeChain.id]: http(RPC),
    [mainnet.id]: http(),
    [bsc.id]: http("https://bsc-mainnet.nodereal.io/v1/6c575df81d8e40b999d3f667b8322e9c"),
  },
});
