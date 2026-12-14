use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::http::Created;
use laravel::model::{create, update};
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::http::handlers::settings::{self, DEFAULT_FREE_SHIPPING, DEFAULT_SHIPPING_COST};
use crate::models::{Coupon, Order, OrderItem, Product, User};

#[laravel::input]
pub struct OrderLine {
    pub product_id: i64,
    pub quantity: i32,
}

#[laravel::input]
#[validate(anyone)]
pub struct StoreOrder {
    #[validate(required, max_length(120))]
    pub customer_name: String,
    #[validate(required, max_length(20))]
    pub customer_phone: String,
    #[validate(required, max_length(1000))]
    pub address: String,
    #[validate(required, max_length(60))]
    pub payment_method: String,
    #[validate(max_length(40))]
    pub coupon_code: Option<String>,
    #[validate(required, max_items(50))]
    pub items: Vec<OrderLine>,
}

struct Line {
    product: Product,
    quantity: i32,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Value>> {
    let mut query = Order::query()
        .order_by(Order::created_at.desc())
        .order_by(Order::id.desc());

    if !user.is_admin() {
        query = query.filter(Order::user_id.eq(user.id as i64));
    }

    let orders = query.get().await?;

    let ids: Vec<i64> = orders.iter().map(|order| order.id).collect();
    let items = match ids.is_empty() {
        true => Vec::new(),
        false => OrderItem::query().filter(OrderItem::order_id.is_in(ids)).get().await?,
    };

    let data: Vec<Value> = orders
        .into_iter()
        .map(|order| {
            let order_items: Vec<&OrderItem> = items.iter().filter(|item| item.order_id == order.id).collect();

            let lines: Vec<Value> = order_items
                .iter()
                .map(|item| {
                    json!({
                        "name": item.name,
                        "price": item.unit_price,
                        "quantity": item.quantity,
                    })
                })
                .collect();

            json!({
                "id": order.order_number,
                "customerName": order.customer_name,
                "customerPhone": order.customer_phone,
                "status": order.status,
                "paymentMethod": order.payment_method,
                "total": order.total,
                "subtotal": order.subtotal,
                "discount": order.discount,
                "shipping": order.shipping,
                "createdAt": order.created_at.to_string(),
                "itemsCount": order_items.iter().map(|item| item.quantity).sum::<i32>(),
                "items": lines,
            })
        })
        .collect();

    Ok(Json(json!({ "success": true, "total": data.len(), "data": data })))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StoreOrder>,
) -> laravel::Result<Created<Value>> {
    let lines = resolve_lines(&input.items).await?;
    let subtotal = lines
        .iter()
        .map(|line| line.product.price * i64::from(line.quantity))
        .sum::<i64>();
    let discount = match input.coupon_code.as_deref().map(str::trim) {
        Some(code) if !code.is_empty() => discount_for(code, subtotal).await?,
        _ => 0,
    };
    let free_from = settings::number_setting("free_shipping_from", DEFAULT_FREE_SHIPPING).await?;
    let shipping_cost = settings::number_setting("shipping_cost", DEFAULT_SHIPPING_COST).await?;
    let shipping = if subtotal >= free_from { 0 } else { shipping_cost };
    let total = subtotal - discount + shipping;

    let order = create!(Order {
        order_number: format!("ORD-{}", laravel::str::random(6).to_uppercase()),
        user_id: Some(user.id as i64),
        customer_phone: input.customer_phone,
        customer_name: input.customer_name,
        address: input.address,
        payment_method: input.payment_method,
        coupon_code: input.coupon_code,
        subtotal,
        discount,
        shipping,
        total,
    })
    .await?;

    for line in lines {
        create!(OrderItem {
            order_id: order.id,
            product_id: line.product.id,
            name: line.product.name.clone(),
            unit_price: line.product.price,
            quantity: line.quantity,
        })
        .await?;

        let mut product = line.product;
        product.stock = (product.stock - line.quantity).max(0);
        update!(product { stock: product.stock }).await?;
    }

    Ok(Created(json!({
        "success": true,
        "message": "سفارش شما با موفقیت ثبت شد و در صف پردازش قرار گرفت.",
        "data": {
            "orderId": order.order_number,
            "trackingCode": format!("TRK-{}", laravel::str::random(8).to_uppercase()),
        },
    })))
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateStatus {
    #[validate(required, max_length(20))]
    pub status: String,
}

/// Lets an administrator move an order through its statuses.
/// Accepts the order number (ORD-XXXX) or the numeric id.
pub async fn update_status(
    Params(key): Params<String>,
    Valid(input): Valid<UpdateStatus>,
) -> laravel::Result<Json<Value>> {
    let status = input.status.trim().to_lowercase();

    if !matches!(status.as_str(), "processing" | "shipped" | "delivered" | "cancelled") {
        return Err(laravel::abort!(
            422,
            "وضعیت باید processing، shipped، delivered یا cancelled باشد."
        ));
    }

    let mut order = match key.parse::<i64>() {
        Ok(id) => Order::find_or_fail(id).await?,
        Err(_) => Order::query()
            .filter(Order::order_number.eq(&key))
            .get()
            .await?
            .into_iter()
            .next()
            .or_abort(404)?,
    };

    update!(order { status: status.clone() }).await?;

    Ok(Json(json!({
        "success": true,
        "message": "وضعیت سفارش تغییر کرد.",
        "data": { "id": order.order_number, "status": status },
    })))
}

async fn resolve_lines(lines: &[OrderLine]) -> laravel::Result<Vec<Line>> {
    let ids: Vec<i64> = lines.iter().map(|line| line.product_id).collect();
    let products = Product::query().filter(Product::id.is_in(ids)).get().await?;

    let mut resolved = Vec::with_capacity(lines.len());
    let mut wanted: HashMap<i64, i32> = HashMap::new();

    for line in lines {
        if line.quantity < 1 {
            return Err(laravel::abort!(422, "تعداد هر کالا باید حداقل یک باشد."));
        }

        let product = products.iter().find(|product| product.id == line.product_id).cloned();

        match product {
            Some(product) => {
                if product.stock <= 0 {
                    laravel::abort!(422, "کالای «{}» ناموجود است و نمی‌توان آن را سفارش داد.", product.name);
                }

                let total = wanted.entry(product.id).or_insert(0);
                *total += line.quantity;

                if *total > product.stock {
                    laravel::abort!(
                        422,
                        "از کالای «{}» فقط {} عدد موجود است.",
                        product.name,
                        product.stock
                    );
                }

                resolved.push(Line {
                    product,
                    quantity: line.quantity,
                });
            }
            None => return Err(laravel::abort!(422, "یکی از کالاهای سفارش یافت نشد.")),
        }
    }

    Ok(resolved)
}

async fn discount_for(code: &str, subtotal: i64) -> laravel::Result<i64> {
    let coupon = Coupon::query()
        .filter(Coupon::code.eq(code.to_uppercase()))
        .filter(Coupon::is_active.eq(true))
        .get()
        .await?
        .into_iter()
        .next();

    Ok(coupon.map(|coupon| coupon.discount_for(subtotal)).unwrap_or(0))
}
