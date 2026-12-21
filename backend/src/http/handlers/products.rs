use std::cmp::Ordering;
use std::collections::{HashMap, HashSet};

use laravel::http::{Created, NoContent};
use laravel::model::create;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::models::{Category, Product};

#[laravel::query]
pub struct ProductFilters {
    category: Option<String>,
    search: Option<String>,
    min_price: Option<i64>,
    max_price: Option<i64>,
    in_stock: Option<bool>,
    sale: Option<bool>,
    sort: Option<String>,
    featured: Option<bool>,
    compact: Option<bool>,
    ids: Option<String>,
    slugs: Option<String>,
    page: Option<i64>,
    per_page: Option<i64>,
    stats: Option<bool>,
}

/// Products are sorted in memory so price-0 (unavailable) rows can be pushed to the end
/// and the in-stock ones stay first for the default ordering.
fn sort_products(products: &mut [Product], sort: Option<&str>) {
    let purchasable = |product: &Product| product.stock > 0 && product.price > 0;
    let discount = |product: &Product| -> i64 {
        match product.old_price {
            Some(old) if old > product.price && product.price > 0 => ((old - product.price) * 100) / old,
            _ => 0,
        }
    };

    match sort.unwrap_or("newest") {
        "price-asc" | "cheap" => products.sort_by(|a, b| {
            let ka = if a.price > 0 { a.price } else { i64::MAX };
            let kb = if b.price > 0 { b.price } else { i64::MAX };
            ka.cmp(&kb).then_with(|| a.id.cmp(&b.id))
        }),
        "price-desc" | "expensive" => {
            products.sort_by(|a, b| b.price.cmp(&a.price).then_with(|| a.id.cmp(&b.id)))
        }
        "off" | "discount" => products.sort_by(|a, b| {
            discount(b)
                .cmp(&discount(a))
                .then_with(|| purchasable(b).cmp(&purchasable(a)))
                .then_with(|| a.id.cmp(&b.id))
        }),
        "popular" | "sales" => products.sort_by(|a, b| {
            b.total_sales
                .cmp(&a.total_sales)
                .then_with(|| b.rating.partial_cmp(&a.rating).unwrap_or(Ordering::Equal))
                .then_with(|| purchasable(b).cmp(&purchasable(a)))
                .then_with(|| a.id.cmp(&b.id))
        }),
        _ => products.sort_by(|a, b| {
            purchasable(b)
                .cmp(&purchasable(a))
                .then_with(|| b.published_at.cmp(&a.published_at))
                .then_with(|| a.id.cmp(&b.id))
        }),
    }
}

