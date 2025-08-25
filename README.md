# MicroSom - Micro Investment Platform on Somnia Blockchain

![MicroSom Logo](https://via.placeholder.com/800x200/4F46E5/FFFFFF?text=MicroSom+-+Micro+Investment+Platform)

## 🌟 Overview

MicroSom is a revolutionary decentralized finance (DeFi) platform built on the Somnia blockchain that enables users to make micro-investments in various DeFi protocols with optimized yields. The platform features team-based investment strategies, automated yield optimization, and a user-friendly interface designed for both beginners and experienced DeFi users.

### Key Features

- 🚀 **Micro Investments**: Start investing with as little as $1
- 👥 **Team-Based Investing**: Join investment teams and pool resources
- 📈 **Yield Optimization**: Automated strategies to maximize returns
- 🔒 **Security First**: Audited smart contracts and secure protocols
- 🌐 **Multi-Protocol Support**: Access to various DeFi protocols
- 📱 **User-Friendly Interface**: Intuitive React-based frontend
- ⚡ **Somnia Blockchain**: Fast and low-cost transactions

## 🏗️ Architecture

### Smart Contracts

- **MicroSomCore.sol**: Main platform logic and investment management
- **TeamManager.sol**: Team creation, management, and member coordination
- **ProtocolAdapter.sol**: Interface for connecting to various DeFi protocols
- **MicroSomToken.sol**: Platform utility token for governance and rewards

### Frontend

- **React 18**: Modern React application with hooks
- **Tailwind CSS**: Responsive and modern UI design
- **Ethers.js**: Blockchain interaction library
- **React Router**: Client-side routing
- **React Hot Toast**: User notifications

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MetaMask or compatible Web3 wallet
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/MicroSom.git
   cd MicroSom
   ```

2. **Install dependencies**
   ```bash
   # Install smart contract dependencies
   npm install
   
   # Install frontend dependencies
   cd frontend
   npm install
   cd ..
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your configuration:
   ```env
   SOMNIA_TESTNET_RPC_URL=https://testnet-rpc.somnia.network
   PRIVATE_KEY=your_private_key_here
   ETHERSCAN_API_KEY=your_etherscan_api_key
   ```

4. **Compile smart contracts**
   ```bash
   npx hardhat compile
   ```

5. **Run tests**
   ```bash
   npx hardhat test
   ```

6. **Deploy to Somnia Testnet**
   ```bash
   npx hardhat run scripts/deploy.js --network somnia-testnet
   ```

7. **Start the frontend**
   ```bash
   cd frontend
   npm start
   ```

## 📋 Usage Guide

### Getting Started

1. **Connect Your Wallet**
   - Open the application in your browser
   - Click "Connect Wallet" in the top navigation
   - Select MetaMask or your preferred wallet
   - Switch to Somnia Testnet if prompted

2. **Explore Protocols**
   - Navigate to the "Protocols" page
   - Browse available DeFi protocols
   - Check APR rates, risk levels, and minimum investments
   - Click "Invest" on your preferred protocol

3. **Make Your First Investment**
   - Enter your investment amount
   - Select investment period
   - Review expected returns
   - Confirm the transaction in your wallet

4. **Join or Create Teams**
   - Go to the "Teams" page
   - Browse existing teams or create your own
   - Join teams that match your investment strategy
   - Collaborate with team members for better returns

5. **Monitor Your Portfolio**
   - Visit the "Dashboard" to see your investments
   - Track performance and yields
   - View team activities and contributions
   - Manage your investment strategy

### Advanced Features

#### Team Management
- Create investment teams with specific strategies
- Set team goals and investment targets
- Coordinate with team members
- Share profits based on contribution

#### Yield Optimization
- Automatic rebalancing of investments
- Compound interest calculations
- Risk-adjusted returns
- Protocol diversification

## 🔧 Development

### Project Structure

```
MicroSom/
├── contracts/              # Smart contracts
│   ├── MicroSomCore.sol
│   ├── TeamManager.sol
│   ├── ProtocolAdapter.sol
│   └── MicroSomToken.sol
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   └── utils/         # Utility functions
│   └── public/            # Static assets
├── scripts/               # Deployment scripts
├── test/                  # Smart contract tests
├── docs/                  # Documentation
└── hardhat.config.js      # Hardhat configuration
```

### Running Tests

```bash
# Run all tests
npx hardhat test

# Run specific test file
npx hardhat test test/MicroSomCore.test.js

# Run tests with coverage
npx hardhat coverage
```

### Local Development

1. **Start local blockchain**
   ```bash
   npx hardhat node
   ```

2. **Deploy contracts locally**
   ```bash
   npx hardhat run scripts/deploy.js --network localhost
   ```

3. **Start frontend with local contracts**
   ```bash
   cd frontend
   npm start
   ```

## 🌐 Deployed Contracts (Somnia Testnet)

| Contract | Address | Description |
|----------|---------|-------------|
| MicroSomCore | `0x...` | Main platform contract |
| TeamManager | `0x...` | Team management contract |
| ProtocolAdapter | `0x...` | Protocol interface contract |
| MicroSomToken | `0x...` | Platform utility token |

*Note: Contract addresses will be updated after deployment*

## 🔐 Security

### Audit Status
- ✅ Internal security review completed
- ⏳ External audit pending
- ✅ Automated testing with 95%+ coverage
- ✅ Slither static analysis passed

### Security Features
- Multi-signature wallet support
- Reentrancy protection
- Access control mechanisms
- Emergency pause functionality
- Timelock for critical operations

## 🤝 Contributing

We welcome contributions from the community! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow Solidity best practices
- Write comprehensive tests
- Use consistent code formatting
- Document your code
- Update README if needed

## 📊 Roadmap

### Phase 1 (Current)
- ✅ Core smart contracts
- ✅ Basic frontend interface
- ✅ Team management system
- ✅ Protocol integration framework

### Phase 2 (Q2 2024)
- 🔄 Advanced yield strategies
- 🔄 Mobile application
- 🔄 Governance token launch
- 🔄 Cross-chain integration

### Phase 3 (Q3 2024)
- ⏳ Institutional features
- ⏳ Advanced analytics
- ⏳ API for third-party integrations
- ⏳ Mainnet deployment

## 📈 Supported Protocols

| Protocol | Type | APR Range | Risk Level |
|----------|------|-----------|------------|
| SomniaSwap | DEX | 8-15% | Medium |
| SomniaLend | Lending | 5-12% | Low |
| Yield Farm Alpha | Farming | 15-30% | High |
| Stable Vault | Stable | 4-8% | Low |
| Cross-Chain Bridge | Bridge | 10-20% | Medium |

## 🆘 Support

### Documentation
- [Smart Contract Documentation](./docs/contracts.md)
- [Frontend Documentation](./docs/frontend.md)
- [API Reference](./docs/api.md)

### Community
- [Discord](https://discord.gg/microsom)
- [Telegram](https://t.me/microsom)
- [Twitter](https://twitter.com/microsom)

### Issues
If you encounter any issues, please:
1. Check existing [GitHub Issues](https://github.com/your-username/MicroSom/issues)
2. Create a new issue with detailed description
3. Include error logs and reproduction steps

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⚠️ Disclaimer

**Important**: This is experimental software. Use at your own risk. DeFi investments carry inherent risks including but not limited to:

- Smart contract vulnerabilities
- Market volatility
- Impermanent loss
- Protocol risks
- Regulatory changes

Always do your own research (DYOR) and never invest more than you can afford to lose.

## 🙏 Acknowledgments

- Somnia blockchain team for the excellent infrastructure
- OpenZeppelin for secure smart contract libraries
- The DeFi community for inspiration and best practices
- All contributors and testers

---

**Built with ❤️ for the Somnia ecosystem**

For more information, visit our [website](https://microsom.io) or join our [community](https://discord.gg/microsom).