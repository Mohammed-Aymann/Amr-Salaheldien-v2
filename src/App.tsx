import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { Toaster } from '@/components/ui/sonner';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Header from './sections/Header';
import Footer from './sections/Footer';
import Home from './pages/Home';
import ContactPage from './pages/ContactPage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import UpdatePassword from './pages/UpdatePassword';
import DashboardLayout from './components/layout/DashboardLayout';
import AdminOverview from './pages/admin/AdminOverview';
import AdminClientsList from './pages/admin/AdminClientsList';
import AdminClientProfile from './pages/admin/AdminClientProfile';
import AdminPrograms from './pages/admin/AdminPrograms';
import AdminProgramBuilder from './pages/admin/AdminProgramBuilder';
import AdminDietBuilder from './pages/admin/AdminDietBuilder';
import AdminExerciseLibrary from './pages/admin/AdminExerciseLibrary';
import AdminFoodLibrary from './pages/admin/AdminFoodLibrary';
import AdminSettings from './pages/admin/AdminSettings';
import ClientOverview from './pages/client/ClientOverview';
import ClientWorkout from './pages/client/ClientWorkout';
import ClientDiet from './pages/client/ClientDiet';
import ClientCheckIn from './pages/client/ClientCheckIn';
import ClientOnboarding from './pages/client/ClientOnboarding';
import ClientSettings from './pages/client/ClientSettings';
import ClientProgress from './pages/client/ClientProgress';
import PendingApproval from './pages/client/PendingApproval';
import AccountInactive from './pages/client/AccountInactive';
import NotFound from './pages/NotFound';

function ScrollToHash() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const element = document.getElementById(location.hash.slice(1));
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location]);

  return null;
}

function ConditionalHeader() {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/admin') || location.pathname.startsWith('/dashboard') || location.pathname === '/onboarding';
  
  if (isDashboard) {
    return null;
  }
  return <Header />;
}

function ConditionalFooter() {
  const location = useLocation();
  const hiddenRoutes = ['/login', '/register', '/onboarding', '/forgot-password', '/update-password'];
  const isDashboard = location.pathname.startsWith('/admin') || location.pathname.startsWith('/dashboard');
  
  if (hiddenRoutes.includes(location.pathname) || isDashboard) {
    return null;
  }
  
  return <Footer />;
}

function App() {
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToHash />
          <div className="relative min-h-screen bg-[#0a0a0a] text-left rtl:text-right" dir="auto">
            <div className="grain-overlay" />
            
            <ConditionalHeader />
            
            <main className="relative flex-1">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/update-password" element={<UpdatePassword />} />

                {/* Onboarding Route */}
                <Route 
                  path="/onboarding" 
                  element={
                    <ProtectedRoute>
                      <ClientOnboarding />
                    </ProtectedRoute>
                  } 
                />
                
                <Route 
                  path="/pending-approval" 
                  element={
                    <ProtectedRoute>
                      <PendingApproval />
                    </ProtectedRoute>
                  } 
                />

                <Route 
                  path="/account-inactive" 
                  element={
                    <ProtectedRoute>
                      <AccountInactive />
                    </ProtectedRoute>
                  } 
                />

                {/* Admin Protected Routes */}
                <Route 
                  element={
                    <ProtectedRoute requireAdmin>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/admin" element={<AdminOverview />} />
                  <Route path="/admin/clients" element={<AdminClientsList />} />
                  <Route path="/admin/clients/:clientId" element={<AdminClientProfile />} />
                  <Route path="/admin/programs" element={<AdminPrograms />} />
                  <Route path="/admin/programs/builder" element={<AdminProgramBuilder />} />
                  <Route path="/admin/diet-builder" element={<AdminDietBuilder />} />
                  <Route path="/admin/exercises" element={<AdminExerciseLibrary />} />
                  <Route path="/admin/foods" element={<AdminFoodLibrary />} />
                  <Route path="/admin/settings" element={
                    <ProtectedRoute requireSuperAdmin>
                      <AdminSettings />
                    </ProtectedRoute>
                  } />
                </Route>

                {/* Client Protected Routes */}
                <Route 
                  element={
                    <ProtectedRoute>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/dashboard" element={<ClientOverview />} />
                  <Route path="/dashboard/workout" element={<ClientWorkout />} />
                  <Route path="/dashboard/diet" element={<ClientDiet />} />
                  <Route path="/dashboard/check-in" element={<ClientCheckIn />} />
                  <Route path="/dashboard/progress" element={<ClientProgress />} />
                  <Route path="/dashboard/settings" element={<ClientSettings />} />
                </Route>

                {/* 404 Catch All */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            
            <ConditionalFooter />
          </div>
          <Toaster />
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;

