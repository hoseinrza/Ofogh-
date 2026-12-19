use laravel::testing::prelude::*;
use serde_json::json;

use app::models::User;
use app::seeders;

#[laravel::test]
async fn the_api_reports_laravels_version(app: Application) {
    app.get("/api/version")
        .await
        .assert_successful()
        .assert_json(json!({ "laravel": laravel::VERSION }));
}

#[laravel::test]
async fn products_can_be_listed_and_filtered(app: Application) {
    app.seed(seeders::catalog).await;

    app.get("/api/products")
        .await
        .assert_successful()
        .assert_json_count_at("data", 8);

    app.get("/api/products?category=lighting")
        .await
        .assert_successful()
        .assert_json_count_at("data", 2);

    app.get("/api/products?search=کیبورد")
        .await
        .assert_successful()
        .assert_json_count_at("data", 2);

    app.get("/api/products?sort=price-asc")
        .await
        .assert_successful()
        .assert_json_path("data.0.slug", "textured-ceramic-coffee-mug");
}

#[laravel::test]
async fn a_product_can_be_found_by_slug(app: Application) {
    app.seed(seeders::catalog).await;

    app.get("/api/products/neo-75-mechanical-keyboard")
        .await
        .assert_successful()
        .assert_json_path("data.slug", "neo-75-mechanical-keyboard");

    app.get("/api/products/unknown").await.assert_not_found();
}

#[laravel::test]
async fn only_valid_coupons_are_accepted(app: Application) {
    app.seed(seeders::catalog).await;

    app.get("/api/coupons/validate?code=NOWRUZ&subtotal=1000000")
        .await
        .assert_successful()
        .assert_json_path("data.discount", 200_000);

    app.get("/api/coupons/validate?code=WRONG")
        .await
        .assert_successful()
        .assert_json_path("success", false);
}

#[laravel::test]
async fn an_order_is_created_with_server_side_totals(app: Application) {
    app.seed(seeders::catalog).await;
    app.seed(seeders::users).await;

    let user = seeded_user("mahdiazizi400400@gmail.com").await;

    let products = app.get("/api/products?category=stationery").await;
    products.assert_successful();
    let id = products.json()["data"][0]["id"].as_i64().unwrap();

    app.post("/api/orders")
        .acting_as(&user)
        .json(json!({
            "customer_name": "مهدی عزیزی",
            "customer_phone": "09123456789",
            "address": "تهران، خیابان ولیعصر",
            "payment_method": "درگاه آنلاین",
            "coupon_code": "OFOGH",
            "items": [{ "product_id": id, "quantity": 1 }],
        }))
        .await
        .assert_created()
        .assert_json_path_where("data.orderId", |value: String| value.starts_with("ORD-"));

    app.get("/api/orders")
        .acting_as(&user)
        .await
        .assert_successful()
        .assert_json_count_at("data", 1)
        .assert_json_path("data.0.total", 1_325_000);
}

#[laravel::test]
async fn categories_can_be_created_and_deleted(app: Application) {
    app.seed(seeders::users).await;

    let admin = seeded_user("admin@pspasha.ir").await;

    app.post("/api/categories")
        .acting_as(&admin)
        .json(json!({ "name": "لوازم جانبی", "slug": "accessories", "icon": "tag" }))
        .await
        .assert_created()
        .assert_json_path("slug", "accessories");

    app.get("/api/categories")
        .await
        .assert_successful()
        .assert_json_count_at("data", 1);

    let categories = app.get("/api/categories").await;
    let id = categories.json()["data"][0]["id"].as_i64().unwrap();

    app.delete(&format!("/api/categories/{id}"))
        .acting_as(&admin)
        .await
        .assert_no_content();

    app.get("/api/categories")
        .await
        .assert_successful()
        .assert_json_count_at("data", 0);
}

#[laravel::test]
async fn an_order_needs_at_least_one_item(app: Application) {
    app.seed(seeders::users).await;

    let user = seeded_user("mahdiazizi400400@gmail.com").await;

    app.post("/api/orders")
        .acting_as(&user)
        .json(json!({
            "customer_name": "مهدی عزیزی",
            "customer_phone": "09123456789",
            "address": "تهران",
            "payment_method": "درگاه آنلاین",
            "items": [],
        }))
        .await
        .assert_unprocessable();
}

async fn seeded_user(email: &str) -> User {
    User::query()
        .filter(User::email.eq(email))
        .get()
        .await
        .unwrap()
        .into_iter()
        .next()
        .expect("seeded user")
}