pub async fn index(Query(filters): Query<ProductFilters>) -> laravel::Result<Json<Value>> {
    let mut query = Product::query();

    if let Some(slug) = filters.category.as_deref().filter(|slug| *slug != "all") {
        // Include the whole subtree so parent categories list their children's products.
        let categories = Category::query().get().await?;
        let mut allowed: HashSet<i64> = HashSet::new();
        let mut stack: Vec<i64> = categories.iter().filter(|c| c.slug == slug).map(|c| c.id).collect();
        while let Some(id) = stack.pop() {
            if allowed.insert(id) {
                for child in &categories {
                    if child.parent_id == Some(id) {
                        stack.push(child.id);
                    }
                }
            }
        }
        if allowed.is_empty() {
            return Ok(Json(empty()));
        }
        query = query.filter(Product::category_id.is_in(allowed.into_iter().collect::<Vec<_>>()));
    }

    if let Some(raw) = filters.ids.as_deref() {
        let ids: Vec<i64> = raw.split(',').filter_map(|value| value.trim().parse().ok()).collect();
        if ids.is_empty() {
            return Ok(Json(empty()));
        }
        query = query.filter(Product::id.is_in(ids));
    }

    if let Some(raw) = filters.slugs.as_deref() {
        let slugs: Vec<String> = raw
            .split(',')
            .map(|value| value.trim().to_string())
            .filter(|value| !value.is_empty())
            .collect();
        if slugs.is_empty() {
            return Ok(Json(empty()));
        }
        query = query.filter(Product::slug.is_in(slugs));
    }

    if let Some(term) = filters.search.as_deref().map(str::trim).filter(|term| !term.is_empty()) {
        query = query.filter(Product::name.contains(term) | Product::description.contains(term));
    }

    // Price filters only match priced products (unavailable rows have price 0).
    if filters.min_price.is_some() || filters.max_price.is_some() {
        query = query.filter(Product::price.gt(0));
    }

    if let Some(min_price) = filters.min_price {
        query = query.filter(Product::price.ge(min_price));
    }

    if let Some(max_price) = filters.max_price {
        query = query.filter(Product::price.le(max_price));
    }

    if filters.in_stock.unwrap_or(false) {
        query = query.filter(Product::stock.gt(0));
    }

    if filters.featured.unwrap_or(false) {
        query = query.filter(Product::is_featured.eq(true));
    }

    let mut products = query.get().await?;

    if filters.sale.unwrap_or(false) {
        products.retain(|product| product.old_price.is_some_and(|old| old > product.price));
    }

    sort_products(&mut products, filters.sort.as_deref());
    let total = products.len();

    if filters.stats.unwrap_or(false) {
        let review_total: i64 = products.iter().map(|product| product.reviews_count as i64).sum();
        let mut rating_sum = 0.0;
        let mut rating_count = 0usize;
        for product in &products {
            if product.reviews_count > 0 && product.rating > 0.0 {
                rating_sum += product.rating;
                rating_count += 1;
            }
        }
        let rating_average = if rating_count > 0 { rating_sum / rating_count as f64 } else { 0.0 };

        return Ok(Json(json!({
            "success": true,
            "total": total,
            "stats": {
                "ratingAverage": rating_average,
                "reviewTotal": review_total,
            },
        })));
    }

    let compact = filters.compact.unwrap_or(false);
    let categories = categories_by_id().await?;

    // `per_page` opts into pagination; without it the full result set is returned (legacy behaviour).
    let paged: Vec<&Product> = match filters.per_page.filter(|size| *size > 0) {
        Some(size) => {
            let size = size as usize;
            let page = filters.page.unwrap_or(1).max(1) as usize;
            products.iter().skip((page - 1).saturating_mul(size)).take(size).collect()
        }
        None => products.iter().collect(),
    };

    let data: Vec<Value> = paged
        .iter()
        .map(|product| {
            let category = categories.get(&product.category_id);
            if compact {
                product_card_json(product, category)
            } else {
                product_json(product, category)
            }
        })
        .collect();

    Ok(Json(json!({
        "success": true,
        "total": total,
        "data": data,
    })))
}

pub async fn show(Params(key): Params<String>) -> laravel::Result<Json<Value>> {
    let product = match key.parse::<i64>() {
        Ok(id) => Product::find(id).await?,
        Err(_) => Product::query()
            .filter(Product::slug.eq(&key))
            .get()
            .await?
            .into_iter()
            .next(),
    };

    match product {
        Some(product) => {
            let categories = categories_by_id().await?;
            let data = product_json(&product, categories.get(&product.category_id));

            Ok(Json(json!({ "success": true, "data": data })))
        }
        None => Err(laravel::abort!(404, "محصول مورد نظر یافت نشد.")),
    }
}

#[laravel::input]
#[validate(anyone)]
pub struct StoreProduct {
    #[validate(required, max_length(160))]
    pub name: String,
    #[validate(required, max_length(160))]
    pub slug: String,
    #[validate(required)]
    pub category_id: i64,
    #[validate(required)]
    pub price: i64,
    pub old_price: Option<i64>,
    pub stock: Option<i32>,
    pub is_featured: Option<bool>,
    #[validate(max_length(500))]
    pub image: Option<String>,
    pub gallery: Option<Vec<String>>,
    #[validate(max_length(2000))]
    pub description: Option<String>,
    pub tags: Option<Vec<i64>>,
    pub weight: Option<i64>,
    #[validate(max_length(80))]
    pub tapin_category_id: Option<String>,
}

