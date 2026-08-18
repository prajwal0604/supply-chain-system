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
  Chip,
  Button,
  CircularProgress,
  Divider,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  Storefront as StorefrontIcon,
  Assessment as AssessmentIcon,
  ArrowForward as ArrowForwardIcon,
  CalendarToday as CalendarIcon,
  Inventory as InventoryIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { retailerService, forecastService } from '../api/services';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const RetailerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [retailer, setRetailer] = useState(null);
  const [forecasts, setForecasts] = useState([]);
  const [stats, setStats] = useState({
    totalForecast: 0,
    productCount: 0,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Get retailer info
      const retailersRes = await retailerService.getAll();
      const retailersData = retailersRes.data || [];
      const myRetailer = retailersData.find(r => r.id === user?.retailer_id);
      setRetailer(myRetailer);

      // Get forecasts for this retailer
      if (user?.retailer_id) {
        const forecastRes = await forecastService.getSummary(new Date().toISOString().slice(0, 7)).catch(() => ({ data: null }));
        if (forecastRes?.data?.distributors) {
          // Find forecasts for this retailer
          const myForecasts = [];
          forecastRes.data.distributors.forEach(d => {
            d.retailers?.forEach(r => {
              if (r.retailer_id === user.retailer_id) {
                myForecasts.push(r);
              }
            });
          });
          setForecasts(myForecasts);
          
          const total = myForecasts.reduce((sum, f) => sum + (f.forecast_quantity || 0), 0);
          setStats({
            totalForecast: total,
            productCount: myForecasts.filter(f => f.product_name).length,
          });
        }
      }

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
          🏪 Retailer Dashboard
        </Typography>
        <Typography variant="body1" color="textSecondary">
          {retailer?.name || 'Your Retailer Dashboard'} - Track your demand forecasts
        </Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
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
                    {stats.productCount}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Products Forecasted
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#e0e7ff', color: '#6366f1' }}>
                  <InventoryIcon />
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
                    {forecasts.length}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Forecast Entries
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#fef3c7', color: '#f59e0b' }}>
                  <AssessmentIcon />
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
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                My Forecasts
              </Typography>
              {forecasts.length === 0 ? (
                <Typography color="textSecondary" sx={{ textAlign: 'center', py: 2 }}>
                  No forecasts found for this period
                </Typography>
              ) : (
                <List sx={{ p: 0 }}>
                  {forecasts.map((forecast, index) => (
                    <React.Fragment key={index}>
                      <ListItem sx={{ px: 0, py: 1.5 }}>
                        <ListItemText
                          primary={forecast.product_name || 'Unknown Product'}
                          secondary={`Quantity: ${forecast.forecast_quantity || 0} units`}
                        />
                        <Chip
                          label={`${forecast.forecast_quantity || 0}`}
                          size="small"
                          sx={{ bgcolor: '#e0e7ff', color: '#6366f1', fontWeight: 600 }}
                        />
                      </ListItem>
                      {index < forecasts.length - 1 && <Divider />}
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
                        Enter or update your demand forecasts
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
                    onClick={() => navigate('/summary')}
                  >
                    <TrendingUpIcon sx={{ color: '#22c55e' }} />
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        View Reports
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        See forecast summaries
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>

              <Box sx={{ mt: 3, p: 2, bgcolor: '#f8fafc', borderRadius: 2 }}>
                <Typography variant="caption" color="textSecondary">
                  💡 Tip: Keep your forecasts up to date to help producers and distributors plan effectively.
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default RetailerDashboard;