require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/**
 * 🌌 MEEBOT HARDHAT CONFIGURATION (FIXED)
 * ปรับ Chain ID ให้เป็น 13390 เพื่อให้ตรงกับมาตรฐาน Local Node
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
      chainId: 13390 
    },
    localhost: {
      url: "https://5617d570-5529-4af4-a094-326f4dc0a7a7-00-2l6ggkxwpanxa.pike.replit.dev:3002",
      chainId: 13390
    },
    ritual: {
      url: process.env.VITERPCURL || 'https://5617d570-5529-4af4-a094-326f4dc0a7a7-00-2l6ggkxwpanxa.pike.replit.dev:3002',
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    }
  }
};