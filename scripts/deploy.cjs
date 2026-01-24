const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

/**
 * 🌌 THE GRAND MEEBOT DEPLOYMENT RITUAL (EXTENDED VERSION)
 * สคริปต์นี้ทำหน้าที่ Deploy, Verify และจัดการ Artifacts ของ MeeBotMining
 */
async function main() {
  const { ethers } = hre;

  console.log("\n" + "=".repeat(60));
  console.log("🌌  THE GRAND MEEBOT DEPLOYMENT RITUAL  🌌");
  console.log("=".repeat(60));

  // --- [STAGE 1: PRE-FLIGHT CHECKS] ---
  console.log("\n🔍 STAGE 1: Pre-flight Verification...");

  const [deployer] = await ethers.getSigners();
  if (!deployer) {
    throw new Error("❌ No deployer account found. Check your hardhat config and .env");
  }

  const network = await ethers.provider.getNetwork();
  const balance = await ethers.provider.getBalance(deployer.address);
  const networkName = hre.network.name;

  console.log(`📡 Network  : ${networkName} (Chain ID: ${network.chainId})`);
  console.log(`👤 Deployer : ${deployer.address}`);
  console.log(`💰 Balance  : ${ethers.formatEther(balance)} tokens`);

  if (balance === 0n) {
    throw new Error("❌ Insufficient funds for deployment!");
  }
  console.log("✅ Pre-flight checks passed.");
  console.log("-".repeat(60));

  // --- [STAGE 2: DEPLOYMENT] ---
  console.log("\n🛠️  STAGE 2: Invoking the Smart Contract...");

  const contractName = "MeeBotMining"; // ตรวจสอบให้ตรงกับชื่อ contract ใน .sol
  const MeeBotMining = await ethers.getContractFactory(contractName);

  console.log(`⏳ Deploying ${contractName}...`);

  // ประเมิน Gas เบื้องต้น
  const deployTx = await MeeBotMining.getDeployTransaction();
  const estimatedGas = await ethers.provider.estimateGas(deployTx);
  const gasPrice = (await ethers.provider.getFeeData()).gasPrice;
  const estimatedCost = estimatedGas * (gasPrice || 0n);

  console.log(`⛽ Estimated Gas  : ${estimatedGas.toString()}`);
  console.log(`💸 Estimated Cost : ${ethers.formatEther(estimatedCost)} tokens`);

  const miningContract = await MeeBotMining.deploy();

  console.log("🚀 Transaction sent. Waiting for block confirmation...");
  await miningContract.waitForDeployment();

  const contractAddress = await miningContract.getAddress();
  console.log(`✅ ${contractName} is live at: ${contractAddress}`);
  console.log("-".repeat(60));

  // --- [STAGE 3: VERIFICATION & INTERACTION] ---
  console.log("\n🧪 STAGE 3: Testing the Manifestation...");

  try {
    const name = await miningContract.name();
    const symbol = await miningContract.symbol();
    const rate = await miningContract.MINE_RATE();

    console.log(`📝 Token Name   : ${name}`);
    console.log(`🎫 Token Symbol : ${symbol}`);
    console.log(`⛏️  Mining Rate  : ${ethers.formatUnits(rate, 18)} tokens/block`);
  } catch (e) {
    console.log("⚠️ Could not fetch some metadata. Contract might be basic.");
  }

  // --- [STAGE 4: ARTIFACT MANAGEMENT] ---
  console.log("\n📝 STAGE 4: Recording Ritual Records (Artifacts)...");

  const artifactsDir = path.join(__dirname, "..", "public", "artifacts");
  if (!fs.existsSync(artifactsDir)) {
    fs.mkdirSync(artifactsDir, { recursive: true });
  }

  const deploymentData = {
    contractName: contractName,
    address: contractAddress,
    deployer: deployer.address,
    network: networkName,
    chainId: network.chainId.toString(),
    deployedAt: new Date().toISOString(),
  };

  const dataPath = path.join(artifactsDir, `${contractName.toLowerCase()}-address.json`);
  fs.writeFileSync(dataPath, JSON.stringify(deploymentData, null, 2));

  console.log(`💾 Deployment record saved to: ${dataPath}`);
  console.log("✅ Artifacts management complete.");

  // --- [STAGE 5: FINAL SUMMARY] ---
  console.log("\n" + "=".repeat(60));
  console.log("🎊  RITUAL COMPLETE: THE MEEBOT HAS MANIFESTED!  🎊");
  console.log(`📍 Contract: ${contractAddress}`);
  console.log("=".repeat(60) + "\n");
}

main().catch((error) => {
  console.error("\n💀 [FATAL ERROR] The ritual was interrupted:");
  console.error(error);
  process.exitCode = 1;
});