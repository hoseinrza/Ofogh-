use laravel::auth::Authenticated;
use laravel::config::Section;
use laravel::cookie::{Cookie, SameSite};
use laravel::hash;
use laravel::http::{IntoResponse, Request, Response};
use laravel::http::client;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::{SignedDuration, Timestamp, ToSpan};
use laravel::validation::Sometimes;
use serde_json::{Value, json};

use crate::config::services::Kavenegar;
use crate::http::guards::{SESSION_COOKIE, token_hash};
use crate::models::{ApiToken, OtpCode, User};

/// The httpOnly session cookie that keeps the token out of browser storage.
pub fn session_cookie(token: &str) -> Cookie {
    Cookie::new(SESSION_COOKIE, token)
        .path("/")
        .http_only(true)
        .same_site(SameSite::Lax)
        .max_age(30.days())
}

pub fn user_json(user: &User) -> Value {
    json!({
        "id": user.id,
        "name": user.name,
        "email": user.email.clone().unwrap_or_default(),
        "phone": user.phone,
        "role": user.role,
        "createdAt": user.created_at.to_string(),
    })
}

#[laravel::input]
#[validate(anyone)]
pub struct Register {
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(required, max_length(20))]
    pub phone: String,
    #[validate(required, email, max_length(150))]
    pub email: String,
    #[validate(required, min_length(6), max_length(72))]
    pub password: String,
}

pub async fn register(Valid(input): Valid<Register>) -> laravel::Result<Response> {
    let name = input.name.trim().to_string();
    let phone = input.phone.trim().to_string();
    let email = input.email.trim().to_lowercase();

    if name.is_empty() || phone.is_empty() {
        return Err(laravel::abort!(422, "نام و شماره تلفن را کامل وارد کنید."));
    }

    let existing_email = User::query()
        .filter(User::email.eq(&email))
        .get()
        .await?
        .into_iter()
        .next();

    if existing_email.is_some() {
        return Err(laravel::abort!(422, "این ایمیل قبلاً ثبت شده است."));
    }

    let existing_phone = User::query()
        .filter(User::phone.eq(&phone))
        .get()
        .await?
        .into_iter()
        .next();

    if existing_phone.is_some() {
        return Err(laravel::abort!(422, "این شماره تلفن قبلاً ثبت شده است."));
    }

    let password = hash::make(&input.password).await?;

    let user = create!(User {
        name,
        email: Some(email),
        phone: Some(phone),
        role: "customer".to_string(),
        password,
    })
    .await?;

    let token = issue_token(user.id).await?;

    Ok(Json(json!({
        "success": true,
        "message": "حساب کاربری شما ساخته شد.",
        "token": token,
        "data": user_json(&user),
    }))
    .with_cookie(session_cookie(&token)))
}

#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[validate(required, max_length(150))]
    pub identifier: String,
    #[validate(required, max_length(72))]
    pub password: String,
}

pub async fn login(Valid(input): Valid<Login>) -> laravel::Result<Response> {
    let identifier = input.identifier.trim();
    let email = identifier.to_lowercase();

    let user = User::query()
        .filter(User::email.eq(&email))
        .get()
        .await?
        .into_iter()
        .next();

    let user = match user {
        Some(user) => Some(user),
        None => User::query()
            .filter(User::phone.eq(identifier))
            .get()
            .await?
            .into_iter()
            .next(),
    };

    let Some(user) = user else {
        return Err(laravel::abort!(422, "ایمیل، شماره تلفن یا رمز عبور نادرست است."));
    };

    if !hash::check(&input.password, &user.password).await {
        return Err(laravel::abort!(422, "ایمیل، شماره تلفن یا رمز عبور نادرست است."));
    }

    let token = issue_token(user.id).await?;

    Ok(Json(json!({
        "success": true,
        "message": "ورود موفق بود.",
        "token": token,
        "data": user_json(&user),
    }))
    .with_cookie(session_cookie(&token)))
}

