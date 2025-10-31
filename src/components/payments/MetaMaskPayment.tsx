import React, { useState } from 'react'
import { useSDK } from '@metamask/sdk-react'
import { ethers } from 'ethers'
import { getContract } from '../../lib/web3'
import { useSupabase } from '../../hooks/useSupabase'
import type { Campaign } from '../../types/payment'

interface Props {
  campaign: Campaign
}

export const MetaMaskPayment: React.FC<Props> = ({ campaign }) => {
  const { sdk, connected, connecting, provider } = useSDK()
  const { storeTransaction } = useSupabase()
  const [donationAmount, setDonationAmount] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [transactionHash, setTransactionHash] = useState('')

  const connectWallet = async () => {
    try {
      await sdk?.connect()
    } catch (err) {
      console.warn('Failed to connect:', err)
    }
  }

  const handleDonation = async () => {
    if (!connected || !provider || !donationAmount) return
    
    try {
      setIsProcessing(true)
      
      // Check if donation exceeds goal
      const remaining = campaign.goal - campaign.raised
      const donationInWei = ethers.parseEther(donationAmount)
      const remainingInWei = ethers.parseEther((remaining / 100000).toString()) // Convert INR to ETH equivalent
      
      if (donationInWei > remainingInWei) {
        alert(`Donation exceeds campaign goal! Maximum: ${remaining / 100000} ETH`)
        setIsProcessing(false)
        return
      }

      // Create ethers provider
      const ethersProvider = new ethers.BrowserProvider(provider)
      const signer = await ethersProvider.getSigner()
      
      // Create contract instance
      const contract = await getContract(signer)
      
      // Send donation transaction
      const tx = await contract.donateToCampaign(campaign.id, {
        value: donationInWei,
        gasLimit: 300000
      })
      
      console.log('Transaction sent:', tx.hash)
      setTransactionHash(tx.hash)
      
      // Wait for confirmation
      await tx.wait()
      
      // Store transaction in Supabase
      await storeTransaction({
        campaignId: campaign.id,
        amount: donationAmount,
        currency: 'ETH',
        transactionHash: tx.hash,
        type: 'crypto',
        status: 'completed',
        donorAddress: await signer.getAddress()
      })
      
      alert('Donation successful!')
      setDonationAmount('')
      
    } catch (error) {
      console.error('Donation failed:', error)
      alert('Transaction failed: ' + (error as Error).message)
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4">Donate with MetaMask</h3>
      
      {!connected ? (
        <button 
          onClick={connectWallet} 
          disabled={connecting}
          className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 disabled:opacity-50"
        >
          {connecting ? 'Connecting...' : 'Connect MetaMask'}
        </button>
      ) : (
        <div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">
              Donation Amount (ETH)
            </label>
            <input
              type="number"
              value={donationAmount}
              onChange={(e) => setDonationAmount(e.target.value)}
              step="0.001"
              min="0.001"
              className="w-full border rounded px-3 py-2"
              placeholder="0.001"
            />
          </div>
          
          <button
            onClick={handleDonation}
            disabled={isProcessing || !donationAmount}
            className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {isProcessing ? 'Processing...' : 'Donate Now'}
          </button>
          
          {transactionHash && (
            <div className="mt-4 p-3 bg-green-100 rounded">
              <p className="text-sm">Transaction Hash:</p>
              <p className="text-xs font-mono break-all">{transactionHash}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}