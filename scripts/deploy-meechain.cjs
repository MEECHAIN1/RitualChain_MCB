import hre from "hardhat";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from 'url';
import { getFastestProvider } from "./rpc-selector"; // ตรวจสอบว่ามีไฟล์นี้อยู่ในโฟลเดอร์เดียวกัน
import * as dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * @dev ฟังก์ชันรอยืนยัน Block เพื่อให้ Explorer ตรวจพบข้อมูล
 */
async function waitForConfirmations(contract: any, blocks: number = 5) {
  console.log(`\n⏳ [WAIT] กำลังรอยืนยัน ${blocks} Blocks เพื่อความศักดิ์สิทธิ์ของโค้ด...`);
  const deploymentTx = contract.deploymentTransaction();
  if (deploymentTx) {
    await deploymentTx.wait(blocks);
  }
}

async function main() {
  console.log("\n" + "=".repeat(60));
  console.log("🌌  THE MEECHAIN GRAND DEPLOYMENT RITUAL  🌌");
  console.log("=".repeat(60));

  // 1. ⚡ ขั้นตอนการเลือก RPC
  const fastestProvider = await getFastestProvider();
  
  if (!process.env.PRIVATE_KEY) {
    throw new Error("❌ [ERROR] ไม่พบ PRIVATE_KEY ในไฟล์ .env");
  }
  
  const { ethers } = hre as any;
  const deployer = new ethers.Wallet(process.env.PRIVATE_KEY, fastestProvider);
  
  console.log("\n📡 [NETWORK] เชื่อมต่อผ่าน Node ที่เร็วที่สุดสำเร็จ");
  console.log(`👤 [ACCOUNT] บัญชีผู้ทำพิธี: ${deployer.address}`);
  const balance = await fastestProvider.getBalance(deployer.address);
  console.log(`💰 [BALANCE] ยอดคงเหลือ: ${ethers.formatEther(balance)} MCB`);
  console.log("-".repeat(60));

  // --- [PHASE 1: DEPLOYMENT] ---
  console.log("\n🛠️  [PHASE 1] เริ่มการอัญเชิญ Smart Contracts...");

  // 1. Deploy MeeCard (NFT)
  console.log("\n🎴  Deploying: MeeCard (NFT)...");
  const MeeCard = await ethers.getContractFactory("MeeBotNFT", deployer);
  const meeCard = await MeeCard.deploy();
  await meeCard.waitForDeployment();
  const meeCardAddress = await meeCard.getAddress();
  console.log(`   ✅ Success! MeeCard อยู่ที่: ${meeCardAddress}`);

  // 2. Deploy MeeMission
  console.log("\n🎯  Deploying: MeeMission...");
  const MeeMission = await ethers.getContractFactory("MeeMission", deployer);
  const meeMission = await MeeMission.deploy(meeCardAddress);
  await meeMission.waitForDeployment();
  const meeMissionAddress = await meeMission.getAddress();
  console.log(`   ✅ Success! MeeMission อยู่ที่: ${meeMissionAddress}`);

  // 3. Deploy MeeReward
  console.log("\n🎁  Deploying: MeeReward...");
  const MeeReward = await ethers.getContractFactory("MeeReward", deployer);
  const meeReward = await MeeReward.deploy(meeCardAddress, meeMissionAddress);
  await meeReward.waitForDeployment();
  const meeRewardAddress = await meeReward.getAddress();
  console.log(`   ✅ Success! MeeReward อยู่ที่: ${meeRewardAddress}`);

  // --- [PHASE 2: VERIFICATION] ---
  console.log("\n" + "-".repeat(60));
  console.log("🔍  [PHASE 2] เริ่มการยืนยันความโปร่งใส (Verification)...");
  console.log("-".repeat(60));

  // รอให้ Network เสถียร (แนะนำ 6 blocks)
  await waitForConfirmations(meeReward, 6);

  const verifyContract = async (name: string, icon: string, address: string, args: any[] = []) => {
    try {
      console.log(`\n${icon}  กำลังยืนยัน ${name} ที่ ${address}...`);
      await (hre as any).run("verify:verify", {
        address: address,
        constructorArguments: args,
      });
      console.log(`   ✨ Verified Successfully!`);
    } catch (err: any) {
      if (err.message.includes("Already Verified")) {
        console.log(`   📜 ข้อมูลมีอยู่แล้วบน Block Explorer`);
      } else {
        console.error(`   ❌ Verification Failed: ${err.message}`);
      }
    }
  };

  await verifyContract("MeeCard", "🎴", meeCardAddress);
  await verifyContract("MeeMission", "🎯", meeMissionAddress, [meeCardAddress]);
  await verifyContract("MeeReward", "🎁", meeRewardAddress, [meeCardAddress, meeMissionAddress]);

  // --- [PHASE 3: PERSISTENCE & ARTIFACTS] ---
  console.log("\n" + "-".repeat(60));
  console.log("📝  [PHASE 3] การบันทึกหลักฐานการทำพิธี (Artifacts)...");
  
  // 1. อัปเดตไฟล์ .env
  const envPath = path.resolve(__dirname, "../../.env"); // ปรับ path ตามโครงสร้างโปรเจกต์
  if (fs.existsSync(envPath)) {
      let envContent = fs.readFileSync(envPath, "utf8");
      const updateEnvVar = (key: string, value: string) => {
        const regex = new RegExp(`${key}=.*`, "g");
        envContent = regex.test(envContent) 
          ? envContent.replace(regex, `${key}=${value}`)
          : envContent + `\n${key}=${value}`;
      }

      updateEnvVar("VITE_NFT_CONTRACT_ADDRESS", meeCardAddress);
      updateEnvVar("VITE_MISSION_CONTRACT_ADDRESS", meeMissionAddress);
      updateEnvVar("VITE_REWARD_CONTRACT_ADDRESS", meeRewardAddress);
      
      fs.writeFileSync(envPath, envContent);
      console.log("✅ [ENV] อัปเดตที่อยู่สัญญาในไฟล์ .env เรียบร้อย");
  }

  // 2. บันทึก JSON Deployment Info (เหมือนในสคริปต์เดิมของคุณ)
  const deploymentInfo = {
    network: 'RitualChain',
    timestamp: new Date().toISOString(),
    deployer: deployer.address,
    contracts: {
      MeeCard: meeCardAddress,
      MeeMission: meeMissionAddress,
      MeeReward: meeRewardAddress,
    }
  };

  const artifactsDir = path.resolve(process.cwd(), 'public', 'artifacts');
  if (!fs.existsSync(artifactsDir)) fs.mkdirSync(artifactsDir, { recursive: true });
  
  const deployPath = path.join(artifactsDir, 'meechain-deploy.json');
  fs.writeFileSync(deployPath, JSON.stringify(deploymentInfo, null, 2));
  console.log(`💾 [JSON] บันทึกข้อมูลที่: ${deployPath}`);

  console.log("\n" + "=".repeat(60));
  console.log("🎊  CONGRATULATIONS: MEECHAIN RITUAL COMPLETE!  🎊");
  console.log("=".repeat(60) + "\n");
}

main().catch((error) => {
  console.error("\n💀 [FATAL ERROR] พิธีกรรมล้มเหลว:");
  console.error(error);
  process.exit(1);
});