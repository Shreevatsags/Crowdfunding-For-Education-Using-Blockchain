
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/context/AuthContext';
import { getCampaignById, Campaign } from '@/services/campaignService';
import { createTransaction, convertToINR } from '@/services/blockchainService';
import DonationReceipt from '@/components/shared/DonationReceipt';

const CampaignDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { currentUser, isAuthenticated } = useAuth();
  
  const [campaign, setCampaign] = useState<Campaign | undefined>(
    id ? getCampaignById(id) : undefined
  );
  
  const [donationAmount, setDonationAmount] = useState<string>('');
  const [donationCurrency, setDonationCurrency] = useState<'INR' | 'USD' | 'ETH' | 'BTC'>('INR');
  const [donationMessage, setDonationMessage] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);
  
  if (!campaign) {
    return (
      <div className="container mx-auto py-12 px-4 text-center">
        <h1 className="text-2xl font-bold mb-4">Campaign Not Found</h1>
        <p className="mb-6">The campaign you're looking for doesn't exist or has been removed.</p>
        <Button onClick={() => navigate('/campaigns')}>Back to Campaigns</Button>
      </div>
    );
  }
  
  // Calculate funding progress percentage
  const progressPercentage = Math.min(
    Math.round((campaign.raisedAmount / campaign.targetAmount) * 100),
    100
  );
  
  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };
  
  // Calculate days remaining
  const daysRemaining = Math.ceil(
    (new Date(campaign.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );
  
  // Handle donation
  const handleDonation = async () => {
    if (!isAuthenticated) {
      toast({
        title: 'Authentication Required',
        description: 'Please login to make a donation.',
        variant: 'destructive',
      });
      navigate('/login');
      return;
    }
    
    if (!donationAmount || parseFloat(donationAmount) <= 0) {
      toast({
        title: 'Invalid Amount',
        description: 'Please enter a valid donation amount.',
        variant: 'destructive',
      });
      return;
    }
    
    // Check if donation would exceed target amount
    const donationInINR = convertToINR(parseFloat(donationAmount), donationCurrency);
    const remainingAmount = campaign.targetAmount - campaign.raisedAmount;
    
    if (donationInINR > remainingAmount) {
      toast({
        title: 'Donation Amount Too High',
        description: `This donation (${formatCurrency(donationInINR)}) would exceed the campaign target. Maximum allowed: ${formatCurrency(remainingAmount)}`,
        variant: 'destructive',
      });
      return;
    }
    
    setIsProcessing(true);
    
    try {
      const transaction = await createTransaction(
        currentUser!.id,
        campaign.studentId,
        parseFloat(donationAmount),
        donationCurrency,
        `campaign:${campaign.id}`
      );
      
      // Generate receipt data
      const receipt = {
        donorName: currentUser!.name || currentUser!.email,
        donorEmail: currentUser!.email,
        campaignTitle: campaign.title,
        campaignId: campaign.id,
        donationMethod: 'inr' as const,
        currency: donationCurrency,
        amount: parseFloat(donationAmount),
        platformFee: donationInINR * 0.001,
        transactionId: transaction.id,
        timestamp: new Date(),
        studentName: campaign.studentName,
        instituteName: campaign.instituteName,
      };
      
      setReceiptData(receipt);
      setShowReceipt(true);
      
      // Show donation success message
      toast({
        title: 'Donation Initiated',
        description: 'Your donation is being processed on the blockchain.',
      });
      
      // Reset donation form
      setDonationAmount('');
      setDonationMessage('');
    } catch (error) {
      toast({
        title: 'Donation Failed',
        description: error instanceof Error ? error.message : 'There was an error processing your donation. Please try again.',
        variant: 'destructive',
      });
      console.error('Donation error:', error);
    } finally {
      setIsProcessing(false);
    }
  };
  
  // Calculate donation amount in INR for preview
  const donationAmountInINR = donationAmount
    ? convertToINR(parseFloat(donationAmount), donationCurrency)
    : 0;
  
  return (
    <div className="container mx-auto py-6">
      <Button 
        variant="ghost" 
        onClick={() => navigate('/campaigns')}
        className="mb-4"
      >
        ← Back to Campaigns
      </Button>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Campaign main content */}
          <Card>
            <div className="h-64 bg-gray-200">
              <img 
                src={campaign.imageUrl || '/placeholder.svg'} 
                alt={campaign.title}
                className="w-full h-full object-cover"
              />
            </div>
            <CardHeader>
              <CardTitle className="text-2xl">{campaign.title}</CardTitle>
              <CardDescription>
                {campaign.studentName} • {campaign.instituteName}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2">About this campaign</h3>
                <p className="text-gray-600 dark:text-gray-300">
                  {campaign.description}
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold mb-2">Course Details</h3>
                <p className="text-gray-600 dark:text-gray-300">
                  {campaign.courseDetails}
                </p>
              </div>
              
              <div className="blockchain-block">
                <h3 className="font-semibold mb-2 flex items-center">
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Blockchain Verified
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  This campaign has been verified on the blockchain. All documents
                  have been checked and verified by our platform.
                </p>
                <div className="mt-2 text-xs text-gray-500 grid grid-cols-2 gap-2">
                  <div>Campaign ID: #{campaign.id.substring(0, 8)}</div>
                  <div>Verified: {new Date(campaign.startDate).toLocaleDateString()}</div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Campaign Details</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="updates">
                <TabsList className="grid grid-cols-3">
                  <TabsTrigger value="updates">Updates</TabsTrigger>
                  <TabsTrigger value="documents">Documents</TabsTrigger>
                  <TabsTrigger value="donors">Supporters</TabsTrigger>
                </TabsList>
                
                <TabsContent value="updates" className="space-y-4 py-4">
                  <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-md">
                    <div className="flex items-start">
                      <div className="bg-eduPurple-100 dark:bg-eduPurple-900 w-8 h-8 rounded-full flex items-center justify-center mr-3">
                        <span className="text-eduPurple-600 dark:text-eduPurple-300 text-sm">SU</span>
                      </div>
                      <div>
                        <h4 className="font-semibold">Campaign Created</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                          {campaign.studentName} started this campaign to fund their education at {campaign.instituteName}.
                        </p>
                        <span className="text-xs text-gray-500 mt-2 block">
                          {new Date(campaign.startDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {campaign.raisedAmount > 0 && (
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-md">
                      <div className="flex items-start">
                        <div className="bg-eduBlue-100 dark:bg-eduBlue-900 w-8 h-8 rounded-full flex items-center justify-center mr-3">
                          <span className="text-eduBlue-600 dark:text-eduBlue-300 text-sm">UP</span>
                        </div>
                        <div>
                          <h4 className="font-semibold">Funding Milestone</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                            Campaign has reached {progressPercentage}% of its funding goal!
                          </p>
                          <span className="text-xs text-gray-500 mt-2 block">
                            {new Date().toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="documents" className="py-4">
                  <div className="space-y-4">
                    {campaign.documents.map((doc) => (
                      <div 
                        key={doc.id}
                        className="p-4 border rounded-md flex items-center justify-between"
                      >
                        <div className="flex items-center">
                          <div className="mr-3">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <div>
                            <div className="font-medium">{doc.name}</div>
                            <div className="text-xs text-gray-500">
                              Uploaded on {new Date(doc.uploadDate).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        
                        <div>
                          {doc.status === 'verified' ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Verified
                            </span>
                          ) : doc.status === 'rejected' ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Rejected
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              Pending
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>
                
                <TabsContent value="donors" className="py-4">
                  {campaign.donors.length > 0 ? (
                    <div className="space-y-4">
                      {campaign.donors.map((donor, index) => (
                        <div 
                          key={index}
                          className="p-4 border rounded-md"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <div className="bg-eduBlue-100 dark:bg-eduBlue-900 w-8 h-8 rounded-full flex items-center justify-center mr-3">
                                <span className="text-eduBlue-600 dark:text-eduBlue-300 text-sm">
                                  {donor.donorName.substring(0, 2).toUpperCase()}
                                </span>
                              </div>
                              <div>
                                <div className="font-medium">{donor.donorName}</div>
                                <div className="text-xs text-gray-500">
                                  {new Date(donor.timestamp).toLocaleDateString()}
                                </div>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <div className="font-medium">
                                {donor.currency === 'INR' 
                                  ? `₹${donor.amount}` 
                                  : `${donor.amount} ${donor.currency}`}
                              </div>
                            </div>
                          </div>
                          
                          {donor.message && (
                            <div className="mt-2 text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 p-2 rounded-md">
                              "{donor.message}"
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No donors yet. Be the first to support!</p>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
        
        {/* Donation sidebar */}
        <div className="space-y-6">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Support This Student</CardTitle>
              <CardDescription>Help fund this education</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Raised so far</span>
                  <span className="font-medium">{formatCurrency(campaign.raisedAmount)}</span>
                </div>
                <Progress value={progressPercentage} className="h-2" />
                <div className="flex justify-between text-sm text-gray-500">
                  <span>{progressPercentage}% of {formatCurrency(campaign.targetAmount)}</span>
                  <span>{daysRemaining > 0 ? `${daysRemaining} days left` : "Campaign ended"}</span>
                </div>
              </div>
              
              <div className="border-t pt-4">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <Label htmlFor="amount">Donation Amount</Label>
                    <div className="flex space-x-2">
                      <Input
                        id="amount"
                        type="number"
                        placeholder="Amount"
                        value={donationAmount}
                        onChange={(e) => setDonationAmount(e.target.value)}
                        disabled={campaign.status !== 'active'}
                      />
                      <Select
                        value={donationCurrency}
                        onValueChange={(value: any) => setDonationCurrency(value)}
                        disabled={campaign.status !== 'active'}
                      >
                        <SelectTrigger className="w-24">
                          <SelectValue placeholder="INR" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="INR">INR</SelectItem>
                          <SelectItem value="USD">USD</SelectItem>
                          <SelectItem value="ETH">ETH</SelectItem>
                          <SelectItem value="BTC">BTC</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  {donationAmount && donationCurrency !== 'INR' && (
                    <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded text-sm">
                      Converted amount: <span className="font-medium">{formatCurrency(donationAmountInINR)}</span>
                      <div className="text-xs text-gray-500">
                        Platform fee: {formatCurrency(donationAmountInINR * 0.001)} (0.1%)
                      </div>
                    </div>
                  )}
                  
                  <div className="space-y-1">
                    <Label htmlFor="message">Message (Optional)</Label>
                    <Textarea
                      id="message"
                      placeholder="Add a message of support..."
                      value={donationMessage}
                      onChange={(e) => setDonationMessage(e.target.value)}
                      disabled={campaign.status !== 'active'}
                      rows={3}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              {campaign.status === 'active' ? (
                <>
                  <Button 
                    className="w-full"
                    disabled={isProcessing || !donationAmount || parseFloat(donationAmount) <= 0}
                    onClick={handleDonation}
                  >
                    {isProcessing ? 'Processing...' : 'Donate Now'}
                  </Button>
                  <div className="text-xs text-center text-gray-500">
                    Secured by blockchain technology. Your donation is tracked and verified.
                    <br />Only 0.1% platform fee.
                  </div>
                  
                  {showReceipt && receiptData && (
                    <div className="mt-4">
                      <DonationReceipt 
                        receiptData={receiptData}
                        onDownload={() => setShowReceipt(false)}
                      />
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center text-gray-500">
                  This campaign is {campaign.status === 'pending_verification' ? 'pending verification' : 'no longer active'}
                </div>
              )}
            </CardFooter>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Blockchain Verification</CardTitle>
            </CardHeader>
            <CardContent>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="w-full">
                    View Transaction Record
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Blockchain Verification</DialogTitle>
                  </DialogHeader>
                  <div className="blockchain-block">
                    <div className="text-xs space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Campaign ID:</span>
                        <span className="font-mono">0x{campaign.id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Verification Status:</span>
                        <span className="text-green-600">Verified</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Block Number:</span>
                        <span className="font-mono">{16000000 + Math.floor(Math.random() * 1000000)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Transaction Hash:</span>
                        <span className="font-mono text-xs truncate w-44">
                          0x{Array.from({length: 40}, () => Math.floor(Math.random() * 16).toString(16)).join('')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Verification Date:</span>
                        <span>{new Date(campaign.startDate).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CampaignDetail;
