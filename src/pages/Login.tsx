
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import StudentWalletConnect from '@/components/auth/StudentWalletConnect';
import DonorWalletConnect from '@/components/auth/DonorWalletConnect';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [walletConnected, setWalletConnected] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const isStudentEmail = email.includes('student');
  const isDonorEmail = email.includes('donor');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // For students, ensure wallet is connected before login
    if (isStudentEmail && !walletConnected) {
      toast({
        title: 'Wallet required',
        description: 'Students must connect their MetaMask wallet before logging in',
        variant: 'destructive',
      });
      return;
    }
    
    setLoading(true);
    
    try {
      await login(email, password);
      navigate('/');
    } catch (error) {
      toast({
        title: 'Login failed',
        description: error instanceof Error ? error.message : 'Invalid credentials',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleWalletConnected = (address: string) => {
    setWalletConnected(true);
    toast({
      title: 'Wallet connected',
      description: `Connected ${address.slice(0, 6)}...${address.slice(-4)}`,
    });
  };

  // Demo login credentials
  const demoCredentials = [
    { role: 'Student', email: 'student@example.com', password: 'password' },
    { role: 'Donor', email: 'donor@example.com', password: 'password' },
    { role: 'Admin', email: 'admin@example.com', password: 'password' },
  ];

  const setDemoUser = (email: string, password: string) => {
    setEmail(email);
    setPassword(password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="font-montserrat text-3xl font-bold text-eduPurple-600 dark:text-eduPurple-400">
            EduChain<span className="text-eduBlue-500">Spark</span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Blockchain-powered education funding platform
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {/* Show wallet connection for students */}
              {isStudentEmail && (
                <div className="space-y-2">
                  <Label>MetaMask Wallet (Required for Students)</Label>
                  <StudentWalletConnect
                    onConnected={handleWalletConnected}
                    className="p-3 border rounded-lg bg-secondary/20"
                  />
                </div>
              )}

              {/* Show wallet connection for donors */}
              {isDonorEmail && (
                <div className="space-y-2">
                  <Label>MetaMask Wallet (Optional for Donors)</Label>
                  <DonorWalletConnect
                    onWalletConnected={handleWalletConnected}
                    className="p-3 border rounded-lg bg-secondary/20"
                  />
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              <Button 
                type="submit" 
                className="w-full" 
                disabled={loading || (isStudentEmail && !walletConnected)}
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </Button>
              <div className="text-sm text-center">
                Don't have an account?{' '}
                <Link
                  to="/register"
                  className="text-eduPurple-600 hover:text-eduPurple-800 font-medium"
                >
                  Sign up
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>

        <div className="mt-4 text-center text-sm text-gray-500">
          <p>Demo accounts:</p>
          <p>Student: student@example.com / password</p>
          <p>Donor: donor@example.com / password</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
