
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
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/context/AuthContext';
import { getStudentCampaigns, Campaign, Document } from '@/services/campaignService';

const StudentCampaigns = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [pendingDocuments, setPendingDocuments] = useState<Document[]>([]);
  
  useEffect(() => {
    if (!currentUser) return;
    
    // Get student campaigns
    const studentCampaigns = getStudentCampaigns(currentUser.id);
    setCampaigns(studentCampaigns);
    
    // Get pending documents
    const pending = studentCampaigns.flatMap(c => 
      c.documents.filter(d => d.status === 'pending')
    );
    setPendingDocuments(pending);
  }, [currentUser]);
  
  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };
  
  // Group campaigns by status
  const activeCampaigns = campaigns.filter(c => c.status === 'active');
  const pendingCampaigns = campaigns.filter(c => c.status === 'pending_verification');
  const completedCampaigns = campaigns.filter(c => ['funded', 'expired'].includes(c.status));
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-2xl font-bold">My Campaigns</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Manage your education funding campaigns
          </p>
        </div>
        
        <Button 
          onClick={() => navigate('/student/create-campaign')}
          className="mt-4 md:mt-0"
        >
          Create New Campaign
        </Button>
      </div>
      
      {/* Documents Requiring Attention */}
      {pendingDocuments.length > 0 && (
        <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20 dark:border-yellow-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Documents Pending Verification</CardTitle>
            <CardDescription>
              {pendingDocuments.length} document{pendingDocuments.length !== 1 ? 's' : ''} awaiting verification
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {pendingDocuments.slice(0, 3).map(doc => (
                <div key={doc.id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <svg className="w-4 h-4 text-yellow-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm">{doc.name}</span>
                  </div>
                  <span className="text-xs text-yellow-600 dark:text-yellow-400">
                    Pending
                  </span>
                </div>
              ))}
              
              {pendingDocuments.length > 3 && (
                <div className="text-sm text-center text-yellow-600 dark:text-yellow-400">
                  +{pendingDocuments.length - 3} more pending documents
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Main Campaigns View */}
      <Tabs defaultValue={activeCampaigns.length > 0 ? "active" : pendingCampaigns.length > 0 ? "pending" : "completed"}>
        <TabsList>
          <TabsTrigger value="active">
            Active ({activeCampaigns.length})
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({pendingCampaigns.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedCampaigns.length})
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="active" className="mt-6 space-y-6">
          {activeCampaigns.length > 0 ? (
            activeCampaigns.map(campaign => {
              const progressPercentage = Math.min(
                Math.round((campaign.raisedAmount / campaign.targetAmount) * 100),
                100
              );
              
              // Calculate days remaining
              const daysRemaining = Math.ceil(
                (new Date(campaign.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
              );
              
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
                              {campaign.instituteName} • {campaign.courseDetails}
                            </CardDescription>
                          </div>
                          <Badge className="bg-green-500">Active</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>{formatCurrency(campaign.raisedAmount)}</span>
                            <span className="text-gray-500">
                              {progressPercentage}% of {formatCurrency(campaign.targetAmount)}
                            </span>
                          </div>
                          <Progress value={progressPercentage} className="h-2" />
                          <div className="flex justify-between text-xs text-gray-500">
                            <span>{campaign.donors.length} donors</span>
                            <span>{daysRemaining} days remaining</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-gray-600 dark:text-gray-300">
                            {campaign.description.substring(0, 120)}...
                          </div>
                          <div>
                            <Button 
                              size="sm"
                              onClick={() => navigate(`/campaigns/${campaign.id}`)}
                            >
                              View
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
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">You don't have any active campaigns.</p>
              <Button onClick={() => navigate('/student/create-campaign')}>
                Create Campaign
              </Button>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="pending" className="mt-6 space-y-6">
          {pendingCampaigns.length > 0 ? (
            pendingCampaigns.map(campaign => (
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
                            {campaign.instituteName} • {campaign.courseDetails}
                          </CardDescription>
                        </div>
                        <Badge className="bg-yellow-500">Pending Verification</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-sm text-gray-600 dark:text-gray-300">
                        {campaign.description.substring(0, 120)}...
                      </div>
                      
                      <div>
                        <div className="font-medium text-sm mb-2">Document Status</div>
                        <div className="space-y-2">
                          {campaign.documents.map(doc => (
                            <div key={doc.id} className="flex justify-between items-center text-sm">
                              <div>{doc.name}</div>
                              <span className={`text-xs ${
                                doc.status === 'verified' ? 'text-green-600' :
                                doc.status === 'rejected' ? 'text-red-600' :
                                'text-yellow-600'
                              }`}>
                                {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-gray-500">
                          Target: {formatCurrency(campaign.targetAmount)}
                        </div>
                        <div>
                          <Button 
                            size="sm"
                            onClick={() => navigate(`/campaigns/${campaign.id}`)}
                          >
                            View
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">You don't have any pending campaigns.</p>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="completed" className="mt-6 space-y-6">
          {completedCampaigns.length > 0 ? (
            completedCampaigns.map(campaign => {
              const progressPercentage = Math.min(
                Math.round((campaign.raisedAmount / campaign.targetAmount) * 100),
                100
              );
              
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
                              {campaign.instituteName} • {campaign.courseDetails}
                            </CardDescription>
                          </div>
                          <Badge className={campaign.status === 'funded' ? 'bg-blue-500' : 'bg-gray-500'}>
                            {campaign.status === 'funded' ? 'Funded' : 'Expired'}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>{formatCurrency(campaign.raisedAmount)}</span>
                            <span className="text-gray-500">
                              {progressPercentage}% of {formatCurrency(campaign.targetAmount)}
                            </span>
                          </div>
                          <Progress value={progressPercentage} className="h-2" />
                          <div className="flex justify-between text-xs text-gray-500">
                            <span>{campaign.donors.length} donors</span>
                            <span>Ended on {new Date(campaign.endDate).toLocaleDateString()}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-gray-600 dark:text-gray-300">
                            {campaign.description.substring(0, 100)}...
                          </div>
                          <div>
                            <Button 
                              size="sm"
                              variant="outline"
                              onClick={() => navigate(`/campaigns/${campaign.id}`)}
                            >
                              View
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
            <div className="text-center py-12">
              <p className="text-gray-500">You don't have any completed campaigns.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
      
      {campaigns.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">You haven't created any campaigns yet.</p>
          <Button onClick={() => navigate('/student/create-campaign')}>
            Create Your First Campaign
          </Button>
        </div>
      )}
    </div>
  );
};

export default StudentCampaigns;
