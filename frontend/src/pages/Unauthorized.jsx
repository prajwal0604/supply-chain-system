import React from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import { LockOutlined } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '60vh',
      }}
    >
      <Paper
        sx={{
          p: 5,
          textAlign: 'center',
          maxWidth: 400,
          borderRadius: 3,
        }}
      >
        <LockOutlined sx={{ fontSize: 64, color: '#ef4444', mb: 2 }} />
        <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
          Access Denied
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
          You don't have permission to access this page.
        </Typography>
        <Button
          variant="contained"
          onClick={() => navigate('/')}
          sx={{
            textTransform: 'none',
            bgcolor: '#6366f1',
            '&:hover': { bgcolor: '#4f46e5' },
          }}
        >
          Go to Dashboard
        </Button>
      </Paper>
    </Box>
  );
};

export default Unauthorized;