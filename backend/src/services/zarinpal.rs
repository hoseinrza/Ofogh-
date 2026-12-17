use serde::Deserialize;
use serde_json::{Value, json};

pub struct ZarinpalConfig {
    pub merchant_id: String,
    pub sandbox: bool,
}

impl ZarinpalConfig {
    pub fn from_env() -> Option<Self> {
        let merchant_id = std::env::var("ZARINPAL_MERCHANT_ID").ok()?;
        if merchant_id.trim().is_empty() {
            return None;
        }
        let sandbox = std::env::var("ZARINPAL_SANDBOX")
            .map(|v| v.eq_ignore_ascii_case("true") || v == "1")
            .unwrap_or(false);
        Some(Self { merchant_id, sandbox })
    }

    /// Reads the gateway settings saved in the admin panel, falling back to `.env`.
    pub async fn load() -> Option<Self> {
        let settings = crate::http::handlers::settings::load_settings().await.ok()?;
        let merchant_id = crate::http::handlers::settings::value_or_env(
            &settings,
            "zarinpal_merchant_id",
            "ZARINPAL_MERCHANT_ID",
        )?;
        let sandbox = match settings
            .get("zarinpal_sandbox")
            .map(|v| v.trim().to_string())
            .filter(|v| !v.is_empty())
        {
            Some(value) => value == "1" || value.eq_ignore_ascii_case("true"),
            None => std::env::var("ZARINPAL_SANDBOX")
                .map(|v| v.eq_ignore_ascii_case("true") || v == "1")
                .unwrap_or(false),
        };
        Some(Self { merchant_id, sandbox })
    }

    fn base(&self) -> &'static str {
        if self.sandbox {
            "https://sandbox.zarinpal.com"
        } else {
            "https://api.zarinpal.com"
        }
    }

    fn gateway(&self) -> &'static str {
        if self.sandbox {
            "https://sandbox.zarinpal.com/pg/StartPay"
        } else {
            "https://www.zarinpal.com/pg/StartPay"
        }
    }
}

#[derive(Deserialize)]
struct RequestResp {
    data: Option<RequestData>,
    errors: Option<Value>,
}

#[derive(Deserialize)]
struct RequestData {
    authority: String,
    code: i64,
}

#[derive(Deserialize)]
struct VerifyResp {
    data: Option<VerifyData>,
    errors: Option<Value>,
}

#[derive(Deserialize)]
struct VerifyData {
    ref_id: i64,
    code: i64,
}

pub async fn request_payment(
    cfg: &ZarinpalConfig,
    amount: i64,
    description: &str,
    callback_url: &str,
) -> laravel::Result<String> {
    let client = reqwest::Client::builder().danger_accept_invalid_certs(true).build().unwrap_or_default();
    let url = format!("{}/pg/v4/payment/request.json", cfg.base());
    let body = json!({
        "merchant_id": cfg.merchant_id,
        "amount": amount,
        "callback_url": callback_url,
        "description": description,
    });
    let resp = client
        .post(&url)
        .json(&body)
        .send()
        .await
        .map_err(|e| laravel::abort_with(502, format!("Zarinpal: {}", e)))?;
    let parsed: RequestResp = resp
        .json()
        .await
        .map_err(|e| laravel::abort_with(502, format!("Zarinpal: {}", e)))?;
    if let Some(data) = parsed.data {
        if data.code == 100 {
            return Ok(data.authority);
        }
    }
    let msg = parsed
        .errors
        .map(|e| e.to_string())
        .unwrap_or_else(|| "unknown".to_string());
    Err(laravel::abort_with(502, format!("Zarinpal: {}", msg)))
}

pub fn payment_url(cfg: &ZarinpalConfig, authority: &str) -> String {
    format!("{}/{}", cfg.gateway(), authority)
}

pub async fn verify_payment(
    cfg: &ZarinpalConfig,
    authority: &str,
    amount: i64,
) -> laravel::Result<i64> {
    let client = reqwest::Client::builder().danger_accept_invalid_certs(true).build().unwrap_or_default();
    let url = format!("{}/pg/v4/payment/verify.json", cfg.base());
    let body = json!({
        "merchant_id": cfg.merchant_id,
        "amount": amount,
        "authority": authority,
    });
    let resp = client
        .post(&url)
        .json(&body)
        .send()
        .await
        .map_err(|e| laravel::abort_with(502, format!("Zarinpal: {}", e)))?;
    let parsed: VerifyResp = resp
        .json()
        .await
        .map_err(|e| laravel::abort_with(502, format!("Zarinpal: {}", e)))?;
    if let Some(data) = parsed.data {
        // code 100 = verified, 101 = already verified
        if data.code == 100 || data.code == 101 {
            return Ok(data.ref_id);
        }
    }
    let msg = parsed
        .errors
        .map(|e| e.to_string())
        .unwrap_or_else(|| "unknown".to_string());
    Err(laravel::abort_with(400, format!("Zarinpal: {}", msg)))
}
