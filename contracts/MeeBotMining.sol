// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title MeeBotMining
 * @dev ระบบขุดเหรียญ MeeCoin (MCB) ที่เพิ่มระบบ Greeter (Miner Message) เข้าไป
 */
contract MeeBotMining is ERC20, Ownable, ReentrancyGuard {

    // อัตราการขุด: 10 MCB ต่อ 1 Block
    uint256 public constant MINE_RATE = 10 * 10**18; 

    struct Miner {
        uint256 lastUpdateBlock;    // Block ล่าสุดที่มีการคำนวณรางวัล
        uint256 accumulatedRewards; // รางวัลที่สะสมไว้
        bool isMining;              // สถานะการขุดปัจจุบัน
        string greeting;            // ข้อความทักทาย/สถานะของนักขุด (จากแนวคิด Greeter)
    }

    mapping(address => Miner) public miners;

    event StartedMining(address indexed user, uint256 startBlock, string greeting);
    event StoppedMining(address indexed user, uint256 stopBlock, uint256 rewardEarned);
    event ClaimedRewards(address indexed user, uint256 amount);
    event GreetingChanged(address indexed user, string newGreeting);

    constructor() ERC20("MeeCoin", "MCB") Ownable(msg.sender) {}

    /**
     * @dev เริ่มต้นการขุด พร้อมกำหนดข้อความทักทายเริ่มต้น
     */
    function startMining(string memory _initialGreeting) external {
        Miner storage miner = miners[msg.sender];
        require(!miner.isMining, "Already mining!");

        miner.lastUpdateBlock = block.number;
        miner.isMining = true;
        miner.greeting = _initialGreeting;

        emit StartedMining(msg.sender, block.number, _initialGreeting);
    }

    /**
     * @dev เปลี่ยนข้อความทักทายของนักขุด (คล้าย setGreeting ใน Greeter)
     */
    function setMinerGreeting(string memory _newGreeting) external {
        miners[msg.sender].greeting = _newGreeting;
        emit GreetingChanged(msg.sender, _newGreeting);
    }

    /**
     * @dev อ่านข้อความทักทายของนักขุด (คล้าย greet ใน Greeter)
     */
    function getMinerGreeting(address _user) external view returns (string memory) {
        return miners[_user].greeting;
    }

    /**
     * @dev หยุดการขุด และเก็บรางวัลที่ได้ไว้ใน accumulatedRewards
     */
    function stopMining() external {
        Miner storage miner = miners[msg.sender];
        require(miner.isMining, "Not mining!");

        uint256 rewards = _calculatePending(miner);

        miner.accumulatedRewards += rewards;
        miner.isMining = false;
        miner.lastUpdateBlock = 0;

        emit StoppedMining(msg.sender, block.number, rewards);
    }

    /**
     * @dev ดูจำนวนเหรียญรวมที่สามารถกด Claim ได้
     */
    function pendingRewards(address _user) public view returns (uint256) {
        Miner storage miner = miners[_user];
        return miner.accumulatedRewards + _calculatePending(miner);
    }

    function _calculatePending(Miner storage miner) internal view returns (uint256) {
        if (!miner.isMining || block.number <= miner.lastUpdateBlock) {
            return 0;
        }
        uint256 blocksPassed = block.number - miner.lastUpdateBlock;
        return blocksPassed * MINE_RATE;
    }

    /**
     * @dev กดรับเหรียญทั้งหมดที่ขุดได้
     */
    function claim() external nonReentrant {
        Miner storage miner = miners[msg.sender];
        uint256 reward = pendingRewards(msg.sender);

        require(reward > 0, "No rewards to claim");

        miner.accumulatedRewards = 0;
        if (miner.isMining) {
            miner.lastUpdateBlock = block.number;
        }

        _mint(msg.sender, reward);

        emit ClaimedRewards(msg.sender, reward);
    }

    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }
}