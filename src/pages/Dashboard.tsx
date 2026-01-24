import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

/**
 * 🌌 MEEBOT RITUAL DASHBOARD (PRODUCTION READY)
 * แก้ไขปัญหา: nftContract.mint is not a function -> เปลี่ยนเป็น summon
 * แก้ไขปัญหา: Chain ID mismatch -> บังคับเช็ค 31337
 */

const CONFIG_PATH = '/artifacts/meebot-master-config.json';
const EXPECTED_CHAIN_ID = 31337n;

export default function App() {
  const [account, setAccount] = useState<string | null>(null);
  const [config, setConfig] = useState<any>(null);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [balances, setBalances] = useState({ 
    mcb: '0', 
    nft: '0', 
    pending: '0',
    luck: '0'
  });

  // 1. โหลดค่าคอนฟิกสัญญาจากการ Deploy
  useEffect(() => {
    fetch(CONFIG_PATH)
      .then(res => res.json())
      .then(data => {
        console.log("📂 Loaded Deployment Info:", data);
        setConfig(data);
      })
      .catch(() => setStatus('⚠️ โปรดรันสคริปต์ Deploy ก่อนใช้งานหน้าเว็บ'));
  }, []);

  // 2. เชื่อมต่อกระเป๋าเงินและตรวจสอบ Network
  const connectWallet = async () => {
    if (!(window as any).ethereum) return alert('กรุณาติดตั้ง MetaMask หรือ Rabby');
    try {
      setLoading(true);
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const network = await provider.getNetwork();
      
      if (network.chainId !== EXPECTED_CHAIN_ID) {
        setStatus(`⚠️ เครือข่ายไม่ถูกต้อง! โปรดเปลี่ยนเป็น Chain ID ${EXPECTED_CHAIN_ID.toString()}`);
        setLoading(false);
        return;
      }

      const accounts = await provider.send("eth_requestAccounts", []);
      setAccount(accounts[0]);
      setStatus('🔌 เชื่อมต่อสำเร็จ! พร้อมดำเนินพิธีกรรม');
      refreshData(accounts[0], provider);
    } catch (err: any) {
      setStatus(`❌ เชื่อมต่อล้มเหลว: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async (userAddr: string, provider: any) => {
    if (!config) return;
    try {
      const mcb = new ethers.Contract(config.contracts.mcb.address, config.contracts.mcb.abi, provider);
      const portal = new ethers.Contract(config.contracts.portal.address, config.contracts.portal.abi, provider);

      const [mcbBal, nftBal, pending, luck] = await Promise.all([
        mcb.balanceOf(userAddr),
        portal.balanceOf(userAddr),
        mcb.pendingRewards(userAddr),
        portal.userLuck(userAddr)
      ]);

      setBalances({
        mcb: ethers.formatEther(mcbBal),
        nft: nftBal.toString(),
        pending: ethers.formatEther(pending),
        luck: luck.toString()
      });
    } catch (e) {
      console.error("Refresh Error:", e);
    }
  };

  // --- ฟังก์ชันหลัก: SUMMON NFT (แก้ไขจาก mint เป็น summon) ---
  const handleSummon = async () => {
    if (!account || !config) return;
    setLoading(true);
    setStatus('🔮 เริ่มพิธีกรรมอัญเชิญ...');
    try {
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();
      
      const mcb = new ethers.Contract(config.contracts.mcb.address, config.contracts.mcb.abi, signer);
      const portal = new ethers.Contract(config.contracts.portal.address, config.contracts.portal.abi, signer);

      const price = ethers.parseEther("50");
      const allowance = await mcb.allowance(account, config.contracts.portal.address);
      
      if (allowance < price) {
        setStatus('🔐 ขั้นตอนที่ 1: ขออนุมัติการจ่าย 50 MCB...');
        const txApprove = await mcb.approve(config.contracts.portal.address, ethers.MaxUint256);
        await txApprove.wait();
      }

      setStatus('🌌 ขั้นตอนที่ 2: กำลังเปิดพอร์ทัล Neonova...');
      // เรียก summon(1) ตามชื่อฟังก์ชันใน NeonovaPortal.sol
      const txSummon = await portal.summon(1); 
      await txSummon.wait();

      setStatus('✅ อัญเชิญสำเร็จ! ตรวจสอบคลังหุ่นยนต์ของคุณ');
      refreshData(account, provider);
    } catch (err: any) {
      setStatus(`❌ ล้มเหลว: ${err.reason || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // --- ฟังก์ชันหลัก: MINING (Start/Claim) ---
  const handleMining = async (action: 'START' | 'CLAIM') => {
    if (!account || !config) return;
    setLoading(true);
    try {
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();
      const mcb = new ethers.Contract(config.contracts.mcb.address, config.contracts.mcb.abi, signer);
      
      let tx;
      if (action === 'START') {
        setStatus('⛏️ กำลังเริ่มการขุด...');
        tx = await mcb.startMining("MeeBot Activated!");
      } else {
        setStatus('💰 กำลังรับรางวัล...');
        tx = await mcb.claim();
      }
      
      await tx.wait();
      setStatus(`✅ ${action} สำเร็จ!`);
      refreshData(account, provider);
    } catch (err: any) {
      setStatus(`❌ Error: ${err.reason || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <header className="flex justify-between items-center mb-16">
          <div className="flex flex-col">
            <h1 className="text-4xl font-black text-[#ff8906] italic tracking-tighter">MEEBOT HUB</h1>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em] mt-1">Ritual Node: {EXPECTED_CHAIN_ID.toString()}</span>
          </div>
          <button 
            onClick={connectWallet}
            disabled={loading}
            className={`px-8 py-3 rounded-2xl font-black shadow-2xl transition-all ${account ? 'bg-emerald-600' : 'bg-[#ff8906] hover:scale-105 active:scale-95'}`}
          >
            {loading ? '...' : account ? `${account.slice(0,6)}...${account.slice(-4)}` : 'CONNECT WALLET'}
          </button>
        </header>

        {status && (
          <div className="mb-10 p-5 bg-slate-900 border-l-4 border-orange-500 rounded-r-2xl text-orange-400 font-bold animate-pulse shadow-lg flex items-center gap-4">
            <span className="text-2xl">📡</span> {status}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Summon Card */}
          <div className="bg-slate-900/50 border border-slate-800 p-10 rounded-[3rem] shadow-2xl group">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black">Summon Portal</h2>
              <span className="text-cyan-400 font-black font-mono">LUCK: {balances.luck}%</span>
            </div>
            <div className="bg-[#0f172a] aspect-square rounded-[2.5rem] mb-10 flex items-center justify-center border border-slate-800 relative group-hover:border-[#ff8906]/50 transition-colors">
              <div className="text-[140px] group-hover:scale-110 transition-transform duration-700 filter drop-shadow-[0_0_15px_rgba(255,137,6,0.2)]">🤖</div>
              <div className="absolute bottom-6 bg-slate-900/90 px-6 py-2 rounded-full border border-slate-700 text-xs font-black">
                OWNED: {balances.nft} NVP
              </div>
            </div>
            <button 
              onClick={handleSummon}
              disabled={loading || !account}
              className="w-full py-5 bg-[#ff8906] hover:bg-[#f97316] text-white rounded-[1.8rem] font-black text-xl shadow-xl disabled:opacity-20 transition-all active:scale-95"
            >
              SUMMON (50 MCB)
            </button>
          </div>

          {/* Mining Card */}
          <div className="flex flex-col gap-8">
            <div className="bg-slate-900/50 border border-slate-800 p-10 rounded-[3rem] shadow-2xl flex-grow">
              <h2 className="text-2xl font-black mb-8">MCB Factory</h2>
              <div className="space-y-6">
                <div className="bg-[#0f172a] p-6 rounded-3xl border border-slate-800">
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2">Wallet Balance</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black">{parseFloat(balances.mcb).toLocaleString()}</span>
                    <span className="text-[#ff8906] font-bold">MCB</span>
                  </div>
                </div>
                <div className="bg-[#0f172a] p-6 rounded-3xl border border-emerald-500/20">
                  <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest mb-2">Unclaimed Rewards</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-emerald-400">+{parseFloat(balances.pending).toFixed(4)}</span>
                    <span className="text-emerald-700 font-bold">MCB</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <button onClick={() => handleMining('START')} disabled={loading || !account} className="py-5 bg-slate-800 hover:bg-slate-700 rounded-2xl font-black text-lg transition-all active:scale-95">START</button>
                  <button onClick={() => handleMining('CLAIM')} disabled={loading || !account || parseFloat(balances.pending) <= 0} className="py-5 bg-white text-black hover:bg-slate-100 rounded-2xl font-black text-lg shadow-lg active:scale-95 transition-all">CLAIM</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}