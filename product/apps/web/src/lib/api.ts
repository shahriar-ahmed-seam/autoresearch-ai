const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  // Some endpoints (e.g. delete) may return an empty body.
  let data: any = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
  }

  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data as T;
}

export const api = {
  auth: {
    register: (email: string, password: string, name?: string) =>
      apiFetch<{ token: string; user: any }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, name }),
      }),
    login: (email: string, password: string) =>
      apiFetch<{ token: string; user: any }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    me: () => apiFetch<{ user: any }>('/api/auth/me'),
  },
  research: {
    start: (query: string, citationFormat: 'APA' | 'IEEE' = 'APA') =>
      apiFetch<{ jobId: string; status: string }>('/api/research/start', {
        method: 'POST',
        body: JSON.stringify({ query, citationFormat }),
      }),
    get: (id: string) => apiFetch<{ job: any }>(`/api/research/${id}`),
    list: () => apiFetch<{ jobs: any[] }>('/api/research'),
    remove: (id: string) => apiFetch<{ success: boolean }>(`/api/research/${id}`, { method: 'DELETE' }),
    streamUrl: (id: string) => `${API_URL}/api/research/${id}/stream`,
  },
  reports: {
    get: (id: string) => apiFetch<{ report: any }>(`/api/reports/${id}`),
    exportUrl: (id: string, format: 'md' | 'html' = 'md') => {
      const token = getToken();
      return `${API_URL}/api/reports/${id}/export?format=${format}&token=${token}`;
    },
  },
};
