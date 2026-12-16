use laravel::http::NoContent;
use laravel::model::create;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::models::Visit;

pub async fn track(Json(input): Json<Value>) -> laravel::Result<NoContent> {
    let path = input
        .get("path")
        .and_then(|v| v.as_str())
        .unwrap_or("/")
        .to_string();

    let _ = create!(Visit {
        path,
        ip: None,
    })
    .await?;

    Ok(NoContent)
}

pub async fn stats() -> laravel::Result<Json<Value>> {
    let visits = Visit::query().get().await?;
    let total = visits.len();

    let now = laravel::time::Timestamp::now().as_second();
    let today_start = now - (now % 86_400);
    let today = visits.iter().filter(|v| v.created_at.as_second() >= today_start).count();

    // last 7 days buckets
    let mut buckets: Vec<i64> = vec![0; 7];
    for v in &visits {
        let age_days = (now - v.created_at.as_second()) / 86_400;
        if (0..7).contains(&age_days) {
            buckets[6 - age_days as usize] += 1;
        }
    }

    Ok(Json(json!({
        "success": true,
        "data": {
            "total": total,
            "today": today,
            "last7Days": buckets,
        }
    })))
}
