use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Order {
    pub id: i64,
    pub order_number: String,
    pub user_id: Option<i64>,
    pub customer_name: String,
    pub customer_phone: String,
    pub address: String,
    pub payment_method: String,
    #[default]
    pub shipping_method: Option<String>,
    #[default]
    pub province_code: Option<i64>,
    #[default]
    pub city_code: Option<i64>,
    #[default]
    pub postal_code: Option<String>,
    #[default]
    pub status: String,
    pub coupon_code: Option<String>,
    pub subtotal: i64,
    #[default]
    pub discount: i64,
    #[default]
    pub shipping: i64,
    pub total: i64,
    #[default]
    pub payment_authority: Option<String>,
    #[default]
    pub payment_status: Option<String>,
    #[default]
    pub stock_reserved: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
