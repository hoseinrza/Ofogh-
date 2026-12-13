use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct OrderItem {
    pub id: i64,
    pub order_id: i64,
    pub product_id: i64,
    pub name: String,
    pub unit_price: i64,
    pub quantity: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
