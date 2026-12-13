import { API_URL, type ApiProduct } from './api';
import type { CategorySlug, Product } from './products';

export function toProduct(item: ApiProduct): Product {
  const specs = Array.isArray(item.specs) ? item.specs : [];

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
    summary: item.description.split('.')[0] ?? item.description,
    description: item.description,
    specs,
    inStock: item.stock > 0,
    stock: item.stock,
    featured: item.isFeatured,
  };
}

export async function getCatalog(): Promise<Product[]> {
  try {
    const response = await fetch(`${API_URL}/api/products`, { cache: 'no-store' });
    if (!response.ok) return [];

    const data = (await response.json()) as { data?: ApiProduct[] };
    return (data.data ?? []).map(toProduct);
  } catch {
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const catalog = await getCatalog();
  return catalog.find((product) => product.slug === slug) ?? null;
}
