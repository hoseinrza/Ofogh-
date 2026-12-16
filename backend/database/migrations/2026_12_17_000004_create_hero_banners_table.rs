use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("hero_banners", |table| {
            table.id();
            table.string("image");
            table.integer("sort_order").default(0);
            table.boolean("is_active").default(true);
            table.timestamps();
        })
        .await
}
