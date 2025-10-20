import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect() {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    this.socket = io(SOCKET_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket.id);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    // Re-attach all listeners
    this.listeners.forEach((callback, event) => {
      this.socket.on(event, callback);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  on(event, callback) {
    if (!this.socket) {
      this.connect();
    }

    this.listeners.set(event, callback);
    this.socket.on(event, callback);
  }

  off(event) {
    if (this.socket) {
      this.socket.off(event);
    }
    this.listeners.delete(event);
  }

  emit(event, data) {
    if (!this.socket) {
      this.connect();
    }
    this.socket.emit(event, data);
  }

  // Artwork subscriptions
  subscribeToArtwork(tokenId) {
    this.emit('subscribe-artwork', tokenId);
  }

  unsubscribeFromArtwork(tokenId) {
    this.emit('unsubscribe-artwork', tokenId);
  }

  // DAO subscriptions
  subscribeToDAO() {
    this.emit('subscribe-dao');
  }

  unsubscribeFromDAO() {
    this.emit('unsubscribe-dao');
  }

  // Event listeners
  onArtworkMinted(callback) {
    this.on('artwork-minted', callback);
  }

  onArtworkTransferred(callback) {
    this.on('artwork-transferred', callback);
  }

  onArtworkListed(callback) {
    this.on('artwork-listed', callback);
  }

  onArtworkSold(callback) {
    this.on('artwork-sold', callback);
  }

  onNFTEvolved(callback) {
    this.on('nft-evolved', callback);
  }

  onProposalCreated(callback) {
    this.on('proposal-created', callback);
  }

  onVoteCast(callback) {
    this.on('vote-cast', callback);
  }

  onProposalExecuted(callback) {
    this.on('proposal-executed', callback);
  }
}

const socketService = new SocketService();

export default socketService;
