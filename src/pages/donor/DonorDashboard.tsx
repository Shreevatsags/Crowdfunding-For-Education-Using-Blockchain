
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart } from '@/components/ui/chart';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/context/AuthContext';
import { getUserTransactions, Transaction, convertToINR } from '@/services/blockchainService';
import { getActiveCampaigns, Campaign } from '@/services/campaignService';

const DonorDashboard = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  
  useEffect(() => {
    if (!currentUser) return;
    
    // Get donor transactions
    const donorTransactions = getUserTransactions(currentUser.id);
    setTransactions(donorTransactions);
    
    // Get active campaigns
    setCampaigns(getActiveCampaigns());
  }, [currentUser]);
  
  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };
  
  // Calculate total donated
  const totalDonated = transactions
    .filter(tx => tx.from === currentUser?.id && tx.status === 'confirmed')
    .reduce((sum, tx) => {
      const amountInINR = convertToINR(tx.amount, tx.currency);
      return sum + amountInINR;
    }, 0);
  
  // Calculate number of students supported
  const studentsSupported = new Set(
    transactions
      .filter(tx => tx.from === currentUser?.id && tx.status === 'confirmed')
      .map(tx => tx.to)
  ).size;
  
  // Get supported campaigns
  const supportedCampaigns = campaigns.filter(campaign => 
    campaign.donors.some(donor => donor.donorId === currentUser?.id)
  );
  
  // Chart data - donations by month
  const getMonthlyDonationData = () => {
    const last6Months = Array.from({length: 6}, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      return {
        month: date.toLocaleString('default', { month: 'short' }),
        monthIndex: date.getMonth(),
        year: date.getFullYear(),
        amount: 0
      };
    }).reverse();
    
    transactions
      .filter(tx => tx.from === currentUser?.id && tx.status === 'confirmed')
      .forEach(tx => {
        const txDate = new Date(tx.timestamp);
        const txMonth = txDate.getMonth();
        const txYear = txDate.getFullYear();
        
        const monthEntry = last6Months.find(m => m.monthIndex === txMonth && m.year === txYear);
        if (monthEntry) {
          monthEntry.amount += convertToINR(tx.amount, tx.currency);
        }
      });
    
    return last6Months.map(m => ({
      month: m.month,
      amount: m.amount
    }));
  };
  
  const monthlyDonationData = getMonthlyDonationData();
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Donor Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Track your contributions and their impact
          </p>
        </div>
        
        <Button onClick={() => navigate('/campaigns')}>
          Browse Campaigns
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Donated</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalDonated)}</div>
            <p className="text-xs text-gray-500 mt-1">
              Across {transactions.filter(tx => tx.from === currentUser?.id && tx.status === 'confirmed').length} transactions
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Students Supported</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studentsSupported}</div>
            <p className="text-xs text-gray-500 mt-1">
              Educational dreams funded
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Platform Fee Saved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalDonated * 0.049)}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              vs. traditional 5% platforms
            </p>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Donation Activity</CardTitle>
              <CardDescription>
                Your donation history over the past 6 months
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <BarChart
                data={monthlyDonationData}
                index="month"
                categories={["amount"]}
                colors={["#9b87f5"]}
                valueFormatter={(value) => formatCurrency(value)}
                yAxisWidth={80}
              />
            </CardContent>
          </Card>
        </div>
        
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Your Wallet</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="blockchain-block">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Blockchain Wallet</span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                    Connected
                  </span>
                </div>
                <div className="bg-white dark:bg-gray-700 p-2 rounded font-mono text-xs overflow-hidden text-ellipsis">
                  0x{Array.from({length: 40}, () => Math.floor(Math.random() * 16).toString(16)).join('')}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                  <div className="text-xs text-gray-500">INR Balance</div>
                  <div className="font-semibold">₹2,000</div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                  <div className="text-xs text-gray-500">ETH Balance</div>
                  <div className="font-semibold">0.05 ETH</div>
                </div>
              </div>
              
              <Button className="w-full" variant="outline" onClick={() => {
                toast({
                  title: "Wallet Action",
                  description: "This would connect to a real wallet in a production environment"
                });
              }}>
                Add Funds
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Campaigns You've Supported</CardTitle>
          <CardDescription>
            Track the progress of campaigns you've donated to
          </CardDescription>
        </CardHeader>
        <CardContent>
          {supportedCampaigns.length > 0 ? (
            <div className="space-y-4">
              {supportedCampaigns.map((campaign) => {
                const progressPercentage = Math.min(
                  Math.round((campaign.raisedAmount / campaign.targetAmount) * 100),
                  100
                );
                
                const yourDonations = campaign.donors
                  .filter(d => d.donorId === currentUser?.id)
                  .reduce((sum, donor) => {
                    const amountInINR = donor.currency === 'INR' 
                      ? donor.amount 
                      : convertToINR(donor.amount, donor.currency as any);
                    return sum + amountInINR;
                  }, 0);
                
                return (
                  <div 
                    key={campaign.id}
                    className="border rounded-md p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    onClick={() => navigate(`/campaigns/${campaign.id}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium">{campaign.title}</div>
                        <div className="text-sm text-gray-500">
                          {campaign.studentName} • {campaign.instituteName}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-medium">
                          You donated: {formatCurrency(yourDonations)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="mt-2">
                      <div className="flex justify-between text-sm">
                        <span>{formatCurrency(campaign.raisedAmount)}</span>
                        <span className="text-gray-500">
                          {progressPercentage}% of {formatCurrency(campaign.targetAmount)}
                        </span>
                      </div>
                      <Progress value={progressPercentage} className="h-1.5 mt-1" />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">You haven't supported any campaigns yet.</p>
              <Button onClick={() => navigate('/campaigns')}>
                Browse Campaigns
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="transactions">
            <TabsList className="mb-4">
              <TabsTrigger value="transactions">Donation Transactions</TabsTrigger>
              <TabsTrigger value="blockchain">Blockchain Record</TabsTrigger>
            </TabsList>
            
            <TabsContent value="transactions">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs">
                      <th className="pb-2 font-medium">Date</th>
                      <th className="pb-2 font-medium">Student</th>
                      <th className="pb-2 font-medium">Amount</th>
                      <th className="pb-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions
                      .filter(t => t.from === currentUser?.id)
                      .map((transaction) => {
                        const studentName = campaigns.find(c => c.studentId === transaction.to)?.studentName || 'Unknown Student';
                        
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
                            </td>
                            <td className="py-3">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                transaction.status === 'confirmed' 
                                  ? 'bg-green-100 text-green-800'
                                  : transaction.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    
                    {transactions.filter(t => t.from === currentUser?.id).length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-gray-500">
                          No transactions found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>
            
            <TabsContent value="blockchain">
              <div className="blockchain-block">
                <div className="mb-4">
                  <div className="text-xs text-gray-500 mb-1">Your Blockchain Transactions</div>
                  <div className="space-y-2">
                    {transactions
                      .filter(t => t.from === currentUser?.id && t.status === 'confirmed')
                      .slice(0, 5)
                      .map((tx) => (
                      <div key={tx.id} className="bg-white dark:bg-gray-700 p-2 rounded text-xs">
                        <div className="flex justify-between">
                          <span className="font-mono">{tx.hash?.substring(0, 10)}...</span>
                          <span>Block #{tx.blockNumber}</span>
                        </div>
                        <div className="flex justify-between mt-1">
                          <span>{new Date(tx.timestamp).toLocaleDateString()}</span>
                          <span className="text-green-600">
                            {tx.confirmations} confirmations
                          </span>
                        </div>
                      </div>
                    ))}
                    
                    {transactions.filter(t => t.from === currentUser?.id && t.status === 'confirmed').length === 0 && (
                      <div className="text-center text-xs text-gray-500 py-4">
                        No confirmed blockchain transactions
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default DonorDashboard;
