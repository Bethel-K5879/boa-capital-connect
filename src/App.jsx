import { ThemeProvider } from 'next-themes'
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import AppLayout from '@/components/AppLayout';
import { lazy, Suspense } from 'react';

// Pages chargées à la demande : le premier écran arrive plus vite sur mobile
const Home = lazy(() => import('@/pages/Home'));
const Markets = lazy(() => import('@/pages/Markets'));
const SecurityDetail = lazy(() => import('@/pages/SecurityDetail'));
const Account = lazy(() => import('@/pages/Account'));
const Funds = lazy(() => import('@/pages/Funds'));
const FundDetail = lazy(() => import('@/pages/FundDetail'));
const Arbitrage = lazy(() => import('@/pages/Arbitrage'));
const Learn = lazy(() => import('@/pages/Learn'));
const History = lazy(() => import('@/pages/History'));
const PaymentReturn = lazy(() => import('@/pages/PaymentReturn'));
const Login = lazy(() => import('@/pages/Login'));
const Register = lazy(() => import('@/pages/Register'));
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/ResetPassword'));
import ProtectedRoute from '@/components/ProtectedRoute';
import PageLoader from '@/components/layout/PageLoader';
import OnboardingGate from '@/components/onboarding/OnboardingGate';
// Add page imports here

const RouteFallback = () => <PageLoader />;

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    }
  }

  // Render the main app
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/markets" element={<Markets />} />
          <Route path="/securities/:symbol" element={<SecurityDetail />} />
          <Route path="/account" element={<Account />} />
          <Route path="/deposits" element={<Navigate to="/account?tab=depots" replace />} />
          <Route path="/funds" element={<Funds />} />
          <Route path="/funds/:id" element={<FundDetail />} />
          <Route path="/my-subscriptions" element={<Navigate to="/account?tab=souscriptions" replace />} />
          <Route path="/arbitrage" element={<Arbitrage />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/history" element={<History />} />
          <Route path="/payment/return" element={<PaymentReturn />} />
          <Route path="/transactions" element={<Navigate to="/account?tab=historique" replace />} />
          <Route path="/profile" element={<Navigate to="/account?tab=profil" replace />} />
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
      </Routes>
    </Suspense>
  );
};


function App() {

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <AuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            <ScrollToTop />
            <AuthenticatedApp />
            <OnboardingGate />
          </Router>
          <Toaster />
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App