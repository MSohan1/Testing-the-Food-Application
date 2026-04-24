import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import {
  adaptUser, adaptProduct, adaptAddress, adaptOrder, adaptReview,
  type BackendProduct, type BackendUser, type BackendAddress,
  type BackendOrder, type BackendReview, type BackendCart,
  type User, type Address, type Order, type Review,
} from '@/lib/adapters';
import type { Product } from '@/data/products';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const TOKEN_KEY = 'propstudio_access_token';
const REFRESH_KEY = 'propstudio_refresh_token';

export const tokenStorage = {
  getAccess(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  },
  getRefresh(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(REFRESH_KEY);
  },
  set(access: string, refresh: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(TOKEN_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
  },
  clear(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

// ── Axios instance ─────────────────────────────────────────
export const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStorage.getAccess();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const requestId = crypto.randomUUID?.() ?? Math.random().toString(36).slice(2);
  if (config.headers) {
    config.headers['X-Request-ID'] = requestId;
  }
  return config;
});

let isRefreshing = false;
let refreshQueue: Array<(token: string) => void> = [];

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;

      if (isRefreshing) {
        return new Promise((resolve) => {
          refreshQueue.push((token: string) => {
            if (original.headers) original.headers.Authorization = `Bearer ${token}`;
            resolve(api(original));
          });
        });
      }

      isRefreshing = true;
      try {
        const refresh = tokenStorage.getRefresh();
        if (!refresh) throw new Error('No refresh token');
        const { data } = await axios.post(`${API_BASE_URL}/api/auth/refresh`, { refresh });
        tokenStorage.set(data.access_token, data.refresh_token);
        refreshQueue.forEach((cb) => cb(data.access_token));
        refreshQueue = [];
        if (original.headers) original.headers.Authorization = `Bearer ${data.access_token}`;
        return api(original);
      } catch (refreshError) {
        tokenStorage.clear();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ── Auth API ───────────────────────────────────────────────
export const authApi = {
  async login(email: string, password: string): Promise<{ user: User; access_token: string; refresh_token: string }> {
    const params = new URLSearchParams();
    params.set('username', email);
    params.set('password', password);
    const { data } = await api.post('/api/auth/login', params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    return {
      user: await authApi.me(data.access_token),
      access_token: data.access_token,
      refresh_token: data.refresh_token,
    };
  },

  async register(input: { name: string; email: string; phone: string; password: string }): Promise<User> {
    const { data } = await api.post<BackendUser>('/api/auth/register', input);
    return adaptUser(data);
  },

  async me(token?: string): Promise<User> {
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
    const { data } = await api.get<BackendUser>('/api/auth/me', { headers });
    return adaptUser(data);
  },
};

// ── Products API ───────────────────────────────────────────
export const productsApi = {
  async list(params?: {
    skip?: number;
    limit?: number;
  }): Promise<Product[]> {
    const { data } = await api.get<BackendProduct[]>('/api/products', { params });
    return data.map(adaptProduct);
  },

  async get(slug: string): Promise<Product | null> {
    try {
      const { data } = await api.get<BackendProduct>(`/api/products/${slug}`);
      return adaptProduct(data);
    } catch {
      return null;
    }
  },

  async categories() {
    const { data } = await api.get('/api/products/categories');
    return data;
  },
};

// ── Cart API ───────────────────────────────────────────────
export const cartApi = {
  async get(): Promise<BackendCart> {
    const { data } = await api.get<BackendCart>('/api/cart');
    return data;
  },
  async add(productId: number, quantity = 1): Promise<BackendCart> {
    const { data } = await api.post<BackendCart>('/api/cart/items', { product_id: productId, quantity });
    return data;
  },
  async update(itemId: number, quantity: number): Promise<BackendCart> {
    const { data } = await api.patch<BackendCart>(`/api/cart/items/${itemId}`, { quantity });
    return data;
  },
  async remove(itemId: number): Promise<BackendCart> {
    const { data } = await api.delete<BackendCart>(`/api/cart/items/${itemId}`);
    return data;
  },
  async clear(): Promise<BackendCart> {
    const { data } = await api.delete<BackendCart>('/api/cart');
    return data;
  },
};

// ── Wishlist API ───────────────────────────────────────────
export const wishlistApi = {
  async get() {
    const { data } = await api.get('/api/wishlist');
    return data;
  },
  async add(productId: number) {
    const { data } = await api.post(`/api/wishlist/${productId}`);
    return data;
  },
  async remove(productId: number) {
    const { data } = await api.delete(`/api/wishlist/${productId}`);
    return data;
  },
};


// ── Addresses API ──────────────────────────────────────────
export const addressesApi = {
  async list(): Promise<Address[]> {
    const { data } = await api.get<BackendAddress[]>('/api/addresses');
    return data.map(adaptAddress);
  },
  async add(input: {
    name: string; phone: string; line1: string; line2?: string;
    city: string; state: string; pincode: string;
  }): Promise<Address> {
    const { data } = await api.post<BackendAddress>('/api/addresses', input);
    return adaptAddress(data);
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/api/addresses/${id}`);
  },
  async setDefault(id: string): Promise<Address> {
    const { data } = await api.patch<BackendAddress>(`/api/addresses/${id}/default`);
    return adaptAddress(data);
  },
};

// ── Orders API ─────────────────────────────────────────────
export const ordersApi = {
  async create(payload: {
    address_id: number;
    items: Array<{ product_id: number; quantity: number }>;
    coupon_code?: string;
  }): Promise<Order> {
    const { data } = await api.post<BackendOrder>('/api/orders', payload);
    return adaptOrder(data);
  },
  async list(): Promise<Order[]> {
    const { data } = await api.get<BackendOrder[]>('/api/orders');
    return data.map(adaptOrder);
  },
  async get(id: string): Promise<Order | null> {
    try {
      const { data } = await api.get<BackendOrder>(`/api/orders/${id}`);
      return adaptOrder(data);
    } catch {
      return null;
    }
  },
};

// ── Reviews API ────────────────────────────────────────────
export const reviewsApi = {
  async list(productId: string): Promise<Review[]> {
    const { data } = await api.get<BackendReview[]>(`/api/products/${productId}/reviews`);
    return data.map(adaptReview);
  },
  async add(input: { product_id: number; rating: number; comment: string }): Promise<Review> {
    const { data } = await api.post<BackendReview>('/api/reviews', input);
    return adaptReview(data);
  },
};

// ── Admin API ──────────────────────────────────────────────
export const adminApi = {
  products: {
    async list(): Promise<Product[]> {
      const { data } = await api.get<BackendProduct[]>('/api/admin/products');
      return data.map(adaptProduct);
    },
    async create(payload: {
      name: string; slug: string; description?: string;
      price_paise: number; mrp_paise: number; gst_rate?: number;
      hsn_code?: string; stock_qty?: number; is_active?: boolean;
      category_id?: number; image_urls?: string[];
    }): Promise<Product> {
      const { data } = await api.post<BackendProduct>('/api/admin/products', payload);
      return adaptProduct(data);
    },
    async update(id: number, payload: Partial<{
      name: string; slug: string; description: string;
      price_paise: number; mrp_paise: number; gst_rate: number;
      hsn_code: string; stock_qty: number; is_active: boolean;
      category_id: number; image_urls: string[];
    }>): Promise<Product> {
      const { data } = await api.put<BackendProduct>(`/api/admin/products/${id}`, payload);
      return adaptProduct(data);
    },
    async delete(id: number): Promise<{ detail: string }> {
      const { data } = await api.delete(`/api/admin/products/${id}`);
      return data;
    },
  },

  orders: {
    async list(): Promise<Order[]> {
      const { data } = await api.get<BackendOrder[]>('/api/admin/orders');
      return data.map(adaptOrder);
    },
    async updateStatus(id: string, status: Order['status']): Promise<Order> {
      const { data } = await api.patch<BackendOrder>(`/api/admin/orders/${id}/status`, { status });
      return adaptOrder(data);
    },
  },

  async analytics() {
    const { data } = await api.get('/api/admin/analytics');
    // Normalize field names to match what admin dashboard expects
    return {
      totalOrders: data.total_orders,
      totalRevenuePaise: data.total_revenue_paise,
      avgOrderPaise: data.avg_order_paise,
      pendingShipments: data.pending_shipments,
      topProducts: (data.top_products as Array<{ product_id: number; name: string; count: number }>).map((p) => ({
        productId: String(p.product_id),
        name: p.name,
        count: p.count,
      })),
      revenueByDay: (data.revenue_by_day as Array<{ date: string; revenue_paise: number }>).map((d) => ({
        date: d.date,
        revenuePaise: d.revenue_paise,
      })),
      ordersByStatus: (data.orders_by_status as Array<{ status: string; count: number }>),
    };
  },
};
