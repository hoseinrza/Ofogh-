use serde::Deserialize;
use serde_json::{Value, json};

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
    pub fn from_env() -> Option<Self> {
        let token = std::env::var("TAPIN_TOKEN").ok().filter(|v| !v.trim().is_empty())?;
        let shop_id = std::env::var("TAPIN_SHOP_ID").ok().filter(|v| !v.trim().is_empty())?;
        let from_province = std::env::var("TAPIN_FROM_PROVINCE")
            .ok()
            .and_then(|v| v.trim().parse::<i64>().ok())
            .unwrap_or(1);
        let from_city = std::env::var("TAPIN_FROM_CITY")
            .ok()
            .and_then(|v| v.trim().parse::<i64>().ok())
            .unwrap_or(1);
        let box_id = std::env::var("TAPIN_BOX_ID")
            .ok()
            .and_then(|v| v.trim().parse::<i64>().ok())
            .unwrap_or(10);
        let kiosk_id = std::env::var("TAPIN_KIOSK_ID")
            .ok()
            .and_then(|v| v.trim().parse::<i64>().ok());
        let employee_code = std::env::var("TAPIN_EMPLOYEE_CODE")
            .ok()
            .and_then(|v| v.trim().parse::<i64>().ok())
            .unwrap_or(-1);
        let default_weight = std::env::var("TAPIN_DEFAULT_WEIGHT")
            .ok()
            .and_then(|v| v.trim().parse::<i64>().ok())
            .unwrap_or(500);
        Some(Self {
            token,
            shop_id,
            from_province,
            from_city,
            box_id,
            kiosk_id,
            employee_code,
            default_weight,
        })
    }
}

#[derive(Debug, Deserialize)]
pub struct QuoteResult {
    pub send_price: i64,
    pub total: i64,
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
    let client = reqwest::Client::builder().danger_accept_invalid_certs(true).build().unwrap_or_default();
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

    let resp = client
        .post("https://public.api.tapin.ir/api/v1/public/check-price/")
        .json(&body)
        .send()
        .await;
    let resp = match resp {
        Ok(r) => r,
        Err(e) => return Err(laravel::abort_with(502, format!("خطا در اتصال به Tapin: {}", e))),
    };

    let value: Value = match resp.json().await {
        Ok(v) => v,
        Err(e) => return Err(laravel::abort_with(502, format!("پاسخ نامعتبر Tapin: {}", e))),
    };

    let status = value
        .get("returns")
        .and_then(|r| r.get("status"))
        .and_then(|s| s.as_i64())
        .unwrap_or(0);
    if status != 200 {
        let msg = value
            .get("returns")
            .and_then(|r| r.get("message"))
            .and_then(|m| m.as_str())
            .unwrap_or("خطای Tapin");
        return Err(laravel::abort_with(502, format!("Tapin: {}", msg)));
    }

    let total = value
        .get("entries")
        .and_then(|e| e.get("total"))
        .and_then(|t| t.as_i64())
        .unwrap_or(0);
    Ok(total)
}

#[derive(Debug, Deserialize)]
pub struct RegisterResult {
    pub barcode: Option<String>,
    pub order_id: Option<i64>,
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
    let client = reqwest::Client::builder().danger_accept_invalid_certs(true).build().unwrap_or_default();
    let url = "https://api.tapin.ir/api/v2/public/order/post/register/";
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
        "has_insurance": false,
        "content_type": 1,
        "products": products,
    });
    if let Some(k) = cfg.kiosk_id {
        body["kiosk_id"] = json!(k);
    }

    let resp = client
        .post(url)
        .header("Authorization", cfg.token.clone())
        .header("Content-Type", "application/json")
        .json(&body)
        .send()
        .await;
    let resp = match resp {
        Ok(r) => r,
        Err(e) => return Err(laravel::abort_with(502, format!("خطا در اتصال به Tapin: {}", e))),
    };

    let value: Value = match resp.json().await {
        Ok(v) => v,
        Err(e) => return Err(laravel::abort_with(502, format!("پاسخ نامعتبر Tapin: {}", e))),
    };

    let status = value
        .get("returns")
        .and_then(|r| r.get("status"))
        .and_then(|s| s.as_i64())
        .unwrap_or(0);
    if status != 200 {
        let msg = value
            .get("returns")
            .and_then(|r| r.get("message"))
            .and_then(|m| m.as_str())
            .unwrap_or("خطای Tapin");
        return Err(laravel::abort_with(502, format!("Tapin: {}", msg)));
    }

    let barcode = value
        .get("entries")
        .and_then(|e| e.get("barcode"))
        .and_then(|b| b.as_str())
        .map(|s| s.to_string())
        .ok_or_else(|| laravel::abort_with(502, "بارکد Tapin دریافت نشد."));
    let barcode = match barcode {
        Ok(b) => b,
        Err(e) => return Err(e),
    };
    Ok(barcode)
}