use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("orders", |table| {
            table.id();
            table.string("order_number").unique();
            table.big_integer("user_id").nullable().index();
            table.string("customer_name");
            table.string("customer_phone").length(20);
            table.text("address");
            table.string("payment_method");
            table.string("status").default("processing");
            table.string("coupon_code").nullable();
            table.big_integer("subtotal");
            table.big_integer("discount").default(0);
            table.big_integer("shipping").default(0);
            table.big_integer("total");
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("order_items", |table| {
            table.id();
            table.foreign_id("order_id").constrained().cascade_on_delete();
            table.foreign_id("product_id").constrained();
            table.string("name");
            table.big_integer("unit_price");
            table.integer("quantity");
            table.timestamps();
        })
        .await
}
