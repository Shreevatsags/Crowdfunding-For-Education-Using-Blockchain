
import { recordVerification, createTransaction } from './blockchainService';

export interface Document {
  id: string;
  name: string;
  fileUrl: string;
  type: 'admission_letter' | 'id_proof' | 'fee_structure' | 'other';
  uploadDate: Date;
  status: 'pending' | 'verified' | 'rejected';
  verificationDetails?: {
    verifiedBy: 'AI' | 'admin' | null;
    adminId?: string;
    verificationDate?: Date;
    comments?: string;
  };
}

export interface Campaign {
  id: string;
  title: string;
  description: string;
  studentId: string;
  studentName: string;
  instituteName: string;
  courseDetails: string;
  targetAmount: number;
  raisedAmount: number;
  startDate: Date;
  endDate: Date;
  status: 'pending_verification' | 'active' | 'funded' | 'expired' | 'rejected';
  documents: Document[];
  imageUrl?: string;
  donors: {
    donorId: string;
    donorName: string;
    amount: number;
    currency: string;
    timestamp: Date;
    message?: string;
  }[];
}

// Generate mock campaigns for the demo
const generateMockCampaigns = (): Campaign[] => {
  return [
    {
      id: 'campaign1',
      title: 'Help Neha Complete Her Computer Science Degree',
      description: 'Neha is a promising student who has been accepted to a top computer science program but needs financial assistance to complete her education.',
      studentId: 'student1',
      studentName: 'Neha Gupta',
      instituteName: 'Indian Institute of Technology, Delhi',
      courseDetails: 'B.Tech in Computer Science, 4-year program',
      targetAmount: 750000, // INR
      raisedAmount: 325000,
      startDate: new Date('2024-12-01'),
      endDate: new Date('2025-09-01'),
      status: 'active',
      documents: [
        {
          id: 'doc1',
          name: 'Admission Letter',
          fileUrl: '/placeholder.svg',
          type: 'admission_letter',
          uploadDate: new Date('2024-11-25'),
          status: 'verified',
          verificationDetails: {
            verifiedBy: 'admin',
            adminId: 'admin1',
            verificationDate: new Date('2024-11-27'),
            comments: 'Admission letter verified with institution'
          }
        },
        {
          id: 'doc2',
          name: 'ID Proof',
          fileUrl: '/placeholder.svg',
          type: 'id_proof',
          uploadDate: new Date('2024-11-25'),
          status: 'verified',
          verificationDetails: {
            verifiedBy: 'AI',
            verificationDate: new Date('2024-11-26'),
            comments: 'ID verification passed automated checks'
          }
        }
      ],
      imageUrl: '/placeholder.svg',
      donors: [
        {
          donorId: 'donor1',
          donorName: 'Priya Sharma',
          amount: 50000,
          currency: 'INR',
          timestamp: new Date('2024-12-05'),
          message: 'Best wishes for your studies!'
        },
        {
          donorId: 'donor2',
          donorName: 'Vikram Singh',
          amount: 300,
          currency: 'USD',
          timestamp: new Date('2024-12-10')
        }
      ]
    },
    {
      id: 'campaign2',
      title: 'Support Ravi\'s Medical Education',
      description: 'Ravi has been admitted to a prestigious medical school and needs financial support to pursue his dream of becoming a doctor.',
      studentId: 'student2',
      studentName: 'Ravi Kumar',
      instituteName: 'All India Institute of Medical Sciences',
      courseDetails: 'MBBS, 5-year program',
      targetAmount: 1200000, // INR
      raisedAmount: 560000,
      startDate: new Date('2024-11-15'),
      endDate: new Date('2025-07-15'),
      status: 'active',
      documents: [
        {
          id: 'doc3',
          name: 'Admission Letter',
          fileUrl: '/placeholder.svg',
          type: 'admission_letter',
          uploadDate: new Date('2024-11-10'),
          status: 'verified',
          verificationDetails: {
            verifiedBy: 'admin',
            adminId: 'admin1',
            verificationDate: new Date('2024-11-12'),
            comments: 'Admission letter verified with institution'
          }
        }
      ],
      imageUrl: '/placeholder.svg',
      donors: [
        {
          donorId: 'donor3',
          donorName: 'Anonymous',
          amount: 0.2,
          currency: 'ETH',
          timestamp: new Date('2024-11-20')
        }
      ]
    },
    {
      id: 'campaign3',
      title: 'Fund Ananya\'s Postgraduate Research',
      description: 'Ananya has been accepted for a postgraduate research program in renewable energy and needs funding to complete her studies.',
      studentId: 'student3',
      studentName: 'Ananya Desai',
      instituteName: 'Indian Institute of Science, Bangalore',
      courseDetails: 'MS in Renewable Energy Engineering, 2-year program',
      targetAmount: 850000, // INR
      raisedAmount: 125000,
      startDate: new Date('2025-01-05'),
      endDate: new Date('2025-08-05'),
      status: 'active',
      documents: [
        {
          id: 'doc4',
          name: 'Admission Letter',
          fileUrl: '/placeholder.svg',
          type: 'admission_letter',
          uploadDate: new Date('2024-12-20'),
          status: 'verified',
          verificationDetails: {
            verifiedBy: 'AI',
            verificationDate: new Date('2024-12-21'),
            comments: 'Admission letter passed automated verification'
          }
        },
        {
          id: 'doc5',
          name: 'Fee Structure',
          fileUrl: '/placeholder.svg',
          type: 'fee_structure',
          uploadDate: new Date('2024-12-20'),
          status: 'verified',
          verificationDetails: {
            verifiedBy: 'admin',
            adminId: 'admin1',
            verificationDate: new Date('2024-12-22'),
            comments: 'Fee structure confirmed with institution'
          }
        }
      ],
      imageUrl: '/placeholder.svg',
      donors: [
        {
          donorId: 'donor4',
          donorName: 'Rohan Mehta',
          amount: 25000,
          currency: 'INR',
          timestamp: new Date('2025-01-10'),
          message: 'Good luck with your research!'
        }
      ]
    },
    {
      id: 'campaign4',
      title: 'Support Amit\'s MBA Education',
      description: 'Amit has secured admission in a prestigious MBA program but needs financial assistance to cover his tuition and living expenses.',
      studentId: 'student4',
      studentName: 'Amit Verma',
      instituteName: 'Indian School of Business',
      courseDetails: 'Master of Business Administration, 2-year program',
      targetAmount: 2500000, // INR
      raisedAmount: 0,
      startDate: new Date('2025-02-01'),
      endDate: new Date('2025-10-01'),
      status: 'pending_verification',
      documents: [
        {
          id: 'doc6',
          name: 'Admission Letter',
          fileUrl: '/placeholder.svg',
          type: 'admission_letter',
          uploadDate: new Date('2025-01-15'),
          status: 'pending'
        },
        {
          id: 'doc7',
          name: 'ID Proof',
          fileUrl: '/placeholder.svg',
          type: 'id_proof',
          uploadDate: new Date('2025-01-15'),
          status: 'pending'
        }
      ],
      imageUrl: '/placeholder.svg',
      donors: []
    }
  ];
};

