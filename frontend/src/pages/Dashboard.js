import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../contexts/Web3Context';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  CurrencyDollarIcon,
  TrendingUpIcon,
  UserGroupIcon,
  ChartBarIcon,
  PlusIcon,
  ArrowUpIcon,
  ArrowDownIcon,
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const { isConnected, account, contracts } = useWeb3();
  const [userBalance, setUserBalance] = useState('0');
  const [userInvestments, setUserInvestments] = useState([]);
  const [userTeams, setUserTeams] = useState([]);
  const [protocols, setProtocols] = useState([]);
  const [loading, setLoading] = useState(true);
  const [investAmount, setInvestAmount] = useState('');
  const [selectedProtocol, setSelectedProtocol] = useState('');
  const [showInvestModal, setShowInvestModal] = useState(false);

  // Mock data for demonstration
  const mockData = {
    balance: '1,250.50',
    totalInvested: '5,000.00',
    totalEarnings: '+125.75',
    portfolioValue: '5,125.75',
    investments: [
      {
        id: 1,
        protocol: 'SomniaSwap LP',
        amount: '1,500.00',
        apr: '12.5%',
        earnings: '+45.20',
        status: 'Active',
      },
      {
        id: 2,
        protocol: 'SomniaLend Supply',
        amount: '2,000.00',
        apr: '8.3%',
        earnings: '+52.15',
        status: 'Active',
      },
      {
        id: 3,
        protocol: 'Yield Farm Alpha',
        amount: '1,500.00',
        apr: '15.2%',
        earnings: '+28.40',
        status: 'Active',
      },
    ],
    teams: [
      {
        id: 1,
        name: 'DeFi Pioneers',
        members: 12,
        totalValue: '25,000',
        yourShare: '8.5%',
      },
      {
        id: 2,
        name: 'Yield Hunters',
        members: 8,
        totalValue: '18,500',
        yourShare: '12.2%',
      },
    ],
    recentActivity: [
      {
        type: 'investment',
        description: 'Invested $500 in SomniaSwap LP',
        time: '2 hours ago',
        amount: '+$500',
      },
      {
        type: 'earnings',
        description: 'Earned from SomniaLend Supply',
        time: '1 day ago',
        amount: '+$12.50',
      },
      {
        type: 'team',
        description: 'Joined DeFi Pioneers team',
        time: '3 days ago',
        amount: '',
      },
    ],
  };

  useEffect(() => {
    if (isConnected && contracts.microSomCore) {
      loadUserData();
    }
  }, [isConnected, contracts]);

  const loadUserData = async () => {
    try {
      setLoading(true);
      // In a real implementation, you would fetch data from contracts
      // For now, we'll use mock data
      setTimeout(() => {
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error loading user data:', error);
      toast.error('Failed to load user data');
      setLoading(false);
    }
  };

  const handleInvest = async () => {
    if (!investAmount || !selectedProtocol) {
      toast.error('Please enter amount and select protocol');
      return;
    }

    try {
      // In a real implementation, you would call the contract
      toast.success(`Investment of $${investAmount} initiated!`);
      setShowInvestModal(false);
      setInvestAmount('');
      setSelectedProtocol('');
      loadUserData();
    } catch (error) {
      console.error('Investment failed:', error);
      toast.error('Investment failed');
    }
  };

  if (!isConnected) {
    return (
      <div className="text-center py-20">
        <div className="max-w-md mx-auto">
          <CurrencyDollarIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Connect Your Wallet</h2>
          <p className="text-gray-600 mb-6">
            Please connect your wallet to view your dashboard and start investing.
          </p>
        </div>
      </div>
    );
  }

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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's your investment overview.</p>
        </div>
        <button
          onClick={() => setShowInvestModal(true)}
          className="btn-primary mt-4 sm:mt-0 inline-flex items-center"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          New Investment
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Available Balance</p>
              <p className="text-2xl font-bold text-gray-900">${mockData.balance}</p>
            </div>
            <CurrencyDollarIcon className="h-8 w-8 text-primary-600" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Invested</p>
              <p className="text-2xl font-bold text-gray-900">${mockData.totalInvested}</p>
            </div>
            <TrendingUpIcon className="h-8 w-8 text-secondary-600" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Earnings</p>
              <p className="text-2xl font-bold text-green-600">{mockData.totalEarnings}</p>
            </div>
            <ArrowUpIcon className="h-8 w-8 text-green-600" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Portfolio Value</p>
              <p className="text-2xl font-bold text-gray-900">${mockData.portfolioValue}</p>
            </div>
            <ChartBarIcon className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Active Investments */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Active Investments</h2>
              <Link to="/protocols" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                View All Protocols
              </Link>
            </div>
            
            <div className="space-y-4">
              {mockData.investments.map((investment) => (
                <div key={investment.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{investment.protocol}</h3>
                      <p className="text-sm text-gray-600">Invested: ${investment.amount}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-green-600">{investment.apr}</span>
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                          {investment.status}
                        </span>
                      </div>
                      <p className="text-sm text-green-600 font-medium mt-1">{investment.earnings}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Teams */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">My Teams</h3>
              <Link to="/teams" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                View All
              </Link>
            </div>
            
            <div className="space-y-3">
              {mockData.teams.map((team) => (
                <div key={team.id} className="border border-gray-200 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{team.name}</h4>
                    <UserGroupIcon className="h-4 w-4 text-gray-400" />
                  </div>
                  <div className="text-xs text-gray-600 space-y-1">
                    <div className="flex justify-between">
                      <span>Members:</span>
                      <span>{team.members}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Value:</span>
                      <span>${team.totalValue}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Your Share:</span>
                      <span className="text-green-600">{team.yourShare}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            
            <div className="space-y-3">
              {mockData.recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    {activity.type === 'investment' && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    )}
                    {activity.type === 'earnings' && (
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    )}
                    {activity.type === 'team' && (
                      <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">{activity.description}</p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                  {activity.amount && (
                    <div className="text-sm font-medium text-green-600">
                      {activity.amount}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Investment Modal */}
      {showInvestModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">New Investment</h3>
            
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
                  placeholder="Enter amount"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Protocol
                </label>
                <select
                  value={selectedProtocol}
                  onChange={(e) => setSelectedProtocol(e.target.value)}
                  className="input-field"
                >
                  <option value="">Choose a protocol</option>
                  <option value="somniaswap">SomniaSwap LP (12.5% APR)</option>
                  <option value="somnialend">SomniaLend Supply (8.3% APR)</option>
                  <option value="yieldfarm">Yield Farm Alpha (15.2% APR)</option>
                </select>
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowInvestModal(false)}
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

export default Dashboard;