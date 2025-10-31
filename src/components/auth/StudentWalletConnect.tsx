import React from 'react';
import WalletIntegration from './WalletIntegration';

interface StudentWalletConnectProps {
  onConnected?: (address: string) => void;
  showWalletField?: boolean;
  isReadOnly?: boolean;
  className?: string;
}

const StudentWalletConnect: React.FC<StudentWalletConnectProps> = ({ 
  onConnected, 
  showWalletField = false,
  isReadOnly = false,
  className 
}) => {
  return (
    <WalletIntegration
      userRole="student"
      onWalletConnected={onConnected}
      showWalletField={showWalletField}
      isReadOnly={isReadOnly}
      className={className}
    />
  );
};

export default StudentWalletConnect;
