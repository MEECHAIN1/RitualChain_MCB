// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract Marketplace is Ownable {
    uint256 public price = 0.1 ether;

    constructor(address initialOwner) Ownable(initialOwner) {
    }

    function buyNFT(address nftAddress, uint256 tokenId) external payable {
        require(msg.value >= price, "Insufficient payment");
        IERC721(nftAddress).safeTransferFrom(owner(), msg.sender, tokenId);
    }

    function setPrice(uint256 newPrice) external onlyOwner {
        price = newPrice;
    }
}
