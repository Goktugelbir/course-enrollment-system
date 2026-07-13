import { api } from './client.js';

const BASE = '/kayitlar';

export const enrollmentApi = {
  list: () => api.get(BASE),
  select: (ogrenciId, dersId) => api.post(`${BASE}/sec?ogrenciId=${ogrenciId}&dersId=${dersId}`),
  approve: (id) => api.put(`${BASE}/${id}/onayla`),
  reject: (id) => api.del(`${BASE}/${id}`),
  coursesByStudent: (ogrenciId) => api.get(`${BASE}/ogrenci/${ogrenciId}/dersler`),
  studentsByTeacher: (ogretmenId) => api.get(`${BASE}/ogretmen/${ogretmenId}/ogrenciler`),
};
