import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Chip,
  Button,
  useTheme,
  CircularProgress,
  Skeleton,
} from '@mui/material';
import {
  Storefront as StorefrontIcon,
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  Inventory as InventoryIcon,
  TrendingDown as TrendingDownIcon,
  Assessment as AssessmentIcon,
  BarChart as BarChartIcon,
  CheckCircle as CheckCircleIcon,
  ArrowForward as ArrowForwardIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { distributorService, retailerService, forecastService } from '../api/services';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

// Cache for dashboard data
let cachedData = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 60000; // 1 minute cache

const StatsSkeleton = () => (
  <Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
    {[1, 2, 3, 4].map((i) => (
      <Grid item xs={6} sm={6} md={3} key={i}>
        <Card sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Skeleton variant="text" width={60} height={40} />
                <Skeleton variant="text" width={80} height={20} />
              </Box>
              <Skeleton variant="circular" width={48} height={48} />
            </Box>
          </CardContent>
        </Card>
      </Grid>
    ))}
  </Grid>
);

const ActivitySkeleton = () => (
  <Box sx={{ p: 2 }}>
    {[1, 2, 3].map((i) => (
      <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <Skeleton variant="circular" width={40} height={40} />
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width="60%" height={20} />
          <Skeleton variant="text" width="40%" height={16} />
        </Box>
      </Box>
    ))}
  </Box>
);

const Dashboard = () => {
  const { user } = useAuth();
  const theme = useTheme();
  const navigate = useNavigate();
  const isDarkMode = theme.palette.mode === 'dark';
  const [loading, setLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState('Loading dashboard...');
  const [stats, setStats] = useState({
    distributors: 0,
    retailers: 0,
    totalForecast: 0,
    monthlyGrowth: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  
  // Use refs for cache control
  const dataLoaded = useRef(false);
  const mountedRef = useRef(true);

  // Avatar colors based on mode - Indigo theme
  const avatarBgColor = isDarkMode ? '#4338CA' : '#E0E7FF';
  const avatarTextColor = isDarkMode ? '#F1F5F9' : '#4F46E5';

  // Icon colors based on mode
  const iconColors = useMemo(() => ({
    primary: isDarkMode ? '#818CF8' : '#6366f1',
    secondary: isDarkMode ? '#A78BFA' : '#8b5cf6',
    success: isDarkMode ? '#34D399' : '#22c55e',
    warning: isDarkMode ? '#FBBF24' : '#f59e0b',
    error: isDarkMode ? '#F87171' : '#ef4444',
  }), [isDarkMode]);

  const fetchDashboardData = useCallback(async (forceRefresh = false) => {
    // Check cache first
    const now = Date.now();
    if (!forceRefresh && cachedData && (now - cacheTimestamp < CACHE_DURATION)) {
      console.log('📊 Using cached dashboard data');
      setStats(cachedData.stats);
      setRecentActivity(cachedData.activities);
      setLoading(false);
      dataLoaded.current = true;
      return;
    }

    // Skip if already loading
    if (dataLoaded.current && !forceRefresh) {
      console.log('📊 Data already loaded, skipping fetch');
      return;
    }

    try {
      setLoading(true);
      setLoadingMessage('Loading distributors...');
      
      const nowDate = new Date();
      const currentMonth = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}`;
      
      // Fetch data with timeout and error handling
      setLoadingMessage('Fetching distributors...');
      const distributorsPromise = distributorService.getAll().catch(() => ({ data: [] }));
      
      setLoadingMessage('Fetching retailers...');
      const retailersPromise = retailerService.getAll().catch(() => ({ data: [] }));
      
      setLoadingMessage('Fetching forecasts...');
      const forecastPromise = forecastService.getSummary(currentMonth).catch(() => ({ data: null }));
      
      // Wait for all promises with timeout
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout')), 10000)
      );
      
      const [distributorsRes, retailersRes, forecastRes] = await Promise.race([
        Promise.allSettled([distributorsPromise, retailersPromise, forecastPromise]),
        timeoutPromise.then(() => {
          throw new Error('Request timeout');
        })
      ]).catch((error) => {
        console.warn('API timeout or error, using fallback data:', error);
        // Return fallback data
        return [
          { status: 'fulfilled', value: { data: [] } },
          { status: 'fulfilled', value: { data: [] } },
          { status: 'fulfilled', value: { data: null } }
        ];
      });
      
      setLoadingMessage('Processing data...');
      
      const distributors = distributorsRes?.status === 'fulfilled' ? distributorsRes.value.data || [] : [];
      const retailers = retailersRes?.status === 'fulfilled' ? retailersRes.value.data || [] : [];
      const forecast = forecastRes?.status === 'fulfilled' ? forecastRes.value.data : null;
      
      const newStats = {
        distributors: distributors.length,
        retailers: retailers.length,
        totalForecast: forecast?.total_forecast || 0,
        monthlyGrowth: 12.5,
      };

      const activities = [];
      
      // Add distributor activities (limit to 3)
      distributors.slice(0, 3).forEach(d => {
        activities.push({
          id: `dist-${d.id}`,
          type: 'distributor',
          title: `Distributor: ${d.name}`,
          description: d.region || 'No region specified',
          time: new Date(d.created_at || Date.now()),
          icon: <StorefrontIcon />,
          color: iconColors.primary,
          bgColor: isDarkMode ? 'rgba(129, 140, 248, 0.15)' : '#e0e7ff',
        });
      });
      
      // Add retailer activities (limit to 3)
      retailers.slice(0, 3).forEach(r => {
        activities.push({
          id: `ret-${r.id}`,
          type: 'retailer',
          title: `Retailer: ${r.name}`,
          description: r.location || 'No location specified',
          time: new Date(r.created_at || Date.now()),
          icon: <PeopleIcon />,
          color: iconColors.secondary,
          bgColor: isDarkMode ? 'rgba(167, 139, 250, 0.15)' : '#ede9fe',
        });
      });
      
      activities.sort((a, b) => b.time - a.time);
      
      // Update state
      setStats(newStats);
      setRecentActivity(activities.slice(0, 5));
      
      // Update cache
      cachedData = {
        stats: newStats,
        activities: activities.slice(0, 5)
      };
      cacheTimestamp = now;
      dataLoaded.current = true;
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Only show error toast if not mounted or forced refresh
      if (mountedRef.current) {
        toast.error('Failed to load some dashboard data');
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [isDarkMode, iconColors]);

  useEffect(() => {
    mountedRef.current = true;
    
    // Load data on mount
    if (!dataLoaded.current) {
      fetchDashboardData();
    } else {
      setLoading(false);
    }
    
    // Cleanup
    return () => {
      mountedRef.current = false;
    };
  }, [fetchDashboardData]);

  // Refresh data function (called when user navigates back)
  const refreshData = useCallback(() => {
    dataLoaded.current = false;
    fetchDashboardData(true);
  }, [fetchDashboardData]);

  const statCards = useMemo(() => [
    {
      title: 'Distributors',
      value: stats.distributors,
      icon: <StorefrontIcon />,
      color: iconColors.primary,
      bgColor: isDarkMode ? 'rgba(129, 140, 248, 0.15)' : '#e0e7ff',
      path: '/',
    },
    {
      title: 'Retailers',
      value: stats.retailers,
      icon: <PeopleIcon />,
      color: iconColors.secondary,
      bgColor: isDarkMode ? 'rgba(167, 139, 250, 0.15)' : '#ede9fe',
      path: '/retailers',
    },
    {
      title: 'Total Forecast',
      value: stats.totalForecast,
      icon: <TrendingUpIcon />,
      color: iconColors.success,
      bgColor: isDarkMode ? 'rgba(52, 211, 153, 0.15)' : '#dcfce7',
      path: '/summary',
    },
    {
      title: 'Growth',
      value: `${stats.monthlyGrowth}%`,
      icon: stats.monthlyGrowth > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />,
      color: stats.monthlyGrowth > 0 ? iconColors.success : iconColors.error,
      bgColor: stats.monthlyGrowth > 0 
        ? (isDarkMode ? 'rgba(52, 211, 153, 0.15)' : '#dcfce7')
        : (isDarkMode ? 'rgba(248, 113, 113, 0.15)' : '#fee2e2'),
      path: '/summary',
    },
  ], [stats, iconColors, isDarkMode]);

  const formatDate = (date) => {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  if (loading) {
    return (
      <Box>
        <Box sx={{ mb: { xs: 2, sm: 3, md: 4 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Skeleton variant="circular" width={56} height={56} />
            <Box>
              <Skeleton variant="text" width={250} height={40} />
              <Skeleton variant="text" width={350} height={24} />
            </Box>
          </Box>
        </Box>
        <StatsSkeleton />
        <Grid container spacing={{ xs: 1, sm: 2, md: 3 }} sx={{ mt: 2 }}>
          <Grid item xs={12} md={6}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Skeleton variant="text" width={150} height={32} />
                <ActivitySkeleton />
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Skeleton variant="text" width={150} height={32} />
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mt: 2 }}>
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} variant="rectangular" height={80} sx={{ borderRadius: 2 }} />
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    );
  }

  return (
    <Box>
      {/* Welcome Section */}
      <Box sx={{ mb: { xs: 2, sm: 3, md: 4 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Avatar 
            sx={{ 
              bgcolor: avatarBgColor,
              color: avatarTextColor,
              width: 56,
              height: 56,
              fontSize: '1.5rem',
              fontWeight: 600,
            }}
          >
            {user?.username?.charAt(0).toUpperCase() || 'U'}
          </Avatar>
          <Box>
            <Typography 
              variant="h4" 
              sx={{ 
                fontWeight: 700, 
                color: 'var(--text-primary)',
                fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2rem' },
              }}
            >
              👋 Welcome back, {user?.username || 'User'}!
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Here's what's happening with your supply chain today.
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Quick Stats */}
      <Grid container spacing={{ xs: 1, sm: 2, md: 3 }} sx={{ mb: { xs: 2, sm: 3, md: 4 } }}>
        {statCards.map((stat, index) => (
          <Grid item xs={6} sm={6} md={3} key={index}>
            <Card
              sx={{
                borderRadius: 3,
                cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 40px rgba(0,0,0,0.1)',
                },
              }}
              onClick={() => navigate(stat.path)}
            >
              <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography 
                      variant="h5" 
                      sx={{ 
                        fontWeight: 700, 
                        color: 'var(--text-primary)',
                        fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2rem' },
                      }}
                    >
                      {stat.value}
                    </Typography>
                    <Typography 
                      variant="caption" 
                      color="textSecondary"
                      sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}
                    >
                      {stat.title}
                    </Typography>
                  </Box>
                  <Avatar sx={{ 
                    bgcolor: stat.bgColor, 
                    color: stat.color,
                    width: { xs: 32, sm: 40, md: 48 },
                    height: { xs: 32, sm: 40, md: 48 },
                  }}>
                    {stat.icon}
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Charts and Activity */}
      <Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
        {/* Recent Activity */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.1rem' } }}>
                  Recent Activity
                </Typography>
                <Button
                  size="small"
                  endIcon={<ArrowForwardIcon />}
                  onClick={() => navigate('/retailers')}
                  sx={{ 
                    textTransform: 'none', 
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    color: iconColors.primary,
                    '&:hover': {
                      backgroundColor: isDarkMode ? 'rgba(129, 140, 248, 0.08)' : 'rgba(79, 70, 229, 0.04)',
                    }
                  }}
                >
                  View All
                </Button>
              </Box>
              {recentActivity.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography color="textSecondary">No recent activity</Typography>
                </Box>
              ) : (
                <List sx={{ p: 0 }}>
                  {recentActivity.map((activity, index) => (
                    <React.Fragment key={activity.id}>
                      <ListItem sx={{ px: 0, py: { xs: 1, sm: 1.5 } }}>
                        <ListItemAvatar>
                          <Avatar sx={{ 
                            bgcolor: activity.bgColor || (isDarkMode ? 'rgba(129, 140, 248, 0.15)' : '#e0e7ff'), 
                            color: activity.color || iconColors.primary,
                            width: { xs: 32, sm: 40 },
                            height: { xs: 32, sm: 40 },
                          }}>
                            {activity.icon}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography variant="body2" sx={{ fontWeight: 500, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                              {activity.title}
                            </Typography>
                          }
                          secondary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                              <Typography variant="caption" color="textSecondary" sx={{ fontSize: { xs: '0.6rem', sm: '0.75rem' } }}>
                                {activity.description}
                              </Typography>
                              <Typography variant="caption" color="textSecondary" sx={{ fontSize: { xs: '0.6rem', sm: '0.75rem' } }}>
                                •
                              </Typography>
                              <Typography variant="caption" color="textSecondary" sx={{ fontSize: { xs: '0.6rem', sm: '0.75rem' } }}>
                                {formatDate(activity.time)}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < recentActivity.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, fontSize: { xs: '1rem', sm: '1.1rem' } }}>
                Quick Actions
              </Typography>
              <Grid container spacing={{ xs: 1, sm: 2 }}>
                <Grid item xs={6}>
                  <Paper
                    sx={{
                      p: { xs: 1.5, sm: 2 },
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        bgcolor: isDarkMode ? 'rgba(255,255,255,0.04)' : '#f8fafc',
                        transform: 'scale(1.02)',
                      },
                    }}
                    onClick={() => navigate('/forecast')}
                  >
                    <AssessmentIcon sx={{ fontSize: { xs: 28, sm: 32 }, color: iconColors.primary, mb: 1 }} />
                    <Typography variant="body2" sx={{ fontWeight: 500, fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>
                      Update Forecast
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper
                    sx={{
                      p: { xs: 1.5, sm: 2 },
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        bgcolor: isDarkMode ? 'rgba(255,255,255,0.04)' : '#f8fafc',
                        transform: 'scale(1.02)',
                      },
                    }}
                    onClick={() => navigate('/retailers')}
                  >
                    <PeopleIcon sx={{ fontSize: { xs: 28, sm: 32 }, color: iconColors.secondary, mb: 1 }} />
                    <Typography variant="body2" sx={{ fontWeight: 500, fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>
                      Add Retailer
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper
                    sx={{
                      p: { xs: 1.5, sm: 2 },
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        bgcolor: isDarkMode ? 'rgba(255,255,255,0.04)' : '#f8fafc',
                        transform: 'scale(1.02)',
                      },
                    }}
                    onClick={() => navigate('/summary')}
                  >
                    <BarChartIcon sx={{ fontSize: { xs: 28, sm: 32 }, color: iconColors.success, mb: 1 }} />
                    <Typography variant="body2" sx={{ fontWeight: 500, fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>
                      View Reports
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper
                    sx={{
                      p: { xs: 1.5, sm: 2 },
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        bgcolor: isDarkMode ? 'rgba(255,255,255,0.04)' : '#f8fafc',
                        transform: 'scale(1.02)',
                      },
                    }}
                    onClick={() => navigate('/distributor-report')}
                  >
                    <StorefrontIcon sx={{ fontSize: { xs: 28, sm: 32 }, color: iconColors.warning, mb: 1 }} />
                    <Typography variant="body2" sx={{ fontWeight: 500, fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>
                      Distributor Report
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Role-based Info */}
      <Box sx={{ mt: { xs: 2, sm: 3, md: 4 } }}>
        <Card sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <CheckCircleIcon sx={{ color: iconColors.success, fontSize: { xs: 24, sm: 32 } }} />
              <Box>
                <Typography variant="body1" sx={{ fontWeight: 500, fontSize: { xs: '0.85rem', sm: '1rem' } }}>
                  You are logged in as <Chip
                    label={user?.role || 'User'}
                    size="small"
                    sx={{
                      bgcolor: user?.role === 'producer' ? (isDarkMode ? 'rgba(52, 211, 153, 0.15)' : '#dcfce7') : 
                               user?.role === 'distributor' ? (isDarkMode ? 'rgba(129, 140, 248, 0.15)' : '#e0e7ff') : 
                               (isDarkMode ? 'rgba(251, 191, 36, 0.15)' : '#fef3c7'),
                      color: user?.role === 'producer' ? (isDarkMode ? '#34D399' : '#166534') : 
                             user?.role === 'distributor' ? (isDarkMode ? '#818CF8' : '#1e40af') : 
                             (isDarkMode ? '#FBBF24' : '#92400e'),
                      fontWeight: 600,
                      height: { xs: 20, sm: 24 },
                      fontSize: { xs: '0.6rem', sm: '0.75rem' },
                    }}
                  />
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>
                  {user?.role === 'producer' && 'You have full access to manage distributors, retailers, and forecasts.'}
                  {user?.role === 'distributor' && 'You can manage retailers and view forecasts for your region.'}
                  {user?.role === 'retailer' && 'You can enter and update your demand forecasts.'}
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default Dashboard;