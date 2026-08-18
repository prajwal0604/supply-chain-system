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
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Fade,
  InputAdornment,
  FormControl,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  BarChart as BarChartIcon,
  Storefront as StorefrontIcon,
  People as PeopleIcon,
  Inventory as InventoryIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { forecastService, backupService } from '../api/services';
import toast from 'react-hot-toast';

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#e0e7ff'];

const SummaryReport = () => {
  const [period, setPeriod] = useState('');
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);

  const handleFetchSummary = async (e) => {
    e.preventDefault();
    if (!period) {
      toast.error('Please select a period');
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const response = await forecastService.getSummary(period);
      setSummary(response.data);
      toast.success('Summary loaded successfully!');
    } catch (error) {
      setError('Error fetching summary report');
      toast.error('Failed to load summary');
    } finally {
      setLoading(false);
    }
  };

  const handleExportBackup = async () => {
    setExporting(true);
    try {
      const response = await backupService.export();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `backup-${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Backup downloaded successfully!');
    } catch (error) {
      toast.error('Error downloading backup');
    } finally {
      setExporting(false);
    }
  };

  const handleImportBackup = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      await backupService.import(file);
      toast.success('Backup restored successfully!');
      if (period) handleFetchSummary(new Event('submit'));
    } catch (error) {
      toast.error('Error restoring backup');
    }
    event.target.value = '';
  };

  const chartData = summary?.distributors?.map((d, index) => ({
    name: d.distributor_name,
    forecast: parseFloat(d.total_forecast),
    color: COLORS[index % COLORS.length],
  })) || [];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: 'var(--text-primary)' }}>
          📈 Summary Report
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Export Backup">
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={handleExportBackup}
              disabled={exporting}
              sx={{ textTransform: 'none' }}
            >
              {exporting ? 'Exporting...' : 'Export'}
            </Button>
          </Tooltip>
          <Tooltip title="Import Backup">
            <Button
              variant="outlined"
              component="label"
              startIcon={<UploadIcon />}
              sx={{ textTransform: 'none' }}
            >
              Import
              <input
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                style={{ display: 'none' }}
              />
            </Button>
          </Tooltip>
        </Box>
      </Box>

      {/* Calendar Picker - Clean Native with No Overlap */}
      <Card sx={{ borderRadius: 3, mb: 3 }}>
        <CardContent>
          <form onSubmit={handleFetchSummary}>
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
                  {loading ? <CircularProgress size={24} color="inherit" /> : 'View Summary'}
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

      {summary && !loading && (
        <Fade in>
          <Box>
            {/* Summary Cards */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Paper sx={{ p: 3, borderRadius: 3, textAlign: 'center' }}>
                  <TrendingUpIcon sx={{ fontSize: 40, color: '#6366f1', mb: 1 }} />
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                    {summary.total_forecast}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Total Forecast (Units)
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Paper sx={{ p: 3, borderRadius: 3, textAlign: 'center' }}>
                  <StorefrontIcon sx={{ fontSize: 40, color: '#8b5cf6', mb: 1 }} />
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                    {summary.distributor_count}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Distributors
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Paper sx={{ p: 3, borderRadius: 3, textAlign: 'center' }}>
                  <PeopleIcon sx={{ fontSize: 40, color: '#a78bfa', mb: 1 }} />
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                    {summary.retailer_count}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Retailers
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Paper sx={{ p: 3, borderRadius: 3, textAlign: 'center' }}>
                  <InventoryIcon sx={{ fontSize: 40, color: '#c4b5fd', mb: 1 }} />
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                    {summary.distributors?.length || 0}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Active Distributors
                  </Typography>
                </Paper>
              </Grid>
            </Grid>

            {/* Chart */}
            {chartData.length > 0 && (
              <Card sx={{ borderRadius: 3, mb: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: 'var(--text-primary)' }}>
                    <BarChartIcon sx={{ mr: 1, color: '#6366f1' }} />
                    Distributor-wise Forecast
                  </Typography>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" stroke="#64748b" />
                      <YAxis stroke="#64748b" />
                      <RechartsTooltip />
                      <Legend />
                      <Bar dataKey="forecast" fill="#6366f1" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            {/* Detailed Table */}
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: 'var(--text-primary)' }}>
                  Detailed Breakdown
                </Typography>
                <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
                  <Table>
                    <TableHead sx={{ bgcolor: '#f8fafc' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>Distributor</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Retailer</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                        <TableCell sx={{ fontWeight: 600, textAlign: 'right' }}>Quantity</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {summary.distributors?.map((d) => (
                        d.retailers?.map((r, idx) => (
                          <TableRow key={`${d.distributor_id}-${r.retailer_id}-${idx}`}>
                            {idx === 0 && (
                              <TableCell rowSpan={d.retailers?.length || 1}>
                                <Typography sx={{ fontWeight: 600 }}>
                                  {d.distributor_name}
                                </Typography>
                                <Typography variant="caption" color="textSecondary">
                                  {d.region}
                                </Typography>
                              </TableCell>
                            )}
                            <TableCell>{r.retailer_name}</TableCell>
                            <TableCell>{r.product_name || '-'}</TableCell>
                            <TableCell sx={{ textAlign: 'right', fontWeight: 600 }}>
                              {r.forecast_quantity || 0}
                            </TableCell>
                          </TableRow>
                        ))
                      ))}
                    </TableBody>
                    <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                      <TableRow>
                        <TableCell colSpan={3} sx={{ textAlign: 'right', fontWeight: 700 }}>
                          Total:
                        </TableCell>
                        <TableCell sx={{ textAlign: 'right', fontWeight: 700 }}>
                          {summary.total_forecast}
                        </TableCell>
                      </TableRow>
                    </TableHead>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Box>
        </Fade>
      )}

      {!summary && !loading && !error && (
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
          <BarChartIcon sx={{ fontSize: 64, color: '#cbd5e1', mb: 2 }} />
          <Typography variant="h6" color="textSecondary">
            Select a period to view the summary report
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Choose a month and click "View Summary" to see forecast data
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default SummaryReport;