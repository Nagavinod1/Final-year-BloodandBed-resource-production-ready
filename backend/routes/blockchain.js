const express = require('express');
const { Web3 } = require('web3');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Initialize Web3
const web3 = new Web3(process.env.BLOCKCHAIN_RPC_URL || 'http://localhost:8545');

// Smart contract ABI (simplified)
const contractABI = [
  {
    "inputs": [{"type": "string", "name": "_data"}],
    "name": "storeData",
    "outputs": [{"type": "bytes32", "name": ""}],
    "type": "function"
  },
  {
    "inputs": [{"type": "bytes32", "name": "_hash"}],
    "name": "verifyData",
    "outputs": [{"type": "bool", "name": ""}],
    "type": "function"
  }
];

const contract = new web3.eth.Contract(contractABI, process.env.CONTRACT_ADDRESS);

// Store data on blockchain
router.post('/store', auth, authorize('admin', 'hospital_staff', 'blood_staff'), async (req, res) => {
  try {
    const { data, type } = req.body; // type: 'bed', 'blood', 'booking'
    
    const account = web3.eth.accounts.privateKeyToAccount(process.env.PRIVATE_KEY);
    web3.eth.accounts.wallet.add(account);

    const dataString = JSON.stringify(data);
    const hash = web3.utils.keccak256(dataString);

    const tx = await contract.methods.storeData(dataString).send({
      from: account.address,
      gas: 200000
    });

    res.json({
      success: true,
      hash: hash,
      transactionHash: tx.transactionHash,
      blockNumber: tx.blockNumber
    });
  } catch (error) {
    res.status(500).json({ message: 'Blockchain storage failed', error: error.message });
  }
});

// Verify data on blockchain
router.post('/verify', auth, async (req, res) => {
  try {
    const { hash, data } = req.body;
    
    const dataString = JSON.stringify(data);
    const computedHash = web3.utils.keccak256(dataString);
    
    const isValid = await contract.methods.verifyData(hash).call();
    const hashMatches = hash === computedHash;

    res.json({
      isValid: isValid && hashMatches,
      onChain: isValid,
      hashMatches: hashMatches,
      computedHash: computedHash
    });
  } catch (error) {
    res.status(500).json({ message: 'Blockchain verification failed', error: error.message });
  }
});

// Get transaction details
router.get('/transaction/:hash', auth, async (req, res) => {
  try {
    const transaction = await web3.eth.getTransaction(req.params.hash);
    const receipt = await web3.eth.getTransactionReceipt(req.params.hash);
    
    res.json({
      transaction,
      receipt,
      confirmed: receipt.status === '0x1'
    });
  } catch (error) {
    res.status(500).json({ message: 'Transaction not found', error: error.message });
  }
});

// Get blockchain stats
router.get('/stats', auth, authorize('admin'), async (req, res) => {
  try {
    const blockNumber = await web3.eth.getBlockNumber();
    const gasPrice = await web3.eth.getGasPrice();
    const networkId = await web3.eth.net.getId();

    res.json({
      currentBlock: blockNumber,
      gasPrice: gasPrice.toString(),
      networkId: networkId.toString(),
      contractAddress: process.env.CONTRACT_ADDRESS
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get blockchain stats', error: error.message });
  }
});

module.exports = router;