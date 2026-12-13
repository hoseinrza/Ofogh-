use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct ApiToken {
    pub id: i64,
    pub user_id: u64,
    pub token_hash: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
