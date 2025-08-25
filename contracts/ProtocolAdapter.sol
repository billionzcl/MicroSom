// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title ProtocolAdapter
 * @dev Adapter for integrating with Somnia-native DeFi protocols
 * @notice Handles yield farming across SomniaSwap LP and SomniaLend
 */
contract ProtocolAdapter is Ownable, ReentrancyGuard {
    
    struct ProtocolInfo {
        address protocolAddress;
        uint256 currentAPR; // APR in basis points (10000 = 100%)
        bool isActive;
        string protocolName;
    }
    
    // Protocol registry
    mapping(uint256 => ProtocolInfo) public protocols;
    uint256 public protocolCount;
    
    // Supported tokens
    mapping(address => bool) public supportedTokens;
    
    // Events
    event ProtocolAdded(uint256 indexed protocolId, address protocolAddress, string name);
    event ProtocolUpdated(uint256 indexed protocolId, uint256 newAPR, bool isActive);
    event YieldDeposited(uint256 indexed protocolId, address token, uint256 amount);
    event YieldWithdrawn(uint256 indexed protocolId, address token, uint256 amount);
    
    constructor() Ownable(msg.sender) {
        // Initialize with mock Somnia protocols for testnet
        _addProtocol(address(0x1111111111111111111111111111111111111111), "SomniaSwap LP", 1200); // 12% APR
        _addProtocol(address(0x2222222222222222222222222222222222222222), "SomniaLend Supply", 800); // 8% APR
    }
    
    /**
     * @dev Add supported token
     * @param token Token address to support
     */
    function addSupportedToken(address token) external onlyOwner {
        require(token != address(0), "Invalid token address");
        supportedTokens[token] = true;
    }
    
    /**
     * @dev Add new protocol
     * @param protocolAddress Address of the protocol contract
     * @param name Protocol name
     * @param initialAPR Initial APR in basis points
     */
    function addProtocol(address protocolAddress, string memory name, uint256 initialAPR) external onlyOwner {
        _addProtocol(protocolAddress, name, initialAPR);
    }
    
    /**
     * @dev Internal function to add protocol
     */
    function _addProtocol(address protocolAddress, string memory name, uint256 initialAPR) internal {
        require(protocolAddress != address(0), "Invalid protocol address");
        require(initialAPR <= 10000, "APR cannot exceed 100%");
        
        protocols[protocolCount] = ProtocolInfo({
            protocolAddress: protocolAddress,
            currentAPR: initialAPR,
            isActive: true,
            protocolName: name
        });
        
        emit ProtocolAdded(protocolCount, protocolAddress, name);
        protocolCount++;
    }
    
    /**
     * @dev Update protocol APR and status
     * @param protocolId Protocol ID to update
     * @param newAPR New APR in basis points
     * @param isActive Whether protocol is active
     */
    function updateProtocol(uint256 protocolId, uint256 newAPR, bool isActive) external onlyOwner {
        require(protocolId < protocolCount, "Protocol does not exist");
        require(newAPR <= 10000, "APR cannot exceed 100%");
        
        protocols[protocolId].currentAPR = newAPR;
        protocols[protocolId].isActive = isActive;
        
        emit ProtocolUpdated(protocolId, newAPR, isActive);
    }
    
    /**
     * @dev Get protocol with highest APR
     * @return protocolId ID of protocol with highest APR
     * @return protocolAddress Address of the protocol
     * @return apr Current APR in basis points
     */
    function getHighestAPRProtocol() external view returns (uint256 protocolId, address protocolAddress, uint256 apr) {
        uint256 highestAPR = 0;
        uint256 bestProtocolId = 0;
        
        for (uint256 i = 0; i < protocolCount; i++) {
            if (protocols[i].isActive && protocols[i].currentAPR > highestAPR) {
                highestAPR = protocols[i].currentAPR;
                bestProtocolId = i;
            }
        }
        
        require(highestAPR > 0, "No active protocols available");
        
        return (bestProtocolId, protocols[bestProtocolId].protocolAddress, highestAPR);
    }
    
    /**
     * @dev Get all active protocols
     * @return protocolIds Array of active protocol IDs
     * @return aprs Array of corresponding APRs
     */
    function getActiveProtocols() external view returns (uint256[] memory protocolIds, uint256[] memory aprs) {
        uint256 activeCount = 0;
        
        // Count active protocols
        for (uint256 i = 0; i < protocolCount; i++) {
            if (protocols[i].isActive) {
                activeCount++;
            }
        }
        
        protocolIds = new uint256[](activeCount);
        aprs = new uint256[](activeCount);
        
        uint256 index = 0;
        for (uint256 i = 0; i < protocolCount; i++) {
            if (protocols[i].isActive) {
                protocolIds[index] = i;
                aprs[index] = protocols[i].currentAPR;
                index++;
            }
        }
    }
    
    /**
     * @dev Calculate expected yield for amount and duration
     * @param amount Principal amount
     * @param durationHours Duration in hours
     * @param protocolId Protocol to use for calculation
     * @return expectedYield Expected yield amount
     */
    function calculateExpectedYield(uint256 amount, uint256 durationHours, uint256 protocolId) external view returns (uint256 expectedYield) {
        require(protocolId < protocolCount, "Protocol does not exist");
        require(protocols[protocolId].isActive, "Protocol is not active");
        
        uint256 apr = protocols[protocolId].currentAPR;
        // APR is in basis points, so divide by 10000
        // Convert to hourly rate: APR / (365 * 24)
        uint256 hourlyRate = (apr * 1e18) / (10000 * 365 * 24);
        
        expectedYield = (amount * hourlyRate * durationHours) / 1e18;
    }
    
    /**
     * @dev Get protocol info
     * @param protocolId Protocol ID
     * @return Protocol information
     */
    function getProtocolInfo(uint256 protocolId) external view returns (ProtocolInfo memory) {
        require(protocolId < protocolCount, "Protocol does not exist");
        return protocols[protocolId];
    }
    
    /**
     * @dev Check if token is supported
     * @param token Token address to check
     * @return True if supported
     */
    function isTokenSupported(address token) external view returns (bool) {
        return supportedTokens[token];
    }
}