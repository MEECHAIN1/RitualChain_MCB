console.log(">>>> [DEBUG] Executing Master Deployment Ritual with Deep Inspection...");

const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

/**
 * 🌌 THE COMPLETE MEEBOT ECOSYSTEM DEPLOYMENT (ROBUST VERSION)
 * สคริปต์นี้ถูกออกแบบมาเพื่อแก้ปัญหา HH110 โดยเฉพาะ
 */
async function main() {
  const { ethers } = hre;

  console.log("\n" + "=".repeat(60));
  console.log("🌌  THE GRAND MEEBOT DEPLOYMENT RITUAL  🌌");
  console.log("=".repeat(60));

  const networkName = hre.network.name;
  const rpcUrl = hre.network.config.url;

  console.log(`📡 Network : ${networkName}`);
  console.log(`🔗 RPC URL : ${rpcUrl}`);

  // --- [STAGE 0: DEEP DIAGNOSTIC] ---
  console.log("\n🧪 STAGE 0: Diagnostic - Checking RPC Health...");
  
  try {
    const response = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: "2.0", method: "eth_blockNumber", params: [], id: 1 })
    });

    const status = response.status;
    const contentType = response.headers.get("content-type") || "";
    const text = await response.text();

    if (!contentType.includes("application/json")) {
      console.log("\n❌ [CRITICAL ERROR] ตรวจพบการตอบกลับที่ไม่ใช่ JSON!");
      console.log(`📊 HTTP Status: ${status}`);
      console.log(`📌 Content-Type: ${contentType}`);
      
      console.log("\n🔍 วิเคราะห์หน้าเว็บที่ได้รับ:");
      if (text.includes("Sign in") || text.includes("Log in") || text.includes("login")) {
        console.log("👉 สาเหตุ: โปรเจกต์โหนดเป็น 'Private' 🔒");
        console.log("👉 วิธีแก้: คุณต้องไปที่ Repl 'ritual-chain--praphaprawanta'");
        console.log("   แล้วตั้งค่าให้เป็น 'Public' เพื่อให้ Hardhat เข้าถึงได้โดยไม่ต้องใช้รหัสผ่าน");
      } else if (text.includes("replit") || text.includes("Wake up")) {
        console.log("👉 สาเหตุ: โปรเจกต์โหนดกำลังหลับอยู่ (Sleeping) 😴");
        console.log("👉 วิธีแก้: เปิดลิงก์ RPC ใน Browser และกดปุ่ม 'Wake up' แล้วรอจนกว่าหน้าเว็บจะโหลดเสร็จ");
      } else if (status === 404) {
        console.log("👉 สาเหตุ: ไม่พบหน้าเว็บ (404 Not Found)");
        console.log("👉 วิธีแก้: ตรวจสอบ URL ใน .env หรือ Secrets ว่าสะกดถูกต้องหรือไม่");
      } else {
        console.log(`📄 เนื้อหา 200 ตัวแรก:\n${text.substring(0, 200)}...`);
      }
      process.exit(1);
    }
    console.log("✅ [OK] RPC is speaking JSON-RPC correctly.");
  } catch (e) {
    console.log(`❌ [ERROR] เชื่อมต่อ RPC ไม่ได้: ${e.message}`);
    process.exit(1);
  }

  // --- [STAGE 1: ACCOUNT CHECK] ---
  console.log("\n🔍 STAGE 1: Checking Deployer Account...");
  const [deployer] = await ethers.getSigners();
  if (!deployer) {
    console.error("❌ ไม่พบ Account สำหรับการ Deploy! ตรวจสอบ PRIVATE_KEY ใน Secrets");
    process.exit(1);
  }
  
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`👤 Deployer : ${deployer.address}`);
  console.log(`💰 Balance  : ${ethers.formatEther(balance)} tokens`);

  if (balance === 0n) {
    console.error("❌ ยอดเงินไม่พอจ่ายค่าแก๊ส! กรุณาเติมเหรียญเข้ากระเป๋าผู้ Deploy");
    process.exit(1);
  }

  // --- [STAGE 2: DEPLOYMENT] ---
  console.log("\n🛠️  STAGE 2: Invoking Smart Contracts...");

  // 1. Deploy MeeBotMining (MCB Token)
  const MeeBotMining = await ethers.getContractFactory("MeeBotMining");
  console.log("⏳ Deploying MeeBotMining...");
  const mcb = await MeeBotMining.deploy();
  await mcb.waitForDeployment();
  const mcbAddress = await mcb.getAddress();
  console.log(`✅ MCB Token deployed at: ${mcbAddress}`);

  // 2. Deploy NeonovaPortal (NFT)
  const NeonovaPortal = await ethers.getContractFactory("NeonovaPortal");
  console.log("⏳ Deploying NeonovaPortal...");
  const portal = await NeonovaPortal.deploy(mcbAddress);
  await portal.waitForDeployment();
  const portalAddress = await portal.getAddress();
  console.log(`✅ NeonovaPortal deployed at: ${portalAddress}`);

  // --- [STAGE 3: ARTIFACTS] ---
  console.log("\n📝 STAGE 3: Recording Artifacts for Web App...");
  const artifactsDir = path.join(__dirname, "..", "public", "artifacts");
  if (!fs.existsSync(artifactsDir)) fs.mkdirSync(artifactsDir, { recursive: true });

  const config = {
    network: networkName,
    chainId: (await ethers.provider.getNetwork()).chainId.toString(),
    contracts: {
      mcb: { address: mcbAddress, abi: (await hre.artifacts.readArtifact("MeeBotMining")).abi },
      portal: { address: portalAddress, abi: (await hre.artifacts.readArtifact("NeonovaPortal")).abi }
    },
    rpcUrl: rpcUrl,
    deployedAt: new Date().toISOString()
  };

  fs.writeFileSync(
    path.join(artifactsDir, "meebot-master-config.json"),
    JSON.stringify(config, null, 2)
  );

  console.log(`💾 Saved artifacts to: /public/artifacts/meebot-master-config.json`);
  console.log("\n" + "=".repeat(60));
  console.log("🎊  GRAND RITUAL COMPLETE: ALL SYSTEMS ONLINE!  🎊");
  console.log("=".repeat(60) + "\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});