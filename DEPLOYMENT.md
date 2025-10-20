# IndiG Deployment Guide

This guide walks you through deploying the complete IndiG platform to production.

## Prerequisites

- Node.js >= 18.x
- MongoDB >= 6.0
- Clarinet >= 1.7.0
- Stacks wallet with testnet/mainnet STX
- Pinata account for IPFS
- OpenAI API key

## 1. Smart Contract Deployment

### Setup Clarinet

```bash
cd contracts
clarinet integrate
```

### Deploy to Testnet

```bash
# Configure your deployer wallet
export DEPLOYER_MNEMONIC="your 24 word mnemonic here"

# Deploy contracts
clarinet deploy --testnet

# Note the deployed contract addresses
```

### Verify Deployment

```bash
# Check contract on Stacks Explorer
https://explorer.hiro.so/txid/YOUR_TX_ID?chain=testnet
```

### Update Contract Addresses

After deployment, update the following files with your contract addresses:

**backend/.env**
```env
NFT_CONTRACT_ADDRESS=ST1XXX.indig-nft
ROYALTY_SPLITTER_ADDRESS=ST1XXX.royalty-splitter
DAO_GOVERNANCE_ADDRESS=ST1XXX.dao-governance
NFT_EVOLUTION_ADDRESS=ST1XXX.nft-evolution
```

**frontend/.env**
```env
VITE_NFT_CONTRACT_ADDRESS=ST1XXX.indig-nft
VITE_ROYALTY_SPLITTER_ADDRESS=ST1XXX.royalty-splitter
VITE_DAO_GOVERNANCE_ADDRESS=ST1XXX.dao-governance
VITE_NFT_EVOLUTION_ADDRESS=ST1XXX.nft-evolution
```

## 2. Backend Deployment

### Local Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Start MongoDB
mongod --dbpath /path/to/data

# Run backend
npm run dev
```

### Production Deployment (Heroku)

```bash
# Login to Heroku
heroku login

# Create app
heroku create indig-api

# Add MongoDB addon
heroku addons:create mongolab:sandbox

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set STACKS_NETWORK=mainnet
heroku config:set NFT_CONTRACT_ADDRESS=ST1XXX.indig-nft
heroku config:set PINATA_API_KEY=your_key
heroku config:set OPENAI_API_KEY=your_key
# ... set all other variables

# Deploy
git push heroku main

# Check logs
heroku logs --tail
```

### Alternative: Docker Deployment

```bash
cd backend

# Build image
docker build -t indig-backend .

# Run container
docker run -d \
  -p 5000:5000 \
  --env-file .env \
  --name indig-backend \
  indig-backend

# Check logs
docker logs -f indig-backend
```

## 3. Frontend Deployment

### Build for Production

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with production API URL

# Build
npm run build
```

### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod

# Set environment variables in Vercel dashboard
# https://vercel.com/your-project/settings/environment-variables
```

### Deploy to Netlify

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod --dir=dist

# Set environment variables in Netlify dashboard
```

## 4. Database Setup

### MongoDB Atlas (Production)

1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a new cluster
3. Whitelist your IP addresses
4. Create database user
5. Get connection string
6. Update `MONGODB_URI` in backend .env

### Initialize Collections

```bash
# Connect to MongoDB
mongo "your-connection-string"

# Create indexes
use indig

db.artworks.createIndex({ "geoProvenance.coordinates": "2dsphere" })
db.artworks.createIndex({ tribe: 1, region: 1 })
db.artworks.createIndex({ artistAddress: 1 })
db.artworks.createIndex({ "marketplace.listed": 1, "marketplace.price": 1 })
db.artworks.createIndex({ "engagement.totalEngagement": -1 })
```

## 5. IPFS Configuration

### Pinata Setup

1. Create account at https://pinata.cloud
2. Generate API keys
3. Update backend .env:
   ```env
   PINATA_API_KEY=your_api_key
   PINATA_SECRET_KEY=your_secret_key
   PINATA_JWT=your_jwt_token
   ```

