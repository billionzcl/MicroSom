const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("TeamManager", function () {
  let teamManager, microSomToken, microSomCore;
  let owner, admin1, admin2, member1, member2, member3, user1;
  
  beforeEach(async function () {
    [owner, admin1, admin2, member1, member2, member3, user1] = await ethers.getSigners();
    
    // Deploy MicroSomToken
    const MicroSomToken = await ethers.getContractFactory("MicroSomToken");
    microSomToken = await MicroSomToken.deploy();
    await microSomToken.waitForDeployment();
    
    // Deploy TeamManager
    const TeamManager = await ethers.getContractFactory("TeamManager");
    teamManager = await TeamManager.deploy(microSomToken.target);
    await teamManager.waitForDeployment();
    
    // Add TeamManager as minter for MicroSomToken
    await microSomToken.addMinter(teamManager.target);
    
    // Deploy mock MicroSomCore for testing
    const MockCore = await ethers.getContractFactory("MicroSomToken"); // Using token as mock
    microSomCore = await MockCore.deploy();
    await microSomCore.waitForDeployment();
    
    // Set MicroSomCore address
    await teamManager.setMicroSomCore(microSomCore.target);
  });
  
  describe("Deployment", function () {
    it("Should set the correct MicroSomToken address", async function () {
      expect(await teamManager.microSomToken()).to.equal(microSomToken.target);
    });
    
    it("Should set the deployer as owner", async function () {
      expect(await teamManager.owner()).to.equal(owner.address);
    });
    
    it("Should start with zero teams", async function () {
      expect(await teamManager.teamCounter()).to.equal(0);
    });
  });
  
  describe("Core Address Management", function () {
    it("Should allow owner to set MicroSomCore address", async function () {
      const newCore = ethers.Wallet.createRandom().address;
      await teamManager.setMicroSomCore(newCore);
      expect(await teamManager.microSomCore()).to.equal(newCore);
    });
    
    it("Should emit CoreAddressUpdated event", async function () {
      const newCore = ethers.Wallet.createRandom().address;
      await expect(teamManager.setMicroSomCore(newCore))
        .to.emit(teamManager, "CoreAddressUpdated")
        .withArgs(newCore);
    });
    
    it("Should revert when non-owner tries to set core address", async function () {
      const newCore = ethers.Wallet.createRandom().address;
      await expect(teamManager.connect(user1).setMicroSomCore(newCore))
        .to.be.revertedWithCustomError(teamManager, "OwnableUnauthorizedAccount");
    });
    
    it("Should revert when setting zero address as core", async function () {
      await expect(teamManager.setMicroSomCore(ethers.ZeroAddress))
        .to.be.revertedWith("Invalid core address");
    });
  });
  
  describe("Team Creation", function () {
    it("Should allow user to create a team", async function () {
      await teamManager.connect(admin1).createTeam("Test Team");
      
      const team = await teamManager.teams(1);
      expect(team.name).to.equal("Test Team");
      expect(team.admin).to.equal(admin1.address);
      expect(team.isActive).to.be.true;
      expect(team.totalDeposit).to.equal(0);
      expect(team.memberCount).to.equal(1); // Admin is automatically added
    });
    
    it("Should emit TeamCreated event", async function () {
      await expect(teamManager.connect(admin1).createTeam("Test Team"))
        .to.emit(teamManager, "TeamCreated")
        .withArgs(1, "Test Team", admin1.address);
    });
    
    it("Should increment team counter", async function () {
      await teamManager.connect(admin1).createTeam("Team 1");
      await teamManager.connect(admin2).createTeam("Team 2");
      
      expect(await teamManager.teamCounter()).to.equal(2);
    });
    
    it("Should add admin as first team member", async function () {
      await teamManager.connect(admin1).createTeam("Test Team");
      
      expect(await teamManager.isTeamMember(1, admin1.address)).to.be.true;
      const userTeams = await teamManager.getUserTeams(admin1.address);
      expect(userTeams.length).to.equal(1);
      expect(userTeams[0]).to.equal(1);
    });
    
    it("Should revert when creating team with empty name", async function () {
      await expect(teamManager.connect(admin1).createTeam(""))
        .to.be.revertedWith("Team name cannot be empty");
    });
    
    it("Should allow user to create multiple teams", async function () {
      await teamManager.connect(admin1).createTeam("Team 1");
      await teamManager.connect(admin1).createTeam("Team 2");
      
      const userTeams = await teamManager.getUserTeams(admin1.address);
      expect(userTeams.length).to.equal(2);
    });
  });
  
  describe("Team Member Management", function () {
    beforeEach(async function () {
      await teamManager.connect(admin1).createTeam("Test Team");
    });
    
    it("Should allow team admin to add members", async function () {
      await teamManager.connect(admin1).addMember(1, member1.address);
      
      expect(await teamManager.isTeamMember(1, member1.address)).to.be.true;
      const team = await teamManager.teams(1);
      expect(team.memberCount).to.equal(2);
    });
    
    it("Should emit MemberAdded event", async function () {
      await expect(teamManager.connect(admin1).addMember(1, member1.address))
        .to.emit(teamManager, "MemberAdded")
        .withArgs(1, member1.address);
    });
    
    it("Should allow team admin to remove members", async function () {
      await teamManager.connect(admin1).addMember(1, member1.address);
      await teamManager.connect(admin1).removeMember(1, member1.address);
      
      expect(await teamManager.isTeamMember(1, member1.address)).to.be.false;
      const team = await teamManager.teams(1);
      expect(team.memberCount).to.equal(1);
    });
    
    it("Should emit MemberRemoved event", async function () {
      await teamManager.connect(admin1).addMember(1, member1.address);
      await expect(teamManager.connect(admin1).removeMember(1, member1.address))
        .to.emit(teamManager, "MemberRemoved")
        .withArgs(1, member1.address);
    });
    
    it("Should revert when non-admin tries to add member", async function () {
      await expect(teamManager.connect(member1).addMember(1, member2.address))
        .to.be.revertedWith("Only team admin can perform this action");
    });
    
    it("Should revert when adding zero address as member", async function () {
      await expect(teamManager.connect(admin1).addMember(1, ethers.ZeroAddress))
        .to.be.revertedWith("Invalid member address");
    });
    
    it("Should revert when adding existing member", async function () {
      await teamManager.connect(admin1).addMember(1, member1.address);
      await expect(teamManager.connect(admin1).addMember(1, member1.address))
        .to.be.revertedWith("Address is already a team member");
    });
    
    it("Should revert when removing non-member", async function () {
      await expect(teamManager.connect(admin1).removeMember(1, member1.address))
        .to.be.revertedWith("Address is not a team member");
    });
    
    it("Should prevent admin from removing themselves", async function () {
      await expect(teamManager.connect(admin1).removeMember(1, admin1.address))
          .to.be.revertedWith("Cannot remove team admin");
    });
    
    it("Should enforce maximum team size", async function () {
      // Add members up to the limit (assuming MAX_TEAM_SIZE is 10)
      for (let i = 0; i < 9; i++) {
        const newMember = ethers.Wallet.createRandom();
        await teamManager.connect(admin1).addMember(1, newMember.address);
      }
      
      const extraMember = ethers.Wallet.createRandom();
      await expect(teamManager.connect(admin1).addMember(1, extraMember.address))
          .to.be.revertedWith("Team is full (max 20 members)");
    });
  });
  
  describe("Team Deactivation", function () {
    beforeEach(async function () {
      await teamManager.connect(admin1).createTeam("Test Team");
      await teamManager.connect(admin1).addMember(1, member1.address);
    });
    
    it("Should allow team admin to deactivate team", async function () {
      await teamManager.connect(admin1).deactivateTeam(1);
      
      const team = await teamManager.teams(1);
      expect(team.isActive).to.be.false;
    });
    
    it("Should emit TeamDeactivated event", async function () {
      await expect(teamManager.connect(admin1).deactivateTeam(1))
        .to.emit(teamManager, "TeamDeactivated")
        .withArgs(1);
    });
    
    it("Should revert when non-admin tries to deactivate team", async function () {
      await expect(teamManager.connect(member1).deactivateTeam(1))
        .to.be.revertedWith("Only team admin can perform this action");
    });
    
    it("Should revert when deactivating already inactive team", async function () {
      await teamManager.connect(admin1).deactivateTeam(1);
      await expect(teamManager.connect(admin1).deactivateTeam(1))
        .to.be.revertedWith("Team is not active");
    });
  });
  
  describe("Deposit Tracking", function () {
    beforeEach(async function () {
      await teamManager.connect(admin1).createTeam("Test Team");
      await teamManager.connect(admin1).addMember(1, member1.address);
    });
    
    it("Should allow MicroSomCore to update team deposits", async function () {
      const depositAmount = ethers.parseEther("1000");
      await teamManager.connect(microSomCore).updateTeamDeposit(1, depositAmount);
      
      const team = await teamManager.teams(1);
      expect(team.totalDeposit).to.equal(depositAmount);
    });
    
    it("Should emit DepositUpdated event", async function () {
      const depositAmount = ethers.parseEther("1000");
      await expect(teamManager.connect(microSomCore).updateTeamDeposit(1, depositAmount))
          .to.emit(teamManager, "TeamDepositUpdated")
          .withArgs(1, depositAmount);
    });
    
    it("Should handle deposit decreases", async function () {
      const initialDeposit = ethers.parseEther("1000");
      const newDeposit = ethers.parseEther("700");
      
      await teamManager.connect(microSomCore).updateTeamDeposit(1, initialDeposit);
      await teamManager.connect(microSomCore).updateTeamDeposit(1, newDeposit);
      
      const team = await teamManager.teams(1);
      expect(team.totalDeposit).to.equal(newDeposit);
    });
    
    it("Should revert when non-core tries to update deposits", async function () {
      const depositAmount = ethers.parseEther("1000");
      await expect(teamManager.connect(admin1).updateTeamDeposit(1, depositAmount))
        .to.be.revertedWith("Only MicroSomCore can call this function");
    });
    
    it("Should handle deposit updates correctly", async function () {
      const initialDeposit = ethers.parseEther("1000");
      const newDeposit = ethers.parseEther("1500");
      
      await teamManager.connect(microSomCore).updateTeamDeposit(1, initialDeposit);
      await teamManager.connect(microSomCore).updateTeamDeposit(1, newDeposit);
      
      const team = await teamManager.teams(1);
      expect(team.totalDeposit).to.equal(newDeposit);
    });
  });
  
  describe("MICRO Token Distribution", function () {
    beforeEach(async function () {
      await teamManager.connect(admin1).createTeam("Test Team");
      await teamManager.connect(admin1).addMember(1, member1.address);
      await teamManager.connect(admin1).addMember(1, member2.address);
      
      // Set up team with sufficient deposit
      const depositAmount = ethers.parseEther("5000"); // Above 1000 USDC threshold
      await teamManager.connect(microSomCore).updateTeamDeposit(1, depositAmount);
    });
    
    it("Should distribute MICRO tokens to team members", async function () {
      await teamManager.distributeMicroBonus(1);
      
      // Check that tokens were minted (we can't easily check individual balances without more setup)
      const totalSupply = await microSomToken.totalSupply();
      expect(totalSupply).to.be.gt(0);
    });
    
    it("Should emit BonusDistributed event", async function () {
      await expect(teamManager.distributeMicroBonus(1))
        .to.emit(teamManager, "BonusDistributed")
        .withArgs(1, ethers.parseEther("30")); // 10 MICRO per member * 3 members
    });
    
    it("Should revert when team doesn't meet deposit threshold", async function () {
      // Create team with low deposit
      await teamManager.connect(admin2).createTeam("Low Deposit Team");
      const lowDeposit = ethers.parseEther("500"); // Below 1000 USDC threshold
      await teamManager.connect(microSomCore).updateTeamDeposit(2, lowDeposit);
      
      await expect(teamManager.distributeMicroBonus(2))
        .to.be.revertedWith("Team deposit below threshold for bonus");
    });
    
    it("Should revert when team is inactive", async function () {
      await teamManager.connect(admin1).deactivateTeam(1);
      await expect(teamManager.distributeMicroBonus(1))
        .to.be.revertedWith("Team is not active");
    });
    
    it("Should prevent duplicate bonus distribution within cooldown", async function () {
      await teamManager.distributeMicroBonus(1);
      await expect(teamManager.distributeMicroBonus(1))
        .to.be.revertedWith("Bonus already distributed recently");
    });
  });
  
  describe("Team Queries", function () {
    beforeEach(async function () {
      await teamManager.connect(admin1).createTeam("Team 1");
      await teamManager.connect(admin1).createTeam("Team 2");
      await teamManager.connect(admin1).addMember(1, member1.address);
      await teamManager.connect(admin2).createTeam("Team 3");
    });
    
    it("Should return user's teams correctly", async function () {
      const admin1Teams = await teamManager.getUserTeams(admin1.address);
      expect(admin1Teams.length).to.equal(2);
      expect(admin1Teams[0]).to.equal(1);
      expect(admin1Teams[1]).to.equal(2);
      
      const member1Teams = await teamManager.getUserTeams(member1.address);
      expect(member1Teams.length).to.equal(1);
      expect(member1Teams[0]).to.equal(1);
    });
    
    it("Should return team total deposit correctly", async function () {
      const depositAmount = ethers.parseEther("2000");
      await teamManager.connect(microSomCore).updateTeamDeposit(1, depositAmount);
      
      expect(await teamManager.getTeamTotalDeposit(1)).to.equal(depositAmount);
    });
    
    it("Should return correct team member count", async function () {
        const team1Members = await teamManager.getTeamMembers(1);
        expect(team1Members.length).to.equal(2); // admin + member1
        const team3Members = await teamManager.getTeamMembers(3);
        expect(team3Members.length).to.equal(1); // admin2 only
      });
  });
  
  describe("Edge Cases", function () {
    it("Should handle team operations on non-existent team", async function () {
      await expect(teamManager.connect(admin1).addMember(999, member1.address))
          .to.be.revertedWith("Only team admin can perform this action");
    });
    
    it("Should handle very large deposit amounts", async function () {
      await teamManager.connect(admin1).createTeam("Big Team");
      const largeDeposit = ethers.parseEther("1000000"); // 1M USDC
      
      await teamManager.connect(microSomCore).updateTeamDeposit(1, largeDeposit);
      const team = await teamManager.teams(1);
      expect(team.totalDeposit).to.equal(largeDeposit);
    });
    
    it("Should handle team with maximum members", async function () {
      await teamManager.connect(admin1).createTeam("Max Team");
      
      // Add 19 more members (admin is already member 1)
      for (let i = 0; i < 19; i++) {
        const newMember = ethers.Wallet.createRandom();
        await teamManager.connect(admin1).addMember(1, newMember.address);
      }
      
      const teamMembers = await teamManager.getTeamMembers(1);
        expect(teamMembers.length).to.equal(20);
    });
  });
});