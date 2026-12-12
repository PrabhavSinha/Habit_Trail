const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function api(path, { token, ...options } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
  });
  const payload = await response.json().catch(() => ({ success: false, message: 'The server returned an unreadable response.' }));
  if (!response.ok || !payload.success) throw new Error(payload.message || 'Request failed.');
  return payload.data;
}
