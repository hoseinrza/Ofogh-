use laravel::db::seeder;
use laravel::model::create;

use crate::models::User;

/// Seeds one administrator and one customer account.
#[seeder(without_events)]
pub async fn users() -> laravel::Result<()> {
    if User::query().count().await? > 0 {
        return Ok(());
    }

    create!(User {
        name: "امیر حسین رضازاده",
        email: Some("admin@pspasha.ir".to_string()),
        phone: Some("09101248637".to_string()),
        role: "admin".to_string(),
        email_verified_at: laravel::now(),
        password: "admin12345",
    })
    .await?;

    create!(User {
        name: "مهدی عزیزی",
        email: Some("mahdiazizi400400@gmail.com".to_string()),
        phone: Some("09123456789".to_string()),
        role: "customer".to_string(),
        email_verified_at: laravel::now(),
        password: "password123",
    })
    .await?;

    Ok(())
}
