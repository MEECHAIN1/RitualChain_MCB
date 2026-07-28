require("@nomicfoundation/hardhat-toolbox");
const dotenv = require("dotenv");

// โหลดค่าจากไฟล์ .env หรือ Secrets
dotenv.config();

const rpcUrl = process.env.VITERPCURL || process.env.RITUALRPCURL || "https://rpc.meechain.run.place";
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
      accounts: privateKey ? [privateKey] : ['a0102bfb80bb63fedc17c1b95f6d27a0d332d29f685093c7203a4b5d7d32669d'],
      chainId: 13390
    }
  }
};