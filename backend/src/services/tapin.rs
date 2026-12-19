use serde_json::{Value, json};

use crate::http::handlers::settings::value_or_env;

#[derive(Debug, Clone)]
pub struct TapinConfig {
    pub token: String,
    pub shop_id: String,
    pub from_province: i64,
    pub from_city: i64,
    pub box_id: i64,
    pub kiosk_id: Option<i64>,
    pub employee_code: i64,
    pub default_weight: i64,
}

impl TapinConfig {
    /// Loads Tapin credentials from admin settings, falling back to environment variables.
    pub async fn load() -> laravel::Result<Option<Self>> {
        let settings = crate::http::handlers::settings::load_settings().await?;
        let token = value_or_env(&settings, "tapin_token", "TAPIN_TOKEN");
        let shop_id = value_or_env(&settings, "tapin_shop_id", "TAPIN_SHOP_ID");
        let (Some(token), Some(shop_id)) = (token, shop_id) else {
            return Ok(None);
        };
        let parse = |key: &str, env_key: &str, fallback: i64| {
            value_or_env(&settings, key, env_key)
                .and_then(|value| value.parse::<i64>().ok())
                .unwrap_or(fallback)
        };
        let from_province = parse("tapin_from_province", "TAPIN_FROM_PROVINCE", 1);
        let from_city = parse("tapin_from_city", "TAPIN_FROM_CITY", 1);
        let box_id = parse("tapin_box_id", "TAPIN_BOX_ID", 10);
        let kiosk_id = value_or_env(&settings, "tapin_kiosk_id", "TAPIN_KIOSK_ID")
            .and_then(|value| value.parse::<i64>().ok());
        let employee_code = parse("tapin_employee_code", "TAPIN_EMPLOYEE_CODE", -1);
        let default_weight = std::env::var("TAPIN_DEFAULT_WEIGHT")
            .ok()
            .and_then(|value| value.trim().parse::<i64>().ok())
            .unwrap_or(500);
        Ok(Some(Self {
            token,
            shop_id,
            from_province,
            from_city,
            box_id,
            kiosk_id,
            employee_code,
            default_weight,
        }))
    }
}

fn client() -> reqwest::Client {
    reqwest::Client::builder()
        .danger_accept_invalid_certs(true)
        .build()
        .unwrap_or_default()
}

fn tapin_status(value: &Value) -> laravel::Result<Value> {
    let status = value
        .get("returns")
        .and_then(|r| r.get("status"))
        .and_then(|s| s.as_i64())
        .unwrap_or(0);
    if status != 200 {
        let message = value
            .get("returns")
            .and_then(|r| r.get("message"))
            .and_then(|m| m.as_str())
            .unwrap_or("خطای Tapin");
        return Err(laravel::abort_with(502, format!("Tapin: {}", message)));
    }
    Ok(value.get("entries").cloned().unwrap_or(Value::Null))
}

async fn post_tapin(cfg: &TapinConfig, url: &str, body: &Value) -> laravel::Result<Value> {
    let resp = client()
        .post(url)
        .header("Authorization", cfg.token.clone())
        .header("Content-Type", "application/json")
        .json(body)
        .send()
        .await
        .map_err(|e| laravel::abort_with(502, format!("خطا در اتصال به Tapin: {}", e)))?;
    let value: Value = resp
        .json()
        .await
        .map_err(|e| laravel::abort_with(502, format!("پاسخ نامعتبر Tapin: {}", e)))?;
    tapin_status(&value)
}

/// Estimate shipping cost via Tapin external check-price (no token needed).
pub async fn quote_shipping(
    from_province: i64,
    from_city: i64,
    to_province: i64,
    to_city: i64,
    weight: i64,
    price: i64,
    pay_type: i64,
    order_type: i64,
) -> laravel::Result<i64> {
    let body = json!({
        "rate_type": "tapin",
        "price": price,
        "weight": weight,
        "order_type": order_type.to_string(),
        "pay_type": pay_type.to_string(),
        "to_province": to_province.to_string(),
        "from_province": from_province.to_string(),
        "to_city": to_city.to_string(),
        "from_city": from_city.to_string(),
        "box_id": 10,
    });
    let resp = client()
        .post("https://public.api.tapin.ir/api/v1/public/check-price/")
        .json(&body)
        .send()
        .await
        .map_err(|e| laravel::abort_with(502, format!("خطا در اتصال به Tapin: {}", e)))?;
    let value: Value = resp
        .json()
        .await
        .map_err(|e| laravel::abort_with(502, format!("پاسخ نامعتبر Tapin: {}", e)))?;
    let entries = tapin_status(&value)?;
    Ok(entries.get("total").and_then(|t| t.as_i64()).unwrap_or(0))
}

