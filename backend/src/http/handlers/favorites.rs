use laravel::auth::Authenticated;
use laravel::http::{Created, NoContent};
use laravel::model::create;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::http::handlers::products::product_json;
use crate::models::{Category, Favorite, Product, User};

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Value>> {
    let favorites = Favorite::query()
        .filter(Favorite::user_id.eq(user.id))
        .order_by(Favorite::id.desc())
        .get()
        .await?;

    let ids: Vec<i64> = favorites.iter().map(|favorite| favorite.product_id).collect();

    if ids.is_empty() {
        return Ok(Json(json!({ "success": true, "total": 0, "data": [] })));
    }

    let products = Product::query()
        .filter(Product::id.is_in(ids))
        .get()
        .await?;
    let categories = Category::query().get().await?;

    let data: Vec<Value> = products
        .iter()
        .map(|product| {
            let category = categories
                .iter()
                .find(|category| category.id == product.category_id);

            product_json(product, category)
        })
        .collect();

    Ok(Json(json!({
        "success": true,
        "total": data.len(),
        "data": data,
    })))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
) -> laravel::Result<Created<Value>> {
    let product = Product::find(id).await?;

    if product.is_none() {
        return Err(laravel::abort!(404, "محصول مورد نظر یافت نشد."));
    }

    let existing = Favorite::query()
        .filter(Favorite::user_id.eq(user.id))
        .filter(Favorite::product_id.eq(id))
        .get()
        .await?
        .into_iter()
        .next();

    if existing.is_none() {
        create!(Favorite {
            user_id: user.id,
            product_id: id,
        })
        .await?;
    }

    Ok(Created(json!({
        "success": true,
        "message": "به کالاهای نشان‌شده اضافه شد.",
    })))
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
) -> laravel::Result<NoContent> {
    Favorite::query()
        .filter(Favorite::user_id.eq(user.id))
        .filter(Favorite::product_id.eq(id))
        .delete()
        .await?;

    Ok(NoContent)
}
