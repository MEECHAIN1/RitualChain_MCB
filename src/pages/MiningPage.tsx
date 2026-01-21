import React, { useRef } from "react";
import { useTranslation } from "../utils/TranslationProvider";
import { useCelebration } from "../context/CelebrationContext";
import { useAccount, useConnect, useWriteContract } from "wagmi";
import { useMining } from "../context/MiningContext";
import { parseAbi } from 'viem';

// --- Configuration ---
const MINING_CONTRACT_ADDRESS = import.meta.env.VITE_MEEBOTMINING_ADDRESS;
const MINING_ABI = parseAbi([
  'function startMining() external',
  'function claim() external',
  'function pendingRewards(address _user) view returns (uint256)',
  'function miners(address _user) view returns (uint256, uint256, bool)'
]);

const MiningPage: React.FC = () => {
  const { t } = useTranslation();
  const { triggerCelebration } = useCelebration();
  const { address, isConnected } = useAccount();
  const { connectAsync, connectors } = useConnect();
  const { isMining, minedAmount, hashRate, logs, setIsMining, setLogs } = useMining();
  
  const logsRef = useRef<HTMLDivElement>(null);

  // Wagmi Hook สำหรับเขียนข้อมูลลง Blockchain
  const { writeContract, isPending: isTxPending } = useWriteContract();

  // 🎁 ฟังก์ชัน Claim เหรียญจาก Contract จริง
  const handleClaimTokens = () => {
    if (!isConnected || !address) return triggerCelebration("⚠️ Connect Wallet First!");
    
    writeContract({
      address: MINING_CONTRACT_ADDRESS as `0x${string}`,
      abi: MINING_ABI,
      functionName: 'claim',
      account: address,
      chain: undefined
    }, {
      onSuccess: () => {
        triggerCelebration("💰 Claim Successful!");
        setLogs(prev => [`[Blockchain] Reward claimed successfully!`, ...prev]);
      },
      onError: (err) => {
        console.error(err);
        triggerCelebration("❌ Claim Failed!");
      }
    });
  };

  // ⛏️ ฟังก์ชันเริ่ม/หยุดขุด (เชื่อม Blockchain)
  const toggleMining = async () => {
    if (!isConnected) {
      triggerCelebration("⚠️ Connect Wallet First!");
      try {
        await connectAsync({ connector: connectors[0] });
      } catch (e) { console.error(e); }
      return;
    }

    if (!isMining) {
      // เรียกฟังก์ชัน startMining ใน Contract
      writeContract({
        address: MINING_CONTRACT_ADDRESS as `0x${string}`,
        abi: MINING_ABI,
        functionName: 'startMining',
        account: address,
        chain: undefined
      }, {
        onSuccess: () => {
          setIsMining(true);
          triggerCelebration("⛏️ Ritual Started!");
          setLogs(prev => [`[Blockchain] Mining protocol initiated on-chain...`, ...prev]);
        }
      });
    } else {
      setIsMining(false);
      setLogs(prev => [`[System] Local mining halted.`, ...prev]);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-4 md:py-8 min-h-[calc(100vh-80px)] flex flex-col justify-center px-4">
      {/* Header Section */}
      <header className="text-center mb-8 animate-slide-in-down">
        <h2 className="text-3xl md:text-5xl font-bold text-meebot-text-primary mb-2 flex justify-center items-center gap-3">
          <span className={isMining ? "animate-spin" : ""}>⛏️</span> {t("mining.title")}
        </h2>
        <p className="text-meebot-text-secondary max-w-lg mx-auto text-sm md:text-base">
          {t("mining.desc")}
        </p>
      </header>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        
        {/* Left: Control Panel */}
        <div className="bg-meebot-surface border border-meebot-border rounded-2xl p-6 shadow-2xl flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <span className="text-meebot-text-secondary text-xs font-bold uppercase tracking-widest">{t("mining.status")}</span>
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${isMining ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'bg-red-500/10 text-red-400 border-red-500/30'}`}>
              <span className={`w-2 h-2 rounded-full ${isMining ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></span>
              {isMining ? "ACTIVE" : "IDLE"}
            </div>
          </div>

          <div className="mb-6 text-center py-8 border-2 border-dashed border-meebot-border rounded-xl bg-meebot-bg/30 relative overflow-hidden">
            <img src="/images/logo.png" className={`w-24 h-24 mx-auto mb-4 object-contain ${isMining ? 'animate-bounce' : 'grayscale'}`} alt="Logo" />
            <span className="block text-meebot-text-secondary text-sm mb-1">{t("mining.hashrate")}</span>
            <span className="text-3xl font-mono font-bold text-meebot-accent">{hashRate.toFixed(2)} MH/s</span>
          </div>

          <div className="bg-black/40 p-4 rounded-lg border border-meebot-border font-mono mb-6">
            <div className="flex justify-between items-center text-white">
              <span className="text-2xl">{minedAmount.toFixed(6)}</span>
              <span className="text-xs text-meebot-accent font-bold">MCB</span>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={toggleMining}
              disabled={isTxPending}
              className={`w-full py-4 rounded-xl font-bold transition-all active:scale-95 flex items-center justify-center gap-2 ${
                isMining ? "bg-red-500 text-white shadow-lg" : "bg-meebot-accent text-white shadow-lg"
              }`}
            >
              {isTxPending ? "⏳ PROCESSING..." : isMining ? `🛑 ${t("mining.stop")}` : `⚡ ${t("mining.start")}`}
            </button>

            <button
              onClick={handleClaimTokens}
              disabled={minedAmount <= 0 || isTxPending}
              className={`w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                minedAmount > 0 ? "bg-green-500 text-white" : "bg-gray-700 text-gray-400 cursor-not-allowed"
              }`}
            >
              💰 {isTxPending ? "WAITING..." : "CLAIM MCB"}
            </button>
          </div>
        </div>

        {/* Right: Terminal Log */}
        <div className="bg-black border border-meebot-border rounded-2xl p-6 font-mono text-xs text-green-400 h-[450px] relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-8 bg-meebot-surface border-b border-meebot-border flex items-center px-4 gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
            <span className="ml-2 text-[10px] text-meebot-text-secondary">ritual_miner_v2.0_stable</span>
          </div>
          
          <div className="mt-8 h-full overflow-y-auto custom-scrollbar pb-10" ref={logsRef}>
            {logs.map((log, i) => (
              <div key={i} className="mb-1 leading-relaxed opacity-90 animate-fade-in">
                <span className="text-green-800">[{new Date().toLocaleTimeString()}]</span> {log}
              </div>
            ))}
            {isMining && <div className="inline-block w-2 h-4 bg-green-500 animate-pulse align-middle ml-1"></div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MiningPage;