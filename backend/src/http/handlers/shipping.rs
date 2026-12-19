use laravel::http::Json;
use laravel::prelude::*;
use serde::Deserialize;
use serde_json::json;

use crate::services::tapin;

pub async fn provinces() -> laravel::Result<Json<serde_json::Value>> {
    let client = reqwest::Client::builder()
        .danger_accept_invalid_certs(true)
        .build()
        .map_err(|e| laravel::abort_with(502, format!("Tapin: {}", e)))?;
    let url = "https://public.api.tapin.ir/api/v1/public/state/tree/";
    let resp = client
        .get(url)
        .send()
        .await
        .map_err(|e| laravel::abort_with(502, format!("Tapin: {}", e)))?;
    let value: serde_json::Value = resp
        .json()
        .await
        .map_err(|e| laravel::abort_with(502, format!("Tapin: {}", e)))?;
    Ok(Json(value))
}

#[laravel::input]
#[validate(anyone)]
pub struct QuoteRequest {
    pub from_province: Option<i64>,
    pub from_city: Option<i64>,
    pub to_province: i64,
    pub to_city: i64,
    pub weight: Option<i64>,
    pub price: Option<i64>,
    pub pay_type: Option<i64>,
    pub order_type: Option<i64>,
    pub customer_name: Option<String>,
    pub mobile: Option<String>,
    pub address: Option<String>,
    pub postal_code: Option<String>,
    pub products: Option<Vec<serde_json::Value>>,
}

fn split_name(name: &str) -> (String, String) {
    let parts: Vec<&str> = name.split_whitespace().collect();
    match parts.as_slice() {
        [] => ("مشتری".to_string(), "فروشگاه".to_string()),
        [single] => ((*single).to_string(), (*single).to_string()),
        [first, rest @ ..] => ((*first).to_string(), rest.join(" ")),
    }
}

pub async fn quote(Valid(input): Valid<QuoteRequest>) -> laravel::Result<Json<serde_json::Value>> {
    let cfg = tapin::TapinConfig::load().await?;
    let weight = input
        .weight
        .unwrap_or_else(|| cfg.as_ref().map(|c| c.default_weight).unwrap_or(500));
    let price = input.price.unwrap_or(0);

    if let Some(cfg) = cfg {
        let name = input.customer_name.unwrap_or_else(|| "مشتری".to_string());
        let (first, last) = split_name(&name);
        let products = input.products.unwrap_or_else(|| {
            vec![json!({
                "count": 1,
                "discount": 0,
                "price": price.max(0) * 10,
                "title": "سفارش",
                "weight": weight.max(50),
            })]
        });
        let cost = tapin::check_price_v2(
            &cfg,
            &first,
            &last,
            input.mobile.as_deref().unwrap_or("09120000000"),
            input.address.as_deref().unwrap_or("آدرس مشتری"),
            input.to_province,
            input.to_city,
            input.postal_code.as_deref().unwrap_or("1111111111"),
            weight.max(50),
            products,
        )
        .await?;
        return Ok(Json(json!({
            "success": true,
            "shipping": cost,
            "source": "tapin",
        })));
    }

    let from_province = input.from_province.unwrap_or(1);
    let from_city = input.from_city.unwrap_or(1);
    let pay_type = input.pay_type.unwrap_or(1);
    let order_type = input.order_type.unwrap_or(1);

    match tapin::quote_shipping(
        from_province,
        from_city,
        input.to_province,
        input.to_city,
        weight,
        price,
        pay_type,
        order_type,
    )
    .await
    {
        Ok(cost) => Ok(Json(json!({ "success": true, "shipping": cost }))),
        Err(e) => Err(e),
    }
}
