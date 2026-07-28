const hre = require("hardhat");

async function main() {
  console.log("--------------------------------------------------");
  console.log("🚀 Starting Deployment Ritual: MeeBot Mining...");
  console.log("--------------------------------------------------");

  const { ethers } = hre;

  // 1. รับค่าบัญชีผู้ Deploy
  const [deployer] = await ethers.getSigners();

  // ตรวจสอบการเชื่อมต่อ Network
  const network = await ethers.provider.getNetwork();
  console.log(`📡 Connected to: ${network.name} (Chain ID: ${network.chainId})`);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`👤 Deploying with account: ${deployer.address}`);
  console.log(`💰 Account Balance: ${ethers.formatEther(balance)} tokens`);
  console.log("-".repeat(50));

  // 2. ดึงข้อมูล Contract Factory (ตรวจสอบชื่อให้ตรงกับใน .sol)
  const MeeBotMining = await ethers.getContractFactory("MeeBotMining");

  console.log("⏳ Sending deployment transaction...");

  // 3. สั่ง Deploy
  const miningContract = await MeeBotMining.deploy();

  // 4. รอการยืนยัน (Ethers v6)
  await miningContract.waitForDeployment();

  const address = await miningContract.getAddress();

  console.log("--------------------------------------------------");
  console.log("✅ Deployment Success!");
  console.log(`📍 Contract Address: ${address}`);
  console.log(`Ⓜ️  Token: MeeCoin (MCB)`);
  console.log("--------------------------------------------------");
}

main().catch((error) => {
  console.error("❌ Deployment Ritual Failed!");
  console.error(error);
  process.exitCode = 1;
});