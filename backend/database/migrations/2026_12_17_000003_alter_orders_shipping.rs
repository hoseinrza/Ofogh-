use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.query("ALTER TABLE orders ADD COLUMN shipping_method TEXT").unprepared().await?;
    tx.query("ALTER TABLE orders ADD COLUMN province_code INTEGER").unprepared().await?;
    tx.query("ALTER TABLE orders ADD COLUMN city_code INTEGER").unprepared().await?;
    tx.query("ALTER TABLE orders ADD COLUMN postal_code TEXT").unprepared().await?;
    Ok(())
}
