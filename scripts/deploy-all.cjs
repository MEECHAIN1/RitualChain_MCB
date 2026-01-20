console.log(">>>> [DEBUG] Executing Master Deployment Ritual...");

const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

/**
 * 🌌 THE COMPLETE MEEBOT ECOSYSTEM DEPLOYMENT
 * สคริปต์นี้จะ Deploy: 1. MeeBotMining (MCB Token) -> 2. NeonovaPortal (NFT System)
 */
async function main() {
  const { ethers } = hre;

  console.log("\n" + "=".repeat(60));
  console.log("🌌  THE COMPLETE MEEBOT DEPLOYMENT RITUAL  🌌");
  console.log("=".repeat(60));

  const networkName = hre.network.name;
  const rpcUrl = hre.network.config.url;

  console.log(`📡 Network : ${networkName}`);
  console.log(`🔗 RPC URL : ${rpcUrl}`);

  // --- [STAGE 0: RPC DIAGNOSTIC] ---
  console.log("\n🧪 STAGE 0: Diagnostic - Checking RPC Health...");
  try {
    const response = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: "2.0", method: "eth_blockNumber", params: [], id: 1 })
    });
    const contentType = response.headers.get("content-type");
    const text = await response.text();

    if (!contentType || !contentType.includes("application/json")) {
      console.log("\n❌ [CRITICAL] RPC ยังไม่พร้อม (ตอบกลับเป็น HTML)");
      if (text.includes("Login") || text.includes("replit")) {
        console.log("👉 สาเหตุ: Repl ของโหนดเป็น 'Private' หรือยังไม่ได้ Login");
        console.log("👉 วิธีแก้: ตั้งค่า Repl ที่รันโหนดให้เป็น 'Public' และเปิดหน้านั้นทิ้งไว้ใน Browser");
      }
      process.exit(1);
    }
    console.log("✅ [OK] RPC is speaking JSON-RPC.");
  } catch (e) {
    console.log("❌ [ERROR] เชื่อมต่อ RPC ไม่ได้เลย ตรวจสอบอินเทอร์เน็ตหรือ URL ใน Secrets");
    process.exit(1);
  }

  const [deployer] = await ethers.getSigners();
  console.log(`👤 Deployer: ${deployer.address}`);
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`💰 Balance : ${ethers.formatEther(balance)} tokens`);

  // --- [STAGE 1: DEPLOY MEEBOT MINING (MCB)] ---
  console.log("\n🛠️  STAGE 1: Deploying MeeBotMining (MCB Token)...");
  const MeeBotMining = await ethers.getContractFactory("MeeBotMining");
  const mcbContract = await MeeBotMining.deploy();
  await mcbContract.waitForDeployment();
  const mcbAddress = await mcbContract.getAddress();
  console.log(`✅ MCB Token deployed at: ${mcbAddress}`);

  // --- [STAGE 2: DEPLOY NEONOVA PORTAL (NFT)] ---
  console.log("\n🛠️  STAGE 2: Deploying NeonovaPortal (NFT System)...");
  const NeonovaPortal = await ethers.getContractFactory("NeonovaPortal");
  // ส่ง mcbAddress เข้าไปใน constructor ของ NeonovaPortal
  const portalContract = await NeonovaPortal.deploy(mcbAddress);
  await portalContract.waitForDeployment();
  const portalAddress = await portalContract.getAddress();
  console.log(`✅ NeonovaPortal deployed at: ${portalAddress}`);

  // --- [STAGE 3: PREPARE FRONTEND ARTIFACTS] ---
  console.log("\n📝 STAGE 3: Finalizing Artifacts for Frontend...");
  
  const artifactsDir = path.join(__dirname, "..", "public", "artifacts");
  if (!fs.existsSync(artifactsDir)) fs.mkdirSync(artifactsDir, { recursive: true });

  const mcbArtifact = hre.artifacts.readArtifactSync("MeeBotMining");
  const portalArtifact = hre.artifacts.readArtifactSync("NeonovaPortal");

  const config = {
    network: networkName,
    chainId: (await ethers.provider.getNetwork()).chainId.toString(),
    contracts: {
      mcb: {
        address: mcbAddress,
        abi: mcbArtifact.abi
      },
      portal: {
        address: portalAddress,
        abi: portalArtifact.abi
      }
    },
    rpcUrl: rpcUrl,
    deployedAt: new Date().toISOString()
  };

  fs.writeFileSync(
    path.join(artifactsDir, "meebot-master-config.json"),
    JSON.stringify(config, null, 2)
  );

  console.log(`💾 Saved complete config to: /public/artifacts/meebot-master-config.json`);
  console.log("\n" + "=".repeat(60));
  console.log("🎊  GRAND RITUAL COMPLETE: ALL SYSTEMS GO!  🎊");
  console.log("=".repeat(60) + "\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});