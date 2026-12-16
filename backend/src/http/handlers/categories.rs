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
    parent_id: Option<i64>,
    name: String,
    slug: String,
    icon: String,
    image: Option<String>,
    count: i64,
    total: i64,
}

pub async fn index() -> laravel::Result<Json<Value>> {
    let categories = Category::query().order_by(Category::id).get().await?;

    // Own product count per category, then roll child counts up to their parents.
    let mut own = std::collections::HashMap::new();
    for category in &categories {
        let count = Product::query()
            .filter(Product::category_id.eq(category.id))
            .count()
            .await? as i64;
        own.insert(category.id, count);
    }

    let mut total: std::collections::HashMap<i64, i64> = own.clone();
    let children: std::collections::HashMap<i64, Vec<i64>> = {
        let mut map: std::collections::HashMap<i64, Vec<i64>> = std::collections::HashMap::new();
        for category in &categories {
            if let Some(parent) = category.parent_id {
                map.entry(parent).or_default().push(category.id);
            }
        }
        map
    };

    // Repeat until stable: each parent gets its own count plus all descendants.
    for _ in 0..4 {
        let mut changed = false;
        for category in &categories {
            if let Some(kids) = children.get(&category.id) {
                let sum: i64 = kids.iter().filter_map(|id| total.get(id)).sum();
                let own_count = own.get(&category.id).copied().unwrap_or(0);
                let value = total.entry(category.id).or_insert(0);
                if *value != own_count + sum {
                    *value = own_count + sum;
                    changed = true;
                }
            }
        }
        if !changed {
            break;
        }
    }

    let summaries: Vec<CategorySummary> = categories
        .into_iter()
        .map(|category| CategorySummary {
            id: category.id,
            parent_id: category.parent_id,
            name: category.name,
            slug: category.slug,
            icon: category.icon,
            image: category.image,
            count: own.get(&category.id).copied().unwrap_or(0),
            total: total.get(&category.id).copied().unwrap_or(0),
        })
        .collect();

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
    pub parent_id: Option<i64>,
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
    pub parent_id: Option<Option<i64>>,
}

pub async fn update(mut category: Category, Valid(input): Valid<UpdateCategory>) -> laravel::Result<Json<Category>> {
    let name = input.name.unwrap_or_else(|| category.name.clone());
    let slug = input.slug.unwrap_or_else(|| category.slug.clone());
    let icon = input.icon.unwrap_or_else(|| category.icon.clone());
    let parent_id = match input.parent_id {
        Some(v) => v,
        None => category.parent_id,
    };

    update!(category { name, slug, icon, parent_id }).await?;

    Ok(Json(category))
}

pub async fn destroy(category: Category) -> laravel::Result<NoContent> {
    category.delete().await?;

    Ok(NoContent)
}
