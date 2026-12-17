use laravel::http::{Created, NoContent};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::Serialize;
use serde_json::{Value, json};

use crate::models::Coupon;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CouponSummary {
    id: i64,
    code: String,
    label: String,
    discount_percent: Option<i32>,
    discount_amount: Option<i64>,
    max_discount: Option<i64>,
    is_active: bool,
    expires_at: Option<i64>,
}

fn parse_expires_at(seconds: Option<i64>) -> laravel::Result<Option<Timestamp>> {
    match seconds {
        Some(sec) if sec > 0 => match Timestamp::from_second(sec) {
            Ok(at) => Ok(Some(at)),
            Err(_) => Err(laravel::abort!(422, "زمان انقضا معتبر نیست.")),
        },
        _ => Ok(None),
    }
}

pub async fn index() -> laravel::Result<Json<Value>> {
    let coupons = Coupon::query().order_by(Coupon::id.desc()).get().await?;
    let summaries: Vec<CouponSummary> = coupons
        .into_iter()
        .map(|c| CouponSummary {
            id: c.id,
            code: c.code,
            label: c.label,
            discount_percent: c.discount_percent,
            discount_amount: c.discount_amount,
            max_discount: c.max_discount,
            is_active: c.is_active,
            expires_at: c.expires_at.map(|at| at.as_second()),
        })
        .collect();
    Ok(Json(json!({ "success": true, "data": summaries })))
}

#[laravel::input]
#[validate(anyone)]
pub struct StoreCoupon {
    #[validate(required, max_length(60))]
    pub code: String,
    #[validate(required, max_length(120))]
    pub label: String,
    pub discount_percent: Option<i32>,
    pub discount_amount: Option<i64>,
    pub max_discount: Option<i64>,
    pub is_active: Option<bool>,
    pub expires_at: Option<i64>,
}

pub async fn store(Valid(input): Valid<StoreCoupon>) -> laravel::Result<Created<Coupon>> {
    let expires_at = parse_expires_at(input.expires_at)?;
    let coupon = create!(Coupon {
        code: input.code.trim().to_uppercase(),
        label: input.label,
        discount_percent: input.discount_percent,
        discount_amount: input.discount_amount,
        max_discount: input.max_discount,
        is_active: input.is_active.unwrap_or(true),
        expires_at,
    })
    .await?;
    Ok(Created(coupon))
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateCoupon {
    #[validate(max_length(60))]
    pub code: Option<String>,
    #[validate(max_length(120))]
    pub label: Option<String>,
    pub discount_percent: Option<i32>,
    pub discount_amount: Option<i64>,
    pub max_discount: Option<i64>,
    pub is_active: Option<bool>,
    pub expires_at: Option<i64>,
}

pub async fn update(mut coupon: Coupon, Valid(input): Valid<UpdateCoupon>) -> laravel::Result<Json<Coupon>> {
    let code = input.code.map(|c| c.trim().to_uppercase()).unwrap_or_else(|| coupon.code.clone());
    let label = input.label.unwrap_or_else(|| coupon.label.clone());
    let discount_percent = input.discount_percent.or(coupon.discount_percent);
    let discount_amount = input.discount_amount.or(coupon.discount_amount);
    let max_discount = input.max_discount.or(coupon.max_discount);
    let is_active = input.is_active.unwrap_or(coupon.is_active);
    let expires_at = parse_expires_at(input.expires_at)?;
    update!(coupon { code, label, discount_percent, discount_amount, max_discount, is_active, expires_at }).await?;
    Ok(Json(coupon))
}

pub async fn destroy(coupon: Coupon) -> laravel::Result<NoContent> {
    coupon.delete().await?;
    Ok(NoContent)
}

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
        .next()
        .filter(|coupon| !coupon.is_expired());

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
            "expiresAt": coupon.expires_at.map(|at| at.as_second()),
            "discount": coupon.discount_for(subtotal),
        },
    })))
}
