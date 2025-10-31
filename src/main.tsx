import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { MetaMaskProvider } from '@metamask/sdk-react'

createRoot(document.getElementById("root")!).render(
  <MetaMaskProvider 
    debug={false}
    sdkOptions={{
      dappMetadata: {
        name: "Education Crowdfunding Platform",
        url: window.location.origin,
        iconUrl: window.location.origin + "/favicon.ico",
      },
      // Optional: Add Infura for better network support
      infuraAPIKey: import.meta.env.VITE_INFURA_KEY,
      // Optional: Specify which networks to support
      checkInstallationImmediately: false,
      preferDesktop: false,
    }}
  >
    <App />
  </MetaMaskProvider>
);