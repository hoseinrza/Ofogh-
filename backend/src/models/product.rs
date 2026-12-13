use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Product {
    pub id: i64,
    pub category_id: i64,
    pub name: String,
    pub slug: String,
    pub description: String,
    pub price: i64,
    pub old_price: Option<i64>,
    #[default]
    pub rating: f64,
    #[default]
    pub reviews_count: i32,
    #[default]
    pub stock: i32,
    #[default]
    pub is_featured: bool,
    pub image: String,
    pub specs: serde_json::Value,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
