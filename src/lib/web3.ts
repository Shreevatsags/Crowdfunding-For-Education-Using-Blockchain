import { ethers } from 'ethers'

// Your contract details - UPDATE THESE!
export const CONTRACT_ADDRESS = "0x..." // Your deployed contract address
export const CONTRACT_ABI = [
  // Your contract ABI goes here
  {
    "inputs": [{"internalType": "uint256", "name": "_id", "type": "uint256"}],
    "name": "donateToCampaign",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  // ... rest of your contract ABI
]

export const getContract = async (signer: ethers.Signer) => {
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)
}