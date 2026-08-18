import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Divider,
  Switch,
  FormControlLabel,
  Button,
  Alert,
  Slider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Paper,
  useTheme,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from '@mui/material';
import {
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon,
  Notifications as NotificationsIcon,
  Security as SecurityIcon,
  Language as LanguageIcon,
  Palette as PaletteIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Lock as LockIcon,
} from '@mui/icons-material';
import { useTheme as useCustomTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Settings = () => {
  const theme = useTheme();
  const { darkMode, toggleDarkMode } = useCustomTheme();
  const { user, logout } = useAuth();
  const isDarkMode = theme.palette.mode === 'dark';
  const [loading, setLoading] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Settings state
  const [settings, setSettings] = useState({
    notifications: true,
    emailUpdates: true,
    language: 'en',
    fontSize: 16,
    autoSave: true,
  });

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveSettings = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Settings saved successfully!');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    // Password change logic would go here
    toast.success('Password changed successfully!');
    setShowPasswordDialog(false);
  };

  const handleDeleteAccount = async () => {
    // Account deletion logic would go here
    toast.success('Account deleted successfully');
    setShowDeleteDialog(false);
    logout();
  };

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#1a1a2e' }}>
          ⚙️ Settings
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Manage your application preferences and account settings
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Appearance Settings */}
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <PaletteIcon sx={{ color: '#6366f1' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Appearance
                </Typography>
              </Box>
              <Divider sx={{ mb: 3 }} />
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Paper
                    sx={{
                      p: 3,
                      borderRadius: 2,
                      bgcolor: isDarkMode ? 'rgba(255,255,255,0.05)' : '#f8fafc',
                      cursor: 'pointer',
                      border: darkMode ? '2px solid #6366f1' : '2px solid transparent',
                      '&:hover': {
                        borderColor: '#6366f1',
                      },
                    }}
                    onClick={toggleDarkMode}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        {darkMode ? <DarkModeIcon sx={{ color: '#818cf8' }} /> : <LightModeIcon sx={{ color: '#f59e0b' }} />}
                        <Box>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {darkMode ? 'Dark Mode' : 'Light Mode'}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {darkMode ? 'Currently using dark theme' : 'Currently using light theme'}
                          </Typography>
                        </Box>
                      </Box>
                      <Switch checked={darkMode} onChange={toggleDarkMode} />
                    </Box>
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ p: 3, borderRadius: 2, bgcolor: isDarkMode ? 'rgba(255,255,255,0.05)' : '#f8fafc' }}>
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                      Font Size
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="caption">A</Typography>
                      <Slider
                        value={settings.fontSize}
                        onChange={(e, val) => handleSettingChange('fontSize', val)}
                        min={12}
                        max={24}
                        sx={{ flex: 1 }}
                      />
                      <Typography variant="caption" sx={{ fontSize: settings.fontSize }}>
                        A
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="textSecondary">
                      Current size: {settings.fontSize}px
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Notification Settings */}
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <NotificationsIcon sx={{ color: '#6366f1' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Notifications
                </Typography>
              </Box>
              <Divider sx={{ mb: 3 }} />
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.notifications}
                        onChange={(e) => handleSettingChange('notifications', e.target.checked)}
                      />
                    }
                    label="Enable Notifications"
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.emailUpdates}
                        onChange={(e) => handleSettingChange('emailUpdates', e.target.checked)}
                      />
                    }
                    label="Email Updates"
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.autoSave}
                        onChange={(e) => handleSettingChange('autoSave', e.target.checked)}
                      />
                    }
                    label="Auto-save Changes"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Language & Region */}
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <LanguageIcon sx={{ color: '#6366f1' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Language & Region
                </Typography>
              </Box>
              <Divider sx={{ mb: 3 }} />
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Language</InputLabel>
                    <Select
                      value={settings.language}
                      label="Language"
                      onChange={(e) => handleSettingChange('language', e.target.value)}
                    >
                      <MenuItem value="en">English</MenuItem>
                      <MenuItem value="es">Spanish</MenuItem>
                      <MenuItem value="fr">French</MenuItem>
                      <MenuItem value="de">German</MenuItem>
                      <MenuItem value="hi">Hindi</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Time Zone</InputLabel>
                    <Select
                      value="UTC"
                      label="Time Zone"
                      disabled
                    >
                      <MenuItem value="UTC">UTC (UTC)</MenuItem>
                      <MenuItem value="IST">IST (UTC+5:30)</MenuItem>
                      <MenuItem value="EST">EST (UTC-5)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Security Settings */}
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <SecurityIcon sx={{ color: '#6366f1' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Security
                </Typography>
              </Box>
              <Divider sx={{ mb: 3 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<LockIcon />}
                    onClick={() => setShowPasswordDialog(true)}
                    sx={{ textTransform: 'none' }}
                  >
                    Change Password
                  </Button>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Button
                    fullWidth
                    variant="outlined"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={() => setShowDeleteDialog(true)}
                    sx={{ textTransform: 'none' }}
                  >
                    Delete Account
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Save Button */}
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
                onClick={handleSaveSettings}
                disabled={loading}
                sx={{
                  bgcolor: '#6366f1',
                  '&:hover': { bgcolor: '#4f46e5' },
                  textTransform: 'none',
                  px: 4,
                }}
              >
                {loading ? 'Saving...' : 'Save All Settings'}
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Change Password Dialog */}
      <Dialog open={showPasswordDialog} onClose={() => setShowPasswordDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <LockIcon sx={{ mr: 1, color: '#6366f1' }} />
          Change Password
        </DialogTitle>
        <form onSubmit={handleChangePassword}>
          <DialogContent>
            <TextField
              fullWidth
              type="password"
              label="Current Password"
              margin="normal"
              required
            />
            <TextField
              fullWidth
              type="password"
              label="New Password"
              margin="normal"
              required
            />
            <TextField
              fullWidth
              type="password"
              label="Confirm New Password"
              margin="normal"
              required
            />
            <Alert severity="info" sx={{ mt: 2 }}>
              Password must be at least 6 characters long.
            </Alert>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowPasswordDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained" sx={{ bgcolor: '#6366f1' }}>
              Change Password
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Account Dialog */}
      <Dialog open={showDeleteDialog} onClose={() => setShowDeleteDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ color: '#ef4444' }}>
          <DeleteIcon sx={{ mr: 1, color: '#ef4444' }} />
          Delete Account
        </DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            Warning: This action cannot be undone!
          </Alert>
          <Typography variant="body2" color="textSecondary">
            Are you sure you want to delete your account? All your data will be permanently removed.
          </Typography>
          <TextField
            fullWidth
            label="Type 'DELETE' to confirm"
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
          <Button
            onClick={handleDeleteAccount}
            variant="contained"
            color="error"
            sx={{ textTransform: 'none' }}
          >
            Delete Account
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Settings;