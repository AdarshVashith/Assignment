import axios, { AxiosInstance } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

const client: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  signup: async (name: string, email: string, password: string) => {
    const { data } = await client.post('/auth/signup', { name, email, password });
    return data;
  },

  login: async (email: string, password: string) => {
    const { data } = await client.post('/auth/login', { email, password });
    return data;
  },

  me: async () => {
    const { data } = await client.get('/auth/me');
    return data;
  },
};

// Events API
export const eventsAPI = {
  list: async () => {
    const { data } = await client.get('/events');
    return data;
  },

  create: async (title: string, startTime: Date, endTime: Date) => {
    const { data } = await client.post('/events', {
      title,
      startTime,
      endTime,
    });
    return data;
  },

  update: async (id: string, payload: Record<string, unknown>) => {
    const { data } = await client.put(`/events/${id}`, payload);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await client.delete(`/events/${id}`);
    return data;
  },
};

// Swaps API
export const swapsAPI = {
  listSwappableSlots: async (filters?: Record<string, string>) => {
    const { data } = await client.get('/swappable-slots', { params: filters });
    return data;
  },

  createRequest: async (mySlotId: string, theirSlotId: string) => {
    const { data } = await client.post('/swap-request', { mySlotId, theirSlotId });
    return data;
  },

  respondToRequest: async (requestId: string, accept: boolean) => {
    const { data } = await client.post(`/swap-response/${requestId}`, { accept });
    return data;
  },

  listRequests: async () => {
    const { data } = await client.get('/swap-requests');
    return data;
  },
};

export default client;