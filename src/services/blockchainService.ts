
// Mock blockchain service for demo purposes with wallet integration

// Transaction interface
export interface Transaction {
  id: string;
  from: string;
  to: string;
  amount: number;
  currency: 'INR' | 'USD' | 'ETH' | 'BTC' | 'USDT';
  status: 'pending' | 'confirmed' | 'failed';
  timestamp: Date;
  blockNumber?: number;
  hash?: string;
  confirmations?: number;
  platformFee?: number;
  memo?: string;
}

// Verification record interface
export interface VerificationRecord {
  id: string;
  documentId: string;
  studentId: string;
  status: 'pending' | 'verified' | 'rejected';
  verifiedBy: 'AI' | 'admin' | null;
  adminId?: string;
  timestamp: Date;
  blockNumber?: number;
  hash?: string;
}

// Mock exchange rates (crypto to INR)
export const exchangeRates = {
  'USD_INR': 83.15,
  'ETH_INR': 252000.50,
  'BTC_INR': 5030000.75,
  'USDT_INR': 83.20
};

// Generate a mock blockchain hash
const generateMockHash = () => {
  return '0x' + Array.from({ length: 64 }, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
};

// Generate a mock block number
const generateBlockNumber = () => {
  return Math.floor(16000000 + Math.random() * 1000000);
};

// Convert currency to INR
export const convertToINR = (amount: number, currency: 'INR' | 'USD' | 'ETH' | 'BTC' | 'USDT'): number => {
  if (currency === 'INR') return amount;
  if (currency === 'USD') return amount * exchangeRates.USD_INR;
  if (currency === 'ETH') return amount * exchangeRates.ETH_INR;
  if (currency === 'BTC') return amount * exchangeRates.BTC_INR;
  if (currency === 'USDT') return amount * exchangeRates.USDT_INR;
  return amount;
};

// Create mock transaction (legacy support)
export const createTransaction = async (
  from: string,
  to: string,
  amount: number,
  currency: 'INR' | 'USD' | 'ETH' | 'BTC' | 'USDT',
  memo?: string
): Promise<Transaction> => {
  // Simulate blockchain delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  const amountInINR = convertToINR(amount, currency);
  const platformFee = amountInINR * 0.001; // 0.1% fee
  
  const transaction: Transaction = {
    id: `tx-${Date.now()}`,
    from,
    to,
    amount,
    currency,
    status: 'pending',
    timestamp: new Date(),
    platformFee,
    memo
  };
  
  // Store transaction in local storage for persistence
  const storedTxs = JSON.parse(localStorage.getItem('eduChainTxs') || '[]');
  localStorage.setItem('eduChainTxs', JSON.stringify([...storedTxs, transaction]));
  
  // Simulate blockchain confirmation after delay
  setTimeout(() => {
    confirmTransaction(transaction.id);
  }, 3000);
  
  return transaction;
};

// Confirm a transaction
export const confirmTransaction = (transactionId: string): Transaction | null => {
  const storedTxs: Transaction[] = JSON.parse(localStorage.getItem('eduChainTxs') || '[]');
  const txIndex = storedTxs.findIndex(t => t.id === transactionId);
  
  if (txIndex === -1) return null;
  
  const updatedTx: Transaction = {
    ...storedTxs[txIndex],
    status: 'confirmed',
    blockNumber: generateBlockNumber(),
    hash: generateMockHash(),
    confirmations: 1
  };
  
  storedTxs[txIndex] = updatedTx;
  localStorage.setItem('eduChainTxs', JSON.stringify(storedTxs));
  
  // Update the campaign funding amount when a transaction is confirmed
  if (updatedTx.memo && updatedTx.memo.startsWith('campaign:')) {
    const campaignId = updatedTx.memo.split(':')[1];
    updateCampaignFunding(campaignId, convertToINR(updatedTx.amount, updatedTx.currency));
  }
  
  return updatedTx;
};

// Get all transactions
export const getTransactions = (): Transaction[] => {
  return JSON.parse(localStorage.getItem('eduChainTxs') || '[]');
};

// Get transactions for a specific user
export const getUserTransactions = (userId: string): Transaction[] => {
  const transactions: Transaction[] = JSON.parse(localStorage.getItem('eduChainTxs') || '[]');
  return transactions.filter(t => t.from === userId || t.to === userId);
};

// Record document verification on the blockchain
export const recordVerification = async (
  documentId: string,
  studentId: string,
  status: 'verified' | 'rejected',
  verifiedBy: 'AI' | 'admin',
  adminId?: string
): Promise<VerificationRecord> => {
  // Simulate blockchain delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const verificationRecord: VerificationRecord = {
    id: `ver-${Date.now()}`,
    documentId,
    studentId,
    status,
    verifiedBy,
    adminId,
    timestamp: new Date(),
    blockNumber: generateBlockNumber(),
    hash: generateMockHash()
  };
  
  const storedRecords = JSON.parse(localStorage.getItem('eduChainVerifications') || '[]');
  localStorage.setItem('eduChainVerifications', JSON.stringify([...storedRecords, verificationRecord]));
  
  return verificationRecord;
};

// Get all verification records
export const getVerificationRecords = (): VerificationRecord[] => {
  return JSON.parse(localStorage.getItem('eduChainVerifications') || '[]');
};

// Get verification records for a document
export const getDocumentVerifications = (documentId: string): VerificationRecord[] => {
  const records: VerificationRecord[] = JSON.parse(localStorage.getItem('eduChainVerifications') || '[]');
  return records.filter(r => r.documentId === documentId);
};

// Update campaign funding
const updateCampaignFunding = (campaignId: string, amountInINR: number) => {
  const campaigns = JSON.parse(localStorage.getItem('eduChainCampaigns') || '[]');
  const campaignIndex = campaigns.findIndex((c: any) => c.id === campaignId);
  
  if (campaignIndex !== -1) {
    campaigns[campaignIndex].raisedAmount += amountInINR;
    localStorage.setItem('eduChainCampaigns', JSON.stringify(campaigns));
  }
};
