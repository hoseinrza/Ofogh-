use laravel::db::Transaction;

/// Order items keep their own snapshot of the product name and price, so they
/// must survive catalog re-imports that remove old products. Rebuild the table
/// without the foreign key on `products`.
pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.query(
        "CREATE TABLE `order_items_new` (
            `id` integer primary key autoincrement not null,
            `order_id` integer not null,
            `product_id` integer not null,
            `name` varchar not null,
            `unit_price` integer not null,
            `quantity` integer not null,
            `created_at` datetime null,
            `updated_at` datetime null,
            constraint `order_items_order_id_foreign` foreign key (`order_id`) references `orders` (`id`) on delete cascade
        )",
    )
    .unprepared()
    .await?;

    tx.query(
        "INSERT INTO `order_items_new` (`id`, `order_id`, `product_id`, `name`, `unit_price`, `quantity`, `created_at`, `updated_at`)
         SELECT `id`, `order_id`, `product_id`, `name`, `unit_price`, `quantity`, `created_at`, `updated_at` FROM `order_items`",
    )
    .unprepared()
    .await?;

    tx.query("DROP TABLE `order_items`").unprepared().await?;
    tx.query("ALTER TABLE `order_items_new` RENAME TO `order_items`").unprepared().await?;

    Ok(())
}
