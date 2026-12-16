use laravel::db::seeder;
use laravel::model::create;

use crate::models::Setting;

#[seeder(without_events)]
pub async fn settings() -> laravel::Result<()> {
    if Setting::query().count().await? > 0 {
        return Ok(());
    }

    let defaults = [
        ("store_name", "فروشگاه مدرن افق"),
        ("free_shipping_from", "50000000"),
        ("shipping_cost", "45000"),
        ("orders_email", "orders@ofogh-store.ir"),
    ];

    for (key, value) in defaults {
        create!(Setting {
            key: key.to_string(),
            value: value.to_string(),
        })
        .await?;
    }

    Ok(())
}
