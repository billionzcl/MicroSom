const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Starting MicroSom deployment to Somnia Testnet...");
  
  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);
  
  // Check deployer balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "SOM");
  
  if (balance < ethers.parseEther("0.1")) {
    console.warn("⚠️  Low balance! Get test SOM from Somnia Faucet: https://faucet.somnia.network");
  }
  
  const deployedAddresses = {};
  
  try {
    // 1. Deploy MicroSomToken
    console.log("\n📦 Deploying MicroSomToken...");
    const MicroSomToken = await ethers.getContractFactory("MicroSomToken");
    const microSomToken = await MicroSomToken.deploy();
    await microSomToken.waitForDeployment();
    const microSomTokenAddress = await microSomToken.getAddress();
    deployedAddresses.MicroSomToken = microSomTokenAddress;
    console.log("✅ MicroSomToken deployed to:", microSomTokenAddress);
    
    // 2. Deploy ProtocolAdapter
    console.log("\n📦 Deploying ProtocolAdapter...");
    const ProtocolAdapter = await ethers.getContractFactory("ProtocolAdapter");
    const protocolAdapter = await ProtocolAdapter.deploy();
    await protocolAdapter.waitForDeployment();
    const protocolAdapterAddress = await protocolAdapter.getAddress();
    deployedAddresses.ProtocolAdapter = protocolAdapterAddress;
    console.log("✅ ProtocolAdapter deployed to:", protocolAdapterAddress);
    
    // 3. Deploy TeamManager
    console.log("\n📦 Deploying TeamManager...");
    const TeamManager = await ethers.getContractFactory("TeamManager");
    const teamManager = await TeamManager.deploy(microSomTokenAddress);
    await teamManager.waitForDeployment();
    const teamManagerAddress = await teamManager.getAddress();
    deployedAddresses.TeamManager = teamManagerAddress;
    console.log("✅ TeamManager deployed to:", teamManagerAddress);
    
    // 4. Deploy MicroSomCore
    console.log("\n📦 Deploying MicroSomCore...");
    
    // Mock USDC address for Somnia Testnet (replace with actual when available)
    const mockUSDCAddress = "0x1234567890123456789012345678901234567890"; // Placeholder
    console.log("📝 Using mock USDC address:", mockUSDCAddress);
    console.log("⚠️  Replace with actual Somnia Testnet USDC address before mainnet!");
    
    const MicroSomCore = await ethers.getContractFactory("MicroSomCore");
    const microSomCore = await MicroSomCore.deploy(
      mockUSDCAddress,
      microSomTokenAddress,
      teamManagerAddress,
      protocolAdapterAddress
    );
    await microSomCore.waitForDeployment();
    const microSomCoreAddress = await microSomCore.getAddress();
    deployedAddresses.MicroSomCore = microSomCoreAddress;
    deployedAddresses.MockUSDC = mockUSDCAddress;
    console.log("✅ MicroSomCore deployed to:", microSomCoreAddress);
    
    // 5. Setup contract permissions
    console.log("\n🔧 Setting up contract permissions...");
    
    // Add TeamManager as authorized minter for MicroSomToken
    console.log("📝 Adding TeamManager as MICRO token minter...");
    await microSomToken.addMinter(teamManagerAddress);
    
    // Add MicroSomCore as authorized minter for MicroSomToken
    console.log("📝 Adding MicroSomCore as MICRO token minter...");
    await microSomToken.addMinter(microSomCoreAddress);
    
    // Set MicroSomCore address in TeamManager
    console.log("📝 Setting MicroSomCore address in TeamManager...");
    await teamManager.setMicroSomCore(microSomCoreAddress);
    
    // Add mock USDC as supported token in ProtocolAdapter
    console.log("📝 Adding USDC as supported token in ProtocolAdapter...");
    await protocolAdapter.addSupportedToken(mockUSDCAddress);
    
    console.log("\n✅ All contracts deployed and configured successfully!");
    
    // 6. Save deployment addresses
    const deploymentInfo = {
      network: "somnia-testnet",
      chainId: 12345,
      deployedAt: new Date().toISOString(),
      deployer: deployer.address,
      contracts: deployedAddresses,
      gasUsed: {
        // Gas tracking would be added here in production
      }
    };
    
    const deploymentPath = path.join(__dirname, "..", "deployed-addresses.json");
    fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
    console.log("📄 Deployment info saved to:", deploymentPath);
    
    // 7. Display summary
    console.log("\n📋 DEPLOYMENT SUMMARY");
    console.log("=======================");
    console.log("🌐 Network: Somnia Testnet (Chain ID: 12345)");
    console.log("👤 Deployer:", deployer.address);
    console.log("📅 Deployed at:", new Date().toLocaleString());
    console.log("\n📦 Contract Addresses:");
    Object.entries(deployedAddresses).forEach(([name, address]) => {
      console.log(`   ${name}: ${address}`);
    });
    
    console.log("\n🔗 Next Steps:");
    console.log("1. Verify contracts: npm run verify");
    console.log("2. Update frontend config with contract addresses");
    console.log("3. Replace mock USDC with actual Somnia Testnet USDC");
    console.log("4. Test deposit/withdrawal flows");
    console.log("\n🎉 MicroSom deployment complete!");
    
  } catch (error) {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  }
}

// Handle deployment errors
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("💥 Deployment script failed:", error);
    process.exit(1);
  });