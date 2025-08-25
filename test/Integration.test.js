const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("MicroSom Integration Tests", function () {
  let microSomCore, microSomToken, teamManager, protocolAdapter, mockUSDC;
  let owner, user1, user2, user3, user4, protocol1, protocol2;
  
  const INITIAL_USDC_BALANCE = ethers.parseUnits("10000", 6);
  const MIN_DEPOSIT = ethers.parseUnits("1", 6);
  
  beforeEach(async function () {
    [owner, user1, user2, user3, user4, protocol1, protocol2] = await ethers.getSigners();
    
    // Deploy mock USDC token
    const MockUSDC = await ethers.getContractFactory("MicroSomToken");
    mockUSDC = await MockUSDC.deploy();
    await mockUSDC.waitForDeployment();
    
    // Setup USDC balances
    await mockUSDC.addMinter(owner.address);
    const users = [user1, user2, user3, user4];
    for (const user of users) {
      await mockUSDC.mint(user.address, INITIAL_USDC_BALANCE, "Test mint");
    }
    
    // Deploy all contracts
    const MicroSomToken = await ethers.getContractFactory("MicroSomToken");
    microSomToken = await MicroSomToken.deploy();
    await microSomToken.waitForDeployment();
    
    const ProtocolAdapter = await ethers.getContractFactory("ProtocolAdapter");
    protocolAdapter = await ProtocolAdapter.deploy();
    await protocolAdapter.waitForDeployment();
    
    const TeamManager = await ethers.getContractFactory("TeamManager");
    teamManager = await TeamManager.deploy(microSomToken.target);
    await teamManager.waitForDeployment();
    
    const MicroSomCore = await ethers.getContractFactory("MicroSomCore");
    microSomCore = await MicroSomCore.deploy(
      mockUSDC.target,
      microSomToken.target,
      teamManager.target,
      protocolAdapter.target
    );
    await microSomCore.waitForDeployment();
    
    // Setup protocols
    await protocolAdapter.addProtocol(
      protocol1.address,
      "SomniaSwap",
      500, // 5% APR
      true
    );
    
    await protocolAdapter.addProtocol(
      protocol2.address,
      "SomniaLend",
      750, // 7.5% APR
      true
    );
    
    // Setup permissions and connections
    await microSomToken.addMinter(microSomCore.target);
    await microSomToken.addMinter(teamManager.target);
    await teamManager.setMicroSomCore(microSomCore.target);
    
    // Setup USDC approvals
    for (const user of users) {
      await mockUSDC.connect(user).approve(microSomCore.target, INITIAL_USDC_BALANCE);
    }
  });
  
  describe("Complete User Journey", function () {
    it("Should handle full user lifecycle with teams and yield", async function () {
      // Step 1: Users make initial deposits
      const depositAmount = ethers.parseUnits("1000", 6);
      await microSomCore.connect(user1).deposit(depositAmount);
      await microSomCore.connect(user2).deposit(depositAmount);
      await microSomCore.connect(user3).deposit(depositAmount * BigInt(2));
      
      // Verify initial state
      let poolData = await microSomCore.getPoolData();
      expect(poolData.totalDeposits).to.equal(depositAmount * BigInt(4));
      expect(poolData.totalUsers).to.equal(3);
      expect(poolData.currentAPR).to.equal(750); // Highest APR protocol
      
      // Step 2: Create teams
      await teamManager.connect(user1).createTeam("Alpha Team");
      await teamManager.connect(user1).addTeamMember(1, user2.address);
      
      await teamManager.connect(user3).createTeam("Beta Team");
      await teamManager.connect(user3).addTeamMember(2, user4.address);
      
      // Step 3: User4 joins and deposits to reach team threshold
      const largeDeposit = ethers.parseUnits("2000", 6);
      await microSomCore.connect(user4).deposit(largeDeposit);
      
      // Verify team deposits
      const team1Deposit = await teamManager.getTeamTotalDeposit(1);
      const team2Deposit = await teamManager.getTeamTotalDeposit(2);
      expect(team1Deposit).to.equal(depositAmount * BigInt(2));
      expect(team2Deposit).to.equal(depositAmount * BigInt(2) + largeDeposit);
      
      // Step 4: Time passes and yield accumulates
      await time.increase(3600); // 1 hour
      
      const yieldAmount = await microSomCore.calculateHourlyYield();
      expect(yieldAmount).to.be.gt(0);
      
      await microSomCore.distributeYield();
      
      // Step 5: Check yield distribution
      const user1Yield = await microSomCore.userYield(user1.address);
      const user2Yield = await microSomCore.userYield(user2.address);
      const user3Yield = await microSomCore.userYield(user3.address);
      const user4Yield = await microSomCore.userYield(user4.address);
      
      // User1 and User2 should have equal yield (same deposits)
      expect(user1Yield).to.equal(user2Yield);
      
      // User3 should have twice the yield of User1 (double deposit)
      expect(user3Yield).to.be.closeTo(user1Yield * BigInt(2), ethers.parseUnits("0.01", 6));
      
      // User4 should have highest yield (largest deposit)
      expect(user4Yield).to.be.gt(user3Yield);
      
      // Step 6: Distribute team bonuses
      await teamManager.distributeMicroBonus(2); // Beta team has enough deposit
      
      // Check MICRO tokens were minted
      const totalMicroSupply = await microSomToken.totalSupply();
      expect(totalMicroSupply).to.be.gt(0);
      
      // Step 7: Users make withdrawals
      const withdrawAmount = ethers.parseUnits("500", 6);
      await microSomCore.connect(user1).withdraw(withdrawAmount);
      
      // Verify withdrawal
      const user1Info = await microSomCore.getUserInfo(user1.address);
      expect(user1Info.totalDeposit).to.equal(depositAmount - withdrawAmount);
      
      // Verify team deposit updated
      const updatedTeam1Deposit = await teamManager.getTeamTotalDeposit(1);
      expect(updatedTeam1Deposit).to.equal(team1Deposit - withdrawAmount);
      
      // Step 8: Long-term loyalty bonus
      await time.increase(30 * 24 * 3600); // 30 days
      
      await microSomCore.distributeLoyaltyBonus(user2.address);
      
      const user2MicroBalance = await microSomToken.balanceOf(user2.address);
      expect(user2MicroBalance).to.be.gt(0);
      
      // Step 9: Final state verification
      poolData = await microSomCore.getPoolData();
      expect(poolData.totalUsers).to.equal(4);
      expect(poolData.totalDeposits).to.be.lt(depositAmount * BigInt(4) + largeDeposit); // Due to withdrawal
    });
  });
  
  describe("Multi-Protocol Yield Optimization", function () {
    it("Should automatically use highest APR protocol", async function () {
      // Initial state - protocol2 has higher APR (7.5%)
      let poolData = await microSomCore.getPoolData();
      expect(poolData.currentAPR).to.equal(750);
      
      // Make deposits
      const depositAmount = ethers.parseUnits("1000", 6);
      await microSomCore.connect(user1).deposit(depositAmount);
      
      // Update protocol1 to have higher APR
      await protocolAdapter.updateProtocolAPR(protocol1.address, 1000); // 10%
      
      // Verify highest APR protocol changed
      const [highestProtocol, highestAPR] = await protocolAdapter.getHighestAPRProtocol();
      expect(highestProtocol).to.equal(protocol1.address);
      expect(highestAPR).to.equal(1000);
      
      // New pool data should reflect updated APR
      poolData = await microSomCore.getPoolData();
      expect(poolData.currentAPR).to.equal(1000);
    });
    
    it("Should handle protocol deactivation gracefully", async function () {
      // Deactivate highest APR protocol
      await protocolAdapter.deactivateProtocol(protocol2.address);
      
      // Should fall back to next highest APR
      const [highestProtocol, highestAPR] = await protocolAdapter.getHighestAPRProtocol();
      expect(highestProtocol).to.equal(protocol1.address);
      expect(highestAPR).to.equal(500);
      
      const poolData = await microSomCore.getPoolData();
      expect(poolData.currentAPR).to.equal(500);
    });
  });
  
  describe("Team Competition Scenarios", function () {
    it("Should handle multiple competing teams", async function () {
      // Create multiple teams
      const teams = [
        { admin: user1, name: "Team Alpha" },
        { admin: user2, name: "Team Beta" },
        { admin: user3, name: "Team Gamma" }
      ];
      
      for (let i = 0; i < teams.length; i++) {
        await teamManager.connect(teams[i].admin).createTeam(teams[i].name);
      }
      
      // Add members and deposits to reach different thresholds
      // Team 1: Just above threshold
      await microSomCore.connect(user1).deposit(ethers.parseUnits("3000", 6));
      
      // Team 2: Well above threshold
      await microSomCore.connect(user2).deposit(ethers.parseUnits("5000", 6));
      
      // Team 3: Below threshold
      await microSomCore.connect(user3).deposit(ethers.parseUnits("800", 6));
      
      // Try to distribute bonuses
      await teamManager.distributeMicroBonus(1); // Should succeed
      await teamManager.distributeMicroBonus(2); // Should succeed
      
      await expect(teamManager.distributeMicroBonus(3))
        .to.be.revertedWith("Team deposit below threshold for bonus");
      
      // Verify MICRO distribution
      const totalSupply = await microSomToken.totalSupply();
      expect(totalSupply).to.equal(ethers.parseEther("20")); // 10 MICRO per eligible team member
    });
  });
  
  describe("Emergency and Edge Cases", function () {
    it("Should handle contract pause during operations", async function () {
      // Users make deposits
      const depositAmount = ethers.parseUnits("1000", 6);
      await microSomCore.connect(user1).deposit(depositAmount);
      await microSomCore.connect(user2).deposit(depositAmount);
      
      // Pause contract
      await microSomCore.pause();
      
      // New deposits should fail
      await expect(microSomCore.connect(user3).deposit(depositAmount))
        .to.be.revertedWithCustomError(microSomCore, "EnforcedPause");
      
      // Withdrawals should still work
      await expect(microSomCore.connect(user1).withdraw(depositAmount / BigInt(2)))
        .to.not.be.reverted;
      
      // Unpause and resume operations
      await microSomCore.unpause();
      
      await expect(microSomCore.connect(user3).deposit(depositAmount))
        .to.not.be.reverted;
    });
    
    it("Should handle rapid team member changes", async function () {
      await teamManager.connect(user1).createTeam("Dynamic Team");
      
      // Rapid member additions and removals
      await teamManager.connect(user1).addTeamMember(1, user2.address);
      await teamManager.connect(user1).addTeamMember(1, user3.address);
      await teamManager.connect(user1).removeTeamMember(1, user2.address);
      await teamManager.connect(user1).addTeamMember(1, user4.address);
      
      // Verify final team state
      expect(await teamManager.isTeamMember(1, user1.address)).to.be.true; // Admin
      expect(await teamManager.isTeamMember(1, user2.address)).to.be.false; // Removed
      expect(await teamManager.isTeamMember(1, user3.address)).to.be.true; // Active
      expect(await teamManager.isTeamMember(1, user4.address)).to.be.true; // Active
      
      const team = await teamManager.teams(1);
      expect(team.memberCount).to.equal(3);
    });
    
    it("Should handle zero yield scenarios", async function () {
      // Deactivate all protocols
      await protocolAdapter.deactivateProtocol(protocol1.address);
      await protocolAdapter.deactivateProtocol(protocol2.address);
      
      // Make deposits
      const depositAmount = ethers.parseUnits("1000", 6);
      await microSomCore.connect(user1).deposit(depositAmount);
      
      // Time passes but no yield should be generated
      await time.increase(3600);
      
      const yieldAmount = await microSomCore.calculateHourlyYield();
      expect(yieldAmount).to.equal(0);
      
      // Distribution should handle zero yield gracefully
      await microSomCore.distributeYield();
      
      const userYield = await microSomCore.userYield(user1.address);
      expect(userYield).to.equal(0);
    });
  });
  
  describe("Gas Optimization Tests", function () {
    it("Should handle batch operations efficiently", async function () {
      const depositAmount = ethers.parseUnits("100", 6);
      
      // Multiple users deposit simultaneously
      const users = [user1, user2, user3, user4];
      const depositPromises = users.map(user => 
        microSomCore.connect(user).deposit(depositAmount)
      );
      
      await Promise.all(depositPromises);
      
      // Verify all deposits processed correctly
      const poolData = await microSomCore.getPoolData();
      expect(poolData.totalUsers).to.equal(4);
      expect(poolData.totalDeposits).to.equal(depositAmount * BigInt(4));
    });
    
    it("Should handle large-scale yield distribution", async function () {
      // Setup many users with deposits
      const users = [user1, user2, user3, user4];
      const depositAmount = ethers.parseUnits("1000", 6);
      
      for (const user of users) {
        await microSomCore.connect(user).deposit(depositAmount);
      }
      
      // Fast forward and distribute yield
      await time.increase(3600);
      
      const tx = await microSomCore.distributeYield();
      const receipt = await tx.wait();
      
      // Verify yield was distributed to all users
      for (const user of users) {
        const userYield = await microSomCore.userYield(user.address);
        expect(userYield).to.be.gt(0);
      }
    });
  });
  
  describe("Data Consistency Tests", function () {
    it("Should maintain data consistency across all contracts", async function () {
      // Setup complex scenario
      await teamManager.connect(user1).createTeam("Consistency Team");
      await teamManager.connect(user1).addTeamMember(1, user2.address);
      
      const depositAmount = ethers.parseUnits("2000", 6);
      await microSomCore.connect(user1).deposit(depositAmount);
      await microSomCore.connect(user2).deposit(depositAmount);
      
      // Verify consistency across contracts
      const corePoolData = await microSomCore.getPoolData();
      const teamDeposit = await teamManager.getTeamTotalDeposit(1);
      const user1CoreInfo = await microSomCore.getUserInfo(user1.address);
      
      expect(teamDeposit).to.equal(depositAmount * BigInt(2));
      expect(corePoolData.totalDeposits).to.equal(depositAmount * BigInt(2));
      expect(user1CoreInfo.totalDeposit).to.equal(depositAmount);
      
      // Make withdrawal and verify consistency
      const withdrawAmount = ethers.parseUnits("500", 6);
      await microSomCore.connect(user1).withdraw(withdrawAmount);
      
      const updatedCorePoolData = await microSomCore.getPoolData();
      const updatedTeamDeposit = await teamManager.getTeamTotalDeposit(1);
      const updatedUser1CoreInfo = await microSomCore.getUserInfo(user1.address);
      
      expect(updatedTeamDeposit).to.equal(teamDeposit - withdrawAmount);
      expect(updatedCorePoolData.totalDeposits).to.equal(corePoolData.totalDeposits - withdrawAmount);
      expect(updatedUser1CoreInfo.totalDeposit).to.equal(depositAmount - withdrawAmount);
    });
  });
});