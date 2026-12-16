use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct HeroBanner {
    pub id: i64,
    pub image: String,
    #[default]
    pub sort_order: i32,
    #[default]
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
