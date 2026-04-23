import { products, Product, findProductBySlug, findProductById } from '@/data/products';
import { categories, Category } from '@/data/categories';
import { computeGST, computeShipping, pincodeToStateCode } from '@/lib/gst';

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

export interface MockUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'admin';
  emailVerified: boolean;
  phoneVerified: boolean;
}

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface Address {
  id: string;
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface Order {
  id: string;
  invoiceNumber: string;
  userId: string;
  items: Array<{
    productId: string;
    productName: string;
    image: string;
    quantity: number;
    unitPricePaise: number;
    gstRate: number;
  }>;
  address: Address;
  subtotalPaise: number;
  discountPaise: number;
  gstPaise: number;
  shippingPaise: number;
  totalPaise: number;
  status: 'pending' | 'paid' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
  couponCode?: string;
  tracking?: {
    awbNumber: string;
    courier: string;
    trackingUrl: string;
  };
}

export interface Coupon {
  code: string;
  discountType: 'flat' | 'pct';
  discountValue: number;
  minOrderPaise: number;
  isActive: boolean;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  isVerified: boolean;
  createdAt: string;
}

const COUPONS: Coupon[] = [
  { code: 'WELCOME10', discountType: 'pct', discountValue: 10, minOrderPaise: 100000, isActive: true },
  { code: 'STUDIO500', discountType: 'flat', discountValue: 50000, minOrderPaise: 500000, isActive: true },
  { code: 'FIRST', discountType: 'pct', discountValue: 15, minOrderPaise: 200000, isActive: true },
];

const STORAGE_KEYS = {
  users: 'ps_mock_users',
  orders: 'ps_mock_orders',
  reviews: 'ps_mock_reviews',
  addresses: 'ps_mock_addresses',
  currentUser: 'ps_mock_current_user',
};

const readJSON = <T>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const writeJSON = <T>(key: string, value: T): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
};

const seedAdminUser = (): MockUser => ({
  id: 'usr_admin',
  name: 'Admin Studio',
  email: 'admin@propstudio.in',
  phone: '9999999999',
  role: 'admin',
  emailVerified: true,
  phoneVerified: true,
});

