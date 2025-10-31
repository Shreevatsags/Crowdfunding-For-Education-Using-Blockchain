import React, { useState } from 'react'
import QRCode from 'qrcode'
import { useSupabase } from '../../hooks/useSupabase'
import type { Campaign } from '../../types/payment'

interface Props {
  campaign: Campaign
}

export const UPIPayment: React.FC<Props> = ({ campaign }) => {
  const { storeTransaction } = useSupabase()
  const [donationAmount, setDonationAmount] = useState('')
  const [showQR, setShowQR] = useState(false)
  const [qrCodeImage, setQrCodeImage] = useState('')
  const [paymentId, setPaymentId] = useState('')

  const generateUPILink = (amount: string) => {
    const newPaymentId = `EDU${campaign.id}${Date.now()}`
    setPaymentId(newPaymentId)
    
    return `upi://pay?pa=${campaign.upiId}&pn=Education Crowdfunding&am=${amount}&cu=INR&tn=Donation for Campaign ${campaign.id}&tr=${newPaymentId}`
  }

  const generateQRCode = async (amount: string) => {
    const upiUrl = generateUPILink(amount)
    
    try {
      const qrCodeDataURL = await QRCode.toDataURL(upiUrl)
      setQrCodeImage(qrCodeDataURL)
      return qrCodeDataURL
    } catch (err) {
      console.error('QR generation failed:', err)
      return null
    }
  }

  const handleUPIPayment = async () => {
    if (!donationAmount) return
    
    // Check if donation exceeds goal
    const remaining = campaign.goal - campaign.raised
    if (parseFloat(donationAmount) > remaining) {
      alert(`Donation exceeds campaign goal! Maximum: ₹${remaining}`)
      return
    }

    const upiUrl = generateUPILink(donationAmount)
    
    // Generate QR code
    await generateQRCode(donationAmount)
    
    // Try to open UPI app directly on mobile
    if (/Android|iPhone/i.test(navigator.userAgent)) {
      window.location.href = upiUrl
    }
    
    // Show QR code for all users
    setShowQR(true)
    
    // Store pending transaction
    await storeTransaction({
      campaignId: campaign.id,
      amount: donationAmount,
      currency: 'INR',
      paymentId,
      type: 'upi',
      status: 'pending'
    })
  }

  const verifyPayment = async () => {
    const confirmed = confirm('Have you completed the payment?')
    
    if (confirmed) {
      await storeTransaction({
        campaignId: campaign.id,
        amount: donationAmount,
        currency: 'INR',
        paymentId,
        type: 'upi',
        status: 'completed'
      })
      
      alert('Payment recorded! Thank you for your donation.')
      setDonationAmount('')
      setShowQR(false)
      setQrCodeImage('')
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4">Donate with UPI</h3>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          Donation Amount (₹)
        </label>
        <input
          type="number"
          value={donationAmount}
          onChange={(e) => setDonationAmount(e.target.value)}
          min="1"
          className="w-full border rounded px-3 py-2"
          placeholder="100"
        />
      </div>
      
      <button
        onClick={handleUPIPayment}
        disabled={!donationAmount}
        className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600 disabled:opacity-50 mb-4"
      >
        Pay with UPI
      </button>
      
      {showQR && (
        <div className="mt-4 p-4 border rounded">
          <h4 className="font-medium mb-2">Scan QR Code to Pay</h4>
          <div className="text-center mb-4">
            {qrCodeImage && (
              <img 
                src={qrCodeImage}
                alt="UPI QR Code"
                className="mx-auto"
              />
            )}
          </div>
          
          <div className="text-sm mb-4">
            <p><strong>UPI ID:</strong> {campaign.upiId}</p>
            <p><strong>Amount:</strong> ₹{donationAmount}</p>
            <p><strong>Payment ID:</strong> {paymentId}</p>
          </div>
          
          <button
            onClick={verifyPayment}
            className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
          >
            I've Completed Payment
          </button>
        </div>
      )}
    </div>
  )
}
