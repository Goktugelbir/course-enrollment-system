import { api } from './client.js';

const BASE = '/dersler';

export const courseApi = {
  list: () => api.get(BASE),
  get: (id) => api.get(`${BASE}/${id}`),
  search: (ad) => api.get(`${BASE}/ara?ad=${encodeURIComponent(ad)}`),
  byTeacher: (teacherId) => api.get(`${BASE}/ogretmen/${teacherId}`),
  create: (data) => api.post(BASE, data),
  update: (id, data) => api.put(`${BASE}/${id}`, data),
  remove: (id) => api.del(`${BASE}/${id}`),
};
