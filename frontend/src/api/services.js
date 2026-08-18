import apiClient from './client';

// Distributor Services
export const distributorService = {
  getAll: () => apiClient.get('/distributors'),
  getById: (id) => apiClient.get(`/distributors/${id}`),
  create: (data) => apiClient.post('/distributors', data),
  delete: (id) => apiClient.delete(`/distributors/${id}`),
  getRetailers: (id) => apiClient.get(`/distributors/${id}/retailers`),
};

// Retailer Services
export const retailerService = {
  getAll: () => apiClient.get('/retailers'),
  getById: (id) => apiClient.get(`/retailers/${id}`),
  create: (data) => apiClient.post('/retailers', data),
  delete: (id) => apiClient.delete(`/retailers/${id}`),
  updateForecast: (id, data) => apiClient.put(`/retailers/${id}/forecast`, data),
};

// Product Services
export const productService = {
  getAll: () => apiClient.get('/products'),
  getById: (id) => apiClient.get(`/products/${id}`),
  create: (data) => apiClient.post('/products', data),
};

// Forecast Services
export const forecastService = {
  getSummary: (period) => apiClient.get(`/forecast/summary?period=${period}`),
  getDistributorReport: (period) => apiClient.get(`/forecast/report/by-distributor?period=${period}`),
  getByRetailer: (retailerId) => apiClient.get(`/forecast/retailer/${retailerId}`),
};

// Backup Services - Fixed
export const backupService = {
  export: () => {
    return apiClient.get('/backup', {
      responseType: 'blob',
      headers: {
        'Accept': 'application/json'
      }
    });
  },
  import: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/restore', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

// Export all services as default object
const services = {
  distributorService,
  retailerService,
  productService,
  forecastService,
  backupService,
};

export default services;