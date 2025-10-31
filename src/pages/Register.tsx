
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import StudentWalletConnect from '@/components/auth/StudentWalletConnect';
import DonorWalletConnect from '@/components/auth/DonorWalletConnect';

type UserRole = 'student' | 'donor' | null;

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>(null);
  const [loading, setLoading] = useState(false);
  const [walletConnected, setWalletConnected] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast({
        title: 'Password error',
        description: 'Passwords do not match',
        variant: 'destructive',
      });
      return;
    }
    
    if (!role) {
      toast({
        title: 'Role selection required',
        description: 'Please select whether you are a student or donor',
        variant: 'destructive',
      });
      return;
    }

    // For students, require wallet connection
    if (role === 'student' && !walletConnected) {
      toast({
        title: 'Wallet required',
        description: 'Students must connect their MetaMask wallet during registration',
        variant: 'destructive',
      });
      return;
    }
    
    setLoading(true);
    
    try {
      await signup(email, password, name, role);
      toast({
        title: 'Registration successful',
        description: 'Your account has been created!',
      });
      navigate('/');
    } catch (error) {
      toast({
        title: 'Registration failed',
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="font-montserrat text-3xl font-bold text-eduPurple-600 dark:text-eduPurple-400">
            EduChain<span className="text-eduBlue-500">Spark</span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Create your account to get started
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sign Up</CardTitle>
            <CardDescription>
              Enter your details to create an account
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleRegister}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              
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
              
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label>I am a:</Label>
                <RadioGroup 
                  value={role || undefined} 
                  onValueChange={(value) => setRole(value as UserRole)}
                  className="flex space-x-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="student" id="student" />
                    <Label htmlFor="student">Student</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="donor" id="donor" />
                    <Label htmlFor="donor">Donor</Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Show wallet connection based on selected role */}
              {role === 'student' && (
                <div className="space-y-2">
                  <Label>MetaMask Wallet (Required for Students)</Label>
                  <StudentWalletConnect
                    onConnected={handleWalletConnected}
                    className="p-3 border rounded-lg bg-secondary/20"
                  />
                </div>
              )}

              {role === 'donor' && (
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
                disabled={loading || (role === 'student' && !walletConnected)}
              >
                {loading ? 'Creating account...' : 'Create account'}
              </Button>
              <div className="text-sm text-center">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="text-eduPurple-600 hover:text-eduPurple-800 font-medium"
                >
                  Login
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Register;
