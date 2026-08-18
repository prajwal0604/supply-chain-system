import React, { useState } from 'react';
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
  Chip,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  useTheme,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  LockOutlined,
  PersonOutlined,
  Storefront,
  EmailOutlined,
  HowToRegOutlined,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const Signup = () => {
  const theme = useTheme();
  const { register } = useAuth();
  const navigate = useNavigate();
  const isDarkMode = theme.palette.mode === 'dark';
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'retailer',
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const result = await register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      });

      if (result.success) {
        toast.success('Registration successful! Please login.');
        navigate('/login');
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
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
              Create Account
            </Typography>
            <Typography 
              variant="body2" 
              sx={{ 
                color: isDarkMode ? '#94a3b8' : 'rgba(255,255,255,0.8)' 
              }}
            >
              Register for Supply Chain Management System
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
                Get Started
              </Typography>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: isDarkMode ? '#94a3b8' : '#64748b' 
                }}
              >
                Create your account to access the system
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
                name="username"
                value={formData.username}
                onChange={handleChange}
                margin="normal"
                required
                disabled={loading}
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
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                margin="normal"
                required
                disabled={loading}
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
                      <EmailOutlined sx={{ color: '#64748b' }} />
                    </InputAdornment>
                  ),
                }}
              />

              <FormControl 
                fullWidth 
                margin="normal"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: isDarkMode ? '#334155' : '#e2e8f0',
                    },
                  },
                  '& .MuiInputLabel-root': {
                    color: isDarkMode ? '#94a3b8' : '#64748b',
                  },
                  '& .MuiSelect-select': {
                    color: isDarkMode ? '#f1f5f9' : '#1a1a2e',
                  },
                }}
              >
                <InputLabel>Role</InputLabel>
                <Select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  label="Role"
                  disabled={loading}
                >
                  <MenuItem value="producer">Producer</MenuItem>
                  <MenuItem value="distributor">Distributor</MenuItem>
                  <MenuItem value="retailer">Retailer</MenuItem>
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                margin="normal"
                required
                disabled={loading}
                helperText="Password must be at least 6 characters"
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

              <TextField
                fullWidth
                label="Confirm Password"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={handleChange}
                margin="normal"
                required
                disabled={loading}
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
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        edge="end"
                        disabled={loading}
                        sx={{ color: '#64748b' }}
                      >
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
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
                startIcon={loading ? <CircularProgress size={24} color="inherit" /> : <HowToRegOutlined />}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>

            <Divider sx={{ my: 3 }}>
              <Typography 
                variant="caption" 
                sx={{ 
                  color: isDarkMode ? '#94a3b8' : '#64748b' 
                }}
              >
                Already have an account?
              </Typography>
            </Divider>

            <Box sx={{ textAlign: 'center' }}>
              <Button
                component={Link}
                to="/login"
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
                Sign In Instead
              </Button>
            </Box>

            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Typography 
                variant="caption" 
                sx={{ 
                  color: isDarkMode ? '#94a3b8' : '#64748b' 
                }}
              >
                By creating an account, you agree to our Terms of Service
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default Signup;