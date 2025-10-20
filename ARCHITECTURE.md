# IndiG Platform Architecture

## System Overview

IndiG is a decentralized platform for indigenous art NFTs built on Stacks blockchain, featuring AI-powered cultural storytelling, geographic provenance tracking, and automated royalty distribution.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend Layer                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  React + Vite + TailwindCSS + Framer Motion              │  │
│  │  - Wallet Integration (Hiro/Leather)                     │  │
│  │  - 3D Globe Visualization (Globe.gl + Three.js)          │  │
│  │  - Real-time Updates (Socket.io)                         │  │
│  │  - State Management (Zustand)                            │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓ ↑
                         HTTPS / WSS
                              ↓ ↑
┌─────────────────────────────────────────────────────────────────┐
│                         Backend Layer                            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Node.js + Express REST API                              │  │
│  │  - Authentication & Authorization                        │  │
│  │  - File Upload & Processing (Multer)                     │  │
│  │  - Rate Limiting & Security (Helmet)                     │  │
│  │  - WebSocket Server (Socket.io)                          │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ↓ ↑                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Services Layer                                          │  │
│  │  - Blockchain Service (Stacks.js SDK)                    │  │
│  │  - IPFS Service (Pinata SDK)                             │  │
│  │  - AI Story Service (OpenAI API)                         │  │
│  │  - Chainhook Listener (Event Monitoring)                 │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓ ↑
                    ┌─────────┴─────────┐
                    ↓                   ↓
┌──────────────────────────┐  ┌──────────────────────────┐
│   Database Layer         │  │   Storage Layer          │
│  ┌────────────────────┐  │  │  ┌────────────────────┐  │
│  │  MongoDB           │  │  │  │  IPFS (Pinata)     │  │
│  │  - Artworks        │  │  │  │  - Images          │  │
│  │  - Artists         │  │  │  │  - Metadata JSON   │  │
│  │  - Proposals       │  │  │  └────────────────────┘  │
│  │  - Transactions    │  │  │  ┌────────────────────┐  │
│  └────────────────────┘  │  │  │  Gaia Storage      │  │
└──────────────────────────┘  │  │  - User Data       │  │
                              │  └────────────────────┘  │
                              └──────────────────────────┘
                              ↓ ↑
