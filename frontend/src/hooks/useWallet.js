import { useState, useEffect } from 'react';
import { showConnect } from '@stacks/connect';
import { AppConfig, UserSession } from '@stacks/connect';
import { toast } from 'react-toastify';

const appConfig = new AppConfig(['store_write', 'publish_data']);
const userSession = new UserSession({ appConfig });

export const useWallet = () => {
  const [address, setAddress] = useState(null);
  const [balance, setBalance] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check if wallet was previously connected
    if (userSession.isUserSignedIn()) {
      const userData = userSession.loadUserData();
      const userAddress = userData.profile.stxAddress.testnet;
      setAddress(userAddress);
      setIsConnected(true);
      fetchBalance(userAddress);
    }
  }, []);

  const connect = async () => {
    setIsLoading(true);
    
    try {
      showConnect({
        appDetails: {
          name: 'IndiG',
          icon: window.location.origin + '/logo.svg',
        },
        userSession,
        onFinish: () => {
          const userData = userSession.loadUserData();
          const userAddress = userData.profile.stxAddress.testnet;
          setAddress(userAddress);
          setIsConnected(true);
          fetchBalance(userAddress);
          toast.success('Wallet connected successfully!');
          setIsLoading(false);
        },
        onCancel: () => {
          toast.info('Wallet connection cancelled');
          setIsLoading(false);
        },
      });
    } catch (error) {
      console.error('Wallet connection error:', error);
      toast.error('Failed to connect wallet');
      setIsLoading(false);
    }
  };

  const disconnect = () => {
    setAddress(null);
    setBalance(0);
    setIsConnected(false);
    localStorage.removeItem('walletAddress');
    toast.info('Wallet disconnected');
  };

  const fetchBalance = async (walletAddress) => {
    try {
      const apiUrl = import.meta.env.VITE_STACKS_NETWORK === 'mainnet'
        ? 'https://api.hiro.so'
        : 'https://api.testnet.hiro.so';
      
      const response = await fetch(`${apiUrl}/extended/v1/address/${walletAddress}/balances`);
      const data = await response.json();
      
      // Convert microSTX to STX
      const stxBalance = parseInt(data.stx.balance) / 1000000;
      setBalance(stxBalance);
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  const refreshBalance = () => {
    if (address) {
      fetchBalance(address);
    }
  };

  return {
    address,
    balance,
    isConnected,
    isLoading,
    connect,
    disconnect,
    refreshBalance,
  };
};
