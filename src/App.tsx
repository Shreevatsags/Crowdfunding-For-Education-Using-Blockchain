
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import MainLayout from "./components/layout/MainLayout";
import { WalletProvider } from "./context/WalletContext";

// Pages
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import Campaigns from "./pages/Campaigns";
import CampaignDetail from "./pages/CampaignDetail";
import Profile from "./pages/Profile";

// Student Pages
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentCampaigns from "./pages/student/StudentCampaigns";
import CreateCampaign from "./pages/student/CreateCampaign";

// Donor Pages
import DonorDashboard from "./pages/donor/DonorDashboard";
import DonorDonations from "./pages/donor/DonorDonations";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import DocumentVerification from "./pages/admin/DocumentVerification";

// Protected Route Component
const ProtectedRoute = ({ children, requiredRole }: { children: React.ReactNode, requiredRole?: string }) => {
  const { currentUser, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (requiredRole && currentUser?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

// Configure query client
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <WalletProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<MainLayout />}>
                <Route index element={<Index />} />
                <Route path="campaigns" element={<Campaigns />} />
                <Route path="campaigns/:id" element={<CampaignDetail />} />
                
                {/* Profile Route - Protected */}
                <Route 
                  path="profile" 
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Student Routes */}
                <Route 
                  path="student" 
                  element={
                    <ProtectedRoute requiredRole="student">
                      <StudentDashboard />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="student/campaigns" 
                  element={
                    <ProtectedRoute requiredRole="student">
                      <StudentCampaigns />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="student/create-campaign" 
                  element={
                    <ProtectedRoute requiredRole="student">
                      <CreateCampaign />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Donor Routes */}
                <Route 
                  path="donor" 
                  element={
                    <ProtectedRoute requiredRole="donor">
                      <DonorDashboard />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="donor/donations" 
                  element={
                    <ProtectedRoute requiredRole="donor">
                      <DonorDonations />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Admin Routes */}
                <Route 
                  path="admin" 
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminDashboard />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="admin/verifications" 
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <DocumentVerification />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Catch-All Route */}
                <Route path="*" element={<NotFound />} />
              </Route>
              
              {/* Auth Routes (Outside MainLayout) */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </WalletProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
