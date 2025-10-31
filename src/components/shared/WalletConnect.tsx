
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Wallet, WifiOff, Copy, ExternalLink } from 'lucide-react';
import { 
  connectWallet, 
  disconnectWallet, 
  getWalletInfo, 
  formatCryptoAmount,
  WalletInfo 
} from '@/services/walletService';

interface WalletConnectProps {
  onWalletChange?: (wallet: WalletInfo | null) => void;
  showBalance?: boolean;
  className?: string;
}

const WalletConnect: React.FC<WalletConnectProps> = ({ 
  onWalletChange, 
  showBalance = true,
  className = "" 
}) => {
  const [wallet, setWallet] = useState<WalletInfo | null>(null);
  const [connecting, setConnecting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const storedWallet = getWalletInfo();
    setWallet(storedWallet);
    if (onWalletChange) {
      onWalletChange(storedWallet);
    }
  }, [onWalletChange]);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const walletInfo = await connectWallet();
      setWallet(walletInfo);
      
      if (onWalletChange) {
        onWalletChange(walletInfo);
      }
      
      toast({
        title: 'Wallet Connected',
        description: 'MetaMask wallet connected successfully!',
      });
    } catch (error) {
      toast({
        title: 'Connection Failed',
        description: 'Failed to connect wallet. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = () => {
    disconnectWallet();
    setWallet(null);
    
    if (onWalletChange) {
      onWalletChange(null);
    }
    
    toast({
      title: 'Wallet Disconnected',
      description: 'Wallet has been disconnected.',
    });
  };

  const copyAddress = () => {
    if (wallet?.address) {
      navigator.clipboard.writeText(wallet.address);
      toast({
        title: 'Address Copied',
        description: 'Wallet address copied to clipboard',
      });
    }
  };

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (!wallet) {
    return (
      <Card className={className}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center text-base">
            <Wallet className="w-5 h-5 mr-2" />
            Connect Wallet
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-4">
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center justify-center mb-2">
                <img 
                  src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiByeD0iNCIgZmlsbD0iI0Y2ODUzQSIvPgo8cGF0aCBkPSJNMjUuNSA5TDE3IDE0LjVMMTguNSAxMS41TDI1LjUgOVoiIGZpbGw9IiNFMjc2MjYiLz4KPHA+PC9wPgo8L3N2Zz4K" 
                  alt="MetaMask" 
                  className="w-8 h-8 mb-2"
                />
                <span className="font-medium">MetaMask</span>
              </div>
              <p className="text-sm text-gray-600">
                Connect your MetaMask wallet to create campaigns and make donations
              </p>
            </div>
            
            <Button 
              onClick={handleConnect}
              disabled={connecting}
              className="w-full"
            >
              {connecting ? 'Connecting...' : 'Connect MetaMask'}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <div className="flex items-center">
            <Wallet className="w-5 h-5 mr-2" />
            Connected Wallet
          </div>
          <Badge className="bg-green-500">Connected</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Wallet Address */}
        <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500 mb-1">Address</div>
              <div className="font-mono text-sm">{truncateAddress(wallet.address)}</div>
            </div>
            <div className="flex space-x-2">
              <Button variant="ghost" size="sm" onClick={copyAddress}>
                <Copy className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <ExternalLink className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Network */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-500">Network</span>
          <Badge variant="outline">{wallet.network}</Badge>
        </div>

        {/* Balance */}
        {showBalance && (
          <div className="space-y-2">
            <div className="text-sm font-medium">Balance</div>
            <div className="grid grid-cols-1 gap-2">
              <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
                <span className="text-sm">ETH</span>
                <span className="font-mono text-sm">{formatCryptoAmount(wallet.balance.ETH, 'ETH')}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
                <span className="text-sm">BTC</span>
                <span className="font-mono text-sm">{formatCryptoAmount(wallet.balance.BTC, 'BTC')}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
                <span className="text-sm">USDT</span>
                <span className="font-mono text-sm">{formatCryptoAmount(wallet.balance.USDT, 'USDT')}</span>
              </div>
            </div>
          </div>
        )}

        {/* Disconnect Button */}
        <Button 
          variant="outline" 
          onClick={handleDisconnect}
          className="w-full text-red-600 hover:text-red-700"
        >
          <WifiOff className="w-4 h-4 mr-2" />
          Disconnect Wallet
        </Button>
      </CardContent>
    </Card>
  );
};

export default WalletConnect;
