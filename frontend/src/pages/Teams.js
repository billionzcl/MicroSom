import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../contexts/Web3Context';
import toast from 'react-hot-toast';
import {
  UserGroupIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  UsersIcon,
  CurrencyDollarIcon,
  TrendingUpIcon,
  StarIcon,
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';

const Teams = () => {
  const { isConnected, account, contracts } = useWeb3();
  const [teams, setTeams] = useState([]);
  const [myTeams, setMyTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Mock data for demonstration
  const mockTeams = [
    {
      id: 1,
      name: 'DeFi Pioneers',
      description: 'Exploring cutting-edge DeFi protocols with conservative risk management.',
      admin: '0x1234...5678',
      memberCount: 12,
      totalValue: '25,000',
      avgAPR: '14.2%',
      category: 'Conservative',
      isJoined: true,
      rating: 4.8,
      tags: ['DeFi', 'Low Risk', 'Stable'],
    },
    {
      id: 2,
      name: 'Yield Hunters',
      description: 'Aggressive yield farming strategies for maximum returns.',
      admin: '0x8765...4321',
      memberCount: 8,
      totalValue: '18,500',
      avgAPR: '22.5%',
      category: 'Aggressive',
      isJoined: true,
      rating: 4.6,
      tags: ['Yield Farming', 'High Risk', 'High Reward'],
    },
    {
      id: 3,
      name: 'Stable Coin Masters',
      description: 'Focus on stable coin strategies and lending protocols.',
      admin: '0x9876...1234',
      memberCount: 15,
      totalValue: '32,000',
      avgAPR: '8.7%',
      category: 'Stable',
      isJoined: false,
      rating: 4.9,
      tags: ['Stable Coins', 'Lending', 'Safe'],
    },
    {
      id: 4,
      name: 'LP Token Specialists',
      description: 'Liquidity provision and LP token optimization strategies.',
      admin: '0x5432...8765',
      memberCount: 6,
      totalValue: '12,800',
      avgAPR: '16.3%',
      category: 'Moderate',
      isJoined: false,
      rating: 4.4,
      tags: ['LP Tokens', 'Liquidity', 'AMM'],
    },
    {
      id: 5,
      name: 'Cross-Chain Explorers',
      description: 'Multi-chain investment strategies across different blockchains.',
      admin: '0x2468...1357',
      memberCount: 10,
      totalValue: '21,500',
      avgAPR: '18.9%',
      category: 'Moderate',
      isJoined: false,
      rating: 4.7,
      tags: ['Cross-Chain', 'Multi-Chain', 'Innovation'],
    },
  ];

  useEffect(() => {
    if (isConnected) {
      loadTeams();
    }
  }, [isConnected]);

  const loadTeams = async () => {
    try {
      setLoading(true);
      // In a real implementation, you would fetch from contracts
      setTimeout(() => {
        setTeams(mockTeams);
        setMyTeams(mockTeams.filter(team => team.isJoined));
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error loading teams:', error);
      toast.error('Failed to load teams');
      setLoading(false);
    }
  };

  const handleCreateTeam = async () => {
    if (!newTeamName.trim()) {
      toast.error('Please enter a team name');
      return;
    }

    try {
      // In a real implementation, you would call the contract
      toast.success(`Team "${newTeamName}" created successfully!`);
      setShowCreateModal(false);
      setNewTeamName('');
      loadTeams();
    } catch (error) {
      console.error('Team creation failed:', error);
      toast.error('Failed to create team');
    }
  };

  const handleJoinTeam = async (teamId) => {
    try {
      // In a real implementation, you would call the contract
      toast.success('Successfully joined the team!');
      loadTeams();
    } catch (error) {
      console.error('Failed to join team:', error);
      toast.error('Failed to join team');
    }
  };

  const filteredTeams = teams.filter(team => {
    const matchesSearch = team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         team.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || team.category.toLowerCase() === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', 'conservative', 'moderate', 'aggressive', 'stable'];

  if (!isConnected) {
    return (
      <div className="text-center py-20">
        <div className="max-w-md mx-auto">
          <UserGroupIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Connect Your Wallet</h2>
          <p className="text-gray-600 mb-6">
            Please connect your wallet to view and join investment teams.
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
          <h1 className="text-3xl font-bold text-gray-900">Investment Teams</h1>
          <p className="text-gray-600 mt-1">Join collaborative investment teams or create your own.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary mt-4 sm:mt-0 inline-flex items-center"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Create Team
        </button>
      </div>

      {/* My Teams */}
      {myTeams.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">My Teams</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myTeams.map((team) => (
              <div key={team.id} className="border border-primary-200 bg-primary-50 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-gray-900">{team.name}</h3>
                  <div className="flex items-center">
                    <StarIconSolid className="h-4 w-4 text-yellow-400" />
                    <span className="text-sm text-gray-600 ml-1">{team.rating}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{team.description}</p>
                <div className="space-y-2 text-xs text-gray-600">
                  <div className="flex justify-between">
                    <span>Members:</span>
                    <span>{team.memberCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Value:</span>
                    <span>${team.totalValue}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg APR:</span>
                    <span className="text-green-600 font-medium">{team.avgAPR}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search teams..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 input-field"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="input-field sm:w-48"
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* Teams Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTeams.map((team) => (
          <div key={team.id} className="card hover:shadow-lg transition-shadow duration-300">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">{team.name}</h3>
                <div className="flex items-center mb-2">
                  <StarIcon className="h-4 w-4 text-yellow-400 fill-current" />
                  <span className="text-sm text-gray-600 ml-1">{team.rating}</span>
                  <span className="text-xs text-gray-500 ml-2">({team.memberCount} members)</span>
                </div>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full ${
                team.category === 'Conservative' ? 'bg-green-100 text-green-800' :
                team.category === 'Moderate' ? 'bg-blue-100 text-blue-800' :
                team.category === 'Aggressive' ? 'bg-red-100 text-red-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {team.category}
              </span>
            </div>
            
            <p className="text-sm text-gray-600 mb-4 line-clamp-3">{team.description}</p>
            
            <div className="flex flex-wrap gap-1 mb-4">
              {team.tags.map((tag, index) => (
                <span key={index} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                  {tag}
                </span>
              ))}
            </div>
            
            <div className="grid grid-cols-3 gap-4 mb-4 text-center">
              <div>
                <UsersIcon className="h-5 w-5 text-gray-400 mx-auto mb-1" />
                <div className="text-sm font-medium text-gray-900">{team.memberCount}</div>
                <div className="text-xs text-gray-500">Members</div>
              </div>
              <div>
                <CurrencyDollarIcon className="h-5 w-5 text-gray-400 mx-auto mb-1" />
                <div className="text-sm font-medium text-gray-900">${team.totalValue}</div>
                <div className="text-xs text-gray-500">Total Value</div>
              </div>
              <div>
                <TrendingUpIcon className="h-5 w-5 text-gray-400 mx-auto mb-1" />
                <div className="text-sm font-medium text-green-600">{team.avgAPR}</div>
                <div className="text-xs text-gray-500">Avg APR</div>
              </div>
            </div>
            
            <div className="text-xs text-gray-500 mb-4">
              Admin: {team.admin}
            </div>
            
            {team.isJoined ? (
              <button className="w-full btn-secondary" disabled>
                Already Joined
              </button>
            ) : (
              <button
                onClick={() => handleJoinTeam(team.id)}
                className="w-full btn-primary"
              >
                Join Team
              </button>
            )}
          </div>
        ))}
      </div>

      {filteredTeams.length === 0 && (
        <div className="text-center py-12">
          <UserGroupIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No teams found</h3>
          <p className="text-gray-600">Try adjusting your search or create a new team.</p>
        </div>
      )}

      {/* Create Team Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Team</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Team Name
                </label>
                <input
                  type="text"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  className="input-field"
                  placeholder="Enter team name"
                  maxLength={50}
                />
              </div>
              
              <div className="text-sm text-gray-600">
                <p>• You will be the team admin</p>
                <p>• Team members can join and contribute to investments</p>
                <p>• You can manage team settings and members</p>
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateTeam}
                className="flex-1 btn-primary"
              >
                Create Team
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Teams;