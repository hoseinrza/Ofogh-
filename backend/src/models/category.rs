use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Category {
    pub id: i64,
    #[default]
    pub parent_id: Option<i64>,
    pub name: String,
    pub slug: String,
    #[default]
    pub icon: String,
    #[default]
    pub image: Option<String>,
    #[default]
    pub description: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
