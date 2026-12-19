use laravel::auth::Authenticate;
use laravel::prelude::*;
use serde_json::json;

use crate::http::guards::ApiTokens;
use crate::http::handlers::{analytics, auth, categories, comments, coupons, favorites, hero_banners, orders, payments, posts, products, settings, shipping, stats, tags, tapin, users};
use crate::http::middleware::ensure_admin;

pub fn routes(route: &mut Router) {
    route.get("/version", async || Json(json!({ "laravel": laravel::VERSION })));

    route.get("/products", products::index);
    route.get("/products/{product}", products::show);
    route.get("/products/{product}/comments", comments::index);
    route
        .post("/products/{product}/comments", comments::store)
        .middleware(Authenticate::via::<ApiTokens>());

    route
        .get("/comments", comments::admin_index)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .patch("/comments/{comment}", comments::update)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .delete("/comments/{comment}", comments::destroy)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .post("/products", products::store)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .patch("/products/{product}", products::update)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .delete("/products/{product}", products::destroy)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);

    route.post("/shipping/quote", shipping::quote);
    route.get("/shipping/provinces", shipping::provinces);

    route
        .get("/tapin/categories", tapin::categories)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .post("/tapin/products/{product}/sync", tapin::sync_product)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);

    route.get("/payments/zarinpal/callback", payments::zarinpal_callback);

    route.get("/categories", categories::index);
    route
        .post("/categories", categories::store)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .patch("/categories/{category}", categories::update)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .delete("/categories/{category}", categories::destroy)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);

    route.get("/coupons", coupons::index)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .post("/coupons", coupons::store)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .patch("/coupons/{coupon}", coupons::update)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .delete("/coupons/{coupon}", coupons::destroy)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route.get("/coupons/validate", coupons::validate);

    route.get("/posts", posts::index);
    route
        .get("/posts/admin", posts::admin_index)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .post("/posts", posts::store)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .patch("/posts/{post}", posts::update)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .delete("/posts/{post}", posts::destroy)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route.get("/posts/{post}", posts::show);

    route.get("/hero-banners", hero_banners::index);
    route
        .get("/hero-banners/admin", hero_banners::admin_index)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .post("/hero-banners", hero_banners::store)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .patch("/hero-banners/{banner}", hero_banners::update)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .delete("/hero-banners/{banner}", hero_banners::destroy)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);

    route.get("/tags", tags::index);
    route
        .post("/tags", tags::store)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .patch("/tags/{tag}", tags::update)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .delete("/tags/{tag}", tags::destroy)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);

    route.get("/settings", settings::index);
    route
        .patch("/settings", settings::update_settings)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .get("/settings/integrations", settings::integrations_index)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .patch("/settings/integrations", settings::update_integrations)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);

    route.post("/auth/register", auth::register);
    route.post("/auth/login", auth::login);
    route.post("/auth/otp/request", auth::request_otp);
    route.post("/auth/otp/verify", auth::verify_otp);
    route
        .get("/auth/me", auth::me)
        .middleware(Authenticate::via::<ApiTokens>());
    route
        .patch("/auth/profile", auth::update_profile)
        .middleware(Authenticate::via::<ApiTokens>());
    route
        .post("/auth/password", auth::change_password)
        .middleware(Authenticate::via::<ApiTokens>());
    route
        .post("/auth/logout", auth::logout)
        .middleware(Authenticate::via::<ApiTokens>());

    route
        .get("/orders", orders::index)
        .middleware(Authenticate::via::<ApiTokens>());
    route
        .post("/orders", orders::store)
        .middleware(Authenticate::via::<ApiTokens>());
    route
        .patch("/orders/{order}/status", orders::update_status)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);

    route
        .get("/favorites", favorites::index)
        .middleware(Authenticate::via::<ApiTokens>());
    route
        .post("/favorites/{product}", favorites::store)
        .middleware(Authenticate::via::<ApiTokens>());
    route
        .delete("/favorites/{product}", favorites::destroy)
        .middleware(Authenticate::via::<ApiTokens>());

    route
        .get("/users", users::index)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .post("/users", users::store)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .patch("/users/{user}", users::update)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
    route
        .delete("/users/{user}", users::destroy)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);

        route.get("/stats", stats::index)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);

    route.post("/analytics/view", analytics::track);
    route
        .get("/analytics/stats", analytics::stats)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
}
