// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./MicroSomToken.sol";
import "./TeamManager.sol";
import "./ProtocolAdapter.sol";

/**
 * @title MicroSomCore
 * @dev Core contract for MicroSom micro-yield aggregator
 * @notice Handles deposits, withdrawals, yield calculation, and reward distribution
 */
contract MicroSomCore is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;
    
    struct UserInfo {
        uint256 depositAmount;
        uint256 accumulatedYield;
        uint256 lastYieldUpdate;
        uint256 depositTimestamp;
        bool isActive;
    }
    
    // State variables
    IERC20 public usdcToken;
    MicroSomToken public microToken;
    TeamManager public teamManager;
    ProtocolAdapter public protocolAdapter;
    
    // User data
    mapping(address => UserInfo) public users;
    mapping(address => uint256[]) public userTeamMemberships;
    
    // Pool data
    uint256 public totalPoolDeposits;
    uint256 public totalYieldGenerated;
    uint256 public lastGlobalYieldUpdate;
    
    // Yield calculation
    uint256 public constant YIELD_UPDATE_INTERVAL = 1 hours;
    uint256 public constant LOYALTY_THRESHOLD = 30 days;
    uint256 public constant LOYALTY_BONUS = 50 * 10**18; // 50 MICRO tokens
    
    // Events
    event Deposited(address indexed user, uint256 amount, uint256 timestamp);
    event Withdrawn(address indexed user, uint256 principal, uint256 yield, uint256 timestamp);
    event YieldCalculated(address indexed user, uint256 yieldAmount, uint256 timestamp);
    event LoyaltyBonusAwarded(address indexed user, uint256 bonusAmount);
    event PoolYieldUpdated(uint256 totalYield, uint256 timestamp);
    
    modifier onlyActiveUser() {
        require(users[msg.sender].isActive, "User has no active deposits");
        _;
    }
    
    constructor(
        address _usdcToken,
        address _microToken,
        address _teamManager,
        address _protocolAdapter
    ) Ownable(msg.sender) {
        require(_usdcToken != address(0), "Invalid USDC token address");
        require(_microToken != address(0), "Invalid MICRO token address");
        require(_teamManager != address(0), "Invalid TeamManager address");
        require(_protocolAdapter != address(0), "Invalid ProtocolAdapter address");
        
        usdcToken = IERC20(_usdcToken);
        microToken = MicroSomToken(_microToken);
        teamManager = TeamManager(_teamManager);
        protocolAdapter = ProtocolAdapter(_protocolAdapter);
        
        lastGlobalYieldUpdate = block.timestamp;
    }
    
    /**
     * @dev Deposit USDC into the pool
     * @param usdcAmount Amount of USDC to deposit (in USDC decimals)
     */
    function deposit(uint256 usdcAmount) external nonReentrant {
        require(usdcAmount > 0, "Deposit amount must be greater than 0");
        require(usdcAmount <= 100 * 10**6, "Maximum deposit is 100 USDC"); // Assuming 6 decimals for USDC
        
        // Update user's yield before modifying deposit
        if (users[msg.sender].isActive) {
            _updateUserYield(msg.sender);
        }
        
        // Transfer USDC from user
        usdcToken.safeTransferFrom(msg.sender, address(this), usdcAmount);
        
        // Update user info
        if (!users[msg.sender].isActive) {
            users[msg.sender] = UserInfo({
                depositAmount: usdcAmount,
                accumulatedYield: 0,
                lastYieldUpdate: block.timestamp,
                depositTimestamp: block.timestamp,
                isActive: true
            });
        } else {
            users[msg.sender].depositAmount += usdcAmount;
        }
        
        // Update pool totals
        totalPoolDeposits += usdcAmount;
        
        // Update team deposits
        _updateUserTeamDeposits(msg.sender);
        
        emit Deposited(msg.sender, usdcAmount, block.timestamp);
    }
    
    /**
     * @dev Withdraw funds (principal + yield)
     * @param amount Amount to withdraw (0 = withdraw all)
     */
    function withdraw(uint256 amount) external onlyActiveUser nonReentrant {
        _updateUserYield(msg.sender);
        
        UserInfo storage user = users[msg.sender];
        uint256 totalAvailable = user.depositAmount + user.accumulatedYield;
        
        if (amount == 0) {
            amount = totalAvailable;
        }
        
        require(amount <= totalAvailable, "Insufficient balance");
        require(amount > 0, "Withdrawal amount must be greater than 0");
        
        uint256 principalWithdrawn = 0;
        uint256 yieldWithdrawn = 0;
        
        // First withdraw from yield
        if (user.accumulatedYield >= amount) {
            yieldWithdrawn = amount;
            user.accumulatedYield -= amount;
        } else {
            yieldWithdrawn = user.accumulatedYield;
            principalWithdrawn = amount - user.accumulatedYield;
            user.accumulatedYield = 0;
            user.depositAmount -= principalWithdrawn;
        }
        
        // Update pool totals
        if (principalWithdrawn > 0) {
            totalPoolDeposits -= principalWithdrawn;
        }
        
        // Check if user should be deactivated
        if (user.depositAmount == 0) {
            user.isActive = false;
        }
        
        // Update team deposits
        _updateUserTeamDeposits(msg.sender);
        
        // Check for loyalty bonus
        _checkLoyaltyBonus(msg.sender);
        
        // Transfer funds to user
        usdcToken.safeTransfer(msg.sender, amount);
        
        emit Withdrawn(msg.sender, principalWithdrawn, yieldWithdrawn, block.timestamp);
    }
    
    /**
     * @dev Calculate and update yield for a user
     * @param user User address
     */
    function _updateUserYield(address user) internal {
        UserInfo storage userInfo = users[user];
        
        if (!userInfo.isActive || userInfo.depositAmount == 0) {
            return;
        }
        
        uint256 timeElapsed = block.timestamp - userInfo.lastYieldUpdate;
        
        if (timeElapsed >= YIELD_UPDATE_INTERVAL) {
            uint256 hoursElapsed = timeElapsed / YIELD_UPDATE_INTERVAL;
            
            // Get highest APR protocol
            (, , uint256 apr) = protocolAdapter.getHighestAPRProtocol();
            
            // Calculate yield
            uint256 yieldAmount = protocolAdapter.calculateExpectedYield(
                userInfo.depositAmount,
                hoursElapsed,
                0 // Use first protocol for simplicity
            );
            
            userInfo.accumulatedYield += yieldAmount;
            userInfo.lastYieldUpdate = block.timestamp;
            totalYieldGenerated += yieldAmount;
            
            emit YieldCalculated(user, yieldAmount, block.timestamp);
        }
    }
    
    /**
     * @dev Update team deposits for user's teams
     * @param user User address
     */
    function _updateUserTeamDeposits(address user) internal {
        uint256[] memory userTeams = teamManager.getUserTeams(user);
        
        for (uint256 i = 0; i < userTeams.length; i++) {
            uint256 teamId = userTeams[i];
            uint256 teamTotalDeposit = _calculateTeamTotalDeposit(teamId);
            teamManager.updateTeamDeposit(teamId, teamTotalDeposit);
        }
    }
    
    /**
     * @dev Calculate total deposit for a team
     * @param teamId Team ID
     * @return Total deposit amount
     */
    function _calculateTeamTotalDeposit(uint256 teamId) internal view returns (uint256) {
        address[] memory members = teamManager.getTeamMembers(teamId);
        uint256 totalDeposit = 0;
        
        for (uint256 i = 0; i < members.length; i++) {
            totalDeposit += users[members[i]].depositAmount;
        }
        
        return totalDeposit;
    }
    
    /**
     * @dev Check and award loyalty bonus
     * @param user User address
     */
    function _checkLoyaltyBonus(address user) internal {
        UserInfo storage userInfo = users[user];
        
        if (block.timestamp - userInfo.depositTimestamp >= LOYALTY_THRESHOLD) {
            microToken.mint(user, LOYALTY_BONUS, "Loyalty bonus for 30+ days");
            emit LoyaltyBonusAwarded(user, LOYALTY_BONUS);
            
            // Reset timestamp to prevent multiple bonuses
            userInfo.depositTimestamp = block.timestamp;
        }
    }
    
    /**
     * @dev Manual yield calculation trigger (public function)
     */
    function calculateHourlyYield() external {
        _updateUserYield(msg.sender);
    }
    
    /**
     * @dev Get user's current yield
     * @param user User address
     * @return Current accumulated yield
     */
    function userYield(address user) external view returns (uint256) {
        return users[user].accumulatedYield;
    }
    
    /**
     * @dev Get user's deposit amount
     * @param user User address
     * @return Current deposit amount
     */
    function userDeposit(address user) external view returns (uint256) {
        return users[user].depositAmount;
    }
    
    /**
     * @dev Get user's total balance (deposit + yield)
     * @param user User address
     * @return Total balance
     */
    function userTotalBalance(address user) external view returns (uint256) {
        return users[user].depositAmount + users[user].accumulatedYield;
    }
    
    /**
     * @dev Get user's deposit duration
     * @param user User address
     * @return Duration in seconds
     */
    function userDepositDuration(address user) external view returns (uint256) {
        if (!users[user].isActive) {
            return 0;
        }
        return block.timestamp - users[user].depositTimestamp;
    }
    
    /**
     * @dev Get pool statistics
     * @return totalDeposits Total pool deposits
     * @return totalYield Total yield generated
     * @return activeUsers Number of active users
     */
    function getPoolStats() external view returns (uint256 totalDeposits, uint256 totalYield, uint256 activeUsers) {
        // Note: activeUsers would require additional tracking in a real implementation
        return (totalPoolDeposits, totalYieldGenerated, 0);
    }
    
    /**
     * @dev Emergency withdraw (only owner)
     * @param token Token to withdraw
     * @param amount Amount to withdraw
     */
    function emergencyWithdraw(address token, uint256 amount) external onlyOwner {
        IERC20(token).safeTransfer(owner(), amount);
    }
}