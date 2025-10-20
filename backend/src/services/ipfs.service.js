import pinataSDK from '@pinata/sdk';
import fs from 'fs';
import { logger } from '../utils/logger.js';
import crypto from 'crypto';

class IPFSService {
  constructor() {
    this.pinata = new pinataSDK({
      pinataApiKey: process.env.PINATA_API_KEY,
      pinataSecretApiKey: process.env.PINATA_SECRET_KEY
    });
  }

  /**
   * Upload artwork image to IPFS
   */
  async uploadImage(filePath, metadata = {}) {
    try {
      const readableStreamForFile = fs.createReadStream(filePath);
      
      const options = {
        pinataMetadata: {
          name: metadata.name || 'IndiG Artwork',
          keyvalues: {
            tribe: metadata.tribe || '',
            region: metadata.region || '',
            artist: metadata.artist || '',
            type: 'artwork-image'
          }
        },
        pinataOptions: {
          cidVersion: 1
        }
      };

      const result = await this.pinata.pinFileToIPFS(readableStreamForFile, options);
      
      logger.info(`Image uploaded to IPFS: ${result.IpfsHash}`);

      return {
        ipfsHash: result.IpfsHash,
        url: `ipfs://${result.IpfsHash}`,
        gatewayUrl: `https://gateway.pinata.cloud/ipfs/${result.IpfsHash}`,
        size: result.PinSize,
        timestamp: result.Timestamp
      };
    } catch (error) {
      logger.error(`IPFS image upload error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Upload NFT metadata JSON to IPFS
   */
  async uploadMetadata(metadata) {
    try {
      const options = {
        pinataMetadata: {
          name: `${metadata.name} - Metadata`,
          keyvalues: {
            tokenId: metadata.tokenId?.toString() || '',
            tribe: metadata.tribe || '',
            type: 'nft-metadata'
          }
        },
        pinataOptions: {
          cidVersion: 1
        }
      };

      const result = await this.pinata.pinJSONToIPFS(metadata, options);
      
      logger.info(`Metadata uploaded to IPFS: ${result.IpfsHash}`);

      return {
        ipfsHash: result.IpfsHash,
        url: `ipfs://${result.IpfsHash}`,
        gatewayUrl: `https://gateway.pinata.cloud/ipfs/${result.IpfsHash}`,
        timestamp: result.Timestamp
      };
    } catch (error) {
      logger.error(`IPFS metadata upload error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create complete NFT metadata structure
   */
  async createNFTMetadata({
    name,
    description,
    imageIpfsHash,
    culturalStory,
    tribe,
    region,
    latitude,
    longitude,
    artist,
    symbols,
    attributes
  }) {
    const metadata = {
      name,
      description,
      image: `ipfs://${imageIpfsHash}`,
      external_url: `https://indig.art/artwork/${name}`,
      
      // Cultural provenance
      cultural_heritage: {
        tribe,
        region,
        artist,
        story: culturalStory,
        symbols: symbols || []
      },
      
      // Geographic provenance
      geo_provenance: {
        latitude,
        longitude,
        region,
        coordinates: `${latitude},${longitude}`
      },
      
      // Standard NFT attributes
      attributes: [
        {
          trait_type: 'Tribe',
          value: tribe
        },
        {
          trait_type: 'Region',
          value: region
        },
        {
          trait_type: 'Artist',
          value: artist
        },
        {
          trait_type: 'Cultural Heritage',
          value: 'Indigenous Latin American'
        },
        ...(attributes || [])
      ],
      
      // IndiG specific metadata
      indig_metadata: {
        version: '1.0',
        platform: 'IndiG',
        blockchain: 'Stacks',
        created_at: new Date().toISOString(),
        story_hash: crypto.createHash('sha256').update(culturalStory).digest('hex')
      }
    };

    return metadata;
  }

  /**
   * Upload complete artwork package (image + metadata)
   */
  async uploadArtworkPackage({
    imagePath,
    name,
    description,
    culturalStory,
    tribe,
    region,
    latitude,
    longitude,
    artist,
    symbols,
    attributes
  }) {
    try {
      // Upload image first
      const imageResult = await this.uploadImage(imagePath, {
        name,
        tribe,
        region,
        artist
      });

      // Create and upload metadata
      const metadata = await this.createNFTMetadata({
        name,
        description,
        imageIpfsHash: imageResult.ipfsHash,
        culturalStory,
        tribe,
        region,
        latitude,
        longitude,
        artist,
        symbols,
        attributes
      });

      const metadataResult = await this.uploadMetadata(metadata);

      logger.info(`Complete artwork package uploaded for: ${name}`);

      return {
        image: imageResult,
        metadata: metadataResult,
        fullMetadata: metadata
      };
    } catch (error) {
      logger.error(`Artwork package upload error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Retrieve metadata from IPFS
   */
  async getMetadata(ipfsHash) {
    try {
      const response = await fetch(`https://gateway.pinata.cloud/ipfs/${ipfsHash}`);
      const metadata = await response.json();
      
      return metadata;
    } catch (error) {
      logger.error(`IPFS metadata retrieval error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Pin existing IPFS hash to Pinata
   */
  async pinByHash(ipfsHash, metadata = {}) {
    try {
      const options = {
        pinataMetadata: {
          name: metadata.name || 'IndiG Content',
          keyvalues: metadata.keyvalues || {}
        }
      };

      const result = await this.pinata.pinByHash(ipfsHash, options);
      
      logger.info(`Hash pinned to Pinata: ${ipfsHash}`);

      return result;
    } catch (error) {
      logger.error(`Pin by hash error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Unpin content from IPFS
   */
  async unpin(ipfsHash) {
    try {
      await this.pinata.unpin(ipfsHash);
      logger.info(`Unpinned from IPFS: ${ipfsHash}`);
      return true;
    } catch (error) {
      logger.error(`Unpin error: ${error.message}`);
      throw error;
    }
  }

  /**
   * List all pinned files
   */
  async listPinnedFiles(filters = {}) {
    try {
      const result = await this.pinata.pinList(filters);
      return result.rows;
    } catch (error) {
      logger.error(`List pinned files error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Test Pinata connection
   */
  async testAuthentication() {
    try {
      const result = await this.pinata.testAuthentication();
      logger.info('Pinata authentication successful');
      return result.authenticated;
    } catch (error) {
      logger.error(`Pinata authentication error: ${error.message}`);
      return false;
    }
  }

  /**
   * Generate IPFS gateway URL
   */
  getGatewayUrl(ipfsHash, gateway = 'pinata') {
    const gateways = {
      pinata: `https://gateway.pinata.cloud/ipfs/${ipfsHash}`,
      ipfs: `https://ipfs.io/ipfs/${ipfsHash}`,
      cloudflare: `https://cloudflare-ipfs.com/ipfs/${ipfsHash}`
    };

    return gateways[gateway] || gateways.pinata;
  }
}

export default new IPFSService();
