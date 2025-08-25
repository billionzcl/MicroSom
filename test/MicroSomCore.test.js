const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("MicroSomCore", function () {
  let microSomCore, microSomToken, teamManager, protocolAdapter, mockUSDC;
  let owner, user1, user2, user3, protocol1;
  
  const INITIAL_USDC_BALANCE = ethers.parseUnits("10000", 6); // 10,000 USDC
  const MIN_DEPOSIT = ethers.parseUnits("1", 6); // 1 USDC
  
  beforeEach(async function () {
    [owner, user1, user2, user3, protocol1] = await ethers.getSigners();
    
    // Deploy mock USDC token
    const MockUSDC = await ethers.getContractFactory("MicroSomToken");
    mockUSDC = await MockUSDC.deploy();
    await mockUSDC.waitForDeployment();
    
    // Mint USDC to users for testing
    await mockUSDC.addMinter(owner.address);
    await mockUSDC.mint(user1.address, INITIAL_USDC_BALANCE, "Test mint");
    await mockUSDC.mint(user2.address, INITIAL_USDC_BALANCE, "Test mint");
    await mockUSDC.mint(user3.address, INITIAL_USDC_BALANCE, "Test mint");
    
    // Deploy MicroSomToken
    const MicroSomToken = await ethers.getContractFactory("MicroSomToken");
    microSomToken = await MicroSomToken.deploy();
    await microSomToken.waitForDeployment();
    
    // Deploy ProtocolAdapter
    const ProtocolAdapter = await ethers.getContractFactory("ProtocolAdapter");
    protocolAdapter = await ProtocolAdapter.deploy();
    await protocolAdapter.waitForDeployment();
    
    // Add a test protocol
    await protocolAdapter.addProtocol(
      protocol1.address,
      "TestProtocol",
      500, // 5% APR
      true
    );
    
    // Deploy TeamManager
    const TeamManager = await ethers.getContractFactory("TeamManager");
    teamManager = await TeamManager.deploy(microSomToken.target);
    await teamManager.waitForDeployment();
    
    // Deploy MicroSomCore
    const MicroSomCore = await ethers.getContractFactory("MicroSomCore");
    microSomCore = await MicroSomCore.deploy(
      mockUSDC.target,
      microSomToken.target,
      teamManager.target,
      protocolAdapter.target
    );
    await microSomCore.waitForDeployment();
    
    // Set up permissions
    await microSomToken.addMinter(microSomCore.target);
    await microSomToken.addMinter(teamManager.target);
    await teamManager.setMicroSomCore(microSomCore.target);
    
    // Approve USDC spending
    await mockUSDC.connect(user1).approve(microSomCore.target, INITIAL_USDC_BALANCE);
    await mockUSDC.connect(user2).approve(microSomCore.target, INITIAL_USDC_BALANCE);
    await mockUSDC.connect(user3).approve(microSomCore.target, INITIAL_USDC_BALANCE);
  });
  
  describe("Deployment", function () {
    it("Should set the correct contract addresses", async function () {
      expect(await microSomCore.usdcToken()).to.equal(mockUSDC.target);
      expect(await microSomCore.microSomToken()).to.equal(microSomToken.target);
      expect(await microSomCore.teamManager()).to.equal(teamManager.target);
      expect(await microSomCore.protocolAdapter()).to.equal(protocolAdapter.target);
    });
    
    it("Should set the deployer as owner", async function () {
      expect(await microSomCore.owner()).to.equal(owner.address);
    });
    
    it("Should start with zero total pool balance", async function () {
      const poolData = await microSomCore.getPoolData();
      expect(poolData.totalDeposits).to.equal(0);
      expect(poolData.totalUsers).to.equal(0);
    });
  });
  
  describe("Deposits", function () {
    it("Should allow user to make minimum deposit", async function () {
      await microSomCore.connect(user1).deposit(MIN_DEPOSIT);
      
      const userInfo = await microSomCore.getUserInfo(user1.address);
      expect(userInfo.totalDeposit).to.equal(MIN_DEPOSIT);
      expect(userInfo.isActive).to.be.true;
    });
    
    it("Should emit Deposit event", async function () {
      await expect(microSomCore.connect(user1).deposit(MIN_DEPOSIT))
        .to.emit(microSomCore, "Deposit")
        .withArgs(user1.address, MIN_DEPOSIT);
    });
    
    it("Should update pool statistics", async function () {
      await microSomCore.connect(user1).deposit(MIN_DEPOSIT);
      
      const poolData = await microSomCore.getPoolData();
      expect(poolData.totalDeposits).to.equal(MIN_DEPOSIT);
      expect(poolData.totalUsers).to.equal(1);
    });
    
    it("Should transfer USDC from user to contract", async function () {
      const initialBalance = await mockUSDC.balanceOf(user1.address);
      await microSomCore.connect(user1).deposit(MIN_DEPOSIT);
      
      const finalBalance = await mockUSDC.balanceOf(user1.address);
      expect(finalBalance).to.equal(initialBalance - MIN_DEPOSIT);
      
      const contractBalance = await mockUSDC.balanceOf(microSomCore.target);
      expect(contractBalance).to.equal(MIN_DEPOSIT);
    });
    
    it("Should handle multiple deposits from same user", async function () {
      const firstDeposit = ethers.parseUnits("100", 6);
      const secondDeposit = ethers.parseUnits("200", 6);
      
      await microSomCore.connect(user1).deposit(firstDeposit);
      await microSomCore.connect(user1).deposit(secondDeposit);
      
      const userInfo = await microSomCore.getUserInfo(user1.address);
      expect(userInfo.totalDeposit).to.equal(firstDeposit + secondDeposit);
    });
    
    it("Should revert when deposit is below minimum", async function () {
      const belowMin = MIN_DEPOSIT - BigInt(1);
      await expect(microSomCore.connect(user1).deposit(belowMin))
        .to.be.revertedWith("Deposit amount too small");
    });
    
    it("Should revert when user has insufficient USDC balance", async function () {
      const excessiveAmount = INITIAL_USDC_BALANCE + ethers.parseUnits("1", 6);
      await expect(microSomCore.connect(user1).deposit(excessiveAmount))
        .to.be.reverted;
    });
    
    it("Should revert when user hasn't approved USDC spending", async function () {
      // Deploy new user without approval
      const [newUser] = await ethers.getSigners();
      await mockUSDC.mint(newUser.address, INITIAL_USDC_BALANCE, "Test mint");
      
      await expect(microSomCore.connect(newUser).deposit(MIN_DEPOSIT))
        .to.be.reverted;
    });
  });
  
  describe("Withdrawals", function () {
    beforeEach(async function () {
      const depositAmount = ethers.parseUnits("1000", 6);
      await microSomCore.connect(user1).deposit(depositAmount);
    });
    
    it("Should allow user to withdraw their deposit", async function () {
      const withdrawAmount = ethers.parseUnits("500", 6);
      await microSomCore.connect(user1).withdraw(withdrawAmount);
      
      const userInfo = await microSomCore.getUserInfo(user1.address);
      expect(userInfo.totalDeposit).to.equal(ethers.parseUnits("500", 6));
    });
    
    it("Should emit Withdrawal event", async function () {
      const withdrawAmount = ethers.parseUnits("500", 6);
      await expect(microSomCore.connect(user1).withdraw(withdrawAmount))
        .to.emit(microSomCore, "Withdrawal")
        .withArgs(user1.address, withdrawAmount);
    });
    
    it("Should transfer USDC back to user", async function () {
      const withdrawAmount = ethers.parseUnits("500", 6);
      const initialBalance = await mockUSDC.balanceOf(user1.address);
      
      await microSomCore.connect(user1).withdraw(withdrawAmount);
      
      const finalBalance = await mockUSDC.balanceOf(user1.address);
      expect(finalBalance).to.equal(initialBalance + withdrawAmount);
    });
    
    it("Should allow full withdrawal", async function () {
      const userInfo = await microSomCore.getUserInfo(user1.address);
      await microSomCore.connect(user1).withdraw(userInfo.totalDeposit);
      
      const updatedUserInfo = await microSomCore.getUserInfo(user1.address);
      expect(updatedUserInfo.totalDeposit).to.equal(0);
      expect(updatedUserInfo.isActive).to.be.false;
    });
    
    it("Should revert when withdrawing more than deposited", async function () {
      const excessiveAmount = ethers.parseUnits("2000", 6);
      await expect(microSomCore.connect(user1).withdraw(excessiveAmount))
        .to.be.revertedWith("Insufficient deposit balance");
    });
    
    it("Should revert when withdrawing zero amount", async function () {
      await expect(microSomCore.connect(user1).withdraw(0))
        .to.be.revertedWith("Withdrawal amount must be greater than 0");
    });
    
    it("Should revert when user has no deposits", async function () {
      await expect(microSomCore.connect(user2).withdraw(MIN_DEPOSIT))
        .to.be.revertedWith("No deposits to withdraw");
    });
  });
  
  describe("Yield Calculation", function () {
    beforeEach(async function () {
      const depositAmount = ethers.parseUnits("1000", 6);
      await microSomCore.connect(user1).deposit(depositAmount);
      await microSomCore.connect(user2).deposit(depositAmount);
    });
    
    it("Should calculate hourly yield correctly", async function () {
      // Fast forward 1 hour
      await time.increase(3600);
      
      const yieldAmount = await microSomCore.calculateHourlyYield();
      expect(yieldAmount).to.be.gt(0);
    });
    
    it("Should distribute yield to users proportionally", async function () {
      // Fast forward 1 hour
      await time.increase(3600);
      
      await microSomCore.distributeYield();
      
      const user1Yield = await microSomCore.userYield(user1.address);
      const user2Yield = await microSomCore.userYield(user2.address);
      
      // Both users should have equal yield (same deposit amounts)
      expect(user1Yield).to.equal(user2Yield);
      expect(user1Yield).to.be.gt(0);
    });
    
    it("Should emit YieldDistributed event", async function () {
      await time.increase(3600);
      
      await expect(microSomCore.distributeYield())
        .to.emit(microSomCore, "YieldDistributed");
    });
    
    it("Should handle yield distribution with different deposit amounts", async function () {
      // User3 deposits more
      const largerDeposit = ethers.parseUnits("2000", 6);
      await microSomCore.connect(user3).deposit(largerDeposit);
      
      await time.increase(3600);
      await microSomCore.distributeYield();
      
      const user1Yield = await microSomCore.userYield(user1.address);
      const user3Yield = await microSomCore.userYield(user3.address);
      
      // User3 should have twice the yield of user1
      expect(user3Yield).to.be.closeTo(user1Yield * BigInt(2), ethers.parseUnits("0.01", 6));
    });
  });
  
  describe("Team Integration", function () {
    beforeEach(async function () {
      // Create a team
      await teamManager.connect(user1).createTeam("Test Team");
      await teamManager.connect(user1).addTeamMember(1, user2.address);
      
      // Make deposits
      const depositAmount = ethers.parseUnits("1000", 6);
      await microSomCore.connect(user1).deposit(depositAmount);
      await microSomCore.connect(user2).deposit(depositAmount);
    });
    
    it("Should update team deposits when users deposit", async function () {
      const teamDeposit = await teamManager.getTeamTotalDeposit(1);
      expect(teamDeposit).to.equal(ethers.parseUnits("2000", 6));
    });
    
    it("Should update team deposits when users withdraw", async function () {
      const withdrawAmount = ethers.parseUnits("500", 6);
      await microSomCore.connect(user1).withdraw(withdrawAmount);
      
      const teamDeposit = await teamManager.getTeamTotalDeposit(1);
      expect(teamDeposit).to.equal(ethers.parseUnits("1500", 6));
    });
  });
  
  describe("Loyalty Bonuses", function () {
    beforeEach(async function () {
      const depositAmount = ethers.parseUnits("1000", 6);
      await microSomCore.connect(user1).deposit(depositAmount);
    });
    
    it("Should distribute loyalty bonuses to long-term users", async function () {
      // Fast forward 30 days
      await time.increase(30 * 24 * 3600);
      
      await microSomCore.distributeLoyaltyBonus(user1.address);
      
      const microBalance = await microSomToken.balanceOf(user1.address);
      expect(microBalance).to.be.gt(0);
    });
    
    it("Should emit LoyaltyBonusDistributed event", async function () {
      await time.increase(30 * 24 * 3600);
      
      await expect(microSomCore.distributeLoyaltyBonus(user1.address))
        .to.emit(microSomCore, "LoyaltyBonusDistributed");
    });
    
    it("Should revert when distributing bonus too early", async function () {
      await expect(microSomCore.distributeLoyaltyBonus(user1.address))
        .to.be.revertedWith("User not eligible for loyalty bonus yet");
    });
  });
  
  describe("Emergency Functions", function () {
    beforeEach(async function () {
      const depositAmount = ethers.parseUnits("1000", 6);
      await microSomCore.connect(user1).deposit(depositAmount);
    });
    
    it("Should allow owner to pause contract", async function () {
      await microSomCore.pause();
      expect(await microSomCore.paused()).to.be.true;
    });
    
    it("Should prevent deposits when paused", async function () {
      await microSomCore.pause();
      
      await expect(microSomCore.connect(user2).deposit(MIN_DEPOSIT))
        .to.be.revertedWithCustomError(microSomCore, "EnforcedPause");
    });
    
    it("Should allow withdrawals when paused", async function () {
      await microSomCore.pause();
      
      const withdrawAmount = ethers.parseUnits("500", 6);
      await expect(microSomCore.connect(user1).withdraw(withdrawAmount))
        .to.not.be.reverted;
    });
    
    it("Should allow owner to unpause contract", async function () {
      await microSomCore.pause();
      await microSomCore.unpause();
      expect(await microSomCore.paused()).to.be.false;
    });
  });
  
  describe("Data Queries", function () {
    beforeEach(async function () {
      const depositAmount1 = ethers.parseUnits("1000", 6);
      const depositAmount2 = ethers.parseUnits("2000", 6);
      
      await microSomCore.connect(user1).deposit(depositAmount1);
      await microSomCore.connect(user2).deposit(depositAmount2);
    });
    
    it("Should return correct user information", async function () {
      const userInfo = await microSomCore.getUserInfo(user1.address);
      
      expect(userInfo.totalDeposit).to.equal(ethers.parseUnits("1000", 6));
      expect(userInfo.isActive).to.be.true;
      expect(userInfo.joinTimestamp).to.be.gt(0);
    });
    
    it("Should return correct pool data", async function () {
      const poolData = await microSomCore.getPoolData();
      
      expect(poolData.totalDeposits).to.equal(ethers.parseUnits("3000", 6));
      expect(poolData.totalUsers).to.equal(2);
      expect(poolData.currentAPR).to.equal(500); // From test protocol
    });
    
    it("Should return user yield correctly", async function () {
      await time.increase(3600);
      await microSomCore.distributeYield();
      
      const user1Yield = await microSomCore.userYield(user1.address);
      expect(user1Yield).to.be.gt(0);
    });
  });
  
  describe("Edge Cases", function () {
    it("Should handle very small deposits", async function () {
      await microSomCore.connect(user1).deposit(MIN_DEPOSIT);
      
      const userInfo = await microSomCore.getUserInfo(user1.address);
      expect(userInfo.totalDeposit).to.equal(MIN_DEPOSIT);
    });
    
    it("Should handle very large deposits", async function () {
      const largeDeposit = ethers.parseUnits("1000000", 6); // 1M USDC
      
      // Mint enough USDC for large deposit
      await mockUSDC.mint(user1.address, largeDeposit, "Large mint");
      await mockUSDC.connect(user1).approve(microSomCore.target, largeDeposit);
      
      await microSomCore.connect(user1).deposit(largeDeposit);
      
      const userInfo = await microSomCore.getUserInfo(user1.address);
      expect(userInfo.totalDeposit).to.equal(largeDeposit);
    });
    
    it("Should handle multiple rapid deposits and withdrawals", async function () {
      const amount = ethers.parseUnits("100", 6);
      
      for (let i = 0; i < 5; i++) {
        await microSomCore.connect(user1).deposit(amount);
        await microSomCore.connect(user1).withdraw(amount / BigInt(2));
      }
      
      const userInfo = await microSomCore.getUserInfo(user1.address);
      expect(userInfo.totalDeposit).to.equal(amount * BigInt(5) / BigInt(2));
    });
    
    it("Should handle yield distribution with zero pool balance", async function () {
      // No deposits made
      const yieldAmount = await microSomCore.calculateHourlyYield();
      expect(yieldAmount).to.equal(0);
    });
  });
  
  describe("Integration Tests", function () {
    it("Should handle complete user journey", async function () {
      // 1. User deposits
      const depositAmount = ethers.parseUnits("1000", 6);
      await microSomCore.connect(user1).deposit(depositAmount);
      
      // 2. Create team
      await teamManager.connect(user1).createTeam("Journey Team");
      
      // 3. Wait and earn yield
      await time.increase(3600);
      await microSomCore.distributeYield();
      
      // 4. Check yield earned
      const yieldEarned = await microSomCore.userYield(user1.address);
      expect(yieldEarned).to.be.gt(0);
      
      // 5. Partial withdrawal
      await microSomCore.connect(user1).withdraw(depositAmount / BigInt(2));
      
      // 6. Check final state
      const userInfo = await microSomCore.getUserInfo(user1.address);
      expect(userInfo.totalDeposit).to.equal(depositAmount / BigInt(2));
      expect(userInfo.isActive).to.be.true;
    });
    
    it("Should handle team bonus distribution flow", async function () {
      // Setup team with sufficient deposits
      await teamManager.connect(user1).createTeam("Bonus Team");
      await teamManager.connect(user1).addTeamMember(1, user2.address);
      
      const largeDeposit = ethers.parseUnits("3000", 6);
      await microSomCore.connect(user1).deposit(largeDeposit);
      await microSomCore.connect(user2).deposit(largeDeposit);
      
      // Distribute team bonus
      await teamManager.distributeMicroBonus(1);
      
      // Check MICRO tokens were distributed
      const totalSupply = await microSomToken.totalSupply();
      expect(totalSupply).to.be.gt(0);
    });
  });
});