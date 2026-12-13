use laravel::prelude::*;
use serde_json::{Value, json};

use crate::models::Coupon;

#[laravel::query]
pub struct CouponCheck {
    code: String,
    subtotal: Option<i64>,
}

pub async fn validate(Query(query): Query<CouponCheck>) -> laravel::Result<Json<Value>> {
    let code = query.code.trim().to_uppercase();

    let coupon = Coupon::query()
        .filter(Coupon::code.eq(&code))
        .filter(Coupon::is_active.eq(true))
        .get()
        .await?
        .into_iter()
        .next();

    let Some(coupon) = coupon else {
        return Ok(Json(json!({
            "success": false,
            "message": "کد تخفیف وارد شده معتبر نمی‌باشد یا منقضی شده است",
        })));
    };

    let subtotal = query.subtotal.unwrap_or(0);

    Ok(Json(json!({
        "success": true,
        "message": "کد تخفیف با موفقیت اعمال گردید",
        "data": {
            "code": coupon.code,
            "label": coupon.label,
            "discountPercent": coupon.discount_percent,
            "discountAmount": coupon.discount_amount,
            "maxDiscount": coupon.max_discount,
            "discount": coupon.discount_for(subtotal),
        },
    })))
}
