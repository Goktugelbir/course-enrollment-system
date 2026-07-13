const BASE_URL = '/api';
const AUTH_KEY = 'academix-auth';

function authHeader() {
  try {
    const auth = JSON.parse(localStorage.getItem(AUTH_KEY));
    return auth?.token ? { Authorization: `Bearer ${auth.token}` } : {};
  } catch (e) {
    return {};
  }
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...authHeader(), ...(options.headers || {}) },
    ...options,
  });

  if (res.status === 204) return null;

  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  const body = isJson ? await res.json() : null;

  if (!res.ok) {
    throw new Error(body?.hata || `İstek başarısız (${res.status})`);
  }
  return body;
}

export const api = {
  get: (path) => request(path),
  post: (path, data) => request(path, { method: 'POST', body: data !== undefined ? JSON.stringify(data) : undefined }),
  put: (path, data) => request(path, { method: 'PUT', body: data !== undefined ? JSON.stringify(data) : undefined }),
  del: (path) => request(path, { method: 'DELETE' }),
};
