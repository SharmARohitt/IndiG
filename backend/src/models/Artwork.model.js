import mongoose from 'mongoose';

const artworkSchema = new mongoose.Schema({
  // Blockchain data
  tokenId: {
    type: Number,
    unique: true,
    sparse: true
  },
  contractAddress: {
    type: String,
    required: true
  },
  mintTxId: {
    type: String,
    unique: true,
    sparse: true
  },
  
  // Artist information
  artist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Artist',
    required: true
  },
  artistAddress: {
    type: String,
    required: true
  },
  
  // Artwork details
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  
  // Cultural metadata
  tribe: {
    type: String,
    required: true,
    index: true
  },
  region: {
    type: String,
    required: true,
    index: true
  },
  culturalStory: {
    primary: String,
    language: String,
    translations: {
      en: String,
      es: String,
      pt: String
    }
  },
  symbols: [{
    type: String
  }],
  
  // Geographic provenance
  geoProvenance: {
    latitude: {
      type: String,
      required: true
    },
    longitude: {
      type: String,
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      index: '2dsphere'
    }
  },
  
  // IPFS storage
  ipfs: {
    imageHash: {
      type: String,
      required: true
    },
    metadataHash: {
      type: String,
      required: true
    },
    imageUrl: String,
    metadataUrl: String,
    gatewayUrl: String
  },
  
  // AI generated content
  aiGenerated: {
    imageAnalysis: String,
    storyHash: String,
    generatedAt: Date
  },
  
  // Marketplace data
  marketplace: {
    listed: {
      type: Boolean,
      default: false
    },
    price: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: 'STX'
    },
    listedAt: Date
  },
  
  // Ownership history
  currentOwner: {
    type: String,
    required: true
  },
  ownershipHistory: [{
    owner: String,
    acquiredAt: Date,
    txId: String,
    price: Number
  }],
  
  // Engagement metrics
  engagement: {
    views: {
      type: Number,
      default: 0
    },
    likes: {
      type: Number,
      default: 0
    },
    shares: {
      type: Number,
      default: 0
    },
    comments: {
      type: Number,
      default: 0
    },
    totalEngagement: {
      type: Number,
      default: 0
    }
  },
  
  // Evolution status
  evolution: {
    level: {
      type: Number,
      default: 0
    },
    evolvedUri: String,
    evolutionTimestamp: Date,
    evolutionCount: {
      type: Number,
      default: 0
    }
  },
  
  // Royalty tracking
  royalties: {
    artistPercentage: {
      type: Number,
      default: 90
    },
    daoPercentage: {
      type: Number,
      default: 5
    },
    conservationPercentage: {
      type: Number,
      default: 5
    },
    totalEarned: {
      type: Number,
      default: 0
    }
  },
  
  // Status
  status: {
    type: String,
    enum: ['draft', 'minting', 'minted', 'listed', 'sold', 'transferred'],
    default: 'draft'
  },
  
  // Verification
  verified: {
    type: Boolean,
    default: false
  },
  verifiedAt: Date,
  verifiedBy: String,
  
  // Additional attributes
  attributes: [{
    trait_type: String,
    value: String
  }],
  
  // Tags for search
  tags: [{
    type: String
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
artworkSchema.index({ tribe: 1, region: 1 });
artworkSchema.index({ artistAddress: 1 });
artworkSchema.index({ 'marketplace.listed': 1, 'marketplace.price': 1 });
artworkSchema.index({ 'engagement.totalEngagement': -1 });
artworkSchema.index({ createdAt: -1 });
artworkSchema.index({ tags: 1 });

// Virtual for full IPFS URL
artworkSchema.virtual('fullImageUrl').get(function() {
  return `https://gateway.pinata.cloud/ipfs/${this.ipfs.imageHash}`;
});

// Methods
artworkSchema.methods.incrementEngagement = async function(type) {
  this.engagement[type] += 1;
  
  // Calculate total engagement with weighted values
  this.engagement.totalEngagement = 
    this.engagement.views + 
    (this.engagement.likes * 5) + 
    (this.engagement.shares * 10) + 
    (this.engagement.comments * 15);
  
  await this.save();
  return this.engagement;
};

artworkSchema.methods.updateEvolution = async function(level, evolvedUri) {
  this.evolution.level = level;
  this.evolution.evolvedUri = evolvedUri;
  this.evolution.evolutionTimestamp = new Date();
  this.evolution.evolutionCount += 1;
  
  await this.save();
  return this.evolution;
};

artworkSchema.methods.listForSale = async function(price) {
  this.marketplace.listed = true;
  this.marketplace.price = price;
  this.marketplace.listedAt = new Date();
  this.status = 'listed';
  
  await this.save();
  return this.marketplace;
};

artworkSchema.methods.recordSale = async function(buyer, price, txId) {
  this.ownershipHistory.push({
    owner: this.currentOwner,
    acquiredAt: new Date(),
    txId,
    price
  });
  
  this.currentOwner = buyer;
  this.marketplace.listed = false;
  this.status = 'sold';
  
  await this.save();
};

// Static methods
artworkSchema.statics.findByTribe = function(tribe) {
  return this.find({ tribe }).sort({ createdAt: -1 });
};

artworkSchema.statics.findByRegion = function(region) {
  return this.find({ region }).sort({ createdAt: -1 });
};

artworkSchema.statics.findListed = function() {
  return this.find({ 'marketplace.listed': true }).sort({ 'marketplace.listedAt': -1 });
};

artworkSchema.statics.findTrending = function(limit = 10) {
  return this.find({ status: 'minted' })
    .sort({ 'engagement.totalEngagement': -1 })
    .limit(limit);
};

const Artwork = mongoose.model('Artwork', artworkSchema);

export default Artwork;
