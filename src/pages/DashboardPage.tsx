import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { 
  Pickaxe, 
  Orbit, 
  Wallet, 
  Zap, 
  Trophy, 
  Cpu, 
  RefreshCw, 
  ChevronRight,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

// ข้อมูลเครือข่ายและที่อยู่สัญญา (อ้างอิงจาก Artifacts)
const CONFIG_PATH = '/artifacts/meebot-master-config.json';
const RITUAL_CHAIN_ID = 13390; // MeeChain Ritual ID

const DashboardPage: React.FC = () => {
  const [account, setAccount] = useState(null);
  const [config, setConfig] = useState(null);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [isMining, setIsMining] = useState(false);

  const [data, setData] = useState({
    mcbBalance: '0.00',
    nftCount: '0',
    pendingRewards: '0.0000',
    luck: '0',
    minerMessage: 'Idle'
  });

  // โหลดข้อมูลสัญญา
  useEffect(() => {
    fetch(CONFIG_PATH)
      .then(res => res.json())
      .then(json => setConfig(json))
      .catch(() => setStatus('⚠️ ระบบขัดข้อง: ไม่พบไฟล์ข้อมูลสัญญา'));
  }, []);

  // เชื่อมต่อกระเป๋า
  const connectWallet = async () => {
    if (!window.ethereum) return alert('โปรดติดตั้ง MetaMask หรือ Rabby');
    try {
      setLoading(true);
      const provider = new ethers.BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();

      if (network.chainId !== RITUAL_CHAIN_ID) {
        setStatus(`🚫 เครือข่ายไม่ถูกต้อง: โปรดใช้ MeeChain Ritual (13390)`);
        setLoading(false);
        return;
      }

      const accounts = await provider.send("eth_requestAccounts", []);
      setAccount(accounts[0]);
      setStatus('✨ เชื่อมต่อพอร์ทัลสำเร็จ');
      refreshAllData(accounts[0], provider);
    } catch (err) {
      setStatus('❌ การเชื่อมต่อล้มเหลว');
    } finally {
      setLoading(false);
    }
  };

  const refreshAllData = async (userAddr, provider) => {
    if (!config || !userAddr) return;
    try {
      const mcbContract = new ethers.Contract(config.contracts.mcb.address, config.contracts.mcb.abi, provider);
      const nftContract = new ethers.Contract(config.contracts.portal.address, config.contracts.portal.abi, provider);

      const [mcbBal, nftBal, pending, luck, minerInfo] = await Promise.all([
        mcbContract.balanceOf(userAddr),
        nftContract.balanceOf(userAddr),
        mcbContract.pendingRewards(userAddr),
        nftContract.userLuck(userAddr),
        mcbContract.miners(userAddr)
      ]);

      setData({
        mcbBalance: ethers.formatEther(mcbBal),
        nftCount: nftBal.toString(),
        pendingRewards: ethers.formatEther(pending),
        luck: luck.toString(),
        minerMessage: minerInfo.greeting || 'Offline'
      });
      setIsMining(minerInfo.isMining);
    } catch (e) {
      console.error(e);
    }
  };

  // ฟังก์ชันสุ่ม NFT
  const summonNFT = async () => {
    if (!account || !config) return;
    setLoading(true);
    setStatus('🔮 กำลังเตรียมพิธีกรรมอัญเชิญ...');
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const mcb = new ethers.Contract(config.contracts.mcb.address, config.contracts.mcb.abi, signer);
      const portal = new ethers.Contract(config.contracts.portal.address, config.contracts.portal.abi, signer);

      const price = ethers.parseEther("50");
      const allowance = await mcb.allowance(account, config.contracts.portal.address);

      if (allowance < price) {
        setStatus('🔐 ขออนุมัติการเข้าถึงเหรียญ (Approve)...');
        const tx = await mcb.approve(config.contracts.portal.address, ethers.MaxUint256);
        await tx.wait();
      }

      setStatus('🌌 เปิดประตูมิติ Neonova...');
      const txSummon = await portal.summon(1);
      await txSummon.wait();

      setStatus('🎊 อัญเชิญสำเร็จ! ตรวจสอบคลังแสงของคุณ');
      refreshAllData(account, provider);
    } catch (err) {
      setStatus(`❌ พิธีกรรมล้มเหลว: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // ฟังก์ชันขุด
  const toggleMining = async () => {
    if (!account || !config) return;
    setLoading(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const mcb = new ethers.Contract(config.contracts.mcb.address, config.contracts.mcb.abi, signer);

      let tx;
      if (!isMining) {
        setStatus('⛏️ กำลังเชื่อมต่อโฮโลแกรมเพื่อเริ่มการขุด...');
        tx = await mcb.startMining("MeeBot Active!");
      } else {
        setStatus('💰 กำลังเก็บเกี่ยวเหรียญ MCB...');
        tx = await mcb.claim();
      }
      await tx.wait();
      setStatus('✅ ดำเนินการสำเร็จ');
      refreshAllData(account, provider);
    } catch (err) {
      setStatus('❌ เกิดข้อผิดพลาดในระบบขุด');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 font-sans selection:bg-orange-500/30">
      {/* Background Decor */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-500/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-500/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="relative max-w-6xl mx-auto px-6 py-10">

        {/* Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-center mb-16 gap-6">
          <div className="flex items-center gap-4 group">
            <div className="w-14 h-14 bg-gradient-to-br from-[#ff8906] to-orange-600 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(255,137,6,0.4)] group-hover:rotate-12 transition-transform">
              <Cpu className="text-white w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tighter text-white uppercase italic">MeeBot <span className="text-[#ff8906]">Ritual</span></h1>
              <p className="text-slate-500 text-[10px] font-bold tracking-[0.3em] uppercase">MeeChain Ritual Node v5.0</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
             <button 
               onClick={connectWallet}
               className={`group relative flex items-center gap-3 px-8 py-3 rounded-2xl font-black transition-all overflow-hidden shadow-2xl ${account ? 'bg-slate-800 border border-slate-700' : 'bg-white text-black hover:scale-105 active:scale-95'}`}
             >
               <Wallet className={account ? 'text-[#ff8906]' : 'text-black'} />
               <span className="relative z-10">{account ? `${account.slice(0,6)}...${account.slice(-4)}` : 'CONNECT PROTOCOL'}</span>
               {account && <div className="absolute right-2 top-2 w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_#10b981]"></div>}
             </button>
          </div>
        </header>

        {/* Global Alert Bar */}
        {status && (
          <div className="mb-10 flex items-center gap-3 p-4 bg-slate-900/80 border border-slate-800 rounded-2xl backdrop-blur-md shadow-lg animate-in fade-in slide-in-from-top-4">
            <div className="flex-shrink-0 w-8 h-8 bg-orange-500/20 rounded-full flex items-center justify-center">
              <Zap className="w-4 h-4 text-orange-500 animate-bounce" />
            </div>
            <p className="text-sm font-bold text-slate-300">{status}</p>
          </div>
        )}

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* LEFT: Stats & Portfolio (4 Columns) */}
          <div className="lg:col-span-4 space-y-6">

            {/* Wallet Info Card */}
            <div className="bg-slate-900/60 border border-slate-800 p-8 rounded-[2.5rem] backdrop-blur-xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-6 opacity-10">
                 <Orbit size={120} />
               </div>
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Total MeeCoin (MCB)</p>
               <h3 className="text-5xl font-black text-white mb-6 leading-none">
                 {Number(data.mcbBalance).toLocaleString(undefined, {minimumFractionDigits: 2})}
               </h3>
               <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                 <ShieldCheck className="w-4 h-4 text-emerald-500" />
                 <span>Verified on MeeScan</span>
               </div>
            </div>

            {/* Collection Card */}
            <div className="bg-gradient-to-br from-slate-900 to-[#0f172a] border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl group hover:border-[#ff8906]/30 transition-all">
               <div className="flex justify-between items-center mb-6">
                 <Trophy className="text-cyan-400 group-hover:scale-110 transition-transform" />
                 <span className="px-3 py-1 bg-cyan-500/10 rounded-full text-[10px] font-bold text-cyan-400 uppercase">Artifacts</span>
               </div>
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Neonova Pilots Owned</p>
               <div className="flex items-baseline gap-2">
                 <h4 className="text-6xl font-black text-white italic">{data.nftCount}</h4>
                 <span className="text-slate-600 font-bold uppercase text-xs italic">Units</span>
               </div>
               <button className="w-full mt-8 py-3 bg-slate-800/50 hover:bg-slate-800 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 border border-slate-700">
                 VIEW GALLERY <ChevronRight size={14} />
               </button>
            </div>
          </div>

          {/* CENTER: Summoning Ritual (4 Columns) */}
          <div className="lg:col-span-4">
             <div className="h-full bg-slate-900/60 border border-slate-800 p-8 rounded-[3rem] backdrop-blur-xl relative flex flex-col items-center justify-center group overflow-hidden">
                {/* Luck Indicator Overlay */}
                <div className="absolute top-8 left-8 right-8 flex justify-between items-center z-10">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ritual Luck</span>
                  </div>
                  <span className="text-xl font-black text-cyan-400 font-mono">{data.luck}%</span>
                </div>

                {/* Main Visual */}
                <div className="relative mb-10 mt-6">
                  <div className={`absolute inset-0 bg-orange-500/20 rounded-full blur-[60px] transition-all duration-1000 ${loading ? 'scale-150 animate-pulse' : 'scale-100'}`}></div>
                  <div className="relative w-56 h-56 bg-gradient-to-t from-slate-950 to-slate-900 rounded-[3rem] border border-slate-800 flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform duration-500">
                    <div className="text-[110px] filter drop-shadow-[0_0_20px_rgba(255,137,6,0.3)] animate-float">🤖</div>
                  </div>
                </div>

                <div className="text-center mb-10 px-4">
                  <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter mb-2">Summon Ritual</h2>
                  <p className="text-xs text-slate-500 leading-relaxed">เปิดพอร์ทัลเพื่ออัญเชิญหุ่นยนต์ Neonova เข้าสู่กองทัพของคุณ (ต้องการ 50 MCB)</p>
                </div>

                <button 
                  onClick={summonNFT}
                  disabled={loading || !account || parseFloat(data.mcbBalance) < 50}
                  className="w-full py-5 bg-gradient-to-r from-[#ff8906] to-orange-600 text-white rounded-3xl font-black text-xl shadow-[0_10px_40px_rgba(255,137,6,0.2)] hover:shadow-[0_10px_40px_rgba(255,137,6,0.4)] transition-all active:scale-95 disabled:opacity-20 flex items-center justify-center gap-3 overflow-hidden relative"
                >
                  <div className="absolute inset-0 bg-white/20 translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-1000"></div>
                  {loading ? <RefreshCw className="animate-spin" /> : <Zap size={24} />}
                  <span>{loading ? 'OPENING...' : 'SUMMON NOW'}</span>
                </button>
             </div>
          </div>

          {/* RIGHT: Factory & Rewards (4 Columns) */}
          <div className="lg:col-span-4 flex flex-col gap-6">

            {/* Mining Status Card */}
            <div className="bg-slate-950 border border-slate-800 p-8 rounded-[2.5rem] relative">
               <div className="flex items-center gap-3 mb-8">
                 <div className={`w-3 h-3 rounded-full ${isMining ? 'bg-emerald-500 animate-ping' : 'bg-slate-700'}`}></div>
                 <span className={`text-[10px] font-black uppercase tracking-widest ${isMining ? 'text-emerald-500' : 'text-slate-500'}`}>
                   Mining Status: {isMining ? 'ACTIVE' : 'IDLE'}
                 </span>
               </div>

               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Miner Greeter</p>
               <h5 className="text-xl font-bold text-white mb-6 truncate italic font-serif">"{data.minerMessage}"</h5>

               <div className="bg-[#0f172a] p-6 rounded-3xl border border-emerald-500/20 mb-6">
                 <p className="text-[10px] font-black text-emerald-500 uppercase mb-1">Estimated Rewards</p>
                 <div className="flex items-baseline gap-2">
                   <span className="text-3xl font-black text-emerald-400">+{parseFloat(data.pendingRewards).toFixed(4)}</span>
                   <span className="text-emerald-700 font-bold text-xs uppercase italic">MCB</span>
                 </div>
               </div>

               <button 
                 onClick={toggleMining}
                 disabled={loading || !account}
                 className={`w-full py-4 rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-2 ${isMining ? 'bg-white text-black hover:bg-slate-100' : 'bg-slate-800 text-white border border-slate-700 hover:bg-slate-700'}`}
               >
                 {isMining ? <Trophy size={20} /> : <Pickaxe size={20} />}
                 {isMining ? 'CLAIM REWARDS' : 'START MINING'}
               </button>
            </div>

            {/* Quick Tips */}
            <div className="bg-orange-500/5 border border-orange-500/10 p-6 rounded-[2rem] text-center">
               <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] leading-loose">
                 การขุดที่ไม่สำเร็จจะเพิ่มค่า <span className="text-cyan-400 italic">LUCK</span><br/>
                 สะสมแต้มดวงครบ <span className="text-white">100%</span> การันตีของระดับ <span className="text-[#ff8906]">RARE</span>
               </p>
            </div>
          </div>

        </main>

        <footer className="mt-20 pt-10 border-t border-slate-900 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-600 text-[10px] font-bold uppercase tracking-widest">
           <p>© 2026 MEEBOT HUB PROTOCOL | POWERED BY MEECHAIN</p>
           <div className="flex gap-6">
             <a href="#" className="hover:text-white transition-colors">Documentation</a>
             <a href="#" className="hover:text-white transition-colors">Ritual Scan</a>
             <a href="#" className="hover:text-white transition-colors">Discord</a>
           </div>
        </footer>

      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-float { animation: float 4s ease-in-out infinite; }
      `}</style>
    </div>
  );
}

export default DashboardPage;