use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Product {
    pub id: i64,
    pub category_id: i64,
    pub name: String,
    pub slug: String,
    #[default]
    pub brand: Option<String>,
    #[default]
    pub sku: Option<String>,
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
    pub total_sales: i32,
    #[default]
    pub published_at: Option<String>,
    #[default]
    pub is_featured: bool,
    pub image: String,
    #[default]
    pub gallery: serde_json::Value,
    #[default]
    pub tags: serde_json::Value,
    #[default]
    pub weight: Option<i64>,
    #[default]
    pub tapin_category_id: Option<String>,
    #[default]
    pub tapin_product_id: Option<i64>,
    pub specs: serde_json::Value,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
