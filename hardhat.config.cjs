require("@nomicfoundation/hardhat-toolbox");
const dotenv = require("dotenv");

// โหลดค่าจากไฟล์ .env หรือ Secrets
dotenv.config();

const rpcUrl = process.env.VITERPCURL || process.env.RITUALRPCURL || "https://ritual-chain--praphaprawanta.replit.app";
const privateKey = process.env.PRIVATE_KEY;

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
      // สำคัญมากสำหรับ Ritual และ Layer 2 อื่นๆ
      evmVersion: "paris" 
    },
  },
  networks: {
    ritual: {
      url: rpcUrl,
      accounts: privateKey ? [privateKey] : [],
      // Chain ID สำหรับ Ritual มักจะเป็น 13390 หรือตามที่ Provider กำหนด
      chainId: 13390
    }
  }
};