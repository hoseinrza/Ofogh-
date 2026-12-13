use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("favorites", |table| {
            table.id();
            table.big_integer("user_id").index();
            table.big_integer("product_id").index();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("settings", |table| {
            table.id();
            table.string("key").unique();
            table.text("value");
            table.timestamps();
        })
        .await
}
