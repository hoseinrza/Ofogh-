import { API_URL, type ApiProduct } from './api';
import type { CategorySlug, Product } from './products';

export function toProduct(item: ApiProduct): Product {
  const specs = Array.isArray(item.specs) ? item.specs : [];
  const description = item.description ?? '';

  return {
    slug: item.slug,
    name: item.name,
    category: item.category as CategorySlug,
    categoryId: item.categoryId,
    categoryName: item.categoryName,
    price: item.price,
    oldPrice: item.oldPrice ?? undefined,
    rating: item.rating,
    reviews: item.reviewsCount,
    image: item.images?.[0] ?? item.image,
    images: item.images ?? [item.image],
    sku: item.sku ?? undefined,
    createdAt: item.createdAt ?? null,
    totalSales: item.totalSales ?? 0,
    summary: description.split('.')[0] ?? description,
    description,
    specs,
    inStock: item.stock > 0,
    stock: item.stock,
    featured: item.isFeatured,
    weight: item.weight ?? 500,
  };
}

export async function getCatalog(): Promise<Product[]> {
  try {
    const response = await fetch(`${API_URL}/api/products?compact=1`, { cache: 'no-store' });
    if (!response.ok) return [];

    const data = (await response.json()) as { data?: ApiProduct[] };
    return (data.data ?? []).map(toProduct);
  } catch {
    return [];
  }
}

export type ProductQuery = {
  category?: string;
  search?: string;
  min_price?: number;
  max_price?: number;
  in_stock?: boolean;
  sale?: boolean;
  featured?: boolean;
  sort?: 'newest' | 'price-asc' | 'price-desc' | 'off' | 'popular';
  page?: number;
  per_page?: number;
};

/** Queries the products API with server-side filtering, sorting and pagination. */
export async function getProducts(query: ProductQuery = {}): Promise<{ total: number; products: Product[] }> {
  try {
    const params = new URLSearchParams({ compact: '1' });
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === '' || value === false) continue;
      params.set(key, value === true ? '1' : String(value));
    }

    const response = await fetch(`${API_URL}/api/products?${params.toString()}`, { cache: 'no-store' });
    if (!response.ok) return { total: 0, products: [] };

    const data = (await response.json()) as { total?: number; data?: ApiProduct[] };
    const products = (data.data ?? []).map(toProduct);
    return { total: data.total ?? products.length, products };
  } catch {
    return { total: 0, products: [] };
  }
}

export async function getCatalogStats(): Promise<{ ratingAverage: number; reviewTotal: number }> {
  try {
    const response = await fetch(`${API_URL}/api/products?stats=1`, { cache: 'no-store' });
    if (!response.ok) return { ratingAverage: 0, reviewTotal: 0 };

    const data = (await response.json()) as { stats?: { ratingAverage?: number; reviewTotal?: number } };
    return {
      ratingAverage: data.stats?.ratingAverage ?? 0,
      reviewTotal: data.stats?.reviewTotal ?? 0,
    };
  } catch {
    return { ratingAverage: 0, reviewTotal: 0 };
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const response = await fetch(`${API_URL}/api/products/${encodeURIComponent(slug)}`, { cache: 'no-store' });
    if (!response.ok) return null;

    const data = (await response.json()) as { data?: ApiProduct };
    return data.data ? toProduct(data.data) : null;
  } catch {
    return null;
  }
}
