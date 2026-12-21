use laravel::db::seeder;
use laravel::model::create;

use crate::models::User;

/// Resolves a seed password: explicit env value, a random one in production, or
/// the well-known development default everywhere else.
fn seed_password(env_key: &str, dev_default: &str, production: bool, role: &str) -> String {
    match std::env::var(env_key).ok().filter(|value| value.len() >= 8) {
        Some(value) => value,
        None if production => {
            let generated = laravel::str::random(16);
            tracing::warn!(role, "{} is not set; generated a random seed password: {}", env_key, generated);
            generated
        }
        None => dev_default.to_string(),
    }
}

/// Seeds one administrator and one customer account.
#[seeder(without_events)]
pub async fn users() -> laravel::Result<()> {
    if User::query().count().await? > 0 {
        return Ok(());
    }

    let production = std::env::var("APP_ENV").is_ok_and(|value| value.eq_ignore_ascii_case("production"));
    let admin_password = seed_password("SEED_ADMIN_PASSWORD", "admin12345", production, "admin");
    let customer_password = seed_password("SEED_CUSTOMER_PASSWORD", "password123", production, "customer");

    create!(User {
        name: "امیر حسین رضازاده",
        email: Some("admin@pspasha.ir".to_string()),
        phone: Some("09101248637".to_string()),
        role: "admin".to_string(),
        email_verified_at: laravel::now(),
        password: admin_password,
    })
    .await?;

    create!(User {
        name: "مهدی عزیزی",
        email: Some("mahdiazizi400400@gmail.com".to_string()),
        phone: Some("09123456789".to_string()),
        role: "customer".to_string(),
        email_verified_at: laravel::now(),
        password: customer_password,
    })
    .await?;

    Ok(())
}
