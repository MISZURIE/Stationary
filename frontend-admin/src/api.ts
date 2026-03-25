const API = 'http://localhost:4000/api/v1';

async function request(url: string, options: RequestInit = {}) {
  const token = localStorage.getItem('admin_token');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API}${url}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const auth = {
  login: (body: any) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
};

export const products = {
  list: (params?: Record<string, string>) => request('/products?' + new URLSearchParams(params || {}).toString()),
  create: (body: any) => request('/products', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: any) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id: string) => request(`/products/${id}`, { method: 'DELETE' }),
};

export const categories = { list: () => request('/categories') };

export const orders = {
  list: (params?: Record<string, string>) => request('/orders?' + new URLSearchParams(params || {}).toString()),
  get: (id: string) => request(`/orders/${id}`),
  updateStatus: (id: string, status: string) => request(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  stats: () => request('/orders/stats'),
};

export const inventory = {
  list: () => request('/inventory'),
  lowStock: () => request('/inventory/low-stock'),
  restock: (productId: string, quantity: number) => request('/inventory/restock', { method: 'POST', body: JSON.stringify({ productId, quantity }) }),
};
