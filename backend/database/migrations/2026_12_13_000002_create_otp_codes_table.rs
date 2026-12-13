use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("otp_codes", |table| {
            table.id();
            table.string("phone").length(20).index();
            table.string("code_hash");
            table.integer("attempts").default(0);
            table.timestamp("expires_at");
            table.timestamps();
        })
        .await
}