pub async fn store(Valid(input): Valid<StoreProduct>) -> laravel::Result<Created<Value>> {
    let category = Category::find(input.category_id).await?;

    if category.is_none() {
        return Err(laravel::abort!(422, "دسته‌بندی انتخاب‌شده یافت نشد."));
    }

    let slug = input.slug.trim().to_lowercase();

    let taken = Product::query()
        .filter(Product::slug.eq(&slug))
        .get()
        .await?
        .into_iter()
        .next()
        .is_some();

    if taken {
        return Err(laravel::abort!(422, "این نامک قبلاً برای محصول دیگری ثبت شده است."));
    }

    let product = create!(Product {
        category_id: input.category_id,
        name: input.name.trim().to_string(),
        slug,
        description: input.description.unwrap_or_default(),
        price: input.price.max(0),
        old_price: input.old_price.filter(|price| *price > 0),
        stock: input.stock.unwrap_or(0).max(0),
        is_featured: input.is_featured.unwrap_or(false),
        image: input
            .image
            .filter(|image| !image.trim().is_empty())
            .unwrap_or_else(|| "/assets/images/product_minimal_headphones_1790508999251.jpg".to_string()),
        gallery: json!(input.gallery.clone().unwrap_or_default()),
        specs: json!({}),
        tags: json!(input.tags.clone().unwrap_or_default()),
        weight: Some(input.weight.unwrap_or(500).max(50)),
        tapin_category_id: input
            .tapin_category_id
            .as_deref()
            .map(str::trim)
            .filter(|value| !value.is_empty())
            .map(str::to_string),
        tapin_product_id: None,
    })
    .await?;

    Ok(Created(json!({
        "success": true,
        "message": "محصول جدید ساخته شد.",
        "data": product_json(&product, category.as_ref()),
    })))
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateProduct {
    #[validate(max_length(160))]
    pub name: Option<String>,
    #[validate(max_length(160))]
    pub slug: Option<String>,
    pub category_id: Option<i64>,
    pub price: Option<i64>,
    pub old_price: Option<i64>,
    pub stock: Option<i32>,
    pub is_featured: Option<bool>,
    #[validate(max_length(500))]
    pub image: Option<String>,
    pub gallery: Option<Vec<String>>,
    #[validate(max_length(2000))]
    pub description: Option<String>,
    pub tags: Option<Vec<i64>>,
    pub weight: Option<i64>,
    #[validate(max_length(80))]
    pub tapin_category_id: Option<String>,
}

pub async fn update(mut product: Product, Valid(input): Valid<UpdateProduct>) -> laravel::Result<Json<Value>> {
    let name = input
        .name
        .map(|name| name.trim().to_string())
        .unwrap_or_else(|| product.name.clone());
    let slug = input
        .slug
        .map(|slug| slug.trim().to_lowercase())
        .unwrap_or_else(|| product.slug.clone());
    let category_id = input.category_id.unwrap_or(product.category_id);
    let price = input.price.map(|price| price.max(0)).unwrap_or(product.price);
    let stock = input.stock.map(|stock| stock.max(0)).unwrap_or(product.stock);
    let is_featured = input.is_featured.unwrap_or(product.is_featured);
    let old_price = input.old_price.or(product.old_price);
    let image = input
        .image
        .filter(|image| !image.trim().is_empty())
        .unwrap_or_else(|| product.image.clone());
    let gallery = input
        .gallery
        .map(|items| json!(items))
        .unwrap_or_else(|| product.gallery.clone());
    let description = input.description.unwrap_or_else(|| product.description.clone());
    let tags = input
        .tags
        .map(|ids| json!(ids))
        .unwrap_or_else(|| product.tags.clone());
    let weight = input
        .weight
        .map(|weight| weight.max(50))
        .or(product.weight)
        .unwrap_or(500);
    let tapin_category_id = match input.tapin_category_id {
        Some(value) => {
            let trimmed = value.trim().to_string();
            if trimmed.is_empty() {
                None
            } else {
                Some(trimmed)
            }
        }
        None => product.tapin_category_id.clone(),
    };

    let category = Category::find(category_id).await?;

    if category.is_none() {
        return Err(laravel::abort!(422, "دسته‌بندی انتخاب‌شده یافت نشد."));
    }

    if slug != product.slug {
        let taken = Product::query()
            .filter(Product::slug.eq(&slug))
            .get()
            .await?
            .into_iter()
            .any(|other| other.id != product.id);

        if taken {
            return Err(laravel::abort!(422, "این نامک قبلاً برای محصول دیگری ثبت شده است."));
        }
    }

    laravel::model::update!(product {
        name: name.clone(),
        slug: slug.clone(),
        category_id,
        price,
        old_price,
        stock,
        is_featured,
        image: image.clone(),
        gallery: gallery.clone(),
        description: description.clone(),
        tags: tags.clone(),
        weight: Some(weight),
        tapin_category_id: tapin_category_id.clone(),
    })
    .await?;

    Ok(Json(json!({
        "success": true,
        "message": "محصول ذخیره شد.",
        "data": product_json(&product, category.as_ref()),
    })))
}

pub async fn destroy(product: Product) -> laravel::Result<NoContent> {
    product.delete().await?;

    Ok(NoContent)
}

pub fn product_json(product: &Product, category: Option<&Category>) -> Value {
    json!({
        "id": product.id,
        "name": product.name,
        "slug": product.slug,
        "brand": product.brand,
        "sku": product.sku,
        "category": category.map(|category| category.slug.clone()).unwrap_or_default(),
        "categoryName": category.map(|category| category.name.clone()).unwrap_or_default(),
        "categoryId": product.category_id,
        "price": product.price,
        "oldPrice": product.old_price,
        "rating": product.rating,
        "reviewsCount": product.reviews_count,
        "stock": product.stock,
        "inStock": product.stock > 0,
        "totalSales": product.total_sales,
        "createdAt": product.published_at,
        "isFeatured": product.is_featured,
        "image": product.image,
        "images": gallery(product),
        "description": product.description,
        "specs": product.specs,
        "tags": product.tags,
        "weight": product.weight.unwrap_or(500),
        "tapinCategoryId": product.tapin_category_id,
        "tapinProductId": product.tapin_product_id,
    })
}

/// Lightweight product payload for listings, carts and pickers.
pub fn product_card_json(product: &Product, category: Option<&Category>) -> Value {
    json!({
        "id": product.id,
        "name": product.name,
        "slug": product.slug,
        "brand": product.brand,
        "sku": product.sku,
        "category": category.map(|category| category.slug.clone()).unwrap_or_default(),
        "categoryName": category.map(|category| category.name.clone()).unwrap_or_default(),
        "categoryId": product.category_id,
        "price": product.price,
        "oldPrice": product.old_price,
        "rating": product.rating,
        "reviewsCount": product.reviews_count,
        "stock": product.stock,
        "inStock": product.stock > 0,
        "totalSales": product.total_sales,
        "createdAt": product.published_at,
        "isFeatured": product.is_featured,
        "image": product.image,
        "weight": product.weight.unwrap_or(500),
    })
}

fn gallery(product: &Product) -> Vec<String> {
    match product.gallery.as_array() {
        Some(items) if !items.is_empty() => items
            .iter()
            .filter_map(|item| item.as_str().map(str::to_string))
            .collect(),
        _ => vec![product.image.clone()],
    }
}

async fn categories_by_id() -> laravel::Result<HashMap<i64, Category>> {
    let categories = Category::query().get().await?;

    Ok(categories.into_iter().map(|category| (category.id, category)).collect())
}

pub fn empty() -> Value {
    json!({ "success": true, "total": 0, "data": [] })
}
