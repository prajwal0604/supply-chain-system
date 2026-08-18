import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Grid,
  Paper,
  CircularProgress,
  Chip,
  Divider,
} from '@mui/material';
import {
  Send as SendIcon,
  TrendingUp as TrendingUpIcon,
  CalendarToday as CalendarIcon,
  Store as StoreIcon,
  Inventory as InventoryIcon,
  Numbers as NumbersIcon,
} from '@mui/icons-material';
import { retailerService, productService } from '../api/services';
import toast from 'react-hot-toast';
// ... rest of the component

const ForecastEntry = () => {
  const [retailers, setRetailers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [forecast, setForecast] = useState({
    retailer_id: '',
    product_id: '',
    period: '',
    quantity: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [retailersRes, productsRes] = await Promise.all([
        retailerService.getAll(),
        productService.getAll(),
      ]);
      setRetailers(retailersRes.data);
      setProducts(productsRes.data);

      // Set default period to current month
      const now = new Date();
      const defaultPeriod = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      setForecast(prev => ({ ...prev, period: defaultPeriod }));
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!forecast.retailer_id) {
      toast.error('Please select a retailer');
      return;
    }
    if (!forecast.product_id) {
      toast.error('Please select a product');
      return;
    }
    if (!forecast.period) {
      toast.error('Please select a period');
      return;
    }
    if (!forecast.quantity || parseFloat(forecast.quantity) <= 0) {
      toast.error('Please enter a valid quantity');
      return;
    }

    setSubmitting(true);
    try {
      await retailerService.updateForecast(forecast.retailer_id, {
        product_id: parseInt(forecast.product_id),
        period: forecast.period,
        quantity: parseFloat(forecast.quantity),
      });
      toast.success('✅ Forecast updated successfully!');
      setForecast({ ...forecast, quantity: '' });
    } catch (error) {
      toast.error('❌ Failed to update forecast');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  const selectedRetailer = retailers.find(r => r.id === parseInt(forecast.retailer_id));
  const selectedProduct = products.find(p => p.id === parseInt(forecast.product_id));

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#1a1a2e' }}>
          📊 Forecast Entry
        </Typography>
        <Chip
          icon={<TrendingUpIcon />}
          label="Update Demand Forecast"
          color="primary"
          sx={{ bgcolor: '#e0e7ff', color: '#4f46e5' }}
        />
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#1a1a2e' }}>
                Enter Forecast Details
              </Typography>
              <form onSubmit={handleSubmit}>
                <FormControl fullWidth sx={{ mb: 3 }}>
                  <InputLabel>Select Retailer</InputLabel>
                  <Select
                    value={forecast.retailer_id}
                    label="Select Retailer"
                    onChange={(e) => setForecast({ ...forecast, retailer_id: e.target.value })}
                    required
                    startAdornment={<StoreIcon sx={{ mr: 1, color: '#6366f1' }} />}
                  >
                    <MenuItem value="">Choose a retailer</MenuItem>
                    {retailers.map((r) => (
                      <MenuItem key={r.id} value={r.id}>
                        {r.name} ({r.location || 'No location'})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl fullWidth sx={{ mb: 3 }}>
                  <InputLabel>Select Product</InputLabel>
                  <Select
                    value={forecast.product_id}
                    label="Select Product"
                    onChange={(e) => setForecast({ ...forecast, product_id: e.target.value })}
                    required
                    startAdornment={<InventoryIcon sx={{ mr: 1, color: '#6366f1' }} />}
                  >
                    <MenuItem value="">Choose a product</MenuItem>
                    {products.map((p) => (
                      <MenuItem key={p.id} value={p.id}>
                        {p.name} ({p.unit})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField
                  type="month"
                  fullWidth
                  label="Period"
                  value={forecast.period}
                  onChange={(e) => setForecast({ ...forecast, period: e.target.value })}
                  required
                  sx={{ mb: 3 }}
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    startAdornment: <CalendarIcon sx={{ mr: 1, color: '#6366f1' }} />,
                  }}
                />

                <TextField
                  type="number"
                  fullWidth
                  label="Quantity"
                  value={forecast.quantity}
                  onChange={(e) => setForecast({ ...forecast, quantity: e.target.value })}
                  required
                  placeholder="Enter forecast quantity"
                  sx={{ mb: 3 }}
                  InputProps={{
                    startAdornment: <NumbersIcon sx={{ mr: 1, color: '#6366f1' }} />,
                    inputProps: { min: 0, step: 0.01 },
                  }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={submitting}
                  sx={{
                    bgcolor: '#6366f1',
                    '&:hover': { bgcolor: '#4f46e5' },
                    borderRadius: 2,
                    py: 1.5,
                    textTransform: 'none',
                    fontSize: '1rem',
                  }}
                  startIcon={submitting ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
                >
                  {submitting ? 'Updating...' : 'Update Forecast'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#1a1a2e' }}>
                Selected Details
              </Typography>
              <Paper sx={{ p: 3, bgcolor: '#f8fafc', borderRadius: 2 }}>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" color="textSecondary">
                    Retailer
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {selectedRetailer?.name || 'Not selected'}
                  </Typography>
                  {selectedRetailer && (
                    <Typography variant="body2" color="textSecondary">
                      {selectedRetailer.location || 'No location'}
                    </Typography>
                  )}
                </Box>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" color="textSecondary">
                    Product
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {selectedProduct?.name || 'Not selected'}
                  </Typography>
                  {selectedProduct && (
                    <Typography variant="body2" color="textSecondary">
                      Unit: {selectedProduct.unit}
                    </Typography>
                  )}
                </Box>
                <Divider sx={{ my: 2 }} />
                <Box>
                  <Typography variant="caption" color="textSecondary">
                    Forecast Details
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    Period: {forecast.period || 'Not selected'}
                  </Typography>
                  {forecast.quantity && (
                    <Typography variant="body1" sx={{ fontWeight: 600, color: '#6366f1' }}>
                      Quantity: {forecast.quantity}
                    </Typography>
                  )}
                </Box>
              </Paper>
              <Box sx={{ mt: 3, p: 2, bgcolor: '#e0e7ff', borderRadius: 2 }}>
                <Typography variant="caption" color="#4f46e5">
                  💡 Tip: Enter forecast quantities for each retailer-product combination.
                  The system will automatically calculate totals.
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ForecastEntry;