# IndiG Quick Start Guide

Get IndiG running locally in under 10 minutes!

## Prerequisites

- Node.js 18+ installed
- MongoDB installed and running
- Git installed

## Step 1: Clone Repository

```bash
git clone https://github.com/indig/platform.git
cd IndiG
```

## Step 2: Install Dependencies

```bash
npm run install:all
```

This installs dependencies for both backend and frontend.

## Step 3: Configure Environment

### Backend Configuration

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your settings:

```env
# Minimum required configuration
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/indig

# Optional: Add these for full functionality
PINATA_API_KEY=your_pinata_key
OPENAI_API_KEY=your_openai_key
```

### Frontend Configuration

```bash
cd ../frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_STACKS_NETWORK=testnet
```

## Step 4: Start MongoDB

```bash
# On macOS with Homebrew
brew services start mongodb-community

# On Linux
sudo systemctl start mongod

# On Windows
net start MongoDB
```

## Step 5: Start Development Servers

Open two terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

## Step 6: Access the Application

Open your browser and navigate to:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/health

## Step 7: (Optional) Deploy Smart Contracts

If you want to test blockchain features:

```bash
# Install Clarinet
brew install clarinet  # macOS
# or download from https://github.com/hirosystems/clarinet

# Deploy to testnet
cd contracts
clarinet integrate
clarinet deploy --testnet
```

## Common Issues

### Port Already in Use

If port 3000 or 5000 is already in use:

```bash
# Find and kill the process
# macOS/Linux
lsof -ti:3000 | xargs kill -9
lsof -ti:5000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### MongoDB Connection Error

Ensure MongoDB is running:

```bash
# Check status
# macOS
brew services list | grep mongodb

# Linux
sudo systemctl status mongod

# Windows
sc query MongoDB
```

### Module Not Found

Clear node_modules and reinstall:

```bash
rm -rf node_modules package-lock.json
npm install
```

## Next Steps

### 1. Create Test Data

Visit http://localhost:3000 and:
- Connect your Stacks wallet (testnet)
- Create a test artwork
- Explore the GeoMap

### 2. Explore Features

- **Explore Page**: Browse artworks
- **GeoMap**: View 3D globe with artwork locations
- **Create**: Upload and mint artwork
- **DAO**: View governance proposals
- **Marketplace**: Buy/sell artworks

### 3. Test Blockchain Integration

Get testnet STX from faucet:
- Visit: https://explorer.hiro.so/sandbox/faucet?chain=testnet
- Enter your wallet address
- Request testnet STX

### 4. Enable AI Features

Add OpenAI API key to `backend/.env`:
```env
OPENAI_API_KEY=sk-your-key-here
```

Restart backend to enable AI story generation.

### 5. Enable IPFS

Sign up for Pinata:
- Visit: https://pinata.cloud
- Get API keys
- Add to `backend/.env`:

```env
PINATA_API_KEY=your_api_key
PINATA_SECRET_KEY=your_secret_key
```

## Docker Quick Start (Alternative)

If you prefer Docker:

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Access:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- MongoDB: localhost:27017

## Development Workflow

### Making Changes

1. **Backend changes**: Auto-reload with nodemon
2. **Frontend changes**: Hot module replacement (HMR)
3. **Smart contracts**: Run `clarinet test` after changes

### Running Tests

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# Smart contract tests
cd contracts
clarinet test
```

### Debugging

Enable debug logs:

```bash
# Backend
LOG_LEVEL=debug npm run dev

# Frontend
VITE_DEBUG=true npm run dev
```

## Useful Commands

```bash
# Install all dependencies
npm run install:all

# Start both servers
npm run dev

# Build for production
npm run build

# Run all tests
npm test

# Deploy contracts to testnet
npm run deploy:testnet
```

## Getting Help

- **Documentation**: See README.md and ARCHITECTURE.md
- **Issues**: https://github.com/indig/platform/issues
- **Discord**: https://discord.gg/indig
- **Email**: hello@indig.art

## What's Next?

- Read [ARCHITECTURE.md](./ARCHITECTURE.md) to understand the system
- Check [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment
- See [CONTRIBUTING.md](./CONTRIBUTING.md) to contribute

---

**Congratulations!** 🎉 You now have IndiG running locally!

Start exploring indigenous art on the blockchain! 🎨✨
