// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./MicroSomToken.sol";

/**
 * @title TeamManager
 * @dev Manages teams for social yield mining in MicroSom protocol
 * @notice Handles team creation, member management, and MICRO token bonuses
 */
contract TeamManager is Ownable, ReentrancyGuard {
    
    struct Team {
        uint256 id;
        string name;
        address admin;
        address[] members;
        uint256 totalDeposit;
        uint256 createdAt;
        bool isActive;
    }
    
    // State variables
    MicroSomToken public microToken;
    address public microSomCore;
    
    uint256 public teamCounter;
    uint256 public constant TEAM_BONUS_THRESHOLD = 500 * 10**6; // 500 USDC (assuming 6 decimals)
    uint256 public constant TEAM_BONUS_AMOUNT = 100 * 10**18; // 100 MICRO tokens per member
    
    // Mappings
    mapping(uint256 => Team) public teams;
    mapping(address => uint256[]) public userTeams;
    mapping(uint256 => mapping(address => bool)) public teamMembers;
    mapping(uint256 => bool) public teamBonusDistributed;
    
    // Events
    event TeamCreated(uint256 indexed teamId, string name, address indexed admin);
    event MemberAdded(uint256 indexed teamId, address indexed member, address indexed admin);
    event MemberRemoved(uint256 indexed teamId, address indexed member, address indexed admin);
    event TeamDepositUpdated(uint256 indexed teamId, uint256 newTotalDeposit);
    event TeamBonusDistributed(uint256 indexed teamId, uint256 totalBonus, uint256 memberCount);
    event TeamDeactivated(uint256 indexed teamId, address indexed admin);
    
    modifier onlyMicroSomCore() {
        require(msg.sender == microSomCore, "Only MicroSomCore can call this function");
        _;
    }
    
    modifier onlyTeamAdmin(uint256 teamId) {
        require(teams[teamId].admin == msg.sender, "Only team admin can perform this action");
        _;
    }
    
    constructor(address _microToken) Ownable(msg.sender) {
        require(_microToken != address(0), "Invalid MICRO token address");
        microToken = MicroSomToken(_microToken);
    }
    
    /**
     * @dev Set MicroSomCore contract address (only owner)
     * @param _microSomCore Address of MicroSomCore contract
     */
    function setMicroSomCore(address _microSomCore) external onlyOwner {
        require(_microSomCore != address(0), "Invalid MicroSomCore address");
        microSomCore = _microSomCore;
    }
    
    /**
     * @dev Create a new team
     * @param name Team name
     * @return teamId ID of the created team
     */
    function createTeam(string memory name) external returns (uint256 teamId) {
        require(bytes(name).length > 0, "Team name cannot be empty");
        require(bytes(name).length <= 50, "Team name too long");
        
        teamId = teamCounter++;
        
        teams[teamId] = Team({
            id: teamId,
            name: name,
            admin: msg.sender,
            members: new address[](0),
            totalDeposit: 0,
            createdAt: block.timestamp,
            isActive: true
        });
        
        // Add creator as first member
        teams[teamId].members.push(msg.sender);
        teamMembers[teamId][msg.sender] = true;
        userTeams[msg.sender].push(teamId);
        
        emit TeamCreated(teamId, name, msg.sender);
        emit MemberAdded(teamId, msg.sender, msg.sender);
        
        return teamId;
    }
    
    /**
     * @dev Add member to team (only team admin)
     * @param teamId Team ID
     * @param member Address to add as member
     */
    function addMember(uint256 teamId, address member) external onlyTeamAdmin(teamId) {
        require(teams[teamId].isActive, "Team is not active");
        require(member != address(0), "Invalid member address");
        require(!teamMembers[teamId][member], "Address is already a team member");
        require(teams[teamId].members.length < 20, "Team is full (max 20 members)");
        
        teams[teamId].members.push(member);
        teamMembers[teamId][member] = true;
        userTeams[member].push(teamId);
        
        emit MemberAdded(teamId, member, msg.sender);
        
        // Check if team qualifies for bonus after adding member
        _checkAndDistributeTeamBonus(teamId);
    }
    
    /**
     * @dev Remove member from team (only team admin)
     * @param teamId Team ID
     * @param member Address to remove
     */
    function removeMember(uint256 teamId, address member) external onlyTeamAdmin(teamId) {
        require(teams[teamId].isActive, "Team is not active");
        require(teamMembers[teamId][member], "Address is not a team member");
        require(member != teams[teamId].admin, "Cannot remove team admin");
        
        // Remove from members array
        address[] storage members = teams[teamId].members;
        for (uint256 i = 0; i < members.length; i++) {
            if (members[i] == member) {
                members[i] = members[members.length - 1];
                members.pop();
                break;
            }
        }
        
        teamMembers[teamId][member] = false;
        
        // Remove team from user's teams
        uint256[] storage userTeamsList = userTeams[member];
        for (uint256 i = 0; i < userTeamsList.length; i++) {
            if (userTeamsList[i] == teamId) {
                userTeamsList[i] = userTeamsList[userTeamsList.length - 1];
                userTeamsList.pop();
                break;
            }
        }
        
        emit MemberRemoved(teamId, member, msg.sender);
    }
    
    /**
     * @dev Update team's total deposit (only MicroSomCore)
     * @param teamId Team ID
     * @param newTotalDeposit New total deposit amount
     */
    function updateTeamDeposit(uint256 teamId, uint256 newTotalDeposit) external onlyMicroSomCore {
        require(teams[teamId].isActive, "Team is not active");
        
        teams[teamId].totalDeposit = newTotalDeposit;
        emit TeamDepositUpdated(teamId, newTotalDeposit);
        
        // Check if team qualifies for bonus
        _checkAndDistributeTeamBonus(teamId);
    }
    
    /**
     * @dev Deactivate team (only team admin)
     * @param teamId Team ID to deactivate
     */
    function deactivateTeam(uint256 teamId) external onlyTeamAdmin(teamId) {
        teams[teamId].isActive = false;
        emit TeamDeactivated(teamId, msg.sender);
    }
    
    /**
     * @dev Internal function to check and distribute team bonus
     * @param teamId Team ID to check
     */
    function _checkAndDistributeTeamBonus(uint256 teamId) internal {
        if (teams[teamId].totalDeposit >= TEAM_BONUS_THRESHOLD && 
            !teamBonusDistributed[teamId] && 
            teams[teamId].isActive) {
            
            _distributeTeamBonus(teamId);
        }
    }
    
    /**
     * @dev Distribute MICRO bonus to team members
     * @param teamId Team ID
     */
    function _distributeTeamBonus(uint256 teamId) internal nonReentrant {
        require(!teamBonusDistributed[teamId], "Bonus already distributed");
        
        address[] memory members = teams[teamId].members;
        uint256 memberCount = members.length;
        uint256 totalBonus = TEAM_BONUS_AMOUNT * memberCount;
        
        // Mark bonus as distributed first to prevent reentrancy
        teamBonusDistributed[teamId] = true;
        
        // Distribute MICRO tokens to each member
        for (uint256 i = 0; i < memberCount; i++) {
            microToken.mint(members[i], TEAM_BONUS_AMOUNT, "Team milestone bonus");
        }
        
        emit TeamBonusDistributed(teamId, totalBonus, memberCount);
    }
    
    /**
     * @dev Get team information
     * @param teamId Team ID
     * @return Team struct
     */
    function getTeam(uint256 teamId) external view returns (Team memory) {
        return teams[teamId];
    }
    
    /**
     * @dev Get team's total deposit
     * @param teamId Team ID
     * @return Total deposit amount
     */
    function getTeamTotalDeposit(uint256 teamId) external view returns (uint256) {
        return teams[teamId].totalDeposit;
    }
    
    /**
     * @dev Get user's teams
     * @param user User address
     * @return Array of team IDs
     */
    function getUserTeams(address user) external view returns (uint256[] memory) {
        return userTeams[user];
    }
    
    /**
     * @dev Get team members
     * @param teamId Team ID
     * @return Array of member addresses
     */
    function getTeamMembers(uint256 teamId) external view returns (address[] memory) {
        return teams[teamId].members;
    }
    
    /**
     * @dev Check if user is team member
     * @param teamId Team ID
     * @param user User address
     * @return True if user is member
     */
    function isTeamMember(uint256 teamId, address user) external view returns (bool) {
        return teamMembers[teamId][user];
    }
    
    /**
     * @dev Get total number of teams
     * @return Total team count
     */
    function getTotalTeams() external view returns (uint256) {
        return teamCounter;
    }
    
    /**
     * @dev Check if team has received bonus
     * @param teamId Team ID
     * @return True if bonus distributed
     */
    function hasTeamReceivedBonus(uint256 teamId) external view returns (bool) {
        return teamBonusDistributed[teamId];
    }
}