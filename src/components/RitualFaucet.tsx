import React, { useState } from 'react';
import { useAccount, useChainId } from 'wagmi';
import { createWalletClient, http, parseEther, type Chain } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { MeeChain } from '../wagmi';

const FUNDER_KEY = (import.meta as any).env?.VITE_API_KEY as string | undefined;

export const MeeChainFaucet = () => {
  const { address } = useAccount();
  const chainId = useChainId();
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);

  const handleFaucet = async () => {
    if (!address) return;

    if (chainId !== MeeChain.id) {
      alert("กรุณาสลับเครือข่ายไปที่ MeeChain Network ก่อน");
      return;
    }

    if (!FUNDER_KEY) {
      alert("ไม่พบ Funder Key กรุณาตั้งค่า VITE_API_KEY ใน Secrets");
      return;
    }

    setLoading(true);
    try {
      const funderAccount = privateKeyToAccount(FUNDER_KEY as `0x${string}`);

      const rpcUrl = MeeChain.rpcUrls.default.http[0];

      const funderClient = createWalletClient({
        account: funderAccount,
        chain: MeeChain as Chain,
        transport: http(rpcUrl),
      });

      const hash = await funderClient.sendTransaction({
        to: address,
        value: parseEther('10'),
        kzg: undefined,
      } as any);

      setTxHash(hash);
      alert("✅ 10 MCB ถูกส่งเข้ากระเป๋าคุณแล้ว!");
    } catch (error: any) {
      console.error('Faucet Error:', error);
      alert(`Faucet พัง: ${error.message}\n\nคำแนะนำ: ตรวจสอบว่าเครือข่าย MeeChain ออนไลน์อยู่และคุณเชื่อมต่อ RPC URL ที่ถูกต้อง`);
    } finally {
      setLoading(false);
    }
  };

  if (!address) return null;

  return (
    <div className="p-6 mt-6 border-2 rounded-2xl bg-slate-900/50 backdrop-blur-md border-[--neon-gold]/20">
      <h3 className="text-xl font-bold mb-1 text-[--neon-gold]">🚰 MeeChain Faucet</h3>
      <p className="mb-6 text-sm text-slate-400">รับ MCB สำหรับทดสอบบน MeeChain Network</p>

      <button 
        onClick={handleFaucet} 
        disabled={loading}
        className="w-full sm:w-auto px-8 py-3 rounded-xl font-black text-black bg-[--neon-gold] hover:brightness-110 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(255,204,0,0.3)]"
      >
        {loading ? 'โอนเหรียญ...' : 'GET 10 MCB'}
      </button>

      {txHash && (
        <div className="mt-4 text-[10px] font-mono break-all bg-black/40 p-3 rounded-lg border border-green-500/30 text-green-400">
          HASH: {txHash}
        </div>
      )}
    </div>
  );
};

export default MeeChainFaucet;
