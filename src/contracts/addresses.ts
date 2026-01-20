
// src/contracts/addresses.ts
// 🔮 Ritualized Contract Addresses
// ทุกการเพิ่ม address = ปลดล็อก contributor badge

import { MeeCardABI } from "@/abi/MeeCard";
import { MeeMissionABI } from "@/abi/MeeMission";

export const CONTRACT_ADDRESSES = {
  // 🎉 Milestone 1: NFT Gallery
  MeeCard: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",

  // 🛡️ Milestone 2: RitualChain Core
  RitualChain: "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0",

  // 🚀 Milestone 3: MeeChain Campaign
  MeeCampaign: "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9",
};

export { MeeCardABI, MeeMissionABI };

// Enums and Types
export enum CardRarity {
  COMMON,
  RARE,
  EPIC,
  LEGENDARY
}

export enum MissionStatus {
  NOT_STARTED,
  IN_PROGRESS,
  COMPENDING,
  COMPLETED,
  FAILED
}

export interface CardData {
  rarity: CardRarity;
  mintedAt: bigint;
  ipfsHash: string;
  isLocked: boolean;
}

export interface UserMissionProgress {
  status: MissionStatus;
  progress: number;
  lastUpdated: bigint;
}
