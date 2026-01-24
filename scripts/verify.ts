import hre from "hardhat";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from 'url';
import { getFastestProvider } from "./rpc-selector";
import * as dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * @dev ฟังก์ชันช่วยเหลือสำหรับการรอ Block Confirmations
 */
async function waitForConfirmations(contract: any, blocks: number = 5) {
  console.log(`⏳ [WAIT] กำลังรอยืนยันธุรกรรมจำนวน ${blocks} Blocks เพื่อความเสถียร...`);
  const deploymentTx = contract.deploymentTransaction();
  if (deploymentTx) {
    await deploymentTx.wait(blocks);
  }
}

async function main() {
  console.log("\n" + "=".repeat(60));
  console.log("🌌  THE GRAND DEPLOYMENT RITUAL  🌌");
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
  console.log(`💰 [BALANCE] ยอดคงเหลือ: ${ethers.formatEther(balance)} ETH`);
  console.log("-".repeat(60));

  // --- [PHASE 1: DEPLOYMENT] ---
  console.log("\n🛠️  [PHASE 1] เริ่มการอัญเชิญ Smart Contracts...");

  // Deploy MeeToken (MCB)
  console.log("\n🪙  Deploying: MeeToken (MCB)...");
  const MeeToken = await ethers.getContractFactory("MeeToken", deployer);
  const meeToken = await MeeToken.deploy();
  await meeToken.waitForDeployment();
  const meeTokenAddress = await meeToken.getAddress();
  console.log(`   ✅ Success! Address: ${meeTokenAddress}`);

  // Deploy MeeBotNFT
  console.log("\n🤖  Deploying: MeeBotNFT...");
  const MeeBotNFT = await ethers.getContractFactory("MeeBotNFT", deployer);
  const nft = await MeeBotNFT.deploy();
  await nft.waitForDeployment();
  const nftAddress = await nft.getAddress();
  console.log(`   ✅ Success! Address: ${nftAddress}`);

  // Deploy MeeBotStaking
  console.log("\n🥩  Deploying: MeeBotStaking...");
  const MeeBotStaking = await ethers.getContractFactory("MeeBotStaking", deployer);
  const staking = await MeeBotStaking.deploy(meeTokenAddress, nftAddress);
  await staking.waitForDeployment();
  const stakingAddress = await staking.getAddress();
  console.log(`   ✅ Success! Address: ${stakingAddress}`);

  // --- [PHASE 2: VERIFICATION] ---
  console.log("\n" + "-".repeat(60));
  console.log("🔍  [PHASE 2] เริ่มการยืนยันความโปร่งใส (Verification)...");
  console.log("-".repeat(60));

  await waitForConfirmations(staking, 6);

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
        console.log(`   📜 ข้อมูลมีอยู่บนบล็อกเชนแล้ว (Already Verified)`);
      } else {
        console.error(`   ❌ Verification Failed: ${err.message}`);
      }
    }
  };

  await verifyContract("MeeToken", "Ⓜ", meeTokenAddress);
  await verifyContract("MeeBotNFT", "🤖", nftAddress);
  await verifyContract("MeeBotStaking", "🥩", stakingAddress, [meeTokenAddress, nftAddress]);

  // --- [PHASE 3: ENV & PINATA UPDATE] ---
  console.log("\n" + "-".repeat(60));
  console.log("📝  [PHASE 3] กำลังอัปเดตค่าพารามิเตอร์และ Pinata...");

  const envPath = path.resolve(__dirname, "../.env");
  if (fs.existsSync(envPath)) {
      let envContent = fs.readFileSync(envPath, "utf8");

      const updateEnvVar = (key: string, value: string) => {
        const regex = new RegExp(`${key}=.*`, "g");
        if (regex.test(envContent)) {
            envContent = envContent.replace(regex, `${key}=${value}`);
        } else {
            envContent += `\n${key}=${value}`;
        }
      }

      // บันทึกที่อยู่สัญญา
      updateEnvVar("VITE_NFT_CONTRACT_ADDRESS", nftAddress);
      updateEnvVar("VITE_STAKING_CONTRACT_ADDRESS", stakingAddress);
      updateEnvVar("VITE_TOKEN_CONTRACT_ADDRESS", meeTokenAddress);

      // บันทึกค่า Pinata ที่ได้รับมอบมา
      updateEnvVar("VITE_PINATA_API_KEY", "9adc1b90e80c62b6453f");
      updateEnvVar("VITE_PINATA_API_SECRET", "b506a274466f4fda765af877adcb36897b2b9c63e61a83c35714dd570560591d");
      updateEnvVar("VITE_PINATA_JWT", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiJkYTEwNTM2Ni0wY2JkLTRjZWEtYjcwOS00NWE4ZmZlNTJiOTUiLCJlbWFpbCI6InBvdXJpMTk5MDI4QGdtYWlsLmNvbSIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJwaW5fcG9saWN5Ijp7InJlZ2lvbnMiOlt7ImRlc2lyZWRSZXBsaWNhdGlvbkNvdW50IjoxLCJpZCI6IkZSQTEifSx7ImRlc2lyZWRSZXBsaWNhdGlvbkNvdW50IjoxLCJpZCI6Ik5ZQzEifV0sInZlcnNpb24iOjF9LCJtZmFfZW5hYmxlZCI6ZmFsc2UsInN0YXR1cyI6IkFDVElWRSJ9LCJhdXRoZW50aWNhdGlvblR5cGUiOiJzY29wZWRLZXkiLCJzY29wZWRLZXlLZXkiOiI5YWRjMWI5MGU4MGM2MmI2NDUzZiIsInNjb3BlZEtleVNlY3JldCI6ImI1MDZhMjc0NDY2ZjRmZGE3NjVhZjg3N2FkY2IzNjg5N2IyYjljNjNlNjFhODNjMzU3MTRkZDU3MDU2MDU5MWQiLCJleHAiOjE3OTk3MjgzODB9.HFb6NqVc_TzScpsS8gPDS1sB-An5MDtLmHQp05ZdZHk");
      updateEnvVar("VITE_PINATA_GATEWAY", "tan-familiar-impala-721.mypinata.cloud");

      fs.writeFileSync(envPath, envContent);
      console.log("✅ [SYSTEM] อัปเดตที่อยู่สัญญาและค่า Pinata ในไฟล์ .env เรียบร้อย");
  }

  console.log("\n" + "=".repeat(60));
  console.log("🎊  CONGRATULATIONS: RITUAL COMPLETE!  🎊");
  console.log("=".repeat(60) + "\n");
}

main().catch((error) => {
  console.error("\n💀 [FATAL ERROR] พิธีกรรมล้มเหลว:");
  console.error(error);
  process.exit(1);
});