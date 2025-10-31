import React from 'react';
import WalletIntegration from './WalletIntegration';

interface DonorWalletConnectProps {
  onWalletConnected?: (address: string) => void;
  className?: string;
}

const DonorWalletConnect: React.FC<DonorWalletConnectProps> = ({
  onWalletConnected,
  className
}) => {
  return (
    <WalletIntegration
      userRole="donor"
      onWalletConnected={onWalletConnected}
      className={className}
    />
  );
};

export default DonorWalletConnect;