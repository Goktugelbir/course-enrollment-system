import { api } from './client.js';

const BASE = '/ogretmenler';

export const teacherApi = {
  list: () => api.get(BASE),
  get: (id) => api.get(`${BASE}/${id}`),
  search: (ad) => api.get(`${BASE}/ara?ad=${encodeURIComponent(ad)}`),
  create: (data) => api.post(BASE, data),
  update: (id, data) => api.put(`${BASE}/${id}`, data),
  remove: (id) => api.del(`${BASE}/${id}`),
};