/// Price check with the shop token (v2 check-price).
#[allow(clippy::too_many_arguments)]
pub async fn check_price_v2(
    cfg: &TapinConfig,
    first_name: &str,
    last_name: &str,
    mobile: &str,
    address: &str,
    province_code: i64,
    city_code: i64,
    postal_code: &str,
    package_weight: i64,
    products: Vec<Value>,
) -> laravel::Result<i64> {
    let mut body = json!({
        "shop_id": cfg.shop_id,
        "address": address,
        "city_code": city_code,
        "province_code": province_code,
        "description": null,
        "email": null,
        "employee_code": cfg.employee_code,
        "first_name": first_name,
        "last_name": last_name,
        "mobile": mobile,
        "phone": null,
        "postal_code": postal_code,
        "pay_type": 1,
        "order_type": 1,
        "box_id": cfg.box_id,
        "package_weight": package_weight,
        "has_insurance": true,
        "packet_type": 2,
        "products": products,
    });
    if let Some(kiosk_id) = cfg.kiosk_id {
        body["kiosk_id"] = json!(kiosk_id);
    }
    let entries = post_tapin(
        cfg,
        "https://api.tapin.ir/api/v2/public/order/post/check-price/",
        &body,
    )
    .await?;
    let total = entries
        .get("total_price")
        .or_else(|| entries.get("total"))
        .and_then(|value| value.as_i64())
        .unwrap_or(0);
    if total <= 0 {
        return Err(laravel::abort_with(502, "قیمت ارسال از تاپین دریافت نشد."));
    }
    Ok(total)
}

/// Product categories defined in the Tapin shop panel.
pub async fn product_categories(cfg: &TapinConfig) -> laravel::Result<Vec<Value>> {
    let entries = post_tapin(
        cfg,
        "https://api.tapin.ir/api/v2/public/product/category/list/",
        &json!({ "count": 200, "page": 1 }),
    )
    .await?;
    Ok(entries
        .get("list")
        .and_then(|list| list.as_array())
        .cloned()
        .unwrap_or_default())
}

/// Creates or updates a Tapin product and returns its Tapin product id.
pub async fn sync_product(
    cfg: &TapinConfig,
    product_id: Option<i64>,
    title: &str,
    price_toman: i64,
    weight: i64,
    description: Option<&str>,
    category_id: &str,
) -> laravel::Result<i64> {
    let mut body = json!({
        "shop_id": cfg.shop_id,
        "title": title,
        "price": price_toman.max(0) * 10,
        "weight": weight.max(50),
        "description": description,
        "category_id": category_id,
    });
    let url = if let Some(id) = product_id {
        body["product_id"] = json!(id);
        "https://api.tapin.ir/api/v2/public/product/update/"
    } else {
        "https://api.tapin.ir/api/v2/public/product/create/"
    };
    let entries = post_tapin(cfg, url, &body).await?;
    entries
        .get("product_id")
        .and_then(|value| value.as_i64())
        .ok_or_else(|| laravel::abort_with(502, "شناسه محصول تاپین دریافت نشد."))
}

/// Register an order with Tapin (requires token + shop_id).
pub async fn register_order(
    cfg: &TapinConfig,
    first_name: &str,
    last_name: &str,
    mobile: &str,
    phone: Option<&str>,
    address: &str,
    province_code: i64,
    city_code: i64,
    postal_code: &str,
    email: Option<&str>,
    pay_type: i64,
    order_type: i64,
    package_weight: i64,
    manual_id: &str,
    products: Vec<Value>,
) -> laravel::Result<String> {
    let mut body = json!({
        "register_type": 0,
        "shop_id": cfg.shop_id,
        "address": address,
        "city_code": city_code,
        "province_code": province_code,
        "description": null,
        "email": email,
        "employee_code": cfg.employee_code,
        "first_name": first_name,
        "last_name": last_name,
        "mobile": mobile,
        "phone": phone,
        "postal_code": postal_code,
        "pay_type": pay_type,
        "order_type": order_type,
        "box_id": cfg.box_id,
        "package_weight": package_weight,
        "manual_id": manual_id,
        "has_insurance": true,
        "content_type": 1,
        "products": products,
    });
    if let Some(kiosk_id) = cfg.kiosk_id {
        body["kiosk_id"] = json!(kiosk_id);
    }
    let entries = post_tapin(
        cfg,
        "https://api.tapin.ir/api/v2/public/order/post/register/",
        &body,
    )
    .await?;
    entries
        .get("barcode")
        .and_then(|barcode| barcode.as_str())
        .map(str::to_string)
        .ok_or_else(|| laravel::abort_with(502, "بارکد Tapin دریافت نشد."))
}
