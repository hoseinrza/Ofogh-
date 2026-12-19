use std::collections::{HashMap, HashSet};
use std::path::PathBuf;

use laravel::console::{Console, command};
use laravel::model::{create, update};
use serde::Deserialize;
use serde_json::json;

use crate::models::{Category, Product};

#[derive(Deserialize)]
struct CatalogFile {
    categories: Vec<SeedCategory>,
    products: Vec<SeedProduct>,
}

#[derive(Deserialize)]
struct SeedCategory {
    name: String,
    slug: String,
    #[serde(default)]
    parent: String,
    #[serde(default)]
    icon: String,
    #[serde(default)]
    image: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct SeedProduct {
    name: String,
    slug: String,
    category: String,
    #[serde(default)]
    brand: String,
    #[serde(default)]
    sku: String,
    price: i64,
    #[serde(default)]
    old_price: i64,
    #[serde(default)]
    rating: f64,
    #[serde(default)]
    reviews: i32,
    #[serde(default)]
    stock: i32,
    #[serde(default)]
    total_sales: i32,
    #[serde(default)]
    created_at: String,
    #[serde(default)]
    image: String,
    #[serde(default)]
    gallery: Vec<String>,
    #[serde(default)]
    description: String,
    #[serde(default)]
    full_description: String,
    #[serde(default)]
    specs: serde_json::Value,
    #[serde(default)]
    featured: Option<bool>,
}

/// Import or update categories and products from a catalog JSON snapshot.
#[command("catalog:sync")]
pub async fn sync(
    /// Path to the catalog JSON file.
    #[arg(long, default_value = "database/seeders/data/catalog.json")]
    path: PathBuf,
    /// Delete categories and products that are not present in the file.
    #[arg(long)]
    prune: bool,
    console: &mut Console,
) -> laravel::Result<()> {
    let Ok(raw) = std::fs::read_to_string(&path) else {
        console.error(format!("Could not read `{}`.", path.display()));
        return Ok(());
    };
    let Ok(data) = serde_json::from_str::<CatalogFile>(&raw) else {
        console.error(format!("`{}` is not a valid catalog file.", path.display()));
        return Ok(());
    };

    console.info(format!(
        "Syncing {} categories and {} products...",
        data.categories.len(),
        data.products.len()
    ));

    let mut existing_categories: HashMap<String, Category> = Category::query()
        .get()
        .await?
        .into_iter()
        .map(|category| (category.slug.clone(), category))
        .collect();

    let mut category_ids: HashMap<String, i64> = existing_categories
        .iter()
        .map(|(slug, category)| (slug.clone(), category.id))
        .collect();

    let (mut created_categories, mut updated_categories) = (0usize, 0usize);
    for item in &data.categories {
        let parent_id = if item.parent.is_empty() {
            None
        } else {
            category_ids.get(&item.parent).copied()
        };
        let icon = if item.icon.is_empty() { "tag".to_string() } else { item.icon.clone() };
        let image = (!item.image.is_empty()).then(|| item.image.clone());
        let name = item.name.clone();

        if let Some(mut existing) = existing_categories.remove(&item.slug) {
            update!(existing { parent_id, name, icon, image }).await?;
            category_ids.insert(item.slug.clone(), existing.id);
            updated_categories += 1;
        } else {
            let category = create!(Category {
                parent_id,
                name,
                slug: item.slug.clone(),
                icon,
                image,
                description: String::new(),
            })
            .await?;
            category_ids.insert(item.slug.clone(), category.id);
            created_categories += 1;
        }
    }

    let mut existing_products: HashMap<String, Product> = Product::query()
        .get()
        .await?
        .into_iter()
        .map(|product| (product.slug.clone(), product))
        .collect();

    let (mut created, mut updated, mut skipped) = (0usize, 0usize, 0usize);
    let mut seen: HashSet<String> = HashSet::with_capacity(data.products.len());

    for (index, item) in data.products.iter().enumerate() {
        let Some(&category_id) = category_ids.get(&item.category) else {
            skipped += 1;
            continue;
        };
        seen.insert(item.slug.clone());

        let gallery = if item.gallery.is_empty() {
            json!([item.image])
        } else {
            json!(item.gallery)
        };
        let specs = if item.specs.is_null() { json!([]) } else { item.specs.clone() };
        let description = if item.full_description.is_empty() {
            item.description.clone()
        } else {
            item.full_description.clone()
        };
        let brand = (!item.brand.is_empty()).then(|| item.brand.clone());
        let sku = (!item.sku.is_empty()).then(|| item.sku.clone());
        let old_price = (item.old_price > item.price).then_some(item.old_price);
        let published_at = (!item.created_at.is_empty()).then(|| item.created_at.clone());
        let name = item.name.clone();
        let slug = item.slug.clone();
        let image = item.image.clone();
        let price = item.price;
        let rating = item.rating;
        let reviews_count = item.reviews;
        let stock = item.stock;
        let total_sales = item.total_sales;

        if let Some(mut existing) = existing_products.remove(&item.slug) {
            let is_featured = item.featured.unwrap_or(existing.is_featured);
            update!(existing {
                category_id,
                name,
                slug,
                brand,
                sku,
                description,
                price,
                old_price,
                rating,
                reviews_count,
                stock,
                total_sales,
                published_at,
                is_featured,
                image,
                gallery,
                specs
            })
            .await?;
            updated += 1;
        } else {
            let is_featured = item.featured.unwrap_or(index < 8);
            create!(Product {
                category_id,
                name,
                slug,
                brand,
                sku,
                description,
                price,
                old_price,
                rating,
                reviews_count,
                stock,
                total_sales,
                published_at,
                is_featured,
                image,
                gallery,
                specs,
                tags: json!([]),
            })
            .await?;
            created += 1;
        }
    }

    let (mut removed_products, mut removed_categories) = (0usize, 0usize);
    if prune {
        let stale_products: Vec<i64> = existing_products.values().map(|product| product.id).collect();
        if !stale_products.is_empty() {
            removed_products = Product::query()
                .filter(Product::id.is_in(stale_products))
                .delete()
                .await? as usize;
        }

        let stale_categories: Vec<i64> = existing_categories.values().map(|category| category.id).collect();
        if !stale_categories.is_empty() {
            removed_categories = Category::query()
                .filter(Category::id.is_in(stale_categories))
                .delete()
                .await? as usize;
        }
    }

    console.success(format!(
        "Categories: {created_categories} created, {updated_categories} updated{}",
        if prune { format!(", {removed_categories} removed") } else { String::new() }
    ));
    console.success(format!(
        "Products: {created} created, {updated} updated{}",
        if prune { format!(", {removed_products} removed") } else { String::new() }
    ));
    if skipped > 0 {
        console.warn(format!("Skipped {skipped} products with an unknown category."));
    }

    Ok(())
}
