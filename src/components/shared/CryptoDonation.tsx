
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Wallet, Loader2 } from 'lucide-react';
import { ethers } from 'ethers';
import { useWallet } from '@/context/WalletContext';
import { 
  getWalletInfo, 
  createWalletTransaction, 
  formatCryptoAmount,
  WalletInfo 
} from '@/services/walletService';
import WalletConnect from './WalletConnect';
import DonationReceipt from './DonationReceipt';
import { useAuth } from '@/context/AuthContext';

// Smart contract configuration
const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || "0xYourContractAddressHere";
const contractABI = [
  // Add your contract ABI here - this is a minimal example
  {
    "inputs": [
      {"internalType": "uint256", "name": "campaignId", "type": "uint256"}
    ],
    "name": "donateToCampaign",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  }
];

interface CryptoDonationProps {
  campaignId: string;
  studentId: string;
  campaignTitle: string;
  studentName: string;
  instituteName: string;
  onDonationSuccess?: () => void;
}

const CryptoDonation: React.FC<CryptoDonationProps> = ({
  campaignId,
  studentId,
  campaignTitle,
  studentName,
  instituteName,
  onDonationSuccess
}) => {
  const { address, isConnected, provider, signer, connect } = useWallet();
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<'ETH' | 'BTC' | 'USDT'>('ETH');
  const [processing, setProcessing] = useState(false);
  const [useSmartContract, setUseSmartContract] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);
  const { toast } = useToast();
  const { currentUser } = useAuth();

  // Legacy wallet service integration
  const [wallet, setWallet] = useState<WalletInfo | null>(getWalletInfo());

  const handleWalletChange = (walletInfo: WalletInfo | null) => {
    setWallet(walletInfo);
  };

  const handleSmartContractDonation = async () => {
    if (!isConnected || !provider || !signer) {
      toast({
        title: 'Wallet not connected',
        description: 'Please connect your wallet to make a donation',
        variant: 'destructive',
      });
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: 'Invalid amount',
        description: 'Please enter a valid donation amount',
        variant: 'destructive',
      });
      return;
    }

    if (currency !== 'ETH') {
      toast({
        title: 'Smart contract only supports ETH',
        description: 'Please select ETH for smart contract donations',
        variant: 'destructive',
      });
      return;
    }

    setProcessing(true);

    try {
      // Create contract instance
      const contract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, signer);
      
      // Send donation transaction
      const tx = await contract.donateToCampaign(parseInt(campaignId), {
        value: ethers.parseEther(amount),
      });

      toast({
        title: 'Transaction sent!',
        description: 'Waiting for blockchain confirmation...',
      });

      // Wait for transaction confirmation
      const receipt = await tx.wait();

      // Generate receipt data
      const receiptDataObj = {
        donorName: currentUser?.name || currentUser?.email || 'Anonymous',
        donorEmail: currentUser?.email,
        walletAddress: address,
        campaignTitle,
        campaignId,
        donationMethod: 'smart-contract' as const,
        currency: 'ETH',
        amount: parseFloat(amount),
        platformFee: 0, // No platform fee for direct smart contract donations
        transactionId: tx.hash,
        blockNumber: receipt.blockNumber,
        timestamp: new Date(),
        studentName,
        instituteName,
        creatorWallet: studentId,
      };
      
      setReceiptData(receiptDataObj);
      setShowReceipt(true);

      toast({
        title: 'Donation successful!',
        description: `Your donation of ${amount} ETH has been confirmed on the blockchain`,
      });

      // Clear form
      setAmount('');
      
      if (onDonationSuccess) {
        onDonationSuccess();
      }
      
    } catch (error: any) {
      console.error('Smart contract donation error:', error);
      toast({
        title: 'Donation failed',
        description: error.reason || error.message || 'Failed to process donation',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleLegacyDonation = async () => {
    if (!wallet) {
      toast({
        title: 'Wallet not connected',
        description: 'Please connect your wallet to make a donation',
        variant: 'destructive',
      });
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: 'Invalid amount',
        description: 'Please enter a valid donation amount',
        variant: 'destructive',
      });
      return;
    }

    const donationAmount = parseFloat(amount);
    
    if (wallet.balance[currency] < donationAmount) {
      toast({
        title: 'Insufficient balance',
        description: `You don't have enough ${currency} in your wallet`,
        variant: 'destructive',
      });
      return;
    }

    setProcessing(true);

    try {
      // Create the donation transaction
      const transaction = await createWalletTransaction(
        studentId,
        donationAmount,
        currency,
        'donation',
        campaignId
      );

      // Generate receipt data
      const receiptDataObj = {
        donorName: currentUser?.name || currentUser?.email || 'Anonymous',
        donorEmail: currentUser?.email,
        walletAddress: wallet.address,
        campaignTitle,
        campaignId,
        donationMethod: 'crypto' as const,
        currency,
        amount: donationAmount,
        platformFee: donationAmount * 0.001,
        transactionId: transaction.hash,
        timestamp: new Date(),
        studentName,
        instituteName,
        creatorWallet: transaction.to,
      };
      
      setReceiptData(receiptDataObj);
      setShowReceipt(true);

      toast({
        title: 'Donation sent!',
        description: `Your donation of ${formatCryptoAmount(donationAmount, currency)} is being processed`,
      });

      // Clear form
      setAmount('');
      
      // Update wallet info
      setWallet(getWalletInfo());
      
      if (onDonationSuccess) {
        onDonationSuccess();
      }
      
    } catch (error) {
      console.error('Donation error:', error);
      toast({
        title: 'Donation failed',
        description: error instanceof Error ? error.message : 'Failed to process donation',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleDonate = () => {
    if (useSmartContract) {
      handleSmartContractDonation();
    } else {
      handleLegacyDonation();
    }
  };

  const getMaxAmount = () => {
    if (useSmartContract) {
      // For smart contract, we'd need to get ETH balance from the wallet
      return 0; // Placeholder - you'd implement balance checking here
    }
    if (!wallet) return 0;
    return wallet.balance[currency];
  };

  const setMaxAmount = () => {
    const maxAmount = getMaxAmount();
    setAmount(maxAmount.toString());
  };

  // Handle currency change when switching to smart contract mode
  React.useEffect(() => {
    if (useSmartContract && currency !== 'ETH') {
      setCurrency('ETH');
    }
  }, [useSmartContract, currency]);

  if (!isConnected && !wallet) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Wallet className="w-5 h-5 mr-2" />
            Crypto Donation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Button onClick={connect} className="w-full">
              Connect MetaMask Wallet
            </Button>
            <div className="text-center text-sm text-gray-500">
              Or use legacy wallet service
            </div>
            <WalletConnect onWalletChange={handleWalletChange} />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Wallet className="w-5 h-5 mr-2" />
          Crypto Donation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Donation Method Selection */}
        <div className="space-y-2">
          <Label>Donation Method</Label>
          <Select 
            value={useSmartContract ? 'smart-contract' : 'legacy'} 
            onValueChange={(value) => setUseSmartContract(value === 'smart-contract')}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="smart-contract">Smart Contract (ETH only)</SelectItem>
              <SelectItem value="legacy">Legacy Service (All currencies)</SelectItem>
            </SelectContent>
          </Select>
          <div className="text-xs text-gray-500">
            {useSmartContract 
              ? 'Direct blockchain transaction with no platform fees'
              : 'Traditional service with multiple currency support'
            }
          </div>
        </div>

        {/* Currency Selection */}
        <div className="space-y-2">
          <Label>Currency</Label>
          <Select 
            value={currency} 
            onValueChange={(value: any) => setCurrency(value)}
            disabled={useSmartContract}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ETH">Ethereum (ETH)</SelectItem>
              {!useSmartContract && (
                <>
                  <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
                  <SelectItem value="USDT">Tether (USDT)</SelectItem>
                </>
              )}
            </SelectContent>
          </Select>
        </div>

        {/* Amount Input */}
        <div className="space-y-2">
          <Label>Amount</Label>
          <div className="flex space-x-2">
            <Input
              type="number"
              step="any"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={`Enter ${currency} amount`}
              className="flex-1"
            />
            {!useSmartContract && (
              <Button
                type="button"
                variant="outline"
                onClick={setMaxAmount}
                className="px-3"
              >
                Max
              </Button>
            )}
          </div>
          {!useSmartContract && wallet && (
            <div className="text-xs text-gray-500">
              Available: {formatCryptoAmount(getMaxAmount(), currency)}
            </div>
          )}
        </div>

        {/* Wallet Info */}
        <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Connected Wallet</span>
            <span className="text-xs text-green-600">Connected</span>
          </div>
          <div className="text-xs font-mono text-gray-600">
            {(address || wallet?.address || '').slice(0, 6)}...{(address || wallet?.address || '').slice(-4)}
          </div>
        </div>

        {/* Donation Button */}
        <Button
          onClick={handleDonate}
          disabled={processing || !amount || parseFloat(amount) <= 0}
          className="w-full"
        >
          {processing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processing Donation...
            </>
          ) : (
            `Donate ${amount ? `${amount} ${currency}` : currency}`
          )}
        </Button>

        {/* Transaction Info */}
        <div className="text-xs text-gray-500 space-y-1">
          {useSmartContract ? (
            <>
              <div>• Direct blockchain transaction</div>
              <div>• No platform fees</div>
              <div>• Requires gas fees for transaction</div>
            </>
          ) : (
            <>
              <div>• Transaction will be processed on the blockchain</div>
              <div>• Confirmation typically takes 1-5 minutes</div>
              <div>• Network fees may apply</div>
            </>
          )}
        </div>

        {/* Receipt */}
        {showReceipt && receiptData && (
          <div className="mt-4">
            <DonationReceipt 
              receiptData={receiptData}
              onDownload={() => setShowReceipt(false)}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CryptoDonation;
