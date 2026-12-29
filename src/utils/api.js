import { API_CONFIG } from '../config';

// One place for calls to our own server: adds the login token, reads the
// answer, and throws an Error carrying the server's message.
export const api = async (path, { method = 'GET', body } = {}) => {
  const token = localStorage.getItem('token');
  const isFile = body instanceof FormData;
  const response = await fetch(`${API_CONFIG.BACKEND_URL}/api${path}`, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body && !isFile && { 'Content-Type': 'application/json' }),
    },
    body: isFile ? body : body && JSON.stringify(body),
  });

  const isJson = (response.headers.get('content-type') || '').includes('application/json');
  const data = isJson ? await response.json() : null;
  if (!response.ok || !isJson) {
    const error = new Error(data?.message || 'Something went wrong on our side. Please try again.');
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
};
