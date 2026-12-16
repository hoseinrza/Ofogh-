use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.query("ALTER TABLE products ADD COLUMN tags TEXT").unprepared().await?;
    tx.query("UPDATE products SET tags = '[]' WHERE tags IS NULL").unprepared().await?;
    Ok(())
}
