use std::collections::BTreeMap;

use laravel::auth::Authenticated;
use laravel::model::{create, update};
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::models::{Setting, User};

pub const DEFAULT_STORE_NAME: &str = "فروشگاه مدرن افق";
pub const DEFAULT_FREE_SHIPPING: i64 = 50_000_000;
pub const DEFAULT_SHIPPING_COST: i64 = 45_000;

pub async fn load_settings() -> laravel::Result<BTreeMap<String, String>> {
    let rows = Setting::query().get().await?;

    Ok(rows
        .into_iter()
        .map(|row| (row.key, row.value))
        .collect::<BTreeMap<_, _>>())
}

/// Public store settings. Customers need the shipping rules for the cart.
pub async fn index() -> laravel::Result<Json<Value>> {
    let settings = load_settings().await?;

    let store_name = settings
        .get("store_name")
        .cloned()
        .unwrap_or_else(|| DEFAULT_STORE_NAME.to_string());
    let free_shipping = number(&settings, "free_shipping_from", DEFAULT_FREE_SHIPPING);
    let shipping_cost = number(&settings, "shipping_cost", DEFAULT_SHIPPING_COST);

    Ok(Json(json!({
        "success": true,
        "data": {
            "storeName": store_name,
            "freeShippingFrom": free_shipping,
            "shippingCost": shipping_cost,
            "ordersEmail": settings.get("orders_email").cloned().unwrap_or_default(),
        },
    })))
}

pub async fn number_setting(key: &str, fallback: i64) -> laravel::Result<i64> {
    let settings = load_settings().await?;

    Ok(number(&settings, key, fallback))
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateSettings {
    #[validate(max_length(120))]
    pub store_name: Option<String>,
    pub free_shipping_from: Option<i64>,
    pub shipping_cost: Option<i64>,
    #[validate(max_length(150))]
    pub orders_email: Option<String>,
}

pub async fn update_settings(
    _admin: Authenticated<User>,
    Valid(input): Valid<UpdateSettings>,
) -> laravel::Result<Json<Value>> {
    let mut pairs: Vec<(&str, String)> = Vec::new();

    if let Some(value) = input.store_name {
        pairs.push(("store_name", value.trim().to_string()));
    }
    if let Some(value) = input.free_shipping_from {
        pairs.push(("free_shipping_from", value.max(0).to_string()));
    }
    if let Some(value) = input.shipping_cost {
        pairs.push(("shipping_cost", value.max(0).to_string()));
    }
    if let Some(value) = input.orders_email {
        pairs.push(("orders_email", value.trim().to_string()));
    }

    for (key, value) in pairs {
        let existing = Setting::query()
            .filter(Setting::key.eq(key))
            .get()
            .await?
            .into_iter()
            .next();

        match existing {
            Some(mut setting) => {
                update!(setting { value: value.clone() }).await?;
            }
            None => {
                create!(Setting {
                    key: key.to_string(),
                    value,
                })
                .await?;
            }
        }
    }

    let settings = load_settings().await?;

    Ok(Json(json!({
        "success": true,
        "message": "تنظیمات فروشگاه ذخیره شد.",
        "data": {
            "storeName": settings.get("store_name").cloned().unwrap_or_else(|| DEFAULT_STORE_NAME.to_string()),
            "freeShippingFrom": number(&settings, "free_shipping_from", DEFAULT_FREE_SHIPPING),
            "shippingCost": number(&settings, "shipping_cost", DEFAULT_SHIPPING_COST),
            "ordersEmail": settings.get("orders_email").cloned().unwrap_or_default(),
        },
    })))
}

fn number(settings: &BTreeMap<String, String>, key: &str, fallback: i64) -> i64 {
    settings
        .get(key)
        .and_then(|value| value.parse::<i64>().ok())
        .unwrap_or(fallback)
}
