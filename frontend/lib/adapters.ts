/**
 * Adapters: transform FastAPI snake_case responses → frontend camelCase types.
 * The backend and frontend Product types differ significantly; this layer bridges them.
 */

import type { Product } from '@/data/products';

// ── Backend raw types (as returned by FastAPI) ─────────────
export interface BackendProductImage {
  id: number;
  product_id: number;
  image_url: string;
  sort_order: number;
}

export interface BackendCategory {
  id: number;
  name: string;
  slug: string;
  parent_id: number | null;
}

export interface BackendProduct {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price_paise: number;
  mrp_paise: number;
  gst_rate: number;
  hsn_code: string | null;
  stock_qty: number;
  is_active: boolean;
  category_id: number | null;
  category: BackendCategory | null;
  images: BackendProductImage[];
  created_at: string;
  updated_at: string | null;
}

export interface BackendUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  email_verified: boolean;
  phone_verified: boolean;
  created_at: string;
  updated_at: string | null;
}

export interface BackendAddress {
  id: number;
  user_id: number;
  name: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
  created_at: string;
}

export interface BackendOrderItem {
  id: number;
  product_id: number | null;
  product_name: string;
  product_image: string | null;
  quantity: number;
  unit_price_paise: number;
  gst_rate_snapshot: number;
}

export interface BackendOrder {
  id: number;
  user_id: number;
  address_id: number;
  subtotal_paise: number;
  discount_paise: number;
  gst_paise: number;
  shipping_paise: number;
  total_paise: number;
  coupon_code: string | null;
  status: 'pending' | 'paid' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
  invoice_number: string;
  created_at: string;
  updated_at: string | null;
  items: BackendOrderItem[];
  address: BackendAddress | null;
}

export interface BackendReview {
  id: number;
  user_id: number;
  product_id: number;
  rating: number;
  comment: string | null;
  is_verified: boolean;
  created_at: string;
  user_name: string | null;
}

export interface BackendCartItem {
  id: number;
  cart_id: number;
  product_id: number;
  quantity: number;
  product: BackendProduct;
}

export interface BackendCart {
  id: number;
  user_id: number;
  items: BackendCartItem[];
}

// ── Frontend adapted types ─────────────────────────────────

/** Frontend User — matches MockUser shape but sourced from real API */
export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'admin';
  emailVerified: boolean;
  phoneVerified: boolean;
}

/** Frontend Address — matches mockBackend.Address shape */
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

/** Frontend Order — matches mockBackend.Order shape */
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

/** Frontend Review */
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

/** Frontend CartItem (API-backed) */
export interface ApiCartItem {
  id: number;
  productId: number;
  quantity: number;
  productName: string;
  productImage: string | null;
  pricePaise: number;
  stockQty: number;
}

// ── Adapter functions ──────────────────────────────────────

export function adaptUser(u: BackendUser): User {
  return {
    id: String(u.id),
    name: u.name,
    email: u.email,
    phone: u.phone ?? '',
    role: (u.role === 'admin' ? 'admin' : 'user') as 'user' | 'admin',
    emailVerified: u.email_verified,
    phoneVerified: u.phone_verified,
  };
}

export function adaptProduct(p: BackendProduct): Product {
  return {
    id: String(p.id),
    name: p.name,
    slug: p.slug,
    description: p.description ?? '',
    longDescription: p.description ?? '',
    pricePaise: p.price_paise,
    mrpPaise: p.mrp_paise,
    gstRate: p.gst_rate,
    hsnCode: p.hsn_code ?? '',
    stockQty: p.stock_qty,
    categoryId: p.category_id != null ? String(p.category_id) : '',
    categoryName: p.category?.name ?? '',
    images: p.images
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((img) => img.image_url),
    badge: undefined,
    rating: 0,
    reviewCount: 0,
    specs: {},
    isActive: p.is_active,
  };
}

export function adaptAddress(a: BackendAddress): Address {
  return {
    id: String(a.id),
    name: a.name,
    phone: a.phone,
    line1: a.line1,
    line2: a.line2 ?? undefined,
    city: a.city,
    state: a.state,
    pincode: a.pincode,
    isDefault: a.is_default,
  };
}

export function adaptOrder(o: BackendOrder): Order {
  const address: Address = o.address
    ? adaptAddress(o.address)
    : {
        id: String(o.address_id),
        name: '',
        phone: '',
        line1: '',
        city: '',
        state: '',
        pincode: '',
        isDefault: false,
      };

  return {
    id: String(o.id),
    invoiceNumber: o.invoice_number,
    userId: String(o.user_id),
    items: o.items.map((i) => ({
      productId: String(i.product_id ?? ''),
      productName: i.product_name,
      image: i.product_image ?? '',
      quantity: i.quantity,
      unitPricePaise: i.unit_price_paise,
      gstRate: i.gst_rate_snapshot,
    })),
    address,
    subtotalPaise: o.subtotal_paise,
    discountPaise: o.discount_paise,
    gstPaise: o.gst_paise,
    shippingPaise: o.shipping_paise,
    totalPaise: o.total_paise,
    status: o.status,
    createdAt: o.created_at,
    couponCode: o.coupon_code ?? undefined,
  };
}

export function adaptReview(r: BackendReview): Review {
  return {
    id: String(r.id),
    productId: String(r.product_id),
    userId: String(r.user_id),
    userName: r.user_name ?? 'User',
    rating: r.rating,
    comment: r.comment ?? '',
    isVerified: r.is_verified,
    createdAt: r.created_at,
  };
}

export function adaptCartItem(i: BackendCartItem): ApiCartItem {
  return {
    id: i.id,
    productId: i.product_id,
    quantity: i.quantity,
    productName: i.product.name,
    productImage: i.product.images?.[0]?.image_url ?? null,
    pricePaise: i.product.price_paise,
    stockQty: i.product.stock_qty,
  };
}
