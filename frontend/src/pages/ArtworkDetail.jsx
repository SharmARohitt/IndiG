import { useState } from 'react';
import { motion } from 'framer-motion';
import { useParams } from 'react-router-dom';
import { 
  Heart, Share2, Eye, MapPin, User, Calendar, 
  TrendingUp, ExternalLink, ShoppingCart, Award 
} from 'lucide-react';

const ArtworkDetail = () => {
  const { id } = useParams();
  const [liked, setLiked] = useState(false);

  // Mock data - replace with API call
  const artwork = {
    id: 1,
    title: 'Amazonian Spirits',
    artist: {
      name: 'Maria Santos',
      address: 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM',
      avatar: 'https://via.placeholder.com/100/f0701f/ffffff?text=MS',
      verified: true,
    },
    tribe: 'Yanomami',
    region: 'Amazon Rainforest',
    price: '2.5 STX',
    image: 'https://via.placeholder.com/800x800/f0701f/ffffff?text=Artwork',
    description: 'This artwork embodies the spiritual connection between the Yanomami people and the Amazon rainforest. Through vibrant colors and traditional patterns, it represents the harmony between nature and indigenous wisdom.',
    culturalStory: 'Deep within the Amazon rainforest, the Yanomami people have maintained their ancestral traditions for thousands of years. This artwork captures the essence of their spiritual beliefs, where every element of nature is interconnected. The flowing patterns represent the rivers that give life, while the vibrant colors symbolize the diverse flora and fauna that surround their communities. Each symbol tells a story passed down through generations, preserving knowledge of medicinal plants, hunting techniques, and spiritual ceremonies.',
    coordinates: {
      latitude: '-2.5000',
      longitude: '-62.0000',
    },
    metadata: {
      tokenId: 42,
      contractAddress: 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM.indig-nft',
      mintDate: '2024-10-15',
      blockchain: 'Stacks',
    },
    engagement: {
      views: 1245,
      likes: 342,
      shares: 89,
    },
    evolution: {
      level: 2,
      levelName: 'Silver',
      nextLevel: 'Gold',
      progress: 65,
    },
    attributes: [
      { trait: 'Tribe', value: 'Yanomami' },
      { trait: 'Region', value: 'Amazon Rainforest' },
      { trait: 'Style', value: 'Traditional' },
      { trait: 'Medium', value: 'Digital' },
      { trait: 'Rarity', value: 'Rare' },
    ],
    royalties: {
      artist: '90%',
      dao: '5%',
      conservation: '5%',
    },
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column - Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Main Image */}
            <div className="relative aspect-square rounded-2xl overflow-hidden group">
              <img
                src={artwork.image}
                alt={artwork.title}
                className="w-full h-full object-cover"
              />
              
              {/* Evolution Badge */}
              <div className="absolute top-4 left-4 glass-effect rounded-full px-4 py-2 flex items-center space-x-2">
                <Award size={16} className="text-primary-400" />
                <span className="text-sm font-semibold">{artwork.evolution.levelName} Level</span>
              </div>

              {/* Engagement Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                <div className="flex items-center justify-between text-white">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center space-x-1">
                      <Eye size={18} />
                      <span>{artwork.engagement.views}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Heart size={18} />
                      <span>{artwork.engagement.likes}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Share2 size={18} />
                      <span>{artwork.engagement.shares}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Evolution Progress */}
            <div className="card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-white">NFT Evolution</h3>
                <span className="text-sm text-white/60">
                  {artwork.evolution.progress}% to {artwork.evolution.nextLevel}
                </span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${artwork.evolution.progress}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="h-full bg-gradient-to-r from-primary-500 to-accent-500"
                />
              </div>
              <p className="text-white/60 text-sm mt-3">
                This NFT evolves based on community engagement. Keep interacting to unlock new visual enhancements!
              </p>
            </div>
          </motion.div>

          {/* Right Column - Details */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Title and Artist */}
            <div>
              <h1 className="text-4xl md:text-5xl font-display font-bold gradient-text mb-4">
                {artwork.title}
              </h1>
              
              <div className="flex items-center space-x-4 mb-6">
                <img
                  src={artwork.artist.avatar}
                  alt={artwork.artist.name}
                  className="w-12 h-12 rounded-full"
                />
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-white font-semibold">{artwork.artist.name}</span>
                    {artwork.artist.verified && (
                      <div className="w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    )}
                  </div>
                  <span className="text-white/60 text-sm font-mono">
                    {artwork.artist.address.slice(0, 8)}...{artwork.artist.address.slice(-6)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="px-4 py-2 rounded-full glass-effect border border-white/10 text-sm">
                  {artwork.tribe}
                </span>
                <span className="px-4 py-2 rounded-full glass-effect border border-white/10 text-sm">
                  {artwork.region}
                </span>
              </div>
            </div>

            {/* Price and Actions */}
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-white/60 text-sm mb-1">Current Price</p>
                  <p className="text-4xl font-bold gradient-text">{artwork.price}</p>
                </div>
                <TrendingUp size={32} className="text-green-400" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-primary flex items-center justify-center space-x-2"
                >
                  <ShoppingCart size={18} />
                  <span>Buy Now</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setLiked(!liked)}
                  className={`btn-secondary flex items-center justify-center space-x-2 ${
                    liked ? 'bg-red-500/20 border-red-500/50' : ''
                  }`}
                >
                  <Heart size={18} className={liked ? 'fill-red-500 text-red-500' : ''} />
                  <span>{liked ? 'Liked' : 'Like'}</span>
                </motion.button>
              </div>
            </div>

            {/* Description */}
            <div className="card">
              <h3 className="text-xl font-bold text-white mb-3">Description</h3>
              <p className="text-white/70 leading-relaxed">{artwork.description}</p>
            </div>

            {/* Cultural Story */}
            <div className="card bg-gradient-to-br from-primary-500/10 to-accent-500/10 border-primary-500/30">
              <h3 className="text-xl font-bold gradient-text mb-3">Cultural Story</h3>
              <p className="text-white/80 leading-relaxed">{artwork.culturalStory}</p>
            </div>

            {/* Geographic Provenance */}
            <div className="card">
              <div className="flex items-center space-x-3 mb-4">
                <MapPin size={24} className="text-primary-400" />
                <h3 className="text-xl font-bold text-white">Geographic Provenance</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-white/60 text-sm mb-1">Latitude</p>
                  <p className="text-white font-mono">{artwork.coordinates.latitude}</p>
                </div>
                <div>
                  <p className="text-white/60 text-sm mb-1">Longitude</p>
                  <p className="text-white font-mono">{artwork.coordinates.longitude}</p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="mt-4 w-full btn-secondary text-sm"
              >
                View on GeoMap
              </motion.button>
            </div>

            {/* Attributes */}
            <div className="card">
              <h3 className="text-xl font-bold text-white mb-4">Attributes</h3>
              <div className="grid grid-cols-2 gap-3">
                {artwork.attributes.map((attr, index) => (
                  <div key={index} className="glass-effect rounded-lg p-3 border border-white/10">
                    <p className="text-white/60 text-xs mb-1">{attr.trait}</p>
                    <p className="text-white font-semibold">{attr.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Blockchain Info */}
            <div className="card">
              <h3 className="text-xl font-bold text-white mb-4">Blockchain Details</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Token ID</span>
                  <span className="text-white font-mono">#{artwork.metadata.tokenId}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Blockchain</span>
                  <span className="text-white">{artwork.metadata.blockchain}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Mint Date</span>
                  <span className="text-white">{artwork.metadata.mintDate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Contract</span>
                  <span className="text-white font-mono text-sm">
                    {artwork.metadata.contractAddress.slice(0, 10)}...
                  </span>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="mt-4 w-full btn-secondary text-sm flex items-center justify-center space-x-2"
              >
                <ExternalLink size={16} />
                <span>View on Explorer</span>
              </motion.button>
            </div>

            {/* Royalty Split */}
            <div className="card">
              <h3 className="text-xl font-bold text-white mb-4">Royalty Distribution</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Artist</span>
                  <span className="text-green-400 font-semibold">{artwork.royalties.artist}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">DAO Treasury</span>
                  <span className="text-blue-400 font-semibold">{artwork.royalties.dao}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Conservation Fund</span>
                  <span className="text-purple-400 font-semibold">{artwork.royalties.conservation}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ArtworkDetail;
