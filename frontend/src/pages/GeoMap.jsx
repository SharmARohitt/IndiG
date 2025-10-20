import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Info, X, Globe } from 'lucide-react';

const GeoMap = () => {
  const [selectedArtwork, setSelectedArtwork] = useState(null);

  // Mock artwork data with coordinates
  const artworkLocations = [
    {
      id: 1,
      title: 'Amazonian Spirits',
      artist: 'Maria Santos',
      tribe: 'Yanomami',
      lat: -2.5,
      lng: -62.0,
      region: 'Amazon Rainforest',
      image: 'https://via.placeholder.com/300x300/f0701f/ffffff?text=Art+1',
      story: 'This artwork represents the spiritual connection between the Yanomami people and the Amazon forest.',
    },
    {
      id: 2,
      title: 'Andean Sunrise',
      artist: 'Carlos Quispe',
      tribe: 'Quechua',
      lat: -13.5,
      lng: -71.9,
      region: 'Andes Mountains',
      image: 'https://via.placeholder.com/300x300/d946ef/ffffff?text=Art+2',
      story: 'Capturing the sacred relationship between Quechua communities and the mountain deities.',
    },
    {
      id: 3,
      title: 'Patagonian Dreams',
      artist: 'Ana Fernandez',
      tribe: 'Mapuche',
      lat: -41.0,
      lng: -71.5,
      region: 'Patagonia',
      image: 'https://via.placeholder.com/300x300/22c55e/ffffff?text=Art+3',
      story: 'Traditional Mapuche symbols woven into contemporary digital art.',
    },
    {
      id: 4,
      title: 'Jungle Wisdom',
      artist: 'Pedro Silva',
      tribe: 'Guarani',
      lat: -25.5,
      lng: -54.6,
      region: 'Atlantic Forest',
      image: 'https://via.placeholder.com/300x300/3b82f6/ffffff?text=Art+4',
      story: 'Ancient Guarani wisdom preserved through vibrant visual storytelling.',
    },
    {
      id: 5,
      title: 'Sacred Geometry',
      artist: 'Isabella Torres',
      tribe: 'Aymara',
      lat: -16.5,
      lng: -68.1,
      region: 'Altiplano',
      image: 'https://via.placeholder.com/300x300/f59e0b/ffffff?text=Art+5',
      story: 'Geometric patterns inspired by Aymara textile traditions and cosmology.',
    },
  ];

  return (
    <div className="min-h-screen pt-20 relative">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-28 left-0 right-0 z-10 px-4"
      >
        <div className="max-w-7xl mx-auto">
          <div className="glass-effect rounded-2xl p-6 border border-white/10">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0">
                <MapPin size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-display font-bold gradient-text mb-2">
                  GeoNFT Provenance Map
                </h1>
                <p className="text-white/70">
                  Explore indigenous art origins on an interactive 3D globe. 
                  Each point represents authentic cultural heritage linked to its geographic source.
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Map Container - Simplified for now */}
      <div className="w-full h-screen relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
          <div className="absolute inset-0 opacity-20" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }} />
        </div>
        
        {/* Globe placeholder */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="relative"
          >
            <Globe size={200} className="text-primary-500/30" />
            
            {/* Artwork points */}
            {artworkLocations.map((artwork, index) => (
              <motion.button
                key={artwork.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: index * 0.2 }}
                whileHover={{ scale: 1.2 }}
                onClick={() => setSelectedArtwork(artwork)}
                className="absolute w-4 h-4 bg-primary-500 rounded-full border-2 border-white/50 shadow-lg hover:shadow-primary-500/50 transition-all animate-pulse"
                style={{
                  top: `${20 + (index * 30)}%`,
                  left: `${30 + (Math.sin(index * 1.5) * 40)}%`,
                }}
              >
                <span className="sr-only">{artwork.title}</span>
              </motion.button>
            ))}
          </motion.div>
        </div>
        
        {/* Map Title */}
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="glass-effect rounded-xl p-4 border border-white/10"
          >
            <h3 className="text-white/70 text-lg font-medium">Interactive 3D Globe</h3>
            <p className="text-white/50 text-sm mt-1">3D visualization coming soon with Three.js integration</p>
          </motion.div>
        </div>
      </div>

      {/* Artwork Detail Panel */}
      {selectedArtwork && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          className="fixed top-32 right-4 w-96 glass-effect rounded-2xl p-6 border border-white/10 z-20 max-h-[calc(100vh-150px)] overflow-y-auto"
        >
          <button
            onClick={() => setSelectedArtwork(null)}
            className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X size={20} />
          </button>

          <img
            src={selectedArtwork.image}
            alt={selectedArtwork.title}
            className="w-full aspect-square object-cover rounded-xl mb-4"
          />

          <h2 className="text-2xl font-bold gradient-text mb-2">
            {selectedArtwork.title}
          </h2>

          <p className="text-white/60 mb-4">by {selectedArtwork.artist}</p>

          <div className="space-y-3 mb-4">
            <div className="flex items-center justify-between">
              <span className="text-white/60 text-sm">Tribe</span>
              <span className="text-white font-medium">{selectedArtwork.tribe}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60 text-sm">Region</span>
              <span className="text-white font-medium">{selectedArtwork.region}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60 text-sm">Coordinates</span>
              <span className="text-white font-medium font-mono text-xs">
                {selectedArtwork.lat.toFixed(2)}°, {selectedArtwork.lng.toFixed(2)}°
              </span>
            </div>
          </div>

          <div className="glass-effect rounded-lg p-4 mb-4">
            <div className="flex items-center space-x-2 mb-2">
              <Info size={16} className="text-primary-400" />
              <span className="text-sm font-semibold text-white">Cultural Story</span>
            </div>
            <p className="text-white/70 text-sm leading-relaxed">
              {selectedArtwork.story}
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full btn-primary"
          >
            View Full Details
          </motion.button>
        </motion.div>
      )}

      {/* Legend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="absolute bottom-8 left-4 glass-effect rounded-xl p-4 border border-white/10"
      >
        <div className="flex items-center space-x-3">
          <div className="w-3 h-3 rounded-full bg-primary-500 animate-pulse" />
          <span className="text-white/70 text-sm">
            {artworkLocations.length} Artworks Mapped
          </span>
        </div>
      </motion.div>

      {/* Controls Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="absolute bottom-8 right-4 glass-effect rounded-xl p-4 border border-white/10"
      >
        <div className="text-white/70 text-sm space-y-1">
          <div>🖱️ Click & Drag to rotate</div>
          <div>🔍 Scroll to zoom</div>
          <div>📍 Click points for details</div>
        </div>
      </motion.div>
    </div>
  );
};

export default GeoMap;
