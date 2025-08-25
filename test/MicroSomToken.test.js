const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MicroSomToken", function () {
  let microSomToken;
  let owner, minter1, minter2, user1, user2;
  
  const MAX_SUPPLY = ethers.parseEther("1000000"); // 1M tokens
  
  beforeEach(async function () {
    [owner, minter1, minter2, user1, user2] = await ethers.getSigners();
    
    const MicroSomToken = await ethers.getContractFactory("MicroSomToken");
    microSomToken = await MicroSomToken.deploy();
    await microSomToken.waitForDeployment();
  });
  
  describe("Deployment", function () {
    it("Should set the correct name and symbol", async function () {
      expect(await microSomToken.name()).to.equal("MicroSom Token");
      expect(await microSomToken.symbol()).to.equal("MICRO");
    });
    
    it("Should set the correct decimals", async function () {
      expect(await microSomToken.decimals()).to.equal(18);
    });
    
    it("Should set the correct max supply", async function () {
      expect(await microSomToken.MAX_SUPPLY()).to.equal(MAX_SUPPLY);
    });
    
    it("Should set the deployer as owner", async function () {
      expect(await microSomToken.owner()).to.equal(owner.address);
    });
    
    it("Should start with zero total supply", async function () {
      expect(await microSomToken.totalSupply()).to.equal(0);
    });
  });
  
  describe("Minter Management", function () {
    it("Should allow owner to add minter", async function () {
      await microSomToken.addMinter(minter1.address);
      expect(await microSomToken.isMinter(minter1.address)).to.be.true;
    });
    
    it("Should emit MinterAdded event", async function () {
      await expect(microSomToken.addMinter(minter1.address))
        .to.emit(microSomToken, "MinterAdded")
        .withArgs(minter1.address);
    });
    
    it("Should allow owner to remove minter", async function () {
      await microSomToken.addMinter(minter1.address);
      await microSomToken.removeMinter(minter1.address);
      expect(await microSomToken.isMinter(minter1.address)).to.be.false;
    });
    
    it("Should emit MinterRemoved event", async function () {
      await microSomToken.addMinter(minter1.address);
      await expect(microSomToken.removeMinter(minter1.address))
        .to.emit(microSomToken, "MinterRemoved")
        .withArgs(minter1.address);
    });
    
    it("Should revert when non-owner tries to add minter", async function () {
      await expect(microSomToken.connect(user1).addMinter(minter1.address))
        .to.be.revertedWithCustomError(microSomToken, "OwnableUnauthorizedAccount");
    });
    
    it("Should revert when adding zero address as minter", async function () {
      await expect(microSomToken.addMinter(ethers.ZeroAddress))
        .to.be.revertedWith("Invalid minter address");
    });
  });
  
  describe("Minting", function () {
    beforeEach(async function () {
      await microSomToken.addMinter(minter1.address);
    });
    
    it("Should allow authorized minter to mint tokens", async function () {
      const mintAmount = ethers.parseEther("100");
      await microSomToken.connect(minter1).mint(user1.address, mintAmount, "Test mint");
      
      expect(await microSomToken.balanceOf(user1.address)).to.equal(mintAmount);
      expect(await microSomToken.totalSupply()).to.equal(mintAmount);
    });
    
    it("Should emit TokensMinted event", async function () {
      const mintAmount = ethers.parseEther("100");
      await expect(microSomToken.connect(minter1).mint(user1.address, mintAmount, "Test mint"))
        .to.emit(microSomToken, "TokensMinted")
        .withArgs(user1.address, mintAmount, "Test mint");
    });
    
    it("Should revert when unauthorized address tries to mint", async function () {
      const mintAmount = ethers.parseEther("100");
      await expect(microSomToken.connect(user1).mint(user2.address, mintAmount, "Test mint"))
        .to.be.revertedWith("Not authorized to mint");
    });
    
    it("Should revert when minting to zero address", async function () {
      const mintAmount = ethers.parseEther("100");
      await expect(microSomToken.connect(minter1).mint(ethers.ZeroAddress, mintAmount, "Test mint"))
        .to.be.revertedWith("Cannot mint to zero address");
    });
    
    it("Should revert when minting zero amount", async function () {
      await expect(microSomToken.connect(minter1).mint(user1.address, 0, "Test mint"))
        .to.be.revertedWith("Amount must be greater than 0");
    });
    
    it("Should revert when exceeding max supply", async function () {
      const exceedAmount = MAX_SUPPLY + ethers.parseEther("1");
      await expect(microSomToken.connect(minter1).mint(user1.address, exceedAmount, "Test mint"))
        .to.be.revertedWith("Exceeds maximum supply");
    });
    
    it("Should allow minting up to max supply", async function () {
      await microSomToken.connect(minter1).mint(user1.address, MAX_SUPPLY, "Max mint");
      expect(await microSomToken.totalSupply()).to.equal(MAX_SUPPLY);
      expect(await microSomToken.remainingSupply()).to.equal(0);
    });
  });
  
  describe("Supply Tracking", function () {
    beforeEach(async function () {
      await microSomToken.addMinter(minter1.address);
    });
    
    it("Should correctly track remaining supply", async function () {
      const mintAmount = ethers.parseEther("100000");
      await microSomToken.connect(minter1).mint(user1.address, mintAmount, "Test mint");
      
      const expectedRemaining = MAX_SUPPLY - mintAmount;
      expect(await microSomToken.remainingSupply()).to.equal(expectedRemaining);
    });
    
    it("Should update remaining supply after multiple mints", async function () {
      const mintAmount1 = ethers.parseEther("100000");
      const mintAmount2 = ethers.parseEther("200000");
      
      await microSomToken.connect(minter1).mint(user1.address, mintAmount1, "First mint");
      await microSomToken.connect(minter1).mint(user2.address, mintAmount2, "Second mint");
      
      const expectedRemaining = MAX_SUPPLY - mintAmount1 - mintAmount2;
      expect(await microSomToken.remainingSupply()).to.equal(expectedRemaining);
    });
  });
  
  describe("Multiple Minters", function () {
    beforeEach(async function () {
      await microSomToken.addMinter(minter1.address);
      await microSomToken.addMinter(minter2.address);
    });
    
    it("Should allow multiple authorized minters to mint", async function () {
      const mintAmount1 = ethers.parseEther("100");
      const mintAmount2 = ethers.parseEther("200");
      
      await microSomToken.connect(minter1).mint(user1.address, mintAmount1, "Minter1 mint");
      await microSomToken.connect(minter2).mint(user2.address, mintAmount2, "Minter2 mint");
      
      expect(await microSomToken.balanceOf(user1.address)).to.equal(mintAmount1);
      expect(await microSomToken.balanceOf(user2.address)).to.equal(mintAmount2);
      expect(await microSomToken.totalSupply()).to.equal(mintAmount1 + mintAmount2);
    });
    
    it("Should prevent minting after minter is removed", async function () {
      await microSomToken.removeMinter(minter1.address);
      
      const mintAmount = ethers.parseEther("100");
      await expect(microSomToken.connect(minter1).mint(user1.address, mintAmount, "Test mint"))
        .to.be.revertedWith("Not authorized to mint");
    });
  });
  
  describe("Edge Cases", function () {
    beforeEach(async function () {
      await microSomToken.addMinter(minter1.address);
    });
    
    it("Should handle very small mint amounts", async function () {
      const smallAmount = 1; // 1 wei
      await microSomToken.connect(minter1).mint(user1.address, smallAmount, "Small mint");
      expect(await microSomToken.balanceOf(user1.address)).to.equal(smallAmount);
    });
    
    it("Should handle minting to same address multiple times", async function () {
      const mintAmount1 = ethers.parseEther("100");
      const mintAmount2 = ethers.parseEther("50");
      
      await microSomToken.connect(minter1).mint(user1.address, mintAmount1, "First mint");
      await microSomToken.connect(minter1).mint(user1.address, mintAmount2, "Second mint");
      
      expect(await microSomToken.balanceOf(user1.address)).to.equal(mintAmount1 + mintAmount2);
    });
  });
});