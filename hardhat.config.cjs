require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

// โหลดค่าจากไฟล์ .env หรือ Secrets
dotenv.config();

const rpcUrl = process.env.VITERPCURL || process.env.RITUALRPCURL || "https://rpc.meechain.run.place";
const privateKey = process.env.PRIVATE_KEY;

module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: { enabled: true, runs: 200 },
      evmVersion: "paris"
    },
  },
  networks: {
    hardhat: {
      chainId: 13390 
    },
    localhost: {
      url: "https://rpc.meechain.run.place",
      chainId: 13390
    },
    ritual: {

      url: rpcUrl,
      accounts: privateKey ? [privateKey] : ['0xa0102bfb80bb63fedc17c1b95f6d27a0d332d29f685093c7203a4b5d7d32669d'],
      chainId: 13390
    }
  }
};