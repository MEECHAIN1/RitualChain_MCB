const { ethers } = require("hardhat");

/**
 * สคริปต์สำหรับ Deploy MeeBotMining (MeeCoin + Miner Greeting System)
 * วิธีใช้งาน: npx hardhat run deploy_meebot.js --network <ชื่อเครือข่าย>
 */
async function main() {
  console.log("--------------------------------------------------");
  console.log("🚀 Starting Deployment: MeeBot Mining System");
  console.log("--------------------------------------------------");

  // 1. ตรวจสอบบัญชีผู้ Deploy
  const [deployer] = await ethers.getSigners();
  const balance = await ethers.provider.getBalance(deployer.address);

  console.log(`👤 Deploying with account: ${deployer.address}`);
  console.log(`💰 Account Balance: ${ethers.formatEther(balance)} ETH`);

  // 2. ดึงข้อมูล Smart Contract Factory
  // ตรวจสอบให้มั่นใจว่าชื่อ "MeeBotMining" ตรงกับชื่อ class ในไฟล์ .sol
  const MeeBotMining = await ethers.getContractFactory("MeeBotMining");

  console.log("⏳ Deploying MeeBotMining contract...");

  // 3. สั่ง Deploy 
  // หมายเหตุ: คอนแทรคนี้ไม่มีพารามิเตอร์ใน constructor จึงไม่ต้องใส่ arguments
  const miningContract = await MeeBotMining.deploy();

  // 4. รอการยืนยันจาก Blockchain
  await miningContract.waitForDeployment();

  const contractAddress = await miningContract.getAddress();

  console.log("--------------------------------------------------");
  console.log("✅ Deployment Success!");
  console.log(`📍 Contract Address : ${contractAddress}`);
  console.log(`Ⓜ️  Token Name      : MeeCoin`);
  console.log(`🎫 Token Symbol    : MCB`);
  console.log(`⚙️  Mining Rate     : 10 MCB per Block`);
  console.log("--------------------------------------------------");

  // ส่วนเสริม: ตรวจสอบสถานะเบื้องต้น (Optional)
  const owner = await miningContract.owner();
  console.log(`👑 Contract Owner   : ${owner}`);
}

// จัดการกรณีเกิด Error ระหว่าง Deployment
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment Failed!");
    console.error(error);
    process.exitCode = 1;
  });