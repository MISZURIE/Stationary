const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

// ── Request body types ──────────────────────────────────────────────
interface RegisterBody {
  name: string;
  email: string;
  password: string;
}

interface LoginBody {
  email: string;
  password: string;
}

interface UpdateProfileBody {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
}

interface CreateProductBody {
  name: string;
  slug?: string;
  description?: string;
  price: number;
  categoryId?: string;
  images?: string[];
}

interface UpdateProductBody {
  name?: string;
  slug?: string;
  description?: string;
  price?: number;
  categoryId?: string;
  images?: string[];
}

interface CreateOrderBody {
  shippingAddress: string;
  paymentMethod?: string;
}

// ── Helper ──────────────────────────────────────────────────────────
async function request(url: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API}${url}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// Auth
export const authApi = {
  register: (body: RegisterBody) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: LoginBody) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/auth/me'),
  updateProfile: (body: UpdateProfileBody) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),
};

// Products
export const productApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request(`/products${qs}`);
  },
  get: (slug: string) => request(`/products/${slug}`),
  search: (q: string) => request(`/products?search=${encodeURIComponent(q)}`),
  create: (body: CreateProductBody) => request('/products', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: UpdateProductBody) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id: string) => request(`/products/${id}`, { method: 'DELETE' }),
};

// Categories
export const categoryApi = {
  list: () => request('/categories'),
};

// Cart
export const cartApi = {
  get: () => request('/cart'),
  addItem: (productId: string, quantity = 1) => request('/cart/items', { method: 'POST', body: JSON.stringify({ productId, quantity }) }),
  updateQty: (productId: string, quantity: number) => request(`/cart/items/${productId}`, { method: 'PUT', body: JSON.stringify({ quantity }) }),
  removeItem: (productId: string) => request(`/cart/items/${productId}`, { method: 'DELETE' }),
  applyPromo: (code: string) => request('/cart/promo', { method: 'POST', body: JSON.stringify({ code }) }),
  clear: () => request('/cart', { method: 'DELETE' }),
};

// Orders
export const orderApi = {
  create: (body: CreateOrderBody) => request('/orders', { method: 'POST', body: JSON.stringify(body) }),
  list: () => request('/orders'),
  get: (id: string) => request(`/orders/${id}`),
  cancel: (id: string) => request(`/orders/${id}/cancel`, { method: 'PUT' }),
  getStats: () => request('/orders/stats'),
  updateStatus: (id: string, status: string) => request(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
};

// Payments
export const paymentApi = {
  createIntent: (orderId: string, provider = 'MOCK') => request('/payments/intent', { method: 'POST', body: JSON.stringify({ orderId, provider }) }),
  confirm: (paymentId: string, transactionId?: string) => request('/payments/confirm', { method: 'POST', body: JSON.stringify({ paymentId, transactionId }) }),
};

// Inventory
export const inventoryApi = {
  list: () => request('/inventory'),
  get: (productId: string) => request(`/inventory/${productId}`),
  lowStock: () => request('/inventory/low-stock'),
  restock: (productId: string, quantity: number) => request('/inventory/restock', { method: 'POST', body: JSON.stringify({ productId, quantity }) }),
};

// Notifications
export const notificationApi = {
  list: () => request('/notifications'),
  markRead: (id: string) => request(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllRead: () => request('/notifications/read-all', { method: 'PUT' }),
};