// Initialize campaign data
const initializeCampaigns = () => {
  if (!localStorage.getItem('eduChainCampaigns')) {
    localStorage.setItem('eduChainCampaigns', JSON.stringify(generateMockCampaigns()));
  }
};

// Get all campaigns
export const getAllCampaigns = (): Campaign[] => {
  initializeCampaigns();
  return JSON.parse(localStorage.getItem('eduChainCampaigns') || '[]');
};

// Get active campaigns (verified and not expired)
export const getActiveCampaigns = (): Campaign[] => {
  const campaigns = getAllCampaigns();
  return campaigns.filter(c => c.status === 'active' && new Date(c.endDate) > new Date());
};

// Get campaigns by student ID
export const getStudentCampaigns = (studentId: string): Campaign[] => {
  const campaigns = getAllCampaigns();
  return campaigns.filter(c => c.studentId === studentId);
};

// Get campaign by ID
export const getCampaignById = (id: string): Campaign | undefined => {
  const campaigns = getAllCampaigns();
  return campaigns.find(c => c.id === id);
};

// Create a new campaign
export const createCampaign = (
  campaign: Omit<Campaign, 'id' | 'status' | 'raisedAmount' | 'donors'>
): Campaign => {
  const newCampaign: Campaign = {
    ...campaign,
    id: `campaign-${Date.now()}`,
    status: 'pending_verification',
    raisedAmount: 0,
    donors: []
  };
  
  const campaigns = getAllCampaigns();
  localStorage.setItem('eduChainCampaigns', JSON.stringify([...campaigns, newCampaign]));
  
  return newCampaign;
};

