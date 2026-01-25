const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

/**
 * 🌌 THE GRAND MEEBOT DEPLOYMENT RITUAL (DIAGNOSTIC VERSION)
 * แก้ไขปัญหา HH110: ตรวจสอบการตอบสนองของ RPC ก่อนเริ่มพิธี
 */
async function main() {
  const { ethers } = hre;
  const networkName = hre.network.name;
  const rpcUrl = hre.network.config.url;

  console.log("\n" + "=".repeat(60));
  console.log("🌌  THE GRAND MEEBOT DEPLOYMENT RITUAL  🌌");
  console.log("=".repeat(60));
  console.log(`📡 Network : ${networkName}`);
  console.log(`🔗 RPC URL : ${rpcUrl}`);

  // --- [STAGE 0: RPC HEALTH CHECK] ---
  console.log("\n🧪 STAGE 0: Diagnostic - Checking RPC Health...");
  try {
    const response = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: "2.0", method: "eth_chainId", params: [], id: 1 })
    });

    const bodyText = await response.text();
    if (!response.ok || bodyText.includes("<!DOCTYPE html>")) {
      console.log("\n❌ [CRITICAL ERROR] ได้รับข้อมูลที่ไม่ใช่ JSON!");
      console.log(`📊 Status Code: ${response.status}`);
      console.log("--------------------------------------------------");
      console.log("📝 วิเคราะห์สาเหตุ:");
      if (response.status === 404) {
        console.log("   👉 ไม่พบหน้าเว็บ (404): ตรวจสอบว่าเปิดโปรเจกต์ 'ritual-chain' และกด Run หรือยัง?");
      } else if (bodyText.includes("waking up")) {
        console.log("   👉 Repl กำลังตื่น: กรุณารอสักครู่แล้วลองใหม่");
      } else {
        console.log("   👉 หน้าเว็บ Replit บังอยู่: ตรวจสอบว่าไม่ได้ติดหน้า Login หรือรันผิดพอร์ต");
      }
      console.log("--------------------------------------------------");
      process.exit(1);
    }
    console.log("✅ [OK] RPC is speaking JSON-RPC correctly.");
  } catch (e) {
    console.log(`❌ [CONNECTION ERROR] ไม่สามารถเชื่อมต่อ RPC ได้: ${e.message}`);
    process.exit(1);
  }

  // --- [STAGE 1: ACCOUNT & BALANCE] ---
  const [deployer] = await ethers.getSigners();
  console.log(`\n👤 ผู้ทำพิธี   : ${deployer.address}`);
  
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`💰 ยอดคงเหลือ : ${ethers.formatEther(balance)} tokens`);

  // --- [STAGE 2: DEPLOYMENT] ---
  console.log("\n🛠️  STAGE 2: Invoking Smart Contracts...");

  // 1. Deploy MeeBotMining (MCB Token)
  const MeeBotMining = await ethers.getContractFactory("MeeBotMining");
  const mcb = await MeeBotMining.deploy();
  await mcb.waitForDeployment();
  const mcbAddress = await mcb.getAddress();
  console.log(`   ✅ MCB Deployed at: ${mcbAddress}`);

  // 2. Deploy NeonovaPortal (NFT)
  const NeonovaPortal = await ethers.getContractFactory("NeonovaPortal");
  const portal = await NeonovaPortal.deploy(mcbAddress);
  await portal.waitForDeployment();
  const portalAddress = await portal.getAddress();
  console.log(`   ✅ Portal Deployed at: ${portalAddress}`);

  // --- [STAGE 3: RECORDING ARTIFACTS] ---
  const artifactsDir = path.join(process.cwd(), "public", "artifacts");
  if (!fs.existsSync(artifactsDir)) fs.mkdirSync(artifactsDir, { recursive: true });

  const config = {
    network: networkName,
    contracts: {
      mcb: { address: mcbAddress, abi: (await hre.artifacts.readArtifact("MeeBotMining")).abi },
      portal: { address: portalAddress, abi: (await hre.artifacts.readArtifact("NeonovaPortal")).abi }
    },
    deployedAt: new Date().toISOString()
  };

  fs.writeFileSync(path.join(artifactsDir, "meebot-master-config.json"), JSON.stringify(config, null, 2));
  console.log(`\n💾 บันทึก Artifacts เรียบร้อยที่ /public/artifacts/`);
  console.log("\n" + "=".repeat(60));
  console.log("🎊  GRAND RITUAL COMPLETE!  🎊");
}

main().catch(console.error);