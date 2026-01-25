import React from "react";
import { useAccount, useBalance, useWriteContract, useReadContract, useChainId, useConfig } from "wagmi";
import { getChainId } from "wagmi/actions";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { 
  MEE_CHAIN_SUPPLY_ADDRESS, 
  MEE_CHAIN_SUPPLY_ABI, 
  PORTAL_ABI, 
  REGISTRY_CONTRACT_ADDRESS 
} from "../constants";

export const CHAIN_ID = Number(import.meta.env.CHAIN_ID) || 13390;

export default function Dashboard() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const isCorrectNetwork = chainId === CHAIN_ID;

  const { data: balance } = useBalance({ address });

  // 1. อ่านค่า Neural Luck จาก Contract
  const { data: userLuck } = useReadContract({
    address: REGISTRY_CONTRACT_ADDRESS as `0x${string}`,
    abi: PORTAL_ABI,
    functionName: 'userLuck',
    args: [address],
  });

  const { writeContract, isPending: isSupplying } = useWriteContract();

  const handleTriggerSupply = () => {
    if (!address) return;
    writeContract({
      address: MEE_CHAIN_SUPPLY_ADDRESS as `0x${string}`,
      abi: MEE_CHAIN_SUPPLY_ABI,
      functionName: 'triggerSupply',
      args: [address],
    });
  };

  return (
    <div className="min-h-screen bg-meebot-bg text-meebot-text-primary flex flex-col items-center justify-center p-6">
      <ConnectButton />

      {isConnected && !isCorrectNetwork && (
        <div className="mt-4 p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-500 text-xs animate-pulse">
          ⚠️ กรุณาสลับเครือข่ายไปที่ RitualChain Local (31337)
        </div>
      )}

      {isConnected ? (
        <div className="mt-8 w-full max-w-md bg-meebot-surface border border-meebot-border rounded-lg p-6 shadow-2xl relative overflow-hidden">
          {/* ตกแต่งด้วยเส้น Neon เล็กๆ */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-meebot-accent to-transparent"></div>

          <h2 className="text-xl font-black text-meebot-accent mb-6 italic tracking-widest">
            NEURAL_COMMAND_CENTER
          </h2>

          <div className="space-y-4">
            {/* ข้อมูลพื้นฐาน */}
            <InfoRow label="ADDRESS" value={address} isMono />
            <InfoRow label="NETWORK_ID" value={chainId} color={isCorrectNetwork ? "text-emerald-400" : "text-red-400"} />
            <InfoRow label="MCB BALANCE" value={`${balance?.formatted || '0'} ${balance?.symbol || 'MCB'}`} />
            
            {/* ข้อมูลจาก Smart Contract */}
            <div className="pt-4 border-t border-white/5">
              <div className="flex justify-between items-center bg-black/20 p-3 rounded-lg border border-white/5">
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Neural Luck Factor</p>
                  <p className="text-lg font-black text-amber-500">{userLuck?.toString() || '0'}%</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-500 font-bold uppercase">System Status</p>
                  <p className="text-[10px] text-emerald-500 font-mono animate-pulse">● SYNCED</p>
                </div>
              </div>
            </div>

            {/* ปุ่ม Action */}
            <button
              onClick={handleTriggerSupply}
              disabled={!isConnected || !isCorrectNetwork || isSupplying}
              className={`w-full py-4 mt-4 rounded-xl font-black transition-all transform active:scale-95 flex items-center justify-center gap-2
                ${isSupplying 
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                  : 'bg-meebot-accent text-white hover:shadow-[0_0_20px_rgba(242,95,76,0.4)] hover:brightness-110'}`}
            >
              {isSupplying ? (
                <>⏳ PROCESSING RITUAL...</>
              ) : (
                <>🔥 TRIGGER SUPPLY</>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 text-center">
          <p className="text-meebot-text-secondary animate-bounce">
            กรุณาเชื่อมต่อ Wallet เพื่อเข้าสู่ระบบ Neural Link
          </p>
        </div>
      )}
    </div>
  );
}

// Component ย่อยสำหรับจัดระเบียบ Row
const InfoRow = ({ label, value, isMono = false, color = "text-white" }: any) => (
  <div className="flex flex-col">
    <span className="text-[10px] text-slate-500 font-black tracking-widest uppercase mb-1">{label}</span>
    <p className={`text-sm ${isMono ? 'break-all font-mono' : 'font-bold'} ${color}`}>{value}</p>
  </div>
);