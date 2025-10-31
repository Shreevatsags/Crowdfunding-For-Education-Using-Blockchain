
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { createCampaign, uploadDocument } from '@/services/campaignService';
import { createWalletTransaction, WalletInfo } from '@/services/walletService';
import ImageUpload from '@/components/shared/ImageUpload';
import DocumentUpload, { DocumentUploadData } from '@/components/shared/DocumentUpload';
import StudentWalletConnect from '@/components/auth/StudentWalletConnect';
import { useWallet } from '@/context/WalletContext';

const CreateCampaign = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { address, connect } = useWallet();

  const [loading, setLoading] = useState(false);
  const [wallet, setWallet] = useState<WalletInfo | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    instituteName: '',
    courseDetails: '',
    targetAmount: '',
    endDate: '',
    imageUrl: '',
    walletAddress: ''
  });
  const [documents, setDocuments] = useState<DocumentUploadData[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageUpload = (imageUrl: string) => {
    setFormData(prev => ({
      ...prev,
      imageUrl
    }));
  };

  const handleWalletChange = (walletInfo: WalletInfo | null) => {
    setWallet(walletInfo);
  };

  const handleWalletConnected = (address: string) => {
    setFormData(prev => ({
      ...prev,
      walletAddress: address
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser) {
      toast({
        title: 'Authentication required',
        description: 'Please log in to create a campaign',
        variant: 'destructive',
      });
      return;
    }

    // Ensure a Web3 wallet (MetaMask) is connected
    try {
      if (!address) {
        await connect();
      }
    } catch (error) {
      toast({
        title: 'MetaMask required',
        description: 'Install MetaMask to connect your wallet: https://metamask.io/download.html',
        variant: 'destructive',
      });
      return;
    }

    if (!address && !wallet) {
      toast({
        title: 'Wallet required',
        description: 'Please connect your wallet to create a campaign',
        variant: 'destructive',
      });
      return;
    }

    if (documents.length === 0) {
      toast({
        title: 'Documents required',
        description: 'Please upload at least one document for verification',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      // Create wallet transaction for campaign creation (small fee)
      const creationFee = 0.001; // 0.001 ETH fee for campaign creation (demo)
      
      if (wallet && wallet.balance.ETH < creationFee) {
        toast({
          title: 'Insufficient balance',
          description: 'You need at least 0.001 ETH to create a campaign',
          variant: 'destructive',
        });
        setLoading(false);
        return;
      }

      // Create the campaign
      const campaignData = {
        title: formData.title,
        description: formData.description,
        studentId: currentUser.id,
        studentName: currentUser.name,
        instituteName: formData.instituteName,
        courseDetails: formData.courseDetails,
        targetAmount: parseInt(formData.targetAmount),
        startDate: new Date(),
        endDate: new Date(formData.endDate),
        documents: [],
        imageUrl: formData.imageUrl
      };

      const newCampaign = createCampaign(campaignData);

      // Create blockchain transaction for campaign creation (demo only if demo wallet connected)
      if (wallet) {
        await createWalletTransaction(
          'platform', // Platform address
          creationFee,
          'ETH',
          'campaign_creation',
          newCampaign.id
        );
      }

      // Upload documents to the campaign
      for (const doc of documents) {
        await uploadDocument(newCampaign.id, {
          name: doc.name,
          fileUrl: doc.fileUrl,
          type: doc.type
        });
      }

      toast({
        title: 'Campaign created successfully!',
        description: 'Your campaign has been submitted for verification and the creation fee has been processed.',
      });

      navigate('/student/campaigns');
    } catch (error) {
      console.error('Campaign creation error:', error);
      toast({
        title: 'Campaign creation failed',
        description: error instanceof Error ? error.message : 'There was an error creating your campaign. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Create New Campaign</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Share your educational goals and get support from the community
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Wallet Connection Sidebar */}
          <div className="lg:col-span-1">
            <StudentWalletConnect 
              onConnected={handleWalletConnected}
              className="sticky top-6"
            />
            
            {wallet && (
              <Card className="mt-4">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Campaign Creation</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Creation Fee</span>
                      <span className="font-mono">0.001 ETH</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Your Balance</span>
                      <span className="font-mono">{wallet.balance.ETH.toFixed(6)} ETH</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                      A small fee is required to create a campaign on the blockchain
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Main Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Campaign Details</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Campaign Title *</Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="e.g., Help John Complete Computer Science Degree"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Tell your story, explain why you need funding, and how it will help your education..."
                      rows={4}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="instituteName">Institution Name *</Label>
                      <Input
                        id="instituteName"
                        name="instituteName"
                        value={formData.instituteName}
                        onChange={handleInputChange}
                        placeholder="e.g., Harvard University"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="courseDetails">Course Details *</Label>
                      <Input
                        id="courseDetails"
                        name="courseDetails"
                        value={formData.courseDetails}
                        onChange={handleInputChange}
                        placeholder="e.g., B.Tech Computer Science, 4-year program"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="targetAmount">Target Amount (INR) *</Label>
                      <Input
                        id="targetAmount"
                        name="targetAmount"
                        type="number"
                        value={formData.targetAmount}
                        onChange={handleInputChange}
                        placeholder="e.g., 500000"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="endDate">Campaign End Date *</Label>
                      <Input
                        id="endDate"
                        name="endDate"
                        type="date"
                        value={formData.endDate}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="walletAddress">Wallet Address</Label>
                    <Input
                      id="walletAddress"
                      name="walletAddress"
                      value={formData.walletAddress || address || ''}
                      readOnly
                      className="font-mono text-sm bg-secondary/50"
                      placeholder="Connect wallet to auto-fill"
                    />
                    <p className="text-xs text-muted-foreground">
                      This field is automatically filled from your connected MetaMask wallet
                    </p>
                  </div>

                  <ImageUpload
                    onImageUpload={handleImageUpload}
                    currentImage={formData.imageUrl}
                  />

                  <DocumentUpload
                    documents={documents}
                    onDocumentsChange={setDocuments}
                  />

                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-yellow-800 dark:text-yellow-200 mb-2">
                      Verification Process
                    </h4>
                    <p className="text-sm text-yellow-700 dark:text-yellow-300">
                      Your campaign will be reviewed by our admin team before going live. 
                      Please ensure all documents are clear and authentic. A small creation fee 
                      will be charged to your connected wallet to prevent spam campaigns.
                    </p>
                  </div>

                  <div className="flex gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => navigate('/student/campaigns')}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={loading || (!wallet && !address)}
                      className="flex-1 bg-eduPurple-600 hover:bg-eduPurple-700"
                    >
                      {loading ? 'Creating Campaign...' : 'Submit for Verification'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateCampaign;
