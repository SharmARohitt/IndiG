import mongoose from 'mongoose';

const artistSchema = new mongoose.Schema({
  // Wallet information
  walletAddress: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  
  // Profile information
  name: {
    type: String,
    required: true,
    trim: true
  },
  bio: {
    type: String,
    maxlength: 1000
  },
  avatar: {
    type: String,
    default: ''
  },
  banner: {
    type: String,
    default: ''
  },
  
  // Cultural information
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
  language: {
    type: String
  },
  
  // Verification
  verified: {
    type: Boolean,
    default: false
  },
  verifiedAt: Date,
  verificationDocuments: [{
    type: String,
    url: String,
    uploadedAt: Date
  }],
  
  // Statistics
  stats: {
    totalArtworks: {
      type: Number,
      default: 0
    },
    totalSales: {
      type: Number,
      default: 0
    },
    totalEarnings: {
      type: Number,
      default: 0
    },
    followers: {
      type: Number,
      default: 0
    },
    totalViews: {
      type: Number,
      default: 0
    }
  },
  
  // Social links
  social: {
    twitter: String,
    instagram: String,
    website: String
  },
  
  // Contact
  email: {
    type: String,
    lowercase: true,
    trim: true
  },
  
  // Status
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  },
  
  // Featured
  featured: {
    type: Boolean,
    default: false
  },
  featuredAt: Date,
  
  // Preferences
  preferences: {
    emailNotifications: {
      type: Boolean,
      default: true
    },
    marketingEmails: {
      type: Boolean,
      default: false
    },
    language: {
      type: String,
      default: 'en'
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
artistSchema.index({ tribe: 1, region: 1 });
artistSchema.index({ verified: 1 });
artistSchema.index({ featured: 1 });
artistSchema.index({ 'stats.totalSales': -1 });

// Virtual for artworks
artistSchema.virtual('artworks', {
  ref: 'Artwork',
  localField: 'walletAddress',
  foreignField: 'artistAddress'
});

// Methods
artistSchema.methods.incrementSales = async function(amount) {
  this.stats.totalSales += 1;
  this.stats.totalEarnings += amount;
  await this.save();
};

artistSchema.methods.incrementArtworks = async function() {
  this.stats.totalArtworks += 1;
  await this.save();
};

artistSchema.methods.incrementFollowers = async function() {
  this.stats.followers += 1;
  await this.save();
};

artistSchema.methods.decrementFollowers = async function() {
  this.stats.followers = Math.max(0, this.stats.followers - 1);
  await this.save();
};

// Static methods
artistSchema.statics.findByTribe = function(tribe) {
  return this.find({ tribe, status: 'active' }).sort({ 'stats.totalSales': -1 });
};

artistSchema.statics.findVerified = function() {
  return this.find({ verified: true, status: 'active' }).sort({ 'stats.totalSales': -1 });
};

artistSchema.statics.findFeatured = function() {
  return this.find({ featured: true, status: 'active' }).sort({ featuredAt: -1 });
};

artistSchema.statics.findTopSellers = function(limit = 10) {
  return this.find({ status: 'active' })
    .sort({ 'stats.totalSales': -1 })
    .limit(limit);
};

const Artist = mongoose.model('Artist', artistSchema);

export default Artist;