// Upload a document to a campaign
export const uploadDocument = async (
  campaignId: string,
  document: Omit<Document, 'id' | 'status' | 'uploadDate'>
): Promise<Document> => {
  const campaigns = getAllCampaigns();
  const campaignIndex = campaigns.findIndex(c => c.id === campaignId);
  
  if (campaignIndex === -1) {
    throw new Error('Campaign not found');
  }
  
  const newDocument: Document = {
    ...document,
    id: `doc-${Date.now()}`,
    status: 'pending',
    uploadDate: new Date()
  };
  
  campaigns[campaignIndex].documents.push(newDocument);
  localStorage.setItem('eduChainCampaigns', JSON.stringify(campaigns));
  
  return newDocument;
};

// Verify document (by admin or AI)
export const verifyDocument = async (
  campaignId: string,
  documentId: string,
  verificationStatus: 'verified' | 'rejected',
  verifiedBy: 'AI' | 'admin',
  adminId?: string,
  comments?: string
): Promise<Document> => {
  const campaigns = getAllCampaigns();
  const campaignIndex = campaigns.findIndex(c => c.id === campaignId);
  
  if (campaignIndex === -1) {
    throw new Error('Campaign not found');
  }
  
  const documentIndex = campaigns[campaignIndex].documents.findIndex(d => d.id === documentId);
  
  if (documentIndex === -1) {
    throw new Error('Document not found');
  }
  
  // Update document status
  campaigns[campaignIndex].documents[documentIndex].status = verificationStatus;
  campaigns[campaignIndex].documents[documentIndex].verificationDetails = {
    verifiedBy,
    adminId,
    verificationDate: new Date(),
    comments
  };
  
  // Record verification on blockchain
  await recordVerification(
    documentId,
    campaigns[campaignIndex].studentId,
    verificationStatus,
    verifiedBy,
    adminId
  );
  
  // If all documents are verified, update campaign status
  const allDocumentsVerified = campaigns[campaignIndex].documents.every(d => d.status === 'verified');
  if (allDocumentsVerified && campaigns[campaignIndex].status === 'pending_verification') {
    campaigns[campaignIndex].status = 'active';
  }
  
  localStorage.setItem('eduChainCampaigns', JSON.stringify(campaigns));
  
  return campaigns[campaignIndex].documents[documentIndex];
};

// Make a donation to a campaign
export const donateToCompany = async (
  campaignId: string,
  donorId: string,
  donorName: string,
  amount: number,
  currency: 'INR' | 'USD' | 'ETH' | 'BTC',
  message?: string
) => {
  const campaigns = getAllCampaigns();
  const campaignIndex = campaigns.findIndex(c => c.id === campaignId);
  
  if (campaignIndex === -1) {
    throw new Error('Campaign not found');
  }
  
  const campaign = campaigns[campaignIndex];
  
  // Convert donation amount to INR for validation
  const { convertToINR } = await import('./blockchainService');
  const donationInINR = convertToINR(amount, currency);
  
  // Check if donation would exceed target amount
  const remainingAmount = campaign.targetAmount - campaign.raisedAmount;
  if (donationInINR > remainingAmount) {
    throw new Error(`Donation amount (₹${donationInINR.toLocaleString()}) exceeds remaining campaign target (₹${remainingAmount.toLocaleString()})`);
  }
  
  // Create blockchain transaction
  const transaction = await createTransaction(
    donorId,
    campaigns[campaignIndex].studentId,
    amount,
    currency,
    `campaign:${campaignId}`
  );
  
  // Donation will be processed when the transaction is confirmed
  // The confirmation callback will update the campaign funding amount
  
  return transaction;
};

// Get platform statistics
export const getPlatformStats = () => {
  const campaigns = getAllCampaigns();
  const transactions = JSON.parse(localStorage.getItem('eduChainTxs') || '[]');
  
  const totalCampaigns = campaigns.length;
  const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
  const fundedCampaigns = campaigns.filter(c => c.status === 'funded').length;
  
  const totalRaised = campaigns.reduce((sum, campaign) => sum + campaign.raisedAmount, 0);
  
  const totalDonations = transactions.filter((tx: any) => tx.status === 'confirmed').length;
  
  const platformFees = transactions
    .filter((tx: any) => tx.status === 'confirmed' && tx.platformFee)
    .reduce((sum: number, tx: any) => sum + tx.platformFee, 0);
  
  return {
    totalCampaigns,
    activeCampaigns,
    fundedCampaigns,
    totalRaised,
    totalDonations,
    platformFees
  };
};
