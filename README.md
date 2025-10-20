# IndiG — Empowering Indigenous Art through Decentralized Innovation

![IndiG Logo](./frontend/public/logo.svg)

## 🌟 Vision

IndiG redefines how indigenous artists from Latin America preserve cultural heritage and monetize art through blockchain technology. Built on Stacks blockchain (anchored to Bitcoin), IndiG transforms every artistic creation into a living cultural artifact—secured, authenticated, and enhanced by AI storytelling.

## 🏗️ Architecture

### Blockchain Layer (Stacks/Bitcoin)
- **indig-nft.clar** - SIP-009 NFT implementation with GeoNFT metadata
- **royalty-splitter.clar** - Automated 90/5/5 royalty distribution
- **dao-governance.clar** - SIP-010 token-based DAO voting
- **nft-evolution.clar** - Dynamic NFT evolution based on engagement

### Backend (Node.js)
- REST API with Express
- Stacks.js SDK integration
- MongoDB for metadata caching
- IPFS/Gaia storage management
- Chainhook blockchain listener
- AI story generation engine

### Frontend (React)
- React Bits animations (Silk background)
- Three.js + Globe.gl for 3D geo-visualization
- Hiro/Leather wallet integration
- Tailwind CSS + Framer Motion
- Bilingual UI (English/Spanish)

## 🚀 Quick Start

### Prerequisites
```bash
node >= 18.x
npm >= 9.x
clarinet >= 1.7.0
mongodb >= 6.0
```

### Installation

1. **Clone and Install**
```bash
git clone <repo-url>
cd IndiG
npm run install:all
```

2. **Configure Environment**
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Edit .env files with your credentials
```

3. **Deploy Smart Contracts**
```bash
cd contracts
clarinet integrate
# Deploy to testnet
clarinet deploy --testnet
```

4. **Start Development**
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev

# Terminal 3 - Blockchain Listener
cd backend
npm run listener
```

## 📁 Project Structure

```
IndiG/
├── contracts/              # Clarity smart contracts
│   ├── indig-nft.clar
│   ├── royalty-splitter.clar
│   ├── dao-governance.clar
│   ├── nft-evolution.clar
│   ├── Clarinet.toml
│   └── tests/
├── backend/               # Node.js API
│   ├── src/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── models/
│   │   ├── middleware/
│   │   └── utils/
│   ├── package.json
│   └── .env.example
├── frontend/              # React application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   └── .env.example
└── README.md
```

## 🔗 Blockchain Integration

### Smart Contract Deployment (Testnet)
- **Network**: Stacks Testnet
- **Explorer**: https://explorer.hiro.so/?chain=testnet

### Key Features
1. **GeoNFT Minting** - Artwork + GPS coordinates + cultural metadata
2. **Atomic Royalty Splits** - 90% artist, 5% DAO, 5% conservation
3. **DAO Governance** - Community voting on cultural initiatives
4. **Dynamic Evolution** - NFTs evolve based on engagement metrics

## 🎨 Frontend Features

- **3D Globe Visualization** - Explore art origins on interactive map
- **AI Cultural Stories** - Multilingual narratives for each artwork
- **Wallet Integration** - Seamless Hiro/Leather wallet connection
- **Real-time Royalties** - Live tracking of artist earnings
- **Animated UI** - React Bits Silk background + Framer Motion

## 🤖 AI Story Engine

Powered by OpenAI/Hugging Face APIs with indigenous cultural datasets:
- Input: Artwork image + tribe metadata + symbolic labels
- Output: Multilingual stories (Spanish, English, native languages)
- Storage: IPFS metadata attached to NFT

## 🏛️ DAO Governance

- **Token**: INDG (SIP-010 fungible token)
- **Voting Power**: Proportional to token holdings
- **Treasury**: 5% of all sales
- **Proposals**: Cultural festivals, education, preservation projects

## 📊 Technology Stack

| Layer | Technology |
|-------|-----------|
| Blockchain | Stacks (Clarity) + Bitcoin |
| Smart Contracts | SIP-009, SIP-010 standards |
| Backend | Node.js, Express, MongoDB |
| Frontend | React, Tailwind, Three.js |
| Storage | IPFS (Pinata), Gaia |
| AI | OpenAI API, LangChain |
| Wallet | Hiro, Leather |
| Monitoring | Chainhook |

## 🧪 Testing

```bash
# Smart Contract Tests
cd contracts
clarinet test

# Backend Tests
cd backend
npm test

# Frontend Tests
cd frontend
npm test

# E2E Tests
npm run test:e2e
```

## 📦 Deployment

### Testnet Deployment
```bash
npm run deploy:testnet
```

### Mainnet Deployment
```bash
npm run deploy:mainnet
```

## 🎯 Key Outcomes

- ✅ **Empowerment** - Artists earn lifetime royalties
- ✅ **Preservation** - Cultural knowledge on Bitcoin's security layer
- ✅ **Innovation** - AI + Clarity = immutable cultural narratives
- ✅ **Sustainability** - DAO reinvests in heritage survival

## 📝 License

MIT License - See LICENSE file for details

## 🤝 Contributing

We welcome contributions! Please see CONTRIBUTING.md for guidelines.

## 📧 Contact

- Website: https://indig.art
- Twitter: @IndiGArt
- Discord: discord.gg/indig

---

**IndiG** - Not just an NFT marketplace, but a decentralized cultural movement.
