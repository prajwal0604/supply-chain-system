import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CssBaseline } from '@mui/material';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Unauthorized from './pages/Unauthorized';
import Dashboard from './pages/Dashboard';
import DistributorDashboard from './pages/DistributorDashboard';
import RetailerDashboard from './pages/RetailerDashboard';
import Distributors from './pages/Distributors';
import Retailers from './pages/Retailers';
import ForecastEntry from './pages/ForecastEntry';
import SummaryReport from './pages/SummaryReport';
import DistributorReport from './pages/DistributorReport';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import './App.css';

// Helper component to redirect based on role
const NavigateToDashboard = () => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch(user.role) {
    case 'producer':
      return <Navigate to="/" replace />;
    case 'distributor':
      return <Navigate to="/distributor-dashboard" replace />;
    case 'retailer':
      return <Navigate to="/retailer-dashboard" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

function App() {
  return (
    <ThemeProvider>
      <CssBaseline />
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: { primary: '#22c55e', secondary: '#fff' },
          },
          error: {
            duration: 4000,
            iconTheme: { primary: '#ef4444', secondary: '#fff' },
          },
        }}
      />
      <AuthProvider>
        <Router>
          <Routes>
            {/* ============================================
                PUBLIC ROUTES (No Authentication Required)
                ============================================ */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* ============================================
                PRODUCER ROUTES (Full Access)
                ============================================ */}
            
            {/* Producer Dashboard */}
            <Route path="/" element={
              <ProtectedRoute allowedRoles={['producer']}>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            } />

            {/* Distributors - Producer can view all */}
            <Route path="/distributors" element={
              <ProtectedRoute allowedRoles={['producer']}>
                <Layout>
                  <Distributors />
                </Layout>
              </ProtectedRoute>
            } />

            {/* Retailers - Producer can view all */}
            <Route path="/retailers" element={
              <ProtectedRoute allowedRoles={['producer']}>
                <Layout>
                  <Retailers />
                </Layout>
              </ProtectedRoute>
            } />

            {/* Forecast Entry - Producer can enter for any retailer */}
            <Route path="/forecast" element={
              <ProtectedRoute allowedRoles={['producer']}>
                <Layout>
                  <ForecastEntry />
                </Layout>
              </ProtectedRoute>
            } />

            {/* Summary Report - Producer can view all */}
            <Route path="/summary" element={
              <ProtectedRoute allowedRoles={['producer']}>
                <Layout>
                  <SummaryReport />
                </Layout>
              </ProtectedRoute>
            } />

            {/* Distributor Report - Producer can view all */}
            <Route path="/distributor-report" element={
              <ProtectedRoute allowedRoles={['producer']}>
                <Layout>
                  <DistributorReport />
                </Layout>
              </ProtectedRoute>
            } />

            {/* ============================================
                PROFILE & SETTINGS (All Authenticated Users)
                ============================================ */}
            
            <Route path="/profile" element={
              <ProtectedRoute allowedRoles={['producer', 'distributor', 'retailer']}>
                <Layout>
                  <Profile />
                </Layout>
              </ProtectedRoute>
            } />

            <Route path="/settings" element={
              <ProtectedRoute allowedRoles={['producer', 'distributor', 'retailer']}>
                <Layout>
                  <Settings />
                </Layout>
              </ProtectedRoute>
            } />

            {/* ============================================
                DISTRIBUTOR ROUTES (Limited Access)
                ============================================ */}

            {/* Distributor Dashboard */}
            <Route path="/distributor-dashboard" element={
              <ProtectedRoute allowedRoles={['distributor']}>
                <Layout>
                  <DistributorDashboard />
                </Layout>
              </ProtectedRoute>
            } />

            {/* Distributors - Distributor can view */}
            <Route path="/distributors-distributor" element={
              <ProtectedRoute allowedRoles={['distributor']}>
                <Layout>
                  <Distributors />
                </Layout>
              </ProtectedRoute>
            } />

            {/* Retailers - Distributor can view their retailers */}
            <Route path="/retailers-distributor" element={
              <ProtectedRoute allowedRoles={['distributor']}>
                <Layout>
                  <Retailers />
                </Layout>
              </ProtectedRoute>
            } />

            {/* Forecast Entry - Distributor can enter for their retailers */}
            <Route path="/forecast-distributor" element={
              <ProtectedRoute allowedRoles={['distributor']}>
                <Layout>
                  <ForecastEntry />
                </Layout>
              </ProtectedRoute>
            } />

            {/* Summary Report - Distributor can view */}
            <Route path="/summary-distributor" element={
              <ProtectedRoute allowedRoles={['distributor']}>
                <Layout>
                  <SummaryReport />
                </Layout>
              </ProtectedRoute>
            } />

            {/* Distributor Report - Distributor can view their own */}
            <Route path="/distributor-report-distributor" element={
              <ProtectedRoute allowedRoles={['distributor']}>
                <Layout>
                  <DistributorReport />
                </Layout>
              </ProtectedRoute>
            } />

            {/* ============================================
                RETAILER ROUTES (Very Limited)
                ============================================ */}

            {/* Retailer Dashboard */}
            <Route path="/retailer-dashboard" element={
              <ProtectedRoute allowedRoles={['retailer']}>
                <Layout>
                  <RetailerDashboard />
                </Layout>
              </ProtectedRoute>
            } />

            {/* Forecast Entry - Retailer can enter their own forecasts */}
            <Route path="/forecast-retailer" element={
              <ProtectedRoute allowedRoles={['retailer']}>
                <Layout>
                  <ForecastEntry />
                </Layout>
              </ProtectedRoute>
            } />

            {/* Summary Report - Retailer can view only their own */}
            <Route path="/summary-retailer" element={
              <ProtectedRoute allowedRoles={['retailer']}>
                <Layout>
                  <SummaryReport />
                </Layout>
              </ProtectedRoute>
            } />

            {/* ============================================
                FALLBACK ROUTE
                ============================================ */}

            {/* Catch all - redirect to appropriate dashboard based on role */}
            <Route path="*" element={<NavigateToDashboard />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;