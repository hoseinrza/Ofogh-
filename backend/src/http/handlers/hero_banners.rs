use laravel::http::{Created, NoContent};
use laravel::model::create;
use laravel::prelude::*;
use serde::Serialize;
use serde_json::{Value, json};

use crate::models::HeroBanner;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HeroBannerSummary {
    id: i64,
    image: String,
    sort_order: i32,
    is_active: bool,
}

pub async fn index() -> laravel::Result<Json<Value>> {
    let banners = HeroBanner::query()
        .filter(HeroBanner::is_active.eq(true))
        .order_by(HeroBanner::sort_order)
        .order_by(HeroBanner::id)
        .get()
        .await?;

    let data: Vec<HeroBannerSummary> = banners
        .into_iter()
        .map(|b| HeroBannerSummary {
            id: b.id,
            image: b.image,
            sort_order: b.sort_order,
            is_active: b.is_active,
        })
        .collect();

    Ok(Json(json!({ "success": true, "data": data })))
}

pub async fn admin_index() -> laravel::Result<Json<Value>> {
    let banners = HeroBanner::query().order_by(HeroBanner::sort_order).order_by(HeroBanner::id).get().await?;
    let data: Vec<HeroBannerSummary> = banners
        .into_iter()
        .map(|b| HeroBannerSummary {
            id: b.id,
            image: b.image,
            sort_order: b.sort_order,
            is_active: b.is_active,
        })
        .collect();
    Ok(Json(json!({ "success": true, "data": data })))
}

#[laravel::input]
#[validate(anyone)]
pub struct StoreHeroBanner {
    #[validate(required, max_length(500))]
    pub image: String,
    pub sort_order: Option<i32>,
    pub is_active: Option<bool>,
}

pub async fn store(Valid(input): Valid<StoreHeroBanner>) -> laravel::Result<Created<HeroBanner>> {
    let banner = create!(HeroBanner {
        image: input.image,
        sort_order: input.sort_order.unwrap_or(0),
        is_active: input.is_active.unwrap_or(true),
    })
    .await?;
    Ok(Created(banner))
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateHeroBanner {
    #[validate(max_length(500))]
    pub image: Option<String>,
    pub sort_order: Option<i32>,
    pub is_active: Option<bool>,
}

pub async fn update(mut banner: HeroBanner, Valid(input): Valid<UpdateHeroBanner>) -> laravel::Result<Json<HeroBanner>> {
    let image = input.image.unwrap_or_else(|| banner.image.clone());
    let sort_order = input.sort_order.unwrap_or(banner.sort_order);
    let is_active = input.is_active.unwrap_or(banner.is_active);
    laravel::model::update!(banner { image, sort_order, is_active }).await?;
    Ok(Json(banner))
}

pub async fn destroy(banner: HeroBanner) -> laravel::Result<NoContent> {
    banner.delete().await?;
    Ok(NoContent)
}
