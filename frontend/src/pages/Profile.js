import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../contexts/Web3Context';
import toast from 'react-hot-toast';
import {
  UserCircleIcon,
  CogIcon,
  ChartBarIcon,
  ClockIcon,
  CurrencyDollarIcon,
  DocumentDuplicateIcon,
  PencilIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowTopRightOnSquareIcon,
} from '@heroicons/react/24/outline';

const Profile = () => {
  const { account, isConnected, disconnect } = useWeb3();
  const [activeTab, setActiveTab] = useState('overview');
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    username: 'Anonymous User',
    email: '',
    bio: '',
    avatar: '',
    notifications: {
      email: true,
      push: true,
      investment: true,
      team: true,
    },
    privacy: {
      showBalance: true,
      showInvestments: true,
      showTeams: false,
    },
  });

  // Mock investment history
  const investmentHistory = [
    {
      id: 1,
      protocol: 'SomniaSwap LP',
      amount: 1000,
      date: '2024-01-15',
      status: 'Active',
      currentValue: 1125,
      apr: 12.5,
      duration: '30 days',
    },
    {
      id: 2,
      protocol: 'SomniaLend Supply',
      amount: 500,
      date: '2024-01-10',
      status: 'Completed',
      currentValue: 520,
      apr: 8.3,
      duration: '7 days',
    },
    {
      id: 3,
      protocol: 'Yield Farm Alpha',
      amount: 2000,
      date: '2024-01-05',
      status: 'Active',
      currentValue: 2180,
      apr: 24.7,
      duration: '90 days',
    },
  ];

  // Mock transaction history
  const transactionHistory = [
    {
      id: 1,
      type: 'Investment',
      protocol: 'SomniaSwap LP',
      amount: 1000,
      hash: '0x1234567890abcdef1234567890abcdef12345678',
      date: '2024-01-15 14:30',
      status: 'Confirmed',
    },
    {
      id: 2,
      type: 'Withdrawal',
      protocol: 'SomniaLend Supply',
      amount: 520,
      hash: '0x2345678901bcdef12345678901bcdef123456789',
      date: '2024-01-12 09:15',
      status: 'Confirmed',
    },
    {
      id: 3,
      type: 'Team Join',
      protocol: 'Alpha Traders',
      amount: 0,
      hash: '0x3456789012cdef123456789012cdef1234567890',
      date: '2024-01-08 16:45',
      status: 'Confirmed',
    },
  ];

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const handleProfileUpdate = () => {
    // In a real implementation, you would save to backend/blockchain
    setEditingProfile(false);
    toast.success('Profile updated successfully!');
  };

  const handleNotificationChange = (key) => {
    setProfileData(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key],
      },
    }));
  };

  const handlePrivacyChange = (key) => {
    setProfileData(prev => ({
      ...prev,
      privacy: {
        ...prev.privacy,
        [key]: !prev.privacy[key],
      },
    }));
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'completed': return 'text-blue-600 bg-blue-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'failed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const totalInvested = investmentHistory.reduce((sum, inv) => sum + inv.amount, 0);
  const totalValue = investmentHistory.reduce((sum, inv) => sum + inv.currentValue, 0);
  const totalGains = totalValue - totalInvested;
  const totalGainsPercent = totalInvested > 0 ? ((totalGains / totalInvested) * 100).toFixed(2) : 0;

  if (!isConnected) {
    return (
      <div className="text-center py-20">
        <UserCircleIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Connect Your Wallet</h2>
        <p className="text-gray-600 mb-6">Please connect your wallet to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
          <p className="text-gray-600 mt-1">Manage your account and investment preferences.</p>
        </div>
        <button
          onClick={() => setEditingProfile(!editingProfile)}
          className="btn-secondary flex items-center gap-2"
        >
          <PencilIcon className="h-4 w-4" />
          {editingProfile ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      {/* Profile Card */}
      <div className="card">
        <div className="flex items-start gap-6">
          <div className="flex-shrink-0">
            {profileData.avatar ? (
              <img
                src={profileData.avatar}
                alt="Profile"
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : (
              <UserCircleIcon className="h-20 w-20 text-gray-400" />
            )}
          </div>
          <div className="flex-1">
            {editingProfile ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                  <input
                    type="text"
                    value={profileData.username}
                    onChange={(e) => setProfileData(prev => ({ ...prev, username: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                  <textarea
                    value={profileData.bio}
                    onChange={(e) => setProfileData(prev => ({ ...prev, bio: e.target.value }))}
                    className="input-field"
                    rows={3}
                    placeholder="Tell us about yourself..."
                  />
                </div>
                <button onClick={handleProfileUpdate} className="btn-primary">
                  Save Changes
                </button>
              </div>
            ) : (
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{profileData.username}</h2>
                {profileData.email && (
                  <p className="text-gray-600 mt-1">{profileData.email}</p>
                )}
                {profileData.bio && (
                  <p className="text-gray-700 mt-2">{profileData.bio}</p>
                )}
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Wallet:</span>
                    <span className="font-mono text-sm">{formatAddress(account)}</span>
                    <button
                      onClick={() => copyToClipboard(account)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <DocumentDuplicateIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card text-center">
          <CurrencyDollarIcon className="h-8 w-8 text-green-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">${totalInvested.toLocaleString()}</div>
          <div className="text-sm text-gray-600">Total Invested</div>
        </div>
        <div className="card text-center">
          <ChartBarIcon className="h-8 w-8 text-blue-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">${totalValue.toLocaleString()}</div>
          <div className="text-sm text-gray-600">Current Value</div>
        </div>
        <div className="card text-center">
          <ArrowTopRightOnSquareIcon className="h-8 w-8 text-purple-600 mx-auto mb-2" />
          <div className={`text-2xl font-bold ${totalGains >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {totalGains >= 0 ? '+' : ''}${totalGains.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Total Gains</div>
        </div>
        <div className="card text-center">
          <ClockIcon className="h-8 w-8 text-orange-600 mx-auto mb-2" />
          <div className={`text-2xl font-bold ${totalGains >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {totalGainsPercent >= 0 ? '+' : ''}{totalGainsPercent}%
          </div>
          <div className="text-sm text-gray-600">Return Rate</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Overview', icon: ChartBarIcon },
            { id: 'investments', name: 'Investments', icon: CurrencyDollarIcon },
            { id: 'transactions', name: 'Transactions', icon: ClockIcon },
            { id: 'settings', name: 'Settings', icon: CogIcon },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  {transactionHistory.slice(0, 3).map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between py-2">
                      <div>
                        <div className="font-medium text-gray-900">{tx.type}</div>
                        <div className="text-sm text-gray-600">{tx.protocol}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">${tx.amount.toLocaleString()}</div>
                        <div className="text-sm text-gray-600">{tx.date.split(' ')[0]}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Investments</h3>
                <div className="space-y-3">
                  {investmentHistory.filter(inv => inv.status === 'Active').map((inv) => (
                    <div key={inv.id} className="flex items-center justify-between py-2">
                      <div>
                        <div className="font-medium text-gray-900">{inv.protocol}</div>
                        <div className="text-sm text-gray-600">{inv.apr}% APR</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">${inv.currentValue.toLocaleString()}</div>
                        <div className="text-sm text-green-600">
                          +${(inv.currentValue - inv.amount).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'investments' && (
          <div className="space-y-4">
            {investmentHistory.map((investment) => (
              <div key={investment.id} className="card">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{investment.protocol}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(investment.status)}`}>
                        {investment.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Invested:</span>
                        <div className="font-medium">${investment.amount.toLocaleString()}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Current Value:</span>
                        <div className="font-medium">${investment.currentValue.toLocaleString()}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">APR:</span>
                        <div className="font-medium">{investment.apr}%</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Duration:</span>
                        <div className="font-medium">{investment.duration}</div>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-bold ${
                      investment.currentValue > investment.amount ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {investment.currentValue > investment.amount ? '+' : ''}
                      ${(investment.currentValue - investment.amount).toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">{investment.date}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'transactions' && (
          <div className="space-y-4">
            {transactionHistory.map((tx) => (
              <div key={tx.id} className="card">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{tx.type}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(tx.status)}`}>
                        {tx.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Protocol:</span>
                        <div className="font-medium">{tx.protocol}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Transaction Hash:</span>
                        <div className="font-mono text-xs flex items-center gap-2">
                          {formatAddress(tx.hash)}
                          <button
                            onClick={() => copyToClipboard(tx.hash)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <DocumentDuplicateIcon className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">Date:</span>
                        <div className="font-medium">{tx.date}</div>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-900">
                      {tx.amount > 0 ? `$${tx.amount.toLocaleString()}` : '-'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            {/* Notifications */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Notifications</h3>
              <div className="space-y-4">
                {Object.entries(profileData.notifications).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900 capitalize">
                        {key === 'email' ? 'Email Notifications' :
                         key === 'push' ? 'Push Notifications' :
                         key === 'investment' ? 'Investment Updates' :
                         'Team Notifications'}
                      </div>
                      <div className="text-sm text-gray-600">
                        {key === 'email' ? 'Receive updates via email' :
                         key === 'push' ? 'Browser push notifications' :
                         key === 'investment' ? 'Investment performance alerts' :
                         'Team activity notifications'}
                      </div>
                    </div>
                    <button
                      onClick={() => handleNotificationChange(key)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        value ? 'bg-primary-600' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          value ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Privacy */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Privacy</h3>
              <div className="space-y-4">
                {Object.entries(profileData.privacy).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900 capitalize">
                        {key === 'showBalance' ? 'Show Balance' :
                         key === 'showInvestments' ? 'Show Investments' :
                         'Show Teams'}
                      </div>
                      <div className="text-sm text-gray-600">
                        {key === 'showBalance' ? 'Display your balance publicly' :
                         key === 'showInvestments' ? 'Show your investment history' :
                         'Display your team memberships'}
                      </div>
                    </div>
                    <button
                      onClick={() => handlePrivacyChange(key)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        value ? 'bg-primary-600' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          value ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Account Actions */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Account</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <div className="font-medium text-gray-900">Wallet Address</div>
                    <div className="text-sm text-gray-600 font-mono">{account}</div>
                  </div>
                  <button
                    onClick={() => copyToClipboard(account)}
                    className="btn-secondary"
                  >
                    Copy
                  </button>
                </div>
                
                <div className="flex items-center justify-between py-2">
                  <div>
                    <div className="font-medium text-gray-900">Export Private Key</div>
                    <div className="text-sm text-gray-600">Download your private key (use with caution)</div>
                  </div>
                  <button
                    onClick={() => setShowPrivateKey(!showPrivateKey)}
                    className="btn-secondary flex items-center gap-2"
                  >
                    {showPrivateKey ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                    {showPrivateKey ? 'Hide' : 'Show'}
                  </button>
                </div>
                
                {showPrivateKey && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-yellow-800 font-medium">⚠️ Warning</span>
                    </div>
                    <p className="text-sm text-yellow-700 mb-3">
                      Never share your private key with anyone. Anyone with access to your private key can control your wallet.
                    </p>
                    <div className="font-mono text-xs bg-white p-2 rounded border break-all">
                      0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
                    </div>
                  </div>
                )}
                
                <div className="border-t pt-4">
                  <button
                    onClick={disconnect}
                    className="w-full btn-secondary text-red-600 hover:bg-red-50"
                  >
                    Disconnect Wallet
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;