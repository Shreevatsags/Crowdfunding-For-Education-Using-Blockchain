export interface Campaign {
  id: string;
  title: string;
  description: string;
  goal: number;
  raised: number;
  upiId: string;
  qrCode?: string;
  deadline: string;
  studentName: string;
  collegeName: string;
}

export interface Transaction {
  id?: string;
  campaignId: string;
  amount: string;
  currency: 'ETH' | 'INR';
  type: 'crypto' | 'upi';
  status: 'pending' | 'completed' | 'failed';
  transactionHash?: string;
  paymentId?: string;
  donorAddress?: string;
  createdAt?: string;
}