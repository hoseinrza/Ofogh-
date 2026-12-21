use laravel::http::Json;
use laravel::model::update;
use laravel::prelude::*;
use serde_json::json;

use crate::models::{Order, OrderItem, Product};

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

    // A repeated callback for an already verified order is answered idempotently.
    if order.payment_status.as_deref() == Some("paid") {
        return Ok(Json(json!({
            "success": true,
            "message": "این پرداخت قبلاً تأیید شده است.",
            "data": { "orderId": order_number }
        })));
    }

    // The authority must belong to this very order.
    if order.payment_authority.as_deref() != Some(authority.as_str()) {
        return Ok(Json(json!({
            "success": false,
            "message": "این تراکنش متعلق به این سفارش نیست."
        })));
    }

    if order.status == "cancelled" {
        return Ok(Json(json!({ "success": false, "message": "این سفارش لغو شده است." })));
    }

    if let Some(cfg) = crate::services::zarinpal::ZarinpalConfig::load().await {
        // Zarinpal expects the amount in Rials; stored order totals are in Tomans.
        match crate::services::zarinpal::verify_payment(&cfg, &authority, order.total * 10).await {
            Ok(ref_id) => {
                // Payment confirmed: reserve the ordered stock once.
                if !order.stock_reserved {
                    let items = OrderItem::query().filter(OrderItem::order_id.eq(order.id)).get().await?;
                    for item in items {
                        if let Some(mut product) = Product::find(item.product_id).await? {
                            let new_stock = (product.stock - item.quantity).max(0);
                            update!(product { stock: new_stock }).await?;
                        }
                    }
                }
                update!(order {
                    status: "processing".to_string(),
                    payment_status: Some("paid".to_string()),
                    stock_reserved: true,
                })
                .await?;
                return Ok(Json(json!({
                    "success": true,
                    "message": "پرداخت موفق بود.",
                    "data": { "refId": ref_id, "orderId": order_number }
                })));
            }
            Err(_) => {
                update!(order { payment_status: Some("failed".to_string()) }).await?;
                return Ok(Json(json!({ "success": false, "message": "تأیید پرداخت ناموفق بود." })));
            }
        }
    }

    Ok(Json(json!({ "success": false, "message": "درگاه پرداخت پیکربندی نشده است." })))
}
