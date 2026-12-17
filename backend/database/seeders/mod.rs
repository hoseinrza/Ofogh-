use laravel::db::seeder;

mod blog;
mod catalog;
mod orders;
mod settings;
mod users;

pub use blog::blog;
pub use catalog::catalog;
pub use orders::orders;
pub use settings::settings;
pub use users::users;

/// Seed the application's database.
#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    catalog().await?;
    blog().await?;
    settings().await?;
    users().await?;
    orders().await?;

    Ok(())
}
