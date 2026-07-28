const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

/**
 * 🌌 THE MASTER MEEBOT DEPLOYMENT RITUAL
 * 1. Deploy MeeBotMining (MCB Token)
 * 2. Deploy NeonovaPortal (NFT System) - โดยใช้ที่อยู่จาก MCB
 */
async function main() {
  const { ethers } = hre;

  console.log("\n" + "=".repeat(60));
  console.log("🌌  THE MASTER MEEBOT DEPLOYMENT RITUAL  🌌");
  console.log("=".repeat(60));

  const [deployer] = await ethers.getSigners();
  const network = await ethers.provider.getNetwork();
  
  console.log(`📡 Network  : ${hre.network.name} (Chain ID: ${network.chainId})`);
  console.log(`👤 Deployer : ${deployer.address}`);
  console.log("-".repeat(60));

  // --- [PHASE 1: MEEBOT MINING (MCB)] ---
  console.log("\n🪙  PHASE 1: Deploying MeeBotMining (MCB Token)...");
  const MeeBotMining = await ethers.getContractFactory("MeeBotMining");
  const mcb = await MeeBotMining.deploy();
  await mcb.waitForDeployment();
  const mcbAddress = await mcb.getAddress();
  console.log(`   ✅ Success! MCB Address: ${mcbAddress}`);

  // --- [PHASE 2: NEONOVA PORTAL (NFT)] ---
  console.log("\n🤖  PHASE 2: Deploying NeonovaPortal (NFT System)...");
  const NeonovaPortal = await ethers.getContractFactory("NeonovaPortal");
  
  // ส่ง mcbAddress เข้าไปใน constructor ตามที่กำหนดใน NeonovaPortal.sol
  const portal = await NeonovaPortal.deploy(mcbAddress);
  await portal.waitForDeployment();
  const portalAddress = await portal.getAddress();
  console.log(`   ✅ Success! Portal Address: ${portalAddress}`);

  // --- [PHASE 3: SAVING ARTIFACTS] ---
  console.log("\n📝  PHASE 3: Saving configuration for Web App...");
  const artifactsDir = path.join(process.cwd(), "public", "artifacts");
  if (!fs.existsSync(artifactsDir)) fs.mkdirSync(artifactsDir, { recursive: true });

  const masterConfig = {
    network: hre.network.name,
    chainId: network.chainId.toString(),
    contracts: {
      mcb: {
        address: mcbAddress,
        abi: (await hre.artifacts.readArtifact("MeeBotMining")).abi
      },
      portal: {
        address: portalAddress,
        abi: (await hre.artifacts.readArtifact("NeonovaPortal")).abi
      }
    },
    deployedAt: new Date().toISOString()
  };

  fs.writeFileSync(
    path.join(artifactsDir, "meebot-master-config.json"),
    JSON.stringify(masterConfig, null, 2)
  );

  console.log(`💾 Configuration saved to: /public/artifacts/meebot-master-config.json`);

  console.log("\n" + "=".repeat(60));
  console.log("🎊  ALL SYSTEMS ONLINE: MEEBOT ECOSYSTEM IS READY!  🎊");
  console.log("=".repeat(60) + "\n");
}

main().catch((error) => {
  console.error("\n💀 [FATAL ERROR]:");
  console.error(error.message);
  process.exit(1);
});