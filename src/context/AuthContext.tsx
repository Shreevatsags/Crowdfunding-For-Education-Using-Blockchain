
import React, { createContext, useContext, useState, useEffect } from 'react';

type UserRole = 'student' | 'donor' | 'admin' | null;

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  profileImage?: string;
}

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string, role: UserRole) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock user data for demo
  const mockUsers = [
    {
      id: 'student1',
      name: 'Arjun Patel',
      email: 'student@example.com',
      password: 'password',
      role: 'student' as UserRole,
      profileImage: '/placeholder.svg'
    },
    {
      id: 'donor1',
      name: 'Priya Sharma',
      email: 'donor@example.com',
      password: 'password',
      role: 'donor' as UserRole,
      profileImage: '/placeholder.svg'
    },
    {
      id: 'admin1',
      name: 'Raj Kumar',
      email: 'admin@example.com',
      password: 'password',
      role: 'admin' as UserRole,
      profileImage: '/placeholder.svg'
    }
  ];

  useEffect(() => {
    // Check for stored session
    const storedUser = localStorage.getItem('eduChainUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      // Mock authentication for the demo
      const user = mockUsers.find(u => u.email === email && u.password === password);
      
      if (!user) {
        throw new Error('Invalid credentials');
      }
      
      const { password: _, ...userWithoutPassword } = user;
      
      setCurrentUser(userWithoutPassword);
      localStorage.setItem('eduChainUser', JSON.stringify(userWithoutPassword));
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email: string, password: string, name: string, role: UserRole) => {
    setLoading(true);
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Check if user already exists
      if (mockUsers.some(u => u.email === email)) {
        throw new Error('User already exists');
      }
      
      // For demo, we'll just pretend they signed up
      const newUser = { 
        id: `user${Date.now()}`,
        name, 
        email, 
        role,
        profileImage: '/placeholder.svg'
      };
      
      setCurrentUser(newUser);
      localStorage.setItem('eduChainUser', JSON.stringify(newUser));
    } catch (error) {
      console.error('Signup error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('eduChainUser');
  };

  return (
    <AuthContext.Provider 
      value={{ 
        currentUser, 
        loading, 
        login, 
        signup, 
        logout,
        isAuthenticated: !!currentUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
