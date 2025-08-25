import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../contexts/Web3Context';
import toast from 'react-hot-toast';
import {
  ChartBarIcon,
  TrendingUpIcon,
  ShieldCheckIcon,
  ClockIcon,
  CurrencyDollarIcon,
  InformationCircleIcon,
  ArrowUpIcon,
  ArrowDownIcon,
} from '@heroicons/react/24/outline';

const Protocols = () => {
  const { isConnected, contracts } = useWeb3();
  const [protocols, setProtocols] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProtocol, setSelectedProtocol] = useState(null);
  const [investAmount, setInvestAmount] = useState('');
  const [investmentPeriod, setInvestmentPeriod] = useState('30');
  const [showInvestModal, setShowInvestModal] = useState(false);
  const [sortBy, setSortBy] = useState('apr');
  const [filterRisk, setFilterRisk] = useState('all');

  // Mock data for demonstration
  const mockProtocols = [
    {
      id: 1,
      name: 'SomniaSwap LP',
      description: 'Provide liquidity to SomniaSwap and earn trading fees plus rewards.',
      currentAPR: 12.5,
      tvl: '2.4M',
      riskLevel: 'Medium',
      category: 'DEX',
      minInvestment: 10,
      lockPeriod: 'None',
      fees: '0.3%',
      isActive: true,
      change24h: +2.1,
      features: ['Auto-compounding', 'Instant withdrawal', 'Trading fees'],
      address: '0x1234567890123456789012345678901234567890',
    },
    {
      id: 2,
      name: 'SomniaLend Supply',
      description: 'Supply assets to SomniaLend and earn interest from borrowers.',
      currentAPR: 8.3,
      tvl: '1.8M',
      riskLevel: 'Low',
      category: 'Lending',
      minInvestment: 5,
      lockPeriod: 'None',
      fees: '0.1%',
      isActive: true,
      change24h: -0.5,
      features: ['Stable returns', 'Instant withdrawal', 'Collateral backing'],
      address: '0x2345678901234567890123456789012345678901',
    },
    {
      id: 3,
      name: 'Yield Farm Alpha',
      description: 'High-yield farming strategy with automated position management.',
      currentAPR: 24.7,
      tvl: '850K',
      riskLevel: 'High',
      category: 'Yield Farming',
      minInvestment: 25,
      lockPeriod: '7 days',
      fees: '2%',
      isActive: true,
      change24h: +5.3,
      features: ['High yields', 'Auto-harvest', 'Strategy optimization'],
      address: '0x3456789012345678901234567890123456789012',
    },
    {
      id: 4,
      name: 'Stable Vault',
      description: 'Conservative strategy focusing on stable coin yields.',
      currentAPR: 6.8,
      tvl: '3.2M',
      riskLevel: 'Low',
      category: 'Stable',
      minInvestment: 1,
      lockPeriod: 'None',
      fees: '0.5%',
      isActive: true,
      change24h: +0.2,
      features: ['Capital protection', 'Stable returns', 'Low volatility'],
      address: '0x4567890123456789012345678901234567890123',
    },
    {
      id: 5,
      name: 'Cross-Chain Bridge',
      description: 'Earn rewards by providing liquidity for cross-chain transfers.',
      currentAPR: 15.9,
      tvl: '1.1M',
      riskLevel: 'Medium',
      category: 'Bridge',
      minInvestment: 50,
      lockPeriod: '3 days',
      fees: '1%',
      isActive: true,
      change24h: +1.8,
      features: ['Cross-chain rewards', 'Bridge fees', 'Multi-asset support'],
      address: '0x5678901234567890123456789012345678901234',
    },
  ];

  useEffect(() => {
    loadProtocols();
  }, [isConnected, contracts]);

  const loadProtocols = async () => {
    try {
      setLoading(true);
      // In a real implementation, you would fetch from contracts
      setTimeout(() => {
        setProtocols(mockProtocols);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error loading protocols:', error);
      toast.error('Failed to load protocols');
      setLoading(false);
    }
  };

  const calculateExpectedYield = (amount, apr, days) => {
    const principal = parseFloat(amount) || 0;
    const annualRate = apr / 100;
    const dailyRate = annualRate / 365;
    const yieldAmount = principal * dailyRate * parseInt(days);
    return yieldAmount.toFixed(2);
  };

  const handleInvest = async () => {
    if (!investAmount || !selectedProtocol) {
      toast.error('Please enter amount and select protocol');
      return;
    }

    if (parseFloat(investAmount) < selectedProtocol.minInvestment) {
      toast.error(`Minimum investment is $${selectedProtocol.minInvestment}`);
      return;
    }

    try {
      // In a real implementation, you would call the contract
      toast.success(`Investment of $${investAmount} in ${selectedProtocol.name} initiated!`);
      setShowInvestModal(false);
      setInvestAmount('');
      setSelectedProtocol(null);
    } catch (error) {
      console.error('Investment failed:', error);
      toast.error('Investment failed');
    }
  };

  const sortedAndFilteredProtocols = protocols
    .filter(protocol => {
      if (filterRisk === 'all') return true;
      return protocol.riskLevel.toLowerCase() === filterRisk;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'apr':
          return b.currentAPR - a.currentAPR;
        case 'tvl':
          return parseFloat(b.tvl.replace(/[^0-9.]/g, '')) - parseFloat(a.tvl.replace(/[^0-9.]/g, ''));
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

  const getRiskColor = (risk) => {
    switch (risk.toLowerCase()) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCategoryColor = (category) => {
    switch (category.toLowerCase()) {
      case 'dex': return 'text-blue-600 bg-blue-100';
      case 'lending': return 'text-green-600 bg-green-100';
      case 'yield farming': return 'text-purple-600 bg-purple-100';
      case 'stable': return 'text-gray-600 bg-gray-100';
      case 'bridge': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">DeFi Protocols</h1>
        <p className="text-gray-600 mt-1">Explore and invest in various DeFi protocols with optimized yields.</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card text-center">
          <ChartBarIcon className="h-8 w-8 text-primary-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">{protocols.length}</div>
          <div className="text-sm text-gray-600">Active Protocols</div>
        </div>
        <div className="card text-center">
          <TrendingUpIcon className="h-8 w-8 text-green-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">
            {protocols.length > 0 ? (protocols.reduce((sum, p) => sum + p.currentAPR, 0) / protocols.length).toFixed(1) : 0}%
          </div>
          <div className="text-sm text-gray-600">Avg APR</div>
        </div>
        <div className="card text-center">
          <CurrencyDollarIcon className="h-8 w-8 text-blue-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">$8.2M</div>
          <div className="text-sm text-gray-600">Total TVL</div>
        </div>
        <div className="card text-center">
          <ShieldCheckIcon className="h-8 w-8 text-purple-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">100%</div>
          <div className="text-sm text-gray-600">Audited</div>
        </div>
      </div>

      {/* Filters and Sorting */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-2">Sort by</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field"
          >
            <option value="apr">APR (High to Low)</option>
            <option value="tvl">TVL (High to Low)</option>
            <option value="name">Name (A to Z)</option>
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-2">Risk Level</label>
          <select
            value={filterRisk}
            onChange={(e) => setFilterRisk(e.target.value)}
            className="input-field"
          >
            <option value="all">All Risk Levels</option>
            <option value="low">Low Risk</option>
            <option value="medium">Medium Risk</option>
            <option value="high">High Risk</option>
          </select>
        </div>
      </div>

      {/* Protocols Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {sortedAndFilteredProtocols.map((protocol) => (
          <div key={protocol.id} className="card hover:shadow-lg transition-shadow duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-xl font-semibold text-gray-900">{protocol.name}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(protocol.category)}`}>
                    {protocol.category}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mb-3">{protocol.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-center mb-1">
                  <span className="text-2xl font-bold text-green-600">{protocol.currentAPR}%</span>
                  {protocol.change24h > 0 ? (
                    <ArrowUpIcon className="h-4 w-4 text-green-500 ml-1" />
                  ) : (
                    <ArrowDownIcon className="h-4 w-4 text-red-500 ml-1" />
                  )}
                </div>
                <div className="text-xs text-gray-600">Current APR</div>
                <div className={`text-xs ${protocol.change24h > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {protocol.change24h > 0 ? '+' : ''}{protocol.change24h}% (24h)
                </div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">${protocol.tvl}</div>
                <div className="text-xs text-gray-600">Total Value Locked</div>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Risk Level:</span>
                <span className={`px-2 py-1 rounded-full text-xs ${getRiskColor(protocol.riskLevel)}`}>
                  {protocol.riskLevel}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Min Investment:</span>
                <span className="font-medium">${protocol.minInvestment}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Lock Period:</span>
                <span className="font-medium">{protocol.lockPeriod}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Fees:</span>
                <span className="font-medium">{protocol.fees}</span>
              </div>
            </div>

            <div className="mb-4">
              <div className="text-sm text-gray-600 mb-2">Features:</div>
              <div className="flex flex-wrap gap-1">
                {protocol.features.map((feature, index) => (
                  <span key={index} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                    {feature}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setSelectedProtocol(protocol);
                  setShowInvestModal(true);
                }}
                className="flex-1 btn-primary"
                disabled={!isConnected}
              >
                {isConnected ? 'Invest' : 'Connect Wallet'}
              </button>
              <button className="btn-secondary px-3">
                <InformationCircleIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {sortedAndFilteredProtocols.length === 0 && (
        <div className="text-center py-12">
          <ChartBarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No protocols found</h3>
          <p className="text-gray-600">Try adjusting your filters.</p>
        </div>
      )}

      {/* Investment Modal */}
      {showInvestModal && selectedProtocol && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Invest in {selectedProtocol.name}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Investment Amount ($)
                </label>
                <input
                  type="number"
                  value={investAmount}
                  onChange={(e) => setInvestAmount(e.target.value)}
                  className="input-field"
                  placeholder={`Min: $${selectedProtocol.minInvestment}`}
                  min={selectedProtocol.minInvestment}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Investment Period (days)
                </label>
                <select
                  value={investmentPeriod}
                  onChange={(e) => setInvestmentPeriod(e.target.value)}
                  className="input-field"
                >
                  <option value="7">7 days</option>
                  <option value="30">30 days</option>
                  <option value="90">90 days</option>
                  <option value="365">1 year</option>
                </select>
              </div>
              
              {investAmount && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Expected Returns</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Investment:</span>
                      <span>${investAmount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Expected Yield:</span>
                      <span className="text-green-600">
                        +${calculateExpectedYield(investAmount, selectedProtocol.currentAPR, investmentPeriod)}
                      </span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span>Total Return:</span>
                      <span>
                        ${(parseFloat(investAmount) + parseFloat(calculateExpectedYield(investAmount, selectedProtocol.currentAPR, investmentPeriod))).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="text-xs text-gray-600">
                <p>• APR: {selectedProtocol.currentAPR}%</p>
                <p>• Lock Period: {selectedProtocol.lockPeriod}</p>
                <p>• Fees: {selectedProtocol.fees}</p>
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowInvestModal(false);
                  setSelectedProtocol(null);
                  setInvestAmount('');
                }}
                className="flex-1 btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleInvest}
                className="flex-1 btn-primary"
              >
                Invest
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Protocols;