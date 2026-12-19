use laravel::auth::Authenticated;
use laravel::model::update;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::models::{Product, User};
use crate::services::tapin;

/// Lists product categories from the Tapin panel for the admin product form.
pub async fn categories(_admin: Authenticated<User>) -> laravel::Result<Json<Value>> {
    let cfg = match tapin::TapinConfig::load().await? {
        Some(cfg) => cfg,
        None => return Err(laravel::abort!(422, "ابتدا توکن و شناسه فروشگاه تاپین را در تنظیمات وارد کنید.")),
    };
    let list = tapin::product_categories(&cfg).await?;
    let data: Vec<Value> = list
        .iter()
        .map(|item| {
            json!({
                "categoryId": item.get("category_id").cloned().unwrap_or(Value::Null),
                "title": item.get("title").cloned().unwrap_or(Value::Null),
                "parentCategoryId": item.get("parent_category_id").cloned().unwrap_or(Value::Null),
            })
        })
        .collect();
    Ok(Json(json!({ "success": true, "data": data })))
}

/// Creates or updates the product in Tapin and saves the Tapin product id.
pub async fn sync_product(
    _admin: Authenticated<User>,
    mut product: Product,
) -> laravel::Result<Json<Value>> {
    let cfg = match tapin::TapinConfig::load().await? {
        Some(cfg) => cfg,
        None => return Err(laravel::abort!(422, "ابتدا توکن و شناسه فروشگاه تاپین را در تنظیمات وارد کنید.")),
    };
    let category_id = match product
        .tapin_category_id
        .clone()
        .map(|value| value.trim().to_string())
        .filter(|value| !value.is_empty())
    {
        Some(value) => value,
        None => return Err(laravel::abort!(422, "شناسه گروه محصول در تاپین را وارد و محصول را ذخیره کنید.")),
    };
    let description = if product.description.trim().is_empty() {
        None
    } else {
        Some(product.description.clone())
    };
    let tapin_product_id = tapin::sync_product(
        &cfg,
        product.tapin_product_id,
        &product.name,
        product.price,
        product.weight.unwrap_or(500),
        description.as_deref(),
        &category_id,
    )
    .await?;
    product.tapin_product_id = Some(tapin_product_id);
    update!(product {
        tapin_product_id: Some(tapin_product_id),
    })
    .await?;
    Ok(Json(json!({
        "success": true,
        "message": "محصول با تاپین همگام شد.",
        "data": { "productId": tapin_product_id },
    })))
}
