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

    let first: Vec<String> = Product::query()
        .order_by(Product::id.desc())
        .get()
        .await?
        .into_iter()
        .take(4)
        .map(|product| product.slug)
        .collect();

    if first.len() < 4 {
        return Ok(());
    }

    let refs: Vec<&str> = first.iter().map(String::as_str).collect();

    order("ORD-9842", &refs[..2], user_id).await?;
    order("ORD-9811", &refs[2..3], user_id).await?;
    order("ORD-9740", &refs[3..], user_id).await?;

    Ok(())
}

async fn order(number: &str, slugs: &[&str], user_id: Option<i64>) -> laravel::Result<()> {
    let mut total = 0;
    let mut items = Vec::new();

    for slug in slugs {
        let product = Product::query()
            .filter(Product::slug.eq(*slug))
            .get()
            .await?
            .into_iter()
            .next();

        if let Some(product) = product {
            total += product.price;
            items.push((product.id, product.name.clone(), product.price));
        }
    }

    let order = create!(Order {
        order_number: number,
        user_id,
        customer_name: "مهدی عزیزی",
        customer_phone: "09123456789",
        address: "تهران، خیابان ولیعصر، بالاتر از پارک وی، کوچه پاشا، پلاک ۱۲",
        payment_method: "درگاه آنلاین",
        status: "processing",
        subtotal: total,
        total,
    })
    .await?;

    for (product_id, name, unit_price) in items {
        create!(OrderItem {
            order_id: order.id,
            product_id,
            name,
            unit_price,
            quantity: 1,
        })
        .await?;
    }

    Ok(())
}