┌─────────────────────────────────────────────────────────────────┐
│                    Blockchain Layer (Stacks)                     │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Smart Contracts (Clarity)                               │  │
│  │  ┌────────────────┐  ┌────────────────┐                 │  │
│  │  │ indig-nft.clar │  │ royalty-       │                 │  │
│  │  │ (SIP-009 NFT)  │  │ splitter.clar  │                 │  │
│  │  │ - Mint         │  │ - 90/5/5 Split │                 │  │
│  │  │ - Transfer     │  │ - Auto Payment │                 │  │
│  │  │ - Metadata     │  │ - Tracking     │                 │  │
│  │  └────────────────┘  └────────────────┘                 │  │
│  │  ┌────────────────┐  ┌────────────────┐                 │  │
│  │  │ dao-governance │  │ nft-evolution  │                 │  │
│  │  │ .clar          │  │ .clar          │                 │  │
│  │  │ (SIP-010 Token)│  │ - Engagement   │                 │  │
│  │  │ - Proposals    │  │ - Level System │                 │  │
│  │  │ - Voting       │  │ - URI Updates  │                 │  │
│  │  │ - Treasury     │  │ - Triggers     │                 │  │
│  │  └────────────────┘  └────────────────┘                 │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ↓ ↑                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Bitcoin Blockchain (Security Anchor)                    │  │
│  │  - Proof of Transfer (PoX)                               │  │
│  │  - Immutable Transaction History                         │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓ ↑
┌─────────────────────────────────────────────────────────────────┐
│                    External Services                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ OpenAI API   │  │ Hiro API     │  │ Chainhook    │          │
│  │ - Story Gen  │  │ - Blockchain │  │ - Events     │          │
│  │ - Image AI   │  │ - Explorer   │  │ - Webhooks   │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
```

## Component Details

### 1. Smart Contracts (Clarity)

#### indig-nft.clar
- **Purpose**: Core NFT contract implementing SIP-009 standard
- **Key Functions**:
  - `mint-artwork`: Create new GeoNFT with cultural metadata
  - `transfer`: Transfer ownership with automatic royalty execution
  - `list-for-sale`: List NFT on marketplace
  - `purchase-artwork`: Buy NFT with atomic payment
- **Data Structures**:
  - `token-metadata`: Artist, URI, tribe, region, GPS coordinates
  - `token-royalties`: Percentage splits for artist/DAO/conservation
  - `artist-profiles`: Artist verification and statistics

#### royalty-splitter.clar
- **Purpose**: Automated royalty distribution
- **Key Functions**:
  - `split-royalty`: Execute 90/5/5 payment split
  - `calculate-split`: Preview royalty amounts
  - `update-royalty-config`: Modify split percentages
- **Features**:
  - Atomic transactions (all-or-nothing)
  - Transparent on-chain tracking
  - Configurable per contract

#### dao-governance.clar
- **Purpose**: Community governance with INDG token
- **Key Functions**:
  - `create-proposal`: Submit funding proposals
  - `vote-on-proposal`: Cast weighted votes
  - `execute-proposal`: Execute passed proposals
  - `mint-tokens`: Reward engagement
- **Governance Parameters**:
  - Proposal duration: 1440 blocks (~10 days)
  - Quorum: 20% of total supply
  - Min threshold: 1000 INDG to propose

#### nft-evolution.clar
- **Purpose**: Dynamic NFT evolution based on engagement
- **Key Functions**:
  - `record-view/like/share/comment`: Track engagement
  - `check-evolution-trigger`: Auto-evolve at thresholds
  - `evolve-nft`: Update NFT level and URI
- **Evolution Levels**:
  - Bronze: 100 points
  - Silver: 500 points
  - Gold: 1000 points
  - Platinum: 5000 points

### 2. Backend Services

#### Blockchain Service
```javascript
// Key responsibilities
- Contract interaction via Stacks.js
- Transaction broadcasting
- Event monitoring
- Balance queries
- Post-condition validation
```

#### IPFS Service
```javascript
// Key responsibilities
- Image upload to Pinata
- Metadata JSON creation
- NFT metadata structure (ERC-721 compatible)
- Pin management
- Gateway URL generation
```

#### AI Story Service
```javascript
// Key responsibilities
- Cultural story generation (GPT-4)
- Image analysis (GPT-4 Vision)
- Multilingual translation
- Symbol extraction
- Context loading from cultural dataset
```

#### Chainhook Listener
```javascript
// Key responsibilities
- Real-time blockchain event monitoring
- Contract event parsing
- Database synchronization
- WebSocket notifications
```

### 3. Frontend Architecture

#### Component Structure
```
src/
├── components/
│   ├── animations/
│   │   └── SilkBackground.jsx    # Canvas particle animation
│   ├── layout/
│   │   ├── Navbar.jsx             # Navigation with wallet
│   │   └── Footer.jsx             # Footer with links
│   └── shared/
│       ├── ArtworkCard.jsx
│       ├── LoadingSpinner.jsx
│       └── Modal.jsx
├── pages/
│   ├── Home.jsx                   # Landing page
│   ├── Explore.jsx                # Browse artworks
│   ├── GeoMap.jsx                 # 3D globe visualization
│   ├── CreateArtwork.jsx          # Upload & mint
│   ├── ArtworkDetail.jsx          # NFT details
│   ├── ArtistProfile.jsx          # Artist page
│   ├── DAO.jsx                    # Governance
│   └── Marketplace.jsx            # Buy/sell
├── hooks/
│   ├── useWallet.js               # Stacks wallet integration
│   ├── useContract.js             # Contract interactions
│   └── useIPFS.js                 # IPFS operations
├── services/
│   ├── api.js                     # Backend API client
│   ├── blockchain.js              # Blockchain utilities
│   └── socket.js                  # WebSocket client
└── store/
    ├── walletStore.js             # Wallet state (Zustand)
    ├── artworkStore.js            # Artwork cache
    └── daoStore.js                # DAO state
```

#### State Management (Zustand)
```javascript
// Wallet Store
{
  address: string | null,
  balance: number,
  isConnected: boolean,
  connect: () => Promise<void>,
  disconnect: () => void
}

