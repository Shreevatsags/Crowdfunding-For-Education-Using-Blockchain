
// Demo wallet service for MetaMask-like functionality

export interface WalletInfo {
  address: string;
  balance: {
    ETH: number;
    BTC: number;
    USDT: number;
  };
  isConnected: boolean;
  network: string;
}

export interface WalletTransaction {
  id: string;
  from: string;
  to: string;
  amount: number;
  currency: 'ETH' | 'BTC' | 'USDT';
  hash: string;
  timestamp: Date;
  status: 'pending' | 'confirmed' | 'failed';
  type: 'donation' | 'campaign_creation' | 'withdrawal';
  campaignId?: string;
}

// Generate a demo wallet address
const generateDemoAddress = (): string => {
  return '0x' + Array.from({ length: 40 }, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
};

// Generate demo transaction hash
const generateTxHash = (): string => {
  return '0x' + Array.from({ length: 64 }, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
};

// Mock wallet connection
export const connectWallet = async (): Promise<WalletInfo> => {
  // Simulate wallet connection delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  const address = generateDemoAddress();
  const walletInfo: WalletInfo = {
    address,
    balance: {
      ETH: Math.random() * 5 + 0.1, // 0.1 to 5.1 ETH
      BTC: Math.random() * 0.5 + 0.01, // 0.01 to 0.51 BTC
      USDT: Math.random() * 10000 + 100 // 100 to 10100 USDT
    },
    isConnected: true,
    network: 'Ethereum Mainnet'
  };
  
  // Store in localStorage for persistence
  localStorage.setItem('demoWallet', JSON.stringify(walletInfo));
  
  return walletInfo;
};

// Get stored wallet info
export const getWalletInfo = (): WalletInfo | null => {
  const stored = localStorage.getItem('demoWallet');
  return stored ? JSON.parse(stored) : null;
};

// Disconnect wallet
export const disconnectWallet = (): void => {
  localStorage.removeItem('demoWallet');
};

// Create a demo transaction
export const createWalletTransaction = async (
  to: string,
  amount: number,
  currency: 'ETH' | 'BTC' | 'USDT',
  type: 'donation' | 'campaign_creation' | 'withdrawal',
  campaignId?: string
): Promise<WalletTransaction> => {
  const wallet = getWalletInfo();
  if (!wallet) throw new Error('Wallet not connected');
  
  // Check balance
  if (wallet.balance[currency] < amount) {
    throw new Error(`Insufficient ${currency} balance`);
  }
  
  // Simulate transaction processing
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  const transaction: WalletTransaction = {
    id: `tx-${Date.now()}`,
    from: wallet.address,
    to,
    amount,
    currency,
    hash: generateTxHash(),
    timestamp: new Date(),
    status: 'pending',
    type,
    campaignId
  };
  
  // Update wallet balance
  wallet.balance[currency] -= amount;
  localStorage.setItem('demoWallet', JSON.stringify(wallet));
  
  // Store transaction
  const transactions = getWalletTransactions();
  localStorage.setItem('walletTransactions', JSON.stringify([...transactions, transaction]));
  
  // Simulate confirmation after delay
  setTimeout(() => {
    confirmWalletTransaction(transaction.id);
  }, 5000);
  
  return transaction;
};

// Confirm transaction
export const confirmWalletTransaction = (txId: string): void => {
  const transactions = getWalletTransactions();
  const txIndex = transactions.findIndex(tx => tx.id === txId);
  
  if (txIndex !== -1) {
    transactions[txIndex].status = 'confirmed';
    localStorage.setItem('walletTransactions', JSON.stringify(transactions));
  }
};

// Get all wallet transactions
export const getWalletTransactions = (): WalletTransaction[] => {
  const stored = localStorage.getItem('walletTransactions');
  return stored ? JSON.parse(stored) : [];
};

// Get transactions for current wallet
export const getCurrentWalletTransactions = (): WalletTransaction[] => {
  const wallet = getWalletInfo();
  if (!wallet) return [];
  
  const transactions = getWalletTransactions();
  return transactions.filter(tx => tx.from === wallet.address || tx.to === wallet.address);
};

// Format currency display
export const formatCryptoAmount = (amount: number, currency: string): string => {
  return `${amount.toFixed(6)} ${currency}`;
};
