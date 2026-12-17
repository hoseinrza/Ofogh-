use laravel::db::seeder;
use laravel::model::create;
use serde::Deserialize;

use crate::models::Post;

/// Blog posts migrated from the old static storefront content.
const POSTS: &str = include_str!("data/posts.json");

#[derive(Deserialize)]
struct SeedPost {
    slug: String,
    title: String,
    date: String,
    excerpt: String,
    paragraphs: Vec<String>,
}

#[seeder(without_events)]
pub async fn blog() -> laravel::Result<()> {
    if Post::query().count().await? > 0 {
        return Ok(());
    }

    let Ok(posts) = serde_json::from_str::<Vec<SeedPost>>(POSTS) else {
        return Ok(());
    };

    for post in posts {
        create!(Post {
            title: post.title,
            slug: post.slug,
            excerpt: post.excerpt,
            body: post.paragraphs.join("\n\n"),
            cover: String::new(),
            published_at: post.date,
            is_published: true,
        })
        .await?;
    }

    Ok(())
}
