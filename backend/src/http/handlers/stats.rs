use std::collections::BTreeMap;

use laravel::prelude::*;
use laravel::time::Timestamp;
use serde_json::{Value, json};

use crate::models::{Order, Product, User};

pub async fn index() -> laravel::Result<Json<Value>> {
    let orders = Order::query().get().await?;
    let revenue: i64 = orders.iter().map(|order| order.total).sum();
    let products = Product::query().count().await?;
    let users = User::query().count().await?;
    let low_stock = Product::query()
        .filter(Product::stock.lt(5))
        .count()
        .await?;
    let average_order = match orders.is_empty() {
        true => 0,
        false => revenue / orders.len() as i64,
    };

    let processing = orders
        .iter()
        .filter(|order| order.status == "processing")
        .count();
    let delivered = orders
        .iter()
        .filter(|order| order.status == "delivered")
        .count();
    let cancelled = orders
        .iter()
        .filter(|order| order.status == "cancelled")
        .count();

    Ok(Json(json!({
        "success": true,
        "data": {
            "revenue": revenue,
            "orders": orders.len(),
            "products": products,
            "users": users,
            "lowStock": low_stock,
            "averageOrder": average_order,
            "processing": processing,
            "delivered": delivered,
            "cancelled": cancelled,
            "monthly": monthly(&orders),
        },
    })))
}

/// The last 12 months, oldest first, with revenue and order counts.
fn monthly(orders: &[Order]) -> Vec<Value> {
    let (mut year, mut month) = year_month(Timestamp::now().as_second());
    let mut keys: Vec<String> = Vec::with_capacity(12);

    for _ in 0..12 {
        keys.push(format!("{year:04}-{month:02}"));

        month -= 1;
        if month == 0 {
            month = 12;
            year -= 1;
        }
    }

    keys.reverse();

    let mut buckets: BTreeMap<String, (i64, i64)> =
        keys.iter().map(|key| (key.clone(), (0, 0))).collect();

    for order in orders {
        let (year, month) = year_month(order.created_at.as_second());
        let key = format!("{year:04}-{month:02}");

        if let Some(bucket) = buckets.get_mut(&key) {
            bucket.0 += order.total;
            bucket.1 += 1;
        }
    }

    keys.iter()
        .map(|key| {
            let (revenue, count) = buckets.get(key).copied().unwrap_or((0, 0));

            json!({
                "period": key,
                "revenue": revenue,
                "orders": count,
            })
        })
        .collect()
}

/// The UTC year and month of a Unix timestamp, using Howard Hinnant's civil calendar math.
fn year_month(seconds: i64) -> (i64, i64) {
    let days = seconds.div_euclid(86_400);
    let z = days + 719_468;
    let era = if z >= 0 { z } else { z - 146_096 } / 146_097;
    let day_of_era = z - era * 146_097;
    let year_of_era =
        (day_of_era - day_of_era / 1_460 + day_of_era / 36_524 - day_of_era / 146_096) / 365;
    let year = year_of_era + era * 400;
    let day_of_year =
        day_of_era - (365 * year_of_era + year_of_era / 4 - year_of_era / 100);
    let shifted_month = (5 * day_of_year + 2) / 153;
    let month = if shifted_month < 10 {
        shifted_month + 3
    } else {
        shifted_month - 9
    };
    let year = if month <= 2 { year + 1 } else { year };

    (year, month)
}
