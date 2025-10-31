
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { Home, PieChart, Book, User, Settings } from 'lucide-react';

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();
  
  if (!currentUser) return null;
  
  // Define navigation items based on user role
  const getNavItems = () => {
    const commonItems = [
      {
        name: 'Home',
        path: '/',
        icon: <Home className="h-5 w-5" />,
      },
      {
        name: 'Campaigns',
        path: '/campaigns',
        icon: <Book className="h-5 w-5" />,
      }
    ];
    
    if (currentUser.role === 'admin') {
      return [
        ...commonItems,
        {
          name: 'Admin Dashboard',
          path: '/admin',
          icon: <PieChart className="h-5 w-5" />,
        },
        {
          name: 'Verifications',
          path: '/admin/verifications',
          icon: <User className="h-5 w-5" />,
        },
        
      ];
    } else if (currentUser.role === 'student') {
      return [
        ...commonItems,
        {
          name: 'Student Dashboard',
          path: '/student',
          icon: <PieChart className="h-5 w-5" />,
        },
        {
          name: 'My Campaigns',
          path: '/student/campaigns',
          icon: <Book className="h-5 w-5" />,
        },
        {
          name: 'Profile',
          path: '/profile',
          icon: <User className="h-5 w-5" />,
        }
      ];
    } else if (currentUser.role === 'donor') {
      return [
        ...commonItems,
        {
          name: 'Donor Dashboard',
          path: '/donor',
          icon: <PieChart className="h-5 w-5" />,
        },
        {
          name: 'My Donations',
          path: '/donor/donations',
          icon: <Book className="h-5 w-5" />,
        },
        {
          name: 'Profile',
          path: '/profile',
          icon: <User className="h-5 w-5" />,
        }
      ];
    }
    
    return commonItems;
  };
  
  const navItems = getNavItems();
  
  return (
    <aside className="hidden md:flex md:w-64 lg:w-72 flex-col bg-sidebar dark:bg-gray-900 border-r dark:border-gray-800">
      <div className="p-6">
        <span className="font-montserrat text-xl font-bold text-eduPurple-600 dark:text-eduPurple-400">
          EduChain<span className="text-eduBlue-500">Spark</span>
        </span>
      </div>
      
      <nav className="flex-1 px-4 pb-4">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <button
                onClick={() => navigate(item.path)}
                className={cn(
                  "flex items-center w-full px-4 py-2.5 text-left rounded-md transition-all",
                  location.pathname === item.path
                    ? "bg-eduPurple-100 text-eduPurple-700 font-medium dark:bg-eduPurple-900 dark:text-eduPurple-200"
                    : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                )}
              >
                <span className="mr-3">{item.icon}</span>
                <span>{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="p-4 border-t dark:border-gray-800">
        <div className="blockchain-block text-sm">
          <div className="flex justify-between items-center mb-1">
            <span className="text-gray-600 dark:text-gray-300">Network Status</span>
            <span className="flex items-center text-green-600">
              <span className="h-2 w-2 bg-green-500 rounded-full mr-1"></span>
              Online
            </span>
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Last block: #{Math.floor(16000000 + Math.random() * 1000000)}
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
