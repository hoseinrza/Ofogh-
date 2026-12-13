use laravel::http::{Created, NoContent};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;
use serde_json::{Value, json};

use crate::models::{Category, Product};

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CategorySummary {
    id: i64,
    name: String,
    slug: String,
    icon: String,
    count: i64,
}

pub async fn index() -> laravel::Result<Json<Value>> {
    let categories = Category::query().order_by(Category::id).get().await?;
    let mut summaries = Vec::with_capacity(categories.len());

    for category in categories {
        let count = Product::query()
            .filter(Product::category_id.eq(category.id))
            .count()
            .await? as i64;

        summaries.push(CategorySummary {
            id: category.id,
            name: category.name,
            slug: category.slug,
            icon: category.icon,
            count,
        });
    }

    Ok(Json(json!({ "success": true, "data": summaries })))
}

#[laravel::input(fills = Category)]
#[validate(anyone)]
pub struct StoreCategory {
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(required, max_length(120), unique(Category::slug))]
    pub slug: String,
    #[validate(required, max_length(40))]
    pub icon: String,
}

pub async fn store(Valid(input): Valid<StoreCategory>) -> laravel::Result<Created<Category>> {
    let category = create!(Category { ..input }).await?;

    Ok(Created(category))
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateCategory {
    #[validate(max_length(120))]
    pub name: Option<String>,
    #[validate(max_length(120))]
    pub slug: Option<String>,
    #[validate(max_length(40))]
    pub icon: Option<String>,
}

pub async fn update(
    mut category: Category,
    Valid(input): Valid<UpdateCategory>,
) -> laravel::Result<Json<Category>> {
    let name = input.name.unwrap_or_else(|| category.name.clone());
    let slug = input.slug.unwrap_or_else(|| category.slug.clone());
    let icon = input.icon.unwrap_or_else(|| category.icon.clone());

    update!(category { name, slug, icon }).await?;

    Ok(Json(category))
}

pub async fn destroy(category: Category) -> laravel::Result<NoContent> {
    category.delete().await?;

    Ok(NoContent)
}