// Artwork Store
{
  artworks: Artwork[],
  selectedArtwork: Artwork | null,
  filters: FilterState,
  fetchArtworks: () => Promise<void>,
  setFilters: (filters) => void
}
```

### 4. Data Flow

#### Artwork Creation Flow
```
1. Artist uploads image → Frontend
2. Image sent to backend → Backend API
3. AI generates story → OpenAI API
4. Image uploaded to IPFS → Pinata
5. Metadata created & uploaded → IPFS
6. Mint transaction created → Stacks.js
7. User signs transaction → Wallet
8. Transaction broadcast → Stacks Network
9. Confirmation received → Chainhook
10. Database updated → MongoDB
11. UI updated → WebSocket → Frontend
```

#### Purchase Flow
```
1. Buyer clicks "Buy Now" → Frontend
2. Price & post-conditions validated → Backend
3. Purchase transaction created → Stacks.js
4. User signs transaction → Wallet
5. Transaction broadcast → Stacks Network
6. Royalty split executed → royalty-splitter.clar
   - 90% → Artist wallet
   - 5% → DAO treasury
   - 5% → Conservation vault
7. NFT ownership transferred → indig-nft.clar
8. Confirmation received → Chainhook
9. Database updated → MongoDB
10. Engagement recorded → nft-evolution.clar
11. UI updated → WebSocket → Frontend
```

#### DAO Proposal Flow
```
1. User creates proposal → Frontend
2. Validation (min 1000 INDG) → Backend
3. Proposal transaction created → Stacks.js
4. User signs transaction → Wallet
5. Transaction broadcast → Stacks Network
6. Proposal stored on-chain → dao-governance.clar
7. Voting period starts (10 days)
8. Community votes → Multiple transactions
9. Voting period ends
10. If passed & quorum met → execute-proposal
11. Funds transferred → Recipient
12. Treasury updated → dao-governance.clar
```

## Security Architecture

### Smart Contract Security
- **Clarity Language**: Decidable, no reentrancy attacks
- **Post-conditions**: Transaction validation before execution
- **Read-only functions**: No state modification
- **Access control**: Owner-only admin functions
- **Atomic operations**: All-or-nothing transactions

### Backend Security
- **Helmet.js**: HTTP security headers
- **Rate limiting**: Prevent API abuse
- **CORS**: Restricted origins
- **Input validation**: Joi schemas
- **JWT authentication**: Secure API access
- **Environment variables**: No hardcoded secrets

### Frontend Security
- **HTTPS only**: Encrypted communication
- **Content Security Policy**: XSS prevention
- **Wallet integration**: Non-custodial (user controls keys)
- **Input sanitization**: Prevent injection attacks

## Performance Optimization

### Frontend
- **Code splitting**: Route-based lazy loading
- **Image optimization**: WebP format, lazy loading
- **Caching**: React Query for API responses
- **Bundle size**: Tree shaking, minification
- **CDN**: Static assets served from edge

### Backend
- **Database indexing**: Optimized queries
- **Connection pooling**: MongoDB connections
- **Caching**: Redis for frequent reads
- **Compression**: Gzip responses
- **Rate limiting**: Prevent overload

### Blockchain
- **Batch operations**: Multiple actions in one transaction
- **Gas optimization**: Efficient Clarity code
- **Read-only calls**: No transaction fees for queries

## Scalability

### Horizontal Scaling
- **Backend**: Multiple Node.js instances behind load balancer
- **Database**: MongoDB replica sets
- **IPFS**: Distributed storage, multiple gateways
- **Frontend**: CDN distribution

### Vertical Scaling
- **Database**: Increase MongoDB resources
- **Backend**: Increase server capacity
- **Caching**: Redis cluster for high throughput

## Monitoring & Observability

### Metrics
- Transaction success rate
- API response times
- Database query performance
- IPFS upload/download speeds
- Smart contract gas usage

### Logging
- Winston for structured logging
- Error tracking (Sentry)
- Blockchain event logs
- User activity logs

### Alerts
- Failed transactions
- High error rates
- Database connection issues
- IPFS upload failures
- Smart contract events

## Disaster Recovery

### Backups
- **MongoDB**: Daily automated backups
- **IPFS**: Redundant pinning across providers
- **Smart Contracts**: Immutable on blockchain
- **Code**: Git version control

### Recovery Procedures
1. Database restore from backup
2. Re-pin IPFS content if needed
3. Redeploy backend/frontend from Git
4. Smart contracts cannot be modified (deploy new version)

---

**IndiG Platform** - Built for resilience, security, and cultural preservation
