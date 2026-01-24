import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

// เส้นทางไฟล์ Config ที่ได้จากการ Deploy ผ่าน Hardhat
const ARTIFACT_PATH = '/artifacts/meebot-master-config.json';

export default function App() {
  const [account, setAccount] = useState(null);
  const [config, setConfig] = useState(null);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  
  // สถานะข้อมูลจากบล็อกเชน
  const [balances, setBalances] = useState({ 
    mcb: '0', 
    nft: '0', 
    pending: '0',
    luck: '0'
  });

  // 1. โหลดข้อมูลสัญญา (Address & ABI)
  useEffect(() => {
    fetch(ARTIFACT_PATH)
      .then(res => res.json())
      .then(data => setConfig(data))
      .catch(() => setStatus('⚠️ โปรดรันสคริปต์ Deploy ก่อนใช้งานหน้าเว็บ'));
  }, []);

  // 2. เชื่อมต่อกระเป๋าเงิน (MetaMask)
  const connectWallet = async () => {
    if (!window.ethereum) return alert('กรุณาติดตั้ง MetaMask');
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      setAccount(accounts[0]);
      refreshData(accounts[0], provider);
    } catch (err) {
      setStatus('การเชื่อมต่อล้มเหลว');
    }
  };

  // 3. ดึงข้อมูลล่าสุดจาก Smart Contracts
  const refreshData = async (userAddr, provider) => {
    if (!config) return;
    try {
      const mcbContract = new ethers.Contract(config.contracts.mcb.address, config.contracts.mcb.abi, provider);
      const nftContract = new ethers.Contract(config.contracts.portal.address, config.contracts.portal.abi, provider);

      // ดึงข้อมูลพร้อมกัน (Parallel) เพื่อความเร็ว
      const [mcbBal, nftBal, pending, luck] = await Promise.all([
        mcbContract.balanceOf(userAddr),
        nftContract.balanceOf(userAddr),
        mcbContract.pendingRewards(userAddr),
        nftContract.userLuck(userAddr)
      ]);

      setBalances({
        mcb: ethers.formatEther(mcbBal),
        nft: nftBal.toString(),
        pending: ethers.formatEther(pending),
        luck: luck.toString()
      });
    } catch (e) {
      console.error("Data Refresh Error:", e);
    }
  };

  // --- ฟังก์ชัน MINT NFT (Summon Ritual) ---
  const summonNFT = async () => {
    if (!account || !config) return;
    setLoading(true);
    setStatus('🔮 เริ่มพิธีกรรมอัญเชิญ NFT...');
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      const mcb = new ethers.Contract(config.contracts.mcb.address, config.contracts.mcb.abi, signer);
      const portal = new ethers.Contract(config.contracts.portal.address, config.contracts.portal.abi, signer);

      const price = await portal.SUMMON_PRICE();
      const allowance = await mcb.allowance(account, config.contracts.portal.address);
      
      // ขั้นตอนที่ 1: ตรวจสอบการอนุญาตใช้เหรียญ (Approve)
      if (allowance < price) {
        setStatus('🔐 ขั้นตอนที่ 1: อนุมัติการใช้เหรียญ MCB...');
        const approveTx = await mcb.approve(config.contracts.portal.address, price);
        await approveTx.wait();
        setStatus('✅ อนุมัติสำเร็จ! กำลังเริ่มอัญเชิญ...');
      }

      // ขั้นตอนที่ 2: เรียกฟังก์ชัน summon
      setStatus('🌌 ขั้นตอนที่ 2: กำลังเปิดพอร์ทัล Neonova...');
      const tx = await portal.summon(1); 
      await tx.wait();

      setStatus('🎊 อัญเชิญสำเร็จ! หุ่นยนต์ตัวใหม่ถูกบรรจุลงในคลังของคุณแล้ว');
      refreshData(account, provider);
    } catch (err) {
      setStatus(`❌ ล้มเหลว: ${err.reason || err.message}`);
    }
    setLoading(false);
  };

  // --- ฟังก์ชัน STAKE/MINING (Start & Claim) ---
  const handleMining = async (actionType) => {
    if (!account || !config) return;
    setLoading(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const mcb = new ethers.Contract(config.contracts.mcb.address, config.contracts.mcb.abi, signer);
      
      let tx;
      if (actionType === 'START') {
        setStatus('⛏️ กำลังเปิดระบบขุดอัตโนมัติ...');
        tx = await mcb.startMining("MeeBot Activated!");
      } else {
        setStatus('💰 กำลังกดรับรางวัลที่ขุดได้...');
        tx = await mcb.claim();
      }
      
      await tx.wait();
      setStatus(`✅ ดำเนินการ ${actionType} สำเร็จแล้ว!`);
      refreshData(account, provider);
    } catch (err) {
      setStatus(`❌ ข้อผิดพลาด: ${err.reason || err.message}`);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 p-6 md:p-12 font-sans selection:bg-[#ff8906]/30">
      <div className="max-w-5xl mx-auto">
        
        {/* Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-center mb-16 gap-6">
          <div className="text-center md:text-left">
            <h1 className="text-5xl font-black text-[#ff8906] tracking-tighter">MEEBOT RITUAL</h1>
            <p className="text-slate-500 font-mono text-xs mt-2 uppercase tracking-[0.4em]">Protocol Node: 31337 Active</p>
          </div>
          <button 
            onClick={connectWallet} 
            className={`px-8 py-3 rounded-2xl font-black transition-all shadow-xl ${account ? 'bg-emerald-600' : 'bg-[#ff8906] hover:scale-105 active:scale-95'}`}
          >
            {account ? `${account.slice(0,6)}...${account.slice(-4)}` : 'CONNECT WALLET'}
          </button>
        </header>

        {/* Global Status Message */}
        {status && (
          <div className="mb-10 p-5 bg-slate-900 border-l-4 border-orange-500 rounded-r-2xl text-orange-400 font-bold animate-pulse shadow-lg flex items-center gap-3">
            <span className="text-xl">📡</span> {status}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          
          {/* Section 1: NFT SUMMONING (The Ritual) */}
          <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-[3rem] shadow-2xl backdrop-blur-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 text-9xl">🤖</div>
            
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black tracking-tight">Summon NFT</h2>
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Luck Meter</span>
                <span className="text-xl font-black text-cyan-400">{balances.luck}/100</span>
              </div>
            </div>

            <div className="bg-[#0f172a] aspect-square rounded-[2rem] mb-8 flex items-center justify-center border border-slate-800 relative group-hover:border-[#ff8906]/50 transition-colors">
              <span className="text-9xl animate-pulse group-hover:scale-110 transition-transform duration-700">🤖</span>
              <div className="absolute bottom-6 bg-slate-900/80 px-4 py-1 rounded-full border border-slate-700 text-[10px] font-bold">
                Owned: {balances.nft} NVP
              </div>
            </div>

            <button 
              onClick={summonNFT}
              disabled={loading || !account}
              className="w-full py-5 bg-[#ff8906] hover:bg-[#f97316] text-white rounded-[1.5rem] font-black text-xl shadow-xl shadow-orange-950/20 disabled:opacity-30 transition-all hover:translate-y-[-2px] active:translate-y-[1px]"
            >
              {loading ? 'PERFORMING RITUAL...' : 'SUMMON (50 MCB)'}
            </button>
          </div>

          {/* Section 2: MINING & STAKING (The Factory) */}
          <div className="flex flex-col gap-8">
            <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-[3rem] shadow-2xl backdrop-blur-sm flex-grow">
              <h2 className="text-2xl font-black mb-8 tracking-tight">MeeCoin Factory</h2>
              
              <div className="space-y-6">
                <div className="bg-[#0f172a] p-6 rounded-3xl border border-slate-800">
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2">Available Balance</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-white">{parseFloat(balances.mcb).toLocaleString()}</span>
                    <span className="text-[#ff8906] font-bold">MCB</span>
                  </div>
                </div>

                <div className="bg-[#0f172a] p-6 rounded-3xl border border-emerald-500/20 relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-3xl rounded-full"></div>
                  <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest mb-2">Unclaimed Rewards (Pending)</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-emerald-400">+{parseFloat(balances.pending).toFixed(4)}</span>
                    <span className="text-emerald-600 font-bold text-sm">MCB</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <button 
                    onClick={() => handleMining('START')}
                    disabled={loading || !account}
                    className="py-5 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl font-black text-lg disabled:opacity-50 transition-all"
                  >
                    🚀 START
                  </button>
                  <button 
                    onClick={() => handleMining('CLAIM')}
                    disabled={loading || !account || parseFloat(balances.pending) === 0}
                    className="py-5 bg-white text-[#020617] hover:bg-slate-100 rounded-2xl font-black text-lg disabled:opacity-50 transition-all shadow-lg"
                  >
                    💰 CLAIM
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-orange-500/5 border border-orange-500/10 p-6 rounded-3xl text-center">
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] leading-relaxed">
                ทุกๆ 1 บล็อกที่คุณขุด จะได้รับ <span className="text-white">10 MCB</span><br/>
                และทุกๆ การสุ่มที่ผิดหวัง จะเพิ่มแต้มดวง <span className="text-white">+1 LUCK</span>
              </p>
            </div>
          </div>

        </div>

        <footer className="mt-20 text-center border-t border-slate-900 pt-10">
          <p className="text-slate-700 text-[9px] font-mono uppercase tracking-[0.8em]">
            Decentralized Ritual System v3.0.4 | Secured by MeeChain
          </p>
        </footer>
      </div>
    </div>
  );
}