# Healthcare Platform Setup Instructions

## Prerequisites
- Node.js 18+ 
- Python 3.11+
- Docker & Docker Compose
- MongoDB (if running locally)

## Quick Start with Docker

1. **Clone and navigate to project:**
   ```bash
   cd "Final drafted"
   ```

2. **Install all dependencies:**
   ```bash
   npm run install-all
   ```

3. **Start all services with Docker:**
   ```bash
   docker-compose up -d
   ```

4. **Deploy smart contracts:**
   ```bash
   npm run deploy-contracts
   ```

## Manual Setup (Development)

### Backend Setup
```bash
cd backend
npm install
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### AI Service Setup
```bash
cd ai-service
pip install -r requirements.txt
python main.py
```

### Blockchain Setup
```bash
cd blockchain
npm install
npx hardhat node
# In another terminal:
npx hardhat run scripts/deploy.js --network localhost
```

## Access Points
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- AI Service: http://localhost:8000
- Blockchain: http://localhost:8545

## Default Login Credentials
- Email: admin@hospital.com
- Password: password123

## Features Available
✅ Real-time bed availability tracking
✅ Blood inventory management  
✅ User authentication & authorization
✅ AI-powered emergency assessment
✅ Blockchain data verification
✅ Socket.IO real-time updates
✅ Multi-role access control
✅ Responsive dashboard
✅ Docker containerization

## Architecture
- **Frontend**: React + Vite + Tailwind CSS + Redux
- **Backend**: Node.js + Express + MongoDB + Socket.IO
- **AI Service**: Python + FastAPI
- **Blockchain**: Solidity + Hardhat + OpenZeppelin
- **Database**: MongoDB
- **Real-time**: Socket.IO
- **Containerization**: Docker Compose

## Next Steps
1. Customize hospital data in MongoDB
2. Configure blockchain network settings
3. Implement additional AI models
4. Add more real-time features
5. Deploy to production environment