import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

// เส้นทางไฟล์ Config ที่ได้จากการ Deploy
const CONFIG_PATH = '/artifacts/meebot-master-config.json';

export default function App() {
  const [account, setAccount] = useState(null);
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [stakeAmount, setStakeAmount] = useState('');
  const [nftBalance, setNftBalance] = useState('0');
  const [tokenBalance, setTokenBalance] = useState('0');

  // 1. โหลดค่าคอนฟิกสัญญาเมื่อเริ่มต้น
  useEffect(() => {
    fetch(CONFIG_PATH)
      .then(res => res.json())
      .then(data => setConfig(data))
      .catch(err => setStatus('ไม่พบไฟล์คอนฟิก กรุณา Deploy สัญญาก่อน'));
  }, []);

  // 2. เชื่อมต่อกระเป๋าเงิน (MetaMask)
  const connectWallet = async () => {
    if (!window.ethereum) return alert('กรุณาติดตั้ง MetaMask เพื่อทำพิธีกรรม');
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      setAccount(accounts[0]);
      updateData(accounts[0], provider);
    } catch (err) {
      console.error(err);
      setStatus('การเชื่อมต่อล้มเหลว');
    }
  };

  // 3. อัปเดตข้อมูลยอดเหรียญและจำนวน NFT
  const updateData = async (userAddress, provider) => {
    if (!config) return;
    try {
      // ตรวจสอบยอด NFT (จากสัญญา mcb ใน config)
      const nftContract = new ethers.Contract(
        config.contracts.mcb.address, 
        config.contracts.mcb.abi,
        provider
      );
      const balance = await nftContract.balanceOf(userAddress);
      setNftBalance(balance.toString());

      // หากมีสัญญาเหรียญแยกต่างหาก สามารถดึงยอดที่นี่ได้
      // const balanceEth = await provider.getBalance(userAddress);
      // setTokenBalance(ethers.formatEther(balanceEth));
    } catch (err) {
      console.log("Error updating data:", err);
    }
  };

  // --- ฟังก์ชันหลัก: MINT NFT ---
  const mintNFT = async () => {
    if (!account || !config) return;
    setLoading(true);
    setStatus('กำลังเริ่มพิธีกรรมอัญเชิญ NFT...');
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      // เรียกใช้สัญญา NFT (mcb)
      const nftContract = new ethers.Contract(
        config.contracts.mcb.address, 
        config.contracts.mcb.abi, 
        signer
      );
      
      // เรียกฟังก์ชัน mint (ตรวจสอบชื่อใน .sol อีกครั้ง เช่น mint, safeMint หรือ summon)
      const tx = await nftContract.mint(); 
      setStatus('ธุรกรรมถูกส่งเข้าสู่บล็อกเชนแล้ว... รอการยืนยัน');
      await tx.wait();
      
      setStatus('✅ อัญเชิญ NFT สำเร็จ! หุ่นยนต์ตัวใหม่จุติแล้ว');
      updateData(account, provider);
    } catch (err) {
      setStatus('❌ การ Mint ล้มเหลว: ' + (err.reason || err.message));
    }
    setLoading(false);
  };

  // --- ฟังก์ชันหลัก: STAKE TOKEN ---
  const stakeToken = async () => {
    if (!account || !config || !stakeAmount) return;
    setLoading(true);
    setStatus('กำลังเตรียมการส่งเหรียญเข้าสู่ Staking Vault...');
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      // เรียกใช้สัญญา Staking (portal)
      const stakingContract = new ethers.Contract(
        config.contracts.portal.address, 
        config.contracts.portal.abi, 
        signer
      );
      
      const amount = ethers.parseEther(stakeAmount);
      // เรียกฟังก์ชัน stake ในสัญญา
      const tx = await stakingContract.stake(amount);
      
      setStatus('กำลังประมวลผลการฝาก... โปรดรอการบันทึกข้อมูล');
      await tx.wait();
      
      setStatus(`✅ ฝาก ${stakeAmount} MCB สำเร็จ! เริ่มสะสมรางวัลแล้ว`);
      setStakeAmount('');
      updateData(account, provider);
    } catch (err) {
      setStatus('❌ การ Stake ล้มเหลว: ' + (err.reason || err.message));
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 font-sans">
      <div className="max-w-5xl mx-auto p-6 md:p-12">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
          <div>
            <h1 className="text-5xl font-black text-[#ff8906] tracking-tighter">MEEBOT RITUAL</h1>
            <p className="text-slate-500 font-mono text-sm mt-1 uppercase tracking-[0.3em]">Protocol v3.0.4 Online</p>
          </div>
          <button 
            onClick={connectWallet}
            className={`px-8 py-3 rounded-2xl font-black transition-all shadow-xl ${account ? 'bg-emerald-600' : 'bg-[#ff8906] hover:scale-105 active:scale-95'}`}
          >
            {account ? `${account.substring(0,6)}...${account.substring(38)}` : 'CONNECT WALLET'}
          </button>
        </div>

        {/* Transaction Status Bar */}
        {status && (
          <div className="mb-8 p-4 bg-slate-900 border-l-4 border-cyan-500 rounded-r-xl text-cyan-400 font-bold animate-pulse">
            ✨ {status}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* NFT Summoning Panel */}
          <div className="bg-slate-900/50 p-8 rounded-[2.5rem] border border-slate-800 shadow-2xl backdrop-blur-md flex flex-col">
            <div className="flex justify-between items-start mb-8">
              <div>
                <h2 className="text-2xl font-bold">Summon NFT</h2>
                <p className="text-slate-500 text-xs">Create a new MeeBot Artifact</p>
              </div>
              <span className="bg-slate-800 px-4 py-1 rounded-full text-xs font-mono text-[#ff8906] border border-slate-700">
                OWNED: {nftBalance}
              </span>
            </div>
            
            <div className="aspect-square bg-[#0f172a] rounded-3xl mb-8 flex items-center justify-center border border-slate-800 group overflow-hidden relative">
              <span className="text-9xl group-hover:scale-125 transition-transform duration-700 cursor-default">🤖</span>
              <div className="absolute inset-0 bg-gradient-to-t from-[#ff8906]/20 to-transparent"></div>
              <div className="absolute bottom-4 left-4 right-4 bg-slate-900/80 backdrop-blur-md p-3 rounded-xl border border-slate-700 opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-[10px] text-center font-bold">READY TO MANIFEST</p>
              </div>
            </div>

            <button 
              onClick={mintNFT}
              disabled={loading || !account}
              className="mt-auto w-full py-5 bg-[#ff8906] hover:bg-[#f97316] text-white rounded-2xl font-black text-xl shadow-xl shadow-orange-950/20 disabled:opacity-50 transition-all active:scale-[0.98]"
            >
              {loading ? 'Performing Ritual...' : 'MINT MEEBOT'}
            </button>
          </div>

          {/* Staking Vault Panel */}
          <div className="bg-slate-900/50 p-8 rounded-[2.5rem] border border-slate-800 shadow-2xl backdrop-blur-md">
            <div className="mb-8">
              <h2 className="text-2xl font-bold">Staking Vault</h2>
              <p className="text-slate-500 text-xs">Lock MCB tokens to earn passive rewards</p>
            </div>

            <div className="space-y-6">
              <div className="bg-[#0f172a] p-6 rounded-3xl border border-slate-800 focus-within:border-[#ff8906] transition-colors">
                <label className="text-xs text-slate-500 font-bold uppercase tracking-widest block mb-3">Amount to Stake</label>
                <div className="flex items-center gap-4">
                  <input 
                    type="number" 
                    placeholder="0.0"
                    value={stakeAmount}
                    onChange={(e) => setStakeAmount(e.target.value)}
                    className="bg-transparent border-none text-4xl font-black text-white w-full focus:outline-none placeholder:text-slate-800"
                  />
                  <span className="font-black text-2xl text-[#ff8906]">MCB</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#0f172a] p-5 rounded-3xl border border-slate-800 hover:bg-[#1e293b] transition-colors">
                  <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Estimated APR</p>
                  <p className="text-2xl font-black text-emerald-400">12.5%</p>
                </div>
                <div className="bg-[#0f172a] p-5 rounded-3xl border border-slate-800 hover:bg-[#1e293b] transition-colors">
                  <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Lock Period</p>
                  <p className="text-2xl font-black text-blue-400">None</p>
                </div>
              </div>

              <div className="p-4 bg-orange-900/10 rounded-2xl border border-orange-900/20 text-[10px] text-orange-400 leading-relaxed">
                ⚠️ การ Stake จะทำการล็อคเหรียญไว้ในสัญญาเพื่อคำนวณรางวัลตามสัดส่วนของเวลาและจำนวนเหรียญที่ฝาก
              </div>

              <button 
                onClick={stakeToken}
                disabled={loading || !account || !stakeAmount}
                className="w-full py-5 bg-white text-black hover:bg-slate-200 rounded-2xl font-black text-xl shadow-xl disabled:opacity-50 transition-all active:scale-[0.98]"
              >
                {loading ? 'Processing...' : 'STAKE NOW'}
              </button>
            </div>
          </div>

        </div>

        {/* System Info Footer */}
        <footer className="mt-16 text-center border-t border-slate-900 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-600 text-[10px] font-mono uppercase tracking-[0.4em]">
            Secured by Ritual Protocol | Chain ID: 31337
          </p>
          <div className="flex gap-6 text-[10px] font-bold text-slate-700 uppercase">
            <span className="hover:text-[#ff8906] cursor-help transition-colors">Documentation</span>
            <span className="hover:text-[#ff8906] cursor-help transition-colors">Audit Report</span>
            <span className="hover:text-[#ff8906] cursor-help transition-colors">Support</span>
          </div>
        </footer>
      </div>
    </div>
  );
}