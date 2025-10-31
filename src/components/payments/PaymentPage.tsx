import React from 'react'
import { MetaMaskPayment } from './MetaMaskPayment'
import { UPIPayment } from './UPIPayment'
import type { Campaign } from '../../types/payment'

interface Props {
  campaign: Campaign
}

export const PaymentPage: React.FC<Props> = ({ campaign }) => {
  const progressPercentage = (campaign.raised / campaign.goal) * 100

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-gray-100 p-6 rounded-lg mb-6">
        <h2 className="text-2xl font-bold mb-2">{campaign.title}</h2>
        <p className="text-gray-600 mb-4">{campaign.description}</p>
        
        <div className="mb-4">
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-blue-600 h-3 rounded-full transition-all duration-300" 
              style={{ width: `${Math.min(progressPercentage, 100)}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            {progressPercentage.toFixed(1)}% funded
          </p>
        </div>
        
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-sm text-gray-500">Goal</p>
            <p className="text-lg font-semibold">₹{campaign.goal.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Raised</p>
            <p className="text-lg font-semibold">₹{campaign.raised.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Remaining</p>
            <p className="text-lg font-semibold">₹{(campaign.goal - campaign.raised).toLocaleString()}</p>
          </div>
        </div>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        <MetaMaskPayment campaign={campaign} />
        <UPIPayment campaign={campaign} />
      </div>
    </div>
  )
}