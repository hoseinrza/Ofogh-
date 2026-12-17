use laravel::http::{Created, NoContent};
use laravel::model::create;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::models::Post;

fn post_json(post: &Post) -> Value {
    json!({
        "id": post.id,
        "title": post.title,
        "slug": post.slug,
        "excerpt": post.excerpt,
        "body": post.body,
        "cover": post.cover,
        "publishedAt": post.published_at,
        "isPublished": post.is_published,
        "createdAt": post.created_at.to_string(),
    })
}

async fn find_post(key: &str) -> laravel::Result<Option<Post>> {
    match key.parse::<i64>() {
        Ok(id) => Post::find(id).await,
        Err(_) => Ok(Post::query()
            .filter(Post::slug.eq(key))
            .get()
            .await?
            .into_iter()
            .next()),
    }
}

fn today() -> String {
    laravel::now().to_string().chars().take(10).collect()
}

/// Public list: only published posts, newest first.
pub async fn index() -> laravel::Result<Json<Value>> {
    let posts = Post::query()
        .filter(Post::is_published.eq(true))
        .order_by(Post::published_at.desc())
        .order_by(Post::id.desc())
        .get()
        .await?;

    let data: Vec<Value> = posts.iter().map(post_json).collect();
    Ok(Json(json!({ "success": true, "total": data.len(), "data": data })))
}

/// Public single post by slug (or id). Drafts are hidden.
pub async fn show(Params(key): Params<String>) -> laravel::Result<Json<Value>> {
    let Some(post) = find_post(&key).await? else {
        return Err(laravel::abort!(404, "نوشته مورد نظر یافت نشد."));
    };
    if !post.is_published {
        return Err(laravel::abort!(404, "نوشته مورد نظر یافت نشد."));
    }
    Ok(Json(json!({ "success": true, "data": post_json(&post) })))
}

/// Admin list: every post, including drafts.
pub async fn admin_index() -> laravel::Result<Json<Value>> {
    let posts = Post::query()
        .order_by(Post::published_at.desc())
        .order_by(Post::id.desc())
        .get()
        .await?;

    let data: Vec<Value> = posts.iter().map(post_json).collect();
    Ok(Json(json!({ "success": true, "total": data.len(), "data": data })))
}

#[laravel::input]
#[validate(anyone)]
pub struct StorePost {
    #[validate(required, max_length(200))]
    pub title: String,
    #[validate(required, max_length(200), unique(Post::slug))]
    pub slug: String,
    #[validate(max_length(1000))]
    pub excerpt: Option<String>,
    #[validate(required, max_length(60000))]
    pub body: String,
    #[validate(max_length(2000))]
    pub cover: Option<String>,
    #[validate(max_length(30))]
    pub published_at: Option<String>,
    pub is_published: Option<bool>,
}

pub async fn store(Valid(input): Valid<StorePost>) -> laravel::Result<Created<Value>> {
    let published_at = input
        .published_at
        .map(|value| value.trim().to_string())
        .filter(|value| !value.is_empty())
        .unwrap_or_else(today);

    let post = create!(Post {
        title: input.title.trim().to_string(),
        slug: input.slug.trim().to_string(),
        excerpt: input.excerpt.unwrap_or_default().trim().to_string(),
        body: input.body.trim().to_string(),
        cover: input.cover.unwrap_or_default().trim().to_string(),
        published_at,
        is_published: input.is_published.unwrap_or(true),
    })
    .await?;

    Ok(Created(post_json(&post)))
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdatePost {
    #[validate(max_length(200))]
    pub title: Option<String>,
    #[validate(max_length(200))]
    pub slug: Option<String>,
    #[validate(max_length(1000))]
    pub excerpt: Option<String>,
    #[validate(max_length(60000))]
    pub body: Option<String>,
    #[validate(max_length(2000))]
    pub cover: Option<String>,
    #[validate(max_length(30))]
    pub published_at: Option<String>,
    pub is_published: Option<bool>,
}

pub async fn update(mut post: Post, Valid(input): Valid<UpdatePost>) -> laravel::Result<Json<Value>> {
    let title = input
        .title
        .map(|value| value.trim().to_string())
        .filter(|value| !value.is_empty())
        .unwrap_or_else(|| post.title.clone());
    let slug = input
        .slug
        .map(|value| value.trim().to_string())
        .filter(|value| !value.is_empty())
        .unwrap_or_else(|| post.slug.clone());
    let excerpt = input
        .excerpt
        .map(|value| value.trim().to_string())
        .unwrap_or_else(|| post.excerpt.clone());
    let body = input
        .body
        .map(|value| value.trim().to_string())
        .filter(|value| !value.is_empty())
        .unwrap_or_else(|| post.body.clone());
    let cover = input
        .cover
        .map(|value| value.trim().to_string())
        .unwrap_or_else(|| post.cover.clone());
    let published_at = input
        .published_at
        .map(|value| value.trim().to_string())
        .filter(|value| !value.is_empty())
        .unwrap_or_else(|| post.published_at.clone());
    let is_published = input.is_published.unwrap_or(post.is_published);

    laravel::model::update!(post { title, slug, excerpt, body, cover, published_at, is_published }).await?;
    Ok(Json(json!({ "success": true, "data": post_json(&post) })))
}

pub async fn destroy(post: Post) -> laravel::Result<NoContent> {
    post.delete().await?;
    Ok(NoContent)
}
