use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Comment {
    pub id: i64,
    pub user_id: u64,
    pub product_id: i64,
    pub body: String,
    #[default]
    pub rating: i32,
    #[default]
    pub is_approved: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
