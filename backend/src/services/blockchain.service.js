import {
  makeContractCall,
  makeContractDeploy,
  broadcastTransaction,
  AnchorMode,
  PostConditionMode,
  makeStandardSTXPostCondition,
  FungibleConditionCode,
  createAssetInfo,
  makeContractSTXPostCondition,
  bufferCV,
  uintCV,
  principalCV,
  stringAsciiCV,
  stringUtf8CV,
  tupleCV,
  listCV,
  cvToJSON,
  hexToCV
} from '@stacks/transactions';
import { StacksTestnet, StacksMainnet } from '@stacks/network';
import { logger } from '../utils/logger.js';

class BlockchainService {
  constructor() {
    this.network = process.env.STACKS_NETWORK === 'mainnet' 
      ? new StacksMainnet() 
      : new StacksTestnet();
    
    this.nftContractAddress = process.env.NFT_CONTRACT_ADDRESS;
    this.royaltySplitterAddress = process.env.ROYALTY_SPLITTER_ADDRESS;
    this.daoGovernanceAddress = process.env.DAO_GOVERNANCE_ADDRESS;
    this.nftEvolutionAddress = process.env.NFT_EVOLUTION_ADDRESS;
  }

  /**
   * Mint a new GeoNFT artwork
   */
  async mintArtwork({
    senderKey,
    uri,
    tribe,
    region,
    latitude,
    longitude,
    culturalStoryHash
  }) {
    try {
      const [contractAddress, contractName] = this.nftContractAddress.split('.');
      
      const txOptions = {
        contractAddress,
        contractName,
        functionName: 'mint-artwork',
        functionArgs: [
          stringAsciiCV(uri),
          stringAsciiCV(tribe),
          stringAsciiCV(region),
          stringAsciiCV(latitude),
          stringAsciiCV(longitude),
          bufferCV(Buffer.from(culturalStoryHash, 'hex'))
        ],
        senderKey,
        network: this.network,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow
      };

      const transaction = await makeContractCall(txOptions);
      const broadcastResponse = await broadcastTransaction(transaction, this.network);

      logger.info(`Mint transaction broadcasted: ${broadcastResponse.txid}`);

      return {
        txid: broadcastResponse.txid,
        success: true
      };
    } catch (error) {
      logger.error(`Mint artwork error: ${error.message}`);
      throw error;
    }
  }

