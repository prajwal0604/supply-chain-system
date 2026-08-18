import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  CircularProgress,
  Grid,
  Avatar,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Store as StoreIcon,
  LocationOn as LocationIcon,
  Email as EmailIcon,
  Storefront as StorefrontIcon,
} from '@mui/icons-material';
import { retailerService, distributorService } from '../api/services';
import toast from 'react-hot-toast';

const Retailers = () => {
  const [retailers, setRetailers] = useState([]);
  const [distributors, setDistributors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [newRetailer, setNewRetailer] = useState({
    name: '',
    distributor_id: '',
    location: '',
    contact: '',
  });

  useEffect(() => {
    console.log('🔄 Retailers component mounted');
    fetchData();
  }, []);

  const fetchData = async () => {
    console.log('📡 Fetching retailers data...');
    try {
      setLoading(true);
      setError(null);
      
      console.log('📡 Calling retailerService.getAll()...');
      const retailersRes = await retailerService.getAll();
      console.log('✅ Retailers response:', retailersRes);
      console.log('✅ Retailers data:', retailersRes.data);
      
      console.log('📡 Calling distributorService.getAll()...');
      const distributorsRes = await distributorService.getAll();
      console.log('✅ Distributors response:', distributorsRes);
      console.log('✅ Distributors data:', distributorsRes.data);
      
      setRetailers(retailersRes.data || []);
      setDistributors(distributorsRes.data || []);
      
      if (retailersRes.data.length === 0) {
        console.warn('⚠️ No retailers found in database');
      } else {
        console.log(`✅ Loaded ${retailersRes.data.length} retailers`);
      }
    } catch (error) {
      console.error('❌ Error fetching data:', error);
      console.error('❌ Error details:', error.response || error.message);
      setError('Failed to load retailers. Please check the console for details.');
      toast.error('Failed to load retailers');
    } finally {
      setLoading(false);
      console.log('🏁 Fetch complete');
    }
  };

  const handleAdd = async () => {
    if (!newRetailer.name.trim()) {
      toast.error('Retailer name is required');
      return;
    }
    if (!newRetailer.distributor_id) {
      toast.error('Please select a distributor');
      return;
    }

    try {
      await retailerService.create(newRetailer);
      setOpenDialog(false);
      setNewRetailer({ name: '', distributor_id: '', location: '', contact: '' });
      await fetchData();
      toast.success('Retailer added successfully!');
    } catch (error) {
      console.error('Error adding retailer:', error);
      toast.error('Error adding retailer');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;

    try {
      await retailerService.delete(id);
      await fetchData();
      toast.success('Retailer deleted successfully');
    } catch (error) {
      console.error('Error deleting retailer:', error);
      toast.error('Error deleting retailer');
    }
  };

  const getDistributorName = (id) => {
    const dist = distributors.find(d => d.id === id);
    return dist ? dist.name : 'Unknown';
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading retailers...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          {error}
        </Alert>
        <Button 
          variant="contained" 
          onClick={fetchData} 
          sx={{ mt: 2 }}
        >
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#1a1a2e' }}>
          🏪 Retailers ({retailers.length})
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenDialog(true)}
          sx={{
            bgcolor: '#6366f1',
            '&:hover': { bgcolor: '#4f46e5' },
            borderRadius: 2,
            textTransform: 'none',
            px: 3,
          }}
        >
          Add Retailer
        </Button>
      </Box>

      {retailers.length === 0 ? (
        <Card sx={{ borderRadius: 3, p: 4, textAlign: 'center' }}>
          <StoreIcon sx={{ fontSize: 64, color: '#cbd5e1', mb: 2 }} />
          <Typography variant="h6" color="textSecondary">
            No Retailers Found
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
            Click "Add Retailer" to create your first retailer
          </Typography>
          <Button 
            variant="outlined" 
            onClick={fetchData} 
            sx={{ mt: 2 }}
          >
            Refresh Data
          </Button>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {retailers.map((retailer) => (
            <Grid item xs={12} md={6} lg={4} key={retailer.id}>
              <Card
                sx={{
                  borderRadius: 3,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 12px 40px rgba(0,0,0,0.1)',
                  },
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: '#e0e7ff', color: '#4f46e5' }}>
                        <StoreIcon />
                      </Avatar>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 600, color: '#1a1a2e' }}>
                          {retailer.name}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                          <LocationIcon sx={{ fontSize: 16, color: '#64748b' }} />
                          <Typography variant="body2" color="textSecondary">
                            {retailer.location || 'No location'}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                          <StorefrontIcon sx={{ fontSize: 16, color: '#64748b' }} />
                          <Typography variant="body2" color="textSecondary">
                            {getDistributorName(retailer.distributor_id)}
                          </Typography>
                        </Box>
                        {retailer.contact && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                            <EmailIcon sx={{ fontSize: 16, color: '#64748b' }} />
                            <Typography variant="body2" color="textSecondary">
                              {retailer.contact}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </Box>
                    <Box>
                      <Chip
                        label={`ID: ${retailer.id}`}
                        size="small"
                        sx={{ bgcolor: '#e0e7ff', color: '#4f46e5' }}
                      />
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(retailer.id, retailer.name)}
                        sx={{ mt: 1, display: 'block' }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Add Retailer Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>
          <StoreIcon sx={{ mr: 1, color: '#6366f1' }} />
          Add New Retailer
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Retailer Name"
            fullWidth
            required
            value={newRetailer.name}
            onChange={(e) => setNewRetailer({ ...newRetailer, name: e.target.value })}
            sx={{ mb: 2, mt: 1 }}
          />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Distributor</InputLabel>
            <Select
              value={newRetailer.distributor_id}
              label="Distributor"
              onChange={(e) => setNewRetailer({ ...newRetailer, distributor_id: e.target.value })}
            >
              <MenuItem value="">Select Distributor</MenuItem>
              {distributors.map((d) => (
                <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            margin="dense"
            label="Location"
            fullWidth
            value={newRetailer.location}
            onChange={(e) => setNewRetailer({ ...newRetailer, location: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Contact Information"
            fullWidth
            value={newRetailer.contact}
            onChange={(e) => setNewRetailer({ ...newRetailer, contact: e.target.value })}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setOpenDialog(false)} sx={{ textTransform: 'none' }}>
            Cancel
          </Button>
          <Button
            onClick={handleAdd}
            variant="contained"
            sx={{
              bgcolor: '#6366f1',
              '&:hover': { bgcolor: '#4f46e5' },
              textTransform: 'none',
            }}
          >
            Add Retailer
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Retailers;