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
