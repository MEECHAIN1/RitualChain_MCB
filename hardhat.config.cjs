require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/**
 * 🌌 MEEBOT HARDHAT CONFIGURATION (FIXED)
 * ปรับ Chain ID ให้เป็น 31337 เพื่อให้ตรงกับมาตรฐาน Local Node
 */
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
      chainId: 31337 
    },
    localhost: {
      url: "http://127.0.0.1:8080",
      chainId: 31337,
    },
    ritual: {
      url: process.env.VITERPCURL || "https://ritual-chain--praphaprawanta.replit.app",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    }
  }
};