const seedReviews = (): Review[] => [
  {
    id: 'rev_1',
    productId: 'prd_001',
    userId: 'usr_1',
    userName: 'Priya S.',
    rating: 5,
    comment: 'Incredible detail—impossible to tell from real food on camera.',
    isVerified: true,
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
  },
  {
    id: 'rev_2',
    productId: 'prd_001',
    userId: 'usr_2',
    userName: 'Rahul M.',
    rating: 4,
    comment: 'Built like a tank. Survived a full ad campaign shoot.',
    isVerified: true,
    createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
  },
  {
    id: 'rev_3',
    productId: 'prd_002',
    userId: 'usr_3',
    userName: 'Neha K.',
    rating: 5,
    comment: 'The cheese pull looks unreal. Saved hours on set.',
    isVerified: true,
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
];

export const mockApi = {
  async register(input: { name: string; email: string; phone: string; password: string }): Promise<{ user: MockUser; access: string; refresh: string }> {
    await delay();
    const users = readJSON<MockUser[]>(STORAGE_KEYS.users, []);
    if (users.find((u) => u.email === input.email)) {
      throw new Error('Email already registered');
    }
    const user: MockUser = {
      id: `usr_${Date.now()}`,
      name: input.name,
      email: input.email,
      phone: input.phone,
      role: 'user',
      emailVerified: false,
      phoneVerified: false,
    };
    users.push(user);
    writeJSON(STORAGE_KEYS.users, users);
    writeJSON(STORAGE_KEYS.currentUser, user);
    return { user, access: `mock_access_${user.id}`, refresh: `mock_refresh_${user.id}` };
  },

  async login(email: string, password: string): Promise<{ user: MockUser; access: string; refresh: string }> {
    await delay();
    if (email === 'admin@propstudio.in' && password === 'Admin@123') {
      const admin = seedAdminUser();
      writeJSON(STORAGE_KEYS.currentUser, admin);
      return { user: admin, access: `mock_access_${admin.id}`, refresh: `mock_refresh_${admin.id}` };
    }
    const users = readJSON<MockUser[]>(STORAGE_KEYS.users, []);
    const user = users.find((u) => u.email === email);
    if (!user) throw new Error('Invalid email or password');
    writeJSON(STORAGE_KEYS.currentUser, user);
    return { user, access: `mock_access_${user.id}`, refresh: `mock_refresh_${user.id}` };
  },

  async sendOtp(target: string): Promise<{ sent: true; hint: string }> {
    await delay(300);
    return { sent: true, hint: 'Use code 123456 in this demo' };
  },

  async verifyOtp(target: string, code: string): Promise<{ verified: boolean }> {
    await delay(300);
    if (code !== '123456') throw new Error('Invalid OTP code');
    return { verified: true };
  },

  async getProfile(): Promise<MockUser | null> {
    await delay(150);
    return readJSON<MockUser | null>(STORAGE_KEYS.currentUser, null);
  },

  async logout(): Promise<void> {
    await delay(100);
    if (typeof window !== 'undefined') localStorage.removeItem(STORAGE_KEYS.currentUser);
  },

  async listProducts(params?: {
    category?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: 'price-asc' | 'price-desc' | 'rating' | 'newest';
  }): Promise<Product[]> {
    await delay(250);
    let list = [...products];
    if (params?.category) {
      const cat = categories.find((c) => c.slug === params.category);
      if (cat) list = list.filter((p) => p.categoryId === cat.id);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      );
    }
    if (params?.minPrice !== undefined) {
      list = list.filter((p) => p.pricePaise >= params.minPrice!);
    }
    if (params?.maxPrice !== undefined) {
      list = list.filter((p) => p.pricePaise <= params.maxPrice!);
    }
    switch (params?.sort) {
      case 'price-asc': list.sort((a, b) => a.pricePaise - b.pricePaise); break;
      case 'price-desc': list.sort((a, b) => b.pricePaise - a.pricePaise); break;
      case 'rating': list.sort((a, b) => b.rating - a.rating); break;
      default: break;
    }
    return list;
  },

  async getProduct(slug: string): Promise<Product | null> {
    await delay(200);
    return findProductBySlug(slug) ?? null;
  },

  async listCategories(): Promise<Category[]> {
    await delay(100);
    return categories;
  },

  async getReviews(productId: string): Promise<Review[]> {
    await delay(200);
    const stored = readJSON<Review[]>(STORAGE_KEYS.reviews, seedReviews());
    return stored.filter((r) => r.productId === productId);
  },

  async addReview(input: { productId: string; rating: number; comment: string }): Promise<Review> {
    await delay(300);
    const current = readJSON<MockUser | null>(STORAGE_KEYS.currentUser, null);
    if (!current) throw new Error('Please login to leave a review');
    const stored = readJSON<Review[]>(STORAGE_KEYS.reviews, seedReviews());
    const review: Review = {
      id: `rev_${Date.now()}`,
      productId: input.productId,
      userId: current.id,
      userName: current.name,
      rating: input.rating,
      comment: input.comment,
      isVerified: true,
      createdAt: new Date().toISOString(),
    };
    stored.unshift(review);
    writeJSON(STORAGE_KEYS.reviews, stored);
    return review;
  },

  async applyCoupon(code: string, subtotalPaise: number): Promise<{ discountPaise: number; coupon: Coupon }> {
    await delay(300);
    const coupon = COUPONS.find((c) => c.code === code.toUpperCase() && c.isActive);
    if (!coupon) throw new Error('Invalid coupon code');
    if (subtotalPaise < coupon.minOrderPaise) {
      throw new Error(`Minimum order of ₹${coupon.minOrderPaise / 100} required`);
    }
    const discount =
      coupon.discountType === 'flat'
        ? coupon.discountValue
        : Math.round((subtotalPaise * coupon.discountValue) / 100);
    return { discountPaise: discount, coupon };
  },

  async listAddresses(): Promise<Address[]> {
    await delay(150);
    return readJSON<Address[]>(STORAGE_KEYS.addresses, []);
  },

  async addAddress(input: Omit<Address, 'id' | 'isDefault'>): Promise<Address> {
    await delay(250);
    const list = readJSON<Address[]>(STORAGE_KEYS.addresses, []);
    const address: Address = { ...input, id: `addr_${Date.now()}`, isDefault: list.length === 0 };
    list.push(address);
    writeJSON(STORAGE_KEYS.addresses, list);
    return address;
  },

  async createOrder(input: {
    items: Array<CartLine & { product: Product }>;
    addressId: string;
    couponCode?: string;
  }): Promise<{ razorpayOrderId: string; orderId: string; totalPaise: number }> {
    await delay(500);
    const current = readJSON<MockUser | null>(STORAGE_KEYS.currentUser, null);
    if (!current) throw new Error('Please login to place order');
    const addresses = readJSON<Address[]>(STORAGE_KEYS.addresses, []);
    const address = addresses.find((a) => a.id === input.addressId);
    if (!address) throw new Error('Address not found');

    const stateCode = pincodeToStateCode(address.pincode);
    const lines = input.items.map((i) => ({
      pricePaise: i.product.pricePaise,
      quantity: i.quantity,
      gstRate: i.product.gstRate,
    }));
    const gst = computeGST(lines, stateCode);
    const shipping = computeShipping(gst.subtotalPaise);

    let discount = 0;
    if (input.couponCode) {
      try {
        const result = await mockApi.applyCoupon(input.couponCode, gst.subtotalPaise);
        discount = result.discountPaise;
      } catch { }
    }

    const total = gst.subtotalPaise + gst.gstPaise + shipping - discount;
    const orderId = `ord_${Date.now()}`;
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;

    const order: Order = {
      id: orderId,
      invoiceNumber,
      userId: current.id,
      items: input.items.map((i) => ({
        productId: i.product.id,
        productName: i.product.name,
        image: i.product.images[0],
        quantity: i.quantity,
        unitPricePaise: i.product.pricePaise,
        gstRate: i.product.gstRate,
      })),
      address,
      subtotalPaise: gst.subtotalPaise,
      discountPaise: discount,
      gstPaise: gst.gstPaise,
      shippingPaise: shipping,
      totalPaise: total,
      status: 'pending',
      createdAt: new Date().toISOString(),
      couponCode: input.couponCode,
    };

    const orders = readJSON<Order[]>(STORAGE_KEYS.orders, []);
    orders.unshift(order);
    writeJSON(STORAGE_KEYS.orders, orders);

    return { razorpayOrderId: `rzp_${orderId}`, orderId, totalPaise: total };
  },

  async verifyPayment(orderId: string): Promise<Order> {
    await delay(700);
    const orders = readJSON<Order[]>(STORAGE_KEYS.orders, []);
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx === -1) throw new Error('Order not found');
    orders[idx].status = 'paid';
    orders[idx].tracking = {
      awbNumber: `AWB${Math.floor(Math.random() * 9000000 + 1000000)}`,
      courier: 'Bluedart',
      trackingUrl: `https://www.bluedart.com/tracking/${orders[idx].id}`,
    };
    writeJSON(STORAGE_KEYS.orders, orders);
    return orders[idx];
  },

  async listOrders(): Promise<Order[]> {
    await delay(300);
    const current = readJSON<MockUser | null>(STORAGE_KEYS.currentUser, null);
    const orders = readJSON<Order[]>(STORAGE_KEYS.orders, []);
    if (!current) return [];
    if (current.role === 'admin') return orders;
    return orders.filter((o) => o.userId === current.id);
  },

  async getOrder(id: string): Promise<Order | null> {
    await delay(200);
    const orders = readJSON<Order[]>(STORAGE_KEYS.orders, []);
    return orders.find((o) => o.id === id) ?? null;
  },

  async updateOrderStatus(id: string, status: Order['status']): Promise<Order> {
    await delay(300);
    const orders = readJSON<Order[]>(STORAGE_KEYS.orders, []);
    const idx = orders.findIndex((o) => o.id === id);
    if (idx === -1) throw new Error('Order not found');
    orders[idx].status = status;
    writeJSON(STORAGE_KEYS.orders, orders);
    return orders[idx];
  },

  async getAnalytics(): Promise<{
    totalOrders: number;
    totalRevenuePaise: number;
    avgOrderPaise: number;
    pendingShipments: number;
    topProducts: Array<{ productId: string; name: string; count: number }>;
    revenueByDay: Array<{ date: string; revenuePaise: number }>;
    ordersByStatus: Array<{ status: string; count: number }>;
  }> {
    await delay(400);
    const orders = readJSON<Order[]>(STORAGE_KEYS.orders, []);
    const totalOrders = orders.length;
    const paidOrders = orders.filter((o) => o.status !== 'pending' && o.status !== 'cancelled');
    const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalPaise, 0);
    const avg = paidOrders.length ? Math.round(totalRevenue / paidOrders.length) : 0;
    const pending = orders.filter((o) => o.status === 'paid' || o.status === 'packed').length;

    const productCounts = new Map<string, { name: string; count: number }>();
    orders.forEach((o) => {
      o.items.forEach((i) => {
        const existing = productCounts.get(i.productId);
        if (existing) existing.count += i.quantity;
        else productCounts.set(i.productId, { name: i.productName, count: i.quantity });
      });
    });
    const topProducts = Array.from(productCounts.entries())
      .map(([productId, v]) => ({ productId, ...v }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const days = 7;
    const revenueByDay: Array<{ date: string; revenuePaise: number }> = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const dayRevenue = orders
        .filter((o) => o.createdAt.startsWith(key) && o.status !== 'pending' && o.status !== 'cancelled')
        .reduce((s, o) => s + o.totalPaise, 0);
      revenueByDay.push({ date: key.slice(5), revenuePaise: dayRevenue });
    }

    const statuses = ['pending', 'paid', 'packed', 'shipped', 'delivered', 'cancelled'];
    const ordersByStatus = statuses.map((s) => ({
      status: s,
      count: orders.filter((o) => o.status === s).length,
    }));

    return {
      totalOrders,
      totalRevenuePaise: totalRevenue,
      avgOrderPaise: avg,
      pendingShipments: pending,
      topProducts,
      revenueByDay,
      ordersByStatus,
    };
  },
};
