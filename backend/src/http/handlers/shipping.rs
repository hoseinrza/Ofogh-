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
    let resp = client.get(url).send().await.map_err(|e| laravel::abort_with(502, format!("Tapin: {}", e)))?;
    let value: serde_json::Value = resp.json().await.map_err(|e| laravel::abort_with(502, format!("Tapin: {}", e)))?;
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
}

pub async fn quote(Valid(input): Valid<QuoteRequest>) -> laravel::Result<Json<serde_json::Value>> {
    let cfg = tapin::TapinConfig::from_env();
    let from_province = input.from_province.or_else(|| cfg.as_ref().map(|c| c.from_province)).unwrap_or(1);
    let from_city = input.from_city.or_else(|| cfg.as_ref().map(|c| c.from_city)).unwrap_or(1);
    let weight = input.weight.unwrap_or_else(|| cfg.as_ref().map(|c| c.default_weight).unwrap_or(500));
    let price = input.price.unwrap_or(0);
    let pay_type = input.pay_type.unwrap_or(1);
    let order_type = input.order_type.unwrap_or(1);

    match tapin::quote_shipping(from_province, from_city, input.to_province, input.to_city, weight, price, pay_type, order_type).await {
        Ok(cost) => Ok(Json(json!({ "success": true, "shipping": cost }))),
        Err(e) => Err(e),
    }
}