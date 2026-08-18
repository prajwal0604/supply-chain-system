import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Box,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Avatar,
  Menu,
  MenuItem,
  useTheme,
  useMediaQuery,
  Switch,
  Divider,
  Chip,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Storefront,
  People,
  Assessment,
  BarChart,
  Dashboard as DashboardIcon,
  Backup,
  AccountCircle,
  Settings,
  Logout,
  Brightness4,
  Brightness7,
} from '@mui/icons-material';
import { useTheme as useCustomTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const drawerWidth = 240;

function Layout({ children }) {
  const theme = useTheme();
  const { darkMode, toggleDarkMode } = useCustomTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
    navigate('/login');
  };

  const getInitials = (username) => {
    if (!username) return 'U';
    return username.charAt(0).toUpperCase();
  };

  const getRoleLabel = (role) => {
    switch(role) {
      case 'producer': return 'Producer';
      case 'distributor': return 'Distributor';
      case 'retailer': return 'Retailer';
      default: return 'User';
    }
  };

  // Role-based menu items
  const getMenuItems = () => {
    if (!user) {
      return [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
      ];
    }

    switch(user.role) {
      case 'producer':
        return [
          { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
          { text: 'Distributors', icon: <Storefront />, path: '/distributors' },
          { text: 'Retailers', icon: <People />, path: '/retailers' },
          { text: 'Forecast Entry', icon: <Assessment />, path: '/forecast' },
          { text: 'Summary Report', icon: <BarChart />, path: '/summary' },
          { text: 'Distributor Report', icon: <DashboardIcon />, path: '/distributor-report' },
        ];

      case 'distributor':
        return [
          { text: 'Dashboard', icon: <DashboardIcon />, path: '/distributor-dashboard' },
          { text: 'My Retailers', icon: <People />, path: '/retailers' },
          { text: 'Forecast Entry', icon: <Assessment />, path: '/forecast' },
          { text: 'Summary Report', icon: <BarChart />, path: '/summary' },
          { text: 'Distributor Report', icon: <DashboardIcon />, path: '/distributor-report' },
        ];

      case 'retailer':
        return [
          { text: 'Dashboard', icon: <DashboardIcon />, path: '/retailer-dashboard' },
          { text: 'My Forecasts', icon: <Assessment />, path: '/forecast' },
          { text: 'Summary Report', icon: <BarChart />, path: '/summary' },
        ];

      default:
        return [
          { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
        ];
    }
  };

  const menuItems = getMenuItems();

  // Sidebar colors based on mode
  const sidebarBg = darkMode ? '#1a2332' : '#ffffff';
  const sidebarText = darkMode ? '#f1f5f9' : '#1a1a2e';
  const sidebarTextSecondary = darkMode ? '#94a3b8' : '#64748b';
  const sidebarHover = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)';
  const sidebarSelected = darkMode ? 'rgba(99, 102, 241, 0.25)' : 'rgba(99, 102, 241, 0.1)';
  const sidebarSelectedHover = darkMode ? 'rgba(99, 102, 241, 0.35)' : 'rgba(99, 102, 241, 0.15)';
  const sidebarBorder = darkMode ? '1px solid rgba(255,255,255,0.06)' : '1px solid #e2e8f0';
  const sidebarIconColor = darkMode ? '#94a3b8' : '#64748b';
  const sidebarIconActive = darkMode ? '#818cf8' : '#6366f1';

  // Avatar colors based on mode
  const avatarBgColor = darkMode ? '#4338CA' : '#E0E7FF';  // Darker in dark mode
  const avatarTextColor = darkMode ? '#F1F5F9' : '#4F46E5'; // White text in dark mode

  const drawer = (
    <Box sx={{ 
      height: '100%', 
      backgroundColor: sidebarBg,
      color: sidebarText,
      borderRight: sidebarBorder,
    }}>
      {/* Logo */}
      <Box sx={{ 
        p: 2, 
        display: 'flex', 
        alignItems: 'center', 
        gap: 1,
        borderBottom: sidebarBorder,
      }}>
        <Storefront sx={{ color: '#6366f1', fontSize: 28 }} />
        <Typography variant="h6" sx={{ 
          color: sidebarText, 
          fontWeight: 700, 
          fontSize: { xs: '1rem', sm: '1.25rem' } 
        }}>
          SupplyChain
        </Typography>
      </Box>

      {/* Navigation Menu */}
      <List sx={{ mt: 1 }}>
        {menuItems.map((item) => (
          <ListItem
            button
            key={item.text}
            component={Link}
            to={item.path}
            selected={location.pathname === item.path}
            sx={{
              mx: 1,
              borderRadius: 2,
              py: { xs: 0.5, sm: 1 },
              '&.Mui-selected': {
                backgroundColor: sidebarSelected,
                '&:hover': {
                  backgroundColor: sidebarSelectedHover,
                },
                '& .MuiListItemIcon-root': {
                  color: sidebarIconActive,
                },
                '& .MuiListItemText-primary': {
                  color: sidebarText,
                  fontWeight: 600,
                },
              },
              '&:hover': {
                backgroundColor: sidebarHover,
              },
            }}
          >
            <ListItemIcon sx={{ 
              color: location.pathname === item.path ? sidebarIconActive : sidebarIconColor, 
              minWidth: 36 
            }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText 
              primary={item.text} 
              sx={{ 
                '& .MuiListItemText-primary': { 
                  color: location.pathname === item.path ? sidebarText : sidebarTextSecondary,
                  fontSize: { xs: '0.8rem', sm: '0.9rem' },
                  fontWeight: location.pathname === item.path ? 600 : 400,
                }
              }}
            />
          </ListItem>
        ))}
      </List>

      {/* User Info in Sidebar - Avatar with dynamic colors */}
      <Box sx={{ position: 'absolute', bottom: 160, width: '100%', px: 2 }}>
        <Box sx={{ 
          p: 2, 
          borderRadius: 2,
          bgcolor: darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.02)',
          border: sidebarBorder,
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {/* Avatar - Dynamic colors for light/dark mode */}
            <Avatar sx={{ 
              bgcolor: avatarBgColor,
              color: avatarTextColor,
              width: 32, 
              height: 32,
              fontWeight: 600,
              fontSize: '0.875rem',
            }}>
              {getInitials(user?.username)}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ 
                color: sidebarText, 
                fontWeight: 500, 
                fontSize: { xs: '0.8rem', sm: '0.875rem' } 
              }}>
                {user?.username || 'User'}
              </Typography>
              <Chip
                label={getRoleLabel(user?.role)}
                size="small"
                sx={{
                  height: 18,
                  fontSize: '0.6rem',
                  bgcolor: avatarBgColor,
                  color: avatarTextColor,
                  '& .MuiChip-label': { px: 1 },
                }}
              />
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Dark Mode Toggle */}
      <Box sx={{ position: 'absolute', bottom: 80, width: '100%', p: 2 }}>
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          px: 2,
          py: 1,
          borderRadius: 2,
          bgcolor: darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.02)',
          border: sidebarBorder,
          mt: 1,
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {darkMode ? <Brightness4 sx={{ color: sidebarTextSecondary, fontSize: 18 }} /> : <Brightness7 sx={{ color: sidebarTextSecondary, fontSize: 18 }} />}
            <Typography variant="body2" sx={{ 
              color: sidebarTextSecondary, 
              fontSize: { xs: '0.7rem', sm: '0.875rem' } 
            }}>
              {darkMode ? 'Dark' : 'Light'}
            </Typography>
          </Box>
          <Switch
            checked={darkMode}
            onChange={toggleDarkMode}
            size="small"
            sx={{
              '& .MuiSwitch-switchBase.Mui-checked': {
                color: '#6366f1',
                '&:hover': {
                  backgroundColor: 'rgba(99, 102, 241, 0.1)',
                },
              },
              '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                backgroundColor: '#6366f1',
              },
            }}
          />
        </Box>
      </Box>

      {/* Backup & Restore */}
      <Box sx={{ position: 'absolute', bottom: 0, width: '100%', p: 2 }}>
        <ListItem
          button
          onClick={() => navigate('/summary')}
          sx={{
            borderRadius: 2,
            py: { xs: 0.5, sm: 1 },
            '&:hover': {
              backgroundColor: sidebarHover,
            },
          }}
        >
          <ListItemIcon sx={{ color: sidebarTextSecondary, minWidth: 36 }}>
            <Backup />
          </ListItemIcon>
          <ListItemText 
            primary="Backup & Restore" 
            sx={{ 
              '& .MuiListItemText-primary': { 
                color: sidebarTextSecondary,
                fontSize: { xs: '0.8rem', sm: '0.9rem' },
              }
            }}
          />
        </ListItem>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Top App Bar */}
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          backgroundColor: darkMode ? '#1e293b' : '#ffffff',
          boxShadow: darkMode ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.05)',
          borderBottom: darkMode ? '1px solid #334155' : '1px solid #e2e8f0',
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ 
          minHeight: { xs: 56, sm: 64 },
          padding: { xs: '0 8px', sm: '0 16px' },
        }}>
          {/* Mobile Menu Button */}
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 1, display: { md: 'none' }, color: darkMode ? '#f1f5f9' : '#1a1a2e' }}
          >
            <MenuIcon />
          </IconButton>

          {/* Page Title */}
          <Typography 
            variant="h6" 
            noWrap 
            sx={{ 
              flexGrow: 1, 
              color: darkMode ? '#f1f5f9' : '#1a1a2e', 
              fontWeight: 600,
              fontSize: { xs: '0.9rem', sm: '1.1rem' },
            }}
          >
            {menuItems.find(item => item.path === location.pathname)?.text || 'Dashboard'}
          </Typography>

          {/* Top Bar Controls */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 2 } }}>
            {/* Role Chip */}
            <Chip
              label={getRoleLabel(user?.role)}
              size="small"
              sx={{
                bgcolor: avatarBgColor,
                color: avatarTextColor,
                fontWeight: 500,
                display: { xs: 'none', sm: 'flex' },
                height: { sm: 24, md: 32 },
                fontSize: { sm: '0.65rem', md: '0.75rem' },
              }}
            />

            {/* Dark Mode Toggle (Mobile) */}
            <IconButton 
              onClick={toggleDarkMode} 
              sx={{ 
                color: darkMode ? '#f1f5f9' : '#64748b',
                display: { xs: 'flex', md: 'none' },
                padding: { xs: 0.5, sm: 1 },
                '&:hover': {
                  backgroundColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                }
              }}
            >
              {darkMode ? <Brightness7 sx={{ fontSize: { xs: 20, sm: 24 } }} /> : <Brightness4 sx={{ fontSize: { xs: 20, sm: 24 } }} />}
            </IconButton>

            {/* User Avatar / Menu - Dynamic colors */}
            <IconButton onClick={handleMenuOpen} sx={{ ml: { xs: 0.5, sm: 1 } }}>
              <Avatar sx={{ 
                bgcolor: avatarBgColor,
                color: avatarTextColor,
                width: { xs: 32, sm: 36, md: 40 },
                height: { xs: 32, sm: 36, md: 40 },
                fontSize: { xs: '0.8rem', sm: '1rem' },
                fontWeight: 600,
              }}>
                {getInitials(user?.username)}
              </Avatar>
            </IconButton>
          </Box>

          {/* User Menu Dropdown */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            PaperProps={{
              sx: {
                mt: 1,
                minWidth: 200,
                borderRadius: 2,
                boxShadow: darkMode ? '0 8px 40px rgba(0,0,0,0.4)' : '0 8px 40px rgba(0,0,0,0.1)',
                backgroundColor: darkMode ? '#1e293b' : '#ffffff',
                border: darkMode ? '1px solid #334155' : '1px solid #e2e8f0',
              }
            }}
          >
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography variant="subtitle2" sx={{ 
                fontWeight: 600,
                color: darkMode ? '#f1f5f9' : '#0f172a',
              }}>
                {user?.username || 'User'}
              </Typography>
              <Typography variant="caption" sx={{ 
                color: darkMode ? '#94a3b8' : '#64748b',
              }}>
                {user?.email || 'No email'}
              </Typography>
              <Box sx={{ mt: 0.5 }}>
                <Chip
                  label={getRoleLabel(user?.role)}
                  size="small"
                  sx={{
                    bgcolor: avatarBgColor,
                    color: avatarTextColor,
                    height: 20,
                    fontSize: '0.65rem',
                  }}
                />
              </Box>
            </Box>
            <Divider sx={{ borderColor: darkMode ? '#334155' : '#e2e8f0' }} />
            <MenuItem 
              onClick={handleMenuClose} 
              component={Link} 
              to="/profile"
              sx={{
                color: darkMode ? '#f1f5f9' : '#0f172a',
                '&:hover': {
                  backgroundColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                },
              }}
            >
              <ListItemIcon>
                <AccountCircle fontSize="small" sx={{ color: darkMode ? '#94a3b8' : '#64748b' }} />
              </ListItemIcon>
              <ListItemText>Profile</ListItemText>
            </MenuItem>
            <MenuItem 
              onClick={handleMenuClose} 
              component={Link} 
              to="/settings"
              sx={{
                color: darkMode ? '#f1f5f9' : '#0f172a',
                '&:hover': {
                  backgroundColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                },
              }}
            >
              <ListItemIcon>
                <Settings fontSize="small" sx={{ color: darkMode ? '#94a3b8' : '#64748b' }} />
              </ListItemIcon>
              <ListItemText>Settings</ListItemText>
            </MenuItem>
            <Divider sx={{ borderColor: darkMode ? '#334155' : '#e2e8f0' }} />
            <MenuItem 
              onClick={handleLogout} 
              sx={{ 
                color: '#ef4444',
                '&:hover': {
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                },
              }}
            >
              <ListItemIcon>
                <Logout fontSize="small" sx={{ color: '#ef4444' }} />
              </ListItemIcon>
              <ListItemText>Logout</ListItemText>
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Sidebar Drawer */}
      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant={isMobile ? 'temporary' : 'permanent'}
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: isMobile ? '85%' : drawerWidth,
              maxWidth: isMobile ? '300px' : 'none',
              backgroundColor: darkMode ? '#1a2332' : '#ffffff',
              borderRight: darkMode ? '1px solid #2d3a4f' : '1px solid #e2e8f0',
              color: darkMode ? '#f1f5f9' : '#1a1a2e',
              boxShadow: darkMode ? '0 4px 20px rgba(0,0,0,0.3)' : '0 4px 20px rgba(0,0,0,0.05)',
            },
          }}
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 1.5, sm: 2, md: 3 },
          width: { md: `calc(100% - ${drawerWidth}px)` },
          mt: { xs: '56px', sm: '64px' },
          backgroundColor: darkMode ? '#0b1120' : '#f8fafc',
          minHeight: 'calc(100vh - 56px)',
          transition: 'background-color 0.3s ease',
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

export default Layout;