import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Paper,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Fade,
  InputAdornment,
  FormControl,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Storefront as StorefrontIcon,
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';
import { forecastService } from '../api/services';
import toast from 'react-hot-toast';

const DistributorReport = () => {
  const [period, setPeriod] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFetchReport = async (e) => {
    e.preventDefault();
    if (!period) {
      toast.error('Please select a period');
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const response = await forecastService.getDistributorReport(period);
      setReport(response.data);
      toast.success('Report loaded successfully!');
    } catch (error) {
      setError('Error fetching distributor report');
      toast.error('Failed to load report');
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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: 'var(--text-primary)' }}>
          🏢 Distributor Report
        </Typography>
        {report && (
          <Button
            variant="outlined"
            startIcon={<TrendingUpIcon />}
            onClick={() => window.print()}
            sx={{ textTransform: 'none' }}
          >
            Print Report
          </Button>
        )}
      </Box>

      {/* Calendar Picker - Clean Native with No Overlap */}
      <Card sx={{ borderRadius: 3, mb: 3 }}>
        <CardContent>
          <form onSubmit={handleFetchReport}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={8} md={9}>
                <FormControl fullWidth>
                  <TextField
                    type="month"
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    required
                    fullWidth
                    variant="outlined"
                    placeholder="Select Period"
                    InputLabelProps={{
                      shrink: true,
                    }}
                    inputProps={{
                      style: {
                        padding: '16px 14px',
                        fontSize: '1rem',
                        height: 'auto',
                      },
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        height: 56,
                        backgroundColor: 'var(--input-bg)',
                        '& fieldset': {
                          borderColor: 'var(--border-color)',
                          borderWidth: 1,
                        },
                        '&:hover fieldset': {
                          borderColor: '#6366f1',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#6366f1',
                          borderWidth: 2,
                        },
                      },
                      '& .MuiInputBase-input': {
                        color: 'var(--text-primary)',
                        fontSize: '1rem',
                        padding: '16px 14px',
                        '&::-webkit-calendar-picker-indicator': {
                          opacity: 1,
                          padding: '8px',
                          cursor: 'pointer',
                          marginRight: '-4px',
                          filter: 'var(--calendar-icon-filter)',
                        },
                        '&::placeholder': {
                          color: 'var(--text-secondary)',
                          opacity: 1,
                          fontSize: '1rem',
                        },
                      },
                      '& .MuiInputLabel-root': {
                        color: 'var(--text-secondary)',
                        fontSize: '0.9rem',
                        '&.Mui-focused': {
                          color: '#6366f1',
                        },
                      },
                      '& .MuiFormLabel-root': {
                        transform: 'translate(14px, -9px) scale(0.75)',
                      },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start" sx={{ ml: 0.5 }}>
                          <CalendarIcon sx={{ color: '#6366f1', fontSize: 22 }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={4} md={3}>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={loading}
                  sx={{
                    bgcolor: '#6366f1',
                    '&:hover': { bgcolor: '#4f46e5' },
                    borderRadius: 2,
                    textTransform: 'none',
                    py: 1.5,
                    height: 56,
                    fontSize: '1rem',
                    fontWeight: 600,
                  }}
                >
                  {loading ? <CircularProgress size={24} color="inherit" /> : 'View Report'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {report && !loading && (
        <Fade in>
          <Box>
            {/* Summary Cards */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6} md={4}>
                <Paper sx={{ p: 3, borderRadius: 3, textAlign: 'center' }}>
                  <Typography variant="h6" color="textSecondary" gutterBottom>
                    Period
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                    {report.period}
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Paper sx={{ p: 3, borderRadius: 3, textAlign: 'center' }}>
                  <Typography variant="h6" color="textSecondary" gutterBottom>
                    Total Forecast
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: '#6366f1' }}>
                    {report.total_forecast}
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Paper sx={{ p: 3, borderRadius: 3, textAlign: 'center' }}>
                  <Typography variant="h6" color="textSecondary" gutterBottom>
                    Active Distributors
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                    {report.total_distributors}
                  </Typography>
                </Paper>
              </Grid>
            </Grid>

            {/* Distributor Cards */}
            <Grid container spacing={3}>
              {report.distributors?.map((distributor) => (
                <Grid item xs={12} key={distributor.distributor_id}>
                  <Card sx={{ borderRadius: 3 }}>
                    <Accordion defaultExpanded>
                      <AccordionSummary
                        expandIcon={<ExpandMoreIcon />}
                        sx={{
                          bgcolor: '#f8fafc',
                          borderRadius: '12px 12px 0 0',
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                          <StorefrontIcon sx={{ color: '#6366f1' }} />
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {distributor.distributor_name}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              {distributor.region || 'No region'}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', gap: 3 }}>
                            <Box sx={{ textAlign: 'center' }}>
                              <Typography variant="caption" color="textSecondary">
                                Retailers
                              </Typography>
                              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                {distributor.retailer_count}
                              </Typography>
                            </Box>
                            <Box sx={{ textAlign: 'center' }}>
                              <Typography variant="caption" color="textSecondary">
                                Total Forecast
                              </Typography>
                              <Typography variant="h6" sx={{ fontWeight: 700, color: '#6366f1' }}>
                                {distributor.total_forecast}
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                      </AccordionSummary>
                      <AccordionDetails>
                        {distributor.retailers && distributor.retailers.length > 0 ? (
                          <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
                            <Table size="small">
                              <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                                <TableRow>
                                  <TableCell sx={{ fontWeight: 600 }}>Retailer</TableCell>
                                  <TableCell sx={{ fontWeight: 600 }}>Location</TableCell>
                                  <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                                  <TableCell sx={{ fontWeight: 600, textAlign: 'right' }}>Quantity</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {distributor.retailers.map((retailer, idx) => (
                                  <TableRow key={idx}>
                                    <TableCell sx={{ fontWeight: 500 }}>{retailer.retailer_name}</TableCell>
                                    <TableCell>{retailer.location || '-'}</TableCell>
                                    <TableCell>{retailer.product_name || '-'}</TableCell>
                                    <TableCell sx={{ textAlign: 'right', fontWeight: 600 }}>
                                      {retailer.forecast_quantity || 0}
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                                <TableRow>
                                  <TableCell colSpan={3} sx={{ textAlign: 'right', fontWeight: 700 }}>
                                    Subtotal:
                                  </TableCell>
                                  <TableCell sx={{ textAlign: 'right', fontWeight: 700 }}>
                                    {distributor.total_forecast}
                                  </TableCell>
                                </TableRow>
                              </TableHead>
                            </Table>
                          </TableContainer>
                        ) : (
                          <Typography color="textSecondary" sx={{ p: 2 }}>
                            No retailers found for this distributor.
                          </Typography>
                        )}
                      </AccordionDetails>
                    </Accordion>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Fade>
      )}

      {!report && !loading && !error && (
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
          <StorefrontIcon sx={{ fontSize: 64, color: '#cbd5e1', mb: 2 }} />
          <Typography variant="h6" color="textSecondary">
            Select a period to view the distributor report
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Choose a month and click "View Report" to see distributor-wise forecast data
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default DistributorReport;