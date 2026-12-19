use laravel::auth::Authenticated;
use laravel::http::NoContent;
use laravel::model::create;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::http::handlers::auth::user_json;
use crate::models::User;

pub async fn index(_admin: Authenticated<User>) -> laravel::Result<Json<Value>> {
    let users = User::query().order_by(User::id).get().await?;
    let data: Vec<Value> = users.iter().map(user_json).collect();

    Ok(Json(json!({
        "success": true,
        "total": data.len(),
        "data": data,
    })))
}

#[laravel::input]
#[validate(anyone)]
pub struct StoreUser {
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(required, email, max_length(150))]
    pub email: String,
    #[validate(max_length(20))]
    pub phone: Option<String>,
    #[validate(required, max_length(20))]
    pub role: String,
    #[validate(required, min_length(6), max_length(72))]
    pub password: String,
}

pub async fn store(
    _admin: Authenticated<User>,
    Valid(input): Valid<StoreUser>,
) -> laravel::Result<laravel::http::Created<Value>> {
    let role = normal_role(&input.role)?;
    let email = input.email.trim().to_lowercase();

    let taken = User::query()
        .filter(User::email.eq(&email))
        .get()
        .await?
        .into_iter()
        .next()
        .is_some();

    if taken {
        return Err(laravel::abort!(422, "این ایمیل قبلاً ثبت شده است."));
    }

    let password = laravel::hash::make(&input.password).await?;

    let user = create!(User {
        name: input.name,
        email: Some(email),
        phone: normalize_phone(input.phone),
        role,
        password,
    })
    .await?;

    Ok(laravel::http::Created(json!({
        "success": true,
        "message": "کاربر جدید ساخته شد.",
        "data": user_json(&user),
    })))
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateUser {
    #[validate(max_length(120))]
    pub name: Option<String>,
    #[validate(max_length(20))]
    pub role: Option<String>,
}

pub async fn update(
    _admin: Authenticated<User>,
    mut user: User,
    Valid(input): Valid<UpdateUser>,
) -> laravel::Result<Json<Value>> {
    let name = input.name.unwrap_or_else(|| user.name.clone());
    let role = match input.role {
        Some(role) => normal_role(&role)?,
        None => user.role.clone(),
    };

    laravel::model::update!(user { name, role }).await?;

    Ok(Json(json!({
        "success": true,
        "message": "اطلاعات کاربر ذخیره شد.",
        "data": user_json(&user),
    })))
}

pub async fn destroy(Authenticated(admin): Authenticated<User>, user: User) -> laravel::Result<NoContent> {
    if admin.id == user.id {
        return Err(laravel::abort!(422, "حساب خودتان را نمی‌توانید حذف کنید."));
    }

    user.delete().await?;

    Ok(NoContent)
}

fn normal_role(role: &str) -> laravel::Result<String> {
    match role.trim().to_lowercase().as_str() {
        "admin" => Ok("admin".to_string()),
        "customer" => Ok("customer".to_string()),
        _ => Err(laravel::abort!(422, "نقش کاربر باید admin یا customer باشد.")),
    }
}

fn normalize_phone(phone: Option<String>) -> Option<String> {
    phone
        .map(|phone| phone.trim().to_string())
        .filter(|phone| !phone.is_empty())
}
