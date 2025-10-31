
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PieChart, BarChart } from '@/components/ui/chart';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/context/AuthContext';
import { getStudentCampaigns, Campaign } from '@/services/campaignService';
import { getUserTransactions, Transaction } from '@/services/blockchainService';

const StudentDashboard = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  
  useEffect(() => {
    if (!currentUser) return;
    
    // Get student campaigns
    const studentCampaigns = getStudentCampaigns(currentUser.id);
    setCampaigns(studentCampaigns);
    
    // Get student transactions
    const studentTransactions = getUserTransactions(currentUser.id);
    setTransactions(studentTransactions);
  }, [currentUser]);
  
  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };
  
  // Calculate total raised
  const totalRaised = campaigns.reduce((sum, campaign) => sum + campaign.raisedAmount, 0);
  
  // Calculate total goal
  const totalGoal = campaigns.reduce((sum, campaign) => sum + campaign.targetAmount, 0);
  
  // Calculate overall progress
  const overallProgress = totalGoal > 0 ? Math.round((totalRaised / totalGoal) * 100) : 0;
  
  // Format document status for display
  const getDocumentStatusText = (status: string) => {
    if (status === 'verified') return 'Verified';
    if (status === 'rejected') return 'Rejected';
    return 'Pending';
  };
  
  // Format document status color
  const getDocumentStatusColor = (status: string) => {
    if (status === 'verified') return 'text-green-600';
    if (status === 'rejected') return 'text-red-600';
    return 'text-yellow-600';
  };
  
  // Donation data for chart
  const donationData = [
    { name: 'Received', value: totalRaised },
    { name: 'Remaining', value: Math.max(0, totalGoal - totalRaised) }
  ];
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-2xl font-bold">Student Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Monitor your education funding campaigns
          </p>
        </div>
        
        <Button 
          onClick={() => navigate('/student/create-campaign')}
          className="mt-4 md:mt-0"
        >
          Create New Campaign
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Funds Raised</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalRaised)}</div>
            <p className="text-xs text-gray-500 mt-1">
              of {formatCurrency(totalGoal)} goal
            </p>
            <Progress 
              value={overallProgress} 
              className="h-2 mt-3" 
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {campaigns.filter(c => c.status === 'active').length}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              of {campaigns.length} total campaigns
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Documents Verified</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {campaigns.flatMap(c => c.documents).filter(d => d.status === 'verified').length}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              of {campaigns.flatMap(c => c.documents).length} total documents
            </p>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>My Campaigns</CardTitle>
              <CardDescription>
                Overview of all your education funding campaigns
              </CardDescription>
            </CardHeader>
            <CardContent>
              {campaigns.length > 0 ? (
                <div className="space-y-4">
                  {campaigns.map((campaign) => {
                    const progressPercentage = Math.min(
                      Math.round((campaign.raisedAmount / campaign.targetAmount) * 100),
                      100
                    );
                    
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
                              {campaign.instituteName}
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              campaign.status === 'active' ? 'bg-green-100 text-green-800' :
                              campaign.status === 'pending_verification' ? 'bg-yellow-100 text-yellow-800' :
                              campaign.status === 'funded' ? 'bg-blue-100 text-blue-800' :
                              campaign.status === 'expired' ? 'bg-gray-100 text-gray-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {campaign.status === 'pending_verification' ? 'Pending Verification' :
                               campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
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
                <div className="text-center py-12">
                  <p className="text-gray-500">You haven't created any campaigns yet.</p>
                  <Button onClick={() => navigate('/student/create-campaign')} className="mt-4">
                    Create Campaign
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        
        <div>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Funding Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[200px]">
                <PieChart
                  data={donationData}
                  index="name"
                  categories={['value']}
                  colors={['#9b87f5', '#e5e5e5']}
                  valueFormatter={(value) => formatCurrency(value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div className="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
                  <div className="text-xs text-gray-500">Total Raised</div>
                  <div className="font-semibold">{formatCurrency(totalRaised)}</div>
                </div>
                <div className="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
                  <div className="text-xs text-gray-500">Completion</div>
                  <div className="font-semibold">{overallProgress}%</div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Document Status</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {campaigns.flatMap(campaign => 
                  campaign.documents.map(doc => (
                    <li key={doc.id} className="flex justify-between items-center">
                      <div className="flex items-center">
                        <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                        <span className="text-sm">{doc.name}</span>
                      </div>
                      <span className={`text-xs ${getDocumentStatusColor(doc.status)}`}>
                        {getDocumentStatusText(doc.status)}
                      </span>
                    </li>
                  ))
                )}
                
                {campaigns.flatMap(c => c.documents).length === 0 && (
                  <li className="text-center text-sm text-gray-500 py-4">
                    No documents uploaded
                  </li>
                )}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>
            Record of all your funding transactions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="received">
            <TabsList className="mb-4">
              <TabsTrigger value="received">Received Funds</TabsTrigger>
              <TabsTrigger value="blockchain">Blockchain Record</TabsTrigger>
            </TabsList>
            
            <TabsContent value="received">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs">
                      <th className="pb-2 font-medium">Date</th>
                      <th className="pb-2 font-medium">From</th>
                      <th className="pb-2 font-medium">Amount</th>
                      <th className="pb-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions
                      .filter(t => t.to === currentUser?.id)
                      .map((transaction) => (
                      <tr key={transaction.id} className="border-t">
                        <td className="py-3 text-sm">
                          {new Date(transaction.timestamp).toLocaleDateString()}
                        </td>
                        <td className="py-3 text-sm">
                          {campaigns.flatMap(c => c.donors)
                            .find(d => d.donorId === transaction.from)?.donorName || 'Anonymous'}
                        </td>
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
                    ))}
                    
                    {transactions.filter(t => t.to === currentUser?.id).length === 0 && (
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
                  <div className="text-xs text-gray-500 mb-1">Student Blockchain Address</div>
                  <div className="flex items-center justify-between bg-white dark:bg-gray-700 p-2 rounded font-mono text-sm overflow-x-auto">
                    <span>0x{Array.from({length: 40}, () => Math.floor(Math.random() * 16).toString(16)).join('')}</span>
                    <Button variant="ghost" size="sm" onClick={() => {
                      toast({
                        title: "Address copied",
                        description: "Blockchain address copied to clipboard"
                      });
                    }}>
                      Copy
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  {transactions
                    .filter(t => t.to === currentUser?.id && t.status === 'confirmed')
                    .slice(0, 3)
                    .map((tx) => (
                    <div key={tx.id} className="bg-white dark:bg-gray-700 p-2 rounded text-xs">
                      <div className="flex justify-between">
                        <span>TX Hash: {tx.hash?.substring(0, 12)}...</span>
                        <span>Block: #{tx.blockNumber}</span>
                      </div>
                      <div className="text-green-600 mt-1">
                        Confirmed: {tx.confirmations} confirmations
                      </div>
                    </div>
                  ))}
                  
                  {transactions.filter(t => t.to === currentUser?.id && t.status === 'confirmed').length === 0 && (
                    <div className="text-center text-xs text-gray-500 py-2">
                      No confirmed blockchain transactions
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default StudentDashboard;
