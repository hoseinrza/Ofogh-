import { API_URL, type ApiCategory } from './api';

export type Category = {
  id: number;
  parentId: number | null;
  name: string;
  slug: string;
  icon: string;
  image: string | null;
  count: number;
  total: number;
  children: Category[];
};

export async function getCategories(): Promise<Category[]> {
  try {
    const response = await fetch(`${API_URL}/api/categories`, { cache: 'no-store' });
    if (!response.ok) return [];

    const body = (await response.json()) as { data?: ApiCategory[] };
    const rows = body.data ?? [];
    const byId = new Map<number, Category>(
      rows.map((row) => [
        row.id,
        {
          id: row.id,
          parentId: row.parentId,
          name: row.name,
          slug: row.slug,
          icon: row.icon,
          image: row.image,
          count: row.count,
          total: row.total ?? row.count,
          children: [],
        },
      ]),
    );

    const roots: Category[] = [];
    for (const category of byId.values()) {
      const parent = category.parentId ? byId.get(category.parentId) : undefined;
      if (parent) parent.children.push(category);
      else roots.push(category);
    }

    // Hide empty default categories (e.g. WooCommerce "Uncategorized").
    return roots.filter((category) => category.total > 0 || category.children.length > 0);
  } catch {
    return [];
  }
}

export function flatten(categories: Category[]): Category[] {
  return categories.flatMap((category) => [category, ...category.children]);
}

export function categoryIds(categories: Category[], slug: string): number[] {
  const target = flatten(categories).find((category) => category.slug === slug);
  if (!target) return [];
  return [target.id, ...target.children.map((child) => child.id)];
}
