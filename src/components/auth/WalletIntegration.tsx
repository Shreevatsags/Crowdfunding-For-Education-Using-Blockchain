import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

interface WalletIntegrationProps {
  userRole: 'student' | 'donor';
  onWalletConnected?: (address: string) => void;
  showWalletField?: boolean;
  isReadOnly?: boolean;
  className?: string;
}

const WalletIntegration: React.FC<WalletIntegrationProps> = ({
  userRole,
  onWalletConnected,
  showWalletField = false,
  isReadOnly = false,
  className = ''
}) => {
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMetaMaskMissing, setIsMetaMaskMissing] = useState(false);
  const [walletMismatch, setWalletMismatch] = useState(false);
  const { toast } = useToast();

  // Check MetaMask availability on component mount
  useEffect(() => {
    const checkMetaMask = () => {
      if (typeof window !== 'undefined' && !(window as any).ethereum) {
        setIsMetaMaskMissing(true);
      }
    };
    checkMetaMask();
  }, []);

  const connectWallet = async () => {
    if (!(window as any).ethereum) {
      setIsMetaMaskMissing(true);
      toast({
        title: 'MetaMask Required',
        description: 'Please install MetaMask to continue.',
        variant: 'destructive',
      });
      return;
    }

    setIsConnecting(true);
    setWalletMismatch(false);
    
    try {
      // Request account access
      const accounts = await (window as any).ethereum.request({
        method: 'eth_requestAccounts'
      });

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts returned from MetaMask');
      }

      const address = accounts[0];
      setWalletAddress(address);

      // Save wallet to backend based on user role
      const apiEndpoint = userRole === 'student' 
        ? '/api/save-student-wallet' 
        : '/api/save-donor-wallet';

      try {
        const response = await fetch(apiEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ address }),
        });

        let data: any = null;
        try {
          data = await response.json();
        } catch (parseError) {
          // Response might not be JSON
        }

        // Check for wallet mismatch
        if (response.status === 409 || 
            (data?.savedWallet && data.savedWallet.toLowerCase() !== address.toLowerCase()) ||
            data?.match === false) {
          setWalletMismatch(true);
          toast({
            title: 'Wallet Mismatch',
            description: "This wallet doesn't match your registered wallet!",
            variant: 'destructive',
          });
        } else {
          toast({
            title: 'Wallet Connected',
            description: `Successfully connected ${address.slice(0, 6)}...${address.slice(-4)}`,
          });
        }
      } catch (apiError) {
        console.error('Failed to save wallet to backend:', apiError);
        // Still show connection success even if backend save fails
        toast({
          title: 'Wallet Connected',
          description: `Connected ${address.slice(0, 6)}...${address.slice(-4)} (backend save failed)`,
        });
      }

      onWalletConnected?.(address);
    } catch (error) {
      console.error('Wallet connection error:', error);
      toast({
        title: 'Connection Failed',
        description: error instanceof Error ? error.message : 'Failed to connect wallet',
        variant: 'destructive',
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const formatWalletAddress = (address: string) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (isMetaMaskMissing) {
    return (
      <Alert variant="destructive" className={className}>
        <AlertDescription>
          MetaMask is not installed. Please install it to continue.
          <Button 
            variant="link" 
            className="p-0 ml-2 h-auto"
            onClick={() => window.open('https://metamask.io/download.html', '_blank')}
          >
            Install MetaMask
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className={className}>
      {!walletAddress ? (
        <div className="space-y-4">
          <Button 
            onClick={connectWallet}
            disabled={isConnecting}
            className="w-full"
          >
            {isConnecting ? 'Connecting...' : 'Connect MetaMask Wallet'}
          </Button>
          
          {userRole === 'student' && (
            <p className="text-sm text-muted-foreground">
              Your wallet will be used for campaign creation and receiving donations.
            </p>
          )}
          
          {userRole === 'donor' && (
            <p className="text-sm text-muted-foreground">
              Your wallet will be used for making donations to campaigns.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
            <div>
              <p className="text-sm font-medium">Connected Wallet:</p>
              <p className="text-sm text-muted-foreground font-mono">
                {formatWalletAddress(walletAddress)}
              </p>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={connectWallet}
              disabled={isConnecting}
            >
              {isConnecting ? 'Connecting...' : 'Reconnect'}
            </Button>
          </div>

          {walletMismatch && (
            <Alert variant="destructive">
              <AlertDescription>
                This wallet doesn't match your registered wallet! Please connect the correct wallet.
              </AlertDescription>
            </Alert>
          )}

          {showWalletField && (
            <div className="space-y-2">
              <Label htmlFor="walletAddress">Wallet Address</Label>
              <Input
                id="walletAddress"
                value={walletAddress}
                readOnly={isReadOnly}
                className="font-mono text-sm"
                placeholder="0x..."
              />
              {isReadOnly && (
                <p className="text-xs text-muted-foreground">
                  This field is automatically filled from your connected wallet
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WalletIntegration;