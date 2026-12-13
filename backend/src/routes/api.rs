use laravel::auth::Authenticate;
use laravel::prelude::*;
use serde_json::json;

use crate::http::guards::ApiTokens;
use crate::http::handlers::{
    auth, categories, coupons, favorites, orders, products, settings, stats, users,
};
use crate::http::middleware::ensure_admin;

pub fn routes(route: &mut Router) {
    route.get("/version", async || Json(json!({ "laravel": laravel::VERSION })));

    route.get("/products", products::index);
    route.get("/products/{product}", products::show);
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

    route.get("/coupons/validate", coupons::validate);

    route.get("/settings", settings::index);
    route
        .patch("/settings", settings::update_settings)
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

    route
        .get("/stats", stats::index)
        .middleware(Authenticate::via::<ApiTokens>())
        .middleware(ensure_admin);
}
