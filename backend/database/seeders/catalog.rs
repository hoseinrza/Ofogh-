use laravel::db::seeder;
use laravel::model::create;
use serde::Deserialize;
use serde_json::json;

use crate::models::{Category, Coupon, Product};

/// Snapshot of the live shop.pspasha.ir catalog (WooCommerce Store API).
const CATALOG: &str = include_str!("data/catalog.json");

#[derive(Deserialize)]
struct SeedCatalog {
    categories: Vec<SeedCategory>,
    products: Vec<SeedProduct>,
}

#[derive(Deserialize)]
struct SeedCategory {
    name: String,
    slug: String,
    parent: String,
    icon: String,
    image: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct SeedProduct {
    name: String,
    slug: String,
    category: String,
    #[serde(default)]
    sku: String,
    price: i64,
    old_price: i64,
    rating: f64,
    reviews: i32,
    stock: i32,
    #[serde(default)]
    total_sales: i32,
    #[serde(default)]
    created_at: String,
    image: String,
    #[serde(default)]
    gallery: Vec<String>,
    description: String,
    #[serde(default)]
    full_description: String,
    #[serde(default)]
    specs: serde_json::Value,
}

#[seeder(without_events)]
pub async fn catalog() -> laravel::Result<()> {
    if Product::query().count().await? > 0 {
        return Ok(());
    }

    let Ok(data) = serde_json::from_str::<SeedCatalog>(CATALOG) else {
        return Ok(());
    };

    let mut ids: std::collections::HashMap<String, i64> = std::collections::HashMap::new();

    // Parents come first in the file, so each child can resolve its parent.
    for item in &data.categories {
        let parent_id = ids.get(&item.parent).copied();

        let category = create!(Category {
            parent_id,
            name: item.name.clone(),
            slug: item.slug.clone(),
            icon: item.icon.clone(),
            image: (!item.image.is_empty()).then(|| item.image.clone()),
            description: String::new(),
        })
        .await?;

        ids.insert(item.slug.clone(), category.id);
    }

    for (index, item) in data.products.iter().enumerate() {
        let category_id = match ids.get(&item.category) {
            Some(id) => *id,
            None => continue,
        };

        let gallery = if item.gallery.is_empty() {
            json!([item.image])
        } else {
            json!(item.gallery)
        };

        create!(Product {
            category_id,
            name: item.name.clone(),
            slug: item.slug.clone(),
            brand: None,
            sku: (!item.sku.is_empty()).then(|| item.sku.clone()),
            description: if item.full_description.is_empty() {
                item.description.clone()
            } else {
                item.full_description.clone()
            },
            price: item.price,
            old_price: (item.old_price > item.price).then_some(item.old_price),
            rating: item.rating,
            reviews_count: item.reviews,
            stock: item.stock,
            total_sales: item.total_sales,
            published_at: (!item.created_at.is_empty()).then(|| item.created_at.clone()),
            is_featured: index < 8,
            image: item.image.clone(),
            gallery,
            specs: if item.specs.is_null() { json!([]) } else { item.specs.clone() },
            tags: json!([]),
        })
        .await?;
    }

    if Coupon::query().count().await? == 0 {
        create!(Coupon {
            code: "PASHA10",
            label: "تخفیف ۱۰ درصدی خرید اول",
            discount_percent: Some(10),
            max_discount: Some(1_000_000),
        })
        .await?;
    }

    Ok(())
}

pub async fn category_ids() -> laravel::Result<Vec<i64>> {
    Ok(Category::query()
        .order_by(Category::id)
        .get()
        .await?
        .iter()
        .map(|category| category.id)
        .collect())
}
