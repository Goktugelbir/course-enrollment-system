import { api } from './client.js';

const BASE = '/auth';

export const authApi = {
  login: (data) => api.post(`${BASE}/login`, data),
  register: (data) => api.post(`${BASE}/register`, data),
};
