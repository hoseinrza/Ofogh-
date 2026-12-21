use laravel::db::Transaction;

/// Adds payment tracking to orders: the Zarinpal authority bound to the order,
/// the payment status and whether the order currently holds reserved stock.
pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.query("ALTER TABLE `orders` ADD COLUMN `payment_authority` varchar null")
        .unprepared()
        .await?;
    tx.query("ALTER TABLE `orders` ADD COLUMN `payment_status` varchar null")
        .unprepared()
        .await?;
    tx.query("ALTER TABLE `orders` ADD COLUMN `stock_reserved` integer not null default 0")
        .unprepared()
        .await?;

    Ok(())
}
