use laravel::http::Json;
use laravel::prelude::*;
use serde_json::json;

use crate::models::Order;

#[laravel::query]
pub struct ZarinpalCallbackQuery {
    pub Authority: String,
    pub Status: String,
    pub order: Option<String>,
}

pub async fn zarinpal_callback(
    Query(q): Query<ZarinpalCallbackQuery>,
) -> laravel::Result<Json<serde_json::Value>> {
    let authority = q.Authority;
    let status = q.Status;
    let order_number = q.order.unwrap_or_default();

    if status != "OK" || authority.is_empty() || order_number.is_empty() {
        return Ok(Json(json!({ "success": false, "message": "پرداخت لغو شد." })));
    }

    let mut order = Order::query()
        .filter(Order::order_number.eq(&order_number))
        .get()
        .await?
        .into_iter()
        .next()
        .or_abort(404)?;

    if let Some(cfg) = crate::services::zarinpal::ZarinpalConfig::load().await {
        // Zarinpal expects the amount in Rials; stored order totals are in Tomans.
        match crate::services::zarinpal::verify_payment(&cfg, &authority, order.total * 10).await {
            Ok(ref_id) => {
                // mark as processing/paid
                laravel::model::update!(order { status: "processing".to_string() }).await?;
                return Ok(Json(json!({
                    "success": true,
                    "message": "پرداخت موفق بود.",
                    "data": { "refId": ref_id, "orderId": order_number }
                })));
            }
            Err(_) => {
                return Ok(Json(json!({ "success": false, "message": "تأیید پرداخت ناموفق بود." })));
            }
        }
    }

    Ok(Json(json!({ "success": false, "message": "درگاه پرداخت پیکربندی نشده است." })))
}
