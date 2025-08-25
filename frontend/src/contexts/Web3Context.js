import React, { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';
import toast from 'react-hot-toast';

// Contract ABIs (simplified for demo)
const MICROSOM_CORE_ABI = [
  "function invest(uint256 amount, uint256 protocolId) external",
  "function withdraw(uint256 amount) external",
  "function getUserBalance(address user) external view returns (uint256)",
  "function getUserInvestments(address user) external view returns (tuple(uint256 amount, uint256 protocolId, uint256 timestamp, bool isActive)[])",
  "event InvestmentMade(address indexed user, uint256 amount, uint256 protocolId)",
  "event WithdrawalMade(address indexed user, uint256 amount)"
];

const TEAM_MANAGER_ABI = [
  "function createTeam(string memory teamName) external",
  "function joinTeam(uint256 teamId) external",
  "function getUserTeams(address user) external view returns (uint256[])",
  "function getTeamInfo(uint256 teamId) external view returns (tuple(string name, address admin, uint256 memberCount, uint256 totalDeposits, bool isActive))",
  "event TeamCreated(uint256 indexed teamId, string name, address indexed admin)",
  "event MemberAdded(uint256 indexed teamId, address indexed member)"
];

const PROTOCOL_ADAPTER_ABI = [
  "function getActiveProtocols() external view returns (tuple(uint256 id, address protocolAddress, string name, uint256 currentAPR, bool isActive)[])",
  "function getHighestAPRProtocol() external view returns (uint256, address, uint256)",
  "function calculateExpectedYield(uint256 principal, uint256 protocolId, uint256 timeInHours) external view returns (uint256)"
];

const MICROSOM_TOKEN_ABI = [
  "function balanceOf(address account) external view returns (uint256)",
  "function transfer(address to, uint256 amount) external returns (bool)",
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function allowance(address owner, address spender) external view returns (uint256)"
];

// Somnia Testnet configuration
const SOMNIA_TESTNET_CONFIG = {
  chainId: '0x29A', // 666 in hex
  chainName: 'Somnia Testnet',
  nativeCurrency: {
    name: 'STT',
    symbol: 'STT',
    decimals: 18,
  },
  rpcUrls: ['https://testnet.somnia.network'],
  blockExplorerUrls: ['https://testnet.somniaexplorer.com'],
};

// Contract addresses (placeholder - will be updated after deployment)
const CONTRACT_ADDRESSES = {
  MICROSOM_CORE: '0x0000000000000000000000000000000000000000',
  TEAM_MANAGER: '0x0000000000000000000000000000000000000000',
  PROTOCOL_ADAPTER: '0x0000000000000000000000000000000000000000',
  MICROSOM_TOKEN: '0x0000000000000000000000000000000000000000',
};

const Web3Context = createContext();

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};

export const Web3Provider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contracts, setContracts] = useState({});
  const [isConnecting, setIsConnecting] = useState(false);
  const [chainId, setChainId] = useState(null);

  // Initialize contracts
  const initializeContracts = (signer) => {
    try {
      const microSomCore = new ethers.Contract(CONTRACT_ADDRESSES.MICROSOM_CORE, MICROSOM_CORE_ABI, signer);
      const teamManager = new ethers.Contract(CONTRACT_ADDRESSES.TEAM_MANAGER, TEAM_MANAGER_ABI, signer);
      const protocolAdapter = new ethers.Contract(CONTRACT_ADDRESSES.PROTOCOL_ADAPTER, PROTOCOL_ADAPTER_ABI, signer);
      const microSomToken = new ethers.Contract(CONTRACT_ADDRESSES.MICROSOM_TOKEN, MICROSOM_TOKEN_ABI, signer);

      setContracts({
        microSomCore,
        teamManager,
        protocolAdapter,
        microSomToken,
      });
    } catch (error) {
      console.error('Error initializing contracts:', error);
      toast.error('Failed to initialize contracts');
    }
  };

  // Connect to wallet
  const connectWallet = async () => {
    if (!window.ethereum) {
      toast.error('Please install MetaMask to use this application');
      return;
    }

    setIsConnecting(true);
    try {
      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length === 0) {
        throw new Error('No accounts found');
      }

      // Check if we're on Somnia Testnet
      const currentChainId = await window.ethereum.request({
        method: 'eth_chainId',
      });

      if (currentChainId !== SOMNIA_TESTNET_CONFIG.chainId) {
        await switchToSomniaTestnet();
      }

      // Initialize provider and signer
      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      const web3Signer = await web3Provider.getSigner();

      setProvider(web3Provider);
      setSigner(web3Signer);
      setAccount(accounts[0]);
      setChainId(currentChainId);

      // Initialize contracts
      initializeContracts(web3Signer);

      toast.success('Wallet connected successfully!');
    } catch (error) {
      console.error('Error connecting wallet:', error);
      toast.error('Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  };

  // Switch to Somnia Testnet
  const switchToSomniaTestnet = async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SOMNIA_TESTNET_CONFIG.chainId }],
      });
    } catch (switchError) {
      // This error code indicates that the chain has not been added to MetaMask
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [SOMNIA_TESTNET_CONFIG],
          });
        } catch (addError) {
          throw new Error('Failed to add Somnia Testnet to MetaMask');
        }
      } else {
        throw switchError;
      }
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setContracts({});
    setChainId(null);
    toast.success('Wallet disconnected');
  };

  // Listen for account changes
  useEffect(() => {
    if (window.ethereum) {
      const handleAccountsChanged = (accounts) => {
        if (accounts.length === 0) {
          disconnectWallet();
        } else if (accounts[0] !== account) {
          setAccount(accounts[0]);
        }
      };

      const handleChainChanged = (newChainId) => {
        setChainId(newChainId);
        if (newChainId !== SOMNIA_TESTNET_CONFIG.chainId) {
          toast.error('Please switch to Somnia Testnet');
        }
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, [account]);

  // Auto-connect if previously connected
  useEffect(() => {
    const autoConnect = async () => {
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({
            method: 'eth_accounts',
          });
          if (accounts.length > 0) {
            connectWallet();
          }
        } catch (error) {
          console.error('Auto-connect failed:', error);
        }
      }
    };

    autoConnect();
  }, []);

  const value = {
    account,
    provider,
    signer,
    contracts,
    isConnecting,
    chainId,
    connectWallet,
    disconnectWallet,
    switchToSomniaTestnet,
    isConnected: !!account,
    isSomniaTestnet: chainId === SOMNIA_TESTNET_CONFIG.chainId,
  };

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
};