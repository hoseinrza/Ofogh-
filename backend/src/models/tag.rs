use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Tag {
    pub id: i64,
    pub name: String,
    pub slug: String,
    #[default]
    pub description: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
