import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Container,
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
  Divider,
  useTheme,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  LockOutlined,
  PersonOutlined,
  Storefront,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const theme = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, getDefaultRoute, user } = useAuth();
  const navigate = useNavigate();
  const isSubmitting = useRef(false);
  const isMounted = useRef(true);

  const isDarkMode = theme.palette.mode === 'dark';

  // Cleanup on unmount
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Watch for user changes and redirect
  useEffect(() => {
    if (user && !loading) {
      console.log('👤 User detected in Login component:', user);
      const defaultRoute = getDefaultRoute();
      console.log('📍 Redirecting to:', defaultRoute);
      navigate(defaultRoute, { replace: true });
    }
  }, [user, loading, navigate, getDefaultRoute]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Prevent double submission
    if (isSubmitting.current || loading) {
      console.log('⚠️ Submission already in progress');
      return;
    }

    setError('');
    setLoading(true);
    isSubmitting.current = true;

    console.log('🔐 Submitting login for:', username);

    try {
      const result = await login(username, password);
      console.log('📝 Login result:', result);
      
      if (result.success) {
        console.log('✅ Login successful, user should be redirected by useEffect');
        // The useEffect will handle navigation when user state updates
        setLoading(false);
        isSubmitting.current = false;
      } else {
        console.log('❌ Login failed:', result.error);
        setError(result.error);
        setLoading(false);
        isSubmitting.current = false;
      }
    } catch (err) {
      console.error('❌ Login error:', err);
      setError('An unexpected error occurred');
      setLoading(false);
      isSubmitting.current = false;
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: isDarkMode ? '#0f172a' : '#f8fafc',
        p: 2,
      }}
    >
      <Container maxWidth="sm">
        <Card
          sx={{
            borderRadius: 4,
            boxShadow: isDarkMode 
              ? '0 20px 60px rgba(0,0,0,0.4)' 
              : '0 20px 60px rgba(0,0,0,0.1)',
            overflow: 'hidden',
            backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
          }}
        >
          {/* Header */}
          <Box
            sx={{
              background: isDarkMode 
                ? 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)'
                : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              p: 3,
              textAlign: 'center',
              borderBottom: isDarkMode ? '1px solid #334155' : 'none',
            }}
          >
            <Storefront 
              sx={{ 
                fontSize: 48, 
                color: isDarkMode ? '#818cf8' : 'white', 
                mb: 1 
              }} 
            />
            <Typography 
              variant="h4" 
              sx={{ 
                color: isDarkMode ? '#f1f5f9' : 'white', 
                fontWeight: 700 
              }}
            >
              SupplyChain
            </Typography>
            <Typography 
              variant="body2" 
              sx={{ 
                color: isDarkMode ? '#94a3b8' : 'rgba(255,255,255,0.8)' 
              }}
            >
              Supply Chain Management System
            </Typography>
          </Box>

          <CardContent sx={{ p: 4 }}>
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <Typography 
                variant="h5" 
                sx={{ 
                  fontWeight: 700, 
                  color: isDarkMode ? '#f1f5f9' : '#1a1a2e' 
                }}
              >
                Welcome Back
              </Typography>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: isDarkMode ? '#94a3b8' : '#64748b' 
                }}
              >
                Sign in to access your supply chain dashboard
              </Typography>
            </Box>

            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                margin="normal"
                required
                disabled={loading}
                autoComplete="username"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: isDarkMode ? '#334155' : '#e2e8f0',
                    },
                  },
                  '& .MuiInputLabel-root': {
                    color: isDarkMode ? '#94a3b8' : '#64748b',
                  },
                  '& .MuiInputBase-input': {
                    color: isDarkMode ? '#f1f5f9' : '#1a1a2e',
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutlined sx={{ color: '#64748b' }} />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                margin="normal"
                required
                disabled={loading}
                autoComplete="current-password"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: isDarkMode ? '#334155' : '#e2e8f0',
                    },
                  },
                  '& .MuiInputLabel-root': {
                    color: isDarkMode ? '#94a3b8' : '#64748b',
                  },
                  '& .MuiInputBase-input': {
                    color: isDarkMode ? '#f1f5f9' : '#1a1a2e',
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined sx={{ color: '#64748b' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        disabled={loading}
                        sx={{ color: '#64748b' }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                sx={{
                  mt: 3,
                  py: 1.5,
                  bgcolor: '#6366f1',
                  '&:hover': { bgcolor: '#4f46e5' },
                  borderRadius: 2,
                  textTransform: 'none',
                  fontSize: '1rem',
                  fontWeight: 600,
                }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
              </Button>
            </form>

            {/* Sign Up Link */}
            <Divider sx={{ my: 3 }}>
              <Typography 
                variant="caption" 
                sx={{ 
                  color: isDarkMode ? '#94a3b8' : '#64748b' 
                }}
              >
                New to SupplyChain?
              </Typography>
            </Divider>

            <Box sx={{ textAlign: 'center' }}>
              <Button
                component={Link}
                to="/signup"
                variant="outlined"
                fullWidth
                sx={{
                  textTransform: 'none',
                  borderColor: isDarkMode ? '#334155' : '#e2e8f0',
                  color: isDarkMode ? '#94a3b8' : '#64748b',
                  '&:hover': {
                    borderColor: '#6366f1',
                    color: '#6366f1',
                    bgcolor: isDarkMode ? 'rgba(99,102,241,0.1)' : 'rgba(99,102,241,0.05)',
                  },
                }}
              >
                Create New Account
              </Button>
            </Box>

            {/* Footer */}
            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Typography 
                variant="caption" 
                sx={{ 
                  color: isDarkMode ? '#94a3b8' : '#64748b' 
                }}
              >
                Don't have an account? Contact your administrator.
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default Login;