import React, { useState, useEffect } from 'react';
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
  CircularProgress,
} from '@mui/material';
import {
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  Storefront as StorefrontIcon,
  Assessment as AssessmentIcon,
  ArrowForward as ArrowForwardIcon,
  LocationOn as LocationIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { retailerService, forecastService } from '../api/services';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const DistributorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [retailers, setRetailers] = useState([]);
  const [stats, setStats] = useState({
    totalRetailers: 0,
    totalForecast: 0,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const retailersRes = await retailerService.getAll();
      const retailersData = retailersRes.data || [];
      
      // Filter retailers for this distributor
      const myRetailers = retailersData.filter(
        r => r.distributor_id === user?.distributor_id
      );
      setRetailers(myRetailers);

      // Get current month forecast
      const now = new Date();
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const forecastRes = await forecastService.getSummary(currentMonth).catch(() => ({ data: null }));
      
      setStats({
        totalRetailers: myRetailers.length,
        totalForecast: forecastRes?.data?.total_forecast || 0,
      });

    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#1a1a2e' }}>
          📊 Distributor Dashboard
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Manage your retailers and track demand forecasts
        </Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {stats.totalRetailers}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    My Retailers
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#e0e7ff', color: '#6366f1' }}>
                  <PeopleIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {stats.totalForecast}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Total Forecast (Units)
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#dcfce7', color: '#22c55e' }}>
                  <TrendingUpIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {retailers.filter(r => r.location).length}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Locations
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#fef3c7', color: '#f59e0b' }}>
                  <LocationIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  My Retailers
                </Typography>
                <Button
                  size="small"
                  endIcon={<ArrowForwardIcon />}
                  onClick={() => navigate('/retailers')}
                  sx={{ textTransform: 'none' }}
                >
                  View All
                </Button>
              </Box>
              {retailers.length === 0 ? (
                <Typography color="textSecondary" sx={{ textAlign: 'center', py: 2 }}>
                  No retailers assigned to you
                </Typography>
              ) : (
                <List sx={{ p: 0 }}>
                  {retailers.slice(0, 5).map((retailer, index) => (
                    <React.Fragment key={retailer.id}>
                      <ListItem sx={{ px: 0, py: 1.5 }}>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: '#e0e7ff', color: '#6366f1' }}>
                            <StorefrontIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={retailer.name}
                          secondary={retailer.location || 'No location'}
                        />
                        <Chip
                          label={`ID: ${retailer.id}`}
                          size="small"
                          sx={{ bgcolor: '#f1f5f9' }}
                        />
                      </ListItem>
                      {index < retailers.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Quick Actions
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Paper
                    sx={{
                      p: 2,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        bgcolor: '#f8fafc',
                        transform: 'scale(1.01)',
                      },
                    }}
                    onClick={() => navigate('/forecast')}
                  >
                    <AssessmentIcon sx={{ color: '#6366f1' }} />
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        Update Forecast
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Enter demand forecasts for your retailers
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
                <Grid item xs={12}>
                  <Paper
                    sx={{
                      p: 2,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        bgcolor: '#f8fafc',
                        transform: 'scale(1.01)',
                      },
                    }}
                    onClick={() => navigate('/retailers')}
                  >
                    <PeopleIcon sx={{ color: '#8b5cf6' }} />
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        Manage Retailers
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        View and manage your retailers
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
                <Grid item xs={12}>
                  <Paper
                    sx={{
                      p: 2,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        bgcolor: '#f8fafc',
                        transform: 'scale(1.01)',
                      },
                    }}
                    onClick={() => navigate('/distributor-report')}
                  >
                    <TrendingUpIcon sx={{ color: '#22c55e' }} />
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        View Reports
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        See distributor-wise forecast reports
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DistributorDashboard;