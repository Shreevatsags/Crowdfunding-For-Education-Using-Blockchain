
import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useWallet } from '@/context/WalletContext';
import { useNavigate, Link, Outlet } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Search, Bell, Home, User, Book, Settings, PieChart } from 'lucide-react';
import Sidebar from './Sidebar';
import QRCodeDonation from '../shared/QRCodeDonation';

const MainLayout: React.FC = () => {
  const { currentUser, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [showMobileNav, setShowMobileNav] = useState(false);
  const { address, connect, shortAddress } = useWallet();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <header className="bg-white dark:bg-gray-900 shadow-sm border-b px-4 py-2 flex items-center justify-between">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setShowMobileNav(!showMobileNav)}
            >
              {showMobileNav ? (
                <span className="text-2xl">×</span>
              ) : (
                <span className="text-2xl">≡</span>
              )}
            </Button>
            <Link to="/" className="flex items-center">
              <span className="font-montserrat text-xl font-bold text-eduPurple-600 dark:text-eduPurple-400">
                EduChain<span className="text-eduBlue-500">Spark</span>
              </span>
            </Link>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" className="hidden md:flex">
              <Search className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500"></span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={!address ? connect : undefined}
              className="hidden md:inline-flex"
              aria-label={address ? `Connected: ${shortAddress}` : 'Connect Wallet'}
            >
              {address ? shortAddress : 'Connect Wallet'}
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={currentUser?.profileImage} alt={currentUser?.name} />
                    <AvatarFallback>{currentUser?.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/profile')}>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/settings')}>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Mobile Navigation */}
        {showMobileNav && (
          <div className="md:hidden bg-white dark:bg-gray-900 border-b">
            <div className="py-2">
              <Link
                to="/"
                className="flex items-center px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                onClick={() => setShowMobileNav(false)}
              >
                <Home className="h-5 w-5 mr-3" />
                <span>Home</span>
              </Link>
              <Link
                to="/campaigns"
                className="flex items-center px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                onClick={() => setShowMobileNav(false)}
              >
                <Book className="h-5 w-5 mr-3" />
                <span>Campaigns</span>
              </Link>
              <Link
                to="/dashboard"
                className="flex items-center px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                onClick={() => setShowMobileNav(false)}
              >
                <PieChart className="h-5 w-5 mr-3" />
                <span>Dashboard</span>
              </Link>
            </div>
          </div>
        )}

        {/* Main Content and QR Code */}
        <div className="flex-1 flex relative overflow-hidden">
          <div className="flex-1 p-6 overflow-y-auto">
            <Outlet />
          </div>
          
          {/* QR Code for quick donations */}
          <div className="hidden lg:block">
            <div className="sticky top-24 p-4">
              <QRCodeDonation />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
