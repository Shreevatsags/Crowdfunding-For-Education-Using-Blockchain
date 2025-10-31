
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/context/AuthContext';
import { getUserTransactions, Transaction, convertToINR } from '@/services/blockchainService';
import { getAllCampaigns, Campaign } from '@/services/campaignService';

const DonorDonations = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [supportedCampaigns, setSupportedCampaigns] = useState<Campaign[]>([]);
  
  useEffect(() => {
    if (!currentUser) return;
    
    // Get donor transactions
    const donorTransactions = getUserTransactions(currentUser.id);
    setTransactions(donorTransactions);
    
    // Get all campaigns
    const allCampaigns = getAllCampaigns();
    setCampaigns(allCampaigns);
    
    // Get campaigns the donor has supported
    const supported = allCampaigns.filter(campaign => 
      campaign.donors.some(donor => donor.donorId === currentUser.id)
    );
    setSupportedCampaigns(supported);
  }, [currentUser]);
  
  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };
  
  // Get student name from student ID
  const getStudentName = (studentId: string) => {
    const campaign = campaigns.find(c => c.studentId === studentId);
    return campaign ? campaign.studentName : 'Unknown Student';
  };
  
  // Filter transactions by status
  const confirmedTransactions = transactions.filter(tx => 
    tx.from === currentUser?.id && tx.status === 'confirmed'
  );
  
  const pendingTransactions = transactions.filter(tx => 
    tx.from === currentUser?.id && tx.status === 'pending'
  );
  
  // Calculate total donated amount
  const totalDonated = confirmedTransactions.reduce((sum, tx) => {
    return sum + convertToINR(tx.amount, tx.currency);
  }, 0);
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-2xl font-bold">My Donations</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Track your contributions to student education
          </p>
        </div>
        
        <Button 
          onClick={() => navigate('/campaigns')}
          className="mt-4 md:mt-0"
        >
          Explore Campaigns
        </Button>
      </div>
      
      {/* Donation Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Donated</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalDonated)}</div>
            <p className="text-xs text-gray-500 mt-1">
              Across {confirmedTransactions.length} transactions
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Students Supported</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{supportedCampaigns.length}</div>
            <p className="text-xs text-gray-500 mt-1">
              Educational dreams funded
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pending Donations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingTransactions.length}</div>
            <p className="text-xs text-gray-500 mt-1">
              Transactions being processed
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Main Content */}
      <Tabs defaultValue="donations">
        <TabsList>
          <TabsTrigger value="donations">Donation History</TabsTrigger>
          <TabsTrigger value="campaigns">Supported Campaigns</TabsTrigger>
          <TabsTrigger value="blockchain">Blockchain Record</TabsTrigger>
        </TabsList>
        
        <TabsContent value="donations" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Donation Transactions</CardTitle>
              <CardDescription>
                History of all your contributions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {transactions.filter(t => t.from === currentUser?.id).length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-xs">
                        <th className="pb-2 font-medium">Date</th>
                        <th className="pb-2 font-medium">Student</th>
                        <th className="pb-2 font-medium">Amount</th>
                        <th className="pb-2 font-medium">Status</th>
                        <th className="pb-2 font-medium"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions
                        .filter(t => t.from === currentUser?.id)
                        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                        .map((transaction) => {
                          const studentName = getStudentName(transaction.to);
                          
                          // Find campaign associated with this transaction
                          const campaignId = transaction.memo?.split(':')[1];
                          const campaign = campaigns.find(c => c.id === campaignId);
                          
                          return (
                            <tr key={transaction.id} className="border-t">
                              <td className="py-3 text-sm">
                                {new Date(transaction.timestamp).toLocaleDateString()}
                              </td>
                              <td className="py-3 text-sm">{studentName}</td>
                              <td className="py-3 text-sm">
                                {transaction.currency === 'INR' 
                                  ? `₹${transaction.amount}` 
                                  : `${transaction.amount} ${transaction.currency}`}
                                <div className="text-xs text-gray-500">
                                  {transaction.currency !== 'INR' && 
                                    `≈ ${formatCurrency(convertToINR(transaction.amount, transaction.currency))}`
                                  }
                                </div>
                              </td>
                              <td className="py-3">
                                <Badge className={`${
                                  transaction.status === 'confirmed' 
                                    ? 'bg-green-500'
                                    : transaction.status === 'pending'
                                    ? 'bg-yellow-500'
                                    : 'bg-red-500'
                                }`}>
                                  {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                                </Badge>
                              </td>
                              <td className="py-3 text-right">
                                {campaign && (
                                  <Button 
                                    variant="link" 
                                    size="sm"
                                    onClick={() => navigate(`/campaigns/${campaign.id}`)}
                                  >
                                    View
                                  </Button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-4">You haven't made any donations yet.</p>
                  <Button onClick={() => navigate('/campaigns')}>
                    Explore Campaigns
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="campaigns" className="mt-6">
          <div className="space-y-6">
            {supportedCampaigns.length > 0 ? (
              supportedCampaigns.map(campaign => {
                const progressPercentage = Math.min(
                  Math.round((campaign.raisedAmount / campaign.targetAmount) * 100),
                  100
                );
                
                // Calculate total donated to this campaign
                const donatedToCampaign = campaign.donors
                  .filter(d => d.donorId === currentUser?.id)
                  .reduce((sum, donor) => {
                    const amountInINR = donor.currency === 'INR' 
                      ? donor.amount 
                      : convertToINR(donor.amount, donor.currency as any);
                    return sum + amountInINR;
                  }, 0);
                
                return (
                  <Card key={campaign.id} className="card-hover">
                    <div className="md:flex">
                      <div className="md:w-64 h-48 md:h-auto bg-gray-200">
                        <img 
                          src={campaign.imageUrl || '/placeholder.svg'} 
                          alt={campaign.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <div>
                              <CardTitle>{campaign.title}</CardTitle>
                              <CardDescription>
                                {campaign.studentName} • {campaign.instituteName}
                              </CardDescription>
                            </div>
                            <Badge className={
                              campaign.status === 'active' ? 'bg-green-500' :
                              campaign.status === 'funded' ? 'bg-blue-500' :
                              campaign.status === 'expired' ? 'bg-gray-500' :
                              'bg-yellow-500'
                            }>
                              {campaign.status === 'active' ? 'Active' :
                               campaign.status === 'funded' ? 'Funded' :
                               campaign.status === 'expired' ? 'Expired' :
                               'Pending'}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Campaign Progress</span>
                              <span>{progressPercentage}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                              <div className="bg-eduPurple-500 h-2.5 rounded-full" style={{ width: `${progressPercentage}%` }}></div>
                            </div>
                          </div>
                          
                          <div className="flex flex-col md:flex-row justify-between">
                            <div>
                              <div className="text-sm font-semibold">Your Contribution</div>
                              <div className="text-lg">{formatCurrency(donatedToCampaign)}</div>
                              <div className="text-xs text-gray-500">{campaign.donors.filter(d => d.donorId === currentUser?.id).length} transaction(s)</div>
                            </div>
                            <div className="mt-4 md:mt-0">
                              <Button 
                                onClick={() => navigate(`/campaigns/${campaign.id}`)}
                              >
                                View Campaign
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </div>
                    </div>
                  </Card>
                );
              })
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">You haven't supported any campaigns yet.</p>
                <Button onClick={() => navigate('/campaigns')}>
                  Explore Campaigns
                </Button>
              </div>
            )}
          </div>
        </TabsContent>
        
        <TabsContent value="blockchain" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Blockchain Transaction Record</CardTitle>
              <CardDescription>
                View your blockchain transaction details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="blockchain-block mb-6">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-medium">Your Wallet Address</span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                    Connected
                  </span>
                </div>
                <div className="bg-white dark:bg-gray-700 p-2 rounded font-mono text-xs overflow-hidden text-ellipsis">
                  0x{Array.from({length: 40}, () => Math.floor(Math.random() * 16).toString(16)).join('')}
                </div>
              </div>
              
              {confirmedTransactions.length > 0 ? (
                <div className="space-y-4">
                  {confirmedTransactions
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                    .slice(0, 10)
                    .map((tx) => (
                    <div key={tx.id} className="border rounded-md overflow-hidden">
                      <div className="bg-gray-50 dark:bg-gray-800 px-4 py-2 flex justify-between items-center">
                        <div className="flex items-center">
                          <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                          <span className="text-sm font-medium">Transaction</span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {new Date(tx.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div className="px-4 py-3 space-y-2">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <div className="text-xs text-gray-500">Hash</div>
                            <div className="font-mono text-xs truncate">
                              {tx.hash || '0x' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('')}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">Block</div>
                            <div className="font-mono text-xs">#{tx.blockNumber}</div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <div className="text-xs text-gray-500">From</div>
                            <div className="font-mono text-xs truncate">You (Donor)</div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">To</div>
                            <div className="font-mono text-xs truncate">{getStudentName(tx.to)}</div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <div className="text-xs text-gray-500">Value</div>
                            <div className="font-mono text-xs">
                              {tx.currency === 'INR' 
                                ? `₹${tx.amount}` 
                                : `${tx.amount} ${tx.currency}`}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">Confirmations</div>
                            <div className="font-mono text-xs">{tx.confirmations || '12'}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No confirmed blockchain transactions yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DonorDonations;
