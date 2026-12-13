use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct OtpCode {
    pub id: i64,
    pub phone: String,
    pub code_hash: String,
    #[default]
    pub attempts: i32,
    pub expires_at: Timestamp,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
