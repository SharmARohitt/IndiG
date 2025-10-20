import axios from 'axios';
import { io } from '../index.js';
import Artwork from '../models/Artwork.model.js';
import { logger } from '../utils/logger.js';

class ChainhookListener {
  constructor() {
    this.chainhookUrl = process.env.CHAINHOOK_URL || 'http://localhost:20456';
    this.contracts = {
      nft: process.env.NFT_CONTRACT_ADDRESS,
      royaltySplitter: process.env.ROYALTY_SPLITTER_ADDRESS,
      dao: process.env.DAO_GOVERNANCE_ADDRESS,
      evolution: process.env.NFT_EVOLUTION_ADDRESS,
    };
    this.isListening = false;
  }

  async start() {
    if (this.isListening) {
      logger.warn('Chainhook listener already running');
      return;
    }

    logger.info('Starting Chainhook listener...');
    this.isListening = true;

    // Register predicates for each contract
    await this.registerPredicates();

    // Start polling for events (in production, use webhooks)
    this.pollEvents();
  }

  async registerPredicates() {
    try {
      const predicates = [
        {
          name: 'indig-nft-events',
          network: process.env.STACKS_NETWORK || 'testnet',
          contract: this.contracts.nft,
          events: ['mint', 'transfer', 'list', 'purchase'],
        },
        {
          name: 'royalty-split-events',
          network: process.env.STACKS_NETWORK || 'testnet',
          contract: this.contracts.royaltySplitter,
          events: ['royalty-split'],
        },
        {
          name: 'dao-events',
          network: process.env.STACKS_NETWORK || 'testnet',
          contract: this.contracts.dao,
          events: ['proposal-created', 'vote-cast', 'proposal-executed'],
        },
        {
          name: 'evolution-events',
          network: process.env.STACKS_NETWORK || 'testnet',
          contract: this.contracts.evolution,
          events: ['nft-evolved', 'engagement-recorded'],
        },
      ];

      for (const predicate of predicates) {
        await this.registerPredicate(predicate);
      }

      logger.info('All predicates registered successfully');
    } catch (error) {
      logger.error(`Failed to register predicates: ${error.message}`);
    }
  }

  async registerPredicate(predicate) {
    try {
      const response = await axios.post(`${this.chainhookUrl}/v1/predicates`, predicate);
      logger.info(`Registered predicate: ${predicate.name}`);
      return response.data;
    } catch (error) {
      logger.error(`Failed to register predicate ${predicate.name}: ${error.message}`);
    }
  }

  async pollEvents() {
    const pollInterval = 10000; // 10 seconds

    setInterval(async () => {
      if (!this.isListening) return;

      try {
        await this.fetchAndProcessEvents();
      } catch (error) {
        logger.error(`Error polling events: ${error.message}`);
      }
    }, pollInterval);

    logger.info('Event polling started');
  }

  async fetchAndProcessEvents() {
    try {
      // Fetch recent events from Stacks API
      const apiUrl = process.env.STACKS_API_URL || 'https://api.testnet.hiro.so';
      
      // Process NFT contract events
      const nftEvents = await this.fetchContractEvents(apiUrl, this.contracts.nft);
      await this.processNFTEvents(nftEvents);

      // Process DAO events
      const daoEvents = await this.fetchContractEvents(apiUrl, this.contracts.dao);
      await this.processDAOEvents(daoEvents);

      // Process evolution events
      const evolutionEvents = await this.fetchContractEvents(apiUrl, this.contracts.evolution);
      await this.processEvolutionEvents(evolutionEvents);

    } catch (error) {
      logger.error(`Error fetching events: ${error.message}`);
    }
  }

  async fetchContractEvents(apiUrl, contractAddress) {
    try {
      const [address, name] = contractAddress.split('.');
      const response = await axios.get(
        `${apiUrl}/extended/v1/contract/${address}.${name}/events?limit=20`
      );
      return response.data.results || [];
    } catch (error) {
      logger.error(`Error fetching contract events: ${error.message}`);
      return [];
    }
  }

  async processNFTEvents(events) {
    for (const event of events) {
      try {
        const eventData = this.parseEventData(event);

        switch (eventData.event) {
          case 'mint':
            await this.handleMintEvent(eventData);
            break;
          case 'transfer':
            await this.handleTransferEvent(eventData);
            break;
          case 'listed':
            await this.handleListEvent(eventData);
            break;
          case 'purchase':
            await this.handlePurchaseEvent(eventData);
            break;
        }
      } catch (error) {
        logger.error(`Error processing NFT event: ${error.message}`);
      }
    }
  }

  async handleMintEvent(eventData) {
    const { tokenId, artist, tribe, region } = eventData;

    logger.info(`Mint event detected: Token ID ${tokenId}`);

    // Update artwork status in database
    const artwork = await Artwork.findOne({ mintTxId: eventData.txId });
    if (artwork) {
      artwork.tokenId = tokenId;
      artwork.status = 'minted';
      await artwork.save();

      // Emit real-time update
      io.emit('artwork-minted', {
        artworkId: artwork._id,
        tokenId,
        artist,
      });

      logger.info(`Artwork ${artwork._id} minted successfully`);
    }
  }

