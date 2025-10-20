import { useState } from 'react';
import { motion } from 'framer-motion';
import { useParams } from 'react-router-dom';
import { MapPin, Award, TrendingUp, Grid, List } from 'lucide-react';

const ArtistProfile = () => {
  const { address } = useParams();
  const [viewMode, setViewMode] = useState('grid');

  const artist = {
    name: 'Maria Santos',
    address: 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM',
    avatar: 'https://via.placeholder.com/200/f0701f/ffffff?text=MS',
    banner: 'https://via.placeholder.com/1200x300/0a0a0a/ffffff?text=Banner',
    tribe: 'Yanomami',
    region: 'Amazon Rainforest',
    bio: 'Indigenous artist preserving Yanomami cultural heritage through digital art. Each piece tells a story of our ancestors and the sacred Amazon forest.',
    verified: true,
    stats: {
      artworks: 24,
      totalSales: '125.5 STX',
      followers: 1247,
      totalViews: 45230,
    },
    artworks: [
      {
        id: 1,
        title: 'Amazonian Spirits',
        price: '2.5 STX',
        image: 'https://via.placeholder.com/400x400/f0701f/ffffff?text=Art+1',
      },
      {
        id: 2,
        title: 'Forest Guardians',
        price: '3.0 STX',
        image: 'https://via.placeholder.com/400x400/d946ef/ffffff?text=Art+2',
      },
      {
        id: 3,
        title: 'River of Life',
        price: '2.8 STX',
        image: 'https://via.placeholder.com/400x400/22c55e/ffffff?text=Art+3',
      },
    ],
  };

  return (
    <div className="min-h-screen pt-20">
      {/* Banner */}
      <div className="relative h-64 md:h-80 overflow-hidden">
        <img
          src={artist.banner}
          alt="Banner"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-24 relative z-10 pb-20">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mb-8"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <img
              src={artist.avatar}
              alt={artist.name}
              className="w-32 h-32 rounded-2xl border-4 border-black"
            />

            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <h1 className="text-3xl md:text-4xl font-display font-bold gradient-text">
                  {artist.name}
                </h1>
                {artist.verified && (
                  <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center">
                    <span className="text-white text-sm">✓</span>
                  </div>
                )}
              </div>

              <p className="text-white/60 font-mono text-sm mb-4">
                {artist.address}
              </p>

              <div className="flex flex-wrap gap-2 mb-4">
                <span className="px-4 py-2 rounded-full glass-effect border border-white/10 text-sm flex items-center space-x-2">
                  <MapPin size={14} />
                  <span>{artist.tribe}</span>
                </span>
                <span className="px-4 py-2 rounded-full glass-effect border border-white/10 text-sm">
                  {artist.region}
                </span>
              </div>

              <p className="text-white/70 leading-relaxed max-w-2xl">
                {artist.bio}
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-primary"
            >
              Follow
            </motion.button>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Artworks', value: artist.stats.artworks, icon: Award },
            { label: 'Total Sales', value: artist.stats.totalSales, icon: TrendingUp },
            { label: 'Followers', value: artist.stats.followers, icon: MapPin },
            { label: 'Total Views', value: artist.stats.totalViews.toLocaleString(), icon: Grid },
          ].map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card text-center"
              >
                <Icon size={24} className="mx-auto mb-2 text-primary-400" />
                <div className="text-2xl font-bold gradient-text mb-1">{stat.value}</div>
                <div className="text-white/60 text-sm">{stat.label}</div>
              </motion.div>
            );
          })}
        </div>

        {/* Artworks Section */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Artworks</h2>
          
          <div className="flex items-center space-x-2 glass-effect rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded transition-colors ${
                viewMode === 'grid' ? 'bg-primary-500 text-white' : 'text-white/60'
              }`}
            >
              <Grid size={20} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded transition-colors ${
                viewMode === 'list' ? 'bg-primary-500 text-white' : 'text-white/60'
              }`}
            >
              <List size={20} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {artist.artworks.map((artwork, index) => (
            <motion.div
              key={artwork.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -8 }}
              className="card group cursor-pointer"
            >
              <div className="relative aspect-square mb-4 rounded-xl overflow-hidden">
                <img
                  src={artwork.image}
                  alt={artwork.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>

              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary-400 transition-colors">
                {artwork.title}
              </h3>

              <div className="flex items-center justify-between">
                <span className="text-primary-400 font-bold">{artwork.price}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ArtistProfile;
