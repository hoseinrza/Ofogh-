use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("categories", |table| {
            table.id();
            table.big_integer("parent_id").nullable();
            table.string("name");
            table.string("slug").unique();
            table.string("icon").default("tag");
            table.string("image").nullable();
            table.text("description");
            table.timestamps();
        })
        .await
}
