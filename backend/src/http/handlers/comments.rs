use laravel::auth::Authenticated;
use laravel::http::{Created, NoContent};
use laravel::model::create;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::http::handlers::auth::user_json;
use crate::http::handlers::products::product_json;
use crate::models::{Category, Comment, Product, User};

async fn find_product(key: &str) -> laravel::Result<Option<Product>> {
    match key.parse::<i64>() {
        Ok(id) => Product::find(id).await,
        Err(_) => Ok(Product::query()
            .filter(Product::slug.eq(key))
            .get()
            .await?
            .into_iter()
            .next()),
    }
}

fn comment_json(comment: &Comment, user: Option<&User>, product: Option<&Product>, category: Option<&Category>) -> Value {
    json!({
        "id": comment.id,
        "body": comment.body,
        "rating": comment.rating,
        "isApproved": comment.is_approved,
        "createdAt": comment.created_at.to_string(),
        "user": user.map(user_json),
        "product": product.map(|product| product_json(product, category)),
        "productId": comment.product_id,
        "productName": product.map(|product| product.name.clone()),
    })
}

pub async fn index(Params(key): Params<String>) -> laravel::Result<Json<Value>> {
    let Some(product) = find_product(&key).await? else {
        return Err(laravel::abort!(404, "محصول مورد نظر یافت نشد."));
    };

    let comments = Comment::query()
        .filter(Comment::product_id.eq(product.id))
        .filter(Comment::is_approved.eq(true))
        .order_by(Comment::id.desc())
        .get()
        .await?;

    let users: Vec<User> = User::query().get().await?;
    let categories = Category::query().get().await?;

    let data: Vec<Value> = comments
        .iter()
        .map(|comment| {
            let user = users.iter().find(|user| user.id == comment.user_id);
            let category = categories.iter().find(|category| category.id == product.category_id);
            comment_json(comment, user, Some(&product), category)
        })
        .collect();

    Ok(Json(json!({
        "success": true,
        "total": data.len(),
        "data": data,
    })))
}

#[laravel::input]
#[validate(anyone)]
pub struct StoreComment {
    #[validate(required, max_length(2000))]
    pub body: String,
    pub rating: Option<i32>,
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Params(key): Params<String>,
    Valid(input): Valid<StoreComment>,
) -> laravel::Result<Created<Value>> {
    let Some(mut product) = find_product(&key).await? else {
        return Err(laravel::abort!(404, "محصول مورد نظر یافت نشد."));
    };

    let rating = input.rating.unwrap_or(5).clamp(1, 5);

    let comment = create!(Comment {
        user_id: user.id,
        product_id: product.id,
        body: input.body.trim().to_string(),
        rating,
        is_approved: true,
    })
    .await?;

    // Keep the product review counter and average rating in sync.
    let new_count = product.reviews_count + 1;
    let new_rating = if product.reviews_count <= 0 {
        rating as f64
    } else {
        ((product.rating * product.reviews_count as f64) + rating as f64) / new_count as f64
    };

    laravel::model::update!(product {
        reviews_count: new_count,
        rating: new_rating,
    })
    .await?;

    Ok(Created(json!({
        "success": true,
        "message": "نظر شما ثبت شد.",
        "data": comment_json(&comment, Some(&user), Some(&product), None),
    })))
}

pub async fn admin_index(_admin: Authenticated<User>) -> laravel::Result<Json<Value>> {
    let comments = Comment::query().order_by(Comment::id.desc()).get().await?;
    let users = User::query().get().await?;
    let products = Product::query().get().await?;
    let categories = Category::query().get().await?;

    let data: Vec<Value> = comments
        .iter()
        .map(|comment| {
            let user = users.iter().find(|user| user.id == comment.user_id);
            let product = products.iter().find(|product| product.id == comment.product_id);
            let category = product.and_then(|product| categories.iter().find(|category| category.id == product.category_id));
            comment_json(comment, user, product, category)
        })
        .collect();

    Ok(Json(json!({
        "success": true,
        "total": data.len(),
        "data": data,
    })))
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateComment {
    pub is_approved: Option<bool>,
    #[validate(max_length(2000))]
    pub body: Option<String>,
    pub rating: Option<i32>,
}

pub async fn update(
    _admin: Authenticated<User>,
    mut comment: Comment,
    Valid(input): Valid<UpdateComment>,
) -> laravel::Result<Json<Value>> {
    let is_approved = input.is_approved.unwrap_or(comment.is_approved);
    let body = input.body.unwrap_or_else(|| comment.body.clone());
    let rating = input.rating.unwrap_or(comment.rating).clamp(1, 5);

    laravel::model::update!(comment {
        is_approved,
        body: body.clone(),
        rating,
    })
    .await?;

    Ok(Json(json!({
        "success": true,
        "message": "نظر ذخیره شد.",
        "data": {
            "id": comment.id,
            "body": body,
            "rating": rating,
            "isApproved": is_approved,
        },
    })))
}

pub async fn destroy(_admin: Authenticated<User>, mut comment: Comment) -> laravel::Result<NoContent> {
    let product = Product::find(comment.product_id).await?;

    comment.delete().await?;

    if let Some(mut product) = product {
        let new_count = (product.reviews_count - 1).max(0);
        let new_rating = if new_count == 0 {
            0.0
        } else {
            product.rating
        };

        laravel::model::update!(product {
            reviews_count: new_count,
            rating: new_rating,
        })
        .await?;
    }

    Ok(NoContent)
}
