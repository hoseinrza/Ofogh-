// The API base URL. In the browser this is empty, so calls go to same-origin
// relative paths (`/api/...`) and the Next.js rewrite forwards them to the
// backend. On the server (RSC/data fetching) we call the backend directly over
// the loopback interface, so the address works in any deployment.
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  (typeof window === 'undefined'
    ? process.env.NODE_ENV === 'production'
      ? 'http://127.0.0.1:8001'
      : 'http://localhost:8000'
    : '');

export type ApiUser = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: 'admin' | 'customer';
  createdAt: string;
};

export type ApiProduct = {
  id: number;
  name: string;
  slug: string;
  brand?: string | null;
  sku?: string | null;
  category: string;
  categoryName: string;
  categoryId: number;
  price: number;
  oldPrice: number | null;
  rating: number;
  reviewsCount: number;
  stock: number;
  inStock?: boolean;
  isFeatured: boolean;
  tags?: number[];
  image: string;
  images?: string[];
  description?: string;
  specs?: { label: string; value: string }[];
  totalSales?: number;
  createdAt?: string | null;
  weight?: number;
  tapinCategoryId?: string | null;
  tapinProductId?: number | null;
};

export type ApiCategory = {
  id: number;
  parentId: number | null;
  name: string;
  slug: string;
  icon: string;
  image: string | null;
  count: number;
  total?: number;
};

export type ApiTag = {
  id: number;
  name: string;
  slug: string;
  description: string;
};

export type ApiCoupon = {
  id: number;
  code: string;
  label: string;
  discountPercent: number | null;
  discountAmount: number | null;
  maxDiscount: number | null;
  isActive: boolean;
  expiresAt: number | null;
};

export type ApiIntegrations = {
  zarinpalMerchantId: string;
  kavenegarApiKey: string;
  kavenegarSender: string;
  kavenegarTemplate: string;
  tapinToken: string;
  tapinShopId: string;
  tapinFromProvince: string;
  tapinFromCity: string;
  tapinBoxId: string;
  tapinKioskId: string;
  tapinEmployeeCode: string;
};

export type ApiTapinCategory = {
  categoryId: string;
  title: string;
  parentCategoryId: string | null;
};

export type ApiComment = {
  id: number;
  body: string;
  rating: number;
  isApproved: boolean;
  createdAt: string;
  user: { id: number; name: string } | null;
  productId: number;
  productName: string | null;
};

export type ApiHeroBanner = {
  id: number;
  image: string;
  sortOrder: number;
  isActive: boolean;
};

export type ApiPost = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  cover: string;
  publishedAt: string;
  isPublished: boolean;
  createdAt?: string;
};

export type ApiOrder = {
  id: string;
  customerName: string;
  customerPhone: string;
  address: string;
  status: string;
  paymentMethod: string;
  shippingMethod: string | null;
  couponCode: string | null;
  total: number;
  subtotal: number;
  discount: number;
  shipping: number;
  postalCode: string | null;
  provinceCode: number | null;
  cityCode: number | null;
  createdAt: string;
  itemsCount: number;
  items: { name: string; price: number; quantity: number }[];
};

export type ApiStats = {
  revenue: number;
  orders: number;
  products: number;
  users: number;
  lowStock: number;
  averageOrder: number;
  processing: number;
  delivered: number;
  cancelled: number;
  monthly: { period: string; revenue: number; orders: number }[];
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/**
 * The session lives in an httpOnly cookie set by the API on login, register and
 * OTP verification, so no token is stored in localStorage where scripts could read it.
 */
function messageFrom(body: unknown): string {
  if (!body || typeof body !== 'object') return 'درخواست انجام نشد.';

  const data = body as { message?: unknown; errors?: Record<string, unknown> };
  if (typeof data.message === 'string' && data.message.trim()) return data.message;

  if (data.errors && typeof data.errors === 'object') {
    const first = Object.values(data.errors)[0];
    if (Array.isArray(first) && typeof first[0] === 'string') return first[0];
    if (typeof first === 'string') return first;
  }

  return 'درخواست انجام نشد.';
}

export async function api<T>(
  path: string,
  options: { method?: string; json?: unknown } = {},
): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' });
  if (options.json !== undefined) headers.set('Content-Type', 'application/json');

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      credentials: 'include',
      body: options.json !== undefined ? JSON.stringify(options.json) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new ApiError('اتصال به سرور برقرار نشد. بک‌اند را اجرا کنید.', 0);
  }

  const text = await response.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
  }

  if (!response.ok) throw new ApiError(messageFrom(body), response.status);
  return body as T;
}
