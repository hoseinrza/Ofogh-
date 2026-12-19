use laravel::testing::prelude::*;
use serde_json::json;

use app::seeders;

#[laravel::test]
async fn a_customer_can_register_and_read_their_profile(app: Application) {
    app.seed(seeders::users).await;

    let response = app
        .post("/api/auth/register")
        .json(json!({
            "name": "سارا مقدم",
            "phone": "09121112233",
            "email": "sara@example.com",
            "password": "secret123",
        }))
        .await;

    response.assert_successful().assert_json_path("data.role", "customer");

    let token = response.json()["token"].as_str().unwrap().to_string();

    app.get("/api/auth/me")
        .token(&token)
        .await
        .assert_successful()
        .assert_json_path("data.email", "sara@example.com");
}

#[laravel::test]
async fn a_user_can_log_in_with_email_or_phone(app: Application) {
    app.seed(seeders::users).await;

    app.post("/api/auth/login")
        .json(json!({
            "identifier": "mahdiazizi400400@gmail.com",
            "password": "password123",
        }))
        .await
        .assert_successful()
        .assert_json_path("data.role", "customer");

    app.post("/api/auth/login")
        .json(json!({
            "identifier": "09101248637",
            "password": "admin12345",
        }))
        .await
        .assert_successful()
        .assert_json_path("data.role", "admin");
}

#[laravel::test]
async fn a_wrong_password_is_rejected(app: Application) {
    app.seed(seeders::users).await;

    app.post("/api/auth/login")
        .json(json!({
            "identifier": "mahdiazizi400400@gmail.com",
            "password": "wrong-password",
        }))
        .await
        .assert_unprocessable();
}

#[laravel::test]
async fn guests_cannot_read_orders(app: Application) {
    app.seed(seeders::catalog).await;

    app.get("/api/orders").await.assert_unauthorized();
}

#[laravel::test]
async fn a_customer_cannot_open_the_admin_area(app: Application) {
    app.seed(seeders::users).await;

    let response = app
        .post("/api/auth/login")
        .json(json!({
            "identifier": "mahdiazizi400400@gmail.com",
            "password": "password123",
        }))
        .await;

    let token = response.json()["token"].as_str().unwrap().to_string();

    app.get("/api/users").token(&token).await.assert_forbidden();
}

#[laravel::test]
async fn a_customer_can_update_their_profile_and_password(app: Application) {
    app.seed(seeders::users).await;

    let response = app
        .post("/api/auth/login")
        .json(json!({ "identifier": "mahdiazizi400400@gmail.com", "password": "password123" }))
        .await;

    let token = response.json()["token"].as_str().unwrap().to_string();

    app.patch("/api/auth/profile")
        .token(&token)
        .json(json!({ "name": "مهدی عزیزی", "phone": "09129998877" }))
        .await
        .assert_successful()
        .assert_json_path("data.phone", "09129998877");

    app.post("/api/auth/password")
        .token(&token)
        .json(json!({ "current_password": "password123", "password": "newsecret123" }))
        .await
        .assert_successful();

    app.post("/api/auth/login")
        .json(json!({ "identifier": "mahdiazizi400400@gmail.com", "password": "newsecret123" }))
        .await
        .assert_successful();
}

#[laravel::test]
async fn an_admin_can_list_users(app: Application) {
    app.seed(seeders::users).await;

    let response = app
        .post("/api/auth/login")
        .json(json!({
            "identifier": "admin@pspasha.ir",
            "password": "admin12345",
        }))
        .await;

    let token = response.json()["token"].as_str().unwrap().to_string();

    app.get("/api/users")
        .token(&token)
        .await
        .assert_successful()
        .assert_json_count_at("data", 2);
}
