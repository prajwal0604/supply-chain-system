import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  Alert,
  CircularProgress,
  Paper,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Storefront as StorefrontIcon,
  Edit as EditIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
} from '@mui/icons-material';
import { distributorService } from '../api/services';
import toast from 'react-hot-toast';

const Distributors = () => {
  const [distributors, setDistributors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [newDistributor, setNewDistributor] = useState({
    name: '',
    region: '',
    contact: '',
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchDistributors();
  }, []);

  const fetchDistributors = async () => {
    try {
      setLoading(true);
      const response = await distributorService.getAll();
      setDistributors(response.data);
    } catch (error) {
      toast.error('Failed to load distributors');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!newDistributor.name.trim()) {
      toast.error('Distributor name is required');
      return;
    }

    try {
      await distributorService.create(newDistributor);
      setOpenDialog(false);
      setNewDistributor({ name: '', region: '', contact: '' });
      await fetchDistributors();
      toast.success('Distributor added successfully!');
    } catch (error) {
      toast.error('Error adding distributor');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;

    try {
      await distributorService.delete(id);
      await fetchDistributors();
      toast.success('Distributor deleted successfully');
    } catch (error) {
      toast.error('Error deleting distributor');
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
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#1a1a2e' }}>
          📦 Distributors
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
          Add Distributor
        </Button>
      </Box>

      <Grid container spacing={3}>
        {distributors.map((distributor) => (
          <Grid item xs={12} md={6} lg={4} key={distributor.id}>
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
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#1a1a2e' }}>
                      {distributor.name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                      <LocationIcon sx={{ fontSize: 16, color: '#64748b' }} />
                      <Typography variant="body2" color="textSecondary">
                        {distributor.region || 'No region specified'}
                      </Typography>
                    </Box>
                    {distributor.contact && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                        <EmailIcon sx={{ fontSize: 16, color: '#64748b' }} />
                        <Typography variant="body2" color="textSecondary">
                          {distributor.contact}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                  <Box>
                    <Chip
                      label={`ID: ${distributor.id}`}
                      size="small"
                      sx={{ bgcolor: '#e0e7ff', color: '#4f46e5' }}
                    />
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDelete(distributor.id, distributor.name)}
                      sx={{ mt: 1 }}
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

      {/* Add Distributor Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>
          <StorefrontIcon sx={{ mr: 1, color: '#6366f1' }} />
          Add New Distributor
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Distributor Name"
            fullWidth
            required
            value={newDistributor.name}
            onChange={(e) => setNewDistributor({ ...newDistributor, name: e.target.value })}
            sx={{ mb: 2, mt: 1 }}
          />
          <TextField
            margin="dense"
            label="Region"
            fullWidth
            value={newDistributor.region}
            onChange={(e) => setNewDistributor({ ...newDistributor, region: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Contact Information"
            fullWidth
            value={newDistributor.contact}
            onChange={(e) => setNewDistributor({ ...newDistributor, contact: e.target.value })}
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
            Add Distributor
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Distributors;