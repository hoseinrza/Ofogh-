use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::http::Created;
use laravel::model::{create, update};
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::http::handlers::settings::{self, DEFAULT_SHIPPING_COST};
use crate::models::{Coupon, Order, OrderItem, Product, User};
use crate::services::tapin;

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
    pub shipping_method: Option<String>,
    #[validate(max_length(40))]
    pub coupon_code: Option<String>,
    #[validate(required, max_items(50))]
    pub items: Vec<OrderLine>,
    pub province_code: Option<i64>,
    pub city_code: Option<i64>,
    pub package_weight: Option<i32>,
    #[validate(max_length(20))]
    pub postal_code: Option<String>,
    #[validate(max_length(300))]
    pub callback_url: Option<String>,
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
                "address": order.address,
                "status": order.status,
                "paymentMethod": order.payment_method,
                "shippingMethod": order.shipping_method,
                "couponCode": order.coupon_code,
                "total": order.total,
                "subtotal": order.subtotal,
                "discount": order.discount,
                "shipping": order.shipping,
                "postalCode": order.postal_code,
                "provinceCode": order.province_code,
                "cityCode": order.city_code,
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
    let shipping_cost = settings::number_setting("shipping_cost", DEFAULT_SHIPPING_COST).await?;
    let mut shipping = shipping_cost;

    let is_tehran_express = input
        .shipping_method
        .as_deref()
        .map(|m| m.eq_ignore_ascii_case("tehran_express") || m.eq_ignore_ascii_case("tehran"))
        .unwrap_or(false);

    if is_tehran_express {
        let express_cost = settings::number_setting("tehran_express_shipping_cost", 0).await?;
        // Express shipping only overrides the standard cost when it is explicitly configured.
        if express_cost > 0 {
            shipping = express_cost;
        }
    } else {
        // Tapin shipping quote (optional).
        if shipping != 0 {
            if let Some(cfg) = tapin::TapinConfig::load().await? {
                if let (Some(prov), Some(city)) = (input.province_code, input.city_code) {
                    let weight = input
                        .package_weight
                        .map(|w| w as i64)
                        .unwrap_or_else(|| {
                            lines.iter().map(|l| cfg.default_weight * l.quantity as i64).sum()
                        });
                    let pay_type = if input.payment_method.eq_ignore_ascii_case("cod") {
                        0
                    } else {
                        1
                    };
                    if let Ok(cost) =
                        tapin::quote_shipping(cfg.from_province, cfg.from_city, prov, city, weight, subtotal, pay_type, 1)
                            .await
                    {
                        shipping = cost;
                    }
                }
            }
        }
    }
    let total = subtotal - discount + shipping;
    let is_online = input.payment_method.eq_ignore_ascii_case("online")
        || input.payment_method.eq_ignore_ascii_case("zarinpal")
        || input.payment_method.eq_ignore_ascii_case("card");

    let tapin_customer_name = input.customer_name.clone();
    let tapin_customer_phone = input.customer_phone.clone();
    let tapin_address = input.address.clone();
    let tapin_payment_method = input.payment_method.clone();
    let tapin_postal_code = input.postal_code.clone();
    let tapin_province_code = input.province_code;
    let tapin_city_code = input.city_code;
    let tapin_package_weight = input.package_weight;

    let mut order = create!(Order {
        order_number: format!("ORD-{}", laravel::str::random(6).to_uppercase()),
        user_id: Some(user.id as i64),
        customer_phone: input.customer_phone,
        customer_name: input.customer_name,
        address: input.address,
        payment_method: input.payment_method,
        shipping_method: input.shipping_method,
        province_code: input.province_code,
        city_code: input.city_code,
        postal_code: input.postal_code,
        coupon_code: input.coupon_code,
        subtotal,
        discount,
        shipping,
        total,
        payment_authority: None,
        payment_status: Some(if is_online { "pending".to_string() } else { "unpaid".to_string() }),
        stock_reserved: !is_online,
    })
    .await?;

    let tapin_products: Vec<Value> = lines
        .iter()
        .map(|line| {
            json!({
                "count": line.quantity,
                "discount": 0,
                "price": line.product.price * 10,
                "title": line.product.name,
                "weight": line.product.weight.unwrap_or(500),
            })
        })
        .collect();

    for line in lines {
        create!(OrderItem {
            order_id: order.id,
            product_id: line.product.id,
            name: line.product.name.clone(),
            unit_price: line.product.price,
            quantity: line.quantity,
        })
        .await?;

        // Online orders reserve stock only once the payment is verified; COD orders reserve now.
        if !is_online {
            let mut product = line.product;
            let new_stock = (product.stock - line.quantity).max(0);
            update!(product { stock: new_stock }).await?;
        }
    }

    let mut tracking_code = format!("TRK-{}", laravel::str::random(8).to_uppercase());
    let mut payment_url: Option<String> = None;

    if let Some(cfg) = tapin::TapinConfig::load().await? {
        if let (Some(prov), Some(city)) = (tapin_province_code, tapin_city_code) {
            if let Some(pc) = tapin_postal_code.as_deref() {
                let (first, last) = split_name(&tapin_customer_name);
                let pay_type = if tapin_payment_method.eq_ignore_ascii_case("cod") {
                    0
                } else {
                    1
                };
                let weight = tapin_package_weight
                    .map(|w| w as i64)
                    .unwrap_or(cfg.default_weight * tapin_products.len() as i64);
                if let Ok(bc) = tapin::register_order(
                    &cfg,
                    first,
                    last,
                    &tapin_customer_phone,
                    None,
                    &tapin_address,
                    prov,
                    city,
                    pc,
                    None,
                    pay_type,
                    1,
                    weight,
                    &order.order_number,
                    tapin_products.clone(),
                )
                .await
                {
                    tracking_code = bc;
                }
            }
        }
    }

    // Zarinpal online payment (optional).
    if is_online {
        if let Some(cfg) = crate::services::zarinpal::ZarinpalConfig::load().await {
            let app_url = input
                .callback_url
                .clone()
                .map(|value| value.trim().to_string())
                .filter(|value| value.starts_with("http://") || value.starts_with("https://"))
                .unwrap_or_else(|| std::env::var("APP_URL").unwrap_or_else(|_| "http://127.0.0.1:8000".to_string()));
            let callback = format!(
                "{}/api/payments/zarinpal/callback?order={}",
                app_url.trim_end_matches('/'),
                order.order_number
            );
            // Zarinpal expects the amount in Rials; store prices are in Tomans.
            if let Ok(authority) = crate::services::zarinpal::request_payment(
                &cfg,
                total * 10,
                &format!("سفارش {}", order.order_number),
                &callback,
            )
            .await
            {
                payment_url = Some(crate::services::zarinpal::payment_url(&cfg, &authority));
                // Bind the gateway authority to this order so the callback can verify it.
                update!(order { payment_authority: Some(authority) }).await?;
            }
        }
    }

    // Send order confirmation SMS (best-effort).
    let settings = settings::load_settings().await?;
    let sms_key = settings::value_or_env(&settings, "kavenegar_api_key", "KAVENEGAR_API_KEY");
    let sms_sender = settings::value_or_env(&settings, "kavenegar_sender", "KAVENEGAR_SENDER").unwrap_or_default();
    if let Some(key) = sms_key {
        let message = format!("سفارش {} با موفقیت ثبت شد. پی‌اس پاشا", order.order_number);
        let url = format!("https://api.kavenegar.com/v1/{}/sms/send.json", key);
        let _ = laravel::http::client::post(&url)
            .form([("receptor", tapin_customer_phone.as_str()), ("message", message.as_str()), ("sender", sms_sender.trim())])
            .await;
    }

    Ok(Created(json!({
        "success": true,
        "message": "سفارش شما با موفقیت ثبت شد و در صف پردازش قرار گرفت.",
        "data": {
            "orderId": order.order_number,
            "trackingCode": tracking_code,
            "paymentUrl": payment_url,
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

    // Cancelling an order returns the stock it was holding.
    if status == "cancelled" && order.stock_reserved {
        let items = OrderItem::query().filter(OrderItem::order_id.eq(order.id)).get().await?;
        for item in items {
            if let Some(mut product) = Product::find(item.product_id).await? {
                let new_stock = product.stock.saturating_add(item.quantity);
                update!(product { stock: new_stock }).await?;
            }
        }
        update!(order { status: status.clone(), stock_reserved: false }).await?;
    } else {
        update!(order { status: status.clone() }).await?;
    }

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

fn split_name(full: &str) -> (&str, &str) {
    let full = full.trim();
    match full.find(' ') {
        Some(i) => (&full[..i], full[i + 1..].trim()),
        None => (full, ""),
    }
}

async fn discount_for(code: &str, subtotal: i64) -> laravel::Result<i64> {
    let coupon = Coupon::query()
        .filter(Coupon::code.eq(code.to_uppercase()))
        .filter(Coupon::is_active.eq(true))
        .get()
        .await?
        .into_iter()
        .next()
        .filter(|coupon| !coupon.is_expired());

    Ok(coupon.map(|coupon| coupon.discount_for(subtotal)).unwrap_or(0))
}
