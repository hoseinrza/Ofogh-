use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Visit {
    pub id: i64,
    pub path: String,
    #[default]
    pub ip: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
