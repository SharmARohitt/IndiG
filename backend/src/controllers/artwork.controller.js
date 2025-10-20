import Artwork from '../models/Artwork.model.js';
import ipfsService from '../services/ipfs.service.js';
import aiStoryService from '../services/ai-story.service.js';
import blockchainService from '../services/blockchain.service.js';
import { AppError } from '../middleware/error.middleware.js';
import { logger } from '../utils/logger.js';

export const createArtwork = async (req, res, next) => {
  try {
    const { title, description, tribe, region, latitude, longitude, artistAddress } = req.body;
    
    if (!req.file) {
      throw new AppError('Image file is required', 400);
    }

    // Generate AI story
    const storyData = await aiStoryService.generateCulturalStory({
      imageUrl: req.file.path,
      tribe,
      region,
      artistName: req.body.artistName || 'Anonymous',
      symbols: req.body.symbols ? JSON.parse(req.body.symbols) : []
    });

    // Upload to IPFS
    const ipfsData = await ipfsService.uploadArtworkPackage({
      imagePath: req.file.path,
      name: title,
      description,
      culturalStory: storyData.primary,
      tribe,
      region,
      latitude,
      longitude,
      artist: artistAddress,
      symbols: storyData.metadata.symbols
    });

    // Create artwork record
    const artwork = await Artwork.create({
      title,
      description,
      tribe,
      region,
      artistAddress,
      currentOwner: artistAddress,
      contractAddress: process.env.NFT_CONTRACT_ADDRESS,
      culturalStory: storyData,
      geoProvenance: {
        latitude,
        longitude,
        coordinates: [parseFloat(longitude), parseFloat(latitude)]
      },
      ipfs: {
        imageHash: ipfsData.image.ipfsHash,
        metadataHash: ipfsData.metadata.ipfsHash,
        imageUrl: ipfsData.image.url,
        metadataUrl: ipfsData.metadata.url,
        gatewayUrl: ipfsData.image.gatewayUrl
      },
      aiGenerated: {
        storyHash: storyData.metadata.symbols.join(','),
        generatedAt: new Date()
      },
      status: 'draft'
    });

    res.status(201).json({
      success: true,
      data: artwork
    });
  } catch (error) {
    next(error);
  }
};

export const getAllArtworks = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, tribe, region, status } = req.query;
    
    const query = {};
    if (tribe) query.tribe = tribe;
    if (region) query.region = region;
    if (status) query.status = status;

    const artworks = await Artwork.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 })
      .populate('artist');

    const count = await Artwork.countDocuments(query);

    res.json({
      success: true,
      data: artworks,
      totalPages: Math.ceil(count / limit),
      currentPage: page
    });
  } catch (error) {
    next(error);
  }
};

export const getArtworkById = async (req, res, next) => {
  try {
    const artwork = await Artwork.findById(req.params.id).populate('artist');
    
    if (!artwork) {
      throw new AppError('Artwork not found', 404);
    }

    res.json({
      success: true,
      data: artwork
    });
  } catch (error) {
    next(error);
  }
};

export const updateArtwork = async (req, res, next) => {
  try {
    const artwork = await Artwork.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!artwork) {
      throw new AppError('Artwork not found', 404);
    }

    res.json({
      success: true,
      data: artwork
    });
  } catch (error) {
    next(error);
  }
};

export const deleteArtwork = async (req, res, next) => {
  try {
    const artwork = await Artwork.findByIdAndDelete(req.params.id);

    if (!artwork) {
      throw new AppError('Artwork not found', 404);
    }

    res.json({
      success: true,
      message: 'Artwork deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const mintArtwork = async (req, res, next) => {
  try {
    const artwork = await Artwork.findById(req.params.id);
    
    if (!artwork) {
      throw new AppError('Artwork not found', 404);
    }

    const { senderKey } = req.body;

    // Mint on blockchain
    const mintResult = await blockchainService.mintArtwork({
      senderKey,
      uri: artwork.ipfs.metadataUrl,
      tribe: artwork.tribe,
      region: artwork.region,
      latitude: artwork.geoProvenance.latitude,
      longitude: artwork.geoProvenance.longitude,
      culturalStoryHash: artwork.aiGenerated.storyHash
    });

    artwork.mintTxId = mintResult.txid;
    artwork.status = 'minting';
    await artwork.save();

    res.json({
      success: true,
      data: {
        artwork,
        transaction: mintResult
      }
    });
  } catch (error) {
    next(error);
  }
};

export const listArtworkForSale = async (req, res, next) => {
  try {
    const artwork = await Artwork.findById(req.params.id);
    
    if (!artwork) {
      throw new AppError('Artwork not found', 404);
    }

    const { price, senderKey } = req.body;

    await artwork.listForSale(price);

    // List on blockchain
    const listResult = await blockchainService.listArtworkForSale({
      senderKey,
      tokenId: artwork.tokenId,
      price
    });

    res.json({
      success: true,
      data: {
        artwork,
        transaction: listResult
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getArtworksByTribe = async (req, res, next) => {
  try {
    const artworks = await Artwork.findByTribe(req.params.tribe);
    
    res.json({
      success: true,
      data: artworks
    });
  } catch (error) {
    next(error);
  }
};

export const getArtworksByRegion = async (req, res, next) => {
  try {
    const artworks = await Artwork.findByRegion(req.params.region);
    
    res.json({
      success: true,
      data: artworks
    });
  } catch (error) {
    next(error);
  }
};

export const getTrendingArtworks = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const artworks = await Artwork.findTrending(limit);
    
    res.json({
      success: true,
      data: artworks
    });
  } catch (error) {
    next(error);
  }
};

export const recordEngagement = async (req, res, next) => {
  try {
    const artwork = await Artwork.findById(req.params.id);
    
    if (!artwork) {
      throw new AppError('Artwork not found', 404);
    }

    const { type } = req.params;
    const validTypes = ['views', 'likes', 'shares', 'comments'];
    
    if (!validTypes.includes(type)) {
      throw new AppError('Invalid engagement type', 400);
    }

    const engagement = await artwork.incrementEngagement(type);

    res.json({
      success: true,
      data: engagement
    });
  } catch (error) {
    next(error);
  }
};
