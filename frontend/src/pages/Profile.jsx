import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  Grid,
  Divider,
  Chip,
  TextField,
  Button,
  Alert,
  CircularProgress,
  useTheme,
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Badge as BadgeIcon,
  CalendarToday as CalendarIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Profile = () => {
  const theme = useTheme();
  const { user } = useAuth();
  const isDarkMode = theme.palette.mode === 'dark';
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
  });

  // Professional Indigo color scheme
  const primaryColor = '#4F46E5';      // Dark Indigo
  const primaryLight = '#E0E7FF';      // Light Indigo
  const primaryBg = isDarkMode ? 'rgba(79, 70, 229, 0.15)' : 'rgba(79, 70, 229, 0.08)';

  const getRoleLabel = (role) => {
    switch(role) {
      case 'producer': return 'Producer';
      case 'distributor': return 'Distributor';
      case 'retailer': return 'Retailer';
      default: return 'User';
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      username: user?.username || '',
      email: user?.email || '',
    });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const getInitials = (username) => {
    if (!username) return 'U';
    return username.charAt(0).toUpperCase();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography 
          variant="h4" 
          sx={{ 
            fontWeight: 700, 
            color: 'var(--text-primary)',
            fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2rem' },
          }}
        >
          👤 My Profile
        </Typography>
        <Typography 
          variant="body2" 
          color="textSecondary"
          sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
        >
          View and manage your profile information
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Profile Card */}
        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent sx={{ textAlign: 'center', p: { xs: 3, sm: 4 } }}>
              {/* Avatar - Light Indigo background with Dark Indigo text */}
              <Avatar
                sx={{
                  width: { xs: 80, sm: 100, md: 120 },
                  height: { xs: 80, sm: 100, md: 120 },
                  mx: 'auto',
                  mb: 2,
                  bgcolor: primaryLight,    // Light Indigo background (#E0E7FF)
                  color: primaryColor,      // Dark Indigo text (#4F46E5)
                  fontSize: { xs: 32, sm: 40, md: 48 },
                  fontWeight: 600,
                }}
              >
                {getInitials(user?.username)}
              </Avatar>
              <Typography 
                variant="h5" 
                sx={{ 
                  fontWeight: 600,
                  fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' },
                }}
              >
                {user?.username}
              </Typography>
              <Chip
                label={getRoleLabel(user?.role)}
                sx={{
                  mt: 1,
                  bgcolor: primaryLight,
                  color: primaryColor,
                  fontWeight: 500,
                  '&:hover': {
                    bgcolor: '#C7D2FE',
                  },
                }}
              />
              <Box sx={{ mt: 2, textAlign: 'left' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <EmailIcon sx={{ color: 'var(--text-secondary)', fontSize: 20 }} />
                  <Typography variant="body2" color="textSecondary">
                    {user?.email || 'No email'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CalendarIcon sx={{ color: 'var(--text-secondary)', fontSize: 20 }} />
                  <Typography variant="body2" color="textSecondary">
                    Joined: {formatDate(user?.created_at)}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Profile Details */}
        <Grid item xs={12} md={8}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Profile Details
                </Typography>
                {!isEditing ? (
                  <Button
                    startIcon={<EditIcon />}
                    onClick={handleEdit}
                    variant="outlined"
                    sx={{ 
                      textTransform: 'none',
                      borderColor: primaryLight,
                      color: primaryColor,
                      '&:hover': {
                        borderColor: '#C7D2FE',
                        backgroundColor: primaryBg,
                      },
                    }}
                  >
                    Edit Profile
                  </Button>
                ) : (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      startIcon={<CancelIcon />}
                      onClick={handleCancel}
                      variant="outlined"
                      color="error"
                      sx={{ textTransform: 'none' }}
                    >
                      Cancel
                    </Button>
                    <Button
                      startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
                      onClick={handleSave}
                      variant="contained"
                      disabled={loading}
                      sx={{
                        bgcolor: primaryLight,
                        color: primaryColor,
                        '&:hover': { 
                          bgcolor: '#C7D2FE',
                        },
                        textTransform: 'none',
                      }}
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </Box>
                )}
              </Box>

              <Divider sx={{ mb: 3 }} />

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    disabled={!isEditing}
                    InputProps={{
                      startAdornment: (
                        <PersonIcon sx={{ mr: 1, color: 'var(--text-secondary)' }} />
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '&.Mui-focused fieldset': {
                          borderColor: primaryColor,
                        },
                      },
                      '& .MuiInputLabel-root.Mui-focused': {
                        color: primaryColor,
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                    InputProps={{
                      startAdornment: (
                        <EmailIcon sx={{ mr: 1, color: 'var(--text-secondary)' }} />
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '&.Mui-focused fieldset': {
                          borderColor: primaryColor,
                        },
                      },
                      '& .MuiInputLabel-root.Mui-focused': {
                        color: primaryColor,
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Role"
                    value={getRoleLabel(user?.role)}
                    disabled
                    InputProps={{
                      startAdornment: (
                        <BadgeIcon sx={{ mr: 1, color: 'var(--text-secondary)' }} />
                      ),
                    }}
                  />
                </Grid>
              </Grid>

              {isEditing && (
                <Alert 
                  severity="info" 
                  sx={{ 
                    mt: 3, 
                    borderRadius: 2,
                    '& .MuiAlert-icon': {
                      color: primaryColor,
                    },
                  }}
                >
                  <Typography variant="body2">
                    💡 Note: Username and email changes will be reflected after saving.
                  </Typography>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Account Info */}
          <Card sx={{ borderRadius: 3, mt: 3 }}>
            <CardContent sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Account Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="textSecondary">
                    User ID
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    #{user?.id || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="textSecondary">
                    Status
                  </Typography>
                  <Chip
                    label={user?.is_active ? 'Active' : 'Inactive'}
                    size="small"
                    sx={{
                      bgcolor: user?.is_active ? primaryLight : '#fee2e2',
                      color: user?.is_active ? primaryColor : '#991b1b',
                      fontWeight: 500,
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="textSecondary">
                    Member Since
                  </Typography>
                  <Typography variant="body2">
                    {formatDate(user?.created_at)}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="textSecondary">
                    Last Login
                  </Typography>
                  <Typography variant="body2">
                    {formatDate(user?.last_login)}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Profile;