use std::collections::BTreeMap;

use laravel::auth::Authenticated;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::Sometimes;
use serde_json::{Value, json};

use crate::models::{Setting, User};

pub const DEFAULT_STORE_NAME: &str = "پی‌اس پاشا";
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
    let shipping_cost = number(&settings, "shipping_cost", DEFAULT_SHIPPING_COST);

    Ok(Json(json!({
        "success": true,
        "data": {
            "storeName": store_name,
            "shippingCost": shipping_cost,
            "ordersEmail": settings.get("orders_email").cloned().unwrap_or_default(),
        },
    })))
}

pub async fn number_setting(key: &str, fallback: i64) -> laravel::Result<i64> {
    let settings = load_settings().await?;

    Ok(number(&settings, key, fallback))
}

/// Reads a value saved in the admin panel and falls back to the environment variable.
pub fn value_or_env(settings: &BTreeMap<String, String>, key: &str, env_key: &str) -> Option<String> {
    settings
        .get(key)
        .map(|value| value.trim().to_string())
        .filter(|value| !value.is_empty())
        .or_else(|| {
            std::env::var(env_key)
                .ok()
                .map(|value| value.trim().to_string())
                .filter(|value| !value.is_empty())
        })
}

fn integrations_data(settings: &BTreeMap<String, String>) -> Value {
    json!({
        "zarinpalMerchantId": value_or_env(settings, "zarinpal_merchant_id", "ZARINPAL_MERCHANT_ID").unwrap_or_default(),
        "kavenegarApiKey": value_or_env(settings, "kavenegar_api_key", "KAVENEGAR_API_KEY").unwrap_or_default(),
        "kavenegarSender": value_or_env(settings, "kavenegar_sender", "KAVENEGAR_SENDER").unwrap_or_default(),
        "kavenegarTemplate": value_or_env(settings, "kavenegar_template", "KAVENEGAR_TEMPLATE").unwrap_or_default(),
        "tapinToken": value_or_env(settings, "tapin_token", "TAPIN_TOKEN").unwrap_or_default(),
        "tapinShopId": value_or_env(settings, "tapin_shop_id", "TAPIN_SHOP_ID").unwrap_or_default(),
        "tapinFromProvince": value_or_env(settings, "tapin_from_province", "TAPIN_FROM_PROVINCE").unwrap_or_else(|| "1".to_string()),
        "tapinFromCity": value_or_env(settings, "tapin_from_city", "TAPIN_FROM_CITY").unwrap_or_else(|| "1".to_string()),
        "tapinBoxId": value_or_env(settings, "tapin_box_id", "TAPIN_BOX_ID").unwrap_or_else(|| "10".to_string()),
        "tapinKioskId": value_or_env(settings, "tapin_kiosk_id", "TAPIN_KIOSK_ID").unwrap_or_default(),
        "tapinEmployeeCode": value_or_env(settings, "tapin_employee_code", "TAPIN_EMPLOYEE_CODE").unwrap_or_else(|| "-1".to_string()),
    })
}

/// Admin-only integration settings page: payment gateway and SMS panel.
pub async fn integrations_index(_admin: Authenticated<User>) -> laravel::Result<Json<Value>> {
    let settings = load_settings().await?;
    Ok(Json(json!({
        "success": true,
        "data": integrations_data(&settings),
    })))
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateIntegrations {
    #[validate(max_length(200))]
    pub zarinpal_merchant_id: Sometimes<Option<String>>,
    #[validate(max_length(200))]
    pub kavenegar_api_key: Sometimes<Option<String>>,
    #[validate(max_length(60))]
    pub kavenegar_sender: Sometimes<Option<String>>,
    #[validate(max_length(120))]
    pub kavenegar_template: Sometimes<Option<String>>,
    #[validate(max_length(500))]
    pub tapin_token: Sometimes<Option<String>>,
    #[validate(max_length(120))]
    pub tapin_shop_id: Sometimes<Option<String>>,
    #[validate(max_length(20))]
    pub tapin_from_province: Sometimes<Option<String>>,
    #[validate(max_length(20))]
    pub tapin_from_city: Sometimes<Option<String>>,
    #[validate(max_length(20))]
    pub tapin_box_id: Sometimes<Option<String>>,
    #[validate(max_length(20))]
    pub tapin_kiosk_id: Sometimes<Option<String>>,
    #[validate(max_length(20))]
    pub tapin_employee_code: Sometimes<Option<String>>,
}

async fn save_setting(key: &str, value: String) -> laravel::Result<()> {
    let existing = Setting::query()
        .filter(Setting::key.eq(key))
        .get()
        .await?
        .into_iter()
        .next();

    match existing {
        Some(mut setting) => {
            update!(setting { value }).await?;
        }
        None => {
            create!(Setting {
                key: key.to_string(),
                value,
            })
            .await?;
        }
    }

    Ok(())
}

pub async fn update_integrations(
    _admin: Authenticated<User>,
    Valid(input): Valid<UpdateIntegrations>,
) -> laravel::Result<Json<Value>> {
    if let Sometimes::Present(value) = input.zarinpal_merchant_id {
        save_setting("zarinpal_merchant_id", value.unwrap_or_default().trim().to_string()).await?;
    }
    if let Sometimes::Present(value) = input.kavenegar_api_key {
        save_setting("kavenegar_api_key", value.unwrap_or_default().trim().to_string()).await?;
    }
    if let Sometimes::Present(value) = input.kavenegar_sender {
        save_setting("kavenegar_sender", value.unwrap_or_default().trim().to_string()).await?;
    }
    if let Sometimes::Present(value) = input.kavenegar_template {
        save_setting("kavenegar_template", value.unwrap_or_default().trim().to_string()).await?;
    }
    if let Sometimes::Present(value) = input.tapin_token {
        save_setting("tapin_token", value.unwrap_or_default().trim().to_string()).await?;
    }
    if let Sometimes::Present(value) = input.tapin_shop_id {
        save_setting("tapin_shop_id", value.unwrap_or_default().trim().to_string()).await?;
    }
    if let Sometimes::Present(value) = input.tapin_from_province {
        save_setting("tapin_from_province", value.unwrap_or_default().trim().to_string()).await?;
    }
    if let Sometimes::Present(value) = input.tapin_from_city {
        save_setting("tapin_from_city", value.unwrap_or_default().trim().to_string()).await?;
    }
    if let Sometimes::Present(value) = input.tapin_box_id {
        save_setting("tapin_box_id", value.unwrap_or_default().trim().to_string()).await?;
    }
    if let Sometimes::Present(value) = input.tapin_kiosk_id {
        save_setting("tapin_kiosk_id", value.unwrap_or_default().trim().to_string()).await?;
    }
    if let Sometimes::Present(value) = input.tapin_employee_code {
        save_setting("tapin_employee_code", value.unwrap_or_default().trim().to_string()).await?;
    }

    let settings = load_settings().await?;

    Ok(Json(json!({
        "success": true,
        "message": "تنظیمات درگاه و پیامک ذخیره شد.",
        "data": integrations_data(&settings),
    })))
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateSettings {
    #[validate(max_length(120))]
    pub store_name: Option<String>,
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
