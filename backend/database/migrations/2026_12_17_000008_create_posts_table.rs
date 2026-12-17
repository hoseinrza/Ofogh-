use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("posts", |table| {
            table.id();
            table.string("title");
            table.string("slug").unique();
            table.text("excerpt");
            table.text("body");
            table.string("cover").default("");
            table.string("published_at");
            table.boolean("is_published").default(true);
            table.timestamps();
        })
        .await
}
