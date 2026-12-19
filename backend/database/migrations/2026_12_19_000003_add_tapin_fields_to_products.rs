use laravel::db::Transaction;

/// Adds shipping/Tapin fields to products: weight in grams, Tapin category UUID
/// and the linked Tapin product id.
pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.query("ALTER TABLE `products` ADD COLUMN `weight` integer not null default 500")
        .unprepared()
        .await?;
    tx.query("ALTER TABLE `products` ADD COLUMN `tapin_category_id` varchar null")
        .unprepared()
        .await?;
    tx.query("ALTER TABLE `products` ADD COLUMN `tapin_product_id` integer null")
        .unprepared()
        .await?;

    Ok(())
}
