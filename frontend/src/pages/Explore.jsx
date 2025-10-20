import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Grid, List, TrendingUp, Clock, Heart } from 'lucide-react';

const Explore = () => {
  const [viewMode, setViewMode] = useState('grid');
  const [filterBy, setFilterBy] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data - replace with API calls
  const artworks = [
    {
      id: 1,
      title: 'Amazonian Spirits',
      artist: 'Maria Santos',
      tribe: 'Yanomami',
      region: 'Amazon',
      price: '2.5 STX',
      image: 'https://via.placeholder.com/400x400/f0701f/ffffff?text=Artwork+1',
      likes: 245,
      views: 1200,
    },
    {
      id: 2,
      title: 'Andean Sunrise',
      artist: 'Carlos Quispe',
      tribe: 'Quechua',
      region: 'Andes',
      price: '3.2 STX',
      image: 'https://via.placeholder.com/400x400/d946ef/ffffff?text=Artwork+2',
      likes: 189,
      views: 950,
    },
    {
      id: 3,
      title: 'Patagonian Dreams',
      artist: 'Ana Fernandez',
      tribe: 'Mapuche',
      region: 'Patagonia',
      price: '1.8 STX',
      image: 'https://via.placeholder.com/400x400/22c55e/ffffff?text=Artwork+3',
      likes: 312,
      views: 1500,
    },
    {
      id: 4,
      title: 'Jungle Wisdom',
      artist: 'Pedro Silva',
      tribe: 'Guarani',
      region: 'Atlantic Forest',
      price: '2.0 STX',
      image: 'https://via.placeholder.com/400x400/3b82f6/ffffff?text=Artwork+4',
      likes: 156,
      views: 780,
    },
    {
      id: 5,
      title: 'Sacred Geometry',
      artist: 'Isabella Torres',
      tribe: 'Aymara',
      region: 'Altiplano',
      price: '4.5 STX',
      image: 'https://via.placeholder.com/400x400/f59e0b/ffffff?text=Artwork+5',
      likes: 421,
      views: 2100,
    },
    {
      id: 6,
      title: 'River Spirits',
      artist: 'Juan Ramirez',
      tribe: 'Shipibo',
      region: 'Amazon',
      price: '2.8 STX',
      image: 'https://via.placeholder.com/400x400/8b5cf6/ffffff?text=Artwork+6',
      likes: 267,
      views: 1350,
    },
  ];

  const filters = [
    { value: 'all', label: 'All Artworks' },
    { value: 'trending', label: 'Trending', icon: TrendingUp },
    { value: 'recent', label: 'Recent', icon: Clock },
    { value: 'popular', label: 'Popular', icon: Heart },
  ];

  return (
    <div className="min-h-screen pt-32 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="section-title text-center mb-4">Explore Indigenous Art</h1>
          <p className="section-subtitle text-center">
            Discover unique cultural artifacts from Latin American indigenous communities
          </p>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 space-y-4"
        >
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
            <input
              type="text"
              placeholder="Search by title, artist, tribe, or region..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-12 pr-4"
            />
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => {
                const Icon = filter.icon;
                return (
                  <motion.button
                    key={filter.value}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setFilterBy(filter.value)}
                    className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-all duration-300 ${
                      filterBy === filter.value
                        ? 'bg-primary-500 text-white'
                        : 'glass-effect text-white/70 hover:text-white'
                    }`}
                  >
                    {Icon && <Icon size={16} />}
                    <span>{filter.label}</span>
                  </motion.button>
                );
              })}
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center space-x-2 glass-effect rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded transition-colors ${
                  viewMode === 'grid' ? 'bg-primary-500 text-white' : 'text-white/60 hover:text-white'
                }`}
              >
                <Grid size={20} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded transition-colors ${
                  viewMode === 'list' ? 'bg-primary-500 text-white' : 'text-white/60 hover:text-white'
                }`}
              >
                <List size={20} />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Artworks Grid */}
        <div className={`grid gap-6 ${
          viewMode === 'grid' 
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' 
            : 'grid-cols-1'
        }`}>
          {artworks.map((artwork, index) => (
            <motion.div
              key={artwork.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -8 }}
              className="card group cursor-pointer overflow-hidden"
            >
              {/* Image */}
              <div className="relative aspect-square mb-4 rounded-xl overflow-hidden">
                <img
                  src={artwork.image}
                  alt={artwork.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Overlay Info */}
                <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <div className="flex items-center justify-between text-white text-sm">
                    <div className="flex items-center space-x-4">
                      <span className="flex items-center space-x-1">
                        <Heart size={16} />
                        <span>{artwork.likes}</span>
                      </span>
                      <span>{artwork.views} views</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Info */}
              <div>
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary-400 transition-colors">
                  {artwork.title}
                </h3>
                
                <div className="flex items-center justify-between mb-3">
                  <p className="text-white/60 text-sm">by {artwork.artist}</p>
                  <span className="text-primary-400 font-semibold">{artwork.price}</span>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="px-3 py-1 rounded-full bg-white/5 text-xs text-white/70 border border-white/10">
                    {artwork.tribe}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/5 text-xs text-white/70 border border-white/10">
                    {artwork.region}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Load More */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-center"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn-secondary px-8 py-3"
          >
            Load More Artworks
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default Explore;
