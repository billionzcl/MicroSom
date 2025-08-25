import React from 'react';
import { Link } from 'react-router-dom';
import { useWeb3 } from '../contexts/Web3Context';
import {
  CurrencyDollarIcon,
  UserGroupIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';

const Home = () => {
  const { isConnected, connectWallet } = useWeb3();

  const features = [
    {
      icon: CurrencyDollarIcon,
      title: 'Micro-Investments',
      description: 'Start investing with small amounts and grow your portfolio gradually through DeFi protocols.',
    },
    {
      icon: UserGroupIcon,
      title: 'Team Collaboration',
      description: 'Join investment teams, pool resources, and share knowledge with like-minded investors.',
    },
    {
      icon: ChartBarIcon,
      title: 'Protocol Integration',
      description: 'Access multiple DeFi protocols with optimized yield strategies and real-time APR tracking.',
    },
    {
      icon: ShieldCheckIcon,
      title: 'Secure & Transparent',
      description: 'Built on Somnia blockchain with smart contract security and full transparency.',
    },
  ];

  const stats = [
    { label: 'Total Value Locked', value: '$2.4M', change: '+12.5%' },
    { label: 'Active Users', value: '1,247', change: '+8.3%' },
    { label: 'Investment Teams', value: '89', change: '+15.2%' },
    { label: 'Average APR', value: '12.8%', change: '+2.1%' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-secondary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Decentralized
              <span className="bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                {' '}Micro-Investment{' '}
              </span>
              Platform
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Start your DeFi journey with small investments, join collaborative teams, 
              and access optimized yield farming strategies on the Somnia blockchain.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {isConnected ? (
                <Link
                  to="/dashboard"
                  className="btn-primary text-lg px-8 py-3 inline-flex items-center"
                >
                  Go to Dashboard
                  <ArrowRightIcon className="ml-2 h-5 w-5" />
                </Link>
              ) : (
                <button
                  onClick={connectWallet}
                  className="btn-primary text-lg px-8 py-3 inline-flex items-center"
                >
                  Connect Wallet to Start
                  <ArrowRightIcon className="ml-2 h-5 w-5" />
                </button>
              )}
              <Link
                to="/protocols"
                className="btn-secondary text-lg px-8 py-3 inline-flex items-center"
              >
                Explore Protocols
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                <div className="text-sm text-gray-600 mb-1">{stat.label}</div>
                <div className="text-sm text-green-600 font-medium">{stat.change}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose MicroSom?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Experience the future of decentralized finance with our innovative micro-investment platform.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <div key={index} className="card text-center hover:shadow-lg transition-shadow duration-300">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <IconComponent className="h-6 w-6 text-primary-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Get started with micro-investments in just a few simple steps.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-white text-2xl font-bold">1</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Connect Your Wallet</h3>
              <p className="text-gray-600">
                Connect your MetaMask wallet to the Somnia Testnet and start your DeFi journey.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-white text-2xl font-bold">2</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Choose Your Strategy</h3>
              <p className="text-gray-600">
                Select from various DeFi protocols or join investment teams for collaborative strategies.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-white text-2xl font-bold">3</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Start Investing</h3>
              <p className="text-gray-600">
                Make your first micro-investment and watch your portfolio grow with optimized yields.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 gradient-bg">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Start Your DeFi Journey?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Join thousands of users who are already earning with MicroSom's innovative micro-investment platform.
          </p>
          {isConnected ? (
            <Link
              to="/dashboard"
              className="bg-white text-primary-600 hover:bg-gray-100 font-semibold py-3 px-8 rounded-lg transition-colors duration-200 inline-flex items-center"
            >
              Go to Dashboard
              <ArrowRightIcon className="ml-2 h-5 w-5" />
            </Link>
          ) : (
            <button
              onClick={connectWallet}
              className="bg-white text-primary-600 hover:bg-gray-100 font-semibold py-3 px-8 rounded-lg transition-colors duration-200 inline-flex items-center"
            >
              Connect Wallet Now
              <ArrowRightIcon className="ml-2 h-5 w-5" />
            </button>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;