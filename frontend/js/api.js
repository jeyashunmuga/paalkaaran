const API_BASE = 'http://localhost:5001/api';

export function getToken() {
  return localStorage.getItem('paalkaaran_token');
}

export function saveToken(token) {
  localStorage.setItem('paalkaaran_token', token);
}

export function removeToken() {
  localStorage.removeItem('paalkaaran_token');
}

export function authHeaders() {
  const token = getToken();
  return token
    ? {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      }
    : { 'Content-Type': 'application/json' };
}

export async function request(path, options = {}) {
  const headers = {
    ...authHeaders(),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
}