  async handleTransferEvent(eventData) {
    const { tokenId, sender, recipient } = eventData;

    logger.info(`Transfer event detected: Token ID ${tokenId}`);

    // Update artwork ownership
    const artwork = await Artwork.findOne({ tokenId });
    if (artwork) {
      artwork.ownershipHistory.push({
        owner: sender,
        acquiredAt: new Date(),
        txId: eventData.txId,
      });
      artwork.currentOwner = recipient;
      await artwork.save();

      // Emit real-time update
      io.emit('artwork-transferred', {
        artworkId: artwork._id,
        tokenId,
        from: sender,
        to: recipient,
      });
    }
  }

  async handleListEvent(eventData) {
    const { tokenId, price, seller } = eventData;

    logger.info(`List event detected: Token ID ${tokenId} for ${price}`);

    const artwork = await Artwork.findOne({ tokenId });
    if (artwork) {
      artwork.marketplace.listed = true;
      artwork.marketplace.price = price;
      artwork.marketplace.listedAt = new Date();
      artwork.status = 'listed';
      await artwork.save();

      // Emit real-time update
      io.emit('artwork-listed', {
        artworkId: artwork._id,
        tokenId,
        price,
      });
    }
  }

  async handlePurchaseEvent(eventData) {
    const { tokenId, buyer, seller, price } = eventData;

    logger.info(`Purchase event detected: Token ID ${tokenId}`);

    const artwork = await Artwork.findOne({ tokenId });
    if (artwork) {
      await artwork.recordSale(buyer, price, eventData.txId);

      // Emit real-time update
      io.emit('artwork-sold', {
        artworkId: artwork._id,
        tokenId,
        buyer,
        price,
      });
    }
  }

  async processDAOEvents(events) {
    for (const event of events) {
      try {
        const eventData = this.parseEventData(event);

        switch (eventData.event) {
          case 'proposal-created':
            await this.handleProposalCreated(eventData);
            break;
          case 'vote-cast':
            await this.handleVoteCast(eventData);
            break;
          case 'proposal-executed':
            await this.handleProposalExecuted(eventData);
            break;
        }
      } catch (error) {
        logger.error(`Error processing DAO event: ${error.message}`);
      }
    }
  }

  async handleProposalCreated(eventData) {
    logger.info(`New proposal created: ${eventData.proposalId}`);

    io.to('dao-updates').emit('proposal-created', {
      proposalId: eventData.proposalId,
      proposer: eventData.proposer,
      title: eventData.title,
    });
  }

  async handleVoteCast(eventData) {
    logger.info(`Vote cast on proposal ${eventData.proposalId}`);

    io.to('dao-updates').emit('vote-cast', {
      proposalId: eventData.proposalId,
      voter: eventData.voter,
      vote: eventData.vote,
    });
  }

  async handleProposalExecuted(eventData) {
    logger.info(`Proposal executed: ${eventData.proposalId}`);

    io.to('dao-updates').emit('proposal-executed', {
      proposalId: eventData.proposalId,
      fundingAmount: eventData.fundingAmount,
      recipient: eventData.recipient,
    });
  }

  async processEvolutionEvents(events) {
    for (const event of events) {
      try {
        const eventData = this.parseEventData(event);

        if (eventData.event === 'nft-evolved') {
          await this.handleNFTEvolved(eventData);
        }
      } catch (error) {
        logger.error(`Error processing evolution event: ${error.message}`);
      }
    }
  }

  async handleNFTEvolved(eventData) {
    const { tokenId, newLevel, visualEnhancement } = eventData;

    logger.info(`NFT evolved: Token ID ${tokenId} to level ${newLevel}`);

    const artwork = await Artwork.findOne({ tokenId });
    if (artwork) {
      await artwork.updateEvolution(newLevel, eventData.evolvedUri);

      // Emit real-time update
      io.to(`artwork-${tokenId}`).emit('nft-evolved', {
        artworkId: artwork._id,
        tokenId,
        newLevel,
        visualEnhancement,
      });
    }
  }

  parseEventData(event) {
    // Parse Clarity event data
    // This is a simplified version - actual implementation depends on event structure
    try {
      const contractLog = event.contract_log;
      if (contractLog && contractLog.value) {
        return {
          event: contractLog.value.repr,
          txId: event.tx_id,
          ...contractLog.value,
        };
      }
      return {};
    } catch (error) {
      logger.error(`Error parsing event data: ${error.message}`);
      return {};
    }
  }

  stop() {
    this.isListening = false;
    logger.info('Chainhook listener stopped');
  }
}

const listener = new ChainhookListener();

// Start listener if enabled
if (process.env.CHAINHOOK_ENABLED === 'true') {
  listener.start();
}

export default listener;
