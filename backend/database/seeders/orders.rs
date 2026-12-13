use laravel::db::seeder;
use laravel::model::create;

use crate::models::{Order, OrderItem, Product, User};

#[seeder(without_events)]
pub async fn orders() -> laravel::Result<()> {
    super::catalog().await?;
    super::users().await?;

    if Order::query().count().await? > 0 {
        return Ok(());
    }

    let customer = User::query()
        .filter(User::email.eq("mahdiazizi400400@gmail.com"))
        .get()
        .await?
        .into_iter()
        .next();

    let user_id = customer.map(|user| user.id as i64);

    order(
        "ORD-9842",
        &["silent-pro-headphones", "cura-ceramic-lamp"],
        7_000_000,
        user_id,
    )
    .await?;

    order(
        "ORD-9811",
        &["neo-75-mechanical-keyboard"],
        6_900_000,
        user_id,
    )
    .await?;

    order(
        "ORD-9740",
        &["leather-journal-brass-pen-set"],
        1_380_000,
        user_id,
    )
    .await?;

    Ok(())
}

async fn order(
    number: &str,
    slugs: &[&str],
    total: i64,
    user_id: Option<i64>,
) -> laravel::Result<()> {
    let order = create!(Order {
        order_number: number,
        user_id,
        customer_name: "مهدی عزیزی",
        customer_phone: "09123456789",
        address: "تهران، خیابان ولیعصر، بالاتر از پارک وی، کوچه افق، پلاک ۱۲",
        payment_method: "درگاه آنلاین",
        status: "processing",
        subtotal: total,
        total,
    })
    .await?;

    for slug in slugs {
        let product = Product::query()
            .filter(Product::slug.eq(*slug))
            .get()
            .await?
            .into_iter()
            .next();

        let Some(product) = product else {
            continue;
        };

        create!(OrderItem {
            order_id: order.id,
            product_id: product.id,
            name: product.name,
            unit_price: product.price,
            quantity: 1,
        })
        .await?;
    }

    Ok(())
}
