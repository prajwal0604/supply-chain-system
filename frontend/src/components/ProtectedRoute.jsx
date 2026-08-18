import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CircularProgress, Box } from '@mui/material';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, loading, hasRole, user } = useAuth();
  const location = useLocation();

  console.log('🔒 ProtectedRoute check:', {
    isAuthenticated,
    loading,
    user,
    allowedRoles,
    currentPath: location.pathname
  });

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    console.log('❌ Not authenticated, redirecting to login');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !hasRole(allowedRoles)) {
    console.log(`❌ Role '${user?.role}' not allowed. Allowed: ${allowedRoles}`);
    return <Navigate to="/unauthorized" replace />;
  }

  console.log('✅ Access granted');
  return children;
};

export default ProtectedRoute;