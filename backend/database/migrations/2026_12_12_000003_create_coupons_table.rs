use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("coupons", |table| {
            table.id();
            table.string("code").unique();
            table.string("label");
            table.integer("discount_percent").nullable();
            table.big_integer("discount_amount").nullable();
            table.big_integer("max_discount").nullable();
            table.boolean("is_active").default(true);
            table.timestamps();
        })
        .await
}
