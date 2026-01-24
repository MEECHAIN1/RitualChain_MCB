const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

/**
 * 🌌 THE GRAND MEEBOT DEPLOYMENT RITUAL (V5.0 - REPLIT OPTIMIZED)
 * แก้ไขปัญหา 404 Not Found โดยการตรวจสอบ Port Mapping ของ Replit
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

  // --- [STAGE 0: DEEP RPC DIAGNOSTIC] ---
  console.log("\n🧪 STAGE 0: Diagnostic - Checking Ritual Network Health...");
  
  try {
    const response = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: "2.0", method: "eth_blockNumber", params: [], id: 1 })
    });

    if (response.status === 404) {
      console.log("\n❌ [HTTP 404 Error] ตรวจพบปัญหาการเชื่อมต่อ!");
      console.log("--------------------------------------------------");
      console.log("💡 วิธีแก้ไขที่ถูกต้องสำหรับ Replit:");
      console.log("1. ไปที่โปรเจกต์ 'ritual-chain' (Repl ที่คุณรันโหนดไว้)");
      console.log("2. กดปุ่ม [Stop] เพื่อหยุดโหนดเดิม");
      console.log("3. สั่งรันโหนดใหม่ด้วยคำสั่งบังคับพอร์ต 8080 ดังนี้:");
      console.log("\n   👉 npx hardhat node --port 8080\n");
      console.log("4. ตรวจสอบที่หน้า WebView ของ Repl นั้นว่าไม่ขึ้นหน้า 404 ของ Replit");
      console.log("5. กลับมารันสคริปต์นี้ใหม่อีกครั้ง");
      console.log("--------------------------------------------------");
      process.exit(1);
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
        console.log(`\n❌ [ERROR] RPC ตอบกลับเป็น ${response.status} (${contentType})`);
        console.log("💡 สาเหตุ: โหนดเปิดอยู่แต่ไม่ได้เปิดรับ JSON-RPC หรือมีหน้า Login บังอยู่");
        process.exit(1);
    }

    console.log("✅ [OK] Ritual Network is speaking JSON-RPC correctly.");
  } catch (e) {
    console.log(`❌ [CONNECTION ERROR] ไม่สามารถติดต่อ RPC ได้: ${e.message}`);
    process.exit(1);
  }

  // --- [STAGE 1: ACCOUNT & BALANCE] ---
  const [deployer] = await ethers.getSigners();
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`\n👤 Deployer : ${deployer.address}`);
  console.log(`💰 Balance  : ${ethers.formatEther(balance)} tokens`);

  if (balance === 0n) {
      console.log("❌ [ERROR] ยอดเงินเป็น 0! กรุณาเติมเหรียญที่ Faucet ของโหนด Ritual ก่อน");
      process.exit(1);
  }

  // --- [STAGE 2: DEPLOYMENT] ---
  console.log("\n🛠️  STAGE 2: Invoking Smart Contracts...");

  // 1. Deploy MeeBotMining (MCB Token)
  const MeeBotMining = await ethers.getContractFactory("MeeBotMining");
  const mcb = await MeeBotMining.deploy();
  await mcb.waitForDeployment();
  const mcbAddress = await mcb.getAddress();
  console.log(`✅ MeeBotMining deployed at: ${mcbAddress}`);

  // 2. Deploy NeonovaPortal (NFT)
  const NeonovaPortal = await ethers.getContractFactory("NeonovaPortal");
  const nft = await NeonovaPortal.deploy(mcbAddress);
  await nft.waitForDeployment();
  const nftAddress = await nft.getAddress();
  console.log(`✅ NeonovaPortal deployed at: ${nftAddress}`);

  // --- [STAGE 3: RECORDING ARTIFACTS] ---
  const artifactsDir = path.join(process.cwd(), "public", "artifacts");
  if (!fs.existsSync(artifactsDir)) fs.mkdirSync(artifactsDir, { recursive: true });

  const config = {
    network: networkName,
    contracts: {
      mcb: { address: mcbAddress, abi: (await hre.artifacts.readArtifact("MeeBotMining")).abi },
      portal: { address: nftAddress, abi: (await hre.artifacts.readArtifact("NeonovaPortal")).abi }
    },
    deployedAt: new Date().toISOString()
  };

  fs.writeFileSync(path.join(artifactsDir, "meebot-master-config.json"), JSON.stringify(config, null, 2));
  console.log(`\n💾 Artifacts saved successfully!`);
  console.log("\n" + "=".repeat(60));
  console.log("🎊  GRAND RITUAL COMPLETE: ALL SYSTEMS ONLINE!  🎊");
  console.log("=".repeat(60) + "\n");
}

main().catch((error) => {
  console.error("\n💀 [DEPLOYMENT FAILED]:", error.message);
  process.exit(1);
});