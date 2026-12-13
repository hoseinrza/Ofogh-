use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("products", |table| {
            table.id();
            table.foreign_id("category_id").constrained().cascade_on_delete();
            table.string("name");
            table.string("slug").unique();
            table.string("brand").nullable();
            table.string("sku").nullable();
            table.text("description");
            table.big_integer("price");
            table.big_integer("old_price").nullable();
            table.float("rating").default(0.0);
            table.integer("reviews_count").default(0);
            table.integer("stock").default(0);
            table.integer("total_sales").default(0);
            table.string("published_at").nullable();
            table.boolean("is_featured").default(false);
            table.string("image");
            table.json("gallery");
            table.json("specs");
            table.timestamps();

            table.index(["category_id", "is_featured"]);
        })
        .await
}
