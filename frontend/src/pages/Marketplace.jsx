import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Clock, DollarSign, Filter } from 'lucide-react';

const Marketplace = () => {
  const [sortBy, setSortBy] = useState('recent');

  const listings = [
    {
      id: 1,
      title: 'Amazonian Spirits',
      artist: 'Maria Santos',
      tribe: 'Yanomami',
      price: '2.5 STX',
      image: 'https://via.placeholder.com/400x400/f0701f/ffffff?text=Art+1',
      listedDate: '2 hours ago',
      views: 234,
    },
    {
      id: 2,
      title: 'Andean Sunrise',
      artist: 'Carlos Quispe',
      tribe: 'Quechua',
      price: '3.2 STX',
      image: 'https://via.placeholder.com/400x400/d946ef/ffffff?text=Art+2',
      listedDate: '5 hours ago',
      views: 189,
    },
    {
      id: 3,
      title: 'Patagonian Dreams',
      artist: 'Ana Fernandez',
      tribe: 'Mapuche',
      price: '1.8 STX',
      image: 'https://via.placeholder.com/400x400/22c55e/ffffff?text=Art+3',
      listedDate: '1 day ago',
      views: 456,
    },
  ];

  return (
    <div className="min-h-screen pt-32 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="section-title mb-4">Marketplace</h1>
          <p className="section-subtitle">
            Buy and sell indigenous art NFTs with transparent royalties
          </p>
        </motion.div>

        {/* Sort Options */}
        <div className="flex flex-wrap gap-3 mb-8">
          {[
            { value: 'recent', label: 'Recently Listed', icon: Clock },
            { value: 'price-low', label: 'Price: Low to High', icon: DollarSign },
            { value: 'price-high', label: 'Price: High to Low', icon: DollarSign },
            { value: 'trending', label: 'Trending', icon: TrendingUp },
          ].map((option) => {
            const Icon = option.icon;
            return (
              <motion.button
                key={option.value}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSortBy(option.value)}
                className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-all ${
                  sortBy === option.value
                    ? 'bg-primary-500 text-white'
                    : 'glass-effect text-white/70 hover:text-white'
                }`}
              >
                <Icon size={16} />
                <span>{option.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((listing, index) => (
            <motion.div
              key={listing.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -8 }}
              className="card group cursor-pointer"
            >
              <div className="relative aspect-square mb-4 rounded-xl overflow-hidden">
                <img
                  src={listing.image}
                  alt={listing.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>

              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary-400 transition-colors">
                {listing.title}
              </h3>

              <div className="flex items-center justify-between mb-3">
                <p className="text-white/60 text-sm">by {listing.artist}</p>
                <span className="text-primary-400 font-bold text-lg">{listing.price}</span>
              </div>

              <div className="flex items-center justify-between text-sm text-white/50">
                <span>{listing.listedDate}</span>
                <span>{listing.views} views</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Marketplace;
