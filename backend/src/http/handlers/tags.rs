use laravel::http::{Created, NoContent};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;
use serde_json::{Value, json};

use crate::models::Tag;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TagSummary {
    id: i64,
    name: String,
    slug: String,
    description: String,
}

pub async fn index() -> laravel::Result<Json<Value>> {
    let tags = Tag::query().order_by(Tag::id).get().await?;
    let summaries: Vec<TagSummary> = tags
        .into_iter()
        .map(|tag| TagSummary {
            id: tag.id,
            name: tag.name,
            slug: tag.slug,
            description: tag.description,
        })
        .collect();
    Ok(Json(json!({ "success": true, "data": summaries })))
}

#[laravel::input]
#[validate(anyone)]
pub struct StoreTag {
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(required, max_length(120), unique(Tag::slug))]
    pub slug: String,
    #[validate(max_length(500))]
    pub description: Option<String>,
}

pub async fn store(Valid(input): Valid<StoreTag>) -> laravel::Result<Created<Tag>> {
    let tag = create!(Tag {
        name: input.name,
        slug: input.slug,
        description: input.description.unwrap_or_default(),
    })
    .await?;
    Ok(Created(tag))
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateTag {
    #[validate(max_length(120))]
    pub name: Option<String>,
    #[validate(max_length(120))]
    pub slug: Option<String>,
    #[validate(max_length(500))]
    pub description: Option<String>,
}

pub async fn update(mut tag: Tag, Valid(input): Valid<UpdateTag>) -> laravel::Result<Json<Tag>> {
    let name = input.name.unwrap_or_else(|| tag.name.clone());
    let slug = input.slug.unwrap_or_else(|| tag.slug.clone());
    let description = input.description.unwrap_or_else(|| tag.description.clone());
    update!(tag { name, slug, description }).await?;
    Ok(Json(tag))
}

pub async fn destroy(tag: Tag) -> laravel::Result<NoContent> {
    tag.delete().await?;
    Ok(NoContent)
}