### Test IPFS Upload

```bash
cd backend
node -e "
const ipfs = require('./src/services/ipfs.service.js');
ipfs.default.testAuthentication().then(console.log);
"
```

## 6. AI Service Configuration

### OpenAI Setup

1. Get API key from https://platform.openai.com
2. Update backend .env:
   ```env
   OPENAI_API_KEY=sk-your-key-here
   OPENAI_MODEL=gpt-4-turbo-preview
   ```

### Cultural Dataset

Create `backend/data/indigenous-cultural-dataset.json`:

```json
{
  "tribes": [
    {
      "name": "Yanomami",
      "description": "Indigenous people of the Amazon rainforest",
      "region": "Amazon",
      "language": "Yanomami",
      "population": 35000
    }
  ],
  "regions": [
    {
      "name": "Amazon Rainforest",
      "description": "Largest tropical rainforest in the world",
      "countries": ["Brazil", "Peru", "Colombia"]
    }
  ]
}
```

## 7. Blockchain Listener Setup

### Chainhook Configuration

```bash
# Install Chainhook
cargo install chainhook

# Configure
cat > chainhook-config.toml << EOF
[storage]
working_dir = "chainhook-data"

[http_api]
http_port = 20456

[[predicates]]
name = "indig-nft-events"
network = "testnet"
contract = "ST1XXX.indig-nft"
EOF

# Start Chainhook
chainhook service start --config-path=chainhook-config.toml
```

### Start Listener

```bash
cd backend
npm run listener
```

## 8. Post-Deployment Verification

### Health Checks

```bash
# Backend health
curl https://api.indig.art/health

# Frontend
curl https://indig.art

# Smart contracts
curl https://api.testnet.hiro.so/v2/contracts/interface/ST1XXX/indig-nft
```

### Test Transactions

1. Connect wallet on frontend
2. Create test artwork
3. Mint NFT
4. Verify on Stacks Explorer
5. Check IPFS metadata
6. Test marketplace listing
7. Test DAO proposal creation

## 9. Monitoring & Logging

### Backend Logs

```bash
# View logs
tail -f backend/logs/combined.log
tail -f backend/logs/error.log

# Production (Heroku)
heroku logs --tail --app indig-api
```

### Smart Contract Events

Monitor contract events on Stacks Explorer:
```
https://explorer.hiro.so/address/ST1XXX.indig-nft?chain=testnet
```

## 10. Security Checklist

- [ ] All API keys stored in environment variables
- [ ] MongoDB authentication enabled
- [ ] CORS configured for production domains
- [ ] Rate limiting enabled
- [ ] HTTPS enforced
- [ ] Smart contracts audited
- [ ] Wallet private keys secured
- [ ] Regular backups configured

## 11. Maintenance

### Update Smart Contracts

```bash
# Deploy new version
cd contracts
clarinet deploy --testnet

# Update frontend/backend with new addresses
```

### Database Backups

```bash
# MongoDB backup
mongodump --uri="your-connection-string" --out=/backup/$(date +%Y%m%d)

# Restore
mongorestore --uri="your-connection-string" /backup/20241015
```

### Update Dependencies

```bash
# Backend
cd backend
npm update
npm audit fix

# Frontend
cd frontend
npm update
npm audit fix
```

## 12. Troubleshooting

### Contract Deployment Fails

- Check STX balance for gas fees
- Verify Clarinet configuration
- Check network connectivity
- Review contract syntax

### IPFS Upload Fails

- Verify Pinata API keys
- Check file size limits
- Test authentication endpoint

### MongoDB Connection Issues

- Verify connection string
- Check IP whitelist
- Confirm database user credentials

### Frontend Build Errors

- Clear node_modules and reinstall
- Check environment variables
- Verify API endpoints

## Support

- Documentation: https://docs.indig.art
- Discord: https://discord.gg/indig
- GitHub Issues: https://github.com/indig/platform/issues

---

**IndiG Platform** - Empowering Indigenous Art through Decentralized Innovation
