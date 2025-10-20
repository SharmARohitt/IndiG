import { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, Image as ImageIcon, MapPin, Sparkles, Loader } from 'lucide-react';
import { toast } from 'react-toastify';

const CreateArtwork = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tribe: '',
    region: '',
    latitude: '',
    longitude: '',
    symbols: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [generatedStory, setGeneratedStory] = useState('');

  const tribes = [
    'Yanomami', 'Quechua', 'Mapuche', 'Guarani', 'Aymara',
    'Shipibo', 'Ashaninka', 'Wayuu', 'Embera', 'Kuna'
  ];

  const regions = [
    'Amazon Rainforest', 'Andes Mountains', 'Patagonia',
    'Atlantic Forest', 'Altiplano', 'Gran Chaco', 'Pampas'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Image size must be less than 10MB');
        return;
      }
      
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateStory = async () => {
    if (!formData.tribe || !formData.region) {
      toast.error('Please select tribe and region first');
      return;
    }

    setIsGeneratingStory(true);
    
    // Simulate AI story generation
    setTimeout(() => {
      const story = `This artwork embodies the rich cultural heritage of the ${formData.tribe} people from the ${formData.region}. Through vibrant colors and traditional symbols, it tells the story of ancestral wisdom passed down through generations. Each element represents a connection to the land, the spirits, and the community's enduring traditions.`;
      setGeneratedStory(story);
      setIsGeneratingStory(false);
      toast.success('Cultural story generated!');
    }, 2000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!imageFile) {
      toast.error('Please upload an artwork image');
      return;
    }

    // Validation
    const requiredFields = ['title', 'description', 'tribe', 'region', 'latitude', 'longitude'];
    const missingFields = requiredFields.filter(field => !formData[field]);
    
    if (missingFields.length > 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    toast.info('Uploading to IPFS and minting NFT...');
    
    // Here you would integrate with your backend API
    console.log('Form Data:', formData);
    console.log('Image File:', imageFile);
    
    // Simulate upload
    setTimeout(() => {
      toast.success('Artwork created successfully!');
    }, 3000);
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="section-title mb-4">Create Your Artwork</h1>
          <p className="section-subtitle">
            Transform your indigenous art into a GeoNFT with AI-powered cultural storytelling
          </p>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Image Upload */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card"
          >
            <h2 className="text-2xl font-bold text-white mb-4">Artwork Image</h2>
            
            <div className="relative">
              <input
                type="file"
                id="artwork-image"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              
              <label
                htmlFor="artwork-image"
                className="block aspect-video rounded-xl border-2 border-dashed border-white/20 hover:border-primary-500 transition-colors cursor-pointer overflow-hidden group"
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-white/40 group-hover:text-primary-400 transition-colors">
                    <Upload size={48} className="mb-4" />
                    <p className="text-lg font-medium">Click to upload artwork</p>
                    <p className="text-sm mt-2">PNG, JPG, GIF up to 10MB</p>
                  </div>
                )}
              </label>
            </div>
          </motion.div>

          {/* Basic Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Basic Information</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-white/70 mb-2">Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter artwork title"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-white/70 mb-2">Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your artwork..."
                  rows={4}
                  className="input-field resize-none"
                  required
                />
              </div>
            </div>
          </motion.div>

          {/* Cultural Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Cultural Heritage</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-white/70 mb-2">Tribe *</label>
                <select
                  name="tribe"
                  value={formData.tribe}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                >
                  <option value="">Select tribe</option>
                  {tribes.map(tribe => (
                    <option key={tribe} value={tribe}>{tribe}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-white/70 mb-2">Region *</label>
                <select
                  name="region"
                  value={formData.region}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                >
                  <option value="">Select region</option>
                  {regions.map(region => (
                    <option key={region} value={region}>{region}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-white/70 mb-2">Symbolic Elements</label>
                <input
                  type="text"
                  name="symbols"
                  value={formData.symbols}
                  onChange={handleInputChange}
                  placeholder="e.g., jaguar, sun, river"
                  className="input-field"
                />
              </div>
            </div>
          </motion.div>

          {/* Geographic Provenance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card"
          >
            <div className="flex items-center space-x-3 mb-6">
              <MapPin size={24} className="text-primary-400" />
              <h2 className="text-2xl font-bold text-white">Geographic Provenance</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-white/70 mb-2">Latitude *</label>
                <input
                  type="text"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleInputChange}
                  placeholder="-13.5319"
                  className="input-field font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-white/70 mb-2">Longitude *</label>
                <input
                  type="text"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleInputChange}
                  placeholder="-71.9675"
                  className="input-field font-mono"
                  required
                />
              </div>
            </div>

            <p className="text-white/50 text-sm mt-3">
              💡 Tip: Use your artwork's creation location or cultural origin point
            </p>
          </motion.div>

          {/* AI Story Generation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <Sparkles size={24} className="text-accent-400" />
                <h2 className="text-2xl font-bold text-white">AI Cultural Story</h2>
              </div>
              
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleGenerateStory}
                disabled={isGeneratingStory}
                className="btn-secondary flex items-center space-x-2"
              >
                {isGeneratingStory ? (
                  <>
                    <Loader size={16} className="animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    <span>Generate Story</span>
                  </>
                )}
              </motion.button>
            </div>

            {generatedStory && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="glass-effect rounded-lg p-4 border border-accent-500/30"
              >
                <p className="text-white/80 leading-relaxed">{generatedStory}</p>
              </motion.div>
            )}

            {!generatedStory && (
              <p className="text-white/50 text-sm">
                Generate an AI-powered cultural narrative that will be permanently stored with your NFT
              </p>
            )}
          </motion.div>

          {/* Submit Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex justify-center"
          >
            <motion.button
              type="submit"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-primary text-lg px-12 py-4 flex items-center space-x-3"
            >
              <ImageIcon size={20} />
              <span>Create & Mint Artwork</span>
            </motion.button>
          </motion.div>
        </form>
      </div>
    </div>
  );
};

export default CreateArtwork;