pub async fn me(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Value>> {
    Ok(Json(json!({ "success": true, "data": user_json(&user) })))
}

pub async fn logout(request: Request) -> laravel::Result<Response> {
    let token = match request.bearer_token() {
        Some(token) => token.to_string(),
        None => request.cookie(SESSION_COOKIE).unwrap_or_default(),
    };

    if !token.is_empty() {
        ApiToken::query()
            .filter(ApiToken::token_hash.eq(token_hash(&token)))
            .delete()
            .await?;
    }

    Ok(Json(json!({ "success": true, "message": "از حساب خود خارج شدید." })).without_cookie(SESSION_COOKIE))
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateProfile {
    #[validate(max_length(120))]
    pub name: Option<String>,
    #[validate(max_length(20))]
    pub phone: Option<String>,
    #[validate(max_length(150))]
    pub email: Sometimes<Option<String>>,
}

pub async fn update_profile(
    Authenticated(mut user): Authenticated<User>,
    Valid(input): Valid<UpdateProfile>,
) -> laravel::Result<Json<Value>> {
    let name = input.name.unwrap_or_else(|| user.name.clone()).trim().to_string();
    let phone = input
        .phone
        .unwrap_or_else(|| user.phone.clone().unwrap_or_default())
        .trim()
        .to_string();

    if name.is_empty() {
        return Err(laravel::abort!(422, "نام و نام خانوادگی را وارد کنید."));
    }

    if phone.is_empty() {
        return Err(laravel::abort!(422, "شماره تلفن الزامی است."));
    }

    // A phone number identifies the account for OTP login, so it must stay unique.
    let phone_taken = User::query()
        .filter(User::phone.eq(&phone))
        .get()
        .await?
        .into_iter()
        .any(|other| other.id != user.id);
    if phone_taken {
        return Err(laravel::abort!(422, "این شماره تلفن برای کاربر دیگری ثبت شده است."));
    }

    let mut email = user.email.clone();

    if let Sometimes::Present(value) = input.email {
        let next = value.unwrap_or_default().trim().to_lowercase();

        if next.is_empty() {
            email = None;
        } else {
            if !valid_email(&next) {
                return Err(laravel::abort!(422, "ایمیل وارد شده معتبر نیست."));
            }

            if user.email.as_deref() != Some(next.as_str()) {
                let taken = User::query()
                    .filter(User::email.eq(&next))
                    .get()
                    .await?
                    .into_iter()
                    .any(|other| other.id != user.id);

                if taken {
                    return Err(laravel::abort!(422, "این ایمیل برای کاربر دیگری ثبت شده است."));
                }
            }

            email = Some(next);
        }
    }

    update!(user {
        name,
        email,
        phone: Some(phone),
    })
    .await?;

    Ok(Json(json!({
        "success": true,
        "message": "اطلاعات حساب شما ذخیره شد.",
        "data": user_json(&user),
    })))
}

#[laravel::input]
#[validate(anyone)]
pub struct ChangePassword {
    #[validate(required)]
    pub current_password: String,
    #[validate(required, min_length(6), max_length(72))]
    pub password: String,
}

pub async fn change_password(
    Authenticated(mut user): Authenticated<User>,
    Valid(input): Valid<ChangePassword>,
) -> laravel::Result<Json<Value>> {
    if !hash::check(&input.current_password, &user.password).await {
        return Err(laravel::abort!(422, "رمز عبور فعلی درست نیست."));
    }

    let password = hash::make(&input.password).await?;

    update!(user { password }).await?;

    // Revoke every session of this account so stolen tokens stop working after a reset.
    ApiToken::query()
        .filter(ApiToken::user_id.eq(user.id))
        .delete()
        .await?;

    Ok(Json(json!({
        "success": true,
        "message": "رمز عبور شما تغییر کرد.",
    })))
}

async fn issue_token(user_id: u64) -> laravel::Result<String> {
    let token = laravel::str::random(48);

    create!(ApiToken {
        user_id,
        token_hash: token_hash(&token),
    })
    .await?;

    Ok(token)
}

#[laravel::input]
#[validate(anyone)]
pub struct RequestOtp {
    #[validate(required, max_length(20))]
    pub phone: String,
}

/// Sends a login code through the Kavenegar SMS panel.
pub async fn request_otp(sms: Section<Kavenegar>, Valid(input): Valid<RequestOtp>) -> laravel::Result<Json<Value>> {
    let phone = normalize_phone(&input.phone)?;

    let last = OtpCode::query()
        .filter(OtpCode::phone.eq(&phone))
        .order_by(OtpCode::id.desc())
        .get()
        .await?
        .into_iter()
        .next();

    if let Some(last) = &last
        && last.created_at > Timestamp::now() - SignedDuration::from_secs(60)
    {
        return Err(laravel::abort!(422, "برای ارسال دوباره کد، ۶۰ ثانیه صبر کنید."));
    }

    OtpCode::query().filter(OtpCode::phone.eq(&phone)).delete().await?;

    let code = generate_code();
    let ttl = sms.ttl.clamp(60, 600);

    create!(OtpCode {
        phone: phone.clone(),
        code_hash: code_hash(&phone, &code),
        expires_at: Timestamp::now() + SignedDuration::from_secs(ttl),
    })
    .await?;

    let settings = crate::http::handlers::settings::load_settings().await?;
    let api_key = crate::http::handlers::settings::value_or_env(&settings, "kavenegar_api_key", "KAVENEGAR_API_KEY");
    let sender = crate::http::handlers::settings::value_or_env(&settings, "kavenegar_sender", "KAVENEGAR_SENDER").unwrap_or_default();
    let template = crate::http::handlers::settings::value_or_env(&settings, "kavenegar_template", "KAVENEGAR_TEMPLATE").unwrap_or_default();

    if let Err(error) = send_otp(api_key.as_deref(), &sender, &template, &phone, &code).await {
        OtpCode::query().filter(OtpCode::phone.eq(&phone)).delete().await?;
        return Err(error);
    }

    Ok(Json(json!({
        "success": true,
        "message": "کد تایید به شماره شما ارسال شد.",
        "expiresIn": ttl,
    })))
}

#[laravel::input]
#[validate(anyone)]
pub struct VerifyOtp {
    #[validate(required, max_length(20))]
    pub phone: String,
    #[validate(required, max_length(10))]
    pub code: String,
}

/// Checks the login code and returns a bearer token.
pub async fn verify_otp(Valid(input): Valid<VerifyOtp>) -> laravel::Result<Response> {
    let phone = normalize_phone(&input.phone)?;
    let code = input.code.trim();

    let record = OtpCode::query()
        .filter(OtpCode::phone.eq(&phone))
        .order_by(OtpCode::id.desc())
        .get()
        .await?
        .into_iter()
        .next();

    let Some(mut record) = record else {
        return Err(laravel::abort!(
            422,
            "کدی برای این شماره صادر نشده است. دوباره درخواست کنید."
        ));
    };

    if record.expires_at < Timestamp::now() {
        record.delete().await?;
        return Err(laravel::abort!(422, "کد تایید منقضی شده است. دوباره درخواست کنید."));
    }

    if record.attempts >= 5 {
        record.delete().await?;
        return Err(laravel::abort!(422, "تعداد تلاش‌های ناموفق زیاد بود. کد تازه بگیرید."));
    }

    if record.code_hash != code_hash(&phone, code) {
        record.attempts += 1;
        update!(record {
            attempts: record.attempts
        })
        .await?;
        return Err(laravel::abort!(422, "کد تایید نادرست است."));
    }

    record.delete().await?;

    let existing = User::query()
        .filter(User::phone.eq(&phone))
        .get()
        .await?
        .into_iter()
        .next();

    let user = match existing {
        Some(user) => user,
        None => {
            let password = hash::make(&laravel::str::random(32)).await?;

            create!(User {
                name: "کاربر پاشا".to_string(),
                email: None::<String>,
                phone: Some(phone.clone()),
                role: "customer".to_string(),
                email_verified_at: Some(Timestamp::now()),
                password,
            })
            .await?
        }
    };

    let token = issue_token(user.id).await?;

    Ok(Json(json!({
        "success": true,
        "message": "ورود موفق بود.",
        "token": token,
        "data": user_json(&user),
    }))
    .with_cookie(session_cookie(&token)))
}

fn valid_email(value: &str) -> bool {
    let Some((local, domain)) = value.split_once('@') else {
        return false;
    };

    !local.is_empty() && !domain.is_empty() && domain.contains('.') && !value.contains(char::is_whitespace)
}

fn normalize_phone(raw: &str) -> laravel::Result<String> {
    let digits: String = raw.chars().filter(char::is_ascii_digit).collect();

    let phone = match digits.len() {
        11 if digits.starts_with("09") => digits.clone(),
        10 if digits.starts_with('9') => format!("0{digits}"),
        12 if digits.starts_with("989") => format!("0{}", &digits[2..]),
        14 if digits.starts_with("00989") => format!("0{}", &digits[4..]),
        _ => {
            return Err(laravel::abort!(422, "شماره موبایل معتبر نیست. نمونه: 09123456789"));
        }
    };

    Ok(phone)
}

fn generate_code() -> String {
    let digest = token_hash(&format!("{}", laravel::str::random(32)));
    let value = u32::from_str_radix(&digest[..8], 16).unwrap_or(0) % 1_000_000;

    format!("{value:06}")
}

fn code_hash(phone: &str, code: &str) -> String {
    token_hash(&format!("{phone}:{code}"))
}

/// Sends the login code through the Kavenegar SMS API.
async fn send_otp(
    api_key: Option<&str>,
    sender: &str,
    template: &str,
    phone: &str,
    code: &str,
) -> laravel::Result<()> {
    let key = api_key.map(str::trim).filter(|key| !key.is_empty());

    let Some(key) = key else {
        tracing::error!("KAVENEGAR_API_KEY is empty; cannot send the login code");
        return Err(laravel::abort!(
            422,
            "سرویس پیامک پیکربندی نشده است. کلید API کاوه‌نگار را در پنل مدیر وارد کنید."
        ));
    };

    let template = template.trim();

    let response = if template.is_empty() {
        let message = format!("کد ورود پی‌اس پاشا: {code}");
        let url = format!("https://api.kavenegar.com/v1/{key}/sms/send.json");

        client::post(&url)
            .form([
                ("receptor", phone),
                ("message", message.as_str()),
                ("sender", sender.trim()),
            ])
            .await
    } else {
        let url = format!("https://api.kavenegar.com/v1/{key}/verify/lookup.json");

        client::post(&url)
            .form([("receptor", phone), ("token", code), ("template", template)])
            .await
    };

    let response = match response {
        Ok(response) => response,
        Err(error) => {
            tracing::error!(%error, "Kavenegar request failed");
            return Err(laravel::abort!(422, "ارسال پیامک انجام نشد. اتصال سرور را بررسی کنید."));
        }
    };

    let body: Value = response.json().unwrap_or_else(|_| json!({}));

    if body["return"]["status"].as_i64() != Some(200) {
        let message = body["return"]["message"].as_str().unwrap_or("خطای نامشخص سرویس پیامک");
        tracing::error!(message, "Kavenegar rejected the SMS");

        return Err(laravel::abort!(422, format!("ارسال پیامک انجام نشد: {message}")));
    }

    Ok(())
}
