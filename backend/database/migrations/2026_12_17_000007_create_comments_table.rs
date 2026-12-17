use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("comments", |table| {
            table.id();
            table.big_integer("user_id").index();
            table.big_integer("product_id").index();
            table.text("body");
            table.integer("rating").default(5);
            table.boolean("is_approved").default(true);
            table.timestamps();
        })
        .await
}
