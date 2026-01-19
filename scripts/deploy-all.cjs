console.log(">>>> [DEBUG] File scripts/deploy.cjs is being executed...");

const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

/**
 * 🌌 THE GRAND MEEBOT DEPLOYMENT RITUAL (WEB-READY VERSION)
 * สคริปต์สำหรับการ Deploy และเตรียมข้อมูลสำหรับ Frontend
 */
async function main() {
  const { ethers } = hre;

  console.log("\n" + "=".repeat(60));
  console.log("🌌  THE GRAND MEEBOT DEPLOYMENT RITUAL  🌌");
  console.log("=".repeat(60));

  const networkName = hre.network.name;
  const rpcUrl = hre.network.config.url;

  console.log(`📡 Network: ${networkName}`);
  console.log(`🔗 RPC URL: ${rpcUrl}`);

  // --- [STAGE 0: RPC CHECK] ---
  console.log("\n🧪 STAGE 0: Diagnostic - Checking RPC...");
  try {
    const response = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: "2.0", method: "eth_blockNumber", params: [], id: 1 })
    });
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      console.log("❌ [ERROR] RPC ยังไม่พร้อมใช้งาน (ตอบกลับเป็น HTML)");
      console.log("👉 กรุณาเปิด URL ของ RPC ใน Browser เพื่อปลุกโหนดก่อนครับ");
      process.exit(1);
    }
    console.log("✅ [OK] RPC is alive.");
  } catch (e) {
    console.log("❌ [ERROR] ไม่สามารถเชื่อมต่อ RPC ได้");
    process.exit(1);
  }

  // --- [STAGE 1: DEPLOYMENT] ---
  console.log("\n🛠️  STAGE 1: Deploying MeeBotMining...");
  const [deployer] = await ethers.getSigners();
  const MeeBotMining = await ethers.getContractFactory("MeeBotMining");
  const contract = await MeeBotMining.deploy();

  console.log("🚀 Transaction sent. Waiting for confirmation...");
  await contract.waitForDeployment();
  const address = await contract.getAddress();
  console.log(`✅ Success! Deployed at: ${address}`);

  // --- [STAGE 2: PREPARE FRONTEND ARTIFACTS] ---
  console.log("\n📝 STAGE 2: Preparing Web Artifacts...");

  const artifactsDir = path.join(__dirname, "..", "public", "artifacts");
  if (!fs.existsSync(artifactsDir)) fs.mkdirSync(artifactsDir, { recursive: true });

  // ดึง ABI ของ Contract เพื่อให้ Frontend ใช้งานได้ทันที
  const artifact = hre.artifacts.readArtifactSync("MeeBotMining");

  const webConfig = {
    address: address,
    network: networkName,
    chainId: (await ethers.provider.getNetwork()).chainId.toString(),
    rpcUrl: rpcUrl,
    abi: artifact.abi, // ใส่ ABI ลงไปในไฟล์เดียวเลยเพื่อความสะดวก
    deployedAt: new Date().toISOString(),
  };

  fs.writeFileSync(
    path.join(artifactsDir, "meebot-config.json"),
    JSON.stringify(webConfig, null, 2)
  );

  console.log(`💾 Saved web config to: /public/artifacts/meebot-config.json`);
  console.log("\n" + "=".repeat(60));
  console.log("🎊  ALL SYSTEMS READY FOR FRONTEND  🎊");
  console.log("=".repeat(60) + "\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});console.log(">>>> [DEBUG] File scripts/deploy.cjs is being executed...");

const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

/**
 * 🌌 THE GRAND MEEBOT DEPLOYMENT RITUAL (WEB-READY VERSION)
 * สคริปต์สำหรับการ Deploy และเตรียมข้อมูลสำหรับ Frontend
 */
async function main() {
  const { ethers } = hre;

  console.log("\n" + "=".repeat(60));
  console.log("🌌  THE GRAND MEEBOT DEPLOYMENT RITUAL  🌌");
  console.log("=".repeat(60));

  const networkName = hre.network.name;
  const rpcUrl = hre.network.config.url;

  console.log(`📡 Network: ${networkName}`);
  console.log(`🔗 RPC URL: ${rpcUrl}`);

  // --- [STAGE 0: RPC CHECK] ---
  console.log("\n🧪 STAGE 0: Diagnostic - Checking RPC...");
  try {
    const response = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: "2.0", method: "eth_blockNumber", params: [], id: 1 })
    });
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      console.log("❌ [ERROR] RPC ยังไม่พร้อมใช้งาน (ตอบกลับเป็น HTML)");
      console.log("👉 กรุณาเปิด URL ของ RPC ใน Browser เพื่อปลุกโหนดก่อนครับ");
      process.exit(1);
    }
    console.log("✅ [OK] RPC is alive.");
  } catch (e) {
    console.log("❌ [ERROR] ไม่สามารถเชื่อมต่อ RPC ได้");
    process.exit(1);
  }

  // --- [STAGE 1: DEPLOYMENT] ---
  console.log("\n🛠️  STAGE 1: Deploying MeeBotMining...");
  const [deployer] = await ethers.getSigners();
  const MeeBotMining = await ethers.getContractFactory("MeeBotMining");
  const contract = await MeeBotMining.deploy();
  
  console.log("🚀 Transaction sent. Waiting for confirmation...");
  await contract.waitForDeployment();
  const address = await contract.getAddress();
  console.log(`✅ Success! Deployed at: ${address}`);

  // --- [STAGE 2: PREPARE FRONTEND ARTIFACTS] ---
  console.log("\n📝 STAGE 2: Preparing Web Artifacts...");
  
  const artifactsDir = path.join(__dirname, "..", "public", "artifacts");
  if (!fs.existsSync(artifactsDir)) fs.mkdirSync(artifactsDir, { recursive: true });

  // ดึง ABI ของ Contract เพื่อให้ Frontend ใช้งานได้ทันที
  const artifact = hre.artifacts.readArtifactSync("MeeBotMining");

  const webConfig = {
    address: address,
    network: networkName,
    chainId: (await ethers.provider.getNetwork()).chainId.toString(),
    rpcUrl: rpcUrl,
    abi: artifact.abi, // ใส่ ABI ลงไปในไฟล์เดียวเลยเพื่อความสะดวก
    deployedAt: new Date().toISOString(),
  };

  fs.writeFileSync(
    path.join(artifactsDir, "meebot-config.json"),
    JSON.stringify(webConfig, null, 2)
  );

  console.log(`💾 Saved web config to: /public/artifacts/meebot-config.json`);
  console.log("\n" + "=".repeat(60));
  console.log("🎊  ALL SYSTEMS READY FOR FRONTEND  🎊");
  console.log("=".repeat(60) + "\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});