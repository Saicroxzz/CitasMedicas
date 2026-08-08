const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3000';

export function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('unitropico_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.message
      ? Array.isArray(data.message)
        ? data.message.join(', ')
        : data.message
      : 'Error en la petición';
    throw new Error(errorMsg);
  }

  return data as T;
}
