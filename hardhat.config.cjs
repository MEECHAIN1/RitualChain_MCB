// ห้าม require("hardhat") ในไฟล์นี้เด็ดขาด
require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
      evmVersion: "paris"
    },
  },
  networks: {
    // โหนดที่จะรันใน Terminal
    localhost: {
      url: "http://127.0.0.1:8080",
      chainId: 31337,
    },
    // เครือข่าย Ritual
    ritual: {
      url: process.env.VITERPCURL || "https://ritual-chain--praphaprawanta.replit.app",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    }
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts"
  }
};