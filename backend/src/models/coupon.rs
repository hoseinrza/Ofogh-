use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Coupon {
    pub id: i64,
    pub code: String,
    pub label: String,
    pub discount_percent: Option<i32>,
    pub discount_amount: Option<i64>,
    pub max_discount: Option<i64>,
    #[default]
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl Coupon {
    pub fn discount_for(&self, subtotal: i64) -> i64 {
        let discount = match (self.discount_percent, self.discount_amount) {
            (Some(percent), _) => subtotal * i64::from(percent) / 100,
            (None, Some(amount)) => amount,
            (None, None) => 0,
        };

        let capped = match self.max_discount {
            Some(max) => discount.min(max),
            None => discount,
        };

        capped.clamp(0, subtotal)
    }
}
