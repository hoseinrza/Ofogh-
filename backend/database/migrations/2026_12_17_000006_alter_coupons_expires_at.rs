use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.query("ALTER TABLE coupons ADD COLUMN expires_at TEXT").unprepared().await?;
    Ok(())
}