  /**
   * List artwork for sale
   */
  async listArtworkForSale({ senderKey, tokenId, price }) {
    try {
      const [contractAddress, contractName] = this.nftContractAddress.split('.');
      
      const txOptions = {
        contractAddress,
        contractName,
        functionName: 'list-for-sale',
        functionArgs: [
          uintCV(tokenId),
          uintCV(price)
        ],
        senderKey,
        network: this.network,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow
      };

      const transaction = await makeContractCall(txOptions);
      const broadcastResponse = await broadcastTransaction(transaction, this.network);

      logger.info(`List for sale transaction: ${broadcastResponse.txid}`);

      return {
        txid: broadcastResponse.txid,
        success: true
      };
    } catch (error) {
      logger.error(`List artwork error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Purchase artwork with automatic royalty split
   */
  async purchaseArtwork({ senderKey, tokenId, price }) {
    try {
      const [contractAddress, contractName] = this.nftContractAddress.split('.');
      
      // Add post-condition to ensure buyer pays correct amount
      const postConditions = [
        makeStandardSTXPostCondition(
          senderKey,
          FungibleConditionCode.Equal,
          price
        )
      ];

      const txOptions = {
        contractAddress,
        contractName,
        functionName: 'purchase-artwork',
        functionArgs: [uintCV(tokenId)],
        senderKey,
        network: this.network,
        anchorMode: AnchorMode.Any,
        postConditions,
        postConditionMode: PostConditionMode.Deny
      };

      const transaction = await makeContractCall(txOptions);
      const broadcastResponse = await broadcastTransaction(transaction, this.network);

      logger.info(`Purchase transaction: ${broadcastResponse.txid}`);

      return {
        txid: broadcastResponse.txid,
        success: true
      };
    } catch (error) {
      logger.error(`Purchase artwork error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create DAO proposal
   */
  async createProposal({
    senderKey,
    title,
    description,
    fundingAmount,
    recipient,
    proposalType,
    ipfsHash,
    category,
    tribeBeneficiary
  }) {
    try {
      const [contractAddress, contractName] = this.daoGovernanceAddress.split('.');
      
      const txOptions = {
        contractAddress,
        contractName,
        functionName: 'create-proposal',
        functionArgs: [
          stringUtf8CV(title),
          stringUtf8CV(description),
          uintCV(fundingAmount),
          principalCV(recipient),
          stringAsciiCV(proposalType),
          stringAsciiCV(ipfsHash),
          stringAsciiCV(category),
          stringAsciiCV(tribeBeneficiary)
        ],
        senderKey,
        network: this.network,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow
      };

      const transaction = await makeContractCall(txOptions);
      const broadcastResponse = await broadcastTransaction(transaction, this.network);

      logger.info(`Create proposal transaction: ${broadcastResponse.txid}`);

      return {
        txid: broadcastResponse.txid,
        success: true
      };
    } catch (error) {
      logger.error(`Create proposal error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Vote on DAO proposal
   */
  async voteOnProposal({ senderKey, proposalId, voteYes }) {
    try {
      const [contractAddress, contractName] = this.daoGovernanceAddress.split('.');
      
      const txOptions = {
        contractAddress,
        contractName,
        functionName: 'vote-on-proposal',
        functionArgs: [
          uintCV(proposalId),
          voteYes ? trueCV() : falseCV()
        ],
        senderKey,
        network: this.network,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow
      };

      const transaction = await makeContractCall(txOptions);
      const broadcastResponse = await broadcastTransaction(transaction, this.network);

      logger.info(`Vote transaction: ${broadcastResponse.txid}`);

      return {
        txid: broadcastResponse.txid,
        success: true
      };
    } catch (error) {
      logger.error(`Vote error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Record NFT engagement for evolution
   */
  async recordEngagement({ senderKey, tokenId, engagementType }) {
    try {
      const [contractAddress, contractName] = this.nftEvolutionAddress.split('.');
      
      const functionMap = {
        'view': 'record-view',
        'like': 'record-like',
        'share': 'record-share',
        'comment': 'record-comment'
      };

      const txOptions = {
        contractAddress,
        contractName,
        functionName: functionMap[engagementType],
        functionArgs: [uintCV(tokenId)],
        senderKey,
        network: this.network,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow
      };

      const transaction = await makeContractCall(txOptions);
      const broadcastResponse = await broadcastTransaction(transaction, this.network);

      logger.info(`Record engagement transaction: ${broadcastResponse.txid}`);

      return {
        txid: broadcastResponse.txid,
        success: true
      };
    } catch (error) {
      logger.error(`Record engagement error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get token metadata from blockchain
   */
  async getTokenMetadata(tokenId) {
    try {
      const [contractAddress, contractName] = this.nftContractAddress.split('.');
      const apiUrl = this.network.coreApiUrl;
      
      const response = await fetch(
        `${apiUrl}/v2/contracts/call-read/${contractAddress}/${contractName}/get-token-metadata`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sender: contractAddress,
            arguments: [cvToHex(uintCV(tokenId))]
          })
        }
      );

      const data = await response.json();
      return cvToJSON(hexToCV(data.result));
    } catch (error) {
      logger.error(`Get token metadata error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get artist earnings from royalty splitter
   */
  async getArtistEarnings(artistAddress) {
    try {
      const [contractAddress, contractName] = this.royaltySplitterAddress.split('.');
      const apiUrl = this.network.coreApiUrl;
      
      const response = await fetch(
        `${apiUrl}/v2/contracts/call-read/${contractAddress}/${contractName}/get-artist-earnings`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sender: contractAddress,
            arguments: [cvToHex(principalCV(artistAddress))]
          })
        }
      );

      const data = await response.json();
      return cvToJSON(hexToCV(data.result));
    } catch (error) {
      logger.error(`Get artist earnings error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get DAO proposal details
   */
  async getProposal(proposalId) {
    try {
      const [contractAddress, contractName] = this.daoGovernanceAddress.split('.');
      const apiUrl = this.network.coreApiUrl;
      
      const response = await fetch(
        `${apiUrl}/v2/contracts/call-read/${contractAddress}/${contractName}/get-proposal`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sender: contractAddress,
            arguments: [cvToHex(uintCV(proposalId))]
          })
        }
      );

      const data = await response.json();
      return cvToJSON(hexToCV(data.result));
    } catch (error) {
      logger.error(`Get proposal error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get NFT evolution status
   */
  async getEvolutionStatus(tokenId) {
    try {
      const [contractAddress, contractName] = this.nftEvolutionAddress.split('.');
      const apiUrl = this.network.coreApiUrl;
      
      const response = await fetch(
        `${apiUrl}/v2/contracts/call-read/${contractAddress}/${contractName}/get-token-evolution`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sender: contractAddress,
            arguments: [cvToHex(uintCV(tokenId))]
          })
        }
      );

      const data = await response.json();
      return cvToJSON(hexToCV(data.result));
    } catch (error) {
      logger.error(`Get evolution status error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get transaction status
   */
  async getTransactionStatus(txid) {
    try {
      const apiUrl = this.network.coreApiUrl;
      const response = await fetch(`${apiUrl}/extended/v1/tx/${txid}`);
      const data = await response.json();
      
      return {
        txid: data.tx_id,
        status: data.tx_status,
        blockHeight: data.block_height,
        blockHash: data.block_hash,
        fee: data.fee_rate
      };
    } catch (error) {
      logger.error(`Get transaction status error: ${error.message}`);
      throw error;
    }
  }
}

export default new BlockchainService();
