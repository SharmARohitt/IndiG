import { useState } from 'react';
import { motion } from 'framer-motion';
import { Vote, TrendingUp, Users, Coins, Plus, CheckCircle, XCircle, Clock } from 'lucide-react';

const DAO = () => {
  const [activeTab, setActiveTab] = useState('proposals');

  const proposals = [
    {
      id: 1,
      title: 'Fund Amazonian Art Festival 2024',
      description: 'Support indigenous artists from the Amazon region with a cultural festival featuring workshops, exhibitions, and community gatherings.',
      proposer: 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM',
      fundingAmount: '5000 STX',
      category: 'Cultural Initiative',
      tribe: 'Yanomami',
      status: 'active',
      yesVotes: 12500,
      noVotes: 3200,
      totalVotes: 15700,
      quorum: 20000,
      endDate: '2024-11-15',
      daysLeft: 12,
    },
    {
      id: 2,
      title: 'Digitization of Quechua Textile Patterns',
      description: 'Create a comprehensive digital archive of traditional Quechua textile patterns to preserve cultural knowledge for future generations.',
      proposer: 'ST2PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM',
      fundingAmount: '3500 STX',
      category: 'Preservation',
      tribe: 'Quechua',
      status: 'active',
      yesVotes: 18200,
      noVotes: 5100,
      totalVotes: 23300,
      quorum: 20000,
      endDate: '2024-11-10',
      daysLeft: 7,
    },
    {
      id: 3,
      title: 'Mapuche Language Education Program',
      description: 'Develop educational materials and online courses to teach Mapudungun language to younger generations.',
      proposer: 'ST3PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM',
      fundingAmount: '4200 STX',
      category: 'Education',
      tribe: 'Mapuche',
      status: 'passed',
      yesVotes: 25800,
      noVotes: 4200,
      totalVotes: 30000,
      quorum: 20000,
      endDate: '2024-10-28',
      daysLeft: 0,
    },
  ];

  const treasuryStats = [
    { label: 'Treasury Balance', value: '45,230 STX', icon: Coins, change: '+12.5%' },
    { label: 'Active Proposals', value: '8', icon: Vote, change: '+2' },
    { label: 'DAO Members', value: '1,247', icon: Users, change: '+156' },
    { label: 'Funded Projects', value: '23', icon: TrendingUp, change: '+5' },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-blue-400 bg-blue-500/20 border-blue-500/30';
      case 'passed': return 'text-green-400 bg-green-500/20 border-green-500/30';
      case 'rejected': return 'text-red-400 bg-red-500/20 border-red-500/30';
      default: return 'text-white/60 bg-white/10 border-white/20';
    }
  };

  const getVotePercentage = (votes, total) => {
    return total > 0 ? ((votes / total) * 100).toFixed(1) : 0;
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="section-title mb-4">IndiG DAO</h1>
          <p className="section-subtitle">
            Community governance for cultural preservation and artist empowerment
          </p>
        </motion.div>

        {/* Treasury Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {treasuryStats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card group hover:scale-105 transition-transform"
              >
                <div className="flex items-center justify-between mb-4">
                  <Icon size={24} className="text-primary-400" />
                  <span className="text-green-400 text-sm font-medium">{stat.change}</span>
                </div>
                <div className="text-3xl font-bold gradient-text mb-1">{stat.value}</div>
                <div className="text-white/60 text-sm">{stat.label}</div>
              </motion.div>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="flex items-center space-x-2 mb-8 glass-effect rounded-lg p-1 w-fit">
          <button
            onClick={() => setActiveTab('proposals')}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              activeTab === 'proposals'
                ? 'bg-primary-500 text-white'
                : 'text-white/60 hover:text-white'
            }`}
          >
            Proposals
          </button>
          <button
            onClick={() => setActiveTab('create')}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              activeTab === 'create'
                ? 'bg-primary-500 text-white'
                : 'text-white/60 hover:text-white'
            }`}
          >
            Create Proposal
          </button>
        </div>

        {/* Proposals List */}
        {activeTab === 'proposals' && (
          <div className="space-y-6">
            {proposals.map((proposal, index) => (
              <motion.div
                key={proposal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card hover:bg-white/10 transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                  {/* Proposal Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-2xl font-bold text-white mb-2 hover:text-primary-400 transition-colors cursor-pointer">
                          {proposal.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <span className={`px-3 py-1 rounded-full text-xs border ${getStatusColor(proposal.status)}`}>
                            {proposal.status.toUpperCase()}
                          </span>
                          <span className="px-3 py-1 rounded-full bg-white/5 text-xs text-white/70 border border-white/10">
                            {proposal.category}
                          </span>
                          <span className="px-3 py-1 rounded-full bg-white/5 text-xs text-white/70 border border-white/10">
                            {proposal.tribe}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary-400">{proposal.fundingAmount}</div>
                        <div className="text-white/60 text-sm">Requested</div>
                      </div>
                    </div>

                    <p className="text-white/70 mb-4 leading-relaxed">
                      {proposal.description}
                    </p>

                    <div className="text-sm text-white/50 mb-4">
                      Proposed by: <span className="font-mono">{proposal.proposer.slice(0, 10)}...{proposal.proposer.slice(-8)}</span>
                    </div>

                    {/* Voting Progress */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-white/70">Voting Progress</span>
                        <span className="text-white/70">
                          {proposal.totalVotes.toLocaleString()} / {proposal.quorum.toLocaleString()} votes
                        </span>
                      </div>

                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-green-500 to-primary-500"
                          style={{ width: `${(proposal.totalVotes / proposal.quorum) * 100}%` }}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <CheckCircle size={16} className="text-green-400" />
                            <span className="text-sm text-white/70">Yes Votes</span>
                          </div>
                          <div className="text-lg font-bold text-green-400">
                            {getVotePercentage(proposal.yesVotes, proposal.totalVotes)}%
                          </div>
                          <div className="text-xs text-white/50">
                            {proposal.yesVotes.toLocaleString()} votes
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <XCircle size={16} className="text-red-400" />
                            <span className="text-sm text-white/70">No Votes</span>
                          </div>
                          <div className="text-lg font-bold text-red-400">
                            {getVotePercentage(proposal.noVotes, proposal.totalVotes)}%
                          </div>
                          <div className="text-xs text-white/50">
                            {proposal.noVotes.toLocaleString()} votes
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Voting Actions */}
                  {proposal.status === 'active' && (
                    <div className="lg:w-64 flex-shrink-0">
                      <div className="glass-effect rounded-xl p-4 border border-white/10">
                        <div className="flex items-center space-x-2 mb-4">
                          <Clock size={16} className="text-primary-400" />
                          <span className="text-sm text-white/70">
                            {proposal.daysLeft} days left
                          </span>
                        </div>

                        <div className="space-y-2">
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full btn-primary flex items-center justify-center space-x-2"
                          >
                            <CheckCircle size={18} />
                            <span>Vote Yes</span>
                          </motion.button>

                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full btn-secondary flex items-center justify-center space-x-2"
                          >
                            <XCircle size={18} />
                            <span>Vote No</span>
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Create Proposal Form */}
        {activeTab === 'create' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card max-w-3xl mx-auto"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Create New Proposal</h2>
            <p className="text-white/70 mb-8">
              Submit a proposal to the IndiG DAO for community voting. Requires minimum 1,000 INDG tokens.
            </p>

            <form className="space-y-6">
              <div>
                <label className="block text-white/70 mb-2">Proposal Title *</label>
                <input
                  type="text"
                  placeholder="Enter proposal title"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-white/70 mb-2">Description *</label>
                <textarea
                  placeholder="Describe your proposal in detail..."
                  rows={6}
                  className="input-field resize-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white/70 mb-2">Funding Amount (STX) *</label>
                  <input
                    type="number"
                    placeholder="5000"
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-white/70 mb-2">Category *</label>
                  <select className="input-field" required>
                    <option value="">Select category</option>
                    <option value="cultural">Cultural Initiative</option>
                    <option value="education">Education</option>
                    <option value="preservation">Preservation</option>
                    <option value="technology">Technology</option>
                  </select>
                </div>
              </div>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full btn-primary flex items-center justify-center space-x-2"
              >
                <Plus size={20} />
                <span>Submit Proposal</span>
              </motion.button>
            </form>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default DAO;
