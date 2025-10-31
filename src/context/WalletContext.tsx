import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { BrowserProvider } from 'ethers';

interface WalletContextType {
  address: string | null;
  shortAddress: string | null;
  isConnected: boolean;
  provider: BrowserProvider | null;
  signer: any | null;
  connect: () => Promise<void>;
  disconnect: () => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [address, setAddress] = useState<string | null>(null);
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<any | null>(null);

  // Initialize provider and try to restore connection
  useEffect(() => {
    const eth = (window as any).ethereum;
    if (!eth) return;

    const prov = new BrowserProvider(eth);
    setProvider(prov);

    // If already connected, load accounts
    (async () => {
      try {
        const accounts = await prov.listAccounts();
        if (accounts && accounts.length > 0) {
          const acc = accounts[0];
          setAddress(acc.address);
          setSigner(await prov.getSigner());
        }
      } catch (_) {
        // ignore
      }
    })();

    // Event listeners
    const handleAccountsChanged = (accounts: string[]) => {
      setAddress(accounts && accounts.length > 0 ? accounts[0] : null);
    };
    const handleChainChanged = () => {
      // Refresh to ensure correct network state
      window.location.reload();
    };

    eth.on?.('accountsChanged', handleAccountsChanged);
    eth.on?.('chainChanged', handleChainChanged);

    return () => {
      eth.removeListener?.('accountsChanged', handleAccountsChanged);
      eth.removeListener?.('chainChanged', handleChainChanged);
    };
  }, []);

  const connect = async () => {
    const eth = (window as any).ethereum;
    if (!eth) {
      alert('MetaMask is not installed. You will be redirected to install it.');
      window.open('https://metamask.io/download.html', '_blank');
      throw new Error('MetaMask not installed');
    }
    try {
      const prov = provider ?? new BrowserProvider(eth);
      setProvider(prov);
      await prov.send('eth_requestAccounts', []);
      const signerInstance = await prov.getSigner();
      setSigner(signerInstance);
      const addr = await signerInstance.getAddress();
      setAddress(addr);
    } catch (e) {
      throw e instanceof Error ? e : new Error('Failed to connect wallet');
    }
  };

  const disconnect = () => {
    // MetaMask cannot be programmatically disconnected; clear local state instead
    setAddress(null);
    setSigner(null);
  };

  const shortAddress = useMemo(() => {
    if (!address) return null;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }, [address]);

  const value: WalletContextType = {
    address,
    shortAddress,
    isConnected: !!address,
    provider,
    signer,
    connect,
    disconnect,
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
};

export const useWallet = () => {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used within a WalletProvider');
  return ctx;
};
