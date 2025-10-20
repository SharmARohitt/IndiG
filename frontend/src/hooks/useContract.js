import { useState } from 'react';
import { 
  makeContractCall, 
  broadcastTransaction,
  AnchorMode,
  PostConditionMode,
  uintCV,
  stringAsciiCV,
  principalCV,
  bufferCV,
  trueCV,
  falseCV,
} from '@stacks/transactions';
import { StacksTestnet, StacksMainnet } from '@stacks/network';
import { toast } from 'react-toastify';

export const useContract = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [txId, setTxId] = useState(null);

  const network = import.meta.env.VITE_STACKS_NETWORK === 'mainnet'
    ? new StacksMainnet()
    : new StacksTestnet();

  const getContractAddress = (contractName) => {
    const contracts = {
      nft: import.meta.env.VITE_NFT_CONTRACT_ADDRESS,
      royaltySplitter: import.meta.env.VITE_ROYALTY_SPLITTER_ADDRESS,
      dao: import.meta.env.VITE_DAO_GOVERNANCE_ADDRESS,
      evolution: import.meta.env.VITE_NFT_EVOLUTION_ADDRESS,
    };
    return contracts[contractName]?.split('.') || [];
  };

  const mintArtwork = async ({ 
    senderKey, 
    uri, 
    tribe, 
    region, 
    latitude, 
    longitude, 
    culturalStoryHash 
  }) => {
    setIsLoading(true);
    
    try {
      const [contractAddress, contractName] = getContractAddress('nft');
      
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
          bufferCV(Buffer.from(culturalStoryHash, 'hex')),
        ],
        senderKey,
        network,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow,
      };

      const transaction = await makeContractCall(txOptions);
      const broadcastResponse = await broadcastTransaction(transaction, network);
      
      setTxId(broadcastResponse.txid);
      toast.success('Artwork minted successfully!');
      
      return {
        success: true,
        txid: broadcastResponse.txid,
      };
    } catch (error) {
      console.error('Mint error:', error);
      toast.error('Failed to mint artwork');
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const listArtwork = async ({ senderKey, tokenId, price }) => {
    setIsLoading(true);
    
    try {
      const [contractAddress, contractName] = getContractAddress('nft');
      
      const txOptions = {
        contractAddress,
        contractName,
        functionName: 'list-for-sale',
        functionArgs: [
          uintCV(tokenId),
          uintCV(price),
        ],
        senderKey,
        network,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow,
      };

      const transaction = await makeContractCall(txOptions);
      const broadcastResponse = await broadcastTransaction(transaction, network);
      
      setTxId(broadcastResponse.txid);
      toast.success('Artwork listed for sale!');
      
      return {
        success: true,
        txid: broadcastResponse.txid,
      };
    } catch (error) {
      console.error('List error:', error);
      toast.error('Failed to list artwork');
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const purchaseArtwork = async ({ senderKey, tokenId }) => {
    setIsLoading(true);
    
    try {
      const [contractAddress, contractName] = getContractAddress('nft');
      
      const txOptions = {
        contractAddress,
        contractName,
        functionName: 'purchase-artwork',
        functionArgs: [uintCV(tokenId)],
        senderKey,
        network,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow,
      };

      const transaction = await makeContractCall(txOptions);
      const broadcastResponse = await broadcastTransaction(transaction, network);
      
      setTxId(broadcastResponse.txid);
      toast.success('Artwork purchased successfully!');
      
      return {
        success: true,
        txid: broadcastResponse.txid,
      };
    } catch (error) {
      console.error('Purchase error:', error);
      toast.error('Failed to purchase artwork');
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const voteOnProposal = async ({ senderKey, proposalId, voteYes }) => {
    setIsLoading(true);
    
    try {
      const [contractAddress, contractName] = getContractAddress('dao');
      
      const txOptions = {
        contractAddress,
        contractName,
        functionName: 'vote-on-proposal',
        functionArgs: [
          uintCV(proposalId),
          voteYes ? trueCV() : falseCV(),
        ],
        senderKey,
        network,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow,
      };

      const transaction = await makeContractCall(txOptions);
      const broadcastResponse = await broadcastTransaction(transaction, network);
      
      setTxId(broadcastResponse.txid);
      toast.success('Vote cast successfully!');
      
      return {
        success: true,
        txid: broadcastResponse.txid,
      };
    } catch (error) {
      console.error('Vote error:', error);
      toast.error('Failed to cast vote');
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const getTransactionStatus = async (transactionId) => {
    try {
      const apiUrl = network.coreApiUrl;
      const response = await fetch(`${apiUrl}/extended/v1/tx/${transactionId}`);
      const data = await response.json();
      
      return {
        status: data.tx_status,
        blockHeight: data.block_height,
        success: data.tx_status === 'success',
      };
    } catch (error) {
      console.error('Error fetching transaction status:', error);
      return null;
    }
  };

  return {
    isLoading,
    txId,
    mintArtwork,
    listArtwork,
    purchaseArtwork,
    voteOnProposal,
    getTransactionStatus,
  };
};
