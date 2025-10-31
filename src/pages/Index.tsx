
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import { getActiveCampaigns } from '@/services/campaignService';
import CampaignCard from '@/components/campaigns/CampaignCard';

const Index = () => {
  const { isAuthenticated, currentUser } = useAuth();
  const navigate = useNavigate();
  
  // Get featured campaigns
  const featuredCampaigns = getActiveCampaigns().slice(0, 3);
  
  return (
    <div className="container mx-auto">
      {!isAuthenticated ? (
        <div className="py-12 md:py-24">
          <div className="flex flex-col items-center text-center">
            <h1 className="text-4xl md:text-6xl font-bold font-montserrat mb-6 hero-gradient bg-clip-text text-transparent">
              Education Crowdfunding Platform
            </h1>
            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl">
              EduChainSpark connects students with donors through secure, 
              transparent blockchain technology. Fund education, track impact, 
              and change lives.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                size="lg"
                className="bg-eduPurple-600 hover:bg-eduPurple-700"
                onClick={() => navigate('/register')}
              >
                Get Started
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => navigate('/campaigns')}
              >
                View Campaigns
              </Button>
            </div>
          </div>

          <div className="mt-20 space-y-12">
            <div className="text-center">
              <h2 className="text-2xl md:text-3xl font-bold font-montserrat mb-2">
                How It Works
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-8">
                Our blockchain platform makes education funding simple, secure, and transparent
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="card-hover">
                <CardHeader>
                  <div className="bg-eduPurple-100 dark:bg-eduPurple-900 w-12 h-12 flex items-center justify-center rounded-full mb-4">
                    <span className="text-2xl font-bold text-eduPurple-600 dark:text-eduPurple-300">1</span>
                  </div>
                  <CardTitle>Students Create Campaigns</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 dark:text-gray-400">
                    Students submit verified documents and create funding campaigns for their education
                  </p>
                </CardContent>
              </Card>

              <Card className="card-hover">
                <CardHeader>
                  <div className="bg-eduBlue-100 dark:bg-eduBlue-900 w-12 h-12 flex items-center justify-center rounded-full mb-4">
                    <span className="text-2xl font-bold text-eduBlue-600 dark:text-eduBlue-300">2</span>
                  </div>
                  <CardTitle>Verification Process</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 dark:text-gray-400">
                    Advanced AI and admin verification ensure all campaigns are legitimate and transparent
                  </p>
                </CardContent>
              </Card>

              <Card className="card-hover">
                <CardHeader>
                  <div className="bg-eduPurple-100 dark:bg-eduPurple-900 w-12 h-12 flex items-center justify-center rounded-full mb-4">
                    <span className="text-2xl font-bold text-eduPurple-600 dark:text-eduPurple-300">3</span>
                  </div>
                  <CardTitle>Secure Donations</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 dark:text-gray-400">
                    Donate with any currency - blockchain ensures transparent and efficient fund transfers
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="mt-20">
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-bold font-montserrat mb-2">
                Featured Campaigns
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Help these verified students achieve their educational goals
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredCampaigns.map((campaign) => (
                <CampaignCard key={campaign.id} campaign={campaign} />
              ))}
            </div>

            <div className="mt-8 text-center">
              <Button 
                variant="outline" 
                onClick={() => navigate('/campaigns')}
              >
                View All Campaigns
              </Button>
            </div>
          </div>

          <div className="mt-20 bg-gray-50 dark:bg-gray-800 p-8 md:p-12 rounded-xl">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-2xl md:text-3xl font-bold font-montserrat mb-4">
                Transparent, Secure, Impactful
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Our blockchain technology ensures every donation is securely tracked and verified.
                With just 0.1% platform fee, nearly all funds go directly to students.
              </p>
              <Button 
                className="bg-eduBlue-500 hover:bg-eduBlue-600"
                onClick={() => navigate('/register')}
              >
                Join Education Crowdfunding
              </Button>
            </div>
          </div>
        </div>
      ) : (
        // Authenticated home page content
        <div className="py-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold mb-2">
              Welcome to Education Crowdfunding, {currentUser?.name}!
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Your personalized dashboard for managing campaigns and donations
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {currentUser?.role === 'student' && (
              <>
                <Card className="card-hover">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      📚 My Campaigns
                    </CardTitle>
                    <CardDescription>
                      Create and manage your education funding campaigns
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Track campaign progress, manage documents, and connect with donors
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={() => navigate('/student/campaigns')} className="w-full">
                      View My Campaigns
                    </Button>
                  </CardFooter>
                </Card>

                <Card className="card-hover">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      ➕ Create Campaign
                    </CardTitle>
                    <CardDescription>
                      Start a new fundraising campaign for your education
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Upload documents, connect wallet, and submit for verification
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={() => navigate('/student/create-campaign')} className="w-full">
                      Create New Campaign
                    </Button>
                  </CardFooter>
                </Card>
              </>
            )}
            
            {currentUser?.role === 'donor' && (
              <>
                <Card className="card-hover">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      💝 My Donations
                    </CardTitle>
                    <CardDescription>
                      Track your donations and their impact
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      View donation history, transaction details, and student progress
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={() => navigate('/donor/donations')} className="w-full">
                      View My Donations
                    </Button>
                  </CardFooter>
                </Card>

                <Card className="card-hover">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      🎯 Donor Dashboard
                    </CardTitle>
                    <CardDescription>
                      Your donation analytics and insights
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      View impact metrics, favorite campaigns, and donation trends
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={() => navigate('/donor')} className="w-full">
                      Go to Dashboard
                    </Button>
                  </CardFooter>
                </Card>
              </>
            )}
            
            {currentUser?.role === 'admin' && (
              <>
                <Card className="card-hover">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      ✅ Verification Queue
                    </CardTitle>
                    <CardDescription>
                      Review pending student documents
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Verify student documents and approve legitimate campaigns
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={() => navigate('/admin/verifications')} className="w-full">
                      Review Documents
                    </Button>
                  </CardFooter>
                </Card>

                <Card className="card-hover">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      📊 Admin Dashboard
                    </CardTitle>
                    <CardDescription>
                      Platform analytics and management
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Monitor platform activity, user statistics, and system health
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={() => navigate('/admin')} className="w-full">
                      Go to Admin Panel
                    </Button>
                  </CardFooter>
                </Card>
              </>
            )}
            
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  🔍 Browse Campaigns
                </CardTitle>
                <CardDescription>
                  Discover student campaigns seeking funding
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Explore verified campaigns and make a difference in student lives
                </p>
              </CardContent>
              <CardFooter>
                <Button onClick={() => navigate('/campaigns')} variant="outline" className="w-full">
                  Explore Campaigns
                </Button>
              </CardFooter>
            </Card>
          </div>
          
          <div className="mt-10">
            <h2 className="text-xl font-bold mb-4">Featured Campaigns</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredCampaigns.map((campaign) => (
                <CampaignCard key={campaign.id} campaign={campaign} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Index;
