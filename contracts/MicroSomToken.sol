// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MicroSomToken
 * @dev ERC-20 MICRO token for MicroSom protocol rewards
 * @notice No pre-mine, only on-chain minting for team milestones and loyalty rewards
 */
contract MicroSomToken is ERC20, Ownable {
    uint256 public constant MAX_SUPPLY = 1_000_000 * 10**18; // 1M MICRO tokens
    
    // Authorized minters (TeamManager and MicroSomCore contracts)
    mapping(address => bool) public authorizedMinters;
    
    event MinterAdded(address indexed minter);
    event MinterRemoved(address indexed minter);
    event TokensMinted(address indexed to, uint256 amount, string reason);
    
    constructor() ERC20("MicroSom Token", "MICRO") Ownable(msg.sender) {}
    
    /**
     * @dev Add authorized minter (only owner)
     * @param minter Address to authorize for minting
     */
    function addMinter(address minter) external onlyOwner {
        require(minter != address(0), "Invalid minter address");
        authorizedMinters[minter] = true;
        emit MinterAdded(minter);
    }
    
    /**
     * @dev Remove authorized minter (only owner)
     * @param minter Address to remove from minting authorization
     */
    function removeMinter(address minter) external onlyOwner {
        authorizedMinters[minter] = false;
        emit MinterRemoved(minter);
    }
    
    /**
     * @dev Mint MICRO tokens (only authorized minters)
     * @param to Recipient address
     * @param amount Amount to mint
     * @param reason Reason for minting (team milestone, loyalty, etc.)
     */
    function mint(address to, uint256 amount, string memory reason) external {
        require(authorizedMinters[msg.sender], "Not authorized to mint");
        require(to != address(0), "Cannot mint to zero address");
        require(amount > 0, "Amount must be greater than 0");
        require(totalSupply() + amount <= MAX_SUPPLY, "Exceeds maximum supply");
        
        _mint(to, amount);
        emit TokensMinted(to, amount, reason);
    }
    
    /**
     * @dev Get remaining mintable supply
     * @return Remaining tokens that can be minted
     */
    function remainingSupply() external view returns (uint256) {
        return MAX_SUPPLY - totalSupply();
    }
    
    /**
     * @dev Check if address is authorized minter
     * @param minter Address to check
     * @return True if authorized, false otherwise
     */
    function isMinter(address minter) external view returns (bool) {
        return authorizedMinters[minter];
    }
}